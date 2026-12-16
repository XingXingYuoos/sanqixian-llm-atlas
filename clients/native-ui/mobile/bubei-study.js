/* ============================================================================
   三七弦 · 原生移动端 v2.5 · 「学习」纯净原生 iOS 首页与五模态沉浸练习
   文件路径：native-ui/mobile/bubei-study.js
   暴露契约：window.SQX_MOBILE_BUBEI = { mount(hostEl, opts) }
             -> { destroy(), refresh(), startSession(mode, count) }
   核心架构：
     1. Apple 原生三段式首页（纯净浅灰/纯白画布，黑曜石暗场光学一致）：
        - 顶栏克制日期行 + 右上角 36×36 番茄钟 / 复习日历图标按钮
        - 第一段：单行原生 iOS 四路径分段条（零基础 | 系统工程 | 算法深研 | 产品决策，无彩点）
        - 第二段：唯一核心行动卡（今日新学 / 待复习大号等宽数字 + 纯粹主按钮「开始今日练习」+ 零态收起艾宾浩斯曲线）
        - 第三段：Apple 设置风格「专项练习」单卡极细分割线列表 + 十关核心机理路径
     2. 全屏五模态沉浸学习浮层（挂载于 .sqx-m-shell，关闭态严格 visibility: hidden）
     3. 番茄钟与艾宾浩斯复习日历底抽屉
   ============================================================================ */
