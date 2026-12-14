/* ============================================================================
   三七弦 · 移动端 Tab 3「榜单」Pocket Frontier Radar (tactile-lab.js)
   契约出口：window.SQX_MOBILE_LAB = { mount(hostEl, opts) } -> { destroy(), refresh() }
   数据源：window.SQX_BENCHMARKS_DATA（312 台核验前沿模型），优雅回退 SQX_NATIVE_DATA.getBenchmarks(100)
   设计基准：Apple Stocks × App Store Top Charts 极净口袋排行榜 + 弹簧详情抽屉
   ============================================================================ */
(function (root) {
  'use strict';

  var PAGE_SIZE = 35;
  var FALLBACK_QUEUE_KEY = 'sqx_desk_queue_v1';

  var SEGMENTS = [
    { key: 'overall', label: '综合', metricLabel: 'ECI 综合能力指数' },
    { key: 'open',    label: '开源', metricLabel: '开源权重 · ECI 优先' },
    { key: 'science', label: '科学', metricLabel: 'GPQA Diamond 博士科学' },
    { key: 'math',    label: '数学', metricLabel: 'FrontierMath 前沿数学' }
  ];

  /* 七大核心机构优先绑定 tokens.css 光学双主题色阶变量 */
  var CORE_ORG_VAR = {
    openai:    'var(--co-openai, #139271)',
    anthropic: 'var(--co-anthropic, #d4881a)',
    google:    'var(--co-google, #d1453d)',
    meta:      'var(--co-meta, #0e84a2)',
    deepseek:  'var(--co-deepseek, #3961df)',
    alibaba:   'var(--co-alibaba, #7048d6)',
    xai:       'var(--co-xai, #2b303a)'
  };

  /* 其余机构的暗场等亮提亮色，避免深蓝/深绿在黑曜石背景偏暗 */
  var DARK_ORG_HEX = {
    mistral:   '#f59e0b',
    moonshot:  '#60a5fa',
    zai:       '#2dd4bf',
    nvidia:    '#a3e635',
    minimax:   '#f472b6',
    allenai:   '#f87171',
    xiaomi:    '#fb923c',
    amazon:    '#fbbf24',
    microsoft: '#38bdf8',
    cohere:    '#a3e635',
    baidu:     '#60a5fa',
    bytedance: '#38bdf8',
    meituan:   '#facc15',
    tencent:   '#2dd4bf',
    liquid:    '#818cf8',
    stepfun:   '#38bdf8',
    other:     '#9ca3af'
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHaptic(kind) {
    try {
      var h = root.SQX_HAPTICS;
      if (h && typeof h[kind] === 'function') h[kind]();
    } catch (_) {}
  }

  function isDarkTheme(el) {
    try {
      if (el && typeof el.closest === 'function' && el.closest('[data-theme="dark"]')) return true;
      if (typeof document !== 'undefined' && document.documentElement) {
        return document.documentElement.getAttribute('data-theme') === 'dark';
      }
    } catch (_) {}
    return false;
  }

  function cleanProse(input) {
    if (input == null) return '';
    return String(input)
      .replace(/\\(?:text|mathrm|mathbf)\{([^{}]+)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
      .replace(/\\times\b/g, '×')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\le\b|\\leq\b/g, '≤')
      .replace(/\\ge\b|\\geq\b/g, '≥')
      .replace(/\$\$/g, '')
      .trim();
  }

  function numOrNull(val) {
    if (val == null || val === '') return null;
    var n = Number(val);
    return isFinite(n) ? n : null;
  }

  function formatYearMonth(dt) {
    var s = String(dt || '').trim();
    if (s.length >= 7) return s.slice(0, 7);
    return s || '—';
  }

  function formatContextShort(ctx) {
    var n = Number(ctx);
    if (!isFinite(n) || n <= 0) return '';
    if (n >= 1000000) {
      var m = n / 1048576;
      return (Math.abs(m - Math.round(m)) < 0.08 ? Math.round(m) : m.toFixed(1)) + 'M';
    }
    if (n >= 1024) return Math.round(n / 1024) + 'K';
    return String(Math.round(n));
  }

  function formatPriceVal(v) {
    var n = Number(v);
    if (!isFinite(n) || n < 0) return '—';
    if (n === 0) return '$0';
    if (n >= 10) return '$' + (Math.abs(n - Math.round(n)) < 0.05 ? Math.round(n) : n.toFixed(1));
    if (n >= 1) return '$' + (Math.abs(n - Math.round(n)) < 0.02 ? Math.round(n) : n.toFixed(2).replace(/0$/, ''));
    return '$' + n.toFixed(2).replace(/\.?0+$/, '');
  }

  function formatRank(idx) {
    var r = idx + 1;
    return r < 10 ? ('0' + r) : String(r);
  }

  /* 严格匹配 154 台知识库模型键（避免 SQX_NATIVE_DATA.getModelByKey 默认回退 deepseek-v3 造成误匹配） */
  function buildKbKeySet() {
    var set = Object.create(null);
    var i;
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModels === 'function') {
        var list = root.SQX_NATIVE_DATA.getModels();
        if (Array.isArray(list)) {
          for (i = 0; i < list.length; i++) {
            if (list[i] && list[i].key) set[String(list[i].key)] = true;
          }
        }
      }
    } catch (_) {}
    try {
      if (root.SQX_KB && Array.isArray(root.SQX_KB.MODELS)) {
        for (i = 0; i < root.SQX_KB.MODELS.length; i++) {
          if (root.SQX_KB.MODELS[i] && root.SQX_KB.MODELS[i].key) {
            set[String(root.SQX_KB.MODELS[i].key)] = true;
          }
        }
      }
    } catch (_) {}
    return set;
  }

  function matchKbKey(kbSet, m) {
    var candidates = [];
    if (m.kb) candidates.push(String(m.kb).trim());
    if (m.k) candidates.push(String(m.k).trim());
    for (var i = 0; i < candidates.length; i++) {
      var cand = candidates[i];
      if (!cand) continue;
      if (kbSet[cand]) return cand;
      try {
        if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModelByKey === 'function') {
          var found = root.SQX_NATIVE_DATA.getModelByKey(cand);
          if (found && String(found.key) === cand) return cand;
        }
      } catch (_) {}
    }
    return '';
  }

  function resolveOrgColor(orgId, orgHex, dark) {
    var id = String(orgId || '').toLowerCase();
    if (CORE_ORG_VAR[id]) return CORE_ORG_VAR[id];
    if (dark && DARK_ORG_HEX[id]) return DARK_ORG_HEX[id];
    if (orgHex) return orgHex;
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getCompanyHex === 'function') {
        return root.SQX_NATIVE_DATA.getCompanyHex(id);
      }
    } catch (_) {}
    return dark ? '#9ca3af' : '#6e6e73';
  }

  function buildFallbackSummary(item) {
    var parts = [];
    var datePart = item.date ? ('于 ' + item.date + ' 发布') : '收录';
    var kindPart = item.dec || (item.openWeight ? '开源权重模型' : '闭源前沿模型');
    parts.push(item.orgName + ' ' + datePart + '的' + kindPart);
    var archBits = [];
    if (item.arch && item.arch.tp) {
      var tp = Number(item.arch.tp);
      var tpStr = tp >= 1000 ? ((tp / 1000).toFixed(1).replace(/\.0$/, '') + 'T') : (tp + 'B');
      if (item.arch.ap && Number(item.arch.ap) < tp) {
        archBits.push(tpStr + ' 总参 / ' + item.arch.ap + 'B 激活');
      } else {
        archBits.push(tpStr + ' 参数');
      }
    }
    if (item.arch && item.arch.ctx) {
      var ctxStr = formatContextShort(item.arch.ctx);
      if (ctxStr) archBits.push(ctxStr + ' 上下文');
    }
    var head = parts[0] + (archBits.length ? '（' + archBits.join(' · ') + '）' : '');
    var scoreBits = [];
    if (item.scores.eci != null) scoreBits.push('ECI ' + item.scores.eci.toFixed(1));
    if (item.scores.gpqa != null) scoreBits.push('GPQA ' + item.scores.gpqa.toFixed(1) + '%');
    if (item.scores.frontiermath != null) scoreBits.push('FrontierMath ' + item.scores.frontiermath.toFixed(1) + '%');
    if (scoreBits.length) return head + '；已核验 ' + scoreBits.join('、') + '。';
    return head + '。';
  }

  function loadNormalizedDataset() {
    var kbSet = buildKbKeySet();
    var bd = root.SQX_BENCHMARKS_DATA;

    if (bd && Array.isArray(bd.models) && bd.models.length > 0) {
      var orgs = bd.orgs || {};
      var stats = bd.stats || {};
      var models = [];

      for (var i = 0; i < bd.models.length; i++) {
        var raw = bd.models[i];
        if (!raw || !raw.k) continue;
        var s = raw.s || {};
        var orgObj = orgs[raw.o] || null;
        var orgName = (orgObj && (orgObj.zh || orgObj.name)) || raw.o || '其他机构';
        var orgHex = (orgObj && orgObj.hex) || '';
        var prIn = raw.pr ? numOrNull(raw.pr.in) : null;
        var prOut = raw.pr ? numOrNull(raw.pr.out) : null;
        var pr = ((prIn !== null && prIn > 0) || (prOut !== null && prOut > 0))
          ? { in: prIn || 0, out: prOut || 0 }
          : null;

        var item = {
          key: String(raw.k),
          name: cleanProse(raw.n || raw.k),
          orgId: String(raw.o || 'other'),
          orgName: cleanProse(orgName),
          orgHex: orgHex,
          date: String(raw.dt || ''),
          dateShort: formatYearMonth(raw.dt),
          openWeight: raw.ow === 1 || raw.ow === true,
          dec: cleanProse(raw.dec || (raw.ow ? '开源权重' : '闭源旗舰')),
          kbKey: matchKbKey(kbSet, raw),
          zh: cleanProse(raw.zh || ''),
          arch: raw.a || null,
          price: pr,
          scores: {
            eci: s.eci ? numOrNull(s.eci.v) : null,
            gpqa: s.gpqa_diamond ? numOrNull(s.gpqa_diamond.v) : null,
            frontiermath: s.frontiermath ? numOrNull(s.frontiermath.v) : null,
            lmarena: s.lmarena_text ? numOrNull(s.lmarena_text.v) : null,
            webdev: s.webdev_arena ? numOrNull(s.webdev_arena.v) : null,
            swe: s.swe_bench_verified ? numOrNull(s.swe_bench_verified.v) : null
          }
        };
        if (!item.zh) item.zh = buildFallbackSummary(item);
        models.push(item);
      }

      return {
        models: models,
        stats: {
          rankedModels: Number(stats.rankedModels) || models.length,
          totalScores: Number(stats.totalScores) || 0,
          sourcesActive: Number(stats.sourcesActive) || 0
        }
      };
    }

    /* 优雅降级至 SQX_NATIVE_DATA.getBenchmarks(100) */
    var fallbackRows = [];
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getBenchmarks === 'function') {
        fallbackRows = root.SQX_NATIVE_DATA.getBenchmarks(100) || [];
      }
    } catch (_) {}

    var mapped = [];
    for (var j = 0; j < fallbackRows.length; j++) {
      var b = fallbackRows[j];
      if (!b || !b.key) continue;
      var fb = {
        key: String(b.key),
        name: cleanProse(b.name || b.key),
        orgId: String(b.org || 'other').toLowerCase(),
        orgName: cleanProse(b.org || '其他机构'),
        orgHex: b.orgHex || '',
        date: String(b.date || ''),
        dateShort: formatYearMonth(b.date),
        openWeight: Boolean(b.openWeight),
        dec: b.openWeight ? '开源权重' : '闭源旗舰',
        kbKey: matchKbKey(kbSet, { k: b.key }),
        zh: '',
        arch: null,
        price: null,
        scores: {
          eci: numOrNull(b.eci),
          gpqa: numOrNull(b.gpqa),
          frontiermath: numOrNull(b.frontierMath),
          lmarena: null,
          webdev: null,
          swe: null
        }
      };
      fb.zh = buildFallbackSummary(fb);
      mapped.push(fb);
    }

    return {
      models: mapped,
      stats: {
        rankedModels: mapped.length,
        totalScores: 0,
        sourcesActive: 0
      }
    };
  }

  /* 电脑端深挖队列读写封装（优先对接 window.SQX_DESK_QUEUE，带安全本地降级） */
  function readFallbackQueue() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(FALLBACK_QUEUE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeFallbackQueue(list) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(FALLBACK_QUEUE_KEY, JSON.stringify(list));
      }
    } catch (_) {}
  }

  function isQueuedInDesk(id) {
    try {
      var dq = root.SQX_DESK_QUEUE;
      if (dq) {
        if (typeof dq.has === 'function') return Boolean(dq.has(id));
        if (typeof dq.contains === 'function') return Boolean(dq.contains(id));
        var arr = typeof dq.getAll === 'function' ? dq.getAll()
          : (typeof dq.list === 'function' ? dq.list() : null);
        if (Array.isArray(arr)) {
          for (var i = 0; i < arr.length; i++) {
            if (arr[i] && arr[i].id === id) return true;
          }
          return false;
        }
      }
    } catch (_) {}
    var fb = readFallbackQueue();
    for (var j = 0; j < fb.length; j++) {
      if (fb[j] && fb[j].id === id) return true;
    }
    return false;
  }

  function toggleDeskQueueItem(payload) {
    try {
      var dq = root.SQX_DESK_QUEUE;
      if (dq && typeof dq.toggle === 'function') {
        var res = dq.toggle(payload);
        if (typeof res === 'boolean') return res;
        return isQueuedInDesk(payload.id);
      }
    } catch (_) {}

    var list = readFallbackQueue();
    var idx = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === payload.id) {
        idx = i;
        break;
      }
    }
    var added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.unshift({
        id: payload.id,
        kind: payload.kind,
        title: payload.title,
        meta: payload.meta,
        modelKey: payload.modelKey || '',
        addedAt: Date.now()
      });
      added = true;
    }
    writeFallbackQueue(list);
    return added;
  }

  function buildDeskQueueMeta(item) {
    if (item.scores.eci != null) return item.orgName + ' · ECI ' + item.scores.eci.toFixed(1);
    if (item.scores.gpqa != null) return item.orgName + ' · GPQA ' + item.scores.gpqa.toFixed(1) + '%';
    if (item.scores.frontiermath != null) return item.orgName + ' · FrontierMath ' + item.scores.frontiermath.toFixed(1) + '%';
    return item.orgName + ' · ' + item.dateShort;
  }

  /* 按当前视角排序并计算可视化比例尺 */
  function buildRankedView(models, tabKey) {
    var rows = [];
    var i, m;

    if (tabKey === 'overall') {
      for (i = 0; i < models.length; i++) {
        m = models[i];
        if (m.scores.eci != null) rows.push(m);
      }
      rows.sort(function (a, b) {
        if (b.scores.eci !== a.scores.eci) return b.scores.eci - a.scores.eci;
        var ag = a.scores.gpqa != null ? a.scores.gpqa : -1;
        var bg = b.scores.gpqa != null ? b.scores.gpqa : -1;
        if (bg !== ag) return bg - ag;
        return b.date.localeCompare(a.date);
      });
      var maxEci = rows.length ? rows[0].scores.eci : 200;
      return {
        rows: rows.map(function (item) {
          return {
            item: item,
            scoreText: item.scores.eci.toFixed(1),
            scorePrefix: '',
            barPct: maxEci > 0 ? Math.max(4, Math.min(100, (item.scores.eci / maxEci) * 100)) : 0
          };
        }),
        count: rows.length
      };
    }

    if (tabKey === 'open') {
      var withEci = [];
      var gpqaFallback = [];
      for (i = 0; i < models.length; i++) {
        m = models[i];
        if (!m.openWeight) continue;
        if (m.scores.eci != null) withEci.push(m);
        else if (m.scores.gpqa != null) gpqaFallback.push(m);
      }
      withEci.sort(function (a, b) {
        if (b.scores.eci !== a.scores.eci) return b.scores.eci - a.scores.eci;
        var ag = a.scores.gpqa != null ? a.scores.gpqa : -1;
        var bg = b.scores.gpqa != null ? b.scores.gpqa : -1;
        if (bg !== ag) return bg - ag;
        return b.date.localeCompare(a.date);
      });
      gpqaFallback.sort(function (a, b) {
        if (b.scores.gpqa !== a.scores.gpqa) return b.scores.gpqa - a.scores.gpqa;
        return b.date.localeCompare(a.date);
      });
      var maxOpenEci = withEci.length ? withEci[0].scores.eci : 180;
      var combined = [];
      for (i = 0; i < withEci.length; i++) {
        combined.push({
          item: withEci[i],
          scoreText: withEci[i].scores.eci.toFixed(1),
          scorePrefix: '',
          barPct: maxOpenEci > 0 ? Math.max(4, Math.min(100, (withEci[i].scores.eci / maxOpenEci) * 100)) : 0
        });
      }
      for (i = 0; i < gpqaFallback.length; i++) {
        combined.push({
          item: gpqaFallback[i],
          scoreText: gpqaFallback[i].scores.gpqa.toFixed(1) + '%',
          scorePrefix: 'GPQA',
          barPct: Math.max(4, Math.min(100, gpqaFallback[i].scores.gpqa))
        });
      }
      return { rows: combined, count: combined.length };
    }

    if (tabKey === 'science') {
      for (i = 0; i < models.length; i++) {
        m = models[i];
        if (m.scores.gpqa != null) rows.push(m);
      }
      rows.sort(function (a, b) {
        if (b.scores.gpqa !== a.scores.gpqa) return b.scores.gpqa - a.scores.gpqa;
        var ae = a.scores.eci != null ? a.scores.eci : -1;
        var be = b.scores.eci != null ? b.scores.eci : -1;
        if (be !== ae) return be - ae;
        return b.date.localeCompare(a.date);
      });
      var maxGpqa = rows.length ? rows[0].scores.gpqa : 100;
      return {
        rows: rows.map(function (item) {
          return {
            item: item,
            scoreText: item.scores.gpqa.toFixed(1) + '%',
            scorePrefix: '',
            barPct: maxGpqa > 0 ? Math.max(4, Math.min(100, (item.scores.gpqa / maxGpqa) * 100)) : 0
          };
        }),
        count: rows.length
      };
    }

    /* math (FrontierMath) */
    for (i = 0; i < models.length; i++) {
      m = models[i];
      if (m.scores.frontiermath != null) rows.push(m);
    }
    rows.sort(function (a, b) {
      if (b.scores.frontiermath !== a.scores.frontiermath) return b.scores.frontiermath - a.scores.frontiermath;
      var ae = a.scores.eci != null ? a.scores.eci : -1;
      var be = b.scores.eci != null ? b.scores.eci : -1;
      if (be !== ae) return be - ae;
      return b.date.localeCompare(a.date);
    });
    var maxFm = rows.length ? rows[0].scores.frontiermath : 100;
    return {
      rows: rows.map(function (item) {
        var val = item.scores.frontiermath;
        var pct = (maxFm > 0 && val > 0) ? Math.max(3, Math.min(100, (val / maxFm) * 100)) : 0;
        return {
          item: item,
          scoreText: val.toFixed(1) + '%',
          scorePrefix: '',
          barPct: pct
        };
      }),
      count: rows.length
    };
  }

  function buildScoreCells(item, activeTab) {
    var cells = [];
    if (item.scores.eci != null) {
      cells.push({
        label: 'ECI 综合',
        value: item.scores.eci.toFixed(1),
        unit: 'pts',
        focus: activeTab === 'overall' || activeTab === 'open'
      });
    }
    if (item.scores.gpqa != null) {
      cells.push({
        label: 'GPQA 科学',
        value: item.scores.gpqa.toFixed(1) + '%',
        unit: '',
        focus: activeTab === 'science'
      });
    }
    if (item.scores.frontiermath != null) {
      cells.push({
        label: 'FrontierMath',
        value: item.scores.frontiermath.toFixed(1) + '%',
        unit: '',
        focus: activeTab === 'math'
      });
    }
    if (item.scores.lmarena != null) {
      cells.push({
        label: 'LMArena 盲测',
        value: String(Math.round(item.scores.lmarena)),
        unit: 'Elo',
        focus: false
      });
    }
    if (item.scores.webdev != null) {
      cells.push({
        label: 'WebDev 代码',
        value: String(Math.round(item.scores.webdev)),
        unit: 'Elo',
        focus: false
      });
    }
    if (item.price) {
      cells.push({
        label: 'API 价格',
        value: formatPriceVal(item.price.in) + '/' + formatPriceVal(item.price.out),
        unit: '/1M',
        isPrice: true,
        focus: false
      });
    } else if (item.scores.swe != null && cells.length < 6) {
      cells.push({
        label: 'SWE-bench',
        value: item.scores.swe.toFixed(1) + '%',
        unit: '',
        focus: false
      });
    }
    return cells.slice(0, 6);
  }

  function mount(hostEl, options) {
    if (!hostEl) {
      return {
        destroy: function () {},
        refresh: function () {}
      };
    }

    var opts = options || {};
    var dataset = loadNormalizedDataset();
    var modelMap = Object.create(null);
    var destroyed = false;

    function rebuildModelMap() {
      modelMap = Object.create(null);
      for (var i = 0; i < dataset.models.length; i++) {
        modelMap[dataset.models[i].key] = dataset.models[i];
      }
    }
    rebuildModelMap();

    var state = {
      tab: 'overall',
      visibleCount: PAGE_SIZE,
      activeModelKey: null,
      sheetOpen: false
    };

    /* 渲染主视图 */
    hostEl.innerHTML =
      '<div class="sqx-m2-rd-root">' +
        '<div class="sqx-m2-rd-sticky">' +
          '<div class="sqx-m2-rd-seg" role="tablist" aria-label="排行榜维度切换">' +
            '<div class="sqx-m2-rd-seg-thumb" aria-hidden="true"></div>' +
            SEGMENTS.map(function (seg) {
              var on = seg.key === state.tab;
              return (
                '<button type="button" class="sqx-m2-rd-seg-btn' + (on ? ' is-active' : '') + '" ' +
                  'role="tab" aria-selected="' + (on ? 'true' : 'false') + '" data-rd-tab="' + seg.key + '">' +
                  esc(seg.label) +
                '</button>'
              );
            }).join('') +
          '</div>' +
          '<div class="sqx-m2-rd-caption">' +
            '<span class="sqx-m2-rd-caption-main" data-rd-caption></span>' +
            '<span class="sqx-m2-rd-caption-src" data-rd-src></span>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-m2-rd-list" role="list" aria-label="前沿模型排行榜"></div>' +
        '<div class="sqx-m2-rd-more-wrap" hidden>' +
          '<button type="button" class="sqx-m2-rd-more-btn" data-rd-more>展开更多</button>' +
        '</div>' +
      '</div>';

    var rootEl = hostEl.querySelector('.sqx-m2-rd-root');
    var segEl = rootEl.querySelector('.sqx-m2-rd-seg');
    var segThumbEl = rootEl.querySelector('.sqx-m2-rd-seg-thumb');
    var segBtns = Array.prototype.slice.call(rootEl.querySelectorAll('.sqx-m2-rd-seg-btn'));
    var captionMainEl = rootEl.querySelector('[data-rd-caption]');
    var captionSrcEl = rootEl.querySelector('[data-rd-src]');
    var listEl = rootEl.querySelector('.sqx-m2-rd-list');
    var moreWrapEl = rootEl.querySelector('.sqx-m2-rd-more-wrap');
    var moreBtnEl = rootEl.querySelector('[data-rd-more]');

    /* 将 Bottom Sheet 挂载到壳层外（避免被 .sqx-m-stage 的 will-change: transform 裁切或压在 TabBar 下） */
    var portalHost = (typeof hostEl.closest === 'function' && hostEl.closest('.sqx-m-shell')) ||
      (typeof document !== 'undefined' && document.body) || hostEl;
    var overlayEl = document.createElement('div');
    overlayEl.className = 'sqx-m2-rd-sheet-overlay';
    overlayEl.setAttribute('aria-hidden', 'true');
    overlayEl.innerHTML =
      '<div class="sqx-m2-rd-backdrop" data-rd-close></div>' +
      '<div class="sqx-m2-rd-sheet" role="dialog" aria-modal="true" aria-label="模型核验详情">' +
        '<div class="sqx-m2-rd-sheet-handlebar" data-rd-drag-handle>' +
          '<span class="sqx-m2-rd-handle" aria-hidden="true"></span>' +
        '</div>' +
        '<button type="button" class="sqx-m2-rd-close" data-rd-close aria-label="关闭详情">' +
          '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">' +
            '<path d="M3 3l8 8M11 3l-8 8"/>' +
          '</svg>' +
        '</button>' +
        '<div class="sqx-m2-rd-sheet-body" data-rd-sheet-body></div>' +
        '<div class="sqx-m2-rd-actions" data-rd-sheet-actions></div>' +
      '</div>';
    portalHost.appendChild(overlayEl);

    var sheetEl = overlayEl.querySelector('.sqx-m2-rd-sheet');
    var dragHandleEl = overlayEl.querySelector('[data-rd-drag-handle]');
    var sheetBodyEl = overlayEl.querySelector('[data-rd-sheet-body]');
    var sheetActionsEl = overlayEl.querySelector('[data-rd-sheet-actions]');

    /* 分段控制器弹簧滑块（优先对接 SQX_SPRING.attachSlidingIndicator） */
    var segSlider = null;
    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachSlidingIndicator === 'function') {
      try {
        segSlider = root.SQX_SPRING.attachSlidingIndicator(segEl, '.sqx-m2-rd-seg-btn', 'sqx-m2-rd-seg-thumb');
      } catch (_) {
        segSlider = null;
      }
    }
    if (!segSlider && segThumbEl) {
      segThumbEl.classList.add('is-css-fallback');
    }

    function syncSegThumb(instant) {
      if (segSlider && typeof segSlider.update === 'function') {
        segSlider.update(Boolean(instant));
        return;
      }
      if (!segThumbEl) return;
      var idx = 0;
      for (var i = 0; i < SEGMENTS.length; i++) {
        if (SEGMENTS[i].key === state.tab) {
          idx = i;
          break;
        }
      }
      if (instant) segThumbEl.classList.add('is-instant');
      segThumbEl.style.transform = 'translate3d(' + (idx * 100) + '%, 0, 0)';
      if (instant) {
        requestAnimationFrame(function () {
          if (!destroyed && segThumbEl) segThumbEl.classList.remove('is-instant');
        });
      }
    }

    var currentView = { rows: [], count: 0 };

    function renderList() {
      currentView = buildRankedView(dataset.models, state.tab);
      var segMeta = SEGMENTS[0];
      for (var s = 0; s < SEGMENTS.length; s++) {
        if (SEGMENTS[s].key === state.tab) {
          segMeta = SEGMENTS[s];
          break;
        }
      }

      captionMainEl.textContent = segMeta.metricLabel + ' · 共 ' + currentView.count + ' 台上榜';
      captionSrcEl.textContent = dataset.stats.sourcesActive > 0
        ? (dataset.stats.sourcesActive + ' 路信源')
        : '';

      if (currentView.rows.length === 0) {
        listEl.innerHTML = '<div class="sqx-m2-rd-empty">当前维度暂无已核验上榜模型</div>';
        moreWrapEl.hidden = true;
        return;
      }

      var dark = isDarkTheme(rootEl);
      var limit = Math.min(state.visibleCount, currentView.rows.length);
      var html = '';

      for (var i = 0; i < limit; i++) {
        var row = currentView.rows[i];
        var m = row.item;
        var isTop = i < 3;
        var orgColor = resolveOrgColor(m.orgId, m.orgHex, dark);

        html +=
          '<button type="button" class="sqx-m2-rd-row' + (isTop ? ' is-top' : '') + '" ' +
            'role="listitem" data-rd-model="' + esc(m.key) + '" ' +
            'style="--rd-co:' + esc(orgColor) + '">' +
            '<span class="sqx-m2-rd-row-l">' +
              '<span class="sqx-m2-rd-rank' + (isTop ? ' is-top' : '') + '">' + formatRank(i) + '</span>' +
              '<span class="sqx-m2-rd-ident">' +
                '<span class="sqx-m2-rd-name-line">' +
                  '<span class="sqx-m2-rd-dot" aria-hidden="true"></span>' +
                  '<span class="sqx-m2-rd-name">' + esc(m.name) + '</span>' +
                '</span>' +
                '<span class="sqx-m2-rd-sub">' +
                  esc(m.orgName) + ' · ' + esc(m.dateShort) +
                  (m.openWeight ? '<span class="sqx-m2-rd-sub-open"> · 开源</span>' : '') +
                '</span>' +
              '</span>' +
            '</span>' +
            '<span class="sqx-m2-rd-row-r">' +
              '<span class="sqx-m2-rd-score">' +
                (row.scorePrefix ? '<span class="sqx-m2-rd-score-tag">' + esc(row.scorePrefix) + '</span>' : '') +
                esc(row.scoreText) +
              '</span>' +
              '<span class="sqx-m2-rd-bar" aria-hidden="true">' +
                '<span class="sqx-m2-rd-bar-fill" style="width:' + row.barPct.toFixed(1) + '%"></span>' +
              '</span>' +
            '</span>' +
          '</button>';
      }

      listEl.innerHTML = html;

      var remaining = currentView.rows.length - limit;
      if (remaining > 0) {
        moreWrapEl.hidden = false;
        moreBtnEl.textContent = '展开更多 · 剩余 ' + remaining + ' 台';
      } else {
        moreWrapEl.hidden = true;
      }
    }

    function renderSheetActions(item) {
      var queueId = 'bench:' + item.key;
      var queued = isQueuedInDesk(queueId);
      var html = '';

      if (item.kbKey) {
        html +=
          '<button type="button" class="sqx-m2-rd-btn-primary" data-rd-open-kb="' + esc(item.kbKey) + '">' +
            '查看架构口袋档案 →' +
          '</button>';
      }

      html +=
        '<button type="button" class="sqx-m2-rd-btn-queue' + (queued ? ' is-queued' : '') + '" ' +
          'data-rd-toggle-queue="' + esc(item.key) + '" aria-pressed="' + (queued ? 'true' : 'false') + '">' +
          (queued
            ? '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.8"/></svg><span>已加入电脑端深挖</span>'
            : '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9"/></svg><span>加入电脑端深挖</span>') +
        '</button>';

      sheetActionsEl.innerHTML = html;
    }

    function openSheet(modelKey) {
      var item = modelMap[modelKey];
      if (!item) return;

      state.activeModelKey = item.key;
      state.sheetOpen = true;
      safeHaptic('tick');

      var dark = isDarkTheme(rootEl);
      var orgColor = resolveOrgColor(item.orgId, item.orgHex, dark);
      sheetEl.style.setProperty('--rd-co', orgColor);
      sheetEl.style.transform = '';
      sheetEl.classList.remove('is-dragging');

      var cells = buildScoreCells(item, state.tab);
      var gridHtml = '';
      if (cells.length > 0) {
        gridHtml = '<div class="sqx-m2-rd-grid">';
        for (var i = 0; i < cells.length; i++) {
          var c = cells[i];
          gridHtml +=
            '<div class="sqx-m2-rd-cell' + (c.focus ? ' is-focus' : '') + '">' +
              '<span class="sqx-m2-rd-cell-k">' + esc(c.label) + '</span>' +
              '<span class="sqx-m2-rd-cell-v' + (c.isPrice ? ' is-price' : '') + '">' +
                esc(c.value) +
                (c.unit ? '<span class="sqx-m2-rd-cell-unit">' + esc(c.unit) + '</span>' : '') +
              '</span>' +
            '</div>';
        }
        gridHtml += '</div>';
      }

      var weightLabel = item.openWeight ? '开源权重' : (item.dec || '闭源旗舰');

      sheetBodyEl.innerHTML =
        '<div class="sqx-m2-rd-sheet-meta">' +
          '<span class="sqx-m2-rd-dot" aria-hidden="true"></span>' +
          '<span class="sqx-m2-rd-sheet-org">' + esc(item.orgName) + '</span>' +
          (item.date ? '<span class="sqx-m2-rd-sheet-sep">·</span><span>' + esc(item.date) + '</span>' : '') +
          '<span class="sqx-m2-rd-sheet-sep">·</span><span>' + esc(weightLabel) + '</span>' +
        '</div>' +
        '<h2 class="sqx-m2-rd-sheet-title">' + esc(item.name) + '</h2>' +
        '<p class="sqx-m2-rd-sheet-zh">' + esc(item.zh) + '</p>' +
        gridHtml;

      sheetBodyEl.scrollTop = 0;
      renderSheetActions(item);

      overlayEl.classList.add('is-open');
      overlayEl.setAttribute('aria-hidden', 'false');
    }

    function closeSheet() {
      if (!state.sheetOpen) return;
      state.sheetOpen = false;
      sheetEl.classList.remove('is-dragging');
      sheetEl.style.transform = '';
      overlayEl.classList.remove('is-open');
      overlayEl.setAttribute('aria-hidden', 'true');
    }

    function switchSegment(nextKey) {
      if (nextKey === state.tab) return;
      var valid = false;
      for (var i = 0; i < SEGMENTS.length; i++) {
        if (SEGMENTS[i].key === nextKey) {
          valid = true;
          break;
        }
      }
      if (!valid) return;
      state.tab = nextKey;
      state.visibleCount = PAGE_SIZE;
      safeHaptic('tick');

      for (var j = 0; j < segBtns.length; j++) {
        var on = segBtns[j].getAttribute('data-rd-tab') === nextKey;
        segBtns[j].classList.toggle('is-active', on);
        segBtns[j].setAttribute('aria-selected', on ? 'true' : 'false');
      }
      syncSegThumb(false);
      renderList();

      /* 切换维度后轻柔回到顶部，方便一眼扫榜首 */
      if (hostEl && hostEl.scrollTop > 0) {
        hostEl.scrollTop = 0;
      }
    }

    /* 事件绑定 */
    function onSegClick(e) {
      var btn = e.target.closest('[data-rd-tab]');
      if (!btn) return;
      switchSegment(btn.getAttribute('data-rd-tab'));
    }

    function onListClick(e) {
      var row = e.target.closest('[data-rd-model]');
      if (!row) return;
      var key = row.getAttribute('data-rd-model');
      if (key) openSheet(key);
    }

    function onMoreClick() {
      safeHaptic('tick');
      state.visibleCount += PAGE_SIZE;
      renderList();
    }

    function onOverlayClick(e) {
      if (e.target.closest('[data-rd-close]')) {
        safeHaptic('tick');
        closeSheet();
        return;
      }
      var kbBtn = e.target.closest('[data-rd-open-kb]');
      if (kbBtn) {
        var kbKey = kbBtn.getAttribute('data-rd-open-kb');
        safeHaptic('pluck');
        closeSheet();
        if (kbKey && typeof opts.onOpenModel === 'function') {
          opts.onOpenModel(kbKey);
        }
        return;
      }
      var qBtn = e.target.closest('[data-rd-toggle-queue]');
      if (qBtn) {
        var mKey = qBtn.getAttribute('data-rd-toggle-queue');
        var item = modelMap[mKey];
        if (!item) return;
        var added = toggleDeskQueueItem({
          id: 'bench:' + item.key,
          kind: 'benchmark',
          title: item.name,
          meta: buildDeskQueueMeta(item),
          modelKey: item.kbKey || ''
        });
        safeHaptic(added ? 'commitOk' : 'tick');
        renderSheetActions(item);
        if (typeof opts.onDeskQueueChange === 'function') {
          try { opts.onDeskQueueChange(); } catch (_) {}
        }
      }
    }

    /* 手柄下拉轻拖关闭手势 */
    var dragState = { active: false, pointerId: null, startY: 0, dy: 0 };

    function onHandleDown(e) {
      if (!state.sheetOpen) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragState.active = true;
      dragState.pointerId = e.pointerId;
      dragState.startY = e.clientY;
      dragState.dy = 0;
      sheetEl.classList.add('is-dragging');
      try { dragHandleEl.setPointerCapture(e.pointerId); } catch (_) {}
    }

    function onHandleMove(e) {
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;
      var dy = Math.max(0, e.clientY - dragState.startY);
      dragState.dy = dy;
      sheetEl.style.transform = 'translate3d(0, ' + dy.toFixed(1) + 'px, 0)';
    }

    function onHandleUp(e) {
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;
      dragState.active = false;
      try { dragHandleEl.releasePointerCapture(e.pointerId); } catch (_) {}
      sheetEl.classList.remove('is-dragging');
      if (dragState.dy > 64) {
        safeHaptic('tick');
        closeSheet();
      } else {
        sheetEl.style.transform = '';
      }
      dragState.pointerId = null;
      dragState.dy = 0;
    }

    function onKeyDown(e) {
      if (e.key === 'Escape' && state.sheetOpen) {
        e.preventDefault();
        closeSheet();
      }
    }

    function onThemeChange() {
      if (destroyed) return;
      renderList();
      if (state.sheetOpen && state.activeModelKey) {
        var item = modelMap[state.activeModelKey];
        if (item) {
          sheetEl.style.setProperty('--rd-co', resolveOrgColor(item.orgId, item.orgHex, isDarkTheme(rootEl)));
        }
      }
    }

    function onDeskQueueEvent() {
      if (destroyed) return;
      if (state.sheetOpen && state.activeModelKey && modelMap[state.activeModelKey]) {
        renderSheetActions(modelMap[state.activeModelKey]);
      }
    }

    segEl.addEventListener('click', onSegClick);
    listEl.addEventListener('click', onListClick);
    moreBtnEl.addEventListener('click', onMoreClick);
    overlayEl.addEventListener('click', onOverlayClick);
    dragHandleEl.addEventListener('pointerdown', onHandleDown);
    dragHandleEl.addEventListener('pointermove', onHandleMove);
    dragHandleEl.addEventListener('pointerup', onHandleUp);
    dragHandleEl.addEventListener('pointercancel', onHandleUp);
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('sqx-native-theme', onThemeChange);
    root.addEventListener('sqx-desk-queue-change', onDeskQueueEvent);

    /* 首次渲染 */
    renderList();
    requestAnimationFrame(function () {
      if (!destroyed) syncSegThumb(true);
    });

    function refresh() {
      if (destroyed) return;
      if (dataset.models.length === 0) {
        dataset = loadNormalizedDataset();
        rebuildModelMap();
      }
      syncSegThumb(true);
      renderList();
      if (state.sheetOpen && state.activeModelKey && modelMap[state.activeModelKey]) {
        renderSheetActions(modelMap[state.activeModelKey]);
      }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      closeSheet();
      segEl.removeEventListener('click', onSegClick);
      listEl.removeEventListener('click', onListClick);
      moreBtnEl.removeEventListener('click', onMoreClick);
      overlayEl.removeEventListener('click', onOverlayClick);
      dragHandleEl.removeEventListener('pointerdown', onHandleDown);
      dragHandleEl.removeEventListener('pointermove', onHandleMove);
      dragHandleEl.removeEventListener('pointerup', onHandleUp);
      dragHandleEl.removeEventListener('pointercancel', onHandleUp);
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('sqx-native-theme', onThemeChange);
      root.removeEventListener('sqx-desk-queue-change', onDeskQueueEvent);
      if (segSlider && typeof segSlider.destroy === 'function') {
        try { segSlider.destroy(); } catch (_) {}
        segSlider = null;
      }
      if (overlayEl && overlayEl.parentNode) {
        overlayEl.parentNode.removeChild(overlayEl);
      }
      hostEl.innerHTML = '';
    }

    return {
      destroy: destroy,
      refresh: refresh,
      openModel: openSheet,
      setModel: openSheet
    };
  }

  root.SQX_MOBILE_LAB = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
