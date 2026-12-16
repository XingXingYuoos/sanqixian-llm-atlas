/* ============================================================================
   三七弦原生移动端 · Tab 2「刷题」275 题大模型精选全库快刷主屏 (mobile/swipe-deck.js)
   暴露契约：window.SQX_MOBILE_TODAY = { mount(hostEl, opts) }
             window.SQX_MOBILE_DECK  = { mount(hostEl, opts) } (壳层兼容别名)
             -> { destroy(), refresh(), openQuestion(qid), openStage(stageId), focusCard(qid), resetSession() }
   设计基调：Apple HIG × Brilliant（Calm Surface, Deep Library：首屏极简留白 + 随时展开全库目录）
   依赖契约：SQX_NATIVE_DATA / SQX_DESK_QUEUE / SQX_MATH / SQX_HAPTICS（均安全降级）
   ============================================================================ */
(function (root) {
  'use strict';

  var BATCH_SIZE = 5;
  var CHOICE_LETTERS = ['A', 'B', 'C', 'D'];
  var FALLBACK_PROGRESS_KEY = 'sqx_native_quiz_progress_v1';
  var RING_RADIUS = 48;
  var RING_CIRCUMFERENCE = +(2 * Math.PI * RING_RADIUS).toFixed(2);

  var TOPICS = [
    { key: 'all',       label: '全部' },
    { key: 'journey',   label: '原理微课' },
    { key: 'dilemmas',  label: '七厂抉择' },
    { key: 'scenarios', label: '排障情景' },
    { key: 'deep',      label: '深潜核验' },
    { key: 'wrong',     label: '错题本' },
  ];

  var TOPIC_LABELS = {
    all: '全部',
    journey: '原理微课',
    dilemmas: '七厂抉择',
    scenarios: '排障情景',
    deep: '深潜核验',
    wrong: '错题本',
  };

  var TOPIC_HEX = {
    journey: '#139271',
    dilemmas: '#3961DF',
    scenarios: '#D4881A',
    deep: '#7048D6',
    wrong: '#D97706',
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

  var SCENARIO_DOMAIN_META = {
    architecture: { label: '架构两难', hex: '#3961DF' },
    training:     { label: '训练排障', hex: '#7048D6' },
    serving:      { label: '推理部署', hex: '#139271' },
    systems:      { label: '系统工程', hex: '#0E84A2' },
  };

  var SCENARIO_FORMULAS = {
    'sc-a1': 'KV_{GQA} = 2 · L · n_{kv} · d_h · b  ;  AI_{decode} = n_q / n_{kv} = 8 FLOPs/B',
    'sc-a2': "s'_{i,t} = s_{i,t} + b_i  (Top-K)  ;  b_i ← b_i + γ · sign(c̄ − c_i)",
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
    'sc-y1': 'Score_{RRF}(d) = Σ_{m∈M} 1 / (k + rank_m(d))  (k = 60)',
    'sc-y4': 'SignalRatio(t) = Tokens_{relevant}(t) / (Tokens_{sys} + Σ_{i=1}^t (Call_i + Obs_i))',
    'sc-y6': 'P_{in,eff} = P_{in} · [1 − h(1 − d)]',
  };

  var CHECK_SVG =
    '<svg class="sqx-m2-qz-ico-check" viewBox="0 0 14 14" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path class="sqx-m2-qz-check-path" d="M2.6 7.3 5.5 10.2 11.4 3.9"/>' +
    '</svg>';

  var CROSS_SVG =
    '<svg class="sqx-m2-qz-ico-cross" viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M3.5 3.5 10.5 10.5M10.5 3.5 3.5 10.5"/>' +
    '</svg>';

  var SPARK_SVG =
    '<svg viewBox="0 0 14 14" width="12" height="12" fill="currentColor" aria-hidden="true">' +
      '<path d="M7.9 1.2 2.9 7.8h3.7l-.6 5 5.1-6.6H7.4l.5-5Z"/>' +
    '</svg>';

  var CATALOG_SVG =
    '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true">' +
      '<path d="M2.5 4h11M2.5 8h11M2.5 12h7.5"/>' +
    '</svg>';

  var SEARCH_SVG =
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="7.2" cy="7.2" r="4.6"/>' +
      '<path d="m10.8 10.8 3 3"/>' +
    '</svg>';

  var _fallbackBankCache = null;

  /* ==================== 基础工具 ==================== */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayStr() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function haptic(method, fallbackMethod) {
    try {
      var h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h[method] === 'function') {
        h[method]();
      } else if (fallbackMethod && typeof h[fallbackMethod] === 'function') {
        h[fallbackMethod]();
      }
    } catch (_) {}
  }

  function resolveDarkHex(lightHex) {
    var key = String(lightHex || '').trim().toLowerCase();
    return DARK_HEX_MAP[key] || lightHex || '#7ca0ff';
  }

  /* ==================== 数学公式与行内文本排版（零裸 TeX 守卫） ==================== */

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

  function normalizeLatexToMathText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    for (var pass = 0; pass < 4 && /\\(?:text|mathrm|mathbf|mathit|operatorname|mathcal|mathbb|sqrt|frac)\{/.test(s); pass++) {
      s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|mathcal|mathbb)\{([^{}]*)\}/g, '$1');
      s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');
    }
    var symMap = [
      [/\\times\b/g, '×'],
      [/\\cdot\b/g, '·'],
      [/\\odot\b/g, '⊙'],
      [/\\otimes\b/g, '⊗'],
      [/\\approx\b/g, '≈'],
      [/\\equiv\b/g, '≡'],
      [/\\sim\b/g, '∼'],
      [/\\propto\b/g, '∝'],
      [/\\ll\b/g, '≪'],
      [/\\gg\b/g, '≫'],
      [/\\leq?\b/g, '≤'],
      [/\\geq?\b/g, '≥'],
      [/\\neq\b/g, '≠'],
      [/\\pm\b/g, '±'],
      [/\\mp\b/g, '∓'],
      [/\\sum\b/g, 'Σ'],
      [/\\prod\b/g, 'Π'],
      [/\\infty\b/g, '∞'],
      [/\\nabla\b/g, '∇'],
      [/\\partial\b/g, '∂'],
      [/\\in\b/g, '∈'],
      [/\\notin\b/g, '∉'],
      [/\\top\b/g, 'ᵀ'],
      [/\\Rightarrow\b/g, '⇒'],
      [/\\(?:rightarrow|to)\b/g, '→'],
      [/\\leftarrow\b/g, '←'],
      [/\\(?:ldots|cdots|dots)\b/g, '…'],
      [/\\alpha\b/g, 'α'],
      [/\\beta\b/g, 'β'],
      [/\\gamma\b/g, 'γ'],
      [/\\delta\b/g, 'δ'],
      [/\\Delta\b/g, 'Δ'],
      [/\\epsilon\b|\\varepsilon\b/g, 'ε'],
      [/\\eta\b/g, 'η'],
      [/\\theta\b/g, 'θ'],
      [/\\kappa\b/g, 'κ'],
      [/\\lambda\b/g, 'λ'],
      [/\\Lambda\b/g, 'Λ'],
      [/\\mu\b/g, 'μ'],
      [/\\rho\b/g, 'ρ'],
      [/\\sigma\b/g, 'σ'],
      [/\\Sigma\b/g, 'Σ'],
      [/\\tau\b/g, 'τ'],
      [/\\phi\b|\\varphi\b/g, 'φ'],
      [/\\Phi\b/g, 'Φ'],
      [/\\psi\b/g, 'ψ'],
      [/\\omega\b/g, 'ω'],
      [/\\Omega\b/g, 'Ω'],
      [/\\pi\b/g, 'π'],
      [/\\ell\b/g, 'ℓ'],
      [/\\(?:log|exp|max|min|arg|softmax)\b/g, function (m) { return m.slice(1); }],
      [/\\left|\\right/g, ''],
      [/\\(?:quad|qquad|,|;|!)/g, ' '],
    ];
    for (var i = 0; i < symMap.length; i++) {
      s = s.replace(symMap[i][0], symMap[i][1]);
    }
    return s;
  }

  function stripStrayScriptBraces(html) {
    var out = String(html || '');
    for (var pass = 0; pass < 4 && /[_^]\{/.test(out); pass++) {
      out = out
        .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
        .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    }
    return out;
  }

  function cleanPlainText(raw) {
    var s = normalizeLatexToMathText(raw);
    if (!s) return '';
    for (var pass = 0; pass < 3 && /[_^]\{/.test(s); pass++) {
      s = s.replace(/\^\{([^{}]+)\}/g, function (_m, inner) {
        var t = inner.trim();
        var mapped = t.length <= 6 ? mapUnicodeScript(t, SUP_CHARS) : null;
        return mapped || ('^' + t);
      });
      s = s.replace(/_\{([^{}]+)\}/g, function (_m, inner) {
        var t = inner.trim();
        var mapped = t.length <= 6 ? mapUnicodeScript(t, SUB_CHARS) : null;
        return mapped || ('_' + t);
      });
    }
    s = s.replace(/\^([0-9TV*])/g, function (_m, ch) {
      return SUP_CHARS[ch] || ('^' + ch);
    });
    return s.replace(/`/g, '').replace(/\s+/g, ' ').trim();
  }

  function formatMathHtml(raw) {
    var cleaned = normalizeLatexToMathText(raw).trim();
    if (!cleaned) return '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        return stripStrayScriptBraces(root.SQX_MATH.renderInline(cleaned));
      } catch (_) {}
    }
    return stripStrayScriptBraces(esc(cleaned));
  }

  /* 正文/选项排版：保护行内 `code` 片段，对其余部分走 SQX_MATH 零裸 TeX 渲染 */
  function formatRichText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    if (s.indexOf('`') === -1) {
      return formatMathHtml(s);
    }
    var parts = s.split(/(`[^`\n]+`)/g);
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var seg = parts[i];
      if (!seg) continue;
      if (seg.length >= 2 && seg.charAt(0) === '`' && seg.charAt(seg.length - 1) === '`') {
        out += '<code class="sqx-m2-qz-code">' + esc(seg.slice(1, -1)) + '</code>';
      } else {
        out += formatMathHtml(seg);
      }
    }
    return out;
  }

  function deriveShortTitle(rawQ, fallbackLabel) {
    var s = cleanPlainText(rawQ);
    if (!s) return fallbackLabel || '大模型精选选择题';
    if (s.length <= 32) return s;
    return s.slice(0, 30).replace(/[，,、；;：:\s]+$/, '') + '…';
  }

  /* ==================== 内联兜底题库与进度 ==================== */

  function inferTopicKey(raw) {
    var direct = String((raw && raw.topic) || '').trim().toLowerCase();
    if (direct === 'journey' || direct === 'deep') return direct;
    if (direct === 'dilemmas' || direct === 'dilemma') return 'dilemmas';
    if (direct === 'scenarios' || direct === 'scenario' || direct === 'sandbox') return 'scenarios';
    var src = String((raw && raw.source) || '').trim().toLowerCase();
    var id = String((raw && raw.id) || '').trim().toLowerCase();
    if (src.indexOf('dilemma') !== -1 || src.indexOf('抉择') !== -1 || id.indexOf('dilemma') !== -1) return 'dilemmas';
    if (src.indexOf('deep') !== -1 || src.indexOf('深潜') !== -1 || id.indexOf('deep') !== -1) return 'deep';
    if (src.indexOf('scenario') !== -1 || src.indexOf('sandbox') !== -1 || src.indexOf('排障') !== -1 || id.indexOf('scenario') !== -1 || id.indexOf('sandbox') !== -1) return 'scenarios';
    return 'journey';
  }

  function buildFallbackQuizBank() {
    if (_fallbackBankCache) return _fallbackBankCache;
    var out = [];

    var journey = (root.SQX_DATA && Array.isArray(root.SQX_DATA.JOURNEY)) ? root.SQX_DATA.JOURNEY : [];
    for (var i = 0; i < journey.length; i++) {
      var st = journey[i];
      if (!st || !Array.isArray(st.quiz)) continue;
      var stId = String(st.id || ('j' + (i + 1)));
      var stNo = String(st.no || String(i + 1).padStart(2, '0'));
      var stTitle = String(st.title || '').trim();
      var badge = '第 ' + stNo + ' 关' + (stTitle ? ' · ' + stTitle : '');

      for (var qi = 0; qi < st.quiz.length; qi++) {
        var item = st.quiz[qi];
        if (!item || !item.q || !Array.isArray(item.opts) || item.opts.length < 2) continue;
        var aIdx = Number.isInteger(item.a) ? item.a : 0;
        out.push({
          id: 'quiz:journey:' + stId + '-' + qi,
          topic: 'journey',
          topicLabel: TOPIC_LABELS.journey,
          source: '第 ' + stNo + ' 关',
          badge: badge,
          stageId: stId,
          stageNo: stNo,
          title: stTitle || deriveShortTitle(item.q, badge),
          q: String(item.q),
          opts: item.opts.slice(0, 4).map(String),
          a: Math.max(0, Math.min(aIdx, Math.min(4, item.opts.length) - 1)),
          why: String(item.why || ''),
          formula: item.formula ? String(item.formula) : '',
          tag: stTitle || '',
          difficulty: '',
          companyHex: TOPIC_HEX.journey,
          linkedModelKey: '',
          linkedOperatorSlug: '',
        });
      }
    }

    var scenarios = (root.SQX_LEARNING_DATA && Array.isArray(root.SQX_LEARNING_DATA.SCENARIO_BANK))
      ? root.SQX_LEARNING_DATA.SCENARIO_BANK
      : [];
    for (var j = 0; j < scenarios.length; j++) {
      var sc = scenarios[j];
      if (!sc || !sc.q || !Array.isArray(sc.opts) || sc.opts.length < 2) continue;
      var meta = SCENARIO_DOMAIN_META[sc.domain] || { label: '排障情景', hex: '#D4881A' };
      var scId = String(sc.id || ('sc-' + j));
      var scBadge = meta.label + (sc.level ? ' · ' + sc.level : '');
      var scA = Number.isInteger(sc.a) ? sc.a : 0;
      out.push({
        id: 'quiz:scenario:' + scId,
        topic: 'scenarios',
        topicLabel: TOPIC_LABELS.scenarios,
        source: scBadge,
        badge: scBadge,
        title: String(sc.shortTitle || sc.title || deriveShortTitle(sc.q, scBadge)),
        q: String(sc.q),
        opts: sc.opts.slice(0, 4).map(String),
        a: Math.max(0, Math.min(scA, Math.min(4, sc.opts.length) - 1)),
        why: String(sc.why || ''),
        formula: sc.formula ? String(sc.formula) : (SCENARIO_FORMULAS[scId] || ''),
        tag: meta.label,
        difficulty: sc.level ? String(sc.level) : '',
        companyHex: meta.hex,
        linkedModelKey: '',
        linkedOperatorSlug: '',
      });
    }

    _fallbackBankCache = out;
    return _fallbackBankCache;
  }

  function loadFallbackProgress() {
    var base = {
      answered: Object.create(null),
      wrongIds: [],
      masteredQuizIds: [],
      todayQuizCount: 0,
      totalCorrect: 0,
      totalAnswered: 0,
      _lastDate: todayStr(),
    };
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var raw = root.localStorage.getItem(FALLBACK_PROGRESS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (parsed.answered && typeof parsed.answered === 'object' && !Array.isArray(parsed.answered)) {
              base.answered = Object.assign(Object.create(null), parsed.answered);
            }
            if (Array.isArray(parsed.wrongIds)) base.wrongIds = parsed.wrongIds.map(String);
            if (Array.isArray(parsed.masteredQuizIds)) base.masteredQuizIds = parsed.masteredQuizIds.map(String);
            if (Number.isFinite(Number(parsed.todayQuizCount))) base.todayQuizCount = Math.max(0, Math.floor(Number(parsed.todayQuizCount)));
            if (Number.isFinite(Number(parsed.totalCorrect))) base.totalCorrect = Math.max(0, Math.floor(Number(parsed.totalCorrect)));
            if (Number.isFinite(Number(parsed.totalAnswered))) base.totalAnswered = Math.max(0, Math.floor(Number(parsed.totalAnswered)));
            if (typeof parsed._lastDate === 'string') base._lastDate = parsed._lastDate;
          }
        }
      }
    } catch (_) {}

    var today = todayStr();
    if (base._lastDate && base._lastDate !== today) {
      base.todayQuizCount = 0;
      base._lastDate = today;
    }
    return base;
  }

  function saveFallbackProgress(prog) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(FALLBACK_PROGRESS_KEY, JSON.stringify({
          answered: Object.assign({}, prog.answered),
          wrongIds: prog.wrongIds,
          masteredQuizIds: prog.masteredQuizIds,
          todayQuizCount: prog.todayQuizCount,
          totalCorrect: prog.totalCorrect,
          totalAnswered: prog.totalAnswered,
          _lastDate: prog._lastDate || todayStr(),
        }));
      }
    } catch (_) {}
  }

  /* ==================== 统一安全数据适配层（对齐 Squad C1 275 题契约） ==================== */

  function formatDifficultyZh(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    var low = s.toLowerCase();
    if (low === 'easy' || low === 'basic' || low === 'beginner' || low === 'foundation' || s === '入门' || s === '初级' || s === '基础') {
      return '基础';
    }
    if (low === 'medium' || low === 'intermediate' || low === 'advanced' || low === 'core' || s === '中级' || s === '核心' || s === '进阶') {
      return '进阶';
    }
    if (low === 'hard' || low === 'expert' || low === 'deep' || s === '高级' || s === '硬核' || s === '困难' || s === '深水') {
      return '深水';
    }
    return '';
  }

  function extractJourneyStageMeta(raw, topicKey) {
    if (topicKey !== 'journey') return { stageId: '', stageNo: '' };
    var idStr = String((raw && raw.id) || '').trim();
    var stId = String((raw && raw.stageId) || '').trim();
    var stNo = String((raw && raw.stageNo) || '').trim();
    if (!stId) {
      var mId = idStr.match(/(?:^|:)(j\d+)(?:-|$)/i);
      if (mId) stId = mId[1].toLowerCase();
    }
    if (!stNo && stId) {
      var mNum = stId.match(/(\d+)/);
      if (mNum) stNo = String(parseInt(mNum[1], 10)).padStart(2, '0');
    }
    if (!stNo) {
      var bStr = String((raw && (raw.badge || raw.source)) || '');
      var mBadge = bStr.match(/第\s*0*(\d+)\s*关/);
      if (mBadge) stNo = String(parseInt(mBadge[1], 10)).padStart(2, '0');
    }
    if (stNo && /^\d+$/.test(stNo)) {
      stNo = String(parseInt(stNo, 10)).padStart(2, '0');
    }
    if (!stId && stNo && /^\d+$/.test(stNo)) {
      stId = 'j' + parseInt(stNo, 10);
    }
    return { stageId: stId, stageNo: stNo };
  }

  function resolveStageSpec(stageInput) {
    if (stageInput == null) return null;
    var rawId = '';
    var rawNo = '';
    var rawTitle = '';

    if (typeof stageInput === 'object') {
      rawId = String(stageInput.stageId || stageInput.id || '').trim();
      rawNo = String(stageInput.stageNo || stageInput.no || '').trim();
      rawTitle = String(stageInput.title || '').trim();
    } else {
      rawId = String(stageInput).trim();
    }
    if (!rawId && !rawNo) return null;

    var num = null;
    var numMatch = (rawId || rawNo).match(/(?:^|[:\-_jJsS])0*(\d+)$/);
    if (numMatch) {
      num = parseInt(numMatch[1], 10);
    } else if (/^\d+$/.test(rawNo)) {
      num = parseInt(rawNo, 10);
    } else if (/第\s*0*(\d+)\s*关/.test(rawId)) {
      num = parseInt(rawId.match(/第\s*0*(\d+)\s*关/)[1], 10);
    }

    var stageId = num != null && Number.isFinite(num) && num > 0 ? ('j' + num) : rawId.toLowerCase();
    var stageNo = num != null && Number.isFinite(num) && num > 0 ? String(num).padStart(2, '0') : rawNo;

    var journey = (root.SQX_DATA && Array.isArray(root.SQX_DATA.JOURNEY)) ? root.SQX_DATA.JOURNEY : [];
    for (var i = 0; i < journey.length; i++) {
      var st = journey[i];
      if (!st) continue;
      var jId = String(st.id || ('j' + (i + 1))).toLowerCase();
      var jNo = String(st.no || String(i + 1).padStart(2, '0')).padStart(2, '0');
      if (jId === stageId || (stageNo && jNo === stageNo) || jId === rawId.toLowerCase()) {
        stageId = jId;
        stageNo = jNo;
        if (!rawTitle && st.title) rawTitle = cleanPlainText(st.title);
        break;
      }
    }

    return {
      id: stageId,
      no: stageNo || '01',
      title: rawTitle,
    };
  }

  function normalizeQuestion(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    var rawStem = raw.q != null ? raw.q : (raw.question != null ? raw.question : (raw.stem != null ? raw.stem : ''));
    var rawOpts = Array.isArray(raw.opts)
      ? raw.opts
      : (Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.choices) ? raw.choices : null));
    if (!rawStem || !rawOpts || rawOpts.length < 2) return null;
    var opts = rawOpts.slice(0, 4).map(function (o) {
      if (o && typeof o === 'object') return String(o.text != null ? o.text : (o.label != null ? o.label : ''));
      return String(o == null ? '' : o);
    });
    var rawAns = raw.a != null ? raw.a : (raw.correctIdx != null ? raw.correctIdx : (raw.answerIdx != null ? raw.answerIdx : raw.answer));
    var aIdx = Number.isInteger(Number(rawAns)) ? Number(rawAns) : 0;
    if (aIdx < 0 || aIdx >= opts.length) aIdx = 0;

    var topicKey = inferTopicKey(raw);
    var topicLabel = String(raw.topicLabel || TOPIC_LABELS[topicKey] || '原理微课').trim();
    var sourceStr = String(raw.source || '').trim();
    var badgeStr = String(raw.badge || sourceStr || topicLabel || '大模型精选').trim();
    var companyHex = String(raw.companyHex || '').trim() || TOPIC_HEX[topicKey] || '#0071e3';
    var displaySource = (sourceStr && sourceStr !== 'journey' && sourceStr !== 'scenario' && sourceStr !== 'dilemma' && sourceStr !== 'dilemmas' && sourceStr !== 'deep')
      ? sourceStr
      : badgeStr;
    var stMeta = extractJourneyStageMeta(raw, topicKey);
    var stemStr = String(rawStem);

    return {
      id: String(raw.id || ('q-' + idx)),
      topic: topicKey,
      topicLabel: topicLabel,
      source: displaySource,
      badge: badgeStr,
      stageId: stMeta.stageId,
      stageNo: stMeta.stageNo,
      title: String(raw.title || '').trim() || deriveShortTitle(stemStr, badgeStr),
      q: stemStr,
      qPlain: cleanPlainText(stemStr),
      opts: opts,
      a: aIdx,
      why: String(raw.why || raw.explanation || ''),
      formula: raw.formula ? String(raw.formula).trim() : '',
      tag: String(raw.tag || '').trim(),
      difficulty: String(raw.difficulty || '').trim(),
      companyHex: companyHex,
      linkedModelKey: raw.linkedModelKey ? String(raw.linkedModelKey).trim() : '',
      linkedOperatorSlug: raw.linkedOperatorSlug ? String(raw.linkedOperatorSlug).trim() : '',
    };
  }

  function hasNativeTopicSupport() {
    var api = root.SQX_NATIVE_DATA;
    if (!api || typeof api.getQuizQuestions !== 'function') return false;
    if (typeof api.getQuizCounts === 'function') return true;
    try {
      var probe = api.getQuizQuestions('all');
      if (Array.isArray(probe) && probe.length > 0 && probe[0] && typeof probe[0].topic === 'string') {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function getWrongQuestionsSafe() {
    var prog = getQuizProgressSafe();
    var wrongIds = Array.isArray(prog.wrongIds) ? prog.wrongIds : [];
    var wrongOrder = Object.create(null);
    var hasAny = false;
    for (var w = 0; w < wrongIds.length; w++) {
      var wid = String(wrongIds[w] || '').trim();
      if (wid) {
        wrongOrder[wid] = wrongIds.length - w; // 最近答错优先
        hasAny = true;
      }
    }
    if (!hasAny) return [];

    var all = getQuizQuestionsSafe('all');
    var list = [];
    for (var i = 0; i < all.length; i++) {
      if (wrongOrder[all[i].id]) {
        list.push(all[i]);
      }
    }
    list.sort(function (a, b) {
      return (wrongOrder[a.id] || 0) - (wrongOrder[b.id] || 0);
    });
    return list;
  }

  function getQuizQuestionsSafe(topic) {
    var key = String(topic || 'all').toLowerCase();
    if (key === 'wrong') {
      return getWrongQuestionsSafe();
    }
    if (key !== 'all' && !TOPIC_LABELS[key]) key = 'all';
    var rawList = null;

    try {
      var api = root.SQX_NATIVE_DATA;
      if (api && typeof api.getQuizQuestions === 'function') {
        if (hasNativeTopicSupport()) {
          var res = api.getQuizQuestions(key);
          if (Array.isArray(res)) {
            rawList = res;
          }
        } else {
          var allRes = api.getQuizQuestions('all');
          if (Array.isArray(allRes) && allRes.length > 0) {
            rawList = key === 'all'
              ? allRes
              : allRes.filter(function (item) { return inferTopicKey(item) === key; });
          }
        }
      }
    } catch (_) {}

    if (!rawList) {
      var bank = buildFallbackQuizBank();
      rawList = key === 'all'
        ? bank
        : bank.filter(function (item) { return item.topic === key; });
    }

    var normalized = [];
    for (var i = 0; i < rawList.length; i++) {
      var q = normalizeQuestion(rawList[i], i);
      if (q) normalized.push(q);
    }
    return normalized;
  }

  function getQuizCountsSafe() {
    var out = { all: 0, journey: 0, dilemmas: 0, scenarios: 0, deep: 0, wrong: 0 };
    var all = getQuizQuestionsSafe('all');
    out.all = all.length;
    for (var j = 0; j < all.length; j++) {
      var tk = all[j].topic;
      if (Object.prototype.hasOwnProperty.call(out, tk)) {
        out[tk] += 1;
      }
    }
    out.wrong = getWrongQuestionsSafe().length;
    return out;
  }

  function getQuizProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getQuizProgress === 'function') {
        var p = root.SQX_NATIVE_DATA.getQuizProgress();
        if (p && typeof p === 'object') {
          return {
            answered: p.answered || Object.create(null),
            wrongIds: Array.isArray(p.wrongIds) ? p.wrongIds.map(String) : [],
            masteredQuizIds: Array.isArray(p.masteredQuizIds) ? p.masteredQuizIds.map(String) : [],
            todayQuizCount: Number.isFinite(Number(p.todayQuizCount)) ? Math.max(0, Math.floor(Number(p.todayQuizCount))) : 0,
            totalCorrect: Number.isFinite(Number(p.totalCorrect)) ? Math.max(0, Math.floor(Number(p.totalCorrect))) : 0,
            totalAnswered: Number.isFinite(Number(p.totalAnswered)) ? Math.max(0, Math.floor(Number(p.totalAnswered))) : 0,
          };
        }
      }
    } catch (_) {}
    return loadFallbackProgress();
  }

  function recordQuizAnswerSafe(qid, chosenIdx, isCorrect) {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.recordQuizAnswer === 'function') {
        var fn = root.SQX_NATIVE_DATA.recordQuizAnswer;
        if (fn.length === 2) {
          fn(qid, Boolean(isCorrect));
        } else {
          fn(qid, chosenIdx, Boolean(isCorrect));
        }
        return getQuizProgressSafe();
      }
    } catch (_) {}

    var prog = loadFallbackProgress();
    var id = String(qid || '');
    if (!id) return prog;
    var today = todayStr();
    if (prog._lastDate !== today) {
      prog.todayQuizCount = 0;
      prog._lastDate = today;
    }
    prog.answered[id] = { chosen: chosenIdx, correct: Boolean(isCorrect), isCorrect: Boolean(isCorrect), ts: Date.now() };
    prog.wrongIds = prog.wrongIds.filter(function (x) { return x !== id; });
    prog.masteredQuizIds = prog.masteredQuizIds.filter(function (x) { return x !== id; });
    if (isCorrect) {
      prog.masteredQuizIds.push(id);
    } else {
      prog.wrongIds.push(id);
    }
    prog.todayQuizCount += 1;
    prog.totalAnswered += 1;
    if (isCorrect) prog.totalCorrect += 1;
    saveFallbackProgress(prog);
    return prog;
  }

  function hasAnsweredId(progress, qid) {
    if (!progress || !qid) return false;
    var id = String(qid);
    var ans = progress.answered;
    if (ans) {
      if (Array.isArray(ans)) {
        if (ans.indexOf(id) !== -1) return true;
      } else if (typeof ans.has === 'function') {
        if (ans.has(id)) return true;
      } else if (typeof ans === 'object' && Object.prototype.hasOwnProperty.call(ans, id)) {
        return true;
      }
    }
    if (Array.isArray(progress.masteredQuizIds) && progress.masteredQuizIds.indexOf(id) !== -1) return true;
    if (Array.isArray(progress.wrongIds) && progress.wrongIds.indexOf(id) !== -1) return true;
    return false;
  }

  function getQuestionStatus(progress, qid) {
    if (!progress || !qid) return 'unseen';
    var id = String(qid);
    if (Array.isArray(progress.wrongIds) && progress.wrongIds.indexOf(id) !== -1) return 'wrong';
    if (Array.isArray(progress.masteredQuizIds) && progress.masteredQuizIds.indexOf(id) !== -1) return 'right';
    var ans = progress.answered;
    if (ans && typeof ans === 'object' && !Array.isArray(ans) && Object.prototype.hasOwnProperty.call(ans, id)) {
      var rec = ans[id];
      if (rec && typeof rec === 'object') {
        return (rec.correct === false || rec.isCorrect === false) ? 'wrong' : 'right';
      }
      return 'right';
    }
    return 'unseen';
  }

  /* 在「全部」未作答池内按 4 主题轻度交错，令首组 5 题节奏均衡丰富 */
  function interleaveByTopic(list) {
    var order = ['journey', 'dilemmas', 'scenarios', 'deep'];
    var buckets = Object.create(null);
    var extra = [];
    for (var i = 0; i < order.length; i++) buckets[order[i]] = [];
    for (var j = 0; j < list.length; j++) {
      var item = list[j];
      if (buckets[item.topic]) buckets[item.topic].push(item);
      else extra.push(item);
    }
    var out = [];
    var hasMore = true;
    var idx = 0;
    while (hasMore) {
      hasMore = false;
      for (var k = 0; k < order.length; k++) {
        var b = buckets[order[k]];
        if (idx < b.length) {
          out.push(b[idx]);
          hasMore = true;
        }
      }
      if (idx < extra.length) {
        out.push(extra[idx]);
        hasMore = true;
      }
      idx++;
    }
    return out;
  }

  /* ==================== 主挂载入口 ==================== */

  function mount(hostEl, opts) {
    if (!hostEl) return null;
    var options = opts || {};

    if (typeof hostEl._sqxDeckDestroy === 'function') {
      try { hostEl._sqxDeckDestroy(); } catch (_) {}
    }

    var initialCounts = getQuizCountsSafe();

    var state = {
      topic: 'all',
      activeStage: null, // { id: 'j3', no: '03', title: '...' } | null
      counts: initialCounts,
      topicList: [],
      batch: [],
      stepIdx: 0,
      chosenIdx: -1,
      revealed: false,
      results: [], // 'right' | 'wrong' per step in current batch
      recentIds: [],
      cycleOffset: Object.create(null),
      localDeskSaved: new Set(),
      drawerOpen: false,
      drawerFilter: 'all', // 'all' | 'unseen' | 'wrong'
      drawerQuery: '',
      destroyed: false,
    };

    var searchDebounceTimer = null;

    hostEl.innerHTML =
      '<div class="sqx-m2-qz" data-topic="all">' +
        '<div class="sqx-m2-qz-topics-wrap">' +
          '<div class="sqx-m2-qz-topics" role="tablist" aria-label="题库分类">' +
            TOPICS.map(function (t) {
              var isOn = t.key === state.topic;
              var cnt = initialCounts[t.key] || 0;
              var isWrong = t.key === 'wrong';
              var pillCls = 'sqx-m2-qz-pill' + (isOn ? ' is-active' : '') + (isWrong ? ' is-wrong-pill' : '') + (isWrong && cnt > 0 ? ' has-wrong' : '');
              return (
                '<button type="button" class="' + pillCls + '" ' +
                  'role="tab" aria-selected="' + (isOn ? 'true' : 'false') + '" data-topic-key="' + t.key + '">' +
                  (isWrong ? '<i class="sqx-m2-qz-pill-dot" aria-hidden="true"></i>' : '') +
                  '<span class="sqx-m2-qz-pill-lbl">' + esc(t.label) + '</span>' +
                  '<span class="sqx-m2-qz-pill-cnt font-num" data-topic-cnt="' + t.key + '">' + cnt + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="sqx-m2-qz-body">' +
          '<div class="sqx-m2-qz-stage-bar" data-stage-bar hidden></div>' +
          '<div class="sqx-m2-qz-prog" aria-live="polite">' +
            '<div class="sqx-m2-qz-prog-l">' +
              '<div class="sqx-m2-qz-segs" data-segs aria-hidden="true"></div>' +
              '<span class="sqx-m2-qz-step font-num" data-step-counter>1 / 5</span>' +
            '</div>' +
            '<div class="sqx-m2-qz-prog-r">' +
              '<span class="sqx-m2-qz-today font-num" data-today-stat>已刷 0/' + (initialCounts.all || 0) + '</span>' +
              '<button type="button" class="sqx-m2-qz-cat-btn" data-qz-action="open-catalog" aria-haspopup="dialog" aria-expanded="false">' +
                CATALOG_SVG +
                '<span>目录</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-m2-qz-stage" data-stage></div>' +
        '</div>' +

        /* Apple 风格底部弹出题库目录抽屉（Calm Surface, Deep Library） */
        '<div class="sqx-m2-qz-drawer" data-qz-drawer aria-hidden="true">' +
          '<div class="sqx-m2-qz-backdrop" data-qz-action="close-catalog"></div>' +
          '<section class="sqx-m2-qz-sheet" role="dialog" aria-modal="true" aria-label="题库目录">' +
            '<div class="sqx-m2-qz-grabber" aria-hidden="true"></div>' +
            '<header class="sqx-m2-qz-sheet-head">' +
              '<div class="sqx-m2-qz-sheet-title-wrap">' +
                '<h3 class="sqx-m2-qz-sheet-title">题库目录</h3>' +
                '<span class="sqx-m2-qz-sheet-sub font-num" data-qz-drawer-sub></span>' +
              '</div>' +
              '<button type="button" class="sqx-m2-qz-sheet-done" data-qz-action="close-catalog">完成</button>' +
            '</header>' +
            '<div class="sqx-m2-qz-sheet-ctrl">' +
              '<div class="sqx-m2-qz-search-wrap">' +
                SEARCH_SVG +
                '<input type="search" class="sqx-m2-qz-search" data-qz-search placeholder="搜索题目、模型、架构或厂牌…" autocomplete="off" spellcheck="false" />' +
                '<button type="button" class="sqx-m2-qz-search-clear" data-qz-action="clear-search" aria-label="清空搜索" hidden>' +
                  CROSS_SVG +
                '</button>' +
              '</div>' +
              '<div class="sqx-m2-qz-filters" role="tablist" aria-label="作答状态筛选" data-qz-filters></div>' +
            '</div>' +
            '<div class="sqx-m2-qz-list" data-qz-list></div>' +
          '</section>' +
        '</div>' +
      '</div>';

    var rootEl = hostEl.querySelector('.sqx-m2-qz');
    var topicsStripEl = rootEl.querySelector('.sqx-m2-qz-topics');
    var bodyEl = rootEl.querySelector('.sqx-m2-qz-body');
    var stageBarEl = rootEl.querySelector('[data-stage-bar]');
    var topicBtns = Array.prototype.slice.call(rootEl.querySelectorAll('[data-topic-key]'));
    var segsEl = rootEl.querySelector('[data-segs]');
    var stepCounterEl = rootEl.querySelector('[data-step-counter]');
    var todayStatEl = rootEl.querySelector('[data-today-stat]');
    var catalogBtn = rootEl.querySelector('[data-qz-action="open-catalog"]');
    var stageEl = rootEl.querySelector('[data-stage]');
    var drawerEl = rootEl.querySelector('[data-qz-drawer]');
    var drawerSubEl = rootEl.querySelector('[data-qz-drawer-sub]');
    var searchInputEl = rootEl.querySelector('[data-qz-search]');
    var searchClearEl = rootEl.querySelector('[data-qz-action="clear-search"]');
    var filtersEl = rootEl.querySelector('[data-qz-filters]');
    var listEl = rootEl.querySelector('[data-qz-list]');

    /* ---- 电脑端深挖队列读写 ---- */

    function isDeskSaved(qid) {
      if (!qid) return false;
      try {
        if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.has === 'function') {
          return Boolean(root.SQX_DESK_QUEUE.has(qid));
        }
      } catch (_) {}
      return state.localDeskSaved.has(qid);
    }

    function toggleDeskSaved(q) {
      if (!q || !q.id) return false;
      var payload = {
        id: q.id,
        kind: 'quiz',
        title: deriveShortTitle(q.q, q.title || q.badge),
        meta: q.source || q.badge || q.topicLabel || '大模型精选',
        qid: q.id,
        questionId: q.id,
        modelKey: q.linkedModelKey || '',
      };
      try {
        if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.toggle === 'function') {
          root.SQX_DESK_QUEUE.toggle(payload);
        } else if (state.localDeskSaved.has(q.id)) {
          state.localDeskSaved.delete(q.id);
        } else {
          state.localDeskSaved.add(q.id);
        }
      } catch (_) {
        if (state.localDeskSaved.has(q.id)) state.localDeskSaved.delete(q.id);
        else state.localDeskSaved.add(q.id);
      }
      if (typeof options.onDeskQueueChange === 'function') {
        try { options.onDeskQueueChange(); } catch (_) {}
      }
      return isDeskSaved(q.id);
    }

    /* ---- 跨 Tab 优雅跳转 ---- */

    function openCardsSafe() {
      if (typeof options.onOpenCards === 'function') {
        try { options.onOpenCards(); return; } catch (_) {}
      }
      if (typeof options.onOpenPocket === 'function') {
        try { options.onOpenPocket(); return; } catch (_) {}
      }
      if (root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openTab === 'function') {
        try { root.SQX_MOBILE_APP.openTab('atlas'); return; } catch (_) {}
      }
      try {
        var btn = document.querySelector('[data-tab="atlas"], [data-tab="cards"]');
        if (btn && typeof btn.click === 'function') btn.click();
      } catch (_) {}
    }

    function openReviewSafe() {
      if (typeof options.onOpenReview === 'function') {
        try { options.onOpenReview('wrong'); return; } catch (_) {}
      }
      if (root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openTab === 'function') {
        try { root.SQX_MOBILE_APP.openTab('lab'); return; } catch (_) {}
      }
      try {
        var btn = document.querySelector('[data-tab="lab"], [data-tab="review"]');
        if (btn && typeof btn.click === 'function') btn.click();
      } catch (_) {}
    }

    /* ---- 5 题微局智能编排（未答优先，支持目录直达全库任意一题） ---- */

    function rememberBatchIds(batch) {
      for (var i = 0; i < batch.length; i++) {
        var id = batch[i].id;
        var pos = state.recentIds.indexOf(id);
        if (pos !== -1) state.recentIds.splice(pos, 1);
        state.recentIds.push(id);
      }
      if (state.recentIds.length > 40) {
        state.recentIds = state.recentIds.slice(state.recentIds.length - 40);
      }
    }

    function getStagePool(stageSpec) {
      if (!stageSpec) return [];
      var journeyList = getQuizQuestionsSafe('journey');
      var targetId = String(stageSpec.id || '').toLowerCase();
      var targetNo = String(stageSpec.no || '').padStart(2, '0');
      var filtered = [];
      for (var i = 0; i < journeyList.length; i++) {
        var q = journeyList[i];
        var qStId = String(q.stageId || '').toLowerCase();
        var qStNo = q.stageNo ? String(q.stageNo).padStart(2, '0') : '';
        if ((targetId && qStId === targetId) || (targetNo && qStNo === targetNo)) {
          filtered.push(q);
        }
      }
      return filtered;
    }

    function getActivePoolList(topicKey) {
      if (state.activeStage) {
        return getStagePool(state.activeStage);
      }
      return getQuizQuestionsSafe(topicKey);
    }

    function renderStageBanner() {
      if (!stageBarEl) return;
      if (!state.activeStage) {
        stageBarEl.hidden = true;
        stageBarEl.innerHTML = '';
        return;
      }
      var stNo = esc(state.activeStage.no || '01');
      var stTitle = state.activeStage.title ? esc(state.activeStage.title) : '';
      stageBarEl.hidden = false;
      stageBarEl.innerHTML =
        '<div class="sqx-m2-qz-stage-bar-inner">' +
          '<button type="button" class="sqx-m2-qz-stage-pill" data-action="clear-stage" aria-label="退出第 ' + stNo + ' 关并返回全部题库">' +
            '<i class="sqx-m2-qz-stage-dot" aria-hidden="true"></i>' +
            '<span class="sqx-m2-qz-stage-label font-num">第 ' + stNo + ' 关 · 返回全部</span>' +
            '<span class="sqx-m2-qz-stage-x" aria-hidden="true">' + CROSS_SVG + '</span>' +
          '</button>' +
          (stTitle ? '<span class="sqx-m2-qz-stage-name">' + stTitle + '</span>' : '') +
        '</div>';
    }

    function curateBatch(topicKey, forceQid) {
      var list = getActivePoolList(topicKey);
      var forcedItem = null;

      if (forceQid) {
        var targetId = String(forceQid);
        for (var fi = 0; fi < list.length; fi++) {
          if (list[fi].id === targetId) {
            forcedItem = list[fi];
            break;
          }
        }
        if (!forcedItem && (topicKey !== 'all' || state.activeStage)) {
          var allList = getQuizQuestionsSafe('all');
          for (var ai = 0; ai < allList.length; ai++) {
            if (allList[ai].id === targetId) {
              forcedItem = allList[ai];
              list = allList;
              state.activeStage = null;
              state.topic = 'all';
              syncTopicPills();
              renderStageBanner();
              break;
            }
          }
        }
      }

      state.topicList = list;
      if (!list.length) return [];

      var prog = getQuizProgressSafe();
      var wrongSet = new Set(prog.wrongIds || []);
      var recentSet = new Set(state.recentIds);
      var cycleKey = state.activeStage ? ('stage:' + state.activeStage.id) : state.topic;

      var unseenFresh = [];
      var unseenRecent = [];
      var wrongFresh = [];
      var wrongRecent = [];
      var masteredFresh = [];
      var masteredRecent = [];

      for (var i = 0; i < list.length; i++) {
        var q = list[i];
        if (forcedItem && q.id === forcedItem.id) continue;
        var answered = hasAnsweredId(prog, q.id);
        var isRecent = recentSet.has(q.id);
        if (!answered) {
          if (isRecent) unseenRecent.push(q);
          else unseenFresh.push(q);
        } else if (wrongSet.has(q.id)) {
          if (isRecent) wrongRecent.push(q);
          else wrongFresh.push(q);
        } else {
          if (isRecent) masteredRecent.push(q);
          else masteredFresh.push(q);
        }
      }

      if (state.topic === 'all' && !state.activeStage) {
        unseenFresh = interleaveByTopic(unseenFresh);
      }

      var rot = state.cycleOffset[cycleKey] || 0;
      if (state.topic === 'wrong') {
        if (wrongFresh.length > 1 && rot > 0) {
          var wShift = rot % wrongFresh.length;
          wrongFresh = wrongFresh.slice(wShift).concat(wrongFresh.slice(0, wShift));
        }
      } else if (masteredFresh.length > 1 && rot > 0) {
        var shift = rot % masteredFresh.length;
        masteredFresh = masteredFresh.slice(shift).concat(masteredFresh.slice(0, shift));
      }

      var ordered = state.topic === 'wrong'
        ? wrongFresh.concat(wrongRecent).concat(unseenFresh).concat(unseenRecent).concat(masteredFresh).concat(masteredRecent)
        : unseenFresh
            .concat(unseenRecent)
            .concat(wrongFresh)
            .concat(masteredFresh)
            .concat(wrongRecent)
            .concat(masteredRecent);

      var batch = [];
      var used = Object.create(null);
      if (forcedItem) {
        batch.push(forcedItem);
        used[forcedItem.id] = true;
      }
      for (var k = 0; k < ordered.length && batch.length < BATCH_SIZE; k++) {
        var cand = ordered[k];
        if (!used[cand.id]) {
          used[cand.id] = true;
          batch.push(cand);
        }
      }

      if (unseenFresh.length < BATCH_SIZE) {
        state.cycleOffset[cycleKey] = rot + BATCH_SIZE;
      }
      rememberBatchIds(batch);
      return batch;
    }

    /* ---- 局部视图同步 ---- */

    function syncTopicCounts() {
      state.counts = getQuizCountsSafe();
      for (var i = 0; i < TOPICS.length; i++) {
        var key = TOPICS[i].key;
        var cnt = state.counts[key] || 0;
        var cntEl = rootEl.querySelector('[data-topic-cnt="' + key + '"]');
        if (cntEl) cntEl.textContent = String(cnt);
        if (key === 'wrong') {
          var wBtn = rootEl.querySelector('[data-topic-key="wrong"]');
          if (wBtn) wBtn.classList.toggle('has-wrong', cnt > 0);
        }
      }
      if (typeof options.onCountSync === 'function') {
        try { options.onCountSync(state.counts.all || 0); } catch (_) {}
      }
    }

    function syncTopicPills() {
      rootEl.setAttribute('data-topic', state.topic);
      var activeBtn = null;
      for (var i = 0; i < topicBtns.length; i++) {
        var btn = topicBtns[i];
        var isOn = btn.getAttribute('data-topic-key') === state.topic;
        btn.classList.toggle('is-active', isOn);
        btn.setAttribute('aria-selected', isOn ? 'true' : 'false');
        if (isOn) activeBtn = btn;
      }
      if (activeBtn && topicsStripEl && typeof activeBtn.scrollIntoView === 'function') {
        try {
          activeBtn.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
        } catch (_) {}
      }
    }

    function countAnsweredInList(list, prog) {
      var count = 0;
      for (var i = 0; i < list.length; i++) {
        if (hasAnsweredId(prog, list[i].id)) count += 1;
      }
      return count;
    }

    function updateProgressRow() {
      var total = Math.max(1, state.batch.length || BATCH_SIZE);
      var isSummary = state.batch.length > 0 && state.stepIdx >= state.batch.length;
      var shown = isSummary ? total : Math.min(total, state.stepIdx + 1);

      if (stepCounterEl) {
        stepCounterEl.textContent = state.batch.length ? (shown + ' / ' + total) : '0 / 0';
      }

      if (segsEl) {
        var segHtml = '';
        var segCount = state.batch.length || BATCH_SIZE;
        for (var i = 0; i < segCount; i++) {
          var cls = 'sqx-m2-qz-seg';
          var res = state.results[i];
          if (res === 'right') {
            cls += ' is-right';
          } else if (res === 'wrong') {
            cls += ' is-wrong';
          } else if (!isSummary && i === state.stepIdx) {
            cls += ' is-current';
          }
          segHtml += '<i class="' + cls + '"></i>';
        }
        segsEl.innerHTML = segHtml;
      }

      if (todayStatEl) {
        var prog = getQuizProgressSafe();
        if (state.topic === 'wrong' && !state.activeStage) {
          var remainWrong = state.counts.wrong != null ? state.counts.wrong : getWrongQuestionsSafe().length;
          todayStatEl.textContent = '待攻克 ' + remainWrong + ' 题';
        } else {
          var expectedCount = !state.activeStage ? (state.counts[state.topic] || 0) : 0;
          if (!state.topicList || !state.topicList.length || (!state.activeStage && expectedCount > 0 && state.topicList.length !== expectedCount)) {
            state.topicList = getActivePoolList(state.topic);
          }
          var topicList = state.topicList;
          var topicTotal = topicList.length || expectedCount || 0;
          var answeredTopic = countAnsweredInList(topicList, prog);
          todayStatEl.textContent = '已刷 ' + answeredTopic + '/' + topicTotal;
        }
      }
    }

    function scrollBodyTop() {
      if (!bodyEl) return;
      try {
        bodyEl.scrollTop = 0;
      } catch (_) {}
    }

    /* ---- 题库目录抽屉（275 题全库快速浏览、状态筛选与搜索直达） ---- */

    function renderCatalogDrawer() {
      if (!drawerEl || !listEl || !filtersEl) return;

      var fullList = getActivePoolList(state.topic);
      state.topicList = fullList;
      var prog = getQuizProgressSafe();
      var currentQ = (state.stepIdx < state.batch.length) ? state.batch[state.stepIdx] : null;
      var currentId = currentQ ? currentQ.id : '';

      var unseenCount = 0;
      var wrongCount = 0;
      var statusById = Object.create(null);

      for (var i = 0; i < fullList.length; i++) {
        var st = getQuestionStatus(prog, fullList[i].id);
        statusById[fullList[i].id] = st;
        if (st === 'unseen') unseenCount += 1;
        else if (st === 'wrong') wrongCount += 1;
      }

      if (drawerSubEl) {
        var tLbl = state.activeStage
          ? ('第 ' + state.activeStage.no + ' 关' + (state.activeStage.title ? ' · ' + state.activeStage.title : ''))
          : (TOPIC_LABELS[state.topic] || '全部');
        drawerSubEl.textContent = tLbl + ' · ' + fullList.length + ' 题';
      }

      var filterDefs = [
        { key: 'all',    label: '全部', count: fullList.length },
        { key: 'unseen', label: '未做', count: unseenCount },
        { key: 'wrong',  label: '已错', count: wrongCount },
      ];

      filtersEl.innerHTML = filterDefs.map(function (f) {
        var on = state.drawerFilter === f.key;
        return (
          '<button type="button" class="sqx-m2-qz-fchip' + (on ? ' is-active' : '') + '" ' +
            'role="tab" aria-selected="' + (on ? 'true' : 'false') + '" ' +
            'data-qz-filter="' + f.key + '">' +
            '<span>' + esc(f.label) + '</span>' +
            '<span class="sqx-m2-qz-fchip-cnt font-num">' + f.count + '</span>' +
          '</button>'
        );
      }).join('');

      var qLower = String(state.drawerQuery || '').trim().toLowerCase();
      var tokens = qLower ? qLower.split(/\s+/).filter(Boolean) : [];
      if (searchClearEl) searchClearEl.hidden = qLower.length === 0;

      var matched = [];
      for (var j = 0; j < fullList.length; j++) {
        var item = fullList[j];
        var itemStatus = statusById[item.id] || 'unseen';
        if (state.drawerFilter === 'unseen' && itemStatus !== 'unseen') continue;
        if (state.drawerFilter === 'wrong' && itemStatus !== 'wrong') continue;

        if (tokens.length > 0) {
          var hay = (
            item.qPlain + ' ' +
            item.source + ' ' +
            item.badge + ' ' +
            item.tag + ' ' +
            item.topicLabel + ' ' +
            item.linkedModelKey + ' ' +
            item.linkedOperatorSlug
          ).toLowerCase();
          var hit = true;
          for (var t = 0; t < tokens.length; t++) {
            if (hay.indexOf(tokens[t]) === -1) {
              hit = false;
              break;
            }
          }
          if (!hit) continue;
        }

        matched.push({ item: item, idx: j + 1, status: itemStatus });
      }

      if (!matched.length) {
        listEl.innerHTML =
          '<div class="sqx-m2-qz-list-empty">' +
            (tokens.length > 0
              ? '未找到匹配「' + esc(state.drawerQuery.trim()) + '」的题目'
              : (state.drawerFilter === 'wrong'
                  ? '当前分类暂无错题，保持状态'
                  : '当前筛选下暂无题目')) +
          '</div>';
        return;
      }

      var html = '';
      for (var m = 0; m < matched.length; m++) {
        var row = matched[m];
        var qItem = row.item;
        var isCur = qItem.id === currentId;
        var statusCls = row.status === 'right' ? ' is-right' : (row.status === 'wrong' ? ' is-wrong' : '');
        var statusAria = row.status === 'right' ? '已答对' : (row.status === 'wrong' ? '曾答错' : '未作答');
        var lightHex = qItem.companyHex || TOPIC_HEX[qItem.topic] || '#0071e3';
        var darkHex = resolveDarkHex(lightHex);

        var metaParts = [];
        if (qItem.source) metaParts.push(qItem.source);
        else if (qItem.badge) metaParts.push(qItem.badge);
        if (state.topic === 'all' && qItem.topicLabel && metaParts[0] !== qItem.topicLabel) {
          metaParts.push(qItem.topicLabel);
        }
        metaParts.push(qItem.opts.length + ' 选 1');

        html +=
          '<button type="button" class="sqx-m2-qz-row' + (isCur ? ' is-current' : '') + '" ' +
            'data-qz-jump-id="' + esc(qItem.id) + '">' +
            '<span class="sqx-m2-qz-row-dot' + statusCls + '" title="' + statusAria + '" aria-label="' + statusAria + '"></span>' +
            '<span class="sqx-m2-qz-row-main">' +
              '<span class="sqx-m2-qz-row-q">' +
                '<span class="sqx-m2-qz-row-no font-num">' + row.idx + '.</span> ' +
                esc(qItem.qPlain) +
              '</span>' +
              '<span class="sqx-m2-qz-row-meta">' +
                '<i class="sqx-m2-qz-row-brand" style="--dot-light:' + esc(lightHex) + ';--dot-dark:' + esc(darkHex) + '" aria-hidden="true"></i>' +
                '<span class="sqx-m2-qz-row-meta-txt">' + esc(metaParts.join(' · ')) + '</span>' +
              '</span>' +
            '</span>' +
            (isCur ? '<span class="sqx-m2-qz-row-cur">当前</span>' : '<span class="sqx-m2-qz-row-chev" aria-hidden="true">›</span>') +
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

    /* ---- 原位核心解析区块构造 ---- */

    function buildExplanationMarkup(q, isRight) {
      var saved = isDeskSaved(q.id);
      var isLast = state.stepIdx >= state.batch.length - 1;
      var statusHtml = isRight
        ? '<span class="sqx-m2-qz-exp-note is-ok">回答正确</span>'
        : '<span class="sqx-m2-qz-exp-note is-miss">已记入「图鉴 · 错题本」</span>';

      var lightHex = q.companyHex || TOPIC_HEX[q.topic] || '#0071e3';
      var darkHex = resolveDarkHex(lightHex);
      var sourceParts = [];
      if (q.source) sourceParts.push(q.source);
      else if (q.badge) sourceParts.push(q.badge);
      if (q.tag && sourceParts.join(' ').indexOf(q.tag) === -1) {
        sourceParts.push(q.tag);
      }
      var sourceLine = sourceParts.join(' · ');

      return (
        '<div class="sqx-m2-qz-exp" aria-live="polite">' +
          '<div class="sqx-m2-qz-exp-head">' +
            '<span class="sqx-m2-qz-exp-label">核心解析</span>' +
            statusHtml +
          '</div>' +
          (q.why
            ? '<p class="sqx-m2-qz-why">' + formatRichText(q.why) + '</p>'
            : '') +
          (q.formula
            ? '<div class="sqx-m2-qz-formula font-num">' + formatMathHtml(q.formula) + '</div>'
            : '') +
          (sourceLine
            ? '<div class="sqx-m2-qz-source">' +
                '<i class="sqx-m2-qz-kicker-dot" style="--dot-light:' + esc(lightHex) + ';--dot-dark:' + esc(darkHex) + '" aria-hidden="true"></i>' +
                '<span class="sqx-m2-qz-source-txt">来源 · ' + esc(sourceLine) + '</span>' +
              '</div>'
            : '') +
          '<div class="sqx-m2-qz-foot">' +
            '<button type="button" class="sqx-m2-qz-desk-btn' + (saved ? ' is-saved' : '') + '" data-action="toggle-desk" aria-pressed="' + (saved ? 'true' : 'false') + '">' +
              (saved ? '✓ 已加入电脑端' : '留给电脑深挖') +
            '</button>' +
            '<button type="button" class="sqx-m2-qz-next-btn" data-action="next-q">' +
              (isLast ? '查看本组小结' : '下一题 →') +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function syncDeskButtonInPlace() {
      var q = state.batch[state.stepIdx];
      if (!q || !state.revealed || !stageEl) return;
      var btn = stageEl.querySelector('[data-action="toggle-desk"]');
      if (!btn) return;
      var saved = isDeskSaved(q.id);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.textContent = saved ? '✓ 已加入电脑端' : '留给电脑深挖';
    }

    /* ---- 主舞台渲染（题目卡 / Apple Fitness 5 题小结环卡 / 空态） ---- */

    function renderStage() {
      updateProgressRow();
      if (!stageEl) return;

      /* 空题库 / 错题本已清空安全态 */
      if (!state.batch.length) {
        if (state.topic === 'wrong' && !state.activeStage) {
          stageEl.innerHTML =
            '<article class="sqx-m2-qz-card is-summary">' +
              '<div class="sqx-m2-qz-sum-icon is-ok" aria-hidden="true">' + CHECK_SVG + '</div>' +
              '<h2 class="sqx-m2-qz-sum-title">错题本已清空</h2>' +
              '<p class="sqx-m2-qz-sum-sub">目前没有待攻克的错题，继续刷题积累大模型架构直觉。</p>' +
              '<div class="sqx-m2-qz-sum-actions">' +
                '<button type="button" class="sqx-m2-qz-sum-primary" data-action="switch-all">返回全部题库 →</button>' +
                '<button type="button" class="sqx-m2-qz-sum-secondary" data-action="open-cards">刷几张知识卡片</button>' +
              '</div>' +
            '</article>';
          return;
        }
        stageEl.innerHTML =
          '<article class="sqx-m2-qz-card is-summary">' +
            '<h2 class="sqx-m2-qz-sum-title">当前分类暂无题目</h2>' +
            '<p class="sqx-m2-qz-sum-sub">切换至「全部」继续练习全库 ' + (state.counts.all ? (state.counts.all + ' 道') : '') + '精选大模型选择题。</p>' +
            '<div class="sqx-m2-qz-sum-actions">' +
              '<button type="button" class="sqx-m2-qz-sum-primary" data-action="retry-load">返回全部题库 →</button>' +
            '</div>' +
          '</article>';
        return;
      }

      /* Apple Fitness 风格 5 题微局小结环卡 */
      if (state.stepIdx >= state.batch.length) {
        var total = state.batch.length;
        var rightCount = 0;
        var wrongCount = 0;
        var missedItems = [];
        for (var r = 0; r < total; r++) {
          if (state.results[r] === 'right') {
            rightCount++;
          } else {
            wrongCount++;
            if (state.batch[r]) missedItems.push(state.batch[r]);
          }
        }
        var pct = total > 0 ? Math.round((rightCount / total) * 100) : 0;
        var isPerfect = total > 0 && rightCount === total;
        var xpEarned = rightCount * 15 + wrongCount * 5 + (isPerfect && total >= 3 ? 15 : 0);
        var ringTone = pct >= 80 ? 'is-ok' : (pct >= 60 ? 'is-accent' : 'is-miss');
        var ringOffset = +(RING_CIRCUMFERENCE * (1 - pct / 100)).toFixed(2);
        var ringVisualOffset = pct === 0 ? +(RING_CIRCUMFERENCE - 0.01).toFixed(2) : ringOffset;

        var sumTitle = state.activeStage
          ? ('第 ' + state.activeStage.no + ' 关本组完成')
          : (state.topic === 'wrong'
              ? '错题专攻本组完成'
              : (isPerfect ? ('本组 ' + total + ' 题全对') : ('本组 ' + total + ' 题完成')));

        var missedHtml = '';
        if (missedItems.length > 0) {
          var missRows = missedItems.map(function (mq) {
            var mHex = mq.companyHex || TOPIC_HEX[mq.topic] || '#d97706';
            var mDark = resolveDarkHex(mHex);
            return (
              '<button type="button" class="sqx-m2-qz-miss-row" data-action="review-one-missed" data-miss-id="' + esc(mq.id) + '">' +
                '<i class="sqx-m2-qz-miss-dot" style="--dot-light:' + esc(mHex) + ';--dot-dark:' + esc(mDark) + '" aria-hidden="true"></i>' +
                '<span class="sqx-m2-qz-miss-body">' +
                  '<span class="sqx-m2-qz-miss-q">' + esc(mq.qPlain) + '</span>' +
                  '<span class="sqx-m2-qz-miss-src">' + esc(mq.badge || mq.source || mq.topicLabel) + '</span>' +
                '</span>' +
                '<span class="sqx-m2-qz-miss-chev" aria-hidden="true">›</span>' +
              '</button>'
            );
          }).join('');

          missedHtml =
            '<div class="sqx-m2-qz-miss-box" aria-label="本组错题清单">' +
              '<div class="sqx-m2-qz-miss-head">' +
                '<span class="sqx-m2-qz-miss-title font-num">本组错题 · ' + missedItems.length + ' 题</span>' +
                '<span class="sqx-m2-qz-miss-hint">已同步至错题本</span>' +
              '</div>' +
              '<div class="sqx-m2-qz-miss-list">' + missRows + '</div>' +
            '</div>' +
            '<button type="button" class="sqx-m2-qz-retry-miss-btn" data-action="retry-missed">' +
              '重刷本组错题（' + missedItems.length + ' 题）' +
            '</button>';
        } else {
          missedHtml = '<p class="sqx-m2-qz-sum-sub">本组全对，节奏保持得很好。</p>';
        }

        var remainWrongNow = state.topic === 'wrong' ? getWrongQuestionsSafe().length : 0;
        var primaryBtnHtml = (state.topic === 'wrong' && remainWrongNow === 0)
          ? '<button type="button" class="sqx-m2-qz-sum-primary" data-action="switch-all">错题已清零 · 返回全部 →</button>'
          : (state.topic === 'wrong'
              ? '<button type="button" class="sqx-m2-qz-sum-primary" data-action="next-batch">继续刷错题（剩余 ' + remainWrongNow + ' 题）→</button>'
              : '<button type="button" class="sqx-m2-qz-sum-primary" data-action="next-batch">再来一组 ' + BATCH_SIZE + ' 题 →</button>');

        stageEl.innerHTML =
          '<article class="sqx-m2-qz-card is-summary">' +
            '<div class="sqx-m2-qz-ring-wrap ' + ringTone + '" role="img" aria-label="本组正确率 ' + pct + '%，答对 ' + rightCount + ' / ' + total + ' 题">' +
              '<svg class="sqx-m2-qz-ring-svg" viewBox="0 0 120 120" width="118" height="118" aria-hidden="true">' +
                '<circle class="sqx-m2-qz-ring-track" cx="60" cy="60" r="' + RING_RADIUS + '" fill="none" stroke-width="9"/>' +
                '<circle class="sqx-m2-qz-ring-arc" cx="60" cy="60" r="' + RING_RADIUS + '" fill="none" stroke-width="9" ' +
                  'stroke-dasharray="' + RING_CIRCUMFERENCE + '" ' +
                  'style="--ring-circ:' + RING_CIRCUMFERENCE + ';--ring-offset:' + ringVisualOffset + '" ' +
                  'stroke-linecap="round" transform="rotate(-90 60 60)"/>' +
              '</svg>' +
              '<div class="sqx-m2-qz-ring-center">' +
                '<strong class="sqx-m2-qz-ring-pct font-num">' + pct + '%</strong>' +
                '<span class="sqx-m2-qz-ring-frac font-num">' + rightCount + ' / ' + total + ' 正确</span>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-m2-qz-xp-badge font-num">' +
              SPARK_SVG +
              '<span>+' + xpEarned + ' XP</span>' +
              (isPerfect && total >= 3 ? '<span class="sqx-m2-qz-xp-bonus">· 全对加成</span>' : '') +
            '</div>' +
            '<h2 class="sqx-m2-qz-sum-title font-num">' + esc(sumTitle) + '</h2>' +
            '<p class="sqx-m2-qz-sum-score font-num"><strong>' + rightCount + ' / ' + total + ' 正确</strong> · ' + pct + '%</p>' +
            missedHtml +
            '<div class="sqx-m2-qz-sum-actions">' +
              primaryBtnHtml +
              (state.activeStage
                ? '<div class="sqx-m2-qz-sum-row">' +
                    '<button type="button" class="sqx-m2-qz-sum-secondary" data-action="clear-stage">返回全部题库</button>' +
                    '<button type="button" class="sqx-m2-qz-sum-secondary" data-action="open-cards">刷知识卡片</button>' +
                  '</div>'
                : '<button type="button" class="sqx-m2-qz-sum-secondary" data-action="open-cards">刷几张知识卡片</button>') +
            '</div>' +
          '</article>';
        return;
      }

      /* 当前单题卡（原生兼容 3 选 1 与 4 选 1） */
      var q = state.batch[state.stepIdx];
      var isRight = state.revealed && state.chosenIdx === q.a;
      var lightHex = q.companyHex || TOPIC_HEX[q.topic] || '#0071e3';
      var darkHex = resolveDarkHex(lightHex);

      var optsHtml = q.opts.map(function (optText, idx) {
        var cls = 'sqx-m2-qz-opt';
        var keyInner = esc(CHOICE_LETTERS[idx] || String(idx + 1));
        if (state.revealed) {
          if (idx === q.a) {
            cls += ' is-correct';
            keyInner = CHECK_SVG;
          } else if (idx === state.chosenIdx) {
            cls += ' is-wrong';
            keyInner = CROSS_SVG;
          } else {
            cls += ' is-dim';
          }
        }
        return (
          '<button type="button" class="' + cls + '" data-qz-opt="' + idx + '" data-opt-idx="' + idx + '"' + (state.revealed ? ' disabled' : '') + '>' +
            '<span class="sqx-m2-qz-key">' + keyInner + '</span>' +
            '<span class="sqx-m2-qz-opt-txt">' + formatRichText(optText) + '</span>' +
          '</button>'
        );
      }).join('');

      var kickerText = q.badge || q.source || q.topicLabel;
      var metaChip = formatDifficultyZh(q.difficulty) || (q.opts.length === 3 ? '3 选 1' : '');

      stageEl.innerHTML =
        '<article class="sqx-m2-qz-card" data-qid="' + esc(q.id) + '" data-opt-count="' + q.opts.length + '">' +
          '<div class="sqx-m2-qz-kicker-row">' +
            '<span class="sqx-m2-qz-kicker">' +
              '<i class="sqx-m2-qz-kicker-dot" style="--dot-light:' + esc(lightHex) + ';--dot-dark:' + esc(darkHex) + '" aria-hidden="true"></i>' +
              '<span class="sqx-m2-qz-kicker-txt">' + esc(kickerText) + '</span>' +
            '</span>' +
            (metaChip ? '<span class="sqx-m2-qz-kicker-tag">' + esc(metaChip) + '</span>' : '') +
          '</div>' +
          '<h2 class="sqx-m2-qz-stem">' + formatRichText(q.q) + '</h2>' +
          '<div class="sqx-m2-qz-opts" role="group" aria-label="选项">' +
            optsHtml +
          '</div>' +
          (state.revealed ? buildExplanationMarkup(q, isRight) : '') +
        '</article>';
    }

    /* 原位平滑判分与展开解析（带弹簧勾选/错选微反馈，不重播整张卡片入场动画） */
    function gradeInPlace(q, chosenIdx) {
      var isRight = chosenIdx === q.a;
      state.chosenIdx = chosenIdx;
      state.revealed = true;
      state.results[state.stepIdx] = isRight ? 'right' : 'wrong';

      recordQuizAnswerSafe(q.id, chosenIdx, isRight);
      syncTopicCounts();
      haptic(isRight ? 'commitOk' : 'commitReview', isRight ? 'pluck' : 'tick');

      if (typeof options.onProgressChange === 'function') {
        try { options.onProgressChange(); } catch (_) {}
      }

      updateProgressRow();

      var cardEl = stageEl && stageEl.querySelector('.sqx-m2-qz-card');
      if (!cardEl) {
        renderStage();
        return;
      }

      var optBtns = cardEl.querySelectorAll('[data-qz-opt]');
      for (var i = 0; i < optBtns.length; i++) {
        var btn = optBtns[i];
        var idx = Number(btn.getAttribute('data-qz-opt'));
        var keyEl = btn.querySelector('.sqx-m2-qz-key');
        btn.disabled = true;
        btn.classList.remove('is-correct', 'is-wrong', 'is-dim', 'is-pop-ok', 'is-pop-miss');
        if (idx === q.a) {
          btn.classList.add('is-correct', 'is-pop-ok');
          if (keyEl) keyEl.innerHTML = CHECK_SVG;
        } else if (idx === chosenIdx) {
          btn.classList.add('is-wrong', 'is-pop-miss');
          if (keyEl) keyEl.innerHTML = CROSS_SVG;
        } else {
          btn.classList.add('is-dim');
        }
      }

      var oldExp = cardEl.querySelector('.sqx-m2-qz-exp');
      if (oldExp) oldExp.remove();
      cardEl.insertAdjacentHTML('beforeend', buildExplanationMarkup(q, isRight));

      var footEl = cardEl.querySelector('.sqx-m2-qz-foot');
      if (footEl && typeof footEl.scrollIntoView === 'function') {
        requestAnimationFrame(function () {
          try {
            footEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          } catch (_) {}
        });
      }
    }

    function startCustomBatch(items) {
      var list = Array.isArray(items) ? items.filter(Boolean) : [];
      if (!list.length) {
        startFreshBatch(state.topic, null, { keepStage: Boolean(state.activeStage) });
        return;
      }
      syncTopicCounts();
      syncTopicPills();
      renderStageBanner();
      state.batch = list.slice(0, BATCH_SIZE);
      state.stepIdx = 0;
      state.chosenIdx = -1;
      state.revealed = false;
      state.results = [];
      scrollBodyTop();
      renderStage();
    }

    function startFreshBatch(topicKey, forceQid, batchOpts) {
      var bOpts = batchOpts || {};
      if (!bOpts.keepStage) {
        state.activeStage = null;
      }
      state.topic = topicKey || state.topic || 'all';
      syncTopicCounts();
      syncTopicPills();
      renderStageBanner();
      state.batch = curateBatch(state.topic, forceQid || null);
      state.stepIdx = 0;
      state.chosenIdx = -1;
      state.revealed = false;
      state.results = [];
      scrollBodyTop();
      renderStage();
    }

    /* ---- 统一点击与输入事件委托 ---- */

    function onRootClick(e) {
      var target = e.target;
      if (!target || !target.closest) return;

      /* 0. 目录抽屉操作 */
      var qzActEl = target.closest('[data-qz-action]');
      if (qzActEl) {
        var qzAct = qzActEl.getAttribute('data-qz-action');
        if (qzAct === 'open-catalog') {
          haptic('tick');
          openCatalogDrawer();
          return;
        }
        if (qzAct === 'close-catalog') {
          haptic('tick');
          closeCatalogDrawer();
          return;
        }
        if (qzAct === 'clear-search') {
          haptic('tick');
          state.drawerQuery = '';
          if (searchInputEl) {
            searchInputEl.value = '';
            searchInputEl.focus();
          }
          renderCatalogDrawer();
          return;
        }
      }

      var filterBtn = target.closest('[data-qz-filter]');
      if (filterBtn) {
        var nextFilter = filterBtn.getAttribute('data-qz-filter') || 'all';
        if (nextFilter !== state.drawerFilter) {
          haptic('tick');
          state.drawerFilter = nextFilter;
          renderCatalogDrawer();
          if (listEl) listEl.scrollTop = 0;
        }
        return;
      }

      var jumpRow = target.closest('[data-qz-jump-id]');
      if (jumpRow) {
        var jumpId = jumpRow.getAttribute('data-qz-jump-id');
        if (jumpId) {
          haptic('pluck', 'tick');
          closeCatalogDrawer();
          startFreshBatch(state.topic, jumpId, { keepStage: Boolean(state.activeStage) });
        }
        return;
      }

      /* 1. 顶部主题筛选胶囊 */
      var topicBtn = target.closest('[data-topic-key]');
      if (topicBtn) {
        var nextTopic = topicBtn.getAttribute('data-topic-key');
        if (!nextTopic || (nextTopic === state.topic && !state.activeStage)) return;
        haptic('tick');
        state.drawerFilter = 'all';
        state.drawerQuery = '';
        if (searchInputEl) searchInputEl.value = '';
        startFreshBatch(nextTopic, null, { keepStage: false });
        return;
      }

      /* 1b. 移除关卡微课聚焦徽章 -> 返回全部 */
      if (target.closest('[data-action="clear-stage"]')) {
        haptic('tick');
        state.drawerFilter = 'all';
        state.drawerQuery = '';
        if (searchInputEl) searchInputEl.value = '';
        startFreshBatch('all', null, { keepStage: false });
        return;
      }

      /* 1c. 返回全部题库 */
      if (target.closest('[data-action="switch-all"]')) {
        haptic('tick');
        state.drawerFilter = 'all';
        state.drawerQuery = '';
        if (searchInputEl) searchInputEl.value = '';
        startFreshBatch('all', null, { keepStage: false });
        return;
      }

      /* 2. 选项点击（即时判分，兼容 3 选 1 与 4 选 1） */
      var optBtn = target.closest('[data-qz-opt], [data-opt-idx]');
      if (optBtn && !state.revealed) {
        var q = state.batch[state.stepIdx];
        if (!q) return;
        var rawAttr = optBtn.getAttribute('data-qz-opt');
        if (rawAttr == null) rawAttr = optBtn.getAttribute('data-opt-idx');
        var idx = Number(rawAttr);
        if (!Number.isInteger(idx) || idx < 0 || idx >= q.opts.length) return;
        gradeInPlace(q, idx);
        return;
      }

      /* 3. 留给电脑深挖 */
      if (target.closest('[data-action="toggle-desk"]')) {
        var curQ = state.batch[state.stepIdx];
        if (!curQ) return;
        haptic('tick');
        toggleDeskSaved(curQ);
        syncDeskButtonInPlace();
        return;
      }

      /* 4. 下一题 / 查看本组小结 */
      if (target.closest('[data-action="next-q"]')) {
        var movingToSummary = state.stepIdx >= state.batch.length - 1;
        if (movingToSummary) {
          var okCnt = 0;
          for (var ri = 0; ri < state.results.length; ri++) {
            if (state.results[ri] === 'right') okCnt++;
          }
          haptic(okCnt >= Math.ceil(state.batch.length * 0.6) ? 'commitOk' : 'pluck', 'tick');
        } else {
          haptic('tick');
        }
        state.stepIdx += 1;
        state.chosenIdx = -1;
        state.revealed = false;
        scrollBodyTop();
        renderStage();
        return;
      }

      /* 5. 小结：再来一组 5 题 */
      if (target.closest('[data-action="next-batch"]')) {
        haptic('pluck', 'tick');
        startFreshBatch(state.topic, null, { keepStage: Boolean(state.activeStage) });
        return;
      }

      /* 5b. 小结：一键重刷本组错题 */
      if (target.closest('[data-action="retry-missed"]')) {
        var missedBatch = [];
        for (var mi = 0; mi < state.batch.length; mi++) {
          if (state.results[mi] === 'wrong' && state.batch[mi]) {
            missedBatch.push(state.batch[mi]);
          }
        }
        if (missedBatch.length > 0) {
          haptic('pluck', 'tick');
          startCustomBatch(missedBatch);
        }
        return;
      }

      /* 5c. 小结：单题点击复看错题 */
      var missRowBtn = target.closest('[data-action="review-one-missed"]');
      if (missRowBtn) {
        var missId = missRowBtn.getAttribute('data-miss-id');
        if (missId) {
          var targetMissed = null;
          for (var mri = 0; mri < state.batch.length; mri++) {
            if (state.batch[mri] && state.batch[mri].id === missId) {
              targetMissed = state.batch[mri];
              break;
            }
          }
          haptic('tick');
          if (targetMissed) {
            var orderedMissed = [targetMissed];
            for (var mrj = 0; mrj < state.batch.length; mrj++) {
              if (state.results[mrj] === 'wrong' && state.batch[mrj] && state.batch[mrj].id !== missId) {
                orderedMissed.push(state.batch[mrj]);
              }
            }
            startCustomBatch(orderedMissed);
          } else {
            openQuestion(missId);
          }
        }
        return;
      }

      /* 6. 小结：去复盘消灭错题 */
      if (target.closest('[data-action="open-review"]')) {
        haptic('tick');
        openReviewSafe();
        return;
      }

      /* 7. 小结：刷几张知识卡片 */
      if (target.closest('[data-action="open-cards"]')) {
        haptic('tick');
        openCardsSafe();
        return;
      }

      /* 8. 空态重试 */
      if (target.closest('[data-action="retry-load"]')) {
        haptic('tick');
        _fallbackBankCache = null;
        startFreshBatch('all', null, { keepStage: false });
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

    function onKeyDown(e) {
      if (e.key === 'Escape' && state.drawerOpen) {
        e.preventDefault();
        closeCatalogDrawer();
      }
    }

    function onDeskQueueSync() {
      if (!state.destroyed) syncDeskButtonInPlace();
    }

    function onProgressSync() {
      if (state.destroyed) return;
      syncTopicCounts();
      updateProgressRow();
      if (state.drawerOpen) renderCatalogDrawer();
    }

    rootEl.addEventListener('click', onRootClick);
    if (searchInputEl) searchInputEl.addEventListener('input', onSearchInput);
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('keydown', onKeyDown);
      root.addEventListener('sqx-desk-queue-change', onDeskQueueSync);
      root.addEventListener('sqx-desk-queue', onDeskQueueSync);
      root.addEventListener('sqx-native-progress', onProgressSync);
      root.addEventListener('sqx-quiz-progress', onProgressSync);
    }

    /* 首屏启动：精选 5 道优先未作答选择题 */
    startFreshBatch('all', null, { keepStage: false });

    /* ---- 公共实例方法 ---- */

    function refresh() {
      if (state.destroyed) return;
      syncTopicCounts();
      state.topicList = getActivePoolList(state.topic);
      if (!state.batch.length && state.topic !== 'wrong') {
        startFreshBatch(state.topic, null, { keepStage: Boolean(state.activeStage) });
        return;
      }
      updateProgressRow();
      syncDeskButtonInPlace();
      if (state.drawerOpen) renderCatalogDrawer();
    }

    function openQuestion(qid) {
      if (state.destroyed || !qid) return;
      closeCatalogDrawer();
      state.activeStage = null;
      startFreshBatch(state.topic === 'wrong' ? 'all' : state.topic, String(qid), { keepStage: false });
    }

    function openStage(stageId) {
      if (state.destroyed) return false;
      closeCatalogDrawer();
      var spec = resolveStageSpec(stageId);
      if (!spec) {
        startFreshBatch('journey', null, { keepStage: false });
        return false;
      }
      var stageItems = getStagePool(spec);
      if (!stageItems.length) {
        startFreshBatch('journey', null, { keepStage: false });
        return false;
      }
      if (!spec.title && stageItems[0]) {
        spec.title = stageItems[0].tag || stageItems[0].title || '';
      }
      state.activeStage = spec;
      state.drawerFilter = 'all';
      state.drawerQuery = '';
      if (searchInputEl) searchInputEl.value = '';
      startFreshBatch('journey', null, { keepStage: true });
      return true;
    }

    function resetSession() {
      if (state.destroyed) return;
      closeCatalogDrawer();
      state.recentIds = [];
      state.cycleOffset = Object.create(null);
      startFreshBatch(state.topic, null, { keepStage: Boolean(state.activeStage) });
    }

    function destroy() {
      if (state.destroyed) return;
      state.destroyed = true;
      if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
      rootEl.removeEventListener('click', onRootClick);
      if (searchInputEl) searchInputEl.removeEventListener('input', onSearchInput);
      if (typeof root.removeEventListener === 'function') {
        root.removeEventListener('keydown', onKeyDown);
        root.removeEventListener('sqx-desk-queue-change', onDeskQueueSync);
        root.removeEventListener('sqx-desk-queue', onDeskQueueSync);
        root.removeEventListener('sqx-native-progress', onProgressSync);
        root.removeEventListener('sqx-quiz-progress', onProgressSync);
      }
      hostEl.innerHTML = '';
      hostEl._sqxDeckDestroy = null;
    }

    hostEl._sqxDeckDestroy = destroy;

    return {
      destroy: destroy,
      refresh: refresh,
      openQuestion: openQuestion,
      openStage: openStage,
      focusCard: openQuestion,
      resetSession: resetSession,
      getTotalCount: function () { return state.counts.all || 0; },
    };
  }

  var api = { mount: mount };
  root.SQX_MOBILE_TODAY = api;
  root.SQX_MOBILE_DECK = api;
})(typeof window !== 'undefined' ? window : globalThis);
