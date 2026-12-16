/* ============================================================================
   三七弦 · 原生双端共享旗舰视图 (shared/atlas-timeline.js) v2.1
   导出契约：window.SQX_ATLAS_TIMELINE = {
     mountTimeline(hostEl, opts),     // 2018–2026 八年三条主线演化时间轴
     mountPlanner(hostEl, opts),      // 五维画像定制学习周课表生成器
     mountHallOfFame(hostEl, opts)    // 七阶三七弦段位 · 12 勋章墙 · 全站排行榜
   }
   每个挂载方法均返回 { destroy, refresh }。
   数据依赖（全部做安全兜底）：
     SQX_DATA / SQX_NATIVE_DATA / SQX_SRS / SQX_AVATAR_RING /
     SQX_CLOUD / SQX_MATH / SQX_HAPTICS
   ============================================================================ */
(function (root) {
  'use strict';

  var PLAN_STORAGE_KEY = 'sqx_native_weekly_plan_v1';
  var ACHIEVE_DATE_KEY = 'sqx_native_achieve_dates_v1';

  /* ==================== Shared Constants ==================== */

  var ROUTE_DEFS = [
    { id: 'all', label: '全部主线', color: 'var(--n-ink-1)' },
    { id: 'pretrain', label: '预训练与扩展', color: 'var(--at-route-pretrain)' },
    { id: 'sparse', label: '架构与推理', color: 'var(--at-route-sparse)' },
    { id: 'align', label: '对齐与智能体', color: 'var(--at-route-align)' }
  ];

  var ROUTE_LABEL_MAP = {
    pretrain: '预训练与扩展',
    sparse: '架构与推理',
    align: '对齐与智能体'
  };

  var LAB_DEFS = [
    { id: 'all', label: '全部机构', cssVar: '', hex: '#6e6e73' },
    { id: 'openai', label: 'OpenAI', cssVar: 'var(--co-openai, #139271)', hex: '#139271' },
    { id: 'anthropic', label: 'Anthropic', cssVar: 'var(--co-anthropic, #d4881a)', hex: '#d4881a' },
    { id: 'google', label: 'Google', cssVar: 'var(--co-google, #d1453d)', hex: '#d1453d' },
    { id: 'meta', label: 'Meta', cssVar: 'var(--co-meta, #0e84a2)', hex: '#0e84a2' },
    { id: 'deepseek', label: 'DeepSeek', cssVar: 'var(--co-deepseek, #3961df)', hex: '#3961df' },
    { id: 'alibaba', label: 'Alibaba/Qwen', cssVar: 'var(--co-alibaba, #7048d6)', hex: '#7048d6' },
    { id: 'xai', label: 'xAI', cssVar: 'var(--co-xai, #2b303a)', hex: '#2b303a' }
  ];

  var LAB_META_BY_ID = {};
  for (var li = 0; li < LAB_DEFS.length; li++) {
    LAB_META_BY_ID[LAB_DEFS[li].id] = LAB_DEFS[li];
  }

  var FALLBACK_EPOCHS = [
    { id: 'e1', no: 'I', label: '预训练奠基', range: '2018–2019', start: 0, end: 24 },
    { id: 'e2', no: 'II', label: '规模化与少样本', range: '2020–2021', start: 24, end: 48 },
    { id: 'e3', no: 'III', label: '指令对齐与对话', range: '2022', start: 48, end: 60 },
    { id: 'e4', no: 'IV', label: '多模态旗舰', range: '2023', start: 60, end: 72 },
    { id: 'e5', no: 'V', label: '全能与推理起步', range: '2024', start: 72, end: 84 },
    { id: 'e6', no: 'VI', label: '推理扩展', range: '2025 上半年', start: 84, end: 90 },
    { id: 'e7', no: 'VII', label: '开放权重与统一', range: '2025 下半年', start: 90, end: 96 },
    { id: 'e8', no: 'VIII', label: '开放架构浪潮', range: '2026', start: 96, end: 108 }
  ];

  var EPOCH_ROMAN_ASCII = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  var EPOCH_THESIS_MAP = {
    e1: '自注意力取代循环序列，无监督预训练确立现代大模型的统一架构主干',
    e2: '规模定律揭示算力与数据幂律关系，千亿参数首次涌现上下文少样本能力',
    e3: 'Chinchilla 算力配比与 RLHF 人类偏好对齐，令语言基座跃迁为通用对话助手',
    e4: '开源权重加速追赶，GQA 与 FlashAttention 普及并开启原生多模态纪元',
    e5: '从稠密扩参转向稀疏专家与 MLA 低秩注意，测试时思维链推理初露锋芒',
    e6: 'GRPO 可验证强化学习引爆深度思考范式，开源推理边界逼近闭源旗舰',
    e7: '超细粒度 MoE、混合线性注意与百万窗交汇，单位推理成本实现量级下探',
    e8: '从规模定律奠基到稀疏专家、低秩注意与可验证推理涌现的全面融合'
  };

  function toRomanAscii(rawNo, idx) {
    var map = { 'Ⅰ': 'I', 'Ⅱ': 'II', 'Ⅲ': 'III', 'Ⅳ': 'IV', 'Ⅴ': 'V', 'Ⅵ': 'VI', 'Ⅶ': 'VII', 'Ⅷ': 'VIII' };
    var s = String(rawNo || '').trim();
    if (map[s]) return map[s];
    if (/^[IVX]+$/i.test(s)) return s.toUpperCase();
    return EPOCH_ROMAN_ASCII[idx] || String(idx + 1);
  }

  /* 32 Tech Nodes explicit route classification */
  var TECH_ROUTE_MAP = {
    transformer: 'pretrain',
    t1: 'pretrain',
    t2: 'pretrain',
    t3: 'pretrain',
    t4: 'pretrain',
    t6: 'pretrain',
    'modern-norm-ffn': 'pretrain',
    t8: 'pretrain',
    t9: 'pretrain',
    mtp: 'pretrain',
    fp8: 'pretrain',
    moe: 'sparse',
    swa: 'sparse',
    rope: 'sparse',
    'flash-attention': 'sparse',
    gqa: 'sparse',
    'long-context': 'sparse',
    'serving-systems': 'sparse',
    mla: 'sparse',
    'sparse-attention': 'sparse',
    'hybrid-linear': 'sparse',
    t5: 'align',
    'constitutional-ai': 'align',
    t7: 'align',
    'rlvr-posttrain': 'align',
    grpo: 'align',
    'rag-context-engineering': 'align',
    t10: 'align',
    'agent-orchestration': 'align',
    t11: 'align',
    'eval-finetune-matrix': 'align',
    'hybrid-thinking': 'align'
  };

  var TECH_TYPE_ZH = {
    architecture: '主干架构',
    training: '预训练',
    alignment: '后训练对齐',
    inference: '推理范式',
    attention: '注意力机制',
    context: '长上下文',
    systems: '推理系统',
    evaluation: '评测与编排'
  };

  var PLAN_ROLES = [
    { id: 'researcher', label: '算法深研', hint: '聚焦 MLA / MoE / GRPO 与闭卷算子手撕' },
    { id: 'engineer', label: '推理与系统工程', hint: '聚焦 KV 显存、PagedAttention 与线上排障' },
    { id: 'beginner', label: '零基础入门', hint: '聚焦十关微课、发展主线与核心直觉建立' },
    { id: 'product', label: 'AI 产品与决策', hint: '聚焦七厂模型横评、成本算账与评测护栏' }
  ];

  var PLAN_MINUTES = [
    { id: 30, label: '30 分钟' },
    { id: 60, label: '60 分钟' },
    { id: 120, label: '120 分钟' }
  ];

  var PLAN_WEEKS = [
    { id: 1, label: '1 周冲刺' },
    { id: 4, label: '4 周系统' },
    { id: 8, label: '8 周深研' }
  ];

  var PLAN_FOCUS = [
    { id: 'balanced', label: '全均衡' },
    { id: 'operator', label: '算子手撕' },
    { id: 'architecture', label: '架构与显存' },
    { id: 'interview', label: '大厂面经' }
  ];

  var TASK_TYPE_META = {
    operator: { label: '手撕', cls: 't-op' },
    interview: { label: '面经', cls: 't-iv' },
    deep: { label: '深潜', cls: 't-deep' },
    sandbox: { label: '排障', cls: 't-debug' },
    quiz: { label: '刷题', cls: 't-quiz' }
  };

  var LADDER_LABELS = [
    { level: 1, label: '一弦·启蒙学徒', defaultMin: 0 },
    { level: 2, label: '二弦·观微入室', defaultMin: 120 },
    { level: 3, label: '三弦·通脉识构', defaultMin: 320 },
    { level: 4, label: '四弦·手撕入化', defaultMin: 650 },
    { level: 5, label: '五弦·架构匠师', defaultMin: 1100 },
    { level: 6, label: '六弦·系统宗匠', defaultMin: 1750 },
    { level: 7, label: '七弦·大音希声', defaultMin: 2600 }
  ];

  function renderSilkStringsGraphic(level, isLit) {
    var count = Math.max(1, Math.min(7, Number(level) || 1));
    var w = 64;
    var h = 20;
    var lines = [];
    var span = count > 1 ? 44 : 0;
    var startX = count > 1 ? 10 : 32;
    for (var i = 0; i < count; i++) {
      var x = count > 1 ? (startX + (span * i) / (count - 1)) : 32;
      var isPrimary = i < 3;
      var sw = isPrimary ? 1.55 : 0.95;
      var op = isLit ? (isPrimary ? 0.96 : 0.72) : (isPrimary ? 0.42 : 0.28);
      var y1 = isPrimary ? 2.5 : 4.2;
      var y2 = isPrimary ? 17.5 : 15.8;
      lines.push(
        '<line x1="' + x.toFixed(1) + '" y1="' + y1 + '" x2="' + x.toFixed(1) + '" y2="' + y2 + '" ' +
          'stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" opacity="' + op + '"/>'
      );
    }
    return (
      '<span class="sqx-at-tier-strings' + (isLit ? ' is-lit' : '') + '" aria-hidden="true">' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" fill="none">' +
          '<line x1="6" y1="10" x2="58" y2="10" stroke="currentColor" stroke-width="0.6" opacity="0.22"/>' +
          lines.join('') +
        '</svg>' +
      '</span>'
    );
  }

  var OFFLINE_BENCHMARK_BOARD = [
    { nickname: '林知行', roleLabel: '算法深研', ops: 18, cards: 96, xp: 2860 },
    { nickname: '陈序', roleLabel: '系统工程', ops: 17, cards: 88, xp: 2640 },
    { nickname: '沈怀瑾', roleLabel: '算法深研', ops: 16, cards: 82, xp: 2380 },
    { nickname: '顾言川', roleLabel: '系统工程', ops: 15, cards: 74, xp: 2050 },
    { nickname: '许明哲', roleLabel: '算法深研', ops: 14, cards: 68, xp: 1840 },
    { nickname: '周砚白', roleLabel: '系统工程', ops: 12, cards: 61, xp: 1590 },
    { nickname: '叶疏桐', roleLabel: '算法深研', ops: 11, cards: 54, xp: 1360 },
    { nickname: '苏景和', roleLabel: '产品决策', ops: 9, cards: 52, xp: 1180 },
    { nickname: '江亦舟', roleLabel: '系统工程', ops: 9, cards: 45, xp: 980 },
    { nickname: '陆清源', roleLabel: '算法深研', ops: 8, cards: 39, xp: 820 },
    { nickname: '程远山', roleLabel: '系统工程', ops: 7, cards: 34, xp: 690 },
    { nickname: '温书瑶', roleLabel: '零基础', ops: 5, cards: 31, xp: 520 },
    { nickname: '唐墨', roleLabel: '产品决策', ops: 4, cards: 26, xp: 390 },
    { nickname: '梁思齐', roleLabel: '零基础', ops: 3, cards: 18, xp: 245 },
    { nickname: '何安然', roleLabel: '零基础', ops: 2, cards: 12, xp: 150 }
  ];

  /* ==================== Utilities: Escaping, Zero Raw TeX, Storage, Haptics ==================== */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s
      .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
      .replace(/\$([^$\n]*?(?:\\[A-Za-z]+|[_^]\{|[=+\-×·≤≥≈→])[^$\n]*?)\$/g, '$1')
      .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|mathsf|boldsymbol)\{([^{}]*)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\left\b|\\right\b/g, '')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\Sigma\b/g, 'Σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\Omega\b/g, 'Ω')
      .replace(/\\in\b/g, '∈')
      .replace(/\\sim\b/g, '~')
      .replace(/\\,/g, ' ')
      .replace(/\\;/g, ' ');
    return s;
  }

  function renderCleanInline(raw) {
    var clean = sanitizeText(raw).trim();
    if (!clean) return '';
    var html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        html = root.SQX_MATH.renderInline(clean);
      } catch (_) {
        html = esc(clean);
      }
    } else {
      html = esc(clean);
    }
    html = html
      .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
      .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    return html;
  }

  function renderCleanBlock(raw) {
    var clean = sanitizeText(raw).trim();
    if (!clean) return '';
    var html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderBlock === 'function') {
      try {
        html = root.SQX_MATH.renderBlock(clean);
      } catch (_) {
        html = renderCleanInline(clean);
      }
    } else {
      html = renderCleanInline(clean);
    }
    html = html
      .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
      .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    return html;
  }

  function haptic(name) {
    try {
      var h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h.playStringPluck === 'function') {
        var mapped = (name === 'tick' || name === 'flip' || name === 'tap') ? 'tap' : (name || 'tap');
        h.playStringPluck(mapped);
        return;
      }
      var fnName = name === 'tap' ? 'tick' : name;
      if (typeof h[fnName] === 'function') {
        h[fnName]();
      } else if (typeof h.tick === 'function') {
        h.tick();
      }
    } catch (_) {}
  }

  function isDarkTheme() {
    try {
      return Boolean(document.documentElement && document.documentElement.dataset.theme === 'dark');
    } catch (_) {
      return false;
    }
  }

  function readJsonStorage(key) {
    try {
      if (!root.localStorage) return null;
      var s = root.localStorage.getItem(key);
      return s ? JSON.parse(s) : null;
    } catch (_) {
      return null;
    }
  }

  function writeJsonStorage(key, val) {
    try {
      if (!root.localStorage) return;
      if (val == null) root.localStorage.removeItem(key);
      else root.localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function copyToClipboard(text) {
    return new Promise(function (resolve) {
      if (navigator && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(function () {
          resolve(true);
        }).catch(function () {
          resolve(fallbackCopy(text));
        });
      } else {
        resolve(fallbackCopy(text));
      }
    });
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_) {
      return false;
    }
  }

  function createToastManager() {
    var toastEl = null;
    var timer = null;

    function show(msg) {
      try {
        if (!toastEl) {
          toastEl = document.createElement('div');
          toastEl.className = 'sqx-at-toast';
          toastEl.setAttribute('role', 'status');
          toastEl.setAttribute('aria-live', 'polite');
          document.body.appendChild(toastEl);
        }
        toastEl.textContent = String(msg || '');
        toastEl.classList.add('is-show');
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          if (toastEl) toastEl.classList.remove('is-show');
        }, 2400);
      } catch (_) {}
    }

    function destroy() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (toastEl && toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
      toastEl = null;
    }

    return { show: show, destroy: destroy };
  }

  function formatNumber(n) {
    var num = Math.round(Number(n) || 0);
    try {
      return num.toLocaleString('en-US');
    } catch (_) {
      return String(num);
    }
  }

  function todayIso() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  /* ==================== Company & Spec Helpers ==================== */

  function normalizeLabId(companyStr) {
    var s = String(companyStr || '').trim().toLowerCase();
    if (!s) return 'other';
    if (s.indexOf('openai') !== -1) return 'openai';
    if (s.indexOf('anthropic') !== -1 || s.indexOf('claude') !== -1) return 'anthropic';
    if (s.indexOf('google') !== -1 || s.indexOf('deepmind') !== -1 || s.indexOf('gemini') !== -1) return 'google';
    if (s === 'meta' || s.indexOf('meta ') === 0 || s.indexOf('fair') !== -1 || s.indexOf('llama') !== -1) return 'meta';
    if (s.indexOf('deepseek') !== -1) return 'deepseek';
    if (s.indexOf('alibaba') !== -1 || s.indexOf('qwen') !== -1 || s.indexOf('阿里') !== -1) return 'alibaba';
    if (s === 'xai' || s.indexOf('x.ai') !== -1 || s.indexOf('grok') !== -1) return 'xai';
    return 'other';
  }

  function getLabDotColor(labId, fallbackHex) {
    var meta = LAB_META_BY_ID[labId];
    if (meta && meta.cssVar) return meta.cssVar;
    return fallbackHex || 'var(--n-ink-3, #6e6e73)';
  }

  function shortAttentionTag(attention, decoder) {
    var raw = sanitizeText(attention || '');
    var dec = sanitizeText(decoder || '');
    var blob = (raw + ' ' + dec).toLowerCase();
    if (!raw || raw.indexOf('未公开') !== -1 || raw.indexOf('不公开') !== -1) {
      if (blob.indexOf('mqa') !== -1 || raw.indexOf('多查询') !== -1) return 'MQA';
      if (blob.indexOf('mla') !== -1) return 'MLA';
      if (blob.indexOf('gqa') !== -1) return 'GQA';
      return '架构未公开';
    }
    if (blob.indexOf('dsa') !== -1 && blob.indexOf('mla') !== -1) return 'DSA + MLA';
    if (blob.indexOf('csa') !== -1 || blob.indexOf('hca') !== -1) return 'CSA / HCA';
    if (blob.indexOf('mla') !== -1) return 'MLA';
    if (blob.indexOf('deltanet') !== -1) return 'DeltaNet + Attn';
    if (blob.indexOf('mamba') !== -1 || blob.indexOf('ssm') !== -1 || blob.indexOf('linear') !== -1 || blob.indexOf('线性') !== -1) {
      return 'Hybrid Linear';
    }
    if (blob.indexOf('nsa') !== -1 || blob.indexOf('moba') !== -1) return 'Sparse Attn';
    if (blob.indexOf('gqa') !== -1 && (blob.indexOf('swa') !== -1 || blob.indexOf('sliding') !== -1)) return 'GQA + SWA';
    if (blob.indexOf('gqa') !== -1) return 'GQA';
    if (blob.indexOf('mqa') !== -1) return 'MQA';
    if (blob.indexOf('mha') !== -1) return 'MHA';
    if (blob.indexOf('swa') !== -1 || blob.indexOf('sliding') !== -1) return 'SWA';
    if (raw.length <= 16) return raw;
    return raw.slice(0, 15) + '…';
  }

  function parseYearMonth(dateStr, yearFallback, monthFallback) {
    var y = Number(yearFallback) || 0;
    var m = Number(monthFallback) || 0;
    var s = String(dateStr || '').trim();
    if (s) {
      var match = s.match(/^(\d{4})(?:[-/.](\d{1,2}))?/);
      if (match) {
        y = parseInt(match[1], 10);
        m = match[2] ? parseInt(match[2], 10) : (m || 6);
      }
    }
    if (!y) y = 2025;
    if (!m || m < 1 || m > 12) m = 6;
    return { year: y, month: m };
  }

  function resolveEpochId(epochs, year, month) {
    var off = (year - 2018) * 12 + (month - 1);
    if (off < 0) return epochs[0].id;
    for (var i = 0; i < epochs.length; i++) {
      var ep = epochs[i];
      if (off >= ep.start && off < ep.end) return ep.id;
    }
    return epochs[epochs.length - 1].id;
  }

  function classifyModelRoute(m) {
    var blob = (
      String(m.key || '') + ' ' +
      String(m.name || '') + ' ' +
      String(m.decoder || '') + ' ' +
      String(m.attention || '') + ' ' +
      String(m.summary || '')
    ).toLowerCase();

    var techIds = Array.isArray(m.techIds) ? m.techIds : [];
    for (var i = 0; i < techIds.length; i++) {
      var tid = techIds[i];
      if (tid === 't10' || tid === 't5' || tid === 'grpo' || tid === 'hybrid-thinking' || tid === 'constitutional-ai' || tid === 'rlvr-posttrain' || tid === 'agent-orchestration') {
        return 'align';
      }
    }

    if (
      /(?:^|[-_\s])(o1|o3|o4|r1|qwq|thinking|reason|instruct|chat|rlhf|agent|coder)(?:$|[-_\s])/.test(blob) ||
      blob.indexOf('推理') !== -1 ||
      blob.indexOf('思考') !== -1 ||
      blob.indexOf('对齐') !== -1 ||
      blob.indexOf('rlhf') !== -1 ||
      blob.indexOf('grpo') !== -1
    ) {
      return 'align';
    }

    if (
      blob.indexOf('moe') !== -1 ||
      blob.indexOf('稀疏') !== -1 ||
      blob.indexOf('mla') !== -1 ||
      blob.indexOf('linear') !== -1 ||
      blob.indexOf('deltanet') !== -1 ||
      blob.indexOf('mamba') !== -1 ||
      blob.indexOf('hybrid') !== -1 ||
      blob.indexOf('swa') !== -1 ||
      Number(m.contextTokens || 0) >= 256000
    ) {
      return 'sparse';
    }

    return 'pretrain';
  }

  /* ============================================================================
     VIEW 1: mountTimeline(hostEl, opts)
     2018–2026 八年三条主线大模型演化时间轴
     ============================================================================ */

  function buildTimelineDataset() {
    var rawEpochs = (root.SQX_DATA && Array.isArray(root.SQX_DATA.EPOCHS) && root.SQX_DATA.EPOCHS.length)
      ? root.SQX_DATA.EPOCHS
      : FALLBACK_EPOCHS;

    var epochs = rawEpochs.map(function (ep, idx) {
      var eid = String(ep.id);
      return {
        id: eid,
        no: toRomanAscii(ep.no, idx),
        label: String(ep.label || ''),
        thesis: sanitizeText(ep.thesis || EPOCH_THESIS_MAP[eid] || EPOCH_THESIS_MAP['e' + (idx + 1)] || ''),
        range: String(ep.range || ''),
        start: Number(ep.start || 0),
        end: Number(ep.end || 12)
      };
    });

    /* 1. Load 154 native KB models */
    var nativeModels = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModels === 'function') {
        nativeModels = root.SQX_NATIVE_DATA.getModels() || [];
      }
    } catch (_) {}

    var nativeByKey = {};
    var unifiedModels = [];
    for (var i = 0; i < nativeModels.length; i++) {
      var nm = nativeModels[i];
      if (!nm || !nm.key) continue;
      nativeByKey[nm.key] = nm;
      var ym = parseYearMonth(nm.date, 2025, 6);
      var labId = normalizeLabId(nm.company);
      var paramsStr = nm.total && nm.total !== '未公开'
        ? (nm.active && nm.active !== nm.total && nm.active !== '未公开' ? (nm.total + ' / ' + nm.active + ' 激活') : nm.total)
        : '参数未公开';
      var kvParts = [];
      if (nm.kv && nm.kv !== '未公开' && nm.kv !== '—') kvParts.push('KV ' + nm.kv);
      if (nm.context && nm.context !== '未公开' && nm.context !== '—') kvParts.push(nm.context);

      unifiedModels.push({
        uid: 'kb:' + nm.key,
        key: nm.key,
        hasKb: true,
        name: sanitizeText(nm.name || nm.key),
        company: sanitizeText(nm.company || ''),
        labId: labId,
        companyHex: nm.companyHex || getLabDotColor(labId),
        year: ym.year,
        month: ym.month,
        dateLabel: ym.year + '.' + String(ym.month).padStart(2, '0'),
        epochId: resolveEpochId(epochs, ym.year, ym.month),
        route: classifyModelRoute(nm),
        paramsPill: paramsStr,
        attnPill: shortAttentionTag(nm.attention, nm.decoder),
        kvPill: kvParts.join(' · ') || (nm.decoderZh || 'Transformer'),
        summary: sanitizeText(nm.summary || ''),
        isPriority: labId !== 'other',
        sortScore: (labId !== 'other' ? 100 : 20) + (nm.kvKiB > 0 ? 15 : 0) + (nm.totalB > 0 ? 10 : 0)
      });
    }

    /* 2. Merge historical 2018–2023 pioneers from SQX_DATA.MODELS (zero duplication) */
    var rawDataModels = (root.SQX_DATA && Array.isArray(root.SQX_DATA.MODELS)) ? root.SQX_DATA.MODELS : [];
    var dataModelById = {};
    var coveredKbKeys = {};
    for (var k = 0; k < unifiedModels.length; k++) {
      coveredKbKeys[unifiedModels[k].key] = true;
    }

    var historicalModels = [];
    for (var j = 0; j < rawDataModels.length; j++) {
      var dm = rawDataModels[j];
      if (!dm || !dm.id) continue;
      dataModelById[dm.id] = dm;
      var dLab = dm.company ? normalizeLabId(dm.company) : 'openai';
      var dYear = Number(dm.year || 2023);
      var dMonth = Number(dm.month || 6);

      /* Attach techIds onto existing native model if linked via kbKey */
      if (dm.kbKey && coveredKbKeys[dm.kbKey]) {
        for (var u = 0; u < unifiedModels.length; u++) {
          if (unifiedModels[u].key === dm.kbKey) {
            unifiedModels[u].techIds = Array.isArray(dm.techIds) ? dm.techIds : [];
            unifiedModels[u].route = classifyModelRoute(Object.assign({}, unifiedModels[u], { techIds: dm.techIds }));
            unifiedModels[u].sortScore += 45;
            break;
          }
        }
        continue;
      }

      /* Pull iconic pre-2024 historical milestones (plus major closed flagships absent from KB) */
      var isIconicEra = dYear <= 2023 || dm.track === 'flagship' || dm.track === 'reasoning';
      if (!isIconicEra) continue;
      /* Avoid duplicating same-name models already present in KB */
      var normTitle = String(dm.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      var dup = false;
      for (var c = 0; c < unifiedModels.length; c++) {
        var normExisting = String(unifiedModels[c].name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normTitle && (normExisting === normTitle || normExisting.indexOf(normTitle) === 0)) {
          dup = true;
          break;
        }
      }
      if (dup) continue;

      var labLabel = (LAB_META_BY_ID[dLab] && LAB_META_BY_ID[dLab].label) || 'OpenAI';
      var pText = sanitizeText(dm.params || '未公开');
      if (pText.length > 16) pText = pText.slice(0, 15) + '…';

      historicalModels.push({
        uid: 'hist:' + dm.id,
        key: dm.kbKey && nativeByKey[dm.kbKey] ? dm.kbKey : '',
        histId: dm.id,
        hasKb: Boolean(dm.kbKey && nativeByKey[dm.kbKey]),
        name: sanitizeText(dm.title || dm.id) + (dm.variant && String(dm.title).indexOf(dm.variant) === -1 && String(dm.variant).length <= 12 ? (' · ' + sanitizeText(dm.variant)) : ''),
        company: labLabel,
        labId: dLab,
        companyHex: getLabDotColor(dLab),
        year: dYear,
        month: dMonth,
        dateLabel: dYear + '.' + String(dMonth).padStart(2, '0'),
        epochId: resolveEpochId(epochs, dYear, dMonth),
        route: classifyModelRoute({
          key: dm.id,
          name: dm.title,
          summary: (dm.tagline || '') + ' ' + (dm.tech || ''),
          techIds: dm.techIds
        }),
        paramsPill: pText,
        attnPill: sanitizeText((dm.tech || '').split(/[；;。]/)[0] || '里程碑架构').slice(0, 16),
        kvPill: sanitizeText(dm.context || dm.modality || '文本'),
        summary: sanitizeText(dm.tagline || ''),
        blocks: Array.isArray(dm.blocks) ? dm.blocks.map(sanitizeText) : [],
        training: sanitizeText(dm.training || ''),
        sources: Array.isArray(dm.sources) ? dm.sources.map(sanitizeText) : [],
        isPriority: true,
        sortScore: dYear <= 2023 ? 130 : 85
      });
    }

    var allModels = unifiedModels.concat(historicalModels);
    allModels.sort(function (a, b) {
      if (a.year !== b.year) return a.year - b.year;
      if (a.month !== b.month) return a.month - b.month;
      return (b.sortScore || 0) - (a.sortScore || 0);
    });

    /* 3. Load 32 Technical Breakthrough Nodes */
    var adapterNodes = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getTechNodes === 'function') {
        adapterNodes = root.SQX_NATIVE_DATA.getTechNodes() || [];
      }
    } catch (_) {}

    var rawTechNodes = (root.SQX_DATA && Array.isArray(root.SQX_DATA.TECH_NODES))
      ? root.SQX_DATA.TECH_NODES
      : [];

    var rawById = {};
    for (var r = 0; r < rawTechNodes.length; r++) {
      if (rawTechNodes[r] && rawTechNodes[r].id) rawById[rawTechNodes[r].id] = rawTechNodes[r];
    }

    var sourceNodes = adapterNodes.length ? adapterNodes : rawTechNodes;
    var techNodes = sourceNodes.map(function (tn) {
      var orig = rawById[tn.id] || tn;
      var year = Number(tn.year || orig.year || 2023);
      var month = Number(tn.month || orig.month || 6);
      var route = TECH_ROUTE_MAP[tn.id] || (tn.type === 'alignment' || tn.type === 'inference' || tn.type === 'evaluation' ? 'align' : (tn.type === 'attention' || tn.type === 'context' || tn.type === 'systems' ? 'sparse' : 'pretrain'));

      /* Resolve labs & clickable related KB models */
      var labSet = {};
      var relatedModels = [];
      var seenRelKeys = {};
      var mIds = Array.isArray(tn.modelIds) ? tn.modelIds : (Array.isArray(orig.modelIds) ? orig.modelIds : []);
      for (var mIdx = 0; mIdx < mIds.length; mIdx++) {
        var mid = String(mIds[mIdx] || '');
        var dmRef = dataModelById[mid];
        var kbRef = nativeByKey[mid] || (dmRef && dmRef.kbKey ? nativeByKey[dmRef.kbKey] : null);
        if (dmRef) {
          labSet[dmRef.company ? normalizeLabId(dmRef.company) : 'openai'] = true;
        }
        if (kbRef) {
          var kbLab = normalizeLabId(kbRef.company);
          labSet[kbLab] = true;
          if (!seenRelKeys[kbRef.key] && relatedModels.length < 6) {
            seenRelKeys[kbRef.key] = true;
            relatedModels.push({
              key: kbRef.key,
              name: sanitizeText(kbRef.name || kbRef.key),
              labId: kbLab,
              hex: getLabDotColor(kbLab, kbRef.companyHex)
            });
          }
        }
      }

      if (tn.linkedModelKey && nativeByKey[tn.linkedModelKey] && !seenRelKeys[tn.linkedModelKey]) {
        var lRef = nativeByKey[tn.linkedModelKey];
        var lLab = normalizeLabId(lRef.company);
        labSet[lLab] = true;
        relatedModels.unshift({
          key: lRef.key,
          name: sanitizeText(lRef.name || lRef.key),
          labId: lLab,
          hex: getLabDotColor(lLab, lRef.companyHex)
        });
      }

      /* Keyword lab enrichment for foundational nodes like Transformer / FlashAttention / RoPE / DeepSeekMoE */
      var kwBlob = (String(tn.title || '') + ' ' + String(tn.fullName || '') + ' ' + String(tn.summary || '') + ' ' + String(tn.source || '')).toLowerCase();
      if (kwBlob.indexOf('openai') !== -1 || kwBlob.indexOf('gpt') !== -1) labSet.openai = true;
      if (kwBlob.indexOf('anthropic') !== -1 || kwBlob.indexOf('claude') !== -1 || kwBlob.indexOf('constitutional') !== -1) labSet.anthropic = true;
      if (kwBlob.indexOf('google') !== -1 || kwBlob.indexOf('gemini') !== -1 || kwBlob.indexOf('vaswani') !== -1 || kwBlob.indexOf('shazeer') !== -1) labSet.google = true;
      if (kwBlob.indexOf('meta') !== -1 || kwBlob.indexOf('llama') !== -1) labSet.meta = true;
      if (kwBlob.indexOf('deepseek') !== -1 || kwBlob.indexOf('mla') !== -1 || kwBlob.indexOf('grpo') !== -1) labSet.deepseek = true;
      if (kwBlob.indexOf('qwen') !== -1 || kwBlob.indexOf('alibaba') !== -1 || kwBlob.indexOf('deltanet') !== -1) labSet.alibaba = true;
      if (kwBlob.indexOf('grok') !== -1 || kwBlob.indexOf('xai') !== -1) labSet.xai = true;

      return {
        id: String(tn.id),
        title: sanitizeText(tn.title || ''),
        fullName: sanitizeText(tn.fullName || tn.en || ''),
        type: String(tn.type || 'architecture').toLowerCase(),
        typeLabel: TECH_TYPE_ZH[String(tn.type || '').toLowerCase()] || '核心技术',
        route: route,
        year: year,
        month: month,
        dateLabel: year + '.' + String(month).padStart(2, '0'),
        epochId: resolveEpochId(epochs, year, month),
        summary: sanitizeText(tn.summary || orig.summary || ''),
        what: sanitizeText(tn.what || orig.what || ''),
        how: sanitizeText(tn.how || orig.how || ''),
        why: sanitizeText(tn.why || orig.why || ''),
        benefit: sanitizeText(tn.benefit || orig.benefit || ''),
        cost: sanitizeText(tn.cost || orig.cost || ''),
        note: sanitizeText(tn.note || orig.note || ''),
        formula: tn.formula || orig.formula || '',
        source: sanitizeText(tn.source || orig.source || ''),
        labIds: Object.keys(labSet),
        relatedModels: relatedModels.slice(0, 6),
        linkedOperatorSlug: tn.linkedOperatorSlug || ''
      };
    });

    techNodes.sort(function (a, b) {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    return {
      epochs: epochs,
      models: allModels,
      kbModelCount: nativeModels.length,
      techNodes: techNodes
    };
  }

  function mountTimeline(hostEl, opts) {
    if (!hostEl) return { destroy: function () {}, refresh: function () {} };
    var cfg = opts || {};
    var dataset = buildTimelineDataset();
    var toast = createToastManager();
    var destroyed = false;

    var state = {
      route: cfg.initialRoute || 'all',
      lab: cfg.initialCompany || 'all',
      epoch: cfg.initialEpoch || 'all',
      kind: 'all', // 'all' | 'tech' | 'models'
      expandedTechIds: {},
      expandedHistIds: {},
      expandedEpochs: {}
    };

    var rootEl = document.createElement('section');
    rootEl.className = 'sqx-at-root sqx-at-timeline';
    rootEl.setAttribute('aria-label', '2018 至 2026 八年三条主线大模型演化时间轴');
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    function routeColorVar(routeId) {
      if (routeId === 'sparse') return 'var(--at-route-sparse)';
      if (routeId === 'align') return 'var(--at-route-align)';
      return 'var(--at-route-pretrain)';
    }

    function getFilteredData() {
      var models = dataset.models.filter(function (m) {
        if (state.route !== 'all' && m.route !== state.route) return false;
        if (state.lab !== 'all' && m.labId !== state.lab) return false;
        if (state.epoch !== 'all' && m.epochId !== state.epoch) return false;
        return true;
      });
      var techs = dataset.techNodes.filter(function (t) {
        if (state.route !== 'all' && t.route !== state.route) return false;
        if (state.lab !== 'all' && t.labIds.indexOf(state.lab) === -1) return false;
        if (state.epoch !== 'all' && t.epochId !== state.epoch) return false;
        return true;
      });
      return { models: models, techs: techs };
    }

    function renderTechCard(tn) {
      var isOpen = Boolean(state.expandedTechIds[tn.id]);
      var routeCls = 'sqx-at-chip--route-' + tn.route;
      var detailHtml = '';

      if (isOpen) {
        var relChips = tn.relatedModels.map(function (rm) {
          return (
            '<button type="button" class="sqx-at-related-chip" data-at-open-model="' + esc(rm.key) + '">' +
              '<span class="sqx-at-dot" style="background:' + esc(rm.hex) + '"></span>' +
              '<span>' + esc(rm.name) + '</span>' +
            '</button>'
          );
        }).join('');

        var opChip = (tn.linkedOperatorSlug && typeof cfg.onOpenOperator === 'function')
          ? '<button type="button" class="sqx-at-related-chip is-op" data-at-open-op="' + esc(tn.linkedOperatorSlug) + '">前往手撕算子 →</button>'
          : '';

        var breakthroughBody =
          (tn.what ? '<p class="sqx-at-tech-block-text">' + renderCleanInline(tn.what) + '</p>' : '') +
          (tn.how ? '<p class="sqx-at-tech-block-text is-sub">' + renderCleanInline(tn.how) + '</p>' : '') +
          (tn.formula ? '<div class="sqx-at-formula-box">' + renderCleanBlock(tn.formula) + '</div>' : '') +
          (tn.benefit ? '<div class="sqx-at-stage-callout is-benefit"><strong>收益要点：</strong>' + renderCleanInline(tn.benefit) + '</div>' : '');

        var costBody = tn.cost
          ? '<p class="sqx-at-tech-block-text">' + renderCleanInline(tn.cost) + '</p>'
          : '<p class="sqx-at-tech-block-text is-muted">引入该机制会提高内核调度、通信或训练稳定性门槛，需与硬件带宽与批大小联合权衡。</p>';

        var milestoneBody =
          ((relChips || opChip)
            ? '<div class="sqx-at-related-row">' + relChips + opChip + '</div>'
            : '<p class="sqx-at-tech-block-text is-muted">该节点作为通用基石被多代前沿模型沿用。</p>') +
          (tn.source ? '<div class="sqx-at-source-line">文献溯源：' + renderCleanInline(tn.source) + '</div>' : '');

        detailHtml =
          '<div class="sqx-at-tech-detail">' +
            '<div class="sqx-at-rhythm-bar" aria-hidden="true">' +
              '<span class="sqx-at-rhythm-step is-breakthrough">01 核心突破</span>' +
              '<span class="sqx-at-rhythm-arrow">→</span>' +
              '<span class="sqx-at-rhythm-step is-cost">02 工程代价</span>' +
              '<span class="sqx-at-rhythm-arrow">→</span>' +
              '<span class="sqx-at-rhythm-step is-milestone">03 代表里程碑</span>' +
            '</div>' +
            '<div class="sqx-at-stage-grid">' +
              '<div class="sqx-at-stage-card is-breakthrough">' +
                '<span class="sqx-at-stage-lbl">01 · 核心突破</span>' +
                breakthroughBody +
              '</div>' +
              '<div class="sqx-at-stage-card is-cost">' +
                '<span class="sqx-at-stage-lbl">02 · 工程代价</span>' +
                costBody +
              '</div>' +
              '<div class="sqx-at-stage-card is-milestone">' +
                '<span class="sqx-at-stage-lbl">03 · 代表里程碑</span>' +
                milestoneBody +
              '</div>' +
            '</div>' +
          '</div>';
      }

      return (
        '<article class="sqx-at-tech-card' + (isOpen ? ' is-open' : '') + '" style="--at-node-color:' + routeColorVar(tn.route) + '">' +
          '<button type="button" class="sqx-at-tech-trigger" data-at-toggle-tech="' + esc(tn.id) + '" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
            '<div class="sqx-at-tech-top">' +
              '<div class="sqx-at-tech-badges">' +
                '<span class="sqx-at-date-tag">' + esc(tn.dateLabel) + '</span>' +
                '<span class="sqx-at-chip ' + routeCls + '">' + esc(ROUTE_LABEL_MAP[tn.route] || '主线突破') + '</span>' +
                '<span class="sqx-at-chip">' + esc(tn.typeLabel) + '</span>' +
              '</div>' +
              '<span class="sqx-at-tech-chevron">' + (isOpen ? '收起 ▴' : '展开原理 ▾') + '</span>' +
            '</div>' +
            '<div class="sqx-at-tech-title-row">' +
              '<span class="sqx-at-tech-title">' + renderCleanInline(tn.title) + '</span>' +
              (tn.fullName && tn.fullName !== tn.title ? '<span class="sqx-at-tech-en">' + renderCleanInline(tn.fullName) + '</span>' : '') +
            '</div>' +
            '<p class="sqx-at-tech-summary">' + renderCleanInline(tn.summary) + '</p>' +
          '</button>' +
          detailHtml +
        '</article>'
      );
    }

    function renderModelCard(m) {
      var dotColor = getLabDotColor(m.labId, m.companyHex);
      var isHistOpen = Boolean(!m.hasKb && state.expandedHistIds[m.uid]);
      var archiveHtml = '';
      if (isHistOpen) {
        archiveHtml =
          '<div class="sqx-at-model-archive">' +
            (m.blocks && m.blocks.length ? '<div><strong>结构要点：</strong>' + renderCleanInline(m.blocks.join(' · ')) + '</div>' : '') +
            (m.training ? '<div><strong>训练方法：</strong>' + renderCleanInline(m.training) + '</div>' : '') +
            (m.sources && m.sources.length ? '<div class="sqx-at-source-line">来源：' + renderCleanInline(m.sources[0]) + '</div>' : '') +
          '</div>';
      }

      var dataAttr = m.hasKb
        ? ('data-at-open-model="' + esc(m.key) + '"')
        : ('data-at-toggle-hist="' + esc(m.uid) + '"');

      return (
        '<button type="button" class="sqx-at-model-card" ' + dataAttr + '>' +
          '<div class="sqx-at-model-top">' +
            '<span class="sqx-at-model-org">' +
              '<span class="sqx-at-dot" style="background:' + esc(dotColor) + '"></span>' +
              '<span>' + esc(m.company || '前沿实验室') + '</span>' +
            '</span>' +
            '<span class="sqx-at-date-tag">' + esc(m.dateLabel) + '</span>' +
          '</div>' +
          '<div class="sqx-at-model-name">' +
            '<span>' + renderCleanInline(m.name) + '</span>' +
            '<span class="sqx-at-model-arrow">' + (m.hasKb ? '解剖 →' : (isHistOpen ? '收起' : '档案 ▾')) + '</span>' +
          '</div>' +
          (m.summary ? '<p class="sqx-at-model-summary">' + renderCleanInline(m.summary) + '</p>' : '') +
          '<div class="sqx-at-spec-row">' +
            '<span class="sqx-at-spec-pill">' + esc(m.paramsPill) + '</span>' +
            '<span class="sqx-at-spec-pill sqx-at-spec-pill--attn">' + esc(m.attnPill) + '</span>' +
            '<span class="sqx-at-spec-pill">' + esc(m.kvPill) + '</span>' +
          '</div>' +
          archiveHtml +
        '</button>'
      );
    }

    function render() {
      if (destroyed) return;
      var filtered = getFilteredData();
      var modelsByEpoch = {};
      var techsByEpoch = {};
      var matchedKbCount = 0;

      for (var i = 0; i < filtered.models.length; i++) {
        var m = filtered.models[i];
        if (m.hasKb) matchedKbCount++;
        (modelsByEpoch[m.epochId] = modelsByEpoch[m.epochId] || []).push(m);
      }
      for (var j = 0; j < filtered.techs.length; j++) {
        var t = filtered.techs[j];
        (techsByEpoch[t.epochId] = techsByEpoch[t.epochId] || []).push(t);
      }

      var routePillsHtml = ROUTE_DEFS.map(function (r) {
        var active = state.route === r.id;
        return (
          '<button type="button" class="sqx-at-pill' + (active ? ' is-active' : '') + '" data-at-route="' + esc(r.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
            (r.id !== 'all' ? '<span class="sqx-at-dot" style="background:' + esc(r.color) + '"></span>' : '') +
            '<span>' + esc(r.label) + '</span>' +
          '</button>'
        );
      }).join('');

      var labOptionsHtml = LAB_DEFS.map(function (lab) {
        var label = lab.id === 'all' ? '机构：全部' : lab.label;
        return '<option value="' + esc(lab.id) + '"' + (state.lab === lab.id ? ' selected' : '') + '>' + esc(label) + '</option>';
      }).join('');

      var epochOptionsHtml =
        '<option value="all"' + (state.epoch === 'all' ? ' selected' : '') + '>时代：2018–2026 全部</option>' +
        dataset.epochs.map(function (ep) {
          var epTxt = ep.no + ' ' + ep.range + ' · ' + ep.label;
          return '<option value="' + esc(ep.id) + '"' + (state.epoch === ep.id ? ' selected' : '') + '>' + esc(epTxt) + '</option>';
        }).join('');

      var activeEpochs = dataset.epochs.filter(function (ep) {
        if (state.epoch !== 'all' && ep.id !== state.epoch) return false;
        var mc = state.kind === 'tech' ? 0 : (modelsByEpoch[ep.id] || []).length;
        var tc = state.kind === 'models' ? 0 : (techsByEpoch[ep.id] || []).length;
        return (mc + tc) > 0;
      });

      var spineBodyHtml = '';
      if (!activeEpochs.length) {
        spineBodyHtml =
          '<div class="sqx-at-empty">' +
            '<span>当前主线、机构与时代组合下暂无匹配里程碑节点。</span>' +
            '<button type="button" class="sqx-at-btn sqx-at-btn--sm" data-at-reset-filter="1">重置筛选条件</button>' +
          '</div>';
      } else {
        spineBodyHtml =
          '<div class="sqx-at-spine">' +
            activeEpochs.map(function (ep) {
              var epTechs = state.kind === 'models' ? [] : (techsByEpoch[ep.id] || []);
              var epModels = state.kind === 'tech' ? [] : (modelsByEpoch[ep.id] || []);

              /* Sort representative models first inside an epoch for high signal density */
              var rankedModels = epModels.slice().sort(function (a, b) {
                if ((b.sortScore || 0) !== (a.sortScore || 0)) return (b.sortScore || 0) - (a.sortScore || 0);
                return (a.year * 12 + a.month) - (b.year * 12 + b.month);
              });

              var defaultLimit = (state.lab === 'all' && state.epoch === 'all') ? 8 : 24;
              var isExpanded = Boolean(state.expandedEpochs[ep.id]) || rankedModels.length <= defaultLimit;
              var visibleModels = isExpanded ? rankedModels : rankedModels.slice(0, defaultLimit);

              var techSection = epTechs.length
                ? '<div class="sqx-at-epoch-section-label"><span>核心技术突破 · ' + epTechs.length + ' 项</span><span>点击展开原理与关联模型</span></div>' +
                  '<div class="sqx-at-tech-list">' + epTechs.map(renderTechCard).join('') + '</div>'
                : '';

              var modelSection = rankedModels.length
                ? '<div class="sqx-at-epoch-section-label"><span>代表模型里程碑 · ' + rankedModels.length + ' 项</span><span>点击直达架构解剖</span></div>' +
                  '<div class="sqx-at-model-grid">' + visibleModels.map(renderModelCard).join('') + '</div>' +
                  (rankedModels.length > defaultLimit
                    ? '<div class="sqx-at-more-wrap"><button type="button" class="sqx-at-btn sqx-at-btn--sm" data-at-toggle-epoch="' + esc(ep.id) + '">' +
                        (isExpanded ? ('收起至精选 ' + defaultLimit + ' 项') : ('展开本纪元全部 ' + rankedModels.length + ' 项里程碑')) +
                      '</button></div>'
                    : '')
                : '';

              return (
                '<div class="sqx-at-epoch" data-at-epoch-id="' + esc(ep.id) + '">' +
                  '<div class="sqx-at-epoch-head">' +
                    '<div class="sqx-at-epoch-head-main">' +
                      '<span class="sqx-at-epoch-roman" aria-label="第 ' + esc(ep.no) + ' 纪元">' + esc(ep.no) + '</span>' +
                      '<div class="sqx-at-epoch-copy">' +
                        '<div class="sqx-at-epoch-id">' +
                          '<span class="sqx-at-epoch-year">' + esc(ep.range) + '</span>' +
                          '<span class="sqx-at-epoch-label">' + esc(ep.label) + '</span>' +
                        '</div>' +
                        (ep.thesis ? '<p class="sqx-at-epoch-thesis">' + esc(ep.thesis) + '</p>' : '') +
                      '</div>' +
                    '</div>' +
                    '<span class="sqx-at-epoch-count">' + epTechs.length + ' 项突破 · ' + rankedModels.length + ' 个里程碑</span>' +
                  '</div>' +
                  techSection +
                  modelSection +
                '</div>'
              );
            }).join('') +
          '</div>';
      }

      rootEl.innerHTML =
        '<header class="sqx-at-head">' +
          '<div class="sqx-at-head-copy">' +
            '<span class="sqx-at-kicker">EVOLUTION TIMELINE · 2018 – 2026</span>' +
            '<h2 class="sqx-at-title">八年三条主线大模型演化时间轴</h2>' +
            '<p class="sqx-at-subtitle">贯通 8 大技术纪元、' + dataset.techNodes.length + ' 项底层架构突破与 ' + dataset.models.length + ' 个历史里程碑节点（关联 ' + dataset.kbModelCount + ' 台深度解剖档案）。</p>' +
          '</div>' +
          '<div class="sqx-at-head-stats">' +
            '<span class="sqx-at-stat-chip"><strong>' + filtered.techs.length + '</strong> / ' + dataset.techNodes.length + ' 项技术突破</span>' +
            '<span class="sqx-at-stat-chip"><strong>' + filtered.models.length + '</strong> 个演进里程碑 · 关联 <strong>' + matchedKbCount + '</strong> 台图鉴模型</span>' +
          '</div>' +
        '</header>' +
        '<div class="sqx-at-filter-bar">' +
          '<div class="sqx-at-rail sqx-at-route-rail" role="group" aria-label="三条演进主线筛选">' + routePillsHtml + '</div>' +
          '<div class="sqx-at-select-group">' +
            '<div class="sqx-at-select-wrap">' +
              '<select class="sqx-at-select" data-at-lab-select aria-label="按前沿机构筛选">' + labOptionsHtml + '</select>' +
            '</div>' +
            '<div class="sqx-at-select-wrap">' +
              '<select class="sqx-at-select" data-at-epoch-select aria-label="按年份与纪元筛选">' + epochOptionsHtml + '</select>' +
            '</div>' +
          '</div>' +
        '</div>' +
        spineBodyHtml;
    }

    function onChange(ev) {
      var target = ev.target;
      if (!target || !rootEl.contains(target)) return;
      if (target.hasAttribute('data-at-lab-select')) {
        state.lab = target.value || 'all';
        if (state.lab !== 'all' && root.SQX_SRS && typeof root.SQX_SRS.recordCompanyVisit === 'function') {
          try { root.SQX_SRS.recordCompanyVisit(state.lab); } catch (_) {}
        }
        haptic('tick');
        render();
        return;
      }
      if (target.hasAttribute('data-at-epoch-select')) {
        state.epoch = target.value || 'all';
        haptic('tick');
        render();
      }
    }

    function onClick(ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!target || !rootEl.contains(target)) return;

      if (target.dataset.atRoute) {
        state.route = target.dataset.atRoute;
        haptic('tick');
        render();
        return;
      }
      if (target.dataset.atLab) {
        state.lab = target.dataset.atLab;
        if (state.lab !== 'all' && root.SQX_SRS && typeof root.SQX_SRS.recordCompanyVisit === 'function') {
          try { root.SQX_SRS.recordCompanyVisit(state.lab); } catch (_) {}
        }
        haptic('tick');
        render();
        return;
      }
      if (target.dataset.atKind) {
        state.kind = target.dataset.atKind;
        haptic('tick');
        render();
        return;
      }
      if (target.dataset.atResetFilter) {
        state.route = 'all';
        state.lab = 'all';
        state.epoch = 'all';
        state.kind = 'all';
        haptic('tick');
        render();
        return;
      }
      if (target.dataset.atJumpEpoch) {
        var epEl = rootEl.querySelector('[data-at-epoch-id="' + target.dataset.atJumpEpoch + '"]');
        if (epEl && typeof epEl.scrollIntoView === 'function') {
          haptic('tick');
          epEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        return;
      }
      if (target.dataset.atToggleTech) {
        var tid = target.dataset.atToggleTech;
        state.expandedTechIds[tid] = !state.expandedTechIds[tid];
        haptic('tap');
        render();
        return;
      }
      if (target.dataset.atToggleHist) {
        var hid = target.dataset.atToggleHist;
        state.expandedHistIds[hid] = !state.expandedHistIds[hid];
        haptic('tap');
        render();
        return;
      }
      if (target.dataset.atToggleEpoch) {
        var eid = target.dataset.atToggleEpoch;
        state.expandedEpochs[eid] = !state.expandedEpochs[eid];
        haptic('tick');
        render();
        return;
      }
      if (target.dataset.atOpenModel) {
        var mKey = target.dataset.atOpenModel;
        haptic('pluck');
        if (typeof cfg.onOpenModel === 'function') {
          cfg.onOpenModel(mKey);
        } else {
          toast.show('已选中模型档案：' + mKey);
        }
        return;
      }
      if (target.dataset.atOpenOp) {
        var slug = target.dataset.atOpenOp;
        haptic('pluck');
        if (typeof cfg.onOpenOperator === 'function') {
          cfg.onOpenOperator(slug);
        } else {
          toast.show('已选中算子题：' + slug);
        }
      }
    }

    rootEl.addEventListener('click', onClick);
    rootEl.addEventListener('change', onChange);
    render();

    return {
      refresh: function () {
        dataset = buildTimelineDataset();
        render();
      },
      destroy: function () {
        destroyed = true;
        rootEl.removeEventListener('click', onClick);
        rootEl.removeEventListener('change', onChange);
        toast.destroy();
        if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
      }
    };
  }

  /* ============================================================================
     VIEW 2: mountPlanner(hostEl, opts)
     五维画像定制学习周课表生成器
     ============================================================================ */

  function collectPlannerPools() {
    var nd = root.SQX_NATIVE_DATA;
    var ops = [];
    var interviews = [];
    var deeps = [];
    var sandboxes = [];
    var journeys = [];
    var models = [];

    try { if (nd && typeof nd.getOperators === 'function') ops = nd.getOperators() || []; } catch (_) {}
    try { if (nd && typeof nd.getInterviews === 'function') interviews = nd.getInterviews() || []; } catch (_) {}
    try { if (nd && typeof nd.getDeepModules === 'function') deeps = nd.getDeepModules() || []; } catch (_) {}
    try { if (nd && typeof nd.getCaseSandboxes === 'function') sandboxes = nd.getCaseSandboxes() || []; } catch (_) {}
    try { if (nd && typeof nd.getJourneyStages === 'function') journeys = nd.getJourneyStages() || []; } catch (_) {}
    try { if (nd && typeof nd.getFlagshipModels === 'function') models = nd.getFlagshipModels() || []; } catch (_) {}

    if (!ops.length) {
      ops = [
        { slug: 'sdpa-causal', title: 'Causal Scaled Dot-Product Attention', estMins: 20 },
        { slug: 'rope-1d', title: 'RoPE 一维旋转位置编码', estMins: 20 },
        { slug: 'rmsnorm-swiglu', title: 'RMSNorm 与 SwiGLU 门控前馈', estMins: 18 },
        { slug: 'gqa-kv-cache', title: 'GQA 分组查询注意力与 KV Cache', estMins: 25 },
        { slug: 'mla-absorb', title: 'DeepSeek MLA 矩阵吸收低秩解码', estMins: 30 },
        { slug: 'flash-online-softmax', title: 'FlashAttention 分块 Online Softmax', estMins: 25 },
        { slug: 'moe-topk-router', title: 'MoE Top-K 稀疏门控路由与负载均衡', estMins: 25 },
        { slug: 'paged-attention', title: 'PagedAttention 虚拟显存块映射', estMins: 25 },
        { slug: 'dpo-grpo-loss', title: 'DPO 与 GRPO 组相对策略损失', estMins: 25 }
      ];
    }
    if (!interviews.length) {
      interviews = [
        { id: 'iv-1', title: 'KV Cache 显存公式与 MLA 压缩收益拆解', estMins: 15 },
        { id: 'iv-2', title: 'Prefill 与 Decode 阶段瓶颈及 Roofline 判别', estMins: 15 },
        { id: 'iv-3', title: 'MoE 路由坍塌、负载均衡损失与专家并行通信', estMins: 18 },
        { id: 'iv-4', title: 'RoPE 外推、NTK-Aware 与 YaRN 频率缩放原理', estMins: 15 },
        { id: 'iv-5', title: 'GRPO 为何省去 Critic 网络及奖励投机防范', estMins: 18 },
        { id: 'iv-6', title: 'FP8 混合精度训练与缩放因子稳定性设计', estMins: 15 }
      ];
    }
    if (!deeps.length) {
      deeps = [
        { id: 'deep-1', title: 'DeepSeek-V3 架构解剖：MLA + 无辅助损失 MoE', modelKey: 'deepseek-v3', estMins: 20 },
        { id: 'deep-2', title: 'Qwen3-Next 混合线性注意力与 3:1 DeltaNet', modelKey: 'qwen3-next-80b-a3b', estMins: 20 },
        { id: 'deep-3', title: 'Llama 4 Maverick 交替稀疏 MoE 与长窗设计', modelKey: 'llama-4-maverick', estMins: 18 },
        { id: 'deep-4', title: '显存带宽核算：权重、KV Cache 与激活峰值', modelKey: 'deepseek-v3', estMins: 18 }
      ];
    }
    if (!sandboxes.length) {
      sandboxes = [
        { id: 'sb-1', title: '线上排障：高并发长窗下的 KV Cache 抢占抖动', estMins: 18 },
        { id: 'sb-2', title: '线上排障：MoE 推理吞吐骤降与 All-to-All 尾延迟', estMins: 18 },
        { id: 'sb-3', title: '线上排障：FP8 量化校准异常与数值溢出定位', estMins: 18 },
        { id: 'sb-4', title: '线上排障：Chunked Prefill 批调度参数调优', estMins: 18 }
      ];
    }
    if (!journeys.length) {
      journeys = [
        { id: 'j-1', title: '微课自测：Transformer 自注意力与因果掩码', estMins: 12 },
        { id: 'j-2', title: '微课自测：位置编码、分词与采样温度分布', estMins: 12 },
        { id: 'j-3', title: '微课自测：预训练规模定律与混合精度计算', estMins: 12 },
        { id: 'j-4', title: '微课自测：RLHF、DPO 与测试时推理扩展', estMins: 12 },
        { id: 'j-5', title: '微课自测：推理部署、量化压缩与评测防污染', estMins: 12 }
      ];
    }

    return { ops: ops, interviews: interviews, deeps: deeps, sandboxes: sandboxes, journeys: journeys, models: models };
  }

  function normalizeTaskType(rawType) {
    var s = String(rawType || '').toLowerCase();
    if (s.indexOf('op') !== -1 || s.indexOf('arena') !== -1 || s.indexOf('手撕') !== -1 || s.indexOf('code') !== -1) return 'operator';
    if (s.indexOf('iv') !== -1 || s.indexOf('inter') !== -1 || s.indexOf('面经') !== -1) return 'interview';
    if (s.indexOf('debug') !== -1 || s.indexOf('sand') !== -1 || s.indexOf('case') !== -1 || s.indexOf('排障') !== -1) return 'sandbox';
    if (s.indexOf('quiz') !== -1 || s.indexOf('card') !== -1 || s.indexOf('jour') !== -1 || s.indexOf('刷题') !== -1 || s.indexOf('srs') !== -1) return 'quiz';
    return 'deep';
  }

  function buildLocalFallbackPlan(params) {
    var role = params.role || 'researcher';
    var dailyMinutes = Number(params.dailyMinutes) || 60;
    var weeksCount = Number(params.weeks) || 4;
    var focus = params.focus || 'balanced';
    var pools = collectPlannerPools();

    var tasksPerDay = dailyMinutes <= 30 ? 2 : (dailyMinutes >= 120 ? 4 : 3);
    var roleObj = PLAN_ROLES.filter(function (r) { return r.id === role; })[0] || PLAN_ROLES[0];
    var focusObj = PLAN_FOCUS.filter(function (f) { return f.id === focus; })[0] || PLAN_FOCUS[0];

    /* Determine weighted category rotation sequence */
    var seq = ['operator', 'interview', 'deep', 'quiz', 'sandbox'];
    if (focus === 'operator') {
      seq = ['operator', 'operator', 'deep', 'interview', 'quiz'];
    } else if (focus === 'architecture') {
      seq = ['deep', 'sandbox', 'operator', 'quiz', 'interview'];
    } else if (focus === 'interview') {
      seq = ['interview', 'interview', 'operator', 'sandbox', 'quiz'];
    } else if (role === 'engineer') {
      seq = ['sandbox', 'deep', 'operator', 'interview', 'quiz'];
    } else if (role === 'beginner') {
      seq = ['quiz', 'deep', 'operator', 'interview', 'sandbox'];
    } else if (role === 'product') {
      seq = ['deep', 'quiz', 'interview', 'sandbox', 'operator'];
    }

    var weekThemes = [
      '主干架构与注意力压缩奠基',
      '稀疏 MoE、长上下文与 KV 显存攻坚',
      '后训练对齐、GRPO 推理与高频算子闭卷',
      '推理系统排障、大厂真题盲测与全栈复盘',
      'FlashAttention IO 感知内核与数值稳定深潜',
      '混合线性注意力与百万窗工程选型实战',
      '智能体编排、评测防污染与综合压测',
      '终局限时模拟面试与核心算子全通冲刺'
    ];
    var dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    var dayFocuses = [
      '核心原理与主力算子',
      '机制推导与真题拆解',
      '显存算账与模型解剖',
      '闭卷手撕与高频追问',
      '工程排障与边界压测',
      '跨模块联调与错题回炉',
      '本周复盘与阶段自测'
    ];

    var cursors = { operator: 0, interview: 0, deep: 0, sandbox: 0, quiz: 0 };
    var weeks = [];

    for (var w = 0; w < weeksCount; w++) {
      var days = [];
      for (var d = 0; d < 7; d++) {
        var dayTasks = [];
        var perTaskBudget = Math.max(10, Math.round(dailyMinutes / tasksPerDay));
        for (var t = 0; t < tasksPerDay; t++) {
          var kind = (d === 6 && t === tasksPerDay - 1)
            ? 'quiz'
            : seq[(w * 5 + d * 2 + t) % seq.length];
          var item = null;
          var taskTitle = '';
          var taskDesc = '';
          var targetId = '';
          var modelKey = '';
          var mins = perTaskBudget;

          if (kind === 'operator') {
            item = pools.ops[cursors.operator++ % pools.ops.length];
            taskTitle = '手撕算子：' + sanitizeText(item.title || item.slug);
            taskDesc = sanitizeText(item.subtitle || '闭卷推导张量维度并跑通全部数值与边界单测');
            targetId = String(item.slug || item.id || '');
            mins = Math.min(45, Math.max(15, Number(item.estMins || perTaskBudget)));
          } else if (kind === 'interview') {
            item = pools.interviews[cursors.interview++ % pools.interviews.length];
            taskTitle = '面经盲测：' + sanitizeText(item.title || item.question || '高频架构真题');
            taskDesc = sanitizeText(item.categoryLabel ? ('考察领域：' + item.categoryLabel + ' · 限时 30 秒口述核心结论与三轮追问') : '限时口述 4 条采分要点并自查追问盲区');
            targetId = String(item.id || item.slug || ('iv-' + cursors.interview));
            mins = Math.min(35, Math.max(12, perTaskBudget));
          } else if (kind === 'sandbox') {
            item = pools.sandboxes[cursors.sandbox++ % pools.sandboxes.length];
            taskTitle = '排障演练：' + sanitizeText(item.title || item.name || '生产系统排障沙盘');
            taskDesc = sanitizeText(item.summary || item.symptom || '结合监控指标定位瓶颈并完成显存/吞吐手算核验');
            targetId = String(item.id || ('sb-' + cursors.sandbox));
            mins = Math.min(35, Math.max(15, perTaskBudget));
          } else if (kind === 'quiz') {
            item = pools.journeys[cursors.quiz++ % pools.journeys.length];
            taskTitle = '微课刷题：' + sanitizeText(item.title || item.name || '阶段直觉自测');
            taskDesc = sanitizeText(item.summary || '完成本关数值例题自测并清理错题本遗留项');
            targetId = String(item.id || ('j-' + cursors.quiz));
            mins = Math.min(25, Math.max(10, Math.round(perTaskBudget * 0.85)));
          } else {
            item = pools.deeps[cursors.deep++ % pools.deeps.length];
            var fModel = pools.models.length ? pools.models[(w * 7 + d) % pools.models.length] : null;
            taskTitle = '架构深潜：' + sanitizeText(item.title || item.name || (fModel ? fModel.name : '前沿架构精读'));
            taskDesc = sanitizeText(item.summary || item.tagline || '对照显存计算器与模块解剖图建立量化直觉');
            targetId = String(item.id || item.slug || (fModel ? fModel.key : 'deepseek-v3'));
            modelKey = String(item.modelKey || (fModel ? fModel.key : 'deepseek-v3'));
            mins = Math.min(35, Math.max(15, perTaskBudget));
          }

          var tid = 'plan-w' + (w + 1) + '-d' + (d + 1) + '-t' + (t + 1);
          dayTasks.push({
            id: tid,
            title: taskTitle,
            desc: taskDesc,
            type: kind,
            typeLabel: (TASK_TYPE_META[kind] && TASK_TYPE_META[kind].label) || '深潜',
            estMins: mins,
            done: false,
            targetType: kind,
            targetId: targetId,
            slug: kind === 'operator' ? targetId : '',
            modelKey: modelKey,
            week: w + 1,
            day: d + 1
          });
        }

        var dayTotalMins = dayTasks.reduce(function (acc, tk) { return acc + tk.estMins; }, 0);
        days.push({
          dayIndex: d + 1,
          label: 'Day ' + (d + 1) + ' · ' + dayNames[d],
          focusTitle: dayFocuses[d],
          estMins: dayTotalMins,
          tasks: dayTasks
        });
      }

      weeks.push({
        weekIndex: w + 1,
        title: '第 ' + (w + 1) + ' 周',
        theme: weekThemes[w % weekThemes.length],
        days: days
      });
    }

    return {
      source: 'local',
      params: {
        role: role,
        roleLabel: roleObj.label,
        dailyMinutes: dailyMinutes,
        weeks: weeksCount,
        focus: focus,
        focusLabel: focusObj.label
      },
      generatedAt: todayIso(),
      weeks: weeks
    };
  }

  function normalizeSrsPlan(rawPlan, params, completedSet) {
    if (!rawPlan || typeof rawPlan !== 'object') return null;
    var doneMap = completedSet || {};
    var weeksOut = [];

    function normTask(tk, wIdx, dIdx, tIdx) {
      var id = String(tk.id || tk.taskId || ('srs-w' + wIdx + '-d' + dIdx + '-t' + tIdx));
      var kind = normalizeTaskType(tk.type || tk.kind || tk.category || tk.targetType);
      return {
        id: id,
        title: sanitizeText(tk.title || tk.name || tk.label || '学习任务'),
        desc: sanitizeText(tk.desc || tk.description || tk.subtitle || tk.note || ''),
        type: kind,
        typeLabel: (TASK_TYPE_META[kind] && TASK_TYPE_META[kind].label) || '深潜',
        estMins: Math.max(5, Math.round(Number(tk.estMins || tk.minutes || tk.mins || tk.duration || 15))),
        done: Boolean(tk.done || tk.completed || doneMap[id]),
        targetType: tk.targetType || kind,
        targetId: String(tk.targetId || tk.slug || tk.modelKey || tk.refId || ''),
        slug: String(tk.slug || (kind === 'operator' ? (tk.targetId || '') : '')),
        modelKey: String(tk.modelKey || ''),
        route: String(tk.route || tk.href || ''),
        week: wIdx,
        day: dIdx,
        raw: tk
      };
    }

    if (Array.isArray(rawPlan.weeks) && rawPlan.weeks.length) {
      for (var wi = 0; wi < rawPlan.weeks.length; wi++) {
        var wk = rawPlan.weeks[wi] || {};
        var rawDays = Array.isArray(wk.days) ? wk.days : [];
        var normDays = rawDays.map(function (dy, di) {
          var rawTasks = Array.isArray(dy.tasks) ? dy.tasks : (Array.isArray(dy.items) ? dy.items : []);
          var tasks = rawTasks.map(function (tk, ti) { return normTask(tk, wi + 1, di + 1, ti + 1); });
          var mins = Number(dy.mins) || tasks.reduce(function (s, x) { return s + x.estMins; }, 0);
          var rawDayTitle = sanitizeText(dy.title || dy.label || '');
          var dayNo = Number(dy.dayNo) || (wi * 7 + di + 1);
          var labelStr = 'Day ' + dayNo;
          var focusStr = sanitizeText(dy.focusTitle || dy.focus || dy.theme || '');
          if (rawDayTitle.indexOf('·') !== -1) {
            var splitParts = rawDayTitle.split('·');
            labelStr = 'Day ' + dayNo + ' · ' + splitParts[0].trim();
            if (!focusStr) focusStr = splitParts.slice(1).join('·').trim();
          } else if (rawDayTitle) {
            labelStr = rawDayTitle;
          }
          return {
            dayIndex: di + 1,
            label: labelStr,
            focusTitle: focusStr || '当日核心聚焦',
            estMins: mins,
            tasks: tasks
          };
        });
        weeksOut.push({
          weekIndex: Number(wk.weekNo) || (wi + 1),
          title: sanitizeText(wk.title || ('第 ' + (wk.weekNo || (wi + 1)) + ' 周')),
          theme: sanitizeText(wk.theme || wk.goal || wk.focus || '阶段进阶主线'),
          days: normDays
        });
      }
    } else if (Array.isArray(rawPlan.days) && rawPlan.days.length) {
      var chunkCount = Math.max(1, Math.ceil(rawPlan.days.length / 7));
      for (var ci = 0; ci < chunkCount; ci++) {
        var slice = rawPlan.days.slice(ci * 7, (ci + 1) * 7);
        weeksOut.push({
          weekIndex: ci + 1,
          title: '第 ' + (ci + 1) + ' 周',
          theme: sanitizeText((rawPlan.weekThemes && rawPlan.weekThemes[ci]) || '系统进阶训练'),
          days: slice.map(function (dy, di) {
            var rTasks = Array.isArray(dy.tasks) ? dy.tasks : (Array.isArray(dy.items) ? dy.items : []);
            var tasks = rTasks.map(function (tk, ti) { return normTask(tk, ci + 1, di + 1, ti + 1); });
            return {
              dayIndex: di + 1,
              label: sanitizeText(dy.label || dy.title || ('Day ' + (di + 1))),
              focusTitle: sanitizeText(dy.focusTitle || dy.focus || dy.theme || '当日训练'),
              estMins: tasks.reduce(function (s, x) { return s + x.estMins; }, 0),
              tasks: tasks
            };
          })
        });
      }
    }

    if (!weeksOut.length) return null;
    var roleObj = PLAN_ROLES.filter(function (r) { return r.id === params.role; })[0] || PLAN_ROLES[0];
    var focusObj = PLAN_FOCUS.filter(function (f) { return f.id === params.focus; })[0] || PLAN_FOCUS[0];

    return {
      source: 'srs',
      raw: rawPlan,
      params: {
        role: params.role,
        roleLabel: roleObj.label,
        dailyMinutes: params.dailyMinutes,
        weeks: weeksOut.length,
        focus: params.focus,
        focusLabel: focusObj.label
      },
      generatedAt: rawPlan.generatedAt || todayIso(),
      weeks: weeksOut
    };
  }

  function buildFallbackMarkdown(plan, progress) {
    var p = plan.params || {};
    var lines = [
      '# 三七弦 · LLM 学习周课表',
      '',
      '- **目标方向**：' + (p.roleLabel || '算法深研'),
      '- **每日投入**：' + (p.dailyMinutes || 60) + ' 分钟',
      '- **备战周期**：' + (p.weeks || plan.weeks.length) + ' 周',
      '- **重点强化**：' + (p.focusLabel || '全均衡'),
      '- **当前完成度**：' + progress.done + ' / ' + progress.total + ' 项任务（' + progress.pct + '%）',
      '- **生成日期**：' + (plan.generatedAt || todayIso()),
      ''
    ];

    for (var w = 0; w < plan.weeks.length; w++) {
      var wk = plan.weeks[w];
      lines.push('## ' + wk.title + ' · ' + wk.theme);
      lines.push('');
      for (var d = 0; d < wk.days.length; d++) {
        var dy = wk.days[d];
        lines.push('### ' + dy.label + ' — ' + dy.focusTitle + '（约 ' + dy.estMins + ' 分钟）');
        for (var t = 0; t < dy.tasks.length; t++) {
          var tk = dy.tasks[t];
          lines.push('- [' + (tk.done ? 'x' : ' ') + '] [' + tk.typeLabel + '] ' + tk.title + '（' + tk.estMins + ' min）');
        }
        lines.push('');
      }
    }
    return lines.join('\n');
  }

  function mountPlanner(hostEl, opts) {
    if (!hostEl) return { destroy: function () {}, refresh: function () {} };
    var cfg = opts || {};
    var toast = createToastManager();
    var destroyed = false;

    var defaultRole = 'researcher';
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getUserRole === 'function') {
        var ur = root.SQX_NATIVE_DATA.getUserRole();
        if (ur && PLAN_ROLES.some(function (r) { return r.id === ur; })) defaultRole = ur;
      }
    } catch (_) {}

    var saved = readJsonStorage(PLAN_STORAGE_KEY);
    var state = {
      params: (saved && saved.params) ? {
        role: saved.params.role || defaultRole,
        dailyMinutes: Number(saved.params.dailyMinutes) || 60,
        weeks: Number(saved.params.weeks) || 4,
        focus: saved.params.focus || 'balanced'
      } : {
        role: cfg.initialRole || defaultRole,
        dailyMinutes: 60,
        weeks: 4,
        focus: 'balanced'
      },
      activeWeekIdx: 0,
      plan: null
    };

    function readSrsDoneMap() {
      var map = {};
      try {
        if (root.SQX_SRS && typeof root.SQX_SRS.getPlanProgress === 'function') {
          var gp = root.SQX_SRS.getPlanProgress();
          if (gp && Array.isArray(gp.completedIds)) {
            for (var i = 0; i < gp.completedIds.length; i++) map[String(gp.completedIds[i])] = true;
          }
        }
      } catch (_) {}
      return map;
    }

    function generatePlan(isUserTriggered) {
      var p = state.params;
      var srs = root.SQX_SRS;
      var planObj = null;

      if (srs && typeof srs.generateWeeklyPlan === 'function') {
        try {
          var srsFocusMap = { balanced: 'all', operator: 'arena', architecture: 'arch', interview: 'interview' };
          var srsFocus = srsFocusMap[p.focus] || p.focus || 'all';
          var raw = srs.generateWeeklyPlan({
            role: p.role,
            goal: p.role,
            dailyMinutes: p.dailyMinutes,
            dailyMins: p.dailyMinutes,
            minutesPerDay: p.dailyMinutes,
            weeks: p.weeks,
            durationWeeks: p.weeks,
            focus: srsFocus,
            emphasis: srsFocus
          });
          planObj = normalizeSrsPlan(raw, p, readSrsDoneMap());
        } catch (_) {
          planObj = null;
        }
      }

      if (!planObj) {
        planObj = buildLocalFallbackPlan(p);
      }

      state.plan = planObj;
      state.activeWeekIdx = 0;
      persistPlan();
      if (isUserTriggered) {
        haptic('commitOk');
        toast.show('已生成 ' + p.weeks + ' 周学习课表（每日 ' + p.dailyMinutes + ' 分钟）');
        dispatchPlanEvent();
      }
    }

    function persistPlan() {
      if (!state.plan) return;
      var serial = {
        params: state.plan.params,
        generatedAt: state.plan.generatedAt,
        weeks: state.plan.weeks.map(function (wk) {
          return {
            weekIndex: wk.weekIndex,
            title: wk.title,
            theme: wk.theme,
            days: wk.days.map(function (dy) {
              return {
                dayIndex: dy.dayIndex,
                label: dy.label,
                focusTitle: dy.focusTitle,
                estMins: dy.estMins,
                tasks: dy.tasks.map(function (tk) {
                  return {
                    id: tk.id, title: tk.title, desc: tk.desc, type: tk.type,
                    typeLabel: tk.typeLabel, estMins: tk.estMins, done: Boolean(tk.done),
                    targetType: tk.targetType, targetId: tk.targetId, slug: tk.slug,
                    modelKey: tk.modelKey, route: tk.route, week: tk.week, day: tk.day
                  };
                })
              };
            })
          };
        })
      };
      writeJsonStorage(PLAN_STORAGE_KEY, serial);
    }

    function dispatchPlanEvent() {
      try {
        if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
          root.dispatchEvent(new root.CustomEvent('sqx-native-plan-change', { detail: computeProgress() }));
        }
      } catch (_) {}
    }

    function computeProgress() {
      var total = 0;
      var done = 0;
      if (state.plan && Array.isArray(state.plan.weeks)) {
        for (var w = 0; w < state.plan.weeks.length; w++) {
          var wk = state.plan.weeks[w];
          for (var d = 0; d < wk.days.length; d++) {
            var dy = wk.days[d];
            for (var t = 0; t < dy.tasks.length; t++) {
              total++;
              if (dy.tasks[t].done) done++;
            }
          }
        }
      }
      if (state.plan && state.plan.source === 'srs' && root.SQX_SRS && typeof root.SQX_SRS.getPlanProgress === 'function') {
        try {
          var sp = root.SQX_SRS.getPlanProgress();
          if (sp && Number(sp.total) > 0) {
            var sDone = Number(sp.done != null ? sp.done : sp.completed) || 0;
            var sTotal = Number(sp.total) || total;
            return {
              done: sDone,
              total: sTotal,
              pct: Math.round((sDone / Math.max(1, sTotal)) * 100)
            };
          }
        } catch (_) {}
      }
      return {
        done: done,
        total: total,
        pct: total > 0 ? Math.round((done / total) * 100) : 0
      };
    }

    function findTaskById(taskId) {
      if (!state.plan) return null;
      for (var w = 0; w < state.plan.weeks.length; w++) {
        var wk = state.plan.weeks[w];
        for (var d = 0; d < wk.days.length; d++) {
          var dy = wk.days[d];
          for (var t = 0; t < dy.tasks.length; t++) {
            if (dy.tasks[t].id === taskId) return dy.tasks[t];
          }
        }
      }
      return null;
    }

    /* Bootstrap initial plan: prefer active SRS plan -> saved localStorage -> fresh generation */
    (function bootstrapPlan() {
      var srs = root.SQX_SRS;
      if (srs) {
        var getter = srs.getSavedPlan || srs.getWeeklyPlan || srs.getActivePlan || srs.getPlan;
        if (typeof getter === 'function') {
          try {
            var existing = getter.call(srs);
            if (existing && existing.config) {
              var revFocus = { all: 'balanced', arena: 'operator', arch: 'architecture', serving: 'architecture', interview: 'interview' };
              state.params = {
                role: existing.config.role || state.params.role,
                dailyMinutes: Number(existing.config.dailyMins) || state.params.dailyMinutes,
                weeks: Number(existing.config.weeks) || state.params.weeks,
                focus: revFocus[existing.config.focus] || state.params.focus
              };
            }
            var norm = normalizeSrsPlan(existing, state.params, readSrsDoneMap());
            if (norm) {
              state.plan = norm;
              return;
            }
          } catch (_) {}
        }
      }
      if (saved && Array.isArray(saved.weeks) && saved.weeks.length) {
        state.plan = Object.assign({ source: 'local' }, saved);
        return;
      }
      generatePlan(false);
    })();

    var rootEl = document.createElement('section');
    rootEl.className = 'sqx-at-root sqx-at-planner';
    rootEl.setAttribute('aria-label', '五维画像定制学习周课表生成器');
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    function render() {
      if (destroyed) return;
      var p = state.params;
      var plan = state.plan || buildLocalFallbackPlan(p);
      state.plan = plan;
      if (state.activeWeekIdx >= plan.weeks.length) state.activeWeekIdx = 0;

      var prog = computeProgress();
      var activeWeek = plan.weeks[state.activeWeekIdx] || plan.weeks[0];
      var wkTotal = 0;
      var wkDone = 0;
      var wkMins = 0;
      for (var d = 0; d < activeWeek.days.length; d++) {
        var dy = activeWeek.days[d];
        wkMins += dy.estMins;
        for (var t = 0; t < dy.tasks.length; t++) {
          wkTotal++;
          if (dy.tasks[t].done) wkDone++;
        }
      }

      var roleHint = (PLAN_ROLES.filter(function (r) { return r.id === p.role; })[0] || PLAN_ROLES[0]).hint;

      var rolePills = PLAN_ROLES.map(function (r) {
        var act = p.role === r.id;
        return '<button type="button" class="sqx-at-pill sqx-at-pill--accent' + (act ? ' is-active' : '') + '" data-at-p-role="' + esc(r.id) + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(r.label) + '</button>';
      }).join('');

      var minPills = PLAN_MINUTES.map(function (m) {
        var act = Number(p.dailyMinutes) === m.id;
        return '<button type="button" class="sqx-at-pill sqx-at-pill--accent' + (act ? ' is-active' : '') + '" data-at-p-mins="' + m.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(m.label) + '</button>';
      }).join('');

      var weekParamPills = PLAN_WEEKS.map(function (w) {
        var act = Number(p.weeks) === w.id;
        return '<button type="button" class="sqx-at-pill sqx-at-pill--accent' + (act ? ' is-active' : '') + '" data-at-p-weeks="' + w.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(w.label) + '</button>';
      }).join('');

      var focusPills = PLAN_FOCUS.map(function (f) {
        var act = p.focus === f.id;
        return '<button type="button" class="sqx-at-pill sqx-at-pill--accent' + (act ? ' is-active' : '') + '" data-at-p-focus="' + esc(f.id) + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + esc(f.label) + '</button>';
      }).join('');

      var weekSelectorHtml = plan.weeks.map(function (wk, idx) {
        var wT = 0;
        var wD = 0;
        for (var di = 0; di < wk.days.length; di++) {
          for (var ti = 0; ti < wk.days[di].tasks.length; ti++) {
            wT++;
            if (wk.days[di].tasks[ti].done) wD++;
          }
        }
        var act = idx === state.activeWeekIdx;
        return (
          '<button type="button" class="sqx-at-pill' + (act ? ' is-active' : '') + '" data-at-select-week="' + idx + '" aria-pressed="' + (act ? 'true' : 'false') + '">' +
            '<span>' + esc(wk.title) + '</span>' +
            '<span class="font-num" style="opacity:0.78;font-size:11px">' + wD + '/' + wT + '</span>' +
          '</button>'
        );
      }).join('');

      var daysHtml = activeWeek.days.map(function (day) {
        var dDone = day.tasks.filter(function (tk) { return tk.done; }).length;
        var allDone = day.tasks.length > 0 && dDone === day.tasks.length;

        var tasksHtml = day.tasks.map(function (tk) {
          var meta = TASK_TYPE_META[tk.type] || TASK_TYPE_META.deep;
          return (
            '<div class="sqx-at-task' + (tk.done ? ' is-done' : '') + '">' +
              '<button type="button" class="sqx-at-check' + (tk.done ? ' is-checked' : '') + '" role="checkbox" aria-checked="' + (tk.done ? 'true' : 'false') + '" aria-label="标记任务完成：' + esc(tk.title) + '" data-at-toggle-task="' + esc(tk.id) + '">' +
                (tk.done ? '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2.2 6.3 4.8 8.9 9.8 3.3"/></svg>' : '') +
              '</button>' +
              '<div class="sqx-at-task-body">' +
                '<div class="sqx-at-task-title">' + renderCleanInline(tk.title) + '</div>' +
                (tk.desc ? '<p class="sqx-at-task-desc">' + renderCleanInline(tk.desc) + '</p>' : '') +
                '<div class="sqx-at-task-foot">' +
                  '<div class="sqx-at-task-chips">' +
                    '<span class="sqx-at-type-chip ' + meta.cls + '">' + esc(tk.typeLabel || meta.label) + '</span>' +
                    '<span class="sqx-at-mins-chip">' + tk.estMins + ' min</span>' +
                  '</div>' +
                  '<button type="button" class="sqx-at-jump-btn" data-at-jump-task="' + esc(tk.id) + '">前往学习 →</button>' +
                '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        return (
          '<article class="sqx-at-day-card' + (allDone ? ' is-day-done' : '') + '">' +
            '<div class="sqx-at-day-head">' +
              '<div class="sqx-at-day-title-wrap">' +
                '<span class="sqx-at-day-badge">' + esc(day.label) + '</span>' +
                '<span class="sqx-at-day-focus">' + esc(day.focusTitle) + '</span>' +
              '</div>' +
              '<span class="sqx-at-day-stat">' + dDone + '/' + day.tasks.length + ' · ' + day.estMins + 'm</span>' +
            '</div>' +
            '<div class="sqx-at-task-list">' + tasksHtml + '</div>' +
          '</article>'
        );
      }).join('');

      rootEl.innerHTML =
        '<header class="sqx-at-head">' +
          '<div class="sqx-at-head-copy">' +
            '<span class="sqx-at-kicker">WEEKLY STUDY PLANNER</span>' +
            '<h2 class="sqx-at-title">五维画像定制学习周课表</h2>' +
            '<p class="sqx-at-subtitle">结合岗位方向、每日专注预算与备战周期，编排可打卡、可直跳算子与面经的逐日训练计划。</p>' +
          '</div>' +
        '</header>' +
        '<div class="sqx-at-card sqx-at-control-card">' +
          '<div class="sqx-at-param-grid">' +
            '<div class="sqx-at-param-group">' +
              '<span class="sqx-at-param-label">目标方向</span>' +
              '<div class="sqx-at-param-pills">' + rolePills + '</div>' +
            '</div>' +
            '<div class="sqx-at-param-group">' +
              '<span class="sqx-at-param-label">每日投入</span>' +
              '<div class="sqx-at-param-pills">' + minPills + '</div>' +
            '</div>' +
            '<div class="sqx-at-param-group">' +
              '<span class="sqx-at-param-label">备战周期</span>' +
              '<div class="sqx-at-param-pills">' + weekParamPills + '</div>' +
            '</div>' +
            '<div class="sqx-at-param-group">' +
              '<span class="sqx-at-param-label">重点强化</span>' +
              '<div class="sqx-at-param-pills">' + focusPills + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-at-control-actions">' +
            '<span class="sqx-at-control-hint">' + esc(roleHint) + '</span>' +
            '<div class="sqx-at-control-btns">' +
              '<button type="button" class="sqx-at-btn sqx-at-btn--primary" data-at-generate-plan="1">生成周课表</button>' +
              '<button type="button" class="sqx-at-btn" data-at-export-md="1">导出 Markdown</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-at-progress-card">' +
          '<div class="sqx-at-progress-top">' +
            '<span class="sqx-at-progress-main">已完成 ' + prog.done + ' / ' + prog.total + ' 项任务 · ' + prog.pct + '%</span>' +
            '<span class="sqx-at-progress-sub">本周 ' + wkDone + '/' + wkTotal + ' 项 · 预计总计 ' + wkMins + ' 分钟</span>' +
          '</div>' +
          '<div class="sqx-at-bar-track" aria-hidden="true">' +
            '<div class="sqx-at-bar-fill' + (prog.pct >= 100 ? ' is-complete' : '') + '" style="width:' + prog.pct + '%"></div>' +
          '</div>' +
          '<div class="sqx-at-week-meta">' +
            '<div class="sqx-at-rail" role="tablist" aria-label="周次切换">' + weekSelectorHtml + '</div>' +
            '<span class="sqx-at-week-theme">' + esc(activeWeek.title) + '主题：' + esc(activeWeek.theme) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-at-day-grid">' + daysHtml + '</div>';
    }

    function onClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn || !rootEl.contains(btn)) return;

      if (btn.dataset.atPRole) {
        state.params.role = btn.dataset.atPRole;
        haptic('tick');
        render();
        return;
      }
      if (btn.dataset.atPMins) {
        state.params.dailyMinutes = parseInt(btn.dataset.atPMins, 10) || 60;
        haptic('tick');
        render();
        return;
      }
      if (btn.dataset.atPWeeks) {
        state.params.weeks = parseInt(btn.dataset.atPWeeks, 10) || 4;
        haptic('tick');
        render();
        return;
      }
      if (btn.dataset.atPFocus) {
        state.params.focus = btn.dataset.atPFocus;
        haptic('tick');
        render();
        return;
      }
      if (btn.dataset.atGeneratePlan) {
        generatePlan(true);
        render();
        return;
      }
      if (btn.dataset.atExportMd) {
        var md = '';
        if (root.SQX_SRS && typeof root.SQX_SRS.exportPlanMarkdown === 'function') {
          try {
            var resMd = root.SQX_SRS.exportPlanMarkdown(state.plan && (state.plan.raw || state.plan));
            if (typeof resMd === 'string' && resMd.trim()) md = resMd;
          } catch (_) {}
        }
        if (!md) {
          md = buildFallbackMarkdown(state.plan, computeProgress());
        }
        copyToClipboard(md).then(function (ok) {
          haptic('commitOk');
          toast.show(ok ? '已复制 Markdown 周课表，可直接粘贴至 Notion / Obsidian' : 'Markdown 导出已完成');
        });
        return;
      }
      if (btn.dataset.atSelectWeek != null) {
        state.activeWeekIdx = parseInt(btn.dataset.atSelectWeek, 10) || 0;
        haptic('tick');
        render();
        return;
      }
      if (btn.dataset.atToggleTask) {
        var tid = btn.dataset.atToggleTask;
        var task = findTaskById(tid);
        if (task) {
          task.done = !task.done;
          if (root.SQX_SRS && typeof root.SQX_SRS.togglePlanTask === 'function') {
            try { root.SQX_SRS.togglePlanTask(tid); } catch (_) {}
          }
          persistPlan();
          haptic(task.done ? 'commitOk' : 'tick');
          dispatchPlanEvent();
          render();
        }
        return;
      }
      if (btn.dataset.atJumpTask) {
        var jTask = findTaskById(btn.dataset.atJumpTask);
        if (jTask) {
          haptic('pluck');
          if (typeof cfg.onJumpTask === 'function') {
            cfg.onJumpTask(jTask);
          } else {
            toast.show('即将跳转：' + jTask.title);
          }
        }
      }
    }

    rootEl.addEventListener('click', onClick);
    render();

    return {
      refresh: function () {
        render();
      },
      destroy: function () {
        destroyed = true;
        rootEl.removeEventListener('click', onClick);
        toast.destroy();
        if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
      }
    };
  }

  /* ============================================================================
     VIEW 3: mountHallOfFame(hostEl, opts)
     七阶三七弦段位体系 · 12 枚成就勋章墙 · 全站排行榜
     ============================================================================ */

  var BADGE_SVG_ICONS = {
    strings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 4.2v15.6M12 3v18M15.5 4.2v15.6"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.2 6.2l2.6 2.6M15.2 15.2l2.6 2.6M17.8 6.2l-2.6 2.6M8.8 15.2l-2.6 2.6"/><circle cx="12" cy="12" r="2.2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16.5H7a2.5 2.5 0 0 0-2.5 2.5V5.5Z"/><path d="M4.5 19.5A2.5 2.5 0 0 1 7 17h12.5"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2.5 4.5 13.5 11.5 13.5 10.5 21.5 19.5 10.5 12.5 10.5 13 2.5"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="8.5 7 3.5 12 8.5 17"/><polyline points="15.5 7 20.5 12 15.5 17"/><line x1="13.8" y1="5" x2="10.2" y2="19"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3.5 21 8.5 12 13.5 3 8.5 12 3.5"/><polyline points="3 13 12 18 21 13"/><polyline points="3 17 12 22 21 17"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4.5h10v5a5 5 0 0 1-10 0v-5Z"/><path d="M7 6.5H4.5a2 2 0 0 0 2 3.5M17 6.5h2.5a2 2 0 0 1-2 3.5"/><path d="M12 14.5v4.5M8.5 19.5h7"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 4.5 19.5 7.5 8.5 18.5 4.5 19.5 5.5 15.5 16.5 4.5Z"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3.5h5M10.5 3.5v5.5L5.2 18a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3l-5.3-9V3.5"/><path d="M7.8 14.5h8.4"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2 19 6.2v5.4c0 4.5-3 7.8-7 9.2-4-1.4-7-4.7-7-9.2V6.2l7-3Z"/><path d="m9.2 12.2 2 2 3.8-4"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c2.2 3 4.8 5.2 4.8 9a4.8 4.8 0 1 1-9.6 0c0-1.7.7-3.4 1.8-4.8.4 1.4 1.3 2.1 2.2 2.2-.3-2.2.2-4.6.8-6.4Z"/></svg>',
    pulse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.4 2.4 2.4 4.8-5.2"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="6" width="12" height="14" rx="2.5"/><path d="M9 4h8a2.5 2.5 0 0 1 2.5 2.5V16"/></svg>',
    prism: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 21 19 3 19"/><line x1="12" y1="3" x2="12" y2="19"/></svg>',
    terminal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7.5 10 2.8 2.2-2.8 2.2M12.5 14.4h4"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polygon points="15.2 8.8 13.4 13.4 8.8 15.2 10.6 10.6"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4h9l4 4v12a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V5.5A1.5 1.5 0 0 1 6 4Z"/><path d="M8.5 12h7M8.5 15.8h5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3.2v3.6M16 3.2v3.6M3.5 10h17M9 14.6l2 2 4-4"/></svg>',
    crown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17.5 6 7.5l4.2 3.8L12 5.5l1.8 5.8L18 7.5l2 10H4Z"/><line x1="5" y1="20" x2="19" y2="20"/></svg>'
  };

  function collectUserHonorSnapshot() {
    var nd = root.SQX_NATIVE_DATA;
    var cloudState = (root.SQX_CLOUD && typeof root.SQX_CLOUD.getState === 'function')
      ? root.SQX_CLOUD.getState()
      : { loggedIn: false, user: null };

    var daily = {};
    var prog = { masteredIds: [], reviewIds: [], streakDays: 0, todayDone: 0, notes: {} };
    var qProg = { correctIds: [], wrongIds: [], streakDays: 0 };
    var roadmapChecked = 0;

    try { if (nd && typeof nd.getDailyGoals === 'function') daily = nd.getDailyGoals() || {}; } catch (_) {}
    try { if (nd && typeof nd.getProgress === 'function') prog = nd.getProgress() || prog; } catch (_) {}
    try { if (nd && typeof nd.getQuizProgress === 'function') qProg = nd.getQuizProgress() || qProg; } catch (_) {}
    try {
      if (nd && typeof nd.getRoadmapProgress === 'function') {
        var rp = nd.getRoadmapProgress();
        roadmapChecked = (rp && Array.isArray(rp.checkedIds)) ? rp.checkedIds.length : Number(rp && rp.checked) || 0;
      }
    } catch (_) {}

    var planDoneCount = 0;
    var savedPlan = readJsonStorage(PLAN_STORAGE_KEY);
    if (savedPlan && Array.isArray(savedPlan.weeks)) {
      for (var w = 0; w < savedPlan.weeks.length; w++) {
        var wk = savedPlan.weeks[w];
        if (!wk || !Array.isArray(wk.days)) continue;
        for (var d = 0; d < wk.days.length; d++) {
          var dy = wk.days[d];
          if (!dy || !Array.isArray(dy.tasks)) continue;
          for (var t = 0; t < dy.tasks.length; t++) {
            if (dy.tasks[t] && dy.tasks[t].done) planDoneCount++;
          }
        }
      }
    }

    var masteredList = Array.isArray(prog.masteredIds) ? prog.masteredIds : [];
    var correctList = Array.isArray(qProg.correctIds) ? qProg.correctIds : [];
    var notesObj = (prog.notes && typeof prog.notes === 'object') ? prog.notes : {};
    var notesCount = Object.keys(notesObj).filter(function (k) { return String(notesObj[k] || '').trim().length > 0; }).length;
    var opsMastered = masteredList.filter(function (id) { return String(id).indexOf('op') === 0 || String(id).indexOf('arena') !== -1; }).length;

    /* Also count solved operators stored by web/native arena if present */
    var arenaSolvedObj = readJsonStorage('sqx_arena_solved') || readJsonStorage('sqx_native_arena_solved_v1');
    if (arenaSolvedObj && typeof arenaSolvedObj === 'object') {
      opsMastered = Math.max(opsMastered, Object.keys(arenaSolvedObj).length);
    }

    var localXp = Number(daily.xp);
    if (!Number.isFinite(localXp) || localXp <= 0) {
      localXp = (correctList.length * 15) + (masteredList.length * 10) + (opsMastered * 40) + (roadmapChecked * 12) + (planDoneCount * 8);
    }
    var srsXp = 0;
    var srsStreak = 0;
    try {
      if (root.SQX_SRS && typeof root.SQX_SRS.getTodayPlan === 'function') {
        var srsPlan = root.SQX_SRS.getTodayPlan();
        if (srsPlan) {
          srsXp = Number(srsPlan.xp) || 0;
          srsStreak = Number(srsPlan.streakDays) || 0;
        }
      }
    } catch (_) {}
    var cloudXp = Number(cloudState && cloudState.user && cloudState.user.xp) || 0;
    var totalXp = Math.max(0, Math.round(Math.max(localXp, srsXp, cloudXp)));

    var streakDays = Math.max(
      Number(daily.streakDays || 0),
      Number(prog.streakDays || 0),
      Number(qProg.streakDays || 0),
      srsStreak,
      Number(cloudState && cloudState.user && cloudState.user.streak) || 0
    );

    var displayName = (cloudState && cloudState.loggedIn && cloudState.user && cloudState.user.display_name)
      ? cloudState.user.display_name
      : '本地研习者';

    return {
      loggedIn: Boolean(cloudState && cloudState.loggedIn),
      name: displayName,
      xp: totalXp,
      streakDays: streakDays,
      masteredCards: masteredList.length,
      correctQuizzes: correctList.length,
      opsMastered: opsMastered,
      roadmapChecked: roadmapChecked,
      notesCount: notesCount,
      planDoneCount: planDoneCount,
      todayDone: Number(prog.todayDone || 0) + Number(daily.quizDone || 0)
    };
  }

  function resolveLadderTiers() {
    var ar = root.SQX_AVATAR_RING;
    var srcTiers = (ar && Array.isArray(ar.TIERS) && ar.TIERS.length === 7) ? ar.TIERS : null;
    return LADDER_LABELS.map(function (item, idx) {
      var st = srcTiers ? srcTiers[idx] : null;
      return {
        level: item.level,
        label: item.label,
        officialName: st ? st.name : item.label,
        minScore: st && Number.isFinite(Number(st.minScore)) ? Number(st.minScore) : item.defaultMin
      };
    });
  }

  function resolveTierLevelFromXp(xp, tiers) {
    if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.levelFromScore === 'function') {
      try { return root.SQX_AVATAR_RING.levelFromScore(xp); } catch (_) {}
    }
    var lv = 1;
    for (var i = 0; i < tiers.length; i++) {
      if (xp >= tiers[i].minScore) lv = tiers[i].level;
    }
    return lv;
  }

  function renderAvatarSafe(opts) {
    if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.renderAvatar === 'function') {
      try { return root.SQX_AVATAR_RING.renderAvatar(opts); } catch (_) {}
    }
    var init = String(opts.initial || opts.name || '研').trim().charAt(0) || '研';
    var sz = opts.size === 'hero' ? 68 : (opts.size === 'sm' ? 30 : 34);
    return (
      '<span class="sqx-ar-avatar" style="width:' + sz + 'px;height:' + sz + 'px;border-radius:50%;background:var(--n-surface-2);border:2px solid var(--n-accent);display:inline-grid;place-items:center;font-weight:700">' +
        esc(init) +
      '</span>'
    );
  }

  function renderTierInlineSafe(level, tiers) {
    if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.renderTierInline === 'function') {
      try { return root.SQX_AVATAR_RING.renderTierInline(level); } catch (_) {}
    }
    var t = tiers[Math.max(0, Math.min(tiers.length - 1, (level || 1) - 1))];
    return '<span class="sqx-ar-tier-inline"><span class="sqx-ar-t-short">' + esc(t ? t.label : '一弦·启蒙') + '</span></span>';
  }

  function buildAchievementsList(snap) {
    var datesMap = readJsonStorage(ACHIEVE_DATE_KEY) || {};
    var dirtyDates = false;

    /* 1. Try window.SQX_SRS.getAchievements() first */
    if (root.SQX_SRS && typeof root.SQX_SRS.getAchievements === 'function') {
      try {
        var raw = root.SQX_SRS.getAchievements();
        var arr = Array.isArray(raw)
          ? raw
          : (raw && (raw.items || raw.badges || raw.achievements));
        if (Array.isArray(arr) && arr.length >= 6) {
          var iconKeys = Object.keys(BADGE_SVG_ICONS);
          var unitByCategory = { '启程': '次', '记忆': '张', '判断': '题', '手撕': '道', '架构': '项', '刷题': '题', '社区': '次', '实验': '个', '图鉴': '厂', '系统': '步', '习惯': '天', '殿堂': 'XP' };
          return arr.slice(0, 12).map(function (b, idx) {
            var target = Math.max(1, Number(b.target || b.goal || b.total || 1));
            var current = Math.max(0, Number(b.current != null ? b.current : (b.unlocked ? target : 0)));
            var unlocked = Boolean(b.unlocked || b.isUnlocked || current >= target);
            var id = String(b.id || ('srs-ach-' + (idx + 1)));
            var uDate = b.unlockedAt || b.date || datesMap[id] || '';
            if (unlocked && !uDate) {
              uDate = todayIso();
              datesMap[id] = uDate;
              dirtyDates = true;
            }
            var inferredUnit = b.unit || unitByCategory[b.category] || '次';
            return {
              id: id,
              title: sanitizeText(b.title || b.name || ('成就 #' + (idx + 1))),
              desc: sanitizeText(b.desc || b.description || ''),
              current: Math.min(target, current),
              target: target,
              unit: sanitizeText(inferredUnit),
              unlocked: unlocked,
              unlockedAt: uDate ? String(uDate).slice(0, 10) : '',
              icon: BADGE_SVG_ICONS[b.icon] ? b.icon : iconKeys[idx % iconKeys.length],
              tone: idx % 4
            };
          });
        }
      } catch (_) {}
    }

    /* 2. Full 12-badge local engine powered by real SQX_NATIVE_DATA stats */
    var firstAction = (snap.correctQuizzes + snap.masteredCards + snap.opsMastered + snap.planDoneCount + snap.todayDone) > 0 ? 1 : 0;
    var defs = [
      { id: 'first-pluck', title: '初拨三弦', desc: '完成首次刷题、闪卡或课表打卡', current: firstAction, target: 1, unit: '次', icon: 'strings', tone: 0 },
      { id: 'streak-3', title: '三日连弦', desc: '保持连续 3 天专注研习不断档', current: snap.streakDays, target: 3, unit: '天', icon: 'flame', tone: 1 },
      { id: 'streak-7', title: '七日不辍', desc: '连续 7 天达成学习打卡节奏', current: snap.streakDays, target: 7, unit: '天', icon: 'pulse', tone: 2 },
      { id: 'quiz-10', title: '百炼初试', desc: '累计答对 10 道架构与原理自测题', current: snap.correctQuizzes, target: 10, unit: '题', icon: 'check', tone: 0 },
      { id: 'quiz-30', title: '全栈通识', desc: '累计答对 30 道系统与微课自测题', current: snap.correctQuizzes, target: 30, unit: '题', icon: 'grid', tone: 3 },
      { id: 'cards-10', title: '闪卡过目', desc: '在知识闪卡中吃透 10 张核心卡片', current: snap.masteredCards, target: 10, unit: '张', icon: 'cards', tone: 2 },
      { id: 'cards-30', title: '记忆宫殿', desc: '累计吃透 30 张架构与面经闪卡', current: snap.masteredCards, target: 30, unit: '张', icon: 'prism', tone: 3 },
      { id: 'ops-5', title: '算子手撕客', desc: '手撕攻克 5 道高频底层算子题', current: snap.opsMastered, target: 5, unit: '题', icon: 'terminal', tone: 0 },
      { id: 'roadmap-8', title: '路线行者', desc: '在能力路线图点亮 8 个核心节点', current: snap.roadmapChecked, target: 8, unit: '节点', icon: 'compass', tone: 2 },
      { id: 'notes-1', title: '研习札记', desc: '写下至少 1 篇模型或算子复盘笔记', current: snap.notesCount, target: 1, unit: '篇', icon: 'note', tone: 1 },
      { id: 'plan-week', title: '周课践行', desc: '完成 7 项定制周课表打卡任务', current: snap.planDoneCount, target: 7, unit: '项', icon: 'calendar', tone: 2 },
      { id: 'xp-1100', title: '五弦架构师', desc: '累计研习经验值突破 1,100 XP', current: snap.xp, target: 1100, unit: 'XP', icon: 'crown', tone: 3 }
    ];

    var out = defs.map(function (d) {
      var cur = Math.max(0, Math.min(d.target, Math.round(Number(d.current) || 0)));
      var unlocked = cur >= d.target;
      var uDate = datesMap[d.id] || '';
      if (unlocked && !uDate) {
        uDate = todayIso();
        datesMap[d.id] = uDate;
        dirtyDates = true;
      }
      return {
        id: d.id,
        title: d.title,
        desc: d.desc,
        current: cur,
        target: d.target,
        unit: d.unit,
        unlocked: unlocked,
        unlockedAt: unlocked ? uDate : '',
        icon: d.icon,
        tone: d.tone
      };
    });

    if (dirtyDates) writeJsonStorage(ACHIEVE_DATE_KEY, datesMap);
    return out;
  }

  function buildOfflineLeaderboardRows(snap, tiers) {
    var rows = OFFLINE_BENCHMARK_BOARD.map(function (b) {
      return {
        nickname: b.nickname,
        subLabel: b.roleLabel + ' · 示例基准',
        ops: b.ops,
        cards: b.cards,
        xp: b.xp,
        tier: resolveTierLevelFromXp(b.xp, tiers),
        isMe: false
      };
    });

    var meRow = {
      nickname: snap.name,
      subLabel: (snap.loggedIn ? '当前账号 · 离线缓存' : '本地研习进度') + ' · 连续 ' + snap.streakDays + ' 天',
      ops: snap.opsMastered,
      cards: snap.masteredCards,
      xp: snap.xp,
      tier: resolveTierLevelFromXp(snap.xp, tiers),
      isMe: true
    };

    var combined = rows.concat([meRow]).sort(function (a, b) {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return (b.isMe ? 1 : 0) - (a.isMe ? 1 : 0);
    });

    var meRank = 1;
    for (var i = 0; i < combined.length; i++) {
      combined[i].rank = i + 1;
      if (combined[i].isMe) meRank = i + 1;
    }

    var top15 = combined.slice(0, 15);
    var meInTop = top15.some(function (r) { return r.isMe; });
    if (!meInTop) {
      top15.push(Object.assign({}, meRow, { rank: meRank }));
    }
    return top15;
  }

  function mountHallOfFame(hostEl, opts) {
    if (!hostEl) return { destroy: function () {}, refresh: function () {} };
    var cfg = opts || {};
    var toast = createToastManager();
    var destroyed = false;
    var unsubCloud = null;

    var state = {
      badgeFilter: 'all', // 'all' | 'unlocked' | 'locked'
      lbStatus: 'loading', // 'loading' | 'live' | 'offline'
      lbRows: [],
      lbTotalLearners: 0,
      lbSelfRow: null
    };

    var rootEl = document.createElement('section');
    rootEl.className = 'sqx-at-root sqx-at-hof';
    rootEl.setAttribute('aria-label', '七阶三七弦段位体系、成就勋章墙与全站排行榜');
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    var TONE_STYLES = [
      '--at-emblem-ink:var(--n-accent);--at-emblem-soft:var(--n-accent-soft)',
      '--at-emblem-ink:var(--n-amber);--at-emblem-soft:var(--n-amber-soft)',
      '--at-emblem-ink:var(--n-green);--at-emblem-soft:var(--n-green-soft)',
      '--at-emblem-ink:var(--n-viz-purple);--at-emblem-soft:var(--n-viz-purple-soft)'
    ];

    function fetchBoardData() {
      var snap = collectUserHonorSnapshot();
      var tiers = resolveLadderTiers();

      if (!root.SQX_CLOUD || typeof root.SQX_CLOUD.fetchLeaderboard !== 'function') {
        state.lbStatus = 'offline';
        state.lbRows = buildOfflineLeaderboardRows(snap, tiers);
        state.lbSelfRow = null;
        render();
        return;
      }

      state.lbStatus = 'loading';
      render();

      Promise.resolve()
        .then(function () { return root.SQX_CLOUD.fetchLeaderboard(20); })
        .then(function (data) {
          if (destroyed) return;
          var items = data && Array.isArray(data.items) ? data.items : null;
          if (!items || !items.length) {
            state.lbStatus = 'offline';
            state.lbRows = buildOfflineLeaderboardRows(collectUserHonorSnapshot(), tiers);
            state.lbSelfRow = null;
            render();
            return;
          }

          var mapped = items.slice(0, 20).map(function (it, idx) {
            var xpVal = Math.round(Number(it.score != null ? it.score : (it.prep_score != null ? it.prep_score : (it.composite_score || it.xp || 0))) || 0);
            var tierLv = Number(it.tier_level) || resolveTierLevelFromXp(xpVal, tiers);
            var tInfo = tiers[Math.max(0, Math.min(6, tierLv - 1))];
            var opsCnt = Number(it.arena_solved || it.ops_mastered || 0);
            var ivCnt = Number(it.interview_mastered || it.cards_mastered || 0);
            return {
              rank: Number(it.rank) || (idx + 1),
              nickname: sanitizeText(it.nickname || it.display_name || ('研习者 #' + (idx + 1))),
              subLabel: (tInfo ? tInfo.label : '一弦·启蒙') + (it.is_member ? ' · 会员' : ''),
              ops: opsCnt,
              cards: ivCnt,
              xp: xpVal,
              tier: tierLv,
              isMe: Boolean(it.is_me)
            };
          });

          var meIncluded = mapped.some(function (r) { return r.isMe; });
          var selfRow = null;
          if (!meIncluded && data.me) {
            var sr = data.self_rank || {};
            var meXp = Math.round(Number(sr.score != null ? sr.score : (data.me.prep_score != null ? data.me.prep_score : (data.me.composite_score || snap.xp))) || 0);
            var meTier = Number(sr.tier_level || data.me.tier_level) || resolveTierLevelFromXp(meXp, tiers);
            selfRow = {
              rank: Number(sr.rank || data.me.composite_rank) || '—',
              nickname: sanitizeText(data.me.nickname || snap.name),
              subLabel: '我的当前排位',
              ops: Number(data.me.arena_solved || snap.opsMastered),
              cards: Number(data.me.interview_mastered || snap.masteredCards),
              xp: meXp,
              tier: meTier,
              isMe: true
            };
          }

          state.lbStatus = 'live';
          state.lbRows = mapped;
          state.lbSelfRow = selfRow;
          state.lbTotalLearners = Number(data.summary && data.summary.total_learners) || mapped.length;
          render();
        })
        .catch(function () {
          if (destroyed) return;
          state.lbStatus = 'offline';
          state.lbRows = buildOfflineLeaderboardRows(collectUserHonorSnapshot(), tiers);
          state.lbSelfRow = null;
          render();
        });
    }

    function renderLeaderboardRow(row, surface) {
      var rNum = Number(row.rank);
      var rCls = rNum === 1 ? ' r-1' : (rNum === 2 ? ' r-2' : (rNum === 3 ? ' r-3' : ''));
      var avatar = renderAvatarSafe({
        tier: row.tier,
        size: 'sm',
        name: row.nickname,
        surface: surface
      });
      var masteryText = row.ops + ' 算子 · ' + row.cards + ' 闪卡/面经';

      return (
        '<div class="sqx-at-lb-row' + (row.isMe ? ' is-me' : '') + '">' +
          '<div><span class="sqx-at-lb-rank' + rCls + '">#' + esc(row.rank) + '</span></div>' +
          '<div class="sqx-at-lb-user">' +
            avatar +
            '<div class="sqx-at-lb-user-meta">' +
              '<div class="sqx-at-lb-name-line">' +
                '<span class="sqx-at-lb-name">' + esc(row.nickname) + '</span>' +
                (row.isMe ? '<span class="sqx-at-lb-me-tag">我</span>' : '') +
              '</div>' +
              '<span class="sqx-at-lb-sub">' + esc(row.subLabel) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-at-lb-mastery">' + esc(masteryText) + '</div>' +
          '<div class="sqx-at-lb-xp">' + formatNumber(row.xp) + '<span class="sqx-at-lb-xp-unit">XP</span></div>' +
        '</div>'
      );
    }

    function render() {
      if (destroyed) return;
      var dark = isDarkTheme();
      var surface = dark ? 'dark' : 'light';
      var snap = collectUserHonorSnapshot();
      var tiers = resolveLadderTiers();
      var curLevel = resolveTierLevelFromXp(snap.xp, tiers);
      var curTier = tiers[curLevel - 1] || tiers[0];
      var nextTier = tiers[curLevel] || null;

      var tierPct = 100;
      var nextHint = '已登顶七弦·大音希声满阶';
      if (nextTier) {
        var span = Math.max(1, nextTier.minScore - curTier.minScore);
        tierPct = Math.max(4, Math.min(100, Math.round(((snap.xp - curTier.minScore) / span) * 100)));
        nextHint = '距 ' + nextTier.label + ' 还差 ' + formatNumber(Math.max(0, nextTier.minScore - snap.xp)) + ' XP';
      }

      var railFillPct = Math.round(((curLevel - 1) / 6) * 100);
      var heroAvatarHtml = renderAvatarSafe({
        name: snap.name,
        score: snap.xp,
        tier: curLevel,
        size: 'hero',
        surface: surface
      });
      var tierInlineHtml = renderTierInlineSafe(curLevel, tiers);

      var ladderHtml = tiers.map(function (t) {
        var unlocked = t.level <= curLevel;
        var isCur = t.level === curLevel;
        var cls = isCur ? ' is-current' : (unlocked ? ' is-unlocked' : ' is-locked');
        var stepAvatar = renderAvatarSafe({
          tier: t.level,
          size: 'sm',
          initial: String(t.level),
          surface: surface
        });
        var silkStringsHtml = renderSilkStringsGraphic(t.level, unlocked || isCur);
        return (
          '<div class="sqx-at-tier-step' + cls + '" data-tier-lv="' + t.level + '">' +
            '<div class="sqx-at-tier-ring-slot">' + stepAvatar + '</div>' +
            silkStringsHtml +
            '<span class="sqx-at-tier-name">' + esc(t.label) + '</span>' +
            '<span class="sqx-at-tier-xp">' + formatNumber(t.minScore) + ' XP</span>' +
            '<span class="sqx-at-tier-tag">' + (isCur ? '当前' : (unlocked ? '已达成' : '未达成')) + '</span>' +
          '</div>'
        );
      }).join('');

      /* Middle: 12 Achievements */
      var allBadges = buildAchievementsList(snap);
      var unlockedCount = allBadges.filter(function (b) { return b.unlocked; }).length;
      var visibleBadges = allBadges.filter(function (b) {
        if (state.badgeFilter === 'unlocked') return b.unlocked;
        if (state.badgeFilter === 'locked') return !b.unlocked;
        return true;
      });

      var METAL_TONES = ['is-gold', 'is-bronze', 'is-jade', 'is-silver'];
      var badgesHtml = visibleBadges.length
        ? '<div class="sqx-at-badge-grid">' + visibleBadges.map(function (b) {
            var pct = Math.min(100, Math.round((b.current / Math.max(1, b.target)) * 100));
            var toneStyle = TONE_STYLES[b.tone % TONE_STYLES.length];
            var metalCls = METAL_TONES[b.tone % METAL_TONES.length];
            var iconSvg = BADGE_SVG_ICONS[b.icon] || BADGE_SVG_ICONS.strings;
            return (
              '<article class="sqx-at-badge-card ' + metalCls + (b.unlocked ? ' is-unlocked' : ' is-locked') + '" style="' + toneStyle + '">' +
                '<div class="sqx-at-badge-top">' +
                  '<div class="sqx-at-badge-emblem ' + metalCls + '" aria-hidden="true">' +
                    '<span class="sqx-at-badge-emblem-ring"></span>' +
                    iconSvg +
                  '</div>' +
                  '<span class="sqx-at-badge-status">' + (b.unlocked ? '已铸印' : (b.current + '/' + b.target + ' ' + b.unit)) + '</span>' +
                '</div>' +
                '<div class="sqx-at-badge-name">' + esc(b.title) + '</div>' +
                '<p class="sqx-at-badge-desc">' + esc(b.desc) + '</p>' +
                '<div class="sqx-at-badge-foot">' +
                  (b.unlocked
                    ? '<span class="sqx-at-badge-date">达成于 ' + esc(b.unlockedAt || todayIso()) + '</span>'
                    : '<div class="sqx-at-badge-prog-row"><span>进度</span><span>' + b.current + ' / ' + b.target + ' ' + esc(b.unit) + '</span></div>' +
                      '<div class="sqx-at-badge-bar" aria-hidden="true"><div class="sqx-at-badge-bar-fill" style="width:' + pct + '%"></div></div>') +
                '</div>' +
              '</article>'
            );
          }).join('') + '</div>'
        : '<div class="sqx-at-empty"><span>当前筛选条件下暂无对应成就勋章。</span></div>';

      /* Bottom: Leaderboard */
      var lbBannerHtml = '';
      var lbBodyHtml = '';
      if (state.lbStatus === 'loading') {
        lbBannerHtml =
          '<div class="sqx-at-lb-banner">' +
            '<span class="sqx-at-lb-banner-left">正在连接三七弦云端同步全站实时排行榜…</span>' +
          '</div>';
        lbBodyHtml =
          '<div class="sqx-at-lb-loading">' +
            '<div class="sqx-at-skeleton"></div><div class="sqx-at-skeleton"></div><div class="sqx-at-skeleton"></div>' +
          '</div>';
      } else {
        if (state.lbStatus === 'live') {
          lbBannerHtml =
            '<div class="sqx-at-lb-banner is-live">' +
              '<span class="sqx-at-lb-banner-left">全站实时排位已同步 · 共 ' + formatNumber(state.lbTotalLearners) + ' 位研习者</span>' +
              '<button type="button" class="sqx-at-btn sqx-at-btn--sm" data-at-reload-lb="1">刷新榜单</button>' +
            '</div>';
        } else {
          lbBannerHtml =
            '<div class="sqx-at-lb-banner is-offline">' +
              '<span class="sqx-at-lb-banner-left">离线示例基准榜 · 登录后同步全站实时排名</span>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                (typeof cfg.onRequestLogin === 'function' ? '<button type="button" class="sqx-at-btn sqx-at-btn--sm sqx-at-btn--primary" data-at-login="1">登录同步</button>' : '') +
                '<button type="button" class="sqx-at-btn sqx-at-btn--sm" data-at-reload-lb="1">重试连接</button>' +
              '</div>' +
            '</div>';
        }

        var rowsToRender = state.lbRows.slice();
        if (state.lbSelfRow) rowsToRender.push(state.lbSelfRow);

        lbBodyHtml =
          '<div class="sqx-at-lb-list">' +
            '<div class="sqx-at-lb-header">' +
              '<span>排名</span><span>研习者与段位</span><span class="sqx-at-lb-col-mastery">攻克算子 / 闪卡</span><span>经验值</span>' +
            '</div>' +
            rowsToRender.map(function (r) { return renderLeaderboardRow(r, surface); }).join('') +
          '</div>';
      }

      rootEl.innerHTML =
        '<header class="sqx-at-head">' +
          '<div class="sqx-at-head-copy">' +
            '<span class="sqx-at-kicker">HALL OF FAME · SEVEN STRINGS</span>' +
            '<h2 class="sqx-at-title">七阶三七弦段位 · 成就勋章与全站榜</h2>' +
            '<p class="sqx-at-subtitle">追踪七阶丝弦晋升阶梯、12 枚真实学习行为成就勋章与全站研习者排位。</p>' +
          '</div>' +
        '</header>' +

        /* 1. Personal Honor + 7-Tier Ladder */
        '<div class="sqx-at-card sqx-at-honor-card">' +
          '<div class="sqx-at-honor-hero">' +
            '<div class="sqx-at-honor-ident">' +
              heroAvatarHtml +
              '<div class="sqx-at-honor-copy">' +
                '<div class="sqx-at-honor-name-row">' +
                  '<h3 class="sqx-at-honor-name">' + esc(snap.name) + '</h3>' +
                  tierInlineHtml +
                '</div>' +
                '<div class="sqx-at-honor-xp-row">' +
                  '<span>累计 <strong>' + formatNumber(snap.xp) + ' XP</strong></span>' +
                  '<span>·</span>' +
                  '<span>' + esc(nextHint) + '</span>' +
                '</div>' +
                '<div class="sqx-at-bar-track" style="margin-top:4px" aria-hidden="true">' +
                  '<div class="sqx-at-bar-fill' + (curLevel >= 7 ? ' is-complete' : '') + '" style="width:' + tierPct + '%"></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-at-honor-metrics">' +
              '<div class="sqx-at-metric-pill"><span class="sqx-at-metric-val">' + snap.opsMastered + '</span><span class="sqx-at-metric-lbl">攻克算子</span></div>' +
              '<div class="sqx-at-metric-pill"><span class="sqx-at-metric-val">' + snap.masteredCards + '</span><span class="sqx-at-metric-lbl">吃透闪卡</span></div>' +
              '<div class="sqx-at-metric-pill"><span class="sqx-at-metric-val">' + snap.streakDays + ' 天</span><span class="sqx-at-metric-lbl">连续打卡</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-at-ladder-wrap" aria-label="七阶三七弦晋升阶梯">' +
            '<div class="sqx-at-ladder">' +
              '<div class="sqx-at-ladder-rail" aria-hidden="true"><div class="sqx-at-ladder-rail-fill" style="width:' + railFillPct + '%"></div></div>' +
              ladderHtml +
            '</div>' +
          '</div>' +
        '</div>' +

        /* 2. 12 Achievements Squircle Wall */
        '<div class="sqx-at-sec-head">' +
          '<div class="sqx-at-sec-title-wrap">' +
            '<h3 class="sqx-at-sec-title">12 枚研习成就勋章墙</h3>' +
            '<p class="sqx-at-sec-sub">已达成 ' + unlockedCount + ' / ' + allBadges.length + ' 枚 · 随刷题、手撕与学习记录更新</p>' +
          '</div>' +
          '<div class="sqx-at-seg" role="tablist" aria-label="成就筛选">' +
            '<button type="button" class="sqx-at-seg-btn' + (state.badgeFilter === 'all' ? ' is-active' : '') + '" data-at-badge-filter="all">全部 (' + allBadges.length + ')</button>' +
            '<button type="button" class="sqx-at-seg-btn' + (state.badgeFilter === 'unlocked' ? ' is-active' : '') + '" data-at-badge-filter="unlocked">已解锁 (' + unlockedCount + ')</button>' +
            '<button type="button" class="sqx-at-seg-btn' + (state.badgeFilter === 'locked' ? ' is-active' : '') + '" data-at-badge-filter="locked">待冲击 (' + (allBadges.length - unlockedCount) + ')</button>' +
          '</div>' +
        '</div>' +
        badgesHtml +

        /* 3. Leaderboard */
        '<div class="sqx-at-card sqx-at-lb-card">' +
          '<div class="sqx-at-sec-head">' +
            '<div class="sqx-at-sec-title-wrap">' +
              '<h3 class="sqx-at-sec-title">全站研习排行榜</h3>' +
              '<p class="sqx-at-sec-sub">按手撕攻克、面经闪卡吃透与有效研习经验实时排位</p>' +
            '</div>' +
          '</div>' +
          lbBannerHtml +
          lbBodyHtml +
        '</div>';
    }

    function onClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!btn || !rootEl.contains(btn)) return;

      if (btn.dataset.atBadgeFilter) {
        state.badgeFilter = btn.dataset.atBadgeFilter;
        haptic('tick');
        render();
        return;
      }
      if (btn.dataset.atReloadLb) {
        haptic('tick');
        fetchBoardData();
        return;
      }
      if (btn.dataset.atLogin && typeof cfg.onRequestLogin === 'function') {
        haptic('pluck');
        cfg.onRequestLogin();
      }
    }

    function onExternalUpdate() {
      if (destroyed) return;
      if (state.lbStatus === 'offline') {
        state.lbRows = buildOfflineLeaderboardRows(collectUserHonorSnapshot(), resolveLadderTiers());
      }
      render();
    }

    rootEl.addEventListener('click', onClick);
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('sqx-native-progress', onExternalUpdate);
      root.addEventListener('sqx-native-theme', onExternalUpdate);
      root.addEventListener('sqx-native-plan-change', onExternalUpdate);
      root.addEventListener('sqx-srs-update', onExternalUpdate);
    }
    if (root.SQX_CLOUD && typeof root.SQX_CLOUD.subscribe === 'function') {
      try {
        unsubCloud = root.SQX_CLOUD.subscribe(function () {
          if (!destroyed) onExternalUpdate();
        });
      } catch (_) {}
    }

    render();
    fetchBoardData();

    return {
      refresh: function () {
        render();
        fetchBoardData();
      },
      destroy: function () {
        destroyed = true;
        rootEl.removeEventListener('click', onClick);
        if (typeof root.removeEventListener === 'function') {
          root.removeEventListener('sqx-native-progress', onExternalUpdate);
          root.removeEventListener('sqx-native-theme', onExternalUpdate);
          root.removeEventListener('sqx-native-plan-change', onExternalUpdate);
          root.removeEventListener('sqx-srs-update', onExternalUpdate);
        }
        if (typeof unsubCloud === 'function') {
          try { unsubCloud(); } catch (_) {}
          unsubCloud = null;
        }
        toast.destroy();
        if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
      }
    };
  }

  /* ==================== Export Frozen Contract ==================== */

  root.SQX_ATLAS_TIMELINE = {
    mountTimeline: mountTimeline,
    mountPlanner: mountPlanner,
    mountHallOfFame: mountHallOfFame
  };
})(typeof window !== 'undefined' ? window : globalThis);
