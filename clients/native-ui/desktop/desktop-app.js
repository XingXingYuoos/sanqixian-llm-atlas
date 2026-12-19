/* ============================================================================
 * 三七弦 · 桌面端原生旗舰工作台主控模块 (desktop-app.js) v2.1.0-flagship
 * 暴露接口：window.SQX_DESKTOP_APP = {
 *   mount, setMode, selectModel, selectOperator, selectInterview,
 *   selectDeepModule, selectSandbox, openStory, openSection
 * }
 * 架构：macOS Sequoia 毛玻璃可折叠侧边栏 (216px ↔ 64px) 四组 11 大全品类导航
 *     + 44px 光学半透明统一顶栏（面包屑 / Spotlight ⌘K / 手机待深挖 / 分屏控制 / 掌握度）
 *     + 全画幅今日总览 / 社区广场 / 交互实验室 / 演化时间轴 / 六馆书房 + 真拖拽双栏工作台
 * ============================================================================ */
(function (root) {
  'use strict';

  const CONTEXT_STEPS = [4096, 16384, 32768, 65536, 131072, 262144, 1048576];
  const CONTEXT_LABELS = ['4K', '16K', '32K', '64K', '128K', '256K', '1M'];
  const BATCH_STEPS = [1, 2, 4, 8, 16, 32, 64];
  const BATCH_LABELS = ['B=1', 'B=2', 'B=4', 'B=8', 'B=16', 'B=32', 'B=64'];
  const DEFAULT_SPLIT_PCT = 52;
  const MIN_SPLIT_PCT = 32;
  const MAX_SPLIT_PCT = 68;
  const MOCK_EXAM_SECONDS = 15 * 60;
  const SIDEBAR_STORAGE_KEY = 'sqx_dt_sidebar_collapsed_v2';

  /* 三七弦桌面端双域架构：学习 (learning) × 展廊与社区 (gallery) */
  const DOMAINS = [
    { id: 'learning', label: '学习', short: '学', desc: '四路径体系 · 微课情景题 · 算子手撕 · 面经与排障' },
    { id: 'gallery', label: '展廊与社区', short: '展', desc: '综合展廊 · 弦音社区 · 154 模型 · 312 榜单 · 藏书馆' },
  ];

  const ROLE_NAV_META = {
    beginner:   { label: '零基础入门', short: '零基础', color: '#139271', prio: ['journey', 'roadmap', 'overview'] },
    engineer:   { label: '应用与系统工程', short: '系统工程', color: '#3961DF', prio: ['sandboxes', 'arena', 'flashcards'] },
    researcher: { label: '算法深研与架构', short: '算法深研', color: '#7048D6', prio: ['arena', 'monographs', 'flashcards'] },
    product:    { label: 'AI 产品与决策', short: '产品决策', color: '#D4881A', prio: ['journey', 'roadmap', 'flashcards'] },
  };

  const DOMAIN_NAV_GROUPS = {
    learning: [
      {
        id: 'learn-paths',
        label: '四路径体系',
        items: [
          { navKey: 'overview', id: 'overview', label: '四路径学习总览', railLabel: '四路径总览', shortcut: '1', kind: 'custom', icon: 'overview' },
          { navKey: 'roadmap', id: 'library', librarySection: 'roadmap', label: '技能树与周课表', railLabel: '技能树课表', shortcut: '2', kind: 'custom', countText: '125', icon: 'roadmap' },
          { navKey: 'journey', id: 'library', librarySection: 'journey', label: '微课与情景题库', railLabel: '微课情景题', shortcut: '3', kind: 'custom', countText: '10', icon: 'journey' },
        ],
      },
      {
        id: 'learn-practice',
        label: '实战与深研',
        items: [
          { navKey: 'arena', id: 'arena', label: '算子手撕台', railLabel: '算子手撕', shortcut: '4', kind: 'split', countKey: 'operators', icon: 'arena' },
          { navKey: 'flashcards', id: 'flashcards', label: '大厂面经考场', railLabel: '大厂面经', shortcut: '5', kind: 'split', countKey: 'interviews', icon: 'flashcards' },
          { navKey: 'monographs', id: 'monographs', label: '五层深潜专论', railLabel: '五层深潜', shortcut: '6', kind: 'split', countKey: 'modules', icon: 'monographs' },
          { navKey: 'sandboxes', id: 'sandboxes', label: '生产排障沙盘', railLabel: '排障沙盘', shortcut: '7', kind: 'split', countKey: 'sandboxes', icon: 'sandboxes' },
        ],
      },
    ],
    gallery: [
      {
        id: 'gal-hub',
        label: '展廊与社区',
        items: [
          { navKey: 'gallery', id: 'gallery', label: '三七弦展廊总览', railLabel: '展廊总览', shortcut: '1', kind: 'custom', icon: 'gallery' },
          { navKey: 'community', id: 'community', label: '弦音社区广场', railLabel: '弦音社区', shortcut: '2', kind: 'custom', countKey: 'community', icon: 'community' },
        ],
      },
      {
        id: 'gal-atlas',
        label: '图鉴与藏书',
        items: [
          { navKey: 'workbench', id: 'workbench', label: '架构解剖与对照', railLabel: '架构解剖', shortcut: '3', kind: 'split', countKey: 'models', icon: 'workbench' },
          { navKey: 'vram', id: 'vram', label: '显存演算与前沿榜', railLabel: '显存与榜单', shortcut: '4', kind: 'split', countKey: 'benchmarks', icon: 'vram' },
          { navKey: 'labs', id: 'labs', label: '交互式原理实验室', railLabel: '交互实验室', shortcut: '5', kind: 'custom', countText: '4', icon: 'labs' },
          { navKey: 'timeline', id: 'timeline', label: '大模型演化时间轴', railLabel: '演化时间轴', shortcut: '6', kind: 'custom', countText: '32', icon: 'timeline' },
          { navKey: 'library', id: 'library', librarySection: 'stories', label: '藏书与资料馆', railLabel: '藏书与资料', shortcut: '7', kind: 'custom', countText: '49', icon: 'library' },
        ],
      },
    ],
  };

  const NAV_GROUPS = DOMAIN_NAV_GROUPS.learning.concat(DOMAIN_NAV_GROUPS.gallery);
  const ALL_NAV_ITEMS = NAV_GROUPS.reduce((acc, g) => acc.concat(g.items), []);
  const MODES = (() => {
    const seen = Object.create(null);
    const out = [];
    ALL_NAV_ITEMS.forEach((it) => {
      if (!seen[it.id]) {
        seen[it.id] = true;
        out.push(it);
      }
    });
    return out;
  })();
  const CUSTOM_MODE_SET = { overview: true, gallery: true, community: true, labs: true, timeline: true, library: true };
  const SCROLLABLE_CUSTOM_MODE_SET = { community: true, labs: true, timeline: true };

  const FALLBACK_APP_VERSION = String((root && root.SQX_APP_VERSION) || '2.0.0').trim() || '2.0.0';

  /* 注意力 / 掩码 / MLA / GQA / MoE 算子 -> SQX_VIZ.renderMaskHeatmap 几何类型映射 */
  const OP_MASK_VIZ_MAP = {
    'sdpa-causal': {
      type: 'causal',
      title: 'Causal 下三角因果掩码几何 (8×8)',
      desc: '上三角未来 Token 置 -∞ 屏蔽，确保自回归前向与并行训练无未来信息泄露。',
    },
    'gqa-kv-cache': {
      type: 'gqa',
      title: 'GQA 分组查询共享 KV 掩码几何 (8×8)',
      desc: '多组 Query 头共享同一份 KV Cache 头组，Prefill 阶梯掩码与 Decode 单步增量严格等价。',
    },
    'mla-absorb': {
      type: 'mla',
      title: 'MLA 低秩潜在投影与矩阵吸收几何 (8×8)',
      desc: '高维 KV 压缩至低维共享潜向量 c^{KV}，矩阵吸收后仅需读取极窄潜缓存与解耦 RoPE。',
    },
    'flash-online-softmax': {
      type: 'sliding',
      title: 'FlashAttention 分块瓦片与局部滑窗几何 (8×8)',
      desc: '以 Br × Bc 瓦片流式扫描下三角有效块并维护在线 (m, l) 统计量，跳过上三角空块。',
    },
    'moe-topk-router': {
      type: 'moe',
      title: 'Sparse MoE Top-K 稀疏专家路由矩阵 (8×8)',
      desc: '每个 Token 经门控仅激活 Top-K 路由专家，其余专家零激活并辅以负载均衡约束。',
    },
    'paged-attention': {
      type: 'sliding',
      title: 'PagedAttention 分页块表注意力几何 (8×8)',
      desc: '逻辑 KV 序列经页表离散映射到非连续物理 Block，按页块分片归约消除显存碎片。',
    },
    'radix-prefix-cache': {
      type: 'causal',
      title: 'RadixAttention 共享前缀因果复用几何 (8×8)',
      desc: '多请求命中前缀树共享历史 KV 块，仅对分叉后的新增后缀执行增量因果注意力。',
    },
  };

  const INTERVIEW_DOMAIN_TABS = [
    { id: 'all', label: '全部' },
    { id: 'arch', label: '架构' },
    { id: 'serving', label: '推理' },
    { id: 'train', label: '训练' },
    { id: 'posttrain', label: '对齐' },
    { id: 'app', label: '应用' },
    { id: 'product', label: '选型' },
    { id: 'deep', label: '深潜追问' },
  ];

  const MODEL_COMPANY_FILTERS = [
    { id: 'all', label: '全部' },
    { id: 'open', label: '仅开源' },
    { id: 'deepseek', label: 'DeepSeek' },
    { id: 'qwen', label: 'Qwen' },
    { id: 'meta', label: 'Llama' },
    { id: 'openai', label: 'OpenAI' },
    { id: 'anthropic', label: 'Claude' },
    { id: 'google', label: 'Gemini' },
  ];

  /* 组件 ID → 对应手撕算子智能映射（当数据源未附带 arenaSlug 时的兜底） */
  const COMP_TO_ARENA = {
    token_input: { slug: 'bpe-merge', title: 'BPE 子词合并与分词' },
    token_embed: { slug: 'bpe-merge', title: 'BPE 词表与嵌入' },
    norm_rms: { slug: 'rmsnorm-swiglu', title: 'RMSNorm 与 SwiGLU' },
    final_norm: { slug: 'rmsnorm-swiglu', title: 'RMSNorm 与 SwiGLU' },
    pos_rope: { slug: 'rope-1d', title: 'RoPE 旋转位置编码' },
    attn_mla: { slug: 'mla-absorb', title: 'MLA 矩阵吸收推理' },
    attn_gqa: { slug: 'gqa-kv-cache', title: 'GQA 分组查询与 KV Cache' },
    attn_mqa: { slug: 'gqa-kv-cache', title: 'MQA / GQA KV 缓存' },
    attn_mha: { slug: 'sdpa-causal', title: 'Causal SDPA 注意力' },
    attn_out_proj: { slug: 'sdpa-causal', title: 'Causal SDPA 注意力' },
    attn_swa: { slug: 'flash-online-softmax', title: 'FlashAttention 在线 Softmax' },
    attn_linear: { slug: 'flash-online-softmax', title: '分块在线归约' },
    attn_sparse: { slug: 'mla-absorb', title: 'MLA 与稀疏注意力' },
    moe_router: { slug: 'moe-topk-router', title: 'MoE Top-K 路由与均衡' },
    moe_shared_expert: { slug: 'moe-topk-router', title: 'MoE 共享与路由专家' },
    ffn_swiglu: { slug: 'rmsnorm-swiglu', title: 'RMSNorm 与 SwiGLU' },
    ffn_mlp: { slug: 'rmsnorm-swiglu', title: 'SwiGLU / MLP 前馈' },
    lm_head: { slug: 'topp-topk-sampling', title: 'Top-p / Top-k 采样解码' },
    mtp_head: { slug: 'speculative-verify', title: '投机解码与 MTP 校验' },
    embed: { slug: 'rope-1d', title: 'RoPE 旋转位置编码' },
    attn: { slug: 'sdpa-causal', title: 'Causal SDPA 注意力' },
    norm: { slug: 'rmsnorm-swiglu', title: 'RMSNorm 与 SwiGLU' },
    ffn: { slug: 'rmsnorm-swiglu', title: 'SwiGLU / MoE 前馈' },
    head: { slug: 'topp-topk-sampling', title: 'Top-p / Top-k 采样' },
  };

  /* 算子精简 CTA 短名（避免 .slice(0, 14) 截断半个词） */
  const ARENA_SHORT_LABELS = {
    'sdpa-causal': 'Causal SDPA',
    'rmsnorm-swiglu': 'RMSNorm & SwiGLU',
    'rope-1d': 'RoPE 位置编码',
    'gqa-kv-cache': 'GQA & KV Cache',
    'mla-absorb': 'MLA 矩阵吸收',
    'flash-online-softmax': 'FlashAttention',
    'moe-topk-router': 'MoE Top-K 路由',
    'topp-topk-sampling': 'Top-p/k 采样',
    'bpe-merge': 'BPE 分词合并',
    'speculative-verify': '投机解码校验',
    'lora-linear': 'LoRA 低秩前向',
    'dpo-grpo-loss': 'DPO & GRPO 损失',
    'paged-attention': 'PagedAttention',
    'stable-cross-entropy-backward': '交叉熵反向传播',
    'group-quant-dequant': 'W4A16 & FP8 量化',
    'adamw-step-clip': 'AdamW 优化器',
    'lora-backward': 'LoRA 反向传播',
    'radix-prefix-cache': 'RadixAttention',
  };

  function getArenaShortLabel(slug, fallbackTitle) {
    const key = String(slug || '').trim();
    if (key && ARENA_SHORT_LABELS[key]) return ARENA_SHORT_LABELS[key];
    const raw = String(fallbackTitle || '').trim();
    if (raw && raw.length <= 16) return raw;
    return '关联算子';
  }

  function formatPresetChipLabel(model) {
    const raw = String((model && model.name) || '').trim();
    if (!raw) return '';
    return raw.replace(/\s*\(([^()]{1,12})\)\s*$/, ' · $1');
  }

  function formatArchNodeSub(raw, fallback) {
    const text = String(raw || '').trim();
    if (!text) return fallback || '';
    if (text.length <= 15) return text;
    const paren = text.match(/\b(MLA|GQA|MQA|MHA|SWA|MoE|SwiGLU|GeGLU|RoPE|RMSNorm|FP8)\b/i);
    if (paren) return paren[1];
    const parts = text.split(/[·/／(（\s]+/).filter(Boolean);
    return parts[0] || fallback || '';
  }

  const ICONS = {
    overview:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><clipPath id="sqx-dt-clip-ov"><circle cx="12" cy="12" r="8.0"/></clipPath></defs><g clip-path="url(#sqx-dt-clip-ov)"><path stroke-width="1.95" d="M6.4 3.4 Q10.0 11.6 11.4 20.8"/><path class="sqx-silk-stroke" stroke-width="1.5" d="M18.2 3.6 Q12.8 11.4 11.2 20.8"/><path class="sqx-silk-stroke" stroke-width="1.15" opacity="0.80" d="M20.4 8.2 Q15.6 13.6 14.2 20.8"/></g><circle stroke-width="1.7" cx="12" cy="12" r="8.6"/></svg>',
    gallery:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><defs><clipPath id="sqx-dt-clip-gal"><rect x="4.1" y="4.1" width="15.8" height="15.8" rx="3.8"/></clipPath></defs><g clip-path="url(#sqx-dt-clip-gal)"><path stroke-width="1.85" d="M5.2 3.2 Q9.2 11.4 11.0 20.8"/><path stroke-width="1.6" d="M9.0 2.8 Q12.2 11.2 14.0 20.8"/><path class="sqx-silk-stroke" stroke-width="1.45" d="M18.8 3.2 Q13.0 11.2 11.0 20.8"/><path class="sqx-silk-stroke" stroke-width="1.15" opacity="0.80" d="M21.0 8.0 Q15.8 13.4 14.2 20.8"/></g><rect stroke-width="1.7" x="3.5" y="3.5" width="17.0" height="17.0" rx="4.5"/></svg>',
    roadmap:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="sqx-silk-stroke" stroke-width="1.65" d="M5.6 17.8 C8.8 17.8 9.2 11.8 12.0 11.8 C14.8 11.8 15.2 6.2 18.4 6.2"/><path class="sqx-silk-stroke" stroke-width="1.2" opacity="0.72" d="M12.0 11.8 C14.4 11.8 15.6 15.8 18.4 15.8"/><circle stroke-width="1.7" cx="5.6" cy="17.8" r="2.0" fill="none"/><circle cx="12.0" cy="11.8" r="2.1" fill="currentColor" stroke="none"/><circle class="sqx-silk-fill" cx="18.4" cy="6.2" r="2.1" stroke="none"/><circle stroke-width="1.5" cx="18.4" cy="15.8" r="1.65" fill="none"/></svg>',
    journey:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect stroke-width="1.7" x="3.2" y="4.6" width="17.6" height="14.8" rx="3.4"/><path class="sqx-silk-stroke" stroke-width="1.65" d="M6.4 14.6 Q11.0 8.6 17.6 11.4"/><path class="sqx-silk-stroke" stroke-width="1.1" opacity="0.72" d="M7.6 16.4 Q12.2 11.8 17.6 14.0"/><circle class="sqx-silk-fill" cx="11.6" cy="10.9" r="1.6" stroke="none"/></svg>',
    community:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-width="1.65" d="M12 4.1 C7.2 4.1 3.5 7.3 3.5 11.2 C3.5 13.0 4.3 14.6 5.6 15.8 L4.5 19.6 L8.6 18.0 C9.7 18.3 10.8 18.5 12 18.5 C16.8 18.5 20.5 15.3 20.5 11.2 C20.5 7.3 16.8 4.1 12 4.1 Z"/><path stroke-width="1.65" d="M7.6 7.5 Q10.0 11.2 11.4 15.2"/><path class="sqx-silk-stroke" stroke-width="1.55" d="M15.4 7.4 Q11.8 11.0 9.6 15.2"/><path class="sqx-silk-stroke" stroke-width="1.18" opacity="0.84" d="M17.2 9.6 Q14.0 12.4 12.4 15.2"/></svg>',
    labs:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-width="1.65" d="M9.4 4.0h5.2M10.2 4.0v4.4L5.4 16.9A2.3 2.3 0 0 0 7.45 20.1h9.1A2.3 2.3 0 0 0 18.6 16.9L13.8 8.4V4.0"/><path class="sqx-silk-stroke" stroke-width="1.65" d="M7.8 15.3 C9.6 12.3 14.4 12.3 16.2 15.3"/><path class="sqx-silk-stroke" stroke-width="1.08" opacity="0.76" d="M7.6 17.4 C10.0 15.8 14.0 15.8 16.4 17.4"/><circle class="sqx-silk-fill" cx="12.0" cy="13.1" r="1.2" stroke="none"/></svg>',
    timeline:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line stroke-width="1.65" x1="3.0" y1="15.4" x2="21.0" y2="15.4"/><circle stroke-width="1.65" cx="5.2" cy="15.4" r="1.9" fill="none"/><circle cx="12.0" cy="15.4" r="2.1" fill="currentColor" stroke="none"/><circle stroke-width="1.65" cx="18.8" cy="15.4" r="1.9" fill="none"/><path class="sqx-silk-stroke" stroke-width="1.65" d="M5.2 12.8 Q12.0 3.8 18.8 12.8"/><circle class="sqx-silk-fill" cx="12.0" cy="7.9" r="1.55" stroke="none"/></svg>',
    sandboxes:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect stroke-width="1.7" x="3.2" y="4.4" width="17.6" height="15.2" rx="3.2"/><polyline stroke-width="1.7" points="6.6 9.6 9.4 12.0 6.6 14.4"/><path class="sqx-silk-stroke" stroke-width="1.65" d="M11.2 12.2 Q13.0 8.2 14.8 12.2 T18.2 12.2"/></svg>',
    monographs:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-width="1.7" d="M12 4.2 L19.8 8.4 L12 12.6 L4.2 8.4 Z"/><path class="sqx-silk-stroke" stroke-width="1.6" d="M4.4 13.2 Q12.0 17.4 19.6 13.2"/><path class="sqx-silk-stroke" stroke-width="1.25" opacity="0.80" d="M4.4 16.8 Q12.0 21.0 19.6 16.8"/></svg>',
    library:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-width="1.65" d="M12 6.6 C10.0 5.3 7.3 4.8 4.5 5.2 A1.4 1.4 0 0 0 3.2 6.6 V17.1 A1.3 1.3 0 0 0 4.6 18.4 C7.3 18.1 10.0 18.6 12 19.8 V6.6 Z"/><path stroke-width="1.65" d="M12 6.6 C14.0 5.3 16.7 4.8 19.5 5.2 A1.4 1.4 0 0 1 20.8 6.6 V17.1 A1.3 1.3 0 0 1 19.4 18.4 C16.7 18.1 14.0 18.6 12 19.8"/><path class="sqx-silk-stroke" stroke-width="1.6" d="M13.8 15.0 Q15.6 10.6 18.6 8.2"/><path class="sqx-silk-stroke" stroke-width="1.25" opacity="0.84" d="M14.2 17.0 Q16.4 14.0 18.6 12.2"/></svg>',
    sidebarToggle:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.8"/><line x1="9" y1="4" x2="9" y2="20"/><line x1="5.6" y1="9.2" x2="6.8" y2="9.2" stroke-width="1.35"/><line x1="5.6" y1="12.6" x2="6.8" y2="12.6" stroke-width="1.35"/></svg>',
    cloud:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 18h9.75a4.25 4.25 0 0 0 .6-8.46A5.5 5.5 0 0 0 7.2 8.2 3.75 3.75 0 0 0 7.5 18z"/></svg>',
    chevronDown:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    workbench:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect stroke-width="1.65" x="3.6" y="4.2" width="11.2" height="3.2" rx="1.4"/><rect stroke-width="1.65" x="3.6" y="10.4" width="11.2" height="3.2" rx="1.4"/><rect stroke-width="1.65" x="3.6" y="16.6" width="11.2" height="3.2" rx="1.4"/><path class="sqx-silk-stroke" stroke-width="1.7" d="M15.4 5.8 C21.0 7.4 21.0 16.6 15.4 18.2"/><path class="sqx-silk-stroke" stroke-width="1.15" opacity="0.78" d="M15.4 12.0 C18.2 13.0 18.2 16.6 15.4 18.2"/><circle class="sqx-silk-fill" cx="19.3" cy="12.0" r="1.55" stroke="none"/></svg>',
    vram:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line stroke-width="1.65" x1="3.6" y1="19.6" x2="20.4" y2="19.6"/><line stroke-width="1.85" x1="6.6" y1="19.6" x2="6.6" y2="13.4"/><line stroke-width="1.85" x1="12.0" y1="19.6" x2="12.0" y2="9.4"/><line stroke-width="1.85" x1="17.4" y1="19.6" x2="17.4" y2="12.0"/><path class="sqx-silk-stroke" stroke-width="1.55" d="M4.8 10.2 Q12.0 2.8 19.2 8.4"/><circle class="sqx-silk-fill" cx="12.0" cy="5.8" r="1.5" stroke="none"/></svg>',
    arena:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline stroke-width="1.75" points="7.4 7.0 2.8 12.0 7.4 17.0"/><polyline stroke-width="1.75" points="16.6 7.0 21.2 12.0 16.6 17.0"/><path class="sqx-silk-stroke" stroke-width="1.85" d="M14.4 4.2 Q11.4 11.8 9.2 19.8"/><path class="sqx-silk-stroke" stroke-width="1.15" opacity="0.80" d="M16.8 6.8 Q14.0 13.4 12.0 19.8"/></svg>',
    flashcards:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path stroke-width="1.45" opacity="0.58" d="M6.4 4.6 C6.8 3.7 7.5 3.4 8.5 3.4 H15.5 C16.5 3.4 17.2 3.7 17.6 4.6"/><rect stroke-width="1.7" x="3.4" y="6.2" width="17.2" height="13.2" rx="3.0"/><path class="sqx-silk-stroke" stroke-width="1.65" d="M6.8 15.0 Q11.4 10.6 17.0 9.6"/><path class="sqx-silk-stroke" stroke-width="1.15" opacity="0.78" d="M8.8 16.6 Q13.0 13.4 17.2 12.6"/></svg>',
    search:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.8" cy="10.8" r="6.8"/><path d="M8.4 8.5a3.4 3.4 0 0 1 4.1-.5" stroke-width="1.2" opacity="0.52"/><path d="M19.8 19.8l-3.8-3.8"/></svg>',
    soundOn:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="10.8 5.4 6.2 9.2 2.8 9.2 2.8 14.8 6.2 14.8 10.8 18.6 10.8 5.4"/><path d="M14.8 8.8a4.6 4.6 0 0 1 0 6.4"/><path d="M17.9 6.2a8.4 8.4 0 0 1 0 11.6"/></svg>',
    soundOff:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="10.8 5.4 6.2 9.2 2.8 9.2 2.8 14.8 6.2 14.8 10.8 18.6 10.8 5.4"/><line x1="20.6" y1="9.2" x2="15.4" y2="14.8"/><line x1="15.4" y1="9.2" x2="20.6" y2="14.8"/></svg>',
    sun:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
    moon:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13A8.6 8.6 0 1 1 11 3.4a6.8 6.8 0 0 0 9.6 9.6z"/></svg>',
    splitReset:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.6"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    panelRight:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.6"/><line x1="15" y1="4" x2="15" y2="20"/></svg>',
    update:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.8v10.6"/><polyline points="7.8 10.4 12 14.6 16.2 10.4"/><path d="M4.5 16.4v1.4a2.4 2.4 0 0 0 2.4 2.4h10.2a2.4 2.4 0 0 0 2.4-2.4v-1.4"/></svg>',
    phone:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.6" width="12" height="18.8" rx="2.6"/><line x1="10.8" y1="18" x2="13.2" y2="18"/></svg>',
    timer:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.2" r="7.6"/><path d="M12 9.4v3.8l2.4 1.5"/><path d="M9.2 2.6h5.6"/></svg>',
    compare:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.2" width="7.2" height="15.6" rx="2"/><rect x="13.8" y="4.2" width="7.2" height="15.6" rx="2"/></svg>',
    brandSvg:
      '<svg class="sqx-dt-brand-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true" style="border-radius:6px;overflow:hidden">' +
      '<rect width="32" height="32" fill="#292824"/>' +
      '<path d="M-0.5 6.5 Q5.6 16.5 10.2 32.5" stroke="#E8E0CE" stroke-width="1.35" stroke-linecap="round"/>' +
      '<path d="M0.2 -0.5 Q7.6 13.5 13.6 32.5" stroke="#E8E0CE" stroke-width="1.35" stroke-linecap="round"/>' +
      '<path d="M4.8 -0.5 Q12.2 13 17.5 32.5" stroke="#E8E0CE" stroke-width="1.35" stroke-linecap="round"/>' +
      '<path d="M27.5 -0.5 Q18.4 14 14.0 32.5" stroke="#B5A388" stroke-width="0.74" stroke-opacity="0.92"/>' +
      '<path d="M30.5 -0.5 Q21.1 14.5 16.3 32.5" stroke="#B5A388" stroke-width="0.72" stroke-opacity="0.90"/>' +
      '<path d="M32.5 1.8 Q23.2 15.5 18.5 32.5" stroke="#B5A388" stroke-width="0.70" stroke-opacity="0.88"/>' +
      '<path d="M32.5 5.2 Q25.0 17.0 20.6 32.5" stroke="#B5A388" stroke-width="0.70" stroke-opacity="0.86"/>' +
      '<path d="M32.5 8.8 Q26.8 18.8 22.8 32.5" stroke="#B5A388" stroke-width="0.68" stroke-opacity="0.84"/>' +
      '<path d="M32.5 12.6 Q28.4 21.0 24.9 32.5" stroke="#B5A388" stroke-width="0.68" stroke-opacity="0.82"/>' +
      '<path d="M32.5 16.6 Q29.9 23.2 27.0 32.5" stroke="#B5A388" stroke-width="0.66" stroke-opacity="0.78"/>' +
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

  /* 零裸 TeX 保护管线：LaTeX 宏展开 + 括号平衡上标归一 + 多字母下标恢复 + 残留花括号与根号不换行兜底 */
  const MATH_SUB_PREFIX_RE = /(^|[^A-Za-z0-9_])(KV|kv|AI|BW|TPOT|TTFT|FFN|Cost|Acc|Ctx|Bytes|FLOPs|Mem|VRAM|Params|Tokens|TFLOPS|WGMMA|IO|Comm|Bubble|Waste|Score|Ratio|Eff|SNR|TCO|Core|Call|Obs|MHA|GQA|MLA|MQA|MoE|RoPE|RMS|KL|CE|PPO|GRPO|DPO|SFT|RL|TP|PP|DP|EP|CP|SP|Act|Opt)_([A-Za-z0-9]+)(?![A-Za-z0-9_])/g;

  function normalizeMathInput(raw) {
    let s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s
      .replace(/c\u1d37V/g, 'c^{KV}')
      .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit)\{([^{}]+)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/√([A-Z]{2,4})\b/g, '√($1)')
      .replace(/([A-Za-z0-9)\]])\^([A-Z]{2,5}|nope|rope|pre|post|res|GSPO|MHA|GQA|MLA|KV)\b/g, '$1^{$2}')
      .replace(/([A-Za-z0-9)\]])\^([−\-][0-9]+)/g, '$1^{$2}')
      .replace(MATH_SUB_PREFIX_RE, (m, lead, prefix, sub) => {
        if ((prefix === 'KV' || prefix === 'kv') && /^(?:Cache|CACHE)$/.test(sub)) return m;
        return `${lead}${prefix}_{${sub}}`;
      })
      .replace(/(^|[^A-Za-z0-9_])(max|min|rank)_([a-z0-9]{1,2})(?![A-Za-z0-9_])/g, '$1$2_{$3}')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\le\b|\\leq\b/g, '≤')
      .replace(/\\ge\b|\\geq\b/g, '≥')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\top\b/g, 'T');

    if (s.indexOf('^(') !== -1) {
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
      s = out;
    }
    return s;
  }

  function stripStrayBraces(html) {
    let out = String(html || '');
    for (let pass = 0; pass < 3; pass++) {
      if (/[_^]\{|\\frac\{/.test(out)) {
        out = out
          .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
          .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
          .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
      }
    }
    if (out.indexOf('^') !== -1) {
      out = out.replace(/(<[^>]+>)|\^([A-Za-z0-9α-ωΑ-Ω⊤*]+)/g, (m, tag, sup) =>
        tag ? tag : `<sup class="sqx-msup">${sup}</sup>`
      );
    }
    out = out
      .replace(/c<sup[^>]*>K<\/sup>V/g, '<span class="sqx-math-inline">c<sup class="sqx-msup">KV</sup></span>')
      .replace(/c\u1d37V/g, '<span class="sqx-math-inline">c<sup class="sqx-msup">KV</sup></span>')
      .replace(/(<span class="sqx-math-inline">c<sup[^>]*>KV<\/sup><\/span>)|c<sup class="sqx-msup">KV<\/sup>/g, (m, wrapped) =>
        wrapped ? wrapped : '<span class="sqx-math-inline">c<sup class="sqx-msup">KV</sup></span>'
      );
    if (out.indexOf('√') !== -1) {
      out = out.replace(/(<span class="sqx-mrad">√<\/span>|<[^>]+>)|(√(?:\([^()<>\n]{1,40}\)|[A-Za-z0-9α-ωΑ-Ω̂̃]+(?:<(?:sub|sup)[^>]*>[^<]*<\/(?:sub|sup)>)?))/g, (m, keep, rad) =>
        keep ? keep : `<span class="sqx-math-inline">${rad}</span>`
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
    return stripStrayBraces(html).replace(/([0-9A-Za-z)]+\s*\/\s*)(<span class="sqx-msqrt">[\s\S]*?<\/span>)/g, '<span class="sqx-math-inline">$1$2</span>');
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
    return stripStrayBraces(html).replace(/([0-9A-Za-z)]+\s*\/\s*)(<span class="sqx-msqrt">[\s\S]*?<\/span>)/g, '<span class="sqx-math-inline">$1$2</span>');
  }

  function renderParagraphs(raw) {
    const text = String(raw || '').trim();
    if (!text) return '';
    return text
      .split(/\n{2,}|\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `<p>${renderMathInline(p)}</p>`)
      .join('');
  }

  function haptic(name) {
    try {
      const h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h.playStringPluck === 'function') {
        if (name === 'know' || name === 'commitOk') { h.playStringPluck('know'); return; }
        if (name === 'review' || name === 'commitReview') { h.playStringPluck('fuzzy'); return; }
        if (name === 'pluck' || name === 'flip') { h.playStringPluck('reveal'); return; }
        if (name === 'tick') { h.playStringPluck('tap'); return; }
      }
      if (typeof h[name] === 'function') {
        h[name]();
      }
    } catch (_err) {
      /* ignore */
    }
  }

  /* 单趟词法器：零标签破坏的实时 Python / PyTorch 语法高亮 */
  const PY_TOKEN_RE =
    /("""[\s\S]*?"""|'''[\s\S]*?''')|(#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(def|class)(\s+)([A-Za-z_]\w*)|\b((?:torch|F|nn|math|np|tl|triton)\.[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)|\b(import|from|as|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|raise|try|except|with|lambda|yield|pass|break|continue|assert|del|global|nonlocal|async|await)\b|\b(tuple|list|dict|set|int|float|bool|str|range|len|zip|enumerate|min|max|sum|abs|isinstance|super|NotImplementedError|ValueError|RuntimeError)\b|\b(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g;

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
        checks.push({
          ok: false,
          title: '函数签名契约',
          label: `缺少函数定义 def ${expectedFn}(...)`,
          reason: `未检测到入口函数 def ${expectedFn}(...)，请保留题目约定的函数名与参数表。`,
        });
      } else {
        const userParams = userSig[1]
          .split(',')
          .map((p) => p.split(':')[0].split('=')[0].replace(/^\*+/, '').trim())
          .filter(Boolean);
        const missingReq = expectedParams
          .filter((p) => p.required && userParams.indexOf(p.name) === -1)
          .map((p) => p.name);
        if (missingReq.length) {
          checks.push({
            ok: false,
            title: '函数签名契约',
            label: `签名缺少必选参数：${missingReq.join(', ')}`,
            reason: `入口参数缺失 ${missingReq.join(', ')}，单测按位置或关键字传参时将触发 TypeError。`,
          });
        } else {
          const sigText = `${expectedFn}(${expectedParams.map((p) => p.name).join(', ')})`;
          checks.push({
            ok: true,
            title: '函数签名契约',
            label: `函数签名 ${sigText}`,
            reason: `入口签名与全部必选参数匹配 ${sigText}。`,
          });
        }
      }
    } else {
      const hasDef = /\bdef\s+[A-Za-z_]\w*\s*\(/.test(stripped);
      checks.push({
        ok: hasDef,
        title: '函数签名契约',
        label: hasDef ? '函数定义完整' : '缺少 def 函数定义',
        reason: hasDef ? '已检测到有效的 Python def 函数入口定义。' : '草稿区尚未检测到 def 函数声明。',
      });
    }

    const hasNotImpl = /\braise\s+NotImplementedError\b/.test(stripped);
    const hasReturn = /\breturn\b/.test(stripped);
    const onlyPass = /^\s*pass\s*$/m.test(stripped) && !hasReturn;
    if (hasNotImpl) {
      checks.push({
        ok: false,
        title: '实现体与返回路径',
        label: '仍残留 raise NotImplementedError 占位',
        reason: '请移除模板中的 raise NotImplementedError 并补全张量前向计算逻辑。',
      });
    } else if (onlyPass || !hasReturn) {
      checks.push({
        ok: false,
        title: '实现体与返回路径',
        label: '函数体尚未编写 return 返回语句',
        reason: '未检测到有效 return 分支，函数执行后将隐式返回 None。',
      });
    } else {
      checks.push({
        ok: true,
        title: '实现体与返回路径',
        label: '已移除占位且具备有效 return',
        reason: '占位异常已清除，存在明确的输出返回路径。',
      });
    }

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
      checks.push({
        ok: false,
        title: '黑盒禁令校验',
        label: `违规调用黑盒算子：${violated.join(', ')}`,
        reason: `检测到被禁用的高阶封装调用 ${violated.join(', ')}，需以基础张量运算手写实现。`,
      });
    } else {
      checks.push({
        ok: true,
        title: '黑盒禁令校验',
        label: '无黑盒捷径违规调用',
        reason: '未发现越权调用禁止的高阶黑盒 API，符合闭卷手撕约束。',
      });
    }

    const contracts = Array.isArray(op && op.tensorContract) ? op.tensorContract : [];
    const retItem = contracts.find((c) => typeof c === 'object' && String(c.name || '').toLowerCase() === 'return');
    const expectsTuple = retItem && /^\s*\([^)]*,[^)]*\)/.test(String(retItem.shape || ''));
    const returnMatches = stripped.match(/\breturn\s+([^\n]+)/g) || [];
    const expectsTorch = /\btorch\b/.test(starter);
    const hasCoreOp = expectsTorch
      ? /\b(torch|math|np)\.|@|\.(shape|size|transpose|matmul|sum|mean|max|exp|softmax|view|reshape|masked_fill|clamp|topk|scatter|gather|einsum|rsqrt|silu|sigmoid)\b/.test(stripped)
      : /\b(for|while|len|max|min|dict|set|sorted|Counter)\b|\.(append|get|items|keys|values|pop)\b/.test(stripped);

    if (!hasCoreOp) {
      checks.push({
        ok: false,
        title: '张量与返回契约',
        label: expectsTorch ? '未检测到核心张量维度/数值算子调用' : '未检测到核心迭代/数据结构运算逻辑',
        reason: expectsTorch
          ? '尚未检测到矩阵乘、归约、归一化或掩码等核心张量数值运算。'
          : '尚未检测到循环遍历、哈希计数或数据结构归并逻辑。',
      });
    } else if (expectsTuple && returnMatches.length && !returnMatches.some((line) => line.indexOf(',') !== -1)) {
      checks.push({
        ok: false,
        title: '张量与返回契约',
        label: `返回契约要求多值元组 ${retItem.shape}`,
        reason: `契约要求返回元组 ${retItem.shape}，当前 return 仅返回单值。`,
      });
    } else {
      checks.push({
        ok: true,
        title: '张量与返回契约',
        label: retItem ? `张量与返回契约 (${retItem.shape})` : '核心运算与返回契约匹配',
        reason: retItem
          ? `检测到核心数值变换，返回结构符合 ${retItem.shape} 约定。`
          : '核心张量运算与返回语句结构完整，可导出真机跑全量单测。',
      });
    }

    const passed = checks.filter((c) => c.ok).length;
    return { passed, total: checks.length, allOk: passed === checks.length, checks };
  }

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

  function formatVersionTag(ver) {
    const raw = String(ver || '').trim();
    if (!raw) return `v${FALLBACK_APP_VERSION}`;
    return /^v/i.test(raw) ? raw : `v${raw}`;
  }

  function getUpdaterStateSafe() {
    try {
      if (root.SQX_UPDATER && typeof root.SQX_UPDATER.getState === 'function') {
        const u = root.SQX_UPDATER.getState();
        if (u && typeof u === 'object') return u;
      }
    } catch (_err) {
      /* ignore */
    }
    const ver = (root.SQX_UPDATER && root.SQX_UPDATER.currentVersion) || FALLBACK_APP_VERSION;
    return { status: 'idle', currentVersion: ver, latestVersion: '', availableVersion: '', progress: 0 };
  }

  function extractUpdaterPct(u) {
    if (!u || typeof u !== 'object') return null;
    const candidates = [u.progress, u.percent, u.progressPct, u.downloadProgress, u.downloadPercent];
    for (let i = 0; i < candidates.length; i++) {
      const v = candidates[i];
      if (v != null && v !== '' && Number.isFinite(Number(v))) {
        const n = Number(v);
        const pct = n > 0 && n < 1 ? Math.round(n * 100) : Math.round(n);
        return clamp(pct, 0, 100);
      }
    }
    if (Number(u.totalBytes) > 0 && Number.isFinite(Number(u.downloadedBytes))) {
      return clamp(Math.round((Number(u.downloadedBytes) / Number(u.totalBytes)) * 100), 0, 100);
    }
    if (Number(u.total) > 0 && Number.isFinite(Number(u.downloaded))) {
      return clamp(Math.round((Number(u.downloaded) / Number(u.total)) * 100), 0, 100);
    }
    return null;
  }

  function fmtNum(n, digits) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '—';
    return v.toFixed(digits == null ? 1 : digits);
  }

  function formatClock(totalSec) {
    const s = Math.max(0, Math.floor(Number(totalSec) || 0));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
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

  function copyToClipboard(text, onSuccess) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(() => {
        fallbackCopy(text);
        onSuccess();
      });
    } else {
      fallbackCopy(text);
      onSuccess();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (_err) {
      /* ignore */
    }
    document.body.removeChild(ta);
  }

  let activeUnmount = null;
  let activeController = null;

  function mount(containerEl) {
    if (!containerEl) return null;
    if (typeof activeUnmount === 'function') {
      activeUnmount();
      activeUnmount = null;
      activeController = null;
    }

    const api = root.SQX_NATIVE_DATA || {};

    /* ---------- 全量深度数据源归一化（优先 Squad C1 契约，兼容底层全局对象兜底） ---------- */
    const allModels = typeof api.getModels === 'function' ? api.getModels() || [] : [];
    const flagships =
      typeof api.getFlagshipModels === 'function' ? api.getFlagshipModels() || [] : allModels.slice(0, 6);

    const rawArenaBySlug = Object.create(null);
    if (root.SQX_ARENA_DATA && Array.isArray(root.SQX_ARENA_DATA.PROBLEMS)) {
      root.SQX_ARENA_DATA.PROBLEMS.forEach((p) => {
        if (p && p.slug) rawArenaBySlug[p.slug] = p;
      });
    }

    const operators = (typeof api.getOperators === 'function' ? api.getOperators() || [] : []).map((op) => {
      const raw = rawArenaBySlug[op.slug] || {};
      const kernelNotes =
        (Array.isArray(op.cudaTritonNotes) && op.cudaTritonNotes.length && op.cudaTritonNotes) ||
        (Array.isArray(op.kernelDiffs) && op.kernelDiffs.length && op.kernelDiffs) ||
        (Array.isArray(raw.kernelDiffs) ? raw.kernelDiffs : []);
      const followups =
        (Array.isArray(op.followups) && op.followups.length && op.followups) ||
        (Array.isArray(raw.followups) ? raw.followups : []);
      const tests =
        (Array.isArray(op.tests) && op.tests.length && op.tests) ||
        (Array.isArray(raw.tests) ? raw.tests : []);
      const constraints =
        (Array.isArray(op.constraints) && op.constraints.length && op.constraints) ||
        (Array.isArray(raw.constraints) ? raw.constraints : []);
      const complexity = op.complexity || op.complexityNote || raw.complexityNote || '';
      return Object.assign({}, op, {
        problemDesc: op.problemDesc || raw.problemDesc || '',
        formulas: (Array.isArray(op.formulas) && op.formulas.length ? op.formulas : raw.formulas) || [],
        hints: (Array.isArray(op.hints) && op.hints.length ? op.hints : raw.hints) || [],
        forbidCalls: op.forbidCalls || raw.forbidCalls || [],
        cudaTritonNotes: kernelNotes,
        kernelDiffs: kernelNotes,
        followups,
        tests,
        constraints,
        complexity,
      });
    });

    let deepModules = [];
    let caseSandboxes = [];
    let interviews = [];
    let workspaceLoadSeq = 0;

    function getTotalsSafe() {
      if (api && typeof api.getDatasetTotals === 'function') {
        try {
          const t = api.getDatasetTotals();
          if (t && typeof t === 'object') return t;
        } catch (_err) {
          /* ignore */
        }
      }
      return null;
    }

    function getPendingDatasets(keys) {
      if (!api || typeof api.ensureDataset !== 'function') return [];
      const arr = Array.isArray(keys) ? keys : [keys];
      const missing = [];
      for (let i = 0; i < arr.length; i++) {
        const k = arr[i];
        const loaded = typeof api.isDatasetLoaded === 'function' ? Boolean(api.isDatasetLoaded(k)) : true;
        if (!loaded) missing.push(k);
      }
      return missing;
    }

    function getDatasetsForMode(mode) {
      if (mode === 'flashcards' || mode === 'sandboxes' || mode === 'monographs') return ['deep'];
      if (mode === 'workbench') return ['inspector'];
      if (mode === 'library') {
        const hasFullLib = Boolean(root.SQX_DESKTOP_LIBRARY && typeof root.SQX_DESKTOP_LIBRARY.mount === 'function');
        return hasFullLib ? [] : ['stories', 'roadmap', 'blog'];
      }
      return [];
    }

    function loadDeepModulesSnapshot() {
      if (typeof api.getDeepModules === 'function') {
        try {
          const list = api.getDeepModules();
          if (Array.isArray(list) && list.length) return list;
        } catch (_err) {
          /* ignore */
        }
      }
      return (root.SQX_DEEP_DATA && Array.isArray(root.SQX_DEEP_DATA.DEEP_MODULES))
        ? root.SQX_DEEP_DATA.DEEP_MODULES
        : [];
    }

    function loadCaseSandboxesSnapshot() {
      if (typeof api.getCaseSandboxes === 'function') {
        try {
          const list = api.getCaseSandboxes();
          if (Array.isArray(list) && list.length) return list;
        } catch (_err) {
          /* ignore */
        }
      }
      return (root.SQX_DEEP_DATA && Array.isArray(root.SQX_DEEP_DATA.CASE_SANDBOXES))
        ? root.SQX_DEEP_DATA.CASE_SANDBOXES
        : [];
    }

    /* 59 题完整大厂面经库（44 题 SQX_INTERVIEWS_DATA + 15 题深潜追问） */
    function loadInterviewsSnapshot(modsList) {
      const domShortMap = {
        arch: '核心架构',
        train: '分布式训练',
        serving: '推理加速',
        posttrain: '后训练与对齐',
        app: 'RAG 与 Agent',
        product: '选型与 TCO',
        deep: '深潜追问',
      };
      const domAccentMap = {
        arch: '#0071e3',
        train: '#4f46e5',
        serving: '#0c6e54',
        posttrain: '#b45309',
        app: '#6d28d9',
        product: '#334155',
        deep: '#7048d6',
      };

      const rawIvById = Object.create(null);
      if (root.SQX_INTERVIEWS_DATA && Array.isArray(root.SQX_INTERVIEWS_DATA.QUESTIONS)) {
        root.SQX_INTERVIEWS_DATA.QUESTIONS.forEach((q) => {
          if (q && q.id) rawIvById[q.id] = q;
        });
      }

      let rawList = [];
      if (typeof api.getInterviews === 'function') {
        try {
          const res = api.getInterviews();
          if (Array.isArray(res) && res.length) rawList = res;
        } catch (_err) {
          /* ignore */
        }
      }

      if (!rawList.length) {
        if (root.SQX_INTERVIEWS_DATA && Array.isArray(root.SQX_INTERVIEWS_DATA.QUESTIONS)) {
          rawList = rawList.concat(root.SQX_INTERVIEWS_DATA.QUESTIONS);
        }
        (modsList || []).forEach((mod) => {
          const ivs = Array.isArray(mod.interviews) ? mod.interviews : [];
          ivs.forEach((item, idx) => {
            rawList.push({
              id: `deep-${mod.id}-${idx + 1}`,
              domain: 'deep',
              title: item.q || '',
              blindPrompt: item.q || '',
              coreAnswer: item.modelAnswer || '',
              rubricPoints: [
                item.trap ? `避坑核查：${item.trap}` : '准确指出底层数学或系统约束',
                '给出定量对比口径（显存 / 带宽 / 算力复杂度）',
                '说清训练态与推理态的工程权衡差异',
                item.followUpHint || '准备好面向面试官下一轮边界追问的延伸论据',
              ],
              pitfalls: item.trap ? [item.trap] : [],
              followUpHint: item.followUpHint || '',
              sourceLabel: `深潜专题 · ${mod.configModel || mod.id}`,
              companies: [mod.badge || '五层深潜'],
              difficulty: 'hard',
              companyHex: mod.accent || '#7048d6',
            });
          });
        });
      }

      return rawList.map((q, idx) => {
        const cleanId = String(q.id || `iv-${idx + 1}`).replace(/^interview:/, '');
        const raw = rawIvById[cleanId] || {};
        const isDeep = q.source === 'deep' || q.domain === 'deep' || /^deep[-:]/i.test(cleanId);
        const domKey = String(q.domain || raw.domain || (isDeep ? 'deep' : 'arch')).toLowerCase();
        const domain = domShortMap[domKey] ? domKey : (isDeep ? 'deep' : 'arch');
        const companies = Array.isArray(q.companies) ? q.companies : (Array.isArray(raw.companies) ? raw.companies : []);
        const rubrics =
          (Array.isArray(q.rubricPoints) && q.rubricPoints.length && q.rubricPoints) ||
          (Array.isArray(raw.rubricPoints) && raw.rubricPoints.length && raw.rubricPoints) ||
          (q.trap ? [`避坑关键：${q.trap}`] : []);
        const followups =
          (Array.isArray(q.followups) && q.followups.length && q.followups) ||
          (Array.isArray(raw.followups) ? raw.followups : []);
        const pitfalls =
          (Array.isArray(q.pitfalls) && q.pitfalls.length && q.pitfalls) ||
          (Array.isArray(raw.pitfalls) && raw.pitfalls.length && raw.pitfalls) ||
          (q.trap ? [q.trap] : []);
        return {
          id: `interview:${cleanId}`,
          rawId: cleanId,
          source: isDeep ? 'deep' : 'interviews',
          domain,
          domainLabel: isDeep ? `深潜追问 · ${domShortMap[domain] || '专题'}` : (domShortMap[domain] || q.domainLabel || '核心面试'),
          sourceLabel:
            q.sourceLabel ||
            (isDeep
              ? (companies[0] ? `深潜专题 · ${companies[0]}` : '五层深潜追问')
              : companies.length
                ? companies.slice(0, 2).join(' / ')
                : domShortMap[domain]),
          companyHex: q.companyHex || domAccentMap[domain] || '#0071e3',
          difficulty: q.difficulty || raw.difficulty || 'medium',
          title: q.title || raw.title || '',
          blindPrompt: q.blindPrompt || q.prompt || raw.blindPrompt || q.title || '',
          rubricPoints: rubrics,
          formula: q.formula || raw.formula || '',
          coreAnswer: q.coreAnswer || q.answerBody || q.modelAnswer || raw.coreAnswer || '',
          deepAnalysis: q.deepAnalysis || raw.deepAnalysis || '',
          followups,
          followUpHint: q.followUpHint || '',
          pitfalls,
          links: q.links || raw.links || [],
          linkedOperatorSlug: q.linkedOperatorSlug || '',
          linkedModelKey: q.linkedModelKey || '',
        };
      });
    }

    function refreshDeepData(reconcileState) {
      deepModules = loadDeepModulesSnapshot();
      caseSandboxes = loadCaseSandboxesSnapshot();
      interviews = loadInterviewsSnapshot(deepModules);
      if (reconcileState !== false) {
        if ((!st.deepModId || !deepModules.some((m) => m.id === st.deepModId)) && deepModules[0]) {
          st.deepModId = deepModules[0].id;
        }
        if ((!st.sandboxId || !caseSandboxes.some((c) => c.id === st.sandboxId)) && caseSandboxes[0]) {
          st.sandboxId = caseSandboxes[0].id;
        }
        if (interviews.length) {
          if (st.ivSelectedId) {
            const clean = String(st.ivSelectedId).replace(/^interview:/, '');
            const hit = interviews.find((iv) => iv.rawId === clean || iv.id === st.ivSelectedId || iv.id === `interview:${clean}`);
            st.ivSelectedId = hit ? hit.id : interviews[0].id;
          } else {
            st.ivSelectedId = interviews[0].id;
          }
        }
      }
    }

    refreshDeepData(false);

    /* 312 前沿榜单完整归一化 */
    const benchmarks = (() => {
      const bd = root.SQX_BENCHMARKS_DATA;
      const orgs = (bd && bd.orgs) || {};
      const rawMap = Object.create(null);
      if (bd && Array.isArray(bd.models)) {
        bd.models.forEach((m) => {
          rawMap[m.k] = m;
        });
      }

      let list = [];
      if (typeof api.getBenchmarks === 'function') {
        try {
          list = api.getBenchmarks(500) || [];
        } catch (_err) {
          list = [];
        }
      }

      if (!list.length && bd && Array.isArray(bd.models)) {
        list = bd.models.map((m) => {
          const s = m.s || {};
          const orgObj = orgs[m.o] || {};
          return {
            key: m.k,
            name: m.n || m.k,
            org: orgObj.zh || orgObj.name || m.o || '',
            orgHex: orgObj.hex || '#7048d6',
            date: m.dt || '',
            open: Boolean(m.ow),
            eci: s.eci && Number.isFinite(s.eci.v) ? s.eci.v : null,
            gpqa: s.gpqa_diamond && Number.isFinite(s.gpqa_diamond.v) ? s.gpqa_diamond.v : null,
            math: s.frontiermath && Number.isFinite(s.frontiermath.v) ? s.frontiermath.v : null,
            swe: s.swe_bench_verified && Number.isFinite(s.swe_bench_verified.v)
              ? s.swe_bench_verified.v
              : (s.deepswe && Number.isFinite(s.deepswe.v) ? s.deepswe.v : null),
            ctx: m.a && m.a.ctx ? m.a.ctx : null,
            zh: m.zh || '',
          };
        });
      } else {
        list = list.map((b) => {
          const raw = rawMap[b.key];
          const s = (raw && raw.s) || {};
          const orgObj = raw && raw.o ? orgs[raw.o] : null;
          const mathV = b.math != null ? b.math : (b.frontierMath != null ? b.frontierMath : (s.frontiermath ? s.frontiermath.v : null));
          const sweV = b.swe != null
            ? b.swe
            : (b.sweBench != null
              ? b.sweBench
              : (s.swe_bench_verified ? s.swe_bench_verified.v : (s.deepswe ? s.deepswe.v : null)));
          return {
            key: b.key,
            name: b.name || b.key,
            org: b.org || (orgObj && (orgObj.zh || orgObj.name)) || '',
            orgHex: b.orgHex || (orgObj && orgObj.hex) || '#7048d6',
            date: b.date || (raw && raw.dt) || '',
            open: b.open != null ? Boolean(b.open) : Boolean(b.openWeight),
            eci: b.eci != null ? b.eci : (s.eci ? s.eci.v : null),
            gpqa: b.gpqa != null ? b.gpqa : (s.gpqa_diamond ? s.gpqa_diamond.v : null),
            math: mathV,
            swe: sweV,
            ctx: b.ctx != null ? b.ctx : (raw && raw.a ? raw.a.ctx : null),
            zh: b.zh || (raw && raw.zh) || '',
          };
        });
      }
      return list;
    })();

    const benchmarkByKey = Object.create(null);
    benchmarks.forEach((b) => {
      if (b && b.key) benchmarkByKey[b.key] = b;
    });

    const defaultModel =
      (flagships[0] && flagships[0].key) ||
      (allModels[0] && allModels[0].key) ||
      'deepseek-v3';
    const defaultCompareModel =
      (flagships.find((m) => m.key !== defaultModel) || allModels.find((m) => m.key !== defaultModel) || {}).key ||
      defaultModel;

    const initialSidebarCollapsed = (() => {
      try {
        return Boolean(root.localStorage && root.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1');
      } catch (_err) {
        return false;
      }
    })();

    const initialMode = (() => {
      try {
        if (root.location && root.location.search) {
          const qm = new URLSearchParams(root.location.search).get('mode');
          if (qm && MODES.some((m) => m.id === qm)) return qm;
        }
      } catch (_err) {
        /* ignore */
      }
      return 'overview';
    })();

    const st = {
      domain: 'learning', /* 'learning' | 'gallery' */
      activeNavKey: initialMode,
      lastNavByDomain: { learning: 'overview', gallery: 'gallery' },
      mode: initialMode,
      sidebarCollapsed: initialSidebarCollapsed,
      splitPct: DEFAULT_SPLIT_PCT,
      rightCollapsed: false,
      splitSpring: null,
      vramSpring: null,
      checkingUpdate: false,
      deskQueueOpen: false,
      cloudModalOpen: false,

      /* Modular Full-Canvas Sub-Views (overview | community | labs | timeline | library) */
      customViewMode: '',
      customViewController: null,
      customViewCleanup: null,
      labsInitialTab: '',
      librarySection: 'roadmap', /* 'roadmap' | 'journey' | 'stories' | 'blog' | 'papers' | 'editorial' | 'planner' | 'hall' */
      librarySectionExtra: null,
      libraryStoryId: '',

      /* Mode 1: Arena IDE */
      opSlug: (operators[0] && operators[0].slug) || '',
      opDetailOpen: false,
      opSearch: '',
      opDiffFilter: 'all',
      opSpecTab: 'contract', /* 'contract' | 'hints' | 'kernel' | 'followups' */
      opVizCollapsed: false,
      opDiagTrayCollapsed: false,
      opLiveFlowCtrl: null,
      opBridgeObserver: null,
      opHintsRevealed: {},
      opFollowupsOpen: {}, /* `${slug}:${idx}` -> bool */
      opCodeDrafts: {},
      opCheckResults: {},
      opCopiedAt: 0,

      /* Mode 2: Deep Study Workbench (models | modules | sandboxes) */
      deepSubTab: 'models',
      modelKey: defaultModel,
      compareModelKey: defaultCompareModel,
      compareMode: false,
      modelSearchText: '',
      modelCompanyFilter: 'all',
      selectedCompId: '',
      noteSaveTimer: null,
      noteSavedLabel: '',

      /* Mode 2B: Five-Layer Deep Modules */
      deepModId: (deepModules[0] && deepModules[0].id) || 'mla',
      deepModTab: 'theory', /* 'theory' | 'compare' | 'code' | 'exam' */
      modExamAnswers: {}, /* qId -> { val, ok, submitted } */
      modExamHints: {}, /* qId -> bool */

      /* Mode 2C: Troubleshooting Sandboxes */
      sandboxId: (caseSandboxes[0] && caseSandboxes[0].id) || 'case-oom-70b',
      sandboxLogs: {}, /* caseId -> string[] of cmd ids executed */
      sandboxCalc: {}, /* caseId -> { val, ok, submitted, showHint } */
      sandboxSteps: {}, /* `${caseId}:${stepIdx}` -> { firstOptKey, viewOptKey } */
      sandboxChecklist: {}, /* `${caseId}:${idx}` -> bool */

      /* Mode 3: Interviews (59 Questions + 15m Mock Exam) */
      ivDomain: 'all',
      ivSearch: '',
      ivReviewOnly: false,
      ivSelectedId: (interviews[0] && interviews[0].id) || '',
      ivRevealed: {}, /* id -> bool */
      ivRubricChecked: {}, /* `${id}:${idx}` -> bool */
      ivFollowupOpen: {}, /* `${id}:${idx}` -> bool */
      ivHistory: [],
      timerRunning: false,
      timerRemaining: MOCK_EXAM_SECONDS,
      timerInterval: null,

      /* Mode 4: VRAM + 312 Benchmarks */
      vramSubTab: 'calc', /* 'calc' | 'bench' */
      vramCtxIdx: 2, /* 32K */
      vramBatch: 4,
      vramWeightBits: 8,
      vramKvBits: 8,
      vramDisplayedGiB: null,
      benchSearch: '',
      benchOpenOnly: false,
      benchSortCol: 'eci',
      benchSortDir: 'desc',
      benchSelectedKey: (benchmarks[0] && benchmarks[0].key) || '',

      /* Sonner Toast, View Transitions & Sliding Segs */
      toastTimer: null,
      toastUndoFn: null,
      segPrevGeom: Object.create(null),
      segControllers: Object.create(null),
      animateViewEnter: false,
    };

    /* ---------- Safe Data Helpers ---------- */
    function getProgressSafe() {
      if (typeof api.getProgress === 'function') {
        try {
          return api.getProgress() || { masteredIds: [], reviewIds: [], streakDays: 0, todayDone: 0, notes: {} };
        } catch (_err) {
          /* ignore */
        }
      }
      return { masteredIds: [], reviewIds: [], streakDays: 0, todayDone: 0, notes: {} };
    }

    function getModelSafe(key) {
      if (typeof api.getModelByKey === 'function') {
        try {
          const m = api.getModelByKey(key);
          if (m) return m;
        } catch (_err) {
          /* ignore */
        }
      }
      return (
        allModels.find((m) => m.key === key) ||
        allModels[0] || {
          key: 'deepseek-v3',
          name: 'DeepSeek-V3',
          company: 'DeepSeek',
          companyHex: '#3961df',
          blocks: [],
        }
      );
    }

    function getExactModel(key) {
      return allModels.find((m) => m.key === key) || null;
    }

    function normalizeSpecsList(rawSpecs, ioSummary) {
      const list = [];
      if (Array.isArray(rawSpecs)) {
        rawSpecs.forEach((item) => {
          if (!item) return;
          if (typeof item === 'string') {
            const parts = item.split(/[：:]/);
            list.push({ k: parts[0] || '规格', v: parts.slice(1).join(':') || item });
          } else {
            list.push({ k: item.k || item.label || item.name || '规格', v: item.v || item.value || item.desc || '' });
          }
        });
      } else if (rawSpecs && typeof rawSpecs === 'object') {
        Object.keys(rawSpecs).forEach((k) => {
          if (rawSpecs[k]) list.push({ k, v: String(rawSpecs[k]) });
        });
      }
      if (!list.length && ioSummary && typeof ioSummary === 'object') {
        const map = [
          ['input', '输入张量'],
          ['output', '输出张量'],
          ['params', '单层参数'],
          ['kvOrState', 'KV / 状态开销'],
          ['flops', '计算开销'],
        ];
        map.forEach(([k, lbl]) => {
          if (ioSummary[k]) list.push({ k: lbl, v: String(ioSummary[k]) });
        });
      }
      return list;
    }

    function getModelComponentsSafe(model) {
      if (!model) return [];
      const key = model.key;
      let rawComps = null;

      if (typeof api.getModelComponents === 'function') {
        try {
          const res = api.getModelComponents(key);
          if (Array.isArray(res) && res.length) rawComps = res;
        } catch (_err) {
          /* ignore */
        }
      }

      if (!rawComps && root.SQX_KB_COMPONENTS && typeof root.SQX_KB_COMPONENTS.listComponentsForModel === 'function') {
        try {
          const archProfiles = root.SQX_KB_ARCH_MODELS || root.SQX_ARCH_MODELS || {};
          const rawP = archProfiles[key] || null;
          const items = root.SQX_KB_COMPONENTS.listComponentsForModel(model, rawP) || [];
          const ctx = root.SQX_KB_COMPONENTS.buildModelContext(model, rawP, { B: 1, T: 4096, mode: 'prefill', dtype: 'BF16' });
          rawComps = items.map((it) => {
            const spec = root.SQX_KB_COMPONENTS.getSpec(it.id, ctx) || {};
            const insights = Array.isArray(spec.insights) ? spec.insights : [];
            const bottle = insights.map((ins) => `${ins.label ? ins.label + '：' : ''}${ins.text || ''}`).join(' ');
            return {
              id: it.id,
              label: it.label || spec.name || it.id,
              category: it.category || spec.category || 'core',
              categoryLabel: spec.categoryLabel || it.category || '架构组件',
              summary: spec.summary || spec.tagline || '',
              formula: spec.formula || '',
              specs: normalizeSpecsList(null, spec.ioSummary),
              bottleneck: bottle,
            };
          });
        } catch (_err) {
          /* ignore */
        }
      }

      if (!rawComps || !rawComps.length) {
        const blocks = Array.isArray(model.blocks) ? model.blocks : [];
        rawComps = blocks.map((b) => ({
          id: b.id,
          label: b.name || b.tag || b.id,
          category: b.id,
          categoryLabel: b.tag || b.id,
          summary: `${b.mechanism ? b.mechanism + '。' : ''}${b.note || ''}`,
          formula: b.formula || '',
          specs: [
            { k: '核心机制', v: b.mechanism || '—' },
            { k: '张量流', v: b.tensorHint || '—' },
            { k: '显存占比', v: b.vramSharePct != null ? `${b.vramSharePct}%` : '—' },
          ],
          bottleneck: b.note || '',
          vramSharePct: b.vramSharePct,
        }));
      }

      return rawComps.map((c) => {
        const id = String(c.id || '');
        const mapped = COMP_TO_ARENA[id] || null;
        let arenaSlug = c.arenaSlug || (mapped ? mapped.slug : '');
        let arenaTitle = c.arenaTitle || (mapped ? mapped.title : '');
        if (!arenaSlug) {
          const sig = `${id} ${c.label || ''} ${c.summary || ''}`.toLowerCase();
          if (/mla/.test(sig)) arenaSlug = 'mla-absorb';
          else if (/moe|expert|router|专家/.test(sig)) arenaSlug = 'moe-topk-router';
          else if (/rope|位置/.test(sig)) arenaSlug = 'rope-1d';
          else if (/gqa|mqa/.test(sig)) arenaSlug = 'gqa-kv-cache';
          else if (/rms|swiglu|ffn|norm/.test(sig)) arenaSlug = 'rmsnorm-swiglu';
          else if (/attn|attention|注意/.test(sig)) arenaSlug = 'sdpa-causal';
        }
        if (arenaSlug && !arenaTitle) {
          const foundOp = operators.find((o) => o.slug === arenaSlug);
          arenaTitle = foundOp ? foundOp.title : arenaSlug;
        }
        return {
          id,
          label: c.label || c.name || id,
          category: c.category || 'core',
          categoryLabel: c.categoryLabel || c.tag || c.category || '组件',
          summary: c.summary || '',
          formula: c.formula || '',
          specs: normalizeSpecsList(c.specs, c.ioSummary),
          bottleneck: Array.isArray(c.bottleneck) ? c.bottleneck.join('；') : (c.bottleneck || ''),
          arenaSlug,
          arenaTitle,
          vramSharePct: c.vramSharePct,
        };
      });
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
      if (typeof api.estimateVram === 'function') {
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

    const DESK_QUEUE_STORAGE_KEY = 'sqx_native_desk_queue_v1';

    function getDeskQueueItems() {
      const dq = root.SQX_DESK_QUEUE;
      if (dq) {
        try {
          if (typeof dq.list === 'function') {
            const list = dq.list();
            if (Array.isArray(list)) return list;
          }
          if (typeof dq.getAll === 'function') {
            const list = dq.getAll();
            if (Array.isArray(list)) return list;
          }
          if (Array.isArray(dq.items)) return dq.items;
        } catch (_err) {
          /* ignore */
        }
      }
      try {
        if (root.localStorage) {
          const raw = root.localStorage.getItem(DESK_QUEUE_STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
          }
        }
      } catch (_err) {
        /* ignore */
      }
      return [];
    }

    function removeDeskQueueItem(id) {
      if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.remove === 'function') {
        try { root.SQX_DESK_QUEUE.remove(id); return; } catch (_err) { /* ignore */ }
      }
      try {
        if (root.localStorage) {
          const next = getDeskQueueItems().filter((it) => it && String(it.id) !== String(id));
          root.localStorage.setItem(DESK_QUEUE_STORAGE_KEY, JSON.stringify(next));
        }
      } catch (_err) {
        /* ignore */
      }
    }

    function clearDeskQueueAll() {
      if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.clear === 'function') {
        try { root.SQX_DESK_QUEUE.clear(); return; } catch (_err) { /* ignore */ }
      }
      try {
        if (root.localStorage) root.localStorage.setItem(DESK_QUEUE_STORAGE_KEY, '[]');
      } catch (_err) {
        /* ignore */
      }
    }

    /* ---------- SQX_CLOUD 云端账号状态与 7 阶勋章读取 ---------- */
    function computeDesktopStats() {
      const prog = getProgressSafe();
      const totals = getTotalsSafe();
      const masteredIds = Array.isArray(prog.masteredIds) ? prog.masteredIds : [];
      const reviewIds = Array.isArray(prog.reviewIds) ? prog.reviewIds : [];
      const masteredSet = new Set(masteredIds);
      const opsMastered = operators.filter((o) => masteredSet.has(`op-${o.slug}`)).length;
      const ivMastered = interviews.length
        ? interviews.filter((iv) => masteredSet.has(iv.id)).length
        : masteredIds.filter((id) => String(id).startsWith('interview:')).length;
      const examPassed = Object.keys(st.modExamAnswers).filter((k) => st.modExamAnswers[k] && st.modExamAnswers[k].ok).length;
      const streakDays = Number(prog.streakDays) || 0;
      const todayDone = Number(prog.todayDone) || 0;
      const score = masteredIds.length * 40 + reviewIds.length * 10 + examPassed * 55 + streakDays * 25;
      const tier =
        root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.levelFromScore === 'function'
          ? root.SQX_AVATAR_RING.levelFromScore(score)
          : clamp(Math.floor(score / 320) + 1, 1, 7);
      const tierInfo =
        root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.getTier === 'function'
          ? root.SQX_AVATAR_RING.getTier(tier)
          : { level: tier, short: `${['一', '二', '三', '四', '五', '六', '七'][tier - 1] || '一'}弦`, title: 'LLM 研习者', name: '一弦 · 启蒙学徒' };
      return {
        masteredCount: masteredIds.length,
        reviewCount: reviewIds.length,
        opsMastered,
        opsTotal: operators.length || (totals && totals.operators) || 18,
        ivMastered,
        ivTotal: interviews.length || (totals && totals.interviews) || 59,
        modelsTotal: allModels.length || (totals && totals.models) || 154,
        modulesTotal: deepModules.length || (totals && (totals.deepModules || totals.modules || totals.deep)) || 5,
        sandboxesTotal: caseSandboxes.length || (totals && (totals.sandboxes || totals.caseSandboxes)) || 6,
        benchmarksTotal: benchmarks.length || (totals && totals.benchmarks) || 312,
        examPassed,
        streakDays,
        todayDone,
        score,
        tier,
        tierInfo,
      };
    }

    function getCloudStateSafe() {
      const stats = computeDesktopStats();
      const cloud = root.SQX_CLOUD;
      let raw = null;
      if (cloud) {
        try {
          if (typeof cloud.getState === 'function') raw = cloud.getState();
          else if (typeof cloud.getUser === 'function') raw = { user: cloud.getUser() };
          else if (cloud.state && typeof cloud.state === 'object') raw = cloud.state;
          else if (cloud.user) raw = { user: cloud.user };
        } catch (_err) {
          raw = null;
        }
      }
      const user = (raw && (raw.user || raw.profile || raw.account)) || (raw && (raw.email || raw.nickname || raw.username) ? raw : null);
      const loggedIn = Boolean(
        (raw && (raw.loggedIn || raw.isAuthenticated || raw.authenticated || raw.signedIn)) ||
        (user && (user.id || user.email || user.nickname || user.username || user.name))
      );
      const displayName = loggedIn
        ? String((user && (user.nickname || user.name || user.username || (user.email ? user.email.split('@')[0] : ''))) || '三七弦研习者').trim()
        : '登录云同步';
      const userScore = user && Number.isFinite(Number(user.score || user.points || user.xp))
        ? Number(user.score || user.points || user.xp)
        : stats.score;
      const userTier =
        user && Number.isFinite(Number(user.tier || user.rankTier || user.level))
          ? clamp(Math.round(Number(user.tier || user.rankTier || user.level)), 1, 7)
          : (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.levelFromScore === 'function'
            ? root.SQX_AVATAR_RING.levelFromScore(userScore)
            : stats.tier);
      const tierInfo =
        root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.getTier === 'function'
          ? root.SQX_AVATAR_RING.getTier(userTier)
          : stats.tierInfo;
      const syncStatus = String((raw && (raw.syncStatus || raw.status)) || (loggedIn ? 'synced' : 'local')).toLowerCase();
      return {
        available: Boolean(cloud),
        loggedIn,
        user,
        displayName,
        email: (user && user.email) || '',
        score: userScore,
        tier: userTier,
        tierInfo,
        syncStatus,
      };
    }

    function renderMiniRankAvatarHtml(cs, sizeKey) {
      const isDark = getThemeSafe() === 'dark';
      const nameForInit = cs.loggedIn ? cs.displayName : '弦';
      if (root.SQX_AVATAR_RING && typeof root.SQX_AVATAR_RING.renderAvatar === 'function') {
        try {
          return root.SQX_AVATAR_RING.renderAvatar({
            size: sizeKey || 'nav',
            tier: cs.tier,
            score: cs.score,
            name: nameForInit,
            photoUrl: (cs.user && (cs.user.avatarUrl || cs.user.avatar)) || '',
            surface: isDark ? 'dark' : 'light',
          });
        } catch (_err) {
          /* fall through */
        }
      }
      const ch = esc((nameForInit || '弦').slice(0, 1).toUpperCase());
      return `<span class="sqx-dt-mini-crest" aria-hidden="true">${ch}</span>`;
    }

    /* ---------- SQX_VIZ 交互 SVG 引擎安全桥接（含完整独立降级渲染） ---------- */
    function resolveComponentForVizBlock(blockId, comps) {
      if (!blockId || !Array.isArray(comps) || !comps.length) return null;
      const raw = String(blockId).trim();
      const low = raw.toLowerCase();

      const exact = comps.find((c) => String(c.id || '').toLowerCase() === low);
      if (exact) return exact;

      const byCat = comps.find((c) => String(c.category || '').toLowerCase() === low);
      if (byCat) return byCat;

      const partial = comps.find((c) => {
        const cid = String(c.id || '').toLowerCase();
        return cid.includes(low) || low.includes(cid);
      });
      if (partial) return partial;

      const semanticPatterns = [
        { key: /embed|token|input/, re: /token_embed|token_input|embed|token/i },
        { key: /rope|pos/, re: /pos_rope|rope|pos/i },
        { key: /norm|rms/, re: /norm_rms|final_norm|norm/i },
        { key: /mla/, re: /attn_mla|mla/i },
        { key: /gqa|mqa/, re: /attn_gqa|attn_mqa|gqa|mqa/i },
        { key: /attn|attention|swa|linear|sparse/, re: /attn_|attn|attention|mla|gqa|mqa|mha|swa/i },
        { key: /moe|router|expert/, re: /moe_|moe|router|expert/i },
        { key: /ffn|mlp|swiglu/, re: /ffn_|swiglu|mlp|moe/i },
        { key: /mtp|head|output|lm_head/, re: /lm_head|mtp_head|head/i },
      ];
      for (let i = 0; i < semanticPatterns.length; i++) {
        if (semanticPatterns[i].key.test(low)) {
          const hit = comps.find((c) => semanticPatterns[i].re.test(`${c.id} ${c.category} ${c.label}`));
          if (hit) return hit;
        }
      }
      return comps[0];
    }

    function renderArchTopologySafe(model, activeBlockId, comps) {
      const viz = root.SQX_VIZ;
      if (viz && typeof viz.renderArchTopology === 'function') {
        try {
          const svg = viz.renderArchTopology(model, activeBlockId, comps);
          if (svg && typeof svg === 'string') return svg;
        } catch (_err) {
          /* fall through to crisp built-in interactive topology */
        }
      }
      const hex = esc((model && model.companyHex) || '#0071e3');
      const attnLabel = formatArchNodeSub((model && model.attention) || 'Attention', 'Attention');
      const ffnLabel = formatArchNodeSub((model && (model.isMoE ? 'Sparse MoE FFN' : model.decoderZh || 'SwiGLU FFN')) || 'SwiGLU FFN', 'SwiGLU FFN');
      const nodes = [
        { id: 'embed', title: 'Token Embed', sub: '词表嵌入 + RoPE', x: 18, w: 108 },
        { id: 'norm', title: 'Pre-RMSNorm', sub: '均方根归一化', x: 146, w: 104 },
        { id: 'attn', title: 'Attention', sub: esc(attnLabel), x: 270, w: 124 },
        { id: 'ffn', title: 'FFN / MoE', sub: esc(ffnLabel), x: 414, w: 122 },
        { id: 'head', title: 'LM Head', sub: 'Logits & Sampling', x: 556, w: 106 },
      ];
      const activeLow = String(activeBlockId || '').toLowerCase();
      function isNodeActive(nid) {
        if (!activeLow) return nid === 'attn';
        if (activeLow.includes(nid)) return true;
        if (nid === 'embed' && /token|rope|pos/.test(activeLow)) return true;
        if (nid === 'attn' && /mla|gqa|mqa|mha|swa|linear|sparse/.test(activeLow)) return true;
        if (nid === 'ffn' && /moe|swiglu|mlp|router|expert/.test(activeLow)) return true;
        if (nid === 'head' && /lm_head|mtp/.test(activeLow)) return true;
        return false;
      }
      return `
        <svg class="sqx-viz-svg sqx-viz-svg--fluid" viewBox="0 0 680 124" role="img" aria-label="${esc(model ? model.name : 'LLM')} 前向微架构拓扑">
          <path class="sqx-viz-wire--residual" d="M 198 30 C 198 10, 475 10, 475 30" />
          <text x="336" y="13" text-anchor="middle" font-size="9.5" fill="var(--n-ink-4)">Residual Skip Stream (+)</text>
          ${nodes.slice(0, -1).map((n, i) => {
            const x1 = n.x + n.w;
            const x2 = nodes[i + 1].x;
            return `<line class="sqx-viz-wire${isNodeActive(n.id) || isNodeActive(nodes[i + 1].id) ? ' sqx-viz-wire--accent' : ''}" x1="${x1}" y1="68" x2="${x2 - 4}" y2="68" stroke-width="1.6"/><polygon points="${x2 - 5},64.5 ${x2},68 ${x2 - 5},71.5" fill="var(--n-viz-wire, rgba(29,29,31,0.32))"/>`;
          }).join('')}
          ${nodes.map((n) => {
            const act = isNodeActive(n.id);
            const matched = resolveComponentForVizBlock(n.id, comps);
            const targetId = matched ? matched.id : n.id;
            return `
              <g class="sqx-viz-node${act ? ' is-active' : ''}" data-viz-block="${esc(targetId)}" tabindex="0" role="button" aria-label="查看 ${n.title} 组件规格">
                <rect class="sqx-viz-node-halo" x="${n.x - 3}" y="31" width="${n.w + 6}" height="74" rx="13" fill="none" stroke="${hex}" stroke-width="1.5" opacity="${act ? '0.65' : '0'}"/>
                <rect class="sqx-viz-node-box" x="${n.x}" y="34" width="${n.w}" height="68" rx="10" fill="var(--n-viz-node-bg, var(--n-elevated))" stroke="${act ? hex : 'var(--n-viz-node-stroke, var(--n-hairline-strong))'}" stroke-width="${act ? '1.75' : '1'}"/>
                <rect x="${n.x + 10}" y="44" width="22" height="3" rx="1.5" fill="${act ? hex : 'var(--n-hairline-strong)'}"/>
                <text x="${n.x + 10}" y="66" font-size="12" font-weight="650" fill="var(--n-ink-1)">${n.title}</text>
                <text x="${n.x + 10}" y="84" font-size="10" fill="var(--n-ink-3)">${n.sub}</text>
              </g>`;
          }).join('')}
        </svg>`;
    }

    function pickPrimaryGpu(est) {
      const gpus = Array.isArray(est && est.gpus) ? est.gpus : [];
      const g = gpus.find((x) => /H100/i.test(x.name || '')) || gpus[0] || {
        name: 'H100 80GB',
        vramGB: 80,
        minCards: 1,
        tokPerSec: 72,
        headroomGiB: Math.max(0, 80 - (Number(est && est.totalGiB) || 0)),
      };
      const nm = String(g.name || 'H100');
      const bwGBs = /B200/i.test(nm) ? 8000 : /H200/i.test(nm) ? 4800 : /H100/i.test(nm) ? 3350 : /A100/i.test(nm) ? 2039 : /4090/i.test(nm) ? 1008 : 2039;
      const peakTflops = /B200/i.test(nm) ? 2250 : /H200|H100/i.test(nm) ? 989 : /A100/i.test(nm) ? 312 : /4090/i.test(nm) ? 330 : 312;
      return Object.assign({ bw: bwGBs, bandwidthGBs: bwGBs, bandwidthTBps: bwGBs / 1000, peakTflops, tflops: peakTflops, tflopsFp8: peakTflops * 2 }, g);
    }

    function renderRooflineSafe(model, est) {
      const primaryGpu = pickPrimaryGpu(est);
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;
      const vramPayload = Object.assign({}, est, {
        contextTokens: ctxTokens,
        batchSize: st.vramBatch,
        weightBits: st.vramWeightBits,
        kvBits: st.vramKvBits,
        modelName: model ? model.name : '',
        activeB: model ? model.activeB : 0,
        totalB: model ? model.totalB : 0,
      });
      const viz = root.SQX_VIZ;
      if (viz && typeof viz.renderRooflineSvg === 'function') {
        try {
          const svg = viz.renderRooflineSvg(vramPayload, primaryGpu);
          if (svg && typeof svg === 'string') return svg;
        } catch (_err) {
          /* fall through to crisp built-in Roofline SVG */
        }
      }
      const ridgeAi = Math.round((primaryGpu.tflopsFp8 || 1979) / Math.max(0.5, primaryGpu.bandwidthTBps || 3.35));
      const decodeAi = clamp(Math.round(st.vramBatch * (16 / Math.max(4, st.vramWeightBits)) * 1.15), 2, Math.max(ridgeAi * 1.4, 240));
      const ratio = clamp(decodeAi / Math.max(1, ridgeAi), 0.04, 1.35);
      const px = Math.round(58 + clamp(Math.log2(decodeAi + 1) / 10, 0.04, 0.96) * 410);
      const py = Math.round(138 - clamp(ratio, 0.06, 1) * 98);
      const ridgeX = Math.round(58 + clamp(Math.log2(ridgeAi + 1) / 10, 0.25, 0.85) * 410);
      const isMemBound = decodeAi < ridgeAi;
      const wPct = clamp(est.weightPct || 60, 2, 96);
      const kvPct = clamp(est.kvPct || 25, 2, 96 - wPct);
      const actPct = clamp(100 - wPct - kvPct, 2, 96);
      const wW = Math.round((wPct / 100) * 432);
      const kvW = Math.round((kvPct / 100) * 432);
      const actW = Math.max(6, 432 - wW - kvW);
      return `
        <svg class="sqx-viz-svg sqx-viz-svg--fluid" viewBox="0 0 520 198" role="img" aria-label="Roofline 算存比与显存构成图">
          <line x1="56" y1="24" x2="56" y2="144" stroke="var(--n-viz-axis, var(--n-hairline-strong))" stroke-width="1"/>
          <line x1="56" y1="144" x2="488" y2="144" stroke="var(--n-viz-axis, var(--n-hairline-strong))" stroke-width="1"/>
          <line x1="56" y1="40" x2="488" y2="40" stroke="var(--n-viz-grid, var(--n-hairline))" stroke-dasharray="3 3"/>
          <line x1="${ridgeX}" y1="40" x2="${ridgeX}" y2="144" stroke="var(--n-viz-grid, var(--n-hairline))" stroke-dasharray="3 3"/>
          <polyline points="56,142 ${ridgeX},40 486,40" fill="none" stroke="var(--n-accent)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle class="sqx-viz-point" cx="${px}" cy="${py}" r="11" fill="var(--n-accent-soft)"/>
          <circle class="sqx-viz-point" cx="${px}" cy="${py}" r="5" fill="var(--n-accent)" stroke="var(--n-bg)" stroke-width="1.8"/>
          <text x="64" y="34" font-size="10" fill="var(--n-ink-3)">Peak ${esc(primaryGpu.tflopsFp8)} TFLOPS · ${esc(primaryGpu.name)}</text>
          <text x="${ridgeX + 5}" y="54" font-size="9.5" fill="var(--n-ink-3)" class="sqx-viz-mono">Ridge ${ridgeAi} FLOP/B</text>
          <text x="${clamp(px + 12, 72, 340)}" y="${Math.max(58, py - 6)}" font-size="10.5" font-weight="650" fill="var(--n-ink-1)" class="sqx-viz-mono">AI≈${decodeAi} · ${isMemBound ? '带宽受限 (Decode)' : '算力受限 (Compute)'}</text>
          <text x="56" y="164" font-size="9.5" fill="var(--n-ink-4)">显存堆叠：权重 ${fmtNum(est.weightGiB, 1)}G · KV ${fmtNum(est.kvGiB, 1)}G · 激活 ${fmtNum(est.actGiB, 1)}G</text>
          <rect x="56" y="172" width="432" height="10" rx="5" fill="var(--n-surface-2)"/>
          <rect class="sqx-viz-bar-seg" x="56" y="172" width="${wW}" height="10" rx="4" fill="var(--n-ink-2)"/>
          <rect class="sqx-viz-bar-seg" x="${56 + wW}" y="172" width="${kvW}" height="10" fill="var(--n-accent)"/>
          <rect class="sqx-viz-bar-seg" x="${56 + wW + kvW}" y="172" width="${actW}" height="10" rx="4" fill="var(--co-anthropic)"/>
        </svg>`;
    }

    function getOperatorMaskVizMeta(op) {
      if (!op) return null;
      if (OP_MASK_VIZ_MAP[op.slug]) return OP_MASK_VIZ_MAP[op.slug];
      const sig = `${op.slug || ''} ${op.title || ''} ${op.subtitle || ''}`.toLowerCase();
      if (/\bmla\b|latent/.test(sig)) return OP_MASK_VIZ_MAP['mla-absorb'];
      if (/\bgqa\b|grouped/.test(sig)) return OP_MASK_VIZ_MAP['gqa-kv-cache'];
      if (/\bmoe\b|router|expert/.test(sig)) return OP_MASK_VIZ_MAP['moe-topk-router'];
      if (/sliding|flash|paged|window/.test(sig)) return OP_MASK_VIZ_MAP['flash-online-softmax'];
      if (/causal|mask|sdpa|attention|radix/.test(sig)) return OP_MASK_VIZ_MAP['sdpa-causal'];
      return null;
    }

    function renderMaskHeatmapSafe(type, size) {
      const n = Number(size) || 8;
      const viz = root.SQX_VIZ;
      if (viz && typeof viz.renderMaskHeatmap === 'function') {
        try {
          const svg = viz.renderMaskHeatmap(type, n);
          if (svg && typeof svg === 'string') return svg;
        } catch (_err) {
          /* fall through to crisp 8x8 SVG matrix */
        }
      }
      const cell = 16;
      const gap = 3;
      const pad = 18;
      const dim = pad + n * (cell + gap) + 8;
      let rects = '';
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          let level = 0;
          if (type === 'causal') {
            level = c <= r ? (c === r ? 3 : 2) : 0;
          } else if (type === 'sliding') {
            level = c <= r && r - c <= 2 ? (c === r ? 3 : 2) : (c <= r && c === 0 ? 1 : 0);
          } else if (type === 'gqa') {
            const grp = Math.floor(c / 2);
            level = c <= r ? (grp % 2 === 0 ? 3 : 2) : 0;
          } else if (type === 'mla') {
            level = c <= r ? (c < 2 ? 3 : 1) : 0;
          } else if (type === 'moe') {
            const e1 = (r * 3 + 1) % n;
            const e2 = (r * 5 + 2) % n;
            level = c === e1 ? 3 : c === e2 ? 2 : 0;
          } else {
            level = c <= r ? 2 : 0;
          }
          const fill =
            level === 3 ? 'var(--n-viz-heat-3, #0071e3)' :
            level === 2 ? 'var(--n-viz-heat-2, rgba(0,113,227,0.52))' :
            level === 1 ? 'var(--n-viz-heat-1, rgba(0,113,227,0.24))' :
            'var(--n-viz-heat-0, rgba(29,29,31,0.06))';
          const x = pad + c * (cell + gap);
          const y = pad + r * (cell + gap);
          rects += `<rect class="sqx-viz-cell" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${fill}"><title>R${r} → C${c}</title></rect>`;
        }
      }
      const colLabel = type === 'moe' ? 'Experts (E0–E7)' : 'Key / Cache (K0–K7)';
      const rowLabel = type === 'moe' ? 'Tokens' : 'Query';
      return `
        <svg class="sqx-viz-svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}" role="img" aria-label="${esc(type)} 8×8 几何矩阵">
          <text x="${pad}" y="11" font-size="9" font-weight="600" fill="var(--n-ink-3)">${colLabel}</text>
          <text x="9" y="${dim / 2 + 12}" font-size="9" font-weight="600" fill="var(--n-ink-3)" transform="rotate(-90 9 ${dim / 2 + 12})">${rowLabel}</text>
          ${rects}
        </svg>`;
    }

    /* ---------- 挂载静态骨架 (macOS Sequoia 旗舰壳) ---------- */
    containerEl.innerHTML = `
      <div class="sqx-dt-root${st.sidebarCollapsed ? ' is-sidebar-collapsed' : ''}" style="--split-left: ${st.splitPct}%;">
        <aside class="sqx-dt-rail sqx-dt-sidebar" aria-label="三七弦主工作台导航">
          <div class="sqx-dt-rail-top">
            <div class="sqx-dt-sidebar-head">
              <button type="button" class="sqx-dt-brand" data-action="brand-home" title="三七弦 · LLM Studio 四路径学习总览">
                <span class="sqx-dt-brand-mark">
                  <img src="../icons/128x128.png" alt="三七弦" />
                  ${ICONS.brandSvg}
                </span>
                <span class="sqx-dt-brand-text">
                  <span class="sqx-dt-brand-name">三七弦</span>
                  <span class="sqx-dt-brand-sub">LLM Studio</span>
                </span>
              </button>
              <button type="button" class="sqx-dt-collapse-btn" data-action="toggle-sidebar" title="${st.sidebarCollapsed ? '展开侧边栏 (⌘\\)' : '折叠侧边栏 (⌘\\)'}" aria-label="${st.sidebarCollapsed ? '展开侧边栏' : '折叠侧边栏'}">
                ${ICONS.sidebarToggle}
              </button>
            </div>
            <div class="sqx-dt-domain-wrap" data-slot="domain-switch"></div>
            <nav class="sqx-dt-nav sqx-dt-scroll" aria-label="核心工作区分组"></nav>
          </div>
          <div class="sqx-dt-rail-bottom sqx-dt-sidebar-foot">
            <button type="button" class="sqx-dt-cloud-pill" data-action="open-cloud" data-slot="cloud-pill" data-tooltip="云端同步与七阶勋章" aria-label="云端账号与同步"></button>
            <div class="sqx-dt-util-row">
              <button type="button" class="sqx-dt-rail-btn sqx-dt-util-btn" data-action="open-palette" data-tooltip="全局命令面板 (⌘K)" aria-label="全局命令面板">
                ${ICONS.search}
              </button>
              <button type="button" class="sqx-dt-rail-btn sqx-dt-util-btn" data-action="toggle-theme" data-tooltip="切换黑曜石暗场外观" aria-label="切换浅色或暗场外观">
                ${ICONS.moon}
              </button>
              <button type="button" class="sqx-dt-rail-btn sqx-dt-util-btn" data-action="toggle-sound" data-tooltip="丝弦微音效：关" aria-label="切换丝弦微音效">
                ${ICONS.soundOff}
              </button>
              <button type="button" class="sqx-dt-rail-btn sqx-dt-util-btn sqx-dt-update-rail-btn" data-action="check-update" title="检查更新 (${formatVersionTag(FALLBACK_APP_VERSION)})" data-tooltip="检查更新 (${formatVersionTag(FALLBACK_APP_VERSION)})" aria-label="检查更新">
                ${ICONS.update}
                <span class="sqx-dt-update-dot" aria-hidden="true" hidden></span>
              </button>
            </div>
          </div>
        </aside>

        <div class="sqx-dt-frame">
          <header class="sqx-dt-titlebar">
            <div class="sqx-dt-crumb">
              <button type="button" class="sqx-dt-crumb-domain" data-slot="domain-name" data-action="domain-home">学习</button>
              <span class="sqx-dt-crumb-sep">/</span>
              <span class="sqx-dt-crumb-mode" data-slot="mode-name">四路径总览</span>
              <span class="sqx-dt-crumb-ctx" data-slot="mode-ctx"></span>
            </div>

            <button type="button" class="sqx-dt-cmd-trigger" data-action="open-palette" aria-label="全局搜索 (⌘K)">
              <span class="sqx-dt-cmd-trigger-l">
                ${ICONS.search}
                <span>搜索</span>
              </span>
              <kbd class="sqx-dt-kbd">⌘K</kbd>
            </button>

            <div class="sqx-dt-title-right">
              <div class="sqx-dt-desk-wrap">
                <button type="button" class="sqx-dt-desk-pill" data-action="toggle-desk-queue" data-slot="desk-queue-pill" hidden title="来自手机 App 的待深挖收藏队列">
                  ${ICONS.phone}
                  <span data-slot="desk-queue-label">手机待深挖 (0)</span>
                </button>
                <div class="sqx-dt-desk-popover" data-slot="desk-queue-popover" hidden></div>
              </div>
              <button type="button" class="sqx-dt-update-pill" data-action="apply-update" data-slot="apply-update" hidden aria-live="polite"></button>
              <button type="button" class="sqx-dt-tool-btn sqx-dt-icon-tool" data-action="reset-split" aria-label="分屏重置" title="分屏重置 (52% / 48%)">
                ${ICONS.splitReset}
              </button>
              <button type="button" class="sqx-dt-tool-btn sqx-dt-icon-tool" data-action="toggle-right" aria-label="切换右栏" title="展开或折叠右侧面板">
                ${ICONS.panelRight}
              </button>
              <button type="button" class="sqx-dt-mastery-pill is-zero" data-action="goto-flashcards" data-slot="mastery-pill" title="查看今日精研掌握进度">
                <span>今日 0</span>
              </button>
            </div>
          </header>

          <main class="sqx-dt-workspace">
            <section class="sqx-dt-custom-host" data-slot="custom-host" hidden></section>
            <section class="sqx-dt-pane-left" data-slot="pane-left"></section>
            <div class="sqx-dt-divider" role="separator" aria-orientation="vertical" aria-valuemin="${MIN_SPLIT_PCT}" aria-valuemax="${MAX_SPLIT_PCT}" aria-valuenow="${st.splitPct}" tabindex="0" title="拖拽调节左右分屏比例，双击重置"></div>
            <aside class="sqx-dt-pane-right" data-slot="pane-right"></aside>
          </main>
        </div>
        <div class="sqx-dt-modal-host" data-slot="modal-host" hidden></div>
        <div class="sqx-dt-toast" role="status" aria-live="polite" data-slot="toast"></div>
      </div>
    `;

    const rootEl = containerEl.querySelector('.sqx-dt-root');
    const domainSwitchEl = rootEl.querySelector('[data-slot="domain-switch"]');
    const navEl = rootEl.querySelector('.sqx-dt-nav');
    const brandImg = rootEl.querySelector('.sqx-dt-brand img');
    const brandSvg = rootEl.querySelector('.sqx-dt-brand .sqx-dt-brand-svg');
    const collapseBtn = rootEl.querySelector('[data-action="toggle-sidebar"]');
    const cloudPillEl = rootEl.querySelector('[data-slot="cloud-pill"]');
    const themeBtn = rootEl.querySelector('[data-action="toggle-theme"]');
    const soundBtn = rootEl.querySelector('[data-action="toggle-sound"]');
    const checkUpdateBtn = rootEl.querySelector('[data-action="check-update"]');
    const applyUpdateBtn = rootEl.querySelector('[data-action="apply-update"]');
    const deskPillBtn = rootEl.querySelector('[data-slot="desk-queue-pill"]');
    const deskLabelEl = rootEl.querySelector('[data-slot="desk-queue-label"]');
    const deskPopoverEl = rootEl.querySelector('[data-slot="desk-queue-popover"]');
    const domainNameEl = rootEl.querySelector('[data-slot="domain-name"]');
    const modeNameEl = rootEl.querySelector('[data-slot="mode-name"]');
    const modeCtxEl = rootEl.querySelector('[data-slot="mode-ctx"]');
    const masteryPillEl = rootEl.querySelector('[data-slot="mastery-pill"]');
    const resetSplitBtn = rootEl.querySelector('[data-action="reset-split"]');
    const toggleRightBtn = rootEl.querySelector('[data-action="toggle-right"]');
    const workspaceEl = rootEl.querySelector('.sqx-dt-workspace');
    const customHost = rootEl.querySelector('[data-slot="custom-host"]');
    const leftPane = rootEl.querySelector('[data-slot="pane-left"]');
    const rightPane = rootEl.querySelector('[data-slot="pane-right"]');
    const dividerEl = rootEl.querySelector('.sqx-dt-divider');
    const modalHost = rootEl.querySelector('[data-slot="modal-host"]');
    const toastEl = rootEl.querySelector('[data-slot="toast"]');

    /* ---------- Sonner Toast ---------- */
    function hideToast() {
      clearTimeout(st.toastTimer);
      st.toastTimer = null;
      st.toastUndoFn = null;
      if (toastEl) toastEl.classList.remove('is-visible');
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
      st.toastTimer = setTimeout(() => hideToast(), cfg.duration || 3600);
    }

    /* ---------- 分段切换器 GPU 弹簧滑块 (优先 Squad E1 SQX_SPRING.attachGlidingPill) ---------- */
    function hydrateSlidingSegs(scopeEl) {
      if (!scopeEl) return;
      const segs = scopeEl.querySelectorAll('.sqx-dt-seg[data-seg-id]');
      const sp = root.SQX_SPRING;
      const hasGlidingApi = Boolean(sp && typeof sp.attachGlidingPill === 'function');

      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        const segId = seg.getAttribute('data-seg-id');
        const activeBtn = seg.querySelector('.sqx-dt-seg-btn.is-active');
        if (!activeBtn) continue;

        if (hasGlidingApi) {
          const prevCtrl = st.segControllers[segId];
          if (prevCtrl && prevCtrl.el === seg) {
            try {
              if (prevCtrl.api) {
                if (typeof prevCtrl.api.sync === 'function') prevCtrl.api.sync();
                else if (typeof prevCtrl.api.update === 'function') prevCtrl.api.update();
              }
              continue;
            } catch (_err) {
              /* re-attach cleanly below */
            }
          }
          if (prevCtrl && prevCtrl.api && typeof prevCtrl.api.destroy === 'function') {
            try { prevCtrl.api.destroy(); } catch (_err) { /* ignore */ }
          }
          try {
            seg.classList.add('has-slider');
            const ctrl = sp.attachGlidingPill(seg, '.sqx-dt-seg-btn', 'is-active');
            const targetLeft = activeBtn.offsetLeft;
            const targetTop = activeBtn.offsetTop || 0;
            const targetWidth = activeBtn.offsetWidth;
            const prevG = st.segPrevGeom[segId];
            const pillNode = seg.querySelector('.sqx-gliding-indicator');
            if (targetWidth > 0) {
              if (pillNode && prevG && (Math.abs(prevG.left - targetLeft) > 0.5 || Math.abs(prevG.width - targetWidth) > 0.5)) {
                pillNode.style.transition = 'none';
                pillNode.style.width = `${prevG.width}px`;
                pillNode.style.transform = `translate3d(${prevG.left}px, ${targetTop}px, 0)`;
                void pillNode.offsetWidth;
                requestAnimationFrame(() => {
                  pillNode.style.transition = '';
                  if (ctrl && typeof ctrl.sync === 'function') ctrl.sync(false);
                });
              } else if (ctrl && typeof ctrl.sync === 'function') {
                ctrl.sync(true);
              }
              st.segPrevGeom[segId] = { left: targetLeft, width: targetWidth };
            }
            st.segControllers[segId] = { el: seg, api: ctrl };
            continue;
          } catch (_err) {
            /* fall through to GPU sliding indicator */
          }
        }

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

    /* 官方 Logo 回退 */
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

    /* ---------- 分屏控制 ---------- */
    // Keep the user's divider position per task, without persisting preview state.
    const taskWidths = new Map();
    const initialWidth = { flashcards: 37, arena: 38, benchmarks: 62 };
    let splitTask = '';
    function applyTaskWidth(key) {
      if (splitTask === key) return;
      if (st.splitSpring) st.splitSpring.stop();
      if (splitTask) taskWidths.set(splitTask, st.splitPct);
      splitTask = key;
      workspaceEl.dataset.task = key;
      applySplitPct(taskWidths.get(key) || initialWidth[key] || DEFAULT_SPLIT_PCT);
    }

    function applySplitPct(pct) {
      st.splitPct = clamp(pct, MIN_SPLIT_PCT, MAX_SPLIT_PCT);
      workspaceEl.style.setProperty('--split-left', `${st.splitPct.toFixed(2)}%`);
      dividerEl.setAttribute('aria-valuenow', String(Math.round(st.splitPct)));
      hydrateSlidingSegs(rootEl);
    }

    function resetSplitSmooth() {
      if (st.rightCollapsed) {
        st.rightCollapsed = false;
        workspaceEl.classList.remove('is-right-collapsed');
        toggleRightBtn.classList.remove('is-active');
      }
      if (st.splitSpring && typeof st.splitSpring.stop === 'function') st.splitSpring.stop();
      haptic('tick');
      if (root.SQX_SPRING && typeof root.SQX_SPRING.createSpring === 'function') {
        st.splitSpring = root.SQX_SPRING.createSpring({
          value: st.splitPct,
          stiffness: 300,
          damping: 28,
          mass: 1,
          onUpdate: (v) => applySplitPct(v),
          onRest: () => applySplitPct(initialWidth[splitTask] || DEFAULT_SPLIT_PCT),
        });
        st.splitSpring.setTarget(initialWidth[splitTask] || DEFAULT_SPLIT_PCT);
      } else {
        applySplitPct(initialWidth[splitTask] || DEFAULT_SPLIT_PCT);
      }
    }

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
      applySplitPct(((e.clientX - rect.left) / rect.width) * 100);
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
      if (e.key === 'ArrowLeft') { e.preventDefault(); applySplitPct(st.splitPct - 2); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); applySplitPct(st.splitPct + 2); }
      else if (e.key === 'Home') { e.preventDefault(); applySplitPct(MIN_SPLIT_PCT); }
      else if (e.key === 'End') { e.preventDefault(); applySplitPct(MAX_SPLIT_PCT); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); resetSplitSmooth(); }
    });

    /* ---------- 跨端「手机待深挖」队列 UI ---------- */
    function syncDeskQueueUI() {
      const items = getDeskQueueItems();
      if (!deskPillBtn || !deskPopoverEl) return;

      if (!items.length) {
        deskPillBtn.hidden = true;
        st.deskQueueOpen = false;
        deskPopoverEl.hidden = true;
        return;
      }

      deskPillBtn.hidden = false;
      deskPillBtn.classList.toggle('is-open', st.deskQueueOpen);
      if (deskLabelEl) deskLabelEl.textContent = `手机待深挖 (${items.length})`;

      if (!st.deskQueueOpen) {
        deskPopoverEl.hidden = true;
        return;
      }

      const typeLabelMap = {
        operator: '算子',
        model: '模型',
        interview: '面经',
        card: '面经',
        quiz: '题卡',
        deep: '深潜',
        sandbox: '沙盘',
        benchmark: '榜单',
      };

      deskPopoverEl.hidden = false;
      deskPopoverEl.innerHTML = `
        <div class="sqx-dt-desk-head">
          <span>来自手机 App · 待深挖 (${items.length})</span>
          <button type="button" class="sqx-dt-desk-clear" data-desk-clear>清空</button>
        </div>
        <div class="sqx-dt-desk-list sqx-dt-scroll">
          ${items
            .map((it, idx) => {
              const id = esc(it.id || it.slug || it.modelKey || it.key || String(idx));
              const kind = String(it.type || it.kind || 'model').toLowerCase();
              const badge = typeLabelMap[kind] || '待深挖';
              const sub = it.subtitle || it.meta || it.note || '';
              return `
                <div class="sqx-dt-desk-row">
                  <button type="button" class="sqx-dt-desk-jump" data-desk-jump="${idx}">
                    <span class="sqx-dt-pill" style="font-size:10px;height:19px;padding:0 6px;">${esc(badge)}</span>
                    <div style="min-width:0;">
                      <div class="sqx-dt-desk-title">${esc(it.title || it.name || id)}</div>
                      ${sub ? `<div class="sqx-dt-desk-sub">${esc(sub)}</div>` : ''}
                    </div>
                  </button>
                  <button type="button" class="sqx-dt-desk-rm" data-desk-rm="${id}" title="移除此条">×</button>
                </div>`;
            })
            .join('')}
        </div>
      `;
    }

    function openDeskQueueItem(item) {
      if (!item) return;
      st.deskQueueOpen = false;
      syncDeskQueueUI();

      const rawId = String(item.id || '');
      const t = String(item.type || item.kind || '').toLowerCase();
      const targetId =
        item.slug ||
        item.modelKey ||
        item.key ||
        item.refId ||
        item.qid ||
        item.cardId ||
        rawId.replace(/^(model|operator|interview|deep|sandbox|benchmark|card|quiz):/i, '');

      if (t === 'operator' || t === 'arena' || /^operator:/i.test(rawId)) {
        const found = operators.find((o) => o.slug === targetId || o.id === targetId || o.title === item.title);
        selectOperator(found ? found.slug : (operators[0] && operators[0].slug));
      } else if (t === 'interview' || t === 'flashcard' || t === 'card' || t === 'quiz' || /^interview:/i.test(rawId)) {
        const clean = String(targetId).replace(/^interview:/i, '');
        const found = interviews.find((iv) => iv.rawId === clean || iv.id === targetId || iv.title === item.title);
        selectInterview(found ? found.id : targetId);
      } else if (t === 'deep' || t === 'module' || t === 'monograph' || /^deep:/i.test(rawId)) {
        selectDeepModule(targetId);
      } else if (t === 'sandbox' || t === 'case' || /^sandbox:/i.test(rawId)) {
        selectSandbox(targetId);
      } else if (t === 'story' || /^story:/i.test(rawId)) {
        openStory(targetId);
      } else if (t === 'benchmark' || /^benchmark:/i.test(rawId)) {
        st.benchSelectedKey = targetId;
        st.mode = 'vram';
        st.vramSubTab = 'bench';
        renderAll();
      } else {
        selectModel(targetId || defaultModel);
      }
      haptic('pluck');
    }

    /* ---------- macOS Sequoia 侧边栏、云同步胶囊、顶栏与静默更新 ---------- */
    function getNavCountBadge(item) {
      if (item.countText) return item.countText;
      if (!item.countKey) return '';
      if (item.countKey === 'community') {
        try {
          const sources = [root.SQX_COMMUNITY, root.SQX_COMMUNITY_FEED];
          for (let i = 0; i < sources.length; i++) {
            const src = sources[i];
            if (!src) continue;
            if (typeof src.getPostCount === 'function') {
              const cnt = Number(src.getPostCount());
              if (Number.isFinite(cnt) && cnt > 0) return String(cnt);
            }
            if (typeof src.getPosts === 'function') {
              const list = src.getPosts({ category: 'all' });
              if (Array.isArray(list) && list.length) return String(list.length);
            }
            if (typeof src.listPosts === 'function') {
              const list = src.listPosts();
              if (Array.isArray(list) && list.length) return String(list.length);
            }
            if (Array.isArray(src.POSTS) && src.POSTS.length) return String(src.POSTS.length);
          }
        } catch (_err) {
          /* ignore */
        }
        return '24';
      }
      const totals = getTotalsSafe();
      if (item.countKey === 'operators') return String(operators.length || (totals && totals.operators) || 18);
      if (item.countKey === 'interviews') return String(Math.max(interviews.length, (totals && totals.interviews) || 59));
      if (item.countKey === 'sandboxes') return String(caseSandboxes.length || (totals && (totals.sandboxes || totals.caseSandboxes)) || 6);
      if (item.countKey === 'models') return String(allModels.length || (totals && totals.models) || 154);
      if (item.countKey === 'modules') return String(deepModules.length || (totals && (totals.deepModules || totals.modules || totals.deep)) || 5);
      if (item.countKey === 'benchmarks') return String(benchmarks.length || (totals && totals.benchmarks) || 312);
      return '';
    }

    function syncCommunityBadge() {
      if (!navEl) return;
      const badgeEl = navEl.querySelector('[data-mode="community"] .sqx-dt-rail-count');
      const commItem = MODES.find((m) => m.id === 'community');
      if (badgeEl && commItem) {
        badgeEl.textContent = getNavCountBadge(commItem);
      }
    }

    function syncSidebarState() {
      rootEl.classList.toggle('is-sidebar-collapsed', st.sidebarCollapsed);
      if (collapseBtn) {
        const tip = st.sidebarCollapsed ? '展开侧边栏 (⌘\\)' : '折叠侧边栏 (⌘\\)';
        collapseBtn.title = tip;
        collapseBtn.setAttribute('aria-label', tip);
        collapseBtn.setAttribute('aria-expanded', String(!st.sidebarCollapsed));
      }
    }

    function toggleSidebarCollapsed() {
      st.sidebarCollapsed = !st.sidebarCollapsed;
      try {
        if (root.localStorage) {
          root.localStorage.setItem(SIDEBAR_STORAGE_KEY, st.sidebarCollapsed ? '1' : '0');
        }
      } catch (_err) {
        /* ignore */
      }
      haptic('tick');
      syncSidebarState();
      setTimeout(() => hydrateSlidingSegs(rootEl), 220);
    }

    function syncCloudPill() {
      if (!cloudPillEl) return;
      const cs = getCloudStateSafe();
      const avatarHtml = renderMiniRankAvatarHtml(cs, 'nav');
      const subText = cs.loggedIn
        ? `${cs.tierInfo.short} · ${cs.syncStatus === 'syncing' ? '同步中…' : '已云同步'}`
        : `${cs.tierInfo.short} · 点击登录同步`;
      const tooltipText = cs.loggedIn
        ? `${cs.displayName} (${cs.tierInfo.name})`
        : `登录云同步 · 当前本地 ${cs.tierInfo.name}`;
      cloudPillEl.classList.toggle('is-signed-in', cs.loggedIn);
      cloudPillEl.setAttribute('data-tooltip', tooltipText);
      cloudPillEl.title = tooltipText;
      cloudPillEl.innerHTML = `
        <span class="sqx-dt-cloud-avatar">${avatarHtml}</span>
        <span class="sqx-dt-cloud-meta">
          <span class="sqx-dt-cloud-name">${esc(cs.displayName)}</span>
          <span class="sqx-dt-cloud-sub">${esc(subText)}</span>
        </span>
        <span class="sqx-dt-cloud-dot${cs.loggedIn ? ' is-online' : ''}" aria-hidden="true"></span>
      `;
    }

    function closeCloudModal() {
      st.cloudModalOpen = false;
      st.cloudReqGen = (st.cloudReqGen || 0) + 1;
      if (st.cloudCodeTimer) {
        clearInterval(st.cloudCodeTimer);
        st.cloudCodeTimer = null;
      }
      if (modalHost) {
        modalHost.hidden = true;
        modalHost.innerHTML = '';
      }
    }

    function renderCloudModal(errorMsg, okMsg, modeOverride) {
      if (!modalHost) return;
      const cs = getCloudStateSafe();
      const stats = computeDesktopStats();
      const hasCloudEngine = Boolean(root.SQX_CLOUD && typeof root.SQX_CLOUD.login === 'function');
      const rawCloud = root.SQX_CLOUD && typeof root.SQX_CLOUD.getState === 'function' ? root.SQX_CLOUD.getState() : null;
      const errText = errorMsg || (rawCloud && rawCloud.error) || '';
      const infoText = okMsg || '';
      const isSyncing = Boolean(rawCloud && rawCloud.syncing);
      const lastSyncAt = rawCloud && rawCloud.lastSyncAt ? new Date(rawCloud.lastSyncAt) : null;
      const lastSyncStr = lastSyncAt && !isNaN(lastSyncAt.getTime())
        ? `${String(lastSyncAt.getHours()).padStart(2, '0')}:${String(lastSyncAt.getMinutes()).padStart(2, '0')}`
        : '';
      if (modeOverride === 'login' || modeOverride === 'register' || modeOverride === 'reset') {
        st.cloudAuthMode = modeOverride;
      }
      const authMode = st.cloudAuthMode || 'login';
      const modalTitle = cs.loggedIn
        ? cs.displayName
        : (authMode === 'register' ? '注册三七弦云端账号' : (authMode === 'reset' ? '重置账号密码' : '登录三七弦云端账号'));

      st.cloudModalOpen = true;
      modalHost.hidden = false;
      modalHost.innerHTML = `
        <div class="sqx-dt-modal-backdrop" data-cloud-modal-close>
          <div class="sqx-dt-modal-card" role="dialog" aria-modal="true" aria-label="三七弦云端同步与七阶勋章">
            <div class="sqx-dt-modal-head">
              <div style="display:flex;align-items:center;gap:11px;min-width:0;">
                ${renderMiniRankAvatarHtml(cs, 'md')}
                <div style="min-width:0;">
                  <div style="font-size:14.5px;font-weight:700;color:var(--n-ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(modalTitle)}</div>
                  <div style="font-size:11.5px;color:var(--n-ink-3);">${esc(cs.tierInfo.name)} · 研习分 ${cs.score}${lastSyncStr ? ' · 上次同步 ' + lastSyncStr : ''}</div>
                </div>
              </div>
              <button type="button" class="sqx-dt-tool-btn" data-cloud-modal-close aria-label="关闭弹窗">✕</button>
            </div>
            <div class="sqx-dt-modal-body">
              <div class="sqx-dt-kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-bottom:14px;">
                <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">算子掌握</div><div class="sqx-dt-kpi-val">${stats.opsMastered}/${stats.opsTotal}</div></div>
                <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">面经掌握</div><div class="sqx-dt-kpi-val">${stats.ivMastered}/${stats.ivTotal}</div></div>
                <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">连续打卡</div><div class="sqx-dt-kpi-val">${stats.streakDays} 天</div></div>
              </div>
              ${infoText ? `<div class="sqx-dt-cloud-ok">${esc(infoText)}</div>` : ''}
              ${errText ? `<div class="sqx-dt-cloud-err">${esc(errText)}</div>` : ''}
              ${cs.loggedIn ? `
                <div class="sqx-dt-cloud-account-box">
                  <div>
                    <div style="font-size:12.5px;font-weight:650;color:var(--n-ink-1);">${esc(cs.email || cs.displayName)}</div>
                    <div style="font-size:11px;color:var(--n-ink-3);margin-top:2px;">与 sanqixian.com Web 端及手机 App 双向增量合并</div>
                  </div>
                  <span class="sqx-dt-status-chip is-ok">${isSyncing ? '同步中…' : '已连接'}</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;">
                  <button type="button" class="sqx-dt-btn" data-cloud-logout style="color:var(--n-red);">退出登录</button>
                  <div style="display:flex;gap:8px;">
                    <button type="button" class="sqx-dt-btn" data-cloud-modal-close>关闭</button>
                    <button type="button" class="sqx-dt-btn sqx-dt-btn-accent" data-cloud-sync-now ${isSyncing ? 'disabled' : ''}>${isSyncing ? '同步中…' : '立即同步云端'}</button>
                  </div>
                </div>
              ` : hasCloudEngine ? `
                ${authMode !== 'reset' ? `
                  <div class="sqx-dt-auth-tabs" role="tablist" aria-label="账号模式">
                    <button type="button" class="sqx-dt-auth-tab${authMode === 'login' ? ' is-active' : ''}" role="tab" aria-selected="${authMode === 'login'}" data-auth-mode="login">登录</button>
                    <button type="button" class="sqx-dt-auth-tab${authMode === 'register' ? ' is-active' : ''}" role="tab" aria-selected="${authMode === 'register'}" data-auth-mode="register">注册新账号</button>
                  </div>
                ` : ''}
                <form class="sqx-dt-cloud-form" data-cloud-login-form novalidate>
                  <label class="sqx-dt-cloud-field">
                    <span>注册邮箱（与 sanqixian.com 通用）</span>
                    <input type="email" class="sqx-dt-input" style="padding-left:10px;" name="email" value="${esc(st.cloudDraftEmail || '')}" placeholder="you@example.com" required autocomplete="email" />
                  </label>
                  ${authMode === 'register' ? `
                    <label class="sqx-dt-cloud-field">
                      <span>昵称（选填）</span>
                      <input type="text" class="sqx-dt-input" style="padding-left:10px;" name="nickname" maxlength="24" placeholder="如：算法深研学员" autocomplete="nickname" />
                    </label>
                  ` : ''}
                  ${authMode !== 'login' ? `
                    <label class="sqx-dt-cloud-field">
                      <span>${authMode === 'reset' ? '6 位邮箱验证码' : '邮箱验证码（服务端启用校验时填写）'}</span>
                      <div class="sqx-dt-code-row">
                        <input type="text" class="sqx-dt-input" style="padding-left:10px;" name="code" inputmode="numeric" maxlength="6" placeholder="6 位数字验证码" autocomplete="one-time-code" />
                        <button type="button" class="sqx-dt-btn" data-auth-send-code>发送验证码</button>
                      </div>
                    </label>
                  ` : ''}
                  <label class="sqx-dt-cloud-field">
                    <span style="display:flex;justify-content:space-between;align-items:center;">
                      <span>${authMode === 'reset' ? '新密码（至少 8 位）' : (authMode === 'register' ? '设置密码（至少 8 位）' : '账号密码')}</span>
                      ${authMode === 'login' ? '<button type="button" class="sqx-dt-link-btn" data-auth-mode="reset">忘记密码？</button>' : ''}
                    </span>
                    <input type="password" class="sqx-dt-input" style="padding-left:10px;" name="password" placeholder="${authMode === 'login' ? '输入密码以开启多端双向同步' : '输入至少 8 位密码'}" required autocomplete="${authMode === 'login' ? 'current-password' : 'new-password'}" />
                  </label>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;">
                    ${authMode === 'reset'
                      ? '<button type="button" class="sqx-dt-link-btn" data-auth-mode="login">← 返回登录</button>'
                      : '<span style="font-size:11px;color:var(--n-ink-3);">离线进度自动保留</span>'}
                    <div style="display:flex;gap:8px;">
                      <button type="button" class="sqx-dt-btn" data-cloud-modal-close>暂不登录</button>
                      <button type="submit" class="sqx-dt-btn sqx-dt-btn-accent" data-cloud-submit>${authMode === 'register' ? '注册并同步' : (authMode === 'reset' ? '确认重置' : '登录并同步进度')}</button>
                    </div>
                  </div>
                </form>
              ` : `
                <p style="margin:0 0 12px;font-size:12.5px;line-height:1.6;color:var(--n-ink-2);">
                  当前运行在纯离线本地模式，全部学习进度、算子草稿与研读笔记已安全保存在本机。
                </p>
                <div style="display:flex;justify-content:flex-end;">
                  <button type="button" class="sqx-dt-btn" data-cloud-modal-close>继续离线研习</button>
                </div>
              `}
            </div>
          </div>
        </div>
      `;

      const form = modalHost.querySelector('[data-cloud-login-form]');
      const modeBtns = modalHost.querySelectorAll('[data-auth-mode]');
      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const emailEl = form && form.elements.email;
          if (emailEl) st.cloudDraftEmail = String(emailEl.value || '').trim();
          haptic('tick');
          renderCloudModal('', '', btn.getAttribute('data-auth-mode') || 'login');
        });
      });

      const sendCodeBtn = modalHost.querySelector('[data-auth-send-code]');
      if (sendCodeBtn && form && root.SQX_CLOUD && typeof root.SQX_CLOUD.sendCode === 'function') {
        sendCodeBtn.addEventListener('click', () => {
          const em = String((form.elements.email && form.elements.email.value) || '').trim();
          st.cloudDraftEmail = em;
          if (!em || em.indexOf('@') === -1) {
            renderCloudModal('请先输入合法邮箱地址后再发送验证码');
            return;
          }
          const myGen = (st.cloudReqGen = (st.cloudReqGen || 0) + 1);
          sendCodeBtn.disabled = true;
          sendCodeBtn.textContent = '发送中…';
          Promise.resolve(root.SQX_CLOUD.sendCode(em, authMode === 'reset' ? 'reset' : 'register')).then((res) => {
            if (isUnmounted || myGen !== st.cloudReqGen || !st.cloudModalOpen) return;
            if (res && res.ok) {
              haptic('commitOk');
              let left = 60;
              sendCodeBtn.textContent = `${left}s`;
              if (st.cloudCodeTimer) clearInterval(st.cloudCodeTimer);
              st.cloudCodeTimer = setInterval(() => {
                left -= 1;
                if (left <= 0 || !st.cloudModalOpen) {
                  clearInterval(st.cloudCodeTimer);
                  st.cloudCodeTimer = null;
                  if (sendCodeBtn) {
                    sendCodeBtn.disabled = false;
                    sendCodeBtn.textContent = '发送验证码';
                  }
                } else if (sendCodeBtn) {
                  sendCodeBtn.textContent = `${left}s`;
                }
              }, 1000);
              showToast(res.message || '验证码已发送至邮箱', { tone: 'ok', duration: 2600 });
            } else {
              sendCodeBtn.disabled = false;
              sendCodeBtn.textContent = '发送验证码';
              renderCloudModal((res && res.error) || '验证码发送失败，请稍后重试');
            }
          });
        });
      }

      if (form && root.SQX_CLOUD && typeof root.SQX_CLOUD.login === 'function') {
        const emailInput = form.querySelector('input[name="email"]');
        if (emailInput) setTimeout(() => { try { emailInput.focus(); } catch (_err) {} }, 40);
        form.addEventListener('submit', (ev) => {
          ev.preventDefault();
          const em = String((form.elements.email && form.elements.email.value) || '').trim();
          const pw = String((form.elements.password && form.elements.password.value) || '');
          const nk = String((form.elements.nickname && form.elements.nickname.value) || '').trim();
          const cd = String((form.elements.code && form.elements.code.value) || '').trim();
          st.cloudDraftEmail = em;

          if (!em || em.indexOf('@') === -1) {
            renderCloudModal('请输入有效的邮箱地址');
            return;
          }
          if (authMode === 'login' && !pw) {
            renderCloudModal('请输入账号密码');
            return;
          }
          if ((authMode === 'register' || authMode === 'reset') && pw.length < 8) {
            renderCloudModal('密码长度至少需要 8 位字符');
            return;
          }
          if (authMode === 'reset' && cd.length !== 6) {
            renderCloudModal('请输入 6 位邮箱验证码');
            return;
          }

          const subBtn = form.querySelector('[data-cloud-submit]');
          if (subBtn) {
            subBtn.disabled = true;
            subBtn.textContent = authMode === 'register' ? '注册中…' : (authMode === 'reset' ? '重置中…' : '登录中…');
          }
          const myGen = (st.cloudReqGen = (st.cloudReqGen || 0) + 1);
          const req = authMode === 'register' && typeof root.SQX_CLOUD.register === 'function'
            ? root.SQX_CLOUD.register({ email: em, password: pw, nickname: nk, code: cd })
            : (authMode === 'reset' && typeof root.SQX_CLOUD.resetPassword === 'function'
              ? root.SQX_CLOUD.resetPassword({ email: em, code: cd, new_password: pw })
              : root.SQX_CLOUD.login(em, pw));

          Promise.resolve(req)
            .then((res) => {
              if (isUnmounted || myGen !== st.cloudReqGen) return;
              if (res && res.ok) {
                haptic('commitOk');
                if (authMode === 'reset') {
                  renderCloudModal('', res.message || '密码已重置，请使用新密码登录', 'login');
                  return;
                }
                closeCloudModal();
                syncCloudPill();
                if (st.mode === 'overview') renderWorkspace();
                showToast(
                  authMode === 'register' ? '账号注册成功，已开启三端进度同步' : '云端登录成功，后台正在同步学习进度',
                  { tone: 'ok', duration: 2800 }
                );
              } else {
                haptic('commitReview');
                if (st.cloudModalOpen) {
                  renderCloudModal((res && res.error) || '操作失败，请核对信息或检查网络');
                }
              }
            })
            .catch(() => {
              if (!isUnmounted && myGen === st.cloudReqGen && st.cloudModalOpen) {
                renderCloudModal('当前离线或网络波动，已保留本地进度');
              }
            });
        });
      }
    }

    function openCloudModalSafe() {
      haptic('pluck');
      const cloud = root.SQX_CLOUD;
      if (cloud) {
        const openers = ['openAuthModal', 'openLoginModal', 'openModal', 'openAccountModal'];
        for (let i = 0; i < openers.length; i++) {
          if (typeof cloud[openers[i]] === 'function') {
            try {
              cloud[openers[i]]();
              return;
            } catch (_err) {
              /* fall through */
            }
          }
        }
      }
      renderCloudModal();
    }

    function resolveDomainAndNav() {
      if (st.mode === 'library') {
        const sec = String(st.librarySection || 'roadmap').toLowerCase();
        if (sec === 'roadmap' || sec === 'planner') {
          st.domain = 'learning';
          st.activeNavKey = 'roadmap';
        } else if (sec === 'journey' || sec === 'scenarios') {
          st.domain = 'learning';
          st.activeNavKey = 'journey';
        } else {
          st.domain = 'gallery';
          st.activeNavKey = 'library';
        }
      } else if (st.mode === 'gallery' || st.mode === 'community' || st.mode === 'workbench' || st.mode === 'vram' || st.mode === 'labs' || st.mode === 'timeline') {
        st.domain = 'gallery';
        st.activeNavKey = st.mode;
      } else {
        st.domain = 'learning';
        st.activeNavKey = st.mode;
      }
      st.lastNavByDomain[st.domain] = st.activeNavKey;
    }

    function getCurrentRoleKeySafe() {
      if (api && typeof api.getUserRole === 'function') {
        try {
          const r = api.getUserRole();
          if (r && ROLE_NAV_META[r]) return r;
        } catch (_err) { /* ignore */ }
      }
      return 'researcher';
    }

    function openNavItem(navKey) {
      const item = ALL_NAV_ITEMS.find((x) => x.navKey === navKey);
      if (!item) return;
      if (item.id === 'library' && item.librarySection) {
        openLibrarySection(item.librarySection);
        return;
      }
      setMode(item.id);
    }

    function switchDomain(nextDomain) {
      if (nextDomain !== 'learning' && nextDomain !== 'gallery') return;
      if (st.domain === nextDomain) {
        openNavItem(nextDomain === 'learning' ? 'overview' : 'gallery');
        return;
      }
      const remember = st.lastNavByDomain[nextDomain] || (nextDomain === 'learning' ? 'overview' : 'gallery');
      haptic('tick');
      openNavItem(remember);
    }

    function renderRail() {
      resolveDomainAndNav();
      const activeRoleKey = getCurrentRoleKeySafe();
      const roleMeta = ROLE_NAV_META[activeRoleKey] || ROLE_NAV_META.researcher;
      const groups = DOMAIN_NAV_GROUPS[st.domain] || DOMAIN_NAV_GROUPS.learning;

      if (domainSwitchEl) {
        domainSwitchEl.innerHTML = `
          <div class="sqx-dt-domain-switch" role="tablist" aria-label="切换学习与展廊工作域">
            ${DOMAINS.map((d) => {
              const isAct = st.domain === d.id;
              return `
                <button type="button" role="tab" class="sqx-dt-domain-btn${isAct ? ' is-active' : ''}" data-domain-switch="${d.id}" aria-selected="${isAct}" title="${esc(d.desc)}">
                  <span class="sqx-dt-domain-full">${esc(d.label)}</span>
                  <span class="sqx-dt-domain-short">${esc(d.short)}</span>
                </button>`;
            }).join('')}
          </div>
          ${st.domain === 'learning'
            ? `<button type="button" class="sqx-dt-rail-role-chip" data-action="rail-role-jump" data-role-key="${esc(activeRoleKey)}" title="当前学习路径：${esc(roleMeta.label)}，点击切换四路径">
                <span class="sqx-dt-rail-role-name">${esc(roleMeta.label)}</span>
                <span class="sqx-dt-rail-role-caret" aria-hidden="true">${ICONS.chevronDown}</span>
              </button>`
            : ''}
        `;
      }

      navEl.innerHTML = groups.map(
        (grp) => `
          <div class="sqx-dt-nav-group" data-nav-group="${esc(grp.id)}">
            <div class="sqx-dt-nav-group-label">${esc(grp.label)}</div>
            <div class="sqx-dt-nav-group-list">
              ${grp.items
                .map((m) => {
                  const isAct = st.activeNavKey === m.navKey;
                  const countBadge = getNavCountBadge(m);
                  const isPrio = st.domain === 'learning' && roleMeta.prio.indexOf(m.navKey) !== -1 && m.navKey !== 'overview';
                  const shortcutSuffix = m.shortcut ? ` (⌘${m.shortcut})` : '';
                  const tip = `${m.railLabel}${shortcutSuffix}`;
                  return `
                    <button type="button" class="sqx-dt-rail-btn sqx-dt-rail-nav-btn${isAct ? ' is-active' : ''}" data-nav-key="${esc(m.navKey)}" data-mode="${m.id}" data-view="${esc(m.navKey)}" data-tooltip="${esc(tip)}" title="${esc(m.label + shortcutSuffix)}" aria-label="${esc(m.label)}" aria-pressed="${isAct}">
                      <span class="sqx-dt-rail-icon">${ICONS[m.icon || m.id] || ICONS.workbench}</span>
                      <span class="sqx-dt-rail-label">${esc(m.railLabel)}</span>
                      ${isPrio ? '<span class="sqx-dt-rail-prio-dot" aria-hidden="true"></span>' : ''}
                      ${countBadge ? `<span class="sqx-dt-rail-count">${esc(countBadge)}</span>` : ''}
                    </button>`;
                })
                .join('')}
            </div>
          </div>`
      ).join('');
      syncSidebarState();
      syncCloudPill();
      syncThemeButton();
      syncSoundButton();
      syncUpdateUI();
    }

    function syncThemeButton() {
      if (!themeBtn) return;
      const isDark = getThemeSafe() === 'dark';
      themeBtn.classList.toggle('is-sound-on', isDark);
      themeBtn.setAttribute('data-tooltip', isDark ? '切换浅色光学外观' : '切换黑曜石暗场外观');
      themeBtn.innerHTML = isDark ? ICONS.sun : ICONS.moon;
      syncCloudPill();
    }

    function syncSoundButton() {
      const enabled = isSoundOn();
      soundBtn.classList.toggle('is-sound-on', enabled);
      soundBtn.setAttribute('data-tooltip', enabled ? '丝弦微音效：开' : '丝弦微音效：关');
      soundBtn.innerHTML = enabled ? ICONS.soundOn : ICONS.soundOff;
    }

    function syncUpdateUI() {
      const u = getUpdaterStateSafe();
      const status = String(u.status || 'idle').toLowerCase();
      const curVer = formatVersionTag(u.currentVersion || u.version || FALLBACK_APP_VERSION);
      const newVerRaw =
        u.latestVersion ||
        u.availableVersion ||
        u.newVersion ||
        u.targetVersion ||
        (u.update && u.update.version) ||
        (u.currentVersion && u.version && u.version !== u.currentVersion ? u.version : '') ||
        '';
      const newVer = newVerRaw ? formatVersionTag(newVerRaw) : '';
      const isAvailable = status === 'available';
      const isDownloading = status === 'downloading';
      const isInstalling = status === 'installing';
      const isChecking = status === 'checking' || st.checkingUpdate;
      const showApply = isAvailable || isDownloading || isInstalling;

      if (checkUpdateBtn) {
        checkUpdateBtn.classList.toggle('has-update', isAvailable);
        checkUpdateBtn.classList.toggle('is-checking', isChecking);
        const tip =
          isAvailable && newVer
            ? `发现新版本 ${newVer} (当前 ${curVer})`
            : isChecking
              ? '正在检查更新…'
              : `检查更新 (${curVer})`;
        checkUpdateBtn.title = tip;
        checkUpdateBtn.setAttribute('data-tooltip', tip);
        const dotEl = checkUpdateBtn.querySelector('.sqx-dt-update-dot');
        if (dotEl) dotEl.hidden = !isAvailable;
      }

      if (applyUpdateBtn) {
        applyUpdateBtn.hidden = !showApply;
        applyUpdateBtn.disabled = isDownloading || isInstalling;
        applyUpdateBtn.classList.toggle('is-busy', isDownloading || isInstalling);
        if (showApply) {
          let label = newVer ? `更新 ${newVer}` : '立即更新';
          if (isDownloading) {
            const pct = extractUpdaterPct(u);
            label = pct != null ? `下载中 ${pct}%` : '下载中…';
          } else if (isInstalling) {
            label = '安装重启中…';
          }
          applyUpdateBtn.innerHTML = `${ICONS.update}<span>${esc(label)}</span>`;
          applyUpdateBtn.title = isAvailable ? `一键下载并更新至 ${newVer || '最新版本'}` : label;
        }
      }
    }

    function syncTitlebar() {
      resolveDomainAndNav();
      const domainObj = DOMAINS.find((d) => d.id === st.domain) || DOMAINS[0];
      if (domainNameEl) domainNameEl.textContent = domainObj.label;

      const navObj = ALL_NAV_ITEMS.find((m) => m.navKey === st.activeNavKey) || MODES.find((m) => m.id === st.mode) || MODES[0];
      modeNameEl.textContent = navObj.railLabel || navObj.label;

      let ctx = '';
      if (st.mode === 'arena' && st.opDetailOpen) {
        const op = operators.find((o) => o.slug === st.opSlug) || operators[0];
        ctx = op ? `/ #${String(op.no || '').padStart(2, '0')} ${getArenaShortLabel(op.slug, op.title)}` : '';
      } else if (st.mode === 'workbench') {
        const m = getModelSafe(st.modelKey);
        ctx = m ? `/ ${m.name}${st.compareMode ? ' · 对比' : ''}` : '';
      } else if (st.mode === 'monographs') {
        const mod = deepModules.find((x) => x.id === st.deepModId) || deepModules[0];
        ctx = mod ? `/ ${mod.id.toUpperCase()}` : '';
      } else if (st.mode === 'sandboxes') {
        const cs = caseSandboxes.find((x) => x.id === st.sandboxId) || caseSandboxes[0];
        ctx = cs ? `/ #${cs.no}` : '';
      } else if (st.mode === 'flashcards') {
        ctx = st.timerRunning ? `· ${formatClock(st.timerRemaining)}` : '';
      } else if (st.mode === 'vram') {
        if (st.vramSubTab === 'bench') {
          ctx = '/ 前沿榜单';
        } else {
          const m = getModelSafe(st.modelKey);
          ctx = m ? `/ ${m.name}` : '';
        }
      }
      modeCtxEl.textContent = ctx;
      modeCtxEl.hidden = !ctx;

      const isArenaCatalog = st.mode === 'arena' && !st.opDetailOpen;
      const isCustom = navObj.kind === 'custom' || Boolean(CUSTOM_MODE_SET[st.mode]) || isArenaCatalog;
      if (resetSplitBtn) resetSplitBtn.hidden = isCustom;
      if (toggleRightBtn) {
        toggleRightBtn.hidden = isCustom;
        toggleRightBtn.classList.toggle('is-active', !isCustom && st.rightCollapsed);
      }

      const prog = getProgressSafe();
      const todayDone = Number(prog.todayDone) || 0;
      const masteredCount = Array.isArray(prog.masteredIds) ? prog.masteredIds.length : 0;
      const streak = Number(prog.streakDays) || 0;
      const hasToday = todayDone >= 1;
      masteryPillEl.classList.toggle('is-zero', !hasToday);
      masteryPillEl.classList.toggle('is-active', hasToday);
      masteryPillEl.innerHTML = hasToday
        ? `<span class="sqx-dt-mastery-dot"></span><span>今日 ${todayDone}</span>`
        : `<span>今日 0</span>`;
      masteryPillEl.title = `今日已掌握 ${todayDone} 项 · 累计已吃透 ${masteredCount} 项 · 连续打卡 ${streak} 天`;

      syncCloudPill();
      syncDeskQueueUI();
      syncUpdateUI();
    }

    /* ========================================================================
       MODE 1：「手撕」(arena — Default Landing · 18 题完整算子精炼台)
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

    function renderArenaCatalog(hostEl) {
      if (!hostEl) return;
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

      const masteredOpsCount = operators.filter((o) => masteredSet.has(`op-${o.slug}`)).length;

      hostEl.innerHTML = `
        <div class="sqx-dt-arena-catalog">
          <div class="sqx-dt-arena-cat-head">
            <h1 class="sqx-dt-arena-cat-title">算子手撕</h1>
            <span class="sqx-dt-arena-cat-count font-mono${masteredOpsCount > 0 ? ' is-progress' : ''}">${masteredOpsCount} / ${operators.length}</span>
          </div>

          <div class="sqx-dt-arena-cat-toolbar">
            <div class="sqx-dt-model-search-wrap" style="flex:1;min-width:200px;max-width:360px;">
              <span class="sqx-dt-input-icon">${ICONS.search}</span>
              <input type="text" class="sqx-dt-input" data-op-search value="${esc(st.opSearch)}" placeholder="筛选算子（MLA、RoPE、MoE、GRPO）…" autocomplete="off" />
            </div>
            <div class="sqx-dt-seg" data-seg-id="op-diff">
              ${[
                { id: 'all', lbl: `全部` },
                { id: 'easy', lbl: '基础' },
                { id: 'medium', lbl: '进阶' },
                { id: 'hard', lbl: '深水' },
              ]
                .map(
                  (f) => `<button type="button" class="sqx-dt-seg-btn${st.opDiffFilter === f.id ? ' is-active' : ''}" data-op-diff="${f.id}">${f.lbl}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="sqx-dt-arena-cat-grid">
            ${filteredOps.length
              ? filteredOps
                  .map((op) => {
                    const isDone = masteredSet.has(`op-${op.slug}`);
                    const dTxt = op.difficulty === 'hard' ? '深水' : op.difficulty === 'medium' ? '进阶' : '基础';
                    const hasDraft = Boolean(
                      (st.opCodeDrafts[op.slug] && st.opCodeDrafts[op.slug] !== op.starterCode) ||
                        (prog.notes && prog.notes[`arena_draft:${op.slug}`] && prog.notes[`arena_draft:${op.slug}`] !== op.starterCode)
                    );
                    const companies = Array.isArray(op.companies) ? op.companies.slice(0, 3).join(' · ') : '';
                    const noStr = '#' + String(op.no || '').padStart(2, '0');
                    const metaStr = `${noStr} · ${dTxt} · ${op.estMins || 15} min`;
                    return `
                      <button type="button" class="sqx-dt-arena-card${isDone ? ' is-done' : ''}" data-op-pick="${esc(op.slug)}">
                        <div class="sqx-dt-arena-card-top">
                          <span class="sqx-dt-arena-card-no font-mono">${esc(metaStr)}</span>
                          <span class="sqx-dt-arena-card-state">
                            ${isDone ? '<span class="sqx-dt-arena-done-mark">✓ 已掌握</span>' : (hasDraft ? '<span class="sqx-dt-arena-draft-tag">草稿</span>' : '')}
                          </span>
                        </div>
                        <div class="sqx-dt-arena-card-title">${esc(op.title)}</div>
                        <div class="sqx-dt-arena-card-sub">${esc(op.subtitle || op.slug)}</div>
                        <div class="sqx-dt-arena-card-foot">
                          <span class="sqx-dt-arena-card-meta">${esc(companies || op.slug)}</span>
                          <span class="sqx-dt-arena-card-chevron" aria-hidden="true">›</span>
                        </div>
                      </button>`;
                  })
                  .join('')
              : '<div style="grid-column:1/-1;padding:44px 20px;text-align:center;color:var(--n-ink-3);font-size:13px;">未找到匹配的算子题目</div>'}
          </div>
        </div>
      `;

      const opSearchEl = hostEl.querySelector('[data-op-search]');
      if (opSearchEl) {
        opSearchEl.addEventListener('input', () => {
          st.opSearch = opSearchEl.value;
          const pos = opSearchEl.selectionStart;
          renderArenaCatalog(hostEl);
          const nextEl = hostEl.querySelector('[data-op-search]');
          if (nextEl) {
            nextEl.focus();
            try { nextEl.setSelectionRange(pos, pos); } catch (_err) { /* ignore */ }
          }
        });
      }
      hydrateSlidingSegs(hostEl);
    }

    function renderArena() {
      if (!st.opDetailOpen) {
        renderArenaCatalog(customHost);
        return;
      }
      renderArenaDetail();
    }

    function renderArenaDetail() {
      if (st.opBridgeObserver) {
        try { st.opBridgeObserver.disconnect(); } catch (_err) { /* ignore */ }
        st.opBridgeObserver = null;
      }
      const prog = getProgressSafe();
      const masteredSet = new Set(prog.masteredIds || []);
      const activeOp = operators.find((o) => o.slug === st.opSlug) || operators[0] || null;
      if (!activeOp) {
        leftPane.innerHTML = '<div style="padding:32px;color:var(--n-ink-3);">暂无算子数据</div>';
        rightPane.innerHTML = '';
        return;
      }
      st.opSlug = activeOp.slug;
      const opIdx = operators.findIndex((o) => o.slug === activeOp.slug);
      const hasPrev = opIdx > 0;
      const hasNext = opIdx >= 0 && opIdx < operators.length - 1;

      const isMastered = masteredSet.has(`op-${activeOp.slug}`);
      const formulas = Array.isArray(activeOp.formulas) ? activeOp.formulas : [];
      const contracts = Array.isArray(activeOp.tensorContract) ? activeOp.tensorContract : [];
      const constraints = Array.isArray(activeOp.constraints) ? activeOp.constraints : [];
      const tests = Array.isArray(activeOp.tests) ? activeOp.tests : [];
      const hints = Array.isArray(activeOp.hints) ? activeOp.hints : [];
      const kernelNotes = Array.isArray(activeOp.cudaTritonNotes) ? activeOp.cudaTritonNotes : [];
      const followups = Array.isArray(activeOp.followups) ? activeOp.followups : [];
      const revealedCount = st.opHintsRevealed[activeOp.slug] || 0;
      const codeVal = getOperatorCode(activeOp);
      const lineCount = codeVal.split('\n').length;
      const gutterStr = Array.from({ length: Math.max(lineCount, 24) }, (_, i) => String(i + 1)).join('\n');

      let specHtml = '';
      if (st.opSpecTab === 'contract') {
        specHtml = `
          <div class="sqx-dt-prose" style="margin-bottom:10px;">${renderParagraphs(activeOp.problemDesc || '')}</div>
          ${formulas.length ? `
            <div class="sqx-dt-section-label">完整数学定义 (${formulas.length})</div>
            <div class="sqx-dt-formula-box" style="margin-bottom:12px;">
              ${formulas.map((f) => `<div style="margin:5px 0;">${renderMathBlock(f)}</div>`).join('')}
            </div>
          ` : ''}
          ${contracts.length ? `
            <div class="sqx-dt-section-label">张量接口契约 (Tensor Contract)</div>
            <div class="sqx-dt-table-scroll" style="margin-bottom:12px;">
              <table class="sqx-dt-contract-table">
                <thead><tr><th style="width:96px;">参数 / 返回</th><th style="width:146px;">张量形状</th><th>语义与约束</th></tr></thead>
                <tbody>
                  ${contracts
                    .map((c) => {
                      if (typeof c === 'string') return `<tr><td colspan="3" class="font-mono">${esc(c)}</td></tr>`;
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
            </div>
          ` : ''}
          ${constraints.length ? `
            <div class="sqx-dt-section-label">关键数值与工程约束</div>
            <ul class="sqx-dt-rationale-list" style="margin-bottom:10px;">
              ${constraints.map((c) => `<li>${renderMathInline(c)}</li>`).join('')}
            </ul>
          ` : ''}
          ${tests.length ? `
            <div class="sqx-dt-section-label">公开边界验收维度 (${tests.length} 组)</div>
            <div class="sqx-dt-test-chips">
              ${tests.map((t, i) => `<span class="sqx-dt-pill">Case ${i + 1} · ${esc(t.name || t)}</span>`).join('')}
            </div>
          ` : ''}
        `;
      } else if (st.opSpecTab === 'hints') {
        const shownHints = hints.slice(0, revealedCount);
        specHtml = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--n-ink-2);">渐进提示（已查看 ${shownHints.length} / ${hints.length}）</span>
            <div style="display:flex;gap:6px;">
              ${revealedCount < hints.length ? `<button type="button" class="sqx-dt-btn" data-op-hint-next>查看下一条 (${revealedCount + 1}/${hints.length})</button>` : ''}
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
            : `<div class="sqx-dt-card" style="text-align:center;color:var(--n-ink-3);padding:24px;">先在下方编辑器推导维度、掩码与数值稳定逻辑，需要时再逐条查看提示。</div>`}
        `;
      } else if (st.opSpecTab === 'kernel') {
        specHtml = kernelNotes.length
          ? kernelNotes
              .map((kd) => {
                if (typeof kd === 'string') return `<div class="sqx-dt-kernel-card">${renderMathInline(kd)}</div>`;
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
          : '<div class="sqx-dt-card" style="color:var(--n-ink-3);">该算子暂无额外 CUDA/Triton 内核工程笔记。</div>';
      } else {
        /* 面试追问与参考思路（严格防剧透：不泄露 referenceSolution 源码） */
        specHtml = `
          ${activeOp.complexity ? `
            <div class="sqx-dt-complexity-box">
              <div class="sqx-dt-section-label" style="margin-bottom:5px;">时间 / 空间复杂度与访存瓶颈</div>
              <div style="font-size:12.5px;line-height:1.65;color:var(--n-ink-2);">${renderMathInline(activeOp.complexity)}</div>
            </div>
          ` : ''}
          ${constraints.length ? `
            <div class="sqx-dt-card" style="margin-bottom:12px;">
              <div class="sqx-dt-section-label">实现思路骨架（无代码剧透）</div>
              <ol class="sqx-dt-outline-list">
                ${constraints.map((c) => `<li>${renderMathInline(c)}</li>`).join('')}
              </ol>
            </div>
          ` : ''}
          <div class="sqx-dt-section-label">面试多轮追问 (${followups.length} 轮)</div>
          ${followups.length
            ? followups
                .map((fu, idx) => {
                  const fk = `${activeOp.slug}:${idx}`;
                  const isOpen = Boolean(st.opFollowupsOpen[fk]);
                  return `
                    <div class="sqx-dt-followup-card${isOpen ? ' is-open' : ''}">
                      <button type="button" class="sqx-dt-followup-head" data-op-fu-toggle="${esc(fk)}">
                        <div style="min-width:0;">
                          <div class="sqx-dt-fu-round-tag">${esc(fu.round || `追问 0${idx + 1}`)}</div>
                          <div class="sqx-dt-fu-q">${renderMathInline(fu.q || '')}</div>
                        </div>
                        <span class="sqx-dt-fu-chevron">${isOpen ? '收起' : '参考思路'}</span>
                      </button>
                      ${isOpen ? `
                        <div class="sqx-dt-followup-body">
                          <div class="sqx-dt-prose">${renderParagraphs(fu.a || '')}</div>
                          ${fu.trap ? `<div class="sqx-dt-trap-box">${renderMathInline(fu.trap)}</div>` : ''}
                        </div>
                      ` : ''}
                    </div>`;
                })
                .join('')
            : '<div class="sqx-dt-card" style="color:var(--n-ink-3);">暂无关联面试追问。</div>'}
        `;
      }

      const dTxt = activeOp.difficulty === 'hard' ? '深水' : activeOp.difficulty === 'medium' ? '进阶' : '基础';
      const justCopied = Date.now() - st.opCopiedAt < 1800;
      const checkReport = st.opCheckResults[activeOp.slug] || null;

      function renderCheckBarHtml(report, animate) {
        if (!report) return '';
        const okSvg = '<svg class="sqx-dt-diag-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.3"/><path d="M5.2 8.2L7.1 10.1L10.9 6.1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        const warnSvg = '<svg class="sqx-dt-diag-ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.2L14.2 13.2H1.8L8 2.2Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><line x1="8" y1="6.3" x2="8" y2="9.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><circle cx="8" cy="11.3" r="0.8" fill="currentColor"/></svg>';
        return `
          <div class="sqx-dt-check-bar sqx-dt-diag-strip${report.allOk ? ' is-all-ok' : ''}">
            <div class="sqx-dt-check-head">
              <div class="sqx-dt-diag-summary-wrap">
                <span class="sqx-dt-diag-badge font-mono ${report.allOk ? 'is-pass' : 'is-warn'}">${report.passed}/${report.total}</span>
                <span class="sqx-dt-check-summary ${report.allOk ? 'is-pass' : 'is-warn'}">
                  ${report.allOk
                    ? '静态契约全部通过 · 可导出真机跑单测'
                    : `静态契约诊断 · 发现 ${report.total - report.passed} 项待补全`}
                </span>
              </div>
              <button type="button" class="sqx-dt-check-close" data-op-check-close title="收起诊断条">×</button>
            </div>
            <div class="sqx-dt-diag-list">
              ${report.checks
                .map((c, idx) => `
                  <div class="sqx-dt-diag-item ${c.ok ? 'is-ok' : 'is-fail'}${animate ? ' is-stagger' : ''}" style="--diag-delay:${idx * 60}ms;">
                    <span class="sqx-dt-diag-status">${c.ok ? okSvg : warnSvg}</span>
                    <div class="sqx-dt-diag-copy">
                      <span class="sqx-dt-diag-title">${esc(c.title || c.label)}</span>
                      <span class="sqx-dt-diag-reason">${esc(c.reason || c.label)}</span>
                    </div>
                  </div>`)
                .join('')}
            </div>
          </div>`;
      }

      /* 左栏：纯净题目与契约区（返回题库 + 上下题切换 + 完整题面） */
      leftPane.innerHTML = `
        <div class="sqx-dt-arena-spec-pane">
          <div class="sqx-dt-arena-nav-bar">
            <button type="button" class="sqx-dt-arena-back" data-op-back title="返回 18 道算子题目列表">← 题目列表</button>
            <div class="sqx-dt-arena-nav-r">
              <div class="sqx-dt-arena-stepper">
                <button type="button" class="sqx-dt-icon-step" data-op-step="-1"${hasPrev ? '' : ' disabled'} title="上一题" aria-label="上一题">‹</button>
                <span class="sqx-dt-arena-step-num font-mono">${opIdx + 1}/${operators.length}</span>
                <button type="button" class="sqx-dt-icon-step" data-op-step="1"${hasNext ? '' : ' disabled'} title="下一题" aria-label="下一题">›</button>
              </div>
              <button type="button" class="sqx-dt-iv-act-btn${isMastered ? ' is-active-mastered' : ''}" data-op-toggle-done>
                ${isMastered ? '✓ 已掌握' : '标记掌握'}
              </button>
            </div>
          </div>

          <div class="sqx-dt-arena-spec-head">
            <div class="sqx-dt-arena-spec-meta font-mono">#${String(activeOp.no || '').padStart(2, '0')} · ${dTxt} · ${esc(activeOp.estMins || 15)} min</div>
            <h2 class="sqx-dt-arena-spec-title">${esc(activeOp.title)}</h2>
            <div class="sqx-dt-seg" data-seg-id="op-spec" role="tablist">
              <button type="button" class="sqx-dt-seg-btn${st.opSpecTab === 'contract' ? ' is-active' : ''}" data-op-tab="contract">题面与契约</button>
              <button type="button" class="sqx-dt-seg-btn${st.opSpecTab === 'hints' ? ' is-active' : ''}" data-op-tab="hints">提示 (${hints.length})</button>
              <button type="button" class="sqx-dt-seg-btn${st.opSpecTab === 'kernel' ? ' is-active' : ''}" data-op-tab="kernel">CUDA/Triton</button>
              <button type="button" class="sqx-dt-seg-btn${st.opSpecTab === 'followups' ? ' is-active' : ''}" data-op-tab="followups">面试追问</button>
            </div>
          </div>

          <div class="sqx-dt-arena-spec sqx-dt-scroll" style="flex:1;min-height:0;border-bottom:none;">${specHtml}</div>
        </div>
      `;
      hydrateSlidingSegs(leftPane);

      /* 右栏：纯净实时光学网络流 + 全高暗场代码编辑器 */
      rightPane.innerHTML = `
        <div class="sqx-dt-arena-stage${st.opVizCollapsed ? ' is-mask-collapsed' : ''}">
          <div class="sqx-dt-editor-wrap" style="flex:1;min-height:0;">
            <div class="sqx-alf-panel${st.opVizCollapsed ? ' is-collapsed' : ''}" data-slot="op-live-flow"></div>
            <div class="sqx-alf-bridge is-idle-hidden" data-slot="op-live-bridge"></div>
            <div class="sqx-dt-editor-bar">
              <div class="sqx-dt-editor-bar-l">
                <span class="sqx-dt-editor-title">${esc(activeOp.slug)}.py</span>
                <button type="button" class="sqx-dt-live-status is-ready" data-op-live-status aria-expanded="false" title="语法与张量维度实时校验就绪">
                  <span class="sqx-dt-live-dot" aria-hidden="true"></span>
                  <span data-slot="op-live-status-text">实时就绪</span>
                </button>
              </div>
              <div class="sqx-dt-editor-actions">
                <button type="button" class="sqx-dt-dark-btn${st.opVizCollapsed ? '' : ' is-flow-on'}" data-op-viz-toggle aria-expanded="${!st.opVizCollapsed}" title="展开或收起实时光学网络流">${st.opVizCollapsed ? '网络流' : '网络流 · 开'}</button>
                <button type="button" class="sqx-dt-dark-btn is-accent" data-op-check title="离线静态校验函数签名、必选参数、黑盒约束与返回契约 (⌘Enter)">自检契约 ⌘↵</button>
                <button type="button" class="sqx-dt-dark-btn" data-op-reset>重置</button>
                <button type="button" class="sqx-dt-dark-btn${justCopied ? ' is-ok' : ''}" data-op-copy>${justCopied ? '已复制 ✓' : '复制'}</button>
              </div>
            </div>
            <div class="sqx-dt-code-stage">
              <div class="sqx-dt-gutter" data-slot="op-gutter">${esc(gutterStr)}</div>
              <div class="sqx-dt-editor-layer">
                <pre class="sqx-dt-code-hl" aria-hidden="true" data-slot="op-hl"><code>${highlightPython(codeVal)}</code></pre>
                <textarea class="sqx-dt-code-input" data-op-editor spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off">${esc(codeVal)}</textarea>
              </div>
            </div>
            <div class="sqx-alf-diag-tray is-empty" data-slot="op-live-diags"></div>
            <div data-slot="op-check-host">${renderCheckBarHtml(checkReport)}</div>
            <div class="sqx-dt-editor-foot">
              <span data-slot="op-cursor">Ln 1, Col 1 · ${lineCount} 行</span>
              <span>离线已保存 · ⌘↵ 自检</span>
            </div>
          </div>
        </div>
      `;

      const editor = rightPane.querySelector('[data-op-editor]');
      const hlPre = rightPane.querySelector('[data-slot="op-hl"]');
      const hlCode = hlPre ? hlPre.querySelector('code') : null;
      const gutter = rightPane.querySelector('[data-slot="op-gutter"]');
      const cursorEl = rightPane.querySelector('[data-slot="op-cursor"]');
      const checkHost = rightPane.querySelector('[data-slot="op-check-host"]');
      const liveFlowHost = rightPane.querySelector('[data-slot="op-live-flow"]');
      const liveBridgeHost = rightPane.querySelector('[data-slot="op-live-bridge"]');
      const liveDiagHost = rightPane.querySelector('[data-slot="op-live-diags"]');
      const liveStatusBtn = rightPane.querySelector('[data-op-live-status]');
      const liveStatusText = rightPane.querySelector('[data-slot="op-live-status-text"]');
      const flowApi = root.SQX_ARENA_LIVE_FLOW || null;
      let latestLiveDiags = [];

      function syncBridgeVisibility() {
        if (!liveBridgeHost) return;
        const tagEl = liveBridgeHost.querySelector('.sqx-alf-br-tag');
        const isErrOrWarnTag = Boolean(tagEl && (tagEl.classList.contains('is-err') || tagEl.classList.contains('is-warn')));
        const rawTxt = (liveBridgeHost.textContent || '').trim();
        const isIdleCopy = !rawTxt || /实时就绪|编写张量运算|实时同步响应/.test(rawTxt);
        const showBridge = isErrOrWarnTag && !isIdleCopy;
        liveBridgeHost.classList.toggle('is-idle-hidden', !showBridge);
      }

      function syncLiveStatusBadge(diags) {
        latestLiveDiags = Array.isArray(diags) ? diags : [];
        const errCount = latestLiveDiags.filter((d) => d && d.severity === 'err').length;
        const warnCount = latestLiveDiags.filter((d) => d && d.severity === 'warn').length;
        if (!latestLiveDiags.length) {
          st.opDiagTrayCollapsed = false;
        }
        if (liveDiagHost) {
          liveDiagHost.classList.toggle('is-user-collapsed', Boolean(latestLiveDiags.length && st.opDiagTrayCollapsed));
        }
        if (liveStatusBtn && liveStatusText) {
          liveStatusBtn.classList.remove('is-ready', 'is-err', 'is-warn');
          if (errCount > 0) {
            liveStatusBtn.classList.add('is-err');
            liveStatusText.textContent = warnCount > 0 ? `${errCount} 错 · ${warnCount} 警` : `${errCount} 处错误`;
            liveStatusBtn.title = `检测到 ${errCount} 处语法或维度错误，点击${st.opDiagTrayCollapsed ? '展开' : '收起'}诊断抽屉`;
            liveStatusBtn.setAttribute('aria-expanded', String(!st.opDiagTrayCollapsed));
          } else if (warnCount > 0) {
            liveStatusBtn.classList.add('is-warn');
            liveStatusText.textContent = `${warnCount} 处提示`;
            liveStatusBtn.title = `检测到 ${warnCount} 处提示，点击${st.opDiagTrayCollapsed ? '展开' : '收起'}诊断抽屉`;
            liveStatusBtn.setAttribute('aria-expanded', String(!st.opDiagTrayCollapsed));
          } else {
            liveStatusBtn.classList.add('is-ready');
            liveStatusText.textContent = '实时就绪';
            liveStatusBtn.title = '语法与符号张量维度实时校验就绪';
            liveStatusBtn.setAttribute('aria-expanded', 'false');
          }
        }
        syncBridgeVisibility();
      }

      if (liveStatusBtn) {
        liveStatusBtn.addEventListener('click', () => {
          if (!latestLiveDiags.length) return;
          st.opDiagTrayCollapsed = !st.opDiagTrayCollapsed;
          haptic('tick');
          syncLiveStatusBadge(latestLiveDiags);
        });
      }

      if (liveBridgeHost && typeof root.MutationObserver === 'function') {
        const obs = new root.MutationObserver(() => syncBridgeVisibility());
        obs.observe(liveBridgeHost, { childList: true, subtree: true });
        st.opBridgeObserver = obs;
      }

      function jumpEditorToLine(lineNo) {
        if (!editor || !lineNo || lineNo < 1) return;
        const linesArr = editor.value.split('\n');
        const clamped = Math.min(linesArr.length, Math.max(1, lineNo));
        let offset = 0;
        for (let i = 0; i < clamped - 1; i++) offset += linesArr[i].length + 1;
        editor.focus();
        editor.selectionStart = offset;
        editor.selectionEnd = offset + (linesArr[clamped - 1] || '').length;
        const linePx = 18.6;
        editor.scrollTop = Math.max(0, (clamped - 3) * linePx);
        if (gutter) gutter.scrollTop = editor.scrollTop;
        if (hlPre) hlPre.scrollTop = editor.scrollTop;
      }

      const liveFlowCtrl =
        flowApi && typeof flowApi.createController === 'function'
          ? flowApi.createController({
              op: activeOp,
              panelHost: liveFlowHost,
              bridgeHost: liveBridgeHost,
              diagHost: liveDiagHost,
              collapsed: st.opVizCollapsed,
              onSelectLine: jumpEditorToLine,
            })
          : null;
      st.opLiveFlowCtrl = liveFlowCtrl;

      function renderGutterWithDiags(totalLines, diags) {
        if (!gutter) return;
        const count = Math.max(totalLines, 24);
        const byLine = Object.create(null);
        (diags || []).forEach((d) => {
          if (!byLine[d.line] || d.severity === 'err') byLine[d.line] = d;
        });
        let html = '';
        for (let i = 1; i <= count; i++) {
          const d = byLine[i];
          const dot = d
            ? `<span class="sqx-dt-gutter-dot ${d.severity === 'err' ? 'is-err' : 'is-warn'}" title="${esc(d.msg || '')}"></span>`
            : '';
          html += `<div class="sqx-dt-gutter-row${d ? (d.severity === 'err' ? ' is-err' : ' is-warn') : ''}">${dot}<span>${i}</span></div>`;
        }
        gutter.innerHTML = html;
      }

      function executeContractSelfCheck() {
        const currentCode = editor ? editor.value : getOperatorCode(activeOp);
        const rep = runOfflineContractCheck(activeOp, currentCode);
        st.opCheckResults[activeOp.slug] = rep;
        if (checkHost) checkHost.innerHTML = renderCheckBarHtml(rep, true);
        if (rep.allOk && root.SQX_HAPTICS && typeof root.SQX_HAPTICS.playStringPluck === 'function') {
          try { root.SQX_HAPTICS.playStringPluck('know'); } catch (_err) { haptic('commitOk'); }
        } else {
          haptic(rep.allOk ? 'commitOk' : 'tick');
        }
        const cloud = root.SQX_CLOUD;
        const cloudLoggedIn = Boolean(
          cloud &&
          typeof cloud.getState === 'function' &&
          typeof cloud.submitArena === 'function' &&
          cloud.getState().loggedIn
        );
        showToast(
          rep.allOk
            ? (cloudLoggedIn ? `${rep.passed}/${rep.total} 静态契约通过 · 正在提交服务端沙箱判题…` : `${rep.passed}/${rep.total} 契约自检通过 · 可导出真机跑单测`)
            : `${rep.passed}/${rep.total} 契约通过 · 请按下方诊断补全`,
          { tone: rep.allOk ? 'ok' : 'review', duration: 2600 }
        );

        // When authenticated, submit code asynchronously to authoritative server sandbox grading (/api/arena/submit)
        if (cloudLoggedIn && currentCode && currentCode.trim()) {
          const submittedSlug = activeOp.slug;
          Promise.resolve(cloud.submitArena({ slug: submittedSlug, code_snippet: currentCode }))
            .then((srvRes) => {
              if (isUnmounted) return;
              if (srvRes && srvRes.ok && srvRes.data) {
                const d = srvRes.data;
                if (d.passed) {
                  if (typeof api.markCard === 'function') api.markCard(`op-${submittedSlug}`, 'mastered');
                  haptic('commitOk');
                  if (st.mode === 'arena' && st.opSlug === submittedSlug) renderArena();
                  syncTitlebar();
                  showToast(`服务端沙箱判题全过 (${d.passed_cases || 0}/${d.total_cases || 0}) · 已同步段位记录`, { tone: 'ok', duration: 3200 });
                } else if (typeof d.total_cases === 'number' && d.total_cases > 0) {
                  showToast(`服务端沙箱判题完成：${d.passed_cases || 0}/${d.total_cases} 用例通过`, { tone: 'review', duration: 3000 });
                }
              }
            })
            .catch(() => {});
        }
      }

      const checkBtn = rightPane.querySelector('[data-op-check]');
      if (checkBtn) checkBtn.addEventListener('click', executeContractSelfCheck);

      if (editor) {
        const syncScroll = () => {
          if (gutter) gutter.scrollTop = editor.scrollTop;
          if (hlPre) {
            hlPre.scrollTop = editor.scrollTop;
            hlPre.scrollLeft = editor.scrollLeft;
          }
        };

        const refreshLiveAnalysis = (val, cursorLine) => {
          const lines = val.split('\n');
          if (liveFlowCtrl && flowApi) {
            const ana = liveFlowCtrl.update(val);
            if (hlCode) hlCode.innerHTML = flowApi.highlightPythonWithDiags(val, ana.diags);
            renderGutterWithDiags(lines.length, ana.diags);
            if (cursorLine) liveFlowCtrl.focusLine(cursorLine);
            syncLiveStatusBadge(ana && ana.diags);
          } else {
            if (hlCode) hlCode.innerHTML = highlightPython(val);
            renderGutterWithDiags(lines.length, null);
            syncLiveStatusBadge([]);
          }
        };

        const updateEditorMeta = () => {
          const val = editor.value;
          st.opCodeDrafts[activeOp.slug] = val;
          const lines = val.split('\n');
          const before = val.slice(0, editor.selectionStart || 0);
          const parts = before.split('\n');
          const curLine = parts.length;
          refreshLiveAnalysis(val, curLine);
          syncScroll();
          if (cursorEl) {
            cursorEl.textContent = `Ln ${curLine}, Col ${parts[parts.length - 1].length + 1} · ${lines.length} 行`;
          }
          clearTimeout(st.noteSaveTimer);
          st.noteSaveTimer = setTimeout(() => {
            if (typeof api.saveNote === 'function') api.saveNote(`arena_draft:${activeOp.slug}`, val);
          }, 420);
        };

        refreshLiveAnalysis(codeVal, 1);

        editor.addEventListener('input', updateEditorMeta);
        editor.addEventListener('scroll', syncScroll);
        editor.addEventListener('click', updateEditorMeta);
        editor.addEventListener('keyup', updateEditorMeta);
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
       MODE 2：「深解」(workbench — 三段式深度研究工作台)
       Sub-tab A: 模型组件 (154) · Sub-tab B: 五层深潜 (5 篇) · Sub-tab C: 排障沙盘 (6 案)
       ======================================================================== */
    function buildDeepSubHeaderHtml() {
      return `
        <div class="sqx-dt-subbar">
          <div class="sqx-dt-seg" data-seg-id="deep-sub" style="width:100%;" role="tablist">
            <button type="button" class="sqx-dt-seg-btn${st.deepSubTab === 'models' ? ' is-active' : ''}" style="flex:1;" data-deep-sub="models" role="tab">模型组件 (${allModels.length || 154})</button>
            <button type="button" class="sqx-dt-seg-btn${st.deepSubTab === 'modules' ? ' is-active' : ''}" style="flex:1;" data-deep-sub="modules" role="tab">五层深潜 (${deepModules.length || 5} 篇)</button>
            <button type="button" class="sqx-dt-seg-btn${st.deepSubTab === 'sandboxes' ? ' is-active' : ''}" style="flex:1;" data-deep-sub="sandboxes" role="tab">排障沙盘 (${caseSandboxes.length || 6} 案)</button>
          </div>
        </div>`;
    }

    function renderWorkbench() {
      if (st.deepSubTab === 'modules') {
        renderDeepModules();
      } else if (st.deepSubTab === 'sandboxes') {
        renderSandboxes();
      } else {
        renderModelComponentsWorkbench();
      }
    }

    /* --- Sub-tab A: 模型组件 (154) + 对比模式 --- */
    function getFilteredModels() {
      const ql = st.modelSearchText.trim().toLowerCase();
      const cf = st.modelCompanyFilter;
      return allModels.filter((m) => {
        if (cf === 'open' && m.isProprietary) return false;
        if (cf !== 'all' && cf !== 'open') {
          const blob = `${m.company || ''} ${m.name || ''} ${m.key || ''}`.toLowerCase();
          if (cf === 'qwen' && !/qwen|alibaba|阿里|通义/.test(blob)) return false;
          else if (cf === 'meta' && !/meta|llama/.test(blob)) return false;
          else if (cf === 'anthropic' && !/anthropic|claude/.test(blob)) return false;
          else if (cf === 'google' && !/google|gemini|gemma/.test(blob)) return false;
          else if (cf !== 'qwen' && cf !== 'meta' && cf !== 'anthropic' && cf !== 'google' && !blob.includes(cf)) return false;
        }
        if (!ql) return true;
        return (
          (m.name || '').toLowerCase().includes(ql) ||
          (m.company || '').toLowerCase().includes(ql) ||
          (m.attention || '').toLowerCase().includes(ql) ||
          (m.decoder || '').toLowerCase().includes(ql) ||
          (m.decoderZh || '').toLowerCase().includes(ql) ||
          (m.date || '').toLowerCase().includes(ql) ||
          (m.key || '').toLowerCase().includes(ql)
        );
      });
    }

    function renderModelComponentsWorkbench() {
      const filtered = getFilteredModels();
      const model = getModelSafe(st.modelKey);

      leftPane.innerHTML = `
        <div class="sqx-dt-wb-controls">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">架构解剖工作台 (${allModels.length || 154})</span>
            <span class="sqx-dt-pill font-mono">${filtered.length}/${allModels.length || 154}</span>
          </div>
          <div class="sqx-dt-model-search-wrap">
            <span class="sqx-dt-input-icon">${ICONS.search}</span>
            <input type="text" class="sqx-dt-input" data-wb-model-search value="${esc(st.modelSearchText)}" placeholder="搜索全部 ${allModels.length || 154} 台模型（名称、厂商、MLA/GQA、年份）…" autocomplete="off" spellcheck="false" />
          </div>
          <div class="sqx-dt-flagships" aria-label="厂商快捷筛选">
            ${MODEL_COMPANY_FILTERS.map(
              (f) => `<button type="button" class="sqx-dt-flag-chip${st.modelCompanyFilter === f.id ? ' is-active' : ''}" data-wb-co-filter="${f.id}">${esc(f.label)}</button>`
            ).join('')}
          </div>
        </div>
        <div class="sqx-dt-model-list sqx-dt-scroll">
          ${filtered.length
            ? filtered
                .map((m) => {
                  const isAct = m.key === model.key;
                  return `
                    <button type="button" class="sqx-dt-model-row${isAct ? ' is-active' : ''}" data-pick-model="${esc(m.key)}">
                      <span class="sqx-dt-dot" style="background:${esc(m.companyHex || '#0071e3')};"></span>
                      <div style="min-width:0;">
                        <div class="sqx-dt-model-row-name">${esc(m.name)}</div>
                        <div class="sqx-dt-model-row-sub">${esc(m.company || '')} · ${esc(m.attention || m.decoderZh || '')}</div>
                      </div>
                      <div class="sqx-dt-model-row-meta">
                        <span>${esc(m.total || '闭源')}</span>
                        <small>${esc(formatModelCtx(m))}</small>
                      </div>
                    </button>`;
                })
                .join('')
            : '<div style="padding:28px;text-align:center;color:var(--n-ink-3);font-size:12px;">未检索到匹配模型</div>'}
        </div>
      `;

      const searchEl = leftPane.querySelector('[data-wb-model-search]');
      if (searchEl) {
        searchEl.addEventListener('input', () => {
          st.modelSearchText = searchEl.value;
          const pos = searchEl.selectionStart;
          renderModelComponentsWorkbench();
          const nextEl = leftPane.querySelector('[data-wb-model-search]');
          if (nextEl) {
            nextEl.focus();
            try { nextEl.setSelectionRange(pos, pos); } catch (_err) { /* ignore */ }
          }
        });
      }

      hydrateSlidingSegs(leftPane);
      renderModelComponentsDetail();
    }

    function deriveComponentFlowPlate(comp, model) {
      if (!comp) return null;
      const specs = Array.isArray(comp.specs) ? comp.specs : [];
      function findSpec(re) {
        const hit = specs.find((sp) => sp && re.test(`${sp.k || ''}`));
        return hit && hit.v && hit.v !== '—' ? String(hit.v).trim() : '';
      }
      const sig = `${comp.id || ''} ${comp.category || ''} ${comp.label || ''}`.toLowerCase();
      let inputStr = findSpec(/输入|input/i);
      let outputStr = findSpec(/输出|output/i);
      let transformStr = findSpec(/核心机制|机制|transform/i);

      const flowSpec = findSpec(/张量流/i);
      if (flowSpec && flowSpec.indexOf('→') !== -1) {
        const parts = flowSpec.split('→').map((p) => p.trim()).filter(Boolean);
        if (!inputStr && parts[0]) inputStr = parts[0];
        if (!outputStr && parts[parts.length - 1]) outputStr = parts[parts.length - 1];
        if (!transformStr && parts.length >= 3) transformStr = parts.slice(1, -1).join(' → ');
      }

      if (!inputStr || !outputStr || !transformStr) {
        if (/token_input|token_embed|embed/.test(sig)) {
          inputStr = inputStr || '[B, S] int64 token_ids';
          transformStr = transformStr || 'Embedding Lookup · W_E';
          outputStr = outputStr || '[B, S, d_model]';
        } else if (/rope|pos/.test(sig)) {
          inputStr = inputStr || 'Q, K [B, H, S, d_rope]';
          transformStr = transformStr || '2D Complex Rotation θ_i';
          outputStr = outputStr || 'Q_rot, K_rot [B, H, S, d_rope]';
        } else if (/norm|rms/.test(sig)) {
          inputStr = inputStr || 'x [B, S, d_model]';
          transformStr = transformStr || 'RMSNorm · x / √(mean(x²)+ε) · γ';
          outputStr = outputStr || 'x̂ [B, S, d_model]';
        } else if (/mla/.test(sig)) {
          inputStr = inputStr || 'h [B, S, d_model] + c^{KV} [B, S_kv, d_c]';
          transformStr = transformStr || '低秩投影 + 矩阵吸收 (W_UK^T W_UQ) + Decoupled RoPE';
          outputStr = outputStr || 'o [B, S, d_model]';
        } else if (/gqa|mqa|attn|attention|swa|linear|sparse/.test(sig)) {
          inputStr = inputStr || 'Q [B, H_q, S, d_h], KV [B, H_kv, S_kv, d_h]';
          transformStr = transformStr || `${(model && model.attention) || comp.label || 'Scaled Dot-Product Attention'}`;
          outputStr = outputStr || 'O [B, S, d_model]';
        } else if (/moe|router|expert/.test(sig)) {
          inputStr = inputStr || 'h [B·S, d_model]';
          transformStr = transformStr || 'Top-K Router Gate + Sparse Experts + Shared Expert';
          outputStr = outputStr || 'y [B·S, d_model]';
        } else if (/ffn|swiglu|mlp/.test(sig)) {
          inputStr = inputStr || 'h [B, S, d_model]';
          transformStr = transformStr || 'SiLU(h W_gate) ⊙ (h W_up) · W_down';
          outputStr = outputStr || 'y [B, S, d_model]';
        } else if (/mtp|lm_head|head/.test(sig)) {
          inputStr = inputStr || 'h_L [B, S, d_model]';
          transformStr = transformStr || 'Unembedding W_LM + Softmax / Sampling';
          outputStr = outputStr || 'logits [B, S, V]';
        } else {
          inputStr = inputStr || 'h [B, S, d_model]';
          transformStr = transformStr || (comp.label || 'Layer Transform');
          outputStr = outputStr || 'h′ [B, S, d_model]';
        }
      }
      return { input: inputStr, transform: transformStr, output: outputStr };
    }

    function getComponentTradeoffText(comp, model) {
      if (comp && comp.bottleneck) return comp.bottleneck;
      const sig = `${(comp && comp.id) || ''} ${(comp && comp.category) || ''} ${(comp && comp.label) || ''}`.toLowerCase();
      if (/mla/.test(sig)) return 'MLA 通过联合压缩大幅压低 Decode 阶段 KV 访存带宽，但在短上下文 Prefill 时需权衡矩阵吸收与显式展开的双路径开销。';
      if (/gqa|mqa|attn/.test(sig)) return '减少 KV 头数可线性压缩长序列缓存体积，但过度压缩会损失多头检索多样性并放大长程召回退化。';
      if (/moe|router|expert/.test(sig)) return '稀疏路由把单 Token FLOPs 与总参数解耦，但高并发 EP 通信、专家负载均衡与 All-to-All 尾延迟成为集群关键瓶颈。';
      if (/norm|rms/.test(sig)) return 'Pre-RMSNorm 省去均值平移并稳定深层残差梯度，但在超大规模训练中仍需关注 QK-Norm 与激活值离群点。';
      if (/rope|pos/.test(sig)) return '旋转位置编码具备天然相对位置衰减，但在外推至 128K–1M 时需结合 YaRN / NTK 频率缩放避免高频失真。';
      if (/head|mtp/.test(sig)) return '词表投影在高并发下占据显著 Logits 显存，多 Token 预测（MTP）在训练期提升表征密度并在推理期提供无损投机加速。';
      return `在 ${(model && model.name) || '当前架构'} 中，该模块需在计算密度、HBM 访存带宽与长上下文显存占用之间保持精密权衡。`;
    }

    function pulseActiveArchSelection(scrollIntoView) {
      const detailEl = rightPane.querySelector('[data-slot="wb-comp-detail"]');
      const activeSvgNode = rightPane.querySelector('[data-slot="wb-arch-topology"] .sqx-viz-node.is-active');
      const activeCompCard = rightPane.querySelector('.sqx-dt-comp-card.is-selected');
      if (activeSvgNode) {
        activeSvgNode.classList.remove('is-pulse');
        void activeSvgNode.getBoundingClientRect();
        activeSvgNode.classList.add('is-pulse');
        setTimeout(() => {
          if (activeSvgNode && document.body.contains(activeSvgNode)) activeSvgNode.classList.remove('is-pulse');
        }, 680);
      }
      if (activeCompCard) {
        activeCompCard.classList.remove('is-pulse');
        void activeCompCard.offsetWidth;
        activeCompCard.classList.add('is-pulse');
        setTimeout(() => {
          if (activeCompCard && document.body.contains(activeCompCard)) activeCompCard.classList.remove('is-pulse');
        }, 680);
      }
      if (detailEl) {
        detailEl.classList.remove('is-viz-flash');
        void detailEl.offsetWidth;
        detailEl.classList.add('is-viz-flash');
        setTimeout(() => {
          if (detailEl && document.body.contains(detailEl)) detailEl.classList.remove('is-viz-flash');
        }, 680);
        if (scrollIntoView && typeof detailEl.scrollIntoView === 'function') {
          detailEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }

    function renderModelComponentsDetail() {
      const model = getModelSafe(st.modelKey);
      const comps = getModelComponentsSafe(model);
      if (comps.length && !comps.some((c) => c.id === st.selectedCompId)) {
        const preferred = comps.find((c) => /attn|mla|gqa/.test(c.id)) || comps[0];
        st.selectedCompId = preferred.id;
      }
      const activeComp = comps.find((c) => c.id === st.selectedCompId) || comps[0] || null;
      const hex = model.companyHex || '#0071e3';
      const prog = getProgressSafe();
      const savedNote = (prog.notes && prog.notes[model.key]) || '';

      let bodyHtml = '';

      if (st.compareMode) {
        const modelB = getModelSafe(st.compareModelKey);
        const estA = getVramSafe(model.key);
        const estB = getVramSafe(modelB.key);
        const compsB = getModelComponentsSafe(modelB);
        const benchA = benchmarkByKey[model.key] || null;
        const benchB = benchmarkByKey[modelB.key] || null;
        const aLessKv = model.kvKiB > 0 && modelB.kvKiB > 0 && model.kvKiB < modelB.kvKiB;
        const bLessKv = model.kvKiB > 0 && modelB.kvKiB > 0 && modelB.kvKiB < model.kvKiB;
        const aLessVram = estA.totalGiB > 0 && estB.totalGiB > 0 && estA.totalGiB < estB.totalGiB;
        const bLessVram = estA.totalGiB > 0 && estB.totalGiB > 0 && estB.totalGiB < estA.totalGiB;

        bodyHtml = `
          <div class="sqx-dt-card" style="margin-bottom:14px;">
            <div class="sqx-dt-section-label">选择对比模型 B（全库 ${allModels.length || 154} 台）</div>
            <select class="sqx-dt-cmp-select" data-cmp-select>
              ${allModels
                .map(
                  (m) => `<option value="${esc(m.key)}"${m.key === modelB.key ? ' selected' : ''}>${esc(m.name)} (${esc(m.company || '')} · ${esc(m.total || '闭源')})</option>`
                )
                .join('')}
            </select>
            <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;">
              ${flagships
                .filter((f) => f.key !== model.key)
                .slice(0, 5)
                .map(
                  (f) => `<button type="button" class="sqx-dt-flag-chip${f.key === modelB.key ? ' is-active' : ''}" data-cmp-quick="${esc(f.key)}">${esc(f.name)}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="sqx-dt-card">
            <div class="sqx-dt-section-label">架构规格与核心指标对照</div>
            <div class="sqx-dt-table-scroll">
              <table class="sqx-dt-cmp-table">
                <thead>
                  <tr>
                    <th style="width:92px;">维度</th>
                    <th><span class="sqx-dt-dot" style="display:inline-block;background:${esc(hex)};margin-right:5px;"></span>${esc(model.name)}</th>
                    <th><span class="sqx-dt-dot" style="display:inline-block;background:${esc(modelB.companyHex || '#7048d6')};margin-right:5px;"></span>${esc(modelB.name)}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td style="color:var(--n-ink-3);">总参 / 激活</td><td class="font-mono">${esc(model.total || '—')} / ${esc(model.active || '—')}</td><td class="font-mono">${esc(modelB.total || '—')} / ${esc(modelB.active || '—')}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">解码器范式</td><td>${esc(model.decoderZh || model.decoder || '—')}</td><td>${esc(modelB.decoderZh || modelB.decoder || '—')}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">注意力机制</td><td>${esc(model.attention || '—')}</td><td>${esc(modelB.attention || '—')}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">层混合拓扑</td><td>${esc(model.layerMix || '—')}</td><td>${esc(modelB.layerMix || '—')}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">单 Token KV</td><td class="font-mono">${esc(model.kv || '—')}${aLessKv ? '<span class="sqx-dt-win-tag">更省</span>' : ''}</td><td class="font-mono">${esc(modelB.kv || '—')}${bLessKv ? '<span class="sqx-dt-win-tag">更省</span>' : ''}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">上下文窗口</td><td class="font-mono">${esc(formatModelCtx(model))}</td><td class="font-mono">${esc(formatModelCtx(modelB))}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">ECI 综合分</td><td class="font-mono">${benchA && benchA.eci != null ? fmtNum(benchA.eci, 1) : '—'}</td><td class="font-mono">${benchB && benchB.eci != null ? fmtNum(benchB.eci, 1) : '—'}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">预估显存 (FP8)</td><td class="font-mono">${estA.totalGiB > 0 ? fmtNum(estA.totalGiB, 1) + ' GiB' : '未公开'}${aLessVram ? '<span class="sqx-dt-win-tag">更轻</span>' : ''}</td><td class="font-mono">${estB.totalGiB > 0 ? fmtNum(estB.totalGiB, 1) + ' GiB' : '未公开'}${bLessVram ? '<span class="sqx-dt-win-tag">更轻</span>' : ''}</td></tr>
                  <tr><td style="color:var(--n-ink-3);">解剖组件数</td><td class="font-mono">${comps.length} 个组件</td><td class="font-mono">${compsB.length} 个组件</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        `;
      } else {
        const activeBlockId = activeComp ? activeComp.id : st.selectedCompId;
        bodyHtml = `
          <div class="sqx-dt-viz-card sqx-dt-arch-viz" style="margin-bottom:14px;" data-slot="wb-arch-topology">
            <div class="sqx-dt-viz-head">
              <div style="display:flex;align-items:center;gap:7px;min-width:0;">
                <span class="sqx-dt-dot" style="background:${esc(hex)};"></span>
                <span class="sqx-dt-viz-title">前向微架构交互拓扑 · ${esc(model.attention || model.decoderZh || 'Transformer')}</span>
              </div>
              <span class="sqx-dt-flow-hint">点击拓扑节点高亮下方组件与方程</span>
            </div>
            <div class="sqx-dt-viz-stage">${renderArchTopologySafe(model, activeBlockId, comps)}</div>
          </div>

          <div class="sqx-dt-kpi-grid" style="margin-bottom:14px;">
            <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">总参数量</div><div class="sqx-dt-kpi-val">${esc(model.total || '—')}</div></div>
            <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">单 Token 激活</div><div class="sqx-dt-kpi-val">${esc(model.active || '—')}</div></div>
            <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">上下文窗口</div><div class="sqx-dt-kpi-val">${esc(formatModelCtx(model))}</div></div>
            <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">单 Token KV</div><div class="sqx-dt-kpi-val">${esc(model.kv || '—')}</div></div>
          </div>

          ${model.summary ? `<p class="sqx-dt-model-summary" style="margin-bottom:14px;">${renderMathInline(model.summary)}</p>` : ''}

          <div class="sqx-dt-flow-head" style="margin-top:0;">
            <span class="sqx-dt-section-label" style="margin:0;">细粒度微架构组件解剖 (${comps.length} 块)</span>
            <span class="sqx-dt-flow-hint">点击任意组件查看张量规格、公式与瓶颈</span>
          </div>

          <div class="sqx-dt-comp-grid">
            ${comps
              .map((c, idx) => {
                const isSel = activeComp && c.id === activeComp.id;
                return `
                  <button type="button" class="sqx-dt-comp-card sqx-dt-block-card${isSel ? ' is-selected' : ''}" style="--blk-accent:${esc(hex)};" data-wb-comp="${esc(c.id)}" data-block-id="${esc(c.id)}">
                    <span class="sqx-dt-comp-idx">${String(idx + 1).padStart(2, '0')}</span>
                    <div style="min-width:0;">
                      <div class="sqx-dt-comp-name">${esc(c.label)}</div>
                      <div class="sqx-dt-comp-cat">${esc(c.categoryLabel)}</div>
                    </div>
                  </button>`;
              })
              .join('')}
          </div>

          ${activeComp ? (() => {
            const flowPlate = deriveComponentFlowPlate(activeComp, model);
            const tradeoffText = getComponentTradeoffText(activeComp, model);
            return `
            <div class="sqx-dt-comp-detail" data-slot="wb-comp-detail">
              <div class="sqx-dt-comp-detail-head">
                <div style="min-width:0;">
                  <span class="sqx-dt-spot-badge">${esc(activeComp.categoryLabel)}</span>
                  <h3 class="sqx-dt-comp-detail-title">${esc(activeComp.label)}</h3>
                </div>
                ${activeComp.arenaSlug ? `
                  <button type="button" class="sqx-dt-btn sqx-dt-btn-accent" data-jump-op="${esc(activeComp.arenaSlug)}" title="直达算子手撕台：${esc(activeComp.arenaTitle || activeComp.arenaSlug)}">
                    手撕 ${esc(getArenaShortLabel(activeComp.arenaSlug, activeComp.arenaTitle))} →
                  </button>
                ` : ''}
              </div>

              ${flowPlate ? `
                <div class="sqx-dt-flow-plate" aria-label="张量流规格铭牌">
                  <div class="sqx-dt-flow-plate-head">
                    <span class="font-mono">TENSOR FLOW SPECIFICATION</span>
                    <span class="font-mono">Input → Transform → Output</span>
                  </div>
                  <div class="sqx-dt-flow-stages">
                    <div class="sqx-dt-flow-stage">
                      <span class="sqx-dt-flow-stage-k font-mono">INPUT</span>
                      <span class="sqx-dt-flow-stage-v font-mono">${renderMathInline(flowPlate.input)}</span>
                    </div>
                    <span class="sqx-dt-flow-arrow" aria-hidden="true">→</span>
                    <div class="sqx-dt-flow-stage is-mid">
                      <span class="sqx-dt-flow-stage-k font-mono">TRANSFORM</span>
                      <span class="sqx-dt-flow-stage-v">${renderMathInline(flowPlate.transform)}</span>
                    </div>
                    <span class="sqx-dt-flow-arrow" aria-hidden="true">→</span>
                    <div class="sqx-dt-flow-stage is-out">
                      <span class="sqx-dt-flow-stage-k font-mono">OUTPUT</span>
                      <span class="sqx-dt-flow-stage-v font-mono">${renderMathInline(flowPlate.output)}</span>
                    </div>
                  </div>
                </div>
              ` : ''}

              ${activeComp.summary ? `<div class="sqx-dt-prose" style="margin-bottom:10px;">${renderParagraphs(activeComp.summary)}</div>` : ''}

              ${activeComp.formula ? `
                <div class="sqx-dt-section-label">核心数学方程</div>
                <div class="sqx-dt-formula-box" style="margin-bottom:12px;">${renderMathBlock(activeComp.formula)}</div>
              ` : ''}

              ${activeComp.specs.length ? `
                <div class="sqx-dt-section-label">张量形状与硬件规格</div>
                <div class="sqx-dt-specs-grid">
                  ${activeComp.specs
                    .map(
                      (sp) => `
                      <div class="sqx-dt-spec-kv">
                        <div class="sqx-dt-spec-k">${renderMathInline(sp.k)}</div>
                        <div class="sqx-dt-spec-v">${renderMathInline(sp.v)}</div>
                      </div>`
                    )
                    .join('')}
                </div>
              ` : ''}

              <div class="sqx-dt-bottleneck sqx-dt-tradeoff-plate">
                <div class="sqx-dt-tradeoff-head">
                  <span class="sqx-dt-section-label" style="margin:0;color:var(--dt-gold, var(--n-amber));">工程权衡与硬件瓶颈</span>
                  <span class="font-mono" style="font-size:9.5px;color:var(--n-ink-4);">ENGINEERING TRADE-OFF</span>
                </div>
                <div style="font-size:12px;line-height:1.65;color:var(--n-ink-2);">${renderMathInline(tradeoffText)}</div>
              </div>
            </div>`;
          })() : ''}

          <div class="sqx-dt-card" style="margin-top:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;">
              <span class="sqx-dt-section-label" style="margin:0;">个人离线研读笔记（${esc(model.name)}）</span>
              <span class="sqx-dt-note-status" data-slot="note-status">${esc(st.noteSavedLabel)}</span>
            </div>
            <textarea class="sqx-dt-notes-area" style="min-height:76px;" data-wb-note placeholder="记录你对 ${esc(model.name)} 的微架构要点、实测显存与面试备忘…">${esc(savedNote)}</textarea>
          </div>
        `;
      }

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);flex-wrap:wrap;">
          <div style="min-width:0;display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="sqx-dt-dot" style="background:${esc(hex)};"></span>
            <span class="sqx-dt-editorial-title" style="font-size:16px;font-weight:700;color:var(--n-ink-1);">${esc(model.name)}</span>
            <span class="sqx-dt-co-badge">${esc(model.company || '')}</span>
            ${model.date ? `<span class="font-mono" style="font-size:11px;color:var(--n-ink-3);">${esc(model.date)}</span>` : ''}
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button type="button" class="sqx-dt-tool-btn${st.compareMode ? ' is-active' : ''}" data-wb-compare-toggle>
              ${ICONS.compare}
              <span>${st.compareMode ? '退出对比' : '对比模式'}</span>
            </button>
            <button type="button" class="sqx-dt-tool-btn" data-action="goto-vram" style="color:var(--n-accent);">显存演算 →</button>
          </div>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll">${bodyHtml}</div>
      `;

      const cmpSelect = rightPane.querySelector('[data-cmp-select]');
      if (cmpSelect) {
        cmpSelect.addEventListener('change', () => {
          st.compareModelKey = cmpSelect.value;
          haptic('tick');
          renderModelComponentsDetail();
        });
      }

      const noteEl = rightPane.querySelector('[data-wb-note]');
      if (noteEl) {
        const persistNote = () => {
          if (typeof api.saveNote === 'function') api.saveNote(model.key, noteEl.value);
          const now = new Date();
          st.noteSavedLabel = `已离线保存 ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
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
    }

    /* --- Mode 6: 五层深潜专论 (5 篇 · 15 道手算核验) --- */
    function renderDeepModules() {
      const activeMod = deepModules.find((m) => m.id === st.deepModId) || deepModules[0] || null;
      if (activeMod) st.deepModId = activeMod.id;
      const totalExams = deepModules.reduce((acc, m) => acc + (Array.isArray(m.exam) ? m.exam.length : 0), 0);
      const totalPassed = deepModules.reduce(
        (acc, m) => acc + (Array.isArray(m.exam) ? m.exam.filter((q) => st.modExamAnswers[q.id] && st.modExamAnswers[q.id].ok).length : 0),
        0
      );

      leftPane.innerHTML = `
        <div class="sqx-dt-wb-controls">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">五层深潜专论 (${deepModules.length || 5} 篇)</span>
            <span class="sqx-dt-pill font-mono">核验 ${totalPassed}/${totalExams || 15}</span>
          </div>
          <div style="font-size:11.5px;color:var(--n-ink-3);line-height:1.45;">
            研究生级张量流、数学推导、方案对照、生产源码与手算核验
          </div>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll" style="padding:12px 14px 20px;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${deepModules
              .map((mod) => {
                const isAct = activeMod && mod.id === activeMod.id;
                const exams = Array.isArray(mod.exam) ? mod.exam : [];
                const passed = exams.filter((q) => st.modExamAnswers[q.id] && st.modExamAnswers[q.id].ok).length;
                return `
                  <button type="button" class="sqx-dt-mod-row${isAct ? ' is-active' : ''}" style="--mod-accent:${esc(mod.accent || '#7048d6')};" data-deep-mod-pick="${esc(mod.id)}">
                    <div class="sqx-dt-mod-row-top">
                      <span class="sqx-dt-mod-no">${esc(mod.no || '')} · ${esc(mod.badge || '')}</span>
                      <span class="font-mono" style="font-size:10.5px;color:${passed === exams.length && exams.length ? 'var(--n-green)' : 'var(--n-ink-3)'};">核验 ${passed}/${exams.length}</span>
                    </div>
                    <div class="sqx-dt-mod-row-title">${renderMathInline(mod.title || '')}</div>
                    <div class="sqx-dt-mod-row-meta">
                      <span>${esc(mod.configModel || '')}</span>
                      <span>${esc(mod.readMins || 20)} min</span>
                    </div>
                  </button>`;
              })
              .join('')}
          </div>
        </div>
      `;
      hydrateSlidingSegs(leftPane);

      if (!activeMod) {
        rightPane.innerHTML = '<div style="padding:32px;color:var(--n-ink-3);">暂无五层深潜专论数据</div>';
        return;
      }

      const specs = Array.isArray(activeMod.configSpecs) ? activeMod.configSpecs : [];
      const tFlow = Array.isArray(activeMod.tensorFlow) ? activeMod.tensorFlow : [];
      const derivs = Array.isArray(activeMod.derivations) ? activeMod.derivations : [];
      const cmp = activeMod.compareTable || null;
      const codeNotes = Array.isArray(activeMod.codeNotes) ? activeMod.codeNotes : [];
      const exams = Array.isArray(activeMod.exam) ? activeMod.exam : [];
      const examPassed = exams.filter((q) => st.modExamAnswers[q.id] && st.modExamAnswers[q.id].ok).length;

      let tabHtml = '';
      if (st.deepModTab === 'theory') {
        tabHtml = `
          ${specs.length ? `
            <div class="sqx-dt-section-label">基准模型核心参数 (${esc(activeMod.configModel || '')})</div>
            <div class="sqx-dt-specs-grid" style="margin-bottom:16px;">
              ${specs
                .map(
                  (sp) => `
                  <div class="sqx-dt-spec-kv">
                    <div class="sqx-dt-spec-k">${renderMathInline(sp.k || '')}</div>
                    <div class="sqx-dt-spec-v">${renderMathInline(sp.v || '')}</div>
                    ${sp.note ? `<div class="sqx-dt-spec-note">${renderMathInline(sp.note)}</div>` : ''}
                  </div>`
                )
                .join('')}
            </div>
          ` : ''}

          ${tFlow.length ? `
            <div class="sqx-dt-section-label">前向张量流与形状演进 (${tFlow.length} 步)</div>
            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px;">
              ${tFlow
                .map(
                  (tf) => `
                  <div class="sqx-dt-tflow-step">
                    <div class="sqx-dt-tflow-head">
                      <span class="sqx-dt-spot-badge">${esc(tf.step || '')}</span>
                      <span class="font-mono" style="font-size:11px;color:var(--n-ink-3);">${renderMathInline(tf.shape || '')}</span>
                    </div>
                    ${tf.op ? `<div class="sqx-dt-formula-box" style="margin:6px 0;">${renderMathBlock(tf.op)}</div>` : ''}
                    ${tf.note ? `<div style="font-size:12px;line-height:1.58;color:var(--n-ink-2);">${renderMathInline(tf.note)}</div>` : ''}
                  </div>`
                )
                .join('')}
            </div>
          ` : ''}

          ${derivs.length ? `
            <div class="sqx-dt-section-label">逐步数学推导 (${derivs.length} 步)</div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${derivs
                .map(
                  (dv) => `
                  <div class="sqx-dt-deriv-card">
                    <div class="sqx-dt-deriv-head">
                      <span class="font-mono" style="font-size:10.5px;font-weight:700;color:var(--n-accent);">${esc(dv.no || '')}</span>
                      <span style="font-size:13.5px;font-weight:650;color:var(--n-ink-1);">${renderMathInline(dv.title || '')}</span>
                    </div>
                    ${dv.formula ? `<div class="sqx-dt-formula-box">${renderMathBlock(dv.formula)}</div>` : ''}
                    <div class="sqx-dt-prose">${renderParagraphs(dv.explain || '')}</div>
                  </div>`
                )
                .join('')}
            </div>
          ` : ''}
        `;
      } else if (st.deepModTab === 'compare') {
        tabHtml = cmp && Array.isArray(cmp.headers)
          ? `
            <div class="sqx-dt-card">
              ${cmp.caption ? `<p style="margin:0 0 12px;font-size:12.5px;line-height:1.58;color:var(--n-ink-2);">${renderMathInline(cmp.caption)}</p>` : ''}
              <div class="sqx-dt-table-scroll">
                <table class="sqx-dt-compare-table">
                  <thead>
                    <tr>${cmp.headers.map((h) => `<th>${renderMathInline(h)}</th>`).join('')}</tr>
                  </thead>
                  <tbody>
                    ${(cmp.rows || [])
                      .map(
                        (row) => `<tr>${row.map((cell, ci) => `<td class="${ci === 0 ? 'is-lead' : ''}">${renderMathInline(cell)}</td>`).join('')}</tr>`
                      )
                      .join('')}
                  </tbody>
                </table>
              </div>
            </div>`
          : '<div class="sqx-dt-card" style="color:var(--n-ink-3);">本篇暂无方案对照表。</div>';
      } else if (st.deepModTab === 'code') {
        tabHtml = `
          <div class="sqx-dt-code-frame">
            <div class="sqx-dt-editor-bar">
              <span class="sqx-dt-editor-title">${esc(activeMod.codeTitle || '核心实现参考')}</span>
              <button type="button" class="sqx-dt-dark-btn" data-mod-copy-code>复制源码</button>
            </div>
            <pre class="sqx-dt-code-readonly sqx-dt-scroll"><code>${highlightPython(activeMod.code || '')}</code></pre>
          </div>
          ${codeNotes.length ? `
            <div class="sqx-dt-card" style="margin-top:14px;">
              <div class="sqx-dt-section-label">生产内核实现要点 (${codeNotes.length})</div>
              <ol class="sqx-dt-outline-list">
                ${codeNotes.map((n) => `<li>${renderMathInline(n)}</li>`).join('')}
              </ol>
            </div>
          ` : ''}
        `;
      } else {
        /* 手算核验 (3 题/篇) */
        tabHtml = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">
            <span style="font-size:12.5px;color:var(--n-ink-2);">本篇共 ${exams.length} 道核验题（含数值容差手算与代码排错）</span>
            <span class="sqx-dt-status-chip ${examPassed === exams.length && exams.length ? 'is-ok' : 'is-multi'}">已答对 ${examPassed} / ${exams.length}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${exams
              .map((q, idx) => {
                const ans = st.modExamAnswers[q.id] || null;
                const showHint = Boolean(st.modExamHints[q.id]);
                if (q.type === 'number') {
                  return `
                    <div class="sqx-dt-exam-card">
                      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                        <span class="sqx-dt-spot-badge">Q${idx + 1} · ${esc(q.tag || '手算核验')}</span>
                        ${ans && ans.submitted ? `<span class="sqx-dt-status-chip ${ans.ok ? 'is-ok' : 'is-heavy'}">${ans.ok ? '核验通过' : '数值偏差'}</span>` : ''}
                      </div>
                      <div class="sqx-dt-prose" style="margin-bottom:10px;">${renderParagraphs(q.prompt || '')}</div>
                      <div class="sqx-dt-num-row">
                        <input type="number" step="any" class="sqx-dt-num-input" data-mod-num-input="${esc(q.id)}" value="${ans ? esc(ans.val) : ''}" placeholder="输入计算结果…" />
                        ${q.unit ? `<span class="font-mono" style="font-size:12px;color:var(--n-ink-3);">${esc(q.unit)}</span>` : ''}
                        <button type="button" class="sqx-dt-btn sqx-dt-btn-primary" data-mod-num-submit="${esc(q.id)}">核验答案</button>
                        ${q.hint ? `<button type="button" class="sqx-dt-btn" data-mod-hint-toggle="${esc(q.id)}">${showHint ? '隐藏提示' : '查看提示'}</button>` : ''}
                      </div>
                      ${showHint && q.hint ? `<div class="sqx-dt-hint-item" style="margin-top:8px;margin-bottom:0;">${renderMathInline(q.hint)}</div>` : ''}
                      ${ans && ans.submitted ? `
                        <div class="sqx-dt-exam-verdict ${ans.ok ? 'is-ok' : 'is-fail'}">
                          <strong>${ans.ok ? '✓ 核验通过！' : `✕ 你的输入 ${esc(ans.val)} ${esc(q.unit || '')}，参考值约为 ${esc(q.answer)} ${esc(q.unit || '')}（容差 ±${esc(q.tolerance || 0.1)}）`}</strong>
                          <div style="margin-top:5px;">${renderMathInline(q.explain || '')}</div>
                        </div>
                      ` : ''}
                    </div>`;
                }
                const opts = Array.isArray(q.opts) ? q.opts : [];
                return `
                  <div class="sqx-dt-exam-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                      <span class="sqx-dt-spot-badge">Q${idx + 1} · ${esc(q.tag || '选择判断')}</span>
                      ${ans && ans.submitted ? `<span class="sqx-dt-status-chip ${ans.ok ? 'is-ok' : 'is-heavy'}">${ans.ok ? '答对' : '答错'}</span>` : ''}
                    </div>
                    ${q.codeSnippet ? `<pre class="sqx-dt-code-snippet"><code>${highlightPython(q.codeSnippet)}</code></pre>` : ''}
                    <div class="sqx-dt-prose" style="margin-bottom:10px;">${renderParagraphs(q.prompt || '')}</div>
                    <div class="sqx-dt-fc-choices" style="margin-top:0;">
                      ${opts
                        .map((opt, oi) => {
                          const ltr = String.fromCharCode(65 + oi);
                          const isPicked = ans && ans.val === oi;
                          const isRight = ans && ans.submitted && oi === q.a;
                          const isWrong = ans && ans.submitted && isPicked && oi !== q.a;
                          return `
                            <button type="button" class="sqx-dt-fc-choice${isRight ? ' is-correct' : ''}${isWrong ? ' is-wrong' : ''}${isPicked && !ans.submitted ? ' is-picked' : ''}" data-mod-mcq="${esc(q.id)}" data-mod-mcq-idx="${oi}">
                              <span class="font-mono" style="font-weight:700;color:var(--n-accent);">${ltr}.</span>
                              <span>${renderMathInline(opt)}</span>
                            </button>`;
                        })
                        .join('')}
                    </div>
                    ${ans && ans.submitted ? `
                      <div class="sqx-dt-exam-verdict ${ans.ok ? 'is-ok' : 'is-fail'}">
                        <strong>${ans.ok ? '✓ 精准命中正解' : `✕ 正确选项为 ${String.fromCharCode(65 + (q.a || 0))}`}</strong>
                        <div style="margin-top:5px;">${renderMathInline(q.explain || '')}</div>
                      </div>
                    ` : ''}
                  </div>`;
              })
              .join('')}
          </div>
        `;
      }

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);flex-direction:column;align-items:stretch;gap:9px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div style="min-width:0;">
              <div style="font-size:11px;font-weight:650;color:${esc(activeMod.accent || 'var(--n-accent)')};letter-spacing:0.03em;">${esc(activeMod.no || '')} · ${esc(activeMod.badge || '')} · ${esc(activeMod.configModel || '')}</div>
              <h2 class="sqx-dt-editorial-title" style="margin:3px 0 0;font-size:17.5px;font-weight:700;color:var(--n-ink-1);line-height:1.34;">${renderMathInline(activeMod.title || '')}</h2>
            </div>
            <span class="sqx-dt-pill font-mono">${esc(activeMod.readMins || 20)} min</span>
          </div>
          <div class="sqx-dt-seg" data-seg-id="deep-mod-tab" role="tablist">
            <button type="button" class="sqx-dt-seg-btn${st.deepModTab === 'theory' ? ' is-active' : ''}" data-deep-mod-tab="theory">原理与推导</button>
            <button type="button" class="sqx-dt-seg-btn${st.deepModTab === 'compare' ? ' is-active' : ''}" data-deep-mod-tab="compare">方案对照</button>
            <button type="button" class="sqx-dt-seg-btn${st.deepModTab === 'code' ? ' is-active' : ''}" data-deep-mod-tab="code">核心源码</button>
            <button type="button" class="sqx-dt-seg-btn${st.deepModTab === 'exam' ? ' is-active' : ''}" data-deep-mod-tab="exam">手算核验 (${examPassed}/${exams.length})</button>
          </div>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll">
          ${activeMod.subtitle ? `<p class="sqx-dt-model-summary" style="margin-bottom:14px;">${renderMathInline(activeMod.subtitle)}</p>` : ''}
          ${tabHtml}
        </div>
      `;
      hydrateSlidingSegs(rightPane);
    }

    /* --- Sub-tab C: 排障沙盘 (6 案 · 18 步) --- */
    function getSandboxScore(cs) {
      const steps = Array.isArray(cs.steps) ? cs.steps : [];
      let total = 0;
      let answered = 0;
      steps.forEach((step, idx) => {
        const rec = st.sandboxSteps[`${cs.id}:${idx}`];
        if (rec && rec.firstOptKey) {
          answered += 1;
          const opt = (step.opts || []).find((o) => o.key === rec.firstOptKey);
          if (opt) total += Number(opt.score) || 0;
        }
      });
      const calcRec = st.sandboxCalc[cs.id];
      const calcPts = cs.calcGate && calcRec && calcRec.ok ? (Number(cs.calcGate.points) || 30) : 0;
      return { total, maxStepsScore: steps.length * 100, answered, totalSteps: steps.length, calcPts };
    }

    function renderSandboxes() {
      const activeCase = caseSandboxes.find((c) => c.id === st.sandboxId) || caseSandboxes[0] || null;
      if (activeCase) st.sandboxId = activeCase.id;
      const doneCases = caseSandboxes.filter((cs) => {
        const sc = getSandboxScore(cs);
        return sc.totalSteps > 0 && sc.answered === sc.totalSteps;
      }).length;

      leftPane.innerHTML = `
        <div class="sqx-dt-wb-controls">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">生产排障沙盘 (${caseSandboxes.length || 6} 案)</span>
            <span class="sqx-dt-pill font-mono">已通关 ${doneCases}/${caseSandboxes.length || 6}</span>
          </div>
          <div style="font-size:11.5px;color:var(--n-ink-3);line-height:1.45;">
            线上告警取证终端、手算验算关与首答锁分三步排障决策
          </div>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll" style="padding:12px 14px 20px;">
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${caseSandboxes
              .map((cs) => {
                const isAct = activeCase && cs.id === activeCase.id;
                const sc = getSandboxScore(cs);
                const statusTxt =
                  sc.answered === sc.totalSteps && sc.totalSteps > 0
                    ? `已完成 · ${sc.total + sc.calcPts} 分`
                    : sc.answered > 0
                      ? `进度 ${sc.answered}/${sc.totalSteps}`
                      : `${cs.estMins || 10} min`;
                return `
                  <button type="button" class="sqx-dt-mod-row${isAct ? ' is-active' : ''}" style="--mod-accent:${esc(cs.accent || '#c62b38')};" data-sb-pick="${esc(cs.id)}">
                    <div class="sqx-dt-mod-row-top">
                      <span class="sqx-dt-mod-no">#${esc(cs.no || '')} · ${esc(cs.domain || '排障')}</span>
                      <span class="font-mono" style="font-size:10.5px;color:${sc.answered === sc.totalSteps && sc.totalSteps ? 'var(--n-green)' : 'var(--n-ink-3)'};">${esc(statusTxt)}</span>
                    </div>
                    <div class="sqx-dt-mod-row-title">${renderMathInline(cs.title || '')}</div>
                    <div class="sqx-dt-mod-row-meta">
                      <span>${esc(cs.roleTarget || '')}</span>
                      <span>${(cs.diagnosticCommands || []).length} 条终端命令</span>
                    </div>
                  </button>`;
              })
              .join('')}
          </div>
        </div>
      `;
      hydrateSlidingSegs(leftPane);

      if (!activeCase) {
        rightPane.innerHTML = '<div style="padding:32px;color:var(--n-ink-3);">暂无排障沙盘数据</div>';
        return;
      }

      const telemetry = Array.isArray(activeCase.telemetry) ? activeCase.telemetry : [];
      const cmds = Array.isArray(activeCase.diagnosticCommands) ? activeCase.diagnosticCommands : [];
      const executedIds = st.sandboxLogs[activeCase.id] || [];
      const calcGate = activeCase.calcGate || null;
      const calcRec = st.sandboxCalc[activeCase.id] || { val: '', submitted: false, ok: false, showHint: false };
      const steps = Array.isArray(activeCase.steps) ? activeCase.steps : [];
      const checklist = Array.isArray(activeCase.checklist) ? activeCase.checklist : [];
      const sc = getSandboxScore(activeCase);

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);flex-wrap:wrap;">
          <div style="min-width:0;flex:1;">
            <div style="font-size:11px;font-weight:650;color:${esc(activeCase.accent || 'var(--n-red)')};">案例 #${esc(activeCase.no || '')} · ${esc(activeCase.domain || '')} · ${esc(activeCase.roleTarget || '')}</div>
            <h2 class="sqx-dt-editorial-title" style="margin:3px 0 0;font-size:17px;font-weight:700;color:var(--n-ink-1);">${renderMathInline(activeCase.title || '')}</h2>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="sqx-dt-status-chip ${sc.answered === sc.totalSteps ? 'is-ok' : 'is-multi'}">首答得分 ${sc.total + sc.calcPts}</span>
            <button type="button" class="sqx-dt-tool-btn" data-sb-reset="${esc(activeCase.id)}">重置本案</button>
          </div>
        </div>

        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-card" style="margin-bottom:14px;">
            <div class="sqx-dt-section-label">故障背景与现场告警</div>
            <div class="sqx-dt-prose" style="margin-bottom:12px;">${renderParagraphs(activeCase.brief || '')}</div>
            ${telemetry.length ? `
              <div class="sqx-dt-telem-grid">
                ${telemetry
                  .map(
                    (t) => `
                    <div class="sqx-dt-telem-cell">
                      <div class="sqx-dt-spec-k">${esc(t.k || '')}</div>
                      <div class="sqx-dt-spec-v">${esc(t.v || '')}</div>
                    </div>`
                  )
                  .join('')}
              </div>
            ` : ''}
          </div>

          ${activeCase.logSnippet ? `
            <div class="sqx-dt-log-box" style="margin-bottom:14px;">
              <div class="sqx-dt-editor-bar">
                <span class="sqx-dt-editor-title">production-incident.log · 原始线上日志</span>
              </div>
              <pre class="sqx-dt-log-pre sqx-dt-scroll">${esc(activeCase.logSnippet)}</pre>
            </div>
          ` : ''}

          ${cmds.length ? `
            <div class="sqx-dt-card" style="margin-bottom:14px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                <span class="sqx-dt-section-label" style="margin:0;">交互式诊断终端（点击执行取证命令）</span>
                <span class="font-mono" style="font-size:11px;color:var(--n-ink-3);">已执行 ${executedIds.length}/${cmds.length}</span>
              </div>
              <div class="sqx-dt-term-cmds">
                ${cmds
                  .map((c) => {
                    const ran = executedIds.indexOf(c.id) !== -1;
                    return `
                      <button type="button" class="sqx-dt-term-cmd-btn${ran ? ' is-ran' : ''}" data-sb-cmd="${esc(c.id)}">
                        <span class="font-mono" style="color:var(--n-accent);">${ran ? '✓' : '$'} ${esc(c.cmd || '')}</span>
                        <span class="sqx-dt-term-cmd-lbl">${esc(c.label || '')}</span>
                      </button>`;
                  })
                  .join('')}
              </div>
              ${executedIds.length ? `
                <div class="sqx-dt-term-out sqx-dt-scroll">
                  ${executedIds
                    .map((cid) => {
                      const c = cmds.find((x) => x.id === cid);
                      if (!c) return '';
                      return `
                        <div class="sqx-dt-term-entry">
                          <div class="sqx-dt-term-prompt">$ ${esc(c.cmd)}</div>
                          <pre class="sqx-dt-term-body">${esc(c.output || '')}</pre>
                          ${c.summary ? `<div class="sqx-dt-term-sum">线索摘要：${renderMathInline(c.summary)}</div>` : ''}
                        </div>`;
                    })
                    .join('')}
                </div>
              ` : '<div class="sqx-dt-term-empty">点击上方诊断命令，在沙盘终端中实时采集显存、路由或性能剖析证据。</div>'}
            </div>
          ` : ''}

          ${calcGate ? `
            <div class="sqx-dt-calc-gate" style="margin-bottom:14px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                <span class="sqx-dt-spot-badge">${esc(calcGate.title || '手算验算关')}</span>
                <span class="sqx-dt-pill font-mono">+${esc(calcGate.points || 30)} 分</span>
              </div>
              <div class="sqx-dt-prose" style="margin-bottom:10px;">${renderParagraphs(calcGate.prompt || '')}</div>
              <div class="sqx-dt-num-row">
                <input type="number" step="any" class="sqx-dt-num-input" data-sb-calc-input="${esc(activeCase.id)}" value="${esc(calcRec.val)}" placeholder="输入手算结果…" />
                ${calcGate.unit ? `<span class="font-mono" style="font-size:12px;color:var(--n-ink-3);">${esc(calcGate.unit)}</span>` : ''}
                <button type="button" class="sqx-dt-btn sqx-dt-btn-primary" data-sb-calc-submit="${esc(activeCase.id)}">提交验算</button>
                ${calcGate.hint ? `<button type="button" class="sqx-dt-btn" data-sb-calc-hint="${esc(activeCase.id)}">${calcRec.showHint ? '隐藏提示' : '推导提示'}</button>` : ''}
              </div>
              ${calcRec.showHint && calcGate.hint ? `<div class="sqx-dt-hint-item" style="margin-top:8px;margin-bottom:0;">${renderMathInline(calcGate.hint)}</div>` : ''}
              ${calcRec.submitted ? `
                <div class="sqx-dt-exam-verdict ${calcRec.ok ? 'is-ok' : 'is-fail'}">
                  <strong>${calcRec.ok ? `✓ 验算精准命中（+${calcGate.points || 30} 分）` : `✕ 参考值约 ${esc(calcGate.expected)} ${esc(calcGate.unit || '')}（容差 ±${esc(calcGate.tolerance || 0.5)}）`}</strong>
                  <div style="margin-top:5px;">${renderMathInline(calcGate.explain || '')}</div>
                </div>
              ` : ''}
            </div>
          ` : ''}

          <div class="sqx-dt-section-label">三步交互式排障决策（首答锁分，答后可对比其他分支后果）</div>
          <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:16px;">
            ${steps
              .map((step, sIdx) => {
                const sKey = `${activeCase.id}:${sIdx}`;
                const rec = st.sandboxSteps[sKey] || null;
                const opts = Array.isArray(step.opts) ? step.opts : [];
                const activeOpt = rec ? opts.find((o) => o.key === rec.viewOptKey) : null;
                const firstOpt = rec ? opts.find((o) => o.key === rec.firstOptKey) : null;
                return `
                  <div class="sqx-dt-step-card">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
                      <span class="sqx-dt-spot-badge">${esc(step.stepNo || `STEP 0${sIdx + 1}`)}</span>
                      ${firstOpt ? `<span class="sqx-dt-status-chip ${firstOpt.score >= 100 ? 'is-ok' : firstOpt.score > 0 ? 'is-multi' : 'is-heavy'}">首答锁定 ${firstOpt.score} 分 · ${esc(firstOpt.tag || '')}</span>` : ''}
                    </div>
                    ${step.situation ? `<p style="margin:0 0 6px;font-size:12px;line-height:1.58;color:var(--n-ink-3);">${renderMathInline(step.situation)}</p>` : ''}
                    <div style="font-size:13px;font-weight:650;color:var(--n-ink-1);margin-bottom:10px;">${renderMathInline(step.question || '')}</div>
                    <div style="display:flex;flex-direction:column;gap:7px;">
                      ${opts
                        .map((o) => {
                          const isViewing = rec && rec.viewOptKey === o.key;
                          const isFirst = rec && rec.firstOptKey === o.key;
                          const cls = rec
                            ? (o.score >= 100 ? 'is-best' : isViewing ? 'is-viewed' : '')
                            : '';
                          return `
                            <button type="button" class="sqx-dt-step-opt ${cls}${isViewing ? ' is-active' : ''}" data-sb-step="${sIdx}" data-sb-opt="${esc(o.key)}">
                              <span class="font-mono" style="font-weight:700;color:var(--n-accent);">${esc(o.key)}.</span>
                              <span style="flex:1;">${renderMathInline(o.label || '')}</span>
                              ${rec ? `<span class="font-mono" style="font-size:11px;font-weight:600;color:${o.score >= 100 ? 'var(--n-green)' : o.score > 0 ? 'var(--n-amber)' : 'var(--n-red)'};">${o.score}分${isFirst ? ' · 首选' : ''}</span>` : ''}
                            </button>`;
                        })
                        .join('')}
                    </div>
                    ${activeOpt ? `
                      <div class="sqx-dt-exam-verdict ${activeOpt.score >= 100 ? 'is-ok' : activeOpt.score > 0 ? 'is-warn' : 'is-fail'}" style="margin-top:10px;">
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                          <strong>分支 ${esc(activeOpt.key)} · ${esc(activeOpt.tag || '')} (${activeOpt.score} 分)</strong>
                        </div>
                        ${activeOpt.impact ? `<div style="margin-bottom:4px;"><strong>线上后果：</strong>${renderMathInline(activeOpt.impact)}</div>` : ''}
                        ${activeOpt.verdict ? `<div><strong>复盘点评：</strong>${renderMathInline(activeOpt.verdict)}</div>` : ''}
                      </div>
                    ` : ''}
                  </div>`;
              })
              .join('')}
          </div>

          ${checklist.length ? `
            <div class="sqx-dt-card">
              <div class="sqx-dt-section-label">${esc(activeCase.checklistTitle || '上线复盘护栏清单')}</div>
              <div class="sqx-dt-checklist">
                ${checklist
                  .map((item, idx) => {
                    const ck = `${activeCase.id}:${idx}`;
                    const checked = Boolean(st.sandboxChecklist[ck]);
                    return `
                      <button type="button" class="sqx-dt-check-item${checked ? ' is-checked' : ''}" data-sb-check="${esc(ck)}">
                        <span class="sqx-dt-checkbox">${checked ? '✓' : ''}</span>
                        <span>${renderMathInline(item)}</span>
                      </button>`;
                  })
                  .join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    /* ========================================================================
       MODE 3：「面经」(flashcards — 59 题大厂面经精研 + 限时模拟考)
       ======================================================================== */
    function getFilteredInterviews() {
      const ql = st.ivSearch.trim().toLowerCase();
      const reviewSet = new Set(getProgressSafe().reviewIds || []);
      return interviews.filter((iv) => {
        if (st.ivDomain === 'deep') {
          if (iv.source !== 'deep' && iv.domain !== 'deep') return false;
        } else if (st.ivDomain !== 'all' && iv.domain !== st.ivDomain) {
          return false;
        }
        if (st.ivReviewOnly && !reviewSet.has(iv.id)) return false;
        if (!ql) return true;
        return (
          (iv.title || '').toLowerCase().includes(ql) ||
          (iv.blindPrompt || '').toLowerCase().includes(ql) ||
          (iv.sourceLabel || '').toLowerCase().includes(ql) ||
          (iv.domainLabel || '').toLowerCase().includes(ql)
        );
      });
    }

    function stopMockTimer() {
      st.timerRunning = false;
      if (st.timerInterval) {
        clearInterval(st.timerInterval);
        st.timerInterval = null;
      }
    }

    function toggleMockTimer() {
      if (st.timerRunning) {
        stopMockTimer();
        haptic('tick');
        syncTimerDom();
        syncTitlebar();
        return;
      }
      if (st.timerRemaining <= 0) st.timerRemaining = MOCK_EXAM_SECONDS;
      st.timerRunning = true;
      haptic('pluck');
      syncTimerDom();
      syncTitlebar();
      st.timerInterval = setInterval(() => {
        if (isUnmounted) {
          stopMockTimer();
          return;
        }
        st.timerRemaining = Math.max(0, st.timerRemaining - 1);
        syncTimerDom();
        syncTitlebar();
        if (st.timerRemaining === 0) {
          stopMockTimer();
          haptic('commitReview');
          showToast('15 分钟限时模拟结束，请对照 4 维采分点自评复盘', { tone: 'review', duration: 4500 });
        }
      }, 1000);
    }

    function syncTimerDom() {
      const btn = rightPane.querySelector('[data-iv-timer-toggle]');
      if (!btn) return;
      btn.classList.toggle('is-running', st.timerRunning);
      btn.classList.toggle('is-urgent', st.timerRunning && st.timerRemaining <= 120);
      const lbl = btn.querySelector('[data-slot="iv-timer-text"]');
      if (lbl) {
        lbl.textContent = st.timerRunning
          ? formatClock(st.timerRemaining)
          : (st.timerRemaining < MOCK_EXAM_SECONDS ? `继续 ${formatClock(st.timerRemaining)}` : '限时模拟');
      }
    }

    function gradeCurrentInterview(status) {
      const list = getFilteredInterviews();
      const active = list.find((x) => x.id === st.ivSelectedId) || list[0] || interviews[0];
      if (!active) return;

      st.ivHistory.push({ id: active.id });
      if (st.ivHistory.length > 30) st.ivHistory.shift();

      if (typeof api.markCard === 'function') api.markCard(active.id, status);
      haptic(status === 'mastered' ? 'commitOk' : 'commitReview');

      const curIdx = list.findIndex((x) => x.id === active.id);
      const nextList = getFilteredInterviews();
      if (nextList.length) {
        const nextIdx = curIdx >= 0 ? (curIdx + 1) % nextList.length : 0;
        st.ivSelectedId = nextList[nextIdx].id;
      }

      renderFlashcards();
      syncTitlebar();

      const shortTitle = (active.title || '').length > 22 ? active.title.slice(0, 22) + '…' : active.title;
      showToast(
        status === 'mastered' ? `已标记掌握 · ${shortTitle}` : `已加入待复盘 · ${shortTitle}`,
        {
          tone: status === 'mastered' ? 'ok' : 'review',
          undoLabel: '撤销 Z',
          onUndo: () => undoLastInterviewGrade(),
        }
      );
    }

    function undoLastInterviewGrade() {
      if (!st.ivHistory.length) return;
      const prev = st.ivHistory.pop();
      if (typeof api.markCard === 'function') api.markCard(prev.id, 'undo');
      st.ivSelectedId = prev.id;
      haptic('tick');
      renderFlashcards();
      syncTitlebar();
      showToast('已撤销上一次面经评定', { tone: 'ok', duration: 2200 });
    }

    function toggleCurrentInterviewReveal() {
      const list = getFilteredInterviews();
      const active = list.find((x) => x.id === st.ivSelectedId) || list[0] || interviews[0];
      if (!active) return;
      st.ivRevealed[active.id] = !st.ivRevealed[active.id];
      haptic('flip');
      renderFlashcardsDetail(active);
    }

    function renderFlashcards() {
      const list = getFilteredInterviews();
      const prog = getProgressSafe();
      const masteredSet = new Set(prog.masteredIds || []);
      const reviewSet = new Set(prog.reviewIds || []);

      const active = list.find((x) => x.id === st.ivSelectedId) || list[0] || null;
      if (active) st.ivSelectedId = active.id;

      const totalMastered = interviews.filter((x) => masteredSet.has(x.id)).length;
      const totalReview = interviews.filter((x) => reviewSet.has(x.id)).length;

      leftPane.innerHTML = `
        <div class="sqx-dt-wb-controls sqx-dt-iv-controls">
          <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
            <span style="font-size:14px;font-weight:650;letter-spacing:-0.015em;color:var(--n-ink-1);">大厂面经</span>
            <span class="sqx-dt-iv-counter font-mono${totalMastered > 0 ? ' is-progress' : ''}">${totalMastered} / ${interviews.length}</span>
          </div>
          <div class="sqx-dt-model-search-wrap">
            <span class="sqx-dt-input-icon">${ICONS.search}</span>
            <input type="text" class="sqx-dt-input" data-iv-search value="${esc(st.ivSearch)}" placeholder="搜索考点、公司或公式…" autocomplete="off" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div class="sqx-dt-flagships sqx-dt-iv-tabs" style="flex:1;">
              ${INTERVIEW_DOMAIN_TABS.map(
                (t) => `<button type="button" class="sqx-dt-flag-chip${st.ivDomain === t.id ? ' is-active' : ''}" data-iv-domain="${t.id}">${esc(t.label)}</button>`
              ).join('')}
            </div>
            <button type="button" class="sqx-dt-toggle${st.ivReviewOnly ? ' is-on' : ''}" style="border:none;background:transparent;flex-shrink:0;" data-iv-review-toggle title="仅看待复盘题目">
              <span class="sqx-dt-switch"></span>
              <span>复盘${totalReview > 0 ? ` (${totalReview})` : ''}</span>
            </button>
          </div>
        </div>

        <div class="sqx-dt-op-list sqx-dt-iv-list sqx-dt-scroll">
          ${list.length
            ? list
                .map((iv, idx) => {
                  const isAct = active && iv.id === active.id;
                  const isM = masteredSet.has(iv.id);
                  const isR = reviewSet.has(iv.id);
                  const dTxt = iv.difficulty === 'hard' ? '深水' : iv.difficulty === 'easy' ? '基础' : '进阶';
                  const subParts = [iv.domainLabel];
                  if (iv.sourceLabel && iv.sourceLabel !== iv.domainLabel) subParts.push(iv.sourceLabel);
                  subParts.push(dTxt);
                  return `
                    <button type="button" class="sqx-dt-op-row sqx-dt-iv-row${isAct ? ' is-active' : ''}" data-iv-pick="${esc(iv.id)}">
                      <div class="sqx-dt-iv-row-main">
                        <div class="sqx-dt-op-title">${renderMathInline(iv.title)}</div>
                        <div class="sqx-dt-op-sub">${esc(subParts.join(' · '))}</div>
                      </div>
                      <div class="sqx-dt-iv-row-status">
                        ${isM
                          ? '<span class="sqx-dt-iv-state is-mastered" title="已掌握" aria-label="已掌握">✓</span>'
                          : isR
                            ? '<span class="sqx-dt-iv-state is-review" title="待复盘" aria-label="待复盘"></span>'
                            : `<span class="sqx-dt-iv-row-no font-mono">${String(idx + 1).padStart(2, '0')}</span>`}
                      </div>
                    </button>`;
                })
                .join('')
            : `<div style="padding:36px 20px;text-align:center;color:var(--n-ink-3);font-size:12.5px;">
                当前筛选下暂无面经题目
                <div style="margin-top:10px;"><button type="button" class="sqx-dt-btn" data-iv-reset-filter>重置筛选</button></div>
              </div>`}
        </div>
      `;

      const ivSearchEl = leftPane.querySelector('[data-iv-search]');
      if (ivSearchEl) {
        ivSearchEl.addEventListener('input', () => {
          st.ivSearch = ivSearchEl.value;
          const pos = ivSearchEl.selectionStart;
          renderFlashcards();
          const nextEl = leftPane.querySelector('[data-iv-search]');
          if (nextEl) {
            nextEl.focus();
            try { nextEl.setSelectionRange(pos, pos); } catch (_err) { /* ignore */ }
          }
        });
      }

      renderFlashcardsDetail(active);
    }

    function renderFlashcardsDetail(active) {
      if (!active) {
        rightPane.innerHTML = '<div style="padding:36px;text-align:center;color:var(--n-ink-3);">请选择左侧面经题目开始无剧透盲测。</div>';
        return;
      }

      const prog = getProgressSafe();
      const masteredSet = new Set(prog.masteredIds || []);
      const reviewSet = new Set(prog.reviewIds || []);
      const isRevealed = Boolean(st.ivRevealed[active.id]);
      const rubrics = Array.isArray(active.rubricPoints) ? active.rubricPoints : [];
      const checkedCount = rubrics.filter((_, idx) => Boolean(st.ivRubricChecked[`${active.id}:${idx}`])).length;
      const followups = Array.isArray(active.followups) ? active.followups : [];
      const pitfalls = Array.isArray(active.pitfalls) ? active.pitfalls : [];
      const arenaLink = (Array.isArray(active.links) ? active.links : []).find((l) => l && /^#\/arena\//.test(l.href || ''));
      const arenaSlug = (arenaLink ? String(arenaLink.href).replace(/^#\/arena\//, '') : '') || active.linkedOperatorSlug || '';
      const hasDistinctDeep =
        Boolean(active.deepAnalysis) &&
        active.deepAnalysis.trim() !== String(active.coreAnswer || '').trim();
      const distinctFollowups = followups.filter(
        (fu) => fu && fu.q && String(fu.a || '').trim() !== String(active.coreAnswer || '').trim()
      );
      const extraHintText =
        active.followUpHint ||
        (followups.length && !distinctFollowups.length ? followups[0].q : '');

      const isMastered = masteredSet.has(active.id);
      const isReview = reviewSet.has(active.id);
      const dTxt = active.difficulty === 'hard' ? '深水' : active.difficulty === 'easy' ? '基础' : '进阶';
      const metaParts = [active.domainLabel];
      if (active.sourceLabel && active.sourceLabel !== active.domainLabel) metaParts.push(active.sourceLabel);
      metaParts.push(dTxt);

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head sqx-dt-iv-head">
          <div class="sqx-dt-iv-head-meta">${esc(metaParts.join(' · '))}</div>
          <div class="sqx-dt-iv-head-actions">
            <button type="button" class="sqx-dt-timer-btn${st.timerRunning ? ' is-running' : ''}${st.timerRunning && st.timerRemaining <= 120 ? ' is-urgent' : ''}" data-iv-timer-toggle title="开启或暂停 15 分钟限时模拟计时">
              ${ICONS.timer}
              <span data-slot="iv-timer-text">${st.timerRunning ? formatClock(st.timerRemaining) : (st.timerRemaining < MOCK_EXAM_SECONDS ? '继续 ' + formatClock(st.timerRemaining) : '限时模拟')}</span>
            </button>
            ${st.timerRemaining < MOCK_EXAM_SECONDS ? `<button type="button" class="sqx-dt-tool-btn" data-iv-timer-reset title="重置 15 分钟计时">重置</button>` : ''}
            <button type="button" class="sqx-dt-iv-act-btn${isReview ? ' is-active-review' : ''}" data-fc-grade="review" title="标记为待复盘 (←)">${isReview ? '● 待复盘' : '待复盘'}</button>
            <button type="button" class="sqx-dt-iv-act-btn${isMastered ? ' is-active-mastered' : ''}" data-fc-grade="mastered" title="标记为已掌握 (→)">${isMastered ? '✓ 已掌握' : '已掌握'}</button>
          </div>
        </div>

        <div class="sqx-dt-pane-body sqx-dt-iv-canvas sqx-dt-scroll">
          <article class="sqx-dt-iv-sheet sqx-dt-fc-card${isRevealed ? ' is-flipped' : ''}" data-fc-card>
            <header class="sqx-dt-iv-hero">
              <h3 class="sqx-dt-iv-title">${renderMathInline(active.title)}</h3>
              <div class="sqx-dt-iv-prompt">${renderParagraphs(active.blindPrompt)}</div>
            </header>

            ${rubrics.length ? `
              <section class="sqx-dt-iv-section">
                <div class="sqx-dt-iv-sec-head">
                  <span class="sqx-dt-iv-sec-label">采分点自评</span>
                  <span class="sqx-dt-iv-progress font-mono${checkedCount === rubrics.length ? ' is-complete' : ''}">${checkedCount} / ${rubrics.length}</span>
                </div>
                <div class="sqx-dt-iv-rubric-list">
                  ${rubrics
                    .map((pt, idx) => {
                      const rk = `${active.id}:${idx}`;
                      const checked = Boolean(st.ivRubricChecked[rk]);
                      return `
                        <button type="button" class="sqx-dt-iv-rubric-row${checked ? ' is-checked' : ''}" data-iv-rubric="${esc(rk)}">
                          <span class="sqx-dt-iv-check" aria-hidden="true">${checked ? '✓' : ''}</span>
                          <span class="sqx-dt-iv-rubric-text">${renderMathInline(pt)}</span>
                        </button>`;
                    })
                    .join('')}
                </div>
              </section>
            ` : ''}

            <section class="sqx-dt-iv-section sqx-dt-iv-reveal-sec">
              <button type="button" class="sqx-dt-iv-reveal-trigger${isRevealed ? ' is-open' : ''}" data-iv-reveal-toggle aria-expanded="${isRevealed}">
                <span class="sqx-dt-iv-reveal-l">
                  <span class="sqx-dt-iv-chevron" aria-hidden="true">›</span>
                  <span>${isRevealed ? '收起深度解析与公式' : '展开深度解析与公式'}</span>
                </span>
                <span class="sqx-dt-iv-keyhint font-mono">Space</span>
              </button>

              ${isRevealed ? `
                <div class="sqx-dt-iv-answer sqx-dt-fc-back">
                  <div class="sqx-dt-iv-verdict">
                    <div class="sqx-dt-iv-verdict-head">
                      <span class="sqx-dt-iv-sub-label">核心参考结论</span>
                      ${arenaSlug ? `<button type="button" class="sqx-dt-iv-inline-link" data-jump-op="${esc(arenaSlug)}">手撕关联算子 ›</button>` : ''}
                    </div>
                    <h4 class="sqx-dt-iv-verdict-text">${renderMathInline(active.coreAnswer || active.title)}</h4>
                  </div>

                  ${active.formula ? `
                    <div class="sqx-dt-iv-block">
                      <div class="sqx-dt-iv-sub-label">核心公式</div>
                      <div class="sqx-dt-iv-formula">${renderMathBlock(active.formula)}</div>
                    </div>
                  ` : ''}

                  ${hasDistinctDeep ? `
                    <div class="sqx-dt-iv-block">
                      <div class="sqx-dt-iv-sub-label">工程机理剖析</div>
                      <div class="sqx-dt-prose sqx-dt-iv-prose">${renderParagraphs(active.deepAnalysis)}</div>
                    </div>
                  ` : ''}

                  ${pitfalls.length ? `
                    <div class="sqx-dt-iv-pitfalls">
                      <div class="sqx-dt-iv-sub-label is-warn">常见失分点</div>
                      <ul class="sqx-dt-rationale-list">
                        ${pitfalls.map((p) => `<li>${renderMathInline(p)}</li>`).join('')}
                      </ul>
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            </section>

            ${distinctFollowups.length ? `
              <section class="sqx-dt-iv-section">
                <div class="sqx-dt-iv-sec-head">
                  <span class="sqx-dt-iv-sec-label">递进追问</span>
                  <span class="sqx-dt-iv-progress font-mono">${distinctFollowups.length} 轮</span>
                </div>
                <div class="sqx-dt-iv-fu-list">
                  ${distinctFollowups
                    .map((fu, idx) => {
                      const fk = `${active.id}:${idx}`;
                      const open = Boolean(st.ivFollowupOpen[fk]);
                      return `
                        <div class="sqx-dt-iv-fu-item${open ? ' is-open' : ''}">
                          <button type="button" class="sqx-dt-iv-fu-head" data-iv-fu-toggle="${esc(fk)}" aria-expanded="${open}">
                            <span class="sqx-dt-iv-fu-idx font-mono">${String(idx + 1).padStart(2, '0')}</span>
                            <span class="sqx-dt-iv-fu-q">${renderMathInline(fu.q || '')}</span>
                            <span class="sqx-dt-iv-chevron" aria-hidden="true">›</span>
                          </button>
                          ${open ? `<div class="sqx-dt-iv-fu-body"><div class="sqx-dt-prose sqx-dt-iv-prose">${renderParagraphs(fu.a || '')}</div></div>` : ''}
                        </div>`;
                    })
                    .join('')}
                </div>
              </section>
            ` : (extraHintText ? `
              <section class="sqx-dt-iv-section">
                <div class="sqx-dt-iv-sec-head">
                  <span class="sqx-dt-iv-sec-label">延伸追问预备</span>
                </div>
                <div class="sqx-dt-iv-prose">${renderMathInline(extraHintText)}</div>
              </section>
            ` : '')}
          </article>
        </div>
      `;
    }

    /* ========================================================================
       MODE 4：「显存」(vram — 154 模型 Roofline 演算 + 312 前沿榜单对照)
       ======================================================================== */
    function buildVramSubHeaderHtml() {
      return `
        <div class="sqx-dt-subbar">
          <div class="sqx-dt-seg" data-seg-id="vram-sub" style="width:100%;" role="tablist">
            <button type="button" class="sqx-dt-seg-btn${st.vramSubTab === 'calc' ? ' is-active' : ''}" style="flex:1;" data-vram-sub="calc" role="tab">显存与带宽演算 (${allModels.length || 154})</button>
            <button type="button" class="sqx-dt-seg-btn${st.vramSubTab === 'bench' ? ' is-active' : ''}" style="flex:1;" data-vram-sub="bench" role="tab">前沿指标榜单 (${benchmarks.length || 312})</button>
          </div>
        </div>`;
    }

    function renderVramMode() {
      applyTaskWidth(st.vramSubTab === 'bench' ? 'benchmarks' : 'vram');
      if (st.vramSubTab === 'bench') {
        renderBenchmarks();
      } else {
        renderVramStudio();
      }
    }

    function renderVramStudio() {
      const model = getModelSafe(st.modelKey);
      const est = getVramSafe(model.key);
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;
      const blocks = Array.isArray(model.blocks) ? model.blocks : [];

      leftPane.innerHTML = `
        ${buildVramSubHeaderHtml()}
        <div class="sqx-dt-pane-head" style="padding:10px 18px;">
          <div style="min-width:0;">
            <div style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">Roofline 显存与带宽演算</div>
            <div style="font-size:11px;color:var(--n-ink-3);">权重、KV 量化、MoE 并发激活膨胀与多卡吞吐</div>
          </div>
          <select class="sqx-dt-cmp-select" style="width:210px;" data-vram-model-select>
            ${allModels
              .map((m) => {
                const tot = String(m.total || '').trim();
                const label = tot && !String(m.name || '').includes(tot) ? `${m.name} (${tot})` : m.name;
                return `<option value="${esc(m.key)}"${m.key === model.key ? ' selected' : ''}>${esc(label)}</option>`;
              })
              .join('')}
          </select>
        </div>

        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-flagships" style="margin-bottom:14px;">
            ${flagships
              .map(
                (fm) => `
                <button type="button" class="sqx-dt-flag-chip${fm.key === model.key ? ' is-active' : ''}" style="--chip-hex:${esc(fm.companyHex || '#0071e3')};" data-vram-pick-model="${esc(fm.key)}" title="${esc(fm.name)}">
                  <span class="sqx-dt-dot" style="background:${esc(fm.companyHex || '#0071e3')};"></span>
                  <span>${esc(formatPresetChipLabel(fm))}</span>
                </button>`
              )
              .join('')}
          </div>

          <div class="sqx-dt-card" style="margin-bottom:14px;">
            <div class="sqx-dt-vram-hero">
              <div>
                <div class="sqx-dt-section-label" style="margin-bottom:2px;">预估总显存占用</div>
                <div class="sqx-dt-vram-total" data-slot="vram-total-num">${est.undisclosed ? '未公开' : fmtNum(est.totalGiB, 1) + '<span class="sqx-dt-vram-unit">GiB</span>'}</div>
              </div>
              <div style="text-align:right;">
                <div class="sqx-dt-pill font-mono" data-slot="vram-kv-tok">单 Token KV：${fmtNum(est.kvPerTokKiB, 1)} KiB</div>
                <div style="font-size:11px;color:var(--n-ink-3);margin-top:4px;" data-slot="vram-moe-eff">
                  ${model.isMoE && est.effActiveB
                    ? `MoE B=${st.vramBatch} 等效激活：${fmtNum(est.effActiveB, 1)}B (单路 ${esc(model.active)})`
                    : `${esc(model.attention || '')} · 激活 ${esc(model.active || '—')}`}
                </div>
              </div>
            </div>

            <div class="sqx-dt-vram-bar" style="height:15px;border-radius:8px;">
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
                    { bits: 16, lbl: 'BF16' },
                    { bits: 8, lbl: 'FP8' },
                    { bits: 4, lbl: 'INT4' },
                  ]
                    .map(
                      (o) => `<button type="button" class="sqx-dt-seg-btn${st.vramWeightBits === o.bits ? ' is-active' : ''}" style="flex:1;" data-vram-wbits="${o.bits}">${o.lbl}</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div>
                <div class="sqx-dt-section-label">KV 缓存量化 (KV Cache)</div>
                <div class="sqx-dt-seg" data-seg-id="vram-kvbits" style="width:100%;">
                  ${[
                    { bits: 16, lbl: 'BF16' },
                    { bits: 8, lbl: 'FP8' },
                    { bits: 4, lbl: 'INT4' },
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
                    <div style="display:grid;grid-template-columns:minmax(88px,auto) minmax(0,1fr) 104px;align-items:center;gap:10px;">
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
      const prevScrollEl = rightPane.querySelector('.sqx-dt-pane-body.sqx-dt-scroll');
      const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;
      const primaryGpu = pickPrimaryGpu(est);
      const stressPoints = [4096, 16384, 32768, 65536, 131072, 262144, 1048576];
      const stressRows = stressPoints.map((tk) => {
        const sEst = getVramSafe(model.key, { contextTokens: tk });
        const h100 = (sEst.gpus || []).find((g) => /H100/i.test(g.name)) || (sEst.gpus || [])[0];
        return { tk, sEst, h100 };
      });

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);">
          <div>
            <div style="font-size:13.5px;font-weight:700;color:var(--n-ink-1);">Roofline 性能边界与多卡可行性矩阵</div>
            <div style="font-size:11px;color:var(--n-ink-3);">实时算存比工作点 · H200 / H100 / A100 / RTX 4090 解码吞吐与余量</div>
          </div>
          <button type="button" class="sqx-dt-tool-btn" data-action="goto-workbench" style="color:var(--n-accent);">查看架构解剖 →</button>
        </div>

        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-viz-card sqx-dt-roofline-card" style="margin-bottom:14px;" data-slot="vram-roofline-host">
            <div class="sqx-dt-viz-head">
              <div style="display:flex;align-items:center;gap:7px;min-width:0;">
                <span class="sqx-dt-spot-badge">ROOFLINE</span>
                <span class="sqx-dt-viz-title">${esc(primaryGpu.name || 'H100')} · ${formatContext(ctxTokens)} · B=${st.vramBatch} · W${st.vramWeightBits}/KV${st.vramKvBits}</span>
              </div>
              <span class="font-mono" style="font-size:11px;color:var(--n-ink-3);">${est.undisclosed ? '未公开' : fmtNum(est.totalGiB, 1) + ' GiB'}</span>
            </div>
            <div class="sqx-dt-viz-stage">${renderRooflineSafe(model, est)}</div>
          </div>

          <div class="sqx-dt-card" style="margin-bottom:14px;">
            <div class="sqx-dt-table-scroll">
              <table class="sqx-dt-gpu-table">
                <thead>
                  <tr><th>GPU 型号</th><th>单卡显存</th><th>最低卡数</th><th>估算吞吐</th><th>余量</th><th>状态</th></tr>
                </thead>
                <tbody>
                  ${(est.gpus || [])
                    .map((g) => {
                      const totalPool = Math.max(1, (Number(g.minCards) || 1) * (Number(g.vramGB) || 1));
                      const utilPct = clamp(((Number(est.totalGiB) || 0) / totalPool) * 100, 4, 100);
                      const chipCls = g.minCards <= 1 ? 'is-ok' : g.minCards <= 8 ? 'is-multi' : 'is-heavy';
                      const chipText = g.minCards === 0 ? '闭源未公开' : g.minCards <= 1 ? '单卡直跑' : g.minCards <= 8 ? `${g.minCards}卡张量并行` : '跨机集群';
                      return `
                        <tr>
                          <td>
                            <div style="font-weight:650;color:var(--n-ink-1);">${esc(g.name)}</div>
                            <div class="sqx-dt-mini-track" style="width:84px;margin-top:4px;"><div class="sqx-dt-mini-fill" style="width:${utilPct.toFixed(0)}%;background:${g.minCards <= 1 ? 'var(--n-green)' : 'var(--n-accent)'};"></div></div>
                          </td>
                          <td class="font-mono">${esc(g.vramGB)} GB</td>
                          <td class="font-mono" style="font-weight:700;">${g.minCards ? esc(g.minCards) + '×' : '—'}</td>
                          <td class="font-mono">${g.tokPerSec ? fmtNum(g.tokPerSec, 0) + ' tok/s' : '—'}</td>
                          <td class="font-mono" style="color:${g.headroomGiB >= 0 ? 'var(--n-green)' : 'var(--n-red)'};">${g.minCards ? '+' + fmtNum(Math.max(0, g.headroomGiB), 1) + 'G' : '—'}</td>
                          <td><span class="sqx-dt-status-chip ${chipCls}">${chipText}</span></td>
                        </tr>`;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="sqx-dt-card">
            <div class="sqx-dt-section-label">上下文长度压力曲线（B=${st.vramBatch} · W${st.vramWeightBits}/KV${st.vramKvBits}）</div>
            <div class="sqx-dt-table-scroll">
              <table class="sqx-dt-gpu-table">
                <thead>
                  <tr><th>Context</th><th>总显存</th><th>KV Cache</th><th>KV 占比</th><th>H100 需卡</th></tr>
                </thead>
                <tbody>
                  ${stressRows
                    .map(
                      (row) => `
                      <tr class="sqx-dt-stress-row${row.tk === ctxTokens ? ' is-current' : ''}">
                        <td class="font-mono">${formatContext(row.tk)}</td>
                        <td class="font-mono">${row.sEst.undisclosed ? '—' : fmtNum(row.sEst.totalGiB, 1) + ' GiB'}</td>
                        <td class="font-mono">${row.sEst.undisclosed ? '—' : fmtNum(row.sEst.kvGiB, 1) + ' GiB'}</td>
                        <td class="font-mono">${row.sEst.undisclosed ? '—' : Math.round(row.sEst.kvPct || 0) + '%'}</td>
                        <td class="font-mono">${row.h100 && row.h100.minCards ? row.h100.minCards + '×' : '—'}</td>
                      </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
      if (prevScrollTop > 0) {
        const nextScrollEl = rightPane.querySelector('.sqx-dt-pane-body.sqx-dt-scroll');
        if (nextScrollEl) nextScrollEl.scrollTop = prevScrollTop;
      }
    }

    function patchVramStudioLive() {
      const model = getModelSafe(st.modelKey);
      const est = getVramSafe(model.key);
      const ctxTokens = CONTEXT_STEPS[st.vramCtxIdx] || 32768;
      const blocks = Array.isArray(model.blocks) ? model.blocks : [];

      const totalEl = leftPane.querySelector('[data-slot="vram-total-num"]');
      const targetGiB = Number(est.totalGiB) || 0;
      if (totalEl && !est.undisclosed) {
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

      const kvTokEl = leftPane.querySelector('[data-slot="vram-kv-tok"]');
      if (kvTokEl) kvTokEl.textContent = `单 Token KV：${fmtNum(est.kvPerTokKiB, 1)} KiB`;
      const moeEffEl = leftPane.querySelector('[data-slot="vram-moe-eff"]');
      if (moeEffEl && model.isMoE && est.effActiveB) {
        moeEffEl.textContent = `MoE B=${st.vramBatch} 等效激活：${fmtNum(est.effActiveB, 1)}B (单路 ${model.active || '—'})`;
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

      leftPane.querySelectorAll('[data-vram-ctx-tick]').forEach((el) => {
        el.classList.toggle('is-active', Number(el.getAttribute('data-vram-ctx-tick')) === st.vramCtxIdx);
      });
      leftPane.querySelectorAll('[data-vram-batch]').forEach((el) => {
        el.classList.toggle('is-active', Number(el.getAttribute('data-vram-batch')) === st.vramBatch);
      });

      const layerList = leftPane.querySelector('[data-slot="vram-layer-list"]');
      if (layerList) {
        layerList.innerHTML = blocks
          .map((b) => {
            const share = ((Number(est.totalGiB) || 0) * (Number(b.vramSharePct) || 0)) / 100;
            return `
              <div style="display:grid;grid-template-columns:minmax(88px,auto) minmax(0,1fr) 104px;align-items:center;gap:10px;">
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

    /* --- Mode 4B: 前沿指标榜单 (312 模型) --- */
    function getFilteredBenchmarks() {
      const ql = st.benchSearch.trim().toLowerCase();
      const rows = benchmarks.filter((r) => {
        if (st.benchOpenOnly && !r.open) return false;
        if (!ql) return true;
        return (
          (r.name || '').toLowerCase().includes(ql) ||
          (r.org || '').toLowerCase().includes(ql) ||
          (r.date || '').toLowerCase().includes(ql)
        );
      });

      const dir = st.benchSortDir === 'asc' ? 1 : -1;
      rows.sort((a, b) => {
        if (st.benchSortCol === 'name') return String(a.name || '').localeCompare(String(b.name || '')) * dir;
        if (st.benchSortCol === 'date') return String(a.date || '').localeCompare(String(b.date || '')) * dir;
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

    leftPane.addEventListener('keydown', (e) => {
      if (!e.target.matches('tr[data-bench-pick]') || !['Enter',' '].includes(e.key)) return;
      e.preventDefault();
      const key = e.target.dataset.benchPick;
      e.target.click();
      leftPane.querySelector('tr[data-bench-pick="' + CSS.escape(key) + '"]')?.focus({preventScroll:true});
    });
    function renderBenchmarks() {
      const rows = getFilteredBenchmarks();
      const selected = rows.find((r) => r.key === st.benchSelectedKey) || rows[0] || benchmarks[0] || null;
      if (selected) st.benchSelectedKey = selected.key;

      const maxEci = Math.max(100, ...benchmarks.map((r) => parseNumeric(r.eci) || 0));
      const sortArrow = (col) => (st.benchSortCol === col ? (st.benchSortDir === 'desc' ? ' ↓' : ' ↑') : '');

      leftPane.innerHTML = `
        ${buildVramSubHeaderHtml()}
        <div class="sqx-dt-wb-controls" style="padding-top:10px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <div class="sqx-dt-model-search-wrap" style="flex:1;min-width:160px;">
              <span class="sqx-dt-input-icon">${ICONS.search}</span>
              <input type="text" class="sqx-dt-input" data-bench-search value="${esc(st.benchSearch)}" placeholder="筛选全部 ${benchmarks.length} 台模型、机构或发布日期…" autocomplete="off" />
            </div>
            <div class="sqx-dt-seg" data-seg-id="bench-open">
              <button type="button" class="sqx-dt-seg-btn${!st.benchOpenOnly ? ' is-active' : ''}" data-bench-open="all">全部</button>
              <button type="button" class="sqx-dt-seg-btn${st.benchOpenOnly ? ' is-active' : ''}" data-bench-open="open">开源</button>
            </div>
            <span class="sqx-dt-pill font-mono">${rows.length}/${benchmarks.length}</span>
          </div>
        </div>

        <div class="sqx-dt-scroll" style="flex:1 1 auto;">
          <table class="sqx-dt-bench-table" aria-label="前沿指标榜单">
            <thead>
              <tr>
                <th style="width:34px;">#</th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'name' ? ' is-active' : ''}" data-bench-sort="name">模型${sortArrow('name')}</button></th>
                <th>机构</th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'eci' ? ' is-active' : ''}" data-bench-sort="eci">ECI${sortArrow('eci')}</button></th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'gpqa' ? ' is-active' : ''}" data-bench-sort="gpqa">GPQA${sortArrow('gpqa')}</button></th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'math' ? ' is-active' : ''}" data-bench-sort="math">FMath${sortArrow('math')}</button></th>
                <th><button type="button" class="sqx-dt-sort-btn${st.benchSortCol === 'swe' ? ' is-active' : ''}" data-bench-sort="swe">SWE${sortArrow('swe')}</button></th>
              </tr>
            </thead>
            <tbody>
              ${rows
                .map((r, idx) => {
                  const eciNum = parseNumeric(r.eci);
                  const gpqaNum = parseNumeric(r.gpqa);
                  const mathNum = parseNumeric(r.math);
                  const sweNum = parseNumeric(r.swe);
                  const isAct = selected && r.key === selected.key;
                  return `
                    <tr class="${isAct ? 'is-active' : ''}" tabindex="0" data-bench-pick="${esc(r.key)}">
                      <td class="font-mono" style="color:var(--n-ink-4);">${idx + 1}</td>
                      <td>
                        <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                          <span class="sqx-dt-dot" style="background:${esc(r.orgHex || '#0071e3')};"></span>
                          <span style="font-weight:600;color:var(--n-ink-1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px;">${esc(r.name)}</span>
                          ${r.open ? '<span class="sqx-dt-status-chip is-ok" style="height:17px;font-size:9.5px;padding:0 5px;">开源</span>' : ''}
                        </div>
                      </td>
                      <td style="color:var(--n-ink-2);white-space:nowrap;">${esc(r.org || '—')}</td>
                      <td class="font-mono">
                        <div class="sqx-dt-score-cell">
                          <span>${Number.isFinite(eciNum) ? fmtNum(eciNum, 1) : '—'}</span>
                          ${Number.isFinite(eciNum) ? `<span class="sqx-dt-score-bar"><span style="width:${clamp((eciNum / maxEci) * 100, 4, 100)}%;"></span></span>` : ''}
                        </div>
                      </td>
                      <td class="font-mono">${Number.isFinite(gpqaNum) ? fmtNum(gpqaNum, 1) : '—'}</td>
                      <td class="font-mono">${Number.isFinite(mathNum) ? fmtNum(mathNum, 1) : '—'}</td>
                      <td class="font-mono">${Number.isFinite(sweNum) ? fmtNum(sweNum, 1) : '—'}</td>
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
            try { nextEl.setSelectionRange(pos, pos); } catch (_err) { /* ignore */ }
          }
        });
      }

      hydrateSlidingSegs(leftPane);
      renderBenchmarkInspector(rows);
    }

    function renderBenchmarkInspector(rows) {
      const list = Array.isArray(rows) ? rows : getFilteredBenchmarks();
      const selected = list.find((r) => r.key === st.benchSelectedKey) || list[0] || benchmarks[0] || null;
      if (!selected) {
        rightPane.innerHTML = '<div style="padding:28px;color:var(--n-ink-3);">未筛选到基准条目</div>';
        return;
      }
      st.benchSelectedKey = selected.key;
      const rankIdx = list.findIndex((r) => r.key === selected.key) + 1;
      const matchedModel = getExactModel(selected.key);
      const eciNum = parseNumeric(selected.eci);
      const gpqaNum = parseNumeric(selected.gpqa);
      const mathNum = parseNumeric(selected.math);
      const sweNum = parseNumeric(selected.swe);

      rightPane.innerHTML = `
        <div class="sqx-dt-pane-head" style="background:var(--n-surface);">
          <span class="sqx-dt-co-badge"><span class="sqx-dt-dot" style="background:${esc(selected.orgHex || '#0071e3')};"></span>${esc(selected.org || '')}</span>
          <span class="sqx-dt-status-chip ${selected.open ? 'is-ok' : 'is-multi'}">${selected.open ? '开源权重' : '闭源 API'}</span>
        </div>
        <div class="sqx-dt-pane-body sqx-dt-scroll">
          <div class="sqx-dt-card" style="margin-bottom:14px;">
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
              <h3 style="margin:0;font-size:17.5px;font-weight:700;letter-spacing:-0.015em;">${esc(selected.name)}</h3>
              <span class="font-mono" style="font-size:11.5px;color:var(--n-ink-3);">当前排序 #${rankIdx}</span>
            </div>
            <div class="font-mono" style="font-size:11.5px;color:var(--n-ink-3);margin-top:3px;">
              发布日期：${esc(selected.date || '—')}${selected.ctx ? ' · 上下文 ' + formatContext(selected.ctx) : ''}
            </div>

            <div class="sqx-dt-kpi-grid" style="margin-top:14px;">
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">ECI 综合</div><div class="sqx-dt-kpi-val">${Number.isFinite(eciNum) ? fmtNum(eciNum, 1) : '—'}</div></div>
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">GPQA Diamond</div><div class="sqx-dt-kpi-val">${Number.isFinite(gpqaNum) ? fmtNum(gpqaNum, 1) + '%' : '—'}</div></div>
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">FrontierMath</div><div class="sqx-dt-kpi-val">${Number.isFinite(mathNum) ? fmtNum(mathNum, 1) + '%' : '—'}</div></div>
              <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">SWE-bench</div><div class="sqx-dt-kpi-val">${Number.isFinite(sweNum) ? fmtNum(sweNum, 1) + '%' : '—'}</div></div>
            </div>

            ${selected.zh ? `<p style="margin:12px 0 0;font-size:12px;line-height:1.6;color:var(--n-ink-2);">${renderMathInline(selected.zh)}</p>` : ''}
          </div>

          ${matchedModel
            ? `
            <div class="sqx-dt-card">
              <div class="sqx-dt-section-label">关联 154 模型知识库档案</div>
              <table class="sqx-dt-spec-table" style="margin-bottom:12px;">
                <tbody>
                  <tr><th>参数规模</th><td class="font-mono">总 ${esc(matchedModel.total || '—')} · 激活 ${esc(matchedModel.active || '—')}</td></tr>
                  <tr><th>注意力机制</th><td>${esc(matchedModel.attention || '—')}</td></tr>
                  <tr><th>上下文窗口</th><td class="font-mono">${esc(formatModelCtx(matchedModel))}</td></tr>
                  <tr><th>单 Token KV</th><td class="font-mono">${esc(matchedModel.kv || '—')}</td></tr>
                </tbody>
              </table>
              ${matchedModel.summary ? `<p style="margin:0 0 12px;font-size:12px;line-height:1.58;color:var(--n-ink-2);">${renderMathInline(matchedModel.summary)}</p>` : ''}
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="sqx-dt-btn sqx-dt-btn-primary" data-bench-open-wb="${esc(matchedModel.key)}">在「深解」查看组件 →</button>
                <button type="button" class="sqx-dt-btn" data-bench-open-vram="${esc(matchedModel.key)}">切回「显存演算」测算部署</button>
              </div>
            </div>`
            : `
            <div class="sqx-dt-card">
              <div class="sqx-dt-section-label">架构披露边界</div>
              <p style="margin:0 0 12px;font-size:12.5px;line-height:1.6;color:var(--n-ink-2);">
                该榜单条目为闭源商用模型或尚未公开完整权重结构，不编造内部层数与隐藏维参数；可跳转「深解」对照顶尖开源架构或切换至显存演算台测算同等规模开源模型。
              </p>
              <button type="button" class="sqx-dt-btn" data-action="goto-workbench">打开顶尖开源模型组件解剖 →</button>
            </div>`}
        </div>
      `;
    }

    /* ---------- 模块化全画幅视图 (overview / community / labs / timeline / library) 挂载与清理 ---------- */
    function unmountCustomView() {
      if (typeof st.customViewCleanup === 'function') {
        try { st.customViewCleanup(); } catch (_err) { /* ignore */ }
      } else if (st.customViewController) {
        try {
          if (typeof st.customViewController.destroy === 'function') st.customViewController.destroy();
          else if (typeof st.customViewController.unmount === 'function') st.customViewController.unmount();
        } catch (_err) { /* ignore */ }
      }
      st.customViewCleanup = null;
      st.customViewController = null;
      st.customViewMode = '';
      if (customHost) {
        customHost.scrollTop = 0;
        customHost.innerHTML = '';
      }
    }

    /* 统一跨模块深链跳转路由（供社区广场 / 定制课表 / 演化轴 / 交互实验室回跳） */
    function handleJumpResource(ref) {
      if (!ref) return;
      if (typeof ref === 'string') {
        const raw = ref.trim();
        if (!raw) return;
        if (raw.startsWith('#/')) {
          if (raw.startsWith('#/arena/')) { selectOperator(raw.slice('#/arena/'.length).split('?')[0]); return; }
          if (raw === '#/arena') { setMode('arena'); return; }
          if (raw.startsWith('#/kb/') || raw.startsWith('#/model/') || raw.startsWith('#/atlas/')) { selectModel(raw.replace(/^#\/(kb|model|atlas)\//, '').split('?')[0]); return; }
          if (raw === '#/kb' || raw === '#/atlas') { setMode('workbench'); return; }
          if (raw.startsWith('#/deep/')) { selectDeepModule(raw.slice('#/deep/'.length).split('?')[0]); return; }
          if (raw.startsWith('#/sandbox/')) { selectSandbox(raw.slice('#/sandbox/'.length).split('?')[0]); return; }
          if (raw.startsWith('#/story/') || raw.startsWith('#/stories/')) { openStory(raw.replace(/^#\/stor(y|ies)\//, '').split('?')[0]); return; }
          if (raw === '#/stories') { openLibrarySection('stories'); return; }
          if (raw.startsWith('#/interviews/')) { selectInterview(raw.slice('#/interviews/'.length).split('?')[0]); return; }
          if (raw.startsWith('#/interviews')) { setMode('flashcards'); return; }
          if (raw.startsWith('#/benchmarks')) { setMode('vram', { subTab: 'bench' }); return; }
          if (raw.startsWith('#/vram')) { setMode('vram', { subTab: 'calc' }); return; }
          if (raw.startsWith('#/labs')) { setMode('labs'); return; }
          if (raw.startsWith('#/timeline')) { setMode('timeline'); return; }
          if (raw.startsWith('#/community')) { setMode('community'); return; }
          if (raw.startsWith('#/journey')) {
            const sm = raw.match(/stage=(j\d+)/);
            openLibrarySection('journey', sm ? { stageId: sm[1] } : undefined);
            return;
          }
          if (raw.startsWith('#/scenarios') || raw.startsWith('#/practice')) { openLibrarySection('scenarios'); return; }
          if (raw.startsWith('#/glossary')) { openLibrarySection('reference', { refSub: 'glossary' }); return; }
          if (raw.startsWith('#/formulas')) { openLibrarySection('reference', { refSub: 'formulas' }); return; }
          if (raw.startsWith('#/reference')) { openLibrarySection('reference'); return; }
          if (raw.startsWith('#/papers')) { openLibrarySection('papers'); return; }
          if (raw.startsWith('#/blog')) { openLibrarySection('blog'); return; }
          if (raw.startsWith('#/planner')) { openLibrarySection('planner'); return; }
          if (raw.startsWith('#/leaderboard') || raw.startsWith('#/hall')) { openLibrarySection('hall'); return; }
          if (raw.startsWith('#/paths') || raw.startsWith('#/roadmap')) { openLibrarySection('roadmap'); return; }
          if (raw.startsWith('#/gallery') || raw.startsWith('#/workspace')) { setMode('gallery'); return; }
          if (raw.startsWith('#/learn')) { setMode('overview'); return; }
          setMode('workbench');
          return;
        }
        const colonIdx = raw.indexOf(':');
        if (colonIdx > 0) {
          const prefix = raw.slice(0, colonIdx).toLowerCase();
          const id = raw.slice(colonIdx + 1);
          handleJumpResource({ type: prefix, id });
          return;
        }
        if (MODES.some((m) => m.id === raw)) {
          setMode(raw);
          return;
        }
        if (operators.some((o) => o.slug === raw)) { selectOperator(raw); return; }
        if (allModels.some((m) => m.key === raw)) { selectModel(raw); return; }
        if (deepModules.some((m) => m.id === raw)) { selectDeepModule(raw); return; }
        if (caseSandboxes.some((c) => c.id === raw)) { selectSandbox(raw); return; }
        setMode('workbench');
        return;
      }

      if (typeof ref === 'object') {
        if (ref.href || ref.route) {
          handleJumpResource(String(ref.href || ref.route));
          return;
        }
        const kind = String(ref.type || ref.kind || ref.category || '').toLowerCase();
        const target = ref.slug || ref.modelKey || ref.key || ref.storyId || ref.id || ref.target || '';
        if (kind === 'operator' || kind === 'op' || kind === 'arena') {
          selectOperator(target);
        } else if (kind === 'model' || kind === 'kb' || kind === 'workbench') {
          selectModel(target || defaultModel);
        } else if (kind === 'interview' || kind === 'flashcard' || kind === 'flashcards') {
          selectInterview(target);
        } else if (kind === 'deep' || kind === 'monograph' || kind === 'monographs' || kind === 'module') {
          selectDeepModule(target);
        } else if (kind === 'sandbox' || kind === 'sandboxes' || kind === 'case') {
          selectSandbox(target);
        } else if (kind === 'story' || kind === 'stories' || kind === 'chapter') {
          openStory(target);
        } else if (kind === 'benchmark' || kind === 'benchmarks') {
          if (target) st.benchSelectedKey = target;
          setMode('vram', { subTab: 'bench' });
        } else if (kind === 'vram') {
          if (target) st.modelKey = target;
          setMode('vram', { subTab: 'calc' });
        } else if (kind === 'lab' || kind === 'labs') {
          setMode('labs');
        } else if (kind === 'timeline' || kind === 'tech' || kind === 'node') {
          setMode('timeline');
        } else if (kind === 'community' || kind === 'post') {
          setMode('community');
        } else if (kind === 'planner' || kind === 'plan' || kind === 'schedule') {
          openLibrarySection('planner', ref);
        } else if (kind === 'hall' || kind === 'leaderboard' || kind === 'achievements') {
          openLibrarySection('hall', ref);
        } else if (kind === 'roadmap' || kind === 'journey' || kind === 'scenarios' || kind === 'blog' || kind === 'papers' || kind === 'reference' || kind === 'glossary' || kind === 'formulas' || kind === 'editorial') {
          openLibrarySection(kind, ref);
        } else if (kind === 'gallery') {
          setMode('gallery');
        } else if (kind === 'library') {
          openLibrarySection(ref.section || 'roadmap', ref);
        } else if (ref.mode) {
          setMode(ref.mode, ref);
        } else if (target) {
          handleJumpResource(String(target));
        }
      }
    }

    function openPaletteSafe(query) {
      const pal = root.SQX_DESKTOP_PALETTE || root.SQX_COMMAND_PALETTE;
      if (pal && typeof pal.open === 'function') {
        pal.open(query || '');
      }
    }

    function triggerUpdateCheck() {
      if (st.checkingUpdate) return;
      haptic('tick');
      if (!root.SQX_UPDATER || typeof root.SQX_UPDATER.checkForUpdates !== 'function') {
        const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
        showToast(
          isOffline ? '当前离线，稍后再试' : `当前已是最新版本 ${formatVersionTag(FALLBACK_APP_VERSION)}`,
          { tone: isOffline ? 'review' : 'ok', duration: 2800 }
        );
        return;
      }
      st.checkingUpdate = true;
      syncUpdateUI();
      Promise.resolve()
        .then(() => root.SQX_UPDATER.checkForUpdates({ silent: false }))
        .then((res) => {
          if (isUnmounted) return;
          st.checkingUpdate = false;
          const u = getUpdaterStateSafe();
          const resObj = res && typeof res === 'object' ? res : {};
          const status = String(resObj.status || u.status || 'idle').toLowerCase();
          const curVer = formatVersionTag(resObj.currentVersion || u.currentVersion || u.version || FALLBACK_APP_VERSION);
          const newVerRaw =
            resObj.latestVersion || resObj.availableVersion || resObj.newVersion || resObj.version ||
            u.latestVersion || u.availableVersion || u.newVersion || u.targetVersion || (u.update && u.update.version) || '';
          const newVer = newVerRaw ? formatVersionTag(newVerRaw) : '';
          syncUpdateUI();

          if (status === 'available' || resObj.available === true || res === true) {
            showToast(newVer ? `发现新版本 ${newVer}` : '发现新版本，可一键更新', { tone: 'ok', duration: 4200 });
          } else if (status === 'downloading') {
            const pct = extractUpdaterPct(Object.assign({}, u, resObj));
            showToast(pct != null ? `下载中 ${pct}%` : '正在下载更新…', { tone: 'ok', duration: 2800 });
          } else if (status === 'installing') {
            showToast('安装重启中…', { tone: 'ok', duration: 2800 });
          } else if (status === 'offline' || status === 'error' || resObj.offline === true || Boolean(resObj.error) || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
            showToast('当前离线，稍后再试', { tone: 'review', duration: 3000 });
          } else {
            showToast(`当前已是最新版本 ${curVer}`, { tone: 'ok', duration: 2800 });
          }
        })
        .catch(() => {
          if (isUnmounted) return;
          st.checkingUpdate = false;
          syncUpdateUI();
          showToast('当前离线，稍后再试', { tone: 'review', duration: 3000 });
        });
    }

    function buildSubViewApi() {
      return {
        setMode,
        selectModel,
        selectOperator,
        selectInterview,
        selectDeepModule,
        selectSandbox,
        openStory,
        openSection: openLibrarySection,
        onSectionChange: (sec) => {
          if (sec) {
            st.librarySection = String(sec);
            renderRail();
            syncTitlebar();
          }
        },
        onJumpResource: handleJumpResource,
        onJumpTask: handleJumpResource,
        openCommandPalette: openPaletteSafe,
        openPalette: openPaletteSafe,
        openCloud: openCloudModalSafe,
        openLoginModal: openCloudModalSafe,
        toggleSidebar: toggleSidebarCollapsed,
        checkForUpdates: triggerUpdateCheck,
        showToast,
        haptic,
        getTheme: getThemeSafe,
        getProgress: getProgressSafe,
        getStats: computeDesktopStats,
        data: api,
        initialSection: st.librarySection,
        initialStoryId: st.libraryStoryId,
        renderMathInline,
        renderMathBlock,
        esc,
      };
    }

    function renderOverviewFallback(hostEl) {
      const stats = computeDesktopStats();
      const cs = getCloudStateSafe();
      const prog = getProgressSafe();
      const masteredSet = new Set(prog.masteredIds || []);
      const nextOp = operators.find((o) => !masteredSet.has(`op-${o.slug}`)) || operators[0];
      const ringsHtml =
        root.SQX_VIZ && typeof root.SQX_VIZ.renderActivityRings === 'function'
          ? root.SQX_VIZ.renderActivityRings({
              quizDone: stats.todayDone,
              quizTarget: 10,
              cardDone: stats.ivMastered,
              cardTarget: Math.max(10, stats.ivTotal),
              studyMins: Math.min(30, stats.todayDone * 5 + 8),
              studyTarget: 30,
              streakDays: stats.streakDays,
              size: 118,
            })
          : '';
      const radarHtml =
        root.SQX_VIZ && typeof root.SQX_VIZ.renderMasteryRadar === 'function'
          ? root.SQX_VIZ.renderMasteryRadar(
              {
                arch: stats.masteredCount > 0 ? Math.min(100, Math.round((stats.masteredCount / 30) * 100)) : 0,
                operators: Math.round((stats.opsMastered / Math.max(1, stats.opsTotal)) * 100),
                systems: stats.examPassed > 0 ? Math.min(100, Math.round((stats.examPassed / 15) * 100)) : 0,
                training: Math.round((stats.ivMastered / Math.max(1, stats.ivTotal)) * 100),
              },
              148
            )
          : '';

      hostEl.innerHTML = `
        <div class="sqx-dt-ov-fallback sqx-dt-scroll">
          <div class="sqx-dt-ov-hero">
            <div class="sqx-dt-ov-hero-l">
              ${renderMiniRankAvatarHtml(cs, 'me')}
              <div>
                <div class="sqx-dt-ov-kicker">三七弦 · LLM STUDIO 今日学习总览</div>
                <h1 class="sqx-dt-ov-title">${esc(cs.loggedIn ? cs.displayName + '，继续今日深研' : '欢迎回到三七弦旗舰工作台')}</h1>
                <div class="sqx-dt-ov-sub">${esc(cs.tierInfo.name)} · 累计掌握 ${stats.masteredCount} 项 · 连续打卡 ${stats.streakDays} 天</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="sqx-dt-btn" data-action="open-cloud">${cs.loggedIn ? '云端同步' : '登录云同步'}</button>
              ${nextOp ? `<button type="button" class="sqx-dt-btn sqx-dt-btn-accent" data-jump-op="${esc(nextOp.slug)}" title="${esc(nextOp.title)}">继续手撕：${esc(getArenaShortLabel(nextOp.slug, nextOp.title))} →</button>` : ''}
            </div>
          </div>

          <div class="sqx-dt-ov-bento">
            <div class="sqx-dt-card sqx-dt-ov-ring-card">
              <div class="sqx-dt-section-label">今日学习活动环</div>
              <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
                ${ringsHtml ? `<div>${ringsHtml}</div>` : ''}
                <div style="display:flex;flex-direction:column;gap:8px;flex:1;min-width:140px;">
                  <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">算子手撕进度</div><div class="sqx-dt-kpi-val">${stats.opsMastered} / ${stats.opsTotal}</div></div>
                  <div class="sqx-dt-kpi"><div class="sqx-dt-kpi-label">大厂面经吃透</div><div class="sqx-dt-kpi-val">${stats.ivMastered} / ${stats.ivTotal}</div></div>
                </div>
              </div>
            </div>

            <div class="sqx-dt-card">
              <div class="sqx-dt-section-label">四维能力雷达</div>
              <div style="display:flex;align-items:center;justify-content:center;min-height:140px;">
                ${radarHtml || `<div style="color:var(--n-ink-3);font-size:12px;">已覆盖架构 / 算子 / 推理系统 / 面试四维体系</div>`}
              </div>
            </div>
          </div>

          <div class="sqx-dt-section-label" style="margin-top:16px;">常用工作台</div>
          <div class="sqx-dt-ov-grid">
            ${[
              { mode: 'arena', tag: `${stats.opsTotal} 题`, title: '算子手撕台', desc: '实时光学网络流、离线四维契约自检与语法维度诊断' },
              { mode: 'flashcards', tag: `${stats.ivTotal} 题`, title: '大厂面经精研台', desc: '无剧透盲测题干、四维采分清单与 15 分钟模拟考' },
              { mode: 'sandboxes', tag: `${stats.sandboxesTotal} 案`, title: '生产排障沙盘', desc: '线上取证终端、手算验算关与首答锁分决策树' },
              { mode: 'workbench', tag: `${stats.modelsTotal} 模型`, title: '架构解剖工作台', desc: '交互式微架构拓扑图、组件张量规格与双机对照' },
              { mode: 'monographs', tag: `${stats.modulesTotal} 篇`, title: '五层深潜专论', desc: 'MLA / MoE / KV Serving / GRPO 推导源码与核验' },
              { mode: 'vram', tag: `${stats.benchmarksTotal} 榜`, title: '显存演算与榜单', desc: '实时 Roofline 算存比曲线、多卡吞吐与前沿榜单' },
            ]
              .map(
                (card) => `
                <button type="button" class="sqx-dt-ov-launch" data-mode="${card.mode}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                    <strong>${esc(card.title)}</strong>
                    <span class="sqx-dt-pill font-mono">${esc(card.tag)}</span>
                  </div>
                  <span>${esc(card.desc)}</span>
                </button>`
              )
              .join('')}
          </div>
        </div>
      `;
    }

    function renderLibraryFallback(hostEl) {
      const stories = typeof api.getStories === 'function' ? (api.getStories() || []) : [];
      const activeStory = stories.find((s) => String(s.id) === String(st.libraryStoryId)) || stories[0] || null;
      const storyContent = activeStory && typeof api.getStoryContent === 'function' ? api.getStoryContent(activeStory.id) : null;
      hostEl.innerHTML = `
        <div class="sqx-dt-ov-fallback sqx-dt-scroll">
          <div class="sqx-dt-ov-hero" style="margin-bottom:16px;">
            <div>
              <div class="sqx-dt-ov-kicker">三七弦 · 体系与故事藏馆</div>
              <h1 class="sqx-dt-ov-title">49 章七厂研发故事 · 125 节点学习路线 · 微课与专栏</h1>
              <div class="sqx-dt-ov-sub">完整离线藏馆模块已准备就绪，可直接精读七大前沿实验室技术演进。</div>
            </div>
            <div class="sqx-dt-seg" data-seg-id="lib-fb-sec">
              ${[
                { id: 'roadmap', lbl: '学习路线' },
                { id: 'journey', lbl: '十关微课' },
                { id: 'stories', lbl: `研发故事 (${stories.length || 49})` },
                { id: 'blog', lbl: '面试专栏' },
              ]
                .map((s) => `<button type="button" class="sqx-dt-seg-btn${st.librarySection === s.id ? ' is-active' : ''}" data-lib-fb-sec="${s.id}">${s.lbl}</button>`)
                .join('')}
            </div>
          </div>
          ${stories.length ? `
            <div class="sqx-dt-lib-fb-grid">
              <div class="sqx-dt-card sqx-dt-scroll" style="max-height:520px;padding:8px;">
                ${stories.slice(0, 49).map((s) => `
                  <button type="button" class="sqx-dt-op-row${activeStory && s.id === activeStory.id ? ' is-active' : ''}" style="grid-template-columns:46px minmax(0,1fr);" data-lib-fb-story="${esc(s.id)}">
                    <span class="sqx-dt-op-no">${esc(s.id)}</span>
                    <div style="min-width:0;">
                      <div class="sqx-dt-op-title">${esc(s.title || s.id)}</div>
                      <div class="sqx-dt-op-sub">${esc(s.company || '')}</div>
                    </div>
                  </button>`).join('')}
              </div>
              <div class="sqx-dt-card sqx-dt-scroll" style="max-height:520px;">
                ${activeStory ? `
                  <div class="sqx-dt-section-label">${esc(activeStory.id)} · ${esc(activeStory.company || '')}</div>
                  <h2 style="margin:0 0 10px;font-size:18px;font-weight:700;">${esc(activeStory.title || '')}</h2>
                  <div class="sqx-dt-prose">${renderParagraphs((storyContent && (storyContent.summary || storyContent.markdown || storyContent.content)) || activeStory.summary || '请加载 desktop-library.js 查看完整图文精读视图。')}</div>
                ` : ''}
              </div>
            </div>
          ` : '<div class="sqx-dt-card" style="text-align:center;color:var(--n-ink-3);padding:36px;">正在等待体系与故事模块 (SQX_DESKTOP_LIBRARY) 加载…</div>'}
        </div>
      `;
    }

    function renderModuleFallback(hostEl, cfg) {
      if (!hostEl) return;
      const info = cfg || {};
      hostEl.innerHTML = `
        <div class="sqx-dt-ov-fallback sqx-dt-scroll">
          <div class="sqx-dt-ov-hero">
            <div>
              <div class="sqx-dt-ov-kicker">${esc(info.kicker || '三七弦 · LLM STUDIO')}</div>
              <h1 class="sqx-dt-ov-title">${esc(info.title || '正在准备模块视图')}</h1>
              <div class="sqx-dt-ov-sub">${esc(info.sub || '请确认对应原生功能模块已载入运行目录。')}</div>
            </div>
            <button type="button" class="sqx-dt-btn sqx-dt-ov-launch" style="padding:0 14px;height:32px;flex-direction:row;align-items:center;" data-mode="overview">返回今日学习总览</button>
          </div>
        </div>
      `;
    }

    function mountOverviewView() {
      unmountCustomView();
      st.customViewMode = 'overview';
      if (root.SQX_DESKTOP_OVERVIEW && typeof root.SQX_DESKTOP_OVERVIEW.mount === 'function') {
        try {
          const res = root.SQX_DESKTOP_OVERVIEW.mount(customHost, Object.assign(buildSubViewApi(), { viewMode: 'learning' }));
          if (typeof res === 'function') st.customViewCleanup = res;
          else if (res && typeof res === 'object') st.customViewController = res;
          return;
        } catch (_err) {
          /* fall through to graceful built-in overview */
        }
      }
      renderOverviewFallback(customHost);
    }

    function mountGalleryView() {
      unmountCustomView();
      st.customViewMode = 'gallery';
      if (root.SQX_DESKTOP_OVERVIEW && typeof root.SQX_DESKTOP_OVERVIEW.mount === 'function') {
        try {
          const res = root.SQX_DESKTOP_OVERVIEW.mount(customHost, Object.assign(buildSubViewApi(), { viewMode: 'gallery' }));
          if (typeof res === 'function') st.customViewCleanup = res;
          else if (res && typeof res === 'object') st.customViewController = res;
          return;
        } catch (_err) {
          /* fall through to graceful built-in overview */
        }
      }
      renderOverviewFallback(customHost);
    }

    function mountCommunityView() {
      unmountCustomView();
      st.customViewMode = 'community';
      const mod = root.SQX_COMMUNITY_FEED;
      if (mod && typeof mod.mount === 'function') {
        try {
          const res = mod.mount(customHost, {
            compact: false,
            onJumpResource: handleJumpResource,
            showToast,
          });
          if (typeof res === 'function') st.customViewCleanup = res;
          else if (res && typeof res === 'object') st.customViewController = res;
          syncCommunityBadge();
          return;
        } catch (_err) {
          /* fall through to graceful fallback */
        }
      }
      renderModuleFallback(customHost, {
        kicker: '三七弦 · 弦音社区',
        title: '三七弦 · 弦音社区研记广场',
        sub: '正在等待弦音社区模块 (SQX_COMMUNITY_FEED) 加载，支持七厂色标、四路径快筛与本地发研记。',
      });
    }

    function mountLabsView() {
      unmountCustomView();
      st.customViewMode = 'labs';
      const mod = root.SQX_LABS_STUDIO;
      if (mod && typeof mod.mount === 'function') {
        try {
          const opts = {
            compact: false,
            onOpenModel: selectModel,
            onOpenOperator: selectOperator,
            showToast,
          };
          if (st.labsInitialTab) opts.initialLab = st.labsInitialTab;
          const res = mod.mount(customHost, opts);
          if (typeof res === 'function') st.customViewCleanup = res;
          else if (res && typeof res === 'object') st.customViewController = res;
          return;
        } catch (_err) {
          /* fall through to graceful fallback */
        }
      }
      renderModuleFallback(customHost, {
        kicker: '三七弦 · 交互式原理实验室',
        title: 'BPE 分词沙盒 · 采样百抽实验 · 注意力掩码 · 三机雷达对比',
        sub: '正在等待交互实验室模块 (SQX_LABS_STUDIO) 加载。',
      });
    }

    function mountTimelineView() {
      unmountCustomView();
      st.customViewMode = 'timeline';
      const mod = root.SQX_ATLAS_TIMELINE;
      const mountFn = mod && (typeof mod.mountTimeline === 'function' ? mod.mountTimeline : (typeof mod.mount === 'function' ? mod.mount : null));
      if (mountFn) {
        try {
          const res = mountFn.call(mod, customHost, {
            compact: false,
            onOpenModel: selectModel,
            showToast,
          });
          if (typeof res === 'function') st.customViewCleanup = res;
          else if (res && typeof res === 'object') st.customViewController = res;
          return;
        } catch (_err) {
          /* fall through to graceful fallback */
        }
      }
      renderModuleFallback(customHost, {
        kicker: '三七弦 · 演化时间轴 (2018–2026)',
        title: '八年三条主线大模型技术演化与 32 项关键节点',
        sub: '正在等待演化时间轴模块 (SQX_ATLAS_TIMELINE) 加载。',
      });
    }

    function mountLibraryView() {
      unmountCustomView();
      st.customViewMode = 'library';
      if (root.SQX_DESKTOP_LIBRARY && typeof root.SQX_DESKTOP_LIBRARY.mount === 'function') {
        try {
          const res = root.SQX_DESKTOP_LIBRARY.mount(customHost, buildSubViewApi());
          if (typeof res === 'function') st.customViewCleanup = res;
          else if (res && typeof res === 'object') {
            st.customViewController = res;
            if (st.libraryStoryId && typeof res.openStory === 'function') {
              res.openStory(st.libraryStoryId);
            } else if (st.librarySection && typeof res.openSection === 'function') {
              res.openSection(st.librarySection, st.librarySectionExtra || undefined);
            }
          }
          return;
        } catch (_err) {
          /* fall through to graceful built-in library */
        }
      }
      renderLibraryFallback(customHost);
    }

    function renderLazyWorkspaceShell(mode) {
      const labelMap = {
        flashcards: '正在按需加载 59 题大厂面经库…',
        sandboxes: '正在按需加载 6 案生产排障沙盘…',
        monographs: '正在按需加载 5 篇五层深潜专论…',
        workbench: '正在按需加载 154 模型细粒度组件解剖数据…',
        library: '正在按需加载体系与书房离线数据…',
      };
      const msg = labelMap[mode] || '正在按需加载离线工作台数据…';
      if (CUSTOM_MODE_SET[mode] && customHost) {
        customHost.innerHTML = `<div class="sqx-dt-lazy-loading"><strong>${esc(msg)}</strong><span>离线本地数据包即时载入</span></div>`;
        return;
      }
      leftPane.innerHTML = `<div class="sqx-dt-lazy-loading"><strong>${esc(msg)}</strong><span>首次进入按需挂载，随后零延迟切换</span></div>`;
      rightPane.innerHTML = `<div class="sqx-dt-lazy-loading"><span>准备详览画布…</span></div>`;
    }

    function triggerViewEnterAnimation(isCustom) {
      if (!st.animateViewEnter) return;
      st.animateViewEnter = false;
      const targets = isCustom ? [customHost] : [leftPane, rightPane];
      for (let i = 0; i < targets.length; i++) {
        const el = targets[i];
        if (!el) continue;
        el.classList.remove('sqx-view-enter');
        void el.offsetWidth;
        el.classList.add('sqx-view-enter');
      }
    }

    /* ---------- 总渲染调度 ---------- */
    function renderWorkspace() {
      applyTaskWidth(st.mode === 'vram' && st.vramSubTab === 'bench' ? 'benchmarks' : st.mode);
      const isArenaCatalog = st.mode === 'arena' && !st.opDetailOpen;
      const isArenaDetail = st.mode === 'arena' && st.opDetailOpen;
      const isCustom = Boolean(CUSTOM_MODE_SET[st.mode]) || isArenaCatalog;
      const isScrollableCustom = Boolean(SCROLLABLE_CUSTOM_MODE_SET[st.mode]) || isArenaCatalog;
      workspaceEl.classList.toggle('is-custom-view', isCustom);
      workspaceEl.classList.toggle('is-arena-detail', isArenaDetail);
      workspaceEl.classList.toggle('is-flashcards-view', st.mode === 'flashcards');
      if (!isArenaDetail && st.opBridgeObserver) {
        try { st.opBridgeObserver.disconnect(); } catch (_err) { /* ignore */ }
        st.opBridgeObserver = null;
      }
      if (customHost) {
        customHost.hidden = !isCustom;
        customHost.classList.toggle('is-scrollable', isScrollableCustom);
        customHost.classList.toggle('sqx-dt-scroll', isScrollableCustom);
      }

      const neededDatasets = getDatasetsForMode(st.mode);
      const pendingDatasets = getPendingDatasets(neededDatasets);
      if (pendingDatasets.length && api && typeof api.ensureDataset === 'function') {
        if (!isCustom) unmountCustomView();
        renderLazyWorkspaceShell(st.mode);
        triggerViewEnterAnimation(isCustom);
        const reqSeq = ++workspaceLoadSeq;
        const targetMode = st.mode;
        Promise.resolve(api.ensureDataset(pendingDatasets))
          .then(() => {
            if (isUnmounted || reqSeq !== workspaceLoadSeq) return;
            if (pendingDatasets.indexOf('deep') !== -1) refreshDeepData();
            if (st.mode === targetMode) {
              renderRail();
              syncTitlebar();
              renderWorkspace();
            }
          })
          .catch(() => {
            if (isUnmounted || reqSeq !== workspaceLoadSeq) return;
            if (st.mode === targetMode) {
              if (targetMode === 'flashcards') renderFlashcards();
              else if (targetMode === 'sandboxes') renderSandboxes();
              else if (targetMode === 'monographs') renderDeepModules();
              else if (targetMode === 'workbench') renderModelComponentsWorkbench();
              else if (targetMode === 'library') mountLibraryView();
            }
          });
        return;
      }
      if (neededDatasets.indexOf('deep') !== -1 && (!deepModules.length || !interviews.length)) {
        refreshDeepData();
      }

      if (st.mode === 'overview') {
        mountOverviewView();
        triggerViewEnterAnimation(true);
        return;
      }
      if (st.mode === 'gallery') {
        mountGalleryView();
        triggerViewEnterAnimation(true);
        return;
      }
      if (st.mode === 'community') {
        mountCommunityView();
        triggerViewEnterAnimation(true);
        return;
      }
      if (st.mode === 'labs') {
        mountLabsView();
        triggerViewEnterAnimation(true);
        return;
      }
      if (st.mode === 'timeline') {
        mountTimelineView();
        triggerViewEnterAnimation(true);
        return;
      }
      if (st.mode === 'library') {
        mountLibraryView();
        triggerViewEnterAnimation(true);
        return;
      }

      unmountCustomView();
      if (st.mode === 'arena') {
        if (!st.opDetailOpen) {
          renderArenaCatalog(customHost);
          triggerViewEnterAnimation(true);
          return;
        }
        renderArenaDetail();
      }
      else if (st.mode === 'flashcards') renderFlashcards();
      else if (st.mode === 'sandboxes') renderSandboxes();
      else if (st.mode === 'workbench') renderModelComponentsWorkbench();
      else if (st.mode === 'monographs') renderDeepModules();
      else if (st.mode === 'vram') renderVramMode();
      triggerViewEnterAnimation(false);
    }

    function renderAll() {
      renderRail();
      syncTitlebar();
      renderWorkspace();
    }

    function setMode(nextMode, opts) {
      const cfg = opts || {};
      let resolved = String(nextMode || '').trim();
      if (resolved === 'today' || resolved === 'home') resolved = 'overview';
      else if (resolved === 'feed' || resolved === 'square' || resolved === 'posts') resolved = 'community';
      else if (resolved === 'lab' || resolved === 'playground') resolved = 'labs';
      else if (resolved === 'interviews' || resolved === 'interview') resolved = 'flashcards';
      else if (resolved === 'sandbox') resolved = 'sandboxes';
      else if (resolved === 'deep' || resolved === 'modules') resolved = 'monographs';
      else if (resolved === 'arch' || resolved === 'inspector') resolved = 'workbench';
      else if (resolved === 'evolution' || resolved === 'history') resolved = 'timeline';
      else if (resolved === 'planner' || resolved === 'schedule' || resolved === 'plan') {
        openLibrarySection('planner', cfg);
        return;
      } else if (resolved === 'hall' || resolved === 'leaderboard' || resolved === 'achievements') {
        openLibrarySection('hall', cfg);
        return;
      }
      if (resolved === 'benchmarks') {
        st.mode = 'vram';
        st.vramSubTab = 'bench';
        haptic('tick');
        renderAll();
        return;
      }
      if (resolved === 'workbench' && cfg.subTab === 'modules') {
        resolved = 'monographs';
      } else if (resolved === 'workbench' && cfg.subTab === 'sandboxes') {
        resolved = 'sandboxes';
      }
      if (!MODES.some((m) => m.id === resolved)) return;

      if (resolved === 'arena') {
        if (cfg.slug) {
          const foundOp = operators.find((o) => o.slug === cfg.slug || o.id === cfg.slug);
          if (foundOp) st.opSlug = foundOp.slug;
          st.opDetailOpen = true;
        } else {
          st.opDetailOpen = false;
        }
      } else if (resolved === 'vram' && cfg.subTab) {
        st.vramSubTab = cfg.subTab;
      } else if (resolved === 'workbench') {
        st.deepSubTab = 'models';
      } else if (resolved === 'monographs') {
        st.deepSubTab = 'modules';
      } else if (resolved === 'sandboxes') {
        st.deepSubTab = 'sandboxes';
      } else if (resolved === 'labs') {
        if (cfg.initialLab || cfg.lab || cfg.tab) {
          st.labsInitialTab = String(cfg.initialLab || cfg.lab || cfg.tab);
        }
      } else if (resolved === 'library') {
        if (cfg.section) {
          st.librarySection = cfg.section;
          st.librarySectionExtra = cfg.extra || cfg;
        }
        if (cfg.storyId) st.libraryStoryId = cfg.storyId;
      }

      if (st.mode !== resolved) {
        st.mode = resolved;
        st.animateViewEnter = true;
        haptic('tick');
      }
      renderAll();
    }

    function selectModel(key) {
      const resolvedKey = key && typeof key === 'object' ? (key.key || key.modelKey || key.id) : key;
      if (!resolvedKey) return;
      st.modelKey = resolvedKey;
      st.selectedCompId = '';
      st.compareMode = false;
      st.deepSubTab = 'models';
      if (st.compareModelKey === resolvedKey) {
        const alt = flagships.find((m) => m.key !== resolvedKey) || allModels.find((m) => m.key !== resolvedKey);
        if (alt) st.compareModelKey = alt.key;
      }
      if (st.mode !== 'vram') {
        st.mode = 'workbench';
      }
      renderAll();
    }

    function selectOperator(slug) {
      const resolvedSlug = slug && typeof slug === 'object' ? (slug.slug || slug.id) : slug;
      if (resolvedSlug) {
        const found = operators.find((o) => o.slug === resolvedSlug || o.id === resolvedSlug);
        st.opSlug = found ? found.slug : resolvedSlug;
      }
      st.opDetailOpen = true;
      st.opDiagTrayCollapsed = false;
      st.opDiffFilter = 'all';
      st.opSearch = '';
      st.mode = 'arena';
      st.animateViewEnter = true;
      renderAll();
    }

    function selectInterview(id) {
      const resolvedId = id && typeof id === 'object' ? (id.id || id.rawId) : id;
      if (resolvedId) {
        const clean = String(resolvedId).replace(/^interview:/, '');
        const found = interviews.find((iv) => iv.rawId === clean || iv.id === resolvedId || iv.id === `interview:${clean}`);
        st.ivSelectedId = found ? found.id : `interview:${clean}`;
      }
      st.ivDomain = 'all';
      st.ivSearch = '';
      st.ivReviewOnly = false;
      st.mode = 'flashcards';
      renderAll();
    }

    function selectDeepModule(id) {
      const resolvedId = id && typeof id === 'object' ? id.id : id;
      if (resolvedId) {
        const found = deepModules.find((m) => m.id === resolvedId);
        st.deepModId = found ? found.id : resolvedId;
      }
      st.deepSubTab = 'modules';
      st.mode = 'monographs';
      renderAll();
    }

    function selectSandbox(id) {
      const resolvedId = id && typeof id === 'object' ? id.id : id;
      if (resolvedId) {
        const found = caseSandboxes.find((c) => c.id === resolvedId);
        st.sandboxId = found ? found.id : resolvedId;
      }
      st.deepSubTab = 'sandboxes';
      st.mode = 'sandboxes';
      renderAll();
    }

    function openLibrarySection(section, extra) {
      const raw = String(section || '').trim().toLowerCase();
      const aliasMap = {
        plan: 'planner',
        schedule: 'planner',
        leaderboard: 'hall',
        achievements: 'hall',
        rank: 'hall',
        glossary: 'reference',
        formulas: 'reference',
      };
      const normalized = aliasMap[raw] || raw;
      const valid = ['roadmap', 'journey', 'scenarios', 'stories', 'blog', 'papers', 'reference', 'columns', 'editorial', 'planner', 'hall'];
      if (normalized && valid.indexOf(normalized) !== -1) {
        st.librarySection = normalized;
      }
      const nextExtra = extra && typeof extra === 'object' ? Object.assign({}, extra) : {};
      if (raw === 'glossary') nextExtra.refSub = 'glossary';
      if (raw === 'formulas') nextExtra.refSub = 'formulas';
      if (raw === 'scenarios') nextExtra.journeySub = 'scenarios';
      st.librarySectionExtra = Object.keys(nextExtra).length ? nextExtra : null;
      st.libraryStoryId = '';
      if (st.mode === 'library' && st.customViewController && typeof st.customViewController.openSection === 'function') {
        try {
          st.customViewController.openSection(st.librarySection, st.librarySectionExtra || undefined);
          renderRail();
          syncTitlebar();
          return;
        } catch (_err) {
          /* re-mount cleanly */
        }
      }
      st.mode = 'library';
      renderAll();
    }

    function openStory(id) {
      st.librarySection = 'stories';
      st.libraryStoryId = id ? String(id) : '';
      if (st.mode === 'library' && st.customViewController && typeof st.customViewController.openStory === 'function') {
        try {
          st.customViewController.openStory(st.libraryStoryId);
          syncTitlebar();
          return;
        } catch (_err) {
          /* re-mount cleanly */
        }
      }
      st.mode = 'library';
      renderAll();
    }

    /* ---------- 统一事件委托 ---------- */
    function onRootClick(e) {
      const target = e.target;

      /* 云端登录/同步弹窗交互 */
      if (target.closest('[data-cloud-modal-close]') && (!target.closest('.sqx-dt-modal-card') || target.closest('button[data-cloud-modal-close]'))) {
        closeCloudModal();
        haptic('tick');
        return;
      }

      if (target.closest('[data-cloud-sync-now]')) {
        if (root.SQX_CLOUD && typeof root.SQX_CLOUD.syncNow === 'function') {
          haptic('tick');
          renderCloudModal();
          Promise.resolve(root.SQX_CLOUD.syncNow()).then((res) => {
            if (isUnmounted) return;
            syncCloudPill();
            if (st.cloudModalOpen) renderCloudModal(res && !res.ok ? res.error : '');
            showToast(res && res.ok ? '已与三七弦云端双向同步' : ((res && res.error) || '当前离线，本地进度已保留'), {
              tone: res && res.ok ? 'ok' : 'review',
              duration: 2600,
            });
          });
        }
        return;
      }

      if (target.closest('[data-cloud-logout]')) {
        if (root.SQX_CLOUD && typeof root.SQX_CLOUD.logout === 'function') {
          haptic('tick');
          Promise.resolve(root.SQX_CLOUD.logout()).then(() => {
            if (isUnmounted) return;
            closeCloudModal();
            syncCloudPill();
            if (st.mode === 'overview') renderWorkspace();
            showToast('已退出云端账号，本地进度完整保留', { tone: 'ok', duration: 2400 });
          });
        }
        return;
      }

      /* 架构解剖交互式 SVG 拓扑点击联动 -> 脉冲高亮拓扑块 + 下方对应组件与张量流铭牌 */
      const vizBlockNode = target.closest('[data-viz-block]');
      if (vizBlockNode && st.mode === 'workbench' && !st.compareMode) {
        const blockId = vizBlockNode.getAttribute('data-viz-block');
        const model = getModelSafe(st.modelKey);
        const comps = getModelComponentsSafe(model);
        const matched = resolveComponentForVizBlock(blockId, comps);
        if (matched) {
          st.selectedCompId = matched.id;
          haptic('pluck');
          renderModelComponentsDetail();
          pulseActiveArchSelection(true);
        }
        return;
      }

      /* Arena 掩码热图收起/展开 */
      if (target.closest('[data-op-viz-toggle]')) {
        st.opVizCollapsed = !st.opVizCollapsed;
        haptic('tick');
        renderArenaDetail();
        return;
      }

      /* Fallback Library 切换 */
      const libSecBtn = target.closest('[data-lib-fb-sec]');
      if (libSecBtn) {
        st.librarySection = libSecBtn.getAttribute('data-lib-fb-sec');
        haptic('tick');
        syncTitlebar();
        renderLibraryFallback(customHost);
        return;
      }

      const libStoryBtn = target.closest('[data-lib-fb-story]');
      if (libStoryBtn) {
        st.libraryStoryId = libStoryBtn.getAttribute('data-lib-fb-story');
        haptic('pluck');
        renderLibraryFallback(customHost);
        return;
      }

      if (target.closest('[data-toast-undo]')) {
        const fn = st.toastUndoFn;
        hideToast();
        if (typeof fn === 'function') fn();
        return;
      }

      if (st.deskQueueOpen && !target.closest('.sqx-dt-desk-wrap')) {
        st.deskQueueOpen = false;
        syncDeskQueueUI();
      }

      /* Desk Queue 交互 */
      const deskJump = target.closest('[data-desk-jump]');
      if (deskJump) {
        const idx = Number(deskJump.getAttribute('data-desk-jump'));
        const items = getDeskQueueItems();
        if (items[idx]) openDeskQueueItem(items[idx]);
        return;
      }

      const deskRm = target.closest('[data-desk-rm]');
      if (deskRm) {
        const id = deskRm.getAttribute('data-desk-rm');
        removeDeskQueueItem(id);
        haptic('tick');
        syncDeskQueueUI();
        return;
      }

      if (target.closest('[data-desk-clear]')) {
        clearDeskQueueAll();
        st.deskQueueOpen = false;
        haptic('tick');
        syncDeskQueueUI();
        return;
      }

      /* 侧栏双域切换（学习 ↔ 展廊与社区） */
      const domainSwitchBtn = target.closest('[data-domain-switch]');
      if (domainSwitchBtn) {
        const nextDomain = domainSwitchBtn.getAttribute('data-domain-switch');
        if (nextDomain) switchDomain(nextDomain);
        return;
      }

      /* Sidebar 模式切换（双域 7+7 项，含学习域直达技能树/微课与展廊域直达藏书馆） */
      const railNavBtn = target.closest('.sqx-dt-rail-nav-btn[data-nav-key]');
      if (railNavBtn) {
        openNavItem(railNavBtn.getAttribute('data-nav-key'));
        return;
      }
      const railModeBtn = target.closest('.sqx-dt-rail-nav-btn[data-mode], .sqx-dt-ov-launch[data-mode]');
      if (railModeBtn) {
        setMode(railModeBtn.getAttribute('data-mode'));
        return;
      }

      /* 顶栏与底栏公共动作 */
      const actionBtn = target.closest('[data-action]');
      if (actionBtn) {
        const act = actionBtn.getAttribute('data-action');
        if (act === 'brand-home' || act === 'rail-role-jump') {
          setMode('overview');
        } else if (act === 'domain-home') {
          openNavItem(st.domain === 'gallery' ? 'gallery' : 'overview');
        } else if (act === 'toggle-sidebar') {
          toggleSidebarCollapsed();
        } else if (act === 'open-cloud') {
          openCloudModalSafe();
        } else if (act === 'goto-workbench') {
          st.deepSubTab = 'models';
          setMode('workbench');
        } else if (act === 'goto-vram') {
          st.vramSubTab = 'calc';
          setMode('vram');
        } else if (act === 'goto-flashcards') {
          setMode('flashcards');
        } else if (act === 'toggle-desk-queue') {
          st.deskQueueOpen = !st.deskQueueOpen;
          haptic('tick');
          syncDeskQueueUI();
        } else if (act === 'open-palette') {
          openPaletteSafe('');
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
          showToast(nextTheme === 'dark' ? '已切换至黑曜石暗场模式' : '已切换至光学浅色模式', { tone: 'ok', duration: 2000 });
        } else if (act === 'toggle-sound') {
          if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.setSoundEnabled === 'function') {
            const next = !isSoundOn();
            root.SQX_HAPTICS.setSoundEnabled(next);
            if (next) haptic('pluck');
            syncSoundButton();
          }
        } else if (act === 'check-update') {
          triggerUpdateCheck();
        } else if (act === 'apply-update') {
          haptic('pluck');
          if (root.SQX_UPDATER && typeof root.SQX_UPDATER.applyUpdate === 'function') {
            try {
              const res = root.SQX_UPDATER.applyUpdate();
              if (res && typeof res.catch === 'function') {
                res.catch(() => {
                  if (isUnmounted) return;
                  syncUpdateUI();
                  showToast('当前离线，稍后再试', { tone: 'review', duration: 3000 });
                });
              }
            } catch (_err) {
              showToast('当前离线，稍后再试', { tone: 'review', duration: 3000 });
            }
            syncUpdateUI();
          }
        }
        return;
      }

      /* 跨模块直跳：算子 */
      const jumpOpBtn = target.closest('[data-jump-op]');
      if (jumpOpBtn) {
        const slug = jumpOpBtn.getAttribute('data-jump-op');
        if (slug) {
          haptic('pluck');
          selectOperator(slug);
        }
        return;
      }

      /* ---------- MODE 1: Arena 交互 ---------- */
      if (target.closest('[data-op-check-close]')) {
        delete st.opCheckResults[st.opSlug];
        const checkHostEl = rightPane.querySelector('[data-slot="op-check-host"]');
        if (checkHostEl) checkHostEl.innerHTML = '';
        return;
      }

      if (target.closest('[data-op-back]')) {
        st.opDetailOpen = false;
        st.animateViewEnter = true;
        haptic('tick');
        renderAll();
        return;
      }

      const opStepBtn = target.closest('[data-op-step]');
      if (opStepBtn && !opStepBtn.disabled) {
        const delta = Number(opStepBtn.getAttribute('data-op-step')) || 0;
        const curIdx = operators.findIndex((o) => o.slug === st.opSlug);
        const nextIdx = Math.max(0, Math.min(operators.length - 1, curIdx + delta));
        if (operators[nextIdx] && nextIdx !== curIdx) {
          st.opSlug = operators[nextIdx].slug;
          st.opDetailOpen = true;
          st.opDiagTrayCollapsed = false;
          haptic('pluck');
          syncTitlebar();
          renderArenaDetail();
        }
        return;
      }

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
        st.opDetailOpen = true;
        st.opDiagTrayCollapsed = false;
        st.animateViewEnter = true;
        haptic('pluck');
        renderAll();
        return;
      }

      const opTabBtn = target.closest('[data-op-tab]');
      if (opTabBtn) {
        st.opSpecTab = opTabBtn.getAttribute('data-op-tab');
        haptic('tick');
        renderArenaDetail();
        return;
      }

      const opFuBtn = target.closest('[data-op-fu-toggle]');
      if (opFuBtn) {
        const fk = opFuBtn.getAttribute('data-op-fu-toggle');
        st.opFollowupsOpen[fk] = !st.opFollowupsOpen[fk];
        haptic('tick');
        renderArenaDetail();
        return;
      }

      if (target.closest('[data-op-hint-next]')) {
        st.opHintsRevealed[st.opSlug] = (st.opHintsRevealed[st.opSlug] || 0) + 1;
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
        if (typeof api.markCard === 'function') api.markCard(id, wasMastered ? 'undo' : 'mastered');
        haptic('commitOk');
        renderArena();
        syncTitlebar();
        if (root.SQX_CLOUD && typeof root.SQX_CLOUD.getState === 'function' && root.SQX_CLOUD.getState().loggedIn) {
          if (typeof root.SQX_CLOUD.syncNow === 'function') {
            Promise.resolve(root.SQX_CLOUD.syncNow()).catch(() => {});
          }
        }
        showToast(wasMastered ? '已取消算子掌握标记' : `已标记掌握算子 · ${slug}`, {
          tone: 'ok',
          undoLabel: '撤销',
          onUndo: () => {
            if (typeof api.markCard === 'function') api.markCard(id, wasMastered ? 'mastered' : 'undo');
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
          if (typeof api.saveNote === 'function') api.saveNote(`arena_draft:${op.slug}`, op.starterCode || '');
          haptic('tick');
          renderArenaDetail();
        }
        return;
      }

      if (target.closest('[data-op-copy]')) {
        const editor = rightPane.querySelector('[data-op-editor]');
        const text = editor ? editor.value : '';
        copyToClipboard(text, () => {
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
                btn.textContent = '复制';
              }
            }, 1600);
          }
        });
        return;
      }

      /* ---------- MODE 2: 深解兼容跳转 ---------- */
      const deepSubBtn = target.closest('[data-deep-sub]');
      if (deepSubBtn) {
        const sub = deepSubBtn.getAttribute('data-deep-sub');
        haptic('tick');
        if (sub === 'modules') setMode('monographs');
        else if (sub === 'sandboxes') setMode('sandboxes');
        else setMode('workbench');
        return;
      }

      const coFilterBtn = target.closest('[data-wb-co-filter]');
      if (coFilterBtn) {
        st.modelCompanyFilter = coFilterBtn.getAttribute('data-wb-co-filter');
        haptic('tick');
        renderModelComponentsWorkbench();
        return;
      }

      const pickModelBtn = target.closest('[data-pick-model]');
      if (pickModelBtn) {
        const nextKey = pickModelBtn.getAttribute('data-pick-model');
        st.modelKey = nextKey;
        st.selectedCompId = '';
        if (st.compareModelKey === nextKey) {
          const alt = flagships.find((m) => m.key !== nextKey) || allModels.find((m) => m.key !== nextKey);
          if (alt) st.compareModelKey = alt.key;
        }
        haptic('pluck');
        syncTitlebar();
        leftPane.querySelectorAll('[data-pick-model]').forEach((el) => {
          el.classList.toggle('is-active', el.getAttribute('data-pick-model') === st.modelKey);
        });
        renderModelComponentsDetail();
        return;
      }

      const compBtn = target.closest('[data-wb-comp]');
      if (compBtn) {
        st.selectedCompId = compBtn.getAttribute('data-wb-comp');
        haptic('pluck');
        renderModelComponentsDetail();
        pulseActiveArchSelection(false);
        return;
      }

      if (target.closest('[data-wb-compare-toggle]')) {
        st.compareMode = !st.compareMode;
        haptic('tick');
        renderModelComponentsDetail();
        return;
      }

      const cmpQuickBtn = target.closest('[data-cmp-quick]');
      if (cmpQuickBtn) {
        st.compareModelKey = cmpQuickBtn.getAttribute('data-cmp-quick');
        haptic('tick');
        renderModelComponentsDetail();
        return;
      }

      /* 五层深潜交互 */
      const modPickBtn = target.closest('[data-deep-mod-pick]');
      if (modPickBtn) {
        st.deepModId = modPickBtn.getAttribute('data-deep-mod-pick');
        haptic('pluck');
        syncTitlebar();
        renderDeepModules();
        return;
      }

      const modTabBtn = target.closest('[data-deep-mod-tab]');
      if (modTabBtn) {
        st.deepModTab = modTabBtn.getAttribute('data-deep-mod-tab');
        haptic('tick');
        renderDeepModules();
        return;
      }

      if (target.closest('[data-mod-copy-code]')) {
        const mod = deepModules.find((m) => m.id === st.deepModId);
        if (mod && mod.code) {
          copyToClipboard(mod.code, () => {
            haptic('commitOk');
            showToast(`已复制 ${mod.id} 核心参考源码`, { tone: 'ok', duration: 2200 });
          });
        }
        return;
      }

      const modHintBtn = target.closest('[data-mod-hint-toggle]');
      if (modHintBtn) {
        const qid = modHintBtn.getAttribute('data-mod-hint-toggle');
        st.modExamHints[qid] = !st.modExamHints[qid];
        haptic('tick');
        renderDeepModules();
        return;
      }

      const modNumSubmit = target.closest('[data-mod-num-submit]');
      if (modNumSubmit) {
        const qid = modNumSubmit.getAttribute('data-mod-num-submit');
        const inputEl = rightPane.querySelector(`[data-mod-num-input="${qid}"]`);
        const mod = deepModules.find((m) => m.id === st.deepModId);
        const q = mod && Array.isArray(mod.exam) ? mod.exam.find((x) => x.id === qid) : null;
        if (q && inputEl) {
          const valStr = inputEl.value.trim();
          const num = parseFloat(valStr);
          if (!Number.isFinite(num)) {
            showToast('请输入有效数值后再核验', { tone: 'review', duration: 2200 });
            return;
          }
          const tol = Number.isFinite(Number(q.tolerance)) ? Number(q.tolerance) : 0.1;
          const ok = Math.abs(num - Number(q.answer)) <= tol;
          st.modExamAnswers[qid] = { val: valStr, ok, submitted: true };
          haptic(ok ? 'commitOk' : 'commitReview');
          renderDeepModules();
          showToast(ok ? '手算核验精准通过！' : '数值超出容差，请对照下方推导复盘', { tone: ok ? 'ok' : 'review', duration: 2600 });
        }
        return;
      }

      const modMcqBtn = target.closest('[data-mod-mcq]');
      if (modMcqBtn) {
        const qid = modMcqBtn.getAttribute('data-mod-mcq');
        const chosen = Number(modMcqBtn.getAttribute('data-mod-mcq-idx'));
        const mod = deepModules.find((m) => m.id === st.deepModId);
        const q = mod && Array.isArray(mod.exam) ? mod.exam.find((x) => x.id === qid) : null;
        if (q) {
          const ok = chosen === q.a;
          st.modExamAnswers[qid] = { val: chosen, ok, submitted: true };
          haptic(ok ? 'commitOk' : 'commitReview');
          renderDeepModules();
        }
        return;
      }

      /* 排障沙盘交互 */
      const sbPickBtn = target.closest('[data-sb-pick]');
      if (sbPickBtn) {
        st.sandboxId = sbPickBtn.getAttribute('data-sb-pick');
        haptic('pluck');
        syncTitlebar();
        renderSandboxes();
        return;
      }

      const sbResetBtn = target.closest('[data-sb-reset]');
      if (sbResetBtn) {
        const cid = sbResetBtn.getAttribute('data-sb-reset');
        delete st.sandboxLogs[cid];
        delete st.sandboxCalc[cid];
        Object.keys(st.sandboxSteps).forEach((k) => { if (k.startsWith(cid + ':')) delete st.sandboxSteps[k]; });
        Object.keys(st.sandboxChecklist).forEach((k) => { if (k.startsWith(cid + ':')) delete st.sandboxChecklist[k]; });
        haptic('tick');
        renderSandboxes();
        showToast('已重置当前排障沙盘状态', { tone: 'ok', duration: 2000 });
        return;
      }

      const sbCmdBtn = target.closest('[data-sb-cmd]');
      if (sbCmdBtn) {
        const cmdId = sbCmdBtn.getAttribute('data-sb-cmd');
        const cid = st.sandboxId;
        if (!st.sandboxLogs[cid]) st.sandboxLogs[cid] = [];
        if (st.sandboxLogs[cid].indexOf(cmdId) === -1) {
          st.sandboxLogs[cid].push(cmdId);
        }
        haptic('pluck');
        renderSandboxes();
        return;
      }

      const sbCalcHint = target.closest('[data-sb-calc-hint]');
      if (sbCalcHint) {
        const cid = sbCalcHint.getAttribute('data-sb-calc-hint');
        const cur = st.sandboxCalc[cid] || { val: '', submitted: false, ok: false, showHint: false };
        cur.showHint = !cur.showHint;
        st.sandboxCalc[cid] = cur;
        haptic('tick');
        renderSandboxes();
        return;
      }

      const sbCalcSubmit = target.closest('[data-sb-calc-submit]');
      if (sbCalcSubmit) {
        const cid = sbCalcSubmit.getAttribute('data-sb-calc-submit');
        const cs = caseSandboxes.find((x) => x.id === cid);
        const inputEl = rightPane.querySelector(`[data-sb-calc-input="${cid}"]`);
        if (cs && cs.calcGate && inputEl) {
          const valStr = inputEl.value.trim();
          const num = parseFloat(valStr);
          if (!Number.isFinite(num)) {
            showToast('请输入有效数字后再提交验算', { tone: 'review', duration: 2200 });
            return;
          }
          const tol = Number.isFinite(Number(cs.calcGate.tolerance)) ? Number(cs.calcGate.tolerance) : 0.5;
          const ok = Math.abs(num - Number(cs.calcGate.expected)) <= tol;
          const prev = st.sandboxCalc[cid] || {};
          st.sandboxCalc[cid] = { val: valStr, submitted: true, ok, showHint: Boolean(prev.showHint) };
          haptic(ok ? 'commitOk' : 'commitReview');
          renderSandboxes();
          showToast(ok ? `验算通过！+${cs.calcGate.points || 30} 分` : '验算有偏差，请核对下方完整推导', { tone: ok ? 'ok' : 'review', duration: 2600 });
        }
        return;
      }

      const sbOptBtn = target.closest('[data-sb-opt]');
      if (sbOptBtn) {
        const sIdx = sbOptBtn.getAttribute('data-sb-step');
        const optKey = sbOptBtn.getAttribute('data-sb-opt');
        const sKey = `${st.sandboxId}:${sIdx}`;
        const prev = st.sandboxSteps[sKey];
        if (!prev) {
          st.sandboxSteps[sKey] = { firstOptKey: optKey, viewOptKey: optKey };
          haptic('pluck');
        } else {
          st.sandboxSteps[sKey] = { firstOptKey: prev.firstOptKey, viewOptKey: optKey };
          haptic('tick');
        }
        renderSandboxes();
        return;
      }

      const sbCheckBtn = target.closest('[data-sb-check]');
      if (sbCheckBtn) {
        const ck = sbCheckBtn.getAttribute('data-sb-check');
        st.sandboxChecklist[ck] = !st.sandboxChecklist[ck];
        haptic('tick');
        renderSandboxes();
        return;
      }

      /* ---------- MODE 3: 面经精研与模拟考交互 ---------- */
      const ivDomainBtn = target.closest('[data-iv-domain]');
      if (ivDomainBtn) {
        st.ivDomain = ivDomainBtn.getAttribute('data-iv-domain');
        haptic('tick');
        renderFlashcards();
        return;
      }

      if (target.closest('[data-iv-review-toggle]')) {
        st.ivReviewOnly = !st.ivReviewOnly;
        haptic('tick');
        renderFlashcards();
        return;
      }

      if (target.closest('[data-iv-reset-filter]')) {
        st.ivDomain = 'all';
        st.ivSearch = '';
        st.ivReviewOnly = false;
        renderFlashcards();
        return;
      }

      const ivPickBtn = target.closest('[data-iv-pick]');
      if (ivPickBtn) {
        st.ivSelectedId = ivPickBtn.getAttribute('data-iv-pick');
        haptic('pluck');
        leftPane.querySelectorAll('[data-iv-pick]').forEach((el) => {
          el.classList.toggle('is-active', el.getAttribute('data-iv-pick') === st.ivSelectedId);
        });
        const active = interviews.find((x) => x.id === st.ivSelectedId);
        renderFlashcardsDetail(active);
        return;
      }

      const ivRubricBtn = target.closest('[data-iv-rubric]');
      if (ivRubricBtn) {
        const rk = ivRubricBtn.getAttribute('data-iv-rubric');
        st.ivRubricChecked[rk] = !st.ivRubricChecked[rk];
        haptic('tick');
        const active = interviews.find((x) => x.id === st.ivSelectedId);
        renderFlashcardsDetail(active);
        return;
      }

      if (target.closest('[data-iv-reveal-toggle]')) {
        toggleCurrentInterviewReveal();
        return;
      }

      const ivFuBtn = target.closest('[data-iv-fu-toggle]');
      if (ivFuBtn) {
        const fk = ivFuBtn.getAttribute('data-iv-fu-toggle');
        st.ivFollowupOpen[fk] = !st.ivFollowupOpen[fk];
        haptic('tick');
        const active = interviews.find((x) => x.id === st.ivSelectedId);
        renderFlashcardsDetail(active);
        return;
      }

      if (target.closest('[data-iv-timer-toggle]')) {
        toggleMockTimer();
        return;
      }

      if (target.closest('[data-iv-timer-reset]')) {
        stopMockTimer();
        st.timerRemaining = MOCK_EXAM_SECONDS;
        haptic('tick');
        const active = interviews.find((x) => x.id === st.ivSelectedId);
        renderFlashcardsDetail(active);
        syncTitlebar();
        return;
      }

      const gradeBtn = target.closest('[data-fc-grade]');
      if (gradeBtn) {
        gradeCurrentInterview(gradeBtn.getAttribute('data-fc-grade'));
        return;
      }

      /* ---------- MODE 4: 显存演算 + 312 前沿榜单交互 ---------- */
      const vramSubBtn = target.closest('[data-vram-sub]');
      if (vramSubBtn) {
        st.vramSubTab = vramSubBtn.getAttribute('data-vram-sub');
        haptic('tick');
        syncTitlebar();
        renderVramMode();
        return;
      }

      const ctxTick = target.closest('[data-vram-ctx-tick]');
      if (ctxTick) {
        st.vramCtxIdx = clamp(Number(ctxTick.getAttribute('data-vram-ctx-tick')), 0, CONTEXT_STEPS.length - 1);
        haptic('tick');
        const slider = leftPane.querySelector('[data-vram-ctx]');
        if (slider) slider.value = String(st.vramCtxIdx);
        patchVramStudioLive();
        return;
      }

      const wBitsBtn = target.closest('[data-vram-wbits]');
      if (wBitsBtn) {
        st.vramWeightBits = Number(wBitsBtn.getAttribute('data-vram-wbits'));
        haptic('tick');
        renderVramStudio();
        return;
      }

      const kvBitsBtn = target.closest('[data-vram-kvbits]');
      if (kvBitsBtn) {
        st.vramKvBits = Number(kvBitsBtn.getAttribute('data-vram-kvbits'));
        haptic('tick');
        renderVramStudio();
        return;
      }

      const batchBtn = target.closest('[data-vram-batch]');
      if (batchBtn) {
        st.vramBatch = Number(batchBtn.getAttribute('data-vram-batch'));
        haptic('tick');
        const bSlider = leftPane.querySelector('[data-vram-batch-slider]');
        if (bSlider) bSlider.value = String(getBatchStepIdx(st.vramBatch));
        patchVramStudioLive();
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

      const benchOpenBtn = target.closest('[data-bench-open]');
      if (benchOpenBtn) {
        st.benchOpenOnly = benchOpenBtn.getAttribute('data-bench-open') === 'open';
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
        leftPane.querySelectorAll('[data-bench-pick]').forEach((tr) => {
          tr.classList.toggle('is-active', tr.getAttribute('data-bench-pick') === st.benchSelectedKey);
        });
        renderBenchmarkInspector(getFilteredBenchmarks());
        return;
      }

      const openWbBtn = target.closest('[data-bench-open-wb]');
      if (openWbBtn) {
        st.mode = 'workbench';
        st.deepSubTab = 'models';
        st.compareMode = false;
        haptic('pluck');
        selectModel(openWbBtn.getAttribute('data-bench-open-wb'));
        return;
      }

      const openVramBtn = target.closest('[data-bench-open-vram]');
      if (openVramBtn) {
        st.mode = 'vram';
        st.vramSubTab = 'calc';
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
          patchVramStudioLive();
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

    /* ---------- 全局键盘快捷键 ---------- */
    function isTypingContext(el) {
      if (!el) return false;
      const tag = (el.tagName || '').toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    }

    function onWindowKeyDown(e) {
      const pal = root.SQX_DESKTOP_PALETTE || root.SQX_COMMAND_PALETTE;
      if (pal && typeof pal.isOpen === 'function' && pal.isOpen()) {
        return;
      }

      if (st.cloudModalOpen && e.key === 'Escape') {
        e.preventDefault();
        closeCloudModal();
        return;
      }

      /* ⌘\ 或 Ctrl+\ 折叠/展开 macOS 侧边栏 */
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === '\\' || e.code === 'Backslash')) {
        e.preventDefault();
        toggleSidebarCollapsed();
        return;
      }

      /* ⌘1–7 切换当前工作域项目，⌘0 切换 学习 ↔ 展廊与社区 */
      const digitList = ['1', '2', '3', '4', '5', '6', '7', '0'];
      const codeList = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit0'];
      const hasCmd = (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey;
      const isPlainDigit = !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey && !isTypingContext(document.activeElement);
      if (hasCmd || isPlainDigit) {
        const idxByKey = digitList.indexOf(e.key);
        const digitIdx = idxByKey !== -1 ? idxByKey : codeList.indexOf(e.code);
        if (digitIdx === 7) {
          e.preventDefault();
          switchDomain(st.domain === 'learning' ? 'gallery' : 'learning');
          return;
        }
        const curDomainItems = (DOMAIN_NAV_GROUPS[st.domain] || DOMAIN_NAV_GROUPS.learning).reduce((acc, g) => acc.concat(g.items), []);
        if (digitIdx >= 0 && curDomainItems[digitIdx]) {
          e.preventDefault();
          if (st.activeNavKey === curDomainItems[digitIdx].navKey) haptic('tick');
          else openNavItem(curDomainItems[digitIdx].navKey);
          return;
        }
      }

      /* 拓扑节点键盘回车激活 */
      if (
        st.mode === 'workbench' &&
        (e.key === 'Enter' || e.key === ' ') &&
        document.activeElement &&
        document.activeElement.hasAttribute &&
        document.activeElement.hasAttribute('data-viz-block')
      ) {
        e.preventDefault();
        document.activeElement.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return;
      }

      if (isTypingContext(document.activeElement)) return;
      if (e.metaKey || e.ctrlKey) return;

      if (st.mode === 'flashcards') {
        if (e.code === 'Space' || e.key === ' ') {
          e.preventDefault();
          toggleCurrentInterviewReveal();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          gradeCurrentInterview('mastered');
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          gradeCurrentInterview('review');
        } else if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault();
          undoLastInterviewGrade();
        } else if (e.key === 'ArrowDown' || e.key === 'j') {
          e.preventDefault();
          const list = getFilteredInterviews();
          if (list.length) {
            const idx = list.findIndex((x) => x.id === st.ivSelectedId);
            st.ivSelectedId = list[(idx + 1) % list.length].id;
            haptic('tick');
            renderFlashcards();
          }
        } else if (e.key === 'ArrowUp' || e.key === 'k') {
          e.preventDefault();
          const list = getFilteredInterviews();
          if (list.length) {
            const idx = list.findIndex((x) => x.id === st.ivSelectedId);
            st.ivSelectedId = list[(idx - 1 + list.length) % list.length].id;
            haptic('tick');
            renderFlashcards();
          }
        }
      }
    }

    function onProgressEvent() {
      syncTitlebar();
    }

    function onDeskQueueEvent() {
      if (!isUnmounted) syncDeskQueueUI();
    }

    function onCloudEvent() {
      if (isUnmounted) return;
      syncCloudPill();
      if (st.mode === 'overview' && st.customViewController && typeof st.customViewController.refresh === 'function') {
        try { st.customViewController.refresh(); } catch (_err) { /* ignore */ }
      }
    }

    /* ---------- 初始化 ⌘K 命令面板回调 ---------- */
    const paletteApi = root.SQX_DESKTOP_PALETTE || root.SQX_COMMAND_PALETTE;
    if (paletteApi && typeof paletteApi.init === 'function') {
      paletteApi.init({
        onSelect: (item) => {
          if (!item) return;
          if (item.type === 'operator') {
            selectOperator((item.payload && item.payload.slug) || item.id);
          } else if (item.type === 'model') {
            selectModel((item.payload && item.payload.key) || item.id);
          } else if (item.type === 'deep') {
            selectDeepModule((item.payload && item.payload.id) || item.id);
          } else if (item.type === 'sandbox') {
            selectSandbox((item.payload && item.payload.id) || item.id);
          } else if (item.type === 'interview') {
            selectInterview((item.payload && item.payload.id) || item.id);
          } else if (item.type === 'story') {
            openStory((item.payload && (item.payload.id || item.payload.storyId)) || item.id);
          } else if (item.type === 'blog') {
            openLibrarySection('blog');
          } else if (item.type === 'journey') {
            openLibrarySection('journey', { stageId: (item.payload && item.payload.id) || '' });
          } else if (item.type === 'paper') {
            openLibrarySection('papers');
          } else if (item.type === 'community' || item.type === 'post') {
            setMode('community');
          } else if (item.type === 'lab' || item.type === 'labs') {
            setMode('labs');
          } else if (item.type === 'timeline' || item.type === 'tech') {
            setMode('timeline');
          } else if (item.type === 'planner') {
            openLibrarySection('planner');
          } else if (item.type === 'hall' || item.type === 'leaderboard') {
            openLibrarySection('hall');
          } else if (item.type === 'benchmark') {
            const key = (item.payload && item.payload.key) || item.id;
            st.benchOpenOnly = false;
            st.benchSearch = '';
            st.benchSelectedKey = key;
            st.mode = 'vram';
            st.vramSubTab = 'bench';
            renderAll();
          } else if (item.type === 'action' && item.payload) {
            const act = item.payload.action;
            if (act === 'mode' && item.payload.mode) {
              setMode(item.payload.mode, { subTab: item.payload.subTab, section: item.payload.section });
            } else if (act === 'open-lab') {
              if (item.payload.modelKey) st.modelKey = item.payload.modelKey;
              setMode('vram', { subTab: 'calc' });
            } else if (act === 'open-deck') {
              setMode('flashcards');
            } else if (act === 'open-operators') {
              setMode('arena');
            } else if (act === 'open-benchmarks') {
              setMode('vram', { subTab: 'bench' });
            } else if (act === 'toggle-sidebar') {
              toggleSidebarCollapsed();
            } else if (act === 'cloud-sync') {
              openCloudModalSafe();
            } else if (act === 'check-update') {
              triggerUpdateCheck();
            } else if (act === 'reset-split') {
              resetSplitSmooth();
            } else if (act === 'toggle-theme') {
              const nextTheme = toggleThemeSafe();
              haptic('pluck');
              syncThemeButton();
              showToast(nextTheme === 'dark' ? '已切换至黑曜石暗场模式' : '已切换至光学浅色模式', { tone: 'ok', duration: 2000 });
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

    let isUnmounted = false;
    let unsubscribeTheme = null;
    function refreshArenaLiveTheme() {
      if (!isUnmounted && st.mode === 'arena' && st.opDetailOpen && st.opLiveFlowCtrl) {
        const curOp = operators.find((o) => o.slug === st.opSlug) || operators[0];
        if (curOp) st.opLiveFlowCtrl.update(getOperatorCode(curOp));
      }
    }
    if (root.SQX_THEME && typeof root.SQX_THEME.subscribe === 'function') {
      try { unsubscribeTheme = root.SQX_THEME.subscribe(() => { syncThemeButton(); refreshArenaLiveTheme(); }); } catch (_err) { unsubscribeTheme = null; }
    }

    let unsubscribeUpdater = null;
    if (root.SQX_UPDATER) {
      try {
        if (typeof root.SQX_UPDATER.subscribe === 'function') {
          unsubscribeUpdater = root.SQX_UPDATER.subscribe(() => { if (!isUnmounted) syncUpdateUI(); });
        } else if (typeof root.SQX_UPDATER.onChange === 'function') {
          unsubscribeUpdater = root.SQX_UPDATER.onChange(() => { if (!isUnmounted) syncUpdateUI(); });
        }
      } catch (_err) {
        unsubscribeUpdater = null;
      }
    }

    let unsubscribeDeskQueue = null;
    if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.subscribe === 'function') {
      try {
        unsubscribeDeskQueue = root.SQX_DESK_QUEUE.subscribe(() => { if (!isUnmounted) syncDeskQueueUI(); });
      } catch (_err) {
        unsubscribeDeskQueue = null;
      }
    }

    let unsubscribeCloud = null;
    if (root.SQX_CLOUD && typeof root.SQX_CLOUD.subscribe === 'function') {
      try {
        unsubscribeCloud = root.SQX_CLOUD.subscribe(() => { if (!isUnmounted) syncCloudPill(); });
      } catch (_err) {
        unsubscribeCloud = null;
      }
    }

    function onUpdaterEvent() {
      if (!isUnmounted) syncUpdateUI();
    }

    function onCommunityEvent() {
      if (!isUnmounted) syncCommunityBadge();
    }

    function onRoleEvent() {
      if (isUnmounted) return;
      renderRail();
      syncTitlebar();
    }

    rootEl.addEventListener('click', onRootClick);
    rootEl.addEventListener('input', onRootInput);
    root.addEventListener('keydown', onWindowKeyDown);
    root.addEventListener('resize', onWindowResize);
    root.addEventListener('sqx-native-progress', onProgressEvent);
    root.addEventListener('sqx-native-role', onRoleEvent);
    root.addEventListener('sqx-updater-change', onUpdaterEvent);
    root.addEventListener('sqx-updater-state', onUpdaterEvent);
    root.addEventListener('sqx-cloud-auth', onCloudEvent);
    root.addEventListener('sqx-cloud-change', onCloudEvent);
    root.addEventListener('sqx-desk-queue', onDeskQueueEvent);
    root.addEventListener('sqx-desk-queue-change', onDeskQueueEvent);
    root.addEventListener('sqx-community-change', onCommunityEvent);
    root.addEventListener('sqx-community-posts', onCommunityEvent);
    root.addEventListener('sqx-native-theme', refreshArenaLiveTheme);
    root.addEventListener('storage', onDeskQueueEvent);

    renderAll();

    const unmount = () => {
      isUnmounted = true;
      if (st.opBridgeObserver) {
        try { st.opBridgeObserver.disconnect(); } catch (_err) { /* ignore */ }
        st.opBridgeObserver = null;
      }
      unmountCustomView();
      closeCloudModal();
      stopMockTimer();
      clearTimeout(st.noteSaveTimer);
      clearTimeout(st.toastTimer);
      if (typeof unsubscribeTheme === 'function') unsubscribeTheme();
      if (typeof unsubscribeUpdater === 'function') {
        try { unsubscribeUpdater(); } catch (_err) { /* ignore */ }
      } else if (unsubscribeUpdater && typeof unsubscribeUpdater.unsubscribe === 'function') {
        try { unsubscribeUpdater.unsubscribe(); } catch (_err) { /* ignore */ }
      }
      if (typeof unsubscribeDeskQueue === 'function') {
        try { unsubscribeDeskQueue(); } catch (_err) { /* ignore */ }
      }
      if (typeof unsubscribeCloud === 'function') {
        try { unsubscribeCloud(); } catch (_err) { /* ignore */ }
      }
      if (st.splitSpring && typeof st.splitSpring.stop === 'function') st.splitSpring.stop();
      if (st.vramSpring && typeof st.vramSpring.stop === 'function') st.vramSpring.stop();
      Object.keys(st.segControllers).forEach((k) => {
        const rec = st.segControllers[k];
        if (rec && rec.api && typeof rec.api.destroy === 'function') {
          try { rec.api.destroy(); } catch (_err) { /* ignore */ }
        }
      });
      st.segControllers = Object.create(null);
      rootEl.removeEventListener('click', onRootClick);
      rootEl.removeEventListener('input', onRootInput);
      root.removeEventListener('keydown', onWindowKeyDown);
      root.removeEventListener('resize', onWindowResize);
      root.removeEventListener('sqx-native-progress', onProgressEvent);
      root.removeEventListener('sqx-native-role', onRoleEvent);
      root.removeEventListener('sqx-updater-change', onUpdaterEvent);
      root.removeEventListener('sqx-updater-state', onUpdaterEvent);
      root.removeEventListener('sqx-cloud-auth', onCloudEvent);
      root.removeEventListener('sqx-cloud-change', onCloudEvent);
      root.removeEventListener('sqx-desk-queue', onDeskQueueEvent);
      root.removeEventListener('sqx-desk-queue-change', onDeskQueueEvent);
      root.removeEventListener('sqx-community-change', onCommunityEvent);
      root.removeEventListener('sqx-community-posts', onCommunityEvent);
      root.removeEventListener('sqx-native-theme', refreshArenaLiveTheme);
      root.removeEventListener('storage', onDeskQueueEvent);
      if (activeController && activeController.unmount === unmount) activeController = null;
    };

    activeUnmount = unmount;

    const controller = {
      setMode,
      selectModel,
      selectOperator,
      selectInterview,
      selectDeepModule,
      selectSandbox,
      openStory,
      openSection: openLibrarySection,
      toggleSidebar: toggleSidebarCollapsed,
      unmount,
      destroy: unmount,
    };
    activeController = controller;
    return controller;
  }

  root.SQX_DESKTOP_APP = {
    mount,
    setMode: (mode, opts) => (activeController ? activeController.setMode(mode, opts) : undefined),
    selectModel: (key) => (activeController ? activeController.selectModel(key) : undefined),
    selectOperator: (slug) => (activeController ? activeController.selectOperator(slug) : undefined),
    selectInterview: (id) => (activeController ? activeController.selectInterview(id) : undefined),
    selectDeepModule: (id) => (activeController ? activeController.selectDeepModule(id) : undefined),
    selectSandbox: (id) => (activeController ? activeController.selectSandbox(id) : undefined),
    openStory: (id) => (activeController ? activeController.openStory(id) : undefined),
    openSection: (sec) => (activeController ? activeController.openSection(sec) : undefined),
  };
})(window);
