/* ============================================================================
   三七弦 · 原生双端离线优先云端账号与双向进度同步引擎 (core/cloud-sync.js)
   契约：window.SQX_CLOUD
   后端主域：https://sanqixian.com（故障自动回退 https://sanqixian.cn）
   设计原则：离线优先、6s 超时保护、零未捕获 Promise Rejection、所有状态变更
            同时通知 subscribe 订阅者并派发 CustomEvent('sqx-cloud-auth')。
   ============================================================================ */
(function (global) {
  'use strict';

  var TOKEN_STORAGE_KEY = 'sqx_native_cloud_token_v1';
  var USER_CACHE_KEY = 'sqx_native_cloud_user_v1';
  var SYNC_TS_KEY = 'sqx_native_cloud_last_sync_v1';
  var REQUEST_TIMEOUT_MS = 4500;
  var BOOT_CHECK_DELAY_MS = 1500;
  var DESK_SYNC_DEBOUNCE_MS = 1500;

  var PRIMARY_ORIGIN = 'https://sanqixian.com';
  var FALLBACK_ORIGIN = 'https://sanqixian.cn';

  var _listeners = [];
  var _syncPromise = null;
  var _activeOrigin = '';
  var _deskSyncTimer = null;

  /* -------------------- Safe Storage Helpers -------------------- */

  function readStorage(key) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        return global.localStorage.getItem(key);
      }
    } catch (_) {}
    return null;
  }

  function writeStorage(key, val) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        if (val == null || val === '') {
          global.localStorage.removeItem(key);
        } else {
          global.localStorage.setItem(key, String(val));
        }
      }
    } catch (_) {}
  }

  function getSavedToken() {
    var t = readStorage(TOKEN_STORAGE_KEY);
    return t ? String(t).trim() : '';
  }

  function getOriginCandidates() {
    var list = [];
    try {
      if (global.__SQX_API_ORIGIN__ && typeof global.__SQX_API_ORIGIN__ === 'string') {
        var customOrig = String(global.__SQX_API_ORIGIN__).replace(/\/+$/, '');
        if (/^https?:\/\//i.test(customOrig)) list.push(customOrig);
      }
      if (global.location && global.location.origin) {
        var orig = String(global.location.origin).replace(/\/+$/, '');
        if (/^https:\/\/(www\.)?sanqixian\.cn$/i.test(orig)) {
          list.push(orig, PRIMARY_ORIGIN);
        } else if (/^https:\/\/(www\.)?sanqixian\.com$/i.test(orig)) {
          list.push(orig, FALLBACK_ORIGIN);
        }
      }
    } catch (_) {}

    if (_activeOrigin && list.indexOf(_activeOrigin) === -1) {
      list.unshift(_activeOrigin);
    }
    if (list.indexOf(PRIMARY_ORIGIN) === -1) list.push(PRIMARY_ORIGIN);
    if (list.indexOf(FALLBACK_ORIGIN) === -1) list.push(FALLBACK_ORIGIN);
    return list;
  }

  /* -------------------- User Normalization -------------------- */

  function readLocalMetrics() {
    var xp = 0;
    var streak = 0;
    try {
      var dataApi = global.SQX_NATIVE_DATA;
      if (dataApi) {
        if (typeof dataApi.getDailyGoals === 'function') {
          var dg = dataApi.getDailyGoals();
          if (dg && Number.isFinite(Number(dg.xp))) xp = Math.max(xp, Number(dg.xp));
          if (dg && Number.isFinite(Number(dg.streakDays))) streak = Math.max(streak, Number(dg.streakDays));
        }
        if (typeof dataApi.getProgress === 'function') {
          var pg = dataApi.getProgress();
          if (pg && Number.isFinite(Number(pg.streakDays))) streak = Math.max(streak, Number(pg.streakDays));
        }
      }
    } catch (_) {}
    return { xp: xp, streak: streak };
  }

  function extractAvatarLetter(displayName, email) {
    var src = String(displayName || '').trim() || String(email || '').trim() || '三';
    var ch = src.charAt(0);
    return /[a-z]/.test(ch) ? ch.toUpperCase() : ch;
  }

  function normalizeUser(rawUser, rawStats) {
    if (!rawUser || typeof rawUser !== 'object') return null;
    var email = String(rawUser.email || '').trim();
    var displayName = String(
      rawUser.display_name ||
      rawUser.nickname ||
      (email ? email.split('@')[0] : '') ||
      '三七弦学员'
    ).trim();

    var mem = rawUser.membership && typeof rawUser.membership === 'object' ? rawUser.membership : null;
    var isPro = Boolean(
      rawUser.is_pro ||
      (mem && (mem.is_member || mem.is_lifetime)) ||
      (rawUser.tier && String(rawUser.tier).toLowerCase() !== 'free' && rawUser.tier !== '免费版')
    );

    var tier = 'free';
    if (mem) {
      if (mem.is_lifetime) tier = 'lifetime';
      else if (mem.is_member) tier = String(mem.tier || mem.tier_label || 'pro');
      else tier = String(mem.tier || 'free');
    } else if (rawUser.tier) {
      tier = String(rawUser.tier);
    } else if (isPro) {
      tier = 'pro';
    }

    var localM = readLocalMetrics();
    var remoteXp = Number(
      (rawStats && rawStats.xp != null ? rawStats.xp : null) != null
        ? rawStats.xp
        : (rawUser.xp != null ? rawUser.xp : 0)
    );
    var remoteStreak = Number(
      (rawStats && rawStats.streak != null ? rawStats.streak : null) != null
        ? rawStats.streak
        : (rawUser.streak != null ? rawUser.streak : 0)
    );

    return {
      id: String(rawUser.id != null ? rawUser.id : ''),
      email: email,
      display_name: displayName,
      tier: tier,
      is_pro: isPro,
      xp: Math.max(0, Math.round(Number.isFinite(remoteXp) ? remoteXp : 0), localM.xp),
      streak: Math.max(0, Math.round(Number.isFinite(remoteStreak) ? remoteStreak : 0), localM.streak),
      avatar_letter: extractAvatarLetter(displayName, email)
    };
  }

  function loadCachedUser() {
    var raw = readStorage(USER_CACHE_KEY);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      return normalizeUser(parsed, null);
    } catch (_) {
      return null;
    }
  }

  function saveCachedUser(user) {
    if (!user) {
      writeStorage(USER_CACHE_KEY, '');
    } else {
      try {
        writeStorage(USER_CACHE_KEY, JSON.stringify(user));
      } catch (_) {}
    }
  }

  /* -------------------- Reactive State Store -------------------- */

  var _initialToken = getSavedToken();
  var _initialCachedUser = _initialToken ? loadCachedUser() : null;
  var _initialLastSync = parseInt(readStorage(SYNC_TS_KEY) || '0', 10) || 0;

  var _state = {
    loggedIn: Boolean(_initialToken && _initialCachedUser),
    syncing: false,
    lastSyncAt: _initialLastSync,
    user: _initialCachedUser,
    error: null
  };

  function cloneUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      display_name: u.display_name,
      tier: u.tier,
      is_pro: u.is_pro,
      xp: u.xp,
      streak: u.streak,
      avatar_letter: u.avatar_letter
    };
  }

  function getState() {
    return {
      loggedIn: Boolean(_state.loggedIn),
      syncing: Boolean(_state.syncing),
      lastSyncAt: Number(_state.lastSyncAt || 0),
      user: cloneUser(_state.user),
      error: _state.error ? String(_state.error) : null
    };
  }

  function emitState(dispatchDomEvent) {
    var snap = getState();
    var copy = _listeners.slice();
    for (var i = 0; i < copy.length; i++) {
      try {
        copy[i](snap);
      } catch (_) {}
    }
    if (dispatchDomEvent !== false) {
      try {
        if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
          global.dispatchEvent(new global.CustomEvent('sqx-cloud-auth', { detail: snap }));
        }
      } catch (_) {}
    }
    return snap;
  }

  function patchState(patch, dispatchDomEvent) {
    if (patch && typeof patch === 'object') {
      if (Object.prototype.hasOwnProperty.call(patch, 'loggedIn')) _state.loggedIn = Boolean(patch.loggedIn);
      if (Object.prototype.hasOwnProperty.call(patch, 'syncing')) _state.syncing = Boolean(patch.syncing);
      if (Object.prototype.hasOwnProperty.call(patch, 'lastSyncAt')) {
        _state.lastSyncAt = Number(patch.lastSyncAt || 0);
        if (_state.lastSyncAt > 0) writeStorage(SYNC_TS_KEY, String(_state.lastSyncAt));
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'user')) {
        _state.user = patch.user ? cloneUser(patch.user) : null;
        saveCachedUser(_state.user);
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'error')) {
        _state.error = patch.error ? String(patch.error) : null;
      }
    }
    return emitState(dispatchDomEvent);
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') {
      return function () {};
    }
    if (_listeners.indexOf(fn) === -1) {
      _listeners.push(fn);
    }
    try {
      fn(getState());
    } catch (_) {}
    var active = true;
    return function unsubscribe() {
      if (!active) return;
      active = false;
      var idx = _listeners.indexOf(fn);
      if (idx !== -1) _listeners.splice(idx, 1);
    };
  }

  /* -------------------- Resilient Fetch with 6s Timeout & Origin Fallback -------------------- */

  function fetchWithTimeout(url, options, timeoutMs) {
    if (typeof global.fetch !== 'function') {
      return Promise.reject(new Error('当前运行环境不支持网络请求'));
    }
    var ms = Number(timeoutMs) > 0 ? Number(timeoutMs) : REQUEST_TIMEOUT_MS;
    var controller = typeof global.AbortController === 'function' ? new global.AbortController() : null;
    var opts = Object.assign({}, options || {});
    if (controller) opts.signal = controller.signal;

    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        try {
          if (controller) controller.abort();
        } catch (_) {}
        var err = new Error('连接云端超时');
        err.isTimeout = true;
        err.isNetwork = true;
        reject(err);
      }, ms);

      Promise.resolve()
        .then(function () {
          return global.fetch(url, opts);
        })
        .then(function (res) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(res);
        })
        .catch(function (err) {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          var outErr = err instanceof Error ? err : new Error(String(err || '网络不可用'));
          outErr.isNetwork = true;
          reject(outErr);
        });
    });
  }

  function buildHeaders(extra) {
    var headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json'
    };
    var tok = getSavedToken();
    if (tok && tok.indexOf('session:') !== 0) {
      headers.Authorization = 'Bearer ' + tok;
    }
    if (extra && typeof extra === 'object') {
      var ks = Object.keys(extra);
      for (var i = 0; i < ks.length; i++) {
        headers[ks[i]] = extra[ks[i]];
      }
    }
    return headers;
  }

  function requestApi(path, opts) {
    var origins = getOriginCandidates();
    var reqOpts = opts || {};
    var method = String(reqOpts.method || 'GET').toUpperCase();
    var timeoutMs = Number(reqOpts.timeoutMs) > 0 ? Number(reqOpts.timeoutMs) : REQUEST_TIMEOUT_MS;

    var fetchInit = {
      method: method,
      credentials: 'include',
      headers: buildHeaders(reqOpts.headers)
    };
    if (reqOpts.body !== undefined) {
      fetchInit.body = typeof reqOpts.body === 'string' ? reqOpts.body : JSON.stringify(reqOpts.body);
    }

    var idx = 0;
    var lastError = null;

    function attemptNext() {
      if (idx >= origins.length) {
        return Promise.resolve({
          ok: false,
          status: 0,
          offline: true,
          data: null,
          error: (lastError && lastError.message) || '当前处于离线状态或云端暂不可达'
        });
      }
      var origin = origins[idx++];
      var fullUrl = origin + path;

      return fetchWithTimeout(fullUrl, fetchInit, timeoutMs)
        .then(function (res) {
          return res.text().then(function (text) {
            var parsed = null;
            if (text) {
              try {
                parsed = JSON.parse(text);
              } catch (_) {
                parsed = null;
              }
            }
            if (res.ok) {
              _activeOrigin = origin;
              return {
                ok: true,
                status: res.status,
                offline: false,
                origin: origin,
                data: parsed || {}
              };
            }
            // Retry fallback origin only on 5xx server gateway errors.
            if (res.status >= 500 && idx < origins.length) {
              lastError = new Error((parsed && parsed.detail) || ('云端服务暂不可用（HTTP ' + res.status + '）'));
              return attemptNext();
            }
            return {
              ok: false,
              status: res.status,
              offline: false,
              origin: origin,
              data: parsed || {},
              error: (parsed && (parsed.detail || parsed.message || parsed.error)) || ('请求失败（HTTP ' + res.status + '）')
            };
          });
        })
        .catch(function (err) {
          lastError = err;
          return attemptNext();
        });
    }

    return attemptNext();
  }

  /* -------------------- Local <-> Cloud Progress Bridge -------------------- */

  function mergeRemoteProgressIntoLocal(remoteBag) {
    if (!remoteBag || typeof remoteBag !== 'object') return false;
    try {
      var dataApi = global.SQX_NATIVE_DATA;
      if (dataApi && typeof dataApi.mergeCloudProgress === 'function') {
        dataApi.mergeCloudProgress(remoteBag);
        return true;
      }
    } catch (_) {}
    return false;
  }

  function buildMergedPushPayload(remoteBag) {
    try {
      var dataApi = global.SQX_NATIVE_DATA;
      if (dataApi && typeof dataApi.buildCloudProgressBag === 'function') {
        return dataApi.buildCloudProgressBag(remoteBag || {});
      }
    } catch (_) {}
    return Object.assign({}, remoteBag || {});
  }

  /* -------------------- Public APIs -------------------- */

  function syncNow() {
    if (!_state.loggedIn && !getSavedToken()) {
      return Promise.resolve({ ok: false, synced: false, state: getState() });
    }
    if (_syncPromise) return _syncPromise;

    patchState({ syncing: true, error: null }, true);

    _syncPromise = requestApi('/api/progress', { method: 'GET', timeoutMs: REQUEST_TIMEOUT_MS })
      .then(function (getRes) {
        if (!getRes.ok) {
          if (getRes.status === 401 || getRes.status === 403) {
            writeStorage(TOKEN_STORAGE_KEY, '');
            var cleared = patchState({
              loggedIn: false,
              syncing: false,
              user: null,
              error: '登录态已过期，请重新登录'
            }, true);
            return { ok: false, synced: false, error: cleared.error, state: cleared };
          }
          var offlineSnap = patchState({
            syncing: false,
            error: getRes.offline ? '当前离线，已安全保留本地学习进度' : getRes.error
          }, true);
          return { ok: false, synced: false, offline: Boolean(getRes.offline), error: offlineSnap.error, state: offlineSnap };
        }

        var remoteData = (getRes.data && typeof getRes.data.data === 'object' && getRes.data.data) ? getRes.data.data : {};
        mergeRemoteProgressIntoLocal(remoteData);

        var mergedBag = buildMergedPushPayload(remoteData);
        return requestApi('/api/progress', {
          method: 'PUT',
          body: { data: mergedBag },
          timeoutMs: REQUEST_TIMEOUT_MS
        }).then(function (putRes) {
          var syncTs = (putRes.ok && putRes.data && putRes.data.updated_at) ||
            (getRes.data && getRes.data.updated_at) ||
            Date.now();
          var refreshedUser = _state.user ? normalizeUser(_state.user, (putRes.data && putRes.data.stats) || (getRes.data && getRes.data.stats) || null) : null;
          var doneSnap = patchState({
            syncing: false,
            lastSyncAt: syncTs,
            user: refreshedUser || _state.user,
            error: putRes.ok ? null : (putRes.offline ? '已拉取云端进度，当前离线暂缓上传' : null)
          }, true);
          return {
            ok: Boolean(putRes.ok || getRes.ok),
            synced: Boolean(putRes.ok),
            lastSyncAt: doneSnap.lastSyncAt,
            state: doneSnap
          };
        });
      })
      .catch(function () {
        var safeSnap = patchState({
          syncing: false,
          error: '当前离线，本地学习进度已安全保存'
        }, true);
        return { ok: false, synced: false, offline: true, error: safeSnap.error, state: safeSnap };
      })
      .then(function (result) {
        _syncPromise = null;
        return result;
      });

    return _syncPromise;
  }

  function runPostLoginSyncInBackground(initialUser, initialStats) {
    if (_syncPromise) return _syncPromise;
    _syncPromise = Promise.all([
      requestApi('/api/auth/me', { method: 'GET', timeoutMs: REQUEST_TIMEOUT_MS }),
      requestApi('/api/progress', { method: 'GET', timeoutMs: REQUEST_TIMEOUT_MS })
    ])
      .then(function (pair) {
        if (!_state.loggedIn) return { ok: false, synced: false, state: getState() };
        var meRes = pair[0];
        var progRes = pair[1];
        var finalUser = initialUser || _state.user;

        if (meRes && meRes.ok && meRes.data && meRes.data.authenticated && meRes.data.user) {
          finalUser = normalizeUser(meRes.data.user, meRes.data.stats || initialStats || null);
        }

        var syncTs = _state.lastSyncAt || 0;
        if (progRes && progRes.ok && progRes.data) {
          var remoteBag = (progRes.data.data && typeof progRes.data.data === 'object') ? progRes.data.data : {};
          mergeRemoteProgressIntoLocal(remoteBag);
          syncTs = progRes.data.updated_at || Date.now();

          var mergedBag = buildMergedPushPayload(remoteBag);
          return requestApi('/api/progress', {
            method: 'PUT',
            body: { data: mergedBag },
            timeoutMs: REQUEST_TIMEOUT_MS
          }).then(function (putRes) {
            if (!_state.loggedIn) return { ok: false, synced: false, state: getState() };
            var mergedStats = (putRes && putRes.ok && putRes.data && putRes.data.stats) ||
              (progRes.data && progRes.data.stats) || null;
            if (mergedStats && finalUser) {
              finalUser = normalizeUser(finalUser, mergedStats);
            }
            var okSnap = patchState({
              loggedIn: true,
              syncing: false,
              lastSyncAt: (putRes && putRes.ok && putRes.data && putRes.data.updated_at) || syncTs || Date.now(),
              user: finalUser,
              error: null
            }, true);
            return { ok: true, synced: Boolean(putRes && putRes.ok), user: okSnap.user, state: okSnap };
          });
        }

        var readySnap = patchState({
          loggedIn: true,
          syncing: false,
          lastSyncAt: syncTs || Date.now(),
          user: finalUser,
          error: null
        }, true);
        return { ok: true, synced: false, user: readySnap.user, state: readySnap };
      })
      .catch(function () {
        var quietSnap = patchState({
          syncing: false
        }, true);
        return { ok: false, synced: false, offline: true, state: quietSnap };
      })
      .then(function (res) {
        _syncPromise = null;
        return res;
      });
    return _syncPromise;
  }

  function establishSessionFromAuthResponse(d, email) {
    var tokenVal = String(
      d.token ||
      d.access_token ||
      d.session_token ||
      ('session:' + String((d.user && d.user.id) || email))
    );
    writeStorage(TOKEN_STORAGE_KEY, tokenVal);

    var initialUser = normalizeUser(d.user, d.stats || null);
    var readySnap = patchState({
      loggedIn: true,
      syncing: true,
      user: initialUser,
      error: null
    }, true);

    // Decouple bidirectional progress pull/merge/push into background so auth modal closes immediately.
    runPostLoginSyncInBackground(initialUser, d.stats || null);
    return { ok: true, user: readySnap.user, state: readySnap };
  }

  function login(emailOrObj, maybePassword) {
    var email = '';
    var password = '';
    if (emailOrObj && typeof emailOrObj === 'object') {
      email = String(emailOrObj.email || '').trim();
      password = String(emailOrObj.password || '');
    } else {
      email = String(emailOrObj || '').trim();
      password = String(maybePassword || '');
    }

    if (!email || email.indexOf('@') === -1) {
      var badEmail = patchState({ error: '请输入合法的邮箱地址' }, true);
      return Promise.resolve({ ok: false, error: badEmail.error, state: badEmail });
    }
    if (!password) {
      var badPw = patchState({ error: '请输入登录密码' }, true);
      return Promise.resolve({ ok: false, error: badPw.error, state: badPw });
    }

    patchState({ syncing: true, error: null }, true);

    return requestApi('/api/auth/login', {
      method: 'POST',
      body: { email: email, password: password },
      timeoutMs: REQUEST_TIMEOUT_MS
    })
      .then(function (loginRes) {
        if (!loginRes.ok || !loginRes.data || !loginRes.data.user) {
          var msg = (loginRes && loginRes.error) || '登录失败，请检查账号密码或网络状态';
          var failSnap = patchState({ syncing: false, error: msg }, true);
          return { ok: false, error: msg, status: loginRes ? loginRes.status : 0, state: failSnap };
        }
        return establishSessionFromAuthResponse(loginRes.data, email);
      })
      .catch(function () {
        var netSnap = patchState({
          syncing: false,
          error: '当前无法连接三七弦云端，请检查网络后再试'
        }, true);
        return { ok: false, error: netSnap.error, offline: true, state: netSnap };
      });
  }

  function register(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var email = String(cfg.email || '').trim();
    var password = String(cfg.password || '');
    var nickname = String(cfg.nickname || '').trim();
    var code = String(cfg.code || '').trim();

    if (!email || email.indexOf('@') === -1) {
      var badEmail = patchState({ error: '请输入合法的邮箱地址' }, true);
      return Promise.resolve({ ok: false, error: badEmail.error, state: badEmail });
    }
    if (password.length < 8) {
      var badPw = patchState({ error: '密码长度至少需要 8 位字符' }, true);
      return Promise.resolve({ ok: false, error: badPw.error, state: badPw });
    }

    patchState({ syncing: true, error: null }, true);
    var body = { email: email, password: password };
    if (nickname) body.nickname = nickname;
    if (code) body.code = code;

    return requestApi('/api/auth/register', {
      method: 'POST',
      body: body,
      timeoutMs: REQUEST_TIMEOUT_MS
    })
      .then(function (regRes) {
        if (!regRes.ok || !regRes.data || !regRes.data.user) {
          var msg = (regRes && regRes.error) || '注册失败，请检查邮箱、验证码或网络状态';
          var failSnap = patchState({ syncing: false, error: msg }, true);
          return { ok: false, error: msg, status: regRes ? regRes.status : 0, state: failSnap };
        }
        return establishSessionFromAuthResponse(regRes.data, email);
      })
      .catch(function () {
        var netSnap = patchState({
          syncing: false,
          error: '当前无法连接三七弦云端，请检查网络后再试'
        }, true);
        return { ok: false, error: netSnap.error, offline: true, state: netSnap };
      });
  }

  function sendCode(emailRaw, purposeRaw) {
    var email = String(emailRaw || '').trim();
    var purpose = purposeRaw === 'reset' ? 'reset' : 'register';
    if (!email || email.indexOf('@') === -1) {
      return Promise.resolve({ ok: false, error: '请先输入合法的邮箱地址' });
    }
    return requestApi('/api/auth/send-code', {
      method: 'POST',
      body: { email: email, purpose: purpose },
      timeoutMs: REQUEST_TIMEOUT_MS
    })
      .then(function (res) {
        if (!res.ok) {
          return { ok: false, status: res.status, error: res.error || '发送验证码失败，请稍后重试' };
        }
        return {
          ok: true,
          status: res.status,
          message: (res.data && res.data.message) || '验证码已发送至邮箱，请查收',
          data: res.data || {}
        };
      })
      .catch(function () {
        return { ok: false, offline: true, error: '当前无法连接三七弦云端，请稍后再试' };
      });
  }

  function resetPassword(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var email = String(cfg.email || '').trim();
    var code = String(cfg.code || '').trim();
    var newPassword = String(cfg.new_password || cfg.newPassword || cfg.password || '');

    if (!email || email.indexOf('@') === -1) {
      return Promise.resolve({ ok: false, error: '请输入合法的邮箱地址' });
    }
    if (code.length !== 6) {
      return Promise.resolve({ ok: false, error: '请输入 6 位邮箱验证码' });
    }
    if (newPassword.length < 8) {
      return Promise.resolve({ ok: false, error: '新密码至少需要 8 位字符' });
    }

    return requestApi('/api/auth/reset-password', {
      method: 'POST',
      body: { email: email, code: code, new_password: newPassword },
      timeoutMs: REQUEST_TIMEOUT_MS
    })
      .then(function (res) {
        if (!res.ok) {
          return { ok: false, status: res.status, error: res.error || '密码重置失败，请检查验证码' };
        }
        return {
          ok: true,
          status: res.status,
          message: (res.data && res.data.message) || '密码已重置，请使用新密码登录'
        };
      })
      .catch(function () {
        return { ok: false, offline: true, error: '当前无法连接三七弦云端，请稍后再试' };
      });
  }

  function submitArena(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var slug = String(cfg.slug || '').trim().toLowerCase();
    var codeSnippet = String(cfg.code_snippet != null ? cfg.code_snippet : (cfg.code || ''));
    if (!slug) {
      return Promise.resolve({ ok: false, error: '缺少算子标识' });
    }
    if (!_state.loggedIn && !getSavedToken()) {
      return Promise.resolve({ ok: false, guest: true, error: '请先登录三七弦账号后再提交服务端判题' });
    }
    return requestApi('/api/arena/submit', {
      method: 'POST',
      body: { slug: slug, code_snippet: codeSnippet },
      timeoutMs: 12000
    })
      .then(function (res) {
        if (!res.ok) {
          return {
            ok: false,
            status: res.status,
            offline: Boolean(res.offline),
            error: res.error || '服务端判题暂不可用',
            data: res.data || null
          };
        }
        return { ok: true, status: res.status, data: res.data || {} };
      })
      .catch(function () {
        return { ok: false, offline: true, error: '当前处于离线状态，已保留本地契约自检结果' };
      });
  }

  function postCommunity(payload) {
    if (!_state.loggedIn && !getSavedToken()) {
      return Promise.resolve({ ok: false, guest: true, error: '未登录云端账号' });
    }
    return requestApi('/api/community/posts', {
      method: 'POST',
      body: payload,
      timeoutMs: REQUEST_TIMEOUT_MS
    });
  }

  function postCommunityReply(remotePostId, payload) {
    var pid = Number(remotePostId);
    if (!Number.isFinite(pid) || pid <= 0) {
      return Promise.resolve({ ok: false, error: '无远端帖文编号' });
    }
    if (!_state.loggedIn && !getSavedToken()) {
      return Promise.resolve({ ok: false, guest: true, error: '未登录云端账号' });
    }
    return requestApi('/api/community/posts/' + pid + '/replies', {
      method: 'POST',
      body: payload,
      timeoutMs: REQUEST_TIMEOUT_MS
    });
  }

  function logout() {
    var prevToken = getSavedToken();
    var hadToken = Boolean(prevToken || _state.loggedIn);
    writeStorage(TOKEN_STORAGE_KEY, '');
    writeStorage(USER_CACHE_KEY, '');
    writeStorage(SYNC_TS_KEY, '');

    var snap = patchState({
      loggedIn: false,
      syncing: false,
      lastSyncAt: 0,
      user: null,
      error: null
    }, true);

    if (hadToken) {
      var extraHeaders = (prevToken && prevToken.indexOf('session:') !== 0)
        ? { Authorization: 'Bearer ' + prevToken }
        : undefined;
      requestApi('/api/auth/logout', { method: 'POST', headers: extraHeaders, timeoutMs: 3500 }).catch(function () {});
    }
    return Promise.resolve({ ok: true, state: snap });
  }

  function fetchLeaderboard(limitOrOpts) {
    var qs = '';
    if (limitOrOpts && typeof limitOrOpts === 'object') {
      var parts = [];
      if (limitOrOpts.board) parts.push('board=' + encodeURIComponent(String(limitOrOpts.board)));
      if (limitOrOpts.window) parts.push('window=' + encodeURIComponent(String(limitOrOpts.window)));
      if (limitOrOpts.role) parts.push('role=' + encodeURIComponent(String(limitOrOpts.role)));
      var limObj = Math.max(1, Math.min(100, parseInt(limitOrOpts.limit, 10) || 30));
      parts.push('limit=' + limObj);
      qs = '?' + parts.join('&');
    } else {
      var lim = Math.max(1, Math.min(100, parseInt(limitOrOpts, 10) || 30));
      qs = '?limit=' + lim;
    }

    return requestApi('/api/leaderboard' + qs, { method: 'GET', timeoutMs: REQUEST_TIMEOUT_MS })
      .then(function (res) {
        if (!res || !res.ok || !res.data || typeof res.data !== 'object') {
          return null;
        }
        return res.data;
      })
      .catch(function () {
        return null;
      });
  }

  /* -------------------- Silent Boot Session Verification (1.5s Deferred) -------------------- */

  function silentBootCheck() {
    if (!getSavedToken()) return;
    requestApi('/api/auth/me', { method: 'GET', timeoutMs: REQUEST_TIMEOUT_MS })
      .then(function (res) {
        if (!res) return;
        if (res.ok && res.data && res.data.authenticated && res.data.user) {
          var verifiedUser = normalizeUser(res.data.user, res.data.stats || null);
          patchState({
            loggedIn: true,
            user: verifiedUser,
            error: null
          }, true);
          syncNow().catch(function () {});
          return;
        }
        if ((res.ok && res.data && res.data.authenticated === false) || res.status === 401 || res.status === 403) {
          writeStorage(TOKEN_STORAGE_KEY, '');
          writeStorage(USER_CACHE_KEY, '');
          patchState({
            loggedIn: false,
            syncing: false,
            user: null,
            error: null
          }, true);
        }
      })
      .catch(function () {
        // Offline at boot: keep cached state silently without blocking UI.
      });
  }

  if (typeof global.setTimeout === 'function' && _initialToken) {
    global.setTimeout(silentBootCheck, BOOT_CHECK_DELAY_MS);
  }

  /* Debounced cloud sync whenever mobile/desktop desk queue changes while logged in */
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('sqx-desk-queue', function (ev) {
      if (ev && ev.detail && ev.detail.__fromCloudSync) return;
      if (!_state.loggedIn && !getSavedToken()) return;
      if (_deskSyncTimer) clearTimeout(_deskSyncTimer);
      _deskSyncTimer = setTimeout(function () {
        _deskSyncTimer = null;
        if (_state.loggedIn) syncNow().catch(function () {});
      }, DESK_SYNC_DEBOUNCE_MS);
    });
  }

  /* -------------------- Public Frozen Contract -------------------- */

  global.SQX_CLOUD = {
    getState: getState,
    login: login,
    register: register,
    sendCode: sendCode,
    resetPassword: resetPassword,
    logout: logout,
    syncNow: syncNow,
    submitArena: submitArena,
    postCommunity: postCommunity,
    postCommunityReply: postCommunityReply,
    fetchLeaderboard: fetchLeaderboard,
    subscribe: subscribe
  };
})(typeof window !== 'undefined' ? window : globalThis);
