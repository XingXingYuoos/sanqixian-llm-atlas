/* ============================================================================
   三七弦 · 移动端 v2.1 Flagship Tab 4「图鉴与复盘」(tactile-lab.js)
   契约出口：window.SQX_MOBILE_LAB = { mount(hostEl, opts) }
             -> { destroy(), refresh(), setSegment(key), openModel(modelKey),
                  openStory(chapterId), closeSheet() }
   五大分段（Apple Inset Grouped + Apple Books Reader + 8 年演化时间轴）：
     1. 模型榜   —— 154 模型架构 + 312 核验榜单（默认视图），搜索/筛选 + Apple 底部详情抽屉
                    （全规格 + 层参数构成条 + 架构突破 + INT4/FP8/BF16 实时显存与多卡推荐 + 发往电脑深挖）
     2. 演化轴   —— 挂载 window.SQX_ATLAS_TIMELINE.mountTimeline（2018–2026 三线演进 + 32 技术节点）
     3. 故事集   —— 7 册 49 章离线 Apple Books 移动精读器（机构筛选 + 章节列表 +
                    全屏精读抽屉：Noto Serif SC 1.85 行高 + A-/A+ 字号 + 147 道行内互动抉择卡 + 下一章）
     4. 错题本   —— 统一间隔复盘（子切换：错题重刷 N | 待复习卡 M），275 题库原地消灭 + 322 卡一键已记住
     5. 深挖     —— 实时同步 window.SQX_DESK_QUEUE，模型直开抽屉、故事直开精读、一键复制 Markdown 与清空
   ============================================================================ */
