/* ============================================================================
   三七弦原生移动端 v2.1 Flagship · iOS 18 毛玻璃五栏全品类主壳、应用内一键更新条、
   五库 Spotlight 快搜、云端账号弹层、全高成就/课表抽屉与「我的」画像分析页 (mobile/mobile-shell.js)
   暴露：
     - window.SQX_DESK_QUEUE = { list, has, toggle, remove, clear }
     - window.SQX_MOBILE_APP = { mount, switchTab, openTab, openQuestion, openStage, openCard, openLab, openReview, openModel, openStory, openPost, openHallOfFame, openPlanner, openSearch, closeSearch }
   五栏全品类契约：
     - hub       (学习) -> SQX_MOBILE_BUBEI.mount(host, opts)      [默认首屏：不背单词极境首页 + 五模态沉浸流 + 番茄钟/日历]
     - community (社区) -> SQX_COMMUNITY_FEED.mount(host, opts)    [三七弦 · 弦音社区双列研记流 + 七厂与四路径快筛 + 创作器]
     - today     (实验) -> 顶部三药丸子切换：微实验 (SQX_LABS_STUDIO) / 275 刷题 (SQX_MOBILE_TODAY) / 322 叠卡 (SQX_MOBILE_ATLAS)
     - lab       (图鉴) -> SQX_MOBILE_LAB.mount(host, opts)        [154 模型 + 312 榜单 + 演化轴 + 49 章故事 + 错题/复盘/深挖]
     - me        (我的) -> 云端账号 + 七阶双弦环 + 四维雷达 + 七日热力 + 成就勋章/五维周课表抽屉 + 分组设置 + 应用内更新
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
      kind: String(raw.kind || 'card').trim() || 'card',
      title: String(raw.title || id).trim(),
      meta: String(raw.meta || '').trim(),
      modelKey: raw.modelKey ? String(raw.modelKey).trim() : '',
      storyId: raw.storyId ? String(raw.storyId).trim() : '',
      qid: raw.qid ? String(raw.qid).trim() : (raw.questionId ? String(raw.questionId).trim() : ''),
      questionId: raw.questionId ? String(raw.questionId).trim() : (raw.qid ? String(raw.qid).trim() : ''),
      cardId: raw.cardId ? String(raw.cardId).trim() : '',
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
        storyId: item.storyId || '',
        qid: item.qid || item.questionId || '',
        questionId: item.questionId || item.qid || '',
        cardId: item.cardId,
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
    syncFromStorage: function () {
      _deskQueueCache = loadDeskQueueFromStorage();
      return cloneDeskQueue();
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

  /* ==================== 1. 五栏定义、角色、段位与官方方章微标 ==================== */
  var DEFAULT_APP_VERSION = '1.0.2';

  var TABS = [
    { key: 'hub',       navLabel: '学习', title: '学习' },
    { key: 'community', navLabel: '社区', title: '社区' },
    { key: 'today',     navLabel: '实验', title: '实验' },
    { key: 'lab',       navLabel: '图鉴', title: '图鉴' },
    { key: 'me',        navLabel: '我的', title: '我的' },
  ];

  var EXP_SUBTABS = [
    { key: 'labs',  label: '微实验' },
    { key: 'quiz',  label: '刷题' },
    { key: 'cards', label: '叠卡' },
  ];

  var USER_ROLES = [
    { id: 'beginner',   label: '零基础',   full: '零基础入门' },
    { id: 'engineer',   label: '系统工程', full: '应用与系统工程' },
    { id: 'researcher', label: '算法深研', full: '算法深研与架构' },
    { id: 'product',    label: '产品决策', full: 'AI 产品与决策' },
  ];

  var SPOTLIGHT_QUICK_CHIPS = [
    'DeepSeek',
    'MLA',
    'MoE',
    'RoPE',
    'Qwen3',
    'GRPO',
    'KV Cache',
    'GPT-4',
  ];

  var STORY_COMPANY_META = {
    openai:    { label: 'OpenAI',    hex: '#139271' },
    anthropic: { label: 'Anthropic', hex: '#d4881a' },
    google:    { label: 'Google',    hex: '#d1453d' },
    meta:      { label: 'Meta',      hex: '#0e84a2' },
    deepseek:  { label: 'DeepSeek',  hex: '#3961df' },
    alibaba:   { label: 'Qwen',      hex: '#7048d6' },
    qwen:      { label: 'Qwen',      hex: '#7048d6' },
    xai:       { label: 'xAI',       hex: '#2b303a' },
  };

  var DARK_HEX_MAP = {
    '#139271': '#34d399',
    '#0c6e54': '#34d399',
    '#0f766e': '#2dd4bf',
    '#d4881a': '#f3b652',
    '#b45309': '#f3b652',
    '#d1453d': '#f4776e',
    '#c62b38': '#f87171',
    '#0e84a2': '#3ecae8',
    '#0071e3': '#0a84ff',
    '#3961df': '#7ca0ff',
    '#4f46e5': '#818cf8',
    '#7048d6': '#ae8eff',
    '#6d28d9': '#c4b5fd',
    '#2b303a': '#cbd5e1',
    '#1e222a': '#cbd5e1',
    '#424245': '#a1a4b0',
    '#1d1d1f': '#e5e7eb',
  };

  var FALLBACK_TIERS = [
    { level: 1, short: '一弦', title: '启蒙学徒', name: '一弦 · 启蒙学徒', minScore: 0 },
    { level: 2, short: '二弦', title: '模型观察者', name: '二弦 · 模型观察者', minScore: 120 },
    { level: 3, short: '三弦', title: '架构解构师', name: '三弦 · 架构解构师', minScore: 320 },
    { level: 4, short: '四弦', title: '算子手撕者', name: '四弦 · 算子手撕者', minScore: 650 },
    { level: 5, short: '五弦', title: '系统调优师', name: '五弦 · 系统调优师', minScore: 1100 },
    { level: 6, short: '六弦', title: '推理架构师', name: '六弦 · 推理架构师', minScore: 1750 },
    { level: 7, short: '七弦', title: '首席研判者', name: '七弦 · 首席研判者', minScore: 2600 },
  ];

  var DOMAIN_LABELS = {
    architecture: '架构设计',
    arch: '架构设计',
    attention: '注意力机制',
    training: '训练优化',
    posttrain: '后训练对齐',
    alignment: '对齐与 RL',
    serving: '推理部署',
    inference: '推理部署',
    systems: '系统工程',
    system: '系统工程',
    moe: '稀疏 MoE',
    scaling: '缩放规律',
    quantization: '量化压缩',
    context: '长上下文',
    eval: '评测基准',
    agent: 'Agent 与应用',
    fundamentals: '核心基础',
    foundation: '原理入门',
    dilemma: '架构两难',
    story: '研发两难',
    interview: '高频面经',
    operator: '算子要点',
  };

  var SUB_CHARS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 't': 'ₜ', 'x': 'ₓ',
  };

  var SUP_CHARS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    'T': 'ᵀ', 'n': 'ⁿ', '-': '⁻', '+': '⁺',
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

  function cleanPlainText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|boldsymbol)\{([^{}]*)\}/g, '$1');
    for (var fi = 0; fi < 3 && /\\frac\{/.test(s); fi++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    }
    s = s
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\pm\b/g, '±')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\!/g, ' ');
    for (var pass = 0; pass < 2; pass++) {
      s = s.replace(/\^\{([^{}]+)\}/g, function (_m, inner) {
        var out = '';
        for (var i = 0; i < inner.length; i++) {
          var ch = SUP_CHARS[inner[i]];
          if (!ch) return '^' + inner;
          out += ch;
        }
        return out;
      });
      s = s.replace(/_\{([^{}]+)\}/g, function (_m, inner) {
        var out = '';
        for (var i = 0; i < inner.length; i++) {
          var ch = SUB_CHARS[inner[i]];
          if (!ch) return inner;
          out += ch;
        }
        return out;
      });
    }
    return s.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  }

  function resolveDotColor(hex, fallback) {
    var base = String(hex || fallback || '#0071e3').trim();
    if (getThemeSafe() !== 'dark') return base;
    return DARK_HEX_MAP[base.toLowerCase()] || base;
  }

  function formatVersionLabel(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return 'v' + DEFAULT_APP_VERSION;
    return /^v/i.test(s) ? ('v' + s.slice(1)) : ('v' + s);
  }

  function formatSyncClock(ts) {
    var n = Number(ts) || 0;
    if (!n) return '';
    var ms = n < 1e12 ? n * 1000 : n;
    var d = new Date(ms);
    if (isNaN(d.getTime())) return '';
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function copyTextSafe(text) {
    var str = String(text || '');
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(str).then(function () { return true; }).catch(function () {
        return fallbackCopyText(str);
      });
    }
    return Promise.resolve(fallbackCopyText(str));
  }

  function fallbackCopyText(str) {
    try {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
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

  function getUserRoleSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getUserRole === 'function') {
        var r = String(root.SQX_NATIVE_DATA.getUserRole() || '').trim().toLowerCase();
        if (r) return r;
      }
    } catch (_) {}
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var stored = root.localStorage.getItem('sqx_native_user_role_v1') || root.localStorage.getItem('sqx_role_track');
        if (stored) return String(stored).trim().toLowerCase();
      }
    } catch (_) {}
    return 'engineer';
  }

  function setUserRoleSafe(roleId) {
    var next = String(roleId || 'engineer').trim().toLowerCase();
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.setUserRole === 'function') {
        return root.SQX_NATIVE_DATA.setUserRole(next);
      }
    } catch (_) {}
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem('sqx_native_user_role_v1', next);
      }
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('sqx-native-role', { detail: { role: next } }));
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
          streakDays: (p && Number(p.streakDays)) || 0,
          todayDone: (p && Number(p.todayDone)) || 0,
        };
      }
    } catch (_) {}
    return { masteredIds: [], reviewIds: [], streakDays: 0, todayDone: 0 };
  }

  function getQuizProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getQuizProgress === 'function') {
        var qp = root.SQX_NATIVE_DATA.getQuizProgress() || {};
        var wrongIds = Array.isArray(qp.wrongIds) ? qp.wrongIds : [];
        var correctIds = Array.isArray(qp.correctIds)
          ? qp.correctIds
          : (Array.isArray(qp.masteredQuizIds) ? qp.masteredQuizIds : []);
        var answeredObjKeys = (qp.answered && typeof qp.answered === 'object' && !Array.isArray(qp.answered))
          ? Object.keys(qp.answered)
          : [];
        var answeredIds = Array.isArray(qp.answeredIds) ? qp.answeredIds : answeredObjKeys;
        var answeredCount = answeredIds.length || Number(qp.totalAnswered) || (correctIds.length + wrongIds.length);
        return {
          wrongIds: wrongIds,
          correctIds: correctIds,
          answeredIds: answeredIds,
          answeredCount: Math.max(0, Math.floor(answeredCount || 0)),
          todayQuizCount: Math.max(0, Number(qp.todayQuizCount) || 0),
          streakDays: Number(qp.streakDays) || 0,
        };
      }
    } catch (_) {}
    return { wrongIds: [], correctIds: [], answeredIds: [], answeredCount: 0, todayQuizCount: 0, streakDays: 0 };
  }

  function getDailyGoalsSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDailyGoals === 'function') {
        var d = root.SQX_NATIVE_DATA.getDailyGoals();
        if (d && typeof d === 'object') return d;
      }
    } catch (_) {}
    var cp = getProgressSafe();
    var qp = getQuizProgressSafe();
    var xp = Math.round(qp.correctIds.length * 15 + cp.masteredIds.length * 10 + cp.reviewIds.length * 4 + qp.wrongIds.length * 3);
    var todayCnt = qp.todayQuizCount + cp.todayDone;
    return {
      quizDone: qp.todayQuizCount,
      quizTarget: 10,
      cardDone: cp.todayDone,
      cardTarget: 10,
      studyMins: Math.round(qp.todayQuizCount * 1.5 + cp.todayDone),
      studyTarget: 20,
      streakDays: Math.max(cp.streakDays, qp.streakDays, todayCnt > 0 ? 1 : 0),
      xp: xp,
      history7d: [0, 0, 0, 0, 0, 0, todayCnt],
    };
  }

  function hasCompletedStudyItems(cp, qp, daily, cloudUser) {
    var prog = cp || getProgressSafe();
    var quiz = qp || getQuizProgressSafe();
    var goal = daily || getDailyGoalsSafe();
    if (quiz.answeredCount > 0 || quiz.correctIds.length > 0 || quiz.wrongIds.length > 0) return true;
    if (prog.masteredIds.length > 0 || prog.reviewIds.length > 0 || prog.todayDone > 0) return true;
    if ((Number(goal.xp) || 0) > 0 || (Number(goal.quizDone) || 0) > 0 || (Number(goal.cardDone) || 0) > 0) return true;
    if (cloudUser && (Number(cloudUser.xp) || 0) > 0) return true;
    try {
      if (root.SQX_SRS && typeof root.SQX_SRS.getTodayPlan === 'function') {
        var plan = root.SQX_SRS.getTodayPlan();
        if (plan && ((Number(plan.totalLearned) || 0) > 0 || (Number(plan.newDone) || 0) > 0 || (Number(plan.reviewDone) || 0) > 0)) {
          return true;
        }
      }
    } catch (_) {}
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getRoadmapProgress === 'function') {
        var rmp = root.SQX_NATIVE_DATA.getRoadmapProgress();
        if (rmp && Array.isArray(rmp.checkedIds) && rmp.checkedIds.length > 0) return true;
      }
    } catch (_) {}
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var arenaRaw = root.localStorage.getItem('sqx_arena_solved');
        if (arenaRaw) {
          var arenaParsed = JSON.parse(arenaRaw);
          if (Array.isArray(arenaParsed) && arenaParsed.length > 0) return true;
          if (arenaParsed && typeof arenaParsed === 'object' && Object.keys(arenaParsed).some(function (k) { return Boolean(arenaParsed[k]); })) return true;
        }
        var ivRaw = root.localStorage.getItem('sqx_interview_progress');
        if (ivRaw) {
          var ivParsed = JSON.parse(ivRaw);
          if (ivParsed && typeof ivParsed === 'object' && Object.keys(ivParsed).some(function (k) { return Boolean(ivParsed[k]); })) return true;
        }
        var fbRaw = root.localStorage.getItem('sqx_bubei_srs_fallback_v1');
        if (fbRaw) {
          var fbParsed = JSON.parse(fbRaw);
          if (fbParsed && fbParsed.items && Object.keys(fbParsed.items).length > 0) return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function getMasteryRadarSafe(cp, qp, daily, cloudUser) {
    var prog = cp || getProgressSafe();
    var quiz = qp || getQuizProgressSafe();
    var goal = daily || getDailyGoalsSafe();
    if (!hasCompletedStudyItems(prog, quiz, goal, cloudUser)) {
      return { arch: 0, operators: 0, systems: 0, training: 0, isEmpty: true };
    }
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getMasteryRadar === 'function') {
        var r = root.SQX_NATIVE_DATA.getMasteryRadar();
        if (r && typeof r === 'object') {
          var a0 = Math.max(0, Math.min(100, Math.round(Number(r.arch) || 0)));
          var o0 = Math.max(0, Math.min(100, Math.round(Number(r.operators) || 0)));
          var s0 = Math.max(0, Math.min(100, Math.round(Number(r.systems) || 0)));
          var t0 = Math.max(0, Math.min(100, Math.round(Number(r.training) || 0)));
          return {
            arch: a0,
            operators: o0,
            systems: s0,
            training: t0,
            isEmpty: (a0 + o0 + s0 + t0) === 0,
          };
        }
      }
    } catch (_) {}
    var boost = Math.min(100, quiz.answeredCount * 2 + prog.masteredIds.length * 1.5);
    var arch = Math.min(100, Math.round(boost * 0.9));
    var operators = Math.min(100, Math.round(boost * 0.7));
    var systems = Math.min(100, Math.round(boost * 0.8));
    var training = Math.min(100, Math.round(boost * 0.75));
    return {
      arch: arch,
      operators: operators,
      systems: systems,
      training: training,
      isEmpty: (arch + operators + systems + training) === 0,
    };
  }

  function getCloudStateSafe(override) {
    var raw = override;
    if (!raw) {
      try {
        if (root.SQX_CLOUD && typeof root.SQX_CLOUD.getState === 'function') {
          raw = root.SQX_CLOUD.getState();
        } else if (root.SQX_CLOUD && root.SQX_CLOUD.state) {
          var st = root.SQX_CLOUD.state;
          raw = { loggedIn: Boolean(st.user), syncing: Boolean(st.syncing), lastSyncAt: st.lastSyncAt || 0, user: st.user || null, error: null };
        }
      } catch (_) {}
    }
    var user = raw && raw.user && typeof raw.user === 'object' ? raw.user : null;
    return {
      loggedIn: Boolean((raw && raw.loggedIn) || user),
      syncing: Boolean(raw && raw.syncing),
      lastSyncAt: Number((raw && raw.lastSyncAt) || 0),
      user: user,
      error: raw && raw.error ? String(raw.error) : null,
    };
  }

  function getQuizQuestionsSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getQuizQuestions === 'function') {
        var list = root.SQX_NATIVE_DATA.getQuizQuestions('all');
        if (!Array.isArray(list) || list.length === 0) {
          list = root.SQX_NATIVE_DATA.getQuizQuestions();
        }
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function getPlayableQuizCount() {
    var list = getQuizQuestionsSafe();
    var cnt = 0;
    for (var i = 0; i < list.length; i++) {
      var q = list[i];
      if (!q || typeof q !== 'object') continue;
      var stem = q.q != null ? q.q : (q.question != null ? q.question : (q.stem != null ? q.stem : ''));
      var opts = Array.isArray(q.opts) ? q.opts : (Array.isArray(q.options) ? q.options : (Array.isArray(q.choices) ? q.choices : null));
      if (stem && opts && opts.length >= 2) cnt += 1;
    }
    return cnt;
  }

  function getStudyCardsSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getStudyCards === 'function') {
        var list = root.SQX_NATIVE_DATA.getStudyCards('all');
        if (!Array.isArray(list) || list.length === 0) {
          list = root.SQX_NATIVE_DATA.getStudyCards();
        }
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch (_) {}
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDeckCards === 'function') {
        var fallback = root.SQX_NATIVE_DATA.getDeckCards('all');
        if (Array.isArray(fallback)) return fallback;
      }
    } catch (_) {}
    return [];
  }

  function getModelsSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModels === 'function') {
        var list = root.SQX_NATIVE_DATA.getModels();
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function getBenchmarksSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getBenchmarks === 'function') {
        var list = root.SQX_NATIVE_DATA.getBenchmarks(500);
        if (Array.isArray(list) && list.length > 0) return list;
        var fallback = root.SQX_NATIVE_DATA.getBenchmarks();
        if (Array.isArray(fallback)) return fallback;
      }
    } catch (_) {}
    return [];
  }

  function getStoriesSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getStories === 'function') {
        var list = root.SQX_NATIVE_DATA.getStories();
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch (_) {}
    try {
      if (root.SQX_DATA && Array.isArray(root.SQX_DATA.STORIES)) {
        return root.SQX_DATA.STORIES;
      }
    } catch (_) {}
    return [];
  }

  function getCommunityPostsSafe() {
    try {
      if (root.SQX_COMMUNITY && typeof root.SQX_COMMUNITY.listPosts === 'function') {
        var list = root.SQX_COMMUNITY.listPosts();
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch (_) {}
    try {
      if (root.SQX_COMMUNITY_FEED && typeof root.SQX_COMMUNITY_FEED.getPosts === 'function') {
        var list2 = root.SQX_COMMUNITY_FEED.getPosts();
        if (Array.isArray(list2) && list2.length > 0) return list2;
      }
    } catch (_) {}
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getBlogPosts === 'function') {
        var list3 = root.SQX_NATIVE_DATA.getBlogPosts();
        if (Array.isArray(list3) && list3.length > 0) return list3;
      }
    } catch (_) {}
    return [];
  }

  function getOfflineLibraryCounts() {
    var D = root.SQX_NATIVE_DATA;
    var totals = null;
    var deepAndStoriesLoaded = false;
    try {
      if (D && typeof D.getDatasetTotals === 'function') {
        totals = D.getDatasetTotals() || null;
      }
      if (D && typeof D.isDatasetLoaded === 'function') {
        deepAndStoriesLoaded = Boolean(D.isDatasetLoaded('deep') && D.isDatasetLoaded('stories'));
      }
    } catch (_) {}
    var playableQuizLen = getPlayableQuizCount();
    var loadedCardLen = getStudyCardsSafe().length;
    var quizLen = (deepAndStoriesLoaded && playableQuizLen > 0)
      ? playableQuizLen
      : (Math.max(playableQuizLen, Number(totals && (totals.mcqs || totals.quizzes)) || 0) || 275);
    var cardLen = (deepAndStoriesLoaded && loadedCardLen > 0)
      ? loadedCardLen
      : (Math.max(loadedCardLen, Number(totals && totals.cards) || 0) || 322);
    var modelLen = Math.max(getModelsSafe().length, Number(totals && totals.models) || 0) || 154;
    var benchLen = Math.max(getBenchmarksSafe().length, Number(totals && totals.benchmarks) || 0) || 312;
    var storyLen = Math.max(getStoriesSafe().length, Number(totals && totals.stories) || 0) || 49;
    var postLen = Math.max(getCommunityPostsSafe().length, Number(totals && totals.posts) || 0) || 24;
    return {
      quizzes: quizLen,
      cards: cardLen,
      models: modelLen,
      benchmarks: benchLen,
      stories: storyLen,
      posts: postLen,
    };
  }

  function getUpdaterStateSafe(override) {
    var raw = override;
    if (!raw) {
      try {
        if (root.SQX_UPDATER && typeof root.SQX_UPDATER.getState === 'function') {
          raw = root.SQX_UPDATER.getState();
        } else if (root.SQX_UPDATER && typeof root.SQX_UPDATER.state === 'object') {
          raw = root.SQX_UPDATER.state;
        }
      } catch (_) {}
    }
    var curVer = (raw && raw.currentVersion)
      || (root.SQX_UPDATER && (root.SQX_UPDATER.APP_VERSION || root.SQX_UPDATER.currentVersion))
      || root.SQX_APP_VERSION
      || DEFAULT_APP_VERSION;
    var latestVer = (raw && (raw.latestVersion || raw.version || raw.availableVersion)) || '';
    var rawPct = raw && (raw.progressPct != null ? raw.progressPct : raw.progress);
    return {
      status: String((raw && raw.status) || 'idle').trim().toLowerCase(),
      currentVersion: String(curVer).trim(),
      latestVersion: String(latestVer).trim(),
      statusNote: String((raw && (raw.statusNote || raw.message || raw.note)) || '').trim(),
      progress: (rawPct != null && Number.isFinite(Number(rawPct))) ? Math.max(0, Math.min(100, Math.round(Number(rawPct)))) : null,
    };
  }

  function resolveTierState(xp) {
    var score = Math.max(0, Math.round(Number(xp) || 0));
    var tiers = (root.SQX_AVATAR_RING && Array.isArray(root.SQX_AVATAR_RING.TIERS) && root.SQX_AVATAR_RING.TIERS.length === 7)
      ? root.SQX_AVATAR_RING.TIERS
      : FALLBACK_TIERS;
    var lv = 1;
    for (var i = 0; i < tiers.length; i++) {
      if (score >= tiers[i].minScore) lv = tiers[i].level;
    }
    var cur = tiers[lv - 1] || tiers[0];
    var next = tiers[lv] || null;
    var pct = 100;
    var remain = 0;
    if (next) {
      var span = Math.max(1, next.minScore - cur.minScore);
      pct = score <= 0 ? 0 : Math.max(4, Math.min(100, Math.round(((score - cur.minScore) / span) * 100)));
      remain = Math.max(0, next.minScore - score);
    }
    return {
      score: score,
      level: lv,
      current: cur,
      next: next,
      pct: pct,
      remain: remain,
    };
  }

  function renderProfileAvatarHtml(tierInfo, cloudUser, isDark) {
    var displayName = cloudUser
      ? (cloudUser.display_name || cloudUser.nickname || cloudUser.email || '三七弦学员')
      : '三七弦';
    try {
      if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.renderAvatar === 'function') {
        return root.SQX_AVATAR_RING.renderAvatar({
          size: 'me',
          tier: tierInfo.level,
          score: tierInfo.score,
          name: displayName,
          initial: cloudUser && cloudUser.avatar_letter ? cloudUser.avatar_letter : undefined,
          photoUrl: cloudUser ? '' : '../icons/128x128.png',
          surface: isDark ? 'dark' : 'light',
        });
      }
    } catch (_) {}
    return (
      '<span class="sqx-m-ident-logo" data-brand-mark>' +
        '<img src="../icons/128x128.png" alt="三七弦" width="52" height="52" />' +
      '</span>'
    );
  }

  var TIER_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

  function renderProfileSilkBannerSafe(tierLevel, isDark, roleId) {
    var lv = Math.max(1, Math.min(7, Number(tierLevel) || 1));
    var themeStr = isDark ? 'dark' : 'light';
    var activeRole = roleId || getUserRoleSafe();
    try {
      if (root.SQX_VIZ && typeof root.SQX_VIZ.renderSilkStringBanner === 'function') {
        var ext = root.SQX_VIZ.renderSilkStringBanner({
          tier: lv,
          role: activeRole,
          theme: themeStr,
          compact: true,
          width: 360,
          height: 112,
        });
        if (typeof ext === 'string' && ext.indexOf('<svg') !== -1) return ext;
      }
    } catch (_) {}

    /* 三七弦七阶金属丝弦精工兜底矢量背景 */
    var tierPalettes = isDark
      ? ['#9fb8d9', '#7ca0ff', '#3ecae8', '#34d399', '#f3b652', '#ae8eff', '#f5d796']
      : ['#64748b', '#3961df', '#0e84a2', '#0c6e54', '#b45309', '#7048d6', '#a07a42'];
    var accent = tierPalettes[lv - 1] || tierPalettes[0];
    var fine = isDark ? '#c6b496' : '#9c8664';

    return (
      '<svg class="sqx-m-profile-silk-svg" viewBox="0 0 360 112" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">' +
        /* 3 根主粗弦 */
        '<path d="M 118 -8 C 192 26, 276 58, 374 72" stroke="' + accent + '" stroke-width="1.35" stroke-opacity="' + (isDark ? '0.32' : '0.24') + '" stroke-linecap="round"/>' +
        '<path d="M 136 -8 C 206 24, 286 52, 374 62" stroke="' + accent + '" stroke-width="1.2" stroke-opacity="' + (isDark ? '0.25' : '0.19') + '" stroke-linecap="round"/>' +
        '<path d="M 154 -8 C 222 20, 296 46, 374 52" stroke="' + accent + '" stroke-width="1.05" stroke-opacity="' + (isDark ? '0.20' : '0.15') + '" stroke-linecap="round"/>' +
        /* 7 根谐振细弦 */
        '<path d="M 176 118 C 234 78, 298 44, 374 16" stroke="' + fine + '" stroke-width="0.72" stroke-opacity="' + (isDark ? '0.24' : '0.20') + '"/>' +
        '<path d="M 192 118 C 246 82, 306 52, 374 26" stroke="' + fine + '" stroke-width="0.68" stroke-opacity="' + (isDark ? '0.21' : '0.18') + '"/>' +
        '<path d="M 208 118 C 258 86, 314 60, 374 36" stroke="' + fine + '" stroke-width="0.64" stroke-opacity="' + (isDark ? '0.19' : '0.16') + '"/>' +
        '<path d="M 224 118 C 270 90, 322 68, 374 46" stroke="' + fine + '" stroke-width="0.60" stroke-opacity="' + (isDark ? '0.17' : '0.14') + '"/>' +
        '<path d="M 240 118 C 282 94, 330 76, 374 56" stroke="' + fine + '" stroke-width="0.56" stroke-opacity="' + (isDark ? '0.15' : '0.12') + '"/>' +
        '<path d="M 256 118 C 294 98, 338 84, 374 66" stroke="' + fine + '" stroke-width="0.52" stroke-opacity="' + (isDark ? '0.13' : '0.11') + '"/>' +
        '<path d="M 272 118 C 306 102, 346 92, 374 76" stroke="' + fine + '" stroke-width="0.48" stroke-opacity="' + (isDark ? '0.11' : '0.09') + '"/>' +
        '<circle cx="316" cy="48" r="2.2" fill="' + accent + '" fill-opacity="' + (isDark ? '0.45' : '0.32') + '"/>' +
      '</svg>'
    );
  }

  function getMeEntryHighlights() {
    var badgeUnlocked = 0;
    var badgeTotal = 12;
    var planMeta = '按角色 30 秒生成周课表';
    var planPct = 0;
    try {
      if (root.SQX_SRS) {
        if (typeof root.SQX_SRS.getAchievements === 'function') {
          var list = root.SQX_SRS.getAchievements();
          if (Array.isArray(list) && list.length > 0) {
            badgeTotal = list.length;
            for (var i = 0; i < list.length; i++) {
              if (list[i] && list[i].unlocked) badgeUnlocked += 1;
            }
          }
        }
        if (typeof root.SQX_SRS.getSavedPlan === 'function') {
          var saved = root.SQX_SRS.getSavedPlan();
          if (saved && typeof root.SQX_SRS.getPlanProgress === 'function') {
            var prog = root.SQX_SRS.getPlanProgress(saved);
            if (prog && prog.total > 0) {
              planPct = Math.max(0, Math.min(100, Number(prog.pct) || 0));
              planMeta = '已完成 ' + prog.completed + ' / ' + prog.total + ' 项 · ' + planPct + '%';
            }
          }
        }
      }
    } catch (_) {}
    return {
      badgeUnlocked: badgeUnlocked,
      badgeTotal: badgeTotal,
      badgePct: Math.min(100, Math.round((badgeUnlocked / Math.max(1, badgeTotal)) * 100)),
      planMeta: planMeta,
      planPct: planPct,
    };
  }

  function renderTierInlineHtml(tierInfo) {
    try {
      if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.renderTierInline === 'function') {
        return root.SQX_AVATAR_RING.renderTierInline(tierInfo.level);
      }
    } catch (_) {}
    return (
      '<span class="sqx-ar-tier-inline">' +
        '<span class="sqx-ar-t-short">' + esc(tierInfo.current.short) + '</span>' +
        '<span class="sqx-ar-t-sep">·</span>' +
        '<span>' + esc(tierInfo.current.title) + '</span>' +
      '</span>'
    );
  }

  function renderMasteryRadarSafe(radar, size) {
    var sz = Number(size) || 168;
    try {
      if (root.SQX_VIZ && typeof root.SQX_VIZ.renderMasteryRadar === 'function') {
        var html = root.SQX_VIZ.renderMasteryRadar(radar, sz);
        if (typeof html === 'string' && html.indexOf('<svg') !== -1) return html;
      }
    } catch (_) {}
    var r = radar || { arch: 0, operators: 0, systems: 0, training: 0 };
    var vals = [
      Math.max(0, Math.min(100, Number.isFinite(Number(r.arch)) ? Number(r.arch) : 0)),
      Math.max(0, Math.min(100, Number.isFinite(Number(r.operators)) ? Number(r.operators) : 0)),
      Math.max(0, Math.min(100, Number.isFinite(Number(r.systems)) ? Number(r.systems) : 0)),
      Math.max(0, Math.min(100, Number.isFinite(Number(r.training)) ? Number(r.training) : 0)),
    ];
    var cx = 110;
    var cy = 110;
    var rad = 60;
    var geom = vals.map(function (v) { return v > 0 ? Math.max(5, (v / 100) * rad) : 3; });
    var pts = [
      cx + ',' + (cy - geom[0]).toFixed(1),
      (cx + geom[1]).toFixed(1) + ',' + cy,
      cx + ',' + (cy + geom[2]).toFixed(1),
      (cx - geom[3]).toFixed(1) + ',' + cy,
    ].join(' ');
    return (
      '<svg class="sqx-viz-svg" viewBox="0 0 220 220" width="' + sz + '" height="' + sz + '" role="img" aria-label="四维能力掌握度雷达">' +
        '<polygon points="110,50 170,110 110,170 50,110" fill="none" stroke="var(--n-viz-grid, rgba(29,29,31,0.09))" stroke-width="1"/>' +
        '<polygon points="110,74 146,110 110,146 74,110" fill="none" stroke="var(--n-viz-grid, rgba(29,29,31,0.08))" stroke-width="1"/>' +
        '<line x1="110" y1="50" x2="110" y2="170" stroke="var(--n-viz-grid, rgba(29,29,31,0.08))" stroke-width="1"/>' +
        '<line x1="50" y1="110" x2="170" y2="110" stroke="var(--n-viz-grid, rgba(29,29,31,0.08))" stroke-width="1"/>' +
        '<polygon points="' + pts + '" fill="var(--n-accent-soft, rgba(0,113,227,0.18))" stroke="var(--n-accent, #0071e3)" stroke-width="2" stroke-linejoin="round"/>' +
        '<text x="110" y="28" text-anchor="middle" font-size="11" font-weight="600" fill="var(--n-ink-2)">架构 ' + Math.round(vals[0]) + '%</text>' +
        '<text x="176" y="114" text-anchor="start" font-size="11" font-weight="600" fill="var(--n-ink-2)">算子 ' + Math.round(vals[1]) + '%</text>' +
        '<text x="110" y="194" text-anchor="middle" font-size="11" font-weight="600" fill="var(--n-ink-2)">推理 ' + Math.round(vals[2]) + '%</text>' +
        '<text x="44" y="114" text-anchor="end" font-size="11" font-weight="600" fill="var(--n-ink-2)">训练 ' + Math.round(vals[3]) + '%</text>' +
      '</svg>'
    );
  }

  function renderHeatmap7dSafe(history7d) {
    try {
      if (root.SQX_VIZ && typeof root.SQX_VIZ.renderHeatmap7d === 'function') {
        var html = root.SQX_VIZ.renderHeatmap7d(history7d);
        if (typeof html === 'string' && html.indexOf('<svg') !== -1) return html;
      }
    } catch (_) {}
    var arr = Array.isArray(history7d) && history7d.length === 7 ? history7d : [0, 0, 0, 0, 0, 0, 0];
    var fills = [
      'var(--n-viz-heat-0, rgba(29,29,31,0.06))',
      'var(--n-viz-heat-1, rgba(0,113,227,0.22))',
      'var(--n-viz-heat-2, rgba(0,113,227,0.52))',
      'var(--n-viz-heat-3, rgba(0,113,227,0.90))',
    ];
    var cells = arr.map(function (it, idx) {
      var cnt = typeof it === 'number' ? it : (it && Number(it.count) || 0);
      var lv = cnt <= 0 ? 0 : cnt <= 2 ? 1 : cnt <= 6 ? 2 : 3;
      var lbl = (it && it.label) ? String(it.label).slice(0, 2) : (idx === 6 ? '今日' : ('D' + (idx + 1)));
      var x = 6 + idx * 42;
      return (
        '<rect x="' + x + '" y="6" width="32" height="32" rx="9" fill="' + fills[lv] + '" stroke="' + (idx === 6 ? 'var(--n-accent, #0071e3)' : 'none') + '" stroke-width="1.4"/>' +
        '<text x="' + (x + 16) + '" y="52" text-anchor="middle" font-size="9.5" fill="var(--n-ink-3)">' + esc(lbl) + '</text>'
      );
    }).join('');
    return '<svg class="sqx-viz-svg sqx-viz-svg--fluid" viewBox="0 0 296 64" width="100%" role="img" aria-label="近七日学习热力">' + cells + '</svg>';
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

  function safeDestroyHandle(handle) {
    if (!handle) return;
    try {
      if (typeof handle === 'function') handle();
      else if (typeof handle.destroy === 'function') handle.destroy();
    } catch (_) {}
  }

  /* 方案 A+ · 精工暖金穿弦双态五栏图标（非激活：清细描边 + 暖金穿弦 / 激活：液态蓝底透填 + 加粗主轮廓 + 暖金高光） */
  function renderTabIcon(key) {
    if (key === 'hub') {
      /* 学习 · 书卷飞弦 */
      return (
        '<svg class="sqx-tab-ico sqx-tab-ico-outline" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path stroke-width="1.6" d="M12 6.6 C10.0 5.3 7.3 4.8 4.5 5.2 A1.4 1.4 0 0 0 3.2 6.6 V17.1 A1.3 1.3 0 0 0 4.6 18.4 C7.3 18.1 10.0 18.6 12 19.8 V6.6 Z"/>' +
          '<path stroke-width="1.6" d="M12 6.6 C14.0 5.3 16.7 4.8 19.5 5.2 A1.4 1.4 0 0 1 20.8 6.6 V17.1 A1.3 1.3 0 0 1 19.4 18.4 C16.7 18.1 14.0 18.6 12 19.8"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.55" d="M13.6 14.2 Q15.4 10.1 18.5 7.6"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.25" opacity="0.88" d="M13.8 16.3 Q16.0 13.0 18.7 10.8"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.05" opacity="0.66" d="M14.6 17.4 Q16.6 15.6 18.6 14.2"/>' +
        '</svg>' +
        '<svg class="sqx-tab-ico sqx-tab-ico-solid" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 6.6 C10.0 5.3 7.3 4.8 4.5 5.2 A1.4 1.4 0 0 0 3.2 6.6 V17.1 A1.3 1.3 0 0 0 4.6 18.4 C7.3 18.1 10.0 18.6 12 19.8 Z" fill="currentColor" fill-opacity="0.15" stroke="none"/>' +
          '<path stroke-width="1.85" d="M12 6.6 C10.0 5.3 7.3 4.8 4.5 5.2 A1.4 1.4 0 0 0 3.2 6.6 V17.1 A1.3 1.3 0 0 0 4.6 18.4 C7.3 18.1 10.0 18.6 12 19.8 V6.6 Z"/>' +
          '<path stroke-width="1.85" d="M12 6.6 C14.0 5.3 16.7 4.8 19.5 5.2 A1.4 1.4 0 0 1 20.8 6.6 V17.1 A1.3 1.3 0 0 1 19.4 18.4 C16.7 18.1 14.0 18.6 12 19.8"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.65" d="M13.6 14.2 Q15.4 10.1 18.5 7.6"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.3" opacity="0.92" d="M13.8 16.3 Q16.0 13.0 18.7 10.8"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.08" opacity="0.72" d="M14.6 17.4 Q16.6 15.6 18.6 14.2"/>' +
        '</svg>'
      );
    }
    if (key === 'community') {
      /* 社区 · 弦音共鸣腔 */
      return (
        '<svg class="sqx-tab-ico sqx-tab-ico-outline" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path stroke-width="1.6" d="M12 4.1 C7.2 4.1 3.5 7.3 3.5 11.2 C3.5 13.0 4.3 14.6 5.6 15.8 L4.5 19.6 L8.6 18.0 C9.7 18.3 10.8 18.5 12 18.5 C16.8 18.5 20.5 15.3 20.5 11.2 C20.5 7.3 16.8 4.1 12 4.1 Z"/>' +
          '<path stroke-width="1.6" d="M7.6 7.5 Q10.0 11.2 11.4 15.2"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.55" d="M15.4 7.4 Q11.8 11.0 9.6 15.2"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.18" opacity="0.84" d="M17.2 9.6 Q14.0 12.4 12.4 15.2"/>' +
        '</svg>' +
        '<svg class="sqx-tab-ico sqx-tab-ico-solid" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M12 4.1 C7.2 4.1 3.5 7.3 3.5 11.2 C3.5 13.0 4.3 14.6 5.6 15.8 L4.5 19.6 L8.6 18.0 C9.7 18.3 10.8 18.5 12 18.5 C16.8 18.5 20.5 15.3 20.5 11.2 C20.5 7.3 16.8 4.1 12 4.1 Z" fill="currentColor" fill-opacity="0.14" stroke="none"/>' +
          '<path stroke-width="1.85" d="M12 4.1 C7.2 4.1 3.5 7.3 3.5 11.2 C3.5 13.0 4.3 14.6 5.6 15.8 L4.5 19.6 L8.6 18.0 C9.7 18.3 10.8 18.5 12 18.5 C16.8 18.5 20.5 15.3 20.5 11.2 C20.5 7.3 16.8 4.1 12 4.1 Z"/>' +
          '<path stroke-width="1.78" d="M7.6 7.5 Q10.0 11.2 11.4 15.2"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.65" d="M15.4 7.4 Q11.8 11.0 9.6 15.2"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.22" opacity="0.90" d="M17.2 9.6 Q14.0 12.4 12.4 15.2"/>' +
        '</svg>'
      );
    }
    if (key === 'today') {
      /* 实验 · 拨弦实验棱腔 */
      return (
        '<svg class="sqx-tab-ico sqx-tab-ico-outline" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path stroke-width="1.6" d="M9.4 4.0h5.2M10.2 4.0v4.4L5.4 16.9A2.3 2.3 0 0 0 7.45 20.1h9.1A2.3 2.3 0 0 0 18.6 16.9L13.8 8.4V4.0"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.65" d="M7.8 15.3 C9.6 12.3 14.4 12.3 16.2 15.3"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.08" opacity="0.76" d="M7.6 17.4 C10.0 15.8 14.0 15.8 16.4 17.4"/>' +
          '<circle class="sqx-silk-fill" cx="12.0" cy="13.1" r="1.2" stroke="none"/>' +
        '</svg>' +
        '<svg class="sqx-tab-ico sqx-tab-ico-solid" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M10.2 4.0h3.6v4.4l4.8 8.5A2.3 2.3 0 0 1 16.55 20.1h-9.1A2.3 2.3 0 0 1 5.4 16.9l4.8-8.5Z" fill="currentColor" fill-opacity="0.13" stroke="none"/>' +
          '<path stroke-width="1.85" d="M9.4 4.0h5.2M10.2 4.0v4.4L5.4 16.9A2.3 2.3 0 0 0 7.45 20.1h9.1A2.3 2.3 0 0 0 18.6 16.9L13.8 8.4V4.0"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.75" d="M7.8 15.3 C9.6 12.3 14.4 12.3 16.2 15.3"/>' +
          '<path class="sqx-silk-stroke" stroke-width="1.12" opacity="0.84" d="M7.6 17.4 C10.0 15.8 14.0 15.8 16.4 17.4"/>' +
          '<circle class="sqx-silk-fill" cx="12.0" cy="13.1" r="1.3" stroke="none"/>' +
        '</svg>'
      );
    }
    if (key === 'lab') {
      /* 图鉴 · 三七经纬图框 */
      return (
        '<svg class="sqx-tab-ico sqx-tab-ico-outline" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<defs><clipPath id="sqx-m-lab-clip-idle"><rect x="4.1" y="4.1" width="15.8" height="15.8" rx="4.0"/></clipPath></defs>' +
          '<g clip-path="url(#sqx-m-lab-clip-idle)">' +
            '<path stroke-width="1.78" d="M4.6 3.2 Q8.8 11.4 10.6 21.0"/>' +
            '<path stroke-width="1.56" d="M8.6 2.6 Q12.0 11.2 13.8 21.0"/>' +
            '<path class="sqx-silk-stroke" stroke-width="1.36" d="M18.8 3.0 Q12.8 11.0 10.6 21.0"/>' +
            '<path class="sqx-silk-stroke" stroke-width="1.14" opacity="0.88" d="M21.0 6.8 Q15.4 12.8 13.6 21.0"/>' +
            '<path class="sqx-silk-stroke" stroke-width="0.98" opacity="0.66" d="M21.6 11.2 Q17.6 15.2 16.2 21.0"/>' +
          '</g>' +
          '<rect stroke-width="1.6" x="3.5" y="3.5" width="17.0" height="17.0" rx="4.7"/>' +
        '</svg>' +
        '<svg class="sqx-tab-ico sqx-tab-ico-solid" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<defs><clipPath id="sqx-m-lab-clip-act"><rect x="4.1" y="4.1" width="15.8" height="15.8" rx="4.0"/></clipPath></defs>' +
          '<rect x="3.5" y="3.5" width="17.0" height="17.0" rx="4.7" fill="currentColor" fill-opacity="0.14" stroke="none"/>' +
          '<g clip-path="url(#sqx-m-lab-clip-act)">' +
            '<path stroke-width="1.85" d="M4.6 3.2 Q8.8 11.4 10.6 21.0"/>' +
            '<path stroke-width="1.62" d="M8.6 2.6 Q12.0 11.2 13.8 21.0"/>' +
            '<path class="sqx-silk-stroke" stroke-width="1.42" d="M18.8 3.0 Q12.8 11.0 10.6 21.0"/>' +
            '<path class="sqx-silk-stroke" stroke-width="1.18" opacity="0.92" d="M21.0 6.8 Q15.4 12.8 13.6 21.0"/>' +
            '<path class="sqx-silk-stroke" stroke-width="1.0" opacity="0.72" d="M21.6 11.2 Q17.6 15.2 16.2 21.0"/>' +
          '</g>' +
          '<rect stroke-width="1.8" x="3.5" y="3.5" width="17.0" height="17.0" rx="4.7"/>' +
        '</svg>'
      );
    }
    /* 我的 · 拨弦行者（彻底消除黑金叠压） */
    return (
      '<svg class="sqx-tab-ico sqx-tab-ico-outline" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle stroke-width="1.65" cx="12" cy="7.4" r="3.1"/>' +
        '<path stroke-width="1.7" d="M4.8 19.6 C5.8 15.2 8.8 13.4 13.8 14.3"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.6" d="M19.2 19.6 C18.1 15.3 15.2 13.5 10.5 14.4"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.05" opacity="0.74" d="M18.3 20.5 C16.6 17.6 14.4 16.5 11.4 16.9"/>' +
      '</svg>' +
      '<svg class="sqx-tab-ico sqx-tab-ico-solid" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="7.4" r="3.25" fill="currentColor" stroke="none"/>' +
        '<path stroke-width="1.9" d="M4.8 19.6 C5.8 15.2 8.8 13.4 13.8 14.3"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.7" d="M19.2 19.6 C18.1 15.3 15.2 13.5 10.5 14.4"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.1" opacity="0.82" d="M18.3 20.5 C16.6 17.6 14.4 16.5 11.4 16.9"/>' +
      '</svg>'
    );
  }

  /* ==================== 3. Spotlight 四库快搜（275 题 + 322 卡 + 154 模型 + 49 故事） ==================== */
  function normalizeSearchText(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[-_./]+/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function mapDomainLabel(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    return DOMAIN_LABELS[s.toLowerCase()] || cleanPlainText(s);
  }

  function compactSnippet(raw, maxLen) {
    var s = cleanPlainText(raw);
    var limit = maxLen || 46;
    if (!s || s.length <= limit) return s;
    return s.slice(0, limit).replace(/[，,；;：:\s]+$/, '') + '…';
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

  function searchSpotlightGrouped(query) {
    var qNorm = normalizeSearchText(query);
    if (!qNorm) return { groups: [], flat: [] };
    var tokens = qNorm.split(' ').filter(Boolean);
    if (tokens.length === 0) return { groups: [], flat: [] };

    var quizzes = getQuizQuestionsSafe();
    var cards = getStudyCardsSafe();
    var models = getModelsSafe();
    var benchmarks = getBenchmarksSafe();
    var stories = getStoriesSafe();
    var posts = getCommunityPostsSafe();

    var benchMap = Object.create(null);
    for (var bIdx = 0; bIdx < benchmarks.length; bIdx++) {
      var bm0 = benchmarks[bIdx];
      if (bm0 && bm0.key && !benchMap[bm0.key]) {
        benchMap[bm0.key] = bm0;
      }
    }

    var quizHits = [];
    var cardHits = [];
    var modelHits = [];
    var storyHits = [];
    var postHits = [];
    var seenModelKeys = Object.create(null);

    /* 1. 275 选择题 */
    for (var i = 0; i < quizzes.length; i++) {
      var q = quizzes[i];
      if (!q || !q.id) continue;
      var qStem = cleanPlainText(q.question || q.stem || q.prompt || q.q || q.title || '');
      var isJourney = q.source === 'journey' || /^journey:/i.test(String(q.id));
      var qTitle = isJourney
        ? (compactSnippet(qStem, 38) || cleanPlainText(q.title || ''))
        : (cleanPlainText(q.title || q.shortTitle || '') || compactSnippet(qStem, 38));
      var qCat = cleanPlainText(q.badge || q.categoryLabel || q.domainLabel || '')
        || mapDomainLabel(q.category || q.domain || q.topic || q.tag)
        || '精选选择';
      var qOpts = Array.isArray(q.choices) ? q.choices : (Array.isArray(q.options) ? q.options : (Array.isArray(q.opts) ? q.opts : []));
      var qSec = [
        q.id, q.title || '', qCat, qStem,
        qOpts.map(function (o) { return (o && typeof o === 'object') ? (o.text || o.label || '') : o; }).join(' '),
        q.explanation || q.why || '',
        Array.isArray(q.tags) ? q.tags.join(' ') : '',
      ].join(' ');
      var sQ = scoreSpotlight(qNorm, tokens, qTitle + ' ' + cleanPlainText(q.title || ''), qSec);
      if (sQ > 0) {
        quizHits.push({
          score: sQ + 3,
          item: {
            type: 'quiz',
            id: String(q.id),
            title: qTitle,
            subtitle: [qCat, !isJourney && qStem && qStem !== qTitle ? compactSnippet(qStem, 34) : ''].filter(Boolean).join(' · '),
            meta: '选择题',
            hex: q.companyHex || q.accent || '#0071e3',
          },
        });
      }
    }

    /* 2. 322 知识卡片 */
    for (var j = 0; j < cards.length; j++) {
      var c = cards[j];
      if (!c || !c.id) continue;
      var cTitle = cleanPlainText(c.title || c.frontTitle || c.term || c.name || c.id);
      var cSub = cleanPlainText(c.subtitle || '');
      var cCat = cleanPlainText(c.badge || c.categoryLabel || c.domainLabel || '')
        || mapDomainLabel(c.category || c.domain || c.topic || c.tag)
        || '知识卡片';
      var cSummary = cleanPlainText(c.summary || c.oneLiner || c.front || c.coreInsight || c.insight || c.answerBody || c.prompt || '');
      var cSec = [
        c.id, cSub, cCat, cSummary,
        c.coreInsight || c.insight || c.answerBody || c.back || '',
        c.formula || '',
        Array.isArray(c.bullets) ? c.bullets.join(' ') : '',
        Array.isArray(c.tags) ? c.tags.join(' ') : '',
      ].join(' ');
      var sC = scoreSpotlight(qNorm, tokens, cTitle + (cSub ? ' ' + cSub : ''), cSec);
      if (sC > 0) {
        cardHits.push({
          score: sC + 2,
          item: {
            type: 'card',
            id: String(c.id),
            title: cTitle,
            subtitle: [cCat, cSub || compactSnippet(cSummary, 34)].filter(Boolean).join(' · '),
            meta: '知识卡',
            hex: c.companyHex || c.accent || '#0c6e54',
          },
        });
      }
    }

    /* 3. 154 模型档案（+ 312 榜单补充命中） */
    for (var mIdx = 0; mIdx < models.length; mIdx++) {
      var m = models[mIdx];
      if (!m || !m.key) continue;
      var mKey = String(m.key);
      seenModelKeys[mKey] = true;
      var mName = cleanPlainText(m.name || mKey);
      var mCo = cleanPlainText(m.company || '');
      var mAttn = cleanPlainText(m.attention || '');
      var mDec = cleanPlainText(m.decoderZh || m.decoder || '');
      var mTot = cleanPlainText(m.total || '');
      var mKv = cleanPlainText(m.kv || '');
      var mBm = benchMap[mKey] || null;
      var mSec = [
        mKey, mCo, mAttn, mDec, mTot, m.active || '', mKv,
        cleanPlainText(m.summary || ''),
        Array.isArray(m.concepts) ? m.concepts.join(' ') : '',
        m.isProprietary ? '闭源 api' : '开源 open weight',
      ].join(' ');
      var sM = scoreSpotlight(qNorm, tokens, mName + ' ' + mKey, mSec);
      if (sM > 0) {
        var mSubBits = [mCo];
        if (!m.isProprietary && mTot && mTot !== '未公开') mSubBits.push(mTot);
        else mSubBits.push(m.isProprietary ? '闭源' : '开源');
        if (mAttn && mAttn !== '未公开') mSubBits.push(compactSnippet(mAttn, 18));
        var mMeta = (mBm && mBm.eci != null)
          ? ('ECI ' + Number(mBm.eci).toFixed(1))
          : (mKv && mKv !== '未公开' ? mKv : '速查');
        modelHits.push({
          score: sM + 6 + (m.isProprietary ? 0 : 2),
          item: {
            type: 'model',
            id: mKey,
            title: mName,
            subtitle: mSubBits.filter(Boolean).join(' · '),
            meta: mMeta,
            hex: m.companyHex || '#139271',
          },
        });
      }
    }

    for (var bi = 0; bi < benchmarks.length; bi++) {
      var bm = benchmarks[bi];
      if (!bm || !bm.key || seenModelKeys[bm.key]) continue;
      var bmKey = String(bm.key);
      var bmName = cleanPlainText(bm.name || bmKey);
      var bmOrg = cleanPlainText(bm.org || '');
      var bmOpen = bm.openWeight != null ? Boolean(bm.openWeight) : Boolean(bm.open);
      var sB = scoreSpotlight(qNorm, tokens, bmName + ' ' + bmKey, bmOrg + ' ' + (bm.date || '') + (bmOpen ? ' 开源 open' : ' 闭源 api'));
      if (sB > 0) {
        modelHits.push({
          score: sB,
          item: {
            type: 'model',
            id: bmKey,
            title: bmName,
            subtitle: [bmOrg, bmOpen ? '开源' : '闭源', bm.date || ''].filter(Boolean).join(' · '),
            meta: bm.eci != null ? ('ECI ' + Number(bm.eci).toFixed(1)) : '榜单',
            hex: bm.orgHex || '#424245',
          },
        });
      }
    }

    /* 4. 49 章研发故事集 */
    for (var sIdx = 0; sIdx < stories.length; sIdx++) {
      var st = stories[sIdx];
      if (!st || !st.id) continue;
      var stId = String(st.id);
      var stTitle = cleanPlainText(st.title || stId);
      var stCoRaw = String(st.company || '').toLowerCase();
      var stMeta = STORY_COMPANY_META[stCoRaw] || { label: cleanPlainText(st.company || st.bookName || '研发故事'), hex: st.companyHex || '#d4881a' };
      var stTldr = cleanPlainText(st.tldr || '');
      var stSec = [
        stId,
        stMeta.label,
        stCoRaw,
        st.bookName || '',
        st.year ? String(st.year) : '',
        stTldr,
        Array.isArray(st.modelIds) ? st.modelIds.join(' ') : '',
      ].join(' ');
      var sS = scoreSpotlight(qNorm, tokens, stId + ' ' + stTitle, stSec);
      if (sS > 0) {
        storyHits.push({
          score: sS + 4,
          item: {
            type: 'story',
            id: stId,
            title: stId + ' ' + stTitle,
            subtitle: [stMeta.label, st.year ? String(st.year) : '', compactSnippet(stTldr, 28)].filter(Boolean).join(' · '),
            meta: '研发故事',
            hex: st.companyHex || stMeta.hex || '#d4881a',
          },
        });
      }
    }

    /* 5. 24+ 篇社区技术笔记 */
    for (var pIdx = 0; pIdx < posts.length; pIdx++) {
      var po = posts[pIdx];
      if (!po || !po.id) continue;
      var poId = String(po.id);
      var poTitle = cleanPlainText(po.title || po.coverHeadline || poId);
      var poCat = cleanPlainText(po.categoryLabel || po.category || '社区笔记');
      var poAuthor = (po.author && typeof po.author === 'object') ? cleanPlainText(po.author.name || '') : cleanPlainText(po.author || '');
      var poSub = cleanPlainText(po.coverSub || po.summary || po.body || '');
      var poSec = [
        poId, poCat, poAuthor, po.coverHeadline || '', poSub,
        Array.isArray(po.tags) ? po.tags.join(' ') : '',
        cleanPlainText(po.body || ''),
      ].join(' ');
      var sP = scoreSpotlight(qNorm, tokens, poTitle, poSec);
      if (sP > 0) {
        postHits.push({
          score: sP + 4,
          item: {
            type: 'post',
            id: poId,
            title: poTitle,
            subtitle: [poCat, poAuthor, compactSnippet(poSub, 26)].filter(Boolean).join(' · '),
            meta: '社区笔记',
            hex: '#d1453d',
          },
        });
      }
    }

    function dedupeSort(arr) {
      arr.sort(function (a, b) { return b.score - a.score; });
      var seen = Object.create(null);
      var out = [];
      for (var k = 0; k < arr.length; k++) {
        var it = arr[k].item;
        if (seen[it.id]) continue;
        seen[it.id] = true;
        out.push(arr[k]);
      }
      return out;
    }

    var qSorted = dedupeSort(quizHits);
    var cSorted = dedupeSort(cardHits);
    var mSorted = dedupeSort(modelHits);
    var sSorted = dedupeSort(storyHits);
    var pSorted = dedupeSort(postHits);

    var rawGroups = [
      { key: 'quiz',  label: '选择题',   hits: qSorted },
      { key: 'card',  label: '知识卡片', hits: cSorted },
      { key: 'model', label: '模型速查', hits: mSorted },
      { key: 'story', label: '研发故事', hits: sSorted },
      { key: 'post',  label: '社区笔记', hits: pSorted },
    ].filter(function (g) { return g.hits.length > 0; });

    /* 按各分组最高命中分排序，让最精准类别置顶 */
    rawGroups.sort(function (a, b) {
      return (b.hits[0] ? b.hits[0].score : 0) - (a.hits[0] ? a.hits[0].score : 0);
    });

    var perGroupCap = rawGroups.length === 1 ? 10 : (rawGroups.length === 2 ? 7 : 4);
    var groups = [];
    var flat = [];

    for (var g = 0; g < rawGroups.length; g++) {
      var grp = rawGroups[g];
      var slice = grp.hits.slice(0, perGroupCap).map(function (x) { return x.item; });
      var startIdx = flat.length;
      for (var s = 0; s < slice.length; s++) flat.push(slice[s]);
      groups.push({
        key: grp.key,
        label: grp.label,
        total: grp.hits.length,
        startIdx: startIdx,
        items: slice,
      });
    }

    return { groups: groups, flat: flat };
  }

  /* ==================== 4. 移动主壳挂载 ==================== */
  function mount(containerEl) {
    if (!containerEl) return null;
    if (typeof containerEl._sqxMobileDestroy === 'function') {
      try { containerEl._sqxMobileDestroy(); } catch (_) {}
    }

    var state = {
      activeTab: 'hub',
      activeExpSub: 'labs',
      mountedTabs: Object.create(null),
      handles: Object.create(null),
      expMounted: Object.create(null),
      expHandles: Object.create(null),
      expSubPanes: Object.create(null),
      expSubBtns: [],
      toastTimer: null,
      meRefreshRaf: null,
      tabPillHandle: null,
      searchOpen: false,
      cloudModalOpen: false,
      toolModalOpen: false,
      toolKind: '',
      toolReqId: 0,
      toolHandle: null,
      spotlightLazyTriggered: false,
      updaterState: getUpdaterStateSafe(),
      cloudState: getCloudStateSafe(),
      dismissedUpdateVersion: '',
      checkedUpToDateOnce: false,
    };

    containerEl.innerHTML =
      '<div class="sqx-m-shell">' +
        /* 52px iOS 18 光学毛玻璃顶栏（官方 26×26 圆角方章微标） */
        '<header class="sqx-m-header">' +
          '<div class="sqx-m-header-l">' +
            '<span class="sqx-m-brand-mark" data-brand-mark>' +
              '<img src="../icons/128x128.png" alt="三七弦" width="26" height="26" />' +
            '</span>' +
            '<h1 class="sqx-m-header-title">学习</h1>' +
          '</div>' +
          '<div class="sqx-m-header-r">' +
            '<button type="button" class="sqx-m-streak-btn font-num" data-header-action="me" aria-label="连续学习天数" hidden>' +
              '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<path d="M8.5 2.2c.2 1.8-.9 3-1.9 4-.8.8-1.6 1.9-1.6 3.5a3.5 3.5 0 0 0 7 0c0-2.1-1.3-3.7-2.6-4.9-.2 1-.9 1.6-1.5 1.8"/>' +
              '</svg>' +
              '<span data-streak-val></span>' +
            '</button>' +
            '<button type="button" class="sqx-m-search-btn" data-header-action="search" aria-label="快速搜索">' +
              '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<circle cx="9" cy="9" r="5.6"/>' +
                '<path d="m13.3 13.3 3.7 3.7"/>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</header>' +

        /* 应用内一键更新通知条（紧邻顶栏下方，默认 hidden，仅在有新版本或下载安装中显示） */
        '<div class="sqx-m-update-bar" data-update-bar hidden role="region" aria-label="应用更新提示">' +
          '<div class="sqx-m-update-l">' +
            '<span class="sqx-m-update-dot" data-update-dot aria-hidden="true"></span>' +
            '<span class="sqx-m-update-text" data-update-text>发现新版本</span>' +
          '</div>' +
          '<div class="sqx-m-update-r">' +
            '<button type="button" class="sqx-m-update-btn" data-update-action="apply">立即更新</button>' +
            '<button type="button" class="sqx-m-update-close" data-update-action="dismiss" aria-label="暂不更新">' +
              '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
                '<path d="m2.5 2.5 7 7M9.5 2.5l-7 7"/>' +
              '</svg>' +
            '</button>' +
          '</div>' +
        '</div>' +

        /* 五栏全品类主舞台 */
        '<main class="sqx-m-stage">' +
          '<section class="sqx-m-pane is-active" data-pane="hub" aria-label="学习"></section>' +
          '<section class="sqx-m-pane" data-pane="community" aria-label="社区"></section>' +
          '<section class="sqx-m-pane" data-pane="today" aria-label="实验"></section>' +
          '<section class="sqx-m-pane" data-pane="lab" aria-label="图鉴"></section>' +
          '<section class="sqx-m-pane" data-pane="me" aria-label="我的"></section>' +
        '</main>' +

        /* 58px True iOS 18 毛玻璃底部五栏导航（学习 / 社区 / 实验 / 图鉴 / 我的） */
        '<nav class="sqx-m-tabbar" role="tablist" aria-label="主导航">' +
          TABS.map(function (tab) {
            var isOn = tab.key === state.activeTab;
            var dotHtml = '';
            if (tab.key === 'lab') dotHtml = '<i class="sqx-m-tab-dot is-warn" data-lab-dot hidden></i>';
            else if (tab.key === 'me') dotHtml = '<i class="sqx-m-tab-dot" data-me-dot hidden></i>';
            return (
              '<button type="button" class="sqx-m-tab' + (isOn ? ' is-active' : '') + '" ' +
              'role="tab" aria-selected="' + (isOn ? 'true' : 'false') + '" data-tab="' + tab.key + '">' +
                '<span class="sqx-m-tab-icon">' +
                  renderTabIcon(tab.key) +
                  dotHtml +
                '</span>' +
                '<span class="sqx-m-tab-label">' + esc(tab.navLabel) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</nav>' +

        /* 顶部半透明 Spotlight 四库快搜浮层（275 选择题 + 322 卡片 + 154 模型 + 49 研发故事） */
        '<div class="sqx-m-spotlight" aria-hidden="true">' +
          '<div class="sqx-m-spotlight-backdrop" data-spotlight-close></div>' +
          '<div class="sqx-m-spotlight-sheet" role="dialog" aria-modal="true" aria-label="快搜题库、卡片、模型与研发故事">' +
            '<div class="sqx-m-spotlight-bar">' +
              '<div class="sqx-m-spotlight-input-wrap">' +
                '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<circle cx="9" cy="9" r="5.6"/>' +
                  '<path d="m13.3 13.3 3.7 3.7"/>' +
                '</svg>' +
                '<input type="search" class="sqx-m-spotlight-input sqx-m-spot-input" placeholder="搜真题、知识卡、模型、研发故事…" autocomplete="off" spellcheck="false" />' +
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

        /* Apple Sheet 云端账号认证弹层（登录 / 注册 / 重置密码） */
        '<div class="sqx-m-cloud-modal" data-cloud-modal aria-hidden="true">' +
          '<div class="sqx-m-cloud-backdrop" data-cloud-close></div>' +
          '<div class="sqx-m-cloud-sheet" role="dialog" aria-modal="true" aria-label="三七弦云端账号">' +
            '<div class="sqx-m-cloud-grabber" aria-hidden="true"></div>' +
            '<div class="sqx-m-cloud-head">' +
              '<div class="sqx-m-cloud-head-l">' +
                '<span class="sqx-m-cloud-logo" data-brand-mark>' +
                  '<img src="../icons/128x128.png" alt="三七弦" width="32" height="32" />' +
                '</span>' +
                '<div>' +
                  '<h3 class="sqx-m-cloud-title" data-cloud-title>登录三七弦云端</h3>' +
                  '<p class="sqx-m-cloud-sub" data-cloud-sub>手机、桌面与网页三端双向同步进度</p>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="sqx-m-cloud-close" data-cloud-close aria-label="关闭登录">' +
                '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
                  '<path d="m2.5 2.5 7 7M9.5 2.5l-7 7"/>' +
                '</svg>' +
              '</button>' +
            '</div>' +
            '<div class="sqx-m-auth-tabs" role="tablist" aria-label="账号模式" data-cloud-tabs>' +
              '<button type="button" class="sqx-m-auth-tab is-active" role="tab" aria-selected="true" data-cloud-mode="login">登录</button>' +
              '<button type="button" class="sqx-m-auth-tab" role="tab" aria-selected="false" data-cloud-mode="register">注册新账号</button>' +
            '</div>' +
            '<form class="sqx-m-cloud-form" data-cloud-form novalidate>' +
              '<div class="sqx-m-cloud-field">' +
                '<label for="sqx-m-cloud-email">邮箱</label>' +
                '<input id="sqx-m-cloud-email" type="email" class="sqx-m-cloud-input" data-cloud-email placeholder="name@example.com" autocomplete="email" inputmode="email" required />' +
              '</div>' +
              '<div class="sqx-m-cloud-field" data-cloud-field-nick hidden>' +
                '<label for="sqx-m-cloud-nick">昵称（选填）</label>' +
                '<input id="sqx-m-cloud-nick" type="text" maxlength="24" class="sqx-m-cloud-input" data-cloud-nick placeholder="如：碎片精研学员" autocomplete="nickname" />' +
              '</div>' +
              '<div class="sqx-m-cloud-field" data-cloud-field-code hidden>' +
                '<label for="sqx-m-cloud-code" data-cloud-code-label>邮箱验证码（按需填写）</label>' +
                '<div class="sqx-m-code-row">' +
                  '<input id="sqx-m-cloud-code" type="text" inputmode="numeric" maxlength="6" class="sqx-m-cloud-input" data-cloud-code placeholder="6 位验证码" autocomplete="one-time-code" />' +
                  '<button type="button" class="sqx-m-code-btn" data-cloud-send-code>发送验证码</button>' +
                '</div>' +
              '</div>' +
              '<div class="sqx-m-cloud-field">' +
                '<div class="sqx-m-cloud-field-head">' +
                  '<label for="sqx-m-cloud-password" data-cloud-pwd-label>密码</label>' +
                  '<button type="button" class="sqx-m-auth-link" data-cloud-mode="reset" data-cloud-forgot>忘记密码？</button>' +
                '</div>' +
                '<input id="sqx-m-cloud-password" type="password" class="sqx-m-cloud-input" data-cloud-password placeholder="输入三七弦账号密码" autocomplete="current-password" required />' +
              '</div>' +
              '<div class="sqx-m-cloud-ok" data-cloud-ok hidden role="status"></div>' +
              '<div class="sqx-m-cloud-err" data-cloud-err hidden role="alert"></div>' +
              '<button type="submit" class="sqx-m-cloud-submit" data-cloud-submit>登录并同步</button>' +
            '</form>' +
            '<div class="sqx-m-cloud-foot" data-cloud-foot>' +
              '<button type="button" class="sqx-m-auth-link" data-cloud-mode="register" data-cloud-foot-switch>还没有账号？立即客户端内注册 →</button>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* Tab 5 全高工具抽屉（成就勋章殿堂 / 五维定制周课表） */
        '<div class="sqx-m-tool-modal" data-tool-modal aria-hidden="true">' +
          '<div class="sqx-m-tool-backdrop" data-tool-close></div>' +
          '<div class="sqx-m-tool-sheet" role="dialog" aria-modal="true" aria-label="学习成就与定制课表">' +
            '<div class="sqx-m-tool-head">' +
              '<h3 class="sqx-m-tool-title" data-tool-title>成就勋章与段位榜</h3>' +
              '<button type="button" class="sqx-m-cloud-close" data-tool-close aria-label="关闭抽屉">' +
                '<svg viewBox="0 0 12 12" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
                  '<path d="m2.5 2.5 7 7M9.5 2.5l-7 7"/>' +
                '</svg>' +
              '</button>' +
            '</div>' +
            '<div class="sqx-m-tool-body" data-tool-body></div>' +
          '</div>' +
        '</div>' +

        /* 微提示气泡 */
        '<div class="sqx-m-toast" role="status" aria-live="polite"></div>' +
      '</div>';

    var shellEl = containerEl.querySelector('.sqx-m-shell');
    var titleEl = shellEl.querySelector('.sqx-m-header-title');
    var streakBtnEl = shellEl.querySelector('[data-header-action="me"]');
    var streakValEl = shellEl.querySelector('[data-streak-val]');
    var labDotEl = shellEl.querySelector('[data-lab-dot]');
    var meDotEl = shellEl.querySelector('[data-me-dot]');
    var updateBarEl = shellEl.querySelector('[data-update-bar]');
    var updateDotEl = shellEl.querySelector('[data-update-dot]');
    var updateTextEl = shellEl.querySelector('[data-update-text]');
    var updateApplyBtn = shellEl.querySelector('[data-update-action="apply"]');
    var updateDismissBtn = shellEl.querySelector('[data-update-action="dismiss"]');
    var tabbarEl = shellEl.querySelector('.sqx-m-tabbar');
    var tabBtns = Array.prototype.slice.call(shellEl.querySelectorAll('.sqx-m-tab'));
    var panes = {
      hub: shellEl.querySelector('[data-pane="hub"]'),
      community: shellEl.querySelector('[data-pane="community"]'),
      today: shellEl.querySelector('[data-pane="today"]'),
      lab: shellEl.querySelector('[data-pane="lab"]'),
      me: shellEl.querySelector('[data-pane="me"]'),
    };
    var spotlightEl = shellEl.querySelector('.sqx-m-spotlight');
    var spotlightInput = shellEl.querySelector('.sqx-m-spotlight-input');
    var spotlightClear = shellEl.querySelector('.sqx-m-spotlight-clear');
    var spotlightBody = shellEl.querySelector('.sqx-m-spotlight-body');
    var cloudModalEl = shellEl.querySelector('[data-cloud-modal]');
    var cloudFormEl = shellEl.querySelector('[data-cloud-form]');
    var cloudTitleEl = shellEl.querySelector('[data-cloud-title]');
    var cloudSubEl = shellEl.querySelector('[data-cloud-sub]');
    var cloudTabsEl = shellEl.querySelector('[data-cloud-tabs]');
    var cloudEmailEl = shellEl.querySelector('[data-cloud-email]');
    var cloudNickFieldEl = shellEl.querySelector('[data-cloud-field-nick]');
    var cloudNickEl = shellEl.querySelector('[data-cloud-nick]');
    var cloudCodeFieldEl = shellEl.querySelector('[data-cloud-field-code]');
    var cloudCodeLabelEl = shellEl.querySelector('[data-cloud-code-label]');
    var cloudCodeEl = shellEl.querySelector('[data-cloud-code]');
    var cloudSendCodeBtn = shellEl.querySelector('[data-cloud-send-code]');
    var cloudPwdLabelEl = shellEl.querySelector('[data-cloud-pwd-label]');
    var cloudPassEl = shellEl.querySelector('[data-cloud-password]');
    var cloudForgotEl = shellEl.querySelector('[data-cloud-forgot]');
    var cloudFootSwitchEl = shellEl.querySelector('[data-cloud-foot-switch]');
    var cloudOkEl = shellEl.querySelector('[data-cloud-ok]');
    var cloudErrEl = shellEl.querySelector('[data-cloud-err]');
    var cloudSubmitEl = shellEl.querySelector('[data-cloud-submit]');
    var cloudAuthMode = 'login';
    var cloudReqGen = 0;
    var cloudCodeTimer = null;
    var toolModalEl = shellEl.querySelector('[data-tool-modal]');
    var toolTitleEl = shellEl.querySelector('[data-tool-title]');
    var toolBodyEl = shellEl.querySelector('[data-tool-body]');
    var toastEl = shellEl.querySelector('.sqx-m-toast');

    wireBrandFallback(shellEl);

    /* 原生 iOS 底部五栏导航：彻底弃用笨重滑动底框胶囊，改以 SF Symbols 实心/描边双态与纯正系统蓝清晰区分当前位置 */
    state.tabPillHandle = null;

    function showToast(msg) {
      if (!toastEl || !msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      if (state.toastTimer) clearTimeout(state.toastTimer);
      state.toastTimer = setTimeout(function () {
        toastEl.classList.remove('is-visible');
      }, 2200);
    }

    function syncHeaderAndBadges() {
      var cp = getProgressSafe();
      var qp = getQuizProgressSafe();
      var daily = getDailyGoalsSafe();
      var cloud = state.cloudState || getCloudStateSafe();
      var cloudStreak = (cloud && cloud.loggedIn && cloud.user) ? (Number(cloud.user.streak) || 0) : 0;
      var streak = Math.max(Number(daily.streakDays) || 0, cp.streakDays || 0, qp.streakDays || 0, cloudStreak);
      if (streakBtnEl) {
        var showStreak = streak > 0;
        streakBtnEl.hidden = !showStreak;
        streakBtnEl.style.display = showStreak ? '' : 'none';
      }
      if (streakValEl && streak > 0) streakValEl.textContent = streak + ' 天';
      if (labDotEl) labDotEl.hidden = (qp.wrongIds.length === 0 && cp.reviewIds.length === 0);
      if (meDotEl) {
        var uStatus = state.updaterState && state.updaterState.status;
        meDotEl.hidden = uStatus !== 'available';
      }
    }

    function scheduleReactiveRefresh() {
      syncHeaderAndBadges();
      if (state.meRefreshRaf) return;
      state.meRefreshRaf = requestAnimationFrame(function () {
        state.meRefreshRaf = null;
        if (state.activeTab === 'me' && state.mountedTabs.me) {
          renderMePane();
        } else if (state.activeTab === 'hub' && state.handles.hub && typeof state.handles.hub.refresh === 'function') {
          try { state.handles.hub.refresh(); } catch (_) {}
        }
      });
    }

    function handleProgressChange() {
      scheduleReactiveRefresh();
    }

    function handleDeskQueueChange() {
      scheduleReactiveRefresh();
    }

    /* ==================== 5. 应用内一键更新通知条与状态同步 ==================== */
    function renderUpdateUi(rawState) {
      var u = getUpdaterStateSafe(rawState);
      state.updaterState = u;
      syncHeaderAndBadges();

      var isAvailable = u.status === 'available';
      var isBusy = u.status === 'downloading' || u.status === 'installing';
      var dismissed = Boolean(isAvailable && u.latestVersion && state.dismissedUpdateVersion === u.latestVersion);
      var shouldShowBar = (isAvailable && !dismissed) || isBusy;

      if (updateBarEl) {
        updateBarEl.hidden = !shouldShowBar;
        updateBarEl.classList.toggle('is-busy', isBusy);
      }

      if (shouldShowBar && updateTextEl && updateApplyBtn) {
        if (isBusy) {
          var busyText = u.statusNote
            || (u.status === 'installing' ? '正在安装更新…' : (u.progress != null ? ('正在下载更新 ' + u.progress + '%…') : '正在准备更新…'));
          updateTextEl.textContent = busyText;
          updateApplyBtn.textContent = '更新中…';
          updateApplyBtn.disabled = true;
          if (updateDotEl) updateDotEl.classList.add('is-pulse');
          if (updateDismissBtn) updateDismissBtn.hidden = true;
        } else {
          var latestLbl = formatVersionLabel(u.latestVersion || u.currentVersion);
          updateTextEl.textContent = '发现新版本 ' + latestLbl;
          updateApplyBtn.textContent = '立即更新';
          updateApplyBtn.disabled = false;
          if (updateDotEl) updateDotEl.classList.remove('is-pulse');
          if (updateDismissBtn) updateDismissBtn.hidden = false;
        }
      }

      if (state.mountedTabs.me && state.activeTab === 'me') {
        syncUpdateRowInMe();
      }
    }

    function triggerApplyUpdate() {
      haptic('pluck');
      if (root.SQX_UPDATER && typeof root.SQX_UPDATER.applyUpdate === 'function') {
        try {
          var res = root.SQX_UPDATER.applyUpdate();
          if (res && typeof res.catch === 'function') {
            res.catch(function (err) {
              var offline = typeof navigator !== 'undefined' && navigator.onLine === false;
              showToast(offline ? '当前离线，稍后再试' : ((err && err.message) || '更新未能启动，请稍后重试'));
            });
          }
        } catch (_) {
          showToast('更新未能启动，请稍后重试');
        }
      } else {
        showToast('当前环境暂未接入自动更新器');
      }
    }

    function triggerManualUpdateCheck() {
      haptic('tick');
      var offlineNow = typeof navigator !== 'undefined' && navigator.onLine === false;
      if (offlineNow) {
        showToast('当前离线，稍后再试');
        return;
      }

      if (root.SQX_UPDATER && typeof root.SQX_UPDATER.checkForUpdates === 'function') {
        state.updaterState = Object.assign({}, state.updaterState, { status: 'checking' });
        syncUpdateRowInMe();
        Promise.resolve(root.SQX_UPDATER.checkForUpdates({ silent: false })).then(function (result) {
          var latest = getUpdaterStateSafe(result && typeof result === 'object' ? result : undefined);
          if (latest.status === 'available') {
            state.dismissedUpdateVersion = '';
            state.checkedUpToDateOnce = false;
            renderUpdateUi(latest);
            showToast('发现新版本 ' + formatVersionLabel(latest.latestVersion));
          } else if (latest.status === 'downloading' || latest.status === 'installing') {
            renderUpdateUi(latest);
          } else if (latest.status === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
            renderUpdateUi(latest);
            showToast('当前离线，稍后再试');
          } else if (latest.status === 'error') {
            renderUpdateUi(latest);
            showToast(latest.statusNote || '当前离线，稍后再试');
          } else {
            state.checkedUpToDateOnce = true;
            renderUpdateUi(latest);
            showToast('当前已是最新版本 ' + formatVersionLabel(latest.currentVersion));
          }
        }).catch(function () {
          var isOff = typeof navigator !== 'undefined' && navigator.onLine === false;
          renderUpdateUi(Object.assign({}, state.updaterState, { status: isOff ? 'offline' : 'error' }));
          showToast(isOff ? '当前离线，稍后再试' : '检查更新失败，稍后再试');
        });
      } else {
        state.checkedUpToDateOnce = true;
        syncUpdateRowInMe();
        showToast('当前已是最新版本 ' + formatVersionLabel(state.updaterState.currentVersion));
      }
    }

    /* ==================== 5.5 云端账号认证弹层与同步（登录 / 注册 / 重置） ==================== */
    function setCloudAuthMode(nextMode) {
      cloudAuthMode = (nextMode === 'register' || nextMode === 'reset') ? nextMode : 'login';
      if (cloudErrEl) { cloudErrEl.hidden = true; cloudErrEl.textContent = ''; }
      if (cloudOkEl) { cloudOkEl.hidden = true; cloudOkEl.textContent = ''; }
      if (cloudModalEl) {
        cloudModalEl.querySelectorAll('.sqx-m-auth-tab').forEach(function (tab) {
          var isAct = tab.getAttribute('data-cloud-mode') === cloudAuthMode;
          tab.classList.toggle('is-active', isAct);
          tab.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
      }
      if (cloudAuthMode === 'register') {
        if (cloudTabsEl) cloudTabsEl.hidden = false;
        if (cloudTitleEl) cloudTitleEl.textContent = '注册三七弦云端账号';
        if (cloudSubEl) cloudSubEl.textContent = '创建后手机、桌面与网页端学习进度实时互通';
        if (cloudNickFieldEl) cloudNickFieldEl.hidden = false;
        if (cloudCodeFieldEl) cloudCodeFieldEl.hidden = false;
        if (cloudCodeLabelEl) cloudCodeLabelEl.textContent = '邮箱验证码（服务端启用校验时填写）';
        if (cloudPwdLabelEl) cloudPwdLabelEl.textContent = '设置密码（至少 8 位）';
        if (cloudPassEl) { cloudPassEl.placeholder = '输入至少 8 位密码'; cloudPassEl.setAttribute('autocomplete', 'new-password'); }
        if (cloudForgotEl) cloudForgotEl.hidden = true;
        if (cloudSubmitEl) { cloudSubmitEl.disabled = false; cloudSubmitEl.textContent = '注册并同步'; }
        if (cloudFootSwitchEl) { cloudFootSwitchEl.setAttribute('data-cloud-mode', 'login'); cloudFootSwitchEl.textContent = '已有三七弦账号？返回直接登录'; }
      } else if (cloudAuthMode === 'reset') {
        if (cloudTabsEl) cloudTabsEl.hidden = true;
        if (cloudTitleEl) cloudTitleEl.textContent = '重置账号密码';
        if (cloudSubEl) cloudSubEl.textContent = '发送 6 位邮箱验证码后即可设置新密码';
        if (cloudNickFieldEl) cloudNickFieldEl.hidden = true;
        if (cloudCodeFieldEl) cloudCodeFieldEl.hidden = false;
        if (cloudCodeLabelEl) cloudCodeLabelEl.textContent = '6 位邮箱验证码';
        if (cloudPwdLabelEl) cloudPwdLabelEl.textContent = '新密码（至少 8 位）';
        if (cloudPassEl) { cloudPassEl.placeholder = '输入新的 8 位以上密码'; cloudPassEl.setAttribute('autocomplete', 'new-password'); }
        if (cloudForgotEl) cloudForgotEl.hidden = true;
        if (cloudSubmitEl) { cloudSubmitEl.disabled = false; cloudSubmitEl.textContent = '确认重置密码'; }
        if (cloudFootSwitchEl) { cloudFootSwitchEl.setAttribute('data-cloud-mode', 'login'); cloudFootSwitchEl.textContent = '← 返回账号登录'; }
      } else {
        if (cloudTabsEl) cloudTabsEl.hidden = false;
        if (cloudTitleEl) cloudTitleEl.textContent = '登录三七弦云端';
        if (cloudSubEl) cloudSubEl.textContent = '手机、桌面与网页三端双向同步进度';
        if (cloudNickFieldEl) cloudNickFieldEl.hidden = true;
        if (cloudCodeFieldEl) cloudCodeFieldEl.hidden = true;
        if (cloudPwdLabelEl) cloudPwdLabelEl.textContent = '密码';
        if (cloudPassEl) { cloudPassEl.placeholder = '输入三七弦账号密码'; cloudPassEl.setAttribute('autocomplete', 'current-password'); }
        if (cloudForgotEl) cloudForgotEl.hidden = false;
        if (cloudSubmitEl) { cloudSubmitEl.disabled = false; cloudSubmitEl.textContent = '登录并同步'; }
        if (cloudFootSwitchEl) { cloudFootSwitchEl.setAttribute('data-cloud-mode', 'register'); cloudFootSwitchEl.textContent = '还没有账号？立即客户端内注册 →'; }
      }
    }

    function openCloudModal(initialMode) {
      if (state.cloudModalOpen) return;
      state.cloudModalOpen = true;
      haptic('tick');
      setCloudAuthMode(initialMode === 'register' || initialMode === 'reset' ? initialMode : 'login');
      shellEl.classList.add('is-modal-open');
      if (cloudModalEl) {
        cloudModalEl.classList.add('is-open');
        cloudModalEl.setAttribute('aria-hidden', 'false');
      }
      setTimeout(function () {
        if (shellEl) shellEl.scrollTop = 0;
        if (state.cloudModalOpen && cloudEmailEl) {
          try { cloudEmailEl.focus({ preventScroll: true }); } catch (_) { cloudEmailEl.focus(); }
        }
      }, 290);
    }

    function closeCloudModal() {
      cloudReqGen += 1;
      if (cloudCodeTimer) {
        clearInterval(cloudCodeTimer);
        cloudCodeTimer = null;
      }
      if (!state.cloudModalOpen) return;
      state.cloudModalOpen = false;
      shellEl.classList.remove('is-modal-open');
      if (cloudModalEl) {
        cloudModalEl.classList.remove('is-open');
        cloudModalEl.setAttribute('aria-hidden', 'true');
      }
      if (cloudEmailEl) cloudEmailEl.blur();
      if (cloudPassEl) cloudPassEl.blur();
    }

    function handleCloudSendCode() {
      var email = cloudEmailEl ? String(cloudEmailEl.value || '').trim() : '';
      if (!email || email.indexOf('@') === -1) {
        if (cloudErrEl) {
          cloudErrEl.textContent = '请先输入合法的邮箱地址再获取验证码';
          cloudErrEl.hidden = false;
        }
        return;
      }
      if (!root.SQX_CLOUD || typeof root.SQX_CLOUD.sendCode !== 'function') {
        if (cloudErrEl) {
          cloudErrEl.textContent = '当前离线环境暂不支持发送验证码';
          cloudErrEl.hidden = false;
        }
        return;
      }
      if (cloudErrEl) cloudErrEl.hidden = true;
      if (cloudOkEl) cloudOkEl.hidden = true;
      if (cloudSendCodeBtn) {
        cloudSendCodeBtn.disabled = true;
        cloudSendCodeBtn.textContent = '发送中…';
      }
      var myGen = ++cloudReqGen;
      Promise.resolve(root.SQX_CLOUD.sendCode(email, cloudAuthMode === 'reset' ? 'reset' : 'register')).then(function (res) {
        if (myGen !== cloudReqGen || !state.cloudModalOpen) return;
        if (res && res.ok) {
          haptic('commitOk');
          if (cloudOkEl) {
            cloudOkEl.textContent = res.message || '验证码已发送至邮箱，请查收';
            cloudOkEl.hidden = false;
          }
          var left = 60;
          if (cloudSendCodeBtn) cloudSendCodeBtn.textContent = left + 's';
          if (cloudCodeTimer) clearInterval(cloudCodeTimer);
          cloudCodeTimer = setInterval(function () {
            left -= 1;
            if (left <= 0 || !state.cloudModalOpen) {
              clearInterval(cloudCodeTimer);
              cloudCodeTimer = null;
              if (cloudSendCodeBtn) {
                cloudSendCodeBtn.disabled = false;
                cloudSendCodeBtn.textContent = '发送验证码';
              }
            } else if (cloudSendCodeBtn) {
              cloudSendCodeBtn.textContent = left + 's';
            }
          }, 1000);
        } else {
          if (cloudSendCodeBtn) {
            cloudSendCodeBtn.disabled = false;
            cloudSendCodeBtn.textContent = '发送验证码';
          }
          if (cloudErrEl) {
            cloudErrEl.textContent = (res && res.error) || '验证码发送失败，请稍后重试';
            cloudErrEl.hidden = false;
          }
        }
      });
    }

    function handleCloudLoginSubmit(e) {
      e.preventDefault();
      var email = cloudEmailEl ? String(cloudEmailEl.value || '').trim() : '';
      var password = cloudPassEl ? String(cloudPassEl.value || '') : '';
      var nickname = cloudNickEl ? String(cloudNickEl.value || '').trim() : '';
      var code = cloudCodeEl ? String(cloudCodeEl.value || '').trim() : '';

      if (!email || email.indexOf('@') === -1) {
        if (cloudErrEl) {
          cloudErrEl.textContent = '请输入有效的邮箱地址';
          cloudErrEl.hidden = false;
        }
        return;
      }
      if (cloudAuthMode === 'login' && !password) {
        if (cloudErrEl) {
          cloudErrEl.textContent = '请输入登录密码';
          cloudErrEl.hidden = false;
        }
        return;
      }
      if ((cloudAuthMode === 'register' || cloudAuthMode === 'reset') && password.length < 8) {
        if (cloudErrEl) {
          cloudErrEl.textContent = '密码长度至少需要 8 位字符';
          cloudErrEl.hidden = false;
        }
        return;
      }
      if (cloudAuthMode === 'reset' && code.length !== 6) {
        if (cloudErrEl) {
          cloudErrEl.textContent = '请输入 6 位邮箱验证码';
          cloudErrEl.hidden = false;
        }
        return;
      }
      if (!root.SQX_CLOUD || typeof root.SQX_CLOUD.login !== 'function') {
        if (cloudErrEl) {
          cloudErrEl.textContent = '当前离线环境未加载云端同步模块';
          cloudErrEl.hidden = false;
        }
        return;
      }

      if (cloudErrEl) cloudErrEl.hidden = true;
      if (cloudOkEl) cloudOkEl.hidden = true;
      if (cloudSubmitEl) {
        cloudSubmitEl.disabled = true;
        cloudSubmitEl.textContent = cloudAuthMode === 'register' ? '正在注册…' : (cloudAuthMode === 'reset' ? '正在重置…' : '正在登录…');
      }

      var myGen = ++cloudReqGen;
      var req = cloudAuthMode === 'register' && typeof root.SQX_CLOUD.register === 'function'
        ? root.SQX_CLOUD.register({ email: email, password: password, nickname: nickname, code: code })
        : (cloudAuthMode === 'reset' && typeof root.SQX_CLOUD.resetPassword === 'function'
          ? root.SQX_CLOUD.resetPassword({ email: email, code: code, new_password: password })
          : root.SQX_CLOUD.login({ email: email, password: password }));

      Promise.resolve(req).then(function (res) {
        if (myGen !== cloudReqGen) return;
        var ok = Boolean(res && (res.ok === true || res.user));
        if (ok) {
          haptic('commitOk');
          if (cloudAuthMode === 'reset') {
            setCloudAuthMode('login');
            if (cloudPassEl) cloudPassEl.value = '';
            if (cloudOkEl) {
              cloudOkEl.textContent = (res && res.message) || '密码已重置，请使用新密码登录';
              cloudOkEl.hidden = false;
            }
            return;
          }
          if (cloudPassEl) cloudPassEl.value = '';
          closeCloudModal();
          state.cloudState = getCloudStateSafe(res && res.state);
          if (state.activeTab === 'me') renderMePane();
          showToast(cloudAuthMode === 'register' ? '账号注册成功，已开启三端进度同步' : '云端账号已登录，后台正在同步三端进度');
        } else {
          haptic('tick');
          var msg = (res && res.error) || '操作失败，请检查输入信息与网络';
          if (cloudErrEl) {
            cloudErrEl.textContent = msg;
            cloudErrEl.hidden = false;
          }
          if (cloudSubmitEl) {
            cloudSubmitEl.disabled = false;
            cloudSubmitEl.textContent = cloudAuthMode === 'register' ? '注册并同步' : (cloudAuthMode === 'reset' ? '确认重置密码' : '登录并同步');
          }
        }
      }).catch(function (err) {
        if (myGen !== cloudReqGen) return;
        var msg = (err && err.message) || '网络连接异常，请稍后再试';
        if (cloudErrEl) {
          cloudErrEl.textContent = msg;
          cloudErrEl.hidden = false;
        }
        if (cloudSubmitEl) {
          cloudSubmitEl.disabled = false;
          cloudSubmitEl.textContent = cloudAuthMode === 'register' ? '注册并同步' : (cloudAuthMode === 'reset' ? '确认重置密码' : '登录并同步');
        }
      });
    }

    function triggerCloudSyncNow() {
      haptic('tick');
      if (!root.SQX_CLOUD) {
        showToast('当前环境未加载云端同步模块');
        return;
      }
      var syncFn = typeof root.SQX_CLOUD.syncNow === 'function'
        ? root.SQX_CLOUD.syncNow
        : (typeof root.SQX_CLOUD.pushProgressNow === 'function' ? root.SQX_CLOUD.pushProgressNow : null);
      if (!syncFn) {
        showToast('同步接口暂不可用');
        return;
      }
      Promise.resolve(syncFn()).then(function (res) {
        state.cloudState = getCloudStateSafe(res && res.state);
        if (state.activeTab === 'me') renderMePane();
        if (res && res.ok === false) {
          showToast(res.error || '当前离线，稍后再试');
        } else {
          haptic('commitOk');
          showToast('三端学习进度已同步');
        }
      }).catch(function () {
        showToast('当前离线，稍后再试');
      });
    }

    function triggerCloudLogout() {
      haptic('tick');
      if (!root.SQX_CLOUD || typeof root.SQX_CLOUD.logout !== 'function') return;
      Promise.resolve(root.SQX_CLOUD.logout()).then(function () {
        state.cloudState = getCloudStateSafe();
        if (state.activeTab === 'me') renderMePane();
        showToast('已退出云端账号，本地数据完整保留');
      }).catch(function () {
        showToast('退出登录失败，请重试');
      });
    }

    /* ==================== 6. 跨栏跳转与五栏全品类挂载 ==================== */
    function focusQuestionOnHandle(questionId) {
      var handle = state.expHandles.quiz;
      if (handle && questionId) {
        try {
          if (typeof handle.openQuestion === 'function') handle.openQuestion(questionId);
          else if (typeof handle.selectQuestion === 'function') handle.selectQuestion(questionId);
          else if (typeof handle.focusQuestion === 'function') handle.focusQuestion(questionId);
          else if (typeof handle.goToQuestion === 'function') handle.goToQuestion(questionId);
        } catch (_) {}
      }
    }

    function openQuestion(questionId) {
      switchTab('today', { subTab: 'quiz' });
      if (!questionId) return;
      focusQuestionOnHandle(questionId);
      var D = root.SQX_NATIVE_DATA;
      if (D && typeof D.ensureDataset === 'function' && !(typeof D.isDatasetLoaded === 'function' && D.isDatasetLoaded('deep') && D.isDatasetLoaded('stories'))) {
        Promise.resolve(D.ensureDataset(['deep', 'stories'])).catch(function () {}).then(function () {
          if (state.activeTab === 'today' && state.activeExpSub === 'quiz') {
            if (state.expHandles.quiz && typeof state.expHandles.quiz.refresh === 'function') {
              try { state.expHandles.quiz.refresh(); } catch (_) {}
            }
            focusQuestionOnHandle(questionId);
          }
        });
      }
    }

    function openStage(stageId) {
      switchTab('today', { subTab: 'quiz' });
      if (!stageId) return;
      var handle = state.expHandles.quiz;
      if (handle) {
        try {
          if (typeof handle.openStage === 'function') {
            handle.openStage(stageId);
            return;
          }
          if (typeof handle.filterStage === 'function') {
            handle.filterStage(stageId);
            return;
          }
        } catch (_) {}
      }
      /* 兜底定位到该关第 1 道未作答或第 1 题 */
      var prefix = 'journey:' + String(stageId) + '-';
      var qs = getQuizQuestionsSafe();
      var qp = getQuizProgressSafe();
      var firstHit = null;
      for (var i = 0; i < qs.length; i++) {
        var qid = String((qs[i] && qs[i].id) || '');
        if (qid.indexOf(prefix) === 0) {
          if (!firstHit) firstHit = qid;
          if (qp.answeredIds.indexOf(qid) === -1) {
            openQuestion(qid);
            return;
          }
        }
      }
      if (firstHit) openQuestion(firstHit);
    }

    function focusCardOnHandle(cardId) {
      var handle = state.expHandles.cards;
      if (handle && cardId) {
        try {
          if (typeof handle.openCard === 'function') handle.openCard(cardId);
          else if (typeof handle.selectCard === 'function') handle.selectCard(cardId);
          else if (typeof handle.focusCard === 'function') handle.focusCard(cardId);
          else if (typeof handle.openModel === 'function') handle.openModel(cardId);
        } catch (_) {}
      }
    }

    function openCard(cardId) {
      switchTab('today', { subTab: 'cards' });
      if (!cardId) return;
      focusCardOnHandle(cardId);
      var D = root.SQX_NATIVE_DATA;
      if (D && typeof D.ensureDataset === 'function' && !(typeof D.isDatasetLoaded === 'function' && D.isDatasetLoaded('deep') && D.isDatasetLoaded('stories'))) {
        Promise.resolve(D.ensureDataset(['deep', 'stories'])).catch(function () {}).then(function () {
          if (state.activeTab === 'today' && state.activeExpSub === 'cards') {
            if (state.expHandles.cards && typeof state.expHandles.cards.refresh === 'function') {
              try { state.expHandles.cards.refresh(); } catch (_) {}
            }
            focusCardOnHandle(cardId);
          }
        });
      }
    }

    function openLab(labId) {
      switchTab('today', { subTab: 'labs' });
      var handle = state.expHandles.labs;
      if (handle && labId && typeof handle.setLab === 'function') {
        try { handle.setLab(labId); } catch (_) {}
      }
    }

    function openPost(postId) {
      switchTab('community');
      if (!postId) return;
      var handle = state.handles.community;
      if (handle) {
        try {
          if (typeof handle.openPost === 'function') handle.openPost(postId);
          else if (typeof handle.selectPost === 'function') handle.selectPost(postId);
          else if (typeof handle.focusPost === 'function') handle.focusPost(postId);
        } catch (_) {}
      }
    }

    function openReview(segmentKey) {
      switchTab('lab');
      var handle = state.handles.lab;
      if (handle && segmentKey && typeof handle.setSegment === 'function') {
        try { handle.setSegment(segmentKey); } catch (_) {}
      }
    }

    function openModel(modelKey) {
      switchTab('lab');
      var handle = state.handles.lab;
      if (handle) {
        try {
          if (typeof handle.openModel === 'function') {
            handle.openModel(modelKey);
            return;
          }
          if (typeof handle.setSegment === 'function') {
            handle.setSegment('lookup');
            return;
          }
        } catch (_) {}
      }
      openCard(modelKey);
    }

    function openStory(chapterId) {
      switchTab('lab');
      if (!chapterId) {
        openReview('stories');
        return;
      }
      var handle = state.handles.lab;
      if (handle) {
        try {
          if (typeof handle.openStory === 'function') {
            handle.openStory(chapterId);
            return;
          }
          if (typeof handle.setSegment === 'function') {
            handle.setSegment('stories');
            return;
          }
        } catch (_) {}
      }
    }

    function handleOpenOperator(slug) {
      var cleanSlug = String(slug || '').trim();
      if (!cleanSlug) return;
      openCard('operator:' + cleanSlug);
      showToast('已打开算子要点卡 · 完整 PyTorch 实操请于桌面端手撕');
    }

    function handleJumpResource(dest) {
      if (!dest) return;
      if (typeof dest === 'object') {
        var t = String(dest.type || '').toLowerCase();
        var id = String(dest.id || '').trim();
        if (t === 'model' && id) { openModel(id); return; }
        if (t === 'story' && id) { openStory(id); return; }
        if (t === 'card' && id) { openCard(id); return; }
        if (t === 'quiz' && id) { openQuestion(id); return; }
        if ((t === 'operator' || t === 'arena') && id) { handleOpenOperator(id); return; }
        if (t === 'post' && id) { openPost(id); return; }
        if (t === 'lab' && id) { openLab(id); return; }
        return;
      }
      var s = String(dest).trim();
      if (!s) return;
      if (/^#\/kb\/([^/?#]+)/i.test(s)) { openModel(RegExp.$1); return; }
      if (/^#\/stories\/([^/?#]+)/i.test(s)) { openStory(RegExp.$1); return; }
      if (/^#\/arena\/([^/?#]+)/i.test(s)) { handleOpenOperator(RegExp.$1); return; }
      if (/^#\/labs\/?([^/?#]*)/i.test(s)) { openLab(RegExp.$1 || 'tokenizer'); return; }
      if (/^model:(.+)/i.test(s)) { openModel(RegExp.$1); return; }
      if (/^story:(.+)/i.test(s)) { openStory(RegExp.$1); return; }
      if (/^operator:(.+)/i.test(s)) { handleOpenOperator(RegExp.$1); return; }
      if (/^card:(.+)/i.test(s)) { openCard(RegExp.$1); return; }
      if (/^quiz:(.+)/i.test(s)) { openQuestion(RegExp.$1); return; }
      if (/^post:(.+)/i.test(s)) { openPost(RegExp.$1); return; }
      openCard(s);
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

    function mountHubPane() {
      if (state.mountedTabs.hub) {
        if (state.handles.hub && typeof state.handles.hub.refresh === 'function') {
          try { state.handles.hub.refresh(); } catch (_) {}
        }
        return;
      }
      if (root.SQX_MOBILE_BUBEI && typeof root.SQX_MOBILE_BUBEI.mount === 'function') {
        panes.hub.innerHTML = '';
        state.handles.hub = root.SQX_MOBILE_BUBEI.mount(panes.hub, {
          onJumpQuiz: function (qid) {
            if (qid) openQuestion(qid);
            else switchTab('today', { subTab: 'quiz' });
          },
          onJumpStage: openStage,
          onJumpCard: function (cardId) {
            if (cardId) openCard(cardId);
            else switchTab('today', { subTab: 'cards' });
          },
          onJumpLab: function (seg) { openReview(seg || 'lookup'); },
          onJumpModel: openModel,
          onJumpStory: openStory,
          onJumpPost: openPost,
          onJumpTab: switchTab,
          onProgressChange: handleProgressChange,
          onToast: showToast,
          showToast: showToast,
        });
        state.mountedTabs.hub = true;
      } else if (root.SQX_MOBILE_TODAY_HUB && typeof root.SQX_MOBILE_TODAY_HUB.mount === 'function') {
        panes.hub.innerHTML = '';
        state.handles.hub = root.SQX_MOBILE_TODAY_HUB.mount(panes.hub, {
          onJumpQuiz: function (qid) {
            if (qid) openQuestion(qid);
            else switchTab('today', { subTab: 'quiz' });
          },
          onJumpStage: openStage,
          onJumpCard: function (cardId) {
            if (cardId) openCard(cardId);
            else switchTab('today', { subTab: 'cards' });
          },
          onJumpAtlas: function () { switchTab('today', { subTab: 'cards' }); },
          onJumpLab: function (seg) { openReview(seg || 'lookup'); },
          onJumpModel: openModel,
          onJumpStory: openStory,
          onJumpMe: function () { switchTab('me'); },
          onToast: showToast,
        });
        state.mountedTabs.hub = true;
      } else {
        renderFallbackPane(panes.hub, '学习首页加载中', '正在加载五模态练习与遗忘曲线模块。', mountHubPane);
      }
    }

    function mountCommunityPane() {
      if (state.mountedTabs.community) {
        if (state.handles.community && typeof state.handles.community.refresh === 'function') {
          try { state.handles.community.refresh(); } catch (_) {}
        }
        return;
      }
      if (root.SQX_COMMUNITY_FEED && typeof root.SQX_COMMUNITY_FEED.mount === 'function') {
        panes.community.innerHTML = '';
        state.handles.community = root.SQX_COMMUNITY_FEED.mount(panes.community, {
          compact: true,
          showToast: showToast,
          onToast: showToast,
          onJumpResource: handleJumpResource,
          onOpenModel: openModel,
          onOpenStory: openStory,
          onOpenQuiz: openQuestion,
          onOpenCard: openCard,
        });
        state.mountedTabs.community = true;
      } else {
        renderFallbackPane(panes.community, '三七弦技术社区', '等待 community-feed.js 就绪后呈现双列知识卡片瀑布流与笔记创作器。', mountCommunityPane);
      }
    }

    function getExpSubtabLabel(subKey, forcedQuizCount) {
      if (subKey === 'labs') return '微实验';
      if (subKey === 'quiz') {
        var qCnt = (Number(forcedQuizCount) > 0)
          ? Math.floor(Number(forcedQuizCount))
          : ((state.expHandles.quiz && typeof state.expHandles.quiz.getTotalCount === 'function' && state.expHandles.quiz.getTotalCount() > 0)
            ? state.expHandles.quiz.getTotalCount()
            : getOfflineLibraryCounts().quizzes);
        return qCnt > 0 ? (qCnt + ' 刷题') : '刷题';
      }
      if (subKey === 'cards') {
        var cCnt = getOfflineLibraryCounts().cards;
        return cCnt > 0 ? (cCnt + ' 叠卡') : '叠卡';
      }
      return '';
    }

    function syncExpSubtabLabels(forcedQuizCount) {
      if (!state.expSubBtns || !state.expSubBtns.length) return;
      state.expSubBtns.forEach(function (btn) {
        var k = btn.getAttribute('data-exp-tab');
        if (k === 'quiz' || k === 'cards') {
          btn.textContent = getExpSubtabLabel(k, forcedQuizCount);
        }
      });
    }

    function mountExpSubPane(subKey) {
      var targetPane = state.expSubPanes[subKey];
      if (!targetPane) return;
      if (state.expMounted[subKey]) {
        var existing = state.expHandles[subKey];
        if (existing && typeof existing.refresh === 'function') {
          try { existing.refresh(); } catch (_) {}
        }
        return;
      }

      if (subKey === 'labs') {
        if (root.SQX_LABS_STUDIO && typeof root.SQX_LABS_STUDIO.mount === 'function') {
          targetPane.innerHTML = '';
          state.expHandles.labs = root.SQX_LABS_STUDIO.mount(targetPane, {
            compact: true,
            onOpenModel: openModel,
            onOpenOperator: handleOpenOperator,
            onOpenQuiz: openQuestion,
            onProgressChange: handleProgressChange,
            showToast: showToast,
            onToast: showToast,
          });
          state.expMounted.labs = true;
        } else {
          renderFallbackPane(targetPane, '交互原理微实验', '等待 labs-studio.js 就绪后呈现 BPE 分词、采样百抽、注意力压缩与多机对比台。', function () {
            mountExpSubPane('labs');
          });
        }
        return;
      }

      if (subKey === 'quiz') {
        var Dq = root.SQX_NATIVE_DATA;
        var needQuizLazy = Dq && typeof Dq.ensureDataset === 'function' && (
          !(typeof Dq.isDatasetLoaded === 'function' && Dq.isDatasetLoaded('deep')) ||
          !(typeof Dq.isDatasetLoaded === 'function' && Dq.isDatasetLoaded('stories'))
        );
        var deckMod = (root.SQX_MOBILE_TODAY && typeof root.SQX_MOBILE_TODAY.mount === 'function')
          ? root.SQX_MOBILE_TODAY
          : ((root.SQX_MOBILE_DECK && typeof root.SQX_MOBILE_DECK.mount === 'function') ? root.SQX_MOBILE_DECK : null);
        if (deckMod) {
          targetPane.innerHTML = '';
          state.expHandles.quiz = deckMod.mount(targetPane, {
            onProgressChange: handleProgressChange,
            onCountSync: function (cnt) { syncExpSubtabLabels(cnt); },
            onOpenReview: function (seg) { openReview(seg || 'review'); },
            onOpenCards: openCard,
            onOpenPocket: function () { switchExpSubTab('cards'); },
            onOpenModel: openModel,
            onOpenStory: openStory,
            onDeskQueueChange: handleDeskQueueChange,
            onToast: showToast,
          });
          state.expMounted.quiz = true;
          syncExpSubtabLabels();
          if (needQuizLazy) {
            Promise.resolve(Dq.ensureDataset(['deep', 'stories'])).catch(function () {}).then(function () {
              if (state.expHandles.quiz && typeof state.expHandles.quiz.refresh === 'function') {
                try { state.expHandles.quiz.refresh(); } catch (_) {}
              }
              syncExpSubtabLabels();
            });
          }
        } else {
          renderFallbackPane(targetPane, '精选刷题', '等待 swipe-deck.js 就绪后呈现大模型精选选择题。', function () {
            mountExpSubPane('quiz');
          });
        }
        return;
      }

      if (subKey === 'cards') {
        var Dc = root.SQX_NATIVE_DATA;
        var needCardLazy = Dc && typeof Dc.ensureDataset === 'function' && (
          !(typeof Dc.isDatasetLoaded === 'function' && Dc.isDatasetLoaded('deep')) ||
          !(typeof Dc.isDatasetLoaded === 'function' && Dc.isDatasetLoaded('stories'))
        );
        if (root.SQX_MOBILE_ATLAS && typeof root.SQX_MOBILE_ATLAS.mount === 'function') {
          targetPane.innerHTML = '';
          state.expHandles.cards = root.SQX_MOBILE_ATLAS.mount(targetPane, {
            onProgressChange: handleProgressChange,
            onOpenQuiz: openQuestion,
            onOpenReview: function (seg) { openReview(seg || 'review'); },
            onOpenModel: openModel,
            onDeskQueueChange: handleDeskQueueChange,
            onToast: showToast,
          });
          state.expMounted.cards = true;
          syncExpSubtabLabels();
          if (needCardLazy) {
            Promise.resolve(Dc.ensureDataset(['deep', 'stories'])).catch(function () {}).then(function () {
              if (state.expHandles.cards && typeof state.expHandles.cards.refresh === 'function') {
                try { state.expHandles.cards.refresh(); } catch (_) {}
              }
              syncExpSubtabLabels();
            });
          }
        } else {
          renderFallbackPane(targetPane, '物理叠卡', '等待 gesture-atlas.js 就绪后呈现物理交互知识卡片。', function () {
            mountExpSubPane('cards');
          });
        }
      }
    }

    function switchExpSubTab(subKey) {
      var next = (subKey === 'quiz' || subKey === 'cards') ? subKey : 'labs';
      state.activeExpSub = next;
      state.expSubBtns.forEach(function (btn) {
        var on = btn.getAttribute('data-exp-tab') === next;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      Object.keys(state.expSubPanes).forEach(function (k) {
        if (state.expSubPanes[k]) {
          state.expSubPanes[k].classList.toggle('is-active', k === next);
        }
      });
      mountExpSubPane(next);
    }

    function mountTodayPane(preferredSub) {
      if (!state.mountedTabs.today) {
        panes.today.innerHTML =
          '<div class="sqx-m-exp-shell">' +
            '<div class="sqx-m-exp-bar">' +
              '<div class="sqx-m-exp-seg" role="tablist" aria-label="实验与精练分类">' +
                EXP_SUBTABS.map(function (st) {
                  var on = st.key === state.activeExpSub;
                  return (
                    '<button type="button" class="sqx-m-exp-pill' + (on ? ' is-active' : '') + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-exp-tab="' + st.key + '">' +
                      esc(getExpSubtabLabel(st.key)) +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="sqx-m-exp-stage">' +
              '<div class="sqx-m-exp-subpane' + (state.activeExpSub === 'labs' ? ' is-active' : '') + '" data-exp-pane="labs"></div>' +
              '<div class="sqx-m-exp-subpane' + (state.activeExpSub === 'quiz' ? ' is-active' : '') + '" data-exp-pane="quiz"></div>' +
              '<div class="sqx-m-exp-subpane' + (state.activeExpSub === 'cards' ? ' is-active' : '') + '" data-exp-pane="cards"></div>' +
            '</div>' +
          '</div>';

        state.expSubPanes = {
          labs: panes.today.querySelector('[data-exp-pane="labs"]'),
          quiz: panes.today.querySelector('[data-exp-pane="quiz"]'),
          cards: panes.today.querySelector('[data-exp-pane="cards"]'),
        };
        state.expSubBtns = Array.prototype.slice.call(panes.today.querySelectorAll('[data-exp-tab]'));

        var segBar = panes.today.querySelector('.sqx-m-exp-seg');
        if (segBar) {
          segBar.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-exp-tab]');
            if (!btn) return;
            var sk = btn.getAttribute('data-exp-tab');
            if (!sk || sk === state.activeExpSub) return;
            haptic('tick');
            switchExpSubTab(sk);
          });
        }
        state.mountedTabs.today = true;
      }

      switchExpSubTab(preferredSub || state.activeExpSub || 'labs');
      syncExpSubtabLabels();
    }

    function mountLabPane() {
      if (state.mountedTabs.lab) {
        if (state.handles.lab && typeof state.handles.lab.refresh === 'function') {
          try { state.handles.lab.refresh(); } catch (_) {}
        }
        return;
      }
      if (root.SQX_MOBILE_LAB && typeof root.SQX_MOBILE_LAB.mount === 'function') {
        panes.lab.innerHTML = '';
        state.handles.lab = root.SQX_MOBILE_LAB.mount(panes.lab, {
          onOpenQuiz: openQuestion,
          onOpenCards: openCard,
          onOpenModel: openModel,
          onOpenStory: openStory,
          onProgressChange: handleProgressChange,
          onDeskQueueChange: handleDeskQueueChange,
          onToast: showToast,
        });
        state.mountedTabs.lab = true;
      } else {
        renderFallbackPane(panes.lab, '图鉴与复盘', '等待 tactile-lab.js 就绪后呈现 154 模型、312 榜单、八年演化轴、49 章研发故事与错题复盘。', mountLabPane);
      }
    }

    /* ==================== 6.5 Tab 5 全高互动抽屉（成就勋章殿堂 / 五维定制周课表） ==================== */
    function closeToolSheet() {
      if (!state.toolModalOpen) return;
      state.toolModalOpen = false;
      state.toolKind = '';
      state.toolReqId += 1;
      shellEl.classList.remove('is-modal-open');
      if (toolModalEl) {
        toolModalEl.classList.remove('is-open');
        toolModalEl.setAttribute('aria-hidden', 'true');
      }
      if (state.toolHandle) {
        safeDestroyHandle(state.toolHandle);
        state.toolHandle = null;
      }
      if (toolBodyEl) toolBodyEl.innerHTML = '';
    }

    function openToolSheet(kind) {
      if (state.searchOpen) closeSearch();
      if (state.cloudModalOpen) closeCloudModal();
      if (state.toolHandle) {
        safeDestroyHandle(state.toolHandle);
        state.toolHandle = null;
      }
      var isPlanner = kind === 'planner';
      var reqId = ++state.toolReqId;
      state.toolModalOpen = true;
      state.toolKind = isPlanner ? 'planner' : 'hof';
      haptic('pluck');

      if (toolTitleEl) {
        toolTitleEl.textContent = isPlanner ? '五维定制周课表' : '成就勋章与段位榜';
      }

      function mountToolBodyNow() {
        if (!toolBodyEl || !state.toolModalOpen || state.toolReqId !== reqId) return;
        toolBodyEl.innerHTML = '';
        var timelineMod = root.SQX_ATLAS_TIMELINE;
        var mountFn = isPlanner
          ? (timelineMod && typeof timelineMod.mountPlanner === 'function' ? timelineMod.mountPlanner : null)
          : (timelineMod && typeof timelineMod.mountHallOfFame === 'function' ? timelineMod.mountHallOfFame : null);

        if (mountFn) {
          try {
            state.toolHandle = mountFn(toolBodyEl, {
              compact: true,
              showToast: showToast,
              onToast: showToast,
              onRequestLogin: function () { closeToolSheet(); openCloudModal(); },
              onOpenModel: function (mk) { closeToolSheet(); openModel(mk); },
              onOpenStory: function (sid) { closeToolSheet(); openStory(sid); },
              onOpenQuiz: function (qid) { closeToolSheet(); openQuestion(qid); },
              onOpenCard: function (cid) { closeToolSheet(); openCard(cid); },
              onOpenLab: function (lid) { closeToolSheet(); openLab(lid); },
              onOpenOperator: function (slug) { closeToolSheet(); handleOpenOperator(slug); },
              onJumpResource: function (dest) { closeToolSheet(); handleJumpResource(dest); },
              onJumpTask: function (jTask) {
                if (!jTask || typeof jTask !== 'object') return;
                var tt = String(jTask.type || '').toLowerCase();
                var tid = String(jTask.targetId || '').trim();
                closeToolSheet();
                if (tt === 'srs') {
                  switchTab('hub');
                  if (state.handles.hub && typeof state.handles.hub.startSession === 'function') {
                    state.handles.hub.startSession(tid || 'smart', 8);
                  }
                } else if (tt === 'operator' && tid) {
                  handleOpenOperator(tid);
                } else if (tt === 'story' && tid) {
                  openStory(tid);
                } else if (tt === 'interview') {
                  if (tid) openCard('interview:' + tid);
                  else {
                    switchTab('hub');
                    if (state.handles.hub && typeof state.handles.hub.startSession === 'function') {
                      state.handles.hub.startSession('oral', 6);
                    }
                  }
                } else if (tt === 'lab') {
                  openLab(tid || 'tokenizer');
                } else {
                  switchTab('today', { subTab: 'quiz' });
                }
              },
              onStartStudy: function (m) {
                closeToolSheet();
                switchTab('hub');
                if (state.handles.hub && typeof state.handles.hub.startSession === 'function') {
                  state.handles.hub.startSession(m || 'mixed', 8);
                }
              },
            });
          } catch (_) {
            renderFallbackPane(toolBodyEl, isPlanner ? '五维定制周课表' : '成就勋章与段位榜', '模块渲染异常，请点击重试。', function () {
              openToolSheet(kind);
            });
          }
        } else {
          renderFallbackPane(
            toolBodyEl,
            isPlanner ? '五维定制周课表' : '成就勋章与段位榜',
            '等待 atlas-timeline.js 就绪后即可查看' + (isPlanner ? '个性化五维周课表与每日打卡路径。' : ' 12 枚实绩勋章与七弦段位排行。'),
            function () { openToolSheet(kind); }
          );
        }
      }

      shellEl.classList.add('is-modal-open');
      if (toolModalEl) {
        toolModalEl.classList.add('is-open');
        toolModalEl.setAttribute('aria-hidden', 'false');
      }

      var D = root.SQX_NATIVE_DATA;
      var needsRoadmap = isPlanner && D && typeof D.ensureDataset === 'function' &&
        !(typeof D.isDatasetLoaded === 'function' && D.isDatasetLoaded('roadmap'));
      if (needsRoadmap) {
        if (toolBodyEl) {
          toolBodyEl.innerHTML =
            '<div class="sqx-m-tool-loading" role="status" aria-live="polite">' +
              '<span class="sqx-m-tool-loading-dot" aria-hidden="true"></span>' +
              '<span>正在加载路线图与五维定制周课表…</span>' +
            '</div>';
        }
        Promise.resolve(D.ensureDataset('roadmap')).catch(function () {}).then(function () {
          mountToolBodyNow();
        });
      } else {
        mountToolBodyNow();
      }
    }

    /* ==================== 7. Tab 5「我的」渲染与交互 ==================== */
    var applyingMeRole = false;

    function resolveUserRoleObj(roleId) {
      var target = String(roleId || getUserRoleSafe()).trim().toLowerCase();
      for (var k = 0; k < USER_ROLES.length; k++) {
        if (USER_ROLES[k].id === target) return USER_ROLES[k];
      }
      return USER_ROLES[0];
    }

    function syncRoleControlInMe(roleOverride) {
      var picked = resolveUserRoleObj(roleOverride);
      if (!state.mountedTabs.me || !panes.me) return picked;
      var activeGroup = panes.me.querySelector('.sqx-m-role-pills');
      if (activeGroup) {
        activeGroup.querySelectorAll('[data-role-opt]').forEach(function (b) {
          var on = b.getAttribute('data-role-opt') === picked.id;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-checked', on ? 'true' : 'false');
        });
      }
      var lblEl = panes.me.querySelector('[data-me-role-label]');
      if (lblEl) lblEl.textContent = picked.full;
      var silkSlot = panes.me.querySelector('.sqx-m-profile-silk');
      if (silkSlot) {
        var synced = false;
        try {
          if (root.SQX_VIZ && typeof root.SQX_VIZ.syncSilkStringBannerRole === 'function') {
            synced = Boolean(root.SQX_VIZ.syncSilkStringBannerRole(silkSlot, picked.id));
          }
        } catch (_) {}
        if (!synced) {
          var daily = getDailyGoalsSafe();
          var cloud = getCloudStateSafe();
          var cloudUser = cloud.loggedIn && cloud.user ? cloud.user : null;
          var combinedXp = Math.max(Number(daily.xp) || 0, cloudUser ? (Number(cloudUser.xp) || 0) : 0);
          var tierInfo = resolveTierState(combinedXp);
          silkSlot.innerHTML = renderProfileSilkBannerSafe(tierInfo.level, getThemeSafe() === 'dark', picked.id);
        }
      }
      return picked;
    }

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

    function buildMeUpdateRowParts() {
      var u = state.updaterState || getUpdaterStateSafe();
      var curLbl = formatVersionLabel(u.currentVersion);
      var latestLbl = formatVersionLabel(u.latestVersion || u.currentVersion);

      if (u.status === 'available') {
        return {
          desc: '新版本 ' + latestLbl + ' 可用',
          descClass: ' is-available',
          actionHtml: '<button type="button" class="sqx-m-update-row-pill" data-me-action="apply-update">立即更新</button>',
        };
      }
      if (u.status === 'downloading' || u.status === 'installing') {
        var busyDesc = u.statusNote
          || (u.status === 'installing' ? '正在应用更新…' : (u.progress != null ? ('正在下载更新 ' + u.progress + '%…') : '正在准备更新…'));
        return {
          desc: busyDesc,
          descClass: ' is-available',
          actionHtml: '<button type="button" class="sqx-m-update-row-pill is-muted" disabled>更新中…</button>',
        };
      }
      if (u.status === 'checking') {
        return {
          desc: '当前 ' + curLbl + ' · 正在检查新版本…',
          descClass: '',
          actionHtml: '<button type="button" class="sqx-m-update-row-btn" disabled>检查中…</button>',
        };
      }
      if (u.status === 'offline' || u.status === 'error') {
        return {
          desc: '当前 ' + curLbl + ' · ' + (u.statusNote || '当前离线，稍后再试'),
          descClass: '',
          actionHtml: '<button type="button" class="sqx-m-update-row-btn" data-me-action="check-update">检查更新</button>',
        };
      }
      var idleDesc = (u.status === 'uptodate' || u.status === 'up-to-date' || u.status === 'latest' || state.checkedUpToDateOnce)
        ? ('当前已是最新版本 ' + curLbl)
        : ('当前 ' + curLbl);
      return {
        desc: idleDesc,
        descClass: '',
        actionHtml: '<button type="button" class="sqx-m-update-row-btn" data-me-action="check-update">检查更新</button>',
      };
    }

    function syncUpdateRowInMe() {
      if (!state.mountedTabs.me) return;
      var descEl = panes.me.querySelector('[data-me-update-desc]');
      var slotEl = panes.me.querySelector('[data-me-update-slot]');
      if (!descEl || !slotEl) return;
      var parts = buildMeUpdateRowParts();
      descEl.className = 'sqx-m-setting-desc font-num' + parts.descClass;
      descEl.textContent = parts.desc;
      slotEl.innerHTML = parts.actionHtml;
      bindMeUpdateActions();
    }

    function bindMeUpdateActions() {
      var checkBtn = panes.me.querySelector('[data-me-action="check-update"]');
      if (checkBtn) {
        checkBtn.addEventListener('click', triggerManualUpdateCheck);
      }
      var applyBtn = panes.me.querySelector('[data-me-action="apply-update"]');
      if (applyBtn) {
        applyBtn.addEventListener('click', triggerApplyUpdate);
      }
    }

    function handleExportBackup() {
      haptic('commitOk');
      var jsonStr = '';
      try {
        if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.exportBackupJson === 'function') {
          var res = root.SQX_NATIVE_DATA.exportBackupJson();
          jsonStr = typeof res === 'string' ? res : JSON.stringify(res, null, 2);
        }
      } catch (_) {}
      if (!jsonStr) {
        jsonStr = JSON.stringify({
          app: 'sanqixian-mobile',
          version: (state.updaterState && state.updaterState.currentVersion) || DEFAULT_APP_VERSION,
          exportedAt: new Date().toISOString(),
          role: getUserRoleSafe(),
          progress: getProgressSafe(),
          quiz: getQuizProgressSafe(),
          daily: getDailyGoalsSafe(),
          deskQueue: deskQueueApi.list(),
        }, null, 2);
      }
      copyTextSafe(jsonStr).then(function (ok) {
        showToast(ok ? '已复制学习数据 JSON 备份' : '复制受限，请重试');
      });
    }

    function renderMePane() {
      state.mountedTabs.me = true;
      var cp = getProgressSafe();
      var qp = getQuizProgressSafe();
      var daily = getDailyGoalsSafe();
      var cloud = getCloudStateSafe();
      state.cloudState = cloud;

      var cloudUser = cloud.loggedIn && cloud.user ? cloud.user : null;
      var radar = getMasteryRadarSafe(cp, qp, daily, cloudUser);
      var isRadarEmpty = Boolean(radar && radar.isEmpty) ||
        ((Number(radar && radar.arch) || 0) === 0 &&
         (Number(radar && radar.operators) || 0) === 0 &&
         (Number(radar && radar.systems) || 0) === 0 &&
         (Number(radar && radar.training) || 0) === 0);
      var combinedXp = Math.max(Number(daily.xp) || 0, cloudUser ? (Number(cloudUser.xp) || 0) : 0);
      var tierInfo = resolveTierState(combinedXp);
      var streak = Math.max(Number(daily.streakDays) || 0, cp.streakDays || 0, qp.streakDays || 0, cloudUser ? (Number(cloudUser.streak) || 0) : 0);
      var quizDone = qp.answeredCount;
      var cardsDone = cp.masteredIds.length;
      var todayActions = (Number(daily.quizDone) || 0) + (Number(daily.cardDone) || 0);

      var soundOn = getSoundEnabledSafe();
      var curTheme = getThemeSafe();
      var isDark = curTheme === 'dark';
      var curRole = getUserRoleSafe();
      var curRoleObj = USER_ROLES[0];
      for (var ri = 0; ri < USER_ROLES.length; ri++) {
        if (USER_ROLES[ri].id === curRole) {
          curRoleObj = USER_ROLES[ri];
          break;
        }
      }

      var libCounts = getOfflineLibraryCounts();
      var entryHighlights = getMeEntryHighlights();
      var updateParts = buildMeUpdateRowParts();
      var radarSvg = renderMasteryRadarSafe(radar, 168);
      var heatmapSvg = renderHeatmap7dSafe(daily.history7d);
      var profileSilkSvg = renderProfileSilkBannerSafe(tierInfo.level, isDark, curRole);
      var tierRoman = TIER_ROMAN[Math.max(0, Math.min(6, (tierInfo.level || 1) - 1))] || 'I';

      var displayName = cloudUser
        ? (cloudUser.display_name || cloudUser.nickname || cloudUser.email || '三七弦学员')
        : '三七弦研习者';
      var xpMetaText = tierInfo.next
        ? (tierInfo.score + ' XP · 距' + tierInfo.next.short + '还差 ' + tierInfo.remain)
        : (tierInfo.score + ' XP · 满阶七弦');

      var syncClock = formatSyncClock(cloud.lastSyncAt);
      var cloudBarHtml = cloudUser
        ? (
          '<div class="sqx-m-cloud-bar">' +
            '<div class="sqx-m-cloud-info">' +
              '<span class="sqx-m-cloud-dot ' + (cloud.syncing ? 'is-syncing' : 'is-online') + '" aria-hidden="true"></span>' +
              '<span class="sqx-m-cloud-text font-num">' +
                esc(cloud.syncing ? '正在双向同步云端…' : (cloudUser.email || '云端已连接') + (syncClock ? (' · ' + syncClock) : '')) +
              '</span>' +
            '</div>' +
            '<div class="sqx-m-cloud-actions">' +
              '<button type="button" class="sqx-m-cloud-mini-btn" data-me-action="cloud-sync"' + (cloud.syncing ? ' disabled' : '') + '>' + (cloud.syncing ? '同步中…' : '立即同步') + '</button>' +
              '<button type="button" class="sqx-m-cloud-mini-btn is-ghost" data-me-action="cloud-logout">退出登录</button>' +
            '</div>' +
          '</div>'
        )
        : (
          '<div class="sqx-m-cloud-bar">' +
            '<div class="sqx-m-cloud-info">' +
              '<span class="sqx-m-cloud-dot" aria-hidden="true"></span>' +
              '<span class="sqx-m-cloud-text">本地离线模式</span>' +
            '</div>' +
            '<button type="button" class="sqx-m-cloud-cta" data-me-action="open-cloud-login">登录云端同步三端进度</button>' +
          '</div>'
        );

      panes.me.innerHTML =
        '<div class="sqx-m-me">' +
          /* 1. 账号与三七弦七阶金属丝弦尊享卡 */
          '<section class="sqx-m-profile-card" data-tier="' + tierInfo.level + '" aria-label="账号与七阶段位">' +
            '<div class="sqx-m-profile-hero">' +
              '<div class="sqx-m-profile-silk" aria-hidden="true">' + profileSilkSvg + '</div>' +
              '<div class="sqx-m-profile-top">' +
                '<div class="sqx-m-profile-avatar">' + renderProfileAvatarHtml(tierInfo, cloudUser, isDark) + '</div>' +
                '<div class="sqx-m-profile-copy">' +
                  '<div class="sqx-m-profile-name-row">' +
                    '<span class="sqx-m-profile-name">' + esc(displayName) + '</span>' +
                    (cloudUser && cloudUser.is_pro ? '<span class="sqx-m-pro-pill">PRO</span>' : '') +
                    '<span class="sqx-m-tier-seal font-mono">TIER ' + tierRoman + '</span>' +
                  '</div>' +
                  '<div class="sqx-m-profile-tier">' + renderTierInlineHtml(tierInfo) + '</div>' +
                  '<div class="sqx-m-xp-bar-row">' +
                    '<div class="sqx-m-xp-track" aria-hidden="true"><div class="sqx-m-xp-fill" style="width:' + tierInfo.pct + '%"></div></div>' +
                    '<span class="sqx-m-xp-meta font-num">' + esc(xpMetaText) + '</span>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            cloudBarHtml +
          '</section>' +

          /* 2. Alive Analytics Card：四维掌握度雷达 + 实时计数 + 七日热力 */
          '<section class="sqx-m-analytics-card" aria-label="四维能力雷达与近七日热力">' +
            '<div class="sqx-m-analytics-top">' +
              '<div class="sqx-m-radar-box">' + radarSvg + '</div>' +
              '<div class="sqx-m-mastery-col font-num">' +
                '<div class="sqx-m-mastery-item">' +
                  '<span class="sqx-m-mastery-lbl">连续学习</span>' +
                  '<strong class="sqx-m-mastery-val">连续 ' + streak + '<small>天</small></strong>' +
                '</div>' +
                '<div class="sqx-m-mastery-item">' +
                  '<span class="sqx-m-mastery-lbl">刷题进度</span>' +
                  '<strong class="sqx-m-mastery-val' + (quizDone > 0 ? ' is-accent' : '') + '">已刷 ' + quizDone + '<small>/ ' + libCounts.quizzes + '</small></strong>' +
                '</div>' +
                '<div class="sqx-m-mastery-item">' +
                  '<span class="sqx-m-mastery-lbl">知识卡片</span>' +
                  '<strong class="sqx-m-mastery-val' + (cardsDone > 0 ? ' is-green' : '') + '">已记 ' + cardsDone + '<small>/ ' + libCounts.cards + '</small></strong>' +
                '</div>' +
              '</div>' +
            '</div>' +
            (isRadarEmpty
              ? '<div class="sqx-m-radar-empty-hint">完成首轮练习后点亮四维掌握度雷达</div>'
              : '') +
            '<div class="sqx-m-heat-block">' +
              '<div class="sqx-m-heat-head">' +
                '<span class="sqx-m-heat-title">近 7 日学习活跃</span>' +
                '<span class="sqx-m-heat-meta font-num">今日完成 ' + todayActions + ' 项 · ' + (daily.studyMins || 0) + ' 分钟</span>' +
              '</div>' +
              '<div class="sqx-m-heat-wrap">' + heatmapSvg + '</div>' +
            '</div>' +
          '</section>' +

          /* 2.5 高价值互动工具入口：成就勋章殿堂 + 五维定制周课表 */
          '<section class="sqx-m-me-sheets" aria-label="成就殿堂与五维定制周课表">' +
            '<button type="button" class="sqx-m-me-sheet-card is-hof-card" data-me-action="open-hof">' +
              '<div class="sqx-m-me-sheet-top">' +
                '<span class="sqx-m-me-sheet-icon is-hof" aria-hidden="true">' +
                  '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
                    '<circle cx="10" cy="7.5" r="4.3"/>' +
                    '<path d="M7.8 7.5a2.2 2.2 0 0 1 4.4 0" stroke-width="1.25" opacity="0.72"/>' +
                    '<path d="M7.4 11.2 6.2 17l3.8-2 3.8 2-1.2-5.8"/>' +
                  '</svg>' +
                '</span>' +
                '<span class="sqx-m-me-sheet-badge font-num">' + entryHighlights.badgeUnlocked + '/' + entryHighlights.badgeTotal + '</span>' +
              '</div>' +
              '<span class="sqx-m-me-sheet-title">成就勋章与段位榜</span>' +
              '<span class="sqx-m-me-sheet-sub font-num">' + (entryHighlights.badgeUnlocked > 0 ? ('已点亮 ' + entryHighlights.badgeUnlocked + ' 枚实绩勋章') : '12 枚实绩勋章 · 排行榜') + '</span>' +
              '<div class="sqx-m-me-sheet-bar" aria-hidden="true"><div class="sqx-m-me-sheet-bar-fill is-hof" style="width:' + entryHighlights.badgePct + '%"></div></div>' +
            '</button>' +
            '<button type="button" class="sqx-m-me-sheet-card is-plan-card" data-me-action="open-planner">' +
              '<div class="sqx-m-me-sheet-top">' +
                '<span class="sqx-m-me-sheet-icon is-plan" aria-hidden="true">' +
                  '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
                    '<rect x="3" y="4" width="14" height="13" rx="2.7"/>' +
                    '<path d="M6.5 2.5v2.8M13.5 2.5v2.8M3 8h14"/>' +
                    '<path d="M5.8 13.4c1.6-2.1 3.1-2.1 4.4-.4s2.6 1.4 3.8-1.3" stroke-width="1.35"/>' +
                  '</svg>' +
                '</span>' +
                '<span class="sqx-m-me-sheet-chev" aria-hidden="true">›</span>' +
              '</div>' +
              '<span class="sqx-m-me-sheet-title">五维定制周课表</span>' +
              '<span class="sqx-m-me-sheet-sub font-num">' + esc(entryHighlights.planMeta) + '</span>' +
              '<div class="sqx-m-me-sheet-bar" aria-hidden="true"><div class="sqx-m-me-sheet-bar-fill is-plan" style="width:' + entryHighlights.planPct + '%"></div></div>' +
            '</button>' +
          '</section>' +

          /* 3. Apple Inset-Grouped 分组设置 */
          '<section class="sqx-m-section" aria-label="学习偏好与系统设置">' +
            '<div class="sqx-m-sec-head">' +
              '<span class="sqx-m-sec-title"><span>偏好与系统</span></span>' +
            '</div>' +
            '<div class="sqx-m-group">' +
              /* 3.1 学习方向（4 角色横向紧凑药丸） */
              '<div class="sqx-m-setting-row is-stacked">' +
                '<div class="sqx-m-setting-top">' +
                  '<div class="sqx-m-setting-title">学习方向</div>' +
                  '<span class="sqx-m-role-tag" data-me-role-label>' + esc(curRoleObj.full) + '</span>' +
                '</div>' +
                '<div class="sqx-m-role-pills" role="radiogroup" aria-label="学习方向选择">' +
                  USER_ROLES.map(function (role) {
                    var on = role.id === curRole;
                    return (
                      '<button type="button" class="sqx-m-role-pill' + (on ? ' is-active' : '') + '" ' +
                      'role="radio" aria-checked="' + (on ? 'true' : 'false') + '" data-role-opt="' + role.id + '">' +
                        esc(role.label) +
                      '</button>'
                    );
                  }).join('') +
                '</div>' +
              '</div>' +

              /* 3.2 版本与更新 */
              '<div class="sqx-m-setting-row">' +
                '<div class="sqx-m-setting-info">' +
                  '<div class="sqx-m-setting-title">版本与更新</div>' +
                  '<div class="sqx-m-setting-desc font-num' + updateParts.descClass + '" data-me-update-desc>' + esc(updateParts.desc) + '</div>' +
                '</div>' +
                '<div class="sqx-m-setting-right" data-me-update-slot>' + updateParts.actionHtml + '</div>' +
              '</div>' +

              /* 3.3 外观（浅色 / 深色） */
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

              /* 3.4 轻触微响 */
              '<div class="sqx-m-setting-row">' +
                '<div class="sqx-m-setting-info">' +
                  '<div class="sqx-m-setting-title">轻触微响</div>' +
                  '<div class="sqx-m-setting-desc">刷题、翻卡与复盘时的克制丝弦反馈</div>' +
                '</div>' +
                '<button type="button" class="sqx-m-switch' + (soundOn ? ' is-on' : '') + '" role="switch" aria-checked="' + (soundOn ? 'true' : 'false') + '" data-me-action="toggle-sound" aria-label="切换轻触微响">' +
                  '<span class="sqx-m-switch-thumb"></span>' +
                '</button>' +
              '</div>' +

              /* 3.5 导出学习数据 */
              '<div class="sqx-m-setting-row">' +
                '<div class="sqx-m-setting-info">' +
                  '<div class="sqx-m-setting-title">导出学习数据</div>' +
                  '<div class="sqx-m-setting-desc">复制刷题、识卡与学习记录 JSON 备份</div>' +
                '</div>' +
                '<div class="sqx-m-setting-right">' +
                  '<button type="button" class="sqx-m-export-btn" data-me-action="export-backup">复制备份</button>' +
                '</div>' +
              '</div>' +

              /* 3.6 离线全库汇总行 */
              '<div class="sqx-m-offline-row">' +
                '<span class="sqx-m-offline-dot" aria-hidden="true"></span>' +
                '<span class="sqx-m-offline-text font-num">' +
                  libCounts.quizzes + ' 道真题 · ' + libCounts.cards + ' 张卡片 · ' + libCounts.models + ' 模型 · ' + libCounts.benchmarks + ' 榜单 · ' + libCounts.stories + ' 章故事 · ' + libCounts.posts + ' 篇笔记 · 离线可用' +
                '</span>' +
              '</div>' +
            '</div>' +
          '</section>' +

          /* 底部三端协同提示 */
          '<footer class="sqx-m-platform-foot">' +
            '<div class="sqx-m-platform-line">手机碎片刷题 · 桌面算子手撕与深挖 · 网页全站同步</div>' +
            '<a class="sqx-m-platform-link" href="https://sanqixian.com" target="_blank" rel="noopener noreferrer">sanqixian.com ↗</a>' +
          '</footer>' +
        '</div>';

      wireBrandFallback(panes.me);
      bindMeUpdateActions();

      /* 绑定云端登录 / 同步 / 退出 */
      var openLoginBtn = panes.me.querySelector('[data-me-action="open-cloud-login"]');
      if (openLoginBtn) openLoginBtn.addEventListener('click', openCloudModal);

      var syncBtn = panes.me.querySelector('[data-me-action="cloud-sync"]');
      if (syncBtn) syncBtn.addEventListener('click', triggerCloudSyncNow);

      var logoutBtn = panes.me.querySelector('[data-me-action="cloud-logout"]');
      if (logoutBtn) logoutBtn.addEventListener('click', triggerCloudLogout);

      /* 绑定 4 角色学习方向选择（原地联动丝弦波纹与声学罗盘，零全屏遮罩） */
      var roleGroup = panes.me.querySelector('.sqx-m-role-pills');
      if (roleGroup) {
        roleGroup.addEventListener('click', function (e) {
          var pill = e.target.closest('[data-role-opt]');
          if (!pill) return;
          var nextRole = pill.getAttribute('data-role-opt');
          if (!nextRole || pill.classList.contains('is-active') || nextRole === getUserRoleSafe()) return;
          haptic('tick');
          applyingMeRole = true;
          try {
            setUserRoleSafe(nextRole);
          } finally {
            applyingMeRole = false;
          }
          var picked = syncRoleControlInMe(nextRole);
          syncHeaderAndBadges();
          if (picked) {
            showToast('学习方向已设为「' + picked.full + '」');
          }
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
          syncAvatarSurfaceInMe(nextMode === 'dark');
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

      /* 绑定导出 JSON 备份 */
      var exportBtn = panes.me.querySelector('[data-me-action="export-backup"]');
      if (exportBtn) {
        exportBtn.addEventListener('click', handleExportBackup);
      }

      /* 绑定成就勋章与五维定制周课表全高抽屉 */
      var hofBtn = panes.me.querySelector('[data-me-action="open-hof"]');
      if (hofBtn) {
        hofBtn.addEventListener('click', function () { openToolSheet('hof'); });
      }
      var plannerBtn = panes.me.querySelector('[data-me-action="open-planner"]');
      if (plannerBtn) {
        plannerBtn.addEventListener('click', function () { openToolSheet('planner'); });
      }
    }

    /* ==================== 8. 五栏平滑切换 ==================== */
    function switchTab(nextKey, params) {
      /* 向后兼容旧版 atlas -> 映射至「实验」下 322 叠卡子栏 */
      if (nextKey === 'atlas') {
        switchTab('today', Object.assign({ subTab: 'cards' }, params || {}));
        return;
      }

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
        if (state.toolModalOpen) closeToolSheet();
        if (prevKey === 'lab' && state.handles.lab && typeof state.handles.lab.closeSheet === 'function') {
          try { state.handles.lab.closeSheet(); } catch (_) {}
        }

        var dirClass = nextIdx > prevIdx ? 'is-enter-right' : 'is-enter-left';
        Object.keys(panes).forEach(function (k) {
          var el = panes[k];
          el.classList.remove('is-active', 'sqx-view-enter', 'is-enter-right', 'is-enter-left');
          if (k === nextKey) {
            el.classList.add('is-active', 'sqx-view-enter', dirClass);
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

        if (state.tabPillHandle) {
          try {
            if (typeof state.tabPillHandle.sync === 'function') state.tabPillHandle.sync();
            else if (typeof state.tabPillHandle.update === 'function') state.tabPillHandle.update();
          } catch (_) {}
        }
      }

      if (nextKey === 'hub') mountHubPane();
      else if (nextKey === 'community') mountCommunityPane();
      else if (nextKey === 'today') mountTodayPane(params && params.subTab ? params.subTab : null);
      else if (nextKey === 'lab') mountLabPane();
      else if (nextKey === 'me') renderMePane();

      if (params) {
        if (params.questionId && nextKey === 'today') openQuestion(params.questionId);
        else if (params.stageId && nextKey === 'today') openStage(params.stageId);
        else if (params.cardId && nextKey === 'today') openCard(params.cardId);
        else if (params.labId && nextKey === 'today') openLab(params.labId);
        else if (params.postId && nextKey === 'community') openPost(params.postId);
        else if (params.modelKey) openModel(params.modelKey);
        else if (params.storyId) openStory(params.storyId);
        else if (params.segment && nextKey === 'lab') openReview(params.segment);
      }
    }

    /* ==================== 9. Spotlight 顶部五库快搜浮层 ==================== */
    var lastSpotResults = [];

    function renderSpotlightResults(query) {
      var q = String(query || '').trim();
      if (spotlightClear) spotlightClear.hidden = q.length === 0;
      var libCounts = getOfflineLibraryCounts();
      if (spotlightInput) {
        spotlightInput.placeholder = '搜 ' + libCounts.quizzes + ' 真题、' + libCounts.cards + ' 卡片、' + libCounts.models + ' 模型、' + libCounts.stories + ' 故事、' + libCounts.posts + ' 笔记…';
      }

      if (!q) {
        lastSpotResults = [];
        spotlightBody.innerHTML =
          '<div class="sqx-m-spot-heading">高频概念与架构直达</div>' +
          '<div class="sqx-m-spot-chips">' +
            SPOTLIGHT_QUICK_CHIPS.map(function (chip) {
              return '<button type="button" class="sqx-m-spot-chip" data-spot-chip="' + esc(chip) + '">' + esc(chip) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="sqx-m-spot-hint font-num">支持离线快搜 ' + libCounts.quizzes + ' 道选择题、' + libCounts.cards + ' 张知识卡片、' + libCounts.models + ' 个模型档案、' + libCounts.stories + ' 章研发故事与 ' + libCounts.posts + ' 篇社区笔记。</div>';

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

      var searchRes = searchSpotlightGrouped(q);
      var groups = searchRes.groups;
      var results = searchRes.flat;
      lastSpotResults = results;

      if (results.length === 0) {
        spotlightBody.innerHTML =
          '<div class="sqx-m-spot-empty">未找到与「' + esc(q) + '」匹配的选择题、知识卡片、模型、故事或社区笔记</div>';
        return;
      }

      spotlightBody.innerHTML = groups.map(function (grp) {
        var badgeClass = grp.key === 'quiz'
          ? 'is-quiz'
          : (grp.key === 'card' ? 'is-card' : (grp.key === 'story' ? 'is-story' : (grp.key === 'post' ? 'is-post' : 'is-model')));
        var fallbackHex = grp.key === 'quiz'
          ? '#0071e3'
          : (grp.key === 'card' ? '#0c6e54' : (grp.key === 'story' ? '#d4881a' : (grp.key === 'post' ? '#d1453d' : '#139271')));
        return (
          '<section class="sqx-m-spot-group" aria-label="' + esc(grp.label) + '">' +
            '<div class="sqx-m-spot-group-head">' +
              '<span class="sqx-m-spot-group-title">' + esc(grp.label) + '</span>' +
              '<span class="sqx-m-spot-group-count font-num">' + grp.total + '</span>' +
            '</div>' +
            '<div class="sqx-m-spot-list">' +
              grp.items.map(function (item, localIdx) {
                var globalIdx = grp.startIdx + localIdx;
                var dotHex = resolveDotColor(item.hex, fallbackHex);
                var typeLbl = item.meta || grp.label;
                return (
                  '<button type="button" class="sqx-m-spot-row" data-spot-idx="' + globalIdx + '">' +
                    '<span class="sqx-m-spot-dot" style="background:' + esc(dotHex) + '"></span>' +
                    '<span class="sqx-m-spot-main">' +
                      '<span class="sqx-m-spot-title">' + esc(item.title) + '</span>' +
                      (item.subtitle ? '<span class="sqx-m-spot-sub">' + esc(item.subtitle) + '</span>' : '') +
                    '</span>' +
                    '<span class="sqx-m-spot-right">' +
                      '<span class="sqx-m-spot-type font-num ' + badgeClass + '">' + esc(typeLbl) + '</span>' +
                    '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</section>'
        );
      }).join('');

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
      if (item.type === 'quiz') {
        openQuestion(item.id);
        showToast('已直达选择题');
      } else if (item.type === 'model') {
        openModel(item.id);
        showToast('已打开模型速查 · ' + item.title);
      } else if (item.type === 'story') {
        openStory(item.id);
        showToast('已打开研发故事 · ' + item.title);
      } else if (item.type === 'post') {
        openPost(item.id);
        showToast('已打开社区笔记 · ' + item.title);
      } else {
        openCard(item.id);
        showToast('已打开知识卡 · ' + item.title);
      }
    }

    function openSearch() {
      if (state.searchOpen) return;
      if (state.cloudModalOpen) closeCloudModal();
      if (state.toolModalOpen) closeToolSheet();
      state.searchOpen = true;
      haptic('tick');
      shellEl.classList.add('is-spotlight-open');
      spotlightEl.classList.add('is-open');
      spotlightEl.setAttribute('aria-hidden', 'false');
      renderSpotlightResults(spotlightInput.value);
      var Ds = root.SQX_NATIVE_DATA;
      if (!state.spotlightLazyTriggered && Ds && typeof Ds.ensureDataset === 'function') {
        state.spotlightLazyTriggered = true;
        Promise.resolve(Ds.ensureDataset(['stories', 'deep', 'blog'])).catch(function () {}).then(function () {
          if (state.searchOpen && spotlightInput) {
            renderSpotlightResults(spotlightInput.value);
          }
        });
      }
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

    /* ==================== 10. 事件绑定与生命周期 ==================== */
    /* 清理页面切入动画类，防止残留 transform 干扰内部 fixed/sticky 定位 */
    Object.keys(panes).forEach(function (k) {
      panes[k].addEventListener('animationend', function () {
        panes[k].classList.remove('sqx-view-enter', 'is-enter-right', 'is-enter-left');
      });
    });

    shellEl.querySelector('[data-header-action="search"]').addEventListener('click', openSearch);
    shellEl.querySelector('[data-header-action="me"]').addEventListener('click', function () {
      haptic('tick');
      switchTab('me');
    });

    if (updateApplyBtn) {
      updateApplyBtn.addEventListener('click', triggerApplyUpdate);
    }
    if (updateDismissBtn) {
      updateDismissBtn.addEventListener('click', function () {
        haptic('tick');
        state.dismissedUpdateVersion = (state.updaterState && state.updaterState.latestVersion) || 'dismissed';
        if (updateBarEl) updateBarEl.hidden = true;
      });
    }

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

    if (cloudModalEl) {
      cloudModalEl.querySelectorAll('[data-cloud-close]').forEach(function (el) {
        el.addEventListener('click', closeCloudModal);
      });
      cloudModalEl.querySelectorAll('[data-cloud-mode]').forEach(function (el) {
        el.addEventListener('click', function () {
          haptic('tick');
          setCloudAuthMode(el.getAttribute('data-cloud-mode') || 'login');
        });
      });
    }
    if (cloudSendCodeBtn) {
      cloudSendCodeBtn.addEventListener('click', handleCloudSendCode);
    }
    if (cloudFormEl) {
      cloudFormEl.addEventListener('submit', handleCloudLoginSubmit);
    }
    if (toolModalEl) {
      toolModalEl.querySelectorAll('[data-tool-close]').forEach(function (el) {
        el.addEventListener('click', closeToolSheet);
      });
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        if (state.toolModalOpen) {
          e.preventDefault();
          closeToolSheet();
        } else if (state.cloudModalOpen) {
          e.preventDefault();
          closeCloudModal();
        } else if (state.searchOpen) {
          e.preventDefault();
          closeSearch();
        }
      } else if ((e.metaKey || e.ctrlKey) && String(e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        if (state.searchOpen) closeSearch();
        else openSearch();
      }
    }
    root.addEventListener('keydown', onKeyDown);

    function onGlobalProgress() {
      scheduleReactiveRefresh();
    }
    function onGlobalRole(e) {
      if (applyingMeRole) return;
      var nextRole = (e && e.detail && e.detail.role) ? e.detail.role : getUserRoleSafe();
      syncHeaderAndBadges();
      syncRoleControlInMe(nextRole);
    }
    root.addEventListener('sqx-native-progress', onGlobalProgress);
    root.addEventListener('sqx-quiz-progress', onGlobalProgress);
    root.addEventListener('sqx-srs-change', onGlobalProgress);
    root.addEventListener('sqx-community-change', onGlobalProgress);
    root.addEventListener('sqx-desk-queue', onGlobalProgress);
    root.addEventListener('sqx-native-role', onGlobalRole);

    function syncAvatarSurfaceInMe(isDark) {
      if (!state.mountedTabs.me) return;
      var avatarSlot = panes.me.querySelector('.sqx-m-profile-avatar');
      if (!avatarSlot) return;
      var daily = getDailyGoalsSafe();
      var cloud = getCloudStateSafe();
      var cloudUser = cloud.loggedIn && cloud.user ? cloud.user : null;
      var combinedXp = Math.max(Number(daily.xp) || 0, cloudUser ? (Number(cloudUser.xp) || 0) : 0);
      var tierInfo = resolveTierState(combinedXp);
      avatarSlot.innerHTML = renderProfileAvatarHtml(tierInfo, cloudUser, Boolean(isDark));
      wireBrandFallback(avatarSlot);
      var silkSlot = panes.me.querySelector('.sqx-m-profile-silk');
      if (silkSlot) {
        silkSlot.innerHTML = renderProfileSilkBannerSafe(tierInfo.level, Boolean(isDark), getUserRoleSafe());
      }
    }

    function onGlobalTheme(e) {
      var nextTheme = e && e.detail && e.detail.theme ? e.detail.theme : getThemeSafe();
      syncThemeControlInMe(nextTheme);
      syncAvatarSurfaceInMe(nextTheme === 'dark');
    }
    root.addEventListener('sqx-native-theme', onGlobalTheme);

    function onGlobalCloud(e) {
      state.cloudState = getCloudStateSafe(e && e.detail);
      scheduleReactiveRefresh();
    }
    root.addEventListener('sqx-cloud-auth', onGlobalCloud);

    /* 安全订阅应用内更新器 window.SQX_UPDATER */
    var unsubscribeUpdater = null;
    try {
      if (root.SQX_UPDATER && typeof root.SQX_UPDATER.subscribe === 'function') {
        var unsub = root.SQX_UPDATER.subscribe(function (nextState) {
          renderUpdateUi(nextState);
        });
        if (typeof unsub === 'function') unsubscribeUpdater = unsub;
      }
    } catch (_) {}

    /* 安全订阅云端账号引擎 window.SQX_CLOUD */
    var unsubscribeCloud = null;
    try {
      if (root.SQX_CLOUD && typeof root.SQX_CLOUD.subscribe === 'function') {
        var unsubCloud = root.SQX_CLOUD.subscribe(function (nextCloud) {
          state.cloudState = getCloudStateSafe(nextCloud);
          if (state.activeTab === 'me' && state.mountedTabs.me) {
            scheduleReactiveRefresh();
          }
        });
        if (typeof unsubCloud === 'function') unsubscribeCloud = unsubCloud;
      }
    } catch (_) {}

    /* 默认首屏挂载 Tab 1「今日」、同步顶栏徽标与更新通知条 */
    mountHubPane();
    syncHeaderAndBadges();
    renderUpdateUi(getUpdaterStateSafe());

    function destroy() {
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('sqx-native-progress', onGlobalProgress);
      root.removeEventListener('sqx-quiz-progress', onGlobalProgress);
      root.removeEventListener('sqx-srs-change', onGlobalProgress);
      root.removeEventListener('sqx-community-change', onGlobalProgress);
      root.removeEventListener('sqx-desk-queue', onGlobalProgress);
      root.removeEventListener('sqx-native-role', onGlobalRole);
      root.removeEventListener('sqx-native-theme', onGlobalTheme);
      root.removeEventListener('sqx-cloud-auth', onGlobalCloud);
      if (unsubscribeUpdater) {
        try { unsubscribeUpdater(); } catch (_) {}
        unsubscribeUpdater = null;
      }
      if (unsubscribeCloud) {
        try { unsubscribeCloud(); } catch (_) {}
        unsubscribeCloud = null;
      }
      if (state.toastTimer) clearTimeout(state.toastTimer);
      if (state.meRefreshRaf) cancelAnimationFrame(state.meRefreshRaf);
      if (state.tabPillHandle) {
        safeDestroyHandle(state.tabPillHandle);
        state.tabPillHandle = null;
      }
      if (state.toolHandle) {
        safeDestroyHandle(state.toolHandle);
        state.toolHandle = null;
      }
      Object.keys(state.expHandles).forEach(function (k) {
        safeDestroyHandle(state.expHandles[k]);
      });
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
      openQuestion: openQuestion,
      openStage: openStage,
      openCard: openCard,
      openLab: openLab,
      openReview: openReview,
      openModel: openModel,
      openStory: openStory,
      openPost: openPost,
      openHallOfFame: function () { openToolSheet('hof'); },
      openPlanner: function () { openToolSheet('planner'); },
      openSearch: openSearch,
      closeSearch: closeSearch,
      destroy: destroy,
    };
    activeInstance = instance;
    return instance;
  }

  root.SQX_MOBILE_APP = {
    mount: mount,
    switchTab: function (tabKey, params) {
      if (activeInstance && typeof activeInstance.switchTab === 'function') {
        activeInstance.switchTab(tabKey, params);
      }
    },
    openTab: function (tabKey, params) {
      if (activeInstance && typeof activeInstance.openTab === 'function') {
        activeInstance.openTab(tabKey, params);
      }
    },
    openQuestion: function (questionId) {
      if (activeInstance && typeof activeInstance.openQuestion === 'function') {
        activeInstance.openQuestion(questionId);
      }
    },
    openStage: function (stageId) {
      if (activeInstance && typeof activeInstance.openStage === 'function') {
        activeInstance.openStage(stageId);
      }
    },
    openCard: function (cardId) {
      if (activeInstance && typeof activeInstance.openCard === 'function') {
        activeInstance.openCard(cardId);
      }
    },
    openLab: function (labId) {
      if (activeInstance && typeof activeInstance.openLab === 'function') {
        activeInstance.openLab(labId);
      }
    },
    openReview: function (segmentKey) {
      if (activeInstance && typeof activeInstance.openReview === 'function') {
        activeInstance.openReview(segmentKey);
      }
    },
    openModel: function (modelKey) {
      if (activeInstance && typeof activeInstance.openModel === 'function') {
        activeInstance.openModel(modelKey);
      }
    },
    openStory: function (chapterId) {
      if (activeInstance && typeof activeInstance.openStory === 'function') {
        activeInstance.openStory(chapterId);
      }
    },
    openPost: function (postId) {
      if (activeInstance && typeof activeInstance.openPost === 'function') {
        activeInstance.openPost(postId);
      }
    },
    openHallOfFame: function () {
      if (activeInstance && typeof activeInstance.openHallOfFame === 'function') {
        activeInstance.openHallOfFame();
      }
    },
    openPlanner: function () {
      if (activeInstance && typeof activeInstance.openPlanner === 'function') {
        activeInstance.openPlanner();
      }
    },
    openSearch: function () {
      if (activeInstance && typeof activeInstance.openSearch === 'function') {
        activeInstance.openSearch();
      }
    },
    closeSearch: function () {
      if (activeInstance && typeof activeInstance.closeSearch === 'function') {
        activeInstance.closeSearch();
      }
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
