/* ============================================================================
   三七弦 · 移动端 v2 Tab 2「速查」口袋规格表、单指显卡速算与双模型快比 (gesture-atlas.js)
   契约出口：window.SQX_MOBILE_ATLAS = { mount(hostEl, opts) }
   返回句柄：{ destroy(), openModel(modelKey) }
   数据契约：window.SQX_NATIVE_DATA / window.SQX_DESK_QUEUE / opts.onDeskQueueChange
   ============================================================================ */
(function (root) {
  'use strict';

  var INITIAL_ALL_LIMIT = 45;
  var DESK_STORAGE_KEY = 'sqx_desk_queue_v1';

  var VENDORS = [
    { id: 'all',       label: '全部' },
    { id: 'deepseek',  label: 'DeepSeek' },
    { id: 'qwen',      label: 'Qwen' },
    { id: 'openai',    label: 'OpenAI' },
    { id: 'anthropic', label: 'Anthropic' },
    { id: 'google',    label: 'Google' },
    { id: 'meta',      label: 'Meta' },
    { id: 'zhipu',     label: '智谱' }
  ];

  var PREFERRED_PEER_KEYS = [
    'deepseek-v3',
    'qwen3-235b-a22b',
    'llama-4-maverick',
    'gpt-oss-120b',
    'glm-5-744b',
    'qwen3-next-80b-a3b'
  ];

  var PRECISION_OPTIONS = [
    { bits: 8,  label: 'FP8' },
    { bits: 16, label: 'BF16' },
    { bits: 4,  label: 'INT4' }
  ];

  var CONTEXT_OPTIONS = [
    { tokens: 32768,  label: '32K' },
    { tokens: 131072, label: '128K' }
  ];

  var SUB_CHARS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 't': 'ₜ', 'x': 'ₓ'
  };

  var SUP_CHARS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    'T': 'ᵀ', 'n': 'ⁿ', '-': '⁻', '+': '⁺'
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

  /* 兜底清洗文本，确保零裸 TeX（_{ / ^{ / \frac 等）泄露至移动端正文 */
  function cleanPlainText(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    s = s
      .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit)\{([^{}]+)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\sum\b/g, '∑')
      .replace(/\\le\b|\\leq\b/g, '≤')
      .replace(/\\ge\b|\\geq\b/g, '≥')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\left|\\right/g, '');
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
    return s;
  }

  function isDarkCompanyHex(hex) {
    var h = String(hex || '').trim().toLowerCase();
    return h === '#2b303a' || h === '#1e222a' || h === '#1d1d1f' || h === '#111216' || h === '#000000';
  }

  function formatYearMonth(dateStr) {
    var s = String(dateStr || '').trim();
    var m = s.match(/^(\d{4}-\d{2})/);
    return m ? m[1] : s.slice(0, 7);
  }

  function isClosedModel(model) {
    if (!model) return true;
    return Boolean(model.isProprietary) || !(Number(model.totalB) > 0);
  }

  function formatKvClean(model) {
    if (!model) return '未公开';
    var raw = String(model.kv || '').trim();
    if (model.kvUnknown || !raw || /^(n\/a|未公开|unknown|-|—)$/i.test(raw)) {
      return '未公开';
    }
    return cleanPlainText(raw);
  }

  function shortAttnTag(model) {
    if (!model) return 'Transformer';
    var attn = String(model.attention || '');
    var mix = String(model.layerMix || '');
    var combo = attn + ' ' + mix;
    if (/MLA/i.test(combo)) return /DSA|Sparse/i.test(combo) ? 'MLA/DSA' : 'MLA';
    if (/DeltaNet|KDA|Delta\s*Attention/i.test(combo)) return 'DeltaNet';
    if (/Mamba/i.test(combo)) return 'Mamba-2';
    if (/mLSTM|Recurrent|No self-attention/i.test(combo + ' ' + String(model.decoder || ''))) return 'mLSTM';
    if (/Linear|RWKV|SSM|Lightning/i.test(combo)) return 'Hybrid';
    if (/SWA|sliding-window/i.test(combo)) return 'GQA+SWA';
    if (/GQA|Grouped/i.test(combo)) return 'GQA';
    if (/MQA|Multi-query|多查询/i.test(combo)) return 'MQA';
    if (/MHA/i.test(combo)) return 'MHA';
    if (isClosedModel(model)) return '未公开';
    return cleanPlainText(model.decoderZh || 'Transformer');
  }

  function formatParamSpec(model) {
    if (!model) return '—';
    if (isClosedModel(model)) return '闭源 API';
    var total = String(model.total || '').trim() || (model.totalB ? model.totalB + 'B' : '');
    var active = String(model.active || '').trim();
    if (active && active !== total && !/未公开|n\/a/i.test(active)) {
      return total ? total + '-A' + active : active;
    }
    return total || '—';
  }

  function formatTotalCell(model) {
    if (!model || isClosedModel(model)) return '未公开';
    return cleanPlainText(model.total || (model.totalB + 'B'));
  }

  function formatActiveCell(model) {
    if (!model || isClosedModel(model)) return '未公开';
    var active = String(model.active || '').trim();
    if (active && !/未公开|n\/a/i.test(active)) return cleanPlainText(active);
    return cleanPlainText(model.total || (model.activeB + 'B'));
  }

  function formatContextCell(model) {
    if (!model) return '—';
    var ctx = String(model.context || '').trim();
    if (ctx) return cleanPlainText(ctx);
    var tok = Number(model.contextTokens) || 0;
    if (tok >= 1000000) return Math.round(tok / 100000) / 10 + 'M';
    if (tok >= 1024) return Math.round(tok / 1024) + 'K';
    return tok > 0 ? String(tok) : '—';
  }

  function formatDecoderTag(model) {
    if (!model) return '模型';
    var zh = String(model.decoderZh || '').trim();
    if (zh) return cleanPlainText(zh);
    if (isClosedModel(model)) return '闭源旗舰';
    return model.isMoE ? '稀疏 MoE' : '稠密';
  }

  function formatRightSub(model) {
    if (!model) return '';
    if (isClosedModel(model)) {
      return formatContextCell(model) + ' 上下文';
    }
    var attn = shortAttnTag(model);
    var kv = formatKvClean(model);
    if (kv !== '未公开') {
      return attn + ' · ' + kv;
    }
    return attn + ' · ' + formatContextCell(model) + ' 窗';
  }

  function formatSubLine(model) {
    var parts = [];
    if (model.company) parts.push(cleanPlainText(model.company));
    var ym = formatYearMonth(model.date);
    if (ym) parts.push(ym);
    var dec = formatDecoderTag(model);
    if (dec) parts.push(dec);
    return parts.join(' · ');
  }

  /* 构造不歧义短名：单规格家族省略尾括号，多尺寸家族（如 Qwen3 / Gemma 4）保留精炼尺寸标记 */
  function buildShortNameMap(models) {
    var baseCounts = Object.create(null);
    for (var i = 0; i < models.length; i++) {
      var raw = String(models[i].name || models[i].key || '').trim();
      var base = raw.replace(/\s*\([^)]*\)\s*$/, '').trim() || raw;
      baseCounts[base] = (baseCounts[base] || 0) + 1;
    }

    var map = Object.create(null);
    for (var j = 0; j < models.length; j++) {
      var m = models[j];
      var full = cleanPlainText(m.name || m.key || '');
      var parenMatch = full.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
      if (parenMatch) {
        var b = parenMatch[1].trim();
        var inner = parenMatch[2].trim();
        if (baseCounts[b] > 1) {
          var compactSize = inner.split('-')[0].trim();
          map[m.key] = b + ' ' + (compactSize || inner);
        } else {
          map[m.key] = b;
        }
      } else {
        map[m.key] = full;
      }
    }
    return map;
  }

  function matchVendor(model, vendorId) {
    if (!vendorId || vendorId === 'all') return true;
    var co = String(model.company || '');
    var combo = co + ' ' + String(model.name || '') + ' ' + String(model.key || '');
    if (vendorId === 'deepseek') return /deepseek/i.test(combo);
    if (vendorId === 'qwen') return /alibaba|qwen|通义/i.test(combo);
    if (vendorId === 'openai') return /openai/i.test(co);
    if (vendorId === 'anthropic') return /anthropic/i.test(co);
    if (vendorId === 'google') return /google/i.test(co);
    if (vendorId === 'meta') return /meta/i.test(co);
    if (vendorId === 'zhipu') return /z\.ai|zhipu|智谱|\bglm/i.test(combo);
    return true;
  }

  function buildSearchHaystack(model) {
    var co = String(model.company || '').toLowerCase();
    var aliases = [];
    if (co.indexOf('alibaba') !== -1 || /qwen/i.test(model.name || '')) aliases.push('阿里 通义 千问 qwen');
    if (co.indexOf('z.ai') !== -1 || /glm/i.test(model.name || '')) aliases.push('智谱 zhipu glm');
    if (co.indexOf('deepseek') !== -1) aliases.push('深度求索 deepseek');
    if (co.indexOf('moonshot') !== -1 || /kimi/i.test(model.name || '')) aliases.push('月之暗面 kimi');
    if (co.indexOf('google') !== -1) aliases.push('谷歌 google gemini gemma');
    if (co.indexOf('anthropic') !== -1) aliases.push('claude anthropic');
    if (co.indexOf('openai') !== -1) aliases.push('openai gpt');
    if (co.indexOf('meta') !== -1) aliases.push('meta llama');
    if (isClosedModel(model)) aliases.push('闭源 api 未公开 proprietary');
    else aliases.push('开源 open weight');
    if (model.isMoE) aliases.push('moe 稀疏专家');

    return [
      model.name,
      model.key,
      model.company,
      model.date,
      model.attention,
      model.layerMix,
      model.decoder,
      model.decoderZh,
      model.total,
      model.active,
      model.context,
      model.kv,
      model.summary,
      aliases.join(' ')
    ].join(' ').toLowerCase();
  }

  function sortNewestFirst(models) {
    return models.slice().sort(function (a, b) {
      var da = String(a.date || '');
      var db = String(b.date || '');
      if (da !== db) return db.localeCompare(da);
      var pa = isClosedModel(a) ? 1 : 0;
      var pb = isClosedModel(b) ? 1 : 0;
      if (pa !== pb) return pa - pb;
      var tb = (Number(b.totalB) || 0) - (Number(a.totalB) || 0);
      if (tb !== 0) return tb;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
  }

  /* 电脑端深挖接力队列封装（优先走 window.SQX_DESK_QUEUE，带独立本地兜底） */
  function readFallbackDeskQueue() {
    try {
      var raw = root.localStorage && root.localStorage.getItem(DESK_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeFallbackDeskQueue(list) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(DESK_STORAGE_KEY, JSON.stringify(list));
      }
    } catch (_) {}
  }

  function getDeskItemId(model) {
    return 'model:' + String((model && model.key) || '');
  }

  function isModelInDeskQueue(model) {
    if (!model || !model.key) return false;
    var prefixedId = getDeskItemId(model);
    try {
      var dq = root.SQX_DESK_QUEUE;
      if (dq && typeof dq.has === 'function') {
        return Boolean(dq.has(prefixedId) || dq.has(model.key));
      }
    } catch (_) {}
    var list = readFallbackDeskQueue();
    for (var i = 0; i < list.length; i++) {
      if (list[i] && (list[i].id === prefixedId || list[i].id === model.key || list[i].modelKey === model.key)) {
        return true;
      }
    }
    return false;
  }

  function toggleModelInDeskQueue(model, shortName, onDeskQueueChange) {
    if (!model || !model.key) return false;
    var prefixedId = getDeskItemId(model);
    var payload = {
      id: prefixedId,
      kind: 'model',
      title: shortName || cleanPlainText(model.name || model.key),
      meta: [
        cleanPlainText(model.company || ''),
        formatParamSpec(model),
        isClosedModel(model) ? formatContextCell(model) + ' 窗' : shortAttnTag(model)
      ].filter(Boolean).join(' · '),
      modelKey: model.key
    };

    var nowSaved = false;
    var usedExternal = false;
    try {
      var dq = root.SQX_DESK_QUEUE;
      if (dq && typeof dq.toggle === 'function') {
        usedExternal = true;
        if (typeof dq.has === 'function' && !dq.has(prefixedId) && dq.has(model.key)) {
          payload.id = model.key;
        }
        dq.toggle(payload);
        nowSaved = typeof dq.has === 'function'
          ? Boolean(dq.has(prefixedId) || dq.has(model.key))
          : !isModelInDeskQueue(model);
      }
    } catch (_) {
      usedExternal = false;
    }

    if (!usedExternal) {
      var list = readFallbackDeskQueue();
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i] && (list[i].id === prefixedId || list[i].id === model.key || list[i].modelKey === model.key)) {
          idx = i;
          break;
        }
      }
      if (idx !== -1) {
        list.splice(idx, 1);
        nowSaved = false;
      } else {
        payload.addedAt = Date.now();
        list.unshift(payload);
        nowSaved = true;
      }
      writeFallbackDeskQueue(list);
    }

    if (typeof onDeskQueueChange === 'function') {
      try { onDeskQueueChange(); } catch (_) {}
    }
    return nowSaved;
  }

  /* 从 estimateVram 的 gpus 列表中精确提取 RTX 4090 / A100 80G / H200 141G 三卡适配数据 */
  function pickPocketGpus(est) {
    var list = (est && Array.isArray(est.gpus)) ? est.gpus : [];
    var targets = [
      { label: 'RTX 4090',  match: /4090/i, fallbackIdx: 0 },
      { label: 'A100 80G',  match: /A100/i, fallbackIdx: 1 },
      { label: 'H200 141G', match: /H200/i, fallbackIdx: 3 }
    ];
    var out = [];
    for (var i = 0; i < targets.length; i++) {
      var t = targets[i];
      var found = null;
      for (var j = 0; j < list.length; j++) {
        if (list[j] && t.match.test(String(list[j].name || ''))) {
          found = list[j];
          break;
        }
      }
      if (!found && list[t.fallbackIdx]) found = list[t.fallbackIdx];
      if (found) {
        out.push({
          label: t.label,
          minCards: Number(found.minCards) || 0,
          tokPerSec: Number(found.tokPerSec) || 0
        });
      }
    }
    return out;
  }

  function formatGiB(val) {
    var n = Number(val);
    if (!Number.isFinite(n) || n <= 0) return '—';
    return (n >= 1000 ? n.toFixed(0) : n.toFixed(1)) + ' GiB';
  }

  function mount(hostEl, options) {
    if (!hostEl) {
      return { destroy: function () {}, openModel: function () {} };
    }
    if (typeof hostEl._sqxPocketAtlasDestroy === 'function') {
      try { hostEl._sqxPocketAtlasDestroy(); } catch (_) {}
    }

    var opts = options || {};
    var onDeskQueueChange = typeof opts.onDeskQueueChange === 'function' ? opts.onDeskQueueChange : null;
    var dataApi = root.SQX_NATIVE_DATA;

    var rawModels = (dataApi && typeof dataApi.getModels === 'function')
      ? (dataApi.getModels() || [])
      : [];
    var allModels = sortNewestFirst(rawModels);
    var flagships = (dataApi && typeof dataApi.getFlagshipModels === 'function')
      ? (dataApi.getFlagshipModels() || []).slice(0, 6)
      : allModels.slice(0, 6);
    if (!flagships.length && allModels.length) flagships = allModels.slice(0, 6);

    var shortNameByKey = buildShortNameMap(allModels);
    var modelByKey = Object.create(null);
    var modelByLowerKey = Object.create(null);
    var searchByKey = Object.create(null);

    for (var i = 0; i < allModels.length; i++) {
      var item = allModels[i];
      if (!item || !item.key) continue;
      modelByKey[item.key] = item;
      modelByLowerKey[item.key.toLowerCase()] = item;
      searchByKey[item.key] = buildSearchHaystack(item);
    }

    function getShortName(model) {
      if (!model) return '';
      return shortNameByKey[model.key] || cleanPlainText(model.name || model.key);
    }

    function resolveModel(key) {
      var raw = String(key || '').trim();
      if (!raw) return flagships[0] || allModels[0] || null;
      if (modelByKey[raw]) return modelByKey[raw];
      var lower = raw.toLowerCase();
      if (modelByLowerKey[lower]) return modelByLowerKey[lower];
      var slug = lower.replace(/[^a-z0-9]+/g, '');
      for (var k = 0; k < allModels.length; k++) {
        var mk = allModels[k].key.toLowerCase().replace(/[^a-z0-9]+/g, '');
        if (mk === slug) return allModels[k];
      }
      for (var s = 0; s < allModels.length; s++) {
        var hay = (allModels[s].key + ' ' + allModels[s].name).toLowerCase();
        if (hay.indexOf(lower) !== -1) return allModels[s];
      }
      if (dataApi && typeof dataApi.getModelByKey === 'function') {
        try {
          var fallback = dataApi.getModelByKey(raw);
          if (fallback) return fallback;
        } catch (_) {}
      }
      return flagships[0] || allModels[0] || null;
    }

    var state = {
      query: '',
      vendor: 'all',
      expandedAll: false,
      sheetOpen: false,
      sheetModel: null,
      weightBits: 8,
      contextTokens: 32768,
      compareOpen: false,
      comparePeerKey: null
    };

    var destroyed = false;
    var closeTimer = null;
    var openRaf = null;
    var hostWasActive = hostEl.classList.contains('is-active');
    var paneObserver = null;

    var totalCount = allModels.length || 154;
    var vendorHtml = '';
    for (var v = 0; v < VENDORS.length; v++) {
      var vd = VENDORS[v];
      var isOn = vd.id === state.vendor;
      vendorHtml +=
        '<button type="button" class="sqx-m2-pk-vchip' + (isOn ? ' is-active' : '') + '" ' +
        'data-vendor="' + esc(vd.id) + '" aria-pressed="' + (isOn ? 'true' : 'false') + '">' +
        esc(vd.label) + '</button>';
    }

    hostEl.innerHTML =
      '<div class="sqx-m2-pk-root">' +
        '<header class="sqx-m2-pk-head">' +
          '<div class="sqx-m2-pk-search">' +
            '<svg class="sqx-m2-pk-search-icon" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<circle cx="8" cy="8" r="5.2"/>' +
              '<path d="m12 12 3.8 3.8"/>' +
            '</svg>' +
            '<input type="search" class="sqx-m2-pk-search-input" ' +
              'placeholder="搜索 ' + totalCount + ' 台模型，如 DeepSeek / MLA / Qwen3" ' +
              'aria-label="搜索模型规格" autocomplete="off" spellcheck="false" />' +
            '<button type="button" class="sqx-m2-pk-search-clear" data-pk-action="clear-search" aria-label="清空搜索" hidden>×</button>' +
          '</div>' +
          '<div class="sqx-m2-pk-vendors" role="group" aria-label="按厂商筛选">' + vendorHtml + '</div>' +
        '</header>' +
        '<div class="sqx-m2-pk-scroll" role="region" aria-label="模型规格列表"></div>' +
      '</div>';

    var rootEl = hostEl.querySelector('.sqx-m2-pk-root');
    var searchInputEl = rootEl.querySelector('.sqx-m2-pk-search-input');
    var searchClearEl = rootEl.querySelector('.sqx-m2-pk-search-clear');
    var vendorsEl = rootEl.querySelector('.sqx-m2-pk-vendors');
    var scrollEl = rootEl.querySelector('.sqx-m2-pk-scroll');

    /* 将底部抽屉挂载在全屏手机壳层，避免 Tab 切换 transform 裁切并覆盖底栏（独立测试时自动回退至 rootEl） */
    var portalHost = (hostEl.closest && hostEl.closest('.sqx-m-shell, .sqx-m2-shell, #mobile-root')) || rootEl;
    var overlayEl = document.createElement('div');
    overlayEl.className = 'sqx-m2-pk-overlay';
    overlayEl.setAttribute('hidden', '');
    overlayEl.setAttribute('aria-hidden', 'true');
    overlayEl.innerHTML =
      '<div class="sqx-m2-pk-backdrop" data-pk-action="close-sheet"></div>' +
      '<section class="sqx-m2-pk-sheet" role="dialog" aria-modal="true" aria-label="模型口袋档案卡">' +
        '<div class="sqx-m2-pk-sheet-top">' +
          '<span class="sqx-m2-pk-grabber" aria-hidden="true"></span>' +
          '<button type="button" class="sqx-m2-pk-close" data-pk-action="close-sheet" aria-label="关闭口袋档案卡">' +
            '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
              '<path d="M3 3l8 8M11 3l-8 8"/>' +
            '</svg>' +
          '</button>' +
        '</div>' +
        '<div class="sqx-m2-pk-sheet-body"></div>' +
        '<footer class="sqx-m2-pk-sheet-foot">' +
          '<button type="button" class="sqx-m2-pk-btn sqx-m2-pk-btn-cmp" data-pk-action="toggle-compare">快比另一台</button>' +
          '<button type="button" class="sqx-m2-pk-btn sqx-m2-pk-btn-desk" data-pk-action="toggle-desk">加入电脑端深挖</button>' +
        '</footer>' +
      '</section>';
    portalHost.appendChild(overlayEl);

    var sheetEl = overlayEl.querySelector('.sqx-m2-pk-sheet');
    var sheetTopEl = overlayEl.querySelector('.sqx-m2-pk-sheet-top');
    var sheetBodyEl = overlayEl.querySelector('.sqx-m2-pk-sheet-body');
    var cmpFooterBtn = overlayEl.querySelector('.sqx-m2-pk-btn-cmp');
    var deskFooterBtn = overlayEl.querySelector('.sqx-m2-pk-btn-desk');

    /* ==================== 列表渲染 ==================== */
    function renderRowHtml(m) {
      var hex = m.companyHex || '#424245';
      var closed = isClosedModel(m);
      var darkCoCls = isDarkCompanyHex(hex) ? ' is-dark-co' : '';
      return (
        '<button type="button" class="sqx-m2-pk-row" data-model-key="' + esc(m.key) + '">' +
          '<span class="sqx-m2-pk-row-l">' +
            '<span class="sqx-m2-pk-dot' + darkCoCls + '" style="background:' + esc(hex) + '" aria-hidden="true"></span>' +
            '<span class="sqx-m2-pk-row-text">' +
              '<span class="sqx-m2-pk-name">' + esc(getShortName(m)) + '</span>' +
              '<span class="sqx-m2-pk-sub">' + esc(formatSubLine(m)) + '</span>' +
            '</span>' +
          '</span>' +
          '<span class="sqx-m2-pk-row-r">' +
            '<span class="sqx-m2-pk-spec' + (closed ? ' is-closed' : '') + '">' + esc(formatParamSpec(m)) + '</span>' +
            '<span class="sqx-m2-pk-kv">' + esc(formatRightSub(m)) + '</span>' +
          '</span>' +
        '</button>'
      );
    }

    function getFilteredModels() {
      var q = state.query.trim().toLowerCase();
      var tokens = q ? q.split(/\s+/).filter(Boolean) : [];
      var vendor = state.vendor;
      var out = [];
      for (var i = 0; i < allModels.length; i++) {
        var m = allModels[i];
        if (!matchVendor(m, vendor)) continue;
        if (tokens.length) {
          var hay = searchByKey[m.key] || '';
          var ok = true;
          for (var t = 0; t < tokens.length; t++) {
            if (hay.indexOf(tokens[t]) === -1) {
              ok = false;
              break;
            }
          }
          if (!ok) continue;
        }
        out.push(m);
      }
      return out;
    }

    function renderList() {
      if (destroyed || !scrollEl) return;
      var q = state.query.trim();
      var isDefaultView = !q && state.vendor === 'all';

      if (searchClearEl) searchClearEl.hidden = q.length === 0;

      if (isDefaultView) {
        var flagHtml = '';
        for (var f = 0; f < flagships.length; f++) {
          flagHtml += renderRowHtml(flagships[f]);
        }

        var visibleLimit = state.expandedAll ? allModels.length : Math.min(INITIAL_ALL_LIMIT, allModels.length);
        var allHtml = '';
        for (var a = 0; a < visibleLimit; a++) {
          allHtml += renderRowHtml(allModels[a]);
        }
        var remaining = allModels.length - visibleLimit;

        scrollEl.innerHTML =
          '<div class="sqx-m2-pk-sec-head">' +
            '<span>常用旗舰</span>' +
            '<span class="sqx-m2-pk-sec-sub">' + flagships.length + ' 台代表架构</span>' +
          '</div>' +
          '<div class="sqx-m2-pk-list" role="list" aria-label="常用旗舰模型">' + flagHtml + '</div>' +
          '<div class="sqx-m2-pk-sec-head">' +
            '<span>全部模型 · ' + allModels.length + '</span>' +
            '<span class="sqx-m2-pk-sec-sub">按发布时间倒序</span>' +
          '</div>' +
          '<div class="sqx-m2-pk-list" role="list" aria-label="全部模型列表">' + allHtml + '</div>' +
          (remaining > 0
            ? '<div class="sqx-m2-pk-more-wrap">' +
                '<button type="button" class="sqx-m2-pk-more-btn" data-pk-action="expand-all">展开其余 ' + remaining + ' 台模型</button>' +
              '</div>'
            : '');
        return;
      }

      var matched = getFilteredModels();
      var activeVendorLabel = '';
      for (var vi = 0; vi < VENDORS.length; vi++) {
        if (VENDORS[vi].id === state.vendor) {
          activeVendorLabel = VENDORS[vi].label;
          break;
        }
      }

      if (!matched.length) {
        scrollEl.innerHTML =
          '<div class="sqx-m2-pk-empty">' +
            '<div class="sqx-m2-pk-empty-title">未找到匹配模型</div>' +
            '<div class="sqx-m2-pk-empty-sub">试试搜索 DeepSeek、Qwen3、MLA、MoE 或切换厂商筛选</div>' +
            '<button type="button" class="sqx-m2-pk-empty-btn" data-pk-action="reset-filters">重置筛选</button>' +
          '</div>';
        return;
      }

      var rowsHtml = '';
      for (var r = 0; r < matched.length; r++) {
        rowsHtml += renderRowHtml(matched[r]);
      }

      var headTitle = q
        ? ('匹配结果 · ' + matched.length)
        : (activeVendorLabel + ' · ' + matched.length);

      scrollEl.innerHTML =
        '<div class="sqx-m2-pk-sec-head">' +
          '<span>' + esc(headTitle) + '</span>' +
          '<button type="button" class="sqx-m2-pk-sec-reset" data-pk-action="reset-filters">查看全部</button>' +
        '</div>' +
        '<div class="sqx-m2-pk-list" role="list" aria-label="筛选结果">' + rowsHtml + '</div>';
    }

    /* ==================== 口袋档案卡：显卡速算与双模型快比 ==================== */
    function estimateSafe(modelKey, weightBits, contextTokens) {
      if (!dataApi || typeof dataApi.estimateVram !== 'function') return null;
      try {
        return dataApi.estimateVram(modelKey, {
          weightBits: weightBits,
          kvBits: 16,
          contextTokens: contextTokens,
          batchSize: 1
        });
      } catch (_) {
        return null;
      }
    }

    function getPeerModels(currentModel) {
      var curKey = currentModel && currentModel.key;
      var out = [];
      var seen = Object.create(null);
      if (curKey) seen[curKey] = true;

      for (var i = 0; i < PREFERRED_PEER_KEYS.length && out.length < 5; i++) {
        var pm = modelByKey[PREFERRED_PEER_KEYS[i]];
        if (pm && !seen[pm.key]) {
          out.push(pm);
          seen[pm.key] = true;
        }
      }
      for (var j = 0; j < flagships.length && out.length < 5; j++) {
        if (flagships[j] && !seen[flagships[j].key]) {
          out.push(flagships[j]);
          seen[flagships[j].key] = true;
        }
      }
      for (var k = 0; k < allModels.length && out.length < 5; k++) {
        if (allModels[k] && !isClosedModel(allModels[k]) && !seen[allModels[k].key]) {
          out.push(allModels[k]);
          seen[allModels[k].key] = true;
        }
      }
      return out;
    }

    function resolveActivePeer(currentModel) {
      var peers = getPeerModels(currentModel);
      if (!peers.length) return { peers: [], active: null };
      for (var i = 0; i < peers.length; i++) {
        if (peers[i].key === state.comparePeerKey) {
          return { peers: peers, active: peers[i] };
        }
      }
      state.comparePeerKey = peers[0].key;
      return { peers: peers, active: peers[0] };
    }

    function buildGpuSectionInner(model) {
      var closed = isClosedModel(model);
      var est = closed ? null : estimateSafe(model.key, state.weightBits, state.contextTokens);
      var undisclosed = closed || !est || est.undisclosed || !(est.totalGiB > 0);

      if (undisclosed) {
        return (
          '<div class="sqx-m2-pk-gpu-head">' +
            '<div class="sqx-m2-pk-gpu-title-wrap">' +
              '<span class="sqx-m2-pk-gpu-title">部署速算</span>' +
            '</div>' +
            '<span class="sqx-m2-pk-vram-total is-closed">API 托管</span>' +
          '</div>' +
          '<div class="sqx-m2-pk-closed-box">' +
            '<div>闭源参数未公开，支持通过 API 调用</div>' +
            '<div class="sqx-m2-pk-closed-sub">官方未披露完整权重与 KV 头配置，不作虚构显存估算。</div>' +
          '</div>'
        );
      }

      var precBtns = '';
      for (var p = 0; p < PRECISION_OPTIONS.length; p++) {
        var po = PRECISION_OPTIONS[p];
        var pOn = state.weightBits === po.bits;
        precBtns +=
          '<button type="button" class="sqx-m2-pk-seg-btn' + (pOn ? ' is-active' : '') + '" ' +
          'data-pk-bits="' + po.bits + '" aria-pressed="' + (pOn ? 'true' : 'false') + '">' +
          esc(po.label) + '</button>';
      }

      var ctxBtns = '';
      for (var c = 0; c < CONTEXT_OPTIONS.length; c++) {
        var co = CONTEXT_OPTIONS[c];
        var cOn = state.contextTokens === co.tokens;
        ctxBtns +=
          '<button type="button" class="sqx-m2-pk-seg-btn' + (cOn ? ' is-active' : '') + '" ' +
          'data-pk-ctx="' + co.tokens + '" aria-pressed="' + (cOn ? 'true' : 'false') + '">' +
          esc(co.label) + '</button>';
      }

      var gpus = pickPocketGpus(est);
      var gpuCardsHtml = '';
      for (var g = 0; g < gpus.length; g++) {
        var gpu = gpus[g];
        var singleCls = gpu.minCards === 1 ? ' is-single' : '';
        gpuCardsHtml +=
          '<div class="sqx-m2-pk-gpu-card">' +
            '<span class="sqx-m2-pk-gpu-name">' + esc(gpu.label) + '</span>' +
            '<span class="sqx-m2-pk-gpu-cards' + singleCls + '">× ' + gpu.minCards + ' 卡</span>' +
            '<span class="sqx-m2-pk-gpu-tps">~' + gpu.tokPerSec + ' tok/s</span>' +
          '</div>';
      }

      return (
        '<div class="sqx-m2-pk-gpu-head">' +
          '<div class="sqx-m2-pk-gpu-title-wrap">' +
            '<span class="sqx-m2-pk-gpu-title">部署速算</span>' +
            '<span class="sqx-m2-pk-gpu-sub">单并发</span>' +
          '</div>' +
          '<span class="sqx-m2-pk-vram-total">' + esc(formatGiB(est.totalGiB)) + '</span>' +
        '</div>' +
        '<div class="sqx-m2-pk-gpu-ctrls">' +
          '<div class="sqx-m2-pk-seg" role="group" aria-label="权重精度">' + precBtns + '</div>' +
          '<div class="sqx-m2-pk-seg" role="group" aria-label="推理上下文">' + ctxBtns + '</div>' +
        '</div>' +
        '<div class="sqx-m2-pk-gpu-grid">' + gpuCardsHtml + '</div>' +
        '<div class="sqx-m2-pk-vram-break">' +
          '权重 ' + esc(est.weightGiB.toFixed(1)) + ' · KV ' + esc(est.kvGiB.toFixed(1)) + ' · 激活 ' + esc(est.actGiB.toFixed(1)) + ' GiB' +
          (est.kvAssumed ? '（KV 按 128 KiB/tok 估）' : '') +
        '</div>'
      );
    }

    function formatFp8VramCell(model) {
      if (!model || isClosedModel(model)) return 'API 闭源';
      var est = estimateSafe(model.key, 8, 32768);
      if (!est || est.undisclosed || !(est.totalGiB > 0)) return '未公开';
      return formatGiB(est.totalGiB);
    }

    function buildCompareSectionInner(model) {
      var resolved = resolveActivePeer(model);
      var peers = resolved.peers;
      var peer = resolved.active;
      if (!peer) return '';

      var peersHtml = '';
      for (var i = 0; i < peers.length; i++) {
        var pm = peers[i];
        var isOn = pm.key === peer.key;
        var pHex = pm.companyHex || '#424245';
        var pDark = isDarkCompanyHex(pHex) ? ' is-dark-co' : '';
        peersHtml +=
          '<button type="button" class="sqx-m2-pk-peer' + (isOn ? ' is-active' : '') + '" ' +
          'data-pk-peer="' + esc(pm.key) + '" aria-pressed="' + (isOn ? 'true' : 'false') + '">' +
            '<span class="sqx-m2-pk-peer-dot' + pDark + '" style="background:' + esc(pHex) + '" aria-hidden="true"></span>' +
            '<span>' + esc(getShortName(pm)) + '</span>' +
          '</button>';
      }

      var rows = [
        { label: '总参数',    a: formatTotalCell(model),   b: formatTotalCell(peer) },
        { label: '激活参数',  a: formatActiveCell(model),  b: formatActiveCell(peer) },
        { label: '注意力机制', a: shortAttnTag(model),     b: shortAttnTag(peer) },
        { label: '上下文',    a: formatContextCell(model), b: formatContextCell(peer) },
        { label: '单 tok KV', a: formatKvClean(model),     b: formatKvClean(peer) },
        { label: 'FP8 显存',  a: formatFp8VramCell(model), b: formatFp8VramCell(peer) }
      ];

      var curHex = model.companyHex || '#424245';
      var curDark = isDarkCompanyHex(curHex) ? ' is-dark-co' : '';
      var peerHex = peer.companyHex || '#424245';
      var peerDark = isDarkCompanyHex(peerHex) ? ' is-dark-co' : '';

      var tableHtml =
        '<div class="sqx-m2-pk-cmp-row is-head">' +
          '<span class="sqx-m2-pk-cmp-k">指标</span>' +
          '<span class="sqx-m2-pk-cmp-col">' +
            '<span class="sqx-m2-pk-peer-dot' + curDark + '" style="background:' + esc(curHex) + '" aria-hidden="true"></span>' +
            '<span class="sqx-m2-pk-cmp-col-name">' + esc(getShortName(model)) + '</span>' +
          '</span>' +
          '<span class="sqx-m2-pk-cmp-col">' +
            '<span class="sqx-m2-pk-peer-dot' + peerDark + '" style="background:' + esc(peerHex) + '" aria-hidden="true"></span>' +
            '<span class="sqx-m2-pk-cmp-col-name">' + esc(getShortName(peer)) + '</span>' +
          '</span>' +
        '</div>';

      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        var aMuted = /未公开|API 闭源/.test(row.a) ? ' is-muted' : '';
        var bMuted = /未公开|API 闭源/.test(row.b) ? ' is-muted' : '';
        tableHtml +=
          '<div class="sqx-m2-pk-cmp-row">' +
            '<span class="sqx-m2-pk-cmp-k">' + esc(row.label) + '</span>' +
            '<span class="sqx-m2-pk-cmp-val' + aMuted + '">' + esc(row.a) + '</span>' +
            '<span class="sqx-m2-pk-cmp-val' + bMuted + '">' + esc(row.b) + '</span>' +
          '</div>';
      }

      return (
        '<div class="sqx-m2-pk-cmp-head">' +
          '<span class="sqx-m2-pk-cmp-title">双模型快比</span>' +
          '<button type="button" class="sqx-m2-pk-cmp-close" data-pk-action="toggle-compare">收起</button>' +
        '</div>' +
        '<div class="sqx-m2-pk-peers" role="group" aria-label="选择对比模型">' + peersHtml + '</div>' +
        '<div class="sqx-m2-pk-cmp-table" role="table" aria-label="双模型参数快比表">' + tableHtml + '</div>'
      );
    }

    function syncSheetFooter() {
      var model = state.sheetModel;
      if (cmpFooterBtn) {
        cmpFooterBtn.classList.toggle('is-active', Boolean(state.compareOpen));
        cmpFooterBtn.textContent = state.compareOpen ? '收起快比' : '快比另一台';
        cmpFooterBtn.setAttribute('aria-expanded', state.compareOpen ? 'true' : 'false');
      }
      if (deskFooterBtn && model) {
        var saved = isModelInDeskQueue(model);
        deskFooterBtn.classList.toggle('is-saved', saved);
        deskFooterBtn.textContent = saved ? '✓ 已加入电脑端' : '加入电脑端深挖';
        deskFooterBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      }
    }

    function renderSheetBody() {
      var model = state.sheetModel;
      if (!model || !sheetBodyEl) return;

      var hex = model.companyHex || '#424245';
      var darkCoCls = isDarkCompanyHex(hex) ? ' is-dark-co' : '';
      var closed = isClosedModel(model);
      var ym = formatYearMonth(model.date);
      var companyDate = cleanPlainText(model.company || '') + (ym ? ' · ' + ym : '');
      var summary = cleanPlainText(model.summary || model.detail || '');
      if (!summary) {
        summary = closed
          ? '闭源前沿模型，官方未公开完整权重与内部头数配置。'
          : (formatDecoderTag(model) + '架构，采用 ' + shortAttnTag(model) + ' 序列混合方案。');
      }

      var totalVal = formatTotalCell(model);
      var activeVal = formatActiveCell(model);
      var activeHint = !closed ? (model.isMoE ? '稀疏激活' : '全参激活') : '';
      var ctxVal = formatContextCell(model);
      var kvVal = formatKvClean(model);
      var attnHint = shortAttnTag(model);

      sheetBodyEl.innerHTML =
        '<div class="sqx-m2-pk-meta-line">' +
          '<span class="sqx-m2-pk-meta-dot' + darkCoCls + '" style="background:' + esc(hex) + '" aria-hidden="true"></span>' +
          '<span>' + esc(companyDate) + '</span>' +
          '<span class="sqx-m2-pk-dec-tag">' + esc(formatDecoderTag(model)) + '</span>' +
        '</div>' +
        '<h2 class="sqx-m2-pk-sheet-title">' + esc(cleanPlainText(model.name || getShortName(model))) + '</h2>' +
        '<p class="sqx-m2-pk-sheet-summary">' + esc(summary) + '</p>' +
        '<div class="sqx-m2-pk-metrics">' +
          '<div class="sqx-m2-pk-metric">' +
            '<div class="sqx-m2-pk-metric-k"><span>总参数</span></div>' +
            '<div class="sqx-m2-pk-metric-v' + (totalVal === '未公开' ? ' is-muted' : '') + '">' + esc(totalVal) + '</div>' +
          '</div>' +
          '<div class="sqx-m2-pk-metric">' +
            '<div class="sqx-m2-pk-metric-k"><span>单 Token 激活</span>' + (activeHint ? '<span class="sqx-m2-pk-metric-hint">' + esc(activeHint) + '</span>' : '') + '</div>' +
            '<div class="sqx-m2-pk-metric-v' + (activeVal === '未公开' ? ' is-muted' : '') + '">' + esc(activeVal) + '</div>' +
          '</div>' +
          '<div class="sqx-m2-pk-metric">' +
            '<div class="sqx-m2-pk-metric-k"><span>上下文窗口</span></div>' +
            '<div class="sqx-m2-pk-metric-v">' + esc(ctxVal) + '</div>' +
          '</div>' +
          '<div class="sqx-m2-pk-metric">' +
            '<div class="sqx-m2-pk-metric-k"><span>单 tok KV</span>' + (attnHint && attnHint !== '未公开' ? '<span class="sqx-m2-pk-metric-hint">' + esc(attnHint) + '</span>' : '') + '</div>' +
            '<div class="sqx-m2-pk-metric-v' + (kvVal === '未公开' ? ' is-muted' : '') + '">' + esc(kvVal) + '</div>' +
          '</div>' +
        '</div>' +
        '<section class="sqx-m2-pk-gpu-sec" data-pk-gpu-sec>' + buildGpuSectionInner(model) + '</section>' +
        '<section class="sqx-m2-pk-cmp-sec" data-pk-cmp-sec' + (state.compareOpen ? '' : ' hidden') + '>' +
          (state.compareOpen ? buildCompareSectionInner(model) : '') +
        '</section>';

      syncSheetFooter();
    }

    function updateGpuSectionInPlace() {
      var sec = sheetBodyEl && sheetBodyEl.querySelector('[data-pk-gpu-sec]');
      if (!sec || !state.sheetModel) return;
      sec.innerHTML = buildGpuSectionInner(state.sheetModel);
    }

    function updateCompareSectionInPlace(scrollIntoView) {
      var sec = sheetBodyEl && sheetBodyEl.querySelector('[data-pk-cmp-sec]');
      if (!sec || !state.sheetModel) return;
      if (state.compareOpen) {
        sec.removeAttribute('hidden');
        sec.innerHTML = buildCompareSectionInner(state.sheetModel);
        if (scrollIntoView) {
          requestAnimationFrame(function () {
            if (!destroyed && sec && sheetBodyEl) {
              try {
                sec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              } catch (_) {
                sheetBodyEl.scrollTop = sheetBodyEl.scrollHeight;
              }
            }
          });
        }
      } else {
        sec.setAttribute('hidden', '');
        sec.innerHTML = '';
      }
      syncSheetFooter();
    }

    function openModel(modelKey) {
      if (destroyed) return;
      var model = resolveModel(modelKey);
      if (!model) return;

      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      if (openRaf) {
        cancelAnimationFrame(openRaf);
        openRaf = null;
      }

      var changedModel = !state.sheetModel || state.sheetModel.key !== model.key;
      state.sheetModel = model;
      if (changedModel) {
        state.compareOpen = false;
        state.comparePeerKey = null;
      }
      state.sheetOpen = true;

      renderSheetBody();
      if (sheetBodyEl) sheetBodyEl.scrollTop = 0;
      if (sheetEl) {
        sheetEl.classList.remove('is-dragging');
        sheetEl.style.transform = '';
      }

      overlayEl.removeAttribute('hidden');
      overlayEl.setAttribute('aria-hidden', 'false');

      openRaf = requestAnimationFrame(function () {
        openRaf = null;
        if (destroyed || !state.sheetOpen) return;
        // 强制一次回流以保障刚挂载即调用 openModel 时也能触发原生弹簧上滑
        void overlayEl.offsetHeight;
        overlayEl.classList.add('is-open');
      });

      safeHaptic('pluck');
    }

    function closeSheet(silent) {
      if (!state.sheetOpen && overlayEl.hasAttribute('hidden')) return;
      state.sheetOpen = false;
      if (openRaf) {
        cancelAnimationFrame(openRaf);
        openRaf = null;
      }
      if (sheetEl) {
        sheetEl.classList.remove('is-dragging');
        sheetEl.style.transform = '';
      }
      overlayEl.classList.remove('is-open');
      overlayEl.setAttribute('aria-hidden', 'true');
      if (!silent) safeHaptic('tick');

      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(function () {
        closeTimer = null;
        if (!destroyed && !state.sheetOpen) {
          overlayEl.setAttribute('hidden', '');
        }
      }, 360);
    }

    /* ==================== 事件绑定 ==================== */
    function onSearchInput() {
      state.query = searchInputEl.value || '';
      renderList();
      if (scrollEl) scrollEl.scrollTop = 0;
    }

    function onClearSearch() {
      state.query = '';
      searchInputEl.value = '';
      safeHaptic('tick');
      renderList();
      searchInputEl.focus();
    }

    function onVendorsClick(e) {
      var btn = e.target && e.target.closest ? e.target.closest('.sqx-m2-pk-vchip') : null;
      if (!btn) return;
      var nextVendor = btn.getAttribute('data-vendor') || 'all';
      if (nextVendor === state.vendor) return;
      state.vendor = nextVendor;
      safeHaptic('tick');

      var chips = vendorsEl.querySelectorAll('.sqx-m2-pk-vchip');
      for (var c = 0; c < chips.length; c++) {
        var on = chips[c].getAttribute('data-vendor') === nextVendor;
        chips[c].classList.toggle('is-active', on);
        chips[c].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      renderList();
      if (scrollEl) scrollEl.scrollTop = 0;
    }

    function onScrollListClick(e) {
      var actionBtn = e.target && e.target.closest ? e.target.closest('[data-pk-action]') : null;
      if (actionBtn) {
        var act = actionBtn.getAttribute('data-pk-action');
        if (act === 'expand-all') {
          state.expandedAll = true;
          safeHaptic('tick');
          renderList();
          return;
        }
        if (act === 'reset-filters') {
          state.query = '';
          state.vendor = 'all';
          searchInputEl.value = '';
          var chips = vendorsEl.querySelectorAll('.sqx-m2-pk-vchip');
          for (var c = 0; c < chips.length; c++) {
            var on = chips[c].getAttribute('data-vendor') === 'all';
            chips[c].classList.toggle('is-active', on);
            chips[c].setAttribute('aria-pressed', on ? 'true' : 'false');
          }
          safeHaptic('tick');
          renderList();
          if (scrollEl) scrollEl.scrollTop = 0;
          return;
        }
      }

      var row = e.target && e.target.closest ? e.target.closest('.sqx-m2-pk-row') : null;
      if (!row) return;
      var key = row.getAttribute('data-model-key');
      if (key) openModel(key);
    }

    function onOverlayClick(e) {
      var target = e.target;
      if (!target || !target.closest) return;

      var bitsBtn = target.closest('[data-pk-bits]');
      if (bitsBtn) {
        var nextBits = Number(bitsBtn.getAttribute('data-pk-bits'));
        if (nextBits && nextBits !== state.weightBits) {
          state.weightBits = nextBits;
          safeHaptic('tick');
          updateGpuSectionInPlace();
        }
        return;
      }

      var ctxBtn = target.closest('[data-pk-ctx]');
      if (ctxBtn) {
        var nextCtx = Number(ctxBtn.getAttribute('data-pk-ctx'));
        if (nextCtx && nextCtx !== state.contextTokens) {
          state.contextTokens = nextCtx;
          safeHaptic('tick');
          updateGpuSectionInPlace();
        }
        return;
      }

      var peerBtn = target.closest('[data-pk-peer]');
      if (peerBtn) {
        var nextPeer = peerBtn.getAttribute('data-pk-peer');
        if (nextPeer && nextPeer !== state.comparePeerKey) {
          state.comparePeerKey = nextPeer;
          safeHaptic('tick');
          updateCompareSectionInPlace(false);
        }
        return;
      }

      var actionBtn = target.closest('[data-pk-action]');
      if (!actionBtn) return;
      var act = actionBtn.getAttribute('data-pk-action');

      if (act === 'close-sheet') {
        closeSheet(false);
        return;
      }
      if (act === 'toggle-compare') {
        state.compareOpen = !state.compareOpen;
        safeHaptic('tick');
        updateCompareSectionInPlace(state.compareOpen);
        return;
      }
      if (act === 'toggle-desk' && state.sheetModel) {
        var nowSaved = toggleModelInDeskQueue(state.sheetModel, getShortName(state.sheetModel), onDeskQueueChange);
        safeHaptic(nowSaved ? 'commitOk' : 'tick');
        syncSheetFooter();
      }
    }

    /* 抽屉顶部把柄下滑关闭手势 */
    var dragActive = false;
    var dragPointerId = null;
    var dragStartY = 0;
    var dragStartTime = 0;
    var dragOffsetY = 0;

    function onHandleDown(e) {
      if (!state.sheetOpen) return;
      if (e.target && e.target.closest && e.target.closest('.sqx-m2-pk-close')) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dragActive = true;
      dragPointerId = e.pointerId;
      dragStartY = e.clientY;
      dragStartTime = Date.now();
      dragOffsetY = 0;
      sheetEl.classList.add('is-dragging');
      try { sheetTopEl.setPointerCapture(e.pointerId); } catch (_) {}
    }

    function onHandleMove(e) {
      if (!dragActive || e.pointerId !== dragPointerId) return;
      var dy = e.clientY - dragStartY;
      dragOffsetY = dy > 0 ? dy : dy * 0.16;
      sheetEl.style.transform = 'translate3d(0,' + dragOffsetY.toFixed(1) + 'px,0)';
    }

    function onHandleUp(e) {
      if (!dragActive || e.pointerId !== dragPointerId) return;
      dragActive = false;
      try { sheetTopEl.releasePointerCapture(e.pointerId); } catch (_) {}
      dragPointerId = null;
      sheetEl.classList.remove('is-dragging');

      var elapsed = Math.max(16, Date.now() - dragStartTime);
      var velocity = dragOffsetY / elapsed;
      if (dragOffsetY > 82 || velocity > 0.55) {
        closeSheet(false);
      } else {
        sheetEl.style.transform = '';
      }
    }

    function onKeyDown(e) {
      if (e.key === 'Escape' && state.sheetOpen) {
        e.preventDefault();
        e.stopPropagation();
        closeSheet(false);
      }
    }

    function onExternalDeskSync() {
      if (!destroyed && state.sheetOpen && state.sheetModel) {
        syncSheetFooter();
      }
    }

    /* 若宿主 Tab 从激活切走（例如通过全局 Spotlight 跳转至其他 Tab），自动安静收起抽屉 */
    if (typeof MutationObserver === 'function' && portalHost !== rootEl) {
      paneObserver = new MutationObserver(function () {
        if (destroyed) return;
        var nowActive = hostEl.classList.contains('is-active');
        if (hostWasActive && !nowActive && state.sheetOpen) {
          closeSheet(true);
        }
        hostWasActive = nowActive;
      });
      paneObserver.observe(hostEl, { attributes: true, attributeFilter: ['class'] });
    }

    searchInputEl.addEventListener('input', onSearchInput);
    searchClearEl.addEventListener('click', onClearSearch);
    vendorsEl.addEventListener('click', onVendorsClick);
    scrollEl.addEventListener('click', onScrollListClick);
    overlayEl.addEventListener('click', onOverlayClick);
    sheetTopEl.addEventListener('pointerdown', onHandleDown);
    sheetTopEl.addEventListener('pointermove', onHandleMove);
    sheetTopEl.addEventListener('pointerup', onHandleUp);
    sheetTopEl.addEventListener('pointercancel', onHandleUp);
    root.addEventListener('keydown', onKeyDown, true);
    root.addEventListener('sqx-desk-queue-change', onExternalDeskSync);
    root.addEventListener('storage', onExternalDeskSync);

    renderList();

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (closeTimer) clearTimeout(closeTimer);
      if (openRaf) cancelAnimationFrame(openRaf);
      if (paneObserver) {
        try { paneObserver.disconnect(); } catch (_) {}
        paneObserver = null;
      }
      searchInputEl.removeEventListener('input', onSearchInput);
      searchClearEl.removeEventListener('click', onClearSearch);
      vendorsEl.removeEventListener('click', onVendorsClick);
      scrollEl.removeEventListener('click', onScrollListClick);
      overlayEl.removeEventListener('click', onOverlayClick);
      sheetTopEl.removeEventListener('pointerdown', onHandleDown);
      sheetTopEl.removeEventListener('pointermove', onHandleMove);
      sheetTopEl.removeEventListener('pointerup', onHandleUp);
      sheetTopEl.removeEventListener('pointercancel', onHandleUp);
      root.removeEventListener('keydown', onKeyDown, true);
      root.removeEventListener('sqx-desk-queue-change', onExternalDeskSync);
      root.removeEventListener('storage', onExternalDeskSync);
      if (overlayEl.parentNode) overlayEl.parentNode.removeChild(overlayEl);
      hostEl.innerHTML = '';
      hostEl._sqxPocketAtlasDestroy = null;
    }

    hostEl._sqxPocketAtlasDestroy = destroy;

    return {
      destroy: destroy,
      openModel: openModel
    };
  }

  root.SQX_MOBILE_ATLAS = {
    mount: mount
  };
})(window);