(function (root) {
  'use strict';

  var CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var FALLBACK_DESK_KEY = 'sqx_native_desk_queue_v1';
  var STORY_READ_KEY = 'sqx_native_story_read_v1';
  var STORY_DILEMMA_KEY = 'sqx_native_story_dilemmas_v1';
  var STORY_FONT_KEY = 'sqx_native_reader_size_v1';
  var STORY_PAPER_KEY = 'sqx_native_reader_paper_v1';
  var LOOKUP_PAGE_SIZE = 48;

  var READER_PAPER_MODES = [
    { key: 'warm',      label: '暖宣' },
    { key: 'porcelain', label: '精瓷' },
    { key: 'night',     label: '夜读' },
  ];

  var FONT_SIZE_LABELS = {
    sm: '小',
    md: '标准',
    lg: '大',
  };

  var SEGMENTS = [
    { key: 'lookup',   label: '模型榜' },
    { key: 'timeline', label: '演化轴' },
    { key: 'stories',  label: '故事集' },
    { key: 'review',   label: '错题本' },
    { key: 'desk',     label: '深挖' },
  ];

  var LOOKUP_FILTERS = [
    { key: 'all',  label: '全部' },
    { key: 'open', label: '开源' },
    { key: 'top',  label: '榜单前排' },
  ];

  var STORY_LAB_FILTERS = [
    { key: 'all',       label: '全部',      bookNo: 0, hex: '#1d1d1f' },
    { key: 'openai',    label: 'OpenAI',    bookNo: 1, hex: '#139271' },
    { key: 'anthropic', label: 'Anthropic', bookNo: 2, hex: '#d4881a' },
    { key: 'google',    label: 'Google',    bookNo: 3, hex: '#d1453d' },
    { key: 'meta',      label: 'Meta',      bookNo: 4, hex: '#0e84a2' },
    { key: 'deepseek',  label: 'DeepSeek',  bookNo: 5, hex: '#3961df' },
    { key: 'alibaba',   label: 'Qwen',      bookNo: 6, hex: '#7048d6' },
    { key: 'xai',       label: 'xAI',       bookNo: 7, hex: '#2b303a' },
  ];

  var STORY_LAB_META = {
    openai:    { label: 'OpenAI',    bookNo: 1, hex: '#139271' },
    anthropic: { label: 'Anthropic', bookNo: 2, hex: '#d4881a' },
    google:    { label: 'Google',    bookNo: 3, hex: '#d1453d' },
    meta:      { label: 'Meta',      bookNo: 4, hex: '#0e84a2' },
    deepseek:  { label: 'DeepSeek',  bookNo: 5, hex: '#3961df' },
    alibaba:   { label: 'Qwen',      bookNo: 6, hex: '#7048d6' },
    qwen:      { label: 'Qwen',      bookNo: 6, hex: '#7048d6' },
    xai:       { label: 'xAI',       bookNo: 7, hex: '#2b303a' },
  };

  var SHEET_CTX_OPTIONS = [
    { tokens: 8192,   label: '8K' },
    { tokens: 32768,  label: '32K' },
    { tokens: 131072, label: '128K' },
  ];

  var FONT_SIZE_STEPS = ['sm', 'md', 'lg'];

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
    foundation: '原理入门',
    fundamentals: '核心基础',
    dilemma: '架构两难',
    story: '研发故事',
    chapter: '研发故事',
    interview: '高频面经',
    operator: '算子要点',
    model: '模型速查',
    quiz: '精选选择',
    card: '知识卡片',
    study: '知识卡片',
  };

  var KIND_META = {
    quiz:      { label: '精选选择', color: '#0071e3' },
    card:      { label: '知识卡片', color: '#0c6e54' },
    study:     { label: '知识卡片', color: '#0c6e54' },
    dilemma:   { label: '架构两难', color: '#3961df' },
    story:     { label: '研发故事', color: '#3961df' },
    chapter:   { label: '研发故事', color: '#3961df' },
    interview: { label: '高频面经', color: '#0e84a2' },
    operator:  { label: '算子手撕', color: '#7048d6' },
    model:     { label: '模型速查', color: '#139271' },
    radar:     { label: '前沿榜单', color: '#d4881a' },
    benchmark: { label: '前沿榜单', color: '#d4881a' },
  };

  /* 浅色 -> 暗场感知等亮圆点色，防止深炭色在黑曜石表面丢失对比 */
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

  var SUB_CHARS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ',
    'k': 'ₖ', 'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ',
    'p': 'ₚ', 'r': 'ᵣ', 's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ',
    'v': 'ᵥ', 'x': 'ₓ',
  };

  var SUP_CHARS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'T': 'ᵀ', 'V': 'ⱽ', 'i': 'ⁱ', 'n': 'ⁿ', '*': '∗',
  };

  /* ==================== 1. 基础安全工具与零裸 TeX 排版 ==================== */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isDarkTheme() {
    try {
      if (typeof document !== 'undefined' && document.documentElement) {
        return document.documentElement.getAttribute('data-theme') === 'dark';
      }
    } catch (_) {}
    return false;
  }

  function resolveDotColor(hex, fallback) {
    var base = String(hex || fallback || '#0071e3').trim();
    if (!isDarkTheme()) return base;
    return DARK_HEX_MAP[base.toLowerCase()] || base;
  }

  function safeHaptic(method) {
    try {
      var h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h.playStringPluck === 'function') {
        var kind = (method === 'tick' || method === 'tap') ? 'tap' : (method || 'tap');
        h.playStringPluck(kind);
        return;
      }
      var fn = method === 'tap' ? 'tick' : method;
      if (typeof h[fn] === 'function') h[fn]();
      else if (typeof h.tick === 'function') h.tick();
    } catch (_) {}
  }

  function normalizeLatexText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|mathcal|mathbb)\{([^{}]*)\}/g, '$1');
    for (var i = 0; i < 3 && /\\frac\{/.test(s); i++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');
    }
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    var symMap = [
      [/\\times\b/g, '×'],
      [/\\cdot\b/g, '·'],
      [/\\approx\b/g, '≈'],
      [/\\leq?\b/g, '≤'],
      [/\\geq?\b/g, '≥'],
      [/\\neq\b/g, '≠'],
      [/\\pm\b/g, '±'],
      [/\\sum\b/g, 'Σ'],
      [/\\prod\b/g, 'Π'],
      [/\\infty\b/g, '∞'],
      [/\\top\b/g, 'ᵀ'],
      [/\\(?:rightarrow|to)\b/g, '→'],
      [/\\leftarrow\b/g, '←'],
      [/\\alpha\b/g, 'α'],
      [/\\beta\b/g, 'β'],
      [/\\gamma\b/g, 'γ'],
      [/\\delta\b/g, 'δ'],
      [/\\Delta\b/g, 'Δ'],
      [/\\epsilon\b|\\varepsilon\b/g, 'ε'],
      [/\\theta\b/g, 'θ'],
      [/\\lambda\b/g, 'λ'],
      [/\\mu\b/g, 'μ'],
      [/\\sigma\b/g, 'σ'],
      [/\\tau\b/g, 'τ'],
      [/\\phi\b|\\varphi\b/g, 'φ'],
      [/\\omega\b/g, 'ω'],
      [/\\Omega\b/g, 'Ω'],
      [/\\pi\b/g, 'π'],
      [/\\left|\\right/g, ''],
      [/\\,|\\;|\\!/g, ' '],
    ];
    for (var k = 0; k < symMap.length; k++) {
      s = s.replace(symMap[k][0], symMap[k][1]);
    }
    return s.trim();
  }

  function cleanPlainText(raw) {
    var s = normalizeLatexText(raw);
    if (!s) return '';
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
    return s.replace(/\s+/g, ' ').trim();
  }

  function stripStrayScriptBraces(html) {
    var out = String(html || '');
    for (var pass = 0; pass < 3 && /[_^]\{/.test(out); pass++) {
      out = out
        .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
        .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    }
    return out;
  }

  function formatMathHtml(raw) {
    var cleaned = normalizeLatexText(raw);
    if (!cleaned) return '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        return stripStrayScriptBraces(root.SQX_MATH.renderInline(cleaned));
      } catch (_) {}
    }
    return stripStrayScriptBraces(esc(cleaned));
  }

  function mapDomainLabel(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    var low = s.toLowerCase();
    return DOMAIN_LABELS[low] || cleanPlainText(s);
  }

  function compactHeadline(raw, maxLen) {
    var s = cleanPlainText(raw);
    var limit = maxLen || 48;
    if (!s || s.length <= limit) return s;
    var first = s.split(/[。！？!?\n]/)[0];
    if (first && first.length >= 12 && first.length <= limit + 8) return first.trim();
    return s.slice(0, limit).replace(/[，,；;：:\s]+$/, '') + '…';
  }

  function normalizeSearchKey(raw) {
    return String(raw == null ? '' : raw)
      .toLowerCase()
      .replace(/[-_./]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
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

  function formatContextCompact(tokens, fallbackStr) {
    var raw = String(fallbackStr || '').trim();
    if (/no explicit|unlimited|infinite|无上限/i.test(raw)) return '无上限';
    if (raw && /^[0-9.]+\s*[KMG]$/i.test(raw)) return raw.replace(/\s+/g, '').toUpperCase();
    var n = Number(tokens) || 0;
    if (n <= 0) return raw || '未公开';
    if (n >= 1000000) {
      if (n % 1048576 === 0) return (n / 1048576) + 'M';
      if (Math.abs(n - 1048576) < 80000) return '1M';
      return +(n / 1000000).toFixed(1) + 'M';
    }
    if (n >= 1000) {
      if (n % 1024 === 0) return (n / 1024) + 'K';
      if (n % 1000 === 0) return (n / 1000) + 'K';
      return Math.round(n / 1024) + 'K';
    }
    return String(n);
  }

  function compactAttentionLabel(raw) {
    var s = cleanPlainText(raw || '');
    if (!s || /^n\/a$/i.test(s) || /未公开|unknown/i.test(s)) return '';
    if (/\bMLA\b|Multi-head Latent/i.test(s)) {
      if (/Sparse|NSA/i.test(s)) return 'MLA + Sparse';
      if (/Delta|Linear|Hybrid/i.test(s)) return 'Linear + MLA';
      return 'MLA';
    }
    if (/DeltaNet/i.test(s)) return 'Gated DeltaNet';
    if (/Mamba/i.test(s)) return 'Hybrid Mamba';
    if (/Lightning/i.test(s)) return 'Lightning + Softmax';
    if (/mLSTM|Recurrent|No self-attention/i.test(s)) return 'mLSTM';
    if (/\bGQA\b|Grouped/i.test(s)) {
      if (/SWA|sliding/i.test(s)) return 'GQA + SWA';
      if (/iRoPE|NoPE/i.test(s)) return 'GQA + iRoPE';
      return 'GQA';
    }
    if (/\bMQA\b|Multi-query/i.test(s)) return 'MQA';
    if (/\bMHA\b/i.test(s)) return 'MHA';
    return s.length > 18 ? (s.slice(0, 17).trim() + '…') : s;
  }

  function formatGiB(val) {
    var n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return '—';
    if (n >= 1000) return n.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' GiB';
    if (n >= 100) return n.toFixed(0) + ' GiB';
    return n.toFixed(1) + ' GiB';
  }

  function formatParamsCompact(m) {
    if (!m || m.isProprietary || !m.total || /未公开|unknown|n\/a/i.test(m.total)) {
      return m && m.openWeight ? '开源' : '闭源';
    }
    var tot = String(m.total).trim();
    var act = String(m.active || '').trim();
    if (m.isMoE && act && act !== tot && !/未公开|unknown|n\/a/i.test(act)) {
      return tot + ' (' + act + ' 激活)';
    }
    return tot;
  }

  /* ---------- 本地轻持久化（阅读进度 / 字号 / 抉择卡记录） ---------- */
  function loadJsonObject(storageKey) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var raw = root.localStorage.getItem(storageKey);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
        }
      }
    } catch (_) {}
    return {};
  }

  function saveJsonObject(storageKey, obj) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(storageKey, JSON.stringify(obj));
      }
    } catch (_) {}
  }

  function loadReaderFontSize() {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var v = root.localStorage.getItem(STORY_FONT_KEY);
        if (FONT_SIZE_STEPS.indexOf(v) !== -1) return v;
      }
    } catch (_) {}
    return 'md';
  }

  function saveReaderFontSize(step) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(STORY_FONT_KEY, step);
      }
    } catch (_) {}
  }

  function loadReaderPaperMode() {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var v = root.localStorage.getItem(STORY_PAPER_KEY);
        if (v === 'warm' || v === 'porcelain' || v === 'night') return v;
      }
    } catch (_) {}
    return isDarkTheme() ? 'night' : 'warm';
  }

  function hasSavedReaderPaperMode() {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var v = root.localStorage.getItem(STORY_PAPER_KEY);
        return v === 'warm' || v === 'porcelain' || v === 'night';
      }
    } catch (_) {}
    return false;
  }

  function saveReaderPaperMode(mode) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(STORY_PAPER_KEY, mode);
      }
    } catch (_) {}
  }

  /* ==================== 2. 数据适配器读取（154 模型 + 312 榜单 + 49 章故事 + 275 题 + 322 卡） ==================== */
  function uniqueStrIds(arr) {
    if (!Array.isArray(arr)) return [];
    var seen = Object.create(null);
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var id = String(arr[i] == null ? '' : arr[i]).trim();
      if (id && !seen[id]) {
        seen[id] = true;
        out.push(id);
      }
    }
    return out;
  }

  function getQuizProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getQuizProgress === 'function') {
        var qp = root.SQX_NATIVE_DATA.getQuizProgress() || {};
        return {
          wrongIds: uniqueStrIds(qp.wrongIds),
          correctIds: uniqueStrIds(qp.correctIds || qp.masteredQuizIds),
          answeredIds: uniqueStrIds(qp.answeredIds),
        };
      }
    } catch (_) {}
    return { wrongIds: [], correctIds: [], answeredIds: [] };
  }

  function getCardProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getProgress === 'function') {
        var p = root.SQX_NATIVE_DATA.getProgress() || {};
        return {
          masteredIds: uniqueStrIds(p.masteredIds),
          reviewIds: uniqueStrIds(p.reviewIds),
        };
      }
    } catch (_) {}
    return { masteredIds: [], reviewIds: [] };
  }

  function recordCardMasteredSafe(cardId) {
    try {
      var d = root.SQX_NATIVE_DATA;
      if (!d) return;
      if (typeof d.recordCard === 'function') {
        d.recordCard(cardId, 'mastered');
      } else if (typeof d.markCard === 'function') {
        d.markCard(cardId, 'mastered');
      }
    } catch (_) {}
  }

  function parseCorrectIdx(raw) {
    var candidates = [raw.correctIdx, raw.correctIndex, raw.answerIdx, raw.answerIndex, raw.answer, raw.a];
    for (var i = 0; i < candidates.length; i++) {
      var v = candidates[i];
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) return Math.floor(v);
      if (typeof v === 'string') {
        var trimmed = v.trim().toUpperCase();
        if (/^[0-9]+$/.test(trimmed)) return parseInt(trimmed, 10);
        var letterIdx = CHOICE_LETTERS.indexOf(trimmed);
        if (letterIdx !== -1) return letterIdx;
      }
    }
    return 0;
  }

  function normalizeQuizQuestion(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var id = String(raw.id == null ? '' : raw.id).trim();
    if (!id) return null;
    var rawOpts = Array.isArray(raw.choices)
      ? raw.choices
      : (Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.opts) ? raw.opts : []));
    var choices = rawOpts.map(function (opt) {
      if (opt && typeof opt === 'object') {
        return String(opt.text || opt.label || opt.content || '').trim();
      }
      return String(opt == null ? '' : opt).trim();
    }).filter(Boolean);

    var stem = String(raw.question || raw.stem || raw.prompt || raw.q || raw.title || '').trim();
    var isJourney = raw.source === 'journey' || /^journey:/i.test(id);
    var title = isJourney
      ? (compactHeadline(stem, 46) || String(raw.title || '').trim())
      : (String(raw.title || raw.shortTitle || '').trim() || compactHeadline(stem, 46));
    var category = String(raw.badge || raw.categoryLabel || raw.domainLabel || '').trim()
      || mapDomainLabel(raw.category || raw.domain || raw.topic || raw.tag)
      || '精选选择';
    var explanation = String(raw.explanation || raw.why || raw.rationale || raw.answerBody || raw.analysis || '').trim();
    var formula = String(raw.formula || '').trim();
    var hex = String(raw.companyHex || raw.accent || raw.color || '#0071e3').trim();

    return {
      id: id,
      title: title,
      stem: stem || title,
      category: category,
      choices: choices,
      correctIdx: parseCorrectIdx(raw),
      explanation: explanation,
      formula: formula,
      hex: hex,
    };
  }

  function loadQuizCatalogMap() {
    var map = Object.create(null);
    var list = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getQuizQuestions === 'function') {
        var qAll = root.SQX_NATIVE_DATA.getQuizQuestions('all');
        if (!Array.isArray(qAll) || qAll.length === 0) {
          qAll = root.SQX_NATIVE_DATA.getQuizQuestions();
        }
        if (Array.isArray(qAll)) list = list.concat(qAll);
      }
    } catch (_) {}

    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDeckCards === 'function') {
        var dilemmas = root.SQX_NATIVE_DATA.getDeckCards('dilemma') || [];
        if (Array.isArray(dilemmas)) list = list.concat(dilemmas);
      }
    } catch (_) {}

    for (var i = 0; i < list.length; i++) {
      var norm = normalizeQuizQuestion(list[i]);
      if (!norm) continue;
      if (!map[norm.id]) map[norm.id] = norm;
      var bare = norm.id.replace(/^(?:quiz|dilemma):/i, '');
      if (bare && !map[bare]) map[bare] = norm;
    }
    return map;
  }

  function normalizeStudyCard(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var id = String(raw.id == null ? '' : raw.id).trim();
    if (!id) return null;
    var title = String(raw.title || raw.frontTitle || raw.term || raw.name || '').trim() || id;
    var subtitle = String(raw.subtitle || '').trim();
    var category = String(raw.badge || raw.categoryLabel || raw.domainLabel || '').trim()
      || mapDomainLabel(raw.category || raw.domain || raw.topic || raw.tag)
      || '知识卡片';
    var summary = String(raw.summary || raw.oneLiner || raw.front || raw.prompt || raw.hook || '').trim();
    var insight = String(
      raw.coreInsight || raw.insight || raw.answerBody || raw.back || raw.explanation || raw.detail || raw.body || ''
    ).trim();
    if (!insight && summary) insight = summary;
    var rawPoints = Array.isArray(raw.keyPoints)
      ? raw.keyPoints
      : (Array.isArray(raw.rubricPoints) ? raw.rubricPoints : (Array.isArray(raw.points) ? raw.points : (Array.isArray(raw.bullets) ? raw.bullets : [])));
    var points = rawPoints.map(function (pt) {
      return String(pt == null ? '' : pt).trim();
    }).filter(Boolean).slice(0, 4);
    var formula = String(raw.formula || '').trim();
    var hex = String(raw.companyHex || raw.accent || raw.color || '#0c6e54').trim();

    return {
      id: id,
      title: title,
      subtitle: subtitle,
      category: category,
      summary: summary,
      insight: insight,
      points: points,
      formula: formula,
      hex: hex,
    };
  }

  function loadStudyCardMap() {
    var map = Object.create(null);
    var list = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getStudyCards === 'function') {
        var sAll = root.SQX_NATIVE_DATA.getStudyCards('all');
        if (!Array.isArray(sAll) || sAll.length === 0) {
          sAll = root.SQX_NATIVE_DATA.getStudyCards();
        }
        if (Array.isArray(sAll)) list = list.concat(sAll);
      }
    } catch (_) {}

    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDeckCards === 'function') {
        var deckAll = root.SQX_NATIVE_DATA.getDeckCards('all') || [];
        if (Array.isArray(deckAll)) list = list.concat(deckAll);
      }
    } catch (_) {}

    for (var i = 0; i < list.length; i++) {
      var norm = normalizeStudyCard(list[i]);
      if (!norm) continue;
      if (!map[norm.id]) map[norm.id] = norm;
    }
    return map;
  }

  /* ---------- 7 册 49 章故事集数据与正文加载 ---------- */
  var _storiesCache = null;
  var _storiesSig = '';

  function canonicalLabKey(rawCompany, chapterId) {
    var s = String(rawCompany || '').trim().toLowerCase();
    if (s.indexOf('openai') !== -1) return 'openai';
    if (s.indexOf('anthropic') !== -1 || s.indexOf('claude') !== -1) return 'anthropic';
    if (s.indexOf('google') !== -1 || s.indexOf('gemini') !== -1 || s.indexOf('deepmind') !== -1) return 'google';
    if (s.indexOf('meta') !== -1 || s.indexOf('llama') !== -1) return 'meta';
    if (s.indexOf('deepseek') !== -1) return 'deepseek';
    if (s.indexOf('alibaba') !== -1 || s.indexOf('qwen') !== -1 || s.indexOf('通义') !== -1) return 'alibaba';
    if (s === 'xai' || s.indexOf('xai') !== -1 || s.indexOf('grok') !== -1) return 'xai';
    var prefix = parseInt(String(chapterId || '').split('-')[0], 10);
    var byBook = ['', 'openai', 'anthropic', 'google', 'meta', 'deepseek', 'alibaba', 'xai'];
    return byBook[prefix] || 'openai';
  }

  function getRawStoriesListSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getStories === 'function') {
        var fromAdapter = root.SQX_NATIVE_DATA.getStories();
        if (Array.isArray(fromAdapter) && fromAdapter.length > 0) return fromAdapter;
      }
    } catch (_) {}
    try {
      if (root.SQX_DATA && Array.isArray(root.SQX_DATA.STORIES) && root.SQX_DATA.STORIES.length > 0) {
        return root.SQX_DATA.STORIES;
      }
    } catch (_) {}
    try {
      if (root.SQX_STORIES && typeof root.SQX_STORIES === 'object') {
        return Object.keys(root.SQX_STORIES).sort().map(function (id) {
          var item = root.SQX_STORIES[id] || {};
          return {
            id: id,
            title: item.title || id,
            tldr: item.tldr || '',
            questionCards: 3,
          };
        });
      }
    } catch (_) {}
    return [];
  }

  function loadStoriesCatalog() {
    var raw = getRawStoriesListSafe();
    var sig = String(raw.length);
    if (_storiesCache && _storiesSig === sig) return _storiesCache;

    var list = [];
    var byId = Object.create(null);

    for (var i = 0; i < raw.length; i++) {
      var st = raw[i];
      if (!st || !st.id) continue;
      var id = String(st.id).trim();
      var labKey = canonicalLabKey(st.company || st.companyKey || st.lab, id);
      var labMeta = STORY_LAB_META[labKey] || STORY_LAB_META.openai;
      var bookNo = Number(st.bookNo) || parseInt(id.split('-')[0], 10) || labMeta.bookNo;
      var title = cleanPlainText(st.title || id);
      var shortTitle = title.split(/[：:]/)[0].trim() || title;
      var tldr = cleanPlainText(st.tldr || st.summary || '');
      var wordCount = Number(st.wordCount) || 0;
      var estMins = Math.max(4, Math.round((wordCount || 6000) / 500));
      var qCount = Number(st.questionCards != null ? st.questionCards : (st.dilemmaCount != null ? st.dilemmaCount : 3));

      var norm = {
        id: id,
        bookNo: bookNo,
        company: labKey,
        companyLabel: labMeta.label,
        companyHex: String(st.companyHex || labMeta.hex),
        year: st.year ? String(st.year) : '',
        title: title,
        shortTitle: shortTitle,
        tldr: tldr,
        wordCount: wordCount,
        estMins: estMins,
        questionCards: qCount,
        prev: st.prev ? String(st.prev).trim() : null,
        next: st.next ? String(st.next).trim() : null,
        modelIds: Array.isArray(st.modelIds) ? st.modelIds.slice() : [],
      };
      list.push(norm);
      byId[id] = norm;
    }

    /* 若元数据缺 prev/next 指针，按序列自动补齐 */
    for (var j = 0; j < list.length; j++) {
      if (!list[j].prev && j > 0) list[j].prev = list[j - 1].id;
      if (!list[j].next && j < list.length - 1) list[j].next = list[j + 1].id;
    }

    _storiesCache = { list: list, byId: byId };
    _storiesSig = sig;
    return _storiesCache;
  }

  function loadStoryContentSafe(chapterId) {
    var id = String(chapterId || '').trim();
    if (!id) return null;

    var raw = null;
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getStoryContent === 'function') {
        raw = root.SQX_NATIVE_DATA.getStoryContent(id);
      }
    } catch (_) {}

    if (!raw) {
      try {
        if (root.SQX_STORIES && root.SQX_STORIES[id]) {
          raw = root.SQX_STORIES[id];
        }
      } catch (_) {}
    }

    if (!raw) return null;
    if (typeof raw === 'string') {
      return { id: id, md: raw, title: '', tldr: '' };
    }
    if (typeof raw === 'object') {
      return {
        id: id,
        md: String(raw.md || raw.markdown || raw.content || raw.body || raw.text || ''),
        title: cleanPlainText(raw.title || ''),
        tldr: cleanPlainText(raw.tldr || raw.summary || ''),
        dilemmas: Array.isArray(raw.dilemmas) ? raw.dilemmas : [],
      };
    }
    return null;
  }

  /* ---------- 154 模型档案 + 312 前沿榜单融合速查库 ---------- */
  var _lookupCache = null;
  var _lookupSig = '';

  function getCompanyHexSafe(name) {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getCompanyHex === 'function') {
        return root.SQX_NATIVE_DATA.getCompanyHex(name);
      }
    } catch (_) {}
    return '#424245';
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

  function getBenchmarksAllSafe() {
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

  function loadLookupCatalog() {
    var models = getModelsSafe();
    var benchmarks = getBenchmarksAllSafe();
    var sig = models.length + ':' + benchmarks.length;
    if (_lookupCache && _lookupSig === sig) return _lookupCache;

    var rawBmByKey = Object.create(null);
    try {
      if (root.SQX_BENCHMARKS_DATA && Array.isArray(root.SQX_BENCHMARKS_DATA.models)) {
        var rbm = root.SQX_BENCHMARKS_DATA.models;
        for (var r = 0; r < rbm.length; r++) {
          if (rbm[r] && rbm[r].k) rawBmByKey[String(rbm[r].k)] = rbm[r];
        }
      }
    } catch (_) {}

    var benchByKey = Object.create(null);
    var benchNormList = [];
    for (var b = 0; b < benchmarks.length; b++) {
      var bm = benchmarks[b];
      if (!bm || !bm.key) continue;
      var bKey = String(bm.key);
      var rawBm = rawBmByKey[bKey] || null;
      var eciVal = bm.eci != null && Number.isFinite(Number(bm.eci)) ? Number(bm.eci) : null;
      var gpqaVal = bm.gpqa != null && Number.isFinite(Number(bm.gpqa)) ? Number(bm.gpqa) : null;
      var mathVal = bm.frontierMath != null && Number.isFinite(Number(bm.frontierMath))
        ? Number(bm.frontierMath)
        : (bm.math != null && Number.isFinite(Number(bm.math)) ? Number(bm.math) : null);
      var sweVal = bm.swe != null && Number.isFinite(Number(bm.swe))
        ? Number(bm.swe)
        : (rawBm && rawBm.s && rawBm.s.swe_bench_verified && Number.isFinite(Number(rawBm.s.swe_bench_verified.v))
          ? Number(rawBm.s.swe_bench_verified.v)
          : null);
      var isOpen = bm.openWeight != null ? Boolean(bm.openWeight) : Boolean(bm.open);
      var ctxRaw = bm.ctx != null ? bm.ctx : (rawBm && rawBm.a && rawBm.a.ctx ? rawBm.a.ctx : '');
      var normBm = {
        key: bKey,
        name: cleanPlainText(bm.name || bKey),
        org: cleanPlainText(bm.org || 'Other'),
        orgHex: String(bm.orgHex || getCompanyHexSafe(bm.org || '')),
        date: String(bm.date || ''),
        openWeight: isOpen,
        rank: b + 1,
        eci: eciVal,
        gpqa: gpqaVal,
        math: mathVal,
        swe: sweVal,
        ctxLabel: ctxRaw ? formatContextCompact(ctxRaw, ctxRaw) : '',
        rawBm: rawBm,
      };
      benchByKey[bKey] = normBm;
      benchNormList.push(normBm);
    }

    var allMap = Object.create(null);
    var kbList = [];
    var openList = [];

    for (var i = 0; i < models.length; i++) {
      var m = models[i];
      if (!m || !m.key) continue;
      var key = String(m.key);
      var bmMatch = benchByKey[key] || null;
      var isProp = Boolean(m.isProprietary);
      var isOpenKb = !isProp || Boolean(bmMatch && bmMatch.openWeight);
      var totalStr = String(m.total || (isProp ? '未公开' : '')).trim() || '未公开';
      var activeStr = String(m.active || (isProp ? '未公开' : totalStr)).trim() || '未公开';
      var kvStr = String(m.kv || (m.kvUnknown ? '未公开' : '')).trim() || '未公开';
      var attnStr = cleanPlainText(m.attention || '');
      var attnShort = compactAttentionLabel(attnStr);
      var ctxStr = formatContextCompact(m.contextTokens, m.context || m.contextLabel || m.contextRaw);

      var entry = {
        key: key,
        inKb: true,
        name: cleanPlainText(m.name || key),
        company: cleanPlainText(m.company || (bmMatch ? bmMatch.org : 'Other')),
        companyHex: String(m.companyHex || (bmMatch ? bmMatch.orgHex : getCompanyHexSafe(m.company))),
        date: String(m.date || (bmMatch ? bmMatch.date : '')),
        total: totalStr,
        active: activeStr,
        totalB: Number(m.totalB) || 0,
        activeB: Number(m.activeB) || 0,
        isMoE: Boolean(m.isMoE),
        isProprietary: isProp,
        openWeight: isOpenKb,
        context: ctxStr,
        contextTokens: Number(m.contextTokens) || 0,
        attention: attnStr || '未公开',
        attentionShort: attnShort,
        layerMix: cleanPlainText(m.layerMix || ''),
        blocks: Array.isArray(m.blocks) ? m.blocks.slice() : [],
        decoderZh: cleanPlainText(m.decoderZh || m.decoder || (isProp ? '闭源旗舰' : '稠密')),
        kv: kvStr,
        kvKiB: Number(m.kvKiB) || 0,
        kvRating: cleanPlainText(m.kvRating || ''),
        kvUnknown: Boolean(m.kvUnknown || /^未公开$|^n\/a$/i.test(kvStr)),
        summary: cleanPlainText(m.summary || (bmMatch && bmMatch.rawBm && bmMatch.rawBm.zh) || ''),
        detail: cleanPlainText(m.detail || ''),
        concepts: Array.isArray(m.concepts) ? m.concepts.map(cleanPlainText).filter(Boolean) : [],
        benchRank: bmMatch ? bmMatch.rank : null,
        eci: bmMatch ? bmMatch.eci : null,
        gpqa: bmMatch ? bmMatch.gpqa : null,
        math: bmMatch ? bmMatch.math : null,
        swe: bmMatch ? bmMatch.swe : null,
        searchBlob: '',
      };

      entry.searchBlob = normalizeSearchKey([
        entry.name, entry.key, entry.company, entry.attention, entry.decoderZh,
        entry.total, entry.active, entry.kv, entry.summary, entry.concepts.join(' '),
        entry.openWeight ? '开源 open weight' : '闭源 proprietary api',
      ].join(' '));

      allMap[key] = entry;
      kbList.push(entry);
      if (entry.openWeight) openList.push(entry);
    }

    var rankList = [];
    var allSearchList = kbList.slice();

    for (var j = 0; j < benchNormList.length; j++) {
      var bn = benchNormList[j];
      var existing = allMap[bn.key];
      if (existing) {
        rankList.push(existing);
        continue;
      }
      var rb = bn.rawBm || null;
      var aObj = (rb && rb.a && typeof rb.a === 'object') ? rb.a : null;
      var tpVal = aObj && Number.isFinite(Number(aObj.tp)) && Number(aObj.tp) > 0 ? Number(aObj.tp) : 0;
      var apVal = aObj && Number.isFinite(Number(aObj.ap)) && Number(aObj.ap) > 0 ? Number(aObj.ap) : 0;
      var kvKibVal = aObj && Number.isFinite(Number(aObj.kvKib)) && Number(aObj.kvKib) > 0 ? Number(aObj.kvKib) : 0;
      var attRaw = aObj && aObj.att ? cleanPlainText(aObj.att) : '';
      var ctxLabel = bn.ctxLabel || '未公开';
      var bmSummary = cleanPlainText(rb && rb.zh ? rb.zh : '');
      if (!bmSummary) {
        var scoreBits = [];
        if (bn.eci != null) scoreBits.push('ECI ' + bn.eci.toFixed(1));
        if (bn.gpqa != null) scoreBits.push('GPQA ' + bn.gpqa.toFixed(1) + '%');
        if (bn.math != null) scoreBits.push('FrontierMath ' + bn.math.toFixed(1) + '%');
        if (bn.swe != null) scoreBits.push('SWE ' + bn.swe.toFixed(1) + '%');
        bmSummary = bn.org + (bn.date ? (' · ' + bn.date + ' 发布') : '') +
          '，' + (bn.openWeight ? '开源权重模型' : '闭源 API 模型') +
          (scoreBits.length ? ('；已核验榜单指标：' + scoreBits.join('、') + '。') : '。');
      }

      var bmEntry = {
        key: bn.key,
        inKb: false,
        name: bn.name,
        company: bn.org,
        companyHex: bn.orgHex,
        date: bn.date,
        total: tpVal > 0 ? (tpVal + 'B') : '未公开',
        active: apVal > 0 ? (apVal + 'B') : (tpVal > 0 ? (tpVal + 'B') : '未公开'),
        totalB: tpVal,
        activeB: apVal || tpVal,
        isMoE: tpVal > 0 && apVal > 0 && apVal < tpVal * 0.99,
        isProprietary: !bn.openWeight,
        openWeight: bn.openWeight,
        context: ctxLabel,
        contextTokens: (aObj && Number(aObj.ctx)) || 0,
        attention: attRaw || '未公开',
        attentionShort: compactAttentionLabel(attRaw),
        layerMix: '',
        blocks: [],
        decoderZh: cleanPlainText((rb && rb.dec) || (bn.openWeight ? '开源权重' : '闭源旗舰')),
        kv: kvKibVal > 0 ? (kvKibVal + ' KiB') : '未公开',
        kvKiB: kvKibVal,
        kvRating: cleanPlainText((aObj && aObj.kvR) || ''),
        kvUnknown: kvKibVal <= 0,
        summary: bmSummary,
        detail: '',
        concepts: [],
        benchRank: bn.rank,
        eci: bn.eci,
        gpqa: bn.gpqa,
        math: bn.math,
        swe: bn.swe,
        searchBlob: '',
      };

      bmEntry.searchBlob = normalizeSearchKey([
        bmEntry.name, bmEntry.key, bmEntry.company, bmEntry.attention, bmEntry.decoderZh,
        bmEntry.total, bmEntry.summary,
        bmEntry.openWeight ? '开源 open weight' : '闭源 proprietary api',
      ].join(' '));

      allMap[bn.key] = bmEntry;
      rankList.push(bmEntry);
      allSearchList.push(bmEntry);
    }

    _lookupCache = {
      kbList: kbList,
      openList: openList,
      rankList: rankList,
      allSearchList: allSearchList,
      allMap: allMap,
      kbCount: kbList.length,
      benchCount: rankList.length,
    };
    _lookupSig = sig;
    return _lookupCache;
  }

  function matchLookupItems(list, queryRaw) {
    var qNorm = normalizeSearchKey(queryRaw);
    if (!qNorm) return list;
    var tokens = qNorm.split(' ').filter(Boolean);
    if (!tokens.length) return list;

    var scored = [];
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      var ok = true;
      for (var t = 0; t < tokens.length; t++) {
        if (m.searchBlob.indexOf(tokens[t]) === -1) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      var nameKey = normalizeSearchKey(m.name + ' ' + m.key);
      var s = 10 + (m.inKb ? 8 : 0);
      if (nameKey === qNorm) s += 120;
      else if (nameKey.indexOf(qNorm) === 0) s += 80;
      else if (nameKey.indexOf(qNorm) !== -1) s += 45;
      if (m.eci != null) s += Math.min(18, m.eci / 12);
      scored.push({ s: s, item: m });
    }
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored.map(function (x) { return x.item; });
  }

  /* ---------- 层参数构成比例条（Attention / MoE-FFN / Embed） ---------- */
  function computeLayerComposition(m) {
    var attnPct = 0;
    var ffnPct = 0;
    var embedPct = 0;
    var estimated = false;

    if (m && Array.isArray(m.blocks) && m.blocks.length >= 4) {
      for (var i = 0; i < m.blocks.length; i++) {
        var b = m.blocks[i];
        if (!b) continue;
        var pct = Number(b.vramSharePct) || 0;
        if (b.id === 'attn') attnPct += pct;
        else if (b.id === 'ffn') ffnPct += pct;
        else embedPct += pct;
      }
    }

    var sum = attnPct + ffnPct + embedPct;
    if (sum <= 0) {
      estimated = true;
      if (m && m.isMoE) {
        attnPct = m.isProprietary ? 14 : 10;
        ffnPct = m.isProprietary ? 78 : 83;
        embedPct = 100 - attnPct - ffnPct;
      } else if (m && m.totalB >= 70) {
        attnPct = 26;
        ffnPct = 66;
        embedPct = 8;
      } else if (m && m.totalB > 0 && m.totalB < 7) {
        attnPct = 25;
        ffnPct = 47;
        embedPct = 28;
      } else {
        attnPct = 27;
        ffnPct = 62;
        embedPct = 11;
      }
    } else if (sum !== 100) {
      attnPct = Math.round((attnPct / sum) * 100);
      ffnPct = Math.round((ffnPct / sum) * 100);
      embedPct = Math.max(1, 100 - attnPct - ffnPct);
    }

    var attnName = m && m.attentionShort ? m.attentionShort : 'Attention';
    var ffnName = m && m.isMoE ? 'MoE-FFN' : 'Dense FFN';
    var embedName = 'Embed & Head';

    return {
      estimated: estimated || Boolean(m && m.isProprietary),
      layerMix: (m && m.layerMix) || (m && m.decoderZh) || '',
      segments: [
        { key: 'attn',  label: attnName,  pct: attnPct },
        { key: 'ffn',   label: ffnName,   pct: ffnPct, isMoE: Boolean(m && m.isMoE) },
        { key: 'embed', label: embedName, pct: embedPct },
      ],
    };
  }

  function renderLayerStripHtml(m) {
    var comp = computeLayerComposition(m);
    var segs = comp.segments;

    /* 若外部可视化引擎 SQX_VIZ 提供兼容层带接口，安全优先尝试；否则使用原生精密比例条 */
    var customBarHtml = '';
    try {
      if (root.SQX_VIZ && typeof root.SQX_VIZ.renderLayerCompositionStrip === 'function') {
        var maybe = root.SQX_VIZ.renderLayerCompositionStrip(m, comp);
        if (typeof maybe === 'string' && maybe.trim()) customBarHtml = maybe;
      }
    } catch (_) {
      customBarHtml = '';
    }

    var barHtml = customBarHtml || (
      '<div class="sqx-m2-layer-bar" role="img" aria-label="' +
        esc(segs.map(function (s) { return s.label + ' ' + s.pct + '%'; }).join('，')) + '">' +
        segs.map(function (s) {
          var w = Math.max(3, s.pct);
          return '<span class="sqx-m2-layer-seg is-' + s.key + (s.isMoE ? ' is-moe' : '') + '" style="flex:' + w + ' 0 0%"></span>';
        }).join('') +
      '</div>'
    );

    return (
      '<div class="sqx-m2-layer-card">' +
        '<div class="sqx-m2-layer-head">' +
          '<span class="sqx-m2-layer-title">层参数构成' + (comp.estimated ? '（架构估算）' : '') + '</span>' +
          (comp.layerMix ? '<span class="sqx-m2-layer-mix font-num">' + esc(comp.layerMix) + '</span>' : '') +
        '</div>' +
        barHtml +
        '<div class="sqx-m2-layer-legend font-num">' +
          segs.map(function (s) {
            return (
              '<div class="sqx-m2-layer-item">' +
                '<span class="sqx-m2-layer-dot is-' + s.key + (s.isMoE ? ' is-moe' : '') + '" aria-hidden="true"></span>' +
                '<span class="sqx-m2-layer-lbl">' + esc(s.label) + '</span>' +
                '<strong class="sqx-m2-layer-pct">' + s.pct + '%</strong>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- 显存演算（INT4 / FP8 / BF16）与单卡/多卡推荐 ---------- */
  function estimateVramForModel(m, weightBits, contextTokens) {
    if (!m || !m.inKb || m.isProprietary || m.totalB <= 0) {
      return { undisclosed: true };
    }
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.estimateVram === 'function') {
        var res = root.SQX_NATIVE_DATA.estimateVram(m.key, {
          weightBits: weightBits,
          kvBits: 16,
          contextTokens: contextTokens,
          batchSize: 1,
        });
        if (res && !res.undisclosed && res.totalGiB > 0) {
          return res;
        }
      }
    } catch (_) {}
    return { undisclosed: true };
  }

  function pickGpuRecommendation(vram) {
    if (!vram || vram.undisclosed || !Array.isArray(vram.gpus) || !vram.gpus.length) {
      return { badge: '未公开', speed: '', multiNote: '' };
    }
    var byName = Object.create(null);
    for (var i = 0; i < vram.gpus.length; i++) {
      var g = vram.gpus[i];
      if (!g || !g.name) continue;
      if (/4090/i.test(g.name)) byName.rtx4090 = g;
      else if (/A100/i.test(g.name)) byName.a100 = g;
      else if (/H100/i.test(g.name)) byName.h100 = g;
      else if (/H200/i.test(g.name)) byName.h200 = g;
    }

    var rtx = byName.rtx4090;
    var a100 = byName.a100;
    var h100 = byName.h100;
    var h200 = byName.h200;

    if (rtx && rtx.minCards === 1) {
      return {
        badge: '单卡 RTX 4090',
        speed: '~' + rtx.tokPerSec + ' tok/s',
        multiNote: '24GB 可跑',
      };
    }
    if (rtx && rtx.minCards === 2) {
      return {
        badge: '2× 4090 / 单卡 A100',
        speed: a100 ? ('~' + a100.tokPerSec + ' tok/s') : ('~' + rtx.tokPerSec + ' tok/s'),
        multiNote: '80GB 单卡更稳',
      };
    }
    if (h100 && h100.minCards === 1) {
      return {
        badge: '单卡 H100 80GB',
        speed: '~' + h100.tokPerSec + ' tok/s',
        multiNote: '单卡数据中心',
      };
    }
    if (h200 && h200.minCards === 1) {
      return {
        badge: '单卡 H200 141GB',
        speed: '~' + h200.tokPerSec + ' tok/s',
        multiNote: h100 ? ('或 ' + h100.minCards + '× H100') : '单卡大显存',
      };
    }
    if (h100 && h100.minCards <= 8) {
      var alt = (h200 && h200.minCards < h100.minCards) ? ('或 ' + h200.minCards + '× H200') : '单机多卡';
      return {
        badge: h100.minCards + '× H100 80GB',
        speed: '~' + h100.tokPerSec + ' tok/s',
        multiNote: alt,
      };
    }
    if (h200) {
      return {
        badge: h200.minCards + '× H200 141GB',
        speed: '~' + h200.tokPerSec + ' tok/s',
        multiNote: h200.minCards > 8 ? '多机集群推理' : '单机 8 卡',
      };
    }
    var first = vram.gpus[0];
    return {
      badge: (first.minCards === 1 ? '单卡 ' : (first.minCards + '× ')) + first.name,
      speed: first.tokPerSec ? ('~' + first.tokPerSec + ' tok/s') : '',
      multiNote: '',
    };
  }

  function getRelatedStoriesForModelSafe(modelKey) {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getRelatedForModel === 'function') {
        var rel = root.SQX_NATIVE_DATA.getRelatedForModel(modelKey);
        if (rel && Array.isArray(rel.stories) && rel.stories.length > 0) {
          return rel.stories.slice(0, 2);
        }
      }
    } catch (_) {}
    return [];
  }

  /* ---------- Apple Books 故事正文与 ::: 问题卡 ::: 互动解析 ---------- */
  function renderStoryInline(rawText) {
    var s = String(rawText == null ? '' : rawText);
    if (!s) return '';

    /* 先抽取行内代码与安全链接，防止内部字符被公式或加粗规则误改 */
    var placeholders = [];
    function stash(html) {
      var idx = placeholders.length;
      placeholders.push(html);
      return '\u0000PH' + idx + '\u0000';
    }

    /* 1. 行内代码 `...` */
    s = s.replace(/`([^`\n]+)`/g, function (_m, code) {
      return stash('<code class="sqx-m2-story-code">' + esc(code) + '</code>');
    });

    /* 2. Markdown 外链 [label](https://...) */
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (_m, label, url) {
      return stash(
        '<a class="sqx-m2-story-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' +
          esc(cleanPlainText(label)) + ' ↗</a>'
      );
    });

    /* 3. 清除任何可能残留的裸 TeX 记号 */
    s = cleanPlainText(s);

    /* 4. HTML 转义后再恢复规范 Markdown 行内标记 */
    s = esc(s);

    /* 5. 高亮 ==...== */
    s = s.replace(/==([^=\n]+?)==/g, '<mark class="sqx-m2-story-mark">$1</mark>');

    /* 6. 加粗 **...** */
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');

    /* 7. 文内角标引用 [1][2] */
    s = s.replace(/\[(\d{1,2})\]/g, '<sup class="sqx-m2-story-ref font-num">[$1]</sup>');

    /* 8. 还原占位符 */
    s = s.replace(/\u0000PH(\d+)\u0000/g, function (_m, idx) {
      return placeholders[Number(idx)] || '';
    });

    return s;
  }

  function parseDilemmaBlock(cardNum, rawBody) {
    var body = String(rawBody || '').trim();
    var parts = body.split(/\n---\n/);
    var qPart = (parts[0] || '').trim();
    var aPart = parts.slice(1).join('\n---\n').trim();

    /* 解析题干标题、场景说明与 A/B/C 选项 */
    var optRe = /^\*\*([A-F])\.\s*([^\n*]+?)\*\*\s*(?:\n([\s\S]*?))?(?=^\*\*[A-F]\.|$)/gm;
    var firstOptIdx = qPart.search(/^\*\*[A-F]\./m);
    var headPart = firstOptIdx >= 0 ? qPart.slice(0, firstOptIdx).trim() : qPart;
    var optsPart = firstOptIdx >= 0 ? qPart.slice(firstOptIdx).trim() : '';

    var headLines = headPart.split(/\n+/).map(function (l) { return l.trim(); }).filter(Boolean);
    var questionTitle = '';
    var situationLines = [];
    if (headLines.length > 0) {
      questionTitle = headLines[0].replace(/^\*\*(.+)\*\*$/, '$1').trim();
      situationLines = headLines.slice(1);
    }

    var options = [];
    var om;
    while ((om = optRe.exec(optsPart)) !== null) {
      options.push({
        key: om[1].toUpperCase(),
        title: om[2].trim(),
        desc: (om[3] || '').replace(/\s+/g, ' ').trim(),
      });
    }

    /* 解析真实团队选择与复盘正文 */
    var aLines = aPart.split('\n');
    var firstAnswerLine = (aLines[0] || '').trim();
    var teamLabel = '研发团队实选';
    var teamKey = '';
    var teamSummary = '';
    var ansMatch = firstAnswerLine.match(/^\*\*([^*]+?)\*\*\s*([A-F])\s*(?:[·:：\-]\s*)?(.*)$/);
    if (ansMatch) {
      teamLabel = ansMatch[1].replace(/[：:]\s*$/, '').trim();
      teamKey = ansMatch[2].toUpperCase();
      teamSummary = (ansMatch[3] || '').trim();
    } else {
      var looseKey = firstAnswerLine.match(/\b([A-F])\b/);
      if (looseKey) teamKey = looseKey[1].toUpperCase();
      teamSummary = firstAnswerLine.replace(/\*\*/g, '').trim();
    }

    var rationaleParas = aLines.slice(1).join('\n').trim().split(/\n{2,}/).map(function (p) {
      return p.replace(/\n+/g, ' ').trim();
    }).filter(Boolean);

    return {
      num: Number(cardNum) || 1,
      questionTitle: questionTitle,
      situation: situationLines.join(' '),
      options: options,
      teamLabel: teamLabel,
      teamKey: teamKey,
      teamSummary: teamSummary,
      rationaleParas: rationaleParas,
    };
  }

  function renderDilemmaCardHtml(chapterId, card, pickedKey, accentHex) {
    var dKey = chapterId + ':' + card.num;
    var revealed = Boolean(pickedKey);
    var matchedTeam = revealed && card.teamKey && pickedKey === card.teamKey;
    var dotHex = resolveDotColor(accentHex || '#0071e3', '#0071e3');

    var html =
      '<aside class="sqx-m2-dilemma' + (revealed ? ' is-revealed' : '') + '" data-dilemma-card="' + esc(dKey) + '" ' +
        'style="--sqx-dilemma-accent:' + esc(dotHex) + '">' +
        '<div class="sqx-m2-dilemma-head">' +
          '<span class="sqx-m2-dilemma-badge font-num">' +
            '<i class="sqx-m2-dilemma-dot" style="background:' + esc(dotHex) + '" aria-hidden="true"></i>' +
            '<span>研发抉择 ' + card.num + '</span>' +
          '</span>' +
          (revealed
            ? '<button type="button" class="sqx-m2-dilemma-reset" data-dilemma-reset="' + esc(dKey) + '">重选</button>'
            : '<span class="sqx-m2-dilemma-hint">选一项揭晓真实决策</span>') +
        '</div>' +
        '<h4 class="sqx-m2-dilemma-q">' + renderStoryInline(card.questionTitle) + '</h4>' +
        (card.situation ? '<p class="sqx-m2-dilemma-sit">' + renderStoryInline(card.situation) + '</p>' : '') +
        '<div class="sqx-m2-dilemma-opts" role="group" aria-label="研发抉择选项">';

    for (var i = 0; i < card.options.length; i++) {
      var opt = card.options[i];
      var isPicked = revealed && pickedKey === opt.key;
      var isTeam = revealed && card.teamKey === opt.key;
      var cls = 'sqx-m2-dilemma-opt';
      if (isTeam) cls += ' is-team';
      else if (isPicked) cls += ' is-picked';
      else if (revealed) cls += ' is-dim';

      html +=
        '<button type="button" class="' + cls + '" data-dilemma-pick="' + esc(dKey) + '" data-dilemma-opt="' + esc(opt.key) + '"' + (revealed ? ' disabled' : '') + '>' +
          '<span class="sqx-m2-dilemma-key font-num">' + esc(opt.key) + '</span>' +
          '<span class="sqx-m2-dilemma-opt-body">' +
            '<span class="sqx-m2-dilemma-opt-top">' +
              '<span class="sqx-m2-dilemma-opt-title">' + renderStoryInline(opt.title) + '</span>' +
              (isTeam ? '<span class="sqx-m2-dilemma-tag is-team">团队实选</span>' : '') +
              (!isTeam && isPicked ? '<span class="sqx-m2-dilemma-tag is-picked">你的选择</span>' : '') +
            '</span>' +
            (opt.desc ? '<span class="sqx-m2-dilemma-opt-desc">' + renderStoryInline(opt.desc) + '</span>' : '') +
          '</span>' +
        '</button>';
    }

    html += '</div>';

    if (revealed) {
      html +=
        '<div class="sqx-m2-dilemma-reveal' + (matchedTeam ? ' is-match' : '') + '">' +
          '<div class="sqx-m2-dilemma-verdict">' +
            '<span class="sqx-m2-dilemma-verdict-pill">' +
              (matchedTeam
                ? '与' + esc(card.teamLabel.replace(/选了$/, '')) + '判断一致'
                : '你选了 ' + esc(pickedKey) + ' · ' + esc(card.teamLabel) + ' ' + esc(card.teamKey)) +
            '</span>' +
          '</div>' +
          (card.teamSummary
            ? '<div class="sqx-m2-dilemma-answer-lead"><strong>' + esc(card.teamKey) + ' · </strong>' + renderStoryInline(card.teamSummary) + '</div>'
            : '') +
          card.rationaleParas.map(function (para) {
            return '<p class="sqx-m2-dilemma-rationale">' + renderStoryInline(para) + '</p>';
          }).join('') +
        '</div>';
    }

    html += '</aside>';
    return html;
  }

  function renderStoryMarkdown(md, chapterMeta, dilemmaPicks, fallbackDilemmas) {
    var text = String(md || '').replace(/\r\n/g, '\n').trim();
    var dilemmasByKey = Object.create(null);
    if (!text) {
      var fbHtml = '<p class="sqx-m2-story-p">' + renderStoryInline(chapterMeta.tldr || '本章离线全文包未挂载，以下呈现核心研发抉择卡。') + '</p>';
      if (Array.isArray(fallbackDilemmas) && fallbackDilemmas.length > 0) {
        for (var fi = 0; fi < fallbackDilemmas.length; fi++) {
          var fd = fallbackDilemmas[fi];
          if (!fd || !Array.isArray(fd.opts) || !fd.opts.length) continue;
          var num = fi + 1;
          var fbCard = {
            num: num,
            questionTitle: cleanPlainText(fd.title || fd.q || ('研发抉择 ' + num)),
            situation: cleanPlainText(fd.situation || ''),
            options: fd.opts.map(function (o, oi) {
              var cleaned = cleanPlainText(o).replace(/^[A-F][.、．]\s*/, '');
              return { key: CHOICE_LETTERS[oi] || String(oi + 1), title: cleaned, desc: '' };
            }),
            teamLabel: cleanPlainText((fd.company || chapterMeta.companyLabel || '') + '团队选了'),
            teamKey: CHOICE_LETTERS[Number(fd.a) || 0] || 'A',
            teamSummary: cleanPlainText(fd.teamPick || ''),
            rationaleParas: fd.why ? [cleanPlainText(fd.why)] : [],
          };
          var fdKey = chapterMeta.id + ':' + num;
          dilemmasByKey[fdKey] = fbCard;
          fbHtml += renderDilemmaCardHtml(chapterMeta.id, fbCard, dilemmaPicks[fdKey] || '', chapterMeta.companyHex);
        }
      }
      return {
        html: fbHtml,
        dilemmasByKey: dilemmasByKey,
      };
    }
    var blocks = [];
    var cardRe = /^:::\s*问题卡\s*(\d+)\s*:::\s*\n([\s\S]*?)^:::\s*$/gm;
    var lastIdx = 0;
    var match;

    while ((match = cardRe.exec(text)) !== null) {
      if (match.index > lastIdx) {
        blocks.push({ type: 'md', text: text.slice(lastIdx, match.index) });
      }
      var card = parseDilemmaBlock(match[1], match[2]);
      dilemmasByKey[chapterMeta.id + ':' + card.num] = card;
      blocks.push({ type: 'dilemma', card: card });
      lastIdx = cardRe.lastIndex;
    }
    if (lastIdx < text.length) {
      blocks.push({ type: 'md', text: text.slice(lastIdx) });
    }

    var inRefs = false;
    var outHtml = '';

    for (var b = 0; b < blocks.length; b++) {
      var blk = blocks[b];
      if (blk.type === 'dilemma') {
        var dKey = chapterMeta.id + ':' + blk.card.num;
        var picked = dilemmaPicks[dKey] || '';
        outHtml += renderDilemmaCardHtml(chapterMeta.id, blk.card, picked, chapterMeta.companyHex);
        continue;
      }

      var lines = blk.text.split('\n');
      var paraBuf = [];
      var listBuf = [];

      function flushPara() {
        if (!paraBuf.length) return;
        var joined = paraBuf.join(' ').trim();
        paraBuf = [];
        if (joined) {
          outHtml += '<p class="sqx-m2-story-p">' + renderStoryInline(joined) + '</p>';
        }
      }

      function flushList() {
        if (!listBuf.length) return;
        var cls = inRefs ? 'sqx-m2-story-refs' : 'sqx-m2-story-ul';
        outHtml += '<ul class="' + cls + '">' + listBuf.map(function (li) {
          return '<li>' + renderStoryInline(li) + '</li>';
        }).join('') + '</ul>';
        listBuf = [];
      }

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (!line) {
          flushPara();
          flushList();
          continue;
        }
        /* 跳过首行重复的 # 1-01 章节总标题 */
        if (/^#\s+/.test(line)) {
          flushPara();
          flushList();
          continue;
        }
        if (/^##\s+/.test(line)) {
          flushPara();
          flushList();
          var h2Text = line.replace(/^##\s+/, '').trim();
          inRefs = /参考文献/.test(h2Text);
          outHtml += '<h2 class="sqx-m2-story-h2' + (inRefs ? ' is-refs' : '') + '">' + renderStoryInline(h2Text) + '</h2>';
          continue;
        }
        if (/^###\s+/.test(line)) {
          flushPara();
          flushList();
          outHtml += '<h3 class="sqx-m2-story-h3">' + renderStoryInline(line.replace(/^###\s+/, '').trim()) + '</h3>';
          continue;
        }
        if (/^[-*]\s+/.test(line)) {
          flushPara();
          listBuf.push(line.replace(/^[-*]\s+/, '').trim());
          continue;
        }
        if (/^---+$/.test(line)) {
          flushPara();
          flushList();
          outHtml += '<hr class="sqx-m2-story-hr" />';
          continue;
        }
        flushList();
        paraBuf.push(line);
      }
      flushPara();
      flushList();
    }

    return {
      html: outHtml,
      dilemmasByKey: dilemmasByKey,
    };
  }

  /* ---------- 电脑深挖队列 ---------- */
  function getDeskQueueSafe() {
    try {
      if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.list === 'function') {
        var items = root.SQX_DESK_QUEUE.list();
        if (Array.isArray(items)) return items;
      }
    } catch (_) {}
    try {
      if (root.localStorage) {
        var raw = root.localStorage.getItem(FALLBACK_DESK_KEY);
        var parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function hasDeskItem(id) {
    try {
      if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.has === 'function') {
        return Boolean(root.SQX_DESK_QUEUE.has(id));
      }
    } catch (_) {}
    var list = getDeskQueueSafe();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return true;
    }
    return false;
  }

  function hasDeskModel(modelKey) {
    if (!modelKey) return false;
    return hasDeskItem('model:' + modelKey) || hasDeskItem(modelKey);
  }

  function hasDeskStory(chapterId) {
    if (!chapterId) return false;
    return hasDeskItem('story:' + chapterId) || hasDeskItem(chapterId);
  }

  function toggleDeskItem(payload) {
    try {
      if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.toggle === 'function') {
        return Boolean(root.SQX_DESK_QUEUE.toggle(payload));
      }
    } catch (_) {}
    return false;
  }

  function removeDeskItem(id) {
    try {
      if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.remove === 'function') {
        return Boolean(root.SQX_DESK_QUEUE.remove(id));
      }
    } catch (_) {}
    return false;
  }

  function clearDeskQueueSafe() {
    try {
      if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.clear === 'function') {
        root.SQX_DESK_QUEUE.clear();
        return true;
      }
    } catch (_) {}
    try {
      if (root.localStorage) {
        root.localStorage.setItem(FALLBACK_DESK_KEY, '[]');
        return true;
      }
    } catch (_) {}
    return false;
  }

  function extractStoryIdFromDeskItem(item) {
    if (!item) return '';
    var cat = loadStoriesCatalog();
    var direct = item.storyId || item.chapterId || '';
    if (direct && cat.byId[direct]) return direct;
    var rawId = String(item.id || '').trim();
    if (/^(?:story|chapter):/i.test(rawId)) {
      var stripped = rawId.replace(/^(?:story|chapter):/i, '').trim();
      if (cat.byId[stripped]) return stripped;
    }
    if ((item.kind === 'story' || item.kind === 'chapter') && cat.byId[rawId]) {
      return rawId;
    }
    if (/^[1-7]-0[1-7]$/.test(rawId) && cat.byId[rawId]) {
      return rawId;
    }
    return '';
  }

  function resolveDeskDotColor(item) {
    var stId = extractStoryIdFromDeskItem(item);
    if (stId) {
      var sCat = loadStoriesCatalog();
      var st = sCat.byId[stId];
      if (st && st.companyHex) return resolveDotColor(st.companyHex, '#3961df');
    }
    if (item && item.modelKey) {
      var cat = loadLookupCatalog();
      var found = cat.allMap[item.modelKey];
      if (found && found.companyHex) return resolveDotColor(found.companyHex, '#139271');
    }
    var meta = KIND_META[item && item.kind];
    return resolveDotColor((meta && meta.color) || '#0071e3', '#0071e3');
  }

  function buildDeskMarkdown(items) {
    var lines = ['# 三七弦 · 电脑端深挖清单', ''];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var kindLbl = (KIND_META[it.kind] && KIND_META[it.kind].label) || '深挖项';
      var line = '- [ ] **' + cleanPlainText(it.title || it.id) + '**';
      var meta = cleanPlainText(it.meta || '');
      if (meta) line += ' — ' + meta;
      else line += ' — ' + kindLbl;
      var stId = extractStoryIdFromDeskItem(it);
      if (it.modelKey) line += ' (`' + it.modelKey + '`)';
      else if (stId) line += ' (`story:' + stId + '`)';
      lines.push(line);
    }
    return lines.join('\n');
  }

  /* ==================== 3. Tab 4「图鉴与复盘」挂载与交互 ==================== */
  function mount(hostEl, options) {
    if (!hostEl) {
      return {
        destroy: function () {},
        refresh: function () {},
        setSegment: function () {},
        openModel: function () {},
        openStory: function () {},
        closeSheet: function () {},
      };
    }

    var opts = options || {};
    var destroyed = false;

    var state = {
      segment: 'lookup',
      reviewSub: 'wrong',
      reviewSubUserPicked: false,
      expandedWrongId: null,
      expandedCardId: null,
      wrongFeedbackById: Object.create(null),
      clearedWrongMap: Object.create(null),
      lookupQuery: '',
      lookupFilter: 'all',
      lookupLimit: LOOKUP_PAGE_SIZE,
      lookupShellMounted: false,
      timelineMounted: false,
      storyLabFilter: 'all',
      storyReadMap: loadJsonObject(STORY_READ_KEY),
      storyDilemmaPicks: loadJsonObject(STORY_DILEMMA_KEY),
      storyFontSize: loadReaderFontSize(),
      storyPaperMode: loadReaderPaperMode(),
      storyPaperUserPicked: hasSavedReaderPaperMode(),
      storiesLoading: false,
      storiesPromise: null,
      reviewDeepRequested: false,
      activeModelKey: null,
      activeStoryId: null,
      activeStoryDilemmas: Object.create(null),
      sheetCtxTokens: 32768,
      flashMsg: '',
      flashTone: 'green',
      flashTimer: null,
    };

    hostEl.innerHTML =
      '<div class="sqx-m2-rev-root">' +
        '<div class="sqx-m2-rev-sticky">' +
          '<div class="sqx-m2-rev-seg" role="tablist" aria-label="图鉴与复盘切换">' +
            '<div class="sqx-m2-rev-seg-thumb" aria-hidden="true"></div>' +
            SEGMENTS.map(function (seg) {
              var on = seg.key === state.segment;
              var hasBadge = seg.key === 'review' || seg.key === 'desk';
              return (
                '<button type="button" class="sqx-m2-rev-seg-btn' + (on ? ' is-active' : '') + '" ' +
                  'role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-rev-seg="' + seg.key + '">' +
                  '<span class="sqx-m2-rev-seg-lbl">' + esc(seg.label) + '</span>' +
                  (hasBadge
                    ? '<span class="sqx-m2-rev-seg-cnt font-num" data-rev-cnt="' + seg.key + '" hidden></span>'
                    : '') +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="sqx-m2-rev-flash" data-rev-flash hidden role="status" aria-live="polite"></div>' +
        '<div class="sqx-m2-rev-body" data-rev-body></div>' +
      '</div>';

    var rootEl = hostEl.querySelector('.sqx-m2-rev-root');
    var segEl = rootEl.querySelector('.sqx-m2-rev-seg');
    var segThumbEl = rootEl.querySelector('.sqx-m2-rev-seg-thumb');
    var segBtns = Array.prototype.slice.call(rootEl.querySelectorAll('.sqx-m2-rev-seg-btn'));
    var cntEls = {
      review: rootEl.querySelector('[data-rev-cnt="review"]'),
      desk:   rootEl.querySelector('[data-rev-cnt="desk"]'),
    };
    var flashEl = rootEl.querySelector('[data-rev-flash]');
    var bodyEl = rootEl.querySelector('[data-rev-body]');
    var timelineController = null;

    /* 1. Apple 底部模型详情抽屉：挂载在 .sqx-m-shell 内，避免被滚动 pane 裁切 */
    var sheetHost = (typeof hostEl.closest === 'function' && hostEl.closest('.sqx-m-shell')) || hostEl;
    var sheetWrapEl = document.createElement('div');
    sheetWrapEl.className = 'sqx-m2-sheet-wrap';
    sheetWrapEl.setAttribute('aria-hidden', 'true');
    sheetWrapEl.innerHTML =
      '<div class="sqx-m2-sheet-backdrop" data-sheet-close></div>' +
      '<div class="sqx-m2-sheet" role="dialog" aria-modal="true" aria-label="模型架构与显存速查"></div>';
    sheetHost.appendChild(sheetWrapEl);
    var sheetEl = sheetWrapEl.querySelector('.sqx-m2-sheet');

    /* 2. 全高 Apple Books 移动精读抽屉：同样挂载在 .sqx-m-shell 内 */
    var storyWrapEl = document.createElement('div');
    storyWrapEl.className = 'sqx-m2-story-wrap';
    storyWrapEl.setAttribute('aria-hidden', 'true');
    storyWrapEl.innerHTML =
      '<div class="sqx-m2-story-sheet" data-font-size="' + esc(state.storyFontSize) + '" data-paper-mode="' + esc(state.storyPaperMode) + '" role="dialog" aria-modal="true" aria-label="研发故事精读"></div>';
    sheetHost.appendChild(storyWrapEl);
    var storySheetEl = storyWrapEl.querySelector('.sqx-m2-story-sheet');

    /* 分段控制器弹簧滑块 */
    var segSlider = null;
    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachSlidingIndicator === 'function') {
      try {
        segSlider = root.SQX_SPRING.attachSlidingIndicator(segEl, '.sqx-m2-rev-seg-btn', 'sqx-m2-rev-seg-thumb');
      } catch (_) {
        segSlider = null;
      }
    }
    if (!segSlider && segThumbEl) {
      segThumbEl.classList.add('is-css-fallback');
    }

    function syncSegThumb(instant) {
      if (destroyed) return;
      var segRectW = segEl && typeof segEl.getBoundingClientRect === 'function'
        ? segEl.getBoundingClientRect().width : 0;
      if (segSlider && typeof segSlider.update === 'function' && segRectW > 10) {
        segSlider.update(Boolean(instant));
        return;
      }
      if (!segThumbEl) return;
      var idx = 0;
      for (var i = 0; i < SEGMENTS.length; i++) {
        if (SEGMENTS[i].key === state.segment) {
          idx = i;
          break;
        }
      }
      if (instant) segThumbEl.classList.add('is-instant');
      segThumbEl.style.opacity = '1';
      segThumbEl.style.transform = 'translate3d(' + (idx * 100) + '%, 0, 0)';
      if (instant) {
        requestAnimationFrame(function () {
          if (!destroyed && segThumbEl) segThumbEl.classList.remove('is-instant');
        });
      }
    }

    function notifyToast(msg) {
      if (!msg) return;
      if (typeof opts.onToast === 'function') {
        try { opts.onToast(msg); } catch (_) {}
      }
    }

    function showFlash(msg, tone) {
      if (destroyed || !flashEl || !msg) return;
      state.flashMsg = msg;
      state.flashTone = tone || 'green';
      flashEl.className = 'sqx-m2-rev-flash is-' + state.flashTone;
      flashEl.innerHTML =
        '<span class="sqx-m2-rev-flash-icon" aria-hidden="true">' +
          (state.flashTone === 'green'
            ? '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 8.3 3 3 6-6.3"/></svg>'
            : '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M8 5.2v3.3M8 11h.01"/></svg>') +
        '</span>' +
        '<span>' + esc(msg) + '</span>';
      flashEl.hidden = false;
      if (state.flashTimer) clearTimeout(state.flashTimer);
      state.flashTimer = setTimeout(function () {
        if (!destroyed && flashEl) {
          flashEl.hidden = true;
          state.flashMsg = '';
        }
      }, 2200);
    }

    function updateSegmentCounts(wrongCount, reviewCount, deskCount) {
      var counts = {
        review: (wrongCount || 0) + (reviewCount || 0),
        desk: deskCount || 0,
      };
      ['review', 'desk'].forEach(function (k) {
        var el = cntEls[k];
        if (!el) return;
        var n = counts[k] || 0;
        if (n > 0) {
          el.textContent = n > 99 ? '99+' : String(n);
          el.hidden = false;
        } else {
          el.textContent = '';
          el.hidden = true;
        }
      });
    }

    /* ==================== 分段 1：模型榜（154 模型 + 312 榜单） ==================== */
    function mountLookupShell() {
      var cat = loadLookupCatalog();
      bodyEl.innerHTML =
        '<div class="sqx-m2-lookup">' +
          '<div class="sqx-m2-lookup-search">' +
            '<svg class="sqx-m2-lookup-search-ic" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<circle cx="9" cy="9" r="5.6"/>' +
              '<path d="m13.3 13.3 3.7 3.7"/>' +
            '</svg>' +
            '<input type="search" class="sqx-m2-lookup-input" data-lookup-input ' +
              'placeholder="搜 ' + cat.kbCount + ' 模型架构或 ' + cat.benchCount + ' 榜单（如 DeepSeek、MLA）" ' +
              'value="' + esc(state.lookupQuery) + '" autocomplete="off" spellcheck="false" />' +
            '<button type="button" class="sqx-m2-lookup-clear" data-lookup-clear aria-label="清空搜索"' + (state.lookupQuery ? '' : ' hidden') + '>' +
              '<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m3 3 6 6M9 3 3 9"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="sqx-m2-lookup-bar">' +
            '<div class="sqx-m2-lookup-pills" role="group" aria-label="模型筛选">' +
              LOOKUP_FILTERS.map(function (f) {
                var on = f.key === state.lookupFilter;
                return (
                  '<button type="button" class="sqx-m2-lookup-pill' + (on ? ' is-active' : '') + '" ' +
                    'data-lookup-filter="' + f.key + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
                    esc(f.label) +
                  '</button>'
                );
              }).join('') +
            '</div>' +
            '<span class="sqx-m2-lookup-meta font-num" data-lookup-meta></span>' +
          '</div>' +
          '<div class="sqx-m2-lookup-list-host" data-lookup-list></div>' +
        '</div>';

      state.lookupShellMounted = true;
      updateLookupList();
    }

    function updateLookupList() {
      if (destroyed || !state.lookupShellMounted) return;
      var listHost = bodyEl.querySelector('[data-lookup-list]');
      var metaEl = bodyEl.querySelector('[data-lookup-meta]');
      var clearBtn = bodyEl.querySelector('[data-lookup-clear]');
      if (!listHost) return;

      var cat = loadLookupCatalog();
      var q = String(state.lookupQuery || '').trim();
      if (clearBtn) clearBtn.hidden = q.length === 0;

      bodyEl.querySelectorAll('[data-lookup-filter]').forEach(function (btn) {
        var on = btn.getAttribute('data-lookup-filter') === state.lookupFilter;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      });

      var baseList;
      if (state.lookupFilter === 'top') {
        baseList = cat.rankList;
      } else if (state.lookupFilter === 'open') {
        baseList = q ? cat.allSearchList.filter(function (x) { return x.openWeight; }) : cat.openList;
      } else {
        baseList = q ? cat.allSearchList : cat.kbList;
      }

      var filtered = q ? matchLookupItems(baseList, q) : baseList;
      var total = filtered.length;

      if (metaEl) {
        if (q) {
          metaEl.textContent = '命中 ' + total + ' 项';
        } else if (state.lookupFilter === 'top') {
          metaEl.textContent = cat.benchCount + ' 榜单';
        } else if (state.lookupFilter === 'open') {
          metaEl.textContent = total + ' 开源';
        } else {
          metaEl.textContent = cat.kbCount + ' 模型 · ' + cat.benchCount + ' 榜';
        }
      }

      if (total === 0) {
        listHost.innerHTML =
          '<div class="sqx-m2-rev-empty is-compact">' +
            '<p class="sqx-m2-rev-empty-text">未找到与「' + esc(q) + '」匹配的模型或榜单记录。</p>' +
            '<button type="button" class="sqx-m2-rev-empty-link" data-lookup-clear>清空筛选条件</button>' +
          '</div>';
        return;
      }

      var showCount = Math.min(total, state.lookupLimit);
      var isRankView = state.lookupFilter === 'top';
      var html = '<div class="sqx-m2-lookup-group">';

      for (var i = 0; i < showCount; i++) {
        var m = filtered[i];
        var dotColor = resolveDotColor(m.companyHex, '#424245');

        var totVal = (!m.isProprietary && m.total && m.total !== '未公开') ? m.total : (m.openWeight ? '开源' : '闭源');
        var actVal = (!m.isProprietary && m.active && m.active !== '未公开')
          ? (m.isMoE ? m.active : '全参')
          : (m.context && m.context !== '未公开' ? (m.context + '窗') : '—');
        var kvShort = (!m.kvUnknown && m.kv && m.kv !== '未公开')
          ? m.kv.replace(/\s*\/\s*tok(?:en)?/i, '').trim() + '/tok'
          : (m.attentionShort || '未公开');

        var specTotalLabel = (!m.isProprietary && m.total && m.total !== '未公开') ? '总参' : '权重';
        var specActLabel = (!m.isProprietary && m.active && m.active !== '未公开') ? '激活' : '窗口';
        var specKvLabel = (!m.kvUnknown && m.kv && m.kv !== '未公开') ? 'KV' : '结构';

        var metricTop = '';
        var metricSub = '';
        if (m.eci != null) {
          metricTop = 'ECI ' + m.eci.toFixed(1);
          if (m.attentionShort) {
            metricSub = m.attentionShort;
          } else if (m.gpqa != null) {
            metricSub = 'GPQA ' + m.gpqa.toFixed(0) + '%';
          }
        } else if (m.gpqa != null) {
          metricTop = 'GPQA ' + m.gpqa.toFixed(1) + '%';
          metricSub = m.attentionShort || (m.context && m.context !== '未公开' ? (m.context + ' ctx') : '');
        } else if (m.attentionShort) {
          metricTop = m.attentionShort;
          metricSub = m.context && m.context !== '未公开' ? (m.context + ' ctx') : (m.decoderZh || '');
        } else {
          metricTop = m.context && m.context !== '未公开' ? m.context : '—';
          metricSub = m.decoderZh || '';
        }

        html +=
          '<button type="button" class="sqx-m2-lookup-row" data-lookup-open="' + esc(m.key) + '" style="--sqx-co-bar:' + esc(dotColor) + '">' +
            '<span class="sqx-m2-lookup-accent" aria-hidden="true"></span>' +
            (isRankView && m.benchRank
              ? '<span class="sqx-m2-lookup-rank font-num' + (m.benchRank <= 3 ? ' is-top' : '') + '">#' + m.benchRank + '</span>'
              : '') +
            '<span class="sqx-m2-lookup-main">' +
              '<span class="sqx-m2-lookup-name-line">' +
                '<span class="sqx-m2-lookup-name">' + esc(m.name) + '</span>' +
                '<span class="sqx-m2-lookup-org">' + esc(m.company) + '</span>' +
              '</span>' +
              '<span class="sqx-m2-lookup-tabular font-num">' +
                '<span class="sqx-m2-lookup-tab-cell"><i class="sqx-m2-lookup-tab-k">' + specTotalLabel + '</i>' + esc(totVal) + '</span>' +
                '<span class="sqx-m2-lookup-tab-sep" aria-hidden="true">·</span>' +
                '<span class="sqx-m2-lookup-tab-cell"><i class="sqx-m2-lookup-tab-k">' + specActLabel + '</i>' + esc(actVal) + '</span>' +
                '<span class="sqx-m2-lookup-tab-sep" aria-hidden="true">·</span>' +
                '<span class="sqx-m2-lookup-tab-cell"><i class="sqx-m2-lookup-tab-k">' + specKvLabel + '</i>' + esc(kvShort) + '</span>' +
              '</span>' +
            '</span>' +
            '<span class="sqx-m2-lookup-right font-num">' +
              '<span class="sqx-m2-lookup-metric">' + esc(metricTop) + '</span>' +
              (metricSub ? '<span class="sqx-m2-lookup-metric-sub">' + esc(metricSub) + '</span>' : '') +
            '</span>' +
            '<span class="sqx-m2-lookup-arrow" aria-hidden="true">' +
              '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5.2 3.2 3.8 3.8-3.8 3.8"/></svg>' +
            '</span>' +
          '</button>';
      }

      html += '</div>';

      if (total > showCount) {
        var remaining = total - showCount;
        html +=
          '<div class="sqx-m2-lookup-more-wrap">' +
            '<button type="button" class="sqx-m2-lookup-more-btn font-num" data-lookup-more>展开更多（剩余 ' + remaining + ' 项）</button>' +
          '</div>';
      }

      listHost.innerHTML = html;
    }

    function isStoriesDatasetReady() {
      var D = root.SQX_NATIVE_DATA;
      if (D && typeof D.isDatasetLoaded === 'function') {
        return Boolean(D.isDatasetLoaded('stories'));
      }
      return Boolean(root.SQX_STORIES && Object.keys(root.SQX_STORIES).length > 0);
    }

    function ensureStoriesDatasetLoaded() {
      if (isStoriesDatasetReady()) return null;
      var D = root.SQX_NATIVE_DATA;
      if (!D || typeof D.ensureDataset !== 'function') return null;
      if (state.storiesPromise) return state.storiesPromise;
      state.storiesLoading = true;
      state.storiesPromise = Promise.resolve(D.ensureDataset('stories'))
        .catch(function () {})
        .then(function () {
          state.storiesLoading = false;
          state.storiesPromise = null;
          _storiesCache = null;
          _storiesSig = '';
          if (destroyed) return;
          if (state.segment === 'stories') {
            render(true);
          }
          if (state.activeStoryId && storySheetEl) {
            var prevScroll = storySheetEl.querySelector('[data-story-scroll]');
            var savedTop = prevScroll ? prevScroll.scrollTop : 0;
            renderStorySheetContent(false);
            var nextScroll = storySheetEl.querySelector('[data-story-scroll]');
            if (nextScroll && savedTop > 0) nextScroll.scrollTop = savedTop;
          }
        });
      return state.storiesPromise;
    }

    function ensureDeepDatasetForReview() {
      if (state.reviewDeepRequested) return;
      var D = root.SQX_NATIVE_DATA;
      if (!D || typeof D.ensureDataset !== 'function') return;
      if (typeof D.isDatasetLoaded === 'function' && D.isDatasetLoaded('deep')) return;
      state.reviewDeepRequested = true;
      Promise.resolve(D.ensureDataset('deep'))
        .catch(function () {})
        .then(function () {
          if (!destroyed && state.segment === 'review') {
            render(true);
          }
        });
    }

    /* ==================== 分段 2：故事集（7 册 49 章离线 Apple Books 精读器） ==================== */
    function countChapterDilemmasDone(chapterId) {
      var n = 0;
      for (var k = 1; k <= 3; k++) {
        if (state.storyDilemmaPicks[chapterId + ':' + k]) n++;
      }
      return n;
    }

    function renderStoriesSegment() {
      var cat = loadStoriesCatalog();
      var allStories = cat.list;
      var totalCount = allStories.length;
      var filtered = state.storyLabFilter === 'all'
        ? allStories
        : allStories.filter(function (st) { return st.company === state.storyLabFilter; });

      var html = '<div class="sqx-m2-stories">';

      /* 横向实验室筛选胶囊条 */
      html += '<div class="sqx-m2-story-filters" role="group" aria-label="按实验室筛选研发故事">';
      for (var f = 0; f < STORY_LAB_FILTERS.length; f++) {
        var lab = STORY_LAB_FILTERS[f];
        var on = state.storyLabFilter === lab.key;
        var lbl = lab.key === 'all' ? ('全部 ' + totalCount) : lab.label;
        var dotHex = resolveDotColor(lab.hex, '#0071e3');
        html +=
          '<button type="button" class="sqx-m2-story-pill' + (on ? ' is-active' : '') + '" ' +
            'data-story-lab="' + esc(lab.key) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            (lab.key !== 'all'
              ? '<span class="sqx-m2-story-pill-dot" style="background:' + esc(dotHex) + '" aria-hidden="true"></span>'
              : '') +
            '<span>' + esc(lbl) + '</span>' +
          '</button>';
      }
      html += '</div>';

      if (filtered.length === 0) {
        html +=
          '<div class="sqx-m2-rev-empty is-compact">' +
            '<p class="sqx-m2-rev-empty-text">' +
              (state.storiesLoading
                ? '正在加载 7 册 49 章离线研发故事集…'
                : '暂无匹配章节，离线故事集加载后可随时精读 7 册 49 章研发史。') +
            '</p>' +
          '</div></div>';
        return html;
      }

      /* 按 7 册分组渲染 Apple Inset Grouped 章节列表 */
      var groups = [];
      var groupMap = Object.create(null);
      for (var i = 0; i < filtered.length; i++) {
        var st = filtered[i];
        var gKey = st.bookNo + ':' + st.company;
        if (!groupMap[gKey]) {
          groupMap[gKey] = {
            bookNo: st.bookNo,
            companyLabel: st.companyLabel,
            companyHex: st.companyHex,
            chapters: [],
          };
          groups.push(groupMap[gKey]);
        }
        groupMap[gKey].chapters.push(st);
      }

      html += '<div class="sqx-m2-story-books">';
      for (var g = 0; g < groups.length; g++) {
        var grp = groups[g];
        var grpDot = resolveDotColor(grp.companyHex, '#0071e3');
        var grpReadCnt = 0;
        for (var rc = 0; rc < grp.chapters.length; rc++) {
          if (state.storyReadMap[grp.chapters[rc].id]) grpReadCnt++;
        }
        html +=
          '<section class="sqx-m2-story-book">' +
            '<div class="sqx-m2-story-book-head">' +
              '<span class="sqx-m2-story-book-title">' +
                '<i class="sqx-m2-rev-dot" style="background:' + esc(grpDot) + '" aria-hidden="true"></i>' +
                '<span>第 ' + grp.bookNo + ' 册 · ' + esc(grp.companyLabel) + '</span>' +
              '</span>' +
              '<span class="sqx-m2-story-book-cnt font-num">' +
                (grpReadCnt > 0 ? ('已读 ' + grpReadCnt + ' / ' + grp.chapters.length + ' 章') : (grp.chapters.length + ' 章')) +
              '</span>' +
            '</div>' +
            '<div class="sqx-m2-story-group">';

        for (var c = 0; c < grp.chapters.length; c++) {
          var ch = grp.chapters[c];
          var isRead = Boolean(state.storyReadMap[ch.id]);
          var doneDilemmas = countChapterDilemmasDone(ch.id);
          var chHex = resolveDotColor(ch.companyHex, '#0071e3');

          html +=
            '<button type="button" class="sqx-m2-story-row' + (isRead ? ' is-read' : '') + '" data-story-open="' + esc(ch.id) + '" style="--sqx-ch-dot:' + esc(chHex) + '">' +
              '<span class="sqx-m2-story-accent" aria-hidden="true"></span>' +
              '<span class="sqx-m2-story-code font-mono" style="--sqx-ch-dot:' + esc(chHex) + '">' + esc(ch.id) + '</span>' +
              '<span class="sqx-m2-story-main">' +
                '<span class="sqx-m2-story-meta font-num">' +
                  (ch.year ? '<span>' + esc(ch.year) + '</span><span class="sqx-m2-story-sep">·</span>' : '') +
                  '<span>' + ch.questionCards + ' 道抉择</span>' +
                  (doneDilemmas > 0 ? '<span class="sqx-m2-story-sep">·</span><span class="sqx-m2-story-done">已选 ' + doneDilemmas + '/' + ch.questionCards + '</span>' : '') +
                  (isRead && doneDilemmas === 0 ? '<span class="sqx-m2-story-sep">·</span><span class="sqx-m2-story-done">已读</span>' : '') +
                '</span>' +
                '<span class="sqx-m2-story-title">' + esc(ch.title) + '</span>' +
                (ch.tldr ? '<span class="sqx-m2-story-tldr-line">' + esc(ch.tldr) + '</span>' : '') +
              '</span>' +
              '<span class="sqx-m2-lookup-arrow" aria-hidden="true">' +
                '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5.2 3.2 3.8 3.8-3.8 3.8"/></svg>' +
              '</span>' +
            '</button>';
        }

        html += '</div></section>';
      }
      html += '</div></div>';
      return html;
    }

    /* ==================== 分段 3：错题本（统一间隔复盘：错题重刷 N | 待复习卡 M） ==================== */
    function renderWrongListHtml(wrongIds) {
      var catalog = loadQuizCatalogMap();
      var rows = [];
      var seen = Object.create(null);

      for (var i = 0; i < wrongIds.length; i++) {
        var id = wrongIds[i];
        seen[id] = true;
        var q = catalog[id] || catalog[id.replace(/^(?:quiz|dilemma):/i, '')] || null;
        rows.push({
          id: id,
          question: q,
          cleared: null,
        });
      }

      Object.keys(state.clearedWrongMap).forEach(function (cid) {
        if (!seen[cid]) {
          rows.unshift({
            id: cid,
            question: state.clearedWrongMap[cid].question,
            cleared: state.clearedWrongMap[cid],
          });
        }
      });

      if (rows.length === 0) {
        return (
          '<div class="sqx-m2-rev-empty">' +
            '<div class="sqx-m2-rev-empty-icon is-emerald" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' +
                '<circle cx="12" cy="12" r="9"/>' +
                '<path d="m8.5 12.2 2.4 2.4 4.8-5.1"/>' +
              '</svg>' +
            '</div>' +
            '<p class="sqx-m2-rev-empty-text">暂无错题 · 在「刷题」中答错的选择题会自动收录到这里，原地选对即可消灭。</p>' +
            '<div class="sqx-m2-rev-empty-links">' +
              '<button type="button" class="sqx-m2-rev-empty-link" data-rev-action="open-quiz">去刷选择题 →</button>' +
              '<span class="sqx-m2-rev-empty-sep" aria-hidden="true">·</span>' +
              '<button type="button" class="sqx-m2-rev-empty-link is-muted" data-rev-action="open-lookup">浏览模型榜</button>' +
            '</div>' +
          '</div>'
        );
      }

      var html =
        '<div class="sqx-m2-rev-sec-head">' +
          '<span class="sqx-m2-rev-sec-note">轻点任意错题原地重刷，选对后自动移出错题本</span>' +
        '</div>' +
        '<div class="sqx-m2-rev-list">';

      for (var r = 0; r < rows.length; r++) {
        var entry = rows[r];
        var qObj = entry.question;
        var isCleared = Boolean(entry.cleared);
        var isExpanded = isCleared || state.expandedWrongId === entry.id;
        var feedback = state.wrongFeedbackById[entry.id] || null;

        if (!qObj) {
          html +=
            '<article class="sqx-m2-rev-item" data-wrong-id="' + esc(entry.id) + '">' +
              '<div class="sqx-m2-rev-item-head">' +
                '<div class="sqx-m2-rev-item-main">' +
                  '<div class="sqx-m2-rev-item-title">错题 #' + esc(entry.id) + '</div>' +
                  '<div class="sqx-m2-rev-item-sub">题库加载后可原地重刷</div>' +
                '</div>' +
                '<button type="button" class="sqx-m2-rev-inline-link" data-rev-open-quiz="' + esc(entry.id) + '">前往刷题</button>' +
              '</div>' +
            '</article>';
          continue;
        }

        var deskId = qObj.id;
        var queued = hasDeskItem(deskId);
        var dotColor = resolveDotColor(isCleared ? '#0c6e54' : (qObj.hex || '#0071e3'));

        html +=
          '<article class="sqx-m2-rev-item' + (isExpanded ? ' is-expanded' : '') + (isCleared ? ' is-cleared' : '') + '" data-wrong-id="' + esc(qObj.id) + '">' +
            '<button type="button" class="sqx-m2-rev-item-btn" data-rev-toggle-wrong="' + esc(qObj.id) + '" aria-expanded="' + (isExpanded ? 'true' : 'false') + '">' +
              '<span class="sqx-m2-rev-dot" style="background:' + esc(dotColor) + '" aria-hidden="true"></span>' +
              '<span class="sqx-m2-rev-item-main">' +
                '<span class="sqx-m2-rev-item-title">' + formatMathHtml(qObj.title) + '</span>' +
                '<span class="sqx-m2-rev-item-sub">' +
                  esc(qObj.category) +
                  (isCleared ? ' · <strong class="sqx-m2-rev-cleared-tag">已消灭此错题</strong>' : ' · 点击重刷') +
                '</span>' +
              '</span>' +
              '<span class="sqx-m2-rev-chevron" aria-hidden="true">' +
                '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
                  '<path d="m4.5 6.2 3.5 3.6 3.5-3.6"/>' +
                '</svg>' +
              '</span>' +
            '</button>';

        if (isExpanded) {
          html += '<div class="sqx-m2-rev-retry">';
          html += '<p class="sqx-m2-rev-stem">' + formatMathHtml(qObj.stem) + '</p>';
          if (qObj.formula) {
            html += '<div class="sqx-m2-rev-formula">' + formatMathHtml(qObj.formula) + '</div>';
          }

          if (qObj.choices.length > 0) {
            html += '<div class="sqx-m2-rev-choices" role="group" aria-label="错题重刷选项">';
            for (var c = 0; c < qObj.choices.length; c++) {
              var letter = CHOICE_LETTERS[c] || String(c + 1);
              var cls = 'sqx-m2-rev-choice';
              if (isCleared && c === entry.cleared.pickedIdx) {
                cls += ' is-correct';
              } else if (!isCleared && feedback && feedback.pickedIdx === c && feedback.wrong) {
                cls += ' is-wrong';
              }
              html +=
                '<button type="button" class="' + cls + '" data-rev-pick="' + esc(qObj.id) + '" data-choice-idx="' + c + '"' + (isCleared ? ' disabled' : '') + '>' +
                  '<span class="sqx-m2-rev-choice-key font-num">' + esc(letter) + '</span>' +
                  '<span class="sqx-m2-rev-choice-txt">' + formatMathHtml(qObj.choices[c]) + '</span>' +
                '</button>';
            }
            html += '</div>';
          }

          if (isCleared) {
            html +=
              '<div class="sqx-m2-rev-feedback is-ok">' +
                '<div class="sqx-m2-rev-feedback-title">' +
                  '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.3 3 3 6-6.3"/></svg>' +
                  '<span>已消灭此错题</span>' +
                '</div>' +
                (qObj.explanation ? '<p class="sqx-m2-rev-feedback-body">' + formatMathHtml(qObj.explanation) + '</p>' : '') +
              '</div>';
          } else if (feedback && feedback.wrong) {
            html +=
              '<div class="sqx-m2-rev-feedback is-warn">' +
                '<div class="sqx-m2-rev-feedback-title">尚未命中 · 结合题干约束再试一次</div>' +
              '</div>';
          }

          if (!isCleared) {
            html +=
              '<div class="sqx-m2-rev-retry-foot">' +
                '<button type="button" class="sqx-m2-rev-quiet-btn' + (queued ? ' is-active' : '') + '" data-rev-desk-quiz="' + esc(qObj.id) + '">' +
                  (queued ? '已加入电脑深挖' : '发往电脑深挖') +
                '</button>' +
                (typeof opts.onOpenQuiz === 'function'
                  ? '<button type="button" class="sqx-m2-rev-quiet-btn" data-rev-open-quiz="' + esc(qObj.id) + '">在刷题页打开 →</button>'
                  : '') +
              '</div>';
          }
          html += '</div>';
        }

        html += '</article>';
      }

      html += '</div>';
      return html;
    }

    function renderCardsListHtml(reviewIds) {
      if (reviewIds.length === 0) {
        return (
          '<div class="sqx-m2-rev-empty">' +
            '<div class="sqx-m2-rev-empty-icon" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
                '<rect x="4.5" y="6.5" width="13" height="13" rx="2.5"/>' +
                '<path d="M8 6.5V5.2A1.7 1.7 0 0 1 9.7 3.5h8.6A1.7 1.7 0 0 1 20 5.2v8.6a1.7 1.7 0 0 1-1.7 1.7H17.5"/>' +
              '</svg>' +
            '</div>' +
            '<p class="sqx-m2-rev-empty-text">暂无待复习卡片 · 在「卡片」中标记待复习的知识点会收录到这里。</p>' +
            '<button type="button" class="sqx-m2-rev-empty-link" data-rev-action="open-cards">去翻知识卡片 →</button>' +
          '</div>'
        );
      }

      var cardMap = loadStudyCardMap();
      var html =
        '<div class="sqx-m2-rev-sec-head">' +
          '<span class="sqx-m2-rev-sec-note">点击卡片展开核心洞察，记牢后轻触「已记住 ✓」</span>' +
        '</div>' +
        '<div class="sqx-m2-rev-list">';

      for (var i = 0; i < reviewIds.length; i++) {
        var cid = reviewIds[i];
        var card = cardMap[cid] || {
          id: cid,
          title: cid,
          category: '知识卡片',
          subtitle: '',
          summary: '',
          insight: '点击「在卡片页打开」查看完整内容。',
          points: [],
          formula: '',
          hex: '#0c6e54',
        };
        var isExpanded = state.expandedCardId === card.id;
        var queued = hasDeskItem(card.id);
        var dotColor = resolveDotColor(card.hex || '#0c6e54', '#0c6e54');

        html +=
          '<article class="sqx-m2-rev-item' + (isExpanded ? ' is-expanded' : '') + '" data-card-id="' + esc(card.id) + '">' +
            '<div class="sqx-m2-rev-card-head">' +
              '<button type="button" class="sqx-m2-rev-card-toggle" data-rev-toggle-card="' + esc(card.id) + '" aria-expanded="' + (isExpanded ? 'true' : 'false') + '">' +
                '<span class="sqx-m2-rev-dot" style="background:' + esc(dotColor) + '" aria-hidden="true"></span>' +
                '<span class="sqx-m2-rev-item-main">' +
                  '<span class="sqx-m2-rev-item-title">' + formatMathHtml(card.title) + '</span>' +
                  '<span class="sqx-m2-rev-item-sub">' + esc(card.category) + (card.subtitle ? ' · ' + esc(cleanPlainText(card.subtitle)) : '') + '</span>' +
                '</span>' +
              '</button>' +
              '<button type="button" class="sqx-m2-rev-master-btn" data-rev-master-card="' + esc(card.id) + '">已记住 ✓</button>' +
            '</div>';

        if (isExpanded) {
          html += '<div class="sqx-m2-rev-card-detail">';
          if (card.summary && card.summary !== card.insight) {
            html += '<p class="sqx-m2-rev-card-lead">' + formatMathHtml(card.summary) + '</p>';
          }
          if (card.insight) {
            html += '<p class="sqx-m2-rev-insight">' + formatMathHtml(card.insight) + '</p>';
          }
          if (card.formula) {
            html += '<div class="sqx-m2-rev-formula">' + formatMathHtml(card.formula) + '</div>';
          }
          if (card.points.length > 0) {
            html += '<ul class="sqx-m2-rev-points">';
            for (var p = 0; p < card.points.length; p++) {
              html += '<li>' + formatMathHtml(card.points[p]) + '</li>';
            }
            html += '</ul>';
          }
          html +=
            '<div class="sqx-m2-rev-retry-foot">' +
              '<button type="button" class="sqx-m2-rev-quiet-btn' + (queued ? ' is-active' : '') + '" data-rev-desk-card="' + esc(card.id) + '">' +
                (queued ? '已加入电脑深挖' : '发往电脑深挖') +
              '</button>' +
              (typeof opts.onOpenCards === 'function'
                ? '<button type="button" class="sqx-m2-rev-quiet-btn" data-rev-open-card="' + esc(card.id) + '">在卡片页打开 →</button>'
                : '') +
            '</div>';
          html += '</div>';
        }

        html += '</article>';
      }

      html += '</div>';
      return html;
    }

    function renderUnifiedReviewSegment(wrongIds, reviewIds) {
      if (!state.reviewSubUserPicked && wrongIds.length === 0 && reviewIds.length > 0) {
        state.reviewSub = 'cards';
      }
      var isWrong = state.reviewSub !== 'cards';

      return (
        '<div class="sqx-m2-rev-unified">' +
          '<div class="sqx-m2-rev-subbar" role="tablist" aria-label="错题与待复习切换">' +
            '<button type="button" class="sqx-m2-rev-subbtn' + (isWrong ? ' is-active' : '') + '" ' +
              'role="tab" aria-selected="' + (isWrong ? 'true' : 'false') + '" data-rev-sub="wrong">' +
              '<span>错题重刷</span>' +
              '<span class="sqx-m2-rev-subcnt font-num">' + wrongIds.length + '</span>' +
            '</button>' +
            '<button type="button" class="sqx-m2-rev-subbtn' + (!isWrong ? ' is-active' : '') + '" ' +
              'role="tab" aria-selected="' + (!isWrong ? 'true' : 'false') + '" data-rev-sub="cards">' +
              '<span>待复习卡</span>' +
              '<span class="sqx-m2-rev-subcnt font-num">' + reviewIds.length + '</span>' +
            '</button>' +
          '</div>' +
          (isWrong ? renderWrongListHtml(wrongIds) : renderCardsListHtml(reviewIds)) +
        '</div>'
      );
    }

    /* ==================== 分段 4：电脑深挖 ==================== */
    function renderDeskSegment(deskItems) {
      if (deskItems.length === 0) {
        return (
          '<div class="sqx-m2-rev-empty">' +
            '<div class="sqx-m2-rev-empty-icon" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
                '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/>' +
                '<path d="M8.5 19.5h7M12 16v3.5"/>' +
              '</svg>' +
            '</div>' +
            '<p class="sqx-m2-rev-empty-text">刷题、翻卡、看故事或速查模型时点「发往电脑深挖」，回桌面端继续手撕与精研。</p>' +
            '<div class="sqx-m2-rev-empty-links">' +
              '<button type="button" class="sqx-m2-rev-empty-link" data-rev-action="open-lookup">浏览模型榜 →</button>' +
              '<span class="sqx-m2-rev-empty-sep" aria-hidden="true">·</span>' +
              '<button type="button" class="sqx-m2-rev-empty-link is-muted" data-rev-action="open-stories">精读故事集</button>' +
            '</div>' +
          '</div>'
        );
      }

      var html =
        '<div class="sqx-m2-rev-sec-head">' +
          '<span class="sqx-m2-rev-sec-note font-num">已收录 ' + deskItems.length + ' 项 · 点击可直开或回电脑精研</span>' +
          '<div class="sqx-m2-rev-head-actions">' +
            '<button type="button" class="sqx-m2-rev-clear-btn" data-rev-action="clear-desk">清空</button>' +
            '<button type="button" class="sqx-m2-rev-copy-btn" data-rev-action="copy-desk">复制 Markdown</button>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-m2-rev-list">';

      for (var i = 0; i < deskItems.length; i++) {
        var it = deskItems[i];
        var dotColor = resolveDeskDotColor(it);
        var kindFallback = (KIND_META[it.kind] && KIND_META[it.kind].label) || '待深挖';
        var metaLine = cleanPlainText(it.meta || '') || kindFallback;
        var stId = extractStoryIdFromDeskItem(it);
        var canJump = Boolean(
          stId || it.modelKey || it.qid || it.questionId || it.cardId ||
          it.kind === 'quiz' || it.kind === 'card' || it.kind === 'study' || it.kind === 'model' || it.kind === 'story' ||
          /^(?:journey|scenario|dilemma|sandbox|deep|story|chapter|quiz|concept|formula|interview|operator|card|model):/i.test(String(it.id || ''))
        );

        html +=
          '<div class="sqx-m2-rev-desk-row" data-desk-id="' + esc(it.id) + '">' +
            '<button type="button" class="sqx-m2-rev-desk-tap' + (canJump ? ' is-linkable' : '') + '"' +
              (canJump ? ' data-rev-jump-desk="' + esc(it.id) + '"' : ' tabindex="-1"') + '>' +
              '<span class="sqx-m2-rev-dot" style="background:' + esc(dotColor) + '" aria-hidden="true"></span>' +
              '<span class="sqx-m2-rev-item-main">' +
                '<span class="sqx-m2-rev-item-title">' + esc(cleanPlainText(it.title || it.id)) + '</span>' +
                '<span class="sqx-m2-rev-item-sub">' + esc(metaLine) + '</span>' +
              '</span>' +
            '</button>' +
            '<button type="button" class="sqx-m2-rev-desk-del" data-rev-remove-desk="' + esc(it.id) + '" aria-label="移出深挖清单">' +
              '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">' +
                '<path d="m3.5 3.5 7 7M10.5 3.5l-7 7"/>' +
              '</svg>' +
            '</button>' +
          '</div>';
      }

      html += '</div>';
      return html;
    }

    /* ==================== 弹层 A：Apple 模型详情底部抽屉 ==================== */
    function renderVramTierRow(tierKey, modeTitle, tagLabel, bitsLabel, vram, gpu, isPrimary) {
      var wPct = Math.max(4, Math.min(96, Number(vram.weightPct) || 70));
      var kvPct = Math.max(0, Math.min(96 - wPct, Number(vram.kvPct) || 10));
      return (
        '<div class="sqx-m2-vram-row is-' + tierKey + (isPrimary ? ' is-primary' : '') + '">' +
          '<div class="sqx-m2-vram-row-top">' +
            '<div class="sqx-m2-vram-row-label">' +
              '<span class="sqx-m2-vram-mode">' + esc(modeTitle) + '</span>' +
              (tagLabel ? '<span class="sqx-m2-vram-pill">' + esc(tagLabel) + '</span>' : '') +
              '<span class="sqx-m2-vram-bits">' + esc(bitsLabel) + '</span>' +
            '</div>' +
            '<strong class="sqx-m2-vram-total">' + esc(formatGiB(vram.totalGiB)) + '</strong>' +
          '</div>' +
          '<div class="sqx-m2-vram-mini-bar" aria-hidden="true">' +
            '<span class="sqx-m2-vram-mini-w" style="width:' + wPct + '%"></span>' +
            (kvPct > 0.5 ? '<span class="sqx-m2-vram-mini-kv" style="width:' + kvPct + '%"></span>' : '') +
          '</div>' +
          '<div class="sqx-m2-vram-row-foot">' +
            '<span class="sqx-m2-vram-break">权重 ' + esc(formatGiB(vram.weightGiB)) + ' · KV ' + esc(formatGiB(vram.kvGiB)) + '</span>' +
            '<span class="sqx-m2-vram-gpu-inline">' +
              '<strong class="sqx-m2-vram-gpu-name">' + esc(gpu.badge) + '</strong>' +
              (gpu.speed ? '<span class="sqx-m2-vram-gpu-speed">' + esc(gpu.speed) + '</span>' : '') +
            '</span>' +
          '</div>' +
        '</div>'
      );
    }

    function renderModelSheetContent() {
      if (destroyed || !state.activeModelKey || !sheetEl) return;
      var cat = loadLookupCatalog();
      var m = cat.allMap[state.activeModelKey] || null;
      if (!m) {
        closeModelSheet();
        return;
      }

      var dotColor = resolveDotColor(m.companyHex, '#0071e3');
      var queued = hasDeskModel(m.key);
      var benchPills = [];
      if (m.benchRank != null) benchPills.push('榜单 #' + m.benchRank);
      if (m.eci != null) benchPills.push('ECI ' + m.eci.toFixed(1));
      if (m.gpqa != null) benchPills.push('GPQA ' + m.gpqa.toFixed(1) + '%');
      if (m.math != null) benchPills.push('Math ' + m.math.toFixed(1) + '%');
      if (m.swe != null) benchPills.push('SWE ' + m.swe.toFixed(1) + '%');

      var int4 = estimateVramForModel(m, 4, state.sheetCtxTokens);
      var fp8 = estimateVramForModel(m, 8, state.sheetCtxTokens);
      var bf16 = estimateVramForModel(m, 16, state.sheetCtxTokens);
      var hasVram = Boolean(!fp8.undisclosed && !bf16.undisclosed && !int4.undisclosed);
      var int4Gpu = hasVram ? pickGpuRecommendation(int4) : null;
      var fp8Gpu = hasVram ? pickGpuRecommendation(fp8) : null;
      var bf16Gpu = hasVram ? pickGpuRecommendation(bf16) : null;

      var kvDisplay = m.kv && m.kv !== '未公开'
        ? (m.kv + (m.kvRating && m.kvRating !== '未公开' ? (' · ' + m.kvRating) : ''))
        : '未公开';

      var activeDisplay = (!m.isProprietary && m.active && m.active !== '未公开')
        ? (m.isMoE ? m.active : (m.active + ' (全参)'))
        : '未公开';

      var summaryText = m.summary || '';
      var detailText = (m.detail && m.detail !== m.summary) ? m.detail : '';
      var relatedStories = m.inKb ? getRelatedStoriesForModelSafe(m.key) : [];

      var html =
        '<div class="sqx-m2-sheet-grab" aria-hidden="true"><span></span></div>' +
        '<div class="sqx-m2-sheet-head">' +
          '<div class="sqx-m2-sheet-head-meta">' +
            '<span class="sqx-m2-rev-dot" style="background:' + esc(dotColor) + '" aria-hidden="true"></span>' +
            '<span class="sqx-m2-sheet-co">' + esc(m.company) + '</span>' +
            (m.date ? '<span class="sqx-m2-sheet-date font-num">' + esc(m.date) + '</span>' : '') +
            '<span class="sqx-m2-sheet-tag' + (m.openWeight ? ' is-open' : '') + '">' + (m.openWeight ? '开源权重' : '闭源 API') + '</span>' +
          '</div>' +
          '<button type="button" class="sqx-m2-sheet-close" data-sheet-close aria-label="关闭模型详情">' +
            '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m3 3 8 8M11 3 3 11"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="sqx-m2-sheet-title-wrap">' +
          '<h2 class="sqx-m2-sheet-title">' + esc(m.name) + '</h2>' +
          (benchPills.length
            ? '<div class="sqx-m2-sheet-bench font-num">' +
                benchPills.map(function (bp, idx) {
                  return '<span class="sqx-m2-sheet-bench-pill' + (idx === 0 && m.benchRank != null ? ' is-rank' : '') + '">' + esc(bp) + '</span>';
                }).join('') +
              '</div>'
            : '') +
        '</div>' +

        '<div class="sqx-m2-sheet-scroll">' +
          /* 1. 核心规格六宫格 */
          '<div class="sqx-m2-sheet-sec-label">核心规格</div>' +
          '<div class="sqx-m2-sheet-specs font-num">' +
            '<div class="sqx-m2-spec-cell">' +
              '<span class="sqx-m2-spec-k">总参</span>' +
              '<strong class="sqx-m2-spec-v">' + esc(m.total) + '</strong>' +
            '</div>' +
            '<div class="sqx-m2-spec-cell">' +
              '<span class="sqx-m2-spec-k">激活</span>' +
              '<strong class="sqx-m2-spec-v">' + esc(activeDisplay) + '</strong>' +
            '</div>' +
            '<div class="sqx-m2-spec-cell">' +
              '<span class="sqx-m2-spec-k">上下文</span>' +
              '<strong class="sqx-m2-spec-v">' + esc(m.context) + '</strong>' +
            '</div>' +
            '<div class="sqx-m2-spec-cell">' +
              '<span class="sqx-m2-spec-k">单字 KV</span>' +
              '<strong class="sqx-m2-spec-v">' + esc(kvDisplay) + '</strong>' +
            '</div>' +
            '<div class="sqx-m2-spec-cell is-wide">' +
              '<span class="sqx-m2-spec-k">注意力与架构形态</span>' +
              '<strong class="sqx-m2-spec-v">' + esc((m.attention && m.attention !== '未公开') ? (m.attention + ' · ' + m.decoderZh) : m.decoderZh) + '</strong>' +
            '</div>' +
          '</div>' +

          /* 2. 迷你层参数构成比例条（Attention / MoE-FFN / Embed） */
          renderLayerStripHtml(m) +

          /* 3. 架构亮点摘要 */
          (summaryText
            ? '<div class="sqx-m2-sheet-sec-label">架构突破</div>' +
              '<div class="sqx-m2-sheet-summary-card">' +
                '<p class="sqx-m2-sheet-summary">' + formatMathHtml(summaryText) + '</p>' +
                (detailText ? '<p class="sqx-m2-sheet-detail">' + formatMathHtml(detailText) + '</p>' : '') +
                (m.concepts.length
                  ? '<div class="sqx-m2-sheet-concepts">' +
                      m.concepts.slice(0, 6).map(function (c) {
                        return '<span class="sqx-m2-sheet-concept">' + esc(c) + '</span>';
                      }).join('') +
                    '</div>'
                  : '') +
              '</div>'
            : '') +

          /* 4. 关联研发故事直达（若存在） */
          (relatedStories.length > 0
            ? '<div class="sqx-m2-sheet-rel-stories">' +
                relatedStories.map(function (rs) {
                  return (
                    '<button type="button" class="sqx-m2-sheet-rel-btn" data-sheet-open-story="' + esc(rs.id) + '">' +
                      '<span class="sqx-m2-sheet-rel-code font-mono">' + esc(rs.id) + '</span>' +
                      '<span class="sqx-m2-sheet-rel-txt">精读故事 · ' + esc(cleanPlainText(rs.title)) + '</span>' +
                      '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5.2 3.2 3.8 3.8-3.8 3.8"/></svg>' +
                    '</button>'
                  );
                }).join('') +
              '</div>'
            : '') +

          /* 5. INT4 / FP8 / BF16 显存与单卡/多卡实时推荐 */
          '<div class="sqx-m2-sheet-vram-head">' +
            '<span class="sqx-m2-sheet-sec-label">FP8 / BF16 / INT4 显存与显卡估算</span>' +
            (hasVram
              ? '<div class="sqx-m2-sheet-ctx-seg font-num" role="group" aria-label="上下文长度">' +
                  SHEET_CTX_OPTIONS.map(function (cOpt) {
                    var on = cOpt.tokens === state.sheetCtxTokens;
                    return '<button type="button" class="sqx-m2-sheet-ctx-btn' + (on ? ' is-active' : '') + '" data-sheet-ctx="' + cOpt.tokens + '">' + esc(cOpt.label) + '</button>';
                  }).join('') +
                '</div>'
              : '') +
          '</div>';

      if (hasVram) {
        html +=
          '<div class="sqx-m2-vram-stack font-num">' +
            renderVramTierRow('fp8',  'FP8 量化',  '推荐', 'W8 · B=1',  fp8,  fp8Gpu,  true) +
            renderVramTierRow('bf16', 'BF16 原生', '',     'W16 · B=1', bf16, bf16Gpu, false) +
            renderVramTierRow('int4', 'INT4 压缩', '省卡', 'W4 · B=1',  int4, int4Gpu, false) +
          '</div>' +
          (fp8.kvAssumed
            ? '<div class="sqx-m2-vram-note">注：官方未披露单字 KV，按 128 KiB/tok 保守估算（KV 按 FP16 计）。</div>'
            : '<div class="sqx-m2-vram-note">按单并发（B=1）权重 + FP16 KV Cache + 12% 激活余量实算。</div>');
      } else {
        html +=
          '<div class="sqx-m2-vram-closed">' +
            (m.openWeight
              ? '该榜单条目暂未录入完整权重参数，可发往电脑端查看详细评测与开源仓库。'
              : '闭源 API 模型 · 官方未公开权重规模，不推算本地部署显存；可参考上方上下文窗口与核验基准分。') +
          '</div>';
      }

      html +=
        '</div>' +
        '<div class="sqx-m2-sheet-foot">' +
          '<button type="button" class="sqx-m2-sheet-cta' + (queued ? ' is-queued' : '') + '" data-sheet-desk="' + esc(m.key) + '">' +
            '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              (queued
                ? '<path d="m4 9.3 3.2 3.2 6.8-7"/>'
                : '<rect x="2.2" y="3" width="13.6" height="9.2" rx="1.8"/><path d="M6.2 15h5.6M9 12.2V15"/>') +
            '</svg>' +
            '<span>' + (queued ? '已加入电脑深挖 ✓' : '发往电脑深挖') + '</span>' +
          '</button>' +
        '</div>';

      sheetEl.innerHTML = html;
    }

    function openModelSheet(modelKey) {
      if (destroyed || !modelKey) return false;
      var cat = loadLookupCatalog();
      var target = String(modelKey).trim();
      var found = cat.allMap[target] || null;
      if (!found) {
        var low = target.toLowerCase();
        var keys = Object.keys(cat.allMap);
        for (var i = 0; i < keys.length; i++) {
          if (keys[i].toLowerCase() === low || cat.allMap[keys[i]].name.toLowerCase() === low) {
            found = cat.allMap[keys[i]];
            break;
          }
        }
      }
      if (!found) return false;

      closeStorySheet();
      state.activeModelKey = found.key;
      state.sheetCtxTokens = 32768;
      renderModelSheetContent();
      void sheetWrapEl.offsetWidth;
      sheetWrapEl.classList.add('is-open');
      sheetWrapEl.setAttribute('aria-hidden', 'false');
      safeHaptic('tick');
      return true;
    }

    function closeModelSheet() {
      if (!sheetWrapEl) return;
      state.activeModelKey = null;
      sheetWrapEl.classList.remove('is-open');
      sheetWrapEl.setAttribute('aria-hidden', 'true');
    }

    /* ==================== 弹层 B：Apple Books 全屏移动精读抽屉 ==================== */
    function syncStoryDeskButtons() {
      if (destroyed || !state.activeStoryId || !storySheetEl) return;
      var queued = hasDeskStory(state.activeStoryId);
      var iconBtn = storySheetEl.querySelector('[data-story-desk="head"]');
      if (iconBtn) {
        iconBtn.classList.toggle('is-queued', queued);
        iconBtn.setAttribute('aria-pressed', queued ? 'true' : 'false');
        iconBtn.setAttribute('aria-label', queued ? '已加入电脑深挖' : '发往电脑深挖');
      }
      var footBtn = storySheetEl.querySelector('[data-story-desk="foot"]');
      if (footBtn) {
        footBtn.classList.toggle('is-queued', queued);
        var span = footBtn.querySelector('span');
        if (span) span.textContent = queued ? '已加入电脑深挖 ✓' : '发往电脑深挖';
      }
    }

    function syncStoryFontButtons() {
      if (destroyed || !storySheetEl) return;
      storySheetEl.setAttribute('data-font-size', state.storyFontSize);
      var idx = FONT_SIZE_STEPS.indexOf(state.storyFontSize);
      var decBtn = storySheetEl.querySelector('[data-story-font="dec"]');
      var incBtn = storySheetEl.querySelector('[data-story-font="inc"]');
      var curLbl = storySheetEl.querySelector('[data-story-font-cur]');
      if (decBtn) decBtn.disabled = idx <= 0;
      if (incBtn) incBtn.disabled = idx >= FONT_SIZE_STEPS.length - 1;
      if (curLbl) curLbl.textContent = FONT_SIZE_LABELS[state.storyFontSize] || '标准';
    }

    function syncStoryPaperButtons() {
      if (destroyed || !storySheetEl) return;
      storySheetEl.setAttribute('data-paper-mode', state.storyPaperMode);
      var paperBtns = storySheetEl.querySelectorAll('[data-story-paper]');
      for (var i = 0; i < paperBtns.length; i++) {
        var isOn = paperBtns[i].getAttribute('data-story-paper') === state.storyPaperMode;
        paperBtns[i].classList.toggle('is-active', isOn);
        paperBtns[i].setAttribute('aria-pressed', isOn ? 'true' : 'false');
      }
    }

    function renderStorySheetContent(resetScroll) {
      if (destroyed || !state.activeStoryId || !storySheetEl) return;
      var cat = loadStoriesCatalog();
      var ch = cat.byId[state.activeStoryId] || null;
      if (!ch) {
        closeStorySheet();
        return;
      }

      var contentObj = loadStoryContentSafe(ch.id);
      var tldrText = (contentObj && contentObj.tldr) || ch.tldr;
      var waitingStoryBody = Boolean(state.storiesLoading && (!contentObj || !contentObj.md));
      var parsed = waitingStoryBody
        ? {
            html: '<div class="sqx-m2-story-loading" role="status" aria-live="polite"><span class="sqx-m2-story-loading-dot" aria-hidden="true"></span><span>正在加载本章完整正文与研发抉择卡…</span></div>',
            dilemmasByKey: Object.create(null),
          }
        : renderStoryMarkdown(
            contentObj ? contentObj.md : '',
            ch,
            state.storyDilemmaPicks,
            contentObj ? contentObj.dilemmas : []
          );
      state.activeStoryDilemmas = parsed.dilemmasByKey;

      var prevCh = ch.prev && cat.byId[ch.prev] ? cat.byId[ch.prev] : null;
      var nextCh = ch.next && cat.byId[ch.next] ? cat.byId[ch.next] : null;
      var dotColor = resolveDotColor(ch.companyHex, '#0071e3');
      var queued = hasDeskStory(ch.id);
      var fontIdx = FONT_SIZE_STEPS.indexOf(state.storyFontSize);
      var bookStr = String(ch.bookNo).padStart(2, '0');

      var paperBtnsHtml = READER_PAPER_MODES.map(function (pm) {
        var on = pm.key === state.storyPaperMode;
        return (
          '<button type="button" class="sqx-m2-paper-btn' + (on ? ' is-active' : '') + '" ' +
            'data-story-paper="' + pm.key + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
            '<span class="sqx-m2-paper-swatch is-' + pm.key + '" aria-hidden="true"></span>' +
            '<span>' + esc(pm.label) + '</span>' +
          '</button>'
        );
      }).join('');

      storySheetEl.setAttribute('data-font-size', state.storyFontSize);
      storySheetEl.setAttribute('data-paper-mode', state.storyPaperMode);
      storySheetEl.innerHTML =
        '<header class="sqx-m2-story-head">' +
          '<div class="sqx-m2-story-head-top">' +
            '<button type="button" class="sqx-m2-story-back" data-story-close>' +
              '<svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 3.5 5.6 8l4.6 4.5"/></svg>' +
              '<span>返回</span>' +
            '</button>' +
            '<div class="sqx-m2-story-head-title">' + esc(ch.id + ' · ' + ch.shortTitle) + '</div>' +
            '<div class="sqx-m2-story-head-tools">' +
              '<button type="button" class="sqx-m2-story-desk-icon' + (queued ? ' is-queued' : '') + '" data-story-desk="head" aria-pressed="' + (queued ? 'true' : 'false') + '" aria-label="' + (queued ? '已加入电脑深挖' : '发往电脑深挖') + '">' +
                '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<rect x="2.2" y="3" width="13.6" height="9.2" rx="1.8"/><path d="M6.2 15h5.6M9 12.2V15"/>' +
                '</svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-m2-story-toolbar">' +
            '<div class="sqx-m2-paper-seg" role="group" aria-label="阅读纸张主题">' +
              paperBtnsHtml +
            '</div>' +
            '<div class="sqx-m2-story-font-seg" role="group" aria-label="正文字号">' +
              '<button type="button" class="sqx-m2-story-font-btn" data-story-font="dec" aria-label="减小字号"' + (fontIdx <= 0 ? ' disabled' : '') + '>A-</button>' +
              '<span class="sqx-m2-story-font-cur" data-story-font-cur>' + esc(FONT_SIZE_LABELS[state.storyFontSize] || '标准') + '</span>' +
              '<button type="button" class="sqx-m2-story-font-btn" data-story-font="inc" aria-label="增大字号"' + (fontIdx >= FONT_SIZE_STEPS.length - 1 ? ' disabled' : '') + '>A+</button>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-m2-story-progress" aria-hidden="true"><span class="sqx-m2-story-progress-bar" data-story-progress></span></div>' +
        '</header>' +

        '<article class="sqx-m2-story-scroll" data-story-scroll>' +
          '<div class="sqx-m2-story-hero">' +
            '<div class="sqx-m2-story-kicker font-mono">' +
              '<span>VOL ' + esc(bookStr) + ' · CHAPTER ' + esc(ch.id) + '</span>' +
              '<span class="sqx-m2-story-pct" data-story-pct>0%</span>' +
            '</div>' +
            '<div class="sqx-m2-story-eyebrow font-num">' +
              '<span class="sqx-m2-rev-dot" style="background:' + esc(dotColor) + '" aria-hidden="true"></span>' +
              '<span>第 ' + ch.bookNo + ' 册 · ' + esc(ch.companyLabel) + '</span>' +
              (ch.year ? '<span>· ' + esc(ch.year) + '</span>' : '') +
              '<span>· 约 ' + ch.estMins + ' 分钟</span>' +
            '</div>' +
            '<h1 class="sqx-m2-story-h1">' + esc(ch.title) + '</h1>' +
            '<div class="sqx-m2-story-ornament" aria-hidden="true"><span></span><i></i><span></span></div>' +
            (tldrText
              ? '<div class="sqx-m2-story-tldr">' +
                  '<div class="sqx-m2-story-tldr-lbl">TL;DR · 核心脉络</div>' +
                  '<p class="sqx-m2-story-tldr-txt">' + renderStoryInline(tldrText) + '</p>' +
                '</div>'
              : '') +
          '</div>' +

          '<div class="sqx-m2-story-prose">' + parsed.html + '</div>' +

          '<footer class="sqx-m2-story-foot">' +
            '<button type="button" class="sqx-m2-story-desk-btn' + (queued ? ' is-queued' : '') + '" data-story-desk="foot">' +
              '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                '<rect x="2.2" y="3" width="13.6" height="9.2" rx="1.8"/><path d="M6.2 15h5.6M9 12.2V15"/>' +
              '</svg>' +
              '<span>' + (queued ? '已加入电脑深挖 ✓' : '发往电脑深挖') + '</span>' +
            '</button>' +
            '<div class="sqx-m2-story-nav">' +
              (prevCh
                ? '<button type="button" class="sqx-m2-story-nav-prev" data-story-jump="' + esc(prevCh.id) + '">' +
                    '<span class="sqx-m2-story-nav-k">← 上一章</span>' +
                    '<span class="sqx-m2-story-nav-v font-num">' + esc(prevCh.id) + '</span>' +
                  '</button>'
                : '') +
              (nextCh
                ? '<button type="button" class="sqx-m2-story-nav-next" data-story-jump="' + esc(nextCh.id) + '">' +
                    '<span class="sqx-m2-story-nav-k">下一章 →</span>' +
                    '<span class="sqx-m2-story-nav-v">' + esc(nextCh.id + ' ' + nextCh.shortTitle) + '</span>' +
                  '</button>'
                : '<button type="button" class="sqx-m2-story-nav-next" data-story-close>' +
                    '<span class="sqx-m2-story-nav-k">全书终章</span>' +
                    '<span class="sqx-m2-story-nav-v">返回故事目录</span>' +
                  '</button>') +
            '</div>' +
          '</footer>' +
        '</article>';

      var scrollEl = storySheetEl.querySelector('[data-story-scroll]');
      var progEl = storySheetEl.querySelector('[data-story-progress]');
      var pctEl = storySheetEl.querySelector('[data-story-pct]');
      if (scrollEl) {
        if (resetScroll) scrollEl.scrollTop = 0;
        scrollEl.addEventListener('scroll', function () {
          var max = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
          var pct = Math.max(0, Math.min(100, (scrollEl.scrollTop / max) * 100));
          if (progEl) progEl.style.width = pct.toFixed(1) + '%';
          if (pctEl) pctEl.textContent = Math.round(pct) + '%';
        }, { passive: true });
      }
    }

    function openStorySheet(chapterId) {
      if (destroyed || !chapterId) return false;
      var pendingStories = ensureStoriesDatasetLoaded();
      var cat = loadStoriesCatalog();
      var target = String(chapterId).trim().replace(/^(?:story|chapter):/i, '');
      var ch = cat.byId[target] || null;
      if (!ch) {
        var low = target.toLowerCase();
        for (var i = 0; i < cat.list.length; i++) {
          if (cat.list[i].id.toLowerCase() === low || cat.list[i].title.toLowerCase().indexOf(low) !== -1) {
            ch = cat.list[i];
            break;
          }
        }
      }
      if (!ch) {
        if (pendingStories && typeof pendingStories.then === 'function') {
          pendingStories.then(function () {
            if (!destroyed) openStorySheet(chapterId);
          });
        }
        return false;
      }

      closeModelSheet();
      state.activeStoryId = ch.id;
      if (!state.storyReadMap[ch.id]) {
        state.storyReadMap[ch.id] = Date.now();
        saveJsonObject(STORY_READ_KEY, state.storyReadMap);
      }

      renderStorySheetContent(true);
      void storyWrapEl.offsetWidth;
      storyWrapEl.classList.add('is-open');
      storyWrapEl.setAttribute('aria-hidden', 'false');
      safeHaptic('tick');
      if (state.segment === 'stories') render(true);
      return true;
    }

    function closeStorySheet() {
      if (!storyWrapEl) return;
      state.activeStoryId = null;
      state.activeStoryDilemmas = Object.create(null);
      storyWrapEl.classList.remove('is-open');
      storyWrapEl.setAttribute('aria-hidden', 'true');
    }

    function closeSheet() {
      closeModelSheet();
      closeStorySheet();
    }

    function unmountTimeline() {
      if (timelineController) {
        try {
          if (typeof timelineController === 'function') timelineController();
          else if (typeof timelineController.destroy === 'function') timelineController.destroy();
          else if (typeof timelineController.unmount === 'function') timelineController.unmount();
        } catch (_) {}
        timelineController = null;
      }
      state.timelineMounted = false;
    }

    function mountTimelineSegment() {
      unmountTimeline();
      bodyEl.innerHTML = '<div class="sqx-m2-timeline-host" data-timeline-host></div>';
      var tlHost = bodyEl.querySelector('[data-timeline-host]');
      if (!tlHost) return;
      var tlMod = root.SQX_ATLAS_TIMELINE;
      var mountFn = tlMod && (typeof tlMod.mountTimeline === 'function' ? tlMod.mountTimeline : (typeof tlMod.mount === 'function' ? tlMod.mount : null));
      if (mountFn) {
        try {
          timelineController = mountFn.call(tlMod, tlHost, {
            compact: true,
            onOpenModel: function (modelKey) {
              var k = modelKey && typeof modelKey === 'object' ? (modelKey.key || modelKey.modelKey || modelKey.id) : modelKey;
              if (k) openModelSheet(k);
            },
            showToast: function (msg, cfg) {
              if (!msg) return;
              if (typeof opts.onToast === 'function') {
                notifyToast(msg);
              } else {
                showFlash(msg, (cfg && cfg.tone === 'review') ? 'warn' : 'green');
              }
            },
          });
          state.timelineMounted = true;
          return;
        } catch (_) {
          /* fall through to graceful fallback */
        }
      }
      tlHost.innerHTML =
        '<div class="sqx-m2-timeline-fallback">' +
          '<div class="sqx-m2-rev-empty">' +
            '<p class="sqx-m2-rev-empty-text">大模型演化时间轴（2018–2026 · 32 项技术节点）正在加载中，可先浏览模型榜或故事集。</p>' +
            '<button type="button" class="sqx-m2-rev-empty-link" data-rev-action="open-lookup">返回模型榜 →</button>' +
          '</div>' +
        '</div>';
      state.timelineMounted = true;
    }

    /* ==================== 主渲染与分段切换 ==================== */
    function render(preserveLookupInput) {
      if (destroyed) return;
      var qp = getQuizProgressSafe();
      var cp = getCardProgressSafe();
      var deskItems = getDeskQueueSafe();

      updateSegmentCounts(qp.wrongIds.length, cp.reviewIds.length, deskItems.length);
      if (bodyEl) bodyEl.classList.toggle('is-flush', state.segment === 'timeline');

      if (state.segment === 'lookup') {
        unmountTimeline();
        if (preserveLookupInput && state.lookupShellMounted) {
          updateLookupList();
        } else {
          mountLookupShell();
        }
      } else if (state.segment === 'timeline') {
        state.lookupShellMounted = false;
        if (!preserveLookupInput || !state.timelineMounted) {
          mountTimelineSegment();
        }
      } else {
        unmountTimeline();
        state.lookupShellMounted = false;
        if (state.segment === 'stories') {
          ensureStoriesDatasetLoaded();
          bodyEl.innerHTML = renderStoriesSegment();
        } else if (state.segment === 'review') {
          if (qp.wrongIds.length > 0 || cp.reviewIds.length > 0) {
            ensureDeepDatasetForReview();
          }
          bodyEl.innerHTML = renderUnifiedReviewSegment(qp.wrongIds, cp.reviewIds);
        } else {
          bodyEl.innerHTML = renderDeskSegment(deskItems);
        }
      }

      if (state.activeModelKey) {
        renderModelSheetContent();
      }
      if (state.activeStoryId) {
        syncStoryDeskButtons();
      }
    }

    function normalizeSegmentKey(raw) {
      var k = String(raw || '').trim().toLowerCase();
      if (k === 'lookup' || k === 'models' || k === 'model' || k === 'benchmarks' || k === 'search' || k === 'atlas') {
        return { seg: 'lookup', sub: '' };
      }
      if (k === 'timeline' || k === 'evolution' || k === 'history' || k === 'axis' || k === 'nodes') {
        return { seg: 'timeline', sub: '' };
      }
      if (k === 'stories' || k === 'story' || k === 'books' || k === 'book' || k === 'chapters') {
        return { seg: 'stories', sub: '' };
      }
      if (k === 'review') {
        return { seg: 'review', sub: '' };
      }
      if (k === 'wrong' || k === 'quiz') {
        return { seg: 'review', sub: 'wrong' };
      }
      if (k === 'cards' || k === 'card') {
        return { seg: 'review', sub: 'cards' };
      }
      if (k === 'desk' || k === 'handoff') {
        return { seg: 'desk', sub: '' };
      }
      return null;
    }

    function setSegment(nextKey, silent) {
      var resolved = normalizeSegmentKey(nextKey);
      if (!resolved) return;
      var changed = state.segment !== resolved.seg;
      state.segment = resolved.seg;
      if (resolved.sub) {
        state.reviewSub = resolved.sub;
        state.reviewSubUserPicked = true;
      }
      segBtns.forEach(function (b) {
        var on = b.getAttribute('data-rev-seg') === resolved.seg;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (changed && !silent) safeHaptic('tick');
      syncSegThumb(Boolean(silent));
      render(false);
    }

    function openModel(modelKey) {
      if (destroyed || !modelKey) return;
      if (state.segment !== 'lookup') {
        setSegment('lookup', true);
      }
      requestAnimationFrame(function () {
        if (!destroyed) syncSegThumb(true);
      });
      openModelSheet(modelKey);
    }

    function openStory(chapterId) {
      if (destroyed || !chapterId) return;
      if (state.segment !== 'stories') {
        setSegment('stories', true);
      }
      requestAnimationFrame(function () {
        if (!destroyed) syncSegThumb(true);
      });
      openStorySheet(chapterId);
    }

    /* ==================== 4. 交互事件委托 ==================== */
    function handleSegClick(e) {
      var btn = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-rev-seg]') : null;
      if (!btn) return;
      var key = btn.getAttribute('data-rev-seg');
      if (key && key !== state.segment) {
        setSegment(key, false);
      }
    }

    function handleBodyInput(e) {
      var input = e.target && typeof e.target.closest === 'function' ? e.target.closest('[data-lookup-input]') : null;
      if (!input) return;
      state.lookupQuery = input.value || '';
      state.lookupLimit = LOOKUP_PAGE_SIZE;
      updateLookupList();
    }

    function handleBodyClick(e) {
      if (!e.target || typeof e.target.closest !== 'function') return;

      /* 空态直达 */
      if (e.target.closest('[data-rev-action="open-quiz"]')) {
        safeHaptic('tick');
        if (typeof opts.onOpenQuiz === 'function') opts.onOpenQuiz();
        return;
      }
      if (e.target.closest('[data-rev-action="open-cards"]')) {
        safeHaptic('tick');
        if (typeof opts.onOpenCards === 'function') opts.onOpenCards();
        return;
      }
      if (e.target.closest('[data-rev-action="open-lookup"]')) {
        setSegment('lookup', false);
        return;
      }
      if (e.target.closest('[data-rev-action="open-stories"]')) {
        setSegment('stories', false);
        return;
      }

      /* 错题本子切换（错题重刷 | 待复习卡） */
      var subBtn = e.target.closest('[data-rev-sub]');
      if (subBtn) {
        var nextSub = subBtn.getAttribute('data-rev-sub');
        if (nextSub && nextSub !== state.reviewSub) {
          safeHaptic('tick');
          state.reviewSub = nextSub;
          state.reviewSubUserPicked = true;
          render(false);
        }
        return;
      }

      /* 模型榜：清空搜索 */
      if (e.target.closest('[data-lookup-clear]')) {
        safeHaptic('tick');
        state.lookupQuery = '';
        state.lookupLimit = LOOKUP_PAGE_SIZE;
        var inp = bodyEl.querySelector('[data-lookup-input]');
        if (inp) {
          inp.value = '';
          inp.focus();
        }
        updateLookupList();
        return;
      }

      /* 模型榜：筛选胶囊 */
      var filterBtn = e.target.closest('[data-lookup-filter]');
      if (filterBtn) {
        var nextFilter = filterBtn.getAttribute('data-lookup-filter');
        if (nextFilter && nextFilter !== state.lookupFilter) {
          safeHaptic('tick');
          state.lookupFilter = nextFilter;
          state.lookupLimit = LOOKUP_PAGE_SIZE;
          updateLookupList();
        }
        return;
      }

      /* 模型榜：展开更多 */
      if (e.target.closest('[data-lookup-more]')) {
        safeHaptic('tick');
        state.lookupLimit += 80;
        updateLookupList();
        return;
      }

      /* 模型榜：点击任意模型行打开底部抽屉 */
      var openModelBtn = e.target.closest('[data-lookup-open]');
      if (openModelBtn) {
        var mk = openModelBtn.getAttribute('data-lookup-open');
        if (mk) openModelSheet(mk);
        return;
      }

      /* 故事集：机构筛选胶囊 */
      var labBtn = e.target.closest('[data-story-lab]');
      if (labBtn) {
        var nextLab = labBtn.getAttribute('data-story-lab');
        if (nextLab && nextLab !== state.storyLabFilter) {
          safeHaptic('tick');
          state.storyLabFilter = nextLab;
          render(false);
        }
        return;
      }

      /* 故事集：点击任意章节打开 Apple Books 全屏精读抽屉 */
      var openStoryBtn = e.target.closest('[data-story-open]');
      if (openStoryBtn) {
        var cid = openStoryBtn.getAttribute('data-story-open');
        if (cid) openStorySheet(cid);
        return;
      }

      /* 错题本：原地展开/收起 */
      var toggleWrongBtn = e.target.closest('[data-rev-toggle-wrong]');
      if (toggleWrongBtn) {
        var wid = toggleWrongBtn.getAttribute('data-rev-toggle-wrong');
        if (!wid || state.clearedWrongMap[wid]) return;
        safeHaptic('tick');
        state.expandedWrongId = state.expandedWrongId === wid ? null : wid;
        render(false);
        return;
      }

      /* 错题本：点击 A/B/C/D 重刷选项 */
      var pickBtn = e.target.closest('[data-rev-pick]');
      if (pickBtn) {
        var qid = pickBtn.getAttribute('data-rev-pick');
        var idx = Number(pickBtn.getAttribute('data-choice-idx'));
        if (!qid || !Number.isFinite(idx) || state.clearedWrongMap[qid]) return;
        var qMap = loadQuizCatalogMap();
        var qObj = qMap[qid] || qMap[qid.replace(/^(?:quiz|dilemma):/i, '')] || null;
        if (!qObj) return;

        var isRight = idx === qObj.correctIdx;
        if (isRight) {
          safeHaptic('commitOk');
          delete state.wrongFeedbackById[qid];
          var timer = setTimeout(function () {
            delete state.clearedWrongMap[qid];
            if (state.expandedWrongId === qid) state.expandedWrongId = null;
            if (!destroyed) render(true);
          }, 950);
          state.clearedWrongMap[qid] = {
            question: qObj,
            pickedIdx: idx,
            timer: timer,
          };
          showFlash('已消灭此错题', 'green');
          notifyToast('已消灭此错题');
          try {
            if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.recordQuizAnswer === 'function') {
              root.SQX_NATIVE_DATA.recordQuizAnswer(qObj.id, idx, true);
            }
          } catch (_) {}
          if (typeof opts.onProgressChange === 'function') {
            try { opts.onProgressChange(); } catch (_) {}
          }
          render(false);
        } else {
          safeHaptic('commitReview');
          state.wrongFeedbackById[qid] = { pickedIdx: idx, wrong: true };
          try {
            if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.recordQuizAnswer === 'function') {
              root.SQX_NATIVE_DATA.recordQuizAnswer(qObj.id, idx, false);
            }
          } catch (_) {}
          render(false);
        }
        return;
      }

      /* 错题本：发往电脑深挖 */
      var deskQuizBtn = e.target.closest('[data-rev-desk-quiz]');
      if (deskQuizBtn) {
        var dqid = deskQuizBtn.getAttribute('data-rev-desk-quiz');
        var qCatalog = loadQuizCatalogMap();
        var dqObj = qCatalog[dqid] || null;
        if (!dqObj) return;
        safeHaptic('pluck');
        var addedQ = toggleDeskItem({
          id: dqObj.id,
          kind: 'quiz',
          qid: dqObj.id,
          questionId: dqObj.id,
          title: cleanPlainText(dqObj.title),
          meta: dqObj.category + ' · 错题深挖',
        });
        notifyToast(addedQ ? '已加入电脑深挖清单' : '已移出深挖清单');
        if (typeof opts.onDeskQueueChange === 'function') {
          try { opts.onDeskQueueChange(); } catch (_) {}
        }
        render(false);
        return;
      }

      /* 错题本：在刷题页打开 */
      var openQuizBtn = e.target.closest('[data-rev-open-quiz]');
      if (openQuizBtn) {
        var oqid = openQuizBtn.getAttribute('data-rev-open-quiz');
        safeHaptic('tick');
        if (typeof opts.onOpenQuiz === 'function') opts.onOpenQuiz(oqid);
        return;
      }

      /* 待复习：一键「已记住 ✓」 */
      var masterBtn = e.target.closest('[data-rev-master-card]');
      if (masterBtn) {
        var mcid = masterBtn.getAttribute('data-rev-master-card');
        if (!mcid) return;
        safeHaptic('commitOk');
        if (state.expandedCardId === mcid) state.expandedCardId = null;
        recordCardMasteredSafe(mcid);
        showFlash('已记住 · 已移出待复习', 'green');
        notifyToast('已记住 ✓');
        if (typeof opts.onProgressChange === 'function') {
          try { opts.onProgressChange(); } catch (_) {}
        }
        render(false);
        return;
      }

      /* 待复习：展开/收起核心洞察 */
      var toggleCardBtn = e.target.closest('[data-rev-toggle-card]');
      if (toggleCardBtn) {
        var tcid = toggleCardBtn.getAttribute('data-rev-toggle-card');
        if (!tcid) return;
        safeHaptic('tick');
        state.expandedCardId = state.expandedCardId === tcid ? null : tcid;
        render(false);
        return;
      }

      /* 待复习：发往电脑深挖 */
      var deskCardBtn = e.target.closest('[data-rev-desk-card]');
      if (deskCardBtn) {
        var dcid = deskCardBtn.getAttribute('data-rev-desk-card');
        var cCatalog = loadStudyCardMap();
        var dcObj = cCatalog[dcid] || null;
        if (!dcObj) return;
        safeHaptic('pluck');
        var addedC = toggleDeskItem({
          id: dcObj.id,
          kind: 'card',
          cardId: dcObj.id,
          title: cleanPlainText(dcObj.title),
          meta: dcObj.category + ' · 知识卡片',
        });
        notifyToast(addedC ? '已加入电脑深挖清单' : '已移出深挖清单');
        if (typeof opts.onDeskQueueChange === 'function') {
          try { opts.onDeskQueueChange(); } catch (_) {}
        }
        render(false);
        return;
      }

      /* 待复习：在卡片页打开 */
      var openCardBtn = e.target.closest('[data-rev-open-card]');
      if (openCardBtn) {
        var ocid = openCardBtn.getAttribute('data-rev-open-card');
        safeHaptic('tick');
        if (typeof opts.onOpenCards === 'function') opts.onOpenCards(ocid);
        return;
      }

      /* 电脑深挖：一键复制 Markdown */
      if (e.target.closest('[data-rev-action="copy-desk"]')) {
        var items = getDeskQueueSafe();
        if (items.length === 0) return;
        safeHaptic('pluck');
        var md = buildDeskMarkdown(items);
        copyTextSafe(md).then(function (ok) {
          var msg = ok ? ('已复制 ' + items.length + ' 项深挖 Markdown') : '复制失败，请检查剪贴板权限';
          showFlash(msg, ok ? 'green' : 'warn');
          notifyToast(msg);
        });
        return;
      }

      /* 电脑深挖：一键清空 */
      if (e.target.closest('[data-rev-action="clear-desk"]')) {
        var curItems = getDeskQueueSafe();
        if (curItems.length === 0) return;
        safeHaptic('tick');
        clearDeskQueueSafe();
        showFlash('已清空电脑深挖清单', 'green');
        notifyToast('已清空深挖清单');
        if (typeof opts.onDeskQueueChange === 'function') {
          try { opts.onDeskQueueChange(); } catch (_) {}
        }
        render(false);
        return;
      }

      /* 电脑深挖：逐项移出 */
      var removeDeskBtn = e.target.closest('[data-rev-remove-desk]');
      if (removeDeskBtn) {
        var rdid = removeDeskBtn.getAttribute('data-rev-remove-desk');
        if (!rdid) return;
        safeHaptic('tick');
        removeDeskItem(rdid);
        notifyToast('已移出深挖清单');
        if (typeof opts.onDeskQueueChange === 'function') {
          try { opts.onDeskQueueChange(); } catch (_) {}
        }
        render(false);
        return;
      }

      /* 电脑深挖：点击条目回跳模型抽屉 / 故事精读 / 刷题 / 卡片 */
      var jumpDeskBtn = e.target.closest('[data-rev-jump-desk]');
      if (jumpDeskBtn) {
        var jid = jumpDeskBtn.getAttribute('data-rev-jump-desk');
        var allDesk = getDeskQueueSafe();
        var found = null;
        for (var d = 0; d < allDesk.length; d++) {
          if (allDesk[d] && allDesk[d].id === jid) {
            found = allDesk[d];
            break;
          }
        }
        if (!found) return;
        safeHaptic('tick');
        var storyTarget = extractStoryIdFromDeskItem(found);
        if (storyTarget) {
          openStorySheet(storyTarget);
        } else if (found.modelKey || found.kind === 'model' || /^model:/i.test(found.id)) {
          var targetModelKey = found.modelKey || String(found.id).replace(/^model:/i, '');
          openModelSheet(targetModelKey);
        } else if (found.qid || found.questionId || found.kind === 'quiz' || found.kind === 'dilemma' || /^(?:journey|scenario|dilemma|sandbox|deep|quiz):/i.test(found.id)) {
          if (typeof opts.onOpenQuiz === 'function') {
            opts.onOpenQuiz(found.qid || found.questionId || String(found.id).replace(/^quiz:/i, ''));
          }
        } else if (found.cardId || found.kind === 'card' || found.kind === 'study' || /^(?:concept|formula|interview|operator|card|tech|paper):/i.test(found.id)) {
          if (typeof opts.onOpenCards === 'function') {
            opts.onOpenCards(found.cardId || String(found.id).replace(/^card:/i, ''));
          }
        }
      }
    }

    function handleSheetClick(e) {
      if (!e.target || typeof e.target.closest !== 'function') return;

      if (e.target.closest('[data-sheet-close]')) {
        safeHaptic('tick');
        closeModelSheet();
        return;
      }

      var relStoryBtn = e.target.closest('[data-sheet-open-story]');
      if (relStoryBtn) {
        var relChId = relStoryBtn.getAttribute('data-sheet-open-story');
        if (relChId) openStorySheet(relChId);
        return;
      }

      var ctxBtn = e.target.closest('[data-sheet-ctx]');
      if (ctxBtn) {
        var nextCtx = Number(ctxBtn.getAttribute('data-sheet-ctx'));
        if (Number.isFinite(nextCtx) && nextCtx > 0 && nextCtx !== state.sheetCtxTokens) {
          safeHaptic('tick');
          state.sheetCtxTokens = nextCtx;
          renderModelSheetContent();
        }
        return;
      }

      var deskBtn = e.target.closest('[data-sheet-desk]');
      if (deskBtn) {
        var mk = deskBtn.getAttribute('data-sheet-desk');
        var cat = loadLookupCatalog();
        var m = cat.allMap[mk];
        if (!m) return;
        safeHaptic('pluck');
        var deskId = hasDeskItem(m.key) ? m.key : ('model:' + m.key);
        var metaBits = [m.company];
        var pLabel = formatParamsCompact(m);
        if (pLabel) metaBits.push(pLabel);
        if (m.attentionShort) metaBits.push(m.attentionShort);
        else if (m.eci != null) metaBits.push('ECI ' + m.eci.toFixed(1));

        var added = toggleDeskItem({
          id: deskId,
          kind: 'model',
          modelKey: m.key,
          title: m.name,
          meta: metaBits.join(' · '),
        });
        notifyToast(added ? ('已发往电脑深挖 · ' + m.name) : '已移出深挖清单');
        if (typeof opts.onDeskQueueChange === 'function') {
          try { opts.onDeskQueueChange(); } catch (_) {}
        }
        render(true);
      }
    }

    function handleStorySheetClick(e) {
      if (!e.target || typeof e.target.closest !== 'function') return;

      if (e.target.closest('[data-story-close]')) {
        safeHaptic('tick');
        closeStorySheet();
        return;
      }

      /* 3 纸张阅读模式即时切换（暖宣 / 精瓷 / 夜读 · 零滚动跳动） */
      var paperBtn = e.target.closest('[data-story-paper]');
      if (paperBtn) {
        var nextPaper = paperBtn.getAttribute('data-story-paper');
        if ((nextPaper === 'warm' || nextPaper === 'porcelain' || nextPaper === 'night') && nextPaper !== state.storyPaperMode) {
          safeHaptic('tap');
          state.storyPaperMode = nextPaper;
          state.storyPaperUserPicked = true;
          saveReaderPaperMode(nextPaper);
          syncStoryPaperButtons();
        }
        return;
      }

      /* A- / A+ 字号即时切换（零重排抖动） */
      var fontBtn = e.target.closest('[data-story-font]');
      if (fontBtn) {
        var dir = fontBtn.getAttribute('data-story-font');
        var curIdx = FONT_SIZE_STEPS.indexOf(state.storyFontSize);
        var nextIdx = dir === 'inc' ? curIdx + 1 : curIdx - 1;
        if (nextIdx >= 0 && nextIdx < FONT_SIZE_STEPS.length) {
          safeHaptic('tap');
          state.storyFontSize = FONT_SIZE_STEPS[nextIdx];
          saveReaderFontSize(state.storyFontSize);
          syncStoryFontButtons();
        }
        return;
      }

      /* 章节加入/移出电脑深挖清单 */
      if (e.target.closest('[data-story-desk]')) {
        var sCat = loadStoriesCatalog();
        var ch = state.activeStoryId ? sCat.byId[state.activeStoryId] : null;
        if (!ch) return;
        safeHaptic('pluck');
        var deskId = hasDeskItem(ch.id) ? ch.id : ('story:' + ch.id);
        var addedS = toggleDeskItem({
          id: deskId,
          kind: 'story',
          storyId: ch.id,
          title: ch.id + ' ' + ch.title,
          meta: ch.companyLabel + (ch.year ? (' · ' + ch.year) : '') + ' · 研发故事',
        });
        notifyToast(addedS ? ('已发往电脑深挖 · ' + ch.id) : '已移出深挖清单');
        if (typeof opts.onDeskQueueChange === 'function') {
          try { opts.onDeskQueueChange(); } catch (_) {}
        }
        syncStoryDeskButtons();
        render(true);
        return;
      }

      /* 上一章 / 下一章 切换 */
      var jumpBtn = e.target.closest('[data-story-jump]');
      if (jumpBtn) {
        var targetChId = jumpBtn.getAttribute('data-story-jump');
        if (targetChId) openStorySheet(targetChId);
        return;
      }

      /* 行内互动 ::: 问题卡 ::: 抉择 */
      var pickBtn = e.target.closest('[data-dilemma-pick]');
      if (pickBtn) {
        var dKey = pickBtn.getAttribute('data-dilemma-pick');
        var optKey = pickBtn.getAttribute('data-dilemma-opt');
        var cardObj = dKey ? state.activeStoryDilemmas[dKey] : null;
        var sCat2 = loadStoriesCatalog();
        var curCh = state.activeStoryId ? sCat2.byId[state.activeStoryId] : null;
        if (!cardObj || !optKey || !curCh) return;

        state.storyDilemmaPicks[dKey] = optKey;
        saveJsonObject(STORY_DILEMMA_KEY, state.storyDilemmaPicks);
        safeHaptic(cardObj.teamKey && optKey === cardObj.teamKey ? 'commitOk' : 'pluck');

        var cardHost = storySheetEl.querySelector('[data-dilemma-card="' + dKey + '"]');
        if (cardHost) {
          cardHost.outerHTML = renderDilemmaCardHtml(curCh.id, cardObj, optKey, curCh.companyHex);
        }
        if (state.segment === 'stories') render(true);
        return;
      }

      /* 行内互动抉择卡：重选 */
      var resetBtn = e.target.closest('[data-dilemma-reset]');
      if (resetBtn) {
        var rKey = resetBtn.getAttribute('data-dilemma-reset');
        var rCard = rKey ? state.activeStoryDilemmas[rKey] : null;
        var sCat3 = loadStoriesCatalog();
        var rCh = state.activeStoryId ? sCat3.byId[state.activeStoryId] : null;
        if (!rCard || !rCh) return;
        safeHaptic('tick');
        delete state.storyDilemmaPicks[rKey];
        saveJsonObject(STORY_DILEMMA_KEY, state.storyDilemmaPicks);
        var rHost = storySheetEl.querySelector('[data-dilemma-card="' + rKey + '"]');
        if (rHost) {
          rHost.outerHTML = renderDilemmaCardHtml(rCh.id, rCard, '', rCh.companyHex);
        }
        if (state.segment === 'stories') render(true);
      }
    }

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        if (state.activeStoryId) {
          e.preventDefault();
          closeStorySheet();
        } else if (state.activeModelKey) {
          e.preventDefault();
          closeModelSheet();
        }
      }
    }

    segEl.addEventListener('click', handleSegClick);
    bodyEl.addEventListener('click', handleBodyClick);
    bodyEl.addEventListener('input', handleBodyInput);
    sheetWrapEl.addEventListener('click', handleSheetClick);
    storyWrapEl.addEventListener('click', handleStorySheetClick);
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('keydown', handleKeyDown);
    }

    function onReactiveUpdate() {
      if (!destroyed) render(true);
    }
    function onThemeUpdate() {
      if (destroyed) return;
      if (!state.storyPaperUserPicked) {
        state.storyPaperMode = isDarkTheme() ? 'night' : 'warm';
      }
      render(true);
      if (state.activeStoryId && storySheetEl) {
        var prevScroll = storySheetEl.querySelector('[data-story-scroll]');
        var savedTop = prevScroll ? prevScroll.scrollTop : 0;
        renderStorySheetContent(false);
        var nextScroll = storySheetEl.querySelector('[data-story-scroll]');
        if (nextScroll) nextScroll.scrollTop = savedTop;
      }
    }
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('sqx-quiz-progress', onReactiveUpdate);
      root.addEventListener('sqx-native-progress', onReactiveUpdate);
      root.addEventListener('sqx-desk-queue', onReactiveUpdate);
      root.addEventListener('sqx-desk-queue-change', onReactiveUpdate);
      root.addEventListener('sqx-native-theme', onThemeUpdate);
    }

    if (opts.initialSegment) {
      setSegment(opts.initialSegment, true);
    } else {
      render(false);
      syncSegThumb(true);
    }
    if (opts.initialModelKey) {
      openModel(opts.initialModelKey);
    } else if (opts.initialStoryId) {
      openStory(opts.initialStoryId);
    }

    function refresh() {
      if (destroyed) return;
      render(true);
      syncSegThumb(true);
      requestAnimationFrame(function () {
        if (!destroyed) syncSegThumb(true);
      });
    }

    function destroy() {
      destroyed = true;
      unmountTimeline();
      closeSheet();
      if (state.flashTimer) clearTimeout(state.flashTimer);
      Object.keys(state.clearedWrongMap).forEach(function (k) {
        if (state.clearedWrongMap[k] && state.clearedWrongMap[k].timer) {
          clearTimeout(state.clearedWrongMap[k].timer);
        }
      });
      state.clearedWrongMap = Object.create(null);
      segEl.removeEventListener('click', handleSegClick);
      bodyEl.removeEventListener('click', handleBodyClick);
      bodyEl.removeEventListener('input', handleBodyInput);
      sheetWrapEl.removeEventListener('click', handleSheetClick);
      storyWrapEl.removeEventListener('click', handleStorySheetClick);
      if (sheetWrapEl.parentNode) {
        sheetWrapEl.parentNode.removeChild(sheetWrapEl);
      }
      if (storyWrapEl.parentNode) {
        storyWrapEl.parentNode.removeChild(storyWrapEl);
      }
      if (typeof root.removeEventListener === 'function') {
        root.removeEventListener('keydown', handleKeyDown);
        root.removeEventListener('sqx-quiz-progress', onReactiveUpdate);
        root.removeEventListener('sqx-native-progress', onReactiveUpdate);
        root.removeEventListener('sqx-desk-queue', onReactiveUpdate);
        root.removeEventListener('sqx-desk-queue-change', onReactiveUpdate);
        root.removeEventListener('sqx-native-theme', onThemeUpdate);
      }
      if (segSlider && typeof segSlider.destroy === 'function') {
        try { segSlider.destroy(); } catch (_) {}
      }
    }

    return {
      destroy: destroy,
      refresh: refresh,
      setSegment: function (segKey) { setSegment(segKey, false); },
      openModel: openModel,
      openStory: openStory,
      closeSheet: closeSheet,
    };
  }

  root.SQX_MOBILE_LAB = {
    mount: mount,
  };
})(typeof window !== 'undefined' ? window : globalThis);
