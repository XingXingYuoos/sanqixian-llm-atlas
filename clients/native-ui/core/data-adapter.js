/* ============================================================================
   三七弦 · 原生双端统一数据内核与显存演算适配器 (data-adapter.js)
   契约：window.SQX_NATIVE_DATA
   数据源：实时摄取离线全局数据对象（SQX_DATA / SQX_KB / SQX_BENCHMARKS_DATA /
          SQX_ARENA_DATA / SQX_INTERVIEWS_DATA / SQX_LEARNING_DATA /
          SQX_DEEP_DATA / SQX_KB_COMPONENTS / SQX_DILEMMAS_PACK），带安全兜底。
   ============================================================================ */
(function (global) {
  'use strict';

  var PROGRESS_KEY = 'sqx_native_progress_v1';
  var QUIZ_PROGRESS_KEY = 'sqx_native_quiz_v1';
  var ROADMAP_PROGRESS_KEY = 'sqx_native_roadmap_v1';
  var ROLE_KEY = 'sqx_native_role_v1';
  var DAILY_GOALS_KEY = 'sqx_native_daily_v1';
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
    'T': 'ᵀ', 'V': 'ⱽ', 'i': 'ⁱ', 'n': 'ⁿ', '*': '∗', '⊤': 'ᵀ'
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

  function expandLatexMacros(s) {
    var out = String(s || '');
    out = out.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
    out = out.replace(/\$([^\s$\n\u4e00-\u9fff\u3000-\u303f\uff00-\uffef|](?:[^$\n\u4e00-\u9fff\u3000-\u303f\uff00-\uffef|]{0,78}[^\s$\n\u4e00-\u9fff\u3000-\u303f\uff00-\uffef|])?)\$/g, '$1');
    for (var pass = 0; pass < 4 && /\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|frac|sqrt|hat|tilde|bar|vec|overline|underline)\{/.test(out); pass++) {
      out = out
        .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|hat|tilde|bar|vec|overline|underline)\{([^{}]*)\}/g, '$1')
        .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
        .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    }
    out = out
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\exp\b/g, 'exp')
      .replace(/\\log\b/g, 'log')
      .replace(/\\ln\b/g, 'ln')
      .replace(/\\min\b/g, 'min')
      .replace(/\\max\b/g, 'max')
      .replace(/\\arg\b/g, 'arg')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\odot\b/g, '⊙')
      .replace(/\\otimes\b/g, '⊗')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq?\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\sim\b/g, '∼')
      .replace(/\\propto\b/g, '∝')
      .replace(/\\ll\b/g, '≪')
      .replace(/\\gg\b/g, '≫')
      .replace(/\\pm\b/g, '±')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\partial\b/g, '∂')
      .replace(/\\nabla\b/g, '∇')
      .replace(/\\in\b/g, '∈')
      .replace(/\\dots\b|\\ldots\b|\\cdots\b/g, '…')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\Gamma\b/g, 'Γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\Theta\b/g, 'Θ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\Lambda\b/g, 'Λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\Pi\b/g, 'Π')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\Sigma\b/g, 'Σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\Omega\b/g, 'Ω')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\!|\\quad|\\qquad/g, ' ');
    return out;
  }

  function normalizeSqrtBlocks(s, tightenSlashes) {
    var out = String(s || '');
    if (out.indexOf('√(') === -1) return out;
    var res = '';
    var i = 0;
    while (i < out.length) {
      if (out.charAt(i) === '√' && out.charAt(i + 1) === '(') {
        var depth = 0;
        var j = i + 1;
        for (; j < out.length; j++) {
          if (out.charAt(j) === '(') depth++;
          else if (out.charAt(j) === ')') {
            depth--;
            if (depth === 0) break;
          }
        }
        if (depth === 0 && j < out.length) {
          var inner = out.slice(i + 2, j).replace(/\s*\r?\n\s*/g, ' ').trim();
          if (tightenSlashes) {
            inner = inner.replace(/\s+\/\s+/g, '/');
          }
          res += '√(' + inner + ')';
          i = j + 1;
          continue;
        }
      }
      res += out.charAt(i);
      i++;
    }
    return res;
  }

  function stripBracedScripts(s, forFormula) {
    var out = String(s || '');
    for (var pass = 0; pass < 4 && /[_^]\{/.test(out); pass++) {
      var next = '';
      var i = 0;
      while (i < out.length) {
        var ch = out.charAt(i);
        if ((ch === '_' || ch === '^') && out.charAt(i + 1) === '{') {
          var depth = 0;
          var j = i + 1;
          for (; j < out.length; j++) {
            if (out.charAt(j) === '{') depth++;
            else if (out.charAt(j) === '}') {
              depth--;
              if (depth === 0) break;
            }
          }
          if (depth === 0 && j < out.length) {
            var trimmed = out.slice(i + 2, j).trim();
            if (ch === '_') {
              var subMapped = trimmed.length <= 6 ? mapAllChars(trimmed, SUB_MAP) : null;
              if (subMapped) {
                next += subMapped;
              } else if (forFormula) {
                next += /^[A-Za-z0-9]+$/.test(trimmed) ? '_' + trimmed : '(' + trimmed + ')';
              } else {
                next += /^[A-Za-z0-9:]+$/.test(trimmed) ? '_' + trimmed : '(' + trimmed + ')';
              }
            } else {
              var supMapped = trimmed.length <= 6 ? mapAllChars(trimmed, SUP_MAP) : null;
              if (supMapped) {
                next += supMapped;
              } else if (/^[\(\[][^\(\)\[\]]+[\)\]]$/.test(trimmed)) {
                next += '^' + trimmed;
              } else if (!forFormula && /^[A-Za-z][A-Za-z0-9]{1,8}$/.test(trimmed)) {
                // Multi-letter matrix/tensor annotation tags (KV, DKV, UK, UV, UQ, down, nope, rope, naive)
                // must never collapse to `^KV` (which SQX_MATH splits into misaligned `cᴷV`).
                next += '(' + trimmed + ')';
              } else {
                next += forFormula
                  ? '^(' + trimmed + ')'
                  : (/[\s+−×\-/*]/.test(trimmed) ? '^(' + trimmed + ')' : '^' + trimmed);
              }
            }
            i = j + 1;
            continue;
          }
        }
        next += ch;
        i++;
      }
      out = next;
    }
    return out;
  }

  /**
   * Normalize mathematical formulas for clean HTML rendering via SQX_MATH.renderInline
   * and SQX_MATH.renderBlock: expands LaTeX macros while preserving braced sub/superscripts
   * (`c_t^{KV}`, `W^{DKV}`, `KV_{req}`) so SQX_MATH renders proper HTML <sup>/<sub> without
   * misaligned `cᴷV`, broken multi-line `√(...)`, or raw `KV_req` underscore leakage.
   */
  function formatFormulaForMath(input) {
    if (input == null) return '';
    var s = String(input).trim();
    if (!s) return '';
    s = expandLatexMacros(s);
    // Normalize precomposed/script glyphs that SQX_MATH's ASCII/Greek tokenizer skips before `_{...}`.
    s = s
      .replace(/Â(?=[_^])/g, 'A\u0302')
      .replace(/ℓ_\{i,t\}/g, 'ℓᵢ,ₜ')
      .replace(/ℓ_\{([A-Za-z0-9]+)\}/g, 'l_{$1}')
      // Normalize multi-letter metric subscripts (e.g. KV_req -> KV_{req}) so both block & inline SQX_MATH render <sub>.
      .replace(/\b(KV|TTFT|TPOT|AI|BW|FLOPs|Score|Mem|Comm|IO)_([A-Za-z0-9]+)\b/g, function (full, base, sub) {
        if (base === 'KV' && (sub === 'Cache' || sub === 'Memory')) return full;
        return base + '_{' + sub + '}';
      });
    s = normalizeSqrtBlocks(s, true);
    return s.replace(/[ \t]{2,}/g, '  ').trim();
  }

  function cleanProseSymbolsBeforeScripts(s) {
    return s
      // Clean MLA latent & projection annotations so prose never produces misaligned `cᴷV` / `WᵁK` / `WᴰKV` or orphan `}`.
      .replace(/\bc_([a-z0-9])\^(?:\{KV\}|KV\b)/g, function (_m, idx) {
        return 'c' + (SUB_MAP[idx] || idx) + '(KV)';
      })
      .replace(/\bc\^(?:\{KV\}|KV)\(([^()\n]+)\)/g, 'c(KV, $1)')
      .replace(/\bc\^(?:\{KV\}|KV\b)/g, 'c(KV)')
      .replace(/\bW_([a-z0-9])\^(?:\{(DKV|UK|UV|UQ|DQ|QR|KR|down)\}|(DKV|UK|UV|UQ|DQ|QR|KR|down)\b)/g, function (_m, idx, tagA, tagB) {
        return 'W' + (SUB_MAP[idx] || idx) + '(' + (tagA || tagB) + ')';
      })
      .replace(/\bW\^(?:\{(DKV|UK|UV|UQ|DQ|QR|KR|down)\}|(DKV|UK|UV|UQ|DQ|QR|KR|down)\b)/g, function (_m, tagA, tagB) {
        return 'W(' + (tagA || tagB) + ')';
      })
      // Clean metric underscores that SQX_MATH inline mode does not subscript (`KV_req`, `TTFT_LLM`, `TTFT_cold`).
      .replace(/\bKV_(?:\{(req|all|seq|hit|GQA|MLA|full|total|global)\}|(req|all|seq|hit|GQA|MLA|full|total|global)\b)/g, function (_m, tagA, tagB) {
        return 'KV(' + (tagA || tagB) + ')';
      })
      .replace(/\b(TTFT|TPOT)_(?:\{(LLM|cold|eff|full|min)\}|(LLM|cold|eff|full|min)\b)/g, function (_m, pfx, tagA, tagB) {
        return pfx + '(' + (tagA || tagB) + ')';
      });
  }

  /**
   * Clean plain-text prose (summary, detail, block note, tensorHint, quiz stem/opts/why, card front/back)
   * so fields rendered via plain HTML escaping never expose raw TeX braces, macros, or markdown syntax.
   */
  function cleanProseText(input) {
    if (input == null) return '';
    var s = String(input);
    if (!s) return '';

    s = expandLatexMacros(s);

    // Strip stray inline markdown emphasis/backticks in prose so escaped UI never shows raw **.
    s = s
      .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
      .replace(/==([^=\n]+?)==/g, '$1');

    // Remove redundant raw code tokens in Chinese prose.
    s = s
      .replace(/(低秩潜在向量|潜在向量|潜向量)\s*c_?(?:\{KV\}|KV\b)/g, '$1')
      .replace(/\bc_?(?:\{KV\}|KV\b)/g, '低秩潜在向量')
      .replace(/(隐藏维度|隐藏维)\s*d_model\b/g, '$1 d')
      .replace(/\bd_model\b/g, '隐藏维 d')
      .replace(/\bhead_dim\b/g, '单头维度')
      .replace(/\bd_head\b/g, 'dₕ')
      .replace(/\bW_O\b/g, 'Wₒ')
      .replace(/\bk_R\b/g, 'kᴿ')
      .replace(/\bn_kv\b/g, 'KV 头数')
      .replace(/\bn_q\b/g, 'Q 头数')
      .replace(/\bN_d\b/g, 'N(d)');

    s = cleanProseSymbolsBeforeScripts(s);

    // Convert all braced sub/sup scripts in prose into readable plain-text-safe Unicode (zero _{ or ^{ residue).
    s = stripBracedScripts(s, false);
    s = normalizeSqrtBlocks(s, false);

    // Convert simple single-char prose subscripts/superscripts (b_i, x_i, N^2, d^2, β_2, α_t, W_0).
    s = s.replace(/\^([0-9TV⊤*])/g, function (_m, ch) {
      return SUP_MAP[ch] || ('^' + ch);
    });
    s = s.replace(/([A-Za-zα-ωΑ-Ω])_([0-9ijklmnt])\b(?![_^])/g, function (_m, base, ch) {
      return base + (SUB_MAP[ch] || ch);
    });

    return s;
  }

  /**
   * Clean rich Markdown text (stories & blog long-form articles) while preserving headings,
   * lists, tables, emphasis, links, and fenced code blocks, emitting ZERO raw TeX syntax.
   */
  function cleanMarkdownSegment(seg) {
    var out = expandLatexMacros(seg);
    out = cleanProseSymbolsBeforeScripts(out);
    out = stripBracedScripts(out, false);
    out = normalizeSqrtBlocks(out, false);
    out = out.replace(/\^([0-9TV⊤*])/g, function (_m, ch) {
      return SUP_MAP[ch] || ('^' + ch);
    });
    out = out.replace(/([A-Za-zα-ωΑ-Ω])_([0-9ijklmnt])\b(?![_^])/g, function (_m, base, ch) {
      return base + (SUB_MAP[ch] || ch);
    });
    return out;
  }

  function cleanMarkdownText(input) {
    if (input == null) return '';
    var s = String(input);
    if (!s) return '';
    var parts = s.split(/(```[\s\S]*?```)/g);
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].indexOf('```') === 0) continue;
      parts[i] = cleanMarkdownSegment(parts[i]);
    }
    return parts.join('');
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
        formula: formatFormulaForMath(embedFormula),
        vramSharePct: shares[0],
        note: '将离散词元 ID 映射至高维语义空间并注入序列位置关系，决定长上下文外推与多语种压缩效率。'
      },
      {
        id: 'attn',
        tag: 'L1 · MIXER',
        name: isRecurrent ? '循环矩阵记忆层' : '序列混合 / 注意力层',
        mechanism: attnMech,
        tensorHint: attnTensor,
        formula: formatFormulaForMath(attnFormula),
        vramSharePct: shares[1],
        note: attnNote
      },
      {
        id: 'norm',
        tag: 'L2 · NORM',
        name: '归一化与残差通道',
        mechanism: normMech,
        tensorHint: '缩放向量 γ ∈ ℝᵈ · 跨层恒等梯度通道',
        formula: formatFormulaForMath(normFormula),
        vramSharePct: shares[2],
        note: '参数占比极低却决定深层训练数值稳定性，Pre-RMSNorm 省去均值平移并将前反向开销压至最低。'
      },
      {
        id: 'ffn',
        tag: isMoE ? 'L3 · MOE FFN' : 'L3 · DENSE FFN',
        name: isMoE ? '稀疏专家前馈层' : '稠密前馈记忆层',
        mechanism: ffnMech,
        tensorHint: ffnTensor,
        formula: formatFormulaForMath(ffnFormula),
        vramSharePct: shares[3],
        note: ffnNote
      },
      {
        id: 'head',
        tag: hasMTP ? 'L4 · LM + MTP' : 'L4 · LM HEAD',
        name: '词表投影与采样解码头',
        mechanism: headMech,
        tensorHint: 'Logits: (B, S, V) · Top-p / Temperature 采样',
        formula: formatFormulaForMath(headFormula),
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

  /* -------------------- On-Demand Lazy Dataset Loader (Checklist A) -------------------- */

  var LAZY_DATASETS = {
    stories:   { file: 'stories.js',                     globalKey: 'SQX_STORIES' },
    roadmap:   { file: 'sqx-roadmap-data.js',            globalKey: 'SQX_ROADMAP_DATA' },
    inspector: { file: 'kb-component-inspector-data.js', globalKey: 'SQX_KB_COMPONENTS' },
    deep:      { file: 'sqx-deep-data.js',               globalKey: 'SQX_DEEP_DATA' },
    blog:      { file: 'sqx-blog-data.js',               globalKey: 'SQX_BLOG_DATA' }
  };

  var DATASET_KEY_ALIASES = {
    stories: 'stories',
    story: 'stories',
    roadmap: 'roadmap',
    roadmaps: 'roadmap',
    inspector: 'inspector',
    components: 'inspector',
    'kb-components': 'inspector',
    deep: 'deep',
    sandboxes: 'deep',
    blog: 'blog',
    blogs: 'blog'
  };

  var _datasetLoadPromises = Object.create(null);
  var _datasetLoadedFlags = Object.create(null);

  function normalizeDatasetKey(key) {
    var k = String(key == null ? '' : key).trim().toLowerCase();
    return DATASET_KEY_ALIASES[k] || '';
  }

  function isDatasetLoaded(key) {
    var raw = String(key == null ? '' : key).trim().toLowerCase();
    if (raw === 'all') {
      var allKeys = Object.keys(LAZY_DATASETS);
      for (var i = 0; i < allKeys.length; i++) {
        if (!isDatasetLoaded(allKeys[i])) return false;
      }
      return true;
    }
    var k = normalizeDatasetKey(raw);
    if (!k) return false;
    var cfg = LAZY_DATASETS[k];
    return Boolean(cfg && global && global[cfg.globalKey]);
  }

  function invalidateDatasetCaches(key) {
    if (key === 'stories') {
      _storiesCache = null;
      _storyByIdCache = null;
      _storyContentCache = Object.create(null);
    } else if (key === 'roadmap') {
      _roadmapsCache = null;
    } else if (key === 'inspector') {
      _modelComponentsCache = Object.create(null);
    } else if (key === 'deep') {
      _deepModulesCache = null;
      _caseSandboxesCache = null;
      _quizQuestionsCache = null;
      _studyCardsCache = null;
      _interviewsCache = null;
      _deckCache = null;
    } else if (key === 'blog') {
      _blogPostsCache = null;
    }
  }

  function notifyDatasetLoaded(key) {
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-dataset-loaded', { detail: { key: key } }));
      }
    } catch (_err) {
      // Ignore non-DOM environments.
    }
  }

  function loadSingleDataset(rawKey) {
    var k = normalizeDatasetKey(rawKey);
    if (!k) return Promise.resolve(false);

    if (isDatasetLoaded(k)) {
      if (!_datasetLoadedFlags[k]) {
        _datasetLoadedFlags[k] = true;
        invalidateDatasetCaches(k);
      }
      return Promise.resolve(true);
    }

    if (_datasetLoadPromises[k]) {
      return _datasetLoadPromises[k];
    }

    if (!global || !global.document || typeof global.document.createElement !== 'function') {
      return Promise.resolve(false);
    }

    var cfg = LAZY_DATASETS[k];
    var src = '../' + cfg.file;

    var p = new Promise(function (resolve) {
      var settled = false;
      function finish(ok) {
        if (settled) return;
        settled = true;
        if (ok) {
          _datasetLoadedFlags[k] = true;
          invalidateDatasetCaches(k);
          notifyDatasetLoaded(k);
        } else {
          delete _datasetLoadPromises[k];
        }
        resolve(Boolean(ok));
      }

      try {
        var script = global.document.createElement('script');
        script.src = src;
        script.async = true;
        script.setAttribute('data-sqx-dataset', k);
        script.onload = function () {
          finish(isDatasetLoaded(k));
        };
        script.onerror = function () {
          try {
            if (script.parentNode) script.parentNode.removeChild(script);
          } catch (_err) {}
          finish(false);
        };
        var mount = global.document.head || global.document.body || global.document.documentElement;
        if (!mount) {
          finish(false);
          return;
        }
        mount.appendChild(script);
      } catch (_err) {
        finish(false);
      }
    });

    _datasetLoadPromises[k] = p;
    return p;
  }

  function ensureDataset(keyOrArray) {
    if (keyOrArray == null) return Promise.resolve(false);
    if (Array.isArray(keyOrArray)) {
      if (!keyOrArray.length) return Promise.resolve(true);
      var seen = Object.create(null);
      var tasks = [];
      for (var i = 0; i < keyOrArray.length; i++) {
        var norm = normalizeDatasetKey(keyOrArray[i]);
        if (!norm || seen[norm]) continue;
        seen[norm] = true;
        tasks.push(loadSingleDataset(norm));
      }
      if (!tasks.length) return Promise.resolve(false);
      return Promise.all(tasks).then(function (results) {
        for (var r = 0; r < results.length; r++) {
          if (!results[r]) return false;
        }
        return true;
      });
    }
    var single = String(keyOrArray).trim().toLowerCase();
    if (single === 'all') {
      return ensureDataset(Object.keys(LAZY_DATASETS));
    }
    return loadSingleDataset(single);
  }

  function getDatasetTotals() {
    var modelsCount = Math.max(154, ensureModels().length);
    var benchmarksCount = Math.max(312, ensureBenchmarks().length);
    var operatorsCount = Math.max(18, getOperators().length);
    var storiesCount = Math.max(49, ensureStoriesCache().length);
    var deepLoaded = isDatasetLoaded('deep');
    var deepModulesCount = Math.max(5, deepLoaded ? getDeepModules().length : 0);
    var sandboxesCount = Math.max(6, deepLoaded ? getCaseSandboxes().length : 0);
    var interviewsCount = Math.max(59, deepLoaded ? buildInterviewsCache().length : 0);
    var mcqsCount = Math.max(275, deepLoaded ? buildQuizQuestionsCache().all.length : 0);
    var blogPostsCount = Math.max(10, isDatasetLoaded('blog') ? ensureBlogPostsCache().length : 0);
    var roadmapTracksCount = 5;
    var roadmapNodesCount = 165;
    if (isDatasetLoaded('roadmap')) {
      var rmList = ensureRoadmapsCache().list;
      var rmSum = 0;
      for (var i = 0; i < rmList.length; i++) {
        rmSum += Number(rmList[i].totalNodes || 0);
      }
      roadmapTracksCount = Math.max(5, rmList.length);
      roadmapNodesCount = Math.max(165, rmSum);
    }
    return {
      stories: storiesCount,
      roadmapNodes: roadmapNodesCount,
      roadmapTracks: roadmapTracksCount,
      deepModules: deepModulesCount,
      sandboxes: sandboxesCount,
      caseSandboxes: sandboxesCount,
      interviews: interviewsCount,
      mcqs: mcqsCount,
      quizzes: mcqsCount,
      blogPosts: blogPostsCount,
      models: modelsCount,
      benchmarks: benchmarksCount,
      operators: operatorsCount,
      studyCards: Math.max(322, getStudyCardCounts().all),
      journeyStages: Math.max(10, ensureJourneyStagesCache().length),
      papers: Math.max(32, getPapers().length),
      techNodes: Math.max(32, getTechNodes().length)
    };
  }

  /* -------------------- Lazy Cached Normalization -------------------- */

  var _modelsCache = null;
  var _modelByKeyCache = null;
  var _operatorsCache = null;
  var _operatorBySlugCache = null;
  var _deckCache = null;
  var _benchmarksCache = null;
  var _quizQuestionsCache = null;
  var _studyCardsCache = null;
  var _deepModulesCache = null;
  var _caseSandboxesCache = null;
  var _interviewsCache = null;
  var _modelComponentsCache = Object.create(null);
  var _storiesCache = null;
  var _storyByIdCache = null;
  var _storyContentCache = Object.create(null);
  var _roadmapsCache = null;
  var _blogPostsCache = null;
  var _journeyStagesCache = null;
  var _papersCache = null;
  var _techNodesCache = null;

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
    if (limit === 'all' || limit === 0 || limit === null) {
      return all.slice();
    }
    var n = Number.isFinite(Number(limit)) && Number(limit) > 0 ? Math.floor(Number(limit)) : 20;
    return all.slice(0, n);
  }

  /* -------------------- Operators (18 Full Hand-Coding Problems) -------------------- */

  function getOperators() {
    if (_operatorsCache) return _operatorsCache;
    var arena = global.SQX_ARENA_DATA;
    var problems = arena && Array.isArray(arena.PROBLEMS) ? arena.PROBLEMS : [];
    _operatorBySlugCache = Object.create(null);
    _operatorsCache = problems.map(function (p) {
      var slug = String(p.slug || '');
      var kernelDiffs = (Array.isArray(p.kernelDiffs) ? p.kernelDiffs : []).map(function (kd) {
        return {
          tag: cleanProseText(kd.tag || ''),
          title: cleanProseText(kd.title || ''),
          teaching: cleanProseText(kd.teaching || ''),
          production: cleanProseText(kd.production || ''),
          gain: cleanProseText(kd.gain || '')
        };
      });
      var complexityClean = cleanProseText(p.complexityNote || '');
      var opObj = {
        id: String(p.id || ('arena-' + String(p.no || 0).padStart(2, '0'))),
        slug: slug,
        no: Number(p.no || 0),
        title: cleanProseText(p.title || ''),
        subtitle: cleanProseText(p.subtitle || ''),
        difficulty: String(p.difficulty || 'medium'),
        tier: String(p.tier || 'free'),
        tracks: Array.isArray(p.tracks) ? p.tracks.slice() : [],
        companies: Array.isArray(p.companies) ? p.companies.slice() : [],
        frequency: Number(p.frequency || 4),
        estMins: Number(p.estMins || 15),
        forbidCalls: Array.isArray(p.forbidCalls) ? p.forbidCalls.slice() : [],
        relatedRoutes: Array.isArray(p.relatedRoutes) ? p.relatedRoutes.map(function (rr) {
          return { label: cleanProseText(rr.label || ''), href: String(rr.href || '') };
        }) : [],
        problemDesc: cleanProseText(p.problemDesc || ''),
        formulas: (Array.isArray(p.formulas) ? p.formulas : []).map(formatFormulaForMath),
        tensorContract: (Array.isArray(p.tensorContract) ? p.tensorContract : []).map(function (tc) {
          return {
            name: String(tc.name || ''),
            shape: String(tc.shape || ''),
            desc: cleanProseText(tc.desc || '')
          };
        }),
        constraints: (Array.isArray(p.constraints) ? p.constraints : []).map(cleanProseText),
        starterCode: String(p.starterCode || ''),
        tests: (Array.isArray(p.tests) ? p.tests : []).map(function (t) {
          return {
            name: cleanProseText(t.name || ''),
            hidden: Boolean(t.hidden),
            code: String(t.code || '')
          };
        }),
        hiddenTestCount: Number(p.hiddenTestCount || 0),
        hints: (Array.isArray(p.hints) ? p.hints : []).map(cleanProseText),
        referenceSolution: p.referenceSolution ? String(p.referenceSolution) : '',
        complexity: complexityClean,
        complexityNote: complexityClean,
        cudaTritonNotes: kernelDiffs,
        kernelDiffs: kernelDiffs,
        followups: (Array.isArray(p.followups) ? p.followups : []).map(function (fu) {
          return {
            round: cleanProseText(fu.round || ''),
            q: cleanProseText(fu.q || ''),
            a: cleanProseText(fu.a || ''),
            trap: cleanProseText(fu.trap || '')
          };
        }),
        protectedOnServer: Boolean(p.protectedOnServer)
      };
      if (slug) _operatorBySlugCache[slug] = opObj;
      return opObj;
    });
    return _operatorsCache;
  }

  function getOperatorBySlug(slug) {
    getOperators();
    return (slug && _operatorBySlugCache && _operatorBySlugCache[slug]) || null;
  }

  function resolveValidModelKey(candidateKeys) {
    ensureModels();
    if (!Array.isArray(candidateKeys)) return '';
    for (var i = 0; i < candidateKeys.length; i++) {
      var k = String(candidateKeys[i] || '').trim().toLowerCase();
      if (!k) continue;
      if (_modelByKeyCache[k]) return k;
    }
    for (var j = 0; j < candidateKeys.length; j++) {
      var pref = String(candidateKeys[j] || '').trim().toLowerCase();
      if (!pref || pref.length < 3) continue;
      for (var mIdx = 0; mIdx < _modelsCache.length; mIdx++) {
        var mk = _modelsCache[mIdx].key;
        if (mk.indexOf(pref) === 0 || pref.indexOf(mk) === 0) return mk;
      }
    }
    return '';
  }

  function inferLinkedModelKey(text, hintHref) {
    ensureModels();
    if (hintHref) {
      var hm = String(hintHref).match(/#\/kb\/([^?/#]+)/);
      if (hm && _modelByKeyCache[hm[1]]) return hm[1];
    }
    var t = String(text || '');
    if (/\bMLA\b|DeepSeek[- ]?V3|FlashMLA|Multi-head Latent/i.test(t) && _modelByKeyCache['deepseek-v3']) return 'deepseek-v3';
    if (/DeepSeek[- ]?R1|\bGRPO\b|\bRLVR\b/i.test(t) && _modelByKeyCache['deepseek-r1']) return 'deepseek-r1';
    if (/Qwen3[- ]?Next|DeltaNet/i.test(t) && _modelByKeyCache['qwen3-next-80b-a3b']) return 'qwen3-next-80b-a3b';
    if (/Qwen3.*235B|235B/i.test(t) && _modelByKeyCache['qwen3-235b-a22b']) return 'qwen3-235b-a22b';
    if (/Llama[- ]?4/i.test(t) && _modelByKeyCache['llama-4-maverick']) return 'llama-4-maverick';
    if (/Llama[- ]?3\.3|70B/i.test(t) && _modelByKeyCache['llama-3-3-70b']) return 'llama-3-3-70b';
    if (/Llama[- ]?3/i.test(t) && _modelByKeyCache['llama-3-8b']) return 'llama-3-8b';
    if (/GPT-2/i.test(t) && _modelByKeyCache['gpt-2-xl-1-5b']) return 'gpt-2-xl-1-5b';
    if (/gpt-oss/i.test(t) && _modelByKeyCache['gpt-oss-120b']) return 'gpt-oss-120b';
    if (/GLM-5/i.test(t) && _modelByKeyCache['glm-5-744b']) return 'glm-5-744b';
    if (/Kimi[- ]?K2/i.test(t) && _modelByKeyCache['kimi-k2']) return 'kimi-k2';
    return '';
  }

  function inferLinkedOperatorSlug(text, hintHref) {
    getOperators();
    if (hintHref) {
      var am = String(hintHref).match(/#\/arena\/([^?/#]+)/);
      if (am && _operatorBySlugCache[am[1]]) return am[1];
    }
    var t = String(text || '');
    if (/\bMLA\b|矩阵吸收|低秩潜在|FlashMLA/i.test(t)) return 'mla-absorb';
    if (/\bMoE\b|稀疏专家|路由|负载均衡|All-to-All/i.test(t)) return 'moe-topk-router';
    if (/\bGRPO\b|\bDPO\b|\bDAPO\b|\bGSPO\b|\bRLVR\b|对齐|奖励模型/i.test(t)) return 'dpo-grpo-loss';
    if (/FlashAttention|Online Softmax|分块在线/i.test(t)) return 'flash-online-softmax';
    if (/PagedAttention|分页|vLLM|显存碎片|OOM/i.test(t)) return 'paged-attention';
    if (/Prefix Cach|RadixAttention|前缀缓存/i.test(t)) return 'radix-prefix-cache';
    if (/投机解码|Speculative|\bMTP\b|草稿模型/i.test(t)) return 'speculative-verify';
    if (/LoRA.*反向|反向.*LoRA/i.test(t)) return 'lora-backward';
    if (/\bLoRA\b|低秩适配/i.test(t)) return 'lora-linear';
    if (/FP8|INT4|AWQ|量化|反量化|W4A16/i.test(t)) return 'group-quant-dequant';
    if (/\bGQA\b|\bMQA\b|分组查询|KV Cache|KV 缓存/i.test(t)) return 'gqa-kv-cache';
    if (/RoPE|YaRN|旋转位置|外推/i.test(t)) return 'rope-1d';
    if (/RMSNorm|SwiGLU|Pre-Norm|残差/i.test(t)) return 'rmsnorm-swiglu';
    if (/AdamW|梯度裁剪|学习率|优化器/i.test(t)) return 'adamw-step-clip';
    if (/Cross-Entropy|交叉熵|LogSumExp|Safe Softmax/i.test(t)) return 'stable-cross-entropy-backward';
    if (/BPE|分词|Tokenizer|词表/i.test(t)) return 'bpe-merge';
    if (/Top-p|Top-k|采样|温度|Temperature/i.test(t)) return 'topp-topk-sampling';
    if (/自注意力|SDPA|因果掩码|Transformer|Attention/i.test(t)) return 'sdpa-causal';
    return '';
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
    hard: '困难'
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

  /* -------------------- 275-MCQ Full Offline Quiz Bank (76 Journey + 147 Dilemmas + 42 Scenarios + 10 Deep) -------------------- */

  var QUIZ_CATEGORY_LABELS = {
    foundation: '原理入门',
    architecture: '架构机制',
    training: '训练与推理',
    serving: '部署与应用'
  };

  var QUIZ_CATEGORY_HEX = {
    foundation: '#139271',
    architecture: '#3961DF',
    training: '#7048D6',
    serving: '#0E84A2'
  };

  var QUIZ_TOPIC_LABELS = {
    journey: '闯关微课',
    dilemmas: '研发两难',
    scenarios: '工程情景',
    deep: '深水专题'
  };

  var JOURNEY_STAGE_CATEGORY = {
    j1: 'foundation',
    j3: 'foundation',
    j4: 'foundation',
    j2: 'architecture',
    j6: 'architecture',
    j8: 'architecture',
    j5: 'training',
    j7: 'training',
    j9: 'serving',
    j10: 'serving'
  };

  var JOURNEY_STAGE_DIFF = {
    j1: 'easy', j2: 'easy', j3: 'easy', j4: 'easy',
    j5: 'medium', j6: 'medium', j7: 'medium', j8: 'medium',
    j9: 'medium', j10: 'medium'
  };

  var SCENARIO_QUIZ_CATEGORY = {
    architecture: 'architecture',
    training: 'training',
    serving: 'serving',
    systems: 'serving'
  };

  var DEEP_MOD_CATEGORY = {
    mla: 'architecture',
    moe: 'architecture',
    'kv-serving': 'serving',
    'rlvr-grpo': 'training',
    'hybrid-pd': 'architecture'
  };

  var DEEP_MOD_OP = {
    mla: 'mla-absorb',
    moe: 'moe-topk-router',
    'kv-serving': 'paged-attention',
    'rlvr-grpo': 'dpo-grpo-loss',
    'hybrid-pd': 'gqa-kv-cache'
  };

  var ARCH_FILTER_RE = /\b(mla|moe|gqa|mqa|mha|rope|nope|kv|transformer|flashattention|deltanet|mamba|ssm|swa|mtp|qk-norm|rmsnorm|layernorm|swiglu|attention|nsa|dsa)\b|架构|注意力|专家|位置编码|归一化|残差|低秩|稀疏|线性/i;
  var TRAIN_FILTER_RE = /\b(rl|rlhf|rlvr|sft|dpo|grpo|ppo|lora|qlora|fp8|chinchilla|dapo|gspo|adamw|pretrain|post-train|align)\b|训练|对齐|微调|强化|奖励|缩放|蒸馏|预训练|后训练|遗忘|熵/i;

  function classifyLegacyCategory(text, fallbackCat) {
    var s = String(text || '');
    if (ARCH_FILTER_RE.test(s)) return 'architecture';
    if (TRAIN_FILTER_RE.test(s)) return 'training';
    if (/显存|部署|延迟|吞吐|并发|分页|缓存|量化|推理引擎|vllm|sglang|rag|agent|沙盒|注入|评测|tco|成本/i.test(s)) return 'serving';
    return fallbackCat || 'foundation';
  }

  function buildQuizQuestionsCache() {
    if (_quizQuestionsCache) return _quizQuestionsCache;

    var journey = [];
    var dilemmas = [];
    var scenarios = [];
    var deep = [];

    // 1. 76 questions from SQX_DATA.JOURNEY (10 stages: j1-j10)
    var journeyStages = (global.SQX_DATA && Array.isArray(global.SQX_DATA.JOURNEY))
      ? global.SQX_DATA.JOURNEY : [];
    for (var sIdx = 0; sIdx < journeyStages.length; sIdx++) {
      var stage = journeyStages[sIdx];
      if (!stage || !Array.isArray(stage.quiz)) continue;
      var stageId = String(stage.id || ('j' + (sIdx + 1)));
      var stageNo = String(stage.no || String(sIdx + 1).padStart(2, '0'));
      var stageTitle = cleanProseText(stage.title || '');
      var cat = JOURNEY_STAGE_CATEGORY[stageId] || 'foundation';
      var catLabel = QUIZ_CATEGORY_LABELS[cat] || '原理入门';
      var badge = '第 ' + stageNo + ' 关 · ' + stageTitle;
      var stageDiff = JOURNEY_STAGE_DIFF[stageId] || 'medium';
      var stageHex = QUIZ_CATEGORY_HEX[cat] || '#139271';

      for (var qIdx = 0; qIdx < stage.quiz.length; qIdx++) {
        var item = stage.quiz[qIdx];
        if (!item) continue;
        var qText = cleanProseText(item.q || '');
        var optsClean = (Array.isArray(item.opts) ? item.opts : []).map(cleanProseText);
        var whyClean = cleanProseText(item.why || '');
        var blobJ = stageTitle + ' ' + qText + ' ' + whyClean;
        journey.push({
          id: 'journey:' + stageId + '-' + (qIdx + 1),
          topic: 'journey',
          topicLabel: QUIZ_TOPIC_LABELS.journey,
          source: 'journey',
          isScenario: false,
          category: cat,
          categoryLabel: catLabel,
          badge: badge,
          stageNo: stageNo,
          title: stageTitle,
          q: qText,
          opts: optsClean,
          a: Number.isInteger(item.a) ? item.a : 0,
          why: whyClean,
          tag: stageTitle,
          difficulty: stageDiff,
          companyHex: stageHex,
          linkedModelKey: inferLinkedModelKey(blobJ, ''),
          linkedOperatorSlug: inferLinkedOperatorSlug(blobJ, ''),
          formula: '',
          codeSnippet: ''
        });
      }
    }

    // 2. 147 questions from SQX_DILEMMAS_PACK.items (49 chapters x 3 R&D dilemma cards)
    var dilemmaItems = (global.SQX_DILEMMAS_PACK && Array.isArray(global.SQX_DILEMMAS_PACK.items))
      ? global.SQX_DILEMMAS_PACK.items : [];
    var storyById = (global.SQX_DATA && global.SQX_DATA.STORY_BY_ID) ? global.SQX_DATA.STORY_BY_ID : {};
    for (var dIdx = 0; dIdx < dilemmaItems.length; dIdx++) {
      var dl = dilemmaItems[dIdx];
      if (!dl || !Array.isArray(dl.opts) || dl.opts.length < 2) continue;
      var dlTitle = cleanProseText(dl.title || '');
      var dlSit = cleanProseText(dl.situation || '');
      var dlQ = cleanProseText(dl.q || (dlSit ? (dlTitle + ' ' + dlSit) : dlTitle));
      var dlOpts = dl.opts.map(cleanProseText);
      var dlPick = cleanProseText(dl.teamPick || '');
      var dlWhyRaw = cleanProseText(dl.why || '');
      var dlWhy = dlPick
        ? (dlPick + (/[。！？!?]$/.test(dlPick) ? '\n' : '。\n') + dlWhyRaw)
        : dlWhyRaw;
      var dlCompany = cleanProseText(dl.company || '');
      var dlYear = String(dl.year || '');
      var dlChId = String(dl.chapterId || '');
      var dlChTitle = cleanProseText(dl.chapterTitle || '');
      var stMeta = storyById[dlChId] || null;
      var blobD = dlTitle + ' ' + dlSit + ' ' + dlChTitle + ' ' + dlWhy;
      var dlCat = classifyLegacyCategory(blobD, 'architecture');
      var dlYearNum = parseInt(dlYear, 10) || 2024;
      var dlModelKey = (stMeta && Array.isArray(stMeta.modelIds) && resolveValidModelKey(stMeta.modelIds)) ||
        inferLinkedModelKey(blobD, '');
      dilemmas.push({
        id: 'dilemma:' + String(dl.id || ('dil-' + (dIdx + 1))),
        topic: 'dilemmas',
        topicLabel: QUIZ_TOPIC_LABELS.dilemmas,
        source: 'dilemmas',
        isScenario: true,
        category: dlCat,
        categoryLabel: QUIZ_CATEGORY_LABELS[dlCat] || '架构机制',
        badge: cleanProseText(dlCompany + (dlYear ? ' · ' + dlYear : '') + (dlChId ? ' · ' + dlChId : '')),
        stageNo: '',
        title: dlTitle || dlChTitle,
        q: dlQ,
        opts: dlOpts,
        a: Number.isInteger(dl.a) && dl.a >= 0 && dl.a < dlOpts.length ? dl.a : 0,
        why: dlWhy,
        tag: dlCompany ? (dlCompany + ' · ' + dlChTitle) : dlChTitle,
        difficulty: dlYearNum >= 2025 ? 'hard' : 'medium',
        companyHex: dl.companyHex || getCompanyHex(dlCompany),
        linkedModelKey: dlModelKey,
        linkedOperatorSlug: inferLinkedOperatorSlug(blobD, ''),
        formula: '',
        codeSnippet: ''
      });
    }

    // 3a. 24 questions from SQX_LEARNING_DATA.SCENARIO_BANK
    var rawScenarios = (global.SQX_LEARNING_DATA && Array.isArray(global.SQX_LEARNING_DATA.SCENARIO_BANK))
      ? global.SQX_LEARNING_DATA.SCENARIO_BANK : [];
    for (var i = 0; i < rawScenarios.length; i++) {
      var sc = rawScenarios[i];
      if (!sc) continue;
      var domKey = String(sc.domain || 'architecture').toLowerCase();
      var scCat = SCENARIO_QUIZ_CATEGORY[domKey] || 'serving';
      var scCatLabel = QUIZ_CATEGORY_LABELS[scCat] || '部署与应用';
      var meta = SCENARIO_DOMAIN_META[domKey] || { label: '工程两难', hex: '#3961DF' };
      var rawFormula = (sc.id && SCENARIO_FORMULAS[sc.id]) ? SCENARIO_FORMULAS[sc.id] : '';
      var scQ = cleanProseText(sc.q || '');
      var scWhy = cleanProseText(sc.why || '');
      var scTitle = makeScenarioTitle(sc, meta.label, i);
      var blobS = scTitle + ' ' + scQ + ' ' + scWhy;

      scenarios.push({
        id: 'scenario:' + String(sc.id || ('sc-' + (i + 1))),
        topic: 'scenarios',
        topicLabel: QUIZ_TOPIC_LABELS.scenarios,
        source: 'scenario',
        isScenario: true,
        category: scCat,
        categoryLabel: scCatLabel,
        badge: cleanProseText(meta.label + (sc.level ? ' · ' + sc.level : '')),
        stageNo: '',
        title: scTitle,
        q: scQ,
        opts: (Array.isArray(sc.opts) ? sc.opts : []).map(cleanProseText),
        a: Number.isInteger(sc.a) ? sc.a : 0,
        why: scWhy,
        tag: meta.label,
        difficulty: sc.level === '高级' ? 'hard' : 'medium',
        companyHex: meta.hex,
        linkedModelKey: inferLinkedModelKey(blobS, ''),
        linkedOperatorSlug: inferLinkedOperatorSlug(blobS, ''),
        formula: rawFormula ? formatFormulaForMath(rawFormula) : '',
        codeSnippet: ''
      });
    }

    // 3b. 18 steps from SQX_DEEP_DATA.CASE_SANDBOXES (6 cases x 3 steps)
    var sandboxes = (global.SQX_DEEP_DATA && Array.isArray(global.SQX_DEEP_DATA.CASE_SANDBOXES))
      ? global.SQX_DEEP_DATA.CASE_SANDBOXES : [];
    for (var cIdx = 0; cIdx < sandboxes.length; cIdx++) {
      var cb = sandboxes[cIdx];
      if (!cb || !Array.isArray(cb.steps)) continue;
      var cbCat = cb.domainId === 'train' ? 'training' : (cb.domainId === 'arch' ? 'architecture' : 'serving');
      var cbTitle = cleanProseText(cb.title || '');
      var cbDomain = cleanProseText(cb.domain || '排障沙盘');
      var cbNo = String(cb.no || String(cIdx + 1).padStart(2, '0'));
      var cbAccent = cb.accent || '#3961DF';

      for (var stIdx = 0; stIdx < cb.steps.length; stIdx++) {
        var step = cb.steps[stIdx];
        if (!step || !Array.isArray(step.opts) || step.opts.length < 2) continue;
        var bestIdx = 0;
        var bestScore = -Infinity;
        var stepOpts = [];
        for (var oi = 0; oi < step.opts.length; oi++) {
          var optObj = step.opts[oi] || {};
          stepOpts.push(cleanProseText(optObj.label || ''));
          var scoreNum = Number(optObj.score);
          if (Number.isFinite(scoreNum) && scoreNum > bestScore) {
            bestScore = scoreNum;
            bestIdx = oi;
          }
        }
        var winOpt = step.opts[bestIdx] || {};
        var verdictStr = cleanProseText(winOpt.verdict || '').trim();
        var impactStr = cleanProseText(winOpt.impact || '').trim();
        var stepWhy = verdictStr && impactStr
          ? (verdictStr + (/[。！？!?]$/.test(verdictStr) ? ' ' : '。') + '工程影响：' + impactStr)
          : (verdictStr || impactStr);
        var stepSit = cleanProseText(step.situation || '').trim();
        var stepQuestion = cleanProseText(step.question || '').trim();
        var stepQ = stepSit && stepQuestion
          ? (stepSit + ' ' + stepQuestion)
          : (stepQuestion || stepSit);
        var stepNoLabel = cleanProseText(step.stepNo || ('STEP 0' + (stIdx + 1)));
        var blobC = cbTitle + ' ' + stepQ + ' ' + stepWhy;

        scenarios.push({
          id: 'sandbox:' + String(cb.id || ('case-' + (cIdx + 1))) + '-s' + (stIdx + 1),
          topic: 'scenarios',
          topicLabel: QUIZ_TOPIC_LABELS.scenarios,
          source: 'sandbox',
          isScenario: true,
          category: cbCat,
          categoryLabel: QUIZ_CATEGORY_LABELS[cbCat] || '部署与应用',
          badge: '排障沙盘 ' + cbNo + ' · ' + stepNoLabel,
          stageNo: cbNo,
          title: cbTitle,
          q: stepQ,
          opts: stepOpts,
          a: bestIdx,
          why: stepWhy,
          tag: cbDomain,
          difficulty: 'hard',
          companyHex: cbAccent,
          linkedModelKey: inferLinkedModelKey(blobC + ' ' + (cb.brief || ''), ''),
          linkedOperatorSlug: inferLinkedOperatorSlug(blobC + ' ' + (cb.brief || ''), ''),
          formula: '',
          codeSnippet: ''
        });
      }
    }

    // 4. 10 choice-type exams from SQX_DEEP_DATA.DEEP_MODULES[].exam
    var deepMods = (global.SQX_DEEP_DATA && Array.isArray(global.SQX_DEEP_DATA.DEEP_MODULES))
      ? global.SQX_DEEP_DATA.DEEP_MODULES : [];
    for (var mIdx = 0; mIdx < deepMods.length; mIdx++) {
      var mod = deepMods[mIdx];
      if (!mod || !Array.isArray(mod.exam)) continue;
      var modCat = DEEP_MOD_CATEGORY[mod.id] || 'architecture';
      var modNo = String(mod.no || String(mIdx + 1).padStart(2, '0'));
      var modTitle = cleanProseText(mod.title || '');
      var modAccent = mod.accent || '#7048D6';
      var modModelKey = inferLinkedModelKey(modTitle + ' ' + (mod.configModel || ''), mod.kbHref || '');
      var modOpSlug = DEEP_MOD_OP[mod.id] || inferLinkedOperatorSlug(modTitle, '');

      for (var eIdx = 0; eIdx < mod.exam.length; eIdx++) {
        var ex = mod.exam[eIdx];
        if (!ex || ex.type !== 'choice' || !Array.isArray(ex.opts) || ex.opts.length < 2) continue;
        var exOpts = ex.opts.map(cleanProseText);
        var exQ = cleanProseText(ex.prompt || '');
        var exWhy = cleanProseText(ex.explain || '');
        var exTag = cleanProseText(ex.tag || mod.badge || mod.id);
        deep.push({
          id: 'deep:' + String(ex.id || (mod.id + '-c' + (eIdx + 1))),
          topic: 'deep',
          topicLabel: QUIZ_TOPIC_LABELS.deep,
          source: 'deep',
          isScenario: false,
          category: modCat,
          categoryLabel: QUIZ_CATEGORY_LABELS[modCat] || '架构机制',
          badge: '深水专题 ' + modNo + ' · ' + exTag,
          stageNo: modNo,
          title: modTitle,
          q: exQ,
          opts: exOpts,
          a: Number.isInteger(ex.a) && ex.a >= 0 && ex.a < exOpts.length ? ex.a : 0,
          why: exWhy,
          tag: exTag,
          difficulty: 'hard',
          companyHex: modAccent,
          linkedModelKey: modModelKey || inferLinkedModelKey(exQ + ' ' + exWhy, ''),
          linkedOperatorSlug: modOpSlug || inferLinkedOperatorSlug(exQ + ' ' + exWhy, ''),
          formula: '',
          codeSnippet: ex.codeSnippet ? String(ex.codeSnippet) : ''
        });
      }
    }

    var all = journey.concat(dilemmas, scenarios, deep);
    _quizQuestionsCache = {
      all: all,
      journey: journey,
      dilemmas: dilemmas,
      scenarios: scenarios,
      deep: deep
    };
    return _quizQuestionsCache;
  }

  function getQuizCounts() {
    var cache = buildQuizQuestionsCache();
    return {
      all: cache.all.length,
      journey: cache.journey.length,
      dilemmas: cache.dilemmas.length,
      scenarios: cache.scenarios.length,
      deep: cache.deep.length
    };
  }

  function getQuizQuestions(topic) {
    var cache = buildQuizQuestionsCache();
    var key = String(topic || 'all').trim().toLowerCase();
    if (key === 'all' || !key) {
      return cache.all.slice();
    }
    if (key === 'journey' || key === 'dilemmas' || key === 'scenarios' || key === 'deep') {
      return cache[key].slice();
    }
    if (key === 'principles') {
      return cache.journey.concat(cache.deep);
    }
    if (key === 'engineering') {
      return cache.scenarios.slice();
    }
    if (key === 'arch') {
      return cache.all.filter(function (q) {
        return q.category === 'architecture' || ARCH_FILTER_RE.test(q.badge + ' ' + q.tag + ' ' + q.q + ' ' + q.why);
      });
    }
    if (key === 'training') {
      return cache.all.filter(function (q) {
        return q.category === 'training' || TRAIN_FILTER_RE.test(q.badge + ' ' + q.tag + ' ' + q.q + ' ' + q.why);
      });
    }
    if (key === 'wrong') {
      var wrongSet = Object.create(null);
      for (var w = 0; w < _quizState.wrongIds.length; w++) {
        wrongSet[_quizState.wrongIds[w]] = true;
      }
      return cache.all.filter(function (q) { return Boolean(wrongSet[q.id]); });
    }
    if (key === 'foundation' || key === 'architecture' || key === 'serving') {
      return cache.all.filter(function (q) { return q.category === key; });
    }
    return cache.all.slice();
  }

  /* -------------------- 322 Full Offline Knowledge Study Cards -------------------- */

  var TECH_TYPE_LABELS = {
    architecture: '核心架构',
    pretraining: '预训练演进',
    alignment: '对齐与后训练',
    reasoning: '推理范式',
    multimodal: '多模态融合',
    serving: '推理系统',
    agent: '智能体与工具',
    evaluation: '评测体系',
    efficiency: '效率优化',
    data: '数据工程'
  };

  var TECH_TYPE_HEX = {
    architecture: '#3961DF',
    pretraining: '#139271',
    alignment: '#D4881A',
    reasoning: '#7048D6',
    multimodal: '#D1453D',
    serving: '#0E84A2',
    agent: '#0C6E54',
    evaluation: '#2B303A',
    efficiency: '#0E84A2',
    data: '#139271'
  };

  function buildStudyCardsCache() {
    if (_studyCardsCache) return _studyCardsCache;

    // 1. 154 Model cards from SQX_KB.MODELS
    var modelCards = [];
    var allModels = ensureModels();
    for (var mIdx = 0; mIdx < allModels.length; mIdx++) {
      var m = allModels[mIdx];
      var decLabel = cleanProseText(m.decoderZh || m.decoder || '解码器');
      var attnClean = cleanProseText(m.attention || '架构未公开');
      var mixClean = cleanProseText(m.layerMix || '');
      var totalStr = cleanProseText(m.total || '未公开');
      var activeStr = cleanProseText(m.active || m.total || '未公开');
      var kvStr = cleanProseText(m.kv || '未公开');
      var frontStr = cleanProseText(
        m.summary || (decLabel + ' · ' + attnClean + ' · 单字KV ' + kvStr)
      );
      var backStr = cleanProseText(
        m.detail || m.summary || (m.name + ' 属于 ' + m.company + ' 的 ' + decLabel + ' 架构模型，支持 ' + m.contextLabel + ' 上下文窗口。')
      );
      var mBullets = [
        '注意力与层结构：' + attnClean + (mixClean ? '（' + mixClean + '）' : ''),
        '参数与激活：总参 ' + totalStr + ' / 激活 ' + activeStr + '（' + decLabel + '）',
        '上下文与 KV 账本：窗口 ' + cleanProseText(m.contextLabel || '未公开') + ' · 单字 KV ' + kvStr +
          (m.kvRating && m.kvRating !== '未公开' ? '（' + cleanProseText(m.kvRating) + '）' : '')
      ];
      modelCards.push({
        id: 'model:' + m.key,
        topic: 'model',
        topicLabel: '模型档案',
        category: 'model',
        categoryLabel: '模型档案',
        badge: cleanProseText(m.company + ' · ' + decLabel),
        companyHex: m.companyHex,
        title: cleanProseText(m.name),
        subtitle: cleanProseText(m.company + (m.date ? ' · ' + m.date : '')),
        metric: totalStr + ' / ' + activeStr,
        front: frontStr,
        back: backStr,
        bullets: mBullets,
        formula: '',
        linkedModelKey: m.key,
        linkedOperatorSlug: inferLinkedOperatorSlug(attnClean + ' ' + mixClean + ' ' + decLabel + ' ' + (m.concepts || []).join(' '), '')
      });
    }

    // 2. 44 Interview cards from SQX_INTERVIEWS_DATA.QUESTIONS
    var interviews = [];
    var ivData = global.SQX_INTERVIEWS_DATA;
    var ivDomains = Object.create(null);
    if (ivData && Array.isArray(ivData.DOMAINS)) {
      for (var dIdx = 0; dIdx < ivData.DOMAINS.length; dIdx++) {
        ivDomains[ivData.DOMAINS[dIdx].id] = ivData.DOMAINS[dIdx];
      }
    }
    var rawInterviews = (ivData && Array.isArray(ivData.QUESTIONS)) ? ivData.QUESTIONS : [];
    for (var iIdx = 0; iIdx < rawInterviews.length; iIdx++) {
      var iv = rawInterviews[iIdx];
      if (!iv) continue;
      var domObj = ivDomains[iv.domain] || { short: '核心面试', accent: '#0E84A2' };
      var coList = Array.isArray(iv.companies) ? iv.companies : [];
      var ivLinkHint = (Array.isArray(iv.links) && iv.links.length) ? iv.links.map(function (x) { return x.href || ''; }).join(' ') : '';
      var ivBlob = (iv.title || '') + ' ' + (iv.coreAnswer || '');
      interviews.push({
        id: 'interview:' + String(iv.id || ('iv-' + (iIdx + 1))),
        topic: 'interview',
        topicLabel: '大厂面经',
        category: 'interview',
        categoryLabel: '大厂面经',
        badge: cleanProseText(domObj.short + ' · 面经 30 秒'),
        companyHex: resolveCompaniesHex(coList, domObj.accent || '#0E84A2'),
        title: cleanProseText(iv.title || ''),
        subtitle: cleanProseText(coList.length ? coList.slice(0, 2).join(' / ') : domObj.short),
        metric: cleanProseText((DIFF_ZH[iv.difficulty] || '进阶') + ' · 高频 ' + (iv.freq || 4) + '/5'),
        front: cleanProseText(iv.blindPrompt || iv.title || ''),
        back: cleanProseText(iv.coreAnswer || ''),
        bullets: (Array.isArray(iv.rubricPoints) ? iv.rubricPoints : []).slice(0, 3).map(cleanProseText),
        formula: formatFormulaForMath(iv.formula || ''),
        linkedModelKey: inferLinkedModelKey(ivBlob, ivLinkHint),
        linkedOperatorSlug: inferLinkedOperatorSlug(ivBlob, ivLinkHint)
      });
    }

    // 3. 32 Concept cards from SQX_LEARNING_DATA.GLOSSARY
    var concepts = [];
    var glossary = (global.SQX_LEARNING_DATA && Array.isArray(global.SQX_LEARNING_DATA.GLOSSARY))
      ? global.SQX_LEARNING_DATA.GLOSSARY : [];
    for (var gIdx = 0; gIdx < glossary.length; gIdx++) {
      var g = glossary[gIdx];
      if (!g) continue;
      var gBlob = (g.term || '') + ' ' + (g.en || '') + ' ' + (g.def || '');
      concepts.push({
        id: 'concept:' + (gIdx + 1),
        topic: 'concept',
        topicLabel: '核心概念',
        category: 'concept',
        categoryLabel: '核心概念',
        badge: cleanProseText('核心概念 · ' + (g.cat || '大模型通识')),
        companyHex: '#139271',
        title: cleanProseText(g.term || ''),
        subtitle: cleanProseText(g.en || ''),
        metric: cleanProseText(g.cat || '大模型通识'),
        front: cleanProseText(g.def || ''),
        back: cleanProseText(g.intuition || ''),
        bullets: [],
        formula: '',
        linkedModelKey: inferLinkedModelKey(gBlob, g.href || ''),
        linkedOperatorSlug: inferLinkedOperatorSlug(gBlob, g.href || '')
      });
    }

    // 4. 32 Paper cards from SQX_LEARNING_DATA.PAPERS
    var papers = [];
    var rawPapers = (global.SQX_LEARNING_DATA && Array.isArray(global.SQX_LEARNING_DATA.PAPERS))
      ? global.SQX_LEARNING_DATA.PAPERS : [];
    for (var pIdx = 0; pIdx < rawPapers.length; pIdx++) {
      var pp = rawPapers[pIdx];
      if (!pp) continue;
      var ppBullets = [];
      if (pp.prereq) ppBullets.push('前置基础：' + cleanProseText(pp.prereq));
      ppBullets.push('演进脉络：' + cleanProseText((pp.track || '核心文献') + (pp.org ? ' · ' + pp.org : '') + (pp.year ? ' (' + pp.year + ')' : '')));
      if (pp.siteLabel) ppBullets.push('关联精读：' + cleanProseText(pp.siteLabel));
      var ppBlob = (pp.title || '') + ' ' + (pp.tldr || '') + ' ' + (pp.whyNow || '');
      papers.push({
        id: 'paper:' + String(pp.id || ('p-' + (pIdx + 1))),
        topic: 'paper',
        topicLabel: '必读论文',
        category: 'paper',
        categoryLabel: '必读论文',
        badge: cleanProseText((pp.track || '必读论文') + (pp.level ? ' · ' + pp.level : '')),
        companyHex: resolveCompaniesHex([pp.org], '#D4881A'),
        title: cleanProseText(pp.title || ''),
        subtitle: cleanProseText((pp.year ? pp.year + ' · ' : '') + (pp.org || '')),
        metric: cleanProseText((pp.year ? String(pp.year) : '') + (pp.level ? ' · ' + pp.level : '')),
        front: cleanProseText(pp.tldr || ''),
        back: cleanProseText(pp.whyNow || pp.tldr || ''),
        bullets: ppBullets,
        formula: '',
        url: String(pp.url || ''),
        linkedModelKey: inferLinkedModelKey(ppBlob, pp.siteHref || ''),
        linkedOperatorSlug: inferLinkedOperatorSlug(ppBlob, pp.siteHref || '')
      });
    }

    // 5. 32 Tech Node cards from SQX_DATA.TECH_NODES
    var techCards = [];
    var rawTechs = (global.SQX_DATA && Array.isArray(global.SQX_DATA.TECH_NODES))
      ? global.SQX_DATA.TECH_NODES : [];
    for (var tIdx = 0; tIdx < rawTechs.length; tIdx++) {
      var tn = rawTechs[tIdx];
      if (!tn) continue;
      var tnType = String(tn.type || 'architecture').toLowerCase();
      var tnTypeLabel = TECH_TYPE_LABELS[tnType] || tn.type || '技术节点';
      var tnEra = tn.year ? (String(tn.year) + (tn.month ? '-' + String(tn.month).padStart(2, '0') : '')) : '';
      var tnBullets = [];
      if (tn.benefit) tnBullets.push('核心收益：' + cleanProseText(tn.benefit));
      if (tn.cost) tnBullets.push('工程代价：' + cleanProseText(tn.cost));
      if (tn.why || tn.note) tnBullets.push('演进动因：' + cleanProseText(tn.why || tn.note));
      var tnBlob = (tn.title || '') + ' ' + (tn.fullName || '') + ' ' + (tn.summary || '');
      var tnModelKey = (Array.isArray(tn.modelIds) && resolveValidModelKey(tn.modelIds)) ||
        inferLinkedModelKey(tnBlob, '');
      techCards.push({
        id: 'tech:' + String(tn.id || ('t-' + (tIdx + 1))),
        topic: 'tech',
        topicLabel: '技术节点',
        category: 'tech',
        categoryLabel: '技术节点',
        badge: cleanProseText(tnTypeLabel + (tn.year ? ' · ' + tn.year : '')),
        companyHex: TECH_TYPE_HEX[tnType] || '#0E84A2',
        title: cleanProseText(tn.title || ''),
        subtitle: cleanProseText((tn.fullName || tnTypeLabel) + (tnEra ? ' · ' + tnEra : '')),
        metric: cleanProseText((tn.year ? String(tn.year) + ' · ' : '') + tnTypeLabel),
        front: cleanProseText(tn.summary || tn.what || ''),
        back: cleanProseText(tn.what || tn.how || tn.summary || ''),
        bullets: tnBullets.slice(0, 3),
        formula: '',
        linkedModelKey: tnModelKey,
        linkedOperatorSlug: inferLinkedOperatorSlug(tnBlob, '')
      });
    }

    // 6. 18 Operator cards from SQX_ARENA_DATA.PROBLEMS
    var operators = [];
    var rawOps = (global.SQX_ARENA_DATA && Array.isArray(global.SQX_ARENA_DATA.PROBLEMS))
      ? global.SQX_ARENA_DATA.PROBLEMS : [];
    for (var oIdx = 0; oIdx < rawOps.length; oIdx++) {
      var op = rawOps[oIdx];
      if (!op) continue;
      var opNo = Number(op.no || (oIdx + 1));
      var opFormula = (Array.isArray(op.formulas) && op.formulas.length)
        ? formatFormulaForMath(op.formulas[0])
        : formatFormulaForMath(op.formula || '');
      var opBack = cleanProseText(
        op.complexityNote ||
        (Array.isArray(op.kernelDiffs) && op.kernelDiffs[0] ? op.kernelDiffs[0].production : '') ||
        ''
      );
      var opSlug = String(op.slug || ('op-' + (oIdx + 1)));
      var opRoutesStr = (Array.isArray(op.relatedRoutes) ? op.relatedRoutes.map(function (x) { return x.href || ''; }).join(' ') : '');
      operators.push({
        id: 'operator:' + opSlug,
        topic: 'operator',
        topicLabel: '核心算子',
        category: 'operator',
        categoryLabel: '核心算子',
        badge: '算子 #' + String(opNo).padStart(2, '0'),
        companyHex: resolveCompaniesHex(op.companies, '#7048D6'),
        title: cleanProseText(op.title || ''),
        subtitle: cleanProseText(op.subtitle || ''),
        metric: '#' + String(opNo).padStart(2, '0') + ' · ' + (DIFF_ZH[op.difficulty] || '进阶'),
        front: cleanProseText(op.problemDesc || ''),
        back: opBack,
        bullets: (Array.isArray(op.hints) ? op.hints : []).slice(0, 3).map(cleanProseText),
        formula: opFormula,
        linkedModelKey: inferLinkedModelKey((op.title || '') + ' ' + (op.problemDesc || ''), opRoutesStr),
        linkedOperatorSlug: opSlug
      });
    }

    // 7. 10 Formula cards from SQX_LEARNING_DATA.FORMULAS
    var formulas = [];
    var rawFormulas = (global.SQX_LEARNING_DATA && Array.isArray(global.SQX_LEARNING_DATA.FORMULAS))
      ? global.SQX_LEARNING_DATA.FORMULAS : [];
    for (var fIdx = 0; fIdx < rawFormulas.length; fIdx++) {
      var f = rawFormulas[fIdx];
      if (!f) continue;
      var varBullets = (Array.isArray(f.vars) ? f.vars : []).map(function (pair) {
        var sym = cleanProseText(pair && pair[0] != null ? pair[0] : '');
        var desc = cleanProseText(pair && pair[1] != null ? pair[1] : '');
        return sym ? (sym + '：' + desc) : desc;
      });
      var intuitionClean = cleanProseText(f.intuition || '');
      var fBlob = (f.title || '') + ' ' + intuitionClean;
      formulas.push({
        id: 'formula:' + String(f.id || ('eq-' + (fIdx + 1))),
        topic: 'formula',
        topicLabel: '核心公式',
        category: 'formula',
        categoryLabel: '核心公式',
        badge: cleanProseText((f.no || ('EQ. ' + String(fIdx + 1).padStart(2, '0'))) + ' · ' + (f.cat || '核心公式')),
        companyHex: '#3961DF',
        title: cleanProseText(f.title || ''),
        subtitle: cleanProseText(f.cat || ''),
        metric: cleanProseText(f.no || ('EQ.' + String(fIdx + 1).padStart(2, '0'))),
        front: intuitionClean,
        back: intuitionClean,
        bullets: varBullets,
        formula: formatFormulaForMath(f.expr || ''),
        linkedModelKey: inferLinkedModelKey(fBlob, ''),
        linkedOperatorSlug: inferLinkedOperatorSlug(fBlob, '')
      });
    }

    var all = concepts.concat(formulas, interviews, operators, techCards, papers, modelCards);
    _studyCardsCache = {
      all: all,
      model: modelCards,
      interview: interviews,
      concept: concepts,
      paper: papers,
      tech: techCards,
      operator: operators,
      formula: formulas
    };
    return _studyCardsCache;
  }

  function getStudyCardCounts() {
    var cache = buildStudyCardsCache();
    return {
      all: cache.all.length,
      model: cache.model.length,
      interview: cache.interview.length,
      concept: cache.concept.length,
      paper: cache.paper.length,
      tech: cache.tech.length,
      operator: cache.operator.length,
      formula: cache.formula.length
    };
  }

  function getStudyCards(topic) {
    var cache = buildStudyCardsCache();
    var key = String(topic || 'all').trim().toLowerCase();
    if (
      key === 'model' ||
      key === 'interview' ||
      key === 'concept' ||
      key === 'paper' ||
      key === 'tech' ||
      key === 'operator' ||
      key === 'formula'
    ) {
      return cache[key].slice();
    }
    if (key === 'review') {
      var reviewSet = Object.create(null);
      for (var i = 0; i < _progressState.reviewIds.length; i++) {
        reviewSet[_progressState.reviewIds[i]] = true;
      }
      return cache.all.filter(function (c) { return Boolean(reviewSet[c.id]); });
    }
    return cache.all.slice();
  }

  /* -------------------- 5 Deep Technical Modules (SQX_DEEP_DATA.DEEP_MODULES) -------------------- */

  function getDeepModules() {
    if (_deepModulesCache && (_deepModulesCache.length > 0 || !global.SQX_DEEP_DATA)) {
      return _deepModulesCache;
    }
    var rawList = (global.SQX_DEEP_DATA && Array.isArray(global.SQX_DEEP_DATA.DEEP_MODULES))
      ? global.SQX_DEEP_DATA.DEEP_MODULES : [];
    if (!rawList.length) return [];
    _deepModulesCache = rawList.map(function (mod) {
      return {
        id: String(mod.id || ''),
        no: String(mod.no || ''),
        badge: cleanProseText(mod.badge || ''),
        accent: String(mod.accent || '#7048D6'),
        ink: String(mod.ink || mod.accent || '#522FB0'),
        roleTags: Array.isArray(mod.roleTags) ? mod.roleTags.map(cleanProseText) : [],
        techId: String(mod.techId || ''),
        kbHref: String(mod.kbHref || ''),
        kbLabel: cleanProseText(mod.kbLabel || ''),
        tier: String(mod.tier || 'free'),
        tierLabel: cleanProseText(mod.tierLabel || ''),
        calcType: String(mod.calcType || ''),
        title: cleanProseText(mod.title || ''),
        subtitle: cleanProseText(mod.subtitle || ''),
        readMins: Number(mod.readMins || 20),
        configModel: cleanProseText(mod.configModel || ''),
        configSpecs: (Array.isArray(mod.configSpecs) ? mod.configSpecs : []).map(function (cs) {
          return {
            k: cleanProseText(cs.k || ''),
            v: cleanProseText(cs.v || ''),
            note: cleanProseText(cs.note || '')
          };
        }),
        tensorFlow: (Array.isArray(mod.tensorFlow) ? mod.tensorFlow : []).map(function (tf) {
          return {
            step: cleanProseText(tf.step || ''),
            op: formatFormulaForMath(tf.op || ''),
            shape: cleanProseText(tf.shape || ''),
            note: cleanProseText(tf.note || '')
          };
        }),
        derivations: (Array.isArray(mod.derivations) ? mod.derivations : []).map(function (dv) {
          return {
            no: cleanProseText(dv.no || ''),
            title: cleanProseText(dv.title || ''),
            formula: formatFormulaForMath(dv.formula || ''),
            explain: cleanProseText(dv.explain || '')
          };
        }),
        compareTable: mod.compareTable ? {
          caption: cleanProseText(mod.compareTable.caption || ''),
          headers: (Array.isArray(mod.compareTable.headers) ? mod.compareTable.headers : []).map(cleanProseText),
          rows: (Array.isArray(mod.compareTable.rows) ? mod.compareTable.rows : []).map(function (row) {
            return Array.isArray(row) ? row.map(cleanProseText) : [];
          })
        } : null,
        codeTitle: cleanProseText(mod.codeTitle || ''),
        codeLang: String(mod.codeLang || 'python'),
        code: String(mod.code || ''),
        codeNotes: (Array.isArray(mod.codeNotes) ? mod.codeNotes : []).map(cleanProseText),
        exam: (Array.isArray(mod.exam) ? mod.exam : []).map(function (ex) {
          return {
            type: String(ex.type || 'choice'),
            id: String(ex.id || ''),
            tag: cleanProseText(ex.tag || ''),
            prompt: cleanProseText(ex.prompt || ''),
            codeSnippet: ex.codeSnippet ? String(ex.codeSnippet) : '',
            opts: Array.isArray(ex.opts) ? ex.opts.map(cleanProseText) : [],
            a: Number.isInteger(ex.a) ? ex.a : 0,
            unit: ex.unit ? String(ex.unit) : '',
            answer: ex.answer !== undefined ? ex.answer : null,
            tolerance: ex.tolerance !== undefined ? ex.tolerance : null,
            hint: cleanProseText(ex.hint || ''),
            explain: cleanProseText(ex.explain || '')
          };
        }),
        interviews: (Array.isArray(mod.interviews) ? mod.interviews : []).map(function (iv) {
          return {
            round: cleanProseText(iv.round || ''),
            q: cleanProseText(iv.q || ''),
            trap: cleanProseText(iv.trap || ''),
            modelAnswer: cleanProseText(iv.modelAnswer || ''),
            followUpHint: cleanProseText(iv.followUpHint || '')
          };
        })
      };
    });
    return _deepModulesCache;
  }

  /* -------------------- 6 Production Troubleshooting Sandboxes (SQX_DEEP_DATA.CASE_SANDBOXES) -------------------- */

  function getCaseSandboxes() {
    if (_caseSandboxesCache && (_caseSandboxesCache.length > 0 || !global.SQX_DEEP_DATA)) {
      return _caseSandboxesCache;
    }
    var rawList = (global.SQX_DEEP_DATA && Array.isArray(global.SQX_DEEP_DATA.CASE_SANDBOXES))
      ? global.SQX_DEEP_DATA.CASE_SANDBOXES : [];
    if (!rawList.length) return [];
    _caseSandboxesCache = rawList.map(function (cb) {
      return {
        id: String(cb.id || ''),
        no: String(cb.no || ''),
        tier: String(cb.tier || 'free'),
        tierLabel: cleanProseText(cb.tierLabel || ''),
        domain: cleanProseText(cb.domain || ''),
        domainId: String(cb.domainId || 'serving'),
        accent: String(cb.accent || '#3961DF'),
        ink: String(cb.ink || cb.accent || '#2546B2'),
        title: cleanProseText(cb.title || ''),
        roleTarget: cleanProseText(cb.roleTarget || ''),
        estMins: Number(cb.estMins || 8),
        brief: cleanProseText(cb.brief || ''),
        telemetry: (Array.isArray(cb.telemetry) ? cb.telemetry : []).map(function (t) {
          return { k: cleanProseText(t.k || ''), v: cleanProseText(t.v || '') };
        }),
        logSnippet: String(cb.logSnippet || ''),
        diagnosticCommands: (Array.isArray(cb.diagnosticCommands) ? cb.diagnosticCommands : []).map(function (cmd) {
          return {
            id: String(cmd.id || ''),
            cmd: String(cmd.cmd || ''),
            label: cleanProseText(cmd.label || ''),
            summary: cleanProseText(cmd.summary || ''),
            output: String(cmd.output || '')
          };
        }),
        calcGate: cb.calcGate ? {
          id: String(cb.calcGate.id || ''),
          title: cleanProseText(cb.calcGate.title || ''),
          prompt: cleanProseText(cb.calcGate.prompt || ''),
          expected: cb.calcGate.expected,
          tolerance: cb.calcGate.tolerance,
          unit: String(cb.calcGate.unit || ''),
          points: Number(cb.calcGate.points || 30),
          hint: cleanProseText(cb.calcGate.hint || ''),
          explain: cleanProseText(cb.calcGate.explain || '')
        } : null,
        steps: (Array.isArray(cb.steps) ? cb.steps : []).map(function (st) {
          return {
            stepNo: cleanProseText(st.stepNo || ''),
            situation: cleanProseText(st.situation || ''),
            question: cleanProseText(st.question || ''),
            opts: (Array.isArray(st.opts) ? st.opts : []).map(function (o) {
              return {
                key: String(o.key || ''),
                label: cleanProseText(o.label || ''),
                score: Number(o.score || 0),
                tag: cleanProseText(o.tag || ''),
                impact: cleanProseText(o.impact || ''),
                verdict: cleanProseText(o.verdict || '')
              };
            })
          };
        }),
        checklistTitle: cleanProseText(cb.checklistTitle || ''),
        checklist: (Array.isArray(cb.checklist) ? cb.checklist : []).map(cleanProseText)
      };
    });
    return _caseSandboxesCache;
  }

  /* -------------------- Real Per-Model Architectural Components (SQX_KB_COMPONENTS) -------------------- */

  var COMP_CATEGORY_LABELS = {
    io: '输入与输出',
    norm: '归一化与稳态',
    attention: '序列混合 / 注意力',
    residual: '残差与拓扑流',
    moe: '稀疏专家路由',
    ffn: '前馈记忆网络',
    closed: '公开披露边界'
  };

  var COMPONENT_ARENA_MAP = {
    token_input: 'bpe-merge',
    token_embed: 'bpe-merge',
    pos_rope: 'rope-1d',
    norm_rms: 'rmsnorm-swiglu',
    norm_layer: 'rmsnorm-swiglu',
    qk_norm: 'rmsnorm-swiglu',
    attn_qkv_proj: 'sdpa-causal',
    attn_mha: 'sdpa-causal',
    attn_gqa: 'gqa-kv-cache',
    attn_mla: 'mla-absorb',
    attn_sparse: 'flash-online-softmax',
    attn_csa_encoder: 'flash-online-softmax',
    attn_out_proj: 'sdpa-causal',
    ssm_mamba2: 'gqa-kv-cache',
    linear_deltanet_mlstm: 'gqa-kv-cache',
    ffn_swiglu: 'rmsnorm-swiglu',
    ffn_geglu_gelu: 'rmsnorm-swiglu',
    ffn_gate_up_proj: 'rmsnorm-swiglu',
    ffn_activation: 'rmsnorm-swiglu',
    ffn_down_proj: 'rmsnorm-swiglu',
    moe_router: 'moe-topk-router',
    moe_routed_experts: 'moe-topk-router',
    moe_shared_expert: 'moe-topk-router',
    moe_latent_shortcut: 'moe-topk-router',
    moe_weighted_sum: 'moe-topk-router',
    final_norm: 'rmsnorm-swiglu',
    lm_head: 'topp-topk-sampling',
    mtp_head: 'speculative-verify',
    closed_io: 'bpe-merge',
    closed_context: 'paged-attention',
    closed_reasoning: 'dpo-grpo-loss',
    closed_output: 'topp-topk-sampling'
  };

  function deriveOpenArchProfile(m, rawM) {
    var src = rawM || m || {};
    var attn = String(src.attention || '');
    var mix = String(src.layerMix || '');
    var dec = String(src.decoder || '');
    var blob = [attn, mix, dec, src.detail || '', src.summary || '', (src.concepts || []).join(' ')].join(' ');

    var isMoE = Boolean(m && m.isMoE) || /MoE/i.test(dec);
    var norm = (/LayerNorm/i.test(blob) && !/RMSNorm/i.test(blob)) ? 'LayerNorm' : 'RMSNorm';
    var qk = /QK-Norm/i.test(blob);
    var mtp = /\bMTP\b|Multi-Token|多 Token 预测/i.test(blob) ? 1 : 0;
    var position = /learned absolute/i.test(attn)
      ? '学习式绝对位置'
      : (/NoPE/i.test(blob) && /RoPE/i.test(blob) ? 'RoPE / NoPE' : (/NoPE/i.test(blob) ? 'NoPE' : 'RoPE'));
    var ffn = /GeGLU/i.test(blob)
      ? 'GeGLU'
      : ((/GELU/i.test(blob) && !/SwiGLU/i.test(blob)) ? 'GELU' : 'SwiGLU');

    var stack = 'serial';
    if (/Mamba|Jamba|Nemotron-H|Bamba/i.test(mix + ' ' + attn + ' ' + (src.name || '')) && /GQA|Attention/i.test(mix + ' ' + attn)) {
      stack = 'interleaved';
    } else if (/mLSTM|xLSTM|Recurrent/i.test(dec + ' ' + attn)) {
      stack = 'recurrent';
    }

    var mixer = 'GQA';
    if (/DeltaNet/i.test(attn + ' ' + mix)) {
      mixer = /MLA/i.test(attn + ' ' + mix) ? 'Gated DeltaNet + MLA' : 'Gated DeltaNet + GQA';
    } else if (/KDA|Kimi Delta/i.test(attn + ' ' + mix)) {
      mixer = 'KDA + GQA';
    } else if (/Lightning/i.test(attn + ' ' + mix)) {
      mixer = 'Lightning + GQA';
    } else if (/\bMLA\b|Multi-head Latent/i.test(attn + ' ' + mix)) {
      mixer = /Sparse|\bDSA\b/i.test(blob) ? 'MLA + DSA' : 'MLA';
    } else if (/\bMHA\b|Multi-head/i.test(attn + ' ' + mix) && !/\bGQA\b|\bMLA\b/i.test(attn + ' ' + mix)) {
      mixer = 'MHA';
    } else if (/\bMQA\b|Multi-query/i.test(attn + ' ' + mix)) {
      mixer = 'MQA';
    }

    var layerTotal = 0;
    var layerMatches = mix.match(/(\d+)\s*[×x]?\s*[A-Za-z]/g);
    if (layerMatches) {
      for (var li = 0; li < layerMatches.length; li++) {
        var n = parseInt(layerMatches[li], 10);
        if (Number.isFinite(n) && n > 0 && n < 500) layerTotal += n;
      }
    }

    var prof = {
      mixer: mixer,
      stack: stack,
      norm: norm,
      position: position,
      ffn: ffn,
      moe: isMoE,
      qk: qk,
      mtp: mtp,
      description: cleanProseText(src.detail || src.summary || '')
    };
    if (layerTotal > 0) prof.layers = layerTotal;
    if (src.vocab) prof.vocab = src.vocab;
    return prof;
  }

  function mapBlocksToComponentsFallback(m) {
    var blocks = (m && Array.isArray(m.blocks)) ? m.blocks : [];
    var blockCatMap = { embed: 'io', attn: 'attention', norm: 'norm', ffn: m && m.isMoE ? 'moe' : 'ffn', head: 'io' };
    var blockArenaMap = { embed: 'rope-1d', attn: 'sdpa-causal', norm: 'rmsnorm-swiglu', ffn: m && m.isMoE ? 'moe-topk-router' : 'rmsnorm-swiglu', head: 'topp-topk-sampling' };
    return blocks.map(function (b) {
      var cat = blockCatMap[b.id] || 'core';
      var aSlug = blockArenaMap[b.id] || '';
      var opObj = getOperatorBySlug(aSlug);
      return {
        id: String(b.id || ''),
        label: cleanProseText(b.name || b.tag || ''),
        category: cat,
        categoryLabel: COMP_CATEGORY_LABELS[cat] || '架构层',
        summary: cleanProseText(b.note || b.mechanism || ''),
        formula: formatFormulaForMath(b.formula || ''),
        specs: [
          { k: '核心机制', v: cleanProseText(b.mechanism || '') },
          { k: '张量与维度', v: cleanProseText(b.tensorHint || '') },
          { k: '显存占比估算', v: String(b.vramSharePct || 0) + '%' }
        ],
        bottleneck: cleanProseText(b.note || ''),
        arenaSlug: opObj ? opObj.slug : '',
        arenaTitle: opObj ? opObj.title : ''
      };
    });
  }

  function getModelComponents(modelKey) {
    var m = getModelByKey(modelKey);
    if (!m) return [];
    if (_modelComponentsCache[m.key]) {
      return _modelComponentsCache[m.key].slice();
    }

    var compApi = global.SQX_KB_COMPONENTS;
    if (
      !compApi ||
      typeof compApi.listComponentsForModel !== 'function' ||
      typeof compApi.buildModelContext !== 'function' ||
      typeof compApi.getSpec !== 'function'
    ) {
      // Degrade gracefully to 5-layer anatomy blocks without locking fallback in cache before lazy bundle loads.
      return mapBlocksToComponentsFallback(m);
    }

    var rawM = (global.SQX_KB && global.SQX_KB.BY_KEY && global.SQX_KB.BY_KEY[m.key]) || m;
    var archBook = global.SQX_ARCHITECTURE_MODELS || null;
    var rawP = (archBook && archBook[m.key]) || null;
    if (!rawP && m.key !== 'deepseek-v3' && !m.isProprietary) {
      rawP = deriveOpenArchProfile(m, rawM);
    }

    var compList = [];
    try {
      compList = compApi.listComponentsForModel(rawM, rawP) || [];
    } catch (_err) {
      compList = [];
    }

    if (!compList.length) {
      var fb2 = mapBlocksToComponentsFallback(m);
      _modelComponentsCache[m.key] = fb2;
      return fb2.slice();
    }

    var ctx = null;
    try {
      ctx = compApi.buildModelContext(rawM, rawP, { B: 1, T: 4096, mode: 'prefill', dtype: 'BF16' });
    } catch (_err) {
      ctx = null;
    }

    var out = [];
    for (var i = 0; i < compList.length; i++) {
      var entry = compList[i];
      if (!entry || !entry.id) continue;
      var spec = null;
      try {
        spec = ctx ? compApi.getSpec(entry.id, ctx) : null;
      } catch (_err) {
        spec = null;
      }
      var cat = String(entry.category || (spec && spec.category) || 'core');
      var io = (spec && spec.ioSummary) || {};
      var specsArr = [];
      if (io.input) specsArr.push({ k: '输入张量', v: cleanProseText(io.input) });
      if (io.output) specsArr.push({ k: '输出张量', v: cleanProseText(io.output) });
      if (io.params) specsArr.push({ k: '参数规模', v: cleanProseText(io.params) });
      if (io.kvOrState) specsArr.push({ k: 'KV / 状态', v: cleanProseText(io.kvOrState) });
      if (io.flops) specsArr.push({ k: '计算开销', v: cleanProseText(io.flops) });

      var insightsClean = (spec && Array.isArray(spec.insights) ? spec.insights : []).map(function (ins) {
        return {
          label: cleanProseText(ins.label || ''),
          text: cleanProseText(ins.text || '')
        };
      });
      var bottleneckText = '';
      for (var k = 0; k < insightsClean.length; k++) {
        if (/显存|KV|瓶颈|权衡|带宽|内存/.test(insightsClean[k].label)) {
          bottleneckText = insightsClean[k].text;
          break;
        }
      }
      if (!bottleneckText && insightsClean.length) {
        bottleneckText = insightsClean[0].text;
      }
      if (!bottleneckText && io.kvOrState) {
        bottleneckText = cleanProseText(io.kvOrState);
      }

      var mappedSlug = COMPONENT_ARENA_MAP[entry.id] || '';
      var opInfo = mappedSlug ? getOperatorBySlug(mappedSlug) : null;

      out.push({
        id: String(entry.id),
        label: cleanProseText(entry.label || (spec && spec.name) || entry.id),
        name: cleanProseText((spec && spec.name) || entry.label || entry.id),
        enName: cleanProseText((spec && spec.enName) || ''),
        category: cat,
        categoryLabel: cleanProseText((spec && spec.categoryLabel) || COMP_CATEGORY_LABELS[cat] || cat),
        tagline: cleanProseText((spec && spec.tagline) || ''),
        summary: cleanProseText((spec && (spec.summary || spec.tagline)) || ''),
        formula: formatFormulaForMath((spec && spec.formula) || ''),
        specs: specsArr,
        bottleneck: bottleneckText,
        arenaSlug: opInfo ? opInfo.slug : '',
        arenaTitle: opInfo ? opInfo.title : '',
        ioSummary: {
          input: cleanProseText(io.input || ''),
          output: cleanProseText(io.output || ''),
          params: cleanProseText(io.params || ''),
          kvOrState: cleanProseText(io.kvOrState || ''),
          flops: cleanProseText(io.flops || '')
        },
        insights: insightsClean,
        dataflow: (spec && Array.isArray(spec.dataflow) ? spec.dataflow : []).map(function (df) {
          return {
            step: cleanProseText(df.step || ''),
            op: cleanProseText(df.op || ''),
            inShape: cleanProseText(df.inShape || ''),
            weightShape: cleanProseText(df.weightShape || ''),
            outShape: cleanProseText(df.outShape || ''),
            note: cleanProseText(df.note || '')
          };
        }),
        codeTitle: cleanProseText((spec && spec.codeTitle) || ''),
        code: (spec && spec.code) ? String(spec.code) : ''
      });
    }

    if (!out.length) {
      out = mapBlocksToComponentsFallback(m);
    }
    _modelComponentsCache[m.key] = out;
    return out.slice();
  }

  /* -------------------- 59 Full Interviews (44 SQX_INTERVIEWS_DATA + 15 DEEP_MODULES) -------------------- */

  var DEEP_IV_DOMAIN_MAP = {
    mla: { id: 'arch', name: 'Transformer 与核心架构', short: '核心架构' },
    moe: { id: 'train', name: 'MoE 与超大规模分布式训练', short: '分布式训练' },
    'kv-serving': { id: 'serving', name: '推理加速与 Serving 工程', short: '推理加速' },
    'rlvr-grpo': { id: 'posttrain', name: '后训练对齐与推理模型', short: '后训练与推理' },
    'hybrid-pd': { id: 'arch', name: 'Transformer 与核心架构', short: '核心架构' }
  };

  function deriveRubricFromDeepInterview(answerText, trapText, followUpText) {
    var points = [];
    var clauses = String(answerText || '')
      .split(/[。；]/)
      .map(function (c) { return c.trim(); })
      .filter(function (c) { return c.length >= 12; });
    for (var i = 0; i < clauses.length && points.length < 3; i++) {
      points.push(clauses[i]);
    }
    if (trapText) {
      points.push('避坑要点：' + trapText);
    }
    if (followUpText && points.length < 4) {
      points.push(followUpText);
    }
    return points;
  }

  function buildInterviewsCache() {
    if (_interviewsCache) return _interviewsCache;
    var out = [];

    // 1. All 44 questions from SQX_INTERVIEWS_DATA.QUESTIONS (zero truncation)
    var ivData = global.SQX_INTERVIEWS_DATA;
    var domMap = Object.create(null);
    if (ivData && Array.isArray(ivData.DOMAINS)) {
      for (var d = 0; d < ivData.DOMAINS.length; d++) {
        domMap[ivData.DOMAINS[d].id] = ivData.DOMAINS[d];
      }
    }
    var rawQs = (ivData && Array.isArray(ivData.QUESTIONS)) ? ivData.QUESTIONS : [];
    for (var i = 0; i < rawQs.length; i++) {
      var q = rawQs[i];
      if (!q) continue;
      var dom = domMap[q.domain] || { id: q.domain || 'arch', name: '核心面试', short: '核心面试', accent: '#0E84A2' };
      var diffLabel = DIFF_ZH[q.difficulty] || '进阶';
      var coList = Array.isArray(q.companies) ? q.companies.slice() : [];
      var links = (Array.isArray(q.links) ? q.links : []).map(function (lk) {
        return { label: cleanProseText(lk.label || ''), href: String(lk.href || '') };
      });
      var linksBlob = links.map(function (lk) { return lk.href; }).join(' ');
      var textBlob = (q.title || '') + ' ' + (q.coreAnswer || '');

      out.push({
        id: String(q.id || ('iv-' + (i + 1))),
        source: 'interviews',
        domain: String(q.domain || 'arch'),
        domainLabel: cleanProseText(dom.name || dom.short || '核心面试'),
        domainShort: cleanProseText(dom.short || '核心面试'),
        badge: cleanProseText((dom.short || '核心面试') + ' · ' + diffLabel),
        title: cleanProseText(q.title || ''),
        blindPrompt: cleanProseText(q.blindPrompt || q.title || ''),
        rubricPoints: (Array.isArray(q.rubricPoints) ? q.rubricPoints : []).map(cleanProseText),
        coreAnswer: cleanProseText(q.coreAnswer || ''),
        deepAnalysis: cleanProseText(q.deepAnalysis || ''),
        formula: formatFormulaForMath(q.formula || ''),
        followups: (Array.isArray(q.followups) ? q.followups : []).map(function (fu) {
          return {
            round: cleanProseText(fu.round || ''),
            q: cleanProseText(fu.q || ''),
            a: cleanProseText(fu.a || '')
          };
        }),
        pitfalls: (Array.isArray(q.pitfalls) ? q.pitfalls : []).map(cleanProseText),
        roles: Array.isArray(q.roles) ? q.roles.slice() : [],
        companies: coList,
        companyHex: resolveCompaniesHex(coList, dom.accent || '#0E84A2'),
        freq: Number(q.freq || 4),
        difficulty: String(q.difficulty || 'medium'),
        difficultyLabel: diffLabel,
        links: links,
        linkedModelKey: inferLinkedModelKey(textBlob, linksBlob),
        linkedOperatorSlug: inferLinkedOperatorSlug(textBlob, linksBlob)
      });
    }

    // 2. All 15 deep interviews from SQX_DEEP_DATA.DEEP_MODULES[].interviews (zero truncation)
    var deepMods = getDeepModules();
    for (var mIdx = 0; mIdx < deepMods.length; mIdx++) {
      var mod = deepMods[mIdx];
      var modIvs = Array.isArray(mod.interviews) ? mod.interviews : [];
      var dDom = DEEP_IV_DOMAIN_MAP[mod.id] || { id: 'arch', name: '核心架构', short: '核心架构' };
      var modOpSlug = DEEP_MOD_OP[mod.id] || inferLinkedOperatorSlug(mod.title, '');
      var modModelKey = inferLinkedModelKey(mod.title + ' ' + mod.configModel, mod.kbHref || '');

      for (var k = 0; k < modIvs.length; k++) {
        var div = modIvs[k];
        if (!div) continue;
        var qClean = cleanProseText(div.q || '');
        var ansClean = cleanProseText(div.modelAnswer || '');
        var trapClean = cleanProseText(div.trap || '');
        var fuHintClean = cleanProseText(div.followUpHint || '');
        var roundLabel = cleanProseText(div.round || ('ROUND 0' + (k + 1)));
        var keyFormula = (mod.derivations && mod.derivations[k] && mod.derivations[k].formula)
          ? mod.derivations[k].formula
          : ((mod.derivations && mod.derivations[0] && mod.derivations[0].formula) || '');

        out.push({
          id: 'deep-iv-' + mod.id + '-' + (k + 1),
          source: 'deep',
          deepModuleId: mod.id,
          domain: dDom.id,
          domainLabel: dDom.name,
          domainShort: dDom.short,
          badge: '深水专题 ' + mod.no + ' · ' + roundLabel,
          title: qClean,
          blindPrompt: qClean,
          rubricPoints: deriveRubricFromDeepInterview(ansClean, trapClean, fuHintClean),
          coreAnswer: ansClean,
          deepAnalysis: ansClean,
          formula: keyFormula,
          followups: fuHintClean ? [{
            round: roundLabel + ' · 追问延伸',
            q: fuHintClean,
            a: ansClean
          }] : [],
          pitfalls: trapClean ? [trapClean] : [],
          roles: ['researcher', 'engineer'],
          companies: mod.configModel ? [mod.configModel] : ['三七弦深水专题'],
          companyHex: mod.accent || '#7048D6',
          freq: 5,
          difficulty: 'hard',
          difficultyLabel: '困难',
          links: mod.kbHref ? [{ label: mod.kbLabel || mod.configModel || '对照模型架构', href: mod.kbHref }] : [],
          linkedModelKey: modModelKey,
          linkedOperatorSlug: modOpSlug
        });
      }
    }

    _interviewsCache = out;
    return _interviewsCache;
  }

  function getInterviews(domain) {
    var all = buildInterviewsCache();
    var key = String(domain || 'all').trim().toLowerCase();
    if (!key || key === 'all') return all.slice();
    return all.filter(function (iv) {
      return iv.domain === key || iv.source === key || iv.deepModuleId === key;
    });
  }

  /* -------------------- Full Knowledge Universe: Stories, Roadmaps, Blog, Journey, Papers, TechNodes -------------------- */

  var STORY_BOOK_META = {
    1: { bookNo: 1, company: 'openai', bookName: 'OpenAI', hex: '#139271' },
    2: { bookNo: 2, company: 'anthropic', bookName: 'Anthropic', hex: '#D4881A' },
    3: { bookNo: 3, company: 'google', bookName: 'Google', hex: '#D1453D' },
    4: { bookNo: 4, company: 'meta', bookName: 'Meta', hex: '#0E84A2' },
    5: { bookNo: 5, company: 'deepseek', bookName: 'DeepSeek', hex: '#3961DF' },
    6: { bookNo: 6, company: 'alibaba', bookName: 'Qwen', hex: '#7048D6' },
    7: { bookNo: 7, company: 'xai', bookName: 'xAI', hex: '#2B303A' }
  };

  var STORY_COMPANY_TO_BOOK = {
    openai: 1,
    anthropic: 2,
    google: 3,
    meta: 4,
    deepseek: 5,
    alibaba: 6,
    qwen: 6,
    xai: 7
  };

  function resolveStoryBookMeta(id, company) {
    var idStr = String(id || '').trim();
    var m = idStr.match(/^(\d+)-/);
    var num = m ? parseInt(m[1], 10) : 0;
    if (STORY_BOOK_META[num]) return STORY_BOOK_META[num];
    var co = String(company || '').trim().toLowerCase();
    var byCo = STORY_COMPANY_TO_BOOK[co] || 1;
    return STORY_BOOK_META[byCo] || STORY_BOOK_META[1];
  }

  function ensureStoriesCache() {
    if (_storiesCache) return _storiesCache;
    var metaList = (global.SQX_DATA && Array.isArray(global.SQX_DATA.STORIES))
      ? global.SQX_DATA.STORIES : [];
    var bodyMap = (global.SQX_STORIES && typeof global.SQX_STORIES === 'object')
      ? global.SQX_STORIES : {};

    var out = [];
    _storyByIdCache = Object.create(null);

    if (metaList.length) {
      for (var i = 0; i < metaList.length; i++) {
        var st = metaList[i];
        if (!st || !st.id) continue;
        var stId = String(st.id);
        var bMeta = resolveStoryBookMeta(stId, st.company);
        var body = bodyMap[stId] || null;
        var item = {
          bookNo: bMeta.bookNo,
          bookName: bMeta.bookName,
          company: String(st.company || bMeta.company),
          companyHex: bMeta.hex,
          id: stId,
          title: cleanProseText(st.title || (body && body.title) || stId),
          year: Number(st.year || 0),
          tldr: cleanProseText(st.tldr || (body && body.tldr) || ''),
          wordCount: Number(st.wordCount || (body && body.md ? body.md.length : 0)),
          questionCards: Number(st.questionCards || 3),
          modelIds: Array.isArray(st.modelIds) ? st.modelIds.slice() : [],
          prev: st.prev || null,
          next: st.next || null
        };
        out.push(item);
        _storyByIdCache[stId] = item;
      }
    } else {
      var bodyKeys = Object.keys(bodyMap).sort();
      for (var k = 0; k < bodyKeys.length; k++) {
        var bk = bodyKeys[k];
        var bObj = bodyMap[bk] || {};
        var bm = resolveStoryBookMeta(bk, '');
        var fbItem = {
          bookNo: bm.bookNo,
          bookName: bm.bookName,
          company: bm.company,
          companyHex: bm.hex,
          id: bk,
          title: cleanProseText(bObj.title || bk),
          year: 0,
          tldr: cleanProseText(bObj.tldr || ''),
          wordCount: bObj.md ? String(bObj.md).length : 0,
          questionCards: 3,
          modelIds: [],
          prev: k > 0 ? bodyKeys[k - 1] : null,
          next: k + 1 < bodyKeys.length ? bodyKeys[k + 1] : null
        };
        out.push(fbItem);
        _storyByIdCache[bk] = fbItem;
      }
    }

    _storiesCache = out;
    return _storiesCache;
  }

  function getStories() {
    return ensureStoriesCache().slice();
  }

  function extractCleanParagraphsFromStoryMd(cleanedMd) {
    if (!cleanedMd) return [];
    // Strip ::: 问题卡 ... ::: interactive blocks because dilemmas are exposed cleanly in `dilemmas`.
    var stripped = String(cleanedMd).replace(/:::\s*问题卡[\s\S]*?:::/g, '\n\n');
    var blocks = stripped.split(/\r?\n\s*\r?\n/);
    var out = [];
    for (var i = 0; i < blocks.length; i++) {
      var raw = blocks[i].trim();
      if (!raw) continue;
      // Skip top-level H1 duplicate title and bare horizontal rules.
      if (/^#\s+/.test(raw) && !/^##/.test(raw)) continue;
      if (/^---+$/.test(raw)) continue;
      // Clean inline markdown syntax for plain-text paragraph consumers.
      var line = raw
        .replace(/^#{2,6}\s+/, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/`([^`\n]+)`/g, '$1');
      line = cleanProseText(line).replace(/\s+/g, ' ').trim();
      if (line) out.push(line);
    }
    return out;
  }

  function getStoryContent(id) {
    ensureStoriesCache();
    var sid = String(id || '').trim();
    if (!sid) return null;
    if (_storyContentCache[sid]) {
      var cached = _storyContentCache[sid];
      return {
        id: cached.id,
        title: cached.title,
        tldr: cached.tldr,
        bookNo: cached.bookNo,
        bookName: cached.bookName,
        companyHex: cached.companyHex,
        year: cached.year,
        md: cached.md,
        paragraphs: cached.paragraphs.slice(),
        dilemmas: cached.dilemmas.slice()
      };
    }

    var meta = _storyByIdCache[sid] || null;
    var bodyMap = (global.SQX_STORIES && typeof global.SQX_STORIES === 'object') ? global.SQX_STORIES : {};
    var body = bodyMap[sid] || null;
    if (!meta && !body) return null;

    var bMeta = meta
      ? { bookNo: meta.bookNo, bookName: meta.bookName, hex: meta.companyHex }
      : resolveStoryBookMeta(sid, '');
    var cleanedMd = cleanMarkdownText((body && body.md) || '');
    var paragraphs = extractCleanParagraphsFromStoryMd(cleanedMd);

    var rawDilemmas = (global.SQX_DILEMMAS_PACK && Array.isArray(global.SQX_DILEMMAS_PACK.items))
      ? global.SQX_DILEMMAS_PACK.items : [];
    var dilemmas = [];
    for (var i = 0; i < rawDilemmas.length; i++) {
      var d = rawDilemmas[i];
      if (!d || String(d.chapterId || '') !== sid) continue;
      dilemmas.push({
        id: String(d.id || ('dil-' + sid + '-' + (dilemmas.length + 1))),
        chapterId: sid,
        bookNo: bMeta.bookNo,
        company: cleanProseText(d.company || bMeta.bookName),
        companyHex: String(d.companyHex || bMeta.hex),
        year: String(d.year || (meta ? meta.year : '')),
        title: cleanProseText(d.title || ''),
        situation: cleanProseText(d.situation || ''),
        q: cleanProseText(d.q || ''),
        opts: (Array.isArray(d.opts) ? d.opts : []).map(cleanProseText),
        a: Number.isInteger(d.a) ? d.a : 0,
        teamPick: cleanProseText(d.teamPick || ''),
        why: cleanProseText(d.why || '')
      });
    }

    var result = {
      id: sid,
      title: cleanProseText((meta && meta.title) || (body && body.title) || sid),
      tldr: cleanProseText((meta && meta.tldr) || (body && body.tldr) || ''),
      bookNo: bMeta.bookNo,
      bookName: bMeta.bookName,
      companyHex: bMeta.hex,
      year: Number((meta && meta.year) || 0),
      md: cleanedMd,
      paragraphs: paragraphs,
      dilemmas: dilemmas
    };
    if (body) {
      _storyContentCache[sid] = result;
    }
    return {
      id: result.id,
      title: result.title,
      tldr: result.tldr,
      bookNo: result.bookNo,
      bookName: result.bookName,
      companyHex: result.companyHex,
      year: result.year,
      md: result.md,
      paragraphs: result.paragraphs.slice(),
      dilemmas: result.dilemmas.slice()
    };
  }

  /* -------------------- 5-Track Skill Roadmaps (SQX_ROADMAP_DATA, 165 Nodes) -------------------- */

  var ROADMAP_TRACK_ORDER = ['master', 'researcher', 'engineer', 'beginner', 'product'];
  var ROADMAP_TRACK_LABELS = {
    master: '全站总线路',
    researcher: '算法研究员',
    engineer: '大模型工程师',
    beginner: '系统入门者',
    product: 'AI 产品架构师'
  };

  function normalizeRoadmapNode(rawNode, isSpine) {
    if (!rawNode || typeof rawNode !== 'object') return null;
    var resources = (Array.isArray(rawNode.resources) ? rawNode.resources : []).map(function (r) {
      return {
        kind: cleanProseText((r && r.kind) || ''),
        title: cleanProseText((r && r.title) || ''),
        href: String((r && r.href) || '')
      };
    });
    var firstHref = String(rawNode.href || (resources[0] && resources[0].href) || '');
    var resHrefBlob = resources.map(function (r) { return r.href; }).join(' ');
    var textBlob = (rawNode.title || '') + ' ' + (rawNode.sub || '') + ' ' + (rawNode.mechanism || '');

    return {
      id: String(rawNode.id || ''),
      code: String(rawNode.code || ''),
      depth: String(rawNode.depth || 'L2'),
      title: cleanProseText(rawNode.title || ''),
      sub: cleanProseText(rawNode.sub || ''),
      kind: cleanProseText(rawNode.kind || ''),
      mins: cleanProseText(rawNode.mins || ''),
      isSpine: Boolean(isSpine || rawNode.isSpine),
      mechanism: cleanProseText(rawNode.mechanism || ''),
      formula: formatFormulaForMath(rawNode.formula || ''),
      formulaNote: cleanProseText(rawNode.formulaNote || ''),
      href: firstHref,
      tags: Array.isArray(rawNode.tags) ? rawNode.tags.map(String) : [],
      roles: Array.isArray(rawNode.roles) ? rawNode.roles.map(String) : [],
      prereqs: Array.isArray(rawNode.prereqs) ? rawNode.prereqs.map(String) : [],
      unlocks: Array.isArray(rawNode.unlocks) ? rawNode.unlocks.map(String) : [],
      masteryChecks: (Array.isArray(rawNode.masteryChecks) ? rawNode.masteryChecks : []).map(cleanProseText),
      pitfalls: (Array.isArray(rawNode.pitfalls) ? rawNode.pitfalls : []).map(cleanProseText),
      resources: resources,
      linkedModelKey: inferLinkedModelKey(textBlob, resHrefBlob),
      linkedOperatorSlug: inferLinkedOperatorSlug(textBlob, resHrefBlob)
    };
  }

  function ensureRoadmapsCache() {
    if (_roadmapsCache && (_roadmapsCache.list.length > 0 || !global.SQX_ROADMAP_DATA)) {
      return _roadmapsCache;
    }
    var rawMap = (global.SQX_ROADMAP_DATA && typeof global.SQX_ROADMAP_DATA === 'object')
      ? global.SQX_ROADMAP_DATA : null;
    if (!rawMap) {
      return { byId: Object.create(null), list: [], nodeAxisIndex: Object.create(null) };
    }
    var normalizedById = Object.create(null);
    var orderedList = [];
    var nodeAxisIndex = Object.create(null);

    var keys = ROADMAP_TRACK_ORDER.slice();
    var extraKeys = Object.keys(rawMap);
    for (var ek = 0; ek < extraKeys.length; ek++) {
      if (keys.indexOf(extraKeys[ek]) === -1) keys.push(extraKeys[ek]);
    }

    for (var ti = 0; ti < keys.length; ti++) {
      var tk = keys[ti];
      var tr = rawMap[tk];
      if (!tr || typeof tr !== 'object') continue;
      var rawStages = Array.isArray(tr.stages) ? tr.stages : [];
      var stages = [];
      var totalNodes = 0;

      for (var si = 0; si < rawStages.length; si++) {
        var st = rawStages[si];
        if (!st || typeof st !== 'object') continue;
        var seenNode = Object.create(null);
        var stageNodes = [];

        function pushNode(rawN, spineFlag) {
          var norm = normalizeRoadmapNode(rawN, spineFlag);
          if (!norm || !norm.id || seenNode[norm.id]) return;
          seenNode[norm.id] = true;
          stageNodes.push(norm);
          // Index roadmap node category for mastery radar attribution.
          var axisBlob = norm.title + ' ' + norm.sub + ' ' + norm.kind + ' ' + norm.tags.join(' ') + ' ' + norm.mechanism;
          if (/手撕|算子|arena|kernel|triton|cuda/i.test(axisBlob)) {
            nodeAxisIndex[norm.id] = 'operators';
          } else if (/训练|对齐|微调|强化|grpo|dpo|rlhf|rlvr|lora|fp8|pretrain|scaling|sft/i.test(axisBlob)) {
            nodeAxisIndex[norm.id] = 'training';
          } else if (/推理|部署|显存|吞吐|paged|vllm|sglang|serving|rag|agent|kv|量化|tco|评测|排障/i.test(axisBlob)) {
            nodeAxisIndex[norm.id] = 'systems';
          } else {
            nodeAxisIndex[norm.id] = 'arch';
          }
        }

        if (st.spine) pushNode(st.spine, true);
        var branchFields = ['leftBranches', 'rightBranches', 'left', 'right', 'branches', 'nodes'];
        for (var bf = 0; bf < branchFields.length; bf++) {
          var arr = st[branchFields[bf]];
          if (Array.isArray(arr)) {
            for (var bi = 0; bi < arr.length; bi++) {
              pushNode(arr[bi], false);
            }
          }
        }

        totalNodes += stageNodes.length;
        stages.push({
          stageNo: cleanProseText(st.stageNo || ('STAGE ' + String(si + 1).padStart(2, '0'))),
          stageTitle: cleanProseText(st.stageTitle || ''),
          stageGoal: cleanProseText(st.stageGoal || ''),
          days: cleanProseText(st.days || ''),
          nodes: stageNodes
        });
      }

      var trackObj = {
        trackId: String(tr.trackId || tk),
        trackLabel: ROADMAP_TRACK_LABELS[tk] || cleanProseText(tr.trackLabel || tk),
        subtitle: cleanProseText(tr.treeSubtitle || tr.subtitle || ''),
        benchmarkLabel: cleanProseText(tr.benchmarkLabel || ''),
        totalNodes: totalNodes,
        stages: stages
      };
      normalizedById[trackObj.trackId] = trackObj;
      orderedList.push(trackObj);
    }

    _roadmapsCache = {
      byId: normalizedById,
      list: orderedList,
      nodeAxisIndex: nodeAxisIndex
    };
    return _roadmapsCache;
  }

  function getRoadmaps(trackId) {
    var cache = ensureRoadmapsCache();
    var key = String(trackId == null ? '' : trackId).trim().toLowerCase();
    if (key === 'all') {
      return cache.list.slice();
    }
    if (key && cache.byId[key]) {
      return cache.byId[key];
    }
    return cache.byId.master || cache.list[0] || {
      trackId: key || 'master',
      trackLabel: ROADMAP_TRACK_LABELS[key] || '全站总线路',
      subtitle: '',
      benchmarkLabel: '',
      totalNodes: 0,
      stages: []
    };
  }

  function getRoadmapTracks() {
    var cache = ensureRoadmapsCache();
    return cache.list.map(function (t) {
      return {
        trackId: t.trackId,
        trackLabel: t.trackLabel,
        subtitle: t.subtitle,
        stageCount: t.stages.length,
        nodeCount: t.totalNodes
      };
    });
  }

  /* -------------------- Blog Long-Form Articles (SQX_BLOG_DATA, 10 Posts) -------------------- */

  function ensureBlogPostsCache() {
    if (_blogPostsCache && (_blogPostsCache.length > 0 || !global.SQX_BLOG_DATA)) {
      return _blogPostsCache;
    }
    var bd = global.SQX_BLOG_DATA;
    if (!bd || !Array.isArray(bd.SEED_POSTS)) return [];
    var catMap = (bd && bd.CATEGORY_MAP && typeof bd.CATEGORY_MAP === 'object') ? bd.CATEGORY_MAP : {
      interview: '面经拆解',
      prep: '备战指南',
      engineering: '架构手记',
      changelog: '站点更新'
    };
    var rawPosts = (bd && Array.isArray(bd.SEED_POSTS)) ? bd.SEED_POSTS : [];
    _blogPostsCache = rawPosts.map(function (p) {
      var cat = String(p.category || 'engineering');
      return {
        slug: String(p.slug || ''),
        category: cat,
        categoryLabel: cleanProseText(catMap[cat] || cat),
        pinned: Boolean(p.pinned),
        title: cleanProseText(p.title || ''),
        subtitle: cleanProseText(p.subtitle || ''),
        author: cleanProseText(p.author || '三七弦编辑部'),
        published_at: String(p.published_at || ''),
        updated_at: String(p.updated_at || p.published_at || ''),
        reading_minutes: Number(p.reading_minutes || 8),
        tags: (Array.isArray(p.tags) ? p.tags : []).map(cleanProseText),
        body_md: cleanMarkdownText(p.body_md || ''),
        linked_arena: Array.isArray(p.linked_arena) ? p.linked_arena.map(String) : [],
        linked_interviews: Array.isArray(p.linked_interviews) ? p.linked_interviews.map(String) : []
      };
    });
    return _blogPostsCache;
  }

  function getBlogPosts(category) {
    var all = ensureBlogPostsCache();
    var key = String(category || 'all').trim().toLowerCase();
    if (!key || key === 'all') return all.slice();
    return all.filter(function (p) { return p.category === key; });
  }

  /* -------------------- 10 Journey Micro-Course Stages (SQX_DATA.JOURNEY) -------------------- */

  function normalizeJourneyBlock(b) {
    if (!b || typeof b !== 'object') return null;
    var out = {
      kind: String(b.kind || 'prose'),
      h: cleanProseText(b.h || ''),
      p: cleanProseText(b.p || '')
    };
    if (b.formula) out.formula = formatFormulaForMath(b.formula);
    if (Array.isArray(b.formulas)) {
      out.formulas = b.formulas.map(function (f) {
        return {
          label: cleanProseText((f && f.label) || ''),
          expr: formatFormulaForMath((f && f.expr) || ''),
          note: cleanProseText((f && f.note) || '')
        };
      });
    }
    if (Array.isArray(b.steps)) {
      out.steps = b.steps.map(function (st) {
        if (typeof st === 'string') return cleanProseText(st);
        if (st && typeof st === 'object') {
          var copy = {};
          var ks = Object.keys(st);
          for (var i = 0; i < ks.length; i++) {
            var k = ks[i];
            copy[k] = (k === 'formula' || k === 'expr')
              ? formatFormulaForMath(st[k])
              : cleanProseText(st[k]);
          }
          return copy;
        }
        return '';
      });
    }
    if (b.takeaway) out.takeaway = cleanProseText(b.takeaway);
    return out;
  }

  function ensureJourneyStagesCache() {
    if (_journeyStagesCache) return _journeyStagesCache;
    var rawList = (global.SQX_DATA && Array.isArray(global.SQX_DATA.JOURNEY))
      ? global.SQX_DATA.JOURNEY : [];
    _journeyStagesCache = rawList.map(function (st, idx) {
      var sid = String(st.id || ('j' + (idx + 1)));
      var no = String(st.no || String(idx + 1).padStart(2, '0'));
      var quizArr = Array.isArray(st.quiz) ? st.quiz : [];
      var quizIds = [];
      for (var q = 0; q < quizArr.length; q++) {
        quizIds.push('journey:' + sid + '-' + (q + 1));
      }
      var blocks = (Array.isArray(st.blocks) ? st.blocks : [])
        .map(normalizeJourneyBlock)
        .filter(Boolean);
      return {
        id: sid,
        no: no,
        title: cleanProseText(st.title || ''),
        sub: cleanProseText(st.sub || ''),
        hue: String(st.hue || '#3961DF'),
        intro: cleanProseText(st.intro || ''),
        blocks: blocks,
        quizCount: quizIds.length,
        quizIds: quizIds
      };
    });
    return _journeyStagesCache;
  }

  function getJourneyStages() {
    var base = ensureJourneyStagesCache();
    var masteredSet = Object.create(null);
    for (var i = 0; i < _quizState.masteredQuizIds.length; i++) {
      masteredSet[_quizState.masteredQuizIds[i]] = true;
    }
    return base.map(function (st) {
      var mCount = 0;
      for (var q = 0; q < st.quizIds.length; q++) {
        if (masteredSet[st.quizIds[q]]) mCount += 1;
      }
      return {
        id: st.id,
        no: st.no,
        title: st.title,
        sub: st.sub,
        hue: st.hue,
        intro: st.intro,
        blocks: st.blocks.slice(),
        quizCount: st.quizCount,
        quizIds: st.quizIds.slice(),
        masteredCount: mCount
      };
    });
  }

  /* -------------------- 32 Curated Papers (SQX_LEARNING_DATA / LEARNING_DATA.PAPERS) -------------------- */

  function getPapers() {
    if (_papersCache) return _papersCache.slice();
    var ld = global.SQX_LEARNING_DATA || global.LEARNING_DATA;
    var rawPapers = (ld && Array.isArray(ld.PAPERS)) ? ld.PAPERS : [];
    _papersCache = rawPapers.map(function (pp, idx) {
      var blob = (pp.title || '') + ' ' + (pp.tldr || '') + ' ' + (pp.whyNow || '');
      return {
        id: String(pp.id || ('p-' + (idx + 1))),
        year: Number(pp.year || 0),
        title: cleanProseText(pp.title || ''),
        org: cleanProseText(pp.org || ''),
        companyHex: resolveCompaniesHex([pp.org], '#D4881A'),
        track: cleanProseText(pp.track || ''),
        level: cleanProseText(pp.level || ''),
        prereq: cleanProseText(pp.prereq || ''),
        tldr: cleanProseText(pp.tldr || ''),
        whyNow: cleanProseText(pp.whyNow || ''),
        url: String(pp.url || ''),
        siteHref: String(pp.siteHref || ''),
        siteLabel: cleanProseText(pp.siteLabel || ''),
        linkedModelKey: inferLinkedModelKey(blob, pp.siteHref || ''),
        linkedOperatorSlug: inferLinkedOperatorSlug(blob, pp.siteHref || '')
      };
    });
    return _papersCache.slice();
  }

  /* -------------------- 32 Tech Evolution Nodes (SQX_DATA.TECH_NODES) -------------------- */

  function getTechNodes() {
    if (_techNodesCache) return _techNodesCache.slice();
    var rawNodes = (global.SQX_DATA && Array.isArray(global.SQX_DATA.TECH_NODES))
      ? global.SQX_DATA.TECH_NODES : [];
    _techNodesCache = rawNodes.map(function (tn, idx) {
      var tnType = String(tn.type || 'architecture').toLowerCase();
      var blob = (tn.title || '') + ' ' + (tn.fullName || '') + ' ' + (tn.en || '') + ' ' + (tn.summary || '');
      var modelIds = Array.isArray(tn.modelIds) ? tn.modelIds.map(String) : [];
      var linkedModel = resolveValidModelKey(modelIds) || inferLinkedModelKey(blob, '');
      return {
        id: String(tn.id || ('t-' + (idx + 1))),
        title: cleanProseText(tn.title || ''),
        en: cleanProseText(tn.en || tn.fullName || ''),
        fullName: cleanProseText(tn.fullName || tn.en || ''),
        type: tnType,
        typeLabel: TECH_TYPE_LABELS[tnType] || cleanProseText(tn.type || '技术节点'),
        companyHex: TECH_TYPE_HEX[tnType] || '#0E84A2',
        year: Number(tn.year || 0),
        month: Number(tn.month || 0),
        summary: cleanProseText(tn.summary || ''),
        what: cleanProseText(tn.what || ''),
        how: cleanProseText(tn.how || ''),
        why: cleanProseText(tn.why || ''),
        benefit: cleanProseText(tn.benefit || ''),
        cost: cleanProseText(tn.cost || ''),
        note: cleanProseText(tn.note || ''),
        pitfall: cleanProseText(tn.pitfall || ''),
        formula: formatFormulaForMath(tn.formula || ''),
        formulaNote: cleanProseText(tn.formulaNote || ''),
        source: cleanProseText(tn.source || ''),
        sources: Array.isArray(tn.sources) ? tn.sources.map(function (s) {
          if (typeof s === 'string') return cleanProseText(s);
          if (s && typeof s === 'object') {
            return {
              label: cleanProseText(s.label || s.title || ''),
              url: String(s.url || s.href || '')
            };
          }
          return '';
        }) : [],
        modelIds: modelIds,
        relatedTech: Array.isArray(tn.relatedTech) ? tn.relatedTech.map(String) : [],
        linkedModelKey: linkedModel,
        linkedOperatorSlug: inferLinkedOperatorSlug(blob, '')
      };
    });
    return _techNodesCache.slice();
  }

  /* -------------------- Unified Knowledge & Progress Stats -------------------- */

  function getStats() {
    var quizCounts = getQuizCounts();
    var cardCounts = getStudyCardCounts();
    var prog = snapshotProgress();
    var qProg = getQuizProgress();
    return {
      models: ensureModels().length,
      benchmarks: ensureBenchmarks().length,
      operators: getOperators().length,
      interviews: buildInterviewsCache().length,
      deepModules: getDeepModules().length,
      caseSandboxes: getCaseSandboxes().length,
      stories: ensureStoriesCache().length,
      blogPosts: ensureBlogPostsCache().length,
      journeyStages: ensureJourneyStagesCache().length,
      papers: getPapers().length,
      techNodes: getTechNodes().length,
      roadmapChecked: _roadmapState.checkedIds.length,
      quizzes: quizCounts.all,
      quizCounts: quizCounts,
      studyCards: cardCounts.all,
      studyCardCounts: cardCounts,
      masteredCards: prog.masteredIds.length,
      reviewCards: prog.reviewIds.length,
      streakDays: prog.streakDays,
      todayDone: prog.todayDone,
      todayQuizCount: qProg.todayQuizCount,
      quizAnswered: qProg.totalAnswered,
      quizCorrect: qProg.totalCorrect,
      quizWrong: qProg.wrongIds.length,
      quizMastered: qProg.masteredQuizIds.length
    };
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
        recordDailyIncrement('card', 1);
      }
    } else if (status === 'review') {
      touchActivityToday();
      _progressState.reviewIds.push(cardId);
      if (!hadMastered && !hadReview) {
        _progressState.todayDone += 1;
        recordDailyIncrement('card', 1);
      }
    } else if (status === 'undo') {
      if ((hadMastered || hadReview) && _progressState.todayDone > 0) {
        _progressState.todayDone -= 1;
        recordDailyIncrement('card', -1);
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

  /* -------------------- Quiz Progress Persistence (sqx_native_quiz_v1) -------------------- */

  function defaultQuizProgress() {
    return {
      answered: {},
      wrongIds: [],
      masteredQuizIds: [],
      todayQuizCount: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      _lastDate: ''
    };
  }

  function dedupeStringArray(list) {
    var out = [];
    var seen = Object.create(null);
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var v = String(list[i] == null ? '' : list[i]).trim();
      if (v && !seen[v]) {
        seen[v] = true;
        out.push(v);
      }
    }
    return out;
  }

  function loadQuizProgressRaw() {
    var state = defaultQuizProgress();
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(QUIZ_PROGRESS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (parsed.answered && typeof parsed.answered === 'object' && !Array.isArray(parsed.answered)) {
              var keys = Object.keys(parsed.answered);
              for (var i = 0; i < keys.length; i++) {
                var k = String(keys[i] || '').trim();
                var rec = parsed.answered[keys[i]];
                if (k && rec && typeof rec === 'object') {
                  state.answered[k] = {
                    chosen: Number.isFinite(Number(rec.chosen)) ? Math.floor(Number(rec.chosen)) : -1,
                    correct: Boolean(rec.correct),
                    ts: Number.isFinite(Number(rec.ts)) ? Number(rec.ts) : 0
                  };
                }
              }
            }
            if (Array.isArray(parsed.wrongIds)) state.wrongIds = dedupeStringArray(parsed.wrongIds);
            if (Array.isArray(parsed.masteredQuizIds)) state.masteredQuizIds = dedupeStringArray(parsed.masteredQuizIds);
            if (Number.isFinite(Number(parsed.todayQuizCount))) state.todayQuizCount = Math.max(0, Math.floor(Number(parsed.todayQuizCount)));
            if (Number.isFinite(Number(parsed.totalCorrect))) state.totalCorrect = Math.max(0, Math.floor(Number(parsed.totalCorrect)));
            if (Number.isFinite(Number(parsed.totalAnswered))) state.totalAnswered = Math.max(0, Math.floor(Number(parsed.totalAnswered)));
            if (typeof parsed._lastDate === 'string') state._lastDate = parsed._lastDate;
          }
        }
      }
    } catch (_err) {
      // Fall back cleanly if storage is unavailable or corrupted.
    }

    var today = todayStr();
    if (state._lastDate && state._lastDate !== today) {
      state.todayQuizCount = 0;
    }
    return state;
  }

  var _quizState = loadQuizProgressRaw();

  function snapshotQuizProgress() {
    var answeredCopy = {};
    var keys = Object.keys(_quizState.answered);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var r = _quizState.answered[k];
      answeredCopy[k] = { chosen: r.chosen, correct: r.correct, ts: r.ts };
    }
    return {
      answered: answeredCopy,
      wrongIds: _quizState.wrongIds.slice(),
      masteredQuizIds: _quizState.masteredQuizIds.slice(),
      todayQuizCount: _quizState.todayQuizCount,
      totalCorrect: _quizState.totalCorrect,
      totalAnswered: _quizState.totalAnswered
    };
  }

  function persistQuizAndNotify(alsoPersistNativeProgress) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(QUIZ_PROGRESS_KEY, JSON.stringify(_quizState));
      }
    } catch (_err) {
      // Ignore storage quota errors.
    }
    var quizSnap = snapshotQuizProgress();
    if (alsoPersistNativeProgress) {
      persistAndNotify();
    } else {
      try {
        if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
          global.dispatchEvent(new global.CustomEvent('sqx-native-progress', { detail: snapshotProgress() }));
        }
      } catch (_err) {}
    }
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-quiz-progress', { detail: quizSnap }));
      }
    } catch (_err) {}
    return quizSnap;
  }

  function getQuizProgress() {
    var today = todayStr();
    if (_quizState._lastDate && _quizState._lastDate !== today) {
      _quizState.todayQuizCount = 0;
    }
    return snapshotQuizProgress();
  }

  function recordQuizAnswer(qid, chosenIdx, isCorrect) {
    var id = String(qid == null ? '' : qid).trim();
    if (!id) return snapshotQuizProgress();

    var chosen = Number.isFinite(Number(chosenIdx)) ? Math.floor(Number(chosenIdx)) : -1;
    var ok = Boolean(isCorrect);
    var today = todayStr();

    touchActivityToday();
    if (_quizState._lastDate !== today) {
      _quizState.todayQuizCount = 0;
      _quizState._lastDate = today;
    }

    _quizState.answered[id] = {
      chosen: chosen,
      correct: ok,
      ts: Date.now()
    };
    _quizState.todayQuizCount += 1;
    _quizState.totalAnswered += 1;
    recordDailyIncrement('quiz', 1);

    if (ok) {
      _quizState.totalCorrect += 1;
      _quizState.wrongIds = _quizState.wrongIds.filter(function (x) { return x !== id; });
      if (_quizState.masteredQuizIds.indexOf(id) === -1) {
        _quizState.masteredQuizIds.push(id);
      }
    } else {
      if (_quizState.wrongIds.indexOf(id) === -1) {
        _quizState.wrongIds.push(id);
      }
      _quizState.masteredQuizIds = _quizState.masteredQuizIds.filter(function (x) { return x !== id; });
    }

    return persistQuizAndNotify(true);
  }

  function clearWrongQuiz(qid) {
    var id = String(qid == null ? '' : qid).trim();
    if (!id) return snapshotQuizProgress();
    _quizState.wrongIds = _quizState.wrongIds.filter(function (x) { return x !== id; });
    return persistQuizAndNotify(false);
  }

  /* -------------------- Roadmap Progress, User Role, Daily Goals & Mastery Radar -------------------- */

  var VALID_ROLES = {
    researcher: true,
    engineer: true,
    beginner: true,
    product: true
  };

  function loadRoadmapProgressRaw() {
    var state = { checkedIds: [], updatedAt: 0 };
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(ROADMAP_PROGRESS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            state.checkedIds = dedupeStringArray(parsed);
          } else if (parsed && typeof parsed === 'object') {
            if (Array.isArray(parsed.checkedIds)) state.checkedIds = dedupeStringArray(parsed.checkedIds);
            if (Number.isFinite(Number(parsed.updatedAt))) state.updatedAt = Number(parsed.updatedAt);
          }
        }
      }
    } catch (_) {}
    return state;
  }

  var _roadmapState = loadRoadmapProgressRaw();

  function snapshotRoadmapProgress() {
    var map = Object.create(null);
    for (var i = 0; i < _roadmapState.checkedIds.length; i++) {
      map[_roadmapState.checkedIds[i]] = true;
    }
    return {
      checkedIds: _roadmapState.checkedIds.slice(),
      count: _roadmapState.checkedIds.length,
      checkedMap: map,
      updatedAt: _roadmapState.updatedAt
    };
  }

  function persistRoadmapProgress() {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(ROADMAP_PROGRESS_KEY, JSON.stringify(_roadmapState));
      }
    } catch (_) {}
  }

  function getRoadmapProgress() {
    return snapshotRoadmapProgress();
  }

  function toggleRoadmapNode(nodeId) {
    var id = String(nodeId == null ? '' : nodeId).trim();
    if (!id) return Object.assign({ checked: false }, snapshotRoadmapProgress());

    var idx = _roadmapState.checkedIds.indexOf(id);
    var checked = false;
    if (idx !== -1) {
      _roadmapState.checkedIds.splice(idx, 1);
      checked = false;
    } else {
      touchActivityToday();
      _roadmapState.checkedIds.push(id);
      recordDailyIncrement('roadmap', 1);
      checked = true;
    }
    _roadmapState.updatedAt = Date.now();
    persistRoadmapProgress();
    persistAndNotify();
    return Object.assign({ checked: checked }, snapshotRoadmapProgress());
  }

  function loadUserRoleRaw() {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var r = String(global.localStorage.getItem(ROLE_KEY) || '').trim().toLowerCase();
        if (VALID_ROLES[r]) return r;
        var webRaw = global.localStorage.getItem('sqx_role_track');
        if (webRaw) {
          var webRole = '';
          try {
            var parsed = JSON.parse(webRaw);
            webRole = String((parsed && (parsed.trackId || parsed.id)) || parsed || '').trim().toLowerCase();
          } catch (_) {
            webRole = String(webRaw).trim().toLowerCase();
          }
          if (VALID_ROLES[webRole]) return webRole;
        }
      }
    } catch (_) {}
    return 'engineer';
  }

  var _userRole = loadUserRoleRaw();

  function getUserRole() {
    return _userRole;
  }

  function setUserRole(role) {
    var next = String(role || '').trim().toLowerCase();
    if (!VALID_ROLES[next]) next = _userRole || 'engineer';
    _userRole = next;
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(ROLE_KEY, next);
        global.localStorage.setItem('sqx_role_track', JSON.stringify({ trackId: next, updatedAt: Date.now() }));
      }
    } catch (_) {}
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-native-role', { detail: { role: next } }));
      }
    } catch (_) {}
    return next;
  }

  /* -------------------- Web Learning Data Parity (4-Path Tracks, 24 Scenarios, 32 Glossary, 10 Formulas) -------------------- */

  var SCENARIO_PROG_KEY = 'sqx_native_scenario_prog_v1';

  function loadScenarioProgRaw() {
    var out = { solved: {}, wrong: {}, answers: {} };
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(SCENARIO_PROG_KEY);
        if (raw) {
          var p = JSON.parse(raw);
          if (p && typeof p === 'object') {
            if (p.solved && typeof p.solved === 'object') out.solved = Object.assign({}, p.solved);
            if (p.wrong && typeof p.wrong === 'object') out.wrong = Object.assign({}, p.wrong);
            if (p.answers && typeof p.answers === 'object') out.answers = Object.assign({}, p.answers);
          }
        }
      }
    } catch (_) {}
    return out;
  }

  var _scenarioProg = loadScenarioProgRaw();

  function getRoleTracks() {
    var ld = global.SQX_LEARNING_DATA;
    return (ld && Array.isArray(ld.ROLE_TRACKS)) ? ld.ROLE_TRACKS.slice() : [];
  }

  function getScenarioBank() {
    var ld = global.SQX_LEARNING_DATA;
    return (ld && Array.isArray(ld.SCENARIO_BANK)) ? ld.SCENARIO_BANK.slice() : [];
  }

  function getGlossary() {
    var ld = global.SQX_LEARNING_DATA;
    return (ld && Array.isArray(ld.GLOSSARY)) ? ld.GLOSSARY.slice() : [];
  }

  function getFormulaCards() {
    var ld = global.SQX_LEARNING_DATA;
    var list = (ld && Array.isArray(ld.FORMULAS)) ? ld.FORMULAS : ((ld && Array.isArray(ld.FORMULA_CARDS)) ? ld.FORMULA_CARDS : []);
    return list.slice();
  }

  function getScenarioProgress() {
    var solvedIds = Object.keys(_scenarioProg.solved).filter(function (k) { return Boolean(_scenarioProg.solved[k]); });
    var wrongIds = Object.keys(_scenarioProg.wrong).filter(function (k) { return Boolean(_scenarioProg.wrong[k]); });
    return {
      solved: Object.assign({}, _scenarioProg.solved),
      wrong: Object.assign({}, _scenarioProg.wrong),
      answers: Object.assign({}, _scenarioProg.answers),
      solvedIds: solvedIds,
      wrongIds: wrongIds,
      solvedCount: solvedIds.length,
      wrongCount: wrongIds.length
    };
  }

  function recordScenarioAnswer(scenarioId, chosenOrCorrect, maybeCorrect) {
    var id = String(scenarioId || '').trim();
    if (!id) return getScenarioProgress();
    var hasChoice = typeof chosenOrCorrect === 'number' && arguments.length >= 3;
    var chosen = hasChoice ? chosenOrCorrect : -1;
    var isCorrect = Boolean(hasChoice ? maybeCorrect : chosenOrCorrect);
    touchActivityToday();
    if (!_scenarioProg.answers || typeof _scenarioProg.answers !== 'object') {
      _scenarioProg.answers = {};
    }
    _scenarioProg.answers[id] = { chosen: chosen, correct: isCorrect, ts: Date.now() };
    if (isCorrect) {
      _scenarioProg.solved[id] = true;
      delete _scenarioProg.wrong[id];
      recordDailyIncrement('quiz', 1);
      if (_progressState.masteredIds.indexOf('scenario:' + id) === -1) {
        _progressState.masteredIds.push('scenario:' + id);
      }
    } else {
      _scenarioProg.wrong[id] = true;
      delete _scenarioProg.solved[id];
    }
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(SCENARIO_PROG_KEY, JSON.stringify(_scenarioProg));
      }
    } catch (_) {}
    persistAndNotify();
    return getScenarioProgress();
  }

  function loadDailyGoalsRaw() {
    var out = Object.create(null);
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(DAILY_GOALS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            var src = (parsed.days && typeof parsed.days === 'object') ? parsed.days : parsed;
            var ks = Object.keys(src);
            for (var i = 0; i < ks.length; i++) {
              var dayKey = String(ks[i] || '').trim();
              if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) continue;
              var rec = src[dayKey];
              if (rec && typeof rec === 'object') {
                out[dayKey] = {
                  quizDone: Math.max(0, Math.floor(Number(rec.quizDone) || 0)),
                  cardDone: Math.max(0, Math.floor(Number(rec.cardDone) || 0)),
                  roadmapDone: Math.max(0, Math.floor(Number(rec.roadmapDone) || 0)),
                  studyMins: Math.max(0, Number(rec.studyMins) || 0)
                };
              }
            }
          }
        }
      }
    } catch (_) {}
    return out;
  }

  var _dailyByDate = loadDailyGoalsRaw();

  function ensureDailyEntry(dayKey) {
    if (!_dailyByDate[dayKey]) {
      _dailyByDate[dayKey] = { quizDone: 0, cardDone: 0, roadmapDone: 0, studyMins: 0 };
    }
    return _dailyByDate[dayKey];
  }

  function persistDailyGoals() {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        // Keep last 90 days cleanly bounded.
        var keys = Object.keys(_dailyByDate).sort();
        if (keys.length > 90) {
          for (var i = 0; i < keys.length - 90; i++) {
            delete _dailyByDate[keys[i]];
          }
        }
        global.localStorage.setItem(DAILY_GOALS_KEY, JSON.stringify(_dailyByDate));
      }
    } catch (_) {}
  }

  function recordDailyIncrement(kind, delta) {
    var d = Number(delta) || 0;
    if (!d) return;
    var today = todayStr();
    var entry = ensureDailyEntry(today);
    if (kind === 'quiz') {
      entry.quizDone = Math.max(0, entry.quizDone + d);
      entry.studyMins = Math.max(0, +(entry.studyMins + (d > 0 ? 1.5 * d : 0)).toFixed(1));
    } else if (kind === 'card') {
      entry.cardDone = Math.max(0, entry.cardDone + d);
      entry.studyMins = Math.max(0, +(entry.studyMins + (d > 0 ? 1.0 * d : 0)).toFixed(1));
    } else if (kind === 'roadmap') {
      entry.roadmapDone = Math.max(0, entry.roadmapDone + d);
      entry.studyMins = Math.max(0, +(entry.studyMins + (d > 0 ? 3.0 * d : 0)).toFixed(1));
    } else if (kind === 'mins') {
      entry.studyMins = Math.max(0, +(entry.studyMins + d).toFixed(1));
    }
    persistDailyGoals();
  }

  function dateKeyOffset(daysOffset) {
    var d = new Date();
    d.setDate(d.getDate() + daysOffset);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return {
      iso: y + '-' + m + '-' + day,
      weekday: d.getDay()
    };
  }

  var WEEKDAY_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function computeActivityLevel(count) {
    if (count <= 0) return 0;
    if (count <= 3) return 1;
    if (count <= 8) return 2;
    if (count <= 15) return 3;
    return 4;
  }

  function getDailyGoals() {
    var today = todayStr();
    var entry = _dailyByDate[today] || { quizDone: 0, cardDone: 0, roadmapDone: 0, studyMins: 0 };

    // Synchronize today's counters with quiz/card state floor in case legacy progress existed.
    var quizDone = Math.max(entry.quizDone, _quizState._lastDate === today ? _quizState.todayQuizCount : 0);
    var cardDone = Math.max(entry.cardDone, _progressState._lastDate === today ? _progressState.todayDone : 0);
    var studyMins = Math.round(Math.max(entry.studyMins, quizDone * 1.5 + cardDone * 1.0 + (entry.roadmapDone || 0) * 3));

    var history7d = [];
    for (var offset = -6; offset <= 0; offset++) {
      var info = dateKeyOffset(offset);
      var rec = _dailyByDate[info.iso];
      var cnt = offset === 0
        ? (quizDone + cardDone + (entry.roadmapDone || 0))
        : (rec ? (rec.quizDone + rec.cardDone + (rec.roadmapDone || 0)) : 0);
      history7d.push({
        date: info.iso,
        label: offset === 0 ? '今日' : WEEKDAY_ZH[info.weekday],
        count: cnt,
        level: computeActivityLevel(cnt)
      });
    }

    // Compute streak days combining _progressState.streakDays and consecutive recorded daily entries.
    var dailyStreak = 0;
    for (var back = 0; back < 60; back++) {
      var dk = dateKeyOffset(-back).iso;
      var dRec = _dailyByDate[dk];
      var dCnt = back === 0
        ? (quizDone + cardDone + (entry.roadmapDone || 0))
        : (dRec ? (dRec.quizDone + dRec.cardDone + (dRec.roadmapDone || 0)) : 0);
      if (dCnt > 0) {
        dailyStreak += 1;
      } else if (back === 0) {
        // Allow yesterday's ongoing streak before today's first action.
        continue;
      } else {
        break;
      }
    }
    var streakDays = Math.max(_progressState.streakDays || 0, dailyStreak);

    var totalDailyMins = 0;
    var allDayKeys = Object.keys(_dailyByDate);
    for (var di = 0; di < allDayKeys.length; di++) {
      totalDailyMins += Number(_dailyByDate[allDayKeys[di]].studyMins || 0);
    }

    var xp = Math.round(
      _quizState.masteredQuizIds.length * 15 +
      _progressState.masteredIds.length * 10 +
      _roadmapState.checkedIds.length * 25 +
      _progressState.reviewIds.length * 4 +
      _quizState.wrongIds.length * 3 +
      totalDailyMins * 2
    );
    var tierLevel = Math.max(1, 1 + Math.floor(xp / 200));

    return {
      date: today,
      quizDone: quizDone,
      quizTarget: 10,
      cardDone: cardDone,
      cardTarget: 10,
      studyMins: studyMins,
      studyTarget: 20,
      streakDays: streakDays,
      xp: xp,
      tierLevel: tierLevel,
      history7d: history7d
    };
  }

  function getMasteryRadar() {
    var quizCache = buildQuizQuestionsCache();
    var quizCatById = Object.create(null);
    for (var qi = 0; qi < quizCache.all.length; qi++) {
      quizCatById[quizCache.all[qi].id] = quizCache.all[qi].category;
    }

    var rawPts = { arch: 0, operators: 0, systems: 0, training: 0 };

    // 1. Answered & mastered quizzes.
    var answeredKeys = Object.keys(_quizState.answered || {});
    for (var ai = 0; ai < answeredKeys.length; ai++) {
      var qid = answeredKeys[ai];
      var rec = _quizState.answered[qid];
      var cat = quizCatById[qid] || 'architecture';
      var pts = (rec && rec.correct) ? 2.6 : 0.8;
      if (cat === 'training') rawPts.training += pts;
      else if (cat === 'serving') rawPts.systems += pts;
      else rawPts.arch += pts;
    }

    // 2. Mastered study cards (models, operators, interviews, tech, formulas, papers).
    var ivDomainById = Object.create(null);
    var ivs = buildInterviewsCache();
    for (var ivIdx = 0; ivIdx < ivs.length; ivIdx++) {
      ivDomainById['interview:' + ivs[ivIdx].id] = ivs[ivIdx].domain;
      ivDomainById[ivs[ivIdx].id] = ivs[ivIdx].domain;
    }

    for (var mi = 0; mi < _progressState.masteredIds.length; mi++) {
      var cid = _progressState.masteredIds[mi];
      if (cid.indexOf('operator:') === 0) {
        rawPts.operators += 5.5;
      } else if (cid.indexOf('interview:') === 0) {
        var dom = ivDomainById[cid] || 'arch';
        if (dom === 'serving' || dom === 'rag' || dom === 'tco') rawPts.systems += 3.5;
        else if (dom === 'train' || dom === 'posttrain') rawPts.training += 3.5;
        else rawPts.arch += 3.5;
      } else if (cid.indexOf('model:') === 0 || cid.indexOf('tech:') === 0 || cid.indexOf('formula:') === 0 || cid.indexOf('concept:') === 0) {
        rawPts.arch += 1.6;
      } else if (cid.indexOf('paper:') === 0) {
        rawPts.training += 2.2;
        rawPts.arch += 1.2;
      } else {
        rawPts.systems += 1.5;
      }
    }

    // 3. Extra arena solved & interview mastery records in localStorage (if synced from web/editor).
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var arenaRaw = global.localStorage.getItem('sqx_arena_solved');
        if (arenaRaw) {
          var arenaParsed = JSON.parse(arenaRaw);
          var solvedCount = Array.isArray(arenaParsed)
            ? arenaParsed.length
            : (arenaParsed && typeof arenaParsed === 'object' ? Object.keys(arenaParsed).filter(function (k) { return Boolean(arenaParsed[k]); }).length : 0);
          rawPts.operators += solvedCount * 4.5;
        }
        var ivRaw = global.localStorage.getItem('sqx_interview_progress');
        if (ivRaw) {
          var ivParsed = JSON.parse(ivRaw);
          if (ivParsed && typeof ivParsed === 'object') {
            var ivKeys = Object.keys(ivParsed);
            for (var ik = 0; ik < ivKeys.length; ik++) {
              if (!ivParsed[ivKeys[ik]]) continue;
              var d2 = ivDomainById[ivKeys[ik]] || 'arch';
              if (d2 === 'serving' || d2 === 'rag' || d2 === 'tco') rawPts.systems += 2.5;
              else if (d2 === 'train' || d2 === 'posttrain') rawPts.training += 2.5;
              else rawPts.arch += 2.5;
            }
          }
        }
      }
    } catch (_) {}

    // 4. Completed roadmap nodes.
    var rmCache = ensureRoadmapsCache();
    for (var ri = 0; ri < _roadmapState.checkedIds.length; ri++) {
      var nid = _roadmapState.checkedIds[ri];
      var axis = rmCache.nodeAxisIndex[nid] || 'arch';
      rawPts[axis] += 4.2;
    }

    // Clean baseline floor + smooth saturation into [0, 100].
    function toScore(floor, pts, scale) {
      var gain = (100 - floor) * (1 - Math.exp(-pts / scale));
      return Math.max(0, Math.min(100, Math.round(floor + gain)));
    }

    return {
      arch: toScore(22, rawPts.arch, 45),
      operators: toScore(16, rawPts.operators, 32),
      systems: toScore(18, rawPts.systems, 38),
      training: toScore(15, rawPts.training, 36)
    };
  }

  function exportBackupJson() {
    var payload = {
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      role: getUserRole(),
      progress: snapshotProgress(),
      quiz: snapshotQuizProgress(),
      roadmap: snapshotRoadmapProgress(),
      daily: getDailyGoals(),
      dailyHistory: Object.assign({}, _dailyByDate),
      masteryRadar: getMasteryRadar(),
      stats: getStats()
    };
    return JSON.stringify(payload, null, 2);
  }

  /* -------------------- Bidirectional Cloud Progress Bridge (for SQX_CLOUD) -------------------- */

  var DESK_QUEUE_STORAGE_KEY = 'sqx_native_desk_queue_v1';

  function normalizeDeskQueueEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var id = String(raw.id == null ? '' : raw.id).trim();
    if (!id) return null;
    return {
      id: id,
      kind: String(raw.kind || 'card').trim() || 'card',
      title: String(raw.title || id).trim().slice(0, 140),
      meta: String(raw.meta || '').trim().slice(0, 120),
      modelKey: raw.modelKey ? String(raw.modelKey).trim() : '',
      storyId: raw.storyId ? String(raw.storyId).trim() : '',
      qid: raw.qid ? String(raw.qid).trim() : (raw.questionId ? String(raw.questionId).trim() : ''),
      questionId: raw.questionId ? String(raw.questionId).trim() : (raw.qid ? String(raw.qid).trim() : ''),
      cardId: raw.cardId ? String(raw.cardId).trim() : ''
    };
  }

  function readLocalDeskQueueSafe() {
    try {
      if (global.SQX_DESK_QUEUE && typeof global.SQX_DESK_QUEUE.list === 'function') {
        var live = global.SQX_DESK_QUEUE.list();
        if (Array.isArray(live)) {
          return live.map(normalizeDeskQueueEntry).filter(Boolean).slice(0, 80);
        }
      }
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(DESK_QUEUE_STORAGE_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed.map(normalizeDeskQueueEntry).filter(Boolean).slice(0, 80);
          }
        }
      }
    } catch (_) {}
    return [];
  }

  function mergeRemoteDeskQueueIntoLocal(remoteItems) {
    if (!Array.isArray(remoteItems) || !remoteItems.length) return false;
    var local = readLocalDeskQueueSafe();
    var seen = Object.create(null);
    var merged = [];
    for (var i = 0; i < local.length; i++) {
      if (local[i] && !seen[local[i].id]) {
        seen[local[i].id] = true;
        merged.push(local[i]);
      }
    }
    var added = 0;
    for (var j = 0; j < remoteItems.length; j++) {
      var item = normalizeDeskQueueEntry(remoteItems[j]);
      if (item && !seen[item.id]) {
        seen[item.id] = true;
        merged.push(item);
        added++;
      }
    }
    if (!added) return false;
    merged = merged.slice(0, 80);
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(DESK_QUEUE_STORAGE_KEY, JSON.stringify(merged));
      }
      if (global.SQX_DESK_QUEUE && typeof global.SQX_DESK_QUEUE.syncFromStorage === 'function') {
        global.SQX_DESK_QUEUE.syncFromStorage();
      }
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        var payload = merged.slice();
        payload.__fromCloudSync = true;
        global.dispatchEvent(new global.CustomEvent('sqx-desk-queue', { detail: payload }));
        global.dispatchEvent(new global.CustomEvent('sqx-desk-queue-change', { detail: payload }));
      }
    } catch (_) {}
    return true;
  }

  function mergeCloudProgress(remoteBag) {
    if (!remoteBag || typeof remoteBag !== 'object') return false;
    var changed = false;

    // 1. Role track
    if (typeof remoteBag.sqx_role_track === 'string') {
      var r = remoteBag.sqx_role_track.trim().toLowerCase();
      if (VALID_ROLES[r] && r !== _userRole) {
        setUserRole(r);
        changed = true;
      }
    }

    // 2. Native sync envelope nested cleanly inside allowed key `sqx_custom_plan`
    var plan = (remoteBag.sqx_custom_plan && typeof remoteBag.sqx_custom_plan === 'object')
      ? remoteBag.sqx_custom_plan : null;
    var nativeSync = (plan && plan.nativeSync && typeof plan.nativeSync === 'object')
      ? plan.nativeSync : null;

    if (nativeSync) {
      if (Array.isArray(nativeSync.masteredIds)) {
        var beforeM = _progressState.masteredIds.length;
        _progressState.masteredIds = dedupeStringArray(_progressState.masteredIds.concat(nativeSync.masteredIds));
        if (_progressState.masteredIds.length !== beforeM) changed = true;
      }
      if (Array.isArray(nativeSync.reviewIds)) {
        var mSet = Object.create(null);
        for (var i = 0; i < _progressState.masteredIds.length; i++) mSet[_progressState.masteredIds[i]] = true;
        var mergedRev = dedupeStringArray(_progressState.reviewIds.concat(nativeSync.reviewIds))
          .filter(function (id) { return !mSet[id]; });
        if (mergedRev.length !== _progressState.reviewIds.length) {
          _progressState.reviewIds = mergedRev;
          changed = true;
        }
      }
      if (nativeSync.notes && typeof nativeSync.notes === 'object') {
        var nKeys = Object.keys(nativeSync.notes);
        for (var nk = 0; nk < nKeys.length; nk++) {
          if (!_progressState.notes[nKeys[nk]] && nativeSync.notes[nKeys[nk]]) {
            _progressState.notes[nKeys[nk]] = String(nativeSync.notes[nKeys[nk]]);
            changed = true;
          }
        }
      }
      if (Array.isArray(nativeSync.roadmapCheckedIds)) {
        var beforeRm = _roadmapState.checkedIds.length;
        _roadmapState.checkedIds = dedupeStringArray(_roadmapState.checkedIds.concat(nativeSync.roadmapCheckedIds));
        if (_roadmapState.checkedIds.length !== beforeRm) {
          _roadmapState.updatedAt = Date.now();
          persistRoadmapProgress();
          changed = true;
        }
      }
      if (Array.isArray(nativeSync.masteredQuizIds)) {
        var beforeQ = _quizState.masteredQuizIds.length;
        _quizState.masteredQuizIds = dedupeStringArray(_quizState.masteredQuizIds.concat(nativeSync.masteredQuizIds));
        if (_quizState.masteredQuizIds.length !== beforeQ) changed = true;
      }
      if (nativeSync.dailyByDate && typeof nativeSync.dailyByDate === 'object') {
        var dKeys = Object.keys(nativeSync.dailyByDate);
        for (var dk = 0; dk < dKeys.length; dk++) {
          var day = dKeys[dk];
          if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
          var rRec = nativeSync.dailyByDate[day];
          if (!rRec || typeof rRec !== 'object') continue;
          var lRec = ensureDailyEntry(day);
          lRec.quizDone = Math.max(lRec.quizDone, Number(rRec.quizDone) || 0);
          lRec.cardDone = Math.max(lRec.cardDone, Number(rRec.cardDone) || 0);
          lRec.roadmapDone = Math.max(lRec.roadmapDone, Number(rRec.roadmapDone) || 0);
          lRec.studyMins = Math.max(lRec.studyMins, Number(rRec.studyMins) || 0);
        }
        persistDailyGoals();
      }
      if (Array.isArray(nativeSync.deskQueue) && nativeSync.deskQueue.length) {
        if (mergeRemoteDeskQueueIntoLocal(nativeSync.deskQueue)) {
          changed = true;
        }
      }
    }

    // 3. Cross-platform web keys -> native cards/quizzes
    if (Array.isArray(remoteBag.sqx_papers_read)) {
      var paperCardIds = remoteBag.sqx_papers_read.map(function (pid) { return 'paper:' + String(pid); });
      _progressState.masteredIds = dedupeStringArray(_progressState.masteredIds.concat(paperCardIds));
      changed = true;
    }
    if (remoteBag.sqx_interview_progress && typeof remoteBag.sqx_interview_progress === 'object') {
      var ivKeys = Object.keys(remoteBag.sqx_interview_progress);
      var ivIds = [];
      for (var ii = 0; ii < ivKeys.length; ii++) {
        if (remoteBag.sqx_interview_progress[ivKeys[ii]]) ivIds.push('interview:' + ivKeys[ii]);
      }
      if (ivIds.length) {
        _progressState.masteredIds = dedupeStringArray(_progressState.masteredIds.concat(ivIds));
        changed = true;
      }
    }
    if (remoteBag.sqx_arena_solved && typeof remoteBag.sqx_arena_solved === 'object') {
      var arList = Array.isArray(remoteBag.sqx_arena_solved)
        ? remoteBag.sqx_arena_solved
        : Object.keys(remoteBag.sqx_arena_solved).filter(function (k) { return Boolean(remoteBag.sqx_arena_solved[k]); });
      if (arList.length) {
        var arIds = [];
        for (var ai = 0; ai < arList.length; ai++) {
          var sl = String(arList[ai]).trim();
          if (sl) {
            arIds.push('operator:' + sl);
            arIds.push('op-' + sl);
          }
        }
        _progressState.masteredIds = dedupeStringArray(_progressState.masteredIds.concat(arIds));
        changed = true;
      }
    }

    if (changed) {
      persistQuizAndNotify(true);
    }
    return changed;
  }

  function buildCloudProgressBag(existingRemoteBag) {
    var base = Object.assign({}, (existingRemoteBag && typeof existingRemoteBag === 'object') ? existingRemoteBag : {});
    base.sqx_role_track = getUserRole();

    var papers = Array.isArray(base.sqx_papers_read) ? base.sqx_papers_read.slice() : [];
    var ivProg = Object.assign({}, (base.sqx_interview_progress && typeof base.sqx_interview_progress === 'object') ? base.sqx_interview_progress : {});
    var arSolved = Object.assign({}, (base.sqx_arena_solved && typeof base.sqx_arena_solved === 'object' && !Array.isArray(base.sqx_arena_solved)) ? base.sqx_arena_solved : {});

    for (var i = 0; i < _progressState.masteredIds.length; i++) {
      var id = _progressState.masteredIds[i];
      if (id.indexOf('paper:') === 0) papers.push(id.slice(6));
      else if (id.indexOf('interview:') === 0) ivProg[id.slice(10)] = 'mastered';
      else if (id.indexOf('operator:') === 0) arSolved[id.slice(9)] = true;
      else if (id.indexOf('op-') === 0) arSolved[id.slice(3)] = true;
    }
    base.sqx_papers_read = dedupeStringArray(papers);
    base.sqx_interview_progress = ivProg;
    base.sqx_arena_solved = arSolved;

    // Map journey mastered stages onto sqx_journey.done & xp
    var jObj = Object.assign({ xp: 0, done: {}, answers: {} }, (base.sqx_journey && typeof base.sqx_journey === 'object') ? base.sqx_journey : {});
    var stages = getJourneyStages();
    var doneMap = Object.assign({}, jObj.done || {});
    for (var s = 0; s < stages.length; s++) {
      if (stages[s].quizCount > 0 && stages[s].masteredCount >= Math.ceil(stages[s].quizCount * 0.6)) {
        doneMap[stages[s].id] = true;
      }
    }
    jObj.done = doneMap;
    jObj.xp = Math.max(Number(jObj.xp || 0), getDailyGoals().xp);
    base.sqx_journey = jObj;

    // Preserve native-specific progress inside allowed `sqx_custom_plan`
    var existingPlan = (base.sqx_custom_plan && typeof base.sqx_custom_plan === 'object') ? Object.assign({}, base.sqx_custom_plan) : {};
    existingPlan.nativeSync = {
      version: 2,
      updatedAt: Date.now(),
      masteredIds: _progressState.masteredIds.slice(),
      reviewIds: _progressState.reviewIds.slice(),
      notes: Object.assign({}, _progressState.notes),
      roadmapCheckedIds: _roadmapState.checkedIds.slice(),
      masteredQuizIds: _quizState.masteredQuizIds.slice(),
      wrongQuizIds: _quizState.wrongIds.slice(),
      dailyByDate: Object.assign({}, _dailyByDate),
      deskQueue: readLocalDeskQueueSafe()
    };
    base.sqx_custom_plan = existingPlan;

    return base;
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
    ensureDataset: ensureDataset,
    isDatasetLoaded: isDatasetLoaded,
    getDatasetTotals: getDatasetTotals,
    getModels: getModels,
    getModelByKey: getModelByKey,
    getModelComponents: getModelComponents,
    getFlagshipModels: getFlagshipModels,
    estimateVram: estimateVram,
    getBenchmarks: getBenchmarks,
    getOperators: getOperators,
    getOperatorBySlug: getOperatorBySlug,
    getInterviews: getInterviews,
    getDeepModules: getDeepModules,
    getCaseSandboxes: getCaseSandboxes,
    getDeckCards: getDeckCards,
    getQuizQuestions: getQuizQuestions,
    getQuizCounts: getQuizCounts,
    getStudyCards: getStudyCards,
    getStudyCardCounts: getStudyCardCounts,
    getQuizProgress: getQuizProgress,
    recordQuizAnswer: recordQuizAnswer,
    clearWrongQuiz: clearWrongQuiz,
    getStories: getStories,
    getStoryContent: getStoryContent,
    getRoadmaps: getRoadmaps,
    getRoadmapTracks: getRoadmapTracks,
    getRoadmapProgress: getRoadmapProgress,
    toggleRoadmapNode: toggleRoadmapNode,
    getBlogPosts: getBlogPosts,
    getJourneyStages: getJourneyStages,
    getPapers: getPapers,
    getTechNodes: getTechNodes,
    getRoleTracks: getRoleTracks,
    getScenarioBank: getScenarioBank,
    getGlossary: getGlossary,
    getFormulaCards: getFormulaCards,
    getScenarioProgress: getScenarioProgress,
    recordScenarioAnswer: recordScenarioAnswer,
    getUserRole: getUserRole,
    setUserRole: setUserRole,
    getMasteryRadar: getMasteryRadar,
    getDailyGoals: getDailyGoals,
    exportBackupJson: exportBackupJson,
    mergeCloudProgress: mergeCloudProgress,
    buildCloudProgressBag: buildCloudProgressBag,
    getRelatedForModel: getRelatedForModel,
    searchAll: searchAll,
    getProgress: getProgress,
    getStats: getStats,
    markCard: markCard,
    recordCard: markCard,
    saveNote: saveNote,
    getCompanyHex: getCompanyHex
  };

  Object.defineProperty(api, 'state', {
    enumerable: true,
    get: function () { return snapshotProgress(); }
  });

  global.SQX_NATIVE_DATA = api;
})(typeof window !== 'undefined' ? window : globalThis);
