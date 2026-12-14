/* ============================================================================
 * 三七弦 · 桌面端原生全局命令面板 (command-palette.js)
 * 暴露接口：window.SQX_DESKTOP_PALETTE = { init, open, close, isOpen }
 * 特性：⌘K / Ctrl+K 呼出 · 分组实时检索 · 右侧即时规格预览卡 · 全键盘操控
 * ============================================================================ */
(function (root) {
  'use strict';

  const GROUP_ORDER = ['model', 'operator', 'interview', 'benchmark', 'action'];
  const GROUP_LABELS = {
    model: '模型架构',
    operator: '算子手撕',
    interview: '大厂面经与两难',
    benchmark: '前沿基准雷达',
    action: '工作台指令',
  };

  const FILTER_TABS = [
    { id: 'all', label: '全部' },
    { id: 'model', label: '模型' },
    { id: 'operator', label: '算子' },
    { id: 'interview', label: '面经' },
    { id: 'benchmark', label: '基准' },
    { id: 'action', label: '指令' },
  ];

  const WORKSPACE_ACTIONS = [
    {
      type: 'action',
      id: 'act-mode-workbench',
      title: '切换至：联动解剖工作台',
      subtitle: '5 层模型张量流图 + 右侧显存/笔记/同屏对照实时联动',
      meta: '⌘1',
      hex: '#0071e3',
      payload: { action: 'mode', mode: 'workbench' },
    },
    {
      type: 'action',
      id: 'act-mode-vram',
      title: '切换至：显存与带宽演算台',
      subtitle: '4K–1M 上下文、Batch 与 BF16/FP8/INT4 多卡集群估算',
      meta: '⌘2',
      hex: '#3961df',
      payload: { action: 'mode', mode: 'vram' },
    },
    {
      type: 'action',
      id: 'act-mode-arena',
      title: '切换至：算子手撕精炼台',
      subtitle: '18 道高频 LLM 算子契约、提示、CUDA/Triton 内核差异与代码草稿板',
      meta: '⌘3',
      hex: '#0c6e54',
      payload: { action: 'mode', mode: 'arena' },
    },
    {
      type: 'action',
      id: 'act-mode-flashcards',
      title: '切换至：面经与两难快刷',
      subtitle: '键盘 Space 3D 翻卡 · ← 待复盘 · → 已掌握 · 4 维采分点',
      meta: '⌘4',
      hex: '#d4881a',
      payload: { action: 'mode', mode: 'flashcards' },
    },
    {
      type: 'action',
      id: 'act-mode-benchmarks',
      title: '切换至：前沿指标雷达',
      subtitle: 'Top 40 基准可排序高密度榜单 · 开源权重筛选与同屏检视',
      meta: '⌘5',
      hex: '#7048d6',
      payload: { action: 'mode', mode: 'benchmarks' },
    },
    {
      type: 'action',
      id: 'act-reset-split',
      title: '重置双栏分屏比例至 56%',
      subtitle: '将可拖拽竖向分割线平滑回弹至默认黄金工作比例',
      meta: '布局',
      hex: '#6e6e73',
      payload: { action: 'reset-split' },
    },
    {
      type: 'action',
      id: 'act-toggle-theme',
      title: '切换浅色光学 / 黑曜石暗场外观',
      subtitle: '在 Apple 光学浅色与 Linear 黑曜石暗场模式之间即时切换',
      meta: '外观',
      hex: '#0071e3',
      payload: { action: 'toggle-theme' },
    },
    {
      type: 'action',
      id: 'act-toggle-sound',
      title: '切换丝弦微音效反馈',
      subtitle: '开启或关闭滑杆过格、翻卡与切块时的极克制触觉音反馈',
      meta: '音频',
      hex: '#6e6e73',
      payload: { action: 'toggle-sound' },
    },
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCtxTokens(tokens) {
    const t = Number(tokens);
    if (!Number.isFinite(t) || t <= 0) return '—';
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

  function formatModelCtx(model) {
    if (!model) return '—';
    if (model.contextLabel && !/^\d{5,}$/.test(String(model.contextLabel).trim())) {
      return String(model.contextLabel).trim();
    }
    const raw = String(model.context == null ? '' : model.context).trim();
    if (/^\d+(\.\d+)?\s*[KM]$/i.test(raw)) return raw.replace(/\s+/g, '').toUpperCase();
    const num = Number(model.contextTokens > 0 ? model.contextTokens : raw.replace(/,/g, ''));
    if (Number.isFinite(num) && num > 0) return formatCtxTokens(num);
    return raw || '—';
  }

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

  /* 严格清洗任何裸露 TeX 花括号与 ^ 记号并优先委托 SQX_MATH 渲染 */
  function renderFormulaInline(raw) {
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

  function renderFormulaBlock(raw) {
    const text = normalizeMathInput(String(raw == null ? '' : raw).trim());
    if (!text) return '';
    let html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderBlock === 'function') {
      try {
        html = root.SQX_MATH.renderBlock(text);
      } catch (_err) {
        html = renderFormulaInline(text);
      }
    } else {
      html = renderFormulaInline(text);
    }
    return stripStrayBraces(html);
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

  function haptic(fnName) {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS[fnName] === 'function') {
        root.SQX_HAPTICS[fnName]();
      }
    } catch (_err) {
      /* 忽略音频上下文未激活异常 */
    }
  }

  const state = {
    initialized: false,
    open: false,
    query: '',
    filter: 'all',
    items: [],
    activeIdx: 0,
    onSelect: null,
    lastFocused: null,
    els: null,
  };

  function getDataApi() {
    return root.SQX_NATIVE_DATA || null;
  }

  function collectResults(query, filter) {
    const api = getDataApi();
    const q = String(query || '').trim();
    const ql = q.toLowerCase();
    const seen = new Set();
    const out = [];

    function pushUnique(item) {
      if (!item) return;
      const type = GROUP_ORDER.includes(item.type) ? item.type : 'action';
      const key = `${type}:${item.id || item.title}`;
      if (seen.has(key)) return;
      seen.add(key);
      out.push({
        type,
        id: item.id || key,
        title: item.title || '未命名条目',
        subtitle: item.subtitle || '',
        meta: item.meta || '',
        hex: item.hex || '#0071e3',
        payload: item.payload || null,
      });
    }

    if (api && typeof api.searchAll === 'function') {
      try {
        const matched = api.searchAll(q) || [];
        for (let i = 0; i < matched.length; i++) {
          pushUnique(matched[i]);
        }
      } catch (_err) {
        /* 安全兜底 */
      }
    }

    /* 空检索时补充精选架构模型与工作台指令，打开即用 */
    if (!q && api && typeof api.getFlagshipModels === 'function') {
      try {
        const flagships = api.getFlagshipModels() || [];
        for (let i = 0; i < flagships.length; i++) {
          const m = flagships[i];
          pushUnique({
            type: 'model',
            id: m.key,
            title: m.name,
            subtitle: `${m.company || ''} · ${m.attention || ''} · ${formatModelCtx(m)}`,
            meta: m.total || '',
            hex: m.companyHex || '#0071e3',
            payload: m,
          });
        }
      } catch (_err) {
        /* ignore */
      }
    }

    /* 匹配工作台快捷指令（自动去重 data-adapter 已返回的同类动作） */
    const hasAdapterAction = (actName) =>
      out.some((it) => it.type === 'action' && it.payload && it.payload.action === actName);
    for (let i = 0; i < WORKSPACE_ACTIONS.length; i++) {
      const act = WORKSPACE_ACTIONS[i];
      if (
        act.payload &&
        (act.payload.action === 'toggle-sound' || act.payload.action === 'toggle-theme') &&
        hasAdapterAction(act.payload.action)
      ) {
        continue;
      }
      if (
        !ql ||
        act.title.toLowerCase().includes(ql) ||
        act.subtitle.toLowerCase().includes(ql) ||
        act.meta.toLowerCase().includes(ql)
      ) {
        pushUnique(act);
      }
    }

    /* 按分组筛选并按固定顺序重排 */
    const filtered = filter === 'all' ? out : out.filter((it) => it.type === filter);
    const ordered = [];
    for (let g = 0; g < GROUP_ORDER.length; g++) {
      const grp = GROUP_ORDER[g];
      for (let i = 0; i < filtered.length; i++) {
        if (filtered[i].type === grp) ordered.push(filtered[i]);
      }
    }
    return ordered.slice(0, 24);
  }

  function resolveModel(item) {
    const api = getDataApi();
    if (item.payload && item.payload.blocks) return item.payload;
    if (!api) return item.payload || null;
    const targetKey = (item.payload && item.payload.key) || item.id;
    if (typeof api.getModels === 'function') {
      const all = api.getModels() || [];
      const exact = all.find((m) => m.key === targetKey);
      if (exact) return exact;
    }
    if (typeof api.getModelByKey === 'function') {
      return api.getModelByKey(targetKey);
    }
    return item.payload || null;
  }

  function resolveOperator(item) {
    if (item.payload && (item.payload.starterCode || item.payload.problemDesc)) {
      return item.payload;
    }
    const api = getDataApi();
    if (!api || typeof api.getOperators !== 'function') return item.payload || null;
    const slug = (item.payload && item.payload.slug) || item.id;
    const ops = api.getOperators() || [];
    return ops.find((o) => o.slug === slug || String(o.no) === String(slug)) || item.payload || null;
  }

  function resolveInterviewCard(item) {
    if (item.payload && (item.payload.prompt || item.payload.rubricPoints)) {
      return item.payload;
    }
    const api = getDataApi();
    if (!api || typeof api.getDeckCards !== 'function') return item.payload || null;
    const cards = api.getDeckCards('all') || [];
    const targetId = (item.payload && item.payload.id) || item.id;
    return cards.find((c) => c.id === targetId || c.title === item.title) || item.payload || null;
  }

  function resolveBenchmark(item) {
    if (item.payload && (item.payload.eci != null || item.payload.gpqa != null)) {
      return item.payload;
    }
    const api = getDataApi();
    if (!api || typeof api.getBenchmarks !== 'function') return item.payload || null;
    const rows = api.getBenchmarks(40) || [];
    const key = (item.payload && item.payload.key) || item.id;
    return rows.find((r) => r.key === key || r.name === item.title) || item.payload || null;
  }

  function renderPreview(item) {
    if (!item) {
      return `
        <div class="sqx-cp-prev-card" style="text-align:center;padding:34px 18px;color:var(--n-ink-3);">
          <div style="font-size:13px;font-weight:600;color:var(--n-ink-2);margin-bottom:4px;">未找到匹配条目</div>
          <div style="font-size:11.5px;">尝试输入模型名（如 DeepSeek、Qwen3、Llama 4）、算子（MLA、RoPE）或指令名</div>
        </div>`;
    }

    if (item.type === 'model') {
      const m = resolveModel(item) || {};
      const blocks = Array.isArray(m.blocks) ? m.blocks : [];
      const hex = m.companyHex || item.hex || '#0071e3';
      return `
        <div class="sqx-cp-prev-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(hex)};"></span>${esc(m.company || '模型架构')}</span>
            <span class="font-mono" style="font-size:11px;color:var(--n-ink-3);">${esc(m.date || '')}</span>
          </div>
          <div style="font-size:16px;font-weight:700;letter-spacing:-0.015em;color:var(--n-ink-1);">${esc(m.name || item.title)}</div>
          <div style="font-size:11.5px;color:var(--n-ink-3);margin-top:2px;">${esc(m.decoderZh || m.decoder || '')} · ${esc(m.attention || '')}</div>
          <div class="sqx-cp-prev-grid">
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">总参数 / 激活</div><div class="sqx-cp-prev-v">${esc(m.total || '—')} / ${esc(m.active || '—')}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">上下文窗口</div><div class="sqx-cp-prev-v">${esc(formatModelCtx(m))}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">KV / Token</div><div class="sqx-cp-prev-v">${esc(m.kv || '—')}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">KV 效率等级</div><div class="sqx-cp-prev-v">${esc(m.kvRating || '—')}</div></div>
          </div>
          ${blocks.length ? `
            <div style="font-size:10.5px;font-weight:600;color:var(--n-ink-3);margin:8px 0 5px;">5 层张量解剖链路</div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;">
              ${blocks.map((b) => `<span class="sqx-dt-pill" style="font-size:10.5px;">${esc(b.tag || b.id)} · ${esc(b.vramSharePct != null ? b.vramSharePct + '%' : '')}</span>`).join('')}
            </div>
          ` : ''}
          ${m.summary ? `<p style="margin:10px 0 0;font-size:12px;line-height:1.55;color:var(--n-ink-2);">${esc(m.summary)}</p>` : ''}
          <div style="margin-top:12px;padding-top:9px;border-top:1px solid var(--n-hairline);font-size:11px;color:var(--n-accent);font-weight:600;">
            按 Enter ↵ 在联动解剖工作台打开此模型
          </div>
        </div>`;
    }

    if (item.type === 'operator') {
      const op = resolveOperator(item) || {};
      const diffCls = op.difficulty === 'hard' ? 'is-hard' : op.difficulty === 'medium' ? 'is-medium' : 'is-easy';
      const diffText = op.difficulty === 'hard' ? '深水' : op.difficulty === 'medium' ? '进阶' : '基础';
      const firstFormula = Array.isArray(op.formulas) && op.formulas.length ? op.formulas[0] : '';
      const contracts = Array.isArray(op.tensorContract) ? op.tensorContract.slice(0, 4) : [];
      return `
        <div class="sqx-cp-prev-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span class="sqx-dt-diff-pill ${diffCls}">#${String(op.no || '').padStart(2, '0')} · ${diffText}</span>
            <span class="font-mono" style="font-size:11px;color:var(--n-ink-3);">${esc(op.estMins ? op.estMins + ' min' : '')}</span>
          </div>
          <div style="font-size:15px;font-weight:700;color:var(--n-ink-1);">${esc(op.title || item.title)}</div>
          ${op.subtitle ? `<div style="font-size:11.5px;color:var(--n-ink-3);margin-top:2px;">${esc(op.subtitle)}</div>` : ''}
          ${firstFormula ? `<div class="sqx-dt-formula-box" style="margin:10px 0;font-size:12.5px;">${renderFormulaBlock(firstFormula)}</div>` : ''}
          ${op.problemDesc ? `<p style="margin:8px 0 0;font-size:12px;line-height:1.55;color:var(--n-ink-2);">${esc(op.problemDesc.slice(0, 140))}${op.problemDesc.length > 140 ? '…' : ''}</p>` : ''}
          ${contracts.length ? `
            <div style="margin-top:9px;display:flex;flex-wrap:wrap;gap:4px;">
              ${contracts.map((c) => {
                const label = typeof c === 'string' ? c : `${c.name || ''}: ${c.shape || ''}`;
                return `<span class="sqx-dt-pill font-mono" style="font-size:10px;">${esc(label)}</span>`;
              }).join('')}
            </div>
          ` : ''}
          <div style="margin-top:12px;padding-top:9px;border-top:1px solid var(--n-hairline);font-size:11px;color:var(--n-accent);font-weight:600;">
            按 Enter ↵ 跳转至算子手撕精炼台
          </div>
        </div>`;
    }

    if (item.type === 'interview') {
      const card = resolveInterviewCard(item) || {};
      const rubrics = Array.isArray(card.rubricPoints) ? card.rubricPoints.slice(0, 4) : [];
      return `
        <div class="sqx-cp-prev-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(card.companyHex || item.hex || '#d4881a')};"></span>${esc(card.badge || '面经真题')}</span>
            <span style="font-size:11px;color:var(--n-ink-3);">${esc(card.sourceLabel || '')}</span>
          </div>
          <div style="font-size:14.5px;font-weight:700;line-height:1.4;color:var(--n-ink-1);">${esc(card.title || item.title)}</div>
          ${card.prompt ? `<p style="margin:8px 0;font-size:12px;line-height:1.55;color:var(--n-ink-2);">${esc(card.prompt.slice(0, 160))}${card.prompt.length > 160 ? '…' : ''}</p>` : ''}
          ${card.formula ? `<div class="sqx-dt-formula-box" style="font-size:12px;">${renderFormulaInline(card.formula)}</div>` : ''}
          ${rubrics.length ? `
            <div style="font-size:10.5px;font-weight:600;color:var(--n-ink-3);margin:8px 0 4px;">核心采分维度 (${rubrics.length})</div>
            <ul style="margin:0;padding-left:16px;font-size:11.5px;color:var(--n-ink-2);line-height:1.55;">
              ${rubrics.map((pt) => `<li>${renderFormulaInline(pt)}</li>`).join('')}
            </ul>
          ` : ''}
          <div style="margin-top:12px;padding-top:9px;border-top:1px solid var(--n-hairline);font-size:11px;color:var(--n-accent);font-weight:600;">
            按 Enter ↵ 在面经快刷闪卡中定位
          </div>
        </div>`;
    }

    if (item.type === 'benchmark') {
      const b = resolveBenchmark(item) || {};
      const hex = b.orgHex || item.hex || '#7048d6';
      return `
        <div class="sqx-cp-prev-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(hex)};"></span>${esc(b.org || '前沿基准')}</span>
            <span class="sqx-dt-status-chip ${b.openWeight ? 'is-ok' : 'is-multi'}">${b.openWeight ? '开源权重' : '闭源 API'}</span>
          </div>
          <div style="font-size:16px;font-weight:700;color:var(--n-ink-1);">${esc(b.name || item.title)}</div>
          <div class="font-mono" style="font-size:11px;color:var(--n-ink-3);margin-top:2px;">发布日期：${esc(b.date || '—')}</div>
          <div class="sqx-cp-prev-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));">
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">ECI</div><div class="sqx-cp-prev-v">${b.eci != null ? esc(b.eci) : '—'}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">GPQA</div><div class="sqx-cp-prev-v">${b.gpqa != null ? esc(b.gpqa) : '—'}</div></div>
            <div class="sqx-cp-prev-kv"><div class="sqx-cp-prev-k">FrontierMath</div><div class="sqx-cp-prev-v">${b.frontierMath != null ? esc(b.frontierMath) : '—'}</div></div>
          </div>
          <div style="margin-top:12px;padding-top:9px;border-top:1px solid var(--n-hairline);font-size:11px;color:var(--n-accent);font-weight:600;">
            按 Enter ↵ 在前沿指标雷达中检视
          </div>
        </div>`;
    }

    return `
      <div class="sqx-cp-prev-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(item.hex || '#0071e3')};"></span>工作台快捷指令</span>
          ${item.meta ? `<span class="sqx-dt-kbd">${esc(item.meta)}</span>` : ''}
        </div>
        <div style="font-size:15px;font-weight:700;color:var(--n-ink-1);margin-bottom:6px;">${esc(item.title)}</div>
        <p style="margin:0;font-size:12.5px;line-height:1.6;color:var(--n-ink-2);">${esc(item.subtitle)}</p>
        <div style="margin-top:14px;padding-top:9px;border-top:1px solid var(--n-hairline);font-size:11px;color:var(--n-accent);font-weight:600;">
          按 Enter ↵ 立即执行
        </div>
      </div>`;
  }

  function ensureDom() {
    if (state.els && state.els.overlay && document.body.contains(state.els.overlay)) {
      return state.els;
    }

    const overlay = document.createElement('div');
    overlay.className = 'sqx-cp-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '三七弦全局命令面板');
    overlay.innerHTML = `
      <div class="sqx-cp-modal">
        <div class="sqx-cp-searchbar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <path d="M20 20l-3.5-3.5"></path>
          </svg>
          <input type="text" class="sqx-cp-input" placeholder="搜索 154 台模型、18 道算子、面经真题、基准榜单或工作台指令…" autocomplete="off" spellcheck="false" />
          <button type="button" class="sqx-cp-clear" title="清空输入" style="display:none;">×</button>
          <span class="sqx-dt-kbd">ESC</span>
        </div>
        <div class="sqx-cp-filters" role="tablist"></div>
        <div class="sqx-cp-body">
          <div class="sqx-cp-list sqx-dt-scroll" role="listbox"></div>
          <div class="sqx-cp-preview sqx-dt-scroll"></div>
        </div>
        <div class="sqx-cp-footer">
          <div class="sqx-cp-hints">
            <span><kbd class="sqx-dt-kbd">↑↓</kbd> 选择</span>
            <span><kbd class="sqx-dt-kbd">↵</kbd> 打开</span>
            <span><kbd class="sqx-dt-kbd">Tab</kbd> 切分类</span>
          </div>
          <span class="sqx-cp-count font-mono"></span>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const els = {
      overlay,
      modal: overlay.querySelector('.sqx-cp-modal'),
      input: overlay.querySelector('.sqx-cp-input'),
      clearBtn: overlay.querySelector('.sqx-cp-clear'),
      filters: overlay.querySelector('.sqx-cp-filters'),
      list: overlay.querySelector('.sqx-cp-list'),
      preview: overlay.querySelector('.sqx-cp-preview'),
      count: overlay.querySelector('.sqx-cp-count'),
    };

    overlay.addEventListener('pointerdown', (e) => {
      if (e.target === overlay) close();
    });

    els.input.addEventListener('input', () => {
      state.query = els.input.value;
      state.activeIdx = 0;
      refreshResults();
    });

    els.clearBtn.addEventListener('click', () => {
      state.query = '';
      els.input.value = '';
      state.activeIdx = 0;
      refreshResults();
      els.input.focus();
    });

    els.filters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cp-filter]');
      if (!btn) return;
      state.filter = btn.getAttribute('data-cp-filter') || 'all';
      state.activeIdx = 0;
      haptic('tick');
      refreshResults();
      els.input.focus();
    });

    els.list.addEventListener('pointermove', (e) => {
      const row = e.target.closest('[data-cp-idx]');
      if (!row) return;
      const idx = Number(row.getAttribute('data-cp-idx'));
      if (!Number.isNaN(idx) && idx !== state.activeIdx) {
        state.activeIdx = idx;
        syncActiveSelection(false);
      }
    });

    els.list.addEventListener('click', (e) => {
      const row = e.target.closest('[data-cp-idx]');
      if (!row) return;
      const idx = Number(row.getAttribute('data-cp-idx'));
      if (!Number.isNaN(idx) && state.items[idx]) {
        commitSelection(state.items[idx]);
      }
    });

    state.els = els;
    return els;
  }

  function renderFilterBar() {
    const els = state.els;
    if (!els) return;
    els.filters.innerHTML = FILTER_TABS.map(
      (t) =>
        `<button type="button" class="sqx-cp-filter-chip${state.filter === t.id ? ' is-active' : ''}" data-cp-filter="${t.id}" role="tab" aria-selected="${state.filter === t.id}">${t.label}</button>`
    ).join('');
  }

  function refreshResults() {
    const els = state.els;
    if (!els) return;

    els.clearBtn.style.display = state.query ? 'inline-flex' : 'none';
    renderFilterBar();

    state.items = collectResults(state.query, state.filter);
    if (state.activeIdx >= state.items.length) {
      state.activeIdx = Math.max(0, state.items.length - 1);
    }

    if (!state.items.length) {
      els.list.innerHTML = `
        <div style="padding:36px 14px;text-align:center;color:var(--n-ink-3);font-size:12.5px;">
          无匹配结果，请调整关键词或按 Tab 切换分组
        </div>`;
      els.preview.innerHTML = renderPreview(null);
      els.count.textContent = '0 项匹配';
      return;
    }

    let html = '';
    let lastGroup = '';
    for (let i = 0; i < state.items.length; i++) {
      const it = state.items[i];
      if (it.type !== lastGroup) {
        lastGroup = it.type;
        html += `<div class="sqx-cp-group-label">${esc(GROUP_LABELS[it.type] || it.type)}</div>`;
      }
      html += `
        <button type="button" class="sqx-cp-item${i === state.activeIdx ? ' is-active' : ''}" data-cp-idx="${i}" role="option" aria-selected="${i === state.activeIdx}">
          <span class="sqx-dt-dot" style="background:${esc(it.hex)};"></span>
          <div style="min-width:0;">
            <div class="sqx-cp-item-title">${esc(it.title)}</div>
            ${it.subtitle ? `<div class="sqx-cp-item-sub">${esc(it.subtitle)}</div>` : ''}
          </div>
          ${it.meta ? `<span class="sqx-cp-item-meta">${esc(it.meta)}</span>` : ''}
        </button>`;
    }

    els.list.innerHTML = html;
    els.count.textContent = `离线本地索引 · ${state.items.length} 项`;
    els.preview.innerHTML = renderPreview(state.items[state.activeIdx]);
  }

  function syncActiveSelection(shouldScroll) {
    const els = state.els;
    if (!els) return;
    const rows = els.list.querySelectorAll('[data-cp-idx]');
    let activeEl = null;
    for (let i = 0; i < rows.length; i++) {
      const isAct = Number(rows[i].getAttribute('data-cp-idx')) === state.activeIdx;
      rows[i].classList.toggle('is-active', isAct);
      rows[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
      if (isAct) activeEl = rows[i];
    }
    if (shouldScroll && activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
    els.preview.innerHTML = renderPreview(state.items[state.activeIdx] || null);
  }

  function commitSelection(item) {
    if (!item) return;
    haptic('pluck');
    close();
    if (typeof state.onSelect === 'function') {
      state.onSelect(item);
    }
  }

  function onGlobalKeyDown(e) {
    const isCmdK = (e.metaKey || e.ctrlKey) && String(e.key || '').toLowerCase() === 'k';
    if (isCmdK) {
      e.preventDefault();
      e.stopPropagation();
      if (state.open) {
        close();
      } else {
        open('');
      }
      return;
    }

    if (!state.open) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!state.items.length) return;
      state.activeIdx = (state.activeIdx + 1) % state.items.length;
      haptic('tick');
      syncActiveSelection(true);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!state.items.length) return;
      state.activeIdx = (state.activeIdx - 1 + state.items.length) % state.items.length;
      haptic('tick');
      syncActiveSelection(true);
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const idx = FILTER_TABS.findIndex((t) => t.id === state.filter);
      const step = e.shiftKey ? -1 : 1;
      const next = (idx + step + FILTER_TABS.length) % FILTER_TABS.length;
      state.filter = FILTER_TABS[next].id;
      state.activeIdx = 0;
      haptic('tick');
      refreshResults();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (state.items[state.activeIdx]) {
        commitSelection(state.items[state.activeIdx]);
      }
    }
  }

  function init(opts) {
    if (opts && typeof opts.onSelect === 'function') {
      state.onSelect = opts.onSelect;
    }
    ensureDom();
    if (!state.initialized) {
      document.addEventListener('keydown', onGlobalKeyDown, true);
      state.initialized = true;
    }
  }

  function open(initialQuery) {
    ensureDom();
    if (!state.initialized) {
      init({});
    }
    state.lastFocused = document.activeElement;
    state.open = true;
    state.filter = 'all';
    state.query = typeof initialQuery === 'string' ? initialQuery : '';
    state.activeIdx = 0;

    state.els.input.value = state.query;
    state.els.overlay.classList.add('is-open');
    refreshResults();
    haptic('pluck');

    requestAnimationFrame(() => {
      if (state.els && state.els.input) {
        state.els.input.focus();
        state.els.input.select();
      }
    });
  }

  function close() {
    if (!state.open) return;
    state.open = false;
    if (state.els && state.els.overlay) {
      state.els.overlay.classList.remove('is-open');
    }
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      try {
        state.lastFocused.focus();
      } catch (_err) {
        /* ignore */
      }
    }
    state.lastFocused = null;
  }

  function isOpen() {
    return Boolean(state.open);
  }

  root.SQX_DESKTOP_PALETTE = {
    init,
    open,
    close,
    isOpen,
  };
})(window);
