/* ============================================================================
   三七弦原生移动端 v2 · Tab 1「今日」：今日前沿简报 + 今日三弦直觉脉冲 (mobile/swipe-deck.js)
   暴露契约：window.SQX_MOBILE_DECK = { mount(hostEl, opts) } -> { destroy(), refresh() }
   设计基调：Apple News Today × Things 3 × Brilliant（单手 3 分钟前沿脉搏 + 轻盈 3 卡直觉）
   依赖契约：SQX_NATIVE_DATA / SQX_BENCHMARKS_DATA / SQX_MATH / SQX_HAPTICS / SQX_DESK_QUEUE（均安全降级）
   ============================================================================ */
(function (root) {
  'use strict';

  const BATCH_SIZE = 3;

  const KICKER_LABELS = {
    dilemma: '架构直觉',
    interview: '大厂面经',
    operator: '算子要点',
  };

  /* 浅色 / 暗场感知等亮厂商圆点色表（复用全站七家专属色并兼容扩展机构） */
  const ORG_DOT_COLORS = {
    openai: ['#139271', '#34d399'],
    anthropic: ['#d4881a', '#f3b652'],
    google: ['#d1453d', '#f4776e'],
    meta: ['#0e84a2', '#3ecae8'],
    deepseek: ['#3961df', '#7ca0ff'],
    alibaba: ['#7048d6', '#ae8eff'],
    xai: ['#2b303a', '#e0e5ee'],
    moonshot: ['#1d4ed8', '#60a5fa'],
    zai: ['#0f766e', '#2dd4bf'],
    mistral: ['#d97706', '#fbbf24'],
    nvidia: ['#4d7c0f', '#a3e635'],
    minimax: ['#be185d', '#f472b6'],
    amazon: ['#b45309', '#fbbf24'],
    allenai: ['#b91c1c', '#f87171'],
    xiaomi: ['#c2410c', '#fb923c'],
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function haptic(method) {
    try {
      const h = root.SQX_HAPTICS;
      if (h && typeof h[method] === 'function') h[method]();
    } catch (_) {}
  }

  /* 稳定 32 位哈希（用于确定性抽取干扰项与 A/B 位置分布） */
  function hashStr(str) {
    const s = String(str || '');
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /* ==================== 数学公式与行内排版（零裸 TeX 守卫） ==================== */

  function normalizeLatexToMathText(raw) {
    let s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|mathcal|mathbb)\{([^{}]*)\}/g, '$1');
    for (let i = 0; i < 3 && /\\frac\{/.test(s); i++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)');
    }
    s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√($1)');
    const symMap = [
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
      [/\\left|\\right/g, ''],
      [/\\,|\\;|\\!/g, ' '],
    ];
    for (let i = 0; i < symMap.length; i++) {
      s = s.replace(symMap[i][0], symMap[i][1]);
    }
    return s;
  }

  function stripStrayScriptBraces(html) {
    let out = String(html || '');
    for (let pass = 0; pass < 3 && /[_^]\{/.test(out); pass++) {
      out = out
        .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
        .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    }
    return out;
  }

  function formatMathHtml(raw) {
    const cleaned = normalizeLatexToMathText(raw);
    if (!cleaned) return '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        return stripStrayScriptBraces(root.SQX_MATH.renderInline(cleaned));
      } catch (_) {}
    }
    return stripStrayScriptBraces(esc(cleaned));
  }

  /* ==================== 智能句界精炼（拒绝移动端文字墙） ==================== */

  function trimAtSentenceBoundary(raw, targetChars, hardCap) {
    let s = String(raw == null ? '' : raw)
      .replace(/\n张量契约[：:][\s\S]*$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!s) return '';
    if (s.length <= targetChars) return s;

    const parts = s.match(/[^。！？!?]+[。！？!?]?/g) || [s];
    /* 若整体为简洁 1–2 句且不超过硬上限（保留完整问句），原样展示 */
    if (hardCap && s.length <= hardCap && parts.length <= 2) {
      return s;
    }

    let acc = '';
    const graceLimit = targetChars + 10;
    for (let i = 0; i < parts.length; i++) {
      const next = (acc + parts[i]).trim();
      if (next.length <= graceLimit) {
        acc = next;
      } else {
        break;
      }
    }
    if (acc && acc.length >= Math.min(36, Math.floor(targetChars * 0.45))) {
      return acc;
    }

    /* 单句超长时按最近从句标点截断并补省略号，严禁截断在英文词或数字中间 */
    const slice = s.slice(0, targetChars);
    const minCut = Math.floor(targetChars * 0.55);
    const puncRe = /[；;，,。：:]/g;
    let lastPunc = -1;
    let m;
    while ((m = puncRe.exec(slice)) !== null) {
      if (m.index >= minCut) lastPunc = m.index;
    }
    let cut = lastPunc >= minCut ? slice.slice(0, lastPunc) : slice;
    cut = cut.replace(/[A-Za-z0-9_.-]+$/, function (tail) {
      return cut.length - tail.length >= minCut ? '' : tail;
    });
    return cut.replace(/[；;，,：:\s]+$/, '').trim() + '…';
  }

  /* ==================== 安全数据读取与桌面队列适配 ==================== */

  function getProgressSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getProgress === 'function') {
        const p = root.SQX_NATIVE_DATA.getProgress();
        return {
          masteredIds: Array.isArray(p && p.masteredIds) ? p.masteredIds : [],
          reviewIds: Array.isArray(p && p.reviewIds) ? p.reviewIds : [],
          streakDays: (p && Number(p.streakDays)) || 1,
          todayDone: (p && Number(p.todayDone)) || 0,
        };
      }
    } catch (_) {}
    return { masteredIds: [], reviewIds: [], streakDays: 1, todayDone: 0 };
  }

  function getDeckCardsSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDeckCards === 'function') {
        const list = root.SQX_NATIVE_DATA.getDeckCards('all');
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function markCardSafe(id, status) {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.markCard === 'function') {
        return root.SQX_NATIVE_DATA.markCard(id, status);
      }
    } catch (_) {}
    return getProgressSafe();
  }

  function getKbMapSafe() {
    const map = Object.create(null);
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModels === 'function') {
        const models = root.SQX_NATIVE_DATA.getModels() || [];
        for (let i = 0; i < models.length; i++) {
          if (models[i] && models[i].key) map[models[i].key] = models[i];
        }
      }
    } catch (_) {}
    return map;
  }

  function getFlagshipsSafe() {
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getFlagshipModels === 'function') {
        const list = root.SQX_NATIVE_DATA.getFlagshipModels();
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  /* ==================== Section 1：今日前沿 4 张精选简报 ==================== */

  function resolveOrgKey(orgIdOrName) {
    const s = String(orgIdOrName || '').trim().toLowerCase();
    if (!s) return '';
    if (ORG_DOT_COLORS[s]) return s;
    if (s.indexOf('openai') !== -1 || s.indexOf('gpt') === 0) return 'openai';
    if (s.indexOf('anthropic') !== -1 || s.indexOf('claude') !== -1) return 'anthropic';
    if (s.indexOf('google') !== -1 || s.indexOf('deepmind') !== -1 || s.indexOf('gemini') !== -1) return 'google';
    if (s.indexOf('meta') !== -1 || s.indexOf('llama') !== -1) return 'meta';
    if (s.indexOf('deepseek') !== -1) return 'deepseek';
    if (s.indexOf('alibaba') !== -1 || s.indexOf('qwen') !== -1 || s.indexOf('阿里') !== -1) return 'alibaba';
    if (s.indexOf('xai') !== -1 || s.indexOf('grok') !== -1) return 'xai';
    if (s.indexOf('moonshot') !== -1 || s.indexOf('kimi') !== -1 || s.indexOf('月之暗面') !== -1) return 'moonshot';
    if (s.indexOf('z.ai') !== -1 || s.indexOf('zhipu') !== -1 || s.indexOf('智谱') !== -1 || s.indexOf('glm') !== -1) return 'zai';
    if (s.indexOf('mistral') !== -1) return 'mistral';
    if (s.indexOf('nvidia') !== -1) return 'nvidia';
    if (s.indexOf('minimax') !== -1) return 'minimax';
    if (s.indexOf('amazon') !== -1) return 'amazon';
    if (s.indexOf('allenai') !== -1 || s === 'ai2') return 'allenai';
    if (s.indexOf('xiaomi') !== -1 || s.indexOf('小米') !== -1) return 'xiaomi';
    return '';
  }

  function resolveDotColors(orgIdOrName, fallbackHex) {
    const key = resolveOrgKey(orgIdOrName);
    if (key && ORG_DOT_COLORS[key]) return ORG_DOT_COLORS[key];
    return [fallbackHex || '#6e6e73', fallbackHex || '#989ca8'];
  }

  function formatShortOrg(orgObj, rawName) {
    const label = (orgObj && (orgObj.zh || orgObj.name)) || rawName || '前沿实验室';
    let clean = String(label).split('/')[0].trim();
    if (/^Alibaba Cloud$/i.test(clean)) clean = 'Alibaba';
    if (/^Google DeepMind$/i.test(clean)) clean = 'Google';
    if (/^Z\.ai\b/i.test(clean)) clean = '智谱';
    return clean;
  }

  function formatMonth(dt) {
    const s = String(dt || '').trim();
    const m = s.match(/^(\d{4}-\d{2})/);
    return m ? m[1] : s.slice(0, 7);
  }

  function formatCtxShort(ctxTokens) {
    const n = Number(ctxTokens) || 0;
    if (n <= 0) return '';
    if (n >= 950000) return Math.round(n / 1000000) + 'M 上下文';
    if (n >= 1024) {
      if (n % 1024 === 0) return (n / 1024) + 'K 上下文';
      return Math.round(n / 1000) + 'K 上下文';
    }
    return n + ' 上下文';
  }

  function cleanBriefSummary(rawZh, bm) {
    let s = String(rawZh || '').replace(/\s+/g, ' ').trim();
    if (s) {
      /* 剥离「xxx 于 2026-xx-xx 发布的」模板前缀，让核心洞察直接领跑首行 */
      s = s.replace(/^[^；。]*?于\s*\d{4}-\d{2}-\d{2}\s*发布的\s*/, '');
      /* 若后续紧跟重复的「闭源旗舰模型（1M 上下文）；」，且后文另有实质数据，则一并精炼 */
      const strippedLead = s.replace(
        /^(?:闭源旗舰|开放权重|开源权重|闭源|旗舰)模型(?:（[^）]*）)?[；;，,\s]*/,
        ''
      );
      if (strippedLead.length >= 14) {
        s = strippedLead;
      }
      s = s
        .replace(/^已核验第三方基准包括\s*ECI\s*综合能力指数\s*/, '核验基准：ECI ')
        .replace(/^已核验第三方基准包括\s*/, '核验基准：')
        .trim();
      return s;
    }

    /* 无中文摘要字段时，依据真实基准分拼装克制摘要 */
    const bits = [];
    if (bm && bm.s) {
      if (bm.s.eci && Number.isFinite(bm.s.eci.v)) bits.push('ECI ' + bm.s.eci.v.toFixed(1));
      if (bm.s.gpqa_diamond && Number.isFinite(bm.s.gpqa_diamond.v)) {
        bits.push('GPQA ' + bm.s.gpqa_diamond.v.toFixed(1) + '%');
      }
      if (bm.s.frontiermath && Number.isFinite(bm.s.frontiermath.v)) {
        bits.push('FrontierMath ' + bm.s.frontiermath.v.toFixed(1) + '%');
      }
    }
    if (bits.length > 0) {
      return '核验基准：' + bits.join('、') + '。';
    }
    return (bm && bm.dec ? bm.dec + '前沿架构模型。' : '前沿大语言模型最新评测样本。');
  }

  function shortAttnTag(attentionStr) {
    const s = String(attentionStr || '');
    if (/\bMLA\b/i.test(s)) return 'MLA';
    if (/DeltaNet/i.test(s)) return 'DeltaNet';
    if (/KDA/i.test(s)) return 'KDA';
    if (/Mamba/i.test(s)) return 'Mamba';
    if (/\bGQA\b/i.test(s)) return 'GQA';
    if (/\bMQA\b/i.test(s)) return 'MQA';
    if (/\bMHA\b/i.test(s)) return 'MHA';
    return '';
  }

  function makeBriefFromBenchmark(bm, orgs, kbByKey, metricOverride) {
    const orgObj = (orgs && bm.o && orgs[bm.o]) || null;
    const dotColors = resolveDotColors(bm.o || (orgObj && orgObj.name), orgObj && orgObj.hex);
    const eci = bm.s && bm.s.eci && Number.isFinite(bm.s.eci.v) ? bm.s.eci.v : null;
    const metric = metricOverride || (eci != null ? ('ECI ' + eci.toFixed(1)) : (bm.dec || '前沿'));
    const ctxText = formatCtxShort(bm.a && bm.a.ctx);
    const weightTag = bm.ow ? '开源权重' : '闭源旗舰';
    const footSpec = ctxText ? (ctxText + ' · ' + weightTag) : weightTag;
    const kbKey = (bm.kb && kbByKey[bm.kb]) ? bm.kb : (kbByKey[bm.k] ? bm.k : '');

    return {
      key: String(bm.k || ''),
      kbKey: kbKey,
      inKb: Boolean(kbKey),
      name: String(bm.n || bm.k || ''),
      org: formatShortOrg(orgObj, bm.o),
      month: formatMonth(bm.dt),
      dotLight: dotColors[0],
      dotDark: dotColors[1],
      metric: metric,
      summary: cleanBriefSummary(bm.zh, bm),
      footSpec: footSpec,
    };
  }

  function makeBriefFromFlagship(m) {
    const dotColors = resolveDotColors(m.company, m.companyHex);
    const attn = shortAttnTag(m.attention || m.layerMix);
    const metricParts = [];
    if (m.total && m.total !== '未公开') metricParts.push(m.total);
    if (attn) metricParts.push(attn);
    const metric = metricParts.length ? metricParts.join(' · ') : (m.decoderZh || '开源旗舰');
    const ctxStr = m.context && m.context !== '未公开' ? (m.context + ' 上下文') : '';
    const weightTag = m.isProprietary ? '闭源旗舰' : '开源权重';
    const footSpec = ctxStr ? (ctxStr + ' · ' + weightTag) : weightTag;

    return {
      key: String(m.key || ''),
      kbKey: String(m.key || ''),
      inKb: true,
      name: String(m.name || m.key || ''),
      org: formatShortOrg(null, m.company),
      month: formatMonth(m.date),
      dotLight: dotColors[0],
      dotDark: dotColors[1],
      metric: metric,
      summary: cleanBriefSummary(m.summary || m.detail || '', null),
      footSpec: footSpec,
    };
  }

  function buildFrontierBriefs() {
    const bd = root.SQX_BENCHMARKS_DATA;
    const kbByKey = getKbMapSafe();
    const flagships = getFlagshipsSafe();
    const cards = [];
    const seen = Object.create(null);

    function pushUnique(item) {
      if (!item || !item.key || seen[item.key]) return false;
      seen[item.key] = true;
      if (item.kbKey) seen[item.kbKey] = true;
      cards.push(item);
      return true;
    }

    if (bd && Array.isArray(bd.models) && bd.models.length > 0) {
      const models = bd.models;
      const orgs = bd.orgs || {};

      /* Card 1：综合榜第 1（ECI 最高） */
      const byEci = models.slice().sort(function (a, b) {
        const ae = a.s && a.s.eci && Number.isFinite(a.s.eci.v) ? a.s.eci.v : -1;
        const be = b.s && b.s.eci && Number.isFinite(b.s.eci.v) ? b.s.eci.v : -1;
        return be - ae;
      });
      if (byEci[0]) {
        pushUnique(makeBriefFromBenchmark(byEci[0], orgs, kbByKey));
      }

      /* Card 2：开源权重第 1 */
      const openLeader = byEci.find(function (m) {
        return Boolean(m.ow) && !seen[m.k];
      });
      if (openLeader) {
        pushUnique(makeBriefFromBenchmark(openLeader, orgs, kbByKey, '开源第 1'));
      }

      /* Card 3：最新发布（按 dt 倒序，优先具备完整中文简报与 ECI） */
      const byNewest = models.slice().sort(function (a, b) {
        const dCmp = String(b.dt || '').localeCompare(String(a.dt || ''));
        if (dCmp !== 0) return dCmp;
        const az = a.zh ? 1 : 0;
        const bz = b.zh ? 1 : 0;
        if (bz !== az) return bz - az;
        const ae = a.s && a.s.eci && Number.isFinite(a.s.eci.v) ? a.s.eci.v : -1;
        const be = b.s && b.s.eci && Number.isFinite(b.s.eci.v) ? b.s.eci.v : -1;
        return be - ae;
      });
      const newestPick = byNewest.find(function (m) {
        return !seen[m.k] && Boolean(m.dt) && (Boolean(m.zh) || (m.s && m.s.eci));
      }) || byNewest.find(function (m) {
        return !seen[m.k];
      });
      if (newestPick) {
        pushUnique(makeBriefFromBenchmark(newestPick, orgs, kbByKey));
      }
    }

    /* Card 4（及离线降级兜底）：经典旗舰架构锚点（DeepSeek V3 / Qwen3 Next 等） */
    for (let i = 0; i < flagships.length && cards.length < 4; i++) {
      if (!seen[flagships[i].key]) {
        pushUnique(makeBriefFromFlagship(flagships[i]));
      }
    }

    const rankedCount =
      (bd && bd.stats && Number(bd.stats.rankedModels)) ||
      (bd && Array.isArray(bd.models) && bd.models.length) ||
      0;

    return {
      rankedCount: rankedCount,
      cards: cards.slice(0, 4),
    };
  }

  /* ==================== Section 2：今日三弦卡片池与二选一提炼 ==================== */

  function hasValidChoices(card) {
    return (
      card &&
      Array.isArray(card.choices) &&
      card.choices.length >= 2 &&
      Number.isInteger(card.correctIdx) &&
      card.correctIdx >= 0 &&
      card.correctIdx < card.choices.length
    );
  }

  /* 将多选架构两难卡精炼为干净的二选一（1 个正解 + 1 个长度最均衡的强干扰项，A/B 位置按 ID 确定性均匀分布） */
  function distillBinaryChoices(card) {
    if (!hasValidChoices(card)) return null;
    const correctIdx = card.correctIdx;
    const correctText = String(card.choices[correctIdx] || '').trim();
    if (!correctText) return null;

    const distractors = [];
    for (let i = 0; i < card.choices.length; i++) {
      if (i === correctIdx) continue;
      const t = String(card.choices[i] || '').trim();
      if (!t) continue;
      distractors.push({
        origIdx: i,
        text: t,
        lenDiff: Math.abs(t.length - correctText.length),
      });
    }
    if (!distractors.length) return null;

    distractors.sort(function (a, b) {
      if (a.lenDiff !== b.lenDiff) return a.lenDiff - b.lenDiff;
      return a.origIdx - b.origIdx;
    });
    const topPoolCount = Math.min(2, distractors.length);
    const pickedDistractor = distractors[hashStr(card.id + ':dist') % topPoolCount];
    const correctFirst = (hashStr(card.id + ':pos') % 2) === 0;

    const items = correctFirst
      ? [
          { letter: 'A', text: correctText, isCorrect: true },
          { letter: 'B', text: pickedDistractor.text, isCorrect: false },
        ]
      : [
          { letter: 'A', text: pickedDistractor.text, isCorrect: false },
          { letter: 'B', text: correctText, isCorrect: true },
        ];

    return {
      items: items,
      correctPos: correctFirst ? 0 : 1,
    };
  }

  function buildPrioritizedPool() {
    const rawAll = getDeckCardsSafe();
    if (!rawAll.length) return [];

    const progress = getProgressSafe();
    const masteredSet = new Set(progress.masteredIds);

    const dilemmas = [];
    const interviews = [];
    const operators = [];

    for (let i = 0; i < rawAll.length; i++) {
      const c = rawAll[i];
      if (!c || !c.id || !c.prompt) continue;
      if (hasValidChoices(c)) {
        dilemmas.push(c);
      } else if (c.category === 'interview') {
        interviews.push(c);
      } else {
        operators.push(c);
      }
    }

    function unseenFirst(arr) {
      const unseen = [];
      const seen = [];
      for (let i = 0; i < arr.length; i++) {
        if (masteredSet.has(arr[i].id)) seen.push(arr[i]);
        else unseen.push(arr[i]);
      }
      return unseen.concat(seen);
    }

    const dList = unseenFirst(dilemmas);
    const iList = unseenFirst(interviews);
    const oList = unseenFirst(operators);

    /* 每组 3 题优先呈现「架构直觉 + 大厂面经 + 架构直觉」的轻快节奏 */
    const ordered = [];
    let di = 0;
    let ii = 0;
    while (di < dList.length || ii < iList.length) {
      if (di < dList.length) ordered.push(dList[di++]);
      if (ii < iList.length) ordered.push(iList[ii++]);
      if (di < dList.length) ordered.push(dList[di++]);
    }
    for (let oi = 0; oi < oList.length; oi++) {
      ordered.push(oList[oi]);
    }
    return ordered;
  }

  function sliceBatch(pool, offset, forceCardId) {
    if (!pool.length) return [];
    const batch = [];
    const used = Object.create(null);

    if (forceCardId) {
      const hit = pool.find(function (c) { return c.id === forceCardId; });
      if (hit) {
        batch.push(hit);
        used[hit.id] = true;
      }
    }

    const len = pool.length;
    const start = ((offset % len) + len) % len;
    for (let step = 0; step < len && batch.length < BATCH_SIZE; step++) {
      const c = pool[(start + step) % len];
      if (!used[c.id]) {
        used[c.id] = true;
        batch.push(c);
      }
    }
    return batch;
  }

  function inferModelKeyFromCard(card) {
    if (!card) return '';
    if (card.modelKey) return String(card.modelKey);
    const text = (String(card.title || '') + ' ' + String(card.prompt || '')).toLowerCase();
    if (text.indexOf('deepseek-v3') !== -1 || text.indexOf('deepseek v3') !== -1) return 'deepseek-v3';
    if (text.indexOf('qwen3') !== -1) return 'qwen3-next-80b-a3b';
    if (text.indexOf('llama-3') !== -1 || text.indexOf('llama 3') !== -1) return 'llama-3-8b';
    if (text.indexOf('llama-4') !== -1 || text.indexOf('llama 4') !== -1) return 'llama-4-maverick';
    if (text.indexOf('kimi') !== -1) return 'kimi-k2';
    if (text.indexOf('glm-5') !== -1) return 'glm-5-744b';
    return '';
  }

  function getKickerLabel(card) {
    if (!card) return '架构直觉';
    return KICKER_LABELS[card.category] || '架构直觉';
  }

  /* ==================== 主挂载入口 ==================== */

  function mount(hostEl, opts) {
    if (!hostEl) return null;
    const options = opts || {};

    if (typeof hostEl._sqxDeckDestroy === 'function') {
      try { hostEl._sqxDeckDestroy(); } catch (_) {}
    }

    const state = {
      briefs: buildFrontierBriefs(),
      pool: buildPrioritizedPool(),
      batchOffset: 0,
      batch: [],
      stepIdx: 0, // 0..2 为答题态，3 为本组完成态
      selectedPos: -1,
      revealed: false,
      recordedInBatch: Object.create(null),
      answeredCount: 0,
      localDeskSaved: new Set(),
      destroyed: false,
    };

    state.batch = sliceBatch(state.pool, state.batchOffset, null);

    hostEl.innerHTML =
      '<div class="sqx-m2-today">' +
        '<section class="sqx-m2-section sqx-m2-brief-sec" aria-label="今日前沿">' +
          '<div class="sqx-m2-sec-head">' +
            '<h2 class="sqx-m2-sec-title">今日前沿</h2>' +
            '<button type="button" class="sqx-m2-radar-link font-num" data-action="open-radar"></button>' +
          '</div>' +
          '<div class="sqx-m2-brief-rail" role="list"></div>' +
        '</section>' +
        '<section class="sqx-m2-section sqx-m2-pulse-sec" aria-label="今日三弦">' +
          '<div class="sqx-m2-sec-head">' +
            '<h2 class="sqx-m2-sec-title">今日三弦</h2>' +
            '<div class="sqx-m2-pulse-prog" aria-live="polite">' +
              '<span class="sqx-m2-dots" aria-hidden="true">' +
                '<i class="sqx-m2-dot" data-dot="0"></i>' +
                '<i class="sqx-m2-dot" data-dot="1"></i>' +
                '<i class="sqx-m2-dot" data-dot="2"></i>' +
              '</span>' +
              '<span class="sqx-m2-counter font-num" data-pulse-counter>1 / 3</span>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-m2-pulse-slot"></div>' +
        '</section>' +
      '</div>';

    const rootEl = hostEl.querySelector('.sqx-m2-today');
    const radarLinkBtn = rootEl.querySelector('[data-action="open-radar"]');
    const briefRailEl = rootEl.querySelector('.sqx-m2-brief-rail');
    const dotEls = Array.prototype.slice.call(rootEl.querySelectorAll('[data-dot]'));
    const counterEl = rootEl.querySelector('[data-pulse-counter]');
    const pulseSlotEl = rootEl.querySelector('.sqx-m2-pulse-slot');

    function isDeskSaved(cardId) {
      if (!cardId) return false;
      try {
        if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.has === 'function') {
          return Boolean(root.SQX_DESK_QUEUE.has(cardId));
        }
      } catch (_) {}
      return state.localDeskSaved.has(cardId);
    }

    function toggleDeskSaved(card) {
      if (!card || !card.id) return false;
      const payload = {
        id: card.id,
        kind: 'card',
        title: String(card.title || '').trim() || '直觉卡片',
        meta: getKickerLabel(card),
        modelKey: inferModelKeyFromCard(card),
      };
      try {
        if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.toggle === 'function') {
          root.SQX_DESK_QUEUE.toggle(payload);
        } else if (state.localDeskSaved.has(card.id)) {
          state.localDeskSaved.delete(card.id);
        } else {
          state.localDeskSaved.add(card.id);
        }
      } catch (_) {
        if (state.localDeskSaved.has(card.id)) state.localDeskSaved.delete(card.id);
        else state.localDeskSaved.add(card.id);
      }
      if (typeof options.onDeskQueueChange === 'function') {
        try { options.onDeskQueueChange(); } catch (_) {}
      }
      return isDeskSaved(card.id);
    }

    function renderBriefSection() {
      const ranked = state.briefs.rankedCount;
      if (radarLinkBtn) {
        radarLinkBtn.textContent = ranked > 0 ? (ranked + ' 榜 →') : '全部榜单 →';
      }
      if (!briefRailEl) return;
      const list = state.briefs.cards || [];
      briefRailEl.innerHTML = list.map(function (item, idx) {
        const orgLine = item.month ? (item.org + ' · ' + item.month) : item.org;
        return (
          '<button type="button" class="sqx-m2-brief-card" role="listitem" data-brief-idx="' + idx + '">' +
            '<div>' +
              '<div class="sqx-m2-brief-top">' +
                '<span class="sqx-m2-brief-org">' +
                  '<i class="sqx-m2-brief-dot" style="--dot-light:' + esc(item.dotLight) + ';--dot-dark:' + esc(item.dotDark) + '" aria-hidden="true"></i>' +
                  '<span class="sqx-m2-brief-org-txt">' + esc(orgLine) + '</span>' +
                '</span>' +
                '<span class="sqx-m2-brief-metric font-num">' + esc(item.metric) + '</span>' +
              '</div>' +
              '<h3 class="sqx-m2-brief-title">' + esc(item.name) + '</h3>' +
              '<p class="sqx-m2-brief-summary">' + formatMathHtml(item.summary) + '</p>' +
            '</div>' +
            '<div class="sqx-m2-brief-foot">' +
              '<span class="sqx-m2-brief-spec">' + esc(item.footSpec) + '</span>' +
              '<span class="sqx-m2-brief-chev" aria-hidden="true">›</span>' +
            '</div>' +
          '</button>'
        );
      }).join('');
    }

    function updatePulseHeader() {
      const total = Math.max(1, state.batch.length || BATCH_SIZE);
      const isDone = state.stepIdx >= state.batch.length;
      const shownNum = isDone ? total : (state.stepIdx + 1);

      if (counterEl) {
        counterEl.textContent = shownNum + ' / ' + total;
      }
      for (let i = 0; i < dotEls.length; i++) {
        const d = dotEls[i];
        d.style.display = i < total ? '' : 'none';
        d.classList.toggle('is-done', isDone || i < state.stepIdx);
        d.classList.toggle('is-current', !isDone && i === state.stepIdx);
      }
    }

    function buildConclusionMarkup(card, binary) {
      const verdictClass = binary
        ? (state.selectedPos === binary.correctPos ? ' is-ok' : ' is-miss')
        : '';
      const verdictLabel = binary
        ? (state.selectedPos === binary.correctPos ? '判断吻合 · 核心结论' : '真实工程取舍')
        : '核心结论';
      const trimmedBody = trimAtSentenceBoundary(card.answerBody || '', 140, 152);
      const hasFormula = Boolean(card.formula && String(card.formula).trim());
      const saved = isDeskSaved(card.id);
      const isLast = state.stepIdx >= state.batch.length - 1;

      return (
        '<div class="sqx-m2-conclusion">' +
          '<div class="sqx-m2-verdict-head' + verdictClass + '">' + esc(verdictLabel) + '</div>' +
          (trimmedBody
            ? '<p class="sqx-m2-answer-body">' + formatMathHtml(trimmedBody) + '</p>'
            : '') +
          (hasFormula
            ? '<div class="sqx-m2-formula-bar font-num">' + formatMathHtml(card.formula) + '</div>'
            : '') +
          '<div class="sqx-m2-actions">' +
            '<button type="button" class="sqx-m2-desk-btn' + (saved ? ' is-saved' : '') + '" data-action="toggle-desk" aria-pressed="' + (saved ? 'true' : 'false') + '">' +
              (saved ? '✓ 已加入电脑端' : '留给电脑深挖') +
            '</button>' +
            '<button type="button" class="sqx-m2-next-btn" data-action="next-card">' +
              (isLast ? '完成今日三弦' : '下一弦 →') +
            '</button>' +
          '</div>' +
        '</div>'
      );
    }

    function renderPulseCard() {
      updatePulseHeader();
      if (!pulseSlotEl) return;

      /* 无卡片兜底或本组 3 题完成态 */
      if (!state.batch.length || state.stepIdx >= state.batch.length) {
        const total = state.batch.length || BATCH_SIZE;
        const subText = state.answeredCount >= total
          ? ('本组 ' + total + ' 道直觉已计入连续记录')
          : (state.answeredCount > 0
              ? ('本组已完成 · 计入 ' + state.answeredCount + ' 道直觉记录')
              : '本组 3 道直觉已浏览完毕');

        pulseSlotEl.innerHTML =
          '<article class="sqx-m2-pulse-card is-complete">' +
            '<div class="sqx-m2-done-icon" aria-hidden="true">' +
              '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M20 6 9 17l-5-5"/>' +
              '</svg>' +
            '</div>' +
            '<h3 class="sqx-m2-done-title">今日三弦已完成</h3>' +
            '<p class="sqx-m2-done-sub">' + esc(subText) + '</p>' +
            '<div class="sqx-m2-done-actions">' +
              '<button type="button" class="sqx-m2-primary-pill" data-action="more-three">再练 3 题</button>' +
              '<button type="button" class="sqx-m2-pocket-link" data-action="open-pocket">去口袋速查</button>' +
            '</div>' +
          '</article>';
        return;
      }

      const card = state.batch[state.stepIdx];
      const binary = distillBinaryChoices(card);
      const kicker = getKickerLabel(card);
      const promptText = trimAtSentenceBoundary(card.prompt || '', 96, 126);

      let interactionHtml = '';
      if (binary) {
        interactionHtml =
          '<div class="sqx-m2-choices" role="group" aria-label="直觉二选一">' +
            binary.items.map(function (opt, pos) {
              let cls = 'sqx-m2-choice';
              let keyHtml = esc(opt.letter);
              if (state.revealed) {
                if (pos === binary.correctPos) {
                  cls += ' is-correct';
                  keyHtml = '✓';
                } else if (pos === state.selectedPos) {
                  cls += ' is-miss';
                } else {
                  cls += ' is-dim';
                }
              }
              return (
                '<button type="button" class="' + cls + '" data-choice-pos="' + pos + '"' + (state.revealed ? ' disabled' : '') + '>' +
                  '<span class="sqx-m2-choice-key">' + keyHtml + '</span>' +
                  '<span class="sqx-m2-choice-txt">' + formatMathHtml(opt.text) + '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>';
      } else if (!state.revealed) {
        interactionHtml =
          '<div class="sqx-m2-open-actions">' +
            '<button type="button" class="sqx-m2-primary-pill" data-action="reveal-open">看核心结论</button>' +
            '<button type="button" class="sqx-m2-skip-link" data-action="skip-card">跳过</button>' +
          '</div>';
      }

      pulseSlotEl.innerHTML =
        '<article class="sqx-m2-pulse-card" data-card-id="' + esc(card.id) + '">' +
          '<div class="sqx-m2-kicker">' + esc(kicker) + '</div>' +
          (card.title ? '<h3 class="sqx-m2-card-title">' + formatMathHtml(card.title) + '</h3>' : '') +
          (promptText ? '<p class="sqx-m2-card-prompt">' + formatMathHtml(promptText) + '</p>' : '') +
          interactionHtml +
          (state.revealed ? buildConclusionMarkup(card, binary) : '') +
        '</article>';
    }

    /* 原位平滑展开解析（不重播整张卡片入场动画） */
    function revealInPlace(card, binary) {
      const cardEl = pulseSlotEl && pulseSlotEl.querySelector('.sqx-m2-pulse-card');
      if (!cardEl) {
        renderPulseCard();
        return;
      }

      if (binary) {
        const btns = cardEl.querySelectorAll('[data-choice-pos]');
        for (let i = 0; i < btns.length; i++) {
          const btn = btns[i];
          const pos = Number(btn.getAttribute('data-choice-pos'));
          btn.disabled = true;
          btn.classList.remove('is-correct', 'is-miss', 'is-dim');
          const keyEl = btn.querySelector('.sqx-m2-choice-key');
          if (pos === binary.correctPos) {
            btn.classList.add('is-correct');
            if (keyEl) keyEl.textContent = '✓';
          } else if (pos === state.selectedPos) {
            btn.classList.add('is-miss');
          } else {
            btn.classList.add('is-dim');
          }
        }
      } else {
        const openActions = cardEl.querySelector('.sqx-m2-open-actions');
        if (openActions) openActions.remove();
      }

      const oldConclusion = cardEl.querySelector('.sqx-m2-conclusion');
      if (oldConclusion) oldConclusion.remove();

      cardEl.insertAdjacentHTML('beforeend', buildConclusionMarkup(card, binary));

      /* 窄高屏下轻柔确保操作按钮可见，不生硬跳滚 */
      const nextBtn = cardEl.querySelector('[data-action="next-card"]');
      if (nextBtn && typeof nextBtn.scrollIntoView === 'function') {
        requestAnimationFrame(function () {
          try {
            nextBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          } catch (_) {}
        });
      }
    }

    function recordCompletionOnce(card, status) {
      if (!card || !card.id || state.recordedInBatch[card.id]) return;
      state.recordedInBatch[card.id] = true;
      state.answeredCount += 1;
      markCardSafe(card.id, status || 'mastered');
      if (typeof options.onProgressChange === 'function') {
        try { options.onProgressChange(); } catch (_) {}
      }
    }

    function syncDeskButtonInPlace() {
      const card = state.batch[state.stepIdx];
      if (!card || !state.revealed || !pulseSlotEl) return;
      const btn = pulseSlotEl.querySelector('[data-action="toggle-desk"]');
      if (!btn) return;
      const saved = isDeskSaved(card.id);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.textContent = saved ? '✓ 已加入电脑端' : '留给电脑深挖';
    }

    function openRadarSafe(radarOpts) {
      if (typeof options.onOpenRadar === 'function') {
        options.onOpenRadar(radarOpts);
        return;
      }
      if (typeof options.onOpenModel === 'function') {
        const fallback = state.briefs.cards.find(function (c) { return c.inKb; });
        if (fallback) options.onOpenModel(fallback.kbKey || fallback.key);
      }
    }

    function openPocketSafe() {
      if (typeof options.onOpenPocket === 'function') {
        options.onOpenPocket();
        return;
      }
      if (typeof options.onOpenAtlas === 'function') {
        options.onOpenAtlas();
        return;
      }
      if (root.SQX_MOBILE_APP && typeof root.SQX_MOBILE_APP.openTab === 'function') {
        root.SQX_MOBILE_APP.openTab('atlas');
        return;
      }
      if (typeof options.onOpenRadar === 'function') {
        options.onOpenRadar();
        return;
      }
      try {
        const tabBtn = document.querySelector('[data-tab="atlas"], [data-tab="pocket"]');
        if (tabBtn && typeof tabBtn.click === 'function') tabBtn.click();
      } catch (_) {}
    }

    function onRootClick(e) {
      const target = e.target;
      if (!target || !target.closest) return;

      /* 1. 顶部「312 榜 →」 */
      if (target.closest('[data-action="open-radar"]')) {
        haptic('tick');
        openRadarSafe();
        return;
      }

      /* 2. 今日前沿简报卡点击 */
      const briefBtn = target.closest('[data-brief-idx]');
      if (briefBtn) {
        const idx = Number(briefBtn.getAttribute('data-brief-idx'));
        const item = state.briefs.cards[idx];
        if (!item) return;
        haptic('tick');
        if (item.inKb && typeof options.onOpenModel === 'function') {
          options.onOpenModel(item.kbKey || item.key);
        } else {
          openRadarSafe(item.key ? { key: item.key } : undefined);
        }
        return;
      }

      /* 3. 二选一架构直觉点击 */
      const choiceBtn = target.closest('[data-choice-pos]');
      if (choiceBtn && !state.revealed) {
        const card = state.batch[state.stepIdx];
        const binary = distillBinaryChoices(card);
        if (!card || !binary) return;
        const pos = Number(choiceBtn.getAttribute('data-choice-pos'));
        if (!Number.isInteger(pos) || pos < 0 || pos >= binary.items.length) return;

        state.selectedPos = pos;
        state.revealed = true;
        const isHit = pos === binary.correctPos;
        haptic(isHit ? 'pluck' : 'tick');
        recordCompletionOnce(card, isHit ? 'mastered' : 'review');
        revealInPlace(card, binary);
        return;
      }

      /* 4. 无选项卡：看核心结论 */
      if (target.closest('[data-action="reveal-open"]') && !state.revealed) {
        const card = state.batch[state.stepIdx];
        if (!card) return;
        state.revealed = true;
        haptic('pluck');
        recordCompletionOnce(card, 'mastered');
        revealInPlace(card, null);
        return;
      }

      /* 5. 无选项卡：跳过 */
      if (target.closest('[data-action="skip-card"]')) {
        haptic('tick');
        state.stepIdx += 1;
        state.selectedPos = -1;
        state.revealed = false;
        renderPulseCard();
        return;
      }

      /* 6. 留给电脑深挖 */
      if (target.closest('[data-action="toggle-desk"]')) {
        const card = state.batch[state.stepIdx];
        if (!card) return;
        haptic('tick');
        toggleDeskSaved(card);
        syncDeskButtonInPlace();
        return;
      }

      /* 7. 下一弦 / 完成今日三弦 */
      if (target.closest('[data-action="next-card"]')) {
        haptic('tick');
        state.stepIdx += 1;
        state.selectedPos = -1;
        state.revealed = false;
        renderPulseCard();
        return;
      }

      /* 8. 完成后再练 3 题（保持本轮稳定队列顺序，避免因重排跳过未学卡片） */
      if (target.closest('[data-action="more-three"]')) {
        haptic('pluck');
        if (!state.pool.length) state.pool = buildPrioritizedPool();
        state.batchOffset += BATCH_SIZE;
        state.batch = sliceBatch(state.pool, state.batchOffset, null);
        state.stepIdx = 0;
        state.selectedPos = -1;
        state.revealed = false;
        state.recordedInBatch = Object.create(null);
        state.answeredCount = 0;
        renderPulseCard();
        return;
      }

      /* 9. 完成后去口袋速查 */
      if (target.closest('[data-action="open-pocket"]')) {
        haptic('tick');
        openPocketSafe();
      }
    }

    function onDeskQueueSync() {
      if (!state.destroyed) syncDeskButtonInPlace();
    }

    rootEl.addEventListener('click', onRootClick);
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('sqx-desk-queue-change', onDeskQueueSync);
    }

    renderBriefSection();
    renderPulseCard();

    function refresh() {
      if (state.destroyed) return;
      state.briefs = buildFrontierBriefs();
      renderBriefSection();
      if (!state.batch.length) {
        state.pool = buildPrioritizedPool();
        state.batch = sliceBatch(state.pool, state.batchOffset, null);
        renderPulseCard();
      } else {
        updatePulseHeader();
        syncDeskButtonInPlace();
      }
    }

    function resetSession() {
      if (state.destroyed) return;
      state.batchOffset = 0;
      state.pool = buildPrioritizedPool();
      state.batch = sliceBatch(state.pool, 0, null);
      state.stepIdx = 0;
      state.selectedPos = -1;
      state.revealed = false;
      state.recordedInBatch = Object.create(null);
      state.answeredCount = 0;
      renderPulseCard();
    }

    function focusCard(cardId) {
      if (state.destroyed || !cardId) return;
      state.pool = buildPrioritizedPool();
      state.batch = sliceBatch(state.pool, state.batchOffset, String(cardId));
      state.stepIdx = 0;
      state.selectedPos = -1;
      state.revealed = false;
      state.recordedInBatch = Object.create(null);
      state.answeredCount = 0;
      renderPulseCard();
      if (pulseSlotEl && typeof pulseSlotEl.scrollIntoView === 'function') {
        try {
          pulseSlotEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } catch (_) {}
      }
    }

    function destroy() {
      if (state.destroyed) return;
      state.destroyed = true;
      rootEl.removeEventListener('click', onRootClick);
      if (typeof root.removeEventListener === 'function') {
        root.removeEventListener('sqx-desk-queue-change', onDeskQueueSync);
      }
      hostEl.innerHTML = '';
      hostEl._sqxDeckDestroy = null;
    }

    hostEl._sqxDeckDestroy = destroy;

    return {
      destroy: destroy,
      refresh: refresh,
      focusCard: focusCard,
      resetSession: resetSession,
    };
  }

  root.SQX_MOBILE_DECK = {
    mount: mount,
  };
})(window);