(function (root) {
  'use strict';

  var FALLBACK_SRS_KEY = 'sqx_bubei_srs_fallback_v1';
  var POMO_LOG_KEY = 'sqx_bubei_pomo_mins_v1';
  var SCENE_STORAGE_KEY = 'sqx_bubei_scene';
  var BOOKMARKS_KEY = 'sqx_bubei_bookmarks_v1';
  var CHOICE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var DEFAULT_SESSION_SIZE = 8;

  /* 四大气质意境画布 */
  var SCENES = [
    { id: 'ink',       label: '墨韵丝弦', isDarkHero: true },
    { id: 'mist',      label: '晨雾宣纸', isDarkHero: false },
    { id: 'paper',     label: '暖纸书房', isDarkHero: false },
    { id: 'porcelain', label: '极简精瓷', isDarkHero: false },
  ];

  /* 四大学习路径（与网页端 / 桌面端严格对齐，驱动移动端混刷权重与推荐排序） */
  var MOBILE_PATHS = [
    {
      id: 'beginner',
      short: '零基础',
      label: '零基础入门',
      hex: '#139271',
      hint: '概念直觉与真伪快判优先',
      keywords: /基础|入门|token|注意力|transformer|预训练|对齐|提示|上下文|微调/i,
      mixOrder: ['context', 'truefalse', 'context', 'mcq', 'truefalse', 'context', 'mcq', 'context'],
    },
    {
      id: 'engineer',
      short: '系统工程',
      label: '应用与系统工程',
      hex: '#3961df',
      hint: '显存心算与部署真题优先',
      keywords: /显存|kv|vllm|fp8|量化|并行|推理|吞吐|延迟|rag|agent|部署|paged|flash/i,
      mixOrder: ['calc', 'context', 'mcq', 'calc', 'truefalse', 'context', 'oral', 'mcq'],
    },
    {
      id: 'researcher',
      short: '算法深研',
      label: '算法深研与架构',
      hex: '#7048d6',
      hint: '架构语境与大厂口述优先',
      keywords: /mla|moe|rope|grpo|rlhf|dpo|swiglu|rmsnorm|attention|架构|梯度|loss|优化|scaling/i,
      mixOrder: ['context', 'oral', 'calc', 'context', 'mcq', 'oral', 'truefalse', 'calc'],
    },
    {
      id: 'product',
      short: '产品决策',
      label: 'AI 产品与决策',
      hex: '#d4881a',
      hint: '评测口径与选型真伪优先',
      keywords: /评测|基准|成本|定价|选型|多模态|推理模型|幻觉|安全|产品|场景|长上下文/i,
      mixOrder: ['truefalse', 'mcq', 'context', 'truefalse', 'mcq', 'context', 'truefalse', 'mcq'],
    },
  ];

  function getActiveRoleId() {
    var rid = 'researcher';
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getUserRole === 'function') {
        rid = root.SQX_NATIVE_DATA.getUserRole() || rid;
      } else if (root.localStorage) {
        rid = root.localStorage.getItem('sqx_native_user_role_v1') || root.localStorage.getItem('sqx_role_track') || rid;
      }
    } catch (_) {}
    var valid = MOBILE_PATHS.some(function (p) { return p.id === rid; });
    return valid ? rid : 'researcher';
  }

  function setActiveRoleId(nextId) {
    var found = MOBILE_PATHS.find(function (p) { return p.id === nextId; });
    if (!found) return;
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.setUserRole === 'function') {
        root.SQX_NATIVE_DATA.setUserRole(found.id);
      } else if (root.localStorage) {
        root.localStorage.setItem('sqx_native_user_role_v1', found.id);
        root.localStorage.setItem('sqx_role_track', found.id);
        if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
          root.dispatchEvent(new root.CustomEvent('sqx-native-role', { detail: { role: found.id } }));
        }
      }
    } catch (_) {}
  }

  function getPathMeta(roleId) {
    for (var i = 0; i < MOBILE_PATHS.length; i++) {
      if (MOBILE_PATHS[i].id === roleId) return MOBILE_PATHS[i];
    }
    return MOBILE_PATHS[2];
  }

  function scoreItemForPath(item, pathMeta) {
    if (!item || !pathMeta) return 0;
    var text = [
      item.term, item.title, item.domain, item.category, item.statement,
      item.prompt, item.question, item.modelAnchor, item.context,
    ].filter(Boolean).join(' ');
    var score = pathMeta.keywords.test(text) ? 2 : 0;
    if (pathMeta.mixOrder.indexOf(item.modality) >= 0) score += 1;
    return score;
  }

  var MODALITY_META = {
    context:   { label: '语境识词',   short: '语境识概念', sub: '一手论文例句', badgeClass: 'is-context',   hex: '#0071e3' },
    truefalse: { label: '真伪快判',   short: '真伪快判',   sub: '3秒直觉校验',  badgeClass: 'is-truefalse', hex: '#139271' },
    calc:      { label: '显存心算',   short: '显存心算',   sub: '硬账口径心算', badgeClass: 'is-calc',      hex: '#d4881a' },
    mcq:       { label: '真题四选一', short: '真题四选一', sub: '全库四选一',   badgeClass: 'is-mcq',       hex: '#3961df' },
    oral:      { label: '面经口述',   short: '面经口述',   sub: '大厂追问自检', badgeClass: 'is-oral',      hex: '#7048d6' },
  };

  var STAGE_LABELS = ['未学', '初识', '巩固', '熟练', '牢记'];
  var INTERVAL_DAYS = [0, 3, 7, 15, 30, 30];
  var FUZZY_INTERVAL_LABELS = ['12 小时后', '明日复习', '2 天后', '4 天后', '7 天后'];
  var FUZZY_INTERVAL_DAYS = [0.5, 1, 2, 4, 7];

  var STAGE_SHORT_TITLES = {
    j1:  '什么是大模型',
    j2:  'Transformer 核心',
    j3:  '预训练规模律',
    j4:  '提示与上下文',
    j5:  '后训练对齐',
    j6:  '多模态架构',
    j7:  '推理模型演进',
    j8:  '开放权重 MoE',
    j9:  '推理显存算账',
    j10: '智能体工程',
    '01': '什么是大模型',
    '02': 'Transformer 核心',
    '03': '预训练规模律',
    '04': '提示与上下文',
    '05': '后训练对齐',
    '06': '多模态架构',
    '07': '推理模型演进',
    '08': '开放权重 MoE',
    '09': '推理显存算账',
    '10': '智能体工程',
  };

  var STAGE_MODEL_TAGS = {
    j1:  'GPT-3',
    j2:  'Transformer',
    j3:  'Chinchilla',
    j4:  'GPT-4',
    j5:  'Claude 3.5',
    j6:  'Gemini 2.5',
    j7:  'o1 / R1',
    j8:  'DeepSeek-V3',
    j9:  'vLLM / FP8',
    j10: 'MCP / Agent',
    '01': 'GPT-3',
    '02': 'Transformer',
    '03': 'Chinchilla',
    '04': 'GPT-4',
    '05': 'Claude 3.5',
    '06': 'Gemini 2.5',
    '07': 'o1 / R1',
    '08': 'DeepSeek-V3',
    '09': 'vLLM / FP8',
    '10': 'MCP / Agent',
  };

  /* 12 篇大模型里程碑论文经典铭文（轻点柔和轮换） */
  var CLASSIC_EPIGRAPHS = [
    {
      text: '完全摆脱循环与卷积，仅靠自注意力即可同时捕获全局依赖与极致并行度。',
      author: 'Vaswani et al. · Attention Is All You Need (2017)',
    },
    {
      text: '语言模型性能随算力、参数与数据呈平滑幂律提升，使前沿研发首次成为可外推的工程学。',
      author: 'Kaplan et al. · Scaling Laws for Neural Language Models (2020)',
    },
    {
      text: '以复数平面旋转编码相对位置，使内积天然仅取决于词元距离，兼顾外推与线性表达。',
      author: 'Jianlin Su et al. · RoFormer / RoPE (2021)',
    },
    {
      text: '在固定算力预算下，模型参数量与训练词元数应近乎等比例同步扩张。',
      author: 'Hoffmann et al. · Chinchilla Scaling Laws (2022)',
    },
    {
      text: '真正的加速并非削减浮点计算，而是正面破解片上 SRAM 与高带宽显存之间的 IO 墙。',
      author: 'Tri Dao et al. · FlashAttention (NeurIPS 2022)',
    },
    {
      text: '像操作系统管理虚拟内存一样分页编排键值缓存，长序列外部碎片随之清零。',
      author: 'Woosuk Kwon et al. · vLLM / PagedAttention (SOSP 2023)',
    },
    {
      text: '让多组查询头共享同一份键值投影，在几乎无损表达力的前提下成倍抬升解码算术强度。',
      author: 'Ainslie et al. · GQA: Grouped-Query Attention (EMNLP 2023)',
    },
    {
      text: '在低秩潜空间里缓存历史，在解耦通道里旋转位置——多头表达力与极致显存可以兼得。',
      author: 'DeepSeek-AI · DeepSeek-V2 / MLA Technical Report (2024)',
    },
    {
      text: '真正的架构突破，往往发生在显存带宽与计算密度的交界处——而非单纯堆叠参数。',
      author: 'DeepSeek-AI · DeepSeek-V3 FP8 & Aux-Loss-Free MoE (2024)',
    },
    {
      text: '去除独立的价值网络、在组内直接计算相对优势，让可验证强化学习推理规模化成为现实。',
      author: 'DeepSeek-AI · DeepSeek-R1 / GRPO Technical Report (2025)',
    },
    {
      text: '用恒定状态的门控线性记忆承担四分之三层数，以少量全注意力锚定精确召回。',
      author: 'Yang et al. · Gated DeltaNet & Hybrid Linear Attention (2025)',
    },
    {
      text: '推理阶段的性能瓶颈几乎从来不在算力峰值，而在每生成一个词元必须搬运的字节数。',
      author: '三七弦 · Roofline 与 KV Cache 显存账本',
    },
  ];

  /* 内置精研知识锚点与面试高频辨析兜底表（补齐语境卡四层深度） */
  var CONCEPT_INSIGHT_RULES = [
    {
      re: /\bMLA\b|多头潜在注意力|潜在注意力/i,
      paperCitation: 'DeepSeek-AI · DeepSeek-V2 (2024) §2.1 & DeepSeek-V3 Technical Report',
      comparisonFact: 'DeepSeek-V3 61 层全用 MLA，128K 单路 KV 仅 8.58 GiB（68.6 KiB/tok），较同规模标准 MHA 压减 >93%。',
      interviewPitfall: '高频追问：若不对 RoPE 解耦，旋转矩阵 Rₘ 夹在 W_UQ 与 W_UK 之间会破坏结合律，直接击穿推理期矩阵吸收。',
    },
    {
      re: /\bGQA\b|分组查询注意力/i,
      paperCitation: 'Ainslie et al. · GQA: Training Generalized Multi-Query Transformer (EMNLP 2023)',
      comparisonFact: 'Llama-3.1-70B 以 64Q/8KV（8× 分组）将单 token KV 降至 320 KiB，Decode 算术强度同步抬升 8 倍。',
      interviewPitfall: '高频误区：GQA 并不减少 Prefill 阶段的 Q·Kᵀ 浮点计算量（仍由 n_q 决定），它压缩的是 KV 显存与 Decode 访存带宽。',
    },
    {
      re: /\bRoPE\b|旋转位置编码|iRoPE|YaRN/i,
      paperCitation: 'Su et al. · RoFormer (2021) / Peng et al. · YaRN (ICLR 2024)',
      comparisonFact: 'Llama-3.1 将 rope_theta 从 10,000 抬升至 500,000，Qwen2.5 进一步扩至 1,000,000 支撑 128K 原生窗口。',
      interviewPitfall: '高频踩坑：HuggingFace 的半切配对（rotate_half）与原论文相邻交错配对权重布局不同，未重排权重不可混用。',
    },
    {
      re: /\bGRPO\b|组相对策略优化|RLVR|可验证奖励/i,
      paperCitation: 'Shao et al. · DeepSeekMath (2024) & DeepSeek-R1 Technical Report (2025)',
      comparisonFact: '省去与策略模型同规模的 Critic 网络，训练显存近乎减半，DeepSeek-R1 在 AIME 2024 跃升至 79.8%。',
      interviewPitfall: '高频追问：同组 G 条轨迹全对或全错时组内标准差为 0，产生零策略梯度，需配合动态重采样过滤（如 DAPO）。',
    },
    {
      re: /FlashAttention|分块融合注意力|Online Softmax/i,
      paperCitation: 'Tri Dao et al. · FlashAttention (NeurIPS 2022) & FlashAttention-2 (ICLR 2024)',
      comparisonFact: '避免将 N×N 注意力矩阵写回 HBM，显存复杂度由 O(N²) 降至 O(N)，长序列提速 2–4× 且数学严格精确。',
      interviewPitfall: '高频辨析：FlashAttention 不是稀疏或低秩近似，它依靠分块 Online Softmax 重缩放实现与标准注意力严格等价。',
    },
    {
      re: /PagedAttention|分页注意力|分页键值/i,
      paperCitation: 'Woosuk Kwon et al. · Efficient Memory Management for LLM Serving with PagedAttention (SOSP 2023)',
      comparisonFact: '消除连续预留分配导致的 60%+ 显存碎片，KV 显存利用率提升至 >96%，并原生支持共享前缀写时复制。',
      interviewPitfall: '高频追问：PagedAttention 清零的是外部碎片，内部碎片仅存在于每条序列最后一个物理块（平均半块大小）。',
    },
    {
      re: /DeltaNet|KDA|混合线性|线性注意力/i,
      paperCitation: 'Yang et al. · Gated Delta Networks (ICLR 2025) / Qwen3-Next & Kimi Linear Config',
      comparisonFact: 'Qwen3-Next（80B-A3B）以 36 层 Gated DeltaNet + 12 层全注意力，将单字 KV 缓存压低至 24 KiB/tok。',
      interviewPitfall: '高频辨析：纯线性状态难以精确复述长文中的孤立键值（Needle Retrieval），必须以 3:1 左右比例保留全局全注意力锚点。',
    },
    {
      re: /MoE|混合专家|稀疏专家/i,
      paperCitation: 'DeepSeekMoE (2024) & DeepSeek-V3 Auxiliary-Loss-Free Load Balancing (2024)',
      comparisonFact: 'DeepSeek-V3 总参 671B、单 token 仅激活 37B（约 5.5%），以约 1/18 的单步算力换取超大知识容量。',
      interviewPitfall: '高频误区：部署 MoE 仍需为 671B 全量权重准备显存，且高并发大 Batch 下不同 token 命中专家并集迅速膨胀。',
    },
    {
      re: /FP8|量化|W8A8|W4A16|KV 量化/i,
      paperCitation: 'DeepSeek-V3 Technical Report §3.3 (2024) / NVIDIA Hopper FP8 Whitepaper',
      comparisonFact: 'BF16 → FP8 将权重与 KV 体积双双减半，在 H100 上同时解锁 1,979 TFLOPS 原生 FP8 Tensor Core 翻倍算力。',
      interviewPitfall: '高频辨析：H100 无原生 INT4 算力，高并发计算受限区 W4A16 反量化开销反可能慢于原生 W8A8 FP8。',
    },
    {
      re: /RMSNorm|SwiGLU|Pre-Norm/i,
      paperCitation: 'Zhang & Sennrich · RMSNorm (NeurIPS 2019) / Shazeer · GLU Variants (2020)',
      comparisonFact: 'RMSNorm 省去均值中心化与偏置项，归一化内核提速 10%–40%；SwiGLU 以 3 矩阵门控显著提升收敛精度。',
      interviewPitfall: '高频追问：SwiGLU 有 Gate/Up/Down 三个投影矩阵，为与传统 4d 隐层 MLP 保持参数量对齐，中间维常设为 8d/3。',
    },
    {
      re: /Prefill|Decode|预填充|PD 分离|连续批处理/i,
      paperCitation: 'Zhong et al. · DistServe (OSDI 2024) / Orca Continuous Batching (OSDI 2022)',
      comparisonFact: 'Prefill 属算力受限（主导 TTFT），Decode 属带宽受限（主导 TPOT）；PD 分离可大幅削减长短混部尾延迟尖刺。',
      interviewPitfall: '高频追问：Chunked Prefill 能缓解同机混部阻塞，但超长上下文高并发下仍需 PD 分离配合高速互联异步传 KV。',
    },
    {
      re: /投机解码|MTP|多词元预测/i,
      paperCitation: 'Leviathan et al. · Speculative Decoding (ICML 2023) / DeepSeek-V3 MTP §2.2',
      comparisonFact: '利用 Decode 阶段剩余算力单次并行验证 K 个草稿词元，在低并发带宽受限区实现 1.8×–2.5× 无损提速。',
      interviewPitfall: '高频辨析：拒绝采样保证输出分布与原模型严格数学一致，但高并发已进入算力受限区时投机解码收益会急剧收窄。',
    },
    {
      re: /前缀缓存|Prefix/i,
      paperCitation: 'Zheng et al. · SGLang RadixAttention (NeurIPS 2024) / vLLM Automatic Prefix Caching',
      comparisonFact: '多轮对话与长 System Prompt 场景下，命中前缀缓存可将首字延迟 TTFT 压缩 70%–90%。',
      interviewPitfall: '高频踩坑：在 20K 系统提示首行插入秒级时间戳会破坏块哈希链，令后续全部块缓存命中率瞬间归零。',
    },
    {
      re: /DPO|RLHF|PPO|对齐|SFT/i,
      paperCitation: 'Ouyang et al. · InstructGPT (2022) / Rafailov et al. · DPO (NeurIPS 2023)',
      comparisonFact: 'DPO 用闭式偏好损失替代独立奖励模型与 PPO 采样循环，训练显存降低 ~50%，适合中小团队快速迭代对齐。',
      interviewPitfall: '高频误区：DPO 仍需参考模型 π_ref 计算 KL 隐式约束，且纯离线 DPO 易受分布偏移影响，前沿常采用在线迭代变体。',
    },
    {
      re: /规模定律|Scaling|Chinchilla|过训练/i,
      paperCitation: 'Kaplan et al. (2020) / Hoffmann et al. · Chinchilla (NeurIPS 2022)',
      comparisonFact: 'Chinchilla 算力最优点约 D ≈ 20N，而 Llama-3 8B 刻意过训练至 15T tokens（~1,875N）以压低长期推理成本。',
      interviewPitfall: '高频辨析：Chinchilla 只最小化单次训练 FLOPs；若算上千亿次线上推理总成本，应将小模型大幅过训练。',
    },
    {
      re: /RAG|检索增强|Agent|MCP|函数调用|工具/i,
      paperCitation: 'Lewis et al. · RAG (NeurIPS 2020) / Anthropic Model Context Protocol Spec (2024–2026)',
      comparisonFact: 'BM25 + 稠密向量混合召回叠加交叉编码器精排，在专有术语与报错码检索中召回率显著领先纯向量检索。',
      interviewPitfall: '高频红线：模型本身无法自证安全，凡涉及不可逆写入或资金操作，必须在宿主编排层落最小权限与强校验门禁。',
    },
    {
      re: /BPE|分词|词元|Tokenizer/i,
      paperCitation: 'Sennrich et al. · Byte-Pair Encoding (ACL 2016) / Tiktoken & SentencePiece Spec',
      comparisonFact: '现代双语词表扩至 128K–152K 后，中文压缩率从 ~0.5 字/token 提升至 ~1.5 字/token，等效推理成本降三成以上。',
      interviewPitfall: '高频追问：词表并非越大越好，过大词表会显著膨胀 Embedding 与 LM Head 矩阵体积并稀释低频词元梯度。',
    },
    {
      re: /LoRA|低秩适配/i,
      paperCitation: 'Hu et al. · LoRA: Low-Rank Adaptation of Large Language Models (ICLR 2022)',
      comparisonFact: '冻结原权重仅训练低秩旁路 B·A（常见秩 r=8..64），可训参数降至 <1%，上线合并回原矩阵后推理零额外延迟。',
      interviewPitfall: '高频追问：单卡显存吃紧时激活值与 KV 同样占显存，且仅改 Attention 往往不如同时覆盖 FFN 投影层效果稳健。',
    },
    {
      re: /温度|采样|Top-p|核采样/i,
      paperCitation: 'Holtzman et al. · The Curious Case of Neural Text Degeneration (ICLR 2020)',
      comparisonFact: '代码生成与结构化 JSON 抽取宜用 T ≤ 0.2 压低熵值，而开放创作宜用 T ≈ 0.7–0.9 搭配 Top-p = 0.9 裁剪长尾噪声。',
      interviewPitfall: '高频追问：即便设定 T=0 贪心解码，在 GPU 浮点并行累加与 MoE 批内动态路由下仍可能出现极轻微非确定性。',
    },
    {
      re: /基准污染|Pass@k|Cons@k|裁判偏差/i,
      paperCitation: 'White et al. · LiveBench (2024) / Zheng et al. · Judging LLM-as-a-Judge (NeurIPS 2023)',
      comparisonFact: '同一模型在 Pass@1 与 Cons@64（64 路多数投票）间可相差 10–25 个百分点，读榜必须核对测试时算力口径。',
      interviewPitfall: '高频辨析：LLM 自动裁判天然存在位置偏置与冗长偏置，可靠评测必须做 AB 对调双盲打分并辅以确定性校验。',
    },
  ];

  var SUB_CHARS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    'a': 'ₐ', 'e': 'ₑ', 'h': 'ₕ', 'i': 'ᵢ', 'j': 'ⱼ', 'k': 'ₖ',
    'l': 'ₗ', 'm': 'ₘ', 'n': 'ₙ', 'o': 'ₒ', 'p': 'ₚ', 'r': 'ᵣ',
    's': 'ₛ', 't': 'ₜ', 'u': 'ᵤ', 'v': 'ᵥ', 'x': 'ₓ',
  };

  var SUP_CHARS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    'T': 'ᵀ', 'V': 'ⱽ', 'i': 'ⁱ', 'n': 'ⁿ', '*': '∗',
  };

  var FALLBACK_STAGES = [
    { id: 'j1',  no: '01', title: '什么是大模型', shortTitle: '什么是大模型', total: 7 },
    { id: 'j2',  no: '02', title: 'Transformer 与注意力', shortTitle: 'Transformer 核心', total: 8 },
    { id: 'j3',  no: '03', title: '预训练与规模定律', shortTitle: '预训练规模律', total: 7 },
    { id: 'j4',  no: '04', title: '提示与上下文学习', shortTitle: '提示与上下文', total: 8 },
    { id: 'j5',  no: '05', title: '对齐：让模型听话', shortTitle: '后训练对齐', total: 7 },
    { id: 'j6',  no: '06', title: '多模态：不止文字', shortTitle: '多模态架构', total: 8 },
    { id: 'j7',  no: '07', title: '推理模型：先想再答', shortTitle: '推理模型演进', total: 8 },
    { id: 'j8',  no: '08', title: '开放权重与 MoE', shortTitle: '开放权重 MoE', total: 7 },
    { id: 'j9',  no: '09', title: '推理部署与显存算账', shortTitle: '推理显存算账', total: 8 },
    { id: 'j10', no: '10', title: '智能体、RAG 与模型评测', shortTitle: '智能体工程', total: 8 },
  ];

  var FALLBACK_CONTEXT_ITEMS = [
    {
      id: 'ctx:mla',
      type: 'context',
      term: 'MLA',
      subtitle: 'Multi-Head Latent Attention · 多头潜在注意力',
      domain: 'KV 压缩',
      companyHex: '#3961df',
      sentence: 'DeepSeek-V2 与 V3 引入 <mark>MLA</mark>，在缓存阶段仅保存低秩联合压缩向量 c_t^{KV}，将长上下文单词元 KV 显存开销压缩超过 90%。',
      source: 'DeepSeek-V2 / V3 Technical Report',
      paperCitation: 'DeepSeek-AI · DeepSeek-V2 §2.1 & DeepSeek-V3 Technical Report (2024)',
      comparisonFact: 'DeepSeek-V3（61 层）128K 单路 KV 仅 8.58 GiB（68.6 KiB/tok），相较等价 MHA 压减 93%+。',
      interviewPitfall: '高频追问：为什么必须把 RoPE 解耦？因位置旋转矩阵夹在 W_UQ 与 W_UK 之间会阻断结合律，破坏矩阵吸收。',
      explanation: '标准 MHA/GQA 需按头缓存完整 K、V 矩阵；MLA 先将隐状态投影到极低维潜在向量 c_t^{KV}（如 512 维）存入缓存，推理期通过矩阵吸收直接将上投影权重合并入 Q 与输出投影，兼顾强表达力与极小显存占用。',
      formula: 'c_t^{KV} = W^{DKV} h_t  ;  k_t^C = W^{UK} c_t^{KV}  ;  v_t^C = W^{UV} c_t^{KV}',
      models: [{ key: 'deepseek-v3', name: 'DeepSeek-V3' }, { key: 'deepseek-r1', name: 'DeepSeek-R1' }],
    },
    {
      id: 'ctx:gqa',
      type: 'context',
      term: 'GQA',
      subtitle: 'Grouped-Query Attention · 分组查询注意力',
      domain: '推理架构',
      companyHex: '#0e84a2',
      sentence: '现代开源解码器普遍以 <mark>GQA</mark> 取代标准 MHA，让多个 Query 头共享同一组 Key/Value 头，直接抬升解码阶段算术强度。',
      source: 'Ainslie et al. · GQA (EMNLP 2023)',
      paperCitation: 'Ainslie et al. · GQA: Training Generalized Multi-Query Transformer (EMNLP 2023)',
      comparisonFact: 'Llama-3.1-70B 采用 64Q / 8KV（8× 分组），单 token KV 缓存降至 320 KiB，解码带宽消耗降为 1/8。',
      interviewPitfall: '高频误区：GQA 并不降低 Prefill 阶段的注意力点积 FLOPs（仍由 Q 头数决定），优化的核心是 Decode 访存墙。',
      explanation: '在解码阶段每步仅处理 1 个新词元，主要瓶颈是读取历史 KV Cache 的显存带宽。将 n_q 个查询头分为 n_{kv} 组共享 KV 头（典型分组比 4×–8×），可将 KV 显存与访存带宽同步缩减为原来的 n_{kv} / n_q。',
      formula: 'KV_{GQA} = 2 · L · n_{kv} · d_h · bytes  ;  AI_{decode} ∝ n_q / n_{kv}',
      models: [{ key: 'llama-3.1-70b', name: 'Llama 3.1 70B' }, { key: 'qwen3-235b-a22b', name: 'Qwen3-235B' }],
    },
    {
      id: 'ctx:rope',
      type: 'context',
      term: 'RoPE',
      subtitle: 'Rotary Position Embedding · 旋转位置编码',
      domain: '位置编码',
      companyHex: '#139271',
      sentence: '通过将 Query 与 Key 向量两两配对并在复平面按位置角旋转，<mark>RoPE</mark> 让注意力点积天然只依赖相对位置差 m − n。',
      source: 'Su et al. · RoFormer (2021)',
      paperCitation: 'Jianlin Su et al. · RoFormer: Enhanced Transformer with Rotary Position Embedding (2021)',
      comparisonFact: 'Llama-3.1 将基频 rope_theta 由 10K 升至 500K，Qwen2.5 升至 1M，再配合 YaRN 分频插值支撑 128K+ 长窗。',
      interviewPitfall: '高频踩坑：HuggingFace 半切配对（rotate_half）与原论文交错配对不等价，未重排权重直接混用会输出乱码。',
      explanation: '与绝对位置相加不同，RoPE 对每对通道施加角度为 m·θ_i 的正交旋转，不改变向量模长且天然满足相对位置平移不变性；调大基频 rope_theta 并配合 YaRN 即可平滑外推至 128K+ 上下文。',
      formula: 'θ_i = b^{−2i/d}  ;  (R_m q)^T (R_n k) = q^T R_{n−m} k',
      models: [{ key: 'llama-3.1-8b', name: 'Llama 3.1 8B' }, { key: 'qwen2.5-72b', name: 'Qwen2.5-72B' }],
    },
    {
      id: 'ctx:grpo',
      type: 'context',
      term: 'GRPO',
      subtitle: 'Group Relative Policy Optimization · 组相对策略优化',
      domain: '强化学习对齐',
      companyHex: '#7048d6',
      sentence: 'DeepSeek-R1 放弃与策略模型同等规模的 Critic 网络，改用 <mark>GRPO</mark> 对同一提示采样一组输出并按组内标准化奖励计算优势。',
      source: 'DeepSeekMath / DeepSeek-R1 (2024–2025)',
      paperCitation: 'Shao et al. · DeepSeekMath (2024) & DeepSeek-R1 Technical Report (2025)',
      comparisonFact: '省去同尺寸价值网络，强化学习训练显存近乎减半，特别适配数学证明与单测可验证的 RLVR 长思维链。',
      interviewPitfall: '高频追问：同题 G 条轨迹全对或全错时组内方差归零，导致梯度消失，工程上需配合动态采样过滤无效题组。',
      explanation: '在 PPO 中训练与主模型同体量的 Value/Critic 网络会消耗近半显存与算力；GRPO 对每个问题并行采样 G 条轨迹，直接以组内奖励均值与标准差构造相对优势 A_i。',
      formula: 'A_i = (r_i − mean(r_{1..G})) / (std(r_{1..G}) + ε)',
      models: [{ key: 'deepseek-r1', name: 'DeepSeek-R1' }, { key: 'qwen3-235b-a22b', name: 'Qwen3-235B' }],
    },
    {
      id: 'ctx:flash-attn',
      type: 'context',
      term: 'FlashAttention',
      subtitle: 'IO-Aware Tiled Online Softmax · 分块融合注意力',
      domain: '算子融合',
      companyHex: '#d4881a',
      sentence: '借助 SRAM 分块计算与在线 Softmax 归一化，<mark>FlashAttention</mark> 避免把 N × N 注意力分数矩阵写回 HBM，将显存复杂度由平方降至线性。',
      source: 'Dao et al. · FlashAttention (NeurIPS 2022)',
      paperCitation: 'Tri Dao et al. · FlashAttention (NeurIPS 2022) & FlashAttention-2 (ICLR 2024)',
      comparisonFact: '将注意力激活显存从 O(N²) 压至 O(N)，长序列训练与 Prefill 实测提速 2–4 倍，成为现代框架默认底座。',
      interviewPitfall: '高频辨析：FlashAttention 不是近似注意力，它借助分块在线最大/分母重缩放得到与标准注意力严格等价的结果。',
      explanation: '标准注意力需先在 HBM 写入完整 S = QK^T 与 P = softmax(S) 矩阵，带来大量高延迟 HBM 读写。FlashAttention 按块加载 Q/K/V 到片上 SRAM，边遍历 K/V 块边维护当前最大值 m_i 与分母 l_i。',
      formula: 'm_{new} = max(m, m̃)  ;  l_{new} = e^{m−m_{new}} l + e^{m̃−m_{new}} l̃',
      models: [{ key: 'llama-3.1-70b', name: 'Llama 3.1 70B' }, { key: 'deepseek-v3', name: 'DeepSeek-V3' }],
    },
    {
      id: 'ctx:paged-attn',
      type: 'context',
      term: 'PagedAttention',
      subtitle: 'Virtual Memory KV Paging · 分页键值缓存管理',
      domain: '推理系统',
      companyHex: '#0071e3',
      sentence: '受操作系统虚拟内存分页启发，<mark>PagedAttention</mark> 将连续逻辑 KV 序列切分为固定大小物理块，消除预留分配导致的内部碎片。',
      source: 'Kwon et al. · vLLM (SOSP 2023)',
      paperCitation: 'Woosuk Kwon et al. · Efficient Memory Management for LLM Serving with PagedAttention (SOSP 2023)',
      comparisonFact: '将静态连续预留导致的 60%+ 显存碎片压缩至 <4%，显著抬升生产高并发 Batch 与吞吐上限。',
      interviewPitfall: '高频追问：分页块表消除的是外部碎片，每条请求最后一个未满物理块仍存在平均半块大小的极小内部碎片。',
      explanation: '分页块表允许不同请求的 KV 非连续存放，并支持共享系统提示词物理块与写入时复制（Copy-on-Write），显著提升高并发吞吐。',
      formula: 'Waste_{page} ≤ B_{block} − 1 tokens/seq  (典型利用率 > 96%)',
      models: [{ key: 'qwen2.5-72b', name: 'Qwen2.5-72B' }, { key: 'deepseek-v3', name: 'DeepSeek-V3' }],
    },
  ];

  var FALLBACK_TF_ITEMS = [
    {
      id: 'tf:decode-bound',
      type: 'truefalse',
      domain: '推理系统',
      companyHex: '#139271',
      statement: '在 Batch Size = 1 的自回归 Decode 阶段，大语言模型推理主要受 GPU 算力（TFLOPS）限制，而非 HBM 显存带宽限制。',
      answer: false,
      reason: '恰好相反：Batch = 1 时每生成一个词元都要把全部活跃权重从 HBM 读入一次，但每个权重只参与 2 次乘加运算（算术强度约 1 FLOP/Byte），远低于 GPU 脊点（约 200+ FLOP/Byte），属于典型的 Memory-Bandwidth Bound。',
      formula: 'AI_{decode, B=1} ≈ 2P / (2P Bytes) = 1 FLOP/Byte ≪ RidgePoint',
    },
    {
      id: 'tf:rmsnorm-mean',
      type: 'truefalse',
      domain: '主干算子',
      companyHex: '#3961df',
      statement: 'RMSNorm 相比标准 LayerNorm 省去了减去均值的中心化步骤，仅用均方根缩放向量幅度，从而减少规约开销并保持训练稳定性。',
      answer: true,
      reason: '正确。RMSNorm 认为重新缩放不变性（Re-scaling）是归一化生效的主因，省去均值计算与偏置项可降低约 10%–40% 归一化内核耗时，现已成为 Llama、Qwen、DeepSeek 等现代主干的事实标准。',
      formula: 'RMSNorm(x) = x / √(mean(x^2) + ε) ⊙ γ',
    },
    {
      id: 'tf:moe-vram',
      type: 'truefalse',
      domain: '稀疏 MoE',
      companyHex: '#7048d6',
      statement: '由于 DeepSeek-V3 每次推理仅激活 37B 参数，因此部署其完整权重时，显存只需按 37B 参数而非 671B 总参数准备。',
      answer: false,
      reason: '错误。稀疏 MoE 降低的是每词元计算量（FLOPs）与小批量访存量，但所有路由专家的权重仍必须常驻显存以随时响应不同词元的路由分发，因此权重显存占用严格取决于总参数量（671B）。',
      formula: 'VRAM_{weights} ∝ P_{total}  ;  FLOPs_{tok} ≈ 2 · P_{active}',
    },
    {
      id: 'tf:kv-cache-quant',
      type: 'truefalse',
      domain: '长上下文',
      companyHex: '#0e84a2',
      statement: '相同模型在 128K 长上下文高并发场景下，将 KV Cache 从 BF16 量化到 FP8 可将 KV 显存占用直接减半。',
      answer: true,
      reason: '正确。每个元素的存储宽度由 2 字节（BF16）降为 1 字节（FP8），KV Cache 体积与解码访存流量直接缩减 50%，是长上下文高并发部署的常用无损/近无损手段。',
      formula: 'KV_{FP8} = 0.5 × KV_{BF16}',
    },
  ];

  var FALLBACK_CALC_ITEMS = [
    {
      id: 'calc:70b-int4',
      type: 'calc',
      domain: '显存估算',
      companyHex: '#d4881a',
      specs: ['70B Dense', 'INT4 (4-bit)', '仅权重'],
      prompt: '一台 70B 参数稠密模型做 INT4（每参数 0.5 Byte）权重量化后，仅模型权重本身大约占用多少 GB 显存？',
      options: ['~17.5 GB', '~35 GB', '~70 GB', '~140 GB'],
      correctIdx: 1,
      formula: 'VRAM_{weights} ≈ 70 × 10^9 × 0.5 B ≈ 35 GB（FP16 需 140 GB，FP8 需 70 GB）',
      explanation: '按经验速算法：每 1B 参数在 BF16 占 ~2 GB、FP8/INT8 占 ~1 GB、INT4 占 ~0.5 GB（再加约 5%–10% 分组量化 scale 开销），因此 70B INT4 权重约 35–38 GB，单张 48GB/80GB 卡即可装载。',
    },
    {
      id: 'calc:llama3-kv',
      type: 'calc',
      domain: 'KV 账本',
      companyHex: '#0e84a2',
      specs: ['L = 80 层', 'n_kv = 8', 'd_h = 128', 'BF16 (2B)'],
      prompt: 'Llama-3.1-70B（80 层、8 个 KV 头、每头 128 维、BF16）单条序列缓存 1 个 Token 的 KV Cache 占用多少 KiB？',
      options: ['80 KiB', '160 KiB', '320 KiB', '640 KiB'],
      correctIdx: 2,
      formula: 'KV_{tok} = 2(K,V) × 80 × 8 × 128 × 2 B = 327,680 B = 320 KiB',
      explanation: '将 2（Key 与 Value）× 层数 80 × KV 头数 8 × 头维 128 × 2 字节相乘，恰好为 327,680 字节 = 320 KiB/token。由此可心算：32K 上下文单路 KV 占用 32,768 × 320 KiB = 10 GiB。',
    },
    {
      id: 'calc:tpot-bw',
      type: 'calc',
      domain: '吞吐心算',
      companyHex: '#139271',
      specs: ['7B 权重 FP16 (~14 GB)', '单卡有效带宽 700 GB/s', 'Batch = 1'],
      prompt: '单卡有效显存带宽 700 GB/s 推理 7B FP16 模型（权重 14 GB，Batch = 1），理论极限吞吐上限大约是多少 tok/s？',
      options: ['~15 tok/s', '~50 tok/s', '~140 tok/s', '~350 tok/s'],
      correctIdx: 1,
      formula: 'TPS_{max} ≈ BW_{eff} / Bytes_{active} = 700 GB/s ÷ 14 GB = 50 tok/s',
      explanation: '在 Decode 内存受限区，生成每个新词元至少需读取一遍活跃权重字节数；用有效显存带宽直接除以单步权重体积，即可在 3 秒内心算出理论最高吐字速度上限。',
    },
    {
      id: 'calc:chinchilla',
      type: 'calc',
      domain: '缩放定律',
      companyHex: '#3961df',
      specs: ['Chinchilla 最优配比', 'N = 70B 参数'],
      prompt: '按照 Chinchilla 算力最优配比（D ≈ 20 N），训练一台 70B 稠密模型大约需要多少训练词元（Tokens）？',
      options: ['~140 B Tokens', '~700 B Tokens', '~1.4 T Tokens', '~14 T Tokens'],
      correctIdx: 2,
      formula: 'D_{Chinchilla} ≈ 20 × 70 × 10^9 = 1.4 × 10^{12} = 1.4 T Tokens',
      explanation: 'Chinchilla 给出单次训练算力最优比例约每参数 20 个词元，因此 70B 对应约 1.4T tokens；现代模型为压缩推理成本常故意过训练至 15T+（~200× 参数量）。',
    },
  ];

  var FALLBACK_ORAL_ITEMS = [
    {
      id: 'oral:mla-absorb',
      type: 'oral',
      domain: '架构核心',
      companyHex: '#3961df',
      companies: ['DeepSeek', '字节跳动'],
      freq: 5,
      prompt: '请口述：DeepSeek 的 MLA（多头潜在注意力）为什么能在推理期通过“矩阵吸收”大幅节省 KV Cache，同时为什么要把 RoPE 解耦？',
      coreAnswer: 'MLA 在缓存时只存低秩潜在向量 c_t^{KV}，推理时将上投影矩阵 W^{UK} 吸收到 Query 侧投影中，避免展开高维 K；但若直接对 c_t^{KV} 施加位置敏感的旋转矩阵 R_m，矩阵乘法不再满足结合律而无法吸收，因此必须拆分出少量独立维度专门承载解耦 RoPE。',
      rubric: [
        '点明 KV 联合低秩压缩：仅缓存极低维 c_t^{KV}（与解耦 k_t^R），KV 体积缩减 90%+',
        '讲清矩阵吸收原理：(q W^{UK}) · c_t^{KV} 将 W^{UK} 并入 W^{UQ}，W^{UV} 并入输出投影 W^O',
        '解释 RoPE 冲突：R_m 随位置变化夹在 Q 与 W^{UK} 间会阻断权重离线合并',
        '给出解耦方案：拼接独立低维位置支路 q_t^R、k_t^R 施加 RoPE，内容支路保持位置无关',
      ],
      formula: 'q_t^C · (W^{UK} c_j^{KV}) = (q_t^C W^{UK}) · c_j^{KV}',
    },
    {
      id: 'oral:prefill-decode',
      type: 'oral',
      domain: '推理系统',
      companyHex: '#0e84a2',
      companies: ['阿里', '月之暗面'],
      freq: 5,
      prompt: '请口述：线上推理服务为什么要做 Prefill / Decode 分离（PD 分离），不分离时会产生什么典型延迟干扰？',
      coreAnswer: 'Prefill 并行处理整段提示词，属于计算密集型（Compute-Bound），主导首字延迟 TTFT；Decode 每步仅生成一个词元，属于显存带宽密集型（Memory-Bound），主导字间延迟 TPOT。混部时一条长提示的 Prefill 会瞬间占满 SM 算力，导致同机所有在线 Decode 请求出现明显卡顿尖刺（TPOT 抖动）。',
      rubric: [
        '明确区隔瓶颈：Prefill 算力受限（高 AI），Decode 显存带宽受限（低 AI）',
        '准确对应指标：Prefill 决定 TTFT，Decode 决定 TPOT 与并发吞吐',
        '点出混部干扰：长输入 Prefill 抢占计算资源引起 Decode 尾延迟毛刺',
        '提及优化配套：Chunked Prefill 缓解干扰，或 PD 分离配合 RDMA/NVLink 异步传 KV',
      ],
      formula: 'TTFT ≈ Prefill_Time + Queue  ;  TPOT ≈ Bytes_{step} / BW_{HBM}',
    },
    {
      id: 'oral:grpo-vs-ppo',
      type: 'oral',
      domain: '后训练与 RL',
      companyHex: '#7048d6',
      companies: ['腾讯', '智谱'],
      freq: 4,
      prompt: '请口述：GRPO 相比传统 PPO 做了哪些关键化简？当一组采样全对或全错时会发生什么，工程上如何应对？',
      coreAnswer: 'GRPO 移除了与策略模型同规模的 Value/Critic 网络，改用同题采样 G 条轨迹的组内归一化奖励作为相对优势，大幅省下显存与训练复杂度；但当同组 G 条回答全部正确或全部错误时，组内标准差为 0，优势全零导致梯度消失，工程上需配合动态采样过滤（如 DAPO Dynamic Sampling）与难度课程调度。',
      rubric: [
        '核心差异：去掉独立 Critic 网络，直接以组内奖励均值/标准差估计相对优势',
        '资源收益：显存占用近乎减半，无需为长思维链训练脆弱的 Token 级价值估计',
        '边界失效：全对或全错样本导致 std(r)=0，产生零策略梯度浪费采样算力',
        '工程修复：动态重采样剔除零方差题组、放宽 Clip-Higher 防止熵坍塌',
      ],
      formula: 'A_i = (r_i − mean(r)) / std(r)  (std = 0 ⇒ ∇ = 0)',
    },
  ];

  /* ==================== 工具函数与零裸 TeX 清洗 ==================== */
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanPlainText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|boldsymbol)\{([^{}]*)\}/g, '$1');
    for (var fi = 0; fi < 3 && /\\frac\{/.test(s); fi++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    }
    s = s
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\pm\b/g, '±')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\propto\b/g, '∝')
      .replace(/\\ll\b/g, '≪')
      .replace(/\\gg\b/g, '≫')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\odot\b/g, '⊙')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\leftarrow\b/g, '←')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\delta\b/g, 'δ')
      .replace(/\\Delta\b/g, 'Δ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\mu\b/g, 'μ')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\tau\b/g, 'τ')
      .replace(/\\phi\b|\\varphi\b/g, 'φ')
      .replace(/\\omega\b/g, 'ω')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\!/g, ' ');
    for (var pass = 0; pass < 2; pass++) {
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
    }
    return s.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  }

  function sanitizeLatexForSqxMath(raw) {
    var s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    s = s.replace(/\$\$([\s\S]*?)\$\$/g, '$1').replace(/\$([^$\n]+?)\$/g, '$1');
    s = s.replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb|boldsymbol)\{([^{}]*)\}/g, '$1');
    for (var fi = 0; fi < 3 && /\\frac\{/.test(s); fi++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)');
    }
    s = s
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\propto\b/g, '∝')
      .replace(/\\ll\b/g, '≪')
      .replace(/\\gg\b/g, '≫')
      .replace(/\\top\b/g, '⊤')
      .replace(/\\odot\b/g, '⊙')
      .replace(/\\(?:rightarrow|to)\b/g, '→')
      .replace(/\\theta\b/g, 'θ')
      .replace(/\\alpha\b/g, 'α')
      .replace(/\\beta\b/g, 'β')
      .replace(/\\gamma\b/g, 'γ')
      .replace(/\\epsilon\b|\\varepsilon\b/g, 'ε')
      .replace(/\\sigma\b/g, 'σ')
      .replace(/\\lambda\b/g, 'λ')
      .replace(/\\pi\b/g, 'π')
      .replace(/\\left|\\right/g, '')
      .replace(/\\,|\\;|\\!/g, ' ');
    return s;
  }

  function renderInlineMath(raw) {
    var prepared = sanitizeLatexForSqxMath(raw);
    if (!prepared) return '';
    try {
      if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
        var html = root.SQX_MATH.renderInline(prepared);
        if (typeof html === 'string' && !/[{}]/.test(html)) return html;
      }
    } catch (_) {}
    return esc(cleanPlainText(prepared));
  }

  function renderBlockMath(raw) {
    var prepared = sanitizeLatexForSqxMath(raw);
    if (!prepared) return '';
    try {
      if (root.SQX_MATH && typeof root.SQX_MATH.renderBlock === 'function') {
        var html = root.SQX_MATH.renderBlock(prepared);
        if (typeof html === 'string' && !/[{}]/.test(html)) return html;
      }
    } catch (_) {}
    return esc(cleanPlainText(prepared));
  }

  /* 安全渲染语境例句并保留 <mark> 高亮 */
  function renderContextSentence(rawSentence, term) {
    var raw = String(rawSentence == null ? '' : rawSentence).trim();
    if (!raw) return '';
    var MARK_OPEN = '\u0001SQXMARK\u0002';
    var MARK_CLOSE = '\u0001ENDSQXMARK\u0002';
    var hasExplicit = /<mark[^>]*>[\s\S]*?<\/mark>/i.test(raw) || /\*\*[^*]+\*\*/.test(raw);
    var marked = raw
      .replace(/<mark[^>]*>([\s\S]*?)<\/mark>/gi, MARK_OPEN + '$1' + MARK_CLOSE)
      .replace(/\*\*([^*]+)\*\*/g, MARK_OPEN + '$1' + MARK_CLOSE);

    var parts = marked.split(MARK_OPEN);
    if (hasExplicit && parts.length > 1) {
      var out = renderInlineMath(parts[0]);
      for (var i = 1; i < parts.length; i++) {
        var seg = parts[i].split(MARK_CLOSE);
        if (seg.length >= 2) {
          out += '<mark class="sqx-bb-mark">' + renderInlineMath(seg[0]) + '</mark>' + renderInlineMath(seg.slice(1).join(''));
        } else {
          out += renderInlineMath(parts[i]);
        }
      }
      return out;
    }

    var safeHtml = renderInlineMath(raw);
    var t = cleanPlainText(term || '');
    if (t && t.length >= 2) {
      var escT = esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re = new RegExp('(' + escT + ')', 'i');
      if (re.test(safeHtml)) {
        return safeHtml.replace(re, '<mark class="sqx-bb-mark">$1</mark>');
      }
    }
    return safeHtml;
  }

  /* 触觉与丝弦微音统一调度（优先 Squad E1 playStringPluck） */
  function playPluck(kind) {
    try {
      var h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h.playStringPluck === 'function') {
        h.playStringPluck(kind);
        return;
      }
      if (kind === 'know' || kind === 'complete') {
        if (typeof h.commitOk === 'function') h.commitOk();
      } else if (kind === 'forget') {
        if (typeof h.commitReview === 'function') h.commitReview();
      } else if (kind === 'fuzzy' || kind === 'reveal') {
        if (typeof h.flip === 'function') h.flip();
      } else if (kind === 'tap') {
        if (typeof h.tick === 'function') h.tick();
      } else if (typeof h.pluck === 'function') {
        h.pluck();
      }
    } catch (_) {}
  }

  function isSoundOnSafe() {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.isSoundEnabled === 'function') {
        return Boolean(root.SQX_HAPTICS.isSoundEnabled());
      }
    } catch (_) {}
    return false;
  }

  function setSoundOnSafe(on) {
    try {
      if (root.SQX_HAPTICS && typeof root.SQX_HAPTICS.setSoundEnabled === 'function') {
        root.SQX_HAPTICS.setSoundEnabled(Boolean(on));
      }
    } catch (_) {}
  }

  function getThemeSafe() {
    try {
      if (root.SQX_THEME && typeof root.SQX_THEME.getTheme === 'function') {
        return root.SQX_THEME.getTheme() === 'dark' ? 'dark' : 'light';
      }
      if (typeof document !== 'undefined' && document.documentElement) {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      }
    } catch (_) {}
    return 'light';
  }

  function loadScenePref() {
    return 'porcelain';
  }

  function saveScenePref(sceneId) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(SCENE_STORAGE_KEY, sceneId);
      }
    } catch (_) {}
  }

  function getSceneMeta(sceneId) {
    for (var i = 0; i < SCENES.length; i++) {
      if (SCENES[i].id === sceneId) return SCENES[i];
    }
    return SCENES[0];
  }

  /* 生词 / 错题本本地收藏 */
  function loadBookmarks() {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var raw = root.localStorage.getItem(BOOKMARKS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch (_) {}
    return [];
  }

  function saveBookmarks(arr) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(arr));
      }
    } catch (_) {}
  }

  function isBookmarked(itemId) {
    var list = loadBookmarks();
    return list.indexOf(String(itemId || '')) !== -1;
  }

  function toggleBookmark(item) {
    var id = String((item && item.id) || '').trim();
    if (!id) return false;
    var list = loadBookmarks();
    var idx = list.indexOf(id);
    var added = false;
    if (idx !== -1) {
      list.splice(idx, 1);
    } else {
      list.unshift(id);
      added = true;
      try {
        if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.markCard === 'function') {
          root.SQX_NATIVE_DATA.markCard(id, 'review');
        }
      } catch (_) {}
    }
    saveBookmarks(list);
    return added;
  }

  function getTodayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function getCompactDateLabel() {
    var d = new Date();
    var wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    return (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + wd;
  }

  function formatClock(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var mm = Math.floor(s / 60);
    var ss = s % 60;
    return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }

  function getCurrentTierSafe() {
    var xp = 0;
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getDailyGoals === 'function') {
        var d = root.SQX_NATIVE_DATA.getDailyGoals();
        xp = Math.max(xp, Number(d && d.xp) || 0);
      }
      if (root.SQX_SRS && typeof root.SQX_SRS.getTodayPlan === 'function') {
        var p = root.SQX_SRS.getTodayPlan();
        xp = Math.max(xp, Number(p && p.xp) || 0);
      }
    } catch (_) {}
    var thresholds = [0, 120, 320, 650, 1100, 1750, 2600];
    var tier = 1;
    for (var i = 0; i < thresholds.length; i++) {
      if (xp >= thresholds[i]) tier = i + 1;
    }
    return tier;
  }

  /* ==================== 矢量艺术组件（优先 Squad E1 SQX_VIZ，内置高精兜底） ==================== */
  function renderSilkBannerSafe(roleId, isDarkApp) {
    var activeRole = getPathMeta(roleId || getActiveRoleId()).id;
    var bannerTheme = isDarkApp ? 'dark' : 'light';
    var tier = getCurrentTierSafe();

    try {
      if (root.SQX_VIZ && typeof root.SQX_VIZ.renderSilkStringBanner === 'function') {
        var ext = root.SQX_VIZ.renderSilkStringBanner({
          tier: tier,
          role: activeRole,
          theme: bannerTheme,
          compact: true,
          width: 360,
          height: 128,
        });
        if (typeof ext === 'string' && ext.indexOf('<svg') !== -1) {
          return ext;
        }
      }
    } catch (_) {}

    /* 内置三七弦 3 粗弦 + 7 细弦建筑声学矢量背景 */
    var roleMeta = getPathMeta(activeRole);
    var primaryStroke = bannerTheme === 'dark' ? '#e7d7b7' : ((roleMeta && roleMeta.hex) || '#4a5568');
    var fineStroke = bannerTheme === 'dark' ? '#b89f74' : '#94a3b8';
    var nodeFill = bannerTheme === 'dark' ? '#f3dfb6' : primaryStroke;

    return (
      '<svg class="sqx-bb-silk-svg" viewBox="0 0 360 128" preserveAspectRatio="xMaxYMid slice" fill="none" aria-hidden="true">' +
        /* 3 根主粗弦 */
        '<path d="M-16 102 C 84 64, 206 36, 376 14" stroke="' + primaryStroke + '" stroke-width="1.35" stroke-opacity="0.34" stroke-linecap="round"/>' +
        '<path d="M-16 114 C 94 76, 214 48, 376 26" stroke="' + primaryStroke + '" stroke-width="1.25" stroke-opacity="0.28" stroke-linecap="round"/>' +
        '<path d="M-16 125 C 106 88, 222 60, 376 38" stroke="' + primaryStroke + '" stroke-width="1.15" stroke-opacity="0.22" stroke-linecap="round"/>' +
        /* 7 根谐振细弦 */
        '<path d="M-12 22 C 112 44, 236 64, 372 94" stroke="' + fineStroke + '" stroke-width="0.72" stroke-opacity="0.24"/>' +
        '<path d="M-12 32 C 114 52, 238 72, 372 102" stroke="' + fineStroke + '" stroke-width="0.68" stroke-opacity="0.21"/>' +
        '<path d="M-12 42 C 116 62, 240 80, 372 110" stroke="' + fineStroke + '" stroke-width="0.65" stroke-opacity="0.19"/>' +
        '<path d="M-12 52 C 118 70, 242 88, 372 118" stroke="' + fineStroke + '" stroke-width="0.62" stroke-opacity="0.17"/>' +
        '<path d="M-12 62 C 120 79, 244 96, 372 124" stroke="' + fineStroke + '" stroke-width="0.58" stroke-opacity="0.15"/>' +
        '<path d="M-12 72 C 122 88, 246 104, 372 130" stroke="' + fineStroke + '" stroke-width="0.55" stroke-opacity="0.13"/>' +
        '<path d="M-12 82 C 124 96, 248 112, 372 136" stroke="' + fineStroke + '" stroke-width="0.52" stroke-opacity="0.11"/>' +
        /* 声学共鸣节点 */
        '<circle cx="276" cy="34" r="2.2" fill="' + nodeFill + '" fill-opacity="0.38"/>' +
        '<circle cx="206" cy="58" r="1.8" fill="' + nodeFill + '" fill-opacity="0.30"/>' +
        '<circle cx="308" cy="78" r="1.6" fill="' + fineStroke + '" fill-opacity="0.32"/>' +
      '</svg>'
    );
  }

  function renderEbbinghausCurveSafe(stages, dueCount, totalLearned, isDarkApp) {
    var s1 = Math.max(0, Number(stages && stages[0]) || 0);
    var s2 = Math.max(0, Number(stages && stages[1]) || 0);
    var s3 = Math.max(0, Number(stages && stages[2]) || 0);
    var s4 = Math.max(0, Number(stages && stages[3]) || 0);
    var due = Math.max(0, Number(dueCount) || 0);
    var sum = s1 + s2 + s3 + s4;

    var usingExtCurve = false;
    var curveSvgHtml = '';
    try {
      if (root.SQX_VIZ && typeof root.SQX_VIZ.renderEbbinghausCurveSvg === 'function') {
        var extSvg = root.SQX_VIZ.renderEbbinghausCurveSvg({
          init: s1,
          solid: s2,
          fluent: s3,
          mastered: s4,
          due: due,
          theme: isDarkApp ? 'dark' : 'light',
        });
        if (typeof extSvg === 'string' && extSvg.indexOf('<svg') !== -1) {
          curveSvgHtml = extSvg;
          usingExtCurve = true;
        }
      }
    } catch (_) {}

    if (!curveSvgHtml) {
      /* 内置艾宾浩斯遗忘与四阶强化记忆曲线 SVG（平滑指数保持曲线 + 四大复习节点） */
      var uid = 'sqx-ebb-' + (isDarkApp ? 'd' : 'l');
      var r1 = sum > 0 ? Math.max(3.6, Math.min(6.2, 3.6 + (s1 / Math.max(1, sum)) * 3.2)) : 3.6;
      var r2 = sum > 0 ? Math.max(3.6, Math.min(6.2, 3.6 + (s2 / Math.max(1, sum)) * 3.2)) : 3.6;
      var r3 = sum > 0 ? Math.max(3.6, Math.min(6.2, 3.6 + (s3 / Math.max(1, sum)) * 3.2)) : 3.6;
      var r4 = sum > 0 ? Math.max(3.8, Math.min(6.6, 3.8 + (s4 / Math.max(1, sum)) * 3.4)) : 3.8;

      curveSvgHtml =
        '<svg class="sqx-bb-ebb-svg" viewBox="0 0 320 78" width="100%" role="img" aria-label="艾宾浩斯四阶记忆保持曲线">' +
          '<defs>' +
            '<linearGradient id="' + uid + '-fill" x1="0" y1="0" x2="0" y2="1">' +
              '<stop offset="0%" stop-color="var(--bb-accent, #0071e3)" stop-opacity="0.18"/>' +
              '<stop offset="100%" stop-color="var(--bb-accent, #0071e3)" stop-opacity="0.01"/>' +
            '</linearGradient>' +
            '<linearGradient id="' + uid + '-stroke" x1="0" y1="0" x2="1" y2="0">' +
              '<stop offset="0%" stop-color="var(--bb-st-1, #94a3b8)"/>' +
              '<stop offset="34%" stop-color="var(--bb-st-2, #d4881a)"/>' +
              '<stop offset="68%" stop-color="var(--bb-st-3, #0071e3)"/>' +
              '<stop offset="100%" stop-color="var(--bb-st-4, #139271)"/>' +
            '</linearGradient>' +
          '</defs>' +
          /* 水平参考线（80% 与 40% 记忆保持率） */
          '<line x1="16" y1="16" x2="306" y2="16" stroke="var(--bb-line)" stroke-width="0.75" stroke-dasharray="2.5 3"/>' +
          '<line x1="16" y1="42" x2="306" y2="42" stroke="var(--bb-line)" stroke-width="0.75" stroke-dasharray="2.5 3"/>' +
          '<line x1="16" y1="62" x2="306" y2="62" stroke="var(--bb-line)" stroke-width="0.9"/>' +
          /* 未复习自然遗忘基线（虚线衰减） */
          '<path d="M 22 14 C 46 38, 86 52, 146 57 C 206 60, 260 61, 304 61.5" fill="none" stroke="var(--bb-ink-4)" stroke-opacity="0.32" stroke-width="1" stroke-dasharray="3 3"/>' +
          /* 强化记忆曲线下方柔和渐变面积 */
          '<path d="M 22 14 C 38 30, 56 36, 76 37 L 76 15 C 102 25, 128 29, 158 30 L 158 14 C 190 20, 214 23, 238 24 L 238 13 C 264 16, 286 17.5, 302 18 L 302 62 L 22 62 Z" fill="url(#' + uid + '-fill)"/>' +
          /* 四阶艾宾浩斯周期强化曲线（1d -> 3d -> 7d -> 15d） */
          '<path d="M 22 14 C 38 30, 56 36, 76 37 L 76 15 C 102 25, 128 29, 158 30 L 158 14 C 190 20, 214 23, 238 24 L 238 13 C 264 16, 286 17.5, 302 18" fill="none" stroke="url(#' + uid + '-stroke)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
          /* 四阶复习节点 */
          '<g>' +
            '<circle cx="76" cy="15" r="' + (r1 + 3).toFixed(1) + '" fill="var(--bb-st-1)" fill-opacity="0.18"/>' +
            '<circle cx="76" cy="15" r="' + r1.toFixed(1) + '" fill="var(--bb-st-1)" stroke="var(--bb-surface-solid)" stroke-width="1.5"/>' +
            '<text x="76" y="73" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--bb-ink-4)">1d</text>' +
          '</g>' +
          '<g>' +
            '<circle cx="158" cy="14" r="' + (r2 + 3).toFixed(1) + '" fill="var(--bb-st-2)" fill-opacity="0.18"/>' +
            '<circle cx="158" cy="14" r="' + r2.toFixed(1) + '" fill="var(--bb-st-2)" stroke="var(--bb-surface-solid)" stroke-width="1.5"/>' +
            '<text x="158" y="73" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--bb-ink-4)">3d</text>' +
          '</g>' +
          '<g>' +
            '<circle cx="238" cy="13" r="' + (r3 + 3).toFixed(1) + '" fill="var(--bb-st-3)" fill-opacity="0.18"/>' +
            '<circle cx="238" cy="13" r="' + r3.toFixed(1) + '" fill="var(--bb-st-3)" stroke="var(--bb-surface-solid)" stroke-width="1.5"/>' +
            '<text x="238" y="73" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--bb-ink-4)">7d</text>' +
          '</g>' +
          '<g>' +
            '<circle cx="302" cy="18" r="' + (r4 + 3).toFixed(1) + '" fill="var(--bb-st-4)" fill-opacity="0.20"/>' +
            '<circle cx="302" cy="18" r="' + r4.toFixed(1) + '" fill="var(--bb-st-4)" stroke="var(--bb-surface-solid)" stroke-width="1.5"/>' +
            '<text x="302" y="73" text-anchor="middle" font-size="8.5" font-weight="600" fill="var(--bb-st-4)">15d+</text>' +
          '</g>' +
        '</svg>';
    }

    return (
      '<div class="sqx-bb-ebbinghaus" aria-label="艾宾浩斯记忆保持曲线">' +
        '<div class="sqx-bb-ebb-head">' +
          '<span class="sqx-bb-ebb-title">艾宾浩斯记忆曲线</span>' +
          '<span class="sqx-bb-ebb-total font-num">已学 ' + totalLearned + ' · 牢记 ' + s4 + '</span>' +
        '</div>' +
        '<div class="sqx-bb-ebb-curve-wrap">' + curveSvgHtml + '</div>' +
        (usingExtCurve
          ? ''
          : (
            '<div class="sqx-bb-ebb-legend font-num">' +
              '<span class="sqx-bb-ebb-leg"><i class="sqx-bb-ebb-dot is-s1"></i>初识 <b>' + s1 + '</b></span>' +
              '<span class="sqx-bb-ebb-leg"><i class="sqx-bb-ebb-dot is-s2"></i>巩固 <b>' + s2 + '</b></span>' +
              '<span class="sqx-bb-ebb-leg"><i class="sqx-bb-ebb-dot is-s3"></i>熟练 <b>' + s3 + '</b></span>' +
              '<span class="sqx-bb-ebb-leg"><i class="sqx-bb-ebb-dot is-s4"></i>牢记 <b>' + s4 + '</b></span>' +
            '</div>'
          )) +
      '</div>'
    );
  }

  /* ==================== 本地兜底艾宾浩斯存储 ==================== */
  function loadFallbackSrs() {
    var empty = { items: {}, todayDate: getTodayIso(), todayNew: 0, todayReview: 0, xp: 0, history: {} };
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var raw = root.localStorage.getItem(FALLBACK_SRS_KEY);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            var today = getTodayIso();
            if (parsed.todayDate !== today) {
              parsed.todayDate = today;
              parsed.todayNew = 0;
              parsed.todayReview = 0;
            }
            return Object.assign(empty, parsed);
          }
        }
      }
    } catch (_) {}
    return empty;
  }

  function saveFallbackSrs(store) {
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        root.localStorage.setItem(FALLBACK_SRS_KEY, JSON.stringify(store));
      }
    } catch (_) {}
  }

  function recordFallbackSrs(itemId, rating) {
    var st = loadFallbackSrs();
    var today = getTodayIso();
    var now = Date.now();
    var rec = st.items[itemId] || { stage: 0, nextDueAt: 0, reps: 0 };
    var prevStage = rec.stage || 0;
    var isNew = prevStage === 0;
    var nextStage = prevStage;
    var nextDays = 1;

    var safePrev = Math.max(0, Math.min(4, prevStage));
    if (rating === 'forgot') {
      nextStage = 1;
      nextDays = 0;
    } else if (rating === 'fuzzy') {
      nextStage = Math.max(1, Math.min(2, prevStage === 0 ? 1 : prevStage));
      nextDays = FUZZY_INTERVAL_DAYS[safePrev] != null ? FUZZY_INTERVAL_DAYS[safePrev] : 0.5;
    } else {
      nextStage = Math.min(4, prevStage + 1);
      nextDays = INTERVAL_DAYS[nextStage] || 3;
    }

    st.items[itemId] = {
      stage: nextStage,
      nextDueAt: now + nextDays * 86400000,
      reps: (rec.reps || 0) + 1,
      lastAt: now,
    };
    if (isNew) st.todayNew += 1;
    else st.todayReview += 1;
    st.xp = (st.xp || 0) + (rating === 'known' ? 12 : (rating === 'fuzzy' ? 6 : 3));
    st.history = st.history || {};
    st.history[today] = (st.history[today] || 0) + 1;
    saveFallbackSrs(st);

    var fbIntervalLabel = rating === 'forgot'
      ? '本轮重学'
      : (rating === 'fuzzy'
        ? (FUZZY_INTERVAL_LABELS[safePrev] || '12 小时后')
        : (nextDays + ' 天后'));

    return {
      prevStage: prevStage,
      nextStage: nextStage,
      nextDays: nextDays,
      intervalLabel: fbIntervalLabel,
    };
  }

  /* 统计五模态真实掌握进度（0% 诚实起点） */
  function computeModalityMasteryPct(modeCounts) {
    var done = { context: 0, truefalse: 0, calc: 0, mcq: 0, oral: 0 };
    var countedIds = Object.create(null);

    function tallyId(id, rec) {
      if (!id || countedIds[id]) return;
      var stage = Number(rec && rec.stage) || 0;
      var reps = Number(rec && rec.reps) || 0;
      if (stage <= 0 && reps <= 0) return;
      countedIds[id] = true;
      if (id.indexOf('ctx:') === 0) done.context += 1;
      else if (id.indexOf('tf:') === 0) done.truefalse += 1;
      else if (id.indexOf('calc:') === 0) done.calc += 1;
      else if (id.indexOf('oral:') === 0 || id.indexOf('interview:') === 0) done.oral += 1;
      else if (id.indexOf('mcq:') === 0 || /^(journey|dilemma|scenario|sandbox|deep):/i.test(id)) done.mcq += 1;
    }

    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var rawSrs = root.localStorage.getItem('sqx_srs_cards_v1');
        if (rawSrs) {
          var srsObj = JSON.parse(rawSrs);
          if (srsObj && typeof srsObj === 'object') {
            var sKeys = Object.keys(srsObj);
            for (var i = 0; i < sKeys.length; i++) tallyId(sKeys[i], srsObj[sKeys[i]]);
          }
        }
      }
    } catch (_) {}

    var fb = loadFallbackSrs();
    if (fb && fb.items) {
      var fKeys = Object.keys(fb.items);
      for (var j = 0; j < fKeys.length; j++) tallyId(fKeys[j], fb.items[fKeys[j]]);
    }

    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getQuizProgress === 'function') {
        var qp = root.SQX_NATIVE_DATA.getQuizProgress() || {};
        var ansCount = Array.isArray(qp.masteredQuizIds) ? qp.masteredQuizIds.length : 0;
        if (ansCount > done.mcq) done.mcq = ansCount;
      }
    } catch (_) {}

    return {
      context:   Math.min(100, Math.round((done.context / Math.max(1, modeCounts.context)) * 100)),
      truefalse: Math.min(100, Math.round((done.truefalse / Math.max(1, modeCounts.truefalse)) * 100)),
      calc:      Math.min(100, Math.round((done.calc / Math.max(1, modeCounts.calc)) * 100)),
      mcq:       Math.min(100, Math.round((done.mcq / Math.max(1, modeCounts.mcq)) * 100)),
      oral:      Math.min(100, Math.round((done.oral / Math.max(1, modeCounts.oral)) * 100)),
    };
  }

  /* ==================== SQX_SRS 兼容读取层 ==================== */
  function readTodayPlanSafe() {
    var plan = null;
    var stats = null;
    try {
      if (root.SQX_SRS) {
        if (typeof root.SQX_SRS.getTodayPlan === 'function') plan = root.SQX_SRS.getTodayPlan();
        if (typeof root.SQX_SRS.getStats === 'function') stats = root.SQX_SRS.getStats();
        else if (typeof root.SQX_SRS.getMemoryBreakdown === 'function') stats = root.SQX_SRS.getMemoryBreakdown();
        else if (typeof root.SQX_SRS.getMemoryStats === 'function') stats = root.SQX_SRS.getMemoryStats();
      }
    } catch (_) {}

    var fb = loadFallbackSrs();
    var fbIds = Object.keys(fb.items || {});
    var fbStages = [0, 0, 0, 0];
    var fbDue = 0;
    var now = Date.now();
    for (var i = 0; i < fbIds.length; i++) {
      var r = fb.items[fbIds[i]];
      if (!r) continue;
      var stIdx = Math.max(1, Math.min(4, Number(r.stage) || 1)) - 1;
      fbStages[stIdx] += 1;
      if (r.nextDueAt && r.nextDueAt <= now) fbDue += 1;
    }

    var nativeMastered = 0;
    var nativeReview = 0;
    try {
      if (root.SQX_NATIVE_DATA) {
        var np = typeof root.SQX_NATIVE_DATA.getProgress === 'function' ? root.SQX_NATIVE_DATA.getProgress() : null;
        var nq = typeof root.SQX_NATIVE_DATA.getQuizProgress === 'function' ? root.SQX_NATIVE_DATA.getQuizProgress() : null;
        if (np) {
          nativeMastered = Array.isArray(np.masteredIds) ? np.masteredIds.length : 0;
          nativeReview = Array.isArray(np.reviewIds) ? np.reviewIds.length : 0;
        }
        if (nq && Array.isArray(nq.wrongIds)) {
          nativeReview += nq.wrongIds.length;
        }
      }
    } catch (_) {}

    /* 双大数：今日新学 & 待复习 */
    var newGoal = Number(plan && (plan.newTarget != null ? plan.newTarget : (plan.dailyNewGoal != null ? plan.dailyNewGoal : (plan.newGoal != null ? plan.newGoal : 10))));
    if (!Number.isFinite(newGoal) || newGoal <= 0) newGoal = 10;

    var newDone = Number(plan && (plan.newDone != null ? plan.newDone : (plan.learnedToday != null ? plan.learnedToday : (plan.todayNewDone != null ? plan.todayNewDone : fb.todayNew))));
    if (!Number.isFinite(newDone) || newDone < 0) newDone = fb.todayNew || 0;

    var newRemaining = Number(plan && (plan.newCount != null ? plan.newCount : (plan.newToday != null ? plan.newToday : (plan.newRemaining != null ? plan.newRemaining : Math.max(0, newGoal - newDone)))));
    if (!Number.isFinite(newRemaining) || newRemaining < 0) newRemaining = Math.max(0, newGoal - newDone);

    var rawDue = plan && (plan.dueReviewCount != null ? plan.dueReviewCount
      : (plan.dueCount != null ? plan.dueCount
      : (plan.reviewCount != null ? plan.reviewCount
      : (plan.reviewDue != null ? plan.reviewDue : plan.dueToday))));
    var dueCount = Number(rawDue != null ? rawDue : (fbDue + nativeReview));
    if (!Number.isFinite(dueCount) || dueCount < 0) dueCount = fbDue + nativeReview;

    var reviewDone = Number(plan && (plan.reviewDone != null ? plan.reviewDone : (plan.reviewedToday != null ? plan.reviewedToday : fb.todayReview)));
    if (!Number.isFinite(reviewDone) || reviewDone < 0) reviewDone = fb.todayReview || 0;

    /* 艾宾浩斯四阶分布 */
    var s1 = 0, s2 = 0, s3 = 0, s4 = 0;
    var rawBreak = (plan && (plan.stages || plan.ebbinghaus || plan.breakdown || plan.buckets || plan.memory))
      || (stats && (stats.stages || stats.ebbinghaus || stats.breakdown || stats.buckets || stats.memory || stats));
    if (Array.isArray(rawBreak) && rawBreak.length >= 4) {
      s1 = Math.max(0, Number(rawBreak[0]) || 0);
      s2 = Math.max(0, Number(rawBreak[1]) || 0);
      s3 = Math.max(0, Number(rawBreak[2]) || 0);
      s4 = Math.max(0, Number(rawBreak[3]) || 0);
    } else if (rawBreak && typeof rawBreak === 'object') {
      s1 = Math.max(0, Number(rawBreak.init != null ? rawBreak.init : (rawBreak.stage1 != null ? rawBreak.stage1 : (rawBreak.s1 != null ? rawBreak.s1 : (rawBreak.initial != null ? rawBreak.initial : (rawBreak.learning != null ? rawBreak.learning : rawBreak.fresh))))) || 0);
      s2 = Math.max(0, Number(rawBreak.solid != null ? rawBreak.solid : (rawBreak.stage2 != null ? rawBreak.stage2 : (rawBreak.s2 != null ? rawBreak.s2 : (rawBreak.consolidating != null ? rawBreak.consolidating : (rawBreak.reviewing != null ? rawBreak.reviewing : rawBreak.familiar))))) || 0);
      s3 = Math.max(0, Number(rawBreak.fluent != null ? rawBreak.fluent : (rawBreak.stage3 != null ? rawBreak.stage3 : (rawBreak.s3 != null ? rawBreak.s3 : (rawBreak.proficient != null ? rawBreak.proficient : (rawBreak.skilled != null ? rawBreak.skilled : rawBreak.strong))))) || 0);
      s4 = Math.max(0, Number(rawBreak.mastered != null ? rawBreak.mastered : (rawBreak.stage4 != null ? rawBreak.stage4 : (rawBreak.s4 != null ? rawBreak.s4 : (rawBreak.memorized != null ? rawBreak.memorized : rawBreak.deep)))) || 0);
    }

    var totalFromSrs = s1 + s2 + s3 + s4;
    if (totalFromSrs === 0 && !plan && (fbIds.length > 0 || nativeMastered > 0)) {
      s1 = fbStages[0];
      s2 = fbStages[1] + Math.min(nativeReview, 6);
      s3 = fbStages[2];
      s4 = fbStages[3] + nativeMastered;
    }
    var totalLearned = Number(plan && (plan.totalLearned != null ? plan.totalLearned : plan.learnedCount));
    if (!Number.isFinite(totalLearned) || totalLearned < (s1 + s2 + s3 + s4)) {
      totalLearned = s1 + s2 + s3 + s4;
    }

    /* 五模态实时题量 */
    var modCountsApi = null;
    try {
      if (root.SQX_SRS && typeof root.SQX_SRS.getModalityCounts === 'function') {
        modCountsApi = root.SQX_SRS.getModalityCounts();
      }
    } catch (_) {}
    var rawCounts = modCountsApi
      || (plan && (plan.modalityCounts || plan.modeCounts || plan.counts))
      || (stats && (stats.modalityCounts || stats.modeCounts || stats.counts))
      || {};
    var D = root.SQX_NATIVE_DATA;
    var datasetTotals = null;
    try {
      if (D && typeof D.getDatasetTotals === 'function') {
        datasetTotals = D.getDatasetTotals() || null;
      }
    } catch (_) {}
    var ivLen = (datasetTotals && Number(datasetTotals.interviews) > 0) ? Number(datasetTotals.interviews) : 59;
    try {
      if (D && typeof D.getInterviews === 'function') {
        var ivs = D.getInterviews();
        if (Array.isArray(ivs) && ivs.length > 0) ivLen = Math.max(ivLen, ivs.length);
      }
    } catch (_) {}
    var mcqTotal = (datasetTotals && Number(datasetTotals.mcqs || datasetTotals.quizzes) > 0)
      ? Number(datasetTotals.mcqs || datasetTotals.quizzes)
      : 0;
    var playableMcq = 0;
    var datasetsReady = false;
    try {
      if (D && typeof D.getQuizQuestions === 'function') {
        datasetsReady = !(typeof D.isDatasetLoaded === 'function') || (D.isDatasetLoaded('deep') && D.isDatasetLoaded('stories'));
        var qAll = D.getQuizQuestions('all');
        if (Array.isArray(qAll)) {
          for (var qi = 0; qi < qAll.length; qi++) {
            var qItem = qAll[qi];
            var qStem = qItem && (qItem.q || qItem.question || qItem.stem);
            var qOpts = qItem && (Array.isArray(qItem.opts) ? qItem.opts : (Array.isArray(qItem.options) ? qItem.options : (Array.isArray(qItem.choices) ? qItem.choices : null)));
            if (qStem && qOpts && qOpts.length >= 2) playableMcq += 1;
          }
        }
      }
    } catch (_) {}
    var rawMcq = Number(rawCounts.mcq != null ? rawCounts.mcq : (rawCounts.quiz != null ? rawCounts.quiz : 0)) || 0;
    var mcqCount = (datasetsReady && playableMcq > 0)
      ? playableMcq
      : (rawMcq || mcqTotal || playableMcq || 247);

    var modeCounts = {
      context:   Math.max(1, Number(rawCounts.context != null ? rawCounts.context : (rawCounts.vocab != null ? rawCounts.vocab : 122)) || 122),
      truefalse: Math.max(1, Number(rawCounts.truefalse != null ? rawCounts.truefalse : (rawCounts.tf != null ? rawCounts.tf : 80)) || 80),
      calc:      Math.max(1, Number(rawCounts.calc != null ? rawCounts.calc : (rawCounts.vram != null ? rawCounts.vram : 42)) || 42),
      mcq:       Math.max(1, mcqCount),
      oral:      Math.max(1, Math.max(Number(rawCounts.oral != null ? rawCounts.oral : (rawCounts.interview != null ? rawCounts.interview : 0)) || 0, ivLen)),
    };

    var modeMastery = computeModalityMasteryPct(modeCounts);

    /* 未来 7 日复习预报 */
    var forecast = null;
    try {
      if (root.SQX_SRS) {
        if (typeof root.SQX_SRS.getReviewForecast === 'function') forecast = root.SQX_SRS.getReviewForecast(7);
        else if (typeof root.SQX_SRS.getForecast === 'function') forecast = root.SQX_SRS.getForecast(7);
        else if (plan && Array.isArray(plan.forecast7d)) forecast = plan.forecast7d;
      }
    } catch (_) {}
    if (!Array.isArray(forecast) || forecast.length < 7) {
      forecast = buildFallbackForecast(dueCount, fb);
    }

    return {
      newRemaining: newRemaining,
      newGoal: newGoal,
      newDone: newDone,
      dueCount: dueCount,
      reviewDone: reviewDone,
      stages: [s1, s2, s3, s4],
      totalLearned: totalLearned,
      modeCounts: modeCounts,
      modeMastery: modeMastery,
      forecast: forecast.slice(0, 7),
    };
  }

  function buildFallbackForecast(dueToday, fb) {
    var labels = ['今日', '明日', '+2天', '+3天', '+4天', '+5天', '+6天'];
    var counts = [dueToday, 0, 0, 0, 0, 0, 0];
    var now = Date.now();
    var startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    var baseMs = startOfToday.getTime();

    var srsCounted = false;
    try {
      if (typeof root.localStorage !== 'undefined' && root.localStorage) {
        var rawSrs = root.localStorage.getItem('sqx_srs_cards_v1');
        if (rawSrs) {
          var srsCards = JSON.parse(rawSrs);
          if (srsCards && typeof srsCards === 'object') {
            var sKeys = Object.keys(srsCards);
            for (var si = 0; si < sKeys.length; si++) {
              var sRec = srsCards[sKeys[si]];
              if (!sRec || !sRec.nextDueTs || sRec.nextDueTs <= now) continue;
              var sDiff = Math.floor((sRec.nextDueTs - baseMs) / 86400000);
              if (sDiff >= 1 && sDiff < 7) {
                counts[sDiff] += 1;
                srsCounted = true;
              }
            }
          }
        }
      }
    } catch (_) {}

    if (!srsCounted) {
      var keys = Object.keys((fb && fb.items) || {});
      for (var i = 0; i < keys.length; i++) {
        var rec = fb.items[keys[i]];
        if (!rec || !rec.nextDueAt || rec.nextDueAt <= now) continue;
        var diffDays = Math.floor((rec.nextDueAt - baseMs) / 86400000);
        if (diffDays >= 1 && diffDays < 7) {
          counts[diffDays] += 1;
        }
      }
    }
    return labels.map(function (lbl, idx) {
      return { label: lbl, count: counts[idx], isToday: idx === 0 };
    });
  }

  /* ==================== 语境卡四层深度知识补全（含 Chat 02 扩展包直查） ==================== */
  var _corpusPackIndex = null;
  function lookupCorpusPackEntry(id, term) {
    if (!_corpusPackIndex) {
      _corpusPackIndex = { byId: Object.create(null), byTerm: Object.create(null) };
      try {
        var cards = root.SQX_BUBEI_CORPUS_PACK && Array.isArray(root.SQX_BUBEI_CORPUS_PACK.contextCards)
          ? root.SQX_BUBEI_CORPUS_PACK.contextCards
          : [];
        for (var i = 0; i < cards.length; i++) {
          var c = cards[i];
          if (!c) continue;
          if (c.id) _corpusPackIndex.byId[String(c.id)] = c;
          if (c.term) _corpusPackIndex.byTerm[cleanPlainText(c.term).toLowerCase()] = c;
        }
      } catch (_) {}
    }
    if (id && _corpusPackIndex.byId[id]) return _corpusPackIndex.byId[id];
    var tKey = cleanPlainText(term || '').toLowerCase();
    if (tKey && _corpusPackIndex.byTerm[tKey]) return _corpusPackIndex.byTerm[tKey];
    return null;
  }

  function synthesizeModelFact(models) {
    if (!Array.isArray(models) || !models.length) return '';
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModelByKey === 'function') {
        for (var i = 0; i < models.length; i++) {
          var mk = models[i] && models[i].key;
          if (!mk) continue;
          var m = root.SQX_NATIVE_DATA.getModelByKey(mk);
          if (!m || !m.name) continue;
          var bits = [];
          if (!m.isProprietary && m.total && m.total !== '未公开') {
            bits.push(m.active && m.active !== m.total && m.active !== '未公开' ? (m.total + ' 总参 / ' + m.active + ' 激活') : (m.total + ' 稠密参数'));
          }
          if (m.attention && m.attention !== '未公开') bits.push(cleanPlainText(m.attention));
          if (m.kv && m.kv !== '未公开') bits.push('KV ' + cleanPlainText(m.kv) + '/tok');
          if (m.context && m.context !== '未公开') bits.push(cleanPlainText(m.context) + ' 窗口');
          if (bits.length > 0) {
            return cleanPlainText(m.name) + ' 实测口径：' + bits.slice(0, 3).join(' · ') + '。';
          }
        }
      }
    } catch (_) {}
    return '';
  }

  function enrichContextFourLayers(raw, normModels) {
    var packHit = lookupCorpusPackEntry(raw.id, raw.term || raw.title);
    var paperCitation = cleanPlainText(
      raw.paperCitation || (packHit && packHit.paperCitation) || raw.source || (packHit && packHit.source) || raw.sentenceSource || raw.paper || raw.citation || ''
    );
    var comparisonFact = cleanPlainText(
      raw.comparisonFact || (packHit && packHit.comparisonFact) || ''
    );
    var interviewPitfall = cleanPlainText(
      raw.interviewPitfall || (packHit && packHit.interviewPitfall) || ''
    );

    var searchBlob = [raw.term, raw.termEn, raw.subtitle, raw.domain, raw.contextSentence, raw.sentence].join(' ');
    var matchedRule = null;
    for (var i = 0; i < CONCEPT_INSIGHT_RULES.length; i++) {
      if (CONCEPT_INSIGHT_RULES[i].re.test(searchBlob)) {
        matchedRule = CONCEPT_INSIGHT_RULES[i];
        break;
      }
    }

    if (!paperCitation) {
      paperCitation = (matchedRule && matchedRule.paperCitation) || ('三七弦前沿架构知识库 · ' + cleanPlainText(raw.domain || '核心概念'));
    }
    if (!comparisonFact) {
      comparisonFact = synthesizeModelFact(normModels) || (matchedRule && matchedRule.comparisonFact) ||
        '工程选型需结合单 token KV 体积、活跃参数比例与目标硬件显存带宽做定量权衡。';
    }
    if (!interviewPitfall) {
      interviewPitfall = (matchedRule && matchedRule.interviewPitfall) ||
        '面试高频追问：切忌停留在名词背诵，需能说清它在显存占用、算术强度或训练稳定性上的硬边界与取舍。';
    }

    return {
      paperCitation: paperCitation,
      comparisonFact: comparisonFact,
      interviewPitfall: interviewPitfall,
    };
  }

  /* ==================== 五模态题目归一化与兜底构建 ==================== */
  function normalizeModality(rawType) {
    var t = String(rawType || '').trim().toLowerCase();
    if (t === 'context' || t === 'vocab' || t === 'concept' || t === 'word' || t === 'term') return 'context';
    if (t === 'truefalse' || t === 'tf' || t === 'bool' || t === 'judge' || t === 'true_false' || t === 'true-false') return 'truefalse';
    if (t === 'calc' || t === 'math' || t === 'vram' || t === 'compute' || t === 'numeric') return 'calc';
    if (t === 'oral' || t === 'interview' || t === 'rubric' || t === 'speak') return 'oral';
    if (t === 'mcq' || t === 'quiz' || t === 'choice' || t === 'multiple_choice') return 'mcq';
    return 'context';
  }

  function resolveModelChipObj(keyOrObj) {
    if (!keyOrObj) return null;
    if (typeof keyOrObj === 'object') {
      var k0 = String(keyOrObj.key || keyOrObj.id || '').trim();
      var n0 = cleanPlainText(keyOrObj.name || keyOrObj.title || k0);
      return k0 || n0 ? { key: k0, name: n0 || k0 } : null;
    }
    var k = String(keyOrObj).trim();
    if (!k) return null;
    var disp = k;
    try {
      if (root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.getModelByKey === 'function') {
        var m = root.SQX_NATIVE_DATA.getModelByKey(k);
        if (m && m.name) disp = cleanPlainText(m.name);
      }
    } catch (_) {}
    return { key: k, name: disp };
  }

  function normalizeSessionItem(raw, idx) {
    if (!raw || typeof raw !== 'object') return null;
    var type = normalizeModality(raw.type || raw.modality || raw.kind || raw.mode);
    var id = String(raw.id || (type + ':' + idx));
    var srsStageVal = (raw.srs && raw.srs.stage != null) ? raw.srs.stage
      : (raw.stage != null ? raw.stage : (raw.srsStage != null ? raw.srsStage : 0));
    var stage = Math.max(0, Math.min(4, Number(srsStageVal) || 0));
    var domain = cleanPlainText(raw.domain || raw.category || raw.tag || raw.badge || MODALITY_META[type].label);
    var hex = String(raw.companyHex || raw.accent || raw.hex || MODALITY_META[type].hex);

    if (type === 'context') {
      var rawModels = Array.isArray(raw.models) ? raw.models
        : (Array.isArray(raw.relatedModels) ? raw.relatedModels
        : (raw.linkedModel ? [raw.linkedModel] : (raw.linkedModelKey ? [raw.linkedModelKey] : [])));
      var normModels = rawModels.map(resolveModelChipObj).filter(Boolean);
      var expText = cleanPlainText(raw.explanation || raw.meaning || raw.breakdown || raw.detail || raw.desc || raw.core || '');
      var mechText = cleanPlainText(raw.mechanism || '');
      var mergedExp = expText && mechText && mechText !== expText && expText.indexOf(mechText) === -1
        ? (expText + ' ' + mechText)
        : (expText || mechText);
      var layers = enrichContextFourLayers(raw, normModels);

      return {
        id: id,
        type: 'context',
        stage: stage,
        domain: domain,
        hex: hex,
        term: cleanPlainText(raw.term || raw.title || raw.word || raw.concept || raw.name || '核心概念'),
        subtitle: cleanPlainText(raw.termEn || raw.subtitle || raw.en || raw.english || raw.fullName || raw.sub || ''),
        sentence: String(raw.contextSentence || raw.sentence || raw.example || raw.context || raw.quote || ''),
        source: cleanPlainText(raw.source || raw.sentenceSource || raw.paper || raw.citation || layers.paperCitation),
        paperCitation: layers.paperCitation,
        comparisonFact: layers.comparisonFact,
        interviewPitfall: layers.interviewPitfall,
        explanation: mergedExp,
        formula: String(raw.formula || raw.equation || raw.math || ''),
        models: normModels,
        nextIntervals: raw.nextIntervals || raw.intervals || null,
      };
    }

    if (type === 'truefalse') {
      var ansBool = typeof raw.answer === 'boolean'
        ? raw.answer
        : (typeof raw.isTrue === 'boolean' ? raw.isTrue : (typeof raw.correct === 'boolean' ? raw.correct : String(raw.answer).toLowerCase() === 'true'));
      return {
        id: id,
        type: 'truefalse',
        stage: stage,
        domain: domain,
        hex: hex,
        statement: String(raw.statement || raw.proposition || raw.prompt || raw.question || raw.claim || raw.title || ''),
        answer: ansBool,
        reason: String(raw.reason || raw.why || raw.explanation || raw.detail || ''),
        source: cleanPlainText(raw.source || ''),
        formula: String(raw.formula || raw.equation || ''),
      };
    }

    if (type === 'calc') {
      var rawOpts = Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.choices) ? raw.choices : []);
      var opts = rawOpts.map(function (o) {
        return (o && typeof o === 'object') ? cleanPlainText(o.label || o.text || o.value || '') : cleanPlainText(o);
      }).filter(Boolean);
      if (opts.length < 2) opts = ['~17.5 GB', '~35 GB', '~70 GB', '~140 GB'];
      var cIdx = Number(raw.correctIdx != null ? raw.correctIdx : (raw.answerIdx != null ? raw.answerIdx : raw.answerIndex));
      if (!Number.isFinite(cIdx) || cIdx < 0 || cIdx >= opts.length) {
        var ansStr = cleanPlainText(raw.answer || '');
        cIdx = Math.max(0, opts.indexOf(ansStr));
      }
      var specs = Array.isArray(raw.specs) ? raw.specs : (Array.isArray(raw.params) ? raw.params : (Array.isArray(raw.given) ? raw.given : []));
      return {
        id: id,
        type: 'calc',
        stage: stage,
        domain: domain,
        hex: hex,
        specs: specs.map(cleanPlainText).filter(Boolean),
        prompt: String(raw.prompt || raw.scenario || raw.question || raw.stem || raw.title || ''),
        options: opts.slice(0, 4),
        correctIdx: cIdx,
        formula: String(raw.formula || raw.derivation || raw.breakdown || ''),
        explanation: String(raw.explanation || raw.reason || raw.why || ''),
      };
    }

    if (type === 'oral') {
      var rubricRaw = Array.isArray(raw.rubric) ? raw.rubric
        : (Array.isArray(raw.rubricPoints) ? raw.rubricPoints
        : (Array.isArray(raw.keyPoints) ? raw.keyPoints
        : (Array.isArray(raw.points) ? raw.points : [])));
      var rubric = rubricRaw.map(function (pt) {
        return (pt && typeof pt === 'object') ? cleanPlainText(pt.text || pt.label || pt.point || '') : cleanPlainText(pt);
      }).filter(Boolean);
      if (rubric.length === 0) {
        rubric = [
          '准确界定问题背景与工程瓶颈',
          '清晰阐述核心机制与关键公式直觉',
          '对比主流替代方案的量化取舍',
          '给出线上落地边界与常见踩坑点',
        ];
      }
      var comps = Array.isArray(raw.companies) ? raw.companies : (raw.company ? [raw.company] : []);
      return {
        id: id,
        type: 'oral',
        stage: stage,
        domain: domain,
        hex: hex,
        companies: comps.map(cleanPlainText).filter(Boolean),
        freq: Number(raw.freq) || 4,
        prompt: String(raw.prompt || raw.blindPrompt || raw.question || raw.title || ''),
        coreAnswer: String(raw.coreAnswer || raw.answer || raw.answerBody || raw.summary || ''),
        rubric: rubric.slice(0, 4),
        formula: String(raw.formula || ''),
      };
    }

    /* mcq */
    var mOptsRaw = Array.isArray(raw.opts) ? raw.opts : (Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.choices) ? raw.choices : []));
    var mOpts = mOptsRaw.map(function (o) {
      return (o && typeof o === 'object') ? String(o.text || o.label || '') : String(o == null ? '' : o);
    }).filter(Boolean);
    var rawA = raw.a != null ? raw.a : (raw.correctIdx != null ? raw.correctIdx : (raw.answerIdx != null ? raw.answerIdx : (raw.answer != null ? raw.answer : raw.correct)));
    var mIdx = Number(rawA);
    if (!Number.isFinite(mIdx) || mIdx < 0 || mIdx >= mOpts.length) mIdx = 0;

    return {
      id: id,
      quizId: String(raw.rawQuizId || raw.quizId || (id.indexOf('mcq:') === 0 ? id.slice(4) : (/^(journey|dilemma|scenario|sandbox|deep):/i.test(id) ? id : ''))),
      type: 'mcq',
      stage: stage,
      domain: domain,
      hex: hex,
      stem: String(raw.q || raw.question || raw.stem || raw.prompt || raw.title || ''),
      options: mOpts,
      correctIdx: mIdx,
      explanation: String(raw.why || raw.explanation || raw.reason || raw.detail || ''),
      formula: String(raw.formula || ''),
    };
  }

  function buildFallbackSession(mode, count) {
    var target = Math.max(4, Number(count) || DEFAULT_SESSION_SIZE);
    var poolContext = FALLBACK_CONTEXT_ITEMS.slice();
    var poolTf = FALLBACK_TF_ITEMS.slice();
    var poolCalc = FALLBACK_CALC_ITEMS.slice();
    var poolOral = FALLBACK_ORAL_ITEMS.slice();
    var poolMcq = [];

    try {
      if (root.SQX_NATIVE_DATA) {
        if (typeof root.SQX_NATIVE_DATA.getQuizQuestions === 'function') {
          var qs = root.SQX_NATIVE_DATA.getQuizQuestions('all') || [];
          for (var i = 0; i < qs.length && poolMcq.length < 24; i++) {
            var q = qs[i];
            var opts = Array.isArray(q.choices) ? q.choices : (Array.isArray(q.options) ? q.options : []);
            if (q && q.id && opts.length >= 3) {
              poolMcq.push({
                id: String(q.id),
                quizId: String(q.id),
                type: 'mcq',
                domain: cleanPlainText(q.badge || q.categoryLabel || '真题精选'),
                companyHex: q.companyHex || '#3961df',
                question: q.question || q.stem || q.q || q.title || '',
                options: opts,
                correctIdx: Number(q.correctIdx != null ? q.correctIdx : (q.answer != null ? q.answer : 0)),
                explanation: q.explanation || q.why || '',
                formula: q.formula || '',
              });
            }
          }
        }
        if (typeof root.SQX_NATIVE_DATA.getInterviews === 'function') {
          var ivs = root.SQX_NATIVE_DATA.getInterviews() || [];
          for (var j = 0; j < ivs.length && poolOral.length < 16; j++) {
            var iv = ivs[j];
            if (!iv || !iv.title) continue;
            var pts = Array.isArray(iv.rubric) ? iv.rubric : (Array.isArray(iv.rubricPoints) ? iv.rubricPoints : []);
            if (pts.length >= 2) {
              poolOral.push({
                id: 'interview:' + String(iv.id || j),
                type: 'oral',
                domain: cleanPlainText(iv.domainLabel || iv.domain || '大厂面经'),
                companyHex: '#7048d6',
                companies: Array.isArray(iv.companies) ? iv.companies.slice(0, 3) : ['面试高频'],
                freq: Number(iv.freq) || 4,
                prompt: cleanPlainText(iv.blindPrompt || iv.title),
                coreAnswer: cleanPlainText(iv.coreAnswer || iv.summary || ''),
                rubric: pts.slice(0, 4),
                formula: iv.formula || '',
              });
            }
          }
        }
      }
    } catch (_) {}

    var roleMeta = getPathMeta(getActiveRoleId());

    function pickRotated(arr, n) {
      if (!arr.length) return [];
      var sorted = arr.slice().sort(function (a, b) {
        return scoreItemForPath(b, roleMeta) - scoreItemForPath(a, roleMeta);
      });
      var topHalf = sorted.slice(0, Math.max(n * 2, Math.ceil(sorted.length * 0.65)));
      var offset = (new Date().getHours() + new Date().getMinutes()) % topHalf.length;
      var out = [];
      for (var k = 0; k < Math.min(n, topHalf.length); k++) {
        out.push(topHalf[(offset + k) % topHalf.length]);
      }
      return out;
    }

    var selected = [];
    if (mode === 'context') selected = pickRotated(poolContext, target);
    else if (mode === 'truefalse') selected = pickRotated(poolTf, target);
    else if (mode === 'calc') selected = pickRotated(poolCalc, target);
    else if (mode === 'oral') selected = pickRotated(poolOral, target);
    else if (mode === 'mcq') selected = pickRotated(poolMcq.length ? poolMcq : poolContext, target);
    else {
      var buckets = {
        context: pickRotated(poolContext, 5),
        truefalse: pickRotated(poolTf, 4),
        calc: pickRotated(poolCalc, 3),
        mcq: pickRotated(poolMcq, 4),
        oral: pickRotated(poolOral, 3),
      };
      var ptrs = { context: 0, truefalse: 0, calc: 0, mcq: 0, oral: 0 };
      var order = roleMeta.mixOrder || ['context', 'truefalse', 'context', 'calc', 'mcq', 'context', 'truefalse', 'oral'];
      for (var oi = 0; oi < order.length && selected.length < target; oi++) {
        var modKey = order[oi];
        var b = buckets[modKey];
        if (b && ptrs[modKey] < b.length) {
          selected.push(b[ptrs[modKey]++]);
        }
      }
      var fallbackOrder = ['context', 'mcq', 'truefalse', 'calc', 'oral'];
      for (var fi = 0; fi < fallbackOrder.length && selected.length < target; fi++) {
        var fb = buckets[fallbackOrder[fi]];
        while (fb && ptrs[fallbackOrder[fi]] < fb.length && selected.length < target) {
          selected.push(fb[ptrs[fallbackOrder[fi]]++]);
        }
      }
    }

    return selected.slice(0, target).map(normalizeSessionItem).filter(Boolean);
  }

  function fetchMixedSessionSafe(mode, count) {
    var m = String(mode || 'mixed').trim().toLowerCase();
    var n = Math.max(4, Number(count) || DEFAULT_SESSION_SIZE);
    var roleMeta = getPathMeta(getActiveRoleId());
    try {
      if (root.SQX_SRS && typeof root.SQX_SRS.getMixedSession === 'function') {
        var fetchN = m === 'mixed' ? Math.max(n * 2, 16) : n;
        var raw = root.SQX_SRS.getMixedSession(m, fetchN);
        if (Array.isArray(raw) && raw.length > 0) {
          var normalized = raw.map(normalizeSessionItem).filter(Boolean);
          if (normalized.length > 0) {
            if (m !== 'mixed' || normalized.length <= n) return normalized.slice(0, n);
            var ranked = normalized.map(function (item, idx) {
              var dueBoost = (Number(item.stage) > 0 && item.isDue) ? 5 : 0;
              return { item: item, idx: idx, score: dueBoost + scoreItemForPath(item, roleMeta) };
            });
            ranked.sort(function (a, b) { return (b.score - a.score) || (a.idx - b.idx); });
            return ranked.slice(0, n).map(function (r) { return r.item; });
          }
        }
      }
    } catch (_) {}
    return buildFallbackSession(m, n);
  }

  function computeStageIntervalPreview(item) {
    var stage = Math.max(0, Math.min(4, Math.floor(Number(item && item.stage) || 0)));
    var nextStage = Math.min(4, stage + 1);
    var knownDays = INTERVAL_DAYS[nextStage] || 3;
    var defaultForgot = '本轮重学';
    var defaultFuzzy = FUZZY_INTERVAL_LABELS[stage] || '12 小时后';
    var defaultKnown = knownDays + ' 天后';

    if (item && item.nextIntervals && typeof item.nextIntervals === 'object') {
      var extForgot = cleanPlainText(item.nextIntervals.forgot || item.nextIntervals.again || '') || defaultForgot;
      var extFuzzy = cleanPlainText(item.nextIntervals.fuzzy || item.nextIntervals.hard || '') || defaultFuzzy;
      var extKnown = cleanPlainText(item.nextIntervals.known || item.nextIntervals.good || '') || defaultKnown;
      if (extFuzzy === extKnown) {
        extFuzzy = defaultFuzzy;
        extKnown = defaultKnown;
      }
      if (extForgot === extFuzzy) {
        extForgot = defaultForgot;
      }
      return { forgot: extForgot, fuzzy: extFuzzy, known: extKnown };
    }

    return { forgot: defaultForgot, fuzzy: defaultFuzzy, known: defaultKnown };
  }

  function commitSrsRating(item, rating, meta) {
    var srsRating = rating === 'known' ? 'know' : (rating === 'fuzzy' ? 'fuzzy' : 'forgot');
    var qualityNum = rating === 'known' ? 3 : (rating === 'fuzzy' ? 2 : 1);
    var res = null;
    try {
      if (root.SQX_SRS) {
        if (typeof root.SQX_SRS.recordRating === 'function') {
          res = root.SQX_SRS.recordRating(item.id, srsRating, Object.assign({ modality: item.type }, meta || {}));
        } else if (typeof root.SQX_SRS.recordReview === 'function') {
          res = root.SQX_SRS.recordReview(item.id, srsRating, meta);
        } else if (typeof root.SQX_SRS.rateItem === 'function') {
          res = root.SQX_SRS.rateItem(item.id, srsRating, meta);
        } else if (typeof root.SQX_SRS.submitReview === 'function') {
          res = root.SQX_SRS.submitReview(item.id, qualityNum, meta);
        }
      }
    } catch (_) {}

    if (item.type === 'mcq' && item.quizId && root.SQX_NATIVE_DATA && typeof root.SQX_NATIVE_DATA.recordQuizAnswer === 'function') {
      try {
        root.SQX_NATIVE_DATA.recordQuizAnswer(item.quizId, meta && meta.chosenIdx != null ? meta.chosenIdx : 0, rating === 'known');
      } catch (_) {}
    }

    var fbRes = res ? null : recordFallbackSrs(item.id, rating);

    try {
      if (!res && typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('sqx-native-progress', { detail: { source: 'bubei', id: item.id, rating: srsRating } }));
      }
    } catch (_) {}

    var prevStage = Math.max(0, Math.min(4, Number(item.stage != null ? item.stage : (fbRes ? fbRes.prevStage : 0)) || 0));
    var expectedPreview = computeStageIntervalPreview(item);
    var nextDays = (res && Number.isFinite(Number(res.intervalDays != null ? res.intervalDays : (res.nextDays != null ? res.nextDays : res.interval))))
      ? Number(res.intervalDays != null ? res.intervalDays : (res.nextDays != null ? res.nextDays : res.interval))
      : (fbRes ? fbRes.nextDays : (rating === 'forgot' ? 0 : (rating === 'fuzzy' ? 0.5 : 3)));
    var nextStage = (res && Number.isFinite(Number(res.stage != null ? res.stage : res.nextStage)))
      ? Math.max(0, Math.min(4, Number(res.stage != null ? res.stage : res.nextStage)))
      : (fbRes ? fbRes.nextStage : 1);
    var intervalLabel = (res && (res.intervalLabel || res.nextLabel))
      ? cleanPlainText(res.intervalLabel || res.nextLabel)
      : (expectedPreview[rating] || (nextDays <= 0 ? '本轮重学' : (nextDays + ' 天后')));

    return {
      prevStage: prevStage,
      nextStage: nextStage,
      nextDays: nextDays,
      intervalLabel: intervalLabel,
      upgraded: nextStage > prevStage,
    };
  }

  function getJourneyStagesSafe() {
    var rawStages = [];
    var qp = { answeredIds: [], correctIds: [] };
    try {
      if (root.SQX_NATIVE_DATA) {
        if (typeof root.SQX_NATIVE_DATA.getJourneyStages === 'function') {
          var s = root.SQX_NATIVE_DATA.getJourneyStages();
          if (Array.isArray(s) && s.length > 0) rawStages = s;
        }
        if (typeof root.SQX_NATIVE_DATA.getQuizProgress === 'function') {
          var q = root.SQX_NATIVE_DATA.getQuizProgress() || {};
          qp.answeredIds = Array.isArray(q.answeredIds)
            ? q.answeredIds
            : (q.answered && typeof q.answered === 'object' ? Object.keys(q.answered) : []);
          qp.correctIds = Array.isArray(q.masteredQuizIds) ? q.masteredQuizIds : [];
        }
      }
    } catch (_) {}

    var answeredSet = Object.create(null);
    for (var a = 0; a < qp.answeredIds.length; a++) answeredSet[qp.answeredIds[a]] = true;
    for (var c = 0; c < qp.correctIds.length; c++) answeredSet[qp.correctIds[c]] = true;

    var source = rawStages.length > 0 ? rawStages : FALLBACK_STAGES;
    var totalQ = 0;
    var totalDone = 0;
    var list = [];

    for (var i = 0; i < source.length; i++) {
      var st = source[i] || {};
      var id = String(st.id || ('j' + (i + 1)));
      var no = String(st.no || String(i + 1).padStart(2, '0'));
      var rawTitle = cleanPlainText(st.title || ('第 ' + no + ' 关'));
      var mappedShort = STAGE_SHORT_TITLES[id] || STAGE_SHORT_TITLES[no] || STAGE_SHORT_TITLES['j' + (i + 1)] || '';
      var shortTitle = mappedShort || st.shortTitle || rawTitle.replace(/：.*$/, '').replace(/、.*$/, '');
      var modelTag = STAGE_MODEL_TAGS[id] || STAGE_MODEL_TAGS[no] || STAGE_MODEL_TAGS['j' + (i + 1)] || 'LLM';
      var qCount = Number(st.quizCount) || (Array.isArray(st.quizIds) ? st.quizIds.length : (Number(st.total) || 7));
      var done = 0;
      if (Array.isArray(st.quizIds) && st.quizIds.length > 0) {
        for (var qi = 0; qi < st.quizIds.length; qi++) {
          if (answeredSet[st.quizIds[qi]]) done += 1;
        }
      } else {
        for (var qk = 1; qk <= qCount; qk++) {
          if (answeredSet['journey:' + id + '-' + qk]) done += 1;
        }
      }
      if (Number.isFinite(Number(st.masteredCount))) done = Math.max(done, Math.floor(Number(st.masteredCount)));
      done = Math.min(qCount, done);
      totalQ += qCount;
      totalDone += done;
      list.push({ id: id, no: no, title: rawTitle, shortTitle: shortTitle, modelTag: modelTag, done: done, total: qCount });
    }

    return { stages: list, totalDone: totalDone, totalQ: totalQ };
  }

  /* ==================== 1:1 物理滑动挂载（优先 Squad E1，内置完整三向物理引擎） ==================== */
  function attachSwipePhysicsSafe(cardEl, cfg) {
    if (!cardEl) return function () {};
    var opts = cfg || {};
    var thresholdX = opts.thresholdX || 84;
    var thresholdY = opts.thresholdY || 72;
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : function () {};
    var onCommit = typeof opts.onCommit === 'function' ? opts.onCommit : function () {};
    var onTap = typeof opts.onTap === 'function' ? opts.onTap : null;

    function normalizeCommitDir(rawDir) {
      var d = (rawDir && typeof rawDir === 'object') ? (rawDir.dir || rawDir.direction || rawDir.rating || '') : rawDir;
      var s = String(d || '').trim().toLowerCase();
      if (s === 'right' || s === 'know' || s === 'known') return 'right';
      if (s === 'left' || s === 'forget' || s === 'forgot') return 'left';
      if (s === 'up' || s === 'fuzzy' || s === 'top') return 'up';
      return '';
    }

    function normalizeProgressArgs(a, b, c) {
      if (a && typeof a === 'object') {
        var d0 = normalizeCommitDir(a.dir || a.direction || '');
        var p0 = Math.max(0, Math.min(1, Math.abs(Number(a.progress != null ? a.progress : (a.ratio != null ? a.ratio : 0))) || 0));
        var dx0 = Number(a.dx) || 0;
        var dy0 = Number(a.dy) || 0;
        if (!d0) {
          if (Math.abs(dx0) >= Math.abs(dy0) && Math.abs(dx0) > 6) d0 = dx0 > 0 ? 'right' : 'left';
          else if (dy0 < -10) d0 = 'up';
        }
        return { dir: d0, progress: p0, dx: dx0, dy: dy0 };
      }
      if (typeof a === 'string') {
        return { dir: normalizeCommitDir(a), progress: Math.max(0, Math.min(1, Math.abs(Number(b) || 0))), dx: 0, dy: 0 };
      }
      var dx1 = Number(a) || 0;
      var dy1 = Number(b) || 0;
      var dir1 = '';
      var prog1 = 0;
      if (Math.abs(dx1) >= Math.abs(dy1) * 0.92 && Math.abs(dx1) > 6) {
        dir1 = dx1 > 0 ? 'right' : 'left';
        prog1 = Math.min(1, Math.abs(dx1) / thresholdX);
      } else if (dy1 < -12) {
        dir1 = 'up';
        prog1 = Math.min(1, Math.abs(dy1) / thresholdY);
      } else if (c != null) {
        prog1 = Math.min(1, Math.abs(Number(c) || 0));
      }
      return { dir: dir1, progress: prog1, dx: dx1, dy: dy1 };
    }

    /* 若 Squad E1 已提供 attachCardSwipePhysics，则优先接入（返回 { destroy, triggerFlyOut, reset }） */
    if (root.SQX_SPRING && typeof root.SQX_SPRING.attachCardSwipePhysics === 'function') {
      try {
        var handle = root.SQX_SPRING.attachCardSwipePhysics(cardEl, {
          thresholdX: thresholdX,
          thresholdY: thresholdY,
          onProgress: function (a, b, c) {
            onProgress(normalizeProgressArgs(a, b, c));
          },
          onCommit: function (dirRaw) {
            var nd = normalizeCommitDir(dirRaw);
            if (nd) onCommit(nd, true);
          },
          onTap: onTap || undefined,
        });
        return {
          isSpringPhysics: true,
          triggerFlyOut: (handle && typeof handle.triggerFlyOut === 'function')
            ? function (dir, cb) { handle.triggerFlyOut(dir, cb); }
            : null,
          destroy: function destroyExt() {
            try {
              if (typeof handle === 'function') handle();
              else if (handle && typeof handle.destroy === 'function') handle.destroy();
            } catch (_) {}
          },
        };
      } catch (_) {}
    }

    /* 内置 1:1 Pointer-Drag 三向弹簧手势引擎（右认识 / 左忘记 / 上模糊 + 轻点展开） */
    var destroyed = false;
    var activePointerId = null;
    var isTracking = false;
    var isDragging = false;
    var isCommitting = false;
    var startedOnControl = false;
    var downX = 0;
    var downY = 0;
    var downT = 0;
    var curX = 0;
    var curY = 0;
    var maxDist = 0;
    var samples = [];
    var suppressClickUntil = 0;

    function nowMs() {
      return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    }

    function isInteractiveEl(target) {
      if (!target || target === cardEl || typeof target.closest !== 'function') return false;
      var hit = target.closest('button, a, input, textarea, [data-no-swipe]');
      return Boolean(hit && hit !== cardEl);
    }

    function applyTransform(dx, dy, animated) {
      curX = dx;
      curY = dy;
      var rot = Math.max(-13, Math.min(13, dx * 0.045));
      cardEl.style.transition = animated
        ? 'transform 260ms cubic-bezier(0.22, 1.2, 0.36, 1), opacity 220ms ease'
        : 'none';
      cardEl.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0) rotate(' + rot.toFixed(2) + 'deg)';

      var dir = '';
      var progress = 0;
      if (Math.abs(dx) >= Math.abs(dy) * 0.9 && Math.abs(dx) > 10) {
        dir = dx > 0 ? 'right' : 'left';
        progress = Math.min(1, Math.abs(dx) / thresholdX);
      } else if (dy < -14 && Math.abs(dy) > Math.abs(dx) * 1.05) {
        dir = 'up';
        progress = Math.min(1, Math.abs(dy) / thresholdY);
      }
      onProgress({ dir: dir, progress: progress, dx: dx, dy: dy });
    }

    function onClickCapture(e) {
      if (nowMs() <= suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    }

    function onPointerDown(e) {
      if (destroyed || isCommitting) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (activePointerId !== null) return;
      if (isInteractiveEl(e.target)) {
        startedOnControl = true;
        return;
      }
      startedOnControl = false;
      activePointerId = e.pointerId;
      isTracking = true;
      isDragging = false;
      downX = e.clientX;
      downY = e.clientY;
      downT = nowMs();
      curX = 0;
      curY = 0;
      maxDist = 0;
      samples = [{ x: downX, y: downY, t: downT }];
    }

    function onPointerMove(e) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var t = nowMs();
      var dx = e.clientX - downX;
      var dy = e.clientY - downY;
      var dist = Math.hypot(dx, dy);
      if (dist > maxDist) maxDist = dist;
      samples.push({ x: e.clientX, y: e.clientY, t: t });
      while (samples.length > 2 && samples[0].t < t - 90) samples.shift();

      if (!isDragging) {
        /* 左右滑或明显上滑超过阈值时锁定手势，下滑留给卡片纵向滚动 */
        var wantHorizontal = Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.08;
        var wantUp = dy < -18 && Math.abs(dy) > Math.abs(dx) * 1.25;
        var scrollHost = cardEl.closest('.sqx-bb-s-body');
        var atTop = !scrollHost || scrollHost.scrollTop <= 2;
        if (!wantHorizontal && !(wantUp && atTop)) {
          return;
        }
        isDragging = true;
        suppressClickUntil = t + 420;
        cardEl.style.willChange = 'transform';
        try { cardEl.setPointerCapture(e.pointerId); } catch (_) {}
      }

      if (isDragging) {
        var dampedY = dy > 0 ? dy * 0.25 : dy * 0.86;
        applyTransform(dx, dampedY, false);
      }
    }

    function finishDrag(e, cancelled) {
      if (destroyed || !isTracking || e.pointerId !== activePointerId) return;
      var wasDragging = isDragging;
      isTracking = false;
      isDragging = false;
      activePointerId = null;

      var t = nowMs();
      var dur = t - downT;
      try { cardEl.releasePointerCapture(e.pointerId); } catch (_) {}

      if (!wasDragging) {
        if (!cancelled && !startedOnControl && maxDist < 8 && dur < 320 && onTap) {
          onTap();
        }
        return;
      }

      suppressClickUntil = t + 360;
      var vx = 0;
      var vy = 0;
      if (samples.length >= 2) {
        var newest = samples[samples.length - 1];
        var oldest = samples[0];
        var dt = newest.t - oldest.t;
        if (dt >= 4) {
          vx = (newest.x - oldest.x) / dt;
          vy = (newest.y - oldest.y) / dt;
        }
      }

      var commitDir = '';
      if (!cancelled) {
        if (curX >= thresholdX || (vx > 0.52 && curX > 24)) commitDir = 'right';
        else if (curX <= -thresholdX || (vx < -0.52 && curX < -24)) commitDir = 'left';
        else if (curY <= -thresholdY || (vy < -0.52 && curY < -24)) commitDir = 'up';
      }

      if (commitDir) {
        isCommitting = true;
        cardEl.style.transition = 'transform 220ms cubic-bezier(0.2, 0.85, 0.3, 1), opacity 200ms ease';
        if (commitDir === 'right') {
          cardEl.style.transform = 'translate3d(420px, ' + (curY - 12).toFixed(0) + 'px, 0) rotate(14deg)';
        } else if (commitDir === 'left') {
          cardEl.style.transform = 'translate3d(-420px, ' + (curY - 12).toFixed(0) + 'px, 0) rotate(-14deg)';
        } else {
          cardEl.style.transform = 'translate3d(' + curX.toFixed(0) + 'px, -420px, 0) scale(0.95)';
        }
        cardEl.style.opacity = '0';
        onCommit(commitDir);
        return;
      }

      /* 弹簧复位 */
      applyTransform(0, 0, true);
      setTimeout(function () {
        if (!destroyed && !isDragging && !isCommitting) {
          cardEl.style.transform = '';
          cardEl.style.transition = '';
          cardEl.style.willChange = '';
        }
      }, 280);
    }

    function onPointerUp(e) { finishDrag(e, false); }
    function onPointerCancel(e) { finishDrag(e, true); }
    function onDragStart(e) { e.preventDefault(); }

    cardEl.addEventListener('click', onClickCapture, true);
    cardEl.addEventListener('pointerdown', onPointerDown);
    cardEl.addEventListener('pointermove', onPointerMove);
    cardEl.addEventListener('pointerup', onPointerUp);
    cardEl.addEventListener('pointercancel', onPointerCancel);
    cardEl.addEventListener('dragstart', onDragStart);

    return {
      isSpringPhysics: false,
      triggerFlyOut: null,
      destroy: function destroyFallbackSwipe() {
        destroyed = true;
        cardEl.removeEventListener('click', onClickCapture, true);
        cardEl.removeEventListener('pointerdown', onPointerDown);
        cardEl.removeEventListener('pointermove', onPointerMove);
        cardEl.removeEventListener('pointerup', onPointerUp);
        cardEl.removeEventListener('pointercancel', onPointerCancel);
        cardEl.removeEventListener('dragstart', onDragStart);
        cardEl.style.willChange = '';
      },
    };
  }

  /* ==================== 方案 A+ · 精工暖金穿弦图标系 (viewBox 0 0 24 24, 18px) ==================== */
  var ICONS = {
    scene:
      '<svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M9 2.5a6.5 6.5 0 1 0 6.5 6.5c0-1.1-.8-1.8-1.9-1.8h-1.1a1.5 1.5 0 0 1-1.5-1.5V4.4C11 3.3 10.1 2.5 9 2.5Z"/>' +
        '<circle cx="6.2" cy="7.6" r="0.9" fill="currentColor" stroke="none"/>' +
        '<circle cx="6.8" cy="11.2" r="0.9" fill="currentColor" stroke="none"/>' +
      '</svg>',
    /* 专注番茄钟：圆形表盘 + 顶部拨弦冠 + 暖金指针与双侧共振音弧 */
    pomo:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle stroke-width="1.65" cx="12" cy="13.0" r="7.0"/>' +
        '<path stroke-width="1.65" d="M9.6 3.4 H14.4"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.65" d="M12.0 9.4 V13.0 L14.8 14.6"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.25" opacity="0.80" d="M5.0 7.6 A9.2 9.2 0 0 1 7.6 5.0 M19.0 7.6 A9.2 9.2 0 0 0 16.4 5.0"/>' +
      '</svg>',
    /* 复习日历：圆角历框 + 暖金艾宾浩斯记忆保持共振弦波 */
    calendar:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect stroke-width="1.65" x="3.6" y="5.0" width="16.8" height="15.0" rx="3.2"/>' +
        '<path stroke-width="1.65" d="M8.0 3.0 V6.2 M16.0 3.0 V6.2 M3.8 9.8 H20.2"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.6" d="M7.0 16.4 C9.0 13.4 10.8 13.4 12.6 15.6 C14.2 17.4 15.8 16.4 17.0 13.4"/>' +
      '</svg>',
    chevron:
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="m6 3.5 4.5 4.5L6 12.5"/>' +
      '</svg>',
    /* 语境识概念：卷页书卷 + 双暖金飞弦微纹 */
    context:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path stroke-width="1.65" d="M4.8 5.2 A2.2 2.2 0 0 1 7.0 3.0 H18.2 V17.6 H7.0 A2.2 2.2 0 0 0 4.8 19.8 V5.2 Z"/>' +
        '<path stroke-width="1.65" d="M4.8 17.6 H18.2"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.55" d="M8.6 13.6 Q11.4 9.0 15.6 6.8"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.15" opacity="0.80" d="M9.6 15.0 Q12.4 11.8 15.6 10.4"/>' +
      '</svg>',
    /* 真伪快判：共振脉冲折线 + 暖金基弦拱弧与中枢节点 */
    truefalse:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path stroke-width="1.7" d="M3.4 12.0 H7.4 L9.8 6.4 L13.2 17.6 L15.8 10.6 L17.4 12.0 H20.6"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.25" opacity="0.80" d="M4.4 15.8 Q12.0 8.2 19.6 15.8"/>' +
        '<circle class="sqx-silk-fill" cx="12.0" cy="12.0" r="1.5" stroke="none"/>' +
      '</svg>',
    /* 显存心算：暖金三弦算珠矩阵 */
    calc:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect stroke-width="1.65" x="3.8" y="3.8" width="16.4" height="16.4" rx="3.8"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.35" d="M6.8 8.4 H17.2 M6.8 12.0 H17.2 M6.8 15.6 H17.2"/>' +
        '<circle cx="9.6" cy="8.4" r="1.5" fill="currentColor" stroke="none"/>' +
        '<circle class="sqx-silk-fill" cx="14.6" cy="12.0" r="1.55" stroke="none"/>' +
        '<circle cx="10.8" cy="15.6" r="1.5" fill="currentColor" stroke="none"/>' +
      '</svg>',
    /* 研发两难抉择：单弦双分叉暖金决策弦节 */
    mcq:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path stroke-width="1.7" d="M3.6 12.0 H8.2 C10.8 12.0 11.8 6.8 15.4 6.8 H17.6"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.6" d="M8.2 12.0 C10.8 12.0 11.8 17.2 15.4 17.2 H17.6"/>' +
        '<circle cx="8.2" cy="12.0" r="1.65" fill="currentColor" stroke="none"/>' +
        '<circle stroke-width="1.65" cx="19.0" cy="6.8" r="1.7"/>' +
        '<circle class="sqx-silk-fill" cx="19.0" cy="17.2" r="1.8" stroke="none"/>' +
      '</svg>',
    /* 面经口述：极简话筒 + 双侧对称暖金声波弦纹 */
    oral:
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect stroke-width="1.65" x="9.0" y="3.8" width="6.0" height="10.0" rx="3.0"/>' +
        '<path stroke-width="1.65" d="M12.0 16.8 V20.0 M9.4 20.0 H14.6"/>' +
        '<path stroke-width="1.65" d="M6.4 11.2 A5.6 5.6 0 0 0 17.6 11.2"/>' +
        '<path class="sqx-silk-stroke" stroke-width="1.35" d="M3.8 8.4 A8.8 8.8 0 0 0 3.8 14.0 M20.2 8.4 A8.8 8.8 0 0 1 20.2 14.0"/>' +
      '</svg>',
    soundOn:
      '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3.2 7.2h2.6l3.4-2.8v9.2L5.8 10.8H3.2a.8.8 0 0 1-.8-.8V8a.8.8 0 0 1 .8-.8Z"/>' +
        '<path d="M12.2 6.5a3.5 3.5 0 0 1 0 5M14.3 4.6a6.2 6.2 0 0 1 0 8.8"/>' +
      '</svg>',
    soundOff:
      '<svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M3.2 7.2h2.6l3.4-2.8v9.2L5.8 10.8H3.2a.8.8 0 0 1-.8-.8V8a.8.8 0 0 1 .8-.8Z"/>' +
        '<path d="m12.3 7.1 3.4 3.8M15.7 7.1l-3.4 3.8"/>' +
      '</svg>',
    bookmark:
      '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M4 2.5h8a.8.8 0 0 1 .8.8v10.4L8 10.6l-4.8 3.1V3.3a.8.8 0 0 1 .8-.8Z"/>' +
      '</svg>',
    desktop:
      '<svg viewBox="0 0 16 16" width="13.5" height="13.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<rect x="2" y="2.8" width="12" height="8.2" rx="1.6"/>' +
        '<path d="M5.6 13.5h4.8M8 11v2.5"/>' +
      '</svg>',
    close:
      '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">' +
        '<path d="m3 3 8 8M11 3l-8 8"/>' +
      '</svg>',
    check:
      '<svg viewBox="0 0 14 14" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="m2.8 7.2 2.8 2.8 5.6-6"/>' +
      '</svg>',
  };

  /* ==================== 主挂载函数 ==================== */
  function mount(hostEl, opts) {
    if (!hostEl) {
      return { destroy: function () {}, refresh: function () {}, startSession: function () {} };
    }
    if (typeof hostEl._sqxBubeiDestroy === 'function') {
      try { hostEl._sqxBubeiDestroy(); } catch (_) {}
    }

    var options = opts || {};
    var destroyed = false;
    var overlayHost = hostEl.closest('.sqx-m-shell') || hostEl;

    var initialScene = loadScenePref();
    var daySeed = (new Date().getDate() + new Date().getMonth() * 31) % CLASSIC_EPIGRAPHS.length;

    /* 主容器 */
    var rootEl = document.createElement('div');
    rootEl.className = 'sqx-bb';
    rootEl.setAttribute('data-bb-scene', initialScene);
    hostEl.innerHTML = '';
    hostEl.appendChild(rootEl);

    /* 全屏沉浸式学习浮层（挂载在 .sqx-m-shell 顶层，关闭态严格 visibility: hidden） */
    var sessionEl = document.createElement('div');
    sessionEl.className = 'sqx-bb-session';
    sessionEl.setAttribute('data-bb-scene', initialScene);
    sessionEl.setAttribute('aria-hidden', 'true');
    overlayHost.appendChild(sessionEl);

    /* 番茄钟 & 复习日历底抽屉 */
    var sheetWrapEl = document.createElement('div');
    sheetWrapEl.className = 'sqx-bb-sheet-wrap';
    sheetWrapEl.setAttribute('aria-hidden', 'true');
    overlayHost.appendChild(sheetWrapEl);

    /* 状态机 */
    var state = {
      scene: initialScene,
      quoteIdx: daySeed,
      quoteFading: false,

      sessionOpen: false,
      sessionLoading: false,
      sessionReqId: 0,
      sessionMode: 'mixed',
      items: [],
      index: 0,
      revealed: false,
      isAnimatingOut: false,
      chosenIdx: -1,
      chosenBool: null,
      chosenRating: '',
      lastSrsResult: null,
      checkedRubric: Object.create(null),
      finished: false,
      correctCount: 0,
      xpEarned: 0,
      upgradedCount: 0,
      sessionHistory: [],
      sessionStartAt: 0,
      oralSec: 0,
      oralTimer: null,
      activeSwipeCleanup: null,
      flyoutTimer: null,
      lastSwipeMoveAt: 0,

      /* 番茄钟状态 */
      activeSheet: '',
      pomoMinutes: 25,
      pomoRemainSec: 25 * 60,
      pomoRunning: false,
      pomoTimer: null,
    };

    function notifyToast(msg) {
      if (typeof options.onToast === 'function') {
        try { options.onToast(msg); } catch (_) {}
      }
    }

    function teardownSwipe() {
      if (state.activeSwipeCleanup) {
        try {
          if (typeof state.activeSwipeCleanup === 'function') state.activeSwipeCleanup();
          else if (typeof state.activeSwipeCleanup.destroy === 'function') state.activeSwipeCleanup.destroy();
        } catch (_) {}
        state.activeSwipeCleanup = null;
      }
      if (state.flyoutTimer) {
        clearTimeout(state.flyoutTimer);
        state.flyoutTimer = null;
      }
    }

    function applyScene(nextScene) {
      state.scene = nextScene;
      saveScenePref(nextScene);
      rootEl.setAttribute('data-bb-scene', nextScene);
      sessionEl.setAttribute('data-bb-scene', nextScene);
    }

    function cycleScene() {
      var curIdx = 0;
      for (var i = 0; i < SCENES.length; i++) {
        if (SCENES[i].id === state.scene) {
          curIdx = i;
          break;
        }
      }
      var next = SCENES[(curIdx + 1) % SCENES.length];
      applyScene(next.id);
      playPluck('tap');
      renderHome();
      notifyToast('意境已切换：' + next.label);
    }

    function rotateEpigraph() {
      if (state.quoteFading) return;
      playPluck('tap');
      var quoteBox = rootEl.querySelector('.sqx-bb-quote-box');
      if (quoteBox) {
        state.quoteFading = true;
        quoteBox.classList.add('is-fading');
        setTimeout(function () {
          state.quoteFading = false;
          if (destroyed) return;
          state.quoteIdx = (state.quoteIdx + 1) % CLASSIC_EPIGRAPHS.length;
          var q = CLASSIC_EPIGRAPHS[state.quoteIdx];
          var txtEl = rootEl.querySelector('.sqx-bb-quote-text');
          var authEl = rootEl.querySelector('.sqx-bb-quote-author');
          var idxEl = rootEl.querySelector('.sqx-bb-quote-idx');
          if (txtEl) txtEl.innerHTML = '「' + renderInlineMath(q.text) + '」';
          if (authEl) authEl.textContent = '— ' + q.author;
          if (idxEl) idxEl.textContent = String(state.quoteIdx + 1).padStart(2, '0') + ' / ' + CLASSIC_EPIGRAPHS.length;
          quoteBox.classList.remove('is-fading');
        }, 160);
      } else {
        state.quoteIdx = (state.quoteIdx + 1) % CLASSIC_EPIGRAPHS.length;
        renderHome();
      }
    }

    /* ==================== 首页渲染：极境氛围学习圣殿 ==================== */
    function renderStageRingSvg(pct, isDone) {
      var r = 7;
      var circ = 2 * Math.PI * r;
      var offset = circ * (1 - Math.max(0, Math.min(100, pct)) / 100);
      return (
        '<svg class="sqx-bb-stage-ring" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">' +
          '<circle cx="9" cy="9" r="' + r + '" fill="none" stroke="var(--bb-line-strong)" stroke-width="1.8"/>' +
          '<circle cx="9" cy="9" r="' + r + '" fill="none" stroke="' + (isDone ? 'var(--bb-emerald)' : 'var(--bb-accent)') + '" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" transform="rotate(-90 9 9)"/>' +
        '</svg>'
      );
    }

    function renderHome() {
      if (destroyed) return;
      var plan = readTodayPlanSafe();
      var journey = getJourneyStagesSafe();
      var isDark = getThemeSafe() === 'dark';
      var activeRoleId = getActiveRoleId();
      var learnedSum = Math.max(
        0,
        Number(plan.totalLearned) || 0,
        (Number(plan.stages[0]) || 0) + (Number(plan.stages[1]) || 0) + (Number(plan.stages[2]) || 0) + (Number(plan.stages[3]) || 0)
      );

      var modesOrder = [
        { key: 'context',   title: '语境识概念',   count: plan.modeCounts.context },
        { key: 'truefalse', title: '真伪快判',     count: plan.modeCounts.truefalse },
        { key: 'calc',      title: '显存心算',     count: plan.modeCounts.calc },
        { key: 'mcq',       title: '研发两难抉择', count: plan.modeCounts.mcq },
        { key: 'oral',      title: '面经口述',     count: plan.modeCounts.oral },
      ];

      var curveSectionHtml = learnedSum >= 1
        ? renderEbbinghausCurveSafe(plan.stages, plan.dueCount, learnedSum, isDark)
        : '<div class="sqx-bb-ebb-empty">记忆曲线 · 完成首轮练习后自动生成</div>';

      rootEl.setAttribute('data-bb-scene', 'porcelain');

      rootEl.innerHTML =
        /* 顶部安静工具行：日期 + 右上角番茄钟 / 复习日历图标按钮 */
        '<div class="sqx-bb-topbar">' +
          '<span class="sqx-bb-top-date font-num">' + esc(getCompactDateLabel()) + '</span>' +
          '<div class="sqx-bb-util-actions">' +
            '<button type="button" class="sqx-bb-icon-btn font-num' + (state.pomoRunning ? ' is-running' : '') + '" data-bb-action="open-pomo" aria-label="专注番茄钟" title="专注番茄钟">' +
              (state.pomoRunning ? '<i class="sqx-bb-live-dot" aria-hidden="true"></i>' : ICONS.pomo) +
              '<span class="sqx-bb-pomo-pill-txt" data-bb-pomo-pill' + (state.pomoRunning ? '' : ' hidden') + '>' + (state.pomoRunning ? esc(formatClock(state.pomoRemainSec)) : '') + '</span>' +
            '</button>' +
            '<button type="button" class="sqx-bb-icon-btn" data-bb-action="open-calendar" aria-label="复习日历" title="复习日历">' +
              ICONS.calendar +
            '</button>' +
          '</div>' +
        '</div>' +

        /* 第一段：单行极简原生 iOS 四路径分段条（无彩点） */
        '<section class="sqx-bb-path-wrap" aria-label="学习路径切换">' +
          '<div class="sqx-bb-path-bar" role="radiogroup" aria-label="切换四大学习路径">' +
            MOBILE_PATHS.map(function (p) {
              var active = p.id === activeRoleId;
              return (
                '<button type="button" class="sqx-bb-path-pill' + (active ? ' is-active' : '') + '" role="radio" aria-checked="' + (active ? 'true' : 'false') + '" data-bb-role="' + esc(p.id) + '">' +
                  esc(p.short) +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</section>' +

        /* 第二段：唯一核心行动卡（四角色波动丝弦罗盘底纹 + 今日新学 / 待复习 + 纯粹主按钮 + 零态克制记忆曲线） */
        '<section class="sqx-bb-hero" aria-label="今日待学计划">' +
          '<div class="sqx-bb-silk-backdrop" data-slot="bb-silk-banner" aria-hidden="true">' + renderSilkBannerSafe(activeRoleId, isDark) + '</div>' +
          '<div class="sqx-bb-counters">' +
            '<button type="button" class="sqx-bb-counter" data-bb-action="start-new" aria-label="今日新学 ' + plan.newRemaining + ' 项">' +
              '<span class="sqx-bb-counter-label">今日新学</span>' +
              '<strong class="sqx-bb-counter-num font-num">' + plan.newRemaining + '</strong>' +
              (plan.newDone > 0 ? '<span class="sqx-bb-counter-sub font-num">已完成 ' + plan.newDone + '/' + plan.newGoal + '</span>' : '') +
            '</button>' +
            '<span class="sqx-bb-divider" aria-hidden="true"></span>' +
            '<button type="button" class="sqx-bb-counter" data-bb-action="start-review" aria-label="待复习 ' + plan.dueCount + ' 项">' +
              '<span class="sqx-bb-counter-label">待复习</span>' +
              '<strong class="sqx-bb-counter-num font-num ' + (plan.dueCount > 0 ? 'is-due' : 'is-calm') + '">' + plan.dueCount + '</strong>' +
              (plan.reviewDone > 0 ? '<span class="sqx-bb-counter-sub font-num">已复 ' + plan.reviewDone + '</span>' : '') +
            '</button>' +
          '</div>' +

          '<button type="button" class="sqx-bb-cta" data-bb-action="start-mixed">开始今日练习</button>' +

          curveSectionHtml +
        '</section>' +

        /* 第三段：Apple 设置风格「专项练习」单卡极细分割线列表 */
        '<section class="sqx-bb-modes-wrap" aria-label="专项练习">' +
          '<div class="sqx-bb-sec-head">' +
            '<h3 class="sqx-bb-sec-title">专项练习</h3>' +
          '</div>' +
          '<div class="sqx-bb-mode-list" role="list">' +
            modesOrder.map(function (entry) {
              return (
                '<button type="button" class="sqx-bb-mode-row" role="listitem" data-bb-mode="' + entry.key + '">' +
                  '<span class="sqx-bb-mode-row-ico" aria-hidden="true">' + ICONS[entry.key] + '</span>' +
                  '<span class="sqx-bb-mode-row-title">' + esc(entry.title) + '</span>' +
                  '<span class="sqx-bb-mode-row-r">' +
                    '<span class="sqx-bb-mode-row-cnt font-num">' + entry.count + '</span>' +
                    '<span class="sqx-bb-mode-row-chev" aria-hidden="true">' + ICONS.chevron + '</span>' +
                  '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</section>' +

        /* 第四段（首屏下方自然衔接）：十关核心机理路径 */
        '<section class="sqx-bb-stages-wrap" aria-label="十关核心机理路径">' +
          '<div class="sqx-bb-sec-head">' +
            '<h3 class="sqx-bb-sec-title">十关核心机理</h3>' +
            '<span class="sqx-bb-sec-meta font-num">' + journey.totalDone + ' / ' + journey.totalQ + '</span>' +
          '</div>' +
          '<div class="sqx-bb-stages-rail" role="list">' +
            journey.stages.map(function (st) {
              var pct = st.total > 0 ? Math.min(100, Math.round((st.done / st.total) * 100)) : 0;
              var isDone = st.done >= st.total && st.total > 0;
              return (
                '<button type="button" class="sqx-bb-stage-chip' + (isDone ? ' is-done' : '') + '" role="listitem" data-bb-stage="' + esc(st.id) + '">' +
                  '<div class="sqx-bb-stage-top font-num">' +
                    '<span class="sqx-bb-stage-no">' + esc(st.no) + '</span>' +
                    renderStageRingSvg(pct, isDone) +
                  '</div>' +
                  '<div class="sqx-bb-stage-name">' + esc(st.shortTitle) + '</div>' +
                  '<div class="sqx-bb-stage-meta">' +
                    '<span class="sqx-bb-stage-model font-mono">' + esc(st.modelTag) + '</span>' +
                    '<span class="sqx-bb-stage-frac font-num">' + st.done + '/' + st.total + '</span>' +
                  '</div>' +
                  '<div class="sqx-bb-stage-bar"><div class="sqx-bb-stage-bar-fill" style="width:' + pct + '%"></div></div>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</section>';
    }

    function applyRoleSwitchInPlace(nextRole) {
      if (destroyed) return;
      var resolvedRole = getPathMeta(nextRole || getActiveRoleId()).id;
      var pathBar = rootEl.querySelector('.sqx-bb-path-bar');
      var silkHost = rootEl.querySelector('[data-slot="bb-silk-banner"]');
      var newBtn = rootEl.querySelector('[data-bb-action="start-new"]');
      var revBtn = rootEl.querySelector('[data-bb-action="start-review"]');
      var modeList = rootEl.querySelector('.sqx-bb-mode-list');
      var stagesWrap = rootEl.querySelector('.sqx-bb-stages-wrap');

      if (!pathBar || !silkHost || !newBtn || !revBtn || !modeList || !stagesWrap) {
        renderHome();
        return;
      }

      /* 1. 原地更新四路径分段条选中态与 ARIA */
      var pills = pathBar.querySelectorAll('.sqx-bb-path-pill');
      for (var pi = 0; pi < pills.length; pi++) {
        var pEl = pills[pi];
        var isOn = pEl.getAttribute('data-bb-role') === resolvedRole;
        pEl.classList.toggle('is-active', isOn);
        pEl.setAttribute('aria-checked', isOn ? 'true' : 'false');
      }

      /* 2. 原地驱动 Live SVG 四角色波动丝弦 + 双环对旋声学罗盘，严禁重建节点截断旋转 */
      var silkSynced = false;
      try {
        if (root.SQX_VIZ && typeof root.SQX_VIZ.syncSilkStringBannerRole === 'function') {
          silkSynced = Boolean(root.SQX_VIZ.syncSilkStringBannerRole(silkHost, resolvedRole));
        }
      } catch (_) {}
      if (!silkSynced) {
        silkHost.innerHTML = renderSilkBannerSafe(resolvedRole, getThemeSafe() === 'dark');
      }

      /* 3. 重新计算今日计划与十关进度并原地同步 DOM */
      var plan = readTodayPlanSafe();
      var journey = getJourneyStagesSafe();

      newBtn.setAttribute('aria-label', '今日新学 ' + plan.newRemaining + ' 项');
      var newNumEl = newBtn.querySelector('.sqx-bb-counter-num');
      if (newNumEl) newNumEl.textContent = String(plan.newRemaining);
      var newSubEl = newBtn.querySelector('.sqx-bb-counter-sub');
      if (plan.newDone > 0) {
        var newSubText = '已完成 ' + plan.newDone + '/' + plan.newGoal;
        if (newSubEl) {
          newSubEl.textContent = newSubText;
        } else {
          var ns = document.createElement('span');
          ns.className = 'sqx-bb-counter-sub font-num';
          ns.textContent = newSubText;
          newBtn.appendChild(ns);
        }
      } else if (newSubEl && newSubEl.parentNode) {
        newSubEl.parentNode.removeChild(newSubEl);
      }

      revBtn.setAttribute('aria-label', '待复习 ' + plan.dueCount + ' 项');
      var revNumEl = revBtn.querySelector('.sqx-bb-counter-num');
      if (revNumEl) {
        revNumEl.textContent = String(plan.dueCount);
        revNumEl.classList.toggle('is-due', plan.dueCount > 0);
        revNumEl.classList.toggle('is-calm', !(plan.dueCount > 0));
      }
      var revSubEl = revBtn.querySelector('.sqx-bb-counter-sub');
      if (plan.reviewDone > 0) {
        var revSubText = '已复 ' + plan.reviewDone;
        if (revSubEl) {
          revSubEl.textContent = revSubText;
        } else {
          var rs = document.createElement('span');
          rs.className = 'sqx-bb-counter-sub font-num';
          rs.textContent = revSubText;
          revBtn.appendChild(rs);
        }
      } else if (revSubEl && revSubEl.parentNode) {
        revSubEl.parentNode.removeChild(revSubEl);
      }

      var modeRows = modeList.querySelectorAll('.sqx-bb-mode-row[data-bb-mode]');
      for (var mi = 0; mi < modeRows.length; mi++) {
        var mKey = modeRows[mi].getAttribute('data-bb-mode');
        var cntEl = modeRows[mi].querySelector('.sqx-bb-mode-row-cnt');
        if (cntEl && mKey && plan.modeCounts && plan.modeCounts[mKey] != null) {
          cntEl.textContent = String(plan.modeCounts[mKey]);
        }
      }

      var stagesMetaEl = stagesWrap.querySelector('.sqx-bb-sec-meta');
      if (stagesMetaEl) {
        stagesMetaEl.textContent = journey.totalDone + ' / ' + journey.totalQ;
      }
      var stageMap = Object.create(null);
      for (var si = 0; si < journey.stages.length; si++) {
        stageMap[journey.stages[si].id] = journey.stages[si];
      }
      var stageChips = stagesWrap.querySelectorAll('.sqx-bb-stage-chip[data-bb-stage]');
      for (var ci = 0; ci < stageChips.length; ci++) {
        var chip = stageChips[ci];
        var sid = chip.getAttribute('data-bb-stage');
        var st = stageMap[sid];
        if (!st) continue;
        var pct = st.total > 0 ? Math.min(100, Math.round((st.done / st.total) * 100)) : 0;
        var isDone = st.done >= st.total && st.total > 0;
        chip.classList.toggle('is-done', isDone);
        var fracEl = chip.querySelector('.sqx-bb-stage-frac');
        if (fracEl) fracEl.textContent = st.done + '/' + st.total;
        var fillEl = chip.querySelector('.sqx-bb-stage-bar-fill');
        if (fillEl) fillEl.style.width = pct + '%';
        var ringSvg = chip.querySelector('.sqx-bb-stage-ring');
        if (ringSvg) {
          var circles = ringSvg.querySelectorAll('circle');
          if (circles.length >= 2) {
            var circ = 2 * Math.PI * 7;
            var offset = circ * (1 - Math.max(0, Math.min(100, pct)) / 100);
            circles[1].setAttribute('stroke', isDone ? 'var(--bb-emerald)' : 'var(--bb-accent)');
            circles[1].setAttribute('stroke-dashoffset', offset.toFixed(2));
          }
        }
      }
    }

    /* ==================== 番茄钟与复习日历抽屉 ==================== */
    function stopPomoTimer() {
      if (state.pomoTimer) {
        clearInterval(state.pomoTimer);
        state.pomoTimer = null;
      }
      state.pomoRunning = false;
    }

    function updatePomoDisplays() {
      var clockStr = formatClock(state.pomoRemainSec);
      var pill = rootEl.querySelector('[data-bb-pomo-pill]');
      if (pill) {
        pill.textContent = state.pomoRunning ? clockStr : '';
        pill.hidden = !state.pomoRunning;
      }
      var utilBtn = rootEl.querySelector('[data-bb-action="open-pomo"]');
      if (utilBtn) utilBtn.classList.toggle('is-running', state.pomoRunning);

      if (state.activeSheet === 'pomo') {
        var clockEl = sheetWrapEl.querySelector('[data-pomo-clock]');
        if (clockEl) clockEl.textContent = clockStr;
        var arcEl = sheetWrapEl.querySelector('[data-pomo-arc]');
        if (arcEl) {
          var totalSec = Math.max(1, state.pomoMinutes * 60);
          var ratio = Math.max(0, Math.min(1, state.pomoRemainSec / totalSec));
          var circ = 2 * Math.PI * 76;
          arcEl.setAttribute('stroke-dashoffset', (circ * (1 - ratio)).toFixed(2));
        }
      }
    }

    function startPomoTimer() {
      if (state.pomoRunning) return;
      if (state.pomoRemainSec <= 0) state.pomoRemainSec = state.pomoMinutes * 60;
      state.pomoRunning = true;
      playPluck('reveal');
      renderHome();
      if (state.activeSheet === 'pomo') renderSheetContent();
      state.pomoTimer = setInterval(function () {
        if (destroyed) {
          stopPomoTimer();
          return;
        }
        state.pomoRemainSec -= 1;
        if (state.pomoRemainSec <= 0) {
          state.pomoRemainSec = 0;
          stopPomoTimer();
          playPluck('complete');
          try {
            if (root.SQX_SRS && typeof root.SQX_SRS.recordPomodoro === 'function') {
              root.SQX_SRS.recordPomodoro(state.pomoMinutes);
            }
            if (typeof root.localStorage !== 'undefined' && root.localStorage) {
              var prevM = Number(root.localStorage.getItem(POMO_LOG_KEY) || 0) || 0;
              root.localStorage.setItem(POMO_LOG_KEY, String(prevM + state.pomoMinutes));
            }
          } catch (_) {}
          notifyToast('专注 ' + state.pomoMinutes + ' 分钟完成，已计入今日学习');
          renderHome();
          if (state.activeSheet === 'pomo') renderSheetContent();
        } else {
          updatePomoDisplays();
        }
      }, 1000);
    }

    function pausePomoTimer() {
      stopPomoTimer();
      playPluck('tap');
      renderHome();
      if (state.activeSheet === 'pomo') renderSheetContent();
    }

    function setPomoDuration(mins) {
      stopPomoTimer();
      state.pomoMinutes = mins;
      state.pomoRemainSec = mins * 60;
      playPluck('tap');
      renderHome();
      if (state.activeSheet === 'pomo') renderSheetContent();
    }

    function openSheet(kind) {
      state.activeSheet = kind;
      playPluck('tap');
      renderSheetContent();
      sheetWrapEl.classList.add('is-open');
      sheetWrapEl.setAttribute('aria-hidden', 'false');
    }

    function closeSheet() {
      if (!state.activeSheet) return;
      state.activeSheet = '';
      sheetWrapEl.classList.remove('is-open');
      sheetWrapEl.setAttribute('aria-hidden', 'true');
    }

    function renderSheetContent() {
      if (state.activeSheet === 'pomo') {
        var totalSec = Math.max(1, state.pomoMinutes * 60);
        var ratio = Math.max(0, Math.min(1, state.pomoRemainSec / totalSec));
        var r = 76;
        var circ = 2 * Math.PI * r;
        var dashOffset = circ * (1 - ratio);

        sheetWrapEl.innerHTML =
          '<div class="sqx-bb-sheet-backdrop" data-sheet-close></div>' +
          '<div class="sqx-bb-sheet" role="dialog" aria-modal="true" aria-label="专注番茄钟">' +
            '<div class="sqx-bb-grabber" aria-hidden="true"></div>' +
            '<div class="sqx-bb-sheet-head">' +
              '<h3 class="sqx-bb-sheet-title">专注番茄钟</h3>' +
              '<button type="button" class="sqx-bb-sheet-close" data-sheet-close aria-label="关闭">' + ICONS.close + '</button>' +
            '</div>' +
            '<div class="sqx-bb-pomo-body">' +
              '<div class="sqx-bb-pomo-ring">' +
                '<svg viewBox="0 0 174 174" width="174" height="174" aria-hidden="true">' +
                  '<g transform="rotate(-90 87 87)">' +
                    '<circle cx="87" cy="87" r="' + r + '" fill="none" stroke="var(--n-hairline-strong, rgba(29,29,31,0.12))" stroke-width="6.5"/>' +
                    '<circle data-pomo-arc cx="87" cy="87" r="' + r + '" fill="none" stroke="var(--n-accent, #0071e3)" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + dashOffset.toFixed(2) + '" style="transition:stroke-dashoffset 280ms ease"/>' +
                  '</g>' +
                '</svg>' +
                '<div class="sqx-bb-pomo-center">' +
                  '<strong class="sqx-bb-pomo-clock font-num" data-pomo-clock>' + formatClock(state.pomoRemainSec) + '</strong>' +
                  '<span class="sqx-bb-pomo-state">' + (state.pomoRunning ? '深度专注中…' : '选择时长开始') + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="sqx-bb-pomo-presets">' +
                [25, 15, 5].map(function (m) {
                  var lbl = m === 25 ? '25m 精研' : (m === 15 ? '15m 通勤' : '5m 快闪');
                  return '<button type="button" class="sqx-bb-pomo-preset font-num' + (state.pomoMinutes === m ? ' is-active' : '') + '" data-pomo-min="' + m + '">' + lbl + '</button>';
                }).join('') +
              '</div>' +
              '<div class="sqx-bb-pomo-controls">' +
                '<button type="button" class="sqx-bb-next-btn is-accent" data-pomo-toggle>' + (state.pomoRunning ? '暂停专注' : '开始专注') + '</button>' +
                '<button type="button" class="sqx-bb-pomo-reset" data-pomo-reset>重置</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        return;
      }

      if (state.activeSheet === 'calendar') {
        var plan = readTodayPlanSafe();
        var maxDue = 1;
        for (var i = 0; i < plan.forecast.length; i++) {
          maxDue = Math.max(maxDue, Number(plan.forecast[i].count) || 0);
        }

        sheetWrapEl.innerHTML =
          '<div class="sqx-bb-sheet-backdrop" data-sheet-close></div>' +
          '<div class="sqx-bb-sheet" role="dialog" aria-modal="true" aria-label="艾宾浩斯复习日历">' +
            '<div class="sqx-bb-grabber" aria-hidden="true"></div>' +
            '<div class="sqx-bb-sheet-head">' +
              '<h3 class="sqx-bb-sheet-title">艾宾浩斯复习日历</h3>' +
              '<button type="button" class="sqx-bb-sheet-close" data-sheet-close aria-label="关闭">' + ICONS.close + '</button>' +
            '</div>' +
            '<div class="sqx-bb-cal-body">' +
              '<div class="sqx-bb-cal-stats font-num">' +
                '<div class="sqx-bb-cal-stat"><strong>' + plan.dueCount + '</strong><span>今日待复习</span></div>' +
                '<div class="sqx-bb-cal-stat"><strong>' + plan.totalLearned + '</strong><span>累计已学</span></div>' +
                '<div class="sqx-bb-cal-stat"><strong>' + (plan.stages[3] || 0) + '</strong><span>牢记巩固</span></div>' +
              '</div>' +
              '<div class="sqx-bb-cal-forecast">' +
                '<div class="sqx-bb-sec-head">' +
                  '<span class="sqx-bb-sec-title">未来 7 日复习负荷预报</span>' +
                  '<span class="sqx-bb-sec-meta font-num">1d · 3d · 7d · 15d · 30d</span>' +
                '</div>' +
                '<div class="sqx-bb-cal-bars font-num">' +
                  plan.forecast.map(function (day, dIdx) {
                    var cnt = Math.max(0, Number(day.count) || 0);
                    var hPct = cnt > 0 ? Math.max(14, Math.round((cnt / maxDue) * 100)) : 6;
                    return (
                      '<div class="sqx-bb-cal-bar-col' + (dIdx === 0 ? ' is-today' : '') + '">' +
                        '<span class="sqx-bb-cal-bar-val">' + cnt + '</span>' +
                        '<div class="sqx-bb-cal-bar-track"><div class="sqx-bb-cal-bar-fill" style="height:' + hPct + '%"></div></div>' +
                        '<span class="sqx-bb-cal-bar-day">' + esc(day.label || ('+' + dIdx + 'd')) + '</span>' +
                      '</div>'
                    );
                  }).join('') +
                '</div>' +
              '</div>' +
              '<p class="sqx-bb-cal-note">每次滑动或标记「忘记 / 模糊 / 认识」均会重算艾宾浩斯遗忘节点，在遗忘临界点前精准唤回。</p>' +
              '<button type="button" class="sqx-bb-next-btn is-accent" data-cal-start="' + (plan.dueCount > 0 ? 'review' : 'mixed') + '">' +
                (plan.dueCount > 0 ? ('立即开始待复习 (' + plan.dueCount + ')') : '开启新一轮混合精学') +
              '</button>' +
            '</div>' +
          '</div>';
      }
    }

    /* ==================== 全屏五模态沉浸学习浮层 ==================== */
    function stopOralTimer() {
      if (state.oralTimer) {
        clearInterval(state.oralTimer);
        state.oralTimer = null;
      }
    }

    function startOralTimerIfNeeded() {
      stopOralTimer();
      var item = state.items[state.index];
      if (!state.sessionOpen || state.finished || !item || item.type !== 'oral' || state.revealed) return;
      state.oralSec = 0;
      state.oralTimer = setInterval(function () {
        if (destroyed || !state.sessionOpen || state.revealed) {
          stopOralTimer();
          return;
        }
        state.oralSec += 1;
        var el = sessionEl.querySelector('[data-oral-timer]');
        if (el) el.textContent = '口述计时 ' + formatClock(state.oralSec);
      }, 1000);
    }

    function beginSessionWithItems(m, list) {
      if (!list.length) {
        state.sessionLoading = false;
        closeSession();
        notifyToast('题池准备中，请稍后再试');
        return;
      }
      teardownSwipe();
      state.sessionLoading = false;
      state.sessionOpen = true;
      state.sessionMode = m;
      state.items = list;
      state.index = 0;
      state.revealed = false;
      state.isAnimatingOut = false;
      state.chosenIdx = -1;
      state.chosenBool = null;
      state.chosenRating = '';
      state.lastSrsResult = null;
      state.checkedRubric = Object.create(null);
      state.finished = false;
      state.correctCount = 0;
      state.xpEarned = 0;
      state.upgradedCount = 0;
      state.sessionHistory = [];
      state.sessionStartAt = Date.now();
      state.oralSec = 0;

      sessionEl.setAttribute('data-bb-scene', state.scene);
      renderSession();
      sessionEl.classList.add('is-open');
      sessionEl.setAttribute('aria-hidden', 'false');
      startOralTimerIfNeeded();
    }

    function startSession(mode, count) {
      closeSheet();
      var m = String(mode || 'mixed').trim().toLowerCase();
      var targetCount = count || DEFAULT_SESSION_SIZE;
      var reqId = ++state.sessionReqId;
      var needsDeep = (m === 'mcq' || m === 'oral' || m === 'mixed' || m === 'smart' || m === 'review');
      var D = root.SQX_NATIVE_DATA;
      var deepReady = !(D && typeof D.isDatasetLoaded === 'function') || D.isDatasetLoaded('deep');

      playPluck('reveal');

      if (needsDeep && !deepReady && D && typeof D.ensureDataset === 'function') {
        state.sessionOpen = true;
        state.sessionLoading = true;
        state.sessionMode = m;
        state.items = [];
        state.finished = false;
        sessionEl.setAttribute('data-bb-scene', state.scene);
        renderSession();
        sessionEl.classList.add('is-open');
        sessionEl.setAttribute('aria-hidden', 'false');

        Promise.resolve(D.ensureDataset('deep')).catch(function () {}).then(function () {
          if (destroyed || !state.sessionOpen || state.sessionReqId !== reqId) return;
          var list = fetchMixedSessionSafe(m, targetCount);
          beginSessionWithItems(m, list);
        });
        return;
      }

      var list = fetchMixedSessionSafe(m, targetCount);
      beginSessionWithItems(m, list);
    }

    function closeSession() {
      teardownSwipe();
      stopOralTimer();
      state.sessionReqId += 1;
      state.sessionLoading = false;
      state.sessionOpen = false;
      state.isAnimatingOut = false;
      sessionEl.classList.remove('is-open');
      sessionEl.setAttribute('aria-hidden', 'true');
      renderHome();
      if (typeof options.onProgressChange === 'function') {
        try { options.onProgressChange(); } catch (_) {}
      }
    }

    function recordSessionEntry(item, rating, srsRes) {
      var title = item.term || item.statement || item.prompt || item.stem || item.domain || '核心概念';
      if (title.length > 26) title = title.slice(0, 25) + '…';
      state.sessionHistory.push({
        id: item.id,
        title: cleanPlainText(title),
        rating: rating,
        intervalLabel: (srsRes && srsRes.intervalLabel) || (rating === 'known' ? '3 天后' : (rating === 'fuzzy' ? '12 小时后' : '本轮重学')),
        nextStage: (srsRes && srsRes.nextStage) || 1,
      });
    }

    function advanceItem(silentTick) {
      teardownSwipe();
      stopOralTimer();
      state.isAnimatingOut = false;
      if (!silentTick) playPluck('tap');
      if (state.index + 1 >= state.items.length) {
        state.finished = true;
        playPluck('complete');
        renderSession();
        return;
      }
      state.index += 1;
      state.revealed = false;
      state.chosenIdx = -1;
      state.chosenBool = null;
      state.chosenRating = '';
      state.lastSrsResult = null;
      state.checkedRubric = Object.create(null);
      state.oralSec = 0;
      renderSession();
      startOralTimerIfNeeded();
    }

    function toggleContextReveal() {
      var item = state.items[state.index];
      if (!item || item.type !== 'context' || state.isAnimatingOut) return;
      if (state.revealed) return;
      state.revealed = true;
      playPluck('reveal');
      renderSession();
    }

    function finalizeContextRating(rating, fromSwipe, alreadyFlewOut) {
      var item = state.items[state.index];
      if (!item || state.isAnimatingOut) return;
      state.isAnimatingOut = true;
      state.chosenRating = rating;

      var pluckKind = rating === 'known' ? 'know' : (rating === 'fuzzy' ? 'fuzzy' : 'forget');
      playPluck(pluckKind);

      var res = commitSrsRating(item, rating);
      state.lastSrsResult = res;
      if (rating === 'known') {
        state.correctCount += 1;
        state.xpEarned += 15;
      } else if (rating === 'fuzzy') {
        state.xpEarned += 8;
      } else {
        state.xpEarned += 4;
      }
      if (res.upgraded) state.upgradedCount += 1;
      recordSessionEntry(item, rating, res);

      if (fromSwipe && alreadyFlewOut) {
        state.flyoutTimer = setTimeout(function () {
          if (destroyed || !state.sessionOpen) return;
          advanceItem(true);
        }, 30);
        return;
      }

      var cardEl = sessionEl.querySelector('.sqx-bb-card[data-swipeable]');
      var stampDir = rating === 'known' ? 'right' : (rating === 'fuzzy' ? 'up' : 'left');
      if (!fromSwipe && cardEl) {
        updateSwipeStamps(cardEl, stampDir, 1);
        if (state.activeSwipeCleanup && typeof state.activeSwipeCleanup.triggerFlyOut === 'function') {
          var settled = false;
          state.activeSwipeCleanup.triggerFlyOut(pluckKind, function () {
            if (settled || destroyed || !state.sessionOpen) return;
            settled = true;
            advanceItem(true);
          });
          state.flyoutTimer = setTimeout(function () {
            if (settled || destroyed || !state.sessionOpen) return;
            settled = true;
            advanceItem(true);
          }, 360);
          return;
        }
        cardEl.classList.add(rating === 'known' ? 'is-fly-right' : (rating === 'fuzzy' ? 'is-fly-up' : 'is-fly-left'));
      }

      var waitMs = fromSwipe ? 180 : 230;
      state.flyoutTimer = setTimeout(function () {
        if (destroyed || !state.sessionOpen) return;
        advanceItem(true);
      }, waitMs);
    }

    function handleTrueFalsePick(valBool) {
      var item = state.items[state.index];
      if (!item || state.revealed) return;
      state.revealed = true;
      state.chosenBool = valBool;
      var ok = Boolean(valBool) === Boolean(item.answer);
      var rating = ok ? 'known' : 'forgot';
      var res = commitSrsRating(item, rating);
      state.lastSrsResult = res;
      if (ok) {
        state.correctCount += 1;
        state.xpEarned += 12;
        playPluck('know');
      } else {
        state.xpEarned += 4;
        playPluck('forget');
      }
      if (res.upgraded) state.upgradedCount += 1;
      recordSessionEntry(item, rating, res);
      renderSession();
    }

    function handleChoicePick(idx) {
      var item = state.items[state.index];
      if (!item || state.revealed) return;
      state.revealed = true;
      state.chosenIdx = idx;
      var ok = idx === item.correctIdx;
      var rating = ok ? 'known' : 'forgot';
      var res = commitSrsRating(item, rating, { chosenIdx: idx });
      state.lastSrsResult = res;
      if (ok) {
        state.correctCount += 1;
        state.xpEarned += (item.type === 'calc' ? 18 : 15);
        playPluck('know');
      } else {
        state.xpEarned += 4;
        playPluck('forget');
      }
      if (res.upgraded) state.upgradedCount += 1;
      recordSessionEntry(item, rating, res);
      renderSession();
    }

    function handleOralReveal() {
      if (state.revealed) return;
      stopOralTimer();
      state.revealed = true;
      playPluck('reveal');
      renderSession();
    }

    function handleOralFinish(remembered) {
      var item = state.items[state.index];
      if (!item) return;
      var rating = remembered ? 'known' : 'fuzzy';
      var res = commitSrsRating(item, rating);
      if (remembered) {
        state.correctCount += 1;
        state.xpEarned += 20;
        playPluck('know');
      } else {
        state.xpEarned += 8;
        playPluck('fuzzy');
      }
      if (res.upgraded) state.upgradedCount += 1;
      recordSessionEntry(item, rating, res);
      advanceItem(true);
    }

    function handleToggleBookmark(item) {
      var added = toggleBookmark(item);
      playPluck('tap');
      notifyToast(added ? '已加入生词与错题本' : '已移出生词本');
      renderSession();
    }

    function handleDesktopHandoff(item) {
      if (!root.SQX_DESK_QUEUE || typeof root.SQX_DESK_QUEUE.toggle !== 'function') {
        notifyToast('电脑端深挖队列将在主壳就绪后可用');
        return;
      }
      var title = cleanPlainText(item.term || item.statement || item.prompt || item.stem || item.id);
      var firstModelKey = (item.models && item.models[0] && item.models[0].key) || '';
      var added = root.SQX_DESK_QUEUE.toggle({
        id: item.id,
        kind: item.type === 'mcq' ? 'quiz' : 'card',
        title: title.slice(0, 48),
        meta: item.domain || '移动深挖',
        modelKey: firstModelKey,
        cardId: item.id,
        qid: item.quizId || '',
      });
      playPluck(added ? 'know' : 'tap');
      notifyToast(added ? '已发往电脑端深挖队列' : '已移出电脑端深挖队列');
      renderSession();
    }

    function renderQuickActionStrip(item) {
      var marked = isBookmarked(item.id);
      var queued = Boolean(root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.has === 'function' && root.SQX_DESK_QUEUE.has(item.id));
      return (
        '<div class="sqx-bb-layer-actions" data-no-swipe>' +
          '<button type="button" class="sqx-bb-quiet-btn' + (marked ? ' is-active' : '') + '" data-bb-bookmark data-no-swipe>' +
            ICONS.bookmark +
            '<span>' + (marked ? '已在生词/错题本' : '加入生词/错题本') + '</span>' +
          '</button>' +
          '<button type="button" class="sqx-bb-quiet-btn' + (queued ? ' is-queued' : '') + '" data-bb-handoff data-no-swipe>' +
            ICONS.desktop +
            '<span>' + (queued ? '已加入电脑端队列' : '发往电脑端深挖') + '</span>' +
          '</button>' +
        '</div>'
      );
    }

    function updateSwipeStamps(cardEl, dir, progress) {
      if (!cardEl) return;
      var p = Math.max(0, Math.min(1, Number(progress) || 0));
      var rStamp = cardEl.querySelector('[data-stamp="right"]');
      var lStamp = cardEl.querySelector('[data-stamp="left"]');
      var uStamp = cardEl.querySelector('[data-stamp="up"]');
      if (rStamp) rStamp.style.opacity = dir === 'right' ? p.toFixed(2) : '0';
      if (lStamp) lStamp.style.opacity = dir === 'left' ? p.toFixed(2) : '0';
      if (uStamp) uStamp.style.opacity = dir === 'up' ? p.toFixed(2) : '0';
      cardEl.classList.toggle('is-drag-right', dir === 'right' && p > 0.2);
      cardEl.classList.toggle('is-drag-left', dir === 'left' && p > 0.2);
      cardEl.classList.toggle('is-drag-up', dir === 'up' && p > 0.2);
    }

    function renderFourDotStageHtml(stageVal) {
      var st = Math.max(0, Math.min(4, Number(stageVal) || 0));
      var names = ['初识', '巩固', '熟练', '牢记'];
      var dots = '';
      for (var i = 1; i <= 4; i++) {
        dots += '<i class="sqx-bb-s-dot is-st-' + i + (st >= i ? ' is-lit' : '') + '" title="' + names[i - 1] + '"></i>';
      }
      return (
        '<div class="sqx-bb-s-stage" aria-label="记忆阶段 ' + esc(STAGE_LABELS[st] || '新词') + '">' +
          '<span class="sqx-bb-s-dots">' + dots + '</span>' +
          '<span class="sqx-bb-s-stage-lbl">' + esc(st > 0 ? STAGE_LABELS[st] : '初见') + '</span>' +
        '</div>'
      );
    }

    function renderSessionCard(item) {
      var isLast = state.index + 1 >= state.items.length;
      var nextLabel = isLast ? '查看本轮总结 →' : '下一题 →';

      /* 1. 语境识概念（不背单词灵魂 · 1:1 物理滑动 + 四层精研展开） */
      if (item.type === 'context') {
        var iv = computeStageIntervalPreview(item);

        var bodyHtml =
          '<div class="sqx-bb-card-stage">' +
            '<article class="sqx-bb-card sqx-bb-card--editorial' + (state.revealed ? ' is-revealed' : '') + '" data-swipeable="context">' +
              /* 三向 1:1 滑动边缘印章 */
              '<div class="sqx-bb-swipe-stamp is-right" data-stamp="right" aria-hidden="true">认识 · ' + esc(iv.known) + '</div>' +
              '<div class="sqx-bb-swipe-stamp is-left" data-stamp="left" aria-hidden="true">忘记 · ' + esc(iv.forgot) + '</div>' +
              '<div class="sqx-bb-swipe-stamp is-up" data-stamp="up" aria-hidden="true">模糊 · ' + esc(iv.fuzzy) + '</div>' +

              '<div class="sqx-bb-card-kicker">' +
                '<span class="sqx-bb-card-tag"><i class="sqx-bb-card-dot" style="background:' + esc(item.hex) + '"></i>' + esc(item.domain) + '</span>' +
                '<span class="sqx-bb-card-stage-pill font-num">' + esc(item.stage > 0 ? STAGE_LABELS[item.stage] : '新概念') + '</span>' +
              '</div>' +

              '<div class="sqx-bb-term-block">' +
                '<h2 class="sqx-bb-term-title">' + renderInlineMath(item.term) + '</h2>' +
                (item.subtitle ? '<p class="sqx-bb-term-sub font-mono">' + renderInlineMath(item.subtitle) + '</p>' : '') +
              '</div>' +

              '<blockquote class="sqx-bb-sentence-box">' +
                '<p class="sqx-bb-sentence-text">' + renderContextSentence(item.sentence, item.term) + '</p>' +
                (item.source ? '<footer class="sqx-bb-sentence-src">— ' + esc(item.source) + '</footer>' : '') +
              '</blockquote>' +

              (!state.revealed
                ? (
                  '<button type="button" class="sqx-bb-reveal-cue" data-ctx-reveal>' +
                    '<span>轻点展开四层精研解析 · 左右滑动定级</span>' +
                    '<span class="sqx-bb-reveal-chev" aria-hidden="true">⌄</span>' +
                  '</button>'
                )
                : (
                  '<div class="sqx-bb-reveal">' +
                    /* 层 1：核心机理与直觉 */
                    '<section class="sqx-bb-layer">' +
                      '<div class="sqx-bb-layer-head"><span class="sqx-bb-layer-num font-mono">01</span><span class="sqx-bb-layer-title">核心机理与直觉</span></div>' +
                      '<p class="sqx-bb-reveal-body">' + renderInlineMath(item.explanation) + '</p>' +
                      (item.formula ? '<div class="sqx-bb-formula-plate">' + renderBlockMath(item.formula) + '</div>' : '') +
                    '</section>' +

                    /* 层 2：一手出处与模型锚点 */
                    '<section class="sqx-bb-layer">' +
                      '<div class="sqx-bb-layer-head"><span class="sqx-bb-layer-num font-mono">02</span><span class="sqx-bb-layer-title">一手出处与模型锚点</span></div>' +
                      '<div class="sqx-bb-citation-badge">' + esc(item.paperCitation) + '</div>' +
                      '<p class="sqx-bb-compare-fact">' + renderInlineMath(item.comparisonFact) + '</p>' +
                      (item.models && item.models.length > 0
                        ? (
                          '<div class="sqx-bb-model-chips" data-no-swipe>' +
                            item.models.map(function (m) {
                              return '<button type="button" class="sqx-bb-model-chip" data-bb-jump-model="' + esc(m.key) + '" data-no-swipe>' + esc(m.name) + ' ↗</button>';
                            }).join('') +
                          '</div>'
                        )
                        : '') +
                    '</section>' +

                    /* 层 3：面试高频辨析 */
                    '<section class="sqx-bb-layer">' +
                      '<div class="sqx-bb-layer-head"><span class="sqx-bb-layer-num font-mono">03</span><span class="sqx-bb-layer-title">面试高频辨析</span></div>' +
                      '<div class="sqx-bb-pitfall-line">' + renderInlineMath(item.interviewPitfall) + '</div>' +
                    '</section>' +

                    /* 层 4：轻操作条 */
                    '<section class="sqx-bb-layer is-actions">' +
                      renderQuickActionStrip(item) +
                    '</section>' +
                  '</div>'
                )) +
            '</article>' +
          '</div>';

        var footHtml =
          '<div class="sqx-bb-tri-bar">' +
            '<button type="button" class="sqx-bb-tri-btn is-forgot" data-ctx-rate="forgot"><strong>忘记</strong><span>' + esc(iv.forgot) + '</span></button>' +
            '<button type="button" class="sqx-bb-tri-btn is-fuzzy" data-ctx-rate="fuzzy"><strong>模糊</strong><span>' + esc(iv.fuzzy) + '</span></button>' +
            '<button type="button" class="sqx-bb-tri-btn is-known" data-ctx-rate="known"><strong>认识</strong><span>' + esc(iv.known) + '</span></button>' +
          '</div>';

        return { body: bodyHtml, foot: footHtml };
      }

      /* 2. 真伪快判 */
      if (item.type === 'truefalse') {
        var tfOk = state.revealed && (Boolean(state.chosenBool) === Boolean(item.answer));
        var tfBody =
          '<div class="sqx-bb-card-stage">' +
            '<article class="sqx-bb-card sqx-bb-card--editorial">' +
              '<div class="sqx-bb-card-kicker">' +
                '<span class="sqx-bb-card-tag"><i class="sqx-bb-card-dot" style="background:' + esc(item.hex) + '"></i>' + esc(item.domain) + '</span>' +
                '<span>3 秒架构快判</span>' +
              '</div>' +
              '<p class="sqx-bb-tf-statement">' + renderInlineMath(item.statement) + '</p>' +
              (state.revealed
                ? (
                  '<div class="sqx-bb-reveal">' +
                    '<div class="sqx-bb-layer">' +
                      '<span class="sqx-bb-stamp ' + (tfOk ? 'is-ok' : 'is-miss') + '">' +
                        (tfOk ? '判断准确 ✓' : ('应为「' + (item.answer ? '对 ✓' : '错 ×') + '」')) +
                      '</span>' +
                      '<p class="sqx-bb-reveal-body">' + renderInlineMath(item.reason) + '</p>' +
                      (item.formula ? '<div class="sqx-bb-formula-plate">' + renderBlockMath(item.formula) + '</div>' : '') +
                      (item.source ? '<div class="sqx-bb-citation-badge">' + esc(item.source) + '</div>' : '') +
                    '</div>' +
                    '<div class="sqx-bb-layer is-actions">' + renderQuickActionStrip(item) + '</div>' +
                  '</div>'
                )
                : '') +
            '</article>' +
          '</div>';

        var tfFoot = !state.revealed
          ? (
            '<div class="sqx-bb-dual-bar">' +
              '<button type="button" class="sqx-bb-dual-btn is-yes" data-tf-pick="true">对 ✓</button>' +
              '<button type="button" class="sqx-bb-dual-btn is-no" data-tf-pick="false">错 ×</button>' +
            '</div>'
          )
          : '<button type="button" class="sqx-bb-next-btn is-accent" data-bb-next>' + esc(nextLabel) + '</button>';

        return { body: tfBody, foot: tfFoot };
      }

      /* 3. 显存心算 */
      if (item.type === 'calc') {
        var calcOk = state.revealed && state.chosenIdx === item.correctIdx;
        var calcBody =
          '<div class="sqx-bb-card-stage">' +
            '<article class="sqx-bb-card sqx-bb-card--editorial">' +
              '<div class="sqx-bb-card-kicker">' +
                '<span class="sqx-bb-card-tag"><i class="sqx-bb-card-dot" style="background:' + esc(item.hex) + '"></i>' + esc(item.domain) + '</span>' +
                '<span>工程硬账心算</span>' +
              '</div>' +
              (item.specs && item.specs.length > 0
                ? '<div class="sqx-bb-calc-specs">' + item.specs.map(function (sp) { return '<span class="sqx-bb-spec-chip">' + esc(sp) + '</span>'; }).join('') + '</div>'
                : '') +
              '<p class="sqx-bb-calc-prompt">' + renderInlineMath(item.prompt) + '</p>' +
            '</article>' +
            '<div class="sqx-bb-calc-grid">' +
              item.options.map(function (opt, oi) {
                var cls = 'sqx-bb-calc-chip font-num';
                if (state.revealed) {
                  if (oi === item.correctIdx) cls += ' is-correct';
                  else if (oi === state.chosenIdx) cls += ' is-wrong';
                  else cls += ' is-dim';
                }
                return '<button type="button" class="' + cls + '" data-choice-pick="' + oi + '"' + (state.revealed ? ' disabled' : '') + '>' + renderInlineMath(opt) + '</button>';
              }).join('') +
            '</div>' +
            (state.revealed
              ? (
                '<article class="sqx-bb-card sqx-bb-card--editorial">' +
                  '<span class="sqx-bb-stamp ' + (calcOk ? 'is-ok' : 'is-miss') + '">' + (calcOk ? '心算命中 ✓' : '口径校核') + '</span>' +
                  (item.formula ? '<div class="sqx-bb-formula-plate">' + renderBlockMath(item.formula) + '</div>' : '') +
                  (item.explanation ? '<p class="sqx-bb-reveal-body">' + renderInlineMath(item.explanation) + '</p>' : '') +
                  '<div class="sqx-bb-layer is-actions">' + renderQuickActionStrip(item) + '</div>' +
                '</article>'
              )
              : '') +
          '</div>';

        var calcFoot = state.revealed
          ? '<button type="button" class="sqx-bb-next-btn is-accent" data-bb-next>' + esc(nextLabel) + '</button>'
          : '<div class="sqx-bb-foot-hint">点选上方数值芯片即刻验算</div>';

        return { body: calcBody, foot: calcFoot };
      }

      /* 4. 实战选择 MCQ */
      if (item.type === 'mcq') {
        var mcqOk = state.revealed && state.chosenIdx === item.correctIdx;
        var mcqBody =
          '<div class="sqx-bb-card-stage">' +
            '<article class="sqx-bb-card sqx-bb-card--editorial">' +
              '<div class="sqx-bb-card-kicker">' +
                '<span class="sqx-bb-card-tag"><i class="sqx-bb-card-dot" style="background:' + esc(item.hex) + '"></i>' + esc(item.domain) + '</span>' +
                '<span>全库真题精选</span>' +
              '</div>' +
              '<p class="sqx-bb-mcq-stem">' + renderInlineMath(item.stem) + '</p>' +
            '</article>' +
            '<div class="sqx-bb-mcq-opts">' +
              item.options.map(function (opt, oi) {
                var cls = 'sqx-bb-mcq-opt';
                if (state.revealed) {
                  if (oi === item.correctIdx) cls += ' is-correct';
                  else if (oi === state.chosenIdx) cls += ' is-wrong';
                  else cls += ' is-dim';
                }
                return (
                  '<button type="button" class="' + cls + '" data-choice-pick="' + oi + '"' + (state.revealed ? ' disabled' : '') + '>' +
                    '<span class="sqx-bb-mcq-key font-num">' + (CHOICE_LETTERS[oi] || (oi + 1)) + '</span>' +
                    '<span class="sqx-bb-mcq-txt">' + renderInlineMath(opt) + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
            (state.revealed
              ? (
                '<article class="sqx-bb-card sqx-bb-card--editorial">' +
                  '<span class="sqx-bb-stamp ' + (mcqOk ? 'is-ok' : 'is-miss') + '">' + (mcqOk ? '回答正确 ✓' : ('正确答案：' + (CHOICE_LETTERS[item.correctIdx] || ''))) + '</span>' +
                  (item.explanation ? '<p class="sqx-bb-reveal-body">' + renderInlineMath(item.explanation) + '</p>' : '') +
                  (item.formula ? '<div class="sqx-bb-formula-plate">' + renderBlockMath(item.formula) + '</div>' : '') +
                  '<div class="sqx-bb-layer is-actions">' + renderQuickActionStrip(item) + '</div>' +
                '</article>'
              )
              : '') +
          '</div>';

        var mcqFoot = state.revealed
          ? '<button type="button" class="sqx-bb-next-btn is-accent" data-bb-next>' + esc(nextLabel) + '</button>'
          : '<div class="sqx-bb-foot-hint">选择一项即刻批改并记录错题本</div>';

        return { body: mcqBody, foot: mcqFoot };
      }

      /* 5. 面经口述 */
      var hitCount = 0;
      for (var rk = 0; rk < item.rubric.length; rk++) {
        if (state.checkedRubric[rk]) hitCount += 1;
      }
      var oralBody =
        '<div class="sqx-bb-card-stage">' +
          '<article class="sqx-bb-card sqx-bb-card--editorial">' +
            '<div class="sqx-bb-oral-head">' +
              '<span class="sqx-bb-card-tag"><i class="sqx-bb-card-dot" style="background:' + esc(item.hex) + '"></i>' + esc(item.companies.length ? item.companies.join(' / ') : item.domain) + '</span>' +
              '<span class="sqx-bb-oral-timer font-num" data-oral-timer>口述计时 ' + formatClock(state.oralSec) + '</span>' +
            '</div>' +
            '<p class="sqx-bb-oral-prompt">' + renderInlineMath(item.prompt) + '</p>' +
            (state.revealed
              ? (
                '<div class="sqx-bb-reveal">' +
                  (item.coreAnswer
                    ? '<section class="sqx-bb-layer"><div class="sqx-bb-layer-head"><span class="sqx-bb-layer-num font-mono">01</span><span class="sqx-bb-layer-title">参考核心作答</span></div><p class="sqx-bb-reveal-body">' + renderInlineMath(item.coreAnswer) + '</p></section>'
                    : '') +
                  '<section class="sqx-bb-layer">' +
                    '<div class="sqx-bb-layer-head"><span class="sqx-bb-layer-num font-mono">02</span><span class="sqx-bb-layer-title font-num">采分点自检（' + hitCount + ' / ' + item.rubric.length + '）</span></div>' +
                    '<div class="sqx-bb-rubric-list">' +
                      item.rubric.map(function (pt, pIdx) {
                        var on = Boolean(state.checkedRubric[pIdx]);
                        return (
                          '<button type="button" class="sqx-bb-rubric-item' + (on ? ' is-checked' : '') + '" data-rubric-idx="' + pIdx + '">' +
                            '<span class="sqx-bb-rubric-box">' + ICONS.check + '</span>' +
                            '<span>' + renderInlineMath(pt) + '</span>' +
                          '</button>'
                        );
                      }).join('') +
                    '</div>' +
                  '</section>' +
                  (item.formula ? '<section class="sqx-bb-layer"><div class="sqx-bb-formula-plate">' + renderBlockMath(item.formula) + '</div></section>' : '') +
                  '<section class="sqx-bb-layer is-actions">' + renderQuickActionStrip(item) + '</section>' +
                '</div>'
              )
              : '<p class="sqx-bb-oral-guide">先用 30 秒脱口梳理核心机制与工程取舍，再展开核对大厂 4 条采分点。</p>') +
          '</article>' +
        '</div>';

      var oralFoot = !state.revealed
        ? '<button type="button" class="sqx-bb-next-btn is-accent" data-oral-reveal>查看采分点与核心作答</button>'
        : (
          '<div class="sqx-bb-dual-bar">' +
            '<button type="button" class="sqx-bb-dual-btn is-warn" data-oral-done="again">再练一次</button>' +
            '<button type="button" class="sqx-bb-dual-btn is-yes" data-oral-done="remember">已吃透 ✓</button>' +
          '</div>'
        );

      return { body: oralBody, foot: oralFoot };
    }

    function renderSummaryHtml() {
      var total = Math.max(1, state.items.length);
      var accPct = Math.round((state.correctCount / total) * 100);
      var elapsedSec = Math.max(5, Math.round((Date.now() - state.sessionStartAt) / 1000));
      var plan = readTodayPlanSafe();
      var isDark = getThemeSafe() === 'dark';
      var r = 52;
      var circ = 2 * Math.PI * r;
      var offset = circ * (1 - accPct / 100);

      var historyListHtml = '';
      if (state.sessionHistory.length > 0) {
        historyListHtml =
          '<div class="sqx-bb-sum-list">' +
            '<div class="sqx-bb-sum-list-head">' +
              '<span>本轮精研清单</span>' +
              '<span class="font-num">下次复习节点</span>' +
            '</div>' +
            state.sessionHistory.slice(0, 8).map(function (h) {
              var badgeCls = h.rating === 'known' ? 'is-ok' : (h.rating === 'fuzzy' ? 'is-fuzzy' : 'is-forgot');
              return (
                '<div class="sqx-bb-sum-row">' +
                  '<span class="sqx-bb-sum-row-title">' + esc(h.title) + '</span>' +
                  '<span class="sqx-bb-sum-row-tag font-num ' + badgeCls + '">' + esc(h.intervalLabel) + '</span>' +
                '</div>'
              );
            }).join('') +
          '</div>';
      }

      return (
        '<div class="sqx-bb-summary">' +
          '<div class="sqx-bb-ring-wrap">' +
            '<svg viewBox="0 0 124 124" width="124" height="124" role="img" aria-label="本轮掌握率圆环">' +
              '<g transform="rotate(-90 62 62)">' +
                '<circle cx="62" cy="62" r="' + r + '" fill="none" stroke="var(--bb-s-line)" stroke-width="8"/>' +
                '<circle cx="62" cy="62" r="' + r + '" fill="none" stroke="' + (accPct >= 75 ? 'var(--bb-s-emerald)' : 'var(--bb-s-accent)') + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + offset.toFixed(2) + '" style="transition:stroke-dashoffset 600ms cubic-bezier(0.22,1.2,0.36,1)"/>' +
              '</g>' +
            '</svg>' +
            '<div class="sqx-bb-ring-center">' +
              '<strong class="sqx-bb-ring-pct font-num">' + accPct + '%</strong>' +
              '<span class="sqx-bb-ring-lbl">本轮掌握率</span>' +
            '</div>' +
          '</div>' +
          '<h2 class="sqx-bb-sum-title">' + (accPct >= 80 ? '本轮精研稳步收官' : '已完成本轮艾宾浩斯巩固') + '</h2>' +
          '<div class="sqx-bb-sum-pills font-num">' +
            '<span class="sqx-bb-sum-pill is-xp">+' + state.xpEarned + ' XP</span>' +
            '<span class="sqx-bb-sum-pill is-ok">掌握 ' + state.correctCount + ' / ' + total + '</span>' +
            '<span class="sqx-bb-sum-pill">进阶 ' + state.upgradedCount + ' 项</span>' +
            '<span class="sqx-bb-sum-pill">用时 ' + formatClock(elapsedSec) + '</span>' +
          '</div>' +
          historyListHtml +
          (plan.totalLearned >= 1
            ? '<div class="sqx-bb-sum-ebb">' + renderEbbinghausCurveSafe(plan.stages, plan.dueCount, plan.totalLearned, isDark) + '</div>'
            : '') +
          '<div class="sqx-bb-sum-actions">' +
            '<button type="button" class="sqx-bb-next-btn is-accent" data-bb-continue>再来一组</button>' +
            '<button type="button" class="sqx-bb-sec-btn" data-bb-exit>返回今日</button>' +
          '</div>' +
        '</div>'
      );
    }

    function wireSessionSwipeIfApplicable(item) {
      teardownSwipe();
      if (!item || item.type !== 'context' || state.finished || state.sessionLoading) return;
      var cardEl = sessionEl.querySelector('.sqx-bb-card[data-swipeable="context"]');
      if (!cardEl) return;

      state.activeSwipeCleanup = attachSwipePhysicsSafe(cardEl, {
        thresholdX: 84,
        thresholdY: 72,
        onProgress: function (info) {
          if (Math.abs(info.dx) > 6 || Math.abs(info.dy) > 6 || info.progress > 0.08) {
            state.lastSwipeMoveAt = Date.now();
          }
          updateSwipeStamps(cardEl, info.dir, info.progress);
        },
        onCommit: function (dir, alreadyFlewOut) {
          state.lastSwipeMoveAt = Date.now();
          var rating = dir === 'right' ? 'known' : (dir === 'up' ? 'fuzzy' : 'forgot');
          updateSwipeStamps(cardEl, dir, 1);
          finalizeContextRating(rating, true, Boolean(alreadyFlewOut));
        },
        onTap: function () {
          toggleContextReveal();
        },
      });
    }

    function renderSession() {
      if (destroyed) return;
      teardownSwipe();
      var soundOn = isSoundOnSafe();

      if (state.sessionLoading) {
        var loadMeta = MODALITY_META[state.sessionMode] || MODALITY_META.context;
        sessionEl.innerHTML =
          '<header class="sqx-bb-s-top">' +
            '<button type="button" class="sqx-bb-s-exit" data-bb-exit aria-label="退出学习">' + ICONS.close + '<span>退出</span></button>' +
            '<div class="sqx-bb-s-prog-wrap">' +
              '<div class="sqx-bb-s-prog-track"><div class="sqx-bb-s-prog-fill" style="width:8%"></div></div>' +
              '<span class="sqx-bb-s-prog-txt font-num">…</span>' +
            '</div>' +
            '<span class="sqx-bb-s-badge ' + loadMeta.badgeClass + '">' + esc(loadMeta.label) + '</span>' +
          '</header>' +
          '<div class="sqx-bb-s-body">' +
            '<div class="sqx-bb-loading" role="status" aria-live="polite">' +
              '<span class="sqx-bb-loading-dot" aria-hidden="true"></span>' +
              '<p class="sqx-bb-loading-txt">正在准备完整真题与大厂面经题池…</p>' +
            '</div>' +
          '</div>';
        return;
      }

      var total = Math.max(1, state.items.length);
      var currentItem = state.items[state.index] || state.items[0];
      var progressPct = state.finished ? 100 : Math.round(((state.index + (state.revealed ? 0.72 : 0.35)) / total) * 100);
      var meta = currentItem ? (MODALITY_META[currentItem.type] || MODALITY_META.context) : MODALITY_META.context;

      var topHtml =
        '<header class="sqx-bb-s-top">' +
          '<button type="button" class="sqx-bb-s-exit" data-bb-exit aria-label="退出学习">' + ICONS.close + '<span>退出</span></button>' +
          '<div class="sqx-bb-s-center">' +
            '<div class="sqx-bb-s-prog-wrap">' +
              '<div class="sqx-bb-s-prog-track"><div class="sqx-bb-s-prog-fill" style="width:' + Math.min(100, progressPct) + '%"></div></div>' +
              '<span class="sqx-bb-s-prog-txt font-num">' + (state.finished ? (total + ' / ' + total) : ((state.index + 1) + ' / ' + total)) + '</span>' +
            '</div>' +
            (!state.finished && currentItem ? renderFourDotStageHtml(currentItem.stage) : '') +
          '</div>' +
          '<div class="sqx-bb-s-top-r">' +
            '<button type="button" class="sqx-bb-s-sound' + (soundOn ? ' is-on' : '') + '" data-bb-toggle-sound aria-pressed="' + (soundOn ? 'true' : 'false') + '" aria-label="切换丝弦微音" title="丝弦微音">' +
              (soundOn ? ICONS.soundOn : ICONS.soundOff) +
            '</button>' +
            '<span class="sqx-bb-s-badge ' + (state.finished ? 'is-truefalse' : meta.badgeClass) + '">' + esc(state.finished ? '收官' : meta.label) + '</span>' +
          '</div>' +
        '</header>';

      if (state.finished || !currentItem) {
        sessionEl.innerHTML =
          topHtml +
          '<div class="sqx-bb-s-body">' + renderSummaryHtml() + '</div>';
        return;
      }

      var cardParts = renderSessionCard(currentItem);
      sessionEl.innerHTML =
        topHtml +
        '<div class="sqx-bb-s-body">' + cardParts.body + '</div>' +
        '<footer class="sqx-bb-s-foot">' + cardParts.foot + '</footer>';

      wireSessionSwipeIfApplicable(currentItem);
    }

    /* ==================== 事件代理 ==================== */
    var applyingLocalRole = false;

    function onRootClick(e) {
      var roleBtn = e.target.closest('[data-bb-role]');
      if (roleBtn) {
        var rid = roleBtn.getAttribute('data-bb-role');
        var curRid = getActiveRoleId();
        if (!rid || rid === curRid) return;
        playPluck('tap');
        applyingLocalRole = true;
        try {
          setActiveRoleId(rid);
        } finally {
          applyingLocalRole = false;
        }
        applyRoleSwitchInPlace(rid);
        return;
      }

      var actionEl = e.target.closest('[data-bb-action]');
      if (actionEl) {
        var act = actionEl.getAttribute('data-bb-action');
        if (act === 'open-pomo') { openSheet('pomo'); return; }
        if (act === 'open-calendar') { openSheet('calendar'); return; }
        if (act === 'start-mixed') { startSession('mixed', DEFAULT_SESSION_SIZE); return; }
        if (act === 'start-new') { startSession('context', DEFAULT_SESSION_SIZE); return; }
        if (act === 'start-review') { startSession('review', DEFAULT_SESSION_SIZE); return; }
      }

      var modeEl = e.target.closest('[data-bb-mode]');
      if (modeEl) {
        var m = modeEl.getAttribute('data-bb-mode');
        if (m) startSession(m, DEFAULT_SESSION_SIZE);
        return;
      }

      var stageEl = e.target.closest('[data-bb-stage]');
      if (stageEl) {
        var sid = stageEl.getAttribute('data-bb-stage');
        playPluck('tap');
        if (sid && typeof options.onJumpStage === 'function') {
          options.onJumpStage(sid);
        }
      }
    }

    function onSheetClick(e) {
      if (e.target.closest('[data-sheet-close]')) {
        playPluck('tap');
        closeSheet();
        return;
      }
      var presetBtn = e.target.closest('[data-pomo-min]');
      if (presetBtn) {
        var mins = Number(presetBtn.getAttribute('data-pomo-min')) || 25;
        setPomoDuration(mins);
        return;
      }
      if (e.target.closest('[data-pomo-toggle]')) {
        if (state.pomoRunning) pausePomoTimer();
        else startPomoTimer();
        return;
      }
      if (e.target.closest('[data-pomo-reset]')) {
        setPomoDuration(state.pomoMinutes);
        return;
      }
      var calStart = e.target.closest('[data-cal-start]');
      if (calStart) {
        var cm = calStart.getAttribute('data-cal-start') || 'mixed';
        startSession(cm, DEFAULT_SESSION_SIZE);
      }
    }

    function onSessionClick(e) {
      if (e.target.closest('[data-bb-exit]')) {
        playPluck('tap');
        closeSession();
        return;
      }
      if (e.target.closest('[data-bb-toggle-sound]')) {
        var nextOn = !isSoundOnSafe();
        setSoundOnSafe(nextOn);
        if (nextOn) playPluck('reveal');
        notifyToast(nextOn ? '已开启丝弦微音' : '已静音丝弦微音');
        var btn = sessionEl.querySelector('[data-bb-toggle-sound]');
        if (btn) {
          btn.classList.toggle('is-on', nextOn);
          btn.setAttribute('aria-pressed', nextOn ? 'true' : 'false');
          btn.innerHTML = nextOn ? ICONS.soundOn : ICONS.soundOff;
        }
        return;
      }
      if (e.target.closest('[data-bb-continue]')) {
        startSession(state.sessionMode || 'mixed', DEFAULT_SESSION_SIZE);
        return;
      }
      if (e.target.closest('[data-bb-next]')) {
        advanceItem(false);
        return;
      }
      if (e.target.closest('[data-ctx-reveal]')) {
        toggleContextReveal();
        return;
      }
      var swipeCardHit = e.target.closest('.sqx-bb-card[data-swipeable="context"]');
      if (swipeCardHit && !state.revealed && !e.target.closest('button, a, [data-no-swipe]')) {
        if (Date.now() - state.lastSwipeMoveAt > 300) {
          toggleContextReveal();
        }
        return;
      }
      var ctxRateBtn = e.target.closest('[data-ctx-rate]');
      if (ctxRateBtn) {
        finalizeContextRating(ctxRateBtn.getAttribute('data-ctx-rate') || 'known', false);
        return;
      }
      if (e.target.closest('[data-bb-bookmark]')) {
        var curBmItem = state.items[state.index];
        if (curBmItem) handleToggleBookmark(curBmItem);
        return;
      }
      if (e.target.closest('[data-bb-handoff]')) {
        var curHoItem = state.items[state.index];
        if (curHoItem) handleDesktopHandoff(curHoItem);
        return;
      }
      var tfBtn = e.target.closest('[data-tf-pick]');
      if (tfBtn) {
        handleTrueFalsePick(tfBtn.getAttribute('data-tf-pick') === 'true');
        return;
      }
      var choiceBtn = e.target.closest('[data-choice-pick]');
      if (choiceBtn) {
        var idx = Number(choiceBtn.getAttribute('data-choice-pick'));
        if (Number.isFinite(idx)) handleChoicePick(idx);
        return;
      }
      if (e.target.closest('[data-oral-reveal]')) {
        handleOralReveal();
        return;
      }
      var rubricBtn = e.target.closest('[data-rubric-idx]');
      if (rubricBtn) {
        var rIdx = Number(rubricBtn.getAttribute('data-rubric-idx'));
        if (Number.isFinite(rIdx)) {
          playPluck('tap');
          state.checkedRubric[rIdx] = !state.checkedRubric[rIdx];
          renderSession();
        }
        return;
      }
      var oralDoneBtn = e.target.closest('[data-oral-done]');
      if (oralDoneBtn) {
        handleOralFinish(oralDoneBtn.getAttribute('data-oral-done') === 'remember');
        return;
      }
      var modelBtn = e.target.closest('[data-bb-jump-model]');
      if (modelBtn) {
        var mk = modelBtn.getAttribute('data-bb-jump-model');
        if (mk && typeof options.onJumpModel === 'function') {
          playPluck('reveal');
          closeSession();
          options.onJumpModel(mk);
        }
      }
    }

    function onGlobalKeyDown(e) {
      if (e.key === 'Escape') {
        if (state.activeSheet) {
          e.preventDefault();
          closeSheet();
        } else if (state.sessionOpen) {
          e.preventDefault();
          closeSession();
        }
      }
    }

    function onExternalProgress() {
      if (!destroyed && !state.sessionOpen) {
        renderHome();
      }
    }

    function onExternalRole(e) {
      if (destroyed || state.sessionOpen || applyingLocalRole) return;
      var nextRole = (e && e.detail && e.detail.role) ? e.detail.role : getActiveRoleId();
      applyRoleSwitchInPlace(nextRole);
    }

    function onThemeChange() {
      if (!destroyed) {
        renderHome();
        if (state.sessionOpen && state.finished) renderSession();
      }
    }

    rootEl.addEventListener('click', onRootClick);
    sheetWrapEl.addEventListener('click', onSheetClick);
    sessionEl.addEventListener('click', onSessionClick);
    if (typeof root.addEventListener === 'function') {
      root.addEventListener('keydown', onGlobalKeyDown);
      root.addEventListener('sqx-native-progress', onExternalProgress);
      root.addEventListener('sqx-quiz-progress', onExternalProgress);
      root.addEventListener('sqx-srs-change', onExternalProgress);
      root.addEventListener('sqx-native-role', onExternalRole);
      root.addEventListener('sqx-native-theme', onThemeChange);
    }

    renderHome();

    function refresh() {
      if (destroyed) return;
      renderHome();
      if (state.activeSheet) renderSheetContent();
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      teardownSwipe();
      stopPomoTimer();
      stopOralTimer();
      rootEl.removeEventListener('click', onRootClick);
      sheetWrapEl.removeEventListener('click', onSheetClick);
      sessionEl.removeEventListener('click', onSessionClick);
      if (typeof root.removeEventListener === 'function') {
        root.removeEventListener('keydown', onGlobalKeyDown);
        root.removeEventListener('sqx-native-progress', onExternalProgress);
        root.removeEventListener('sqx-quiz-progress', onExternalProgress);
        root.removeEventListener('sqx-srs-change', onExternalProgress);
        root.removeEventListener('sqx-native-role', onExternalRole);
        root.removeEventListener('sqx-native-theme', onThemeChange);
      }
      if (sessionEl.parentNode) sessionEl.parentNode.removeChild(sessionEl);
      if (sheetWrapEl.parentNode) sheetWrapEl.parentNode.removeChild(sheetWrapEl);
      hostEl.innerHTML = '';
      hostEl._sqxBubeiDestroy = null;
    }

    hostEl._sqxBubeiDestroy = destroy;

    return {
      destroy: destroy,
      refresh: refresh,
      startSession: startSession,
    };
  }

  root.SQX_MOBILE_BUBEI = {
    mount: mount,
  };
})(typeof window !== 'undefined' ? window : globalThis);
