/* ============================================================================
   三七弦 · 原生双端技术社区数据引擎与七厂精装图卡渲染器 (core/community-engine.js)
   契约：window.SQX_COMMUNITY
   定位：离线优先的 LLM 工程/面经/架构精装图文社区流，融合七厂印刷油墨色阶、3+7 丝弦
         牌记工艺与艾宾浩斯 SRS 复习桥接；在线且已登录 SQX_CLOUD 时自动静默同步
         https://sanqixian.com/api/community/posts（4s 超时、零控制台报错）。
   ============================================================================ */
(function (global) {
  'use strict';

  var USER_POSTS_KEY = 'sqx_community_user_posts_v1';
  var LIKES_KEY = 'sqx_community_likes_v1';
  var SAVES_KEY = 'sqx_community_saves_v1';
  var FOLLOWS_KEY = 'sqx_community_follows_v1';
  var COMMENTS_KEY = 'sqx_community_comments_v1';
  var SRS_BRIDGE_KEY = 'sqx_comm_srs_bridge_v1';
  var REMOTE_URL = 'https://sanqixian.com/api/community/posts';
  var REMOTE_FALLBACK_URL = 'https://sanqixian.cn/api/community/posts';
  var FETCH_TIMEOUT_MS = 4000;

  var CATEGORIES = [
    { id: 'all', label: '全部' },
    { id: 'interview', label: '面经复盘' },
    { id: 'arch', label: '架构深拆' },
    { id: 'arena', label: '手撕笔记' },
    { id: 'vram', label: '显存避坑' },
    { id: 'paper', label: '论文精读' },
    { id: 'frontier', label: '前沿动态' }
  ];

  var CATEGORY_LABEL_MAP = {
    interview: '面经复盘',
    arch: '架构深拆',
    arena: '手撕笔记',
    vram: '显存避坑',
    paper: '论文精读',
    frontier: '前沿动态'
  };

  var THEME_PALETTES = {
    obsidian: { bg: '#111216', bg2: '#1d2028', ink: '#f5f5f7', muted: 'rgba(245,245,247,0.68)', accent: '#60a5fa', chipBg: 'rgba(255,255,255,0.10)', border: 'rgba(255,255,255,0.12)' },
    porcelain: { bg: '#f6f5f1', bg2: '#ebe9e1', ink: '#1d1d1f', muted: '#5c5c62', accent: '#1d1d1f', chipBg: 'rgba(29,29,31,0.07)', border: 'rgba(29,29,31,0.10)' },
    indigo: { bg: '#182449', bg2: '#253b7d', ink: '#f8fafc', muted: 'rgba(226,232,240,0.74)', accent: '#93c5fd', chipBg: 'rgba(255,255,255,0.12)', border: 'rgba(147,197,253,0.22)' },
    emerald: { bg: '#0c2b23', bg2: '#134e3e', ink: '#f0fdf9', muted: 'rgba(204,251,241,0.74)', accent: '#5eead4', chipBg: 'rgba(255,255,255,0.12)', border: 'rgba(94,234,212,0.22)' },
    amber: { bg: '#33200a', bg2: '#5c3810', ink: '#fffbeb', muted: 'rgba(254,243,199,0.76)', accent: '#fcd34d', chipBg: 'rgba(255,255,255,0.12)', border: 'rgba(252,211,77,0.24)' },
    crimson: { bg: '#2f1410', bg2: '#52221a', ink: '#fbf7f2', muted: 'rgba(247,232,223,0.76)', accent: '#e07a68', chipBg: 'rgba(255,255,255,0.11)', border: 'rgba(224,122,104,0.26)' },
    violet: { bg: '#21153d', bg2: '#3b2272', ink: '#f5f3ff', muted: 'rgba(237,233,254,0.76)', accent: '#c4b5fd', chipBg: 'rgba(255,255,255,0.12)', border: 'rgba(196,181,253,0.24)' }
  };

  /* -------------------- Canonical Seven-Lab Print-Ink Metadata -------------------- */

  var LAB_FILTERS = [
    { id: 'deepseek',  name: 'DeepSeek',  label: 'DeepSeek',  hex: '#3961DF', ink: '#2546B2', dark: '#7CA0FF' },
    { id: 'openai',    name: 'OpenAI',    label: 'OpenAI',    hex: '#139271', ink: '#0C6E54', dark: '#34D399' },
    { id: 'qwen',      name: 'Qwen',      label: 'Qwen',      hex: '#7048D6', ink: '#522FB0', dark: '#AE8EFF' },
    { id: 'meta',      name: 'Meta',      label: 'Meta',      hex: '#0E84A2', ink: '#0A6178', dark: '#3ECAE8' },
    { id: 'anthropic', name: 'Anthropic', label: 'Anthropic', hex: '#D4881A', ink: '#935807', dark: '#F3B652' },
    { id: 'google',    name: 'Google',    label: 'Google',    hex: '#D1453D', ink: '#A82B24', dark: '#F4776E' },
    { id: 'xai',       name: 'xAI',       label: 'xAI',       hex: '#2B303A', ink: '#1E222A', dark: '#9AA3B5' }
  ];

  var LAB_META_MAP = Object.create(null);
  for (var _li = 0; _li < LAB_FILTERS.length; _li++) {
    LAB_META_MAP[LAB_FILTERS[_li].id] = LAB_FILTERS[_li];
  }

  var ROLE_FILTERS = [
    { id: 'beginner',   label: '零基础入门', short: '入门', color: '#139271', ink: '#0C6E54', dark: '#4ADEB4' },
    { id: 'engineer',   label: '应用与系统工程', short: '工程', color: '#3961DF', ink: '#2546B2', dark: '#82A8FF' },
    { id: 'researcher', label: '算法深研与架构', short: '算法', color: '#7048D6', ink: '#522FB0', dark: '#B695FF' },
    { id: 'product',    label: 'AI 产品与决策', short: '产品', color: '#D4881A', ink: '#935807', dark: '#F7C266' }
  ];

  var ROLE_META_MAP = Object.create(null);
  for (var _ri = 0; _ri < ROLE_FILTERS.length; _ri++) {
    ROLE_META_MAP[ROLE_FILTERS[_ri].id] = ROLE_FILTERS[_ri];
  }

  function detectPostPaths(post) {
    if (!post) return ['researcher'];
    var explicit = [];
    if (Array.isArray(post.paths)) {
      for (var ei = 0; ei < post.paths.length; ei++) {
        var ek = String(post.paths[ei] || '').trim().toLowerCase();
        if (ROLE_META_MAP[ek] && explicit.indexOf(ek) === -1) explicit.push(ek);
      }
    }
    if (typeof post.rolePath === 'string') {
      var rp = post.rolePath.trim().toLowerCase();
      if (ROLE_META_MAP[rp] && explicit.indexOf(rp) === -1) explicit.unshift(rp);
    }
    if (explicit.length) return explicit;

    var cat = String(post.category || '').toLowerCase();
    var blob = [
      post.title,
      post.coverHeadline,
      post.coverSub,
      post.coverKicker,
      (post.tags || []).join(' '),
      post.body
    ].join(' ').toLowerCase();

    var out = [];
    function add(id) {
      if (ROLE_META_MAP[id] && out.indexOf(id) === -1) out.push(id);
    }

    if (/入门|通识|零基础|直觉|bpe|分词|采样|温度|top-p|attention|注意力|词表|rag|上下文|提示词|prompt/.test(blob)) {
      add('beginner');
    }
    if (cat === 'vram' || /vllm|sglang|paged|radix|显存|oom|kv\s*cache|部署|推理系统|并发|吞吐|延迟|ttft|tpot|agent|mcp|rag|工具|quant|量化|fp8|int4|awq|chunked|pd\s*分离|prefix|前缀/.test(blob)) {
      add('engineer');
    }
    if (cat === 'arena' || cat === 'arch' || cat === 'paper' || /mla|moe|grpo|dapo|gspo|rlvr|dpo|ppo|rope|yarn|irope|deltanet|kda|mamba|dsa|csa2|softmax|flashattention|lora|反向|梯度|推导|论文|架构/.test(blob)) {
      add('researcher');
    }
    if (cat === 'frontier' || /tco|定价|成本|选型|基准|评测|榜单|eci|gpqa|swe-bench|潮汐|预算|产品|厂商|开源.*闭源|性价比|对比|claude|gpt|gemini|grok|qwen|deepseek/.test(blob)) {
      add('product');
    }

    if (!out.length) {
      if (cat === 'interview') add('researcher'), add('engineer');
      else add('researcher');
    }
    return out.slice(0, 3);
  }

  var LAB_MATCHERS = [
    { id: 'deepseek',  re: /deepseek/i },
    { id: 'openai',    re: /openai|gpt[-_\s]?(?:\d|oss)|chatgpt|instructgpt|\bo1(?:-mini|-pro|-preview)?\b|\bo3(?:-mini|-pro)?\b|\bo4-mini\b/i },
    { id: 'qwen',      re: /qwen|通义|阿里通义|\balibaba\b/i },
    { id: 'meta',      re: /\bmeta\b|llama/i },
    { id: 'anthropic', re: /anthropic|claude|\bmcp\b|haiku|sonnet|opus|fable/i },
    { id: 'google',    re: /google|gemini|gemma|deepmind|chinchilla/i },
    { id: 'xai',       re: /\bxai\b|grok/i }
  ];

  /* -------------------- 24 Curated High-Craft Technical Notes -------------------- */

  var CURATED_POSTS = [
    /* ========== 1. interview (面经复盘 · 5) ========== */
    {
      id: 'post-iv-01',
      category: 'interview',
      categoryLabel: '面经复盘',
      title: '字节 Seed 大模型算法三面复盘：从 Safe Softmax 手推到 DAPO 熵崩塌',
      author: { name: '林栖', role: '后训练算法工程师', tier: 'PRO', initial: '林' },
      createdAt: '2026-12-12 20:15',
      aspectRatio: '3/4',
      coverTheme: 'obsidian',
      coverArchetype: 'interview-dossier',
      dossierStamp: '一面→三面',
      difficulty: 5,
      keyPoints: [
        'Safe Softmax 防 0/0 与 Chunked CE',
        'DAPO Clip-Higher 治 GRPO 熵坍塌',
        '异步 Rollout 解耦长尾气泡'
      ],
      coverKicker: 'INTERVIEW · BYTEDANCE SEED',
      coverHeadline: '字节 Seed 算法三面\n连环追问复盘',
      coverMetric: '3 轮 · 6 个深坑',
      coverSub: 'Safe Softmax / DAPO Clip-Higher / 动态采样过滤',
      coverVisual: 'checklist',
      slides: [
        {
          title: '一面热身：Safe Softmax 与大词表显存',
          kicker: 'SLIDE 01 · NUMERICAL STABILITY',
          visualType: 'formula-card',
          headline: '不止减去 max，还要讲透 0/0 下界与 Chunked CE',
          metric: '11.09 / 88.72',
          formula: 'log_softmax(xᵢ) = (xᵢ − m) − log Σⱼ exp(xⱼ − m)  ;  ∂L/∂xᵢ = pᵢ − yᵢ',
          points: [
            'FP16 最大正规数 65,504，ln(65504) ≈ 11.09 即上溢；减 m 后至少一项为 exp(0)=1，锁死分母 ≥ 1 防 0/0。',
            '152K 词表直接物化 FP32 Logits 在 B=4, S=8192 时吞掉近 20 GiB，面试官重点看你知不知道 Liger/Chunked CE。',
            '追问卡点：softmax 内部规约累加器绝不能用 BF16，必须强制 FP32 树形归约。'
          ]
        },
        {
          title: '二面核心：GRPO 复现 R1 时的熵崩塌诊断',
          kicker: 'SLIDE 02 · RLVR & DAPO',
          visualType: 'compare-bars',
          headline: '全对/全错题组梯度归零 + 长度偏置拆解',
          metric: 'Clip-Higher 0.28',
          formula: 'Aᵢ = (rᵢ − mean(r)) / (std(r) + ε)  ⇒  全对或全错时 Aᵢ = 0',
          points: [
            '常规对称裁剪 [0.8, 1.2] 压制低概率探索词，导致策略熵在 500 步内快速坍塌。',
            'DAPO 解法：Clip-Higher 将上界放宽至 0.28，并引入 Dynamic Sampling 丢弃方差为 0 的无效题组。',
            'Dr.GRPO 视角：原版按回复长度与组标准差除权，会隐性纵容错误长思维链越写越啰嗦。'
          ]
        },
        {
          title: '三面系统：异步 RL 训推一体吞吐瓶颈',
          kicker: 'SLIDE 03 · ASYNC RL INFRA',
          visualType: 'flow-mini',
          headline: '长尾 Rollout 拖垮全集群的治理方案',
          metric: 'Rollout 占 72%',
          points: [
            '同批 16 条轨迹中，最长 1 条思考 16K token 会让其余 GPU 空转等待，吞吐暴跌。',
            '解法：解耦 Rollout 推理池与 Actor 训练池，配合权重热更新与过长软惩罚截断。',
            '面试收尾加分项：主动交代如何用可验证单测防 Reward Hacking（如篡改 pytest 用例）。'
          ]
        }
      ],
      body: '上周刚走完字节 Seed 后训练方向三轮技术面，整体感觉面试官完全不考背八股，而是盯着「你有没有真在集群上跑炸过」一路深挖。\n\n一面从 Safe Softmax 切入，很快滑向 152K 大词表交叉熵峰值显存；二面围绕 GRPO 复现 R1-Zero 时常见的策略熵坍塌、零方差样本浪费和思维链虚长展开；三面则聚焦异步 RL 基础设施里的长尾 Rollout 气泡。整理出 3 页高频追问采分点，准备算法岗的同学建议先自己闭卷推一遍公式再对照看。',
      tags: ['字节Seed', 'GRPO', 'DAPO', '面经复盘'],
      likes: 418,
      saves: 362,
      comments: [
        { id: 'c-iv01-1', author: '陈默', tier: 'PRO', text: '二面问到全对全错组方差归零那段太真实了，我上次只答了调大组大小 G 没答动态采样。', time: '2小时前' },
        { id: 'c-iv01-2', author: '周砚', tier: 'FREE', text: '把 FP16 的 11.09 和 BF16 的 88.72 记牢了，明天一面刚好用上。', time: '45分钟前' }
      ],
      linkedRoute: { type: 'interview', id: 'iv-22', label: '精读面经 · GRPO 与 RLVR 追问' }
    },
    {
      id: 'post-iv-02',
      category: 'interview',
      categoryLabel: '面经复盘',
      title: 'DeepSeek 系统架构面复盘：MLA 矩阵吸收被连追三轮的真实采分点',
      author: { name: '沈澈', role: '推理系统架构师', tier: 'LIFETIME', initial: '沈' },
      createdAt: '2026-12-11 21:40',
      aspectRatio: '5/6',
      coverTheme: 'indigo',
      coverArchetype: 'code-plate',
      codeSnippet: {
        lang: 'python',
        filename: 'mla_absorb.py',
        highlightLine: 2,
        lines: [
          'c_kv = h @ W_DKV  # [B, T, 512]',
          'q_abs = (q_nope @ W_UQ.T) @ W_UK  # 矩阵吸收',
          'scores = q_abs @ c_kv.T + q_pe @ k_pe.T',
          'out = (attn @ c_kv) @ W_UV @ W_O'
        ]
      },
      keyPoints: [
        '解耦 RoPE 恢复内容项矩阵吸收',
        'Value 侧切忌提前合并 W_UV·W_O',
        'Attention 走 DP 防 8× 缓存复制'
      ],
      coverKicker: 'INTERVIEW · DEEPSEEK INFRA',
      coverHeadline: 'MLA 矩阵吸收\n三轮深度拷打实录',
      coverMetric: '56.89× 压缩',
      coverSub: '解耦 RoPE 阻塞点 · Key/Value 双侧吸收 · DP vs TP 陷阱',
      coverVisual: 'metric-poster',
      slides: [
        {
          title: '第一追问：为什么原生 RoPE 会击穿矩阵吸收？',
          kicker: 'SLIDE 01 · ALGEBRAIC BLOCKER',
          visualType: 'formula-card',
          headline: 'Rₘᵀ Rₙ = Rₙ₋ₘ 夹在两矩阵中间不可交换',
          metric: 'd_c=512 + d_r=64',
          formula: '(Rₘ W_UQ c_Q)ᵀ (Rₙ W_UK c_KV) = c_Qᵀ W_UQᵀ [Rₙ₋ₘ] W_UK c_KV',
          points: [
            '因为相对旋转矩阵 Rₙ₋ₘ 随位置差动态变化且不满足矩阵乘法交换律，W_UQᵀ 与 W_UK 无法离线静态合并。',
            '解耦 RoPE 将单头拆为 128 维内容通道与 64 维共享旋转通道，恢复内容项可吸收性。',
            '每层每 token 仅落盘 512 + 64 = 576 维，比 128 头 MHA 压缩 56.89 倍。'
          ]
        },
        {
          title: '第二追问：Value 侧为什么不把 W_UV 和 W_O 提前乘在一起？',
          kicker: 'SLIDE 02 · COMPUTE VS MEMORY',
          visualType: 'compare-bars',
          headline: '提前预合并会让 Decode 权重与算量暴增 3.73×',
          metric: '512→128→7168',
          points: [
            '分步乘：先在 512 维潜空间按注意力权重聚合 u_i，再经 W_UV(512×128) 与 W_O(128×7168) 还原。',
            '若把 W_UV·W_O 预合并成每头 512×7168 矩阵，单步解码读取权重量放大 3.73 倍，直接撞碎 HBM 带宽墙。',
            'Prefill 阶段则走非吸收路径展开 K/V 用标准 FlashAttention，最大化 Tensor Core 利用率。'
          ]
        },
        {
          title: '第三追问：生产部署 MLA 时 Attention 层为何走 DP 不走 TP？',
          kicker: 'SLIDE 03 · DEPLOYMENT TOPOLOGY',
          visualType: 'flow-mini',
          headline: 'TP=8 会把共享潜变量完整复制 8 份',
          metric: 'Attn DP + MoE EP',
          points: [
            'MLA 的 c_KV 与 k^R 在 128 个头之间完全共享，若按头切分 TP=8，8 张卡每张都要存完整 576 维缓存。',
            '正确解耦：Attention 层走数据并行（DP）各自处理不同请求，MoE 层走专家并行（EP）做 All-to-All。',
            '这一题答出「TP 复制潜变量导致 8× KV 膨胀」，基本直接稳过系统面。'
          ]
        }
      ],
      body: '很多人复习 MLA 只背住了「68.6 KiB/tok」和「低秩压缩」，一进 DeepSeek 或头部 Infra 面试就被连环三问打懵：第一问为什么 RoPE 会阻塞吸收、第二问为什么 Value 侧不能盲目合并 W_UV 与 W_O、第三问为什么 Attention 走 DP 而不是 TP。\n\n这三个问题背后其实是同一根工程主线——每一步都在算 HBM 访存字节数与算术强度。建议结合三七弦的 MLA 算子手撕题把张量维度亲手推一遍，面试写白板绝不会卡壳。',
      tags: ['DeepSeek', 'MLA', '推理系统', '面经复盘'],
      likes: 536,
      saves: 489,
      comments: [
        { id: 'c-iv02-1', author: '陆川', tier: 'PRO', text: 'W_UV 和 W_O 不预合并那个 3.73× 之前完全没注意，一算 128×512×7168 果然炸了！', time: '5小时前' }
      ],
      linkedRoute: { type: 'operator', id: 'mla-absorb', label: '手撕算子 · MLA 矩阵吸收实现' }
    },
    {
      id: 'post-iv-03',
      category: 'interview',
      categoryLabel: '面经复盘',
      title: '阿里通义一面二面复盘：Qwen3 混合思考、GSPO 序列级裁剪与 YaRN 外推',
      author: { name: '许清禾', role: '预训练与对齐研发', tier: 'PRO', initial: '许' },
      createdAt: '2026-12-10 19:05',
      aspectRatio: '3/4',
      coverTheme: 'violet',
      coverArchetype: 'editorial-ivory',
      keyPoints: [
        'GSPO 序列级几何平均平抑路由抖动',
        '单权重 0–32K 思考预算弹性切换',
        'QK-Norm + YaRN 稳住长窗外推'
      ],
      coverKicker: 'INTERVIEW · ALIBABA QWEN',
      coverHeadline: '阿里通义两面复盘\nGSPO 与混合思考',
      coverMetric: '4 个高频深水题',
      coverSub: '单权重快慢切换 · MoE 序列级 RL · QK-Norm 稳态',
      coverVisual: 'checklist',
      slides: [
        {
          title: '核心考点 1：为什么 MoE 上跑 Token 级 GRPO 容易崩？',
          kicker: 'SLIDE 01 · GSPO MOTIVATION',
          visualType: 'formula-card',
          headline: '策略微小更新触发专家路由切换，放大 Token 重要性比率方差',
          metric: 'Token → Sequence',
          formula: 'sᵢ(θ) = ( π_θ(yᵢ|x) / π_old(yᵢ|x) )^(1/|yᵢ|)',
          points: [
            'MoE 每个 token 经 Top-K 离散路由选专家，参数微调就可能令旧轨迹某 token 跳去别的专家。',
            'Token 级重要性采样比率随之剧烈抖动，引发高方差梯度甚至训练崩塌。',
            'GSPO 将重要性比率按序列长度几何平均升维到序列级，天然平滑单 token 路由抖动。'
          ]
        },
        {
          title: '核心考点 2：单权重如何同时支持快答与慢思考？',
          kicker: 'SLIDE 02 · HYBRID THINKING',
          visualType: 'flow-mini',
          headline: '思考预算融合训练 + 显式思考起止标记',
          metric: '0 ~ 32K 预算',
          points: [
            '后训练混合带完整思维链与空思维链两类对话数据，令单一权重习得按控制符切换推理深度。',
            '上线通过推理侧 token budget 硬拦截，在简单客服/抽取走快通道，复杂数理走深思考。',
            '工程收益：省去维护两套模型副本的显存，并支持单服务弹性调档。'
          ]
        },
        {
          title: '核心考点 3：QK-Norm 与 YaRN 长上下文外推',
          kicker: 'SLIDE 03 · LONG-CONTEXT STABILITY',
          visualType: 'compare-bars',
          headline: '防注意力熵坍塌 + 分频插值保短距精度',
          metric: '32K → 128K+',
          points: [
            'QK-Norm 在计算 QKᵀ 点积前先对 Q、K 做 RMSNorm，限制注意力 logits 动态范围。',
            'YaRN 按波长区分高频（不缩放）、中频（平滑混合）、低频（线性插值），并配温度补偿。',
            '切忌把线性位置插值（PI）和 YaRN 混为一谈，PI 会把高频相邻分辨力一并压糊。'
          ]
        }
      ],
      body: '通义团队面试特别注重「模型架构演进与训练配方的一致性」。两轮里几乎每题都从 Qwen2.5/Qwen3 的真实改动发问：比如为什么加 QK-Norm、MoE 做 RL 为什么从 GRPO 演进到 GSPO、单权重怎么控思考预算。\n\n准备策略很简单：不要孤立背论文摘要，要把「遇到什么训练崩溃/线上成本瓶颈 → 改了哪一行公式 → 带来什么新代价」串成一条因果链。',
      tags: ['阿里通义', 'Qwen3', 'GSPO', '面经复盘'],
      likes: 329,
      saves: 298,
      comments: [
        { id: 'c-iv03-1', author: '高远', tier: 'FREE', text: 'GSPO 几何平均解释路由抖动那句非常清晰，收藏反复看。', time: '昨天' }
      ],
      linkedRoute: { type: 'model', id: 'qwen3-235b-a22b', label: '模型解剖 · Qwen3 235B-A22B' }
    },
    {
      id: 'post-iv-04',
      category: 'interview',
      categoryLabel: '面经复盘',
      title: '月之暗面 Kimi 推理引擎面复盘：Mooncake PD 分离与前缀缓存击穿',
      author: { name: '温叙', role: 'Serving 引擎开发', tier: 'PRO', initial: '温' },
      createdAt: '2026-12-09 22:10',
      aspectRatio: '5/6',
      coverTheme: 'emerald',
      coverArchetype: 'arch-blueprint',
      archNodes: [
        { name: 'Prefill 池', sub: 'Chunked 算力满载' },
        { name: 'RDMA KV', sub: '400G 跨池搬运', active: true },
        { name: 'Decode 池', sub: '28ms 低延迟吐字' },
        { name: 'Prefix 粘性', sub: 'Radix 92% 命中' }
      ],
      keyPoints: [
        '64K 预填充阻塞短对话 TPOT',
        '首行秒级时间戳击穿前缀哈希链',
        '算清 RDMA 搬运与重算盈亏线'
      ],
      coverKicker: 'INTERVIEW · MOONSHOT KIMI',
      coverHeadline: 'Kimi 推理面复盘\nPD 分离与 KV 调度',
      coverMetric: 'TTFT / TPOT 解耦',
      coverSub: 'Chunked Prefill · 分布式 KV 池 · 哈希链前缀击穿',
      coverVisual: 'flow-mini',
      slides: [
        {
          title: '场景题 1：64K 长文涌入如何打崩短对话 TPOT？',
          kicker: 'SLIDE 01 · HOL BLOCKING',
          visualType: 'compare-bars',
          headline: '算力受限 Prefill 霸占 GPU 形成队头阻塞',
          metric: '28 ms → 450 ms',
          points: [
            '64K Prefill 需要数秒满载 Tensor Core，同实例里只需 28 ms/tok 的 Decode 请求被迫整段排队。',
            '一阶段止血：开 Chunked Prefill，将大预填充切为 4K–8K 微块与 Decode 步交错拼批。',
            '二阶段根治：物理拆分为 Prefill 池与 Decode 池（DistServe / Mooncake），经 RDMA 搬运 KV。'
          ]
        },
        {
          title: '场景题 2：20K SOP 系统提示词为什么 Prefix Cache 命中率 0%？',
          kicker: 'SLIDE 02 · PREFIX HASH CHAIN',
          visualType: 'checklist',
          headline: '首行秒级时间戳 + 无粘性轮询双重击穿',
          metric: '0% → 92% 命中',
          points: [
            '因果注意力决定每个 KV 块哈希依赖全部前置块，首行放秒级当前时间会令第 1 块起全线失配。',
            'Nginx 朴素轮询把同一会话打散到 4 台副本，单机显存内 Radix 树局部性被撕碎。',
            '修复：静态提示置顶、动态时间挪末尾，网关改为按会话/前缀哈希粘性路由。'
          ]
        },
        {
          title: '场景题 3：KVCache-Centric 架构如何做多级存储与早拒绝？',
          kicker: 'SLIDE 03 · MOONCAKE DESIGN',
          visualType: 'metric-poster',
          headline: '用 DRAM/SSD 分布式缓存池换算力，用预测准入防雪崩',
          metric: 'RDMA 跨池传输',
          points: [
            '把集群闲置 CPU 内存与 NVMe 组织成全局 KV Cache 池，长文多轮对话免重算 Prefill。',
            '基于排队长度与 KV 传输耗时做早期过载预测（Early Rejection），避免算完 Prefill 却超 SLA。',
            '追问重点：算清楚 128K KV 通过 400Gbps IB 传输的耗时是否小于本地重算时间。'
          ]
        }
      ],
      body: '面月之暗面推理岗最爽的一点是全是真刀真枪的系统瓶颈题。整场 70 分钟几乎围绕「128K+ 超长上下文高并发下怎么同时守住 TTFT 和 TPOT」展开。\n\n提醒大家：答 PD 分离时不要只画两个框，一定要随手算一笔网络账——比如 8.58 GiB 的 MLA KV 走 400Gbps RDMA（约 50 GB/s）只需 ~170 ms，而 60 GiB 的 GQA KV 就要超过 1.2 秒，传输与重算的盈亏线一眼就明。',
      tags: ['月之暗面', 'Mooncake', 'PD分离', '面经复盘'],
      likes: 472,
      saves: 410,
      comments: [
        { id: 'c-iv04-1', author: '顾北', tier: 'PRO', text: '把 RDMA 传输耗时和本地 Prefill 重算耗时拿来做盈亏平衡，这个思路太实用了。', time: '1天前' }
      ],
      linkedRoute: { type: 'interview', id: 'iv-18', label: '精读面经 · Prefill-Decode 分离架构' }
    },
    {
      id: 'post-iv-05',
      category: 'interview',
      categoryLabel: '面经复盘',
      title: '腾讯混元算法全栈面复盘：MoE 通信隐藏、ZeRO 显存账与 LoRA 防遗忘',
      author: { name: '季同', role: '大模型训练工程师', tier: 'FREE', initial: '季' },
      createdAt: '2026-12-08 18:30',
      aspectRatio: '4/5',
      coverTheme: 'amber',
      coverArchetype: 'metric-duel',
      compareRows: [
        { label: 'ZeRO-1 优化器', before: '16 B/p', after: '4+12/N', delta: '-75%' },
        { label: 'ZeRO-2 +梯度', before: '16 B/p', after: '2+14/N', delta: '-87%' },
        { label: 'ZeRO-3 全切分', before: '16 B/p', after: '16/N', delta: '全分片' }
      ],
      keyPoints: [
        '混合精度静态状态 16 Bytes/参数',
        'DualPipe 双微批隐藏 All-to-All',
        '15–30% 通用回放防 LoRA 遗忘'
      ],
      coverKicker: 'INTERVIEW · TENCENT HUNYUAN',
      coverHeadline: '腾讯混元全栈面\n训练与微调核心题',
      coverMetric: '16 B/param 显存账',
      coverSub: 'ZeRO-1/2/3 切分 · All-to-All 掩盖 · LoRA 经验回放',
      coverVisual: 'compare-bars',
      slides: [
        {
          title: '高频笔算：AdamW 混合精度静态显存拆解',
          kicker: 'SLIDE 01 · ZERO MEMORY LEDGER',
          visualType: 'formula-card',
          headline: '2 + 2 + 4 + 4 + 4 = 16 Bytes / 参数',
          metric: '16 B / param',
          formula: 'M_static = (2[FP16 W] + 2[FP16 G] + 12[FP32 W,m,v]) × N',
          points: [
            '70B 稠密模型单静态训练状态即需约 1,043 GiB，远超单机 8×80GB 显存。',
            'ZeRO-1 只切 12B 优化器状态；ZeRO-2 再切 2B 梯度；ZeRO-3 全切 16B，换来每层前反向 AllGather。',
            '面试官必追问：为什么跨节点带宽弱时优先 ZeRO-1/2 配 TP，而慎用跨机 ZeRO-3？'
          ]
        },
        {
          title: '系统题：MoE 专家并行 All-to-All 如何不拖慢 MFU？',
          kicker: 'SLIDE 02 · COMM OVERLAP',
          visualType: 'flow-mini',
          headline: '双微批流水线把通信藏进计算窗口',
          metric: 'DualPipe 掩盖',
          points: [
            'MoE 每层前后各有一次 Dispatch 与 Combine 的 All-to-All 通信，易成跨机瓶颈。',
            '节点限制路由（Node-Limited Routing）约束每个 token 最多发往 M 个节点，压低跨机流量。',
            '用双微批（Micro-batch A 计算同时 Micro-batch B 通信）把大部分通信耗时彻底隐藏。'
          ]
        },
        {
          title: '落地题：8000 条垂直合同微调 5 轮为何通用推理暴跌 14%？',
          kicker: 'SLIDE 03 · CATASTROPHIC FORGETTING',
          visualType: 'checklist',
          headline: '窄分布过拟合冲刷基座分布的标准治法',
          metric: '15–30% 回放',
          points: [
            '5 轮窄分布微调导致低秩旁路过拟合特定格式话术，破坏通用指令分布。',
            '止血三件套：混入 15%–30% 通用高质量回放语料 + 压低学习率 + 缩短至 1–2 epoch 早停。',
            '上线门禁必须绑定私有业务集与通用能力回归集双红线。'
          ]
        }
      ],
      body: '腾讯混元的面试风格偏向「训推全栈 + 工程实战」：既会让你现场口算 70B 模型 ZeRO-2 切 64 卡后单卡占多少显存，也会抛真实业务事故——比如法务合同 LoRA 微调完通用推理掉点 14% 怎么查怎么修。\n\n把这三张卡片上的数字和排查动作吃透，基本能覆盖 80% 的预训练与后训练工程面基础盘。',
      tags: ['腾讯混元', 'ZeRO', 'MoE', 'LoRA', '面经复盘'],
      likes: 284,
      saves: 251,
      comments: [
        { id: 'c-iv05-1', author: '苏醒', tier: 'FREE', text: '2+2+4+4+4=16B 这个口算骨架太稳了，以后算 ZeRO 切分再也不混乱。', time: '2天前' }
      ],
      linkedRoute: { type: 'interview', id: 'iv-09', label: '精读面经 · ZeRO-1/2/3 与 FSDP 显存账' }
    },

    /* ========== 2. arch (架构深拆 · 5) ========== */
    {
      id: 'post-arch-01',
      category: 'arch',
      categoryLabel: '架构深拆',
      title: 'MLA 显存奇迹拆解：128K 上下文如何从 488 GiB 压到 8.58 GiB？',
      author: { name: '江砚', role: '架构研究员', tier: 'LIFETIME', initial: '江' },
      createdAt: '2026-12-13 10:20',
      aspectRatio: '3/4',
      coverTheme: 'indigo',
      coverArchetype: 'metric-duel',
      compareRows: [
        { label: '128K MHA', before: '488 GiB', after: '8.58 GiB', delta: '-98.2%' },
        { label: '128K GQA-8', before: '30.5 GiB', after: '8.58 GiB', delta: '-71.9%' },
        { label: '单层 KV 维', before: '32,768', after: '576 维', delta: '56.89×' }
      ],
      keyPoints: [
        'K/V 共享 c_KV 消去公式 ×2',
        '每头保留独立 W_UK / W_UV 升维',
        '叠 FP8 128K 单路仅占 4.29 GiB'
      ],
      coverKicker: 'ARCHITECTURE · DEEPSEEK-V3',
      coverHeadline: '128K 单路 KV\n488 → 8.58 GiB',
      coverMetric: '68.6 KiB / tok',
      coverSub: '低秩潜向量 c_KV(512) + 共享位置键 k^R(64) 全账本',
      coverVisual: 'compare-bars',
      slides: [
        {
          title: '对照实验：同为 61 层 128 头，四代注意力 KV 体积',
          kicker: 'SLIDE 01 · KV CACHE BENCHMARK',
          visualType: 'compare-bars',
          headline: 'MLA 用 GQA-2.25 的缓存换取超越 MHA 的困惑度',
          metric: '56.89× 压缩',
          points: [
            '标准 MHA（128 KV 头）：每层 32,768 维，128K 单路高达 488.00 GiB。',
            '主流 GQA-8（8 KV 头）：每层 2,048 维，128K 单路仍需 30.50 GiB。',
            'MLA（d_c=512, d_r=64）：每层仅 576 维，128K 单路骤降至 8.58 GiB。'
          ]
        },
        {
          title: '为什么低秩压缩没有牺牲多头表达力？',
          kicker: 'SLIDE 02 · HEAD EXPRESSIVENESS',
          visualType: 'formula-card',
          headline: '缓存走低秩潜空间，计算仍保留 128 个独立升维头',
          metric: '512 → 128 × 128',
          formula: 'c_KV = W_DKV · h ∈ ℝ⁵¹²  ;  K_i = W_UK,i c_KV,  V_i = W_UV,i c_KV',
          points: [
            'GQA 强制同组 16 个 Q 头看完全相同的 K/V；MLA 每个头保留各自独立的升维矩阵 W_UK,i 与 W_UV,i。',
            'Decode 阶段通过代数等价把 W_UK,i 吸收到当前单步 Q 上，永不显式重建历史 128 头 K。',
            '实测效果：表达能力不仅没跌，还在同等参数下小幅反超标准 MHA。'
          ]
        },
        {
          title: '工程师落地速记：MLA 显存速算公式',
          kicker: 'SLIDE 03 · POCKET FORMULA',
          visualType: 'metric-poster',
          headline: '去掉因子 2 与头数 n_h，直接乘潜维总和',
          metric: '61 × 576 × 2 B',
          formula: 'Bytes_MLA / tok = L × (d_c + d_r) × b_dtype = 68.625 KiB',
          points: [
            'K 与 V 共用同一份 c_KV 潜向量，所以经典 KV 公式前面那个「× 2」直接消失。',
            '再叠加 FP8 KV 量化（b=1），128K 单路可进一步压到 4.29 GiB，单机 8 卡即可轻松扛数十路超长文并发。',
            '配套阅读：去三七弦算子台手撕一次 mla-absorb 彻底打通任督二脉。'
          ]
        }
      ],
      body: '如果你只能彻底吃透一个 2024–2026 的注意力架构创新，MLA 绝对排第一。它用一个极其优雅的线性代数拆解，打破了「多头表达力」与「长上下文 KV 显存」之间长达数年的零和博弈。\n\n三张图把 DeepSeek-V3（61 层、128 头、BF16）的精确二进制账本列清了：488 GiB → 30.5 GiB (GQA-8) → 8.58 GiB (MLA)，每一项都能直接拿去面试手推或做集群规划。',
      tags: ['MLA', 'DeepSeek-V3', 'KVCache', '架构深拆'],
      likes: 689,
      saves: 612,
      comments: [
        { id: 'c-arch01-1', author: '唐尧', tier: 'PRO', text: '原来公式里去掉「×2」是因为 K 和 V 共享 c_KV，这下再也不会多乘一遍 2 了。', time: '3小时前' }
      ],
      linkedRoute: { type: 'model', id: 'deepseek-v3', label: '五层解剖 · DeepSeek V3 (671B)' }
    },
    {
      id: 'post-arch-02',
      category: 'arch',
      categoryLabel: '架构深拆',
      title: 'Qwen3-Next 3:1 Gated DeltaNet：为什么 75% 线性 + 25% 全注意力更强？',
      author: { name: '白衡', role: '序列建模研究员', tier: 'PRO', initial: '白' },
      createdAt: '2026-12-12 14:50',
      aspectRatio: '4/5',
      coverTheme: 'violet',
      coverArchetype: 'arch-blueprint',
      archNodes: [
        { name: 'DeltaNet ×3', sub: 'O(1) 门控擦写状态', active: true },
        { name: 'Full GQA ×1', sub: '25% 精确检索锚点' },
        { name: 'Chunkwise WY', sub: '64 tok 块内并行' },
        { name: 'MoE 80B/3B', sub: '3.75% 极窄激活' }
      ],
      keyPoints: [
        'Delta Rule 先擦旧值再写新记忆',
        '25% 全注意力保多跳精确召回',
        '分块 WY 变换训练跑满 Tensor Core'
      ],
      coverKicker: 'ARCHITECTURE · HYBRID LINEAR',
      coverHeadline: '3:1 混合线性注意力\nKV 砍掉 75% 仍保精确检索',
      coverMetric: '80B 总 / 3B 激活',
      coverSub: 'Gated DeltaNet 遗忘与改写 + 周期性全注意力锚点',
      coverVisual: 'flow-mini',
      slides: [
        {
          title: '纯线性注意力的死穴：固定矩阵状态容量上界',
          kicker: 'SLIDE 01 · STATE BOTTLENECK',
          visualType: 'formula-card',
          headline: 'Gated DeltaNet 融合了快速遗忘门与精准记忆覆写',
          metric: 'O(1) 单步显存',
          formula: 'Sₜ = αₜ Sₜ₋₁ (I − βₜ kₜ kₜᵀ) + βₜ vₜ kₜᵀ',
          points: [
            '传统线性注意力只做状态累加，长序列里旧记忆不断串扰导致「大海捞针」精确复制崩盘。',
            'Delta Rule 先沿 kₜ 方向擦除旧值再写入新值 vₜ，配合门控 αₜ 快速清空无关段落。',
            '即便如此，定长矩阵状态仍受限于信息论容量上界，无法 100% 替代精确随机回查。'
          ]
        },
        {
          title: '黄金配比 3:1：线性负责流式摘要，全注意力负责精确锚定',
          kicker: 'SLIDE 02 · 3:1 LAYER MIX',
          visualType: 'compare-bars',
          headline: '每 3 层线性层穿插 1 层 GQA 全注意力',
          metric: 'KV −75% · 3.75% 激活',
          points: [
            '75% 层为恒定大小递推状态，KV Cache 不随 256K 上下文线性增长。',
            '25% 全注意力层充当「精确检索锚点」，接住多跳引用、代码跨文件跳转与精确复述。',
            '叠加超稀疏 MoE（80B 总参 / 3B 激活），超长文解码速度较同级稠密模型跃升数倍。'
          ]
        },
        {
          title: '训练效率辟谣：线性层并不是串行慢训练',
          kicker: 'SLIDE 03 · CHUNKWISE PARALLEL',
          visualType: 'checklist',
          headline: '分块并行（Chunkwise）让线性层照样跑满 Tensor Core',
          metric: 'Chunk = 64 tok',
          points: [
            '常见面试误区：以为线性递推训练时只能逐 token 串行、无法并行。',
            '真实实现：将序列按 64 token 分块，块内用 WY 变换写成矩阵乘并行计算，块间再传递状态。',
            '同样路线在 Moonshot Kimi Linear (KDA) 上也被独立验证，3:1 混合已成为 2026 长文主流范式。'
          ]
        }
      ],
      body: '2025 下半年到 2026 年，大模型架构界最大的共识转向之一就是「混合线性注意力不再只是低配妥协方案」。以 Qwen3-Next (80B-A3B) 和 Kimi Linear (48B-A3B) 为代表，3:1 的 Gated DeltaNet/KDA + 全注意力混合主干把 KV 直接削掉四分之三，长文解码速度暴涨的同时，短长文与推理质量不降反升。\n\n划重点：下次面试被问为什么不把 100% 层全换线性注意力，一定要答到「固定状态容量上界 vs 精确多跳召回」这个第一性权衡。',
      tags: ['Qwen3-Next', 'GatedDeltaNet', '混合线性', '架构深拆'],
      likes: 495,
      saves: 438,
      comments: [
        { id: 'c-arch02-1', author: '方知', tier: 'PRO', text: '把 Chunkwise WY 并行训练那点辟谣讲太好了，之前看公式真以为训练要串行。', time: '6小时前' }
      ],
      linkedRoute: { type: 'model', id: 'qwen3-next-80b-a3b', label: '模型解剖 · Qwen3-Next 80B-A3B' }
    },
    {
      id: 'post-arch-03',
      category: 'arch',
      categoryLabel: '架构深拆',
      title: 'Llama 4 iRoPE 深度拆解：交替无位置全局层如何撑起 10M 窗口？',
      author: { name: '陆明远', role: '长上下文研究员', tier: 'PRO', initial: '陆' },
      createdAt: '2026-12-11 11:30',
      aspectRatio: '5/6',
      coverTheme: 'porcelain',
      coverArchetype: 'editorial-ivory',
      keyPoints: [
        '3 层 8K 局部 RoPE + 1 层全局 NoPE',
        '无位置全局层避免超长相位崩溃',
        '对数温度缩放防千万窗注意力稀释'
      ],
      coverKicker: 'ARCHITECTURE · META LLAMA 4',
      coverHeadline: 'Llama 4 iRoPE 架构\n局部块 + NoPE 全局层',
      coverMetric: '10M 窗口 · 400B/17B',
      coverSub: 'Chunked Local RoPE · NoPE 长度外推 · 温度动态缩放',
      coverVisual: 'flow-mini',
      slides: [
        {
          title: 'iRoPE 的“i”到底指什么？',
          kicker: 'SLIDE 01 · INTERLEAVED + INFINITE',
          visualType: 'flow-mini',
          headline: '每 3 层局部块状 RoPE + 1 层全局 NoPE',
          metric: '3 Local : 1 Global',
          points: [
            '局部层把长序列切成固定 8K 局部块，块内使用标准 RoPE，复杂度锁定线性 O(S·W)。',
            '全局层直接去掉位置编码（NoPE），允许任意两个远距词元跨 10M 窗口直接交互。',
            '不加 RoPE 反而避免了超长距离下未见过的高频相位外推崩溃（OOD Phase）。'
          ]
        },
        {
          title: 'NoPE 全局层的隐藏难题：长序列注意力稀释',
          kicker: 'SLIDE 02 · TEMPERATURE SCALING',
          visualType: 'formula-card',
          headline: '推理期按对数位置动态调高 Query 温度锐度',
          metric: 'log 尺度锐化',
          formula: 'q\'ₜ = qₜ · ( 1 + s · log(⌊t / β⌋ + 1) )',
          points: [
            '当上下文拉长到数百万词元时，Softmax 分母项暴增导致注意力权重被平均摊平。',
            'Llama 4 在 NoPE 全局层引入推理期位置相关温度缩放，让模型在超长序列里依然聚焦关键证据。',
            '同时保留全量局部块 RoPE 维持代码与语法所需的精确相对顺序感。'
          ]
        },
        {
          title: '开源选型清醒度：Scout 10M 与 Maverick 128E 的差异',
          kicker: 'SLIDE 03 · SCOUT VS MAVERICK',
          visualType: 'compare-bars',
          headline: '同为 17B 激活，专家总数决定显存门槛与定位',
          metric: '16E vs 128E',
          points: [
            'Llama 4 Scout：109B 总参 / 17B 激活（16 专家），INT4 可塞入单张 H100，主打超长文吞吐。',
            'Llama 4 Maverick：400B 总参 / 17B 激活（128 专家），原生多模态早期融合，主打综合质量。',
            '注意：标称 10M 窗口不等于全长无损推理，工程上仍需用私有长文召回集核验有效甜点区。'
          ]
        }
      ],
      body: 'Meta 在 Llama 4 上一次性把「稠密主干」切成了「稀疏 MoE + 原生多模态 + iRoPE」。比起铺天盖地的跑分争议，iRoPE（交替局部块状 RoPE 与无位置全局 NoPE 层）本身是一个非常干净的长上下文架构设计。\n\n理解 iRoPE 可以和 Qwen3-Next 的 3:1 Gated DeltaNet 放在一起对照看：两者都在用「75% 低成本局部/线性层 + 25% 全局锚点层」解长文复杂度，只是局部机制选了截然不同的路线。',
      tags: ['Llama4', 'iRoPE', 'NoPE', '长上下文'],
      likes: 312,
      saves: 274,
      comments: [
        { id: 'c-arch03-1', author: '林栖', tier: 'PRO', text: '把 iRoPE 和 3:1 Gated DeltaNet 对照起来看瞬间通透，本质都是 3:1 省 75% 全局开销。', time: '1天前' }
      ],
      linkedRoute: { type: 'model', id: 'llama-4-maverick', label: '模型解剖 · Llama 4 Maverick' }
    },
    {
      id: 'post-arch-04',
      category: 'arch',
      categoryLabel: '架构深拆',
      title: 'DeepSeekMoE 无辅助损失负载均衡：三句铁律看穿动态偏置 bᵢ',
      author: { name: '程砚书', role: '分布式训练架构师', tier: 'PRO', initial: '程' },
      createdAt: '2026-12-10 16:00',
      aspectRatio: '4/5',
      coverTheme: 'obsidian',
      coverArchetype: 'code-plate',
      codeSnippet: {
        lang: 'python',
        filename: 'aux_free_router.py',
        highlightLine: 3,
        lines: [
          'scores = torch.sigmoid(h @ W_gate)',
          'idx = (scores + bias).topk(k=8).indices',
          'w = scores.gather(-1, idx)  # 严禁加 bias',
          'bias += gamma * torch.sign(avg - load)'
        ]
      },
      keyPoints: [
        '动态偏置 bᵢ 只管入围不管加权',
        '断开梯度防调度噪声污染主任务',
        '保留 α=1e-4 序列级兜底防热点'
      ],
      coverKicker: 'ARCHITECTURE · AUX-LOSS-FREE MOE',
      coverHeadline: '无辅助损失负载均衡\n偏置只管入围不管权重',
      coverMetric: '256 路由 + 1 共享',
      coverSub: '消除梯度对抗 · 细粒度专家分割 · Sigmoid 路由解耦',
      coverVisual: 'formula-card',
      slides: [
        {
          title: '老难题：为什么 Switch 辅助损失总在和主任务打架？',
          kicker: 'SLIDE 01 · GRADIENT CONFLICT',
          visualType: 'compare-bars',
          headline: '系数 α 太小路由坍塌，太大则硬把词元塞给错专家',
          metric: 'α 调参两难',
          points: [
            '传统 MoE 靠 L_total = L_LM + α · L_aux 逼迫各专家均衡，辅助梯度直接反向修改路由器权重。',
            '为了压低均衡损失，模型被迫牺牲语义专门化，甚至出现“丢弃词元（Token Dropping）”。',
            '训练中后期微小的 α 偏移就会造成不可逆的专家雪崩或验证集困惑度回退。'
          ]
        },
        {
          title: '解耦铁律：bᵢ 只管 Top-K 入围、不管融合权重、不走梯度',
          kicker: 'SLIDE 02 · DECOUPLED BIAS LAW',
          visualType: 'formula-card',
          headline: '前向选拔加偏置，最终加权回读无偏原始分',
          metric: 'bᵢ += γ · sign(c̄ − cᵢ)',
          formula: 'TopK(sᵢ,ₜ + bᵢ)  ⇒  gᵢ,ₜ = sᵢ,ₜ / Σ sⱼ,ₜ  (不加 bᵢ !)',
          points: [
            '选拔阶段：对每个专家原始 Sigmoid 打分叠加动态偏置 bᵢ，过载专家减 γ、冷门专家加 γ。',
            '融合阶段：拿到 Top-8 入围索引后，严格回读不含 bᵢ 的原始打分 sᵢ,ₜ 做归一化加权。',
            '更新阶段：bᵢ 不进入计算图求导，避免把调度噪声污染进语言建模梯度流。'
          ]
        },
        {
          title: '别漏掉的论文细节：极微小序列级平衡损失兜底',
          kicker: 'SLIDE 03 · SEQUENCE-LEVEL GUARD',
          visualType: 'checklist',
          headline: '全批次均衡 ≠ 单条长序列不偏科',
          metric: 'α = 1e−4 兜底',
          points: [
            '动态偏置按整个全局批次统计负载，单条极端序列仍可能集中压爆个别专家导致 EP 热点。',
            'DeepSeek-V3 仍保留了权重极低（α = 0.0001）的序列级辅助损失，防止单序列内路由坍塌。',
            '再配合 1 个常驻共享专家承接高频语法共性，256 个路由专家专注细粒度领域知识。'
          ]
        }
      ],
      body: '无辅助损失负载均衡（Auxiliary-Loss-Free Load Balancing）是那种「看完之后拍大腿感叹怎么以前没想到」的工程神来之笔。\n\n记住三句铁律就能闭卷手撕：第一，偏置 bᵢ 只参与 Top-K 选拔排序；第二，最终加权融合必须回读无偏原始 Sigmoid 分；第三，bᵢ 靠规则步进更新、完全断开反向梯度。',
      tags: ['MoE', 'DeepSeek', '负载均衡', '架构深拆'],
      likes: 441,
      saves: 396,
      comments: [
        { id: 'c-arch04-1', author: '沈澈', tier: 'LIFETIME', text: '第三页提醒 α=1e-4 序列级兜底非常关键，好多人误以为完全零辅助损失了。', time: '2天前' }
      ],
      linkedRoute: { type: 'operator', id: 'moe-topk-router', label: '手撕算子 · MoE Top-K 无辅助损失路由' }
    },
    {
      id: 'post-arch-05',
      category: 'arch',
      categoryLabel: '架构深拆',
      title: 'GLM-5 与 DeepSeek-V3.2 动态稀疏注意力（DSA）：闪电索引器如何砍算力？',
      author: { name: '谢舟', role: '长文稀疏算法研发', tier: 'PRO', initial: '谢' },
      createdAt: '2026-12-09 15:25',
      aspectRatio: '1/1',
      coverTheme: 'emerald',
      coverArchetype: 'obsidian-silk',
      keyPoints: [
        'FP8 闪电索引器粗排 Top-k 历史键值',
        'MLA 压空间 + DSA 压 O(N²) 计算',
        '两阶段 KL 蒸馏再全网联合微调'
      ],
      coverKicker: 'ARCHITECTURE · NATIVE SPARSE',
      coverHeadline: 'MLA + 动态稀疏 DSA\n长文计算量次二次化',
      coverMetric: '744B / Top-k 块选',
      coverSub: 'FP8 Lightning Indexer · MLA 缓存复利 · 长文 Prefill 降本',
      coverVisual: 'metric-poster',
      slides: [
        {
          title: 'MLA 解决了显存，但 128K Prefill 的 O(N²) 算力还在',
          kicker: 'SLIDE 01 · WHY DSA AFTER MLA',
          visualType: 'compare-bars',
          headline: '从“压 KV 空间”迈向“压注意力计算量”双降本',
          metric: 'O(N²) → O(N·k)',
          points: [
            'MLA 把 128K 单路 KV 压到 8.58 GiB，但计算 QKᵀ 仍要扫过全部历史词元。',
            '动态稀疏注意力（DSA）在保留 MLA 压缩缓存的基础上，为每个 Query 动态筛选最相关的 Top-k 历史键值。',
            'DeepSeek-V3.2 与智谱 GLM-5 (744B) 均已落地 MLA + DSA 组合，实现长文账单断崖式下降。'
          ]
        },
        {
          title: '闪电索引器（Lightning Indexer）：极低开销挑出 Top-k',
          kicker: 'SLIDE 02 · LIGHTNING INDEXER',
          visualType: 'formula-card',
          headline: '少量低维 FP8 索引头 + ReLU 激活快速打分',
          metric: 'FP8 粗排 + MLA 精算',
          formula: 'Iₜ,ₛ = Σⱼ wₜ,ⱼ · ReLU( qᴵₜ,ⱼ · kᴵₛ )  ⇒  仅对 Top-k 历史 s 算 MLA',
          points: [
            '索引器使用极少头数、低维投影与硬件友好的 ReLU + FP8，打分成本远低于主注意力。',
            '训练时先冻结主干用 KL 散度蒸馏索引器对齐稠密注意力分布，再放开全网联合微调。',
            '核心优势：不是死板的固定滑窗，远在 100K 之前的精确变量定义照样能被动态召回。'
          ]
        },
        {
          title: '2026 长上下文双雄格局：混合线性 vs MLA+DSA',
          kicker: 'SLIDE 03 · 2026 LANDSCAPE',
          visualType: 'checklist',
          headline: '两条路线殊途同归：都在逼近线性复杂度',
          metric: '两条主流路线',
          points: [
            '路线 A（Qwen3-Next / Kimi Linear）：3:1 混合 Gated DeltaNet / KDA 与全注意力，极速解码。',
            '路线 B（DeepSeek-V3.2 / GLM-5）：全层 MLA 压显存 + 闪电索引器 DSA 压计算，保留细粒度检索。',
            '架构选型视角：两者都可以和 MoE 自由正交组合，构成新一代超大规模底座标准件。'
          ]
        }
      ],
      body: '2025 年底 DeepSeek-V3.2 公开 DSA，2026 年初 GLM-5 (744B) 同样跟进 MLA + DSA 路线，说明业界对超长上下文的解法已经进入「空间压缩（MLA）+ 计算稀疏（DSA）」的双重降本阶段。\n\n最巧妙的设计在于两阶段蒸馏训练：先让轻量 FP8 闪电索引器学着模仿全注意力的分布，避免从头训练稀疏路由不收敛，再端到端联合微调释放全速。',
      tags: ['DSA', 'GLM-5', 'DeepSeek-V3.2', '稀疏注意力'],
      likes: 378,
      saves: 344,
      comments: [
        { id: 'c-arch05-1', author: '白衡', tier: 'PRO', text: '把混合线性和 MLA+DSA 放到 2026 长文双雄视角对照很精准，推荐搭配 iv-41 一起看。', time: '1天前' }
      ],
      linkedRoute: { type: 'model', id: 'glm-5-744b', label: '模型解剖 · GLM-5 (744B)' }
    },

    /* ========== 3. arena (手撕笔记 · 4) ========== */
    {
      id: 'post-arena-01',
      category: 'arena',
      categoryLabel: '手撕笔记',
      title: '手撕 Safe Softmax + 交叉熵反向必踩的 3 个 NaN 陷阱',
      author: { name: '宋致远', role: '算子优化工程师', tier: 'PRO', initial: '宋' },
      createdAt: '2026-12-13 09:10',
      aspectRatio: '3/4',
      coverTheme: 'crimson',
      coverArchetype: 'code-plate',
      codeSnippet: {
        lang: 'python',
        filename: 'safe_softmax.py',
        highlightLine: 3,
        lines: [
          'm = x.max(dim=-1, keepdim=True).values',
          'lse = m + torch.log(torch.exp(x - m).sum(-1))',
          'log_p = x - lse  # 零 log(0) 与下溢风险',
          'dx = (log_p.exp() - one_hot) / n_valid'
        ]
      },
      keyPoints: [
        '全屏蔽行 (-inf)-(-inf) 必用 mask 置零',
        '直接算 log_softmax 杜绝 log(0) 爆炸',
        'ignore_index=-100 梯度清零除有效数'
      ],
      coverKicker: 'ARENA · OPERATOR #14',
      coverHeadline: '手撕 Safe Softmax\n3 个必踩 NaN 陷阱',
      coverMetric: '∂L/∂z = (p − y)/N',
      coverSub: '全屏蔽行 -inf · log(0) 下溢 · 忽略标签 ignore_index 归一化',
      coverVisual: 'formula-card',
      slides: [
        {
          title: '陷阱 1：整行被因果/填充掩码设为 −∞ 怎么办？',
          kicker: 'SLIDE 01 · ALL-MASKED ROW',
          visualType: 'formula-card',
          headline: '(−∞) − (−∞) 直接炸出 NaN！',
          metric: 'NaN 防火墙',
          formula: '若整行 mask 全为 −∞ ⇒ max = −∞ ⇒ (−∞) − (−∞) = NaN',
          points: [
            '手写 Causal + Padding 联合掩码时，左填充（Left-Padding）位置极易出现整行全屏蔽。',
            '安全写法：检测 valid_row = mask.any(dim=-1, keepdim=True)，或用 masked_fill 把全屏蔽行输出置 0。',
            'PyTorch 测试集专门会构造全屏蔽边界用例，漏判必挂隐藏测试。'
          ]
        },
        {
          title: '陷阱 2：先算 p = softmax(z) 再取 -log(p) 触发 -inf',
          kicker: 'SLIDE 02 · LOGSUMEXP FUSION',
          visualType: 'checklist',
          headline: '必须直接算 log_softmax，严禁绕道概率再取对数',
          metric: '零 log(0) 风险',
          points: [
            '当正确类别的 logit 远小于最大值时，exp(z_y − m) 在 FP16/FP32 中直接下溢为 0.0。',
            '对 0.0 取 log 得到 −∞，loss 当场炸裂；正确写法是 (z_y − m) − log(Σ exp(z − m))。',
            '手写解析反向时直接套用 grad = (probs - one_hot) / valid_count，绝不手动除 p_y。'
          ]
        },
        {
          title: '陷阱 3：带 ignore_index = -100 的均值归一化错分母',
          kicker: 'SLIDE 03 · IGNORE INDEX MASK',
          visualType: 'compare-bars',
          headline: '除以总样本数 B×S 还是有效词元数 N_valid？',
          metric: 'N_valid = (y ≠ -100).sum()',
          points: [
            'SFT 训练只对 Assistant 回复算 loss，Prompt 部分标签全填 -100，若除以 B×S 会严重缩小梯度。',
            '反向传播中，被忽略位置的梯度行必须严格置 0，且分母按 clamp_min(N_valid, 1) 保护除零。',
            '手撕验收口诀：有限差分数值梯度检验（gradcheck）相对误差须压在 1e-4 以内。'
          ]
        }
      ],
      body: 'Safe Softmax 和交叉熵反向看起来是最基础的入门手撕题，但实测面试现场有超过一半人栽在三个边界细节上：全屏蔽行 `(-inf) - (-inf)` 炸 NaN、绕道 `log(softmax)` 触发 `log(0)`、以及 `ignore_index=-100` 漏清零梯度或错除分母。\n\n把这三页清单印在脑子里，再去三七弦算子台跑一遍 #14 稳定交叉熵反向，15 分钟内一次全绿。',
      tags: ['SafeSoftmax', '手撕算子', '交叉熵', 'PyTorch'],
      likes: 465,
      saves: 419,
      comments: [
        { id: 'c-arena01-1', author: '林栖', tier: 'PRO', text: '左填充整行全 -inf 那个坑我在真实推理代码里踩过，masked_fill 兜底救命。', time: '4小时前' }
      ],
      linkedRoute: { type: 'operator', id: 'stable-cross-entropy-backward', label: '动手手撕 · 稳定交叉熵反向传播' }
    },
    {
      id: 'post-arena-02',
      category: 'arena',
      categoryLabel: '手撕笔记',
      title: 'FlashAttention Online Rescaling 三行式：一张图背完分块递推',
      author: { name: '宋致远', role: '算子优化工程师', tier: 'PRO', initial: '宋' },
      createdAt: '2026-12-12 11:20',
      aspectRatio: '4/5',
      coverTheme: 'obsidian',
      coverArchetype: 'obsidian-silk',
      keyPoints: [
        'α=exp(m−m′) 无损重缩放历史累积和',
        'FA-2 循环内免除除法、末步统一归一',
        '因果上三角块直接跳过省 50% 算量'
      ],
      coverKicker: 'ARENA · OPERATOR #06',
      coverHeadline: 'FlashAttention\nOnline Softmax 三行式',
      coverMetric: 'HBM O(N²) → O(N)',
      coverSub: '动态最大值 m_new · 分母修正 l_new · 输出重缩放 O_new',
      coverVisual: 'formula-card',
      slides: [
        {
          title: '核心三行式：边读 K/V 块边修正历史累积输出',
          kicker: 'SLIDE 01 · THREE-LINE RECURRENCE',
          visualType: 'formula-card',
          headline: '不需要先看完全部 S 个词元，逐块精确等价',
          metric: '3 行递推 · 严格无损',
          formula: 'm′ = max(m, m_blk) ;  l′ = α·l + Σ p_blk ;  O′ = (α·l·O + p_blk·V_blk) / l′',
          points: [
            '其中修正因子 α = exp(m − m′) ≤ 1，把上一块用旧最大值算出的累加值无缝换算到新基准 m′。',
            'FlashAttention-2 进一步优化：循环内先维持未除以 l 的累积和 Õ，等全部块扫完最后统一除一次 l。',
            '全程只在片上 SRAM 存小块 S_blk（如 128×128），彻底消灭 N×N 矩阵写回 HBM。'
          ]
        },
        {
          title: '手撕高频坑：因果掩码块裁剪与最后统一归一化',
          kicker: 'SLIDE 02 · CAUSAL TILE SKIP',
          visualType: 'flow-mini',
          headline: '上三角未来块直接跳过，算量立省 50%',
          metric: '跳过 50% 无效块',
          points: [
            '当 K 块起始位置大于 Q 块结束位置时，整块都在因果对角线上方，直接 continue 跳过矩阵乘。',
            '只有跨越主对角线的块需要逐元素打因果掩码；主对角线左下块完全免掩码。',
            '反向传播不存 N×N 概率矩阵，仅存标量统计量 L_i = m_i + log(l_i) 在 SRAM 里重算，显存从 O(N²) 降至 O(N)。'
          ]
        },
        {
          title: 'FA-1 → FA-2 → FA-3 演进一句总结',
          kicker: 'SLIDE 03 · HARDWARE EVOLUTION',
          visualType: 'compare-bars',
          headline: '从降 HBM 访存，到提 Warp 并行，再到 Hopper 异步掩盖',
          metric: 'FA3 1.5–2× 提速',
          points: [
            'FA-1：外层遍历 K/V、内层遍历 Q，首次用 SRAM Tiling 打破带宽墙。',
            'FA-2：改为外层 Q、内层 K/V，减少非矩阵乘 FLOPs 并行切分序列维，MFU 提至 50%–73%。',
            'FA-3：用 Hopper 异步 TMA + Warp 专业化让 WGMMA 矩阵乘与 Softmax 流水交错，叠加 FP8 Hadamard。'
          ]
        }
      ],
      body: '面试被要求白板写 FlashAttention 前向时，千万别一上来就写双层大循环把下标绕晕。先在右上角写出 Online Rescaling 的三行式（m′、l′、O′），标清 α = exp(m − m′) 的物理含义，再把 Q 外循环 / KV 内循环套上去，面试官立刻知道你是真懂而不是死记硬背。',
      tags: ['FlashAttention', 'OnlineSoftmax', '手撕算子', 'GPU'],
      likes: 612,
      saves: 574,
      comments: [
        { id: 'c-arena02-1', author: '许清禾', tier: 'PRO', text: 'FA-2 循环内维护未归一的 Õ、最后统一除一次 l 这个点一写出来，代码简洁一半还少做除法。', time: '8小时前' }
      ],
      linkedRoute: { type: 'operator', id: 'flash-online-softmax', label: '动手手撕 · FlashAttention Online Softmax' }
    },
    {
      id: 'post-arena-03',
      category: 'arena',
      categoryLabel: '手撕笔记',
      title: 'RoPE 1D 手撕两套等价写法：交错配对 vs 半切 rotate_half 踩坑实录',
      author: { name: '周衍', role: '核心算法工程师', tier: 'PRO', initial: '周' },
      createdAt: '2026-12-11 09:45',
      aspectRatio: '5/6',
      coverTheme: 'indigo',
      coverArchetype: 'code-plate',
      codeSnippet: {
        lang: 'python',
        filename: 'rope_half.py',
        highlightLine: 3,
        lines: [
          'pos = past_len + torch.arange(T)',
          'inv_freq = 1.0 / (base ** (i / dim))',
          'x_rot = x * cos + rotate_half(x) * sin',
          'k_cache.append(k_rot)  # 旋转后再落盘'
        ]
      },
      keyPoints: [
        '相邻交错与 HF 半切配对切勿混用',
        'Decode 位置必须加 past_len 偏移',
        'cos/sin 频率表坚持 FP32 算完转 BF16'
      ],
      coverKicker: 'ARENA · OPERATOR #03',
      coverHeadline: 'RoPE 两种维度配对\n交错 vs 半切别写混',
      coverMetric: 'θᵢ = base^(−2i/d)',
      coverSub: 'GPT-NeoX/Llama 半切 · 原论文复数交错 · 增量解码 offset',
      coverVisual: 'formula-card',
      slides: [
        {
          title: '核心坑位：两种维度分组不兼容但各自数学自洽',
          kicker: 'SLIDE 01 · PAIRING CONVENTION',
          visualType: 'compare-bars',
          headline: '加载 HuggingFace 权重必须严格对齐原仓库配对方式',
          metric: '(x₀,x₁) vs (x₀,x_d/2)',
          points: [
            '原论文复数交错配对：(x₂ᵢ, x₂ᵢ₊₁) 成对旋转，适合 torch.view_as_complex 直接复数相乘。',
            'HuggingFace Llama / Qwen 半切配对：(xᵢ, xᵢ₊d/2) 成对，用 rotate_half([-x2, x1]) 访存更连续。',
            '两者只在权重矩阵行置换意义下等价：若用错配对加载已训权重，模型输出立刻乱码！'
          ]
        },
        {
          title: '增量 Decode 必错点：忘记传入 position_offset',
          kicker: 'SLIDE 02 · KV CACHE OFFSET',
          visualType: 'formula-card',
          headline: '第 t 步生成的单 token 位置编号是 t，不是 0',
          metric: 'pos = past_len + arange(T)',
          formula: 'x_rot = x · cos(pos·θ) + rotate_half(x) · sin(pos·θ)',
          points: [
            'Prefill 阶段输入长度 T=S，位置索引 [0..S−1]；Decode 阶段输入 T=1，若直接 arange(T) 会把每个新字都当第 0 位。',
            '此外 RoPE 必须施加在 K 写入 KV Cache 之前，确保缓存里的 K 已带各自绝对旋转相位。',
            '高精度细节：cos/sin 频率表建议在 FP32 中计算完再转 BF16，防止长上下文大位置角精度漂移。'
          ]
        },
        {
          title: '为什么 RoPE 调大 base（10K → 500K / 1M）就能扩长窗？',
          kicker: 'SLIDE 03 · BASE FREQUENCY SCALING',
          visualType: 'checklist',
          headline: '拉长低频通道波长，降低远距相位冲突',
          metric: 'base: 10K → 1M',
          points: [
            '高频通道（i 接近 0）波长短，负责局部相邻词元精确区分；低频通道波长长，编码远距关系。',
            '调大 base（ABF / NTK-aware）几乎不动高频，主要拉长中低频周期以容纳 128K+ 跨度。',
            '面试延伸：进一步结合 YaRN 温度缩放即可实现少量续训平滑外推。'
          ]
        }
      ],
      body: '手撕 RoPE 最容易翻车的地方不在三角函数公式，而在两个极其隐蔽的工程细节：一是把原论文相邻交错配对和 HuggingFace 半切 `rotate_half` 写混导致单测全红；二是增量解码时忘了加 `position_offset`，把新 token 全旋到了位置 0。\n\n记住：频率计算保持 FP32、旋转后落盘 KV Cache、单测同时测 `T_q = S` 与 `past_len > 0, T_q = 1` 两种形态。',
      tags: ['RoPE', '位置编码', '手撕算子', 'Llama'],
      likes: 356,
      saves: 318,
      comments: [
        { id: 'c-arena03-1', author: '季同', tier: 'FREE', text: '加载 HF 权重配对搞反直接乱码深有体会，写自定义推理内核时排查了整整一下午。', time: '1天前' }
      ],
      linkedRoute: { type: 'operator', id: 'rope-1d', label: '动手手撕 · 1D RoPE 旋转位置编码' }
    },
    {
      id: 'post-arena-04',
      category: 'arena',
      categoryLabel: '手撕笔记',
      title: 'GQA 增量 KV 缓存手撕指南：矩形因果掩码与零拷贝头广播',
      author: { name: '周衍', role: '核心算法工程师', tier: 'PRO', initial: '周' },
      createdAt: '2026-12-09 17:15',
      aspectRatio: '4/5',
      coverTheme: 'porcelain',
      coverArchetype: 'arch-blueprint',
      archNodes: [
        { name: 'Q Reshape', sub: '[B, n_kv, g, T_q, d]', active: true },
        { name: 'KV Unsqueeze', sub: '零拷贝头广播' },
        { name: '矩形因果掩码', sub: 'j ≤ i + T_k − T_q' },
        { name: 'TP ≤ n_kv', sub: '单机 8 卡零冗余' }
      ],
      keyPoints: [
        '增量矩形掩码对角线右移 T_k−T_q',
        'view 广播替代 repeat_interleave 零拷贝',
        '70B 选 n_kv=8 精准对齐 8 卡 NVLink'
      ],
      coverKicker: 'ARENA · OPERATOR #04',
      coverHeadline: 'GQA 增量解码手撕\n矩形掩码 + 零拷贝广播',
      coverMetric: 'n_q / n_kv = g',
      coverSub: 'j ≤ i + T_k − T_q · reshape 替代 repeat_interleave',
      coverVisual: 'checklist',
      slides: [
        {
          title: '高频 Bug 1：把增量解码的矩形掩码写成方阵 tril',
          kicker: 'SLIDE 01 · RECTANGULAR CAUSAL MASK',
          visualType: 'formula-card',
          headline: 'T_q ≤ T_k 时，允许看见的列上界必须右移 past_len',
          metric: 'T_k = past + T_q',
          formula: 'allow[i, j] ⇔ j ≤ i + (T_k − T_q)',
          points: [
            '训练时 T_q = T_k，下三角 j ≤ i 恰好正确；但 Decode 或 Chunked Prefill 时 T_q < T_k。',
            '若误用 torch.tril(ones(T_q, T_k))，新 token 只能看到最开头的 1 个历史 token，后面全被遮掉！',
            '正确写法用偏移对角线 diagonal = T_k − T_q，同时兼容训练、Chunked Prefill 与单步 Decode。'
          ]
        },
        {
          title: '性能陷阱：用 repeat_interleave 展开 KV 会白白复制 g 倍显存',
          kicker: 'SLIDE 02 · ZERO-COPY BROADCAST',
          visualType: 'compare-bars',
          headline: '把 Q 重塑成 [B, n_kv, g, T_q, d] 直接广播点积',
          metric: '0 额外 KV 拷贝',
          points: [
            '朴素写法对 K/V 做 repeat_interleave(g, dim=1)，瞬间把 GQA 省下的显存与带宽原路吐回去。',
            '零拷贝写法：将 Q view 为 [B, n_kv, g, T_q, d]，K/V unsqueeze(2) 为 [B, n_kv, 1, T_k, d]。',
            '这样底层 matmul 自动广播，既省显存又让同组 g 个 Q 头在片上复用同一份 KV 提升算术强度。'
          ]
        },
        {
          title: '面试延展：TP 切分大于 KV 头数怎么处理？',
          kicker: 'SLIDE 03 · TP > N_KV',
          visualType: 'flow-mini',
          headline: '如 8B/70B 仅 8 个 KV 头，跑 TP=16 时须跨卡复制 KV',
          metric: 'TP ≤ n_kv 最优',
          points: [
            '当 TP = 8、n_kv = 8 时，每张卡刚好切到 1 个 KV 头与 8 个 Q 头，零冗余通信。',
            '若强行扩到 TP = 16，单 KV 头不可再切，相邻两卡必须各自保存一份相同 KV 副本。',
            '这也是主流 70B 模型几乎统一把 n_kv 设成 8（精准匹配单机 8 卡 NVLink）的深层原因。'
          ]
        }
      ],
      body: 'GQA 是 Llama 3、Qwen2.5/3、Gemma 等几乎全部主流开源底座的标配，也是手撕命中率前三的题目。写对基础逻辑只要 20 行，但真正区分「刷题模板」和「写过生产推理代码」的就是两处：一是矩形因果掩码的 `T_k - T_q` 偏移，二是用 `reshape + broadcast` 避免把 KV 拷贝 g 倍。',
      tags: ['GQA', 'KVCache', '手撕算子', '推理优化'],
      likes: 342,
      saves: 309,
      comments: [
        { id: 'c-arena04-1', author: '温叙', tier: 'PRO', text: '把 Q view 成 [B, n_kv, g, T_q, d] 零拷贝这个写法太优雅了，面试官看到直接点头。', time: '2天前' }
      ],
      linkedRoute: { type: 'operator', id: 'gqa-kv-cache', label: '动手手撕 · GQA 增量 KV 缓存' }
    },

    /* ========== 4. vram (显存避坑 · 4) ========== */
    {
      id: 'post-vram-01',
      category: 'vram',
      categoryLabel: '显存避坑',
      title: '70B 模型 45 路并发半夜 OOM 复盘：132 GiB 权重撞上 320 KiB/tok',
      author: { name: '方知', role: 'AI Infra 负责人', tier: 'LIFETIME', initial: '方' },
      createdAt: '2026-12-13 08:25',
      aspectRatio: '3/4',
      coverTheme: 'crimson',
      coverArchetype: 'metric-duel',
      compareRows: [
        { label: '70B 权重', before: '130 GiB', after: '65.2 GiB', delta: '-50%' },
        { label: '32K 单路 KV', before: '10.0 GiB', after: '5.0 GiB', delta: '-50%' },
        { label: '32K 并发上限', before: '2 路', after: '16 路', delta: '8.0×' }
      ],
      keyPoints: [
        'BF16 权重按 1.86 GiB/B 快速估算',
        '切 W8A8 FP8 + FP8 KV 释放 8× 并发',
        '盯紧 num_preemptions 非零抢占告警'
      ],
      coverKicker: 'VRAM POSTMORTEM · 70B OOM',
      coverHeadline: '70B 线上半夜 OOM\n3 分钟算清显存账',
      coverMetric: '3 路即爆 → 24 路稳扛',
      coverSub: '2×H100 BF16 仅余 20 GiB KV 池 · 切 FP8 释放 8× 并发',
      coverVisual: 'metric-poster',
      slides: [
        {
          title: '事故现场：2×80GB H100 开 32K 窗口，刚上 3 路就狂报抢占',
          kicker: 'SLIDE 01 · INCIDENT TELEMETRY',
          visualType: 'compare-bars',
          headline: 'BF16 权重吞掉 82% 显存，KV 池只剩 20 GiB',
          metric: '131.5 + 20 GiB',
          points: [
            'Llama-3.3-70B BF16 权重占 70×10⁹×2 / 2³⁰ ≈ 130.4 GiB，叠加 CUDA 上下文与激活后双卡仅余 ~20 GiB。',
            '单 token KV（80L, 8 KV 头, d=128, BF16）= 320 KiB；单路 32K 序列恰占 10.0 GiB！',
            '因此 2 路 32K 就把 KV 池打穿，第 3 路一进来就触发 vLLM 重算抢占（Preemption）和延迟雪崩。'
          ]
        },
        {
          title: '止血改造：Hopper 原生 W8A8 FP8 权重 + FP8 KV Cache',
          kicker: 'SLIDE 02 · FP8 RESCUE',
          visualType: 'formula-card',
          headline: '权重腰斩腾出 65 GiB，单路 KV 再腰斩至 5 GiB',
          metric: '2 路 → 16+ 路并发',
          formula: '可用 KV 池 ~82 GiB ÷ 5 GiB/路(32K FP8) ≈ 16 路满窗并发',
          points: [
            '切换 W8A8 FP8 权重后，权重降为 ~65.2 GiB，KV 池暴增 4 倍到 ~82 GiB。',
            '同步开启 FP8 KV Cache，单路 32K 占用由 10.0 GiB 降为 5.0 GiB，并发上限直接扩大 8 倍。',
            '额外红利：H100 原生 FP8 Tensor Core 算力翻倍，Prefill 速度同步提升。'
          ]
        },
        {
          title: '上线防线：三项必须写入告警的显存指标',
          kicker: 'SLIDE 03 · PRODUCTION ALERTS',
          visualType: 'checklist',
          headline: '别等 OOM 才看监控，盯着这三条先导曲线',
          metric: 'KV 水位 < 85%',
          points: [
            'gpu_cache_usage_perc 持续超过 85% 即触发限流或弹性扩容，禁止硬顶 99%。',
            'num_preemptions_total 只要开始非零攀升，说明 KV 池已被长尾序列挤穿，立刻告警。',
            '上线前先在三七弦「显存与带宽实验室」按目标并发与上下文核验一遍显存红线。'
          ]
        }
      ],
      body: '太多团队部署 70B 模型时只算「权重能不能装进两张 80G 卡」，忘了给长上下文 KV Cache 留足预算。70B BF16 塞进双卡 H100 看起来还剩 20 多 GiB，结果 32K 上下文每路吃 10 GiB，上线来 3 个长文档请求当场打穿。\n\n记住这套 30 秒口算：BF16 权重按 `1.86 GiB/B` 估，FP8 按 `0.93 GiB/B` 估；KV 池除以单路满窗体积才是你的真实并发天花板。',
      tags: ['OOM复盘', '70B部署', 'FP8', '显存避坑'],
      likes: 718,
      saves: 664,
      comments: [
        { id: 'c-vram01-1', author: '高远', tier: 'FREE', text: 'num_preemptions_total 告警太实用了，上周我们延迟抖动半天才发现是静默重算。', time: '5小时前' }
      ],
      linkedRoute: { type: 'lab', id: 'vram', label: '打开实验室 · 显存与带宽实时算账' }
    },
    {
      id: 'post-vram-02',
      category: 'vram',
      categoryLabel: '显存避坑',
      title: 'Prefill vs Decode 的 Roofline 拐点：为什么 H100 单并发算力只用 1%？',
      author: { name: '方知', role: 'AI Infra 负责人', tier: 'LIFETIME', initial: '方' },
      createdAt: '2026-12-11 16:45',
      aspectRatio: '1/1',
      coverTheme: 'obsidian',
      coverArchetype: 'obsidian-silk',
      keyPoints: [
        'Batch=1 算术强度仅 ~1 撞死带宽墙',
        '拐点左扩 Batch 吞吐涨 40× 不增延迟',
        '高峰 Batch=64 开投机解码反减速 22%'
      ],
      coverKicker: 'VRAM & ROOFLINE · H100',
      coverHeadline: 'H100 Roofline 拐点\n295 FLOPs/B 的秘密',
      coverMetric: 'Batch=1 算术强度 ~1',
      coverSub: '带宽受限区 vs 算力受限区 · 投机解码何时反减速',
      coverVisual: 'compare-bars',
      slides: [
        {
          title: '一张尺子量遍所有推理卡：算术强度拐点 AI*',
          kicker: 'SLIDE 01 · RIDGE POINT',
          visualType: 'formula-card',
          headline: 'H100 FP16 峰值 989 TFLOPS ÷ 3.35 TB/s ≈ 295',
          metric: 'AI* ≈ 295 FLOPs/B',
          formula: 'AI* = Peak_FLOPs / BW_HBM  ;  BF16 矩阵乘单步 AI ≈ Batch',
          points: [
            'FP16/BF16 下，每读入 2 字节权重做 1 次乘加（2 FLOPs），Batch=1 时算术强度仅有 1 FLOP/B！',
            '距离 H100 拐点 295 差了近 300 倍，GPU 99% 时间都在等显存搬运权重（Memory-Bound）。',
            'Prefill 一次并行算几千个 token，等效 Batch 轻松越过 295，瞬间进入算力受限区（Compute-Bound）。'
          ]
        },
        {
          title: '为什么低并发加 Batch 几乎不增加单步延迟？',
          kicker: 'SLIDE 02 · FREE BATCHING ZONE',
          visualType: 'compare-bars',
          headline: '权重只读一次，多个请求分摊同一趟 HBM 搬运',
          metric: 'Batch 1 → 64 吞吐 ×40',
          points: [
            '在撞到 Roofline 拐点与 KV 带宽瓶颈前，Batch 从 1 扩到 32 几乎不推高 TPOT，总吞吐近似线性暴涨。',
            '但 MoE 模型有个隐藏坑：Batch 变大后每步激活专家的并集膨胀，实际搬运权重同步上升。',
            '当总 KV 字节数超过激活权重时，即使 Batch 很小，瓶颈也会从读权重转移到读 KV。'
          ]
        },
        {
          title: '反直觉坑：为什么高峰期 Batch=64 开投机解码反而变慢 22%？',
          kicker: 'SLIDE 03 · SPECDEC INVERSION',
          visualType: 'checklist',
          headline: '算力受限区里“多猜多验”不再免费',
          metric: '低并发提速 · 高并发倒挂',
          points: [
            '低并发时 GPU 算力大量闲置，一次并行验证 K+1 个草稿 token 几乎不花额外墙钟时间。',
            '高峰并发接近算力区后，验证 K+1 步的额外 FLOPs 与草稿模型串行耗时直接挤占有效吞吐。',
            '工程标配：按当前批大小动态开关投机解码，低负载开启压延迟，高负载关闭保吞吐。'
          ]
        }
      ],
      body: '搞推理优化最怕脱离 Roofline 模型拍脑袋调参。比如盲目在 Batch=1 下换更快的 GEMM 算子（其实卡在 HBM 带宽），或者在 Batch=64 高峰期硬开 7B 草稿投机解码导致吞吐倒挂。\n\n记住 H100 的两个拐点：FP16 约 `295 FLOPs/B`，原生 FP8 约 `591 FLOPs/B`。任何优化动手前先看你落在拐点左边还是右边。',
      tags: ['Roofline', 'H100', '投机解码', '推理性能'],
      likes: 544,
      saves: 492,
      comments: [
        { id: 'c-vram02-1', author: '谢舟', tier: 'PRO', text: 'MoE 高并发下激活专家并集膨胀那条太容易忽略了，三七弦显存实验室里刚好建模了这个效应！', time: '1天前' }
      ],
      linkedRoute: { type: 'lab', id: 'vram', label: '查看 Roofline 图 · 显存与带宽实验室' }
    },
    {
      id: 'post-vram-03',
      category: 'vram',
      categoryLabel: '显存避坑',
      title: 'FP8 细粒度量化避坑：1×128 分块缩放与绝不能量化的敏感层',
      author: { name: '程砚书', role: '分布式训练架构师', tier: 'PRO', initial: '程' },
      createdAt: '2026-12-10 13:15',
      aspectRatio: '4/5',
      coverTheme: 'amber',
      coverArchetype: 'editorial-ivory',
      keyPoints: [
        '1×128 / 128×128 分块锁死离群值半径',
        'Embedding / Norm / Router 严守高精度',
        'H100 高并发原生 FP8 反超 W4A16'
      ],
      coverKicker: 'VRAM & QUANT · FP8 RECIPE',
      coverHeadline: 'FP8 细粒度量化\n离群值与敏感层清单',
      coverMetric: '1×128 / 128×128',
      coverSub: 'E4M3 3位尾数限制 · 高精度主权重 · H100 无原生 INT4',
      coverVisual: 'checklist',
      slides: [
        {
          title: '为什么整张矩阵共用一个缩放因子（Per-Tensor）会炸？',
          kicker: 'SLIDE 01 · OUTLIER CRUSH',
          visualType: 'compare-bars',
          headline: '1 个离群激活值就能把 99% 正常数值压到下溢归零',
          metric: 'E4M3 仅 3 位尾数',
          points: [
            'FP8 E4M3 仅有 3 位尾数和 4 位指数，动态范围远窄于 BF16。',
            '大模型隐藏态普遍存在少数幅度超百倍的离群通道（Outlier Channels）。',
            '按 1×128（激活分片）与 128×128（权重分块）独立缩放，把离群值爆炸半径锁死在单块内。'
          ]
        },
        {
          title: '哪些层绝不能粗暴压成 FP8？',
          kicker: 'SLIDE 02 · SENSITIVE LAYERS',
          visualType: 'checklist',
          headline: '省不到 2% 算力却最容易把困惑度打崩的敏感模块',
          metric: '5 类保精度模块',
          points: [
            '词表 Embedding 与终层 LM Head：数值动态范围大且直接决定输出 logits 排序。',
            'RMSNorm / LayerNorm 与 Softmax 归约：必须留在 FP32/BF16，防方差开方失真。',
            'MoE 路由器门控与 Attention 内部累加器、以及训练期优化器主权重（Master Weights）。'
          ]
        },
        {
          title: '推理选型坑：为什么 H100 高并发下 W4A16 反而慢于 W8A8 FP8？',
          kicker: 'SLIDE 03 · W4A16 VS FP8',
          visualType: 'metric-poster',
          headline: 'Hopper 没有原生 INT4 Tensor Core，反量化回 FP16 减半算力',
          metric: '1979 vs 989 TFLOPS',
          points: [
            'W4A16（AWQ/GPTQ）在低并发带宽受限区极快，且能把大模型塞进更少显卡。',
            '但在 H100 Batch=64 进入算力区后，W4A16 需反量化回 FP16 走 989 TFLOPS，反输给 1,979 TFLOPS 的原生 FP8。',
            '且复杂数学与长链代码对 INT4 权重失真更敏感，高敏推理路径首选原生 FP8（Blackwell 可升 NVFP4）。'
          ]
        }
      ],
      body: '压显存不能盲目「全网一把梭降比特」。从 DeepSeek-V3 的 FP8 混合精度训练配方到线上 H100 推理压测，核心规律非常一致：计算主力 GEMM 走细粒度分块 FP8，敏感头尾与累加器死守高精度，再按并发区选 W4A16 还是 W8A8 FP8。',
      tags: ['FP8', '量化', 'DeepSeek-V3', '显存避坑'],
      likes: 391,
      saves: 358,
      comments: [
        { id: 'c-vram03-1', author: '宋致远', tier: 'PRO', text: '把 H100 上 W4A16 高并发算力倒挂讲得很透，好多面试题（如 sc-s6）就考这个。', time: '2天前' }
      ],
      linkedRoute: { type: 'operator', id: 'group-quant-dequant', label: '动手手撕 · 分组对称量化与反量化' }
    },
    {
      id: 'post-vram-04',
      category: 'vram',
      categoryLabel: '显存避坑',
      title: 'PagedAttention 显存碎片治理：如何把 60% 浪费率压到 4% 以下？',
      author: { name: '温叙', role: 'Serving 引擎开发', tier: 'PRO', initial: '温' },
      createdAt: '2026-12-08 21:00',
      aspectRatio: '5/6',
      coverTheme: 'emerald',
      coverArchetype: 'arch-blueprint',
      archNodes: [
        { name: '逻辑序列块', sub: '每块固定 B=16 tok' },
        { name: 'Block Table', sub: '轻量虚实页映射', active: true },
        { name: '离散物理页', sub: '外部碎片彻底清零' },
        { name: 'CoW 写时复制', sub: 'ref_cnt 共享前缀' }
      ],
      keyPoints: [
        '按需申请物理块压降浪费率至 <4%',
        '内部碎片严控在末块均值 7.5 tok',
        'CoW 引用计数零拷贝共享多路前缀'
      ],
      coverKicker: 'VRAM & SERVING · VLLM',
      coverHeadline: 'PagedAttention 页表\n终结 60% 显存浪费',
      coverMetric: '浪费率 60% → <4%',
      coverSub: '逻辑连续 / 物理离散 · Copy-on-Write 前缀共享',
      coverVisual: 'flow-mini',
      slides: [
        {
          title: '前 vLLM 时代的三大显存黑洞',
          kicker: 'SLIDE 01 · THREE FRAGMENTATIONS',
          visualType: 'compare-bars',
          headline: '静态按 max_seq_len 预留让显卡一半显存白白空着',
          metric: '预留+内部+外部碎片',
          points: [
            '预留碎片（Reserved）：为未来可能生成的长度提前锁死整块连续显存，实际多半只用到 20%。',
            '内部碎片（Internal）：按最大长度 32K 分配，短回复 200 token 浪费剩余 99% 槽位。',
            '外部碎片（External）：不同长度请求释放后留下零碎空洞，无法拼给新长请求。'
          ]
        },
        {
          title: '操作系统启示：虚拟内存分页映射非连续物理块',
          kicker: 'SLIDE 02 · BLOCK TABLE',
          visualType: 'flow-mini',
          headline: '固定块长 B=16 tokens，按需申请物理块零外部碎片',
          metric: '平均浪费 7.5 tok/路',
          points: [
            '每个请求维护一张极轻量的 Block Table，将逻辑连续的序列块映射到任意空闲物理块。',
            '只有当前最后一块写满 16 个 token 时，调度器才分配下一块物理显存。',
            '外部碎片直接清零，内部碎片被严格限制在每条序列最后半块（平均 7.5 tokens，占总显存 <4%）。'
          ]
        },
        {
          title: '附赠超能力：Copy-on-Write 零拷贝共享前缀与多路采样',
          kicker: 'SLIDE 03 · COW SHARING',
          visualType: 'checklist',
          headline: 'Beam Search / Cons@N 与系统提示词秒级复用物理块',
          metric: '引用计数 ref_cnt',
          points: [
            '多个请求共享相同系统提示词或并行采样分支时，直接将各自页表指向同一物理块并递增 ref_cnt。',
            '只有当某分支在共享块内写入不同新 token 且 ref_cnt > 1 时，才触发写时复制（Copy-on-Write）。',
            '配合 RadixAttention 前缀树淘汰策略，多轮 Agent 系统显存与首字延迟双双腰斩。'
          ]
        }
      ],
      body: 'PagedAttention 在工业界普及的关键，在于把操作系统成熟的虚拟内存分页与写时复制引入了 GPU KV Cache 管理。\n\n想摸清它的工程边界，建议亲手写一遍页表映射、引用计数与 CoW 分叉逻辑。',
      tags: ['PagedAttention', 'vLLM', 'KVCache', '显存避坑'],
      likes: 423,
      saves: 381,
      comments: [
        { id: 'c-vram04-1', author: '沈澈', tier: 'LIFETIME', text: '内部碎片严格不超过最后一块（平均 B/2），这一句面试画页表图时必说。', time: '3天前' }
      ],
      linkedRoute: { type: 'operator', id: 'paged-attention', label: '动手手撕 · PagedAttention 与 CoW' }
    },

    /* ========== 5. paper (论文精读 · 3) ========== */
    {
      id: 'post-paper-01',
      category: 'paper',
      categoryLabel: '论文精读',
      title: '重读 Chinchilla：20 tok/param 是训练算力最优，却不是推理总成本最优',
      author: { name: '江砚', role: '架构研究员', tier: 'LIFETIME', initial: '江' },
      createdAt: '2026-12-12 17:30',
      aspectRatio: '3/4',
      coverTheme: 'porcelain',
      coverArchetype: 'editorial-ivory',
      keyPoints: [
        '20 tok/param 仅优单次训练算力',
        'Llama 3 8B 过训 93× 换亿级推理省钱',
        '按全生命周期 TCO 反推最优尺寸'
      ],
      coverKicker: 'PAPER DEEP READ · DEEPMIND 2022',
      coverHeadline: '重读 Chinchilla\n从训练最优到推理过训练',
      coverMetric: '20 → 1,875 tok/param',
      coverSub: 'C ≈ 6ND 等比例法则 · Llama 3 8B 15T 过训练经济学',
      coverVisual: 'formula-card',
      slides: [
        {
          title: '历史纠偏：Gopher 280B 输给 Chinchilla 70B 的震撼',
          kicker: 'SLIDE 01 · COMPUTE-OPTIMAL LAW',
          visualType: 'formula-card',
          headline: '同等算力下，参数量与训练词元应 1:1 等比例扩展',
          metric: 'D_opt ≈ 20 · N',
          formula: 'L(N, D) = E + A / N^α + B / D^β   (α ≈ 0.34, β ≈ 0.28)',
          points: [
            '早期 Kaplan 曲线低估了数据扩展斜率，导致 GPT-3 (175B/300B tok) 与 Gopher (280B) 严重欠训练。',
            'DeepMind 拟合出 Chinchilla 比例：约每 1B 参数配 20B 词元，70B 模型训 1.4T 词元反超 4 倍大的 Gopher。',
            '从此预训练界从“盲目堆参数”全面转向“高质量万亿语料清洗与合成”。'
          ]
        },
        {
          title: '2024–2026 反转：为什么 Llama 3 8B 训了 15T（超标 93 倍）？',
          kicker: 'SLIDE 02 · INFERENCE-OPTIMAL OVER-TRAINING',
          visualType: 'compare-bars',
          headline: 'Chinchilla 没把上线后数十亿次推理账单算进去',
          metric: '160B → 15T tokens',
          points: [
            '一次性预训练多花几百万美元过训练，却能把模型尺寸压在 8B 塞进单卡甚至端侧长期服役。',
            '只要语料多样性足够（而非把同一份小语料重复刷 50 轮），小模型远在 20 tok/param 之后仍持续降损。',
            '但过训练存在收益递减：当调用量较小时，用超大稀疏 MoE 往往比硬训小稠密更划算。'
          ]
        },
        {
          title: '工程决策框架：什么时候守 Chinchilla，什么时候过训练？',
          kicker: 'SLIDE 03 · TCO DECISION',
          visualType: 'checklist',
          headline: '按“全生命周期推理总 token 量”反推最优参数尺寸',
          metric: 'TCO = Train + Serve',
          points: [
            '旗舰探索/低频高价值任务：贴近算力最优或采用高总参低激活 MoE，冲击能力上限。',
            '高频端侧/开源主力小模型（3B–32B）：大幅过训练至 300–2000 tok/param，极致压低单次推理成本。',
            '辅助手段：叠加 On-Policy 知识蒸馏，让过训练小模型吸收大教师的暗知识（Logits 分布）。'
          ]
        }
      ],
      body: '很多人对 Chinchilla 论文的误解在于把「20 token/参数」当成了模型容量饱和上限，甚至以为超过这个比例就会过拟合。实际上 Chinchilla 优化的只是单次预训练 FLOPs 最小值——而真实商业世界优化的是「训练成本 + 上线后亿级调用推理成本」的总账。\n\n把这层逻辑讲透，无论是算法面还是技术选型评审都会立刻显得有全局视野。',
      tags: ['Chinchilla', 'ScalingLaws', '过训练', '论文精读'],
      likes: 405,
      saves: 376,
      comments: [
        { id: 'c-paper01-1', author: '许清禾', tier: 'PRO', text: '把“算力最优 ≠ 容量饱和 ≠ 推理最优”三件事分清，直接解决了一大堆面试坑。', time: '1天前' }
      ],
      linkedRoute: { type: 'story', id: '4-03', label: '研发故事 · 开放模型如何跨过可用性门槛' }
    },
    {
      id: 'post-paper-02',
      category: 'paper',
      categoryLabel: '论文精读',
      title: 'DeepSeek-R1 精读：无 Critic 的 GRPO 如何催生“自我验证顿悟”？',
      author: { name: '林栖', role: '后训练算法工程师', tier: 'PRO', initial: '林' },
      createdAt: '2026-12-10 21:00',
      aspectRatio: '4/5',
      coverTheme: 'violet',
      coverArchetype: 'interview-dossier',
      dossierStamp: '论文精读',
      difficulty: 4,
      keyPoints: [
        '纯规则奖励涌现自我回溯验证顿悟',
        '冷启动 SFT → RL → 拒绝采样四阶段',
        '32B 小模型蒸馏完胜从零纯 RL'
      ],
      coverKicker: 'PAPER DEEP READ · DEEPSEEK-R1',
      coverHeadline: 'DeepSeek-R1 精读\n从 R1-Zero 到四阶段配方',
      coverMetric: '纯 RLVR 涌现反思',
      coverSub: '砍掉价值网络省显存 · 冷启动 SFT 治可读性 · 蒸馏反超纯 RL',
      coverVisual: 'flow-mini',
      slides: [
        {
          title: 'R1-Zero 的里程碑意义：不教思维链也能学会回头验算',
          kicker: 'SLIDE 01 · AHA MOMENT',
          visualType: 'flow-mini',
          headline: '只给“格式对不对 + 答案对不对”两个程序化规则奖励',
          metric: '0 条人工 CoT',
          points: [
            '直接从基座 DeepSeek-V3-Base 跑纯 RLVR（GRPO），拒绝使用易被钻空子的神经网络奖励模型。',
            '随着训练步数推进，模型自发拉长思考长度，并涌现出“Wait, let me recheck”的回溯验证行为。',
            '缺陷也同样真实：R1-Zero 出现中英文混杂与排版晦涩，需要冷启动数据修正可读性。'
          ]
        },
        {
          title: '正式版 R1 的四阶段流水线',
          kicker: 'SLIDE 02 · FOUR-STAGE PIPELINE',
          visualType: 'checklist',
          headline: '冷启动 SFT → 推理 RL → 拒绝采样混合 SFT → 全场景对齐 RL',
          metric: '4 阶段演进',
          points: [
            '阶段 1：数千条高质量可读长思维链做冷启动 SFT，锚定输出格式与语言一致性。',
            '阶段 2：面向数学/代码/逻辑跑大规模推理 RL，并增加语言一致性奖励。',
            '阶段 3–4：用拒绝采样收集 80 万推理+通用样本微调，再过一轮兼顾有用性与安全性的全场景 RL。'
          ]
        },
        {
          title: '最容易被忽视的重磅结论：对小模型，蒸馏远胜纯 RL',
          kicker: 'SLIDE 03 · DISTILLATION VS PURE RL',
          visualType: 'compare-bars',
          headline: '直接把 671B R1 轨迹蒸馏给 32B，完胜 32B 自己跑纯 RL',
          metric: '蒸馏 > 小模型纯 RL',
          points: [
            '论文对照实验证实：32B 底座直接学 R1 生成的高质量推理轨迹，分数大幅高于 32B 从零做 RL。',
            '原因在于超大基座通过 RL 探索出的高层搜索策略，很难靠小模型自己盲目试错撞出来。',
            '对中小团队启示：想低成本造强推理小模型，先做高质量强模型蒸馏，再叠加轻量 RLVR 精修。'
          ]
        }
      ],
      body: 'DeepSeek-R1 论文的价值不仅在于公开可复现的 GRPO 配方，也在于如实披露了失败尝试（如 PRM 过程奖励模型与 MCTS 在超大规模下的瓶颈）以及「蒸馏 vs 纯 RL」的对照结论。\n\n精读论文时可把四阶段流水线与冷启动权衡画成流程图，更容易看清后训练各环节的衔接。',
      tags: ['DeepSeek-R1', 'GRPO', 'RLVR', '论文精读'],
      likes: 584,
      saves: 521,
      comments: [
        { id: 'c-paper02-1', author: '季同', tier: 'FREE', text: '蒸馏完胜小模型从零纯 RL 这条直接帮我们团队省了一个月无意义的 7B 纯 RL 算力。', time: '2天前' }
      ],
      linkedRoute: { type: 'story', id: '5-06', label: '研发故事 · 把思考写成可见的过程' }
    },
    {
      id: 'post-paper-03',
      category: 'paper',
      categoryLabel: '论文精读',
      title: 'Attention Sink 与 Lost in the Middle：长上下文召回 U 形塌陷全解析',
      author: { name: '陆明远', role: '长上下文研究员', tier: 'PRO', initial: '陆' },
      createdAt: '2026-12-08 15:40',
      aspectRatio: '1/1',
      coverTheme: 'obsidian',
      coverArchetype: 'interview-dossier',
      dossierStamp: '高频考点',
      difficulty: 4,
      keyPoints: [
        'Softmax 和为 1 催生 BOS 注意力汇点',
        '长文中段证据召回 U 形跌落 15–25%',
        'RAG 重排 Top-1 置顶 Top-2 置底'
      ],
      coverKicker: 'PAPER DEEP READ · LONG CONTEXT',
      coverHeadline: 'Attention Sink &\n长文中段 U 形塌陷',
      coverMetric: '首尾高 · 中段跌 20%+',
      coverSub: 'Softmax 和为 1 约束 · 初始汇点词元 · RAG 排位重塑',
      coverVisual: 'compare-bars',
      slides: [
        {
          title: 'Attention Sink 根因：Softmax 强制权重之和必须等于 1',
          kicker: 'SLIDE 01 · ATTENTION SINK',
          visualType: 'formula-card',
          headline: '当一个头无处可看时，只好把多余权重全倒给第 0 个词元',
          metric: 'Σ αᵢ = 1 硬约束',
          formula: 'Σⱼ≤ᵢ softmax(sᵢ,ⱼ) = 1  ⇒  多余注意力倾倒至位置 0 (BOS)',
          points: [
            '即使当前词元不需要参考任何历史信息，Softmax 也不允许把所有注意力权重同时置 0。',
            '因为第 0 个词元（BOS）对后面所有位置始终可见，模型自然学会把它当成“注意力垃圾桶”。',
            '滑窗推理若直接丢弃最初 4 个 token 的 KV，困惑度瞬间爆炸；StreamingLLM 保留这 4 个 Sink 即可稳住无限流。'
          ]
        },
        {
          title: 'Lost in the Middle：把答案放上下文中间为何召回骤降？',
          kicker: 'SLIDE 02 · U-SHAPED RECALL',
          visualType: 'compare-bars',
          headline: '首因效应 + 近因效应夹击，中段证据最易被稀释',
          metric: '中段掉点 15–25%',
          points: [
            'Stanford / Berkeley 实证表明，把关键文档放进 20 篇检索结果的第 1 位或最后 1 位准确率最高，放中间骤降。',
            'RoPE 远距衰减与海量无关片段拉高 Softmax 分母噪声，共同加剧了中段信号淹没。',
            '即便标称 1M 窗口的模型，在海量低信噪比日志堆叠下仍会出现明显“上下文腐烂”。'
          ]
        },
        {
          title: '立即可用的工程治法：RAG 重排与编码 Agent 上下文治理',
          kicker: 'SLIDE 03 · CONTEXT ENGINEERING',
          visualType: 'checklist',
          headline: '把最相关证据放首尾，用精排控噪音而非无脑塞 Top-50',
          metric: 'BM25 + Dense + Rerank',
          points: [
            'RAG 拼装提示词时，可将 Rerank Top-1 置顶、Top-2 置底，把次要背景压在中段。',
            '长程 Agent 及时折叠陈旧终端报错日志，把不可变任务契约固化在开头防止遗忘。',
            '架构层面，近年也有用带偏置零门控（Softmax+1 / Gated Attention）直接从根上消解 Attention Sink。'
          ]
        }
      ],
      body: '「Attention Sink」和「Lost in the Middle」是两篇彼此呼应、直接指导日常提示词与推理系统设计的经典论文。前者解释了为什么滑窗推理不能丢掉开头 4 个 token，后者解释了为什么把 50 篇未精排的 RAG 切片一股脑塞进上下文反而效果更差。\n\n做上下文工程之前，先摸清 Softmax 概率 simplex 的脾气。',
      tags: ['AttentionSink', '长上下文', 'RAG', '论文精读'],
      likes: 367,
      saves: 342,
      comments: [
        { id: 'c-paper03-1', author: '顾北', tier: 'PRO', text: '把 Top-1 放开头、Top-2 放结尾这个 RAG 重排小技巧实测真能提 3–4 个点！', time: '3天前' }
      ],
      linkedRoute: { type: 'interview', id: 'iv-06', label: '精读面经 · 长上下文退化根因与治法' }
    },

    /* ========== 6. frontier (前沿动态 · 3) ========== */
    {
      id: 'post-front-01',
      category: 'frontier',
      categoryLabel: '前沿动态',
      title: '2026 ECI 榜首格局深度解读：闭源 171+ 梯队与开源 MoE 160 追平线',
      author: { name: '三七弦观测站', role: '基准与评测组', tier: 'OFFICIAL', initial: '弦' },
      createdAt: '2026-12-13 12:00',
      aspectRatio: '3/4',
      coverTheme: 'obsidian',
      coverArchetype: 'metric-duel',
      compareRows: [
        { label: 'Claude Fable', before: '1M 窗', after: 'ECI 172.9', delta: '闭源 #1' },
        { label: 'Gemini 4 Neon', before: '$6/1M', after: 'ECI 171.6', delta: '闭源 #2' },
        { label: 'Kimi K3.1 Pro', before: '2.8T 开源', after: 'ECI 160.9', delta: '开源 #1' }
      ],
      keyPoints: [
        '闭源三强 ECI 差距收窄至 1.5 分内',
        '开源 MoE 站上 161 性价比压倒优势',
        '读榜先剥离 Cons@64 与工具脚手架'
      ],
      coverKicker: 'FRONTIER · 2026 BENCHMARKS',
      coverHeadline: '2026 ECI 榜首格局\n闭源 172 vs 开源 161',
      coverMetric: '172.9 / 160.9 ECI',
      coverSub: '三强 1M 窗口胶着 · 开源超大规模 MoE 缩小代差至 4–6 个月',
      coverVisual: 'compare-bars',
      slides: [
        {
          title: '闭源第一梯队：三强紧咬在 171–173 区间',
          kicker: 'SLIDE 01 · PROPRIETARY LEADERS',
          visualType: 'compare-bars',
          headline: 'Claude / Gemini / GPT 全面迈入 1M 窗口与 95%+ GPQA',
          metric: '172.9 · 171.6 · 171.4',
          points: [
            '三七弦 312 模型实测榜单显示：Claude Fable 5.2 (ECI 172.9)、Gemini 4 Neon (171.6)、GPT-6.2 Astra (171.4) 差距不足 1.5 分。',
            '三者均已标配 ~1M 级原生上下文与可调推理思考档位，单题 FrontierMath 普遍突破 91%–95%。',
            '差异化主战场已从静态答题转向编码智能体端到端稳定性、延迟与单百万词元成本。'
          ]
        },
        {
          title: '开源权重追赶线：Kimi 与 DeepSeek 双双站上 159–161',
          kicker: 'SLIDE 02 · OPEN-WEIGHT FRONTIER',
          visualType: 'metric-poster',
          headline: '高稀疏 MoE + MLA/混合线性压低自部署成本',
          metric: 'Kimi 160.9 · DS 159.2',
          points: [
            'Kimi K3.1 Pro (2.8T MoE, ECI 160.93) 与 DeepSeek V4.1-Flash (552B, ECI 159.23) 领跑开放权重梯队。',
            '开放权重相较闭源榜首的 ECI 绝对差距收窄至 ~12 分，在私有化合规与批处理单价上形成压倒优势。',
            '同等算力预算下，开源中大尺寸（80B–552B 稀疏激活）已覆盖 90% 企业级生产任务。'
          ]
        },
        {
          title: '读榜防忽悠铁律：永远先看口径脚注与私有黄金集',
          kicker: 'SLIDE 03 · EVAL HYGIENE',
          visualType: 'checklist',
          headline: '剥离 Cons@64 与工具脚手架，同预算下复测真实业务',
          metric: 'Pass@1 vs Cons@64',
          points: [
            '任何只报高思考 + 代码沙盒 + 多路投票却和对手裸跑 Pass@1 对比的榜单图直接判无效。',
            '优先关注防污染动态基准与真实执行类测试（如代码单测、SQL 实跑），警惕裁判冗长偏置。',
            '建议在三七弦「312 榜单」按开源/闭源与性价比双轴筛选后再做小流量灰度。'
          ]
        }
      ],
      body: '基于三七弦实时收录的 312 台模型第三方核验榜单，2026 年底的大模型格局呈现出两条非常清晰的趋势线：闭源三强在 ECI 171–173 区间胶着缠斗，开放权重阵营则凭借超稀疏 MoE 与 MLA/混合线性架构站稳 159–161 高地。\n\n对工程团队而言，选型早已不是“谁榜首就全切谁”，而是按任务难度分层路由：高难推理走旗舰 API，高频结构化与私有化数据走开放权重集群。',
      tags: ['2026榜单', 'ECI', '模型选型', '前沿动态'],
      likes: 625,
      saves: 548,
      comments: [
        { id: 'c-front01-1', author: '方知', tier: 'LIFETIME', text: '分层路由确实是最优解，我们 80% 常规流量切到开源 MoE 后月账单直接砍了三分之二。', time: '6小时前' }
      ],
      linkedRoute: { type: 'model', id: 'deepseek-v4-1-flash', label: '查看档案 · DeepSeek V4.1-Flash' }
    },
    {
      id: 'post-front-02',
      category: 'frontier',
      categoryLabel: '前沿动态',
      title: '2024–2026 开源 MoE 激活比演进：从 28% 到 3.7% 的推理经济学跃迁',
      author: { name: '三七弦观测站', role: '架构演进组', tier: 'OFFICIAL', initial: '弦' },
      createdAt: '2026-12-11 14:00',
      aspectRatio: '4/5',
      coverTheme: 'indigo',
      coverArchetype: 'obsidian-silk',
      keyPoints: [
        'Mixtral 28% → V3 5.5% → Next 3.75%',
        '细粒度专家 C(256,8) 组合空间暴涨',
        '容量看总参、速度看激活与批并集'
      ],
      coverKicker: 'FRONTIER · SPARSE MOE TREND',
      coverHeadline: '开源 MoE 激活比演进\n28% → 5.5% → 3.75%',
      coverMetric: '细粒度专家 × 7.5×',
      coverSub: 'Mixtral 8×7B · DeepSeek-V3 37/671B · Qwen3-Next 3/80B',
      coverVisual: 'compare-bars',
      slides: [
        {
          title: '三年四代里程碑：越来越细的专家，越来越低的激活比',
          kicker: 'SLIDE 01 · ACTIVATION RATIO TIMELINE',
          visualType: 'compare-bars',
          headline: '同样的知识容量，单 token 计算量连续压缩一个数量级',
          metric: '28% → 3.75%',
          points: [
            '2023 末 Mixtral 8×7B：47B 总 / 13B 激活（激活比 ~27.7%，8 个粗粒度专家选 2）。',
            '2024 末 DeepSeek-V3：671B 总 / 37B 激活（激活比 ~5.5%，256 路由专家选 8 + 1 共享）。',
            '2025 末 Qwen3-Next：80B 总 / 3B 激活（激活比 ~3.75%），把细粒度高稀疏推至消费/轻量级部署。'
          ]
        },
        {
          title: '细粒度专家（Fine-Grained Experts）为何组合表达力暴涨？',
          kicker: 'SLIDE 02 · COMBINATORIAL GAIN',
          visualType: 'formula-card',
          headline: '把专家切小、把总数拉大，组合空间呈指数膨胀',
          metric: 'C(256, 8) 组合',
          formula: '粗粒度 C(8,2) = 28 种组合  ≪  细粒度 C(256,8) ≈ 4.1×10¹⁴ 种组合',
          points: [
            '在激活参数总量完全不变的前提下，拆分出更细的专家子网大幅减少知识混杂。',
            '独立划出 1–2 个常驻共享专家吸收通用语言共性，避免路由专家重复存储高频语法。',
            '代价是路由调度与跨机 All-to-All 通信更细碎，需要节点限流与 EP 内核深度协同。'
          ]
        },
        {
          title: '部署新矛盾：低激活比不等于小显存！',
          kicker: 'SLIDE 03 · MEMORY CAPACITY WALL',
          visualType: 'checklist',
          headline: '总参数决定“放不放得下”，激活参数决定“跑不跑得快”',
          metric: '容量看总参 · 速度看激活',
          points: [
            'DeepSeek-V3 虽只激活 37B，但 671B FP8 仍须 625 GiB 权重显存，单机 8×80GB H100 刚好贴边。',
            '高并发下每个 token 激活不同专家，整个微批触发的激活专家并集迅速逼近全量权重。',
            '2026 优化重心：FP8/NVFP4 压缩静态专家体积 + 专家热冷分层卸载（GPU+CPU DRAM 协同）。'
          ]
        }
      ],
      body: '翻看三七弦 154 台开源与闭源模型编年史，MoE 激活比从早期 Mixtral 的 28% 一路降到 DeepSeek-V3 的 5.5%，再到 Qwen3-Next 的 3.75%，堪称近三年推理经济学最陡峭的效率曲线。\n\n记住一句面试金句：稠密模型受限于“算力即显存”，而超稀疏 MoE 成功把“知识容量（总参）”和“单步算力（激活参）”拆开了——剩下的硬骨头则是显存容量与高并发并集带宽。',
      tags: ['MoE', '细粒度专家', '推理经济学', '前沿动态'],
      likes: 512,
      saves: 467,
      comments: [
        { id: 'c-front02-1', author: '程砚书', tier: 'PRO', text: 'C(8,2)=28 vs C(256,8)=4.1e14 这个组合空间对比太直观了！', time: '2天前' }
      ],
      linkedRoute: { type: 'model', id: 'qwen3-next-80b-a3b', label: '对比规格 · Qwen3-Next 80B-A3B' }
    },
    {
      id: 'post-front-03',
      category: 'frontier',
      categoryLabel: '前沿动态',
      title: '手机 + 桌面跨端学习实录：通勤 15 分钟语境刷卡 + 晚间手撕算子',
      author: { name: '陈默', role: '校招转大模型算法上岸', tier: 'PRO', initial: '陈' },
      createdAt: '2026-12-13 11:05',
      aspectRatio: '5/6',
      coverTheme: 'emerald',
      coverArchetype: 'interview-dossier',
      dossierStamp: '备战手账',
      difficulty: 3,
      keyPoints: [
        '通勤 15 分钟语境卡 + 3 秒真伪判断',
        '晚间 60 分钟闭卷手撕 1 算子 + 2 面经',
        '14 天通关 12 算子直通大厂三面'
      ],
      coverKicker: 'STUDY PLAYBOOK · DUAL-DEVICE',
      coverHeadline: '14 天双端备战实录\n碎片记忆 + 桌面深研',
      coverMetric: '14 天 · 3 面直通',
      coverSub: '艾宾浩斯 1/3/7/15 天复现 · 5 模态混合刷题 · 18 算子通关',
      coverVisual: 'checklist',
      slides: [
        {
          title: '早晨通勤 15 分钟（手机 App）：不背单词式艾宾浩斯混刷',
          kicker: 'SLIDE 01 · MORNING COMMUTE',
          visualType: 'flow-mini',
          headline: '语境例句识概念 + 3 秒真伪判断 + 显存心算',
          metric: '10 新词 + 15 复习',
          points: [
            '地铁上根本看不进大段论文，直接开手机「今日」智能混刷：先看真实技术语境里的高亮概念。',
            '紧接 3 秒真伪判断和工程估算心算，专治“好像看过但一问就模糊”的假熟练。',
            '标记为“模糊/忘记”的卡片自动压入次日复习队列，云端秒同步到电脑端错题本。'
          ]
        },
        {
          title: '晚间桌面 60 分钟（桌面工作台）：算子手撕 + 五层模型解剖',
          kicker: 'SLIDE 02 · EVENING DEEP WORK',
          visualType: 'checklist',
          headline: '把早上刷到的概念，在晚上亲手写成可跑通的 PyTorch',
          metric: '每日 1 算子 + 2 面经',
          points: [
            '按 5 维周计划顺序，每晚闭卷手撕 1 道核心算子（SDPA → RoPE → GQA → MLA → MoE → GRPO）。',
            '对着 154 模型五层解剖台与显存 Roofline 图核对张量维度，彻底消灭“纸上谈兵”。',
            '每周五跑 1 套 30 分钟限时模拟口述面经，按 4 条采分点自查漏项。'
          ]
        },
        {
          title: '14 天量化收获：告别焦虑式收藏，知识真正长在手上',
          kicker: 'SLIDE 03 · 14-DAY OUTCOME',
          visualType: 'metric-poster',
          headline: '提高长期记忆留存，白板推导与心算更稳',
          metric: '12 算子 · 64 概念牢记',
          points: [
            '累计通过 12 道高频算子全量边界测试，64 张核心概念卡推进至 7 天/15 天艾宾浩斯巩固阶段。',
            '社区里写下 4 篇排错与面经笔记，反向倒逼自己把模糊点彻底讲明白。',
            '最大体会：手机负责高频短间隔保鲜，桌面负责深度推导与编码，双端接力效率翻倍。'
          ]
        }
      ],
      body: '之前备战大模型岗最大的困扰是收藏夹吃灰——白天刷了一堆公众号，晚上打开编辑器连 RoPE 半切维度都写不对。最近两周改用三七弦「手机艾宾浩斯碎片刷 + 桌面晚间手撕算子」的双端节奏，效果提升非常明显。\n\n把这套 14 天节奏分享出来，尤其适合在职或边赶论文边冲面试的同学：用通勤把记忆曲线拉起来，把整块晚间时间全部留给手撕代码与模拟面试。',
      tags: ['备战节奏', '艾宾浩斯', '跨端同步', '学习方法'],
      likes: 486,
      saves: 452,
      comments: [
        { id: 'c-front03-1', author: '周砚', tier: 'FREE', text: '通勤刷语境卡+3秒判断，晚上切桌面撕算子，这个分工太科学了，马上照抄周计划！', time: '3小时前' }
      ],
      linkedRoute: { type: 'story', id: '5-05', label: '深度阅读 · 2024 在成本结构上叠能力' }
    }
  ];

  /* -------------------- Safe Storage & Helpers -------------------- */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  var SUB_MAP = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ',
    's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ'
  };

  var SUP_MAP = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'T': 'ᵀ', 'V': 'ⱽ', 'i': 'ⁱ', 'n': 'ⁿ', '*': '∗'
  };

  function mapScriptChars(str, table) {
    var out = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      out += table[ch] || ch;
    }
    return out;
  }

  function cleanNoTex(input) {
    if (input == null) return '';
    var s = String(input);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|boldsymbol|mathsf|mathtt)\{([^{}]*)\}/g, '$1');
    for (var fi = 0; fi < 3 && /\\frac\{/.test(s); fi++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    }
    s = s
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\times\b/g, '×')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\pm\b/g, '±')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\rightarrow\b|\\to\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\in\b/g, '∈')
      .replace(/\\forall\b/g, '∀')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\Theta\b/g, 'Θ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\Lambda\b/g, 'Λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\Sigma\b/g, 'Σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\Omega\b/g, 'Ω')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\:|\\!/g, ' ')
      .replace(/\\\{/g, '{')
      .replace(/\\\}/g, '}');
    s = s.replace(/_\{([^{}]{1,8})\}/g, function (_m, inner) {
      return mapScriptChars(inner, SUB_MAP);
    });
    s = s.replace(/\^\{([^{}]{1,8})\}/g, function (_m, inner) {
      return mapScriptChars(inner, SUP_MAP);
    });
    return s;
  }

  function readJson(key, fallback) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        var raw = global.localStorage.getItem(key);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed != null) return parsed;
        }
      }
    } catch (_) {}
    return fallback;
  }

  function writeJson(key, val) {
    try {
      if (typeof global.localStorage !== 'undefined' && global.localStorage) {
        global.localStorage.setItem(key, JSON.stringify(val));
      }
    } catch (_) {}
  }

  function dedupeStrings(arr) {
    var out = [];
    var seen = Object.create(null);
    if (!Array.isArray(arr)) return out;
    for (var i = 0; i < arr.length; i++) {
      var v = String(arr[i] == null ? '' : arr[i]).trim();
      if (v && !seen[v]) {
        seen[v] = true;
        out.push(v);
      }
    }
    return out;
  }

  function dispatchCommunityEvent(detail) {
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        global.dispatchEvent(new global.CustomEvent('sqx-community-change', { detail: detail || {} }));
      }
    } catch (_) {}
  }

  function dispatchProgressEvent() {
    try {
      if (typeof global.dispatchEvent === 'function' && typeof global.CustomEvent === 'function') {
        var snap = (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.getProgress === 'function')
          ? global.SQX_NATIVE_DATA.getProgress()
          : {};
        global.dispatchEvent(new global.CustomEvent('sqx-native-progress', { detail: snap }));
      }
    } catch (_) {}
  }

  function getCurrentAuthor() {
    try {
      if (global.SQX_CLOUD && typeof global.SQX_CLOUD.getState === 'function') {
        var st = global.SQX_CLOUD.getState();
        if (st && st.loggedIn && st.user) {
          var name = String(st.user.display_name || st.user.email || '三七弦学员').trim();
          var tier = st.user.is_pro ? (st.user.tier === 'lifetime' ? 'LIFETIME' : 'PRO') : 'FREE';
          return {
            name: name,
            role: '三七弦创作者',
            tier: tier,
            initial: String(st.user.avatar_letter || name.charAt(0) || '三').toUpperCase()
          };
        }
      }
    } catch (_) {}
    return { name: '三七弦学员', role: '大模型学习者', tier: 'FREE', initial: '学' };
  }

  function nowLabel() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return y + '-' + m + '-' + day + ' ' + hh + ':' + mm;
  }

  /* -------------------- Local Reactive State -------------------- */

  var _userPosts = (function () {
    var raw = readJson(USER_POSTS_KEY, []);
    return Array.isArray(raw) ? raw : [];
  })();

  var _remotePosts = [];

  var _likes = dedupeStrings(readJson(LIKES_KEY, []));
  var _saves = dedupeStrings(readJson(SAVES_KEY, []));
  var _follows = dedupeStrings(readJson(FOLLOWS_KEY, []));
  var _userComments = (function () {
    var raw = readJson(COMMENTS_KEY, {});
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  })();

  var _srsBridge = (function () {
    var raw = readJson(SRS_BRIDGE_KEY, null);
    var ids = [];
    var items = Object.create(null);
    if (Array.isArray(raw)) {
      for (var i = 0; i < raw.length; i++) {
        var entry = raw[i];
        if (typeof entry === 'string') {
          var sid = entry.trim();
          if (sid && ids.indexOf(sid) === -1) ids.push(sid);
        } else if (entry && typeof entry === 'object' && entry.id) {
          var oid = String(entry.id).trim();
          if (oid && ids.indexOf(oid) === -1) {
            ids.push(oid);
            items[oid] = entry;
          }
        }
      }
    } else if (raw && typeof raw === 'object') {
      if (Array.isArray(raw.ids)) {
        ids = dedupeStrings(raw.ids);
      }
      if (raw.items && typeof raw.items === 'object' && !Array.isArray(raw.items)) {
        var keys = Object.keys(raw.items);
        for (var k = 0; k < keys.length; k++) {
          var kid = String(keys[k] || '').trim();
          if (kid) {
            items[kid] = raw.items[kid];
            if (ids.indexOf(kid) === -1) ids.push(kid);
          }
        }
      }
    }
    return { ids: ids, items: items };
  })();

  function saveSrsBridge() {
    writeJson(SRS_BRIDGE_KEY, { ids: _srsBridge.ids.slice(), items: _srsBridge.items });
  }

  function cloneLabMeta(labId) {
    var base = LAB_META_MAP[labId];
    if (!base) return null;
    return {
      id: base.id,
      name: base.name,
      hex: base.hex,
      ink: base.ink,
      dark: base.dark
    };
  }

  function detectPostLab(post) {
    var p = post || {};
    var titleStr = cleanNoTex(p.title || '');
    var tagsStr = Array.isArray(p.tags) ? p.tags.map(cleanNoTex).join(' ') : '';
    var linkedModelStr = cleanNoTex(p.linkedModel || '');
    var bodyStr = cleanNoTex(p.body || '');

    var bestId = null;
    var bestScore = 0;
    for (var i = 0; i < LAB_MATCHERS.length; i++) {
      var m = LAB_MATCHERS[i];
      var score = 0;
      if (titleStr && m.re.test(titleStr)) score += 4;
      if (tagsStr && m.re.test(tagsStr)) score += 3;
      if (linkedModelStr && m.re.test(linkedModelStr)) score += 3;
      if (score > bestScore) {
        bestScore = score;
        bestId = m.id;
      }
    }
    if (bestId) {
      return cloneLabMeta(bestId);
    }

    // Body fallback only when body unambiguously identifies a single lab
    // (cross-lab comparisons or general infrastructure notes return null -> 通用体系)
    if (bodyStr) {
      var bodyHits = [];
      for (var j = 0; j < LAB_MATCHERS.length; j++) {
        if (LAB_MATCHERS[j].re.test(bodyStr)) {
          bodyHits.push(LAB_MATCHERS[j].id);
        }
      }
      if (bodyHits.length === 1) {
        return cloneLabMeta(bodyHits[0]);
      }
    }

    return null;
  }

  function detectModuleTag(post) {
    var p = post || {};
    var route = p.linkedRoute;
    var rType = '';
    var rId = '';
    if (route && typeof route === 'object') {
      rType = String(route.type || '').trim().toLowerCase();
      rId = String(route.id || '').trim().toLowerCase();
    } else if (typeof route === 'string') {
      rType = route.trim().toLowerCase();
    }
    var cat = String(p.category || '').trim().toLowerCase();

    if (rType === 'operator' || rType === 'arena' || rType.indexOf('operator') !== -1 || rType.indexOf('arena') !== -1) {
      return '算子台';
    }
    if (rType === 'interview' || rType.indexOf('interview') !== -1) {
      return '面经考场';
    }
    if (rType === 'lab' || rType === 'vram' || rId === 'vram' || rType.indexOf('lab') !== -1) {
      if (cat === 'frontier') return '前沿雷达';
      return '显存演算';
    }
    if (rType === 'radar' || rType === 'frontier' || rType === 'benchmarks') {
      return '前沿雷达';
    }
    if (rType === 'story' || rType === 'stories' || rType === 'deep') {
      return '深潜专论';
    }
    if (rType === 'model' || rType === 'kb' || rType === 'atlas') {
      if (cat === 'frontier') return '前沿雷达';
      if (cat === 'vram') return '显存演算';
      return '架构解剖';
    }

    if (cat === 'arena') return '算子台';
    if (cat === 'interview') return '面经考场';
    if (cat === 'vram') return '显存演算';
    if (cat === 'paper') return '深潜专论';
    if (cat === 'frontier') return '前沿雷达';
    return '架构解剖';
  }

  function normalizeRemotePost(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    var id = String(raw.id || raw.slug || ('remote-' + (idx + 1))).trim();
    if (!id) return null;
    var cat = CATEGORY_LABEL_MAP[raw.category] ? raw.category : 'frontier';
    var catLabel = CATEGORY_LABEL_MAP[cat] || '前沿动态';
    var title = cleanNoTex(raw.title || '技术笔记').trim();
    var body = cleanNoTex(raw.body || raw.content || '').trim();
    var authorObj = (raw.author && typeof raw.author === 'object')
      ? {
          name: String(raw.author.name || '社区作者'),
          role: String(raw.author.role || '社区创作者'),
          tier: String(raw.author.tier || 'FREE'),
          initial: String(raw.author.initial || String(raw.author.name || '社').charAt(0))
        }
      : {
          name: String(raw.author_name || raw.author || '社区作者'),
          role: '社区创作者',
          tier: String(raw.author_tier || 'FREE'),
          initial: String(raw.author_name || raw.author || '社').charAt(0)
        };
    var theme = THEME_PALETTES[raw.coverTheme] ? raw.coverTheme : 'obsidian';
    var visual = raw.coverVisual || 'metric-poster';
    var slides = Array.isArray(raw.slides) && raw.slides.length >= 3
      ? raw.slides.slice(0, 3)
      : buildAutoSlides(title, body, raw.coverMetric || '社区分享', catLabel);

    return {
      id: id,
      category: cat,
      categoryLabel: catLabel,
      title: title,
      author: authorObj,
      createdAt: String(raw.createdAt || raw.created_at || nowLabel()),
      aspectRatio: (raw.aspectRatio === '1/1' || raw.aspectRatio === '4/5' || raw.aspectRatio === '5/6' || raw.aspectRatio === '3/4') ? raw.aspectRatio : '3/4',
      coverTheme: theme,
      coverArchetype: typeof raw.coverArchetype === 'string' ? raw.coverArchetype : undefined,
      keyPoints: Array.isArray(raw.keyPoints) ? raw.keyPoints.map(cleanNoTex) : undefined,
      compareRows: Array.isArray(raw.compareRows) ? raw.compareRows.slice() : undefined,
      codeSnippet: (raw.codeSnippet && typeof raw.codeSnippet === 'object') ? Object.assign({}, raw.codeSnippet) : undefined,
      archNodes: Array.isArray(raw.archNodes) ? raw.archNodes.slice() : undefined,
      coverKicker: cleanNoTex(raw.coverKicker || ('COMMUNITY · ' + cat.toUpperCase())),
      coverHeadline: cleanNoTex(raw.coverHeadline || title.slice(0, 22)),
      coverMetric: cleanNoTex(raw.coverMetric || '一线笔记'),
      coverSub: cleanNoTex(raw.coverSub || body.slice(0, 36)),
      coverVisual: visual,
      slides: slides,
      body: body,
      tags: Array.isArray(raw.tags) && raw.tags.length ? raw.tags.map(cleanNoTex) : [catLabel],
      likes: Math.max(0, Number(raw.likes) || 0),
      saves: Math.max(0, Number(raw.saves) || 0),
      comments: Array.isArray(raw.comments) ? raw.comments.slice() : [],
      linkedRoute: (raw.linkedRoute && typeof raw.linkedRoute === 'object')
        ? raw.linkedRoute
        : { type: 'lab', id: 'vram', label: '关联实验 · 显存与带宽实验室' },
      isRemote: true
    };
  }

  function buildAutoSlides(title, body, metric, catLabel) {
    var cleanBody = cleanNoTex(body || '').trim();
    var lines = cleanBody
      .split(/\n+/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
    var sentences = cleanBody
      .split(/[。！？!?\n]+/)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length >= 6; });

    var s1Pts = sentences.slice(0, 2);
    if (!s1Pts.length) s1Pts = [title || '核心问题背景与工程约束。'];
    var s2Pts = sentences.slice(2, 4);
    if (!s2Pts.length) s2Pts = [lines[1] || sentences[0] || '从张量维度与显存带宽两个视角定位根因。'];
    var s3Pts = sentences.slice(4, 6);
    if (!s3Pts.length) s3Pts = ['落地检验：对照模型解剖与算子边界测试形成个人复盘卡片。'];

    return [
      {
        title: '核心要点 · ' + String(title || '').slice(0, 18),
        kicker: 'SLIDE 01 · CONTEXT',
        visualType: 'metric-poster',
        headline: String(title || '工程笔记核心结论').slice(0, 28),
        metric: String(metric || catLabel || '核心笔记'),
        points: s1Pts
      },
      {
        title: '机制拆解与关键取舍',
        kicker: 'SLIDE 02 · BREAKDOWN',
        visualType: 'compare-bars',
        headline: '从原理公式落回真实系统约束',
        metric: catLabel || '实战拆解',
        points: s2Pts
      },
      {
        title: '可复用验收清单',
        kicker: 'SLIDE 03 · TAKEAWAYS',
        visualType: 'checklist',
        headline: '可直接带进面试或生产评审的行动项',
        metric: '行动清单',
        points: s3Pts
      }
    ];
  }

  function enrichPost(raw) {
    var liked = _likes.indexOf(raw.id) !== -1;
    var saved = _saves.indexOf(raw.id) !== -1;
    var inSrs = _srsBridge.ids.indexOf(raw.id) !== -1;
    var authorName = raw.author && raw.author.name ? raw.author.name : '';
    var following = authorName ? _follows.indexOf(authorName) !== -1 : false;
    var baseComments = Array.isArray(raw.comments) ? raw.comments.slice() : [];
    var extraComments = Array.isArray(_userComments[raw.id]) ? _userComments[raw.id].slice() : [];
    var mergedComments = baseComments.concat(extraComments);
    var lab = detectPostLab(raw);
    var moduleTag = detectModuleTag(raw);
    var paths = detectPostPaths(raw);
    var primaryPath = ROLE_META_MAP[paths[0]] || ROLE_FILTERS[2];

    return Object.assign({}, raw, {
      author: Object.assign({}, raw.author || {}),
      slides: Array.isArray(raw.slides) ? raw.slides.map(function (sl) {
        return Object.assign({}, sl, { points: Array.isArray(sl.points) ? sl.points.slice() : [] });
      }) : [],
      tags: Array.isArray(raw.tags) ? raw.tags.slice() : [],
      lab: lab,
      paths: paths,
      primaryPath: primaryPath,
      moduleTag: moduleTag,
      inSrs: inSrs,
      liked: liked,
      saved: saved,
      following: following,
      likes: (Number(raw.likes) || 0) + (liked ? 1 : 0),
      saves: (Number(raw.saves) || 0) + (saved ? 1 : 0),
      comments: mergedComments,
      commentCount: mergedComments.length
    });
  }

  function getAllRawPosts() {
    var out = [];
    var seen = Object.create(null);
    var radarPosts = (global.SQX_RADAR_COMMUNITY_PACK && Array.isArray(global.SQX_RADAR_COMMUNITY_PACK.posts))
      ? global.SQX_RADAR_COMMUNITY_PACK.posts
      : [];
    var interleaved = [];
    var maxLen = Math.max(CURATED_POSTS.length, radarPosts.length);
    for (var k = 0; k < maxLen; k++) {
      if (k < CURATED_POSTS.length) interleaved.push(CURATED_POSTS[k]);
      if (k < radarPosts.length) interleaved.push(radarPosts[k]);
    }
    var sources = [_userPosts, _remotePosts, interleaved];
    for (var s = 0; s < sources.length; s++) {
      var list = sources[s];
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (!p || !p.id || seen[p.id]) continue;
        seen[p.id] = true;
        out.push(p);
      }
    }
    return out;
  }

  /* -------------------- Query & Mutation APIs -------------------- */

  function listPosts(opts) {
    var cfg = opts && typeof opts === 'object' ? opts : {};
    var cat = String(cfg.category || 'all').trim().toLowerCase();
    var lab = String(cfg.lab || 'all').trim().toLowerCase();
    if (lab === 'alibaba') lab = 'qwen';
    var pathFilter = String(cfg.path || cfg.rolePath || 'all').trim().toLowerCase();
    var q = String(cfg.query || '').trim().toLowerCase();
    var sort = String(cfg.sort || 'default').trim().toLowerCase();

    var all = getAllRawPosts().map(enrichPost);

    if (cat === 'saved') {
      all = all.filter(function (p) { return p.saved; });
    } else if (cat === 'following') {
      all = all.filter(function (p) { return p.following; });
    } else if (cat && cat !== 'all') {
      all = all.filter(function (p) { return p.category === cat; });
    }

    if (lab && lab !== 'all') {
      if (lab === 'general' || lab === 'none' || lab === 'other') {
        all = all.filter(function (p) { return !p.lab; });
      } else {
        all = all.filter(function (p) { return Boolean(p.lab && p.lab.id === lab); });
      }
    }

    if (pathFilter && pathFilter !== 'all' && ROLE_META_MAP[pathFilter]) {
      all = all.filter(function (p) {
        return Array.isArray(p.paths) && p.paths.indexOf(pathFilter) !== -1;
      });
    }

    if (q) {
      var tokens = q
        .split(/\s+/)
        .map(function (tok) { return tok.replace(/^#+/, '').trim(); })
        .filter(Boolean);
      all = all.filter(function (p) {
        var blob = [
          p.title,
          p.categoryLabel,
          p.moduleTag || '',
          p.lab && p.lab.name,
          p.lab && p.lab.id,
          p.coverKicker,
          p.coverHeadline,
          p.coverMetric,
          p.coverSub,
          p.body,
          (p.tags || []).join(' '),
          (p.keyPoints || []).join(' '),
          p.author && p.author.name,
          p.author && p.author.role
        ].join(' ').toLowerCase();
        for (var i = 0; i < tokens.length; i++) {
          if (blob.indexOf(tokens[i]) === -1) return false;
        }
        return true;
      });
    }

    if (sort === 'hot' || sort === 'likes') {
      all.sort(function (a, b) { return (b.likes + b.saves) - (a.likes + a.saves); });
    } else if (sort === 'saves') {
      all.sort(function (a, b) { return b.saves - a.saves; });
    } else if (sort === 'latest' || sort === 'newest') {
      all.sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });
    } else if (!q && cat === 'all' && (!lab || lab === 'all') && (!pathFilter || pathFilter === 'all') && all.length >= 6) {
      // Diversify the default 发现 masonry feed so the first screen showcases all 6 magazine cover archetypes in tonal rhythm.
      var userTop = [];
      var buckets = {
        'interview-dossier': [],
        'code-plate': [],
        'metric-duel': [],
        'obsidian-silk': [],
        'arch-blueprint': [],
        'editorial-ivory': []
      };
      var order = ['interview-dossier', 'code-plate', 'metric-duel', 'obsidian-silk', 'arch-blueprint', 'editorial-ivory'];
      for (var bi = 0; bi < all.length; bi++) {
        var bp = all[bi];
        if (bp.isUserPost) {
          userTop.push(bp);
        } else {
          var ak = bp.coverArchetype && buckets[bp.coverArchetype] ? bp.coverArchetype : 'editorial-ivory';
          buckets[ak].push(bp);
        }
      }
      var mixed = userTop.slice();
      var progressed = true;
      while (progressed) {
        progressed = false;
        for (var oi = 0; oi < order.length; oi++) {
          var qList = buckets[order[oi]];
          if (qList.length) {
            mixed.push(qList.shift());
            progressed = true;
          }
        }
      }
      all = mixed;
    }

    return all;
  }

  function getPost(id) {
    var target = String(id || '').trim();
    if (!target) return null;
    var all = getAllRawPosts();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === target) return enrichPost(all[i]);
    }
    return null;
  }

  function isLiked(id) {
    return _likes.indexOf(String(id || '')) !== -1;
  }

  function toggleLike(id) {
    var pid = String(id || '').trim();
    if (!pid) return { id: '', liked: false, likes: 0 };
    var idx = _likes.indexOf(pid);
    var liked = false;
    if (idx !== -1) {
      _likes.splice(idx, 1);
      liked = false;
    } else {
      _likes.push(pid);
      liked = true;
    }
    writeJson(LIKES_KEY, _likes);
    var post = getPost(pid);
    var res = { id: pid, liked: liked, likes: post ? post.likes : (liked ? 1 : 0) };
    dispatchCommunityEvent({ action: 'like', id: pid, liked: liked, likes: res.likes });
    return res;
  }

  function isSaved(id) {
    return _saves.indexOf(String(id || '')) !== -1;
  }

  function toggleSave(id) {
    var pid = String(id || '').trim();
    if (!pid) return { id: '', saved: false, saves: 0 };
    var idx = _saves.indexOf(pid);
    var saved = false;
    if (idx !== -1) {
      _saves.splice(idx, 1);
      saved = false;
    } else {
      _saves.push(pid);
      saved = true;
    }
    writeJson(SAVES_KEY, _saves);
    var post = getPost(pid);
    var res = { id: pid, saved: saved, saves: post ? post.saves : (saved ? 1 : 0) };
    dispatchCommunityEvent({ action: 'save', id: pid, saved: saved, saves: res.saves });
    return res;
  }

  function isFollowing(authorName) {
    return _follows.indexOf(String(authorName || '').trim()) !== -1;
  }

  function toggleFollow(authorName) {
    var name = String(authorName || '').trim();
    if (!name) return { authorName: '', following: false };
    var idx = _follows.indexOf(name);
    var following = false;
    if (idx !== -1) {
      _follows.splice(idx, 1);
      following = false;
    } else {
      _follows.push(name);
      following = true;
    }
    writeJson(FOLLOWS_KEY, _follows);
    dispatchCommunityEvent({ action: 'follow', authorName: name, following: following });
    return { authorName: name, following: following };
  }

  function addComment(postId, text) {
    var pid = String(postId || '').trim();
    var cleanText = cleanNoTex(text || '').trim();
    if (!pid || !cleanText) return null;
    var author = getCurrentAuthor();
    var comment = {
      id: 'uc-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      author: author.name,
      tier: author.tier,
      text: cleanText,
      time: '刚刚'
    };
    if (!Array.isArray(_userComments[pid])) {
      _userComments[pid] = [];
    }
    _userComments[pid].push(comment);
    writeJson(COMMENTS_KEY, _userComments);
    dispatchCommunityEvent({ action: 'comment', postId: pid, comment: comment });
    dispatchProgressEvent();

    // Sync reply to cloud when target post has a server remoteId and user is authenticated.
    try {
      var targetPost = null;
      for (var i = 0; i < _userPosts.length; i++) {
        if (_userPosts[i] && _userPosts[i].id === pid) {
          targetPost = _userPosts[i];
          break;
        }
      }
      var remoteId = targetPost && targetPost.remoteId ? Number(targetPost.remoteId) : 0;
      if (!remoteId && /^remote-(\d+)$/.test(pid)) {
        remoteId = Number(pid.replace('remote-', ''));
      }
      if (remoteId > 0 && global.SQX_CLOUD && typeof global.SQX_CLOUD.postCommunityReply === 'function') {
        var replyText = cleanText.length >= 2 ? cleanText : (cleanText + ' · 笔记补充');
        global.SQX_CLOUD.postCommunityReply(remoteId, { body: replyText.slice(0, 8000) }).catch(function () {});
      }
    } catch (_) {}

    return comment;
  }

  function mapLinkedRouteToSource(linkedRoute) {
    if (!linkedRoute || typeof linkedRoute !== 'object') {
      return { source_type: '', source_id: '', source_title: '', source_href: '' };
    }
    var rawType = String(linkedRoute.type || '').trim().toLowerCase();
    var sourceType = '';
    if (rawType === 'operator' || rawType === 'arena') sourceType = 'arena';
    else if (rawType === 'model') sourceType = 'model';
    else if (rawType === 'tech') sourceType = 'tech';
    else if (rawType === 'blog') sourceType = 'blog';
    else if (rawType === 'story' || rawType === 'lab' || rawType === 'kb') sourceType = 'kb';
    return {
      source_type: sourceType,
      source_id: String(linkedRoute.id || '').trim().slice(0, 120),
      source_title: String(linkedRoute.label || '').trim().slice(0, 160),
      source_href: ''
    };
  }

  function buildCreatePostPayload(postObj) {
    var titleRaw = String(postObj.title || '').trim();
    if (titleRaw.length < 4) titleRaw = (titleRaw ? titleRaw + ' · 三七弦研记' : '大模型工程实战研记');
    var bodyRaw = String(postObj.body || '').trim();
    if (bodyRaw.length < 10) {
      var tagSuffix = Array.isArray(postObj.tags) && postObj.tags.length ? (' [' + postObj.tags.join(' / ') + ']') : '';
      bodyRaw = (bodyRaw || titleRaw) + ' —— 三七弦客户端同步研记' + tagSuffix;
    }
    var src = mapLinkedRouteToSource(postObj.linkedRoute);
    var codeStr = '';
    if (postObj.codeSnippet && typeof postObj.codeSnippet === 'object' && postObj.codeSnippet.code) {
      codeStr = String(postObj.codeSnippet.code).slice(0, 8000);
    } else if (typeof postObj.codeSnippet === 'string') {
      codeStr = postObj.codeSnippet.slice(0, 8000);
    }
    return {
      post_type: postObj.category === 'interview' ? 'question' : 'practice',
      title: titleRaw.slice(0, 140),
      body: bodyRaw.slice(0, 12000),
      code_snippet: codeStr,
      limitations: postObj.coverMetric ? ('关键指标：' + String(postObj.coverMetric).slice(0, 200)) : '',
      feedback_ask: Array.isArray(postObj.tags) && postObj.tags.length ? ('标签：' + postObj.tags.join(', ')).slice(0, 200) : '',
      source_type: src.source_type,
      source_id: src.source_id,
      source_title: src.source_title,
      source_href: src.source_href
    };
  }

  function postToRemoteBestEffort(postObj) {
    try {
      if (!global.SQX_CLOUD || typeof global.SQX_CLOUD.getState !== 'function') return;
      var st = global.SQX_CLOUD.getState();
      if (!st || !st.loggedIn) return;

      var payload = buildCreatePostPayload(postObj);
      var reqPromise;
      if (typeof global.SQX_CLOUD.postCommunity === 'function') {
        reqPromise = global.SQX_CLOUD.postCommunity(payload);
      } else if (typeof global.fetch === 'function') {
        var headers = { Accept: 'application/json', 'Content-Type': 'application/json' };
        try {
          var tok = global.localStorage && global.localStorage.getItem('sqx_native_cloud_token_v1');
          if (tok && tok.indexOf('session:') !== 0) {
            headers.Authorization = 'Bearer ' + tok.trim();
          }
        } catch (_) {}
        reqPromise = global.fetch(REMOTE_URL, {
          method: 'POST',
          credentials: 'include',
          headers: headers,
          body: JSON.stringify(payload)
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            return { ok: res.ok, status: res.status, data: data, error: (data && data.detail) || ('HTTP ' + res.status) };
          });
        });
      } else {
        return;
      }

      Promise.resolve(reqPromise).then(function (res) {
        if (res && res.ok && res.data) {
          var remotePost = res.data.post || res.data;
          if (remotePost && remotePost.id) {
            postObj.remoteId = Number(remotePost.id);
          }
          postObj.syncStatus = 'synced';
          postObj.syncError = '';
          writeJson(USER_POSTS_KEY, _userPosts);
          dispatchCommunityEvent({ action: 'remote-synced', postId: postObj.id, remoteId: postObj.remoteId || null });
        } else {
          postObj.syncStatus = 'local-only';
          postObj.syncError = (res && res.error) || '云端发布未确认，已保留在本地研记';
          writeJson(USER_POSTS_KEY, _userPosts);
          dispatchCommunityEvent({ action: 'remote-sync-error', postId: postObj.id, error: postObj.syncError });
        }
      }).catch(function () {
        postObj.syncStatus = 'local-only';
        postObj.syncError = '当前离线，已保留在本地研记';
        writeJson(USER_POSTS_KEY, _userPosts);
      });
    } catch (_) {}
  }

  function createPost(input) {
    var cfg = input && typeof input === 'object' ? input : {};
    var title = cleanNoTex(cfg.title || '').trim();
    var body = cleanNoTex(cfg.body || '').trim();
    if (!title) title = '大模型工程手记';
    if (!body) body = title;

    var cat = CATEGORY_LABEL_MAP[cfg.category] ? cfg.category : 'arch';
    var catLabel = CATEGORY_LABEL_MAP[cat];
    var theme = THEME_PALETTES[cfg.coverTheme] ? cfg.coverTheme : 'obsidian';
    var metric = cleanNoTex(cfg.coverMetric || '').trim() || '原创笔记';
    var headline = cleanNoTex(cfg.coverHeadline || '').trim() || title.slice(0, 22);
    var visual = cfg.coverVisual && /^(metric-poster|compare-bars|checklist|formula-card|flow-mini)$/.test(cfg.coverVisual)
      ? cfg.coverVisual
      : 'metric-poster';
    var aspectRatio = (cfg.aspectRatio === '4/5' || cfg.aspectRatio === '5/6' || cfg.aspectRatio === '1/1') ? cfg.aspectRatio : '3/4';

    var rawTags = Array.isArray(cfg.tags)
      ? cfg.tags
      : String(cfg.tags || '').split(/[,，\s#]+/);
    var tags = dedupeStrings(rawTags.map(cleanNoTex)).slice(0, 5);
    if (!tags.length) tags = [catLabel, '实战笔记'];

    var author = getCurrentAuthor();
    var slides = (Array.isArray(cfg.slides) && cfg.slides.length >= 3)
      ? cfg.slides.slice(0, 3)
      : buildAutoSlides(title, body, metric, catLabel);

    var routeDefaults = {
      interview: { type: 'interview', id: 'iv-01', label: '关联面经 · 面试真题库' },
      arch: { type: 'model', id: 'deepseek-v3', label: '关联架构 · 模型五层解剖台' },
      arena: { type: 'operator', id: 'sdpa-causal', label: '关联手撕 · 核心算子判题台' },
      vram: { type: 'lab', id: 'vram', label: '关联实验 · 显存与带宽实验室' },
      paper: { type: 'story', id: '5-06', label: '关联精读 · 七厂研发故事集' },
      frontier: { type: 'model', id: 'qwen3-next-80b-a3b', label: '关联模型 · 前沿架构图鉴' }
    };

    var postObj = {
      id: 'user-post-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      category: cat,
      categoryLabel: catLabel,
      title: title,
      author: author,
      createdAt: nowLabel(),
      aspectRatio: aspectRatio,
      coverTheme: theme,
      coverArchetype: typeof cfg.coverArchetype === 'string' && cfg.coverArchetype ? cfg.coverArchetype : undefined,
      keyPoints: Array.isArray(cfg.keyPoints) ? cfg.keyPoints.map(cleanNoTex) : undefined,
      compareRows: Array.isArray(cfg.compareRows) ? cfg.compareRows.slice() : undefined,
      codeSnippet: (cfg.codeSnippet && typeof cfg.codeSnippet === 'object') ? Object.assign({}, cfg.codeSnippet) : undefined,
      archNodes: Array.isArray(cfg.archNodes) ? cfg.archNodes.slice() : undefined,
      coverKicker: cleanNoTex(cfg.coverKicker || ('NOTE · ' + cat.toUpperCase())),
      coverHeadline: headline,
      coverMetric: metric,
      coverSub: cleanNoTex(cfg.coverSub || body.replace(/\s+/g, ' ').slice(0, 38)),
      coverVisual: visual,
      slides: slides,
      body: body,
      tags: tags,
      rolePath: (typeof cfg.rolePath === 'string' && ROLE_META_MAP[cfg.rolePath.trim().toLowerCase()]) ? cfg.rolePath.trim().toLowerCase() : undefined,
      likes: 1,
      saves: 0,
      comments: [],
      linkedRoute: (cfg.linkedRoute && typeof cfg.linkedRoute === 'object') ? cfg.linkedRoute : routeDefaults[cat],
      isUserPost: true
    };

    _userPosts.unshift(postObj);
    writeJson(USER_POSTS_KEY, _userPosts);
    dispatchCommunityEvent({ action: 'create', post: enrichPost(postObj) });
    dispatchProgressEvent();
    postToRemoteBestEffort(postObj);
    return enrichPost(postObj);
  }

  function isPostInSrs(postId) {
    var pid = String(postId || '').trim();
    if (!pid) return false;
    return _srsBridge.ids.indexOf(pid) !== -1;
  }

  function getSrsBridgeItems() {
    return _srsBridge.ids.map(function (pid) {
      var rec = _srsBridge.items[pid];
      return rec ? Object.assign({}, rec) : { id: pid };
    });
  }

  function enqueuePostToSrs(postId) {
    var pid = String(postId || '').trim();
    if (!pid) {
      return { ok: false, added: false, total: _srsBridge.ids.length };
    }
    var post = getPost(pid);
    if (!post) {
      return { ok: false, added: false, total: _srsBridge.ids.length };
    }

    if (_srsBridge.ids.indexOf(pid) !== -1) {
      return { ok: true, added: false, total: _srsBridge.ids.length };
    }

    var kps = extractKeyPoints(post);
    var title = cleanNoTex(post.title || '三七弦深度笔记').trim();
    var primaryTakeaway = cleanNoTex((kps && kps[0]) || post.coverSub || '').trim();
    var linkedModel = cleanNoTex(
      post.linkedModel ||
      (post.linkedRoute && typeof post.linkedRoute === 'object' && post.linkedRoute.type === 'model' ? post.linkedRoute.id : '') ||
      ''
    ).trim();
    var cardId = 'ctx:comm-' + pid;
    var record = {
      id: pid,
      cardId: cardId,
      title: title,
      keyPoint: primaryTakeaway,
      takeaway: title + (primaryTakeaway ? ' · ' + primaryTakeaway : ''),
      linkedModel: linkedModel,
      lab: post.lab ? post.lab.id : null,
      moduleTag: post.moduleTag || detectModuleTag(post),
      addedAt: nowLabel()
    };

    _srsBridge.ids.push(pid);
    _srsBridge.items[pid] = record;
    saveSrsBridge();

    // Bridge cleanly into SQX_SRS (Bubeidanci Ebbinghaus deck) without ever throwing
    var srsBridged = false;
    try {
      var srs = global.SQX_SRS;
      if (srs && typeof srs === 'object') {
        if (typeof srs.enqueueCard === 'function') {
          srs.enqueueCard(record);
          srsBridged = true;
        } else if (typeof srs.addBookmark === 'function') {
          srs.addBookmark(record);
          srsBridged = true;
        } else if (typeof srs.recordRating === 'function') {
          var existingState = typeof srs.getCardState === 'function' ? srs.getCardState(cardId) : null;
          if (!existingState || !existingState.reps) {
            srs.recordRating(cardId, 'fuzzy', {
              modality: 'context',
              source: 'community',
              postId: pid,
              title: title,
              takeaway: primaryTakeaway,
              linkedModel: linkedModel
            });
          }
          srsBridged = true;
        }
      }
    } catch (_) {}

    if (!srsBridged) {
      try {
        if (global.SQX_NATIVE_DATA && typeof global.SQX_NATIVE_DATA.markCard === 'function') {
          global.SQX_NATIVE_DATA.markCard(cardId, 'review');
        }
      } catch (_) {}
    }

    dispatchCommunityEvent({ action: 'srs-enqueue', id: pid, added: true, total: _srsBridge.ids.length, item: record });
    dispatchProgressEvent();
    return { ok: true, added: true, total: _srsBridge.ids.length };
  }

  function getUserStats() {
    var commentCount = 0;
    var keys = Object.keys(_userComments);
    for (var i = 0; i < keys.length; i++) {
      if (Array.isArray(_userComments[keys[i]])) {
        commentCount += _userComments[keys[i]].length;
      }
    }
    return {
      postCount: _userPosts.length,
      likeCount: _likes.length,
      saveCount: _saves.length,
      srsCount: _srsBridge.ids.length,
      commentCount: commentCount,
      followCount: _follows.length
    };
  }

  /* -------------------- Non-Blocking Remote Community Sync (4s Timeout) -------------------- */

  var _remoteFetchStarted = false;

  function refreshRemote() {
    if (typeof global.fetch !== 'function') return Promise.resolve([]);
    // Avoid network stalls on localhost offline tests or file:// unless explicitly online
    var urls = [REMOTE_URL, REMOTE_FALLBACK_URL];
    var idx = 0;

    function tryNext() {
      if (idx >= urls.length) return Promise.resolve([]);
      var url = urls[idx++];
      var controller = typeof global.AbortController === 'function' ? new global.AbortController() : null;
      var timer = setTimeout(function () {
        try { if (controller) controller.abort(); } catch (_) {}
      }, FETCH_TIMEOUT_MS);

      return global.fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined
      })
        .then(function (res) {
          clearTimeout(timer);
          if (!res || !res.ok) return tryNext();
          return res.json().catch(function () { return null; });
        })
        .then(function (data) {
          if (!data) return [];
          var rawList = Array.isArray(data) ? data : (Array.isArray(data.posts) ? data.posts : (Array.isArray(data.items) ? data.items : []));
          if (!rawList.length) return [];
          var mapped = [];
          for (var i = 0; i < rawList.length; i++) {
            var np = normalizeRemotePost(rawList[i], i);
            if (np) mapped.push(np);
          }
          if (mapped.length) {
            _remotePosts = mapped;
            dispatchCommunityEvent({ action: 'remote-sync', count: mapped.length });
          }
          return mapped;
        })
        .catch(function () {
          clearTimeout(timer);
          return tryNext();
        });
    }

    return tryNext().catch(function () { return []; });
  }

  if (typeof global.setTimeout === 'function' && typeof global.fetch === 'function' && !_remoteFetchStarted) {
    _remoteFetchStarted = true;
    try {
      var host = global.location && global.location.hostname ? String(global.location.hostname) : '';
      // Only run silent background fetch in browser contexts where navigator is online (skip noisy offline errors)
      if (!global.navigator || global.navigator.onLine !== false) {
        if (host !== '127.0.0.1' && host !== 'localhost') {
          global.setTimeout(function () { refreshRemote(); }, 1800);
        }
      }
    } catch (_) {}
  }

  /* -------------------- v2.2 6-Archetype Magazine Cover & Keynote Slide Renderers -------------------- */

  var VALID_ARCHETYPES = [
    'editorial-ivory',
    'metric-duel',
    'code-plate',
    'obsidian-silk',
    'arch-blueprint',
    'interview-dossier'
  ];

  var COVER_ARCHETYPES = [
    { id: 'editorial-ivory',   label: '暖宣大字报', tone: 'light', swatch: 'linear-gradient(135deg, #FAF8F4, #EDE5D5)' },
    { id: 'metric-duel',       label: '双栏对照卡', tone: 'light', swatch: 'linear-gradient(135deg, #FFFFFF, #E5EAF4)' },
    { id: 'code-plate',        label: '精密代码板', tone: 'dark',  swatch: 'linear-gradient(135deg, #151923, #0B0D12)' },
    { id: 'obsidian-silk',     label: '丝弦博物馆', tone: 'dark',  swatch: 'linear-gradient(135deg, #161820, #3A3122)' },
    { id: 'arch-blueprint',    label: '架构白板图', tone: 'light', swatch: 'linear-gradient(135deg, #F2F5FA, #D7E2F7)' },
    { id: 'interview-dossier', label: '面经手账卡', tone: 'light', swatch: 'linear-gradient(135deg, #FAF7F0, #E9D6C3)' }
  ];

  var INK_PALETTES = {
    deepseek:  { hex: '#3961DF', ink: '#2546B2', dark: '#7CA0FF', soft: 'rgba(57, 97, 223, 0.11)' },
    qwen:      { hex: '#7048D6', ink: '#522FB0', dark: '#AE8EFF', soft: 'rgba(112, 72, 214, 0.11)' },
    openai:    { hex: '#139271', ink: '#0C6E54', dark: '#34D399', soft: 'rgba(19, 146, 113, 0.11)' },
    anthropic: { hex: '#D4881A', ink: '#935807', dark: '#F3B652', soft: 'rgba(212, 136, 26, 0.13)' },
    google:    { hex: '#D1453D', ink: '#A82B24', dark: '#F4776E', soft: 'rgba(209, 69, 61, 0.12)' },
    meta:      { hex: '#0E84A2', ink: '#0A6178', dark: '#3ECAE8', soft: 'rgba(14, 132, 162, 0.12)' },
    xai:       { hex: '#2B303A', ink: '#1E222A', dark: '#9AA3B5', soft: 'rgba(43, 48, 58, 0.09)' },
    obsidian:  { hex: '#2B303A', ink: '#1E222A', dark: '#93B4FF', soft: 'rgba(43, 48, 58, 0.09)' }
  };

  var DOSSIER_CINNABAR_INK = {
    hex: '#A63A2B',
    ink: '#A63A2B',
    dark: '#E07A68',
    soft: 'rgba(166, 58, 43, 0.10)',
    gold: '#A9823C',
    goldDark: '#D4B16A',
    goldSoft: 'rgba(169, 130, 60, 0.13)'
  };

  var RADAR_ARCHETYPE_FALLBACK = {
    'radar-iv-01': 'obsidian-silk',
    'radar-iv-02': 'arch-blueprint',
    'radar-iv-03': 'interview-dossier',
    'radar-iv-04': 'metric-duel',
    'radar-arch-01': 'obsidian-silk',
    'radar-arch-02': 'arch-blueprint',
    'radar-arch-03': 'arch-blueprint',
    'radar-arch-04': 'metric-duel',
    'radar-arena-01': 'code-plate',
    'radar-arena-02': 'code-plate',
    'radar-arena-03': 'code-plate',
    'radar-arena-04': 'code-plate',
    'radar-vram-01': 'metric-duel',
    'radar-vram-02': 'editorial-ivory',
    'radar-vram-03': 'obsidian-silk',
    'radar-vram-04': 'editorial-ivory',
    'radar-paper-01': 'obsidian-silk',
    'radar-paper-02': 'arch-blueprint',
    'radar-paper-03': 'editorial-ivory',
    'radar-paper-04': 'interview-dossier',
    'radar-fr-01': 'interview-dossier',
    'radar-fr-02': 'editorial-ivory',
    'radar-fr-03': 'interview-dossier',
    'radar-fr-04': 'metric-duel'
  };

  var RADAR_COMPARE_FALLBACK = {
    'radar-iv-04': [
      { label: 'Qwen4-35B 开源', before: '自建 $0.60', after: '$0.05/1M', delta: '12× 省' },
      { label: 'Haiku 5.5 闭源', before: '旗舰 $16', after: '$0.27/1M', delta: '-98%' },
      { label: '潮汐利用率', before: '峰值 100%', after: '实测 30%', delta: '3× 折损' }
    ],
    'radar-arch-04': [
      { label: 'Gemma4 31B', before: '850 KiB', after: 'GPQA 86.6%', delta: '稠密' },
      { label: 'Gemma4 26B', before: '850 KiB', after: '212 KiB', delta: '-75%' },
      { label: 'Gemma4 E2B', before: '850 KiB', after: '18 KiB', delta: '47× 省' }
    ],
    'radar-vram-01': [
      { label: '旗舰 Fable 5.2', before: 'ECI 172.9', after: '$16.0/1M', delta: '顶配档' },
      { label: 'GPT-6 Luna', before: 'ECI 156.7', after: '$0.20/1M', delta: '-98.7%' },
      { label: 'Qwen4-35B', before: 'ECI 151.3', after: '$0.05/1M', delta: '320× 差' }
    ],
    'radar-fr-04': [
      { label: '128K 单路 KV', before: '9.00 GiB', after: '2.81 GiB', delta: '-69%' },
      { label: '单字缓存', before: '72.0 KiB', after: '22.5 KiB', delta: '3.2× 省' },
      { label: '单步激活', before: '70B 稠密', after: '5.1–6.6B', delta: '10× 快' }
    ],
    'radar-arch-02': [
      { label: '2.8T GQA-8', before: '372 KiB', after: '27.0 KiB', delta: '-92.7%' },
      { label: '93 层全 MLA', before: '105 KiB', after: '27.0 KiB', delta: '-74.2%' },
      { label: '128K 单路 KV', before: '46.5 GiB', after: '3.38 GiB', delta: '13.8×' }
    ],
    'radar-vram-02': [
      { label: 'Qwen4-35B', before: '误算 80K', after: '实测 20K', delta: '4.0× 差' },
      { label: 'Qwen3-Next', before: '误算 96K', after: '实测 24K', delta: '4.0× 差' },
      { label: 'Kimi Linear', before: '误算 31K', after: '实测 7.9K', delta: '3.9× 差' }
    ]
  };

  var RADAR_CODE_FALLBACK = {
    'radar-arena-01': {
      lang: 'python',
      filename: 'spec_verify.py',
      highlightLine: 2,
      lines: [
        'ratio = (p_target / q_draft.clamp(min=1e-12))',
        'accept = torch.rand_like(ratio) <= ratio.clamp(max=1)',
        'p_res = (p_target - q_draft).clamp(min=0)  # 残差分布',
        'token = sample(p_res / p_res.sum(-1, keepdim=True))'
      ]
    },
    'radar-arena-02': {
      lang: 'python',
      filename: 'radix_cache.py',
      highlightLine: 2,
      lines: [
        'node, matched = tree.match_prefix(token_ids)',
        'for anc in path_to_root(node): anc.lock_ref += 1',
        'if leaf.lock_ref == 0: heap.push(leaf.last_ts)  # 安全淘汰',
        'split_edge(edge, common_len, old_child, new_child)'
      ]
    },
    'radar-arena-03': {
      lang: 'python',
      filename: 'lora_backward.py',
      highlightLine: 2,
      lines: [
        'h = x @ A.T  # 缓存低秩激活 [B, r]',
        'dB = scale * (dy.T @ h); dA = scale * ((dy @ B).T @ x)',
        'dx = dy @ W0 + scale * (dy @ B) @ A  # 勿漏旁路项',
        'nn.init.zeros_(B)  # 第 0 步等价, A 非零保梯度'
      ]
    },
    'radar-arena-04': {
      lang: 'python',
      filename: 'group_quant.py',
      highlightLine: 1,
      lines: [
        'w_g = w.reshape(-1, 128)  # 1x128 隔离离群值',
        'scale = w_g.abs().amax(dim=-1, keepdim=True).clamp(min=1e-8) / 7',
        'q = torch.clamp(torch.round(w_g / scale), -7, 7)',
        'w_hat = (q * scale).reshape_as(w)  # 4.125 b/p'
      ]
    }
  };

  var RADAR_ARCH_FALLBACK = {
    'radar-iv-02': [
      { name: 'Seq [S/P, H]', sub: '机内 Ulysses 切分' },
      { name: 'All-to-All', sub: '维度互换 [S, H/P]', active: true },
      { name: 'Ring KV 传递', sub: '机间异步计算掩盖' },
      { name: 'ZigZag 配对', sub: '首尾块 2× 均衡' }
    ],
    'radar-arch-02': [
      { name: '69 层 KDA', sub: '线性定长擦写状态' },
      { name: '24 层门控 MLA', sub: 'kv_lora=512 全局回查', active: true },
      { name: '896 路由专家', sub: 'Top-16 + 2 共享' },
      { name: '27.0 KiB/tok', sub: '2.8T 仅 3.71% 激活' }
    ],
    'radar-arch-03': [
      { name: '48 层 Mamba-2', sub: 'SSM 主力序列混合' },
      { name: '12 层 2-KV GQA', sub: '精确跨距检索锚点', active: true },
      { name: '48 层稀疏 MoE', sub: '550B / 55B 激活' },
      { name: '12.0 KiB/tok', sub: 'SSM 状态快照缓存' }
    ],
    'radar-paper-02': [
      { name: 'JSON Schema', sub: '离线编译 CFG 状态机' },
      { name: '99% 无关位图', sub: 'XGrammar 预计算', active: true },
      { name: 'Logits 置 −∞', sub: '< 40 μs 零开销掩码' },
      { name: '100% 合规', sub: '先 reasoning 后答案' }
    ]
  };

  var COVER_CAT_FULL = {
    interview: '面经复盘',
    arch: '架构拆解',
    arena: '算子手撕',
    vram: '显存实战',
    paper: '论文精读',
    frontier: '前沿雷达'
  };

  var COVER_CAT_SHORT = {
    interview: '面经',
    arch: '架构',
    arena: '算子',
    vram: '显存',
    paper: '论文',
    frontier: '前沿'
  };

  var ISSUE_BADGE_MAP = {
    interview: '面经手记',
    arch: '架构精读',
    arena: '算子精研',
    vram: '显存实录',
    paper: '论文精读',
    frontier: '前沿观测'
  };

  var DOSSIER_STAMP_MAP = {
    interview: '高频真题',
    arch: '架构深挖',
    arena: '手撕必考',
    vram: '线上排障',
    paper: '论文精读',
    frontier: '选型研判'
  };

  var SHORT_ICONIC_TAGS = {
    'MLA': 'MLA', 'GRPO': 'GRPO', 'DAPO': 'DAPO', 'GSPO': 'GSPO', 'FP8': 'FP8',
    'MOE': 'MoE', 'KV': 'KV', 'AWQ': 'AWQ', 'PTQ': 'PTQ', 'ROPE': 'RoPE',
    'GQA': 'GQA', 'DSA': 'DSA', 'VLLM': 'vLLM', 'H100': 'H100', 'H200': 'H200',
    'ECI': 'ECI', 'R1': 'R1', 'RLVR': 'RLVR', 'ZERO': 'ZeRO', 'LORA': 'LoRA',
    'RAG': 'RAG', 'SWA': 'SWA', 'NOPE': 'NoPE', 'FSDP': 'FSDP', 'OOM': 'OOM',
    'INT4': 'INT4', 'GPU': 'GPU', 'KIMI': 'Kimi', 'QWEN': 'Qwen', 'CSA2': 'CSA2',
    'KDA': 'KDA', 'TCO': 'TCO', 'MCP': 'MCP', 'FSM': 'FSM', 'API': 'API'
  };

  function strHash(str) {
    var s = String(str || '');
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function isValidArchetype(name) {
    return typeof name === 'string' && VALID_ARCHETYPES.indexOf(name) !== -1;
  }

  function resolveCoverArchetype(post) {
    var p = post || {};
    if (isValidArchetype(p.coverArchetype)) return p.coverArchetype;

    // Support composer live preview and user posts picking an archetype via coverTheme
    if (p.id === 'draft-preview' || p.isUserPost) {
      if (isValidArchetype(p.coverTheme)) return p.coverTheme;
      var themeToArch = {
        porcelain: 'editorial-ivory',
        emerald: 'metric-duel',
        obsidian: 'obsidian-silk',
        indigo: 'arch-blueprint',
        amber: 'interview-dossier',
        crimson: 'code-plate',
        violet: 'code-plate'
      };
      if (themeToArch[p.coverTheme]) return themeToArch[p.coverTheme];
    }

    // Consume peer-enriched data fields directly when present
    if (p.codeSnippet && Array.isArray(p.codeSnippet.lines) && p.codeSnippet.lines.length >= 2) {
      return 'code-plate';
    }
    if (Array.isArray(p.archNodes) && p.archNodes.length >= 2) {
      return 'arch-blueprint';
    }
    if (Array.isArray(p.compareRows) && p.compareRows.length >= 2) {
      return 'metric-duel';
    }

    // Deterministic balanced radar fallback
    if (p.id && RADAR_ARCHETYPE_FALLBACK[p.id]) {
      return RADAR_ARCHETYPE_FALLBACK[p.id];
    }

    // Generic balanced fallback for any remote/unknown post
    var cat = String(p.category || '').toLowerCase();
    if (cat === 'arena') return 'code-plate';
    if (cat === 'interview') return (strHash(p.id || p.title) % 2 === 0) ? 'interview-dossier' : 'editorial-ivory';
    if (cat === 'arch') return (strHash(p.id || p.title) % 2 === 0) ? 'arch-blueprint' : 'metric-duel';
    return VALID_ARCHETYPES[strHash(p.id || p.title || 'sqx') % VALID_ARCHETYPES.length];
  }

  function resolveInkAccent(post) {
    var p = post || {};
    var lab = (p.lab && p.lab.id) ? p.lab : detectPostLab(p);
    if (lab && INK_PALETTES[lab.id]) {
      return INK_PALETTES[lab.id];
    }
    var blob = [p.title, p.coverKicker, (p.tags || []).join(' '), p.coverTheme].join(' ').toLowerCase();
    if (/deepseek|mla|dsa|csa2|ring|ulysses|indigo/.test(blob)) return INK_PALETTES.deepseek;
    if (/qwen|alibaba|通义|gspo|deltanet|xlstm|violet/.test(blob)) return INK_PALETTES.qwen;
    if (/openai|gpt|kimi|mooncake|paged|vllm|xgrammar|agent|emerald/.test(blob)) return INK_PALETTES.openai;
    if (/anthropic|claude|awq|fp8|quant|hunyuan|amber/.test(blob)) return INK_PALETTES.anthropic;
    if (/google|gemini|gemma|oom|softmax|crimson/.test(blob)) return INK_PALETTES.google;
    if (/meta|llama|nemotron|mamba|rope|gqa/.test(blob)) return INK_PALETTES.meta;
    if (/\bxai\b|grok/.test(blob)) return INK_PALETTES.xai;
    return INK_PALETTES.deepseek;
  }

  function clampKicker(raw, fallback) {
    var s = cleanNoTex(raw || '').replace(/\s+/g, ' ').trim();
    if (s && s.length <= 9) return s;
    var fb = cleanNoTex(fallback || '技术笔记').trim();
    return fb.length <= 9 ? fb : fb.slice(0, 9);
  }

  function formatCoverKicker(post) {
    var p = post || {};
    var cat = String(p.category || '').toLowerCase();
    var fullLbl = COVER_CAT_FULL[cat] || cleanNoTex(p.categoryLabel || '').slice(0, 4) || '技术笔记';
    var shortLbl = COVER_CAT_SHORT[cat] || fullLbl.slice(0, 2);

    var tags = Array.isArray(p.tags) ? p.tags : [];
    for (var i = 0; i < tags.length; i++) {
      var rawTag = cleanNoTex(tags[i]).replace(/^#/, '').trim();
      var upper = rawTag.toUpperCase();
      if (SHORT_ICONIC_TAGS[upper]) {
        var cand = shortLbl + ' · ' + SHORT_ICONIC_TAGS[upper];
        if (cand.length <= 9) return cand;
      }
      if (/^[A-Za-z0-9]{2,4}$/.test(rawTag)) {
        var cand2 = shortLbl + ' · ' + rawTag;
        if (cand2.length <= 9) return cand2;
      }
    }

    var kickerStr = cleanNoTex(p.coverKicker || '').trim();
    if (kickerStr) {
      var parts = kickerStr.split(/[\s·\-_/]+/);
      for (var j = 0; j < parts.length; j++) {
        var up = parts[j].toUpperCase();
        if (SHORT_ICONIC_TAGS[up]) {
          var cand3 = shortLbl + ' · ' + SHORT_ICONIC_TAGS[up];
          if (cand3.length <= 9) return cand3;
        }
      }
      if (/^[\u4e00-\u9fffA-Za-z0-9·\s]{2,8}$/.test(kickerStr) && kickerStr.length <= 8) {
        return clampKicker(kickerStr, fullLbl);
      }
    }

    return clampKicker(fullLbl, '技术笔记');
  }

  function trimTakeaway(str, maxLen) {
    var limit = maxLen || 18;
    var s = cleanNoTex(str || '')
      .replace(/^(?:高频第一问|第一追问|第二追问|第三追问|一面热身|二面核心|三面系统|核心考点\s*\d*|场景题\s*\d*|高频笔算|系统题|落地题|陷阱\s*\d*|高频\s*Bug\s*\d*|方案\s*[AB]|第一步|第二步|终面高分答法|定量建模|高危考点|安全追问|事故现场|止血改造|上线防线|一手配置实核|核心配方|解耦模块堆栈|实测规格对照|核心验收条件|数据结构骨架|前向等价与初始化铁律|对称\s*vs\s*非对称量化|口径先对齐|同类坑位盘点|三步自查法|基线池子|三档实测主力|核心改动|核心原理|综合指数\s*ECI\s*榜首梯队|四家代表开源旗舰一手\s*KV\s*账本横向对照|选型建议|选型结论|选型决策树|工程提醒|工程选型收口|工程决策框架|工程收益|历史纠偏|老难题|解耦铁律|读懂架构演化脉络|读榜防忽悠铁律)[：:\s]*/i, '')
      .replace(/[。！？!?；;]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (s.length <= limit) return s;
    var cut = s.slice(0, limit);
    // Avoid dangling trailing ASCII word fragments or punctuation
    cut = cut.replace(/[\s,，、·:：（(+\-/]+$/, '');
    return cut || s.slice(0, limit);
  }

  function extractKeyPoints(post) {
    var p = post || {};
    var out = [];

    if (Array.isArray(p.keyPoints) && p.keyPoints.length) {
      for (var i = 0; i < p.keyPoints.length && out.length < 3; i++) {
        var kp = cleanNoTex(p.keyPoints[i]).replace(/\s+/g, ' ').trim();
        if (kp) out.push(kp);
      }
    }

    if (out.length < 3 && Array.isArray(p.slides)) {
      for (var s = 0; s < p.slides.length && out.length < 3; s++) {
        var sl = p.slides[s];
        if (!sl || typeof sl !== 'object') continue;
        var cand = trimTakeaway(sl.headline || sl.title || (Array.isArray(sl.points) ? sl.points[0] : ''), 18);
        if (cand && out.indexOf(cand) === -1) out.push(cand);
      }
    }

    if (out.length < 3 && p.coverSub) {
      var subs = cleanNoTex(p.coverSub).split(/[·/｜|，,]+/);
      for (var k = 0; k < subs.length && out.length < 3; k++) {
        var subClean = trimTakeaway(subs[k], 18);
        if (subClean && out.indexOf(subClean) === -1) out.push(subClean);
      }
    }

    if (out.length < 3 && p.body) {
      var sents = cleanNoTex(p.body).split(/[。！？!?\n]+/);
      for (var b = 0; b < sents.length && out.length < 3; b++) {
        var sentClean = trimTakeaway(sents[b], 18);
        if (sentClean.length >= 4 && out.indexOf(sentClean) === -1) out.push(sentClean);
      }
    }

    var defaults = ['原理解析与边界约束', '量化数据实测对照', '工程落地与避坑清单'];
    while (out.length < 3) {
      out.push(defaults[out.length]);
    }
    return out.slice(0, 3);
  }

  function parseLeadingNum(str) {
    var m = String(str || '').replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    if (!m) return NaN;
    var n = parseFloat(m[0]);
    return Number.isFinite(n) ? Math.abs(n) : NaN;
  }

  function normalizeCompareRow(row, idx) {
    var r = row && typeof row === 'object' ? row : {};
    var label = cleanNoTex(r.label || r.name || ('指标 ' + (idx + 1))).trim();
    var before = cleanNoTex(r.before != null ? r.before : (r.left != null ? r.left : '')).trim();
    var after = cleanNoTex(r.after != null ? r.after : (r.right != null ? r.right : (r.value != null ? r.value : ''))).trim();
    var delta = cleanNoTex(r.delta != null ? r.delta : (r.diff != null ? r.diff : '')).trim();

    var nBefore = parseLeadingNum(before);
    var nAfter = parseLeadingNum(after);
    var beforePct = 88;
    var afterPct = 34;

    if (Number.isFinite(r.pct) && r.pct > 0) {
      afterPct = Math.max(16, Math.min(100, Math.round(r.pct)));
      beforePct = 100;
    } else if (Number.isFinite(nBefore) && Number.isFinite(nAfter) && (nBefore > 0 || nAfter > 0)) {
      var mx = Math.max(nBefore, nAfter);
      if (mx > 0) {
        beforePct = Math.max(16, Math.min(100, Math.round((nBefore / mx) * 100)));
        afterPct = Math.max(14, Math.min(100, Math.round((nAfter / mx) * 100)));
      }
    } else {
      var presets = [[92, 24], [76, 38], [84, 52]];
      var pr = presets[idx % presets.length];
      beforePct = pr[0];
      afterPct = pr[1];
    }

    return {
      label: label,
      before: before,
      after: after,
      delta: delta,
      beforePct: Number.isFinite(beforePct) ? beforePct : 85,
      afterPct: Number.isFinite(afterPct) ? afterPct : 32
    };
  }

  function extractCompareRows(post) {
    var p = post || {};
    var rawRows = null;
    if (Array.isArray(p.compareRows) && p.compareRows.length >= 2) {
      rawRows = p.compareRows.slice(0, 3);
    } else if (p.id && RADAR_COMPARE_FALLBACK[p.id]) {
      rawRows = RADAR_COMPARE_FALLBACK[p.id];
    }

    if (rawRows) {
      return rawRows.map(normalizeCompareRow);
    }

    // Smart auto-extract from slides / coverMetric
    var auto = [];
    var slides = Array.isArray(p.slides) ? p.slides : [];
    for (var s = 0; s < slides.length && auto.length < 3; s++) {
      var sl = slides[s];
      if (!sl) continue;
      var pts = Array.isArray(sl.points) ? sl.points : [];
      for (var j = 0; j < pts.length && auto.length < 3; j++) {
        var line = cleanNoTex(pts[j]);
        var mColon = line.match(/^([^：:（(]{2,12})[：:]\s*([^\n]{3,36})/);
        if (mColon) {
          var numMatch = mColon[2].match(/[\$≈~]?\d+(?:[.,]\d+)?\s*(?:GiB|KiB|GB|MB|ms|μs|%|×|B|T|M|K|\/1M)?/);
          if (numMatch) {
            auto.push({
              label: mColon[1].trim(),
              before: '基线',
              after: numMatch[0].trim(),
              delta: sl.metric ? cleanNoTex(sl.metric).slice(0, 9) : '实测'
            });
          }
        }
      }
    }

    if (auto.length < 2) {
      var mArrow = cleanNoTex(p.coverMetric || '').split(/→|vs|VS|\//);
      var kps = extractKeyPoints(p);
      auto = [
        { label: trimTakeaway(kps[0], 10), before: (mArrow[0] || '基线').trim().slice(0, 10), after: (mArrow[1] || cleanNoTex(p.coverMetric || '实测')).trim().slice(0, 10), delta: '优化' },
        { label: trimTakeaway(kps[1], 10), before: '常规方案', after: cleanNoTex(p.coverMetric || '核验').slice(0, 10), delta: '实测' }
      ];
    }

    return auto.slice(0, 3).map(normalizeCompareRow);
  }

  function matchTopicCode(post) {
    var p = post || {};
    var blob = [p.title, p.coverHeadline, p.coverSub, (p.tags || []).join(' ')].join(' ').toLowerCase();
    if (/mla|吸收|absorb/.test(blob)) {
      return {
        lang: 'python', filename: 'mla_absorb.py', highlightLine: 1,
        lines: [
          'c_kv = h @ W_DKV  # [B, T, 512]',
          'q_abs = (q_nope @ W_UQ.T) @ W_UK  # 矩阵吸收',
          'scores = q_abs @ c_kv.T + q_pe @ k_pe.T',
          'out = (attn @ c_kv) @ W_UV @ W_O'
        ]
      };
    }
    if (/grpo|dapo|gspo|rlvr|r1/.test(blob)) {
      return {
        lang: 'python', filename: 'grpo_loss.py', highlightLine: 1,
        lines: [
          'adv = (r - r.mean()) / (r.std() + 1e-6)',
          'ratio = torch.exp(logp - old_logp).clamp(0.8, 1.28)',
          'loss = -(torch.min(ratio * adv, clip_adv)).mean()',
          'if r.std() == 0: continue  # Dynamic Sampling'
        ]
      };
    }
    if (/softmax|交叉熵|cross.?entropy/.test(blob)) {
      return {
        lang: 'python', filename: 'safe_softmax.py', highlightLine: 2,
        lines: [
          'm = x.max(dim=-1, keepdim=True).values',
          'lse = m + torch.log(torch.exp(x - m).sum(-1))',
          'log_p = x - lse  # 零 log(0) 风险',
          'dx = (log_p.exp() - one_hot) / n_valid'
        ]
      };
    }
    if (/rope|旋转/.test(blob)) {
      return {
        lang: 'python', filename: 'rope_1d.py', highlightLine: 2,
        lines: [
          'pos = past_len + torch.arange(T)',
          'inv_freq = 1.0 / (base ** (i / dim))',
          'x_rot = x * cos + rotate_half(x) * sin',
          'k_cache.append(k_rot)  # 旋转后落盘'
        ]
      };
    }
    if (/moe|路由|router|负载均衡/.test(blob)) {
      return {
        lang: 'python', filename: 'aux_free_router.py', highlightLine: 2,
        lines: [
          'scores = torch.sigmoid(h @ W_gate)',
          'idx = (scores + bias).topk(k=8).indices',
          'w = scores.gather(-1, idx)  # 严禁加 bias',
          'bias += gamma * torch.sign(avg - load)'
        ]
      };
    }
    if (/quant|量化|fp8|awq|int4/.test(blob)) {
      return {
        lang: 'python', filename: 'group_quant.py', highlightLine: 1,
        lines: [
          'w_g = w.reshape(-1, 128)  # 1x128 分组',
          'scale = w_g.abs().amax(-1, keepdim=True) / 7',
          'q = torch.clamp(torch.round(w_g / scale), -7, 7)',
          'w_hat = (q * scale).reshape_as(w)'
        ]
      };
    }
    // Generic formula-to-code synthesis from post slides
    var eq = '';
    if (Array.isArray(p.slides)) {
      for (var i = 0; i < p.slides.length; i++) {
        if (p.slides[i] && p.slides[i].formula) {
          eq = cleanNoTex(p.slides[i].formula);
          break;
        }
      }
    }
    var kps = extractKeyPoints(p);
    return {
      lang: 'python',
      filename: 'kernel_note.py',
      highlightLine: 1,
      lines: [
        '# ' + trimTakeaway(p.coverHeadline || p.title || 'LLM Kernel', 22),
        eq ? eq.slice(0, 38) : ('metric = "' + cleanNoTex(p.coverMetric || 'verified').slice(0, 20) + '"'),
        '# ' + trimTakeaway(kps[0], 24),
        'return out  # ' + trimTakeaway(kps[1], 18)
      ]
    };
  }

  function extractCodeSnippet(post, maxLines) {
    var p = post || {};
    var limit = maxLines || 4;
    var src = null;
    if (p.codeSnippet && Array.isArray(p.codeSnippet.lines) && p.codeSnippet.lines.length >= 2) {
      src = p.codeSnippet;
    } else if (p.id && RADAR_CODE_FALLBACK[p.id]) {
      src = RADAR_CODE_FALLBACK[p.id];
    } else {
      src = matchTopicCode(p);
    }

    var allLines = src.lines
      .map(function (ln) { return cleanNoTex(ln || '').replace(/\r?\n/g, ' ').trimEnd(); })
      .filter(function (ln) { return ln.trim().length > 0; });
    while (allLines.length < Math.min(4, limit)) {
      allLines.push('# verified · sanqixian');
    }

    // Support 1-based highlightLine (standard in peer & built-in data) and safely handle 0
    var rawHl = Number(src.highlightLine);
    var absHlIdx = 1;
    if (Number.isFinite(rawHl)) {
      if (rawHl >= 1 && rawHl <= allLines.length) absHlIdx = Math.floor(rawHl) - 1;
      else if (rawHl <= 0) absHlIdx = 0;
      else absHlIdx = allLines.length - 1;
    }

    // Window to `limit` lines while ALWAYS including the highlighted interview-critical line
    var startIdx = 0;
    if (allLines.length > limit) {
      if (absHlIdx >= limit) {
        startIdx = Math.min(allLines.length - limit, absHlIdx - limit + 1);
      }
    }
    var viewLines = allLines.slice(startIdx, startIdx + limit);
    var relHlIdx = Math.max(0, Math.min(viewLines.length - 1, absHlIdx - startIdx));

    return {
      lang: cleanNoTex(src.lang || 'python').toUpperCase().slice(0, 10),
      filename: cleanNoTex(src.filename || 'kernel.py').slice(0, 24),
      lines: viewLines,
      lineOffset: startIdx + 1,
      highlightLine: relHlIdx
    };
  }

  function highlightCodeLine(rawLine) {
    var s = cleanNoTex(rawLine || '');
    var commentIdx = s.indexOf('#');
    var codePart = commentIdx >= 0 ? s.slice(0, commentIdx) : s;
    var commentPart = commentIdx >= 0 ? s.slice(commentIdx) : '';

    var escaped = esc(codePart);
    // Highlight string literals, keywords, functions, and numeric constants safely on escaped code
    escaped = escaped.replace(
      /(&quot;[^&]*?&quot;|&#39;[^&]*?&#39;)|\b(def|return|for|in|if|else|continue|with|as|not|and|or|import|from)\b|\b(torch|nn|math|max|min|exp|log|sum|clamp|round|sigmoid|topk|gather|sign|reshape|arange|zeros_|append|sample|mean|std|abs|amax|values|indices|T)\b|\b(\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/g,
      function (match, strTok, kwTok, fnTok, numTok) {
        if (strTok) return '<span class="sqx-tok-str">' + strTok + '</span>';
        if (kwTok) return '<span class="sqx-tok-kw">' + kwTok + '</span>';
        if (fnTok) return '<span class="sqx-tok-fn">' + fnTok + '</span>';
        if (numTok) return '<span class="sqx-tok-num">' + numTok + '</span>';
        return match;
      }
    );

    if (commentPart) {
      escaped += '<span class="sqx-tok-cmt">' + esc(commentPart) + '</span>';
    }
    return escaped;
  }

  function extractArchNodes(post) {
    var p = post || {};
    var raw = null;
    if (Array.isArray(p.archNodes) && p.archNodes.length >= 2) {
      raw = p.archNodes;
    } else if (p.id && RADAR_ARCH_FALLBACK[p.id]) {
      raw = RADAR_ARCH_FALLBACK[p.id];
    }

    if (raw) {
      var nodes = raw.slice(0, 4).map(function (n, idx) {
        return {
          name: cleanNoTex((n && (n.name || n.label || n.title)) || ('模块 ' + (idx + 1))).trim().slice(0, 14),
          sub: cleanNoTex((n && (n.sub || n.desc || n.meta)) || '').trim().slice(0, 16),
          active: Boolean(n && n.active)
        };
      });
      var hasAct = nodes.some(function (n) { return n.active; });
      if (!hasAct && nodes.length > 1) nodes[1].active = true;
      return nodes;
    }

    // Dynamic extraction from coverSub & slides
    var kps = extractKeyPoints(p);
    var subs = cleanNoTex(p.coverSub || '').split(/[·/→+]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [];
    for (var i = 0; i < 3; i++) {
      var nm = (subs[i] || trimTakeaway(kps[i], 10) || ('阶段 0' + (i + 1))).slice(0, 13);
      var sb = trimTakeaway(kps[i] || '', 14);
      if (sb === nm) sb = (p.slides && p.slides[i] && p.slides[i].metric) ? cleanNoTex(p.slides[i].metric).slice(0, 14) : '核心路径';
      out.push({ name: nm, sub: sb, active: i === 1 });
    }
    return out;
  }

  function extractDossierMeta(post) {
    var p = post || {};
    var cat = String(p.category || '').toLowerCase();
    var stamp = cleanNoTex(p.dossierStamp || DOSSIER_STAMP_MAP[cat] || '高频真题').slice(0, 6);
    var bullets = extractKeyPoints(p);
    var diff = Number(p.difficulty);
    if (!Number.isFinite(diff) || diff < 1 || diff > 5) {
      diff = cat === 'interview' ? 5 : (cat === 'paper' || cat === 'arch' ? 4 : 3);
    }
    return {
      stamp: stamp,
      bullets: bullets,
      difficulty: Math.max(1, Math.min(5, Math.round(diff)))
    };
  }

  function renderSilkMotifSvg() {
    // Official 三七弦 signature: 3 primary silk curves + 7 ultra-fine harmonic silk hairlines in champagne gold
    return (
      '<svg class="sqx-silk-motif" viewBox="0 0 180 140" width="180" height="140" fill="none" aria-hidden="true">' +
        '<path d="M 38 -8 C 72 34, 114 68, 186 78" stroke="#D6B26E" stroke-width="1.35" stroke-opacity="0.44"/>' +
        '<path d="M 54 -10 C 86 28, 126 56, 188 64" stroke="#E8C98A" stroke-width="1.20" stroke-opacity="0.36"/>' +
        '<path d="M 70 -10 C 98 22, 136 46, 188 50" stroke="#D6B26E" stroke-width="1.10" stroke-opacity="0.30"/>' +
        '<path d="M 16 -6 C 54 44, 102 84, 186 98" stroke="#D6B26E" stroke-width="0.65" stroke-opacity="0.22"/>' +
        '<path d="M 26 -8 C 62 39, 108 76, 186 88" stroke="#E8C98A" stroke-width="0.60" stroke-opacity="0.19"/>' +
        '<path d="M 84 -10 C 110 18, 144 38, 188 40" stroke="#D6B26E" stroke-width="0.60" stroke-opacity="0.18"/>' +
        '<path d="M 98 -10 C 122 14, 152 30, 188 30" stroke="#E8C98A" stroke-width="0.55" stroke-opacity="0.16"/>' +
        '<path d="M 112 -10 C 134 10, 160 22, 188 22" stroke="#D6B26E" stroke-width="0.55" stroke-opacity="0.14"/>' +
        '<path d="M 6 -4 C 46 50, 96 92, 186 110" stroke="#D6B26E" stroke-width="0.55" stroke-opacity="0.13"/>' +
        '<path d="M -2 0 C 38 56, 90 102, 186 122" stroke="#E8C98A" stroke-width="0.50" stroke-opacity="0.10"/>' +
      '</svg>'
    );
  }

  function renderSanqixianColophonMark() {
    // Minimal 14x10 signature 3+7 silk-string hairline colophon mark (3 primary + 7 harmonic angled silk lines)
    return (
      '<svg class="sqx-colophon-mark" viewBox="0 0 14 10" width="14" height="10" fill="none" aria-hidden="true" style="width:14px;height:10px;display:inline-block;vertical-align:-1px;flex-shrink:0;">' +
        '<line x1="0.8" y1="8.8" x2="4.4" y2="1.2" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" stroke-opacity="0.95"/>' +
        '<line x1="2.3" y1="8.8" x2="5.9" y2="1.2" stroke="currentColor" stroke-width="0.98" stroke-linecap="round" stroke-opacity="0.88"/>' +
        '<line x1="3.8" y1="8.8" x2="7.4" y2="1.2" stroke="currentColor" stroke-width="0.92" stroke-linecap="round" stroke-opacity="0.80"/>' +
        '<line x1="5.3" y1="8.8" x2="8.4" y2="1.4" stroke="currentColor" stroke-width="0.48" stroke-linecap="round" stroke-opacity="0.62"/>' +
        '<line x1="6.4" y1="8.8" x2="9.4" y2="1.4" stroke="currentColor" stroke-width="0.46" stroke-linecap="round" stroke-opacity="0.56"/>' +
        '<line x1="7.5" y1="8.8" x2="10.4" y2="1.4" stroke="currentColor" stroke-width="0.44" stroke-linecap="round" stroke-opacity="0.50"/>' +
        '<line x1="8.6" y1="8.8" x2="11.4" y2="1.4" stroke="currentColor" stroke-width="0.42" stroke-linecap="round" stroke-opacity="0.45"/>' +
        '<line x1="9.7" y1="8.8" x2="12.3" y2="1.6" stroke="currentColor" stroke-width="0.40" stroke-linecap="round" stroke-opacity="0.40"/>' +
        '<line x1="10.8" y1="8.8" x2="13.1" y2="1.8" stroke="currentColor" stroke-width="0.38" stroke-linecap="round" stroke-opacity="0.35"/>' +
        '<line x1="11.9" y1="8.8" x2="13.7" y2="2.2" stroke="currentColor" stroke-width="0.36" stroke-linecap="round" stroke-opacity="0.30"/>' +
      '</svg>'
    );
  }

  function renderBrandColophon(cls) {
    return (
      '<span class="' + cls + '" style="display:inline-flex;align-items:center;gap:4px;">' +
        renderSanqixianColophonMark() +
        '<span>三七弦</span>' +
      '</span>'
    );
  }

  function normalizeAspectRatioCss(raw) {
    if (raw === '1/1') return { css: '1 / 1', key: '1/1' };
    if (raw === '5/6') return { css: '5 / 6', key: '5/6' };
    if (raw === '4/5') return { css: '4 / 5', key: '4/5' };
    return { css: '3 / 4', key: '3/4' };
  }

  function renderEditorialIvoryCover(post, ctx) {
    var issueTag = ISSUE_BADGE_MAP[String(post.category || '').toLowerCase()] || '架构精读';
    var points = extractKeyPoints(post);
    var metricText = ctx.metricClean || issueTag;
    var pointsHtml = points.map(function (pt, idx) {
      return (
        '<li class="sqx-ed-pt">' +
          '<span class="sqx-ed-num">0' + (idx + 1) + '</span>' +
          '<span class="sqx-ed-txt">' + esc(pt) + '</span>' +
        '</li>'
      );
    }).join('');

    return (
      '<div class="sqx-xhs-poster is-arch-editorial-ivory" data-archetype="editorial-ivory" data-lab="' + esc(ctx.labKey) + '" data-ratio="' + ctx.ratioKey + '" style="' + ctx.varStyle + '">' +
        '<div class="sqx-ed-rule" aria-hidden="true"></div>' +
        '<div class="sqx-xhs-poster-top">' +
          '<div class="sqx-ed-mast">' +
            '<span class="sqx-xhs-kicker">' + esc(ctx.kicker) + '</span>' +
            '<span class="sqx-ed-issue">' + esc(issueTag) + '</span>' +
          '</div>' +
          '<span class="sqx-xhs-slides-pill">' + ctx.slideCount + ' 页</span>' +
        '</div>' +
        '<div class="sqx-xhs-poster-mid sqx-ed-mid">' +
          '<div class="sqx-xhs-headline sqx-ed-headline">' + ctx.headlineHtml + '</div>' +
          '<div class="sqx-ed-hi-wrap"><span class="sqx-ed-hi-bar">' + esc(metricText) + '</span></div>' +
          '<ol class="sqx-ed-points">' + pointsHtml + '</ol>' +
        '</div>' +
        '<div class="sqx-xhs-poster-foot sqx-ed-foot">' +
          '<span class="sqx-xhs-sub">' + esc(ctx.authorRole || ctx.subClean) + '</span>' +
          renderBrandColophon('sqx-xhs-brand-dot') +
        '</div>' +
      '</div>'
    );
  }

  function renderMetricDuelCover(post, ctx) {
    var rows = extractCompareRows(post);
    var heroDelta = (rows[0] && rows[0].delta) || ctx.metricClean || '实测对照';
    // Prefer a punchy hero metric when coverMetric is concise and quantitative
    if (ctx.metricClean && ctx.metricClean.length <= 15 && /[\d%×$→]/.test(ctx.metricClean)) {
      heroDelta = ctx.metricClean;
    }
    var rowsHtml = rows.map(function (r) {
      return (
        '<div class="sqx-md-row">' +
          '<div class="sqx-md-row-top">' +
            '<span class="sqx-md-lbl">' + esc(r.label) + '</span>' +
            (r.delta ? '<span class="sqx-md-delta">' + esc(r.delta) + '</span>' : '') +
          '</div>' +
          '<div class="sqx-md-pair">' +
            '<span class="sqx-md-val is-before">' + esc(r.before || '基线') + '</span>' +
            '<span class="sqx-md-arr" aria-hidden="true">→</span>' +
            '<span class="sqx-md-val is-after">' + esc(r.after || '优化') + '</span>' +
          '</div>' +
          '<div class="sqx-md-dual-tracks" aria-hidden="true">' +
            '<span class="sqx-md-track"><i class="sqx-md-fill is-before" style="width:' + r.beforePct + '%"></i></span>' +
            '<span class="sqx-md-track"><i class="sqx-md-fill is-after" style="width:' + r.afterPct + '%"></i></span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="sqx-xhs-poster is-arch-metric-duel" data-archetype="metric-duel" data-lab="' + esc(ctx.labKey) + '" data-ratio="' + ctx.ratioKey + '" style="' + ctx.varStyle + '">' +
        '<div class="sqx-xhs-poster-top">' +
          '<span class="sqx-xhs-kicker">' + esc(ctx.kicker) + '</span>' +
          '<span class="sqx-xhs-slides-pill">' + ctx.slideCount + ' 页</span>' +
        '</div>' +
        '<div class="sqx-xhs-poster-mid sqx-md-mid">' +
          '<div class="sqx-md-hero">' +
            '<div class="sqx-md-kpi">' + esc(heroDelta) + '</div>' +
            '<div class="sqx-xhs-headline sqx-md-subhead">' + esc(ctx.headlineSingle) + '</div>' +
          '</div>' +
          '<div class="sqx-md-table">' + rowsHtml + '</div>' +
        '</div>' +
        '<div class="sqx-xhs-poster-foot sqx-md-foot">' +
          '<span class="sqx-xhs-sub">' + esc(ctx.subClean) + '</span>' +
          renderBrandColophon('sqx-xhs-brand-dot') +
        '</div>' +
      '</div>'
    );
  }

  function renderCodePlateCover(post, ctx) {
    var maxLines = (ctx && ctx.ratioKey === 'square') ? 4 : 5;
    var snip = extractCodeSnippet(post, maxLines);
    var linesHtml = snip.lines.map(function (ln, idx) {
      var isHl = idx === snip.highlightLine;
      var lnNum = String((snip.lineOffset || 1) + idx).padStart(2, '0');
      return (
        '<div class="sqx-cp-line' + (isHl ? ' is-hl' : '') + '">' +
          '<span class="sqx-cp-ln">' + lnNum + '</span>' +
          '<code class="sqx-cp-code">' + highlightCodeLine(ln) + '</code>' +
        '</div>'
      );
    }).join('');

    return (
      '<div class="sqx-xhs-poster is-arch-code-plate" data-archetype="code-plate" data-lab="' + esc(ctx.labKey) + '" data-ratio="' + ctx.ratioKey + '" style="' + ctx.varStyle + '">' +
        '<div class="sqx-cp-chrome">' +
          '<span class="sqx-cp-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '<span class="sqx-cp-file">' + esc(snip.filename) + '</span>' +
          '<span class="sqx-xhs-slides-pill">' + ctx.slideCount + ' 页</span>' +
        '</div>' +
        '<div class="sqx-xhs-poster-mid sqx-cp-mid">' +
          '<div class="sqx-cp-head">' +
            '<span class="sqx-xhs-kicker">' + esc(ctx.kicker) + '</span>' +
            '<div class="sqx-xhs-headline sqx-cp-title">' + esc(ctx.headlineSingle) + '</div>' +
          '</div>' +
          '<div class="sqx-cp-editor">' + linesHtml + '</div>' +
        '</div>' +
        '<div class="sqx-xhs-poster-foot sqx-cp-foot">' +
          '<span class="sqx-cp-lang">' + esc(snip.lang) + (ctx.metricClean ? ' · ' + esc(ctx.metricClean) : '') + '</span>' +
          renderBrandColophon('sqx-xhs-brand-dot') +
        '</div>' +
      '</div>'
    );
  }

  function renderObsidianSilkCover(post, ctx) {
    var kps = extractKeyPoints(post);
    var heroKpi = ctx.metricClean || cleanNoTex(post.coverHeadline || post.title || '').slice(0, 14);
    var insight = kps[0] || ctx.subClean || '核心架构第一性原理拆解';

    return (
      '<div class="sqx-xhs-poster is-arch-obsidian-silk" data-archetype="obsidian-silk" data-lab="' + esc(ctx.labKey) + '" data-ratio="' + ctx.ratioKey + '" style="' + ctx.varStyle + '">' +
        renderSilkMotifSvg() +
        '<div class="sqx-xhs-poster-top">' +
          '<span class="sqx-xhs-kicker">' + esc(ctx.kicker) + '</span>' +
          '<span class="sqx-xhs-slides-pill">' + ctx.slideCount + ' 页</span>' +
        '</div>' +
        '<div class="sqx-xhs-poster-mid sqx-os-mid">' +
          '<div class="sqx-os-kpi">' + esc(heroKpi) + '</div>' +
          '<div class="sqx-xhs-headline sqx-os-headline">' + ctx.headlineHtml + '</div>' +
          '<div class="sqx-os-callout">' + esc(insight) + '</div>' +
        '</div>' +
        '<div class="sqx-xhs-poster-foot sqx-os-foot">' +
          '<span class="sqx-xhs-sub">' + esc(ctx.subClean) + '</span>' +
          renderBrandColophon('sqx-xhs-brand-dot') +
        '</div>' +
      '</div>'
    );
  }

  function renderArchBlueprintCover(post, ctx) {
    var nodes = extractArchNodes(post);
    var isGrid = nodes.length >= 4;
    var nodesHtml = nodes.map(function (n, idx) {
      var arrow = '';
      if (!isGrid && idx < nodes.length - 1) {
        arrow = '<span class="sqx-bp-arrow" aria-hidden="true">↓</span>';
      }
      return (
        '<div class="sqx-bp-node' + (n.active ? ' is-active' : '') + '">' +
          '<span class="sqx-bp-idx">0' + (idx + 1) + '</span>' +
          '<div class="sqx-bp-meta">' +
            '<span class="sqx-bp-name">' + esc(n.name) + '</span>' +
            (n.sub ? '<span class="sqx-bp-sub">' + esc(n.sub) + '</span>' : '') +
          '</div>' +
        '</div>' +
        arrow
      );
    }).join('');

    return (
      '<div class="sqx-xhs-poster is-arch-arch-blueprint" data-archetype="arch-blueprint" data-lab="' + esc(ctx.labKey) + '" data-ratio="' + ctx.ratioKey + '" style="' + ctx.varStyle + '">' +
        '<div class="sqx-xhs-poster-top">' +
          '<span class="sqx-xhs-kicker">' + esc(ctx.kicker) + '</span>' +
          '<span class="sqx-xhs-slides-pill">' + ctx.slideCount + ' 页</span>' +
        '</div>' +
        '<div class="sqx-xhs-poster-mid sqx-bp-mid">' +
          '<div class="sqx-xhs-headline sqx-bp-title">' + esc(ctx.headlineSingle) + '</div>' +
          '<div class="sqx-bp-flow' + (isGrid ? ' is-grid' : ' is-stack') + '">' + nodesHtml + '</div>' +
        '</div>' +
        '<div class="sqx-xhs-poster-foot sqx-bp-foot">' +
          '<span class="sqx-xhs-sub">' + esc(ctx.metricClean || ctx.subClean) + '</span>' +
          renderBrandColophon('sqx-xhs-brand-dot') +
        '</div>' +
      '</div>'
    );
  }

  function renderInterviewDossierCover(post, ctx) {
    var dossier = extractDossierMeta(post);
    var bulletsHtml = dossier.bullets.map(function (b, idx) {
      return (
        '<li class="sqx-id-item">' +
          '<span class="sqx-id-idx">0' + (idx + 1) + '</span>' +
          '<span class="sqx-id-txt">' + esc(b) + '</span>' +
        '</li>'
      );
    }).join('');

    var dotsHtml = '';
    for (var d = 1; d <= 5; d++) {
      dotsHtml += '<i class="sqx-id-dot' + (d <= dossier.difficulty ? ' is-on' : '') + '"></i>';
    }

    return (
      '<div class="sqx-xhs-poster is-arch-interview-dossier" data-archetype="interview-dossier" data-palette="cinnabar" data-lab="' + esc(ctx.labKey) + '" data-ratio="' + ctx.ratioKey + '" style="' + ctx.varStyle + '">' +
        '<div class="sqx-xhs-poster-top">' +
          '<span class="sqx-xhs-kicker">' + esc(ctx.kicker) + '</span>' +
          '<div class="sqx-id-top-r">' +
            '<span class="sqx-id-stamp">' + esc(dossier.stamp) + '</span>' +
            '<span class="sqx-xhs-slides-pill">' + ctx.slideCount + ' 页</span>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-xhs-poster-mid sqx-id-mid">' +
          '<div class="sqx-xhs-headline sqx-id-headline">' + ctx.headlineHtml + '</div>' +
          '<ol class="sqx-id-list">' + bulletsHtml + '</ol>' +
        '</div>' +
        '<div class="sqx-xhs-poster-foot sqx-id-foot" style="border-top-color:var(--n-gold-hairline, rgba(169, 130, 60, 0.26));">' +
          '<span class="sqx-id-meter" aria-label="难度 ' + dossier.difficulty + ' / 5">' +
            '<span class="sqx-id-meter-lbl">难度</span>' +
            '<span class="sqx-id-dots" aria-hidden="true">' + dotsHtml + '</span>' +
          '</span>' +
          renderBrandColophon('sqx-xhs-brand-dot') +
        '</div>' +
      '</div>'
    );
  }

  function renderCoverCard(post) {
    var p = post || {};
    var arch = resolveCoverArchetype(p);
    var lab = (p.lab && p.lab.id) ? p.lab : detectPostLab(p);
    var ink = arch === 'interview-dossier' ? DOSSIER_CINNABAR_INK : resolveInkAccent(p);
    var ratioSpec = normalizeAspectRatioCss(p.aspectRatio);
    var headlineClean = cleanNoTex(p.coverHeadline || p.title || '深度技术笔记');
    var headlineSingle = headlineClean.replace(/\s*\n\s*/g, ' · ');
    var headlineHtml = esc(headlineClean).replace(/\n/g, '<br>');
    var slideCount = (Array.isArray(p.slides) && p.slides.length) ? p.slides.length : 3;
    var kicker = formatCoverKicker(p);
    var metricClean = cleanNoTex(p.coverMetric || '').trim();
    var subClean = cleanNoTex(p.coverSub || '').trim() || cleanNoTex(p.categoryLabel || '三七弦笔记');
    var authorRole = cleanNoTex((p.author && p.author.role) || '').trim();

    var goldLight = DOSSIER_CINNABAR_INK.gold;
    var goldDark = DOSSIER_CINNABAR_INK.goldDark;
    var goldSoft = DOSSIER_CINNABAR_INK.goldSoft;

    var ctx = {
      arch: arch,
      labKey: lab ? lab.id : 'general',
      ink: ink,
      ratioKey: ratioSpec.key,
      varStyle:
        'aspect-ratio:' + ratioSpec.css +
        ';--cv-accent:' + ink.hex +
        ';--cv-accent-ink:' + ink.ink +
        ';--cv-accent-dark:' + ink.dark +
        ';--cv-accent-soft:' + ink.soft +
        ';--cv-gold:' + goldLight +
        ';--cv-gold-dark:' + goldDark +
        ';--cv-gold-soft:' + goldSoft + ';',
      headlineHtml: headlineHtml,
      headlineSingle: headlineSingle,
      slideCount: slideCount,
      kicker: kicker,
      metricClean: metricClean,
      subClean: subClean,
      authorRole: authorRole
    };

    if (arch === 'editorial-ivory') return renderEditorialIvoryCover(p, ctx);
    if (arch === 'metric-duel') return renderMetricDuelCover(p, ctx);
    if (arch === 'code-plate') return renderCodePlateCover(p, ctx);
    if (arch === 'obsidian-silk') return renderObsidianSilkCover(p, ctx);
    if (arch === 'arch-blueprint') return renderArchBlueprintCover(p, ctx);
    return renderInterviewDossierCover(p, ctx);
  }

  function renderSlideCenterpiece(slide, post, arch, idx) {
    var sl = slide || {};
    // 1. Formula Plate (explicit slide equation)
    if (sl.formula) {
      return (
        '<div class="sqx-slide-formula-plate">' +
          '<span class="sqx-slide-plate-tag">CORE EQUATION</span>' +
          '<div class="sqx-slide-formula">' + esc(cleanNoTex(sl.formula)) + '</div>' +
        '</div>'
      );
    }

    // 2. Code Plate preview on slide 0 for code-plate posts
    if (arch === 'code-plate' && idx === 0) {
      var snip = extractCodeSnippet(post, 5);
      return (
        '<div class="sqx-slide-code-plate">' +
          '<div class="sqx-slide-code-head">' +
            '<span class="sqx-cp-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
            '<span class="sqx-cp-file">' + esc(snip.filename) + '</span>' +
          '</div>' +
          '<div class="sqx-slide-code-body">' +
            snip.lines.map(function (ln, li) {
              var lnNum = String((snip.lineOffset || 1) + li).padStart(2, '0');
              return (
                '<div class="sqx-cp-line' + (li === snip.highlightLine ? ' is-hl' : '') + '">' +
                  '<span class="sqx-cp-ln">' + lnNum + '</span>' +
                  '<code class="sqx-cp-code">' + highlightCodeLine(ln) + '</code>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      );
    }

    // 3. Real Comparison Grid when slide is compare-bars or metric-duel
    if (sl.visualType === 'compare-bars' || (arch === 'metric-duel' && idx === 0)) {
      var rows = extractCompareRows(post).slice(0, 3);
      if (rows.length >= 2) {
        return (
          '<div class="sqx-slide-compare-grid">' +
            rows.map(function (r) {
              return (
                '<div class="sqx-sc-row">' +
                  '<div class="sqx-sc-top">' +
                    '<span class="sqx-sc-lbl">' + esc(r.label) + '</span>' +
                    '<span class="sqx-sc-vals">' +
                      '<em class="sqx-sc-before">' + esc(r.before || '基线') + '</em>' +
                      '<span class="sqx-sc-arr">→</span>' +
                      '<strong class="sqx-sc-after">' + esc(r.after || '优化') + '</strong>' +
                    '</span>' +
                  '</div>' +
                  '<div class="sqx-sc-track">' +
                    '<i class="sqx-sc-bar" style="width:' + r.afterPct + '%"></i>' +
                  '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>'
        );
      }
    }

    // 4. Real Micro Architecture Flow when slide is flow-mini or arch-blueprint
    if (sl.visualType === 'flow-mini' || (arch === 'arch-blueprint' && idx === 0)) {
      var nodes = extractArchNodes(post).slice(0, 4);
      if (nodes.length >= 2) {
        return (
          '<div class="sqx-slide-flow-strip">' +
            nodes.map(function (n, ni) {
              return (
                '<div class="sqx-sf-node' + (n.active ? ' is-active' : '') + '">' +
                  '<span class="sqx-sf-name">' + esc(n.name) + '</span>' +
                  (n.sub ? '<span class="sqx-sf-sub">' + esc(n.sub) + '</span>' : '') +
                '</div>' +
                (ni < nodes.length - 1 ? '<span class="sqx-sf-arrow" aria-hidden="true">→</span>' : '')
              );
            }).join('') +
          '</div>'
        );
      }
    }

    return '';
  }

  function renderCarouselSlide(slide, post, slideIdx) {
    var sl = slide || {};
    var p = post || {};
    var idx = Number.isFinite(Number(slideIdx)) ? Math.max(0, Math.floor(Number(slideIdx))) : 0;
    var total = (Array.isArray(p.slides) && p.slides.length) ? p.slides.length : 3;
    var arch = resolveCoverArchetype(p);
    var lab = (p.lab && p.lab.id) ? p.lab : detectPostLab(p);
    var ink = arch === 'interview-dossier' ? DOSSIER_CINNABAR_INK : resolveInkAccent(p);
    var pts = Array.isArray(sl.points) ? sl.points : [];
    var centerpieceHtml = renderSlideCenterpiece(sl, p, arch, idx);

    var pointsHtml = pts.map(function (pt, pi) {
      return (
        '<li class="sqx-slide-point">' +
          '<span class="sqx-slide-bullet">0' + (pi + 1) + '</span>' +
          '<span class="sqx-slide-pt-text">' + esc(cleanNoTex(pt)) + '</span>' +
        '</li>'
      );
    }).join('');

    var varStyle =
      '--sl-accent:' + ink.hex +
      ';--sl-accent-ink:' + ink.ink +
      ';--sl-accent-dark:' + ink.dark +
      ';--sl-accent-soft:' + ink.soft +
      ';--sl-gold:' + DOSSIER_CINNABAR_INK.gold +
      ';--sl-gold-dark:' + DOSSIER_CINNABAR_INK.goldDark + ';';

    return (
      '<article class="sqx-xhs-slide is-arch-' + esc(arch) + '" data-slide-idx="' + idx + '" data-archetype="' + esc(arch) + '"' + (arch === 'interview-dossier' ? ' data-palette="cinnabar"' : '') + ' data-lab="' + esc(lab ? lab.id : 'general') + '" style="' + varStyle + '">' +
        (arch === 'obsidian-silk' ? renderSilkMotifSvg() : '') +
        '<div class="sqx-slide-head">' +
          '<span class="sqx-slide-kicker">' + esc(cleanNoTex(sl.kicker || ('SLIDE 0' + (idx + 1)))) + '</span>' +
          '<span class="sqx-slide-page">' + String(idx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') + '</span>' +
        '</div>' +
        '<div class="sqx-slide-titles">' +
          '<h4 class="sqx-slide-title">' + esc(cleanNoTex(sl.title || p.title || '')) + '</h4>' +
          (sl.headline ? '<div class="sqx-slide-headline">' + esc(cleanNoTex(sl.headline)) + '</div>' : '') +
        '</div>' +
        (sl.metric
          ? '<div class="sqx-slide-metric">' + esc(cleanNoTex(sl.metric)) + '</div>'
          : '') +
        centerpieceHtml +
        '<ol class="sqx-slide-points">' + pointsHtml + '</ol>' +
        '<div class="sqx-slide-foot">' +
          '<span class="sqx-slide-foot-title">' + esc(cleanNoTex(p.title || '三七弦深度笔记')) + '</span>' +
          renderBrandColophon('sqx-slide-foot-brand') +
        '</div>' +
      '</article>'
    );
  }

  /* -------------------- Public Export -------------------- */

  global.SQX_COMMUNITY = {
    CATEGORIES: CATEGORIES,
    LAB_FILTERS: LAB_FILTERS,
    ROLE_FILTERS: ROLE_FILTERS,
    COVER_ARCHETYPES: COVER_ARCHETYPES,
    COVER_THEMES: COVER_ARCHETYPES,
    resolveCoverArchetype: resolveCoverArchetype,
    detectPostLab: detectPostLab,
    detectPostPaths: detectPostPaths,
    detectModuleTag: detectModuleTag,
    renderSanqixianColophonMark: renderSanqixianColophonMark,
    listPosts: listPosts,
    getPost: getPost,
    toggleLike: toggleLike,
    isLiked: isLiked,
    toggleSave: toggleSave,
    isSaved: isSaved,
    toggleFollow: toggleFollow,
    isFollowing: isFollowing,
    enqueuePostToSrs: enqueuePostToSrs,
    isPostInSrs: isPostInSrs,
    getSrsBridgeItems: getSrsBridgeItems,
    addComment: addComment,
    createPost: createPost,
    renderCoverCard: renderCoverCard,
    renderCarouselSlide: renderCarouselSlide,
    getUserStats: getUserStats,
    refreshRemote: refreshRemote
  };
})(typeof window !== 'undefined' ? window : globalThis);
