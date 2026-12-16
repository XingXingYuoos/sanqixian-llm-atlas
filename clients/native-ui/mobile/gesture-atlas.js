/* ============================================================================
   三七弦 · 移动端 Tab 3「卡片」(零碎时间 322 张 LLM 全库知识卡片物理叠卡栈)
   文件：native-ui/mobile/gesture-atlas.js
   契约出口：window.SQX_MOBILE_ATLAS = { mount(hostEl, opts) }
   返回句柄：{ destroy(), refresh(), openCard(cardId), openModel(key) }
   数据依赖：window.SQX_NATIVE_DATA / window.SQX_DESK_QUEUE / window.SQX_MATH / window.SQX_HAPTICS
   ============================================================================ */
(function (root) {
  'use strict';

  var DESK_FALLBACK_KEY = 'sqx_native_desk_queue_v1';
  var PROGRESS_FALLBACK_KEY = 'sqx_native_progress_v1';
  var SWIPE_THRESHOLD = 88;
  var SWIPE_FLICK_VEL = 0.45;
  var SWIPE_FLICK_MIN_DX = 34;
  var SWIPE_ROTATE_FACTOR = 0.038;

  var CATEGORIES = [
    { id: 'all',       label: '全部' },
    { id: 'model',     label: '模型速记' },
    { id: 'interview', label: '面经 30 秒' },
    { id: 'concept',   label: '核心术语' },
    { id: 'paper',     label: '奠基论文' },
    { id: 'tech',      label: '技术演进' },
    { id: 'operator',  label: '算子要点' },
    { id: 'formula',   label: '公式直觉' }
  ];

  var CATEGORY_META = {
    model:     { label: '模型速记',   short: '模型', hex: '#3961DF' },
    interview: { label: '面经 30 秒', short: '面经', hex: '#0E84A2' },
    concept:   { label: '核心术语',   short: '术语', hex: '#139271' },
    paper:     { label: '奠基论文',   short: '论文', hex: '#D4881A' },
    tech:      { label: '技术演进',   short: '演进', hex: '#D1453D' },
    operator:  { label: '算子要点',   short: '算子', hex: '#7048D6' },
    formula:   { label: '公式直觉',   short: '公式', hex: '#2B303A' }
  };

  var GLOSSARY_CAT_HEX = {
    '架构与注意力': '#3961DF',
    '训练与微调':   '#7048D6',
    '对齐与推理':   '#D4881A',
    '部署与显存':   '#139271',
    '智能体与检索': '#0E84A2',
    '评测与基准':   '#D1453D'
  };

  /* 浅色 -> 黑曜石暗场感知等亮映射，避免深色公司/分类圆点融入暗底 */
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
    '#334155': '#94a3b8',
    '#424245': '#a1a4b0',
    '#1d1d1f': '#e5e7eb'
  };

  var SUB_CHARS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ',
    's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ'
  };

  var SUP_CHARS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'T': 'ᵀ', 'V': 'ⱽ', 'i': 'ⁱ', 'n': 'ⁿ', '*': '∗'
  };

  var CATALOG_SVG =
    '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M2.5 4h11M2.5 8h11M2.5 12h7.5"/>' +
    '</svg>';

  var SEARCH_SVG =
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="7.2" cy="7.2" r="4.6"/>' +
      '<path d="m10.8 10.8 3 3"/>' +
    '</svg>';

  var CROSS_SVG =
    '<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
      '<path d="m3 3 6 6M9 3 3 9"/>' +
    '</svg>';

  /* 极端离线的最小内置 4 卡兜底，保证独立挂载永不空白 */
  var EMERGENCY_CARDS = [
    {
      id: 'model:deepseek-v3',
      category: 'model',
      badge: '模型速记 · DeepSeek',
      companyHex: '#3961DF',
      title: 'DeepSeek-V3',
      subtitle: 'DeepSeek · 2024-12',
      metric: '671B / 37B · MLA · 128K',
      front: '671B 总参、单 token 仅激活 37B 的细粒度稀疏 MoE 旗舰，以 MLA 低秩压缩与无辅助损失负载均衡把推理成本打至新低。',
      back: '结合 FP8 混合精度训练、多词元预测（MTP）与 DualPipe 通信隐藏，在 2.788M H800 GPU 小时内完成 14.8T tokens 预训练。',
      bullets: [
        'MLA 将单 token KV 缓存压缩至标准 MHA 的约 1/14',
        '256 路由专家 Top-8 + 1 共享专家，动态偏置替代辅助均衡损失'
      ],
      formula: 'c_{KV} = W_{DKV} · h  ;  Bytes_{MLA} = L × (d_c + d_{rope}) × b',
      linkedModelKey: 'deepseek-v3'
    },
    {
      id: 'formula:fallback-kv',
      category: 'formula',
      badge: '公式直觉 · 显存算账',
      companyHex: '#2B303A',
      title: '标准 GQA / MHA 单 Token KV 缓存字节数',
      subtitle: 'EQ. 02',
      metric: '',
      front: '决定长上下文与高并发显存上限的基础算账公式。',
      back: '总 KV 显存等于单 token 字节数乘以上下文长度 S 与并发批大小 B，GQA 通过缩减 KV 头数成倍压低显存。',
      bullets: [
        'L：采用标准注意力的 Transformer 层数',
        'n_kv × d_head：每层 KV 头数乘单头维度（GQA 显著小于 MHA）',
        'b_dtype：每元素字节数（BF16 为 2 字节，FP8 为 1 字节）'
      ],
      formula: 'Bytes_{KV} / token = 2 × L × n_{kv} × d_{head} × b_{dtype}'
    },
    {
      id: 'interview:fallback-softmax',
      category: 'interview',
      badge: '面经 30 秒 · 核心架构',
      companyHex: '#0E84A2',
      title: 'Safe Softmax 数值溢出边界与交叉熵联合梯度',
      subtitle: 'DeepSeek · 字节 Seed',
      metric: '',
      front: '半精度训练时 logits 刚过十几就出现 NaN，如何用等价变换同时堵住上溢与全下溢？',
      back: '对整行先减去最大值 m = max(x)，把最大指数锁死在 exp(0) = 1，彻底消除分子上溢与 0/0 全下溢，并与交叉熵化简出 p_i − y_i 梯度。',
      bullets: [
        'FP16 上溢阈值约 ln(65504) ≈ 11.09，平移后分母恒在 [1, V]',
        '结合 LogSumExp 融合计算，避免先求 p 再取 log(0) 产生 −inf',
        '反向联合梯度化简为预测概率减独热标签 (p − y)'
      ],
      formula: 'p_i = exp(x_i − m) / Σ_{j=1}^V exp(x_j − m),   ∂L / ∂x_i = p_i − y_i'
    },
    {
      id: 'operator:fallback-sdpa',
      category: 'operator',
      badge: '算子要点 · #01',
      companyHex: '#7048D6',
      title: '带因果掩码与数值稳定 Softmax 的缩放点积注意力',
      subtitle: 'Scaled Dot-Product Attention',
      metric: '',
      front: '实现标准多头因果自注意力前向计算，确保分数缩放、上三角掩码与数值稳定归约。',
      back: '标准实现需显式物化 O(S²) 注意力矩阵；生产内核（FlashAttention）通过分块与 Online Softmax 将计算留在片上 SRAM。',
      bullets: [
        '点积后先除以 √d_k 再叠加因果上三角 −∞ 掩码',
        'Softmax 沿最后一个序列维度减去行最大值防半精度溢出',
        'Decode 增量步长 S_q = 1 时无需掩码屏蔽已缓存历史 KV'
      ],
      formula: 'Attention(Q, K, V) = softmax(Q K^T / √d_k + M) · V',
      linkedOperatorSlug: 'sdpa-causal'
    }
  ];

  /* ==================== 1. 基础工具与安全触觉 ==================== */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function haptic(method, fallbackMethod) {
    try {
      var h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h[method] === 'function') h[method]();
      else if (fallbackMethod && typeof h[fallbackMethod] === 'function') h[fallbackMethod]();
    } catch (_) {}
  }

  function resolveDarkHex(lightHex) {
    var key = String(lightHex || '').trim().toLowerCase();
    return DARK_HEX_MAP[key] || lightHex || '#7ca0ff';
  }

  function resolveCompanyHex(companies, fallbackHex) {
    if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getCompanyHex === 'function') {
      if (Array.isArray(companies)) {
        for (var i = 0; i < companies.length; i++) {
          var h = root.SQX_NATIVE_DATA.getCompanyHex(companies[i]);
          if (h && h.toLowerCase() !== '#424245') return h;
        }
      } else if (typeof companies === 'string' && companies.trim()) {
        var single = root.SQX_NATIVE_DATA.getCompanyHex(companies);
        if (single && single.toLowerCase() !== '#424245') return single;
      }
    }
    return fallbackHex || '#0E84A2';
  }

  /* ==================== 2. 零裸 TeX 公式与正文排版引擎 ==================== */
  function mapUnicodeScript(str, table) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (table[ch]) out += table[ch];
      else if (ch === ',' || ch === ' ') out += ch;
      else return null;
    }
    return out;
  }

  function normalizeLatexCommon(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    s = s
      .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
      .replace(/\$([^$\n]+?)\$/g, '$1');

    for (var pass = 0; pass < 4 && /\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|frac|sqrt)\{/.test(s); pass++) {
      s = s
        .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb)\{([^{}]*)\}/g, '$1')
        .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
        .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    }

    s = s
      .replace(/\\times\b/g, '×')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\odot\b/g, '⊙')
      .replace(/\\otimes\b/g, '⊗')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\equiv\b/g, '≡')
      .replace(/\\sim\b/g, '∼')
      .replace(/\\propto\b/g, '∝')
      .replace(/\\ll\b/g, '≪')
      .replace(/\\gg\b/g, '≫')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\pm\b/g, '±')
      .replace(/\\mp\b/g, '∓')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\nabla\b/g, '∇')
      .replace(/\\partial\b/g, '∂')
      .replace(/\\in\b/g, '∈')
      .replace(/\\notin\b/g, '∉')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\(?:ldots|cdots|dots)\b/g, '…')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\eta\b/g, 'η')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\kappa\b/g, 'κ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\Lambda\b/g, 'Λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\rho\b/g, 'ρ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\Sigma\b/g, 'Σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\Phi\b/g, 'Φ')
      .replace(/\\psi\b/g, 'ψ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\Omega\b/g, 'Ω')
      .replace(/\\ell\b/g, 'ℓ')
      .replace(/\\(?:log|exp|max|min|arg|softmax)\b/g, function (m) { return m.slice(1); })
      .replace(/\\left|\\right/g, '')
      .replace(/\\(?:quad|qquad|,|;|!)/g, ' ');

    return s;
  }

  /* 清洗并标准化公式串，再交由 SQX_MATH.renderInline 与花括号兜底剥离，确保 0 裸 TeX */
  function prepareFormulaForMath(raw) {
    var s = normalizeLatexCommon(raw);
    if (!s) return '';

    s = s.replace(/\^\(([^()]+(?:\([^()]*\)[^()]*)*)\)/g, function (_m, inner) {
      return inner.length <= 2 && /^[A-Za-z0-9]$/.test(inner)
        ? '^{(' + inner + ')}'
        : '^{' + inner + '}';
    });

    s = s.replace(
      /\b(Bytes|TPOT|TTFT|BW|KV|L|D|W|E|c|d|n|b|r|p|q|k|v|h|x|y|s|m|l|AI|Score|Mem|Comm|IO|Cost)_([A-Za-z0-9]{2,16})\b/g,
      function (full, base, sub) {
        if (/^(seq|max|min|num|gpu|use|tie|rms|torch|model|batch|vocab|hidden|local|routed|experts)$/i.test(base)) {
          return full;
        }
        return base + '_{' + sub + '}';
      }
    );
    s = s.replace(/(π|θ|σ|α|β)_(ref|old|new|θ)\b/g, '$1_{$2}');
    return s;
  }

  function stripStrayScriptBraces(html) {
    var out = String(html || '');
    for (var pass = 0; pass < 4 && /[_^]\{/.test(out); pass++) {
      out = out
        .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
        .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    }
    out = out
      .replace(/_([A-Za-z0-9α-ωθ])(?![A-Za-z0-9_])/g, function (m, ch, offset, full) {
        var before = offset > 0 ? full.charAt(offset - 1) : '';
        if (/[A-Za-z0-9α-ωΑ-Ωπθσ]/.test(before)) {
          return '<sub class="sqx-msub">' + ch + '</sub>';
        }
        return m;
      })
      .replace(/\^([0-9T⊤\*])/g, '<sup class="sqx-msup">$1</sup>');
    return out;
  }

  function renderFormulaHtml(raw) {
    var prepared = prepareFormulaForMath(raw);
    if (!prepared) return '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        var rendered = root.SQX_MATH.renderInline(prepared);
        if (rendered) {
          var safe = String(rendered);
          for (var p = 0; p < 3 && /[_^]\{/.test(safe); p++) {
            safe = safe
              .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
              .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
          }
          return safe;
        }
      } catch (_) {}
    }
    return stripStrayScriptBraces(esc(prepared));
  }

  /* 正文纯文本去裸 TeX 清洗 */
  function cleanPlainText(raw) {
    var s = normalizeLatexCommon(raw);
    if (!s) return '';

    for (var pass = 0; pass < 3 && /[_^]\{/.test(s); pass++) {
      s = s.replace(/\^\{([^{}]+)\}/g, function (_m, inner) {
        var trimmed = inner.trim();
        var mapped = trimmed.length <= 6 ? mapUnicodeScript(trimmed, SUP_CHARS) : null;
        return mapped || ('^' + trimmed);
      });
      s = s.replace(/_\{([^{}]+)\}/g, function (_m, inner) {
        var trimmed = inner.trim();
        var mapped = trimmed.length <= 6 ? mapUnicodeScript(trimmed, SUB_CHARS) : null;
        return mapped || ('_' + trimmed);
      });
    }
    s = s.replace(/\^\(([^()]+)\)/g, function (_m, inner) {
      var mapped = inner.length <= 6 ? mapUnicodeScript(inner.trim(), SUP_CHARS) : null;
      return mapped || ('^' + inner.trim());
    });
    s = s.replace(/\^([0-9TV*])/g, function (_m, ch) {
      return SUP_CHARS[ch] || ('^' + ch);
    });
    return s.replace(/\s+/g, ' ').trim();
  }

  /* 正文行内排印：将数学变量下标/上标转成克制 HTML <sub>/<sup>，严格保护蛇形代码标识符 */
  function renderProseHtml(raw) {
    var safe = esc(cleanPlainText(raw));
    if (!safe) return '';

    safe = safe.replace(/(ℝ|W|K|Q|V)\^([A-Za-z][A-Za-z0-9_]{0,5})\b/g, function (_m, base, sup) {
      var cleanSup = sup.replace(/_([a-z]{1,4})$/, '<sub class="sqx-cd-sub">$1</sub>');
      return base + '<sup class="sqx-cd-sup">' + cleanSup + '</sup>';
    });

    safe = safe.replace(
      /(^|[^A-Za-z0-9_])([A-Za-zπθσ])_(kv|KV|head|rope|nope|in|out|opt|ref|dtype|max|min|total|q|k|v|c|h|i|j|t|w|l|m|n|G|0|1|2|θ)(?![A-Za-z0-9_])/g,
      '$1$2<sub class="sqx-cd-sub">$3</sub>'
    );
    return safe;
  }

  /* 在句界适度收束过长文本，保持移动端卡片呼吸感 */
  function trimConcise(raw, maxChars) {
    var s = cleanPlainText(raw);
    if (!s || s.length <= maxChars) return s;
    var parts = s.match(/[^。！？!?]+[。！？!?]?/g) || [s];
    var acc = '';
    for (var i = 0; i < parts.length; i++) {
      var next = (acc + parts[i]).trim();
      if (next.length <= maxChars + 14) acc = next;
      else break;
    }
    if (acc && acc.length >= Math.floor(maxChars * 0.45)) return acc;
    var cut = s.slice(0, maxChars);
    var lastPunc = Math.max(cut.lastIndexOf('；'), cut.lastIndexOf('，'), cut.lastIndexOf('。'), cut.lastIndexOf(','));
    if (lastPunc >= Math.floor(maxChars * 0.58)) cut = cut.slice(0, lastPunc);
    return cut.replace(/[；;，,：:\s]+$/, '').trim() + '…';
  }

  /* ==================== 3. 322 张全库知识卡片加载与优雅降级 ==================== */
  var _fallbackCache = null;

  function normalizeCard(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    var cat = String(raw.category || 'concept').trim().toLowerCase();
    if (!CATEGORY_META[cat]) cat = 'concept';
    var meta = CATEGORY_META[cat];
    var id = String(raw.id || (cat + ':' + (idx + 1))).trim();
    var title = cleanPlainText(raw.title || '');
    if (!title) return null;

    var rawBullets = Array.isArray(raw.bullets) ? raw.bullets : [];
    var bullets = [];
    for (var i = 0; i < rawBullets.length && bullets.length < 4; i++) {
      var b = cleanPlainText(rawBullets[i]);
      if (b) bullets.push(b);
    }

    var rawFront = cleanPlainText(raw.front || '');
    var rawBack = cleanPlainText(raw.back || '');
    var frontSameAsBack = Boolean(rawFront && rawBack && rawFront === rawBack);
    /* 保持卡片正面 1-2 句轻盈扫读 */
    var conciseFront = (!frontSameAsBack && rawFront.length > 155)
      ? trimConcise(rawFront, 134)
      : rawFront;

    return {
      id: id,
      category: cat,
      badge: cleanPlainText(raw.badge || meta.label),
      companyHex: String(raw.companyHex || meta.hex).trim() || meta.hex,
      title: title,
      subtitle: cleanPlainText(raw.subtitle || ''),
      metric: cleanPlainText(raw.metric || ''),
      front: conciseFront,
      back: rawBack,
      frontSameAsBack: frontSameAsBack,
      bullets: bullets,
      formula: String(raw.formula || '').trim(),
      linkedModelKey: raw.linkedModelKey ? String(raw.linkedModelKey).trim() : '',
      linkedOperatorSlug: raw.linkedOperatorSlug ? String(raw.linkedOperatorSlug).trim() : ''
    };
  }

  function buildFallbackBuckets() {
    if (_fallbackCache) return _fallbackCache;

    var ld = root.SQX_LEARNING_DATA || null;
    var ivd = root.SQX_INTERVIEWS_DATA || null;
    var ad = root.SQX_ARENA_DATA || null;
    var sd = root.SQX_DATA || null;

    var models = [];
    var interviews = [];
    var concepts = [];
    var papers = [];
    var techs = [];
    var operators = [];
    var formulas = [];

    /* 1. 模型速记（154 模型） */
    var rawModels = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModels === 'function') {
        rawModels = root.SQX_NATIVE_DATA.getModels() || [];
      } else if (root.SQX_KB && Array.isArray(root.SQX_KB.MODELS)) {
        rawModels = root.SQX_KB.MODELS;
      }
    } catch (_) {}

    for (var mi = 0; mi < rawModels.length; mi++) {
      var m = rawModels[mi];
      if (!m || !m.name) continue;
      var mKey = String(m.key || ('m-' + (mi + 1)));
      var mMetricParts = [];
      if (m.total) {
        mMetricParts.push(m.active && m.active !== m.total ? (m.total + ' / ' + m.active) : m.total);
      }
      if (m.attention) mMetricParts.push(String(m.attention).split(/[（(·,，]/)[0].trim());
      if (m.contextLabel || m.context) mMetricParts.push(String(m.contextLabel || m.context));
      var mBullets = [];
      if (m.decoderZh || m.decoder) mBullets.push('主干形态：' + (m.decoderZh || m.decoder));
      if (m.kv && m.kv !== '未公开') mBullets.push('单 token KV：' + m.kv);
      if (Array.isArray(m.concepts) && m.concepts.length) mBullets.push('核心技术：' + m.concepts.slice(0, 4).join(' · '));

      models.push(normalizeCard({
        id: 'model:' + mKey,
        category: 'model',
        badge: '模型速记 · ' + (m.company || 'LLM'),
        companyHex: m.companyHex || resolveCompanyHex(m.company, '#3961DF'),
        title: m.name,
        subtitle: [m.company, m.date].filter(Boolean).join(' · '),
        metric: mMetricParts.filter(Boolean).join(' · '),
        front: m.summary || m.detail || (m.company + ' 代表架构型号。'),
        back: m.detail || m.summary || '',
        bullets: mBullets,
        formula: '',
        linkedModelKey: mKey
      }, mi));
    }

    /* 2. 面经 30 秒（44） */
    if (ivd && Array.isArray(ivd.QUESTIONS)) {
      var domMap = Object.create(null);
      if (Array.isArray(ivd.DOMAINS)) {
        for (var d = 0; d < ivd.DOMAINS.length; d++) {
          if (ivd.DOMAINS[d] && ivd.DOMAINS[d].id) domMap[ivd.DOMAINS[d].id] = ivd.DOMAINS[d];
        }
      }
      for (var q = 0; q < ivd.QUESTIONS.length; q++) {
        var iv = ivd.QUESTIONS[q];
        if (!iv || !iv.title) continue;
        var dom = domMap[iv.domain] || { short: '核心面试', accent: '#0E84A2' };
        var cos = Array.isArray(iv.companies) ? iv.companies.slice(0, 2) : [];
        interviews.push(normalizeCard({
          id: 'interview:' + (iv.id || ('iv-' + (q + 1))),
          category: 'interview',
          badge: '面经 30 秒 · ' + (dom.short || '高频面试'),
          companyHex: resolveCompanyHex(iv.companies, dom.accent || '#0E84A2'),
          title: iv.title,
          subtitle: cos.join(' · '),
          metric: '',
          front: trimConcise(iv.blindPrompt || iv.title, 118),
          back: trimConcise(iv.coreAnswer || '', 160),
          bullets: Array.isArray(iv.rubricPoints) ? iv.rubricPoints.slice(0, 3) : [],
          formula: iv.formula || ''
        }, q));
      }
    }

    /* 3. 核心术语（32） */
    if (ld && Array.isArray(ld.GLOSSARY)) {
      for (var g = 0; g < ld.GLOSSARY.length; g++) {
        var gl = ld.GLOSSARY[g];
        if (!gl || !gl.term) continue;
        var gCat = String(gl.cat || '基础原理').trim();
        var gHex = GLOSSARY_CAT_HEX[gCat] || '#139271';
        concepts.push(normalizeCard({
          id: 'concept:' + (g + 1),
          category: 'concept',
          badge: '核心术语 · ' + gCat,
          companyHex: gHex,
          title: gl.term,
          subtitle: gl.en || '',
          metric: '',
          front: gl.def || '',
          back: gl.intuition || '',
          bullets: [],
          formula: ''
        }, g));
      }
    }

    /* 4. 奠基论文（32） */
    if (ld && Array.isArray(ld.PAPERS)) {
      for (var p = 0; p < ld.PAPERS.length; p++) {
        var pp = ld.PAPERS[p];
        if (!pp || !pp.title) continue;
        var pBullets = [];
        if (pp.prereq) pBullets.push('前置基础：' + pp.prereq);
        if (pp.siteLabel) pBullets.push('站内关联：' + pp.siteLabel);
        papers.push(normalizeCard({
          id: 'paper:' + (pp.id || ('p-' + (p + 1))),
          category: 'paper',
          badge: '奠基论文 · ' + (pp.track || '必读文献'),
          companyHex: resolveCompanyHex(pp.org, '#D4881A'),
          title: pp.title,
          subtitle: [pp.org, pp.year].filter(Boolean).join(' · '),
          metric: [pp.year ? String(pp.year) : '', pp.level || ''].filter(Boolean).join(' · '),
          front: pp.tldr || '',
          back: pp.whyNow || '',
          bullets: pBullets,
          formula: ''
        }, p));
      }
    }

    /* 5. 技术演进（32） */
    if (sd && Array.isArray(sd.TECH_NODES)) {
      for (var tn = 0; tn < sd.TECH_NODES.length; tn++) {
        var node = sd.TECH_NODES[tn];
        if (!node || !node.title) continue;
        var ym = node.year ? (node.month ? (node.year + '-' + String(node.month).padStart(2, '0')) : String(node.year)) : '';
        var nBullets = [];
        if (node.source) nBullets.push('文献来源：' + node.source);
        if (Array.isArray(node.modelIds) && node.modelIds.length) {
          nBullets.push('代表模型：' + node.modelIds.slice(0, 4).join(' · '));
        }
        techs.push(normalizeCard({
          id: 'tech:' + (node.id || ('t-' + (tn + 1))),
          category: 'tech',
          badge: '技术演进 · ' + (ym || '里程碑'),
          companyHex: '#D1453D',
          title: node.title,
          subtitle: node.fullName || '',
          metric: ym,
          front: node.summary || '',
          back: node.impact || node.detail || node.summary || '',
          bullets: nBullets,
          formula: ''
        }, tn));
      }
    }

    /* 6. 算子要点（18） */
    if (ad && Array.isArray(ad.PROBLEMS)) {
      for (var o = 0; o < ad.PROBLEMS.length; o++) {
        var op = ad.PROBLEMS[o];
        if (!op || !op.title) continue;
        var noStr = String(op.no || (o + 1));
        if (noStr.length < 2) noStr = '0' + noStr;
        var opBack = op.complexityNote
          || (Array.isArray(op.kernelDiffs) && op.kernelDiffs[0] && op.kernelDiffs[0].production)
          || (Array.isArray(op.hints) && op.hints[0])
          || '';
        var opFormula = (Array.isArray(op.formulas) && op.formulas[0]) ? op.formulas[0] : '';
        operators.push(normalizeCard({
          id: 'operator:' + (op.slug || ('op-' + (o + 1))),
          category: 'operator',
          badge: '算子要点 · #' + noStr,
          companyHex: resolveCompanyHex(op.companies, '#7048D6'),
          title: op.title,
          subtitle: op.subtitle || op.slug || '',
          metric: '',
          front: trimConcise(op.problemDesc || '', 116),
          back: trimConcise(opBack, 155),
          bullets: Array.isArray(op.hints) ? op.hints.slice(0, 3) : [],
          formula: opFormula,
          linkedOperatorSlug: op.slug || ''
        }, o));
      }
    }

    /* 7. 公式直觉（10） */
    if (ld && Array.isArray(ld.FORMULAS)) {
      for (var f = 0; f < ld.FORMULAS.length; f++) {
        var fm = ld.FORMULAS[f];
        if (!fm || !fm.title) continue;
        var varNames = [];
        var varBullets = [];
        if (Array.isArray(fm.vars)) {
          for (var vi = 0; vi < fm.vars.length; vi++) {
            var pair = fm.vars[vi];
            if (Array.isArray(pair) && pair.length >= 2) {
              varNames.push(cleanPlainText(pair[0]));
              if (varBullets.length < 3) {
                varBullets.push(cleanPlainText(pair[0]) + '：' + cleanPlainText(pair[1]));
              }
            }
          }
        }
        var leadFront = varNames.length
          ? ('核心量：' + varNames.join(' · ') + '。观察公式结构，再展开核对工程直觉。')
          : '观察公式结构与量纲关系，轻触展开工程直觉。';

        formulas.push(normalizeCard({
          id: 'formula:' + (fm.id || ('eq-' + (f + 1))),
          category: 'formula',
          badge: '公式直觉 · ' + (fm.cat || '核心公式'),
          companyHex: '#2B303A',
          title: fm.title,
          subtitle: fm.no || '',
          metric: '',
          front: leadFront,
          back: fm.intuition || '',
          bullets: varBullets,
          formula: fm.expr || ''
        }, f));
      }
    }

    models = models.filter(Boolean);
    interviews = interviews.filter(Boolean);
    concepts = concepts.filter(Boolean);
    papers = papers.filter(Boolean);
    techs = techs.filter(Boolean);
    operators = operators.filter(Boolean);
    formulas = formulas.filter(Boolean);

    if (!models.length && !interviews.length && !concepts.length && !papers.length && !techs.length && !operators.length && !formulas.length) {
      for (var e = 0; e < EMERGENCY_CARDS.length; e++) {
        var ec = normalizeCard(EMERGENCY_CARDS[e], e);
        if (!ec) continue;
        if (ec.category === 'model') models.push(ec);
        else if (ec.category === 'formula') formulas.push(ec);
        else if (ec.category === 'interview') interviews.push(ec);
        else operators.push(ec);
      }
    }

    var all = [];
    var groups = [models, interviews, concepts, papers, techs, operators, formulas];
    var maxLen = 0;
    for (var gi = 0; gi < groups.length; gi++) {
      if (groups[gi].length > maxLen) maxLen = groups[gi].length;
    }
    for (var r = 0; r < maxLen; r++) {
      for (var gj = 0; gj < groups.length; gj++) {
        if (r < groups[gj].length) all.push(groups[gj][r]);
      }
    }

    _fallbackCache = {
      all: all,
      model: models,
      interview: interviews,
      concept: concepts,
      paper: papers,
      tech: techs,
      operator: operators,
      formula: formulas
    };
    return _fallbackCache;
  }

  function hasNativeExpandedCards() {
    var api = root.SQX_NATIVE_DATA;
    if (!api || typeof api.getStudyCards !== 'function') return false;
    if (typeof api.getStudyCardCounts === 'function') return true;
    try {
      var probe = api.getStudyCards('model');
      if (Array.isArray(probe) && probe.length > 0 && probe[0] && probe[0].category === 'model') {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function fetchStudyCards(topic) {
    var key = String(topic || 'all').toLowerCase();
    if (key !== 'all' && !CATEGORY_META[key]) {
      key = 'all';
    }

    try {
      var api = root.SQX_NATIVE_DATA;
      if (api && typeof api.getStudyCards === 'function' && hasNativeExpandedCards()) {
        var raw = api.getStudyCards(key);
        if (Array.isArray(raw)) {
          var normalized = [];
          for (var i = 0; i < raw.length; i++) {
            var item = normalizeCard(raw[i], i);
            if (item) normalized.push(item);
          }
          if (normalized.length > 0 || key !== 'all') return normalized;
        }
      }
    } catch (_) {}

    var buckets = buildFallbackBuckets();
    return (buckets[key] || buckets.all || []).slice();
  }

  function getStudyCardCountsSafe() {
    var out = { all: 0, model: 0, interview: 0, concept: 0, paper: 0, tech: 0, operator: 0, formula: 0 };
    try {
      var api = root.SQX_NATIVE_DATA;
      if (api && typeof api.getStudyCardCounts === 'function') {
        var c = api.getStudyCardCounts();
        if (c && typeof c === 'object') {
          for (var i = 0; i < CATEGORIES.length; i++) {
            var k = CATEGORIES[i].id;
            if (Number.isFinite(Number(c[k]))) {
              out[k] = Math.max(0, Math.floor(Number(c[k])));
            }
          }
          if (out.all > 0) return out;
        }
      }
    } catch (_) {}

    var all = fetchStudyCards('all');
    out.all = all.length;
    for (var j = 0; j < all.length; j++) {
      var cat = all[j].category;
      if (Object.prototype.hasOwnProperty.call(out, cat)) {
        out[cat] += 1;
      }
    }
    return out;
  }

  /* ==================== 4. 进度与电脑深挖队列安全读写 ==================== */
  function readProgressSafe() {
    try {
      var api = root.SQX_NATIVE_DATA;
      if (api && typeof api.getProgress === 'function') {
        var p = api.getProgress();
        return {
          masteredIds: Array.isArray(p && p.masteredIds) ? p.masteredIds.slice() : [],
          reviewIds: Array.isArray(p && p.reviewIds) ? p.reviewIds.slice() : []
        };
      }
    } catch (_) {}

    try {
      if (root.localStorage) {
        var raw = root.localStorage.getItem(PROGRESS_FALLBACK_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          return {
            masteredIds: Array.isArray(parsed && parsed.masteredIds) ? parsed.masteredIds.map(String) : [],
            reviewIds: Array.isArray(parsed && parsed.reviewIds) ? parsed.reviewIds.map(String) : []
          };
        }
      }
    } catch (_) {}
    return { masteredIds: [], reviewIds: [] };
  }

  function markCardSafe(cardId, status) {
    var id = String(cardId || '').trim();
    if (!id) return readProgressSafe();
    try {
      var api = root.SQX_NATIVE_DATA;
      if (api && typeof api.markCard === 'function') {
        api.markCard(id, status);
        return readProgressSafe();
      }
    } catch (_) {}

    var p = readProgressSafe();
    p.masteredIds = p.masteredIds.filter(function (x) { return x !== id; });
    p.reviewIds = p.reviewIds.filter(function (x) { return x !== id; });
    if (status === 'mastered') p.masteredIds.push(id);
    else if (status === 'review') p.reviewIds.push(id);
    try {
      if (root.localStorage) {
        root.localStorage.setItem(PROGRESS_FALLBACK_KEY, JSON.stringify(p));
      }
    } catch (_) {}
    return p;
  }

  function readFallbackDeskList() {
    try {
      if (root.localStorage) {
        var raw = root.localStorage.getItem(DESK_FALLBACK_KEY);
        var arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      }
    } catch (_) {}
    return [];
  }

  function isCardBookmarked(cardId) {
    var id = String(cardId || '').trim();
    if (!id) return false;
    try {
      var dq = root.SQX_DESK_QUEUE;
      if (dq && typeof dq.has === 'function') {
        return Boolean(dq.has(id));
      }
    } catch (_) {}
    var list = readFallbackDeskList();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && (list[i].id === id || list[i].cardId === id)) return true;
    }
    return false;
  }

  function toggleCardBookmark(card, onDeskQueueChange) {
    if (!card || !card.id) return false;
    var catMeta = CATEGORY_META[card.category] || CATEGORY_META.concept;
    var payload = {
      id: card.id,
      kind: 'card',
      title: card.title,
      meta: card.badge || catMeta.label,
      cardId: card.id,
      modelKey: card.linkedModelKey || ''
    };

    var saved = false;
    var usedApi = false;
    try {
      var dq = root.SQX_DESK_QUEUE;
      if (dq && typeof dq.toggle === 'function') {
        usedApi = true;
        var ret = dq.toggle(payload);
        saved = typeof dq.has === 'function' ? Boolean(dq.has(card.id)) : Boolean(ret);
      }
    } catch (_) {
      usedApi = false;
    }

    if (!usedApi) {
      var list = readFallbackDeskList();
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i] && (list[i].id === card.id || list[i].cardId === card.id)) {
          idx = i;
          break;
        }
      }
      if (idx !== -1) {
        list.splice(idx, 1);
        saved = false;
      } else {
        list.unshift(payload);
        saved = true;
      }
      try {
        if (root.localStorage) {
          root.localStorage.setItem(DESK_FALLBACK_KEY, JSON.stringify(list));
        }
      } catch (_) {}
    }

    if (typeof onDeskQueueChange === 'function') {
      try { onDeskQueueChange(); } catch (_) {}
    }
    return saved;
  }

  /* ==================== 5. 主挂载入口 ==================== */
  function mount(hostEl, options) {
    if (!hostEl) {
      return {
        destroy: function () {},
        refresh: function () {},
        openCard: function () { return false; },
        openModel: function () { return false; }
      };
    }

    if (typeof hostEl._sqxMobileCardsDestroy === 'function') {
      try { hostEl._sqxMobileCardsDestroy(); } catch (_) {}
    }
    if (typeof hostEl._sqxPocketAtlasDestroy === 'function') {
      try { hostEl._sqxPocketAtlasDestroy(); } catch (_) {}
    }

    var opts = options || {};
    var onProgressChange = typeof opts.onProgressChange === 'function' ? opts.onProgressChange : null;
    var onDeskQueueChange = typeof opts.onDeskQueueChange === 'function' ? opts.onDeskQueueChange : null;

    var initialCounts = getStudyCardCountsSafe();

    var state = {
      topic: 'all',
      counts: initialCounts,
      cards: fetchStudyCards('all'),
      indexByTopic: {
        all: 0, model: 0, interview: 0, concept: 0,
        paper: 0, tech: 0, operator: 0, formula: 0
      },
      index: 0,
      expanded: false,
      progress: readProgressSafe(),
      drawerOpen: false,
      drawerFilter: 'all', // 'all' | 'unseen' | 'review' | 'mastered'
      drawerQuery: '',
      destroyed: false,
      animating: false
    };

    var toastTimer = null;
    var swapTimer = null;
    var enterTimer = null;
    var clickGuardTimer = null;
    var searchDebounceTimer = null;
    var drag = null;
    var lastPointerTapTs = 0;
    var suppressNextClick = false;

    var pillsHtml = '';
    for (var c = 0; c < CATEGORIES.length; c++) {
      var cat = CATEGORIES[c];
      var isOn = cat.id === state.topic;
      var cnt = initialCounts[cat.id] || 0;
      pillsHtml +=
        '<button type="button" class="sqx-m2-cd-pill' + (isOn ? ' is-active' : '') + '" ' +
          'role="tab" aria-selected="' + (isOn ? 'true' : 'false') + '" ' +
          'data-cd-topic="' + esc(cat.id) + '">' +
          '<span class="sqx-m2-cd-pill-lbl">' + esc(cat.label) + '</span>' +
          '<span class="sqx-m2-cd-pill-cnt font-num" data-cd-cnt="' + esc(cat.id) + '">' + cnt + '</span>' +
        '</button>';
    }

    hostEl.innerHTML =
      '<div class="sqx-m2-cd-root">' +
        '<header class="sqx-m2-cd-strip" role="tablist" aria-label="知识卡片分类">' +
          pillsHtml +
        '</header>' +
        '<div class="sqx-m2-cd-scroll">' +
          '<div class="sqx-m2-cd-toolbar">' +
            '<div class="sqx-m2-cd-progress font-num" aria-live="polite">' +
              '<span class="sqx-m2-cd-counter" data-cd-counter></span>' +
              '<span class="sqx-m2-cd-sep" aria-hidden="true">·</span>' +
              '<span class="sqx-m2-cd-mastered" data-cd-mastered></span>' +
            '</div>' +
            '<div class="sqx-m2-cd-toolbar-r">' +
              '<button type="button" class="sqx-m2-cd-tool-btn" data-cd-action="shuffle" aria-label="随机换一张">' +
                '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<path d="M11.8 2.6 14 4.8 11.8 7"/>' +
                  '<path d="M2 11.2h2.2c1.2 0 2-.5 2.7-1.6l2.2-3.2c.7-1.1 1.5-1.6 2.7-1.6H14"/>' +
                  '<path d="M11.8 9 14 11.2l-2.2 2.2"/>' +
                  '<path d="M2 4.8h2.2c.8 0 1.4.2 1.9.7"/>' +
                  '<path d="M9.6 10.3c.6.6 1.3.9 2.2.9H14"/>' +
                '</svg>' +
                '<span>随机</span>' +
              '</button>' +
              '<button type="button" class="sqx-m2-cd-tool-btn" data-cd-action="open-catalog" aria-haspopup="dialog" aria-expanded="false">' +
                CATALOG_SVG +
                '<span>目录</span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<div class="sqx-m2-cd-stage" data-cd-stage></div>' +

          '<div class="sqx-m2-cd-actions" role="group" aria-label="卡片掌握操作">' +
            '<button type="button" class="sqx-m2-cd-btn sqx-m2-cd-btn-review" data-cd-action="review">待复习</button>' +
            '<button type="button" class="sqx-m2-cd-btn sqx-m2-cd-btn-prev" data-cd-action="prev" aria-label="上一张">' +
              '<span class="sqx-m2-cd-prev-arrow" aria-hidden="true">←</span>' +
              '<span>上一张</span>' +
            '</button>' +
            '<button type="button" class="sqx-m2-cd-btn sqx-m2-cd-btn-ok" data-cd-action="mastered">已记住 ✓</button>' +
          '</div>' +

          '<section class="sqx-m2-cd-peek" data-cd-peek aria-label="接下来卡片"></section>' +
        '</div>' +

        /* Apple 风格卡片目录抽屉（322 张全库一触直达） */
        '<div class="sqx-m2-cd-drawer" data-cd-drawer aria-hidden="true">' +
          '<div class="sqx-m2-cd-backdrop" data-cd-action="close-catalog"></div>' +
          '<section class="sqx-m2-cd-sheet" role="dialog" aria-modal="true" aria-label="卡片目录">' +
            '<div class="sqx-m2-cd-grabber" aria-hidden="true"></div>' +
            '<header class="sqx-m2-cd-sheet-head">' +
              '<div class="sqx-m2-cd-sheet-title-wrap">' +
                '<h3 class="sqx-m2-cd-sheet-title">卡片目录</h3>' +
                '<span class="sqx-m2-cd-sheet-sub font-num" data-cd-drawer-sub></span>' +
              '</div>' +
              '<button type="button" class="sqx-m2-cd-sheet-done" data-cd-action="close-catalog">完成</button>' +
            '</header>' +
            '<div class="sqx-m2-cd-sheet-ctrl">' +
              '<div class="sqx-m2-cd-search-wrap">' +
                SEARCH_SVG +
                '<input type="search" class="sqx-m2-cd-search" data-cd-search placeholder="搜模型、论文、术语、算子或公式…" autocomplete="off" spellcheck="false" />' +
                '<button type="button" class="sqx-m2-cd-search-clear" data-cd-action="clear-search" aria-label="清空搜索" hidden>' +
                  CROSS_SVG +
                '</button>' +
              '</div>' +
              '<div class="sqx-m2-cd-filters" role="tablist" aria-label="掌握状态筛选" data-cd-filters></div>' +
            '</div>' +
            '<div class="sqx-m2-cd-list" data-cd-list></div>' +
          '</section>' +
        '</div>' +

        '<div class="sqx-m2-cd-toast" role="status" aria-live="polite" data-cd-toast></div>' +
      '</div>';

    var rootEl = hostEl.querySelector('.sqx-m2-cd-root');
    var stripEl = rootEl.querySelector('.sqx-m2-cd-strip');
    var scrollEl = rootEl.querySelector('.sqx-m2-cd-scroll');
    var counterEl = rootEl.querySelector('[data-cd-counter]');
    var masteredEl = rootEl.querySelector('[data-cd-mastered]');
    var catalogBtn = rootEl.querySelector('[data-cd-action="open-catalog"]');
    var stageEl = rootEl.querySelector('[data-cd-stage]');
    var reviewBtn = rootEl.querySelector('[data-cd-action="review"]');
    var prevBtn = rootEl.querySelector('[data-cd-action="prev"]');
    var okBtn = rootEl.querySelector('[data-cd-action="mastered"]');
    var peekEl = rootEl.querySelector('[data-cd-peek]');
    var drawerEl = rootEl.querySelector('[data-cd-drawer]');
    var drawerSubEl = rootEl.querySelector('[data-cd-drawer-sub]');
    var searchInputEl = rootEl.querySelector('[data-cd-search]');
    var searchClearEl = rootEl.querySelector('[data-cd-action="clear-search"]');
    var filtersEl = rootEl.querySelector('[data-cd-filters]');
    var listEl = rootEl.querySelector('[data-cd-list]');
    var toastEl = rootEl.querySelector('[data-cd-toast]');

    function showToast(msg) {
      if (state.destroyed || !toastEl || !msg) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        if (toastEl) toastEl.classList.remove('is-visible');
      }, 1750);
    }

    function armClickGuard() {
      suppressNextClick = true;
      if (clickGuardTimer) clearTimeout(clickGuardTimer);
      clickGuardTimer = setTimeout(function () {
        suppressNextClick = false;
        clickGuardTimer = null;
      }, 320);
    }

    function getCurrentCard() {
      if (!state.cards.length) return null;
      if (state.index < 0) state.index = 0;
      if (state.index >= state.cards.length) state.index = state.cards.length - 1;
      return state.cards[state.index] || null;
    }

    function countMasteredInDeck() {
      var mSet = Object.create(null);
      var list = state.progress.masteredIds || [];
      for (var i = 0; i < list.length; i++) mSet[list[i]] = true;
      var count = 0;
      for (var j = 0; j < state.cards.length; j++) {
        if (mSet[state.cards[j].id]) count += 1;
      }
      return count;
    }

    function getCardGradeStatus(cardId) {
      if (!cardId) return '';
      if (state.progress.masteredIds.indexOf(cardId) !== -1) return 'mastered';
      if (state.progress.reviewIds.indexOf(cardId) !== -1) return 'review';
      return '';
    }

    function renderBookmarkSvg(saved) {
      if (saved) {
        return (
          '<svg viewBox="0 0 20 20" width="17" height="17" fill="currentColor" aria-hidden="true">' +
            '<path d="M5.2 2.8A1.8 1.8 0 0 1 7 1h6a1.8 1.8 0 0 1 1.8 1.8v14.7a.7.7 0 0 1-1.12.56L10 15.22l-3.68 2.84a.7.7 0 0 1-1.12-.56V2.8Z"/>' +
          '</svg>'
        );
      }
      return (
        '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<path d="M5.4 3.2A1.6 1.6 0 0 1 7 1.6h6a1.6 1.6 0 0 1 1.6 1.6v14.1L10 14.1l-4.6 3.2V3.2Z"/>' +
        '</svg>'
      );
    }

    function syncCategoryCounts() {
      state.counts = getStudyCardCountsSafe();
      for (var i = 0; i < CATEGORIES.length; i++) {
        var cid = CATEGORIES[i].id;
        var el = stripEl.querySelector('[data-cd-cnt="' + cid + '"]');
        if (el) el.textContent = String(state.counts[cid] || 0);
      }
    }

    function renderToolbar() {
      var total = state.cards.length;
      if (counterEl) {
        counterEl.textContent = total > 0
          ? ('第 ' + (state.index + 1) + ' / ' + total + ' 张')
          : '第 0 / 0 张';
      }
      if (masteredEl) {
        masteredEl.textContent = '已记住 ' + countMasteredInDeck();
      }
      if (prevBtn) {
        prevBtn.disabled = state.index <= 0 || total <= 1;
      }
      if (reviewBtn) {
        reviewBtn.disabled = total === 0;
      }
      if (okBtn) {
        okBtn.disabled = total === 0;
      }

      var cur = getCurrentCard();
      var grade = cur ? getCardGradeStatus(cur.id) : '';
      if (reviewBtn) reviewBtn.classList.toggle('is-marked', grade === 'review');
      if (okBtn) okBtn.classList.toggle('is-marked', grade === 'mastered');
    }

    function renderTopicPills() {
      var pills = stripEl.querySelectorAll('.sqx-m2-cd-pill');
      for (var i = 0; i < pills.length; i++) {
        var on = pills[i].getAttribute('data-cd-topic') === state.topic;
        pills[i].classList.toggle('is-active', on);
        pills[i].setAttribute('aria-selected', on ? 'true' : 'false');
      }
    }

    function buildBackOrCueHtml(card, expanded) {
      var isFormulaCard = card.category === 'formula';
      var hasFormula = Boolean(card.formula);
      var showFrontFormula = isFormulaCard && hasFormula;
      var showBackFormula = !isFormulaCard && hasFormula;
      var showFrontProse = Boolean(card.front) && !(
        showFrontFormula && (card.frontSameAsBack || card.front === cleanPlainText(card.formula))
      );
      var showBackProse = Boolean(card.back) && (!showFrontProse || !card.frontSameAsBack);

      if (!expanded) {
        return (
          '<div class="sqx-m2-cd-cue-wrap" data-cd-fold-slot>' +
            '<span class="sqx-m2-cd-reveal-cue" aria-hidden="true">轻触展开直觉与要点 ↓</span>' +
            '<span class="sqx-m2-cd-swipe-hint" aria-hidden="true">← 左滑待复习 · 右滑已记住 →</span>' +
          '</div>'
        );
      }

      var bulletsHtml = '';
      if (Array.isArray(card.bullets) && card.bullets.length > 0) {
        var liHtml = '';
        for (var i = 0; i < card.bullets.length && i < 4; i++) {
          liHtml += '<li>' + renderProseHtml(card.bullets[i]) + '</li>';
        }
        bulletsHtml = '<ul class="sqx-m2-cd-bullets">' + liHtml + '</ul>';
      }

      return (
        '<div class="sqx-m2-cd-back" data-cd-fold-slot>' +
          '<div class="sqx-m2-cd-back-head">' +
            '<span class="sqx-m2-cd-back-kicker">直觉与关键点</span>' +
            '<span class="sqx-m2-cd-back-fold" aria-hidden="true">收起 ↑</span>' +
          '</div>' +
          (showBackProse ? '<p class="sqx-m2-cd-back-text">' + renderProseHtml(card.back) + '</p>' : '') +
          bulletsHtml +
          (showBackFormula
            ? '<div class="sqx-m2-cd-formula" data-cd-formula>' + renderFormulaHtml(card.formula) + '</div>'
            : '') +
        '</div>'
      );
    }

    function buildStackPeekCardHtml(card, layerNum) {
      if (!card) return '';
      var lightHex = card.companyHex || (CATEGORY_META[card.category] && CATEGORY_META[card.category].hex) || '#3961DF';
      var darkHex = resolveDarkHex(lightHex);
      var cls = 'sqx-m2-cd-stack-bg sqx-m2-cd-stack-bg-' + layerNum;
      var attr = layerNum === 1 ? 'data-cd-bg1' : 'data-cd-bg2';
      return (
        '<div class="' + cls + '" ' + attr + ' aria-hidden="true">' +
          '<div class="sqx-m2-cd-stack-inner">' +
            '<div class="sqx-m2-cd-stack-badge-wrap">' +
              '<i class="sqx-m2-cd-dot" style="--dot-light:' + esc(lightHex) + ';--dot-dark:' + esc(darkHex) + '"></i>' +
              '<span class="sqx-m2-cd-badge">' + esc(card.badge) + '</span>' +
            '</div>' +
            '<div class="sqx-m2-cd-stack-title">' + renderProseHtml(card.title) + '</div>' +
            (card.subtitle ? '<div class="sqx-m2-cd-stack-sub">' + esc(card.subtitle) + '</div>' : '') +
            (card.metric ? '<div class="sqx-m2-cd-stack-metric font-num">' + renderProseHtml(card.metric) + '</div>' : '') +
            (card.front ? '<p class="sqx-m2-cd-stack-front">' + renderProseHtml(card.front) + '</p>' : '') +
          '</div>' +
        '</div>'
      );
    }

    function buildCardHtml(card, enterDir) {
      if (!card) {
        return (
          '<article class="sqx-m2-cd-card is-empty">' +
            '<p class="sqx-m2-cd-empty-title">当前分类暂无知识卡片</p>' +
            '<p class="sqx-m2-cd-empty-sub">切换至「全部」继续零碎翻阅 322 张核心知识卡片。</p>' +
          '</article>'
        );
      }

      var saved = isCardBookmarked(card.id);
      var grade = getCardGradeStatus(card.id);
      var lightHex = card.companyHex || (CATEGORY_META[card.category] && CATEGORY_META[card.category].hex) || '#3961DF';
      var darkHex = resolveDarkHex(lightHex);

      var isFormulaCard = card.category === 'formula';
      var hasFormula = Boolean(card.formula);
      var showFrontFormula = isFormulaCard && hasFormula;

      var showFrontProse = Boolean(card.front) && !(
        showFrontFormula && (card.frontSameAsBack || card.front === cleanPlainText(card.formula))
      );

      var statusWhisper = '';
      if (grade === 'mastered') {
        statusWhisper = '<span class="sqx-m2-cd-status is-ok">· 已记住</span>';
      } else if (grade === 'review') {
        statusWhisper = '<span class="sqx-m2-cd-status is-review">· 待复习</span>';
      }

      var enterCls = '';
      if (enterDir === 'next') enterCls = ' is-enter-next';
      else if (enterDir === 'prev') enterCls = ' is-enter-prev';
      else if (enterDir === 'pop') enterCls = ' is-enter-pop';
      else if (enterDir === 'promote') enterCls = ' is-enter-promote';

      var total = state.cards.length;
      var nextCard1 = total >= 2 ? state.cards[(state.index + 1) % total] : null;
      var nextCard2 = total >= 3 ? state.cards[(state.index + 2) % total] : null;

      return (
        '<div class="sqx-m2-cd-deck' + (nextCard1 ? ' has-stack' : '') + (enterDir === 'promote' ? ' is-promoted' : '') + '" data-cd-deck>' +
          (nextCard2 ? buildStackPeekCardHtml(nextCard2, 2) : '') +
          (nextCard1 ? buildStackPeekCardHtml(nextCard1, 1) : '') +
          '<article class="sqx-m2-cd-card' + (state.expanded ? ' is-expanded' : '') + enterCls + '" ' +
            'data-cd-card data-card-id="' + esc(card.id) + '" ' +
            'role="button" tabindex="0" aria-expanded="' + (state.expanded ? 'true' : 'false') + '">' +
            '<div class="sqx-m2-cd-stamp is-ok" data-cd-stamp-ok aria-hidden="true">已记住 ✓</div>' +
            '<div class="sqx-m2-cd-stamp is-review" data-cd-stamp-review aria-hidden="true">待复习</div>' +
            '<div class="sqx-m2-cd-meta">' +
              '<div class="sqx-m2-cd-badge-wrap">' +
                '<i class="sqx-m2-cd-dot" style="--dot-light:' + esc(lightHex) + ';--dot-dark:' + esc(darkHex) + '" aria-hidden="true"></i>' +
                '<span class="sqx-m2-cd-badge">' + esc(card.badge) + '</span>' +
                statusWhisper +
              '</div>' +
              '<button type="button" class="sqx-m2-cd-bookmark' + (saved ? ' is-saved' : '') + '" ' +
                'data-cd-action="bookmark" ' +
                'aria-label="' + (saved ? '移出留给电脑深挖' : '留给电脑深挖') + '" ' +
                'aria-pressed="' + (saved ? 'true' : 'false') + '" ' +
                'title="留给电脑深挖">' +
                renderBookmarkSvg(saved) +
              '</button>' +
            '</div>' +

            '<h2 class="sqx-m2-cd-title">' + renderProseHtml(card.title) + '</h2>' +
            (card.subtitle ? '<div class="sqx-m2-cd-subtitle">' + esc(card.subtitle) + '</div>' : '') +
            (card.metric ? '<div class="sqx-m2-cd-metric font-num">' + renderProseHtml(card.metric) + '</div>' : '') +
            (showFrontProse ? '<p class="sqx-m2-cd-front">' + renderProseHtml(card.front) + '</p>' : '') +
            (showFrontFormula
              ? '<div class="sqx-m2-cd-formula is-front" data-cd-formula>' + renderFormulaHtml(card.formula) + '</div>'
              : '') +

            buildBackOrCueHtml(card, state.expanded) +
          '</article>' +
        '</div>'
      );
    }

    function renderPeekStrip() {
      if (!peekEl) return;
      var total = state.cards.length;
      if (total <= 1) {
        peekEl.innerHTML = '';
        peekEl.hidden = true;
        return;
      }

      var upcoming = [];
      for (var step = 1; step <= 2; step++) {
        var nextIdx = state.index + step;
        if (nextIdx < total) {
          upcoming.push({ idx: nextIdx, card: state.cards[nextIdx] });
        }
      }

      var isEnd = upcoming.length === 0;
      if (isEnd) {
        upcoming.push({ idx: 0, card: state.cards[0] });
        if (total > 2) upcoming.push({ idx: 1, card: state.cards[1] });
      }

      var rowsHtml = '';
      for (var i = 0; i < upcoming.length; i++) {
        var entry = upcoming[i];
        var c = entry.card;
        var lightHex = c.companyHex || (CATEGORY_META[c.category] && CATEGORY_META[c.category].hex) || '#3961DF';
        var darkHex = resolveDarkHex(lightHex);
        var shortTag = (CATEGORY_META[c.category] && CATEGORY_META[c.category].short) || '卡片';
        rowsHtml +=
          '<button type="button" class="sqx-m2-cd-peek-row" data-cd-jump="' + entry.idx + '">' +
            '<i class="sqx-m2-cd-peek-dot" style="--dot-light:' + esc(lightHex) + ';--dot-dark:' + esc(darkHex) + '" aria-hidden="true"></i>' +
            '<span class="sqx-m2-cd-peek-title">' + esc(c.title) + '</span>' +
            '<span class="sqx-m2-cd-peek-tag">' + esc(shortTag) + '</span>' +
            '<span class="sqx-m2-cd-peek-chev" aria-hidden="true">›</span>' +
          '</button>';
      }

      peekEl.hidden = false;
      peekEl.innerHTML =
        '<div class="sqx-m2-cd-peek-head">' + (isEnd ? '从头继续' : '接下来') + '</div>' +
        '<div class="sqx-m2-cd-peek-list">' + rowsHtml + '</div>';
    }

    /* ---- 卡片目录抽屉（322 张卡片搜索与一键跳转） ---- */

    function renderCatalogDrawer() {
      if (!drawerEl || !listEl || !filtersEl) return;

      var cards = state.cards || [];
      var curCard = getCurrentCard();
      var curId = curCard ? curCard.id : '';

      var mSet = Object.create(null);
      var rSet = Object.create(null);
      var i;
      for (i = 0; i < state.progress.masteredIds.length; i++) mSet[state.progress.masteredIds[i]] = true;
      for (i = 0; i < state.progress.reviewIds.length; i++) rSet[state.progress.reviewIds[i]] = true;

      var unseenCount = 0;
      var reviewCount = 0;
      var masteredCount = 0;
      for (i = 0; i < cards.length; i++) {
        var cid = cards[i].id;
        if (mSet[cid]) masteredCount += 1;
        else if (rSet[cid]) reviewCount += 1;
        else unseenCount += 1;
      }

      if (drawerSubEl) {
        var catLbl = state.topic === 'all'
          ? '全部'
          : ((CATEGORY_META[state.topic] && CATEGORY_META[state.topic].label) || '全部');
        drawerSubEl.textContent = catLbl + ' · ' + cards.length + ' 张';
      }

      var filterDefs = [
        { key: 'all',      label: '全部',   count: cards.length },
        { key: 'unseen',   label: '未记',   count: unseenCount },
        { key: 'review',   label: '待复习', count: reviewCount },
        { key: 'mastered', label: '已记住', count: masteredCount }
      ];

      filtersEl.innerHTML = filterDefs.map(function (f) {
        var on = state.drawerFilter === f.key;
        return (
          '<button type="button" class="sqx-m2-cd-fchip' + (on ? ' is-active' : '') + '" ' +
            'role="tab" aria-selected="' + (on ? 'true' : 'false') + '" ' +
            'data-cd-filter="' + f.key + '">' +
            '<span>' + esc(f.label) + '</span>' +
            '<span class="sqx-m2-cd-fchip-cnt font-num">' + f.count + '</span>' +
          '</button>'
        );
      }).join('');

      var qLower = String(state.drawerQuery || '').trim().toLowerCase();
      var tokens = qLower ? qLower.split(/\s+/).filter(Boolean) : [];
      if (searchClearEl) searchClearEl.hidden = qLower.length === 0;

      var matched = [];
      for (i = 0; i < cards.length; i++) {
        var card = cards[i];
        var st = mSet[card.id] ? 'mastered' : (rSet[card.id] ? 'review' : 'unseen');
        if (state.drawerFilter !== 'all' && st !== state.drawerFilter) continue;

        if (tokens.length > 0) {
          var hay = (
            card.title + ' ' +
            card.subtitle + ' ' +
            card.metric + ' ' +
            card.badge + ' ' +
            card.front + ' ' +
            card.back + ' ' +
            card.linkedModelKey + ' ' +
            card.linkedOperatorSlug
          ).toLowerCase();
          var ok = true;
          for (var t = 0; t < tokens.length; t++) {
            if (hay.indexOf(tokens[t]) === -1) {
              ok = false;
              break;
            }
          }
          if (!ok) continue;
        }
        matched.push({ idx: i, card: card, status: st });
      }

      if (!matched.length) {
        listEl.innerHTML =
          '<div class="sqx-m2-cd-list-empty">' +
            (tokens.length > 0
              ? '未找到匹配「' + esc(state.drawerQuery.trim()) + '」的卡片'
              : '当前筛选下暂无知识卡片') +
          '</div>';
        return;
      }

      var html = '';
      for (i = 0; i < matched.length; i++) {
        var entry = matched[i];
        var item = entry.card;
        var isCur = item.id === curId;
        var lightHex = item.companyHex || (CATEGORY_META[item.category] && CATEGORY_META[item.category].hex) || '#3961DF';
        var darkHex = resolveDarkHex(lightHex);
        var shortTag = (CATEGORY_META[item.category] && CATEGORY_META[item.category].short) || '卡片';
        var subLine = item.metric || item.subtitle || item.badge || '';
        var masteryCls = entry.status === 'mastered' ? ' is-ok' : (entry.status === 'review' ? ' is-review' : '');
        var masteryTitle = entry.status === 'mastered' ? '已记住' : (entry.status === 'review' ? '待复习' : '未标记');

        html +=
          '<button type="button" class="sqx-m2-cd-row' + (isCur ? ' is-current' : '') + '" ' +
            'data-cd-catalog-idx="' + entry.idx + '">' +
            '<i class="sqx-m2-cd-row-dot" style="--dot-light:' + esc(lightHex) + ';--dot-dark:' + esc(darkHex) + '" aria-hidden="true"></i>' +
            '<span class="sqx-m2-cd-row-main">' +
              '<span class="sqx-m2-cd-row-title">' + esc(item.title) + '</span>' +
              (subLine ? '<span class="sqx-m2-cd-row-sub font-num">' + esc(subLine) + '</span>' : '') +
            '</span>' +
            '<span class="sqx-m2-cd-row-right">' +
              '<span class="sqx-m2-cd-row-state' + masteryCls + '" title="' + masteryTitle + '" aria-label="' + masteryTitle + '"></span>' +
              (state.topic === 'all' ? '<span class="sqx-m2-cd-row-tag">' + esc(shortTag) + '</span>' : '') +
              (isCur ? '<span class="sqx-m2-cd-row-cur">当前</span>' : '<span class="sqx-m2-cd-row-chev" aria-hidden="true">›</span>') +
            '</span>' +
          '</button>';
      }

      listEl.innerHTML = html;
    }

    function openCatalogDrawer() {
      if (state.destroyed || !drawerEl) return;
      state.drawerOpen = true;
      drawerEl.classList.add('is-open');
      drawerEl.setAttribute('aria-hidden', 'false');
      if (catalogBtn) catalogBtn.setAttribute('aria-expanded', 'true');
      renderCatalogDrawer();
      if (listEl) listEl.scrollTop = 0;
    }

    function closeCatalogDrawer() {
      if (!drawerEl || !state.drawerOpen) return;
      state.drawerOpen = false;
      drawerEl.classList.remove('is-open');
      drawerEl.setAttribute('aria-hidden', 'true');
      if (catalogBtn) catalogBtn.setAttribute('aria-expanded', 'false');
      if (searchInputEl) {
        try { searchInputEl.blur(); } catch (_) {}
      }
    }

    function render(enterDir) {
      if (state.destroyed) return;
      renderTopicPills();
      renderToolbar();
      stageEl.innerHTML = buildCardHtml(getCurrentCard(), enterDir);
      renderPeekStrip();
      bindCardGestures();
    }

    /* 原位展开/收起：保留当前卡片 DOM 节点，保证 pointerup 后配对 click 稳定去重且零闪烁 */
    function toggleExpanded() {
      var cur = getCurrentCard();
      if (!cur || state.animating) return;
      state.expanded = !state.expanded;
      haptic('flip');

      var cardEl = stageEl.querySelector('[data-cd-card]');
      if (!cardEl) {
        render('');
        return;
      }

      cardEl.classList.toggle('is-expanded', state.expanded);
      cardEl.setAttribute('aria-expanded', state.expanded ? 'true' : 'false');

      var oldSlot = cardEl.querySelector('[data-cd-fold-slot]');
      if (oldSlot) oldSlot.remove();
      cardEl.insertAdjacentHTML('beforeend', buildBackOrCueHtml(cur, state.expanded));
    }

    function transitionToIndex(targetIdx, dir) {
      if (state.destroyed || !state.cards.length) return;
      var len = state.cards.length;
      var clamped = ((targetIdx % len) + len) % len;
      if (clamped === state.index && state.cards.length <= 1) {
        renderToolbar();
        return;
      }

      if (swapTimer) clearTimeout(swapTimer);
      if (enterTimer) clearTimeout(enterTimer);

      var cardEl = stageEl.querySelector('[data-cd-card]');
      var commitSwap = function () {
        state.index = clamped;
        state.indexByTopic[state.topic] = clamped;
        state.expanded = false;
        state.animating = false;
        if (scrollEl) scrollEl.scrollTop = 0;
        render(dir || 'next');
      };

      if (!cardEl || !dir) {
        commitSwap();
        return;
      }

      state.animating = true;
      cardEl.classList.remove('is-enter-next', 'is-enter-prev', 'is-enter-pop', 'is-dragging');
      cardEl.style.transform = '';
      cardEl.classList.add(dir === 'prev' ? 'is-leave-prev' : 'is-leave-next');

      swapTimer = setTimeout(function () {
        swapTimer = null;
        if (state.destroyed) return;
        commitSwap();
      }, 150);
    }

    function setTopic(nextTopic) {
      var key = String(nextTopic || 'all').toLowerCase();
      if (key !== 'all' && !CATEGORY_META[key]) key = 'all';
      if (key === state.topic) return;

      state.indexByTopic[state.topic] = state.index;
      state.topic = key;
      state.cards = fetchStudyCards(key);
      var savedIdx = state.indexByTopic[key] || 0;
      state.index = state.cards.length ? Math.min(savedIdx, state.cards.length - 1) : 0;
      state.expanded = false;
      state.drawerFilter = 'all';
      state.drawerQuery = '';
      if (searchInputEl) searchInputEl.value = '';
      haptic('tick');
      if (scrollEl) scrollEl.scrollTop = 0;
      render('pop');

      var activePill = stripEl.querySelector('.sqx-m2-cd-pill.is-active');
      if (activePill && typeof activePill.scrollIntoView === 'function') {
        try { activePill.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }); } catch (_) {}
      }
    }

    function throwAndCommit(status, throwOpts) {
      var cur = getCurrentCard();
      if (!cur || state.animating) return;
      var optsThrow = throwOpts || {};
      var isRight = status === 'mastered';

      state.progress = markCardSafe(cur.id, status);
      if (isRight) {
        haptic('commitOk', 'pluck');
      } else {
        haptic('commitReview', 'pluck');
        showToast('已加入「复盘 · 待复习卡」');
      }

      if (onProgressChange) {
        try { onProgressChange(state.progress); } catch (_) {}
      }

      if (state.cards.length <= 1) {
        render('');
        return;
      }

      var isLast = state.index === state.cards.length - 1;
      if (isLast && isRight) {
        showToast('本组已翻完一轮，回到第 1 张');
      }

      var nextIdx = (state.index + 1) % state.cards.length;
      var deckEl = stageEl.querySelector('[data-cd-deck]');
      var cardEl = stageEl.querySelector('[data-cd-card]');
      var bg1El = stageEl.querySelector('[data-cd-bg1]');
      var bg2El = stageEl.querySelector('[data-cd-bg2]');
      var okStampEl = cardEl && cardEl.querySelector('[data-cd-stamp-ok]');
      var reviewStampEl = cardEl && cardEl.querySelector('[data-cd-stamp-review]');

      if (!cardEl) {
        state.index = nextIdx;
        state.indexByTopic[state.topic] = nextIdx;
        state.expanded = false;
        if (scrollEl) scrollEl.scrollTop = 0;
        render('promote');
        return;
      }

      if (swapTimer) clearTimeout(swapTimer);
      if (enterTimer) clearTimeout(enterTimer);

      state.animating = true;
      cardEl.classList.remove('is-enter-next', 'is-enter-prev', 'is-enter-pop', 'is-enter-promote', 'is-dragging');
      if (deckEl) deckEl.classList.remove('is-dragging');

      if (okStampEl) {
        okStampEl.style.opacity = isRight ? '1' : '0';
        if (isRight) okStampEl.style.transform = 'rotate(-8deg) scale(1)';
      }
      if (reviewStampEl) {
        reviewStampEl.style.opacity = isRight ? '0' : '1';
        if (!isRight) reviewStampEl.style.transform = 'rotate(8deg) scale(1)';
      }
      cardEl.setAttribute('data-swipe-dir', isRight ? 'right' : 'left');

      var cardW = Math.max(320, cardEl.offsetWidth || 350);
      var flyX = (isRight ? 1 : -1) * Math.round(cardW + 120);
      var flyY = Math.round(Number(optsThrow.dy || 0) * 0.2 + 24);
      var flyRot = isRight ? 17 : -17;

      /* 启动弹簧飞出与底层叠卡平滑晋升 */
      if (deckEl) deckEl.classList.add('is-throwing');
      cardEl.classList.add('is-throwing');
      if (bg1El) {
        bg1El.style.transform = 'translate3d(0, 0, 0) scale(1)';
        bg1El.style.opacity = '1';
        bg1El.style.setProperty('--stack-reveal', '1');
      }
      if (bg2El) {
        bg2El.style.transform = 'translate3d(0, 10px, 0) scale(0.955)';
        bg2El.style.opacity = '0.96';
      }

      /* 按钮触发时强制一帧过渡，拖放释放则直接从当前位置飞离 */
      var kickThrow = function () {
        if (!cardEl || !cardEl.isConnected) return;
        cardEl.style.transform = 'translate3d(' + flyX + 'px, ' + flyY + 'px, 0) rotate(' + flyRot + 'deg)';
        cardEl.style.opacity = '0';
      };
      if (optsThrow.fromDrag) {
        kickThrow();
      } else {
        void cardEl.offsetWidth;
        kickThrow();
      }

      swapTimer = setTimeout(function () {
        swapTimer = null;
        if (state.destroyed) return;
        state.index = nextIdx;
        state.indexByTopic[state.topic] = nextIdx;
        state.expanded = false;
        state.animating = false;
        if (scrollEl) scrollEl.scrollTop = 0;
        render('promote');
      }, 225);
    }

    function handleGrade(status) {
      throwAndCommit(status, { fromDrag: false });
    }

    function handleShuffle() {
      var total = state.cards.length;
      if (total <= 1 || state.animating) return;

      var mSet = Object.create(null);
      for (var i = 0; i < state.progress.masteredIds.length; i++) {
        mSet[state.progress.masteredIds[i]] = true;
      }
      var unmastered = [];
      for (var j = 0; j < total; j++) {
        if (j !== state.index && !mSet[state.cards[j].id]) unmastered.push(j);
      }

      var pickIdx;
      if (unmastered.length > 0) {
        pickIdx = unmastered[Math.floor(Math.random() * unmastered.length)];
      } else {
        pickIdx = Math.floor(Math.random() * (total - 1));
        if (pickIdx >= state.index) pickIdx += 1;
      }

      haptic('tick');
      transitionToIndex(pickIdx, 'pop');
    }

    /* ==================== 6. 轻触展开 + 真 1:1 跟手物理叠卡拖抛（pointerup + click 零重复翻转） ==================== */
    function bindCardGestures() {
      var deckEl = stageEl.querySelector('[data-cd-deck]');
      var cardEl = stageEl.querySelector('[data-cd-card]');
      if (!cardEl) return;
      var bg1El = deckEl ? deckEl.querySelector('[data-cd-bg1]') : null;
      var bg2El = deckEl ? deckEl.querySelector('[data-cd-bg2]') : null;
      var okStampEl = cardEl.querySelector('[data-cd-stamp-ok]');
      var reviewStampEl = cardEl.querySelector('[data-cd-stamp-review]');

      function resetStackSpringBack() {
        cardEl.classList.remove('is-dragging', 'is-throwing');
        cardEl.removeAttribute('data-swipe-dir');
        if (deckEl) deckEl.classList.remove('is-dragging', 'is-throwing');
        if (okStampEl) {
          okStampEl.style.opacity = '0';
          okStampEl.style.transform = 'rotate(-8deg) scale(0.86)';
        }
        if (reviewStampEl) {
          reviewStampEl.style.opacity = '0';
          reviewStampEl.style.transform = 'rotate(8deg) scale(0.86)';
        }
        if (bg1El) {
          bg1El.style.transform = '';
          bg1El.style.opacity = '';
          bg1El.style.removeProperty('--stack-reveal');
        }
        if (bg2El) {
          bg2El.style.transform = '';
          bg2El.style.opacity = '';
        }
        cardEl.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
        cardEl.style.opacity = '';
        if (enterTimer) clearTimeout(enterTimer);
        enterTimer = setTimeout(function () {
          if (cardEl && cardEl.isConnected) cardEl.style.transform = '';
        }, 380);
      }

      cardEl.addEventListener('pointerdown', function (ev) {
        if (state.animating) return;
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        if (ev.target && ev.target.closest && ev.target.closest('[data-cd-action="bookmark"]')) return;

        var formulaBox = ev.target && ev.target.closest ? ev.target.closest('[data-cd-formula]') : null;
        if (formulaBox && formulaBox.scrollWidth > formulaBox.clientWidth + 4) return;

        /* 新的真实指针交互开始，复位上一次防抖锁 */
        suppressNextClick = false;
        if (clickGuardTimer) {
          clearTimeout(clickGuardTimer);
          clickGuardTimer = null;
        }

        var now = Date.now();
        drag = {
          pointerId: ev.pointerId,
          startX: ev.clientX,
          startY: ev.clientY,
          lastX: ev.clientX,
          lastY: ev.clientY,
          lastTime: now,
          startTime: now,
          vx: 0,
          crossed: false,
          locked: null, /* 'h' | 'v' | null */
          moved: false
        };
      });

      cardEl.addEventListener('pointermove', function (ev) {
        if (!drag || ev.pointerId !== drag.pointerId) return;
        var dx = ev.clientX - drag.startX;
        var dy = ev.clientY - drag.startY;
        var now = Date.now();

        if (Math.abs(dx) > 6 || Math.abs(dy) > 6) drag.moved = true;

        if (!drag.locked) {
          if (Math.abs(dy) > 9 && Math.abs(dy) >= Math.abs(dx) * 0.9) {
            drag.locked = 'v';
            return;
          }
          if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.15) {
            drag.locked = 'h';
            cardEl.classList.remove('is-enter-next', 'is-enter-prev', 'is-enter-pop', 'is-enter-promote');
            cardEl.classList.add('is-dragging');
            if (deckEl) deckEl.classList.add('is-dragging');
            try {
              if (typeof cardEl.setPointerCapture === 'function') {
                cardEl.setPointerCapture(ev.pointerId);
              }
            } catch (_) {}
          } else {
            return;
          }
        }

        if (drag.locked !== 'h') return;

        var dt = now - drag.lastTime;
        if (dt > 0 && dt < 120) {
          var instVx = (ev.clientX - drag.lastX) / Math.max(8, dt);
          drag.vx = drag.vx * 0.4 + instVx * 0.6;
        }
        drag.lastX = ev.clientX;
        drag.lastY = ev.clientY;
        drag.lastTime = now;

        /* 1:1 实时跟手位移 + 细腻枢轴倾角 (dx * 0.038 deg) */
        var ty = Math.max(-18, Math.min(20, dy * 0.14 + Math.abs(dx) * 0.03));
        var rot = Math.max(-16, Math.min(16, dx * SWIPE_ROTATE_FACTOR));
        cardEl.style.transform =
          'translate3d(' + dx.toFixed(1) + 'px, ' + ty.toFixed(1) + 'px, 0) rotate(' + rot.toFixed(2) + 'deg)';

        /* 动态半透明角标印章按拖拽进度丝滑浮现 */
        var stampProg = Math.min(1, Math.max(0, (Math.abs(dx) - 8) / (SWIPE_THRESHOLD - 8)));
        if (dx > 8) {
          if (okStampEl) {
            okStampEl.style.opacity = stampProg.toFixed(3);
            okStampEl.style.transform = 'rotate(-8deg) scale(' + (0.86 + 0.14 * stampProg).toFixed(3) + ')';
          }
          if (reviewStampEl) reviewStampEl.style.opacity = '0';
          if (stampProg > 0.25) cardEl.setAttribute('data-swipe-dir', 'right');
          else cardEl.removeAttribute('data-swipe-dir');
        } else if (dx < -8) {
          if (reviewStampEl) {
            reviewStampEl.style.opacity = stampProg.toFixed(3);
            reviewStampEl.style.transform = 'rotate(8deg) scale(' + (0.86 + 0.14 * stampProg).toFixed(3) + ')';
          }
          if (okStampEl) okStampEl.style.opacity = '0';
          if (stampProg > 0.25) cardEl.setAttribute('data-swipe-dir', 'left');
          else cardEl.removeAttribute('data-swipe-dir');
        } else {
          if (okStampEl) okStampEl.style.opacity = '0';
          if (reviewStampEl) reviewStampEl.style.opacity = '0';
          cardEl.removeAttribute('data-swipe-dir');
        }

        /* 底层 2 张物理叠卡随顶卡移开平滑放大至 1.0 迎面浮升 */
        var lift = Math.min(1, Math.abs(dx) / 145);
        if (bg1El) {
          var s1 = 0.955 + (1 - 0.955) * lift;
          var y1 = 10 * (1 - lift);
          var o1 = 0.96 + 0.04 * lift;
          bg1El.style.transform = 'translate3d(0, ' + y1.toFixed(1) + 'px, 0) scale(' + s1.toFixed(4) + ')';
          bg1El.style.opacity = o1.toFixed(3);
          bg1El.style.setProperty('--stack-reveal', lift.toFixed(3));
        }
        if (bg2El) {
          var s2 = 0.91 + (0.955 - 0.91) * lift;
          var y2 = 19 - 9 * lift;
          var o2 = 0.82 + 0.14 * lift;
          bg2El.style.transform = 'translate3d(0, ' + y2.toFixed(1) + 'px, 0) scale(' + s2.toFixed(4) + ')';
          bg2El.style.opacity = o2.toFixed(3);
        }

        /* 跨越 88px 提交阈值触发轻盈刻度微震 */
        if (!drag.crossed && Math.abs(dx) >= SWIPE_THRESHOLD) {
          drag.crossed = true;
          haptic('tick');
        } else if (drag.crossed && Math.abs(dx) < SWIPE_THRESHOLD - 14) {
          drag.crossed = false;
        }
      });

      function finishDrag(ev, cancelled) {
        if (!drag || (ev && ev.pointerId !== drag.pointerId)) return;
        var session = drag;
        drag = null;

        if (session.locked === 'h') {
          armClickGuard();
          try {
            if (ev && typeof cardEl.releasePointerCapture === 'function') {
              cardEl.releasePointerCapture(ev.pointerId);
            }
          } catch (_) {}

          var dx = ev ? (ev.clientX - session.startX) : (session.lastX - session.startX);
          var dy = ev ? (ev.clientY - session.startY) : (session.lastY - session.startY);
          var elapsed = Math.max(16, Date.now() - session.startTime);
          var avgVel = Math.abs(dx) / elapsed;
          var releaseVel = Math.max(avgVel, Math.abs(session.vx || 0));
          var committed = !cancelled && (
            Math.abs(dx) >= SWIPE_THRESHOLD ||
            (releaseVel >= SWIPE_FLICK_VEL && Math.abs(dx) >= SWIPE_FLICK_MIN_DX)
          );

          if (committed) {
            var nextStatus = dx > 0 ? 'mastered' : 'review';
            if (state.cards.length <= 1) {
              resetStackSpringBack();
              throwAndCommit(nextStatus, { fromDrag: true, dx: dx, dy: dy });
            } else {
              throwAndCommit(nextStatus, { fromDrag: true, dx: dx, dy: dy });
            }
            return;
          }

          resetStackSpringBack();
          return;
        }

        if (session.moved || session.locked === 'v') {
          armClickGuard();
          return;
        }

        /* 纯轻触：切换原位展开/收起，并锁定随后配对的原生 click 防重复翻转 */
        if (!cancelled && !session.moved && session.locked === null) {
          lastPointerTapTs = Date.now();
          armClickGuard();
          toggleExpanded();
        }
      }

      cardEl.addEventListener('pointerup', function (ev) { finishDrag(ev, false); });
      cardEl.addEventListener('pointercancel', function (ev) { finishDrag(ev, true); });

      /* 键盘回车/空格展开卡片（支持无障碍与外接键盘） */
      cardEl.addEventListener('keydown', function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest('button')) return;
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          toggleExpanded();
        }
      });
    }

    /* ==================== 7. 事件代理与跨页同步 ==================== */
    function onRootClick(ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var topicBtn = target.closest('[data-cd-topic]');
      if (topicBtn) {
        setTopic(topicBtn.getAttribute('data-cd-topic'));
        return;
      }

      var filterBtn = target.closest('[data-cd-filter]');
      if (filterBtn) {
        var nextFilter = filterBtn.getAttribute('data-cd-filter') || 'all';
        if (nextFilter !== state.drawerFilter) {
          haptic('tick');
          state.drawerFilter = nextFilter;
          renderCatalogDrawer();
          if (listEl) listEl.scrollTop = 0;
        }
        return;
      }

      var catalogRow = target.closest('[data-cd-catalog-idx]');
      if (catalogRow) {
        var cIdx = Number(catalogRow.getAttribute('data-cd-catalog-idx'));
        if (Number.isFinite(cIdx) && cIdx >= 0 && cIdx < state.cards.length) {
          haptic('tick');
          closeCatalogDrawer();
          state.index = cIdx;
          state.indexByTopic[state.topic] = cIdx;
          state.expanded = false;
          if (scrollEl) scrollEl.scrollTop = 0;
          render('pop');
        }
        return;
      }

      var jumpBtn = target.closest('[data-cd-jump]');
      if (jumpBtn) {
        var idx = Number(jumpBtn.getAttribute('data-cd-jump'));
        if (Number.isFinite(idx) && idx >= 0 && idx < state.cards.length) {
          haptic('tick');
          transitionToIndex(idx, idx >= state.index ? 'next' : 'prev');
        }
        return;
      }

      var actionBtn = target.closest('[data-cd-action]');
      if (actionBtn) {
        var act = actionBtn.getAttribute('data-cd-action');

        if (act === 'bookmark') {
          ev.stopPropagation();
          var cur = getCurrentCard();
          if (!cur) return;
          var saved = toggleCardBookmark(cur, onDeskQueueChange);
          haptic('pluck');
          actionBtn.classList.toggle('is-saved', saved);
          actionBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
          actionBtn.setAttribute('aria-label', saved ? '移出留给电脑深挖' : '留给电脑深挖');
          actionBtn.innerHTML = renderBookmarkSvg(saved);
          showToast(saved ? '已加入「留给电脑深挖」' : '已移出「留给电脑深挖」');
          return;
        }

        if (act === 'open-catalog') {
          haptic('tick');
          openCatalogDrawer();
          return;
        }

        if (act === 'close-catalog') {
          haptic('tick');
          closeCatalogDrawer();
          return;
        }

        if (act === 'clear-search') {
          haptic('tick');
          state.drawerQuery = '';
          if (searchInputEl) {
            searchInputEl.value = '';
            searchInputEl.focus();
          }
          renderCatalogDrawer();
          return;
        }

        if (act === 'shuffle') {
          handleShuffle();
          return;
        }

        if (act === 'review') {
          handleGrade('review');
          return;
        }

        if (act === 'mastered') {
          handleGrade('mastered');
          return;
        }

        if (act === 'prev') {
          if (state.index > 0 && !state.animating) {
            haptic('tick');
            transitionToIndex(state.index - 1, 'prev');
          }
        }
        return;
      }

      /* 常规 click 兜底通道（支持无 pointer 事件的程序点击与辅助设备，且严格避免与 pointerup 重复翻转） */
      var cardEl = target.closest('[data-cd-card]');
      if (cardEl && !target.closest('button, a, input')) {
        var formulaBox = target.closest('[data-cd-formula]');
        if (formulaBox && formulaBox.scrollWidth > formulaBox.clientWidth + 4) return;
        if (suppressNextClick || (Date.now() - lastPointerTapTs < 320)) {
          suppressNextClick = false;
          return;
        }
        toggleExpanded();
      }
    }

    function onSearchInput() {
      if (!searchInputEl) return;
      state.drawerQuery = searchInputEl.value || '';
      if (searchClearEl) searchClearEl.hidden = state.drawerQuery.trim().length === 0;
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      searchDebounceTimer = setTimeout(function () {
        searchDebounceTimer = null;
        if (!state.destroyed && state.drawerOpen) {
          renderCatalogDrawer();
        }
      }, 55);
    }

    function onKeyDown(ev) {
      if (ev.key === 'Escape' && state.drawerOpen) {
        ev.preventDefault();
        closeCatalogDrawer();
      }
    }

    rootEl.addEventListener('click', onRootClick);
    if (searchInputEl) searchInputEl.addEventListener('input', onSearchInput);

    function onGlobalProgress() {
      if (state.destroyed) return;
      state.progress = readProgressSafe();
      renderToolbar();
      var cur = getCurrentCard();
      if (cur && stageEl) {
        var badgeWrap = stageEl.querySelector('[data-cd-card] .sqx-m2-cd-badge-wrap');
        if (badgeWrap) {
          var existing = badgeWrap.querySelector('.sqx-m2-cd-status');
          if (existing) existing.remove();
          var g = getCardGradeStatus(cur.id);
          if (g === 'mastered' || g === 'review') {
            var sp = document.createElement('span');
            sp.className = 'sqx-m2-cd-status ' + (g === 'mastered' ? 'is-ok' : 'is-review');
            sp.textContent = g === 'mastered' ? '· 已记住' : '· 待复习';
            badgeWrap.appendChild(sp);
          }
        }
      }
      if (state.drawerOpen) renderCatalogDrawer();
    }

    function onGlobalDeskQueue() {
      if (state.destroyed) return;
      var cur = getCurrentCard();
      var bmBtn = stageEl && stageEl.querySelector('[data-cd-action="bookmark"]');
      if (cur && bmBtn) {
        var saved = isCardBookmarked(cur.id);
        bmBtn.classList.toggle('is-saved', saved);
        bmBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
        bmBtn.setAttribute('aria-label', saved ? '移出留给电脑深挖' : '留给电脑深挖');
        bmBtn.innerHTML = renderBookmarkSvg(saved);
      }
    }

    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('sqx-native-progress', onGlobalProgress);
    root.addEventListener('sqx-desk-queue', onGlobalDeskQueue);
    root.addEventListener('sqx-desk-queue-change', onGlobalDeskQueue);

    /* ==================== 8. 冻结返回句柄接口 ==================== */
    function refresh() {
      if (state.destroyed) return;
      var cur = getCurrentCard();
      var prevId = cur ? cur.id : '';
      state.progress = readProgressSafe();
      syncCategoryCounts();
      state.cards = fetchStudyCards(state.topic);
      if (prevId) {
        var found = -1;
        for (var i = 0; i < state.cards.length; i++) {
          if (state.cards[i].id === prevId) {
            found = i;
            break;
          }
        }
        state.index = found !== -1 ? found : Math.min(state.index, Math.max(0, state.cards.length - 1));
      } else {
        state.index = 0;
      }
      render('');
      if (state.drawerOpen) renderCatalogDrawer();
    }

    function openCard(cardId) {
      if (state.destroyed) return false;
      var targetId = String(cardId || '').trim();
      if (!targetId) return false;
      closeCatalogDrawer();

      for (var i = 0; i < state.cards.length; i++) {
        if (state.cards[i].id === targetId) {
          state.index = i;
          state.indexByTopic[state.topic] = i;
          state.expanded = false;
          if (scrollEl) scrollEl.scrollTop = 0;
          render('pop');
          return true;
        }
      }

      var allCards = fetchStudyCards('all');
      for (var j = 0; j < allCards.length; j++) {
        if (allCards[j].id === targetId) {
          state.topic = 'all';
          state.cards = allCards;
          state.index = j;
          state.indexByTopic.all = j;
          state.expanded = false;
          if (scrollEl) scrollEl.scrollTop = 0;
          render('pop');
          return true;
        }
      }
      return false;
    }

    /* 精准定位模型速记卡（优先匹配 linkedModelKey 与 model:<key>，再降级模糊匹配） */
    function openModel(key) {
      try {
        if (state.destroyed) return false;
        var rawKey = String(key || '').trim();
        var q = rawKey.toLowerCase();
        if (!q) return false;
        if (openCard(rawKey) || openCard('model:' + rawKey) || openCard('model:' + q)) return true;

        var allCards = fetchStudyCards('all');
        for (var m = 0; m < allCards.length; m++) {
          var mc = allCards[m];
          if (mc.linkedModelKey && mc.linkedModelKey.toLowerCase() === q) {
            return openCard(mc.id);
          }
        }

        var tokens = q.replace(/[-_]+/g, ' ').split(/\s+/).filter(function (t) { return t.length >= 2; });
        if (!tokens.length) return false;

        for (var i = 0; i < allCards.length; i++) {
          var c = allCards[i];
          var hay = (c.id + ' ' + c.title + ' ' + c.subtitle + ' ' + c.metric + ' ' + c.front + ' ' + c.back).toLowerCase();
          var allHit = true;
          for (var t = 0; t < tokens.length; t++) {
            if (hay.indexOf(tokens[t]) === -1) {
              allHit = false;
              break;
            }
          }
          if (allHit) return openCard(c.id);
        }
      } catch (_) {}
      return false;
    }

    function destroy() {
      if (state.destroyed) return;
      state.destroyed = true;
      if (toastTimer) clearTimeout(toastTimer);
      if (swapTimer) clearTimeout(swapTimer);
      if (enterTimer) clearTimeout(enterTimer);
      if (clickGuardTimer) clearTimeout(clickGuardTimer);
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      rootEl.removeEventListener('click', onRootClick);
      if (searchInputEl) searchInputEl.removeEventListener('input', onSearchInput);
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('sqx-native-progress', onGlobalProgress);
      root.removeEventListener('sqx-desk-queue', onGlobalDeskQueue);
      root.removeEventListener('sqx-desk-queue-change', onGlobalDeskQueue);
      hostEl._sqxMobileCardsDestroy = null;
      hostEl._sqxPocketAtlasDestroy = null;
    }

    hostEl._sqxMobileCardsDestroy = destroy;
    hostEl._sqxPocketAtlasDestroy = destroy;

    render('');

    return {
      destroy: destroy,
      refresh: refresh,
      openCard: openCard,
      openModel: openModel
    };
  }

  root.SQX_MOBILE_ATLAS = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
