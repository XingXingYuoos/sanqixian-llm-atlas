/* ============================================================================
 * 三七弦 · 桌面端原生工作台主控模块 (desktop-app.js)
 * 暴露接口：window.SQX_DESKTOP_APP = { mount(containerEl), setMode, selectModel }
 * 架构：56px 左侧活动轨 + 40px 极简桌面工具条 + 真拖拽双栏分割线 + 5 大原生工作台
 * ============================================================================ */
(function (root) {
  'use strict';

  const CONTEXT_STEPS = [4096, 16384, 32768, 65536, 131072, 262144, 1048576];
  const CONTEXT_LABELS = ['4K', '16K', '32K', '64K', '128K', '256K', '1M'];
  const BATCH_STEPS = [1, 2, 4, 8, 16, 32, 64];
  const BATCH_LABELS = ['B=1', 'B=2', 'B=4', 'B=8', 'B=16', 'B=32', 'B=64'];
  const DEFAULT_SPLIT_PCT = 56;
  const MIN_SPLIT_PCT = 36;
  const MAX_SPLIT_PCT = 68;

  const MODES = [
    { id: 'workbench', label: '联动解剖工作台', railLabel: '解剖', shortcut: '1' },
    { id: 'vram', label: '显存与带宽演算台', railLabel: '显存', shortcut: '2' },
    { id: 'arena', label: '算子手撕精炼台', railLabel: '算子', shortcut: '3' },
    { id: 'flashcards', label: '面经与两难快刷', railLabel: '面经', shortcut: '4' },
    { id: 'benchmarks', label: '前沿指标雷达', railLabel: '雷达', shortcut: '5' },
  ];

  const ICONS = {
    workbench:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1.2"/><rect x="3" y="10" width="18" height="4" rx="1.2"/><rect x="3" y="16" width="18" height="4" rx="1.2"/></svg>',
    vram:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/></svg>',
    arena:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/><line x1="14" y1="4" x2="10" y2="20"/></svg>',
    flashcards:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="15" height="13" rx="2"/><path d="M7 6V4.5A1.5 1.5 0 0 1 8.5 3h11A1.5 1.5 0 0 1 21 4.5v10a1.5 1.5 0 0 1-1.5 1.5H18"/></svg>',
    benchmarks:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><rect x="5" y="11" width="3" height="9" rx="0.8"/><rect x="10.5" y="6" width="3" height="14" rx="0.8"/><rect x="16" y="3" width="3" height="17" rx="0.8"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    soundOn:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.5a9.5 9.5 0 0 1 0 13"/></svg>',
    soundOff:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>',
    sun:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    splitReset:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    panelRight:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="15" y1="4" x2="15" y2="20"/></svg>',
    /* 官方三七弦几何徽记回退 SVG：圆场内 3 粗弦 + 7 细弦，不含文字 */
    brandSvg:
      '<svg class="sqx-dt-brand-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">' +
      '<circle cx="16" cy="16" r="14.5" fill="#111216" stroke="rgba(212,136,26,0.55)" stroke-width="1.2"/>' +
      '<line x1="7.5" y1="5.5" x2="7.5" y2="26.5" stroke="#F5F5F7" stroke-width="1.65" stroke-linecap="round"/>' +
      '<line x1="10.2" y1="4.2" x2="10.2" y2="27.8" stroke="#F5F5F7" stroke-width="1.65" stroke-linecap="round"/>' +
      '<line x1="12.9" y1="3.6" x2="12.9" y2="28.4" stroke="#F5F5F7" stroke-width="1.65" stroke-linecap="round"/>' +
      '<line x1="16.2" y1="3.5" x2="16.2" y2="28.5" stroke="#D4881A" stroke-width="0.72" stroke-opacity="0.92"/>' +
      '<line x1="18.0" y1="3.7" x2="18.0" y2="28.3" stroke="#E5E7EB" stroke-width="0.65" stroke-opacity="0.82"/>' +
      '<line x1="19.8" y1="4.1" x2="19.8" y2="27.9" stroke="#E5E7EB" stroke-width="0.65" stroke-opacity="0.78"/>' +
      '<line x1="21.6" y1="4.8" x2="21.6" y2="27.2" stroke="#E5E7EB" stroke-width="0.65" stroke-opacity="0.72"/>' +
      '<line x1="23.3" y1="5.8" x2="23.3" y2="26.2" stroke="#E5E7EB" stroke-width="0.65" stroke-opacity="0.68"/>' +
      '<line x1="24.9" y1="7.2" x2="24.9" y2="24.8" stroke="#E5E7EB" stroke-width="0.65" stroke-opacity="0.62"/>' +
      '<line x1="26.4" y1="9.2" x2="26.4" y2="22.8" stroke="#E5E7EB" stroke-width="0.65" stroke-opacity="0.56"/>' +
      '</svg>',
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* 括号平衡归一：将 ^(expr) 转为 ^{expr}，兼容嵌套括号如 e^(j(m−n)θᵢ) 与 hₜ^(k) */
  function normalizeMathInput(raw) {
    const s = String(raw == null ? '' : raw);
    if (s.indexOf('^(') === -1) return s;
    let out = '';
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '^' && s[i + 1] === '(') {
        let depth = 0;
        let j = i + 1;
        for (; j < s.length; j++) {
          if (s[j] === '(') depth++;
          else if (s[j] === ')') {
            depth--;
            if (depth === 0) break;
          }
        }
        if (depth === 0 && j < s.length) {
          out += '^{' + s.slice(i + 2, j) + '}';
          i = j;
          continue;
        }
      }
      out += s[i];
    }
    return out;
  }

  function stripStrayBraces(html) {
    let out = html;
    if (/[_^]\{|\\frac\{/.test(out)) {
      out = out
        .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
        .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
        .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    }
    if (out.indexOf('^') !== -1) {
      out = out.replace(/(<[^>]+>)|\^([A-Za-z0-9α-ωΑ-Ω⊤*]+)/g, (m, tag, sup) =>
        tag ? tag : `<sup class="sqx-msup">${sup}</sup>`
      );
    }
    return out;
  }

  function renderMathInline(raw) {
    const text = normalizeMathInput(String(raw == null ? '' : raw).trim());
    if (!text) return '';
    let html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        html = root.SQX_MATH.renderInline(text);
      } catch (_err) {
        html = esc(text);
      }
    } else {
      html = esc(text);
    }
    return stripStrayBraces(html);
  }

  function renderMathBlock(raw) {
    const text = normalizeMathInput(String(raw == null ? '' : raw).trim());
    if (!text) return '';
    let html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderBlock === 'function') {
      try {
        html = root.SQX_MATH.renderBlock(text);
      } catch (_err) {
        html = renderMathInline(text);
      }
    } else {
      html = renderMathInline(text);
    }
    return stripStrayBraces(html);
  }

  function haptic(name) {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS[name] === 'function') {
        root.SQX_HAPTICS[name]();
      }
    } catch (_err) {
      /* ignore */
    }
  }

  /* 单趟词法器：零标签破坏的实时 Python / PyTorch 语法高亮 */
  const PY_TOKEN_RE =
    /("""[\s\S]*?"""|'''[\s\S]*?''')|(#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(def|class)(\s+)([A-Za-z_]\w*)|\b((?:torch|F|nn|math|np)\.[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)|\b(import|from|as|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|raise|try|except|with|lambda|yield|pass|break|continue|assert|del|global|nonlocal|async|await)\b|\b(tuple|list|dict|set|int|float|bool|str|range|len|zip|enumerate|min|max|sum|abs|isinstance|NotImplementedError|ValueError|RuntimeError)\b|\b(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g;

  function highlightPython(code) {
    const src = String(code == null ? '' : code);
    let out = '';
    let last = 0;
    PY_TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = PY_TOKEN_RE.exec(src)) !== null) {
      if (m.index > last) {
        out += esc(src.slice(last, m.index));
      }
      if (m[1]) {
        out += `<span class="sqx-py-str">${esc(m[1])}</span>`;
      } else if (m[2]) {
        out += `<span class="sqx-py-cmt">${esc(m[2])}</span>`;
      } else if (m[3]) {
        out += `<span class="sqx-py-str">${esc(m[3])}</span>`;
      } else if (m[4]) {
        out += `<span class="sqx-py-kw">${esc(m[4])}</span>${esc(m[5])}<span class="sqx-py-fn">${esc(m[6])}</span>`;
      } else if (m[7]) {
        out += `<span class="sqx-py-torch">${esc(m[7])}</span>`;
      } else if (m[8]) {
        out += `<span class="sqx-py-kw">${esc(m[8])}</span>`;
      } else if (m[9]) {
        out += `<span class="sqx-py-type">${esc(m[9])}</span>`;
      } else if (m[10]) {
        out += `<span class="sqx-py-num">${esc(m[10])}</span>`;
      } else {
        out += esc(m[0]);
      }
      last = PY_TOKEN_RE.lastIndex;
    }
    if (last < src.length) {
      out += esc(src.slice(last));
    }
    return out + '\n';
  }

  function stripPythonCommentsAndDocstrings(code) {
    return String(code || '')
      .replace(/"""[\s\S]*?"""|'''[\s\S]*?'''/g, '')
      .replace(/#[^\n]*/g, '');
  }

  /* 纯离线静态算子契约自检：签名/必选参数/未实现占位/黑盒禁用项/张量返回契约 */
  function runOfflineContractCheck(op, code) {
    const raw = String(code || '');
    const stripped = stripPythonCommentsAndDocstrings(raw);
    const starter = String((op && op.starterCode) || '');
    const checks = [];

    /* 1. 函数名与必选参数签名 */
    const starterSig = starter.match(/def\s+([A-Za-z_]\w*)\s*\(([\s\S]*?)\)\s*(?:->|:)/);
    if (starterSig) {
      const expectedFn = starterSig[1];
      const expectedParams = starterSig[2]
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => {
          const required = p.indexOf('=') === -1;
          const name = p.split(':')[0].split('=')[0].replace(/^\*+/, '').trim();
          return { name, required };
        })
        .filter((p) => p.name);

      const userSigRe = new RegExp(`def\\s+${expectedFn}\\s*\\(([\\s\\S]*?)\\)\\s*(?:->|:)`);
      const userSig = stripped.match(userSigRe);
      if (!userSig) {
        checks.push({ ok: false, label: `缺少函数定义 def ${expectedFn}(...)` });
      } else {
        const userParams = userSig[1]
          .split(',')
          .map((p) => p.split(':')[0].split('=')[0].replace(/^\*+/, '').trim())
          .filter(Boolean);
        const missingReq = expectedParams
          .filter((p) => p.required && userParams.indexOf(p.name) === -1)
          .map((p) => p.name);
        if (missingReq.length) {
          checks.push({ ok: false, label: `签名缺少必选参数：${missingReq.join(', ')}` });
        } else {
          checks.push({ ok: true, label: `函数签名 ${expectedFn}(${expectedParams.map((p) => p.name).join(', ')})` });
        }
      }
    } else {
      const hasDef = /\bdef\s+[A-Za-z_]\w*\s*\(/.test(stripped);
      checks.push({ ok: hasDef, label: hasDef ? '函数定义完整' : '缺少 def 函数定义' });
    }

    /* 2. 实现完整性（无 NotImplementedError / 纯 pass，且含 return） */
    const hasNotImpl = /\braise\s+NotImplementedError\b/.test(stripped);
    const hasReturn = /\breturn\b/.test(stripped);
    const onlyPass = /^\s*pass\s*$/m.test(stripped) && !hasReturn;
    if (hasNotImpl) {
      checks.push({ ok: false, label: '仍残留 raise NotImplementedError 占位' });
    } else if (onlyPass || !hasReturn) {
      checks.push({ ok: false, label: '函数体尚未编写 return 返回语句' });
    } else {
      checks.push({ ok: true, label: '已移除占位且具备有效 return' });
    }

    /* 3. 禁止黑盒调用约束 */
    const forbidList = [];
    if (op && Array.isArray(op.forbidCalls)) {
      for (let i = 0; i < op.forbidCalls.length; i++) forbidList.push(op.forbidCalls[i]);
    }
    const descMatch = String((op && op.problemDesc) || '').match(/禁止(?:直接)?调用\s*([A-Za-z0-9_.]+)/g);
    if (descMatch) {
      for (let i = 0; i < descMatch.length; i++) {
        const token = descMatch[i].replace(/禁止(?:直接)?调用\s*/, '').trim();
        const shortName = token.split('.').pop();
        if (shortName && forbidList.indexOf(shortName) === -1) forbidList.push(shortName);
      }
    }
    if (op && op.slug === 'sdpa-causal' && forbidList.indexOf('scaled_dot_product_attention') === -1) {
      forbidList.push('scaled_dot_product_attention');
    }
    const bodyForCallScan = stripped.replace(/\bdef\s+[A-Za-z_]\w*\s*\(/g, 'def __fn__(');
    const violated = forbidList.filter((fn) =>
      new RegExp(`\\b${fn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\(`).test(bodyForCallScan)
    );
    if (violated.length) {
      checks.push({ ok: false, label: `违规调用黑盒算子：${violated.join(', ')}` });
    } else {
      checks.push({ ok: true, label: '无黑盒捷径违规调用' });
    }

    /* 4. 张量运算与返回结构契约 */
    const contracts = Array.isArray(op && op.tensorContract) ? op.tensorContract : [];
    const retItem = contracts.find((c) => typeof c === 'object' && String(c.name || '').toLowerCase() === 'return');
    const expectsTuple = retItem && /^\s*\([^)]*,[^)]*\)/.test(String(retItem.shape || ''));
    const returnMatches = stripped.match(/\breturn\s+([^\n]+)/g) || [];
    const expectsTorch = /\btorch\b/.test(starter);
    const hasCoreOp = expectsTorch
      ? /\b(torch|math|np)\.|@|\.(shape|size|transpose|matmul|sum|mean|max|exp|softmax|view|reshape|masked_fill|clamp|topk|scatter|gather|einsum|rsqrt|silu|sigmoid)\b/.test(stripped)
      : /\b(for|while|len|max|min|dict|set|sorted|Counter)\b|\.(append|get|items|keys|values|pop)\b/.test(stripped);

    if (!hasCoreOp) {
      checks.push({ ok: false, label: expectsTorch ? '未检测到核心张量维度/数值算子调用' : '未检测到核心迭代/数据结构运算逻辑' });
    } else if (expectsTuple && returnMatches.length && !returnMatches.some((line) => line.indexOf(',') !== -1)) {
      checks.push({ ok: false, label: `返回契约要求多值元组 ${retItem.shape}` });
    } else {
      checks.push({ ok: true, label: retItem ? `张量与返回契约 (${retItem.shape})` : '核心运算与返回契约匹配' });
    }

    const passed = checks.filter((c) => c.ok).length;
    return {
      passed,
      total: checks.length,
      allOk: passed === checks.length,
      checks,
    };
  }

  /* 主题状态读写：优先委托 window.SQX_THEME，无缝降级至 data-theme + localStorage */
  function getThemeSafe() {
    try {
      if (root.SQX_THEME && typeof root.SQX_THEME.getTheme === 'function') {
        return root.SQX_THEME.getTheme() === 'dark' ? 'dark' : 'light';
      }
    } catch (_err) {
      /* ignore */
    }
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function toggleThemeSafe() {
    try {
      if (root.SQX_THEME && typeof root.SQX_THEME.toggleTheme === 'function') {
        root.SQX_THEME.toggleTheme();
        return getThemeSafe();
      }
    } catch (_err) {
      /* ignore */
    }
    const next = getThemeSafe() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      root.localStorage && root.localStorage.setItem('sqx_native_theme', next);
    } catch (_err) {
      /* ignore */
    }
    return next;
  }

  function isSoundOn() {
    try {
      return Boolean(root.SQX_HAPTICS && root.SQX_HAPTICS.isSoundEnabled());
    } catch (_err) {
      return false;
    }
  }

  function fmtNum(n, digits) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '—';
    return v.toFixed(digits == null ? 1 : digits);
  }

  function formatContext(tokens) {
    const t = Number(tokens) || 4096;
    if (t >= 999000) {
      const m = t % 1000000 === 0 ? t / 1000000 : t % 1048576 === 0 ? t / 1048576 : t / 1000000;
      const r = Math.round(m * 10) / 10;
      return `${Number.isInteger(r) ? r : r.toFixed(1)}M`;
    }
    if (t >= 1000) {
      const k = t % 1000 === 0 ? t / 1000 : t % 1024 === 0 ? t / 1024 : Math.round(t / 1000);
      return `${Math.round(k)}K`;
    }
    return String(t);
  }

  /* 优先读取 model.contextLabel，自带 formatCtx 兜底（把 128000/131072 归一为 128K、1M 等） */
  function formatModelCtx(model) {
    if (!model) return '—';
    if (model.contextLabel && !/^\d{5,}$/.test(String(model.contextLabel).trim())) {
      return String(model.contextLabel).trim();
    }
    const raw = String(model.context == null ? '' : model.context).trim();
    if (/^\d+(\.\d+)?\s*[KM]$/i.test(raw)) {
      return raw.replace(/\s+/g, '').toUpperCase();
    }
    const num = Number(model.contextTokens > 0 ? model.contextTokens : raw.replace(/,/g, ''));
    if (Number.isFinite(num) && num > 0) {
      return formatContext(num);
    }
    return raw || '—';
  }

  function renderContextTicksHtml(activeIdx) {
    const maxIdx = Math.max(1, CONTEXT_STEPS.length - 1);
    return `
      <div class="sqx-dt-ticks-exact">
        ${CONTEXT_LABELS.map((lbl, i) => {
          const frac = (i / maxIdx).toFixed(6);
          return `<button type="button" class="sqx-dt-tick-btn${activeIdx === i ? ' is-active' : ''}" style="--tick-frac:${frac};" data-vram-ctx-tick="${i}">${lbl}</button>`;
        }).join('')}
      </div>`;
  }

  function getBatchStepIdx(batchVal) {
    const target = Number(batchVal) || 1;
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < BATCH_STEPS.length; i++) {
      const diff = Math.abs(BATCH_STEPS[i] - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function renderBatchTicksHtml(activeBatch) {
    const activeIdx = getBatchStepIdx(activeBatch);
    const maxIdx = Math.max(1, BATCH_STEPS.length - 1);
    return `
      <div class="sqx-dt-ticks-exact">
        ${BATCH_LABELS.map((lbl, i) => {
          const frac = (i / maxIdx).toFixed(6);
          return `<button type="button" class="sqx-dt-tick-btn${activeIdx === i ? ' is-active' : ''}" style="--tick-frac:${frac};" data-vram-batch="${BATCH_STEPS[i]}">${lbl}</button>`;
        }).join('')}
      </div>`;
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function parseNumeric(v) {
    if (v == null || v === '') return NaN;
    const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(n) ? n : NaN;
  }

  let activeUnmount = null;

  function mount(containerEl) {
    if (!containerEl) return null;
    if (typeof activeUnmount === 'function') {
      activeUnmount();
      activeUnmount = null;
    }

    const api = root.SQX_NATIVE_DATA;
    const allModels = api && typeof api.getModels === 'function' ? api.getModels() || [] : [];
    const flagships = api && typeof api.getFlagshipModels === 'function' ? api.getFlagshipModels() || [] : allModels.slice(0, 6);
    const operators = api && typeof api.getOperators === 'function' ? api.getOperators() || [] : [];
    const benchmarks = api && typeof api.getBenchmarks === 'function' ? api.getBenchmarks(40) || [] : [];

    const defaultModel =
      (flagships[0] && flagships[0].key) ||
      (allModels[0] && allModels[0].key) ||
      'deepseek-v3';
    const defaultCompareModel =
      (flagships.find((m) => m.key !== defaultModel) || allModels.find((m) => m.key !== defaultModel) || {}).key ||
      defaultModel;

    const st = {
      mode: 'workbench',
      splitPct: DEFAULT_SPLIT_PCT,
      rightCollapsed: false,
      splitSpring: null,
      vramSpring: null,

      /* Workbench */
      modelKey: defaultModel,
      compareModelKey: defaultCompareModel,
      selectedBlockId: 'attn',
      hoveredBlockId: null,
      inspectorTab: 'vram', /* 'vram' | 'spec' | 'compare' */
      modelSearchText: '',
      modelDropdownOpen: false,
      noteSaveTimer: null,
      noteSavedLabel: '',

      /* Shared VRAM parameters */
      vramCtxIdx: 2, /* 32K (7 档精确索引 2) */
      vramBatch: 4,
      vramWeightBits: 8,
      vramKvBits: 8,
      vramDisplayedGiB: null,

      /* Arena IDE */
      opSlug: (operators[0] && operators[0].slug) || '',
      opSearch: '',
      opDiffFilter: 'all',
      opSpecTab: 'contract', /* 'contract' | 'hints' | 'kernel' */
      opHintsRevealed: {}, /* slug -> count */
      opCodeDrafts: {}, /* slug -> code */
      opCheckResults: {}, /* slug -> checkReport */
      opCopiedAt: 0,

      /* Flashcards */
      fcCategory: 'all',
      fcReviewOnly: false,
      fcIndex: 0,
      fcFlipped: false,
      fcPickedChoice: null,
      fcHistory: [],
      fcSlideDir: '',

      /* Benchmarks */
      benchSearch: '',
      benchOpenOnly: false,
      benchSortCol: 'eci',
      benchSortDir: 'desc',
      benchSelectedKey: (benchmarks[0] && benchmarks[0].key) || '',

      /* Sonner Toast & 弹簧分段指示器缓存 */
      toastTimer: null,
      toastUndoFn: null,
      segPrevGeom: Object.create(null),
    };

    /* 恢复本地持久化笔记中的算子草稿 */
    function getProgressSafe() {
      if (api && typeof api.getProgress === 'function') {
        try {
          return api.getProgress() || { masteredIds: [], reviewIds: [], streakDays: 0, todayDone: 0, notes: {} };
        } catch (_err) {
          /* ignore */
        }
      }
      return { masteredIds: [], reviewIds: [], streakDays: 0, todayDone: 0, notes: {} };
    }

    function getModelSafe(key) {
      if (api && typeof api.getModelByKey === 'function') {
        try {
          const m = api.getModelByKey(key);
          if (m) return m;
        } catch (_err) {
          /* ignore */
        }
      }
      return allModels.find((m) => m.key === key) || allModels[0] || {
        key: 'deepseek-v3',
        name: 'DeepSeek-V3',
        company: 'DeepSeek',
        companyHex: '#3961df',
        blocks: [],
      };
    }

    function getExactModel(key) {
      return allModels.find((m) => m.key === key) || null;
    }

    function getVramSafe(modelKey, override) {
      const cfg = Object.assign(
        {
          weightBits: st.vramWeightBits,
          kvBits: st.vramKvBits,
          contextTokens: CONTEXT_STEPS[st.vramCtxIdx] || 32768,
          batchSize: st.vramBatch,
        },
        override || {}
      );
      if (api && typeof api.estimateVram === 'function') {
        try {
          const res = api.estimateVram(modelKey, cfg);
          if (res) return res;
        } catch (_err) {
          /* ignore */
        }
      }
      return {
        totalGiB: 0,
        weightGiB: 0,
        kvGiB: 0,
        actGiB: 0,
        kvPerTokKiB: 0,
        weightPct: 0,
        kvPct: 0,
        actPct: 0,
        gpus: [],
      };
    }

    function getDeckSafe() {
      let cards = [];
      if (api && typeof api.getDeckCards === 'function') {
        try {
          cards = api.getDeckCards(st.fcCategory) || [];
        } catch (_err) {
          cards = [];
        }
      }
      if (st.fcReviewOnly) {
        const revSet = new Set(getProgressSafe().reviewIds || []);
        cards = cards.filter((c) => revSet.has(c.id));
      }
      return cards;
    }

    /* ---------- 挂载静态骨架 ---------- */
    containerEl.innerHTML = `
      <div class="sqx-dt-root" style="--split-left: ${st.splitPct}%;">
        <aside class="sqx-dt-rail" aria-label="工作台模式切换">
          <div class="sqx-dt-rail-top">
            <button type="button" class="sqx-dt-brand" data-action="brand-home" title="三七弦 · 大模型图鉴原生桌面工作台">
              <img src="../icons/32x32.png" alt="三七弦" />
              ${ICONS.brandSvg}
            </button>
            <nav class="sqx-dt-nav"></nav>
          </div>
          <div class="sqx-dt-rail-bottom">
            <button type="button" class="sqx-dt-rail-btn" data-action="open-palette" data-tooltip="全局命令面板 (⌘K)" aria-label="全局命令面板">
              <span class="sqx-dt-rail-kbd">⌘K</span>
            </button>
            <button type="button" class="sqx-dt-rail-btn" data-action="toggle-theme" data-tooltip="切换黑曜石暗场外观" aria-label="切换浅色或暗场外观">
              ${ICONS.moon}
            </button>
            <button type="button" class="sqx-dt-rail-btn" data-action="toggle-sound" data-tooltip="丝弦微音效：关" aria-label="切换丝弦微音效">
              ${ICONS.soundOff}
            </button>
            <div class="sqx-dt-rail-status" data-tooltip="本地离线库就绪 · ${allModels.length || 154} 模型">
              <span class="sqx-dt-offline-dot"></span>
              <span class="sqx-dt-offline-num">${allModels.length || 154}</span>
            </div>
          </div>
        </aside>

        <div class="sqx-dt-frame">
          <header class="sqx-dt-titlebar">
            <div class="sqx-dt-crumb">
              <span class="sqx-dt-crumb-root">三七弦桌面工作台</span>
              <span class="sqx-dt-crumb-sep">/</span>
              <span class="sqx-dt-crumb-mode" data-slot="mode-name">联动解剖工作台</span>
              <span class="sqx-dt-crumb-ctx" data-slot="mode-ctx"></span>
            </div>

            <button type="button" class="sqx-dt-cmd-trigger" data-action="open-palette">
              <span class="sqx-dt-cmd-trigger-l">
                ${ICONS.search}
                <span>搜索模型、算子、面经或指令…</span>
              </span>
              <kbd class="sqx-dt-kbd">⌘K</kbd>
            </button>

            <div class="sqx-dt-title-right">
              <button type="button" class="sqx-dt-tool-btn" data-action="reset-split" title="将双栏分屏重置为 56% / 44%">
                ${ICONS.splitReset}
                <span>分屏重置</span>
              </button>
              <button type="button" class="sqx-dt-tool-btn" data-action="toggle-right" title="展开或折叠右侧联动面板">
                ${ICONS.panelRight}
                <span>切换右栏</span>
              </button>
              <button type="button" class="sqx-dt-mastery-pill" data-action="goto-flashcards" data-slot="mastery-pill" title="查看今日快刷掌握进度">
                <span class="sqx-dt-mastery-dot"></span>
                <span>今日已掌握 0</span>
              </button>
            </div>
          </header>

          <main class="sqx-dt-workspace">
            <section class="sqx-dt-pane-left" data-slot="pane-left"></section>
            <div class="sqx-dt-divider" role="separator" aria-orientation="vertical" aria-valuemin="${MIN_SPLIT_PCT}" aria-valuemax="${MAX_SPLIT_PCT}" aria-valuenow="${st.splitPct}" tabindex="0" title="拖拽调节左右分屏比例，双击重置为 56%"></div>
            <aside class="sqx-dt-pane-right" data-slot="pane-right"></aside>
          </main>
        </div>
        <div class="sqx-dt-toast" role="status" aria-live="polite" data-slot="toast"></div>
      </div>
    `;

    const rootEl = containerEl.querySelector('.sqx-dt-root');
    const navEl = rootEl.querySelector('.sqx-dt-nav');
    const brandImg = rootEl.querySelector('.sqx-dt-brand img');
    const brandSvg = rootEl.querySelector('.sqx-dt-brand .sqx-dt-brand-svg');
    const themeBtn = rootEl.querySelector('[data-action="toggle-theme"]');
    const soundBtn = rootEl.querySelector('[data-action="toggle-sound"]');
    const modeNameEl = rootEl.querySelector('[data-slot="mode-name"]');
    const modeCtxEl = rootEl.querySelector('[data-slot="mode-ctx"]');
    const masteryPillEl = rootEl.querySelector('[data-slot="mastery-pill"]');
    const toggleRightBtn = rootEl.querySelector('[data-action="toggle-right"]');
    const workspaceEl = rootEl.querySelector('.sqx-dt-workspace');
    const leftPane = rootEl.querySelector('[data-slot="pane-left"]');
    const rightPane = rootEl.querySelector('[data-slot="pane-right"]');
    const dividerEl = rootEl.querySelector('.sqx-dt-divider');
    const toastEl = rootEl.querySelector('[data-slot="toast"]');

    /* ---------- Sonner 风格悬浮轻提示（支持即时撤销） ---------- */
    function hideToast() {
      clearTimeout(st.toastTimer);
      st.toastTimer = null;
      st.toastUndoFn = null;
      if (toastEl) {
        toastEl.classList.remove('is-visible');
      }
    }

    function showToast(message, opts) {
      if (!toastEl) return;
      const cfg = opts || {};
      clearTimeout(st.toastTimer);
      st.toastUndoFn = typeof cfg.onUndo === 'function' ? cfg.onUndo : null;
      toastEl.classList.remove('is-ok', 'is-review');
      if (cfg.tone === 'ok') toastEl.classList.add('is-ok');
      else if (cfg.tone === 'review') toastEl.classList.add('is-review');

      toastEl.innerHTML = `
        <span class="sqx-dt-toast-dot" aria-hidden="true"></span>
        <span class="sqx-dt-toast-msg">${esc(message)}</span>
        ${st.toastUndoFn ? `<button type="button" class="sqx-dt-toast-undo" data-toast-undo>${esc(cfg.undoLabel || '撤销 Z')}</button>` : ''}
      `;
      void toastEl.offsetWidth;
      toastEl.classList.add('is-visible');
      st.toastTimer = setTimeout(() => {
        hideToast();
      }, cfg.duration || 3600);
    }

    /* ---------- 分段切换器 GPU 弹簧白底滑块 ---------- */
    function hydrateSlidingSegs(scopeEl) {
      if (!scopeEl) return;
      const segs = scopeEl.querySelectorAll('.sqx-dt-seg[data-seg-id]');
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        const segId = seg.getAttribute('data-seg-id');
        const activeBtn = seg.querySelector('.sqx-dt-seg-btn.is-active');
        if (!activeBtn) continue;

        let ind = seg.querySelector('.sqx-dt-seg-indicator');
        if (!ind) {
          ind = document.createElement('span');
          ind.className = 'sqx-dt-seg-indicator';
          ind.setAttribute('aria-hidden', 'true');
          seg.insertBefore(ind, seg.firstChild);
        }
        seg.classList.add('has-slider');

        const targetLeft = activeBtn.offsetLeft;
        const targetWidth = activeBtn.offsetWidth;
        if (targetWidth <= 0) continue;

        const prev = st.segPrevGeom[segId];
        if (prev && (Math.abs(prev.left - targetLeft) > 0.5 || Math.abs(prev.width - targetWidth) > 0.5)) {
          ind.style.transition = 'none';
          ind.style.width = `${prev.width}px`;
          ind.style.transform = `translate3d(${prev.left}px, 0, 0)`;
          void ind.offsetWidth;
          requestAnimationFrame(() => {
            ind.style.transition = '';
            ind.style.width = `${targetWidth}px`;
            ind.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
          });
        } else {
          ind.style.transition = 'none';
          ind.style.width = `${targetWidth}px`;
          ind.style.transform = `translate3d(${targetLeft}px, 0, 0)`;
          requestAnimationFrame(() => {
            ind.style.transition = '';
          });
        }
        st.segPrevGeom[segId] = { left: targetLeft, width: targetWidth };
      }
    }

    /* Logo 图像成功加载时隐藏 SVG 回退；失败时展示几何丝弦 SVG */
    if (brandImg && brandSvg) {
      brandSvg.style.display = 'none';
      brandImg.addEventListener('error', () => {
        brandImg.style.display = 'none';
        brandSvg.style.display = 'block';
      });
      if (brandImg.complete && brandImg.naturalWidth === 0) {
        brandImg.style.display = 'none';
        brandSvg.style.display = 'block';
      }
    }

    function applySplitPct(pct) {
      st.splitPct = clamp(pct, MIN_SPLIT_PCT, MAX_SPLIT_PCT);
      rootEl.style.setProperty('--split-left', `${st.splitPct.toFixed(2)}%`);
      dividerEl.setAttribute('aria-valuenow', String(Math.round(st.splitPct)));
      hydrateSlidingSegs(rootEl);
    }

    function resetSplitSmooth() {
      if (st.rightCollapsed) {
        st.rightCollapsed = false;
        workspaceEl.classList.remove('is-right-collapsed');
        toggleRightBtn.classList.remove('is-active');
      }
      if (st.splitSpring && typeof st.splitSpring.stop === 'function') {
        st.splitSpring.stop();
      }
      haptic('tick');
      if (root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function') {
        st.splitSpring = root.SQX_SPRING.createSpring({
          value: st.splitPct,
          stiffness: 300,
          damping: 28,
          mass: 1,
          onUpdate: (v) => applySplitPct(v),
          onRest: () => applySplitPct(DEFAULT_SPLIT_PCT),
        });
        st.splitSpring.setTarget(DEFAULT_SPLIT_PCT);
      } else {
        applySplitPct(DEFAULT_SPLIT_PCT);
      }
    }

    /* ---------- 可拖拽竖向分割线 (Pointer Events + 键盘无障碍) ---------- */
    let dragActive = false;
    let dragPointerId = null;

    dividerEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || st.rightCollapsed) return;
      if (st.splitSpring && typeof st.splitSpring.stop === 'function') st.splitSpring.stop();
      dragActive = true;
      dragPointerId = e.pointerId;
      dividerEl.setPointerCapture(e.pointerId);
      dividerEl.classList.add('is-dragging');
      rootEl.classList.add('is-resizing');
      e.preventDefault();
    });

    dividerEl.addEventListener('pointermove', (e) => {
      if (!dragActive || e.pointerId !== dragPointerId) return;
      const rect = workspaceEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      applySplitPct(pct);
    });

    function endDividerDrag(e) {
      if (!dragActive) return;
      if (dragPointerId != null && dividerEl.hasPointerCapture && dividerEl.hasPointerCapture(dragPointerId)) {
        try {
          dividerEl.releasePointerCapture(dragPointerId);
        } catch (_err) {
          /* ignore */
        }
      }
      dragActive = false;
      dragPointerId = null;
      dividerEl.classList.remove('is-dragging');
      rootEl.classList.remove('is-resizing');
      if (e) haptic('tick');
    }

    dividerEl.addEventListener('pointerup', endDividerDrag);
    dividerEl.addEventListener('pointercancel', endDividerDrag);
    dividerEl.addEventListener('dblclick', resetSplitSmooth);
    dividerEl.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        applySplitPct(st.splitPct - 2);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        applySplitPct(st.splitPct + 2);
      } else if (e.key === 'Home') {
        e.preventDefault();
        applySplitPct(MIN_SPLIT_PCT);
      } else if (e.key === 'End') {
        e.preventDefault();
        applySplitPct(MAX_SPLIT_PCT);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        resetSplitSmooth();
      }
    });

    /* ---------- 活动轨与顶栏同步 ---------- */
    function renderRail() {
      navEl.innerHTML = MODES.map(
        (m) => `
          <button type="button" class="sqx-dt-rail-btn sqx-dt-rail-nav-btn${st.mode === m.id ? ' is-active' : ''}" data-mode="${m.id}" data-view="${m.id}" title="${m.label} (${m.shortcut})" aria-label="${m.label}" aria-pressed="${st.mode === m.id}">
            ${ICONS[m.id]}
            <span class="sqx-dt-rail-label">${m.railLabel}</span>
          </button>`
      ).join('');
      syncThemeButton();
      syncSoundButton();
    }

    function syncThemeButton() {
      if (!themeBtn) return;
      const isDark = getThemeSafe() === 'dark';
      themeBtn.classList.toggle('is-sound-on', isDark);
      themeBtn.setAttribute('data-tooltip', isDark ? '切换浅色光学外观' : '切换黑曜石暗场外观');
      themeBtn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
    }

    function syncSoundButton() {
      const enabled = isSoundOn();
      soundBtn.classList.toggle('is-sound-on', enabled);
      soundBtn.setAttribute('data-tooltip', enabled ? '丝弦微音效：开' : '丝弦微音效：关');
      soundBtn.innerHTML = enabled ? ICONS.soundOn : ICONS.soundOff;
    }

    function syncTitlebar() {
      const modeObj = MODES.find((m) => m.id === st.mode) || MODES[0];
      modeNameEl.textContent = modeObj.label;

      let ctx = '';
      if (st.mode === 'workbench' || st.mode === 'vram') {
        const m = getModelSafe(st.modelKey);
        ctx = `· ${m.name}`;
      } else if (st.mode === 'arena') {
        const op = operators.find((o) => o.slug === st.opSlug) || operators[0];
        ctx = op ? `· #${String(op.no || '').padStart(2, '0')} ${op.title}` : '';
      } else if (st.mode === 'flashcards') {
        const deck = getDeckSafe();
        ctx = `· ${deck.length} 张训练卡`;
      } else if (st.mode === 'benchmarks') {
        const b = benchmarks.find((r) => r.key === st.benchSelectedKey);
        ctx = b ? `· ${b.name}` : `· Top ${benchmarks.length}`;
      }
      modeCtxEl.textContent = ctx;

      const prog = getProgressSafe();
      const todayDone = Number(prog.todayDone) || 0;
      const masteredCount = Array.isArray(prog.masteredIds) ? prog.masteredIds.length : 0;
      const streak = Number(prog.streakDays) || 0;
      masteryPillEl.innerHTML = `<span class="sqx-dt-mastery-dot"></span><span>今日已掌握 ${todayDone}</span>`;
      masteryPillEl.title = `累计已吃透 ${masteredCount} 项 · 连续打卡 ${streak} 天`;

      toggleRightBtn.classList.toggle('is-active', st.rightCollapsed);
    }

    /* ---------- 跨模块直跳解析：优先调用 SQX_NATIVE_DATA.getRelatedForModel ---------- */
    function resolveRelatedForModel(model) {
      const links = [];
      const seen = new Set();

      function addOp(opObj) {
        if (!opObj) return;
        const resolved = typeof opObj === 'string'
          ? operators.find((o) => o.slug === opObj)
          : operators.find((o) => o.slug === opObj.slug) || opObj;
        if (!resolved || !resolved.slug || seen.has(`op:${resolved.slug}`)) return;
        seen.add(`op:${resolved.slug}`);
        const noTag = resolved.no ? `#${String(resolved.no).padStart(2, '0')} ` : '';
        const shortTitle = (resolved.title || resolved.slug).length > 16
          ? (resolved.title || resolved.slug).slice(0, 15) + '…'
          : resolved.title || resolved.slug;
        links.push({
          kind: 'operator',
          slug: resolved.slug,
          label: `手撕核心算子：${noTag}${shortTitle}`,
        });
      }

      function addCard(cardObj) {
        if (!cardObj) return;
        const cid = typeof cardObj === 'string' ? cardObj : cardObj.id;
        if (!cid || seen.has(`card:${cid}`)) return;
        seen.add(`card:${cid}`);
        const rawTitle = (typeof cardObj === 'object' && cardObj.title) || '关联面经快刷';
        const shortTitle = rawTitle.length > 16 ? rawTitle.slice(0, 15) + '…' : rawTitle;
        links.push({
          kind: 'card',
          id: cid,
          label: `快刷关联题卡：${shortTitle}`,
        });
      }

      if (api && typeof api.getRelatedForModel === 'function' && model && model.key) {
        try {
          const rel = api.getRelatedForModel(model.key);
          if (Array.isArray(rel)) {
            for (let i = 0; i < rel.length; i++) {
              const item = rel[i];
              if (!item) continue;
              if (item.type === 'operator' || item.slug) addOp(item);
              else if (item.type === 'interview' || item.type === 'dilemma' || item.id) addCard(item);
            }
          } else if (rel && typeof rel === 'object') {
            if (Array.isArray(rel.operators)) rel.operators.forEach(addOp);
            if (rel.operator) addOp(rel.operator);
            if (Array.isArray(rel.interviews)) rel.interviews.forEach(addCard);
            if (Array.isArray(rel.cards)) rel.cards.forEach(addCard);
            if (rel.interview) addCard(rel.interview);
          }
        } catch (_err) {
          /* 安全降级至本地架构关键词匹配 */
        }
      }

      /* 降级或补足：确保至少提供 1–2 个高相关跨模块直达入口 */
      if (links.length < 2 && model) {
        const sig = `${model.attention || ''} ${model.decoder || ''} ${model.layerMix || ''} ${model.summary || ''}`.toLowerCase();
        if (/mla/.test(sig)) addOp('mla-absorb');
        if (/moe|sparse|expert|稀疏/.test(sig)) addOp('moe-topk-router');
        if (/gqa/.test(sig)) addOp('gqa-kv-cache');
        if (/flash|hybrid|linear|delta/.test(sig)) addOp('flash-online-softmax');
        if (links.length < 1) addOp('sdpa-causal');
        if (links.length < 2) addOp('rmsnorm-swiglu');
      }

      return links.slice(0, 2);
    }

    function buildCrossLinksHtml(model) {
      const rel = resolveRelatedForModel(model);
      if (!rel.length) return '';
      return `
        <div class="sqx-dt-cross-links" aria-label="跨模块关联直达">
          ${rel
            .map((it) =>
              it.kind === 'operator'
                ? `<button type="button" class="sqx-dt-cross-link" data-jump-op="${esc(it.slug)}"><span>${esc(it.label)}</span><span aria-hidden="true">→</span></button>`
                : `<button type="button" class="sqx-dt-cross-link" data-jump-card="${esc(it.id)}"><span>${esc(it.label)}</span><span aria-hidden="true">→</span></button>`
            )
            .join('')}
        </div>`;
    }

    /* ========================================================================
       模式 1：联动解剖工作台 (workbench)
       ======================================================================== */
    function getActiveWorkbenchBlock(model) {
      const blocks = Array.isArray(model.blocks) ? model.blocks : [];
      if (!blocks.length) return null;
      const targetId = st.hoveredBlockId || st.selectedBlockId;
      return blocks.find((b) => b.id === targetId) || blocks[0];
    }

    function buildSpotlightHtml(model, est) {
      const blk = getActiveWorkbenchBlock(model);
      if (!blk) return '';
      const isHovering = Boolean(st.hoveredBlockId && st.hoveredBlockId !== st.selectedBlockId);
      const pct = Number(blk.vramSharePct) || 0;
      const shareGiB = ((Number(est.totalGiB) || 0) * pct) / 100;
      return `
        <div class="sqx-dt-spotlight${isHovering ? ' is-live-hover' : ''}" data-slot="wb-spotlight">
          <div class="sqx-dt-spot-top">
            <span class="sqx-dt-spot-badge">${isHovering ? '实时悬停预览' : '已锁定模块'} · ${esc(blk.tag || blk.id)}</span>
            <span class="sqx-dt-spot-mem">${pct}% · 约 ${fmtNum(shareGiB, 1)} GiB</span>
          </div>
          <h4 class="sqx-dt-spot-title">${esc(blk.name || '')} — <span style="font-weight:500;color:var(--n-ink-2);">${esc(blk.mechanism || '')}</span></h4>
          ${blk.tensorHint ? `<div class="font-mono" style="font-size:11px;color:var(--n-ink-3);margin-bottom:6px;">张量流：${renderMathInline(blk.tensorHint)}</div>` : ''}
          ${blk.formula ? `<div class="sqx-dt-formula-box">${renderMathBlock(blk.formula)}</div>` : ''}
          ${blk.note ? `<p class="sqx-dt-spot-note">${renderMathInline(blk.note)}</p>` : ''}
        </div>
      `;
    }

    /* 无抖动局部更新悬停态：不重绘表单与滚动位置 */
    function patchWorkbenchLiveHover() {
      if (st.mode !== 'workbench') return;
      const model = getModelSafe(st.modelKey);
      const est = getVramSafe(model.key);
      const activeId = st.hoveredBlockId || st.selectedBlockId;

      const cards = leftPane.querySelectorAll('[data-wb-block]');
      for (let i = 0; i < cards.length; i++) {
        const id = cards[i].getAttribute('data-wb-block');
        cards[i].classList.toggle('is-selected', id === st.selectedBlockId);
        cards[i].classList.toggle('is-hover', Boolean(st.hoveredBlockId) && id === st.hoveredBlockId);
      }

      const spotEl = rightPane.querySelector('[data-slot="wb-spotlight"]');
      if (spotEl) {
        const tmp = document.createElement('div');
        tmp.innerHTML = buildSpotlightHtml(model, est).trim();
        if (tmp.firstElementChild) {
          spotEl.replaceWith(tmp.firstElementChild);
        }
      }

      /* 同步高亮「同屏对照」中的对应架构行 */
      const cmpRows = rightPane.querySelectorAll('[data-cmp-block]');
      for (let i = 0; i < cmpRows.length; i++) {
        cmpRows[i].classList.toggle('is-block-focus', cmpRows[i].getAttribute('data-cmp-block') === activeId);
      }
    }

    function renderWorkbenchDropdown() {
      const dd = leftPane.querySelector('[data-slot="wb-dropdown"]');
      if (!dd) return;
      if (!st.modelDropdownOpen) {
        dd.style.display = 'none';
        return;
      }
      const ql = st.modelSearchText.trim().toLowerCase();
      const matched = allModels.filter((m) => {
        if (!ql) return true;
        return (
          (m.name || '').toLowerCase().includes(ql) ||
          (m.company || '').toLowerCase().includes(ql) ||
          (m.attention || '').toLowerCase().includes(ql) ||
          (m.decoder || '').toLowerCase().includes(ql) ||
          (m.date || '').toLowerCase().includes(ql) ||
          (m.key || '').toLowerCase().includes(ql)
        );
      }).slice(0, 32);

      dd.style.display = 'block';
      if (!matched.length) {
        dd.innerHTML = '<div style="padding:14px;text-align:center;color:var(--n-ink-3);font-size:12px;">未检索到匹配模型</div>';
        return;
      }
      dd.innerHTML = matched
        .map(
          (m) => `
          <button type="button" class="sqx-dt-dd-item${m.key === st.modelKey ? ' is-selected' : ''}" data-pick-model="${esc(m.key)}">
            <span class="sqx-dt-dd-main">
              <span class="sqx-dt-dot" style="background:${esc(m.companyHex || '#0071e3')};"></span>
              <span class="sqx-dt-dd-name">${esc(m.name)}</span>
              <span style="font-size:11px;color:var(--n-ink-3);">${esc(m.company || '')}</span>
            </span>
            <span class="sqx-dt-dd-meta">${esc(m.total || '')} · ${esc(m.attention || '')}</span>
          </button>`
        )
        .join('');
    }

    function renderWorkbench() {
      const model = getModelSafe(st.modelKey);
      const blocks = Array.isArray(model.blocks) ? model.blocks : [];
      if (blocks.length && !blocks.some((b) => b.id === st.selectedBlockId)) {
        st.selectedBlockId = blocks[0].id;
      }
      const hex = model.companyHex || '#0071e3';
      const flowLabels = [
        'Token IDs [B, S] → 词表查表',
        'h₀ [B, S, d] → 序列上下文交互与 KV 缓存',
        'h_attn + 残差 → 均方根归一化稳态缩放',
        'h_norm → 专家路由 / 门控前馈非线性映射',
        'h_L [B, S, d] → 词表投影输出 Logits [B, S, V]',
      ];

      leftPane.innerHTML = `
        <div class="sqx-dt-wb-controls">
          <div class="sqx-dt-model-search-wrap">
            <span class="sqx-dt-input-icon">${ICONS.search}</span>
            <input type="text" class="sqx-dt-input" data-wb-search value="${esc(st.modelSearchText)}" placeholder="检索全部 ${allModels.length || 154} 台模型（输入名称、厂商、MLA/GQA、年份）…" autocomplete="off" spellcheck="false" />
            <span class="sqx-dt-pill font-mono">${allModels.length || 154} 模型</span>
            <div class="sqx-dt-dropdown sqx-dt-scroll" data-slot="wb-dropdown" style="display:none;"></div>
          </div>
          <div class="sqx-dt-flagships" aria-label="精选代表开源架构">
            ${flagships
              .map(
                (fm) => `
                <button type="button" class="sqx-dt-flag-chip${fm.key === model.key ? ' is-active' : ''}" style="--chip-hex:${esc(fm.companyHex || '#0071e3')};" data-pick-model="${esc(fm.key)}">
                  <span class="sqx-dt-dot" style="background:${esc(fm.companyHex || '#0071e3')};"></span>
                  <span>${esc(fm.name)}</span>
                </button>`
              )
              .join('')}
          </div>
        </div>

        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-model-hero">
            <div class="sqx-dt-model-top">
              <div class="sqx-dt-model-title-wrap">
                <h2 class="sqx-dt-model-title">${esc(model.name)}</h2>
                <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(hex)};"></span>${esc(model.company || '')}</span>
                ${model.date ? `<span class="font-mono" style="font-size:11px;color:var(--n-ink-3);">${esc(model.date)}</span>` : ''}
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${model.decoderZh || model.decoder ? `<span class="sqx-dt-pill">${esc(model.decoderZh || model.decoder)}</span>` : ''}
                ${model.attention ? `<span class="sqx-dt-pill">${esc(model.attention)}</span>` : ''}
              </div>
            </div>
            ${model.summary ? `<p class="sqx-dt-model-summary">${renderMathInline(model.summary)}</p>` : ''}
            <div class="sqx-dt-kpi-grid">
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">总参数量</div><div class="sqx-dt-kpi-val">${esc(model.total || '—')}</div></div>
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">单 Token 激活</div><div class="sqx-dt-kpi-val">${esc(model.active || '—')}</div></div>
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">上下文窗口</div><div class="sqx-dt-kpi-val">${esc(formatModelCtx(model))}</div></div>
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">KV / Token (${esc(model.kvRating || '标准')})</div><div class="sqx-dt-kpi-val">${esc(model.kv || '—')}</div></div>
            </div>
            ${buildCrossLinksHtml(model)}
          </div>

          <div class="sqx-dt-flow-head">
            <span class="sqx-dt-section-label" style="margin:0;">5 层可交互张量解剖流 (EMBED → ATTN → NORM → FFN/MOE → HEAD)</span>
            <span class="sqx-dt-flow-hint">悬停即时预览 · 点击锁定至右栏检视器</span>
          </div>

          <div class="sqx-dt-flow-stack">
            ${blocks
              .map((blk, idx) => {
                const isSel = blk.id === st.selectedBlockId;
                const pct = clamp(Number(blk.vramSharePct) || 0, 0, 100);
                return `
                  ${idx > 0 ? `<div class="sqx-dt-flow-edge"><span class="sqx-dt-flow-edge-line"></span><span>${esc(flowLabels[idx] || 'Residual Tensor Flow')}</span></div>` : ''}
                  <button type="button" class="sqx-dt-block-card${isSel ? ' is-selected' : ''}" style="--blk-accent:${esc(hex)};" data-wb-block="${esc(blk.id)}">
                    <div class="sqx-dt-block-tag">
                      <span class="sqx-dt-block-idx">LAYER 0${idx + 1}</span>
                      <span class="sqx-dt-block-pill">${esc((blk.tag || blk.id || '').toUpperCase())}</span>
                    </div>
                    <div class="sqx-dt-block-main">
                      <div class="sqx-dt-block-name">
                        <span>${esc(blk.name || blk.id)}</span>
                        <span class="sqx-dt-block-mech">· ${esc(blk.mechanism || '')}</span>
                      </div>
                      <div class="sqx-dt-block-tensor">${renderMathInline(blk.tensorHint || '')}</div>
                      ${blk.formula ? `<div class="sqx-dt-block-formula-mini">${renderMathInline(blk.formula)}</div>` : ''}
                    </div>
                    <div class="sqx-dt-block-share">
                      <span class="sqx-dt-block-pct">${pct}%</span>
                      <div class="sqx-dt-mini-track"><div class="sqx-dt-mini-fill" style="width:${pct}%;background:${esc(hex)};"></div></div>
                    </div>
                  </button>`;
              })
              .join('')}
          </div>

          ${model.layerMix || model.detail ? `
            <div class="sqx-dt-detail-box">
              ${model.layerMix ? `<div style="margin-bottom:5px;"><strong style="color:var(--n-ink-1);">层间混合拓扑：</strong>${esc(model.layerMix)}</div>` : ''}
              ${model.detail ? `<div>${renderMathInline(model.detail)}</div>` : ''}
            </div>
          ` : ''}
        </div>
      `;

      renderWorkbenchInspector();

      /* 绑定左栏交互 */
      const searchInput = leftPane.querySelector('[data-wb-search]');
      if (searchInput) {
        searchInput.addEventListener('focus', () => {
          st.modelDropdownOpen = true;
          renderWorkbenchDropdown();
        });
        searchInput.addEventListener('input', () => {
          st.modelSearchText = searchInput.value;
          st.modelDropdownOpen = true;
          renderWorkbenchDropdown();
        });
        searchInput.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            st.modelDropdownOpen = false;
            renderWorkbenchDropdown();
            searchInput.blur();
          }
        });
      }

      const blockCards = leftPane.querySelectorAll('[data-wb-block]');
      for (let i = 0; i < blockCards.length; i++) {
        const card = blockCards[i];
        const bid = card.getAttribute('data-wb-block');
        card.addEventListener('pointerenter', () => {
          if (st.hoveredBlockId !== bid) {
            st.hoveredBlockId = bid;
            patchWorkbenchLiveHover();
          }
        });
        card.addEventListener('pointerleave', () => {
          if (st.hoveredBlockId === bid) {
            st.hoveredBlockId = null;
            patchWorkbenchLiveHover();
          }
        });
        card.addEventListener('click', () => {
          st.selectedBlockId = bid;
          st.hoveredBlockId = null;
          haptic('pluck');
          patchWorkbenchLiveHover();
        });
      }
    }

    function renderWorkbenchInspector() {
      const model = getModelSafe(st.modelKey);
      const est = getVramSafe(model.key);
      const prog = getProgressSafe();
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;

      let tabBody = '';

      if (st.inspectorTab === 'vram') {
        const topGpus = (est.gpus || []).slice(0, 4);
        tabBody = `
          ${buildSpotlightHtml(model, est)}
          <div class="sqx-dt-card" style="margin-bottom:12px;">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
              <span class="sqx-dt-section-label" style="margin:0;">实时显存联动演算</span>
              <span class="font-mono" style="font-size:18px;font-weight:700;color:var(--n-ink-1);" data-slot="wb-vram-total">${fmtNum(est.totalGiB, 1)} <small style="font-size:11px;font-weight:500;color:var(--n-ink-3);">GiB</small></span>
            </div>

            <div class="sqx-dt-vram-bar" aria-label="显存构成分段条">
              <div class="sqx-dt-vram-seg is-weight" data-slot="wb-seg-w" style="width:${clamp(est.weightPct, 1, 100)}%;" title="模型权重 ${fmtNum(est.weightGiB, 1)} GiB"></div>
              <div class="sqx-dt-vram-seg is-kv" data-slot="wb-seg-kv" style="width:${clamp(est.kvPct, 1, 100)}%;" title="KV Cache ${fmtNum(est.kvGiB, 1)} GiB"></div>
              <div class="sqx-dt-vram-seg is-act" data-slot="wb-seg-act" style="width:${clamp(est.actPct, 1, 100)}%;" title="激活与工作区 ${fmtNum(est.actGiB, 1)} GiB"></div>
            </div>

            <div class="sqx-dt-vram-legend">
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head"><span class="sqx-dt-dot sqx-dt-dot-weight"></span>权重</div>
                <div class="sqx-dt-legend-val" data-slot="wb-leg-w">${fmtNum(est.weightGiB, 1)}G <small style="font-weight:400;color:var(--n-ink-3);">${Math.round(est.weightPct || 0)}%</small></div>
              </div>
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head"><span class="sqx-dt-dot" style="background:var(--n-accent);"></span>KV 缓存</div>
                <div class="sqx-dt-legend-val" data-slot="wb-leg-kv">${fmtNum(est.kvGiB, 1)}G <small style="font-weight:400;color:var(--n-ink-3);">${Math.round(est.kvPct || 0)}%</small></div>
              </div>
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head"><span class="sqx-dt-dot" style="background:var(--co-anthropic);"></span>激活</div>
                <div class="sqx-dt-legend-val" data-slot="wb-leg-act">${fmtNum(est.actGiB, 1)}G <small style="font-weight:400;color:var(--n-ink-3);">${Math.round(est.actPct || 0)}%</small></div>
              </div>
            </div>

            <div class="sqx-dt-slider-row">
              <div class="sqx-dt-slider-label">
                <span>上下文长度</span>
                <span class="sqx-dt-slider-val" data-slot="wb-ctx-label">${formatContext(ctxTokens)} tokens</span>
              </div>
              <input type="range" class="sqx-dt-range" data-vram-ctx min="0" max="${CONTEXT_STEPS.length - 1}" step="1" value="${st.vramCtxIdx}" />
              ${renderContextTicksHtml(st.vramCtxIdx)}
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
              <div>
                <div style="font-size:11px;color:var(--n-ink-3);margin-bottom:4px;">权重精度</div>
                <div class="sqx-dt-seg" data-seg-id="wb-wbits" style="width:100%;">
                  ${[16, 8, 4]
                    .map((b) => `<button type="button" class="sqx-dt-seg-btn${st.vramWeightBits === b ? ' is-active' : ''}" style="flex:1;" data-vram-wbits="${b}">${b === 16 ? 'BF16' : b === 8 ? 'FP8' : 'INT4'}</button>`)
                    .join('')}
                </div>
              </div>
              <div>
                <div style="font-size:11px;color:var(--n-ink-3);margin-bottom:4px;">KV 精度</div>
                <div class="sqx-dt-seg" data-seg-id="wb-kvbits" style="width:100%;">
                  ${[16, 8]
                    .map((b) => `<button type="button" class="sqx-dt-seg-btn${st.vramKvBits === b ? ' is-active' : ''}" style="flex:1;" data-vram-kvbits="${b}">${b === 16 ? 'BF16' : 'FP8'}</button>`)
                    .join('')}
                </div>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:11.5px;color:var(--n-ink-3);">并发 Batch</span>
              <div class="sqx-dt-seg" data-seg-id="wb-batch">
                ${[1, 4, 16, 64]
                  .map((bs) => `<button type="button" class="sqx-dt-seg-btn${st.vramBatch === bs ? ' is-active' : ''}" data-vram-batch="${bs}">B=${bs}</button>`)
                  .join('')}
              </div>
            </div>
          </div>

          <div class="sqx-dt-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <span class="sqx-dt-section-label" style="margin:0;">多卡部署速算</span>
              <button type="button" class="sqx-dt-tool-btn" data-action="goto-vram" style="color:var(--n-accent);">展开全屏演算台 →</button>
            </div>
            <table class="sqx-dt-gpu-table">
              <thead>
                <tr><th>加速卡</th><th>卡数</th><th>估算吞吐</th><th>余量</th></tr>
              </thead>
              <tbody data-slot="wb-gpu-tbody">
                ${topGpus
                  .map(
                    (g) => `
                    <tr>
                      <td style="font-weight:600;">${esc(g.name)}</td>
                      <td class="font-mono">${esc(g.minCards)}×</td>
                      <td class="font-mono">${fmtNum(g.tokPerSec, 0)} tok/s</td>
                      <td class="font-mono" style="color:${g.headroomGiB >= 0 ? 'var(--n-green)' : 'var(--n-red)'};">+${fmtNum(Math.max(0, g.headroomGiB), 0)}G</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          ${(() => {
            const linksHtml = buildCrossLinksHtml(model);
            return linksHtml
              ? `<div class="sqx-dt-card" style="margin-top:12px;"><div class="sqx-dt-section-label" style="margin-bottom:4px;">跨模块实战联动</div>${linksHtml}</div>`
              : '';
          })()}
        `;
      } else if (st.inspectorTab === 'spec') {
        const savedNote = (prog.notes && prog.notes[model.key]) || '';
        tabBody = `
          ${buildSpotlightHtml(model, est)}
          <div class="sqx-dt-card" style="margin-bottom:12px;">
            <div class="sqx-dt-section-label">核心架构规格参数</div>
            <table class="sqx-dt-spec-table">
              <tbody>
                <tr><th>模型标识</th><td class="font-mono">${esc(model.key)}</td></tr>
                <tr><th>研发机构</th><td>${esc(model.company || '—')} (${esc(model.date || '—')})</td></tr>
                <tr><th>解码范式</th><td>${esc(model.decoderZh || model.decoder || '—')}</td></tr>
                <tr><th>注意力机制</th><td>${esc(model.attention || '—')}</td></tr>
                <tr><th>层混合结构</th><td>${esc(model.layerMix || '—')}</td></tr>
                <tr><th>参数规模</th><td class="font-mono">总 ${esc(model.total || '—')} · 激活 ${esc(model.active || '—')}</td></tr>
                <tr><th>上下文窗口</th><td class="font-mono">${esc(formatModelCtx(model))}</td></tr>
                <tr><th>单 Token KV</th><td class="font-mono">${esc(model.kv || '—')} (${esc(model.kvRating || '—')})</td></tr>
              </tbody>
            </table>
          </div>

          <div class="sqx-dt-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <span class="sqx-dt-section-label" style="margin:0;">本地离线工程笔记（自动持久化）</span>
              <span class="sqx-dt-note-status" data-slot="note-status">${esc(st.noteSavedLabel)}</span>
            </div>
            <textarea class="sqx-dt-notes-area" data-wb-note placeholder="记录你对 ${esc(model.name)} 的架构拆解要点、部署实测吞吐或面试追问要点…">${esc(savedNote)}</textarea>
          </div>
          ${(() => {
            const linksHtml = buildCrossLinksHtml(model);
            return linksHtml
              ? `<div class="sqx-dt-card" style="margin-top:12px;"><div class="sqx-dt-section-label" style="margin-bottom:4px;">关联算子与面经直达</div>${linksHtml}</div>`
              : '';
          })()}
        `;
      } else {
        const modelB = getModelSafe(st.compareModelKey);
        const estB = getVramSafe(modelB.key);
        const activeBlockId = st.hoveredBlockId || st.selectedBlockId;
        const blocksA = Array.isArray(model.blocks) ? model.blocks : [];
        const blocksB = Array.isArray(modelB.blocks) ? modelB.blocks : [];
        const aLessKv = (Number(model.kvKiB) || Infinity) < (Number(modelB.kvKiB) || Infinity);
        const bLessKv = (Number(modelB.kvKiB) || Infinity) < (Number(model.kvKiB) || Infinity);
        const aLessVram = (Number(est.totalGiB) || Infinity) < (Number(estB.totalGiB) || Infinity);
        const bLessVram = (Number(estB.totalGiB) || Infinity) < (Number(est.totalGiB) || Infinity);

        tabBody = `
          <div class="sqx-dt-card" style="margin-bottom:12px;">
            <div class="sqx-dt-section-label">选择同屏对照模型（右侧 B）</div>
            <select class="sqx-dt-cmp-select" data-cmp-select>
              ${allModels
                .map(
                  (m) => `<option value="${esc(m.key)}"${m.key === modelB.key ? ' selected' : ''}>${esc(m.name)} (${esc(m.company || '')} · ${esc(m.total || '')})</option>`
                )
                .join('')}
            </select>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;">
              ${flagships
                .filter((f) => f.key !== model.key)
                .slice(0, 4)
                .map(
                  (f) => `<button type="button" class="sqx-dt-flag-chip${f.key === modelB.key ? ' is-active' : ''}" data-cmp-quick="${esc(f.key)}">${esc(f.name)}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="sqx-dt-card">
            <div class="sqx-dt-section-label">同口径指标与 5 层结构对照</div>
            <table class="sqx-dt-cmp-table">
              <thead>
                <tr>
                  <th style="width:76px;">维度</th>
                  <th><span class="sqx-dt-dot" style="display:inline-block;background:${esc(model.companyHex || '#0071e3')};margin-right:4px;"></span>${esc(model.name)}</th>
                  <th><span class="sqx-dt-dot" style="display:inline-block;background:${esc(modelB.companyHex || '#7048d6')};margin-right:4px;"></span>${esc(modelB.name)}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style="color:var(--n-ink-3);">总 / 激活</td>
                  <td class="font-mono">${esc(model.total || '—')} / ${esc(model.active || '—')}</td>
                  <td class="font-mono">${esc(modelB.total || '—')} / ${esc(modelB.active || '—')}</td>
                </tr>
                <tr>
                  <td style="color:var(--n-ink-3);">注意力</td>
                  <td>${esc(model.attention || '—')}</td>
                  <td>${esc(modelB.attention || '—')}</td>
                </tr>
                <tr>
                  <td style="color:var(--n-ink-3);">上下文</td>
                  <td class="font-mono">${esc(formatModelCtx(model))}</td>
                  <td class="font-mono">${esc(formatModelCtx(modelB))}</td>
                </tr>
                <tr>
                  <td style="color:var(--n-ink-3);">KV / tok</td>
                  <td class="font-mono">${esc(model.kv || '—')}${aLessKv ? '<span class="sqx-dt-win-tag">更省</span>' : ''}</td>
                  <td class="font-mono">${esc(modelB.kv || '—')}${bLessKv ? '<span class="sqx-dt-win-tag">更省</span>' : ''}</td>
                </tr>
                <tr>
                  <td style="color:var(--n-ink-3);">当前显存</td>
                  <td class="font-mono">${fmtNum(est.totalGiB, 1)} GiB${aLessVram ? '<span class="sqx-dt-win-tag">更轻</span>' : ''}</td>
                  <td class="font-mono">${fmtNum(estB.totalGiB, 1)} GiB${bLessVram ? '<span class="sqx-dt-win-tag">更轻</span>' : ''}</td>
                </tr>
                ${blocksA
                  .map((ba, idx) => {
                    const bb = blocksB.find((x) => x.id === ba.id) || blocksB[idx] || {};
                    return `
                      <tr data-cmp-block="${esc(ba.id)}" class="${ba.id === activeBlockId ? 'is-block-focus' : ''}">
                        <td class="font-mono" style="color:var(--n-ink-3);font-size:10.5px;">${esc((ba.tag || ba.id).toUpperCase())}</td>
                        <td>${esc(ba.mechanism || '—')} <span class="font-mono" style="color:var(--n-ink-3);">(${ba.vramSharePct || 0}%)</span></td>
                        <td>${esc(bb.mechanism || '—')} <span class="font-mono" style="color:var(--n-ink-3);">(${bb.vramSharePct || 0}%)</span></td>
                      </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);">
          <div class="sqx-dt-seg" data-seg-id="wb-inspector" role="tablist">
            <button type="button" class="sqx-dt-seg-btn${st.inspectorTab === 'vram' ? ' is-active' : ''}" data-ins-tab="vram" role="tab">显存联动演算</button>
            <button type="button" class="sqx-dt-seg-btn${st.inspectorTab === 'spec' ? ' is-active' : ''}" data-ins-tab="spec" role="tab">参数与笔记</button>
            <button type="button" class="sqx-dt-seg-btn${st.inspectorTab === 'compare' ? ' is-active' : ''}" data-ins-tab="compare" role="tab">同屏对照</button>
          </div>
          <span class="font-mono" style="font-size:11px;color:var(--n-ink-3);" data-slot="wb-ins-meta">${formatContext(ctxTokens)} · B=${st.vramBatch}</span>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll">${tabBody}</div>
      `;
      hydrateSlidingSegs(rightPane);

      /* 绑定笔记自动保存 */
      const noteEl = rightPane.querySelector('[data-wb-note]');
      if (noteEl) {
        const persistNote = () => {
          if (api && typeof api.saveNote === 'function') {
            api.saveNote(model.key, noteEl.value);
          }
          const now = new Date();
          const hh = String(now.getHours()).padStart(2, '0');
          const mm = String(now.getMinutes()).padStart(2, '0');
          st.noteSavedLabel = `已离线保存 ${hh}:${mm}`;
          const statusEl = rightPane.querySelector('[data-slot="note-status"]');
          if (statusEl) statusEl.textContent = st.noteSavedLabel;
        };
        noteEl.addEventListener('input', () => {
          clearTimeout(st.noteSaveTimer);
          st.noteSaveTimer = setTimeout(persistNote, 360);
        });
        noteEl.addEventListener('blur', () => {
          clearTimeout(st.noteSaveTimer);
          persistNote();
        });
      }

      const cmpSelect = rightPane.querySelector('[data-cmp-select]');
      if (cmpSelect) {
        cmpSelect.addEventListener('change', () => {
          st.compareModelKey = cmpSelect.value;
          haptic('tick');
          renderWorkbenchInspector();
        });
      }
    }

    /* ========================================================================
       模式 2：显存与带宽演算台 (vram)
       ======================================================================== */
    function renderVramStudio() {
      const model = getModelSafe(st.modelKey);
      const est = getVramSafe(model.key);
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;
      const blocks = Array.isArray(model.blocks) ? model.blocks : [];

      leftPane.innerHTML = `
        <div class="sqx-dt-pane-head">
          <div>
            <div style="font-size:14px;font-weight:700;color:var(--n-ink-1);">显存与带宽实时演算台</div>
            <div style="font-size:11.5px;color:var(--n-ink-3);">精确建模权重、KV Cache（含 MLA/GQA 压缩）与激活开销</div>
          </div>
          <select class="sqx-dt-cmp-select" style="width:210px;" data-vram-model-select>
            ${allModels
              .map(
                (m) => {
                  const tot = String(m.total || '').trim();
                  const label = tot && !String(m.name || '').includes(tot) ? `${m.name} (${tot})` : m.name;
                  return `<option value="${esc(m.key)}"${m.key === model.key ? ' selected' : ''}>${esc(label)}</option>`;
                }
              )
              .join('')}
          </select>
        </div>

        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-flagships" style="margin-bottom:14px;">
            ${flagships
              .map(
                (fm) => `
                <button type="button" class="sqx-dt-flag-chip${fm.key === model.key ? ' is-active' : ''}" style="--chip-hex:${esc(fm.companyHex || '#0071e3')};" data-vram-pick-model="${esc(fm.key)}">
                  <span class="sqx-dt-dot" style="background:${esc(fm.companyHex || '#0071e3')};"></span>
                  <span>${esc(fm.name)}</span>
                </button>`
              )
              .join('')}
          </div>

          <div class="sqx-dt-card" style="margin-bottom:14px;">
            <div class="sqx-dt-vram-hero">
              <div>
                <div class="sqx-dt-section-label" style="margin-bottom:2px;">预估总显存占用</div>
                <div class="sqx-dt-vram-total" data-slot="vram-total-num">${fmtNum(est.totalGiB, 1)}<span class="sqx-dt-vram-unit">GiB</span></div>
              </div>
              <div style="text-align:right;">
                <div class="sqx-dt-pill font-mono">单 Token KV：${fmtNum(est.kvPerTokKiB, 1)} KiB</div>
                <div style="font-size:11px;color:var(--n-ink-3);margin-top:4px;">${esc(model.attention || '')} · 激活 ${esc(model.active || '—')}</div>
              </div>
            </div>

            <div class="sqx-dt-vram-bar" style="height:16px;border-radius:8px;">
              <div class="sqx-dt-vram-seg is-weight" data-slot="vram-seg-w" style="width:${clamp(est.weightPct, 1, 100)}%;"></div>
              <div class="sqx-dt-vram-seg is-kv" data-slot="vram-seg-kv" style="width:${clamp(est.kvPct, 1, 100)}%;"></div>
              <div class="sqx-dt-vram-seg is-act" data-slot="vram-seg-act" style="width:${clamp(est.actPct, 1, 100)}%;"></div>
            </div>

            <div class="sqx-dt-vram-legend">
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head"><span class="sqx-dt-dot sqx-dt-dot-weight"></span>模型权重</div>
                <div class="sqx-dt-legend-val" data-slot="vram-leg-w">${fmtNum(est.weightGiB, 1)} GiB <span style="font-weight:400;font-size:11px;color:var(--n-ink-3);">(${Math.round(est.weightPct || 0)}%)</span></div>
              </div>
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head"><span class="sqx-dt-dot" style="background:var(--n-accent);"></span>KV Cache</div>
                <div class="sqx-dt-legend-val" data-slot="vram-leg-kv">${fmtNum(est.kvGiB, 1)} GiB <span style="font-weight:400;font-size:11px;color:var(--n-ink-3);">(${Math.round(est.kvPct || 0)}%)</span></div>
              </div>
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head"><span class="sqx-dt-dot" style="background:var(--co-anthropic);"></span>激活与缓冲</div>
                <div class="sqx-dt-legend-val" data-slot="vram-leg-act">${fmtNum(est.actGiB, 1)} GiB <span style="font-weight:400;font-size:11px;color:var(--n-ink-3);">(${Math.round(est.actPct || 0)}%)</span></div>
              </div>
            </div>

            <div class="sqx-dt-slider-row">
              <div class="sqx-dt-slider-label">
                <span>上下文窗口长度 (Context Length)</span>
                <span class="sqx-dt-slider-val" data-slot="vram-ctx-label">${formatContext(ctxTokens)} (${ctxTokens.toLocaleString()} tokens)</span>
              </div>
              <input type="range" class="sqx-dt-range" data-vram-ctx min="0" max="${CONTEXT_STEPS.length - 1}" step="1" value="${st.vramCtxIdx}" />
              ${renderContextTicksHtml(st.vramCtxIdx)}
            </div>

            <div class="sqx-dt-slider-row">
              <div class="sqx-dt-slider-label">
                <span>并发批次大小 (Batch Size)</span>
                <span class="sqx-dt-slider-val" data-slot="vram-batch-label">${st.vramBatch} 路并发</span>
              </div>
              <input type="range" class="sqx-dt-range" data-vram-batch-slider min="0" max="${BATCH_STEPS.length - 1}" step="1" value="${getBatchStepIdx(st.vramBatch)}" />
              ${renderBatchTicksHtml(st.vramBatch)}
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <div class="sqx-dt-section-label">权重量化精度 (Weight)</div>
                <div class="sqx-dt-seg" data-seg-id="vram-wbits" style="width:100%;">
                  ${[
                    { bits: 16, lbl: 'BF16 (16b)' },
                    { bits: 8, lbl: 'FP8 (8b)' },
                    { bits: 4, lbl: 'INT4 (4b)' },
                  ]
                    .map(
                      (o) => `<button type="button" class="sqx-dt-seg-btn${st.vramWeightBits === o.bits ? ' is-active' : ''}" style="flex:1;" data-vram-wbits="${o.bits}">${o.lbl}</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div>
                <div class="sqx-dt-section-label">KV 缓存精度 (KV Cache)</div>
                <div class="sqx-dt-seg" data-seg-id="vram-kvbits" style="width:100%;">
                  ${[
                    { bits: 16, lbl: 'BF16 (16b)' },
                    { bits: 8, lbl: 'FP8 (8b)' },
                  ]
                    .map(
                      (o) => `<button type="button" class="sqx-dt-seg-btn${st.vramKvBits === o.bits ? ' is-active' : ''}" style="flex:1;" data-vram-kvbits="${o.bits}">${o.lbl}</button>`
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>

          <div class="sqx-dt-card">
            <div class="sqx-dt-section-label">架构层级显存归因</div>
            <div style="display:flex;flex-direction:column;gap:8px;" data-slot="vram-layer-list">
              ${blocks
                .map((b) => {
                  const share = ((Number(est.totalGiB) || 0) * (Number(b.vramSharePct) || 0)) / 100;
                  return `
                    <div style="display:grid;grid-template-columns:72px minmax(0,1fr) 110px;align-items:center;gap:10px;">
                      <span class="sqx-dt-block-pill">${esc((b.tag || b.id).toUpperCase())}</span>
                      <div style="min-width:0;">
                        <div style="font-size:12px;font-weight:600;color:var(--n-ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(b.name)} · <span style="font-weight:400;color:var(--n-ink-3);">${esc(b.mechanism || '')}</span></div>
                        <div class="sqx-dt-mini-track" style="width:100%;margin-top:4px;"><div class="sqx-dt-mini-fill" style="width:${clamp(b.vramSharePct || 0, 2, 100)}%;background:${esc(model.companyHex || '#0071e3')};"></div></div>
                      </div>
                      <span class="font-mono" style="text-align:right;font-size:11.5px;color:var(--n-ink-2);">${fmtNum(share, 1)}G (${b.vramSharePct || 0}%)</span>
                    </div>`;
                })
                .join('')}
            </div>
          </div>
        </div>
      `;

      st.vramDisplayedGiB = Number(est.totalGiB) || 0;
      hydrateSlidingSegs(leftPane);
      renderVramStudioRight(model, est);

      const sel = leftPane.querySelector('[data-vram-model-select]');
      if (sel) {
        sel.addEventListener('change', () => {
          st.modelKey = sel.value;
          haptic('tick');
          renderAll();
        });
      }
    }

    function renderVramStudioRight(model, est) {
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;
      const stressPoints = [4096, 16384, 32768, 65536, 131072, 262144, 1048576];
      const stressRows = stressPoints.map((tk) => {
        const sEst = getVramSafe(model.key, { contextTokens: tk });
        const h100 = (sEst.gpus || []).find((g) => /H100/i.test(g.name)) || (sEst.gpus || [])[0];
        return { tk, sEst, h100 };
      });

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);">
          <div>
            <div style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">多卡集群可行性与带宽矩阵</div>
            <div style="font-size:11px;color:var(--n-ink-3);">覆盖 4090 / A100 / H100 / H200 解码吞吐与显存安全余量</div>
          </div>
          <button type="button" class="sqx-dt-tool-btn" data-action="goto-workbench" style="color:var(--n-accent);">返回解剖工作台 →</button>
        </div>

        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-card" style="margin-bottom:14px;">
            <table class="sqx-dt-gpu-table">
              <thead>
                <tr>
                  <th>GPU 型号</th>
                  <th>单卡显存</th>
                  <th>最低卡数</th>
                  <th>估算吞吐</th>
                  <th>显存余量</th>
                  <th>状态</th>
                </tr>
              </thead>
              <tbody>
                ${(est.gpus || [])
                  .map((g) => {
                    const totalPool = Math.max(1, (Number(g.minCards) || 1) * (Number(g.vramGB) || 1));
                    const utilPct = clamp(((Number(est.totalGiB) || 0) / totalPool) * 100, 4, 100);
                    const chipCls = g.minCards <= 1 ? 'is-ok' : g.minCards <= 8 ? 'is-multi' : 'is-heavy';
                    const chipText = g.minCards <= 1 ? '单卡直跑' : g.minCards <= 8 ? `${g.minCards}卡张量并行` : '跨机集群';
                    return `
                      <tr>
                        <td>
                          <div style="font-weight:650;color:var(--n-ink-1);">${esc(g.name)}</div>
                          <div class="sqx-dt-mini-track" style="width:92px;margin-top:4px;"><div class="sqx-dt-mini-fill" style="width:${utilPct.toFixed(0)}%;background:${g.minCards <= 1 ? 'var(--n-green)' : 'var(--n-accent)'};"></div></div>
                        </td>
                        <td class="font-mono">${esc(g.vramGB)} GB</td>
                        <td class="font-mono" style="font-weight:700;">${esc(g.minCards)}×</td>
                        <td class="font-mono">${fmtNum(g.tokPerSec, 0)} tok/s</td>
                        <td class="font-mono" style="color:${g.headroomGiB >= 0 ? 'var(--n-green)' : 'var(--n-red)'};">+${fmtNum(Math.max(0, g.headroomGiB), 1)} GiB</td>
                        <td><span class="sqx-dt-status-chip ${chipCls}">${chipText}</span></td>
                      </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>

          <div class="sqx-dt-card">
            <div class="sqx-dt-section-label">上下文长度压力曲线（固定 B=${st.vramBatch} · W${st.vramWeightBits}/KV${st.vramKvBits}）</div>
            <table class="sqx-dt-gpu-table">
              <thead>
                <tr>
                  <th>Context</th>
                  <th>总显存</th>
                  <th>KV Cache</th>
                  <th>KV 占比</th>
                  <th>H100 需卡</th>
                </tr>
              </thead>
              <tbody>
                ${stressRows
                  .map(
                    (row) => `
                    <tr class="sqx-dt-stress-row${row.tk === ctxTokens ? ' is-current' : ''}">
                      <td class="font-mono">${formatContext(row.tk)}</td>
                      <td class="font-mono">${fmtNum(row.sEst.totalGiB, 1)} GiB</td>
                      <td class="font-mono">${fmtNum(row.sEst.kvGiB, 1)} GiB</td>
                      <td class="font-mono">${Math.round(row.sEst.kvPct || 0)}%</td>
                      <td class="font-mono">${row.h100 ? row.h100.minCards + '×' : '—'}</td>
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    /* 拖拽滑杆时原位热更新数值，绝不销毁 <input type="range"> 导致拖动手势中断 */
    function patchWorkbenchVramLive() {
      const model = getModelSafe(st.modelKey);
      const est = getVramSafe(model.key);
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;

      const totalEl = rightPane.querySelector('[data-slot="wb-vram-total"]');
      if (totalEl) totalEl.innerHTML = `${fmtNum(est.totalGiB, 1)} <small style="font-size:11px;font-weight:500;color:var(--n-ink-3);">GiB</small>`;
      const segW = rightPane.querySelector('[data-slot="wb-seg-w"]');
      const segKv = rightPane.querySelector('[data-slot="wb-seg-kv"]');
      const segAct = rightPane.querySelector('[data-slot="wb-seg-act"]');
      if (segW) segW.style.width = `${clamp(est.weightPct, 1, 100)}%`;
      if (segKv) segKv.style.width = `${clamp(est.kvPct, 1, 100)}%`;
      if (segAct) segAct.style.width = `${clamp(est.actPct, 1, 100)}%`;

      const legW = rightPane.querySelector('[data-slot="wb-leg-w"]');
      const legKv = rightPane.querySelector('[data-slot="wb-leg-kv"]');
      const legAct = rightPane.querySelector('[data-slot="wb-leg-act"]');
      if (legW) legW.innerHTML = `${fmtNum(est.weightGiB, 1)}G <small style="font-weight:400;color:var(--n-ink-3);">${Math.round(est.weightPct || 0)}%</small>`;
      if (legKv) legKv.innerHTML = `${fmtNum(est.kvGiB, 1)}G <small style="font-weight:400;color:var(--n-ink-3);">${Math.round(est.kvPct || 0)}%</small>`;
      if (legAct) legAct.innerHTML = `${fmtNum(est.actGiB, 1)}G <small style="font-weight:400;color:var(--n-ink-3);">${Math.round(est.actPct || 0)}%</small>`;

      const ctxLbl = rightPane.querySelector('[data-slot="wb-ctx-label"]');
      if (ctxLbl) ctxLbl.textContent = `${formatContext(ctxTokens)} tokens`;
      const metaEl = rightPane.querySelector('[data-slot="wb-ins-meta"]');
      if (metaEl) metaEl.textContent = `${formatContext(ctxTokens)} · B=${st.vramBatch}`;

      const ticks = rightPane.querySelectorAll('[data-vram-ctx-tick]');
      for (let i = 0; i < ticks.length; i++) {
        ticks[i].classList.toggle('is-active', Number(ticks[i].getAttribute('data-vram-ctx-tick')) === st.vramCtxIdx);
      }

      const gpuBody = rightPane.querySelector('[data-slot="wb-gpu-tbody"]');
      if (gpuBody) {
        gpuBody.innerHTML = (est.gpus || [])
          .slice(0, 4)
          .map(
            (g) => `
            <tr>
              <td style="font-weight:600;">${esc(g.name)}</td>
              <td class="font-mono">${esc(g.minCards)}×</td>
              <td class="font-mono">${fmtNum(g.tokPerSec, 0)} tok/s</td>
              <td class="font-mono" style="color:${g.headroomGiB >= 0 ? 'var(--n-green)' : 'var(--n-red)'};">+${fmtNum(Math.max(0, g.headroomGiB), 0)}G</td>
            </tr>`
          )
          .join('');
      }
      patchWorkbenchLiveHover();
    }

    function patchVramStudioLive() {
      const model = getModelSafe(st.modelKey);
      const est = getVramSafe(model.key);
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;
      const blocks = Array.isArray(model.blocks) ? model.blocks : [];

      const totalEl = leftPane.querySelector('[data-slot="vram-total-num"]');
      const targetGiB = Number(est.totalGiB) || 0;
      if (totalEl) {
        if (st.vramSpring && typeof st.vramSpring.stop === 'function') st.vramSpring.stop();
        if (root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function' && st.vramDisplayedGiB != null) {
          st.vramSpring = root.SQX_SPRING.createSpring({
            value: st.vramDisplayedGiB,
            stiffness: 320,
            damping: 30,
            mass: 1,
            onUpdate: (v) => {
              st.vramDisplayedGiB = v;
              if (totalEl && document.body.contains(totalEl)) {
                totalEl.innerHTML = `${fmtNum(v, 1)}<span class="sqx-dt-vram-unit">GiB</span>`;
              }
            },
            onRest: () => {
              st.vramDisplayedGiB = targetGiB;
              if (totalEl && document.body.contains(totalEl)) {
                totalEl.innerHTML = `${fmtNum(targetGiB, 1)}<span class="sqx-dt-vram-unit">GiB</span>`;
              }
            },
          });
          st.vramSpring.setTarget(targetGiB);
        } else {
          st.vramDisplayedGiB = targetGiB;
          totalEl.innerHTML = `${fmtNum(targetGiB, 1)}<span class="sqx-dt-vram-unit">GiB</span>`;
        }
      }

      const segW = leftPane.querySelector('[data-slot="vram-seg-w"]');
      const segKv = leftPane.querySelector('[data-slot="vram-seg-kv"]');
      const segAct = leftPane.querySelector('[data-slot="vram-seg-act"]');
      if (segW) segW.style.width = `${clamp(est.weightPct, 1, 100)}%`;
      if (segKv) segKv.style.width = `${clamp(est.kvPct, 1, 100)}%`;
      if (segAct) segAct.style.width = `${clamp(est.actPct, 1, 100)}%`;

      const legW = leftPane.querySelector('[data-slot="vram-leg-w"]');
      const legKv = leftPane.querySelector('[data-slot="vram-leg-kv"]');
      const legAct = leftPane.querySelector('[data-slot="vram-leg-act"]');
      if (legW) legW.innerHTML = `${fmtNum(est.weightGiB, 1)} GiB <span style="font-weight:400;font-size:11px;color:var(--n-ink-3);">(${Math.round(est.weightPct || 0)}%)</span>`;
      if (legKv) legKv.innerHTML = `${fmtNum(est.kvGiB, 1)} GiB <span style="font-weight:400;font-size:11px;color:var(--n-ink-3);">(${Math.round(est.kvPct || 0)}%)</span>`;
      if (legAct) legAct.innerHTML = `${fmtNum(est.actGiB, 1)} GiB <span style="font-weight:400;font-size:11px;color:var(--n-ink-3);">(${Math.round(est.actPct || 0)}%)</span>`;

      const ctxLbl = leftPane.querySelector('[data-slot="vram-ctx-label"]');
      if (ctxLbl) ctxLbl.textContent = `${formatContext(ctxTokens)} (${ctxTokens.toLocaleString()} tokens)`;
      const batchLbl = leftPane.querySelector('[data-slot="vram-batch-label"]');
      if (batchLbl) batchLbl.textContent = `${st.vramBatch} 路并发`;

      const ctxTicks = leftPane.querySelectorAll('[data-vram-ctx-tick]');
      for (let i = 0; i < ctxTicks.length; i++) {
        ctxTicks[i].classList.toggle('is-active', Number(ctxTicks[i].getAttribute('data-vram-ctx-tick')) === st.vramCtxIdx);
      }
      const batchTicks = leftPane.querySelectorAll('[data-vram-batch]');
      for (let i = 0; i < batchTicks.length; i++) {
        batchTicks[i].classList.toggle('is-active', Number(batchTicks[i].getAttribute('data-vram-batch')) === st.vramBatch);
      }

      const layerList = leftPane.querySelector('[data-slot="vram-layer-list"]');
      if (layerList) {
        layerList.innerHTML = blocks
          .map((b) => {
            const share = ((Number(est.totalGiB) || 0) * (Number(b.vramSharePct) || 0)) / 100;
            return `
              <div style="display:grid;grid-template-columns:72px minmax(0,1fr) 110px;align-items:center;gap:10px;">
                <span class="sqx-dt-block-pill">${esc((b.tag || b.id).toUpperCase())}</span>
                <div style="min-width:0;">
                  <div style="font-size:12px;font-weight:600;color:var(--n-ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(b.name)} · <span style="font-weight:400;color:var(--n-ink-3);">${esc(b.mechanism || '')}</span></div>
                  <div class="sqx-dt-mini-track" style="width:100%;margin-top:4px;"><div class="sqx-dt-mini-fill" style="width:${clamp(b.vramSharePct || 0, 2, 100)}%;background:${esc(model.companyHex || '#0071e3')};"></div></div>
                </div>
                <span class="font-mono" style="text-align:right;font-size:11.5px;color:var(--n-ink-2);">${fmtNum(share, 1)}G (${b.vramSharePct || 0}%)</span>
              </div>`;
          })
          .join('');
      }

      renderVramStudioRight(model, est);
    }

    /* ========================================================================
       模式 3：算子手撕精炼台 (arena)
       ======================================================================== */
    function getOperatorCode(op) {
      if (!op) return '';
      if (st.opCodeDrafts[op.slug] != null) return st.opCodeDrafts[op.slug];
      const prog = getProgressSafe();
      const persisted = prog.notes && prog.notes[`arena_draft:${op.slug}`];
      if (typeof persisted === 'string' && persisted.length) {
        st.opCodeDrafts[op.slug] = persisted;
        return persisted;
      }
      return op.starterCode || '# 在此编写算子实现\n';
    }

    function renderArena() {
      const prog = getProgressSafe();
      const masteredSet = new Set(prog.masteredIds || []);
      const ql = st.opSearch.trim().toLowerCase();
      const filteredOps = operators.filter((op) => {
        if (st.opDiffFilter !== 'all' && op.difficulty !== st.opDiffFilter) return false;
        if (!ql) return true;
        return (
          (op.title || '').toLowerCase().includes(ql) ||
          (op.subtitle || '').toLowerCase().includes(ql) ||
          (op.slug || '').toLowerCase().includes(ql)
        );
      });

      const activeOp =
        operators.find((o) => o.slug === st.opSlug) ||
        filteredOps[0] ||
        operators[0] ||
        null;
      if (activeOp) st.opSlug = activeOp.slug;

      const masteredOpsCount = operators.filter((o) => masteredSet.has(`op-${o.slug}`)).length;

      leftPane.innerHTML = `
        <div class="sqx-dt-wb-controls">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">算子手撕题单 (${operators.length})</span>
            <span class="sqx-dt-pill font-mono">已掌握 ${masteredOpsCount}/${operators.length}</span>
          </div>
          <div class="sqx-dt-model-search-wrap">
            <span class="sqx-dt-input-icon">${ICONS.search}</span>
            <input type="text" class="sqx-dt-input" data-op-search value="${esc(st.opSearch)}" placeholder="按算子名或英文标识筛选（如 MLA、RoPE、RMSNorm）…" autocomplete="off" />
          </div>
          <div class="sqx-dt-seg" data-seg-id="op-diff" style="width:100%;">
            ${[
              { id: 'all', lbl: `全部 (${operators.length})` },
              { id: 'easy', lbl: '基础' },
              { id: 'medium', lbl: '进阶' },
              { id: 'hard', lbl: '深水' },
            ]
              .map(
                (f) => `<button type="button" class="sqx-dt-seg-btn${st.opDiffFilter === f.id ? ' is-active' : ''}" style="flex:1;" data-op-diff="${f.id}">${f.lbl}</button>`
              )
              .join('')}
          </div>
        </div>

        <div class="sqx-dt-op-list sqx-dt-scroll">
          ${filteredOps
            .map((op) => {
              const isAct = activeOp && op.slug === activeOp.slug;
              const isDone = masteredSet.has(`op-${op.slug}`);
              const dCls = op.difficulty === 'hard' ? 'is-hard' : op.difficulty === 'medium' ? 'is-medium' : 'is-easy';
              const dTxt = op.difficulty === 'hard' ? '深水' : op.difficulty === 'medium' ? '进阶' : '基础';
              return `
                <button type="button" class="sqx-dt-op-row${isAct ? ' is-active' : ''}" data-op-pick="${esc(op.slug)}">
                  <span class="sqx-dt-op-no">${isDone ? '<span style="color:var(--n-green);">✓</span>' : '#' + String(op.no || '').padStart(2, '0')}</span>
                  <div style="min-width:0;">
                    <div class="sqx-dt-op-title">${esc(op.title)}</div>
                    <div class="sqx-dt-op-sub">${esc(op.subtitle || op.slug)}</div>
                  </div>
                  <div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;">
                    <span class="sqx-dt-diff-pill ${dCls}">${dTxt}</span>
                    <span class="font-mono" style="font-size:10px;color:var(--n-ink-4);">${esc(op.estMins || 15)}m</span>
                  </div>
                </button>`;
            })
            .join('')}
        </div>
      `;

      /* 绑定左栏搜索（保持输入焦点） */
      const opSearchEl = leftPane.querySelector('[data-op-search]');
      if (opSearchEl) {
        opSearchEl.addEventListener('input', () => {
          st.opSearch = opSearchEl.value;
          const pos = opSearchEl.selectionStart;
          renderArena();
          const nextEl = leftPane.querySelector('[data-op-search]');
          if (nextEl) {
            nextEl.focus();
            try {
              nextEl.setSelectionRange(pos, pos);
            } catch (_err) {
              /* ignore */
            }
          }
        });
      }

      hydrateSlidingSegs(leftPane);
      renderArenaDetail();
    }

    function renderArenaDetail() {
      const prog = getProgressSafe();
      const masteredSet = new Set(prog.masteredIds || []);
      const activeOp = operators.find((o) => o.slug === st.opSlug) || operators[0] || null;
      if (!activeOp) {
        rightPane.innerHTML = '<div style="padding:32px;color:var(--n-ink-3);">暂无算子数据</div>';
        return;
      }
      st.opSlug = activeOp.slug;

      const isMastered = masteredSet.has(`op-${activeOp.slug}`);
      const formulas = Array.isArray(activeOp.formulas) ? activeOp.formulas : [];
      const contracts = Array.isArray(activeOp.tensorContract) ? activeOp.tensorContract : [];
      const hints = Array.isArray(activeOp.hints) ? activeOp.hints : [];
      const kernelDiffs = Array.isArray(activeOp.kernelDiffs) ? activeOp.kernelDiffs : [];
      const revealedCount = st.opHintsRevealed[activeOp.slug] || 0;
      const codeVal = getOperatorCode(activeOp);
      const lineCount = codeVal.split('\n').length;
      const gutterStr = Array.from({ length: Math.max(lineCount, 12) }, (_, i) => String(i + 1)).join('\n');

      let specHtml = '';
      if (st.opSpecTab === 'contract') {
        specHtml = `
          <p style="margin:0 0 10px;font-size:12.5px;line-height:1.6;color:var(--n-ink-2);">${renderMathInline(activeOp.problemDesc || '')}</p>
          ${formulas.length ? `
            <div class="sqx-dt-section-label">核心数学定义</div>
            <div class="sqx-dt-formula-box" style="margin-bottom:10px;">
              ${formulas.map((f) => `<div style="margin:4px 0;">${renderMathBlock(f)}</div>`).join('')}
            </div>
          ` : ''}
          ${contracts.length ? `
            <div class="sqx-dt-section-label">张量接口契约 (Tensor Contract)</div>
            <table class="sqx-dt-contract-table">
              <thead><tr><th style="width:92px;">参数 / 返回</th><th style="width:140px;">张量形状</th><th>语义与约束</th></tr></thead>
              <tbody>
                ${contracts
                  .map((c) => {
                    if (typeof c === 'string') {
                      return `<tr><td colspan="3" class="font-mono">${esc(c)}</td></tr>`;
                    }
                    return `
                      <tr>
                        <td class="font-mono" style="font-weight:600;color:var(--n-ink-1);">${esc(c.name || '')}</td>
                        <td class="font-mono" style="color:var(--n-accent);">${esc(c.shape || '')}</td>
                        <td style="color:var(--n-ink-2);">${renderMathInline(c.desc || '')}</td>
                      </tr>`;
                  })
                  .join('')}
              </tbody>
            </table>
          ` : ''}
        `;
      } else if (st.opSpecTab === 'hints') {
        const shownHints = hints.slice(0, revealedCount);
        specHtml = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
            <span style="font-size:12px;color:var(--n-ink-2);">逐条解锁关键实现提示（已显示 ${shownHints.length} / ${hints.length}）</span>
            <div style="display:flex;gap:6px;">
              ${revealedCount < hints.length ? `<button type="button" class="sqx-dt-btn" data-op-hint-next>显示下一条提示</button>` : ''}
              ${revealedCount < hints.length ? `<button type="button" class="sqx-dt-btn" data-op-hint-all>展开全部</button>` : ''}
              ${revealedCount > 0 ? `<button type="button" class="sqx-dt-btn" data-op-hint-hide>收起</button>` : ''}
            </div>
          </div>
          ${shownHints.length
            ? shownHints
                .map(
                  (h, idx) => `
                  <div class="sqx-dt-hint-item">
                    <strong style="color:var(--n-accent);margin-right:6px;">提示 0${idx + 1}</strong>
                    ${renderMathInline(h)}
                  </div>`
                )
                .join('')
            : `<div class="sqx-dt-card" style="text-align:center;color:var(--n-ink-3);padding:24px;">先尝试在下方草稿板独立推导张量维度与掩码逻辑；卡壳时点击「显示下一条提示」防剧透解锁。</div>`}
        `;
      } else {
        specHtml = kernelDiffs.length
          ? kernelDiffs
              .map((kd) => {
                if (typeof kd === 'string') {
                  return `<div class="sqx-dt-kernel-card">${renderMathInline(kd)}</div>`;
                }
                return `
                  <div class="sqx-dt-kernel-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                      <div style="display:flex;align-items:center;gap:7px;">
                        ${kd.tag ? `<span class="sqx-dt-pill" style="background:var(--n-accent-soft);color:var(--n-accent);border-color:transparent;">${esc(kd.tag)}</span>` : ''}
                        <strong style="font-size:12.5px;color:var(--n-ink-1);">${esc(kd.title || kd.label || '')}</strong>
                      </div>
                      ${kd.gain ? `<span class="sqx-dt-status-chip is-ok">${esc(kd.gain)}</span>` : ''}
                    </div>
                    <div class="sqx-dt-kernel-grid">
                      <div class="sqx-dt-kernel-col"><strong>教学版 PyTorch 实现</strong>${renderMathInline(kd.teaching || kd.desc || '')}</div>
                      <div class="sqx-dt-kernel-col"><strong>工业级 CUDA / Triton 内核</strong>${renderMathInline(kd.production || '')}</div>
                    </div>
                  </div>`;
              })
              .join('')
          : '<div class="sqx-dt-card" style="color:var(--n-ink-3);">该算子暂无额外 CUDA/Triton 内核差异说明。</div>';
      }

      const dCls = activeOp.difficulty === 'hard' ? 'is-hard' : activeOp.difficulty === 'medium' ? 'is-medium' : 'is-easy';
      const dTxt = activeOp.difficulty === 'hard' ? '深水' : activeOp.difficulty === 'medium' ? '进阶' : '基础';
      const justCopied = Date.now() - st.opCopiedAt < 1800;
      const checkReport = st.opCheckResults[activeOp.slug] || null;

      function renderCheckBarHtml(report) {
        if (!report) return '';
        return `
          <div class="sqx-dt-check-bar">
            <div class="sqx-dt-check-head">
              <span class="sqx-dt-check-summary ${report.allOk ? 'is-pass' : 'is-warn'}">
                ${report.allOk
                  ? `${report.passed}/${report.total} 静态契约通过 · 可导出真机跑单测`
                  : `${report.passed}/${report.total} 契约通过 · 发现 ${report.total - report.passed} 项待补全`}
              </span>
              <button type="button" class="sqx-dt-check-close" data-op-check-close title="收起自检条">×</button>
            </div>
            <div class="sqx-dt-check-list">
              ${report.checks
                .map(
                  (c) => `<span class="sqx-dt-check-pill ${c.ok ? 'is-ok' : 'is-fail'}">${c.ok ? '✓' : '✕'} ${esc(c.label)}</span>`
                )
                .join('')}
            </div>
          </div>`;
      }

      rightPane.innerHTML = `
        <div class="sqx-dt-arena-right">
          <div class="sqx-dt-pane-head" style="background:var(--n-bg);flex-wrap:wrap;">
            <div style="min-width:0;">
              <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                <span class="font-mono" style="font-size:12px;font-weight:700;color:var(--n-ink-3);">#${String(activeOp.no || '').padStart(2, '0')}</span>
                <span style="font-size:14px;font-weight:700;color:var(--n-ink-1);">${esc(activeOp.title)}</span>
                <span class="sqx-dt-diff-pill ${dCls}">${dTxt}</span>
                ${activeOp.tier ? `<span class="sqx-dt-pill font-mono">${esc(String(activeOp.tier).toUpperCase())}</span>` : ''}
              </div>
              <div style="margin-top:6px;" class="sqx-dt-seg" data-seg-id="op-spec" role="tablist">
                <button type="button" class="sqx-dt-seg-btn${st.opSpecTab === 'contract' ? ' is-active' : ''}" data-op-tab="contract">张量契约与公式</button>
                <button type="button" class="sqx-dt-seg-btn${st.opSpecTab === 'hints' ? ' is-active' : ''}" data-op-tab="hints">显示关键提示 (${hints.length})</button>
                <button type="button" class="sqx-dt-seg-btn${st.opSpecTab === 'kernel' ? ' is-active' : ''}" data-op-tab="kernel">查看 CUDA/Triton 内核差异</button>
              </div>
            </div>
            <button type="button" class="sqx-dt-btn${isMastered ? ' sqx-dt-fc-btn-ok' : ''}" data-op-toggle-done>
              ${isMastered ? '✓ 已标记掌握' : '标记已掌握'}
            </button>
          </div>

          <div class="sqx-dt-arena-spec sqx-dt-scroll">${specHtml}</div>

          <div class="sqx-dt-editor-wrap">
            <div class="sqx-dt-editor-bar">
              <span class="sqx-dt-editor-title">${esc(activeOp.slug)}.py · 实时高亮草稿板</span>
              <div class="sqx-dt-editor-actions">
                <button type="button" class="sqx-dt-dark-btn is-accent" data-op-check title="离线静态校验函数签名、必选参数、黑盒约束与返回契约 (⌘Enter)">自检契约 ⌘↵</button>
                <button type="button" class="sqx-dt-dark-btn" data-op-reset>重置模板</button>
                <button type="button" class="sqx-dt-dark-btn${justCopied ? ' is-ok' : ''}" data-op-copy>${justCopied ? '已复制 ✓' : '复制代码'}</button>
              </div>
            </div>
            <div class="sqx-dt-code-stage">
              <div class="sqx-dt-gutter" data-slot="op-gutter">${esc(gutterStr)}</div>
              <div class="sqx-dt-editor-layer">
                <pre class="sqx-dt-code-hl" aria-hidden="true" data-slot="op-hl"><code>${highlightPython(codeVal)}</code></pre>
                <textarea class="sqx-dt-code-input" data-op-editor spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">${esc(codeVal)}</textarea>
              </div>
            </div>
            <div data-slot="op-check-host">${renderCheckBarHtml(checkReport)}</div>
            <div class="sqx-dt-editor-foot">
              <span data-slot="op-cursor">Ln 1, Col 1 · ${lineCount} 行</span>
              <span>草稿离线保存 · ⌘↵ 静态契约自检 · Python 3</span>
            </div>
          </div>
        </div>
      `;
      hydrateSlidingSegs(rightPane);

      /* 绑定代码草稿板：实时高亮同步、Tab 缩进、Shift+Tab 反缩进、⌘Enter 契约自检、行号联动 */
      const editor = rightPane.querySelector('[data-op-editor]');
      const hlPre = rightPane.querySelector('[data-slot="op-hl"]');
      const hlCode = hlPre ? hlPre.querySelector('code') : null;
      const gutter = rightPane.querySelector('[data-slot="op-gutter"]');
      const cursorEl = rightPane.querySelector('[data-slot="op-cursor"]');
      const checkHost = rightPane.querySelector('[data-slot="op-check-host"]');

      function executeContractSelfCheck() {
        const currentCode = editor ? editor.value : getOperatorCode(activeOp);
        const rep = runOfflineContractCheck(activeOp, currentCode);
        st.opCheckResults[activeOp.slug] = rep;
        if (checkHost) checkHost.innerHTML = renderCheckBarHtml(rep);
        haptic(rep.allOk ? 'commitOk' : 'tick');
        showToast(
          rep.allOk
            ? `${rep.passed}/${rep.total} 契约自检通过 · 可导出真机跑单测`
            : `${rep.passed}/${rep.total} 契约通过 · 请按下方提示补全`,
          { tone: rep.allOk ? 'ok' : 'review', duration: 2800 }
        );
      }

      const checkBtn = rightPane.querySelector('[data-op-check]');
      if (checkBtn) {
        checkBtn.addEventListener('click', executeContractSelfCheck);
      }

      if (editor) {
        const syncScroll = () => {
          if (gutter) gutter.scrollTop = editor.scrollTop;
          if (hlPre) {
            hlPre.scrollTop = editor.scrollTop;
            hlPre.scrollLeft = editor.scrollLeft;
          }
        };

        const updateEditorMeta = () => {
          const val = editor.value;
          st.opCodeDrafts[activeOp.slug] = val;
          if (hlCode) {
            hlCode.innerHTML = highlightPython(val);
          }
          const lines = val.split('\n');
          if (gutter) {
            gutter.textContent = Array.from({ length: Math.max(lines.length, 12) }, (_, i) => String(i + 1)).join('\n');
          }
          syncScroll();
          if (cursorEl) {
            const before = val.slice(0, editor.selectionStart || 0);
            const parts = before.split('\n');
            cursorEl.textContent = `Ln ${parts.length}, Col ${parts[parts.length - 1].length + 1} · ${lines.length} 行`;
          }
        };

        let saveCodeTimer = null;
        editor.addEventListener('input', () => {
          updateEditorMeta();
          clearTimeout(saveCodeTimer);
          saveCodeTimer = setTimeout(() => {
            if (api && typeof api.saveNote === 'function') {
              api.saveNote(`arena_draft:${activeOp.slug}`, editor.value);
            }
          }, 420);
        });

        editor.addEventListener('scroll', syncScroll);
        editor.addEventListener('keyup', updateEditorMeta);
        editor.addEventListener('click', updateEditorMeta);

        editor.addEventListener('keydown', (e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            executeContractSelfCheck();
            return;
          }
          if (e.key === 'Tab') {
            e.preventDefault();
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            const val = editor.value;

            if (start === end && !e.shiftKey) {
              editor.value = val.slice(0, start) + '    ' + val.slice(end);
              editor.selectionStart = editor.selectionEnd = start + 4;
            } else {
              const lineStart = val.lastIndexOf('\n', start - 1) + 1;
              const block = val.slice(lineStart, end);
              const lines = block.split('\n');
              if (e.shiftKey) {
                let removedFirst = 0;
                let totalRemoved = 0;
                const nextLines = lines.map((ln, idx) => {
                  const m = ln.match(/^( {1,4}|\t)/);
                  if (!m) return ln;
                  const rm = m[0].length;
                  if (idx === 0) removedFirst = rm;
                  totalRemoved += rm;
                  return ln.slice(rm);
                });
                editor.value = val.slice(0, lineStart) + nextLines.join('\n') + val.slice(end);
                editor.selectionStart = Math.max(lineStart, start - removedFirst);
                editor.selectionEnd = Math.max(editor.selectionStart, end - totalRemoved);
              } else {
                const nextLines = lines.map((ln) => '    ' + ln);
                editor.value = val.slice(0, lineStart) + nextLines.join('\n') + val.slice(end);
                editor.selectionStart = start + 4;
                editor.selectionEnd = end + lines.length * 4;
              }
            }
            updateEditorMeta();
          } else if (e.key === 'Enter') {
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            const val = editor.value;
            const lineStart = val.lastIndexOf('\n', start - 1) + 1;
            const currentLine = val.slice(lineStart, start);
            const indentMatch = currentLine.match(/^\s*/);
            let indent = indentMatch ? indentMatch[0] : '';
            if (/:\s*$/.test(currentLine)) indent += '    ';
            if (indent) {
              e.preventDefault();
              editor.value = val.slice(0, start) + '\n' + indent + val.slice(end);
              editor.selectionStart = editor.selectionEnd = start + 1 + indent.length;
              updateEditorMeta();
            }
          }
        });
      }
    }

    /* ========================================================================
       模式 4：面经与两难快刷 (flashcards)
       ======================================================================== */
    function gradeCurrentFlashcard(status) {
      const deck = getDeckSafe();
      if (!deck.length) return;
      const card = deck[clamp(st.fcIndex, 0, deck.length - 1)];
      if (!card) return;

      st.fcHistory.push({ id: card.id, index: st.fcIndex });
      if (st.fcHistory.length > 30) st.fcHistory.shift();

      if (api && typeof api.markCard === 'function') {
        api.markCard(card.id, status);
      }
      haptic(status === 'mastered' ? 'commitOk' : 'commitReview');
      st.fcFlipped = false;
      st.fcPickedChoice = null;
      st.fcSlideDir = status === 'mastered' ? 'ok' : 'review';

      const nextDeck = getDeckSafe();
      if (nextDeck.length) {
        st.fcIndex = (st.fcIndex + 1) % nextDeck.length;
      } else {
        st.fcIndex = 0;
      }
      renderFlashcards();
      syncTitlebar();

      const shortTitle = (card.title || '').length > 22 ? card.title.slice(0, 22) + '…' : card.title || '当前卡片';
      showToast(
        status === 'mastered' ? `已标记掌握 · ${shortTitle}` : `已加入待复盘 · ${shortTitle}`,
        {
          tone: status === 'mastered' ? 'ok' : 'review',
          undoLabel: '撤销 Z',
          onUndo: () => undoLastFlashcard(),
        }
      );
    }

    function undoLastFlashcard() {
      if (!st.fcHistory.length) return;
      const prev = st.fcHistory.pop();
      if (api && typeof api.markCard === 'function') {
        api.markCard(prev.id, 'undo');
      }
      haptic('tick');
      st.fcFlipped = false;
      st.fcPickedChoice = null;
      st.fcSlideDir = '';
      const deck = getDeckSafe();
      const idx = deck.findIndex((c) => c.id === prev.id);
      st.fcIndex = idx >= 0 ? idx : clamp(prev.index, 0, Math.max(0, deck.length - 1));
      renderFlashcards();
      syncTitlebar();
      showToast('已撤销上一次卡片评定', { tone: 'ok', duration: 2200 });
    }

    function splitRationalePoints(text) {
      const clean = String(text || '').trim();
      if (!clean) return [];
      const chunks = clean
        .split(/(?<=[。；！？!?])\s*|\n+/)
        .map((s) => s.trim())
        .filter(Boolean);
      return chunks.length >= 2 ? chunks : [clean];
    }

    function buildFlashcardBackHtml(card) {
      const hasChoices = Array.isArray(card.choices) && card.choices.length > 0;
      const correctIdx = Number.isInteger(card.correctIdx) ? card.correctIdx : -1;
      const correctOpt = hasChoices && correctIdx >= 0 ? card.choices[correctIdx] : '';
      const correctLetter = correctIdx >= 0 ? String.fromCharCode(65 + correctIdx) : '';

      const fullAnswerHeading = correctOpt
        ? `正解 ${correctLetter}：${correctOpt}`
        : (card.answerTitle || card.title || '标准工程解析');

      let pickStatusHtml = '';
      if (hasChoices && st.fcPickedChoice != null && correctIdx >= 0) {
        const pickedLetter = String.fromCharCode(65 + st.fcPickedChoice);
        if (st.fcPickedChoice === correctIdx) {
          pickStatusHtml = `<span class="sqx-dt-status-chip is-ok">你的选择 ${pickedLetter} · 命中正选</span>`;
        } else {
          pickStatusHtml = `<span class="sqx-dt-status-chip is-heavy">你的选择 ${pickedLetter} · 正选为 ${correctLetter}</span>`;
        }
      }

      const rationalePoints = splitRationalePoints(card.answerBody || '');
      const hasRubric = Array.isArray(card.rubricPoints) && card.rubricPoints.length > 0;

      return `
        <div class="sqx-dt-verdict-box">
          <div class="sqx-dt-verdict-head">
            <span class="sqx-dt-verdict-tag">${hasChoices ? '工程研判结论' : '核心参考结论'}</span>
            ${pickStatusHtml}
          </div>
          <h4 class="sqx-dt-verdict-title">${renderMathInline(fullAnswerHeading)}</h4>
        </div>

        ${rationalePoints.length ? `
          <div class="sqx-dt-rationale-card">
            <div class="sqx-dt-section-label" style="margin-bottom:6px;">${hasChoices ? '正选核心机理与决策依据' : '核心机理拆解'}</div>
            <ul class="sqx-dt-rationale-list">
              ${rationalePoints.map((pt) => `<li>${renderMathInline(pt)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}

        ${card.formula ? `<div class="sqx-dt-formula-box">${renderMathBlock(card.formula)}</div>` : ''}

        ${hasRubric ? `
          <div class="sqx-dt-section-label" style="margin-top:10px;">面试官核心采分点 (${card.rubricPoints.length})</div>
          <ul class="sqx-dt-rubric-list">
            ${card.rubricPoints
              .map(
                (pt, idx) => `
                <li class="sqx-dt-rubric-item">
                  <span class="sqx-dt-rubric-num">${idx + 1}</span>
                  <span>${renderMathInline(pt)}</span>
                </li>`
              )
              .join('')}
          </ul>
        ` : ''}

        ${hasChoices ? `
          <div class="sqx-dt-section-label" style="margin-top:12px;">选项与干扰项辨析 (${card.choices.length} 项)</div>
          <div class="sqx-dt-distractor-list">
            ${card.choices
              .map((ch, idx) => {
                const ltr = String.fromCharCode(65 + idx);
                const isRight = idx === correctIdx;
                const isWrongPick = !isRight && st.fcPickedChoice === idx;
                const cls = isRight ? 'is-right' : isWrongPick ? 'is-wrong-pick' : '';
                const badgeTxt = isRight ? `✓ ${ltr} 正选` : isWrongPick ? `✕ ${ltr} 误选` : `✕ ${ltr} 干扰`;
                return `
                  <div class="sqx-dt-distractor-item ${cls}">
                    <span class="sqx-dt-distractor-badge">${badgeTxt}</span>
                    <div>
                      <div>${renderMathInline(ch)}</div>
                      <div style="font-size:11px;color:${isRight ? 'var(--n-green)' : isWrongPick ? 'var(--n-red)' : 'var(--n-ink-3)'};margin-top:2px;">
                        ${isRight
                          ? '命中核心瓶颈约束，与上述工程依据一致。'
                          : isWrongPick
                          ? '常见工程误判：未能解决题干主矛盾或引入更高复杂度/显存代价。'
                          : '干扰项：偏离当前系统瓶颈，落地易引发性能退化或边界失稳。'}
                      </div>
                    </div>
                  </div>`;
              })
              .join('')}
          </div>
        ` : ''}
      `;
    }

    function toggleFlipFlashcard() {
      const deck = getDeckSafe();
      if (!deck.length) return;
      st.fcFlipped = !st.fcFlipped;
      st.fcSlideDir = '';
      haptic('flip');
      const cardEl = leftPane.querySelector('[data-fc-card]');
      if (cardEl) {
        cardEl.classList.remove('is-slide-ok', 'is-slide-review');
        cardEl.classList.toggle('is-flipped', st.fcFlipped);
      }
    }

    function renderFlashcards() {
      const deck = getDeckSafe();
      const prog = getProgressSafe();
      const masteredSet = new Set(prog.masteredIds || []);
      const reviewSet = new Set(prog.reviewIds || []);

      if (st.fcIndex >= deck.length) st.fcIndex = Math.max(0, deck.length - 1);
      const card = deck[st.fcIndex] || null;
      const pct = deck.length ? ((st.fcIndex + 1) / deck.length) * 100 : 0;

      const slideClass =
        st.fcSlideDir === 'ok' ? ' is-slide-ok' : st.fcSlideDir === 'review' ? ' is-slide-review' : '';
      st.fcSlideDir = '';

      leftPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="flex-wrap:wrap;">
          <div class="sqx-dt-seg" data-seg-id="fc-cat" role="tablist">
            ${[
              { id: 'all', lbl: '全部题卡' },
              { id: 'interview', lbl: '大厂面经' },
              { id: 'dilemma', lbl: '工程两难' },
              { id: 'operator', lbl: '算子考点' },
            ]
              .map(
                (t) => `<button type="button" class="sqx-dt-seg-btn${st.fcCategory === t.id ? ' is-active' : ''}" data-fc-cat="${t.id}">${t.lbl}</button>`
              )
              .join('')}
          </div>
          <button type="button" class="sqx-dt-toggle${st.fcReviewOnly ? ' is-on' : ''}" style="border:none;background:transparent;" data-fc-review-toggle>
            <span class="sqx-dt-switch"></span>
            <span>仅看待复盘 (${reviewSet.size})</span>
          </button>
        </div>

        <div class="sqx-dt-fc-wrap">
          <div style="display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:var(--n-ink-3);">
            <span class="font-mono">第 ${deck.length ? st.fcIndex + 1 : 0} / ${deck.length} 张</span>
            <span>快捷键：<kbd class="sqx-dt-kbd">Space</kbd> 翻面 · <kbd class="sqx-dt-kbd">←</kbd> 待复盘 · <kbd class="sqx-dt-kbd">→</kbd> 已掌握</span>
          </div>
          <div class="sqx-dt-fc-progress-bar"><div class="sqx-dt-fc-progress-fill" style="width:${pct.toFixed(1)}%;"></div></div>

          <div class="sqx-dt-fc-stage">
            ${card
              ? `
              <div class="sqx-dt-fc-card${st.fcFlipped ? ' is-flipped' : ''}${slideClass}" data-fc-card>
                <!-- 正面：无剧透场景题干 -->
                <div class="sqx-dt-fc-face sqx-dt-fc-front">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(card.companyHex || '#0071e3')};"></span>${esc(card.badge || '技术快刷')}</span>
                    <span style="font-size:11px;color:var(--n-ink-3);">${esc(card.sourceLabel || '')}</span>
                  </div>
                  <div class="sqx-dt-fc-face-body sqx-dt-scroll">
                    <h3 class="sqx-dt-fc-title">${renderMathInline(card.title || '')}</h3>
                    <p class="sqx-dt-fc-prompt">${renderMathInline(card.prompt || '')}</p>
                    ${Array.isArray(card.choices) && card.choices.length
                      ? `
                      <div class="sqx-dt-fc-choices">
                        ${card.choices
                          .map((ch, idx) => {
                            const letter = String.fromCharCode(65 + idx);
                            const isPicked = st.fcPickedChoice === idx;
                            const showRight = st.fcPickedChoice != null && card.correctIdx === idx;
                            return `
                              <button type="button" class="sqx-dt-fc-choice${isPicked ? ' is-picked' : ''}${showRight ? ' is-correct' : ''}" data-fc-choice="${idx}">
                                <span class="font-mono" style="font-weight:700;color:var(--n-accent);">${letter}.</span>
                                <span>${renderMathInline(ch)}</span>
                              </button>`;
                          })
                          .join('')}
                      </div>`
                      : ''}
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--n-hairline);font-size:11.5px;color:var(--n-ink-3);">
                    <span>点击卡片或按 Space 翻转核对采分点</span>
                    ${masteredSet.has(card.id)
                      ? '<span class="sqx-dt-status-chip is-ok">当前状态：已掌握</span>'
                      : reviewSet.has(card.id)
                      ? '<span class="sqx-dt-status-chip is-heavy">当前状态：待复盘</span>'
                      : '<span>尚未评定</span>'}
                  </div>
                </div>

                <!-- 背面：无截断结论 + 核心机理与采分要点 / 干扰项辨析 + 公式 -->
                <div class="sqx-dt-fc-face sqx-dt-fc-back">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <span class="sqx-dt-spot-badge">${Array.isArray(card.choices) && card.choices.length ? '工程两难 · 正选依据与干扰项辨析' : '核心机理与 4 维采分点'}</span>
                    <span style="font-size:11px;color:var(--n-ink-3);">${esc(card.sourceLabel || '')}</span>
                  </div>
                  <div class="sqx-dt-fc-face-body sqx-dt-scroll">
                    ${buildFlashcardBackHtml(card)}
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--n-hairline);font-size:11.5px;color:var(--n-ink-3);">
                    <span>再次按 Space 翻回题干</span>
                    <span>← 放入待复盘 · → 标记已掌握</span>
                  </div>
                </div>
              </div>`
              : `
              <div class="sqx-dt-card" style="margin:auto;text-align:center;padding:36px 28px;max-width:440px;">
                <div style="font-size:15px;font-weight:700;color:var(--n-ink-1);margin-bottom:6px;">当前筛选下暂无待刷卡片</div>
                <div style="font-size:12.5px;color:var(--n-ink-3);margin-bottom:14px;">关闭「仅看待复盘」或切换分类即可继续训练。</div>
                <button type="button" class="sqx-dt-btn sqx-dt-btn-primary" data-fc-reset-filter>展示全部题卡</button>
              </div>`}
          </div>

          <div class="sqx-dt-fc-actions">
            <button type="button" class="sqx-dt-btn sqx-dt-fc-btn-review" data-fc-grade="review"${!card ? ' disabled' : ''}>← 待复盘</button>
            <button type="button" class="sqx-dt-btn sqx-dt-btn-primary" data-fc-flip${!card ? ' disabled' : ''}>Space 翻转卡片</button>
            <button type="button" class="sqx-dt-btn sqx-dt-fc-btn-ok" data-fc-grade="mastered"${!card ? ' disabled' : ''}>已掌握 →</button>
            <button type="button" class="sqx-dt-btn" data-fc-undo${!st.fcHistory.length ? ' disabled' : ''} title="撤销上一次评定 (Z)">撤销</button>
          </div>
        </div>
      `;
      hydrateSlidingSegs(leftPane);

      const deckMastered = deck.filter((c) => masteredSet.has(c.id)).length;
      const deckReview = deck.filter((c) => reviewSet.has(c.id)).length;

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);">
          <div>
            <div style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">题卡队列与掌握度</div>
            <div class="font-mono" style="font-size:11px;color:var(--n-ink-3);">已掌握 ${deckMastered} · 待复盘 ${deckReview} · 连胜 ${prog.streakDays || 0} 天</div>
          </div>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll" style="padding:10px 10px 20px;">
          <div style="display:flex;flex-direction:column;gap:3px;">
            ${deck
              .map((c, idx) => {
                const isM = masteredSet.has(c.id);
                const isR = reviewSet.has(c.id);
                const dotColor = isM ? 'var(--n-green)' : isR ? 'var(--n-amber)' : 'rgba(29,29,31,0.18)';
                return `
                  <button type="button" class="sqx-dt-queue-item${idx === st.fcIndex ? ' is-active' : ''}" data-fc-jump="${idx}">
                    <span class="sqx-dt-dot" style="background:${dotColor};"></span>
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(c.title)}</span>
                    <span class="font-mono" style="font-size:10px;color:var(--n-ink-4);">${idx + 1}</span>
                  </button>`;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    /* ========================================================================
       模式 5：前沿指标雷达 (benchmarks)
       ======================================================================== */
    function getFilteredBenchmarks() {
      const ql = st.benchSearch.trim().toLowerCase();
      const rows = benchmarks.filter((r) => {
        if (st.benchOpenOnly && !r.openWeight) return false;
        if (!ql) return true;
        return (
          (r.name || '').toLowerCase().includes(ql) ||
          (r.org || '').toLowerCase().includes(ql) ||
          (r.date || '').toLowerCase().includes(ql)
        );
      });

      const dir = st.benchSortDir === 'asc' ? 1 : -1;
      rows.sort((a, b) => {
        if (st.benchSortCol === 'name') {
          return String(a.name || '').localeCompare(String(b.name || '')) * dir;
        }
        if (st.benchSortCol === 'date') {
          return String(a.date || '').localeCompare(String(b.date || '')) * dir;
        }
        const av = parseNumeric(a[st.benchSortCol]);
        const bv = parseNumeric(b[st.benchSortCol]);
        const aOk = Number.isFinite(av);
        const bOk = Number.isFinite(bv);
        if (!aOk && !bOk) return 0;
        if (!aOk) return 1;
        if (!bOk) return -1;
        return (av - bv) * dir;
      });
      return rows;
    }

    function renderBenchmarks() {
      const rows = getFilteredBenchmarks();
      const selected =
        rows.find((r) => r.key === st.benchSelectedKey) ||
        rows[0] ||
        benchmarks[0] ||
        null;
      if (selected) st.benchSelectedKey = selected.key;

      const maxEci = Math.max(100, ...benchmarks.map((r) => parseNumeric(r.eci) || 0));
      const sortArrow = (col) => (st.benchSortCol === col ? (st.benchSortDir === 'desc' ? ' ↓' : ' ↑') : '');

      leftPane.innerHTML = `
        <div class="sqx-dt-wb-controls">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div class="sqx-dt-model-search-wrap" style="flex:1;min-width:180px;">
              <span class="sqx-dt-input-icon">${ICONS.search}</span>
              <input type="text" class="sqx-dt-input" data-bench-search value="${esc(st.benchSearch)}" placeholder="按模型名称、研发机构或发布年份筛选 Top ${benchmarks.length}…" autocomplete="off" />
            </div>
            <button type="button" class="sqx-dt-toggle${st.benchOpenOnly ? ' is-on' : ''}" style="border:none;background:transparent;" data-bench-open-toggle>
              <span class="sqx-dt-switch"></span>
              <span>仅看开源权重</span>
            </button>
            <span class="sqx-dt-pill font-mono">${rows.length} / ${benchmarks.length}</span>
          </div>
        </div>

        <div class="sqx-dt-scroll" style="flex:1 1 auto;">
          <table class="sqx-dt-bench-table">
            <thead>
              <tr>
                <th style="width:36px;">#</th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'name' ? ' is-active' : ''}" data-bench-sort="name">模型${sortArrow('name')}</button></th>
                <th>机构</th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'date' ? ' is-active' : ''}" data-bench-sort="date">日期${sortArrow('date')}</button></th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'eci' ? ' is-active' : ''}" data-bench-sort="eci">ECI${sortArrow('eci')}</button></th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'gpqa' ? ' is-active' : ''}" data-bench-sort="gpqa">GPQA${sortArrow('gpqa')}</button></th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'frontierMath' ? ' is-active' : ''}" data-bench-sort="frontierMath">FMath${sortArrow('frontierMath')}</button></th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map((r, idx) => {
                  const eciNum = parseNumeric(r.eci);
                  const gpqaNum = parseNumeric(r.gpqa);
                  const fmNum = parseNumeric(r.frontierMath);
                  const isAct = selected && r.key === selected.key;
                  return `
                    <tr class="${isAct ? 'is-active' : ''}" data-bench-pick="${esc(r.key)}">
                      <td class="font-mono" style="color:var(--n-ink-4);">${idx + 1}</td>
                      <td>
                        <div style="display:flex;align-items:center;gap:7px;">
                          <span class="sqx-dt-dot" style="background:${esc(r.orgHex || '#0071e3')};"></span>
                          <span style="font-weight:600;color:var(--n-ink-1);">${esc(r.name)}</span>
                          ${r.openWeight ? '<span class="sqx-dt-status-chip is-ok" style="height:17px;font-size:9.5px;">开源</span>' : ''}
                        </div>
                      </td>
                      <td style="color:var(--n-ink-2);">${esc(r.org || '—')}</td>
                      <td class="font-mono" style="color:var(--n-ink-3);font-size:11.5px;">${esc(r.date || '—')}</td>
                      <td class="font-mono">
                        <div class="sqx-dt-score-cell">
                          <span>${Number.isFinite(eciNum) ? fmtNum(eciNum, 1) : '—'}</span>
                          ${Number.isFinite(eciNum) ? `<span class="sqx-dt-score-bar"><span style="width:${clamp((eciNum / maxEci) * 100, 4, 100)}%;"></span></span>` : ''}
                        </div>
                      </td>
                      <td class="font-mono">${Number.isFinite(gpqaNum) ? fmtNum(gpqaNum, 1) : '—'}</td>
                      <td class="font-mono">${Number.isFinite(fmNum) ? fmtNum(fmNum, 1) : '—'}</td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      `;

      const bSearch = leftPane.querySelector('[data-bench-search]');
      if (bSearch) {
        bSearch.addEventListener('input', () => {
          st.benchSearch = bSearch.value;
          const pos = bSearch.selectionStart;
          renderBenchmarks();
          const nextEl = leftPane.querySelector('[data-bench-search]');
          if (nextEl) {
            nextEl.focus();
            try {
              nextEl.setSelectionRange(pos, pos);
            } catch (_err) {
              /* ignore */
            }
          }
        });
      }

      renderBenchmarkInspector(rows);
    }

    function renderBenchmarkInspector(rows) {
      const list = Array.isArray(rows) ? rows : getFilteredBenchmarks();
      const selected =
        list.find((r) => r.key === st.benchSelectedKey) ||
        list[0] ||
        benchmarks[0] ||
        null;
      if (!selected) {
        rightPane.innerHTML = '<div style="padding:28px;color:var(--n-ink-3);">未筛选到基准条目</div>';
        return;
      }
      st.benchSelectedKey = selected.key;
      const rankIdx = list.findIndex((r) => r.key === selected.key) + 1;
      const matchedModel = getExactModel(selected.key);
      const eciNum = parseNumeric(selected.eci);
      const gpqaNum = parseNumeric(selected.gpqa);
      const fmNum = parseNumeric(selected.frontierMath);

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);">
          <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(selected.orgHex || '#0071e3')};"></span>${esc(selected.org || '')}</span>
          <span class="sqx-dt-status-chip ${selected.openWeight ? 'is-ok' : 'is-multi'}">${selected.openWeight ? '开源权重' : '闭源 API'}</span>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-card" style="margin-bottom:12px;">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
              <h3 style="margin:0;font-size:18px;font-weight:700;letter-spacing:-0.015em;">${esc(selected.name)}</h3>
              <span class="font-mono" style="font-size:11.5px;color:var(--n-ink-3);">当前排序 #${rankIdx}</span>
            </div>
            <div class="font-mono" style="font-size:11.5px;color:var(--n-ink-3);margin-top:3px;">发布日期：${esc(selected.date || '—')}</div>

            <div class="sqx-dt-vram-legend" style="margin-top:14px;margin-bottom:0;">
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head">ECI 综合</div>
                <div class="sqx-dt-legend-val">${Number.isFinite(eciNum) ? fmtNum(eciNum, 1) : '—'}</div>
              </div>
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head">GPQA</div>
                <div class="sqx-dt-legend-val">${Number.isFinite(gpqaNum) ? fmtNum(gpqaNum, 1) : '—'}</div>
              </div>
              <div class="sqx-dt-legend-cell">
                <div class="sqx-dt-legend-head">FrontierMath</div>
                <div class="sqx-dt-legend-val">${Number.isFinite(fmNum) ? fmtNum(fmNum, 1) : '—'}</div>
              </div>
            </div>
          </div>

          ${matchedModel
            ? `
            <div class="sqx-dt-card">
              <div class="sqx-dt-section-label">本地 154 模型图鉴架构档案</div>
              <table class="sqx-dt-spec-table" style="margin-bottom:12px;">
                <tbody>
                  <tr><th>参数规模</th><td class="font-mono">总 ${esc(matchedModel.total || '—')} · 激活 ${esc(matchedModel.active || '—')}</td></tr>
                  <tr><th>注意力</th><td>${esc(matchedModel.attention || '—')}</td></tr>
                  <tr><th>上下文</th><td class="font-mono">${esc(formatModelCtx(matchedModel))}</td></tr>
                  <tr><th>KV / Token</th><td class="font-mono">${esc(matchedModel.kv || '—')}</td></tr>
                </tbody>
              </table>
              ${matchedModel.summary ? `<p style="margin:0 0 12px;font-size:12px;line-height:1.58;color:var(--n-ink-2);">${renderMathInline(matchedModel.summary)}</p>` : ''}
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="sqx-dt-btn sqx-dt-btn-primary" data-bench-open-wb="${esc(matchedModel.key)}">在解剖工作台打开 →</button>
                <button type="button" class="sqx-dt-btn" data-bench-open-vram="${esc(matchedModel.key)}">测算显存部署</button>
              </div>
            </div>`
            : `
            <div class="sqx-dt-card">
              <div class="sqx-dt-section-label">架构披露边界</div>
              <p style="margin:0 0 12px;font-size:12.5px;line-height:1.6;color:var(--n-ink-2);">
                该榜单条目为闭源商用模型或尚未公开完整权重结构，不编造内部层数与隐藏维参数；可跳转至联动解剖工作台对照当前顶尖开源架构。
              </p>
              <button type="button" class="sqx-dt-btn" data-action="goto-workbench">打开顶尖开源架构解剖 →</button>
            </div>`}
        </div>
      `;
    }

    /* ---------- 总渲染调度 ---------- */
    function renderWorkspace() {
      if (st.mode === 'workbench') renderWorkbench();
      else if (st.mode === 'vram') renderVramStudio();
      else if (st.mode === 'arena') renderArena();
      else if (st.mode === 'flashcards') renderFlashcards();
      else if (st.mode === 'benchmarks') renderBenchmarks();
    }

    function renderAll() {
      renderRail();
      syncTitlebar();
      renderWorkspace();
    }

    function setMode(nextMode) {
      if (!MODES.some((m) => m.id === nextMode)) return;
      if (st.mode !== nextMode) {
        st.mode = nextMode;
        st.modelDropdownOpen = false;
        haptic('tick');
      }
      renderAll();
    }

    function selectModel(key) {
      if (!key) return;
      st.modelKey = key;
      st.hoveredBlockId = null;
      st.modelDropdownOpen = false;
      st.modelSearchText = '';
      if (st.compareModelKey === key) {
        const alt = flagships.find((m) => m.key !== key) || allModels.find((m) => m.key !== key);
        if (alt) st.compareModelKey = alt.key;
      }
      renderAll();
    }

    /* ---------- 统一事件委托（高效无重复绑定） ---------- */
    function onRootClick(e) {
      const target = e.target;

      /* Sonner Toast 撤销按钮 */
      if (target.closest('[data-toast-undo]')) {
        const fn = st.toastUndoFn;
        hideToast();
        if (typeof fn === 'function') fn();
        return;
      }

      /* 关闭模型搜索下拉 */
      if (st.modelDropdownOpen && !target.closest('.sqx-dt-model-search-wrap')) {
        st.modelDropdownOpen = false;
        renderWorkbenchDropdown();
      }

      const railModeBtn = target.closest('[data-mode]');
      if (railModeBtn) {
        setMode(railModeBtn.getAttribute('data-mode'));
        return;
      }

      const actionBtn = target.closest('[data-action]');
      if (actionBtn) {
        const act = actionBtn.getAttribute('data-action');
        if (act === 'brand-home' || act === 'goto-workbench') {
          setMode('workbench');
        } else if (act === 'goto-vram') {
          setMode('vram');
        } else if (act === 'goto-flashcards') {
          setMode('flashcards');
        } else if (act === 'open-palette') {
          if (root.SQX_DESKTOP_PALETTE && typeof root.SQX_DESKTOP_PALETTE.open === 'function') {
            root.SQX_DESKTOP_PALETTE.open('');
          }
        } else if (act === 'reset-split') {
          resetSplitSmooth();
        } else if (act === 'toggle-right') {
          st.rightCollapsed = !st.rightCollapsed;
          workspaceEl.classList.toggle('is-right-collapsed', st.rightCollapsed);
          haptic('tick');
          syncTitlebar();
        } else if (act === 'toggle-theme') {
          const nextTheme = toggleThemeSafe();
          haptic('pluck');
          syncThemeButton();
          showToast(nextTheme === 'dark' ? '已切换至黑曜石暗场模式' : '已切换至光学浅色模式', {
            tone: 'ok',
            duration: 2000,
          });
        } else if (act === 'toggle-sound') {
          if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.setSoundEnabled === 'function') {
            const next = !isSoundOn();
            root.SQX_HAPTICS.setSoundEnabled(next);
            if (next) haptic('pluck');
            syncSoundButton();
          }
        }
        return;
      }

      /* 跨模块直跳：工作台 → 算子手撕精炼台 / 面经快刷 */
      const jumpOpBtn = target.closest('[data-jump-op]');
      if (jumpOpBtn) {
        const slug = jumpOpBtn.getAttribute('data-jump-op');
        if (slug) {
          st.opSlug = slug;
          st.opDiffFilter = 'all';
          st.opSearch = '';
          st.mode = 'arena';
          haptic('pluck');
          renderAll();
          const rowEl = leftPane.querySelector(`[data-op-pick="${slug}"]`);
          if (rowEl && typeof rowEl.scrollIntoView === 'function') {
            rowEl.scrollIntoView({ block: 'nearest' });
          }
        }
        return;
      }

      const jumpCardBtn = target.closest('[data-jump-card]');
      if (jumpCardBtn) {
        const cid = jumpCardBtn.getAttribute('data-jump-card');
        st.fcCategory = 'all';
        st.fcReviewOnly = false;
        st.fcFlipped = false;
        st.fcPickedChoice = null;
        st.mode = 'flashcards';
        const deck = getDeckSafe();
        const foundIdx = deck.findIndex((c) => c.id === cid);
        st.fcIndex = foundIdx >= 0 ? foundIdx : 0;
        haptic('pluck');
        renderAll();
        return;
      }

      if (target.closest('[data-op-check-close]')) {
        delete st.opCheckResults[st.opSlug];
        const checkHostEl = rightPane.querySelector('[data-slot="op-check-host"]');
        if (checkHostEl) checkHostEl.innerHTML = '';
        return;
      }

      /* Workbench 模型切换与检视器 Tab */
      const pickModelBtn = target.closest('[data-pick-model]');
      if (pickModelBtn) {
        haptic('pluck');
        selectModel(pickModelBtn.getAttribute('data-pick-model'));
        return;
      }

      const insTabBtn = target.closest('[data-ins-tab]');
      if (insTabBtn) {
        st.inspectorTab = insTabBtn.getAttribute('data-ins-tab');
        haptic('tick');
        renderWorkbenchInspector();
        return;
      }

      const cmpQuickBtn = target.closest('[data-cmp-quick]');
      if (cmpQuickBtn) {
        st.compareModelKey = cmpQuickBtn.getAttribute('data-cmp-quick');
        haptic('tick');
        renderWorkbenchInspector();
        return;
      }

      /* VRAM 快捷刻度与精度开关（Workbench + VRAM 共享） */
      const ctxTick = target.closest('[data-vram-ctx-tick]');
      if (ctxTick) {
        st.vramCtxIdx = clamp(Number(ctxTick.getAttribute('data-vram-ctx-tick')), 0, CONTEXT_STEPS.length - 1);
        haptic('tick');
        const slider = rootEl.querySelector('[data-vram-ctx]');
        if (slider) slider.value = String(st.vramCtxIdx);
        if (st.mode === 'workbench') patchWorkbenchVramLive();
        else patchVramStudioLive();
        return;
      }

      const wBitsBtn = target.closest('[data-vram-wbits]');
      if (wBitsBtn) {
        st.vramWeightBits = Number(wBitsBtn.getAttribute('data-vram-wbits'));
        haptic('tick');
        if (st.mode === 'workbench') renderWorkbenchInspector();
        else renderVramStudio();
        return;
      }

      const kvBitsBtn = target.closest('[data-vram-kvbits]');
      if (kvBitsBtn) {
        st.vramKvBits = Number(kvBitsBtn.getAttribute('data-vram-kvbits'));
        haptic('tick');
        if (st.mode === 'workbench') renderWorkbenchInspector();
        else renderVramStudio();
        return;
      }

      const batchBtn = target.closest('[data-vram-batch]');
      if (batchBtn) {
        st.vramBatch = Number(batchBtn.getAttribute('data-vram-batch'));
        haptic('tick');
        if (st.mode === 'workbench') {
          renderWorkbenchInspector();
        } else {
          const bSlider = leftPane.querySelector('[data-vram-batch-slider]');
          if (bSlider) bSlider.value = String(getBatchStepIdx(st.vramBatch));
          patchVramStudioLive();
        }
        return;
      }

      const vramPickBtn = target.closest('[data-vram-pick-model]');
      if (vramPickBtn) {
        st.modelKey = vramPickBtn.getAttribute('data-vram-pick-model');
        haptic('pluck');
        syncTitlebar();
        renderVramStudio();
        return;
      }

      /* Arena IDE 交互 */
      const opDiffBtn = target.closest('[data-op-diff]');
      if (opDiffBtn) {
        st.opDiffFilter = opDiffBtn.getAttribute('data-op-diff');
        haptic('tick');
        renderArena();
        return;
      }

      const opPickBtn = target.closest('[data-op-pick]');
      if (opPickBtn) {
        st.opSlug = opPickBtn.getAttribute('data-op-pick');
        haptic('pluck');
        syncTitlebar();
        const opRows = leftPane.querySelectorAll('[data-op-pick]');
        for (let i = 0; i < opRows.length; i++) {
          opRows[i].classList.toggle('is-active', opRows[i].getAttribute('data-op-pick') === st.opSlug);
        }
        renderArenaDetail();
        return;
      }

      const opTabBtn = target.closest('[data-op-tab]');
      if (opTabBtn) {
        st.opSpecTab = opTabBtn.getAttribute('data-op-tab');
        haptic('tick');
        renderArenaDetail();
        return;
      }

      if (target.closest('[data-op-hint-next]')) {
        const cur = st.opHintsRevealed[st.opSlug] || 0;
        st.opHintsRevealed[st.opSlug] = cur + 1;
        haptic('tick');
        renderArenaDetail();
        return;
      }

      if (target.closest('[data-op-hint-all]')) {
        const op = operators.find((o) => o.slug === st.opSlug);
        st.opHintsRevealed[st.opSlug] = op && Array.isArray(op.hints) ? op.hints.length : 10;
        haptic('tick');
        renderArenaDetail();
        return;
      }

      if (target.closest('[data-op-hint-hide]')) {
        st.opHintsRevealed[st.opSlug] = 0;
        haptic('tick');
        renderArenaDetail();
        return;
      }

      if (target.closest('[data-op-toggle-done]')) {
        const slug = st.opSlug;
        const id = `op-${slug}`;
        const mastered = new Set(getProgressSafe().masteredIds || []);
        const wasMastered = mastered.has(id);
        if (api && typeof api.markCard === 'function') {
          api.markCard(id, wasMastered ? 'undo' : 'mastered');
        }
        haptic('commitOk');
        renderArena();
        syncTitlebar();
        showToast(wasMastered ? `已取消算子掌握标记` : `已标记掌握算子 · ${slug}`, {
          tone: 'ok',
          undoLabel: '撤销',
          onUndo: () => {
            if (api && typeof api.markCard === 'function') {
              api.markCard(id, wasMastered ? 'mastered' : 'undo');
            }
            haptic('tick');
            renderArena();
            syncTitlebar();
          },
        });
        return;
      }

      if (target.closest('[data-op-reset]')) {
        const op = operators.find((o) => o.slug === st.opSlug);
        if (op) {
          st.opCodeDrafts[op.slug] = op.starterCode || '';
          if (api && typeof api.saveNote === 'function') {
            api.saveNote(`arena_draft:${op.slug}`, op.starterCode || '');
          }
          haptic('tick');
          renderArena();
        }
        return;
      }

      if (target.closest('[data-op-copy]')) {
        const editor = rightPane.querySelector('[data-op-editor]');
        const text = editor ? editor.value : '';
        const markCopied = () => {
          st.opCopiedAt = Date.now();
          haptic('commitOk');
          showToast(`已复制算子代码 · ${st.opSlug}.py`, { tone: 'ok', duration: 2400 });
          const btn = rightPane.querySelector('[data-op-copy]');
          if (btn) {
            btn.classList.add('is-ok');
            btn.textContent = '已复制 ✓';
            setTimeout(() => {
              if (btn && document.body.contains(btn)) {
                btn.classList.remove('is-ok');
                btn.textContent = '复制代码';
              }
            }, 1600);
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(markCopied).catch(() => {
            if (editor) {
              editor.select();
              document.execCommand('copy');
            }
            markCopied();
          });
        } else {
          if (editor) {
            editor.select();
            document.execCommand('copy');
          }
          markCopied();
        }
        return;
      }

      /* Flashcards 交互 */
      const fcCatBtn = target.closest('[data-fc-cat]');
      if (fcCatBtn) {
        st.fcCategory = fcCatBtn.getAttribute('data-fc-cat');
        st.fcIndex = 0;
        st.fcFlipped = false;
        st.fcPickedChoice = null;
        haptic('tick');
        renderFlashcards();
        syncTitlebar();
        return;
      }

      if (target.closest('[data-fc-review-toggle]')) {
        st.fcReviewOnly = !st.fcReviewOnly;
        st.fcIndex = 0;
        st.fcFlipped = false;
        st.fcPickedChoice = null;
        haptic('tick');
        renderFlashcards();
        syncTitlebar();
        return;
      }

      if (target.closest('[data-fc-reset-filter]')) {
        st.fcCategory = 'all';
        st.fcReviewOnly = false;
        st.fcIndex = 0;
        st.fcFlipped = false;
        renderFlashcards();
        syncTitlebar();
        return;
      }

      const choiceBtn = target.closest('[data-fc-choice]');
      if (choiceBtn) {
        e.stopPropagation();
        st.fcPickedChoice = Number(choiceBtn.getAttribute('data-fc-choice'));
        haptic('tick');
        renderFlashcards();
        return;
      }

      if (target.closest('[data-fc-flip]')) {
        toggleFlipFlashcard();
        return;
      }

      if (target.closest('[data-fc-card]')) {
        const selText = root.getSelection ? String(root.getSelection()) : '';
        if (!selText.trim()) toggleFlipFlashcard();
        return;
      }

      const gradeBtn = target.closest('[data-fc-grade]');
      if (gradeBtn) {
        gradeCurrentFlashcard(gradeBtn.getAttribute('data-fc-grade'));
        return;
      }

      if (target.closest('[data-fc-undo]')) {
        undoLastFlashcard();
        return;
      }

      const fcJumpBtn = target.closest('[data-fc-jump]');
      if (fcJumpBtn) {
        st.fcIndex = Number(fcJumpBtn.getAttribute('data-fc-jump')) || 0;
        st.fcFlipped = false;
        st.fcPickedChoice = null;
        haptic('tick');
        renderFlashcards();
        return;
      }

      /* Benchmarks 交互 */
      if (target.closest('[data-bench-open-toggle]')) {
        st.benchOpenOnly = !st.benchOpenOnly;
        haptic('tick');
        renderBenchmarks();
        return;
      }

      const sortBtn = target.closest('[data-bench-sort]');
      if (sortBtn) {
        const col = sortBtn.getAttribute('data-bench-sort');
        if (st.benchSortCol === col) {
          st.benchSortDir = st.benchSortDir === 'desc' ? 'asc' : 'desc';
        } else {
          st.benchSortCol = col;
          st.benchSortDir = col === 'name' ? 'asc' : 'desc';
        }
        haptic('tick');
        renderBenchmarks();
        return;
      }

      const benchRow = target.closest('[data-bench-pick]');
      if (benchRow) {
        st.benchSelectedKey = benchRow.getAttribute('data-bench-pick');
        haptic('tick');
        syncTitlebar();
        const trs = leftPane.querySelectorAll('[data-bench-pick]');
        for (let i = 0; i < trs.length; i++) {
          trs[i].classList.toggle('is-active', trs[i].getAttribute('data-bench-pick') === st.benchSelectedKey);
        }
        renderBenchmarkInspector(getFilteredBenchmarks());
        return;
      }

      const openWbBtn = target.closest('[data-bench-open-wb]');
      if (openWbBtn) {
        st.mode = 'workbench';
        haptic('pluck');
        selectModel(openWbBtn.getAttribute('data-bench-open-wb'));
        return;
      }

      const openVramBtn = target.closest('[data-bench-open-vram]');
      if (openVramBtn) {
        st.mode = 'vram';
        haptic('pluck');
        selectModel(openVramBtn.getAttribute('data-bench-open-vram'));
      }
    }

    function onRootInput(e) {
      const t = e.target;
      if (t.matches('[data-vram-ctx]')) {
        const nextIdx = clamp(Number(t.value), 0, CONTEXT_STEPS.length - 1);
        if (nextIdx !== st.vramCtxIdx) {
          st.vramCtxIdx = nextIdx;
          haptic('tick');
          if (st.mode === 'workbench') patchWorkbenchVramLive();
          else patchVramStudioLive();
        }
        return;
      }
      if (t.matches('[data-vram-batch-slider]')) {
        const nextIdx = clamp(Number(t.value) || 0, 0, BATCH_STEPS.length - 1);
        const nextB = BATCH_STEPS[nextIdx];
        if (nextB !== st.vramBatch) {
          st.vramBatch = nextB;
          haptic('tick');
          patchVramStudioLive();
        }
      }
    }

    /* ---------- 全局键盘快捷键（严格避让输入框与命令面板） ---------- */
    function isTypingContext(el) {
      if (!el) return false;
      const tag = (el.tagName || '').toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    }

    function onWindowKeyDown(e) {
      if (root.SQX_DESKTOP_PALETTE && typeof root.SQX_DESKTOP_PALETTE.isOpen === 'function' && root.SQX_DESKTOP_PALETTE.isOpen()) {
        return;
      }
      if (isTypingContext(document.activeElement)) return;
      if (e.metaKey || e.ctrlKey) return;

      /* 数字键 1–5 一键切换五大桌面工作台 */
      const digitKey =
        !e.shiftKey && !e.altKey
          ? ['1', '2', '3', '4', '5'].indexOf(e.key) !== -1
            ? Number(e.key) - 1
            : ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code)
          : -1;
      if (digitKey >= 0 && MODES[digitKey]) {
        e.preventDefault();
        if (st.mode === MODES[digitKey].id) {
          haptic('tick');
        } else {
          setMode(MODES[digitKey].id);
        }
        return;
      }

      /* Flashcards 键盘优先操作 */
      if (st.mode === 'flashcards') {
        if (e.code === 'Space' || e.key === ' ') {
          e.preventDefault();
          toggleFlipFlashcard();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          gradeCurrentFlashcard('mastered');
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          gradeCurrentFlashcard('review');
        } else if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault();
          undoLastFlashcard();
        } else if (e.key === 'ArrowDown' || e.key === 'j') {
          e.preventDefault();
          const deck = getDeckSafe();
          if (deck.length) {
            st.fcIndex = (st.fcIndex + 1) % deck.length;
            st.fcFlipped = false;
            st.fcPickedChoice = null;
            haptic('tick');
            renderFlashcards();
          }
        } else if (e.key === 'ArrowUp' || e.key === 'k') {
          e.preventDefault();
          const deck = getDeckSafe();
          if (deck.length) {
            st.fcIndex = (st.fcIndex - 1 + deck.length) % deck.length;
            st.fcFlipped = false;
            st.fcPickedChoice = null;
            haptic('tick');
            renderFlashcards();
          }
        }
      }
    }

    function onProgressEvent() {
      syncTitlebar();
    }

    /* ---------- 初始化命令面板回调 ---------- */
    if (root.SQX_DESKTOP_PALETTE && typeof root.SQX_DESKTOP_PALETTE.init === 'function') {
      root.SQX_DESKTOP_PALETTE.init({
        onSelect: (item) => {
          if (!item) return;
          if (item.type === 'model') {
            const key = (item.payload && item.payload.key) || item.id;
            st.mode = 'workbench';
            selectModel(key);
          } else if (item.type === 'operator') {
            st.opSlug = (item.payload && item.payload.slug) || item.id;
            st.mode = 'arena';
            renderAll();
          } else if (item.type === 'interview') {
            st.fcCategory = 'all';
            st.fcReviewOnly = false;
            st.fcFlipped = false;
            st.fcPickedChoice = null;
            st.mode = 'flashcards';
            const deck = getDeckSafe();
            const targetId = (item.payload && item.payload.id) || item.id;
            const foundIdx = deck.findIndex((c) => c.id === targetId || c.title === item.title);
            st.fcIndex = foundIdx >= 0 ? foundIdx : 0;
            renderAll();
          } else if (item.type === 'benchmark') {
            const key = (item.payload && item.payload.key) || item.id;
            st.benchOpenOnly = false;
            st.benchSearch = '';
            st.benchSelectedKey = key;
            st.mode = 'benchmarks';
            renderAll();
          } else if (item.type === 'action' && item.payload) {
            const act = item.payload.action;
            if (act === 'mode' && item.payload.mode) {
              setMode(item.payload.mode);
            } else if (act === 'open-lab') {
              if (item.payload.modelKey) st.modelKey = item.payload.modelKey;
              setMode('vram');
            } else if (act === 'open-deck') {
              setMode('flashcards');
            } else if (act === 'open-operators') {
              setMode('arena');
            } else if (act === 'open-benchmarks') {
              setMode('benchmarks');
            } else if (act === 'reset-split') {
              resetSplitSmooth();
            } else if (act === 'toggle-theme') {
              const nextTheme = toggleThemeSafe();
              haptic('pluck');
              syncThemeButton();
              showToast(nextTheme === 'dark' ? '已切换至黑曜石暗场模式' : '已切换至光学浅色模式', {
                tone: 'ok',
                duration: 2000,
              });
            } else if (act === 'toggle-sound') {
              if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.setSoundEnabled === 'function') {
                const next = !isSoundOn();
                root.SQX_HAPTICS.setSoundEnabled(next);
                if (next) haptic('pluck');
                syncSoundButton();
              }
            }
          }
        },
      });
    }

    function onWindowResize() {
      hydrateSlidingSegs(rootEl);
    }

    let unsubscribeTheme = null;
    if (root.SQX_THEME && typeof root.SQX_THEME.subscribe === 'function') {
      try {
        unsubscribeTheme = root.SQX_THEME.subscribe(() => {
          syncThemeButton();
        });
      } catch (_err) {
        unsubscribeTheme = null;
      }
    }

    rootEl.addEventListener('click', onRootClick);
    rootEl.addEventListener('input', onRootInput);
    root.addEventListener('keydown', onWindowKeyDown);
    root.addEventListener('resize', onWindowResize);
    root.addEventListener('sqx-native-progress', onProgressEvent);

    renderAll();

    const unmount = () => {
      clearTimeout(st.noteSaveTimer);
      clearTimeout(st.toastTimer);
      if (typeof unsubscribeTheme === 'function') unsubscribeTheme();
      if (st.splitSpring && typeof st.splitSpring.stop === 'function') st.splitSpring.stop();
      if (st.vramSpring && typeof st.vramSpring.stop === 'function') st.vramSpring.stop();
      rootEl.removeEventListener('click', onRootClick);
      rootEl.removeEventListener('input', onRootInput);
      root.removeEventListener('keydown', onWindowKeyDown);
      root.removeEventListener('resize', onWindowResize);
      root.removeEventListener('sqx-native-progress', onProgressEvent);
    };

    activeUnmount = unmount;

    return {
      setMode,
      selectModel,
      unmount,
    };
  }

  root.SQX_DESKTOP_APP = {
    mount,
  };
})(window);
