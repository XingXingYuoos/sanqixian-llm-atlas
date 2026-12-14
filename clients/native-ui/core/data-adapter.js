/* ============================================================================
   三七弦 · 原生双端统一数据内核与显存演算适配器 (data-adapter.js)
   契约：window.SQX_NATIVE_DATA
   数据源：实时摄取 dist-web/ 全局数据对象（SQX_DATA / SQX_KB / SQX_BENCHMARKS_DATA /
          SQX_ARENA_DATA / SQX_INTERVIEWS_DATA / SQX_LEARNING_DATA），带安全兜底。
   ============================================================================ */
(function (global) {
  'use strict';

  var PROGRESS_KEY = 'sqx_native_progress_v1';
  var GIB_BYTES = 1024 * 1024 * 1024;
  var GIB_TO_GB = GIB_BYTES / 1e9;

  var FLAGSHIP_KEYS = [
    'deepseek-v3',
    'qwen3-next-80b-a3b',
    'llama-4-maverick',
    'glm-5-744b',
    'qwen3-235b-a22b',
    'gpt-oss-120b'
  ];

  var PRIORITY_FRONTIER_KEYS = [
    'deepseek-v3',
    'qwen3-next-80b-a3b',
    'llama-4-maverick',
    'glm-5-744b',
    'qwen3-235b-a22b',
    'gpt-oss-120b',
    'deepseek-r1',
    'deepseek-v3-2',
    'kimi-k2'
  ];

  var GPU_SPECS = [
    { name: 'RTX 4090 24GB', vramGB: 24, bw: 1008, pcie: true },
    { name: 'A100 80GB', vramGB: 80, bw: 2039, pcie: false },
    { name: 'H100 80GB', vramGB: 80, bw: 3350, pcie: false },
    { name: 'H200 141GB', vramGB: 141, bw: 4800, pcie: false }
  ];

  var SUB_MAP = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ',
    's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ'
  };

  var SUP_MAP = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'T': 'ᵀ', 'V': 'ⱽ', 'i': 'ⁱ', 'n': 'ⁿ', '*': '∗'
  };

  /* -------------------- Company Color Map -------------------- */

  function getCompanyHex(name) {
    var s = String(name || '').trim().toLowerCase();
    if (!s) return '#424245';
    if (s.indexOf('openai') !== -1 || s === 'gpt' || s.indexOf('gpt-') === 0) return '#139271';
    if (s.indexOf('anthropic') !== -1 || s.indexOf('claude') !== -1) return '#D4881A';
    if (s.indexOf('google') !== -1 || s.indexOf('gemini') !== -1 || s.indexOf('deepmind') !== -1) return '#D1453D';
    if (s.indexOf('meta') !== -1 || s.indexOf('llama') !== -1) return '#0E84A2';
    if (s.indexOf('deepseek') !== -1) return '#3961DF';
    if (s.indexOf('alibaba') !== -1 || s.indexOf('qwen') !== -1 || s.indexOf('通义') !== -1 || s.indexOf('阿里') !== -1) return '#7048D6';
    if (s === 'xai' || s.indexOf('xai') !== -1 || s.indexOf('grok') !== -1) return '#2B303A';
    if (s === 'z.ai' || s === 'zai' || s.indexOf('z.ai') !== -1 || s.indexOf('zhipu') !== -1 || s.indexOf('智谱') !== -1 || s.indexOf('glm') !== -1) return '#0C6E54';
    return '#424245';
  }

  /* -------------------- Formula (SQX_MATH) & Prose Typographic Cleaners -------------------- */

  function mapAllChars(str, table) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (table[ch]) {
        out += table[ch];
      } else if (ch === ',') {
        out += ',';
      } else {
        return null;
      }
    }
    return out;
  }

  /**
   * Normalize mathematical formulas for 100% clean rendering via SQX_MATH.renderInline
   * and SQX_MATH.renderBlock:
   * - Keeps valid braced SQX_MATH scripts (c_{KV}, h_t^{(k)}, e^{j(m−n)θ_i})
   * - Upgrades any code-style parenthesized powers ^(expr) to ^{expr}
   * - Expands any LaTeX macros (\theta, \alpha, \frac, \sum, etc.) to Unicode math.
   */
  function formatFormulaForMath(input) {
    if (input == null) return '';
    var s = String(input).trim();
    if (!s) return '';

    s = s
      .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit)\{([^{}]+)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\exp\b/g, 'exp')
      .replace(/\\log\b/g, 'log')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\le\b|\\leq\b/g, '≤')
      .replace(/\\ge\b|\\geq\b/g, '≥')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\top\b/g, 'T');

    // Upgrade code-style parenthesized superscripts e^(...) or h_t^(k) -> ^{...}
    s = s.replace(/\^\(([^()]+(?:\([^()]*\)[^()]*)*)\)/g, function (_m, inner) {
      return inner.length <= 2 && /^[A-Za-z0-9]$/.test(inner)
        ? '^{(' + inner + ')}'
        : '^{' + inner + '}';
    });

    // Replace unbraced multi-char symbolic subscripts like c_KV, W_DKV, W_gate -> c_{KV}, W_{DKV}, W_{gate}
    s = s.replace(/\b(c|W|E|L|D|AI|KV|IO|Mem|Comm|Bubble|TTFT|TPOT|BW|TPS|Cost|WinRate|Score|Waste|SignalRatio)_([A-Za-z0-9]{2,})\b/g, '$1_{$2}');
    s = s.replace(/\b(n)_(kv)\b/g, '$1_{$2}');

    return s;
  }

  /**
   * Clean plain-text prose (summary, detail, block note, tensorHint, card prompt/answerBody)
   * so fields rendered via plain HTML escaping never expose raw code underscores or TeX braces.
   */
  function cleanProseText(input) {
    if (input == null) return '';
    var s = String(input);
    if (!s) return '';

    s = s
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\le\b/g, '≤')
      .replace(/\\ge\b/g, '≥')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ');

    // Remove redundant raw code tokens in Chinese prose.
    s = s
      .replace(/(低秩潜在向量|潜在向量)\s*c_?\{?KV\}?/g, '$1')
      .replace(/\bc_?\{?KV\}?\b/g, '低秩潜在向量')
      .replace(/(隐藏维度|隐藏维)\s*d_model\b/g, '$1 d')
      .replace(/\bd_model\b/g, '隐藏维 d')
      .replace(/\bhead_dim\b/g, '单头维度')
      .replace(/\bd_head\b/g, 'dₕ')
      .replace(/\bW_O\b/g, 'Wₒ')
      .replace(/\bk_R\b/g, 'kᴿ')
      .replace(/\bn_kv\b/g, 'KV 头数')
      .replace(/\bn_q\b/g, 'Q 头数')
      .replace(/\bN_d\b/g, 'N(d)');

    // Convert braced sub/sup scripts in prose into readable Unicode.
    s = s.replace(/\^\{([^{}]+)\}/g, function (_m, inner) {
      var trimmed = inner.trim();
      var mapped = trimmed.length <= 5 ? mapAllChars(trimmed, SUP_MAP) : null;
      return mapped || '^' + trimmed;
    });
    s = s.replace(/_\{([^{}]+)\}/g, function (_m, inner) {
      var trimmed = inner.trim();
      var mapped = trimmed.length <= 5 ? mapAllChars(trimmed, SUB_MAP) : null;
      return mapped || trimmed;
    });

    // Convert simple single-char prose subscripts/superscripts (b_i, x_i, N^2, d^2, β_2, α_t, W_0).
    s = s.replace(/\^([0-9TV*])/g, function (_m, ch) {
      return SUP_MAP[ch] || ('^' + ch);
    });
    s = s.replace(/([A-Za-zα-ωΑ-Ω])_([0-9ijklmnt])\b/g, function (_m, base, ch) {
      return base + (SUB_MAP[ch] || ch);
    });

    return s;
  }

  /* -------------------- Numeric Parsers -------------------- */

  function parseParamsB(str) {
    if (typeof str === 'number' && Number.isFinite(str)) return str;
    var s = String(str || '').trim();
    if (!s) return 0;
    var m = s.match(/([\d.,]+)\s*([TBMK])?/i);
    if (!m) return 0;
    var num = parseFloat(m[1].replace(/,/g, ''));
    if (!Number.isFinite(num)) return 0;
    var unit = (m[2] || 'B').toUpperCase();
    if (unit === 'T') return +(num * 1000).toFixed(3);
    if (unit === 'M') return +(num / 1000).toFixed(4);
    if (unit === 'K') return +(num / 1e6).toFixed(6);
    return +num.toFixed(3);
  }

  function parseContextTokens(str) {
    if (typeof str === 'number' && Number.isFinite(str)) return Math.round(str);
    var s = String(str || '').trim();
    if (!s) return 131072;
    if (/no explicit|unlimited|infinite/i.test(s)) return 1048576;
    var m = s.match(/([\d.,]+)\s*([KM])?/i);
    if (!m) return 131072;
    var num = parseFloat(m[1].replace(/,/g, ''));
    if (!Number.isFinite(num) || num <= 0) return 131072;
    var unit = (m[2] || '').toUpperCase();
    if (unit === 'M') return Math.round(num * 1048576);
    if (unit === 'K') return Math.round(num * 1024);
    return Math.round(num);
  }

  function parseKvInfo(str) {
    var s = String(str || '').trim();
    if (!s || /^n\/a$/i.test(s) || /未公开|unknown/i.test(s)) {
      return { kvKiB: 0, kvUnknown: true };
    }
    var m = s.match(/([\d.,]+)\s*(MiB|MB|KiB|KB|B)\b/i);
    if (!m) {
      var bare = parseFloat(s.replace(/,/g, ''));
      if (Number.isFinite(bare)) return { kvKiB: bare, kvUnknown: false };
      return { kvKiB: 0, kvUnknown: true };
    }
    var num = parseFloat(m[1].replace(/,/g, ''));
    if (!Number.isFinite(num)) return { kvKiB: 0, kvUnknown: true };
    var unit = m[2].toLowerCase();
    if (unit === 'mib' || unit === 'mb') return { kvKiB: +(num * 1024).toFixed(2), kvUnknown: false };
    if (unit === 'b') return { kvKiB: +(num / 1024).toFixed(4), kvUnknown: false };
    return { kvKiB: +num.toFixed(2), kvUnknown: false };
  }

  /* -------------------- 5-Layer Model Anatomy Builder -------------------- */

  function formatContextLabel(tokens, rawStr) {
    var raw = String(rawStr || '').trim();
    if (/no explicit|unlimited|infinite/i.test(raw)) return '无上限';
    var n = Number(tokens) || 0;
    if (n <= 0) return '128K';
    if (n >= 1000000) {
      if (n % 1048576 === 0) return (n / 1048576) + 'M';
      if (Math.abs(n - 1048576) < 60000) return '1M';
      return Math.round(n / 1000000) + 'M';
    }
    if (n >= 1024) {
      if (n % 1000 === 0) return (n / 1000) + 'K';
      if (n % 1024 === 0) return (n / 1024) + 'K';
      return Math.round(n / 1024) + 'K';
    }
    return String(n);
  }

  function buildAnatomyBlocks(m) {
    var attnRaw = String(m.attention || '');
    var mixRaw = String(m.layerMix || '');
    var decRaw = String(m.decoder || '');
    var detailRaw = String(m.detail || '');
    var ctxLabel = m.contextLabel || formatContextLabel(m.contextTokens, m.contextRaw || m.context);
    var concepts = Array.isArray(m.concepts) ? m.concepts : [];
    var conceptText = concepts.join(' ') + ' ' + detailRaw + ' ' + attnRaw + ' ' + mixRaw;

    var isMLA = /\bMLA\b|Multi-head Latent/i.test(attnRaw + ' ' + mixRaw);
    var isRecurrent = /Recurrent|mLSTM|No self-attention/i.test(decRaw + ' ' + attnRaw);
    var isHybridLin = /DeltaNet|Mamba|Lightning|Kimi Delta|Linear|Hybrid/i.test(attnRaw + ' ' + decRaw + ' ' + mixRaw);
    var isMQA = /\bMQA\b|Multi-query/i.test(attnRaw);
    var isGQA = /\bGQA\b|Grouped/i.test(attnRaw + ' ' + mixRaw);
    var isSWA = /sliding-window|SWA|chunked/i.test(attnRaw);
    var hasQKNorm = /QK-Norm/i.test(conceptText);
    var hasMTP = /\bMTP\b|多 Token 预测|Multi-Token/i.test(conceptText);
    var isLayerNorm = /LayerNorm/i.test(conceptText) && !/RMSNorm/i.test(conceptText);
    var isLearnedPos = /learned absolute/i.test(attnRaw);
    var isMoE = m.isMoE || /MoE/i.test(decRaw);
    var isProprietary = m.isProprietary;

    // 1. Realistic vramSharePct strictly summing to 100.
    var shares;
    if (isMoE && !isProprietary) {
      shares = isMLA ? [2, 9, 1, 84, 4] : [2, 11, 1, 82, 4];
    } else if (isProprietary) {
      shares = isMoE ? [3, 14, 1, 78, 4] : [5, 25, 1, 63, 6];
    } else if (m.totalB >= 70) {
      shares = [3, 26, 1, 66, 4];
    } else if (m.totalB >= 7) {
      shares = [6, 28, 1, 58, 7];
    } else {
      shares = [14, 25, 2, 47, 12];
    }

    // 2. Attention mechanism & formula tailored to architecture (pure SQX_MATH syntax).
    var attnMech, attnFormula, attnTensor, attnNote;
    if (isRecurrent) {
      attnMech = '纯循环矩阵记忆（mLSTM · 无 KV 缓存）';
      attnFormula = 'C_t = f_t · C_{t−1} + i_t · v_t k_t^T  ;  h_t = o_t ⊙ (C_t q_t / max(|n_t^T q_t|, 1))';
      attnTensor = 'State: (B, L, H, d, d) · 恒定 O(1) 步进显存';
      attnNote = '摒弃 O(N²) 注意力矩阵，以定长矩阵记忆状态承载长序列推理，单 token 额外 KV 为 0 B。';
    } else if (isMLA && isHybridLin) {
      attnMech = '混合线性状态层 + MLA 低秩联合 KV 压缩';
      attnFormula = 'c_{KV} = W_{DKV} · h  ;  S_t = α_t S_{t−1}(I − β_t k_t k_t^T) + β_t v_t k_t^T';
      attnTensor = (mixRaw || 'Linear + MLA') + ' · 单 tok KV ' + (m.kv || '低压缩');
      attnNote = '多数层用线性与 Delta 状态消除 KV 线性增长，保留少量 MLA 全局层锚定长程精确检索。';
    } else if (isMLA) {
      attnMech = /Sparse/i.test(attnRaw) ? 'MLA 低秩压缩 + 原生稀疏注意力' : 'MLA · 多头潜在低秩 KV 压缩';
      attnFormula = 'c_{KV} = W_{DKV} · h  (d_c ≪ n_h · d_h)  ;  K = W_{UK} c_{KV},  V = W_{UV} c_{KV}';
      attnTensor = (mixRaw || 'MLA Layers') + ' · KV ' + (m.kv || '68.6 KiB') + '/tok';
      attnNote = '推理时仅缓存压缩后的低秩潜在向量与解耦 RoPE 键，吸收权重矩阵后 KV 体积较标准 MHA 压低一个数量级。';
    } else if (isHybridLin) {
      attnMech = '混合线性注意力 / SSM + 全局注意力锚点';
      attnFormula = 'S_t = α_t S_{t−1} + β_t v_t k_t^T  |  KV = 2 · L_{global} · n_{kv} · d_h · b';
      attnTensor = (mixRaw || 'Hybrid Mix') + ' · KV ' + (m.kv || '极低');
      attnNote = '线性与状态空间层提供 O(1) 单步内存开销，周期插入的全局注意力层保障长文召回精度。';
    } else if (isMQA) {
      attnMech = 'MQA · 多查询单键值共享' + (isSWA ? ' + 滑窗局部注意力' : '');
      attnFormula = 'KV = 2 · L · 1 · d_h · b  (全 Q 头共用 1 组键值)';
      attnTensor = (mixRaw || 'MQA Stack') + ' · KV ' + (m.kv || '低');
      attnNote = '将所有查询头映射到单组键值头，极限压低 Decode 阶段 HBM KV 搬运带宽压力。';
    } else if (isGQA) {
      attnMech = 'GQA · 分组查询注意力' + (isSWA ? ' + SWA 滑窗' : '') + (hasQKNorm ? ' + QK-Norm' : '');
      attnFormula = 'KV = 2 · L · n_{kv} · d_h · b  ;  AI_{decode} ∝ n_q / n_{kv}';
      attnTensor = (mixRaw || 'GQA Stack') + ' · KV ' + (m.kv || '紧凑');
      attnNote = '每组多个 Q 头复用同一组 KV 头，在保持接近 MHA 表达力的同时将 KV Cache 与带宽需求缩减 g 倍。';
    } else if (isProprietary) {
      attnMech = attnRaw || '闭源旗舰多头 / 稀疏混合注意力（细节未公开）';
      attnFormula = 'Attention(Q, K, V) = softmax(Q K^T / √d_k + M) · V';
      attnTensor = '上下文 ' + ctxLabel + ' · 官方未披露内部头数';
      attnNote = '官方未公开完整权重与头配置（未披露），此处以标准解码器注意力界面呈现。';
    } else {
      attnMech = 'MHA · 标准多头自注意力' + (hasQKNorm ? ' + QK-Norm' : '');
      attnFormula = 'Attention(Q, K, V) = softmax(Q K^T / √d_k + M) · V  ;  KV = 2 · L · n_h · d_h · b';
      attnTensor = (mixRaw || 'MHA Stack') + ' · KV ' + (m.kv || '标准');
      attnNote = '每个查询头配备独立 K/V 投影，表达容量完整，但长序列 KV Cache 占用随层数与头数线性攀升。';
    }

    // 3. FFN / MoE block.
    var ffnMech, ffnFormula, ffnTensor, ffnNote;
    if (isMoE) {
      var ratioStr = m.totalB > 0 ? ((m.activeB / m.totalB) * 100).toFixed(1) + '%' : '稀疏路由';
      ffnMech = 'Sparse MoE · Top-K 稀疏专家前馈' + (m.totalB > 0 ? '（' + m.activeB + 'B / ' + m.totalB + 'B · ' + ratioStr + ' 激活）' : '');
      ffnFormula = 'y = Σ_{i∈TopK} g_i · SwiGLU(E_i(x)) + E_{shared}(x)';
      ffnTensor = m.totalB > 0
        ? '总参 ' + m.total + ' · 单 tok 激活 ' + (m.active || (m.activeB + 'B'))
        : '闭源稀疏 MoE（参数未公开）';
      ffnNote = '将绝大多数参数安放在按 token 动态激活的专家权重中，以极低单步 FLOPs 撬动超大知识容量，但驻留显存由总参数决定。';
    } else if (isLayerNorm) {
      ffnMech = 'Dense GELU MLP 稠密前馈（' + (m.total || '稠密') + '）';
      ffnFormula = 'FFN(x) = GELU(x W_1 + b_1) · W_2 + b_2';
      ffnTensor = '全参激活 ' + (m.total || 'Dense') + ' · 升维比 4×';
      ffnNote = '经典两层全连接 MLP 结构，每次前向均激活全部前馈权重，计算规整且无路由通讯开销。';
    } else {
      ffnMech = 'SwiGLU 门控稠密前馈' + (m.total ? '（' + m.total + ' 全参激活）' : '');
      ffnFormula = 'FFN(x) = (SiLU(x W_{gate}) ⊙ (x W_{up})) · W_{down}';
      ffnTensor = m.totalB > 0
        ? '全参激活 ' + m.total + ' · 三矩阵门控前馈'
        : '闭源前馈主干（参数未公开）';
      ffnNote = '三投影门控 SwiGLU 显著提升同等参数下的语言建模困惑度，是大模型稠密主干的事实标准。';
    }

    // 4. Norm & Residual block.
    var normMech = isLayerNorm
      ? 'Pre-LayerNorm 残差归一化'
      : 'Pre-RMSNorm 残差主干' + (hasQKNorm ? ' + QK-Norm 稳态约束' : '');
    var normFormula = isLayerNorm
      ? 'LN(x) = γ · (x − μ) / √(σ^2 + ε) + β'
      : 'x_{l+1} = x_l + F_l(RMSNorm(x_l))  ;  RMSNorm(x) = γ · x / √(mean(x^2) + ε)';

    // 5. Embed & Head blocks.
    var embedMech = isLearnedPos
      ? '词表嵌入 + 可学习绝对位置编码'
      : (/NoPE/i.test(attnRaw) ? '词表嵌入 + RoPE / NoPE 混合位置编码' : '词表嵌入 + RoPE 旋转位置编码');
    var embedFormula = isLearnedPos
      ? 'h_0 = E_{vocab}[id] + E_{pos}[pos] ∈ ℝ^d'
      : 'h_0 = E_{vocab}[id] ∈ ℝ^d  ;  q_m^T k_n = Re(Σ_{i=0}^{d/2−1} q_{m,i} k_{n,i}^* · e^{j(m−n)θ_i})';

    var headMech = hasMTP ? 'LM Head 词表投影 + MTP 多步预测头' : 'Final Norm + LM Head 输出投影';
    var headFormula = hasMTP
      ? 'p(y_{t+k} | h_t) = softmax(Norm(h_t^{(k)}) · W_{lm}^T)  (k = 1..D_{MTP})'
      : 'p(y_t | y_{<t}) = softmax(RMSNorm(h_L) · W_{lm}^T / T)';

    return [
      {
        id: 'embed',
        tag: 'L0 · EMBED',
        name: '词元嵌入与位置编码',
        mechanism: embedMech,
        tensorHint: '输入 (B, S) → 隐状态 (B, S, d) · 窗口 ' + ctxLabel,
        formula: embedFormula,
        vramSharePct: shares[0],
        note: '将离散词元 ID 映射至高维语义空间并注入序列位置关系，决定长上下文外推与多语种压缩效率。'
      },
      {
        id: 'attn',
        tag: 'L1 · MIXER',
        name: isRecurrent ? '循环矩阵记忆层' : '序列混合 / 注意力层',
        mechanism: attnMech,
        tensorHint: attnTensor,
        formula: attnFormula,
        vramSharePct: shares[1],
        note: attnNote
      },
      {
        id: 'norm',
        tag: 'L2 · NORM',
        name: '归一化与残差通道',
        mechanism: normMech,
        tensorHint: '缩放向量 γ ∈ ℝᵈ · 跨层恒等梯度通道',
        formula: normFormula,
        vramSharePct: shares[2],
        note: '参数占比极低却决定深层训练数值稳定性，Pre-RMSNorm 省去均值平移并将前反向开销压至最低。'
      },
      {
        id: 'ffn',
        tag: isMoE ? 'L3 · MOE FFN' : 'L3 · DENSE FFN',
        name: isMoE ? '稀疏专家前馈层' : '稠密前馈记忆层',
        mechanism: ffnMech,
        tensorHint: ffnTensor,
        formula: ffnFormula,
        vramSharePct: shares[3],
        note: ffnNote
      },
      {
        id: 'head',
        tag: hasMTP ? 'L4 · LM + MTP' : 'L4 · LM HEAD',
        name: '词表投影与采样解码头',
        mechanism: headMech,
        tensorHint: 'Logits: (B, S, V) · Top-p / Temperature 采样',
        formula: headFormula,
        vramSharePct: shares[4],
        note: hasMTP
          ? '除主预测头外并行预测后续多步 token，既提高训练信号密度，又可在推理侧直接驱动投机解码加速。'
          : '将终层隐状态映射回全词表 logits，经数值稳定 Softmax 形成下一 token 概率分布。'
      }
    ];
  }

  /* -------------------- Fallback Datasets (Safe Offline Guard) -------------------- */

  var FALLBACK_MODELS = [
    {
      key: 'deepseek-v3',
      name: 'DeepSeek V3 (671B)',
      company: 'DeepSeek',
      date: '2024-12-26',
      decoder: 'Sparse MoE',
      decoderZh: '稀疏 MoE',
      attention: 'MLA',
      layerMix: '61 MLA',
      total: '671B',
      active: '37B',
      context: '128000',
      kv: '68.6 KiB',
      kvRating: '低',
      summary: '以 671B 总参、37B 激活与 61 层 MLA 确立大参数开源 MoE 范式。',
      detail: '通过稠密前缀层、共享专家与单步多 Token 预测（MTP-1）协同控本。',
      concepts: ['RMSNorm', 'MLA', 'MoE', 'MTP', 'RoPE']
    }
  ];

  /* -------------------- Lazy Cached Normalization -------------------- */

  var _modelsCache = null;
  var _modelByKeyCache = null;
  var _operatorsCache = null;
  var _deckCache = null;
  var _benchmarksCache = null;

  function normalizeModel(raw) {
    var totalB = parseParamsB(raw.total);
    var rawActiveB = parseParamsB(raw.active);
    var activeB = rawActiveB > 0 ? rawActiveB : totalB;
    var contextTokens = parseContextTokens(raw.context);
    var contextLabel = formatContextLabel(contextTokens, raw.context);
    var kvInfo = parseKvInfo(raw.kv);
    var isProprietary = totalB <= 0 || /Proprietary/i.test(raw.decoder || '');
    var isMoE = !isProprietary && totalB > 0 && activeB > 0 && activeB < totalB * 0.99;

    var normalized = {
      key: String(raw.key || ''),
      name: String(raw.name || raw.key || ''),
      company: String(raw.company || 'Other'),
      companyHex: getCompanyHex(raw.company),
      date: String(raw.date || ''),
      decoder: String(raw.decoder || 'Dense'),
      decoderZh: String(raw.decoderZh || raw.decoder || '稠密'),
      attention: String(raw.attention || ''),
      layerMix: String(raw.layerMix || ''),
      total: String(raw.total || (isProprietary ? '未公开' : '')),
      active: String(raw.active || (isProprietary ? '未公开' : (raw.total || ''))),
      totalB: totalB,
      activeB: activeB,
      context: contextLabel,
      contextLabel: contextLabel,
      contextRaw: String(raw.context || ''),
      contextTokens: contextTokens,
      kv: String(raw.kv || (kvInfo.kvUnknown ? '未公开' : '0 B')),
      kvKiB: kvInfo.kvKiB,
      kvRating: String(raw.kvRating || (kvInfo.kvUnknown ? '未公开' : '中')),
      summary: cleanProseText(raw.summary || ''),
      detail: cleanProseText(raw.detail || ''),
      concepts: Array.isArray(raw.concepts) ? raw.concepts.slice() : [],
      img: raw.img || '',
      isProprietary: isProprietary,
      isMoE: isMoE,
      kvUnknown: kvInfo.kvUnknown
    };
    normalized.blocks = buildAnatomyBlocks(normalized);
    return normalized;
  }

  function ensureModels() {
    if (_modelsCache) return _modelsCache;
    var rawList = (global.SQX_KB && Array.isArray(global.SQX_KB.MODELS) && global.SQX_KB.MODELS.length)
      ? global.SQX_KB.MODELS
      : FALLBACK_MODELS;
    var priorityRank = Object.create(null);
    for (var p = 0; p < PRIORITY_FRONTIER_KEYS.length; p++) {
      priorityRank[PRIORITY_FRONTIER_KEYS[p]] = p;
    }
    _modelsCache = rawList.map(normalizeModel).sort(function (a, b) {
      var ra = Object.prototype.hasOwnProperty.call(priorityRank, a.key) ? priorityRank[a.key] : 999;
      var rb = Object.prototype.hasOwnProperty.call(priorityRank, b.key) ? priorityRank[b.key] : 999;
      if (ra !== rb) return ra - rb;
      var dt = String(b.date || '').localeCompare(String(a.date || ''));
      if (dt !== 0) return dt;
      var propDiff = (a.isProprietary ? 1 : 0) - (b.isProprietary ? 1 : 0);
      if (propDiff !== 0) return propDiff;
      return (b.totalB || 0) - (a.totalB || 0);
    });
    _modelByKeyCache = Object.create(null);
    for (var i = 0; i < _modelsCache.length; i++) {
      _modelByKeyCache[_modelsCache[i].key] = _modelsCache[i];
    }
    return _modelsCache;
  }

  function getModels() {
    return ensureModels();
  }

  function getModelByKey(key) {
    ensureModels();
    var k = String(key || '').trim();
    if (k && _modelByKeyCache[k]) return _modelByKeyCache[k];
    if (_modelByKeyCache['deepseek-v3']) return _modelByKeyCache['deepseek-v3'];
    return _modelsCache[0];
  }

  function getFlagshipModels() {
    var all = ensureModels();
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < FLAGSHIP_KEYS.length; i++) {
      var m = _modelByKeyCache[FLAGSHIP_KEYS[i]];
      if (m && !seen[m.key]) {
        out.push(m);
        seen[m.key] = true;
      }
    }
    if (out.length < 6) {
      for (var j = 0; j < all.length && out.length < 6; j++) {
        if (!all[j].isProprietary && !seen[all[j].key]) {
          out.push(all[j]);
          seen[all[j].key] = true;
        }
      }
    }
    return out;
  }

  /* -------------------- Accurate GiB VRAM & Bandwidth Estimator -------------------- */

  function estimateVram(modelKey, opts) {
    var m = getModelByKey(modelKey);
    var cfg = opts || {};
    var weightBits = Number.isFinite(Number(cfg.weightBits)) && Number(cfg.weightBits) > 0 ? Number(cfg.weightBits) : 8;
    var kvBits = Number.isFinite(Number(cfg.kvBits)) && Number(cfg.kvBits) > 0 ? Number(cfg.kvBits) : 16;
    var contextTokens = Math.max(128, Math.round(Number(cfg.contextTokens) || 32768));
    var batchSize = Math.max(1, Math.round(Number(cfg.batchSize) || 4));

    // Undisclosed closed-weight model: return truthful zeroed finite numbers (never fabricate or return NaN).
    if (!m || m.totalB <= 0) {
      return {
        modelKey: m ? m.key : '',
        undisclosed: true,
        totalGiB: 0,
        weightGiB: 0,
        kvGiB: 0,
        actGiB: 0,
        kvPerTokKiB: 0,
        weightPct: 0,
        kvPct: 0,
        actPct: 0,
        gpus: GPU_SPECS.map(function (h) {
          return {
            name: h.name,
            vramGB: h.vramGB,
            minCards: 0,
            tokPerSec: 0,
            headroomGiB: 0
          };
        })
      };
    }

    var wBytes = weightBits / 8;
    var kvScale = kvBits / 16;
    var baseKvKiB = m.kvUnknown ? 128 : m.kvKiB;
    var kvPerTokKiB = baseKvKiB * kvScale;

    var weightGiB = (m.totalB * 1e9 * wBytes) / GIB_BYTES;
    var kvGiB = (kvPerTokKiB * 1024 * contextTokens * batchSize) / GIB_BYTES;
    var actGiB = (weightGiB + kvGiB) * 0.12 + 1.5;
    var totalGiB = weightGiB + kvGiB + actGiB;

    var rawWeightPct = (weightGiB / totalGiB) * 100;
    var rawKvPct = (kvGiB / totalGiB) * 100;
    var weightPct = +rawWeightPct.toFixed(1);
    var kvPct = +rawKvPct.toFixed(1);
    var actPct = +Math.max(0, 100 - weightPct - kvPct).toFixed(1);

    // MoE concurrent active expert union scaling for decode bandwidth.
    var isMoE = m.activeB > 0 && m.activeB < m.totalB * 0.999;
    var pAct = Math.min(0.95, m.activeB / Math.max(m.totalB, 1e-6));
    var effActiveB = isMoE
      ? m.activeB + (m.totalB - m.activeB) * (1 - Math.pow(1 - pAct, Math.max(0, batchSize - 1)))
      : (m.activeB || m.totalB);

    var activeReadGiB = (effActiveB * 1e9 * wBytes) / GIB_BYTES + kvGiB;
    var activeReadGB = activeReadGiB * GIB_TO_GB;

    var gpus = GPU_SPECS.map(function (h) {
      var cards = Math.ceil(totalGiB / (h.vramGB * 0.96));
      if (cards <= 1) cards = 1;
      else if (cards <= 2) cards = 2;
      else if (cards <= 4) cards = 4;
      else if (cards <= 8) cards = 8;
      else cards = Math.ceil(cards / 8) * 8;

      var cap = cards * h.vramGB;
      var headroomGiB = +(cap - totalGiB).toFixed(1);
      var isMultiNode = cards > 8;
      var tpCards = Math.min(cards, 8);
      var utilFactor = h.pcie
        ? (cards === 1 ? 0.72 : cards <= 4 ? 0.56 : isMultiNode ? 0.38 : 0.45)
        : (cards === 1 ? 0.72 : cards <= 4 ? 0.68 : isMultiNode ? 0.52 : 0.62);
      var effBw = h.bw * utilFactor * tpCards;
      var tpotMs = (activeReadGB / Math.max(effBw, 1)) * 1000;
      var tokPerSec = Math.max(1, Math.round(1000 / Math.max(tpotMs, 0.5)));

      return {
        name: h.name,
        vramGB: h.vramGB,
        minCards: cards,
        tokPerSec: tokPerSec,
        headroomGiB: headroomGiB
      };
    });

    return {
      modelKey: m.key,
      kvAssumed: Boolean(m.kvUnknown),
      effActiveB: +effActiveB.toFixed(1),
      totalGiB: +totalGiB.toFixed(1),
      weightGiB: +weightGiB.toFixed(1),
      kvGiB: +kvGiB.toFixed(2),
      actGiB: +actGiB.toFixed(1),
      kvPerTokKiB: +kvPerTokKiB.toFixed(2),
      weightPct: weightPct,
      kvPct: kvPct,
      actPct: actPct,
      gpus: gpus
    };
  }

  /* -------------------- Benchmarks Leaderboard -------------------- */

  function ensureBenchmarks() {
    if (_benchmarksCache) return _benchmarksCache;
    var bd = global.SQX_BENCHMARKS_DATA;
    if (!bd || !Array.isArray(bd.models)) {
      _benchmarksCache = [];
      return _benchmarksCache;
    }
    var orgs = bd.orgs || {};
    _benchmarksCache = bd.models.map(function (m) {
      var scores = m.s || {};
      var orgObj = orgs[m.o] || null;
      var orgName = (orgObj && (orgObj.zh || orgObj.name)) || m.o || 'Other';
      var hex = getCompanyHex(m.o || orgName);
      return {
        key: String(m.k || ''),
        name: String(m.n || m.k || ''),
        org: orgName,
        orgHex: hex,
        date: String(m.dt || ''),
        openWeight: Boolean(m.ow),
        eci: scores.eci && Number.isFinite(scores.eci.v) ? scores.eci.v : null,
        gpqa: scores.gpqa_diamond && Number.isFinite(scores.gpqa_diamond.v) ? scores.gpqa_diamond.v : null,
        frontierMath: scores.frontiermath && Number.isFinite(scores.frontiermath.v) ? scores.frontiermath.v : null
      };
    }).sort(function (a, b) {
      var ae = a.eci != null ? a.eci : -1;
      var be = b.eci != null ? b.eci : -1;
      if (be !== ae) return be - ae;
      var ag = a.gpqa != null ? a.gpqa : -1;
      var bg = b.gpqa != null ? b.gpqa : -1;
      if (bg !== ag) return bg - ag;
      return String(b.date).localeCompare(String(a.date));
    });
    return _benchmarksCache;
  }

  function getBenchmarks(limit) {
    var all = ensureBenchmarks();
    var n = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Math.floor(Number(limit)) : 20;
    return all.slice(0, n);
  }

  /* -------------------- Operators (18 Hand-Coding Problems) -------------------- */

  function getOperators() {
    if (_operatorsCache) return _operatorsCache;
    var arena = global.SQX_ARENA_DATA;
    var problems = arena && Array.isArray(arena.PROBLEMS) ? arena.PROBLEMS : [];
    _operatorsCache = problems.map(function (p) {
      return {
        slug: String(p.slug || ''),
        no: Number(p.no || 0),
        title: cleanProseText(p.title || ''),
        subtitle: cleanProseText(p.subtitle || ''),
        difficulty: String(p.difficulty || 'medium'),
        tier: String(p.tier || 'free'),
        estMins: Number(p.estMins || 15),
        problemDesc: cleanProseText(p.problemDesc || ''),
        formulas: (Array.isArray(p.formulas) ? p.formulas : []).map(formatFormulaForMath),
        tensorContract: (Array.isArray(p.tensorContract) ? p.tensorContract : []).map(function (tc) {
          return {
            name: String(tc.name || ''),
            shape: String(tc.shape || ''),
            desc: cleanProseText(tc.desc || '')
          };
        }),
        starterCode: String(p.starterCode || ''),
        hints: (Array.isArray(p.hints) ? p.hints : []).map(cleanProseText),
        kernelDiffs: (Array.isArray(p.kernelDiffs) ? p.kernelDiffs : []).map(function (kd) {
          return {
            tag: String(kd.tag || ''),
            title: cleanProseText(kd.title || ''),
            teaching: cleanProseText(kd.teaching || ''),
            production: cleanProseText(kd.production || ''),
            gain: cleanProseText(kd.gain || '')
          };
        })
      };
    });
    return _operatorsCache;
  }

  /* -------------------- Tactile Deck Cards (Dilemma / Interview / Operator) -------------------- */

  var SCENARIO_DOMAIN_META = {
    architecture: { label: '架构两难', hex: '#3961DF' },
    training: { label: '训练排障', hex: '#7048D6' },
    serving: { label: '推理部署', hex: '#139271' },
    systems: { label: '系统工程', hex: '#D4881A' }
  };

  var SCENARIO_SHORT_TITLES = {
    'sc-a1': '70B 模型 MHA → 8KV GQA 算术强度',
    'sc-a2': 'MoE 无辅助损失负载均衡与偏置边界',
    'sc-a3': '3:1 混合线性与全注意力权衡',
    'sc-a4': 'RoPE 长窗外推崩塌与 YaRN 机制',
    'sc-a5': '多词元预测（MTP）训练与推理复用',
    'sc-a6': '原生分辨率 ViT 动态视觉词元权衡',
    'sc-t1': '8B 轻量底座的 Chinchilla 过训练权衡',
    'sc-t2': 'GRPO 全对全错批与长度膨胀治理',
    'sc-t3': '32B 法务 LoRA 过拟合与通用退化',
    'sc-t4': '离线 DPO 分布偏移与在线 RL 演进',
    'sc-t5': '大规模 FP8 细粒度分块缩放与主权重',
    'sc-t6': 'RLVR 符号判题器收益与工程边界',
    'sc-s1': '时间戳破坏 Prefix Cache 命中归零',
    'sc-s2': '70B 双卡 H100 长文并发 OOM 算账',
    'sc-s3': '64K 长文 Prefill 阻塞短对话 TPOT',
    'sc-s4': '高并发 Batch=64 下投机解码吞吐倒挂',
    'sc-s5': '600B MoE 长文部署：MLA vs GQA-8',
    'sc-s6': 'W4A16 量化推理掉点与高并发权衡',
    'sc-y1': '纯稠密检索漏召精确报错码治理',
    'sc-y2': '间接提示注入与高危退款工具防线',
    'sc-y3': 'Text-to-SQL 选型：盲测偏好 vs 执行率',
    'sc-y4': '编码 Agent 长程上下文腐化与防失忆',
    'sc-y5': 'Cons@64 工具评测与单次 Pass@1 口径',
    'sc-y6': '35K 固定规范：切片 RAG vs 前缀缓存'
  };

  var SCENARIO_FORMULAS = {
    'sc-a1': 'KV_{GQA} = 2 · L · n_{kv} · d_h · b  ;  AI_{decode} = n_q / n_{kv} = 8 FLOPs/B',
    'sc-a2': "s'_{i,t} = s_{i,t} + b_i  (Top-K 选拔)  ;  b_i ← b_i + γ · sign(c̄ − c_i)",
    'sc-a3': 'S_t = α_t S_{t−1}(I − β_t k_t k_t^T) + β_t v_t k_t^T  ;  KV_{3:1} = 0.25 · KV_{full}',
    'sc-a4': 'θ_i = b^{−2i/d}  ;  q_m^T k_n = Re(Σ_{i=0}^{d/2−1} q_{m,i} k_{n,i}^* · e^{j(m−n)θ_i})',
    'sc-a5': 'p(y_{t+k} | h_t) = softmax(Norm(h_t^{(k)}) · W_{lm}^T)  (k = 1..D_{MTP})',
    'sc-a6': 'N_{vis} = (H / P) × (W / P) / r_{merge}',
    'sc-t1': 'L(N, D) = E + A / N^α + B / D^β  ;  D_{Chinchilla} ≈ 20 N',
    'sc-t2': 'A_i = (r_i − mean(r_{1..G})) / std(r_{1..G})  (std = 0 ⇒ 零策略梯度)',
    'sc-t3': "W' = W_0 + (α / r) · B A  (r ≪ d)",
    'sc-t4': 'L_{DPO}(θ) = −𝔼[log σ(β log(π_θ(y_w|x)/π_{ref}(y_w|x)) − β log(π_θ(y_l|x)/π_{ref}(y_l|x)))]',
    'sc-t5': 'x_q = clip(round(x / s), −q_{max}, q_{max})  ;  s = max(|X_{tile}|) / q_{max}',
    'sc-s1': 'TTFT_{eff} ≈ (1 − r_{hit}) · TTFT_{full} + KV_{hit} / BW_{tier}',
    'sc-s2': 'KV_{seq} = S · kv_{tok} = 32,768 × 320 KiB = 10.0 GiB/路',
    'sc-s3': 'T_{step} = max(T_{compute}(C_{prefill} + B_{dec}), T_{mem}(W + KV_{all}))',
    'sc-s4': 'E[tokens / step] = (1 − α^{γ+1}) / (1 − α)  ;  AI_{decode} = 2 B / b',
    'sc-s5': 'KV_{MLA} = L(d_c + d_r) S b = 8.58 GiB  ≪  KV_{GQA} = 60.0 GiB',
    'sc-s6': 'TFLOPS_{FP8} = 1,979  ≈  2 × TFLOPS_{FP16} (989)',
    'sc-y1': 'Score_{RRF}(d) = Σ_{m∈M} 1 / (k + rank_{m}(d))  (k = 60)',
    'sc-y4': 'SignalRatio(t) = Tokens_{relevant}(t) / (Tokens_{sys} + Σ_{i=1}^t (Call_{i} + Obs_{i}))',
    'sc-y6': 'P_{in,eff} = P_{in} · [1 − h(1 − d)]'
  };

  var CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  function parseDilemmaExplanation(rawWhy) {
    var clean = cleanProseText(rawWhy || '').replace(/\s+/g, ' ').trim();
    if (!clean) {
      return {
        answerBody: '',
        rubricPoints: ['核心机理：请结合工程资源与系统约束权衡决策。', '排障要点：逐项核对时间复杂度、显存上限与并行通信边界。']
      };
    }

    var splitMatch = clean.match(/([\s\S]*?)(?:。|\.)?\s*(干扰项\s*[A-D][\s\S]*)$/);
    var coreText = splitMatch ? splitMatch[1].trim() : clean;
    var distText = splitMatch ? splitMatch[2].trim() : '';

    if (coreText && !/[。！!?？]$/.test(coreText)) {
      coreText += '。';
    }

    var rubricPoints = [];
    var coreClauses = coreText
      .replace(/[。！!]+$/, '')
      .split(/[；。]/)
      .map(function (c) { return c.trim(); })
      .filter(Boolean);

    if (coreClauses.length) {
      rubricPoints.push('核心机理：' + coreClauses[0]);
    }

    var distPoints = [];
    if (distText) {
      var rawDistChunks = distText
        .replace(/[。！!]+$/, '')
        .split('；')
        .map(function (c) { return c.trim(); })
        .filter(Boolean);
      for (var d = 0; d < rawDistChunks.length; d++) {
        var chunk = rawDistChunks[d];
        var mLead = chunk.match(/^(?:干扰项\s*)?([A-D](?:[/、与和][A-D])*)\s*[：:]?\s*([\s\S]+)$/);
        if (mLead) {
          distPoints.push('干扰项 ' + mLead[1] + '：' + mLead[2].trim());
        } else {
          distPoints.push(chunk.indexOf('干扰项') === 0 ? chunk : ('排除要点：' + chunk));
        }
      }
    }

    if (coreClauses.length > 1 && distPoints.length < 2) {
      rubricPoints.push('工程推论：' + coreClauses.slice(1).join('；'));
    }

    for (var i = 0; i < distPoints.length; i++) {
      rubricPoints.push(distPoints[i]);
    }

    if (rubricPoints.length < 2 && coreClauses.length > 1) {
      rubricPoints.push('补充依据：' + coreClauses[1]);
    }

    return {
      answerBody: coreText,
      rubricPoints: rubricPoints
    };
  }

  var DIFF_ZH = {
    easy: '基础',
    medium: '进阶',
    hard: '硬核'
  };

  function makeScenarioTitle(s, domainLabel, idx) {
    if (s && s.shortTitle) return cleanProseText(s.shortTitle).trim();
    if (s && s.title) return cleanProseText(s.title).trim();
    if (s && s.id && SCENARIO_SHORT_TITLES[s.id]) {
      return SCENARIO_SHORT_TITLES[s.id];
    }
    var clean = cleanProseText((s && s.q) || '').replace(/\s+/g, ' ').trim();
    var terms = clean.match(/[A-Za-z][A-Za-z0-9./+-]{1,14}/g);
    if (terms && terms.length) {
      var uniq = [];
      for (var i = 0; i < terms.length && uniq.length < 2; i++) {
        if (uniq.indexOf(terms[i]) === -1) uniq.push(terms[i]);
      }
      return domainLabel + '：' + uniq.join(' 与 ') + '权衡';
    }
    return domainLabel + '实战研判 #' + (idx + 1);
  }

  function resolveCompaniesHex(companies, fallbackHex) {
    if (Array.isArray(companies)) {
      for (var i = 0; i < companies.length; i++) {
        var h = getCompanyHex(companies[i]);
        if (h !== '#424245') return h;
      }
    }
    return fallbackHex || '#424245';
  }

  function buildDeckCache() {
    if (_deckCache) return _deckCache;

    // 1. Dilemma cards from SQX_LEARNING_DATA.SCENARIO_BANK
    var dilemmas = [];
    var scenarios = (global.SQX_LEARNING_DATA && Array.isArray(global.SQX_LEARNING_DATA.SCENARIO_BANK))
      ? global.SQX_LEARNING_DATA.SCENARIO_BANK : [];
    for (var i = 0; i < scenarios.length; i++) {
      var s = scenarios[i];
      var meta = SCENARIO_DOMAIN_META[s.domain] || { label: '工程两难', hex: '#3961DF' };
      var choices = (Array.isArray(s.opts) ? s.opts : []).map(cleanProseText);
      var correctIdx = Number.isInteger(s.a) ? s.a : 0;
      var correctOpt = choices[correctIdx] || '';
      var letter = CHOICE_LETTERS[correctIdx] || '';
      var parsedWhy = parseDilemmaExplanation(s.why);
      var rawFormula = (s.id && SCENARIO_FORMULAS[s.id]) ? SCENARIO_FORMULAS[s.id] : '';
      dilemmas.push({
        id: 'dilemma:' + String(s.id || ('sc-' + i)),
        category: 'dilemma',
        badge: meta.label + (s.level ? ' · ' + s.level : ''),
        companyHex: meta.hex,
        title: makeScenarioTitle(s, meta.label, i),
        prompt: cleanProseText(s.q || ''),
        choices: choices,
        correctIdx: correctIdx,
        answerTitle: correctOpt
          ? ('正解' + (letter ? ' ' + letter : '') + '：' + correctOpt)
          : '标准工程研判',
        answerBody: parsedWhy.answerBody,
        rubricPoints: parsedWhy.rubricPoints,
        formula: rawFormula ? formatFormulaForMath(rawFormula) : '',
        sourceLabel: '三七弦 · 工程实战情景题库'
      });
    }

    // 2. Interview cards from SQX_INTERVIEWS_DATA.QUESTIONS
    var interviews = [];
    var ivData = global.SQX_INTERVIEWS_DATA;
    var ivDomains = Object.create(null);
    if (ivData && Array.isArray(ivData.DOMAINS)) {
      for (var d = 0; d < ivData.DOMAINS.length; d++) {
        ivDomains[ivData.DOMAINS[d].id] = ivData.DOMAINS[d];
      }
    }
    var questions = (ivData && Array.isArray(ivData.QUESTIONS)) ? ivData.QUESTIONS : [];
    for (var j = 0; j < questions.length; j++) {
      var q = questions[j];
      var dom = ivDomains[q.domain] || { short: '核心面试', accent: '#0E84A2' };
      var diffLabel = DIFF_ZH[q.difficulty] || '进阶';
      var coList = Array.isArray(q.companies) ? q.companies : [];
      interviews.push({
        id: 'interview:' + String(q.id || ('iv-' + j)),
        category: 'interview',
        badge: dom.short + ' · ' + diffLabel,
        companyHex: resolveCompaniesHex(coList, dom.accent || '#0E84A2'),
        title: cleanProseText(q.title || ''),
        prompt: cleanProseText(q.blindPrompt || q.title || ''),
        answerTitle: '高频面试核心采分点',
        answerBody: cleanProseText(q.coreAnswer || ''),
        rubricPoints: (Array.isArray(q.rubricPoints) ? q.rubricPoints : []).map(cleanProseText),
        formula: formatFormulaForMath(q.formula || ''),
        sourceLabel: '大厂面经 · ' + (coList.length ? coList.slice(0, 2).join(' / ') : dom.short)
      });
    }

    // 3. Operator cards from SQX_ARENA_DATA.PROBLEMS
    var operators = [];
    var rawOps = (global.SQX_ARENA_DATA && Array.isArray(global.SQX_ARENA_DATA.PROBLEMS))
      ? global.SQX_ARENA_DATA.PROBLEMS : [];
    for (var k = 0; k < rawOps.length; k++) {
      var p = rawOps[k];
      var contractSummary = (Array.isArray(p.tensorContract) ? p.tensorContract : [])
        .slice(0, 3)
        .map(function (tc) { return tc.name + ': ' + tc.shape; })
        .join('  ·  ');
      var promptText = cleanProseText(p.problemDesc || '');
      if (contractSummary) {
        promptText += '\n张量契约：' + contractSummary;
      }
      var diffZh = DIFF_ZH[p.difficulty] || '进阶';
      var bodyParts = [];
      if (p.complexityNote) bodyParts.push(cleanProseText(p.complexityNote));
      if (Array.isArray(p.kernelDiffs) && p.kernelDiffs[0]) {
        bodyParts.push('生产内核差异：' + cleanProseText(p.kernelDiffs[0].production));
      }
      var ansBody = bodyParts.join('\n') || (Array.isArray(p.hints) ? p.hints.map(cleanProseText).join('\n') : '');
      var formulasStr = (Array.isArray(p.formulas) ? p.formulas : []).map(formatFormulaForMath).join('  |  ');

      operators.push({
        id: 'operator:' + String(p.slug || ('op-' + k)),
        category: 'operator',
        badge: '算子 #' + String(p.no || (k + 1)).padStart(2, '0') + ' · ' + diffZh,
        companyHex: resolveCompaniesHex(p.companies, '#3961DF'),
        title: cleanProseText(p.title || ''),
        prompt: promptText,
        answerTitle: '手撕实现要点与内核演进',
        answerBody: ansBody,
        rubricPoints: (Array.isArray(p.hints) ? p.hints : []).map(cleanProseText),
        formula: formulasStr,
        sourceLabel: '算子判题台 · ' + cleanProseText(p.subtitle || p.slug || '')
      });
    }

    // Interleave all categories round-robin for varied swipe sessions.
    var all = [];
    var maxLen = Math.max(dilemmas.length, interviews.length, operators.length);
    for (var r = 0; r < maxLen; r++) {
      if (r < dilemmas.length) all.push(dilemmas[r]);
      if (r < interviews.length) all.push(interviews[r]);
      if (r < operators.length) all.push(operators[r]);
    }

    _deckCache = {
      all: all,
      dilemma: dilemmas,
      interview: interviews,
      operator: operators
    };
    return _deckCache;
  }

  function getDeckCards(category) {
    var cache = buildDeckCache();
    var key = String(category || 'all').toLowerCase();
    if (key === 'dilemma' || key === 'interview' || key === 'operator') {
      return cache[key].slice();
    }
    return cache.all.slice();
  }

  /* -------------------- Unified Fast Fuzzy Search (Max 16 Results) -------------------- */

  var QUICK_ACTIONS = [
    {
      id: 'action:vram-lab',
      title: '打开显存与带宽实验室',
      subtitle: '调节权重精度、KV 量化、上下文与并发路数实时算账',
      meta: 'LAB · VRAM',
      hex: '#3961DF',
      keywords: 'vram memory gpu 显存 计算器 带宽 lab h100 h200 4090',
      payload: { action: 'open-lab', modelKey: 'deepseek-v3' }
    },
    {
      id: 'action:swipe-deck',
      title: '进入手势闪卡刷题模式',
      subtitle: '右滑吃透、左滑复盘：86 道真实情景、面经与算子卡',
      meta: 'DECK · 86 CARDS',
      hex: '#139271',
      keywords: 'deck swipe cards 闪卡 刷题 面试 情景 复习',
      payload: { action: 'open-deck' }
    },
    {
      id: 'action:operators',
      title: '浏览 18 道大模型核心算子手撕题',
      subtitle: 'SDPA、RoPE、GQA、MLA、MoE Router、FlashAttention、DPO/GRPO',
      meta: 'ARENA · 18 OPS',
      hex: '#7048D6',
      keywords: 'arena operator 手撕 算子 pytorch triton cuda code',
      payload: { action: 'open-operators' }
    },
    {
      id: 'action:benchmarks',
      title: '查看前沿模型评测总榜',
      subtitle: 'ECI 综合指数、GPQA Diamond 与 FrontierMath 实测对照',
      meta: 'BENCHMARKS',
      hex: '#D4881A',
      keywords: 'benchmark leaderboard 榜单 评测 eci gpqa frontiermath 排行',
      payload: { action: 'open-benchmarks' }
    },
    {
      id: 'action:toggle-sound',
      title: '切换原生触觉丝弦微音效',
      subtitle: '默认静音，开启后在刻度吸附与滑卡提交时触发轻柔丝弦反馈',
      meta: 'PREF · SFX',
      hex: '#0E84A2',
      keywords: 'sound audio sfx haptics 音效 声音 静音 触觉',
      payload: { action: 'toggle-sound' }
    }
  ];

  function scoreText(queryLower, tokens, primary, secondary) {
    var p = String(primary || '').toLowerCase();
    var sec = String(secondary || '').toLowerCase();
    var combined = p + ' ' + sec;

    for (var t = 0; t < tokens.length; t++) {
      if (combined.indexOf(tokens[t]) === -1) return 0;
    }

    var score = 10;
    if (p === queryLower) score += 120;
    else if (p.indexOf(queryLower) === 0) score += 80;
    else if (p.indexOf(queryLower) !== -1) score += 50;
    else if (sec.indexOf(queryLower) !== -1) score += 25;

    for (var i = 0; i < tokens.length; i++) {
      if (p.indexOf(tokens[i]) !== -1) score += 12;
    }
    return score;
  }

  function searchAll(query) {
    var raw = String(query || '').trim();
    var models = ensureModels();
    var ops = getOperators();
    var deck = buildDeckCache();
    var benchmarks = ensureBenchmarks();

    if (!raw) {
      var quick = [];
      for (var qa = 0; qa < QUICK_ACTIONS.length; qa++) {
        var act = QUICK_ACTIONS[qa];
        quick.push({
          type: 'action',
          id: act.id,
          title: act.title,
          subtitle: act.subtitle,
          meta: act.meta,
          hex: act.hex,
          payload: act.payload
        });
      }
      var flagships = getFlagshipModels();
      for (var fm = 0; fm < flagships.length && quick.length < 11; fm++) {
        var f = flagships[fm];
        quick.push({
          type: 'model',
          id: f.key,
          title: f.name,
          subtitle: f.company + ' · ' + f.decoderZh + ' · ' + f.attention,
          meta: f.total + (f.kv && f.kv !== '未公开' ? ' · ' + f.kv : ''),
          hex: f.companyHex,
          payload: f
        });
      }
      for (var opi = 0; opi < ops.length && quick.length < 15; opi++) {
        var op0 = ops[opi];
        quick.push({
          type: 'operator',
          id: op0.slug,
          title: op0.title,
          subtitle: op0.subtitle,
          meta: '#' + String(op0.no).padStart(2, '0') + ' · ' + op0.difficulty,
          hex: '#3961DF',
          payload: op0
        });
      }
      return quick.slice(0, 16);
    }

    var qLower = raw.toLowerCase();
    var tokens = qLower.split(/\s+/).filter(Boolean);
    var scored = [];

    // 1. Quick actions
    for (var a = 0; a < QUICK_ACTIONS.length; a++) {
      var actItem = QUICK_ACTIONS[a];
      var sAct = scoreText(qLower, tokens, actItem.title, actItem.subtitle + ' ' + actItem.keywords);
      if (sAct > 0) {
        scored.push({
          score: sAct + 5,
          item: {
            type: 'action',
            id: actItem.id,
            title: actItem.title,
            subtitle: actItem.subtitle,
            meta: actItem.meta,
            hex: actItem.hex,
            payload: actItem.payload
          }
        });
      }
    }

    // 2. Models (154)
    for (var i = 0; i < models.length; i++) {
      var m = models[i];
      var secM = m.key + ' ' + m.company + ' ' + m.attention + ' ' + m.decoder + ' ' + m.decoderZh + ' ' + m.layerMix + ' ' + m.concepts.join(' ') + ' ' + m.summary;
      var sM = scoreText(qLower, tokens, m.name + ' ' + m.key, secM);
      if (sM > 0) {
        scored.push({
          score: sM + (m.isProprietary ? 0 : 4),
          item: {
            type: 'model',
            id: m.key,
            title: m.name,
            subtitle: m.company + ' · ' + m.decoderZh + ' · ' + (m.attention || m.layerMix),
            meta: (m.total || '闭源') + (m.kvKiB > 0 ? ' · ' + m.kv : ''),
            hex: m.companyHex,
            payload: m
          }
        });
      }
    }

    // 3. Operators (18)
    for (var j = 0; j < ops.length; j++) {
      var op = ops[j];
      var secO = op.slug + ' ' + op.subtitle + ' ' + op.problemDesc + ' ' + op.formulas.join(' ');
      var sO = scoreText(qLower, tokens, op.title + ' ' + op.slug, secO);
      if (sO > 0) {
        scored.push({
          score: sO + 6,
          item: {
            type: 'operator',
            id: op.slug,
            title: op.title,
            subtitle: op.subtitle || op.slug,
            meta: '算子 #' + String(op.no).padStart(2, '0') + ' · ' + (DIFF_ZH[op.difficulty] || op.difficulty),
            hex: '#7048D6',
            payload: op
          }
        });
      }
    }

    // 4. Interviews (44)
    var ivs = deck.interview;
    for (var k = 0; k < ivs.length; k++) {
      var iv = ivs[k];
      var secI = iv.badge + ' ' + iv.prompt + ' ' + iv.answerBody + ' ' + iv.formula + ' ' + iv.sourceLabel;
      var sI = scoreText(qLower, tokens, iv.title, secI);
      if (sI > 0) {
        scored.push({
          score: sI + 3,
          item: {
            type: 'interview',
            id: iv.id,
            title: iv.title,
            subtitle: iv.badge + ' · ' + iv.sourceLabel,
            meta: '面经精讲',
            hex: iv.companyHex,
            payload: iv
          }
        });
      }
    }

    // 5. Benchmarks (top 120)
    var benchCap = Math.min(benchmarks.length, 120);
    for (var b = 0; b < benchCap; b++) {
      var bm = benchmarks[b];
      var sB = scoreText(qLower, tokens, bm.name + ' ' + bm.key, bm.org + ' ' + bm.date + (bm.openWeight ? ' open weight 开源' : ''));
      if (sB > 0) {
        scored.push({
          score: sB,
          item: {
            type: 'benchmark',
            id: bm.key,
            title: bm.name,
            subtitle: bm.org + ' · ' + bm.date + (bm.openWeight ? ' · 开源权重' : ' · 闭源'),
            meta: bm.eci != null ? 'ECI ' + bm.eci.toFixed(1) : (bm.gpqa != null ? 'GPQA ' + bm.gpqa.toFixed(1) + '%' : '榜单'),
            hex: bm.orgHex,
            payload: bm
          }
        });
      }
    }

    scored.sort(function (a, b) { return b.score - a.score; });

    // Balance results so top hits across types remain visible within max 16.
    var results = [];
    var seenKey = Object.create(null);
    for (var r = 0; r < scored.length && results.length < 16; r++) {
      var entry = scored[r].item;
      var dedupeKey = entry.type + '::' + entry.id;
      if (seenKey[dedupeKey]) continue;
      seenKey[dedupeKey] = true;
      results.push(entry);
    }
    return results;
  }

  /* -------------------- LocalStorage Progress Persistence -------------------- */

  function todayStr() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function daysBetween(isoA, isoB) {
    if (!isoA || !isoB) return 999;
    var ta = Date.parse(isoA + 'T00:00:00Z');
    var tb = Date.parse(isoB + 'T00:00:00Z');
    if (!Number.isFinite(ta) || !Number.isFinite(tb)) return 999;
    return Math.round((tb - ta) / 86400000);
  }

  function defaultProgress() {
    return {
      masteredIds: [],
      reviewIds: [],
      streakDays: 0,
      todayDone: 0,
      notes: {},
      _lastDate: ''
    };
  }

  function loadProgressRaw() {
    var state = defaultProgress();
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(PROGRESS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.masteredIds)) state.masteredIds = parsed.masteredIds.map(String);
            if (Array.isArray(parsed.reviewIds)) state.reviewIds = parsed.reviewIds.map(String);
            if (Number.isFinite(Number(parsed.streakDays))) state.streakDays = Math.max(0, Math.floor(Number(parsed.streakDays)));
            if (Number.isFinite(Number(parsed.todayDone))) state.todayDone = Math.max(0, Math.floor(Number(parsed.todayDone)));
            if (parsed.notes && typeof parsed.notes === 'object' && !Array.isArray(parsed.notes)) {
              state.notes = Object.assign({}, parsed.notes);
            }
            if (typeof parsed._lastDate === 'string') state._lastDate = parsed._lastDate;
          }
        }
      }
    } catch (_err) {
      // Fall back cleanly if storage is unavailable or corrupted.
    }

    var today = todayStr();
    if (state._lastDate && state._lastDate !== today) {
      var gap = daysBetween(state._lastDate, today);
      state.todayDone = 0;
      if (gap > 1) {
        state.streakDays = 0;
      }
    }
    return state;
  }

  var _progressState = loadProgressRaw();

  function snapshotProgress() {
    return {
      masteredIds: _progressState.masteredIds.slice(),
      reviewIds: _progressState.reviewIds.slice(),
      streakDays: _progressState.streakDays,
      todayDone: _progressState.todayDone,
      notes: Object.assign({}, _progressState.notes)
    };
  }

  function persistAndNotify() {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(PROGRESS_KEY, JSON.stringify(_progressState));
      }
    } catch (_err) {
      // Ignore storage quota errors.
    }
    var snap = snapshotProgress();
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-native-progress', { detail: snap }));
      }
    } catch (_err) {
      // Ignore non-DOM environments.
    }
    return snap;
  }

  function touchActivityToday() {
    var today = todayStr();
    if (_progressState._lastDate !== today) {
      var gap = daysBetween(_progressState._lastDate, today);
      if (_progressState._lastDate && gap === 1) {
        _progressState.streakDays = Math.max(1, _progressState.streakDays + 1);
      } else {
        _progressState.streakDays = Math.max(1, _progressState.streakDays || 1);
      }
      _progressState._lastDate = today;
      _progressState.todayDone = 0;
    } else if (_progressState.streakDays < 1) {
      _progressState.streakDays = 1;
    }
  }

  function getProgress() {
    return snapshotProgress();
  }

  function markCard(id, status) {
    var cardId = String(id || '').trim();
    if (!cardId) return snapshotProgress();

    var hadMastered = _progressState.masteredIds.indexOf(cardId) !== -1;
    var hadReview = _progressState.reviewIds.indexOf(cardId) !== -1;

    _progressState.masteredIds = _progressState.masteredIds.filter(function (x) { return x !== cardId; });
    _progressState.reviewIds = _progressState.reviewIds.filter(function (x) { return x !== cardId; });

    if (status === 'mastered') {
      touchActivityToday();
      _progressState.masteredIds.push(cardId);
      if (!hadMastered && !hadReview) {
        _progressState.todayDone += 1;
      }
    } else if (status === 'review') {
      touchActivityToday();
      _progressState.reviewIds.push(cardId);
      if (!hadMastered && !hadReview) {
        _progressState.todayDone += 1;
      }
    } else if (status === 'undo') {
      if ((hadMastered || hadReview) && _progressState.todayDone > 0) {
        _progressState.todayDone -= 1;
      }
    }

    return persistAndNotify();
  }

  function saveNote(key, text) {
    var noteKey = String(key || '').trim();
    if (!noteKey) return snapshotProgress();
    var clean = text == null ? '' : String(text);
    if (!clean.trim()) {
      delete _progressState.notes[noteKey];
    } else {
      _progressState.notes[noteKey] = clean;
    }
    return persistAndNotify();
  }

  /* -------------------- Cross-Module Model Relations (Operators & Stories) -------------------- */

  var STORY_COMPANY_LABELS = {
    openai: 'OpenAI',
    anthropic: 'Anthropic',
    google: 'Google',
    meta: 'Meta',
    deepseek: 'DeepSeek',
    alibaba: 'Alibaba / Qwen',
    xai: 'xAI'
  };

  function canonicalStoryCompany(companyName) {
    var s = String(companyName || '').trim().toLowerCase();
    if (!s) return '';
    if (s.indexOf('openai') !== -1) return 'openai';
    if (s.indexOf('anthropic') !== -1 || s.indexOf('claude') !== -1) return 'anthropic';
    if (s.indexOf('google') !== -1 || s.indexOf('deepmind') !== -1 || s.indexOf('gemini') !== -1) return 'google';
    if (s.indexOf('meta') !== -1 || s.indexOf('llama') !== -1) return 'meta';
    if (s.indexOf('deepseek') !== -1) return 'deepseek';
    if (s.indexOf('alibaba') !== -1 || s.indexOf('qwen') !== -1 || s.indexOf('通义') !== -1) return 'alibaba';
    if (s === 'xai' || s.indexOf('xai') !== -1 || s.indexOf('grok') !== -1) return 'xai';
    return '';
  }

  function getRelatedForModel(modelKey) {
    var m = getModelByKey(modelKey);
    if (!m) return { operators: [], stories: [] };

    var textBlob = [
      m.key, m.name, m.company, m.decoder, m.attention, m.layerMix,
      m.summary, m.detail, (m.concepts || []).join(' ')
    ].join(' ');

    var isMLA = /\bMLA\b|Multi-head Latent/i.test(m.attention + ' ' + m.layerMix);
    var isMoE = m.isMoE || /MoE/i.test(m.decoder);
    var isGQA = /\bGQA\b|\bMQA\b|Grouped|Multi-query/i.test(m.attention + ' ' + m.layerMix);
    var isMHA = /\bMHA\b/i.test(m.attention + ' ' + m.layerMix) && !isMLA && !isGQA;
    var hasRoPE = /RoPE/i.test(textBlob) || (!/learned absolute/i.test(m.attention) && m.contextTokens >= 32768);
    var hasMTP = /\bMTP\b|多 Token 预测|Multi-Token/i.test(textBlob);
    var isReasoning = /\b(r1|o1|o3|qwq|thinking|reason|rlvr|grpo)\b|思考|推理/i.test(textBlob);
    var hasQuant = /\b(fp8|int4|awq|mxfp4|nvfp4)\b/i.test(textBlob);
    var isEarlyGPT = /gpt-2|learned absolute/i.test(textBlob);

    // 1. Score all real operators from SQX_ARENA_DATA.PROBLEMS.
    var rawProblems = (global.SQX_ARENA_DATA && Array.isArray(global.SQX_ARENA_DATA.PROBLEMS))
      ? global.SQX_ARENA_DATA.PROBLEMS : [];
    var scoredOps = [];
    for (var i = 0; i < rawProblems.length; i++) {
      var p = rawProblems[i];
      var slug = String(p.slug || '');
      var score = 0;

      // Direct KB cross-link in arena metadata.
      if (Array.isArray(p.relatedRoutes)) {
        for (var r = 0; r < p.relatedRoutes.length; r++) {
          var href = String((p.relatedRoutes[r] && p.relatedRoutes[r].href) || '');
          if (href === '#/kb/' + m.key) {
            score += 100;
          }
        }
      }

      if (slug === 'mla-absorb' && isMLA) score += 95;
      if (slug === 'moe-topk-router' && isMoE) score += 90;
      if (slug === 'gqa-kv-cache' && isGQA) score += 88;
      if (slug === 'sdpa-causal' && (isMHA || isEarlyGPT)) score += 84;
      if (slug === 'rope-1d' && hasRoPE) score += (isMLA ? 132 : 64);
      if (slug === 'dpo-grpo-loss' && isReasoning) score += 82;
      if (slug === 'speculative-verify' && hasMTP) score += 62;
      if (slug === 'rmsnorm-swiglu' && !isEarlyGPT) score += (isMoE ? 34 : 62);
      if (slug === 'flash-online-softmax' && m.contextTokens >= 65536) score += 48;
      if (slug === 'paged-attention' && (isGQA || m.contextTokens >= 131072)) score += 36;
      if (slug === 'group-quant-dequant' && hasQuant) score += 44;
      if (slug === 'bpe-merge' && isEarlyGPT) score += 70;
      if (slug === 'radix-prefix-cache' && m.contextTokens >= 128000) score += 26;

      // Gentle baseline so every model gets 3-4 genuinely useful operators.
      if (score === 0) {
        if (slug === 'sdpa-causal') score = 15;
        else if (slug === 'rmsnorm-swiglu') score = 14;
        else if (slug === 'rope-1d') score = 13;
        else if (slug === 'gqa-kv-cache') score = 12;
      }

      if (score > 0) {
        scoredOps.push({
          score: score,
          op: {
            slug: slug,
            num: Number(p.no || 0),
            no: Number(p.no || 0),
            code: '#' + String(p.no || 0).padStart(2, '0'),
            title: cleanProseText(p.title || ''),
            difficulty: String(p.difficulty || 'medium')
          }
        });
      }
    }

    scoredOps.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.op.num - b.op.num;
    });

    var operators = scoredOps.slice(0, 4).map(function (x) { return x.op; });

    // 2. Score all real stories from SQX_DATA.STORIES (49 chapters).
    var rawStories = (global.SQX_DATA && Array.isArray(global.SQX_DATA.STORIES))
      ? global.SQX_DATA.STORIES : [];
    var coId = canonicalStoryCompany(m.company);
    var modelYear = parseInt(String(m.date || '').slice(0, 4), 10) || 2025;
    var keyLower = m.key.toLowerCase();
    var scoredStories = [];

    for (var j = 0; j < rawStories.length; j++) {
      var st = rawStories[j];
      var stId = String(st.id || '');
      var stCo = String(st.company || '').toLowerCase();
      var stYear = Number(st.year || 0);
      var stModels = Array.isArray(st.modelIds) ? st.modelIds : [];
      var sScore = 0;

      // Exact or family-prefix match in story.modelIds.
      for (var k = 0; k < stModels.length; k++) {
        var mid = String(stModels[k] || '').toLowerCase();
        if (!mid) continue;
        if (mid === keyLower) {
          sScore += 300;
        } else if (keyLower.indexOf(mid) === 0 || mid.indexOf(keyLower) === 0) {
          sScore += 80;
        }
      }

      // Same-company timeline proximity.
      if (coId && stCo === coId) {
        var yearGap = stYear > 0 ? Math.abs(modelYear - stYear) : 2;
        sScore += Math.max(25, 85 - yearGap * 16);
      }

      // Cross-company architectural theme resonance (keeps non-7-book models rich too).
      if (isMLA && (stId === '5-05' || stId === '5-07')) sScore += 55;
      if (isMoE && (stId === '5-02' || stId === '4-06' || stId === '5-05')) sScore += 42;
      if (isReasoning && (stId === '5-06' || stId === '1-06' || stId === '2-06')) sScore += 45;
      if (isGQA && !coId && (stId === '4-05' || stId === '6-04')) sScore += 36;
      if (m.contextTokens >= 262144 && (stId === '3-05' || stId === '4-06' || stId === '6-04')) sScore += 28;
      if (isEarlyGPT && stId === '1-01') sScore += 120;

      // Gentle foundational fallback so all 154 models always surface relevant chapters.
      if (sScore === 0) {
        if (stId === '4-03') sScore = 12;
        else if (stId === '3-01') sScore = 11;
        else if (stId === '6-04') sScore = 10;
      }

      if (sScore > 0) {
        scoredStories.push({
          score: sScore,
          story: {
            id: stId,
            title: cleanProseText(st.title || ''),
            company: STORY_COMPANY_LABELS[stCo] || st.company || ''
          }
        });
      }
    }

    scoredStories.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(a.story.id).localeCompare(String(b.story.id));
    });

    var stories = scoredStories.slice(0, 3).map(function (x) { return x.story; });

    return {
      operators: operators,
      stories: stories
    };
  }

  /* -------------------- Public Frozen Contract -------------------- */

  var api = {
    getModels: getModels,
    getModelByKey: getModelByKey,
    getFlagshipModels: getFlagshipModels,
    estimateVram: estimateVram,
    getBenchmarks: getBenchmarks,
    getOperators: getOperators,
    getDeckCards: getDeckCards,
    getRelatedForModel: getRelatedForModel,
    searchAll: searchAll,
    getProgress: getProgress,
    markCard: markCard,
    saveNote: saveNote,
    getCompanyHex: getCompanyHex
  };

  Object.defineProperty(api, 'state', {
    enumerable: true,
    get: function () { return snapshotProgress(); }
  });

  global.SQX_NATIVE_DATA = api;
})(typeof window !== 'undefined' ? window : globalThis);
