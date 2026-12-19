/* ============================================================================
   三七弦 · 原生三端统一应用内更新引擎 (core/updater.js)
   契约：window.SQX_UPDATER
   覆盖运行形态：tauri-desktop（Windows/macOS）、tauri-android（APK）、pwa（离线缓存）
   设计原则：纯原生零依赖 Vanilla JS；离线零未捕获 Promise Rejection；所有状态跃迁
            同时通知 subscribe 回调并派发 CustomEvent('sqx-updater-state')。
   ============================================================================ */
(function (global) {
  'use strict';

  var MANIFEST_ENDPOINTS = [
    'https://sanqixian.com/downloads/latest.json',
    'https://sanqixian.cn/downloads/latest.json'
  ];
  var FETCH_TIMEOUT_MS = 6500;
  var AUTO_CHECK_DELAY_MS = 3000;
  var PWA_WAITING_NOTE = '新版本离线资源已就绪，点击即可 1 秒刷新生效';
  var OFFLINE_ERROR_NOTE = '当前离线或网络波动，稍后可再检查';
  var ANDROID_DOWNLOAD_NOTE = '正在拉起系统下载新版安装包，完成后点击「更新」即可覆盖升级';

  var _initialVersion = String((global && global.SQX_APP_VERSION) || '1.0.4').trim() || '1.0.4';
  var _runtimePlatform = '';
  var _runtimeArch = '';
  var _nativeDesktopReady = false;
  var _runtimeInfoPromise = null;
  var _activeCheckPromise = null;
  var _autoCheckTimer = null;
  var _pwaReloadTriggered = false;
  var _watchedRegs = typeof WeakSet === 'function' ? new WeakSet() : null;
  var _listeners = [];

  /* -------------------- Runtime Detection -------------------- */

  function hasTauriCoreInvoke() {
    return Boolean(
      global &&
      global.__TAURI__ &&
      global.__TAURI__.core &&
      typeof global.__TAURI__.core.invoke === 'function'
    );
  }

  function hasTauriEventListen() {
    return Boolean(
      global &&
      global.__TAURI__ &&
      global.__TAURI__.event &&
      typeof global.__TAURI__.event.listen === 'function'
    );
  }

  function getUserAgent() {
    try {
      return String((global.navigator && global.navigator.userAgent) || '');
    } catch (_) {
      return '';
    }
  }

  function getRuntimeKind() {
    var hasTauri = Boolean(global && global.__TAURI__);
    if (hasTauri) {
      if (_runtimePlatform === 'android' || /Android/i.test(getUserAgent())) {
        return 'tauri-android';
      }
      return 'tauri-desktop';
    }
    return 'pwa';
  }

  function detectDesktopOs() {
    var p = String(_runtimePlatform || '').toLowerCase();
    if (p === 'macos' || p === 'darwin' || p === 'osx') return 'macos';
    if (p === 'windows' || p === 'win32' || p === 'win') return 'windows';
    if (p === 'linux') return 'linux';
    var ua = getUserAgent();
    var navPlat = '';
    try {
      navPlat = String((global.navigator && global.navigator.platform) || '');
    } catch (_) {}
    var probe = ua + ' ' + navPlat;
    if (/Mac|Darwin/i.test(probe)) return 'macos';
    if (/Win/i.test(probe)) return 'windows';
    if (/Linux/i.test(probe)) return 'linux';
    return 'windows';
  }

  function detectDesktopArch() {
    var a = String(_runtimeArch || '').toLowerCase();
    if (a.indexOf('aarch64') !== -1 || a.indexOf('arm64') !== -1) return 'arm64';
    if (a.indexOf('x86_64') !== -1 || a.indexOf('amd64') !== -1 || a.indexOf('x64') !== -1) return 'x64';
    var ua = getUserAgent();
    if (/arm64|aarch64/i.test(ua)) return 'arm64';
    return 'x64';
  }

  /* -------------------- Semver Comparison -------------------- */

  function parseSemver(raw) {
    var s = String(raw == null ? '' : raw).trim().replace(/^v/i, '');
    if (!s) return { core: [0, 0, 0], pre: [] };
    var plusIdx = s.indexOf('+');
    if (plusIdx !== -1) s = s.slice(0, plusIdx);
    var dashIdx = s.indexOf('-');
    var coreStr = dashIdx === -1 ? s : s.slice(0, dashIdx);
    var preStr = dashIdx === -1 ? '' : s.slice(dashIdx + 1);
    var core = coreStr ? coreStr.split('.').map(function (seg) {
      var n = parseInt(seg, 10);
      return Number.isFinite(n) ? n : 0;
    }) : [0, 0, 0];
    while (core.length < 3) core.push(0);
    var pre = preStr ? preStr.split('.').filter(Boolean).map(function (seg) {
      return /^\d+$/.test(seg) ? parseInt(seg, 10) : seg.toLowerCase();
    }) : [];
    return { core: core, pre: pre };
  }

  function compareSemver(a, b) {
    var pa = parseSemver(a);
    var pb = parseSemver(b);
    var maxCore = Math.max(pa.core.length, pb.core.length);
    for (var i = 0; i < maxCore; i++) {
      var na = i < pa.core.length ? pa.core[i] : 0;
      var nb = i < pb.core.length ? pb.core[i] : 0;
      if (na !== nb) return na > nb ? 1 : -1;
    }

    var aHasPre = pa.pre.length > 0;
    var bHasPre = pb.pre.length > 0;
    if (!aHasPre && !bHasPre) return 0;
    if (!aHasPre && bHasPre) return 1;
    if (aHasPre && !bHasPre) return -1;

    var maxPre = Math.max(pa.pre.length, pb.pre.length);
    for (var j = 0; j < maxPre; j++) {
      if (j >= pa.pre.length) return -1;
      if (j >= pb.pre.length) return 1;
      var va = pa.pre[j];
      var vb = pb.pre[j];
      if (va === vb) continue;
      var aNum = typeof va === 'number';
      var bNum = typeof vb === 'number';
      if (aNum && bNum) return va > vb ? 1 : -1;
      if (aNum && !bNum) return -1;
      if (!aNum && bNum) return 1;
      return va > vb ? 1 : -1;
    }
    return 0;
  }

  /* -------------------- State Store & Events -------------------- */

  var _state = {
    status: 'idle',
    currentVersion: _initialVersion,
    latestVersion: '',
    notes: '',
    downloadUrl: '',
    mirrorUrl: '',
    progressPct: 0,
    runtime: getRuntimeKind(),
    statusNote: '',
    checkedAt: 0
  };

  function getState() {
    return {
      status: _state.status,
      currentVersion: _state.currentVersion,
      latestVersion: _state.latestVersion,
      notes: _state.notes,
      downloadUrl: _state.downloadUrl,
      mirrorUrl: _state.mirrorUrl,
      progressPct: _state.progressPct,
      runtime: getRuntimeKind(),
      statusNote: _state.statusNote,
      checkedAt: _state.checkedAt
    };
  }

  function notifyListeners(snapshot) {
    var copy = _listeners.slice();
    for (var i = 0; i < copy.length; i++) {
      try {
        copy[i](snapshot);
      } catch (_) {}
    }
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-updater-state', { detail: snapshot }));
      }
    } catch (_) {}
  }

  function setState(patch) {
    if (patch && typeof patch === 'object') {
      var keys = Object.keys(patch);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (Object.prototype.hasOwnProperty.call(_state, k)) {
          _state[k] = patch[k];
        }
      }
    }
    _state.runtime = getRuntimeKind();
    var snap = getState();
    notifyListeners(snap);
    return snap;
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') {
      return function () {};
    }
    if (_listeners.indexOf(fn) === -1) {
      _listeners.push(fn);
    }
    var active = true;
    return function unsubscribe() {
      if (!active) return;
      active = false;
      var idx = _listeners.indexOf(fn);
      if (idx !== -1) _listeners.splice(idx, 1);
    };
  }

  /* -------------------- Lock Binary Version via Tauri -------------------- */

  function ensureRuntimeVersion() {
    if (_runtimeInfoPromise) return _runtimeInfoPromise;
    if (!hasTauriCoreInvoke()) {
      _runtimeInfoPromise = Promise.resolve(_state.currentVersion);
      return _runtimeInfoPromise;
    }
    _runtimeInfoPromise = Promise.resolve()
      .then(function () {
        return global.__TAURI__.core.invoke('get_client_runtime_info');
      })
      .then(function (info) {
        if (info && typeof info === 'object') {
          if (info.platform) _runtimePlatform = String(info.platform).toLowerCase();
          if (info.arch) _runtimeArch = String(info.arch).toLowerCase();
          var v = String(info.version || '').trim().replace(/^v/i, '');
          if (v && v !== _state.currentVersion) {
            setState({ currentVersion: v });
          } else {
            _state.runtime = getRuntimeKind();
          }
        }
        return _state.currentVersion;
      })
      .catch(function () {
        return _state.currentVersion;
      });
    return _runtimeInfoPromise;
  }

  /* -------------------- Manifest Fetching -------------------- */

  function fetchJsonWithTimeout(url, timeoutMs) {
    if (typeof global.fetch !== 'function') {
      return Promise.reject(new Error('fetch unavailable'));
    }
    var controller = typeof global.AbortController === 'function' ? new global.AbortController() : null;
    var timer = null;
    var timedOut = false;

    return new Promise(function (resolve, reject) {
      if (timeoutMs > 0) {
        timer = setTimeout(function () {
          timedOut = true;
          if (controller) {
            try { controller.abort(); } catch (_) {}
          }
          reject(new Error('manifest fetch timeout'));
        }, timeoutMs);
        if (timer && typeof timer.unref === 'function') {
          try { timer.unref(); } catch (_) {}
        }
      }

      var opts = { method: 'GET', cache: 'no-store' };
      if (controller) opts.signal = controller.signal;

      Promise.resolve()
        .then(function () { return global.fetch(url, opts); })
        .then(function (res) {
          if (!res || !res.ok) {
            throw new Error('HTTP ' + (res ? res.status : 'ERR'));
          }
          return res.json();
        })
        .then(function (data) {
          if (timer) clearTimeout(timer);
          if (timedOut) return;
          if (!data || typeof data !== 'object') {
            reject(new Error('invalid manifest json'));
            return;
          }
          resolve(data);
        })
        .catch(function (err) {
          if (timer) clearTimeout(timer);
          if (timedOut) return;
          reject(err || new Error('manifest fetch failed'));
        });
    });
  }

  function fetchManifest() {
    var ts = Date.now();
    var primaryUrl = MANIFEST_ENDPOINTS[0] + '?t=' + ts;
    var fallbackUrl = MANIFEST_ENDPOINTS[1] + '?t=' + ts;
    return fetchJsonWithTimeout(primaryUrl, FETCH_TIMEOUT_MS).catch(function () {
      return fetchJsonWithTimeout(fallbackUrl, FETCH_TIMEOUT_MS);
    });
  }

  /* -------------------- Platform Desktop URL Resolution -------------------- */

  function extractUrlPair(entry) {
    if (!entry) return { downloadUrl: '', mirrorUrl: '' };
    if (typeof entry === 'string') return { downloadUrl: entry, mirrorUrl: '' };
    if (typeof entry === 'object') {
      return {
        downloadUrl: String(entry.url || entry.downloadUrl || ''),
        mirrorUrl: String(entry.mirrorUrl || entry.mirror || '')
      };
    }
    return { downloadUrl: '', mirrorUrl: '' };
  }

  function resolveDesktopDownloadUrls(desktopNode) {
    if (!desktopNode || typeof desktopNode !== 'object') {
      return { downloadUrl: '', mirrorUrl: '' };
    }
    var os = detectDesktopOs();
    var arch = detectDesktopArch();
    var candidates = [];

    if (os === 'macos') {
      if (arch === 'arm64') {
        candidates.push(desktopNode.macosArm64, desktopNode.macArm64, desktopNode.darwinArm64);
        if (desktopNode.macos && typeof desktopNode.macos === 'object') {
          candidates.push(desktopNode.macos.arm64, desktopNode.macos.aarch64);
        }
        if (desktopNode.platforms) {
          candidates.push(desktopNode.platforms['darwin-aarch64'], desktopNode.platforms['macos-arm64']);
        }
      } else {
        candidates.push(desktopNode.macosX64, desktopNode.macX64, desktopNode.darwinX64);
        if (desktopNode.macos && typeof desktopNode.macos === 'object') {
          candidates.push(desktopNode.macos.x64, desktopNode.macos.x86_64);
        }
        if (desktopNode.platforms) {
          candidates.push(desktopNode.platforms['darwin-x86_64'], desktopNode.platforms['macos-x64']);
        }
      }
      candidates.push(desktopNode.macos, desktopNode.mac, desktopNode.darwin, desktopNode.macosUrl, desktopNode.macUrl);
    } else if (os === 'linux') {
      if (desktopNode.platforms) {
        candidates.push(desktopNode.platforms['linux-x86_64'], desktopNode.platforms['linux-aarch64']);
      }
      candidates.push(desktopNode.linux, desktopNode.linuxUrl);
    } else {
      if (desktopNode.platforms) {
        candidates.push(desktopNode.platforms['windows-x86_64'], desktopNode.platforms['win-x64']);
      }
      candidates.push(
        desktopNode.windows,
        desktopNode.win,
        desktopNode.win32,
        desktopNode.windowsUrl,
        desktopNode.winUrl
      );
    }

    candidates.push(desktopNode);

    var downloadUrl = '';
    var mirrorUrl = '';
    for (var i = 0; i < candidates.length; i++) {
      var pair = extractUrlPair(candidates[i]);
      if (!downloadUrl && pair.downloadUrl) downloadUrl = pair.downloadUrl;
      if (!mirrorUrl && pair.mirrorUrl) mirrorUrl = pair.mirrorUrl;
      if (downloadUrl && mirrorUrl) break;
    }

    if (!mirrorUrl && desktopNode.mirrorUrl) {
      mirrorUrl = String(desktopNode.mirrorUrl);
    }
    return { downloadUrl: downloadUrl, mirrorUrl: mirrorUrl };
  }

  /* -------------------- PWA Service Worker Helpers -------------------- */

  function getServiceWorkerRegistrationSafe() {
    try {
      if (!global.navigator || !('serviceWorker' in global.navigator)) {
        return Promise.resolve(null);
      }
      if (typeof global.navigator.serviceWorker.getRegistration !== 'function') {
        return Promise.resolve(null);
      }
      return Promise.resolve(global.navigator.serviceWorker.getRegistration()).catch(function () {
        return null;
      });
    } catch (_) {
      return Promise.resolve(null);
    }
  }

  function markPwaWaitingReady() {
    setState({
      status: 'available',
      latestVersion: _state.latestVersion || _state.currentVersion,
      notes: _state.notes || PWA_WAITING_NOTE,
      statusNote: PWA_WAITING_NOTE,
      checkedAt: Date.now()
    });
  }

  function attachSwRegistrationWatcher(reg) {
    if (!reg) return;
    if (_watchedRegs) {
      if (_watchedRegs.has(reg)) return;
      _watchedRegs.add(reg);
    } else if (reg.__sqxUpdaterWatched) {
      return;
    } else {
      try { reg.__sqxUpdaterWatched = true; } catch (_) {}
    }

    if (reg.waiting) {
      markPwaWaitingReady();
    }

    if (typeof reg.addEventListener === 'function') {
      reg.addEventListener('updatefound', function () {
        var installing = reg.installing;
        if (!installing || typeof installing.addEventListener !== 'function') return;
        installing.addEventListener('statechange', function () {
          var hasController = Boolean(global.navigator && global.navigator.serviceWorker && global.navigator.serviceWorker.controller);
          if (installing.state === 'installed' && hasController) {
            markPwaWaitingReady();
          }
        });
      });
    }
  }

  function hookServiceWorkerUpdates() {
    if (getRuntimeKind() !== 'pwa') return;
    getServiceWorkerRegistrationSafe().then(function (reg) {
      if (reg) attachSwRegistrationWatcher(reg);
    }).catch(function () {});
    try {
      if (global.navigator && global.navigator.serviceWorker && global.navigator.serviceWorker.ready &&
          typeof global.navigator.serviceWorker.ready.then === 'function') {
        global.navigator.serviceWorker.ready.then(function (reg) {
          if (reg) attachSwRegistrationWatcher(reg);
        }).catch(function () {});
      }
    } catch (_) {}
  }

  function reloadPwaWithCacheBust() {
    if (_pwaReloadTriggered) return;
    _pwaReloadTriggered = true;
    try {
      if (global.location && typeof global.URL === 'function' && global.location.href) {
        var u = new global.URL(global.location.href);
        u.searchParams.set('_upd', String(Date.now()));
        if (typeof global.location.replace === 'function') {
          global.location.replace(u.toString());
          return;
        }
      }
    } catch (_) {}
    try {
      if (global.location && typeof global.location.reload === 'function') {
        global.location.reload();
      }
    } catch (_) {}
  }

  /* -------------------- External URL Helper -------------------- */

  function openExternalUrlSafe(url) {
    var target = String(url || '').trim();
    if (!target) return Promise.resolve(false);
    if (hasTauriCoreInvoke()) {
      return Promise.resolve()
        .then(function () {
          return global.__TAURI__.core.invoke('open_external_url', { url: target });
        })
        .then(function () { return true; })
        .catch(function () {
          try {
            if (typeof global.open === 'function') {
              global.open(target, '_blank', 'noopener');
              return true;
            }
          } catch (_) {}
          return false;
        });
    }
    try {
      if (typeof global.open === 'function') {
        global.open(target, '_blank', 'noopener');
        return Promise.resolve(true);
      }
    } catch (_) {}
    return Promise.resolve(false);
  }

  /* -------------------- Core Check Flow -------------------- */

  function finishUpToDate(silent, latestVer) {
    return setState({
      status: silent ? 'idle' : 'up-to-date',
      latestVersion: latestVer || _state.currentVersion,
      notes: '',
      downloadUrl: '',
      mirrorUrl: '',
      progressPct: 0,
      statusNote: silent ? '' : '当前已是最新版本',
      checkedAt: Date.now()
    });
  }

  function finishOfflineOrError(silent) {
    if (silent) {
      return setState({
        status: _state.status === 'available' ? 'available' : 'idle',
        statusNote: _state.status === 'available' ? _state.statusNote : ''
      });
    }
    return setState({
      status: 'error',
      statusNote: OFFLINE_ERROR_NOTE,
      checkedAt: Date.now()
    });
  }

  function runCheckInternal(silent) {
    return ensureRuntimeVersion().then(function (currentVersion) {
      var runtime = getRuntimeKind();

      /* -------- 1. PWA -------- */
      if (runtime === 'pwa') {
        var swWaiting = false;
        return getServiceWorkerRegistrationSafe()
          .then(function (reg) {
            if (!reg) return;
            attachSwRegistrationWatcher(reg);
            var upd = typeof reg.update === 'function'
              ? Promise.resolve(reg.update()).catch(function () {})
              : Promise.resolve();
            return upd.then(function () {
              if (reg.waiting) {
                swWaiting = true;
                setState({
                  status: 'available',
                  latestVersion: _state.latestVersion || currentVersion,
                  notes: PWA_WAITING_NOTE,
                  statusNote: PWA_WAITING_NOTE,
                  checkedAt: Date.now()
                });
              }
            });
          })
          .catch(function () {})
          .then(function () {
            return fetchManifest().then(function (manifest) {
              var pwaNode = manifest && manifest.pwa;
              var remoteVer = pwaNode && pwaNode.version ? String(pwaNode.version).trim() : '';
              if (remoteVer && compareSemver(remoteVer, currentVersion) > 0) {
                var notes = String((manifest && manifest.notes) || (pwaNode && pwaNode.notes) || PWA_WAITING_NOTE);
                return setState({
                  status: 'available',
                  latestVersion: remoteVer,
                  notes: notes,
                  downloadUrl: String((pwaNode && pwaNode.url) || ''),
                  mirrorUrl: String((pwaNode && pwaNode.mirrorUrl) || ''),
                  progressPct: 0,
                  statusNote: '发现新版本 v' + remoteVer.replace(/^v/i, '') + '，点击即可刷新生效',
                  checkedAt: Date.now()
                });
              }
              if (swWaiting) {
                return getState();
              }
              return finishUpToDate(silent, remoteVer || currentVersion);
            }).catch(function () {
              if (swWaiting) {
                return getState();
              }
              return finishOfflineOrError(silent);
            });
          });
      }

      /* -------- 2. Tauri Android -------- */
      if (runtime === 'tauri-android') {
        return fetchManifest()
          .then(function (manifest) {
            var androidNode = manifest && manifest.android;
            var remoteVer = androidNode && androidNode.version ? String(androidNode.version).trim() : '';
            if (remoteVer && compareSemver(remoteVer, currentVersion) > 0) {
              return setState({
                status: 'available',
                latestVersion: remoteVer,
                notes: String((manifest && manifest.notes) || (androidNode && androidNode.notes) || ''),
                downloadUrl: String((androidNode && androidNode.url) || ''),
                mirrorUrl: String((androidNode && androidNode.mirrorUrl) || ''),
                progressPct: 0,
                statusNote: '发现 Android 新版本 v' + remoteVer.replace(/^v/i, ''),
                checkedAt: Date.now()
              });
            }
            return finishUpToDate(silent, remoteVer || currentVersion);
          })
          .catch(function () {
            return finishOfflineOrError(silent);
          });
      }

      /* -------- 3. Tauri Desktop (Windows / macOS / Linux) -------- */
      _nativeDesktopReady = false;
      var nativeCheck = hasTauriCoreInvoke()
        ? Promise.resolve()
            .then(function () { return global.__TAURI__.core.invoke('check_desktop_update'); })
            .catch(function () { return null; })
        : Promise.resolve(null);

      return nativeCheck.then(function (res) {
        if (res && typeof res === 'object' && res.version && res.available !== false) {
          var nativeVer = String(res.version).trim();
          if (compareSemver(nativeVer, currentVersion) > 0) {
            _nativeDesktopReady = true;
            return setState({
              status: 'available',
              latestVersion: nativeVer,
              notes: String(res.body || res.notes || ''),
              downloadUrl: String(res.downloadUrl || res.url || ''),
              mirrorUrl: String(res.mirrorUrl || ''),
              progressPct: 0,
              statusNote: '发现桌面端新版本 v' + nativeVer.replace(/^v/i, '') + '，支持应用内直接更新',
              checkedAt: Date.now()
            });
          }
        }

        // Fall back to manifest JSON check when native updater returns null or errors.
        return fetchManifest()
          .then(function (manifest) {
            var desktopNode = manifest && manifest.desktop;
            var remoteVer = desktopNode && desktopNode.version ? String(desktopNode.version).trim() : '';
            if (remoteVer && compareSemver(remoteVer, currentVersion) > 0) {
              var urls = resolveDesktopDownloadUrls(desktopNode);
              return setState({
                status: 'available',
                latestVersion: remoteVer,
                notes: String((manifest && manifest.notes) || (desktopNode && desktopNode.notes) || ''),
                downloadUrl: urls.downloadUrl,
                mirrorUrl: urls.mirrorUrl,
                progressPct: 0,
                statusNote: '发现桌面端新版本 v' + remoteVer.replace(/^v/i, ''),
                checkedAt: Date.now()
              });
            }
            return finishUpToDate(silent, remoteVer || currentVersion);
          })
          .catch(function () {
            return finishOfflineOrError(silent);
          });
      });
    });
  }

  function checkForUpdates(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var silent = Boolean(cfg.silent);

    if (!silent && _autoCheckTimer) {
      clearTimeout(_autoCheckTimer);
      _autoCheckTimer = null;
    }

    if (_state.status === 'downloading' || _state.status === 'installing') {
      return Promise.resolve(getState());
    }
    if (_activeCheckPromise) {
      if (!silent && _state.status !== 'checking') {
        setState({ status: 'checking', statusNote: '正在检查最新版本…' });
      }
      return _activeCheckPromise;
    }

    if (!silent) {
      setState({ status: 'checking', statusNote: '正在检查最新版本…' });
    }

    var p = Promise.resolve()
      .then(function () { return runCheckInternal(silent); })
      .catch(function () { return finishOfflineOrError(silent); })
      .then(function (snap) {
        _activeCheckPromise = null;
        return snap;
      });
    _activeCheckPromise = p;
    return p;
  }

  /* -------------------- Apply Update Flow -------------------- */

  function parseProgressPercent(payload) {
    if (typeof payload === 'number' && Number.isFinite(payload)) {
      return Math.max(0, Math.min(100, Math.round(payload)));
    }
    if (payload && typeof payload === 'object') {
      var direct = payload.pct != null ? payload.pct
        : (payload.percent != null ? payload.percent : payload.progressPct);
      if (typeof direct === 'number' && Number.isFinite(direct)) {
        return Math.max(0, Math.min(100, Math.round(direct)));
      }
      var downloaded = Number(payload.downloaded != null ? payload.downloaded : payload.chunkLength);
      var total = Number(payload.total != null ? payload.total : payload.contentLength);
      if (Number.isFinite(downloaded) && Number.isFinite(total) && total > 0) {
        return Math.max(0, Math.min(100, Math.round((downloaded / total) * 100)));
      }
    }
    return null;
  }

  function applyUpdate(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var runtime = getRuntimeKind();

    /* -------- 1. PWA -------- */
    if (runtime === 'pwa') {
      setState({
        status: 'installing',
        progressPct: 100,
        statusNote: '正在切换至新版本并刷新…'
      });

      var hasSw = Boolean(global.navigator && 'serviceWorker' in global.navigator);
      if (hasSw && typeof global.navigator.serviceWorker.addEventListener === 'function') {
        global.navigator.serviceWorker.addEventListener('controllerchange', function () {
          if (_pwaReloadTriggered) return;
          _pwaReloadTriggered = true;
          try {
            if (global.location && typeof global.location.reload === 'function') {
              global.location.reload();
            }
          } catch (_) {}
        }, { once: true });
      }

      return getServiceWorkerRegistrationSafe().then(function (reg) {
        if (reg && reg.waiting && typeof reg.waiting.postMessage === 'function') {
          try {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          } catch (_) {}
          var fallbackTimer = setTimeout(function () {
            reloadPwaWithCacheBust();
          }, 2600);
          if (fallbackTimer && typeof fallbackTimer.unref === 'function') {
            try { fallbackTimer.unref(); } catch (_) {}
          }
          return getState();
        }

        // No waiting worker: clear caches and reload cleanly with cache-busting query.
        var clearCaches = (global.caches && typeof global.caches.keys === 'function')
          ? Promise.resolve(global.caches.keys()).then(function (keys) {
              return Promise.all((keys || []).map(function (k) {
                return global.caches.delete(k).catch(function () {});
              }));
            }).catch(function () {})
          : Promise.resolve();

        return clearCaches.then(function () {
          reloadPwaWithCacheBust();
          return getState();
        });
      }).catch(function () {
        reloadPwaWithCacheBust();
        return getState();
      });
    }

    /* -------- 2. Tauri Android -------- */
    if (runtime === 'tauri-android') {
      var apkUrl = (cfg.useMirror && _state.mirrorUrl)
        ? _state.mirrorUrl
        : (_state.downloadUrl || _state.mirrorUrl);
      if (!apkUrl) {
        return Promise.resolve(setState({
          status: 'error',
          statusNote: '未获取到新版安装包链接，请稍后再试'
        }));
      }
      setState({
        status: 'downloading',
        progressPct: 0,
        statusNote: ANDROID_DOWNLOAD_NOTE
      });
      return openExternalUrlSafe(apkUrl).then(function () {
        return getState();
      });
    }

    /* -------- 3. Tauri Desktop -------- */
    if (_nativeDesktopReady && hasTauriCoreInvoke()) {
      setState({
        status: 'downloading',
        progressPct: 0,
        statusNote: '正在下载桌面端更新包…'
      });

      var unlistenList = [];
      var setupEvents = hasTauriEventListen()
        ? Promise.all([
            Promise.resolve(global.__TAURI__.event.listen('sqx-updater-progress', function (ev) {
              var pct = parseProgressPercent(ev && ev.payload);
              if (pct != null) {
                setState({
                  status: 'downloading',
                  progressPct: pct,
                  statusNote: '正在下载更新包 ' + pct + '%…'
                });
              }
            })).then(function (fn) {
              if (typeof fn === 'function') unlistenList.push(fn);
            }).catch(function () {}),
            Promise.resolve(global.__TAURI__.event.listen('sqx-updater-installing', function () {
              setState({
                status: 'installing',
                progressPct: 100,
                statusNote: '下载完成，正在安装并准备重启…'
              });
            })).then(function (fn) {
              if (typeof fn === 'function') unlistenList.push(fn);
            }).catch(function () {})
          ])
        : Promise.resolve();

      function cleanupListeners() {
        for (var i = 0; i < unlistenList.length; i++) {
          try { unlistenList[i](); } catch (_) {}
        }
        unlistenList = [];
      }

      return setupEvents
        .then(function () {
          return global.__TAURI__.core.invoke('install_desktop_update');
        })
        .then(function () {
          cleanupListeners();
          return setState({
            status: 'installing',
            progressPct: 100,
            statusNote: '更新包已安装，应用即将重启生效…'
          });
        })
        .catch(function () {
          cleanupListeners();
          return setState({
            status: 'error',
            statusNote: '应用内自动更新未完成，请稍后重试或前往官网下载最新版'
          });
        });
    }

    var deskUrl = (cfg.useMirror && _state.mirrorUrl)
      ? _state.mirrorUrl
      : (_state.downloadUrl || _state.mirrorUrl);
    if (!deskUrl) {
      return Promise.resolve(setState({
        status: 'error',
        statusNote: '未找到可用安装包下载地址'
      }));
    }
    setState({
      status: 'downloading',
      progressPct: 0,
      statusNote: '正在打开新版桌面端安装包下载页…'
    });
    return openExternalUrlSafe(deskUrl).then(function () {
      return getState();
    });
  }

  /* -------------------- Auto-Start Lifecycle -------------------- */

  function bootAutoCheck() {
    ensureRuntimeVersion();

    if (_autoCheckTimer) {
      clearTimeout(_autoCheckTimer);
      _autoCheckTimer = null;
    }
    _autoCheckTimer = setTimeout(function () {
      _autoCheckTimer = null;
      hookServiceWorkerUpdates();
      if (_state.checkedAt > 0 || _activeCheckPromise) return;
      checkForUpdates({ silent: true });
    }, AUTO_CHECK_DELAY_MS);
    if (_autoCheckTimer && typeof _autoCheckTimer.unref === 'function') {
      try { _autoCheckTimer.unref(); } catch (_) {}
    }
  }

  if (global && global.document) {
    if (global.document.readyState === 'loading' && typeof global.document.addEventListener === 'function') {
      global.document.addEventListener('DOMContentLoaded', bootAutoCheck, { once: true });
    } else {
      bootAutoCheck();
    }
  } else {
    ensureRuntimeVersion();
  }

  /* -------------------- Public Frozen Contract -------------------- */

  var api = {
    compareSemver: compareSemver,
    getRuntimeKind: getRuntimeKind,
    getState: getState,
    subscribe: subscribe,
    fetchManifest: fetchManifest,
    checkForUpdates: checkForUpdates,
    applyUpdate: applyUpdate
  };

  Object.defineProperty(api, 'APP_VERSION', {
    enumerable: true,
    get: function () {
      return _state.currentVersion;
    }
  });

  global.SQX_UPDATER = api;
})(typeof window !== 'undefined' ? window : globalThis);
