/* ============================================================================
 * 三七弦 · 桌面端离线「知识体系与资料中心」全量阅读器 (desktop-library.js) v2.1
 * 导出契约：window.SQX_DESKTOP_LIBRARY = { mount(hostEl, api) }
 *           mount() 返回 { destroy, refresh, openSection, openStory }
 * 六大子视图（顶部 Apple Sequoia 分段控制器）：
 *   1. 技能树（4 角色 125 节点 + 全站总图 40 节点 · 勾选进度 + 机理/公式检视）
 *   2. 十关微课（10 关讲义 · 概念/公式卡/分步数值例题 + 底部内联微测）
 *   3. 研发故事（7 册 49 章 Apple Books 衬线阅读器 · A-/A+ + 内联交互问题卡）
 *   4. 论文与专栏（10 篇深度专栏 Markdown 阅读器 + 32 篇奠基论文检索与分代筛选）
 *   5. 定制课表（SQX_ATLAS_TIMELINE.mountPlanner · 五维画像定制周计划与导出）
 *   6. 排行与成就（SQX_ATLAS_TIMELINE.mountHallOfFame · 七阶丝弦榜与 12 枚成就）
 * ============================================================================ */
(function (root) {
  'use strict';

  var FONT_STEPS = [15, 16, 17, 18, 19, 20];
  var READER_FS_KEY = 'sqx_native_reader_fs_v1';
  var READER_PAPER_KEY = 'sqx_native_reader_paper_v1';
  var STORY_READ_KEY = 'sqx_native_stories_read_v1';
  var STORY_DILEMMA_KEY = 'sqx_native_story_dilemmas_v1';
  var ROADMAP_FALLBACK_KEY = 'sqx_native_roadmap_v1';

  var READER_PAPERS = [
    { id: 'warm', label: '暖宣', swatch: '#FAF6EE' },
    { id: 'porcelain', label: '精瓷', swatch: '#FFFFFF' },
    { id: 'night', label: '夜读', swatch: '#121318' }
  ];

  var ROLE_PILLS = [
    { id: 'researcher', label: '算法深研' },
    { id: 'engineer', label: '系统工程' },
    { id: 'beginner', label: '零基础' },
    { id: 'product', label: '产品决策' },
    { id: 'master', label: '全站总图' }
  ];

  var STORY_BOOKS = [
    { id: 'all', label: '全部 49', hex: '' },
    { id: 'openai', label: 'OpenAI', hex: '#139271' },
    { id: 'anthropic', label: 'Anthropic', hex: '#D4881A' },
    { id: 'google', label: 'Google', hex: '#D1453D' },
    { id: 'meta', label: 'Meta', hex: '#0E84A2' },
    { id: 'deepseek', label: 'DeepSeek', hex: '#3961DF' },
    { id: 'alibaba', label: 'Qwen', hex: '#7048D6' },
    { id: 'xai', label: 'xAI', hex: '#2B303A' }
  ];

  var BLOG_CATS = [
    { id: 'all', label: '全部' },
    { id: 'interview', label: '面经拆解' },
    { id: 'prep', label: '备战指南' },
    { id: 'engineering', label: '架构手记' },
    { id: 'changelog', label: '站点更新' }
  ];

  var PAPER_ERAS = [
    { id: 'all', label: '全部年份' },
    { id: 'early', label: '2017–2021 奠基' },
    { id: 'mid', label: '2022–2023 爆发' },
    { id: 'y2024', label: '2024 压缩与加速' },
    { id: 'frontier', label: '2025–2026 前沿' }
  ];

  var PAPER_TRACKS = [
    '全方向', '架构奠基', '预训练与规模', '微调与对齐', '推理与系统', '系统与智能体', '评测与基准'
  ];

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  /* -------------------- Escaping & Zero Raw TeX Math Pipeline -------------------- */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var MATH_SUB_PREFIX_RE = /(^|[^A-Za-z0-9_])(KV|kv|AI|BW|TPOT|TTFT|FFN|Cost|Acc|Ctx|Bytes|FLOPs|Mem|VRAM|Params|Tokens|TFLOPS|WGMMA|IO|Comm|Bubble|Waste|Score|Ratio|Eff|SNR|TCO|Core|Call|Obs|MHA|GQA|MLA|MQA|MoE|RoPE|RMS|KL|CE|PPO|GRPO|DPO|SFT|RL|TP|PP|DP|EP|CP|SP|Act|Opt)_([A-Za-z0-9]+)(?![A-Za-z0-9_])/g;

  function expandMacros(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s
      .replace(/c\u1d37V/g, 'c^{KV}')
      .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb)\{([^{}]*)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/√([A-Z]{2,4})\b/g, '√($1)')
      .replace(/([A-Za-z0-9)\]])\^\(([^()]{1,24})\)/g, '$1^{$2}')
      .replace(/([A-Za-z0-9)\]])\^([A-Z]{2,5}|nope|rope|pre|post|res|GSPO|MHA|GQA|MLA|KV)\b/g, '$1^{$2}')
      .replace(/([A-Za-z0-9)\]])\^([−\-][0-9]+)/g, '$1^{$2}')
      .replace(MATH_SUB_PREFIX_RE, function (m, lead, prefix, sub) {
        if ((prefix === 'KV' || prefix === 'kv') && /^(?:Cache|CACHE)$/.test(sub)) return m;
        return lead + prefix + '_{' + sub + '}';
      })
      .replace(/(^|[^A-Za-z0-9_])(max|min|rank)_([a-z0-9]{1,2})(?![A-Za-z0-9_])/g, '$1$2_{$3}')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\odot\b/g, '⊙')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq?\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\sim\b/g, '∼')
      .replace(/\\ll\b/g, '≪')
      .replace(/\\gg\b/g, '≫')
      .replace(/\\pm\b/g, '±')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\Rightarrow\b/g, '⇒')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\!|\\quad|\\qquad/g, ' ');
    return s;
  }

  function stripStrayBraces(html) {
    var out = String(html || '');
    for (var pass = 0; pass < 3; pass++) {
      if (!/[_^]\{|\\frac\{/.test(out)) break;
      out = out
        .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
        .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
        .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    }
    if (out.indexOf('^') !== -1) {
      out = out.replace(/(<[^>]+>)|\^([0-9TV⊤*]+)/g, function (m, tag, sup) {
        return tag ? tag : '<sup class="sqx-msup">' + sup + '</sup>';
      });
    }
    out = out
      .replace(/c<sup[^>]*>K<\/sup>V/g, '<span class="sqx-math-inline">c<sup class="sqx-msup">KV</sup></span>')
      .replace(/c\u1d37V/g, '<span class="sqx-math-inline">c<sup class="sqx-msup">KV</sup></span>')
      .replace(/(<span class="sqx-math-inline">c<sup[^>]*>KV<\/sup><\/span>)|c<sup class="sqx-msup">KV<\/sup>/g, function (m, wrapped) {
        return wrapped ? wrapped : '<span class="sqx-math-inline">c<sup class="sqx-msup">KV</sup></span>';
      });
    if (out.indexOf('√') !== -1) {
      out = out.replace(/(<span class="sqx-mrad">√<\/span>|<[^>]+>)|(√(?:\([^()<>\n]{1,40}\)|[A-Za-z0-9α-ωΑ-Ω̂̃]+(?:<(?:sub|sup)[^>]*>[^<]*<\/(?:sub|sup)>)?))/g, function (m, keep, rad) {
        return keep ? keep : '<span class="sqx-math-inline">' + rad + '</span>';
      });
    }
    return out;
  }

  function renderMathInline(raw) {
    var s = expandMacros(String(raw == null ? '' : raw).trim());
    s = s
      .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
      .replace(/\$([^$\n]*?(?:\\[A-Za-z]+|[_^]\{|[=+\-×·≤≥≈→]|O\()[^$\n]*?)\$/g, '$1');
    if (!s) return '';
    var html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        html = root.SQX_MATH.renderInline(s);
      } catch (_) {
        html = esc(s);
      }
    } else {
      html = esc(s);
    }
    return stripStrayBraces(html).replace(/([0-9A-Za-z)]+\s*\/\s*)(<span class="sqx-msqrt">[\s\S]*?<\/span>)/g, '<span class="sqx-math-inline">$1$2</span>');
  }

  function renderMathBlock(raw) {
    var s = expandMacros(String(raw == null ? '' : raw).trim());
    s = s.replace(/^\$\$|\$\$$/g, '').trim();
    if (!s) return '';
    var html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderBlock === 'function') {
      try {
        html = root.SQX_MATH.renderBlock(s);
      } catch (_) {
        html = renderMathInline(s);
      }
    } else {
      html = renderMathInline(s);
    }
    return stripStrayBraces(html).replace(/([0-9A-Za-z)]+\s*\/\s*)(<span class="sqx-msqrt">[\s\S]*?<\/span>)/g, '<span class="sqx-math-inline">$1$2</span>');
  }

  function haptic(name) {
    try {
      var h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h.playStringPluck === 'function') {
        if (name === 'commitOk' || name === 'know') { h.playStringPluck('know'); return; }
        if (name === 'commitReview' || name === 'review') { h.playStringPluck('fuzzy'); return; }
        if (name === 'flip' || name === 'pluck') { h.playStringPluck('reveal'); return; }
        if (name === 'tick') { h.playStringPluck('tap'); return; }
      }
      if (typeof h[name] === 'function') {
        h[name]();
      }
    } catch (_) {}
  }

  function isGlobalDarkTheme() {
    try {
      return document.documentElement && document.documentElement.dataset.theme === 'dark';
    } catch (_) {
      return false;
    }
  }

  /* -------------------- Local Persistence Helpers -------------------- */

  function readJsonStorage(key, fallback) {
    try {
      if (root.localStorage) {
        var raw = root.localStorage.getItem(key);
        if (raw) return JSON.parse(raw);
      }
    } catch (_) {}
    return fallback;
  }

  function writeJsonStorage(key, val) {
    try {
      if (root.localStorage) root.localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {}
  }

  function loadReaderFontSize() {
    var fs = Number(readJsonStorage(READER_FS_KEY, 17));
    if (!Number.isFinite(fs)) return 17;
    if (fs < FONT_STEPS[0]) return FONT_STEPS[0];
    if (fs > FONT_STEPS[FONT_STEPS.length - 1]) return FONT_STEPS[FONT_STEPS.length - 1];
    return FONT_STEPS.indexOf(fs) !== -1 ? fs : 17;
  }

  function loadReaderPaperMode() {
    var saved = readJsonStorage(READER_PAPER_KEY, '');
    if (saved === 'warm' || saved === 'porcelain' || saved === 'night') return saved;
    return isGlobalDarkTheme() ? 'night' : 'warm';
  }

  function estimateStoryReadMins(meta, content) {
    var wc = Number((meta && meta.wordCount) || 0);
    if (!wc && content && content.md) {
      wc = String(content.md).replace(/\s+/g, '').length;
    }
    if (!wc) return 8;
    return Math.max(3, Math.min(45, Math.round(wc / 380)));
  }

  function attachGlidingSeg(segEl, btnSel, prevGeomMap, segKey) {
    if (!segEl) return null;
    var sp = root.SQX_SPRING;
    var activeBtn = segEl.querySelector(btnSel + '.is-active');
    if (sp && typeof sp.attachGlidingPill === 'function') {
      try {
        segEl.classList.add('has-gliding-pill');
        var ctrl = sp.attachGlidingPill(segEl, btnSel, 'is-active');
        if (activeBtn && activeBtn.offsetWidth > 0) {
          var tLeft = activeBtn.offsetLeft;
          var tTop = activeBtn.offsetTop || 0;
          var tWidth = activeBtn.offsetWidth;
          var prevG = prevGeomMap && prevGeomMap[segKey];
          var pillNode = segEl.querySelector('.sqx-gliding-indicator');
          if (pillNode && prevG && (Math.abs(prevG.left - tLeft) > 0.5 || Math.abs(prevG.width - tWidth) > 0.5)) {
            pillNode.style.transition = 'none';
            pillNode.style.width = prevG.width + 'px';
            pillNode.style.transform = 'translate3d(' + prevG.left + 'px, ' + tTop + 'px, 0)';
            void pillNode.offsetWidth;
            requestAnimationFrame(function () {
              pillNode.style.transition = '';
              if (ctrl && typeof ctrl.sync === 'function') ctrl.sync(false);
            });
          } else if (ctrl && typeof ctrl.sync === 'function') {
            ctrl.sync(true);
          }
          if (prevGeomMap) prevGeomMap[segKey] = { left: tLeft, width: tWidth };
        }
        return ctrl;
      } catch (_) {
        segEl.classList.remove('has-gliding-pill');
      }
    }
    if (!activeBtn) return null;
    var ind = segEl.querySelector('.sqx-lib-seg-slider');
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'sqx-lib-seg-slider';
      ind.setAttribute('aria-hidden', 'true');
      segEl.insertBefore(ind, segEl.firstChild);
    }
    segEl.classList.add('has-gliding-pill');
    function sync(animate) {
      var cur = segEl.querySelector(btnSel + '.is-active');
      if (!cur) return;
      var targetLeft = cur.offsetLeft;
      var targetWidth = cur.offsetWidth;
      if (targetWidth <= 0) return;
      var prev = prevGeomMap && prevGeomMap[segKey];
      if (animate && prev && (Math.abs(prev.left - targetLeft) > 0.5 || Math.abs(prev.width - targetWidth) > 0.5)) {
        ind.style.transition = 'none';
        ind.style.width = prev.width + 'px';
        ind.style.transform = 'translate3d(' + prev.left + 'px, 0, 0)';
        void ind.offsetWidth;
        requestAnimationFrame(function () {
          ind.style.transition = '';
          ind.style.width = targetWidth + 'px';
          ind.style.transform = 'translate3d(' + targetLeft + 'px, 0, 0)';
        });
      } else {
        ind.style.transition = 'none';
        ind.style.width = targetWidth + 'px';
        ind.style.transform = 'translate3d(' + targetLeft + 'px, 0, 0)';
        requestAnimationFrame(function () { ind.style.transition = ''; });
      }
      if (prevGeomMap) prevGeomMap[segKey] = { left: targetLeft, width: targetWidth };
    }
    sync(true);
    return {
      update: function () { sync(true); },
      destroy: function () {}
    };
  }

  function loadReadStoriesSet() {
    var set = Object.create(null);
    var arr = readJsonStorage(STORY_READ_KEY, []);
    if (Array.isArray(arr)) {
      for (var i = 0; i < arr.length; i++) set[String(arr[i])] = true;
    }
    var d = root.SQX_NATIVE_DATA;
    if (d && typeof d.getProgress === 'function') {
      try {
        var m = d.getProgress().masteredIds || [];
        for (var j = 0; j < m.length; j++) {
          if (String(m[j]).indexOf('story:') === 0) set[String(m[j]).slice(6)] = true;
        }
      } catch (_) {}
    }
    return set;
  }

  function toggleStoryReadState(storyId) {
    var set = loadReadStoriesSet();
    var next = !set[storyId];
    if (next) set[storyId] = true;
    else delete set[storyId];
    writeJsonStorage(STORY_READ_KEY, Object.keys(set));
    var d = root.SQX_NATIVE_DATA;
    if (d && typeof d.markCard === 'function') {
      try { d.markCard('story:' + storyId, next ? 'mastered' : 'undo'); } catch (_) {}
    }
    return next;
  }

  function loadStoryDilemmas() {
    var obj = readJsonStorage(STORY_DILEMMA_KEY, {});
    return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : {};
  }

  function saveStoryDilemmaChoice(cardKey, choiceLetter) {
    var map = loadStoryDilemmas();
    map[cardKey] = choiceLetter;
    writeJsonStorage(STORY_DILEMMA_KEY, map);
    return map;
  }

  function loadReadPapersSet() {
    var set = Object.create(null);
    var d = root.SQX_NATIVE_DATA;
    if (d && typeof d.getProgress === 'function') {
      try {
        var m = d.getProgress().masteredIds || [];
        for (var i = 0; i < m.length; i++) {
          if (String(m[i]).indexOf('paper:') === 0) set[String(m[i]).slice(6)] = true;
        }
      } catch (_) {}
    }
    var arr = readJsonStorage('sqx_papers_read', []);
    if (Array.isArray(arr)) {
      for (var j = 0; j < arr.length; j++) set[String(arr[j])] = true;
    }
    return set;
  }

  function togglePaperReadState(paperId) {
    var set = loadReadPapersSet();
    var next = !set[paperId];
    if (next) set[paperId] = true;
    else delete set[paperId];
    writeJsonStorage('sqx_papers_read', Object.keys(set));
    var d = root.SQX_NATIVE_DATA;
    if (d && typeof d.markCard === 'function') {
      try { d.markCard('paper:' + paperId, next ? 'mastered' : 'undo'); } catch (_) {}
    }
    return next;
  }

  /* -------------------- Safe Data Accessors -------------------- */

  function getDataApi() {
    return root.SQX_NATIVE_DATA || null;
  }

  function getInitialRole() {
    var d = getDataApi();
    if (d && typeof d.getUserRole === 'function') {
      try {
        var r = d.getUserRole();
        if (r) return String(r);
      } catch (_) {}
    }
    return 'researcher';
  }

  function getRoadmapTrack(trackId) {
    var d = getDataApi();
    if (d && typeof d.getRoadmaps === 'function') {
      try {
        var tr = d.getRoadmaps(trackId);
        if (tr && Array.isArray(tr.stages) && tr.stages.length) return tr;
      } catch (_) {}
    }
    var rawMap = root.SQX_ROADMAP_DATA;
    var raw = rawMap && (rawMap[trackId] || rawMap.researcher || rawMap.master);
    if (!raw || !Array.isArray(raw.stages)) {
      return { trackId: trackId, trackLabel: trackId, subtitle: '', totalNodes: 0, stages: [] };
    }
    var total = 0;
    var stages = raw.stages.map(function (st, si) {
      var nodes = [];
      if (st.spine) nodes.push(Object.assign({ isSpine: true }, st.spine));
      ['leftBranches', 'rightBranches', 'branches', 'nodes'].forEach(function (field) {
        if (Array.isArray(st[field])) {
          for (var bi = 0; bi < st[field].length; bi++) {
            nodes.push(Object.assign({ isSpine: false }, st[field][bi]));
          }
        }
      });
      total += nodes.length;
      return {
        stageNo: st.stageNo || ('STAGE ' + String(si + 1).padStart(2, '0')),
        stageTitle: st.stageTitle || '',
        stageGoal: st.stageGoal || '',
        days: st.days || '',
        nodes: nodes
      };
    });
    return {
      trackId: trackId,
      trackLabel: raw.benchmarkLabel || trackId,
      subtitle: raw.treeSubtitle || '',
      totalNodes: total,
      stages: stages
    };
  }

  function getRoadmapCheckedMap() {
    var d = getDataApi();
    if (d && typeof d.getRoadmapProgress === 'function') {
      try {
        var rp = d.getRoadmapProgress();
        if (rp && rp.checkedMap) return rp.checkedMap;
      } catch (_) {}
    }
    var saved = readJsonStorage(ROADMAP_FALLBACK_KEY, []);
    var arr = Array.isArray(saved) ? saved : (saved && Array.isArray(saved.checkedIds) ? saved.checkedIds : []);
    var map = Object.create(null);
    for (var i = 0; i < arr.length; i++) map[String(arr[i])] = true;
    return map;
  }

  function toggleRoadmapNodeSafe(nodeId) {
    var d = getDataApi();
    if (d && typeof d.toggleRoadmapNode === 'function') {
      try { return d.toggleRoadmapNode(nodeId); } catch (_) {}
    }
    var map = getRoadmapCheckedMap();
    var next = !map[nodeId];
    if (next) map[nodeId] = true;
    else delete map[nodeId];
    writeJsonStorage(ROADMAP_FALLBACK_KEY, { checkedIds: Object.keys(map), updatedAt: Date.now() });
    return { checked: next, checkedMap: map };
  }

  function getJourneyList() {
    var d = getDataApi();
    var stages = [];
    if (d && typeof d.getJourneyStages === 'function') {
      try { stages = d.getJourneyStages() || []; } catch (_) { stages = []; }
    }
    var rawJourney = (root.SQX_DATA && Array.isArray(root.SQX_DATA.JOURNEY)) ? root.SQX_DATA.JOURNEY : [];
    var rawById = Object.create(null);
    for (var r = 0; r < rawJourney.length; r++) rawById[rawJourney[r].id] = rawJourney[r];

    var quizById = Object.create(null);
    if (d && typeof d.getQuizQuestions === 'function') {
      try {
        var qs = d.getQuizQuestions('journey') || [];
        for (var qi = 0; qi < qs.length; qi++) quizById[qs[qi].id] = qs[qi];
      } catch (_) {}
    }

    if (!stages.length && rawJourney.length) {
      stages = rawJourney.map(function (st, idx) {
        var sid = String(st.id || ('j' + (idx + 1)));
        var qArr = Array.isArray(st.quiz) ? st.quiz : [];
        return {
          id: sid,
          no: String(st.no || String(idx + 1).padStart(2, '0')),
          title: st.title || '',
          sub: st.sub || '',
          hue: st.hue || '#3961DF',
          intro: st.intro || '',
          blocks: Array.isArray(st.blocks) ? st.blocks : [],
          quizIds: qArr.map(function (_q, qIdx) { return 'journey:' + sid + '-' + (qIdx + 1); }),
          quizCount: qArr.length,
          masteredCount: 0
        };
      });
    }

    return stages.map(function (st) {
      var raw = rawById[st.id] || {};
      var quizList = [];
      var qIds = Array.isArray(st.quizIds) ? st.quizIds : [];
      var rawQuiz = Array.isArray(raw.quiz) ? raw.quiz : [];
      var totalQ = Math.max(qIds.length, rawQuiz.length);
      for (var i = 0; i < totalQ; i++) {
        var qid = qIds[i] || ('journey:' + st.id + '-' + (i + 1));
        var fromAdapter = quizById[qid];
        var fromRaw = rawQuiz[i];
        if (fromAdapter) {
          quizList.push({
            id: qid,
            q: fromAdapter.q,
            opts: fromAdapter.opts || [],
            a: Number.isInteger(fromAdapter.a) ? fromAdapter.a : 0,
            why: fromAdapter.why || ''
          });
        } else if (fromRaw) {
          quizList.push({
            id: qid,
            q: fromRaw.q || '',
            opts: Array.isArray(fromRaw.opts) ? fromRaw.opts : [],
            a: Number.isInteger(fromRaw.a) ? fromRaw.a : 0,
            why: fromRaw.why || ''
          });
        }
      }
      return Object.assign({}, st, {
        anchor: raw.anchor || null,
        quizItems: quizList
      });
    });
  }

  function getStoriesList() {
    var d = getDataApi();
    if (d && typeof d.getStories === 'function') {
      try {
        var list = d.getStories();
        if (Array.isArray(list) && list.length) return list;
      } catch (_) {}
    }
    var raw = (root.SQX_DATA && Array.isArray(root.SQX_DATA.STORIES)) ? root.SQX_DATA.STORIES : [];
    return raw.map(function (st) {
      var bookNo = parseInt(String(st.id || '1').split('-')[0], 10) || 1;
      return {
        bookNo: bookNo,
        bookName: st.company || '',
        company: String(st.company || '').toLowerCase(),
        companyHex: (d && typeof d.getCompanyHex === 'function') ? d.getCompanyHex(st.company) : '#3961DF',
        id: String(st.id || ''),
        title: st.title || '',
        year: Number(st.year || 0),
        tldr: st.tldr || '',
        wordCount: Number(st.wordCount || 0),
        questionCards: Number(st.questionCards || 3),
        modelIds: Array.isArray(st.modelIds) ? st.modelIds : [],
        prev: st.prev || null,
        next: st.next || null
      };
    });
  }

  function getStoryContentSafe(storyId) {
    var d = getDataApi();
    if (d && typeof d.getStoryContent === 'function') {
      try {
        var c = d.getStoryContent(storyId);
        if (c) return c;
      } catch (_) {}
    }
    var rawBody = (root.SQX_STORIES && root.SQX_STORIES[storyId]) || null;
    if (rawBody) {
      return {
        id: storyId,
        title: rawBody.title || storyId,
        tldr: rawBody.tldr || '',
        md: rawBody.md || '',
        dilemmas: []
      };
    }
    return null;
  }

  function getBlogPostsSafe() {
    var d = getDataApi();
    if (d && typeof d.getBlogPosts === 'function') {
      try {
        var list = d.getBlogPosts('all');
        if (Array.isArray(list) && list.length) return list;
      } catch (_) {}
    }
    var bd = root.SQX_BLOG_DATA;
    var catMap = (bd && bd.CATEGORY_MAP) || {};
    var raw = (bd && Array.isArray(bd.SEED_POSTS)) ? bd.SEED_POSTS : [];
    return raw.map(function (p) {
      return Object.assign({}, p, {
        categoryLabel: catMap[p.category] || p.category || '专栏'
      });
    });
  }

  function getPapersSafe() {
    var d = getDataApi();
    if (d && typeof d.getPapers === 'function') {
      try {
        var list = d.getPapers();
        if (Array.isArray(list) && list.length) return list;
      } catch (_) {}
    }
    var ld = root.SQX_LEARNING_DATA || root.LEARNING_DATA;
    return (ld && Array.isArray(ld.PAPERS)) ? ld.PAPERS.slice() : [];
  }

  function getRoadmapNodeCheckHints(trackId, nodeId) {
    var rawMap = root.SQX_ROADMAP_DATA;
    var tr = rawMap && rawMap[trackId];
    if (!tr || !Array.isArray(tr.stages)) return [];
    for (var s = 0; s < tr.stages.length; s++) {
      var st = tr.stages[s];
      var pool = [];
      if (st.spine) pool.push(st.spine);
      if (Array.isArray(st.leftBranches)) pool = pool.concat(st.leftBranches);
      if (Array.isArray(st.rightBranches)) pool = pool.concat(st.rightBranches);
      for (var i = 0; i < pool.length; i++) {
        if (pool[i] && pool[i].id === nodeId && Array.isArray(pool[i].checkHints)) {
          return pool[i].checkHints;
        }
      }
    }
    return [];
  }

  /* -------------------- Rich Markdown + Interactive ::: 问题卡 ::: Parser -------------------- */

  function renderInlineMarkdown(text) {
    var s = String(text == null ? '' : text);
    if (!s) return '';

    // 1. Protect inline code tokens first so snake_case code never gets math-formatted
    var codeSlots = [];
    s = s.replace(/`([^`\n]+)`/g, function (_m, code) {
      var idx = codeSlots.length;
      codeSlots.push('<code>' + esc(code) + '</code>');
      return '\u0000CODE' + idx + '\u0000';
    });

    // 2. Protect Markdown links [label](href)
    var linkSlots = [];
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_m, label, href) {
      var idx = linkSlots.length;
      var cleanHref = String(href || '').trim();
      var isInternal = cleanHref.indexOf('#/') === 0;
      if (isInternal) {
        linkSlots.push('<a href="' + esc(cleanHref) + '" data-lib-href="' + esc(cleanHref) + '">' + renderMathInline(label) + '</a>');
      } else {
        linkSlots.push('<a href="' + esc(cleanHref) + '" target="_blank" rel="noopener noreferrer">' + renderMathInline(label) + '</a>');
      }
      return '\u0000LINK' + idx + '\u0000';
    });

    // 3. Protect ==editorial highlight== & **bold** & *italic*
    var fmtSlots = [];
    s = s.replace(/==([^=\n]+?)==/g, function (_m, inner) {
      var idx = fmtSlots.length;
      fmtSlots.push('<mark class="sqx-lib-hl">' + renderMathInline(inner) + '</mark>');
      return '\u0000FMT' + idx + '\u0000';
    });
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, function (_m, inner) {
      var idx = fmtSlots.length;
      fmtSlots.push('<strong>' + renderMathInline(inner) + '</strong>');
      return '\u0000FMT' + idx + '\u0000';
    });
    s = s.replace(/\*([^*\n]+?)\*/g, function (_m, inner) {
      var idx = fmtSlots.length;
      fmtSlots.push('<em>' + renderMathInline(inner) + '</em>');
      return '\u0000FMT' + idx + '\u0000';
    });

    // 4. Math-sanitize remaining plain text
    var html = renderMathInline(s);

    // 5. Reference citation markers [1][2]
    html = html.replace(/\[(\d{1,2})\]/g, '<sup class="sqx-lib-ref-sup">[$1]</sup>');

    // 6. Restore protected tokens
    html = html.replace(/\u0000FMT(\d+)\u0000/g, function (_m, i) { return fmtSlots[Number(i)] || ''; });
    html = html.replace(/\u0000LINK(\d+)\u0000/g, function (_m, i) { return linkSlots[Number(i)] || ''; });
    html = html.replace(/\u0000CODE(\d+)\u0000/g, function (_m, i) { return codeSlots[Number(i)] || ''; });

    return html;
  }

  function parseDilemmaBlock(rawBody, storyId, cardIndex, savedChoices) {
    var parts = String(rawBody || '').split(/\r?\n---+\r?\n/);
    var front = (parts[0] || '').trim();
    var back = (parts.slice(1).join('\n\n') || '').trim();

    var frontLines = front.split(/\r?\n/);
    var title = '';
    var sitLines = [];
    var options = [];
    var currentOpt = null;

    for (var i = 0; i < frontLines.length; i++) {
      var line = frontLines[i].trim();
      if (!line) continue;
      if (!title && /^\*\*(.+?)\*\*$/.test(line)) {
        title = line.replace(/^\*\*|\*\*$/g, '').trim();
        continue;
      }
      var optMatch = line.match(/^\*\*([A-D])[\.、]\s*(.+?)\*\*$/);
      if (optMatch) {
        currentOpt = {
          letter: optMatch[1],
          title: optMatch[2].trim(),
          desc: []
        };
        options.push(currentOpt);
        continue;
      }
      if (currentOpt) {
        currentOpt.desc.push(line);
      } else {
        sitLines.push(line);
      }
    }

    var backLines = back.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var teamLine = '';
    var teamLetter = '';
    var analysisParas = [];
    for (var b = 0; b < backLines.length; b++) {
      if (!teamLine && /选了|选择/.test(backLines[b])) {
        teamLine = backLines[b].replace(/\*\*/g, '').trim();
        var lm = teamLine.match(/[:：]\s*([A-D])\b/);
        if (lm) teamLetter = lm[1];
      } else {
        analysisParas.push(backLines[b]);
      }
    }

    var cardKey = storyId + '::card-' + cardIndex;
    var picked = savedChoices[cardKey] || '';
    var revealed = Boolean(picked);
    var justRevealed = Boolean(savedChoices.__justRevealed === cardKey);

    var optsHtml = options.map(function (opt) {
      var cls = 'sqx-lib-dilemma-opt';
      if (revealed) {
        if (teamLetter && opt.letter === teamLetter) cls += ' is-team';
        else if (picked === opt.letter) cls += ' is-picked';
      }
      return '<button type="button" class="' + cls + '" data-lib-action="pick-dilemma" data-card-key="' + esc(cardKey) + '" data-letter="' + esc(opt.letter) + '" data-team-letter="' + esc(teamLetter) + '">' +
        '<span class="sqx-lib-dilemma-letter">' + esc(opt.letter) + '</span>' +
        '<div>' +
          '<div class="sqx-lib-dilemma-opt-title">' + renderInlineMarkdown(opt.title) + '</div>' +
          (opt.desc.length ? '<div class="sqx-lib-dilemma-opt-desc">' + renderInlineMarkdown(opt.desc.join(' ')) + '</div>' : '') +
        '</div>' +
      '</button>';
    }).join('');

    var stateLabel = !revealed
      ? '先选出你的工程判断（A/B/C），再揭晓真实取舍'
      : (picked === teamLetter
        ? ('你选了 ' + picked + ' · 与真实团队一致')
        : ('你选了 ' + picked + (teamLetter ? ' · 真实团队选了 ' + teamLetter : ' · 已揭晓真实取舍')));

    var revealHtml = revealed
      ? ('<div class="sqx-lib-dilemma-reveal' + (justRevealed ? ' is-animating' : '') + '">' +
          '<div class="sqx-lib-dilemma-verdict">' + renderInlineMarkdown(teamLine || '真实实验室工程取舍') + '</div>' +
          analysisParas.map(function (p) { return '<p>' + renderInlineMarkdown(p) + '</p>'; }).join('') +
        '</div>')
      : '';

    return '<section class="sqx-lib-dilemma' + (revealed ? ' is-revealed' : '') + '" data-dilemma-card="' + esc(cardKey) + '">' +
      '<div class="sqx-lib-dilemma-head">' +
        '<span class="sqx-lib-dilemma-badge">研发两难卡 0' + cardIndex + '</span>' +
        '<span class="sqx-lib-dilemma-state">' + esc(stateLabel) + '</span>' +
      '</div>' +
      (title ? '<h4 class="sqx-lib-dilemma-title">' + renderInlineMarkdown(title) + '</h4>' : '') +
      sitLines.map(function (p) { return '<p class="sqx-lib-dilemma-sit">' + renderInlineMarkdown(p) + '</p>'; }).join('') +
      '<div class="sqx-lib-dilemma-opts">' + optsHtml + '</div>' +
      revealHtml +
    '</section>';
  }

  function renderMarkdownDocument(mdRaw, opts) {
    var cfg = opts || {};
    var text = String(mdRaw || '').replace(/\r\n/g, '\n');
    if (!text.trim()) return '';

    // 1. Extract ::: 问题卡 ... ::: blocks into placeholders
    var dilemmaSlots = [];
    var cardCounter = 0;
    text = text.replace(/:::\s*问题卡[^\n]*\n([\s\S]*?)\n:::/g, function (_m, inner) {
      cardCounter += 1;
      var idx = dilemmaSlots.length;
      dilemmaSlots.push(parseDilemmaBlock(inner, cfg.storyId || 'story', cardCounter, cfg.savedDilemmas || {}));
      return '\n\n@@DILEMMA_' + idx + '@@\n\n';
    });

    // 2. Extract fenced code blocks ```lang\n...\n```
    var codeBlockSlots = [];
    text = text.replace(/```([A-Za-z0-9_-]*)\n([\s\S]*?)```/g, function (_m, _lang, code) {
      var idx = codeBlockSlots.length;
      codeBlockSlots.push('<pre><code>' + esc(String(code || '').replace(/\n$/, '')) + '</code></pre>');
      return '\n\n@@CODEBLOCK_' + idx + '@@\n\n';
    });

    // 3. Extract $$...$$ display math blocks
    var mathBlockSlots = [];
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, function (_m, expr) {
      var idx = mathBlockSlots.length;
      mathBlockSlots.push('<div class="sqx-lib-math-block">' + renderMathBlock(expr) + '</div>');
      return '\n\n@@MATHBLOCK_' + idx + '@@\n\n';
    });

    var lines = text.split('\n');
    var htmlParts = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Placeholders
      var dm = trimmed.match(/^@@DILEMMA_(\d+)@@$/);
      if (dm) { htmlParts.push(dilemmaSlots[Number(dm[1])] || ''); i++; continue; }
      var cm = trimmed.match(/^@@CODEBLOCK_(\d+)@@$/);
      if (cm) { htmlParts.push(codeBlockSlots[Number(cm[1])] || ''); i++; continue; }
      var mm = trimmed.match(/^@@MATHBLOCK_(\d+)@@$/);
      if (mm) { htmlParts.push(mathBlockSlots[Number(mm[1])] || ''); i++; continue; }

      // Horizontal rule
      if (/^---+$/.test(trimmed)) {
        htmlParts.push('<hr/>');
        i++;
        continue;
      }

      // Headings
      var hm = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        var lvl = hm[1].length;
        if (lvl === 1 && cfg.skipH1) {
          i++;
          continue;
        }
        var tag = lvl <= 2 ? 'h2' : 'h3';
        htmlParts.push('<' + tag + '>' + renderInlineMarkdown(hm[2]) + '</' + tag + '>');
        i++;
        continue;
      }

      // Markdown table
      if (trimmed.charAt(0) === '|' && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim())) {
        var headCells = trimmed.replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); });
        i += 2; // skip header + separator
        var bodyRows = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '|') {
          var rowCells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); });
          bodyRows.push(rowCells);
          i++;
        }
        var tbl = '<div class="sqx-lib-table-wrap"><table><thead><tr>' +
          headCells.map(function (c) { return '<th>' + renderInlineMarkdown(c) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
          bodyRows.map(function (row) {
            return '<tr>' + row.map(function (c) { return '<td>' + renderInlineMarkdown(c) + '</td>'; }).join('') + '</tr>';
          }).join('') +
          '</tbody></table></div>';
        htmlParts.push(tbl);
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(trimmed)) {
        var bqLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
          bqLines.push(lines[i].trim().replace(/^>\s?/, ''));
          i++;
        }
        htmlParts.push('<blockquote><p>' + renderInlineMarkdown(bqLines.join(' ')) + '</p></blockquote>');
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(trimmed)) {
        var ulItems = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i].trim())) {
          ulItems.push('<li>' + renderInlineMarkdown(lines[i].trim().replace(/^[-*+]\s+/, '')) + '</li>');
          i++;
        }
        htmlParts.push('<ul>' + ulItems.join('') + '</ul>');
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(trimmed)) {
        var olItems = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          olItems.push('<li>' + renderInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, '')) + '</li>');
          i++;
        }
        htmlParts.push('<ol>' + olItems.join('') + '</ol>');
        continue;
      }

      // Paragraph (accumulate contiguous plain lines)
      var paraLines = [];
      while (i < lines.length) {
        var cur = lines[i].trim();
        if (!cur || /^#{1,4}\s/.test(cur) || /^---+$/.test(cur) || /^>\s?/.test(cur) ||
            /^[-*+]\s+/.test(cur) || /^\d+\.\s+/.test(cur) || /^@@(DILEMMA|CODEBLOCK|MATHBLOCK)_/.test(cur) ||
            (cur.charAt(0) === '|' && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim()))) {
          break;
        }
        paraLines.push(cur);
        i++;
      }
      var joined = paraLines.join(' ');
      // Detect standalone display equation paragraph (cleaned by data-adapter from $$...$$)
      if (cfg.detectDisplayEq && /[=≈⇒]/.test(joined) && !/[。！？]/.test(joined) && joined.length <= 180 &&
          (/(?:Bytes|FLOPs|softmax|RMSNorm|concat|q̃|∑|∈|ℝ|KV|C_train)/i.test(joined) || /\s+\|\s+/.test(joined))) {
        htmlParts.push('<div class="sqx-lib-math-block">' + renderMathBlock(joined) + '</div>');
      } else {
        htmlParts.push('<p>' + renderInlineMarkdown(joined) + '</p>');
      }
    }

    return htmlParts.join('\n');
  }

  /* -------------------- Main Mount Factory -------------------- */

  function mount(hostEl, api) {
    if (!hostEl) {
      return {
        destroy: function () {},
        refresh: function () {},
        openSection: function () {},
        openStory: function () {}
      };
    }

    var safeApi = api && typeof api === 'object' ? api : {};
    var isDestroyed = false;
    var mountedSubView = null;
    var lazyLoadSeq = 0;
    var pillControllers = [];
    var segPrevGeom = Object.create(null);
    var storyScrollCleanup = null;

    function teardownPills() {
      for (var pi = 0; pi < pillControllers.length; pi++) {
        if (pillControllers[pi] && typeof pillControllers[pi].destroy === 'function') {
          try { pillControllers[pi].destroy(); } catch (_) {}
        }
      }
      pillControllers = [];
    }

    function teardownStoryScroll() {
      if (typeof storyScrollCleanup === 'function') {
        try { storyScrollCleanup(); } catch (_) {}
      }
      storyScrollCleanup = null;
    }

    function getTotalsSafe() {
      var d = getDataApi();
      if (d && typeof d.getDatasetTotals === 'function') {
        try {
          var t = d.getDatasetTotals();
          if (t && typeof t === 'object') return t;
        } catch (_) {}
      }
      return null;
    }

    function getDatasetsForSection(sec, edSub) {
      if (sec === 'roadmap' || sec === 'planner') return ['roadmap'];
      if (sec === 'stories') return ['stories'];
      if (sec === 'editorial') return (edSub === 'papers' || edSub === 'reference') ? [] : ['blog'];
      return [];
    }

    function getPendingDatasets(keys) {
      var d = getDataApi();
      if (!d || typeof d.ensureDataset !== 'function') return [];
      var missing = [];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var loaded = typeof d.isDatasetLoaded === 'function' ? Boolean(d.isDatasetLoaded(k)) : true;
        if (!loaded) missing.push(k);
      }
      return missing;
    }

    function renderLazyPlaceholder(sec) {
      var labelMap = {
        roadmap: '正在载入角色技能树（125 节点）…',
        stories: '正在载入 7 册 49 章研发故事…',
        editorial: '正在载入深度技术专栏与论文索引…',
        planner: '正在载入定制周课表与节点映射…'
      };
      return '<div class="sqx-lib-ext-fallback">' +
        '<div class="sqx-lib-empty">' +
          '<strong style="display:block;font-size:13.5px;color:var(--n-ink-1);margin-bottom:5px">' + esc(labelMap[sec] || '正在按需加载离线知识库…') + '</strong>' +
          '<span>首次切换将从本地离线数据包即时载入，随后零延迟切换</span>' +
        '</div>' +
      '</div>';
    }

    var st = {
      section: 'roadmap',       // 'roadmap' | 'journey' | 'stories' | 'editorial' | 'planner' | 'hall'
      roadmapRole: getInitialRole(),
      selectedNodeId: '',
      expandedHints: Object.create(null),
      journeySub: 'stages',     // 'stages' | 'scenarios'
      journeyStageId: 'j1',
      scenarioDomain: 'all',
      scenarioWrongOnly: false,
      storyBook: 'all',
      storySearch: '',
      storyId: '1-01',
      readerFs: loadReaderFontSize(),
      readerPaper: loadReaderPaperMode(),
      justRevealedDilemma: '',
      editorialSub: 'blog',     // 'blog' | 'papers' | 'reference'
      refSub: 'glossary',       // 'glossary' | 'formulas'
      refSearch: '',
      refCat: 'all',
      blogCat: 'all',
      blogSlug: '',
      paperSearch: '',
      paperEra: 'all',
      paperTrack: '全方向'
    };

    // Preserve scroll positions across incremental re-renders
    function captureScrolls() {
      var map = {};
      var nodes = hostEl.querySelectorAll('[data-scroll-id]');
      for (var i = 0; i < nodes.length; i++) {
        map[nodes[i].getAttribute('data-scroll-id')] = nodes[i].scrollTop;
      }
      return map;
    }

    function restoreScrolls(map, resetIds) {
      if (!map) return;
      var nodes = hostEl.querySelectorAll('[data-scroll-id]');
      for (var i = 0; i < nodes.length; i++) {
        var id = nodes[i].getAttribute('data-scroll-id');
        if (resetIds && resetIds[id]) {
          nodes[i].scrollTop = 0;
        } else if (typeof map[id] === 'number') {
          nodes[i].scrollTop = map[id];
        }
      }
    }

    function teardownSubView() {
      if (!mountedSubView) return;
      try {
        if (typeof mountedSubView === 'function') mountedSubView();
        else if (typeof mountedSubView.destroy === 'function') mountedSubView.destroy();
        else if (typeof mountedSubView.unmount === 'function') mountedSubView.unmount();
      } catch (_) {}
      mountedSubView = null;
    }

    function notifySectionChange() {
      if (typeof safeApi.onSectionChange === 'function') {
        try { safeApi.onSectionChange(st.section); } catch (_) {}
      }
    }

    function notifyToast(msg, toastOpts) {
      if (typeof safeApi.showToast === 'function') {
        try { safeApi.showToast(msg, toastOpts); } catch (_) {}
      }
    }

    function renderExtFallback(title, desc) {
      return '<div class="sqx-lib-ext-fallback">' +
        '<div class="sqx-lib-empty">' +
          '<strong style="display:block;font-size:14px;color:var(--n-ink-1);margin-bottom:6px">' + esc(title) + '</strong>' +
          '<span>' + esc(desc) + '</span>' +
        '</div>' +
      '</div>';
    }

    function handleJumpTask(task) {
      if (!task) return;
      if (typeof task === 'string') {
        var rawStr = task.trim();
        if (!rawStr) return;
        if (rawStr.indexOf('#/') === 0) {
          handleInternalHref(rawStr);
          return;
        }
        if (typeof safeApi.onJumpTask === 'function') {
          safeApi.onJumpTask(rawStr);
          return;
        }
        if (typeof safeApi.onJumpResource === 'function') {
          safeApi.onJumpResource(rawStr);
          return;
        }
        handleInternalHref(rawStr);
        return;
      }

      if (typeof task === 'object') {
        if (task.href || task.route) {
          handleInternalHref(String(task.href || task.route));
          return;
        }
        var kind = String(task.type || task.kind || task.mode || '').toLowerCase();
        var target = task.slug || task.modelKey || task.key || task.storyId || task.id || task.target || '';
        if (kind === 'story' || kind === 'stories' || kind === 'chapter') {
          openStory(task.storyId || target);
          return;
        }
        if (kind === 'journey') {
          openSection('journey', { stageId: task.stageId || target });
          return;
        }
        if (kind === 'roadmap' || kind === 'paths') {
          openSection('roadmap', { role: task.role });
          return;
        }
        if (kind === 'papers' || kind === 'reference') {
          openSection('papers');
          return;
        }
        if (kind === 'blog' || kind === 'editorial') {
          openSection('blog');
          return;
        }
        if (kind === 'planner' || kind === 'plan' || kind === 'schedule') {
          openSection('planner');
          return;
        }
        if (kind === 'hall' || kind === 'leaderboard' || kind === 'achievements') {
          openSection('hall');
          return;
        }
        if (kind === 'operator' || kind === 'op' || kind === 'arena') {
          if (target && typeof safeApi.selectOperator === 'function') safeApi.selectOperator(target);
          else if (typeof safeApi.setMode === 'function') safeApi.setMode('arena');
          return;
        }
        if (kind === 'model' || kind === 'kb' || kind === 'workbench') {
          if (target && typeof safeApi.selectModel === 'function') safeApi.selectModel(target);
          else if (typeof safeApi.setMode === 'function') safeApi.setMode('workbench');
          return;
        }
        if (kind === 'interview' || kind === 'flashcard' || kind === 'flashcards') {
          if (target && typeof safeApi.selectInterview === 'function') safeApi.selectInterview(target);
          else if (typeof safeApi.setMode === 'function') safeApi.setMode('flashcards');
          return;
        }
        if (kind === 'sandbox' || kind === 'sandboxes' || kind === 'case') {
          if (target && typeof safeApi.selectSandbox === 'function') safeApi.selectSandbox(target);
          else if (typeof safeApi.setMode === 'function') safeApi.setMode('sandboxes');
          return;
        }
        if (kind === 'deep' || kind === 'monograph' || kind === 'monographs' || kind === 'module') {
          if (target && typeof safeApi.selectDeepModule === 'function') safeApi.selectDeepModule(target);
          else if (typeof safeApi.setMode === 'function') safeApi.setMode('monographs');
          return;
        }
        if (kind === 'labs' || kind === 'lab' || kind === 'timeline' || kind === 'community' || kind === 'vram' || kind === 'overview') {
          if (typeof safeApi.setMode === 'function') safeApi.setMode(kind === 'lab' ? 'labs' : kind);
          return;
        }
        if (typeof safeApi.onJumpTask === 'function') {
          safeApi.onJumpTask(task);
          return;
        }
        if (typeof safeApi.onJumpResource === 'function') {
          safeApi.onJumpResource(task);
        }
      }
    }

    function handleInternalHref(href) {
      var h = String(href || '').trim();
      if (!h) return;
      haptic('pluck');
      if (h.indexOf('#/arena/') === 0) {
        var slug = h.slice('#/arena/'.length).split('?')[0];
        if (typeof safeApi.selectOperator === 'function') safeApi.selectOperator(slug);
        else if (typeof safeApi.setMode === 'function') safeApi.setMode('arena');
      } else if (h.indexOf('#/kb/') === 0 || h.indexOf('#/model/') === 0) {
        var mKey = h.replace(/^#\/(kb|model)\//, '').split('?')[0];
        if (typeof safeApi.selectModel === 'function') safeApi.selectModel(mKey);
        else if (typeof safeApi.setMode === 'function') safeApi.setMode('workbench');
      } else if (h.indexOf('#/deep/') === 0) {
        var dmId = h.slice('#/deep/'.length).split('?')[0];
        if (typeof safeApi.selectDeepModule === 'function') safeApi.selectDeepModule(dmId);
        else if (typeof safeApi.setMode === 'function') safeApi.setMode('workbench');
      } else if (h.indexOf('#/story/') === 0) {
        var sid = h.slice('#/story/'.length).split('?')[0];
        openStory(sid);
      } else if (h.indexOf('#/journey') === 0) {
        var sm = h.match(/stage=(j\d+)/);
        st.section = 'journey';
        if (sm) st.journeyStageId = sm[1];
        notifySectionChange();
        render({ resetScroll: { 'journey-pane': true } });
      } else if (h.indexOf('#/reference') === 0) {
        st.section = 'editorial';
        st.editorialSub = 'papers';
        notifySectionChange();
        render({ resetScroll: { 'papers-pane': true } });
      } else if (h.indexOf('#/planner') === 0) {
        st.section = 'planner';
        notifySectionChange();
        render();
      } else if (h.indexOf('#/leaderboard') === 0 || h.indexOf('#/hall') === 0) {
        st.section = 'hall';
        notifySectionChange();
        render();
      } else if (h.indexOf('#/labs') === 0) {
        if (typeof safeApi.setMode === 'function') safeApi.setMode('labs');
      } else if (h.indexOf('#/timeline') === 0) {
        if (typeof safeApi.setMode === 'function') safeApi.setMode('timeline');
      } else if (h.indexOf('#/community') === 0) {
        if (typeof safeApi.setMode === 'function') safeApi.setMode('community');
      } else if (h.indexOf('#/interviews') === 0) {
        if (typeof safeApi.setMode === 'function') safeApi.setMode('flashcards');
      } else if (h.indexOf('#/benchmarks') === 0) {
        if (typeof safeApi.setMode === 'function') safeApi.setMode('vram');
      } else if (h.indexOf('#/paths') === 0) {
        st.section = 'roadmap';
        notifySectionChange();
        render();
      } else if (typeof safeApi.setMode === 'function') {
        safeApi.setMode('workbench');
      }
    }

    /* ---------- Sub-View 1: 技能树 (4 Roles · 125 Nodes + Master) ---------- */

    function renderRoadmapView() {
      var track = getRoadmapTrack(st.roadmapRole);
      var checkedMap = getRoadmapCheckedMap();

      // Flatten all nodes in this track to compute completion & resolve selected node
      var allNodes = [];
      for (var s = 0; s < track.stages.length; s++) {
        var ns = track.stages[s].nodes || [];
        for (var n = 0; n < ns.length; n++) allNodes.push(ns[n]);
      }
      var doneCount = 0;
      var selectedNode = null;
      for (var i = 0; i < allNodes.length; i++) {
        if (checkedMap[allNodes[i].id]) doneCount++;
        if (allNodes[i].id === st.selectedNodeId) selectedNode = allNodes[i];
      }
      if (!selectedNode && allNodes.length) {
        selectedNode = allNodes[0];
        st.selectedNodeId = selectedNode.id;
      }

      var totalCount = allNodes.length || track.totalNodes || 0;
      var pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

      var rolePillsHtml = ROLE_PILLS.map(function (rp) {
        var trMeta = getRoadmapTrack(rp.id);
        var active = rp.id === st.roadmapRole;
        return '<button type="button" class="sqx-lib-pill' + (active ? ' is-active' : '') + '"' +
          ' data-lib-action="rm-role" data-role="' + esc(rp.id) + '">' +
          esc(rp.label) + ' <span style="opacity:0.72">' + (trMeta.totalNodes || 0) + '</span>' +
        '</button>';
      }).join('');

      var stagesHtml = track.stages.map(function (stage) {
        var nodes = stage.nodes || [];
        var spineNode = null;
        var branches = [];
        var stDone = 0;
        for (var ni = 0; ni < nodes.length; ni++) {
          if (checkedMap[nodes[ni].id]) stDone++;
          if (nodes[ni].isSpine && !spineNode) spineNode = nodes[ni];
          else branches.push(nodes[ni]);
        }

        function renderNodeRow(node, isSpine) {
          var isDone = Boolean(checkedMap[node.id]);
          var isSel = node.id === st.selectedNodeId;
          var cls = 'sqx-lib-node-row' + (isSpine ? ' is-spine' : '') + (isSel ? ' is-selected' : '') + (isDone ? ' is-done' : '');
          return '<div class="' + cls + '" data-lib-action="rm-select" data-node-id="' + esc(node.id) + '" role="button" tabindex="0">' +
            '<button type="button" class="sqx-lib-node-check' + (isDone ? ' is-done' : '') + '" data-lib-action="rm-toggle" data-node-id="' + esc(node.id) + '" aria-label="切换掌握状态" aria-pressed="' + (isDone ? 'true' : 'false') + '">' +
              (isDone ? '✓' : '') +
            '</button>' +
            '<div class="sqx-lib-node-main">' +
              '<div class="sqx-lib-node-top">' +
                (node.code ? '<span class="sqx-lib-node-code">' + esc(node.code) + '</span>' : '') +
                '<span class="sqx-lib-node-title">' + renderMathInline(node.title) + '</span>' +
              '</div>' +
              (node.sub ? '<span class="sqx-lib-node-sub">' + renderMathInline(node.sub) + '</span>' : '') +
            '</div>' +
            '<div class="sqx-lib-node-badges">' +
              (isSpine ? '<span class="sqx-lib-tag is-spine">主干</span>' : '') +
              (node.depth ? '<span class="sqx-lib-tag">' + esc(node.depth) + '</span>' : '') +
            '</div>' +
          '</div>';
        }

        return '<article class="sqx-lib-stage-card">' +
          '<div class="sqx-lib-stage-head">' +
            '<div class="sqx-lib-stage-title-row">' +
              '<span class="sqx-lib-stage-no">' + esc(stage.stageNo) + '</span>' +
              '<h3 class="sqx-lib-stage-title">' + renderMathInline(stage.stageTitle) + '</h3>' +
            '</div>' +
            '<div class="sqx-lib-stage-meta">' +
              (stage.days ? '<span>' + esc(stage.days) + '</span>' : '') +
              '<span>' + stDone + ' / ' + nodes.length + '</span>' +
            '</div>' +
          '</div>' +
          (stage.stageGoal ? '<p class="sqx-lib-stage-goal">' + renderMathInline(stage.stageGoal) + '</p>' : '') +
          (spineNode ? renderNodeRow(spineNode, true) : '') +
          (branches.length ? '<div class="sqx-lib-branch-grid">' + branches.map(function (b) { return renderNodeRow(b, false); }).join('') + '</div>' : '') +
        '</article>';
      }).join('');

      // Right inspector pane for selected node
      var inspectorHtml = '';
      if (selectedNode) {
        var selDone = Boolean(checkedMap[selectedNode.id]);
        var hints = getRoadmapNodeCheckHints(st.roadmapRole, selectedNode.id);
        var checks = Array.isArray(selectedNode.masteryChecks) ? selectedNode.masteryChecks : [];
        var pitfalls = Array.isArray(selectedNode.pitfalls) ? selectedNode.pitfalls : [];
        var resources = Array.isArray(selectedNode.resources) ? selectedNode.resources : [];
        var tags = Array.isArray(selectedNode.tags) ? selectedNode.tags : [];

        inspectorHtml =
          '<div class="sqx-lib-insp-head">' +
            '<div class="sqx-lib-insp-tags">' +
              (selectedNode.code ? '<span class="sqx-lib-tag is-spine">' + esc(selectedNode.code) + '</span>' : '') +
              (selectedNode.depth ? '<span class="sqx-lib-tag">' + esc(selectedNode.depth) + '</span>' : '') +
              (selectedNode.kind ? '<span class="sqx-lib-tag">' + esc(selectedNode.kind) + '</span>' : '') +
              (selectedNode.mins ? '<span class="sqx-lib-tag">' + esc(selectedNode.mins) + '</span>' : '') +
            '</div>' +
            '<h3 class="sqx-lib-insp-title">' + renderMathInline(selectedNode.title) + '</h3>' +
            (selectedNode.sub ? '<p class="sqx-lib-insp-text" style="color:var(--n-ink-3)">' + renderMathInline(selectedNode.sub) + '</p>' : '') +
            '<div style="display:flex;align-items:center;gap:8px;margin-top:4px">' +
              '<button type="button" class="sqx-lib-read-btn' + (selDone ? ' is-read' : '') + '" data-lib-action="rm-toggle" data-node-id="' + esc(selectedNode.id) + '">' +
                (selDone ? '✓ 已掌握此节点' : '标记为已掌握') +
              '</button>' +
              (tags.length ? '<div class="sqx-lib-insp-tags">' + tags.map(function (t) { return '<span class="sqx-lib-tag">#' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
            '</div>' +
          '</div>' +

          (selectedNode.mechanism
            ? '<div class="sqx-lib-insp-sec">' +
                '<span class="sqx-lib-insp-label">核心机理摘要</span>' +
                '<p class="sqx-lib-insp-text">' + renderMathInline(selectedNode.mechanism) + '</p>' +
              '</div>'
            : '') +

          (selectedNode.formula
            ? '<div class="sqx-lib-insp-sec">' +
                '<span class="sqx-lib-insp-label">核心公式与边界</span>' +
                '<div class="sqx-lib-math-box">' + renderMathBlock(selectedNode.formula) + '</div>' +
                (selectedNode.formulaNote ? '<p class="sqx-lib-math-note">' + renderMathInline(selectedNode.formulaNote) + '</p>' : '') +
              '</div>'
            : '') +

          (checks.length
            ? '<div class="sqx-lib-insp-sec">' +
                '<span class="sqx-lib-insp-label">闭卷自检与判分要点</span>' +
                '<div class="sqx-lib-check-list">' +
                  checks.map(function (chk, ci) {
                    var hintKey = selectedNode.id + '::h' + ci;
                    var hasHint = Boolean(hints[ci]);
                    var openHint = Boolean(st.expandedHints[hintKey]);
                    return '<div class="sqx-lib-check-card">' +
                      '<div>' + (ci + 1) + '. ' + renderMathInline(chk) + '</div>' +
                      (hasHint
                        ? '<div style="margin-top:6px"><button type="button" class="sqx-ov-btn-ghost" style="padding:0 6px;height:22px;font-size:11px" data-lib-action="rm-hint" data-hint-key="' + esc(hintKey) + '">' +
                            (openHint ? '收起判分要点' : '查看判分要点') +
                          '</button></div>' +
                          (openHint ? '<div class="sqx-lib-check-hint">' + renderMathInline(hints[ci]) + '</div>' : '')
                        : '') +
                    '</div>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '') +

          (pitfalls.length
            ? '<div class="sqx-lib-insp-sec">' +
                '<span class="sqx-lib-insp-label">高频工程避坑</span>' +
                '<div class="sqx-lib-check-list">' +
                  pitfalls.map(function (pf) {
                    return '<div class="sqx-lib-check-card">' + renderMathInline(pf) + '</div>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '') +

          (resources.length
            ? '<div class="sqx-lib-insp-sec">' +
                '<span class="sqx-lib-insp-label">关联站内精修入口</span>' +
                '<div class="sqx-lib-res-list">' +
                  resources.map(function (res) {
                    return '<button type="button" class="sqx-lib-res-btn" data-lib-href="' + esc(res.href) + '">' +
                      '<span><strong>' + esc(res.kind || '关联') + '</strong> · ' + renderMathInline(res.title) + '</span>' +
                      '<span style="color:var(--n-accent)">→</span>' +
                    '</button>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '');
      } else {
        inspectorHtml = '<div class="sqx-lib-empty">点击左侧任意节点查看机理摘要与公式。</div>';
      }

      return '<div class="sqx-lib-rm-header">' +
          '<div class="sqx-lib-rm-roles">' + rolePillsHtml + '</div>' +
          '<div class="sqx-lib-rm-prog">' +
            '<span>已完成 ' + doneCount + ' / ' + totalCount + ' 节点</span>' +
            '<div class="sqx-lib-prog-track"><div class="sqx-lib-prog-fill' + (pct >= 100 ? ' is-done' : '') + '" style="width:' + pct + '%"></div></div>' +
            '<span>' + pct + '%</span>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-lib-rm-split">' +
          '<div class="sqx-lib-scroll sqx-lib-rm-stages" data-scroll-id="rm-stages">' + stagesHtml + '</div>' +
          '<aside class="sqx-lib-scroll sqx-lib-rm-inspector" data-scroll-id="rm-inspector">' + inspectorHtml + '</aside>' +
        '</div>';
    }

    /* ---------- Sub-View 2: 十关微课 (10-Stage Lecture + Inline Mini-Quiz) ---------- */

    function renderJourneyView() {
      var stages = getJourneyList();
      if (!stages.length) {
        return '<div class="sqx-lib-empty" style="margin:24px">未检测到十关微课数据（SQX_DATA.JOURNEY）。</div>';
      }

      var d = getDataApi();
      var qProg = (d && typeof d.getQuizProgress === 'function')
        ? d.getQuizProgress()
        : { answered: {}, masteredQuizIds: [] };
      var answeredMap = qProg.answered || {};

      var activeStage = stages[0];
      var activeIdx = 0;
      for (var i = 0; i < stages.length; i++) {
        if (stages[i].id === st.journeyStageId) {
          activeStage = stages[i];
          activeIdx = i;
          break;
        }
      }
      st.journeyStageId = activeStage.id;

      var totalQuizAll = 0;
      var totalCorrectAll = 0;

      var sideListHtml = stages.map(function (stage) {
        var qs = stage.quizItems || [];
        var correctCnt = 0;
        for (var q = 0; q < qs.length; q++) {
          var rec = answeredMap[qs[q].id];
          if (rec && rec.correct) correctCnt++;
        }
        totalQuizAll += qs.length;
        totalCorrectAll += correctCnt;
        var pass = qs.length > 0 && (correctCnt / qs.length) >= 0.6;
        var master = qs.length > 0 && (correctCnt / qs.length) >= 0.8;
        var isAct = stage.id === activeStage.id;

        return '<button type="button" class="sqx-lib-side-item' + (isAct ? ' is-active' : '') + '" data-lib-action="journey-select" data-stage-id="' + esc(stage.id) + '">' +
          '<span class="sqx-lib-stage-num">' + esc(stage.no) + '</span>' +
          '<span class="sqx-lib-side-text">' +
            '<span class="sqx-lib-side-name">' + renderMathInline(stage.title) + '</span>' +
            '<span class="sqx-lib-side-sub">' + renderMathInline(stage.sub) + '</span>' +
          '</span>' +
          '<span class="sqx-lib-side-badge' + (pass ? ' is-pass' : '') + '">' + (master ? '★ ' : '') + correctCnt + '/' + qs.length + '</span>' +
        '</button>';
      }).join('');

      // Lecture blocks
      var blocksHtml = (activeStage.blocks || []).map(function (blk) {
        if (blk.kind === 'formula' && Array.isArray(blk.formulas)) {
          return '<section class="sqx-lib-formula-card">' +
            '<div class="sqx-lib-lec-block">' +
              '<h3>' + renderMathInline(blk.h) + '</h3>' +
              (blk.p ? '<p>' + renderMathInline(blk.p) + '</p>' : '') +
            '</div>' +
            blk.formulas.map(function (f) {
              return '<div class="sqx-lib-formula-item">' +
                '<span class="sqx-lib-formula-lbl">' + renderMathInline(f.label) + '</span>' +
                '<div class="sqx-lib-formula-expr">' + renderMathBlock(f.expr) + '</div>' +
                (f.note ? '<div class="sqx-lib-formula-note">' + renderMathInline(f.note) + '</div>' : '') +
              '</div>';
            }).join('') +
          '</section>';
        }
        if (blk.kind === 'example') {
          var steps = Array.isArray(blk.steps) ? blk.steps : [];
          return '<section class="sqx-lib-example-card">' +
            '<div class="sqx-lib-lec-block">' +
              '<h3>' + renderMathInline(blk.h) + '</h3>' +
              (blk.p ? '<p>' + renderMathInline(blk.p) + '</p>' : '') +
            '</div>' +
            (blk.formula ? '<div class="sqx-lib-math-box">' + renderMathBlock(blk.formula) + '</div>' : '') +
            (steps.length
              ? '<ol class="sqx-lib-example-steps">' + steps.map(function (step, si) {
                  var txt = typeof step === 'string' ? step : (step.text || step.desc || JSON.stringify(step));
                  return '<li class="sqx-lib-example-step">' +
                    '<span class="sqx-lib-step-idx">0' + (si + 1) + '</span>' +
                    '<span>' + renderMathInline(txt) + '</span>' +
                  '</li>';
                }).join('') + '</ol>'
              : '') +
            (blk.takeaway ? '<div class="sqx-lib-takeaway">' + renderMathInline(blk.takeaway) + '</div>' : '') +
          '</section>';
        }
        return '<section class="sqx-lib-lec-block">' +
          (blk.h ? '<h3>' + renderMathInline(blk.h) + '</h3>' : '') +
          (blk.p ? '<p>' + renderMathInline(blk.p) + '</p>' : '') +
        '</section>';
      }).join('');

      // Inline stage mini-quiz
      var qList = activeStage.quizItems || [];
      var stCorrect = 0;
      var stAnswered = 0;
      for (var k = 0; k < qList.length; k++) {
        var r = answeredMap[qList[k].id];
        if (r && r.chosen >= 0) {
          stAnswered++;
          if (r.correct) stCorrect++;
        }
      }
      var stPct = qList.length ? Math.round((stCorrect / qList.length) * 100) : 0;
      var statusBadge = stPct >= 80 ? '精通星标 (' + stPct + '%)' : (stPct >= 60 ? '已通关 (' + stPct + '%)' : ('已答 ' + stAnswered + ' / ' + qList.length));

      var quizHtml = qList.map(function (q, qi) {
        var rec = answeredMap[q.id] || null;
        var hasAns = Boolean(rec && rec.chosen >= 0);
        return '<div class="sqx-lib-quiz-card">' +
          '<div class="sqx-lib-quiz-q">' + (qi + 1) + '. ' + renderMathInline(q.q) + '</div>' +
          '<div class="sqx-lib-quiz-opts">' +
            (q.opts || []).map(function (opt, oi) {
              var cls = 'sqx-lib-quiz-opt';
              if (hasAns) {
                if (oi === q.a) cls += ' is-correct';
                else if (oi === rec.chosen && !rec.correct) cls += ' is-wrong';
              }
              return '<button type="button" class="' + cls + '" data-lib-action="journey-answer" data-qid="' + esc(q.id) + '" data-opt="' + oi + '" data-correct="' + q.a + '">' +
                '<span class="sqx-lib-quiz-letter">' + (LETTERS[oi] || (oi + 1)) + '</span>' +
                '<span>' + renderMathInline(opt) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +
          (hasAns && q.why ? '<div class="sqx-lib-quiz-why"><strong>解析：</strong>' + renderMathInline(q.why) + '</div>' : '') +
        '</div>';
      }).join('');

      var nextStage = activeIdx + 1 < stages.length ? stages[activeIdx + 1] : null;
      var anchorHtml = activeStage.anchor
        ? '<button type="button" class="sqx-lib-model-chip" data-lib-href="' + esc(activeStage.anchor.href || '') + '">' +
            esc(activeStage.anchor.label || '对照真实模型') + ' →' +
          '</button>'
        : '';

      var scenariosList = (d && typeof d.getScenarioBank === 'function')
        ? d.getScenarioBank()
        : ((root.SQX_LEARNING_DATA && Array.isArray(root.SQX_LEARNING_DATA.SCENARIO_BANK)) ? root.SQX_LEARNING_DATA.SCENARIO_BANK : []);

      var jSubBar =
        '<div class="sqx-lib-ed-subbar">' +
          '<div class="sqx-lib-sub-toggle" role="tablist" aria-label="十关微课与情景题库切换">' +
            '<button type="button" role="tab" class="sqx-lib-sub-btn' + (st.journeySub === 'stages' ? ' is-active' : '') + '" data-lib-action="journey-sub" data-sub="stages" aria-selected="' + (st.journeySub === 'stages' ? 'true' : 'false') + '">' +
              '十关微课 (' + stages.length + ' 关)' +
            '</button>' +
            '<button type="button" role="tab" class="sqx-lib-sub-btn' + (st.journeySub === 'scenarios' ? ' is-active' : '') + '" data-lib-action="journey-sub" data-sub="scenarios" aria-selected="' + (st.journeySub === 'scenarios' ? 'true' : 'false') + '">' +
              '实战情景题库 (' + (scenariosList.length || 24) + ' 题)' +
            '</button>' +
          '</div>' +
          '<span class="sqx-lib-side-stat">十关核心讲义与 24 道情景自检</span>' +
        '</div>';

      if (st.journeySub === 'scenarios') {
        return jSubBar + renderScenariosSubView(scenariosList);
      }

      return jSubBar + '<div class="sqx-lib-split">' +
        '<aside class="sqx-lib-sidebar">' +
          '<div class="sqx-lib-side-head">' +
            '<div class="sqx-lib-side-title-row">' +
              '<h3 class="sqx-lib-side-title">十关核心讲义</h3>' +
              '<span class="sqx-lib-side-stat">已掌握 ' + totalCorrectAll + ' / ' + totalQuizAll + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-lib-scroll sqx-lib-side-list" data-scroll-id="journey-list">' + sideListHtml + '</div>' +
        '</aside>' +
        '<main class="sqx-lib-scroll sqx-lib-lecture-pane" data-scroll-id="journey-pane">' +
          '<div class="sqx-lib-lecture-col">' +
            '<div>' +
              '<div class="sqx-lib-lec-eyebrow">' +
                '<span>第 ' + esc(activeStage.no) + ' 关 · ' + renderMathInline(activeStage.sub) + '</span>' +
                anchorHtml +
              '</div>' +
              '<h2 class="sqx-lib-lec-title">' + renderMathInline(activeStage.title) + '</h2>' +
            '</div>' +
            (activeStage.intro ? '<p class="sqx-lib-lec-intro">' + renderMathInline(activeStage.intro) + '</p>' : '') +
            blocksHtml +
            '<section class="sqx-lib-quiz-wrap">' +
              '<div class="sqx-lib-quiz-head">' +
                '<h3 class="sqx-lib-quiz-title">本关内联自测（' + qList.length + ' 题）</h3>' +
                '<span class="sqx-lib-side-badge' + (stPct >= 60 ? ' is-pass' : '') + '">' + esc(statusBadge) + '</span>' +
              '</div>' +
              quizHtml +
              (nextStage
                ? '<div style="display:flex;justify-content:flex-end;margin-top:8px">' +
                    '<button type="button" class="sqx-ov-btn-secondary" data-lib-action="journey-select" data-stage-id="' + esc(nextStage.id) + '">前往第 ' + esc(nextStage.no) + ' 关 · ' + esc(nextStage.title) + ' →</button>' +
                  '</div>'
                : '') +
            '</section>' +
          '</div>' +
        '</main>' +
      '</div>';
    }

    function renderScenariosSubView(scenarios) {
      var list = Array.isArray(scenarios) ? scenarios : [];
      var d = getDataApi();
      var progRaw = (d && typeof d.getScenarioProgress === 'function') ? d.getScenarioProgress() : {};
      var prog = (progRaw && progRaw.answers && typeof progRaw.answers === 'object') ? progRaw.answers : (progRaw || {});
      var domainMeta = [
        { id: 'all', label: '全部领域' },
        { id: 'architecture', label: '架构原理' },
        { id: 'training', label: '训练与对齐' },
        { id: 'serving', label: '推理与显存' },
        { id: 'systems', label: '系统与评测' }
      ];
      var domainLabels = { architecture: '架构原理', training: '训练与对齐', serving: '推理与显存', systems: '系统与评测' };

      var answeredCnt = 0;
      var correctCnt = 0;
      var wrongCnt = 0;
      for (var i = 0; i < list.length; i++) {
        var r = prog[list[i].id];
        if (r && r.chosen >= 0) {
          answeredCnt++;
          if (r.correct) correctCnt++;
          else wrongCnt++;
        }
      }

      var filtered = list.filter(function (q) {
        if (st.scenarioDomain !== 'all' && q.domain !== st.scenarioDomain) return false;
        if (st.scenarioWrongOnly) {
          var rec = prog[q.id];
          if (!rec || rec.correct) return false;
        }
        return true;
      });

      var cardsHtml = filtered.length
        ? filtered.map(function (q, idx) {
            var rec = prog[q.id] || null;
            var hasAns = Boolean(rec && rec.chosen >= 0);
            return '<article class="sqx-lib-quiz-card sqx-lib-sc-card">' +
              '<div class="sqx-lib-sc-meta">' +
                '<span class="sqx-lib-tag is-spine">' + esc(domainLabels[q.domain] || q.domain || '综合') + '</span>' +
                (q.level ? '<span class="sqx-lib-tag">' + esc(q.level) + '</span>' : '') +
                (hasAns ? '<span class="sqx-lib-side-badge' + (rec.correct ? ' is-pass' : '') + '">' + (rec.correct ? '✓ 已掌握' : '需复盘') + '</span>' : '') +
              '</div>' +
              '<div class="sqx-lib-quiz-q">' + (idx + 1) + '. ' + renderMathInline(q.q) + '</div>' +
              '<div class="sqx-lib-quiz-opts">' +
                (q.opts || []).map(function (opt, oi) {
                  var cls = 'sqx-lib-quiz-opt';
                  if (hasAns) {
                    if (oi === q.a) cls += ' is-correct';
                    else if (oi === rec.chosen && !rec.correct) cls += ' is-wrong';
                  }
                  return '<button type="button" class="' + cls + '" data-lib-action="sc-answer" data-scid="' + esc(q.id) + '" data-opt="' + oi + '" data-correct="' + q.a + '">' +
                    '<span class="sqx-lib-quiz-letter">' + (LETTERS[oi] || (oi + 1)) + '</span>' +
                    '<span>' + renderMathInline(opt) + '</span>' +
                  '</button>';
                }).join('') +
              '</div>' +
              (hasAns && q.why ? '<div class="sqx-lib-quiz-why"><strong>机理拆解：</strong>' + renderMathInline(q.why) + '</div>' : '') +
            '</article>';
          }).join('')
        : '<div class="sqx-lib-empty" style="margin:20px 0">' + (st.scenarioWrongOnly ? '当前筛选下暂无错题记录。' : '未加载到情景题库数据。') + '</div>';

      return '<div class="sqx-lib-scroll sqx-lib-papers-pane" data-scroll-id="scenarios-pane">' +
        '<div class="sqx-lib-papers-inner">' +
          '<div class="sqx-lib-papers-filters">' +
            '<div class="sqx-lib-papers-filter-row" style="justify-content:space-between">' +
              '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
                domainMeta.map(function (dm) {
                  return '<button type="button" class="sqx-lib-pill' + (st.scenarioDomain === dm.id ? ' is-active' : '') + '" data-lib-action="sc-domain" data-domain="' + esc(dm.id) + '">' + esc(dm.label) + '</button>';
                }).join('') +
                '<button type="button" class="sqx-lib-book-pill' + (st.scenarioWrongOnly ? ' is-active' : '') + '" data-lib-action="sc-wrong">仅看错题 (' + wrongCnt + ')</button>' +
              '</div>' +
              '<span class="sqx-lib-side-stat font-mono">已作答 ' + answeredCnt + ' / ' + list.length + ' · 正确 ' + correctCnt + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-lib-sc-grid">' + cardsHtml + '</div>' +
        '</div>' +
      '</div>';
    }

    /* ---------- Sub-View 3: 研发故事 (7 Books · 49 Chapters Apple Books Reader) ---------- */

    function renderStoriesView() {
      var stories = getStoriesList();
      if (!stories.length) {
        return '<div class="sqx-lib-empty" style="margin:24px">未检测到研发故事元数据（SQX_DATA.STORIES）。</div>';
      }

      var readSet = loadReadStoriesSet();
      var savedDilemmas = loadStoryDilemmas();
      if (st.justRevealedDilemma) {
        savedDilemmas = Object.assign({ __justRevealed: st.justRevealedDilemma }, savedDilemmas);
      }
      var qLower = st.storySearch.trim().toLowerCase();

      var filtered = stories.filter(function (item) {
        if (st.storyBook !== 'all' && item.company !== st.storyBook) return false;
        if (!qLower) return true;
        var blob = (item.id + ' ' + item.title + ' ' + item.bookName + ' ' + item.year + ' ' + item.tldr).toLowerCase();
        return blob.indexOf(qLower) !== -1;
      });

      var activeMeta = null;
      for (var i = 0; i < stories.length; i++) {
        if (stories[i].id === st.storyId) {
          activeMeta = stories[i];
          break;
        }
      }
      if (!activeMeta) {
        activeMeta = filtered[0] || stories[0];
        st.storyId = activeMeta.id;
      }

      var storyContent = getStoryContentSafe(activeMeta.id);
      var readCount = Object.keys(readSet).length;
      var dilemmaCount = Object.keys(savedDilemmas).length;
      var isRead = Boolean(readSet[activeMeta.id]);

      var bookPillsHtml = STORY_BOOKS.map(function (b) {
        var active = b.id === st.storyBook;
        return '<button type="button" class="sqx-lib-book-pill' + (active ? ' is-active' : '') + '" data-lib-action="story-book" data-book="' + esc(b.id) + '">' +
          (b.hex ? '<span class="sqx-lib-pill-dot" style="background:' + b.hex + '"></span>' : '') +
          esc(b.label) +
        '</button>';
      }).join('');

      var chListHtml = filtered.length
        ? filtered.map(function (item) {
            var active = item.id === activeMeta.id;
            var done = Boolean(readSet[item.id]);
            var wc = item.wordCount > 0 ? ('~' + (item.wordCount >= 1000 ? (item.wordCount / 1000).toFixed(1) + 'K' : item.wordCount) + ' 字') : '';
            return '<button type="button" class="sqx-lib-ch-row' + (active ? ' is-active' : '') + '" data-lib-action="story-select" data-story-id="' + esc(item.id) + '">' +
              '<span class="sqx-lib-ch-id" style="color:' + esc(item.companyHex || 'var(--n-ink-3)') + '">' + esc(item.id) + '</span>' +
              '<span class="sqx-lib-side-text">' +
                '<span class="sqx-lib-side-name">' + renderMathInline(item.title) + '</span>' +
                '<span class="sqx-lib-ch-meta">' +
                  (item.year ? '<span>' + item.year + '</span>' : '') +
                  (wc ? '<span>' + wc + '</span>' : '') +
                '</span>' +
              '</span>' +
              (done ? '<span class="sqx-lib-ch-read-mark" title="已读">✓</span>' : '<span></span>') +
            '</button>';
          }).join('')
        : '<div class="sqx-lib-empty" style="margin:12px">未找到匹配章节</div>';

      // Body markdown + interactive inline dilemma cards
      var bodyHtml = '';
      if (storyContent && storyContent.md) {
        bodyHtml = renderMarkdownDocument(storyContent.md, {
          skipH1: true,
          storyId: activeMeta.id,
          savedDilemmas: savedDilemmas,
          detectDisplayEq: false
        });
      } else if (storyContent && Array.isArray(storyContent.dilemmas) && storyContent.dilemmas.length) {
        bodyHtml = '<p>本章节正文离线包暂未挂载，以下呈现本章关联研发两难决策卡：</p>' +
          storyContent.dilemmas.map(function (dl, idx) {
            var cardKey = activeMeta.id + '::fallback-' + (idx + 1);
            var picked = savedDilemmas[cardKey] || '';
            var teamLetter = LETTERS[dl.a] || 'A';
            return '<section class="sqx-lib-dilemma">' +
              '<div class="sqx-lib-dilemma-head"><span class="sqx-lib-dilemma-badge">研发两难卡 ' + (idx + 1) + '</span></div>' +
              '<h4 class="sqx-lib-dilemma-title">' + renderMathInline(dl.title) + '</h4>' +
              '<p class="sqx-lib-dilemma-sit">' + renderMathInline(dl.situation || dl.q) + '</p>' +
              '<div class="sqx-lib-dilemma-opts">' +
                (dl.opts || []).map(function (opt, oi) {
                  var lt = LETTERS[oi] || 'A';
                  var cls = 'sqx-lib-dilemma-opt' + (picked ? (lt === teamLetter ? ' is-team' : (lt === picked ? ' is-picked' : '')) : '');
                  return '<button type="button" class="' + cls + '" data-lib-action="pick-dilemma" data-card-key="' + esc(cardKey) + '" data-letter="' + lt + '">' +
                    '<span class="sqx-lib-dilemma-letter">' + lt + '</span>' +
                    '<div class="sqx-lib-dilemma-opt-title">' + renderMathInline(opt) + '</div>' +
                  '</button>';
                }).join('') +
              '</div>' +
              (picked ? '<div class="sqx-lib-dilemma-reveal"><div class="sqx-lib-dilemma-verdict">' + renderMathInline(dl.teamPick) + '</div><p>' + renderMathInline(dl.why) + '</p></div>' : '') +
            '</section>';
          }).join('');
      } else {
        bodyHtml = '<div class="sqx-lib-empty">该章节完整正文离线包尚未载入，请确认 stories.js 已同步至运行目录。</div>';
      }

      var prevMeta = activeMeta.prev ? stories.find(function (x) { return x.id === activeMeta.prev; }) : null;
      var nextMeta = activeMeta.next ? stories.find(function (x) { return x.id === activeMeta.next; }) : null;

      var modelsChipsHtml = (activeMeta.modelIds || []).slice(0, 8).map(function (mid) {
        return '<button type="button" class="sqx-lib-model-chip" data-lib-action="open-model" data-model-key="' + esc(mid) + '">模型 · ' + esc(mid) + ' →</button>';
      }).join('');

      var wcDisplay = activeMeta.wordCount > 0 ? ('约 ' + activeMeta.wordCount.toLocaleString() + ' 字') : '';
      var estReadMins = estimateStoryReadMins(activeMeta, storyContent);
      var paperButtonsHtml = READER_PAPERS.map(function (pm) {
        var active = pm.id === st.readerPaper;
        return '<button type="button" class="sqx-lib-paper-btn' + (active ? ' is-active' : '') + '" data-lib-action="paper-mode" data-paper="' + pm.id + '" aria-pressed="' + (active ? 'true' : 'false') + '" title="' + esc(pm.label) + '阅读纸色">' +
          '<span class="sqx-lib-paper-swatch" style="background:' + pm.swatch + '" aria-hidden="true"></span>' +
          '<span>' + esc(pm.label) + '</span>' +
        '</button>';
      }).join('');

      var atMinFs = st.readerFs <= FONT_STEPS[0];
      var atMaxFs = st.readerFs >= FONT_STEPS[FONT_STEPS.length - 1];

      return '<div class="sqx-lib-stories-split">' +
        '<aside class="sqx-lib-sidebar">' +
          '<div class="sqx-lib-side-head">' +
            '<div class="sqx-lib-side-title-row">' +
              '<h3 class="sqx-lib-side-title">研发故事集 · 7 册 49 章</h3>' +
              '<span class="sqx-lib-side-stat">已读 ' + readCount + '/49 · 卡 ' + dilemmaCount + '</span>' +
            '</div>' +
            '<input type="search" class="sqx-lib-search" data-lib-input="story-search" value="' + esc(st.storySearch) + '" placeholder="搜章节名、年份、模型如 MLA / GPT-3…" />' +
            '<div class="sqx-lib-book-pills">' + bookPillsHtml + '</div>' +
          '</div>' +
          '<div class="sqx-lib-scroll sqx-lib-side-list" data-scroll-id="story-list">' + chListHtml + '</div>' +
        '</aside>' +

        '<section class="sqx-lib-reader-wrap" data-paper="' + esc(st.readerPaper) + '">' +
          '<div class="sqx-lib-reader-bar">' +
            '<div class="sqx-lib-reader-crumb">' +
              '<span class="sqx-lib-pill-dot" style="background:' + esc(activeMeta.companyHex || '#3961DF') + '"></span>' +
              '<span>第 ' + esc(activeMeta.bookNo) + ' 册 · ' + esc(activeMeta.bookName) + ' · ' + esc(activeMeta.id) + '</span>' +
              '<span class="sqx-lib-read-pct font-mono" data-slot="story-progress-pct">0%</span>' +
            '</div>' +
            '<div class="sqx-lib-reader-tools">' +
              '<div class="sqx-lib-paper-ctrl" role="group" aria-label="阅读纸张色调">' + paperButtonsHtml + '</div>' +
              '<div class="sqx-lib-font-ctrl" role="group" aria-label="调整正文字号">' +
                '<button type="button" class="sqx-lib-font-btn" data-lib-action="fs-dec" title="缩小字号"' + (atMinFs ? ' disabled' : '') + '>A-</button>' +
                '<span class="sqx-lib-font-size">' + st.readerFs + 'px</span>' +
                '<button type="button" class="sqx-lib-font-btn" data-lib-action="fs-inc" title="放大字号"' + (atMaxFs ? ' disabled' : '') + '>A+</button>' +
              '</div>' +
              '<button type="button" class="sqx-lib-read-btn' + (isRead ? ' is-read' : '') + '" data-lib-action="story-read" data-story-id="' + esc(activeMeta.id) + '">' +
                (isRead ? '✓ 已读' : '标记已读') +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-lib-read-progress-track" aria-hidden="true">' +
            '<div class="sqx-lib-read-progress-fill" data-slot="story-progress-fill"></div>' +
          '</div>' +

          '<article class="sqx-lib-scroll sqx-lib-reader-scroll" data-scroll-id="story-reader">' +
            '<div class="sqx-lib-book-canvas" style="--sqx-reader-fs:' + st.readerFs + 'px">' +
              '<header class="sqx-lib-book-masthead">' +
                '<div class="sqx-lib-book-eyebrow">' +
                  '<span class="sqx-lib-book-vol">第 ' + esc(activeMeta.bookNo) + ' 册 · ' + esc(activeMeta.bookName) + '</span>' +
                  '<span class="sqx-lib-book-sep">·</span>' +
                  '<span class="font-mono">' + esc(activeMeta.id) + '</span>' +
                  (activeMeta.year ? '<span class="sqx-lib-book-sep">·</span><span class="font-mono">' + activeMeta.year + '</span>' : '') +
                  '<span class="sqx-lib-book-sep">·</span>' +
                  '<span class="font-mono">约 ' + estReadMins + ' 分钟</span>' +
                  (wcDisplay ? '<span class="sqx-lib-book-sep">·</span><span>' + wcDisplay + '</span>' : '') +
                  '<span class="sqx-lib-book-sep">·</span>' +
                  '<span>' + (activeMeta.questionCards || 3) + ' 张两难卡</span>' +
                '</div>' +
                '<h1 class="sqx-lib-book-title">' + renderMathInline(activeMeta.title) + '</h1>' +
                (modelsChipsHtml ? '<div class="sqx-lib-book-models">' + modelsChipsHtml + '</div>' : '') +
                '<div class="sqx-lib-ornament-divider" aria-hidden="true">' +
                  '<span class="sqx-lib-orn-line"></span>' +
                  '<svg class="sqx-lib-orn-mark" viewBox="0 0 36 10" width="36" height="10"><circle cx="6" cy="5" r="1.4" fill="currentColor" opacity="0.55"/><path d="M18 1.5 L21.5 5 L18 8.5 L14.5 5 Z" fill="currentColor" opacity="0.85"/><circle cx="30" cy="5" r="1.4" fill="currentColor" opacity="0.55"/></svg>' +
                  '<span class="sqx-lib-orn-line"></span>' +
                '</div>' +
              '</header>' +
              (activeMeta.tldr
                ? '<div class="sqx-lib-tldr">' +
                    '<div class="sqx-lib-tldr-label">本章导读 · TL;DR</div>' +
                    '<div class="sqx-lib-tldr-body">' + renderMathInline(activeMeta.tldr) + '</div>' +
                  '</div>'
                : '') +
              '<div class="sqx-lib-md">' + bodyHtml + '</div>' +
              '<nav class="sqx-lib-story-nav" aria-label="章节切换">' +
                (prevMeta
                  ? '<button type="button" class="sqx-lib-story-nav-btn" data-lib-action="story-select" data-story-id="' + esc(prevMeta.id) + '">' +
                      '<span class="sqx-lib-story-nav-k">← 上一章 · ' + esc(prevMeta.id) + '</span>' +
                      '<span class="sqx-lib-story-nav-v">' + renderMathInline(prevMeta.title) + '</span>' +
                    '</button>'
                  : '<div></div>') +
                (nextMeta
                  ? '<button type="button" class="sqx-lib-story-nav-btn is-next" data-lib-action="story-select" data-story-id="' + esc(nextMeta.id) + '">' +
                      '<span class="sqx-lib-story-nav-k">下一章 · ' + esc(nextMeta.id) + ' →</span>' +
                      '<span class="sqx-lib-story-nav-v">' + renderMathInline(nextMeta.title) + '</span>' +
                    '</button>'
                  : '<div></div>') +
              '</nav>' +
            '</div>' +
          '</article>' +
        '</section>' +
      '</div>';
    }

    /* ---------- Sub-View 4: 论文与专栏 (10 深度专栏 + 32 奠基论文) ---------- */

    function renderBlogSubView() {
      var posts = getBlogPostsSafe();
      if (!posts.length) {
        return '<div class="sqx-lib-empty" style="margin:24px">未检测到深度专栏数据（SQX_BLOG_DATA.SEED_POSTS）。</div>';
      }

      var filtered = st.blogCat === 'all'
        ? posts
        : posts.filter(function (p) { return p.category === st.blogCat; });

      var activePost = filtered.find(function (p) { return p.slug === st.blogSlug; }) || filtered[0] || posts[0];
      st.blogSlug = activePost.slug;

      var bd = root.SQX_BLOG_DATA || {};
      var arenaCatalog = bd.ARENA_CATALOG || {};
      var ivCatalog = bd.INTERVIEW_CATALOG || {};

      var catPillsHtml = BLOG_CATS.map(function (c) {
        var active = c.id === st.blogCat;
        return '<button type="button" class="sqx-lib-book-pill' + (active ? ' is-active' : '') + '" data-lib-action="blog-cat" data-cat="' + esc(c.id) + '">' + esc(c.label) + '</button>';
      }).join('');

      var listHtml = filtered.map(function (p) {
        var active = p.slug === activePost.slug;
        return '<button type="button" class="sqx-lib-side-item' + (active ? ' is-active' : '') + '" style="grid-template-columns:minmax(0,1fr)" data-lib-action="blog-select" data-slug="' + esc(p.slug) + '">' +
          '<span class="sqx-lib-side-text">' +
            '<span class="sqx-lib-side-name" style="white-space:normal;line-height:1.4">' + renderMathInline(p.title) + '</span>' +
            '<span class="sqx-lib-ch-meta">' +
              '<span>' + esc(p.categoryLabel || p.category) + '</span>' +
              '<span>· ' + esc(p.reading_minutes || 10) + ' 分钟</span>' +
              (p.published_at ? '<span>· ' + esc(p.published_at) + '</span>' : '') +
            '</span>' +
          '</span>' +
        '</button>';
      }).join('');

      // Linked operators & interviews jump buttons
      var linkedOps = Array.isArray(activePost.linked_arena) ? activePost.linked_arena : [];
      var linkedIvs = Array.isArray(activePost.linked_interviews) ? activePost.linked_interviews : [];
      var linkedBarHtml = '';
      if (linkedOps.length || linkedIvs.length) {
        linkedBarHtml = '<div class="sqx-lib-linked-bar">' +
          '<span class="sqx-lib-insp-label">联动实战入口（直达手撕算子与高频面经）</span>' +
          '<div class="sqx-lib-linked-row">' +
            linkedOps.map(function (slug) {
              var meta = arenaCatalog[slug];
              var lbl = meta ? meta.title : slug;
              return '<button type="button" class="sqx-lib-jump-btn" data-lib-action="open-op" data-slug="' + esc(slug) + '">算子 · ' + esc(lbl) + ' →</button>';
            }).join('') +
            linkedIvs.map(function (ivId) {
              var meta = ivCatalog[ivId];
              var lbl = (meta && meta.title) ? meta.title : ('面经 ' + ivId);
              return '<button type="button" class="sqx-lib-jump-btn" data-lib-action="open-iv" data-id="' + esc(ivId) + '">面经 · ' + esc(lbl) + ' →</button>';
            }).join('') +
          '</div>' +
        '</div>';
      }

      var articleHtml = renderMarkdownDocument(activePost.body_md || '', {
        skipH1: false,
        detectDisplayEq: true
      });

      return '<div class="sqx-lib-blog-split">' +
        '<aside class="sqx-lib-sidebar">' +
          '<div class="sqx-lib-side-head">' +
            '<div class="sqx-lib-side-title-row">' +
              '<h3 class="sqx-lib-side-title">深度长文专栏</h3>' +
              '<span class="sqx-lib-side-stat">' + filtered.length + ' / ' + posts.length + ' 篇</span>' +
            '</div>' +
            '<div class="sqx-lib-book-pills">' + catPillsHtml + '</div>' +
          '</div>' +
          '<div class="sqx-lib-scroll sqx-lib-side-list" data-scroll-id="blog-list">' + listHtml + '</div>' +
        '</aside>' +
        '<article class="sqx-lib-scroll sqx-lib-blog-pane" data-scroll-id="blog-pane">' +
          '<div class="sqx-lib-blog-col">' +
            '<div class="sqx-lib-blog-meta">' +
              '<span class="sqx-lib-tag is-spine">' + esc(activePost.categoryLabel || activePost.category) + '</span>' +
              '<span>' + esc(activePost.author || '三七弦编辑部') + '</span>' +
              (activePost.published_at ? '<span>· ' + esc(activePost.published_at) + '</span>' : '') +
              '<span>· 约 ' + esc(activePost.reading_minutes || 10) + ' 分钟</span>' +
            '</div>' +
            '<h1 class="sqx-lib-blog-title">' + renderMathInline(activePost.title) + '</h1>' +
            (activePost.subtitle ? '<p class="sqx-lib-blog-sub">' + renderMathInline(activePost.subtitle) + '</p>' : '') +
            ((activePost.tags && activePost.tags.length)
              ? '<div class="sqx-lib-insp-tags" style="margin-bottom:16px">' + activePost.tags.map(function (t) { return '<span class="sqx-lib-tag">#' + esc(t) + '</span>'; }).join('') + '</div>'
              : '') +
            linkedBarHtml +
            '<div class="sqx-lib-md">' + articleHtml + '</div>' +
          '</div>' +
        '</article>' +
      '</div>';
    }

    function renderPapersSubView() {
      var papers = getPapersSafe();
      var readSet = loadReadPapersSet();
      var qLower = st.paperSearch.trim().toLowerCase();

      var filtered = papers.filter(function (p) {
        var yr = Number(p.year || 0);
        if (st.paperEra === 'early' && !(yr >= 2017 && yr <= 2021)) return false;
        if (st.paperEra === 'mid' && !(yr >= 2022 && yr <= 2023)) return false;
        if (st.paperEra === 'y2024' && yr !== 2024) return false;
        if (st.paperEra === 'frontier' && !(yr >= 2025)) return false;
        if (st.paperTrack !== '全方向' && p.track !== st.paperTrack) return false;
        if (!qLower) return true;
        var blob = (p.title + ' ' + p.org + ' ' + p.track + ' ' + p.year + ' ' + p.tldr + ' ' + p.whyNow + ' ' + (p.prereq || '')).toLowerCase();
        return blob.indexOf(qLower) !== -1;
      });

      var eraPillsHtml = PAPER_ERAS.map(function (e) {
        var active = e.id === st.paperEra;
        return '<button type="button" class="sqx-lib-pill' + (active ? ' is-active' : '') + '" data-lib-action="paper-era" data-era="' + esc(e.id) + '">' + esc(e.label) + '</button>';
      }).join('');

      var trackPillsHtml = PAPER_TRACKS.map(function (tr) {
        var active = tr === st.paperTrack;
        return '<button type="button" class="sqx-lib-book-pill' + (active ? ' is-active' : '') + '" data-lib-action="paper-track" data-track="' + esc(tr) + '">' + esc(tr) + '</button>';
      }).join('');

      var cardsHtml = filtered.length
        ? filtered.map(function (p) {
            var isRead = Boolean(readSet[p.id]);
            return '<article class="sqx-lib-paper-card' + (isRead ? ' is-read' : '') + '">' +
              '<div style="display:flex;flex-direction:column;gap:8px">' +
                '<div class="sqx-lib-paper-top">' +
                  '<div class="sqx-lib-paper-badges">' +
                    '<span class="sqx-lib-paper-year">' + esc(p.year) + '</span>' +
                    (p.track ? '<span class="sqx-lib-tag">' + esc(p.track) + '</span>' : '') +
                    (p.level ? '<span class="sqx-lib-tag is-spine">' + esc(p.level) + '</span>' : '') +
                  '</div>' +
                  '<button type="button" class="sqx-lib-read-btn' + (isRead ? ' is-read' : '') + '" data-lib-action="paper-read" data-paper-id="' + esc(p.id) + '">' +
                    (isRead ? '✓ 已精读' : '标记已读') +
                  '</button>' +
                '</div>' +
                '<h3 class="sqx-lib-paper-title">' + renderMathInline(p.title) + '</h3>' +
                '<div class="sqx-lib-paper-org">' + esc(p.org) + (p.prereq ? ' · 前置：' + renderMathInline(p.prereq) : '') + '</div>' +
                '<p class="sqx-lib-paper-tldr">' + renderMathInline(p.tldr) + '</p>' +
                (p.whyNow ? '<div class="sqx-lib-paper-impact"><strong>架构影响：</strong>' + renderMathInline(p.whyNow) + '</div>' : '') +
              '</div>' +
              '<div class="sqx-lib-paper-foot">' +
                (p.url ? '<a class="sqx-lib-paper-link" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">查看原文 / arXiv ↗</a>' : '<span></span>') +
                (p.linkedOperatorSlug
                  ? '<button type="button" class="sqx-ov-btn-ghost" data-lib-action="open-op" data-slug="' + esc(p.linkedOperatorSlug) + '">配套算子 →</button>'
                  : (p.linkedModelKey
                    ? '<button type="button" class="sqx-ov-btn-ghost" data-lib-action="open-model" data-model-key="' + esc(p.linkedModelKey) + '">关联模型 →</button>'
                    : '')) +
              '</div>' +
            '</article>';
          }).join('')
        : '<div class="sqx-lib-empty" style="grid-column:1 / -1">未找到匹配的奠基论文，试试清空筛选或搜索 Transformer / MLA / GRPO。</div>';

      return '<div class="sqx-lib-scroll sqx-lib-papers-pane" data-scroll-id="papers-pane">' +
        '<div class="sqx-lib-papers-inner">' +
          '<div class="sqx-lib-papers-filters">' +
            '<div class="sqx-lib-papers-filter-row">' +
              '<div class="sqx-lib-papers-search-wrap">' +
                '<input type="search" class="sqx-lib-search" data-lib-input="paper-search" value="' + esc(st.paperSearch) + '" placeholder="搜 32 篇奠基论文（标题、机构、MLA / FlashAttention / GRPO…）" />' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' + eraPillsHtml + '</div>' +
            '</div>' +
            '<div class="sqx-lib-papers-filter-row" style="justify-content:space-between">' +
              '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">' + trackPillsHtml + '</div>' +
              '<span class="sqx-lib-side-stat">显示 ' + filtered.length + ' / ' + papers.length + ' 篇 · 已精读 ' + Object.keys(readSet).length + ' 篇</span>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-lib-papers-grid">' + cardsHtml + '</div>' +
        '</div>' +
      '</div>';
    }

    function renderReferenceSubView() {
      var d = getDataApi();
      var glossary = (d && typeof d.getGlossary === 'function')
        ? d.getGlossary()
        : ((root.SQX_LEARNING_DATA && Array.isArray(root.SQX_LEARNING_DATA.GLOSSARY)) ? root.SQX_LEARNING_DATA.GLOSSARY : []);
      var formulas = (d && typeof d.getFormulaCards === 'function')
        ? d.getFormulaCards()
        : ((root.SQX_LEARNING_DATA && Array.isArray(root.SQX_LEARNING_DATA.FORMULAS)) ? root.SQX_LEARNING_DATA.FORMULAS : []);
      var qLower = st.refSearch.trim().toLowerCase();

      var isFormulas = st.refSub === 'formulas';
      var sourceList = isFormulas ? formulas : glossary;
      var catSet = Object.create(null);
      var cats = ['all'];
      for (var i = 0; i < sourceList.length; i++) {
        var c = sourceList[i] && sourceList[i].cat;
        if (c && !catSet[c]) {
          catSet[c] = true;
          cats.push(c);
        }
      }
      if (cats.indexOf(st.refCat) === -1) st.refCat = 'all';

      var filtered = sourceList.filter(function (item) {
        if (st.refCat !== 'all' && item.cat !== st.refCat) return false;
        if (!qLower) return true;
        var blob = isFormulas
          ? ((item.title || '') + ' ' + (item.cat || '') + ' ' + (item.expr || '') + ' ' + (item.intuition || '')).toLowerCase()
          : ((item.term || '') + ' ' + (item.en || '') + ' ' + (item.cat || '') + ' ' + (item.def || '') + ' ' + (item.intuition || '')).toLowerCase();
        return blob.indexOf(qLower) !== -1;
      });

      var bodyCardsHtml = '';
      if (isFormulas) {
        bodyCardsHtml = filtered.length
          ? '<div class="sqx-lib-ref-formula-grid">' + filtered.map(function (f) {
              var varsHtml = Array.isArray(f.vars) && f.vars.length
                ? '<div class="sqx-lib-ref-vars">' + f.vars.map(function (v) {
                    var sym = Array.isArray(v) ? v[0] : (v.sym || '');
                    var desc = Array.isArray(v) ? v[1] : (v.desc || '');
                    return '<div class="sqx-lib-ref-var"><span class="sqx-lib-ref-sym">' + renderMathInline(sym) + '</span><span>' + renderMathInline(desc) + '</span></div>';
                  }).join('') + '</div>'
                : '';
              return '<article class="sqx-lib-paper-card">' +
                '<div class="sqx-lib-paper-top">' +
                  '<div class="sqx-lib-paper-badges">' +
                    '<span class="sqx-lib-paper-year font-mono">#' + esc(f.no || '') + '</span>' +
                    (f.cat ? '<span class="sqx-lib-tag is-spine">' + esc(f.cat) + '</span>' : '') +
                  '</div>' +
                '</div>' +
                '<h3 class="sqx-lib-paper-title">' + renderMathInline(f.title || '') + '</h3>' +
                '<div class="sqx-lib-math-box">' + renderMathBlock(f.expr || '') + '</div>' +
                varsHtml +
                (f.intuition ? '<div class="sqx-lib-paper-impact"><strong>物理直觉：</strong>' + renderMathInline(f.intuition) + '</div>' : '') +
              '</article>';
            }).join('') + '</div>'
          : '<div class="sqx-lib-empty">未找到匹配的公式速查卡。</div>';
      } else {
        bodyCardsHtml = filtered.length
          ? '<div class="sqx-lib-papers-grid">' + filtered.map(function (g) {
              return '<article class="sqx-lib-paper-card">' +
                '<div style="display:flex;flex-direction:column;gap:7px;">' +
                  '<div class="sqx-lib-paper-top">' +
                    '<div class="sqx-lib-paper-badges">' +
                      '<span class="sqx-lib-tag is-spine">' + esc(g.cat || '核心概念') + '</span>' +
                    '</div>' +
                    (g.href ? '<button type="button" class="sqx-ov-btn-ghost" data-lib-href="' + esc(g.href) + '">深入对应模块 →</button>' : '') +
                  '</div>' +
                  '<h3 class="sqx-lib-paper-title">' + renderMathInline(g.term || '') + '</h3>' +
                  (g.en ? '<div class="sqx-lib-paper-org font-mono">' + esc(g.en) + '</div>' : '') +
                  '<p class="sqx-lib-paper-tldr">' + renderMathInline(g.def || '') + '</p>' +
                  (g.intuition ? '<div class="sqx-lib-paper-impact"><strong>工程直觉：</strong>' + renderMathInline(g.intuition) + '</div>' : '') +
                '</div>' +
              '</article>';
            }).join('') + '</div>'
          : '<div class="sqx-lib-empty">未找到匹配的词典词条。</div>';
      }

      return '<div class="sqx-lib-scroll sqx-lib-papers-pane" data-scroll-id="ref-pane">' +
        '<div class="sqx-lib-papers-inner">' +
          '<div class="sqx-lib-papers-filters">' +
            '<div class="sqx-lib-papers-filter-row">' +
              '<div style="display:flex;align-items:center;gap:6px;">' +
                '<button type="button" class="sqx-lib-pill' + (!isFormulas ? ' is-active' : '') + '" data-lib-action="ref-sub" data-sub="glossary">核心词典 (' + glossary.length + ')</button>' +
                '<button type="button" class="sqx-lib-pill' + (isFormulas ? ' is-active' : '') + '" data-lib-action="ref-sub" data-sub="formulas">公式速查卡 (' + formulas.length + ')</button>' +
              '</div>' +
              '<div class="sqx-lib-papers-search-wrap">' +
                '<input type="search" class="sqx-lib-search" data-lib-input="ref-search" value="' + esc(st.refSearch) + '" placeholder="' + (isFormulas ? '搜公式名、变量如 KV / RoPE / Chinchilla…' : '搜 32 个核心概念词条如 MLA / MoE / GRPO…') + '" />' +
              '</div>' +
            '</div>' +
            '<div class="sqx-lib-papers-filter-row" style="justify-content:space-between">' +
              '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">' +
                cats.map(function (c) {
                  return '<button type="button" class="sqx-lib-book-pill' + (st.refCat === c ? ' is-active' : '') + '" data-lib-action="ref-cat" data-cat="' + esc(c) + '">' + esc(c === 'all' ? '全部分类' : c) + '</button>';
                }).join('') +
              '</div>' +
              '<span class="sqx-lib-side-stat font-mono">显示 ' + filtered.length + ' / ' + sourceList.length + '</span>' +
            '</div>' +
          '</div>' +
          bodyCardsHtml +
        '</div>' +
      '</div>';
    }

    function renderEditorialView() {
      var posts = getBlogPostsSafe();
      var papers = getPapersSafe();
      var d = getDataApi();
      var refTotal = ((d && typeof d.getGlossary === 'function') ? d.getGlossary().length : 32) +
        ((d && typeof d.getFormulaCards === 'function') ? d.getFormulaCards().length : 10);
      var subbar =
        '<div class="sqx-lib-ed-subbar">' +
          '<div class="sqx-lib-sub-toggle" role="tablist" aria-label="论文、专栏与参考词典切换">' +
            '<button type="button" role="tab" class="sqx-lib-sub-btn' + (st.editorialSub === 'blog' ? ' is-active' : '') + '" data-lib-action="ed-sub" data-sub="blog" aria-selected="' + (st.editorialSub === 'blog' ? 'true' : 'false') + '">' +
              (posts.length || 10) + ' 篇深度专栏' +
            '</button>' +
            '<button type="button" role="tab" class="sqx-lib-sub-btn' + (st.editorialSub === 'papers' ? ' is-active' : '') + '" data-lib-action="ed-sub" data-sub="papers" aria-selected="' + (st.editorialSub === 'papers' ? 'true' : 'false') + '">' +
              (papers.length || 32) + ' 篇奠基论文' +
            '</button>' +
            '<button type="button" role="tab" class="sqx-lib-sub-btn' + (st.editorialSub === 'reference' ? ' is-active' : '') + '" data-lib-action="ed-sub" data-sub="reference" aria-selected="' + (st.editorialSub === 'reference' ? 'true' : 'false') + '">' +
              '词典与公式 (' + (refTotal || 42) + ')' +
            '</button>' +
          '</div>' +
          '<span class="sqx-lib-side-stat">专栏、奠基论文与公式词典</span>' +
        '</div>';

      if (st.editorialSub === 'papers') return subbar + renderPapersSubView();
      if (st.editorialSub === 'reference') return subbar + renderReferenceSubView();
      return subbar + renderBlogSubView();
    }

    /* ---------- Root Render ---------- */

    function render(opts) {
      if (isDestroyed || !hostEl) return;
      var scrollSnap = captureScrolls();

      // Always cleanly tear down mounted sub-view (planner / hall), gliding pills & story scroll tracker before DOM rebuild
      teardownSubView();
      teardownPills();
      teardownStoryScroll();

      // Preserve active search input focus & cursor position on incremental typing
      var activeInputKey = '';
      var selStart = null;
      var selEnd = null;
      var activeEl = document.activeElement;
      if (activeEl && hostEl.contains(activeEl) && activeEl.hasAttribute('data-lib-input')) {
        activeInputKey = activeEl.getAttribute('data-lib-input') || '';
        try {
          selStart = activeEl.selectionStart;
          selEnd = activeEl.selectionEnd;
        } catch (_) {}
      }

      var totals = getTotalsSafe();
      var rmCnt = (totals && totals.roadmapNodes) ? totals.roadmapNodes : 125;
      var journeyCnt = (totals && totals.journeyStages) ? totals.journeyStages : 10;
      var storyCnt = (totals && totals.stories) ? totals.stories : 49;
      var blogCnt = (totals && totals.blogPosts) ? totals.blogPosts : 10;
      var paperCnt = (totals && totals.papers) ? totals.papers : 32;

      var segs = [
        { id: 'roadmap',   label: '技能树',     cnt: '5 线' },
        { id: 'journey',   label: '微课与情景', cnt: journeyCnt + '关+24题' },
        { id: 'stories',   label: '研发故事',   cnt: storyCnt + ' 章' },
        { id: 'editorial', label: '专栏论文词典', cnt: (blogCnt + paperCnt + 42) + ' 项' },
        { id: 'planner',   label: '定制课表',   cnt: '周计划' },
        { id: 'hall',      label: '排行与成就', cnt: '7 阶' }
      ];

      var segHtml = segs.map(function (s) {
        var active = s.id === st.section;
        return '<button type="button" role="tab" class="sqx-lib-seg-btn' + (active ? ' is-active' : '') + '" data-lib-action="section" data-section="' + s.id + '" aria-selected="' + (active ? 'true' : 'false') + '">' +
          '<span>' + esc(s.label) + '</span>' +
          '<span class="sqx-lib-seg-cnt">' + esc(s.cnt) + '</span>' +
        '</button>';
      }).join('');

      var neededDatasets = getDatasetsForSection(st.section, st.editorialSub);
      var pendingDatasets = getPendingDatasets(neededDatasets);
      var isExternalSection = st.section === 'planner' || st.section === 'hall';
      var bodyContent = '';
      if (pendingDatasets.length) {
        bodyContent = renderLazyPlaceholder(st.section);
      } else if (isExternalSection) {
        bodyContent = '<div class="sqx-lib-scroll sqx-lib-ext-host" data-lib-ext-host data-scroll-id="lib-ext"></div>';
      } else if (st.section === 'roadmap') {
        bodyContent = renderRoadmapView();
      } else if (st.section === 'journey') {
        bodyContent = renderJourneyView();
      } else if (st.section === 'stories') {
        bodyContent = renderStoriesView();
      } else {
        bodyContent = renderEditorialView();
      }

      hostEl.innerHTML =
        '<div class="sqx-lib-root">' +
          '<header class="sqx-lib-topbar">' +
            '<div class="sqx-lib-seg" role="tablist" aria-label="体系与书房六馆切换">' + segHtml + '</div>' +
            '<div class="sqx-lib-topbar-meta">' +
              '<span>离线书房</span>' +
            '</div>' +
          '</header>' +
          '<div class="sqx-lib-body">' + bodyContent + '</div>' +
        '</div>';

      if (pendingDatasets.length) {
        var dLazy = getDataApi();
        if (dLazy && typeof dLazy.ensureDataset === 'function') {
          var reqSeq = ++lazyLoadSeq;
          var targetSec = st.section;
          var targetEdSub = st.editorialSub;
          Promise.resolve(dLazy.ensureDataset(pendingDatasets)).then(function () {
            if (isDestroyed || reqSeq !== lazyLoadSeq) return;
            if (st.section === targetSec && (targetSec !== 'editorial' || st.editorialSub === targetEdSub)) {
              render(opts);
            }
          }).catch(function () {});
        }
        return;
      }

      if (isExternalSection) {
        var extHost = hostEl.querySelector('[data-lib-ext-host]');
        if (extHost) {
          var tlMod = root.SQX_ATLAS_TIMELINE;
          if (st.section === 'planner') {
            if (tlMod && typeof tlMod.mountPlanner === 'function') {
              try {
                mountedSubView = tlMod.mountPlanner(extHost, {
                  compact: false,
                  onJumpTask: handleJumpTask,
                  showToast: notifyToast
                });
              } catch (_) {
                extHost.innerHTML = renderExtFallback('定制周课表', '五维学习画像定制周课表加载异常，请稍后重试。');
              }
            } else {
              extHost.innerHTML = renderExtFallback('定制周课表', '等待演化与计划模块 (SQX_ATLAS_TIMELINE.mountPlanner) 加载。');
            }
          } else if (st.section === 'hall') {
            if (tlMod && typeof tlMod.mountHallOfFame === 'function') {
              try {
                mountedSubView = tlMod.mountHallOfFame(extHost, {
                  compact: false,
                  showToast: notifyToast
                });
              } catch (_) {
                extHost.innerHTML = renderExtFallback('排行与成就馆', '七阶丝弦榜与成就馆加载异常，请稍后重试。');
              }
            } else {
              extHost.innerHTML = renderExtFallback('排行与成就馆', '等待排行与成就模块 (SQX_ATLAS_TIMELINE.mountHallOfFame) 加载。');
            }
          }
        }
      }

      restoreScrolls(scrollSnap, opts && opts.resetScroll);

      // Hydrate gliding spring segmented bars (6-馆 sub-nav + editorial sub-toggle)
      var mainSegEl = hostEl.querySelector('.sqx-lib-seg');
      if (mainSegEl) {
        var mainCtrl = attachGlidingSeg(mainSegEl, '.sqx-lib-seg-btn', segPrevGeom, 'lib-main-seg');
        if (mainCtrl) pillControllers.push(mainCtrl);
      }
      var edSubEl = hostEl.querySelector('.sqx-lib-sub-toggle');
      if (edSubEl) {
        var edCtrl = attachGlidingSeg(edSubEl, '.sqx-lib-sub-btn', segPrevGeom, 'lib-ed-sub');
        if (edCtrl) pillControllers.push(edCtrl);
      }

      // Bind Apple Books reading scroll-progress hairline bar
      if (st.section === 'stories') {
        var readerScroller = hostEl.querySelector('[data-scroll-id="story-reader"]');
        var progressFill = hostEl.querySelector('[data-slot="story-progress-fill"]');
        var progressPct = hostEl.querySelector('[data-slot="story-progress-pct"]');
        if (readerScroller && progressFill) {
          var syncStoryProgress = function () {
            var maxScroll = Math.max(0, readerScroller.scrollHeight - readerScroller.clientHeight);
            var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, readerScroller.scrollTop / maxScroll)) : 0;
            progressFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
            if (progressPct) {
              progressPct.textContent = Math.round(ratio * 100) + '%';
            }
          };
          readerScroller.addEventListener('scroll', syncStoryProgress, { passive: true });
          syncStoryProgress();
          storyScrollCleanup = function () {
            readerScroller.removeEventListener('scroll', syncStoryProgress);
          };
        }
      }

      // Clear one-shot dilemma reveal animation flag after render
      st.justRevealedDilemma = '';

      if (activeInputKey) {
        var nextInput = hostEl.querySelector('[data-lib-input="' + activeInputKey + '"]');
        if (nextInput) {
          nextInput.focus();
          if (typeof selStart === 'number' && typeof selEnd === 'number') {
            try { nextInput.setSelectionRange(selStart, selEnd); } catch (_) {}
          }
        }
      }
    }

    /* ---------- Event Delegation ---------- */

    function onClick(ev) {
      var target = ev.target;
      if (!target || !hostEl.contains(target)) return;

      // Internal link routing
      var hrefEl = target.closest ? target.closest('[data-lib-href]') : null;
      if (hrefEl && hostEl.contains(hrefEl)) {
        ev.preventDefault();
        handleInternalHref(hrefEl.getAttribute('data-lib-href'));
        return;
      }

      var actEl = target.closest ? target.closest('[data-lib-action]') : null;
      if (!actEl || !hostEl.contains(actEl)) return;
      var act = actEl.getAttribute('data-lib-action');

      if (act === 'section') {
        var sec = actEl.getAttribute('data-section');
        if (sec && sec !== st.section) {
          haptic('tick');
          st.section = sec;
          notifySectionChange();
          render({ resetScroll: { 'lib-ext': true } });
        }
      } else if (act === 'rm-role') {
        var role = actEl.getAttribute('data-role');
        if (role && role !== st.roadmapRole) {
          haptic('tick');
          st.roadmapRole = role;
          st.selectedNodeId = '';
          render({ resetScroll: { 'rm-stages': true, 'rm-inspector': true } });
        }
      } else if (act === 'rm-toggle') {
        ev.stopPropagation();
        var nid = actEl.getAttribute('data-node-id');
        if (nid) {
          var res = toggleRoadmapNodeSafe(nid);
          haptic(res && res.checked ? 'commitOk' : 'tick');
          render();
        }
      } else if (act === 'rm-select') {
        var sid = actEl.getAttribute('data-node-id');
        if (sid && sid !== st.selectedNodeId) {
          haptic('tick');
          st.selectedNodeId = sid;
          render({ resetScroll: { 'rm-inspector': true } });
        }
      } else if (act === 'rm-hint') {
        var hk = actEl.getAttribute('data-hint-key');
        if (hk) {
          st.expandedHints[hk] = !st.expandedHints[hk];
          haptic('tick');
          render();
        }
      } else if (act === 'journey-sub') {
        var jSub = actEl.getAttribute('data-sub');
        if ((jSub === 'stages' || jSub === 'scenarios') && jSub !== st.journeySub) {
          haptic('tick');
          st.journeySub = jSub;
          render();
        }
      } else if (act === 'sc-domain') {
        var scDom = actEl.getAttribute('data-domain');
        if (scDom && scDom !== st.scenarioDomain) {
          haptic('tick');
          st.scenarioDomain = scDom;
          render({ resetScroll: { 'scenarios-pane': true } });
        }
      } else if (act === 'sc-wrong') {
        st.scenarioWrongOnly = !st.scenarioWrongOnly;
        haptic('tick');
        render({ resetScroll: { 'scenarios-pane': true } });
      } else if (act === 'sc-answer') {
        var scId = actEl.getAttribute('data-scid');
        var scChosen = parseInt(actEl.getAttribute('data-opt'), 10);
        var scCorrect = parseInt(actEl.getAttribute('data-correct'), 10);
        if (scId && Number.isFinite(scChosen)) {
          var scOk = scChosen === scCorrect;
          haptic(scOk ? 'commitOk' : 'commitReview');
          var dSc = getDataApi();
          if (dSc && typeof dSc.recordScenarioAnswer === 'function') {
            try { dSc.recordScenarioAnswer(scId, scChosen, scOk); } catch (_) {}
          }
          render();
        }
      } else if (act === 'ref-sub') {
        var rSub = actEl.getAttribute('data-sub');
        if ((rSub === 'glossary' || rSub === 'formulas') && rSub !== st.refSub) {
          haptic('tick');
          st.refSub = rSub;
          st.refCat = 'all';
          render({ resetScroll: { 'ref-pane': true } });
        }
      } else if (act === 'ref-cat') {
        var rCat = actEl.getAttribute('data-cat');
        if (rCat && rCat !== st.refCat) {
          haptic('tick');
          st.refCat = rCat;
          render({ resetScroll: { 'ref-pane': true } });
        }
      } else if (act === 'journey-select') {
        var jid = actEl.getAttribute('data-stage-id');
        if (jid && jid !== st.journeyStageId) {
          haptic('tick');
          st.journeyStageId = jid;
          render({ resetScroll: { 'journey-pane': true } });
        }
      } else if (act === 'journey-answer') {
        var qid = actEl.getAttribute('data-qid');
        var chosen = parseInt(actEl.getAttribute('data-opt'), 10);
        var correct = parseInt(actEl.getAttribute('data-correct'), 10);
        if (qid && Number.isFinite(chosen)) {
          var isOk = chosen === correct;
          haptic(isOk ? 'commitOk' : 'commitReview');
          var d = getDataApi();
          if (d && typeof d.recordQuizAnswer === 'function') {
            try { d.recordQuizAnswer(qid, chosen, isOk); } catch (_) {}
          }
          render();
        }
      } else if (act === 'story-book') {
        var bk = actEl.getAttribute('data-book');
        if (bk && bk !== st.storyBook) {
          haptic('tick');
          st.storyBook = bk;
          render({ resetScroll: { 'story-list': true } });
        }
      } else if (act === 'story-select') {
        var stId = actEl.getAttribute('data-story-id');
        if (stId && stId !== st.storyId) {
          haptic('tick');
          st.storyId = stId;
          render({ resetScroll: { 'story-reader': true } });
        }
      } else if (act === 'paper-mode') {
        var nextPaper = actEl.getAttribute('data-paper');
        if (nextPaper === 'warm' || nextPaper === 'porcelain' || nextPaper === 'night') {
          st.readerPaper = nextPaper;
          writeJsonStorage(READER_PAPER_KEY, nextPaper);
          haptic('tick');
          var wrapEl = hostEl.querySelector('.sqx-lib-reader-wrap');
          if (wrapEl) {
            wrapEl.setAttribute('data-paper', nextPaper);
            var pBtns = wrapEl.querySelectorAll('[data-lib-action="paper-mode"]');
            for (var pb = 0; pb < pBtns.length; pb++) {
              var isActPaper = pBtns[pb].getAttribute('data-paper') === nextPaper;
              pBtns[pb].classList.toggle('is-active', isActPaper);
              pBtns[pb].setAttribute('aria-pressed', isActPaper ? 'true' : 'false');
            }
          } else {
            render();
          }
        }
      } else if (act === 'fs-dec' || act === 'fs-inc') {
        var idx = FONT_STEPS.indexOf(st.readerFs);
        if (idx === -1) idx = 2;
        var nextIdx = act === 'fs-inc' ? Math.min(FONT_STEPS.length - 1, idx + 1) : Math.max(0, idx - 1);
        if (nextIdx !== idx) {
          st.readerFs = FONT_STEPS[nextIdx];
          writeJsonStorage(READER_FS_KEY, st.readerFs);
          haptic('tick');
          render();
        }
      } else if (act === 'story-read') {
        var rSid = actEl.getAttribute('data-story-id');
        if (rSid) {
          var nowRead = toggleStoryReadState(rSid);
          haptic(nowRead ? 'commitOk' : 'tick');
          notifyToast(nowRead ? ('已标记章节 ' + rSid + ' 为已读') : ('已取消章节 ' + rSid + ' 已读标记'));
          render();
        }
      } else if (act === 'pick-dilemma') {
        var cKey = actEl.getAttribute('data-card-key');
        var letter = actEl.getAttribute('data-letter');
        var teamLtr = actEl.getAttribute('data-team-letter') || '';
        if (cKey && letter) {
          saveStoryDilemmaChoice(cKey, letter);
          st.justRevealedDilemma = cKey;
          haptic(teamLtr && letter === teamLtr ? 'know' : 'flip');
          render();
        }
      } else if (act === 'ed-sub') {
        var sub = actEl.getAttribute('data-sub');
        if (sub && sub !== st.editorialSub) {
          haptic('tick');
          st.editorialSub = sub;
          render();
        }
      } else if (act === 'blog-cat') {
        var cat = actEl.getAttribute('data-cat');
        if (cat && cat !== st.blogCat) {
          haptic('tick');
          st.blogCat = cat;
          render({ resetScroll: { 'blog-list': true } });
        }
      } else if (act === 'blog-select') {
        var bSlug = actEl.getAttribute('data-slug');
        if (bSlug && bSlug !== st.blogSlug) {
          haptic('tick');
          st.blogSlug = bSlug;
          render({ resetScroll: { 'blog-pane': true } });
        }
      } else if (act === 'paper-era') {
        var era = actEl.getAttribute('data-era');
        if (era && era !== st.paperEra) {
          haptic('tick');
          st.paperEra = era;
          render({ resetScroll: { 'papers-pane': true } });
        }
      } else if (act === 'paper-track') {
        var trk = actEl.getAttribute('data-track');
        if (trk && trk !== st.paperTrack) {
          haptic('tick');
          st.paperTrack = trk;
          render({ resetScroll: { 'papers-pane': true } });
        }
      } else if (act === 'paper-read') {
        var pid = actEl.getAttribute('data-paper-id');
        if (pid) {
          var pNow = togglePaperReadState(pid);
          haptic(pNow ? 'commitOk' : 'tick');
          render();
        }
      } else if (act === 'open-op') {
        var opSlug = actEl.getAttribute('data-slug');
        haptic('pluck');
        if (opSlug && typeof safeApi.selectOperator === 'function') safeApi.selectOperator(opSlug);
        else if (typeof safeApi.setMode === 'function') safeApi.setMode('arena');
      } else if (act === 'open-iv') {
        var ivId = actEl.getAttribute('data-id');
        haptic('pluck');
        if (ivId && typeof safeApi.selectInterview === 'function') safeApi.selectInterview(ivId);
        else if (typeof safeApi.setMode === 'function') safeApi.setMode('flashcards');
      } else if (act === 'open-model') {
        var mKey = actEl.getAttribute('data-model-key');
        haptic('pluck');
        if (mKey && typeof safeApi.selectModel === 'function') safeApi.selectModel(mKey);
        else if (typeof safeApi.setMode === 'function') safeApi.setMode('workbench');
      }
    }

    function onInput(ev) {
      var target = ev.target;
      if (!target || !hostEl.contains(target)) return;
      var key = target.getAttribute('data-lib-input');
      if (key === 'story-search') {
        st.storySearch = String(target.value || '');
        render({ resetScroll: { 'story-list': true } });
      } else if (key === 'paper-search') {
        st.paperSearch = String(target.value || '');
        render({ resetScroll: { 'papers-pane': true } });
      } else if (key === 'ref-search') {
        st.refSearch = String(target.value || '');
        render({ resetScroll: { 'ref-pane': true } });
      }
    }

    function onRoleSync(ev) {
      if (isDestroyed) return;
      var r = ev && ev.detail && ev.detail.role;
      if (r && st.roadmapRole !== 'master' && r !== st.roadmapRole) {
        st.roadmapRole = r;
        st.selectedNodeId = '';
        if (st.section === 'roadmap') render();
      }
    }

    function openSection(sectionId, extra) {
      var key = String(sectionId || '').trim().toLowerCase();
      if (key === 'papers') {
        st.section = 'editorial';
        st.editorialSub = 'papers';
      } else if (key === 'reference' || key === 'glossary' || key === 'formulas') {
        st.section = 'editorial';
        st.editorialSub = 'reference';
        if (key === 'glossary' || key === 'formulas') st.refSub = key;
      } else if (key === 'blog' || key === 'columns') {
        st.section = 'editorial';
        st.editorialSub = 'blog';
      } else if (key === 'scenarios') {
        st.section = 'journey';
        st.journeySub = 'scenarios';
      } else if (key === 'plan' || key === 'schedule' || key === 'planner') {
        st.section = 'planner';
      } else if (key === 'hall' || key === 'leaderboard' || key === 'achievements' || key === 'rank') {
        st.section = 'hall';
      } else if (key === 'roadmap' || key === 'journey' || key === 'stories' || key === 'editorial') {
        st.section = key;
        if (key === 'journey') st.journeySub = 'stages';
      }
      if (extra && typeof extra === 'object') {
        if (extra.role) st.roadmapRole = String(extra.role);
        if (extra.stageId) { st.journeyStageId = String(extra.stageId); st.journeySub = 'stages'; }
        if (extra.journeySub === 'stages' || extra.journeySub === 'scenarios') st.journeySub = extra.journeySub;
        if (extra.storyId) st.storyId = String(extra.storyId);
        if (extra.sub === 'papers' || extra.sub === 'blog' || extra.sub === 'reference') st.editorialSub = extra.sub;
        if (extra.refSub === 'glossary' || extra.refSub === 'formulas') st.refSub = extra.refSub;
      }
      notifySectionChange();
      render({ resetScroll: { 'rm-stages': true, 'journey-pane': true, 'scenarios-pane': true, 'story-reader': true, 'blog-pane': true, 'papers-pane': true, 'ref-pane': true, 'lib-ext': true } });
    }

    function openStory(storyId) {
      var sid = String(storyId || '').trim();
      st.section = 'stories';
      st.storyBook = 'all';
      st.storySearch = '';
      if (sid) st.storyId = sid;
      notifySectionChange();
      render({ resetScroll: { 'story-reader': true } });
    }

    function onWindowResize() {
      if (isDestroyed) return;
      for (var pi = 0; pi < pillControllers.length; pi++) {
        var pc = pillControllers[pi];
        if (!pc) continue;
        try {
          if (typeof pc.sync === 'function') pc.sync(true);
          else if (typeof pc.update === 'function') pc.update();
        } catch (_) {}
      }
    }

    hostEl.addEventListener('click', onClick);
    hostEl.addEventListener('input', onInput);
    root.addEventListener('sqx-native-role', onRoleSync);
    root.addEventListener('resize', onWindowResize);

    render();

    function destroy() {
      isDestroyed = true;
      teardownSubView();
      teardownPills();
      teardownStoryScroll();
      hostEl.removeEventListener('click', onClick);
      hostEl.removeEventListener('input', onInput);
      root.removeEventListener('sqx-native-role', onRoleSync);
      root.removeEventListener('resize', onWindowResize);
    }

    return {
      destroy: destroy,
      refresh: function () { render(); },
      openSection: openSection,
      openStory: openStory
    };
  }

  root.SQX_DESKTOP_LIBRARY = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
