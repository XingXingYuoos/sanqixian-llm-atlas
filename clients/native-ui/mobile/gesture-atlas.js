/* ============================================================================
   三七弦 · 移动端手势架构解剖台 (gesture-atlas.js)
   契约出口：window.SQX_MOBILE_ATLAS.mount(hostEl, { onOpenLab })
   严格遵循 core/CONTRACT.md 与 core/tokens.css（Apple × Linear 空间触控设计）
   ============================================================================ */
(function (root) {
  'use strict';

  var SHEET_DETENTS = [0.22, 0.56, 0.84];
  var BLOCK_ORDER = ['embed', 'attn', 'norm', 'ffn', 'head'];
  var CONDUIT_LABELS = {
    top: 'Token IDs [B, L]',
    'embed-attn': 'h₀ · 残差流',
    'attn-norm': 'h + Attn(h)',
    'norm-ffn': 'RMSNorm(h)',
    'ffn-head': 'hₗ · 终层隐态',
    bottom: 'Logits [B, L, V]'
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

  /* 将平衡括号上标 ^(...) 转为 ^{...}，便于 SQX_MATH 规范排版 */
  function convertParenSuperscript(s) {
    var out = '';
    var i = 0;
    while (i < s.length) {
      if (s[i] === '^' && s[i + 1] === '(') {
        var depth = 0;
        var j = i + 1;
        for (; j < s.length; j++) {
          if (s[j] === '(') depth++;
          else if (s[j] === ')') {
            depth--;
            if (depth === 0) break;
          }
        }
        if (depth === 0) {
          out += '^{' + s.slice(i + 2, j) + '}';
          i = j + 1;
          continue;
        }
      }
      out += s[i++];
    }
    return out;
  }

  /* 将可能含少量 LaTeX 宏、^(...) 上标及 c_KV 裸下划线的公式规范化并交由 SQX_MATH.renderInline 排版 */
  function normalizeTexInput(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    s = s
      .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit)\{([^{}]+)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\cdot/g, '·')
      .replace(/\\times/g, '×')
      .replace(/\\sum/g, '∑')
      .replace(/\\prod/g, '∏')
      .replace(/\\infty/g, '∞')
      .replace(/\\approx/g, '≈')
      .replace(/\\le\b/g, '≤')
      .replace(/\\ge\b/g, '≥')
      .replace(/\\rightarrow|\\to\b/g, '→')
      .replace(/\\in\b/g, '∈')
      .replace(/\\mathbb\{R\}/g, 'ℝ')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\epsilon|\\varepsilon/g, 'ε')
      .replace(/\\top\b/g, '⊤')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,/g, ' ');
    s = convertParenSuperscript(s);
    s = s.replace(/([A-Za-z])ₜ\^\{/g, '$1_{t}^{');
    s = s.replace(/([A-Za-zα-ωΑ-Ω][A-Za-z0-9]*)_([A-Za-z0-9]+)/g, '$1_{$2}');
    return s;
  }

  function fallbackMathHtml(s) {
    var html = esc(s);
    html = html.replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>');
    html = html.replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    html = html.replace(/([A-Za-z0-9\)\]])_([A-Za-z0-9]+)/g, '$1<sub class="sqx-msub">$2</sub>');
    html = html.replace(/([A-Za-z0-9\)\]])\^([A-Za-z0-9⊤\*]+)/g, '$1<sup class="sqx-msup">$2</sup>');
    html = html.replace(/[{}]/g, '');
    return html;
  }

  function renderMath(raw) {
    var cleaned = normalizeTexInput(raw);
    if (!cleaned) return '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        var rendered = root.SQX_MATH.renderInline(cleaned);
        if (rendered && !/[_^]\{/.test(rendered)) {
          return rendered.replace(/\{([^{}<>]+)\}/g, '$1');
        }
      } catch (_) {}
    }
    return fallbackMathHtml(cleaned);
  }

  /* 从完整模型对象提取精炼规格胶囊：如 "671B-A37B · MLA" */
  function shortAttnTag(model) {
    var attn = String((model && model.attention) || '');
    var mix = String((model && model.layerMix) || '');
    var combo = attn + ' ' + mix;
    if (/MLA/i.test(combo)) return /DSA/i.test(combo) ? 'MLA/DSA' : 'MLA';
    if (/DeltaNet|KDA|Delta\s*Attention/i.test(combo)) return 'DeltaNet';
    if (/Mamba/i.test(combo)) return 'Mamba-2';
    if (/Linear|RWKV|SSM/i.test(combo)) return 'Hybrid';
    if (/SWA|sliding-window/i.test(combo)) return 'GQA+SWA';
    if (/GQA/i.test(combo)) return 'GQA';
    if (/MQA|Multi-query/i.test(combo)) return 'MQA';
    if (/MHA/i.test(combo)) return 'MHA';
    return (model && model.decoderZh) || 'Transformer';
  }

  function formatModelSpec(model) {
    if (!model) return '';
    var total = String(model.total || '').trim();
    var active = String(model.active || '').trim();
    var scale = total || (model.totalB ? model.totalB + 'B' : '');
    if (active && active !== total) {
      scale = scale ? scale + '-A' + active : active;
    }
    var attnTag = shortAttnTag(model);
    return scale ? scale + ' · ' + attnTag : attnTag;
  }

  function formatContextShort(model) {
    var tok = Number(model && model.contextTokens);
    if (tok >= 1000000) return Math.round(tok / 100000) / 10 + 'M';
    if (tok >= 1000) return Math.round(tok / 1024) + 'K';
    var raw = String((model && model.context) || '').trim();
    if (!raw) return '—';
    var m = raw.match(/\d+/);
    if (m) {
      var n = Number(m[0]);
      if (n >= 1000000) return (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + 'M';
      if (n >= 1024) return Math.round(n / 1024) + 'K';
      return String(n);
    }
    return raw.slice(0, 12);
  }

  function shortDisplayName(name) {
    return String(name || '').replace(/\s*\([^)]*\)\s*$/, '').trim() || String(name || '');
  }

  function normalizeBlocks(model) {
    var list = (model && Array.isArray(model.blocks) && model.blocks.length)
      ? model.blocks
      : [];
    if (list.length) return list;
    return [
      {
        id: 'embed',
        tag: '01 EMBED',
        name: '词表嵌入层',
        mechanism: 'Token Embedding',
        tensorHint: '[B, L] → [B, L, d_model]',
        formula: 'h_0 = E[x] ∈ ℝ^{B×L×d}',
        vramSharePct: 6,
        note: '将离散词元映射至高维语义向量空间，词表越大嵌入矩阵显存占比越高。'
      },
      {
        id: 'attn',
        tag: '02 ATTN',
        name: '序列混合与注意力层',
        mechanism: shortAttnTag(model),
        tensorHint: '[B, L, d] → Q/K/V → [B, L, d]',
        formula: 'Attn(Q,K,V) = softmax(Q·K^⊤ / √d_k)·V',
        vramSharePct: 26,
        note: '决定长上下文 KV 缓存体积与解码期带宽瓶颈的核心模块。'
      },
      {
        id: 'norm',
        tag: '03 NORM',
        name: '残差与归一化层',
        mechanism: 'Pre-RMSNorm',
        tensorHint: 'h_l = h_{l-1} + SubLayer(RMSNorm(h_{l-1}))',
        formula: 'RMSNorm(x) = x / √(mean(x^2) + ε) ⊙ γ',
        vramSharePct: 1,
        note: '参数占比极小却掌控深层训练梯度稳定与数值动态范围。'
      },
      {
        id: 'ffn',
        tag: '04 FFN',
        name: '前馈知识与专家网络',
        mechanism: (model && model.decoder) || 'SwiGLU FFN',
        tensorHint: '[B, L, d] → SwiGLU / MoE → [B, L, d]',
        formula: 'FFN(x) = (SiLU(xW_g) ⊙ xW_u)·W_d',
        vramSharePct: 61,
        note: '承载模型绝大部分权重参数与事实知识容量。'
      },
      {
        id: 'head',
        tag: '05 HEAD',
        name: '输出投影与采样头',
        mechanism: 'LM Head',
        tensorHint: '[B, L, d] → [B, L, V]',
        formula: 'p(x_{t+1}|x_{≤t}) = softmax(RMSNorm(h_L)·W_out^⊤)',
        vramSharePct: 6,
        note: '将终层隐状态映射回全词表 logits 分布并进入温度/核采样阶段。'
      }
    ];
  }

  /* 仅当 SQX_SPRING.attachSnapSheet 不可用时启用的极简降级抽屉控制器 */
  function createFallbackSnapSheet(sheetEl, handleEl, opts) {
    var detents = (opts && opts.detents) || SHEET_DETENTS;
    var curIdx = typeof (opts && opts.initial) === 'number' ? opts.initial : 1;
    var destroyed = false;
    var dragging = false;
    var startY = 0;
    var startRatio = detents[curIdx];
    var currentRatio = startRatio;

    function getParentH() {
      var p = sheetEl.parentElement;
      return (p && p.clientHeight) || root.innerHeight || 640;
    }

    function applyRatio(ratio, animate) {
      currentRatio = Math.max(0.14, Math.min(0.94, ratio));
      var h = getParentH();
      var ty = Math.round((1 - currentRatio) * h);
      sheetEl.style.transition = animate ? 'transform 340ms cubic-bezier(0.22, 1.12, 0.36, 1)' : 'none';
      sheetEl.style.transform = 'translate3d(0,' + ty + 'px,0)';
      var minD = detents[0] || 0.22;
      var maxD = detents[detents.length - 1] || 0.84;
      var prog = Math.max(0, Math.min(1, (currentRatio - minD) / Math.max(0.01, maxD - minD)));
      sheetEl.style.setProperty('--sheet-progress', prog.toFixed(3));
      if (opts && typeof opts.onProgress === 'function') opts.onProgress(prog);
    }

    function snapTo(idx) {
      if (destroyed) return;
      curIdx = Math.max(0, Math.min(detents.length - 1, idx));
      applyRatio(detents[curIdx], true);
      if (opts && typeof opts.onChange === 'function') opts.onChange(curIdx);
    }

    var dragMoved = 0;
    var dragStartTime = 0;

    function onDown(e) {
      if (e.button && e.button !== 0) return;
      dragging = true;
      startY = e.clientY;
      startRatio = currentRatio;
      dragMoved = 0;
      dragStartTime = Date.now();
      sheetEl.style.transition = 'none';
      try { handleEl.setPointerCapture(e.pointerId); } catch (_) {}
    }

    function onMove(e) {
      if (!dragging) return;
      var dy = e.clientY - startY;
      if (Math.abs(dy) > dragMoved) dragMoved = Math.abs(dy);
      var h = getParentH();
      applyRatio(startRatio - dy / h, false);
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      if (dragMoved < 6 && (Date.now() - dragStartTime) < 260) {
        snapTo((curIdx + 1) % detents.length);
        safeHaptic('tick');
        return;
      }
      var best = 0;
      var bestDist = Infinity;
      for (var i = 0; i < detents.length; i++) {
        var d = Math.abs(detents[i] - currentRatio);
        if (d < bestDist) { bestDist = d; best = i; }
      }
      snapTo(best);
      safeHaptic('tick');
    }

    handleEl.addEventListener('pointerdown', onDown);
    handleEl.addEventListener('pointermove', onMove);
    handleEl.addEventListener('pointerup', onUp);
    handleEl.addEventListener('pointercancel', onUp);
    applyRatio(detents[curIdx], false);
    if (opts && typeof opts.onChange === 'function') opts.onChange(curIdx);

    return {
      snapTo: snapTo,
      destroy: function () {
        destroyed = true;
        handleEl.removeEventListener('pointerdown', onDown);
        handleEl.removeEventListener('pointermove', onMove);
        handleEl.removeEventListener('pointerup', onUp);
        handleEl.removeEventListener('pointercancel', onUp);
      }
    };
  }

  /* 仅当 SQX_SPRING.attachVerticalScrub 不可用时的 5 层纵滑扫弦降级绑定 */
  function createFallbackVerticalScrub(containerEl, itemSelector, opts) {
    var threshold = (opts && opts.tapThreshold) || 8;
    var pointerId = null;
    var startX = 0;
    var startY = 0;
    var scrubbing = false;
    var lastIdx = -1;
    var lastEl = null;

    function findItemAtY(clientY) {
      var nodes = containerEl.querySelectorAll(itemSelector);
      if (!nodes.length) return null;
      var bestIdx = -1;
      var bestEl = null;
      var bestDist = Infinity;
      for (var i = 0; i < nodes.length; i++) {
        var r = nodes[i].getBoundingClientRect();
        if (clientY >= r.top - 10 && clientY <= r.bottom + 10) {
          return { idx: i, el: nodes[i] };
        }
        var mid = (r.top + r.bottom) * 0.5;
        var d = Math.abs(clientY - mid);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
          bestEl = nodes[i];
        }
      }
      return bestEl ? { idx: bestIdx, el: bestEl } : null;
    }

    function onDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (pointerId !== null) return;
      if (!e.target || !e.target.closest || !e.target.closest(itemSelector)) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      scrubbing = false;
      lastIdx = -1;
      lastEl = null;
    }

    function onMove(e) {
      if (pointerId === null || e.pointerId !== pointerId) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (!scrubbing) {
        if (Math.hypot(dx, dy) < threshold) return;
        if (Math.abs(dy) < Math.abs(dx)) {
          pointerId = null;
          return;
        }
        scrubbing = true;
        try { containerEl.setPointerCapture(e.pointerId); } catch (_) {}
        if (opts && typeof opts.onStart === 'function') opts.onStart();
      }
      if (e.cancelable) e.preventDefault();
      var hit = findItemAtY(e.clientY);
      if (hit && hit.idx !== lastIdx) {
        lastIdx = hit.idx;
        lastEl = hit.el;
        if (opts && typeof opts.onStep === 'function') opts.onStep(hit.idx, hit.el);
      }
    }

    function finish(e) {
      if (pointerId === null || e.pointerId !== pointerId) return;
      var wasScrubbing = scrubbing;
      try { containerEl.releasePointerCapture(e.pointerId); } catch (_) {}
      pointerId = null;
      scrubbing = false;
      if (wasScrubbing) {
        if (opts && typeof opts.onEnd === 'function') opts.onEnd(lastIdx, lastEl);
      }
    }

    containerEl.addEventListener('pointerdown', onDown);
    containerEl.addEventListener('pointermove', onMove, { passive: false });
    containerEl.addEventListener('pointerup', finish);
    containerEl.addEventListener('pointercancel', finish);

    return {
      destroy: function () {
        containerEl.removeEventListener('pointerdown', onDown);
        containerEl.removeEventListener('pointermove', onMove);
        containerEl.removeEventListener('pointerup', finish);
        containerEl.removeEventListener('pointercancel', finish);
      }
    };
  }

  function buildConduitSvg(conduitId, label, isLit) {
    return (
      '<div class="sqx-ma-conduit' + (isLit ? ' is-lit' : '') + '" data-conduit="' + esc(conduitId) + '" aria-hidden="true">' +
        '<svg class="sqx-ma-conduit-svg" viewBox="0 0 120 34" preserveAspectRatio="none">' +
          '<path class="sqx-ma-silk-side" d="M48,0 C48,12 52,22 52,34" />' +
          '<path class="sqx-ma-silk-side" d="M72,0 C72,12 68,22 68,34" />' +
          '<path class="sqx-ma-silk-core" d="M60,0 L60,34" />' +
          '<path class="sqx-ma-silk-pulse" d="M60,0 L60,34" />' +
        '</svg>' +
        (label ? '<span class="sqx-ma-conduit-tag">' + esc(label) + '</span>' : '') +
      '</div>'
    );
  }

  function matchFilter(model, query, mech) {
    if (mech && mech !== 'all') {
      var attn = String(model.attention || '') + ' ' + String(model.layerMix || '');
      var dec = String(model.decoder || '') + ' ' + String(model.decoderZh || '');
      if (mech === 'mla' && !/MLA/i.test(attn)) return false;
      if (mech === 'moe' && !/MoE|稀疏/i.test(dec)) return false;
      if (mech === 'gqa' && !/GQA/i.test(attn)) return false;
      if (mech === 'hybrid' && !/hybrid|混合|Mamba|Delta|Linear/i.test(attn + ' ' + dec)) return false;
      if (mech === 'dense' && !/Dense|稠密/i.test(dec)) return false;
    }
    if (!query) return true;
    var q = query.toLowerCase();
    var hay = [
      model.name,
      model.company,
      model.key,
      model.attention,
      model.decoder,
      model.decoderZh,
      model.layerMix,
      model.total
    ].join(' ').toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function sortModelsForCatalog(models, flagships) {
    var flagRank = Object.create(null);
    for (var i = 0; i < flagships.length; i++) {
      if (flagships[i] && flagships[i].key) flagRank[flagships[i].key] = i;
    }
    return models.slice().sort(function (a, b) {
      var ra = Object.prototype.hasOwnProperty.call(flagRank, a.key) ? flagRank[a.key] : 9999;
      var rb = Object.prototype.hasOwnProperty.call(flagRank, b.key) ? flagRank[b.key] : 9999;
      if (ra !== rb) return ra - rb;
      var da = String(a.date || '');
      var db = String(b.date || '');
      if (da !== db) return db.localeCompare(da);
      return (Number(b.totalB) || 0) - (Number(a.totalB) || 0);
    });
  }

  function formatYearMonth(dateStr) {
    var s = String(dateStr || '').trim();
    var m = s.match(/^(\d{4}-\d{2})/);
    return m ? m[1] : s.slice(0, 7);
  }

  function mount(hostEl, options) {
    if (!hostEl) return { destroy: function () {} };
    var opts = options || {};
    var onOpenLab = typeof opts.onOpenLab === 'function' ? opts.onOpenLab : null;
    var dataApi = root.SQX_NATIVE_DATA;

    var rawModels = (dataApi && typeof dataApi.getModels === 'function')
      ? dataApi.getModels()
      : [];
    var flagships = (dataApi && typeof dataApi.getFlagshipModels === 'function')
      ? dataApi.getFlagshipModels()
      : rawModels.slice(0, 6);
    if (!flagships.length && rawModels.length) flagships = rawModels.slice(0, 6);

    var flagshipKeySet = Object.create(null);
    for (var fi = 0; fi < flagships.length; fi++) {
      if (flagships[fi] && flagships[fi].key) flagshipKeySet[flagships[fi].key] = true;
    }
    var allModels = sortModelsForCatalog(rawModels, flagships);

    var initialModel = (opts.initialModelKey && dataApi && typeof dataApi.getModelByKey === 'function')
      ? dataApi.getModelByKey(opts.initialModelKey)
      : (flagships[0] || allModels[0] || null);

    var state = {
      model: initialModel,
      blockId: 'attn',
      detentIdx: 0,
      sheetProgress: 0,
      pickerOpen: false,
      pickerQuery: '',
      pickerMech: 'all',
      compareOpen: false,
      compareKey: null
    };

    var destroyed = false;
    var sheetCtrl = null;
    var scrubCtrl = null;
    var activeSprings = [];
    var depthSpring = null;
    var hasNativeProgress = false;
    var resizeObs = null;
    var catalogCloseTimer = null;
    var suppressBlockClickUntil = 0;

    function getComparePool() {
      var curKey = state.model && state.model.key;
      var pool = [];
      for (var i = 0; i < flagships.length; i++) {
        if (flagships[i] && flagships[i].key !== curKey) pool.push(flagships[i]);
      }
      if (!pool.length) {
        for (var j = 0; j < allModels.length && pool.length < 6; j++) {
          if (allModels[j] && allModels[j].key !== curKey) pool.push(allModels[j]);
        }
      }
      return pool;
    }

    function getComparePeer() {
      var pool = getComparePool();
      if (!pool.length) return null;
      if (state.compareKey && state.model && state.compareKey !== state.model.key) {
        for (var i = 0; i < pool.length; i++) {
          if (pool[i].key === state.compareKey) return pool[i];
        }
      }
      state.compareKey = pool[0].key;
      return pool[0];
    }

    function cycleComparePeer() {
      var pool = getComparePool();
      if (!pool.length) return;
      var idx = 0;
      for (var i = 0; i < pool.length; i++) {
        if (pool[i].key === state.compareKey) {
          idx = (i + 1) % pool.length;
          break;
        }
      }
      state.compareKey = pool[idx].key;
    }

    function stopSprings() {
      for (var i = 0; i < activeSprings.length; i++) {
        try { activeSprings[i].stop(); } catch (_) {}
      }
      activeSprings.length = 0;
    }

    function getCurrentBlocks() {
      return normalizeBlocks(state.model);
    }

    function getActiveBlock() {
      var blocks = getCurrentBlocks();
      for (var i = 0; i < blocks.length; i++) {
        if (blocks[i].id === state.blockId) return blocks[i];
      }
      return blocks[1] || blocks[0];
    }

    function getBlockIndex(blockId) {
      var blocks = getCurrentBlocks();
      for (var i = 0; i < blocks.length; i++) {
        if (blocks[i].id === blockId) return i;
      }
      return 0;
    }

    /* 渲染外层固定骨架：旗舰轮播贴顶 + 单行摘要与全高原生 154 模型浮层抽屉 + Vaul 景深三档抽屉 */
    hostEl.innerHTML =
      '<div class="sqx-ma-root" style="--ma-co:' + esc((state.model && state.model.companyHex) || '#0071e3') + '">' +
        '<div class="sqx-ma-stage-wrap">' +
          '<header class="sqx-ma-top">' +
            '<div class="sqx-ma-carousel" role="listbox" aria-label="代表开源大模型"></div>' +
            '<div class="sqx-ma-summary-bar">' +
              '<div class="sqx-ma-summary-info"></div>' +
              '<button type="button" class="sqx-ma-all-pill" data-action="toggle-picker" aria-expanded="false">' +
                '<span class="sqx-ma-all-pill-label">全部 ' + (allModels.length || 154) + ' 台</span>' +
                '<span class="sqx-ma-all-pill-caret" aria-hidden="true">▾</span>' +
              '</button>' +
            '</div>' +
          '</header>' +
          '<div class="sqx-ma-canvas">' +
            '<div class="sqx-ma-spine" role="list" aria-label="可剥离五层架构脊柱"></div>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-ma-sheet-scrim" aria-hidden="true"></div>' +
        '<section class="sqx-ma-sheet" data-detent="0" aria-label="层解剖详情抽屉">' +
          '<div class="sqx-ma-sheet-handle" role="button" tabindex="0" aria-label="拖拽或轻触切换抽屉高度">' +
            '<div class="sqx-ma-grabber-row">' +
              '<span class="sqx-ma-grabber" aria-hidden="true"></span>' +
              '<span class="sqx-ma-detent-dots" aria-hidden="true">' +
                '<span class="sqx-ma-detent-dot is-active" data-dot="0"></span>' +
                '<span class="sqx-ma-detent-dot" data-dot="1"></span>' +
                '<span class="sqx-ma-detent-dot" data-dot="2"></span>' +
              '</span>' +
            '</div>' +
            '<div class="sqx-ma-sheet-head"></div>' +
          '</div>' +
          '<div class="sqx-ma-sheet-body"></div>' +
        '</section>' +
        '<aside class="sqx-ma-catalog-overlay" aria-label="全部模型目录" hidden>' +
          '<div class="sqx-ma-catalog-panel">' +
            '<div class="sqx-ma-catalog-head">' +
              '<div class="sqx-ma-catalog-title-wrap">' +
                '<h3 class="sqx-ma-catalog-title">全部模型目录</h3>' +
                '<span class="sqx-ma-catalog-count font-num">' + (allModels.length || 154) + ' 台</span>' +
              '</div>' +
              '<button type="button" class="sqx-ma-catalog-close" data-action="close-picker">关闭</button>' +
            '</div>' +
            '<div class="sqx-ma-picker-search-wrap">' +
              '<svg class="sqx-ma-picker-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
                '<circle cx="7.2" cy="7.2" r="4.8" stroke="currentColor" stroke-width="1.5" />' +
                '<path d="M10.9 10.9L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />' +
              '</svg>' +
              '<input type="search" class="sqx-ma-picker-input" placeholder="搜索模型、厂商或机制（DeepSeek / MLA / Qwen）" autocomplete="off" spellcheck="false">' +
              '<button type="button" class="sqx-ma-picker-clear" data-action="clear-query" hidden aria-label="清空搜索">×</button>' +
            '</div>' +
            '<div class="sqx-ma-picker-filters" role="group" aria-label="架构筛选">' +
              '<button type="button" class="sqx-ma-fchip is-active" data-mech="all">全部</button>' +
              '<button type="button" class="sqx-ma-fchip" data-mech="mla">MLA</button>' +
              '<button type="button" class="sqx-ma-fchip" data-mech="moe">MoE</button>' +
              '<button type="button" class="sqx-ma-fchip" data-mech="gqa">GQA</button>' +
              '<button type="button" class="sqx-ma-fchip" data-mech="hybrid">混合/线性</button>' +
              '<button type="button" class="sqx-ma-fchip" data-mech="dense">稠密</button>' +
            '</div>' +
            '<div class="sqx-ma-picker-meta"></div>' +
            '<div class="sqx-ma-picker-list" role="listbox" aria-label="全部模型筛选结果"></div>' +
          '</div>' +
        '</aside>' +
      '</div>';

    var rootEl = hostEl.querySelector('.sqx-ma-root');
    var carouselEl = rootEl.querySelector('.sqx-ma-carousel');
    var summaryInfoEl = rootEl.querySelector('.sqx-ma-summary-info');
    var canvasEl = rootEl.querySelector('.sqx-ma-canvas');
    var scrimEl = rootEl.querySelector('.sqx-ma-sheet-scrim');
    var catalogOverlayEl = rootEl.querySelector('.sqx-ma-catalog-overlay');
    var pickerInputEl = rootEl.querySelector('.sqx-ma-picker-input');
    var pickerClearEl = rootEl.querySelector('.sqx-ma-picker-clear');
    var pickerFiltersEl = rootEl.querySelector('.sqx-ma-picker-filters');
    var pickerMetaEl = rootEl.querySelector('.sqx-ma-picker-meta');
    var pickerListEl = rootEl.querySelector('.sqx-ma-picker-list');
    var allPillEl = rootEl.querySelector('.sqx-ma-all-pill');
    var spineEl = rootEl.querySelector('.sqx-ma-spine');
    var sheetEl = rootEl.querySelector('.sqx-ma-sheet');
    var handleEl = rootEl.querySelector('.sqx-ma-sheet-handle');
    var sheetHeadEl = rootEl.querySelector('.sqx-ma-sheet-head');
    var sheetBodyEl = rootEl.querySelector('.sqx-ma-sheet-body');

    /* Vaul 风格背景景深连续退让：scale(1 - ratio * 0.035) + 柔化圆角与微压暗幕 */
    function applySheetDepth(rawProgress) {
      if (destroyed || !canvasEl) return;
      var p = typeof rawProgress === 'number'
        ? rawProgress
        : (rawProgress && typeof rawProgress.progress === 'number' ? rawProgress.progress : 0);
      p = Math.max(0, Math.min(1, isFinite(p) ? p : 0));
      state.sheetProgress = p;
      var scale = 1 - p * 0.035;
      var liftY = -(p * 5);
      canvasEl.style.transform = p > 0.002
        ? 'translate3d(0,' + liftY.toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')'
        : '';
      canvasEl.style.borderRadius = p > 0.002 ? (p * 14).toFixed(1) + 'px' : '';
      canvasEl.style.opacity = (1 - p * 0.14).toFixed(3);
      if (scrimEl) {
        scrimEl.style.opacity = (p * 0.12).toFixed(3);
      }
      if (sheetEl) {
        sheetEl.style.setProperty('--ma-depth', p.toFixed(3));
      }
    }

    function handleSheetProgress(prog) {
      hasNativeProgress = true;
      applySheetDepth(prog);
    }

    function animateDepthFallback(detentIdx) {
      var minD = SHEET_DETENTS[0] || 0.22;
      var maxD = SHEET_DETENTS[SHEET_DETENTS.length - 1] || 0.84;
      var curD = SHEET_DETENTS[detentIdx] || minD;
      var targetP = Math.max(0, Math.min(1, (curD - minD) / Math.max(0.01, maxD - minD)));
      if (root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function') {
        if (!depthSpring) {
          depthSpring = root.SQX_SPRING.createSpring({
            value: state.sheetProgress,
            stiffness: 290,
            damping: 30,
            mass: 1,
            onUpdate: function (v) {
              if (!destroyed && !hasNativeProgress) applySheetDepth(v);
            }
          });
        }
        depthSpring.setTarget(targetP);
      } else {
        applySheetDepth(targetP);
      }
    }

    function syncSheetVisibleHeight() {
      if (destroyed || !rootEl || !sheetEl) return;
      var rootH = rootEl.clientHeight || 680;
      var ratio = SHEET_DETENTS[state.detentIdx] || 0.22;
      var hiddenH = Math.max(0, Math.round(rootH * (1 - ratio)));
      sheetEl.style.setProperty('--ma-sheet-hidden-h', hiddenH + 'px');
      sheetEl.setAttribute('data-detent', String(state.detentIdx));
      var dots = handleEl.querySelectorAll('.sqx-ma-detent-dot');
      for (var i = 0; i < dots.length; i++) {
        dots[i].classList.toggle('is-active', i === state.detentIdx);
      }
    }

    function handleDetentChange(nextIdx) {
      var clamped = Math.max(0, Math.min(SHEET_DETENTS.length - 1, Number(nextIdx) || 0));
      state.detentIdx = clamped;
      syncSheetVisibleHeight();
      if (!hasNativeProgress) animateDepthFallback(clamped);
    }

    function renderCarousel() {
      var items = flagships.slice();
      var activeKey = state.model && state.model.key;
      var inFlagships = false;
      for (var i = 0; i < items.length; i++) {
        if (items[i] && items[i].key === activeKey) {
          inFlagships = true;
          break;
        }
      }
      if (!inFlagships && state.model) {
        items.unshift(state.model);
      }

      var html = '';
      for (var j = 0; j < items.length; j++) {
        var m = items[j];
        if (!m) continue;
        var isActive = m.key === activeKey;
        var hex = m.companyHex || '#0071e3';
        html +=
          '<button type="button" class="sqx-ma-chip' + (isActive ? ' is-active' : '') + '" ' +
            'role="option" aria-selected="' + (isActive ? 'true' : 'false') + '" ' +
            'data-model-key="' + esc(m.key) + '" style="--chip-co:' + esc(hex) + '">' +
            '<span class="sqx-ma-chip-top">' +
              '<span class="sqx-ma-dot" style="background:' + esc(hex) + '"></span>' +
              '<span class="sqx-ma-chip-name">' + esc(shortDisplayName(m.name)) + '</span>' +
            '</span>' +
            '<span class="sqx-ma-chip-spec font-num">' + esc(formatModelSpec(m)) + '</span>' +
          '</button>';
      }

      html +=
        '<button type="button" class="sqx-ma-chip sqx-ma-chip--more" data-action="toggle-picker">' +
          '<span class="sqx-ma-chip-top">' +
            '<span class="sqx-ma-chip-name">全部 ' + (allModels.length || 154) + ' 台</span>' +
          '</span>' +
          '<span class="sqx-ma-chip-spec">按厂商 / 机制速检 ▾</span>' +
        '</button>';

      carouselEl.innerHTML = html;
    }

    function renderPickerList() {
      var q = state.pickerQuery.trim();
      var mech = state.pickerMech;
      var matched = [];
      for (var i = 0; i < allModels.length; i++) {
        if (matchFilter(allModels[i], q, mech)) matched.push(allModels[i]);
      }

      pickerMetaEl.textContent = '旗舰与最新优先 · 共 ' + matched.length + ' / ' + allModels.length + ' 台架构';
      if (!matched.length) {
        pickerListEl.innerHTML = '<div class="sqx-ma-picker-empty">未找到匹配架构，请尝试清空筛选词</div>';
        return;
      }

      var activeKey = state.model && state.model.key;
      var html = '';
      for (var j = 0; j < matched.length; j++) {
        var m = matched[j];
        var isSel = m.key === activeKey;
        var isFlag = !!flagshipKeySet[m.key];
        var hex = m.companyHex || '#0071e3';
        var ym = formatYearMonth(m.date);
        html +=
          '<button type="button" class="sqx-ma-pick-row' + (isSel ? ' is-active' : '') + '" data-pick-key="' + esc(m.key) + '">' +
            '<span class="sqx-ma-dot" style="background:' + esc(hex) + '"></span>' +
            '<span class="sqx-ma-pick-main">' +
              '<span class="sqx-ma-pick-title-line">' +
                '<span class="sqx-ma-pick-name">' + esc(m.name) + '</span>' +
                (isFlag ? '<span class="sqx-ma-pick-flag">旗舰</span>' : '') +
              '</span>' +
              '<span class="sqx-ma-pick-sub font-num">' + esc(m.company || '') + ' · ' + esc(formatModelSpec(m)) + (ym ? ' · ' + esc(ym) : '') + '</span>' +
            '</span>' +
            '<span class="sqx-ma-pick-kv font-num">' + esc(m.kv || '—') + '</span>' +
          '</button>';
      }
      pickerListEl.innerHTML = html;
    }

    function setPickerOpen(open) {
      var nextOpen = !!open;
      state.pickerOpen = nextOpen;
      if (catalogCloseTimer) {
        clearTimeout(catalogCloseTimer);
        catalogCloseTimer = null;
      }
      allPillEl.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      allPillEl.classList.toggle('is-open', nextOpen);
      var caret = allPillEl.querySelector('.sqx-ma-all-pill-caret');
      if (caret) caret.textContent = nextOpen ? '▴' : '▾';

      if (nextOpen) {
        if (hostEl) {
          hostEl.scrollTop = 0;
          hostEl.style.overflow = 'hidden';
        }
        if (hostEl && hostEl.parentElement) hostEl.parentElement.scrollTop = 0;
        renderPickerList();
        catalogOverlayEl.hidden = false;
        /* 强制下一帧触发过渡动画 */
        void catalogOverlayEl.offsetHeight;
        rootEl.classList.add('is-catalog-open');
        pickerListEl.scrollTop = 0;
      } else {
        rootEl.classList.remove('is-catalog-open');
        catalogCloseTimer = setTimeout(function () {
          if (!destroyed && !state.pickerOpen) {
            catalogOverlayEl.hidden = true;
          }
        }, 260);
      }
    }

    function renderRibbon() {
      var m = state.model;
      if (!m) {
        summaryInfoEl.innerHTML = '';
        return;
      }
      var hex = m.companyHex || '#0071e3';
      rootEl.style.setProperty('--ma-co', hex);
      var layerPart = m.layerMix || m.decoderZh || '';
      var kvPart = m.kv ? ('KV ' + m.kv) : '';
      summaryInfoEl.innerHTML =
        '<span class="sqx-ma-dot" style="background:' + esc(hex) + '"></span>' +
        '<span class="sqx-ma-sum-co">' + esc(m.company || 'Lab') + '</span>' +
        (layerPart ? '<span class="sqx-ma-meta-sep" aria-hidden="true">·</span><span class="sqx-ma-sum-mix font-num">' + esc(layerPart) + '</span>' : '') +
        (kvPart ? '<span class="sqx-ma-meta-sep" aria-hidden="true">·</span><span class="sqx-ma-sum-kv font-num">' + esc(kvPart) + '</span>' : '');
    }

    function renderSpine(bounceBlockId) {
      var blocks = getCurrentBlocks();
      var activeIdx = getBlockIndex(state.blockId);

      var html =
        '<div class="sqx-ma-io-pill sqx-ma-io-pill--in font-mono">' +
          '<span class="sqx-ma-io-dot" aria-hidden="true"></span>' +
          esc(CONDUIT_LABELS.top) +
        '</div>' +
        buildConduitSvg('top', '', activeIdx === 0);

      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        var isPeeled = b.id === state.blockId;
        var share = Math.max(0, Math.min(100, Number(b.vramSharePct) || 0));
        var stepNo = '0' + (i + 1);
        html +=
          '<button type="button" class="sqx-ma-block' + (isPeeled ? ' is-peeled' : '') + '" ' +
            'role="listitem" data-block-id="' + esc(b.id) + '" aria-pressed="' + (isPeeled ? 'true' : 'false') + '">' +
            '<span class="sqx-ma-block-rail" aria-hidden="true"></span>' +
            '<div class="sqx-ma-block-main">' +
              '<div class="sqx-ma-block-row1">' +
                '<span class="sqx-ma-block-step font-mono">' + esc(b.tag || (stepNo + ' ' + String(b.id || '').toUpperCase())) + '</span>' +
                '<span class="sqx-ma-mech-pill">' + esc(b.mechanism || '') + '</span>' +
              '</div>' +
              '<div class="sqx-ma-block-row2">' +
                '<span class="sqx-ma-block-name">' + esc(b.name || '') + '</span>' +
                '<span class="sqx-ma-share-wrap font-num">' +
                  '<span class="sqx-ma-share-val">' + share + '%</span>' +
                  '<span class="sqx-ma-share-track" aria-hidden="true">' +
                    '<span class="sqx-ma-share-fill" style="width:' + Math.max(4, share) + '%"></span>' +
                  '</span>' +
                '</span>' +
              '</div>' +
              '<div class="sqx-ma-block-peel">' +
                '<span class="sqx-ma-peel-tensor font-mono">' + renderMath(b.tensorHint || '') + '</span>' +
                '<span class="sqx-ma-peel-cue">已剥离</span>' +
              '</div>' +
            '</div>' +
          '</button>';

        if (i < blocks.length - 1) {
          var nextId = blocks[i + 1].id;
          var key = b.id + '-' + nextId;
          var lit = (i === activeIdx || i + 1 === activeIdx);
          html += buildConduitSvg(key, CONDUIT_LABELS[key] || '', lit);
        }
      }

      html +=
        buildConduitSvg('bottom', '', activeIdx === blocks.length - 1) +
        '<div class="sqx-ma-io-pill sqx-ma-io-pill--out font-mono">' +
          '<span class="sqx-ma-io-dot" aria-hidden="true"></span>' +
          esc(CONDUIT_LABELS.bottom) +
        '</div>';

      spineEl.innerHTML = html;

      /* 对刚点击剥离的层施加物理弹簧微回弹 */
      if (bounceBlockId) {
        var targetCard = spineEl.querySelector('[data-block-id="' + bounceBlockId + '"]');
        if (targetCard) {
          stopSprings();
          if (root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function') {
            var sp = root.SQX_SPRING.createSpring({
              value: 0.965,
              stiffness: 420,
              damping: 20,
              mass: 0.9,
              onUpdate: function (v) {
                if (destroyed) return;
                targetCard.style.transform = 'scale(' + v.toFixed(4) + ')';
              },
              onRest: function () {
                if (!destroyed) targetCard.style.transform = '';
              }
            });
            sp.impulse(0.9);
            sp.setTarget(1);
            activeSprings.push(sp);
          }
        }
      }
    }

    /* 纵滑扫弦零 DOM 重建原地高亮：60fps 实时点亮层与上下游丝弦通路且绝不打断指针追踪 */
    function highlightBlockInPlace(blockId, isScrubbing) {
      var blocks = getCurrentBlocks();
      var activeIdx = getBlockIndex(blockId);
      var blockNodes = spineEl.querySelectorAll('.sqx-ma-block');
      for (var i = 0; i < blockNodes.length; i++) {
        var bId = blockNodes[i].getAttribute('data-block-id');
        var isPeeled = bId === blockId;
        blockNodes[i].classList.toggle('is-peeled', isPeeled);
        blockNodes[i].classList.toggle('is-scrub-focus', !!(isScrubbing && isPeeled));
        blockNodes[i].setAttribute('aria-pressed', isPeeled ? 'true' : 'false');
      }
      var litMap = Object.create(null);
      if (activeIdx === 0) litMap.top = true;
      if (activeIdx === blocks.length - 1) litMap.bottom = true;
      for (var j = 0; j < blocks.length - 1; j++) {
        if (j === activeIdx || j + 1 === activeIdx) {
          litMap[blocks[j].id + '-' + blocks[j + 1].id] = true;
        }
      }
      var conduits = spineEl.querySelectorAll('.sqx-ma-conduit');
      for (var k = 0; k < conduits.length; k++) {
        var cid = conduits[k].getAttribute('data-conduit');
        conduits[k].classList.toggle('is-lit', !!litMap[cid]);
      }
    }

    function formatParamPair(m) {
      if (!m) return '—';
      var t = String(m.total || '').trim();
      var a = String(m.active || '').trim();
      if (t && a && a !== t) return t + ' / ' + a;
      return t || '未公开';
    }

    function buildCompareSectionHtml(m) {
      var peer = getComparePeer();
      if (!peer) return '';
      var curHex = m.companyHex || '#0071e3';
      var peerHex = peer.companyHex || '#0071e3';
      var curKv = Number(m.kvKiB);
      var peerKv = Number(peer.kvKiB);
      var curKvWin = isFinite(curKv) && curKv > 0 && isFinite(peerKv) && peerKv > 0 && curKv < peerKv;
      var peerKvWin = isFinite(curKv) && curKv > 0 && isFinite(peerKv) && peerKv > 0 && peerKv < curKv;

      return (
        '<div class="sqx-ma-cmp-wrap' + (state.compareOpen ? ' is-open' : '') + '">' +
          '<button type="button" class="sqx-ma-cmp-toggle" data-action="toggle-compare" aria-expanded="' + (state.compareOpen ? 'true' : 'false') + '">' +
            '<span class="sqx-ma-cmp-toggle-left">' +
              '<span class="sqx-ma-cmp-title">与旗舰模型快比 ⇄</span>' +
              '<span class="sqx-ma-cmp-peer-hint">vs ' + esc(shortDisplayName(peer.name)) + '</span>' +
            '</span>' +
            '<span class="sqx-ma-cmp-caret" aria-hidden="true">' + (state.compareOpen ? '▴' : '▾') + '</span>' +
          '</button>' +
          (state.compareOpen
            ? '<div class="sqx-ma-cmp-card">' +
                '<div class="sqx-ma-cmp-head">' +
                  '<div class="sqx-ma-cmp-pair">' +
                    '<span class="sqx-ma-cmp-chip">' +
                      '<span class="sqx-ma-dot" style="background:' + esc(curHex) + '"></span>' +
                      '<span>' + esc(shortDisplayName(m.name)) + '</span>' +
                    '</span>' +
                    '<span class="sqx-ma-cmp-vs" aria-hidden="true">⇄</span>' +
                    '<span class="sqx-ma-cmp-chip">' +
                      '<span class="sqx-ma-dot" style="background:' + esc(peerHex) + '"></span>' +
                      '<span>' + esc(shortDisplayName(peer.name)) + '</span>' +
                    '</span>' +
                  '</div>' +
                  '<button type="button" class="sqx-ma-cmp-cycle" data-action="cycle-compare">换参照 ↻</button>' +
                '</div>' +
                '<div class="sqx-ma-cmp-rows font-num">' +
                  '<div class="sqx-ma-cmp-row">' +
                    '<span class="sqx-ma-cmp-k">总参 / 激活</span>' +
                    '<strong class="sqx-ma-cmp-v">' + esc(formatParamPair(m)) + '</strong>' +
                    '<strong class="sqx-ma-cmp-v sqx-ma-cmp-v--peer">' + esc(formatParamPair(peer)) + '</strong>' +
                  '</div>' +
                  '<div class="sqx-ma-cmp-row">' +
                    '<span class="sqx-ma-cmp-k">单 Token KV</span>' +
                    '<strong class="sqx-ma-cmp-v' + (curKvWin ? ' is-win' : '') + '">' + esc(m.kv || '—') + '</strong>' +
                    '<strong class="sqx-ma-cmp-v sqx-ma-cmp-v--peer' + (peerKvWin ? ' is-win' : '') + '">' + esc(peer.kv || '—') + '</strong>' +
                  '</div>' +
                  '<div class="sqx-ma-cmp-row">' +
                    '<span class="sqx-ma-cmp-k">上下文窗口</span>' +
                    '<strong class="sqx-ma-cmp-v">' + esc(formatContextShort(m)) + '</strong>' +
                    '<strong class="sqx-ma-cmp-v sqx-ma-cmp-v--peer">' + esc(formatContextShort(peer)) + '</strong>' +
                  '</div>' +
                  '<div class="sqx-ma-cmp-row">' +
                    '<span class="sqx-ma-cmp-k">序列混合</span>' +
                    '<strong class="sqx-ma-cmp-v">' + esc(shortAttnTag(m)) + ' · ' + esc(m.decoderZh || '') + '</strong>' +
                    '<strong class="sqx-ma-cmp-v sqx-ma-cmp-v--peer">' + esc(shortAttnTag(peer)) + ' · ' + esc(peer.decoderZh || '') + '</strong>' +
                  '</div>' +
                '</div>' +
              '</div>'
            : '') +
        '</div>'
      );
    }

    function renderSheet(preserveScroll) {
      var m = state.model;
      var b = getActiveBlock();
      var blocks = getCurrentBlocks();
      if (!m || !b) return;
      var prevScroll = preserveScroll ? sheetBodyEl.scrollTop : 0;
      var share = Math.max(0, Math.min(100, Number(b.vramSharePct) || 0));

      var tensorHtml = renderMath(b.tensorHint || '—');

      sheetHeadEl.innerHTML =
        '<div class="sqx-ma-sheet-title-row">' +
          '<div class="sqx-ma-sheet-title-wrap">' +
            '<span class="sqx-ma-sheet-layer-name">' + esc(b.name) + '</span>' +
            '<span class="sqx-ma-sheet-model-sub">' + esc(shortDisplayName(m.name)) + '</span>' +
          '</div>' +
          '<div class="sqx-ma-sheet-badges">' +
            '<span class="sqx-ma-sheet-mech">' + esc(b.mechanism || '') + '</span>' +
            '<span class="sqx-ma-sheet-vram font-num">' + share + '% 权重占比</span>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-ma-sheet-peek-cue">纵滑扫弦预听五层，轻触任意层弹开张量与公式</div>' +
        '<div class="sqx-ma-sheet-tensor-peek font-mono">' + tensorHtml + '</div>';

      var formulaHtml = renderMath(b.formula || '');
      var layerPillsHtml = '';
      for (var i = 0; i < blocks.length; i++) {
        var item = blocks[i];
        var act = item.id === b.id;
        layerPillsHtml +=
          '<button type="button" class="sqx-ma-layer-pill' + (act ? ' is-active' : '') + '" data-jump-block="' + esc(item.id) + '">' +
            esc(String(item.id || '').toUpperCase()) +
          '</button>';
      }

      sheetBodyEl.innerHTML =
        '<div class="sqx-ma-sheet-inner">' +
          '<div class="sqx-ma-formula-card">' +
            '<div class="sqx-ma-formula-label">张量流与核心公式</div>' +
            '<div class="sqx-ma-tensor-flow font-mono">' + tensorHtml + '</div>' +
            (formulaHtml ? '<div class="sqx-ma-formula-expr">' + formulaHtml + '</div>' : '') +
          '</div>' +
          '<div class="sqx-ma-note-box">' +
            '<div class="sqx-ma-note-label">工程架构要点</div>' +
            '<p class="sqx-ma-note-text">' + esc(b.note || '') + '</p>' +
          '</div>' +
          buildCompareSectionHtml(m) +
          '<button type="button" class="sqx-ma-cta" data-action="open-lab">' +
            '<span>带此模型进显存刻盘演算</span>' +
            '<span class="sqx-ma-cta-arrow" aria-hidden="true">→</span>' +
          '</button>' +
          (m.summary
            ? '<div class="sqx-ma-summary-box">' +
                '<div class="sqx-ma-summary-label">' + esc(shortDisplayName(m.name)) + ' · 整机定位</div>' +
                '<p class="sqx-ma-summary-text">' + esc(m.summary) + '</p>' +
              '</div>'
            : '') +
          '<div class="sqx-ma-spec-grid font-num">' +
            '<div class="sqx-ma-spec-cell">' +
              '<span class="sqx-ma-spec-k">总参 / 激活</span>' +
              '<strong class="sqx-ma-spec-v">' + esc(m.total || '—') + (m.active ? ' / ' + esc(m.active) : '') + '</strong>' +
            '</div>' +
            '<div class="sqx-ma-spec-cell">' +
              '<span class="sqx-ma-spec-k">单 Token KV</span>' +
              '<strong class="sqx-ma-spec-v">' + esc(m.kv || '—') + '</strong>' +
            '</div>' +
            '<div class="sqx-ma-spec-cell">' +
              '<span class="sqx-ma-spec-k">上下文窗口</span>' +
              '<strong class="sqx-ma-spec-v">' + esc(formatContextShort(m)) + '</strong>' +
            '</div>' +
            '<div class="sqx-ma-spec-cell">' +
              '<span class="sqx-ma-spec-k">解码器范式</span>' +
              '<strong class="sqx-ma-spec-v">' + esc(m.decoderZh || m.decoder || '—') + '</strong>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-ma-layer-nav" role="group" aria-label="快速切换五层">' +
            layerPillsHtml +
          '</div>' +
        '</div>';

      sheetBodyEl.scrollTop = preserveScroll ? prevScroll : 0;
    }

    function selectModel(modelKey, silent) {
      if (!dataApi || typeof dataApi.getModelByKey !== 'function') return;
      var nextModel = dataApi.getModelByKey(modelKey);
      if (!nextModel) return;
      state.model = nextModel;
      if (BLOCK_ORDER.indexOf(state.blockId) === -1) state.blockId = 'attn';
      renderCarousel();
      renderRibbon();
      renderSpine(state.blockId);
      renderSheet();
      if (state.pickerOpen) renderPickerList();
      if (!silent) safeHaptic('pluck');

      var activeChip = carouselEl.querySelector('.sqx-ma-chip.is-active');
      if (activeChip && typeof activeChip.scrollIntoView === 'function') {
        try {
          activeChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } catch (_) {}
      }
    }

    function selectBlock(blockId, optsSel) {
      var o = optsSel || {};
      var blocks = getCurrentBlocks();
      var found = null;
      for (var i = 0; i < blocks.length; i++) {
        if (blocks[i].id === blockId) { found = blocks[i]; break; }
      }
      if (!found) return;
      state.blockId = found.id;
      renderSpine(o.noBounce ? null : found.id);
      renderSheet();
      if (!o.silent) safeHaptic('pluck');
      if (sheetCtrl && !o.keepDetent && state.detentIdx !== 1) {
        sheetCtrl.snapTo(1);
        handleDetentChange(1);
      }
    }

    /* 事件绑定 */
    function onRootClick(e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var toggleBtn = target.closest('[data-action="toggle-picker"]');
      if (toggleBtn) {
        setPickerOpen(!state.pickerOpen);
        safeHaptic('tick');
        return;
      }

      var closeBtn = target.closest('[data-action="close-picker"]');
      if (closeBtn) {
        setPickerOpen(false);
        safeHaptic('tick');
        return;
      }

      var clearBtn = target.closest('[data-action="clear-query"]');
      if (clearBtn) {
        state.pickerQuery = '';
        pickerInputEl.value = '';
        pickerClearEl.hidden = true;
        renderPickerList();
        pickerInputEl.focus({ preventScroll: true });
        return;
      }

      var mechBtn = target.closest('[data-mech]');
      if (mechBtn && pickerFiltersEl.contains(mechBtn)) {
        state.pickerMech = mechBtn.getAttribute('data-mech') || 'all';
        var chips = pickerFiltersEl.querySelectorAll('.sqx-ma-fchip');
        for (var i = 0; i < chips.length; i++) {
          chips[i].classList.toggle('is-active', chips[i] === mechBtn);
        }
        renderPickerList();
        safeHaptic('tick');
        return;
      }

      var pickRow = target.closest('[data-pick-key]');
      if (pickRow) {
        var pickKey = pickRow.getAttribute('data-pick-key');
        setPickerOpen(false);
        selectModel(pickKey, false);
        return;
      }

      var modelChip = target.closest('[data-model-key]');
      if (modelChip) {
        var mKey = modelChip.getAttribute('data-model-key');
        if (state.pickerOpen) setPickerOpen(false);
        selectModel(mKey, false);
        return;
      }

      var blockBtn = target.closest('[data-block-id]');
      if (blockBtn) {
        if (Date.now() < suppressBlockClickUntil) return;
        if (state.pickerOpen) setPickerOpen(false);
        selectBlock(blockBtn.getAttribute('data-block-id'));
        return;
      }

      var toggleCmpBtn = target.closest('[data-action="toggle-compare"]');
      if (toggleCmpBtn) {
        state.compareOpen = !state.compareOpen;
        safeHaptic('tick');
        renderSheet(true);
        return;
      }

      var cycleCmpBtn = target.closest('[data-action="cycle-compare"]');
      if (cycleCmpBtn) {
        cycleComparePeer();
        safeHaptic('tick');
        renderSheet(true);
        return;
      }

      var jumpBtn = target.closest('[data-jump-block]');
      if (jumpBtn) {
        selectBlock(jumpBtn.getAttribute('data-jump-block'), { keepDetent: true });
        return;
      }

      var ctaBtn = target.closest('[data-action="open-lab"]');
      if (ctaBtn) {
        safeHaptic('pluck');
        if (onOpenLab && state.model) {
          onOpenLab(state.model.key);
        }
      }
    }

    function onPickerInput() {
      state.pickerQuery = pickerInputEl.value || '';
      pickerClearEl.hidden = !state.pickerQuery;
      renderPickerList();
    }

    /* 键盘无障碍切换 3 档高度（指针拖拽与轻触循环由 SQX_SPRING.attachSnapSheet 原生托管） */
    function onHandleKeyDown(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (sheetCtrl) {
          var next = (state.detentIdx + 1) % SHEET_DETENTS.length;
          sheetCtrl.snapTo(next);
          handleDetentChange(next);
          safeHaptic('tick');
        }
      }
    }

    /* 拖拽期间读取 --sheet-progress 兜底（当 spring-engine 尚未推送 onProgress 回调时仍保持 60fps 连续景深） */
    function onHandleDragMove() {
      if (destroyed || hasNativeProgress) return;
      var raw = sheetEl.style.getPropertyValue('--sheet-progress');
      if (raw !== '') {
        var val = parseFloat(raw);
        if (isFinite(val)) applySheetDepth(val);
      }
    }

    function onRootKeyDown(e) {
      if (e.key === 'Escape' && state.pickerOpen) {
        e.preventDefault();
        setPickerOpen(false);
        safeHaptic('tick');
      }
    }

    rootEl.addEventListener('click', onRootClick);
    rootEl.addEventListener('keydown', onRootKeyDown);
    pickerInputEl.addEventListener('input', onPickerInput);
    handleEl.addEventListener('keydown', onHandleKeyDown);
    handleEl.addEventListener('pointermove', onHandleDragMove);

    /* 首次完整渲染 */
    renderCarousel();
    renderRibbon();
    renderSpine(null);
    renderSheet();

    /* 绑定 5 层发光丝弦脊柱纵向手指扫弦（精确对齐 SQX_SPRING.attachVerticalScrub 契约，带降级兜底） */
    function resolveBlockIdFromScrub(idx, itemEl) {
      if (itemEl && typeof itemEl.getAttribute === 'function') {
        var idAttr = itemEl.getAttribute('data-block-id');
        if (idAttr) return idAttr;
      }
      var blocks = getCurrentBlocks();
      if (isFinite(idx) && blocks[idx]) return blocks[idx].id;
      return null;
    }

    function handleScrubIndex(idx, itemEl, needFallbackTick) {
      if (destroyed) return;
      spineEl.classList.add('is-scrubbing');
      var blockId = resolveBlockIdFromScrub(idx, itemEl);
      if (!blockId) return;
      var changed = blockId !== state.blockId;
      state.blockId = blockId;
      highlightBlockInPlace(blockId, true);
      if (changed) {
        renderSheet(false);
        if (needFallbackTick) safeHaptic('tick');
      }
    }

    function handleScrubEnd() {
      if (destroyed) return;
      spineEl.classList.remove('is-scrubbing');
      suppressBlockClickUntil = Date.now() + 260;
      highlightBlockInPlace(state.blockId, false);
    }

    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachVerticalScrub === 'function') {
      scrubCtrl = root.SQX_SPRING.attachVerticalScrub(spineEl, '.sqx-ma-block', {
        onScrubIndex: function (idx, itemEl) {
          handleScrubIndex(idx, itemEl, false);
        },
        onEnd: handleScrubEnd
      });
    } else {
      scrubCtrl = createFallbackVerticalScrub(spineEl, '.sqx-ma-block', {
        tapThreshold: 8,
        onStep: function (idx, itemEl) {
          handleScrubIndex(idx, itemEl, true);
        },
        onEnd: handleScrubEnd
      });
    }

    /* 绑定三档物理可拖拽底部抽屉（接入 onProgress 连续 Vaul 景深缩放，带向后兼容兜底） */
    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachSnapSheet === 'function') {
      sheetCtrl = root.SQX_SPRING.attachSnapSheet(sheetEl, handleEl, {
        detents: SHEET_DETENTS,
        initial: 0,
        onChange: handleDetentChange,
        onProgress: handleSheetProgress
      });
    } else {
      sheetCtrl = createFallbackSnapSheet(sheetEl, handleEl, {
        detents: SHEET_DETENTS,
        initial: 0,
        onChange: handleDetentChange,
        onProgress: handleSheetProgress
      });
    }
    syncSheetVisibleHeight();
    applySheetDepth(0);

    if (typeof root.ResizeObserver === 'function') {
      resizeObs = new root.ResizeObserver(function () {
        syncSheetVisibleHeight();
      });
      resizeObs.observe(rootEl);
    }

    return {
      selectModel: function (key) { selectModel(key, true); },
      selectBlock: function (id) { selectBlock(id, { silent: true }); },
      destroy: function () {
        destroyed = true;
        stopSprings();
        if (depthSpring) {
          try { depthSpring.stop(); } catch (_) {}
        }
        if (catalogCloseTimer) {
          clearTimeout(catalogCloseTimer);
          catalogCloseTimer = null;
        }
        if (sheetCtrl && typeof sheetCtrl.destroy === 'function') {
          try { sheetCtrl.destroy(); } catch (_) {}
        }
        if (scrubCtrl && typeof scrubCtrl.destroy === 'function') {
          try { scrubCtrl.destroy(); } catch (_) {}
        }
        if (resizeObs) {
          try { resizeObs.disconnect(); } catch (_) {}
        }
        rootEl.removeEventListener('click', onRootClick);
        rootEl.removeEventListener('keydown', onRootKeyDown);
        pickerInputEl.removeEventListener('input', onPickerInput);
        handleEl.removeEventListener('keydown', onHandleKeyDown);
        handleEl.removeEventListener('pointermove', onHandleDragMove);
        hostEl.innerHTML = '';
      }
    };
  }

  root.SQX_MOBILE_ATLAS = {
    mount: mount
  };
})(window);
