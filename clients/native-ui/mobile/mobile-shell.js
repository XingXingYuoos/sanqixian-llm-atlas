/* ============================================================================
   三七弦原生移动端 v2 · 主壳、桌面接力队列、Spotlight 快搜与「我的」页
   (mobile/mobile-shell.js)
   暴露：
     - window.SQX_DESK_QUEUE = { list, has, toggle, remove, clear }
     - window.SQX_MOBILE_APP = { mount, openTab, openModel }
   挂载契约：
     - today -> SQX_MOBILE_DECK.mount(host, { onProgressChange, onOpenModel, onOpenRadar, onDeskQueueChange })
     - atlas -> SQX_MOBILE_ATLAS.mount(host, { onDeskQueueChange })
     - lab   -> SQX_MOBILE_LAB.mount(host, { onOpenModel, onDeskQueueChange })
     - me    -> 丝弦段位、电脑端深挖接力清单与 iOS 分组设置
   ============================================================================ */
(function (root) {
  'use strict';

  /* ==================== 0. 跨模块电脑端深挖接力队列 (SQX_DESK_QUEUE) ==================== */
  var DESK_QUEUE_KEY = 'sqx_native_desk_queue_v1';

  function normalizeQueueItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var id = String(raw.id == null ? '' : raw.id).trim();
    if (!id) return null;
    return {
      id: id,
      kind: String(raw.kind || 'model').trim() || 'model',
      title: String(raw.title || id).trim(),
      meta: String(raw.meta || '').trim(),
      modelKey: raw.modelKey ? String(raw.modelKey).trim() : '',
    };
  }

  function loadDeskQueueFromStorage() {
    try {
      if (typeof root.localStorage === 'undefined' || !root.localStorage) return [];
      var raw = root.localStorage.getItem(DESK_QUEUE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      var seen = Object.create(null);
      var out = [];
      for (var i = 0; i < parsed.length; i++) {
        var item = normalizeQueueItem(parsed[i]);
        if (item && !seen[item.id]) {
          seen[item.id] = true;
          out.push(item);
        }
      }
      return out;
    } catch (_) {
      return [];
    }
  }

  var _deskQueueCache = loadDeskQueueFromStorage();

  function cloneDeskQueue() {
    return _deskQueueCache.map(function (item) {
      return {
        id: item.id,
        kind: item.kind,
        title: item.title,
        meta: item.meta,
        modelKey: item.modelKey,
      };
    });
  }

  function persistDeskQueueAndDispatch() {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(DESK_QUEUE_KEY, JSON.stringify(_deskQueueCache));
      }
    } catch (_) {}
    var snapshot = cloneDeskQueue();
    try {
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('sqx-desk-queue', { detail: snapshot }));
        root.dispatchEvent(new root.CustomEvent('sqx-desk-queue-change', { detail: snapshot }));
      }
    } catch (_) {}
    return snapshot;
  }

  var deskQueueApi = {
    list: function () {
      return cloneDeskQueue();
    },
    has: function (id) {
      var target = String(id == null ? '' : id).trim();
      if (!target) return false;
      for (var i = 0; i < _deskQueueCache.length; i++) {
        if (_deskQueueCache[i].id === target) return true;
      }
      return false;
    },
    toggle: function (item) {
      var normalized = normalizeQueueItem(item);
      if (!normalized) return false;
      var idx = -1;
      for (var i = 0; i < _deskQueueCache.length; i++) {
        if (_deskQueueCache[i].id === normalized.id) {
          idx = i;
          break;
        }
      }
      if (idx !== -1) {
        _deskQueueCache.splice(idx, 1);
        persistDeskQueueAndDispatch();
        return false;
      }
      _deskQueueCache.unshift(normalized);
      persistDeskQueueAndDispatch();
      return true;
    },
    remove: function (id) {
      var target = String(id == null ? '' : id).trim();
      if (!target) return false;
      var prevLen = _deskQueueCache.length;
      _deskQueueCache = _deskQueueCache.filter(function (x) { return x.id !== target; });
      if (_deskQueueCache.length !== prevLen) {
        persistDeskQueueAndDispatch();
        return true;
      }
      return false;
    },
    clear: function () {
      if (_deskQueueCache.length === 0) return;
      _deskQueueCache = [];
      persistDeskQueueAndDispatch();
    },
  };

  root.SQX_DESK_QUEUE = deskQueueApi;

  if (typeof root.addEventListener === 'function') {
    root.addEventListener('storage', function (ev) {
      if (ev && ev.key === DESK_QUEUE_KEY) {
        _deskQueueCache = loadDeskQueueFromStorage();
        try {
          if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
            var synced = cloneDeskQueue();
            root.dispatchEvent(new root.CustomEvent('sqx-desk-queue', { detail: synced }));
            root.dispatchEvent(new root.CustomEvent('sqx-desk-queue-change', { detail: synced }));
          }
        } catch (_) {}
      }
    });
  }

  /* ==================== 1. 常量与官方方章微标 ==================== */
  var TABS = [
    { key: 'today', navLabel: '今日', title: '今日' },
    { key: 'atlas', navLabel: '速查', title: '口袋速查' },
    { key: 'lab',   navLabel: '榜单', title: '前沿榜单' },
    { key: 'me',    navLabel: '我的', title: '我的' },
  ];

  var SPOTLIGHT_QUICK_CHIPS = [
    'DeepSeek-V3',
    'MLA',
    'Qwen3',
    'Claude Fable',
    'MoE',
  ];

  var RANK_TITLES = [
    '一弦 · 启蒙学徒',
    '二弦 · 模型观察者',
    '三弦 · 架构解构师',
    '四弦 · 算子手撕者',
    '五弦 · 系统调优师',
    '六弦 · 推理架构师',
    '七弦 · 首席研判者',
  ];

  var KIND_META = {
    model: { label: '模型速查', color: '#0071e3' },
    radar: { label: '前沿榜单', color: '#d4881a' },
    benchmark: { label: '前沿榜单', color: '#d4881a' },
    dilemma: { label: '架构直觉', color: '#3961df' },
    interview: { label: '面经要点', color: '#0e84a2' },
    operator: { label: '算子深挖', color: '#7048d6' },
    card: { label: '今日直觉', color: '#0c6e54' },
  };

  /* 仅当 ../icons/128x128.png 加载失败时启用：哑光深炭 #292824 方章 + 3 象牙粗弦 + 7 暖铜细弦 */
  var BRAND_FALLBACK_SVG =
    '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<rect width="32" height="32" fill="#292824"/>' +
      '<path d="M-0.5 6.5 Q5.6 16.5 10.2 32.5" stroke="#E8E0CE" stroke-width="1.35" stroke-linecap="round"/>' +
      '<path d="M0.2 -0.5 Q7.6 13.5 13.6 32.5" stroke="#E8E0CE" stroke-width="1.35" stroke-linecap="round"/>' +
      '<path d="M4.8 -0.5 Q12.2 13 17.5 32.5" stroke="#E8E0CE" stroke-width="1.35" stroke-linecap="round"/>' +
      '<path d="M27.5 -0.5 Q18.4 14 14.0 32.5" stroke="#B5A388" stroke-width="0.74" stroke-opacity="0.92"/>' +
      '<path d="M30.5 -0.5 Q21.1 14.5 16.3 32.5" stroke="#B5A388" stroke-width="0.72" stroke-opacity="0.90"/>' +
      '<path d="M32.5 1.8 Q23.2 15.5 18.5 32.5" stroke="#B5A388" stroke-width="0.70" stroke-opacity="0.88"/>' +
      '<path d="M32.5 5.2 Q25.0 17.0 20.6 32.5" stroke="#B5A388" stroke-width="0.70" stroke-opacity="0.86"/>' +
      '<path d="M32.5 8.8 Q26.8 18.8 22.8 32.5" stroke="#B5A388" stroke-width="0.68" stroke-opacity="0.84"/>' +
      '<path d="M32.5 12.6 Q28.4 21.0 24.9 32.5" stroke="#B5A388" stroke-width="0.68" stroke-opacity="0.82"/>' +
      '<path d="M32.5 16.6 Q29.9 23.2 27.0 32.5" stroke="#B5A388" stroke-width="0.66" stroke-opacity="0.78"/>' +
    '</svg>';

  var activeInstance = null;

  /* ==================== 2. 工具函数 ==================== */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function haptic(method) {
    try {
      var h = root.SQX_HAPTICS;
      if (h && typeof h[method] === 'function') h[method]();
    } catch (_) {}
  }

  function getSoundEnabledSafe() {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.isSoundEnabled === 'function') {
        return Boolean(root.SQX_HAPTICS.isSoundEnabled());
      }
    } catch (_) {}
    return false;
  }

  function setSoundEnabledSafe(on) {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.setSoundEnabled === 'function') {
        root.SQX_HAPTICS.setSoundEnabled(Boolean(on));
      }
    } catch (_) {}
  }

  function getThemeSafe() {
    try {
      if (root.SQX_THEME) {
        if (typeof root.SQX_THEME.getTheme === 'function') {
          return root.SQX_THEME.getTheme() === 'dark' ? 'dark' : 'light';
        }
        if (typeof root.SQX_THEME.get === 'function') {
          return root.SQX_THEME.get() === 'dark' ? 'dark' : 'light';
        }
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      }
    } catch (_) {}
    return 'light';
  }

  function setThemeSafe(mode) {
    var next = mode === 'dark' ? 'dark' : 'light';
    try {
      if (root.SQX_THEME && typeof root.SQX_THEME.setTheme === 'function') {
        root.SQX_THEME.setTheme(next);
      } else {
        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.setAttribute('data-theme', next);
        }
        try {
          if (typeof root.localStorage !== 'undefined' && root.localStorage) {
            root.localStorage.setItem('sqx_native_theme', next);
          }
        } catch (_) {}
        if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
          root.dispatchEvent(new root.CustomEvent('sqx-native-theme', { detail: { theme: next } }));
        }
      }
      if (typeof document !== 'undefined') {
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', next === 'dark' ? '#0d0e12' : '#ffffff');
      }
    } catch (_) {}
    return next;
  }

  function getProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getProgress === 'function') {
        var p = root.SQX_NATIVE_DATA.getProgress();
        return {
          masteredIds: Array.isArray(p && p.masteredIds) ? p.masteredIds : [],
          reviewIds: Array.isArray(p && p.reviewIds) ? p.reviewIds : [],
          streakDays: (p && Number(p.streakDays)) || 1,
          todayDone: (p && Number(p.todayDone)) || 0,
        };
      }
    } catch (_) {}
    return { masteredIds: [], reviewIds: [], streakDays: 1, todayDone: 0 };
  }

  function getAllModelsSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModels === 'function') {
        var list = root.SQX_NATIVE_DATA.getModels();
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function getAllBenchmarksSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getBenchmarks === 'function') {
        var list = root.SQX_NATIVE_DATA.getBenchmarks(9999);
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch (_) {}
    try {
      var bd = root.SQX_BENCHMARKS_DATA;
      if (bd && Array.isArray(bd.models)) {
        var orgs = bd.orgs || {};
        return bd.models.map(function (m) {
          var s = m.s || {};
          var orgObj = orgs[m.o] || null;
          var orgName = (orgObj && (orgObj.zh || orgObj.name)) || m.o || 'Other';
          return {
            key: String(m.k || ''),
            name: String(m.n || m.k || ''),
            org: orgName,
            orgHex: (root.SQX_NATIVE_DATA && root.SQX_NATIVE_DATA.getCompanyHex)
              ? root.SQX_NATIVE_DATA.getCompanyHex(m.o || orgName)
              : '#6e6e73',
            date: String(m.dt || ''),
            openWeight: Boolean(m.ow),
            eci: s.eci && Number.isFinite(s.eci.v) ? s.eci.v : null,
            gpqa: s.gpqa_diamond && Number.isFinite(s.gpqa_diamond.v) ? s.gpqa_diamond.v : null,
          };
        });
      }
    } catch (_) {}
    return [];
  }

  function getOfflineCounts() {
    var models = getAllModelsSafe().length || 154;
    var benchmarks = getAllBenchmarksSafe().length || 312;
    return { models: models, benchmarks: benchmarks };
  }

  function calcRankTitle(masteredCount) {
    var n = Number(masteredCount) || 0;
    var tier = 1;
    if (n >= 36) tier = 7;
    else if (n >= 26) tier = 6;
    else if (n >= 18) tier = 5;
    else if (n >= 11) tier = 4;
    else if (n >= 6) tier = 3;
    else if (n >= 2) tier = 2;
    return RANK_TITLES[tier - 1] || RANK_TITLES[0];
  }

  function wireBrandFallback(scopeEl) {
    if (!scopeEl) return;
    var marks = scopeEl.querySelectorAll('[data-brand-mark]');
    for (var i = 0; i < marks.length; i++) {
      (function (mark) {
        var img = mark.querySelector('img');
        if (!img) return;
        function applyFallback() {
          if (!mark.isConnected) return;
          mark.innerHTML = BRAND_FALLBACK_SVG;
        }
        img.addEventListener('error', applyFallback, { once: true });
        if (img.complete && img.naturalWidth === 0) {
          applyFallback();
        }
      })(marks[i]);
    }
  }

  function resolveQueueDotColor(item) {
    if (item && item.modelKey) {
      try {
        if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModelByKey === 'function') {
          var m = root.SQX_NATIVE_DATA.getModelByKey(item.modelKey);
          if (m && m.key === item.modelKey && m.companyHex) return m.companyHex;
        }
      } catch (_) {}
    }
    var meta = KIND_META[item && item.kind];
    return (meta && meta.color) || '#0071e3';
  }

  function copyTextSafe(text) {
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () {
        return legacyCopyText(text);
      });
    }
    return Promise.resolve(legacyCopyText(text));
  }

  function legacyCopyText(text) {
    try {
      if (typeof document === 'undefined' || !document.body) return false;
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function safeDestroyHandle(handle) {
    if (!handle) return;
    try {
      if (typeof handle === 'function') handle();
      else if (typeof handle.destroy === 'function') handle.destroy();
    } catch (_) {}
  }

  /* SF 风格细描边底栏图标（今日日出、速查层叠、榜单柱台、我的轮廓） */
  function renderTabIcon(key) {
    if (key === 'today') {
      return (
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 4.5v2.2"/>' +
          '<path d="M6.4 7.4l1.5 1.5"/>' +
          '<path d="M17.6 7.4l-1.5 1.5"/>' +
          '<path d="M7.5 15a4.5 4.5 0 0 1 9 0"/>' +
          '<path d="M3.5 15h17"/>' +
          '<path d="M6.5 18.5h11"/>' +
        '</svg>'
      );
    }
    if (key === 'atlas') {
      return (
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 3.2 4.2 7.4 12 11.6l7.8-4.2L12 3.2Z"/>' +
          '<path d="M4.2 12.1 12 16.3l7.8-4.2"/>' +
          '<path d="M4.2 16.6 12 20.8l7.8-4.2"/>' +
        '</svg>'
      );
    }
    if (key === 'lab') {
      return (
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="4" y="11.5" width="4" height="8" rx="1.2"/>' +
          '<rect x="10" y="5" width="4" height="14.5" rx="1.2"/>' +
          '<rect x="16" y="8.5" width="4" height="11" rx="1.2"/>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="8.2" r="3.6"/>' +
        '<path d="M5.2 19.6c1.2-3.3 3.7-4.9 6.8-4.9s5.6 1.6 6.8 4.9"/>' +
      '</svg>'
    );
  }

  /* 面向 154 模型与 312 榜单的轻量快速模糊匹配（忽略连字符与空格差异） */
  function normalizeSearchText(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function scoreSpotlight(qNorm, tokens, primaryRaw, secondaryRaw) {
    var primary = normalizeSearchText(primaryRaw);
    var secondary = normalizeSearchText(secondaryRaw);
    var combined = primary + ' ' + secondary;
    for (var i = 0; i < tokens.length; i++) {
      if (combined.indexOf(tokens[i]) === -1) return 0;
    }
    var score = 10;
    if (primary === qNorm) score += 120;
    else if (primary.indexOf(qNorm) === 0) score += 80;
    else if (primary.indexOf(qNorm) !== -1) score += 50;
    else if (secondary.indexOf(qNorm) !== -1) score += 24;
    for (var j = 0; j < tokens.length; j++) {
      if (primary.indexOf(tokens[j]) !== -1) score += 12;
    }
    return score;
  }

  function searchModelsAndBenchmarks(query) {
    var qNorm = normalizeSearchText(query);
    if (!qNorm) return [];
    var tokens = qNorm.split(' ').filter(Boolean);
    if (tokens.length === 0) return [];

    var models = getAllModelsSafe();
    var benchmarks = getAllBenchmarksSafe();
    var scored = [];

    for (var i = 0; i < models.length; i++) {
      var m = models[i];
      var secM = [
        m.key, m.company, m.attention, m.decoder, m.decoderZh,
        m.layerMix, Array.isArray(m.concepts) ? m.concepts.join(' ') : '', m.summary,
      ].join(' ');
      var sM = scoreSpotlight(qNorm, tokens, m.name + ' ' + m.key, secM);
      if (sM > 0) {
        scored.push({
          score: sM + (m.isProprietary ? 0 : 6),
          item: {
            type: 'model',
            id: m.key,
            title: m.name,
            subtitle: [m.company, m.decoderZh, m.attention || m.layerMix].filter(Boolean).join(' · '),
            meta: m.total && m.total !== '未公开' ? m.total : (m.isProprietary ? '闭源' : ''),
            hex: m.companyHex || '#0071e3',
          },
        });
      }
    }

    for (var j = 0; j < benchmarks.length; j++) {
      var bm = benchmarks[j];
      var secB = [bm.org, bm.date, bm.openWeight ? 'open weight 开源' : '闭源'].join(' ');
      var sB = scoreSpotlight(qNorm, tokens, bm.name + ' ' + bm.key, secB);
      if (sB > 0) {
        var scoreMeta = bm.eci != null
          ? 'ECI ' + bm.eci.toFixed(1)
          : (bm.gpqa != null ? 'GPQA ' + bm.gpqa.toFixed(1) + '%' : '');
        scored.push({
          score: sB,
          item: {
            type: 'benchmark',
            id: bm.key,
            title: bm.name,
            subtitle: [bm.org, bm.date, bm.openWeight ? '开源权重' : '闭源'].filter(Boolean).join(' · '),
            meta: scoreMeta,
            hex: bm.orgHex || '#d4881a',
          },
        });
      }
    }

    scored.sort(function (a, b) { return b.score - a.score; });

    var out = [];
    var seen = Object.create(null);
    for (var k = 0; k < scored.length && out.length < 18; k++) {
      var entry = scored[k].item;
      var dedupe = entry.type + '::' + entry.id;
      if (seen[dedupe]) continue;
      seen[dedupe] = true;
      out.push(entry);
    }
    return out;
  }

  /* ==================== 3. 移动主壳挂载 ==================== */
  function mount(containerEl) {
    if (!containerEl) return null;
    if (typeof containerEl._sqxMobileDestroy === 'function') {
      try { containerEl._sqxMobileDestroy(); } catch (_) {}
    }

    var state = {
      activeTab: 'today',
      mountedTabs: Object.create(null),
      handles: Object.create(null),
      toastTimer: null,
      meRefreshRaf: null,
      searchOpen: false,
    };

    containerEl.innerHTML =
      '<div class="sqx-m-shell">' +
        /* 52px 通透 Apple iOS 顶栏 */
        '<header class="sqx-m-header">' +
          '<div class="sqx-m-header-l">' +
            '<span class="sqx-m-brand-mark" data-brand-mark>' +
              '<img src="../icons/128x128.png" alt="三七弦" width="26" height="26" />' +
            '</span>' +
            '<h1 class="sqx-m-header-title">今日</h1>' +
          '</div>' +
          '<div class="sqx-m-header-r">' +
            '<button type="button" class="sqx-m-streak-btn font-num" data-header-action="me" aria-label="连续学习天数">' +
              '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M8.5 2.2c.2 1.8-.9 3-1.9 4-.8.8-1.6 1.9-1.6 3.5a3.5 3.5 0 0 0 7 0c0-2.1-1.3-3.7-2.6-4.9-.2 1-.9 1.6-1.5 1.8"/>' +
              '</svg>' +
              '<span data-streak-val>1 天</span>' +
            '</button>' +
            '<button type="button" class="sqx-m-search-btn" data-header-action="search" aria-label="快速搜索">' +
              '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<circle cx="9" cy="9" r="5.6"/>' +
                '<path d="m13.3 13.3 3.7 3.7"/>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</header>' +

        /* 四栏主舞台 */
        '<main class="sqx-m-stage">' +
          '<section class="sqx-m-pane is-active" data-pane="today" aria-label="今日"></section>' +
          '<section class="sqx-m-pane" data-pane="atlas" aria-label="口袋速查"></section>' +
          '<section class="sqx-m-pane" data-pane="lab" aria-label="前沿榜单"></section>' +
          '<section class="sqx-m-pane" data-pane="me" aria-label="我的"></section>' +
        '</main>' +

        /* 56px 纯净 iOS 底部四栏导航（无背景胶囊框） */
        '<nav class="sqx-m-tabbar" role="tablist" aria-label="主导航">' +
          TABS.map(function (tab) {
            var isOn = tab.key === state.activeTab;
            return (
              '<button type="button" class="sqx-m-tab' + (isOn ? ' is-active' : '') + '" ' +
              'role="tab" aria-selected="' + (isOn ? 'true' : 'false') + '" data-tab="' + tab.key + '">' +
                '<span class="sqx-m-tab-icon">' +
                  renderTabIcon(tab.key) +
                  (tab.key === 'me' ? '<i class="sqx-m-tab-dot" data-me-dot hidden></i>' : '') +
                '</span>' +
                '<span class="sqx-m-tab-label">' + esc(tab.navLabel) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</nav>' +

        /* 顶部半透明 Spotlight 快搜浮层 */
        '<div class="sqx-m-spotlight" aria-hidden="true">' +
          '<div class="sqx-m-spotlight-backdrop" data-spotlight-close></div>' +
          '<div class="sqx-m-spotlight-sheet" role="dialog" aria-modal="true" aria-label="口袋快搜">' +
            '<div class="sqx-m-spotlight-bar">' +
              '<div class="sqx-m-spotlight-input-wrap">' +
                '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<circle cx="9" cy="9" r="5.6"/>' +
                  '<path d="m13.3 13.3 3.7 3.7"/>' +
                '</svg>' +
                '<input type="search" class="sqx-m-spotlight-input sqx-m-spot-input" placeholder="搜 154 模型、312 榜单或架构词…" autocomplete="off" spellcheck="false" />' +
                '<button type="button" class="sqx-m-spotlight-clear" aria-label="清空搜索" hidden>' +
                  '<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
                    '<path d="m3 3 6 6M9 3 3 9"/>' +
                  '</svg>' +
                '</button>' +
              '</div>' +
              '<button type="button" class="sqx-m-spotlight-cancel" data-spotlight-close>取消</button>' +
            '</div>' +
            '<div class="sqx-m-spotlight-body"></div>' +
          '</div>' +
        '</div>' +

        /* 微提示气泡 */
        '<div class="sqx-m-toast" role="status" aria-live="polite"></div>' +
      '</div>';

    var shellEl = containerEl.querySelector('.sqx-m-shell');
    var titleEl = shellEl.querySelector('.sqx-m-header-title');
    var streakValEl = shellEl.querySelector('[data-streak-val]');
    var meDotEl = shellEl.querySelector('[data-me-dot]');
    var tabbarEl = shellEl.querySelector('.sqx-m-tabbar');
    var tabBtns = Array.prototype.slice.call(shellEl.querySelectorAll('.sqx-m-tab'));
    var panes = {
      today: shellEl.querySelector('[data-pane="today"]'),
      atlas: shellEl.querySelector('[data-pane="atlas"]'),
      lab: shellEl.querySelector('[data-pane="lab"]'),
      me: shellEl.querySelector('[data-pane="me"]'),
    };
    var spotlightEl = shellEl.querySelector('.sqx-m-spotlight');
    var spotlightInput = shellEl.querySelector('.sqx-m-spotlight-input');
    var spotlightClear = shellEl.querySelector('.sqx-m-spotlight-clear');
    var spotlightBody = shellEl.querySelector('.sqx-m-spotlight-body');
    var toastEl = shellEl.querySelector('.sqx-m-toast');

    wireBrandFallback(shellEl);

    function showToast(msg) {
      if (!toastEl || !msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      if (state.toastTimer) clearTimeout(state.toastTimer);
      state.toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-visible');
      }, 1900);
    }

    function syncHeaderAndBadges() {
      var p = getProgressSafe();
      var qCount = deskQueueApi.list().length;
      if (streakValEl) streakValEl.textContent = (p.streakDays || 1) + ' 天';
      if (meDotEl) meDotEl.hidden = qCount === 0;
    }

    function scheduleMeRefresh() {
      syncHeaderAndBadges();
      if (!state.mountedTabs.me || state.activeTab !== 'me') return;
      if (state.meRefreshRaf) return;
      state.meRefreshRaf = requestAnimationFrame(function () {
        state.meRefreshRaf = null;
        if (state.activeTab === 'me') renderMePane();
      });
    }

    function handleProgressChange() {
      scheduleMeRefresh();
    }

    function handleDeskQueueChange() {
      scheduleMeRefresh();
    }

    function openModel(modelKey) {
      switchTab('atlas');
      if (!modelKey) return;
      var handle = state.handles.atlas;
      if (handle) {
        try {
          if (typeof handle.openModel === 'function') {
            handle.openModel(modelKey);
          } else if (typeof handle.selectModel === 'function') {
            handle.selectModel(modelKey);
          }
        } catch (_) {}
      }
    }

    function openRadar(opts) {
      switchTab('lab');
      if (!opts) return;
      var handle = state.handles.lab;
      if (handle) {
        try {
          if (opts.key && typeof handle.focusBenchmark === 'function') {
            handle.focusBenchmark(opts.key);
          } else if (opts.key && typeof handle.selectBenchmark === 'function') {
            handle.selectBenchmark(opts.key);
          } else if (opts.key && typeof handle.openModel === 'function') {
            handle.openModel(opts.key);
          } else if (opts.query && typeof handle.setQuery === 'function') {
            handle.setQuery(opts.query);
          } else if (opts.query && typeof handle.search === 'function') {
            handle.search(opts.query);
          }
        } catch (_) {}
      }
    }

    function renderFallbackPane(paneEl, name, desc, retryFn) {
      paneEl.innerHTML =
        '<div class="sqx-m-fallback">' +
          '<div class="sqx-m-fallback-card">' +
            '<h3>' + esc(name) + '加载中</h3>' +
            '<p>' + esc(desc) + '</p>' +
            '<button type="button" class="sqx-m-btn-retry" data-retry-mount>重新检测</button>' +
          '</div>' +
        '</div>';
      var btn = paneEl.querySelector('[data-retry-mount]');
      if (btn && typeof retryFn === 'function') {
        btn.addEventListener('click', function () {
          haptic('tick');
          retryFn();
        });
      }
    }

    function mountTodayPane() {
      if (state.mountedTabs.today) return;
      if (root.SQX_MOBILE_DECK && typeof root.SQX_MOBILE_DECK.mount === 'function') {
        panes.today.innerHTML = '';
        state.handles.today = root.SQX_MOBILE_DECK.mount(panes.today, {
          onProgressChange: handleProgressChange,
          onOpenModel: openModel,
          onOpenPocket: function () { switchTab('atlas'); },
          onOpenRadar: openRadar,
          onDeskQueueChange: handleDeskQueueChange,
        });
        state.mountedTabs.today = true;
      } else {
        renderFallbackPane(panes.today, '今日伴侣', '等待 swipe-deck.js 就绪后呈现今日直觉微练与前沿速递。', mountTodayPane);
      }
    }

    function mountAtlasPane() {
      if (state.mountedTabs.atlas) return;
      if (root.SQX_MOBILE_ATLAS && typeof root.SQX_MOBILE_ATLAS.mount === 'function') {
        panes.atlas.innerHTML = '';
        state.handles.atlas = root.SQX_MOBILE_ATLAS.mount(panes.atlas, {
          onDeskQueueChange: handleDeskQueueChange,
        });
        state.mountedTabs.atlas = true;
      } else {
        renderFallbackPane(panes.atlas, '口袋速查', '等待 gesture-atlas.js 就绪后呈现 154 款开源与前沿模型口袋速查。', mountAtlasPane);
      }
    }

    function mountLabPane() {
      if (state.mountedTabs.lab) return;
      if (root.SQX_MOBILE_LAB && typeof root.SQX_MOBILE_LAB.mount === 'function') {
        panes.lab.innerHTML = '';
        state.handles.lab = root.SQX_MOBILE_LAB.mount(panes.lab, {
          onOpenModel: openModel,
          onDeskQueueChange: handleDeskQueueChange,
        });
        state.mountedTabs.lab = true;
      } else {
        renderFallbackPane(panes.lab, '前沿榜单', '等待 tactile-lab.js 就绪后呈现 312 模型前沿能力榜与对比。', mountLabPane);
      }
    }

    /* ==================== 4. Tab 4「我的」渲染与交互 ==================== */
    function syncThemeControlInMe(themeOverride) {
      if (!state.mountedTabs.me) return;
      var curTheme = themeOverride || getThemeSafe();
      var isDark = curTheme === 'dark';
      var seg = panes.me.querySelector('.sqx-m-theme-seg');
      if (!seg) return;
      seg.querySelectorAll('.sqx-m-theme-opt').forEach(function (btn) {
        var on = btn.getAttribute('data-theme-opt') === curTheme;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var pill = seg.querySelector('.sqx-m-theme-pill');
      if (pill) pill.classList.toggle('is-dark', isDark);
    }

    function buildDeskQueueMarkdown(items) {
      var lines = ['# 三七弦 · 待电脑端深挖清单', ''];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var parts = ['- [ ] ' + it.title];
        if (it.meta) parts.push('— ' + it.meta);
        if (it.modelKey) parts.push('(`' + it.modelKey + '`)');
        lines.push(parts.join(' '));
      }
      return lines.join('\n');
    }

    function renderMePane() {
      state.mountedTabs.me = true;
      var progress = getProgressSafe();
      var queueItems = deskQueueApi.list();
      var rankTitle = calcRankTitle(progress.masteredIds.length);
      var soundOn = getSoundEnabledSafe();
      var curTheme = getThemeSafe();
      var isDark = curTheme === 'dark';
      var counts = getOfflineCounts();

      var queueBodyHtml = queueItems.length > 0
        ? '<div class="sqx-m-queue-list">' +
            queueItems.map(function (item) {
              var dotColor = resolveQueueDotColor(item);
              var kindFallback = (KIND_META[item.kind] && KIND_META[item.kind].label) || '待深挖';
              var metaLine = item.meta || kindFallback;
              var hasModel = Boolean(item.modelKey);
              return (
                '<div class="sqx-m-queue-row" data-queue-id="' + esc(item.id) + '">' +
                  '<button type="button" class="sqx-m-queue-tap' + (hasModel ? ' is-linkable' : '') + '"' +
                    (hasModel ? ' data-open-model="' + esc(item.modelKey) + '"' : ' tabindex="-1"') + '>' +
                    '<span class="sqx-m-queue-dot" style="background:' + esc(dotColor) + '" aria-hidden="true"></span>' +
                    '<span class="sqx-m-queue-copy">' +
                      '<span class="sqx-m-queue-title">' + esc(item.title) + '</span>' +
                      '<span class="sqx-m-queue-meta">' + esc(metaLine) + '</span>' +
                    '</span>' +
                  '</button>' +
                  '<button type="button" class="sqx-m-queue-del" data-remove-queue="' + esc(item.id) + '" aria-label="移出深挖清单">' +
                    '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">' +
                      '<path d="m3.5 3.5 7 7M10.5 3.5l-7 7"/>' +
                    '</svg>' +
                  '</button>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        : '<p class="sqx-m-queue-empty">在「今日」或「速查」中轻触收藏，回到桌面客户端继续精研架构与手撕算子。</p>';

      panes.me.innerHTML =
        '<div class="sqx-m-me">' +
          /* 身份段位与三列紧凑计数 */
          '<section class="sqx-m-ident-card" aria-label="学习段位与统计">' +
            '<div class="sqx-m-ident-top">' +
              '<span class="sqx-m-ident-logo" data-brand-mark>' +
                '<img src="../icons/128x128.png" alt="三七弦" width="44" height="44" />' +
              '</span>' +
              '<div class="sqx-m-ident-copy">' +
                '<div class="sqx-m-ident-rank">' + esc(rankTitle) + '</div>' +
                '<div class="sqx-m-ident-sub">三七弦移动伴侣</div>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-m-ident-stats font-num">' +
              '<div class="sqx-m-ident-stat">' +
                '<strong class="sqx-m-ident-val">' + (progress.streakDays || 1) + '<small>天</small></strong>' +
                '<span class="sqx-m-ident-lbl">连续</span>' +
              '</div>' +
              '<div class="sqx-m-ident-stat">' +
                '<strong class="sqx-m-ident-val">' + progress.masteredIds.length + '</strong>' +
                '<span class="sqx-m-ident-lbl">已过直觉</span>' +
              '</div>' +
              '<div class="sqx-m-ident-stat">' +
                '<strong class="sqx-m-ident-val' + (queueItems.length > 0 ? ' is-accent' : '') + '">' + queueItems.length + '</strong>' +
                '<span class="sqx-m-ident-lbl">待深挖</span>' +
              '</div>' +
            '</div>' +
          '</section>' +

          /* 电脑端深挖接力清单 */
          '<section class="sqx-m-section" aria-label="待电脑端深挖清单">' +
            '<div class="sqx-m-sec-head">' +
              '<span class="sqx-m-sec-title">' +
                '<span>待电脑端深挖</span>' +
                '<span class="sqx-m-sec-count font-num">' + queueItems.length + '</span>' +
              '</span>' +
              '<button type="button" class="sqx-m-sec-action" data-me-action="copy-queue"' + (queueItems.length === 0 ? ' disabled' : '') + '>复制清单</button>' +
            '</div>' +
            '<div class="sqx-m-group">' + queueBodyHtml + '</div>' +
          '</section>' +

          /* iOS Inset Grouped 设置 */
          '<section class="sqx-m-section" aria-label="偏好与离线数据">' +
            '<div class="sqx-m-sec-head">' +
              '<span class="sqx-m-sec-title"><span>偏好与离线数据</span></span>' +
            '</div>' +
            '<div class="sqx-m-group">' +
              '<div class="sqx-m-setting-row">' +
                '<div class="sqx-m-setting-info">' +
                  '<div class="sqx-m-setting-title">外观</div>' +
                '</div>' +
                '<div class="sqx-m-theme-seg" role="group" aria-label="外观切换">' +
                  '<div class="sqx-m-theme-pill' + (isDark ? ' is-dark' : '') + '" aria-hidden="true"></div>' +
                  '<button type="button" class="sqx-m-theme-opt' + (!isDark ? ' is-active' : '') + '" data-theme-opt="light" aria-pressed="' + (!isDark ? 'true' : 'false') + '">浅色</button>' +
                  '<button type="button" class="sqx-m-theme-opt' + (isDark ? ' is-active' : '') + '" data-theme-opt="dark" aria-pressed="' + (isDark ? 'true' : 'false') + '">深色</button>' +
                '</div>' +
              '</div>' +
              '<div class="sqx-m-setting-row">' +
                '<div class="sqx-m-setting-info">' +
                  '<div class="sqx-m-setting-title">轻触微响</div>' +
                  '<div class="sqx-m-setting-desc">切换、收藏与滑卡时的克制丝弦反馈</div>' +
                '</div>' +
                '<button type="button" class="sqx-m-switch' + (soundOn ? ' is-on' : '') + '" role="switch" aria-checked="' + (soundOn ? 'true' : 'false') + '" data-me-action="toggle-sound" aria-label="切换轻触微响">' +
                  '<span class="sqx-m-switch-thumb"></span>' +
                '</button>' +
              '</div>' +
              '<div class="sqx-m-offline-row">' +
                '<span class="sqx-m-offline-dot" aria-hidden="true"></span>' +
                '<span class="sqx-m-offline-text font-num">' + counts.models + ' 模型 · ' + counts.benchmarks + ' 榜单 · 本地离线可用</span>' +
              '</div>' +
            '</div>' +
          '</section>' +

          /* 三端协同静默提示 */
          '<footer class="sqx-m-platform-foot">' +
            '<div class="sqx-m-platform-line">手机速查微练 · 桌面架构算子 · 网页长文社区</div>' +
            '<a class="sqx-m-platform-link" href="https://sanqixian.com" target="_blank" rel="noopener noreferrer">sanqixian.com ↗</a>' +
          '</footer>' +
        '</div>';

      wireBrandFallback(panes.me);

      /* 绑定接力清单跳转、移出与复制 */
      panes.me.querySelectorAll('[data-open-model]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-open-model');
          if (!key) return;
          haptic('tick');
          openModel(key);
        });
      });

      panes.me.querySelectorAll('[data-remove-queue]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-remove-queue');
          if (!id) return;
          haptic('tick');
          deskQueueApi.remove(id);
          showToast('已移出深挖清单');
        });
      });

      var copyBtn = panes.me.querySelector('[data-me-action="copy-queue"]');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          var latest = deskQueueApi.list();
          if (latest.length === 0) return;
          haptic('pluck');
          var md = buildDeskQueueMarkdown(latest);
          copyTextSafe(md).then(function (ok) {
            showToast(ok ? ('已复制 ' + latest.length + ' 项深挖清单') : '复制失败，请检查剪贴板权限');
          });
        });
      }

      /* 绑定外观分段切换 */
      var themeSeg = panes.me.querySelector('.sqx-m-theme-seg');
      if (themeSeg) {
        themeSeg.addEventListener('click', function (e) {
          var btn = e.target.closest('.sqx-m-theme-opt');
          if (!btn) return;
          var nextMode = btn.getAttribute('data-theme-opt') === 'dark' ? 'dark' : 'light';
          if (nextMode === getThemeSafe()) return;
          haptic('tick');
          setThemeSafe(nextMode);
          syncThemeControlInMe(nextMode);
          showToast(nextMode === 'dark' ? '已切换至深色外观' : '已切换至浅色外观');
        });
      }

      /* 绑定轻触微响开关 */
      var soundBtn = panes.me.querySelector('[data-me-action="toggle-sound"]');
      if (soundBtn) {
        soundBtn.addEventListener('click', function () {
          var next = !getSoundEnabledSafe();
          setSoundEnabledSafe(next);
          soundBtn.classList.toggle('is-on', next);
          soundBtn.setAttribute('aria-checked', next ? 'true' : 'false');
          if (next) haptic('pluck');
          showToast(next ? '已开启轻触微响' : '已关闭轻触微响');
        });
      }
    }

    /* ==================== 5. 四栏平滑切换 ==================== */
    function switchTab(nextKey, params) {
      var targetTab = null;
      for (var i = 0; i < TABS.length; i++) {
        if (TABS[i].key === nextKey) {
          targetTab = TABS[i];
          break;
        }
      }
      if (!targetTab) return;

      var prevKey = state.activeTab;
      var prevIdx = TABS.findIndex(function (t) { return t.key === prevKey; });
      var nextIdx = TABS.findIndex(function (t) { return t.key === nextKey; });
      var changed = prevKey !== nextKey;

      state.activeTab = nextKey;

      if (changed) {
        var dirClass = nextIdx > prevIdx ? 'is-enter-right' : 'is-enter-left';
        Object.keys(panes).forEach(function (k) {
          var el = panes[k];
          el.classList.remove('is-active', 'is-enter-right', 'is-enter-left');
          if (k === nextKey) {
            el.classList.add('is-active', dirClass);
          }
        });

        if (titleEl) {
          titleEl.classList.remove('is-title-pop');
          void titleEl.offsetWidth;
          titleEl.textContent = targetTab.title;
          titleEl.classList.add('is-title-pop');
        }

        tabBtns.forEach(function (b) {
          var on = b.getAttribute('data-tab') === nextKey;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-selected', on ? 'true' : 'false');
        });
      }

      if (nextKey === 'today') mountTodayPane();
      else if (nextKey === 'atlas') mountAtlasPane();
      else if (nextKey === 'lab') mountLabPane();
      else if (nextKey === 'me') renderMePane();

      if (params && params.modelKey && nextKey === 'atlas' && state.handles.atlas) {
        try {
          if (typeof state.handles.atlas.openModel === 'function') {
            state.handles.atlas.openModel(params.modelKey);
          }
        } catch (_) {}
      }
    }

    /* ==================== 6. Spotlight 顶部快搜浮层 ==================== */
    var lastSpotResults = [];

    function renderSpotlightResults(query) {
      var q = String(query || '').trim();
      if (spotlightClear) spotlightClear.hidden = q.length === 0;

      if (!q) {
        lastSpotResults = [];
        spotlightBody.innerHTML =
          '<div class="sqx-m-spot-heading">快速直达</div>' +
          '<div class="sqx-m-spot-chips">' +
            SPOTLIGHT_QUICK_CHIPS.map(function (chip) {
              return '<button type="button" class="sqx-m-spot-chip" data-spot-chip="' + esc(chip) + '">' + esc(chip) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="sqx-m-spot-hint">输入模型名、架构关键词（如 MLA / MoE）或前沿榜单名即可直达。</div>';

        spotlightBody.querySelectorAll('[data-spot-chip]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            haptic('tick');
            var kw = btn.getAttribute('data-spot-chip') || '';
            spotlightInput.value = kw;
            renderSpotlightResults(kw);
            spotlightInput.focus();
          });
        });
        return;
      }

      var results = searchModelsAndBenchmarks(q);
      lastSpotResults = results;

      if (results.length === 0) {
        spotlightBody.innerHTML =
          '<div class="sqx-m-spot-empty">未找到与「' + esc(q) + '」匹配的模型或榜单</div>';
        return;
      }

      spotlightBody.innerHTML =
        '<div class="sqx-m-spot-list">' +
          results.map(function (item, idx) {
            var typeLbl = item.type === 'model' ? '模型' : '榜单';
            return (
              '<button type="button" class="sqx-m-spot-row" data-spot-idx="' + idx + '">' +
                '<span class="sqx-m-spot-dot" style="background:' + esc(item.hex || '#0071e3') + '"></span>' +
                '<span class="sqx-m-spot-main">' +
                  '<span class="sqx-m-spot-title">' + esc(item.title) + '</span>' +
                  (item.subtitle ? '<span class="sqx-m-spot-sub">' + esc(item.subtitle) + '</span>' : '') +
                '</span>' +
                '<span class="sqx-m-spot-right">' +
                  (item.meta ? '<span class="sqx-m-spot-meta font-mono">' + esc(item.meta) + '</span>' : '') +
                  '<span class="sqx-m-spot-type">' + esc(typeLbl) + '</span>' +
                '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';

      spotlightBody.querySelectorAll('[data-spot-idx]').forEach(function (row) {
        row.addEventListener('click', function () {
          var idx = Number(row.getAttribute('data-spot-idx'));
          var item = results[idx];
          if (!item) return;
          handleSpotlightSelect(item);
        });
      });
    }

    function handleSpotlightSelect(item) {
      haptic('pluck');
      closeSearch();
      if (item.type === 'model') {
        openModel(item.id);
        showToast('已打开 ' + item.title);
      } else {
        openRadar({ key: item.id, query: item.title });
        showToast('已切换至前沿榜单 · ' + item.title);
      }
    }

    function openSearch() {
      if (state.searchOpen) return;
      state.searchOpen = true;
      haptic('tick');
      shellEl.classList.add('is-spotlight-open');
      spotlightEl.classList.add('is-open');
      spotlightEl.setAttribute('aria-hidden', 'false');
      renderSpotlightResults(spotlightInput.value);
      setTimeout(function () {
        if (state.searchOpen && spotlightInput) spotlightInput.focus();
      }, 90);
    }

    function closeSearch() {
      if (!state.searchOpen) return;
      state.searchOpen = false;
      shellEl.classList.remove('is-spotlight-open');
      spotlightEl.classList.remove('is-open');
      spotlightEl.setAttribute('aria-hidden', 'true');
      if (spotlightInput) spotlightInput.blur();
    }

    /* ==================== 7. 事件绑定与生命周期 ==================== */
    shellEl.querySelector('[data-header-action="search"]').addEventListener('click', openSearch);
    shellEl.querySelector('[data-header-action="me"]').addEventListener('click', function () {
      haptic('tick');
      switchTab('me');
    });

    tabbarEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.sqx-m-tab');
      if (!btn) return;
      var key = btn.getAttribute('data-tab');
      if (!key) return;
      if (key !== state.activeTab) haptic('tick');
      switchTab(key);
    });

    spotlightEl.querySelectorAll('[data-spotlight-close]').forEach(function (el) {
      el.addEventListener('click', closeSearch);
    });

    spotlightInput.addEventListener('input', function () {
      renderSpotlightResults(spotlightInput.value);
    });

    spotlightInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && lastSpotResults.length > 0) {
        e.preventDefault();
        handleSpotlightSelect(lastSpotResults[0]);
      }
    });

    spotlightClear.addEventListener('click', function () {
      spotlightInput.value = '';
      renderSpotlightResults('');
      spotlightInput.focus();
    });

    function onKeyDown(e) {
      if (e.key === 'Escape' && state.searchOpen) {
        e.preventDefault();
        closeSearch();
      } else if ((e.metaKey || e.ctrlKey) && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        if (state.searchOpen) closeSearch();
        else openSearch();
      }
    }
    root.addEventListener('keydown', onKeyDown);

    function onGlobalProgress() {
      scheduleMeRefresh();
    }
    root.addEventListener('sqx-native-progress', onGlobalProgress);

    function onGlobalDeskQueue() {
      scheduleMeRefresh();
    }
    root.addEventListener('sqx-desk-queue', onGlobalDeskQueue);

    function onGlobalTheme(e) {
      var nextTheme = e && e.detail && e.detail.theme ? e.detail.theme : getThemeSafe();
      syncThemeControlInMe(nextTheme);
    }
    root.addEventListener('sqx-native-theme', onGlobalTheme);

    /* 初始挂载「今日」与状态同步 */
    mountTodayPane();
    syncHeaderAndBadges();

    function destroy() {
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('sqx-native-progress', onGlobalProgress);
      root.removeEventListener('sqx-desk-queue', onGlobalDeskQueue);
      root.removeEventListener('sqx-native-theme', onGlobalTheme);
      if (state.toastTimer) clearTimeout(state.toastTimer);
      if (state.meRefreshRaf) cancelAnimationFrame(state.meRefreshRaf);
      Object.keys(state.handles).forEach(function (k) {
        safeDestroyHandle(state.handles[k]);
      });
      if (activeInstance && activeInstance.destroy === destroy) {
        activeInstance = null;
      }
      containerEl._sqxMobileDestroy = null;
    }
    containerEl._sqxMobileDestroy = destroy;

    var instance = {
      switchTab: switchTab,
      openTab: switchTab,
      openModel: openModel,
      openRadar: openRadar,
      openSearch: openSearch,
      closeSearch: closeSearch,
      destroy: destroy,
    };
    activeInstance = instance;
    return instance;
  }

  root.SQX_MOBILE_APP = {
    mount: mount,
    openTab: function (tabKey, params) {
      if (activeInstance && typeof activeInstance.openTab === 'function') {
        activeInstance.openTab(tabKey, params);
      }
    },
    openModel: function (modelKey) {
      if (activeInstance && typeof activeInstance.openModel === 'function') {
        activeInstance.openModel(modelKey);
      }
    },
  };
})(window);
