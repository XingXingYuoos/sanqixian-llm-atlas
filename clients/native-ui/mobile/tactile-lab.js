/* ============================================================================
   三七弦 · 移动端触控显存刻盘与采样拨弦实验室 (tactile-lab.js)
   契约出口：window.SQX_MOBILE_LAB.mount(hostEl, { initialModelKey })
   严格遵循 core/CONTRACT.md 与 core/tokens.css（Apple × Linear 触控刻盘设计）
   ============================================================================ */
(function (root) {
  'use strict';

  var CONTEXT_LABELS = ['4K', '8K', '16K', '32K', '64K', '128K', '256K', '512K', '1M'];
  var CONTEXT_TOKENS = [4096, 8192, 16384, 32768, 65536, 131072, 262144, 524288, 1048576];
  var BATCH_VALUES = [1, 2, 4, 8, 16, 32, 64];

  var TEMP_VALUES = [];
  for (var t = 0; t <= 20; t++) {
    TEMP_VALUES.push(Number((t * 0.1).toFixed(1)));
  }

  var TOP_P_VALUES = [];
  for (var p = 1; p <= 10; p++) {
    TOP_P_VALUES.push(Number((p * 0.1).toFixed(1)));
  }

  var SAMPLE_TOKENS = [
    { token: 'attention', logit: 4.20, role: '机制词' },
    { token: 'cache', logit: 3.45, role: '内存词' },
    { token: 'routing', logit: 2.85, role: '稀疏词' },
    { token: 'tensor', logit: 2.30, role: '张量词' },
    { token: 'matrix', logit: 1.75, role: '代数词' },
    { token: 'kernel', logit: 1.10, role: '算子词' }
  ];

  var TICK_GAP_PX = 52;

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

  function shortDisplayName(name) {
    return String(name || '').replace(/\s*\([^)]*\)\s*$/, '').trim() || String(name || '');
  }

  function formatScaleTag(m) {
    if (!m) return '';
    var total = String(m.total || '').trim();
    var active = String(m.active || '').trim();
    if (total && active && active !== total) return total + '-A' + active;
    return total || (m.totalB ? m.totalB + 'B' : '');
  }

  function formatGiB(val) {
    var n = Number(val);
    if (!isFinite(n) || n < 0) return '0.0';
    if (n >= 1000) return n.toFixed(0);
    if (n >= 10) return n.toFixed(1);
    return n.toFixed(2);
  }

  function formatKiB(val) {
    var n = Number(val);
    if (!isFinite(n) || n < 0) return '0.0 KiB';
    if (n >= 1024) return (n / 1024).toFixed(2) + ' MiB';
    return (n >= 100 ? n.toFixed(0) : n.toFixed(1)) + ' KiB';
  }

  function formatTokPerSec(val) {
    var n = Number(val);
    if (!isFinite(n) || n <= 0) return '—';
    if (n >= 100) return Math.round(n) + ' tok/s';
    if (n >= 10) return n.toFixed(1) + ' tok/s';
    return n.toFixed(2) + ' tok/s';
  }

  function pickDefaultContextIdx(model) {
    var nativeTok = Number(model && model.contextTokens) || 131072;
    var best = 5;
    var bestDiff = Infinity;
    for (var i = 0; i < CONTEXT_TOKENS.length; i++) {
      var diff = Math.abs(Math.log2(CONTEXT_TOKENS[i]) - Math.log2(Math.max(1024, nativeTok)));
      if (diff < bestDiff) {
        bestDiff = diff;
        best = i;
      }
    }
    return best;
  }

  /* 精确 Softmax + Top-P 核采样分布计算（支持 T = 0 贪心解码与香农熵） */
  function computeSamplingDist(temp, topP) {
    var n = SAMPLE_TOKENS.length;
    var probs = new Array(n);
    var activeMask = new Array(n);
    var i;

    if (temp <= 0.0001) {
      var maxIdx = 0;
      for (i = 1; i < n; i++) {
        if (SAMPLE_TOKENS[i].logit > SAMPLE_TOKENS[maxIdx].logit) maxIdx = i;
      }
      for (i = 0; i < n; i++) {
        probs[i] = i === maxIdx ? 1 : 0;
        activeMask[i] = i === maxIdx;
      }
      return {
        probs: probs,
        rawProbs: probs.slice(),
        activeMask: activeMask,
        entropyBits: 0,
        perplexity: 1,
        keptCount: 1,
        regime: '贪心确定 (Argmax)'
      };
    }

    var scaled = new Array(n);
    var maxScaled = -Infinity;
    for (i = 0; i < n; i++) {
      scaled[i] = SAMPLE_TOKENS[i].logit / temp;
      if (scaled[i] > maxScaled) maxScaled = scaled[i];
    }

    var exps = new Array(n);
    var sumExp = 0;
    for (i = 0; i < n; i++) {
      exps[i] = Math.exp(scaled[i] - maxScaled);
      sumExp += exps[i];
    }

    var rawProbs = new Array(n);
    var order = new Array(n);
    for (i = 0; i < n; i++) {
      rawProbs[i] = exps[i] / sumExp;
      order[i] = i;
    }
    order.sort(function (a, b) { return rawProbs[b] - rawProbs[a]; });

    /* Nucleus (Top-P): 保留累计概率首次达到 topP 的最小集合（至少保留 Top-1） */
    var cum = 0;
    var keptSum = 0;
    var keptCount = 0;
    for (i = 0; i < n; i++) activeMask[i] = false;
    for (i = 0; i < n; i++) {
      var idx = order[i];
      if (i === 0 || cum < topP - 1e-9) {
        activeMask[idx] = true;
        keptSum += rawProbs[idx];
        keptCount++;
      }
      cum += rawProbs[idx];
    }

    var entropyBits = 0;
    for (i = 0; i < n; i++) {
      probs[i] = activeMask[i] ? (rawProbs[i] / (keptSum || 1)) : 0;
      if (probs[i] > 1e-12) {
        entropyBits -= probs[i] * (Math.log(probs[i]) / Math.LN2);
      }
    }

    var regime = temp <= 0.55
      ? '低熵聚焦'
      : (temp <= 1.15 ? '平衡创造' : '高熵发散');

    return {
      probs: probs,
      rawProbs: rawProbs,
      activeMask: activeMask,
      entropyBits: entropyBits,
      perplexity: Math.pow(2, entropyBits),
      keptCount: keptCount,
      regime: regime
    };
  }

  function fallbackEstimateVram(model, cfg) {
    var totalB = Number(model && model.totalB) || 70;
    var activeB = Number(model && model.activeB) || totalB;
    var kvBaseKiB = Number(model && model.kvKiB) || 128;
    var wBytes = (cfg.weightBits || 16) / 8;
    var kvScale = (cfg.kvBits || 16) / 16;
    var weightGiB = (totalB * 1e9 * wBytes) / 1073741824;
    var kvPerTokKiB = kvBaseKiB * kvScale;
    var kvGiB = (kvPerTokKiB * 1024 * cfg.contextTokens * cfg.batchSize) / 1073741824;
    var actGiB = Math.max(0.8, activeB * 0.045 * Math.sqrt(cfg.batchSize) + (cfg.contextTokens / 131072) * 1.4);
    var totalGiB = weightGiB + kvGiB + actGiB;
    var weightPct = totalGiB > 0 ? Math.round((weightGiB / totalGiB) * 1000) / 10 : 0;
    var kvPct = totalGiB > 0 ? Math.round((kvGiB / totalGiB) * 1000) / 10 : 0;
    var actPct = Math.max(0, Math.round((100 - weightPct - kvPct) * 10) / 10);

    var gpuSpecs = [
      { name: 'RTX 4090', vramGB: 24, bwGBs: 1008 },
      { name: 'A100 80G', vramGB: 80, bwGBs: 2039 },
      { name: 'H100 80G', vramGB: 80, bwGBs: 3350 },
      { name: 'H200 141G', vramGB: 141, bwGBs: 4800 }
    ];
    var activeBytes = activeB * 1e9 * wBytes + kvPerTokKiB * 1024 * Math.min(cfg.contextTokens, 16384);
    var gpus = gpuSpecs.map(function (g) {
      var usable = g.vramGB * 0.92;
      var minCards = Math.max(1, Math.ceil(totalGiB / usable));
      var effBw = g.bwGBs * Math.min(minCards, 8) * 0.62;
      var tokPerSec = Math.max(1, (effBw * 1e9) / Math.max(1e8, activeBytes));
      return {
        name: g.name,
        vramGB: g.vramGB,
        minCards: minCards,
        tokPerSec: Math.round(tokPerSec * 10) / 10,
        headroomGiB: Math.round((minCards * g.vramGB - totalGiB) * 10) / 10
      };
    });

    return {
      totalGiB: totalGiB,
      weightGiB: weightGiB,
      kvGiB: kvGiB,
      actGiB: actGiB,
      kvPerTokKiB: kvPerTokKiB,
      weightPct: weightPct,
      kvPct: kvPct,
      actPct: actPct,
      gpus: gpus
    };
  }

  /* 仅当 SQX_SPRING.attachRulerScrubber 不存在时的指针降级绑定 */
  function createFallbackRuler(shellEl, opts) {
    var values = opts.values || [];
    var maxIdx = Math.max(0, values.length - 1);
    var idx = Math.max(0, Math.min(maxIdx, opts.index || 0));
    var dragging = false;
    var startX = 0;
    var startIdx = idx;
    var stepPx = 34;

    function syncPos(pos) {
      shellEl.style.setProperty('--sqx-ruler-pos', pos.toFixed(3));
    }

    function emit(next) {
      var clamped = Math.max(0, Math.min(maxIdx, Math.round(next)));
      syncPos(Math.max(0, Math.min(maxIdx, next)));
      if (clamped !== idx) {
        idx = clamped;
        safeHaptic('tick');
        if (typeof opts.onChange === 'function') opts.onChange(idx, values[idx]);
      }
    }

    function onDown(e) {
      if (e.button && e.button !== 0) return;
      dragging = true;
      startX = e.clientX;
      startIdx = idx;
      if (typeof opts.onDragState === 'function') opts.onDragState(true);
      try { shellEl.setPointerCapture(e.pointerId); } catch (_) {}
    }

    function onMove(e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      emit(startIdx + dx / stepPx);
    }

    function onUp() {
      if (!dragging) return;
      dragging = false;
      syncPos(idx);
      if (typeof opts.onDragState === 'function') opts.onDragState(false);
    }

    shellEl.addEventListener('pointerdown', onDown);
    shellEl.addEventListener('pointermove', onMove);
    shellEl.addEventListener('pointerup', onUp);
    shellEl.addEventListener('pointercancel', onUp);
    syncPos(idx);

    return {
      setIndex: function (next) {
        var clamped = Math.max(0, Math.min(maxIdx, Number(next) || 0));
        idx = clamped;
        syncPos(idx);
      },
      destroy: function () {
        shellEl.removeEventListener('pointerdown', onDown);
        shellEl.removeEventListener('pointermove', onMove);
        shellEl.removeEventListener('pointerup', onUp);
        shellEl.removeEventListener('pointercancel', onUp);
      }
    };
  }

  /* 创建物理刻度尺拨盘组件（直接挂载 attachRulerScrubber + 防手指遮挡悬浮放大镜 Loupe Proxy） */
  function createRulerWidget(containerEl, cfg) {
    var values = cfg.values || [];
    var labels = cfg.labels || values.map(String);
    var curIdx = Math.max(0, Math.min(values.length - 1, cfg.index || 0));
    var formatReadout = cfg.formatReadout || function (i) { return labels[i]; };
    var getLoupeContent = typeof cfg.getLoupeContent === 'function' ? cfg.getLoupeContent : null;
    var loupeHideTimer = null;
    var destroyed = false;

    var ticksHtml = '';
    for (var i = 0; i < values.length; i++) {
      var x = i * TICK_GAP_PX;
      ticksHtml +=
        '<span class="sqx-ml-tick sqx-ml-tick--major' + (i === curIdx ? ' is-active' : '') + '" ' +
          'data-idx="' + i + '" style="left:' + x + 'px">' +
          '<span class="sqx-ml-tick-bar"></span>' +
          '<span class="sqx-ml-tick-lbl font-num">' + esc(labels[i]) + '</span>' +
        '</span>';
      if (i < values.length - 1) {
        for (var k = 1; k <= 4; k++) {
          var mx = x + (TICK_GAP_PX * k) / 5;
          ticksHtml +=
            '<span class="sqx-ml-tick sqx-ml-tick--minor' + (k === 2 ? ' is-mid' : '') + '" ' +
              'style="left:' + mx.toFixed(1) + 'px">' +
              '<span class="sqx-ml-tick-bar"></span>' +
            '</span>';
        }
      }
    }

    containerEl.innerHTML =
      '<div class="sqx-ml-ruler-card">' +
        '<div class="sqx-ml-ruler-head">' +
          '<div class="sqx-ml-ruler-meta">' +
            '<span class="sqx-ml-ruler-title">' + esc(cfg.title) + '</span>' +
            (cfg.subtitle ? '<span class="sqx-ml-ruler-sub">' + esc(cfg.subtitle) + '</span>' : '') +
          '</div>' +
          '<div class="sqx-ml-ruler-ctrl">' +
            '<button type="button" class="sqx-ml-step-btn" data-step="-1" aria-label="减小刻度">−</button>' +
            '<span class="sqx-ml-ruler-val font-num">' + esc(formatReadout(curIdx, values[curIdx])) + '</span>' +
            '<button type="button" class="sqx-ml-step-btn" data-step="1" aria-label="增大刻度">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-ml-ruler-stage">' +
          '<div class="sqx-ml-loupe font-num" aria-hidden="true">' +
            '<span class="sqx-ml-loupe-primary"></span>' +
            '<span class="sqx-ml-loupe-sep" aria-hidden="true">·</span>' +
            '<span class="sqx-ml-loupe-secondary"></span>' +
          '</div>' +
          '<div class="sqx-ml-ruler-shell" role="slider" tabindex="0" ' +
            'aria-label="' + esc(cfg.title) + '" ' +
            'aria-valuemin="0" aria-valuemax="' + Math.max(0, values.length - 1) + '" ' +
            'aria-valuenow="' + curIdx + '" ' +
            'aria-valuetext="' + esc(formatReadout(curIdx, values[curIdx])) + '" ' +
            'style="--sqx-ruler-pos:' + curIdx + '">' +
            '<div class="sqx-ml-ruler-dial">' +
              '<div class="sqx-ml-ruler-track">' + ticksHtml + '</div>' +
            '</div>' +
            '<div class="sqx-ml-ruler-needle" aria-hidden="true">' +
              '<span class="sqx-ml-needle-cap"></span>' +
              '<span class="sqx-ml-needle-stem"></span>' +
            '</div>' +
            '<div class="sqx-ml-ruler-fade sqx-ml-ruler-fade--l" aria-hidden="true"></div>' +
            '<div class="sqx-ml-ruler-fade sqx-ml-ruler-fade--r" aria-hidden="true"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var shellEl = containerEl.querySelector('.sqx-ml-ruler-shell');
    var trackEl = containerEl.querySelector('.sqx-ml-ruler-track');
    var valEl = containerEl.querySelector('.sqx-ml-ruler-val');
    var loupeEl = containerEl.querySelector('.sqx-ml-loupe');
    var loupePrimaryEl = containerEl.querySelector('.sqx-ml-loupe-primary');
    var loupeSepEl = containerEl.querySelector('.sqx-ml-loupe-sep');
    var loupeSecondaryEl = containerEl.querySelector('.sqx-ml-loupe-secondary');
    var tickNodes = trackEl.querySelectorAll('.sqx-ml-tick--major');
    var minusBtn = containerEl.querySelector('[data-step="-1"]');
    var plusBtn = containerEl.querySelector('[data-step="1"]');

    function refreshLoupe() {
      if (destroyed || !loupeEl) return;
      var info = getLoupeContent
        ? getLoupeContent(curIdx, values[curIdx])
        : { primary: formatReadout(curIdx, values[curIdx]), secondary: '' };
      var primary = info && info.primary != null ? String(info.primary) : formatReadout(curIdx, values[curIdx]);
      var secondary = info && info.secondary ? String(info.secondary) : '';
      loupePrimaryEl.textContent = primary;
      loupeSecondaryEl.textContent = secondary;
      loupeSepEl.hidden = !secondary;
      loupeSecondaryEl.hidden = !secondary;
    }

    function setLoupeActive(active) {
      if (destroyed || !loupeEl) return;
      if (loupeHideTimer) {
        clearTimeout(loupeHideTimer);
        loupeHideTimer = null;
      }
      if (active) {
        refreshLoupe();
        shellEl.classList.add('is-active');
        loupeEl.classList.add('is-visible');
      } else {
        shellEl.classList.remove('is-active');
        loupeHideTimer = setTimeout(function () {
          if (!destroyed && loupeEl) {
            loupeEl.classList.remove('is-visible');
          }
          loupeHideTimer = null;
        }, 180);
      }
    }

    function handleDragState(st) {
      var dragging = typeof st === 'boolean' ? st : !!(st && (st.dragging || st.active));
      setLoupeActive(dragging);
    }

    function updateVisualState(idx, emitCallback) {
      var clamped = Math.max(0, Math.min(values.length - 1, Math.round(idx)));
      var changed = clamped !== curIdx;
      curIdx = clamped;
      for (var i = 0; i < tickNodes.length; i++) {
        tickNodes[i].classList.toggle('is-active', i === curIdx);
      }
      var text = formatReadout(curIdx, values[curIdx]);
      valEl.textContent = text;
      shellEl.setAttribute('aria-valuenow', String(curIdx));
      shellEl.setAttribute('aria-valuetext', text);
      minusBtn.disabled = curIdx <= 0;
      plusBtn.disabled = curIdx >= values.length - 1;
      if (changed && emitCallback && typeof cfg.onChange === 'function') {
        cfg.onChange(curIdx, values[curIdx]);
      }
      refreshLoupe();
    }

    var scrubberCtrl = null;
    var rulerOpts = {
      values: values,
      index: curIdx,
      onChange: function (nextIdx) {
        updateVisualState(nextIdx, true);
      },
      onDragState: handleDragState
    };

    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachRulerScrubber === 'function') {
      scrubberCtrl = root.SQX_SPRING.attachRulerScrubber(shellEl, rulerOpts);
    } else {
      scrubberCtrl = createFallbackRuler(shellEl, rulerOpts);
    }

    minusBtn.disabled = curIdx <= 0;
    plusBtn.disabled = curIdx >= values.length - 1;
    refreshLoupe();

    function jumpByButton(nextIdx) {
      var clamped = Math.max(0, Math.min(values.length - 1, Math.round(nextIdx)));
      if (clamped === curIdx) return;
      if (scrubberCtrl && typeof scrubberCtrl.setIndex === 'function') {
        scrubberCtrl.setIndex(clamped);
      }
      safeHaptic('tick');
      updateVisualState(clamped, true);
    }

    function onStepClick(e) {
      var delta = Number(e.currentTarget.getAttribute('data-step')) || 0;
      jumpByButton(curIdx + delta);
    }

    /* 同步监听 pointerdown/up/cancel 兜底，确保 Loupe 在任意版本引擎下按住即显、松手 180ms 消隐 */
    function onShellDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      setLoupeActive(true);
    }
    function onShellUp() {
      setLoupeActive(false);
    }

    minusBtn.addEventListener('click', onStepClick);
    plusBtn.addEventListener('click', onStepClick);
    shellEl.addEventListener('pointerdown', onShellDown);
    shellEl.addEventListener('pointerup', onShellUp);
    shellEl.addEventListener('pointercancel', onShellUp);

    return {
      setIndex: function (nextIdx, silent) {
        var clamped = Math.max(0, Math.min(values.length - 1, Math.round(nextIdx)));
        if (scrubberCtrl && typeof scrubberCtrl.setIndex === 'function') {
          try { scrubberCtrl.setIndex(clamped); } catch (_) {}
        }
        updateVisualState(clamped, !silent);
      },
      refreshLoupe: refreshLoupe,
      getIndex: function () { return curIdx; },
      destroy: function () {
        destroyed = true;
        if (loupeHideTimer) {
          clearTimeout(loupeHideTimer);
          loupeHideTimer = null;
        }
        if (scrubberCtrl && typeof scrubberCtrl.destroy === 'function') {
          try { scrubberCtrl.destroy(); } catch (_) {}
        }
        minusBtn.removeEventListener('click', onStepClick);
        plusBtn.removeEventListener('click', onStepClick);
        shellEl.removeEventListener('pointerdown', onShellDown);
        shellEl.removeEventListener('pointerup', onShellUp);
        shellEl.removeEventListener('pointercancel', onShellUp);
      }
    };
  }

  function mount(hostEl, options) {
    if (!hostEl) return { destroy: function () {} };
    var opts = options || {};
    var dataApi = root.SQX_NATIVE_DATA;

    var flagships = (dataApi && typeof dataApi.getFlagshipModels === 'function')
      ? dataApi.getFlagshipModels()
      : [];
    var currentModel = null;
    if (opts.initialModelKey && dataApi && typeof dataApi.getModelByKey === 'function') {
      currentModel = dataApi.getModelByKey(opts.initialModelKey);
    }
    if (!currentModel) {
      currentModel = flagships[0] ||
        (dataApi && typeof dataApi.getModelByKey === 'function' ? dataApi.getModelByKey('deepseek-v3') : null);
    }

    var state = {
      mode: 'vram',
      modelKey: (currentModel && currentModel.key) || 'deepseek-v3',
      model: currentModel,
      ctxIdx: pickDefaultContextIdx(currentModel),
      batchIdx: 1,   /* Batch 2 默认便于立见并发 KV 变化 */
      weightBits: 8, /* FP8 对齐主流百亿/千亿部署口径 */
      kvBits: 16,
      tempIdx: 8,    /* 0.8 */
      topPIdx: 8,    /* 0.9 */
      sampledIdx: -1,
      sampleHistory: [],
      lastVram: null,
      lastDist: null
    };

    var destroyed = false;
    var rulers = [];
    var numSpring = null;
    var pulseSpring = null;
    var modeSliderCtrl = null;
    var modeThumbSpring = null;

    hostEl.innerHTML =
      '<div class="sqx-ml-root">' +
        '<div class="sqx-ml-mode-wrap">' +
          '<div class="sqx-ml-mode-bar" role="tablist" aria-label="实验室模式切换" data-active="vram">' +
            '<span class="sqx-ml-mode-thumb" aria-hidden="true"></span>' +
            '<button type="button" class="sqx-ml-mode-btn is-active" role="tab" aria-selected="true" data-mode="vram">显存刻盘</button>' +
            '<button type="button" class="sqx-ml-mode-btn" role="tab" aria-selected="false" data-mode="sample">采样拨弦</button>' +
          '</div>' +
        '</div>' +

        /* ==================== MODE 1: 触控显存刻盘 ==================== */
        '<section class="sqx-ml-panel sqx-ml-panel--vram" data-panel="vram">' +
          '<div class="sqx-ml-models" role="listbox" aria-label="选择演算模型"></div>' +
          '<div class="sqx-ml-hero">' +
            '<div class="sqx-ml-hero-top">' +
              '<div class="sqx-ml-hero-label-wrap">' +
                '<span class="sqx-ml-hero-eyebrow">实时显存总占用</span>' +
                '<span class="sqx-ml-hero-cfg font-num"></span>' +
              '</div>' +
              '<span class="sqx-ml-kv-pill font-num"></span>' +
            '</div>' +
            '<div class="sqx-ml-hero-readout">' +
              '<span class="sqx-ml-hero-num font-num">0.0</span>' +
              '<span class="sqx-ml-hero-unit">GiB</span>' +
            '</div>' +
            '<div class="sqx-ml-bar" role="img" aria-label="显存三段占比条">' +
              '<span class="sqx-ml-seg sqx-ml-seg--w" style="width:70%"></span>' +
              '<span class="sqx-ml-seg sqx-ml-seg--kv" style="width:20%"></span>' +
              '<span class="sqx-ml-seg sqx-ml-seg--act" style="width:10%"></span>' +
            '</div>' +
            '<div class="sqx-ml-legend font-num"></div>' +
            '<div class="sqx-ml-gpus" aria-label="主流 GPU 适配估算"></div>' +
          '</div>' +

          '<div class="sqx-ml-ruler-slot" data-ruler="ctx"></div>' +
          '<div class="sqx-ml-ruler-slot" data-ruler="batch"></div>' +

          '<div class="sqx-ml-switches">' +
            '<div class="sqx-ml-sw-card">' +
              '<div class="sqx-ml-sw-head">' +
                '<span class="sqx-ml-sw-title">权重精度</span>' +
                '<span class="sqx-ml-sw-sub">Weights Quant</span>' +
              '</div>' +
              '<div class="sqx-ml-seg-ctrl" data-group="weightBits" role="radiogroup" aria-label="权重精度">' +
                '<button type="button" class="sqx-ml-seg-opt" data-val="16" aria-checked="false">BF16</button>' +
                '<button type="button" class="sqx-ml-seg-opt is-active" data-val="8" aria-checked="true">FP8</button>' +
                '<button type="button" class="sqx-ml-seg-opt" data-val="4" aria-checked="false">INT4</button>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-ml-sw-card">' +
              '<div class="sqx-ml-sw-head">' +
                '<span class="sqx-ml-sw-title">KV 缓存精度</span>' +
                '<span class="sqx-ml-sw-sub">KV Cache</span>' +
              '</div>' +
              '<div class="sqx-ml-seg-ctrl" data-group="kvBits" role="radiogroup" aria-label="KV 缓存精度">' +
                '<button type="button" class="sqx-ml-seg-opt is-active" data-val="16" aria-checked="true">BF16</button>' +
                '<button type="button" class="sqx-ml-seg-opt" data-val="8" aria-checked="false">FP8 KV</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</section>' +

        /* ==================== MODE 2: 采样分布拨弦 ==================== */
        '<section class="sqx-ml-panel sqx-ml-panel--sample" data-panel="sample" hidden>' +
          '<div class="sqx-ml-sample-hero">' +
            '<div class="sqx-ml-prompt-strip">' +
              '<span class="sqx-ml-prompt-label">预测下一词元</span>' +
              '<span class="sqx-ml-prompt-text font-mono">The KV bottleneck is solved by …</span>' +
            '</div>' +
            '<div class="sqx-ml-entropy-row font-num">' +
              '<div class="sqx-ml-stat-chip">' +
                '<span class="sqx-ml-stat-k">香农熵 H</span>' +
                '<strong class="sqx-ml-stat-v" data-stat="entropy">0.00 bits</strong>' +
              '</div>' +
              '<div class="sqx-ml-stat-chip">' +
                '<span class="sqx-ml-stat-k">有效困惑度</span>' +
                '<strong class="sqx-ml-stat-v" data-stat="ppl">1.0</strong>' +
              '</div>' +
              '<div class="sqx-ml-stat-chip">' +
                '<span class="sqx-ml-stat-k">核内候选</span>' +
                '<strong class="sqx-ml-stat-v" data-stat="kept">6 / 6</strong>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-ml-dist" aria-label="6 词元 Softmax 概率分布"></div>' +
            '<div class="sqx-ml-sample-foot">' +
              '<div class="sqx-ml-sample-hit">' +
                '<span class="sqx-ml-regime-pill" data-stat="regime">平衡创造</span>' +
                '<span class="sqx-ml-last-draw" data-stat="last">拨动参数或点击采样</span>' +
              '</div>' +
              '<button type="button" class="sqx-ml-sample-btn" data-action="draw-sample">' +
                '<span>采样一次</span>' +
                '<span class="sqx-ml-sample-ico" aria-hidden="true">↻</span>' +
              '</button>' +
            '</div>' +
            '<div class="sqx-ml-history" aria-label="最近采样记录"></div>' +
          '</div>' +

          '<div class="sqx-ml-ruler-slot" data-ruler="temp"></div>' +
          '<div class="sqx-ml-ruler-slot" data-ruler="topP"></div>' +
        '</section>' +
      '</div>';

    var rootEl = hostEl.querySelector('.sqx-ml-root');
    var modeBarEl = rootEl.querySelector('.sqx-ml-mode-bar');
    var modeThumbEl = rootEl.querySelector('.sqx-ml-mode-thumb');
    var vramPanelEl = rootEl.querySelector('[data-panel="vram"]');
    var samplePanelEl = rootEl.querySelector('[data-panel="sample"]');

    /* Mode 1 DOM refs */
    var modelsEl = rootEl.querySelector('.sqx-ml-models');
    var heroCfgEl = rootEl.querySelector('.sqx-ml-hero-cfg');
    var kvPillEl = rootEl.querySelector('.sqx-ml-kv-pill');
    var heroNumEl = rootEl.querySelector('.sqx-ml-hero-num');
    var segWEl = rootEl.querySelector('.sqx-ml-seg--w');
    var segKvEl = rootEl.querySelector('.sqx-ml-seg--kv');
    var segActEl = rootEl.querySelector('.sqx-ml-seg--act');
    var legendEl = rootEl.querySelector('.sqx-ml-legend');
    var gpusEl = rootEl.querySelector('.sqx-ml-gpus');

    /* Mode 2 DOM refs */
    var distEl = rootEl.querySelector('.sqx-ml-dist');
    var statEntropyEl = rootEl.querySelector('[data-stat="entropy"]');
    var statPplEl = rootEl.querySelector('[data-stat="ppl"]');
    var statKeptEl = rootEl.querySelector('[data-stat="kept"]');
    var statRegimeEl = rootEl.querySelector('[data-stat="regime"]');
    var statLastEl = rootEl.querySelector('[data-stat="last"]');
    var historyEl = rootEl.querySelector('.sqx-ml-history');

    function renderModelChips() {
      var list = flagships.slice();
      var hasCur = false;
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].key === state.modelKey) {
          hasCur = true;
          break;
        }
      }
      if (!hasCur && state.model) list.unshift(state.model);

      var html = '';
      for (var j = 0; j < list.length; j++) {
        var m = list[j];
        if (!m) continue;
        var active = m.key === state.modelKey;
        var hex = m.companyHex || '#0071e3';
        html +=
          '<button type="button" class="sqx-ml-mchip' + (active ? ' is-active' : '') + '" ' +
            'role="option" aria-selected="' + (active ? 'true' : 'false') + '" ' +
            'data-model-key="' + esc(m.key) + '">' +
            '<span class="sqx-ml-dot" style="background:' + esc(hex) + '"></span>' +
            '<span class="sqx-ml-mchip-name">' + esc(shortDisplayName(m.name)) + '</span>' +
            '<span class="sqx-ml-mchip-scale font-num">' + esc(formatScaleTag(m)) + '</span>' +
          '</button>';
      }
      modelsEl.innerHTML = html;
    }

    function animateHeroGiB(targetGiB, instant) {
      if (root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function') {
        if (!numSpring) {
          numSpring = root.SQX_SPRING.createSpring({
            value: targetGiB,
            stiffness: 260,
            damping: 28,
            mass: 0.8,
            onUpdate: function (v) {
              if (!destroyed) heroNumEl.textContent = formatGiB(Math.max(0, v));
            }
          });
          heroNumEl.textContent = formatGiB(targetGiB);
          return;
        }
        if (instant) {
          numSpring.jump(targetGiB);
          heroNumEl.textContent = formatGiB(targetGiB);
        } else {
          numSpring.setTarget(targetGiB);
        }
      } else {
        heroNumEl.textContent = formatGiB(targetGiB);
      }
    }

    function renderVram(instant) {
      var ctxTokens = CONTEXT_TOKENS[state.ctxIdx] || 131072;
      var ctxLabel = CONTEXT_LABELS[state.ctxIdx] || '128K';
      var batchSize = BATCH_VALUES[state.batchIdx] || 1;
      var cfg = {
        weightBits: state.weightBits,
        kvBits: state.kvBits,
        contextTokens: ctxTokens,
        batchSize: batchSize
      };

      var est = (dataApi && typeof dataApi.estimateVram === 'function')
        ? dataApi.estimateVram(state.modelKey, cfg)
        : fallbackEstimateVram(state.model, cfg);

      if (!est) est = fallbackEstimateVram(state.model, cfg);
      state.lastVram = est;

      var wLabel = state.weightBits === 16 ? 'BF16' : (state.weightBits === 8 ? 'FP8' : 'INT4');
      var kvLabel = state.kvBits === 16 ? 'BF16 KV' : 'FP8 KV';
      heroCfgEl.textContent = wLabel + ' · ' + kvLabel + ' · ' + ctxLabel + ' · B=' + batchSize;

      var isUndisclosed = !!est.undisclosed || !(Number(est.totalGiB) > 0);
      if (isUndisclosed) {
        kvPillEl.textContent = '单 Token KV: 未公开';
        if (numSpring) numSpring.jump(0);
        heroNumEl.textContent = '未公开';
        segWEl.style.width = '0%';
        segKvEl.style.width = '0%';
        segActEl.style.width = '0%';
        legendEl.innerHTML =
          '<div class="sqx-ml-leg-item"><span class="sqx-ml-leg-top"><span class="sqx-ml-leg-dot sqx-ml-leg-dot--w"></span>权重</span><strong class="sqx-ml-leg-val">闭源未公开</strong></div>' +
          '<div class="sqx-ml-leg-item"><span class="sqx-ml-leg-top"><span class="sqx-ml-leg-dot sqx-ml-leg-dot--kv"></span>KV 缓存</span><strong class="sqx-ml-leg-val">未公开</strong></div>' +
          '<div class="sqx-ml-leg-item"><span class="sqx-ml-leg-top"><span class="sqx-ml-leg-dot sqx-ml-leg-dot--act"></span>激活缓冲</span><strong class="sqx-ml-leg-val">未公开</strong></div>';
      } else {
        kvPillEl.textContent = '单 Token KV: ' + formatKiB(est.kvPerTokKiB);
        animateHeroGiB(Number(est.totalGiB) || 0, !!instant);

        /* 三段堆叠占比条（保证总和 100%） */
        var wPct = Math.max(0, Number(est.weightPct) || 0);
        var kvPct = Math.max(0, Number(est.kvPct) || 0);
        var actPct = Math.max(0, Number(est.actPct) || 0);
        var sumPct = wPct + kvPct + actPct;
        if (sumPct <= 0) {
          wPct = 100; kvPct = 0; actPct = 0;
        } else {
          wPct = (wPct / sumPct) * 100;
          kvPct = (kvPct / sumPct) * 100;
          actPct = Math.max(0, 100 - wPct - kvPct);
        }

        segWEl.style.width = wPct.toFixed(2) + '%';
        segKvEl.style.width = kvPct.toFixed(2) + '%';
        segActEl.style.width = actPct.toFixed(2) + '%';

        legendEl.innerHTML =
          '<div class="sqx-ml-leg-item">' +
            '<span class="sqx-ml-leg-top"><span class="sqx-ml-leg-dot sqx-ml-leg-dot--w"></span>权重 Weights</span>' +
            '<strong class="sqx-ml-leg-val">' + formatGiB(est.weightGiB) + ' GiB <em>' + Math.round(wPct) + '%</em></strong>' +
          '</div>' +
          '<div class="sqx-ml-leg-item">' +
            '<span class="sqx-ml-leg-top"><span class="sqx-ml-leg-dot sqx-ml-leg-dot--kv"></span>KV 缓存</span>' +
            '<strong class="sqx-ml-leg-val">' + formatGiB(est.kvGiB) + ' GiB <em>' + Math.round(kvPct) + '%</em></strong>' +
          '</div>' +
          '<div class="sqx-ml-leg-item">' +
            '<span class="sqx-ml-leg-top"><span class="sqx-ml-leg-dot sqx-ml-leg-dot--act"></span>激活缓冲</span>' +
            '<strong class="sqx-ml-leg-val">' + formatGiB(est.actGiB) + ' GiB <em>' + Math.round(actPct) + '%</em></strong>' +
          '</div>';
      }

      var gpus = Array.isArray(est.gpus) ? est.gpus.slice(0, 4) : [];
      var gpuHtml = '';
      for (var i = 0; i < gpus.length; i++) {
        var g = gpus[i];
        var cards = Number(g.minCards) || 0;
        var cardText = cards > 0 ? (cards + ' 卡') : '未公开';
        var tierClass = cards <= 0
          ? 'is-muted'
          : (cards === 1 ? 'is-ok' : (cards <= 4 ? 'is-mid' : (cards <= 8 ? 'is-warn' : 'is-heavy')));
        var headroom = Number(g.headroomGiB);
        var hrText = cards > 0 && isFinite(headroom) && headroom >= 0
          ? '余 ' + formatGiB(headroom) + 'G'
          : (g.vramGB ? g.vramGB + 'G/卡' : '');
        gpuHtml +=
          '<div class="sqx-ml-gpu-tile">' +
            '<div class="sqx-ml-gpu-row1">' +
              '<span class="sqx-ml-gpu-name">' + esc(g.name) + '</span>' +
              '<span class="sqx-ml-gpu-cards font-num ' + tierClass + '">' + esc(cardText) + '</span>' +
            '</div>' +
            '<div class="sqx-ml-gpu-row2 font-num">' +
              '<span class="sqx-ml-gpu-tps">' + esc(cards > 0 ? formatTokPerSec(g.tokPerSec) : '—') + '</span>' +
              '<span class="sqx-ml-gpu-hr">' + esc(hrText) + '</span>' +
            '</div>' +
          '</div>';
      }
      gpusEl.innerHTML = gpuHtml;
    }

    function renderSamplingChart(pulseIdx) {
      var temp = TEMP_VALUES[state.tempIdx];
      var topP = TOP_P_VALUES[state.topPIdx];
      var dist = computeSamplingDist(temp, topP);
      state.lastDist = dist;

      statEntropyEl.textContent = dist.entropyBits.toFixed(2) + ' bits';
      statPplEl.textContent = dist.perplexity.toFixed(2);
      statKeptEl.textContent = dist.keptCount + ' / ' + SAMPLE_TOKENS.length;
      statRegimeEl.textContent = dist.regime;

      /* 若首次渲染，搭建 6 条稳定 DOM 轨道以支持 60fps 平滑宽度过渡 */
      if (!distEl.children.length) {
        var initHtml = '';
        for (var i = 0; i < SAMPLE_TOKENS.length; i++) {
          var tok = SAMPLE_TOKENS[i];
          initHtml +=
            '<div class="sqx-ml-tok-row" data-tok-idx="' + i + '">' +
              '<div class="sqx-ml-tok-meta">' +
                '<span class="sqx-ml-tok-word font-mono">' + esc(tok.token) + '</span>' +
                '<span class="sqx-ml-tok-logit font-num">z=' + tok.logit.toFixed(2) + '</span>' +
              '</div>' +
              '<div class="sqx-ml-tok-track">' +
                '<div class="sqx-ml-tok-fill" style="width:0%"></div>' +
              '</div>' +
              '<span class="sqx-ml-tok-pct font-num">0.0%</span>' +
            '</div>';
        }
        distEl.innerHTML = initHtml;
      }

      var rows = distEl.querySelectorAll('.sqx-ml-tok-row');
      for (var j = 0; j < rows.length; j++) {
        var row = rows[j];
        var prob = dist.probs[j] || 0;
        var pct = prob * 100;
        var inNucleus = !!dist.activeMask[j];
        var isSampled = j === state.sampledIdx;

        row.classList.toggle('is-pruned', !inNucleus);
        row.classList.toggle('is-sampled', isSampled);

        var fill = row.querySelector('.sqx-ml-tok-fill');
        var pctEl = row.querySelector('.sqx-ml-tok-pct');
        if (fill) {
          fill.style.width = (inNucleus ? Math.max(pct, 0.8) : Math.max(dist.rawProbs[j] * 100, 1.5)).toFixed(2) + '%';
        }
        if (pctEl) {
          pctEl.textContent = inNucleus ? pct.toFixed(1) + '%' : '截断';
        }
      }

      if (typeof pulseIdx === 'number' && pulseIdx >= 0 && rows[pulseIdx]) {
        var hitRow = rows[pulseIdx];
        if (pulseSpring) {
          try { pulseSpring.stop(); } catch (_) {}
          pulseSpring = null;
        }
        if (root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function') {
          pulseSpring = root.SQX_SPRING.createSpring({
            value: 0.96,
            stiffness: 480,
            damping: 18,
            mass: 0.85,
            onUpdate: function (v) {
              if (!destroyed) hitRow.style.transform = 'scale(' + v.toFixed(4) + ')';
            },
            onRest: function () {
              if (!destroyed) hitRow.style.transform = '';
            }
          });
          pulseSpring.impulse(1.35);
          pulseSpring.setTarget(1);
        }
      }
    }

    function renderSampleHistory() {
      if (!state.sampleHistory.length) {
        historyEl.innerHTML = '<span class="sqx-ml-hist-empty">点击「采样一次」对比 T=0 确定性与高熵随机波动</span>';
        return;
      }
      var html = '<span class="sqx-ml-hist-lbl">最近采样</span>';
      for (var i = 0; i < state.sampleHistory.length; i++) {
        var item = state.sampleHistory[i];
        html +=
          '<span class="sqx-ml-hist-chip' + (i === 0 ? ' is-latest' : '') + ' font-mono">' +
            esc(item.token) +
          '</span>';
      }
      historyEl.innerHTML = html;
    }

    function drawSample() {
      var temp = TEMP_VALUES[state.tempIdx];
      var topP = TOP_P_VALUES[state.topPIdx];
      var dist = computeSamplingDist(temp, topP);

      var r = Math.random();
      var acc = 0;
      var picked = 0;
      for (var i = 0; i < dist.probs.length; i++) {
        acc += dist.probs[i];
        if (r <= acc) {
          picked = i;
          break;
        }
      }
      state.sampledIdx = picked;
      var pickedTok = SAMPLE_TOKENS[picked];
      state.sampleHistory.unshift({
        token: pickedTok.token,
        prob: dist.probs[picked]
      });
      if (state.sampleHistory.length > 6) state.sampleHistory.length = 6;

      safeHaptic('pluck');
      statLastEl.innerHTML = '命中 <strong class="font-mono">' + esc(pickedTok.token) + '</strong> (' + (dist.probs[picked] * 100).toFixed(1) + '%)';
      renderSamplingChart(picked);
      renderSampleHistory();
    }

    function syncModeIndicator(activeBtn, instant) {
      if (modeSliderCtrl) {
        try {
          if (typeof modeSliderCtrl.moveTo === 'function') modeSliderCtrl.moveTo(activeBtn);
          else if (typeof modeSliderCtrl.update === 'function') modeSliderCtrl.update(activeBtn);
          else if (typeof modeSliderCtrl.sync === 'function') modeSliderCtrl.sync(activeBtn);
          return;
        } catch (_) {}
      }
      var target = state.mode === 'sample' ? 1 : 0;
      if (modeThumbSpring) {
        if (instant) {
          modeThumbSpring.jump(target);
          modeThumbEl.style.transform = 'translate3d(' + (target * 100).toFixed(2) + '%,0,0)';
        } else {
          modeThumbSpring.setTarget(target);
        }
      }
    }

    function setMode(nextMode, silent) {
      var m = nextMode === 'sample' ? 'sample' : 'vram';
      if (m === state.mode && !silent) return;
      state.mode = m;
      modeBarEl.setAttribute('data-active', m);
      var btns = modeBarEl.querySelectorAll('.sqx-ml-mode-btn');
      var activeBtn = null;
      for (var i = 0; i < btns.length; i++) {
        var active = btns[i].getAttribute('data-mode') === m;
        btns[i].classList.toggle('is-active', active);
        btns[i].setAttribute('aria-selected', active ? 'true' : 'false');
        if (active) activeBtn = btns[i];
      }
      syncModeIndicator(activeBtn, !!silent);
      vramPanelEl.hidden = m !== 'vram';
      samplePanelEl.hidden = m !== 'sample';
      if (!silent) safeHaptic('tick');
      if (m === 'sample') {
        renderSamplingChart(-1);
        renderSampleHistory();
      }
    }

    function setModel(key, silent) {
      if (!dataApi || typeof dataApi.getModelByKey !== 'function') return;
      var nextModel = dataApi.getModelByKey(key);
      if (!nextModel) return;
      state.modelKey = nextModel.key;
      state.model = nextModel;
      renderModelChips();
      renderVram(false);
      if (!silent) safeHaptic('pluck');

      var activeChip = modelsEl.querySelector('.sqx-ml-mchip.is-active');
      if (activeChip && typeof activeChip.scrollIntoView === 'function') {
        try {
          activeChip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        } catch (_) {}
      }
    }

    /* 顶部双模式切换胶囊接入 SQX_SPRING.attachSlidingIndicator（带真实物理弹簧降级） */
    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachSlidingIndicator === 'function') {
      try {
        modeSliderCtrl = root.SQX_SPRING.attachSlidingIndicator(
          modeBarEl,
          '.sqx-ml-mode-btn',
          'sqx-ml-mode-thumb'
        );
        modeBarEl.classList.add('has-spring-slider');
      } catch (_) {
        modeSliderCtrl = null;
      }
    }
    if (!modeSliderCtrl && root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function') {
      modeBarEl.classList.add('has-spring-slider');
      modeThumbSpring = root.SQX_SPRING.createSpring({
        value: 0,
        stiffness: 420,
        damping: 30,
        mass: 0.85,
        onUpdate: function (v) {
          if (!destroyed && modeThumbEl) {
            modeThumbEl.style.transform = 'translate3d(' + (v * 100).toFixed(2) + '%,0,0)';
          }
        }
      });
    }

    function formatVramSecondary() {
      var est = state.lastVram;
      if (!est || est.undisclosed || !(Number(est.totalGiB) > 0)) return '未公开';
      return formatGiB(est.totalGiB) + ' GiB';
    }

    function formatSampleEntropySecondary() {
      var dist = state.lastDist || computeSamplingDist(TEMP_VALUES[state.tempIdx], TOP_P_VALUES[state.topPIdx]);
      return '熵 ' + dist.entropyBits.toFixed(2) + 'b';
    }

    function formatSampleNucleusSecondary() {
      var dist = state.lastDist || computeSamplingDist(TEMP_VALUES[state.tempIdx], TOP_P_VALUES[state.topPIdx]);
      return dist.keptCount + '/' + SAMPLE_TOKENS.length + ' 核';
    }

    /* 挂载四套物理刻度尺拨盘（全部接入 attachRulerScrubber + onDragState 悬浮放大镜） */
    var ctxRuler = createRulerWidget(rootEl.querySelector('[data-ruler="ctx"]'), {
      title: '上下文长度',
      subtitle: 'Context Window',
      values: CONTEXT_TOKENS,
      labels: CONTEXT_LABELS,
      index: state.ctxIdx,
      formatReadout: function (i) { return CONTEXT_LABELS[i] + ' tok'; },
      getLoupeContent: function (i) {
        return { primary: CONTEXT_LABELS[i], secondary: formatVramSecondary() };
      },
      onChange: function (idx) {
        state.ctxIdx = idx;
        renderVram(false);
      }
    });

    var batchRuler = createRulerWidget(rootEl.querySelector('[data-ruler="batch"]'), {
      title: '并发批大小',
      subtitle: 'Batch Size',
      values: BATCH_VALUES,
      labels: BATCH_VALUES.map(String),
      index: state.batchIdx,
      formatReadout: function (i, v) { return 'Batch ' + v; },
      getLoupeContent: function (i, v) {
        return { primary: 'Batch ' + v, secondary: formatVramSecondary() };
      },
      onChange: function (idx) {
        state.batchIdx = idx;
        renderVram(false);
      }
    });

    var tempRuler = createRulerWidget(rootEl.querySelector('[data-ruler="temp"]'), {
      title: '温度 Temperature',
      subtitle: '0.0 贪心 → 2.0 发散',
      values: TEMP_VALUES,
      labels: TEMP_VALUES.map(function (v) { return v.toFixed(1); }),
      index: state.tempIdx,
      formatReadout: function (i, v) { return 'T = ' + v.toFixed(1); },
      getLoupeContent: function (i, v) {
        return { primary: 'T = ' + v.toFixed(1), secondary: formatSampleEntropySecondary() };
      },
      onChange: function (idx) {
        state.tempIdx = idx;
        state.sampledIdx = -1;
        renderSamplingChart(-1);
      }
    });

    var topPRuler = createRulerWidget(rootEl.querySelector('[data-ruler="topP"]'), {
      title: '核采样 Top-P',
      subtitle: 'Nucleus Cutoff',
      values: TOP_P_VALUES,
      labels: TOP_P_VALUES.map(function (v) { return v.toFixed(1); }),
      index: state.topPIdx,
      formatReadout: function (i, v) { return 'p = ' + v.toFixed(2); },
      getLoupeContent: function (i, v) {
        return { primary: 'p = ' + v.toFixed(2), secondary: formatSampleNucleusSecondary() };
      },
      onChange: function (idx) {
        state.topPIdx = idx;
        state.sampledIdx = -1;
        renderSamplingChart(-1);
      }
    });

    rulers.push(ctxRuler, batchRuler, tempRuler, topPRuler);

    function onRootClick(e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var modeBtn = target.closest('[data-mode]');
      if (modeBtn) {
        setMode(modeBtn.getAttribute('data-mode'), false);
        return;
      }

      var modelBtn = target.closest('[data-model-key]');
      if (modelBtn && modelsEl.contains(modelBtn)) {
        setModel(modelBtn.getAttribute('data-model-key'), false);
        return;
      }

      var segOpt = target.closest('.sqx-ml-seg-opt');
      if (segOpt) {
        var groupEl = segOpt.closest('[data-group]');
        if (!groupEl) return;
        var group = groupEl.getAttribute('data-group');
        var val = Number(segOpt.getAttribute('data-val'));
        if (!val || state[group] === val) return;
        state[group] = val;
        var siblings = groupEl.querySelectorAll('.sqx-ml-seg-opt');
        for (var i = 0; i < siblings.length; i++) {
          var active = siblings[i] === segOpt;
          siblings[i].classList.toggle('is-active', active);
          siblings[i].setAttribute('aria-checked', active ? 'true' : 'false');
        }
        safeHaptic('tick');
        renderVram(false);
        return;
      }

      var drawBtn = target.closest('[data-action="draw-sample"]');
      if (drawBtn) {
        drawSample();
      }
    }

    rootEl.addEventListener('click', onRootClick);

    /* 首次渲染并同步 Loupe 初始读数 */
    renderModelChips();
    renderVram(true);
    renderSamplingChart(-1);
    renderSampleHistory();
    for (var ri = 0; ri < rulers.length; ri++) {
      if (rulers[ri] && typeof rulers[ri].refreshLoupe === 'function') rulers[ri].refreshLoupe();
    }

    return {
      setModel: function (key) { setModel(key, true); },
      setMode: function (m) { setMode(m, true); },
      destroy: function () {
        destroyed = true;
        for (var i = 0; i < rulers.length; i++) {
          try { rulers[i].destroy(); } catch (_) {}
        }
        rulers.length = 0;
        if (modeSliderCtrl && typeof modeSliderCtrl.destroy === 'function') {
          try { modeSliderCtrl.destroy(); } catch (_) {}
        }
        if (modeThumbSpring) {
          try { modeThumbSpring.stop(); } catch (_) {}
        }
        if (numSpring) {
          try { numSpring.stop(); } catch (_) {}
        }
        if (pulseSpring) {
          try { pulseSpring.stop(); } catch (_) {}
        }
        rootEl.removeEventListener('click', onRootClick);
        hostEl.innerHTML = '';
      }
    };
  }

  root.SQX_MOBILE_LAB = {
    mount: mount
  };
})(window);
