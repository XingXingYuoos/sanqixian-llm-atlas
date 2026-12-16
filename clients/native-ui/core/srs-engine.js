/* ============================================================================
   三七弦 · 不背单词式艾宾浩斯 SRS 记忆引擎、五模态混刷、12 勋章与 5 维周计划生成器
   文件：native-ui/core/srs-engine.js
   契约：window.SQX_SRS
   说明：零外部依赖 Vanilla JS，离线优先持久化，与 SQX_NATIVE_DATA / SQX_COMMUNITY 实时联动，
         全部字段经无裸 TeX 清洗保证零原始花括号与宏泄露。
   ============================================================================ */
(function (global) {
  'use strict';

  var SRS_CARDS_KEY = 'sqx_srs_cards_v1';
  var SRS_DAILY_KEY = 'sqx_srs_daily_v1';
  var SRS_META_KEY = 'sqx_srs_meta_v1';
  var SRS_PLAN_KEY = 'sqx_srs_plan_v1';
  var SRS_PLAN_TASKS_KEY = 'sqx_srs_plan_tasks_v1';

  var DAY_MS = 86400000;
  var STAGE_INTERVALS = [0, 1, 3, 7, 15];
  var STAGE_LABELS = ['未学', '初识', '巩固', '熟练', '牢记'];
  var WEEKDAY_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  /* -------------------- Unicode Math & Zero-Raw-TeX Cleaner -------------------- */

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

  function mapChars(str, table) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (table[ch]) out += table[ch];
      else if (ch === ',') out += ',';
      else return null;
    }
    return out;
  }

  function cleanNoTex(input) {
    if (input == null) return '';
    var s = String(input);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1');
    s = s.replace(/\$([^$\n]{1,80})\$/g, '$1');
    for (var pass = 0; pass < 4 && /\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|frac|sqrt|hat|tilde|bar|vec)\{/.test(s); pass++) {
      s = s
        .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|hat|tilde|bar|vec)\{([^{}]*)\}/g, '$1')
        .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
        .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    }
    s = s
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\odot\b/g, '⊙')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq?\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\ll\b/g, '≪')
      .replace(/\\gg\b/g, '≫')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\partial\b/g, '∂')
      .replace(/\\nabla\b/g, '∇')
      .replace(/\\in\b/g, '∈')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\!|\\quad|\\qquad/g, ' ');

    // Strip braced sub/superscripts _{...} and ^{...} completely
    for (var bPass = 0; bPass < 4 && /[_^]\{/.test(s); bPass++) {
      s = s.replace(/([_^])\{([^{}]+)\}/g, function (_m, kind, inner) {
        var trimmed = inner.trim();
        var mapped = trimmed.length <= 6 ? mapChars(trimmed, kind === '_' ? SUB_MAP : SUP_MAP) : null;
        if (mapped) return mapped;
        return kind === '_' ? ('_' + trimmed.replace(/\s+/g, '')) : ('^(' + trimmed + ')');
      });
    }

    s = s.replace(/\^([0-9TV⊤*])/g, function (_m, ch) {
      return SUP_MAP[ch] || ('^' + ch);
    });
    s = s.replace(/([A-Za-zα-ωΑ-Ω])_([0-9ijklmnt])\b/g, function (_m, base, ch) {
      return base + (SUB_MAP[ch] || ch);
    });

    return s.replace(/\*\*([^*\n]+?)\*\*/g, '$1').trim();
  }

  /* -------------------- Safe Storage & Date Helpers -------------------- */

  function readJson(key, fallback) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(key);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed != null) return parsed;
        }
      }
    } catch (_) {}
    return fallback;
  }

  function writeJson(key, val) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(key, JSON.stringify(val));
      }
    } catch (_) {}
  }

  function dateOffsetInfo(offset) {
    var d = new Date();
    d.setDate(d.getDate() + (Number(offset) || 0));
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return { iso: y + '-' + m + '-' + day, weekday: d.getDay() };
  }

  function todayStr() {
    return dateOffsetInfo(0).iso;
  }

  function dedupeStrings(list) {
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

  function dispatchSrsEvents(detail) {
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-srs-change', { detail: detail || {} }));
      }
    } catch (_) {}
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        var snap = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getProgress === 'function')
          ? global.SQX_NATIVE_DATA.getProgress()
          : {};
        global.dispatchEvent(new global.CustomEvent('sqx-native-progress', { detail: snap }));
      }
    } catch (_) {}
  }

  /* -------------------- Daily Quotes (Real LLM Literature Milestones) -------------------- */

  var DAILY_QUOTES = [
    { text: '完全摆脱循环与卷积，仅靠自注意力即可同时捕获全局依赖与极致并行度。', source: 'Vaswani et al., Attention Is All You Need', year: 2017 },
    { text: '性能随算力、参数与数据呈平滑幂律提升，使前沿模型研发首次成为可外推的工程学。', source: 'Kaplan et al., Scaling Laws for Neural Language Models', year: 2020 },
    { text: '固定训练算力下，参数量与训练词元应等比例扩展；而推理经济学则推动小模型走向万亿级过训练。', source: 'Hoffmann et al., Chinchilla Scaling Laws', year: 2022 },
    { text: '真正的加速器不是减少浮点运算，而是理解 GPU 片上 SRAM 与 HBM 之间的 IO 墙。', source: 'Tri Dao et al., FlashAttention', year: 2022 },
    { text: '像操作系统管理虚拟内存一样分页管理 KV Cache，外部碎片随之消失。', source: 'Woosuk Kwon et al., vLLM / PagedAttention', year: 2023 },
    { text: '在低秩潜空间里缓存历史，在解耦通道里旋转位置——多头表达力与极致显存可以兼得。', source: 'DeepSeek-AI, DeepSeek-V2 / MLA Technical Report', year: 2024 },
    { text: '不依赖辅助均衡损失的动态偏置，让专家路由与语言建模目标彻底停止互相拉扯。', source: 'DeepSeek-AI, DeepSeek-V3 Technical Report', year: 2024 },
    { text: '围绕可程序化验证的客观奖励展开强化学习，反思与纠错会在长思维链中自发涌现。', source: 'DeepSeek-AI, DeepSeek-R1 Technical Report', year: 2025 },
    { text: '当 Prefill 的算力墙与 Decode 的带宽墙在物理上拆分，长上下文服务才真正摆脱队头阻塞。', source: 'DistServe & Mooncake Disaggregated Serving', year: 2025 },
    { text: '用 75% 恒定状态的线性门控层配 25% 全注意力锚点，速度与精确召回达成新均衡。', source: 'Gated DeltaNet & Kimi Linear Architecture', year: 2025 },
    { text: '把离线静态跑分与真实业务黄金集分开衡量，是工程师抵御基准污染的第一道防线。', source: 'LiveBench & LMSYS Evaluation Methodology', year: 2024 },
    { text: '模型只输出意图，真正承接最小权限与不可逆写入门禁的，永远是外围宿主编排层。', source: 'Production Agent & MCP Security Engineering', year: 2026 }
  ];

  function getDailyQuote() {
    var d = new Date();
    var dayOfYear = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / DAY_MS);
    return DAILY_QUOTES[Math.abs(dayOfYear) % DAILY_QUOTES.length];
  }

  /* -------------------- Persistent SRS State -------------------- */

  var _cards = (function () {
    var raw = readJson(SRS_CARDS_KEY, {});
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  })();

  var _daily = (function () {
    var raw = readJson(SRS_DAILY_KEY, {});
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  })();

  var _meta = (function () {
    var def = {
      visitedLabs: [],
      visitedCompanies: [],
      pomodoroCount: 0,
      pomodoroMins: 0,
      modalityCounts: { context: 0, truefalse: 0, calc: 0, mcq: 0, oral: 0 },
      truefalseCorrect: 0,
      calcCorrect: 0,
      unlockedAt: {}
    };
    var raw = readJson(SRS_META_KEY, null);
    if (!raw || typeof raw !== 'object') return def;
    return {
      visitedLabs: dedupeStrings(raw.visitedLabs || []),
      visitedCompanies: dedupeStrings(raw.visitedCompanies || []),
      pomodoroCount: Math.max(0, Number(raw.pomodoroCount) || 0),
      pomodoroMins: Math.max(0, Number(raw.pomodoroMins) || 0),
      modalityCounts: Object.assign({}, def.modalityCounts, raw.modalityCounts || {}),
      truefalseCorrect: Math.max(0, Number(raw.truefalseCorrect) || 0),
      calcCorrect: Math.max(0, Number(raw.calcCorrect) || 0),
      unlockedAt: (raw.unlockedAt && typeof raw.unlockedAt === 'object') ? Object.assign({}, raw.unlockedAt) : {}
    };
  })();

  var _savedPlan = readJson(SRS_PLAN_KEY, null);
  var _planCompletedIds = dedupeStrings(readJson(SRS_PLAN_TASKS_KEY, []));

  function saveCards() { writeJson(SRS_CARDS_KEY, _cards); }
  function saveDaily() {
    var ks = Object.keys(_daily).sort();
    if (ks.length > 90) {
      for (var i = 0; i < ks.length - 90; i++) delete _daily[ks[i]];
    }
    writeJson(SRS_DAILY_KEY, _daily);
  }
  function saveMeta() { writeJson(SRS_META_KEY, _meta); }

  function ensureTodayDaily() {
    var t = todayStr();
    if (!_daily[t]) {
      _daily[t] = { newDone: 0, reviewDone: 0, totalDone: 0, xp: 0, mins: 0 };
    }
    return _daily[t];
  }

  function inferModalityFromId(itemId) {
    var s = String(itemId || '');
    if (s.indexOf('ctx:') === 0) return 'context';
    if (s.indexOf('tf:') === 0) return 'truefalse';
    if (s.indexOf('calc:') === 0) return 'calc';
    if (s.indexOf('oral:') === 0) return 'oral';
    if (s.indexOf('mcq:') === 0 || /^(journey|dilemma|scenario|sandbox|deep):/.test(s)) return 'mcq';
    return 'context';
  }

  function getCardState(itemId) {
    var id = String(itemId || '').trim();
    var rec = id && _cards[id] ? _cards[id] : null;
    var stage = rec ? Math.max(0, Math.min(4, Math.floor(Number(rec.stage) || 0))) : 0;
    return {
      itemId: id,
      stage: stage,
      stageLabel: STAGE_LABELS[stage],
      nextDueTs: rec ? Number(rec.nextDueTs || 0) : 0,
      intervalDays: rec ? Number(rec.intervalDays || 0) : 0,
      reps: rec ? Number(rec.reps || 0) : 0,
      lapses: rec ? Number(rec.lapses || 0) : 0,
      lastRating: rec ? (rec.lastRating || null) : null
    };
  }

  function recordRating(itemId, rating, meta) {
    var id = String(itemId || '').trim();
    var r = String(rating || 'know').trim().toLowerCase();
    if (r !== 'know' && r !== 'fuzzy' && r !== 'forgot') r = 'know';
    if (!id) return null;

    var now = Date.now();
    var prev = _cards[id] || { stage: 0, nextDueTs: 0, intervalDays: 0, reps: 0, lapses: 0, lastRating: null };
    var wasNew = prev.reps === 0;
    var stage = Math.max(0, Math.min(4, Math.floor(Number(prev.stage) || 0)));
    var intervalDays = 0;
    var lapses = Number(prev.lapses || 0);

    if (r === 'know') {
      stage = Math.min(4, stage + 1);
      intervalDays = STAGE_INTERVALS[stage];
    } else if (r === 'fuzzy') {
      stage = stage <= 1 ? 1 : Math.max(1, stage - 1);
      intervalDays = Math.max(1, Math.floor(STAGE_INTERVALS[stage] / 2) || 1);
    } else {
      stage = 0;
      intervalDays = 0;
      lapses += 1;
    }

    var nextDueTs = intervalDays > 0 ? (now + intervalDays * DAY_MS) : now;
    var nextRec = {
      stage: stage,
      nextDueTs: nextDueTs,
      intervalDays: intervalDays,
      reps: Number(prev.reps || 0) + 1,
      lapses: lapses,
      lastRating: r,
      updatedAt: now
    };
    _cards[id] = nextRec;
    saveCards();

    var today = ensureTodayDaily();
    if (wasNew) today.newDone += 1;
    else today.reviewDone += 1;
    today.totalDone += 1;
    var xpDelta = r === 'know' ? 12 : (r === 'fuzzy' ? 6 : 3);
    today.xp += xpDelta;
    today.mins = +(today.mins + 1.0).toFixed(1);
    saveDaily();

    var mod = (meta && meta.modality) || inferModalityFromId(id);
    if (_meta.modalityCounts[mod] != null) {
      _meta.modalityCounts[mod] += 1;
    }
    if (mod === 'truefalse' && r === 'know') _meta.truefalseCorrect += 1;
    if (mod === 'calc' && r === 'know') _meta.calcCorrect += 1;
    saveMeta();

    // Keep SQX_NATIVE_DATA daily goals & mastered/review state synchronized cleanly
    try {
      if (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.markCard === 'function') {
        global.SQX_NATIVE_DATA.markCard(id, r === 'know' ? 'mastered' : 'review');
      }
    } catch (_) {}

    var result = Object.assign({ itemId: id, stageLabel: STAGE_LABELS[stage], xpDelta: xpDelta }, nextRec);
    dispatchSrsEvents({ action: 'rate', itemId: id, rating: r, card: result });
    return result;
  }

  function getTodayPlan() {
    var t = todayStr();
    var todayRec = _daily[t] || { newDone: 0, reviewDone: 0, totalDone: 0, xp: 0, mins: 0 };
    var newTarget = 10;
    var newDone = Math.max(0, Number(todayRec.newDone) || 0);
    var newRemaining = Math.max(0, newTarget - newDone);

    var now = Date.now();
    var dueReviewCount = 0;
    var totalLearned = 0;
    var stages = { init: 0, solid: 0, fluent: 0, mastered: 0 };

    var cardIds = Object.keys(_cards);
    for (var i = 0; i < cardIds.length; i++) {
      var c = _cards[cardIds[i]];
      if (!c || !c.reps) continue;
      totalLearned += 1;
      if (c.stage === 1) stages.init += 1;
      else if (c.stage === 2) stages.solid += 1;
      else if (c.stage === 3) stages.fluent += 1;
      else if (c.stage >= 4) stages.mastered += 1;
      if (Number(c.nextDueTs || 0) <= now) {
        dueReviewCount += 1;
      }
    }

    var history7d = [];
    for (var off = -6; off <= 0; off++) {
      var dInfo = dateOffsetInfo(off);
      var dRec = _daily[dInfo.iso];
      var cnt = dRec ? (Number(dRec.totalDone) || 0) : 0;
      var lvl = cnt <= 0 ? 0 : (cnt <= 4 ? 1 : (cnt <= 10 ? 2 : (cnt <= 18 ? 3 : 4)));
      history7d.push({
        date: dInfo.iso,
        label: off === 0 ? '今日' : WEEKDAY_ZH[dInfo.weekday],
        count: cnt,
        level: lvl
      });
    }

    var srsXp = 0;
    var dKeys = Object.keys(_daily);
    for (var k = 0; k < dKeys.length; k++) {
      srsXp += Number(_daily[dKeys[k]].xp || 0);
    }

    var nativeDaily = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getDailyGoals === 'function')
      ? global.SQX_NATIVE_DATA.getDailyGoals()
      : null;

    var srsStreak = 0;
    for (var back = 0; back < 60; back++) {
      var bk = dateOffsetInfo(-back).iso;
      var bRec = _daily[bk];
      if (bRec && Number(bRec.totalDone) > 0) {
        srsStreak += 1;
      } else if (back === 0) {
        continue;
      } else {
        break;
      }
    }

    return {
      date: t,
      newTarget: newTarget,
      newDone: newDone,
      newRemaining: newRemaining,
      dueReviewCount: dueReviewCount,
      reviewDone: Math.max(0, Number(todayRec.reviewDone) || 0),
      totalLearned: totalLearned,
      stages: stages,
      dailyQuote: getDailyQuote(),
      history7d: history7d,
      streakDays: Math.max(srsStreak, nativeDaily ? Number(nativeDaily.streakDays || 0) : 0),
      xp: Math.max(srsXp, (nativeDaily ? Number(nativeDaily.xp || 0) : 0) + Math.round(_meta.pomodoroCount * 20))
    };
  }

  /* ============================================================================
     Modality 1: Context Concept Cards (60+ Bubeidanci-style Real Context Cards)
     Built from SQX_LEARNING_DATA.GLOSSARY (32) + SQX_DATA.TECH_NODES (32) + FORMULAS (10)
     ============================================================================ */

  var GLOSSARY_CONTEXT_MAP = {
    '词元与 BPE 分词': '排查中文多轮对话费用暴涨时，发现早期英文向词表下的<mark>词元与 BPE 分词</mark>令同等中文篇幅多耗近一倍上下文窗口。',
    '自注意力与因果掩码': '在手写 Decoder-Only 前向内核时，必须用<mark>自注意力与因果掩码</mark>将上三角未来位置置为 −∞，杜绝信息泄露。',
    '旋转位置编码': '将 Llama 系列从 8K 扩展到 128K 长上下文时，团队通过调大<mark>旋转位置编码</mark>的基频并叠加 YaRN 分频插值保住了局部精度。',
    '分组查询注意力': '70B 底座把 64 个 Q 头映射到 8 组 KV 头，借助<mark>分组查询注意力</mark>将单 token 缓存直接压低至原来的 1/8。',
    '多头潜在注意力': 'DeepSeek-V3 在 61 层全线采用<mark>多头潜在注意力</mark>，将 128K 单路 KV 缓存从 488 GiB 极限压降至 8.58 GiB。',
    '混合线性注意力': 'Qwen3-Next 与 Kimi Linear 通过 3:1 <mark>混合线性注意力</mark>组合，用 75% 恒定状态层砍掉四分之三 KV 占用。',
    '稀疏混合专家': '部署 671B 总参、37B 激活的<mark>稀疏混合专家</mark>模型时，单步计算量仅看激活参，但显存容量仍由全部专家权重决定。',
    'RMSNorm 与 SwiGLU': '现代 Llama、Qwen 与 DeepSeek 开源主干几乎统一收敛至 Pre-<mark>RMSNorm 与 SwiGLU</mark> 门控前馈的残差积木。',
    '规模定律': '对照 Chinchilla <mark>规模定律</mark>的 20 token/参数算力最优点，现代轻量底座刻意过训练至数百倍以换取长期推理低成本。',
    '多词元预测': 'DeepSeek-V3 在预训练期挂载<mark>多词元预测</mark>头增密监督信号，线上部署时既可裁掉零开销，也可复用为投机草稿头。',
    'FP8 混合精度训练': '在万卡 Hopper 集群上跑<mark>FP8 混合精度训练</mark>必须配合 1×128 细粒度分块缩放与 FP32 主权重累加，防止离群激活下溢。',
    '低秩适配微调': '用单张 80GB 显卡定制 70B 垂直模型时，<mark>低秩适配微调</mark>冻结原权重仅训旁路矩阵，合并上线后推理零额外延迟。',
    '有监督微调与灾难性遗忘': '用 8,000 条窄领域合同样本跑 5 轮后通用逻辑暴跌，属于典型的<mark>有监督微调与灾难性遗忘</mark>，须混入通用回放止血。',
    '人类反馈强化学习': 'InstructGPT 确立的 SFT → 奖励模型 → PPO 三段式<mark>人类反馈强化学习</mark>，首次把续写基座塑造成遵循指令的助手。',
    '直接偏好优化': '受限于显存预算无法同时驻留四套网络时，团队先用<mark>直接偏好优化</mark>省去独立奖励模型，再结合在线迭代克服分布偏移。',
    '组相对策略优化': 'DeepSeek-R1 借助<mark>组相对策略优化</mark>砍掉庞大价值网络，直接用同题多路采样的组内标准化奖励计算相对优势。',
    '可验证奖励强化学习': '在数学证明与单元测试场景中，<mark>可验证奖励强化学习</mark>用客观判题器取代主观奖励模型，有效抑制流畅套话刷分。',
    '测试时算力扩展': '面对竞赛级数学难题，推理模型通过<mark>测试时算力扩展</mark>拉长内部思维链与自我回溯，用多想 30 秒换取准确率跃升。',
    '键值缓存': '双卡 H100 部署 70B 开放 32K 窗口刚上 3 路即爆显存，根因正是高并发下线性膨胀的<mark>键值缓存</mark>挤穿了显存池。',
    '预填充与解码阶段': '推理优化前必须分清<mark>预填充与解码阶段</mark>：前者吃进全文属算力受限（定 TTFT），后者逐字吐词属带宽受限（定 TPOT）。',
    '分页注意力': 'vLLM 借鉴操作系统虚拟内存提出<mark>分页注意力</mark>，用固定物理块与块表映射将 KV 显存碎片浪费从 60% 压至 4% 以下。',
    '连续批处理': '线上长短请求混排时开启<mark>连续批处理</mark>，短对话结束立刻释放槽位给新请求，彻底摆脱静态批处理的木桶效应。',
    '权重量化与 KV 量化': 'H100 上把 70B 从 BF16 切到 W8A8 FP8 的<mark>权重量化与 KV 量化</mark>，不仅将并发翻 8 倍，还解锁了翻倍的原生 FP8 算力。',
    '投机解码': '在低并发带宽受限区开启<mark>投机解码</mark>，用轻量草稿头快猜多步、主模型单次并行验收，在严格数学无损下压低延迟。',
    '前缀缓存复用': '把秒级当前时间误放在 20K 系统指令首行，导致哈希链从第 1 块失配，令整个<mark>前缀缓存复用</mark>命中率归零。',
    '温度与核采样': '代码生成与 JSON 抽取宜压低<mark>温度与核采样</mark>收敛输出，而开放创意写作则需适度抬高温度配合 Top-p 裁剪长尾噪声。',
    '检索增强生成': '针对企业私有报错码频频漏答，将纯向量召回升级为 BM25 + 稠密向量的混合<mark>检索增强生成</mark>接精排后召回率大涨。',
    '函数调用与工具编排': '客服智能体挂载退款工具时，须在<mark>函数调用与工具编排</mark>宿主层落最小权限与人工审批，严防间接提示注入劫持。',
    '模型上下文协议': '接入十余套企业内部数据库与工单接口时，采用统一的<mark>模型上下文协议</mark>实现了工具服务器与多客户端的即插即用。',
    '基准污染': '某模型在经典旧榜接近满分但在新发月度题集大幅跳水，高度提示存在训练集<mark>基准污染</mark>问题。',
    'Pass@k 与 Cons@k': '做技术尽调读榜时必须核对<mark>Pass@k 与 Cons@k</mark>口径脚注，切忌拿 64 路多数投票分数去和单次裸跑直接横比。',
    '模型自动裁判偏差': '用强模型给候选答案盲测打分时发现它偏爱长篇大论与首位置候选，这是典型的<mark>模型自动裁判偏差</mark>，须对调位置校准。'
  };

  var _contextDeckCache = null;

  function buildContextDeck() {
    if (_contextDeckCache) return _contextDeckCache;
    var list = [];
    var seen = Object.create(null);

    function pushCard(card) {
      if (!card || !card.id || seen[card.id]) return;
      seen[card.id] = true;
      list.push(card);
    }

    // 1. 32 Glossary items from SQX_LEARNING_DATA.GLOSSARY
    var ld = global.SQX_LEARNING_DATA || global.LEARNING_DATA;
    var glossary = (ld && Array.isArray(ld.GLOSSARY)) ? ld.GLOSSARY : [];
    for (var i = 0; i < glossary.length; i++) {
      var g = glossary[i];
      if (!g || !g.term) continue;
      var term = cleanNoTex(g.term);
      var termEn = cleanNoTex(g.en || '');
      var def = cleanNoTex(g.def || '');
      var intuition = cleanNoTex(g.intuition || '');
      var ctxSent = GLOSSARY_CONTEXT_MAP[term] ||
        ('在现代大语言模型工程落地中，理解<mark>' + term + '</mark>（' + (termEn || '核心机制') + '）的显存与算力权衡至关重要。');
      var linkedModel = /MLA/i.test(term + termEn) ? 'deepseek-v3'
        : (/混合线性/i.test(term) ? 'qwen3-next-80b-a3b'
        : (/GRPO|RLVR/i.test(termEn) ? 'deepseek-r1'
        : (/GQA/i.test(termEn) ? 'llama-4-maverick' : 'deepseek-v3')));
      pushCard({
        id: 'ctx:glossary-' + (i + 1),
        kind: 'context',
        term: term,
        termEn: termEn,
        domain: cleanNoTex(g.cat || '核心概念'),
        contextSentence: cleanNoTex(ctxSent),
        explanation: def,
        mechanism: intuition || def,
        formula: '',
        linkedModel: linkedModel,
        intervalHint: '1天 → 3天 → 7天 → 15天'
      });
    }

    // 2. 32 Tech Nodes from SQX_DATA.TECH_NODES
    var techNodes = (global.SQX_DATA && Array.isArray(global.SQX_DATA.TECH_NODES))
      ? global.SQX_DATA.TECH_NODES : [];
    var techDomainMap = {
      architecture: '核心架构', pretraining: '预训练演进', alignment: '对齐后训练',
      reasoning: '推理范式', multimodal: '多模态融合', serving: '推理系统',
      agent: '智能体编排', evaluation: '评测与微调', efficiency: '效率优化', data: '数据工程'
    };
    for (var t = 0; t < techNodes.length; t++) {
      var tn = techNodes[t];
      if (!tn || !tn.title) continue;
      var tTitle = cleanNoTex(tn.title);
      var tEn = cleanNoTex(tn.fullName || tn.en || '');
      var tYear = tn.year ? (tn.year + ' 年') : '前沿阶段';
      var firstModel = (Array.isArray(tn.modelIds) && tn.modelIds[0]) ? String(tn.modelIds[0]) : 'deepseek-v3';
      var tSummary = cleanNoTex(tn.summary || '');
      var tMech = cleanNoTex(tn.how || tn.what || tn.benefit || tSummary);
      if (tMech.length > 160) tMech = tMech.slice(0, 158) + '…';
      var tSent = tYear + '演进脉络中，<mark>' + tTitle + '</mark>' +
        (tEn ? '（' + tEn + '）' : '') + '在 ' + firstModel + ' 等代表架构中被用来解决：' +
        (tSummary.length > 56 ? tSummary.slice(0, 56) + '…' : tSummary);
      pushCard({
        id: 'ctx:tech-' + String(tn.id || (t + 1)),
        kind: 'context',
        term: tTitle,
        termEn: tEn,
        domain: techDomainMap[String(tn.type || '').toLowerCase()] || '技术演进',
        contextSentence: tSent,
        explanation: tSummary,
        mechanism: tMech,
        formula: cleanNoTex(tn.formula || ''),
        linkedModel: firstModel,
        intervalHint: '1天 → 3天 → 7天 → 15天'
      });
    }

    // 0. 48 First-hand paper & model-card context cards from SQX_BUBEI_CORPUS_PACK
    var packCtx = (global.SQX_BUBEI_CORPUS_PACK && Array.isArray(global.SQX_BUBEI_CORPUS_PACK.contextCards))
      ? global.SQX_BUBEI_CORPUS_PACK.contextCards
      : [];
    for (var p = 0; p < packCtx.length; p++) {
      var pc = packCtx[p];
      if (!pc || !pc.id || !pc.term) continue;
      pushCard({
        id: String(pc.id),
        kind: 'context',
        term: cleanNoTex(pc.term),
        termEn: cleanNoTex(pc.termEn || ''),
        domain: cleanNoTex(pc.domain || '前沿架构'),
        contextSentence: cleanNoTex(pc.contextSentence || ''),
        source: cleanNoTex(pc.source || ''),
        paperCitation: cleanNoTex(pc.paperCitation || ''),
        comparisonFact: cleanNoTex(pc.comparisonFact || ''),
        interviewPitfall: cleanNoTex(pc.interviewPitfall || ''),
        explanation: cleanNoTex(pc.explanation || ''),
        mechanism: cleanNoTex(pc.mechanism || pc.explanation || ''),
        formula: cleanNoTex(pc.formula || ''),
        linkedModel: String(pc.linkedModel || ''),
        intervalHint: pc.intervalHint || '1天 → 3天 → 7天 → 15天'
      });
    }

    // 3. 10 Formulas from SQX_LEARNING_DATA.FORMULAS
    var formulas = (ld && Array.isArray(ld.FORMULAS)) ? ld.FORMULAS : [];
    for (var f = 0; f < formulas.length; f++) {
      var fm = formulas[f];
      if (!fm || !fm.title) continue;
      var fTitle = cleanNoTex(fm.title);
      var fExpr = cleanNoTex(fm.expr || '');
      var fIntuition = cleanNoTex(fm.intuition || '');
      var varsSummary = (Array.isArray(fm.vars) ? fm.vars : []).slice(0, 3).map(function (v) {
        return cleanNoTex(v[0] || '') + '：' + cleanNoTex(v[1] || '');
      }).join('；');
      var fSent = '在白板手推与线上性能预算中，工程师第一时间写出的<mark>' + fTitle + '</mark>直接决定了算力、显存或梯度走向。';
      pushCard({
        id: 'ctx:formula-' + String(fm.id || (f + 1)),
        kind: 'context',
        term: fTitle,
        termEn: cleanNoTex(fm.no || ('EQ. ' + (f + 1))),
        domain: cleanNoTex(fm.cat || '核心公式'),
        contextSentence: fSent,
        explanation: fIntuition,
        mechanism: varsSummary || fIntuition,
        formula: fExpr,
        linkedModel: /MLA/i.test(fTitle) ? 'deepseek-v3' : (/GRPO/i.test(fTitle) ? 'deepseek-r1' : 'llama-4-maverick'),
        intervalHint: '1天 → 3天 → 7天 → 15天'
      });
    }

    // Safe fallback if vendor scripts absent in isolated unit tests
    if (!list.length) {
      pushCard({
        id: 'ctx:fallback-mla',
        kind: 'context',
        term: '多头潜在注意力 (MLA)',
        termEn: 'Multi-Head Latent Attention',
        domain: '核心架构',
        contextSentence: 'DeepSeek-V3 借助<mark>多头潜在注意力 (MLA)</mark>将 128K 单路 KV 从 488 GiB 压降至 8.58 GiB。',
        explanation: '将 K 与 V 联合压缩为 512 维潜向量并配 64 维解耦共享 RoPE 键，推理期通过矩阵吸收免去历史展开。',
        mechanism: 'KV_Cache 仅存 concat(c_KV, k^R)，单 token 体积与注意力头数彻底解耦。',
        formula: 'Bytes_MLA / tok = L × (d_c + d_r) × b_dtype',
        linkedModel: 'deepseek-v3',
        intervalHint: '1天 → 3天 → 7天 → 15天'
      });
    }

    _contextDeckCache = list;
    return _contextDeckCache;
  }

  /* ============================================================================
     Modality 2: 44 Crisp 3-Second Architecture True/False Propositions
     ============================================================================ */

  var TRUE_FALSE_BANK = [
    /* MLA (4) */
    { id: 'tf:mla-01', domain: 'MLA 架构', statement: 'DeepSeek-V3 采用 MLA 后，单 token 的 KV Cache 体积不再随注意力头数 n_h 线性增长。', answer: true, why: 'MLA 仅缓存 512 维联合潜向量 c_KV 与 64 维共享位置键 k^R，体积为 L·(d_c+d_r)·b，与头数 128 完全解耦。', source: 'DeepSeek-V2/V3 Technical Report' },
    { id: 'tf:mla-02', domain: 'MLA 架构', statement: '在 MLA 中直接对压缩前的 Q/K 施加标准原生 RoPE，依然可以把 W_UQᵀ 与 W_UK 静态合并做矩阵吸收。', answer: false, why: '错误！原生 RoPE 会在 W_UQᵀ 与 W_UK 之间夹入随相对距离变化的 Rₙ₋ₘ，矩阵乘法不可交换，会直接击穿矩阵吸收，因此必须引入解耦 RoPE。', source: 'DeepSeek-V2 §2.1.3' },
    { id: 'tf:mla-03', domain: 'MLA 架构', statement: '对 MLA 注意力层采用张量并行 TP=8 切分注意力头，能把单卡存储的 c_KV 潜变量再压缩至 1/8。', answer: false, why: '错误！c_KV 与 k^R 是全头共享的单一潜变量，对 Attention 做 TP=8 会让 8 张卡各自完整复制一份 KV（膨胀 8 倍），生产部署宜走 Attention DP + MoE EP。', source: 'DeepSeek-V3 Serving Best Practice' },
    { id: 'tf:mla-04', domain: 'MLA 架构', statement: 'MLA 的 K 与 V 共享同一份低秩潜向量 c_KV，因此在计算每 token 缓存字节数时不需要再乘系数 2。', answer: true, why: '正确！标准 MHA/GQA 需分别存 K 和 V（故乘 2），而 MLA 仅存一份共享 c_KV(512) 拼接共享 k^R(64)，每层仅 576 维。', source: 'DeepSeek-V3 Config (61L, 68.6 KiB/tok)' },

    /* GQA / MQA / MHA (4) */
    { id: 'tf:gqa-01', domain: '注意力机制', statement: '将 64 Q 头 MHA 改为 8 KV 头 GQA 后，Prefill 阶段 O(S²) 的注意力点积浮点计算量同步降至 1/8。', answer: false, why: '错误！Prefill 注意力点积计算量由 Query 头数 n_q = 64 决定（保持不变），GQA 缩减的是 KV 投影权重、KV 显存体积与 Decode 阶段 KV 访存带宽。', source: 'Ainslie et al., GQA (2023)' },
    { id: 'tf:gqa-02', domain: '注意力机制', statement: '把 64 头 MHA 替换为 8 KV 头 GQA 后，输出投影矩阵 W_O 的参数维度与计算量保持不变。', answer: true, why: '正确！注意力加权汇总后仍产生 64 个 Q 头对应的输出向量，拼接维度仍是 n_q·d_h，故 W_O 维度 (n_q·d_h × d) 不变。', source: 'GQA Architecture Spec' },
    { id: 'tf:gqa-03', domain: '注意力机制', statement: '在 BF16 Decode 阶段，GQA 让每组 g 个 Q 头复用同一组 KV，可将注意力访存算术强度提升约 g 倍。', answer: true, why: '正确！读入同一组 K/V 后与组内 g 个 Q 头做点积，算术强度由 MHA 的 ~1 FLOP/B 提升至约 g FLOPs/B，大幅缓解带宽墙。', source: 'Roofline Attention Analysis' },
    { id: 'tf:gqa-04', domain: '注意力机制', statement: '当模型的 KV 头数为 8 而部署采用张量并行 TP=16 时，每张卡只需存放半个 KV 头无需复制。', answer: false, why: '错误！单个 KV 头内部不能跨卡切分点积而不引入通信开销，当 TP > n_kv 时必须在相邻卡间复制 KV 头，导致冗余 KV 显存。', source: 'vLLM / Megatron-LM TP Spec' },

    /* RoPE / YaRN / iRoPE (4) */
    { id: 'tf:rope-01', domain: '位置编码', statement: 'RoPE 在复平面内对 Query 与 Key 施加正交旋转变换，严格保持向量模长不变，且内积只依赖相对位置差 (n − m)。', answer: true, why: '正确！二维旋转矩阵满足正交性 Rₘᵀ Rₙ = Rₙ₋ₘ，既不改变向量范数，又使注意力分数天然编码相对位置。', source: 'Su et al., RoFormer (2021)' },
    { id: 'tf:rope-02', domain: '位置编码', statement: '简单线性位置插值（PI）相比 YaRN 更能保护短距离相邻词元的局部高精度分辨力。', answer: false, why: '错误！线性插值把所有频率维度一刀切压密，会糊掉负责区分相邻词元的高频通道；YaRN 按波长保留高频不插值、仅对低频插值并配温度补偿。', source: 'Peng et al., YaRN (2023)' },
    { id: 'tf:rope-03', domain: '位置编码', statement: 'HuggingFace 的半切配对（rotate_half）与原论文相邻交错配对在加载同一份已训权重时可直接互换。', answer: false, why: '错误！两者仅在重排权重矩阵行通道后等价；若直接混用配对方式去加载未转换的预训练权重，旋转维度错位会立刻导致输出乱码。', source: 'RoPE Implementation Guide' },
    { id: 'tf:rope-04', domain: '位置编码', statement: 'Llama 4 iRoPE 架构在周期性插入的全局注意力层中刻意去掉位置编码（NoPE），以规避超长窗相位越界。', answer: true, why: '正确！Llama 4 按 3 层局部块 RoPE + 1 层全局 NoPE 交替，并叠加推理期对数温度缩放来抑制超长序列注意力稀释。', source: 'Meta Llama 4 Architecture' },

    /* FlashAttention (3) */
    { id: 'tf:fa-01', domain: '算子与内核', statement: 'FlashAttention 为了省显存采用了低秩近似注意力，因此输出与标准 Softmax 注意力存在理论误差。', answer: false, why: '错误！FlashAttention 通过分块 Online Softmax 动态重缩放，在数学上与标准精确注意力严格等价（仅存在浮点累加顺序差异）。', source: 'Dao et al., FlashAttention (2022)' },
    { id: 'tf:fa-02', domain: '算子与内核', statement: 'FlashAttention 反向传播无需在 HBM 保存 N×N 注意力矩阵，仅存每行标量对数配分统计量 Lᵢ 在片上重算。', answer: true, why: '正确！反向传播利用保存的 Lᵢ = mᵢ + log(lᵢ) 在 SRAM 中重算分块注意力权重，将激活显存复杂度从 O(N²) 压至 O(N)。', source: 'FlashAttention §2.2' },
    { id: 'tf:fa-03', domain: '算子与内核', statement: '相比 FA-1，FlashAttention-2 改为外层遍历 Q 块、内层遍历 K/V 块，显著减少了跨线程块同步与非矩阵乘开销。', answer: true, why: '正确！FA-2 交换循环顺序使每个线程块独立写出各自 Q 块结果，免去跨块原子累加，并提升序列维并行度。', source: 'Dao, FlashAttention-2 (2023)' },

    /* MoE (4) */
    { id: 'tf:moe-01', domain: '稀疏 MoE', statement: 'DeepSeek-V3 总参 671B、单 token 仅激活 37B，因此部署时只需按 37B 激活参数准备显卡总显存。', answer: false, why: '错误！激活参数只决定单步计算量（FLOPs），部署时所有 256 个路由专家权重都可能被不同 token 命中，因此常驻显存仍由总参 671B 决定。', source: 'Sparse MoE Serving Principles' },
    { id: 'tf:moe-02', domain: '稀疏 MoE', statement: 'DeepSeek-V3 的无辅助损失动态偏置 bᵢ 仅用于 Top-K 专家选拔，最终加权融合必须回读不含 bᵢ 的原始打分。', answer: true, why: '正确！偏置只管入围、不管权重、不走反向梯度，防止把调度负载均衡噪声灌入残差流语义权重。', source: 'DeepSeek-V3 §2.1.2' },
    { id: 'tf:moe-03', domain: '稀疏 MoE', statement: 'MoE 模型在并发 Batch 从 1 扩大到 64 时，每步从 HBM 读入的有效激活专家权重保持 37B 恒定不变。', answer: false, why: '错误！不同并发请求的 token 会路由到不同专家，整个微批的激活专家并集随 Batch 扩大迅速膨胀，逼近全量专家体积。', source: 'MoE Batch Union Scaling' },
    { id: 'tf:moe-04', domain: '稀疏 MoE', statement: '细粒度专家分割加常驻共享专家的核心收益，是在同等激活参数下指数级扩大专家组合表达空间并避免共性知识冗余。', answer: true, why: '正确！共享专家承接高频通用语法，路由专家得以专注细粒度领域知识，避免多个专家重复记忆相同基础模式。', source: 'DeepSeekMoE (2024)' },

    /* GRPO / RLVR / DPO / PPO (5) */
    { id: 'tf:rl-01', domain: '后训练与 RL', statement: 'GRPO 相比传统 PPO 省去了独立的价值网络（Critic），用同题 G 条轨迹的组内相对奖励标准化替代优势估计。', answer: true, why: '正确！传统 PPO 需同驻策略、参考、奖励、价值四套大模型，GRPO 砍掉与策略同尺寸的 Critic 节省了近半数训练显存。', source: 'DeepSeekMath / DeepSeek-R1' },
    { id: 'tf:rl-02', domain: '后训练与 RL', statement: '在 GRPO 组采样中，某道数学题 16 条轨迹全部答对或全部答错时，该题组能提供最强的策略梯度信号。', answer: false, why: '错误！全对或全错时组内奖励方差为 0，每条轨迹相对优势 Aᵢ = 0，产生零有效梯度，故 DAPO 引入动态采样主动滤除此类无效题组。', source: 'DAPO (2025)' },
    { id: 'tf:rl-03', domain: '后训练与 RL', statement: 'DPO 推导闭式损失时完全消除了相对参考策略 π_ref 的 KL 散度约束，因此无需传入参考模型。', answer: false, why: '错误！DPO 只是消去了显式奖励模型和在线采样循环，目标函数中的 log(π_θ / π_ref) 与 β 系数本身即隐含了 KL 正则约束，训练仍需参考模型对数概率。', source: 'Rafailov et al., DPO (2023)' },
    { id: 'tf:rl-04', domain: '后训练与 RL', statement: '只要基于编译器和单元测试做 RLVR，就可以 100% 杜绝模型钻空子的奖励黑客（Reward Hacking）行为。', answer: false, why: '错误！若单测覆盖薄弱或沙盒隔离不严，模型仍可能学会硬编码特判、跳过断言甚至篡改测试脚本（Specification Gaming）。', source: 'RLVR Safety Engineering' },
    { id: 'tf:rl-05', domain: '后训练与 RL', statement: 'Qwen3 配套提出的 GSPO 将重要性采样比率从 Token 级升维至序列级，目的是平滑 MoE 路由抖动引发的训练崩塌。', answer: true, why: '正确！MoE 策略微调易触发单 token 切换专家导致比率剧烈震荡，序列级几何平均裁剪显著提升了 MoE 大规模 RL 稳定性。', source: 'Qwen3 & GSPO (2025)' },

    /* FP8 / 量化 (4) */
    { id: 'tf:quant-01', domain: '量化与精度', statement: 'Hopper H100 配备原生 INT4 Tensor Core，因此在 Batch=64 高并发下 W4A16 吞吐必然高于 W8A8 FP8。', answer: false, why: '错误！H100 无原生 INT4 Tensor Core，W4A16 需反量化回 FP16 走 989 TFLOPS，在算力受限的高并发区反慢于 1,979 TFLOPS 的原生 W8A8 FP8。', source: 'NVIDIA Hopper Whitepaper' },
    { id: 'tf:quant-02', domain: '量化与精度', statement: 'DeepSeek-V3 的 FP8 混合精度训练采用 1×128 激活分片与 128×128 权重分块缩放，以隔离离群激活通道。', answer: true, why: '正确！细粒度分块缩放把少数离群值的影响锁在局部块内，避免单张量缩放把大量正常小值压成 0。', source: 'DeepSeek-V3 §3.3' },
    { id: 'tf:quant-03', domain: '量化与精度', statement: '在 FP8 训练中可以直接在 8-bit 权重副本上原地叠加梯度更新，无需保留 FP32 高精度主权重。', answer: false, why: '错误！微小梯度叠加到尾数仅 3 位的 FP8 权重上会被直接舍入抹零导致训练停滞，必须维护高精度主权重与高精度累加器。', source: 'Mixed-Precision Training Recipe' },
    { id: 'tf:quant-04', domain: '量化与精度', statement: '大模型低比特量化对所有下游任务影响均匀，JSON 抽取无损即可推断复杂数学推理也无损。', answer: false, why: '错误！量化掉点高度非均匀，长链多步数学与精密代码推理对低比特扰动远比模板化摘要和抽取敏感。', source: 'PTQ Production Benchmarks' },

    /* Serving / PagedAttention / Prefix / PD / SpecDec (6) */
    { id: 'tf:srv-01', domain: '推理系统', statement: 'PagedAttention 通过非连续物理块和块表映射，几乎完全消除了 KV Cache 的外部碎片。', answer: true, why: '正确！所有物理块大小一致按需分配，外部碎片清零，内部碎片仅限每条序列最后一块（平均半块，占比 <4%）。', source: 'Kwon et al., vLLM (2023)' },
    { id: 'tf:srv-02', domain: '推理系统', statement: '只要把实时秒级时间戳放在 20K 系统提示词的最开头，Prefix Cache 依然可以复用后面 19.9K 不变的内容。', answer: false, why: '错误！自回归因果注意力决定每个位置的 KV 依赖全部前置词元，首行变动会让第 1 个物理块起哈希链全线失效，必须把动态变量放到末尾。', source: 'vLLM / SGLang Prefix Caching' },
    { id: 'tf:srv-03', domain: '推理系统', statement: 'Prefill 阶段主要受限于 GPU 算力（决定 TTFT），而低并发 Decode 阶段主要受限于 HBM 显存带宽（决定 TPOT）。', answer: true, why: '正确！Prefill 并行算千级 token 算术强度高；Decode 每次只算 1 个新 token 却要读全量激活权重，典型带宽受限。', source: 'LLM Serving Roofline Model' },
    { id: 'tf:srv-04', domain: '推理系统', statement: '投机解码通过草稿模型先猜、目标模型验证的拒绝采样机制，会在数学上略微偏移目标模型的采样分布。', answer: false, why: '错误！带修正残差分布的拒绝采样在数学上严格保证最终输出与直接从目标大模型采样完全同分布（严格无损）。', source: 'Leviathan et al., Speculative Decoding (2022)' },
    { id: 'tf:srv-05', domain: '推理系统', statement: '64K 长文档 Prefill 导致同实例短对话 TPOT 剧烈毛刺，在单集群内优先可用 Chunked Prefill 切片交错缓解。', answer: true, why: '正确！Chunked Prefill 把长 Prefill 拆成小微块与 Decode 交错拼批，大幅削弱队头阻塞；大集群再进一步做 PD 物理分离。', source: 'Sarathi-Serve / DistServe' },
    { id: 'tf:srv-06', domain: '推理系统', statement: '在 Batch=64 高并发算力饱和状态下，挂载 7B 草稿模型做投机解码仍能稳定带来 2× 以上的整卡吞吐提升。', answer: false, why: '错误！高并发下目标模型已进入算力受限区，草稿串行生成与额外并行验证算力反而造成吞吐倒挂。', source: 'Roofline Speculative Analysis' },

    /* Chinchilla / LoRA / QK-Norm / SwiGLU / MTP / RAG / Eval (10) */
    { id: 'tf:core-01', domain: '规模定律', statement: 'Chinchilla 提出的 20 token/参数代表模型知识容量饱和上限，超过该比例再喂新数据必然导致过拟合。', answer: false, why: '错误！20 token/参数只是单次训练 FLOPs 最优解，不是容量上限；Llama 3 8B 在 15T 多样语料上过训练仍持续降损。', source: 'Llama 3 Technical Report' },
    { id: 'tf:core-02', domain: '微调适配', statement: 'LoRA 微调完成后可将 (α/r)·BA 权重增量直接合并回原始线性层 W₀，实现线上推理零额外延迟。', answer: true, why: '正确！线性映射可叠加 W_merged = W₀ + (α/r)·BA，合并后推理计算图与原基座完全一致，不增加任何算子耗时。', source: 'Hu et al., LoRA (2021)' },
    { id: 'tf:core-03', domain: '架构稳态', statement: 'Qwen3 与 Gemma-3 引入 QK-Norm 的核心作用是在点积前归一化 Q 与 K，抑制深网训练期注意力熵坍塌。', answer: true, why: '正确！QK-Norm 约束了点积 logits 动态范围，防止注意力退化为尖锐 one-hot 导致梯度消失或 Loss Spike。', source: 'Dehghani et al. / Qwen3' },
    { id: 'tf:core-04', domain: '架构组件', statement: '现代 SwiGLU 前馈层需要 W_gate、W_up、W_down 三个投影矩阵，为保参数量持平通常将中间维缩至 8d/3。', answer: true, why: '正确！传统 MLP 两个矩阵、中间维 4d（8d² 参数）；SwiGLU 三个矩阵，把中间维设为 ≈ 8d/3 即可保持总参数量 8d² 基本不变。', source: 'Shazeer, GLU Variants / Llama' },
    { id: 'tf:core-05', domain: '预训练范式', statement: '带 MTP（多词元预测）头的预训练模型在推理部署时必须保留所有 MTP 头，否则主干隐藏状态会崩溃。', answer: false, why: '错误！MTP 头挂载在主干之后，上线既可直接裁掉实现零额外开销，也可以复用为内置投机解码草稿头提速。', source: 'DeepSeek-V3 §2.2' },
    { id: 'tf:core-06', domain: '检索与智能体', statement: '针对专有报错码和型号编码查询，BM25 稀疏词面 + 稠密向量混合召回接精排，通常显著优于纯稠密向量检索。', answer: true, why: '正确！稠密向量长于语义泛化但对精确字符编码钝感，与 BM25 做 RRF 混合召回能精准补齐专有编码短板。', source: 'Production RAG Engineering' },
    { id: 'tf:core-07', domain: '评测方法', statement: '使用顶级闭源模型做 LLM-as-a-Judge 自动打分不存在系统性偏差，无需做 A/B 顺序对调校验。', answer: false, why: '错误！MT-Bench 已实证自动裁判存在显著位置偏好、冗长偏好（偏爱写得更长）与自我偏好，必须双向换位并配人工金标校准。', source: 'Zheng et al., MT-Bench (2023)' },
    { id: 'tf:core-08', domain: '架构稳态', statement: '相比原始 Transformer 的 Post-Norm，Pre-RMSNorm 在残差主干上保留了无缩放畸变的恒等梯度通路。', answer: true, why: '正确！Pre-Norm 使梯度沿主干残差直通底层，大幅缓解百层深网训练初期的梯度消失与 Warmup 敏感性。', source: 'Xiong et al., Pre-LN Transformer' },
    { id: 'tf:core-09', domain: '长上下文', statement: '在滑窗长文本流式推理中，直接丢弃序列最开头的 4 个词元 KV 缓存不会影响模型困惑度。', answer: false, why: '错误！Softmax 和为 1 约束使模型将多余注意力倾倒在初始词元（Attention Sink），丢弃开头数个 token 的 KV 会引发困惑度雪崩。', source: 'Xiao et al., StreamingLLM (2023)' },
    { id: 'tf:core-10', domain: '架构组件', statement: '混合线性注意力架构（如 3:1 Gated DeltaNet）之所以保留 25% 全注意力层，是为了用低 KV 代价兜底精确多跳检索。', answer: true, why: '正确！线性层定长状态存在信息容量上界，保留 25% 全局注意力锚点可兼顾 75% KV 削减与精确召回质量。', source: 'Qwen3-Next & Kimi Linear' }
  ];

  /* ============================================================================
     Modality 3: 24 Mental Engineering Estimation Drills (Mathematically Verified)
     ============================================================================ */

  var CALC_BANK = [
    { id: 'calc:01', domain: '显存心算', prompt: '一台 70B 参数稠密模型以 BF16（2 Bytes/param）加载，仅模型权重约占多少 GiB 显存？（1 GiB = 2³⁰ B）', choices: ['~65.2 GiB', '~130.4 GiB', '~260.8 GiB', '~70.0 GiB'], answerIdx: 1, formula: '70 × 10⁹ × 2 / 1024³ ≈ 130.39 GiB', why: '精确二进制换算系数为 10⁹ / 2³⁰ ≈ 0.9313，故 BF16 权重按 1.863 GiB/B 速算：70 × 1.863 ≈ 130.4 GiB。' },
    { id: 'calc:02', domain: '显存心算', prompt: 'DeepSeek-V3（671B 总参）以原生 FP8（1 Byte/param）存储全部权重，约需多少 GiB 显存？', choices: ['~335.5 GiB', '~624.9 GiB', '~1,250 GiB', '~34.5 GiB'], answerIdx: 1, formula: '671 × 10⁹ × 1 / 1024³ ≈ 624.92 GiB', why: 'MoE 常驻显存看总参 671B 而非 37B 激活参；FP8 按 0.9313 GiB/B 速算：671 × 0.9313 ≈ 624.9 GiB，刚好适配单机 8×80GB H100。' },
    { id: 'calc:03', domain: 'KV 压缩', prompt: '将 64 个 Q 头的标准 MHA 改造为 8 个 KV 头的 GQA，单 token KV Cache 体积压缩了多少倍？', choices: ['4×', '8×', '16×', '64×'], answerIdx: 1, formula: '压缩比 = n_q / n_kv = 64 / 8 = 8×', why: 'KV 缓存直接正比于 KV 头数 n_kv，从 64 头降至 8 头即压缩 8 倍，同时每组 8 个 Q 头复用 1 组 KV。' },
    { id: 'calc:04', domain: 'MLA 账本', prompt: 'DeepSeek-V3（61 层 MLA，每层 576 维，BF16）在 128K（131,072）上下文下，单路请求的 KV Cache 约占多少？', choices: ['2.14 GiB', '8.58 GiB', '30.50 GiB', '488.0 GiB'], answerIdx: 1, formula: '61 × (512 + 64) × 2 × 131,072 / 1024³ = 8.58 GiB', why: '单 token 全层仅 68.625 KiB；乘以 131,072 tokens 得 8.58 GiB，仅为同规格标准 MHA（488 GiB）的 1.76%。' },
    { id: 'calc:05', domain: 'MLA 账本', prompt: '若将 DeepSeek-V3 同规格（61 层、128 头、d_h=128、BF16）改为标准 MHA，128K 单路 KV 会膨胀到多少？', choices: ['61.0 GiB', '122.0 GiB', '244.0 GiB', '488.0 GiB'], answerIdx: 3, formula: '2 × 61 × 128 × 128 × 2 × 131,072 / 1024³ = 488.0 GiB', why: '单 token MHA 占 3.8125 MiB，乘以 128K 直接达到 488 GiB，单卡 80GB 根本放不下一条长序列。' },
    { id: 'calc:06', domain: 'Roofline', prompt: 'H100 SXM（FP16 峰值 989 TFLOPS，HBM 带宽 3.35 TB/s）的 FP16 理论算术强度拐点（Ridge Point）约是多少？', choices: ['~98 FLOPs/B', '~148 FLOPs/B', '~295 FLOPs/B', '~591 FLOPs/B'], answerIdx: 2, formula: 'AI* = 989 × 10¹² / (3.35 × 10¹²) ≈ 295.2 FLOPs/B', why: '低于 295 FLOPs/B 落在显存带宽受限区（Decode 常态），高于 295 才真正吃满 Tensor Core 算力（Prefill 常态）。' },
    { id: 'calc:07', domain: 'RoPE 维度', prompt: '主流大模型单注意力头维度 d_head = 128 时，1D RoPE 共有多少组独立的二维旋转频率 θᵢ？', choices: ['32 对', '64 对', '128 对', '256 对'], answerIdx: 1, formula: '频率对数 = d_head / 2 = 128 / 2 = 64 对', why: 'RoPE 每次把 2 个相邻或半切维度组成复平面二维向量旋转，因此 d=128 对应 64 个递减角频率。' },
    { id: 'calc:08', domain: 'KV 账本', prompt: 'Llama-3.3-70B（80 层、8 个 KV 头、d_h=128、BF16）单 token 的全层 KV Cache 精确是多少？', choices: ['160 KiB', '320 KiB', '640 KiB', '1,280 KiB'], answerIdx: 1, formula: '2 × 80 × 8 × 128 × 2 B = 327,680 B = 320 KiB', why: '熟记 70B-GQA8 单 token = 320 KiB 极其好用：每 32K 上下文恰好就是整整 10.0 GiB！' },
    { id: 'calc:09', domain: 'KV 账本', prompt: '承上题，Llama-3.3-70B（320 KiB/tok, BF16）在 32K（32,768）上下文下，单条请求的 KV 占用精确为？', choices: ['5.0 GiB', '10.0 GiB', '20.0 GiB', '40.0 GiB'], answerIdx: 1, formula: '320 KiB × 32,768 / (1024 × 1024) = 10.0 GiB', why: '320 × 32 / 1024 = 10 GiB。这直接解释了为什么 2×H100 跑 BF16 70B 余下 20 GiB KV 池刚上 3 路 32K 就 OOM。' },
    { id: 'calc:10', domain: '规模定律', prompt: '按 Chinchilla 算力最优法则（约 20 tokens/param），一台 70B 稠密模型对应的最优训练词元量是多少？', choices: ['350B tokens', '700B tokens', '1.4T tokens', '14T tokens'], answerIdx: 2, formula: 'D_opt ≈ 20 × 70B = 1,400B = 1.4T tokens', why: 'Chinchilla 70B 正是在 1.4T 词元上训练，击败了仅训 300B 词元的 280B Gopher。' },
    { id: 'calc:11', domain: '训练算力', prompt: '用近似公式 C ≈ 6·N·D 估算：训练一个 7B 稠密模型跑完 2T tokens 需要多少总 FLOPs？', choices: ['1.4 × 10²²', '4.2 × 10²²', '8.4 × 10²²', '1.68 × 10²³'], answerIdx: 2, formula: 'C ≈ 6 × (7×10⁹) × (2×10¹²) = 8.4 × 10²² FLOPs', why: '前向约 2ND、反向对激活与权重求导约 4ND，合计 6ND；若启用激活重计算（Checkpointing）则约 8ND。' },
    { id: 'calc:12', domain: '大词表显存', prompt: '词表 V = 152,064、批内总词元 B×S = 32,768 时，直接物化整张 FP32 Logits 矩阵需占用多少显存？', choices: ['~4.6 GiB', '~9.3 GiB', '~18.6 GiB', '~37.2 GiB'], answerIdx: 2, formula: '32,768 × 152,064 × 4 B / 1024³ ≈ 18.56 GiB', why: '仅前向 logits 就吃近 19 GiB，再加反向梯度近 37 GiB；这也是 Qwen3/Llama3 训练必备 Chunked Cross-Entropy 的原因。' },
    { id: 'calc:13', domain: '带宽吞吐', prompt: '单张 H100（有效 HBM 带宽按 2,500 GB/s 估）在 Batch=1 解码 7B BF16（~14 GB 权重）短对话，理论速度上限约？', choices: ['~45 tok/s', '~89 tok/s', '~178 tok/s', '~356 tok/s'], answerIdx: 2, formula: 'TPOT ≈ 14 / 2500 = 5.6 ms  ⇒  1000 / 5.6 ≈ 178 tok/s', why: 'Batch=1 处于绝对带宽受限区，吞吐上限近似等于「有效显存带宽 ÷ 单步搬运字节数」。' },
    { id: 'calc:14', domain: 'LoRA 参数', prompt: '对一个 4096 × 4096 的线性层施加秩 r = 16 的 LoRA（矩阵 A 与 B），新增可训练参数约占原层参数的？', choices: ['~0.39%', '~0.78%', '~1.56%', '~3.12%'], answerIdx: 1, formula: '(4096×16 + 16×4096) / 4096² = 32 / 4096 ≈ 0.781%', why: 'LoRA 仅训两个瘦长低秩矩阵，参数量不足原矩阵的 1%，因此优化器状态显存直降两个数量级。' },
    { id: 'calc:15', domain: 'MLA 压缩', prompt: 'DeepSeek-V3 单层 MLA 仅缓存 576 维，对比 128 头 MHA 单层 32,768 维（2×128×128），压缩倍率约为？', choices: ['16.0×', '32.0×', '56.89×', '128.0×'], answerIdx: 2, formula: '32,768 / (512 + 64) = 32,768 / 576 ≈ 56.89×', why: '压掉 98.24% 的 KV Cache 容量，等效于 GQA-2.25 的存储成本却保留 128 头计算表达力。' },
    { id: 'calc:16', domain: '混合架构', prompt: 'Qwen3-Next 与 Kimi Linear 采用「3 层线性状态 + 1 层全注意力」的 3:1 配比，相比纯全注意力削减了多少 KV 增长？', choices: ['25%', '50%', '75%', '90%'], answerIdx: 2, formula: '3 / (3 + 1) = 75% 层不再累积随长度增长的 KV Cache', why: '线性层状态尺寸恒定为 O(1)，只有 25% 全注意力层保留 KV Cache，长文显存立省 75%。' },
    { id: 'calc:17', domain: '数值稳定', prompt: 'FP16 最大正规数为 65,504，朴素 Softmax 在 logit 超过多少时直接触发 exp(x) = inf 上溢？', choices: ['~7.60', '~11.09', '~22.18', '~88.72'], answerIdx: 1, formula: 'ln(65,504) ≈ 11.0898', why: 'FP16 仅 5 位指数，最大仅 65,504，稍大一点的注意力分数就会立刻溢出，必须用 Safe Softmax 减最大值。' },
    { id: 'calc:18', domain: '数值稳定', prompt: 'BF16 拥有 8 位指数（最大约 3.39 × 10³⁸），其朴素 exp(x) 的上溢临界阈值约是多少？', choices: ['~11.09', '~44.36', '~88.72', '~709.78'], answerIdx: 2, formula: 'ln(3.39 × 10³⁸) ≈ 88.72', why: 'BF16 动态范围与 FP32 持平，但若所有元素都小于 −89 仍会发生全下溢 0/0 = NaN，同样离不开 Safe Softmax。' },
    { id: 'calc:19', domain: '训练显存', prompt: '用混合精度 AdamW（16 Bytes/param：FP16 权重+梯度+FP32 主权重与一二阶矩）全参训练 70B，静态显存约需？', choices: ['~260 GiB', '~521 GiB', '~1,043 GiB', '~2,086 GiB'], answerIdx: 2, formula: '70 × 10⁹ × 16 / 1024³ ≈ 1,043.1 GiB', why: '静态状态即超 1 TiB，还不算激活值！因此百亿级以上全参训练必须引入 ZeRO/FSDP 与 3D 并行切分。' },
    { id: 'calc:20', domain: '稀疏 MoE', prompt: 'DeepSeek-V3 总参 671B、单 token 激活 37B，其单步激活参数占比约为？', choices: ['~3.7%', '~5.5%', '~12.8%', '~27.7%'], answerIdx: 1, formula: '37 / 671 ≈ 5.51%', why: '仅激活 5.5% 参数就撑起 671B 知识容量，远低于早期 Mixtral 8×7B 的 27.7%。' },
    { id: 'calc:21', domain: '端侧量化', prompt: '一台 8B 轻量模型以 W4A16（0.5 Byte/param）量化加载，仅纯权重显存约占多少 GiB？', choices: ['~1.86 GiB', '~3.73 GiB', '~7.45 GiB', '~14.9 GiB'], answerIdx: 1, formula: '8 × 10⁹ × 0.5 / 1024³ ≈ 3.725 GiB', why: '不到 4 GiB 权重让 8B 模型能轻松塞进 8GB/12GB 消费级笔记本显卡甚至高端手机内存。' },
    { id: 'calc:22', domain: 'Roofline', prompt: 'H100 SXM 启用原生 FP8 Tensor Core（1,979 TFLOPS，HBM 3.35 TB/s）后，算术强度拐点翻倍至多少？', choices: ['~295 FLOPs/B', '~440 FLOPs/B', '~591 FLOPs/B', '~989 FLOPs/B'], answerIdx: 2, formula: '1,979 / 3.35 ≈ 590.7 FLOPs/B', why: '原生 FP8 算力翻倍而显存带宽不变，因此需更大并发才能吃满算力，同时低并发下权重搬运减半使解码提速近 2 倍。' },
    { id: 'calc:23', domain: '分页内存', prompt: 'PagedAttention 块大小设为 B_p = 16 tokens 时，单条序列末尾未填满块造成的平均内部碎片约为？', choices: ['~0.5 tokens', '~7.5 tokens', '~16.0 tokens', '~128 tokens'], answerIdx: 1, formula: '均匀分布下未满槽位均值 = (0 + 1 + … + 15) / 16 = 7.5 tokens', why: '单条请求无论多长，平均只浪费约 7.5 个 token 的 KV 槽位，千字对话显存利用率轻松超 96%。' },
    { id: 'calc:24', domain: 'MLA 账本', prompt: 'DeepSeek-V3 全部 61 层 MLA（每层缓存 576 维 BF16），单 token 的 KV 缓存体积精确约为？', choices: ['34.3 KiB', '68.6 KiB', '137.2 KiB', '244.0 KiB'], answerIdx: 1, formula: '61 × 576 × 2 B / 1024 = 70,272 / 1024 = 68.625 KiB', why: '68.6 KiB/tok 是架构面试最常考的基准常数之一，乘以 128K 就是 8.58 GiB。' }
  ];

  /* -------------------- Modality Deck Accessors & Smart Session Mixer -------------------- */

  function attachSrs(item) {
    return Object.assign({}, item, { srs: getCardState(item.id) });
  }

  function getContextDeck() {
    return buildContextDeck().map(attachSrs);
  }

  function getMergedTrueFalseBank() {
    var extra = (global.SQX_BUBEI_CORPUS_PACK && Array.isArray(global.SQX_BUBEI_CORPUS_PACK.trueFalse))
      ? global.SQX_BUBEI_CORPUS_PACK.trueFalse
      : [];
    var out = [];
    var seen = Object.create(null);
    var all = extra.concat(TRUE_FALSE_BANK);
    for (var i = 0; i < all.length; i++) {
      var it = all[i];
      if (!it || !it.id || seen[it.id]) continue;
      seen[it.id] = true;
      out.push(it);
    }
    return out;
  }

  function getMergedCalcBank() {
    var extra = (global.SQX_BUBEI_CORPUS_PACK && Array.isArray(global.SQX_BUBEI_CORPUS_PACK.mentalCalc))
      ? global.SQX_BUBEI_CORPUS_PACK.mentalCalc
      : [];
    var out = [];
    var seen = Object.create(null);
    var all = extra.concat(CALC_BANK);
    for (var i = 0; i < all.length; i++) {
      var it = all[i];
      if (!it || !it.id || seen[it.id]) continue;
      seen[it.id] = true;
      out.push(it);
    }
    return out;
  }

  function getTrueFalseDeck() {
    return getMergedTrueFalseBank().map(function (item) {
      return attachSrs(Object.assign({ kind: 'truefalse' }, item));
    });
  }

  function getCalcDeck() {
    return getMergedCalcBank().map(function (item) {
      return attachSrs(Object.assign({ kind: 'calc' }, item));
    });
  }

  function getMcqDeck() {
    var raw = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getQuizQuestions === 'function')
      ? global.SQX_NATIVE_DATA.getQuizQuestions('all')
      : [];
    return raw.map(function (q) {
      return attachSrs({
        id: 'mcq:' + q.id,
        rawQuizId: q.id,
        kind: 'mcq',
        domain: cleanNoTex(q.categoryLabel || q.topicLabel || '大模型真题'),
        badge: cleanNoTex(q.badge || ''),
        title: cleanNoTex(q.title || ''),
        q: cleanNoTex(q.q || ''),
        opts: (Array.isArray(q.opts) ? q.opts : []).map(cleanNoTex),
        a: Number.isInteger(q.a) ? q.a : 0,
        why: cleanNoTex(q.why || ''),
        difficulty: q.difficulty || 'medium',
        companyHex: q.companyHex || '#0071e3',
        linkedModelKey: q.linkedModelKey || '',
        linkedOperatorSlug: q.linkedOperatorSlug || ''
      });
    });
  }

  function getOralDeck() {
    var raw = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getInterviews === 'function')
      ? global.SQX_NATIVE_DATA.getInterviews('all')
      : [];
    return raw.map(function (iv) {
      return attachSrs({
        id: 'oral:' + iv.id,
        rawInterviewId: iv.id,
        kind: 'oral',
        title: cleanNoTex(iv.title || ''),
        prompt: cleanNoTex(iv.blindPrompt || iv.title || ''),
        rubricPoints: (Array.isArray(iv.rubricPoints) ? iv.rubricPoints : []).map(cleanNoTex),
        coreAnswer: cleanNoTex(iv.coreAnswer || ''),
        domain: cleanNoTex(iv.domainShort || iv.domainLabel || '核心面试'),
        domainId: iv.domain || 'arch',
        companies: Array.isArray(iv.companies) ? iv.companies.slice() : [],
        formula: cleanNoTex(iv.formula || ''),
        linkedModelKey: iv.linkedModelKey || '',
        linkedOperatorSlug: iv.linkedOperatorSlug || ''
      });
    });
  }

  function prioritizeBySrs(items) {
    var now = Date.now();
    var due = [];
    var fresh = [];
    var upcoming = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var s = it.srs || getCardState(it.id);
      if (s.reps > 0 && s.nextDueTs <= now) {
        due.push(it);
      } else if (s.reps === 0) {
        fresh.push(it);
      } else {
        upcoming.push(it);
      }
    }
    due.sort(function (a, b) { return (a.srs.nextDueTs || 0) - (b.srs.nextDueTs || 0); });
    upcoming.sort(function (a, b) { return (a.srs.nextDueTs || 0) - (b.srs.nextDueTs || 0); });
    return due.concat(fresh, upcoming);
  }

  function getMixedSession(mode, count) {
    var m = String(mode || 'smart').trim().toLowerCase();
    var n = Math.max(1, Math.min(40, Math.floor(Number(count) || 8)));

    if (m === 'context') return prioritizeBySrs(getContextDeck()).slice(0, n);
    if (m === 'truefalse') return prioritizeBySrs(getTrueFalseDeck()).slice(0, n);
    if (m === 'calc') return prioritizeBySrs(getCalcDeck()).slice(0, n);
    if (m === 'mcq') return prioritizeBySrs(getMcqDeck()).slice(0, n);
    if (m === 'oral') return prioritizeBySrs(getOralDeck()).slice(0, n);

    // Smart mode: interleave all 5 modalities harmoniously (prioritizing due reviews first)
    var pools = {
      context: prioritizeBySrs(getContextDeck()),
      truefalse: prioritizeBySrs(getTrueFalseDeck()),
      calc: prioritizeBySrs(getCalcDeck()),
      mcq: prioritizeBySrs(getMcqDeck()),
      oral: prioritizeBySrs(getOralDeck())
    };
    var order = ['context', 'truefalse', 'calc', 'mcq', 'oral', 'context', 'truefalse', 'mcq'];
    var ptr = { context: 0, truefalse: 0, calc: 0, mcq: 0, oral: 0 };
    var out = [];
    var guard = 0;

    while (out.length < n && guard < n * 6) {
      var slot = order[guard % order.length];
      guard += 1;
      var pool = pools[slot];
      if (pool && ptr[slot] < pool.length) {
        out.push(pool[ptr[slot]++]);
      }
    }
    return out;
  }

  function getModalityCounts() {
    return {
      context: buildContextDeck().length,
      truefalse: getMergedTrueFalseBank().length,
      calc: getMergedCalcBank().length,
      mcq: getMcqDeck().length,
      oral: getOralDeck().length
    };
  }

  /* ============================================================================
     12 Unlockable Achievements + Lab/Pomodoro Hooks
     ============================================================================ */

  function recordLabVisit(labId) {
    var id = String(labId || '').trim().toLowerCase();
    if (id && _meta.visitedLabs.indexOf(id) === -1) {
      _meta.visitedLabs.push(id);
      saveMeta();
      dispatchSrsEvents({ action: 'lab-visit', labId: id, count: _meta.visitedLabs.length });
    }
    return _meta.visitedLabs.slice();
  }

  function recordCompanyVisit(company) {
    var c = String(company || '').trim().toLowerCase();
    if (c && _meta.visitedCompanies.indexOf(c) === -1) {
      _meta.visitedCompanies.push(c);
      saveMeta();
      dispatchSrsEvents({ action: 'company-visit', company: c, count: _meta.visitedCompanies.length });
    }
    return _meta.visitedCompanies.slice();
  }

  function recordPomodoro(mins) {
    var m = Math.max(5, Math.min(120, Math.round(Number(mins) || 25)));
    _meta.pomodoroCount += 1;
    _meta.pomodoroMins += m;
    saveMeta();
    var today = ensureTodayDaily();
    today.mins = +(today.mins + m).toFixed(1);
    today.xp += 20;
    saveDaily();
    dispatchSrsEvents({ action: 'pomodoro', count: _meta.pomodoroCount, mins: m });
    return { count: _meta.pomodoroCount, totalMins: _meta.pomodoroMins };
  }

  function getAchievements() {
    var plan = getTodayPlan();
    var stats = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getStats === 'function')
      ? global.SQX_NATIVE_DATA.getStats()
      : {};
    var prog = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getProgress === 'function')
      ? global.SQX_NATIVE_DATA.getProgress()
      : { masteredIds: [], reviewIds: [] };
    var quizProg = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getQuizProgress === 'function')
      ? global.SQX_NATIVE_DATA.getQuizProgress()
      : { answered: {}, masteredQuizIds: [], totalAnswered: 0 };
    var commStats = (global.SQX_COMMUNITY && typeof global.SQX_COMMUNITY.getUserStats === 'function')
      ? global.SQX_COMMUNITY.getUserStats()
      : { postCount: 0, commentCount: 0 };

    // Compute fine-grained real metrics
    var cardIds = Object.keys(_cards);
    var totalSrsReps = 0;
    var contextMastered = 0;
    var tfMastered = 0;
    var mlaScore = 0;
    for (var i = 0; i < cardIds.length; i++) {
      var cid = cardIds[i];
      var rec = _cards[cid];
      if (!rec) continue;
      totalSrsReps += Number(rec.reps || 0);
      if (cid.indexOf('ctx:') === 0 && rec.stage >= 1) contextMastered += 1;
      if (cid.indexOf('tf:') === 0 && rec.stage >= 1) tfMastered += 1;
      if (/mla/i.test(cid) && rec.stage >= 1) mlaScore += 1;
    }

    var masteredList = Array.isArray(prog.masteredIds) ? prog.masteredIds : [];
    var opMasteredCount = 0;
    var companiesSeen = Object.create(null);
    var sevenCompanies = ['openai', 'anthropic', 'google', 'meta', 'deepseek', 'alibaba', 'xai'];

    for (var c0 = 0; c0 < _meta.visitedCompanies.length; c0++) {
      companiesSeen[_meta.visitedCompanies[c0]] = true;
    }

    for (var m = 0; m < masteredList.length; m++) {
      var mid = String(masteredList[m] || '');
      if (mid.indexOf('operator:') === 0) opMasteredCount += 1;
      if (/mla/i.test(mid)) mlaScore += 1;
      if (/gpt|openai|o1|o3/i.test(mid)) companiesSeen.openai = true;
      if (/claude|anthropic/i.test(mid)) companiesSeen.anthropic = true;
      if (/gemini|gemma|google/i.test(mid)) companiesSeen.google = true;
      if (/llama|meta/i.test(mid)) companiesSeen.meta = true;
      if (/deepseek/i.test(mid)) companiesSeen.deepseek = true;
      if (/qwen|alibaba/i.test(mid)) companiesSeen.alibaba = true;
      if (/grok|xai/i.test(mid)) companiesSeen.xai = true;
    }

    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var arRaw = global.localStorage.getItem('sqx_arena_solved');
        if (arRaw) {
          var arParsed = JSON.parse(arRaw);
          if (Array.isArray(arParsed)) opMasteredCount = Math.max(opMasteredCount, arParsed.length);
          else if (arParsed && typeof arParsed === 'object') {
            var arCnt = Object.keys(arParsed).filter(function (k) { return Boolean(arParsed[k]); }).length;
            opMasteredCount = Math.max(opMasteredCount, arCnt);
            if (arParsed['mla-absorb']) mlaScore += 2;
          }
        }
      }
    } catch (_) {}

    var sevenCount = 0;
    for (var s7 = 0; s7 < sevenCompanies.length; s7++) {
      if (companiesSeen[sevenCompanies[s7]]) sevenCount += 1;
    }

    var sandboxAnswered = 0;
    var qKeys = Object.keys(quizProg.answered || {});
    for (var qi = 0; qi < qKeys.length; qi++) {
      if (qKeys[qi].indexOf('sandbox:') === 0) sandboxAnswered += 1;
      if (/mla/i.test(qKeys[qi]) && quizProg.answered[qKeys[qi]] && quizProg.answered[qKeys[qi]].correct) {
        mlaScore += 1;
      }
    }

    var firstActions = totalSrsReps + Number(quizProg.totalAnswered || 0) + masteredList.length;
    var totalExercises = totalSrsReps + Number(quizProg.totalAnswered || 0);
    var communityActivity = Number(commStats.postCount || 0) * 3 + Number(commStats.commentCount || 0);
    var labCount = _meta.visitedLabs.length;
    var streakDays = Math.max(Number(plan.streakDays || 0), Number(stats.streakDays || 0));

    var rawDefs = [
      { id: 'first-string', name: '初拨丝弦', icon: 'spark', category: '启程', desc: '完成首次记忆评分、真题作答或卡片打卡', current: firstActions, target: 1 },
      { id: 'context-breaker', name: '语境破壁', icon: 'book', category: '记忆', desc: '在不背单词语境流中掌握 10 张核心概念卡', current: Math.max(contextMastered, _meta.modalityCounts.context || 0), target: 10 },
      { id: 'truth-eye', name: '真伪火眼', icon: 'bolt', category: '判断', desc: '答对 10 道 3 秒大模型架构真伪判断', current: Math.max(tfMastered, _meta.truefalseCorrect || 0), target: 10 },
      { id: 'first-operator', name: '算子首撕', icon: 'code', category: '手撕', desc: '通关或掌握第 1 道大模型核心手撕算子', current: opMasteredCount, target: 1 },
      { id: 'mla-master', name: 'MLA 精通', icon: 'layers', category: '架构', desc: '累计通过 3 项 MLA 语境卡、真伪判断或算子核验', current: mlaScore, target: 3 },
      { id: 'century-slayer', name: '百题斩', icon: 'trophy', category: '刷题', desc: '累计完成 100 次 SRS 记忆与真题实战练习', current: totalExercises, target: 100 },
      { id: 'note-creator', name: '笔记创作者', icon: 'pen', category: '社区', desc: '在技术社区发布 1 篇原创笔记或发表 3 条评论', current: communityActivity, target: 3 },
      { id: 'lab-explorer', name: '实验室探索者', icon: 'flask', category: '实验', desc: '动手体验 3 个交互原理实验室（分词/采样/注意力/显存）', current: labCount, target: 3 },
      { id: 'seven-labs', name: '七厂阅历', icon: 'globe', category: '图鉴', desc: '点亮 OpenAI、Anthropic、Google、Meta、DeepSeek、Qwen 与 xAI 七厂轨迹', current: sevenCount, target: 7 },
      { id: 'troubleshooter', name: '排障指挥官', icon: 'shield', category: '系统', desc: '完成 6 步生产级 OOM / 延迟 / 路由排障沙盘推演', current: sandboxAnswered, target: 6 },
      { id: 'seven-day-streak', name: '七日连弦', icon: 'flame', category: '习惯', desc: '连续 7 天保持每日碎片记忆或深度刷题打卡', current: streakDays, target: 7 }
    ];

    var unlockedBeforeMaster = 0;
    var badges = rawDefs.map(function (b) {
      var cur = Math.max(0, Math.floor(b.current));
      var pct = Math.min(100, Math.round((cur / Math.max(1, b.target)) * 100));
      var unlocked = cur >= b.target;
      if (unlocked) {
        unlockedBeforeMaster += 1;
        if (!_meta.unlockedAt[b.id]) {
          _meta.unlockedAt[b.id] = todayStr();
          saveMeta();
        }
      }
      return {
        id: b.id,
        name: b.name,
        icon: b.icon,
        category: b.category,
        desc: b.desc,
        current: cur,
        target: b.target,
        progress: pct,
        unlocked: unlocked,
        unlockedAt: _meta.unlockedAt[b.id] || null
      };
    });

    // 12th Badge: 满级宗师 (1500 XP or 8 unlocked badges)
    var xpPct = Math.min(100, Math.round((plan.xp / 1500) * 100));
    var badgePct = Math.min(100, Math.round((unlockedBeforeMaster / 8) * 100));
    var gmPct = Math.max(xpPct, badgePct);
    var gmUnlocked = plan.xp >= 1500 || unlockedBeforeMaster >= 8;
    if (gmUnlocked && !_meta.unlockedAt['grandmaster']) {
      _meta.unlockedAt['grandmaster'] = todayStr();
      saveMeta();
    }
    badges.push({
      id: 'grandmaster',
      name: '满级宗师',
      icon: 'crown',
      category: '殿堂',
      desc: '累计成长经验达到 1,500 XP 或同时点亮 8 枚核心勋章',
      current: Math.max(plan.xp, unlockedBeforeMaster),
      target: 1500,
      progress: gmPct,
      unlocked: gmUnlocked,
      unlockedAt: _meta.unlockedAt['grandmaster'] || null
    });

    return badges;
  }

  /* ============================================================================
     5-Dimension Custom Weekly Plan Generator
     Dimensions: role / dailyMins / weeks / focus / level
     ============================================================================ */

  var ROLE_LABELS = {
    beginner: '零基础入门',
    engineer: '工程与推理落地',
    researcher: '算法深研与架构',
    product: 'AI 产品与选型决策'
  };

  var FOCUS_LABELS = {
    all: '综合均衡',
    interview: '面试重点突击',
    arch: '核心架构拆解',
    serving: '推理加速与显存',
    arena: '算子手撕冲刺',
    rl: '后训练与推理 RL',
    product: '选型评测与 TCO'
  };

  var WEEK_THEMES_BY_ROLE = {
    beginner: ['语言表征与 Transformer 底层直觉', '对齐微调、推理模型与开放权重图谱', '推理显存账、RAG 检索与防污染评测', '情景综合演练与薄弱项复盘'],
    engineer: ['显存账本、Roofline 瓶颈与 PagedAttention', '核心算子手撕（SDPA / RoPE / GQA / MLA）', 'PD 分离、生产排障与 RAG/Agent 边界', '限时面试自测与高频错题复盘'],
    researcher: ['现代主干、MLA 矩阵吸收与混合线性注意力', 'Sparse MoE 路由、FP8 配方与核心算子手撕', 'GRPO / DAPO / GSPO 推理强化学习推导', '论文精读复盘与三轮算法模拟面试'],
    product: ['七家机构路线分叉与 312 榜单格局', '词元计费经济学、长窗缓存与慢思考预算', 'RAG/Agent 边界、安全护栏与回归评测门禁', '真实业务选型 TCO 案例推演与决策复盘']
  };

  function gatherRealPlanPools(role, focus) {
    var api = global.SQX_NATIVE_DATA;
    var roadmap = (api && typeof api.getRoadmaps === 'function') ? api.getRoadmaps(role) : null;
    var rmNodes = [];
    if (roadmap && Array.isArray(roadmap.stages)) {
      for (var s = 0; s < roadmap.stages.length; s++) {
        var st = roadmap.stages[s];
        if (st && Array.isArray(st.nodes)) {
          for (var ni = 0; ni < st.nodes.length; ni++) {
            rmNodes.push(st.nodes[ni]);
          }
        }
      }
    }

    var operators = (api && typeof api.getOperators === 'function') ? api.getOperators() : [];
    var interviews = (api && typeof api.getInterviews === 'function') ? api.getInterviews('all') : [];
    var deepModules = (api && typeof api.getDeepModules === 'function') ? api.getDeepModules() : [];
    var sandboxes = (api && typeof api.getCaseSandboxes === 'function') ? api.getCaseSandboxes() : [];
    var stories = (api && typeof api.getStories === 'function') ? api.getStories() : [];

    // Reorder interviews/operators slightly according to focus dimension
    if (focus === 'serving') {
      interviews = interviews.slice().sort(function (a, b) {
        return (b.domain === 'serving' ? 1 : 0) - (a.domain === 'serving' ? 1 : 0);
      });
    } else if (focus === 'rl') {
      interviews = interviews.slice().sort(function (a, b) {
        return (b.domain === 'posttrain' ? 1 : 0) - (a.domain === 'posttrain' ? 1 : 0);
      });
    } else if (focus === 'arch') {
      interviews = interviews.slice().sort(function (a, b) {
        return (b.domain === 'arch' ? 1 : 0) - (a.domain === 'arch' ? 1 : 0);
      });
    } else if (focus === 'product') {
      interviews = interviews.slice().sort(function (a, b) {
        return (b.domain === 'product' || b.domain === 'app' ? 1 : 0) - (a.domain === 'product' || a.domain === 'app' ? 1 : 0);
      });
    }

    return {
      rmNodes: rmNodes,
      operators: operators,
      interviews: interviews,
      deepModules: deepModules,
      sandboxes: sandboxes,
      stories: stories
    };
  }

  function hydratePlanDoneFlags(plan) {
    if (!plan || !Array.isArray(plan.weeks)) return plan;
    var doneSet = Object.create(null);
    for (var i = 0; i < _planCompletedIds.length; i++) doneSet[_planCompletedIds[i]] = true;
    var copy = Object.assign({}, plan, {
      weeks: plan.weeks.map(function (w) {
        return Object.assign({}, w, {
          days: (w.days || []).map(function (d) {
            return Object.assign({}, d, {
              tasks: (d.tasks || []).map(function (t) {
                return Object.assign({}, t, { done: Boolean(doneSet[t.id]) });
              })
            });
          })
        });
      })
    });
    return copy;
  }

  function generateWeeklyPlan(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var defaultRole = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getUserRole === 'function')
      ? global.SQX_NATIVE_DATA.getUserRole()
      : 'engineer';
    var role = ROLE_LABELS[cfg.role] ? cfg.role : (ROLE_LABELS[defaultRole] ? defaultRole : 'engineer');
    var dailyMins = Math.max(15, Math.min(180, Math.round(Number(cfg.dailyMins) || 45)));
    var weekCount = Math.max(1, Math.min(8, Math.round(Number(cfg.weeks) || 4)));
    var focus = FOCUS_LABELS[cfg.focus] ? cfg.focus : 'all';
    var level = cfg.level || 'intermediate';

    var pools = gatherRealPlanPools(role, focus);
    var themes = WEEK_THEMES_BY_ROLE[role] || WEEK_THEMES_BY_ROLE.engineer;

    var rmPtr = 0;
    var opPtr = 0;
    var ivPtr = 0;
    var dpPtr = 0;
    var sbPtr = 0;
    var stPtr = 0;

    var tasksPerDay = dailyMins >= 75 ? 4 : (dailyMins >= 40 ? 3 : 2);
    var planId = 'plan-' + role + '-' + weekCount + 'w-' + dailyMins + 'm-' + focus;
    var weeks = [];
    var totalTasks = 0;
    var totalMins = 0;

    var dayLabels = ['周一 · 新知建构', '周二 · 算子与实验', '周三 · 深水拆解', '周四 · 场景排障', '周五 · 面试盲测', '周六 · 综合实战', '周日 · 艾宾浩斯复盘'];

    for (var w = 1; w <= weekCount; w++) {
      var theme = themes[(w - 1) % themes.length];
      var days = [];
      for (var d = 1; d <= 7; d++) {
        var dayTasks = [];
        var dayMinsAccum = 0;
        var baseTaskId = 'pt-' + w + '-' + d + '-';

        // Slot 1: Daily Bubeidanci SRS mixed drill (always anchor daily memory retention)
        var srsMins = Math.min(15, Math.max(10, Math.round(dailyMins * 0.28)));
        dayTasks.push({
          id: baseTaskId + 'srs',
          label: d === 7 ? '艾宾浩斯周度总复习（清零本周到期卡片与错题）' : '手机/桌面智能混刷 8 题（语境卡 + 3秒真伪 + 心算）',
          type: 'srs',
          targetId: d === 7 ? 'smart' : (d % 2 === 1 ? 'context' : 'truefalse'),
          mins: srsMins
        });
        dayMinsAccum += srsMins;

        // Slot 2: Role-aligned primary deep task (roadmap / operator / deep module / story)
        if (dayTasks.length < tasksPerDay) {
          if ((focus === 'arena' || (role !== 'product' && d === 2)) && pools.operators.length) {
            var op = pools.operators[opPtr++ % pools.operators.length];
            var opM = Math.max(15, Math.round(dailyMins * 0.42));
            dayTasks.push({
              id: baseTaskId + 'op',
              label: '手撕算子 #' + String(op.no || 1).padStart(2, '0') + '：' + cleanNoTex(op.title),
              type: 'operator',
              targetId: op.slug,
              mins: opM
            });
            dayMinsAccum += opM;
          } else if (d === 3 && pools.deepModules.length) {
            var dp = pools.deepModules[dpPtr++ % pools.deepModules.length];
            var dpM = Math.max(15, Math.round(dailyMins * 0.42));
            dayTasks.push({
              id: baseTaskId + 'deep',
              label: '深水五层专题：' + cleanNoTex(dp.title),
              type: 'deep',
              targetId: dp.id,
              mins: dpM
            });
            dayMinsAccum += dpM;
          } else if (d === 4 && pools.sandboxes.length) {
            var sb = pools.sandboxes[sbPtr++ % pools.sandboxes.length];
            var sbM = Math.max(15, Math.round(dailyMins * 0.40));
            dayTasks.push({
              id: baseTaskId + 'sandbox',
              label: '生产排障沙盘：' + cleanNoTex(sb.title),
              type: 'sandbox',
              targetId: sb.id,
              mins: sbM
            });
            dayMinsAccum += sbM;
          } else if (pools.rmNodes.length) {
            var rn = pools.rmNodes[rmPtr++ % pools.rmNodes.length];
            var rnM = Math.max(15, Math.round(dailyMins * 0.40));
            dayTasks.push({
              id: baseTaskId + 'rm',
              label: '技能树节点：' + cleanNoTex(rn.title),
              type: 'roadmap',
              targetId: rn.id,
              mins: rnM
            });
            dayMinsAccum += rnM;
          }
        }

        // Slot 3: Interview oral drill or story reading
        if (dayTasks.length < tasksPerDay) {
          if ((focus === 'interview' || d === 5 || d === 6) && pools.interviews.length) {
            var iv = pools.interviews[ivPtr++ % pools.interviews.length];
            var ivM = Math.max(10, Math.round(dailyMins * 0.30));
            dayTasks.push({
              id: baseTaskId + 'iv',
              label: '闭卷口述面经：' + cleanNoTex(iv.title).slice(0, 32),
              type: 'interview',
              targetId: iv.id,
              mins: ivM
            });
            dayMinsAccum += ivM;
          } else if (pools.stories.length) {
            var st = pools.stories[stPtr++ % pools.stories.length];
            var stM = Math.max(10, Math.round(dailyMins * 0.28));
            dayTasks.push({
              id: baseTaskId + 'story',
              label: '精读研发故事 ' + st.id + '：' + cleanNoTex(st.title).slice(0, 26),
              type: 'story',
              targetId: st.id,
              mins: stM
            });
            dayMinsAccum += stM;
          }
        }

        // Slot 4 (for 75+ min daily budget): extra operator or interactive lab
        if (dayTasks.length < tasksPerDay) {
          if (d % 2 === 0 && pools.operators.length) {
            var op2 = pools.operators[opPtr++ % pools.operators.length];
            dayTasks.push({
              id: baseTaskId + 'op2',
              label: '加练手撕：' + cleanNoTex(op2.title).slice(0, 28),
              type: 'operator',
              targetId: op2.slug,
              mins: 20
            });
            dayMinsAccum += 20;
          } else {
            var labTargets = [
              { id: 'vram', name: '显存与带宽实验室实操算账' },
              { id: 'attention', name: '因果注意力掩码热力图实验' },
              { id: 'sampling', name: '温度与 Top-p 采样分布实验' },
              { id: 'tokenizer', name: 'BPE 中英文词元计费实验' }
            ];
            var lt = labTargets[(w + d) % labTargets.length];
            dayTasks.push({
              id: baseTaskId + 'lab',
              label: '原理实验室：' + lt.name,
              type: 'lab',
              targetId: lt.id,
              mins: 15
            });
            dayMinsAccum += 15;
          }
        }

        totalTasks += dayTasks.length;
        totalMins += dayMinsAccum;
        days.push({
          dayNo: (w - 1) * 7 + d,
          title: dayLabels[d - 1],
          mins: dayMinsAccum,
          tasks: dayTasks
        });
      }

      weeks.push({
        weekNo: w,
        theme: theme,
        days: days
      });
    }

    var plan = {
      id: planId,
      createdAt: todayStr(),
      config: {
        role: role,
        roleLabel: ROLE_LABELS[role],
        dailyMins: dailyMins,
        weeks: weekCount,
        focus: focus,
        focusLabel: FOCUS_LABELS[focus],
        level: level
      },
      summary: ROLE_LABELS[role] + ' · ' + weekCount + ' 周 × 每日 ' + dailyMins + ' 分钟（聚焦：' + FOCUS_LABELS[focus] + '），共编排 ' + totalTasks + ' 项可执行任务。',
      totalTasks: totalTasks,
      totalMins: totalMins,
      weeks: weeks
    };

    _savedPlan = plan;
    writeJson(SRS_PLAN_KEY, plan);
    dispatchSrsEvents({ action: 'plan-generated', planId: plan.id, totalTasks: totalTasks });
    return hydratePlanDoneFlags(plan);
  }

  function getSavedPlan() {
    return _savedPlan ? hydratePlanDoneFlags(_savedPlan) : null;
  }

  function getPlanProgress(plan) {
    var target = plan || _savedPlan;
    if (!target || !Array.isArray(target.weeks)) {
      return { completed: 0, total: 0, pct: 0, completedIds: _planCompletedIds.slice() };
    }
    var doneSet = Object.create(null);
    for (var i = 0; i < _planCompletedIds.length; i++) doneSet[_planCompletedIds[i]] = true;
    var total = 0;
    var completed = 0;
    for (var w = 0; w < target.weeks.length; w++) {
      var days = target.weeks[w].days || [];
      for (var d = 0; d < days.length; d++) {
        var tasks = days[d].tasks || [];
        for (var t = 0; t < tasks.length; t++) {
          total += 1;
          if (doneSet[tasks[t].id]) completed += 1;
        }
      }
    }
    return {
      completed: completed,
      total: total,
      pct: total > 0 ? Math.round((completed / total) * 100) : 0,
      completedIds: _planCompletedIds.slice()
    };
  }

  function togglePlanTask(taskId) {
    var tid = String(taskId || '').trim();
    if (!tid) return { taskId: '', done: false, progress: getPlanProgress() };
    var idx = _planCompletedIds.indexOf(tid);
    var done = false;
    if (idx !== -1) {
      _planCompletedIds.splice(idx, 1);
      done = false;
    } else {
      _planCompletedIds.push(tid);
      done = true;
      var today = ensureTodayDaily();
      today.xp += 15;
      today.totalDone += 1;
      saveDaily();
    }
    writeJson(SRS_PLAN_TASKS_KEY, _planCompletedIds);
    var prog = getPlanProgress();
    dispatchSrsEvents({ action: 'plan-task-toggle', taskId: tid, done: done, progress: prog });
    return { taskId: tid, done: done, progress: prog };
  }

  function exportPlanMarkdown(plan) {
    var p = hydratePlanDoneFlags(plan || _savedPlan);
    if (!p) return '# 三七弦定制学习周计划\n\n尚未生成计划，请先选择岗位、每日时长与周期生成。';
    var prog = getPlanProgress(p);
    var lines = [];
    lines.push('# 三七弦 · 定制大模型学习周计划');
    lines.push('');
    lines.push('- **目标方向**：' + p.config.roleLabel);
    lines.push('- **专注维度**：' + p.config.focusLabel);
    lines.push('- **时间投入**：' + p.config.weeks + ' 周 · 每日 ' + p.config.dailyMins + ' 分钟');
    lines.push('- **当前进度**：' + prog.completed + ' / ' + prog.total + '（' + prog.pct + '%）');
    lines.push('');
    for (var w = 0; w < p.weeks.length; w++) {
      var wk = p.weeks[w];
      lines.push('## 第 ' + wk.weekNo + ' 周 · ' + wk.theme);
      lines.push('');
      for (var d = 0; d < wk.days.length; d++) {
        var day = wk.days[d];
        lines.push('### Day ' + day.dayNo + ' · ' + day.title + '（约 ' + day.mins + ' 分钟）');
        for (var t = 0; t < day.tasks.length; t++) {
          var tk = day.tasks[t];
          lines.push('- [' + (tk.done ? 'x' : ' ') + '] ' + tk.label + '（' + tk.mins + ' min）');
        }
        lines.push('');
      }
    }
    return lines.join('\n');
  }

  /* -------------------- Public Export -------------------- */

  global.SQX_SRS = {
    STAGE_INTERVALS: STAGE_INTERVALS,
    STAGE_LABELS: STAGE_LABELS,
    getCardState: getCardState,
    recordRating: recordRating,
    getTodayPlan: getTodayPlan,
    getMixedSession: getMixedSession,
    getContextDeck: getContextDeck,
    getTrueFalseDeck: getTrueFalseDeck,
    getCalcDeck: getCalcDeck,
    getMcqDeck: getMcqDeck,
    getOralDeck: getOralDeck,
    getModalityCounts: getModalityCounts,
    getAchievements: getAchievements,
    recordLabVisit: recordLabVisit,
    recordCompanyVisit: recordCompanyVisit,
    recordPomodoro: recordPomodoro,
    generateWeeklyPlan: generateWeeklyPlan,
    getSavedPlan: getSavedPlan,
    togglePlanTask: togglePlanTask,
    getPlanProgress: getPlanProgress,
    exportPlanMarkdown: exportPlanMarkdown
  };
})(typeof window !== 'undefined' ? window : globalThis);
