/* ============================================================================
   三七弦 · 模型知识库全组件交互解剖数据层（154 模型 × 36 类微架构蓝图）
   - 覆盖 135 个矢量架构模型 + DeepSeek-V3 专图 + 18 个闭源旗舰公开边界 = 154/154 全覆盖
   - 每个组件动态生成：内部微架构矢量 SVG、逐步张量数据流与实时形状、参数化 PyTorch 代码与显存/KV 权衡
   ============================================================================ */

/* 三七弦 · 大模型图鉴 — 交互式组件深潜引擎 Part 1 (核心输入 / 归一化残差 / 拓扑循环 / 注意力与状态空间，共 17 个组件)
   Contract: attaches window.__SQX_KB_COMP_PART1 with 17 pure blueprint builders: (ctx) => SpecObject */
(function () {
  'use strict';

  /* ==========================================================================
     Shared Drafting, Math & Feature Detection Helpers
     ========================================================================== */

  const MONO = "ui-monospace,'Fragment Mono',SFMono-Regular,Menlo,Consolas,monospace";
  const SANS = "'Inter','Noto Sans SC',system-ui,-apple-system,sans-serif";

  const THEMES = {
    base: { fill: '#ffffff', stroke: '#24252a', title: '#17181c', sub: '#5a5e68' },
    dark: { fill: '#17181c', stroke: '#17181c', title: '#faf8f4', sub: '#c9cdd6' },
    teal: { fill: '#edf7f5', stroke: '#1f6f65', title: '#134c45', sub: '#2c6b63' },
    gold: { fill: '#fbf5e6', stroke: '#9a7026', title: '#6c4d15', sub: '#876424' },
    red:  { fill: '#fdf1f2', stroke: '#b8333e', title: '#8b1e28', sub: '#a63842' },
    io:   { fill: '#f6f4ef', stroke: '#7b7870', title: '#1e2024', sub: '#5c5a54' },
  };

  const WIRE_COLOR = {
    base: '#3d4048',
    teal: '#1f6f65',
    gold: '#9a7026',
    red:  '#b8333e',
  };

  function posInt(v) {
    return typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;
  }

  function txtOf(ctx) {
    const p = ctx.p || {};
    const m = ctx.m || {};
    return [
      p.mixer, p.position, p.description, p.interleave,
      m.attention, m.detail, m.layerMix, m.context,
      Array.isArray(m.concepts) ? m.concepts.join(' ') : '',
    ].filter(Boolean).join(' ');
  }

  function isLatentAttn(ctx) {
    const s = ((ctx.p && ctx.p.mixer) || '') + ' ' + ((ctx.m && ctx.m.attention) || '');
    return /MLA|GDLA|CSA|HCA|CCA/i.test(s) || Boolean(posInt(ctx.dc));
  }

  function getDh(ctx) {
    const direct = posInt(ctx.dh) || posInt(ctx.p && ctx.p.headDim);
    if (direct) return direct;
    const D = posInt(ctx.D), Hq = posInt(ctx.Hq);
    if (D && Hq && D % Hq === 0 && !isLatentAttn(ctx)) return D / Hq;
    return null;
  }

  function getDtype(ctx) {
    return ctx.dtype || (ctx.bytes === 1 ? 'FP8' : 'BF16');
  }

  function getBytes(ctx) {
    return ctx.bytes === 1 ? 1 : 2;
  }

  function getSourceUrl(ctx) {
    const p = ctx.p || {};
    return p.implementation || (p.source && (p.source.config || p.source.report || p.source.card)) || '';
  }

  function parseContextBounds(ctx) {
    const raw = String((ctx.m && ctx.m.context) || '');
    const yarn = raw.match(/(\d+)\s*native\s*\((\d+)\s*with\s*YaRN\)/i);
    if (yarn) {
      return { nativeCtx: Number(yarn[1]), maxCtx: Number(yarn[2]), hasYaRN: true, raw };
    }
    if (ctx.p && ctx.p.expertDetail) {
      return { nativeCtx: 8192, maxCtx: 65536, hasYaRN: true, raw };
    }
    const plain = raw.match(/^(\d+)$/);
    if (plain) {
      return { nativeCtx: Number(plain[1]), maxCtx: Number(plain[1]), hasYaRN: /yarn/i.test(txtOf(ctx)), raw };
    }
    return { nativeCtx: null, maxCtx: null, hasYaRN: /yarn/i.test(txtOf(ctx)), raw };
  }

  function parseMixSummary(ctx) {
    const mix = ctx.p && Array.isArray(ctx.p.mix) ? ctx.p.mix : [];
    if (mix.length) return mix.map(([c, lbl]) => `${c}×${lbl}`).join(' + ');
    return (ctx.m && ctx.m.layerMix) || '未公开';
  }

  function pyNum(v, fallback, symComment) {
    const n = posInt(v);
    return n !== null ? `${n},` : `${fallback},  # 未公开，示意 ${symComment}`;
  }

  function pyInline(v, fallback) {
    const n = posInt(v);
    return n !== null ? String(n) : String(fallback);
  }

  function svgMath(txt, ctx) {
    return window.SQX_MATH && typeof window.SQX_MATH.renderSvgText === 'function'
      ? window.SQX_MATH.renderSvgText(txt)
      : ctx.esc(txt);
  }

  function visWidth(str, fontSize) {
    let w = 0;
    const s = String(str || '').replace(/[_^]\{([^}]*)\}/g, '$1');
    for (let i = 0; i < s.length; i++) {
      w += s.charCodeAt(i) > 255 ? fontSize * 1.02 : fontSize * 0.61;
    }
    return w;
  }

  function makeUid(id, ctx) {
    return `${id}_${String(ctx.key || 'model').replace(/[^a-z0-9]/gi, '_')}`;
  }

  function svgDoc(uid, height, inner, ariaLabel, ctx) {
    const e = ctx.esc;
    const markers = Object.entries(WIRE_COLOR).map(([k, col]) =>
      `<marker id="sci-arr-${k}-${uid}" viewBox="0 0 8 7" markerWidth="7" markerHeight="6" refX="7" refY="3.5" orient="auto">` +
      `<path d="M0 0L8 3.5L0 7Z" fill="${col}"/></marker>`
    ).join('');
    return `<svg class="sci-svg" viewBox="0 0 680 ${height}" width="100%" role="img" aria-label="${e(ariaLabel)}" xmlns="http://www.w3.org/2000/svg">` +
      `<defs>${markers}</defs>${inner}</svg>`;
  }

  function fitText(str, maxW, baseFs, minFs) {
    const est = visWidth(str, baseFs);
    if (est <= maxW) return { fs: baseFs, lenAttr: '' };
    const scaled = Math.max(minFs, +(baseFs * (maxW / est)).toFixed(1));
    const estScaled = visWidth(str, scaled);
    const lenAttr = estScaled > maxW ? ` textLength="${Math.max(16, Math.floor(maxW))}" lengthAdjust="spacingAndGlyphs"` : '';
    return { fs: scaled, lenAttr };
  }

  function box(x, y, w, h, title, sub, theme, ctx) {
    const t = THEMES[theme] || THEMES.base;
    const cx = x + w / 2;
    const maxW = w - 10;
    const lines = sub ? String(sub).split('\n').filter(Boolean) : [];
    const hasSub = lines.length > 0;
    const ty = !hasSub ? y + h / 2 + 4 : lines.length === 1 ? y + h / 2 - 5 : y + h / 2 - 12;
    const tf = fitText(title, maxW, 11.5, 9.5);
    const subSvg = lines.map((ln, idx) => {
      const sy = lines.length === 1 ? y + h / 2 + 11 : y + h / 2 + 4 + idx * 13;
      const sf = fitText(ln, maxW, lines.length > 1 ? 9.5 : 10, 8.2);
      return `<text x="${cx}" y="${sy}" text-anchor="middle" font-family="${SANS}" font-size="${sf.fs}"${sf.lenAttr} fill="${t.sub}">${svgMath(ln, ctx)}</text>`;
    }).join('');
    return `<g>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.35"/>` +
      `<text x="${cx}" y="${ty}" text-anchor="middle" font-family="${SANS}" font-size="${tf.fs}"${tf.lenAttr} font-weight="600" fill="${t.title}">${svgMath(title, ctx)}</text>` +
      subSvg +
      `</g>`;
  }

  function frame(x, y, w, h, label, theme, ctx) {
    const t = THEMES[theme] || THEMES.io;
    return `<g>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${t.fill}" fill-opacity="0.45" stroke="${t.stroke}" stroke-width="1.1" stroke-dasharray="4 3"/>` +
      `<text x="${x + 9}" y="${y + 14}" font-family="${SANS}" font-size="10" font-weight="600" fill="${t.title}">${svgMath(label, ctx)}</text>` +
      `</g>`;
  }

  function opNode(cx, cy, sym, theme, ctx, r) {
    const t = THEMES[theme] || THEMES.red;
    const rad = r || 13;
    return `<g>` +
      `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4"/>` +
      `<text x="${cx}" y="${cy + 4.5}" text-anchor="middle" font-family="${SANS}" font-size="13.5" font-weight="700" fill="${t.title}">${ctx.esc(sym)}</text>` +
      `</g>`;
  }

  function wire(d, uid, colorKey, dashed, noArrow) {
    const ck = WIRE_COLOR[colorKey] ? colorKey : 'base';
    const col = WIRE_COLOR[ck];
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.4"` +
      (dashed ? ' stroke-dasharray="4 3"' : '') +
      (noArrow ? '' : ` marker-end="url(#sci-arr-${ck}-${uid})"`) +
      `/>`;
  }

  function pill(x, y, text, ctx, opts) {
    const o = opts || {};
    const anchor = o.anchor || 'middle';
    const fs = o.fs || 10;
    const col = o.color || '#7a5a1e';
    const bg = o.bg || '#faf8f4';
    const bd = o.border || '#e2d7c2';
    const w = Math.max(26, Math.ceil(visWidth(text, fs) + 10));
    const h = fs + 7;
    let rx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    if (rx < 4) rx = 4;
    if (rx + w > 676) rx = 676 - w;
    const tx = rx + w / 2;
    const ry = y - h / 2;
    return `<g>` +
      `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${w}" height="${h}" rx="3.5" fill="${bg}" fill-opacity="0.94" stroke="${bd}" stroke-width="0.8"/>` +
      `<text x="${tx.toFixed(1)}" y="${(y + fs * 0.36).toFixed(1)}" text-anchor="middle" font-family="${MONO}" font-size="${fs}" fill="${col}">${svgMath(text, ctx)}</text>` +
      `</g>`;
  }

  function caption(x, y, text, ctx, opts) {
    const o = opts || {};
    return `<text x="${x}" y="${y}" text-anchor="${o.anchor || 'start'}" font-family="${o.mono ? MONO : SANS}" font-size="${o.fs || 10.5}" font-weight="${o.bold ? '600' : '400'}" fill="${o.color || '#5a5e68'}">${svgMath(text, ctx)}</text>`;
  }

  function fmtEstimate(val, formatter, fallbackExpr) {
    return typeof val === 'number' && Number.isFinite(val) && val > 0 ? formatter(val) : fallbackExpr;
  }

  /* ==========================================================================
     1. token_input — 输入分词与序列张量封装
     ========================================================================== */
  function token_input(ctx) {
    const uid = makeUid('token_input', ctx);
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const V = posInt(ctx.V) || posInt(ctx.p && ctx.p.vocab);
    const W = posInt(ctx.W) || posInt(ctx.p && ctx.p.window);
    const isDecode = ctx.mode === 'decode';
    const ctxInfo = parseContextBounds(ctx);
    const idShape = ctx.shape(B, Tq);
    const maskShape = ctx.shape(1, 1, Tq, Skv);
    const vText = V ? ctx.num(V) : ((ctx.m && ctx.m.vocab) || 'V (未公开)');
    const ctxText = ctxInfo.hasYaRN
      ? `原生 ${ctx.num(ctxInfo.nativeCtx)} · YaRN 至 ${ctx.num(ctxInfo.maxCtx)}`
      : ctxInfo.maxCtx ? ctx.num(ctxInfo.maxCtx) : ((ctx.m && ctx.m.context) || '未公开');

    const maskKind = W ? `因果 + 滑窗(W=${ctx.num(W)})` : '下三角因果掩码';
    const idBytes = B * Tq * 8; // int64 token_ids
    const maskBytes = Tq * Skv * getBytes(ctx);

    const svg = svgDoc(uid, 260,
      caption(16, 20, `${ctx.name} · ${isDecode ? 'Decode 单步递增输入' : 'Prefill 并行整段输入'}  |  词表 |V| = ${vText}  |  上下文 = ${ctxText}`, ctx, { bold: true, color: '#24252a' }) +
      box(16, 98, 92, 56, '原始文本', 'UTF-8 字节流', 'io', ctx) +
      wire('M108 126H142', uid, 'base') +
      box(144, 92, 118, 68, '子词分词器', `BPE / Unigram\n|V| = ${V ? ctx.num(V) : 'V'}`, 'dark', ctx) +
      wire('M262 126H312', uid, 'base') +
      wire('M286 126V58H312', uid, 'teal') +
      wire('M286 126V198H312', uid, 'gold') +
      box(314, 34, 152, 48, '位置索引 position_ids', isDecode ? `offset = ${Skv - 1} (单步)` : `0 .. ${Tq - 1} (顺序)`, 'teal', ctx) +
      box(314, 102, 152, 48, '词元索引 input_ids', 'int64 离散整数 ID', 'base', ctx) +
      box(314, 174, 152, 48, maskKind, isDecode ? `可见历史 1×${Skv}` : `下三角 ${Tq}×${Skv}`, 'gold', ctx) +
      pill(516, 58, idShape, ctx, { color: '#1f6f65' }) +
      pill(516, 126, `${idShape} int64`, ctx) +
      pill(516, 198, maskShape, ctx, { color: '#9a7026' }) +
      wire('M466 58H572V108', uid, 'teal') +
      wire('M466 126H564', uid, 'base') +
      wire('M466 198H572V144', uid, 'gold') +
      box(566, 94, 102, 64, '模型前向入口', '送入嵌入与主干', 'red', ctx) +
      caption(16, 246, isDecode
        ? `当前为 Decode 模式：每步仅传输 B×1=${B} 个新 token ID，与显存中已有 Skv=${ctx.num(Skv)} 的历史 KV 缓存拼接计算。`
        : `当前为 Prefill 模式：整段 prompt (B×T=${ctx.num(B * Tq)}) 一次打包入显存，并构造 ${maskKind} 屏蔽未来位置。`,
        ctx, { fs: 10 }),
      `${ctx.name} 输入分词与序列张量封装图`, ctx);

    const vocabInsight = V
      ? (V >= 200000
          ? `${ctx.name} 配备 ${ctx.num(V)} 超大词表，单 token 信息密度高（压缩中英与代码序列更短），代价是首尾 Embedding/LM-Head 参数与显存占比上升。`
          : V >= 100000
            ? `${ctx.name} 采用 ${ctx.num(V)} 现代主流大词表，在中英文、代码与多语言切分效率之间取得良好平衡。`
            : `${ctx.name} 采用 ${ctx.num(V)} 紧凑词表，嵌入矩阵体积轻巧，但非英文或代码文本往往需要更多 token 表达。`)
      : `${ctx.name} 未完整披露词表规模，实际吞吐率取决于分词器的平均字符/token 压缩比（fertility）。`;

    return {
      id: 'token_input',
      name: `输入分词与序列封装（${isDecode ? 'Decode 增量' : 'Prefill 并行'}）`,
      enName: 'Tokenization & Sequence Packing · Input Stage',
      category: 'io',
      categoryLabel: '输入与嵌入',
      tagline: `将原始文本离散化为 ${idShape} int64 词元序列，并同步构造位置索引与${maskKind}。`,
      summary: `${ctx.name} 的推理入口由子词分词器（词表规模 ${vText}）与运行时张量打包器构成，最大支持上下文 ${ctxText}。在 Prefill 阶段系统一次送入全部 ${ctx.num(Tq)} 个提示词元并行构图；进入 Decode 阶段后，每步仅输入 1 个新采样词元（${ctx.shape(B, 1)}），配合增量 position_ids 复用已缓存的 ${ctx.num(Skv)} 步历史 KV。`,
      formula: `x_{ids} = Tokenizer(text) ∈ {0,…,V-1}^{B×T_q},   M_{i,j} = 0 (j ≤ i${W ? ' ∧ i-j < W' : ''}) else -∞`,
      svg,
      ioSummary: {
        input: `UTF-8 文本批次 (B=${B})`,
        output: `input_ids ${idShape} (int64) + mask ${maskShape}`,
        params: '0 可训练权重（词表映射表与合并规则为静态只读词典）',
        kvOrState: `输入索引 H2D 仅 ${ctx.fmtBytes(idBytes)}；若显式物化掩码需 ${ctx.fmtBytes(maskBytes)}（FlashAttention 在片上隐式生成，0 HBM 占用）`,
        flops: 'CPU 字符串/哈希查找为主（0 GPU GEMM FLOPs）',
      },
      dataflow: [
        { step: '01', op: '文本规范化与预分词', inShape: `String[B=${B}]`, weightShape: '—', outShape: 'Pre-tokens', note: '执行 Unicode 规范化并按正则边界切分标点、数字与空白，防止跨词错误合并。' },
        { step: '02', op: 'BPE / Unigram 编码', inShape: 'Pre-tokens', weightShape: `Vocab(${vText})`, outShape: idShape, note: '迭代合并高频字节对映射为离散词元 ID，注入 BOS/EOS/Chat 模板特殊控制符。' },
        { step: '03', op: '张量对齐与 H2D 搬运', inShape: idShape, weightShape: '—', outShape: `${idShape} (int64)`, note: `在连续批处理（Continuous Batching）中常采用 Ragged/Varlen 无填充打包，消除 Padding 浪费。` },
        { step: '04', op: '生成位置索引 position_ids', inShape: idShape, weightShape: '—', outShape: idShape, note: isDecode ? `Decode 阶段取当前绝对步长 offset=${Skv - 1}，保证旋转位置编码相位连续。` : `Prefill 阶段生成 [0..${Tq - 1}]；若命中 Prefix Cache 则从缓存末尾继续偏移。` },
        { step: '05', op: `构造${maskKind}`, inShape: `${Tq} × ${Skv}`, weightShape: '—', outShape: maskShape, note: W ? `局部层叠加窗口 W=${ctx.num(W)} 带状掩码，全局层保持完整因果下三角。` : '严禁 token i 关注 j > i 的未来词元，保障自回归分布一致性。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'TokenInputPacker (nn.Module) — 已注入当前上下文与批次维度',
      code: [
        'import torch',
        'import torch.nn as nn',
        '',
        'class TokenInputPacker(nn.Module):',
        '    def __init__(',
        `        self,`,
        `        vocab_size: int = ${pyNum(V, 128256, 'V')}`,
        `        max_seq_len: int = ${ctxInfo.maxCtx || 131072},`,
        `        window_size: int | None = ${W ? W : 'None'},`,
        '    ):',
        '        super().__init__()',
        '        self.vocab_size = vocab_size',
        '        self.max_seq_len = max_seq_len',
        '        self.window_size = window_size',
        '',
        '    def forward(',
        '        self,',
        '        input_ids: torch.Tensor,',
        `        past_len: int = ${isDecode ? Math.max(0, Skv - 1) : 0},`,
        '    ) -> tuple[torch.Tensor, torch.Tensor, torch.Tensor]:',
        `        B, Tq = input_ids.shape                       # ${idShape} (int64)`,
        `        Skv = past_len + Tq                           # ${Skv}`,
        '        device = input_ids.device',
        '        # 1) 生成绝对位置索引（兼容 Prefill 与 Decode 增量步）',
        '        pos = torch.arange(past_len, Skv, device=device)  # [Tq]',
        `        position_ids = pos.unsqueeze(0).expand(B, Tq) # ${idShape}`,
        '        # 2) 构造因果 / 局部滑动窗口掩码（推理内核中通常隐式融合）',
        '        q_idx = torch.arange(past_len, Skv, device=device)[:, None]',
        '        k_idx = torch.arange(0, Skv, device=device)[None, :]',
        '        allow = k_idx <= q_idx                        # [Tq, Skv] 因果约束',
        '        if self.window_size is not None:',
        '            allow = allow & ((q_idx - k_idx) < self.window_size)',
        '        attn_mask = torch.where(allow, 0.0, float("-inf"))',
        `        attn_mask = attn_mask[None, None, :, :]       # ${maskShape}`,
        '        return input_ids, position_ids, attn_mask',
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: `切词效率直接决定真实序列长度 T：在相同业务文本下，若分词器多切出 20% token，Prefill 计算量会增加约 44%（二次项）且全程 KV 缓存多占 20%。` },
        { label: '架构设计权衡', text: '现代推理引擎（vLLM / SGLang / TensorRT-LLM）采用 Varlen 扁平打包 + FlashAttention 隐式掩码，避免把 O(T²) 布尔掩码写入显存。' },
        { label: '本模型实测特征', text: vocabInsight },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 't1',
    };
  }

  /* ==========================================================================
     2. token_embed — 词元嵌入查表（Token / Token+N-gram / Token+位置 / Gemma缩放）
     ========================================================================== */
  function token_embed(ctx) {
    const uid = makeUid('token_embed', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const D = posInt(ctx.D) || posInt(p.width);
    const V = posInt(ctx.V) || posInt(p.vocab);
    const bytes = getBytes(ctx), dtype = getDtype(ctx);
    const txt = txtOf(ctx);

    const isNgram = [55, 101, 103, 120].includes(m.no) || /n-gram|engram/i.test(txt);
    const isAbsPos = p.position === '学习式绝对位置' || m.no === 1;
    const isGemma = Boolean(p.gemmaText || /gemma/i.test(ctx.key || ''));
    const pli = posInt(p.perLayerInput);

    const variantName = isNgram ? 'Token ＋ N-gram 哈希融合嵌入'
      : isAbsPos ? 'Token ＋ 学习式绝对位置嵌入'
      : pli ? `Token 嵌入 ＋ √D 缩放 ＋ 逐层输入(${pli}维)`
      : isGemma ? 'Token 嵌入 ＋ √D 振幅缩放'
      : '标准 Token 嵌入查表';

    const inShape = ctx.shape(B, Tq);
    const outShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const wShape = ctx.shape(ctx.dVal(V, 'V'), ctx.dVal(D, 'D'));
    const embedParams = V && D ? V * D : null;
    const posMax = parseContextBounds(ctx).maxCtx || 1024;
    const totalParams = embedParams ? (isAbsPos ? embedParams + posMax * D : embedParams) : null;
    const tableBytes = totalParams ? totalParams * bytes : null;
    const readBytes = D ? B * Tq * D * bytes : null;

    let svgInner = '';
    if (isNgram) {
      svgInner =
        caption(16, 20, `${ctx.name} · 双路嵌入：标准 Token 查表 ＋ N-gram 局部词组哈希记忆（Engram / N-gram）`, ctx, { bold: true, color: '#24252a' }) +
        box(16, 104, 96, 52, 'input_ids', `${inShape} int64`, 'io', ctx) +
        wire('M112 130H148V74H178', uid, 'base') +
        wire('M148 130V188H178', uid, 'gold') +
        box(180, 46, 152, 56, '主词表嵌入 W_E', `查表 ${wShape}`, 'dark', ctx) +
        box(180, 160, 152, 56, 'N-gram 多头哈希表', '(x_{t-1},x_t) 局部短语记忆', 'gold', ctx) +
        pill(396, 74, outShape, ctx) +
        wire('M332 74H470V116', uid, 'base') +
        wire('M332 188H366', uid, 'gold') +
        box(368, 162, 104, 52, '门控投影融合', '对齐主干维度 D', 'teal', ctx) +
        wire('M472 188H486V144', uid, 'teal') +
        opNode(486, 130, '+', 'red', ctx) +
        wire('M499 130H542', uid, 'red') +
        box(544, 100, 122, 60, '初始隐状态 h₀', outShape, 'base', ctx) +
        caption(16, 246, 'N-gram / Engram 分支将高频固定搭配与静态实体卸载到 O(1) 哈希查表，解放早期注意力层去处理复杂语义组合。', ctx, { fs: 10 });
    } else if (isAbsPos) {
      svgInner =
        caption(16, 20, `${ctx.name} · 经典双表相加：Token 嵌入 W_te ＋ 学习式绝对位置嵌入 W_pe`, ctx, { bold: true, color: '#24252a' }) +
        box(16, 48, 108, 48, 'input_ids', inShape, 'io', ctx) +
        box(16, 164, 108, 48, 'position_ids', `${inShape} (0..${posMax - 1})`, 'io', ctx) +
        wire('M124 72H166', uid, 'base') +
        wire('M124 188H166', uid, 'teal') +
        box(168, 44, 148, 56, '词元查表 W_te', wShape, 'dark', ctx) +
        box(168, 160, 148, 56, '位置查表 W_pe', `[${posMax}, ${ctx.dVal(D, 'D')}]`, 'teal', ctx) +
        pill(372, 72, outShape, ctx) +
        pill(372, 188, outShape, ctx, { color: '#1f6f65' }) +
        wire('M316 72H438V116', uid, 'base') +
        wire('M316 188H438V144', uid, 'teal') +
        opNode(438, 130, '+', 'red', ctx) +
        wire('M451 130H484', uid, 'red') +
        box(486, 104, 78, 52, 'Dropout', '训练防过拟合', 'gold', ctx) +
        wire('M564 130H586', uid, 'base') +
        box(588, 100, 80, 60, 'h₀ 输入', outShape, 'base', ctx) +
        caption(16, 246, `绝对位置表 W_pe 将最大上下文硬锁死在 ${posMax} token；现代架构已改用层内 RoPE 解耦词义与位置。`, ctx, { fs: 10 });
    } else {
      svgInner =
        caption(16, 20, `${ctx.name} · ${variantName}  |  词表权重 ${wShape} (${dtype})`, ctx, { bold: true, color: '#24252a' }) +
        box(16, 98, 96, 56, 'input_ids', `${inShape} int64`, 'io', ctx) +
        wire('M112 126H156', uid, 'base') +
        box(158, 90, 152, 72, 'Embedding Gather', `W_E ∈ ℝ^{${ctx.dVal(V, 'V')}×${ctx.dVal(D, 'D')}}`, 'dark', ctx) +
        pill(368, 102, outShape, ctx) +
        wire('M310 126H420', uid, 'base') +
        (isGemma
          ? box(422, 96, 112, 60, `乘以 √D 缩放`, D ? `× ${Math.sqrt(D).toFixed(1)}` : '× √d_model', 'gold', ctx) +
            wire('M534 126H560', uid, 'gold') +
            box(562, 96, 106, 60, '主干隐状态 h₀', outShape, 'teal', ctx)
          : box(422, 96, 112, 60, '连续向量表示', '位置留待层内 RoPE', 'teal', ctx) +
            wire('M534 126H560', uid, 'teal') +
            box(562, 96, 106, 60, '送入第 0 层', outShape, 'base', ctx)) +
        (pli
          ? wire('M134 126V202H158', uid, 'gold', true) +
            box(160, 178, 210, 46, `Per-Layer 独立词元嵌入 (${pli} 维)`, `各层独立门控注入 [${B}, ${Tq}, ${pli}]`, 'gold', ctx) +
            wire('M370 201H615V158', uid, 'gold', true)
          : caption(16, 232, `嵌入查表本质是稀疏行索引 Gather（近零浮点运算，受显存带宽支配）；小模型常与末层 LM Head 共享权重（Weight Tying）。`, ctx, { fs: 10 }));
    }

    const formula = isNgram
      ? `h_0 = W_E[x_t] + Gate(Proj(HashNGram(x_{t-n+1:t})))`
      : isAbsPos
        ? `h_0 = Dropout(W_{te}[x_t] + W_{pe}[pos_t])`
        : isGemma
          ? `h_0 = √d_model · W_E[x_t]${pli ? '  (+ 逐层 256 维 Per-Layer 旁路)' : ''}`
          : `h_0 = W_E[x_t] ∈ ℝ^{B×T_q×D}`;

    const codeLines = isNgram ? [
      'import math, torch',
      'import torch.nn as nn',
      'import torch.nn.functional as F',
      '',
      'class TokenNGramEmbedding(nn.Module):',
      '    """主词表嵌入 ＋ N-gram 多头哈希表（Engram / LongCat 风格局部记忆卸载）。"""',
      '    def __init__(',
      '        self,',
      `        vocab_size: int = ${pyNum(V, 129280, 'V')}`,
      `        d_model: int = ${pyNum(D, 4096, 'D')}`,
      '        ngram_buckets: int = 262144,',
      '        d_ng: int = 256,',
      '    ):',
      '        super().__init__()',
      '        self.vocab_size = vocab_size',
      '        self.ngram_buckets = ngram_buckets',
      '        self.tok_emb = nn.Embedding(vocab_size, d_model)',
      '        self.ngram_emb_2 = nn.Embedding(ngram_buckets, d_ng)   # 2-gram 哈希表',
      '        self.ngram_emb_3 = nn.Embedding(ngram_buckets, d_ng)   # 3-gram 哈希表',
      '        self.ng_proj = nn.Linear(2 * d_ng, d_model, bias=False)',
      '        self.ng_gate = nn.Linear(d_model, d_model, bias=False)',
      '        self.ng_norm = nn.RMSNorm(d_model)',
      '',
      '    def forward(self, input_ids: torch.Tensor) -> torch.Tensor:',
      `        x = self.tok_emb(input_ids)                     # ${inShape} -> ${outShape}`,
      '        # 构造相邻 2-gram / 3-gram 确定性多项式哈希（O(1) 查表，无注意力开销）',
      '        p1 = F.pad(input_ids[:, :-1], (1, 0), value=0)',
      '        p2 = F.pad(input_ids[:, :-2], (2, 0), value=0)',
      '        h2 = (p1 * 1000003 ^ input_ids) % self.ngram_buckets',
      '        h3 = ((p2 * 1000033 ^ p1) * 1000003 ^ input_ids) % self.ngram_buckets',
      '        ng_cat = torch.cat([self.ngram_emb_2(h2), self.ngram_emb_3(h3)], dim=-1)',
      `        ng_vec = self.ng_norm(self.ng_proj(ng_cat))     # ${outShape}`,
      `        gate = torch.sigmoid(self.ng_gate(x))           # ${outShape} 动态抑制冲突词组`,
      `        return x + gate * ng_vec                        # ${outShape}`,
    ] : isAbsPos ? [
      'import torch',
      'import torch.nn as nn',
      'import torch.nn.functional as F',
      '',
      'class GPT2TokenPosEmbedding(nn.Module):',
      '    """经典 GPT-2 双表嵌入：Token 词表 W_te ＋ 学习式绝对位置表 W_pe，支持权重共享。"""',
      '    def __init__(',
      '        self,',
      `        vocab_size: int = ${pyNum(V, 50257, 'V')}`,
      `        d_model: int = ${pyNum(D, 1600, 'D')}`,
      `        max_pos: int = ${posMax},`,
      '        dropout: float = 0.1,',
      '    ):',
      '        super().__init__()',
      '        self.vocab_size = vocab_size',
      '        self.max_pos = max_pos',
      '        self.wte = nn.Embedding(vocab_size, d_model)    # Token 词表嵌入',
      '        self.wpe = nn.Embedding(max_pos, d_model)       # 学习式绝对位置嵌入',
      '        self.drop = nn.Dropout(dropout)',
      '        nn.init.normal_(self.wte.weight, mean=0.0, std=0.02)',
      '        nn.init.normal_(self.wpe.weight, mean=0.0, std=0.01)',
      '',
      '    def forward(self, input_ids: torch.Tensor, position_ids: torch.Tensor) -> torch.Tensor:',
      '        assert int(position_ids.max()) < self.max_pos, "超出学习式绝对位置上限"',
      `        tok = self.wte(input_ids)                       # ${inShape} -> ${outShape}`,
      `        pos = self.wpe(position_ids)                    # ${inShape} -> ${outShape}`,
      `        return self.drop(tok + pos)                     # ${outShape}`,
      '',
      '    def tie_lm_head_logits(self, final_hidden: torch.Tensor) -> torch.Tensor:',
      '        # GPT-2 末层 LM Head 直接复用 wte 权重转置（Weight Tying）',
      `        return F.linear(final_hidden, self.wte.weight)  # ${outShape} -> [${B}, ${Tq}, ${ctx.dVal(V, 'V')}]`,
    ] : [
      'import math, torch',
      'import torch.nn as nn',
      'import torch.nn.functional as F',
      '',
      'class TokenEmbedding(nn.Module):',
      '    """现代解耦 Token 嵌入层：仅映射语义向量，位置信息交由层内 RoPE / 状态层处理。"""',
      '    def __init__(',
      '        self,',
      `        vocab_size: int = ${pyNum(V, 128256, 'V')}`,
      `        d_model: int = ${pyNum(D, 4096, 'D')}`,
      `        scale_sqrt_d: bool = ${isGemma ? 'True' : 'False'},`,
      `        per_layer_dim: int | None = ${pli ? pli : 'None'},`,
      '    ):',
      '        super().__init__()',
      '        self.vocab_size = vocab_size',
      '        self.d_model = d_model',
      '        self.weight_table = nn.Embedding(vocab_size, d_model)',
      '        self.scale = math.sqrt(d_model) if scale_sqrt_d else 1.0',
      '        self.per_layer_emb = (',
      '            nn.Embedding(vocab_size, per_layer_dim) if per_layer_dim else None',
      '        )',
      '        nn.init.normal_(self.weight_table.weight, mean=0.0, std=0.02)',
      '',
      '    def forward(self, input_ids: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor | None]:',
      `        h = self.weight_table(input_ids)                # ${inShape} -> ${outShape}`,
      '        if self.scale != 1.0:',
      `            h = h * self.scale                          # ${outShape} 稳定共享权重初始幅值`,
      '        pli = self.per_layer_emb(input_ids) if self.per_layer_emb is not None else None',
      `        return h, pli                                   # ${outShape}`,
      '',
      '    def tied_lm_head(self, hidden: torch.Tensor) -> torch.Tensor:',
      '        # 端侧小模型常将嵌入表转置复用为输出分类头以省去 15%–40% 参数',
      `        return F.linear(hidden, self.weight_table.weight)  # [${B}, ${Tq}, ${ctx.dVal(V, 'V')}]`,
    ];

    return {
      id: 'token_embed',
      name: variantName,
      enName: isNgram ? 'Token + N-gram Hash Embedding' : isAbsPos ? 'Token + Learned Positional Embedding' : 'Token Embedding Lookup',
      category: 'io',
      categoryLabel: '输入与嵌入',
      tagline: `将离散 ID ${inShape} 按行查表映射为连续隐向量 ${outShape}，单表权重规模 ${fmtEstimate(totalParams, ctx.fmtParams, 'V·D')}。`,
      summary: `${ctx.name} 的嵌入层将词表（${V ? ctx.num(V) : '未公开'} 词元）映射到 ${D ? ctx.num(D) : 'd_model'} 维语义空间。` +
        (isNgram
          ? `本模型进一步引入 N-gram / Engram 哈希嵌入旁路，用廉价查表容量承载局部词组与静态知识，降低早期自注意力层的记忆负担。`
          : isAbsPos
            ? `作为经典 GPT-2 架构，本层直接将可学习绝对位置表 W_pe（上限 ${posMax}）与词元向量相加，因此天然受限于预设位置上限。`
            : isGemma
              ? `遵循 Gemma 家族惯例，查表后额外乘以 √d_model（${D ? Math.sqrt(D).toFixed(1) : '√D'}）以平衡共享权重下的词向量与残差尺度${pli ? `，并旁路生成 ${pli} 维逐层条件输入` : ''}。`
              : `不在此处叠加绝对位置向量，而是将位置感知交由层内旋转位置编码（RoPE）或因果状态递推完成，利于长上下文外推。`),
      formula,
      svg: svgDoc(uid, 260, svgInner, `${ctx.name} 词元嵌入结构图`, ctx),
      ioSummary: {
        input: `${inShape} (int64)`,
        output: `${outShape} (${dtype})`,
        params: fmtEstimate(totalParams, ctx.fmtParams, 'V · D（未公开维度）') + (tableBytes ? ` (${ctx.fmtBytes(tableBytes)} @ ${dtype})` : ''),
        kvOrState: `不产生 KV 缓存；单次查表读取显存约 ${fmtEstimate(readBytes, ctx.fmtBytes, 'B·Tq·D·bytes')}`,
        flops: isNgram ? `查表 0 FLOPs + N-gram 投影门控约 ${fmtEstimate(D ? 4 * B * Tq * D * 256 : null, ctx.fmtFlops, 'O(B·Tq·D·d_ng)')}` : (isGemma ? `查表 0 FLOPs + √D 逐元素缩放 ${fmtEstimate(D ? B * Tq * D : null, ctx.fmtFlops, 'B·Tq·D')}` : '纯索引 Gather（0 乘加 FLOPs，纯内存带宽操作）'),
      },
      dataflow: [
        { step: '01', op: '输入离散索引校验', inShape, weightShape: '—', outShape: inShape, note: `检查 token_id ∈ [0, ${V ? ctx.num(V - 1) : 'V-1'}]，张量并行（TP）下按词表分片区间执行掩码归零。` },
        { step: '02', op: '主词表 Gather 查表', inShape, weightShape: wShape, outShape, note: `随机访存抽取对应行向量，单 token 读取 ${D ? ctx.fmtBytes(D * bytes) : 'D·bytes'}。` },
        { step: '03', op: isNgram ? 'N-gram 哈希查表与门控融合' : isAbsPos ? '绝对位置表 W_pe 相加' : isGemma ? '乘以 √d_model 尺度对齐' : '张量并行 All-Reduce 汇总', inShape: outShape, weightShape: isNgram ? '[Buckets, d_ng] + [d_ng, D]' : isAbsPos ? `[${posMax}, ${ctx.dVal(D, 'D')}]` : '—', outShape, note: isNgram ? '基于局部滑窗词元对计算确定性哈希，经投影和 sigmoid 门叠加至主干。' : isAbsPos ? '把词义向量与绝对位置向量逐元素相加，并施加 Dropout。' : isGemma ? '补偿 Embedding 与 LM-Head 权重共享时的梯度和初始化幅值差异。' : '在 Vocab-Parallel 切分部署中通过一次 All-Reduce 还原完整隐状态。' },
        { step: '04', op: pli ? `生成逐层条件输入 (${pli}维)` : '精度与内存布局对齐', inShape: outShape, weightShape: pli ? `[${ctx.dVal(V, 'V')}, ${pli}]` : '—', outShape, note: pli ? 'Gemma 4 端侧模型将每层独立的 256 维词元条件输入缓存在侧通道，提升小模型表达力。' : `保持 ${dtype} 连续步幅，直接送入第 0 层归一化/残差主干。` },
        { step: '05', op: '残差流初始化', inShape: outShape, weightShape: '—', outShape, note: 'h₀ 成为贯穿全网络 L 层的恒等残差基线，所有注意力与 FFN 子层增量叠加于此。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: (isNgram ? 'TokenNGramEmbedding' : isAbsPos ? 'GPT2TokenPosEmbedding' : 'TokenEmbedding') + ' (nn.Module) — 已注入本模型超参',
      code: codeLines.join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: tableBytes ? `主嵌入表占权重显存 ${ctx.fmtBytes(tableBytes)}（${dtype}）。对于端侧小模型（如 0.6B–4B），大词表嵌入往往占总参数量的 15%–40%，因此常与输出层 LM-Head 共享权重。` : '嵌入表体量与 V×D 成正比；在超大规模 MoE 中虽只占总参很小比例，但在张量并行切分时必须按词表维并行以避免通信瓶颈。' },
        { label: '架构设计权衡', text: isNgram ? 'N-gram / Engram 查表用廉价内存换计算，让固定词组与实体联想无需耗费多层注意力和专家路由算力。' : '将位置信息移出嵌入层（改在注意力内施用 RoPE）是现代大模型能够通过微调无缝扩窗至 128K–1M 的前提。' },
        { label: '本模型实测特征', text: `${ctx.name}：主干维度 D=${D ? ctx.num(D) : '未公开'}，词表 ${V ? ctx.num(V) : '未公开'}，采用「${variantName}」路线。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 't1',
    };
  }

  /* ==========================================================================
     3. pos_rope — 位置编码与长窗外推 (RoPE / p-RoPE / YaRN / RoPE+NoPE / NoPE / 绝对 / 相对偏置)
     ========================================================================== */
  function pos_rope(ctx) {
    const uid = makeUid('pos_rope', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096, Skv = ctx.Skv || ctx.T || 4096;
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const Hkv = posInt(ctx.Hkv) || posInt(p.kv);
    const dh = getDh(ctx);
    const drope = posInt(ctx.drope) || posInt(p.ropeDim);
    const ctxInfo = parseContextBounds(ctx);
    const txt = txtOf(ctx);

    const isAbs = p.position === '学习式绝对位置' || m.no === 1;
    const isRelBias = p.position === '相对位置偏置' || /relative[- ]position bias/i.test(txt);
    const isPureNoPE = p.position === 'NoPE' || (!p.position && /nope/i.test(txt) && !/rope/i.test(txt));
    const isHybridNoPE = p.position === 'RoPE／NoPE' || (/rope/i.test(txt) && /nope/i.test(txt));
    const isPartialRoPE = /p-rope|partial rope|部分 rope/i.test(txt);
    const isDecoupled = Boolean(drope) && isLatentAttn(ctx);
    const hasYaRN = ctxInfo.hasYaRN;

    const rotDim = isDecoupled ? drope : (isPartialRoPE && dh ? Math.round(dh / 2) : (drope || dh));
    const nopeDim = isPartialRoPE && dh && rotDim ? dh - rotDim : 0;

    const variantTitle = isAbs ? '学习式绝对位置编码'
      : isRelBias ? '可学习相对位置偏置（Relative Position Bias）'
      : isPureNoPE ? '无位置编码（NoPE · 因果隐式位置）'
      : isDecoupled ? `解耦旋转位置编码（Decoupled RoPE · ${drope} 维）`
      : isPartialRoPE ? `部分旋转位置编码（p-RoPE${hasYaRN ? ' + YaRN' : ''}）`
      : isHybridNoPE ? `RoPE ／ NoPE 混合节律${hasYaRN ? ' + YaRN' : ''}`
      : hasYaRN ? 'RoPE 旋转位置编码 ＋ YaRN 频段外推'
      : 'RoPE 旋转位置编码';

    const qShape = ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(rotDim, 'd_rot'));
    const cosShape = ctx.shape(1, 1, Tq, rotDim ? rotDim / 2 : 'd_rot/2');

    let svgInner = '';
    if (isPureNoPE) {
      svgInner =
        caption(16, 20, `${ctx.name} · Pure NoPE：省去显式位置编码，依赖因果掩码与混合状态层隐式建立顺序感知`, ctx, { bold: true, color: '#24252a' }) +
        box(18, 92, 118, 62, 'Q / K 向量', `直接输出无旋转\n${ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(dh, 'dh'))}`, 'io', ctx) +
        wire('M136 123H188', uid, 'base') +
        box(190, 86, 152, 74, '无旋转直通 (NoPE)', '消除高频相位衰减\n天然支持超长外推', 'teal', ctx) +
        wire('M342 123H392', uid, 'teal') +
        box(394, 86, 134, 74, '因果下三角掩码', '非对称可见域诱导位置', 'dark', ctx) +
        wire('M528 123H562', uid, 'red') +
        box(564, 92, 102, 62, '1M 长度泛化', '零外推失真', 'gold', ctx) +
        pill(162, 76, ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(dh, 'dh')), ctx) +
        caption(16, 236, '理论与实证表明：只要网络存在因果掩码（叠加 Mamba-2 / KDA 等递推状态层），隐状态会自动编码相对距离且摆脱 RoPE 周期外推限制。', ctx, { fs: 10 });
    } else if (isRelBias) {
      svgInner =
        caption(16, 20, `${ctx.name} · 可学习相对位置偏置：直接向注意力分数矩阵注入距离偏置 B(i − j)`, ctx, { bold: true, color: '#24252a' }) +
        box(18, 48, 128, 52, 'Q, K 点积分数', `QKᵀ / √d_h`, 'base', ctx) +
        box(18, 156, 128, 52, '相对距离 Δ = i − j', `[${Tq}, ${Skv}] 桶化映射`, 'teal', ctx) +
        wire('M146 182H194', uid, 'teal') +
        box(196, 156, 146, 52, '偏置查表 Bias(Δ, h)', '每头独立学习衰减曲线', 'gold', ctx) +
        wire('M146 74H402V112', uid, 'base') +
        wire('M342 182H402V138', uid, 'gold') +
        pill(260, 62, ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, Skv), ctx) +
        opNode(402, 125, '+', 'red', ctx) +
        wire('M415 125H460', uid, 'red') +
        box(462, 95, 198, 60, 'Masked Softmax 注意力', 'Scores + B(i−j) + CausalMask', 'dark', ctx) +
        caption(16, 240, '相对位置偏置不改变 Q/K 向量本身，而是在 Logits 空间直接施加按距离与头部分层的可学习先验。', ctx, { fs: 10 });
    } else if (isAbs) {
      svgInner =
        caption(16, 20, `${ctx.name} · 学习式绝对位置嵌入：在进入第 0 层前与 Token 向量一次性相加`, ctx, { bold: true, color: '#24252a' }) +
        box(18, 92, 126, 60, '位置索引 m', `0 .. ${ctxInfo.maxCtx ? ctxInfo.maxCtx - 1 : 1023}`, 'io', ctx) +
        wire('M144 122H192', uid, 'teal') +
        box(194, 88, 168, 68, '可学习位置矩阵 W_pe', `[${ctxInfo.maxCtx || 1024}, ${ctx.dVal(ctx.D, 'D')}]`, 'dark', ctx) +
        wire('M362 122H422', uid, 'teal') +
        pill(392, 94, ctx.shape(B, Tq, ctx.dVal(ctx.D, 'D')), ctx, { color: '#1f6f65' }) +
        opNode(435, 122, '+', 'red', ctx) +
        box(384, 24, 102, 42, 'W_te[x_t]', 'Token 嵌入', 'base', ctx) +
        wire('M435 66V108', uid, 'base') +
        wire('M448 122H500', uid, 'red') +
        box(502, 92, 160, 60, '进入 48 层 MHA', '层内不再重复注入位置', 'gold', ctx) +
        caption(16, 236, '局限：位置表长度在预训练时固定，无法直接外推超过上限；且深层经过多次残差叠加后位置信号逐渐稀释。', ctx, { fs: 10 });
    } else {
      // RoPE / p-RoPE / Decoupled RoPE / YaRN / RoPE+NoPE
      const freqLabel = hasYaRN ? `YaRN 分段频率 θ'ᵢ (s=${ctxInfo.nativeCtx && ctxInfo.maxCtx ? Math.round(ctxInfo.maxCtx / ctxInfo.nativeCtx) : 's'}×)` : `频率基 θᵢ = b^(-2i/${ctx.dVal(rotDim, 'd')})`;
      svgInner =
        caption(16, 20, `${ctx.name} · ${variantTitle}  |  旋转子空间 d_rot = ${ctx.dVal(rotDim, 'd_rot')}${nopeDim ? `，未旋转 NoPE = ${nopeDim}` : ''}`, ctx, { bold: true, color: '#24252a' }) +
        box(16, 46, 134, 52, isDecoupled ? '解耦位置分支 q_R / k_R' : '输入 Q / K 头向量', qShape, 'io', ctx) +
        box(16, 152, 134, 54, '位置相位表 m·θᵢ', freqLabel, 'teal', ctx) +
        wire('M150 72H208', uid, 'base') +
        wire('M150 179H254V152', uid, 'teal') +
        box(210, 44, 140, 108, '2D 复平面成对旋转', 'x₂ᵢcos(mθ) − x₂ᵢ₊₁sin(mθ)\n正交旋转保模长', 'dark', ctx) +
        pill(280, 136, `cos/sin ${cosShape}`, ctx, { fs: 9.5, color: '#1f6f65' }) +
        wire('M350 86H408', uid, 'base') +
        (isPartialRoPE
          ? box(16, 214, 240, 32, `p-RoPE 直通切片 (NoPE 维: ${nopeDim})`, '', 'gold', ctx) +
            wire('M256 230H456V146', uid, 'gold', true) +
            box(410, 56, 118, 88, '拼接 [x_rot ; x_nope]', `还原完整 d_h=${ctx.dVal(dh, 'dh')}`, 'gold', ctx) +
            wire('M528 100H556', uid, 'gold') +
            box(558, 66, 108, 68, '相对位置内积', 'qₘᵀkₙ = g(m−n)', 'red', ctx)
          : box(410, 56, 128, 72, '旋转后 Q̃ / K̃', isDecoupled ? '再与 q_C/k_C 拼接' : qShape, 'teal', ctx) +
            wire('M538 92H558', uid, 'red') +
            box(560, 56, 108, 72, '相对位置内积', '仅依赖 Δ = m − n', 'red', ctx) +
            caption(16, 236, isDecoupled
              ? `MLA 专有解耦设计：旋转仅作用于 ${drope} 维位置键 k_R，不污染 512 维低秩潜向量 c_KV，从而保住解码期矩阵吸收等价性。`
              : isHybridNoPE
                ? 'RoPE 与 NoPE 按周期交替排布：局部/旋转层精准捕捉近距相对位置，NoPE 层规避长距相位衰减、提升超长检索召回。'
                : hasYaRN
                  ? `YaRN 保留高频维不缩放（保护局部语法）、对低频维线性插值并引入注意力温度缩放 √t，将上下文无损扩展至 ${ctxInfo.maxCtx ? ctx.num(ctxInfo.maxCtx) : '超长窗口'}。`
                  : 'RoPE 通过正交旋转矩阵 R_m 将绝对位置编码转化为内积空间中的相对位移 R_{n-m}，且不消耗额外可训练参数。',
              ctx, { fs: 10 }));
    }

    const formula = isAbs
      ? 'h_0[m] = W_{te}[x_m] + W_{pe}[m]'
      : isRelBias
        ? 'Attn(Q, K, V) = Softmax(QKᵀ / √d_h + B(i − j) + M_causal) · V'
        : isPureNoPE
          ? 'Attn(Q, K, V) = Softmax(QKᵀ / √d_h + M_causal) · V   (无显式位置旋转)'
          : hasYaRN
            ? 'R(m, θ\'_i) = [[cos(mθ\'_i), -sin(mθ\'_i)], [sin(mθ\'_i), cos(mθ\'_i)]],  θ\'_i = (1-γ_i)θ_i/s + γ_iθ_i,  scale = (0.1 ln s + 1)²'
            : '⟨R_m q, R_n k⟩ = qᵀ R_{n-m} k,   θ_i = base^{-2i / d_rot}';

    const flopsVal = !isAbs && !isRelBias && !isPureNoPE && Hq && rotDim
      ? 6 * B * Tq * (Hq + (Hkv || 1)) * rotDim : null;

    return {
      id: 'pos_rope',
      name: variantTitle,
      enName: isAbs ? 'Learned Absolute Positional Embedding' : isRelBias ? 'Relative Position Bias' : isPureNoPE ? 'NoPE (No Positional Encoding)' : isPartialRoPE ? 'Partial Rotary Position Embedding (p-RoPE)' : hasYaRN ? 'RoPE + YaRN Context Scaling' : 'Rotary Position Embedding (RoPE)',
      category: 'io',
      categoryLabel: '输入与嵌入',
      tagline: isPureNoPE
        ? '彻底省去位置旋转，以因果掩码与递推状态自然编码序列秩序，实现超长上下文零频率衰减。'
        : isPartialRoPE
          ? `仅对头维前 ${rotDim || '50%'} 维施加旋转、其余维度保留 NoPE，兼顾近距定位精度与长程外推泛化。`
          : `通过复平面正交旋转将绝对索引 m 转化为点积相对位移 (m − n)，零可训练参数且支持 ${ctxInfo.maxCtx ? ctx.num(ctxInfo.maxCtx) : '长'} 上下文。`,
      summary: `${ctx.name} 的位置编码路线为「${variantTitle}」（上下文：${ctxInfo.hasYaRN ? `原生 ${ctx.num(ctxInfo.nativeCtx)}，YaRN 外推至 ${ctx.num(ctxInfo.maxCtx)}` : (ctx.m && ctx.m.context) || '未公开'}）。` +
        (isDecoupled
          ? `在 MLA 框架中，由于低秩压缩矩阵 W_UK 位于 K 侧，若直接对整条 K 施加 RoPE 会破坏解码期矩阵吸收；因此本模型单独划出 ${drope} 维解耦位置通道 (q_R, k_R) 执行旋转。`
          : isHybridNoPE
            ? `通过周期性关闭部分层的 RoPE（NoPE 层），既保留了 RoPE 的局部精确相对位置归纳偏置，又消除了超长距离下高频旋转的注意力衰减。`
            : hasYaRN
              ? `借助 YaRN（Yet another RoPE extensioN）按波长对不同频率维分段插值，避免低频分量失真并保持短距离分辨率，再辅以温度缩放因子稳定 Softmax 熵。`
              : `旋转变换为逐元素乘加操作，几乎不增加 FLOPs，却决定了模型对长文本检索、代码跨文件引用与多轮对话的定位上限。`),
      formula,
      svg: svgDoc(uid, 265, svgInner, `${ctx.name} 位置编码内部机理图`, ctx),
      ioSummary: {
        input: isAbs ? `${ctx.shape(B, Tq)} (int64)` : `${qShape} (${getDtype(ctx)})`,
        output: isAbs ? ctx.shape(B, Tq, ctx.dVal(ctx.D, 'D')) : `${qShape} (${getDtype(ctx)})`,
        params: isAbs ? fmtEstimate(ctx.D && ctxInfo.maxCtx ? ctx.D * ctxInfo.maxCtx : null, ctx.fmtParams, 'T_max · D') : isRelBias ? `每层每头相对距离偏置桶（极小，< 0.01M）` : '0 可训练参数（仅预计算 cos/sin 缓存表）',
        kvOrState: isDecoupled ? `解耦位置键 k_R 跨所有头共享，单 token 仅占 ${drope * getBytes(ctx)} B / 层` : '无额外 KV 维度开销（旋转就地写入已缓存 K 向量）',
        flops: fmtEstimate(flopsVal, ctx.fmtFlops, isPureNoPE ? '0 FLOPs' : '6·B·Tq·(Hq+Hkv)·d_rot（逐元素算子）'),
      },
      dataflow: [
        { step: '01', op: '构建逆频率向量 θ_i', inShape: `[${rotDim ? rotDim / 2 : 'd_rot/2'}]`, weightShape: '—', outShape: `[${rotDim ? rotDim / 2 : 'd_rot/2'}]`, note: hasYaRN ? '按波长阈值划分高频保留区、低频插值区与过渡斜坡区（YaRN NTK-by-parts）。' : '以几何级数生成高低频角速度，低维捕捉局部近邻，高维捕捉远程语义。' },
        { step: '02', op: '相位外积与查表', inShape: ctx.shape(B, Tq), weightShape: `[${Skv}, ${rotDim ? rotDim / 2 : 'd_rot/2'}]`, outShape: cosShape, note: `根据 position_ids 索引 cos(mθ) 与 sin(mθ)，常驻显存共享表跨全模型 L 层复用。` },
        { step: '03', op: isPartialRoPE ? '切分旋转维与直通维' : isDecoupled ? '分离解耦位置子向量' : '提取偶数/奇数旋转对', inShape: ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(dh || rotDim, 'dh')), weightShape: '—', outShape: qShape, note: isPartialRoPE ? `前 ${rotDim || '50%'} 维送入 RoPE，后 ${nopeDim || '50%'} 维作为 NoPE 保留绝对语义特征。` : isDecoupled ? `将 ${drope} 维位置通道与内容通道物理隔离，确保内容通道可做矩阵吸收。` : '每 2 个相邻特征构成一个 2D 复平面坐标 (x_{2i}, x_{2i+1})。' },
        { step: '04', op: '2D 复数旋转变换', inShape: qShape, weightShape: cosShape, outShape: qShape, note: '执行 x·cos + rotate_half(x)·sin，常在 FP32 下计算三角项以防长序列相位漂移。' },
        { step: '05', op: '写入旋转后 K 缓存', inShape: ctx.shape(B, ctx.dVal(isDecoupled ? 1 : Hkv, 'Hkv'), Tq, ctx.dVal(rotDim, 'd_rot')), weightShape: '—', outShape: ctx.shape(B, ctx.dVal(isDecoupled ? 1 : Hkv, 'Hkv'), Skv, ctx.dVal(rotDim, 'd_rot')), note: '先做 RoPE 再写入 KV Cache，避免历史 token 在每次解码步重复旋转。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: (isPureNoPE ? 'NoPEIdentity' : hasYaRN ? 'YaRNRotaryEmbedding' : 'RotaryPositionalEmbedding') + ' (nn.Module) — 已注入本模型维度',
      code: isPureNoPE ? [
        'import math, torch',
        'import torch.nn as nn',
        'import torch.nn.functional as F',
        '',
        'class NoPECausalAttentionBridge(nn.Module):',
        '    """无位置编码（NoPE）：取消显式位置旋转，依托因果掩码与递推状态编码序列秩序。"""',
        '    def __init__(',
        '        self,',
        `        n_q_heads: int = ${pyNum(Hq, 32, 'Hq')}`,
        `        n_kv_heads: int = ${pyNum(Hkv, 2, 'Hkv')}`,
        `        head_dim: int = ${pyNum(dh, 128, 'dh')}`,
        '    ):',
        '        super().__init__()',
        '        self.hq = n_q_heads',
        '        self.hkv = n_kv_heads',
        '        self.dh = head_dim',
        '        self.scale = 1.0 / math.sqrt(head_dim)',
        '',
        '    def apply_position(self, q: torch.Tensor, k: torch.Tensor, position_ids: torch.Tensor):',
        `        # q: ${ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(dh, 'dh'))}, k: ${ctx.shape(B, ctx.dVal(Hkv, 'Hkv'), Tq, ctx.dVal(dh, 'dh'))}`,
        '        # NoPE 严格保持 Q/K 向量原样，杜绝超长外推下的 RoPE 频段混叠',
        '        return q, k',
        '',
        '    def forward(self, q: torch.Tensor, k: torch.Tensor, v: torch.Tensor, position_ids: torch.Tensor):',
        '        q, k = self.apply_position(q, k, position_ids)',
        '        # 因果掩码本身是非对称算子：位置 t 只能聚合 0..t，隐式编码相对距离',
        '        group = max(1, self.hq // self.hkv)',
        '        k_g = k.repeat_interleave(group, dim=1)',
        '        v_g = v.repeat_interleave(group, dim=1)',
        `        out = F.scaled_dot_product_attention(q, k_g, v_g, is_causal=(q.shape[2] > 1))`,
        `        return out  # ${ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(dh, 'dh'))}`,
      ].join('\n') : [
        'import math, torch, torch.nn as nn',
        '',
        `class ${hasYaRN ? 'YaRNRotaryEmbedding' : 'RotaryPositionalEmbedding'}(nn.Module):`,
        '    def __init__(',
        '        self,',
        `        head_dim: int = ${pyNum(dh || rotDim, 128, 'dh')}`,
        `        rotary_dim: int = ${pyNum(rotDim, 64, 'd_rot')}`,
        '        base: float = 1000000.0,',
        `        scale_factor: float = ${hasYaRN && ctxInfo.nativeCtx && ctxInfo.maxCtx ? (ctxInfo.maxCtx / ctxInfo.nativeCtx).toFixed(1) : '1.0'},`,
        '    ):',
        '        super().__init__()',
        '        self.head_dim = head_dim',
        '        self.rotary_dim = rotary_dim',
        '        inv_freq = 1.0 / (base ** (torch.arange(0, rotary_dim, 2).float() / rotary_dim))',
        '        if scale_factor > 1.0:  # YaRN 低频插值简化示意',
        '            ramp = torch.linspace(0.0, 1.0, rotary_dim // 2)',
        '            inv_freq = (1.0 - ramp) * inv_freq + ramp * (inv_freq / scale_factor)',
        '            self.attn_scale = 0.1 * math.log(scale_factor) + 1.0',
        '        else:',
        '            self.attn_scale = 1.0',
        '        self.register_buffer("inv_freq", inv_freq, persistent=False)',
        '',
        '    @staticmethod',
        '    def _rotate_half(x: torch.Tensor) -> torch.Tensor:',
        '        x1, x2 = x.chunk(2, dim=-1)',
        '        return torch.cat((-x2, x1), dim=-1)',
        '',
        '    def forward(self, q: torch.Tensor, k: torch.Tensor, position_ids: torch.Tensor):',
        '        # 1) 计算当前位置余弦/正弦相位表 (FP32 防长距精度丢失)',
        `        freqs = torch.einsum("bt,d->btd", position_ids.float(), self.inv_freq)  # [${B}, ${Tq}, d_rot/2]`,
        '        emb = torch.cat((freqs, freqs), dim=-1)[:, None, :, :]                 # [B, 1, Tq, d_rot]',
        '        cos, sin = emb.cos().to(q.dtype) * self.attn_scale, emb.sin().to(q.dtype) * self.attn_scale',
        '        # 2) 支持全维 RoPE 与 p-RoPE 部分旋转',
        '        q_rot, q_pass = q[..., :self.rotary_dim], q[..., self.rotary_dim:]',
        '        k_rot, k_pass = k[..., :self.rotary_dim], k[..., self.rotary_dim:]',
        `        q_rot = (q_rot * cos) + (self._rotate_half(q_rot) * sin)               # ${qShape}`,
        '        k_rot = (k_rot * cos) + (self._rotate_half(k_rot) * sin)',
        '        if self.rotary_dim < self.head_dim:',
        '            return torch.cat((q_rot, q_pass), dim=-1), torch.cat((k_rot, k_pass), dim=-1)',
        '        return q_rot, k_rot',
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: isDecoupled ? `将旋转维度压缩至 ${drope} 维并全头共享，使位置键仅消耗极少 KV 带宽，同时保全内容潜向量的低秩压缩率。` : 'RoPE 不增加 KV 缓存体积，但在推理前缀复用（Prefix Caching）时，历史 KV 绑定了写入时的绝对位置，改变前缀长度需要重新旋转。' },
        { label: '架构设计权衡', text: isPartialRoPE ? 'p-RoPE 将部分头维留作纯内容通道，减弱了超长上下文里的位置过拟合，已在 Gemma 4、MiniMax M2 等新架构中验证有效。' : 'RoPE 基底 θ 从早期的 10,000 演进到现代的 500,000–10,000,000（ABF），再结合 YaRN/NoPE 才打通了百万 token 级长窗。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variantTitle}；上下文规格 ${ctxInfo.raw || '未公开'}，旋转维 d_rot=${rotDim ? ctx.num(rotDim) : '未公开'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'rope',
    };
  }

  /* ==========================================================================
     4. norm_rms — RMSNorm / L2 均方根归一化 (Pre / Post / Sandwich / L2)
     ========================================================================== */
  function norm_rms(ctx) {
    const uid = makeUid('norm_rms', ctx);
    const p = ctx.p || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const D = posInt(ctx.D) || posInt(p.width);
    const L = posInt(ctx.L) || posInt(p.layers);
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const isL2 = p.norm === 'L2 Norm';
    const isGemma = Boolean(p.gemmaText || /gemma/i.test(ctx.key || ''));
    const stack = p.stack || 'serial';

    const placement = stack === 'post' ? '残差内部 Post-Norm'
      : stack === 'sandwich' ? '双侧夹心 Sandwich-Norm'
      : stack === 'parallel' ? '并行共享 Pre-Norm'
      : '标准前置 Pre-Norm';

    const normsPerLayer = stack === 'sandwich' ? 4 : stack === 'parallel' ? 1 : 2;
    const totalNormParams = D && L ? D * (normsPerLayer * L + 1) : null;
    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const statShape = ctx.shape(B, Tq, 1);
    const flopsVal = D ? 4 * B * Tq * D : null;

    const svg = svgDoc(uid, 265,
      caption(16, 20, `${ctx.name} · ${isL2 ? 'L2 球面归一化' : 'RMSNorm 均方根归一化'}  |  布局：${placement}${isGemma ? ' · Gemma (1+γ) 零中心权重' : ''}`, ctx, { bold: true, color: '#24252a' }) +
      box(16, 100, 96, 54, '输入张量 x', xShape, 'io', ctx) +
      wire('M112 127H144', uid, 'base') +
      box(146, 100, 74, 54, '转 FP32', '防溢出下溢', 'gold', ctx) +
      // Top reduction path
      wire('M220 127H242V56H262', uid, 'teal') +
      // Bottom direct path
      wire('M220 127H426', uid, 'base') +
      box(264, 30, 128, 52, isL2 ? 'L2 范数 ||x||₂' : '均方根统计 RMS(x)', isL2 ? '√(Σ xᵢ² + ε)' : '√(mean(x²) + ε)', 'dark', ctx) +
      pill(440, 56, statShape, ctx, { color: '#1f6f65' }) +
      wire('M392 56H440V113', uid, 'teal') +
      opNode(440, 127, '÷', 'teal', ctx) +
      wire('M453 127H486', uid, 'teal') +
      (isL2
        ? box(488, 98, 76, 58, '单位球面', '无仿射γ', 'gold', ctx)
        : box(488, 98, 76, 58, isGemma ? '⊙ (1 + γ)' : '⊙ γ 缩放', `γ ∈ ℝ^${ctx.dVal(D, 'D')}`, 'gold', ctx)) +
      wire('M564 127H586', uid, 'gold') +
      box(588, 100, 80, 54, `转 ${dtype}`, xShape, 'red', ctx) +
      // Placement mini schematic strip at bottom
      frame(16, 184, 650, 64, `本模型归一化放置位置：${placement}`, 'io', ctx) +
      caption(28, 220, stack === 'post'
        ? 'OLMo 式残差内部 Post-Norm：h = x + RMSNorm(Sublayer(x))  —  先压制子层幅值再汇入干净残差总线，抑制深层激活尖峰。'
        : stack === 'sandwich'
          ? '夹心 Sandwich-Norm：h = x + RMSNorm_post(Sublayer(RMSNorm_pre(x)))  —  子层前后双保险，显著稳定超深层与 FP8/BF16 混合精度训练。'
          : stack === 'parallel'
            ? '并行共享 Pre-Norm：y = RMSNorm(x) 同时喂入注意力与前馈两支路，减少一次显存往返与同步开销。'
            : '标准 Pre-Norm：h = x + Sublayer(RMSNorm(x))  —  梯度沿恒等旁路直达底层，是现代百层大模型的默认基线。',
        ctx, { fs: 10.5, color: '#24252a' }),
      `${ctx.name} RMSNorm 内部计算与布局图`, ctx);

    return {
      id: 'norm_rms',
      name: `${isL2 ? 'L2 归一化' : 'RMSNorm 均方根归一化'}（${placement}）`,
      enName: isL2 ? 'L2 Hypersphere Normalization' : `RMSNorm · ${stack === 'sandwich' ? 'Sandwich-Norm' : stack === 'post' ? 'Inside-Residual Post-Norm' : 'Pre-Norm'}`,
      category: 'norm',
      categoryLabel: '归一化与残差',
      tagline: `省去均值中心化，单趟归约稳定 ${ctx.dVal(D, 'D')} 维隐藏激活方差，以 ${placement} 护航深层梯度传播。`,
      summary: `${ctx.name} 在主干中采用「${placement}」排布的 ${isL2 ? 'L2 Norm' : 'RMSNorm'}。相较传统 LayerNorm，RMSNorm 舍弃了减均值 μ 与偏置 β，仅通过均方根重缩放即可保持缩放不变性（Re-scaling Invariance），减少约 15%–20% 的归约同步延迟。实际执行时须在寄存器内将 ${dtype} 临时提升至 FP32 累加平方和，防止半精度溢出。`,
      formula: isL2
        ? `L2Norm(x) = x / √(Σ_{i=1}^{D} x_i² + ε)`
        : isGemma
          ? `RMSNorm(x) = [ x / √((1/D) Σ x_i² + ε) ] ⊙ (1 + γ),   γ ∈ ℝ^D`
          : `RMSNorm(x) = [ x / √((1/D) Σ x_i² + ε) ] ⊙ γ,   γ ∈ ℝ^D`,
      svg,
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: isL2 ? '0 可训练参数' : `单处 ${D ? ctx.num(D) : 'D'}；全主干约 ${fmtEstimate(totalNormParams, ctx.fmtParams, `${normsPerLayer}L·D`)}`,
        kvOrState: `无 KV 缓存；单次融合算子读写 HBM 共 ${fmtEstimate(D ? 2 * B * Tq * D * bytes : null, ctx.fmtBytes, '2·B·Tq·D·bytes')}`,
        flops: `约 ${fmtEstimate(flopsVal, ctx.fmtFlops, '4·B·Tq·D')}（强访存受限算子，推荐 Triton/CUDA Fused Add+RMSNorm）`,
      },
      dataflow: [
        { step: '01', op: 'FP32 精度提升', inShape: xShape, weightShape: '—', outShape: `${xShape} (FP32)`, note: `将 ${dtype} 隐状态升格至 FP32，防止 D=${ctx.dVal(D, 'D')} 维平方累加发生数值溢出。` },
        { step: '02', op: '逐元素平方与均值归约', inShape: xShape, weightShape: '—', outShape: statShape, note: isL2 ? '沿最后一维做 Warp Shuffle 求平方和。' : '沿特征维 D 执行单趟 Warp Reduce 求 mean(x²)，较 LayerNorm 省去均值计算。' },
        { step: '03', op: '加 ε 并取逆平方根', inShape: statShape, weightShape: '—', outShape: statShape, note: '使用硬件 SFU 指令计算 rsqrt(var + ε)，典型 ε = 1e-6 或 1e-5。' },
        { step: '04', op: '标准化广播相乘', inShape: `${xShape} × ${statShape}`, weightShape: '—', outShape: xShape, note: '将每个 token 的向量拉回单位均方根幅值，消除跨层激活幅值漂移。' },
        { step: '05', op: isL2 ? '回写主干精度' : '可学习增益 γ 缩放', inShape: xShape, weightShape: isL2 ? '—' : `[${ctx.dVal(D, 'D')}]`, outShape: `${xShape} (${dtype})`, note: isGemma ? 'Gemma 系列采用 (1+γ) 且初始化 γ=0，减小权重衰减对单位尺度的扰动。' : '保留逐通道表达自由度，完成后降精度回写 HBM。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: (isL2 ? 'L2Norm' : 'RMSNorm') + ' (nn.Module) — 已注入当前模型隐藏维度',
      code: [
        'import torch',
        'import torch.nn as nn',
        '',
        `class ${isL2 ? 'L2Norm' : 'RMSNorm'}(nn.Module):`,
        `    """${isL2 ? 'L2 球面归一化' : 'RMSNorm 均方根归一化'}（支持单算子与推理期 Fused Add+Norm）。"""`,
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        '        eps: float = 1e-6,',
        `        zero_centered: bool = ${isGemma ? 'True' : 'False'},`,
        '    ):',
        '        super().__init__()',
        '        self.d_model = d_model',
        '        self.eps = eps',
        '        self.zero_centered = zero_centered',
        ...(isL2
          ? ['        # L2 Norm 无可学习仿射权重，严格投影至单位超球面', '        self.weight = None']
          : ['        init_w = torch.zeros(d_model) if zero_centered else torch.ones(d_model)', '        self.weight = nn.Parameter(init_w)']),
        '',
        '    def _normalize_fp32(self, x_fp32: torch.Tensor) -> torch.Tensor:',
        ...(isL2
          ? [
              `        inv_norm = torch.rsqrt(x_fp32.pow(2).sum(dim=-1, keepdim=True) + self.eps)  # ${statShape}`,
              `        return x_fp32 * inv_norm                         # ${xShape}`,
            ]
          : [
              `        var = x_fp32.pow(2).mean(dim=-1, keepdim=True)   # ${statShape}`,
              `        y = x_fp32 * torch.rsqrt(var + self.eps)         # ${xShape}`,
              '        scale = (1.0 + self.weight.float()) if self.zero_centered else self.weight.float()',
              `        return y * scale                                 # ${xShape}`,
            ]),
        '',
        '    def forward(self, x: torch.Tensor) -> torch.Tensor:',
        `        orig_dtype = x.dtype                             # ${xShape} (${dtype})`,
        `        return self._normalize_fp32(x.float()).to(orig_dtype)  # ${xShape}`,
        '',
        '    def fused_add_norm(self, delta: torch.Tensor, residual: torch.Tensor):',
        '        # 工程标配：把残差加法与下一子层归一化融进单次 HBM 读写（省 50% 带宽）',
        `        updated_res = residual + delta                   # ${xShape}`,
        `        normed = self.forward(updated_res)               # ${xShape}`,
        '        return normed, updated_res',
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: 'RMSNorm 自身参数量微乎其微（不足总参的 0.01%），但在小批量 Decode 时频繁读写主干张量；工程上必做 Residual-Add + RMSNorm 算子融合，可立省 50% 显存往返。' },
        { label: '架构设计权衡', text: stack === 'sandwich' ? '夹心双归一化（Pre+Post）付出 2× 归一化延迟，换取了百层与低精度训练中对「异常值尖峰（Activation Outliers）」的极强压制力。' : stack === 'post' ? '残差内部 Post-Norm 既避免了传统 Post-Norm 梯度消失，又解决了 Pre-Norm 深层特征方差随层数线性膨胀的顽疾。' : 'Pre-RMSNorm 简单高效，但在超深层常需配合 QK-Norm 或 Sandwich-Norm 抑制注意力熵坍缩。' },
        { label: '本模型实测特征', text: `${ctx.name}：特征维 D=${D ? ctx.num(D) : '未公开'}，主干 ${L ? ctx.num(L) : 'L'} 层，每层配置约 ${normsPerLayer} 处主干归一化（${placement}）。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'modern-norm-ffn',
    };
  }

  /* ==========================================================================
     5. norm_layer — LayerNorm 层归一化
     ========================================================================== */
  function norm_layer(ctx) {
    const uid = makeUid('norm_layer', ctx);
    const p = ctx.p || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const D = posInt(ctx.D) || posInt(p.width);
    const L = posInt(ctx.L) || posInt(p.layers);
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const isParallel = p.stack === 'parallel';

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const statShape = ctx.shape(B, Tq, 1);
    const perParams = D ? 2 * D : null;
    const normsPerLayer = isParallel ? 1 : 2;
    const totalParams = D && L ? 2 * D * (normsPerLayer * L + 1) : null;
    const flopsVal = D ? 6 * B * Tq * D : null;

    const svg = svgDoc(uid, 265,
      caption(16, 20, `${ctx.name} · 标准 LayerNorm（双统计量中心化 ＋ 仿射变换 γ, β）${isParallel ? ' · 并行残差共享' : ''}`, ctx, { bold: true, color: '#24252a' }) +
      box(14, 100, 84, 54, '输入 x', xShape, 'io', ctx) +
      wire('M98 127H128', uid, 'base') +
      wire('M114 127V56H134', uid, 'teal') +
      box(136, 30, 106, 52, '均值归约 μ', 'mean(x) 沿 D 维', 'teal', ctx) +
      pill(268, 56, statShape, ctx, { color: '#1f6f65' }) +
      wire('M242 56H268V114', uid, 'teal') +
      wire('M128 127H254', uid, 'base') +
      opNode(268, 127, '−', 'teal', ctx) +
      wire('M281 127H382', uid, 'base') +
      wire('M302 127V192H320', uid, 'gold') +
      box(322, 166, 132, 52, '方差归约 σ²', 'mean((x−μ)²) + ε', 'dark', ctx) +
      wire('M388 166V141', uid, 'gold') +
      opNode(388, 127, '÷', 'gold', ctx) +
      wire('M401 127H438', uid, 'gold') +
      box(440, 96, 118, 62, '仿射变换 γ, β', `⊙ γ + β (2×${ctx.dVal(D, 'D')})`, 'gold', ctx) +
      wire('M558 127H584', uid, 'red') +
      box(586, 100, 82, 54, `输出 ${dtype}`, xShape, 'red', ctx) +
      caption(16, 244, isParallel
        ? '并行残差块中，单次 LayerNorm 同时服务于注意力与 FFN 两路分支，抵消了双统计量归约的额外开销。'
        : '相比 RMSNorm，LayerNorm 多执行一次均值中心化 (x−μ) 与偏置项 (+β)，保证输出严格零均值、单位方差。',
        ctx, { fs: 10 }),
      `${ctx.name} LayerNorm 内部结构图`, ctx);

    return {
      id: 'norm_layer',
      name: `LayerNorm 层归一化（${isParallel ? '并行共享前置' : '标准双统计量'}）`,
      enName: 'Layer Normalization (Mean + Variance + Affine)',
      category: 'norm',
      categoryLabel: '归一化与残差',
      tagline: `对每个 token 沿 ${ctx.dVal(D, 'D')} 维同时消除均值平移 μ 与方差尺度 σ，并附带可学习增益 γ 与偏置 β。`,
      summary: `${ctx.name} 在主干中保留了经典 LayerNorm 算子（每处含 γ、β 共 ${perParams ? ctx.num(perParams) : '2·D'} 参数）。通过在最后一个特征维度上计算均值 μ 与方差 σ²，LayerNorm 同时具备平移不变性与缩放不变性；${isParallel ? '在本模型的并行残差结构中，每层仅需一次前置 LayerNorm 即可同时驱动注意力和前馈分支。' : '现代大多数新模型已转向省去减均值步骤的 RMSNorm，因此 LayerNorm 成为对照早期 GPT-2 与特定并行架构演进的关键标尺。'}`,
      formula: `LayerNorm(x) = [ (x − μ) / √(σ² + ε) ] ⊙ γ + β,   μ = mean(x),  σ² = mean((x − μ)²)`,
      svg,
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: `单处 ${perParams ? ctx.num(perParams) : '2·D'}；全主干约 ${fmtEstimate(totalParams, ctx.fmtParams, `${2 * normsPerLayer}L·D`)}`,
        kvOrState: `无 KV 缓存；单次读写 HBM 约 ${fmtEstimate(D ? 2 * B * Tq * D * bytes : null, ctx.fmtBytes, '2·B·Tq·D·bytes')}`,
        flops: `约 ${fmtEstimate(flopsVal, ctx.fmtFlops, '6·B·Tq·D')}（两次统计归约或单趟 Welford 算法）`,
      },
      dataflow: [
        { step: '01', op: 'FP32 精度提升', inShape: xShape, weightShape: '—', outShape: `${xShape} (FP32)`, note: '统一升格至 FP32 以防均值与平方差累加产生灾难性抵消。' },
        { step: '02', op: '均值归约 μ', inShape: xShape, weightShape: '—', outShape: statShape, note: '沿特征维 D 归约求均值，这是比 RMSNorm 多出的核心统计量。' },
        { step: '03', op: '中心化与方差 σ²', inShape: xShape, weightShape: '—', outShape: statShape, note: '计算 x_c = x − μ 并求均方 mean(x_c²)；高性能内核使用单趟 Welford 在线算法避免重复读 SRAM。' },
        { step: '04', op: '标准化缩放', inShape: `${xShape} × ${statShape}`, weightShape: '—', outShape: xShape, note: '乘以 rsqrt(σ² + ε)，使每个 token 激活落入零均值、单位方差分布。' },
        { step: '05', op: '可学习仿射 γ, β', inShape: xShape, weightShape: `2 × [${ctx.dVal(D, 'D')}]`, outShape: `${xShape} (${dtype})`, note: '恢复通道级表达偏置与尺度，随后降回目标精度输出。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'LayerNorm (nn.Module) — 已注入当前模型超参',
      code: [
        'import torch',
        'import torch.nn as nn',
        '',
        'class LayerNorm(nn.Module):',
        '    """标准双统计量层归一化（均值中心化 μ ＋ 方差归一 σ² ＋ 仿射 γ, β）。"""',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 1600, 'D')}`,
        '        eps: float = 1e-5,',
        '        bias: bool = True,',
        '    ):',
        '        super().__init__()',
        '        self.d_model = d_model',
        '        self.eps = eps',
        '        self.weight = nn.Parameter(torch.ones(d_model))',
        '        self.bias = nn.Parameter(torch.zeros(d_model)) if bias else None',
        '',
        '    def forward(self, x: torch.Tensor) -> torch.Tensor:',
        `        orig_dtype = x.dtype                             # ${xShape} (${dtype})`,
        '        xf = x.float()                                   # FP32 累加防抵消',
        `        mean = xf.mean(dim=-1, keepdim=True)             # ${statShape}`,
        `        centered = xf - mean                             # ${xShape} 均值归零`,
        `        var = centered.pow(2).mean(dim=-1, keepdim=True) # ${statShape}`,
        `        y = centered * torch.rsqrt(var + self.eps)       # ${xShape} 单位方差`,
        '        y = y * self.weight.float()',
        '        if self.bias is not None:',
        '            y = y + self.bias.float()',
        `        return y.to(orig_dtype)                          # ${xShape}`,
        '',
        '    def fused_add_layernorm(self, delta: torch.Tensor, residual: torch.Tensor):',
        `        updated = residual + delta                       # ${xShape}`,
        `        return self.forward(updated), updated            # 单趟融合减半访存`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: '不产生 KV 缓存；单次执行须加载权重 γ、β 及整块激活张量，属于高访存比算子，在推理中依赖 cuDNN / Triton 融合内核实现单趟读取。' },
        { label: '架构设计权衡', text: '实验表明大语言模型自回归收敛主要依赖重缩放不变性而非均值平移不变性，因此 2023 年后主流架构普遍以 RMSNorm 替代 LayerNorm；但带偏置 LayerNorm 在部分早期或并行块（如 Cohere/Aya）中仍被沿用。' },
        { label: '本模型实测特征', text: `${ctx.name} 使用 ${p.norm || 'LayerNorm'}，主干维度 D=${D ? ctx.num(D) : '未公开'}，堆叠方式为 ${p.stack || 'serial'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'transformer',
    };
  }

  /* ==========================================================================
     6. qk_norm — QK-Norm 查询/键归一化 (Per-Head RMSNorm / Full-Width / L2 Clip)
     ========================================================================== */
  function qk_norm(ctx) {
    const uid = makeUid('qk_norm', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const Hkv = posInt(ctx.Hkv) || posInt(p.kv);
    const dh = getDh(ctx);
    const dtype = getDtype(ctx);
    const txt = txtOf(ctx);

    const isFullWidth = /拆分为多头前对全部|global rmsnorm|full[- ]width/i.test(txt) || /minimax-m2/i.test(ctx.key || '');
    const isL2Clip = /l2 clip|l2 norm/i.test(txt) || p.norm === 'L2 Norm';
    const isGemmaVNorm = Boolean(p.gemmaText && p.kvSameProjection);
    const enabled = Boolean(p.qk || /qk[- ]?norm|q\/k l2/i.test(txt));

    const variant = isFullWidth ? '拆头前全宽 Q/K RMSNorm'
      : isL2Clip ? 'Q/K L2 归一化与裁剪'
      : isGemmaVNorm ? '逐头 Q/K RMSNorm ＋ 全局 V 无参归一化'
      : enabled ? '逐头 QK-Norm（RoPE 前施用）'
      : '未启用 QK-Norm（参考对照）';

    const qHeadShape = ctx.shape(B, Tq, ctx.dVal(Hq, 'Hq'), ctx.dVal(dh, 'dh'));
    const kHeadShape = ctx.shape(B, Tq, ctx.dVal(Hkv, 'Hkv'), ctx.dVal(dh, 'dh'));
    const vHeadShape = kHeadShape;
    const perLayerParams = isL2Clip ? 0 : isFullWidth && Hq && Hkv && dh ? (Hq + Hkv) * dh : (dh ? 2 * dh : null);
    const flopsVal = Hq && Hkv && dh ? 4 * B * Tq * (Hq + Hkv) * dh : null;

    const svg = svgDoc(uid, 270,
      caption(16, 20, `${ctx.name} · ${variant}  |  核心目标：封顶 QKᵀ 点积幅值，阻断注意力熵坍缩`, ctx, { bold: true, color: '#24252a' }) +
      // Q track
      box(16, 36, 122, 48, 'Q 线性投影', qHeadShape, 'io', ctx) +
      wire('M138 60H186', uid, 'base') +
      box(188, 34, 134, 52, isL2Clip ? 'Q L2 Norm' : 'Q-Norm (RMSNorm)', isFullWidth ? '全宽投影维归约' : `逐头 d_h=${ctx.dVal(dh, 'dh')}`, 'teal', ctx) +
      wire('M322 60H368', uid, 'teal') +
      box(370, 36, 92, 48, '施加 RoPE', '旋转位置编码', 'gold', ctx) +
      // K track
      box(16, 110, 122, 48, 'K 线性投影', kHeadShape, 'io', ctx) +
      wire('M138 134H186', uid, 'base') +
      box(188, 108, 134, 52, isL2Clip ? 'K L2 Norm' : 'K-Norm (RMSNorm)', isFullWidth ? '全宽投影维归约' : `逐头 d_h=${ctx.dVal(dh, 'dh')}`, 'teal', ctx) +
      wire('M322 134H368', uid, 'teal') +
      box(370, 110, 92, 48, '施加 RoPE', '再写入 KV 缓存', 'gold', ctx) +
      // V track
      box(16, 186, 122, 48, isGemmaVNorm ? '共享 K 投影 → V' : 'V 线性投影', vHeadShape, 'io', ctx) +
      wire('M138 210H186', uid, 'base', !isGemmaVNorm) +
      box(188, 186, 274, 48, isGemmaVNorm ? 'V 无参 RMSNorm（无 γ，不做 RoPE）' : 'V 旁路直通（不做 QK-Norm，不做 RoPE）', '直接写入 Value KV 缓存', isGemmaVNorm ? 'gold' : 'io', ctx) +
      // Merge to SDPA
      wire('M462 60H506V110', uid, 'red') +
      wire('M462 134H506', uid, 'red') +
      wire('M462 210H506V158', uid, 'base') +
      box(508, 86, 158, 96, '稳定化因果注意力', 'Q̂K̂ᵀ / √d_h 能量有界\n杜绝 Logit 爆炸', 'dark', ctx) +
      pill(587, 168, 'Var(Q̂·K̂) ≈ O(1)', ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
      caption(16, 254, enabled
        ? '必须先执行 QK-Norm 再施加 RoPE：因 RoPE 为正交旋转不改变向量 L2 范数，顺序严谨且保证 Q̂、K̂ 内积受控。'
        : `${ctx.name} 主干未开启标准 QK-Norm（可能改用 MLA 潜变量归一化或 Logit Softcap 控稳），上图展示标准对照路径。`,
        ctx, { fs: 10 }),
      `${ctx.name} QK-Norm 内部路径图`, ctx);

    return {
      id: 'qk_norm',
      name: variant,
      enName: isFullWidth ? 'Full-Width QK-RMSNorm' : isL2Clip ? 'QK L2 Normalization' : 'Per-Head QK-Norm (Pre-RoPE)',
      category: 'norm',
      categoryLabel: '归一化与残差',
      tagline: `在点积前约束 Q (${ctx.dVal(Hq, 'Hq')}头) 与 K (${ctx.dVal(Hkv, 'Hkv')}头) 的向量范数，从根源阻断大模型训练中的注意力 Logits 爆炸。`,
      summary: `${enabled ? `${ctx.name} 明确启用了「${variant}」` : `${ctx.name} 未在公开配置中启用逐头 QK-Norm（本页提供原理解剖对照）`}。当模型扩展至数十 B 以上并采用高学习率与低精度（BF16/FP8）训练时，W_Q 与 W_K 的权重增长会导致 QKᵀ 点积飙升，使 Softmax 坍缩成 One-hot（熵坍缩）并诱发 Loss Spike。对 Q、K 施加归一化可将点积方差锚定在 O(1) 常数级，几乎零参数成本换取显著训练稳定性。`,
      formula: isL2Clip
        ? `Q̂ = Q / max(‖Q‖₂, τ),   K̂ = K / max(‖K‖₂, τ),   Attn = Softmax(Q̂ K̂ᵀ / √d_h) V`
        : `Q̂ = RMSNorm_Q(Q),   K̂ = RMSNorm_K(K),   Attn = Softmax(RoPE(Q̂) RoPE(K̂)ᵀ / √d_h) V`,
      svg,
      ioSummary: {
        input: `Q ${qHeadShape} + K ${kHeadShape}`,
        output: `Q̂ ${qHeadShape} + K̂ ${kHeadShape} (${dtype})`,
        params: isL2Clip ? '0 可训练参数' : `单层约 ${perLayerParams ? ctx.num(perLayerParams) : '2·d_h'}（几乎为零）`,
        kvOrState: '归一化后的 K̂ 经 RoPE 写入既有 KV Cache，0 额外显存占用',
        flops: `约 ${fmtEstimate(flopsVal, ctx.fmtFlops, '4·B·Tq·(Hq+Hkv)·d_h')}（可与 QKV 投影及 RoPE 融合进同一 Kernel）`,
      },
      dataflow: [
        { step: '01', op: 'Q/K/V 线性投影', inShape: ctx.shape(B, Tq, ctx.dVal(ctx.D, 'D')), weightShape: 'W_Q, W_K, W_V', outShape: `Q ${qHeadShape}`, note: isFullWidth ? '保持完整 Q/K 投影宽度，在拆头前先跨全宽做一次 RMSNorm。' : '拆分为多头四维张量 [B, Tq, H, d_h]。' },
        { step: '02', op: 'Q 通道归一化', inShape: qHeadShape, weightShape: isL2Clip ? '—' : `[${ctx.dVal(dh, 'dh')}]`, outShape: qHeadShape, note: '沿单头特征维 d_h（或全宽）计算均方根并乘以 γ_Q，抑制离群 Query 范数。' },
        { step: '03', op: 'K 通道归一化', inShape: kHeadShape, weightShape: isL2Clip ? '—' : `[${ctx.dVal(dh, 'dh')}]`, outShape: kHeadShape, note: '独立 γ_K 约束历史 Key 范数，防止某些“注意力汇点” Key 垄断全局权重。' },
        { step: '04', op: isGemmaVNorm ? 'V 无参归一化' : 'V 支路直通', inShape: vHeadShape, weightShape: '—', outShape: vHeadShape, note: isGemmaVNorm ? 'Gemma 4 全局层共享 K/V 投影时，V 单独经过无参数 RMSNorm 区分语义角色。' : 'Value 不参与 Softmax 指数放大，通常保持原值以保留幅值信息。' },
        { step: '05', op: '执行 RoPE 与点积', inShape: qHeadShape, weightShape: 'cos/sin', outShape: ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.Skv || 4096), note: '正交旋转保持 Q̂、K̂ 模长不变，直接进入 FlashAttention 计算有界分数。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'QKHeadNorm (nn.Module) — 已注入本模型头数与头维',
      code: [
        'import torch, torch.nn as nn',
        '',
        'class QKHeadNorm(nn.Module):',
        '    def __init__(',
        '        self,',
        `        n_q_heads: int = ${pyNum(Hq, 32, 'Hq')}`,
        `        n_kv_heads: int = ${pyNum(Hkv, 8, 'Hkv')}`,
        `        head_dim: int = ${pyNum(dh, 128, 'dh')}`,
        `        full_width: bool = ${isFullWidth ? 'True' : 'False'},`,
        `        use_l2: bool = ${isL2Clip ? 'True' : 'False'},`,
        '        eps: float = 1e-6,',
        '    ):',
        '        super().__init__()',
        '        self.n_q_heads, self.n_kv_heads, self.head_dim = n_q_heads, n_kv_heads, head_dim',
        '        self.full_width, self.use_l2, self.eps = full_width, use_l2, eps',
        '        if not use_l2:',
        '            q_dim = n_q_heads * head_dim if full_width else head_dim',
        '            k_dim = n_kv_heads * head_dim if full_width else head_dim',
        '            self.q_gamma = nn.Parameter(torch.ones(q_dim))',
        '            self.k_gamma = nn.Parameter(torch.ones(k_dim))',
        '',
        '    def _norm(self, x: torch.Tensor, gamma: torch.Tensor | None) -> torch.Tensor:',
        '        xf = x.float()',
        '        if self.use_l2:',
        '            y = xf * torch.rsqrt(xf.pow(2).sum(dim=-1, keepdim=True) + self.eps)',
        '        else:',
        '            y = xf * torch.rsqrt(xf.pow(2).mean(dim=-1, keepdim=True) + self.eps) * gamma.float()',
        '        return y.to(x.dtype)',
        '',
        '    def forward(self, q: torch.Tensor, k: torch.Tensor):',
        `        # 输入 q: ${qHeadShape}, k: ${kHeadShape}`,
        '        if self.full_width:',
        '            B, Tq = q.shape[:2]',
        '            q = self._norm(q.reshape(B, Tq, -1), None if self.use_l2 else self.q_gamma).view(B, Tq, self.n_q_heads, self.head_dim)',
        '            k = self._norm(k.reshape(B, Tq, -1), None if self.use_l2 else self.k_gamma).view(B, Tq, self.n_kv_heads, self.head_dim)',
        '            return q, k',
        `        q = self._norm(q, None if self.use_l2 else self.q_gamma)  # ${qHeadShape}`,
        `        k = self._norm(k, None if self.use_l2 else self.k_gamma)  # ${kHeadShape}`,
        '        return q, k',
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: 'QK-Norm 既不改变 KV 缓存形状，也几乎不占参数空间；在 SGLang / vLLM 中通常与 QKV 分割、RoPE 合并为单个 CUDA Kernel，推理延迟开销低于 1%。' },
        { label: '架构设计权衡', text: '替代方案包括 Gemma 2 的 Attention Logit Softcapping（tanh 软截断），但 Softcapping 难以与标准 FlashAttention 内核高效融合；QK-Norm 在不改注意力内循环的前提下同样消除了训练尖峰，因而成为 2025–2026 主流共识。' },
        { label: '本模型实测特征', text: `${ctx.name}：${enabled ? `明确配置「${variant}」（Q 头 ${Hq || '?'} / KV 头 ${Hkv || '?'} / 头维 ${dh || '?'}）` : '公开结构未标注逐头 QK-Norm，请结合其 MLA 潜空间归一化或标准 Pre-Norm 配方观察'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'modern-norm-ffn',
    };
  }

  /* ==========================================================================
     7. residual_add — 残差连接与分支汇合 (Pre / Post / Sandwich / Parallel / Affine / BranchScale / Paired)
     ========================================================================== */
  function residual_add(ctx) {
    const uid = makeUid('residual_add', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const D = posInt(ctx.D) || posInt(p.width);
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const stack = p.stack || 'serial';
    const isAffine = Boolean(p.affineResidual);
    const bScale = typeof p.branchScale === 'number' ? p.branchScale : null;
    const isParallel = stack === 'parallel';
    const isSandwich = stack === 'sandwich';
    const isPost = stack === 'post';
    const isExpertFork = Boolean(p.expertFork);
    const isPaired = stack === 'paired' && !isAffine;

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));

    const variant = isAffine ? '仿射缩放残差汇合（Affine Residual）'
      : bScale ? `分支常数缩放残差（× ${bScale}）`
      : isParallel ? '并行双支路残差块（Parallel Residual）'
      : isExpertFork ? '双路前馈并行残差 ＋ 逐层缩放'
      : isSandwich ? '夹心双归一化残差（Sandwich Residual）'
      : isPost ? '残差内部后归一化（Inside-Residual Post-Norm）'
      : isPaired ? '成对逻辑块残差 ＋ Shortcut 旁路'
      : '标准 Pre-Norm 恒等残差连接';

    let svgInner = '';
    if (isParallel) {
      svgInner =
        caption(16, 20, `${ctx.name} · 并行残差块：单次归一化后 Attention 与 FFN 并行执行，同点汇入恒等旁路`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 108, 86, 52, '输入 x', xShape, 'io', ctx) +
        wire('M100 134H142', uid, 'base') +
        // Residual bypass across top
        wire('M118 134V34H516V120', uid, 'red', true) +
        pill(320, 34, `恒等残差旁路 x  ${xShape}`, ctx, { color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
        box(144, 108, 104, 52, `前置 ${p.norm || 'Norm'}`, '两支路共享', 'teal', ctx) +
        wire('M248 134H276V84H306', uid, 'base') +
        wire('M276 134V186H306', uid, 'gold') +
        box(308, 60, 146, 48, '序列混合 (Attn)', p.mixer || 'GQA', 'dark', ctx) +
        box(308, 162, 146, 48, '前馈网络 (FFN)', p.ffn || 'SwiGLU', 'gold', ctx) +
        wire('M454 84H502V124', uid, 'base') +
        wire('M454 186H502V144', uid, 'gold') +
        opNode(516, 134, '+', 'red', ctx, 15) +
        wire('M531 134H566', uid, 'red') +
        box(568, 104, 98, 60, '输出 h_out', xShape, 'base', ctx) +
        caption(16, 246, '优势：Attn 与 FFN 的输入线性投影可融合成一次大 GEMM，并减少一半跨卡 All-Reduce 通信次数。', ctx, { fs: 10 });
    } else if (isAffine) {
      svgInner =
        caption(16, 20, `${ctx.name} · 仿射残差汇合：计算支路与恒等旁路各自经可学习 (α, β) 缩放偏置后再相加`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 106, 86, 52, '输入 x', xShape, 'io', ctx) +
        wire('M100 132H144', uid, 'base') +
        wire('M120 132V52H284', uid, 'red', true) +
        box(286, 28, 174, 48, '旁路仿射变换', 'α_skip ⊙ x + β_skip', 'red', ctx) +
        wire('M460 52H516V118', uid, 'red') +
        box(146, 106, 94, 52, '前置 RMSNorm', '输入归一化', 'teal', ctx) +
        wire('M240 132H268', uid, 'base') +
        box(270, 106, 106, 52, '子层 F(x̂)', 'Attn / MoE', 'dark', ctx) +
        wire('M376 132H396', uid, 'base') +
        box(398, 106, 96, 52, '支路仿射', 'α_sub ⊙ F + β_sub', 'gold', ctx) +
        wire('M494 132H502', uid, 'gold') +
        opNode(516, 132, '+', 'red', ctx) +
        wire('M529 132H564', uid, 'red') +
        box(566, 102, 100, 60, '汇合输出 h', xShape, 'base', ctx) +
        caption(16, 238, 'Zaya1 风格仿射残差在每个汇合点学习逐通道混合增益，避免深层残差幅值被单一分支主导。', ctx, { fs: 10 });
    } else {
      // Serial Pre-Norm / Post-Norm / Sandwich / BranchScale / ExpertFork
      const hasPre = !isPost;
      const hasPost = isPost || isSandwich;
      svgInner =
        caption(16, 20, `${ctx.name} · ${variant}  |  反向传播梯度通路 ∂L/∂x = ∂L/∂h · (I + ∂F/∂x)`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 114, 82, 52, '输入 x', xShape, 'io', ctx) +
        wire('M96 140H134', uid, 'base') +
        // Identity highway top
        wire('M114 140V46H514V126', uid, 'red', true) +
        pill(314, 46, `恒等残差捷径 (Gradient Highway)  ${xShape}`, ctx, { color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
        (hasPre
          ? box(136, 114, 92, 52, `前置 ${p.norm || 'Norm'}`, '入支路前', 'teal', ctx) +
            wire('M228 140H252', uid, 'base') +
            box(254, 110, 112, 60, '核心子层 F', isExpertFork ? 'GQA / 并行FFN' : 'Attn 或 FFN/MoE', 'dark', ctx)
          : box(136, 110, 180, 60, '核心子层 F(x)', '无前置归一化，直接计算', 'dark', ctx)) +
        wire(hasPre ? 'M366 140H388' : 'M316 140H388', uid, 'base') +
        (hasPost
          ? box(390, 114, 102, 52, `后置 ${p.norm || 'Norm'}`, '汇合前稳幅', 'gold', ctx)
          : bScale
            ? box(390, 114, 102, 52, `常数缩放 ×${bScale}`, '深度方差控制', 'gold', ctx)
            : box(390, 114, 102, 52, '残差增量 Δx', xShape, 'gold', ctx)) +
        wire('M492 140H500', uid, 'gold') +
        opNode(514, 140, '+', 'red', ctx) +
        wire('M527 140H560', uid, 'red') +
        box(562, 110, 104, 60, isExpertFork ? '输出 · 逐层缩放' : '新隐状态 h', xShape, 'base', ctx) +
        caption(16, 238, bScale
          ? `Granite 式分支缩放：每个子层输出乘以常数 ${bScale} 后再加回原残差，抑制超深层网络方差累积爆炸。`
          : isPost
            ? '与原始 Transformer 的 Norm(x+F(x)) 不同，此处的 Post-Norm 位于残差相加之前，确保恒等旁路无阻断。'
            : isSandwich
              ? '双侧夹心归一化确保子层输入和输出均处于可控动态范围，兼顾 Pre-Norm 的易优化与 Post-Norm 的幅值稳定。'
              : '恒等残差构成跨越所有层的“梯度高速公路”，保证百层深度下底层仍能收到清晰梯度信号。',
          ctx, { fs: 10 });
    }

    const formula = isAffine
      ? 'h = (α_skip ⊙ x + β_skip) + (α_sub ⊙ F(Norm(x)) + β_sub)'
      : bScale
        ? `h = x + ${bScale} · F(Norm(x))`
        : isParallel
          ? 'h = x + Attn(Norm(x)) + FFN(Norm(x))'
          : isSandwich
            ? 'h = x + Norm_post(F(Norm_pre(x)))'
            : isPost
              ? 'h = x + Norm_post(F(x))'
              : 'h = x + F(Norm_pre(x))';

    const flopsVal = D ? (isAffine ? 5 : bScale ? 2 : 1) * B * Tq * D : null;

    return {
      id: 'residual_add',
      name: variant,
      enName: isParallel ? 'Parallel Residual Block' : isAffine ? 'Affine Residual Merge' : bScale ? `Depth-Scaled Residual (×${bScale})` : isSandwich ? 'Sandwich-Norm Residual' : isPost ? 'Inside-Residual Post-Norm' : 'Pre-Norm Identity Residual',
      category: 'norm',
      categoryLabel: '归一化与残差',
      tagline: `以「${variant}」在 ${ctx.dVal(D, 'D')} 维残差总线上汇合子层增量，贯通深层前向特征与反向梯度。`,
      summary: `${ctx.name} 采用「${variant}」管理子层间信息汇合。残差连接使每一层只需学习相对当前表示的增量 Δh = F(x)，而非重塑整条特征向量；在反向传播中，恒等分支的雅可比单位阵 I 保障了梯度跨数十乃至上百层不致指数消失。` +
        (bScale ? `本模型额外在支路出口引入 ×${bScale} 缩放因子，以防止深层累加导致的激活方差线性扩张。` : isAffine ? `本模型用可学习逐通道仿射门替换简单加法，动态平衡历史记忆与当前更新权重。` : ''),
      formula,
      svg: svgDoc(uid, 260, svgInner, `${ctx.name} 残差连接结构图`, ctx),
      ioSummary: {
        input: `残差 x ${xShape} + 子层增量 ${xShape}`,
        output: `${xShape} (${dtype})`,
        params: isAffine ? `每汇合点 ${D ? ctx.num(4 * D) : '4·D'} 个仿射参数` : '0 可训练参数（纯拓扑汇合）',
        kvOrState: `无 KV 缓存；推理需暂存一条残差激活副本 ${fmtEstimate(D ? B * Tq * D * bytes : null, ctx.fmtBytes, 'B·Tq·D·bytes')}`,
        flops: `约 ${fmtEstimate(flopsVal, ctx.fmtFlops, 'B·Tq·D')}（访存受限，常与下层 RMSNorm 融合）`,
      },
      dataflow: [
        { step: '01', op: '保存残差基线 x', inShape: xShape, weightShape: '—', outShape: xShape, note: '在进入子层计算前保留原隐状态指针，推理期复用同一显存缓冲池。' },
        { step: '02', op: isPost ? '直接执行子层 F(x)' : '子层前归一化与计算', inShape: xShape, weightShape: 'Sublayer θ', outShape: xShape, note: isParallel ? '并行计算 Attn(Norm(x)) 与 FFN(Norm(x)) 两条增量支路。' : '通过注意力或前馈/MoE 子层生成上下文混合或非线性特征增量。' },
        { step: '03', op: isPost || isSandwich ? '支路后置归一化' : bScale ? `支路乘常数 ${bScale}` : isAffine ? '双路仿射缩放偏置' : '张量并行 All-Reduce', inShape: xShape, weightShape: isAffine ? `4×[${ctx.dVal(D, 'D')}]` : '—', outShape: xShape, note: isPost || isSandwich ? '在相加前强行约束子层输出方差，防止单层尖峰污染残差总线。' : '在多卡 TP 部署中先归约子层输出，再与残差本地相加。' },
        { step: '04', op: '逐元素残差相加 ⊕', inShape: `${xShape} + ${xShape}`, weightShape: '—', outShape: xShape, note: 'h = x + Δh；高性能推理框架将其与下一子层的 RMSNorm 合并为 FusedAddRMSNorm。' },
        { step: '05', op: '传递至下一子层', inShape: xShape, weightShape: '—', outShape: xShape, note: '更新后的残差流成为下一模块的新基线，逐层完成语义迭代精炼。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'ResidualMergeBlock (nn.Module) — 已注入本模型拓扑配方',
      code: [
        'import torch, torch.nn as nn',
        '',
        'class ResidualMergeBlock(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        `        mode: str = "${isAffine ? 'affine' : isParallel ? 'parallel' : isSandwich ? 'sandwich' : isPost ? 'post' : 'pre'}",`,
        `        branch_scale: float = ${bScale !== null ? bScale : 1.0},`,
        '    ):',
        '        super().__init__()',
        '        self.mode = mode',
        '        self.branch_scale = branch_scale',
        '        if mode == "affine":',
        '            self.alpha_skip = nn.Parameter(torch.ones(d_model))',
        '            self.beta_skip = nn.Parameter(torch.zeros(d_model))',
        '            self.alpha_sub = nn.Parameter(torch.ones(d_model))',
        '            self.beta_sub = nn.Parameter(torch.zeros(d_model))',
        '',
        '    def forward(',
        '        self, x: torch.Tensor, sublayer_fn, norm_pre=None, norm_post=None, ffn_fn=None',
        '    ) -> torch.Tensor:',
        `        # 输入残差流 x: ${xShape}`,
        '        if self.mode == "parallel":',
        '            x_n = norm_pre(x) if norm_pre else x',
        `            return x + sublayer_fn(x_n) + ffn_fn(x_n)   # ${xShape}`,
        '        h = norm_pre(x) if (norm_pre and self.mode != "post") else x',
        `        delta = sublayer_fn(h)                          # ${xShape}`,
        '        if norm_post and self.mode in ("post", "sandwich"):',
        '            delta = norm_post(delta)',
        '        if self.branch_scale != 1.0:',
        '            delta = delta * self.branch_scale',
        '        if self.mode == "affine":',
        `            return (self.alpha_skip * x + self.beta_skip) + (self.alpha_sub * delta + self.beta_sub)  # ${xShape}`,
        `        return x + delta                                # ${xShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: '训练反向传播需缓存激活以计算梯度（常借助 Activation Checkpointing 重算换显存）；推理时单条残差只需 O(B·Tq·D) 瞬时显存，远小于 KV 缓存。' },
        { label: '架构设计权衡', text: '从标准 Pre-Norm 到 Inside-Residual Post-Norm、Sandwich-Norm、Branch Scale 再到 2026 年的 mHC 多流残差，核心主线都是化解「深层特征方差膨胀与梯度稳定性」之间的根本张力。' },
        { label: '本模型实测特征', text: `${ctx.name}：主干堆叠模式 stack="${stack}"，采用「${variant}」，隐藏维度 D=${D ? ctx.num(D) : '未公开'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'transformer',
    };
  }

  /* ==========================================================================
     8. residual_channels — 多流/跨块残差通信 (mHC / iHC / AttnRes / 门控多流)
     ========================================================================== */
  function residual_channels(ctx) {
    const uid = makeUid('residual_channels', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const D = posInt(ctx.D) || posInt(p.width);
    const L = posInt(ctx.L) || posInt(p.layers);
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const txt = txtOf(ctx);

    const isAttnRes = [94, 107, 121, 124].includes(m.no) || /attnres|残差组/i.test(txt);
    const isIHC = m.no === 102 || /\bihc\b/i.test(txt);
    const isGatedRes = m.no === 101;
    const nStreams = isAttnRes ? 8 : 4;

    const variant = isAttnRes ? `Block AttnRes 跨块注意力残差（${nStreams} 个残差组）`
      : isIHC ? `iHC 四流隐式超连接残差（${nStreams} 条流）`
      : isGatedRes ? `门控多流残差通信（${nStreams} 条流）`
      : `mHC 流形约束超连接残差（${nStreams} 条双随机流）`;

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const streamShape = ctx.shape(B, Tq, nStreams, ctx.dVal(D, 'D'));

    let svgInner = '';
    if (isAttnRes) {
      svgInner =
        caption(16, 20, `${ctx.name} · Block AttnRes：层深度方向上的软注意力残差聚合（${nStreams} 个历史块状态）`, ctx, { bold: true, color: '#24252a' }) +
        frame(14, 34, 174, 194, `历史块状态库 (${nStreams} 组)`, 'teal', ctx) +
        box(26, 56, 150, 34, '块状态 b₀ (浅层词法)', xShape, 'base', ctx) +
        box(26, 98, 150, 34, '块状态 b₁ … b_{g-1}', '已完成块冻结快照', 'base', ctx) +
        box(26, 140, 150, 34, '当前块内残差 r_cur', '实时增量累加', 'gold', ctx) +
        caption(101, 212, `V_hist ∈ ℝ^{(g+1)×B×Tq×D}`, ctx, { anchor: 'middle', mono: true, fs: 9.5, color: '#1f6f65' }) +
        wire('M188 128H232', uid, 'teal') +
        box(234, 78, 134, 100, '深度软注意力读取', 'α = Softmax(wₗᵀ Norm(V))\nh_in = Σ αᵢ Vᵢ', 'dark', ctx) +
        pill(301, 62, `伪查询 wₗ ∈ ℝ^D`, ctx, { color: '#9a7026' }) +
        wire('M368 128H404', uid, 'base') +
        box(406, 94, 108, 68, '核心子层 F', p.mixer || 'KDA/MLA/MoE', 'gold', ctx) +
        wire('M514 128H542', uid, 'base') +
        opNode(556, 128, '+', 'red', ctx) +
        wire('M176 157H204V212H556V142', uid, 'red', true) +
        wire('M569 128H592', uid, 'red') +
        box(594, 88, 74, 80, '块边界写回', '入状态库\nb_g ← r', 'red', ctx) +
        caption(16, 250, '相比传统均匀相加 Σ Fᵢ，Block AttnRes 允许深层按需选择性回溯任意浅层块状态，消除 Pre-Norm 稀释效应。', ctx, { fs: 10 });
    } else {
      const tag = isIHC ? 'iHC' : isGatedRes ? 'Gated-HC' : 'mHC';
      svgInner =
        caption(16, 20, `${ctx.name} · ${tag} 四流残差拓扑：聚合 H_pre → 子层计算 → 写回 H_post ⊕ Sinkhorn 双随机再混合 H_res`, ctx, { bold: true, color: '#24252a' }) +
        frame(14, 34, 118, 192, `${nStreams} 条并行残差流`, 'teal', ctx) +
        [0, 1, 2, 3].map((i) => box(24, 56 + i * 41, 98, 30, `Stream ${i}`, `h⁽${i}⁾ ∈ ℝ^D`, i === 0 ? 'teal' : 'base', ctx)).join('') +
        // Top remix bypass H_res
        wire('M132 76H226V48H310', uid, 'red', true) +
        box(312, 28, 174, 46, isIHC ? 'iHC 受控流混合 H_res' : 'Sinkhorn 双随机矩阵 H_res', '4×4 行列和均为 1（谱范数≤1）', 'red', ctx) +
        wire('M486 51H532V114', uid, 'red') +
        // Bottom compute track
        wire('M132 148H166', uid, 'teal') +
        box(168, 116, 102, 64, `${tag} · 聚合`, 'H_pre (4→1)\n输出 ℝ^D', 'gold', ctx) +
        wire('M270 148H302', uid, 'base') +
        box(304, 116, 104, 64, '主干子层 F', p.mixer || 'Attn / MoE', 'dark', ctx) +
        wire('M408 148H434', uid, 'base') +
        box(436, 116, 80, 64, `${tag} · 写回`, 'H_post (1→4)', 'gold', ctx) +
        wire('M516 148H532V140', uid, 'gold') +
        opNode(532, 127, '+', 'red', ctx) +
        wire('M545 127H568', uid, 'red') +
        box(570, 92, 98, 70, `新 ${nStreams} 流状态`, streamShape, 'teal', ctx) +
        caption(16, 248, '流形约束（Birkhoff 多胞体双随机投影）确保多流混合矩阵严格保能量，避免原始 Hyper-Connections 在百层训练中发散。', ctx, { fs: 10 });
    }

    const formula = isAttnRes
      ? 'h_l = Σ_{i=0}^{g} Softmax_i(w_lᵀ RMSNorm(b_i)) · b_i,   b_g ← b_g + F_l(h_l)'
      : 'H_{l+1} = H_res · H_l + H_postᵀ · F_l(H_pre · H_l),   H_res ∈ 𝔹_n (Sinkhorn-Knopp 双随机流形)';

    const perLayerHcParams = isAttnRes
      ? (D ? 2 * D : null)
      : (D ? nStreams * nStreams + 2 * nStreams + D * (nStreams * 2 + nStreams * nStreams) : null);

    return {
      id: 'residual_channels',
      name: variant,
      enName: isAttnRes ? 'Block Attention Residuals (AttnRes)' : isIHC ? 'Implicit Hyper-Connections (iHC)' : 'Manifold-Constrained Hyper-Connections (mHC)',
      category: 'norm',
      categoryLabel: '归一化与残差',
      tagline: isAttnRes
        ? `用深度维软注意力取代简单残差求和，跨 ${nStreams} 个残差块按需读取历史表示，破解深层信息稀释。`
        : `将单条 D 维残差流拓宽为 ${nStreams} 条耦合流，以双随机流形约束实现零发散的跨层特征路由。`,
      summary: `${ctx.name} 突破了延续九年的单通道恒等残差瓶颈，采用「${variant}」。` +
        (isAttnRes
          ? `模型将 ${L ? ctx.num(L) : 'L'} 层划分为 ${nStreams} 个块，每层通过轻量伪查询向量 w_l 对历史块快照执行深度方向 Softmax 加权读取，既避免 O(L²) 全历史存储，又大幅提升深层特征复用率。`
          : `通过将残差总线扩展为 ${nStreams} 条独立流（${streamShape}），不同流可自发分工承载句法、局部记忆与长程规划特征；最关键的是对混合矩阵 H_res 施加 Sinkhorn-Knopp 双随机投影，保证多层连乘后的谱范数恒 ≤ 1，彻底根治无约束超连接的梯度爆炸。`),
      formula,
      svg: svgDoc(uid, 268, svgInner, `${ctx.name} 多流/跨块残差通信结构图`, ctx),
      ioSummary: {
        input: isAttnRes ? `历史块状态 [g+1, ${B}, ${Tq}, ${ctx.dVal(D, 'D')}]` : streamShape,
        output: isAttnRes ? `更新后当前块状态 ${xShape}` : streamShape,
        params: `每子层路由权重极小（约 ${fmtEstimate(perLayerHcParams, ctx.fmtParams, isAttnRes ? '2·D' : 'O(n²+nD)')}），主干子层 F 参数量保持 1× 不变`,
        kvOrState: isAttnRes
          ? `不增加 KV 缓存；推理仅额外驻留 ${nStreams} 个块状态激活约 ${fmtEstimate(D ? nStreams * B * Tq * D * bytes : null, ctx.fmtBytes, `${nStreams}·B·Tq·D`)}`
          : `不增加 KV 缓存；瞬时残差激活扩宽为 ${nStreams}×（约 ${fmtEstimate(D ? nStreams * B * Tq * D * bytes : null, ctx.fmtBytes, `${nStreams}·B·Tq·D`)}）`,
        flops: `额外路由开销仅约 ${fmtEstimate(D ? 2 * nStreams * nStreams * B * Tq * D : null, ctx.fmtFlops, 'O(n²·B·Tq·D)')}（< 1% 主干算力）`,
      },
      dataflow: isAttnRes ? [
        { step: '01', op: '读取历史块状态库', inShape: `[g+1, ${B}, ${Tq}, ${ctx.dVal(D, 'D')}]`, weightShape: '—', outShape: `[g+1, ${B}, ${Tq}, ${ctx.dVal(D, 'D')}]`, note: `汇总已完成块快照 b₀..b_{g-1} 与当前块累加状态（总计最多 ${nStreams} 组）。` },
        { step: '02', op: '块状态 RMSNorm', inShape: `[g+1, ${B}, ${Tq}, ${ctx.dVal(D, 'D')}]`, weightShape: `[${ctx.dVal(D, 'D')}]`, outShape: `[g+1, ${B}, ${Tq}, ${ctx.dVal(D, 'D')}]`, note: '统一各历史块幅值尺度，避免深层大范数块在深度注意力中一边倒。' },
        { step: '03', op: '深度注意力权重计算', inShape: `[g+1, ${B}, ${Tq}, ${ctx.dVal(D, 'D')}]`, weightShape: `w_l [${ctx.dVal(D, 'D')}]`, outShape: `[g+1, ${B}, ${Tq}, 1]`, note: '用每层独立可学习伪查询 w_l 点积各块状态并沿深度维做 Softmax。' },
        { step: '04', op: '加权聚合进入子层', inShape: xShape, weightShape: 'Sublayer θ', outShape: xShape, note: '得到精准定制的子层输入 h_l，送入注意力或 MoE 前馈模块计算 F_l(h_l)。' },
        { step: '05', op: '块内残差更新与边界写回', inShape: xShape, weightShape: '—', outShape: xShape, note: '累加至当前块状态；到达块边界层时固化新快照写入状态库。' },
      ] : [
        { step: '01', op: '生成动态流混合系数', inShape: streamShape, weightShape: `[${nStreams}·D, ${nStreams * nStreams + 2 * nStreams}]`, outShape: `H_pre, H_post, H̃_res`, note: '基于当前 token 的四流汇总状态动态预测聚合、写回与流间混合系数。' },
        { step: '02', op: 'Sinkhorn-Knopp 流形投影', inShape: `[${B}, ${Tq}, ${nStreams}, ${nStreams}]`, weightShape: '—', outShape: `H_res ∈ 𝔹_${nStreams}`, note: '经数轮行列交替归一化将 exp(H̃_res) 投影到双随机矩阵流形，锁定谱范数 ≤ 1。' },
        { step: '03', op: '多流聚合 H_pre (4→1)', inShape: streamShape, weightShape: `[${B}, ${Tq}, 1, ${nStreams}]`, outShape: xShape, note: '将 4 条残差流加权压缩为单条 D 维向量，使下游 Attn/MoE 参数量零增长。' },
        { step: '04', op: '主干子层计算 F(x)', inShape: xShape, weightShape: 'Attn / MoE θ', outShape: xShape, note: '在标准单流宽度 D 上执行注意力或稀疏专家前馈。' },
        { step: '05', op: '写回 H_post ⊕ 再混合 H_res', inShape: `${streamShape} + ${xShape}`, weightShape: `H_res, H_post`, outShape: streamShape, note: '将子层增量分发回 4 条流，并与双随机再混合后的旧流状态逐元素相加。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: (isAttnRes ? 'BlockAttnResidual' : 'ManifoldHyperConnection') + ' (nn.Module) — 已注入当前模型超参',
      code: isAttnRes ? [
        'import torch',
        'import torch.nn as nn',
        'import torch.nn.functional as F',
        '',
        'class BlockAttnResidual(nn.Module):',
        `    """Block AttnRes：对历史 ${nStreams} 个残差块执行深度方向 Softmax 注意力读取与块边界写回。"""`,
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 7168, 'D')}`,
        `        max_blocks: int = ${nStreams},`,
        '        eps: float = 1e-6,',
        '    ):',
        '        super().__init__()',
        '        self.d_model = d_model',
        '        self.max_blocks = max_blocks',
        '        self.pseudo_q = nn.Parameter(torch.zeros(d_model))  # 每层独立深度查询向量',
        '        self.norm_w = nn.Parameter(torch.ones(d_model))',
        '        self.eps = eps',
        '',
        '    def read_history(self, block_states: list[torch.Tensor], cur_partial: torch.Tensor) -> torch.Tensor:',
        `        V = torch.stack(block_states + [cur_partial], dim=0)    # [G, ${B}, ${Tq}, ${ctx.dVal(D, 'D')}]`,
        '        K = V.float() * torch.rsqrt(V.float().pow(2).mean(-1, keepdim=True) + self.eps)',
        '        K = (K * self.norm_w.float()).to(V.dtype)',
        '        # 深度方向点积与 Softmax 归一化：按需回溯任意浅层块表示',
        '        logits = torch.einsum("d,gbtd->gbt", self.pseudo_q, K)  # [G, B, Tq]',
        '        alpha = F.softmax(logits, dim=0).unsqueeze(-1)          # [G, B, Tq, 1]',
        `        return (alpha * V).sum(dim=0)                           # ${xShape}`,
        '',
        '    def forward(self, block_states: list[torch.Tensor], cur_partial: torch.Tensor, sublayer_fn, is_block_end: bool = False):',
        `        h_in = self.read_history(block_states, cur_partial)     # ${xShape}`,
        `        cur_partial = cur_partial + sublayer_fn(h_in)           # ${xShape} 块内残差更新`,
        '        if is_block_end:',
        '            block_states = block_states + [cur_partial]         # 块边界固化快照写回状态库',
        '            cur_partial = torch.zeros_like(cur_partial)',
        '        return block_states, cur_partial',
      ].join('\n') : [
        'import torch, torch.nn as nn',
        '',
        'class ManifoldHyperConnection(nn.Module):',
        `    """mHC：${nStreams} 条残差流 + Sinkhorn-Knopp 双随机流形约束。"""`,
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        `        n_streams: int = ${nStreams},`,
        '        sinkhorn_iters: int = 10,',
        '    ):',
        '        super().__init__()',
        '        self.n = n_streams',
        '        self.sinkhorn_iters = sinkhorn_iters',
        '        self.phi = nn.Linear(d_model * n_streams, n_streams * n_streams + 2 * n_streams, bias=True)',
        '',
        '    def _sinkhorn(self, logits: torch.Tensor) -> torch.Tensor:',
        '        M = torch.exp(logits - logits.amax(dim=-1, keepdim=True))',
        '        for _ in range(self.sinkhorn_iters):',
        '            M = M / (M.sum(dim=-1, keepdim=True) + 1e-6)        # 行和 = 1',
        '            M = M / (M.sum(dim=-2, keepdim=True) + 1e-6)        # 列和 = 1',
        '        return M',
        '',
        '    def forward(self, H: torch.Tensor, sublayer_fn) -> torch.Tensor:',
        `        # H: ${streamShape}`,
        '        B, Tq, n, D = H.shape',
        '        coeffs = self.phi(H.reshape(B, Tq, n * D))              # [B, Tq, n^2+2n]',
        '        h_pre = torch.sigmoid(coeffs[..., :n])                  # [B, Tq, n]',
        '        h_post = 2.0 * torch.sigmoid(coeffs[..., n:2*n])        # [B, Tq, n]',
        '        h_res = self._sinkhorn(coeffs[..., 2*n:].view(B, Tq, n, n))',
        `        x_in = torch.einsum("btn,btnd->btd", h_pre, H)          # ${xShape}`,
        `        y_sub = sublayer_fn(x_in)                               # ${xShape}`,
        '        H_mix = torch.einsum("btnm,btmd->btnd", h_res, H)       # 双随机再混合',
        `        return H_mix + torch.einsum("btn,btd->btnd", h_post, y_sub)  # ${streamShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: `残差流宽度放大 ${nStreams}× 会增加主干激活显存与通信带宽，但完全不膨胀最昂贵的 KV 缓存；通过 Kernel Fusion 与重计算可将额外训练开销控制在 5%–7% 以内。` },
        { label: '架构设计权衡', text: '2026 年前沿大模型（DeepSeek V4、Kimi K3、GLM-5.3、HY4、ERNIE 5.5）集体转向拓宽残差通信带宽：在不增加主干参数与算力的前提下，让信息高速公路从“单车道”升级为“多车道立交”。' },
        { label: '本模型实测特征', text: `${ctx.name}：主干采用「${variant}」，残差宽度 D=${D ? ctx.num(D) : '未公开'}，层数 L=${L ? ctx.num(L) : '未公开'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'modern-norm-ffn',
    };
  }

  /* ==========================================================================
     9. loop_stack — 共享权重循环深度栈 (Ouro Early-Exit / Dory Input-Injection / Stack)
     ========================================================================== */
  function loop_stack(ctx) {
    const uid = makeUid('loop_stack', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const D = posInt(ctx.D) || posInt(p.width);
    const L = posInt(ctx.L) || posInt(p.layers);
    const passes = posInt(ctx.passes) || posInt(p.passes);
    const dtype = getDtype(ctx);
    const isDory = m.no === 114 || /dory/i.test(ctx.key || '');
    const isOuro = m.no === 53 || /ouro/i.test(ctx.key || '');
    const isLoop = p.stack === 'loop' || Boolean(passes);

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const R = passes || (isLoop ? 2 : 1);
    const sharedPairs = isDory ? 20 : (L || 48);
    const effDepth = isDory ? (8 + sharedPairs * R + 8) : (L ? L * R : null);

    const variant = isDory ? `三段式共享权重循环栈（8 ＋ 20×${R} ＋ 8 对，每轮输入注入）`
      : isOuro ? `递归深度循环栈 ＋ 可学习早退门（${L || 48} 层 × 最多 ${R} 遍）`
      : isLoop ? `共享权重深度循环栈（${L || 'L'} 层 × ${R} 遍）`
      : `非循环独立权重层栈（${L || 'L'} 层独立参数）`;

    let svgInner = '';
    if (isDory) {
      svgInner =
        caption(16, 20, `${ctx.name} · Prelude (8对) → 共享核心 R (20对 × ${R}轮，每轮注入 h_in) → Coda (8对) = 等效 ${effDepth} 对`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 102, 92, 56, '输入栈 Prelude', '8 对 · 执行 1 次', 'io', ctx) +
        wire('M106 130H148', uid, 'base') +
        // Re-injection wire from h_in
        wire('M124 130V48H162V116', uid, 'teal', true) +
        pill(194, 48, `每轮重新注入 h_in  ${xShape}`, ctx, { color: '#1f6f65' }) +
        opNode(162, 130, '+', 'teal', ctx) +
        wire('M175 130H214', uid, 'teal') +
        frame(204, 78, 250, 114, `共享权重核心栈 R（循环 ${R} 轮，1× 权重）`, 'gold', ctx) +
        box(216, 102, 118, 60, '20 对门控 GQA', '3:1 滑窗/全局 + L2Norm', 'dark', ctx) +
        wire('M334 132H358', uid, 'base') +
        box(360, 106, 84, 52, '循环计数', `r < ${R} 回环`, 'gold', ctx) +
        // Loopback arrow
        wire('M402 158V214H162V144', uid, 'red', true) +
        pill(282, 214, `第 1→${R} 轮回环（同权重复算，h⁽ʳ⁾ + h_in）`, ctx, { color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
        wire('M444 132H500', uid, 'base') +
        box(502, 102, 94, 56, '输出栈 Coda', '8 对 · 最终解码', 'teal', ctx) +
        wire('M596 130H618', uid, 'teal') +
        box(620, 102, 48, 56, 'LM', 'Head', 'red', ctx) +
        caption(16, 250, '输入重注入防止循环递归遗忘原始词元语义；用 36 对物理权重跑出 56 对等效计算深度。', ctx, { fs: 10 });
    } else if (isLoop) {
      svgInner =
        caption(16, 20, `${ctx.name} · 共享权重循环栈：${L || 'L'} 层权重反复迭代最多 ${R} 遍（等效深度 ${effDepth || 'L×R'} 层）`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 102, 86, 56, '初始态 h⁽⁰⁾', xShape, 'io', ctx) +
        wire('M100 130H142', uid, 'base') +
        frame(134, 74, 344, 118, `共享权重主干 θ_shared（物理参数仅 1×，计算深度可扩至 ${R}×）`, 'gold', ctx) +
        box(146, 100, 128, 62, `${L || 'L'} 层共享主干`, `${p.mixer || 'MHA'} + ${p.ffn || 'SwiGLU'}`, 'dark', ctx) +
        wire('M274 131H308', uid, 'base') +
        box(310, 100, 154, 62, isOuro ? '可学习退出门 p_exit' : '循环次数判定', isOuro ? 'σ(w_gᵀ Norm(h⁽ʳ⁾)) ≥ τ ?' : `r == ${R} ?`, 'teal', ctx) +
        // Loopback
        wire('M387 162V214H210V164', uid, 'red', true) +
        pill(298, 214, `未退出：r ← r+1 回环深思（最多 ×${R} 遍）`, ctx, { color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
        // Exit path
        wire('M464 131H520', uid, 'teal') +
        pill(492, 106, '早退 / 完成', ctx, { fs: 9.5, color: '#1f6f65' }) +
        box(522, 100, 144, 62, '潜空间推理终态', `${xShape} → LM Head`, 'red', ctx) +
        caption(16, 250, '在隐状态空间内完成“自适应深度思考（Latent Reasoning）”，无需吐出显式 CoT token 即可动态分配算力。', ctx, { fs: 10 });
    } else {
      svgInner =
        caption(16, 20, `${ctx.name} · 标准非循环层栈（${L || 'L'} 层独立权重，每层顺序执行 1 遍）`, ctx, { bold: true, color: '#24252a' }) +
        box(18, 100, 96, 56, 'h₀ 嵌入', xShape, 'io', ctx) +
        wire('M114 128H154', uid, 'base') +
        box(156, 96, 118, 64, '第 0 层 (θ₀)', '独立权重', 'dark', ctx) +
        wire('M274 128H310', uid, 'base') +
        box(312, 96, 118, 64, '… 中间各层 …', `${L ? `共 ${L} 层` : 'L 层'}独立堆叠`, 'teal', ctx) +
        wire('M430 128H466', uid, 'base') +
        box(468, 96, 118, 64, `第 ${L ? L - 1 : 'L-1'} 层`, '独立权重', 'gold', ctx) +
        wire('M586 128H612', uid, 'red') +
        box(614, 100, 54, 56, 'Norm', '输出', 'red', ctx) +
        caption(16, 240, `注：${ctx.name} 采用每层独立参数（非共享循环栈），参数容量随深度线性增长，解码延迟受每层独立权重访存支配。`, ctx, { fs: 10 });
    }

    const formula = isDory
      ? `h^{(0)} = Prelude_8(x),   h^{(r)} = Core_{20}(h^{(r-1)} + h^{(0)})  (r=1…${R}),   y = Coda_8(h^{(${R})})`
      : isLoop
        ? `h^{(r)} = Trunk_θ(h^{(r-1)}),   p_{exit}^{(r)} = σ(w_gᵀ RMSNorm(h^{(r)})),   r ∈ {1,…,R}`
        : `h^{(l)} = Layer_{θ_l}(h^{(l-1)}),   l = 1,…,L`;

    return {
      id: 'loop_stack',
      name: variant,
      enName: isDory ? 'Looped Recurrent-Depth Stack (Input Re-Injection)' : isLoop ? 'Weight-Tied Looped Transformer Stack' : 'Standard Unrolled Layer Stack',
      category: 'topology',
      categoryLabel: '层级拓扑与循环',
      tagline: isLoop
        ? `将同一套权重沿深度循环执行 ${R} 遍，以 1× 参数显存换取 ${effDepth ? `${effDepth} 层` : `${R}×`} 等效推理深度。`
        : `${L ? ctx.num(L) : 'L'} 层参数各自独立，层间按 ${parseMixSummary(ctx)} 顺序前向推进。`,
      summary: isLoop
        ? `${ctx.name} 采用前沿的「共享权重深度循环（Looped Transformer）」范式：${isDory ? `前 8 对输入层提取初始特征后，每轮都将该输入状态重新注入 20 对共享核心层循环执行 ${R} 遍，最后经 8 对输出层收尾。` : `同一组 ${L || 48} 层权重按需循环运行最多 ${R} 遍，配合可学习早退门对简单词元提前退出、对困难推理词元拉满深度。`}这种设计把计算密度从权重访存带宽中解耦出来，在端侧小参数下实现显著更深的推理链条。`
        : `${ctx.name} 使用标准的独立权重层栈（${L ? `${ctx.num(L)} 层` : '未公开层数'}，构成：${parseMixSummary(ctx)}），每层拥有专属权重，最大化模型记忆容量。`,
      formula,
      svg: svgDoc(uid, 265, svgInner, `${ctx.name} 循环/层栈拓扑图`, ctx),
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: isLoop ? `物理参数仅 1×（总参 ${m.total || '未公开'}），等效展开容量 ${R}× 深度` : `L=${L || 'L'} 套独立层权重（总参 ${m.total || '未公开'}）`,
        kvOrState: isLoop ? `每遍循环通常维护独立 KV 槽位（KV 随等效深度 ${effDepth || 'L×R'} 增长，或跨遍共享最后一遍 KV）` : `各注意力层独立维护 KV 缓存（参考单 token KV：${m.kv || '未公开'}）`,
        flops: isLoop ? `等效计算量为单遍的 ${R}×（早退门可按 token 难度动态节约 30%–60% 算力）` : `随层数 L=${L || 'L'} 线性累加`,
      },
      dataflow: [
        { step: '01', op: isDory ? 'Prelude 输入栈 (8 对)' : '初始化循环隐状态 h⁽⁰⁾', inShape: xShape, weightShape: isDory ? 'Prelude θ_in' : '—', outShape: xShape, note: isDory ? '提取底层词法表示并快照保存 h_in，供后续每轮核心循环重新注入。' : '接收词元嵌入输出，初始化循环计数 r = 1。' },
        { step: '02', op: isDory ? '输入状态重注入 (⊕ h_in)' : '进入共享层栈 Trunk_θ', inShape: xShape, weightShape: 'Shared θ', outShape: xShape, note: isDory ? '每轮循环先将 h_in 加回当前隐状态，锚定原始语义防梯度退化。' : `复用同一套 ${L || 'L'} 层权重执行完整的注意力与前馈变换。` },
        { step: '03', op: '更新当前轮次 KV 缓存', inShape: xShape, weightShape: 'KV Cache[r]', outShape: `KV_r [B, Hkv, Skv, dh]`, note: '不同循环轮次对应不同抽象层级的注意力模式，因此每遍需区分各自的 KV 槽位。' },
        { step: '04', op: isOuro ? '计算早退门概率 p_exit' : `检查循环步数 r < ${R}`, inShape: xShape, weightShape: isOuro ? `w_g [${ctx.dVal(D, 'D')}]` : '—', outShape: isOuro ? `[${B}, ${Tq}, 1]` : 'bool', note: isOuro ? '训练时按期望分布加权各遍损失，推理时累计退出概率达阈值 τ 即可停止该 token 循环。' : `未达到设定轮次 ${R} 则沿回环箭头再次送入共享层栈。` },
        { step: '05', op: isDory ? 'Coda 输出栈 (8 对)' : '输出终态进入 LM Head', inShape: xShape, weightShape: isDory ? 'Coda θ_out' : 'Final Norm', outShape: xShape, note: '将多轮潜空间迭代后的高阶表征映射回词表分布。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: (isDory ? 'InputInjectedLoopStack' : 'AdaptiveLoopedStack') + ' (nn.Module) — 已注入当前模型轮次',
      code: [
        'import torch, torch.nn as nn',
        '',
        `class ${isDory ? 'InputInjectedLoopStack' : 'AdaptiveLoopedStack'}(nn.Module):`,
        '    def __init__(',
        '        self,',
        '        shared_layers: nn.ModuleList,',
        `        d_model: int = ${pyNum(D, 2048, 'D')}`,
        `        max_passes: int = ${R},`,
        `        reinject_input: bool = ${isDory ? 'True' : 'False'},`,
        '        exit_threshold: float = 0.85,',
        '    ):',
        '        super().__init__()',
        '        self.shared_layers = shared_layers',
        '        self.max_passes = max_passes',
        '        self.reinject_input = reinject_input',
        '        self.exit_threshold = exit_threshold',
        '        self.exit_gate = nn.Linear(d_model, 1, bias=True)',
        '',
        '    def forward(self, h_in: torch.Tensor) -> tuple[torch.Tensor, int]:',
        `        h = h_in                                        # ${xShape}`,
        '        cum_exit = torch.zeros(h.shape[:-1] + (1,), device=h.device, dtype=h.dtype)',
        '        used_passes = 0',
        '        for r in range(self.max_passes):',
        '            used_passes = r + 1',
        '            if self.reinject_input and r > 0:',
        `                h = h + h_in                            # ${xShape} 每轮重注入初始状态`,
        '            for layer in self.shared_layers:',
        `                h = layer(h, pass_idx=r)                # ${xShape} 复用同一套权重`,
        '            if not self.reinject_input and r + 1 < self.max_passes:',
        '                p_exit = torch.sigmoid(self.exit_gate(h))',
        '                cum_exit = cum_exit + (1.0 - cum_exit) * p_exit',
        '                if (cum_exit >= self.exit_threshold).all():',
        '                    break                               # 简单词元动态早退',
        `        return h, used_passes                           # ${xShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: isLoop ? `物理权重显存仅为同等深度非循环模型的 1/${R}，极大缓解端侧显卡显存墙；但若每遍保存独立 KV，则长上下文 KV 占用仍与等效层数成正比。` : '非循环堆叠拥有更大参数容量，但在 Decode 阶段权重读取量随层数 L 线性放大。' },
        { label: '架构设计权衡', text: '循环深度本质是“算力换参数”与“隐式思维链”的结合：相比显式输出 CoT token，潜空间循环在完整 D 维向量中传递信息，带宽远高于离散词表瓶颈。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，物理层数 ${L || '未公开'}，最大循环遍数 ${R}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'transformer',
    };
  }

  /* ==========================================================================
     10. attn_qkv_proj — Q/K/V 线性投影与融合 GEMM
     ========================================================================== */
  function attn_qkv_proj(ctx) {
    const uid = makeUid('attn_qkv_proj', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, Tq = ctx.Tq || ctx.T || 4096;
    const D = posInt(ctx.D) || posInt(p.width);
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const Hkv = posInt(ctx.Hkv) || posInt(p.kv);
    const dh = getDh(ctx);
    const dc = posInt(ctx.dc) || posInt(p.kvLatent);
    const dq = posInt(ctx.dq) || posInt(p.qLatent);
    const drope = posInt(ctx.drope) || posInt(p.ropeDim);
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const txt = txtOf(ctx);

    const isMLA = isLatentAttn(ctx) && Boolean(dc);
    const isUnifiedKV = Boolean(p.kvSameProjection);
    const kvShare = posInt(p.kvShare);
    const isGatedQ = /门控|gated/i.test((p.mixer || '') + ' ' + (m.attention || ''));
    const isAsymKV = /192.*128|keys have 192.*values have 128/i.test(txt);
    const dk = isAsymKV ? 192 : dh;
    const dv = isAsymKV ? 128 : dh;

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const qDim = Hq && dk ? Hq * dk * (isGatedQ ? 2 : 1) : null;
    const kDim = Hkv && dk ? Hkv * dk : null;
    const vDim = isUnifiedKV ? 0 : (Hkv && dv ? Hkv * dv : null);
    const fusedOut = isMLA
      ? (dq ? dq + dc + (drope || 0) : null)
      : (qDim != null && kDim != null && vDim != null ? qDim + kDim + vDim : null);

    const qkvParams = D && fusedOut ? D * fusedOut : null;
    const flopsVal = qkvParams ? 2 * B * Tq * qkvParams : null;

    const variant = isMLA ? 'MLA 低秩压缩投影（W_DQ + W_DKV）'
      : isUnifiedKV ? 'GQA 投影 ＋ 全局层统一 K/V 投影'
      : kvShare ? `跨层 KV 共享投影（后 ${kvShare} 层仅算 W_Q）`
      : isGatedQ ? '门控 QKV 融合投影（Q 路双宽含输出门）'
      : isAsymKV ? '非对称 QKV 投影（d_k=192, d_v=128）'
      : (Hkv === 1 ? 'MQA 融合 QKV 投影' : Hq && Hkv && Hq !== Hkv ? `GQA 融合 QKV 投影 (${Hq}:${Hkv})` : 'MHA 融合 QKV 投影');

    const qHeadShape = ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(dk, 'dh'));
    const kHeadShape = ctx.shape(B, ctx.dVal(Hkv, 'Hkv'), Tq, ctx.dVal(dk, 'dh'));
    const vHeadShape = ctx.shape(B, ctx.dVal(Hkv, 'Hkv'), Tq, ctx.dVal(dv, 'dv'));

    let svgInner = '';
    if (isMLA) {
      svgInner =
        caption(16, 20, `${ctx.name} · MLA 低秩输入投影：先降维到窄潜空间，再升维或解码吸收`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 100, 96, 56, '归一化输入 x̂', xShape, 'io', ctx) +
        wire('M110 128H146V64H180', uid, 'base') +
        wire('M146 128V184H180', uid, 'teal') +
        box(182, 34, 152, 60, 'Q 低秩下投影 W_DQ', dq ? `D → d_q=${ctx.num(dq)}` : '低秩/直接 Q 投影', 'dark', ctx) +
        box(182, 154, 152, 60, 'KV 联合下投影 W_DKV', `D → d_c=${ctx.num(dc)} + k_R(${drope || 64})`, 'teal', ctx) +
        pill(396, 64, ctx.shape(B, Tq, ctx.dVal(dq || D, 'dq')), ctx) +
        pill(396, 184, ctx.shape(B, Tq, dc + (drope || 0)), ctx, { color: '#1f6f65' }) +
        wire('M334 64H462', uid, 'base') +
        wire('M334 184H462', uid, 'teal') +
        box(464, 34, 200, 60, 'Q-Norm → W_UQ / W_QR', `拆出 q_C 与 q_R (${ctx.dVal(Hq, 'Hq')}头)`, 'gold', ctx) +
        box(464, 154, 200, 60, 'KV-Norm → 写入 KV 缓存', `仅缓存 c_KV(${dc}) + k_R(${drope || 64})`, 'red', ctx) +
        caption(16, 246, '将 W_DQ 与 W_DKV 拼成单次 GEMM 可充分利用 GPU Tensor Core，减少解码阶段 kernel 启动开销。', ctx, { fs: 10 });
    } else {
      svgInner =
        caption(16, 20, `${ctx.name} · ${variant}  |  单次融合 GEMM 提升算术强度`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 102, 92, 56, '输入 x̂', xShape, 'io', ctx) +
        wire('M106 130H142', uid, 'base') +
        box(144, 86, 146, 88, '融合 GEMM W_QKV', fusedOut ? `${ctx.dVal(D, 'D')} → ${ctx.num(fusedOut)}` : 'D → (Hq+2Hkv)·dh', 'dark', ctx) +
        wire('M290 130H324V52H352', uid, 'base') +
        wire('M324 130H352', uid, 'teal') +
        wire('M324 130V204H352', uid, 'gold') +
        box(354, 28, 142, 48, isGatedQ ? 'Q ＋ 输出门 g' : 'Query 切片 Q', `${ctx.dVal(Hq, 'Hq')} 头 × ${ctx.dVal(dk, 'dh')}`, 'base', ctx) +
        box(354, 106, 142, 48, isUnifiedKV ? '统一 K/V 切片' : 'Key 切片 K', `${ctx.dVal(Hkv, 'Hkv')} 头 × ${ctx.dVal(dk, 'dh')}`, 'teal', ctx) +
        box(354, 180, 142, 48, isUnifiedKV ? '复用 K → 无参 Norm' : kvShare ? `前段层共享 V` : 'Value 切片 V', `${ctx.dVal(Hkv, 'Hkv')} 头 × ${ctx.dVal(dv, 'dv')}`, 'gold', ctx) +
        wire('M496 52H530', uid, 'base') +
        wire('M496 130H530', uid, 'teal') +
        wire('M496 204H530', uid, 'gold') +
        pill(600, 52, qHeadShape, ctx) +
        pill(600, 130, kHeadShape, ctx, { color: '#1f6f65' }) +
        pill(600, 204, vHeadShape, ctx, { color: '#9a7026' }) +
        caption(16, 250, kvShare
          ? `跨层共享优化：后 ${kvShare} 层跳过 K/V 投影，仅计算 Q 投影并直读源层（第 ${p.kvSource || '?'} 层）KV 缓存。`
          : isUnifiedKV
            ? 'Gemma 4 全局层将 K、V 合并为同一线性投影，权重与全局 KV 缓存直接减半。'
            : '推理引擎把 W_Q、W_K、W_V 沿输出维拼接为单个大矩阵，只需读取一次输入 x̂ 即可产出三路张量。',
          ctx, { fs: 10 });
    }

    const formula = isMLA
      ? `c_Q = W_{DQ} x̂,   c_{KV} = W_{DKV} x̂,   k_R = RoPE(W_{KR} x̂)`
      : isUnifiedKV
        ? `[Q, K_{raw}] = x̂ · W_{Q,KV}ᵀ,   K = RoPE(Norm_K(K_{raw})),   V = Norm_V(K_{raw})`
        : `[Q, K, V] = Split(x̂ · [W_Q; W_K; W_V]ᵀ),   Shape: [B, H, T_q, d_h]`;

    return {
      id: 'attn_qkv_proj',
      name: variant,
      enName: isMLA ? 'MLA Low-Rank Input Projection' : 'Fused QKV Linear Projection',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: `单次融合矩阵乘将 ${xShape} 映射至多头查询与键值子空间，单层参数约 ${fmtEstimate(qkvParams, ctx.fmtParams, 'D·(Hq+2Hkv)·dh')}。`,
      summary: `${ctx.name} 的注意力输入映射采用「${variant}」。在 GPU 执行层面，将独立的 Q、K、V 线性层沿列拼接为单次融合 GEMM（W_QKV），能够将输入张量 x̂ 的 HBM 读取次数从 3 次降为 1 次，并提升 Decode 小批量时的 Tensor Core 利用率。` +
        (isUnifiedKV ? '本模型在全局注意力层进一步令 K、V 共用同一投影矩阵，同步削减参数与 KV 缓存。' : kvShare ? `本模型在后 ${kvShare} 层直接省去 K、V 投影与缓存，显著压低端侧显存峰值。` : ''),
      formula,
      svg: svgDoc(uid, 265, svgInner, `${ctx.name} QKV 线性投影结构图`, ctx),
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: isMLA ? `c_Q ${ctx.shape(B, Tq, ctx.dVal(dq || D, 'dq'))} + c_KV ${ctx.shape(B, Tq, dc)}` : `Q ${qHeadShape}, K ${kHeadShape}, V ${vHeadShape}`,
        params: `单层约 ${fmtEstimate(qkvParams, ctx.fmtParams, 'D·(Hq+2Hkv)·d_h')}` + (qkvParams ? ` (${ctx.fmtBytes(qkvParams * bytes)} @ ${dtype})` : ''),
        kvOrState: '本投影本身无状态，其输出的 K/V（或 c_KV）紧接着追加至层 KV 缓存',
        flops: `约 ${fmtEstimate(flopsVal, ctx.fmtFlops, '2·B·Tq·D·(Hq+2Hkv)·d_h')}`,
      },
      dataflow: [
        { step: '01', op: '加载融合投影权重 W_QKV', inShape: xShape, weightShape: `[${ctx.dVal(D, 'D')}, ${fusedOut ? ctx.num(fusedOut) : '(Hq+2Hkv)·dh'}]`, outShape: `[${B}, ${Tq}, ${fusedOut || 'Out'}]`, note: `单次 cuBLAS / CUTLASS GEMM 读入一次输入激活，减少 2/3 激活访存。` },
        { step: '02', op: '按通道切片拆分为 Q / K / V', inShape: `[${B}, ${Tq}, ${fusedOut || 'Out'}]`, weightShape: '—', outShape: `Q, K, V 独立视图`, note: isGatedQ ? '额外切出与 Q 同形的门控通道 g，供注意力输出端逐元素调制。' : isUnifiedKV ? '全局层仅切出 Q 与共享 KV 两段。' : '零拷贝张量切片（view/split），无额外内存分配。' },
        { step: '03', op: '多头重塑与维度转置', inShape: `[${B}, ${Tq}, H·d_h]`, weightShape: '—', outShape: qHeadShape, note: '将通道维拆为 [H, d_h] 并重排为 [B, H, Tq, d_h] 以匹配 FlashAttention 内存布局。' },
        { step: '04', op: '可选 QK-Norm 与 RoPE 融合', inShape: qHeadShape, weightShape: 'cos/sin', outShape: qHeadShape, note: '推理内核常把 Split + QK-Norm + RoPE + KV Cache Copy 融为单次 GPU Kernel。' },
        { step: '05', op: 'K / V 写入分页 KV 缓存', inShape: kHeadShape, weightShape: 'PagedKV', outShape: ctx.shape(B, ctx.dVal(Hkv, 'Hkv'), ctx.Skv || 4096, ctx.dVal(dk, 'dh')), note: '在 PagedAttention 中按 Block Table 将新生成的 K/V 散列写入物理显存页。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'FusedQKVProjection (nn.Module) — 已注入本模型头数与维度',
      code: [
        'import torch, torch.nn as nn',
        '',
        'class FusedQKVProjection(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        `        n_q_heads: int = ${pyNum(Hq, 32, 'Hq')}`,
        `        n_kv_heads: int = ${pyNum(Hkv, 8, 'Hkv')}`,
        `        head_dim_k: int = ${pyNum(dk, 128, 'dk')}`,
        `        head_dim_v: int = ${pyNum(dv, 128, 'dv')}`,
        `        unified_kv: bool = ${isUnifiedKV ? 'True' : 'False'},`,
        `        gated_q: bool = ${isGatedQ ? 'True' : 'False'},`,
        '    ):',
        '        super().__init__()',
        '        self.hq, self.hkv, self.dk, self.dv = n_q_heads, n_kv_heads, head_dim_k, head_dim_v',
        '        self.unified_kv, self.gated_q = unified_kv, gated_q',
        '        self.q_size = n_q_heads * head_dim_k * (2 if gated_q else 1)',
        '        self.k_size = n_kv_heads * head_dim_k',
        '        self.v_size = 0 if unified_kv else n_kv_heads * head_dim_v',
        '        self.w_qkv = nn.Linear(d_model, self.q_size + self.k_size + self.v_size, bias=False)',
        '',
        '    def forward(self, x: torch.Tensor):',
        `        B, Tq, _ = x.shape                              # ${xShape}`,
        '        qkv = self.w_qkv(x)                             # 融合单次 GEMM',
        '        q_raw = qkv[..., :self.q_size]',
        '        k_raw = qkv[..., self.q_size : self.q_size + self.k_size]',
        '        v_raw = k_raw if self.unified_kv else qkv[..., self.q_size + self.k_size:]',
        '        if self.gated_q:',
        '            q_raw, gate = q_raw.chunk(2, dim=-1)',
        '        else:',
        '            gate = None',
        `        q = q_raw.view(B, Tq, self.hq, self.dk).transpose(1, 2)   # ${qHeadShape}`,
        `        k = k_raw.view(B, Tq, self.hkv, self.dk).transpose(1, 2)  # ${kHeadShape}`,
        `        v = v_raw.view(B, Tq, self.hkv, self.dv).transpose(1, 2)  # ${vHeadShape}`,
        '        return q, k, v, gate',
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: '在 Decode 阶段（Tq=1），W_QKV 矩阵乘处于强显存带宽受限区（GEMV），读取一次权重矩阵即决定延迟；采用 FP8 权重量化可直接提速近 2×。' },
        { label: '架构设计权衡', text: '张量并行（TP）下对 W_QKV 按注意力头做 Column-Parallel 切分：要求 TP 度整除 H_kv，否则须复制 KV 头（这也是为何许多大厂将 H_kv 设为 8 的倍数）。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，Q 头 ${Hq || '?'} / KV 头 ${Hkv || '?'}，单头维度 d_k=${dk || '?'} / d_v=${dv || '?'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'transformer',
    };
  }

  /* ==========================================================================
     11. attn_mha — 标准多头因果自注意力 (MHA, Hq == Hkv)
     ========================================================================== */
  function attn_mha(ctx) {
    const uid = makeUid('attn_mha', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const D = posInt(ctx.D) || posInt(p.width);
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const dh = getDh(ctx);
    const L = posInt(ctx.L) || posInt(p.layers);
    const W = posInt(ctx.W) || posInt(p.window);
    const isDecode = ctx.mode === 'decode';
    const dtype = getDtype(ctx), bytes = getBytes(ctx);

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const qShape = ctx.shape(B, ctx.dVal(Hq, 'H'), Tq, ctx.dVal(dh, 'dh'));
    const kvShape = ctx.shape(B, ctx.dVal(Hq, 'H'), Skv, ctx.dVal(dh, 'dh'));
    const scoreShape = ctx.shape(B, ctx.dVal(Hq, 'H'), Tq, Skv);

    const projParams = D && Hq && dh ? 4 * D * Hq * dh : null;
    const kvPerTokLayer = Hq && dh ? 2 * Hq * dh * bytes : null;
    const kvTotalCur = kvPerTokLayer && L ? kvPerTokLayer * L * B * Skv : null;
    const attnFlops = Hq && dh ? (isDecode ? 4 * B * Hq * Skv * dh : 2 * B * Hq * Tq * Skv * dh) : null; // causal prefill ~half
    const totalFlops = projParams && attnFlops ? 2 * B * Tq * projParams + attnFlops : null;

    const variant = W ? `标准多头注意力 MHA ＋ 局部滑窗 (W=${ctx.num(W)})`
      : p.qk ? '标准多头注意力 MHA ＋ QK-Norm'
      : '标准 1:1 多头因果自注意力（MHA）';

    const svg = svgDoc(uid, 270,
      caption(16, 20, `${ctx.name} · ${variant}  |  1:1 独立键值头 (H_q = H_kv = ${ctx.dVal(Hq, 'H')}, d_h = ${ctx.dVal(dh, 'dh')})`, ctx, { bold: true, color: '#24252a' }) +
      box(14, 34, 128, 46, 'Q 投影 (+RoPE)', qShape, 'base', ctx) +
      box(14, 108, 128, 48, 'K 历史缓存 (1:1)', kvShape, 'teal', ctx) +
      box(14, 184, 128, 48, 'V 历史缓存 (1:1)', kvShape, 'gold', ctx) +
      wire('M142 57H182V90H202', uid, 'base') +
      wire('M142 132H182V114H202', uid, 'teal') +
      frame(196, 36, 270, 140, 'FlashAttention 片上分块 SRAM 融合区（0 HBM 分数物化）', 'red', ctx) +
      box(204, 68, 118, 56, '缩放点积 QKᵀ/√d', scoreShape, 'dark', ctx) +
      wire('M322 96H344', uid, 'base') +
      box(346, 68, 112, 56, W ? '因果+滑窗 Softmax' : '因果 Online Softmax', '安全在线归一化', 'red', ctx) +
      wire('M402 124V184', uid, 'red') +
      wire('M142 208H344', uid, 'gold') +
      box(346, 184, 118, 48, '加权聚合 P · V', qShape, 'gold', ctx) +
      wire('M464 208H496V132H516', uid, 'base') +
      box(518, 92, 148, 78, '拼接头 → W_O 投影', `输出 ${xShape}\n参数 ${ctx.dVal(Hq && dh ? Hq * dh : null, 'H·dh')}×${ctx.dVal(D, 'D')}`, 'dark', ctx) +
      caption(16, 254, `MHA 每个查询头独享一组 K/V，表达力最强但 KV 缓存为全系最高基线（单层单 token 占 ${kvPerTokLayer ? ctx.fmtBytes(kvPerTokLayer) : '2·H·dh·bytes'} @ ${dtype}）。`, ctx, { fs: 10 }),
      `${ctx.name} 标准多头自注意力内部结构图`, ctx);

    return {
      id: 'attn_mha',
      name: variant,
      enName: 'Multi-Head Causal Self-Attention (MHA)',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: `${ctx.dVal(Hq, 'H')} 个查询头 1:1 对应 ${ctx.dVal(Hq, 'H')} 组独立 K/V，单层单 token KV 开销 ${kvPerTokLayer ? ctx.fmtBytes(kvPerTokLayer) : '2·H·d_h·bytes'}。`,
      summary: `${ctx.name} 采用经典的 1:1 多头自注意力（MHA）：每个注意力头拥有专属的 Key 和 Value 子空间，能并行捕获句法、指代、长距事实检索等正交语义关系。${p.qk ? '本模型额外叠加 QK-Norm 稳定深层点积方差。' : ''}由于未压缩 KV 头数，在长上下文高并发推理时显存带宽压力显著高于 GQA 与 MLA，因此极其依赖 FlashAttention 分块片上计算与 PagedAttention 显存管理。`,
      formula: `MHA(Q, K, V) = Concat_{h=1}^{H}(Softmax(Q_h K_hᵀ / √d_h + M_causal) V_h) · W_O`,
      svg,
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: `单层约 ${fmtEstimate(projParams, ctx.fmtParams, '4·D²')}（W_Q, W_K, W_V, W_O 等宽）`,
        kvOrState: `单层单 token ${kvPerTokLayer ? ctx.fmtBytes(kvPerTokLayer) : '2·H·dh·bytes'}；当前全栈 (B=${B}, T=${ctx.num(Skv)}) 约 ${fmtEstimate(kvTotalCur, ctx.fmtBytes, '2·L·B·Skv·D·bytes')}`,
        flops: `当前单层约 ${fmtEstimate(totalFlops, ctx.fmtFlops, 'O(B·Tq·D² + B·Tq·Skv·D)')}（${isDecode ? 'Decode 访存受限' : 'Prefill 计算受限'}）`,
      },
      dataflow: [
        { step: '01', op: 'Q/K/V 满秩投影', inShape: xShape, weightShape: `3 × [${ctx.dVal(D, 'D')}, ${ctx.dVal(Hq && dh ? Hq * dh : D, 'D')}]`, outShape: `Q, K, V ${qShape}`, note: '1:1 满头投影，K/V 权重与 Q 同等规模。' },
        { step: '02', op: p.qk ? 'QK-Norm ＋ RoPE' : '位置编码与缓存拼接', inShape: qShape, weightShape: 'cos/sin', outShape: `K_all, V_all ${kvShape}`, note: '将当前步的 K、V 追加到历史序列尾部，形成长度为 Skv 的完整键值缓存。' },
        { step: '03', op: '分块点积 QKᵀ / √d_h', inShape: `${qShape} × ${kvShape}`, weightShape: '—', outShape: scoreShape, note: `除以 √${ctx.dVal(dh, 'dh')} 避免方差随维度膨胀；FlashAttention 在 SRAM 内分块流式计算，不落盘 HBM。` },
        { step: '04', op: W ? `因果＋滑窗掩码 (W=${W})` : '因果下三角掩码', inShape: scoreShape, weightShape: '—', outShape: scoreShape, note: '屏蔽未来位置得分（置 −∞），确保严格自回归因果性。' },
        { step: '05', op: '在线 Safe Softmax', inShape: scoreShape, weightShape: '—', outShape: scoreShape, note: '维护每块运行最大值 m_i 与分母和 l_i，实现单趟精确 Softmax。' },
        { step: '06', op: '值矩阵加权聚合 P · V', inShape: `${scoreShape} × ${kvShape}`, weightShape: '—', outShape: qShape, note: '按注意力权重线性组合各历史 token 的 Value 语义向量。' },
        { step: '07', op: '多头拼接与 W_O 输出投影', inShape: ctx.shape(B, Tq, ctx.dVal(Hq && dh ? Hq * dh : D, 'D')), weightShape: `[${ctx.dVal(Hq && dh ? Hq * dh : D, 'D')}, ${ctx.dVal(D, 'D')}]`, outShape: xShape, note: '跨所有注意力头混合信息，投射回主干残差空间。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'MultiHeadCausalAttention (nn.Module) — 已注入当前模型头数',
      code: [
        'import math, torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class MultiHeadCausalAttention(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        `        n_heads: int = ${pyNum(Hq, 32, 'H')}`,
        `        head_dim: int = ${pyNum(dh, 128, 'dh')}`,
        `        use_qk_norm: bool = ${p.qk ? 'True' : 'False'},`,
        '    ):',
        '        super().__init__()',
        '        self.h, self.dh = n_heads, head_dim',
        '        self.w_qkv = nn.Linear(d_model, 3 * n_heads * head_dim, bias=False)',
        '        self.w_o = nn.Linear(n_heads * head_dim, d_model, bias=False)',
        '        self.q_norm = nn.RMSNorm(head_dim) if use_qk_norm else None',
        '        self.k_norm = nn.RMSNorm(head_dim) if use_qk_norm else None',
        '',
        '    def forward(self, x: torch.Tensor, kv_cache=None) -> tuple[torch.Tensor, tuple]:',
        `        B, Tq, _ = x.shape                                   # ${xShape}`,
        '        q, k, v = self.w_qkv(x).chunk(3, dim=-1)',
        '        q = q.view(B, Tq, self.h, self.dh).transpose(1, 2)   # ' + qShape,
        '        k = k.view(B, Tq, self.h, self.dh).transpose(1, 2)',
        '        v = v.view(B, Tq, self.h, self.dh).transpose(1, 2)',
        '        if self.q_norm is not None:',
        '            q, k = self.q_norm(q), self.k_norm(k)',
        '        if kv_cache is not None:',
        '            k = torch.cat([kv_cache[0], k], dim=2)           # ' + kvShape,
        '            v = torch.cat([kv_cache[1], v], dim=2)',
        '        # 使用 PyTorch SDPA（底层自动调度 FlashAttention-2/3）',
        `        out = F.scaled_dot_product_attention(q, k, v, is_causal=(Tq > 1))  # ${qShape}`,
        `        out = out.transpose(1, 2).contiguous().view(B, Tq, self.h * self.dh)`,
        `        return self.w_o(out), (k, v)                         # ${xShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: `MHA 是 KV 显存的 100% 基线：在 T=${ctx.num(Skv)} 时全模型 KV 缓存高达 ${fmtEstimate(kvTotalCur, ctx.fmtBytes, '2·L·B·Skv·D·bytes')}。这也是 Llama 2 70B 之后业界几乎全面转向 GQA 与 MLA 的核心动因。` },
        { label: '架构设计权衡', text: '小尺寸研究模型（如 OLMo 2/3 7B、Ouro 2.6B）保留 MHA 以换取最高单参数表征上限；但一旦面向高并发线上服务，MHA 的解码带宽瓶颈会迅速压缩最大 Batch Size。' },
        { label: '本模型实测特征', text: `${ctx.name}：${Hq || '?'} 头 MHA（单头 ${dh || '?'} 维），KB 标定单 token KV 为 ${m.kv || '未公开'}（评级：${m.kvRating || '未评级'}）。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'transformer',
    };
  }

  /* ==========================================================================
     12. attn_gqa — 分组查询注意力 (GQA / MQA / SWA / Sink / Gated / KV-Share / Unified-KV)
     ========================================================================== */
  function attn_gqa(ctx) {
    const uid = makeUid('attn_gqa', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const D = posInt(ctx.D) || posInt(p.width);
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const Hkv = posInt(ctx.Hkv) || posInt(p.kv);
    const dh = getDh(ctx);
    const L = posInt(ctx.L) || posInt(p.layers);
    const W = posInt(ctx.W) || posInt(p.window);
    const isDecode = ctx.mode === 'decode';
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const txt = txtOf(ctx);

    const isMQA = Hkv === 1 || p.mixer === 'MQA';
    const groupSize = Hq && Hkv ? Math.max(1, Math.round(Hq / Hkv)) : null;
    const hasSink = Boolean(p.attentionSink);
    const hasGate = /门控|gated/i.test((p.mixer || '') + ' ' + (m.attention || ''));
    const kvShare = posInt(p.kvShare);
    const kvSource = posInt(p.kvSource);
    const isUnifiedKV = Boolean(p.kvSameProjection);
    const hasSWA = Boolean(W);
    const swaEffLen = hasSWA ? Math.min(Skv, W) : Skv;

    const tags = [
      isMQA ? 'MQA 全头共享单 KV' : groupSize ? `GQA ${groupSize}:1 分组共享` : 'GQA 分组共享',
      hasSWA ? `滑窗 W=${ctx.num(W)}` : '',
      hasSink ? 'Attention Sink' : '',
      hasGate ? '输出门控 σ(g)' : '',
      kvShare ? `跨层复用 KV (${kvShare}层)` : '',
      isUnifiedKV ? '全局统一 K/V' : '',
    ].filter(Boolean);

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const qShape = ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(dh, 'dh'));
    const kvShape = ctx.shape(B, ctx.dVal(Hkv, 'Hkv'), hasSWA ? swaEffLen : Skv, ctx.dVal(dh, 'dh'));
    const kvPerTokLayer = Hkv && dh ? 2 * Hkv * dh * bytes : null;
    const mhaBaseline = Hq && dh ? 2 * Hq * dh * bytes : null;
    const savePct = groupSize && groupSize > 1 ? ((1 - 1 / groupSize) * 100).toFixed(1) : null;
    const projParams = D && Hq && Hkv && dh
      ? D * (Hq * dh * (hasGate ? 2 : 1) + (isUnifiedKV ? 1 : 2) * Hkv * dh + Hq * dh) : null;
    const attnFlops = Hq && dh ? (isDecode ? 4 * B * Hq * swaEffLen * dh : 2 * B * Hq * Tq * swaEffLen * dh) : null;
    const totalFlops = projParams && attnFlops ? 2 * B * Tq * projParams + attnFlops : null;

    const svg = svgDoc(uid, 278,
      caption(16, 20, `${ctx.name} · ${tags.join(' · ')}`, ctx, { bold: true, color: '#24252a' }) +
      // Left Q & KV inputs
      box(14, 34, 134, 54, `Q 路径 (${ctx.dVal(Hq, 'Hq')} 头)`, `${qShape}${p.qk ? '\nQ-Norm → RoPE' : ''}`, 'base', ctx) +
      box(14, 114, 134, 56, kvShare ? `K/V 缓存 (复用源层)` : isUnifiedKV ? `统一 K/V (${ctx.dVal(Hkv, 'Hkv')}头)` : `K/V 缓存 (${ctx.dVal(Hkv, 'Hkv')}头)`, `${kvShape}${hasSWA ? `\n滑窗环缓 ≤ ${W}` : ''}`, 'teal', ctx) +
      box(14, 194, 134, 48, groupSize ? `分组映射 ${groupSize} Q → 1 KV` : '分组共享广播', savePct ? `较 MHA 省 ${savePct}% KV` : '零拷贝索引寻址', 'gold', ctx) +
      wire('M148 61H198V96H220', uid, 'base') +
      wire('M148 142H218', uid, 'teal') +
      wire('M148 218H186V158H218', uid, 'gold', true) +
      // Center Attention Core
      frame(214, 34, 246, 178, hasSWA ? `局部滑窗 (W=${W}) ／ 全局交替内核` : 'FlashAttention GQA 零拷贝内核', 'dark', ctx) +
      box(224, 62, 108, 56, '分组 QKᵀ/√d', '每组共享同一 KV\n无需 repeat 显存', 'dark', ctx) +
      wire('M332 90H352', uid, 'base') +
      box(354, 62, 98, 56, hasSink ? 'Softmax+Sink' : 'Causal Softmax', hasSink ? '附加可学习 s_h' : '在线分块归约', 'red', ctx) +
      (hasSink
        ? pill(403, 136, 's_h 无对应 V (吸纳冗余概率)', ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' })
        : hasSWA
          ? pill(336, 136, `局部层仅看近 ${W} token`, ctx, { fs: 9.5, color: '#1f6f65', bg: '#edf7f5', border: '#a9d5ce' })
          : pill(336, 136, `KV 带宽缩减 ${groupSize || 'G'}×`, ctx, { fs: 9.5, color: '#1f6f65', bg: '#edf7f5', border: '#a9d5ce' })) +
      box(254, 154, 166, 46, '聚合输出 P · V', qShape, 'gold', ctx) +
      wire('M402 118V152', uid, 'red') +
      // Output Gate & W_O
      wire('M420 177H486V116H508', uid, 'gold') +
      (hasGate
        ? box(510, 44, 156, 54, '逐头输出门控 ⊙ σ(g)', '抑制 Sink 尖峰 · 稳外推', 'red', ctx) +
          wire('M588 98V124', uid, 'red') +
          box(510, 126, 156, 58, 'W_O 输出投影', xShape, 'dark', ctx)
        : box(510, 82, 156, 74, 'Concat → W_O 投影', `输出 ${xShape}`, 'dark', ctx)) +
      caption(16, 260, `实测层配比：${parseMixSummary(ctx)}。GQA 在 Decode 访存墙时代将 KV 读取量压至 1/${groupSize || 'G'}，同时近乎无损保留多头表达力。`, ctx, { fs: 10 }),
      `${ctx.name} GQA 分组查询注意力结构图`, ctx);

    const formula = hasSink
      ? `P_j = exp(q·k_j/√d_h) / (exp(s_h) + Σ_m exp(q·k_m/√d_h)),   Y = (Σ_j P_j v_j) · W_O`
      : hasGate
        ? `Y = (Softmax(Q_h K_{⌊h/G⌋}ᵀ / √d_h + M) V_{⌊h/G⌋} ⊙ σ(W_g x)) · W_O,   G = H_q / H_{kv}`
        : `Y_h = Softmax(Q_h K_{⌊h/G⌋}ᵀ / √d_h + M${hasSWA ? '_{W}' : ''}) · V_{⌊h/G⌋},   G = H_q / H_{kv} = ${groupSize || 'G'}`;

    return {
      id: 'attn_gqa',
      name: `${isMQA ? 'MQA 多查询注意力' : 'GQA 分组查询注意力'}${hasSWA ? '（含滑窗交替）' : ''}${hasGate ? '（门控）' : ''}${hasSink ? '（含 Sink）' : ''}`,
      enName: `${isMQA ? 'Multi-Query' : 'Grouped-Query'} Attention · ${tags.slice(1).join(' + ') || 'Standard GQA'}`,
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: `${ctx.dVal(Hq, 'Hq')} 个 Q 头共享 ${ctx.dVal(Hkv, 'Hkv')} 组 KV 头（${groupSize ? `${groupSize}:1` : 'G:1'}），单层 KV 显存较 MHA 直降 ${savePct ? `${savePct}%` : '1−1/G'}。`,
      summary: `${ctx.name} 的序列注意力核心采用「${tags.join(' + ')}」（层构成：${parseMixSummary(ctx)}）。通过让每 ${groupSize || 'G'} 个查询头共享同一组 Key/Value 头，GQA 将 Decode 阶段决定延迟的 KV Cache 读取体积缩小为 MHA 的 1/${groupSize || 'G'}。` +
        (hasSink ? '本模型还引入 OpenAI GPT-OSS 风格的可学习 Attention Sink 标量分数（参与 Softmax 分母但不对应任何 V 向量），让多余概率质量安全溢出而不污染正常上下文。' : '') +
        (hasGate ? '注意力输出端叠加逐头 Sigmoid 门控（⊙ σ(W_g x)），显著抑制注意力汇点异常激活并增强超长上下文外推。' : '') +
        (kvShare ? `后 ${kvShare} 层直接复用前段源层（第 ${kvSource || '?'} 层）同类型 KV 缓存，进一步大幅削减端侧显存。` : '') +
        (isUnifiedKV ? '全局层采用统一 K/V 线性投影（共享底层向量后再独立归一化，仅对 K 施用 p-RoPE），全局 KV 缓存直接减半。' : ''),
      formula,
      svg,
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: `单层约 ${fmtEstimate(projParams, ctx.fmtParams, '2·D·(Hq+Hkv)·d_h')}`,
        kvOrState: `单层单 token ${kvPerTokLayer ? ctx.fmtBytes(kvPerTokLayer) : '2·Hkv·dh·bytes'}` +
          (mhaBaseline && savePct ? `（较 MHA ${ctx.fmtBytes(mhaBaseline)} 节省 ${savePct}%）` : '') +
          (hasSWA ? `；局部滑窗层上限固定 ≤ ${ctx.num(W)} token` : ''),
        flops: `当前单层约 ${fmtEstimate(totalFlops, ctx.fmtFlops, 'O(B·Tq·D² + B·Tq·Skv·D)')}`,
      },
      dataflow: [
        { step: '01', op: isUnifiedKV ? 'Q 与统一 KV 投影' : '非对称 QKV 投影', inShape: xShape, weightShape: `W_Q[${ctx.dVal(D, 'D')},${Hq && dh ? Hq * dh : 'Hq·dh'}] + W_KV`, outShape: `Q ${qShape} / KV ${kvShape}`, note: kvShare ? `后 ${kvShare} 层仅执行 W_Q，跳过 K/V 投影计算。` : `KV 投影宽度仅为 Q 的 1/${groupSize || 'G'}，同时省下权重与缓存。` },
        { step: '02', op: p.qk ? 'QK-Norm ＋ 位置编码' : '位置编码 (RoPE / p-RoPE)', inShape: qShape, weightShape: 'cos/sin', outShape: qShape, note: isUnifiedKV ? '统一 KV 切分后 K、V 各自归一化，仅对 K 施加局部 RoPE 或全局 p-RoPE。' : '为 Q、K 注入相对位置相位，V 保持原语义。' },
        { step: '03', op: hasSWA ? `环形滑窗缓存 (≤${W}) / 全局缓存` : '追加至分页 KV Cache', inShape: ctx.shape(B, ctx.dVal(Hkv, 'Hkv'), Tq, ctx.dVal(dh, 'dh')), weightShape: 'PagedKV', outShape: kvShape, note: hasSWA ? `局部层只保留最近 ${ctx.num(W)} 步 KV，显存占用恒定 O(W)，彻底摆脱长上下文线性膨胀。` : '仅缓存 H_kv 组键值向量。' },
        { step: '04', op: '零拷贝分组索引寻址', inShape: `${qShape} × ${kvShape}`, weightShape: '—', outShape: ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, hasSWA ? swaEffLen : Skv), note: `FlashAttention-2/3 内核按 kv_head = q_head // ${groupSize || 'G'} 直接索引，绝不在显存中 repeat 拷贝 KV。` },
        { step: '05', op: hasSink ? '带 Sink 标量的 Online Softmax' : '因果 Online Softmax', inShape: `[${B}, ${ctx.dVal(Hq, 'Hq')}, ${Tq}, ${hasSWA ? swaEffLen : Skv}]`, weightShape: hasSink ? `s [${ctx.dVal(Hq, 'Hq')}]` : '—', outShape: `[${B}, ${ctx.dVal(Hq, 'Hq')}, ${Tq}, ${hasSWA ? swaEffLen : Skv}]`, note: hasSink ? '将 exp(s_h) 并入 Softmax 分母，无需把无关概率强塞给首 token 的 V。' : '在 SRAM 片上完成数值稳定归约。' },
        { step: '06', op: '加权求和 P · V' + (hasGate ? ' ＋ 输出门控' : ''), inShape: qShape, weightShape: hasGate ? 'W_g' : '—', outShape: qShape, note: hasGate ? '用输入投影生成的 σ(W_g x) 对各注意力头输出做逐元素门控衰减。' : '聚合加权 Value 特征。' },
        { step: '07', op: 'W_O 输出映射回主干', inShape: ctx.shape(B, Tq, ctx.dVal(Hq && dh ? Hq * dh : D, 'D')), weightShape: `[${ctx.dVal(Hq && dh ? Hq * dh : D, 'D')}, ${ctx.dVal(D, 'D')}]`, outShape: xShape, note: '融合各组查询头输出并交还残差总线。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'GroupedQueryAttention (nn.Module) — 已注入本模型全部 GQA 特性开关',
      code: [
        'import math, torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class GroupedQueryAttention(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        `        n_q_heads: int = ${pyNum(Hq, 32, 'Hq')}`,
        `        n_kv_heads: int = ${pyNum(Hkv, 8, 'Hkv')}`,
        `        head_dim: int = ${pyNum(dh, 128, 'dh')}`,
        `        window_size: int | None = ${W ? W : 'None'},`,
        `        use_sink: bool = ${hasSink ? 'True' : 'False'},`,
        `        use_output_gate: bool = ${hasGate ? 'True' : 'False'},`,
        '    ):',
        '        super().__init__()',
        '        self.hq, self.hkv, self.dh = n_q_heads, n_kv_heads, head_dim',
        '        self.group = n_q_heads // n_kv_heads',
        '        self.window_size = window_size',
        '        self.w_q = nn.Linear(d_model, n_q_heads * head_dim * (2 if use_output_gate else 1), bias=False)',
        '        self.w_k = nn.Linear(d_model, n_kv_heads * head_dim, bias=False)',
        '        self.w_v = nn.Linear(d_model, n_kv_heads * head_dim, bias=False)',
        '        self.w_o = nn.Linear(n_q_heads * head_dim, d_model, bias=False)',
        '        self.use_output_gate = use_output_gate',
        '        self.sink_logits = nn.Parameter(torch.zeros(n_q_heads)) if use_sink else None',
        '',
        '    def forward(self, x: torch.Tensor, kv_cache=None):',
        `        B, Tq, _ = x.shape                                   # ${xShape}`,
        '        q_all = self.w_q(x)',
        '        q_raw, gate = q_all.chunk(2, dim=-1) if self.use_output_gate else (q_all, None)',
        `        q = q_raw.view(B, Tq, self.hq, self.dh).transpose(1, 2)   # ${qShape}`,
        '        k = self.w_k(x).view(B, Tq, self.hkv, self.dh).transpose(1, 2)',
        '        v = self.w_v(x).view(B, Tq, self.hkv, self.dh).transpose(1, 2)',
        '        if kv_cache is not None:',
        '            k, v = torch.cat([kv_cache[0], k], dim=2), torch.cat([kv_cache[1], v], dim=2)',
        '        if self.window_size is not None and k.shape[2] > self.window_size:',
        '            k, v = k[:, :, -self.window_size:], v[:, :, -self.window_size:]',
        '        # 工程内核零拷贝寻址；此处以 expand 示意分组对应',
        '        k_g = k.repeat_interleave(self.group, dim=1)',
        '        v_g = v.repeat_interleave(self.group, dim=1)',
        '        scores = torch.matmul(q, k_g.transpose(-2, -1)) / math.sqrt(self.dh)',
        '        if self.sink_logits is not None:',
        '            sink = self.sink_logits[None, :, None, None].expand(B, self.hq, Tq, 1)',
        '            probs = F.softmax(torch.cat([scores, sink], dim=-1), dim=-1)[..., :-1]',
        '        else:',
        '            probs = F.softmax(scores, dim=-1)',
        `        out = torch.matmul(probs, v_g).transpose(1, 2).reshape(B, Tq, self.hq * self.dh)`,
        '        if gate is not None:',
        '            out = out * torch.sigmoid(gate)',
        `        return self.w_o(out), (k, v)                         # ${xShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: `单层 KV 压缩比 ${groupSize || 'G'}×${hasSWA ? `，叠加局部滑窗 W=${ctx.num(W)} 后局部层 KV 彻底封顶` : ''}；KB 实测全模型单 token KV 为 ${m.kv || '未公开'}（评级：${m.kvRating || '未评级'}）。` },
        { label: '架构设计权衡', text: 'GQA 相比 MLA 实现更简洁、对各类推理框架与量化方案兼容性最佳；但在极高并发与百万上下文场景下，极限 KV 压缩率仍逊于低秩潜空间 MLA 或混合线性层。' },
        { label: '本模型实测特征', text: `${ctx.name}：${tags.join('、')}，层结构 ${parseMixSummary(ctx)}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: hasSWA ? 'swa' : 'gqa',
    };
  }

  /* ==========================================================================
     13. attn_mla — 多头潜在注意力 (MLA · 低秩 KV 压缩 + 解耦 RoPE + 推理矩阵吸收)
     ========================================================================== */
  function attn_mla(ctx) {
    const uid = makeUid('attn_mla', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const D = posInt(ctx.D) || posInt(p.width);
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const L = posInt(ctx.L) || posInt(p.layers);
    const dc = posInt(ctx.dc) || posInt(p.kvLatent) || 512;
    const dq = posInt(ctx.dq) || posInt(p.qLatent);
    const drope = posInt(ctx.drope) || posInt(p.ropeDim) || 64;
    const dnope = 128; // DeepSeek-V3 / Kimi K2 / GLM-5 standard content head dim
    const isDecode = ctx.mode === 'decode';
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const txt = txtOf(ctx);

    const isNoPE = p.position === 'NoPE' || (!p.position && /nope/i.test(txt));
    const isGatedMLA = /门控 mla|gated mla/i.test((p.mixer || '') + ' ' + (m.attention || ''));
    const cacheDims = isNoPE ? dc : (dc + drope);
    const kvPerTokLayer = cacheDims * bytes;
    const mhaRefBytes = Hq ? 2 * Hq * dnope * bytes : null;
    const compressRatio = Hq ? ((2 * Hq * dnope) / cacheDims) : null;
    const savePct = compressRatio ? ((1 - 1 / compressRatio) * 100).toFixed(1) : null;
    const kvTotalCur = L ? kvPerTokLayer * L * B * Skv : null;

    const qParams = D && Hq ? (dq ? D * dq + dq * Hq * (dnope + (isNoPE ? 0 : drope)) : D * Hq * (dnope + (isNoPE ? 0 : drope))) : null;
    const kvProjParams = D && Hq ? (D * (dc + (isNoPE ? 0 : drope)) + dc * Hq * (dnope + dnope)) : null;
    const oParams = D && Hq ? Hq * dnope * D : null;
    const totalParams = qParams && kvProjParams && oParams ? qParams + kvProjParams + oParams : null;
    const attnFlops = Hq
      ? (isDecode
          ? 2 * B * Hq * Skv * (dc + (isNoPE ? 0 : drope) + dc) // absorbed decode: q_abs @ c_KV^T + P @ c_KV
          : 2 * B * Hq * Tq * Skv * (dnope + (isNoPE ? 0 : drope) + dnope) / 2)
      : null;

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const cKvShape = ctx.shape(B, Skv, cacheDims);

    const svg = svgDoc(uid, 282,
      caption(16, 19, `${ctx.name} · MLA 多头潜在注意力（${isDecode ? 'Decode 矩阵吸收模式' : 'Prefill 展开计算模式'}）| 压缩率 ${compressRatio ? `${compressRatio.toFixed(1)}×` : '极高'}`, ctx, { bold: true, color: '#24252a' }) +
      // Left input
      box(12, 108, 76, 56, '输入 h_t', xShape, 'io', ctx) +
      wire('M88 136H110V64H132', uid, 'base') +
      wire('M110 136V200H132', uid, 'teal') +
      // Upper Q path
      box(134, 34, 126, 58, dq ? `Q 降维 W_DQ (${dq})` : 'Q 投影分支', isNoPE ? `q_C (${ctx.dVal(Hq, 'Hq')}×${dnope})` : `拆 q_C + RoPE(q_R:${drope})`, 'base', ctx) +
      // Lower KV compressed path
      box(134, 170, 126, 62, `KV 压缩 W_DKV`, `c_KV(${dc})${isNoPE ? '' : ` + k_R(${drope})`}`, 'teal', ctx) +
      // KV Cache Vault
      wire('M260 201H294', uid, 'teal') +
      box(296, 168, 126, 66, '窄潜向量 KV 缓存', `仅存 ${cacheDims} 维/层\n${cKvShape}`, 'red', ctx) +
      // Middle Bridge: Decode Absorption vs Prefill Decompress
      (isDecode
        ? wire('M260 63H294', uid, 'base') +
          box(296, 34, 134, 62, '矩阵吸收 q_C · W_UK', `直接映射到 ${dc} 维潜空间`, 'gold', ctx) +
          wire('M430 65H460V108', uid, 'gold') +
          wire('M422 201H460V162', uid, 'red') +
          box(454, 108, 108, 56, '潜空间注意力', 'q_abs·c_KVᵀ\n0 KV 展开!', 'dark', ctx) +
          wire('M562 136H584', uid, 'dark') +
          box(586, 98, 84, 76, '吸收输出', 'W_UV · W_O\n回主干 D', 'red', ctx)
        : wire('M260 63H452', uid, 'base') +
          wire('M359 168V134', uid, 'teal') +
          box(296, 82, 126, 50, '上投影 W_UK, W_UV', `展开 ${ctx.dVal(Hq, 'Hq')} 头 K/V`, 'gold', ctx) +
          wire('M422 107H452', uid, 'gold') +
          box(454, 52, 108, 86, 'FlashAttention', `拼接 [C; R]\n${ctx.dVal(Hq, 'Hq')} 头并行`, 'dark', ctx) +
          wire('M562 95H584', uid, 'base') +
          box(586, 62, 84, 68, isGatedMLA ? '门控+W_O' : 'W_O 投影', xShape, 'base', ctx)) +
      pill(359, 250, isDecode ? `Decode 关键：W_UK 吸收进 Q，W_UV 吸收进 W_O，显存只读 ${cacheDims} 维潜向量！` : `Prefill 算力密集直接展开；切换到 Decode 后自动启用 W_UK/W_UV 矩阵吸收免展开！`, ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
      caption(16, 272, `对比标准 MHA (${mhaRefBytes ? ctx.fmtBytes(mhaRefBytes) : '2·Hq·dh'}/token/层)，MLA 单层仅占 ${ctx.fmtBytes(kvPerTokLayer)}，节省 ${savePct || '>93'}% KV 显存！`, ctx, { fs: 10 }),
      `${ctx.name} MLA 多头潜在注意力与矩阵吸收结构图`, ctx);

    return {
      id: 'attn_mla',
      name: `MLA 多头潜在注意力（${isDecode ? '解码矩阵吸收' : '低秩压缩'}${isGatedMLA ? ' · 门控' : ''}${isNoPE ? ' · NoPE' : ''}）`,
      enName: 'Multi-Head Latent Attention (MLA · Low-Rank KV + Matrix Absorption)',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: `将 ${ctx.dVal(Hq, 'Hq')} 个注意力头的完整 K/V 联合压缩为仅 ${cacheDims} 维潜向量缓存，较 MHA 压缩 ${compressRatio ? `${compressRatio.toFixed(1)}×（节省 ${savePct}% KV）` : '超 93% KV'}！`,
      summary: `${ctx.name} 采用 DeepSeek 开创的 MLA（多头潜在注意力）架构：通过低秩下投影 W_DKV 将全部头的键与值压缩为单一 ${dc} 维潜向量 c_KV${isNoPE ? '（本模型搭配 NoPE，无需额外位置键）' : `，再并联一条全头共享的 ${drope} 维解耦 RoPE 位置键 k_R`}。其工程精髓在于**解码期矩阵吸收（Matrix Absorption）**：利用线性结合律把上投影 W_UK 吸收进 Query 端（q_abs = q_C W_UK）、把 W_UV 吸收进输出矩阵 W_O（W_UV W_O），从而在 Decode 时无需把 c_KV 展开为庞大的多头 K/V 即可完成精确多头注意力！`,
      formula: isNoPE
        ? `c_{KV} = W_{DKV} h_t ∈ ℝ^{${dc}},   (q_C W_{UK}) c_{KV}ᵀ ⟹ 矩阵吸收免展开,   o = (P c_{KV}) (W_{UV} W_O)`
        : `c_{KV} = W_{DKV} h_t (${dc}d),  k_R = RoPE(W_{KR} h_t) (${drope}d),  Score = [(q_C W_{UK}) c_{KV}ᵀ + q_R k_Rᵀ] / √(d_c^h + d_R)`,
      svg,
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: `单层约 ${fmtEstimate(totalParams, ctx.fmtParams, 'MLA 低秩+升维参数')}` + (totalParams ? ` (${ctx.fmtBytes(totalParams * bytes)} @ ${dtype})` : ''),
        kvOrState: `单 token 单层仅 ${cacheDims} 维 = ${ctx.fmtBytes(kvPerTokLayer)} @ ${dtype}（较 MHA 省 ${savePct || '>93'}%）；全栈当前约 ${fmtEstimate(kvTotalCur, ctx.fmtBytes, 'L·B·Skv·576·bytes')}`,
        flops: `当前注意力核约 ${fmtEstimate(attnFlops, ctx.fmtFlops, 'O(B·Hq·Tq·Skv·dc)')}（Decode 下显著减轻 HBM 访存压力）`,
      },
      dataflow: [
        { step: '01', op: dq ? `Q 低秩压缩 W_DQ (D→${dq})` : 'Q 直接投影', inShape: xShape, weightShape: dq ? `[${ctx.dVal(D, 'D')}, ${dq}]` : 'W_Q', outShape: ctx.shape(B, Tq, dq || ctx.dVal(D, 'D')), note: '压缩 Q 通道不仅省训练激活显存，还在中间施加 RMSNorm 稳定深层梯度。' },
        { step: '02', op: `KV 联合下投影 W_DKV (D→${dc})`, inShape: xShape, weightShape: `[${ctx.dVal(D, 'D')}, ${dc}]`, outShape: ctx.shape(B, Tq, dc), note: '将多头 K 与 V 的共享语义压入单条窄潜向量 c_KV 并做 RMSNorm。' },
        { step: '03', op: isNoPE ? '跳过位置旋转 (NoPE)' : `解耦位置分支 q_R / k_R (${drope}维)`, inShape: xShape, weightShape: `[${ctx.dVal(D, 'D')}, ${drope}]`, outShape: ctx.shape(B, 1, Tq, drope), note: isNoPE ? '本模型 MLA 层采用 NoPE，KV 仅存 c_KV 进一步降维。' : 'RoPE 仅施用于解耦的 64 维通道，绝不介入 c_KV，确保 W_UK 满足线性结合律可被吸收！' },
        { step: '04', op: '写入压缩 KV 缓存', inShape: ctx.shape(B, Tq, cacheDims), weightShape: 'PagedKV', outShape: cKvShape, note: `每 token 每层只存 ${cacheDims} 维（相当于不到 2.25 个标准 GQA KV 头），却提供 ${ctx.dVal(Hq, 'Hq')} 头完整表达力！` },
        { step: '05', op: isDecode ? 'Decode 矩阵吸收：q_abs = q_C · W_UK' : 'Prefill 上投影：K_C = c_KV W_UK, V_C = c_KV W_UV', inShape: isDecode ? ctx.shape(B, ctx.dVal(Hq, 'Hq'), 1, dnope) : cKvShape, weightShape: `W_UK [${ctx.dVal(Hq, 'Hq')}, ${dnope}, ${dc}]`, outShape: isDecode ? ctx.shape(B, ctx.dVal(Hq, 'Hq'), 1, dc) : ctx.shape(B, ctx.dVal(Hq, 'Hq'), Skv, dnope), note: isDecode ? '核心魔法：把 W_UK 乘在单步 Q 上而非整段历史 c_KV 上，彻底消除历史 KV 展开与显存爆炸。' : 'Prefill 计算密集期展开成标准多头形状，直接复用极速 FlashAttention-3。' },
        { step: '06', op: isDecode ? '潜空间点积 (q_abs·c_KVᵀ + q_R·k_Rᵀ)' : '多头缩放点积与 Softmax', inShape: isDecode ? `[${B}, ${ctx.dVal(Hq, 'Hq')}, 1, ${dc}] × ${cKvShape}` : 'Q × Kᵀ', weightShape: '—', outShape: ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, Skv), note: 'Decode 阶段等价于一个 head_dim=576、KV头数=1 的 MQA（FlashMLA 内核可打满 Hopper 算力）！' },
        { step: '07', op: isDecode ? '潜空间加权 P · c_KV 与 W_UV 吸收' : 'P · V_C 聚合与 W_O 输出', inShape: ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, isDecode ? dc : dnope), weightShape: isDecode ? 'W_UV · W_O' : 'W_O', outShape: xShape, note: isDecode ? '先在 512 维潜空间加权求和得到 o_latent，再一次性经 W_UV 与 W_O 映射回主干 D 维。' : '拼接多头特征并投影回主干残差空间。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'MultiHeadLatentAttention (nn.Module) — 含 Prefill 与 Decode 矩阵吸收双路径',
      code: [
        'import math, torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class MultiHeadLatentAttention(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 7168, 'D')}`,
        `        n_heads: int = ${pyNum(Hq, 128, 'Hq')}`,
        `        d_q_latent: int = ${pyNum(dq, 1536, 'dq')}`,
        `        d_kv_latent: int = ${dc},`,
        `        d_nope: int = ${dnope},`,
        `        d_rope: int = ${isNoPE ? 0 : drope},`,
        '    ):',
        '        super().__init__()',
        '        self.h, self.dc, self.dnope, self.drope = n_heads, d_kv_latent, d_nope, d_rope',
        '        self.scale = 1.0 / math.sqrt(d_nope + d_rope)',
        '        self.w_dq = nn.Linear(d_model, d_q_latent, bias=False)',
        '        self.q_norm = nn.RMSNorm(d_q_latent)',
        '        self.w_uq = nn.Linear(d_q_latent, n_heads * (d_nope + d_rope), bias=False)',
        '        self.w_dkv = nn.Linear(d_model, d_kv_latent + d_rope, bias=False)',
        '        self.kv_norm = nn.RMSNorm(d_kv_latent)',
        '        # 上投影权重：Decode 时吸收进 Q 与 O，不展开历史 KV',
        '        self.w_uk = nn.Parameter(torch.empty(n_heads, d_nope, d_kv_latent))',
        '        self.w_uv = nn.Parameter(torch.empty(n_heads, d_kv_latent, d_nope))',
        '        self.w_o = nn.Linear(n_heads * d_nope, d_model, bias=False)',
        '',
        '    def forward_decode_absorbed(self, h_t: torch.Tensor, cache_ckv: torch.Tensor, cache_kr: torch.Tensor):',
        `        # h_t: [${B}, 1, ${ctx.dVal(D, 'D')}], cache_ckv: [${B}, ${Skv}, ${dc}], cache_kr: [${B}, ${Skv}, ${drope}]`,
        '        B = h_t.shape[0]',
        '        q = self.w_uq(self.q_norm(self.w_dq(h_t))).view(B, 1, self.h, self.dnope + self.drope)',
        '        q_c, q_r = q[..., :self.dnope].transpose(1, 2), q[..., self.dnope:].transpose(1, 2)',
        '        # 1) 矩阵吸收：将 W_UK 提前乘入 Q，无需展开整段历史 cache_ckv！',
        `        q_abs = torch.einsum("bhqd,hdc->bhqc", q_c, self.w_uk)  # [${B}, ${ctx.dVal(Hq, 'Hq')}, 1, ${dc}]`,
        '        scores = torch.einsum("bhqc,bsc->bhqs", q_abs, cache_ckv)',
        '        if self.drope > 0:',
        '            scores = scores + torch.einsum("bhqr,bsr->bhqs", q_r, cache_kr)',
        `        probs = F.softmax(scores * self.scale, dim=-1)          # [${B}, ${ctx.dVal(Hq, 'Hq')}, 1, ${Skv}]`,
        '        # 2) 先在潜空间聚合 c_KV，再乘 W_UV 与 W_O 恢复主干宽度',
        `        o_lat = torch.einsum("bhqs,bsc->bhqc", probs, cache_ckv)  # [${B}, ${ctx.dVal(Hq, 'Hq')}, 1, ${dc}]`,
        '        o_h = torch.einsum("bhqc,hcd->bhqd", o_lat, self.w_uv).transpose(1, 2).reshape(B, 1, -1)',
        `        return self.w_o(o_h)                                    # [${B}, 1, ${ctx.dVal(D, 'D')}]`,
        '',
        '    def forward_prefill(self, h: torch.Tensor):',
        `        # Prefill 计算密集期：直接展开 K_C, V_C 以复用标准 FlashAttention (${xShape})`,
        '        B, T, _ = h.shape',
        '        kv = self.w_dkv(h)',
        '        c_kv = self.kv_norm(kv[..., :self.dc])                  # 仅将 c_kv 与 k_r 写入缓存',
        '        k_c = torch.einsum("btc,hdc->bhtd", c_kv, self.w_uk)',
        '        v_c = torch.einsum("btc,hcd->bhtd", c_kv, self.w_uv)',
        '        q = self.w_uq(self.q_norm(self.w_dq(h))).view(B, T, self.h, -1).transpose(1, 2)',
        '        k = torch.cat([k_c, kv[..., None, self.dc:].expand(B, T, self.h, -1).transpose(1, 2)], dim=-1)',
        '        out = F.scaled_dot_product_attention(q, k, v_c, is_causal=True)',
        `        return self.w_o(out.transpose(1, 2).reshape(B, T, -1)), c_kv  # ${xShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: `单层单 token 仅缓存 ${cacheDims} 维（${ctx.fmtBytes(kvPerTokLayer)} @ ${dtype}），较同等头数 MHA 压缩 ${compressRatio ? `${compressRatio.toFixed(1)}×` : '数十倍'}；KB 标定全模型单 token KV 仅 ${m.kv || '极低'}，令 128K 长上下文高并发推理成本骤降一个量级。` },
        { label: '架构设计权衡', text: '矩阵吸收将 Decode 阶段的算术强度推向类似 MQA(head_dim=576) 的甜点区，极度契合 Hopper/Blackwell 架构的 FlashMLA 内核；代价是模型需在训练期专门设计解耦 RoPE 与潜空间归一化。' },
        { label: '本模型实测特征', text: `${ctx.name}：Q 头 ${Hq || '?'}，KV 潜维 d_c=${dc}，Q 潜维 d_q=${dq || '直投'}，解耦 RoPE=${isNoPE ? '关闭(NoPE)' : `${drope}维`}，层构成 ${parseMixSummary(ctx)}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'mla',
    };
  }

  /* ==========================================================================
     14. attn_sparse — 动态稀疏注意力 (DSA / LSA / QSA / MiniMax 稀疏)
     ========================================================================== */
  function attn_sparse(ctx) {
    const uid = makeUid('attn_sparse', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const D = posInt(ctx.D) || posInt(p.width);
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const dc = posInt(ctx.dc) || posInt(p.kvLatent);
    const topK = posInt(ctx.topIdx) || posInt(p.indexTop) || 2048;
    const W = posInt(ctx.W) || posInt(p.window);
    const dtype = getDtype(ctx);
    const txt = txtOf(ctx);

    const isLSA = /LSA/i.test((p.mixer || '') + ' ' + (m.attention || ''));
    const isQSA = /QSA/i.test((p.mixer || '') + ' ' + (m.attention || ''));
    const isMiniMax = /MiniMax 稀疏/i.test(p.mixer || '');
    const isIndexReuse = /复用.*索引|indexcache|index reuse|共享.*索引/i.test(txt);

    const variant = isLSA ? `LSA 长程稀疏注意力（块内复用 Top-${ctx.num(topK)} 索引）`
      : isQSA ? `QSA 微块稀疏注意力（Top-${ctx.num(topK)}）`
      : isMiniMax ? 'MiniMax 动态块稀疏注意力'
      : `DSA 闪电索引稀疏注意力（Top-${ctx.num(topK)}${isIndexReuse ? ' · IndexCache 跨层复用' : ''}）`;

    const effK = Math.min(Skv, topK);
    const speedup = Skv > topK ? (Skv / topK).toFixed(1) : '1.0';
    const speedup128k = (131072 / topK).toFixed(0);
    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const idxShape = ctx.shape(B, Tq, effK);
    const sparseKvShape = dc ? ctx.shape(B, Tq, effK, dc) : ctx.shape(B, ctx.dVal(ctx.Hkv || Hq, 'Hkv'), effK, ctx.dVal(getDh(ctx), 'dh'));

    const svg = svgDoc(uid, 276,
      caption(16, 20, `${ctx.name} · ${variant}  |  当前 Skv=${ctx.num(Skv)} → 精选 k=${ctx.num(effK)} (长窗 128K 省 ${speedup128k}× 算力)`, ctx, { bold: true, color: '#24252a' }) +
      // Top Lightning Indexer Fast Lane
      frame(14, 34, 466, 86, isLSA || isIndexReuse ? '阶段 1：轻量级索引器（支持跨层 IndexCache 复用）' : '阶段 1：FP8 闪电索引器 Lightning Indexer（极低成本全序列粗筛）', 'gold', ctx) +
      box(26, 56, 134, 52, '低维索引 qᴵ / kᴵ', '少量头 · FP8 ReLU', 'gold', ctx) +
      wire('M160 82H196', uid, 'gold') +
      box(198, 56, 142, 52, '粗筛打分 I_{t,s}', 'Σ w_{t,j}·ReLU(qᴵ·kᴵ)', 'dark', ctx) +
      wire('M340 82H368', uid, 'gold') +
      box(370, 56, 100, 52, `Top-${ctx.num(topK)} 选择`, `产出索引 Ω_t`, 'red', ctx) +
      // Bottom Main Attention Lane
      box(14, 158, 134, 58, '完整主干 KV 缓存', dc ? `MLA 潜缓存 (${dc}+64)` : `全序列 KV [${B},${Skv}]`, 'teal', ctx) +
      wire('M420 108V148H254V156', uid, 'red', true) +
      pill(348, 136, `稀疏索引 Ω_t  ${idxShape}`, ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
      wire('M148 187H190', uid, 'teal') +
      box(192, 158, 146, 58, '按索引 Ω_t 精准 Gather', `仅提取 ${ctx.num(effK)} 个关键槽位`, 'teal', ctx) +
      wire('M338 187H374', uid, 'teal') +
      box(376, 152, 154, 70, `细粒度稀疏 ${dc ? 'MLA' : 'GQA'}`, `仅算 O(Tq · ${ctx.num(effK)})\n主 Q × 精选 KV`, 'dark', ctx) +
      wire('M530 187H564', uid, 'base') +
      box(566, 156, 100, 62, 'W_O 输出', xShape, 'base', ctx) +
      caption(16, 256, `在短文本 (Skv≤${ctx.num(topK)}) 自动退化为全量精确注意力；超长文本将核心注意力复杂度从 O(T²) 压至 O(T·${ctx.num(topK)})！`, ctx, { fs: 10 }),
      `${ctx.name} 动态稀疏注意力结构图`, ctx);

    return {
      id: 'attn_sparse',
      name: variant,
      enName: isLSA ? 'LongCat Sparse Attention (LSA)' : isQSA ? 'Qwen Sparse Attention (QSA)' : isMiniMax ? 'MiniMax Block Sparse Attention' : 'DeepSeek Sparse Attention (DSA · Lightning Indexer)',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: `以极低成本索引器从 ${ctx.num(Skv)} 个历史 token 中动态筛选 Top-${ctx.num(topK)} 候选（当前仅算 ${ctx.num(effK)} 槽，128K 场景降算 ${speedup128k}×）。`,
      summary: `${ctx.name} 引入「${variant}」破解长上下文二次方复杂度瓶颈。系统分为两级：第一级由低维、FP8 精度的闪电索引器（Lightning Indexer）以极低开销快速扫描全历史并选出 Top-${ctx.num(topK)} 最相关 token 索引 Ω_t${isIndexReuse ? '，并将该索引表跨层复用（IndexCache）进一步摊薄索引开销' : ''}；第二级主干 ${dc ? 'MLA' : 'GQA'} 注意力仅对入选的 ${ctx.num(effK)} 个位置做高精度聚集计算，在保持近乎无损长文检索质量的同时把长序列注意力从 O(T²) 降至 O(T·k)。`,
      formula: `I_{t,s} = Σ_j w_{t,j} · ReLU(q_{t,j}^I · k_s^I),   Ω_t = TopK_s(I_{t,s}, k=${topK}),   Attn_sparse(q_t) = SDPA(q_t, K_{Ω_t}, V_{Ω_t})`,
      svg,
      ioSummary: {
        input: `${xShape} + 全序列历史缓存 (Skv=${ctx.num(Skv)})`,
        output: `${xShape} (${dtype})`,
        params: `轻量索引器权重极小（通常 < 主干注意力的 3%），主干 ${dc ? 'MLA' : 'GQA'} 权重不变`,
        kvOrState: `全序列 KV 仍需驻留显存供按需 Gather，另增极小 FP8 索引键缓存 kᴵ（如 DeepSeek V3.2 单 token KV 从 68.6 → 83.9 KiB）`,
        flops: `当前稀疏加速比 ${speedup}×（Skv=${ctx.num(Skv)}→k=${ctx.num(effK)}）；128K 上下文下主干注意力计算量锐减 ${speedup128k}×`,
      },
      dataflow: [
        { step: '01', op: '轻量索引器投影 qᴵ, kᴵ', inShape: xShape, weightShape: 'W_QI, W_KI (低维)', outShape: `[${B}, H_I, ${Tq}, d_I]`, note: '采用极少头数与小维度（FP8 量化），计算成本远低于主干全头注意力。' },
        { step: '02', op: '全历史 ReLU 闪电打分 I_{t,s}', inShape: `[${B}, H_I, ${Tq}, d_I] × [${B}, ${Skv}, d_I]`, weightShape: 'w_{t,j}', outShape: `[${B}, ${Tq}, ${Skv}]`, note: 'ReLU 替代 Softmax 省去昂贵指数运算与跨块同步，便于硬件流式加速。' },
        { step: '03', op: `动态 Top-${ctx.num(topK)} 索引筛选`, inShape: `[${B}, ${Tq}, ${Skv}]`, weightShape: '—', outShape: idxShape, note: isIndexReuse ? '产出稀疏索引集合 Ω_t 并写入 IndexCache 供相邻层直接复用，跳过重复筛选。' : `为每个查询位置挑出相关性最高的 ${ctx.num(effK)} 个历史位置（并常保局部窗口 ${W ? `W=${W}` : '近期词元'}）。` },
        { step: '04', op: '稀疏 Gather 提取候选 KV', inShape: `Full KV (Skv=${ctx.num(Skv)})`, weightShape: `Ω_t ${idxShape}`, outShape: sparseKvShape, note: '仅把选中的少量历史 KV 块读入片上 SRAM，大幅削减 Decode 阶段的 HBM 读取带宽！' },
        { step: '05', op: `高精度稀疏 ${dc ? 'MLA' : 'GQA'} 注意力`, inShape: `Q × SparseKV (k=${ctx.num(effK)})`, weightShape: '—', outShape: ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(getDh(ctx) || 128, 'dh')), note: '在精选子集上运行精确缩放点积与 Softmax，核心算力锁定为 O(T·k) 线性增长。' },
        { step: '06', op: '输出投影回主干', inShape: ctx.shape(B, Tq, ctx.dVal(Hq ? Hq * (getDh(ctx) || 128) : D, 'D')), weightShape: 'W_O', outShape: xShape, note: '通过热身蒸馏对齐全量注意力分布后，端到端长文质量几乎无损。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'LightningIndexerSparseAttention (nn.Module) — 已注入 Top-K 预算',
      code: [
        'import math, torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class LightningIndexerSparseAttention(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 7168, 'D')}`,
        `        n_heads: int = ${pyNum(Hq, 64, 'Hq')}`,
        `        head_dim: int = ${pyNum(getDh(ctx), 128, 'dh')}`,
        `        index_dim: int = 64,`,
        `        index_heads: int = 4,`,
        `        top_k: int = ${topK},`,
        '    ):',
        '        super().__init__()',
        '        self.h, self.dh, self.top_k = n_heads, head_dim, top_k',
        '        self.ih, self.id = index_heads, index_dim',
        '        # 轻量闪电索引器',
        '        self.w_qi = nn.Linear(d_model, index_heads * index_dim, bias=False)',
        '        self.w_ki = nn.Linear(d_model, index_dim, bias=False)',
        '        self.w_iw = nn.Linear(d_model, index_heads, bias=False)',
        '        # 主干投影示意',
        '        self.w_q = nn.Linear(d_model, n_heads * head_dim, bias=False)',
        '        self.w_o = nn.Linear(n_heads * head_dim, d_model, bias=False)',
        '',
        '    def select_topk_indices(self, x: torch.Tensor, k_idx_cache: torch.Tensor) -> torch.Tensor:',
        `        B, Tq, _ = x.shape                                   # ${xShape}`,
        '        qi = self.w_qi(x).view(B, Tq, self.ih, self.id)      # 低维索引查询',
        '        iw = self.w_iw(x)                                    # [B, Tq, H_I] 头权重',
        '        # I_{t,s} = sum_j w_{t,j} * ReLU(q^I_{t,j} · k^I_s)',
        '        raw = F.relu(torch.einsum("btjd,bsd->btjs", qi, k_idx_cache))',
        `        scores = torch.einsum("btj,btjs->bts", iw, raw)      # [${B}, ${Tq}, ${Skv}]`,
        '        k_eff = min(self.top_k, k_idx_cache.shape[1])',
        `        return torch.topk(scores, k=k_eff, dim=-1).indices   # ${idxShape}`,
        '',
        '    def forward(self, x: torch.Tensor, full_k: torch.Tensor, full_v: torch.Tensor, k_idx_cache: torch.Tensor):',
        '        B, Tq, _ = x.shape',
        '        omega = self.select_topk_indices(x, k_idx_cache)     # 精选稀疏索引 Ω_t',
        '        # 按 Ω_t 从完整缓存中 Gather 仅 k_eff 个槽位执行精确注意力',
        '        q = self.w_q(x).view(B, Tq, self.h, self.dh).transpose(1, 2)',
        '        idx_exp = omega[:, None, :, :, None].expand(B, self.h, Tq, omega.shape[-1], self.dh)',
        '        k_sel = torch.gather(full_k[:, :, None, :, :].expand(-1, -1, Tq, -1, -1), 3, idx_exp)',
        '        v_sel = torch.gather(full_v[:, :, None, :, :].expand(-1, -1, Tq, -1, -1), 3, idx_exp)',
        '        attn = F.softmax(torch.einsum("bhqd,bhqkd->bhqk", q, k_sel) / math.sqrt(self.dh), dim=-1)',
        '        out = torch.einsum("bhqk,bhqkd->bhqd", attn, v_sel).transpose(1, 2).reshape(B, Tq, -1)',
        `        return self.w_o(out)                                 # ${xShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: '动态稀疏注意力主打削减长文本 Prefill 算力与 Decode 时的 KV 读取带宽（只搬运 Top-K 槽位而非全历史），但物理显存仍需保存完整历史 KV（外加轻量 FP8 索引键）以便任意步动态检索。' },
        { label: '架构设计权衡', text: '与静态滑动窗口（SWA）硬丢弃远端 token 不同，DSA/LSA/QSA 能精准检索十万词之外的针（Needle-in-a-Haystack）；配合小步数索引器热身训练（如 DeepSeek V3.2 仅 2.1B 预热 token）即可平滑改造既有 MLA 基座。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，索引预算 Top-${ctx.num(topK)}，上下文 ${m.context || '未公开'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'sparse-attention',
    };
  }

  /* ==========================================================================
     15. attn_csa_encoder — 编码器-解码器全局 KV 桥 & 压缩上下文注意力 (CSA2/SWA, CSA/HCA, CCA)
     ========================================================================== */
  function attn_csa_encoder(ctx) {
    const uid = makeUid('attn_csa_encoder', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const D = posInt(ctx.D) || posInt(p.width);
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const W = posInt(ctx.W) || posInt(p.window) || 128;
    const topK = posInt(ctx.topIdx) || posInt(p.indexTop) || 512;
    const dtype = getDtype(ctx);
    const mixer = p.mixer || '';

    const isEncDec = p.stack === 'encoder' || /CSA2/i.test(mixer);
    const isCCA = /CCA/i.test(mixer);
    const isHCA = /HCA/i.test(mixer);

    const variant = isEncDec ? `因果编码-解码双源 KV 桥（CSA2 ＋ 滑窗 SWA W=${W}）`
      : isCCA ? 'CCA 压缩上下文注意力 ＋ 4:1 GQA'
      : isHCA ? `CSA / HCA 分层压缩上下文注意力（W=${W}）`
      : '压缩上下文与局部窗口双路注意力';

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const swaLen = Math.min(Skv, W);

    const svg = svgDoc(uid, 280,
      caption(16, 20, `${ctx.name} · ${variant}`, ctx, { bold: true, color: '#24252a' }) +
      (isEncDec
        ? // DeepSeek V4.1 Flash: Causal Encoder Terminal State -> Decoder Dual-Source KV Bridge
          box(14, 40, 152, 62, '本解码层隐状态 h_dec', `${xShape}\n(后 20 层因果解码器)`, 'io', ctx) +
          box(14, 156, 152, 68, '因果编码器末态 H_enc', `前 20 层编码终态\n[${B}, ${Skv}, ${ctx.dVal(D, 'D')}]`, 'teal', ctx) +
          wire('M166 71H206', uid, 'base') +
          wire('M166 190H206', uid, 'teal') +
          box(208, 40, 154, 62, `本层 Q ＋ 滑窗 KV`, `每层独立计算 (W=${W})\n缓存封顶 ≤ ${swaLen}`, 'base', ctx) +
          box(208, 146, 154, 88, '压缩全局 KV (CSA2)', `Top-${topK} 稀疏全局池\n3 模式：Full / Reindex / Reuse`, 'gold', ctx) +
          pill(285, 122, '两套 KV 缓存严格分离，不可混用', ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
          wire('M362 71H402V114H424', uid, 'base') +
          wire('M362 190H402V156H424', uid, 'gold') +
          box(426, 86, 134, 96, 'CSA2 + SWA 融合', '局部近距精准关注\n＋ 远距压缩全局召回', 'dark', ctx) +
          wire('M560 134H584', uid, 'red') +
          box(586, 102, 82, 64, 'W_O 输出', xShape, 'red', ctx) +
          caption(16, 260, 'Full：重新生成压缩全局 KV；Reindex：复用全局 KV 但重选 Top-512 索引；Reuse：同时复用全局 KV 与索引，解码极致省带宽！', ctx, { fs: 9.8 })
        : // CSA/HCA/CCA Compressed Context Attention
          box(14, 104, 100, 56, '本层隐状态 x̂', xShape, 'io', ctx) +
          wire('M114 132H144V68H176', uid, 'base') +
          wire('M144 132V194H176', uid, 'teal') +
          box(178, 38, 166, 58, `细粒度局部滑窗 KV`, `精确捕捉近邻 (W=${W})`, 'base', ctx) +
          box(178, 164, 166, 62, isCCA ? 'CCA 跨步压缩 KV' : 'CSA / HCA 分层压缩 KV', '多尺度池化/卷积降维全局历史', 'teal', ctx) +
          wire('M344 67H394V112H416', uid, 'base') +
          wire('M344 195H394V156H416', uid, 'teal') +
          box(418, 92, 136, 84, '双源合并因果注意力', '局部精读 ＋ 全局压缩概览', 'dark', ctx) +
          wire('M554 134H582', uid, 'red') +
          box(584, 102, 84, 64, 'W_O 输出', xShape, 'red', ctx) +
          caption(16, 256, '用“高分辨率近窗 + 低分辨率远距压缩记忆”替代全序列高密度 KV，兼顾长文大局观与显存线性压缩。', ctx, { fs: 10 })),
      `${ctx.name} 编码解码全局 KV 桥与压缩上下文注意力图`, ctx);

    return {
      id: 'attn_csa_encoder',
      name: variant,
      enName: isEncDec ? 'Causal Encoder-Decoder Dual-KV Bridge (CSA2 / SWA)' : isCCA ? 'Compressed Context Attention (CCA)' : 'Compressed / Hierarchical Context Attention (CSA / HCA)',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: isEncDec
        ? `前 20 层因果编码器向后 20 层解码器输送压缩全局 KV，配合局部滑窗 W=${W} 与 Full/Reindex/Reuse 三级跨层复用。`
        : `将长历史压缩为紧凑全局 KV 摘要，与精细局部窗口 (W=${W}) 协同注意，大幅压缩超长上下文 KV 显存。`,
      summary: isEncDec
        ? `${ctx.name} 采用极具创新性的 20+20 因果编码器-解码器主干（CSA2/SWA）。每层解码注意力严格维护**两套独立 KV 来源**：一路是从本层状态生成的 Query 与短距滑动窗口 KV（W=${W}）；另一路则是取自因果编码器第 20 层末端隐藏状态的压缩全局 KV。在不同解码层间可灵活切换 Full（重算全局 KV 与索引）、Reindex（复用全局 KV、重算 Top-${topK} 索引）与 Reuse（同时复用全局 KV 与索引）三种模式，实现极致的跨层 KV 共享。`
        : `${ctx.name} 使用「${variant}」：不把几十万 token 的高维 K/V 逐个无损堆入每层显存，而是保留极窄局部滑窗的精确细粒度 KV，同时对远距上下文进行分层/跨步压缩摘要，以显著更小的全局 KV 体积保留长程语义连贯性。`,
      formula: isEncDec
        ? `KV_{dec}^{(l)} = [ KV_{swa}^{(l)}(h_{dec}^{(l)}, W=${W})  ∥  KV_{global}^{mode}(H_{enc}^{(20)}, Ω_{Top-${topK}}) ],   mode ∈ {Full, Reindex, Reuse}`
        : `Attn(Q) = Softmax(Q · [K_{local}(W) ∥ Compress(K_{global})]ᵀ / √d_h) · [V_{local} ∥ Compress(V_{global})]`,
      svg,
      ioSummary: {
        input: isEncDec ? `解码层状态 ${xShape} ＋ 编码末态 H_enc [${B}, ${Skv}, ${ctx.dVal(D, 'D')}]` : `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: isEncDec ? `Reuse/Reindex 层省去全局 KV 投影权重，仅保留局部 Q/SWA 投影` : `增加轻量全局压缩/池化投影（< 5% 主干参数）`,
        kvOrState: isEncDec
          ? `局部 SWA 缓存封顶 ≤ ${W} 步；全局压缩 KV 跨多解码层共享（KB 实测全模型单 token KV 仅 ${m.kv || '极低'}！）`
          : `全局 KV 经压缩率 r 缩减，叠加局部 W=${W} 环缓（参考 KB 单 token KV：${m.kv || '未公开'}）`,
        flops: `主干单层关注长度受限于 W(${W}) + 稀疏/压缩全局槽位(${topK})，长序列近线性 O(T·(W+k))`,
      },
      dataflow: isEncDec ? [
        { step: '01', op: '运行 20 层因果编码器', inShape: xShape, weightShape: 'Encoder (2×SWA + 18×CSA2)', outShape: `H_enc [${B}, ${Skv}, ${ctx.dVal(D, 'D')}]`, note: '严格保持因果掩码以便自回归推理兼容，产出富含全局上下文的编码器末端表征。' },
        { step: '02', op: '构造本解码层 Q 与局部 SWA KV', inShape: xShape, weightShape: 'W_Q, W_KV_local', outShape: `Q + KV_swa (≤${W})`, note: `每个解码层独立计算近期 ${W} 词元的高精度局部注意。` },
        { step: '03', op: '分支选择：Full / Reindex / Reuse', inShape: `H_enc`, weightShape: 'W_KV_global (仅 Full)', outShape: 'Global KV + Ω_t', note: 'Full 层从 H_enc 新建压缩全局 KV；Reindex 层复用该 KV 但重选 Top-512 索引；Reuse 层双复用。' },
        { step: '04', op: '双源 KV 拼接与掩码对齐', inShape: `KV_swa(${swaLen}) ∥ KV_global(${Math.min(Skv, topK)})`, weightShape: '—', outShape: `Dual KV Pool`, note: '确保两套物理独立的 KV 缓存按各自位置偏移精确对齐，不发生跨源污染。' },
        { step: '05', op: 'CSA2 + SWA 联合因果注意力', inShape: `Q × Dual KV`, weightShape: '—', outShape: ctx.shape(B, ctx.dVal(Hq, 'Hq'), Tq, ctx.dVal(getDh(ctx) || 128, 'dh')), note: '在统一 Softmax 归一化下同时权衡局部细节与远距全局锚点。' },
        { step: '06', op: '输出投影进入解码器 MoE', inShape: xShape, weightShape: 'W_O', outShape: xShape, note: '叠加 mHC 多流残差后传递至下一解码层。' },
      ] : [
        { step: '01', op: '生成当前查询 Q 与局部滑窗 KV', inShape: xShape, weightShape: 'W_Q, W_KV', outShape: `KV_local (≤${W})`, note: `近邻 ${W} 个词元保持原始token级高分辨率。` },
        { step: '02', op: '远距历史多尺度压缩', inShape: `History KV [${B}, ${Skv}]`, weightShape: 'Compress / Pool', outShape: `Compressed Global KV`, note: '将窗口外的历史键/值按块压缩或跨步卷积，压缩全局 KV 长度与维度。' },
        { step: '03', op: '位置编码与双池拼接', inShape: 'KV_local ∥ KV_comp', weightShape: 'RoPE', outShape: 'Unified Context KV', note: '把细粒度局部窗口与粗粒度压缩全局键/值拼入同一注意力视野。' },
        { step: '04', op: '联合缩放点积与因果掩码', inShape: 'Q × Unified Kᵀ', weightShape: '—', outShape: 'Attn Weights', note: '统一 Softmax 自动学习在局部语法与远程事实间分配概率质量。' },
        { step: '05', op: '加权求和与 W_O 输出', inShape: 'P · V', weightShape: 'W_O', outShape: xShape, note: '还原至主干维度并交还残差流。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: (isEncDec ? 'CSA2DualSourceDecoderAttn' : 'CompressedContextAttention') + ' (nn.Module) — 已注入窗口与模式',
      code: [
        'import math, torch, torch.nn as nn, torch.nn.functional as F',
        '',
        `class ${isEncDec ? 'CSA2DualSourceDecoderAttn' : 'CompressedContextAttention'}(nn.Module):`,
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 5120, 'D')}`,
        `        n_heads: int = ${pyNum(Hq, 64, 'Hq')}`,
        `        head_dim: int = ${pyNum(getDh(ctx), 128, 'dh')}`,
        `        window_size: int = ${W},`,
        `        top_k: int = ${topK},`,
        '    ):',
        '        super().__init__()',
        '        self.h, self.dh, self.window, self.top_k = n_heads, head_dim, window_size, top_k',
        '        self.w_q = nn.Linear(d_model, n_heads * head_dim, bias=False)',
        '        self.w_kv_local = nn.Linear(d_model, 2 * head_dim, bias=False)   # 本层局部滑窗 KV',
        '        self.w_kv_global = nn.Linear(d_model, 2 * head_dim, bias=False)  # 仅 Full 模式启用',
        '        self.w_o = nn.Linear(n_heads * head_dim, d_model, bias=False)',
        '',
        '    def forward(',
        '        self,',
        '        h_dec: torch.Tensor,',
        '        h_enc_final: torch.Tensor,',
        '        mode: str = "reuse",  # "full" | "reindex" | "reuse"',
        '        shared_global_kv: tuple | None = None,',
        '        shared_indices: torch.Tensor | None = None,',
        '    ):',
        `        B, Tq, _ = h_dec.shape                                 # ${xShape}`,
        '        q = self.w_q(h_dec).view(B, Tq, self.h, self.dh).transpose(1, 2)',
        '        # 1) 本解码层独立计算滑窗 KV（绝不与全局缓存混存）',
        '        k_loc, v_loc = self.w_kv_local(h_dec).chunk(2, dim=-1)',
        '        k_loc = k_loc[:, -self.window:, None, :].transpose(1, 2).expand(B, self.h, -1, self.dh)',
        '        v_loc = v_loc[:, -self.window:, None, :].transpose(1, 2).expand(B, self.h, -1, self.dh)',
        '        # 2) 按 Full / Reindex / Reuse 策略获取编码器全局 KV',
        '        if mode == "full" or shared_global_kv is None:',
        '            k_g, v_g = self.w_kv_global(h_enc_final).chunk(2, dim=-1)',
        '            shared_global_kv = (k_g, v_g)',
        '        k_g, v_g = shared_global_kv',
        '        if mode in ("full", "reindex") or shared_indices is None:',
        '            k_eff = min(self.top_k, k_g.shape[1])',
        '            shared_indices = torch.arange(k_eff, device=h_dec.device)[None, :].expand(B, -1)',
        '        # 3) 双源 KV 拼接后执行统一缩放点积注意力',
        '        k_all = torch.cat([k_loc, k_g[:, None, :shared_indices.shape[1], :].expand(B, self.h, -1, -1)], dim=2)',
        '        v_all = torch.cat([v_loc, v_g[:, None, :shared_indices.shape[1], :].expand(B, self.h, -1, -1)], dim=2)',
        '        out = F.scaled_dot_product_attention(q, k_all, v_all)',
        '        out = out.transpose(1, 2).contiguous().view(B, Tq, self.h * self.dh)',
        `        return self.w_o(out), shared_global_kv, shared_indices # ${xShape}`,
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: isEncDec ? `由于后 20 层解码器通过 Reindex/Reuse 直接共享因果编码器末态生成的压缩全局 KV，全模型单 token KV 被压至极低水平（KB 记录：${m.kv || '极低'}），彻底打通百万级低成本推理。` : '压缩上下文把远距 KV 按比例坍缩，在显存预算极紧时保留全文档语义而非硬截断。' },
        { label: '架构设计权衡', text: isEncDec ? '编码-解码拆分把“重阅读理解”和“轻增量生成”解耦：编码器只需跑一遍，解码器 20 层持续享用全局压缩上下文与轻量局部窗口，但调度引擎须单独维护两套异构缓存页表。' : '压缩率越高越省 KV，但过强压缩会损失精确字符级回溯（如 UUID/长代码变量名），因此必配无损局部 SWA 窗口兜底。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，层配比 ${parseMixSummary(ctx)}，窗口 W=${W}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'swa',
    };
  }

  /* ==========================================================================
     16. ssm_mamba2 — Mamba-2 结构化状态空间对偶模块 (SSD / ShortConv / O(1) State)
     ========================================================================== */
  function ssm_mamba2(ctx) {
    const uid = makeUid('ssm_mamba2', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const D = posInt(ctx.D) || posInt(p.width);
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const isDecode = ctx.mode === 'decode';

    // Mamba-2 standard architectural ratios (Nemotron-3 Nano/Super/Ultra: expand=2, head_dim=64, d_state=128, d_conv=4)
    const dInner = D ? D * 2 : null;
    const pDim = 64;
    const nHeads = dInner ? Math.round(dInner / pDim) : null;
    const dState = 128;
    const dConv = 4;
    const nGroups = 8;

    const mixArr = Array.isArray(p.mix) ? p.mix : [];
    const mambaBlocks = (mixArr.find(([, l]) => /mamba/i.test(l)) || [])[0] || null;
    const gqaBlocks = (mixArr.find(([, l]) => /gqa/i.test(l)) || [])[0] || null;

    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const innerShape = ctx.shape(B, Tq, dInner ? dInner : '2D');
    const ssmStateShape = ctx.shape(B, nHeads || 'H_ssm', pDim, dState);
    const convStateShape = ctx.shape(B, dInner ? dInner + 2 * nGroups * dState : 'd_conv_ch', dConv - 1);

    const stateBytesLayer = nHeads ? (B * (nHeads * pDim * dState + (dInner + 2 * nGroups * dState) * (dConv - 1)) * bytes) : null;
    const mambaParams = D && dInner && nHeads
      ? D * (2 * dInner + 2 * nGroups * dState + nHeads) + (dInner + 2 * nGroups * dState) * dConv + dInner * D : null;
    const ssmFlops = D && dInner && nHeads
      ? 2 * B * Tq * (D * (2 * dInner + 2 * nGroups * dState) + dInner * D) + 4 * B * Tq * dInner * dState : null;

    const svg = svgDoc(uid, 280,
      caption(16, 20, `${ctx.name} · Mamba-2 状态空间对偶 (SSD)  |  恒定 O(1) 递推状态 · 与 T=${ctx.num(Skv)} 无关！`, ctx, { bold: true, color: '#24252a' }) +
      box(12, 106, 78, 56, '输入 u_t', xShape, 'io', ctx) +
      wire('M90 134H116', uid, 'base') +
      box(118, 92, 92, 84, '输入扩展投影', '拆出 z, x, B, C\n及步长 Δ', 'dark', ctx) +
      // Top Gate z bypass
      wire('M164 92V44H482V120', uid, 'gold', true) +
      box(260, 24, 152, 40, '门控支路 z → SiLU(z)', innerShape, 'gold', ctx) +
      // Middle Main Path: ShortConv -> SSD Core
      wire('M210 134H238', uid, 'base') +
      box(240, 102, 98, 64, '因果短卷积', `Depthwise k=${dConv}\nSiLU 激活`, 'teal', ctx) +
      wire('M338 134H364', uid, 'teal') +
      box(366, 94, 106, 80, isDecode ? 'SSD 单步递推' : 'SSD 分块矩阵乘', 'hₜ=e^{ΔA}hₜ₋₁+ΔBx\nyₜ=Cₜᵀhₜ+Dxₜ', 'dark', ctx) +
      // State Feedback Loop underneath SSD
      wire('M419 174V222H366V174', uid, 'red', true) +
      pill(392, 232, `恒定状态 h_t ${ssmStateShape} · O(1) 零 KV 膨胀`, ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
      // Selective Delta feed into SSD
      wire('M164 176V200H310V168H364', uid, 'gold') +
      pill(232, 200, '选择性步长 Δ = softplus(·)', ctx, { fs: 9.5, color: '#9a7026' }) +
      // Gated multiply + RMSNorm + OutProj
      wire('M472 134H470', uid, 'base', false, true) +
      opNode(482, 134, '×', 'gold', ctx) +
      wire('M495 134H516', uid, 'gold') +
      box(518, 104, 68, 60, '分组', 'RMSNorm', 'teal', ctx) +
      wire('M586 134H604', uid, 'teal') +
      box(606, 104, 64, 60, 'W_out', xShape, 'red', ctx) +
      caption(16, 266, `全模型编排：${mambaBlocks ? `${mambaBlocks} 块 Mamba-2` : 'Mamba-2 主力'} 交错少量 ${gqaBlocks ? `${gqaBlocks} 块 NoPE GQA` : 'GQA'}（参考单 token KV 仅 ${m.kv || '极低'}）。`, ctx, { fs: 10 }),
      `${ctx.name} Mamba-2 状态空间对偶内部结构图`, ctx);

    return {
      id: 'ssm_mamba2',
      name: `Mamba-2 结构化状态空间块（SSD · ${isDecode ? 'O(1) 递推' : '分块矩阵对偶'}）`,
      enName: 'Mamba-2 Structured State Space Duality (SSD)',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: `以固定尺寸状态矩阵 ${ssmStateShape} 压缩无限长历史，解码显存恒定 O(1)，彻底消除 Mamba 层 KV 缓存膨胀。`,
      summary: `${ctx.name} 采用 NVIDIA Nemotron 风格的大规模混合交错架构（${parseMixSummary(ctx)}），以 Mamba-2 独立块承担绝大部分长程序列混合，仅穿插极少量 ${gqaBlocks ? `${gqaBlocks} 个` : '少数'} NoPE GQA 块做精确键值检索。Mamba-2 依托**状态空间对偶性（SSD）**：训练与 Prefill 期将线性递推改写为硬件友好的分块半可分矩阵乘（打满 Tensor Core）；进入 Decode 期则无缝切换为 O(1) 常数内存与常数算力的递归步进，即使上下文拉至 1,000,000 token 也零额外 KV 开销！`,
      formula: `h_t = exp(Δ_t A) h_{t-1} + Δ_t B_t ⊗ x_t,   y_t = C_tᵀ h_t + D ⊙ x_t,   O_blk = (L_mask ⊙ (C Bᵀ)) X  (SSD 对偶)`,
      svg,
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: `单块约 ${fmtEstimate(mambaParams, ctx.fmtParams, '≈ 6·D²')}（含扩展输入/输出投影、k=${dConv} 卷积与 SSM 系数）`,
        kvOrState: `恒定 O(1) 递推状态（与 T=${ctx.num(Skv)} 无关！）：单层约 ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, 'B·H·P·N·bytes')}（SSM 状态 + Conv 环缓）`,
        flops: `当前单块约 ${fmtEstimate(ssmFlops, ctx.fmtFlops, 'O(B·Tq·D·N)')}（严格随序列长度 T 线性增长，无 O(T²) 项！）`,
      },
      dataflow: [
        { step: '01', op: '融合输入投影 In-Proj', inShape: xShape, weightShape: `[${ctx.dVal(D, 'D')}, 2d_in+2GN+H]`, outShape: 'z, x, B, C, dt', note: '一次大 GEMM 并行产出输出门控 z、主输入 x、输入依赖矩阵 B/C 与离散步长 dt。' },
        { step: '02', op: `因果深度可分离短卷积 (k=${dConv})`, inShape: `[${B}, ${Tq}, d_conv_ch]`, weightShape: `[d_conv_ch, 1, ${dConv}]`, outShape: `[${B}, ${Tq}, d_conv_ch]`, note: `捕获相邻 ${dConv} 个词元的局部 N-gram 特征，推理时只维护长度为 ${dConv - 1} 的卷积滑窗状态。` },
        { step: '03', op: '选择性离散化 (Δ, A)', inShape: `[${B}, ${Tq}, ${nHeads || 'H'}]`, weightShape: `A [${nHeads || 'H'}]`, outShape: 'a_t = exp(Δ_t A)', note: 'Mamba-2 将 A 简化为每头标量衰减率，数据驱动决定当前 token 该“记住”还是“遗忘”旧状态。' },
        { step: '04', op: isDecode ? 'O(1) 递归状态更新 h_t' : 'SSD 分块矩阵对偶计算', inShape: `${innerShape} + ${ssmStateShape}`, weightShape: 'D (skip)', outShape: `${innerShape} + 新 h_t`, note: isDecode ? '单步执行外积写入 Δ·B⊗x 并按 C 读出，访存量与历史长度 T 完全解耦！' : '按块长 Q=64/256 分解为块内矩阵乘与块间状态传递，充分发挥 GPU Tensor Core。' },
        { step: '05', op: '跳跃连接 D·x ＋ SiLU 门控', inShape: innerShape, weightShape: `D [${nHeads || 'H'}]`, outShape: innerShape, note: '叠加直通项并与门控支路 SiLU(z) 逐元素相乘，调节信息通量。' },
        { step: '06', op: '分组 RMSNorm 与 Out-Proj', inShape: innerShape, weightShape: `[${dInner || '2D'}, ${ctx.dVal(D, 'D')}]`, outShape: xShape, note: '先在扩展维做分组 RMSNorm 稳定动态范围，再投影回主干 D 维。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: 'Mamba2SSDBlock (nn.Module) — 含 ShortConv 与 O(1) 选择性递推',
      code: [
        'import torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class Mamba2SSDBlock(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 2688, 'D')}`,
        `        expand: int = 2,`,
        `        head_dim: int = ${pDim},`,
        `        d_state: int = ${dState},`,
        `        d_conv: int = ${dConv},`,
        `        n_groups: int = ${nGroups},`,
        '    ):',
        '        super().__init__()',
        '        self.d_inner = d_model * expand',
        '        self.p, self.n, self.g = head_dim, d_state, n_groups',
        '        self.h = self.d_inner // head_dim',
        '        conv_dim = self.d_inner + 2 * n_groups * d_state',
        '        self.in_proj = nn.Linear(d_model, self.d_inner + conv_dim + self.h, bias=False)',
        '        self.conv1d = nn.Conv1d(conv_dim, conv_dim, kernel_size=d_conv, groups=conv_dim, padding=d_conv - 1)',
        '        self.A_log = nn.Parameter(torch.zeros(self.h))          # 标量对角衰减率',
        '        self.D_skip = nn.Parameter(torch.ones(self.h))',
        '        self.norm = nn.RMSNorm(self.d_inner)',
        '        self.out_proj = nn.Linear(self.d_inner, d_model, bias=False)',
        '',
        '    def step_decode(self, u_t: torch.Tensor, ssm_state: torch.Tensor, conv_state: torch.Tensor):',
        `        # u_t: [${B}, 1, ${ctx.dVal(D, 'D')}], ssm_state: ${ssmStateShape} (恒定 O(1)!)`,
        '        proj = self.in_proj(u_t.squeeze(1))',
        '        z, xbc, dt = torch.split(proj, [self.d_inner, self.d_inner + 2 * self.g * self.n, self.h], dim=-1)',
        '        # 1) 滚动更新 k=4 因果短卷积环缓',
        '        conv_state = torch.roll(conv_state, shifts=-1, dims=-1)',
        '        conv_state[:, :, -1] = xbc',
        '        xbc = F.silu((conv_state * self.conv1d.weight.squeeze(1)).sum(dim=-1) + self.conv1d.bias)',
        '        x, B_t, C_t = torch.split(xbc, [self.d_inner, self.g * self.n, self.g * self.n], dim=-1)',
        '        # 2) 选择性离散化与 O(1) 状态递推：h_t = a_t * h_{t-1} + dt * B_t ⊗ x_t',
        '        dt = F.softplus(dt)                                     # [B, H]',
        '        a_t = torch.exp(-dt * torch.exp(self.A_log))            # [B, H]',
        '        x_h = x.view(-1, self.h, self.p)',
        '        B_h = B_t.view(-1, self.g, self.n).repeat_interleave(self.h // self.g, dim=1)',
        '        C_h = C_t.view(-1, self.g, self.n).repeat_interleave(self.h // self.g, dim=1)',
        '        ssm_state = ssm_state * a_t[:, :, None, None] + torch.einsum("bh,bhp,bhn->bhpn", dt, x_h, B_h)',
        '        y_h = torch.einsum("bhpn,bhn->bhp", ssm_state, C_h) + self.D_skip[None, :, None] * x_h',
        `        out = self.out_proj(self.norm(y_h.reshape(-1, self.d_inner) * F.silu(z)))  # [${B}, ${ctx.dVal(D, 'D')}]`,
        '        return out.unsqueeze(1), ssm_state, conv_state',
      ].join('\n'),
      insights: [
        { label: '显存 / KV 影响', text: `Mamba-2 块在百万上下文下仍只占恒定 O(1) 状态内存（单块仅约 ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, '数 MB')}），让混合模型（如 Nemotron 3 Nano/Super）的单 token KV 压至 6–8 KiB，长序列吞吐飙升 3–5×！` },
        { label: '架构设计权衡', text: '纯 SSM 在长文精准逐字拷贝（In-Context Recall）上仍弱于自注意力；因此在 23–40 个 Mamba-2 块之间精准嵌合 6–8 个 NoPE GQA 块，是兼得 O(1) 显存效率与大海捞针召回率的最优解。' },
        { label: '本模型实测特征', text: `${ctx.name}：交错堆叠（${parseMixSummary(ctx)}），支持 ${m.context || '超长'} 上下文，单 token KV 仅 ${m.kv || '极低'}（评级：${m.kvRating || '极低'}）。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'hybrid-linear',
    };
  }

  /* ==========================================================================
     17. linear_deltanet_mlstm — 线性递归与矩阵记忆 (Gated DeltaNet / KDA / mLSTM / Lightning / ShortConv)
     ========================================================================== */
  function linear_deltanet_mlstm(ctx) {
    const uid = makeUid('linear_deltanet_mlstm', ctx);
    const p = ctx.p || {}, m = ctx.m || {};
    const B = ctx.B || 1, T = ctx.T || 4096, Tq = ctx.Tq || T, Skv = ctx.Skv || T;
    const D = posInt(ctx.D) || posInt(p.width);
    const Hq = posInt(ctx.Hq) || posInt(p.q);
    const dh = getDh(ctx) || 128;
    const dtype = getDtype(ctx), bytes = getBytes(ctx);
    const isDecode = ctx.mode === 'decode';
    const mixer = p.mixer || '';
    const txt = txtOf(ctx);

    const isMLSTM = p.stack === 'recurrent' || /mLSTM/i.test(mixer);
    const isKDA = /KDA|Kimi Delta/i.test(mixer + ' ' + txt);
    const isLightning = /Lightning/i.test(mixer);
    const isShortConvOnly = /短卷积/.test(mixer) && !/DeltaNet|KDA|mLSTM|Lightning/i.test(mixer);
    const isDeltaNet = !isMLSTM && !isKDA && !isLightning && !isShortConvOnly;

    const Hlin = Hq || (D ? Math.max(8, Math.round(D / 128)) : null);
    const convK = /kernel-7|大小为\s*7/i.test(txt) ? 7 : 3;
    const xShape = ctx.shape(B, Tq, ctx.dVal(D, 'D'));
    const stateShape = isShortConvOnly
      ? ctx.shape(B, ctx.dVal(D, 'D'), convK - 1)
      : ctx.shape(B, Hlin || 'H', dh, dh);
    const stateBytesLayer = isShortConvOnly
      ? (D ? B * D * (convK - 1) * bytes : null)
      : (Hlin ? B * Hlin * dh * dh * bytes : null);

    const variant = isMLSTM ? 'mLSTM 指数门控矩阵记忆（xLSTM）'
      : isKDA ? 'KDA 通道级门控 Delta 注意力（Kimi Delta Attention）'
      : isLightning ? 'Lightning Attention 分块线性衰减注意力'
      : isShortConvOnly ? '门控深度因果短卷积混合层（ShortConv）'
      : 'Gated DeltaNet 误差修正线性递归层';

    let svgInner = '';
    if (isMLSTM) {
      svgInner =
        caption(16, 20, `${ctx.name} · mLSTM 矩阵记忆单元：指数遗忘/输入门 ＋ 协方差矩阵记忆 C_t（全栈零 KV 缓存）`, ctx, { bold: true, color: '#24252a' }) +
        box(12, 102, 78, 56, '输入 x_t', xShape, 'io', ctx) +
        wire('M90 130H120', uid, 'base') +
        box(122, 42, 120, 56, 'Q/K/V 投影', 'k/√d 键与值向量', 'base', ctx) +
        box(122, 162, 120, 62, '指数门控 + 稳定器', 'fₜ=exp(f̃ₜ), iₜ=exp(ĩₜ)\nmₜ=max(log f+m,log i)', 'gold', ctx) +
        wire('M106 130V70H120', uid, 'base') +
        wire('M106 130V193H120', uid, 'gold') +
        wire('M242 70H282V104', uid, 'base') +
        wire('M242 193H282V162', uid, 'gold') +
        box(274, 96, 152, 74, '矩阵记忆读写 C_t, n_t', 'Cₜ = fₜ Cₜ₋₁ + iₜ vₜ kₜᵀ\nnₜ = fₜ nₜ₋₁ + iₜ kₜ', 'dark', ctx) +
        wire('M350 170V220H298V170', uid, 'red', true) +
        pill(350, 232, `矩阵状态 C_t ${stateShape} · O(1) 递归回传`, ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
        wire('M426 133H458', uid, 'teal') +
        box(460, 96, 108, 74, '归一化读出', 'Cₜqₜ / max(|nₜᵀqₜ|,1)\nGroupNorm ⊙ oₜ', 'teal', ctx) +
        wire('M568 133H592', uid, 'red') +
        box(594, 102, 74, 62, 'W_out', xShape, 'red', ctx) +
        caption(16, 266, 'xLSTM 彻底摒弃自注意力与 KV Cache：通过指数门控与最大对数稳定器在 O(1) 矩阵记忆中动态擦写键值关联。', ctx, { fs: 10 });
    } else if (isShortConvOnly) {
      svgInner =
        caption(16, 20, `${ctx.name} · 门控因果短卷积层（ShortConv）：以 O(T·k·D) 轻量局部混合替代多数注意力层`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 102, 86, 56, '输入 x_t', xShape, 'io', ctx) +
        wire('M100 130H136', uid, 'base') +
        box(138, 92, 114, 76, '门控输入投影', '拆为 B·x 与门 g', 'dark', ctx) +
        wire('M252 130H292', uid, 'teal') +
        wire('M195 92V44H478V116', uid, 'gold', true) +
        pill(336, 44, '输入门控支路 g', ctx, { color: '#9a7026' }) +
        box(294, 96, 146, 68, '深度因果短卷积', `Kernel k=${convK}\n环缓 state [B,D,${convK - 1}]`, 'teal', ctx) +
        wire('M440 130H464', uid, 'teal') +
        opNode(478, 130, '×', 'gold', ctx) +
        wire('M491 130H530', uid, 'gold') +
        box(532, 100, 132, 60, 'W_out 投影', xShape, 'red', ctx) +
        caption(16, 248, '极致的端侧效率方案：短卷积状态仅数个词元宽度，与少量全局 GQA 层协作即可兼顾局部流畅度与长距回忆。', ctx, { fs: 10 });
    } else if (isLightning) {
      svgInner =
        caption(16, 20, `${ctx.name} · Lightning Attention：块内并行因果注意 ＋ 块间线性递推状态（70:10 混合 MLA）`, ctx, { bold: true, color: '#24252a' }) +
        box(14, 102, 84, 56, '分块输入', xShape, 'io', ctx) +
        wire('M98 130H134V66H166', uid, 'base') +
        wire('M134 130V192H166', uid, 'teal') +
        box(168, 36, 186, 60, '块内 Intra-Chunk 并行注意', '((Q_b K_bᵀ) ⊙ M_λ) V_b\n直接打满 Tensor Core', 'dark', ctx) +
        box(168, 162, 186, 60, '块间 Inter-Chunk 线性状态', 'S_b = λ^C S_{b-1} + K_bᵀ V_b\nO_inter = Q_b S_{b-1}', 'teal', ctx) +
        wire('M261 222V244H210V222', uid, 'red', true) +
        wire('M354 66H406V116', uid, 'base') +
        wire('M354 192H406V144', uid, 'teal') +
        opNode(406, 130, '+', 'red', ctx) +
        wire('M419 130H454', uid, 'red') +
        box(456, 98, 104, 64, 'RMSNorm', '⊙ SiLU 门控', 'gold', ctx) +
        wire('M560 130H586', uid, 'gold') +
        box(588, 100, 78, 60, 'W_O 输出', xShape, 'red', ctx) +
        caption(16, 266, '左乘分块规避传统线性注意力的 cumsum 硬件瓶颈，推理时跨块仅维护 O(1) 状态矩阵 S，显存不随 T 增长。', ctx, { fs: 10 });
    } else {
      // Gated DeltaNet / KDA
      const decayLbl = isKDA ? '通道对角衰减 Diag(αₜ)' : '标量指数衰减 αₜ';
      svgInner =
        caption(16, 20, `${ctx.name} · ${isKDA ? 'KDA 通道级门控 Delta 注意力' : 'Gated DeltaNet'}：先预测回溯再写误差（Delta Rule）`, ctx, { bold: true, color: '#24252a' }) +
        box(10, 98, 76, 56, '输入 x_t', xShape, 'io', ctx) +
        wire('M86 126H110', uid, 'base') +
        box(112, 86, 102, 80, 'Q/K/V 投影', `ShortConv(k=4)\n+ Q/K L2 Norm`, 'teal', ctx) +
        wire('M214 126H244', uid, 'teal') +
        // Top Decay & LR gates
        wire('M98 126V42H260', uid, 'gold', true) +
        box(262, 22, 188, 40, isKDA ? '通道衰减 Diag(αₜ) & βₜ' : '衰减 αₜ & 步长 βₜ', '数据驱动动态擦除与写入率', 'gold', ctx) +
        wire('M356 62V86', uid, 'gold') +
        // Core Delta Rule Box
        box(246, 88, 214, 84, 'Delta 规则关联记忆更新', '1) 预测: v̂ₜ = Sₜ₋₁ᵀ kₜ\n2) 纠偏: Sₜ = αSₜ₋₁ + βkₜ(vₜ−v̂ₜ)ᵀ', 'dark', ctx) +
        // Recurrent loop below
        wire('M353 172V218H296V172', uid, 'red', true) +
        pill(353, 228, `恒定状态 S_t ${stateShape} · O(1) 记忆，无 KV 膨胀`, ctx, { fs: 9.5, color: '#8b1e28', bg: '#fdf1f2', border: '#e5b9be' }) +
        // Readout + Output Gate
        wire('M460 126H486', uid, 'base') +
        box(488, 94, 92, 68, '读出 Sₜᵀ qₜ', 'RMSNorm\n⊙ σ(输出门)', 'gold', ctx) +
        wire('M580 126H600', uid, 'gold') +
        box(602, 98, 66, 60, 'W_O', xShape, 'red', ctx) +
        caption(16, 266, isKDA
          ? 'KDA 将标量衰减细化为逐通道对角矩阵 Diag(αₜ)，在 3:1 搭配少量 MLA 后既具 O(1) 状态内存又保长程联想精度。'
          : 'Delta Rule 相比普通线性加法记忆具备精确“擦除旧键值、写入新纠偏”能力，联想记忆容量显著跃升。',
          ctx, { fs: 10 });
    }

    const formula = isMLSTM
      ? `C_t = f_t C_{t-1} + i_t v_t k_tᵀ,   n_t = f_t n_{t-1} + i_t k_t,   h_t = o_t ⊙ [C_t q_t / max(|n_tᵀ q_t|, 1)]`
      : isKDA
        ? `S_t = (I − β_t k_t k_tᵀ) Diag(α_t) S_{t-1} + β_t k_t v_tᵀ,   o_t = (S_tᵀ q_t) ⊙ g_t`
        : isLightning
          ? `S_t = λ S_{t-1} + k_t v_tᵀ,   o_t = q_tᵀ S_t  (分块并行 Intra + 递推 Inter)`
          : isShortConvOnly
            ? `y_t = W_out( g_t ⊙ DepthwiseConv1D_{k}(x_{t-k+1:t}) )`
            : `S_t = α_t S_{t-1} + β_t k_t (v_t − S_{t-1}ᵀ k_t)ᵀ,   o_t = RMSNorm(S_tᵀ q_t) ⊙ σ(W_g x_t)`;

    const linearFlops = D && Hlin
      ? (isShortConvOnly ? 6 * B * Tq * D * D : 8 * B * Tq * D * D + 6 * B * Tq * Hlin * dh * dh) : null;

    return {
      id: 'linear_deltanet_mlstm',
      name: variant,
      enName: isMLSTM ? 'mLSTM Exponential-Gated Matrix Memory' : isKDA ? 'Kimi Delta Attention (KDA · Channel-Wise Delta Rule)' : isLightning ? 'Lightning Attention (Chunkwise Linear Recurrence)' : isShortConvOnly ? 'Gated Causal ShortConv Mixer' : 'Gated DeltaNet (Error-Correcting Linear Recurrence)',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: isShortConvOnly
        ? `以极轻量因果环形卷积缓存 ${stateShape} 替代线性膨胀的 KV Cache，通过门控深度短卷积实现 O(T·k·D) 线性扩展与近零 O(1) 解码显存。`
        : `以固定大小状态矩阵 ${stateShape} 替代线性膨胀的 KV Cache，${isMLSTM ? '以指数门控矩阵记忆' : isKDA || isDeltaNet ? '以 Delta 纠偏写入规则' : '以分块线性前缀状态'}实现 O(T) 线性扩展与 O(1) 解码显存。`,
      summary: `${ctx.name} 在序列混合层采用「${variant}」（全栈配比：${parseMixSummary(ctx)}）。` +
        (isMLSTM
          ? `作为纯递归大语言模型代表，mLSTM 将经典 LSTM 的标量记忆单元升级为矩阵记忆 C_t ∈ ℝ^{d×d}，并引入指数级遗忘/输入门控与对数最大稳定器，全网络无需任何自注意力或逐 token KV 缓存。`
          : isKDA || isDeltaNet
            ? `相比早期简单累加 k_t v_tᵀ 的线性注意力（容易发生键值碰撞覆写），${isKDA ? 'KDA 与 ' : ''}Gated DeltaNet 在每次写入前先从旧记忆中检索预测值 S_{t-1}ᵀ k_t，再按 Delta 规则仅将残差 (v_t − S_{t-1}ᵀ k_t) 写入状态矩阵${isKDA ? '，并赋予每个特征通道独立衰减率 Diag(α_t)' : ''}；在训练/Prefill 期借 WY 分块表示高效利用 Tensor Core，Decode 期则退化为恒定 O(1) 状态步进。`
            : isLightning
              ? `Lightning Attention 通过块内并行注意（Intra-Chunk）+ 块间固定维度线性前缀状态传递（Inter-Chunk）彻底绕开传统线性注意力 cumsum 硬件瓶颈，以高配比（如 7:1）大幅替代表达开销高昂的 MLA 层。`
              : `门控因果短卷积（ShortConv / LIV）以核宽 k=${convK} 的逐通道局部滑动滤波承担大多数近程语言建模，状态仅占 [B, D, ${convK - 1}]，把昂贵的全局注意力留给极少数稀疏 GQA 层。`),
      formula,
      svg: svgDoc(uid, 278, svgInner, `${ctx.name} 线性递归与矩阵记忆结构图`, ctx),
      ioSummary: {
        input: `${xShape} (${dtype})`,
        output: `${xShape} (${dtype})`,
        params: isShortConvOnly
          ? `单层约 ${fmtEstimate(D ? 3 * D * D + D * convK : null, ctx.fmtParams, '≈ 3·D² + k·D')}（输入门控投影 + 深度短卷积 k=${convK} + 输出投影）`
          : `单层约 ${fmtEstimate(D ? 4 * D * D : null, ctx.fmtParams, '≈ 4·D²')}（与同宽注意力相近，额外含短卷积或门控小投影）`,
        kvOrState: isShortConvOnly
          ? `恒定 O(1) 环形卷积缓存（不随 T=${ctx.num(Skv)} 增长！）：单层仅 ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, `B·D·${convK - 1}·bytes`)}；KB 标定全模型单 token KV 仅 ${m.kv || '极低'}`
          : `恒定 O(1) 状态内存（不随 T=${ctx.num(Skv)} 增长！）：单层约 ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, 'B·H·d²·bytes')}；KB 标定全模型单 token KV 仅 ${m.kv || '极低'}`,
        flops: `当前单层约 ${fmtEstimate(linearFlops, ctx.fmtFlops, isShortConvOnly ? 'O(B·Tq·(D² + k·D))' : 'O(B·Tq·(D² + H·d²))')}（严格线性 O(T)！）`,
      },
      dataflow: isMLSTM ? [
        { step: '01', op: 'Q/K/V 与指数门投影', inShape: xShape, weightShape: 'W_qkv, W_f, W_i, W_o', outShape: `q, k, v + f̃, ĩ, o`, note: '生成键值向量以及指数遗忘门 f̃、输入门 ĩ 与输出门 o。' },
        { step: '02', op: '最大对数数值稳定器 m_t', inShape: 'f̃_t, ĩ_t, m_{t-1}', weightShape: '—', outShape: `m_t, f_t, i_t`, note: '计算 m_t = max(f̃_t + m_{t-1}, ĩ_t) 缩放门控，防止 exp(·) 指数门溢出。' },
        { step: '03', op: '矩阵记忆协方差更新 C_t', inShape: `${stateShape} + v_t k_tᵀ`, weightShape: '—', outShape: stateShape, note: 'C_t = f_t C_{t-1} + i_t v_t k_tᵀ，将新键值关联以秩-1 外积写入矩阵记忆。' },
        { step: '04', op: '同步更新归一化向量 n_t', inShape: `[${B}, ${Hlin || 'H'}, ${dh}]`, weightShape: '—', outShape: `[${B}, ${Hlin || 'H'}, ${dh}]`, note: '追踪历史键的指数加权和，防止读出幅度随时间漂移。' },
        { step: '05', op: '矩阵读出与防除零归一', inShape: `C_t q_t, n_tᵀ q_t`, weightShape: '—', outShape: `[${B}, ${Hlin || 'H'}, ${dh}]`, note: '计算 C_t q_t / max(|n_tᵀ q_t|, 1)，保证读出幅值稳健。' },
        { step: '06', op: 'GroupNorm ＋ 输出门 ⊙ o_t', inShape: `[${B}, ${Tq}, D]`, weightShape: 'W_out', outShape: xShape, note: '经分组归一化与 Sigmoid 输出门调制后映射回主干维度。' },
      ] : isLightning ? [
        { step: '01', op: 'Q/K/V 线性投影与分块切分 (Chunk C=256)', inShape: xShape, weightShape: `W_qkv [${ctx.dVal(D, 'D')}, 3·${Hlin ? Hlin * dh : 'H·d'}]`, outShape: `Q_b, K_b, V_b [${B}, ${Hlin || 'H'}, N_c, C, ${dh}]`, note: '按固定块长 C 切分序列，为块内 Tensor Core 矩阵乘与块间线性状态递推做好布局。' },
        { step: '02', op: '块内二次因果注意 Intra-Chunk', inShape: `Q_b, K_b, V_b`, weightShape: '衰减掩码 M_λ [C, C]', outShape: `O_{intra,b} [${B}, ${Hlin || 'H'}, N_c, C, ${dh}]`, note: '块内执行 ((Q_b K_bᵀ) ⊙ M_λ) V_b 密集矩阵乘，直接打满 Tensor Core，规避 cumsum 瓶颈。' },
        { step: '03', op: '块间线性前缀状态递推 S_b', inShape: `S_{b-1} ${stateShape} + K_b, V_b`, weightShape: '逐头衰减斜率 λ', outShape: `S_b ${stateShape}`, note: '按 S_b = λ^C S_{b-1} + (K_b ⊙ Λ_k)ᵀ V_b 累进历史块记忆，Decode 阶段严格 O(1) 步进。' },
        { step: '04', op: '块间线性读出与内外合流 O_b', inShape: `Q_b, S_{b-1}, O_{intra,b}`, weightShape: '—', outShape: `[${B}, ${Hlin || 'H'}, ${Tq}, ${dh}]`, note: '计算 O_{inter,b} = (Q_b ⊙ Λ_q) S_{b-1} 并与 O_{intra,b} 相加，得到完整因果注意力输出。' },
        { step: '05', op: 'RMSNorm ⊙ SiLU 输出门控 ＋ W_O', inShape: `[${B}, ${Tq}, ${Hlin ? Hlin * dh : 'D'}]`, weightShape: 'W_g, W_O', outShape: xShape, note: '经分组 RMSNorm 与门控支路调制后映射回主干维度 D，与稀疏 MLA 层形成 7:1 互补。' },
      ] : isShortConvOnly ? [
        { step: '01', op: '输入主路与门控双路投影 (in_proj)', inShape: xShape, weightShape: `W_in [${ctx.dVal(D, 'D')}, ${D ? 2 * D : '2D'}]`, outShape: `u, g 各 ${xShape}`, note: '将输入同步映射为卷积主路 u 与数据驱动门控支路 g，无需构建 Q/K/V 注意力矩阵。' },
        { step: '02', op: `左因果填充 / 环形缓存拼接 (k−1=${convK - 1})`, inShape: `u ${xShape} + state ${stateShape}`, weightShape: '—', outShape: `[${B}, ${ctx.dVal(D, 'D')}, ${isDecode ? convK : `${Tq}+${convK - 1}`}]`, note: isDecode ? `Decode 仅将当前步拼入长度为 ${convK - 1} 的滑动环缓，状态显存严格恒定 O(1)。` : `Prefill 左侧零填充 ${convK - 1} 步保证严格因果性，不泄露未来词元。` },
        { step: '03', op: `深度因果 1D 短卷积 DWConv1D_{k=${convK}}`, inShape: `[${B}, ${ctx.dVal(D, 'D')}, ${isDecode ? convK : `${Tq}+${convK - 1}`}]`, weightShape: `W_conv [${ctx.dVal(D, 'D')}, 1, ${convK}]`, outShape: xShape, note: `每通道独立执行核宽 k=${convK}（groups=D）的局部因果滤波，计算量仅 O(B·Tq·k·D)。` },
        { step: '04', op: '逐元素门控调制 g ⊙ conv_out', inShape: `conv_out, g 各 ${xShape}`, weightShape: '—', outShape: xShape, note: '用输入门控 g 逐通道动态调制短卷积输出，赋予轻量卷积输入自适应的特征选择能力。' },
        { step: '05', op: '输出线性投影 W_out', inShape: xShape, weightShape: `W_out [${ctx.dVal(D, 'D')}, ${ctx.dVal(D, 'D')}]`, outShape: xShape, note: '融合跨通道局部表征并映射回残差流主干，把长距检索交由稀疏穿插的 GQA 层完成。' },
      ] : [
        { step: '01', op: 'Q/K/V 投影 ＋ 因果 ShortConv(k=4)', inShape: xShape, weightShape: 'W_qkv + Conv1d(k=4)', outShape: `q, k, v [${B}, ${Hlin || 'H'}, ${Tq}, ${dh}]`, note: '短卷积在进入线性递归前注入局部词序与 N-gram 特征，显著增强召回率。' },
        { step: '02', op: 'Q/K L2 归一化与门控系数 α, β', inShape: `q, k + x`, weightShape: 'W_α, W_β', outShape: `q̂, k̂, α_t, β_t`, note: isKDA ? 'L2 归一化保证特征值稳定；生成逐通道衰减向量 α_t ∈ (0,1)^d 与写入步长 β_t ∈ (0,1)。' : '对 Q/K 执行 L2 Norm 约束状态谱范数，生成遗忘门 α_t 与写入学习率 β_t。' },
        { step: '03', op: '预测旧关联 v̂_t = S_{t-1}ᵀ k_t', inShape: `${stateShape} × k_t`, weightShape: '—', outShape: `[${B}, ${Hlin || 'H'}, ${dh}]`, note: 'Delta 规则核心：先查当前记忆矩阵对键 k_t 已经记住了什么旧值。' },
        { step: '04', op: '误差修正写回 S_t（Delta Rule）', inShape: `${stateShape} + e_t k_tᵀ`, weightShape: '—', outShape: stateShape, note: '仅把预测误差 e_t = v_t − v̂_t 按步长 β_t 写入，精确覆写旧条目而不产生串扰。' },
        { step: '05', op: isDecode ? 'O(1) 单步记忆读出 S_tᵀ q_t' : 'WY 分块硬件并行前向', inShape: `${stateShape} × q_t`, weightShape: '—', outShape: `[${B}, ${Hlin || 'H'}, ${Tq}, ${dh}]`, note: isDecode ? '解码单步访存严格恒定 O(1)，完全无视上下文长度。' : 'Prefill 使用 Householder/WY 分块表示将 Delta 递推转化为密集矩阵乘。' },
        { step: '06', op: 'RMSNorm ⊙ 输出门 ＋ W_O', inShape: `[${B}, ${Tq}, ${Hlin ? Hlin * dh : 'D'}]`, weightShape: 'W_g, W_O', outShape: xShape, note: '归一化线性输出后经 SiLU/Sigmoid 输出门控并投影回主干 D 维。' },
      ],
      codeLang: 'PyTorch',
      codeTitle: (isMLSTM ? 'mLSTMMemoryLayer' : isLightning ? 'LightningAttentionLayer' : isShortConvOnly ? 'GatedShortConvLayer' : isKDA ? 'KimiDeltaAttentionLayer' : 'GatedDeltaNetLayer') + (isLightning ? ' (nn.Module) — 块内二次并行 + 块间线性前缀状态' : isShortConvOnly ? ' (nn.Module) — 因果门控深度短卷积与 O(1) 环缓' : ' (nn.Module) — 含真实状态更新公式'),
      code: isMLSTM ? [
        'import math, torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class mLSTMMemoryLayer(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        `        n_heads: int = ${pyNum(Hlin, 8, 'H')}`,
        `        head_dim: int = ${dh},`,
        '    ):',
        '        super().__init__()',
        '        self.h, self.d = n_heads, head_dim',
        '        self.w_qkv = nn.Linear(d_model, 3 * n_heads * head_dim, bias=False)',
        '        self.w_gates = nn.Linear(d_model, 2 * n_heads + n_heads * head_dim)',
        '        self.gn = nn.GroupNorm(n_heads, n_heads * head_dim)',
        '        self.w_out = nn.Linear(n_heads * head_dim, d_model, bias=False)',
        '',
        '    def step_decode(self, x_t: torch.Tensor, C: torch.Tensor, n: torch.Tensor, m: torch.Tensor):',
        `        # x_t: [${B}, ${ctx.dVal(D, 'D')}], C: ${stateShape} (O(1) 矩阵记忆)`,
        '        B = x_t.shape[0]',
        '        q, k, v = self.w_qkv(x_t).view(B, 3, self.h, self.d).unbind(dim=1)',
        '        k = k / math.sqrt(self.d)',
        '        g = self.w_gates(x_t)',
        '        f_tilde, i_tilde = g[:, :self.h], g[:, self.h:2*self.h]',
        '        o_gate = torch.sigmoid(g[:, 2*self.h:]).view(B, self.h, self.d)',
        '        # 指数门控最大对数稳定器',
        '        m_new = torch.maximum(f_tilde + m, i_tilde)',
        '        f_t = torch.exp(f_tilde + m - m_new)[:, :, None, None]',
        '        i_t = torch.exp(i_tilde - m_new)[:, :, None, None]',
        '        # 矩阵记忆与归一化器递推：C_t = f_t C_{t-1} + i_t v_t k_t^T',
        '        C_new = f_t * C + i_t * torch.einsum("bhd,bhe->bhde", v, k)',
        '        n_new = f_t.squeeze(-1) * n + i_t.squeeze(-1) * k',
        '        num = torch.einsum("bhde,bhe->bhd", C_new, q)',
        '        den = torch.clamp(torch.einsum("bhd,bhd->bh", n_new, q).abs(), min=1.0).unsqueeze(-1)',
        '        h = self.gn((num / den).reshape(B, -1)).view(B, self.h, self.d) * o_gate',
        `        return self.w_out(h.reshape(B, -1)), C_new, n_new, m_new  # [${B}, ${ctx.dVal(D, 'D')}]`,
      ].join('\n') : isLightning ? [
        'import math, torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class LightningAttentionLayer(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 8192, 'D')}`,
        `        n_heads: int = ${pyNum(Hlin, 64, 'H')}`,
        `        head_dim: int = ${dh},`,
        '        chunk_size: int = 256,',
        '    ):',
        '        super().__init__()',
        '        self.h, self.d, self.C = n_heads, head_dim, chunk_size',
        '        self.w_qkv = nn.Linear(d_model, 3 * n_heads * head_dim, bias=False)',
        '        self.w_gate = nn.Linear(d_model, n_heads * head_dim, bias=False)',
        '        self.out_norm = nn.RMSNorm(head_dim)',
        '        self.w_o = nn.Linear(n_heads * head_dim, d_model, bias=False)',
        '        # 逐头固定指数衰减斜率 slope_h，构成 λ_h = exp(-slope_h)',
        '        slopes = torch.exp2(-8.0 * torch.arange(1, n_heads + 1) / n_heads)',
        '        self.register_buffer("slopes", slopes, persistent=False)',
        '',
        '    def forward_chunkwise(self, x: torch.Tensor):',
        `        # x: [${B}, ${Tq}, ${ctx.dVal(D, 'D')}] -> 分块并行 Intra-Chunk + 块间线性状态 Inter-Chunk`,
        '        B, T, _ = x.shape',
        '        C = min(self.C, T)',
        '        q, k, v = self.w_qkv(x).view(B, T, 3, self.h, self.d).unbind(dim=2)',
        '        q, k, v = [t.transpose(1, 2) for t in (q, k, v)]       # [B, H, T, d]',
        '        idx = torch.arange(C, device=x.device, dtype=x.dtype)',
        '        diff = idx[:, None] - idx[None, :]                     # [C, C] 块内相对位移',
        '        slopes = self.slopes.to(x.dtype)[:, None, None]        # [H, 1, 1]',
        '        m_intra = torch.where(diff >= 0, torch.exp(-slopes * diff.clamp(min=0)), 0.0)',
        '        decay_q = torch.exp(-slopes.squeeze(-1) * (idx + 1))[None, :, :, None]',
        '        decay_k = torch.exp(-slopes.squeeze(-1) * (C - 1 - idx))[None, :, :, None]',
        '        lam_c = torch.exp(-self.slopes.to(x.dtype) * C)[None, :, None, None]',
        `        S = x.new_zeros(B, self.h, self.d, self.d)             # ${stateShape} 块间前缀状态`,
        '        outs = []',
        '        for start in range(0, T, C):',
        '            qb, kb, vb = q[:, :, start:start+C], k[:, :, start:start+C], v[:, :, start:start+C]',
        '            # 1) 块内二次并行：((Q_b K_b^T) ⊙ M_λ) V_b，直接打满 Tensor Core',
        '            o_intra = ((qb @ kb.transpose(-1, -2)) * m_intra[None]) @ vb',
        '            # 2) 块间线性读出：O_inter = (Q_b ⊙ Λ_q) S_{b-1}',
        '            o_inter = (qb * decay_q) @ S',
        '            outs.append(o_intra + o_inter)',
        '            # 3) 块间前缀状态更新：S_b = λ^C S_{b-1} + (K_b ⊙ Λ_k)^T V_b',
        '            S = lam_c * S + (kb * decay_k).transpose(-1, -2) @ vb',
        '        o = self.out_norm(torch.cat(outs, dim=2)).transpose(1, 2).reshape(B, T, -1)',
        '        return self.w_o(o * F.silu(self.w_gate(x))), S',
        '',
        '    def step_decode(self, x_t: torch.Tensor, S: torch.Tensor):',
        `        # Decode 单步严格 O(1)：x_t [${B}, ${ctx.dVal(D, 'D')}], S ${stateShape}`,
        '        B = x_t.shape[0]',
        '        q, k, v = self.w_qkv(x_t).view(B, 3, self.h, self.d).unbind(dim=1)',
        '        lam = torch.exp(-self.slopes.to(x_t.dtype))[None, :, None, None]',
        '        S_new = lam * S + torch.einsum("bhk,bhv->bhkv", k, v)  # S_t = λ S_{t-1} + k_t v_t^T',
        '        o = self.out_norm(torch.einsum("bhk,bhkv->bhv", q, S_new)).reshape(B, -1)',
        `        return self.w_o(o * F.silu(self.w_gate(x_t))), S_new   # [${B}, ${ctx.dVal(D, 'D')}]`,
      ].join('\n') : isShortConvOnly ? [
        'import torch, torch.nn as nn, torch.nn.functional as F',
        '',
        'class GatedShortConvLayer(nn.Module):',
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 2048, 'D')}`,
        `        kernel_size: int = ${convK},`,
        '    ):',
        '        super().__init__()',
        '        self.d, self.k = d_model, kernel_size',
        '        self.in_proj = nn.Linear(d_model, 2 * d_model, bias=False)',
        '        self.dw_conv = nn.Conv1d(',
        '            d_model, d_model, kernel_size=kernel_size, groups=d_model, bias=False',
        '        )',
        '        self.out_proj = nn.Linear(d_model, d_model, bias=False)',
        '',
        '    def forward(self, x: torch.Tensor):',
        `        # Prefill: x [${B}, ${Tq}, ${ctx.dVal(D, 'D')}] -> y = W_out(g ⊙ DWConv1D_k(x))`,
        '        u, g = self.in_proj(x).chunk(2, dim=-1)                # 各 [B, T, D]',
        '        u_t = u.transpose(1, 2)                                # [B, D, T]',
        '        u_pad = F.pad(u_t, (self.k - 1, 0))                    # 左侧因果零填充 k-1 步',
        '        conv_out = self.dw_conv(u_pad).transpose(1, 2)         # [B, T, D]',
        `        conv_state = u_pad[:, :, -(self.k - 1):].contiguous()  # ${stateShape}`,
        `        return self.out_proj(g * conv_out), conv_state         # [${B}, ${Tq}, ${ctx.dVal(D, 'D')}]`,
        '',
        '    def step_decode(self, x_t: torch.Tensor, conv_state: torch.Tensor):',
        `        # Decode O(1): x_t [${B}, ${ctx.dVal(D, 'D')}], conv_state ${stateShape}`,
        '        u_t, g_t = self.in_proj(x_t).chunk(2, dim=-1)          # 各 [B, D]',
        `        win = torch.cat([conv_state, u_t.unsqueeze(-1)], dim=-1)  # [B, D, ${convK}]`,
        '        conv_out = (win * self.dw_conv.weight.squeeze(1)).sum(dim=-1)  # [B, D]',
        '        next_state = win[:, :, 1:].contiguous()                # 滚动保留最后 k-1 步',
        `        return self.out_proj(g_t * conv_out), next_state       # [${B}, ${ctx.dVal(D, 'D')}]`,
      ].join('\n') : [
        'import torch, torch.nn as nn, torch.nn.functional as F',
        '',
        `class ${isKDA ? 'KimiDeltaAttentionLayer' : 'GatedDeltaNetLayer'}(nn.Module):`,
        '    def __init__(',
        '        self,',
        `        d_model: int = ${pyNum(D, 4096, 'D')}`,
        `        n_heads: int = ${pyNum(Hlin, 32, 'H')}`,
        `        head_dim: int = ${dh},`,
        `        channel_wise_decay: bool = ${isKDA ? 'True' : 'False'},`,
        '    ):',
        '        super().__init__()',
        '        self.h, self.d, self.kda = n_heads, head_dim, channel_wise_decay',
        '        self.w_qkv = nn.Linear(d_model, 3 * n_heads * head_dim, bias=False)',
        '        self.w_alpha = nn.Linear(d_model, n_heads * head_dim if channel_wise_decay else n_heads)',
        '        self.w_beta = nn.Linear(d_model, n_heads)',
        '        self.w_gate = nn.Linear(d_model, n_heads * head_dim, bias=False)',
        '        self.out_norm = nn.RMSNorm(head_dim)',
        '        self.w_o = nn.Linear(n_heads * head_dim, d_model, bias=False)',
        '',
        '    def step_decode(self, x_t: torch.Tensor, S: torch.Tensor):',
        `        # x_t: [${B}, ${ctx.dVal(D, 'D')}], S: ${stateShape} (恒定 O(1) 关联记忆状态)`,
        '        B = x_t.shape[0]',
        '        q, k, v = self.w_qkv(x_t).view(B, 3, self.h, self.d).unbind(dim=1)',
        '        q, k = F.normalize(q, dim=-1), F.normalize(k, dim=-1)  # L2 Norm 稳态',
        '        beta = torch.sigmoid(self.w_beta(x_t))[:, :, None]     # [B, H, 1] 写入步长',
        '        if self.kda:',
        '            alpha = torch.sigmoid(self.w_alpha(x_t)).view(B, self.h, self.d, 1)',
        '            S_dec = S * alpha                                  # KDA 通道级衰减 Diag(α_t)',
        '        else:',
        '            alpha = torch.sigmoid(self.w_alpha(x_t))[:, :, None, None]',
        '            S_dec = S * alpha                                  # 标量衰减 α_t',
        '        # Delta 误差修正：S_t = S_dec + β_t * k_t ⊗ (v_t - S_dec^T k_t)',
        '        v_pred = torch.einsum("bhkv,bhk->bhv", S_dec, k)       # 检索旧预测值',
        '        err = v - v_pred                                       # 计算残差纠偏量',
        `        S_new = S_dec + torch.einsum("bhk,bhv->bhkv", k, beta * err)  # ${stateShape}`,
        '        o = self.out_norm(torch.einsum("bhkv,bhk->bhv", S_new, q))',
        '        o = (o * F.silu(self.w_gate(x_t).view(B, self.h, self.d))).reshape(B, -1)',
        `        return self.w_o(o), S_new                                # [${B}, ${ctx.dVal(D, 'D')}]`,
      ].join('\n'),
      insights: isMLSTM ? [
        { label: '显存 / KV 影响', text: `mLSTM 用固定矩阵记忆 C_t（${stateShape} ≈ ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, '数 MB')}/层）彻底消除逐 token KV Cache，全栈实现严格 O(1) 解码显存。` },
        { label: '架构设计权衡', text: '指数门控与最大对数稳定器 m_t 让递归记忆容量大幅超越传统 LSTM，但在超长上下文精确逐字拷贝上仍与全注意力存在容量边界权衡。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，全栈配比 ${parseMixSummary(ctx)}，支持上下文 ${m.context || '超长'}，单 token KV ${m.kv || '极低'}。` },
      ] : isLightning ? [
        { label: '显存 / KV 影响', text: `Lightning Attention 将绝大多数层的 O(T) KV 缓存替换为恒定 O(1) 块间状态矩阵（${stateShape} ≈ ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, '数 MB')}/层），按 7:1 搭配少量 MLA 后，百万级上下文的单 token KV 仅 ${m.kv || '11.2 KiB'}。` },
        { label: '架构设计权衡', text: '通过「块内二次矩阵乘 + 块间线性前缀状态 S_b = λ^C S_{b-1} + K_bᵀ V_b」的分块策略，同时拿到 FlashAttention 级 Tensor Core 利用率与 O(T) 线性复杂度；搭配 10 层 MLA 补齐长程精确召回短板。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，全栈配比 ${parseMixSummary(ctx)}，支持上下文 ${m.context || '超长'}，单 token KV ${m.kv || '极低'}。` },
      ] : isShortConvOnly ? [
        { label: '显存 / KV 影响', text: `ShortConv 仅需保留最近 k−1=${convK - 1} 步的因果环形卷积缓存（${stateShape} ≈ ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, '数 KB')}/层），相比标准 GQA 显存骤降一个数量级，极适合端侧与低延迟部署。` },
        { label: '架构设计权衡', text: `核宽 k=${convK} 的深度门控短卷积能以极低 FLOPs 高效捕获局部语法与词序模式，但感受野受限于卷积深度；因此穿插少量全局 GQA（及滑动窗口层）承担跨段语义汇总与长程精准检索。` },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，全栈配比 ${parseMixSummary(ctx)}，支持上下文 ${m.context || '超长'}，单 token KV ${m.kv || '极低'}。` },
      ] : [
        { label: '显存 / KV 影响', text: `线性层彻底把 O(T) KV 缓存替换为恒定 O(1) 状态矩阵（${stateShape} ≈ ${fmtEstimate(stateBytesLayer, ctx.fmtBytes, '数 MB')}/层），使 3:1 混合模型（如 Qwen3-Next / Kimi Linear）的 KV 显存狂降 75%–90%！` },
        { label: '架构设计权衡', text: 'Delta Rule（在线梯度下降式的键值纠偏）让线性注意力的联想召回能力跨越质变门槛，但超长逐字复制仍受益于每 3–4 层穿插 1 层全量 GQA/MLA（3:1 黄金混合比例）。' },
        { label: '本模型实测特征', text: `${ctx.name}：${variant}，全栈配比 ${parseMixSummary(ctx)}，支持上下文 ${m.context || '超长'}，单 token KV ${m.kv || '极低'}。` },
      ],
      sourceUrl: getSourceUrl(ctx),
      techId: 'hybrid-linear',
    };
  }

  /* ==========================================================================
     Export Registry
     ========================================================================== */
  window.__SQX_KB_COMP_PART1 = {
    token_input,
    token_embed,
    pos_rope,
    norm_rms,
    norm_layer,
    qk_norm,
    residual_add,
    residual_channels,
    loop_stack,
    attn_qkv_proj,
    attn_mha,
    attn_gqa,
    attn_mla,
    attn_sparse,
    attn_csa_encoder,
    ssm_mamba2,
    linear_deltanet_mlstm,
  };
})();

/* 三七弦 · 大模型图鉴 · 知识库交互式组件深度拆解引擎 (Part 2)
   覆盖 19 个核心组件蓝图：注意力输出投影、FFN 完整体系及细粒度算子、MoE 路由/专家/共享/潜空间与捷径/加权聚合、
   最终归一化、LM Head、MTP 多步预测头，以及 18 款闭源旗舰的 5 段公开边界交互拆解；
   并提供 100% 覆盖 183+ 图谱标签与图块的 resolveLabel、listComponentsForModel 与 getClosedSourcePipeline。 */
(() => {
  'use strict';

  /* ======================== 通用辅助函数 ======================== */
  const isPos = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
  const esc = (ctx, s) => (ctx && ctx.esc ? ctx.esc(s) : String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const num = (ctx, n, fb = '未公开') => (ctx && ctx.num ? ctx.num(n, fb) : (typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-US') : (n || fb)));
  const dVal = (ctx, n, sym) => (ctx && ctx.dVal ? ctx.dVal(n, sym) : (isPos(n) ? String(n) : sym));
  const shp = (ctx, ...dims) => (ctx && ctx.shape ? ctx.shape(...dims) : `[${dims.join(', ')}]`);
  const fBytes = (ctx, b) => (ctx && ctx.fmtBytes ? ctx.fmtBytes(b) : `${Math.round(b)} B`);
  const fParams = (ctx, n) => (ctx && ctx.fmtParams ? ctx.fmtParams(n) : String(n));
  const fFlops = (ctx, f) => (ctx && ctx.fmtFlops ? ctx.fmtFlops(f) : String(f));
  const srcUrl = (ctx) => (ctx && ctx.p ? (ctx.p.implementation || (ctx.p.source && (ctx.p.source.config || ctx.p.source.report || ctx.p.source.card)) || '') : '');

  const fmtContextTag = (val) => {
    if (!val) return '未公开';
    if (val === 'No explicit limit') return '无固定上限';
    const raw = String(val);
    const nativeM = raw.match(/^(\d+)\s+native(?:\s*\((\d+)\s+with YaRN\))?/i);
    const n = nativeM ? Number(nativeM[2] || nativeM[1]) : (/^\d+$/.test(raw) ? Number(raw) : null);
    if (!n) return raw;
    if (n >= 1000000) return `${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}M`;
    if (n >= 1024) return `${Math.round(n / 1024)}K`;
    return String(n);
  };

  const parseContextNum = (val) => {
    if (!val) return null;
    const raw = String(val);
    if (/^\d+$/.test(raw)) return Number(raw);
    const m = raw.match(/(\d+)/);
    return m ? Number(m[1]) : null;
  };

  const fmtShortDim = (v, sym) => (isPos(v) ? (v >= 100000 ? `${Math.round(v / 1000)}k` : String(v)) : sym);

  /* ======================== Editorial-Precision SVG 图元库 ======================== */
  const PAL = {
    bg: '#fafaf7',
    frame: '#e3e1da',
    ink: '#17181c',
    muted: '#5c5f68',
    boxStroke: '#24252a',
    teal: '#1f6f65',
    tealTint: '#e9f4f2',
    tealRule: '#29877b',
    gold: '#9a7026',
    goldTint: '#fbf3df',
    goldRule: '#b88c34',
    red: '#b8333e',
    redTint: '#fcf0f1',
    redRule: '#cf4350',
    slate: '#335768',
    slateTint: '#edf3f6',
    slateRule: '#4f798d',
  };

  const svgMath = (ctx, s) => (window.SQX_MATH && typeof window.SQX_MATH.renderSvgText === 'function'
    ? window.SQX_MATH.renderSvgText(s)
    : esc(ctx, s));

  const svgFrame = (ctx, id, eyebrow, rightNote, body, footerNote = '') => {
    const arr = `sci-arr-${id}`;
    return `<svg class="sci-svg" viewBox="0 0 680 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(ctx, eyebrow)}">` +
      `<defs>` +
        `<marker id="${arr}" viewBox="0 0 8 7" refX="7" refY="3.5" markerWidth="7" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 3.5L0 7Z" fill="${PAL.ink}"/></marker>` +
        `<marker id="${arr}-teal" viewBox="0 0 8 7" refX="7" refY="3.5" markerWidth="7" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 3.5L0 7Z" fill="${PAL.teal}"/></marker>` +
        `<marker id="${arr}-gold" viewBox="0 0 8 7" refX="7" refY="3.5" markerWidth="7" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 3.5L0 7Z" fill="${PAL.gold}"/></marker>` +
        `<marker id="${arr}-red" viewBox="0 0 8 7" refX="7" refY="3.5" markerWidth="7" markerHeight="6" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 3.5L0 7Z" fill="${PAL.red}"/></marker>` +
      `</defs>` +
      `<rect x="4" y="4" width="672" height="252" rx="12" fill="${PAL.bg}" stroke="${PAL.frame}" stroke-width="1.2"/>` +
      `<text x="18" y="23" font-size="10.5" font-weight="700" letter-spacing="0.06em" fill="${PAL.muted}">${svgMath(ctx, eyebrow)}</text>` +
      (rightNote ? `<text x="662" y="23" text-anchor="end" font-size="10" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" fill="${PAL.muted}">${svgMath(ctx, rightNote)}</text>` : '') +
      `<line x1="16" y1="31" x2="664" y2="31" stroke="#eceae3" stroke-width="1"/>` +
      body +
      (footerNote ? `<text x="340" y="246" text-anchor="middle" font-size="10" fill="${PAL.muted}">${svgMath(ctx, footerNote)}</text>` : '') +
      `</svg>`;
  };

  const sBox = (ctx, x, y, w, h, title, sub = '', tone = 'white') => {
    const styles = {
      white: { fill: '#ffffff', stroke: PAL.boxStroke, title: PAL.ink, sub: PAL.muted, sw: 1.35 },
      dark: { fill: '#1f2026', stroke: '#17181c', title: '#ffffff', sub: '#cfd2da', sw: 1.4 },
      teal: { fill: PAL.tealTint, stroke: PAL.tealRule, title: PAL.teal, sub: '#2c5953', sw: 1.4 },
      gold: { fill: PAL.goldTint, stroke: PAL.goldRule, title: PAL.gold, sub: '#6f5321', sw: 1.4 },
      red: { fill: PAL.redTint, stroke: PAL.redRule, title: PAL.red, sub: '#7f2c33', sw: 1.4 },
      slate: { fill: PAL.slateTint, stroke: PAL.slateRule, title: PAL.slate, sub: '#47626f', sw: 1.35 },
      muted: { fill: '#f1f0eb', stroke: '#b8b6ae', title: '#5c5f68', sub: '#7a7d86', sw: 1.15 },
    };
    const st = styles[tone] || styles.white;
    const cx = x + w / 2;
    const hasSub = Boolean(sub);
    const ty = hasSub ? y + h * 0.41 : y + h * 0.52;
    const sy = y + h * 0.72;
    const titlePlainLen = String(title || '').replace(/[_^]\{([^}]*)\}/g, '$1').length;
    const subPlainLen = String(sub || '').replace(/[_^]\{([^}]*)\}/g, '$1').length;
    const titleFs = titlePlainLen > 12 ? 10.5 : 11.8;
    const subFs = subPlainLen > 20 ? 8.6 : 9.4;
    return `<g>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${st.fill}" stroke="${st.stroke}" stroke-width="${st.sw}"/>` +
      `<text x="${cx}" y="${ty}" text-anchor="middle" dominant-baseline="central" font-size="${titleFs}" font-weight="700" fill="${st.title}">${svgMath(ctx, title)}</text>` +
      (hasSub ? `<text x="${cx}" y="${sy}" text-anchor="middle" dominant-baseline="central" font-size="${subFs}" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" fill="${st.sub}">${svgMath(ctx, sub)}</text>` : '') +
      `</g>`;
  };

  const sOp = (x, y, sym, r = 13, tone = 'white') => {
    const fill = tone === 'gold' ? PAL.goldTint : tone === 'red' ? PAL.redTint : tone === 'teal' ? PAL.tealTint : '#ffffff';
    const stroke = tone === 'gold' ? PAL.gold : tone === 'red' ? PAL.red : tone === 'teal' ? PAL.teal : PAL.ink;
    return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><text x="${x}" y="${y + 0.5}" text-anchor="middle" dominant-baseline="central" font-size="14" font-weight="700" fill="${stroke}">${sym}</text></g>`;
  };

  const sWire = (id, d, tone = 'ink', dashed = false, arrow = true) => {
    const color = tone === 'teal' ? PAL.teal : tone === 'gold' ? PAL.gold : tone === 'red' ? PAL.red : PAL.ink;
    const mk = arrow ? ` marker-end="url(#sci-arr-${id}${tone === 'ink' ? '' : `-${tone}`})"` : '';
    const dash = dashed ? ' stroke-dasharray="4.5 3.5"' : '';
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.45" stroke-linejoin="round"${dash}${mk}/>`;
  };

  const sPill = (ctx, x, y, text, tone = 'ink') => {
    const str = String(text ?? '');
    const plainLen = str.replace(/[_^]\{([^}]*)\}/g, '$1').length;
    const w = Math.max(40, Math.min(148, plainLen * 5.7 + 12));
    const color = tone === 'teal' ? PAL.teal : tone === 'gold' ? PAL.gold : tone === 'red' ? PAL.red : PAL.ink;
    const fs = plainLen > 20 ? 8.3 : 9.1;
    return `<g>` +
      `<rect x="${x - w / 2}" y="${y - 8.5}" width="${w}" height="17" rx="4" fill="${PAL.bg}" stroke="#e2dfd7" stroke-width="0.9"/>` +
      `<text x="${x}" y="${y + 0.5}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="600" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" fill="${color}">${svgMath(ctx, str)}</text>` +
      `</g>`;
  };

  /* ======================== 19 个核心组件蓝图构造器 ======================== */

  /* 1. attn_out_proj: 注意力输出投影 (含标准 W_O 与门控注意力 σ(W_g x) ⊙ AttnOut) */
  function attn_out_proj(ctx) {
    const { m, p, B, Tq, D, Hq, dh, bytes } = ctx;
    const isGated = /门控|gated/i.test(m?.attention || '') || /门控/.test(p?.mixer || '');
    const isMLA = /MLA|GDLA|CCA/.test(p?.mixer || '') || ctx.isV3;
    const hqN = isPos(Hq) ? Hq : null;
    const dhN = isPos(dh) ? dh : (isPos(D) && hqN ? Math.round(D / hqN) : null);
    const dOutIn = isPos(hqN) && isPos(dhN) ? hqN * dhN : (isPos(D) ? D : null);
    const dInSym = dVal(ctx, dOutIn, 'H_q·d_v');
    const dSym = dVal(ctx, D, 'D');
    const hqSym = dVal(ctx, hqN, 'H_q');
    const dhSym = dVal(ctx, dhN, 'd_v');

    const paramsWo = isPos(dOutIn) && isPos(D) ? dOutIn * D : null;
    const paramsWg = isGated && isPos(D) && isPos(dOutIn) ? D * dOutIn : 0;
    const totalParams = isPos(paramsWo) ? paramsWo + paramsWg : null;
    const flops = isPos(dOutIn) && isPos(D) ? 2 * B * Tq * dOutIn * D * (isGated ? 2 : 1) : null;

    const svgBody = isGated
      ? (
        sBox(ctx, 20, 62, 126, 46, '多头注意力输出', shp(ctx, B, hqSym, Tq, dhSym), 'teal') +
        sBox(ctx, 20, 154, 126, 46, '本层归一化输入 x', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('attn_out_proj', 'M146 85 H206', 'teal') +
        sBox(ctx, 206, 62, 118, 46, '头拼接 Concat', shp(ctx, B, Tq, dInSym), 'white') +
        sWire('attn_out_proj', 'M146 177 H206', 'ink') +
        sBox(ctx, 206, 154, 118, 46, '门控投影 σ(W_g x)', shp(ctx, B, Tq, dInSym), 'gold') +
        sWire('attn_out_proj', 'M324 85 H368 V116', 'teal') +
        sWire('attn_out_proj', 'M324 177 H368 V146', 'gold') +
        sOp(368, 131, '⊙', 14, 'gold') +
        sWire('attn_out_proj', 'M382 131 H430', 'ink') +
        sBox(ctx, 430, 106, 122, 50, 'W_O 输出投影', `${dInSym} → ${dSym}`, 'dark') +
        sWire('attn_out_proj', 'M552 131 H596', 'ink') +
        sBox(ctx, 596, 108, 68, 46, '残差输出', shp(ctx, B, Tq, dSym), 'slate') +
        sPill(ctx, 176, 68, 'permute', 'teal') +
        sPill(ctx, 405, 110, 'gated', 'gold') +
        sPill(ctx, 574, 155, shp(ctx, B, Tq, dSym), 'ink')
      )
      : (
        sBox(ctx, 22, 98, 134, 52, '多头注意力加权值', shp(ctx, B, hqSym, Tq, dhSym), 'teal') +
        sWire('attn_out_proj', 'M156 124 H218', 'teal') +
        sPill(ctx, 187, 102, 'transpose', 'teal') +
        sBox(ctx, 218, 98, 134, 52, '头拼接 Reshape', shp(ctx, B, Tq, dInSym), 'white') +
        sWire('attn_out_proj', 'M352 124 H414', 'ink') +
        sPill(ctx, 383, 102, shp(ctx, B, Tq, dInSym), 'ink') +
        sBox(ctx, 414, 96, 134, 56, 'W_O 线性映射', `${dInSym} × ${dSym}`, 'dark') +
        sWire('attn_out_proj', 'M548 124 H598', 'ink') +
        sBox(ctx, 598, 100, 66, 48, '汇入残差', shp(ctx, B, Tq, dSym), 'slate') +
        sPill(ctx, 574, 148, shp(ctx, B, Tq, dSym), 'ink') +
        `<text x="340" y="182" text-anchor="middle" font-size="10" fill="${PAL.muted}">${esc(ctx, isPos(dOutIn) && isPos(D) && dOutIn !== D ? `非方阵投影：H_q·d_v (${num(ctx, dOutIn)}) → D (${num(ctx, D)})` : `跨头信息混合：将 ${hqSym} 个独立注意力子空间重投回主干维度 ${dSym}`)}</text>`
      );

    const dataflow = [
      { step: 1, op: '多头加权输出', inShape: shp(ctx, B, hqSym, Tq, dhSym), weightShape: '—', outShape: shp(ctx, B, hqSym, Tq, dhSym), note: `各查询头独立汇总后的 Value 上下文向量（${hqSym} 头 × ${dhSym} 维）` },
      { step: 2, op: '维度转置与连续化', inShape: shp(ctx, B, hqSym, Tq, dhSym), weightShape: '—', outShape: shp(ctx, B, Tq, hqSym, dhSym), note: 'transpose(1, 2).contiguous() 将头维与特征维相邻排布' },
      { step: 3, op: '多头扁平拼接', inShape: shp(ctx, B, Tq, hqSym, dhSym), weightShape: '—', outShape: shp(ctx, B, Tq, dInSym), note: isPos(dOutIn) && isPos(D) && dOutIn !== D ? `拼接后宽度 ${num(ctx, dOutIn)} ≠ 主干宽度 ${num(ctx, D)}，必须经 W_O 重投影` : `拼接恢复到 ${dInSym} 维复合表征` },
    ];
    if (isGated) {
      dataflow.push({ step: 4, op: '输入门控投影 + Sigmoid', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, dInSym), outShape: shp(ctx, B, Tq, dInSym), note: 'g = σ(x W_g)，基于当前输入动态抑制冗余注意力汇聚位（Attention Sink）' });
      dataflow.push({ step: 5, op: '逐元素门控调制 ⊙', inShape: `${shp(ctx, B, Tq, dInSym)} × 2`, weightShape: '—', outShape: shp(ctx, B, Tq, dInSym), note: 'Attn_gated = Concat(heads) ⊙ g，引入输入相关非线性门控' });
    }
    dataflow.push(
      { step: dataflow.length + 1, op: 'W_O 线性投影', inShape: shp(ctx, B, Tq, dInSym), weightShape: shp(ctx, dInSym, dSym), outShape: shp(ctx, B, Tq, dSym), note: '单次大矩阵乘融合全部注意力头特征；张量并行下为 Row-Parallel + All-Reduce' },
      { step: dataflow.length + 2, op: '输出至残差汇合', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: p?.stack === 'post' || p?.stack === 'sandwich' ? '送入后置归一化后再与残差旁路相加' : '直接与归一化前的残差旁路相加' }
    );

    const pyD = isPos(D) ? D : 4096;
    const pyHq = isPos(hqN) ? hqN : 32;
    const pyDh = isPos(dhN) ? dhN : Math.max(64, Math.round(pyD / pyHq));
    const pyIn = pyHq * pyDh;

    const code = isGated ? `import torch
import torch.nn as nn

class GatedAttentionOutProj(nn.Module):
    """${ctx.name} 门控注意力输出投影 (SDPA Output Gate + W_O)"""
    def __init__(
        self,
        d_model: int = ${pyD},
        n_heads: int = ${pyHq},
        head_dim: int = ${pyDh},
        bias: bool = False,
    ):
        super().__init__()
        self.n_heads = n_heads
        self.head_dim = head_dim
        self.attn_dim = n_heads * head_dim  # ${pyIn}
        self.w_gate = nn.Linear(d_model, self.attn_dim, bias=bias)
        self.w_o = nn.Linear(self.attn_dim, d_model, bias=bias)

    def forward(self, attn_heads: torch.Tensor, x_norm: torch.Tensor) -> torch.Tensor:
        # attn_heads: [${B}, ${pyHq}, ${Tq}, ${pyDh}]
        # x_norm:     [${B}, ${Tq}, ${pyD}]
        bsz, seq_len = x_norm.shape[:2]
        concat = attn_heads.transpose(1, 2).contiguous().view(bsz, seq_len, self.attn_dim)
        # concat: [${B}, ${Tq}, ${pyIn}]
        gate = torch.sigmoid(self.w_gate(x_norm))          # [${B}, ${Tq}, ${pyIn}]
        gated = concat * gate                              # [${B}, ${Tq}, ${pyIn}]
        out = self.w_o(gated)                              # [${B}, ${Tq}, ${pyD}]
        return out` : `import torch
import torch.nn as nn

class AttentionOutProj(nn.Module):
    """${ctx.name} 注意力多头拼接与 W_O 输出投影"""
    def __init__(
        self,
        d_model: int = ${pyD},
        n_heads: int = ${pyHq},
        v_head_dim: int = ${pyDh},
        bias: bool = ${m?.key === 'gpt-2-xl-1-5b' ? 'True' : 'False'},
    ):
        super().__init__()
        self.n_heads = n_heads
        self.v_head_dim = v_head_dim
        self.in_features = n_heads * v_head_dim  # ${pyIn}
        self.w_o = nn.Linear(self.in_features, d_model, bias=bias)

    def forward(self, attn_heads: torch.Tensor) -> torch.Tensor:
        # attn_heads: [${B}, ${pyHq}, ${Tq}, ${pyDh}]
        bsz, _, seq_len, _ = attn_heads.shape
        # 1. 交换头维与序列维，准备连续内存拼接
        merged = attn_heads.transpose(1, 2).contiguous()   # [${B}, ${Tq}, ${pyHq}, ${pyDh}]
        merged = merged.view(bsz, seq_len, self.in_features)  # [${B}, ${Tq}, ${pyIn}]
        # 2. 跨头线性混合，映射回主干隐藏维度 D=${pyD}
        out = self.w_o(merged)                             # [${B}, ${Tq}, ${pyD}]
        return out`;

    return {
      id: 'attn_out_proj',
      name: isGated ? '门控注意力输出投影 (Gate + W_O)' : '注意力输出投影 (W_O)',
      enName: isGated ? 'Gated Output Projection · σ(W_g x) ⊙ Concat(Heads) W_O' : 'Multi-Head Output Projection · Concat(Heads) W_O',
      category: 'attention',
      categoryLabel: '序列混合 / 注意力',
      tagline: isGated
        ? `在 W_O 之前引入输入相关 Sigmoid 门控调制 ${hqSym} 个注意力头输出，再从 ${dInSym} 维投回主干 ${dSym} 维。`
        : `将 ${hqSym} 个并行注意力头的 ${dhSym} 维子空间结果拼接为 ${dInSym} 维，经单次 W_O 线性变换融回主干 ${dSym} 维。`,
      summary: isGated
        ? `${ctx.name} 在注意力加权汇总之后、W_O 输出投影之前插入 Sigmoid 门控分支：由本层归一化状态生成门控系数 σ(W_g x) 并与多头拼接向量逐元素相乘，可在长上下文下动态抑制异常高权重的“注意力汇聚（Attention Sink）”并提升训练稳定性，随后由 W_O 映射回 ${dSym} 维主干。`
        : `${ctx.name} 的 ${hqSym} 个注意力头各自在 ${dhSym} 维子空间内完成上下文聚合，彼此之间尚无信息交互。W_O 矩阵承担“跨头信息融合 + 维度对齐”双重职责${isMLA ? '（在 MLA 结构中将展开的 H_q·d_v 投影回 D）' : ''}，并在张量并行（TP）推理中作为 Row-Parallel 层完成跨卡 All-Reduce 汇总。`,
      formula: isGated
        ? 'y = (Concat(head₁, …, head_Hq) ⊙ σ(x · W_g)) · W_O,   W_O ∈ ℝ^{(Hq·dv) × D}'
        : 'y = Concat(head₁, …, head_Hq) · W_O,   W_O ∈ ℝ^{(Hq·dv) × D}',
      svg: svgFrame(
        ctx, 'attn_out_proj',
        isGated ? 'GATED ATTENTION OUTPUT PROJECTION' : 'ATTENTION OUTPUT PROJECTION (W_O)',
        `Hq=${hqSym} · dv=${dhSym} → D=${dSym}`,
        svgBody,
        isGated ? 'Sigmoid 门控显著削弱 Attention Sink 尖峰，提升长程外推稳定性' : '张量并行切分：Q/K/V 为 Column-Parallel，W_O 为 Row-Parallel（1 次 All-Reduce）'
      ),
      ioSummary: {
        input: `${shp(ctx, B, hqSym, Tq, dhSym)}${isGated ? ` + x ${shp(ctx, B, Tq, dSym)}` : ''}`,
        output: shp(ctx, B, Tq, dSym),
        params: isPos(totalParams) ? `${fParams(ctx, totalParams)} / 层（${fBytes(ctx, totalParams * bytes)}）` : `H_q·d_v·D${isGated ? ' × 2' : ''}`,
        kvOrState: '无持久 KV 状态（激活临时张量 ' + (isPos(dOutIn) ? fBytes(ctx, B * Tq * dOutIn * bytes) : 'B·T·H_q·d_v') + '）',
        flops: isPos(flops) ? `${fFlops(ctx, flops)} / 层` : '2·B·T·(H_q·d_v)·D',
      },
      dataflow,
      codeLang: 'PyTorch',
      codeTitle: `${isGated ? 'GatedAttentionOutProj' : 'AttentionOutProj'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code,
      insights: [
        { label: '显存 / 计算收益', text: isPos(dOutIn) && isPos(D) && dOutIn !== D ? `本模型多头拼接宽度为 ${num(ctx, dOutIn)}（主干 D=${num(ctx, D)}），W_O 矩阵呈非方阵结构，单层参数 ${fParams(ctx, totalParams)}；多头解耦宽度允许在不放大残差流的前提下扩展注意力表达力。` : `单层 W_O 占注意力权重约 ${isGated ? '45%–55%' : '25%–40%'}（在 GQA 模型中因 K/V 压缩，W_Q 与 W_O 合占注意力参数大头），解码阶段主要受权重读取带宽限制。` },
        { label: '架构设计权衡', text: isGated ? '增加 W_g 门控投影会略微提高注意力块参数量，但能有效缓解无偏置 Softmax 产生的 Attention Sink 现象，是新一代长上下文模型稳定训练的关键细节。' : '现代大模型（如 Llama/Qwen/DeepSeek）通常关闭 W_O 偏置项以简化内核融合，并采用按层数缩放的初始化（1/√(2L)）防止深层残差方差爆炸。' },
        { label: '本模型实测特征', text: `${ctx.name} 采用 ${p?.mixer || m?.attention || '多头注意力'}，共 ${hqSym} 个查询头（单头 ${dhSym} 维），W_O 输出精准对齐主干宽度 ${dSym} 维。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: isGated ? 'modern-norm-ffn' : (isMLA ? 'mla' : 'gqa'),
    };
  }

  /* 2. ffn_swiglu: 完整 SwiGLU / 门控前馈网络 (含 GPT-OSS 裁剪变体、归一化门控、稠密前缀 vs 专家维) */
  function ffn_swiglu(ctx) {
    const { m, p, B, Tq, D, dff, dexp, bytes } = ctx;
    const isClipped = Boolean(p?.attentionSink) || p?.ffn === 'SwiGLU 变体';
    const isNormGated = p?.ffn === '归一化门控';
    const isMoE = Boolean(p?.moe || ctx.isV3);
    const effInner = isMoE ? (isPos(dexp) ? dexp : (isPos(dff) ? dff : null)) : (isPos(dff) ? dff : null);
    const denseInner = isPos(p?.inner) ? p.inner : (isPos(dff) ? dff : null);
    const dSym = dVal(ctx, D, 'D');
    const innerSym = dVal(ctx, effInner, isMoE ? 'd_exp' : 'd_ff');

    const paramsOne = isPos(D) && isPos(effInner) ? 3 * D * effInner : null;
    const flopsOne = isPos(D) && isPos(effInner) ? 6 * B * Tq * D * effInner : null;
    const expandRatio = isPos(D) && isPos(effInner) ? (effInner / D).toFixed(2) : '—';

    const actLabel = isClipped ? 'SwiGLU(α=1.7, clip)' : 'SiLU(g)';
    const downLabel = isNormGated ? 'Norm + W_down' : 'W_down 下投影';

    const svgBody =
      sBox(ctx, 18, 102, 92, 48, '归一化输入 x', shp(ctx, B, Tq, dSym), 'slate') +
      sWire('ffn_swiglu', 'M110 126 H144 V78 H172', 'gold') +
      sWire('ffn_swiglu', 'M144 126 V174 H172', 'ink') +
      sBox(ctx, 172, 54, 118, 48, 'W_gate 门控投影', `${dSym} → ${innerSym}`, 'gold') +
      sBox(ctx, 172, 150, 118, 48, 'W_up 上投影', `${dSym} → ${innerSym}`, 'white') +
      sWire('ffn_swiglu', 'M290 78 H328', 'gold') +
      sBox(ctx, 328, 56, 104, 44, actLabel, shp(ctx, B, Tq, innerSym), 'gold') +
      sWire('ffn_swiglu', 'M432 78 H464 V113', 'gold') +
      sWire('ffn_swiglu', 'M290 174 H464 V141', 'ink') +
      sPill(ctx, 378, 174, shp(ctx, B, Tq, innerSym), 'ink') +
      sOp(464, 127, '×', 14, 'gold') +
      sWire('ffn_swiglu', 'M478 127 H514', 'ink') +
      sBox(ctx, 514, 100, 146, 54, downLabel, `${innerSym} → ${dSym}`, 'dark') +
      (isClipped ? sPill(ctx, 380, 114, 'up + 1.0 & clamp', 'red') : '') +
      (isNormGated ? sPill(ctx, 587, 82, '先做 Sub-Norm', 'teal') : '');

    const dataflow = [
      { step: 1, op: '输入分叉', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: `${shp(ctx, B, Tq, dSym)} × 2`, note: '同一份归一化隐藏状态同时送入 Gate 与 Up 两条并行投影支路' },
      { step: 2, op: 'W_gate 门控投影', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, innerSym), outShape: shp(ctx, B, Tq, innerSym), note: `映射至 ${innerSym} 维（倍率 ${expandRatio}×）${isClipped ? '，含偏置并执行上限裁剪' : ''}` },
      { step: 3, op: 'W_up 值扩展投影', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, innerSym), outShape: shp(ctx, B, Tq, innerSym), note: `实战中常与 W_gate 合并为单次 [D, 2·${innerSym}] GEMM 提升算术强度` },
      { step: 4, op: isClipped ? '裁剪 Swish 门控' : 'SiLU 非线性激活', inShape: shp(ctx, B, Tq, innerSym), weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: isClipped ? 'g · σ(1.702 · g) 对门控支路做平滑激活，同时将 up 支路裁剪并加 1 偏置' : 'SiLU(g) = g · σ(g)，平滑可微且在负半轴保留小梯度避免神经元死亡' },
      { step: 5, op: 'Hadamard 逐元素门控 ⊙', inShape: `${shp(ctx, B, Tq, innerSym)} × 2`, weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: '双线性交互使 FFN 能按输入动态开关不同知识通道（常与上一步融合为单核）' },
    ];
    if (isNormGated) {
      dataflow.push({ step: 6, op: '中间特征归一化 (Sub-Norm)', inShape: shp(ctx, B, Tq, innerSym), weightShape: shp(ctx, innerSym), outShape: shp(ctx, B, Tq, innerSym), note: '在下投影压缩维度前重置激活尺度，抑制深层/循环网络中的数值漂移' });
    }
    dataflow.push({ step: dataflow.length + 1, op: 'W_down 下投影回主干', inShape: shp(ctx, B, Tq, innerSym), weightShape: shp(ctx, innerSym, dSym), outShape: shp(ctx, B, Tq, dSym), note: `将高维特征压回主干维度 ${dSym}，送入残差连接` });

    const pyD = isPos(D) ? D : 4096;
    const pyFF = isPos(effInner) ? effInner : 11008;
    const code = isClipped ? `import torch
import torch.nn as nn

class ClippedSwiGLUFFN(nn.Module):
    """${ctx.name} 裁剪偏置型 SwiGLU 变体 (GPT-OSS 风格)"""
    def __init__(
        self,
        d_model: int = ${pyD},
        d_ff: int = ${pyFF},
        alpha: float = 1.702,
        limit: float = 7.0,
    ):
        super().__init__()
        self.alpha = alpha
        self.limit = limit
        self.w_gate = nn.Linear(d_model, d_ff, bias=True)
        self.w_up = nn.Linear(d_model, d_ff, bias=True)
        self.w_down = nn.Linear(d_ff, d_model, bias=True)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        gate = self.w_gate(x).clamp(max=self.limit)             # [${B}, ${Tq}, ${pyFF}]
        up = self.w_up(x).clamp(min=-self.limit, max=self.limit)  # [${B}, ${Tq}, ${pyFF}]
        glu = gate * torch.sigmoid(gate * self.alpha)           # [${B}, ${Tq}, ${pyFF}]
        h = glu * (up + 1.0)                                    # [${B}, ${Tq}, ${pyFF}]
        return self.w_down(h)                                   # [${B}, ${Tq}, ${pyD}]` : `import torch
import torch.nn as nn
import torch.nn.functional as F

class SwiGLUFFN(nn.Module):
    """${ctx.name} ${isNormGated ? '归一化门控前馈' : isMoE ? '单个 SwiGLU 专家前馈' : 'SwiGLU 门控前馈网络'}"""
    def __init__(self, d_model: int = ${pyD}, d_ff: int = ${pyFF}):
        super().__init__()
        # 工程优化：合并 W_gate 与 W_up 减少一次内核启动
        self.gate_up_proj = nn.Linear(d_model, 2 * d_ff, bias=False)
        ${isNormGated ? 'self.mid_norm = nn.RMSNorm(d_ff)\n        ' : ''}self.down_proj = nn.Linear(d_ff, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        gate_up = self.gate_up_proj(x)                     # [${B}, ${Tq}, ${2 * pyFF}]
        gate, up = gate_up.chunk(2, dim=-1)                # 各 [${B}, ${Tq}, ${pyFF}]
        h = F.silu(gate) * up                              # [${B}, ${Tq}, ${pyFF}]
        ${isNormGated ? 'h = self.mid_norm(h)                               # [' + B + ', ' + Tq + ', ' + pyFF + ']\n        ' : ''}out = self.down_proj(h)                            # [${B}, ${Tq}, ${pyD}]
        return out`;

    const denseNote = isMoE && p?.dense
      ? `注意：${ctx.name} 前 ${p.dense} 层为稠密 FFN（中间维 ${num(ctx, denseInner)}），后段 MoE 单个专家中间维为 ${innerSym}。`
      : (p?.innerAfter ? `本模型前后段中间维度不同：前段 ${num(ctx, p.inner)}，后段 ${num(ctx, p.innerAfter)}。` : `${ctx.name} 采用 ${p?.ffn || 'SwiGLU'} 配方，隐藏维 ${dSym} 扩展至 ${innerSym}（${expandRatio}×）。`);

    return {
      id: 'ffn_swiglu',
      name: isClipped ? 'SwiGLU 裁剪变体前馈' : isNormGated ? '归一化门控前馈 (Sub-Norm SwiGLU)' : isMoE ? 'SwiGLU 专家前馈单元' : 'SwiGLU 门控前馈网络',
      enName: isClipped ? 'Clipped & Biased SwiGLU Variant' : isNormGated ? 'Sub-Normalized Gated FFN' : 'SwiGLU Feed-Forward Network · W_down(SiLU(W_gate x) ⊙ W_up x)',
      category: 'ffn',
      categoryLabel: '前馈网络 (FFN)',
      tagline: `三矩阵门控前馈（${dSym} → ${innerSym} → ${dSym}），承担大模型主要的事实知识存储与非线性特征变换。`,
      summary: `${ctx.name} 使用 ${isClipped ? '带线性支路偏移与幅值裁剪的 SwiGLU 变体' : isNormGated ? '在门控乘积后额外插入归一化的门控前馈' : '经典三矩阵 SwiGLU 架构'}：先通过 W_gate 与 W_up 将特征并行映射到 ${innerSym} 维，再由非线性门控逐元素筛选有效通道，最后经 W_down 投回 ${dSym} 维。${denseNote}`,
      formula: isClipped
        ? 'FFN(x) = W_down( [clamp(W_g x + b_g) · σ(1.702·clamp(W_g x + b_g))] ⊙ [clamp(W_u x + b_u) + 1] ) + b_d'
        : isNormGated
          ? 'FFN(x) = W_down( Norm( SiLU(x W_gate) ⊙ (x W_up) ) )'
          : 'FFN(x) = ( SiLU(x W_gate) ⊙ (x W_up) ) · W_down,   SiLU(z) = z / (1 + e⁻ᶻ)',
      svg: svgFrame(
        ctx, 'ffn_swiglu',
        isClipped ? 'CLIPPED SWIGLU FFN MICRO-ARCHITECTURE' : isNormGated ? 'SUB-NORM GATED FFN MICRO-ARCHITECTURE' : 'SWIGLU FFN MICRO-ARCHITECTURE',
        `D=${dSym} · ${isMoE ? 'd_exp' : 'd_ff'}=${innerSym} (${expandRatio}×)`,
        svgBody,
        isMoE ? (p?.dense ? `前 ${p.dense} 层稠密 FFN 中间维=${num(ctx, denseInner)}；MoE 单专家中间维=${innerSym}` : `MoE 单专家参数=${isPos(paramsOne) ? fParams(ctx, paramsOne) : '3·D·d_exp'}，由路由器稀疏激活`) : `三矩阵结构：同等参数预算下将传统 4D 宽度收敛至 ≈ 8/3·D 换取门控表达力`
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, dSym),
        output: shp(ctx, B, Tq, dSym),
        params: isPos(paramsOne) ? `${fParams(ctx, paramsOne)} / ${isMoE ? '单个专家' : '层'}（${fBytes(ctx, paramsOne * bytes)}）` : '3 · D · d_ff',
        kvOrState: '无 KV 缓存（前向峰值激活 ' + (isPos(effInner) ? fBytes(ctx, B * Tq * 2 * effInner * bytes) : '2·B·T·d_ff') + '）',
        flops: isPos(flopsOne) ? `${fFlops(ctx, flopsOne)} / ${isMoE ? '单个专家' : '层'}` : '6 · B · T · D · d_ff',
      },
      dataflow,
      codeLang: 'PyTorch',
      codeTitle: `${isClipped ? 'ClippedSwiGLUFFN' : 'SwiGLUFFN'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code,
      insights: [
        { label: '显存 / 计算收益', text: `在标准稠密模型中，FFN 占据约 2/3 的总参数量与前向算力；合并 W_gate/W_up 为单次 [D, 2·${innerSym}] GEMM 并融合 SiLU×Mul 内核可降低 ~30% HBM 访存。` },
        { label: '架构设计权衡', text: isClipped ? 'GPT-OSS 在 SwiGLU 中加入幅值裁剪（clamp）与 +1 偏置，专门抑制超低精度（MXFP4/FP8）训练与推理时的异常激活尖峰。' : '相比传统 2 矩阵 GELU MLP，SwiGLU 多出 1 个门控矩阵，因此在固定参数预算下常将 d_ff 从 4D 调至 ~2.67D–3.5D，以门控乘性交互显著降低困惑度。' },
        { label: '本模型实测特征', text: denseNote },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'modern-norm-ffn',
    };
  }

  /* 3. ffn_geglu_gelu: 非 SwiGLU 前馈族 (GeGLU / GELU 2矩阵 / ReLU² / SiTU / PolyNorm 专家) */
  function ffn_geglu_gelu(ctx) {
    const { p, B, Tq, D, dff, dexp, bytes } = ctx;
    const ffnKind = p?.ffn || 'GeGLU';
    const isGelu2 = ffnKind === 'GELU';
    const isRelu2 = ffnKind === 'ReLU²';
    const isSitu = ffnKind === 'SiTU';
    const isPoly = ffnKind === 'PolyNorm 专家';
    const isTwoMatrix = isGelu2 || isRelu2 || isPoly;
    const isMoE = Boolean(p?.moe);

    const effInner = isMoE ? (isPos(dexp) ? dexp : (isPos(dff) ? dff : null)) : (isPos(dff) ? dff : null);
    const dSym = dVal(ctx, D, 'D');
    const innerSym = dVal(ctx, effInner, isMoE ? 'd_exp' : 'd_ff');
    const matCnt = isTwoMatrix ? 2 : 3;
    const paramsOne = isPos(D) && isPos(effInner) ? matCnt * D * effInner : null;
    const flopsOne = isPos(D) && isPos(effInner) ? 2 * matCnt * B * Tq * D * effInner : null;
    const ratio = isPos(D) && isPos(effInner) ? (effInner / D).toFixed(2) : '—';

    const actName = isGelu2 ? 'GELU(tanh)' : isRelu2 ? 'ReLU²(x)' : isSitu ? 'SiTU 门控' : isPoly ? 'PolyNorm 多项式' : 'GELU_tanh';

    const svgBody = isTwoMatrix
      ? (
        sBox(ctx, 20, 100, 112, 50, '归一化输入 x', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('ffn_geglu_gelu', 'M132 125 H180', 'ink') +
        sBox(ctx, 180, 98, 128, 54, 'W_up 线性扩展', `${dSym} → ${innerSym}`, 'white') +
        sWire('ffn_geglu_gelu', 'M308 125 H354', 'gold') +
        sPill(ctx, 331, 103, innerSym, 'gold') +
        sBox(ctx, 354, 98, 126, 54, actName, shp(ctx, B, Tq, innerSym), 'gold') +
        sWire('ffn_geglu_gelu', 'M480 125 H524', 'ink') +
        sBox(ctx, 524, 98, 134, 54, 'W_down 输出投影', `${innerSym} → ${dSym}`, 'dark') +
        `<text x="340" y="186" text-anchor="middle" font-size="10" fill="${PAL.muted}">${esc(ctx, isRelu2 ? '双矩阵 ReLU² 产生 85%+ 极高激活稀疏性，硬件计算与带宽双省' : isPoly ? 'PolyNorm 以可学习三次多项式替代传统逐元素非线性' : `经典双矩阵 MLP：仅 2 组权重矩阵，扩展倍率 ${ratio}×`)}</text>`
      )
      : (
        sBox(ctx, 18, 102, 92, 48, '归一化输入 x', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('ffn_geglu_gelu', 'M110 126 H144 V78 H172', 'gold') +
        sWire('ffn_geglu_gelu', 'M144 126 V174 H172', 'ink') +
        sBox(ctx, 172, 54, 120, 48, 'W_gate 门控投影', `${dSym} → ${innerSym}`, 'gold') +
        sBox(ctx, 172, 150, 120, 48, 'W_up 值投影', `${dSym} → ${innerSym}`, 'white') +
        sWire('ffn_geglu_gelu', 'M292 78 H330', 'gold') +
        sBox(ctx, 330, 56, 102, 44, actName, shp(ctx, B, Tq, innerSym), 'gold') +
        sWire('ffn_geglu_gelu', 'M432 78 H466 V113', 'gold') +
        sWire('ffn_geglu_gelu', 'M292 174 H466 V141', 'ink') +
        sPill(ctx, 380, 174, shp(ctx, B, Tq, innerSym), 'ink') +
        sOp(466, 127, '×', 14, 'gold') +
        sWire('ffn_geglu_gelu', 'M480 127 H516', 'ink') +
        sBox(ctx, 516, 100, 144, 54, 'W_down 下投影', `${innerSym} → ${dSym}`, 'dark')
      );

    const dataflow = isTwoMatrix ? [
      { step: 1, op: '输入隐藏状态', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: `来自前置 ${p?.norm || 'Norm'} 的特征向量` },
      { step: 2, op: '线性扩展 (fc_in / W_up)', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, innerSym), outShape: shp(ctx, B, Tq, innerSym), note: `单次矩阵乘将宽度放大 ${ratio}×（双矩阵结构无需额外门控投影）` },
      { step: 3, op: `${actName} 非线性变换`, inShape: shp(ctx, B, Tq, innerSym), weightShape: isPoly ? shp(ctx, 4) : '—', outShape: shp(ctx, B, Tq, innerSym), note: isRelu2 ? 'max(0, z)² 在负半轴完全置零，构造天然稀疏激活' : isPoly ? '以分段归一化多项式组合增强非线性拟合能力' : '平滑高斯误差线性单元（GPT-2/3 经典配置）' },
      { step: 4, op: 'W_down 输出压缩', inShape: shp(ctx, B, Tq, innerSym), weightShape: shp(ctx, innerSym, dSym), outShape: shp(ctx, B, Tq, dSym), note: `将 ${innerSym} 维投回主干维度 ${dSym}` },
      { step: 5, op: '残差流汇合', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: isGelu2 ? 'GPT-2/3 含 Dropout 与残差直加' : '交由残差连接或 MoE 加权汇总' },
    ] : [
      { step: 1, op: '双路输入分叉', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: `${shp(ctx, B, Tq, dSym)} × 2`, note: '同步送入 Gate 与 Up 两条线性分支' },
      { step: 2, op: 'W_gate 门控投影', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, innerSym), outShape: shp(ctx, B, Tq, innerSym), note: `扩展至 ${innerSym} 维（${ratio}×）` },
      { step: 3, op: 'W_up 值扩展投影', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, innerSym), outShape: shp(ctx, B, Tq, innerSym), note: '提供线性特征通路，保留未饱和梯度流' },
      { step: 4, op: `${actName} 门控激活`, inShape: shp(ctx, B, Tq, innerSym), weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: isSitu ? 'SiTU 门控非线性激活，兼顾平滑梯度与高维 MoE 专家稀疏表达' : 'Gemma 全系默认采用 tanh 近似 GELU（F.gelu(g, approximate="tanh")）' },
      { step: 5, op: '逐元素门控相乘 ⊙', inShape: `${shp(ctx, B, Tq, innerSym)} × 2`, weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: '门控筛选有效神经元通道' },
      { step: 6, op: 'W_down 下投影', inShape: shp(ctx, B, Tq, innerSym), weightShape: shp(ctx, innerSym, dSym), outShape: shp(ctx, B, Tq, dSym), note: `投回主干维度 ${dSym}${p?.stack === 'sandwich' ? '，随后进入后置 RMSNorm' : ''}` },
    ];

    const pyD = isPos(D) ? D : 4096;
    const pyFF = isPos(effInner) ? effInner : pyD * 4;
    const code = isRelu2 ? `import torch
import torch.nn as nn
import torch.nn.functional as F

class SquaredReLUFFN(nn.Module):
    """${ctx.name} ReLU² 双矩阵高稀疏前馈网络"""
    def __init__(self, d_model: int = ${pyD}, d_ff: int = ${pyFF}):
        super().__init__()
        self.up_proj = nn.Linear(d_model, d_ff, bias=False)
        self.down_proj = nn.Linear(d_ff, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        h = self.up_proj(x)                # [${B}, ${Tq}, ${pyFF}]
        # ReLU² 产生 >85% 零激活，天然友好于稀疏 GEMM 加速
        h = F.relu(h).square()             # [${B}, ${Tq}, ${pyFF}]
        out = self.down_proj(h)            # [${B}, ${Tq}, ${pyD}]
        return out` : isGelu2 ? `import torch
import torch.nn as nn
import torch.nn.functional as F

class ClassicGELUMLP(nn.Module):
    """${ctx.name} 经典双矩阵 GELU 前馈网络 (4×D 扩展)"""
    def __init__(self, d_model: int = ${pyD}, d_ff: int = ${pyFF}, dropout: float = 0.0):
        super().__init__()
        self.c_fc = nn.Linear(d_model, d_ff, bias=True)
        self.c_proj = nn.Linear(d_ff, d_model, bias=True)
        self.drop = nn.Dropout(dropout)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        h = self.c_fc(x)                                   # [${B}, ${Tq}, ${pyFF}]
        h = F.gelu(h, approximate="tanh")                  # [${B}, ${Tq}, ${pyFF}]
        out = self.drop(self.c_proj(h))                    # [${B}, ${Tq}, ${pyD}]
        return out` : isPoly ? `import torch
import torch.nn as nn

class PolyNormExpertFFN(nn.Module):
    """${ctx.name} PolyNorm 多项式归一化专家前馈"""
    def __init__(self, d_model: int = ${pyD}, d_ff: int = ${pyFF}, eps: float = 1e-6):
        super().__init__()
        self.up_proj = nn.Linear(d_model, d_ff, bias=False)
        self.poly_w = nn.Parameter(torch.tensor([1.0, 0.0, 0.0]))
        self.poly_b = nn.Parameter(torch.zeros(1))
        self.eps = eps
        self.down_proj = nn.Linear(d_ff, d_model, bias=False)

    def _rms(self, t: torch.Tensor) -> torch.Tensor:
        return t * torch.rsqrt(t.pow(2).mean(dim=-1, keepdim=True) + self.eps)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        u = self.up_proj(x)                                # [${B}, ${Tq}, ${pyFF}]
        # 多项式基归一化混合：w1·RMS(u³) + w2·RMS(u²) + w3·RMS(u) + b
        h = (self.poly_w[0] * self._rms(u.pow(3))
             + self.poly_w[1] * self._rms(u.pow(2))
             + self.poly_w[2] * self._rms(u) + self.poly_b)  # [${B}, ${Tq}, ${pyFF}]
        return self.down_proj(h)                           # [${B}, ${Tq}, ${pyD}]` : `import torch
import torch.nn as nn
import torch.nn.functional as F

class ${isSitu ? 'SiTUGatedFFN' : 'GeGLUFFN'}(nn.Module):
    """${ctx.name} ${isSitu ? 'SiTU 门控专家前馈' : 'GeGLU 门控前馈网络 (Gemma 配方)'}"""
    def __init__(self, d_model: int = ${pyD}, d_ff: int = ${pyFF}):
        super().__init__()
        self.gate_proj = nn.Linear(d_model, d_ff, bias=False)
        self.up_proj = nn.Linear(d_model, d_ff, bias=False)
        self.down_proj = nn.Linear(d_ff, d_model, bias=False)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        gate = self.gate_proj(x)                           # [${B}, ${Tq}, ${pyFF}]
        up = self.up_proj(x)                               # [${B}, ${Tq}, ${pyFF}]
        # ${isSitu ? 'SiTU 门控非线性激活与值支路相乘' : '使用 tanh 近似 GELU 与上投影逐元素门控'}
        act = ${isSitu ? 'F.silu(gate)' : 'F.gelu(gate, approximate="tanh")'}          # [${B}, ${Tq}, ${pyFF}]
        out = self.down_proj(act * up)                     # [${B}, ${Tq}, ${pyD}]
        return out`;

    return {
      id: 'ffn_geglu_gelu',
      name: isGelu2 ? '经典 GELU 前馈网络 (MLP)' : isRelu2 ? 'ReLU² 高稀疏前馈网络' : isSitu ? 'SiTU 门控前馈模块' : isPoly ? 'PolyNorm 多项式专家前馈' : 'GeGLU 门控前馈网络',
      enName: isGelu2 ? 'Classic 2-Matrix GELU MLP' : isRelu2 ? 'Squared-ReLU 2-Matrix FFN' : isSitu ? 'SiTU Gated Expert FFN' : isPoly ? 'PolyNorm Polynomial Expert FFN' : 'GeGLU Feed-Forward Network · W_down(GELU(W_gate x) ⊙ W_up x)',
      category: 'ffn',
      categoryLabel: '前馈网络 (FFN)',
      tagline: isTwoMatrix
        ? `双矩阵 ${ffnKind} 前馈（${dSym} → ${innerSym} → ${dSym}，${ratio}× 扩展），较三矩阵门控结构更省参数与算子融合开销。`
        : `三矩阵 ${ffnKind} 门控前馈（${dSym} → ${innerSym} → ${dSym}），以平滑非线性门控提升深层特征选择能力。`,
      summary: isGelu2
        ? `${ctx.name} 保留初代 Transformer 解码器的经典双矩阵 MLP：先以 4× 宽度的线性扩展层将 ${dSym} 维展开至 ${innerSym} 维，经 GELU 激活后直接由输出投影压回 ${dSym} 维。它构成了现代 SwiGLU/GeGLU 演进的历史参照基线。`
        : isRelu2
          ? `${ctx.name} 采用双矩阵 ReLU²（Squared ReLU）激活，舍弃额外门控矩阵并将隐藏维度放大至 ${innerSym} 维（${ratio}×）。ReLU² 在负半轴严格归零、正半轴二次放大的特性，使其激活稀疏度可达 85%–90%，非常适合端侧低算力推理。`
          : isPoly
            ? `${ctx.name} 在 MoE 专家中采用 PolyNorm 多项式归一化前馈，利用归一化高阶多项式基函数替代常规激活函数，在超细粒度专家中维持梯度稳定与非线性表达力。`
            : `${ctx.name} 采用 ${ffnKind} 门控前馈：并行执行门控投影与上投影（中间维 ${innerSym}），经 ${actName} 逐元素调制后下投影回 ${dSym} 维${p?.innerAfter ? `（后段层进一步扩宽至 ${num(ctx, p.innerAfter)} 维）` : ''}。`,
      formula: isGelu2
        ? 'FFN(x) = W₂ · GELU(x W₁ + b₁) + b₂,   GELU(z) ≈ 0.5z(1 + tanh(√(2/π)(z + 0.044715z³)))'
        : isRelu2
          ? 'FFN(x) = W_down · (max(0, x W_up))²'
          : isPoly
            ? 'FFN(x) = W_down · (w₁·RMS(u³) + w₂·RMS(u²) + w₃·RMS(u) + b),   u = x W_up'
            : `FFN(x) = ( ${isSitu ? 'SiTU' : 'GELU_tanh'}(x W_gate) ⊙ (x W_up) ) · W_down`,
      svg: svgFrame(
        ctx, 'ffn_geglu_gelu',
        `${ffnKind.toUpperCase()} FFN MICRO-ARCHITECTURE`,
        `${matCnt} 矩阵 · D=${dSym} → ${innerSym} (${ratio}×)`,
        svgBody,
        p?.innerAfter ? `变宽设计：前段中间维 ${num(ctx, p.inner)}，后段中间维 ${num(ctx, p.innerAfter)}` : `${matCnt} 组权重矩阵 · 参数量 ${isPos(paramsOne) ? fParams(ctx, paramsOne) : `${matCnt}·D·d_ff`}`
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, dSym),
        output: shp(ctx, B, Tq, dSym),
        params: isPos(paramsOne) ? `${fParams(ctx, paramsOne)} / ${isMoE ? '单个专家' : '层'}（${fBytes(ctx, paramsOne * bytes)}）` : `${matCnt} · D · d_ff`,
        kvOrState: '无 KV 缓存（中间激活 ' + (isPos(effInner) ? fBytes(ctx, B * Tq * (isTwoMatrix ? 1 : 2) * effInner * bytes) : 'B·T·d_ff') + '）',
        flops: isPos(flopsOne) ? `${fFlops(ctx, flopsOne)} / ${isMoE ? '单个专家' : '层'}` : `${2 * matCnt} · B · T · D · d_ff`,
      },
      dataflow,
      codeLang: 'PyTorch',
      codeTitle: `${isRelu2 ? 'SquaredReLUFFN' : isGelu2 ? 'ClassicGELUMLP' : isPoly ? 'PolyNormExpertFFN' : isSitu ? 'SiTUGatedFFN' : 'GeGLUFFN'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code,
      insights: [
        { label: '显存 / 计算收益', text: isTwoMatrix ? `双矩阵设计比同宽三矩阵门控节省 33% FFN 权重显存与 GEMM 算力，且前向仅需缓存单份 ${innerSym} 维中间激活。` : `GeGLU/SiTU 以 3 矩阵换取乘性交互；Google Gemma 系列在保持较高扩展倍率（${ratio}×）的同时配套夹心归一化稳住输出幅度。` },
        { label: '架构设计权衡', text: isRelu2 ? 'ReLU² 在同等激活参数下拥有极高的零元素比例，有利于结构化剪枝与稀疏推理内核，但在极小模型上需要更谨慎的学习率预热。' : isGelu2 ? 'GPT-2/3 证明了 4D 双矩阵 GELU 的通用缩放律，但后续实验表明门控线性单元（GLU 家族）在同等算力下具有更低验证集 Loss。' : 'GeGLU 与 SwiGLU 在大规模预训练上的收敛曲线非常接近，厂商选择多取决于 TPU/GPU 内核库成熟度与家族代码延续性。' },
        { label: '本模型实测特征', text: `${ctx.name} 的 FFN 配方为「${ffnKind}」，单模块宽度 ${dSym} → ${innerSym}${p?.stack === 'sandwich' ? '，并配合前后双侧 RMSNorm 约束残差幅度' : ''}。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'transformer',
    };
  }

  /* 4. ffn_gate_up_proj: 细粒度算子 — 门控投影 / 上投影 / 线性扩展 */
  function ffn_gate_up_proj(ctx) {
    const { p, B, Tq, D, dff, dexp, bytes } = ctx;
    const isTwo = p?.ffn === 'GELU' || p?.ffn === 'ReLU²';
    const isMoE = Boolean(p?.moe || ctx.isV3);
    const effInner = isMoE ? (isPos(dexp) ? dexp : (isPos(dff) ? dff : null)) : (isPos(dff) ? dff : null);
    const dSym = dVal(ctx, D, 'D');
    const innerSym = dVal(ctx, effInner, isMoE ? 'd_exp' : 'd_ff');
    const fusedOut = isPos(effInner) ? (isTwo ? effInner : 2 * effInner) : (isTwo ? innerSym : `2·${innerSym}`);
    const params = isPos(D) && isPos(effInner) ? (isTwo ? 1 : 2) * D * effInner : null;
    const flops = isPos(D) && isPos(effInner) ? (isTwo ? 2 : 4) * B * Tq * D * effInner : null;
    const actMem = isPos(effInner) ? B * Tq * (isTwo ? 1 : 2) * effInner * bytes : null;

    const svgBody = isTwo
      ? (
        sBox(ctx, 26, 98, 126, 52, '归一化输入 x', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('ffn_gate_up_proj', 'M152 124 H228', 'ink') +
        sPill(ctx, 190, 102, shp(ctx, B, Tq, dSym), 'ink') +
        sBox(ctx, 228, 92, 188, 64, 'W_up 线性扩展 GEMM', `Weight ${shp(ctx, dSym, innerSym)}`, 'gold') +
        sWire('ffn_gate_up_proj', 'M416 124 H496', 'gold') +
        sPill(ctx, 456, 102, shp(ctx, B, Tq, innerSym), 'gold') +
        sBox(ctx, 496, 98, 154, 52, '送入激活函数', `${p?.ffn || 'GELU'} 通道`, 'white')
      )
      : (
        sBox(ctx, 20, 100, 114, 52, '归一化输入 x', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('ffn_gate_up_proj', 'M134 126 H184', 'ink') +
        sBox(ctx, 184, 86, 166, 80, '融合 GEMM: W_gate_up', `Weight [${dSym}, ${fusedOut}]`, 'gold') +
        sWire('ffn_gate_up_proj', 'M350 126 H398', 'gold') +
        sBox(ctx, 398, 104, 78, 44, 'chunk(2)', 'dim=-1', 'white') +
        sWire('ffn_gate_up_proj', 'M476 116 H510 V80 H532', 'gold') +
        sWire('ffn_gate_up_proj', 'M476 136 H510 V172 H532', 'ink') +
        sBox(ctx, 532, 56, 128, 48, 'Gate 门控支路', shp(ctx, B, Tq, innerSym), 'gold') +
        sBox(ctx, 532, 148, 128, 48, 'Up 值扩展支路', shp(ctx, B, Tq, innerSym), 'white') +
        sPill(ctx, 374, 152, `[.., ${fusedOut}]`, 'gold')
      );

    const pyD = isPos(D) ? D : 4096;
    const pyFF = isPos(effInner) ? effInner : 11008;

    return {
        id: 'ffn_gate_up_proj',
        name: isTwo ? 'FFN 线性扩展投影 (W_up)' : 'FFN 门控与上投影 (W_gate / W_up)',
        enName: isTwo ? 'FFN Up-Expansion Linear · x W_up' : 'Fused Gate & Up Projection · [x W_gate, x W_up]',
        category: 'ffn',
        categoryLabel: '前馈网络 (FFN)',
        tagline: isTwo
          ? `将 ${dSym} 维隐藏向量单步线性升维至 ${innerSym} 维，为后续非线性激活提供高维特征空间。`
          : `将 ${dSym} 维输入同时投影为 Gate 与 Up 两条 ${innerSym} 维支路；推理引擎常合并为单次 [${dSym}, ${fusedOut}] 融合 GEMM。`,
        summary: isTwo
          ? `在双矩阵 ${p?.ffn} 前馈中，线性扩展层执行一次高算术强度的矩阵乘法，将特征维度升至 ${innerSym} 维。张量并行（TP）下按输出列切分（Column-Parallel），无需前向通信。`
          : `逻辑上分为独立的「门控投影 W_gate」与「上投影 W_up」，均读取完全相同的输入张量 x。vLLM、SGLang 与 Megatron-LM 均将二者权重沿输出维拼接为单个 [${dSym}, ${fusedOut}] 矩阵：一次读取 x、完成双路计算，将输入访存减半并提升 Tensor Core 利用率。`,
        formula: isTwo
          ? 'u = x · W_up (+ b),   W_up ∈ ℝ^{D × d_ff}'
          : '[g, u] = split( x · [W_gate ‖ W_up] ),   W_gate_up ∈ ℝ^{D × 2·d_ff}',
        svg: svgFrame(
          ctx, 'ffn_gate_up_proj',
          isTwo ? 'FFN UP-EXPANSION LINEAR OPERATOR' : 'FUSED GATE & UP PROJECTION OPERATOR',
          `输入 ${dSym} → 输出 ${fusedOut}`,
          svgBody,
          `预填充峰值激活显存：${isPos(actMem) ? fBytes(ctx, actMem) : 'B·T·2·d_ff·bytes'}（常为训练显存与重计算第一瓶颈）`
        ),
        ioSummary: {
          input: shp(ctx, B, Tq, dSym),
          output: isTwo ? shp(ctx, B, Tq, innerSym) : `Gate ${shp(ctx, B, Tq, innerSym)} + Up ${shp(ctx, B, Tq, innerSym)}`,
          params: isPos(params) ? `${fParams(ctx, params)}（${fBytes(ctx, params * bytes)}）` : `${isTwo ? 1 : 2}·D·d_ff`,
          kvOrState: `临时激活占用 ${isPos(actMem) ? fBytes(ctx, actMem) : '随序列线性增长'}`,
          flops: isPos(flops) ? fFlops(ctx, flops) : `${isTwo ? 2 : 4}·B·T·D·d_ff`,
        },
        dataflow: [
          { step: 1, op: '读取归一化激活 x', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: '加载进入 GPU SRAM / Shared Memory，仅需读一次即可复用' },
          { step: 2, op: isTwo ? '单路扩展 GEMM' : '融合 Gate+Up GEMM', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, fusedOut), outShape: shp(ctx, B, Tq, fusedOut), note: isTwo ? '计算 x W_up' : '单次大矩阵乘同时产出 Gate 与 Up，减少内核启动延迟' },
          { step: 3, op: isTwo ? '偏置加法 (可选)' : '末维切分 chunk(2)', inShape: shp(ctx, B, Tq, fusedOut), weightShape: '—', outShape: isTwo ? shp(ctx, B, Tq, innerSym) : `${shp(ctx, B, Tq, innerSym)} × 2`, note: isTwo ? '经典 GPT-2/3 附加偏置项，现代模型多省略' : '零拷贝视图切分（view/stride）分离门控与值支路' },
          { step: 4, op: 'TP 列并行布局', inShape: shp(ctx, B, Tq, fusedOut), weightShape: `本地 [D, ${fusedOut}/TP]`, outShape: shp(ctx, B, Tq, `${fusedOut}/TP`), note: '各卡独立计算各自通道分片，此处零跨卡通信' },
          { step: 5, op: '交付非线性算子', inShape: isTwo ? shp(ctx, B, Tq, innerSym) : `${shp(ctx, B, Tq, innerSym)} × 2`, weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: '紧接逐元素激活与门控乘法（通常在显存写回前直接融合）' },
        ],
        codeLang: 'PyTorch',
        codeTitle: `${isTwo ? 'FFNUpProj' : 'FusedGateUpProj'} (nn.Module) — 已注入 ${ctx.name} 超参`,
        code: isTwo ? `import torch
import torch.nn as nn

class FFNUpProj(nn.Module):
    """${ctx.name} 线性扩展投影 W_up (Column-Parallel 友好)"""
    def __init__(
        self,
        d_model: int = ${pyD},
        d_ff: int = ${pyFF},
        bias: bool = ${p?.ffn === 'GELU' ? 'True' : 'False'},
    ):
        super().__init__()
        self.d_model = d_model
        self.d_ff = d_ff
        # 张量并行下按输出列切分，前向零跨卡通信
        self.up_proj = nn.Linear(d_model, d_ff, bias=bias)

    @property
    def weight_bytes_bf16(self) -> int:
        return self.d_model * self.d_ff * 2

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        assert x.shape[-1] == self.d_model, "输入特征维必须对齐 d_model"
        u = self.up_proj(x)                                # [${B}, ${Tq}, ${pyFF}]
        return u                                           # [${B}, ${Tq}, ${pyFF}]` : `import torch
import torch.nn as nn

class FusedGateUpProj(nn.Module):
    """${ctx.name} 融合门控投影 + 上投影 (单次 GEMM + Column-Parallel)"""
    def __init__(
        self,
        d_model: int = ${pyD},
        d_ff: int = ${pyFF},
        bias: bool = False,
    ):
        super().__init__()
        self.d_model = d_model
        self.d_ff = d_ff
        # 将 W_gate 与 W_up 沿输出维拼接为单块矩阵，x 仅读取一次即算完两路
        self.gate_up = nn.Linear(d_model, 2 * d_ff, bias=bias)

    def peak_activation_bytes(self, batch: int = ${B}, seq: int = ${Tq}, elem_bytes: int = ${bytes}) -> int:
        # Prefill 阶段该输出张量常是显存与激活重计算首要瓶颈
        return batch * seq * (2 * self.d_ff) * elem_bytes

    def forward(self, x: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        # x:    [${B}, ${Tq}, ${pyD}]
        proj = self.gate_up(x)                             # [${B}, ${Tq}, ${2 * pyFF}]
        # 零拷贝视图切分，分离门控支路与线性值支路
        gate, up = proj.chunk(2, dim=-1)                   # 各 [${B}, ${Tq}, ${pyFF}]
        return gate, up`,
        insights: [
          { label: '显存 / 计算收益', text: `融合 W_gate 与 W_up 将小批解码阶段的访存请求减半；在 Prefill 长序列阶段，输出张量占 ${isPos(actMem) ? fBytes(ctx, actMem) : '2·B·T·d_ff·bytes'}，是激活重计算的首要目标。` },
          { label: '架构设计权衡', text: '与注意力不同，FFN 的 Gate/Up 投影完全逐 Token 独立，无序列间依赖，因此极易通过大批量矩阵乘打满 GPU Tensor Core 算力峰值。' },
          { label: '本模型实测特征', text: `${ctx.name} 中每条支路展开至 ${innerSym} 维${isMoE ? '（每个入选 MoE 专家独立拥有一对 W_gate/W_up）' : '（稠密层全量执行）'}。` },
        ],
        sourceUrl: srcUrl(ctx),
        techId: 'transformer',
      };
  }

  /* 5. ffn_activation: 细粒度算子 — SiLU / GELU / ReLU² 非线性激活与逐元素门控乘 × */
  function ffn_activation(ctx) {
    const { p, B, Tq, dff, dexp, bytes } = ctx;
    const isMoE = Boolean(p?.moe || ctx.isV3);
    const effInner = isMoE ? (isPos(dexp) ? dexp : (isPos(dff) ? dff : null)) : (isPos(dff) ? dff : null);
    const innerSym = dVal(ctx, effInner, isMoE ? 'd_exp' : 'd_ff');
    const isGelu = p?.ffn === 'GeGLU' || p?.ffn === 'GELU';
    const isRelu2 = p?.ffn === 'ReLU²';
    const isTwo = p?.ffn === 'GELU' || isRelu2;
    const isClipped = Boolean(p?.attentionSink) || p?.ffn === 'SwiGLU 变体';
    const actTag = isRelu2 ? 'ReLU²' : isGelu ? 'GELU' : isClipped ? 'Swish-Clip' : 'SiLU';

    const elems = isPos(effInner) ? B * Tq * effInner : null;
    const rwBytes = isPos(elems) ? elems * (isTwo ? 2 : 3) * bytes : null; // fused: read 2, write 1 (or read 1, write 1)
    const unfusedBytes = isPos(elems) ? elems * (isTwo ? 2 : 5) * bytes : null;

    // Mini activation curve drawn cleanly inside a 112x60 coordinate box (x:210..322, y:56..116)
    const curvePath = isRelu2
      ? 'M222 104 H266 Q290 104 312 64'
      : isGelu
        ? 'M222 102 C245 102 254 107 266 96 C280 82 296 72 312 62'
        : 'M222 102 C244 102 254 108 266 95 C280 81 296 71 312 62';

    const svgBody = isTwo
      ? (
        sBox(ctx, 24, 96, 134, 54, '线性扩展输出 u', shp(ctx, B, Tq, innerSym), 'white') +
        sWire('ffn_activation', 'M158 123 H216', 'gold') +
        `<rect x="216" y="58" width="160" height="128" rx="10" fill="${PAL.goldTint}" stroke="${PAL.goldRule}" stroke-width="1.4"/>` +
        `<text x="296" y="76" text-anchor="middle" font-size="11.5" font-weight="700" fill="${PAL.gold}">${esc(ctx, `${actTag} 逐元素非线性`)}</text>` +
        `<line x1="234" y1="138" x2="358" y2="138" stroke="#c8bc9d" stroke-width="1"/>` +
        `<line x1="296" y1="88" x2="296" y2="164" stroke="#c8bc9d" stroke-width="1"/>` +
        `<path d="${isRelu2 ? 'M236 138 H296 Q326 138 354 92' : 'M236 138 C264 138 278 145 296 130 C316 113 335 100 354 90'}" fill="none" stroke="${PAL.gold}" stroke-width="2.2"/>` +
        `<text x="296" y="176" text-anchor="middle" font-size="9.2" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" fill="#6f5321">${esc(ctx, isRelu2 ? 'max(0, u)² · 极高稀疏' : '0.5u(1 + tanh(...))')}</text>` +
        sWire('ffn_activation', 'M376 123 H466', 'ink') +
        sPill(ctx, 421, 101, shp(ctx, B, Tq, innerSym), 'ink') +
        sBox(ctx, 466, 96, 186, 54, '激活隐藏态 h → W_down', `访存 ${isPos(rwBytes) ? fBytes(ctx, rwBytes) : '2·B·T·d_ff'}`, 'dark')
      )
      : (
        sBox(ctx, 18, 56, 134, 48, 'Gate 门控输出 g', shp(ctx, B, Tq, innerSym), 'gold') +
        sBox(ctx, 18, 152, 134, 48, 'Up 值扩展输出 u', shp(ctx, B, Tq, innerSym), 'white') +
        sWire('ffn_activation', 'M152 80 H206', 'gold') +
        `<rect x="206" y="48" width="122" height="78" rx="9" fill="${PAL.goldTint}" stroke="${PAL.goldRule}" stroke-width="1.4"/>` +
        `<text x="267" y="64" text-anchor="middle" font-size="11" font-weight="700" fill="${PAL.gold}">${esc(ctx, `${actTag}(g)`)}</text>` +
        `<line x1="220" y1="104" x2="314" y2="104" stroke="#d0c29e" stroke-width="0.9"/>` +
        `<line x1="266" y1="70" x2="266" y2="114" stroke="#d0c29e" stroke-width="0.9"/>` +
        `<path d="${curvePath}" fill="none" stroke="${PAL.gold}" stroke-width="2.1"/>` +
        sWire('ffn_activation', 'M328 87 H394 V114', 'gold') +
        sWire('ffn_activation', 'M152 176 H394 V142', 'ink') +
        sPill(ctx, 274, 176, '线性直通 u', 'ink') +
        sOp(394, 128, '×', 14, 'gold') +
        `<rect x="196" y="40" width="232" height="162" rx="12" fill="none" stroke="${PAL.tealRule}" stroke-width="1.2" stroke-dasharray="4 3"/>` +
        `<text x="312" y="216" text-anchor="middle" font-size="9.5" font-weight="600" fill="${PAL.teal}">融合内核 silu_and_mul（单次 HBM 读写）</text>` +
        sWire('ffn_activation', 'M408 128 H482', 'ink') +
        sPill(ctx, 445, 106, shp(ctx, B, Tq, innerSym), 'ink') +
        sBox(ctx, 482, 100, 176, 56, '门控后特征 h → W_down', `融合带宽 ${isPos(rwBytes) ? fBytes(ctx, rwBytes) : '3·B·T·d_ff'}`, 'dark')
      );

    const pyFF = isPos(effInner) ? effInner : 11008;
    const code = isTwo ? `import torch
import torch.nn as nn
import torch.nn.functional as F

class ElementwiseActivation(nn.Module):
    """${ctx.name} ${actTag} 逐元素非线性算子（零参数，HBM 带宽受限）"""
    def __init__(self, d_ff: int = ${pyFF}):
        super().__init__()
        self.d_ff = d_ff

    def hbm_traffic_bytes(self, batch: int = ${B}, seq: int = ${Tq}, elem_bytes: int = ${bytes}) -> int:
        # 1 次读取 u + 1 次写回 h = 2 倍张量体积
        return 2 * batch * seq * self.d_ff * elem_bytes

    def forward(self, u: torch.Tensor) -> torch.Tensor:
        # u: [${B}, ${Tq}, ${pyFF}]
        assert u.shape[-1] == self.d_ff
        # 寄存器内升至 FP32 执行超越函数/平方，避免 BF16 舍入抖动
        u_fp32 = u.float()                                 # [${B}, ${Tq}, ${pyFF}]
        ${isRelu2 ? 'h = F.relu(u_fp32).square()                        # [' + B + ', ' + Tq + ', ' + pyFF + '] (>85% 稀疏)' : 'h = F.gelu(u_fp32, approximate="tanh")             # [' + B + ', ' + Tq + ', ' + pyFF + ']'}
        return h.to(u.dtype)                               # [${B}, ${Tq}, ${pyFF}]` : `import torch
import torch.nn as nn
import torch.nn.functional as F

class FusedActAndMul(nn.Module):
    """${ctx.name} ${actTag} 激活与逐元素门控乘 (silu_and_mul / geglu 单核融合)"""
    def __init__(self, d_ff: int = ${pyFF}):
        super().__init__()
        self.d_ff = d_ff

    def hbm_traffic_ratio(self) -> dict[str, str]:
        # 未融合: 读g写a(2) + 读a读u写h(3) = 5x; 融合单核: 读g读u写h = 3x (-40%)
        return {"unfused_rw": "5x", "fused_rw": "3x", "saving": "40%"}

    def forward(self, gate: torch.Tensor, up: torch.Tensor) -> torch.Tensor:
        # gate: [${B}, ${Tq}, ${pyFF}],  up: [${B}, ${Tq}, ${pyFF}]
        # 实际部署由 Triton/CUDA 单核融合，中间激活驻留片上寄存器不落盘 HBM
        g = gate.float()                                   # [${B}, ${Tq}, ${pyFF}]
        ${isClipped ? 'g = g.clamp(max=7.0)\n        act = g * torch.sigmoid(1.702 * g)                 # [' + B + ', ' + Tq + ', ' + pyFF + ']\n        h = act * (up.float().clamp(-7.0, 7.0) + 1.0)      # [' + B + ', ' + Tq + ', ' + pyFF + ']' : isGelu ? 'act = F.gelu(g, approximate="tanh")                # [' + B + ', ' + Tq + ', ' + pyFF + ']\n        h = act * up.float()                               # [' + B + ', ' + Tq + ', ' + pyFF + ']' : 'act = F.silu(g)                                    # [' + B + ', ' + Tq + ', ' + pyFF + ']\n        h = act * up.float()                               # [' + B + ', ' + Tq + ', ' + pyFF + ']'}
        return h.to(up.dtype)                              # [${B}, ${Tq}, ${pyFF}]`;

    return {
      id: 'ffn_activation',
      name: isTwo ? `${actTag} 逐元素激活算子` : `${actTag} 激活与逐元素门控乘 (×)`,
      enName: isTwo ? `${actTag} Elementwise Non-Linearity` : `Fused ${actTag} & Elementwise Gating Product · act(g) ⊙ u`,
      category: 'ffn',
      categoryLabel: '前馈网络 (FFN)',
      tagline: `零参数纯逐元素算子（${shp(ctx, B, Tq, innerSym)}），性能完全受限于 GPU HBM 显存带宽，内核融合可立省 40% 访存。`,
      summary: isTwo
        ? `${actTag} 在 ${innerSym} 维展开空间中引入核心非线性，使多层线性变换不致坍缩为单层矩阵乘。虽然几乎不占 FLOPs，但因其读写整个高维激活张量，是典型的 Memory-Bandwidth Bound 算子。`
        : `先对门控支路 g 施加平滑非线性 ${actTag}，再与线性支路 u 做逐元素 Hadamard 乘法（×）。若拆成两次 PyTorch 独立调用需 5 倍元素量访存（读g写a + 读a读u写h），经 Triton/CUDA 融合为 silu_and_mul 单核后仅需 3 倍访存（读g读u写h），直降 40% HBM 流量。`,
      formula: isRelu2
        ? 'h = max(0, u)²'
        : isGelu
          ? (isTwo ? 'h = GELU_tanh(u)' : 'h = GELU_tanh(g) ⊙ u')
          : isClipped
            ? 'h = (g_c · σ(1.702 g_c)) ⊙ (u_c + 1)'
            : 'h = SiLU(g) ⊙ u = (g · σ(g)) ⊙ u',
      svg: svgFrame(
        ctx, 'ffn_activation',
        `ELEMENTWISE ${actTag.toUpperCase()} & GATING OPERATOR`,
        `0 参数 · 带宽受限 · 融合省 40% HBM`,
        svgBody,
        isPos(rwBytes) && !isTwo ? `未融合访存 ${fBytes(ctx, unfusedBytes)} → 融合单核 ${fBytes(ctx, rwBytes)}` : `张量形状恒定 ${shp(ctx, B, Tq, innerSym)}，通常以 FP32 寄存器计算后回写 ${ctx.dtype || 'BF16'}`
      ),
      ioSummary: {
        input: isTwo ? shp(ctx, B, Tq, innerSym) : `g ${shp(ctx, B, Tq, innerSym)} + u ${shp(ctx, B, Tq, innerSym)}`,
        output: shp(ctx, B, Tq, innerSym),
        params: '0（无学习权重）',
        kvOrState: `融合单核 HBM 流量：${isPos(rwBytes) ? fBytes(ctx, rwBytes) : '3·B·T·d_ff·bytes'}`,
        flops: isPos(elems) ? `${fFlops(ctx, elems * (isTwo ? 4 : 6))}（算力占比 < 0.5%，纯带宽瓶颈）` : 'O(B·T·d_ff)',
      },
      dataflow: [
        { step: 1, op: '从 HBM 加载扩展张量', inShape: isTwo ? shp(ctx, B, Tq, innerSym) : shp(ctx, B, Tq, isPos(effInner) ? 2 * effInner : `2·${innerSym}`), weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: '合并向量化读取（float4 / bfloat16x8）打满显存带宽' },
        { step: 2, op: '寄存器升精度至 FP32', inShape: `${ctx.dtype || 'BF16'} ${shp(ctx, B, Tq, innerSym)}`, weightShape: '—', outShape: `FP32 ${shp(ctx, B, Tq, innerSym)}`, note: '在片上寄存器执行指数/Sigmoid 运算防止下溢或梯度抖动' },
        { step: 3, op: `${actTag} 非线性映射`, inShape: shp(ctx, B, Tq, innerSym), weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: isRelu2 ? '负值置零、正值平方，产生高稀疏特征' : '计算平滑非单调门控系数' },
        { step: 4, op: isTwo ? '稀疏/幅值保持' : '片上逐元素相乘 ⊙', inShape: `${shp(ctx, B, Tq, innerSym)}${isTwo ? '' : ' × 2'}`, weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: isTwo ? '直接准备回写结果' : '不落盘中间激活，直接在寄存器内与 u 支路相乘' },
        { step: 5, op: `降精度回写 ${ctx.dtype || 'BF16'}`, inShape: `FP32 ${shp(ctx, B, Tq, innerSym)}`, weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: '单次写出最终激活张量 h 供 W_down 下投影消费' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `${isTwo ? 'ElementwiseActivation' : 'FusedActAndMul'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code,
      insights: [
        { label: '显存 / 计算收益', text: isTwo ? '纯逐元素算子算术强度极低（< 5 FLOPs/Byte），唯有与前后算子或反量化步骤融合才能藏住延迟。' : `融合 silu_and_mul 将访存从 5× 降到 3×（节省 40% HBM 流量），在长上下文 Prefill 和大 Batch 推理中可观缩短层耗时。` },
        { label: '架构设计权衡', text: 'SiLU 与 GELU 均在负半轴保留小幅非零响应（非单调谷底），相比 ReLU 缓解梯度消失；而 ReLU² 则主动追求极高零值稀疏以换取硬件加速潜力。' },
        { label: '本模型实测特征', text: `${ctx.name} 在 ${innerSym} 维中间空间执行 ${actTag}${isTwo ? '' : ' 门控乘积'}，单步处理 ${isPos(elems) ? num(ctx, elems) : 'B·T·d_ff'} 个标量激活。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'transformer',
    };
  }

  /* 6. ffn_down_proj: 细粒度算子 — 下投影 / 归一化＋下投影 / FFN 输出投影 */
  function ffn_down_proj(ctx) {
    const { p, B, Tq, D, dff, dexp, bytes } = ctx;
    const isNormDown = p?.ffn === '归一化门控';
    const isMoE = Boolean(p?.moe || ctx.isV3);
    const effInner = isMoE ? (isPos(dexp) ? dexp : (isPos(dff) ? dff : null)) : (isPos(dff) ? dff : null);
    const dSym = dVal(ctx, D, 'D');
    const innerSym = dVal(ctx, effInner, isMoE ? 'd_exp' : 'd_ff');
    const params = isPos(D) && isPos(effInner) ? effInner * D + (isNormDown ? effInner : 0) : null;
    const flops = isPos(D) && isPos(effInner) ? 2 * B * Tq * effInner * D : null;

    const svgBody = isNormDown
      ? (
        sBox(ctx, 18, 98, 120, 52, '门控特征 h', shp(ctx, B, Tq, innerSym), 'gold') +
        sWire('ffn_down_proj', 'M138 124 H178', 'gold') +
        sBox(ctx, 178, 98, 118, 52, '中间 Sub-Norm', `${p?.norm || 'RMSNorm'}(${innerSym})`, 'teal') +
        sWire('ffn_down_proj', 'M296 124 H340', 'teal') +
        sBox(ctx, 340, 94, 152, 60, 'W_down 下投影 GEMM', `Weight [${innerSym}, ${dSym}]`, 'dark') +
        sWire('ffn_down_proj', 'M492 124 H544', 'ink') +
        sBox(ctx, 544, 98, 116, 52, '回主干 / All-Reduce', shp(ctx, B, Tq, dSym), 'slate') +
        sPill(ctx, 518, 150, shp(ctx, B, Tq, dSym), 'ink')
      )
      : (
        sBox(ctx, 22, 98, 134, 52, '门控后隐藏态 h', shp(ctx, B, Tq, innerSym), 'gold') +
        sWire('ffn_down_proj', 'M156 124 H222', 'gold') +
        sPill(ctx, 189, 102, innerSym, 'gold') +
        sBox(ctx, 222, 94, 176, 60, 'W_down 下投影 GEMM', `Row-Parallel [${innerSym}, ${dSym}]`, 'dark') +
        sWire('ffn_down_proj', 'M398 124 H466', 'ink') +
        sPill(ctx, 432, 102, 'TP All-Reduce', 'teal') +
        sBox(ctx, 466, 98, 186, 52, isMoE ? '交付专家加权汇总' : '交付主干残差汇合', shp(ctx, B, Tq, dSym), 'slate')
      );

    const pyD = isPos(D) ? D : 4096;
    const pyFF = isPos(effInner) ? effInner : 11008;

    return {
      id: 'ffn_down_proj',
      name: isNormDown ? 'FFN 归一化＋下投影 (Sub-Norm + W_down)' : 'FFN 下投影 (W_down)',
      enName: isNormDown ? 'Sub-Normalized Down Projection · W_down(Norm(h))' : 'FFN Down Projection · h W_down (Row-Parallel Linear)',
      category: 'ffn',
      categoryLabel: '前馈网络 (FFN)',
      tagline: `将高维激活从 ${innerSym} 维压缩回主干宽度 ${dSym} 维${isNormDown ? '，并在降维前施加 Sub-Norm 稳住激活尺度' : ''}，是张量并行下的 Row-Parallel 归约点。`,
      summary: `W_down 将门控筛选后的稀疏高维知识特征（${innerSym} 维）线性聚合回 ${dSym} 维残差流。${isNormDown ? `${ctx.name} 在下投影前额外引入子层归一化，避免共享权重复用或多层堆叠导致的激活幅度发散。` : '在多卡张量并行（Megatron-TP）中，W_down 按输入行维度切分：每张 GPU 基于本地分片算出部分和，再通过单次 All-Reduce 合并为完整输出。'}`,
      formula: isNormDown
        ? 'y = Norm(h) · W_down,   W_down ∈ ℝ^{d_ff × D}'
        : 'y = h · W_down (+ b_d),   W_down ∈ ℝ^{d_ff × D}',
      svg: svgFrame(
        ctx, 'ffn_down_proj',
        isNormDown ? 'SUB-NORM + DOWN PROJECTION OPERATOR' : 'FFN DOWN PROJECTION (ROW-PARALLEL)',
        `${innerSym} → ${dSym} · 权重 ${isPos(params) ? fParams(ctx, params) : 'd_ff·D'}`,
        svgBody,
        p?.branchScale ? `本模型在残差汇合前另将输出乘以分支系数 × ${p.branchScale}` : '分布式切分：W_gate/W_up 列并行无通信 → W_down 行并行触发 1 次 All-Reduce'
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, innerSym),
        output: shp(ctx, B, Tq, dSym),
        params: isPos(params) ? `${fParams(ctx, params)}（${fBytes(ctx, params * bytes)}）` : 'd_ff · D',
        kvOrState: `无 KV 缓存（输出张量 ${isPos(D) ? fBytes(ctx, B * Tq * D * bytes) : 'B·T·D·bytes'}）`,
        flops: isPos(flops) ? fFlops(ctx, flops) : '2 · B · T · d_ff · D',
      },
      dataflow: [
        { step: 1, op: '接收门控激活 h', inShape: shp(ctx, B, Tq, innerSym), weightShape: '—', outShape: shp(ctx, B, Tq, innerSym), note: `高维稀疏特征向量（宽度 ${innerSym}）` },
        ...(isNormDown ? [{ step: 2, op: '下投影前 Sub-Norm', inShape: shp(ctx, B, Tq, innerSym), weightShape: shp(ctx, innerSym), outShape: shp(ctx, B, Tq, innerSym), note: '将高维激活归一化后再做压缩，显著压制循环深度中的方差膨胀' }] : []),
        { step: isNormDown ? 3 : 2, op: 'W_down 降维 GEMM', inShape: shp(ctx, B, Tq, innerSym), weightShape: shp(ctx, innerSym, dSym), outShape: shp(ctx, B, Tq, dSym), note: `沿 ${innerSym} 维做内积归约，投影回主干维度 ${dSym}` },
        { step: isNormDown ? 4 : 3, op: 'TP 行并行 All-Reduce (多卡)', inShape: `各卡部分和 ${shp(ctx, B, Tq, dSym)}`, weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: '跨 TP 进程求和（每个 FFN 块仅 1 次通信）' },
        { step: isNormDown ? 5 : 4, op: '尺度控制 / 后置处理', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: p?.branchScale ? `乘以固定缩放系数 ${p.branchScale}` : (p?.stack === 'post' || p?.stack === 'sandwich' ? `送入后置 ${p.norm}` : '准备汇入主干残差') },
        { step: isNormDown ? 6 : 5, op: isMoE ? '输出单专家结果' : '送入残差加法 (+)', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: isMoE ? '乘以路由门控权重后与其他入选专家累加' : '与 FFN 入口前的旁路特征相加完成本层更新' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `${isNormDown ? 'SubNormDownProj' : 'FFNDownProj'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code: `import torch
import torch.nn as nn

class ${isNormDown ? 'SubNormDownProj' : 'FFNDownProj'}(nn.Module):
    """${ctx.name} ${isNormDown ? '归一化＋下投影 (Sub-Norm + W_down)' : 'W_down 下投影 (Megatron Row-Parallel Linear)'}"""
    def __init__(
        self,
        d_ff: int = ${pyFF},
        d_model: int = ${pyD},
        bias: bool = ${p?.ffn === 'GELU' || Boolean(p?.attentionSink) ? 'True' : 'False'},
        branch_scale: float = ${isPos(p?.branchScale) ? p.branchScale : 1.0},
    ):
        super().__init__()
        self.d_ff = d_ff
        self.d_model = d_model
        self.branch_scale = branch_scale
        ${isNormDown ? 'self.sub_norm = nn.RMSNorm(d_ff)\n        ' : ''}# Row-Parallel：权重按输入维 d_ff 切分到各 TP 卡，本地求和后做 1 次 All-Reduce
        self.down_proj = nn.Linear(d_ff, d_model, bias=bias)

    def forward(self, h: torch.Tensor) -> torch.Tensor:
        # h: [${B}, ${Tq}, ${pyFF}]
        ${isNormDown ? 'h = self.sub_norm(h)                               # [' + B + ', ' + Tq + ', ' + pyFF + '] 压平离群激活\n        ' : ''}out = self.down_proj(h)                            # [${B}, ${Tq}, ${pyD}]
        if self.branch_scale != 1.0:
            out = out * self.branch_scale                  # 分支尺度缩放
        # 多卡张量并行 (TP > 1) 时在此调用 dist.all_reduce(out)
        return out                                         # [${B}, ${Tq}, ${pyD}]`,
      insights: [
        { label: '显存 / 计算收益', text: `W_down 占三矩阵 FFN 的 1/3 参数与算力；在激活稀疏率高（如 ReLU² 或量化稀疏）时，W_down 的输入列存在大量零值，具备可观的结构化稀疏加速空间。` },
        { label: '架构设计权衡', text: isNormDown ? '在门控乘积之后做 Sub-Norm 仅增加 d_ff 个标量参数，却能把下投影前的极端离群值压平，极大改善 FP8/BF16 稳定性。' : '由于 W_down 直接写入残差流，其权重方差决定深层梯度尺度，故主流框架普遍对 W_down 与 W_O 单独施加 1/√(2L) 的缩减初始化。' },
        { label: '本模型实测特征', text: `${ctx.name} 通过 W_down 将 ${innerSym} 维还原至主干 ${dSym} 维，单矩阵参数量 ${isPos(params) ? fParams(ctx, params) : 'd_ff·D'}。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'transformer',
    };
  }

  /* 7. moe_router: MoE 路由器 (Top-K 线性门控、无辅助损失偏置均衡 vs Aux-Loss、Sigmoid/Softmax、恒等/跳过候选) */
  function moe_router(ctx) {
    const { m, p, B, Tq, D, E, K, dlat, bytes } = ctx;
    const extraId = isPos(p?.identity) ? p.identity : 0;
    const extraSkip = isPos(p?.skipExpert) ? p.skipExpert : 0;
    const eLearned = isPos(E) ? E : (isPos(p?.experts) ? p.experts : null);
    const eTotal = isPos(eLearned) ? eLearned + extraId + extraSkip : null;
    const kVal = isPos(K) ? K : (isPos(p?.top) ? p.top : null);
    const isAuxFree = ctx.isV3 || /deepseek|glm-5|kimi-k2|kimi-k3|nemotron-3/i.test(ctx.key || '');
    const isSigmoid = isAuxFree || Boolean(p?.latent);
    const inDim = isPos(D) ? D : null;
    const dSym = dVal(ctx, inDim, 'D');
    const eSym = dVal(ctx, eTotal, 'E');
    const kSym = dVal(ctx, kVal, 'K');
    const N = B * Tq;

    const params = isPos(inDim) && isPos(eTotal) ? inDim * eTotal : null;
    const flops = isPos(inDim) && isPos(eTotal) ? 2 * N * inDim * eTotal : null;
    const scoreMode = isSigmoid ? 'Sigmoid + 偏置 b' : 'Softmax';

    const svgBody =
      sBox(ctx, 16, 98, 102, 52, 'Token 隐藏态', `[${N}, ${dSym}]`, 'slate') +
      sWire('moe_router', 'M118 124 H158', 'ink') +
      sBox(ctx, 158, 96, 118, 56, '路由线性层 W_r', `${dSym} → ${eSym}`, 'red') +
      sWire('moe_router', 'M276 124 H314', 'red') +
      sBox(ctx, 314, 96, 118, 56, scoreMode, `[${N}, ${eSym}]`, 'gold') +
      sWire('moe_router', 'M432 124 H466', 'red') +
      sBox(ctx, 466, 96, 96, 56, `Top-${kSym} 选优`, `${eSym} 选 ${kSym}`, 'dark') +
      sWire('moe_router', 'M562 110 H588 V78 H604', 'red', true) +
      sWire('moe_router', 'M562 138 H588 V170 H604', 'ink') +
      sBox(ctx, 604, 54, 62, 48, '索引 I', `[${N},${kSym}]`, 'red') +
      sBox(ctx, 604, 146, 62, 48, '权重 g', `[${N},${kSym}]`, 'gold') +
      (isAuxFree ? `<text x="373" y="76" text-anchor="middle" font-size="9.3" font-weight="600" fill="${PAL.teal}">${svgMath(ctx, '↑ 无辅助损失动态偏置 b_i（仅影响选优）')}</text>` : '') +
      (extraId || extraSkip ? `<text x="217" y="176" text-anchor="middle" font-size="9.4" font-weight="600" fill="${PAL.red}">含 ${extraId ? `${extraId} 个恒等` : `${extraSkip} 个跳过`}零算力槽</text>` : '') +
      (isPos(dlat) ? `<text x="340" y="216" text-anchor="middle" font-size="9.6" fill="${PAL.teal}">LatentMoE 协同：路由分发 ${num(ctx, dlat)} 维潜向量，All-to-All 通信压缩 ${(isPos(D) ? (D / dlat).toFixed(1) : 'k')}×</text>` : '');

    const pyD = isPos(inDim) ? inDim : 7168;
    const pyE = isPos(eTotal) ? eTotal : 256;
    const pyK = isPos(kVal) ? kVal : 8;

    const code = isAuxFree ? `import torch
import torch.nn as nn

class AuxLossFreeMoERouter(nn.Module):
    """${ctx.name} 无辅助损失负载均衡 MoE 路由器 (Sigmoid + Dynamic Bias)"""
    def __init__(
        self,
        d_model: int = ${pyD},
        n_experts: int = ${pyE},
        top_k: int = ${pyK},
        routed_scaling: float = 2.5,
    ):
        super().__init__()
        self.top_k = top_k
        self.routed_scaling = routed_scaling
        self.gate = nn.Linear(d_model, n_experts, bias=False)
        # 动态均衡偏置：不参与梯度反传，仅按专家过载/欠载步进更新
        self.register_buffer("e_score_bias", torch.zeros(n_experts))

    def forward(self, x: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        # x: [${B}, ${Tq}, ${pyD}] -> 展平为 [${N}, ${pyD}]
        flat_x = x.reshape(-1, x.shape[-1])                # [${N}, ${pyD}]
        logits = self.gate(flat_x.float())                 # [${N}, ${pyE}] (FP32 路由防抖)
        scores = torch.sigmoid(logits)                     # [${N}, ${pyE}]
        # 选优使用带偏置分数，确保负载均匀且不污染语言模型 Loss
        biased = scores + self.e_score_bias                # [${N}, ${pyE}]
        topk_idx = torch.topk(biased, self.top_k, dim=-1).indices  # [${N}, ${pyK}]
        # 权重取回原始无偏置分数并重归一化
        topk_w = scores.gather(1, topk_idx)                # [${N}, ${pyK}]
        topk_w = (topk_w / (topk_w.sum(dim=-1, keepdim=True) + 1e-20)) * self.routed_scaling
        return topk_idx, topk_w.to(x.dtype)                # 索引/权重各 [${N}, ${pyK}]` : `import torch
import torch.nn as nn
import torch.nn.functional as F

class TopKSoftmaxRouter(nn.Module):
    """${ctx.name} Top-${pyK} Softmax 稀疏路由器"""
    def __init__(self, d_model: int = ${pyD}, n_experts: int = ${pyE}, top_k: int = ${pyK}):
        super().__init__()
        self.top_k = top_k
        self.gate = nn.Linear(d_model, n_experts, bias=False)

    def forward(self, x: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        # x: [${B}, ${Tq}, ${pyD}] -> [${N}, ${pyD}]
        flat_x = x.reshape(-1, x.shape[-1])                # [${N}, ${pyD}]
        logits = self.gate(flat_x.float())                 # [${N}, ${pyE}]
        probs = F.softmax(logits, dim=-1)                  # [${N}, ${pyE}]
        topk_w, topk_idx = torch.topk(probs, self.top_k, dim=-1)  # 各 [${N}, ${pyK}]
        # 重归一化保证选中专家权重之和为 1
        topk_w = topk_w / (topk_w.sum(dim=-1, keepdim=True) + 1e-9)
        return topk_idx, topk_w.to(x.dtype)                # 索引/权重各 [${N}, ${pyK}]`;

    const extraDesc = extraId
      ? `除 ${num(ctx, eLearned)} 个学习专家外，路由器还提供 ${extraId} 个“恒等候选槽”（共 ${eSym} 选 ${kSym}），让简单 Token 主动放弃多余算力。`
      : extraSkip
        ? `路由器在 ${num(ctx, eLearned)} 个学习专家之外额外设有 ${extraSkip} 个跳过槽（共 ${eSym} 选 ${kSym}），按 Token 难度动态省算。`
        : `每个 Token 从 ${eSym} 个候选专家中动态挑出得分最高的 ${kSym} 个专家执行前馈。`;

    return {
      id: 'moe_router',
      name: `MoE 稀疏路由器 (${eSym} 选 ${kSym})`,
      enName: isAuxFree ? `Aux-Loss-Free Top-${kSym} Router · Sigmoid + Dynamic Bias` : `Top-${kSym} Linear Gating Router · Softmax`,
      category: 'moe',
      categoryLabel: '稀疏专家混合 (MoE)',
      tagline: `以极小线性层 W_r (${dSym}→${eSym}) 为每个 Token 实时决策最匹配的 ${kSym} 条专家通道，掌控稀疏计算与跨卡负载平衡。`,
      summary: `${ctx.name} 的 MoE 路由器将隐藏状态映射到 ${eSym} 维专家打分空间（通常以 FP32 精度计算防止路由抖动）。${extraDesc}${isAuxFree ? '新一代架构采用无辅助损失偏置均衡（Auxiliary-Loss-Free）：在选优阶段加入动态更新的偏置 b_i 压平热点专家，而门控权重仍取原始分数，避免辅助损失损害语言建模质量。' : '训练期配合负载均衡辅助损失（Aux-Loss）防止全部 Token 坍缩到少数热点专家。'}`,
      formula: isAuxFree
        ? `I = TopK(σ(x W_r) + b, K=${kSym}),   g_i = σ(x W_r)_i / Σ_{j∈I} σ(x W_r)_j`
        : `I, g = TopK(Softmax(x W_r), K=${kSym}),   g̃_i = g_i / Σ_{j∈I} g_j`,
      svg: svgFrame(
        ctx, 'moe_router',
        `MOE TOP-K ROUTING GATE (${eSym} → ${kSym})`,
        `N=${N} tokens · W_r=${dSym}×${eSym}`,
        svgBody,
        `路由层自身开销极低（${isPos(params) ? fParams(ctx, params) : 'D·E'} 参数），却决定了后续 Expert Parallel All-to-All 通信拓扑`
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, dSym),
        output: `索引 ${shp(ctx, N, kSym)} + 门控权重 ${shp(ctx, N, kSym)}`,
        params: isPos(params) ? `${fParams(ctx, params)} / 层（占比 < 0.01%）` : 'D · E',
        kvOrState: isAuxFree ? `均衡偏置缓冲区 b ∈ ℝ^{${eSym}}（FP32，非梯度更新）` : '无持久状态（通信元数据 Dispatch Map）',
        flops: isPos(flops) ? `${fFlops(ctx, flops)} / 层` : '2 · B · T · D · E',
      },
      dataflow: [
        { step: 1, op: '展平 Token 批次', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, N, dSym), note: `将 B=${B}、T=${Tq} 展平为 N=${N} 个独立待路由 Token` },
        { step: 2, op: 'FP32 路由打分 W_r', inShape: shp(ctx, N, dSym), weightShape: shp(ctx, dSym, eSym), outShape: shp(ctx, N, eSym), note: '强制 FP32 矩阵乘避免低精度下 Top-K 边界震荡' },
        { step: 3, op: isSigmoid ? 'Sigmoid 概率化 (+ 均衡偏置 b)' : 'Softmax 概率归一化', inShape: shp(ctx, N, eSym), weightShape: isAuxFree ? shp(ctx, eSym) : '—', outShape: shp(ctx, N, eSym), note: isAuxFree ? '仅选优路径叠加动态偏置 b，杜绝负载失衡与 Loss 冲突' : '将原始打分转为专家竞争概率分布' },
        { step: 4, op: `Top-${kSym} 稀疏截断`, inShape: shp(ctx, N, eSym), weightShape: '—', outShape: `idx/w 各 ${shp(ctx, N, kSym)}`, note: `每个 Token 仅激活 ${kSym}/${eSym} 个专家槽（稀疏比 ${isPos(kVal) && isPos(eTotal) ? (100 * kVal / eTotal).toFixed(1) + '%' : 'K/E'}）` },
        { step: 5, op: '选中权重重归一化', inShape: shp(ctx, N, kSym), weightShape: '—', outShape: shp(ctx, N, kSym), note: '使最终加权和保持稳定尺度（部分模型另乘路由缩放因子）' },
        { step: 6, op: 'Token 重排与 All-to-All 分发', inShape: `${shp(ctx, N, dSym)} + idx`, weightShape: '—', outShape: `按专家分组 [${N}·${kSym}, ${isPos(dlat) ? num(ctx, dlat) : dSym}]`, note: '把指向同一专家的 Token 聚拢为连续内存块，发往对应 EP 节点' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `${isAuxFree ? 'AuxLossFreeMoERouter' : 'TopKSoftmaxRouter'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code,
      insights: [
        { label: '显存 / 计算收益', text: `路由器本身参数量仅 ${isPos(params) ? fParams(ctx, params) : 'D·E'}，算力微乎其微，但它触发的 Token-to-Expert All-to-All 通信决定了多机推理尾延迟。` },
        { label: '架构设计权衡', text: isAuxFree ? '细粒度高专家数（如 256–896 专家）极易产生专家坍缩；无辅助损失偏置 + 节点受限路由（Node-Limited Routing）可在不掉点的前提下锁死跨机通信上限。' : '提高 Top-K 能增加知识组合度，但同时线性增加专家激活算力与跨卡通信字节数，是 MoE 吞吐与质量的核心杠杆。' },
        { label: '本模型实测特征', text: `${ctx.name} 路由配置为 ${eSym} 选 ${kSym}（${isPos(kVal) && isPos(eTotal) ? `单步激活专家比例 ${(100 * kVal / eTotal).toFixed(2)}%` : '稀疏激活'}），${m?.active ? `整网激活参数 ${m.active} / 总参 ${m.total}` : '显著解耦总容量与单 Token 算力'}。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'moe',
    };
  }

  /* 8. moe_routed_experts: 稀疏专家群 (E 总 / K 激活，Grouped GEMM 与 EP All-to-All) */
  function moe_routed_experts(ctx) {
    const { m, p, B, Tq, D, dexp, dff, E, K, dlat, bytes } = ctx;
    const eN = isPos(E) ? E : (isPos(p?.experts) ? p.experts : null);
    const kN = isPos(K) ? K : (isPos(p?.top) ? p.top : null);
    const expIn = isPos(dlat) ? dlat : (isPos(D) ? D : null);
    const expInner = isPos(dexp) ? dexp : (isPos(dff) ? dff : null);
    const isTwo = p?.ffn === 'ReLU²' || p?.ffn === 'GELU' || p?.ffn === 'PolyNorm 专家';
    const matC = isTwo ? 2 : 3;

    const eSym = dVal(ctx, eN, 'E');
    const kSym = dVal(ctx, kN, 'K');
    const inSym = dVal(ctx, expIn, isPos(dlat) ? 'd_lat' : 'D');
    const innerSym = dVal(ctx, expInner, 'd_exp');
    const N = B * Tq;

    const paramsOne = isPos(expIn) && isPos(expInner) ? matC * expIn * expInner : null;
    const paramsTotal = isPos(paramsOne) && isPos(eN) ? paramsOne * eN : null;
    const paramsActive = isPos(paramsOne) && isPos(kN) ? paramsOne * kN : null;
    const flopsActive = isPos(expIn) && isPos(expInner) && isPos(kN) ? 2 * matC * N * kN * expIn * expInner : null;
    const activePct = isPos(kN) && isPos(eN) ? `${(100 * kN / eN).toFixed(1)}%` : 'K/E';

    const svgBody =
      sBox(ctx, 16, 98, 110, 52, '路由分发 Token', `[${N}·${kSym}, ${inSym}]`, 'slate') +
      sWire('moe_routed_experts', 'M126 124 H168 V64 H198', 'red') +
      sWire('moe_routed_experts', 'M168 124 H198', 'ink', true) +
      sWire('moe_routed_experts', 'M168 124 V184 H198', 'red') +
      sBox(ctx, 198, 42, 162, 44, 'Expert i₁ (选中激活)', `${inSym}→${innerSym}→${inSym}`, 'red') +
      sBox(ctx, 198, 102, 162, 44, `Expert ... (共 ${eSym} 个)`, `休眠 ${isPos(eN) && isPos(kN) ? num(ctx, Math.max(0, eN - kN)) : 'E-K'} 个零算力`, 'muted') +
      sBox(ctx, 198, 162, 162, 44, `Expert i_K (选中激活)`, `${inSym}→${innerSym}→${inSym}`, 'red') +
      `<rect x="188" y="36" width="182" height="178" rx="10" fill="none" stroke="${PAL.redRule}" stroke-width="1.2" stroke-dasharray="4 3"/>` +
      sWire('moe_routed_experts', 'M360 64 H406 V112', 'red') +
      sWire('moe_routed_experts', 'M360 184 H406 V140', 'red') +
      sBox(ctx, 406, 98, 118, 56, 'Grouped GEMM', `仅算 ${kSym}/${eSym} (${activePct})`, 'dark') +
      sWire('moe_routed_experts', 'M524 126 H564', 'ink') +
      sBox(ctx, 564, 98, 100, 56, '活跃专家输出', `[${N}, ${kSym}, ${inSym}]`, 'gold') +
      `<text x="279" y="226" text-anchor="middle" font-size="9.5" font-weight="600" fill="${PAL.red}">单层专家总参 ${isPos(paramsTotal) ? fParams(ctx, paramsTotal) : 'E·3·D·d_exp'} · 单Token仅激活 ${isPos(paramsActive) ? fParams(ctx, paramsActive) : 'K·3·D·d_exp'}</text>`;

    const pyIn = isPos(expIn) ? expIn : 4096;
    const pyExp = isPos(expInner) ? expInner : 2048;
    const pyE = isPos(eN) ? eN : 256;
    const pyK = isPos(kN) ? kN : 8;

    return {
      id: 'moe_routed_experts',
      name: `稀疏路由专家群 (${eSym} 专家 · 激活 ${kSym})`,
      enName: `Sparse Routed MoE Experts · Grouped GEMM (${kSym}/${eSym} Active)`,
      category: 'moe',
      categoryLabel: '稀疏专家混合 (MoE)',
      tagline: `存储 ${eSym} 个独立 ${p?.ffn || 'SwiGLU'} 专家知识库，但每个 Token 仅唤醒 ${kSym} 个（${activePct}），以稀疏计算换取超大参数容量。`,
      summary: `${ctx.name} 的稀疏专家层持有 ${eSym} 组独立的 ${p?.ffn || 'SwiGLU'} 专家权重（单专家中间维 ${innerSym}${isPos(dlat) ? `，在 ${num(ctx, dlat)} 维潜空间内计算` : ''}）。收到路由器的索引后，系统将发往同一专家的 Token 聚拢为变长批次并调用 Grouped GEMM 并行计算，其余 ${isPos(eN) && isPos(kN) ? num(ctx, Math.max(0, eN - kN)) : 'E-K'} 个休眠专家完全不消耗任何算力。${p?.dense ? `（本模型前 ${p.dense} 层仍用稠密 FFN 稳定浅层语义。）` : ''}`,
      formula: `E_e(x) = W_{down}^{(e)}( Act(x W_{gate}^{(e)}) ⊙ (x W_{up}^{(e)}) ),   e ∈ TopK(x),   |TopK| = ${kSym} ≪ ${eSym}`,
      svg: svgFrame(
        ctx, 'moe_routed_experts',
        `SPARSE ROUTED EXPERTS · GROUPED GEMM`,
        `${eSym} 总专家 · ${kSym} 激活 (${activePct}) · d_exp=${innerSym}`,
        svgBody,
        p?.stack === 'encoder' ? '编码器与解码器各自持有独立 MoE 专家层，按阶段分工激活' : '多卡专家并行（EP）：将 E 个专家均匀切分到多张 GPU，通过 All-to-All 交换 Token'
      ),
      ioSummary: {
        input: `路由分发状态 [${N}·${kSym}, ${inSym}] + 索引 [${N}, ${kSym}]`,
        output: shp(ctx, N, kSym, inSym),
        params: isPos(paramsTotal) ? `单层总参 ${fParams(ctx, paramsTotal)} / 激活 ${fParams(ctx, paramsActive)}（${activePct}）` : `${eSym} × ${matC}·${inSym}·${innerSym}`,
        kvOrState: `无 KV 缓存（权重显存占整网主导：单层 ${isPos(paramsTotal) ? fBytes(ctx, paramsTotal * bytes) : 'E·3·D·d_exp·bytes'}）`,
        flops: isPos(flopsActive) ? `${fFlops(ctx, flopsActive)} / 层（较全量稠密省 ${isPos(kN) && isPos(eN) ? (100 * (1 - kN / eN)).toFixed(1) + '%' : '极高'} 算力）` : '6·B·T·K·D·d_exp',
      },
      dataflow: [
        { step: 1, op: 'EP All-to-All 分发', inShape: shp(ctx, N, inSym), weightShape: '—', outShape: `分片 Token [${N}·${kSym}, ${inSym}]`, note: '按目标专家所在 GPU 跨卡发送 Token（单机单卡则直接本地索引）' },
        { step: 2, op: '按专家 ID 排序聚拢 (Permute)', inShape: `[${N}·${kSym}, ${inSym}]`, weightShape: '—', outShape: `连续分段块 + offsets[${eSym}]`, note: '将命中同一专家的 Token 排成连续切片，消除分支发散' },
        { step: 3, op: 'Grouped GEMM: Gate+Up', inShape: `分段 [${N}·${kSym}, ${inSym}]`, weightShape: shp(ctx, eSym, inSym, isTwo ? innerSym : `2·${innerSym}`), outShape: `分段 [${N}·${kSym}, ${isTwo ? innerSym : `2·${innerSym}`}]`, note: '单次 CUDA Grouped GEMM 内核并行处理本卡全部活跃专家' },
        { step: 4, op: '融合非线性门控激活', inShape: `分段 [${N}·${kSym}, ${isTwo ? innerSym : `2·${innerSym}`}]`, weightShape: '—', outShape: `分段 [${N}·${kSym}, ${innerSym}]`, note: `执行 ${p?.ffn || 'SwiGLU'} 激活筛选` },
        { step: 5, op: 'Grouped GEMM: Down', inShape: `分段 [${N}·${kSym}, ${innerSym}]`, weightShape: shp(ctx, eSym, innerSym, inSym), outShape: `分段 [${N}·${kSym}, ${inSym}]`, note: `压缩回 ${inSym} 维并准备回传原 Token 位置` },
        { step: 6, op: 'Unpermute / All-to-All 归位', inShape: `分段 [${N}·${kSym}, ${inSym}]`, weightShape: '—', outShape: shp(ctx, N, kSym, inSym), note: '按原序列顺序还原，交付加权求和节点' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `SparseRoutedExperts (nn.Module) — 已注入 ${ctx.name} 超参`,
      code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class SparseRoutedExperts(nn.Module):
    """${ctx.name} 稀疏路由专家层 (${pyE} 总专家 / 每次激活 ${pyK} 个)"""
    def __init__(
        self,
        d_in: int = ${pyIn},
        d_exp: int = ${pyExp},
        n_experts: int = ${pyE},
    ):
        super().__init__()
        self.n_experts = n_experts
        # 3D 连续参数布局，便于对接 torch._grouped_mm / CUTLASS Grouped GEMM
        self.w_gate_up = nn.Parameter(torch.empty(n_experts, d_in, 2 * d_exp))
        self.w_down = nn.Parameter(torch.empty(n_experts, d_exp, d_in))

    def forward(
        self,
        x_flat: torch.Tensor,      # [${N}, ${pyIn}]
        topk_idx: torch.Tensor,    # [${N}, ${pyK}]
        topk_w: torch.Tensor,      # [${N}, ${pyK}]
    ) -> torch.Tensor:
        out = torch.zeros_like(x_flat, dtype=torch.float32)  # [${N}, ${pyIn}]
        # 教学等价实现（生产中用 Grouped GEMM 一次性并行执行）
        for e_id in topk_idx.unique().tolist():
            tok_pos, slot = torch.where(topk_idx == e_id)
            x_e = x_flat[tok_pos]                            # [n_e, ${pyIn}]
            g, u = (x_e @ self.w_gate_up[e_id]).chunk(2, dim=-1)  # 各 [n_e, ${pyExp}]
            y_e = (F.silu(g) * u) @ self.w_down[e_id]        # [n_e, ${pyIn}]
            out.index_add_(0, tok_pos, (y_e * topk_w[tok_pos, slot, None]).float())
        return out.to(x_flat.dtype)                          # [${N}, ${pyIn}]`,
      insights: [
        { label: '显存 / 计算收益', text: `MoE 以“显存换算力”：单层权重达 ${isPos(paramsTotal) ? fBytes(ctx, paramsTotal * bytes) : '数百 MB'}（需跨卡 EP 容纳），但每 Token 计算量仅为同总参稠密模型的 ${activePct}。` },
        { label: '架构设计权衡', text: '把少数巨型专家（如 8 选 2）拆细为上百个细粒度专家（如 128–512 选 8）可显著增加专家组合空间，但也会在低 Batch 解码期放大权重读取开销。' },
        { label: '本模型实测特征', text: `${ctx.name} 总参数 ${m?.total || '见参数栏'}、激活参数 ${m?.active || '见参数栏'}，采用 ${eSym} 选 ${kSym} 稀疏专家群${p?.dense ? ` + 首 ${p.dense} 层稠密前缀` : ''}。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'moe',
    };
  }

  /* 9. moe_shared_expert: 共享专家 / 门控共享专家 / 均值归约 / Gemma-4 并行稠密 GeGLU 分支 */
  function moe_shared_expert(ctx) {
    const { p, B, Tq, D, dff, dexp, Es, bytes } = ctx;
    const isFork = Boolean(p?.expertFork); // Gemma 4 26B-A4B
    const isGatedShared = Boolean(p?.gatedShared); // Qwen3-Next / Qwen3.5 / Qwen3.6
    const isAvg = p?.sharedReduce === 'average'; // Command A
    const esN = isFork ? 1 : (isPos(Es) ? Es : (typeof p?.shared === 'number' ? p.shared : null));
    const hasShared = isFork || (isPos(esN) && esN > 0);

    const sharedInner = isFork
      ? (isPos(p?.inner) ? p.inner : dff)
      : (isPos(p?.sharedInner) ? p.sharedInner : (isPos(dexp) ? dexp : (isPos(dff) ? dff : null)));
    const totalSharedInner = isPos(sharedInner) && isPos(esN) ? sharedInner * esN : sharedInner;

    const dSym = dVal(ctx, D, 'D');
    const sInnerSym = dVal(ctx, totalSharedInner, 'd_shared');
    const esSym = isFork ? '1 (独立 GeGLU)' : (esN === 0 ? '0 (本模型未设)' : dVal(ctx, esN, 'E_s'));

    const params = hasShared && isPos(D) && isPos(totalSharedInner)
      ? 3 * D * totalSharedInner + (isGatedShared ? D : 0)
      : null;
    const flops = hasShared && isPos(D) && isPos(totalSharedInner)
      ? 6 * B * Tq * D * totalSharedInner
      : null;

    const svgBody = isFork
      ? (
        sBox(ctx, 16, 98, 96, 52, '注意力后态 x', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('moe_shared_expert', 'M112 124 H146 V78 H172', 'gold') +
        sWire('moe_shared_expert', 'M146 124 V174 H172', 'red', true) +
        sBox(ctx, 172, 54, 108, 48, '独立前置 Norm', 'RMSNorm', 'teal') +
        sWire('moe_shared_expert', 'M280 78 H312', 'gold') +
        sBox(ctx, 312, 54, 126, 48, '常开稠密 GeGLU', `${dSym}→${sInnerSym}→${dSym}`, 'gold') +
        sWire('moe_shared_expert', 'M438 78 H470', 'gold') +
        sBox(ctx, 470, 54, 98, 48, '支路后 Norm', 'RMSNorm', 'teal') +
        sBox(ctx, 172, 150, 396, 48, `并行稀疏专家支路 (${dVal(ctx, p?.experts, 'E')} 选 ${dVal(ctx, p?.top, 'K')}) + 独立前/后 Norm`, '各自归一化后再汇合', 'red') +
        sWire('moe_shared_expert', 'M568 78 H606 V110', 'gold') +
        sWire('moe_shared_expert', 'M568 174 H606 V142', 'red') +
        sOp(606, 126, '+', 14, 'teal') +
        sWire('moe_shared_expert', 'M620 126 H656', 'ink') +
        `<text x="646" y="156" text-anchor="end" font-size="9" font-weight="600" fill="${PAL.teal}">→ 合并后 RMSNorm</text>`
      )
      : (
        sBox(ctx, 18, 98, 104, 52, '本层输入 x', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('moe_shared_expert', 'M122 124 H158 V76 H188', 'gold') +
        sWire('moe_shared_expert', 'M158 124 V172 H188', 'red', true) +
        sBox(ctx, 188, 52, 170, 48, hasShared ? `常开共享专家 (×${isPos(esN) ? esN : 1})` : '共享专家参考通路 (本模型关闭)', `${dSym} → ${sInnerSym} → ${dSym}`, hasShared ? 'gold' : 'muted') +
        (isGatedShared
          ? sWire('moe_shared_expert', 'M358 76 H396', 'gold') +
            sBox(ctx, 396, 52, 126, 48, '× Sigmoid 门', 'σ(x · W_gs) ⊙ y_s', 'teal') +
            sWire('moe_shared_expert', 'M522 76 H564 V112', 'teal')
          : sWire('moe_shared_expert', 'M358 76 H564 V112', 'gold') +
            sPill(ctx, 460, 76, hasShared ? '免路由 100% 激活' : '可选扩展', 'gold')) +
        sBox(ctx, 188, 148, 334, 48, `稀疏路由专家汇总 y_routed`, `通信与共享专家计算天然重叠 (Overlap)`, 'red') +
        sWire('moe_shared_expert', 'M522 172 H564 V140', 'red') +
        sOp(564, 126, '+', 14, 'red') +
        sWire('moe_shared_expert', 'M578 126 H616', 'ink') +
        sBox(ctx, 616, 100, 50, 52, isAvg ? '÷ 2' : '输出', shp(ctx, B, Tq, dSym).slice(0, 10), 'dark') +
        (isAvg ? `<text x="641" y="168" text-anchor="middle" font-size="9.3" font-weight="600" fill="${PAL.red}">平均归约 ÷2</text>` : '')
      );

    const pyD = isPos(D) ? D : 4096;
    const pyS = isPos(totalSharedInner) ? totalSharedInner : 2048;

    return {
      id: 'moe_shared_expert',
      name: isFork ? '并行稠密 GeGLU 支路 (非共享专家)' : isGatedShared ? 'Sigmoid 门控共享专家' : isAvg ? '均值归约共享专家' : hasShared ? `常驻共享专家 (×${esSym})` : '共享专家机制 (当前模型未启用)',
      enName: isFork ? 'Parallel Dense GeGLU Fork (Gemma-4 Dual-Branch)' : isGatedShared ? 'Sigmoid-Gated Shared Expert · σ(W_gs x) ⊙ FFN_shared(x)' : isAvg ? 'Average-Reduced Shared Experts · 0.5(y_r + y_s)' : 'Always-On Shared Expert FFN',
      category: 'moe',
      categoryLabel: '稀疏专家混合 (MoE)',
      tagline: isFork
        ? `独立于路由器的常开稠密 GeGLU（${sInnerSym} 维），配备专属前/后置 RMSNorm，与稀疏专家支路并行互补。`
        : isGatedShared
          ? `常驻共享专家输出再乘以输入生成的标量门 σ(W_gs x)，动态调节通用知识与专精路由专家的贡献比例。`
          : hasShared
            ? `所有 Token 无条件经过的稠密专家（合并宽 ${sInnerSym}），吸收通用语法知识并掩盖 EP All-to-All 通信延迟。`
            : `${ctx.name} 主动不设常开共享专家，将全部激活算力交由 Top-K 路由器按需动态分配；以下展示共享专家对照设计。`,
      summary: isFork
        ? `${ctx.name} 采用了与 DeepSeek 式共享专家不同的「双路并行前馈」：注意力残差后的状态同时进入一条常开稠密 GeGLU（中间维 ${sInnerSym}）和一条稀疏路由分支，两条支路各自拥有独立的前置与后置 RMSNorm，相加后再经过一次合并 RMSNorm 才加回残差。`
        : isGatedShared
          ? `${ctx.name} 在保留 ${esSym} 条常开共享专家的基础上，额外引入一个仅 D 维参数的线性门控 σ(x·W_gs) 对共享专家输出做逐 Token 缩放——当某个 Token 高度依赖领域专精专家时可主动压低共享支路权重。`
          : isAvg
            ? `${ctx.name} 配置 ${esSym} 条常驻共享专家，并在与路由专家输出相加后执行 ÷2 均值归约（0.5·(y_routed + y_shared)），防止双路叠加导致残差方差翻倍。`
            : hasShared
              ? `${ctx.name} 配备 ${esSym} 条始终激活的共享专家路径（等效中间维 ${sInnerSym}），专门承载跨领域高频共性知识，从而解放路由专家使其高度分化；工程上还可与稀疏专家的跨卡 All-to-All 通信并发重叠执行。`
              : `${ctx.name} 采用纯路由专家结构（shared=0），避免固定共享通道抢占有限的激活参数预算，适合专家粒度适中且路由均衡性良好的模型家族。`,
      formula: isFork
        ? 'y = RMSNorm_merge( RMSNorm_d(GeGLU(RMSNorm_d0(x))) + RMSNorm_e(MoE(RMSNorm_e0(x))) )'
        : isGatedShared
          ? 'y_shared = σ(x · W_gs) ⊙ SwiGLU_shared(x),   y = y_routed + y_shared'
          : isAvg
            ? 'y = 0.5 · (y_routed + SwiGLU_shared(x))'
            : 'y = y_routed + SwiGLU_shared(x),   d_shared = E_s · d_exp',
      svg: svgFrame(
        ctx, 'moe_shared_expert',
        isFork ? 'PARALLEL DENSE GEGLU + MOE FORK' : isGatedShared ? 'SIGMOID-GATED SHARED EXPERT' : 'ALWAYS-ON SHARED EXPERT BRANCH',
        `共享条数=${esSym} · 合并中间维=${sInnerSym}`,
        svgBody,
        hasShared ? '系统级红利：在多机推理中，共享专家的本地 GEMM 可完美重叠稀疏路由的 All-to-All 通信窗口' : '对照说明：本模型 shared=0，全部 FFN 预算用于路由专家'
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, dSym),
        output: shp(ctx, B, Tq, dSym),
        params: isPos(params) ? `${fParams(ctx, params)} / 层（100% 激活，${fBytes(ctx, params * bytes)}）` : (hasShared ? '3·D·d_shared' : '0（本模型未启用共享专家）'),
        kvOrState: '无 KV 缓存（常驻每张计算卡，无需 EP 跨卡分发）',
        flops: isPos(flops) ? `${fFlops(ctx, flops)} / 层` : (hasShared ? '6·B·T·D·d_shared' : '0'),
      },
      dataflow: [
        { step: 1, op: isFork ? '支路独立前置 RMSNorm' : '免路由直入共享通道', inShape: shp(ctx, B, Tq, dSym), weightShape: isFork ? shp(ctx, dSym) : '—', outShape: shp(ctx, B, Tq, dSym), note: isFork ? '稠密支路拥有独立的归一化参数' : '所有 Token 100% 本地并行执行，零路由开销' },
        { step: 2, op: '合并 Gate+Up 投影', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym, isPos(totalSharedInner) ? 2 * totalSharedInner : `2·${sInnerSym}`), outShape: shp(ctx, B, Tq, isPos(totalSharedInner) ? 2 * totalSharedInner : `2·${sInnerSym}`), note: `多条共享专家可直接拼成单块大矩阵（宽 ${sInnerSym}）一次性算完` },
        { step: 3, op: `${isFork ? 'GeGLU' : 'SwiGLU'} 激活与门控`, inShape: `${shp(ctx, B, Tq, sInnerSym)} × 2`, weightShape: '—', outShape: shp(ctx, B, Tq, sInnerSym), note: '提取通用句法与高频常识表征' },
        { step: 4, op: '共享下投影 W_down', inShape: shp(ctx, B, Tq, sInnerSym), weightShape: shp(ctx, sInnerSym, dSym), outShape: shp(ctx, B, Tq, dSym), note: `投影回主干维度 ${dSym}（计算时间与路由 All-to-All 重叠）` },
        { step: 5, op: isGatedShared ? '乘输入 Sigmoid 门' : isFork ? '支路后置 RMSNorm' : isAvg ? '加权均值归约 (÷2)' : '直加汇入路由输出', inShape: shp(ctx, B, Tq, dSym), weightShape: isGatedShared ? shp(ctx, dSym, 1) : isFork ? shp(ctx, dSym) : '—', outShape: shp(ctx, B, Tq, dSym), note: isGatedShared ? '标量门 σ(W_gs x) 动态控制共享支路幅度' : isFork ? '先做支路后归一化，再与专家支路相加' : '形成完整 MoE 层输出' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `${isFork ? 'ParallelDenseGeGLUFork' : isGatedShared ? 'GatedSharedExpert' : 'SharedExpertFFN'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class ${isFork ? 'ParallelDenseGeGLUFork' : isGatedShared ? 'GatedSharedExpert' : 'SharedExpertFFN'}(nn.Module):
    """${ctx.name} ${isFork ? '并行稠密 GeGLU 支路 (含独立前/后 RMSNorm)' : isGatedShared ? 'Sigmoid 门控共享专家通路' : '常驻共享专家通路 (通信-计算天然重叠)'}"""
    def __init__(
        self,
        d_model: int = ${pyD},
        d_shared: int = ${pyS},
    ):
        super().__init__()
        self.d_model = d_model
        self.d_shared = d_shared
        ${isFork ? 'self.pre_norm = nn.RMSNorm(d_model)\n        ' : ''}# 多条共享专家权重沿中间维合并，单次大 GEMM 算完并与 EP 通信重叠
        self.gate_up = nn.Linear(d_model, 2 * d_shared, bias=False)
        self.down = nn.Linear(d_shared, d_model, bias=False)
        ${isGatedShared ? 'self.shared_gate = nn.Linear(d_model, 1, bias=False)' : isFork ? 'self.post_norm = nn.RMSNorm(d_model)' : ''}

    def forward(self, x: torch.Tensor, y_routed: torch.Tensor) -> torch.Tensor:
        # x, y_routed: [${B}, ${Tq}, ${pyD}]
        h_in = ${isFork ? 'self.pre_norm(x)' : 'x'}                                  # [${B}, ${Tq}, ${pyD}]
        g, u = self.gate_up(h_in).chunk(2, dim=-1)         # 各 [${B}, ${Tq}, ${pyS}]
        act = ${isFork ? 'F.gelu(g, approximate="tanh")' : 'F.silu(g)'}              # [${B}, ${Tq}, ${pyS}]
        y_s = self.down(act * u)                           # [${B}, ${Tq}, ${pyD}]
        ${isGatedShared ? 'gate = torch.sigmoid(self.shared_gate(x))          # [' + B + ', ' + Tq + ', 1]\n        return y_routed + gate * y_s                       # 动态调节共享权重' : isFork ? 'return y_routed + self.post_norm(y_s)              # 随后接合并后 RMSNorm' : isAvg ? 'return 0.5 * (y_routed + y_s)                      # 均值归约稳住方差' : 'return y_routed + y_s                              # 直接叠加汇入残差流'}`,
      insights: [
        { label: '显存 / 计算收益', text: hasShared ? '共享专家常驻本地无需跨机分发，正好在路由专家等待 All-to-All 网络通信的空窗期并行算完，几乎“免费”掩盖通信延迟。' : '取消共享专家减少了一套常驻稠密权重，但对路由器的负载均衡与细粒度专家稳定性提出更高要求。' },
        { label: '架构设计权衡', text: isGatedShared ? '相比无门控硬相加，仅多出 D 个参数的 Sigmoid 门控能让模型按语境决定“听通用的还是听专精的”，减少共享与路由支路梯度拉扯。' : '实验表明，将高频通用知识卸载给 1–2 条共享专家可大幅降低路由专家之间的权重冗余，提高有效容量利用率。' },
        { label: '本模型实测特征', text: isFork ? `${ctx.name} 拥有 ${sInnerSym} 维独立稠密 GeGLU 支路 + ${dVal(ctx, p?.experts, 'E')} 选 ${dVal(ctx, p?.top, 'K')} 稀疏专家支路。` : `${ctx.name} 共享专家配置：${esSym}（合并中间维 ${sInnerSym}）${isGatedShared ? '，启用 Sigmoid 输出门' : isAvg ? '，采用 ÷2 平均汇合' : ''}。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'moe',
    };
  }

  /* 10. moe_latent_shortcut: LatentMoE 潜空间专家 OR Shortcut MoE / 恒等跳过候选 */
  function moe_latent_shortcut(ctx) {
    const { p, B, Tq, D, dexp, E, K, dlat, bytes } = ctx;
    const isLatent = isPos(dlat) || isPos(p?.latent);
    const latD = isPos(dlat) ? dlat : (isPos(p?.latent) ? p.latent : null);
    const idSlots = isPos(p?.identity) ? p.identity : 0;
    const skipSlots = isPos(p?.skipExpert) ? p.skipExpert : 0;
    const isShortcut = !isLatent && (idSlots > 0 || skipSlots > 0 || p?.stack === 'paired');

    const dSym = dVal(ctx, D, 'D');
    const latSym = dVal(ctx, latD, 'd_lat');
    const expSym = dVal(ctx, dexp, 'd_exp');
    const eSym = dVal(ctx, E, 'E');
    const kSym = dVal(ctx, K, 'K');
    const ratio = isLatent && isPos(D) && isPos(latD) ? (D / latD).toFixed(1) : '—';
    const N = B * Tq;

    const projParams = isLatent && isPos(D) && isPos(latD) ? 2 * D * latD : null;
    const commSaved = isLatent && isPos(D) && isPos(latD) ? `${((1 - latD / D) * 100).toFixed(0)}%` : '50%–75%';

    const svgBody = isLatent
      ? (
        sBox(ctx, 16, 98, 92, 52, '主干隐藏态 x', shp(ctx, N, dSym), 'slate') +
        sWire('moe_latent_shortcut', 'M108 124 H142', 'ink') +
        sBox(ctx, 142, 94, 108, 60, 'W_lat_down', `${dSym} → ${latSym}`, 'teal') +
        sWire('moe_latent_shortcut', 'M250 124 H288', 'teal') +
        sPill(ctx, 269, 98, `${ratio}× 压缩`, 'teal') +
        `<rect x="288" y="56" width="218" height="136" rx="10" fill="${PAL.redTint}" stroke="${PAL.redRule}" stroke-width="1.35" stroke-dasharray="4 3"/>` +
        `<text x="397" y="74" text-anchor="middle" font-size="10.2" font-weight="700" fill="${PAL.red}">潜空间 EP All-to-All & 专家群</text>` +
        sBox(ctx, 304, 88, 186, 44, `${eSym} 选 ${kSym} 潜在专家`, `${latSym} ↔ ${expSym} (降维计算)`, 'red') +
        sBox(ctx, 304, 140, 186, 38, '潜空间加权求和 Σ g_i·E_i(z)', `[${N}, ${latSym}]`, 'gold') +
        sWire('moe_latent_shortcut', 'M506 124 H544', 'teal') +
        sBox(ctx, 544, 94, 118, 60, 'W_lat_up 升维', `${latSym} → ${dSym}`, 'dark')
      )
      : (
        sBox(ctx, 18, 134, 102, 48, '首段 Norm 态', shp(ctx, B, Tq, dSym), 'slate') +
        sWire('moe_latent_shortcut', 'M120 158 H164', 'ink') +
        sWire('moe_latent_shortcut', 'M142 158 V78 H194', 'red', true) +
        sBox(ctx, 164, 134, 114, 48, '稠密 FFN ①', '本地计算窗口', 'gold') +
        sWire('moe_latent_shortcut', 'M278 158 H310', 'ink') +
        sBox(ctx, 310, 134, 114, 48, '第二段 MLA ②', '通信继续重叠', 'teal') +
        sWire('moe_latent_shortcut', 'M424 158 H456', 'ink') +
        sBox(ctx, 456, 134, 114, 48, '稠密 FFN ②', '本地算完汇合', 'gold') +
        sBox(ctx, 194, 52, 344, 52, `跨段 Shortcut MoE (${eSym} 学习 + ${idSlots || skipSlots || 0} ${idSlots ? '恒等' : '跳过'}槽)`, `与下方稠密/注意力串行段异步重叠，选中恒等槽时零算力直通`, 'red') +
        sWire('moe_latent_shortcut', 'M538 78 H614 V144', 'red') +
        sWire('moe_latent_shortcut', 'M570 158 H600', 'ink') +
        sOp(614, 158, '+', 14, 'red') +
        sWire('moe_latent_shortcut', 'M628 158 H660', 'ink')
      );

    const pyD = isPos(D) ? D : 4096;
    const pyLat = isPos(latD) ? latD : 1024;
    const pyExp = isPos(dexp) ? dexp : 2048;
    const pyE = isPos(E) ? E : 256;
    const pyK = isPos(K) ? K : 8;

    return {
      id: 'moe_latent_shortcut',
      name: isLatent ? `潜在空间 MoE (LatentMoE · ${latSym} 维)` : `跨段捷径与${idSlots ? '恒等' : '跳过'}专家 MoE (Shortcut MoE)`,
      enName: isLatent ? `Latent-Space MoE · Down(${dSym}→${latSym}) → Sparse Experts → Up(${latSym}→${dSym})` : 'Shortcut MoE & Zero-Compute Identity/Skip Expert Slots',
      category: 'moe',
      categoryLabel: '稀疏专家混合 (MoE)',
      tagline: isLatent
        ? `先将主干 ${dSym} 维降维至 ${latSym} 维潜空间再做跨卡路由与专家计算，直降 ${commSaved} All-to-All 通信与专家权重体积。`
        : `通过跨段捷径将重型 MoE 通信隐藏在稠密块执行窗口中，并引入 ${idSlots || skipSlots} 个零算力${idSlots ? '恒等' : '跳过'}候选实现动态省算。`,
      summary: isLatent
        ? `${ctx.name} 采用 LatentMoE 瓶颈架构：共享降维矩阵 W_lat_down 将 ${dSym} 维主干特征压至 ${latSym} 维（${ratio}× 压缩），使全部 ${eSym} 个专家的输入/输出维度和跨机 All-to-All 通信字节同步缩水 ${ratio} 倍；省出的带宽预算可支撑更高的 Top-K（${kSym} 个活跃专家），最后由 W_lat_up 恢复到 ${dSym} 维。`
        : `${ctx.name} 结合了两种前沿稀疏优化：(1) 在 ${eSym} 个常规学习专家外加入 ${idSlots || skipSlots || '若干'} 个零算力${idSlots ? '恒等' : '跳过'}槽，简单 Token 路由到零算力槽即可跳过 FFN 矩阵乘；(2) ${p?.stack === 'paired' ? 'Shortcut MoE 从首段读取状态并跨段异步执行，把耗时的 All-to-All 通信完全掩盖在后续 MLA 与稠密 FFN 计算之下。' : '实现按 Token 难度自适应分配算力。'}`,
      formula: isLatent
        ? `z = x W_lat_down ∈ ℝ^{${latSym}},   y = ( Σ_{i∈TopK} g_i · E_i(z) ) · W_lat_up ∈ ℝ^{${dSym}}`
        : 'y_block = SubBlock₂(SubBlock₁(x)) + Σ_{i∈Learned} g_i E_i(x₁) + Σ_{j∈Identity} g_j · 0',
      svg: svgFrame(
        ctx, 'moe_latent_shortcut',
        isLatent ? `LATENT-SPACE MOE (${dSym} → ${latSym} → ${dSym})` : 'SHORTCUT MOE & ZERO-COMPUTE IDENTITY SLOTS',
        isLatent ? `通信压缩 ${ratio}× · 激活 Top-${kSym}` : `${eSym} 学习 + ${idSlots || skipSlots} 零算力槽`,
        svgBody,
        isLatent ? `共享升降维投影参数仅 ${isPos(projParams) ? fParams(ctx, projParams) : '2·D·d_lat'}，却让全层 E 个专家权重同步缩小 ${ratio}×` : '计算-通信异步重叠（ScMoE / Zero-Compute）大幅压低超大规模 MoE 推理延迟'
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, dSym),
        output: shp(ctx, B, Tq, dSym),
        params: isLatent
          ? (isPos(projParams) ? `升降维 ${fParams(ctx, projParams)}；专家矩阵按 ${ratio}× 缩减` : '2·D·d_lat + E·3·d_lat·d_exp')
          : `${idSlots || skipSlots} 个恒等/跳过槽消耗 0 参数`,
        kvOrState: isLatent ? `All-to-All 通信负载直降 ${commSaved}（单 Token 仅传 ${latSym} 维）` : '零额外 KV；跨段保留首段隐藏态引用',
        flops: isLatent
          ? (isPos(D) && isPos(latD) ? `升降维 ${fFlops(ctx, 4 * N * D * latD)} + 潜空间专家降算 ${ratio}×` : '4·N·D·d_lat + 6·N·K·d_lat·d_exp')
          : '选中零算力槽的 Token 动态免除对应专家 FLOPs',
      },
      dataflow: isLatent ? [
        { step: 1, op: '主干特征输入', inShape: shp(ctx, N, dSym), weightShape: '—', outShape: shp(ctx, N, dSym), note: `读取 ${dSym} 维归一化隐藏状态` },
        { step: 2, op: 'W_lat_down 潜空间降维', inShape: shp(ctx, N, dSym), weightShape: shp(ctx, dSym, latSym), outShape: shp(ctx, N, latSym), note: `在分发前将向量压缩 ${ratio}× 至 ${latSym} 维` },
        { step: 3, op: '潜空间 EP All-to-All 分发', inShape: shp(ctx, N, latSym), weightShape: '—', outShape: `[${N}·${kSym}, ${latSym}]`, note: `跨卡通信量仅为常规 MoE 的 1/${ratio}，缓解互联带宽瓶颈` },
        { step: 4, op: `潜空间 ${eSym} 选 ${kSym} 专家计算`, inShape: `[${N}·${kSym}, ${latSym}]`, weightShape: `[${eSym}, ${latSym}↔${expSym}]`, outShape: `[${N}, ${kSym}, ${latSym}]`, note: `每个专家在窄端口 ${latSym} 维上读写，权重体量同步缩小 ${ratio}×` },
        { step: 5, op: '潜空间加权汇合', inShape: shp(ctx, N, kSym, latSym), weightShape: shp(ctx, N, kSym), outShape: shp(ctx, N, latSym), note: '在低维潜空间完成加权求和后再还原宽度' },
        { step: 6, op: 'W_lat_up 升维回主干', inShape: shp(ctx, N, latSym), weightShape: shp(ctx, latSym, dSym), outShape: shp(ctx, N, dSym), note: `还原至 ${dSym} 维并与共享专家/残差汇合` },
      ] : [
        { step: 1, op: '首段状态旁路分流', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: '从块内第一段读取归一化特征，提前发射 MoE 路由请求' },
        { step: 2, op: '扩展路由打分 (含零算力槽)', inShape: shp(ctx, N, dSym), weightShape: `[${dSym}, ${eSym}+${idSlots || skipSlots}]`, outShape: `Top-${kSym} 索引/权重`, note: `路由器可同时选中常规学习专家与 ${idSlots || skipSlots} 个零算力槽` },
        { step: 3, op: '零算力槽过滤', inShape: `Top-${kSym} 列表`, weightShape: '—', outShape: `仅活跃学习专家子集 (≤${kSym})`, note: '命中恒等/跳过槽的分支直接跳过 GEMM 与通信，按需省算' },
        { step: 4, op: '异步通信-计算重叠', inShape: `稀疏分发 Token`, weightShape: '学习专家群', outShape: shp(ctx, N, dSym), note: '在主干顺序执行稠密 FFN 与第二段 MLA 期间，后台并行完成 MoE All-to-All' },
        { step: 5, op: '块末残差汇合 (+)', inShape: `主干态 + Shortcut MoE 态`, weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: '在逻辑块终点将捷径专家结果一次性加回主干流' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `${isLatent ? 'LatentMoEBlock' : 'ShortcutIdentityMoE'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code: isLatent ? `import torch
import torch.nn as nn

class LatentMoEBlock(nn.Module):
    """${ctx.name} LatentMoE (${pyD} → ${pyLat} 潜空间路由与专家计算)"""
    def __init__(
        self,
        d_model: int = ${pyD},
        d_latent: int = ${pyLat},
        n_experts: int = ${pyE},
        top_k: int = ${pyK},
    ):
        super().__init__()
        self.top_k = top_k
        self.router = nn.Linear(d_model, n_experts, bias=False)
        self.lat_down = nn.Linear(d_model, d_latent, bias=False)
        self.lat_up = nn.Linear(d_latent, d_model, bias=False)
        self.expert_proj = nn.Parameter(torch.empty(n_experts, d_latent, d_latent))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]
        probs = torch.sigmoid(self.router(x.float()))       # [${B}, ${Tq}, ${pyE}]
        w, idx = torch.topk(probs, self.top_k, dim=-1)      # 各 [${B}, ${Tq}, ${pyK}]
        w = (w / (w.sum(dim=-1, keepdim=True) + 1e-9)).to(x.dtype)
        # 1. 降维至 ${pyLat} 维潜空间，EP All-to-All 通信量直降 ${ratio}×
        z = self.lat_down(x)                                # [${B}, ${Tq}, ${pyLat}]
        # 2. 在潜空间内完成稀疏专家计算与加权求和 (示意单层映射)
        z_out = torch.zeros_like(z)                         # [${B}, ${Tq}, ${pyLat}]
        for k in range(self.top_k):
            # 实际替换为 Grouped GEMM SwiGLU(${pyLat} -> ${pyExp} -> ${pyLat})
            z_out = z_out + w[..., k:k+1] * z
        # 3. 还原回主干 ${pyD} 维
        return self.lat_up(z_out)                           # [${B}, ${Tq}, ${pyD}]` : `import torch
import torch.nn as nn

class ShortcutIdentityMoE(nn.Module):
    """${ctx.name} 含零算力恒等/跳过槽的跨段 Shortcut MoE"""
    def __init__(
        self,
        d_model: int = ${pyD},
        n_learned: int = ${pyE},
        n_zero_slots: int = ${idSlots || skipSlots || 1},
        top_k: int = ${pyK},
    ):
        super().__init__()
        self.n_learned = n_learned
        self.top_k = top_k
        self.router = nn.Linear(d_model, n_learned + n_zero_slots, bias=False)

    def forward(self, x_tap: torch.Tensor, h_dense_end: torch.Tensor) -> torch.Tensor:
        # x_tap (首段旁路), h_dense_end (末段主干): 各 [${B}, ${Tq}, ${pyD}]
        probs = torch.softmax(self.router(x_tap.float()), dim=-1)
        w, idx = torch.topk(probs, self.top_k, dim=-1)      # 各 [${B}, ${Tq}, ${pyK}]
        # 过滤掉 idx >= n_learned 的零算力恒等/跳过槽，仅路由真实学习专家
        active_mask = idx < self.n_learned                  # [${B}, ${Tq}, ${pyK}]
        eff_weight = (w * active_mask).sum(dim=-1, keepdim=True).to(x_tap.dtype)
        # 生产中此处异步等待后台专家 All-to-All 结果并加回末段主干
        y_moe = eff_weight * x_tap                          # [${B}, ${Tq}, ${pyD}] 占位示意
        return h_dense_end + y_moe                          # [${B}, ${Tq}, ${pyD}]`,
      insights: [
        { label: '显存 / 计算收益', text: isLatent ? `LatentMoE 同时打通“权重显存”与“多机通信”两大瓶颈：${dSym}→${latSym} 降维使每层专家通信与内存同步缩减 ${ratio}×。` : '跨段 Shortcut MoE 打破了单层内“先注意力再 MoE”的严格串行依赖，使慢速网络通信与本地高密度矩阵乘并发执行。' },
        { label: '架构设计权衡', text: isLatent ? '潜空间瓶颈限制了单专家的秩上限，因此常配合显著提高的激活专家数（如 Nemotron 3 Super 的 512 选 22）弥补单专家表达深度。' : '引入零算力恒等/跳过槽相当于让模型学会“动态早退 FFN”，但需 careful 控制门控归一化，避免简单 Token 过度跳过影响长程推理。' },
        { label: '本模型实测特征', text: isLatent ? `${ctx.name} 潜空间宽度 ${latSym}（相对主干 ${dSym} 压缩 ${ratio}×），路由 ${eSym} 选 ${kSym}。` : `${ctx.name} 采用 ${eSym} 学习专家 + ${idSlots || skipSlots} 零算力槽（总候选 ${isPos(E) ? E + idSlots + skipSlots : 'E+Z'} 选 ${kSym}）。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'moe',
    };
  }

  /* 11. moe_weighted_sum: 细粒度算子 — 按权重求和 / MoE 汇合 + */
  function moe_weighted_sum(ctx) {
    const { p, B, Tq, D, K, Es, dlat, bytes } = ctx;
    const isFork = Boolean(p?.expertFork);
    const isAvg = p?.sharedReduce === 'average';
    const hasShared = isFork || (isPos(Es) && Es > 0);
    const aggDim = isPos(dlat) ? dlat : (isPos(D) ? D : null);
    const dSym = dVal(ctx, aggDim, 'D');
    const kSym = dVal(ctx, K, 'K');
    const N = B * Tq;
    const flops = isPos(aggDim) && isPos(K) ? 2 * N * K * aggDim : null;
    const mem = isPos(aggDim) && isPos(K) ? N * (K + 1) * aggDim * bytes : null;

    const svgBody =
      sBox(ctx, 18, 52, 134, 42, '活跃专家输出 E_{i₁..iₖ}', `[${N}, ${kSym}, ${dSym}]`, 'red') +
      sBox(ctx, 18, 108, 134, 42, '归一化路由权重 g', `[${N}, ${kSym}, 1]`, 'gold') +
      sWire('moe_weighted_sum', 'M152 73 H196 V94', 'red') +
      sWire('moe_weighted_sum', 'M152 129 H196 V112', 'gold') +
      sOp(196, 103, '×', 13, 'gold') +
      sWire('moe_weighted_sum', 'M209 103 H250', 'ink') +
      sBox(ctx, 250, 74, 152, 58, 'FP32 加权归约 Σ', `scatter_add (${kSym} 路)`, 'dark') +
      (hasShared
        ? (
          sBox(ctx, 18, 174, 384, 42, isFork ? '并行稠密 GeGLU（已做支路后 RMSNorm）' : p?.gatedShared ? 'Sigmoid 门控共享专家输出 σ(W_gs x)·y_s' : '常开共享专家输出 y_shared', `[${N}, ${dSym}]`, 'teal') +
          sWire('moe_weighted_sum', 'M402 103 H454 V126', 'ink') +
          sWire('moe_weighted_sum', 'M402 195 H454 V154', 'teal') +
          sOp(454, 140, '+', 14, 'red') +
          sWire('moe_weighted_sum', 'M468 140 H514', 'ink') +
          sBox(ctx, 514, 112, 148, 56, isAvg ? '均值输出 ÷2' : isFork ? '送入合并 RMSNorm' : 'MoE 最终输出', shp(ctx, B, Tq, dSym), 'slate')
        )
        : (
          sWire('moe_weighted_sum', 'M402 103 H490', 'ink') +
          sPill(ctx, 446, 82, 'FP32→' + (ctx.dtype || 'BF16'), 'ink') +
          sBox(ctx, 490, 76, 168, 54, 'MoE 最终汇总输出', shp(ctx, B, Tq, dSym), 'slate')
        ));

    const pyD = isPos(aggDim) ? aggDim : 4096;
    const pyK = isPos(K) ? K : 8;

    return {
      id: 'moe_weighted_sum',
      name: 'MoE 加权求和与支路汇合 (Σ g_i · E_i)',
      enName: 'Weighted Scatter-Add Combine · y = Σ g_k E_k(x) + y_shared',
      category: 'moe',
      categoryLabel: '稀疏专家混合 (MoE)',
      tagline: `按路由器赋予的标量权重对 ${kSym} 条选中专家输出执行 FP32 精度加权累加${hasShared ? '，再与常开共享/稠密支路汇合' : ''}。`,
      summary: `各入选专家算完并经 All-to-All 回传原位后，加权汇合算子将每个 Token 对应的 ${kSym} 个输出向量乘以门控标量 g_k 并求和。为避免 BF16/FP8 下多路正负向量相消导致的舍入截断误差，生产内核统一在 FP32 累加器内执行 scatter_add 后再回写低精度。`,
      formula: hasShared
        ? (isAvg ? `y = 0.5 · ( Σ_{k=1}^{${kSym}} g_k · E_{i_k}(x) + y_shared )` : `y = Σ_{k=1}^{${kSym}} g_k · E_{i_k}(x) + ${p?.gatedShared ? 'σ(W_gs x) ⊙ ' : ''}y_shared`)
        : `y = Σ_{k=1}^{${kSym}} g_k · E_{i_k}(x)`,
      svg: svgFrame(
        ctx, 'moe_weighted_sum',
        'MOE WEIGHTED SCATTER-ADD COMBINE',
        `Top-${kSym} 加权聚合 · FP32 累加`,
        svgBody,
        '关键数值细节：使用 FP32 累加器规避多路大向量在 BF16/FP8 下的精度坍塌'
      ),
      ioSummary: {
        input: `专家输出 ${shp(ctx, N, kSym, dSym)} + 权重 ${shp(ctx, N, kSym)}`,
        output: shp(ctx, B, Tq, dSym),
        params: '0（无权重，纯归约与通信结合算子）',
        kvOrState: `合并访存体积：${isPos(mem) ? fBytes(ctx, mem) : '(K+1)·N·D·bytes'}`,
        flops: isPos(flops) ? `${fFlops(ctx, flops)} / 层（带宽受限）` : '2·N·K·D',
      },
      dataflow: [
        { step: 1, op: 'EP All-to-All 逆向回传', inShape: `远端专家输出 [${N}·${kSym}, ${dSym}]`, weightShape: '—', outShape: shp(ctx, N, kSym, dSym), note: '将分布在不同 GPU 上的专家计算结果送回原 Token 所在卡' },
        { step: 2, op: '路由权重广播相乘', inShape: `${shp(ctx, N, kSym, dSym)} × ${shp(ctx, N, kSym, 1)}`, weightShape: '—', outShape: `FP32 ${shp(ctx, N, kSym, dSym)}`, note: '按各专家自信度缩放特征幅度（在寄存器内升至 FP32）' },
        { step: 3, op: `沿 K=${kSym} 维加权求和`, inShape: `FP32 ${shp(ctx, N, kSym, dSym)}`, weightShape: '—', outShape: `FP32 ${shp(ctx, N, dSym)}`, note: '通过融合 scatter_add 合并回单 Token 表征' },
        { step: 4, op: hasShared ? '融合共享/并行稠密支路' : '降精度转回主干格式', inShape: shp(ctx, N, dSym), weightShape: '—', outShape: shp(ctx, N, dSym), note: hasShared ? (isAvg ? '与共享专家相加后 ÷2' : '叠加常开共享支路输出') : `回写 ${ctx.dtype || 'BF16'}` },
        { step: 5, op: '恢复序列形状 [B, T, D]', inShape: shp(ctx, N, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: '交付主干残差连接（或 LatentMoE 上投影）' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `MoEWeightedCombine (nn.Module) — 已注入 ${ctx.name} 超参`,
      code: `import torch
import torch.nn as nn

class MoEWeightedCombine(nn.Module):
    """${ctx.name} MoE Top-${pyK} FP32 加权归约与支路汇合算子"""
    def __init__(self, top_k: int = ${pyK}, d_out: int = ${pyD}):
        super().__init__()
        self.top_k = top_k
        self.d_out = d_out

    def forward(
        self,
        expert_outs: torch.Tensor,               # [${N}, ${pyK}, ${pyD}]
        topk_w: torch.Tensor,                    # [${N}, ${pyK}]
        shared_out: torch.Tensor | None = None,  # [${N}, ${pyD}]
    ) -> torch.Tensor:
        assert expert_outs.shape[1] == self.top_k and expert_outs.shape[2] == self.d_out
        # 强制在 FP32 中做乘加归约，防止多专家正负向量在 BF16/FP8 下累加失真
        w_fp32 = topk_w.float().unsqueeze(-1)              # [${N}, ${pyK}, 1]
        weighted = expert_outs.float() * w_fp32            # [${N}, ${pyK}, ${pyD}]
        y = weighted.sum(dim=1)                            # [${N}, ${pyD}]
        if shared_out is not None:
            ${isAvg ? 'y = 0.5 * (y + shared_out.float())             # [' + N + ', ' + pyD + '] 均值归约稳住方差' : 'y = y + shared_out.float()                     # [' + N + ', ' + pyD + '] 融合常开共享支路'}
        return y.to(expert_outs.dtype)                     # [${N}, ${pyD}]`,
      insights: [
        { label: '显存 / 计算收益', text: '若将 Unpermute、乘权重、FP32 求和与共享支路加法拆成多个 PyTorch 算子会反复读写 HBM；DeepEP / Triton 融合内核可在一次写回内全部完成。' },
        { label: '架构设计权衡', text: `当激活专家数 K 较大（如 K=${kSym}）时，保持 FP32 累加对数学与代码推理的 logits 稳定性至关重要，否则容易在深层放大舍入噪声。` },
        { label: '本模型实测特征', text: `${ctx.name} 每 Token 聚合 ${kSym} 条路由专家输出${hasShared ? (isFork ? '并加合独立归一化后的稠密 GeGLU 分支' : isAvg ? '，再与共享支路取均值' : '并叠加强共享专家输出') : '（无共享支路）'}。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'moe',
    };
  }

  /* 12. final_norm: 最终归一化 (最终 RMSNorm / 最终 LayerNorm / 最终 L2 Norm) */
  function final_norm(ctx) {
    const { p, B, Tq, D, L, bytes } = ctx;
    const normKind = p?.norm || 'RMSNorm';
    const isLN = normKind === 'LayerNorm';
    const isL2 = normKind === 'L2 Norm';
    const dSym = dVal(ctx, D, 'D');
    const lSym = dVal(ctx, L, 'L');
    const params = isPos(D) ? (isLN ? 2 * D : D) : null;
    const flops = isPos(D) ? (isLN ? 6 : 4) * B * Tq * D : null;

    const svgBody =
      sBox(ctx, 20, 96, 126, 54, `末层残差流 x_${lSym}`, `${shp(ctx, B, Tq, dSym)}`, 'slate') +
      `<text x="83" y="166" text-anchor="middle" font-size="9.2" fill="${PAL.red}">累积方差 ~ O(${lSym})</text>` +
      sWire('final_norm', 'M146 123 H196', 'ink') +
      sBox(ctx, 196, 88, 162, 70, isLN ? 'FP32 均值 & 方差统计' : 'FP32 RMS 均方根统计', isLN ? 'μ, σ² = mean/var(x)' : 'rms = √(mean(x²) + ε)', 'gold') +
      sWire('final_norm', 'M358 123 H406', 'gold') +
      sBox(ctx, 406, 94, 134, 58, isLN ? '归一化 · γ + β' : '归一化 · 缩放 γ', `权重 ${shp(ctx, dSym)}`, 'teal') +
      sWire('final_norm', 'M540 123 H586', 'teal') +
      sBox(ctx, 586, 96, 78, 54, 'LM Head', '词表投影', 'dark') +
      sPill(ctx, 382, 100, 'FP32', 'gold') +
      sPill(ctx, 563, 148, '定锚分布', 'teal');

    const pyD = isPos(D) ? D : 4096;
    const code = isLN ? `import torch
import torch.nn as nn

class FinalLayerNorm(nn.Module):
    """${ctx.name} 最终 LayerNorm（在进入 LM Head 前收束 ${lSym} 层累加残差流）"""
    def __init__(self, d_model: int = ${pyD}, eps: float = 1e-5):
        super().__init__()
        self.d_model = d_model
        self.weight = nn.Parameter(torch.ones(d_model))    # [${pyD}]
        self.bias = nn.Parameter(torch.zeros(d_model))     # [${pyD}]
        self.eps = eps

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]  (Pre-Norm 末层方差随深度 O(${lSym}) 累积)
        assert x.shape[-1] == self.d_model
        # 必须在 FP32 中计算均值与方差，避免大值激活平方和下溢/溢出
        x_fp32 = x.float()                                 # [${B}, ${Tq}, ${pyD}]
        mean = x_fp32.mean(dim=-1, keepdim=True)           # [${B}, ${Tq}, 1]
        var = (x_fp32 - mean).pow(2).mean(dim=-1, keepdim=True)  # [${B}, ${Tq}, 1]
        normed = (x_fp32 - mean) * torch.rsqrt(var + self.eps)   # [${B}, ${Tq}, ${pyD}]
        out = normed.to(x.dtype) * self.weight + self.bias # [${B}, ${Tq}, ${pyD}]
        return out` : `import torch
import torch.nn as nn

class FinalRMSNorm(nn.Module):
    """${ctx.name} 最终 ${normKind}（锚定末层残差流范数，稳住词表 Logits 分布）"""
    def __init__(self, d_model: int = ${pyD}, eps: float = 1e-6):
        super().__init__()
        self.d_model = d_model
        self.weight = nn.Parameter(torch.ones(d_model))    # [${pyD}]
        self.eps = eps

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        # x: [${B}, ${Tq}, ${pyD}]  (历经 ${lSym} 层残差叠加，方差呈 O(${lSym}) 增长)
        assert x.shape[-1] == self.d_model
        # 强制 FP32 均方根归约，消除通道离群值导致的 FP16 平方溢出
        x_fp32 = x.float()                                 # [${B}, ${Tq}, ${pyD}]
        mean_sq = x_fp32.pow(2).mean(dim=-1, keepdim=True) # [${B}, ${Tq}, 1]
        inv_rms = torch.rsqrt(mean_sq + self.eps)          # [${B}, ${Tq}, 1]
        normed = (x_fp32 * inv_rms).to(x.dtype)            # [${B}, ${Tq}, ${pyD}]
        return normed * self.weight                        # [${B}, ${Tq}, ${pyD}]`;

    return {
      id: 'final_norm',
      name: `最终 ${normKind} (输出前归一化)`,
      enName: isLN ? 'Final LayerNorm (Pre-Unembedding Anchor)' : `Final ${normKind} (Pre-Unembedding Anchor)`,
      category: 'io',
      categoryLabel: '输出与预测头',
      tagline: `紧接最后一层残差流与 LM Head 之间，将历经 ${lSym} 层累加后发散的 ${dSym} 维激活重新锚定到受控范数超球面上。`,
      summary: `在 Pre-Norm 架构中，每一层都在向主干残差流叠加增量，经过 ${lSym} 层后隐藏状态的欧氏范数会膨胀至初始值的 √${lSym} 倍以上并伴随通道离群值。若直接送入词表投影矩阵 W_lm，会导致 Softmax 温度失控与梯度爆炸；最终 ${normKind} 仅用 ${isPos(params) ? fParams(ctx, params) : 'D'} 个参数即可稳住末态几何分布。`,
      formula: isLN
        ? 'h_final = γ ⊙ (x_L − μ) / √(σ² + ε) + β,   γ, β ∈ ℝ^D'
        : 'h_final = γ ⊙ x_L / √( (1/D) Σ x_{L,i}² + ε ),   γ ∈ ℝ^D',
      svg: svgFrame(
        ctx, 'final_norm',
        `FINAL ${normKind.toUpperCase()} BEFORE LM HEAD`,
        `L=${lSym} 层末态 → D=${dSym} · 参数 ${isPos(params) ? fParams(ctx, params) : 'D'}`,
        svgBody,
        '关键工程约定：RMS/方差统计务必在 FP32 中执行，避免大范数平方在 FP16/BF16 下溢出'
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, dSym),
        output: shp(ctx, B, Tq, dSym),
        params: isPos(params) ? `${num(ctx, params)} 个标量（${fBytes(ctx, params * bytes)}）` : (isLN ? '2·D' : 'D'),
        kvOrState: '无 KV 缓存（仅 1 次末层同步归约）',
        flops: isPos(flops) ? `${fFlops(ctx, flops)}（可忽略不计）` : '4·B·T·D',
      },
      dataflow: [
        { step: 1, op: '接收末层残差流 x_L', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: `汇集全部 ${lSym} 层注意力与 FFN 更新的最终隐藏表示` },
        { step: 2, op: '升精度至 FP32', inShape: `${ctx.dtype || 'BF16'} ${shp(ctx, B, Tq, dSym)}`, weightShape: '—', outShape: `FP32 ${shp(ctx, B, Tq, dSym)}`, note: '防止大值激活平方和发生 FP16 溢出（>65504）' },
        { step: 3, op: isLN ? '计算通道均值 μ 与方差 σ²' : '计算均方根 RMS', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, 1), note: '在单个 Warp/Block 共享内存内完成树形归约' },
        { step: 4, op: '归一化并乘缩放向量 γ', inShape: shp(ctx, B, Tq, dSym), weightShape: shp(ctx, dSym), outShape: shp(ctx, B, Tq, dSym), note: `恢复各通道相对权重${isLN ? '并叠加偏置 β' : ''}${p?.gemmaText ? '（Gemma 系列采用 (1 + γ) 零中心化偏移）' : ''}` },
        { step: 5, op: '交付 LM Head 词表投影', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, Tq, dSym), note: '推理预填充阶段常在此后立即仅切取最后 1 个 Token 送入 LM Head' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `${isLN ? 'FinalLayerNorm' : 'FinalRMSNorm'} (nn.Module) — 已注入 ${ctx.name} 超参`,
      code,
      insights: [
        { label: '显存 / 计算收益', text: '全模型仅此一层，参数量不到总参的 0.001%，推理阶段常在 Prefill 切出最后 1 个 Token 后才执行，耗时几乎为零。' },
        { label: '架构设计权衡', text: isLN ? 'LayerNorm 相比 RMSNorm 多出均值中心化与偏置 β，在大规模模型中被证实增益极小，因此现代大模型几乎全部迁移到更快的 RMSNorm。' : '在 Pre-Norm 架构中绝对不能省去 Final RMSNorm，否则末层残差流的能量会随深度失控，直接导致 LM Head 梯度剧烈震荡。' },
        { label: '本模型实测特征', text: `${ctx.name} 末层采用 ${normKind}（宽度 ${dSym}），紧邻词表大小 ${dVal(ctx, ctx.V, 'V')} 的输出投影头。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: isLN ? 'transformer' : 'modern-norm-ffn',
    };
  }

  /* 13. lm_head: 输出投影 LM Head (词表 Logits 显存墙、权重绑定、Soft-Capping 与采样) */
  function lm_head(ctx) {
    const { m, p, B, Tq, D, V, bytes } = ctx;
    const dSym = dVal(ctx, D, 'D');
    const vSym = dVal(ctx, V, 'V');
    const vShort = fmtShortDim(V, 'V');
    const params = isPos(D) && isPos(V) ? D * V : null;
    const flopsFull = isPos(D) && isPos(V) ? 2 * B * Tq * D * V : null;
    const flopsLast = isPos(D) && isPos(V) ? 2 * B * 1 * D * V : null;
    const logitsFullMem = isPos(V) ? B * Tq * V * bytes : null;
    const logitsFp32Mem = isPos(V) ? B * Tq * V * 4 : null;
    const logitsLastMem = isPos(V) ? B * 1 * V * bytes : null;

    const likelyTied = /gpt-2|llama-3-2|qwen3-0-6b|qwen3-4b|gemma-3|gemma-4|smollm|tiny/i.test(ctx.key || '');
    const hasSoftCap = /gemma-2/i.test(ctx.key || '');
    const isPrefill = ctx.mode === 'prefill' || Tq > 1;

    const svgBody =
      sBox(ctx, 16, 98, 108, 52, '末态 h_final', shp(ctx, B, Tq, dSym), 'slate') +
      sWire('lm_head', 'M124 124 H170', 'ink') +
      sBox(ctx, 170, 96, 100, 56, isPrefill ? '末位切片' : '单步解码', isPrefill ? `[:, -1:, :]` : `Tq=1`, 'teal') +
      sWire('lm_head', 'M270 124 H316', 'teal') +
      sBox(ctx, 316, 86, 134, 76, 'W_lm^T 词表投影', `${dSym} → ${vShort}`, 'dark') +
      `<text x="383" y="177" text-anchor="middle" font-size="9.2" font-weight="600" fill="${PAL.gold}">${esc(ctx, likelyTied ? '常见与嵌入表共享权重 (Tied)' : '独立非绑定权重 (Untied)')}</text>` +
      sWire('lm_head', 'M450 124 H494', 'red') +
      sBox(ctx, 494, 88, 168, 72, 'Logits → 采样解码', `全序列 ${isPos(logitsFullMem) ? fBytes(ctx, logitsFullMem) : 'B·T·V'}`, 'red') +
      `<text x="578" y="177" text-anchor="middle" font-size="9.2" fill="${PAL.red}">Temp / Top-P / Softmax → Token ID</text>` +
      sPill(ctx, 472, 100, `[${B},1,${vShort}]`, 'red') +
      (hasSoftCap ? sPill(ctx, 383, 68, 'Logit Soft-Cap (30.0)', 'gold') : '');

    const pyD = isPos(D) ? D : 4096;
    const pyV = isPos(V) ? V : 128256;

    return {
      id: 'lm_head',
      name: `输出投影与词表采样 (LM Head · V=${vShort})`,
      enName: 'Unembedding Projection (LM Head) & Sampling · h_final W_lm^T',
      category: 'io',
      categoryLabel: '输出与预测头',
      tagline: `将 ${dSym} 维末态映射至 ${vSym} 维超大词表 Logits；推理必做末位切片以避开单序列数 GB 级 Logits 显存墙！`,
      summary: `LM Head（反嵌入头）将最终归一化后的隐藏表示与词表矩阵 W_lm^T（${dSym} × ${vSym}）做内积，输出每个候选词元的未归一化对数概率（Logits）。当词表高达 128K–262K 时，全序列物化 [B, T, V] 张量极易引爆显存——因此推理预填充只计算最后 1 个位置 [:, -1:, :]，而训练期改用分块融合交叉熵（Chunked / Cut Cross-Entropy）。`,
      formula: hasSoftCap
        ? 'z = 30 · tanh((h_final · W_lm^T) / 30),   P(y_t | y_{<t}) = Softmax(z / τ)'
        : 'z = h_final · W_lm^T ∈ ℝ^{B × T_q × V},   P(y_t | y_{<t}) = Softmax(TopP(z / τ))',
      svg: svgFrame(
        ctx, 'lm_head',
        `UNEMBEDDING PROJECTION (LM HEAD) · VOCAB=${vSym}`,
        `W_lm=${dSym}×${vShort} · 权重 ${isPos(params) ? fParams(ctx, params) : 'D·V'}`,
        svgBody,
        isPos(logitsFp32Mem) && Tq > 1
          ? `显存墙警示：全序列 FP32 Logits 需 ${fBytes(ctx, logitsFp32Mem)}；仅算末 Token 仅需 ${fBytes(ctx, logitsLastMem)}（省 ${Tq}×）`
          : `单步解码产出 [${B}, 1, ${vShort}] Logits（${isPos(logitsLastMem) ? fBytes(ctx, logitsLastMem) : 'B·V·bytes'}），经温度与 Top-P 采样出下一词元`
      ),
      ioSummary: {
        input: shp(ctx, B, Tq, dSym),
        output: `全序列 ${shp(ctx, B, Tq, vSym)} / 推理末位 ${shp(ctx, B, 1, vSym)}`,
        params: isPos(params) ? `${fParams(ctx, params)}（${fBytes(ctx, params * bytes)}；${likelyTied ? '多与输入嵌入共享' : '独立存储'}）` : 'D · V',
        kvOrState: isPos(logitsFullMem) ? `全序列 Logits 显存 ${fBytes(ctx, logitsFullMem)}（FP32 Softmax 需 ${fBytes(ctx, logitsFp32Mem)}）` : 'B·T·V·bytes',
        flops: isPos(flopsFull) ? `全序列 ${fFlops(ctx, flopsFull)} / 仅末位 ${fFlops(ctx, flopsLast)}` : '2·B·T·D·V',
      },
      dataflow: [
        { step: 1, op: '推理末位切片 (Prefill 优化)', inShape: shp(ctx, B, Tq, dSym), weightShape: '—', outShape: shp(ctx, B, 1, dSym), note: '推理仅需预测下一个词元，跳过前 T-1 个位置直接避免 GB 级 Logits 分配' },
        { step: 2, op: 'W_lm^T 词表线性投影', inShape: shp(ctx, B, 1, dSym), weightShape: shp(ctx, dSym, vSym), outShape: shp(ctx, B, 1, vSym), note: `沿 ${vSym} 词表维常采用 Vocab-Parallel 并行切分（跨 TP 卡各算 V/TP 列）` },
        { step: 3, op: hasSoftCap ? 'Logit Soft-Capping + FP32' : '升精度至 FP32 数值保护', inShape: shp(ctx, B, 1, vSym), weightShape: '—', outShape: `FP32 ${shp(ctx, B, 1, vSym)}`, note: hasSoftCap ? '30·tanh(z/30) 软封顶极端值防止 Softmax 饱和' : 'LogSumExp 与采样必须在 FP32 下执行防止下溢' },
        { step: 4, op: '温度缩放 & Top-K / Top-P 核过滤', inShape: shp(ctx, B, 1, vSym), weightShape: '—', outShape: `截断分布 ${shp(ctx, B, 1, vSym)}`, note: '按 z / τ 重塑熵值并屏蔽累计概率超过 p 的长尾低概率词元' },
        { step: 5, op: 'Softmax + 多项式采样', inShape: shp(ctx, B, 1, vSym), weightShape: '—', outShape: shp(ctx, B, 1), note: '产出下一个 Token ID，回流至输入端进入下一轮自回归解码' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `LMHeadSampler (nn.Module) — 已注入 ${ctx.name} 超参`,
      code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class LMHeadSampler(nn.Module):
    """${ctx.name} 词表输出头 (V=${pyV}) 与 Top-P 采样器"""
    def __init__(self, d_model: int = ${pyD}, vocab_size: int = ${pyV}):
        super().__init__()
        self.lm_head = nn.Linear(d_model, vocab_size, bias=False)

    def forward(
        self,
        h_final: torch.Tensor,          # [${B}, ${Tq}, ${pyD}]
        temperature: float = 0.7,
        top_p: float = 0.9,
        only_last: bool = True,
    ) -> tuple[torch.Tensor, torch.Tensor]:
        # 1. 推理期只取最后一个位置，彻底避开全序列 [${B}, ${Tq}, ${pyV}] 显存爆炸
        h = h_final[:, -1:, :] if only_last else h_final   # [${B}, 1, ${pyD}]
        logits = self.lm_head(h).float()                   # [${B}, 1, ${pyV}]
        ${hasSoftCap ? 'logits = 30.0 * torch.tanh(logits / 30.0)          # Logit Soft-Capping\n        ' : ''}# 2. 温度缩放 + Top-P (Nucleus) 过滤
        scaled = logits[:, -1, :] / max(temperature, 1e-5) # [${B}, ${pyV}]
        sorted_logits, sorted_idx = torch.sort(scaled, descending=True, dim=-1)
        cum_probs = F.softmax(sorted_logits, dim=-1).cumsum(dim=-1)
        remove = cum_probs > top_p
        remove[..., 1:] = remove[..., :-1].clone()
        remove[..., 0] = False
        sorted_logits = sorted_logits.masked_fill(remove, float("-inf"))
        probs = F.softmax(sorted_logits, dim=-1)           # [${B}, ${pyV}]
        next_pos = torch.multinomial(probs, num_samples=1) # [${B}, 1]
        next_token = sorted_idx.gather(-1, next_pos)       # [${B}, 1]
        return next_token, logits`,
      insights: [
        { label: '显存 / 计算收益', text: `超大词表（如 V=${vSym}）使 LM Head 单独占有 ${isPos(params) ? fParams(ctx, params) : 'D·V'} 参数；小模型采用权重绑定（Tied）能立省 15%–30% 参数，大参数模型倾向解绑换取更高表征自由度。` },
        { label: '架构设计权衡', text: '词表越大，压缩率越高（同等语义 Token 更少、有效上下文更长），但 LM Head 投影与 Softmax 通信/显存墙越突出，必须借助 Cut-Cross-Entropy 与 Vocab Parallel 化解。' },
        { label: '本模型实测特征', text: `${ctx.name} 词表规模 V=${vSym}，单步解码 Logits 仅占 ${isPos(logitsLastMem) ? fBytes(ctx, logitsLastMem) : 'B·V·bytes'}，但全长 Prefill (${Tq} tokens) 若不切片将膨胀至 ${isPos(logitsFp32Mem) ? fBytes(ctx, logitsFp32Mem) : '数 GB'}。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'transformer',
    };
  }

  /* 14. mtp_head: 多 Token 预测头 (Multi-Token Prediction / 原生投机解码草稿头) */
  function mtp_head(ctx) {
    const { m, p, B, Tq, D, V, bytes } = ctx;
    const hasMtp = (isPos(p?.mtp) && p.mtp > 0) || (m?.concepts || []).includes('MTP');
    const mtpDepth = isPos(p?.mtp) ? p.mtp : 1;
    const dSym = dVal(ctx, D, 'D');
    const vShort = fmtShortDim(V, 'V');
    const projParams = isPos(D) ? 2 * D * D : null;
    const blockApprox = isPos(D) ? 12 * D * D : null; // rough 1-layer lightweight TRM block

    const svgBody =
      sBox(ctx, 16, 56, 118, 44, '主干末态 h^{k-1}_i', shp(ctx, B, Tq, dSym), 'slate') +
      sBox(ctx, 16, 152, 118, 44, '未来嵌入 Emb(t_{i+k})', shp(ctx, B, Tq, dSym), 'teal') +
      sWire('mtp_head', 'M134 78 H164', 'ink') +
      sWire('mtp_head', 'M134 174 H164', 'teal') +
      sBox(ctx, 164, 56, 76, 44, 'RMSNorm', dSym, 'gold') +
      sBox(ctx, 164, 152, 76, 44, 'RMSNorm', dSym, 'gold') +
      sWire('mtp_head', 'M240 78 H268 V112 H286', 'gold') +
      sWire('mtp_head', 'M240 174 H268 V140 H286', 'gold') +
      sBox(ctx, 286, 94, 114, 64, 'Concat + M_k', `2·${dSym} → ${dSym}`, 'red') +
      sWire('mtp_head', 'M400 126 H430', 'red') +
      sBox(ctx, 430, 96, 108, 60, '1× TRM 轻块', '单层 Transformer', 'dark') +
      sWire('mtp_head', 'M538 126 H568', 'ink') +
      sBox(ctx, 568, 88, 96, 76, '共享 LM Head', `预测 t_{i+1+k}`, 'teal') +
      `<text x="616" y="182" text-anchor="middle" font-size="9.2" font-weight="600" fill="${PAL.red}">草稿 → 主干并行校验</text>` +
      `<text x="340" y="218" text-anchor="middle" font-size="9.6" fill="${PAL.muted}">${esc(ctx, hasMtp ? `当前模型启用原生 MTP-${mtpDepth}（共享嵌入表与 LM Head，零重复词表权重）` : '注：当前模型未配置原生 MTP，上图展示 DeepSeek-V3 风格标准 MTP-k 参考架构')}</text>`;

    const pyD = isPos(D) ? D : 7168;
    const pyV = isPos(V) ? V : 129280;

    return {
      id: 'mtp_head',
      name: hasMtp ? `多 Token 预测头 (MTP-${mtpDepth} · 投机解码)` : '多 Token 预测头 (MTP 参考架构)',
      enName: `Multi-Token Prediction Head (MTP-${mtpDepth}) · Native Speculative Draft`,
      category: 'io',
      categoryLabel: '输出与预测头',
      tagline: hasMtp
        ? `串联 ${mtpDepth} 级轻量预测头（共享嵌入与 LM Head）：训练期加密监督信号，推理期零额外小模型实现 1.6×–2.2× 原生投机解码加速。`
        : `${ctx.name} 未在主干外配备原生 MTP 模块；此处展示以 DeepSeek-V3 为代表的单/多步 MTP 预测与投机解码标准设计。`,
      summary: `MTP（Multi-Token Prediction）在标准下一个词元预测（t_{i+1}）之外，串联 k=1…${mtpDepth} 个因果依赖的轻量模块：每级先将上一级隐藏态 h^{k-1}_i 与偏移词元嵌入 Emb(t_{i+k}) 分别 RMSNorm 后拼接，经线性矩阵 M_k（2D→D）融合并穿过 1 层 Transformer 块，最后复用主干共享的 LM Head 预测 t_{i+1+k}。`,
      formula: 'h′^k_i = M_k · [RMSNorm(h^{k-1}_i) ‖ RMSNorm(Emb(t_{i+k}))],   P^k = SharedLMHead(TRM_k(h′^k_i))',
      svg: svgFrame(
        ctx, 'mtp_head',
        `MULTI-TOKEN PREDICTION HEAD (MTP-${mtpDepth})`,
        `M_k: 2D→D · 共享 Emb & LM Head (V=${vShort})`,
        svgBody,
        '推理收益：每步自回归起草 k 个草稿词元，主干一次前向并行验证 k+1 个位置，无损保持目标分布'
      ),
      ioSummary: {
        input: `主干末态 ${shp(ctx, B, Tq, dSym)} + 偏移嵌入 ${shp(ctx, B, Tq, dSym)}`,
        output: `前瞻 Logits ${shp(ctx, B, Tq, dVal(ctx, V, 'V'))}（深度 k=1..${mtpDepth}）`,
        params: isPos(projParams) ? `每级融合矩阵 M_k 仅 ${fParams(ctx, projParams)}（+ 1 层轻量 TRM，共享 LM Head）` : '2·D² + 1×TRM（共享词表头）',
        kvOrState: `每级 MTP 需维护 1 层专属轻量 KV Cache（仅为主干 KV 的 1/${dVal(ctx, ctx.L, 'L')}）`,
        flops: isPos(projParams) ? `每步起草约为主干 1/${dVal(ctx, ctx.L, 'L')} 算力（近似免费）` : '≈ (1/L) × 主干单步算力',
      },
      dataflow: [
        { step: 1, op: '双路输入 RMSNorm', inShape: `h^{k-1}_i + Emb(t_{i+k}) 各 ${shp(ctx, B, Tq, dSym)}`, weightShape: `2 × ${shp(ctx, dSym)}`, outShape: `两路归一化 ${shp(ctx, B, Tq, dSym)}`, note: '将深层隐藏态与浅层词嵌入拉齐到同一数值尺度（复用主干共享嵌入表）' },
        { step: 2, op: '末维拼接 Concat', inShape: `${shp(ctx, B, Tq, dSym)} × 2`, weightShape: '—', outShape: shp(ctx, B, Tq, isPos(D) ? 2 * D : `2·${dSym}`), note: '构建“当前语义状态 + 已确认的下一步词元”条件上下文' },
        { step: 3, op: '融合降维投影 M_k', inShape: shp(ctx, B, Tq, isPos(D) ? 2 * D : `2·${dSym}`), weightShape: shp(ctx, isPos(D) ? 2 * D : `2·${dSym}`, dSym), outShape: shp(ctx, B, Tq, dSym), note: `压回主干宽度 ${dSym}` },
        { step: 4, op: '1× 轻量 Transformer 块', inShape: shp(ctx, B, Tq, dSym), weightShape: '1 层注意 + FFN', outShape: shp(ctx, B, Tq, dSym), note: '仅 1 层深度，完成针对未来第 k 步的上下文交互与特征提炼' },
        { step: 5, op: '复用共享 LM Head', inShape: shp(ctx, B, Tq, dSym), weightShape: `共享 [${dSym}, ${vShort}]`, outShape: shp(ctx, B, Tq, vShort), note: '零新增词表参数，直接产出未来词元分布 P(t_{i+1+k})' },
        { step: 6, op: '投机解码并行校验 (推理)', inShape: `k=${mtpDepth} 草稿 Token`, weightShape: '主干模型 1 次前向', outShape: `无损接受 1..${mtpDepth + 1} Token`, note: '用单次主干并行前向同时校验全部草稿，接受率达 80%–90% 时吞吐近翻倍' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `MTPModule (nn.Module) — 已注入 ${ctx.name} 超参`,
      code: `import torch
import torch.nn as nn

class MTPModule(nn.Module):
    """${ctx.name} DeepSeek-V3 风格单级多 Token 预测头 (MTP-${mtpDepth})"""
    def __init__(self, d_model: int = ${pyD}, trm_block: nn.Module | None = None):
        super().__init__()
        self.norm_h = nn.RMSNorm(d_model)
        self.norm_emb = nn.RMSNorm(d_model)
        self.eh_proj = nn.Linear(2 * d_model, d_model, bias=False)
        self.trm_block = trm_block or nn.Identity()
        self.out_norm = nn.RMSNorm(d_model)

    def forward(
        self,
        h_prev: torch.Tensor,          # [${B}, ${Tq}, ${pyD}]  上一级隐藏态 h^{k-1}_i
        next_tok_ids: torch.Tensor,    # [${B}, ${Tq}]          偏移词元 t_{i+k}
        shared_embed: nn.Embedding,    # 复用主干词嵌入 [${pyV}, ${pyD}]
        shared_lm_head: nn.Linear,     # 复用主干 LM Head [${pyD}, ${pyV}]
    ) -> tuple[torch.Tensor, torch.Tensor]:
        emb = shared_embed(next_tok_ids)                   # [${B}, ${Tq}, ${pyD}]
        fused = torch.cat([self.norm_h(h_prev), self.norm_emb(emb)], dim=-1)  # [${B}, ${Tq}, ${2 * pyD}]
        h_k = self.trm_block(self.eh_proj(fused))          # [${B}, ${Tq}, ${pyD}]
        logits_k = shared_lm_head(self.out_norm(h_k))      # [${B}, ${Tq}, ${pyV}]
        return h_k, logits_k`,
      insights: [
        { label: '显存 / 计算收益', text: '推理期无需额外部署独立的 1B/3B 草稿小模型，仅凭 1 层轻量 MTP 头即可在解码阶段将每步产出提升至 1.8–2.5 个 Token，显著稀释 MoE 权重搬运成本。' },
        { label: '架构设计权衡', text: '训练期额外引入 λ·L_MTP 损失能强迫主干提前规划多步语义（对代码与数学推理增益显著），同时保持与主干完全一致的词表与分布，草稿接受率远高于异构小模型。' },
        { label: '本模型实测特征', text: hasMtp ? `${ctx.name} 已在公开资料中确认支持 MTP-${mtpDepth}（单级融合矩阵 ${isPos(projParams) ? fParams(ctx, projParams) : '2·D²'}，权重估算仅为主干 ~${isPos(blockApprox) ? '1–2%' : '极小比例'}）。` : `${ctx.name} 公开规格未含 MTP，本卡片提供与 DeepSeek-V3/GLM-5 对照的参考剖析。` },
      ],
      sourceUrl: srcUrl(ctx),
      techId: 'mtp',
    };
  }

  /* ======================== 5 个闭源旗舰公开边界组件 ======================== */

  function closedMeta(ctx) {
    const m = ctx.m || {};
    const concepts = m.concepts || [];
    const hasMM = concepts.includes('Native Multimodal') || /多模态|图像|音频|视频|视觉/.test(m.detail || '');
    const hasReason = concepts.includes('Hybrid Reasoning') || /思考|推理|Think|o1|o3|GPT-5/.test((m.name || '') + (m.detail || ''));
    const isClosedMoE = /MoE/i.test(m.decoder || '') || concepts.includes('MoE');
    const isMQA = concepts.includes('MQA') || /MQA|多查询/.test(m.detail || '');
    const ctxNum = parseContextNum(m.context);
    const ctxTag = fmtContextTag(m.context);
    const vocabHint = /o200k_base|200K 词表/.test(m.detail || '') ? '200,019 (公开 o200k_base)' : '未公开（商用 BPE / SentencePiece）';
    const maxOutMatch = (m.detail || '').match(/最高\s*(\d+K)\s*输出|(\d+K)\s*输出/);
    const maxOut = maxOutMatch ? (maxOutMatch[1] || maxOutMatch[2]) : '未公开 / 随 API 档位配置';
    return { m, concepts, hasMM, hasReason, isClosedMoE, isMQA, ctxNum, ctxTag, vocabHint, maxOut };
  }

  /* 15. closed_io: 闭源模型 — 输入与多模态编码边界 */
  function closed_io(ctx) {
    const { m, hasMM, vocabHint, ctxTag } = closedMeta(ctx);
    const { B, Tq } = ctx;
    const modDesc = /音视频|音频|视频/.test(m.detail || '')
      ? '文本 + 图像 + 音频 + 视频（原生全模态）'
      : hasMM ? '文本 + 视觉图像（原生多模态）' : '文本 + 视觉文档输入';

    const svgBody =
      sBox(ctx, 18, 52, 134, 42, '文本 Prompt / 代码', `分词表：${vocabHint.slice(0, 12)}`, 'teal') +
      sBox(ctx, 18, 108, 134, 42, hasMM ? '图像 / 文档帧' : '视觉图像输入', 'Patch / 视觉编码器', 'gold') +
      sBox(ctx, 18, 164, 134, 42, /音频|视频/.test(m.detail || '') ? '原生音频 / 视频流' : '工具 Schema / 系统提示', /音频|视频/.test(m.detail || '') ? '时间帧率 Token 化' : '结构化控制 Token', 'slate') +
      sWire('closed_io', 'M152 73 H216 V114 H244', 'teal') +
      sWire('closed_io', 'M152 129 H244', 'gold') +
      sWire('closed_io', 'M152 185 H216 V144 H244', 'ink') +
      sBox(ctx, 244, 92, 168, 72, '统一多模态序列封装', `总输入预算 ≤ ${ctxTag} tokens`, 'dark') +
      sWire('closed_io', 'M412 128 H482', 'red', true) +
      sPill(ctx, 447, 104, '公开接口边界', 'red') +
      `<rect x="482" y="76" width="178" height="104" rx="10" fill="${PAL.redTint}" stroke="${PAL.redRule}" stroke-width="1.3" stroke-dasharray="4 3"/>` +
      `<text x="571" y="96" text-anchor="middle" font-size="10.2" font-weight="700" fill="${PAL.red}">未公开内部嵌入维度</text>` +
      sBox(ctx, 496, 108, 150, 56, '统一潜序列流', `[${B}, T_total, D_未公开]`, 'white');

    return {
      id: 'closed_io',
      name: `${m.name || ctx.name} · 输入编码与多模态接口`,
      enName: 'Public Input Boundary · Tokenization & Multimodal Front-End',
      category: 'closed',
      categoryLabel: '闭源公开边界',
      tagline: `公开支持「${modDesc}」与最高 ${ctxTag} 输入窗口；内部词嵌入宽度与视觉编码器层数属未公开边界。`,
      summary: `${m.name}（${m.company}，${m.date || '闭源旗舰'}）对外公开了 API 输入模态与上下文预算：${m.detail || '采用闭源架构。'} 遵循严格证据边界，此处拆解公开可观测的多模态 Token 化计费与封装接口，不臆测未公开的嵌入矩阵维度 D。`,
      formula: 'T_total = T_text + Σ N_patches(Image) + Σ N_frames(Audio/Video) ≤ Context_Max',
      svg: svgFrame(
        ctx, 'closed_io',
        `CLOSED-SOURCE PUBLIC BOUNDARY · INPUT & MULTIMODAL`,
        `${m.company} · 窗口 ${ctxTag}`,
        svgBody,
        '严格证据边界：左侧为 API 可验证输入规格，右侧虚线框内 D_未公开 绝不猜测数值'
      ),
      ioSummary: {
        input: `${modDesc}（窗口上限 ${ctxTag}）`,
        output: `[${B}, T_total, D_未公开]（跨模态统一序列）`,
        params: `词表：${vocabHint}；嵌入表参数量未公开`,
        kvOrState: '无持久 KV（多模态前置编码在 Prefill 阶段一次性完成）',
        flops: '随文本 Token 数、图像分块分辨率与音视频时长线性增长',
      },
      dataflow: [
        { step: 1, op: 'API 载荷解析与安全初检', inShape: 'HTTP/gRPC 多模态请求', weightShape: '—', outShape: '标准消息段列表', note: '拆分 System / User / Tool 角色边界与媒体附件' },
        { step: 2, op: '文本子词分词 (BPE / SP)', inShape: 'UTF-8 字符串', weightShape: vocabHint, outShape: `[${B}, T_text] int32`, note: /o200k/.test(vocabHint) ? 'OpenAI 已开源 o200k_base（~200K 词表），显著压缩中英文与代码 Token 数' : '高压缩率多语言词表，具体词表规模官方未公布' },
        { step: 3, op: '多模态视觉/音频编码', inShape: '图像 / 音视频原始帧', weightShape: '未公开编码器', outShape: `[${B}, T_media, D_未公开]`, note: hasMM ? '原生多模态联合预训练，直接映射进主干同一表示空间' : '视觉分支经投影对齐至文本语义空间' },
        { step: 4, op: '特殊控制符与序列拼接', inShape: '文本 + 多模态嵌入', weightShape: '—', outShape: `[${B}, T_total, D_未公开]`, note: `校验 T_total ≤ ${ctxTag}，超出即由网关拦截或触发压缩` },
        { step: 5, op: '交付上下文管理与主干', inShape: `[${B}, T_total, D_未公开]`, weightShape: '—', outShape: '送入前缀缓存匹配', note: '此步之后进入服务商闭源推理引擎内部' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `ClosedSourceInputAdapter (参考接口骨架 — 未公开维度以占位标明)`,
      code: `import torch
import torch.nn as nn

class ClosedSourceInputAdapter(nn.Module):
    """${m.name} 公开输入接口参考骨架（内部 hidden_size 未公开，采用占位参数演示）"""
    def __init__(
        self,
        max_context: int = ${parseContextNum(m.context) || 128000},
        vocab_size: int = ${/o200k/.test(vocabHint) ? 200019 : 128000},  # ${/o200k/.test(vocabHint) ? '公开 o200k_base' : '教学占位，官方未公开'}
        d_model_ref: int = 4096,           # 参考占位（官方未公开真实隐藏维）
    ):
        super().__init__()
        self.max_context = max_context
        self.text_embed = nn.Embedding(vocab_size, d_model_ref)
        self.media_proj = nn.Linear(1024, d_model_ref, bias=False)

    def forward(
        self,
        text_ids: torch.Tensor,            # [${B}, ${Tq}]
        media_feats: torch.Tensor | None = None,  # [${B}, T_m, 1024]
    ) -> torch.Tensor:
        seq = self.text_embed(text_ids)    # [${B}, ${Tq}, d_model_ref]
        if media_feats is not None:
            m_emb = self.media_proj(media_feats)  # [${B}, T_m, d_model_ref]
            seq = torch.cat([m_emb, seq], dim=1)  # [${B}, T_total, d_model_ref]
        assert seq.shape[1] <= self.max_context, "超出公开上下文窗口上限"
        return seq`,
      insights: [
        { label: '显存 / 计算收益', text: '原生多模态端到端分词避免了独立 OCR/ASR 管线误差累积，但高分辨率图像与长视频会迅速消耗上下文 Token 预算与 Prefill 算力。' },
        { label: '架构设计权衡', text: '闭源厂商普遍通过扩大词表（如 200K 级）和动态图像切片（Dynamic Tiling）在固定上下文窗口内塞入更多有效信息密度。' },
        { label: '本模型公开事实', text: `已核实公开边界：${m.company} · ${m.name}，发布日期 ${m.date || '见条目'}，输入窗口 ${ctxTag}，公开能力标签 [${(m.concepts || []).join(' / ') || '闭源旗舰'}]。` },
      ],
      sourceUrl: '',
      techId: '',
    };
  }

  /* 16. closed_context: 闭源模型 — 长上下文与 KV 记忆窗口边界 */
  function closed_context(ctx) {
    const { m, ctxNum, ctxTag, isMQA } = closedMeta(ctx);
    const { B, Skv, bytes } = ctx;
    const hasCompact = /压缩|compaction/i.test(m.detail || '');
    const hasNIAH = /大海捞针|99%/.test(m.detail || '');

    const svgBody =
      sBox(ctx, 18, 94, 120, 56, '输入总序列', `≤ ${ctxTag} tokens`, 'teal') +
      sWire('closed_context', 'M138 122 H182', 'teal') +
      sBox(ctx, 182, 54, 156, 50, 'Prompt Prefix Cache', '热前缀零重复 Prefill', 'gold') +
      sBox(ctx, 182, 142, 156, 50, hasCompact ? '服务端上下文压缩' : '长序列分块 / 环状并行', hasCompact ? '自动摘要释放窗口' : 'Ring / Context Parallel', 'slate') +
      sWire('closed_context', 'M160 122 V79 H182', 'gold') +
      sWire('closed_context', 'M160 122 V167 H182', 'ink') +
      sWire('closed_context', 'M338 79 H386 V112 H412', 'gold') +
      sWire('closed_context', 'M338 167 H386 V136 H412', 'ink') +
      `<rect x="412" y="64" width="248" height="122" rx="10" fill="${PAL.redTint}" stroke="${PAL.redRule}" stroke-width="1.3" stroke-dasharray="4 3"/>` +
      `<text x="536" y="84" text-anchor="middle" font-size="10.2" font-weight="700" fill="${PAL.red}">未公开 KV 物理尺寸（线性受限于 T）</text>` +
      sBox(ctx, 428, 98, 216, 42, 'Paged KV Cache 物理显存', '2 · L_? · H_kv? · d_h? · T · bytes', 'white') +
      `<text x="536" y="164" text-anchor="middle" font-size="9.3" fill="${PAL.muted}">${esc(ctx, isMQA ? '已公开采用 MQA（单组共享 KV 压缩显存）' : hasNIAH ? '已公开实测 1M–2M 大海捞针召回 >99%' : `当前模拟序列 S_kv=${num(ctx, Skv)}（公开上限 ${ctxTag}）`)}</text>`;

    return {
      id: 'closed_context',
      name: `${m.name || ctx.name} · 长上下文与记忆管理窗口`,
      enName: `Context Window (${ctxTag}) & Prefix-Caching Boundary`,
      category: 'closed',
      categoryLabel: '闭源公开边界',
      tagline: `对外开放 ${ctxTag}（${ctxNum ? num(ctx, ctxNum) : m.context || '见规格'}）上下文窗口；内部 KV 压缩率与真实每 Token 字节数未公开。`,
      summary: `${m.name} 对外承诺支持 ${ctxTag} token 上下文窗口${hasNIAH ? '（官方披露在数小时音视频与代码库中保持 >99% 大海捞针召回）' : ''}${hasCompact ? '，并原生提供服务端上下文压缩（Compaction）以支撑超长程智能体对话' : ''}。虽然底层层数 L 与 KV 头数未公开，但任意密集/稀疏注意力系统在超长序列下均须遵守 O(T) KV 显存缩放与前缀缓存复用定律。`,
      formula: 'KV_Memory(T) = 2 · L_? · H_kv? · d_h? · T · bytes_kv   ∝ O(T)（闭源实际系数未公开）',
      svg: svgFrame(
        ctx, 'closed_context',
        `CONTEXT WINDOW & MEMORY BOUNDARY · MAX ${ctxTag}`,
        `公开上限 ${ctxTag} · KV 内部系数未公开`,
        svgBody,
        '工程启示：善用 Prefix Prompt Caching（稳定系统提示+长文档前置）可大幅降低长上下文首字延迟 TTFT 与 API 成本'
      ),
      ioSummary: {
        input: `当前上下文序列（模拟 S_kv=${num(ctx, Skv)}，上限 ${ctxTag}）`,
        output: '分页 KV 状态块句柄（Paged / Prefix-Cached）',
        params: '底层位置编码（RoPE/YaRN/ALiBi 等）与注意窗口比例未公开',
        kvOrState: isMQA ? '已公开使用 MQA，但 L 与 d_h 未公开，无法计算精确 KiB/token' : '单 Token 精确 KV 体积属未公开参数（随上下文长度 T 线性增长）',
        flops: '未缓存新前缀呈近二次/分块 Prefill 成本；命中 Prefix Cache 仅算增量后缀',
      },
      dataflow: [
        { step: 1, op: '前缀哈希匹配 (Prompt Caching)', inShape: `Token 前缀 [0..T_prefix]`, weightShape: '—', outShape: '命中 KV 块指针表', note: '商用 API 对稳定 System Prompt 与长文档自动复用已算好的 KV 块' },
        { step: 2, op: '增量 Prefill 调度', inShape: `未命中后缀 [T_prefix..T]`, weightShape: '分布式多卡', outShape: '增量 KV 分页块', note: '超长输入跨多卡切分序列维（Context Parallel / Ring Attention）避免单卡 OOM' },
        { step: 3, op: hasCompact ? '服务端上下文压缩' : '窗口边界校验', inShape: `会话历史 ≤ ${ctxTag}`, weightShape: '服务端策略', outShape: '受控有效窗口', note: hasCompact ? '当多轮 Agent 轨迹逼近上限时自动总结早期工具日志' : `确保总长度不越过 ${ctxTag} 硬边界` },
        { step: 4, op: 'KV 量化与分层换出', inShape: 'Paged KV Blocks', weightShape: '—', outShape: 'HBM / Host 内存池', note: '闭源推理集群常在 HBM 与 CPU/NVMe 间异步分层缓存多轮会话 KV' },
        { step: 5, op: '交付主干注意力读写', inShape: '活跃 KV 页表', weightShape: '—', outShape: '按步读取历史上下文', note: '供核心主干各层在 Decode 阶段逐步读取' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `ContextWindowBudgetEstimator (公开边界 KV 缩放与前缀缓存分析工具)`,
      code: `import torch

class ContextWindowBudgetEstimator:
    """${m.name} 公开上下文窗口 (${ctxTag}) 预算与前缀缓存分析器
    注意：内部层数与 KV 维度未公开，此处以参数化公式进行敏感度估算。"""
    def __init__(self, max_context: int = ${ctxNum || 128000}, bytes_per_elem: int = ${bytes}):
        self.max_context = max_context
        self.bytes_per_elem = bytes_per_elem

    def estimate_kv_gb(
        self,
        seq_len: int = ${Skv},
        batch_size: int = ${B},
        kv_bytes_per_token_ref: int = 131072,  # 假设参考值 128 KiB/tok (非官方实测)
    ) -> dict[str, float]:
        assert seq_len <= self.max_context, f"超出公开上限 {self.max_context}"
        total_bytes = batch_size * seq_len * kv_bytes_per_token_ref
        return {
            "utilization_pct": round(100.0 * seq_len / self.max_context, 2),
            "ref_kv_gb": round(total_bytes / (1024 ** 3), 3),
        }

    def prefix_cache_saving(self, total_tokens: int, cached_prefix: int) -> float:
        """计算命中前缀缓存后节省的 Prefill 增量比例"""
        if total_tokens <= 0:
            return 0.0
        return round(min(cached_prefix, total_tokens) / total_tokens, 4)`,
      insights: [
        { label: '显存 / 计算收益', text: `上下文窗口从 32K 推高至 ${ctxTag} 后，KV Cache 显存和长文档 Prefill 延迟成为主要服务成本，Prompt Caching 命中率直接决定实际账单与响应速度。` },
        { label: '架构设计权衡', text: '长上下文标称长度不等于有效检索长度（Effective Context），需结合多针大海捞针、长程代码跨文件修改与多轮工具记忆衰减实测评估。' },
        { label: '本模型公开事实', text: `${m.name} 公开窗口为 ${ctxTag}${m.aai?.total ? `，AA Intelligence Index 综合分 ${m.aai.total}` : ''}；任何内部 KV 缓存压缩细节均以官方发布为准、不做推断。` },
      ],
      sourceUrl: '',
      techId: 'rag-context-engineering',
    };
  }

  /* 17. closed_backbone: 闭源模型 — 核心推理主干（严格区分已公开线索与未公开权重边界） */
  function closed_backbone(ctx) {
    const { m, isClosedMoE, isMQA, ctxTag } = closedMeta(ctx);
    const { B, Tq } = ctx;
    const knownArch = isClosedMoE
      ? '官方已披露：稀疏混合专家（MoE）Transformer 架构'
      : isMQA
        ? '官方已披露：Transformer 解码器 + 多查询注意力（MQA）'
        : /实时路由器/.test(m.detail || '')
          ? '官方已披露：快答 / 深度思考统一路由调度体系'
          : '官方仅披露为专有大规模神经网络（具体拓扑未公开）';

    const svgBody =
      sBox(ctx, 18, 96, 114, 54, '统一序列输入', `[${B}, ${Tq}, D_?]`, 'teal') +
      sWire('closed_backbone', 'M132 123 H178', 'teal') +
      `<rect x="178" y="46" width="324" height="156" rx="12" fill="${PAL.redTint}" stroke="${PAL.redRule}" stroke-width="1.6" stroke-dasharray="5 3.5"/>` +
      `<text x="340" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="${PAL.red}">未公开内部主干边界 · UNDISCLOSED WEIGHTS</text>` +
      sBox(ctx, 196, 78, 288, 42, isClosedMoE ? '稀疏 MoE Transformer 栈 (规模未公开)' : '专有 Transformer 推理栈 (规模未公开)', 'L = ? · D = ? · H = ? · 总参/激活参 = ?', 'dark') +
      sBox(ctx, 196, 132, 138, 54, '已核实公开线索', isClosedMoE ? 'MoE 稀疏范式' : isMQA ? 'MQA 注意力' : '专有黑盒主干', 'gold') +
      sBox(ctx, 346, 132, 138, 54, '严禁臆测项', '层数 / 宽度 / 专家数', 'white') +
      sWire('closed_backbone', 'M502 123 H548', 'ink') +
      sBox(ctx, 548, 96, 114, 54, '末层语义态', '送入推理/解码层', 'slate') +
      `<text x="340" y="220" text-anchor="middle" font-size="9.6" fill="${PAL.muted}">${esc(ctx, knownArch)}</text>`;

    return {
      id: 'closed_backbone',
      name: `${m.name || ctx.name} · 核心推理主干（未公开边界）`,
      enName: 'Proprietary Backbone · Strictly Separated Public vs Undisclosed Boundary',
      category: 'closed',
      categoryLabel: '闭源公开边界',
      tagline: `${knownArch}；精确层数、隐藏维度、头数与总参数量均未公开，知识库绝不臆测填值。`,
      summary: `在 ${m.name} 的官方技术报告与模型卡中，${m.company} 明确将主干参数规模、网络深度、宽度与注意力/专家内部超参列为非公开商业机密。已知信息：${m.pre ? `预训练披露为「${m.pre}」；` : ''}${m.post ? `后训练路线为「${m.post}」。` : ''}本模块以标准黑盒接口契约呈现其输入输出边界。`,
      formula: 'H_out = Backbone_Proprietary(H_in; Θ_undisclosed),   Θ_undisclosed 不可观测',
      svg: svgFrame(
        ctx, 'closed_backbone',
        `PROPRIETARY BACKBONE · EPISTEMIC BOUNDARY`,
        `${m.company} · ${m.decoder || 'Proprietary'}`,
        svgBody,
        `预训练：${m.pre || '未公开'}  |  上下文：${ctxTag}  |  后训练：${m.post || '未公开'}`
      ),
      ioSummary: {
        input: `统一多模态嵌入流 [${B}, T, D_未公开]`,
        output: `深层上下文表征 [${B}, T, D_未公开]`,
        params: '总参数、激活参数、层数 L、宽度 D 均未公开（拒绝社区传言填表）',
        kvOrState: isClosedMoE ? '稀疏 MoE 内部专家路由与 KV 压缩机制未公开' : '内部状态机制未公开',
        flops: '无法由外部精确推算；可通过 API 吞吐与延迟实测侧面观测服务档位',
      },
      dataflow: [
        { step: 1, op: '接收统一输入表征', inShape: `[${B}, T, D_未公开]`, weightShape: '—', outShape: `[${B}, T, D_未公开]`, note: '进入厂商私有集群上的推理引擎' },
        { step: 2, op: '深层序列混合 (未公开细节)', inShape: '隐藏流', weightShape: '未公开', outShape: '上下文混合态', note: isMQA ? '已知采用 MQA 降低解码 KV 带宽' : '可能包含 GQA/MLA/局部全局混合等专有变体，但官方未披露具体配方' },
        { step: 3, op: '前馈 / 稀疏专家变换 (未公开细节)', inShape: '混合态', weightShape: '未公开', outShape: '非线性变换态', note: isClosedMoE ? '官方确认采用稀疏 MoE 架构，但未披露专家总数 E 与 Top-K' : '稠密或稀疏 FFN 配置未公开' },
        { step: 4, op: '集群并行与量化推理', inShape: '分布式激活分片', weightShape: 'TPU/GPU 集群', outShape: '低延迟输出流', note: /TPU/.test(m.detail || '') ? 'Google 披露依托 TPU 集群训练与推理部署' : /Colossus/.test(m.detail || '') ? 'xAI 披露依托孟菲斯 Colossus 超算集群训练' : '依赖厂商专有并行与低精度（FP8/FP4）推理栈' },
        { step: 5, op: '输出末层语义表征', inShape: `[${B}, T, D_未公开]`, weightShape: '—', outShape: '交付推理控制与采样层', note: '外部开发者仅可观测其最终文本/思维链与工具调用输出' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `ProprietaryBackboneContract (抽象接口契约 — 不虚构未公开超参)`,
      code: `from abc import ABC, abstractmethod
import torch
import torch.nn as nn

class ProprietaryBackboneContract(nn.Module, ABC):
    """${m.name} 核心主干黑盒契约
    原则：严格遵守公开边界，不对未公开的 num_layers / hidden_size 做猜测。"""
    MODEL_KEY: str = "${ctx.key || ''}"
    PROVIDER: str = "${m.company || ''}"
    PUBLIC_DECODER_CLASS: str = "${m.decoder || 'Proprietary'}"
    DISCLOSED_PARAMS: dict = {
        "context_window": "${m.context || 'Undisclosed'}",
        "num_layers": None,       # 未公开
        "hidden_size": None,      # 未公开
        "total_params": None,     # 未公开
    }

    @abstractmethod
    def forward(
        self,
        hidden_states: torch.Tensor,       # [${B}, ${Tq}, D_undisclosed]
        kv_cache: object | None = None,
    ) -> torch.Tensor:
        """黑盒前向契约：保持序列与批次形状，返回末层上下文语义状态"""
        raise NotImplementedError("闭源权重不可本地执行，请经官方 API 调用")`,
      insights: [
        { label: '证据边界纪律', text: '互联网流传的所谓“GPT-4 1.8T / Claude 架构泄密”均未经官方论文或权重核实；在专业技术图谱与工程评审中，明确标注“未公开”比引用传言更可靠。' },
        { label: '可观测对比维度', text: '评估闭源主干应聚焦可验证指标：端到端能力基准（如 AA Intelligence、SWE-bench、ARC-AGI）、延迟 TTFT/TPOT、长上下文召回与单位 Token 成本。' },
        { label: '本模型公开事实', text: `${m.detail || `${m.name} 属 ${m.company} 专有闭源旗舰，主干内部权重与超参未公开。`}` },
      ],
      sourceUrl: '',
      techId: isClosedMoE ? 'moe' : 'transformer',
    };
  }

  /* 18. closed_reasoning: 闭源模型 — 推理计算、后训练对齐与工具编排流 */
  function closed_reasoning(ctx) {
    const { m, hasReason } = closedMeta(ctx);
    const hasTools = /工具|搜索|Python|Computer Use|代码执行|DeepSearch/.test(m.detail || '');
    const postText = m.post || (hasReason ? '强化学习推理与安全对齐（细节未全公开）' : '偏好对齐与安全微调（细节未全公开）');

    const svgBody = hasReason
      ? (
        sBox(ctx, 16, 94, 114, 54, '用户任务 & 预算', 'effort / budget', 'slate') +
        sWire('closed_reasoning', 'M130 121 H170', 'ink') +
        `<rect x="170" y="48" width="328" height="150" rx="12" fill="${PAL.goldTint}" stroke="${PAL.goldRule}" stroke-width="1.35"/>` +
        `<text x="334" y="66" text-anchor="middle" font-size="10.2" font-weight="700" fill="${PAL.gold}">测试时计算扩展循环 · TEST-TIME COMPUTE LOOP</text>` +
        sBox(ctx, 188, 80, 134, 48, '隐式 / 扩展思维链', 'RLVR 强化推理轨迹', 'dark') +
        sWire('closed_reasoning', 'M322 104 H358', 'gold') +
        sBox(ctx, 358, 80, 124, 48, hasTools ? '交错工具执行' : '自校验与回溯', hasTools ? '搜索 / 代码 / 图像' : '自我纠错验证', 'teal') +
        sWire('closed_reasoning', 'M420 128 V164 H255 V128', 'red', true) +
        sPill(ctx, 338, 164, '未达终点则继续思考 / 调工具', 'red') +
        sWire('closed_reasoning', 'M498 104 H546', 'ink') +
        sBox(ctx, 546, 78, 116, 56, '安全对齐校验', '输出最终答案', 'red')
      )
      : (
        sBox(ctx, 18, 96, 124, 54, '主干语义表征', '单通前向指令理解', 'slate') +
        sWire('closed_reasoning', 'M142 123 H188', 'ink') +
        sBox(ctx, 188, 92, 164, 62, '对齐策略与指令层级', postText.slice(0, 18), 'gold') +
        sWire('closed_reasoning', 'M352 123 H400', 'gold') +
        sBox(ctx, 400, 92, 146, 62, hasTools ? '原生工具 / Live 编排' : '函数调用与多轮协调', hasTools ? 'Search / Code / GUI' : 'Tool Calling JSON', 'teal') +
        sWire('closed_reasoning', 'M546 123 H586', 'teal') +
        sBox(ctx, 586, 96, 78, 54, '交付解码', '响应生成', 'dark')
      );

    return {
      id: 'closed_reasoning',
      name: hasReason ? `${m.name || ctx.name} · 混合推理与工具编排流` : `${m.name || ctx.name} · 安全对齐与工具编排流`,
      enName: hasReason ? 'Test-Time Compute Scaling, RLVR & Interleaved Tool Loop' : 'Alignment Policy, Instruction Hierarchy & Native Tool Orchestration',
      category: 'closed',
      categoryLabel: '闭源公开边界',
      tagline: hasReason
        ? '在推理阶段按需投入可调节思考算力，并将思维链与搜索/代码/视觉工具交错循环执行。'
        : `以高质量后训练对齐（${postText}）驱动单通低延迟响应与原生工具调用。`,
      summary: hasReason
        ? `${m.name} 将算力缩放定律从预训练延伸至测试时计算（Test-Time Compute）：通过大规模可验证强化学习（RLVR）训练模型在生成最终答复前自主规划、回溯、验证${hasTools ? '并在思维链内部交错调用外部工具（代码执行/网页检索/界面操控等）' : ''}，支持开发者按任务难度动态控制思考预算。`
        : `${m.name} 聚焦即时响应场景：依托系统级安全对齐路线（如宪法 AI / 审慎对齐 / RLHF）严守指令优先级，并在单通前向中原生支持函数调用、结构化工具协议${hasTools ? '及实时交互能力' : ''}。`,
      formula: hasReason
        ? 'Accuracy(q) ∝ f(log C_pretrain, log C_RL, log T_think_tokens),   T_think ≤ Budget_max'
        : 'π*(y | x) = argmax_π E[ R_helpfulness(x, y) − β·D_KL(π ‖ π_ref) − λ·R_safety ]',
      svg: svgFrame(
        ctx, 'closed_reasoning',
        hasReason ? 'TEST-TIME REASONING & INTERLEAVED TOOL LOOP' : 'ALIGNMENT & TOOL ORCHESTRATION LAYER',
        `后训练：${postText.slice(0, 24)}`,
        svgBody,
        m.postNote ? m.postNote.slice(0, 56) : `公开后训练路线：${postText}`
      ),
      ioSummary: {
        input: `主干状态 + 推理力度参数（${hasReason ? 'effort / thinking_budget' : 'system policy / tools'}）`,
        output: hasReason ? '思维摘要（可选）+ 工具调用动作 + 最终答复流' : '工具调用指令或直接答复流',
        params: '奖励模型、RLVR 采样规模与安全分类器权重均未公开',
        kvOrState: hasReason ? '长思维链与工具返回结果持续写入会话 KV，受总窗口约束' : '工具返回结果以 Tool Message 回灌上下文',
        flops: hasReason ? '随思考 Token 数 T_think 动态伸缩（高难度题可达普通回答 10×–50× 算力）' : '随输出 Token 数线性增长',
      },
      dataflow: [
        { step: 1, op: hasReason ? '推理力度 / 路由判定' : '指令层级解析', inShape: '用户请求 + API 配置', weightShape: '策略路由', outShape: hasReason ? '分配思考 Token 预算' : 'System > User > Tool 优先级', note: hasReason ? '简单问答快答跳过冗长思考，复杂数理/工程题拉高思考预算' : '防止提示词注入篡改系统安全规则' },
        { step: 2, op: hasReason ? '内部思维链展开' : '策略对齐前向生成', inShape: '上下文 KV', weightShape: '对齐后主干', outShape: hasReason ? '隐藏/折叠思考 Token' : '候选动作分布', note: hasReason ? '模型执行拆解、反证、边界检查与多方案比较' : '在有用性与无害性约束下生成响应' },
        { step: 3, op: '原生工具调用与沙盒执行', inShape: '结构化 Tool Call', weightShape: '外部沙盒/检索', outShape: '工具观测结果 Observation', note: hasTools ? '支持在推理过程中自主发起搜索、Python 计算或视觉缩放' : '按 JSON Schema 触发宿主注册函数' },
        { step: 4, op: hasReason ? '基于观测回溯修正' : '汇总工具观测结果', inShape: 'KV + Observation', weightShape: '—', outShape: '更新后推理状态', note: hasReason ? '若代码报错或检索冲突，自动在思维链内自我纠偏' : '将工具返回值融入最终自然语言回答' },
        { step: 5, op: '安全护栏与终止判定', inShape: '最终候选项', weightShape: '安全分类器', outShape: '放行进入输出流', note: '执行风险内容过滤（如 ASL-3 / Deliberative Alignment 策略）' },
      ],
      codeLang: 'PyTorch',
      codeTitle: `TestTimeReasoningController (测试时推理与交错工具编排参考逻辑)`,
      code: `from dataclasses import dataclass

@dataclass
class ReasoningBudget:
    effort: str = "${hasReason ? 'high' : 'none'}"
    max_think_tokens: int = ${hasReason ? 32768 : 0}
    max_tool_rounds: int = 8

class TestTimeReasoningController:
    """${m.name} 公开行为级推理与工具循环参考控制器"""
    def __init__(self, budget: ReasoningBudget):
        self.budget = budget

    def run_episode(self, prompt_tokens: list[int], step_fn, tool_exec) -> dict:
        kv_state = list(prompt_tokens)
        think_used, rounds = 0, 0
        while rounds < self.budget.max_tool_rounds:
            action = step_fn(kv_state, remain_think=self.budget.max_think_tokens - think_used)
            think_used += action.get("think_tokens", 0)
            if action["type"] == "tool_call":
                obs = tool_exec(action["name"], action["args"])
                kv_state.extend(obs["tokens"])
                rounds += 1
                continue
            return {"answer": action["text"], "think_tokens": think_used, "tool_rounds": rounds}
        return {"answer": "[达到工具循环上限，强制汇总输出]", "think_tokens": think_used, "tool_rounds": rounds}`,
      insights: [
        { label: '显存 / 计算收益', text: hasReason ? '测试时计算将一次性训练投资转化为可按题计费的弹性算力：简单请求低成本秒回，高价值难题用更多思考 Token 换取跃升准确率。' : '低延迟单通模型在高并发客服、代码补全与实时音视频交互上具有显著延迟与成本优势。' },
        { label: '架构设计权衡', text: '把工具执行（尤其是代码沙盒与检索）直接嵌入 RLVR 后训练闭环，使模型学会“何时该查、查错怎么改”，能力远胜单纯 Prompt 拼接 ReAct。' },
        { label: '本模型公开事实', text: `后训练公开摘要：${postText}${m.postNote ? ` — ${m.postNote}` : ''}。` },
      ],
      sourceUrl: '',
      techId: 'agent-orchestration',
    };
  }

  /* 19. closed_output: 闭源模型 — 输出解码、结构化约束与安全护栏 */
  function closed_output(ctx) {
    const { m, maxOut, hasMM } = closedMeta(ctx);
    const { B } = ctx;
    const isLiveAudio = /原生图像、音频输出|Live API|音频/.test(m.detail || '');

    const svgBody =
      sBox(ctx, 16, 94, 118, 56, '末态语义特征', `[${B}, 1, D_?]`, 'slate') +
      sWire('closed_output', 'M134 122 H174', 'ink') +
      sBox(ctx, 174, 88, 134, 68, '词表投影 & 约束掩码', 'JSON Schema / FSM', 'gold') +
      sWire('closed_output', 'M308 122 H350', 'gold') +
      sBox(ctx, 350, 90, 128, 64, '温度 / Top-P 采样', `最大输出 ${maxOut.slice(0, 10)}`, 'teal') +
      sWire('closed_output', 'M478 122 H518', 'teal') +
      sBox(ctx, 518, 58, 144, 50, isLiveAudio ? '多模态流式输出' : 'SSE 流式文本输出', isLiveAudio ? '文本 + 图像 + 音频' : 'Token-by-Token', 'dark') +
      sBox(ctx, 518, 138, 144, 50, '实时输出护栏', '合规审计 & 停止符', 'red') +
      sWire('closed_output', 'M498 122 V83 H518', 'teal') +
      sWire('closed_output', 'M498 122 V163 H518', 'red', true);

    return {
      id: 'closed_output',
      name: `${m.name || ctx.name} · 输出解码与安全护栏`,
      enName: 'Output Decoding, Structured Grammar Constraints & Streaming Guardrails',
      category: 'closed',
      categoryLabel: '闭源公开边界',
      tagline: `对外提供受控解码边界（最大输出 ${maxOut}）、结构化 JSON 约束采样与流式传输；内部投机解码草稿机制未公开。`,
      summary: `${m.name} 在 API 输出边界完成最后一步概率采样、结构化语法约束（如 Strict JSON Schema 状态机掩码）、流式分片推送${isLiveAudio ? '与原生音画流解码' : ''}以及实时安全策略检测。虽然闭源服务端是否使用 MTP/Medusa 等投机解码加速对外不可见，但开发者可通过温度、Top-P 与停止序列精确控制输出分布。`,
      formula: 'z_masked = z + M_FSM(state_t),   P(y_t) = Softmax(TopP(z_masked / τ))',
      svg: svgFrame(
        ctx, 'closed_output',
        `OUTPUT DECODING, STRUCTURED SCHEMA & GUARDRAILS`,
        `输出上限 ${maxOut} · 流式边界`,
        svgBody,
        '结构化输出原理：在 Softmax 前将违反 JSON Schema 语法的词元 Logit 置为 −∞，100% 保证合法格式'
      ),
      ioSummary: {
        input: `末层表征 [${B}, 1, D_未公开] + 采样/Schema 参数`,
        output: `${isLiveAudio ? '流式文本 / 原生音视频帧' : 'SSE 流式文本 / 结构化 JSON'}（上限 ${maxOut}）`,
        params: '输出头词表矩阵大小未公开（部分模型如 GPT-4o 已公开 200K 分词表）',
        kvOrState: '受限解码维护轻量有限状态机（FSM / CFG）当前状态',
        flops: '每生成一个输出 Token 执行 1 次解码前向（服务端可能使用隐式投机加速）',
      },
      dataflow: [
        { step: 1, op: '词表反嵌入投影', inShape: `[${B}, 1, D_未公开]`, weightShape: '未公开 W_lm', outShape: `[${B}, V_未公开]`, note: '计算当前时间步全部候选词元的原始 Logits' },
        { step: 2, op: '语法状态机掩码 (Structured Outputs)', inShape: `[${B}, V] + FSM 状态`, weightShape: '—', outShape: '合法词元子集 Logits', note: '开启 JSON Schema 严格模式时屏蔽所有非法 Token，零格式幻觉' },
        { step: 3, op: '温度缩放与核采样', inShape: '合法 Logits', weightShape: '—', outShape: '选中 Token ID', note: 'τ=0 趋近贪心确定性解码，较高 τ 与 Top-P 提升创意多样性' },
        { step: 4, op: '增量反分词与流式推送', inShape: 'Token ID 序列', weightShape: '—', outShape: 'UTF-8 SSE Chunk', note: isLiveAudio ? '支持文本与低延迟原生音频/图像流同步返回' : '按字节流实时推送降低用户感知首字延迟（TTFT）' },
        { step: 5, op: '输出级安全分类与停止判定', inShape: '滑动输出缓冲', weightShape: '流式护栏模型', outShape: 'finish_reason (stop/length/filter)', note: `检测 EOS、max_output_tokens (${maxOut}) 与安全合规边界` },
      ],
      codeLang: 'PyTorch',
      codeTitle: `ConstrainedOutputSampler (结构化语法掩码与温度/Top-P 采样参考)`,
      code: `import torch
import torch.nn as nn
import torch.nn.functional as F

class ConstrainedOutputSampler(nn.Module):
    """${m.name} 输出端结构化语法掩码与核采样参考实现"""
    def forward(
        self,
        logits: torch.Tensor,              # [${B}, V_ref]
        allowed_mask: torch.Tensor | None = None,  # [${B}, V_ref] bool (JSON FSM 合法集合)
        temperature: float = 0.7,
        top_p: float = 0.95,
    ) -> torch.Tensor:
        scores = logits.float()
        # 1. 结构化输出语法约束：非法词元置为 -inf，100% 保证合法 JSON/枚举
        if allowed_mask is not None:
            scores = scores.masked_fill(~allowed_mask, float("-inf"))
        if temperature <= 1e-5:
            return scores.argmax(dim=-1, keepdim=True)     # [${B}, 1] 贪心解码
        # 2. 温度缩放 + Top-P 截断采样
        scaled = scores / temperature
        sorted_scores, sorted_idx = torch.sort(scaled, descending=True, dim=-1)
        cum = F.softmax(sorted_scores, dim=-1).cumsum(dim=-1)
        drop = cum > top_p
        drop[..., 1:] = drop[..., :-1].clone()
        drop[..., 0] = False
        probs = F.softmax(sorted_scores.masked_fill(drop, float("-inf")), dim=-1)
        pick = torch.multinomial(probs, num_samples=1)     # [${B}, 1]
        return sorted_idx.gather(-1, pick)                 # [${B}, 1]`,
      insights: [
        { label: '显存 / 计算收益', text: '服务端普遍在流式输出阶段结合连续批处理（Continuous Batching）与隐式投机解码提升 TPOT，使高参数闭源旗舰保持流畅打字机速度。' },
        { label: '架构设计权衡', text: '严格的 FSM 语法掩码虽可保证 100% 合法 JSON，但若把复杂逻辑全塞进约束模式而不留思考字段，可能挤压模型推理空间——建议在 Schema 中保留 reasoning 字段。' },
        { label: '本模型公开事实', text: `${m.name} 公开输出特征：${maxOut !== '未公开 / 随 API 档位配置' ? `单次最大输出 ${maxOut}` : '按 API 档位配置输出上限'}${hasMM ? '，并具备多模态生态能力' : ''}。` },
      ],
      sourceUrl: '',
      techId: 'serving-systems',
    };
  }

  /* ======================== 100% 覆盖标签解析器 resolveLabel ======================== */
  const EXACT_MAP = {
    // Input / Embedding / Pos
    '输入 token': 'token_input',
    '输入 Token': 'token_input',
    'Token 嵌入': 'token_embed',
    'Token＋位置': 'token_embed',
    'Token＋位置嵌入': 'token_embed',
    'Token＋N-gram': 'token_embed',
    'RoPE': 'pos_rope',

    // Norms
    'RMSNorm': 'norm_rms',
    'RMSNorm 1': 'norm_rms',
    'RMSNorm 2': 'norm_rms',
    '前置 RMSNorm': 'norm_rms',
    '后置 RMSNorm': 'norm_rms',
    '合并后 RMSNorm': 'norm_rms',
    'L2 Norm': 'norm_rms',
    '前置 L2 Norm': 'norm_rms',
    '后置 L2 Norm': 'norm_rms',
    'LayerNorm': 'norm_layer',
    '前置 LayerNorm': 'norm_layer',
    '后置 LayerNorm': 'norm_layer',
    '最终 RMSNorm': 'final_norm',
    '最终 LayerNorm': 'final_norm',
    '最终 L2 Norm': 'final_norm',
    'Q 归一化': 'qk_norm',
    'K 归一化': 'qk_norm',
    'QK-Norm': 'qk_norm',

    // Residual / Channels / Loop
    '缩放残差汇合': 'residual_add',
    '逐层缩放': 'residual_add',
    'iHC · 聚合': 'residual_channels',
    'iHC · 再混合': 'residual_channels',
    'iHC · 写回': 'residual_channels',
    'mHC · 聚合': 'residual_channels',
    'mHC · 再混合': 'residual_channels',
    'mHC · 写回': 'residual_channels',
    '门控残差 · 聚合': 'residual_channels',
    '门控残差 · 再混合': 'residual_channels',
    '门控残差 · 写回': 'residual_channels',
    '读取历史块状态': 'residual_channels',
    '块内残差更新': 'residual_channels',
    '写回块状态': 'residual_channels',
    '共享层栈 R': 'loop_stack',
    '共享层栈输入': 'loop_stack',
    '检查循环次数': 'loop_stack',
    '退出门／下一遍': 'loop_stack',
    '输入栈 · 8 对': 'loop_stack',
    '输出栈 · 8 对': 'loop_stack',

    // Attention / Sequence Mixers
    'Q 投影': 'attn_qkv_proj',
    'K 投影': 'attn_qkv_proj',
    'V 投影': 'attn_qkv_proj',
    'K／V 来源': 'attn_qkv_proj',
    'K／V 路径': 'attn_qkv_proj',
    'MHA': 'attn_mha',
    'GQA': 'attn_gqa',
    'MQA': 'attn_gqa',
    '因果 GQA': 'attn_gqa',
    '门控 GQA': 'attn_gqa',
    '局部／全局 GQA': 'attn_gqa',
    '分块／全局 GQA': 'attn_gqa',
    'MLA': 'attn_mla',
    'MLA ①': 'attn_mla',
    'MLA ②': 'attn_mla',
    'MLA 注意力': 'attn_mla',
    'KV 潜表示': 'attn_mla',
    '潜在注意力': 'attn_mla',
    'GDLA': 'attn_mla',
    'CCA／GQA': 'attn_mla',
    'MLA／DSA': 'attn_sparse',
    'MLA／LSA × 2': 'attn_sparse',
    '滑窗／GQA-DSA': 'attn_sparse',
    '滑窗／稀疏 GQA': 'attn_sparse',
    '稀疏 GQA': 'attn_sparse',
    '稀疏注意力': 'attn_sparse',
    'HCA／MLA-DSA': 'attn_sparse',
    'CSA／HCA': 'attn_csa_encoder',
    'CSA2 解码注意力': 'attn_csa_encoder',
    'CSA2／SWA': 'attn_csa_encoder',
    'CSA2＋滑窗注意力': 'attn_csa_encoder',
    '压缩 KV': 'attn_csa_encoder',
    '压缩全局 KV': 'attn_csa_encoder',
    '压缩＋窗口注意力': 'attn_csa_encoder',
    '本层 Q／滑窗 KV': 'attn_csa_encoder',
    '本解码层状态': 'attn_csa_encoder',
    '编码器末态': 'attn_csa_encoder',
    'SSM 状态更新': 'ssm_mamba2',
    'mLSTM': 'linear_deltanet_mlstm',
    '矩阵记忆读写': 'linear_deltanet_mlstm',
    '投影及输入门': 'linear_deltanet_mlstm',
    '归一化／输出门': 'linear_deltanet_mlstm',
    '混合序列模块': 'linear_deltanet_mlstm',
    'Lightning／MLA': 'linear_deltanet_mlstm',
    '门控状态更新': 'linear_deltanet_mlstm',
    '线性状态更新': 'linear_deltanet_mlstm',
    '读出当前输出': 'linear_deltanet_mlstm',
    '输出混合结果': 'linear_deltanet_mlstm',
    '序列混合': 'linear_deltanet_mlstm',
    '门控＋输出投影': 'attn_out_proj',

    // FFN & Sub-operators
    'SwiGLU': 'ffn_swiglu',
    'SwiGLU 前馈': 'ffn_swiglu',
    'SwiGLU 专家': 'ffn_swiglu',
    '门控前馈': 'ffn_swiglu',
    '前馈模块': 'ffn_swiglu',
    '内部计算': 'ffn_swiglu',
    '稠密 FFN × 2': 'ffn_swiglu',
    '稠密 FFN ①': 'ffn_swiglu',
    '稠密 FFN ②': 'ffn_swiglu',
    'GELU 前馈': 'ffn_geglu_gelu',
    'GeGLU 前馈': 'ffn_geglu_gelu',
    'ReLU² 前馈': 'ffn_geglu_gelu',
    'SiTU 前馈': 'ffn_geglu_gelu',
    'PolyNorm 专家': 'ffn_geglu_gelu',
    '门控投影': 'ffn_gate_up_proj',
    '上投影': 'ffn_gate_up_proj',
    '线性扩展': 'ffn_gate_up_proj',
    'SiLU': 'ffn_activation',
    'GELU': 'ffn_activation',
    'ReLU²': 'ffn_activation',
    '下投影': 'ffn_down_proj',
    '归一化＋下投影': 'ffn_down_proj',

    // MoE
    '专家路由': 'moe_router',
    'MoE': 'moe_routed_experts',
    'MoE 前馈': 'moe_routed_experts',
    'MoE / 稠密 FFN': 'moe_routed_experts',
    '稠密／MoE': 'moe_routed_experts',
    '入选专家': 'moe_routed_experts',
    '路由专家': 'moe_routed_experts',
    '编码器 MoE': 'moe_routed_experts',
    '解码器 MoE': 'moe_routed_experts',
    '共享专家': 'moe_shared_expert',
    '共享输出': 'moe_shared_expert',
    '乘 sigmoid 门': 'moe_shared_expert',
    '支路后归一化': 'moe_shared_expert',
    '潜在专家路径': 'moe_latent_shortcut',
    'Shortcut MoE': 'moe_latent_shortcut',
    '捷径': 'moe_latent_shortcut',
    '学习／恒等专家': 'moe_latent_shortcut',
    '学习／跳过候选': 'moe_latent_shortcut',
    '按权重求和': 'moe_weighted_sum',

    // MTP & Closed-Source Pipeline
    'MTP': 'mtp_head',
    'MTP 多步预测': 'mtp_head',
    '多 Token 预测': 'mtp_head',
    '输入与多模态编码': 'closed_io',
    '上下文与记忆窗口': 'closed_context',
    '核心推理主干（未公开边界）': 'closed_backbone',
    '核心推理主干': 'closed_backbone',
    '推理/对齐与工具流': 'closed_reasoning',
    '推理、对齐与工具流': 'closed_reasoning',
    '输出投影与采样': 'closed_output',
  };

  function resolveLabel(label, groupHint, ctx) {
    const raw = String(label ?? '').trim();
    const grp = String(groupHint ?? '').trim().toLowerCase();

    // 1. 强上下文消歧：同一标签在不同区域含义不同
    if (raw === '输出投影') {
      if (grp === 'attn_inset') return 'attn_out_proj';
      if (grp === 'ffn_inset') return 'ffn_down_proj';
      return 'lm_head';
    }
    if (raw === '+') {
      return grp === 'moe_inset' ? 'moe_weighted_sum' : 'residual_add';
    }
    if (raw === '×') {
      return grp === 'attn_inset' ? 'ssm_mamba2' : 'ffn_activation';
    }
    if (raw === '因果短卷积') {
      const mixer = ctx?.p?.mixer || '';
      if (/短卷积/.test(mixer) && ctx?.p?.stack !== 'interleaved') return 'linear_deltanet_mlstm';
      return 'ssm_mamba2';
    }
    if (raw === '稠密 GeGLU') {
      return grp === 'moe_inset' ? 'moe_shared_expert' : 'ffn_geglu_gelu';
    }
    if (raw === '因果注意力') {
      const mixer = ctx?.p?.mixer || '';
      if (mixer === 'MHA') return 'attn_mha';
      if (/MLA|GDLA|CCA/.test(mixer)) return 'attn_mla';
      return 'attn_gqa';
    }

    // 2. 交错层条带块 atlas-tile（支持类名、title 文本、字母代号）
    if (grp === 'tile' || /atlas-tile|第\s*\d+\s*块/i.test(raw)) {
      if (/atlas-tile-m|状态空间|^m$/i.test(raw)) return 'ssm_mamba2';
      if (/atlas-tile-a|注意力|^a$|^\*$/i.test(raw)) {
        return /MLA/.test(ctx?.p?.mixer || '') ? 'attn_mla' : 'attn_gqa';
      }
      if (/atlas-tile-e|专家前馈|^e$/i.test(raw)) {
        return ctx?.p?.latent ? 'moe_latent_shortcut' : 'moe_routed_experts';
      }
      if (/atlas-tile-f|稠密前馈|^f$|^-$|前馈/i.test(raw)) {
        return /GeGLU|GELU|ReLU/.test(ctx?.p?.ffn || '') ? 'ffn_geglu_gelu' : 'ffn_swiglu';
      }
      return 'ssm_mamba2';
    }

    // 3. 精确查表
    if (Object.prototype.hasOwnProperty.call(EXACT_MAP, raw)) {
      return EXACT_MAP[raw];
    }

    // 4. 动态数值型标签正则匹配
    if (/^\d[\d,]*\s*选\s*\d+$/.test(raw) || /^Top-\d+$/i.test(raw)) return 'moe_router';
    if (/^\d+\s*个\s*(?:Q|KV|K|V)\s*头$/i.test(raw)) return 'attn_qkv_proj';
    if (/^\d+\s*×\s*Mamba/i.test(raw)) return 'ssm_mamba2';
    if (/^\d+\s*×\s*MoE/i.test(raw)) return 'moe_routed_experts';
    if (/^\d+\s*×\s*GQA/i.test(raw)) return 'attn_gqa';
    if (/^\d+\s*×\s*MLA/i.test(raw)) return 'attn_mla';
    if (/^\d+\s*×\s*MHA/i.test(raw)) return 'attn_mha';
    if (/^×\s*[\d.]+$/.test(raw)) return 'residual_add';

    // 5. 泛化兜底（保证未知变体绝不返回 null）
    if (/MTP|多步预测|多 Token/i.test(raw)) return 'mtp_head';
    if (/最终.*Norm/i.test(raw)) return 'final_norm';
    if (/LayerNorm/i.test(raw)) return 'norm_layer';
    if (/RMSNorm|L2\s*Norm/i.test(raw)) return 'norm_rms';
    if (/mHC|iHC|门控残差|块状态|残差更新/.test(raw)) return 'residual_channels';
    if (/循环|共享层栈|输入栈|输出栈|退出门/.test(raw)) return 'loop_stack';
    if (/Mamba|SSM/i.test(raw)) return 'ssm_mamba2';
    if (/DeltaNet|KDA|mLSTM|Lightning|线性状态|门控状态|短卷积/i.test(raw)) return 'linear_deltanet_mlstm';
    if (/CSA|HCA|编码器|解码器/.test(raw)) return 'attn_csa_encoder';
    if (/DSA|LSA|稀疏/i.test(raw)) return 'attn_sparse';
    if (/MLA|GDLA|CCA|潜在注意/i.test(raw)) return 'attn_mla';
    if (/MHA/i.test(raw)) return 'attn_mha';
    if (/GQA|MQA|注意/i.test(raw)) return 'attn_gqa';
    if (/潜在专家|捷径|Shortcut|恒等|跳过/i.test(raw)) return 'moe_latent_shortcut';
    if (/共享|sigmoid/i.test(raw)) return 'moe_shared_expert';
    if (/路由|选/.test(raw)) return 'moe_router';
    if (/求和/.test(raw)) return 'moe_weighted_sum';
    if (/MoE|专家/i.test(raw)) return 'moe_routed_experts';
    if (/GeGLU|GELU|ReLU|SiTU|PolyNorm/i.test(raw)) return 'ffn_geglu_gelu';
    if (/SwiGLU|前馈|FFN/i.test(raw)) return 'ffn_swiglu';
    if (/下投影/.test(raw)) return 'ffn_down_proj';
    if (/上投影|门控投影|扩展/.test(raw)) return 'ffn_gate_up_proj';
    if (/嵌入|Token/i.test(raw)) return 'token_embed';
    if (grp === 'moe_inset') return 'moe_routed_experts';
    if (grp === 'ffn_inset') return 'ffn_swiglu';
    if (grp === 'attn_inset') return 'attn_gqa';
    if (ctx?.isClosed) return 'closed_backbone';
    return 'residual_add';
  }

  /* ======================== 模型定制有序组件清单 listComponentsForModel ======================== */
  function listComponentsForModel(m, p) {
    const isV3 = m && m.key === 'deepseek-v3';
    const isClosed = !isV3 && (!p || /Proprietary/i.test(m?.decoder || ''));
    if (isClosed) {
      const meta = closedMeta({ m });
      return [
        { id: 'closed_io', label: meta.hasMM ? '多模态输入编码' : '输入分词编码', category: 'closed' },
        { id: 'closed_context', label: `上下文窗口 (${meta.ctxTag})`, category: 'closed' },
        { id: 'closed_backbone', label: meta.isClosedMoE ? '稀疏 MoE 主干 (未公开)' : '核心主干 (未公开边界)', category: 'closed' },
        { id: 'closed_reasoning', label: meta.hasReason ? '混合推理与工具流' : '指令对齐与工具流', category: 'closed' },
        { id: 'closed_output', label: '输出解码与采样', category: 'closed' },
      ];
    }

    // 为 DeepSeek-V3（独立架构图模块）补全已核实超参视图
    const arch = p || (isV3 ? {
      width: 7168, vocab: 129280, q: 128, kv: 128, layers: 61,
      mixer: 'MLA', stack: 'serial', norm: 'RMSNorm', position: 'RoPE',
      ffn: 'SwiGLU', moe: true, experts: 256, top: 8, shared: 1, dense: 3, mtp: 1,
    } : {});

    const list = [];
    const pushUnique = (id, label, category) => {
      if (!list.some((item) => item.id === id)) list.push({ id, label, category });
    };

    // 1. 输入与嵌入
    pushUnique('token_input', '输入 Token', 'io');
    const embedLbl = m?.no === 1 ? 'Token＋位置嵌入' : [55, 120].includes(m?.no) ? 'Token＋N-gram 嵌入' : 'Token 嵌入';
    pushUnique('token_embed', embedLbl, 'io');

    // 2. 主干归一化
    if (arch.norm === 'LayerNorm') pushUnique('norm_layer', 'LayerNorm', 'norm');
    else pushUnique('norm_rms', arch.norm === 'L2 Norm' ? 'L2 Norm' : 'RMSNorm', 'norm');

    // 3. 位置编码与 QK-Norm（在超复合 MoE+MTP 模型上按区分度精简）
    const hasMtp = (isPos(arch.mtp) && arch.mtp > 0) || (m?.concepts || []).includes('MTP');
    const mixer = arch.mixer || '';
    const isHybridMix = arch.stack === 'interleaved' || /DeltaNet|KDA|Lightning|短卷积|CSA|HCA/.test(mixer);
    const posStr = arch.position || '';
    const hasRope = (posStr && posStr !== 'NoPE' && posStr !== '学习式绝对位置') || (!posStr && (m?.concepts || []).includes('RoPE'));
    if (arch.qk) {
      pushUnique('qk_norm', 'QK-Norm', 'norm');
    } else if (hasRope && !(arch.moe && isHybridMix && hasMtp)) {
      pushUnique('pos_rope', /NoPE/.test(posStr) ? 'RoPE／NoPE 混用' : 'RoPE 旋转位置', 'io');
    }

    // 4. 序列混合 / 注意力核心
    if (arch.stack === 'interleaved') {
      pushUnique('ssm_mamba2', 'Mamba-2 状态空间', 'attention');
      pushUnique('attn_gqa', posStr === 'NoPE' ? 'NoPE GQA 注意力' : 'GQA 注意力', 'attention');
    } else if (arch.stack === 'recurrent') {
      pushUnique('linear_deltanet_mlstm', 'mLSTM 矩阵记忆', 'attention');
    } else if (arch.stack === 'encoder') {
      pushUnique('attn_csa_encoder', 'CSA2 编解码注意力', 'attention');
    } else if (/DeltaNet|KDA|Lightning|短卷积/.test(mixer)) {
      const linLbl = /DeltaNet/.test(mixer) ? 'Gated DeltaNet' : /KDA/.test(mixer) ? 'KDA 线性注意力' : /Lightning/.test(mixer) ? 'Lightning 线性层' : '因果短卷积';
      pushUnique('linear_deltanet_mlstm', linLbl, 'attention');
      if (/DSA|QSA/.test(mixer)) pushUnique('attn_sparse', '稀疏全局注意力', 'attention');
      else if (/MLA/.test(mixer)) pushUnique('attn_mla', 'MLA 潜在注意力', 'attention');
      else pushUnique('attn_gqa', /门控/.test(mixer) ? '门控 GQA' : 'GQA 注意力', 'attention');
    } else if (/CSA|HCA/.test(mixer)) {
      pushUnique('attn_csa_encoder', mixer, 'attention');
      if (/DSA/.test(mixer) && !hasMtp) pushUnique('attn_sparse', 'DSA 稀疏索引', 'attention');
    } else if (/DSA|稀疏|LSA/.test(mixer)) {
      if (/MLA/.test(mixer) && !(arch.moe && hasMtp)) pushUnique('attn_mla', 'MLA 潜在注意力', 'attention');
      pushUnique('attn_sparse', mixer, 'attention');
    } else if (/MLA|GDLA|CCA/.test(mixer)) {
      pushUnique('attn_mla', `${mixer} 潜在注意力`, 'attention');
    } else if (mixer === 'MHA') {
      pushUnique('attn_qkv_proj', 'Q/K/V 投影', 'attention');
      pushUnique('attn_mha', '标准 MHA', 'attention');
    } else {
      if (!arch.moe) pushUnique('attn_qkv_proj', 'Q/K/V 投影', 'attention');
      pushUnique('attn_gqa', mixer || 'GQA 注意力', 'attention');
    }

    // 5. 注意力输出投影
    if (arch.stack !== 'recurrent' && !(arch.moe && isHybridMix && hasMtp)) {
      const gatedOut = /门控|gated/i.test(m?.attention || '') || /门控/.test(mixer);
      pushUnique('attn_out_proj', gatedOut ? '门控＋输出投影' : '注意力输出投影', 'attention');
    }

    // 6. 残差 / 多流耦合 / 循环栈
    if (arch.stack === 'channels') {
      pushUnique('residual_channels', [94, 107, 121, 124].includes(m?.no) ? '跨块残差读写' : '多流残差耦合', 'residual');
    } else if (arch.stack === 'loop') {
      pushUnique('loop_stack', `共享层栈 (×${arch.passes || 'R'})`, 'residual');
    } else {
      pushUnique('residual_add', arch.stack === 'parallel' ? '并行残差汇合' : arch.stack === 'sandwich' ? '夹心残差连接' : '残差连接 (+)', 'residual');
    }

    // 7. 前馈 / MoE 体系
    const nonSwiglu = /GeGLU|GELU|ReLU|SiTU|PolyNorm/.test(arch.ffn || '');
    if (arch.moe) {
      const totE = isPos(arch.experts) ? arch.experts + (arch.identity || arch.skipExpert || 0) : null;
      pushUnique('moe_router', totE && isPos(arch.top) ? `MoE 路由 (${totE}选${arch.top})` : 'MoE 路由器', 'moe');
      if (arch.latent || arch.identity || arch.skipExpert) {
        pushUnique('moe_latent_shortcut', arch.latent ? `潜在空间 MoE (${arch.latent}维)` : 'Shortcut / 零算力专家', 'moe');
      } else if (arch.expertFork || (isPos(arch.shared) && arch.shared > 0)) {
        pushUnique('moe_shared_expert', arch.expertFork ? '并行稠密 GeGLU' : arch.gatedShared ? '门控共享专家' : `路由/共享专家 (×${arch.shared})`, 'moe');
      } else {
        pushUnique('moe_routed_experts', '稀疏路由专家群', 'moe');
      }
      pushUnique(nonSwiglu ? 'ffn_geglu_gelu' : 'ffn_swiglu', nonSwiglu ? `${arch.ffn} 专家前馈` : 'SwiGLU 专家前馈', 'ffn');
    } else {
      pushUnique(nonSwiglu ? 'ffn_geglu_gelu' : 'ffn_swiglu', arch.ffn === '归一化门控' ? '归一化门控 FFN' : `${arch.ffn || 'SwiGLU'} 前馈`, 'ffn');
    }

    // 8. 末层输出与 MTP
    pushUnique('final_norm', arch.norm === 'LayerNorm' ? '最终 LayerNorm' : '最终 RMSNorm', 'io');
    pushUnique('lm_head', '输出投影 LM Head', 'io');
    if (hasMtp) {
      pushUnique('mtp_head', isPos(arch.mtp) ? `MTP-${arch.mtp} 多步预测` : 'MTP 多步预测', 'io');
    }

    return list;
  }

  /* ======================== 闭源旗舰交互式 5 阶段公开边界流程图 ======================== */
  function getClosedSourcePipeline(m) {
    const safeM = m || { name: '闭源旗舰模型', company: 'Proprietary', context: '未公开', concepts: [], detail: '' };
    const meta = closedMeta({ m: safeM });
    const e = (s) => esc(null, s);

    const nodes = [
      {
        id: 'closed_io',
        label: '输入与多模态编码',
        sublabel: meta.hasMM ? '原生多模态分词' : '文本 / 视觉输入',
        category: 'closed',
      },
      {
        id: 'closed_context',
        label: '上下文与记忆窗口',
        sublabel: `${meta.ctxTag} · 前缀缓存`,
        category: 'closed',
      },
      {
        id: 'closed_backbone',
        label: '核心推理主干（未公开边界）',
        sublabel: meta.isClosedMoE ? '稀疏 MoE · 规模未公开' : meta.isMQA ? 'MQA · 规模未公开' : '层数与宽度均未公开',
        category: 'closed',
      },
      {
        id: 'closed_reasoning',
        label: '推理/对齐与工具流',
        sublabel: meta.hasReason ? '可扩展思考 · 工具调用' : '指令对齐 · 工具编排',
        category: 'closed',
      },
      {
        id: 'closed_output',
        label: '输出投影与采样',
        sublabel: meta.maxOut !== '未公开 / 随 API 档位配置' ? `输出≤${meta.maxOut} · 结构化流` : '流式解码 · 安全护栏',
        category: 'closed',
      },
    ];

    const btnNode = (x, y, w, h, n, cls = '') =>
      `<foreignObject x="${x}" y="${y}" width="${w}" height="${h}">` +
        `<button xmlns="http://www.w3.org/1999/xhtml" class="v3-node ${cls}" type="button" data-comp-id="${n.id}" data-v3-select="${n.id}" aria-pressed="false">` +
          `<span class="v3-node-title">${e(n.label)}</span>` +
          `<span class="v3-node-note">${e(n.sublabel)}</span>` +
        `</button>` +
      `</foreignObject>`;

    const svg =
      `<svg class="v3-svg kb-closed-svg" viewBox="0 0 760 348" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="${e(safeM.name)} 公开接口与闭源边界流程">` +
        `<defs>` +
          `<marker id="closed-arr" viewBox="0 0 8 7" refX="7" refY="3.5" markerWidth="8" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 3.5L0 7Z" fill="#232326"/></marker>` +
          `<marker id="closed-arr-red" viewBox="0 0 8 7" refX="7" refY="3.5" markerWidth="8" markerHeight="7" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 3.5L0 7Z" fill="#b8333e"/></marker>` +
        `</defs>` +
        `<rect x="10" y="10" width="740" height="328" rx="18" fill="#fafaf7" stroke="#dddad2" stroke-width="1.2"/>` +
        `<text x="28" y="34" font-size="13" font-weight="700" fill="#17181c">${e(safeM.name)} · 公开接口与闭源架构边界</text>` +
        `<text x="732" y="34" text-anchor="end" font-size="11.5" fill="#5c5f68">${e(safeM.company)} · 公开窗口 ${e(meta.ctxTag)} · 点击任意模块深度拆解</text>` +
        `<line x1="26" y1="45" x2="734" y2="45" stroke="#eae7df" stroke-width="1"/>` +

        // Dashed undisclosed boundary vault framing Node 3
        `<rect x="506" y="58" width="224" height="102" rx="13" fill="#fcf0f1" stroke="#cf4350" stroke-width="1.45" stroke-dasharray="5 3.5"/>` +
        `<text x="618" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b8333e">未公开内部权重边界</text>` +

        // Row 1 arrows
        `<path d="M222 114 H268" fill="none" stroke="#232326" stroke-width="1.5" marker-end="url(#closed-arr)"/>` +
        `<text x="245" y="106" text-anchor="middle" font-size="9.5" fill="#5c5f68">Token 流</text>` +
        `<path d="M460 114 H516" fill="none" stroke="#b8333e" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#closed-arr-red)"/>` +
        `<text x="488" y="106" text-anchor="middle" font-size="9.5" fill="#b8333e">KV 态</text>` +

        // Serpentine connector from Row 1 Node 3 to Row 2 Node 4
        `<path d="M618 144 V180 H212 V206" fill="none" stroke="#232326" stroke-width="1.5" stroke-linejoin="round" marker-end="url(#closed-arr)"/>` +
        `<rect x="355" y="170" width="120" height="18" rx="4" fill="#fafaf7"/>` +
        `<text x="415" y="182" text-anchor="middle" font-size="9.8" fill="#5c5f68">末层语义状态流出</text>` +

        // Row 2 arrow
        `<path d="M332 237 H432" fill="none" stroke="#232326" stroke-width="1.5" marker-end="url(#closed-arr)"/>` +
        `<text x="382" y="229" text-anchor="middle" font-size="9.8" fill="#5c5f68">策略 / 验证</text>` +

        // 5 Clickable .v3-node buttons
        btnNode(30, 84, 192, 60, nodes[0], '') +
        btnNode(268, 84, 192, 60, nodes[1], '') +
        btnNode(518, 84, 200, 60, nodes[2], 'v3-dark') +
        btnNode(92, 208, 240, 60, nodes[3], meta.hasReason ? 'v3-hot' : '') +
        btnNode(434, 208, 240, 60, nodes[4], '') +

        // Bottom provenance bar
        `<line x1="26" y1="292" x2="734" y2="292" stroke="#eae7df" stroke-width="1"/>` +
        `<circle cx="38" cy="314" r="4" fill="#1f6f65"/>` +
        `<text x="48" y="318" font-size="11" fill="#3b3d44">公开可核实：窗口 ${e(meta.ctxTag)} · ${e(safeM.decoder || 'Proprietary')}</text>` +
        `<circle cx="330" cy="314" r="4" fill="#b8333e"/>` +
        `<text x="340" y="318" font-size="11" fill="#3b3d44">未公开严守边界：绝不推测层数、宽度与总参</text>` +
        `<text x="732" y="318" text-anchor="end" font-size="11" font-weight="600" fill="#1f6f65">点击模块展开逐层详解 →</text>` +
      `</svg>`;

    return { svg, nodes };
  }

  /* ======================== 导出挂点 ======================== */
  window.__SQX_KB_COMP_PART2 = {
    components: {
      attn_out_proj,
      ffn_swiglu,
      ffn_geglu_gelu,
      ffn_gate_up_proj,
      ffn_activation,
      ffn_down_proj,
      moe_router,
      moe_routed_experts,
      moe_shared_expert,
      moe_latent_shortcut,
      moe_weighted_sum,
      final_norm,
      lm_head,
      mtp_head,
      closed_io,
      closed_backbone,
      closed_context,
      closed_reasoning,
      closed_output,
    },
    resolveLabel,
    listComponentsForModel,
    getClosedSourcePipeline,
  };
})();


;(function () {
  'use strict';

  const DEEPSEEK_V3_PROFILE = Object.freeze({
    width: 7168,
    vocab: 129280,
    q: 128,
    kv: 128,
    headDim: 128,
    kvLatent: 512,
    qLatent: 1536,
    ropeDim: 64,
    layers: 61,
    repeat: 61,
    dense: 3,
    experts: 256,
    top: 8,
    shared: 1,
    inner: 18432,
    expertInner: 2048,
    mixer: 'MLA',
    stack: 'serial',
    norm: 'RMSNorm',
    position: 'RoPE',
    ffn: 'SwiGLU',
    moe: true,
    mtp: 1,
    qk: false,
    mix: [[61, 'MLA']],
    description: '61 层全量 MLA + 前 3 层稠密 FFN / 后 58 层细粒度 MoE（256 选 8 + 1 共享专家），配备单步 MTP。',
    implementation: 'https://github.com/deepseek-ai/DeepSeek-V3/blob/main/inference/model.py',
    source: {
      gallery: 'https://sebastianraschka.com/llm-architecture-gallery/',
      report: 'https://arxiv.org/abs/2412.19437',
      config: 'https://github.com/deepseek-ai/DeepSeek-V3/blob/main/inference/configs/config_671B.json',
    },
  });

  function escHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function parseVocabNumber(val) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) return Math.round(val);
    if (typeof val === 'string') {
      const m = val.replace(/,/g, '').match(/\b(\d{4,7})\b/);
      if (m) return Number(m[1]);
    }
    return null;
  }

  function toPosInt(val) {
    return typeof val === 'number' && Number.isFinite(val) && val > 0 ? Math.round(val) : null;
  }

  function fmtNum(n, fb) {
    if (typeof n === 'number' && Number.isFinite(n)) return n.toLocaleString('en-US');
    if (typeof n === 'string' && n.trim()) return n.trim();
    return fb != null ? String(fb) : '未公开';
  }

  function dVal(n, sym) {
    if (typeof n === 'number' && Number.isFinite(n) && n > 0) return String(Math.round(n));
    return sym || 'D';
  }

  function shape(...dims) {
    const parts = dims.flat().filter((x) => x !== undefined && x !== null && x !== '').map((x) => String(x));
    return '[' + parts.join(', ') + ']';
  }

  function fmtBytes(b) {
    if (typeof b !== 'number' || !Number.isFinite(b) || b <= 0) return '按配置推导';
    const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
    let v = b;
    let idx = 0;
    while (v >= 1024 && idx < units.length - 1) {
      v /= 1024;
      idx += 1;
    }
    const fixed = v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
    return fixed.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1') + ' ' + units[idx];
  }

  function fmtParams(n) {
    if (typeof n !== 'number' || !Number.isFinite(n) || n <= 0) return '未公开';
    if (n >= 1e9) return (n / 1e9).toFixed(2).replace(/\.00$/, '') + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
    return String(Math.round(n));
  }

  function fmtFlops(f) {
    if (typeof f !== 'number' || !Number.isFinite(f) || f <= 0) return '未公开';
    if (f >= 1e15) return (f / 1e15).toFixed(2) + ' PFLOPs';
    if (f >= 1e12) return (f / 1e12).toFixed(2) + ' TFLOPs';
    if (f >= 1e9) return (f / 1e9).toFixed(2) + ' GFLOPs';
    if (f >= 1e6) return (f / 1e6).toFixed(1) + ' MFLOPs';
    if (f >= 1e3) return (f / 1e3).toFixed(1) + ' KFLOPs';
    return Math.round(f) + ' FLOPs';
  }

  function effectiveProfile(m, p) {
    if (p && typeof p === 'object' && Object.keys(p).length > 0) return p;
    if (m && m.key === 'deepseek-v3') return DEEPSEEK_V3_PROFILE;
    return null;
  }

  function buildModelContext(m, rawP, sim) {
    const model = m || { key: 'unknown', name: 'LLM Model', company: '', concepts: [] };
    const isV3 = model.key === 'deepseek-v3';
    const prof = effectiveProfile(model, rawP);
    const isClosed = !prof;
    const p = prof || {};
    const s = sim || {};

    const B = Math.max(1, Number(s.B) || 1);
    const mode = s.mode === 'decode' ? 'decode' : 'prefill';
    const T = Math.max(1, Number(s.T) || 4096);
    const Tq = mode === 'decode' ? 1 : T;
    const Skv = T;
    const dtype = s.dtype === 'FP8' ? 'FP8' : 'BF16';
    const bytes = dtype === 'FP8' ? 1 : 2;

    const D = toPosInt(p.width);
    const V = parseVocabNumber(p.vocab) || parseVocabNumber(model.vocab);
    const L = toPosInt(p.layers);
    const Hq = toPosInt(p.q);
    const Hkv = toPosInt(p.kv) || (p.mixer === 'MHA' ? Hq : null);
    const dh = toPosInt(p.headDim) || (D && Hq ? Math.max(16, Math.round(D / Hq)) : null);
    const dff = toPosInt(p.inner);
    const dexp = toPosInt(p.expertInner) || (p.moe ? dff : null);
    const dc = toPosInt(p.kvLatent);
    const dq = toPosInt(p.qLatent);
    const drope = toPosInt(p.ropeDim);
    const E = toPosInt(p.experts);
    const K = toPosInt(p.top);
    const Es = typeof p.shared === 'number' && Number.isFinite(p.shared) ? p.shared : null;
    const W = toPosInt(p.window);
    const topIdx = toPosInt(p.indexTop);
    const dlat = toPosInt(p.latent);
    const passes = toPosInt(p.passes);

    return {
      key: model.key,
      name: model.name,
      company: model.company || '',
      isClosed,
      isV3,
      m: model,
      p,
      B,
      T,
      Tq,
      Skv,
      mode,
      dtype,
      bytes,
      D,
      V,
      L,
      Hq,
      Hkv,
      dh,
      dff,
      dexp,
      dc,
      dq,
      drope,
      E,
      K,
      Es,
      W,
      topIdx,
      dlat,
      passes,
      esc: escHtml,
      num: fmtNum,
      dVal,
      shape,
      fmtBytes,
      fmtParams,
      fmtFlops,
    };
  }

  const part1 = window.__SQX_KB_COMP_PART1 || {};
  const part2 = window.__SQX_KB_COMP_PART2 || {};
  const COMPONENTS = Object.assign({}, part1, part2.components || {});

  function getSpec(compId, ctx) {
    const fn = COMPONENTS[compId] || COMPONENTS.attn_gqa || COMPONENTS.token_embed;
    const spec = fn(ctx);
    if (spec && !spec.id) spec.id = compId;
    return spec;
  }

  function resolveLabel(label, groupHint, ctx) {
    if (typeof part2.resolveLabel === 'function') {
      const id = part2.resolveLabel(label, groupHint, ctx);
      if (id && COMPONENTS[id]) return id;
    }
    return 'attn_gqa';
  }

  function listComponentsForModel(m, rawP) {
    const prof = effectiveProfile(m, rawP);
    if (typeof part2.listComponentsForModel === 'function') {
      const list = part2.listComponentsForModel(m, prof);
      if (Array.isArray(list) && list.length) {
        return list.filter((item) => item && COMPONENTS[item.id]);
      }
    }
    return [{ id: 'token_input', label: '输入 Token', category: 'io' }];
  }

  function getClosedSourcePipeline(m) {
    if (typeof part2.getClosedSourcePipeline !== 'function') return null;
    const res = part2.getClosedSourcePipeline(m);
    if (!res || !res.svg) return res;
    // Normalize button attributes so both data-comp-id and data-sci-comp work seamlessly
    const normalizedSvg = res.svg.replace(
      /data-comp-id="([^"]+)"/g,
      'data-comp-id="$1" data-sci-comp="$1"'
    );
    return Object.assign({}, res, { svg: normalizedSvg });
  }

  window.SQX_KB_COMPONENTS = {
    buildModelContext,
    getSpec,
    resolveLabel,
    listComponentsForModel,
    getClosedSourcePipeline,
    COMPONENTS,
  };

  try {
    delete window.__SQX_KB_COMP_PART1;
    delete window.__SQX_KB_COMP_PART2;
  } catch (_) {}
})();
