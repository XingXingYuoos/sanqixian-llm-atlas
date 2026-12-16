/* ============================================================================
   三七弦 · 弦音研究沙龙原生双端瀑布流与创作器 (shared/community-feed.js) v3.1 Liquid Glass
   导出契约：window.SQX_COMMUNITY_FEED = { mount(hostEl, opts) }
             -> { destroy, refresh, openPost, openComposer }
   数据依赖：window.SQX_COMMUNITY（优雅降级等待加载 + 监听 sqx-community-change 实时同步）
   产品工艺：Apple iOS 26 / macOS Tahoe Liquid Glass × 丝弦微图标 · 七机构色标快筛 · 丝弦共鸣物理
   ============================================================================ */
(function (root) {
  'use strict';

  /* ==================== 1. 常量与视觉回退配置 ==================== */
  var FALLBACK_CATEGORIES = [
    { id: 'all', label: '全部' },
    { id: 'interview', label: '面经复盘' },
    { id: 'arch', label: '架构深拆' },
    { id: 'arena', label: '手撕笔记' },
    { id: 'vram', label: '显存避坑' },
    { id: 'paper', label: '论文精读' },
    { id: 'frontier', label: '前沿动态' },
  ];

  var FALLBACK_THEMES = [
    { id: 'editorial-ivory',   label: '暖宣大字报', swatch: 'linear-gradient(135deg, #FAF8F4, #EDE5D5)' },
    { id: 'metric-duel',       label: '双栏对照卡', swatch: 'linear-gradient(135deg, #FFFFFF, #E5EAF4)' },
    { id: 'code-plate',        label: '精密代码板', swatch: 'linear-gradient(135deg, #151923, #0B0D12)' },
    { id: 'obsidian-silk',     label: '丝弦博物馆', swatch: 'linear-gradient(135deg, #161820, #3A3122)' },
    { id: 'arch-blueprint',    label: '架构白板图', swatch: 'linear-gradient(135deg, #F2F5FA, #D7E2F7)' },
    { id: 'interview-dossier', label: '面经手账卡', swatch: 'linear-gradient(135deg, #FBF9F5, #EEDCD5)' },
  ];

  var LAB_DARK_COLOR_MAP = {
    deepseek:  '#7CA0FF',
    openai:    '#34D399',
    qwen:      '#AE8EFF',
    alibaba:   '#AE8EFF',
    meta:      '#3ECAE8',
    anthropic: '#F3B652',
    claude:    '#F3B652',
    google:    '#F4776E',
    gemini:    '#F4776E',
    xai:       '#E0E5EE',
    grok:      '#E0E5EE',
  };

  var FALLBACK_LAB_FILTERS = [
    { id: 'deepseek',  name: 'DeepSeek',  hex: '#3961DF', ink: '#2546B2', dark: '#7CA0FF' },
    { id: 'openai',    name: 'OpenAI',    hex: '#139271', ink: '#0C6E54', dark: '#34D399' },
    { id: 'qwen',      name: 'Qwen',      hex: '#7048D6', ink: '#522FB0', dark: '#AE8EFF' },
    { id: 'meta',      name: 'Meta',      hex: '#0E84A2', ink: '#0A6178', dark: '#3ECAE8' },
    { id: 'anthropic', name: 'Anthropic', hex: '#D4881A', ink: '#935807', dark: '#F3B652' },
    { id: 'google',    name: 'Google',    hex: '#D1453D', ink: '#A82B24', dark: '#F4776E' },
    { id: 'xai',       name: 'xAI',       hex: '#2B303A', ink: '#1E222A', dark: '#E0E5EE' },
  ];

  var STRING_TIER_LEVEL_MAP = {
    '一弦': 1,
    '二弦': 2,
    '三弦': 3,
    '四弦': 4,
    '五弦': 5,
    '六弦': 6,
    '七弦': 7,
  };

  var TIER_RING_META = [
    { level: 1, short: '一弦', title: '启蒙学徒', light: 'linear-gradient(135deg, #647285, #495668)', dark: 'linear-gradient(135deg, #e2e8f0, #94a3b8)' },
    { level: 2, short: '二弦', title: '模型观察者', light: 'linear-gradient(135deg, #607999, #3f5878)', dark: 'linear-gradient(135deg, #a9c0da, #7693b5)' },
    { level: 3, short: '三弦', title: '架构解构师', light: 'linear-gradient(135deg, #0e84a2, #0a6178)', dark: 'linear-gradient(135deg, #3ecae8, #0e84a2)' },
    { level: 4, short: '四弦', title: '算子手撕者', light: 'linear-gradient(135deg, #0071e3, #005bbf)', dark: 'linear-gradient(135deg, #60a5fa, #2997ff)' },
    { level: 5, short: '五弦', title: '系统调优师', light: 'linear-gradient(135deg, #3961df, #2546b2)', dark: 'linear-gradient(135deg, #93b4ff, #5c82f0)' },
    { level: 6, short: '六弦', title: '推理架构师', light: 'linear-gradient(135deg, #a9823c, #7d5b20)', dark: 'linear-gradient(135deg, #e5c687, #b99247)' },
    { level: 7, short: '七弦', title: '首席研判者', light: 'linear-gradient(135deg, #c69a49, #8d6722, #1d1d1f)', dark: 'linear-gradient(135deg, #f3d99e, #d4b16a, #94a3b8)' },
  ];

  var RATIO_CYCLE = ['3/4', '4/5', '5/6', '1/1', '4/5', '3/4'];

  var QUICK_TAGS = ['#架构深拆', '#面经复盘', '#KV显存', '#手撕算子', '#MLA', '#MoE'];

  var INITIAL_BATCH_SIZE = 18;
  var INITIAL_BATCH_SIZE_COMPACT = 14;
  var LOAD_MORE_STEP = 18;

  var SUB_CHARS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ',
    's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ',
  };

  var SUP_CHARS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'T': 'ᵀ', 'V': 'ⱽ', 'i': 'ⁱ', 'n': 'ⁿ', '*': '∗',
  };

  /* ==================== 2. 通用工具与零裸 TeX 清洗 ==================== */
  function cssEsc(str) {
    var s = String(str == null ? '' : str);
    if (typeof root.CSS !== 'undefined' && typeof root.CSS.escape === 'function') {
      return root.CSS.escape(s);
    }
    return s.replace(/["\\\]\[]/g, '\\$&');
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function mapScript(str, table) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      out += table[ch] || ch;
    }
    return out;
  }

  function cleanPlainText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|boldsymbol|mathsf|mathtt)\{([^{}]*)\}/g, '$1');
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
      .replace(/\\approx\b/g, '≈')
      .replace(/\\pm\b/g, '±')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\rightarrow\b|\\to\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\in\b/g, '∈')
      .replace(/\\forall\b/g, '∀')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\Theta\b/g, 'Θ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\Lambda\b/g, 'Λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\Sigma\b/g, 'Σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\Omega\b/g, 'Ω')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\:|\\!/g, ' ')
      .replace(/\\\{/g, '{')
      .replace(/\\\}/g, '}');
    s = s.replace(/_\{([^{}]{1,8})\}/g, function (_, inner) {
      return mapScript(inner, SUB_CHARS);
    });
    s = s.replace(/\^\{([^{}]{1,8})\}/g, function (_, inner) {
      return mapScript(inner, SUP_CHARS);
    });
    s = s.replace(/_([0-9a-zA-Z])(?![a-zA-Z0-9_])/g, function (_, ch) {
      return SUB_CHARS[ch] || ('_' + ch);
    });
    s = s.replace(/\^([0-9+\-nTi*])(?![a-zA-Z0-9])/g, function (_, ch) {
      return SUP_CHARS[ch] || ('^' + ch);
    });
    return s;
  }

  function formatInlineProse(raw) {
    var cleaned = cleanPlainText(raw);
    var escaped = esc(cleaned);
    escaped = escaped.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/`([^`\n]+?)`/g, '<code>$1</code>');
    return escaped;
  }

  function renderProseParagraphs(raw) {
    if (Array.isArray(raw)) {
      return raw
        .map(function (p) { return String(p == null ? '' : p).trim(); })
        .filter(Boolean)
        .map(function (p) { return '<p>' + formatInlineProse(p) + '</p>'; })
        .join('');
    }
    var text = String(raw == null ? '' : raw).trim();
    if (!text) return '';
    var blocks = text.split(/\n{2,}|\r\n\r\n/);
    if (blocks.length === 1 && text.indexOf('\n') !== -1) {
      blocks = text.split(/\r?\n/);
    }
    return blocks
      .map(function (p) { return p.trim(); })
      .filter(Boolean)
      .map(function (p) {
        return '<p>' + formatInlineProse(p).replace(/\r?\n/g, '<br>') + '</p>';
      })
      .join('');
  }

  function isDarkTheme() {
    try {
      return document.documentElement.dataset.theme === 'dark';
    } catch (_) {
      return false;
    }
  }

  function haptic(name) {
    try {
      var h = root.SQX_HAPTICS;
      if (h && typeof h[name] === 'function') h[name]();
    } catch (_) {}
  }

  function playStringPluck(kind) {
    try {
      var h = root.SQX_HAPTICS;
      if (h && typeof h.playStringPluck === 'function') {
        h.playStringPluck(kind);
        return;
      }
      if (kind === 'like' && h && typeof h.pluck === 'function') {
        h.pluck();
        return;
      }
      if (kind === 'know' && h && typeof h.commitOk === 'function') {
        h.commitOk();
        return;
      }
      if (h && typeof h.tick === 'function') h.tick();
    } catch (_) {}
  }

  function playLikePluck() {
    playStringPluck('like');
  }

  function formatCount(n) {
    var num = Math.max(0, Number(n) || 0);
    if (num >= 10000) {
      return (num / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    }
    return String(Math.round(num));
  }

  function hashStr(str) {
    var s = String(str || '');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function firstChar(name) {
    var s = String(name || '').trim();
    if (!s) return '研';
    return s.charAt(0).toUpperCase();
  }

  /* ==================== 3. SQX_COMMUNITY 适配归一化 ==================== */
  function getApi() {
    return root.SQX_COMMUNITY && typeof root.SQX_COMMUNITY === 'object'
      ? root.SQX_COMMUNITY
      : null;
  }

  function getCategories(api) {
    var raw = api && Array.isArray(api.CATEGORIES) && api.CATEGORIES.length
      ? api.CATEGORIES
      : FALLBACK_CATEGORIES;
    var out = [];
    var seen = {};
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      var id;
      var label;
      if (typeof item === 'string') {
        id = (item === '发现' || item === '全部' || item === '全部研记') ? 'all' : item;
        label = item;
      } else if (item && typeof item === 'object') {
        id = String(item.id != null ? item.id : (item.key != null ? item.key : (item.value != null ? item.value : (item.label || item.name || ''))));
        label = String(item.label != null ? item.label : (item.name != null ? item.name : (item.title != null ? item.title : id)));
      }
      if (!label) continue;
      if (!id) id = (label === '发现' || label === '全部' || label === '全部研记') ? 'all' : label;
      if (id === 'all' && (label === '全部' || label === '全部研记' || label === '发现' || !label)) label = '全部';
      if (seen[id]) continue;
      seen[id] = true;
      out.push({ id: id, label: label });
    }
    if (!out.length) return FALLBACK_CATEGORIES.slice();
    return out;
  }

  function getAllCategoryId(cats) {
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === 'all' || cats[i].label === '全部研记' || cats[i].label === '发现' || cats[i].label === '全部' || cats[i].id === '发现') {
        return cats[i].id;
      }
    }
    return cats[0] ? cats[0].id : 'all';
  }

  function normalizeLabItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var id = String(raw.id || raw.key || '').trim().toLowerCase();
    var name = String(raw.name || raw.label || raw.title || '').trim();
    if (!id || id === 'all' || !name) return null;
    var fb = null;
    for (var i = 0; i < FALLBACK_LAB_FILTERS.length; i++) {
      if (FALLBACK_LAB_FILTERS[i].id === id) {
        fb = FALLBACK_LAB_FILTERS[i];
        break;
      }
    }
    var hex = String(raw.hex || raw.color || (fb ? fb.hex : '#3961DF'));
    var ink = String(raw.ink || (fb ? fb.ink : hex));
    var dark = String(raw.dark || LAB_DARK_COLOR_MAP[id] || (fb ? fb.dark : hex));
    return { id: id, name: name, hex: hex, ink: ink, dark: dark };
  }

  function getLabFilters(api) {
    var src = api && Array.isArray(api.LAB_FILTERS) && api.LAB_FILTERS.length
      ? api.LAB_FILTERS
      : FALLBACK_LAB_FILTERS;
    var out = [];
    var seen = {};
    for (var i = 0; i < src.length; i++) {
      var item = normalizeLabItem(src[i]);
      if (!item || seen[item.id]) continue;
      seen[item.id] = true;
      out.push(item);
    }
    return out.length ? out : FALLBACK_LAB_FILTERS.slice();
  }

  function resolvePostLab(post, labs) {
    if (!post) return null;
    if (post.lab && typeof post.lab === 'object') {
      var direct = normalizeLabItem(post.lab);
      if (direct) return direct;
    }
    var blob = [
      post.title,
      post.coverKicker,
      post.coverHeadline,
      Array.isArray(post.tags) ? post.tags.join(' ') : '',
      post.linkedRoute && typeof post.linkedRoute === 'object' ? (post.linkedRoute.id + ' ' + post.linkedRoute.label) : String(post.linkedRoute || ''),
    ].join(' ').toLowerCase();
    var pickId = '';
    if (/deepseek|mla|grpo|r1/.test(blob)) pickId = 'deepseek';
    else if (/openai|\bgpt\b|gpt-|o1|o3|o4/.test(blob)) pickId = 'openai';
    else if (/qwen|通义|alibaba|gspo/.test(blob)) pickId = 'qwen';
    else if (/\bmeta\b|llama/.test(blob)) pickId = 'meta';
    else if (/anthropic|claude/.test(blob)) pickId = 'anthropic';
    else if (/google|gemini|deepmind|chinchilla/.test(blob)) pickId = 'google';
    else if (/\bxai\b|grok/.test(blob)) pickId = 'xai';
    if (!pickId) return null;
    var list = Array.isArray(labs) && labs.length ? labs : FALLBACK_LAB_FILTERS;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === pickId) return list[i];
    }
    return null;
  }

  function resolvePostModuleTag(post) {
    if (post && typeof post.moduleTag === 'string' && post.moduleTag.trim()) {
      return cleanPlainText(post.moduleTag.trim());
    }
    var route = getLinkedRoute(post);
    var rt = route && typeof route === 'object' ? String(route.type || '').toLowerCase() : String(route || '').toLowerCase();
    if (rt.indexOf('operator') !== -1 || rt.indexOf('arena') !== -1) return '算子台';
    if (rt.indexOf('interview') !== -1) return '面经考场';
    if (rt.indexOf('lab') !== -1 || rt.indexOf('vram') !== -1) return '显存演算';
    if (rt.indexOf('model') !== -1 || rt.indexOf('kb') !== -1 || rt.indexOf('atlas') !== -1) return '架构解剖';
    if (rt.indexOf('story') !== -1 || rt.indexOf('stories') !== -1) return '深潜专论';
    var cat = String((post && post.category) || '').toLowerCase();
    if (cat === 'arena') return '算子台';
    if (cat === 'arch') return '架构解剖';
    if (cat === 'interview') return '面经考场';
    if (cat === 'vram') return '显存演算';
    if (cat === 'paper') return '深潜专论';
    if (cat === 'frontier') return '前沿雷达';
    return '';
  }

  function getThemes(api) {
    var src = api && (api.COVER_THEMES || api.THEMES || api.POSTER_THEMES);
    var out = [];
    if (Array.isArray(src) && src.length) {
      for (var i = 0; i < src.length && out.length < 6; i++) {
        var t = src[i];
        if (typeof t === 'string') {
          var fb = FALLBACK_THEMES[i % FALLBACK_THEMES.length];
          out.push({ id: t, label: t, swatch: fb.swatch });
        } else if (t && typeof t === 'object') {
          var tid = String(t.id || t.key || t.name || ('theme-' + i));
          var tlabel = String(t.label || t.name || t.title || tid);
          var sw = t.swatch || t.gradient || t.bg || t.accent || t.color || FALLBACK_THEMES[i % FALLBACK_THEMES.length].swatch;
          out.push({ id: tid, label: tlabel, swatch: sw });
        }
      }
    } else if (src && typeof src === 'object') {
      var keys = Object.keys(src);
      for (var k = 0; k < keys.length && out.length < 6; k++) {
        var key = keys[k];
        var val = src[key];
        var fb2 = FALLBACK_THEMES[k % FALLBACK_THEMES.length];
        if (val && typeof val === 'object') {
          out.push({
            id: key,
            label: String(val.label || val.name || key),
            swatch: val.swatch || val.gradient || val.bg || val.accent || val.color || fb2.swatch,
          });
        } else {
          out.push({ id: key, label: key, swatch: fb2.swatch });
        }
      }
    }
    return out.length >= 3 ? out : FALLBACK_THEMES.slice();
  }

  function normalizeThemeKey(theme) {
    var t = String(theme || '').toLowerCase();
    if (/porcelain|paper|light|ivory/.test(t)) return 'porcelain';
    if (/emerald|jade|green|teal|openai/.test(t)) return 'emerald';
    if (/indigo|cobalt|blue|deepseek/.test(t)) return 'indigo';
    if (/amber|gold|orange|warm|anthropic/.test(t)) return 'amber';
    if (/violet|purple|iris|qwen|rose|crimson/.test(t)) return 'violet';
    return 'obsidian';
  }

  function resolveTierLevel(rawTier, nameSeed) {
    if (typeof rawTier === 'number' && Number.isFinite(rawTier)) {
      return Math.max(1, Math.min(7, Math.round(rawTier)));
    }
    var rawStr = String(rawTier || '').trim();
    if (STRING_TIER_LEVEL_MAP[rawStr]) {
      return STRING_TIER_LEVEL_MAP[rawStr];
    }
    var cnMatch = rawStr.match(/([一二三四五六七]弦)/);
    if (cnMatch && STRING_TIER_LEVEL_MAP[cnMatch[1]]) {
      return STRING_TIER_LEVEL_MAP[cnMatch[1]];
    }
    var s = rawStr.toUpperCase();
    var parsed = Number(s);
    if (s && Number.isFinite(parsed) && parsed >= 1 && parsed <= 7) {
      return Math.round(parsed);
    }
    if (s === 'OFFICIAL') return 7;
    if (s === 'LIFETIME') return 7;
    if (s === 'PRO' || s === 'VIP' || s === 'EXPERT') {
      return 5 + (hashStr(nameSeed) % 3); // 5..7 高阶环色
    }
    if (s === 'FREE' || s === 'MEMBER' || !s) {
      return 2 + (hashStr(nameSeed) % 3); // 2..4 进阶环色
    }
    return 3;
  }

  function resolveStringTierShort(rawTier, tierMeta) {
    var rawStr = String(rawTier || '').trim();
    if (STRING_TIER_LEVEL_MAP[rawStr]) return rawStr;
    var cnMatch = rawStr.match(/([一二三四五六七]弦)/);
    if (cnMatch && STRING_TIER_LEVEL_MAP[cnMatch[1]]) return cnMatch[1];
    return (tierMeta && tierMeta.short) ? tierMeta.short : '三弦';
  }

  function resolveTierBadge(rawTier, tierMeta) {
    var rawStr = String(rawTier || '').trim();
    if (STRING_TIER_LEVEL_MAP[rawStr]) {
      return { label: rawStr, cls: 'is-string-tier' };
    }
    var s = rawStr.toUpperCase();
    if (s === 'OFFICIAL') return { label: '官方观测', cls: 'is-official' };
    if (s === 'LIFETIME') return { label: '七弦 · 终身', cls: 'is-lifetime' };
    if (s === 'PRO' || s === 'VIP' || s === 'EXPERT') {
      return { label: (tierMeta && tierMeta.short ? tierMeta.short : '五弦'), cls: 'is-string-tier' };
    }
    return { label: (tierMeta && tierMeta.short) ? tierMeta.short : '三弦', cls: 'is-std' };
  }

  function getTierMeta(level) {
    var lv = Math.max(1, Math.min(7, Math.round(Number(level) || 3)));
    if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.getTier === 'function') {
      try {
        var t = root.SQX_AVATAR_RING.getTier(lv);
        if (t) {
          var g = isDarkTheme() ? (t.darkGrad || t.grad) : t.grad;
          var ring = Array.isArray(g) && g.length >= 2
            ? 'linear-gradient(135deg, ' + g.join(', ') + ')'
            : TIER_RING_META[lv - 1].light;
          return {
            level: lv,
            short: t.short || TIER_RING_META[lv - 1].short,
            title: t.title || TIER_RING_META[lv - 1].title,
            ring: ring,
          };
        }
      } catch (_) {}
    }
    var m = TIER_RING_META[lv - 1] || TIER_RING_META[2];
    return {
      level: lv,
      short: m.short,
      title: m.title,
      ring: isDarkTheme() ? m.dark : m.light,
    };
  }

  function getAuthor(post) {
    if (!post) return { name: '三七弦研友', initial: '研', tier: 3, rawTier: '三弦', tierLabel: '三弦', isPro: false, role: '', photoUrl: '' };
    var a = post.author;
    if (a && typeof a === 'object') {
      var name = String(a.name || a.nickname || a.handle || post.authorName || '三七弦研友');
      var rawTierOrig = a.tier != null ? a.tier : (a.level != null ? a.level : post.authorTier);
      var rawTierText = String(rawTierOrig || '').trim();
      var rawUpper = rawTierText.toUpperCase();
      var tierLevel = resolveTierLevel(rawTierOrig, name);
      var tierMeta = getTierMeta(tierLevel);
      var isPro = rawUpper === 'PRO' || rawUpper === 'LIFETIME' || rawUpper === 'OFFICIAL' || tierLevel >= 5;
      return {
        name: name,
        initial: String(a.initial || firstChar(name)),
        tier: tierLevel,
        rawTier: rawTierText || 'FREE',
        tierLabel: resolveStringTierShort(rawTierOrig, tierMeta),
        isPro: isPro,
        role: String(a.role || a.badge || a.title || a.bio || post.authorRole || ''),
        photoUrl: String(a.photoUrl || a.avatar || ''),
      };
    }
    var sName = String(typeof a === 'string' && a ? a : (post.authorName || '三七弦研友'));
    var sRawTierOrig = post.authorTier != null ? post.authorTier : post.tier;
    var sRawText = String(sRawTierOrig || '').trim();
    var sUpper = sRawText.toUpperCase();
    var sTierLevel = resolveTierLevel(sRawTierOrig, sName);
    var sTierMeta = getTierMeta(sTierLevel);
    return {
      name: sName,
      initial: String(post.authorInitial || firstChar(sName)),
      tier: sTierLevel,
      rawTier: sRawText || 'FREE',
      tierLabel: resolveStringTierShort(sRawTierOrig, sTierMeta),
      isPro: sUpper === 'PRO' || sUpper === 'LIFETIME' || sUpper === 'OFFICIAL' || sTierLevel >= 5,
      role: String(post.authorRole || ''),
      photoUrl: '',
    };
  }

  function getTags(post) {
    var raw = post && Array.isArray(post.tags) ? post.tags : [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var tag = cleanPlainText(raw[i]).replace(/^#+/, '').trim();
      if (tag) out.push(tag);
    }
    return out;
  }

  function getSlides(post) {
    if (post && Array.isArray(post.slides) && post.slides.length) {
      return post.slides;
    }
    return [
      {
        title: post && (post.coverHeadline || post.title) || '深度笔记',
        headline: post && (post.coverHeadline || post.title) || '',
        metric: post && post.coverMetric || '',
        body: post && (post.summary || post.body || post.content) || '',
      },
    ];
  }

  function getComments(post) {
    if (post && Array.isArray(post.comments)) return post.comments;
    return [];
  }

  function getLikeCount(post) {
    if (!post) return 0;
    if (typeof post.likes === 'number') return post.likes;
    if (typeof post.likeCount === 'number') return post.likeCount;
    return 0;
  }

  function getSaveCount(post) {
    if (!post) return 0;
    if (typeof post.saves === 'number') return post.saves;
    if (typeof post.saveCount === 'number') return post.saveCount;
    if (typeof post.bookmarks === 'number') return post.bookmarks;
    return 0;
  }

  function getCategoryLabel(post, cats) {
    var raw = post && (post.categoryLabel || post.category || '');
    if (!raw) return '';
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === raw || cats[i].label === raw) return cats[i].label;
    }
    return String(raw);
  }

  function getLinkedRoute(post) {
    if (!post) return null;
    var raw = post.linkedRoute != null ? post.linkedRoute : (post.resourceRoute != null ? post.resourceRoute : (post.linkRoute != null ? post.linkRoute : post.route));
    if (!raw) return null;
    if (typeof raw === 'object') return raw;
    var s = String(raw).trim();
    return s || null;
  }

  function getLinkedKicker(route) {
    var t = route && typeof route === 'object' ? String(route.type || '').toLowerCase() : String(route || '').toLowerCase();
    if (t.indexOf('interview') !== -1) return '关联面经 · 点击直达';
    if (t.indexOf('operator') !== -1 || t.indexOf('arena') !== -1) return '关联手撕算子 · 点击直达';
    if (t.indexOf('lab') !== -1 || t.indexOf('vram') !== -1) return '关联显存实验 · 点击直达';
    if (t.indexOf('model') !== -1 || t.indexOf('kb') !== -1 || t.indexOf('atlas') !== -1) return '关联模型图鉴 · 点击直达';
    if (t.indexOf('story') !== -1 || t.indexOf('stories') !== -1) return '关联研发故事 · 点击直达';
    return '关联算子 / 模型 / 面经';
  }

  function getLinkedLabel(post, route) {
    if (route && typeof route === 'object' && route.label) {
      return cleanPlainText(route.label);
    }
    var explicit = post && (post.linkedLabel || post.linkedTitle || post.resourceLabel || post.resourceTitle || '');
    if (explicit) return cleanPlainText(explicit);
    var rStr = typeof route === 'string' ? route : (route && route.type ? String(route.type) : '');
    if (!rStr) return '';
    if (rStr.indexOf('arena') !== -1 || rStr.indexOf('operator') !== -1) return '前往手撕算子判题台实战演练';
    if (rStr.indexOf('interview') !== -1) return '前往大厂真题面经考场对照采分点';
    if (rStr.indexOf('lab') !== -1 || rStr.indexOf('vram') !== -1) return '前往显存与 Roofline 交互实验室演算';
    if (rStr.indexOf('kb') !== -1 || rStr.indexOf('atlas') !== -1 || rStr.indexOf('model') !== -1) return '前往 154 模型架构图鉴展开组件解剖';
    if (rStr.indexOf('story') !== -1 || rStr.indexOf('stories') !== -1) return '前往研发故事集阅读原始决策现场';
    return '打开三七弦对应深潜工作台';
  }

  function parseAspectSpec(post, idx) {
    var raw = post && (post.aspectRatio || post.coverAspect || post.aspect || post.ratio);
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0.4 && raw < 2.2) {
      return { css: raw.toFixed(3), heightFactor: 1 / raw };
    }
    if (typeof raw === 'string' && raw.trim()) {
      var m = raw.trim().match(/^(\d+(?:\.\d+)?)\s*[/:\s]\s*(\d+(?:\.\d+)?)$/);
      if (m) {
        var w = parseFloat(m[1]);
        var h = parseFloat(m[2]);
        if (w > 0 && h > 0) {
          var ratio = Math.max(0.55, Math.min(1.6, w / h));
          return { css: w + ' / ' + h, heightFactor: 1 / ratio };
        }
      }
      if (raw === 'tall' || raw === 'portrait') return { css: '3 / 4', heightFactor: 1.333 };
      if (raw === 'square') return { css: '1 / 1', heightFactor: 1.0 };
      if (raw === 'wide' || raw === 'landscape') return { css: '4 / 3', heightFactor: 0.75 };
    }
    var pick = RATIO_CYCLE[(hashStr(post && post.id) + idx) % RATIO_CYCLE.length];
    if (pick === '3/4') return { css: '3 / 4', heightFactor: 1.333 };
    if (pick === '5/6') return { css: '5 / 6', heightFactor: 1.2 };
    if (pick === '1/1') return { css: '1 / 1', heightFactor: 1.0 };
    return { css: '4 / 5', heightFactor: 1.25 };
  }

  /* ==================== 4. 精工暖金穿弦矢量图标（方案 A+）与微型头像 ==================== */
  var ICONS = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path class="sqx-silk-stroke" d="M7.8 8.3a3.9 3.9 0 0 1 4.2-1.1" stroke-width="1.2" opacity="0.72"/><path d="M19.8 19.8l-3.9-3.9"/></svg>',
    filter: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6.5h2.4M12.1 6.5h8.4" stroke-width="1.55" opacity="0.86"/><path d="M3.5 12h8.4M18.3 12h2.2" stroke-width="1.75"/><path d="M3.5 17.5h4M13.7 17.5h6.8" stroke-width="1.55" opacity="0.86"/><circle class="sqx-silk-fill" cx="9" cy="6.5" r="2.05" stroke="none"/><circle class="sqx-silk-fill" cx="15.1" cy="12" r="2.15" stroke="none"/><circle class="sqx-silk-fill" cx="10.6" cy="17.5" r="2.05" stroke="none"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    resonanceOutline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="sqx-silk-stroke" d="M3.6 7.3C6.4 4.8 9.2 4.8 12 7.3C14.8 9.8 17.6 9.8 20.4 7.3" stroke-width="1.35" opacity="0.86"/><path d="M2.5 12C4.89 9.23 7.33 8.59 9.79 10.09M14.21 13.91C16.67 15.41 19.11 14.77 21.5 12" stroke-width="1.75"/><path class="sqx-silk-stroke" d="M3.6 16.7C6.4 14.2 9.2 14.2 12 16.7C14.8 19.2 17.6 19.2 20.4 16.7" stroke-width="1.35" opacity="0.86"/><circle class="sqx-silk-stroke" cx="12" cy="12" r="1.8" fill="none" stroke-width="1.4"/></svg>',
    resonanceFilled: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle class="sqx-silk-stroke" cx="12" cy="12" r="5.3" stroke-width="1.05" opacity="0.32"/><path class="sqx-silk-stroke" d="M3.3 7.1C6.2 4.5 9.1 4.5 12 7.1C14.9 9.7 17.8 9.7 20.7 7.1" stroke-width="1.35" opacity="0.78"/><path d="M2.2 12C5.4 8.0 8.7 8.0 12 12C15.3 16.0 18.6 16.0 21.8 12" stroke-width="2.05"/><path class="sqx-silk-stroke" d="M3.3 16.9C6.2 14.3 9.1 14.3 12 16.9C14.9 19.5 17.8 19.5 20.7 16.9" stroke-width="1.35" opacity="0.78"/><circle cx="12" cy="12" r="2.35" fill="var(--xhs-cinnabar, #b04132)" stroke="none"/></svg>',
    resonanceBurst: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="14" stroke-width="1.5" stroke-opacity="0.34"/><path d="M8 20.5C16 12.8 24 12.8 32 20.5C40 28.2 48 28.2 56 20.5" stroke-width="2.15" stroke-opacity="0.80"/><path d="M5 32C14 21.2 23 21.2 32 32C41 42.8 50 42.8 59 32" stroke-width="3.15"/><path d="M8 43.5C16 35.8 24 35.8 32 43.5C40 51.2 48 51.2 56 43.5" stroke-width="2.15" stroke-opacity="0.80"/><circle cx="32" cy="32" r="4.3" fill="var(--xhs-cinnabar, #b04132)" stroke="#f6e3b4" stroke-width="1.4"/></svg>',
    bookmarkOutline: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.8 4h12.4a1.6 1.6 0 0 1 1.6 1.6v15L12 16l-7.8 4.6v-15A1.6 1.6 0 0 1 5.8 4Z" stroke-width="1.65"/><line class="sqx-silk-stroke" x1="9" y1="7.4" x2="9" y2="12.6" stroke-width="1.1" opacity="0.76"/><line class="sqx-silk-stroke" x1="12" y1="6.8" x2="12" y2="13.4" stroke-width="1.4" opacity="0.96"/><line class="sqx-silk-stroke" x1="15" y1="7.4" x2="15" y2="12.6" stroke-width="1.1" opacity="0.76"/></svg>',
    bookmarkFilled: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.8 3.6h12.4a2 2 0 0 1 2 2v15.2a.6.6 0 0 1-.91.51L12 16.95l-7.29 4.36a.6.6 0 0 1-.91-.51V5.6a2 2 0 0 1 2-2ZM9 6.9a.55.55 0 0 1 .55.55v5a.55.55 0 0 1-1.1 0v-5A.55.55 0 0 1 9 6.9ZM12 6.2a.7.7 0 0 1 .7.7v6.2a.7.7 0 0 1-1.4 0V6.9a.7.7 0 0 1 .7-.7ZM15 6.9a.55.55 0 0 1 .55.55v5a.55.55 0 0 1-1.1 0v-5a.55.55 0 0 1 .55-.55Z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-width="1.65" d="M12 4.1 C7.2 4.1 3.5 7.3 3.5 11.2 C3.5 13.0 4.3 14.6 5.6 15.8 L4.5 19.6 L8.6 18.0 C9.7 18.3 10.8 18.5 12 18.5 C16.8 18.5 20.5 15.3 20.5 11.2 C20.5 7.3 16.8 4.1 12 4.1 Z"/><path stroke-width="1.65" d="M7.6 7.5 Q10.0 11.2 11.4 15.2"/><path class="sqx-silk-stroke" stroke-width="1.55" d="M15.4 7.4 Q11.8 11.0 9.6 15.2"/><path class="sqx-silk-stroke" stroke-width="1.18" opacity="0.84" d="M17.2 9.6 Q14.0 12.4 12.4 15.2"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    share: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
    chevLeft: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    chevRight: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="12" height="12" rx="2.5"/><path d="M10 20h8a2 2 0 0 0 2-2v-8"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" stroke-width="1.65"/><path d="M19.8 19.8l-3.9-3.9" stroke-width="1.75"/><line class="sqx-silk-stroke" x1="8.6" y1="8.1" x2="8.6" y2="13.5" stroke-width="1.1" opacity="0.76"/><line class="sqx-silk-stroke" x1="10.8" y1="7.3" x2="10.8" y2="14.3" stroke-width="1.35" opacity="0.96"/><line class="sqx-silk-stroke" x1="13" y1="8.1" x2="13" y2="13.5" stroke-width="1.1" opacity="0.76"/></svg>',
  };

  function renderTierAvatar(author, sizePx) {
    var sz = sizePx || 22;
    var tier = getTierMeta(author.tier);
    var inner = author.photoUrl
      ? '<img src="' + esc(author.photoUrl) + '" alt="' + esc(author.name) + '" loading="lazy">'
      : esc(author.initial || firstChar(author.name));
    return (
      '<span class="sqx-xhs-avatar" style="--av-size:' + sz + 'px;--av-ring:' + tier.ring + '" title="' + esc(tier.short + ' · ' + tier.title) + '">' +
        '<span class="sqx-xhs-avatar-core">' + inner + '</span>' +
      '</span>'
    );
  }

  /* ==================== 5. 封面与轮播安全渲染（兼容 F1 引擎与内置回退） ==================== */
  function renderFallbackPoster(post, cats) {
    var themeCls = 'is-theme-' + normalizeThemeKey(post && (post.coverTheme || post.theme));
    var catLabel = getCategoryLabel(post, cats) || '深度研记';
    var metric = cleanPlainText(post && post.coverMetric || '');
    var headline = cleanPlainText(post && (post.coverHeadline || post.title) || '输入标题，实时预览封面');
    var author = getAuthor(post);
    return (
      '<div class="sqx-xhs-fb-poster ' + themeCls + '">' +
        '<div class="sqx-xhs-fb-poster-top">' +
          '<span class="sqx-xhs-fb-poster-kicker">' + esc(catLabel) + '</span>' +
          '<span class="sqx-xhs-fb-poster-brand">SQX</span>' +
        '</div>' +
        '<div class="sqx-xhs-fb-poster-mid">' +
          (metric ? '<span class="sqx-xhs-fb-poster-metric">' + esc(metric) + '</span>' : '') +
          '<div class="sqx-xhs-fb-poster-headline">' + esc(headline) + '</div>' +
        '</div>' +
        '<div class="sqx-xhs-fb-poster-foot">' +
          '<span>' + esc(author.name) + '</span>' +
          '<span class="sqx-xhs-fb-poster-strings" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderFallbackSlide(slide, post, idx, total) {
    var themeCls = 'is-theme-' + normalizeThemeKey(post && (post.coverTheme || post.theme));
    var sTitle = cleanPlainText((slide && (slide.title || slide.headline || slide.heading)) || (post && post.title) || ('第 ' + (idx + 1) + ' 页'));
    var sMetric = cleanPlainText((slide && (slide.metric || slide.kpi || slide.stat)) || (idx === 0 && post && post.coverMetric) || '');
    var sBody = cleanPlainText((slide && (slide.body || slide.text || slide.content || slide.caption || slide.summary)) || '');
    var bullets = slide && Array.isArray(slide.points || slide.bullets) ? (slide.points || slide.bullets) : null;
    return (
      '<div class="sqx-xhs-fallback-slide ' + themeCls + '">' +
        '<div class="sqx-xhs-fb-poster-top">' +
          '<span class="sqx-xhs-fs-step">SLIDE ' + (idx + 1) + ' / ' + total + '</span>' +
          '<span class="sqx-xhs-fb-poster-brand">三七弦研记</span>' +
        '</div>' +
        '<div class="sqx-xhs-fb-poster-mid">' +
          (sMetric ? '<span class="sqx-xhs-fb-poster-metric">' + esc(sMetric) + '</span>' : '') +
          '<h3 class="sqx-xhs-fs-title">' + esc(sTitle) + '</h3>' +
          (bullets && bullets.length
            ? '<ul class="sqx-xhs-fs-bullets">' + bullets.map(function (b) { return '<li>' + esc(cleanPlainText(b)) + '</li>'; }).join('') + '</ul>'
            : (sBody ? '<p class="sqx-xhs-fs-body">' + esc(sBody) + '</p>' : '')) +
        '</div>' +
        '<div class="sqx-xhs-fb-poster-foot">' +
          '<span>' + esc(cleanPlainText(post && post.title || '')) + '</span>' +
          '<span class="sqx-xhs-fb-poster-strings" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderCoverIntoHtml(api, post, cats) {
    if (api && typeof api.renderCoverCard === 'function') {
      try {
        var res = api.renderCoverCard(post);
        if (typeof res === 'string' && res.trim()) {
          return { html: res, node: null };
        }
        if (res && typeof res === 'object' && res.nodeType === 1) {
          return { html: '', node: res };
        }
      } catch (_) {}
    }
    return { html: renderFallbackPoster(post, cats), node: null };
  }

  function renderSlideIntoNode(api, slide, post, idx, total) {
    var wrap = document.createElement('div');
    wrap.className = 'sqx-xhs-slide-inner';
    if (api && typeof api.renderCarouselSlide === 'function') {
      try {
        var res = api.renderCarouselSlide(slide, post, idx);
        if (typeof res === 'string' && res.trim()) {
          wrap.innerHTML = res;
          return wrap;
        }
        if (res && typeof res === 'object' && res.nodeType === 1) {
          wrap.appendChild(res);
          return wrap;
        }
      } catch (_) {}
    }
    wrap.innerHTML = renderFallbackSlide(slide, post, idx, total);
    return wrap;
  }

  /* ==================== 6. 主挂载实现 SQX_COMMUNITY_FEED.mount ==================== */
  function mount(hostEl, opts) {
    if (!hostEl) {
      return {
        destroy: function () {},
        refresh: function () {},
        openPost: function () {},
        openComposer: function () {},
      };
    }

    var cfg = opts && typeof opts === 'object' ? opts : {};
    var destroyed = false;
    var shellParent = hostEl.closest ? hostEl.closest('.sqx-m-shell') : null;
    var overlayRoot = shellParent || document.body;
    var isInShell = Boolean(shellParent);

    var state = {
      category: cfg.initialCategory || 'all',
      lab: cfg.initialLab || 'all',
      path: cfg.initialPath || 'all',
      savedOnly: false,
      query: cfg.initialQuery || '',
      sort: 'default',
      colCount: cfg.compact ? 2 : 3,
      visibleLimit: cfg.compact ? INITIAL_BATCH_SIZE_COMPACT : INITIAL_BATCH_SIZE,
      mobileFilterOpen: false,
      activePostId: null,
      activeSlideIdx: 0,
      composerOpen: false,
    };
    var lastCompact = Boolean(cfg.compact);

    var FALLBACK_ROLE_FILTERS = [
      { id: 'beginner', label: '零基础入门', short: '入门', color: '#139271', ink: '#0C6E54', dark: '#4ADEB4' },
      { id: 'engineer', label: '应用与系统工程', short: '工程', color: '#3961DF', ink: '#2546B2', dark: '#82A8FF' },
      { id: 'researcher', label: '算法深研与架构', short: '算法', color: '#7048D6', ink: '#522FB0', dark: '#B695FF' },
      { id: 'product', label: 'AI 产品与决策', short: '产品', color: '#D4881A', ink: '#935807', dark: '#F7C266' }
    ];

    function getRoleFilters(api) {
      return (api && Array.isArray(api.ROLE_FILTERS) && api.ROLE_FILTERS.length)
        ? api.ROLE_FILTERS
        : FALLBACK_ROLE_FILTERS;
    }

    var localSrsSet = Object.create(null);

    function checkPostInSrs(api, postId) {
      if (!postId) return false;
      if (api && typeof api.isPostInSrs === 'function') {
        try {
          if (api.isPostInSrs(postId)) return true;
        } catch (_) {}
      }
      return Boolean(localSrsSet[postId]);
    }

    var rootEl = document.createElement('div');
    rootEl.className = 'sqx-xhs-root' + (cfg.compact ? ' is-compact' : '');

    rootEl.innerHTML =
      '<div class="sqx-xhs-discovery">' +
        '<div class="sqx-xhs-topbar">' +
          '<div class="sqx-xhs-search-wrap">' +
            '<span class="sqx-xhs-search-ico">' + ICONS.search + '</span>' +
            '<input type="search" class="sqx-xhs-search-input" placeholder="搜研记、模型架构、算子或 #标签…" aria-label="搜索弦音社区研记" autocomplete="off" spellcheck="false">' +
            '<button type="button" class="sqx-xhs-search-clear" aria-label="清空搜索" hidden>×</button>' +
          '</div>' +
          '<div class="sqx-xhs-sort-seg" role="tablist" aria-label="排序方式">' +
            '<button type="button" class="sqx-xhs-sort-btn is-active" data-xhs-sort="default" role="tab" aria-selected="true">推荐</button>' +
            '<button type="button" class="sqx-xhs-sort-btn" data-xhs-sort="hot" role="tab" aria-selected="false">热门</button>' +
            '<button type="button" class="sqx-xhs-sort-btn" data-xhs-sort="latest" role="tab" aria-selected="false">最新</button>' +
          '</div>' +
          '<button type="button" class="sqx-xhs-compose-btn" data-comm-action="compose">' +
            '<span class="sqx-xhs-compose-plus" aria-hidden="true">' + ICONS.plus + '</span><span>发研记</span>' +
          '</button>' +
        '</div>' +
        '<div class="sqx-xhs-cat-bar">' +
          '<div class="sqx-xhs-cat-row" role="tablist" aria-label="研记分区"></div>' +
          '<button type="button" class="sqx-xhs-filter-toggle" data-xhs-filter-toggle="1" aria-expanded="false" aria-label="筛选学习路径与前沿机构">' +
            ICONS.filter +
            '<span>筛选</span>' +
            '<span class="sqx-xhs-filter-indicator" aria-hidden="true" hidden></span>' +
          '</button>' +
        '</div>' +
        '<div class="sqx-xhs-lab-collapse" data-xhs-lab-collapse="1">' +
          '<div class="sqx-xhs-lab-collapse-inner">' +
            '<div class="sqx-xhs-lab-row" role="tablist" aria-label="学习路径与前沿机构筛选"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sqx-xhs-filter-bar" hidden>' +
        '<span class="sqx-xhs-filter-label"></span>' +
        '<button type="button" class="sqx-xhs-filter-reset">清除筛选</button>' +
      '</div>' +
      '<div class="sqx-xhs-stage"></div>';

    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    var searchInput = rootEl.querySelector('.sqx-xhs-search-input');
    var searchClear = rootEl.querySelector('.sqx-xhs-search-clear');
    var catRow = rootEl.querySelector('.sqx-xhs-cat-row');
    var filterToggleBtn = rootEl.querySelector('.sqx-xhs-filter-toggle');
    var filterIndicatorEl = rootEl.querySelector('.sqx-xhs-filter-indicator');
    var labCollapseEl = rootEl.querySelector('.sqx-xhs-lab-collapse');
    var labRow = rootEl.querySelector('.sqx-xhs-lab-row');
    var filterBar = rootEl.querySelector('.sqx-xhs-filter-bar');
    var filterLabel = rootEl.querySelector('.sqx-xhs-filter-label');
    var filterResetBtn = rootEl.querySelector('.sqx-xhs-filter-reset');
    var stageEl = rootEl.querySelector('.sqx-xhs-stage');

    if (state.query && searchInput) {
      searchInput.value = state.query;
      if (searchClear) searchClear.hidden = false;
    }

    var detailOverlay = null;
    var composeOverlay = null;
    var toastEl = null;
    var toastTimer = null;
    var searchDebounce = null;
    var readyPollTimer = null;
    var readyPollTries = 0;
    var resizeObserver = null;
    var loadMoreObserver = null;
    var loadMoreRaf = null;
    var feedRenderCtx = null;

    /* -------------------- Toast 反馈 -------------------- */
    function notify(msg) {
      if (!msg) return;
      if (typeof cfg.showToast === 'function') {
        try {
          cfg.showToast(msg);
          return;
        } catch (_) {}
      }
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.className = 'sqx-xhs-toast' + (isInShell ? ' is-in-shell' : '');
        toastEl.setAttribute('role', 'status');
        overlayRoot.appendChild(toastEl);
      }
      toastEl.textContent = msg;
      toastEl.classList.add('is-show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        if (toastEl) toastEl.classList.remove('is-show');
      }, 2100);
    }

    /* -------------------- 视口与列数响应 -------------------- */
    function isMobileMode() {
      if (cfg.compact === true) return true;
      var w = hostEl.clientWidth || root.innerWidth || 1280;
      return w < 720;
    }

    function getInitialBatchSize() {
      return isMobileMode() ? INITIAL_BATCH_SIZE_COMPACT : INITIAL_BATCH_SIZE;
    }

    function resetVisibleLimit() {
      state.visibleLimit = getInitialBatchSize();
    }

    function findScrollContainer(el) {
      var node = el;
      while (node && node !== document.body && node !== document.documentElement) {
        try {
          var st = root.getComputedStyle ? root.getComputedStyle(node) : null;
          if (st && (st.overflowY === 'auto' || st.overflowY === 'scroll')) {
            return node;
          }
        } catch (_) {}
        node = node.parentElement;
      }
      return null;
    }

    function disconnectLoadMoreObserver() {
      if (loadMoreRaf) {
        cancelAnimationFrame(loadMoreRaf);
        loadMoreRaf = null;
      }
      if (loadMoreObserver) {
        try { loadMoreObserver.disconnect(); } catch (_) {}
        loadMoreObserver = null;
      }
    }

    function formatLoadMoreLabel(shown, total) {
      return '继续浏览更多研记（已展示 ' + shown + ' / ' + total + '）';
    }

    function observeLoadMoreSentinel(sentinelEl) {
      disconnectLoadMoreObserver();
      if (destroyed || !sentinelEl || typeof IntersectionObserver !== 'function') return;
      var scrollRoot = findScrollContainer(hostEl);
      try {
        loadMoreObserver = new IntersectionObserver(function (entries) {
          if (destroyed || !feedRenderCtx) return;
          for (var ei = 0; ei < entries.length; ei++) {
            if (entries[ei] && entries[ei].isIntersecting) {
              if (!feedRenderCtx.masonryEl || feedRenderCtx.masonryEl.offsetHeight < 120) return;
              loadMorePosts();
              return;
            }
          }
        }, {
          root: scrollRoot,
          rootMargin: '180px 0px',
          threshold: 0.01,
        });
        loadMoreObserver.observe(sentinelEl);
      } catch (_) {
        loadMoreObserver = null;
      }
    }

    function syncMobileFilterDrawer() {
      var compact = isMobileMode();
      var activeCount = (state.path && state.path !== 'all' ? 1 : 0) + (state.lab && state.lab !== 'all' ? 1 : 0);
      var open = compact && Boolean(state.mobileFilterOpen);
      if (labCollapseEl) {
        labCollapseEl.classList.toggle('is-open', open);
        if (compact) {
          labCollapseEl.setAttribute('aria-hidden', open ? 'false' : 'true');
        } else {
          labCollapseEl.removeAttribute('aria-hidden');
        }
      }
      if (filterToggleBtn) {
        filterToggleBtn.classList.toggle('is-open', open);
        filterToggleBtn.classList.toggle('has-filter', activeCount > 0);
        filterToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (filterIndicatorEl) {
        if (activeCount > 0) {
          filterIndicatorEl.textContent = String(activeCount);
          filterIndicatorEl.hidden = false;
        } else {
          filterIndicatorEl.textContent = '';
          filterIndicatorEl.hidden = true;
        }
      }
    }

    function syncLayoutMetrics(skipRender) {
      var w = hostEl.clientWidth || root.innerWidth || 1280;
      var compact = cfg.compact === true || w < 720;
      var wide = !compact && w > 1320;
      var nextCols = compact ? 2 : (wide ? 4 : 3);
      var compactChanged = compact !== lastCompact;
      lastCompact = compact;
      if (!compact && state.mobileFilterOpen) {
        state.mobileFilterOpen = false;
      }
      rootEl.classList.toggle('is-compact', compact);
      rootEl.classList.toggle('is-wide', wide);
      if (detailOverlay) detailOverlay.classList.toggle('is-compact', compact);
      if (composeOverlay) composeOverlay.classList.toggle('is-compact', compact);
      if (nextCols !== state.colCount) {
        state.colCount = nextCols;
        if (skipRender !== true) renderFeed();
      } else if (compactChanged && skipRender !== true) {
        renderLabFilters();
      } else if (skipRender !== true) {
        syncMobileFilterDrawer();
      }
    }

    /* -------------------- 数据查询（含机构色标、藏馆与 #标签兼容） -------------------- */
    function queryPosts(api) {
      var cats = getCategories(api);
      var labs = getLabFilters(api);
      var allId = getAllCategoryId(cats);
      var catArg = state.savedOnly ? allId : state.category;
      var activeLab = (state.lab && state.lab !== 'all') ? state.lab : '';
      var activePath = (state.path && state.path !== 'all') ? state.path : '';
      var rawQuery = String(state.query || '').trim();
      var req = { category: catArg, query: rawQuery, sort: state.sort };
      if (activeLab) req.lab = activeLab;
      if (activePath) req.path = activePath;
      var list = [];
      try {
        list = api.listPosts(req) || [];
      } catch (_) {
        list = [];
      }
      if (!list.length && rawQuery.charAt(0) === '#' && rawQuery.length > 1) {
        try {
          var req2 = { category: catArg, query: rawQuery.slice(1), sort: state.sort };
          if (activeLab) req2.lab = activeLab;
          if (activePath) req2.path = activePath;
          list = api.listPosts(req2) || [];
        } catch (_) {}
      }
      if (activeLab && (!api || !Array.isArray(api.LAB_FILTERS))) {
        list = list.filter(function (p) {
          var pl = resolvePostLab(p, labs);
          return pl && pl.id === activeLab;
        });
      }
      if (state.savedOnly && typeof api.isSaved === 'function') {
        list = list.filter(function (p) {
          return p && api.isSaved(p.id);
        });
      }
      return list;
    }

    function countSavedPosts(api) {
      if (!api || typeof api.isSaved !== 'function' || typeof api.listPosts !== 'function') return 0;
      var cats = getCategories(api);
      var allId = getAllCategoryId(cats);
      try {
        var all = api.listPosts({ category: allId, query: '', sort: 'hot' }) || [];
        var cnt = 0;
        for (var i = 0; i < all.length; i++) {
          if (all[i] && api.isSaved(all[i].id)) cnt++;
        }
        return cnt;
      } catch (_) {
        return 0;
      }
    }

    /* -------------------- 渲染分类栏与机构色标快筛 -------------------- */
    function renderCategories() {
      var api = getApi();
      var cats = getCategories(api);
      var allId = getAllCategoryId(cats);
      if (state.category === 'all' && allId !== 'all') {
        state.category = allId;
      }
      var savedCnt = countSavedPosts(api);
      var html = [];
      for (var i = 0; i < cats.length; i++) {
        var c = cats[i];
        var active = !state.savedOnly && state.category === c.id;
        html.push(
          '<button type="button" class="sqx-xhs-cat-pill' + (active ? ' is-active' : '') + '"' +
          ' data-xhs-cat="' + esc(c.id) + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '">' +
            esc(c.label) +
          '</button>'
        );
      }
      html.push('<span class="sqx-xhs-cat-sep" aria-hidden="true"></span>');
      html.push(
        '<button type="button" class="sqx-xhs-cat-pill is-saved-chip' + (state.savedOnly ? ' is-active' : '') + '"' +
        ' data-xhs-saved="1" role="tab" aria-selected="' + (state.savedOnly ? 'true' : 'false') + '">' +
          (state.savedOnly ? ICONS.bookmarkFilled : ICONS.bookmarkOutline) +
          '<span>藏馆</span>' +
          (savedCnt > 0 ? '<span class="sqx-xhs-saved-count">' + savedCnt + '</span>' : '') +
        '</button>'
      );
      catRow.innerHTML = html.join('');
    }

    function renderLabFilters() {
      if (!labRow) return;
      var api = getApi();
      var labs = getLabFilters(api);
      var roles = getRoleFilters(api);
      var compact = isMobileMode();
      var allLabActive = !state.lab || state.lab === 'all';
      var allPathActive = !state.path || state.path === 'all';

      if (compact) {
        var pathChips = [
          '<button type="button" class="sqx-xhs-lab-chip is-all' + (allPathActive ? ' is-active' : '') + '"' +
          ' data-xhs-path="all" role="tab" aria-selected="' + (allPathActive ? 'true' : 'false') + '">' +
            '<span>全部</span>' +
          '</button>',
        ];
        for (var mri = 0; mri < roles.length; mri++) {
          var mr = roles[mri];
          var mrAct = state.path === mr.id;
          var mrLightDot = mr.color || '#0071e3';
          var mrLightInk = mr.ink || mrLightDot;
          var mrDark = mr.dark || mrLightDot;
          pathChips.push(
            '<button type="button" class="sqx-xhs-lab-chip is-path-chip' + (mrAct ? ' is-active' : '') + '"' +
            ' data-xhs-path="' + esc(mr.id) + '" title="' + esc(mr.label) + '" role="tab" aria-selected="' + (mrAct ? 'true' : 'false') + '"' +
            ' style="--lab-l-dot:' + esc(mrLightDot) + ';--lab-l-ink:' + esc(mrLightInk) + ';--lab-d:' + esc(mrDark) + '">' +
              '<i class="sqx-xhs-lab-dot" aria-hidden="true"></i>' +
              '<span>' + esc(mr.short) + '</span>' +
            '</button>'
          );
        }

        var labChips = [
          '<button type="button" class="sqx-xhs-lab-chip is-all' + (allLabActive ? ' is-active' : '') + '"' +
          ' data-xhs-lab="all" role="tab" aria-selected="' + (allLabActive ? 'true' : 'false') + '">' +
            '<span>全部</span>' +
          '</button>',
        ];
        for (var mli = 0; mli < labs.length; mli++) {
          var mlab = labs[mli];
          var mlAct = state.lab === mlab.id;
          labChips.push(
            '<button type="button" class="sqx-xhs-lab-chip' + (mlAct ? ' is-active' : '') + '"' +
            ' data-xhs-lab="' + esc(mlab.id) + '" role="tab" aria-selected="' + (mlAct ? 'true' : 'false') + '"' +
            ' style="--lab-l-dot:' + esc(mlab.hex) + ';--lab-l-ink:' + esc(mlab.ink) + ';--lab-d:' + esc(mlab.dark) + '">' +
              '<i class="sqx-xhs-lab-dot" aria-hidden="true"></i>' +
              '<span>' + esc(mlab.name) + '</span>' +
            '</button>'
          );
        }

        labRow.innerHTML =
          '<div class="sqx-xhs-filter-drawer">' +
            '<div class="sqx-xhs-filter-group">' +
              '<span class="sqx-xhs-filter-group-lbl">路径</span>' +
              '<div class="sqx-xhs-filter-group-chips">' + pathChips.join('') + '</div>' +
            '</div>' +
            '<div class="sqx-xhs-filter-group">' +
              '<span class="sqx-xhs-filter-group-lbl">机构</span>' +
              '<div class="sqx-xhs-filter-group-chips">' + labChips.join('') + '</div>' +
            '</div>' +
          '</div>';
        syncMobileFilterDrawer();
        return;
      }

      var html = [
        '<button type="button" class="sqx-xhs-lab-chip is-all' + (allPathActive && allLabActive ? ' is-active' : '') + '"' +
        ' data-xhs-lab="all" data-xhs-path="all" role="tab" aria-selected="' + (allPathActive && allLabActive ? 'true' : 'false') + '">' +
          '<span>全库</span>' +
        '</button>',
        '<span class="sqx-xhs-cat-sep" aria-hidden="true"></span>',
        '<span class="sqx-xhs-strip-lbl" aria-hidden="true">路径</span>',
      ];
      for (var ri = 0; ri < roles.length; ri++) {
        var r = roles[ri];
        var rAct = state.path === r.id;
        var rLightDot = r.color || '#0071e3';
        var rLightInk = r.ink || rLightDot;
        var rDark = r.dark || rLightDot;
        html.push(
          '<button type="button" class="sqx-xhs-lab-chip is-path-chip' + (rAct ? ' is-active' : '') + '"' +
          ' data-xhs-path="' + esc(r.id) + '" title="' + esc(r.label) + '" role="tab" aria-selected="' + (rAct ? 'true' : 'false') + '"' +
          ' style="--lab-l-dot:' + esc(rLightDot) + ';--lab-l-ink:' + esc(rLightInk) + ';--lab-d:' + esc(rDark) + '">' +
            '<i class="sqx-xhs-lab-dot" aria-hidden="true"></i>' +
            '<span>' + esc(r.short) + '</span>' +
          '</button>'
        );
      }
      html.push('<span class="sqx-xhs-cat-sep" aria-hidden="true"></span>');
      html.push('<span class="sqx-xhs-strip-lbl" aria-hidden="true">机构</span>');
      for (var i = 0; i < labs.length; i++) {
        var lab = labs[i];
        var active = state.lab === lab.id;
        html.push(
          '<button type="button" class="sqx-xhs-lab-chip' + (active ? ' is-active' : '') + '"' +
          ' data-xhs-lab="' + esc(lab.id) + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '"' +
          ' style="--lab-l-dot:' + esc(lab.hex) + ';--lab-l-ink:' + esc(lab.ink) + ';--lab-d:' + esc(lab.dark) + '">' +
            '<i class="sqx-xhs-lab-dot" aria-hidden="true"></i>' +
            '<span>' + esc(lab.name) + '</span>' +
          '</button>'
        );
      }
      labRow.innerHTML = html.join('');
      syncMobileFilterDrawer();
    }

    /* -------------------- 渲染骨架屏 -------------------- */
    function renderSkeleton() {
      var cols = state.colCount || 2;
      var wrap = document.createElement('div');
      wrap.className = 'sqx-xhs-masonry';
      for (var c = 0; c < cols; c++) {
        var col = document.createElement('div');
        col.className = 'sqx-xhs-col';
        for (var k = 0; k < 2; k++) {
          var ratio = RATIO_CYCLE[(c + k * 2) % RATIO_CYCLE.length];
          var sk = document.createElement('div');
          sk.className = 'sqx-xhs-skel-card';
          sk.innerHTML =
            '<div class="sqx-xhs-skel-cover" style="--xhs-ratio:' + ratio.replace('/', ' / ') + '"></div>' +
            '<div class="sqx-xhs-skel-lines">' +
              '<div class="sqx-xhs-skel-bar"></div>' +
              '<div class="sqx-xhs-skel-bar is-short"></div>' +
            '</div>';
          col.appendChild(sk);
        }
        wrap.appendChild(col);
      }
      stageEl.innerHTML = '';
      stageEl.appendChild(wrap);
    }

    /* -------------------- 渲染单张瀑布流卡片 -------------------- */
    function buildFeedCard(post, idx, api, cats, labs) {
      var author = getAuthor(post);
      var slides = getSlides(post);
      var catLabel = getCategoryLabel(post, cats);
      var aspect = parseAspectSpec(post, idx);
      var liked = api && typeof api.isLiked === 'function' ? Boolean(api.isLiked(post.id)) : false;
      var likes = getLikeCount(post);
      var titleText = cleanPlainText(post.title || '未命名研记');
      var lab = resolvePostLab(post, labs);
      var moduleTag = resolvePostModuleTag(post);

      var card = document.createElement('article');
      card.className = 'sqx-xhs-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('data-xhs-post-id', String(post.id));
      card.setAttribute('aria-label', titleText);

      var coverWrap = document.createElement('div');
      coverWrap.className = 'sqx-xhs-card-cover' + (aspect.css === '1 / 1' ? ' is-ratio-square' : '');
      coverWrap.style.setProperty('--xhs-ratio', aspect.css);

      var coverSlot = document.createElement('div');
      coverSlot.className = 'sqx-xhs-cover-slot';
      var coverRendered = renderCoverIntoHtml(api, post, cats);
      if (coverRendered.node) {
        coverSlot.appendChild(coverRendered.node);
      } else {
        coverSlot.innerHTML = coverRendered.html;
      }
      coverWrap.appendChild(coverSlot);

      var coverRawHtml = coverRendered.html || (coverRendered.node ? coverRendered.node.textContent : '') || '';
      var hasBuiltInCat = coverRawHtml.indexOf('sqx-xhs-kicker') !== -1 || (catLabel && coverRawHtml.indexOf(catLabel) !== -1);
      var hasBuiltInSlides = coverRawHtml.indexOf('sqx-xhs-slides-pill') !== -1 || coverRawHtml.indexOf('1/' + slides.length) !== -1 || coverRawHtml.indexOf('1 / ' + slides.length) !== -1;
      if (catLabel && !hasBuiltInCat) {
        var catPill = document.createElement('span');
        catPill.className = 'sqx-xhs-cover-cat';
        catPill.textContent = catLabel;
        coverWrap.appendChild(catPill);
      }
      if (slides.length > 1 && !hasBuiltInSlides) {
        var slideBadge = document.createElement('span');
        slideBadge.className = 'sqx-xhs-cover-slides';
        slideBadge.innerHTML = ICONS.layers + '<span>1/' + slides.length + '</span>';
        coverWrap.appendChild(slideBadge);
      }

      var cuesHtml = '';
      if (lab || moduleTag) {
        cuesHtml =
          '<div class="sqx-xhs-card-cues">' +
            (lab
              ? '<span class="sqx-xhs-card-lab" style="--lab-l-dot:' + esc(lab.hex) + ';--lab-l-ink:' + esc(lab.ink) + ';--lab-d:' + esc(lab.dark) + '">' +
                  '<i class="sqx-xhs-card-lab-dot" aria-hidden="true"></i>' +
                  '<span>' + esc(lab.name) + '</span>' +
                '</span>'
              : '<span class="sqx-xhs-card-lab-empty"></span>') +
            (moduleTag
              ? '<span class="sqx-xhs-card-bridge">↗ ' + esc(moduleTag) + '</span>'
              : '') +
          '</div>';
      }

      var bodyEl = document.createElement('div');
      bodyEl.className = 'sqx-xhs-card-body';
      bodyEl.innerHTML =
        cuesHtml +
        '<h3 class="sqx-xhs-card-title">' + esc(titleText) + '</h3>' +
        '<div class="sqx-xhs-card-foot">' +
          '<div class="sqx-xhs-author-mini">' +
            renderTierAvatar(author, isMobileMode() ? 20 : 22) +
            '<span class="sqx-xhs-author-name">' + esc(author.name) + '</span>' +
            (author.tierLabel
              ? '<span class="sqx-xhs-tier-mini">' + esc(author.tierLabel) + '</span>'
              : '') +
          '</div>' +
          '<button type="button" class="sqx-xhs-like-btn' + (liked ? ' is-liked' : '') + '"' +
          ' data-comm-like="' + esc(post.id) + '" aria-pressed="' + (liked ? 'true' : 'false') + '" aria-label="丝弦共鸣" title="丝弦共鸣">' +
            (liked ? ICONS.resonanceFilled : ICONS.resonanceOutline) +
            '<span class="sqx-xhs-like-cnt">' + formatCount(likes) + '</span>' +
          '</button>' +
        '</div>';

      card.appendChild(coverWrap);
      card.appendChild(bodyEl);
      return { el: card, estHeight: aspect.heightFactor + (titleText.length > 18 ? 0.38 : 0.28) };
    }

    /* -------------------- 渲染多列平衡瀑布流（渐进分批渲染） -------------------- */
    function loadMorePosts() {
      if (destroyed || !feedRenderCtx) return;
      var ctx = feedRenderCtx;
      var total = ctx.posts.length;
      var startIdx = ctx.renderedCount;
      if (startIdx >= total) {
        disconnectLoadMoreObserver();
        if (ctx.loadMoreWrap && ctx.loadMoreWrap.parentNode) {
          ctx.loadMoreWrap.parentNode.removeChild(ctx.loadMoreWrap);
        }
        ctx.loadMoreWrap = null;
        ctx.loadMoreBtn = null;
        return;
      }

      var api = getApi();
      if (!api) return;
      var cats = getCategories(api);
      var labs = getLabFilters(api);

      disconnectLoadMoreObserver();

      var nextLimit = Math.min(total, Math.max(state.visibleLimit, startIdx) + LOAD_MORE_STEP);
      state.visibleLimit = nextLimit;

      var frags = [];
      for (var fc = 0; fc < ctx.colCount; fc++) {
        frags.push(document.createDocumentFragment());
      }

      for (var i = startIdx; i < nextLimit; i++) {
        var post = ctx.posts[i];
        if (!post) continue;
        var built = buildFeedCard(post, i, api, cats, labs);
        var minIdx = 0;
        for (var j = 1; j < ctx.colCount; j++) {
          if (ctx.colHeights[j] < ctx.colHeights[minIdx]) minIdx = j;
        }
        frags[minIdx].appendChild(built.el);
        ctx.colHeights[minIdx] += built.estHeight;
      }

      for (var ac = 0; ac < ctx.colCount; ac++) {
        if (frags[ac].childNodes.length) {
          ctx.cols[ac].appendChild(frags[ac]);
        }
      }

      ctx.renderedCount = nextLimit;

      if (ctx.renderedCount < total) {
        if (ctx.loadMoreBtn) {
          ctx.loadMoreBtn.textContent = formatLoadMoreLabel(ctx.renderedCount, total);
        }
        if (ctx.loadMoreWrap) {
          loadMoreRaf = requestAnimationFrame(function () {
            loadMoreRaf = null;
            if (!destroyed && feedRenderCtx === ctx && ctx.loadMoreWrap && ctx.renderedCount < total) {
              observeLoadMoreSentinel(ctx.loadMoreWrap);
            }
          });
        }
      } else {
        if (ctx.loadMoreWrap && ctx.loadMoreWrap.parentNode) {
          ctx.loadMoreWrap.parentNode.removeChild(ctx.loadMoreWrap);
        }
        ctx.loadMoreWrap = null;
        ctx.loadMoreBtn = null;
      }
    }

    function renderFeed() {
      if (destroyed) return;
      disconnectLoadMoreObserver();
      feedRenderCtx = null;

      var api = getApi();
      renderCategories();
      renderLabFilters();

      if (!api || typeof api.listPosts !== 'function') {
        filterBar.hidden = true;
        renderSkeleton();
        ensureReadyPoll();
        return;
      }

      var cats = getCategories(api);
      var labs = getLabFilters(api);
      var posts = queryPosts(api);
      var q = String(state.query || '').trim();
      var activeLabObj = null;
      if (state.lab && state.lab !== 'all') {
        for (var li = 0; li < labs.length; li++) {
          if (labs[li].id === state.lab) {
            activeLabObj = labs[li];
            break;
          }
        }
      }
      var activePathObj = null;
      if (state.path && state.path !== 'all') {
        var roleList = getRoleFilters(api);
        for (var rli = 0; rli < roleList.length; rli++) {
          if (roleList[rli].id === state.path) {
            activePathObj = roleList[rli];
            break;
          }
        }
      }

      if (q || state.savedOnly || activeLabObj || activePathObj) {
        var parts = [];
        if (state.savedOnly) parts.push('藏馆研记');
        if (activePathObj) parts.push('路径 · ' + activePathObj.label);
        if (activeLabObj) parts.push('机构 · ' + activeLabObj.name);
        if (q) parts.push('搜索「' + q + '」');
        filterLabel.innerHTML = '当前筛选：<strong>' + esc(parts.join(' · ')) + '</strong>（共 ' + posts.length + ' 篇）';
        filterBar.hidden = false;
      } else {
        filterBar.hidden = true;
      }

      if (!posts.length) {
        stageEl.innerHTML =
          '<div class="sqx-xhs-empty">' +
            '<div class="sqx-xhs-empty-ico">' + (state.savedOnly ? ICONS.bookmarkOutline : ICONS.spark) + '</div>' +
            '<p class="sqx-xhs-empty-title">' + (state.savedOnly ? '藏馆暂未收录研记' : '未找到匹配的弦音研记') + '</p>' +
            '<p class="sqx-xhs-empty-sub">' +
              (state.savedOnly
                ? '点开任意架构深拆或面经复盘，点击底部「藏馆」即可归档沉淀至个人研记藏馆。'
                : '换个关键词或机构色标试试，也可以撰写一篇你的架构研记分享给沙龙研友。') +
            '</p>' +
            '<div class="sqx-xhs-empty-actions">' +
              '<button type="button" class="sqx-xhs-btn-subtle" data-xhs-reset-all="1">回到全部研记</button>' +
              '<button type="button" class="sqx-xhs-compose-btn" data-comm-action="compose"><span class="sqx-xhs-compose-plus" aria-hidden="true">' + ICONS.plus + '</span><span>发研记</span></button>' +
            '</div>' +
          '</div>';
        return;
      }

      var colCount = Math.max(2, Math.min(4, state.colCount || 2));
      var masonry = document.createElement('div');
      masonry.className = 'sqx-xhs-masonry';
      var cols = [];
      var colHeights = [];
      for (var c = 0; c < colCount; c++) {
        var colEl = document.createElement('div');
        colEl.className = 'sqx-xhs-col';
        masonry.appendChild(colEl);
        cols.push(colEl);
        colHeights.push(0);
      }

      var limit = Math.max(1, Number(state.visibleLimit) || getInitialBatchSize());
      var visiblePosts = posts.slice(0, limit);
      for (var i = 0; i < visiblePosts.length; i++) {
        var post = visiblePosts[i];
        if (!post) continue;
        var built = buildFeedCard(post, i, api, cats, labs);
        var minIdx = 0;
        for (var j = 1; j < colCount; j++) {
          if (colHeights[j] < colHeights[minIdx]) minIdx = j;
        }
        cols[minIdx].appendChild(built.el);
        colHeights[minIdx] += built.estHeight;
      }

      stageEl.innerHTML = '';
      stageEl.appendChild(masonry);

      var loadMoreWrap = null;
      var loadMoreBtn = null;
      if (posts.length > visiblePosts.length) {
        loadMoreWrap = document.createElement('div');
        loadMoreWrap.className = 'sqx-xhs-load-more-wrap';
        loadMoreBtn = document.createElement('button');
        loadMoreBtn.type = 'button';
        loadMoreBtn.className = 'sqx-xhs-load-more-btn';
        loadMoreBtn.setAttribute('data-xhs-load-more', '1');
        loadMoreBtn.textContent = formatLoadMoreLabel(visiblePosts.length, posts.length);
        loadMoreWrap.appendChild(loadMoreBtn);
        stageEl.appendChild(loadMoreWrap);
      }

      feedRenderCtx = {
        posts: posts,
        renderedCount: visiblePosts.length,
        cols: cols,
        colHeights: colHeights,
        colCount: colCount,
        masonryEl: masonry,
        loadMoreWrap: loadMoreWrap,
        loadMoreBtn: loadMoreBtn,
      };

      if (loadMoreWrap) {
        observeLoadMoreSentinel(loadMoreWrap);
      }
    }

    /* -------------------- 原地共鸣同步（无列抖动） -------------------- */
    function handleToggleLike(postId, triggerBtn, opts) {
      var api = getApi();
      if (!api || typeof api.toggleLike !== 'function') return;
      var beforePost = typeof api.getPost === 'function' ? api.getPost(postId) : null;
      var beforeCnt = getLikeCount(beforePost);
      var res;
      try {
        res = api.toggleLike(postId);
      } catch (_) {
        return;
      }
      var liked = typeof api.isLiked === 'function' ? Boolean(api.isLiked(postId)) : Boolean(res && res.liked != null ? res.liked : res);
      var afterPost = typeof api.getPost === 'function' ? api.getPost(postId) : null;
      var afterCnt = (res && typeof res === 'object' && typeof res.likes === 'number')
        ? res.likes
        : (afterPost ? getLikeCount(afterPost) : (liked ? beforeCnt + 1 : Math.max(0, beforeCnt - 1)));

      if (!opts || !opts.skipHaptic) {
        if (liked) playLikePluck();
        else playStringPluck('tap');
      }

      var cardBtns = rootEl.querySelectorAll('[data-comm-like="' + cssEsc(postId) + '"]');
      for (var i = 0; i < cardBtns.length; i++) {
        var b = cardBtns[i];
        b.classList.toggle('is-liked', liked);
        b.setAttribute('aria-pressed', liked ? 'true' : 'false');
        b.innerHTML = (liked ? ICONS.resonanceFilled : ICONS.resonanceOutline) + '<span class="sqx-xhs-like-cnt">' + formatCount(afterCnt) + '</span>';
        if (liked && b === triggerBtn) {
          b.classList.remove('is-popping');
          void b.offsetWidth;
          b.classList.add('is-popping');
        }
      }

      if (detailOverlay && state.activePostId === postId) {
        syncDetailInteractionBar(postId, liked ? 'like' : '');
      }
    }

    /* ==================== 7. 研记详情视图（移动全屏 / 桌面分栏） ==================== */
    function closeDetail() {
      if (detailOverlay && detailOverlay.parentNode) {
        detailOverlay.parentNode.removeChild(detailOverlay);
      }
      detailOverlay = null;
      state.activePostId = null;
      state.activeSlideIdx = 0;
    }

    function spawnResonanceRipple(containerEl, clientX, clientY) {
      if (!containerEl) return;
      var rect = containerEl.getBoundingClientRect();
      var relX = Number.isFinite(clientX) ? (clientX - rect.left) : (rect.width * 0.5);
      var relY = Number.isFinite(clientY) ? (clientY - rect.top) : (rect.height * 0.5);
      relX = Math.max(46, Math.min(rect.width - 46, relX));
      relY = Math.max(46, Math.min(rect.height - 46, relY));

      var burst = document.createElement('span');
      burst.className = 'sqx-xhs-dbl-resonance';
      burst.setAttribute('aria-hidden', 'true');
      burst.style.left = relX + 'px';
      burst.style.top = relY + 'px';
      burst.innerHTML =
        '<span class="sqx-xhs-res-ring is-r1"></span>' +
        '<span class="sqx-xhs-res-ring is-r2"></span>' +
        '<span class="sqx-xhs-res-ring is-r3"></span>' +
        '<span class="sqx-xhs-res-glyph">' + ICONS.resonanceBurst + '</span>';
      containerEl.appendChild(burst);

      var removed = false;
      function cleanup() {
        if (removed) return;
        removed = true;
        if (burst.parentNode) burst.parentNode.removeChild(burst);
      }
      setTimeout(cleanup, 860);
    }

    function buildCarouselDom(api, post, mobileInline) {
      var slides = getSlides(post);
      var total = slides.length;
      var box = document.createElement('div');
      box.className = 'sqx-xhs-carousel' + (mobileInline ? ' is-mobile-inline' : '');

      var track = document.createElement('div');
      track.className = 'sqx-xhs-carousel-track';
      for (var i = 0; i < total; i++) {
        var slideWrap = document.createElement('div');
        slideWrap.className = 'sqx-xhs-slide-slot';
        slideWrap.appendChild(renderSlideIntoNode(api, slides[i], post, i, total));
        track.appendChild(slideWrap);
      }
      box.appendChild(track);

      /* Double-tap Sanqixian silk-string resonance ripple (desktop dblclick + touch double-tap, deduped cleanly) */
      var lastTapAt = 0;
      var lastTapX = 0;
      var lastTapY = 0;
      var downX = 0;
      var downY = 0;
      var downScroll = 0;
      var lastBurstAt = 0;

      function triggerDoubleTapLike(clientX, clientY) {
        var now = Date.now();
        if (now - lastBurstAt < 340) return;
        lastBurstAt = now;
        spawnResonanceRipple(box, clientX, clientY);
        playLikePluck();
        var curApi = getApi();
        var alreadyLiked = curApi && typeof curApi.isLiked === 'function' ? Boolean(curApi.isLiked(post.id)) : false;
        if (!alreadyLiked) {
          handleToggleLike(post.id, null, { skipHaptic: true });
        } else if (detailOverlay && state.activePostId === post.id) {
          syncDetailInteractionBar(post.id, 'like');
        }
      }

      box.addEventListener('pointerdown', function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest('button')) return;
        downX = ev.clientX;
        downY = ev.clientY;
        downScroll = track.scrollLeft;
      }, { passive: true });

      box.addEventListener('pointerup', function (ev) {
        if (ev.button && ev.button !== 0) return;
        if (ev.target && ev.target.closest && ev.target.closest('button')) return;
        var moved = Math.abs(ev.clientX - downX) + Math.abs(ev.clientY - downY);
        var scrolled = Math.abs(track.scrollLeft - downScroll);
        if (moved > 18 || scrolled > 10) return;

        var now = Date.now();
        var gap = now - lastTapAt;
        var dist = Math.abs(ev.clientX - lastTapX) + Math.abs(ev.clientY - lastTapY);
        if (gap > 0 && gap <= 300 && dist <= 34) {
          lastTapAt = 0;
          triggerDoubleTapLike(ev.clientX, ev.clientY);
        } else {
          lastTapAt = now;
          lastTapX = ev.clientX;
          lastTapY = ev.clientY;
        }
      }, { passive: true });

      box.addEventListener('dblclick', function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest('button')) return;
        triggerDoubleTapLike(ev.clientX, ev.clientY);
      });

      var countPill = null;
      var prevBtn = null;
      var nextBtn = null;
      var dots = [];

      if (total > 1) {
        countPill = document.createElement('span');
        countPill.className = 'sqx-xhs-carousel-count';
        countPill.textContent = '1 / ' + total;
        box.appendChild(countPill);

        prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'sqx-xhs-carousel-nav is-prev';
        prevBtn.setAttribute('aria-label', '上一页');
        prevBtn.innerHTML = ICONS.chevLeft;
        prevBtn.disabled = true;
        box.appendChild(prevBtn);

        nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'sqx-xhs-carousel-nav is-next';
        nextBtn.setAttribute('aria-label', '下一页');
        nextBtn.innerHTML = ICONS.chevRight;
        box.appendChild(nextBtn);

        var dotBar = document.createElement('div');
        dotBar.className = 'sqx-xhs-carousel-dots';
        for (var d = 0; d < total; d++) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'sqx-xhs-carousel-dot' + (d === 0 ? ' is-active' : '');
          dot.setAttribute('aria-label', '第 ' + (d + 1) + ' 页');
          dot.setAttribute('data-slide-idx', String(d));
          dotBar.appendChild(dot);
          dots.push(dot);
        }
        box.appendChild(dotBar);

        function updateUi(idx) {
          var clamped = Math.max(0, Math.min(total - 1, idx));
          state.activeSlideIdx = clamped;
          if (countPill) countPill.textContent = (clamped + 1) + ' / ' + total;
          if (prevBtn) prevBtn.disabled = clamped <= 0;
          if (nextBtn) nextBtn.disabled = clamped >= total - 1;
          for (var u = 0; u < dots.length; u++) {
            dots[u].classList.toggle('is-active', u === clamped);
          }
        }

        function goTo(idx) {
          var clamped = Math.max(0, Math.min(total - 1, idx));
          var w = track.clientWidth || 1;
          track.scrollTo({ left: clamped * w, behavior: 'smooth' });
          updateUi(clamped);
          haptic('tick');
        }

        prevBtn.addEventListener('click', function () { goTo(state.activeSlideIdx - 1); });
        nextBtn.addEventListener('click', function () { goTo(state.activeSlideIdx + 1); });
        dotBar.addEventListener('click', function (ev) {
          var btn = ev.target.closest ? ev.target.closest('[data-slide-idx]') : null;
          if (!btn) return;
          goTo(Number(btn.getAttribute('data-slide-idx')) || 0);
        });

        var scrollTick = null;
        track.addEventListener('scroll', function () {
          if (scrollTick) cancelAnimationFrame(scrollTick);
          scrollTick = requestAnimationFrame(function () {
            var w = track.clientWidth || 1;
            var idx = Math.round(track.scrollLeft / w);
            if (idx !== state.activeSlideIdx) updateUi(idx);
          });
        }, { passive: true });

        box._goToSlide = goTo;
      }

      return box;
    }

    function renderCommentsHtml(post, postAuthorName) {
      var list = getComments(post);
      var head = '<div class="sqx-xhs-comments-head">共 ' + list.length + ' 条研评</div>';
      if (!list.length) {
        return head + '<div class="sqx-xhs-comment-empty">还没有研评，来写下第一条推导、补充或工程追问吧</div>';
      }
      var items = [];
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!c) continue;
        var cAuthor = typeof c.author === 'object' && c.author
          ? {
              name: String(c.author.name || c.author.nickname || '研友'),
              initial: String(c.author.initial || firstChar(c.author.name || '研')),
              tier: resolveTierLevel(c.author.tier != null ? c.author.tier : c.author.level, c.author.name),
              photoUrl: String(c.author.photoUrl || ''),
            }
          : {
              name: String(c.author || c.authorName || '研友'),
              initial: firstChar(c.author || c.authorName || '研'),
              tier: resolveTierLevel(c.authorTier != null ? c.authorTier : c.tier, c.author || c.authorName),
              photoUrl: '',
            };
        var cText = cleanPlainText(c.text != null ? c.text : (c.body != null ? c.body : (c.content || '')));
        var cTime = cleanPlainText(c.timeAgo || c.time || c.createdAt || '刚刚');
        var isOp = cAuthor.name && postAuthorName && cAuthor.name === postAuthorName;
        items.push(
          '<div class="sqx-xhs-comment-item">' +
            renderTierAvatar(cAuthor, 28) +
            '<div class="sqx-xhs-comment-body">' +
              '<div class="sqx-xhs-comment-meta">' +
                '<span class="sqx-xhs-comment-author">' + esc(cAuthor.name) + '</span>' +
                (isOp ? '<span class="sqx-xhs-author-badge">作者</span>' : '') +
                '<span class="sqx-xhs-comment-time">' + esc(cTime) + '</span>' +
              '</div>' +
              '<p class="sqx-xhs-comment-text">' + esc(cText) + '</p>' +
            '</div>' +
          '</div>'
        );
      }
      return head + '<div class="sqx-xhs-comment-list">' + items.join('') + '</div>';
    }

    function syncDetailInteractionBar(postId, popType) {
      if (!detailOverlay) return;
      var api = getApi();
      var post = api && typeof api.getPost === 'function' ? api.getPost(postId) : null;
      if (!post) return;

      var author = getAuthor(post);
      var liked = api && typeof api.isLiked === 'function' ? Boolean(api.isLiked(postId)) : false;
      var saved = api && typeof api.isSaved === 'function' ? Boolean(api.isSaved(postId)) : false;
      var following = api && typeof api.isFollowing === 'function' ? Boolean(api.isFollowing(author.name)) : false;
      var inSrs = checkPostInSrs(api, postId);
      var likes = getLikeCount(post);
      var saves = getSaveCount(post);
      var commentCnt = getComments(post).length;

      var followBtn = detailOverlay.querySelector('[data-d-follow]');
      if (followBtn) {
        followBtn.classList.toggle('is-following', following);
        followBtn.textContent = following ? '已追更' : '追更';
        followBtn.setAttribute('aria-pressed', following ? 'true' : 'false');
      }

      var srsBtn = detailOverlay.querySelector('[data-d-srs]');
      if (srsBtn) {
        srsBtn.classList.toggle('is-in-srs', inSrs);
        srsBtn.setAttribute('aria-pressed', inSrs ? 'true' : 'false');
        srsBtn.textContent = inSrs ? '✓ 已入复习队列' : '+ 加入遗忘曲线复习';
      }

      var likeBtn = detailOverlay.querySelector('[data-d-like]');
      if (likeBtn) {
        likeBtn.classList.toggle('is-liked', liked);
        likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
        likeBtn.innerHTML =
          '<span class="sqx-xhs-act-top">' + (liked ? ICONS.resonanceFilled : ICONS.resonanceOutline) + '<span class="sqx-xhs-act-cnt">' + formatCount(likes) + '</span></span>' +
          '<span class="sqx-xhs-act-lbl">共鸣</span>';
        if (popType === 'like') {
          likeBtn.classList.remove('is-popping');
          void likeBtn.offsetWidth;
          likeBtn.classList.add('is-popping');
        }
      }

      var saveBtn = detailOverlay.querySelector('[data-d-save]');
      if (saveBtn) {
        saveBtn.classList.toggle('is-saved', saved);
        saveBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
        saveBtn.innerHTML =
          '<span class="sqx-xhs-act-top">' + (saved ? ICONS.bookmarkFilled : ICONS.bookmarkOutline) + '<span class="sqx-xhs-act-cnt">' + formatCount(saves) + '</span></span>' +
          '<span class="sqx-xhs-act-lbl">藏馆</span>';
        if (popType === 'save') {
          saveBtn.classList.remove('is-popping');
          void saveBtn.offsetWidth;
          saveBtn.classList.add('is-popping');
        }
      }

      var commBtn = detailOverlay.querySelector('[data-d-comm-jump]');
      if (commBtn) {
        commBtn.innerHTML =
          '<span class="sqx-xhs-act-top">' + ICONS.comment + '<span class="sqx-xhs-act-cnt">' + formatCount(commentCnt) + '</span></span>' +
          '<span class="sqx-xhs-act-lbl">研评</span>';
      }

      var commentsBox = detailOverlay.querySelector('.sqx-xhs-comments');
      if (commentsBox) {
        commentsBox.innerHTML = renderCommentsHtml(post, author.name);
      }
    }

    function openPost(postId) {
      if (destroyed) return;
      var api = getApi();
      if (!api) return;
      var post = typeof api.getPost === 'function' ? api.getPost(postId) : null;
      if (!post && typeof api.listPosts === 'function') {
        try {
          var allPosts = api.listPosts({ category: 'all', query: '', sort: 'default' }) || [];
          for (var pi = 0; pi < allPosts.length; pi++) {
            if (allPosts[pi] && String(allPosts[pi].id) === String(postId)) {
              post = allPosts[pi];
              break;
            }
          }
        } catch (_) {}
      }
      if (!post) return;

      closeDetail();
      if (composeOverlay) closeComposer();

      state.activePostId = post.id;
      state.activeSlideIdx = 0;

      var cats = getCategories(api);
      var labs = getLabFilters(api);
      var author = getAuthor(post);
      var tier = getTierMeta(author.tier);
      var tags = getTags(post);
      var catLabel = getCategoryLabel(post, cats);
      var lab = resolvePostLab(post, labs);
      var moduleTag = resolvePostModuleTag(post);
      var route = getLinkedRoute(post);
      var liked = typeof api.isLiked === 'function' ? Boolean(api.isLiked(post.id)) : false;
      var saved = typeof api.isSaved === 'function' ? Boolean(api.isSaved(post.id)) : false;
      var following = typeof api.isFollowing === 'function' ? Boolean(api.isFollowing(author.name)) : false;
      var inSrs = checkPostInSrs(api, post.id);
      var likes = getLikeCount(post);
      var saves = getSaveCount(post);
      var commentCnt = getComments(post).length;
      var compact = isMobileMode();
      var dark = isDarkTheme();
      var timeText = cleanPlainText(post.timeAgo || post.date || post.createdAt || '近期发布');

      var ov = document.createElement('div');
      ov.className = 'sqx-xhs-detail-overlay' + (isInShell ? ' is-in-shell' : '') + (compact ? ' is-compact' : '');
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', cleanPlainText(post.title || '研记详情'));

      var modal = document.createElement('div');
      modal.className = 'sqx-xhs-modal';

      var mediaPane = document.createElement('div');
      mediaPane.className = 'sqx-xhs-modal-media';
      var desktopCarousel = null;
      if (!compact) {
        desktopCarousel = buildCarouselDom(api, post, false);
        mediaPane.appendChild(desktopCarousel);
      }

      var sidePane = document.createElement('div');
      sidePane.className = 'sqx-xhs-modal-side';

      var badgeMeta = resolveTierBadge(author.rawTier, tier);
      var expertiseSub = author.role
        ? (author.role + (badgeMeta.label !== tier.short ? (' · ' + tier.short) : ''))
        : (tier.short + ' · ' + tier.title);

      var header = document.createElement('div');
      header.className = 'sqx-xhs-d-header';
      header.innerHTML =
        '<div class="sqx-xhs-d-header-l">' +
          (compact
            ? '<button type="button" class="sqx-xhs-icon-btn" data-d-close="1" aria-label="返回">' + ICONS.back + '</button>'
            : '') +
          renderTierAvatar(author, 34) +
          '<div class="sqx-xhs-d-author-meta">' +
            '<span class="sqx-xhs-d-author-top">' +
              '<span class="sqx-xhs-d-author-name">' + esc(author.name) + '</span>' +
              '<span class="sqx-xhs-tier-badge ' + esc(badgeMeta.cls) + '">' + esc(badgeMeta.label) + '</span>' +
            '</span>' +
            '<span class="sqx-xhs-d-author-tier">' + esc(expertiseSub) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-xhs-d-header-r">' +
          '<button type="button" class="sqx-xhs-follow-btn' + (following ? ' is-following' : '') + '" data-d-follow="1" aria-pressed="' + (following ? 'true' : 'false') + '">' +
            (following ? '已追更' : '追更') +
          '</button>' +
          '<button type="button" class="sqx-xhs-icon-btn" data-d-share="1" aria-label="分享研记" title="分享">' + ICONS.share + '</button>' +
          (!compact
            ? '<button type="button" class="sqx-xhs-icon-btn" data-d-close="1" aria-label="关闭" title="关闭 (Esc)">' + ICONS.close + '</button>'
            : '') +
        '</div>';

      var scrollArea = document.createElement('div');
      scrollArea.className = 'sqx-xhs-d-scroll';

      var mobileCarousel = null;
      if (compact) {
        mobileCarousel = buildCarouselDom(api, post, true);
        scrollArea.appendChild(mobileCarousel);
      }

      var bridgeKicker = route
        ? getLinkedKicker(route)
        : (moduleTag ? ('三七弦 · ' + moduleTag + ' 复习桥接') : '三七弦 · 遗忘曲线学习桥接');
      var bridgeTitle = route
        ? getLinkedLabel(post, route)
        : cleanPlainText(post.title || '将本篇核心洞察纳入艾宾浩斯复习队列');
      var labMetaChip = lab
        ? '<span class="sqx-xhs-d-lab-pill" style="--lab-l-dot:' + esc(lab.hex) + ';--lab-l-ink:' + esc(lab.ink) + ';--lab-d:' + esc(lab.dark) + '">' +
            '<i class="sqx-xhs-lab-dot" aria-hidden="true"></i>' +
            '<span>' + esc(lab.name) + '</span>' +
          '</span>'
        : '';

      var contentSec = document.createElement('div');
      contentSec.className = 'sqx-xhs-d-content';
      var bodySource = post.body != null ? post.body : (post.content != null ? post.content : (post.paragraphs || post.summary || ''));
      contentSec.innerHTML =
        '<h2 class="sqx-xhs-d-title">' + esc(cleanPlainText(post.title || '')) + '</h2>' +
        '<div class="sqx-xhs-d-prose">' + renderProseParagraphs(bodySource) + '</div>' +
        (tags.length
          ? '<div class="sqx-xhs-tag-list">' +
              tags.map(function (t) {
                return '<button type="button" class="sqx-xhs-tag-pill" data-d-tag="' + esc(t) + '">#' + esc(t) + '</button>';
              }).join('') +
            '</div>'
          : '') +
        '<div class="sqx-xhs-d-meta">' +
          '<span>' + esc(timeText) + '</span>' +
          (catLabel ? '<span>·</span><span>' + esc(catLabel) + '</span>' : '') +
          (labMetaChip ? '<span>·</span>' + labMetaChip : '') +
        '</div>' +
        '<div class="sqx-xhs-study-bridge">' +
          '<div class="sqx-xhs-bridge-info">' +
            '<span class="sqx-xhs-bridge-kicker">' +
              esc(bridgeKicker) +
              (moduleTag ? ' · ' + esc(moduleTag) : '') +
            '</span>' +
            '<span class="sqx-xhs-bridge-title">' + esc(bridgeTitle) + '</span>' +
          '</div>' +
          '<div class="sqx-xhs-bridge-actions">' +
            (route
              ? '<button type="button" class="sqx-xhs-bridge-primary" data-d-jump="1">前往关联工作台 →</button>'
              : '') +
            '<button type="button" class="sqx-xhs-bridge-srs' + (inSrs ? ' is-in-srs' : '') + '" data-d-srs="1" aria-pressed="' + (inSrs ? 'true' : 'false') + '">' +
              (inSrs ? '✓ 已入复习队列' : '+ 加入遗忘曲线复习') +
            '</button>' +
          '</div>' +
        '</div>';

      var commentsSec = document.createElement('div');
      commentsSec.className = 'sqx-xhs-comments';
      commentsSec.innerHTML = renderCommentsHtml(post, author.name);

      scrollArea.appendChild(contentSec);
      scrollArea.appendChild(commentsSec);

      var bottomBar = document.createElement('div');
      bottomBar.className = 'sqx-xhs-d-bar';
      bottomBar.innerHTML =
        '<form class="sqx-xhs-comment-form" data-d-form="1">' +
          '<input type="text" class="sqx-xhs-comment-input" placeholder="写下你的推导、补充或追问…" aria-label="写下你的推导、补充或追问" maxlength="280" autocomplete="off">' +
          '<button type="submit" class="sqx-xhs-comment-send" disabled>发表</button>' +
        '</form>' +
        '<div class="sqx-xhs-d-actions">' +
          '<button type="button" class="sqx-xhs-act-btn' + (liked ? ' is-liked' : '') + '" data-d-like="1" aria-pressed="' + (liked ? 'true' : 'false') + '" aria-label="共鸣" title="丝弦共鸣">' +
            '<span class="sqx-xhs-act-top">' + (liked ? ICONS.resonanceFilled : ICONS.resonanceOutline) + '<span class="sqx-xhs-act-cnt">' + formatCount(likes) + '</span></span>' +
            '<span class="sqx-xhs-act-lbl">共鸣</span>' +
          '</button>' +
          '<button type="button" class="sqx-xhs-act-btn' + (saved ? ' is-saved' : '') + '" data-d-save="1" aria-pressed="' + (saved ? 'true' : 'false') + '" aria-label="藏馆" title="收入藏馆">' +
            '<span class="sqx-xhs-act-top">' + (saved ? ICONS.bookmarkFilled : ICONS.bookmarkOutline) + '<span class="sqx-xhs-act-cnt">' + formatCount(saves) + '</span></span>' +
            '<span class="sqx-xhs-act-lbl">藏馆</span>' +
          '</button>' +
          '<button type="button" class="sqx-xhs-act-btn" data-d-comm-jump="1" aria-label="研评" title="查看研评">' +
            '<span class="sqx-xhs-act-top">' + ICONS.comment + '<span class="sqx-xhs-act-cnt">' + formatCount(commentCnt) + '</span></span>' +
            '<span class="sqx-xhs-act-lbl">研评</span>' +
          '</button>' +
        '</div>';

      sidePane.appendChild(header);
      sidePane.appendChild(scrollArea);
      sidePane.appendChild(bottomBar);

      modal.appendChild(mediaPane);
      modal.appendChild(sidePane);
      ov.appendChild(modal);

      ov._activeCarousel = compact ? mobileCarousel : desktopCarousel;

      var commentForm = bottomBar.querySelector('[data-d-form]');
      var commentInput = bottomBar.querySelector('.sqx-xhs-comment-input');
      var sendBtn = bottomBar.querySelector('.sqx-xhs-comment-send');

      commentInput.addEventListener('input', function () {
        sendBtn.disabled = !commentInput.value.trim();
      });

      commentForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var text = commentInput.value.trim();
        if (!text) return;
        var curApi = getApi();
        if (curApi && typeof curApi.addComment === 'function') {
          try {
            curApi.addComment(post.id, text);
          } catch (_) {}
        }
        commentInput.value = '';
        sendBtn.disabled = true;
        playStringPluck('know');
        syncDetailInteractionBar(post.id, '');
        notify('研评已发表');
        requestAnimationFrame(function () {
          scrollArea.scrollTo({ top: scrollArea.scrollHeight, behavior: 'smooth' });
        });
      });

      ov.addEventListener('click', function (ev) {
        if (ev.target === ov && !ov.classList.contains('is-compact')) {
          closeDetail();
          return;
        }
        var target = ev.target;
        if (!target || !target.closest) return;

        if (target.closest('[data-d-close]')) {
          closeDetail();
          return;
        }
        if (target.closest('[data-d-follow]')) {
          var curApi = getApi();
          if (curApi && typeof curApi.toggleFollow === 'function') {
            curApi.toggleFollow(author.name);
            var nowFollowing = typeof curApi.isFollowing === 'function' ? Boolean(curApi.isFollowing(author.name)) : true;
            playStringPluck('tap');
            syncDetailInteractionBar(post.id, '');
            notify(nowFollowing ? ('已追更 ' + author.name) : '已取消追更');
          }
          return;
        }
        if (target.closest('[data-d-share]')) {
          var shareText = '【三七弦研记】' + cleanPlainText(post.title || '') + ' — ' + author.name;
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(shareText).catch(function () {});
          }
          playStringPluck('tap');
          notify('已复制研记分享摘要');
          return;
        }
        if (target.closest('[data-d-like]')) {
          handleToggleLike(post.id, null);
          return;
        }
        if (target.closest('[data-d-save]')) {
          var curApi2 = getApi();
          if (curApi2 && typeof curApi2.toggleSave === 'function') {
            curApi2.toggleSave(post.id);
            var nowSaved = typeof curApi2.isSaved === 'function' ? Boolean(curApi2.isSaved(post.id)) : true;
            playStringPluck(nowSaved ? 'like' : 'tap');
            syncDetailInteractionBar(post.id, nowSaved ? 'save' : '');
            renderCategories();
            if (state.savedOnly) renderFeed();
            notify(nowSaved ? '已收入个人藏馆' : '已移出藏馆');
          }
          return;
        }
        if (target.closest('[data-d-srs]')) {
          var curApiSrs = getApi();
          var wasInSrs = checkPostInSrs(curApiSrs, post.id);
          if (curApiSrs && typeof curApiSrs.enqueuePostToSrs === 'function') {
            try {
              curApiSrs.enqueuePostToSrs(post.id);
            } catch (_) {}
          }
          localSrsSet[post.id] = true;
          playStringPluck(wasInSrs ? 'tap' : 'know');
          syncDetailInteractionBar(post.id, '');
          notify(wasInSrs ? '已在遗忘曲线复习队列中' : '已加入遗忘曲线复习队列');
          return;
        }
        if (target.closest('[data-d-comm-jump]')) {
          commentsSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          commentInput.focus();
          return;
        }
        var tagBtn = target.closest('[data-d-tag]');
        if (tagBtn) {
          var tag = tagBtn.getAttribute('data-d-tag') || '';
          if (tag) {
            closeDetail();
            var curApi3 = getApi();
            var allId = getAllCategoryId(getCategories(curApi3));
            state.savedOnly = false;
            state.category = allId;
            state.lab = 'all';
            state.query = '#' + tag;
            resetVisibleLimit();
            if (searchInput) searchInput.value = state.query;
            if (searchClear) searchClear.hidden = false;
            playStringPluck('tap');
            renderFeed();
            try {
              if (hostEl && typeof hostEl.scrollTo === 'function') hostEl.scrollTo({ top: 0, behavior: 'smooth' });
            } catch (_) {}
            notify('已按 #' + tag + ' 筛选弦音研记');
          }
          return;
        }
        var jumpBtn = target.closest('[data-d-jump]');
        if (jumpBtn && route) {
          closeDetail();
          playStringPluck('like');
          if (typeof cfg.onJumpResource === 'function') {
            cfg.onJumpResource(route);
          } else if (typeof route === 'string' && route.charAt(0) === '#') {
            try { root.location.hash = route; } catch (_) {}
          }
        }
      });

      detailOverlay = ov;
      overlayRoot.appendChild(ov);
      playStringPluck('tap');
    }

    /* ==================== 8. + 发研记 创作器 (.sqx-xhs-compose-overlay) ==================== */
    function closeComposer() {
      if (composeOverlay && composeOverlay.parentNode) {
        composeOverlay.parentNode.removeChild(composeOverlay);
      }
      composeOverlay = null;
      state.composerOpen = false;
    }

    function openComposer(prefill) {
      if (destroyed) return;
      if (detailOverlay) closeDetail();
      closeComposer();

      var api = getApi();
      var cats = getCategories(api).filter(function (c) {
        return c.id !== 'all' && c.label !== '全部研记' && c.label !== '发现' && c.label !== '全部';
      });
      if (!cats.length) cats = FALLBACK_CATEGORIES.slice(1);
      var themes = getThemes(api);
      var pf = prefill && typeof prefill === 'object' ? prefill : {};

      var curRole = (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getUserRole === 'function')
        ? root.SQX_NATIVE_DATA.getUserRole()
        : 'researcher';
      var roleFilters = getRoleFilters(api);

      var draft = {
        category: pf.category || (state.category !== 'all' && state.category !== '发现' && state.category !== '全部研记' ? state.category : cats[0].id),
        rolePath: pf.rolePath || (state.path !== 'all' ? state.path : curRole),
        title: pf.title || '',
        coverMetric: pf.coverMetric || '',
        coverHeadline: pf.coverHeadline || '',
        coverTheme: pf.coverTheme || themes[0].id,
        body: pf.body || '',
        tagsRaw: pf.tags || '',
      };

      var compact = isMobileMode();
      var ov = document.createElement('div');
      ov.className = 'sqx-xhs-compose-overlay' + (isInShell ? ' is-in-shell' : '') + (compact ? ' is-compact' : '');
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.setAttribute('aria-label', '撰写三七弦研记');

      var dialog = document.createElement('div');
      dialog.className = 'sqx-xhs-compose-dialog';
      dialog.innerHTML =
        '<div class="sqx-xhs-compose-head">' +
          '<button type="button" class="sqx-xhs-compose-cancel" data-c-close="1">取消</button>' +
          '<h2 class="sqx-xhs-compose-title">撰写三七弦研记</h2>' +
          '<button type="button" class="sqx-xhs-compose-submit-top" data-c-submit="1">发布研记</button>' +
        '</div>' +
        '<div class="sqx-xhs-compose-body">' +
          '<div class="sqx-xhs-compose-preview-stage">' +
            '<div class="sqx-xhs-preview-frame" data-c-preview="1"></div>' +
            '<div class="sqx-xhs-preview-controls">' +
              '<div class="sqx-xhs-field-label"><span>封面杂志版式</span><span>实时预览</span></div>' +
              '<div class="sqx-xhs-theme-grid">' +
                themes.slice(0, 6).map(function (t) {
                  var act = t.id === draft.coverTheme;
                  return (
                    '<button type="button" class="sqx-xhs-theme-swatch' + (act ? ' is-active' : '') + '" data-c-theme="' + esc(t.id) + '">' +
                      '<span class="sqx-xhs-theme-dot" style="background:' + esc(t.swatch) + '"></span>' +
                      '<span>' + esc(t.label) + '</span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
              '<p class="sqx-xhs-preview-hint">输入标题与核心量化亮点，封面海报将自动排版并同步生成详情轮播首图。</p>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-xhs-field">' +
            '<div class="sqx-xhs-field-label"><span>选择研记分区</span></div>' +
            '<div class="sqx-xhs-chip-grid">' +
              cats.map(function (c) {
                var act = c.id === draft.category;
                return '<button type="button" class="sqx-xhs-choice-chip' + (act ? ' is-active' : '') + '" data-c-cat="' + esc(c.id) + '">' + esc(c.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="sqx-xhs-field">' +
            '<div class="sqx-xhs-field-label"><span>关联学习路径</span><span>便于同路径研友精准检索</span></div>' +
            '<div class="sqx-xhs-chip-grid">' +
              roleFilters.map(function (rf) {
                var act = rf.id === draft.rolePath;
                return '<button type="button" class="sqx-xhs-choice-chip' + (act ? ' is-active' : '') + '" data-c-path="' + esc(rf.id) + '">' + esc(rf.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="sqx-xhs-field">' +
            '<div class="sqx-xhs-field-label"><span>研记标题（必填）</span><span data-c-title-cnt="1">0 / 60</span></div>' +
            '<input type="text" class="sqx-xhs-input" data-c-title="1" maxlength="60" placeholder="例如：手撕 MLA 压缩后，KV Cache 实测省下 93% 显存" value="' + esc(draft.title) + '">' +
          '</div>' +
          '<div class="sqx-xhs-field-row">' +
            '<div class="sqx-xhs-field">' +
              '<div class="sqx-xhs-field-label"><span>封面核心指标（选填）</span></div>' +
              '<input type="text" class="sqx-xhs-input" data-c-metric="1" maxlength="24" placeholder="例如：KV 降 93% / 4090 可跑" value="' + esc(draft.coverMetric) + '">' +
            '</div>' +
            '<div class="sqx-xhs-field">' +
              '<div class="sqx-xhs-field-label"><span>封面短标（留空自动取标题）</span></div>' +
              '<input type="text" class="sqx-xhs-input" data-c-headline="1" maxlength="36" placeholder="可选：更短的封面大字标题" value="' + esc(draft.coverHeadline) + '">' +
            '</div>' +
          '</div>' +
          '<div class="sqx-xhs-field">' +
            '<div class="sqx-xhs-field-label"><span>研记正文（必填）</span></div>' +
            '<textarea class="sqx-xhs-textarea" data-c-body="1" placeholder="写下你的架构拆解思路、面试追问复盘、显存实测参数或手撕避坑点...">' + esc(draft.body) + '</textarea>' +
          '</div>' +
          '<div class="sqx-xhs-field">' +
            '<div class="sqx-xhs-field-label"><span>#话题标签</span><span>空格或逗号分隔</span></div>' +
            '<input type="text" class="sqx-xhs-input" data-c-tags="1" placeholder="#MLA #DeepSeek #面经复盘" value="' + esc(draft.tagsRaw) + '">' +
            '<div class="sqx-xhs-quick-tags">' +
              QUICK_TAGS.map(function (t) {
                return '<button type="button" class="sqx-xhs-quick-tag" data-c-qtag="' + esc(t) + '">' + esc(t) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<p class="sqx-xhs-compose-err" data-c-err="1" hidden></p>' +
          '<button type="button" class="sqx-xhs-compose-cta-full" data-c-submit="1">发布至弦音社区</button>' +
        '</div>';

      ov.appendChild(dialog);

      var previewEl = dialog.querySelector('[data-c-preview]');
      var titleInput = dialog.querySelector('[data-c-title]');
      var titleCnt = dialog.querySelector('[data-c-title-cnt]');
      var metricInput = dialog.querySelector('[data-c-metric]');
      var headlineInput = dialog.querySelector('[data-c-headline]');
      var bodyInput = dialog.querySelector('[data-c-body]');
      var tagsInput = dialog.querySelector('[data-c-tags]');
      var errEl = dialog.querySelector('[data-c-err]');

      function parseTagList(str) {
        return String(str || '')
          .split(/[\s,，;；]+/)
          .map(function (s) { return s.replace(/^#+/, '').trim(); })
          .filter(Boolean)
          .slice(0, 8);
      }

      function updateLivePreview() {
        var curApi = getApi();
        var allCats = getCategories(curApi);
        var catLbl = getCategoryLabel({ category: draft.category }, allCats) || '深度笔记';
        var synthetic = {
          id: 'draft-preview',
          title: draft.title.trim() || '写下你的大模型工程洞察',
          category: draft.category,
          categoryLabel: catLbl,
          aspectRatio: '4/5',
          coverKicker: 'NOTE · ' + String(draft.category || 'ARCH').toUpperCase(),
          coverMetric: draft.coverMetric.trim() || '原创笔记',
          coverHeadline: draft.coverHeadline.trim() || draft.title.trim() || '写下你的大模型工程洞察',
          coverSub: (draft.body.trim() || '输入核心结论，自动排版详情三图卡').replace(/\s+/g, ' ').slice(0, 34),
          body: draft.body.trim(),
          coverTheme: draft.coverTheme,
          coverArchetype: /^(editorial-ivory|metric-duel|code-plate|obsidian-silk|arch-blueprint|interview-dossier)$/.test(draft.coverTheme) ? draft.coverTheme : undefined,
          coverVisual: 'metric-poster',
          slides: [1, 2, 3],
          tags: parseTagList(draft.tagsRaw),
          author: { name: '三七弦研友', role: '大模型研发手记', initial: '研', tier: 'PRO' },
        };
        var rendered = renderCoverIntoHtml(curApi, synthetic, allCats);
        previewEl.innerHTML = '';
        if (rendered.node) {
          previewEl.appendChild(rendered.node);
        } else {
          previewEl.innerHTML = rendered.html;
        }
        titleCnt.textContent = draft.title.length + ' / 60';
      }

      function clearErrors() {
        titleInput.classList.remove('is-error');
        bodyInput.classList.remove('is-error');
        errEl.hidden = true;
      }

      function submitDraft() {
        clearErrors();
        var cleanTitle = draft.title.trim();
        var cleanBody = draft.body.trim();
        if (!cleanTitle) {
          titleInput.classList.add('is-error');
          errEl.textContent = '请先填写研记标题，让沙龙研友一眼把握核心问题。';
          errEl.hidden = false;
          titleInput.focus();
          return;
        }
        if (!cleanBody) {
          bodyInput.classList.add('is-error');
          errEl.textContent = '请补充研记正文内容后再发布。';
          errEl.hidden = false;
          bodyInput.focus();
          return;
        }

        var curApi = getApi();
        if (!curApi || typeof curApi.createPost !== 'function') {
          notify('弦音社区引擎加载中，请稍后再试');
          return;
        }

        var tags = parseTagList(draft.tagsRaw);
        try {
          curApi.createPost({
            title: cleanTitle,
            category: draft.category,
            rolePath: draft.rolePath,
            body: cleanBody,
            tags: tags,
            coverMetric: draft.coverMetric.trim(),
            coverTheme: draft.coverTheme,
            coverArchetype: /^(editorial-ivory|metric-duel|code-plate|obsidian-silk|arch-blueprint|interview-dossier)$/.test(draft.coverTheme) ? draft.coverTheme : undefined,
            coverHeadline: draft.coverHeadline.trim() || cleanTitle,
          });
        } catch (_) {
          notify('发布失败，请检查内容后重试');
          return;
        }

        var allId = getAllCategoryId(getCategories(curApi));
        state.savedOnly = false;
        state.category = allId;
        state.lab = 'all';
        state.path = 'all';
        state.query = '';
        state.sort = 'default';
        resetVisibleLimit();
        if (searchInput) searchInput.value = '';
        if (searchClear) searchClear.hidden = true;
        var allS = rootEl.querySelectorAll('[data-xhs-sort]');
        for (var si = 0; si < allS.length; si++) {
          var isDef = allS[si].getAttribute('data-xhs-sort') === 'default';
          allS[si].classList.toggle('is-active', isDef);
          allS[si].setAttribute('aria-selected', isDef ? 'true' : 'false');
        }

        closeComposer();
        renderFeed();
        playStringPluck('know');
        notify('研记已发布至弦音社区');
      }

      titleInput.addEventListener('input', function () {
        draft.title = titleInput.value;
        clearErrors();
        updateLivePreview();
      });
      metricInput.addEventListener('input', function () {
        draft.coverMetric = metricInput.value;
        updateLivePreview();
      });
      headlineInput.addEventListener('input', function () {
        draft.coverHeadline = headlineInput.value;
        updateLivePreview();
      });
      bodyInput.addEventListener('input', function () {
        draft.body = bodyInput.value;
        clearErrors();
        updateLivePreview();
      });
      tagsInput.addEventListener('input', function () {
        draft.tagsRaw = tagsInput.value;
        updateLivePreview();
      });

      ov.addEventListener('click', function (ev) {
        if (ev.target === ov && !ov.classList.contains('is-compact')) {
          closeComposer();
          return;
        }
        var t = ev.target;
        if (!t || !t.closest) return;

        if (t.closest('[data-c-close]')) {
          closeComposer();
          return;
        }
        if (t.closest('[data-c-submit]')) {
          submitDraft();
          return;
        }
        var themeBtn = t.closest('[data-c-theme]');
        if (themeBtn) {
          draft.coverTheme = themeBtn.getAttribute('data-c-theme') || draft.coverTheme;
          var allT = dialog.querySelectorAll('[data-c-theme]');
          for (var i = 0; i < allT.length; i++) {
            allT[i].classList.toggle('is-active', allT[i] === themeBtn);
          }
          haptic('tick');
          updateLivePreview();
          return;
        }
        var catBtn = t.closest('[data-c-cat]');
        if (catBtn) {
          draft.category = catBtn.getAttribute('data-c-cat') || draft.category;
          var allC = dialog.querySelectorAll('[data-c-cat]');
          for (var j = 0; j < allC.length; j++) {
            allC[j].classList.toggle('is-active', allC[j] === catBtn);
          }
          haptic('tick');
          updateLivePreview();
          return;
        }
        var pathChoiceBtn = t.closest('[data-c-path]');
        if (pathChoiceBtn) {
          draft.rolePath = pathChoiceBtn.getAttribute('data-c-path') || draft.rolePath;
          var allP = dialog.querySelectorAll('[data-c-path]');
          for (var pj = 0; pj < allP.length; pj++) {
            allP[pj].classList.toggle('is-active', allP[pj] === pathChoiceBtn);
          }
          haptic('tick');
          return;
        }
        var qtagBtn = t.closest('[data-c-qtag]');
        if (qtagBtn) {
          var addTag = qtagBtn.getAttribute('data-c-qtag') || '';
          var cur = tagsInput.value.trim();
          if (addTag && cur.indexOf(addTag) === -1) {
            tagsInput.value = cur ? (cur + ' ' + addTag) : addTag;
            draft.tagsRaw = tagsInput.value;
            haptic('tick');
          }
        }
      });

      composeOverlay = ov;
      state.composerOpen = true;
      overlayRoot.appendChild(ov);
      updateLivePreview();
      haptic('tick');
      requestAnimationFrame(function () {
        if (!compact && titleInput) titleInput.focus();
      });
    }

    /* ==================== 9. 交互事件委托与全局监听 ==================== */
    function onRootClick(ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var composeTrigger = target.closest('[data-comm-action="compose"]');
      if (composeTrigger) {
        openComposer();
        return;
      }

      var likeBtn = target.closest('[data-comm-like]');
      if (likeBtn) {
        ev.stopPropagation();
        var likeId = likeBtn.getAttribute('data-comm-like');
        if (likeId) handleToggleLike(likeId, likeBtn);
        return;
      }

      var loadMoreBtn = target.closest('[data-xhs-load-more]');
      if (loadMoreBtn) {
        playStringPluck('tap');
        loadMorePosts();
        return;
      }

      var filterToggle = target.closest('[data-xhs-filter-toggle]');
      if (filterToggle) {
        state.mobileFilterOpen = !state.mobileFilterOpen;
        playStringPluck('tap');
        syncMobileFilterDrawer();
        return;
      }

      var catBtn = target.closest('[data-xhs-cat]');
      if (catBtn) {
        state.savedOnly = false;
        state.category = catBtn.getAttribute('data-xhs-cat') || 'all';
        resetVisibleLimit();
        playStringPluck('tap');
        renderFeed();
        return;
      }

      var pathChipBtn = target.closest('[data-xhs-path]');
      if (pathChipBtn) {
        var nextPath = pathChipBtn.getAttribute('data-xhs-path') || 'all';
        if (nextPath === 'all' && pathChipBtn.hasAttribute('data-xhs-lab')) {
          state.path = 'all';
          state.lab = 'all';
        } else {
          state.path = (state.path === nextPath && nextPath !== 'all') ? 'all' : nextPath;
        }
        resetVisibleLimit();
        playStringPluck('tap');
        renderFeed();
        return;
      }

      var labBtn = target.closest('[data-xhs-lab]');
      if (labBtn) {
        var nextLab = labBtn.getAttribute('data-xhs-lab') || 'all';
        state.lab = (state.lab === nextLab && nextLab !== 'all') ? 'all' : nextLab;
        resetVisibleLimit();
        playStringPluck('tap');
        renderFeed();
        return;
      }

      var savedBtn = target.closest('[data-xhs-saved]');
      if (savedBtn) {
        state.savedOnly = !state.savedOnly;
        resetVisibleLimit();
        playStringPluck('tap');
        renderFeed();
        return;
      }

      var sortBtn = target.closest('[data-xhs-sort]');
      if (sortBtn) {
        var nextSort = sortBtn.getAttribute('data-xhs-sort') || 'hot';
        if (nextSort !== state.sort) {
          state.sort = nextSort;
          resetVisibleLimit();
          var allS = rootEl.querySelectorAll('[data-xhs-sort]');
          for (var i = 0; i < allS.length; i++) {
            var active = allS[i] === sortBtn;
            allS[i].classList.toggle('is-active', active);
            allS[i].setAttribute('aria-selected', active ? 'true' : 'false');
          }
          playStringPluck('tap');
          renderFeed();
        }
        return;
      }

      if (target.closest('[data-xhs-reset-all]') || target === filterResetBtn) {
        var api = getApi();
        state.savedOnly = false;
        state.lab = 'all';
        state.path = 'all';
        state.query = '';
        state.mobileFilterOpen = false;
        state.category = getAllCategoryId(getCategories(api));
        resetVisibleLimit();
        if (searchInput) searchInput.value = '';
        if (searchClear) searchClear.hidden = true;
        playStringPluck('tap');
        renderFeed();
        return;
      }

      var card = target.closest('.sqx-xhs-card[data-xhs-post-id]');
      if (card) {
        var pid = card.getAttribute('data-xhs-post-id');
        if (pid) openPost(pid);
      }
    }

    function onRootKeydown(ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      var card = ev.target && ev.target.closest ? ev.target.closest('.sqx-xhs-card[data-xhs-post-id]') : null;
      if (card && ev.target === card) {
        ev.preventDefault();
        openPost(card.getAttribute('data-xhs-post-id'));
      }
    }

    function onSearchInput() {
      var val = searchInput.value;
      if (searchClear) searchClear.hidden = !val;
      if (searchDebounce) clearTimeout(searchDebounce);
      searchDebounce = setTimeout(function () {
        var nextQ = val.trim();
        if (nextQ !== state.query) {
          state.query = nextQ;
          resetVisibleLimit();
        }
        renderFeed();
      }, 120);
    }

    function onSearchClear() {
      searchInput.value = '';
      searchClear.hidden = true;
      state.query = '';
      resetVisibleLimit();
      renderFeed();
      searchInput.focus();
    }

    function onWindowKeydown(ev) {
      if (ev.key === 'Escape') {
        if (composeOverlay) {
          closeComposer();
          return;
        }
        if (detailOverlay) {
          closeDetail();
          return;
        }
        if (state.mobileFilterOpen) {
          state.mobileFilterOpen = false;
          syncMobileFilterDrawer();
          return;
        }
      }
      if (detailOverlay && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) {
        var tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || (ev.target && ev.target.isContentEditable)) return;
        var car = detailOverlay._activeCarousel;
        if (car && typeof car._goToSlide === 'function') {
          ev.preventDefault();
          car._goToSlide(state.activeSlideIdx + (ev.key === 'ArrowRight' ? 1 : -1));
        }
      }
    }

    function syncCardLikeInPlace(postId) {
      var api = getApi();
      if (!api || !postId) return;
      var post = typeof api.getPost === 'function' ? api.getPost(postId) : null;
      var liked = typeof api.isLiked === 'function' ? Boolean(api.isLiked(postId)) : false;
      var likes = post ? getLikeCount(post) : 0;
      var cardBtns = rootEl.querySelectorAll('[data-comm-like="' + cssEsc(postId) + '"]');
      for (var i = 0; i < cardBtns.length; i++) {
        var b = cardBtns[i];
        b.classList.toggle('is-liked', liked);
        b.setAttribute('aria-pressed', liked ? 'true' : 'false');
        b.innerHTML = (liked ? ICONS.resonanceFilled : ICONS.resonanceOutline) + '<span class="sqx-xhs-like-cnt">' + formatCount(likes) + '</span>';
      }
    }

    function onCommunityChange(ev) {
      if (destroyed) return;
      if (readyPollTimer) {
        clearInterval(readyPollTimer);
        readyPollTimer = null;
      }
      var detail = ev && ev.detail && typeof ev.detail === 'object' ? ev.detail : null;
      var act = detail && detail.action ? String(detail.action) : '';
      if (act === 'like' && detail.id) {
        syncCardLikeInPlace(detail.id);
        if (detailOverlay && state.activePostId === detail.id) {
          syncDetailInteractionBar(detail.id, '');
        }
        return;
      }
      if (act === 'save') {
        renderCategories();
        if (state.savedOnly) renderFeed();
        if (detailOverlay && state.activePostId) {
          syncDetailInteractionBar(state.activePostId, '');
        }
        return;
      }
      if (act === 'follow' || act === 'comment' || act === 'srs' || act === 'srs-enqueue') {
        if (detailOverlay && state.activePostId) {
          syncDetailInteractionBar(state.activePostId, '');
        }
        return;
      }
      if (act === 'create' && state.composerOpen) {
        return;
      }
      renderFeed();
      if (detailOverlay && state.activePostId) {
        syncDetailInteractionBar(state.activePostId, '');
      }
    }

    function onThemeChange() {
      if (destroyed) return;
      renderFeed();
      if (detailOverlay && state.activePostId) {
        syncDetailInteractionBar(state.activePostId, '');
      }
    }

    function ensureReadyPoll() {
      if (readyPollTimer || destroyed) return;
      readyPollTries = 0;
      readyPollTimer = setInterval(function () {
        readyPollTries++;
        if (destroyed || readyPollTries > 80) {
          clearInterval(readyPollTimer);
          readyPollTimer = null;
          return;
        }
        var api = getApi();
        if (api && typeof api.listPosts === 'function') {
          clearInterval(readyPollTimer);
          readyPollTimer = null;
          renderFeed();
        }
      }, 125);
    }

    function onWindowResize() {
      if (!destroyed) syncLayoutMetrics();
    }

    rootEl.addEventListener('click', onRootClick);
    rootEl.addEventListener('keydown', onRootKeydown);
    searchInput.addEventListener('input', onSearchInput);
    searchClear.addEventListener('click', onSearchClear);
    root.addEventListener('keydown', onWindowKeydown);
    root.addEventListener('sqx-community-change', onCommunityChange);
    root.addEventListener('sqx-community-ready', onCommunityChange);
    root.addEventListener('sqx-native-theme', onThemeChange);
    root.addEventListener('resize', onWindowResize);

    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(function () {
        if (!destroyed) syncLayoutMetrics();
      });
      resizeObserver.observe(hostEl);
    }

    syncLayoutMetrics(true);
    resetVisibleLimit();
    renderFeed();

    return {
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        disconnectLoadMoreObserver();
        feedRenderCtx = null;
        if (readyPollTimer) clearInterval(readyPollTimer);
        if (searchDebounce) clearTimeout(searchDebounce);
        if (toastTimer) clearTimeout(toastTimer);
        if (resizeObserver) {
          try { resizeObserver.disconnect(); } catch (_) {}
          resizeObserver = null;
        }
        closeDetail();
        closeComposer();
        if (toastEl && toastEl.parentNode) {
          toastEl.parentNode.removeChild(toastEl);
          toastEl = null;
        }
        rootEl.removeEventListener('click', onRootClick);
        rootEl.removeEventListener('keydown', onRootKeydown);
        searchInput.removeEventListener('input', onSearchInput);
        searchClear.removeEventListener('click', onSearchClear);
        root.removeEventListener('keydown', onWindowKeydown);
        root.removeEventListener('sqx-community-change', onCommunityChange);
        root.removeEventListener('sqx-community-ready', onCommunityChange);
        root.removeEventListener('sqx-native-theme', onThemeChange);
        root.removeEventListener('resize', onWindowResize);
        if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
      },
      refresh: function () {
        if (destroyed) return;
        syncLayoutMetrics(true);
        renderFeed();
        if (detailOverlay && state.activePostId) {
          syncDetailInteractionBar(state.activePostId, '');
        }
      },
      openPost: openPost,
      openComposer: openComposer,
    };
  }

  root.SQX_COMMUNITY_FEED = {
    mount: mount,
  };
})(typeof window !== 'undefined' ? window : globalThis);
