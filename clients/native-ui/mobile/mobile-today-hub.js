/* ============================================================================
   三七弦 · 原生移动端 v2.0 · Tab 1「今日」仪表盘 (mobile/mobile-today-hub.js)
   暴露契约：window.SQX_MOBILE_TODAY_HUB = { mount(hostEl, opts) }
             -> { destroy(), refresh() }
   设计基准：Apple App Store Today × Apple Fitness × Brilliant
     1. Hero 活动圆环卡（SQX_VIZ.renderActivityRings(daily, 96) + 7 阶徽标 + 单一主 CTA）
     2. 「今日精选 · 碎片三连」横滑吸附卡（147 七厂抉择 / 154 前沿架构 / 44 大厂 30 秒面经）
     3. 「十关微课闯关」横滑方圆路径（01 什么是大模型 → 10 智能体、RAG 与模型评测）
     4. 底部双列捷径卡（322 微知识卡 / 154 模型 · 312 榜单 · 49 章故事）
   ============================================================================ */
(function (root) {
  'use strict';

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

  var FALLBACK_TIERS = [
    { level: 1, short: '一弦', title: '启蒙学徒', minScore: 0, labelInk: '#5F6673' },
    { level: 2, short: '二弦', title: '模型观察者', minScore: 120, labelInk: '#455D7A' },
    { level: 3, short: '三弦', title: '架构解构师', minScore: 320, labelInk: '#0369A1' },
    { level: 4, short: '四弦', title: '算子手撕者', minScore: 650, labelInk: '#0066CC' },
    { level: 5, short: '五弦', title: '系统调优师', minScore: 1100, labelInk: '#4F46E5' },
    { level: 6, short: '六弦', title: '推理架构师', minScore: 1750, labelInk: '#0066CC' },
    { level: 7, short: '七弦', title: '首席研判者', minScore: 2600, labelInk: '#0066CC' },
  ];

  var FALLBACK_STAGES = [
    { id: 'j1',  no: '01', title: '什么是大模型', total: 7 },
    { id: 'j2',  no: '02', title: 'Transformer 与注意力', total: 8 },
    { id: 'j3',  no: '03', title: '预训练与规模定律', total: 7 },
    { id: 'j4',  no: '04', title: '提示与上下文学习', total: 8 },
    { id: 'j5',  no: '05', title: '对齐：让模型听话', total: 7 },
    { id: 'j6',  no: '06', title: '多模态：不止文字', total: 8 },
    { id: 'j7',  no: '07', title: '推理模型：先想再答', total: 8 },
    { id: 'j8',  no: '08', title: '开放权重与 MoE', total: 7 },
    { id: 'j9',  no: '09', title: '推理部署与显存算账', total: 8 },
    { id: 'j10', no: '10', title: '智能体、RAG 与模型评测', total: 8 },
  ];

  /* ==================== 工具函数与零裸 TeX 清洗 ==================== */
  function esc(str) {
    return String(str == null ? '' : str)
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

  function isDarkTheme() {
    try {
      if (root.SQX_THEME && typeof root.SQX_THEME.getTheme === 'function') {
        return root.SQX_THEME.getTheme() === 'dark';
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        return document.documentElement.getAttribute('data-theme') === 'dark';
      }
    } catch (_) {}
    return false;
  }

  function resolveAccentHex(hex, fallback) {
    var base = String(hex || fallback || '#0071e3').trim();
    if (!isDarkTheme()) return base;
    return DARK_HEX_MAP[base.toLowerCase()] || base;
  }

  function haptic(method) {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS[method] === 'function') {
        root.SQX_HAPTICS[method]();
      }
    } catch (_) {}
  }

  function getTodayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function dayHash(seedStr, salt) {
    var str = String(seedStr || '') + '|' + String(salt || '');
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function getGreetingLabel() {
    var hr = new Date().getHours();
    if (hr < 6) return '夜深好';
    if (hr < 11) return '早安';
    if (hr < 14) return '午安';
    if (hr < 18) return '下午好';
    return '晚上好';
  }

  /* ==================== 数据安全读取层 ==================== */
  function getProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getProgress === 'function') {
        var p = root.SQX_NATIVE_DATA.getProgress() || {};
        return {
          masteredIds: Array.isArray(p.masteredIds) ? p.masteredIds : [],
          reviewIds: Array.isArray(p.reviewIds) ? p.reviewIds : [],
          streakDays: Number(p.streakDays) || 0,
          todayDone: Number(p.todayDone) || 0,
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
        var answeredObj = (qp.answered && typeof qp.answered === 'object' && !Array.isArray(qp.answered))
          ? qp.answered
          : {};
        var answeredIds = Array.isArray(qp.answeredIds) ? qp.answeredIds : Object.keys(answeredObj);
        return {
          wrongIds: wrongIds,
          correctIds: correctIds,
          answeredIds: answeredIds,
          answeredMap: answeredObj,
          todayQuizCount: Math.max(0, Number(qp.todayQuizCount) || 0),
          answeredCount: Math.max(0, answeredIds.length || Number(qp.totalAnswered) || (correctIds.length + wrongIds.length)),
          streakDays: Number(qp.streakDays) || 0,
        };
      }
    } catch (_) {}
    return {
      wrongIds: [],
      correctIds: [],
      answeredIds: [],
      answeredMap: {},
      todayQuizCount: 0,
      answeredCount: 0,
      streakDays: 0,
    };
  }

  function getDailyStatsSafe() {
    var raw = null;
    var nd = root.SQX_NATIVE_DATA;
    try {
      if (nd) {
        if (typeof nd.getDailyGoals === 'function') raw = nd.getDailyGoals();
        else if (typeof nd.getDailyActivity === 'function') raw = nd.getDailyActivity();
        else if (typeof nd.getDailyStats === 'function') raw = nd.getDailyStats();
      }
    } catch (_) {}

    var cp = getProgressSafe();
    var qp = getQuizProgressSafe();

    var quizDone = Number(raw && raw.quizDone);
    if (!Number.isFinite(quizDone)) quizDone = qp.todayQuizCount;

    var quizTarget = Number(raw && (raw.quizTarget != null ? raw.quizTarget : raw.quizGoal));
    if (!Number.isFinite(quizTarget) || quizTarget <= 0) quizTarget = 10;

    var cardDone = Number(raw && (raw.cardDone != null ? raw.cardDone : raw.cardsDone));
    if (!Number.isFinite(cardDone)) cardDone = Math.max(0, cp.todayDone);

    var cardTarget = Number(raw && (raw.cardTarget != null ? raw.cardTarget : raw.cardsGoal));
    if (!Number.isFinite(cardTarget) || cardTarget <= 0) cardTarget = 10;

    var studyMins = Number(raw && raw.studyMins);
    if (!Number.isFinite(studyMins)) {
      studyMins = Math.round(quizDone * 1.5 + cardDone * 1.0);
    }

    var studyTarget = Number(raw && (raw.studyTarget != null ? raw.studyTarget : raw.studyGoal));
    if (!Number.isFinite(studyTarget) || studyTarget <= 0) studyTarget = 20;

    var streakDays = Number(raw && raw.streakDays);
    if (!Number.isFinite(streakDays)) streakDays = Math.max(cp.streakDays, qp.streakDays, (quizDone + cardDone > 0) ? 1 : 0);

    var xp = Number(raw && raw.xp);
    if (!Number.isFinite(xp)) {
      xp = (qp.correctIds.length * 15) + (cp.masteredIds.length * 10) + (qp.wrongIds.length * 3);
    }

    return Object.assign({}, raw || {}, {
      quizDone: Math.max(0, Math.floor(quizDone)),
      quizTarget: Math.max(1, Math.floor(quizTarget)),
      cardDone: Math.max(0, Math.floor(cardDone)),
      cardTarget: Math.max(1, Math.floor(cardTarget)),
      studyMins: Math.max(0, Math.round(studyMins)),
      studyTarget: Math.max(1, Math.floor(studyTarget)),
      streakDays: Math.max(0, Math.floor(streakDays)),
      xp: Math.max(0, Math.floor(xp)),
    });
  }

  function resolveTierInfo(xp) {
    var score = Math.max(0, Number(xp) || 0);
    try {
      if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.levelFromScore === 'function' && typeof root.SQX_AVATAR_RING.getTier === 'function') {
        var lv = root.SQX_AVATAR_RING.levelFromScore(score);
        var t = root.SQX_AVATAR_RING.getTier(lv);
        if (t) return t;
      }
    } catch (_) {}
    var pick = FALLBACK_TIERS[0];
    for (var i = 0; i < FALLBACK_TIERS.length; i++) {
      if (score >= FALLBACK_TIERS[i].minScore) pick = FALLBACK_TIERS[i];
    }
    return pick;
  }

  function getShortTierLabel(tier) {
    if (!tier) return '一弦·启蒙';
    var title2 = String(tier.title || '').slice(0, 2);
    return (tier.short || '一弦') + '·' + (title2 || '启蒙');
  }

  /* ==================== SVG 活动圆环与微课进度环 ==================== */
  function renderFallbackActivityRings(daily, size) {
    var sz = Number(size) || 96;
    var qRatio = Math.max(0, Math.min(1, (daily.quizDone || 0) / (daily.quizTarget || 10)));
    var cRatio = Math.max(0, Math.min(1, (daily.cardDone || 0) / (daily.cardTarget || 10)));
    var sRatio = Math.max(0, Math.min(1, (daily.studyMins || 0) / (daily.studyTarget || 20)));

    var r1 = 40;
    var r2 = 30.5;
    var r3 = 21;
    var circ1 = 2 * Math.PI * r1;
    var circ2 = 2 * Math.PI * r2;
    var circ3 = 2 * Math.PI * r3;

    var d1 = circ1 * (1 - (qRatio > 0 ? Math.max(0.06, qRatio) : 0));
    var d2 = circ2 * (1 - (cRatio > 0 ? Math.max(0.06, cRatio) : 0));
    var d3 = circ3 * (1 - (sRatio > 0 ? Math.max(0.06, sRatio) : 0));

    var overallPct = Math.round(((qRatio + cRatio + sRatio) / 3) * 100);

    return (
      '<svg class="sqx-viz-svg" viewBox="0 0 96 96" width="' + sz + '" height="' + sz + '" role="img" aria-label="今日学习活动圆环">' +
        '<g transform="rotate(-90 48 48)">' +
          '<circle cx="48" cy="48" r="' + r1 + '" fill="none" stroke="var(--n-ring-quiz-track, rgba(0,113,227,0.14))" stroke-width="7.2"/>' +
          '<circle class="sqx-viz-ring-arc" cx="48" cy="48" r="' + r1 + '" fill="none" stroke="var(--n-ring-quiz, #0071e3)" stroke-width="7.2" stroke-linecap="round" stroke-dasharray="' + circ1.toFixed(2) + '" stroke-dashoffset="' + d1.toFixed(2) + '"/>' +
          '<circle cx="48" cy="48" r="' + r2 + '" fill="none" stroke="var(--n-ring-card-track, rgba(19,146,113,0.14))" stroke-width="7.2"/>' +
          '<circle class="sqx-viz-ring-arc" cx="48" cy="48" r="' + r2 + '" fill="none" stroke="var(--n-ring-card, #139271)" stroke-width="7.2" stroke-linecap="round" stroke-dasharray="' + circ2.toFixed(2) + '" stroke-dashoffset="' + d2.toFixed(2) + '"/>' +
          '<circle cx="48" cy="48" r="' + r3 + '" fill="none" stroke="var(--n-ring-study-track, rgba(212,136,26,0.16))" stroke-width="7.2"/>' +
          '<circle class="sqx-viz-ring-arc" cx="48" cy="48" r="' + r3 + '" fill="none" stroke="var(--n-ring-study, #d4881a)" stroke-width="7.2" stroke-linecap="round" stroke-dasharray="' + circ3.toFixed(2) + '" stroke-dashoffset="' + d3.toFixed(2) + '"/>' +
        '</g>' +
        '<text x="48" y="51.5" text-anchor="middle" class="sqx-viz-num" font-size="11.5" font-weight="700" fill="var(--n-ink-2)">' + overallPct + '%</text>' +
      '</svg>'
    );
  }

  function renderActivityRingsSafe(daily, size) {
    var sz = Number(size) || 96;
    try {
      if (root.SQX_VIZ && typeof root.SQX_VIZ.renderActivityRings === 'function') {
        var payload = Object.assign({}, daily, { size: sz });
        var html = root.SQX_VIZ.renderActivityRings(payload, sz);
        if (typeof html === 'string' && html.indexOf('<svg') !== -1) {
          return html;
        }
      }
    } catch (_) {}
    return renderFallbackActivityRings(daily, sz);
  }

  function renderMiniStageRing(done, total) {
    var safeTotal = Math.max(1, Number(total) || 1);
    var safeDone = Math.max(0, Math.min(safeTotal, Number(done) || 0));
    var ratio = safeDone / safeTotal;
    var r = 9;
    var circ = 2 * Math.PI * r;
    var offset = circ * (1 - ratio);
    var isComplete = safeDone >= safeTotal;
    var strokeColor = isComplete
      ? 'var(--n-green, #0c6e54)'
      : (safeDone > 0 ? 'var(--n-accent, #0071e3)' : 'var(--n-hairline-strong, rgba(29,29,31,0.15))');
    var trackColor = isDarkTheme() ? 'rgba(255,255,255,0.11)' : 'rgba(29,29,31,0.09)';

    return (
      '<svg class="sqx-m-hub-stage-ring" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="' + r + '" fill="none" stroke="' + trackColor + '" stroke-width="2.3"/>' +
        (ratio > 0
          ? '<circle cx="12" cy="12" r="' + r + '" fill="none" stroke="' + strokeColor + '" stroke-width="2.3" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" transform="rotate(-90 12 12)"/>'
          : '') +
        (isComplete
          ? '<path d="m8.6 12.2 2.2 2.2 4.6-4.7" fill="none" stroke="var(--n-green, #0c6e54)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>'
          : '') +
      '</svg>'
    );
  }

  /* ==================== 每日精选 · 碎片三连（确定性日期轮换） ==================== */
  function pickDailyDilemma(dayKey, qp) {
    var list = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getQuizQuestions === 'function') {
        var qs = root.SQX_NATIVE_DATA.getQuizQuestions('dilemmas');
        if (Array.isArray(qs) && qs.length > 0) list = qs;
      }
    } catch (_) {}

    if (list.length === 0 && root.SQX_DILEMMAS_PACK && Array.isArray(root.SQX_DILEMMAS_PACK.items)) {
      list = root.SQX_DILEMMAS_PACK.items.map(function (dl, idx) {
        return {
          id: 'dilemma:' + String(dl.id || ('dil-' + (idx + 1))),
          title: cleanPlainText(dl.title || dl.chapterTitle || '架构抉择'),
          q: cleanPlainText(dl.q || dl.situation || ''),
          badge: cleanPlainText((dl.company || '七厂') + (dl.year ? ' · ' + dl.year : '')),
          companyHex: dl.companyHex || '#3961DF',
        };
      });
    }

    if (list.length === 0) {
      return {
        id: '',
        eyebrow: '七厂真实抉择',
        tag: 'DeepSeek',
        title: 'MLA 低秩压缩与标准 GQA 的显存权衡',
        desc: '面对超长上下文高并发推理，团队如何把 KV 缓存压低一个数量级？',
        hex: '#3961DF',
        done: false,
      };
    }

    var idx = dayHash(dayKey, 'dilemma-v2') % list.length;
    var item = list[idx];
    var id = String(item.id || '');
    var answeredSet = qp && qp.answeredIds ? qp.answeredIds : [];
    var isDone = Boolean(id && answeredSet.indexOf(id) !== -1);
    var badgeBits = cleanPlainText(item.badge || item.tag || '七厂研发').split('·');
    var shortTag = badgeBits.slice(0, 2).join(' · ').trim() || '七厂研发';

    return {
      id: id,
      eyebrow: '七厂真实抉择',
      tag: shortTag,
      title: cleanPlainText(item.title || item.q || '架构研发抉择'),
      desc: cleanPlainText(item.q || item.why || '走进真实研发决策现场，在四个真实工程路径中做出判断。'),
      hex: item.companyHex || '#3961DF',
      done: isDone,
    };
  }

  function formatModelMetric(m) {
    if (!m) return '';
    var parts = [];
    var tot = cleanPlainText(m.total || '');
    var act = cleanPlainText(m.active || '');
    var kv = cleanPlainText(m.kv || '');
    var hasTot = tot && tot !== '未公开' && tot !== '资料待补充';
    var hasAct = act && act !== '未公开' && act !== '资料待补充';
    var hasKv = kv && kv !== '未公开' && kv !== '资料待补充';

    if (hasTot && hasAct && act !== tot) parts.push(tot + ' / ' + act);
    else if (hasTot) parts.push(tot);

    if (hasKv) parts.push(kv);
    else if (m.contextLabel && m.contextLabel !== '未公开') parts.push(cleanPlainText(m.contextLabel));
    else if (m.attention && m.attention !== '未公开') parts.push(cleanPlainText(m.attention));

    return parts.join(' · ');
  }

  function pickDailyModel(dayKey) {
    var models = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModels === 'function') {
        var list = root.SQX_NATIVE_DATA.getModels();
        if (Array.isArray(list)) models = list;
      }
    } catch (_) {}

    /* 优先选择含真实公开参数与单字 KV 的开源架构代表，保证卡片指标硬核清晰 */
    var rich = models.filter(function (m) {
      if (!m || !m.key) return false;
      var tot = String(m.total || '');
      var kv = String(m.kv || '');
      return tot && tot !== '未公开' && kv && kv !== '未公开';
    });
    var pool = rich.length >= 12 ? rich : models;

    if (pool.length === 0) {
      return {
        cardId: 'model:deepseek-v3',
        eyebrow: '前沿架构微卡',
        tag: 'DeepSeek',
        title: 'DeepSeek-V3',
        metric: '671B / 37B · 68.6 KiB',
        desc: 'MLA 低秩压缩 + 无辅助损失 MoE 路由，大幅压缩长上下文推理开销。',
        hex: '#3961DF',
      };
    }

    var idx = dayHash(dayKey, 'model-v2') % pool.length;
    var m = pool[idx];
    var metricStr = formatModelMetric(m) || cleanPlainText(m.decoderZh || m.decoder || '前沿架构');
    return {
      cardId: 'model:' + String(m.key),
      eyebrow: '前沿架构微卡',
      tag: cleanPlainText(m.company || '前沿实验室'),
      title: cleanPlainText(m.name || m.key),
      metric: metricStr,
      desc: cleanPlainText(m.summary || m.attention || (m.name + ' 架构剖析与 KV 显存账本。')),
      hex: m.companyHex || '#139271',
    };
  }

  function pickDailyInterview(dayKey, cp) {
    var list = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getStudyCards === 'function') {
        var ivs = root.SQX_NATIVE_DATA.getStudyCards('interview');
        if (Array.isArray(ivs) && ivs.length > 0) list = ivs;
      }
    } catch (_) {}

    if (list.length === 0 && root.SQX_INTERVIEWS_DATA && Array.isArray(root.SQX_INTERVIEWS_DATA.QUESTIONS)) {
      list = root.SQX_INTERVIEWS_DATA.QUESTIONS.map(function (iv, idx) {
        return {
          id: 'interview:' + String(iv.id || ('iv-' + (idx + 1))),
          title: cleanPlainText(iv.title || '高频大厂面经'),
          subtitle: Array.isArray(iv.companies) ? iv.companies.slice(0, 2).join(' / ') : '核心面试',
          metric: '高频 ' + (iv.freq || 4) + '/5',
          front: cleanPlainText(iv.blindPrompt || iv.coreAnswer || ''),
          companyHex: '#0E84A2',
        };
      });
    }

    if (list.length === 0) {
      return {
        cardId: '',
        eyebrow: '大厂 30 秒面经',
        tag: '核心面试',
        title: '为什么推理 Decode 阶段受显存带宽而非算力限制？',
        desc: '从算术强度 Arithmetic Intensity 与 KV Cache 搬运拆解批处理提速边界。',
        metric: '高频 5/5',
        hex: '#0E84A2',
        done: false,
      };
    }

    var idx = dayHash(dayKey, 'interview-v2') % list.length;
    var iv = list[idx];
    var cid = String(iv.id || '');
    var mastered = cp && cp.masteredIds ? cp.masteredIds : [];
    return {
      cardId: cid,
      eyebrow: '大厂 30 秒面经',
      tag: cleanPlainText(iv.subtitle || '核心面试'),
      title: cleanPlainText(iv.title || '大厂高频面经'),
      desc: cleanPlainText(iv.front || iv.back || '30 秒盲答要点与采分标准。'),
      metric: cleanPlainText(iv.metric || '高频面经'),
      hex: iv.companyHex || '#0E84A2',
      done: Boolean(cid && mastered.indexOf(cid) !== -1),
    };
  }

  /* ==================== 十关微课进度聚合 ==================== */
  function buildJourneyStages(qp) {
    var rawStages = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getJourneyStages === 'function') {
        var s = root.SQX_NATIVE_DATA.getJourneyStages();
        if (Array.isArray(s) && s.length > 0) rawStages = s;
      }
    } catch (_) {}

    if (rawStages.length === 0 && root.SQX_DATA && Array.isArray(root.SQX_DATA.JOURNEY)) {
      rawStages = root.SQX_DATA.JOURNEY;
    }

    var source = rawStages.length > 0 ? rawStages : FALLBACK_STAGES;
    var answeredSet = Object.create(null);
    if (qp && Array.isArray(qp.answeredIds)) {
      for (var i = 0; i < qp.answeredIds.length; i++) {
        answeredSet[qp.answeredIds[i]] = true;
      }
    }
    if (qp && Array.isArray(qp.correctIds)) {
      for (var c = 0; c < qp.correctIds.length; c++) {
        answeredSet[qp.correctIds[c]] = true;
      }
    }

    var totalQuestions = 0;
    var totalDone = 0;
    var stages = [];

    for (var sIdx = 0; sIdx < source.length; sIdx++) {
      var st = source[sIdx] || {};
      var id = String(st.id || ('j' + (sIdx + 1)));
      var no = String(st.no || String(sIdx + 1).padStart(2, '0'));
      var title = cleanPlainText(st.title || ('第 ' + no + ' 关'));
      var qCount = Number(st.quizCount) || (Array.isArray(st.quizIds) ? st.quizIds.length : (Array.isArray(st.quiz) ? st.quiz.length : (Number(st.total) || 7)));
      var done = 0;
      if (Array.isArray(st.quizIds) && st.quizIds.length > 0) {
        for (var qi = 0; qi < st.quizIds.length; qi++) {
          if (answeredSet[st.quizIds[qi]]) done += 1;
        }
        if (Number.isFinite(Number(st.masteredCount))) {
          done = Math.max(done, Math.floor(Number(st.masteredCount)));
        }
      } else {
        for (var qIdx = 1; qIdx <= qCount; qIdx++) {
          if (answeredSet['journey:' + id + '-' + qIdx]) done += 1;
        }
        if (Number.isFinite(Number(st.masteredCount))) {
          done = Math.max(done, Math.floor(Number(st.masteredCount)));
        }
      }
      done = Math.min(qCount, done);
      totalQuestions += qCount;
      totalDone += done;
      stages.push({
        id: id,
        no: no,
        title: title,
        done: done,
        total: qCount,
      });
    }

    return {
      stages: stages,
      totalQuestions: totalQuestions,
      totalDone: totalDone,
    };
  }

  function getLibraryCountsSafe() {
    var cards = 322;
    var models = 154;
    var benchmarks = 312;
    var stories = 49;
    try {
      var nd = root.SQX_NATIVE_DATA;
      if (nd) {
        if (typeof nd.getStudyCards === 'function') {
          var cs = nd.getStudyCards('all');
          if (Array.isArray(cs) && cs.length > 0) cards = cs.length;
        }
        if (typeof nd.getModels === 'function') {
          var ms = nd.getModels();
          if (Array.isArray(ms) && ms.length > 0) models = ms.length;
        }
        if (typeof nd.getBenchmarks === 'function') {
          var bs = nd.getBenchmarks(500);
          if (Array.isArray(bs) && bs.length > 0) benchmarks = bs.length;
        }
        if (typeof nd.getStories === 'function') {
          var st = nd.getStories();
          if (Array.isArray(st) && st.length > 0) stories = st.length;
        }
      }
      if (stories === 49 && root.SQX_DATA && Array.isArray(root.SQX_DATA.STORIES) && root.SQX_DATA.STORIES.length > 0) {
        stories = root.SQX_DATA.STORIES.length;
      }
    } catch (_) {}
    return { cards: cards, models: models, benchmarks: benchmarks, stories: stories };
  }

  /* ==================== 主挂载入口 ==================== */
  function mount(hostEl, opts) {
    if (!hostEl) return { destroy: function () {}, refresh: function () {} };
    if (typeof hostEl._sqxHubDestroy === 'function') {
      try { hostEl._sqxHubDestroy(); } catch (_) {}
    }

    var options = opts || {};
    var destroyed = false;
    var refreshRaf = null;

    var rootEl = document.createElement('div');
    rootEl.className = 'sqx-m-hub';
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    function render() {
      if (destroyed) return;
      var dayKey = getTodayKey();
      var daily = getDailyStatsSafe();
      var cp = getProgressSafe();
      var qp = getQuizProgressSafe();
      var tier = resolveTierInfo(daily.xp);
      var tierShort = getShortTierLabel(tier);
      var greeting = getGreetingLabel();
      var ringsSvg = renderActivityRingsSafe(daily, 96);

      var pickDilemma = pickDailyDilemma(dayKey, qp);
      var pickModel = pickDailyModel(dayKey);
      var pickInterview = pickDailyInterview(dayKey, cp);

      var journeyData = buildJourneyStages(qp);
      var counts = getLibraryCountsSafe();

      var dilemmaDot = resolveAccentHex(pickDilemma.hex, '#3961DF');
      var modelDot = resolveAccentHex(pickModel.hex, '#139271');
      var interviewDot = resolveAccentHex(pickInterview.hex, '#0E84A2');

      rootEl.innerHTML =
        /* 1. Hero Activity Ring Card */
        '<div class="sqx-m-hub-pad">' +
          '<section class="sqx-m-hub-hero" aria-label="今日学习目标与活动圆环">' +
            '<div class="sqx-m-hub-hero-top">' +
              '<div class="sqx-m-hub-rings">' + ringsSvg + '</div>' +
              '<div class="sqx-m-hub-hero-copy">' +
                '<div class="sqx-m-hub-greet-row">' +
                  '<h2 class="sqx-m-hub-greet">' + esc(greeting) + '</h2>' +
                  '<span class="sqx-m-hub-tier-pill" style="--sqx-hub-tier-ink:' + esc(resolveAccentHex(tier.labelInk, '#0071e3')) + '">' +
                    esc(tierShort) +
                  '</span>' +
                '</div>' +
                '<div class="sqx-m-hub-goal font-num">' +
                  '今日已刷 <strong>' + daily.quizDone + '</strong>/' + daily.quizTarget + ' 题 · 已记 <strong>' + daily.cardDone + '</strong>/' + daily.cardTarget + ' 卡' +
                '</div>' +
                '<div class="sqx-m-hub-legend font-num">' +
                  '<span class="sqx-m-hub-legend-item"><i class="sqx-m-hub-legend-dot is-quiz" aria-hidden="true"></i>刷题 ' + daily.quizDone + '/' + daily.quizTarget + '</span>' +
                  '<span class="sqx-m-hub-legend-item"><i class="sqx-m-hub-legend-dot is-card" aria-hidden="true"></i>识卡 ' + daily.cardDone + '/' + daily.cardTarget + '</span>' +
                  '<span class="sqx-m-hub-legend-item"><i class="sqx-m-hub-legend-dot is-study" aria-hidden="true"></i>深学 ' + daily.studyMins + '/' + daily.studyTarget + 'm</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="sqx-m-hub-cta" data-hub-action="start-quiz">' +
              '<span>开始今日 5 题微练</span>' +
              '<span class="sqx-m-hub-cta-arrow" aria-hidden="true">→</span>' +
            '</button>' +
          '</section>' +
        '</div>' +

        /* 2. 「今日精选 · 碎片三连」Horizontal Snap Card Strip */
        '<section class="sqx-m-hub-sec" aria-label="今日精选碎片三连">' +
          '<div class="sqx-m-hub-sec-head">' +
            '<h3 class="sqx-m-hub-sec-title">今日精选 · 碎片三连</h3>' +
            '<span class="sqx-m-hub-sec-meta font-num">每日轮换</span>' +
          '</div>' +
          '<div class="sqx-m-hub-snap" role="list">' +
            /* Card 1: 七厂真实抉择 */
            '<button type="button" class="sqx-m-hub-pick" role="listitem" data-hub-action="pick-dilemma" data-target-id="' + esc(pickDilemma.id) + '">' +
              '<div class="sqx-m-hub-pick-top">' +
                '<span class="sqx-m-hub-pick-eyebrow"><i class="sqx-m-hub-pick-dot" style="background:' + esc(dilemmaDot) + '" aria-hidden="true"></i>' + esc(pickDilemma.eyebrow) + '</span>' +
                '<span class="sqx-m-hub-pick-tag font-num">' + esc(pickDilemma.tag) + '</span>' +
              '</div>' +
              '<div class="sqx-m-hub-pick-body">' +
                '<h4 class="sqx-m-hub-pick-title">' + esc(pickDilemma.title) + '</h4>' +
                '<p class="sqx-m-hub-pick-desc">' + esc(pickDilemma.desc) + '</p>' +
              '</div>' +
              '<div class="sqx-m-hub-pick-foot">' +
                '<span class="sqx-m-hub-pick-status' + (pickDilemma.done ? ' is-done' : '') + '">' + (pickDilemma.done ? '今日已练 ✓' : '147 厂史两难') + '</span>' +
                '<span class="sqx-m-hub-pick-cta">直达刷题 →</span>' +
              '</div>' +
            '</button>' +

            /* Card 2: 前沿架构微卡 */
            '<button type="button" class="sqx-m-hub-pick" role="listitem" data-hub-action="pick-model" data-target-id="' + esc(pickModel.cardId) + '">' +
              '<div class="sqx-m-hub-pick-top">' +
                '<span class="sqx-m-hub-pick-eyebrow"><i class="sqx-m-hub-pick-dot" style="background:' + esc(modelDot) + '" aria-hidden="true"></i>' + esc(pickModel.eyebrow) + '</span>' +
                '<span class="sqx-m-hub-pick-tag">' + esc(pickModel.tag) + '</span>' +
              '</div>' +
              '<div class="sqx-m-hub-pick-body">' +
                '<h4 class="sqx-m-hub-pick-title">' + esc(pickModel.title) + '</h4>' +
                '<span class="sqx-m-hub-pick-metric font-mono">' + esc(pickModel.metric) + '</span>' +
                '<p class="sqx-m-hub-pick-desc">' + esc(pickModel.desc) + '</p>' +
              '</div>' +
              '<div class="sqx-m-hub-pick-foot">' +
                '<span class="sqx-m-hub-pick-status font-num">' + counts.models + ' 模型档案</span>' +
                '<span class="sqx-m-hub-pick-cta">翻开微卡 →</span>' +
              '</div>' +
            '</button>' +

            /* Card 3: 大厂 30 秒面经 */
            '<button type="button" class="sqx-m-hub-pick" role="listitem" data-hub-action="pick-interview" data-target-id="' + esc(pickInterview.cardId) + '">' +
              '<div class="sqx-m-hub-pick-top">' +
                '<span class="sqx-m-hub-pick-eyebrow"><i class="sqx-m-hub-pick-dot" style="background:' + esc(interviewDot) + '" aria-hidden="true"></i>' + esc(pickInterview.eyebrow) + '</span>' +
                '<span class="sqx-m-hub-pick-tag">' + esc(pickInterview.tag) + '</span>' +
              '</div>' +
              '<div class="sqx-m-hub-pick-body">' +
                '<h4 class="sqx-m-hub-pick-title">' + esc(pickInterview.title) + '</h4>' +
                '<p class="sqx-m-hub-pick-desc">' + esc(pickInterview.desc) + '</p>' +
              '</div>' +
              '<div class="sqx-m-hub-pick-foot">' +
                '<span class="sqx-m-hub-pick-status' + (pickInterview.done ? ' is-done' : '') + '">' + esc(pickInterview.done ? '已掌握 ✓' : pickInterview.metric) + '</span>' +
                '<span class="sqx-m-hub-pick-cta">30 秒速背 →</span>' +
              '</div>' +
            '</button>' +
          '</div>' +
        '</section>' +

        /* 3. 「十关微课闯关」Compact Clean Path */
        '<section class="sqx-m-hub-sec" aria-label="十关微课闯关">' +
          '<div class="sqx-m-hub-sec-head">' +
            '<h3 class="sqx-m-hub-sec-title">十关微课闯关</h3>' +
            '<span class="sqx-m-hub-sec-meta font-num">已练 ' + journeyData.totalDone + ' / ' + journeyData.totalQuestions + ' 题</span>' +
          '</div>' +
          '<div class="sqx-m-hub-stages" role="list">' +
            journeyData.stages.map(function (st) {
              var stateCls = st.done >= st.total && st.total > 0
                ? ' is-complete'
                : (st.done > 0 ? ' is-progress' : '');
              return (
                '<button type="button" class="sqx-m-hub-stage' + stateCls + '" role="listitem" data-hub-action="jump-stage" data-stage-id="' + esc(st.id) + '">' +
                  '<div class="sqx-m-hub-stage-top">' +
                    '<span class="sqx-m-hub-stage-no font-mono">' + esc(st.no) + '</span>' +
                    renderMiniStageRing(st.done, st.total) +
                  '</div>' +
                  '<div class="sqx-m-hub-stage-title">' + esc(st.title) + '</div>' +
                  '<div class="sqx-m-hub-stage-prog font-num">' + st.done + '/' + st.total + ' 题</div>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</section>' +

        /* 4. Quick Jump Row (2 sleek compact Apple tiles) */
        '<section class="sqx-m-hub-quick" aria-label="快捷入口">' +
          '<button type="button" class="sqx-m-hub-quick-tile" data-hub-action="jump-atlas">' +
            '<div class="sqx-m-hub-quick-head">' +
              '<span class="sqx-m-hub-quick-ico is-cards" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
                  '<rect x="4" y="6.8" width="12.8" height="13" rx="2.4"/>' +
                  '<path d="M7.6 6.8V5.4a1.8 1.8 0 0 1 1.8-1.8h8.6a1.8 1.8 0 0 1 1.8 1.8v8.8a1.8 1.8 0 0 1-1.8 1.8h-1"/>' +
                '</svg>' +
              '</span>' +
              '<svg class="sqx-m-hub-quick-chev" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>' +
            '</div>' +
            '<div class="sqx-m-hub-quick-copy">' +
              '<div class="sqx-m-hub-quick-title font-num">' + counts.cards + ' 张微知识卡</div>' +
              '<div class="sqx-m-hub-quick-sub">左滑待复习 / 右滑已记住</div>' +
            '</div>' +
          '</button>' +

          '<button type="button" class="sqx-m-hub-quick-tile" data-hub-action="jump-lab">' +
            '<div class="sqx-m-hub-quick-head">' +
              '<span class="sqx-m-hub-quick-ico is-atlas" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
                  '<rect x="4" y="4" width="6.8" height="6.8" rx="1.6"/>' +
                  '<rect x="13.2" y="4" width="6.8" height="6.8" rx="1.6"/>' +
                  '<rect x="4" y="13.2" width="6.8" height="6.8" rx="1.6"/>' +
                  '<rect x="13.2" y="13.2" width="6.8" height="6.8" rx="1.6"/>' +
                '</svg>' +
              '</span>' +
              '<svg class="sqx-m-hub-quick-chev" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>' +
            '</div>' +
            '<div class="sqx-m-hub-quick-copy">' +
              '<div class="sqx-m-hub-quick-title">大模型全库图鉴</div>' +
              '<div class="sqx-m-hub-quick-sub font-num">' + counts.models + ' 模型 · ' + counts.benchmarks + ' 榜单 · ' + counts.stories + ' 章故事</div>' +
            '</div>' +
          '</button>' +
        '</section>';
    }

    function scheduleRefresh() {
      if (destroyed || refreshRaf) return;
      refreshRaf = requestAnimationFrame(function () {
        refreshRaf = null;
        render();
      });
    }

    function onRootClick(e) {
      var btn = e.target.closest('[data-hub-action]');
      if (!btn || !rootEl.contains(btn)) return;
      var action = btn.getAttribute('data-hub-action');

      if (action === 'start-quiz') {
        haptic('pluck');
        if (typeof options.onJumpQuiz === 'function') options.onJumpQuiz();
        else if (root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openTab === 'function') root.SQX_MOBILE_APP.openTab('today');
        return;
      }

      if (action === 'pick-dilemma') {
        haptic('tick');
        var qid = btn.getAttribute('data-target-id') || '';
        if (typeof options.onJumpQuiz === 'function') options.onJumpQuiz(qid || undefined);
        else if (qid && root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openQuestion === 'function') root.SQX_MOBILE_APP.openQuestion(qid);
        return;
      }

      if (action === 'pick-model' || action === 'pick-interview') {
        haptic('tick');
        var cid = btn.getAttribute('data-target-id') || '';
        if (typeof options.onJumpCard === 'function') options.onJumpCard(cid || undefined);
        else if (cid && root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openCard === 'function') root.SQX_MOBILE_APP.openCard(cid);
        else if (typeof options.onJumpAtlas === 'function') options.onJumpAtlas();
        return;
      }

      if (action === 'jump-stage') {
        haptic('tick');
        var stageId = btn.getAttribute('data-stage-id') || '';
        if (typeof options.onJumpStage === 'function') {
          options.onJumpStage(stageId);
        } else if (root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openStage === 'function') {
          root.SQX_MOBILE_APP.openStage(stageId);
        } else if (typeof options.onJumpQuiz === 'function') {
          options.onJumpQuiz(stageId ? ('journey:' + stageId + '-1') : undefined);
        }
        return;
      }

      if (action === 'jump-atlas') {
        haptic('tick');
        if (typeof options.onJumpAtlas === 'function') options.onJumpAtlas();
        else if (typeof options.onJumpCard === 'function') options.onJumpCard();
        else if (root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openTab === 'function') root.SQX_MOBILE_APP.openTab('atlas');
        return;
      }

      if (action === 'jump-lab') {
        haptic('tick');
        if (typeof options.onJumpLab === 'function') options.onJumpLab('lookup');
        else if (root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openTab === 'function') root.SQX_MOBILE_APP.openTab('lab');
      }
    }

    rootEl.addEventListener('click', onRootClick);
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('sqx-native-progress', scheduleRefresh);
      root.addEventListener('sqx-quiz-progress', scheduleRefresh);
      root.addEventListener('sqx-native-theme', scheduleRefresh);
      root.addEventListener('sqx-native-role', scheduleRefresh);
      root.addEventListener('sqx-cloud-auth', scheduleRefresh);
    }

    render();

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (refreshRaf) {
        cancelAnimationFrame(refreshRaf);
        refreshRaf = null;
      }
      rootEl.removeEventListener('click', onRootClick);
      if (typeof root.removeEventListener === 'function') {
        root.removeEventListener('sqx-native-progress', scheduleRefresh);
        root.removeEventListener('sqx-quiz-progress', scheduleRefresh);
        root.removeEventListener('sqx-native-theme', scheduleRefresh);
        root.removeEventListener('sqx-native-role', scheduleRefresh);
        root.removeEventListener('sqx-cloud-auth', scheduleRefresh);
      }
      hostEl.innerHTML = '';
      hostEl._sqxHubDestroy = null;
    }

    hostEl._sqxHubDestroy = destroy;

    return {
      destroy: destroy,
      refresh: render,
    };
  }

  root.SQX_MOBILE_TODAY_HUB = {
    mount: mount,
  };
})(typeof window !== 'undefined' ? window : globalThis);
