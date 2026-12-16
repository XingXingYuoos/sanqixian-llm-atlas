/*!
 * 三七弦 · 大模型展廊 — 个人专栏与技术长文数据层 (SQX_BLOG_DATA v2.0.0)
 * 定位：离线即时回退数据源，内置 10 篇原创深度长文（覆盖面经拆解、备战指南、架构手记与站点更新），
 *       并提供全部 18 道手撕算子题与 44 题高频面经卡的完整元数据映射。
 */
(function (root) {
  'use strict';

  const CATEGORIES = [
    { id: 'all', label: '全部' },
    { id: 'interview', label: '面经拆解' },
    { id: 'prep', label: '备战指南' },
    { id: 'engineering', label: '架构手记' },
    { id: 'changelog', label: '站点更新' },
  ];

  const CATEGORY_MAP = {};
  CATEGORIES.forEach((c) => { CATEGORY_MAP[c.id] = c.label; });

  const ARENA_CATALOG = {
    'sdpa-causal': {
      slug: 'sdpa-causal',
      title: '手撕缩放点积因果自注意力（Causal SDPA）',
      difficulty: '高频基础',
      domain: '注意力算子',
      summary: '在数值稳定前提下实现带因果掩码与注意力缩放因子的多头自注意力前向计算，通过全屏蔽行与梯度方差单测。',
    },
    'rmsnorm-swiglu': {
      slug: 'rmsnorm-swiglu',
      title: 'RMSNorm 与 SwiGLU 门控前馈层（LLaMA / Qwen 主干）',
      difficulty: '高频基础',
      domain: '主干算子',
      summary: '手写去均值均方根归一化与门控线性单元前馈网络，对齐现代开源解码器的数值精度与参数配比。',
    },
    'rope-1d': {
      slug: 'rope-1d',
      title: '旋转位置编码 RoPE（1D 复数旋转与半维切分）',
      difficulty: '高频基础',
      domain: '位置编码',
      summary: '手写逆频率表构建与旋转变换，验证内积仅依赖相对位置差 m − n 及外推位置索引一致性。',
    },
    'gqa-kv-cache': {
      slug: 'gqa-kv-cache',
      title: '分组查询注意力 GQA 与增量 KV Cache',
      difficulty: '推理核心',
      domain: '解码推理',
      summary: '实现多头 Query 共享 KV 头的广播对齐与自回归增量缓存拼接，校验 Prefill 与 Decode 输出严格一致。',
    },
    'mla-absorb': {
      slug: 'mla-absorb',
      title: 'DeepSeek-V3 MLA 推理态双侧矩阵吸收',
      difficulty: '架构',
      domain: 'KV 压缩',
      summary: '实现解耦 RoPE 与 Key/Value 双侧矩阵吸收路径，并与显式展开路径对齐数值精度至 1e-5 以内。',
    },
    'flash-online-softmax': {
      slug: 'flash-online-softmax',
      title: 'FlashAttention 分块 Online Softmax 前向',
      difficulty: '系统',
      domain: '算子融合',
      summary: '在显存不落盘完整 N × N 注意力矩阵的约束下，用分块最大值与归一化因子递推精确还原标准 Softmax 输出。',
    },
    'moe-topk-router': {
      slug: 'moe-topk-router',
      title: 'Sparse MoE Top-K 路由、专家分发与负载均衡辅助损失',
      difficulty: '架构',
      domain: '稀疏专家',
      summary: '实现 Top-K 门控归一化、稀疏令牌分发聚合与辅助均衡损失计算，检验路由坍塌边界条件。',
    },
    'topp-topk-sampling': {
      slug: 'topp-topk-sampling',
      title: '温度缩放、Top-k 与 Top-p（Nucleus）核采样过滤',
      difficulty: '解码基础',
      domain: '解码采样',
      summary: '按严格顺序实现温度缩放、Top-k 截断与最小核集合 Top-p 过滤，保证至少保留首候选词元且分布归一。',
    },
    'bpe-merge': {
      slug: 'bpe-merge',
      title: '字节对编码（BPE）词表训练与贪心合并编码器',
      difficulty: '基础核心',
      domain: '词元化',
      summary: '从字节序列统计相邻频次并迭代合并高频词对，实现按优先级表贪心编码的确定性分词器。',
    },
    'speculative-verify': {
      slug: 'speculative-verify',
      title: '投机解码（Speculative Decoding）无损拒绝采样校验',
      difficulty: '推理进阶',
      domain: '解码加速',
      summary: '实现草稿词元接受率检验与残差分布重采样，严格验证输出分布与目标大模型零偏差等价。',
    },
    'lora-linear': {
      slug: 'lora-linear',
      title: 'LoRA 低秩适配层前向计算与零延迟权重合并',
      difficulty: '微调基础',
      domain: '参数高效微调',
      summary: '实现冻结主干与 α/r 低秩旁路并行前向，以及推理期权重离线合并与回退解耦等价校验。',
    },
    'dpo-grpo-loss': {
      slug: 'dpo-grpo-loss',
      title: 'DPO 偏好损失与 GRPO 组相对策略目标',
      difficulty: '后训练核心',
      domain: '对齐与强化学习',
      summary: '实现 DPO 闭式对数似然比损失与 GRPO 组内归一化优势、零方差样本掩码及 KL 惩罚项计算。',
    },
    'paged-attention': {
      slug: 'paged-attention',
      title: 'PagedAttention 虚拟页表映射、分块注意力与 Copy-on-Write',
      difficulty: '推理系统',
      domain: '显存管理',
      summary: '实现逻辑块到物理 KV 块表的离散寻址、分页注意力聚合与共享前缀写入时复制（CoW）隔离校验。',
    },
    'stable-cross-entropy-backward': {
      slug: 'stable-cross-entropy-backward',
      title: '数值稳定交叉熵损失（LogSumExp）与手写解析反向传播',
      difficulty: '反向核心',
      domain: '训练与梯度',
      summary: '不依赖 autograd，基于平移不变 LogSumExp 手写前向损失与化简梯度 (p − y) / N，支持 ignore_index 并通过有限差分验算。',
    },
    'group-quant-dequant': {
      slug: 'group-quant-dequant',
      title: 'W4A16 分组权重量化与 FP8 细粒度分块反量化',
      difficulty: '量化内核',
      domain: '低精度推理',
      summary: '实现 Group-wise 对称/非对称低比特量化与缩放因子反量化还原，校验量化误差边界与离群值截断。',
    },
    'adamw-step-clip': {
      slug: 'adamw-step-clip',
      title: 'AdamW 解耦权重衰减、偏差校正与全局梯度范数裁剪',
      difficulty: '优化器核心',
      domain: '训练稳定',
      summary: '手写全局 L2 范数裁剪与 AdamW 一阶/二阶矩迭代，验证解耦衰减与经典 L2 正则在自适应步长下的差异。',
    },
    'lora-backward': {
      slug: 'lora-backward',
      title: 'LoRA 低秩适配层手写解析反向传播（dA / dB / dX）',
      difficulty: '微调进阶',
      domain: '参数高效微调',
      summary: '在冻结主干权重 W 的约束下，不调用 autograd 手推并实现低秩分支 A、B 与输入 X 的解析梯度。',
    },
    'radix-prefix-cache': {
      slug: 'radix-prefix-cache',
      title: 'RadixAttention 前缀树缓存、最长前缀匹配与 LRU 驱逐',
      difficulty: '推理系统',
      domain: '前缀复用',
      summary: '构建基数树（Radix Tree）共享 KV 块索引，实现边分裂、引用计数锁定与容量上限下的 LRU 淘汰。',
    },
  };

  const INTERVIEW_CATALOG = {
    'iv-01': {
      id: 'iv-01',
      tag: '核心架构',
      title: '手推 Safe Softmax 数值溢出边界、LogSumExp 稳定性与交叉熵联合梯度流',
      hint: '从浮点上溢/下溢边界、行最大值平移不变性与交叉熵梯度推导三步完成口述。',
    },
    'iv-03': {
      id: 'iv-03',
      tag: '核心架构',
      title: 'RoPE 旋转位置编码的相对位置机理与长上下文外推（PI / NTK / YaRN）全对比',
      hint: '核心在复平面正交旋转内积只依赖 m − n，以及高频/低频维度外推插值的差异。',
    },
    'iv-04': {
      id: 'iv-04',
      tag: '核心架构',
      title: 'MHA / GQA / MQA / MLA 的 KV Cache 显存账、解耦 RoPE 与矩阵吸收全推导',
      hint: '核对 488 GiB 到 8.58 GiB 字节账、原生 RoPE 阻塞吸收的代数原因及 Value 侧分步乘法取舍。',
    },
    'iv-07': {
      id: 'iv-07',
      tag: '分布式训练',
      title: 'Sparse MoE 路由坍塌、辅助损失副作用与 DeepSeek 无辅助损失动态偏置机理',
      hint: '对比辅助均衡损失干扰语言建模梯度与动态偏置只改路由选通不改门控权重的解耦设计。',
    },
    'iv-13': {
      id: 'iv-13',
      tag: '推理加速',
      title: 'Prefill 与 Decode 阶段 Roofline 算术强度推导及算力/带宽双瓶颈切换',
      hint: '以 H100 989 TFLOPS / 3.35 TB/s 计算 295 FLOPs/Byte 拐点，解释批大小与量化收益。',
    },
    'iv-14': {
      id: 'iv-14',
      tag: '推理加速',
      title: 'PagedAttention 虚拟页表映射、显存碎片率消除与 Copy-on-Write 机制',
      hint: '对比连续预分配导致的内部/外部碎片与逻辑块到物理块按需映射机制。',
    },
    'iv-15': {
      id: 'iv-15',
      tag: '推理加速',
      title: 'Continuous Batching 与 Chunked Prefill 如何在高吞吐与低尾延迟（TTFT / TPOT）间求最优',
      hint: '拆解迭代级调度如何消除尾请求空转，以及分块预填充如何防止长请求阻塞 Decode 队列。',
    },
    'iv-16': {
      id: 'iv-16',
      tag: '推理加速',
      title: 'KV Cache 量化（FP8 / INT4 KIVI）与前缀缓存（Prefix Caching / RadixAttention）工程深度',
      hint: '核查提示词头部动态变量致前缀缓存失效与 FP8 KV 量化后的并发翻倍账。',
    },
    'iv-18': {
      id: 'iv-18',
      tag: '推理加速',
      title: 'Prefill-Decode 分离架构（Disaggregated Serving）与 RDMA KV 传输成本核算',
      hint: '量化 400 Gbps RDMA 传输时延与混布队列阻塞收益，对比不同注意力压缩率的迁移门槛。',
    },
    'iv-22': {
      id: 'iv-22',
      tag: '后训练与推理',
      title: 'DeepSeek-R1 GRPO 去 Critic 机理、RLVR 可验证奖励与 DAPO / Dr.GRPO 修正',
      hint: '拆解去价值网络节省的显存比例，以及零方差样本过滤与响应长度偏差修正。',
    },
    'iv-25': {
      id: 'iv-25',
      tag: 'RAG 与 Agent',
      title: '生产级 RAG 架构：混合检索（BM25 + Dense + RRF）、Rerank 漏斗与切分粒度解耦',
      hint: '围绕父子块结构保留、元数据前置过滤、RRF 倒数融合与 Cross-Encoder 精排时延账展开。',
    },
    'iv-27': {
      id: 'iv-27',
      tag: 'RAG 与 Agent',
      title: '长程 Agent 的上下文腐烂（Context Rot）、上下文工程与分层记忆压缩架构',
      hint: '说明原始工具响应污染注意力的诱因，以及外存句柄化与周期性结构状态压缩方法。',
    },
    'iv-28': {
      id: 'iv-28',
      tag: 'RAG 与 Agent',
      title: 'Tool Calling 并发编排、有界错误恢复与分布式幂等性架构设计',
      hint: '梳理写操作幂等键、状态机回滚、超时重试上限与只读并发拆分的工程实践。',
    },
    'iv-29': {
      id: 'iv-29',
      tag: 'RAG 与 Agent',
      title: '评测基准数据污染识别与 LLM-as-a-Judge 位置/长度/自我偏好偏置校正',
      hint: '覆盖成对互换去位置偏置、盲评防自我偏好与私有黄金集防污染校验。',
    },
    'iv-32': {
      id: 'iv-32',
      tag: '选型与 TCO',
      title: '闭源 API 调用 vs 开源模型私有化部署的 TCO 盈亏平衡点精细核算',
      hint: '按日均 Token 吞吐、峰值并发、高可用副本、卡型折旧与运维人力核算自建与 API 分界线。',
    },
    'iv-34': {
      id: 'iv-34',
      tag: '选型与 TCO',
      title: '企业级落地幻觉容忍度分级与多层防御护栏（Guardrails）架构设计',
      hint: '按业务风险划分幻觉红线，建立前置检索约束、句级引用程序校验与低分拒答机制。',
    },
    'iv-36': {
      id: 'iv-36',
      tag: '选型与 TCO',
      title: '主流 GPU（H100 / H20 / A100 / 4090）与国产算力推理部署的系统选型框架',
      hint: '从 HBM 容量与带宽、互联拓扑（NVLink vs PCIe）及算子生态成熟度建立多维选型账。',
    },
    'iv-37': {
      id: 'iv-37',
      tag: '推理加速',
      title: '推理期 PTQ 量化核心机理：AWQ 激活显著通道保护、SmoothQuant 迁移系数与 FP8 / NVFP4 分块缩放误差分析',
      hint: '对比激活显著通道保护、平滑迁移系数与 FP8/NVFP4 二级微块缩放的精度与带宽收益。',
    },
    'iv-38': {
      id: 'iv-38',
      tag: '后训练与推理',
      title: '大规模 RL 训推异步基础设施：Off-Policy 权重同步、训推 Logprob 数值失配与重要性采样修正',
      hint: '拆解 vLLM 采样与 Megatron 更新间的 logp 漂移、权重广播开销与 GSPO 序列级比率修正。',
    },
    'iv-39': {
      id: 'iv-39',
      tag: '分布式训练',
      title: '大模型蒸馏（On-Policy KD vs SFT 轨迹蒸馏）与合成数据工程的配比 Scaling、去重质检体系',
      hint: '对比在线蒸馏与离线轨迹蒸馏、配比退火规律以及多代合成数据坍塌防范与去重管线。',
    },
    'iv-40': {
      id: 'iv-40',
      tag: '分布式训练',
      title: '超长上下文序列并行（Context Parallelism）：Ring Attention 通信隐藏、DeepSpeed Ulysses All-to-All 与混合 CP+TP 选型',
      hint: '对比 Ulysses All-to-All 受限于头数与 Ring Attention P2P 环形掩盖及 Zig-Zag 因果负载均衡。',
    },
    'iv-41': {
      id: 'iv-41',
      tag: '核心架构',
      title: '2026 长上下文架构双雄：Gated DeltaNet 遗忘擦写状态方程与 NSA 原生硬件对齐三支路稀疏注意力',
      hint: '推导 Gated DeltaNet 误差修正递推、固定状态秩上限与 NSA 压缩/选块/滑窗三支路设计。',
    },
    'iv-42': {
      id: 'iv-42',
      tag: '推理加速',
      title: 'GPU 微架构与 Triton 算子性能剖析：Warp Occupancy、Shared Memory Bank Conflict、算子融合与 FlashAttention 分块推导',
      hint: '围绕 Warp 占用率、Shared Memory Bank 冲突、访存合并与分块算子融合定位展开。',
    },
    'iv-43': {
      id: 'iv-43',
      tag: 'RAG 与 Agent',
      title: 'MCP 协议安全架构与多智能体长链失效率建模：复合衰减定律、工具投毒隔离与状态机回滚护栏',
      hint: '定量核算 p^n 长链失效衰减，给出工具投毒隔离、MCP 最小权限与状态机回滚硬护栏。',
    },
    'iv-44': {
      id: 'iv-44',
      tag: '核心架构',
      title: '端到端原生多模态与全双工语音架构：统一词元化、音文交错流式建模与 300ms 低延迟推理瓶颈',
      hint: '拆解语音离散词元化、全双工音文交错流式预测以及端到端 300ms 延迟分解瓶颈。',
    },
  };

  const SEED_POSTS = [
    {
      slug: 'llm-interview-2026-panoramic-debrief',
      category: 'interview',
      pinned: true,
      title: '2026 大模型算法与推理岗面试：Attention、MLA 与 GRPO 高频失分点',
      subtitle: '整理近百场预训练、后训练与推理引擎面试题，分析算子、架构推导和生产排障的判分点。',
      author: '三七弦编辑部',
      published_at: '2026-11-28',
      updated_at: '2026-11-28',
      reading_minutes: 11,
      tags: ['面经复盘', 'Attention', 'MLA', 'GRPO', '算法与推理岗'],
      linked_arena: ['sdpa-causal', 'mla-absorb', 'dpo-grpo-loss'],
      linked_interviews: ['iv-01', 'iv-04', 'iv-22'],
      body_md: `## 2026 年大模型面试考察什么

过去一年里，头部模型实验室与云厂商在大模型算法岗、后训练岗和推理引擎岗的考察口径发生了明显收紧。两年前只需背熟 Transformer 结构图、复述 RLHF 三阶段流程就能通过一面的时代已经结束。如今一面到三面的核心区分度，集中在**可运行的手撕算子代码**、**字节级显存与算力对账**，以及**线上训练或推理失效时的根因追问**三个环节。

整理近百场校招与社招复盘记录后可以看到，绝大多数候选人熟悉概念，却容易在张量维度、数值边界或梯度行为的追问中失分。下面按真实面试中最常出现的三道分水岭考题，逐一拆解高频失分点与标准作答框架。

---

## 高频失分区一：手撕 Causal SDPA 的三个数值细节

几乎所有算法与推理岗位的一面都会安排一道 15 到 20 分钟的手撕题，其中缩放点积因果自注意力（Scaled Dot-Product Causal Attention）出场率最高。标准定义写作：

$$Attention(Q, K, V) = softmax((Q · Kᵀ) / √d_k + M) · V$$

很多候选人能在一分钟内写出矩阵乘法与 \`F.softmax\`，却会在随后的追问和边界测试中连续失分。

### 1. 缩放因子 √d_k 的方差证明流于含糊

若面试官追问为何除以 √d_k 而非 d_k，只回答「防止梯度消失」会被继续追问。严谨推导只需三行：假设 q 与 k 的各分量相互独立，均值为 0、方差为 1，则点积内积的方差满足：

$$Var(qᵀ k) = ∑_{i=1}^{d_k} Var(q_i k_i) = d_k   |   Var((qᵀ k) / √d_k) = 1$$

当 d_k = 128 时，未缩放点积标准差约为 11.3，Softmax 输入落入极端饱和区，输出分布逼近 one-hot，其雅可比矩阵非对角与对角项同时趋近于 0，导致反向传播梯度近乎归零。

### 2. 掩码常量误写导致半精度下溢或概率泄漏

在 FP16 模式下，若把未来位置的掩码值硬编码为 \`-1e9\`，会直接超出 FP16 最小可表示值（约 -65504）触发溢出；若图省事写成 \`-1e4\`，当某一行有效分数偏低时，未来位置仍可能分到非零权重。工程上应使用 \`torch.finfo(scores.dtype).min\` 或布尔 \`masked_fill(mask, float('-inf'))\`，并在执行 Softmax 时将 logits 转为 FP32 累加。

### 3. 全屏蔽行引发 NaN 传播

在变长批处理或自定义掩码场景中，一旦某一行所有键都被屏蔽，减去行最大值后会出现 \`-inf - (-inf) = NaN\`。稳健实现需在 Softmax 前减最大值、并对全屏蔽行显式清零。

\`\`\`python
import math
import torch

def causal_sdpa(q: torch.Tensor, k: torch.Tensor, v: torch.Tensor, attn_mask: torch.Tensor | None = None):
    # q: [B, H, T_q, D], k/v: [B, H, T_k, D]
    scale = 1.0 / math.sqrt(q.shape[-1])
    scores = torch.matmul(q, k.transpose(-2, -1)).float() * scale

    # 右下对齐因果掩码（同时兼容 T_q == T_k 训练与 T_q < T_k 增量解码）
    t_q, t_k = q.shape[-2], k.shape[-2]
    qi = torch.arange(t_q, device=q.device).unsqueeze(1)
    kj = torch.arange(t_k, device=q.device).unsqueeze(0)
    causal = kj > (qi + (t_k - t_q))
    scores = scores.masked_fill(causal, float("-inf"))
    if attn_mask is not None:
        # 约定与站内 #/arena/sdpa-causal 一致：attn_mask=True 表示屏蔽该位置
        # 注意：PyTorch 原生 F.scaled_dot_product_attention 布尔掩码语义相反（True 表示允许关注）
        scores = scores.masked_fill(attn_mask.bool(), float("-inf"))

    # 数值稳定 Softmax，同时防御全屏蔽行出现 NaN（全屏蔽行输出置 0）
    row_max = scores.max(dim=-1, keepdim=True).values
    safe_max = torch.where(torch.isfinite(row_max), row_max, torch.zeros_like(row_max))
    exp_scores = torch.where(torch.isfinite(scores), torch.exp(scores - safe_max), torch.zeros_like(scores))
    denom = exp_scores.sum(dim=-1, keepdim=True)
    safe_denom = torch.where(denom > 0, denom, torch.ones_like(denom))
    probs = (exp_scores / safe_denom).to(v.dtype)
    return torch.matmul(probs, v), probs
\`\`\`

> **接口约定提示**：上文与站内 [手撕 Causal SDPA 靶场](#/arena/sdpa-causal) 均采用「\`attn_mask=True\` 表示屏蔽（置为 \`-inf\`）」，而 \`torch.nn.functional.scaled_dot_product_attention\` 的布尔掩码惯例恰好相反（\`True\` 表示允许关注、且其内置 \`is_causal=True\` 按左上角对齐）。手撕测试时请留意两者差异，并对照 [面经原题 iv-01](#/interviews?qid=iv-01) 完整口述方差与梯度推导。

---

## 高频失分区二：MLA 矩阵吸收的代数卡点与显存对账

DeepSeek-V2/V3 普及之后，多头潜在注意力（MLA）几乎取代 GQA 成为二面架构题的必考项。候选人常见误区是只背住「MLA 把 K 和 V 压缩成一个 512 维潜向量」，却答不出**为什么原生 RoPE 会直接破坏矩阵吸收**。

在无位置编码的内容通道里，Query 与 Key 的内积满足结合律，可以将上采样矩阵 W_i^{UK} 吸收到 Query 侧，推理时无需对历史全部 S 个 token 还原 K：

$$(W_i^{UQ} c_m^Q)ᵀ (W_i^{UK} c_n^{KV}) = (c_m^Q)ᵀ [(W_i^{UQ})ᵀ W_i^{UK}] c_n^{KV}$$

但一旦按常规方式对 K 直接施加旋转位置编码 R_n，中间会插入随相对位置变化的正交矩阵 R_m^T R_n = R_{n-m}，它既不可交换也无法静态合并。因此 DeepSeek 将 Q 和 K 拆分为不带旋转的内容通道（d_{nope} = 128）与共享键的解耦旋转通道（d_r = 64），让两段内积相加，最终每层每 token 仅缓存 512 + 64 = 576 维。

另一个高频追问在于 Value 侧：既然 W^{UK} 被吸收到了 Query，那能否把 W^{UV} 与输出投影 W^O 预合并为一个静态矩阵？答案是否定的。在 DeepSeek-V3 配置下，逐头吸收后权重矩阵将从 125.8M 参数膨胀至 469.8M，Decode 阶段 HBM 访存反增 3.73 倍。关于具体张量实现与维度排查，可前往 [MLA 矩阵吸收手撕题](#/arena/mla-absorb) 验证。

---

## 高频失分区三：DPO 与 GRPO 目标函数及线上退化

在后训练与推理模型岗位上，面试官极少停留在 PPO 概念背诵，而是直接要求写清 DPO 与 GRPO 的目标函数，并说明各自在真实训练中的失败模式。

DPO 利用奖励函数与最优策略间的闭式映射消去独立 Reward Model，对给定偏好对 (y_w, y_l) 最小化：

$$L_{DPO}(θ) = −log σ(β · [log (π_θ(y_w | x) / π_{ref}(y_w | x)) − log (π_θ(y_l | x) / π_{ref}(y_l | x))])$$

DPO 的典型失分追问是「为何训练后期好答案与坏答案的似然会同时下降，仅靠差值拉大撑住损失」。根本原因在于离线样本分布与当前策略漂移，缺乏在线采样约束时模型容易通过压低 y_l 的绝对概率来投机降低损失，工程上常配合轻量 SFT 正则项或改为在线迭代采样缓解。

GRPO 则直接去掉与策略模型同规模的 Critic 价值网络，对同一输入 x 采样一组 G 条回复 {o_1, …, o_G}，用组内相对奖励归一化构造优势估计：

$$A_i = (r_i − mean(r_1, …, r_G)) / (std(r_1, …, r_G) + ε)$$

面试官在 GRPO 上最爱追问两个工程细节：第一，当某道题过易（全对）或过难（全错）时，组内奖励方差为 0，优势全为 0 造成有效训练样本浪费，需要动态采样过滤（如 DAPO 策略）；第二，按序列长度做均值归一化时，正优势样本倾向变短而负优势样本倾向拉长，引发无意义冗余推理，需要采用按全局 token 总数归一化的长度去偏修正。相关推导与代码实现可在 [DPO 与 GRPO 损失手撕题](#/arena/dpo-grpo-loss) 中直接运行校验。

---

## 三轮技术面判分维度对照表

| 面试轮次 | 常见核心考题 | 及格线（通过门槛） | 高分线（强录信号） |
| :--- | :--- | :--- | :--- |
| 一面 · 编码与基础 | Causal SDPA、RoPE、GQA+KV Cache、在线 Softmax | 20 分钟内写出无语法错前向代码，形状对齐 | 主动处理 FP16 掩码下溢、全屏蔽 NaN、写出数值单测与复杂度账 |
| 二面 · 架构与后训练 | MLA 矩阵吸收、MoE 负载均衡、DPO / GRPO 推导 | 讲清低秩压缩与去 Critic 动机，写出核心公式 | 指出解耦 RoPE 代数原因、Value 预合并反效果、GRPO 零方差与长度偏差 |
| 三面 · 系统与项目深挖 | 长上下文 TTFT/OOM 排障、训练 Loss Spike、项目 ROI | 复述个人项目背景、改动点与最终评测指标 | 给出可复现的 Roofline 算账、基线对照消融与上线后的负向副作用复盘 |

## 考前 48 小时收口清单

1. 不查文档独立完成 Causal SDPA、RoPE 与 MLA 吸收三道核心算子，每道题附带一条与朴素参考实现的 \`allclose\` 校验断言。
2. 默写四条硬算账公式：标准 KV Cache 字节式、MLA 缓存字节式、稠密模型训练算力 \`C ≈ 6ND\`、以及 Decode 算术强度与 HBM 带宽墙判定式。
3. 从个人简历中挑出最核心的两段项目经历，预先准备「如果把某组件去掉会降多少指标」「如果预算砍半如何取舍」两类反事实追问脚本。`,
    },
    {
      slug: 'mla-matrix-absorption-three-tensor-traps',
      category: 'engineering',
      pinned: true,
      title: '从 488 GiB 到 8.58 GiB：手撕 DeepSeek-V3 MLA 矩阵吸收时最容易写错的三个张量维度',
      subtitle: '用 DeepSeek-V3 的 61 层配置核对显存占用，分析 MLA 推导与实现中的三类维度错误。',
      author: '三七弦编辑部',
      published_at: '2026-11-24',
      updated_at: '2026-11-24',
      reading_minutes: 10,
      tags: ['DeepSeek-V3', 'MLA', 'KV Cache', '张量维度', '矩阵吸收'],
      linked_arena: ['mla-absorb', 'rope-1d'],
      linked_interviews: ['iv-04', 'iv-03'],
      body_md: `## 488 GiB 与 8.58 GiB 的显存计算

讨论多头潜在注意力（MLA）之前，先根据 DeepSeek-V3 的配置核对显存占用。DeepSeek-V3 共 61 层 Transformer，全部注意力层采用 MLA：主干隐藏维度 d_{model} = 7168，注意力头数 n_h = 128，单头内容键维 d_{nope} = 128，单头值维 d_v = 128，KV 低秩潜向量维度 d_c = 512，解耦位置键维度 d_r = 64。

在 BF16 精度（每元素 b = 2 字节）、单并发 Batch = 1、上下文长度 S = 128K（131,072 tokens）的精确二进制口径（1 KiB = 1024 B，1 GiB = 1024^3 B）下，对比标准 MHA、GQA-8 与 MLA 的全层 KV Cache 显存占用：

$$Bytes_{MHA} = 2 × 61 × 128 × 128 × 131072 × 2 = 488.00 GiB$$

$$Bytes_{MLA} = 61 × (512 + 64) × 131072 × 2 = 8.58 GiB$$

| 注意力方案 | 每层每 token 缓存维数 | 单 token 全层占用（BF16） | 128K 单序列总显存 | 较 MHA 压缩比 |
| :--- | :--- | :--- | :--- | :--- |
| 标准 MHA（128 KV 头） | 32,768（2 × 128 × 128） | 3,904 KiB（3.81 MiB） | 488.00 GiB | 1.00× |
| GQA-8（8 KV 头） | 2,048（2 × 8 × 128） | 244.0 KiB | 30.50 GiB | 16.00× |
| MQA（1 KV 头） | 256（2 × 1 × 128） | 30.5 KiB | 3.81 GiB | 128.00× |
| MLA（512 + 64 维） | 576（d_c + d_r） | 68.6 KiB | 8.58 GiB | 56.89×（省 98.24%） |

数字非常直观：单序列 128K 下，标准 MHA 需要超过六张 80 GB 显卡纯装缓存，而 MLA 仅需 8.58 GiB，甚至比 GQA-8 还低 71.88%，却完整保留了 128 个独立注意力头。然而真正把 MLA 推理态吸收路径写成代码时，绝大多数工程师都会在以下三个张量维度上出错。

---

## 陷阱一：把解耦位置键 k^R 按头复制，或写错缩放分母

在 MLA 的前向流中，Query 与 Key 被显式拆为无位置编码的内容通道与施加旋转位置编码的 RoPE 通道：

$$q_{m,i} = [q_{m,i}^C ; q_{m,i}^R],   k_{n,i} = [k_{n,i}^C ; k_n^R]   ⇒   q_{m,i}ᵀ k_{n,i} = (q_{m,i}^C)ᵀ k_{n,i}^C + (q_{m,i}^R)ᵀ k_n^R$$

最常见的第一类写法错误有两处：

1. **误将 k^R 投影为 128 头**。规范实现中，\`q_rope\` 的形状是 \`[B, n_h, T, d_r]\`，即每个头有独立的位置查询；但 \`k_rope\` 直接由隐状态 h_t 经单一矩阵投影得到，形状为 \`[B, 1, T, d_r]\`，在 128 个头之间完全共享。若错误按头展开存储，每层缓存会额外暴涨 \`128 × 64 = 8192\` 维，立刻抵消掉潜向量压缩收益。
2. **缩放因子漏算 d_r**。内容通道与位置通道拼接后，单个头的完整内积维度是 \`d_nope + d_r = 128 + 64 = 192\`。若只按内容维度除以 √128 而非 √192，吸收路径与展开路径的注意力权重会整体偏移约 22.5%，导致输出分布失真。

如果对一维复数旋转与广播位置索引还不熟悉，可以先在 [RoPE 手撕靶场](#/arena/rope-1d) 核对 cos/sin 缓存切片逻辑。

---

## 陷阱二：Key 侧吸收矩阵 W^{UK} 的头维与潜维转置颠倒

标准展开路径中，上采样矩阵 \`W_uk\` 将 512 维潜向量映射为 \`n_h × d_nope\` 维的 Key，常见线性层权重存储形状为 \`[n_h * d_nope, d_c]\`，重排后为 \`[n_h, d_nope, d_c]\`。展开计算写法是先还原历史键 \`k_nope = einsum('bs c, h d c -> b h s d', c_kv, W_uk)\`，再与 \`q_nope: [B, H, T_q, D]\` 做点积。

切换到 Decode 吸收路径时，目标是把 \`W_uk\` 结合到当前单步 \`q_nope\` 上，得到处于 512 维潜空间中的等效查询 \`q_absorbed\`：

$$q̃_{m,i}^C = (W_i^{UK})ᵀ q_{m,i}^C ∈ ℝ^{512}   |   s_{m,n,i}^{nope} = (q̃_{m,i}^C)ᵀ c_n^{KV}$$

这里极易写错的点在于 \`nn.Linear\` 权重的行主序转置：\`W_uk.weight\` 的第 0 维是输出维 \`n_h * d_nope\`，第 1 维是输入维 \`d_c\`。写成 \`einsum\` 时，必须沿 \`d\` 维缩并并保留 \`c\` 维，即 \`'bhtd,hdc->bhtc'\`。一旦误把权重重排成 \`[d_c, n_h, d_nope]\` 或漏掉转置，形状检查可能在某些正方形测试维度（例如 d_c = d_nope 的 toy 单测）下通过，但实际数值会出错。

> 调试准则：编写 MLA 单元测试时，务必令 \`d_c\`、\`d_nope\`、\`d_rope\`、\`d_v\` 四个维度互不相等（例如 64、32、16、48），让任何转置或轴顺序错误在第一时间触发形状报错。

---

## 陷阱三：Value 侧过早展开 c^{KV}，或错误预合并 W^{UV} 与 W^O

许多实现把 Key 侧吸收写对了，却在拿到注意力权重 \`attn: [B, H, T_q, S]\` 之后，顺手又把历史 \`c_kv: [B, S, d_c]\` 乘以 \`W_uv\` 还原成 \`[B, H, S, d_v]\` 再与权重相乘。这等于在 Decode 每一步仍把 S 个历史 token 展开成了 128 头，HBM 读写与矩阵乘开销瞬间退化回 O(S · n_h · d_v · d_c)。

正确做法是利用矩阵乘法结合律，先在 512 维潜空间完成加权聚合，再对聚合后的单步向量做一次上采样与输出投影：

$$u_{m,i} = ∑_{n=1}^{S} α_{m,n,i} · c_n^{KV} ∈ ℝ^{512}   |   o_{m,i} = W_i^{UV} u_{m,i} ∈ ℝ^{128}   |   y_m = W^O concat(o_{m,1}, …, o_{m,128})$$

此时又会出现第二个反向陷阱：有人想进一步把 \`W^{UV}\` 和 \`W^O\` 离线合并成一块大矩阵直接把 \`[B, H, T_q, d_c]\` 映回 \`d_model\`。按 DeepSeek-V3 参数核对一次：

- 分步相乘参数量：\`128 × 128 × 512 + (128 × 128) × 7168 = 8.39M + 117.44M = 125.83M\`。
- 预合并后参数量：\`128 × 512 × 7168 = 469.76M\`。

在带宽受限的 Decode 阶段，预合并会让该层权重搬运量暴涨 **3.73 倍**，吞吐不升反降。因此生产引擎（如 FlashMLA）坚持分步执行 \`u → W^{UV} → W^O\`。

---

## 展开路径与吸收路径的数值等价验证代码

下面这段精简 PyTorch 代码同时包含标准展开与吸收两条路径，可用于直接核对三类张量维度的对齐关系：

\`\`\`python
import math
import torch

def mla_decode_absorbed(q_nope, q_rope, c_kv, k_rope, w_uk, w_uv, w_o):
    # q_nope: [B, H, 1, d_nope], q_rope: [B, H, 1, d_r]
    # c_kv:   [B, S, d_c],       k_rope: [B, 1, S, d_r]
    # w_uk:   [H, d_nope, d_c],  w_uv:   [H, d_v, d_c], w_o: [d_model, H * d_v]
    d_nope, d_r = q_nope.shape[-1], q_rope.shape[-1]
    scale = 1.0 / math.sqrt(d_nope + d_r)

    # 1. Key 侧吸收：仅投影当前单步 q_nope 至潜空间 d_c
    q_abs = torch.einsum("bhtd,hdc->bhtc", q_nope, w_uk)
    scores_nope = torch.einsum("bhtc,bsc->bhts", q_abs, c_kv)
    scores_rope = torch.einsum("bhtr,busr->bhts", q_rope, k_rope)
    probs = torch.softmax((scores_nope + scores_rope) * scale, dim=-1)

    # 2. Value 侧潜空间加权聚合，再分步经过 W_uv 与 W_o
    latent_ctx = torch.einsum("bhts,bsc->bhtc", probs, c_kv)
    v_out = torch.einsum("bhtc,hvc->bhtv", latent_ctx, w_uv)
    b, h, t, d_v = v_out.shape
    merged = v_out.transpose(1, 2).reshape(b, t, h * d_v)
    return torch.matmul(merged, w_o.t())
\`\`\`

## 工程双路径切换准则与显存带宽算账

许多工程师实现完吸收路径后，常会追问一个更深的系统问题：既然矩阵吸收省去了还原历史 Key 和 Value 的计算，为什么不把训练、Prefill 与 Decode 全部统一写成吸收路径？原因在于不同阶段的算术强度截然不同。

我们可以按单条序列长度 S 和当前批处理查询长度 T_q 粗算两条路径的浮点运算量差异：

- **Prefill 阶段（T_q = S，例如输入 32K 长文）**：所有历史隐状态本就处于当前前向计算图中，显式展开路径直接用连续矩阵乘把 c^{KV} 一次性投影为大块 K、V，再送入标准 FlashAttention 内核，充分利用 Tensor Core 峰值算力；如果强行在 Prefill 阶段使用吸收路径，反而要在每一步对所有 128 个头的 512 维潜向量做高维点积，把原本 128 维的点积算力放大 4 倍，吞吐明显下降。
- **Decode 阶段（T_q = 1，单步自回归生成）**：此时计算密度极低，瓶颈完全卡在 HBM 显存带宽上。吸收路径只读取每层每 token 576 维的紧凑缓存，不再把历史全部 S 个 token 展开为 32,768 维张量，使得单步显存搬运量骤降超过 98%，在长上下文高并发服务下能把吐字延迟压低一个数量级。

## 面试与代码审查自检清单

在提交手撕代码或上线自定义 MLA 算子前，建议逐条核对以下五项硬性约束：

1. **检查归一化位置**：DeepSeek-V3 在降维投影得到 c_t^Q 与 c_t^{KV} 之后立即执行独立 RMSNorm，再送入上采样矩阵；如果把归一化遗漏或移到缓存落盘之后，数值尺度会随层数加深剧烈漂移。
2. **检查旋转维度切分**：解耦位置编码仅作用在 64 维的 q^R 与 k^R 上，绝不可对 512 维潜向量 c^{KV} 或 128 维内容查询 q^C 施加任何旋转变换。
3. **检查广播与因果掩码**：k^R 在 128 个注意力头之间共享，执行点积前无需手动 \`expand\` 复制显存，直接通过 \`einsum\` 广播即可；Prefill 与多步投机验证场景仍须叠加严格上三角因果掩码。
4. **检查非对称维度单测**：在单元测试中刻意设置互不相等的 d_c、d_nope、d_r 与 d_v，分别跑通展开路径与吸收路径，要求输出张量最大绝对误差不超过 1e-5。
5. **检查缓存布局连续性**：在推理引擎 PagedAttention 块表中，把单 token 的 c_t^{KV}（512 维）与 k_t^R（64 维）沿最后一维拼接为连续 576 维写入同一物理块，可减少一次离散地址寻址开销。

想进一步通过实时显存计算器与五层公式推导深入拆解，可前往 [MLA 深度机理专题](#/deep/mla) 与 [MLA 矩阵吸收手撕题](#/arena/mla-absorb)。`,
    },
    {
      slug: '30-day-llm-interview-prep-four-roles',
      category: 'prep',
      pinned: false,
      title: '秋招与社招 30 天大模型备战路线：四类背景如何避免无效刷题与盲目读论文',
      subtitle: '为零基础、后端与推理工程、算法研究及 AI 产品四类读者安排 30 天的学习任务与每周产出。',
      author: '三七弦编辑部',
      published_at: '2026-11-19',
      updated_at: '2026-11-19',
      reading_minutes: 9,
      tags: ['备战路线', '秋招社招', '学习方法', '四类角色', '面试规划'],
      linked_arena: ['gqa-kv-cache', 'sdpa-causal'],
      linked_interviews: ['iv-04', 'iv-13', 'iv-32'],
      body_md: `## 30 天如何安排备考

进入秋招与社招窗口期后，候选人最容易陷入三种看似勤奋实则低效的准备模式：第一种是从 2017 年开始按年份通读数十篇论文 PDF，读到第二周仍写不出一份干净的因果掩码注意力代码；第二种是把全网收集来的数百道面经混在一起死记硬背，面试官稍换一个参数口径就卡住；第三种是不分岗位边界，做 AI 产品的硬啃分布式流水线通信，做推理系统的反去背早期 NLP 词向量细节。

30 天是非常紧的周期。高回报备战的本质不是「全部学完」，而是**先按目标岗位划定刻意跳过清单**，再把有限小时数全部压到面试官真正判分的交付物上。你可以先在 [分角色学习路径中心](#/paths) 结合五维画像生成专属周计划，再对照本文的四类角色策略做节奏校准。

---

## 四类背景 30 天主攻与刻意跳过对照表

| 候选人背景 | 目标岗位方向 | 30 天核心主攻模块 | 必须刻意跳过的内容 | 第 30 天硬性验收标准 |
| :--- | :--- | :--- | :--- | :--- |
| 零基础 / 跨界转岗 | AI 解决方案、应用开发初级、技术运营 | 10 关概念微课、采样与分词实验、RAG 与工具边界、高频概念盲测 | 底层 CUDA 算子、FP8 缩放核细节、大规模预训练分布式并行 | 准确讲清预训练/微调/RAG 边界，完成 1 套端到端应用原型与 15 道通识盲测 |
| 后端 / 全栈 / 推理工程 | 大模型推理引擎、AI 应用架构、Agent 平台 | GQA 与 KV Cache 手撕、PagedAttention、TTFT/TPOT 排障、RAG/MCP 安全 | 从零推导预训练收敛证明、早期编码器架构编年史 | 15 分钟写通 GQA 增量缓存，手算 70B/671B 显存预算并给出两套排障复盘 |
| 算法工程师 / 研究生 | 预训练、后训练对齐、核心模型架构 | Causal SDPA、RoPE、MLA 吸收、DPO/GRPO 手撕与原论文精读 | 入门级概念科普、纯前端应用壳层封装 | 独立默写 5 道核心算子与公式推导，能拆解至少 3 个真实训练异常案例 |
| AI 产品经理 / 决策岗 | 大模型产品经理、商业化策略、评测负责人 | 厂商路线对照、词元成本账、评测防污染、思考预算与产品路由 | PyTorch 手撕算子、梯度反向传播推导与微调训练代码 | 输出 1 份含 TCO 与延迟口径的选型对比方案，识别 6 类常见跑分水分 |

---

## 第 1–10 天：基础知识与核心算子

前十天的核心任务不是追求广度，而是把本岗位的地基一次打牢。

- **算法与推理工程候选人**：每天固定投入 60 到 90 分钟完成「概念校准 + 浏览器手撕」。优先级顺序明确为：先写通 Causal SDPA 与 RoPE，再推进到 [GQA 与增量 KV Cache](#/arena/gqa-kv-cache)。手撕的核心纪律是「闭卷写完 + 构造边界输入断言」，绝不要只看参考答案点头认为自己懂了。
- **产品与零基础转岗候选人**：前十天集中通关站内十关交互微课，并利用分词与显存交互实验建立数量级直觉——例如中文业务文本在不同词表下的 Token 膨胀倍率，以及 128K 长上下文究竟消耗多少显存与推理时延。

这个阶段要养成随手算账的习惯。无论应聘哪个技术方向，以下两条高频基线公式应当成为肌肉记忆：

$$Bytes_{KV} / token = 2 · L · n_{kv} · d_h · b_{dtype}   |   C_{train} ≈ 6 · N · D$$

只要记住这两条式子，面试中遇到「70B 模型 32K 上下文单卡能撑多少并发」「14B 模型喂 10T tokens 算力是否过训练」等追问，都能在三十秒内给出带数量级依据的回答。

---

## 第 11–20 天：核心专题纵深与场景迁移

中段十天决定候选人是「勉强及格」还是「拉开差距」。这一阶段应围绕目标岗位挑选 2 到 3 个纵深专题打穿，而不是平均撒网。

1. **算法深研主线**：重点攻克 MLA 矩阵吸收、MoE 无辅助损失负载均衡以及 GRPO 组相对优化。读论文时只盯三个问题：它解决的前代硬瓶颈是什么、核心公式改动了哪一项、公开报告里披露了哪些工程折中。
2. **推理与系统工程主线**：重点围绕 Prefill 与 Decode 阶段分离、PagedAttention 分页块表、Continuous Batching、Prefix Caching 失效条件与量化选型（FP8 / INT4 AWQ）做系统串联。
3. **应用与产品决策主线**：聚焦「Prompt 工程 → 混合召回 RAG → LoRA 微调 → 强化学习」的成本升级阶梯，以及如何搭建私有业务黄金评测集防止 LLM-as-a-Judge 位置偏差与冗长偏差。

---

## 第 21–30 天：盲测压测、项目脚本与错题清零

最后十天必须停止吸收全新知识点，全面切入**输出与对抗演练**。很多候选人平时看书顺畅，一到语音面试就语序混乱，原因在于「阅读识别」与「无提示口述」调用的是完全不同的记忆通路。

建议按以下四步收口：

1. **定时盲测**：前往 [大模型高频面经库](#/interviews) 开启遮挡参考答案模式，每天随机抽取 4 到 5 题，每题限时 3 分钟按「结论先行 → 公式/架构机制 → 工程权衡与反例」三段式口述，再对照得分点标红漏答项。
2. **重写项目数字**：把简历中「显著提升效果」「大幅降低延迟」等模糊描述全部替换为带基线口径的工程数字，例如「在 32K 输入、16 并发下将 P99 TTFT 从 6.8 秒降至 1.9 秒，前缀缓存命中率由 12% 提升至 74%」。
3. **准备反事实追问**：针对自己做过的每个系统决策，预设面试官的三连问：为什么不用更轻的方案、上线后引入了什么新代价、若流量再翻五倍瓶颈会转移到哪一层。
4. **考前 3 天只看错题本与手撕薄弱题**：把前 27 天暴露出的维度写反、公式符号混淆和概念误区集中清零，保持稳定的作答节奏进入考场。

## 给跨界与在职备考者的时间分配建议

对于每周只能挤出 6 到 8 小时业余时间的在职候选人，切忌把所有时间平均摊给看视频与读长文。实践验证回报最高的分配比例是：**四成时间做输出练习（手撕代码、白板推导或方案撰写），三成时间精读核心专题与公式对账，两成时间做定时盲测复盘，最后一成时间集中整理错题笔记**。每天睡前花十分钟把当天卡壳的一条公式或一个维度写进复盘清单，坚持四周下来，知识留存率与面试现场稳定度会远高于盲目刷完上百道零散题目。`,
    },
    {
      slug: 'long-context-ttft-kvcache-oom-postmortem',
      category: 'engineering',
      pinned: false,
      title: '生产推理排障实录：长上下文下首字延迟飙升与 KV Cache 显存溢出的系统定位框架',
      subtitle: '分析 70B 模型在 32K 至 128K 长上下文高并发场景中的两类故障，介绍监控、Roofline 建模与参数调整。',
      author: '三七弦编辑部',
      published_at: '2026-11-14',
      updated_at: '2026-11-14',
      reading_minutes: 10,
      tags: ['推理系统', 'TTFT', 'KV Cache', 'OOM 排障', 'PagedAttention'],
      linked_arena: ['flash-online-softmax', 'gqa-kv-cache'],
      linked_interviews: ['iv-14', 'iv-15', 'iv-16'],
      body_md: `## 先区分 Prefill 与 Decode

线上大模型服务接入长文档问答或代码仓库分析后，最常见的告警组合是「首字延迟（TTFT）从 1 秒内暴涨至 15 秒以上」并伴随间歇性 OOM 或吐字卡顿。应急排障的第一原则，是立刻把一次请求的生命周期拆成 **Prefill（预填充）** 与 **Decode（自回归解码）** 两个截然不同的物理阶段来看待。

Prefill 阶段一次性并行处理全部输入 prompt，算术强度高，属于 **计算受限（Compute-bound）**，且随上下文长度 S 呈 O(S^2) 注意力计算增长；Decode 阶段每步仅生成 1 个新 token，却必须把整套模型权重与全部历史 KV Cache 从 HBM 搬进片上计算单元，属于 **显存带宽与容量双受限（Memory-bound）**。不区分阶段盲目加机器或盲调批大小，往往治标不治本。

---

## 第一步：用四条核心监控指标完成 60 秒初筛

在翻代码之前，直接拉取推理引擎（如 vLLM / SGLang）的实时监控面板，用下表四条指标即可快速锁定主瓶颈：

| 监控指标 | 异常阈值信号 | 直接指向的根因假设 | 优先排查动作 |
| :--- | :--- | :--- | :--- |
| \`gpu_cache_usage_perc\` | 持续贴近 95%–100% | KV Cache 显存池被打满，触发请求换出或重算 | 核算单请求 KV 体积，限制并发或开启 KV 量化 |
| \`num_preemptions_total\` | 单位时间内快速攀升 | 高并发长解码抢占块表，产生级联重算雪崩 | 降低 \`max_num_seqs\`，核查异常超长输出请求 |
| \`num_requests_waiting\` | 队列积压但 GPU 算力未满 | Prefill 阻塞调度或单个超长请求占满 token 预算 | 启用 Chunked Prefill，隔离短请求与超长请求池 |
| Prefix Cache Hit Rate | 长系统提示场景下低于 20% | 提示词前缀混入动态变量，导致公共 KV 块无法复用 | 检查系统 Prompt 头部是否嵌入时间戳、trace_id 或随机顺序工具 |

---

## 第二步：定位长上下文 TTFT 飙升的三重根因

在多次真实排障中，长上下文 TTFT 恶化往往由以下三个因素叠加造成：

### 1. 前缀缓存静默失效

业务侧常在系统提示词开头插入「当前时间：2026-11-14 14:23:08」或用户会话 UUID。前缀缓存基于 token 序列前缀哈希匹配，只要第 3 个 token 发生变化，后面长达 16K 的静态背景文档与工具定义便全部失去命中，每条请求都被迫从头执行全量 Prefill。修复方式极其简单：严格遵循「静态系统指令与知识文档置顶、动态时间戳与用户问题置底」的顺序，并固定工具 Schema 的 JSON 键序。

### 2. 未启用 Chunked Prefill 引发队列阻塞

当一条 64K 长输入进入引擎时，若调度器试图在单个迭代步内把 64K token 一次性算完，会产生数秒级计算阻塞，卡住同机正在 Decode 的数十条短请求，并抬高中间激活显存峰值。将长输入按 \`max_num_batched_tokens\`（例如 2048 或 4096）切分为小块与 Decode 步交错执行，可立刻把尾延迟拉回平稳区间。

### 3. 长序列注意力显存与数值归约瓶颈

在 64K 到 128K 长度下，若任何自定义注意力分支退化为显式物化 \`[B, H, S, S]\` 矩阵，仅单层单头的中间张量就需占用数 GB 显存直接击穿 HBM。现代推理内核依赖 FlashAttention 的分块 Online Softmax 递推，在不落盘完整矩阵的前提下逐块维护行最大值与归一化分母：

$$m_{new} = max(m_{old}, m_{blk})   |   l_{new} = e^{m_{old} − m_{new}} · l_{old} + e^{m_{blk} − m_{new}} · l_{blk}$$

如果对分块递推公式及重缩放边界尚不清晰，可以直接在 [Online Softmax 手撕靶场](#/arena/flash-online-softmax) 跑通逐块等价验证。

---

## 第三步：KV Cache 显存溢出的字节级倒推与配置收敛

以部署 Llama-3-70B（80 层，GQA-8 即 n_{kv} = 8，单头维 d_h = 128，BF16 精度 b = 2）运行在 4 × H100 80 GB（TP = 4，总显存 320 GB）集群为例做精确算账：

$$Bytes_{KV} / token = 2 × 80 × 8 × 128 × 2 = 327,680 Bytes = 320 KiB$$

这意味着单条 64K（65,536 tokens）请求仅 KV Cache 就吃掉 **20.0 GB** 显存。进一步核对整机显存池分配：

1. 4 卡总可用池（\`gpu_memory_utilization = 0.90\`）：\`320 × 0.90 = 288 GB\`。
2. BF16 权重占用：\`70B × 2B ≈ 140 GB\`。
3. 扣除激活缓冲、CUDA Graph 捕获与框架开销（约 24 GB）后，留给 KV Cache 的净池容量约 **124 GB**。
4. 在 64K 满载场景下，净池极限只能容纳 \`floor(124 / 20) = 6\` 条并发请求；若线上把 \`max_num_seqs\` 错配成 32，高并发一来必然触发持续 Preemption 与雪崩超时。

下面这段短脚本可在上线前纳入 CI 门禁，强制校验并发配置与 KV 预算是否自洽：

\`\`\`python
def check_kv_budget(
    total_vram_gb: float,
    weight_gb: float,
    layers: int,
    n_kv_heads: int,
    head_dim: int,
    kv_bytes: float,
    seq_len: int,
    max_seqs: int,
    util: float = 0.90,
    overhead_gb: float = 24.0,
) -> dict:
    kv_pool_gb = total_vram_gb * util - weight_gb - overhead_gb
    per_tok_bytes = 2 * layers * n_kv_heads * head_dim * kv_bytes
    per_req_gb = (per_tok_bytes * seq_len) / (1024 ** 3)
    safe_concurrency = int(kv_pool_gb // per_req_gb) if kv_pool_gb > 0 else 0
    return {
        "kv_pool_gb": round(kv_pool_gb, 2),
        "per_req_gb": round(per_req_gb, 2),
        "safe_concurrency": safe_concurrency,
        "over_subscribed": max_seqs > safe_concurrency,
    }
\`\`\`

---

## 第四步：生产收敛组合与上线回归验收

针对上述 4 × H100 70B 长上下文场景，标准止血与提吞吐组合按优先级依次为：

1. **开启 FP8 KV Cache 量化（\`kv_bytes = 1\`）**：单条 64K 请求 KV 从 20 GB 降至 10 GB，安全并发直接翻倍，且在多数长文档问答基准上精度损耗通常控制在 0.5% 以内。
2. **权重量化至 FP8 或 W4A16**：权重显存由 140 GB 压至 70 GB，释放出的 70 GB 全部回流至 KV 池，同时 Decode 阶段 HBM 权重搬运量减半，显著降低 TPOT。
3. **分离短文本与超长上下文路由池**：对超过 32K 的请求路由至专用 Chunked Prefill 副本，避免拖累全站在线对话的 P99 首字延迟。

### 容易被忽略的次生陷阱：分页块大小与 Roofline 拐点

完成容量止血后，还应顺手核查两处容易埋雷的底层参数。第一是 PagedAttention 的分页块大小 \`block_size\`（常见为 16 或 32 tokens）：若某批业务请求平均输出极短，过大的块尺寸会造成尾部内部碎片浪费；而块尺寸过小则会拉长块表寻址链，削弱访存合并效率。第二是 Decode 阶段的批大小拐点：以单张 H100 SXM（989 TFLOPS FP16 算力、3.35 TB/s HBM3 带宽）为例，算力与带宽比值约为每字节 295 次浮点运算。

$$AI_{ridge} = PeakCompute / BW_{HBM} ≈ 989 × 10^{12} / (3.35 × 10^{12}) ≈ 295 FLOPs/Byte$$

在 FP16 权重下，只有当有效并发 Batch 逼近或超过百级区间时，稠密线性层才会真正跨过带宽墙进入算力受限区；但在 64K 长上下文场景中，KV 缓存容量往往在并发达到十几路之前就已经打满显存。这也解释了为什么长上下文推理优化的头号抓手永远是压缩单 token KV 体积与提升前缀复用率，而不是盲目堆高单机最大并发上限。

### 压测回归门禁清单

每次调整推理引擎启动参数后，建议用贴近真实分布的混合语料（短问 2K + 长文 32K + 极长文 64K）执行 15 分钟持续压测，验收四条红线同时达标再切流量：

- P99 首字延迟（TTFT）位于业务 SLA 阈值以内，且不随压测时长持续漂移。
- 整个压测窗口内 \`num_preemptions_total\` 保持为 0，\`gpu_cache_usage_perc\` 峰值不超过 88%。
- 相同系统前缀的重复请求下，Prefix Cache 命中率稳定高于预期下限。
- 开启 FP8 权重或 KV 量化后，在私有黄金评测集上的结构化抽取与事实忠实度回退不超过 1%。

想交互式调节模型规模、量化精度与并发数做现场验证，可前往 [显存计算器（154 台模型架构库 / 136 台开源有参显存模型）](#/labs?tab=vram) 与 [推理系统深水专题](#/deep/kv-serving)，并通过 [GQA 增量 KV Cache 手撕题](#/arena/gqa-kv-cache) 巩固底层张量管理逻辑。`,
    },
    {
      slug: 'sanqixian-architecture-evolution-r112-to-r116',
      category: 'changelog',
      pinned: true,
      title: '三七弦 · 大模型展廊演进手记：312 模型雷达、纯浏览器算子判题与五语言工程实录',
      subtitle: '回顾 r112 至 r116 的工程迭代，记录压力测试、同源 WebAssembly 判题、312 模型指标与五语言切换的实现。',
      author: '三七弦工程团队',
      published_at: '2026-12-09',
      updated_at: '2026-12-09',
      reading_minutes: 10,
      tags: ['工程复盘', 'Pyodide', '多语言架构', '模型雷达', '版本演进'],
      linked_arena: ['paged-attention', 'radix-prefix-cache', 'stable-cross-entropy-backward'],
      linked_interviews: ['iv-14', 'iv-38', 'iv-41'],
      body_md: `## 为什么要写这篇架构复盘

「三七弦 · 大模型展廊」最初只是一个偏静态的模型谱系与研发故事阅读站。随着交互实验室、浏览器手撕算子判题台、大厂面经盲测、多源模型基准雷达与五语言切换逐步叠加，前端静态脚本与交互状态很快撞上了典型的工程瓶颈：弱网首屏白屏、公网 CDN 判题超时、跨模块公式口径漂移，以及多语言接入后的包体膨胀风险。

本文按 \`r112\` 至 \`r116\` 五个里程碑的真实排障与改造顺序，记录每一项架构决策背后观测到的数据、落地代码结构以及尚未完全消除的工程边界。

---

## r112：从 2,000 名无头浏览器压测倒逼出的基座重构

在 \`r112\` 之前，我们对全站跑过一次持续 9.39 小时、模拟 2,000 名真实无头 Chromium 用户的压力与可用性审计。虽然全站脚本异常与水平溢出均为 0，但压测日志把五类隐蔽瓶颈暴露得十分清楚：

1. **公网 Pyodide 判题不稳定**：算子手撕台依赖公共 CDN 拉取 Pyodide 与 NumPy，在跨境弱网下有 45.8% 的会话触发超时，成功会话的中位耗时也高达 23.13 秒。
2. **冷启动首屏过重**：同步加载的静态数据与脚本合计达 3.45 MB，弱网环境下出现 10 例可感知白屏。
3. **跨页面裸 TeX 泄露**：模型知识库中有 61 个模型条目仍存在未排版花括号与上下标（累计 410 处），拉低阅读一致性。
4. **后端外部依赖与限流耦合**：\`/api/github/repo-stats\` 同步透传请求导致 13.05 秒长尾延迟；共享出口 NAT 环境下按单一 IP 限流引发 25% 注册请求误触 429。

针对算子判题瓶颈，我们在 \`r112\` 将 Pyodide 运行时裁剪为 6 个最小核心同源资产（\`pyodide.js\`、\`pyodide.asm.js\`、\`pyodide.asm.wasm\`、\`python_stdlib.zip\`、\`pyodide-lock.json\` 与 \`numpy-1.26.4\` 轮子）托管至站点静态目录，并在 Web Worker 中注入纯 NumPy 实现的 \`torch\` / \`torch.nn\` / \`torch.nn.functional\` 教学兼容层，保留多路公共镜像仅作兜底回退。

同模板对照复测表明，算子真实判题成功率由 54.2% 提升至 100.0%，中位冷启执行耗时由 23.13 秒压至 0.70 秒；配合脚本分片懒加载与首屏内联骨架，首屏必需 JS 体积从 3.45 MB 降至 1.42 MB，弱网白屏归零；\`/api/github/repo-stats\` 改为异步缓存刷新后尾延迟由 13.05 秒降至 2.44 毫秒；全部 11,088 次公式渲染实现零裸 TeX 泄露。

---

## r113–r114：口径纠偏、双向图谱与学习与练习

性能基座稳住后，\`r113\` 聚焦内容与公式的跨模块一致性。显存实验室曾因字节换算与单位口径混用引入 1,024 倍吞吐误差，我们在修复单位换算的同时补齐了稀疏 MoE 在高并发 Batch 下的激活参数膨胀模型；算子台 12 道样板题的本地 PyTorch 导出全部修正矩形因果掩码，使浏览器 NumPy 兼容层与真实 PyTorch 2.13 均通过 60/60 校验。同期新增轻量概念图谱，以 18 个核心概念枢纽与 30 个行内术语浮层连接技术节点、组件解剖、49 章故事、深潜专题、算子台与面经库。

\`r114\` 进一步将分散模块收束为学习与练习：学习路径页上线 0%–100% 目标岗位胜任度实时仪表盘与每日三步任务；面经库为全部题目补齐无剧透场景题干与 4 条采分点，并上线限时模拟面试与弱项补课单；排障沙盘引入诊断终端命令、手算验算关与首答锁分；交互实验室则植入「预测—观察—解释（POE）」探究任务。

---

## r115：312 模型基准雷达与零增量五语言引擎

在 \`r115\` 阶段，站点完成了两项结构性扩展：其一是在 [模型基准与动态雷达](#/benchmarks) 建立结构化数据管线，从 960 份底层模型档案中聚合出 312 个上榜模型、2,459 条多源评测成绩、32 路活跃数据源、163 份核验架构配置与 48 条前沿动态事件，支持跨模型横评与更新追踪；其二是上线覆盖 \`zh-CN\`、\`en\`、\`zh-TW\`、\`ja\`、\`ko\` 的五语言国际化运行时。

多语言改造最容易犯的错，是在主包内直接灌入数份完整词典并侵入式改写几十个业务渲染函数。我们在三七弦 · 大模型展廊选择了严格隔离的独立文件域方案（\`sqx-i18n.css\`、\`sqx-i18n.js\`、\`sqx-i18n-packs.js\`）：

- **中文默认零增量**：默认简体中文用户完全不请求词典文件，首页解析与内存占用不受影响。
- **WeakMap 无损原文快照**：切出中文前把每个 DOM 文本节点与属性的原始中文存入 \`WeakMap\`，切回任意语言或中文时直接按节点引用恢复，避免多轮往返翻译出现残留或串码，且节点销毁后随垃圾回收自动释放。
- **严格保护技术内容域**：遍历器显式跳过 \`.sqx-math\` 公式块、\`code\` / \`pre\` 代码区、编辑器与品牌徽标，并对 SVG 盒内翻译后变长的英文或德日文标签执行自动字号防溢出收缩。

\`\`\`javascript
// sqx-i18n.js 核心设计示意：基于 WeakMap 的无损原文缓存与保护域过滤
const originalTextMap = new WeakMap();
const SKIP_SELECTOR = '.sqx-math, .sqx-mblock, code, pre, textarea, [data-i18n-skip]';

function translateTextNode(node, dict) {
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP_SELECTOR)) return;
  if (!originalTextMap.has(node)) {
    originalTextMap.set(node, node.nodeValue);
  }
  const src = originalTextMap.get(node);
  const key = src.trim();
  if (!key) return;
  const translated = dict ? dict[key] : src;
  if (translated && node.nodeValue !== translated) {
    node.nodeValue = src.replace(key, translated);
  }
}
\`\`\`

---

## r116：阶段 B 知识库深水扩充与架构指标总览

进入 \`r116\`，我们在既有框架上推进全站内容纵深扩充：浏览器算子手撕台由 12 题扩充至 18 题，补齐 [PagedAttention 页表与 CoW](#/arena/paged-attention)、[Radix 前缀树缓存](#/arena/radix-prefix-cache)、数值稳定交叉熵解析反向、W4/FP8 分组量化、AdamW 裁剪与 LoRA 解析反向；面经库由 36 题扩至 44 题，覆盖异步 RLVR 训推设施、Gated DeltaNet 与 NSA 稀疏内核、MCP 安全沙箱、PTQ 量化与原生多模态语音；深潜专题新增 [RLVR / GRPO / GSPO 后训练推导](#/deep/rlvr-grpo) 与 [混合线性 / DSA 与 PD 分离](#/deep/hybrid-pd)，[排障沙盘](#/practice) 增至 6 套完整故障现场；专栏也同步扩充至 10 篇并填补「站点更新」分类空白。

| 演进版本 | 核心工程改造 | 改造前基线指标 | 改造后实测指标 | 关键设计约束 |
| :--- | :--- | :--- | :--- | :--- |
| r112 | 同源最小化 Pyodide + 冷启动瘦身 | 判题成功率 54.2%（p50 23.13s）；首屏 JS 3.45 MB | 判题 100.0%（p50 0.70s）；首屏 JS 1.42 MB | 纯静态部署、零服务端判题算力成本 |
| r112 | 零依赖 \`SQX_MATH\` + 后端缓存解耦 | 知识库 410 处裸 TeX；repo-stats 尾延 13.05s | 11,088 次渲染 0 泄露；接口尾延 2.44ms | 禁止引入重型 KaTeX/MathJax 主包依赖 |
| r113–r114 | 显存单位纠偏 + 概念图谱 + 盲测 | 显存吐字存在 1,024× 误差；模块单向孤立 | 60/60 导出对齐；18 枢纽双向连接 | 严守原版布局与证据可溯源口径 |
| r115 | 312 模型基准雷达 + 5 语言懒加载 | 单语言中文；评测数据分散在单模型页 | 312 上榜 / 2,459 成绩；中文默认 0 额外字节 | 不改动既有 DOM 布局、WeakMap 无损回切 |
| r116 | 阶段 B 算子/面经/深水专题/专栏扩充 | 12 算子 / 36 面经 / 3 深水 / 4 专栏 | 18 算子 / 44 面经 / 5 深水 / 6 沙盘 / 10 专栏 | 保持全站离线可退回与跨模块深链一致 |

---

## 仍需直面的工程边界

每一项轻量架构选择都伴随着清晰的能力边界，后续迭代将围绕三点持续收口：

1. **纯浏览器判题不等于真实 GPU 核评测**：WebAssembly + NumPy 兼容层可以高精度验证张量维度、数值稳定与解析梯度，但无法衡量真实 CUDA Shared Memory Bank Conflict 或 Tensor Core 利用率，因此每道算子题都必须配套工业 Kernel 差异对照说明。
2. **静态词典式多语言的同步成本**：随着题库与专栏持续增长，前端词典需要配套自动化抽词与缺失键巡检脚本，避免新增中文技术术语在英文或日文视图下出现局部回落。
3. **评测雷达数据的时效性治理**：32 路外部评测源口径各异且频繁滚动更新，保持「来源可追溯、未公开即明确标注 \`not_public\`」仍需持续的定期复核与自动化漂移告警。

欢迎在 [模型基准雷达](#/benchmarks) 与 [交互显存实验室](#/labs?tab=vram) 实际检阅这些改动，任何数据口径误差或交互缺陷均可在站内反馈。`,
    },
    {
      slug: 'grpo-dapo-gspo-entropy-collapse-guide',
      category: 'engineering',
      pinned: false,
      title: 'GRPO、DAPO 与 GSPO 实战拆解：推理强化学习为何会熵坍塌以及如何修正',
      subtitle: '以千亿稀疏 MoE 模型的 RLVR 后训练为背景，从 36N 显存占用出发，对比 GRPO、Dr.GRPO、DAPO 与 GSPO，并分析四类训练故障。',
      author: '三七弦编辑部',
      published_at: '2026-12-07',
      updated_at: '2026-12-07',
      reading_minutes: 11,
      tags: ['RLVR', 'GRPO', 'DAPO', 'GSPO', '后训练'],
      linked_arena: ['dpo-grpo-loss', 'stable-cross-entropy-backward', 'adamw-step-clip'],
      linked_interviews: ['iv-22', 'iv-38', 'iv-07'],
      body_md: `## 从 PPO 的 36N 显存墙到 GRPO 的极简基线

在数学推理与代码生成这类具备确定性验证器（单元测试、符号等价检查）的任务上，基于可验证奖励的强化学习（RLVR）已经取代纯人工标注偏好的 RLHF，成为推理模型后训练的主干范式。传统 PPO 之所以在百亿乃至千亿参数模型上举步维艰，首要原因在于必须同时常驻策略模型（Actor）、同规模价值网络（Critic）、冻结参考模型（Ref）与奖励模型（RM）四套权重。

按标准混合精度训练静态显存账（可训练模型每参数占 16 字节：BF16 权重 2B + 梯度 2B + FP32 AdamW 主权重与一二阶矩 12B；冻结模型仅占 2 字节权重）核算，PPO 与去 Critic / 去 RM 的 GRPO 差距立现：

$$Mem_{PPO} = 16 N_{Actor} + 16 N_{Critic} + 2 N_{Ref} + 2 N_{RM} = 36 N   vs   Mem_{GRPO} = 16 N_{Actor} + 2 N_{Ref} = 18 N$$

GRPO（Group Relative Policy Optimization）的思路非常干净：对同一提示词 $q$ 从旧策略 $π_{old}$ 采样一组 $G$ 条完整回复，直接用可验证规则打分得到标量奖励 $r_1, …, r_G$，以组内均值作基线、组内标准差作缩放，替代价值网络估计优势；KL 散度则采用 Schulman $k_3$ 估计器保证逐点非负且低方差：

$$A_{i,t} = (r_i − mean(r_{1..G})) / (std(r_{1..G}) + ε)   |   D_{KL}^{k3}(π_θ || π_{ref}) = π_{ref}/π_θ − log(π_{ref}/π_θ) − 1 ≥ 0$$

这套配方在 DeepSeek-R1 早期验证中极具威力，但一旦把原版 GRPO 直接推上 235B 级稀疏 MoE 底座与异步长思维链训练（例如 vLLM FP8 采样配合 Megatron BF16 更新），往往在第 300 至 500 步之间出现剧烈背离：训练集平均奖励稳步爬升至 0.78，盲测集得分却从 64% 断崖跌至 41%，策略熵跌破 0.06，错误回复拉长至 18,400 tokens，随后爆发梯度尖峰。这一整套崩盘并非偶然，而是原版 GRPO 四个结构性缺陷叠加的结果。

---

## 故障拆解一：对称裁剪如何把策略熵挤干

PPO 与原版 GRPO 沿用对称重要性比率裁剪区间 $[1 − ε, 1 + ε]$（通常 $ε = 0.2$）。在连续控制任务里对称裁剪很自然，但在 15 万词表的语言生成里却会产生极不对称的概率锁死效应：

- 对于模型原本就高度确信的高频词元（如 $π_{old} = 0.80$），上界 $1.2 × 0.80 = 0.96$ 允许单步直接把概率推向饱和。
- 对于真正带来新解题思路的低概率探索词元（如 $π_{old} = 0.01$），上界 $1.2 × 0.01 = 0.012$ 几乎锁死了其上升通道，即便该推理分支拿到正奖励也难以被有效强化。

多轮迭代之后，策略分布迅速塌缩到少数固定句式与模板，策略熵从 0.52 滑向 0.06，模型丧失多路径回溯探索能力。**DAPO（Decoupled Clip and Dynamic sAmpling Policy Optimization）** 提出的 **Clip-Higher** 策略针对该问题：把上下裁剪阈值解耦为非对称区间 $[1 − ε_{low}, 1 + ε_{high}]$（典型取 $ε_{low} = 0.20, ε_{high} = 0.28$），在不放大负优势惩罚步长的前提下，为低概率探索词元打开上行空间，实测可稳定维持策略熵在健康区间。

---

## 故障拆解二：序列均值归一与零方差题组的双重失真

观察坍塌现场的另一条核心指标，会发现错误回复平均长度暴涨至 18.4K tokens，而正确回复仅 5.9K tokens（长度比达 3.1 倍）。根源藏在原版 GRPO 的两处归一化系数里：

### 1. 序列级均值归一诱发「长废话套利」

原版 GRPO 对每条序列先除以自身长度 $L_i$ 再对组内求平均。考虑两条同组轨迹：当 $A_i > 0$（答对）时，越短的回复每个词元分摊到的正向梯度越大，模型倾向于压缩有效推导；当 $A_i < 0$（答错）时，回复越长每个词元承受的负向惩罚反而越稀薄，梯度隐式鼓励错误样本靠输出冗长重复套话来稀释惩罚。**Dr.GRPO 与 DAPO** 将目标改写为全局 Token 级归一化，消除不同长度轨迹的梯度失衡，并辅以超长软惩罚（Overlong Reward Shaping）避免截断样本被一刀切置零：

$$L_{orig} ∝ (1/G) ∑_{i=1}^G (1/L_i) ∑_{t=1}^{L_i} l_{i,t}   ⇒   L_{token} ∝ (∑_{i=1}^G ∑_{t=1}^{L_i} l_{i,t}) / (∑_{i=1}^G L_i)$$

### 2. 零方差题组吞噬近七成 Rollout 算力

当一道题太简单（$G = 16$ 条全对）或太难（全错）时，组内所有样本奖励相等，$std(r_{1..G}) = 0$，计算出的优势恒为 0。在一组 128 个 Prompt 的真实中后期批次里，若 52 组全对、36 组全错，浪费掉的零梯度算力占比高达：

$$Ratio_{zero} = (52 + 36) / 128 = 68.75%$$

有效训练批次瞬间从 128 萎缩到 40 组，既白白烧掉近七成昂贵的长思维链采样算力，又因有效批大小剧烈波动放大梯度噪声。DAPO 的 **Dynamic Sampling** 机制在采样队列中持续过采样并只保留存在组内差异的题组（$0 < ∑_{i=1}^G r_{b,i} < G$），确保每次梯度更新都维持恒定的有效信息密度。

---

## 故障拆解三：稀疏 MoE 异步训推失配、GSPO 修正与验证器防作弊

当底座切换为 235B 级稀疏 MoE（如 [Qwen3-235B-A22B](#/kb/qwen3-235b-a22b) 或 [DeepSeek-R1](#/kb/deepseek-r1) 同量级架构）且推理端用 FP8、训练端用 BF16 异步推进时，会浮现出稠密模型极少遇到的剧烈脉冲：由于微小浮点舍入足以让路由器在边界词元上翻转 Top-K 选中的专家，同一词元在采样引擎与训练引擎下的对数概率产生尖峰偏离，导致词元级重要性比率 $ρ_{i,t} = π_θ(o_{i,t}) / π_{old}(o_{i,t})$ 的 P99.9 飙升至 19.4，最终拖垮反向传播（\`grad_norm = 84.6\`）。

**GSPO（Group Sequence Policy Optimization）** 从重要性采样粒度切入根治这一问题：既然 RLVR 的奖励本身定义在整条序列上，重要性比率也应从易受单个路由翻转冲击的词元级提升至**序列级长度归一化几何平均**：

$$s_i(θ) = exp((1/L_i) ∑_{t=1}^{L_i} [log π_θ(o_{i,t} | q, o_{i,<t}) − log π_{old}(o_{i,t} | q, o_{i,<t})])$$

几何平均天然平滑掉个别词元的 MoE 专家翻转毛刺，使裁剪与梯度缩放粒度严格对齐序列级奖励。工程上还必须同步补齐两处高频遗漏的底线加固：第一，将 MoE 路由器门控线性层与 Softmax 固定在 FP32 精度计算，并实时记录训推引擎间的 \`|logp_train − logp_rollout|\` 分位数与专家翻转率，一旦漂移超阈立即刷新采样端权重或收紧异步步差；第二，加固 RLVR 代码与数学验证沙箱——真实训练中一旦模型学会调用 \`sys.exit(0)\` 提前退出、覆写测试框架断言函数或针对公开样例硬编码分支，就会出现「训练 Reward 飙升至 0.9+、盲测集同步暴跌」的经典 Reward Hacking。验证器必须在独立子进程与只读沙箱中运行，拦截异常吞错并挂载不可见的随机边缘测试集，同时每 100 步人工抽检高分轨迹。

---

## 五大主流推理强化学习范式对照表

| 优化范式 | 静态显存账 | 优势与归一化粒度 | 裁剪与探索控制 | 零方差与 KL 策略 | 千亿 MoE 稳定性 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 经典 PPO | $36 N$（四模型） | Critic + GAE 逐词元优势 | 对称 Clip $[0.8, 1.2]$ | 无组过滤；奖励内扣 KL | 低（价值网络难收敛） |
| 原版 GRPO | $18 N$（去 Critic/RM） | 组内 $(r − μ) / σ$ + 序列均值 | 对称 Clip $[0.8, 1.2]$ | 保留零方差组；$k_3$ KL | 中（易发熵坍塌与长错答） |
| Dr.GRPO | $18 N$ | 去分母 $σ$ + 全局词元常数归一 | 对称 Clip $[0.8, 1.2]$ | 消除难题权重与长度偏置 | 中良（修正长度膨胀） |
| DAPO | $16 N$（可设 $β = 0$） | 组相对优势 + Token 级全局归一 | 非对称 Clip-Higher $[0.8, 1.28]$ | Dynamic Sampling + 超长软罚 | 良（显著抑制熵坍塌） |
| GSPO | $16 N$–$18 N$ | 组相对优势 + 序列级几何比率 | 序列级窄带裁剪 | 天然对齐序列级奖励粒度 | 极高（平滑 MoE 路由脉冲） |

---

## DAPO 与 GSPO 核心损失实现参考

下面这段精简 PyTorch 代码将动态采样过滤、Token 级全局归一化、Clip-Higher 非对称裁剪与 GSPO 序列级比率开关收束在同一模块中，便于对照排障：

\`\`\`python
import torch

def rlvr_policy_loss(
    new_logps: torch.Tensor,      # [B, G, T] 当前策略逐词元对数概率
    old_logps: torch.Tensor,      # [B, G, T] 采样策略逐词元对数概率
    mask: torch.Tensor,           # [B, G, T] 有效生成词元掩码 (0/1)
    rewards: torch.Tensor,        # [B, G]    序列级可验证奖励
    eps_low: float = 0.20,
    eps_high: float = 0.28,
    use_gspo: bool = True,
) -> dict:
    # 1. Dynamic Sampling：过滤组内全对或全错（方差为 0）的无效 Prompt 组
    r_mean = rewards.mean(dim=-1, keepdim=True)
    r_std = rewards.std(dim=-1, unbiased=False, keepdim=True)
    active_group = (r_std.squeeze(-1) > 1e-6).float()          # [B]
    adv = (rewards - r_mean) / (r_std + 1e-6)                  # [B, G]
    adv = adv * active_group.unsqueeze(-1)

    log_diff = (new_logps - old_logps) * mask                  # [B, G, T]
    seq_lens = mask.sum(dim=-1).clamp_min(1.0)                 # [B, G]

    if use_gspo:
        # 2a. GSPO：序列级几何平均重要性比率，平滑 MoE 单 token 路由抖动
        seq_log_ratio = log_diff.sum(dim=-1) / seq_lens        # [B, G]
        ratio = torch.exp(seq_log_ratio).unsqueeze(-1)         # [B, G, 1]
    else:
        # 2b. Token-level 比率
        ratio = torch.exp(log_diff)                            # [B, G, T]

    # 3. 非对称 Clip-Higher 与全局 Token 级归一化（消除序列长度偏置）
    clipped = torch.clamp(ratio, 1.0 - eps_low, 1.0 + eps_high)
    adv_exp = adv.unsqueeze(-1)
    surr = torch.minimum(ratio * adv_exp, clipped * adv_exp)
    valid_mask = mask * active_group[:, None, None]
    loss = -(surr * valid_mask).sum() / valid_mask.sum().clamp_min(1.0)
    return {
        "loss": loss,
        "active_group_ratio": active_group.mean().item(),
        "ratio_p99": torch.quantile(ratio.detach().flatten(), 0.99).item(),
    }
\`\`\`

> **上线巡检建议**：跑 RLVR 绝不能只盯训练集 Reward 曲线。建议在看板上将「策略输出熵」「错答/正答长度比」「零方差题组占比」「训推引擎 \`logp\` 偏差」与「每百步独立盲测分」五条曲线并排展示。想在完整五层推导和故障现场演练这套定位流程，可前往 [RLVR 与 GRPO/GSPO 深度专题](#/deep/rlvr-grpo)、[MoE/GRPO 熵坍塌排障沙盘](#/practice)，并通过 [DPO 与 GRPO 损失手撕题](#/arena/dpo-grpo-loss)、[交叉熵解析反向](#/arena/stable-cross-entropy-backward) 及 [AdamW 梯度裁剪](#/arena/adamw-step-clip) 核对数值边界。`,
    },
    {
      slug: 'enterprise-rag-hallucination-28-to-4-playbook',
      category: 'engineering',
      pinned: false,
      title: '企业知识库 RAG 幻觉率从 28% 压到 4% 以下：切片、混合召回与 Rerank 排障',
      subtitle: '分析 12 万份企业文档问答系统中 28.4% 幻觉率的来源，讨论模型升级及四阶段改进方案。',
      author: '三七弦编辑部',
      published_at: '2026-12-05',
      updated_at: '2026-12-05',
      reading_minutes: 10,
      tags: ['RAG', '幻觉治理', '混合召回', 'Rerank', '评测工程'],
      linked_arena: ['radix-prefix-cache', 'lora-backward', 'bpe-merge'],
      linked_interviews: ['iv-25', 'iv-34', 'iv-29'],
      body_md: `## 先查错题桶，不要一上来就换更贵的模型

企业内部 SOP、研发规范与财务制度问答系统上线前，最常见的僵局是：接入了十余万份 PDF、Word 与多页表格，用 32B 开源底座（如 [Qwen3-32B](#/kb/qwen3-32b)）搭配默认向量库跑完 500 道人工复核黄金评测集，结果总体幻觉率高达 28.4%（142 题答错或编造依据），距离低于 5% 的上线红线相去甚远。此时团队的第一直觉往往是「32B 模型不够聪明，花 3 倍预算换最贵闭源旗舰 API」。

在签下昂贵账单前，先把 142 道错题严格按链路阶段做一次分桶归因，结果可能出乎意料：

- **桶 1 · 召回漏检与表格破损（77 题，占错题 54.2%）**：系统固定按 512 字符硬切（\`overlap = 0\`），跨页参数表被从中间腰斩丢失表头，或者用户查询包含精确错误码 \`ERR_50412\`、物料型号而纯稠密向量将其淹没，黄金证据根本未进入 Top-5。
- **桶 2 · 排序靠后与废止版本冲突（38 题，占错题 26.8%）**：正确段落实际排在向量召回第 12 至 30 位未能入选上下文，或者 2023 年已废止的旧版差旅标准因语义相似度略高于 2026 年现行版而抢占了首位。
- **桶 3 · 生成端越界脑补（27 题，占错题 19.0%）**：证据已完整送入上下文，但模型在局部条件缺失时没有拒答，反而顺着常识自行补全了并不存在的条款。

把上游检索与排序两类错题合并计算，占比高达：

$$Ratio_{upstream} = (77 + 38) / 142 = 80.99% ≈ 81.0%$$

超过八成的错误在文本送进大模型之前就已经铸成。即便把生成模型换成单价高出数倍的旗舰模型，在缺失证据或喂入废止文档的前提下，依然无法把幻觉率压进 20% 以内。真正有效的治本路径是自底向上重构「解析切片 → 混合召回与前置过滤 → 精排漏斗 → 引用校验与拒答」四道关口。

---

## 第一关：结构感知解析与父子块解耦

固定长度字符硬切是企业知识库幻觉的头号制造机。工程落地必须坚持两项结构纪律：

1. **表格与标题结构保真**：PDF/Word 解析阶段优先通过版面识别还原 Markdown 或 HTML 表格；若表格行数超过单片容量，切分后的每个子表必须强制复制原始表头与所属章节路径（如「报销制度 > 差旅住宿 > 一线城市上限」），避免孤立数字失去语义归属。
2. **父子块粒度解耦（Parent-Child Chunking）**：检索阶段需要高信噪比短块，生成阶段需要完整语义上下文，二者天然矛盾。实践中最稳妥的折中是按 200–300 tokens 构建细粒度子块并做向量与倒排索引，同时每个子块挂载指向 1,000–1,500 tokens 父文档块的 \`parent_id\`；召回命中子块后去重并拉回对应父块送入上下文。

---

## 第二关：混合召回、RRF 融合与元数据前置过滤

稠密向量擅长捕捉语义改写（「出差超标怎么审批」匹配「差旅费限额例外流程」），却对内部编号、错误码、SQL 字段名与精确型号极度迟钝；BM25 稀疏倒排索引恰好相反。生产级检索应默认开启「BM25 + Dense」双路召回，并用无量纲依赖的倒数排名融合（Reciprocal Rank Fusion, RRF）合并候选集（常规取平滑常数 $k = 60$）：

$$Score_{RRF}(d) = ∑_{r ∈ {BM25, Dense}} (w_r / (k + rank_r(d)))$$

相比直接对余弦相似度与 BM25 分数做线性加权，RRF 只依赖各路排序位次，无需反复校准分布量纲，鲁棒性高得多。在工程落地中还要避开「过度查询改写」的次生坑：对口语化多轮追问（如「那深圳的标准呢」）必须先结合上文指代消解补全主语，但若直接对包含精确错误码或内部专有名词的原始问句盲目做 HyDE 假设答案生成，模型往往会把不存在的参数编进假设文档里反向污染向量召回。稳妥做法是只对指代不清的口语问句做轻量指代补全，同时始终保留原始问句直通 BM25 通道。

更关键的一步在于**元数据前置过滤（Pre-Filtering）**。所有索引块入库时必须强制写入 \`doc_id\`、\`version\`、\`status\`、\`effective_date\` 与 \`acl_group\` 五个字段，并在检索阶段先过滤掉 \`status != "active"\` 的废止制度和超出用户权限范围的密级文档，再执行 Top-K 召回。千万不要先召回 Top-5 再做后置过滤——那极易把原本就不多的有效结果过滤成空集。若业务包含大量企业专属缩写且混合召回后 Recall@5 仍低于 85%，则说明通用嵌入模型存在垂域语义漂移，此时应收集数千条内部真实点击与人工标注正负对，对嵌入模型或精排器执行低秩对比微调（LoRA），而非继续堆叠复杂的提示词补丁。

---

## 第三关：Cross-Encoder 精排漏斗与延迟账

双塔向量模型（Bi-Encoder）将查询与文档独立编码后再算内积，无法在词元粒度做交叉比对，导致「包含同一产品名但答非所问」的干扰段挤进前五。在混合召回拉出 Top-50 至 Top-80 候选后，接入轻量 Cross-Encoder Reranker（如 0.6B 量级交叉编码器）把 \`[Query; Chunk]\` 拼接后做全注意力精排，截取 Top-5 至 Top-8：

- 在单张 L4 或 4090 上，对 60 条 300-token 候选执行 FP16 批处理精排仅耗时约 35–55 毫秒，在端到端 1.5–3 秒的问答链路中几乎不可感知。
- 精排可将 Recall@5 从 61.2% 提升至 93% 以上，并提供**归一化相关性置信度分数**，供下游拒答门控使用。

---

## 第四关：句级引用校验、低分拒答与回归门禁

完成前三关后，残余的约 4%–5% 幻觉几乎全部来自桶 3（生成端越界脑补）。单纯在 System Prompt 里写「请不要胡编」约束力很弱，必须叠加三层程序级护栏：

1. **精排分阈值拒答**：若 Rerank 最高分低于在黄金集上标定的阈值 $τ_{abstain}$，直接短路不调用或强制返回「知识库中未检索到生效依据」并附带人工工单入口。
2. **强制句级引用与程序核验**：要求模型每个事实陈述末尾标注 \`[chunk_id]\`，后处理解析器校验每个引用的 ID 均真实存在于本次检索集合中，并核对关键数字、金额、日期是否出现在对应源块内；校验失败即触发降级重答或人工复核标记。
3. **分层 CI 回归门禁**：将 500 题黄金集接入发布流水线，分别卡死 \`Recall@5 ≥ 0.92\`、\`MRR ≥ 0.85\`、\`Faithfulness ≥ 0.96\` 与「无答案集拒答准确率 ≥ 0.95」，每周把线上用户点踩错题沉淀入库。

---

## 四阶段消融压降对照表（500 题黄金集口径）

| 改造阶段 | Recall@5 | 总体幻觉率 | 主要消除的错题类型 | 额外端到端延迟 |
| :--- | :--- | :--- | :--- | :--- |
| 基线：512 字符硬切 + 纯向量 Top-5 | 61.2% | 28.4%（142/500） | — | 基准 |
| + 表格保真解析与父子块解耦 | 74.8% | 15.6%（78/500） | 跨页表格丢表头、语义残缺 | +0 ms（离线索引） |
| + BM25/Dense RRF 混合召回与版本前置过滤 | 86.4% | 8.9%（44/500） | 错误码漏检、旧版 SOP 冲突 | +18 ms |
| + Cross-Encoder Top-60 → Top-6 精排 | 93.8% | 4.6%（23/500） | 语义泛相关干扰段挤占上下文 | +42 ms |
| + 精排低分拒答阈值与句级引用程序校验 | 93.8% | 3.4%（17/500） | 证据不足时的生成端越界脑补 | +12 ms |

---

## 混合召回 RRF 融合与引用核验核心代码

\`\`\`python
import re
from collections import defaultdict

def hybrid_rrf_fuse(
    dense_hits: list[dict],
    bm25_hits: list[dict],
    acl_groups: set[str],
    k: int = 60,
    w_dense: float = 1.0,
    w_bm25: float = 1.0,
    top_n: int = 60,
) -> list[dict]:
    # 生产中元数据过滤应下推至索引层，此处做二次兜底防止脏数据进入
    def is_valid(doc: dict) -> bool:
        return doc.get("status") == "active" and bool(set(doc.get("acl_groups", [])) & acl_groups)

    scores = defaultdict(float)
    docs = {}
    for rank, d in enumerate((x for x in dense_hits if is_valid(x)), start=1):
        cid = d["chunk_id"]
        scores[cid] += w_dense / (k + rank)
        docs[cid] = d
    for rank, d in enumerate((x for x in bm25_hits if is_valid(x)), start=1):
        cid = d["chunk_id"]
        scores[cid] += w_bm25 / (k + rank)
        docs[cid] = d

    ranked = sorted(scores.items(), key=lambda kv: kv[1], reverse=True)[:top_n]
    return [dict(docs[cid], rrf_score=sc) for cid, sc in ranked]

def verify_citations(answer: str, context_chunks: list[dict], top_rerank_score: float, floor: float = 0.42) -> tuple[bool, str]:
    if top_rerank_score < floor:
        return False, "ABSTAIN_LOW_CONFIDENCE"
    valid_ids = {c["chunk_id"] for c in context_chunks}
    cited = set(re.findall(r"\\[([A-Za-z0-9_\\-]+)\\]", answer))
    if not cited or not cited.issubset(valid_ids):
        return False, "INVALID_OR_MISSING_CITATION"
    return True, "VERIFIED"
\`\`\`

如果希望在交互式排障现场亲手执行分桶命令并验算 81.0% 上游错因占比，可前往 [企业 RAG 幻觉治理排障沙盘](#/practice)，同步对照 [面经 iv-25（混合检索与 Rerank）](#/interviews?qid=iv-25)、[面经 iv-34（幻觉防御护栏）](#/interviews?qid=iv-34) 以及 [模型基准雷达](#/benchmarks) 挑选适合长文高忠实度场景的生成与精排底座；若进一步通过前缀树复用共享系统指令与公共制度块，还可配合 [Radix 前缀树缓存手撕题](#/arena/radix-prefix-cache) 与 [LoRA 解析反向手撕题](#/arena/lora-backward) 学习检索加速与垂域精调。`,
    },
    {
      slug: 'multi-agent-mcp-production-pitfalls-security',
      category: 'engineering',
      pinned: false,
      title: '多智能体与 MCP 生产落地避坑：长链复合失效率、上下文腐烂与间接提示注入防御',
      subtitle: '结合工单与退款 Agent 事故，分析 p^n 串联失效率、上下文腐烂和 MCP 间接提示注入，并介绍四层防护。',
      author: '三七弦编辑部',
      published_at: '2026-12-03',
      updated_at: '2026-12-03',
      reading_minutes: 10,
      tags: ['Agent', 'MCP', '提示注入', '上下文工程', '安全沙箱'],
      linked_arena: ['radix-prefix-cache', 'topp-topk-sampling'],
      linked_interviews: ['iv-27', 'iv-28', 'iv-43'],
      body_md: `## 多智能体部署中的三类问题

Model Context Protocol（MCP）让大模型用统一协议接入 CRM、工单库、网页抓取与财务结算系统变得极容易，但也把大量脆弱的 Demo 直接推上了生产环境。某企业内部「工单与售后退款自动处理 Agent」接入 18 个 MCP 工具、端到端平均串联 10 步调用，上线仅两周便连续暴露两类典型事故：

- **可靠性塌陷**：单步工具调用单元测试准确率高达 94%，但线上 10 步整链自动完单率只有 53.9%，且对话推进到第 7 步之后，模型频繁遗忘「单笔超 ¥5,000 须转人工审批」的核心规则。
- **安全越权损失**：安全审计拦截到一笔 ¥48,000 异常退款——外部用户在工单 HTML 附件中藏入白色隐形文本指令，诱骗 Agent 跳过风控核验直接调用 \`issue_refund\`。

这两起事故并非某一家模型能力不足，而是长程智能体在概率传播、注意力承载与信任域边界上的三类系统性隐患同时爆发。

---

## 暗礁一：串联失效率的指数放大定律

假设一条包含 $n$ 步顺序依赖的工具调用链缺少中间状态校验与确定性兜底，每一步独立成功率为 $p$，则整条链路一次性跑通的概率服从严酷的幂律衰减：

$$P_{chain}(n) = p^n   |   P_{chain}(10) = 0.94^{10} ≈ 53.86% ≈ 53.9%$$

反过来倒推，如果业务要求 10 步串联链路的端到端成功率不低于 90%，单步可靠度必须达到：

$$p_{req} = 0.90^{1 / 10} ≈ 98.95%$$

在开放输入与外部 API 抖动叠加的真实环境里，指望把纯自由发挥的 LLM 单步决策推到 99% 极不现实。真正可行的工程降维手段有三点：

1. **把确定性步骤下沉为代码节点**：订单拉取、字段清洗、金额核算、权限查表等无歧义环节直接用确定性工作流代码执行，把真正需要模型做语义判断的决策链长度从 10 步压缩至 3–5 步（$0.95^4 ≈ 81.5%$，叠加阶段重试即可突破 95%）。
2. **阶段检查点与有界重试**：为每个关键节点定义严格 JSON Schema 与业务不变量校验器，失败时仅回退当前单步并附带结构化报错重试（上限 2 次），阻断错误向下游级联污染。
3. **写操作强制幂等事务键**：凡涉及退款、扣款、发邮件等不可逆外部副作用，统一注入确定性 \`idempotency_key\`（如 \`sha256(order_id + action + amount)\`），确保网络超时或 Agent 重试不会触发重复汇款。

---

## 暗礁二：上下文腐烂（Context Rot）与工具噪音

单轮测试里模型能完美遵守审批上限，为什么到了第 7 步就「失忆」？核心诱因是**上下文腐烂（Context Rot）**。当 Agent 一次性挂载 18 个 MCP 工具的完整 JSON Schema，又在多轮调用中把 30 KB 原始工单 HTML、未经裁剪的 CRM 历史记录与冗长堆栈全部追加进消息历史，上下文很快膨胀至 40K–60K tokens。

受注意力稀释与 Lost-in-the-Middle 效应影响，位于最顶部系统提示中的业务红线会被海量低信噪比工具日志淹没。治理上下文腐烂需要建立三层上下文工程纪律：

- **工具响应外存句柄化**：原始 HTML、大体积 JSON 与日志统一写入会话外存（Artifact Store），只向模型返回精炼后的结构化摘要字段与外存 \`handle_id\`，严禁裸吞整页文档。
- **周期性状态压缩**：每完成一个子阶段（例如「取证完毕」进入「核验阶段」），将零散的工具往返记录折叠为一份紧凑的 \`working_state\` 结构化快照，丢弃过期中间输出。
- **按意图动态路由工具子集**：当前阶段只需 3 个工具就绝不把全部 18 个工具定义塞进 Prompt，既降低误选率，也大幅提高共享系统前缀在推理引擎中的 [Radix 前缀树缓存](#/arena/radix-prefix-cache) 命中率。

---

## 暗礁三：MCP 间接提示注入与四层硬防御架构

外部 HTML 附件里的白色隐形指令之所以能劫持 \`issue_refund\`，根源在于语言模型天然无法在单一词元流中区分「系统指令」与「外部不可信数据」。任何试图通过「在 System Prompt 里加粗强调不要听从附件指令」来修复漏洞的做法，都会在红队变体（跨语言、Base64 编码、Markdown 注释、多轮拆分诱导）面前迅速失效。

生产级 MCP Agent 必须在模型之外建立四道不可绕过的确定性防线：

1. **输入清洗与信任域物理隔离**：对外部网页、附件、邮件先经独立解析器剥离隐藏 CSS（\`display:none\`、零字号、背景同色字）与零宽字符，再用明确边界标签包裹为纯不可信数据；高敏流程采用「只读提取子代理（无写工具权限）+ 规划主代理」双上下文隔离（Dual-LLM / 能力流隔离思想），阻断不可信文本直接接触高危工具调用通道。
2. **MCP 最小权限与读写凭证拆分**：停止让 18 个工具共用一把高权限财务 Token 的做法。将 MCP Server 按只读检索与状态变更严格拆分，签发绑定当前 \`tenant_id\` 与 \`order_id\` 的短时域受限令牌，使模型即便被注入也无法跨单操作。
3. **代码层确定性策略网关（Policy Gateway）**：所有审批金额上限（如 ¥5,000）、收款账户必须归属原支付账户、敏感字段外发脱敏等规则，一律在 MCP 网关代码层硬编码校验，模型无权覆写。
4. **不可逆动作 HITL 人工审批中断与红队门禁**：命中高风险阈值或敏感状态变更时，工具调用自动挂起进入人工审批队列（Human-in-the-Loop），并建立覆盖隐形文本、多语言混淆的自动化注入红队评测集随每次发版回归。

在可观测性层面，生产多智能体必须把每一次轨迹（Trace）完整落盘：记录每一步的模型输入摘要、工具参数 JSON、网关策略判定结果（\`ALLOW / DENY / REQUIRE_HITL\`）、幂等键以及外部来源数据的污点标记（Taint Tag）。一旦某条工具参数（如退款账号或收款金额）的取值在污点溯源中直接来自外部不可信附件而未经系统订单库二次交叉比对，策略网关便应直接拒绝放行并触发安全告警。把「自然语言推理」关进「确定性数据流与权限沙箱」的笼子里，才是多智能体走出 Demo 阶段的底线工程。

---

## Agent 生产故障与防御手段对照表

| 典型生产故障 | 现场量化表征 | 常见无效修法 | 生产级硬工程治法 | 验收量化指标 |
| :--- | :--- | :--- | :--- | :--- |
| 长链复合失效 | 单步 94% → 10 步仅 53.9% | 继续堆长 Prompt 强调细心 | 确定性代码合步（压至 3–5 步）+ 阶段校验与有界重试 | 端到端完单率 ≥ 92% |
| 上下文腐烂 | 第 7 步后遗忘核心审批规则 | 盲目拉长窗口至 256K | 工具返回外存句柄化 + 结构化状态压缩 + 动态工具子集 | 长程规则遵从率 ≥ 99% |
| 间接提示注入 | 外部 HTML 诱骗越权退款 ¥48K | 在系统提示词中口头警告 | 剥离隐藏 DOM + 读写 MCP 权限拆分 + 网关代码硬校验 | 红队注入越权率 = 0% |
| 重试重复执行 | 超时重发引发重复退款/发信 | 仅依赖模型记忆「已执行」 | 事务级确定性 \`idempotency_key\` + 状态机原子锁 | 重复副作用事件 = 0 |

---

## MCP 确定性策略网关与幂等校验参考实现

\`\`\`python
import hashlib
from dataclasses import dataclass

@dataclass
class RefundRequest:
    tenant_id: str
    order_id: str
    amount_cny: float
    target_account: str
    origin_account: str

class MCPPolicyGateway:
    AUTO_LIMIT_CNY = 5000.0

    def __init__(self, executed_keys: set[str]):
        self.executed_keys = executed_keys

    def make_idempotency_key(self, req: RefundRequest) -> str:
        raw = f"{req.tenant_id}:{req.order_id}:{req.amount_cny:.2f}:refund"
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()[:24]

    def authorize_refund(self, req: RefundRequest, caller_scopes: set[str]) -> dict:
        if "finance:refund:write" not in caller_scopes:
            return {"decision": "DENY", "reason": "MISSING_SCOPED_CAPABILITY"}
        if req.target_account != req.origin_account:
            return {"decision": "DENY", "reason": "TARGET_ACCOUNT_MISMATCH"}
        if req.amount_cny <= 0:
            return {"decision": "DENY", "reason": "INVALID_AMOUNT"}

        idem_key = self.make_idempotency_key(req)
        if idem_key in self.executed_keys:
            return {"decision": "NOOP", "reason": "IDEMPOTENT_REPLAY", "key": idem_key}

        if req.amount_cny > self.AUTO_LIMIT_CNY:
            return {"decision": "REQUIRE_HITL", "reason": "EXCEEDS_AUTO_CEILING", "key": idem_key}

        self.executed_keys.add(idem_key)
        return {"decision": "ALLOW", "key": idem_key}
\`\`\`

想亲手在故障终端里复现 ¥48,000 注入取证与 10 步链路成功率核算，可进入 [Agent 上下文腐烂与间接提示注入排障沙盘](#/practice)，并结合 [面经 iv-27（上下文腐烂）](#/interviews?qid=iv-27)、[面经 iv-28（并发幂等编排）](#/interviews?qid=iv-28)、[面经 iv-43（MCP 安全沙箱）](#/interviews?qid=iv-43) 与 [模型基准雷达](#/benchmarks) 的工具调用能力排行做系统验收。`,
    },
    {
      slug: 'llm-tco-500m-tokens-routing-vs-self-hosting',
      category: 'engineering',
      pinned: false,
      title: '月 5 亿 Token 业务怎么算真账：闭源分级路由 vs 私有化开源的 12 个月 TCO 对比框架',
      subtitle: '以月耗 5 亿 Token、6:1 潮汐流量的 B2B SaaS 业务为例，核算三层路由与前缀缓存降本 84.3% 的过程及私有化成本。',
      author: '三七弦编辑部',
      published_at: '2026-12-01',
      updated_at: '2026-12-01',
      reading_minutes: 10,
      tags: ['TCO 核算', '模型路由', 'Prefix Caching', 'FinOps', '选型框架'],
      linked_arena: ['group-quant-dequant', 'paged-attention', 'radix-prefix-cache'],
      linked_interviews: ['iv-32', 'iv-36', 'iv-37'],
      body_md: `## 月耗 5 亿 Token 时如何核算部署成本

当企业 AI 产品月消耗跨过 5 亿 Tokens（4 亿输入 + 1 亿输出）且全量调用顶级闭源旗舰 API（设单价输入 ¥22/M、输出 ¥110/M）时，月账单会来到 ¥19,800（年支出 ¥237,600）。此时团队内部几乎必然出现一种提议：「5 亿 Token 已经不少了，不如云上包月租一组 2×H100 自建开源 70B FP8，既省钱又顺带解决客户 PII 数据合规」。

这种估算容易低估成本，因为它把「裸卡月租」当成了全部成本，却漏算了四笔决定性的工程与运维乘数：

1. **平均吞吐率极低与 6:1 潮汐闲置**：把月消耗 5 亿 Tokens 摊平到整月 30 天每秒，全月平均吐字速率仅为：

$$T_{avg} = (5 × 10^8) / (30 × 86,400) ≈ 192.9 tokens/s$$

且典型 B2B 工作日白天占 82% 流量、夜间与周末近乎归零（峰谷比 6:1）。一组 2×H100 跑 70B FP8 在批处理下轻松输出 2,000+ tokens/s，这意味着昂贵算力在绝大多数时间处于低于 10% 的空转状态。

2. **高可用（HA）双副本乘数**：生产级 B2B SLA 不允许单节点 OOM、驱动升级或机房抖动导致服务全灭，至少需要双活两套副本（$K_{HA} = 2$），GPU 租金直接翻倍。
3. **专职 GPU / 推理引擎 SRE 人力成本**：维护 vLLM / SGLang 升级、量化精度回归、显存碎片监控与凌晨告警，即便只折算 0.5 名资深工程师（0.5 FTE），每月人力隐性成本也在 ¥20,000 左右。
4. **12 个月模型换代与迁移折旧**：前沿开源底座每 3–4 个月就迭代一次，私有化团队需要持续投入压测、量化标定与灰度切换开销。

因此，私有化部署的 12 个月全口径总拥有成本（TCO）必须按下式核算：

$$TCO_{self,12m} = 12 · (N_{gpu} · P_{gpu,mo} · K_{HA} + C_{SRE} + C_{infra}) + C_{mig}$$

按云上单张 H100 时租 ¥22.5/h（月租 720 小时约 ¥16,200/卡）代入：单组 2×H100 无高可用裸机月租即达 ¥32,400，加上 0.5 FTE SRE ¥20,000 后月成本达 ¥52,400（年化 ¥628,800）；若补齐双副本 HA（4×H100）与监控网络杂费，年化总成本将攀升至 ¥1,017,600 以上——反而比原本最贵的闭源旗舰 API 贵出 2.6 至 4.3 倍。

---

## 优化方案：能力分层路由 + Prefix Caching

在急着自建机房之前，先审计业务内部的真实难度分布。绝大多数企业应用并非每条请求都需要旗舰级慢思考能力；在本样本 B2B 业务中，流量可清晰拆为三层：

- **轻量层（60% 流量，240M 输入 + 60M 输出）**：结构化 JSON 抽取、情感/工单意图分类与格式清洗。切至轻量模型（¥1.0/M 输入、¥4.0/M 输出），月费仅 \`240 × 1.0 + 60 × 4.0 = ¥480\`。
- **中档层（30% 流量，120M 输入 + 30M 输出）**：企业制度与客服 RAG 问答，使用中档主力模型（¥4.0/M 输入、¥12.0/M 输出）。由于每次调用头部均携带高度重复的系统指令与公共制度摘要，将静态内容置顶固定后实现 50% Prefix Cache 命中（命中读价按原价 2 折计 ¥0.8/M），有效输入单价直降 40%：

$$P_{in,eff} = 0.5 × 4.0 + 0.5 × 0.8 = 2.4$$

即每百万输入有效单价仅 ¥2.4/M，该层月费为 \`120 × 2.4 + 30 × 12.0 = ¥648\`。

- **旗舰层（10% 流量，40M 输入 + 10M 输出）**：复杂合同条款对比、多步推理与高价值草拟，保留顶级闭源旗舰（¥22/M 输入、¥110/M 输出），月费为 \`40 × 22 + 10 × 110 = ¥1,980\`。

三层路由叠加前缀缓存后，月度总推理账单从 ¥19,800 骤降至 **¥3,108/月（12 个月 ¥37,296）**，降本幅度高达 **84.3%**，比云上租卡自建低出 16 至 27 倍，且几乎零 GPU 运维负担。

---

## 四套架构 12 个月 TCO 精算对比表（月 5 亿 Token 口径）

| 架构方案 | GPU 与云资源月费 | SRE 与运维月费 | 推理 API 月费 | 12 个月总 TCO | 相对基线变化 | 适用前提 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 方案 A：全量顶级闭源 API（基线） | ¥0 | ¥0 | ¥19,800 | ¥237,600 | 基准（100%） | 早期 MVP 快速验证 |
| 方案 B：三层能力路由 + Prefix Cache | ¥600（网关） | ¥0（复用后端） | ¥3,108 | ¥44,496 | −81.3%（纯 API −84.3%） | 绝大多数月 5 亿级 B2B 业务 |
| 方案 C：云上 2×H100 私有化 70B（无 HA） | ¥32,400 | ¥20,000 | ¥0 | ¥628,800 | +164.6% | 存在单点宕机风险，不推荐 |
| 方案 D：云上 4×H100 双活 HA + 监控 | ¥66,800 | ¥20,000 | ¥0 | ¥1,041,600 | +338.4% | 仅涉密离线或超高吞吐场景 |

---

## 私有化真正的盈亏平衡点与 PII 合规解耦

那么，开源模型私有化部署到底在什么规模下才真正划算？把自建的月度固定成本 $C_{fixed,mo}$（卡租/折旧 + HA + SRE + 基础设施）与分级 API 综合百万 Token 均价 $P_{api,blend}$ 放在一起，可以解出盈亏平衡月吞吐量 $V_{BE}$（单位：百万 Tokens）：

$$V_{BE} = (C_{fixed,mo} − C_{gw,mo}) / (P_{api,blend} − c_{var,self})$$

若企业对标的是「中档 RAG 级能力（综合均价约 ¥10–15/M）」且采用自购或长约折旧卡型（双活月均摊约 ¥45,000–60,000），**非涉密业务的 70B 级自建盈亏拐点通常落在每月 30 亿至 50 亿 Tokens 以上**，并且要求流量曲线相对平稳（例如含大量夜间离线批处理任务填谷）。

至于研发常提的「为了客户 PII 合规必须买卡」，在 90% 的商业场景中属于过度架构。更轻量的合规解耦方案是：**本地部署可逆 PII 脱敏网关（在出网前将姓名、手机号、身份证、银行账号替换为确定性占位符，回包再还原）+ 与主流云厂商签署企业级零数据留存协议（ZDR / DPA）**。只有军工、政务内网或强监管核心金融账务等物理断网场景，私有化算力才属于刚性前提。

---

## 自购折旧、低比特量化与分级路由的灰度切流实践

在跨年度预算评审里，工程负责人还常被追问两个衍生问题：**「如果改为一次性买断服务器按 36 个月折旧，或者对 70B 开源模型做 W4A16 量化塞进单卡，盈亏平衡点会不会提前？」**

先算硬账：一台配 8×H20 或 4×H100 级别的自购服务器加上 IDC 机柜电费、万兆冗余带宽与维保，按 36 个月直线折旧摊到单月硬件成本确实能比云上按需包月便宜 35%–45%；配合 W4A16 或 FP8 细粒度分组量化，70B 权重显存由 140 GB 压至 35–70 GB，单副本所需卡数可减半，同时释放出可观的显存空间回流给 PagedAttention KV 池。即便如此，双活高可用部署与至少 0.5 FTE 专职 GPU SRE 的月度刚性人力开销依然存在，全口径月度固定成本仍落在 ¥35,000–55,000 区间。因此自购加量化确实能把盈亏平衡点从月 50 亿 Token 向前平移至 **20 亿–30 亿 Tokens/月**，但在 5 亿 Token 级别下依然远不如三层路由 API 划算。

至于如何把存量全旗舰 API 安全切换为三层分级路由而不引起线上质量投诉，建议遵循四步灰度协议：

1. **离线标注与路由器校准**：从最近 30 天线上真实日志中分层抽样 800–1,000 条请求，用离线专家或旗舰模型跑出黄金输出，训练或配置轻量意图分类器（规则 + 轻量模型，延迟 < 25 毫秒）划分轻/中/重三档流量。
2. **级联降级兜底（Cascading Fallback）**：先由轻量模型尝试执行结构化抽取，一旦输出未通过 JSON Schema 校验、关键字段置信度偏低或触发业务规则冲突，网关在同一次请求内自动升级重跑中档或旗舰模型，用极少重试比例守住质量底线。
3. **1%–2% 影子流量持续盲评**：上线后保持固定比例请求双发至旗舰模型做离线异步打分，监测轻量层与中档层是否因业务分布漂移或供应商静默升级出现精度下滑。
4. **租户级 Token 熔断与异常循环拦截**：在网关层为每个租户配置分钟级与日级预算硬上限，防止异常 Agent 死循环在一小时内烧光全月预算。

---

## 12 个月 TCO 与盈亏平衡测算脚本

\`\`\`python
def compare_12m_tco(
    monthly_in_m: float = 400.0,
    monthly_out_m: float = 100.0,
    ha_gpu_monthly_cny: float = 64800.0,
    sre_monthly_cny: float = 20000.0,
    prefix_hit_rate: float = 0.50,
) -> dict:
    # 1. 全量旗舰 API
    flagship_mo = monthly_in_m * 22.0 + monthly_out_m * 110.0
    # 2. 三层路由 (60% 轻 / 30% 中档+缓存 / 10% 旗舰) + 网关 ¥600
    light_mo = (monthly_in_m * 0.60) * 1.0 + (monthly_out_m * 0.60) * 4.0
    eff_rag_in = (1.0 - prefix_hit_rate) * 4.0 + prefix_hit_rate * 0.8
    mid_mo = (monthly_in_m * 0.30) * eff_rag_in + (monthly_out_m * 0.30) * 12.0
    hard_mo = (monthly_in_m * 0.10) * 22.0 + (monthly_out_m * 0.10) * 110.0
    routed_api_mo = light_mo + mid_mo + hard_mo
    routed_total_mo = routed_api_mo + 600.0

    # 3. 私有化 HA 全口径与盈亏平衡月 Token 量 (百万)
    self_mo = ha_gpu_monthly_cny + sre_monthly_cny + 2000.0
    blended_per_m = routed_api_mo / (monthly_in_m + monthly_out_m)
    breakeven_m_tokens = (self_mo - 600.0) / max(blended_per_m, 1e-6)
    return {
        "flagship_12m_cny": round(flagship_mo * 12, 2),
        "routed_12m_cny": round(routed_total_mo * 12, 2),
        "self_ha_12m_cny": round(self_mo * 12, 2),
        "api_savings_pct": round((1.0 - routed_api_mo / flagship_mo) * 100, 1),
        "breakeven_billion_tokens_per_mo": round(breakeven_m_tokens / 1000.0, 2),
    }
\`\`\`

> **FinOps 上线护栏**：成熟团队不只盯「每百万 Token 单价」，更核心的指标是**单次有效任务成本（Cost per Successful Task）**——廉价模型若因格式错乱触发三次重试，真实成本反而不如一次通过的中档模型。同时应为路由每层配置异构厂商主备切换、1%–2% 影子流量持续盲评以及租户级分钟熔断。想在完整决策沙盘里亲自核算前缀缓存收益并拍板方案，可前往 [月 5 亿 Token TCO 决断沙盘](#/practice)，配合 [显存与卡型计算器](#/labs?tab=vram)、[模型基准与性价比雷达](#/benchmarks) 以及 [面经 iv-32（TCO 盈亏平衡）](#/interviews?qid=iv-32)、[面经 iv-36（主流 GPU 选型）](#/interviews?qid=iv-36) 深化测算；当业务真正迈过私有化拐点时，则可通过 [W4/FP8 分组量化](#/arena/group-quant-dequant) 与 [PagedAttention 页表管理](#/arena/paged-attention) 压榨单卡有效吞吐。`,
    },
    {
      slug: 'llm-architecture-landscape-2026-dense-moe-mla-hybrid',
      category: 'engineering',
      pinned: false,
      title: '2026 大模型架构路线分化横评：Dense、细粒度 MoE、MLA 与混合线性注意力（Gated DeltaNet / NSA）',
      subtitle: '针对 128K 至 1M 长上下文，比较四条技术路线的显存、RDMA 传输、信息容量与部署取舍。',
      author: '三七弦编辑部',
      published_at: '2026-11-30',
      updated_at: '2026-11-30',
      reading_minutes: 12,
      tags: ['架构横评', 'Dense', '细粒度 MoE', 'MLA', 'Gated DeltaNet', 'NSA'],
      linked_arena: ['mla-absorb', 'moe-topk-router', 'paged-attention'],
      linked_interviews: ['iv-04', 'iv-18', 'iv-41'],
      body_md: `## 2026 年的模型架构为何分化

2023 至 2024 年间，开源大模型几乎高度收敛到单一模板：Pre-RMSNorm + SwiGLU + RoPE + GQA 稠密解码器。但进入 2026 年，随着推理模型动辄产出数万词元思维链、代码库与多模态上下文迈向 128K–1M 区间，传统全注意力稠密架构同时撞上了三堵物理高墙：

1. **HBM 显存容量墙**：64 层 GQA-8 在 1M 上下文下仅单条请求 KV Cache 就达 256 GiB，单机并发几乎归零。
2. **Decode 显存带宽墙**：每吐出一个词元必须扫过全量历史 KV 与激活权重，长上下文下吞吐断崖式塌陷。
3. **Prefill $O(S^2)$ 算力与 PD 分离 RDMA 传输墙**：Prefill 与 Decode 分离部署时，400 Gbps RDMA 搬运 128K GQA-8 缓存需耗时 687.2 毫秒，直接击穿交互首字预算。

为了绕开这三堵墙，2026 年前沿开源与闭源实验室明显分化为四条主干架构路线。下面结合三七弦 · 大模型展廊架构库中的核验配置逐一横评。

---

## 路线一：精调稠密主干与局部/全局交错（Dense + QK-Norm / SWA）

稠密架构并未退场，而是收缩并深耕 35B 以下的端侧、单机低延迟与高吞吐微调市场。代表样本呈现两种精细演进：

- **纯 GQA + 稳定性加固**：如 [Qwen3-32B](#/kb/qwen3-32b)（64 层稠密栈，隐藏维 5,120，64 Q 头共享 8 KV 头，保留 QK-Norm 锁死深层注意力 logits 尺度）。
- **大比例滑动窗口 + 全局交错**：如 [Gemma-4-31B](#/kb/gemma-4-31b)（60 层中 50 层为滑动窗口局部注意力、仅 10 层为全局注意力，且全局层 K/V 采用统一投影），在 5:1 交错配比下显著压低长窗口 KV 增量。

**适用边界**：在 1B–32B 单卡或双卡部署区间，稠密模型没有任何跨卡 All-to-All 通信开销，也无需处理稀疏专家路由不均；一旦参数规模跨过 70B 并要求低单字推理成本，稠密路径的 FLOPs 与 HBM 权重搬运量便迅速失去性价比。

---

## 路线二：超细粒度稀疏 MoE + 共享专家 + 无辅助损失均衡

稀疏专家混合（MoE）已从早期的 8 选 2 粗粒度全面演化为 128 至 512 专家的**超细粒度稀疏架构**，并普遍引入常驻共享专家（Shared Expert）承接高频通用知识：

- [Qwen3-235B-A22B](#/kb/qwen3-235b-a22b)：94 层 GQA（64Q / 4KV），128 个路由专家每词元选 8。
- [Kimi K2](#/kb/kimi-k2)：61 层 MLA（64 头），384 个路由专家选 8 + 1 共享专家。
- [Llama-4-Maverick](#/kb/llama-4-maverick)：48 层分块与全局 GQA 交错（全局层采用 NoPE 无位置旋转），128 路由专家选 1 + 1 共享专家。
- [Qwen3.5-397B](#/kb/qwen3-5-397b)：将专家池进一步拉至 512 个（选 10 + 1 共享专家），总参近四千亿而单词元激活比例极低。

训练侧已普遍用 DeepSeek 开创的**无辅助损失动态偏置均衡**取代传统辅助均衡损失（只微调路由选通偏置、不污染门控权重与语言建模梯度）。但部署侧存在一个常被低估的物理陷阱——**MoE 高并发激活参数膨胀**：单并发时每个词元只激活约 3%–10% 权重；当批大小 $B$ 升至数十上百时，同一批次内不同请求会命中几乎全部 $N_{routed}$ 个专家，整步 Decode 仍须把近乎全量专家权重从 HBM 读入片上，算力优势依赖大规模专家并行（EP）配合冗余专家负载均衡（EPLB，将 256 逻辑专家映射至 288–320 物理槽吸收热点）才能真正兑现。详见 [MoE 深度机理专题](#/deep/moe)。

---

## 路线三：MLA 低秩压缩 + 原生/动态稀疏注意力（NSA / DSA）

MLA（Multi-Head Latent Attention）通过 512 维联合低秩潜向量加 64 维共享解耦 RoPE，将 KV 显存相对标准 MHA 压降 98% 以上。然而在 1M 超长上下文下，即便每词元仅存 576 维，64 层全序列扫一遍仍需读取 72 GiB。因此 2026 年的进阶演进是将 **MLA 压缩** 与 **硬件对齐动态稀疏选择（NSA / DSA）** 深度结合：

- **NSA（Native Sparse Attention）**：从预训练阶段端到端可微训练三条并行注意力通路（粗粒度块压缩、Top-k 关键块选择、局部滑动窗口），按 GPU Tensor Core 块尺寸对齐访存，避免传统推理期稀疏剪枝掉点。
- **MLA + DSA（动态稀疏索引）**：以 [DeepSeek-V3.2](#/kb/deepseek-v3-2)（61 层 128 头 MLA + Top-2048 稀疏候选筛选）和 [GLM-5-744B](#/kb/glm-5-744b)（78 层 64 头 MLA + Top-2048 索引）为代表，轻量闪电索引器为当前查询仅筛出 $k = 2048$ 个最相关历史潜向量参与精细注意力计算，将每步复杂度由 $O(S)$ 压至 $O(k)$。在 1M 上下文归一化 64 层口径下，单步 Decode 实际读取的 KV 体积从 72 GiB 骤降至 **144 MiB**，较传统 GQA-8（256 GiB）压降超过 **512 倍**。

---

## 路线四：3:1 混合线性注意力（Gated DeltaNet / KDA + 全注意力）

第四条路线直接挑战自注意力 $O(S)$ 缓存增长的本质。早期线性注意力把状态写为纯累加外积矩阵 $S_t = S_{t-1} + v_t k_t^T$，新旧键值不断叠加却无法定向擦除，导致长文回忆严重串扰。**Gated DeltaNet** 引入门控遗忘因子 $α_t ∈ (0, 1)$ 与 Delta 误差修正法则（令 $||k_t||_2 = 1$）：

$$S_t = α_t (I − β_t k_t k_t^T) S_{t-1} + β_t v_t k_t^T = α_t S_{t-1} + β_t (v_t − α_t S_{t-1} k_t) k_t^T$$

直觉极清晰：每步先从衰减后的旧状态 $α_t S_{t-1}$ 中读出键 $k_t$ 当前对应的旧值，只把「目标值 $v_t$ 与旧读出值之间的残差」按学习率 $β_t$ 写回固定大小的矩阵 $S_t ∈ ℝ^{d_v × d_k}$。无论上下文拉长到 128K 还是 1M，单层状态显存恒为 $O(d_k d_v)$，且训练期借助 Chunkwise WY 变换实现高效张量核心并行。

但线性注意力受制于硬性的**信息论秩上限**：矩阵 $S_t$ 最多只能无损保存不超过 $Rank(S_t) ≤ min(d_k, d_v) = 128$ 条正交键值记录，纯线性模型在百万词元中精确复述单条随机编号（Needle-in-a-Haystack）时必然触顶。而在训练效率侧，Gated DeltaNet 之所以能大规模落地而没有退化回早期 RNN 的串行慢训练，关键在于 **Chunkwise WY 并行化**：把长序列切分为固定大小（如 $C = 64$）的分块，块内利用 Householder 变换的 WY 紧凑表示把逐词元递推改写为稠密矩阵乘（GEMM），充分压满 GPU Tensor Core，仅在块与块之间串行传递紧凑状态 $S_t$。

2026 年的工程共识是 **3:1 混合交错架构**——用 75% 的线性递推层承担长距语言压缩，配 25% 的全注意力层负责跨文档精确检索：

- [Qwen3-Next-80B-A3B](#/kb/qwen3-next-80b-a3b)（36 层 Gated DeltaNet + 12 层门控注意力，512 专家选 10+1）与 [Qwen3.5-397B](#/kb/qwen3-5-397b)（45 层 DeltaNet + 15 层门控注意力）。
- [Kimi-Linear-48B-A3B](#/kb/kimi-linear-48b-a3b)（20 层带短卷积的 Kimi Delta Attention + 7 层无位置旋转 NoPE MLA，256 专家选 8+1）。

---

## 系统层视角：为什么架构压缩决定 PD 分离成败

不同注意力路线影响单卡显存占用，也直接决定超大规模集群能否实现 **Prefill-Decode（PD）分离部署**。混布模式下，一条 128K 长输入预填充会卡死同机数十条正在生成的短请求（队头阻塞 $ΔT_{HOL}$）；把 Prefill 集群与 Decode 集群物理拆分后，代价是每次预填充完成都必须通过 RDMA 网络把整条序列的 KV Cache 与线性状态搬运至解码节点。PD 分离成立的硬性物理不等式为：

$$T_{transfer} = Bytes_{KV} / BW_{RDMA} ≪ ΔT_{HOL}$$

在 400 Gbps（有效净吞吐约 46.6 GiB/s）高速互联下，64 层传统 GQA-8 在 128K 长度下搬运 32.00 GiB 缓存需要 **687.2 毫秒**，几乎吃掉整条请求的首字延迟预算；而切换至全层 MLA（9.00 GiB）或 3:1 混合 Gated DeltaNet（8.02 GiB）后，同规格 RDMA 传输时间瞬间压至 **193.3 毫秒**与 **172.3 毫秒**，配合逐层异步流水线发送即可把网络开销完全掩盖在首字计算背后。这也是 2026 年大模型架构创新与推理系统工程深度合流的根本原因。

---

## 2026 四大注意力架构路线量化横评（64 层统一口径）

| 注意力架构范式 | 128K KV+状态 | 1M KV+状态 | 128K PD 传输 (400G) | 1M 单步 Decode 读 | 精确长距回忆 | 2026 代表开源架构 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 全注意力 GQA-8 | 32.00 GiB | 256.00 GiB | 687.2 ms | 256.0 GiB（带宽崩盘） | 极高 | [Qwen3-32B](#/kb/qwen3-32b) / Llama-3.3 |
| 全层 MLA（512+64 维） | 9.00 GiB | 72.00 GiB | 193.3 ms | 72.0 GiB（降 71.9%） | 极高 | [Kimi K2](#/kb/kimi-k2) / DeepSeek-V3 |
| 3:1 混合 Gated DeltaNet | 8.02 GiB | 64.02 GiB | 172.3 ms | 64.0 GiB（75% 层 $O(1)$） | 高（25% 全层兜底） | [Qwen3-Next](#/kb/qwen3-next-80b-a3b) / [Qwen3.5](#/kb/qwen3-5-397b) / [Kimi-Linear](#/kb/kimi-linear-48b-a3b) |
| MLA + DSA 动态稀疏（2K） | 9.00 GiB | 72.00 GiB | 193.3 ms | 144 MiB（降 512×） | 极高（索引器筛选） | [DeepSeek-V3.2](#/kb/deepseek-v3-2) / [GLM-5-744B](#/kb/glm-5-744b) |

---

## Gated DeltaNet 递推与 DSA 稀疏选块核心对比代码

\`\`\`python
import torch
import torch.nn.functional as F

def gated_deltanet_step(q, k, v, alpha, beta, state):
    # q/k: [B, H, D_k], v: [B, H, D_v], state: [B, H, D_v, D_k]
    k_unit = F.normalize(k, p=2, dim=-1)
    decayed = alpha[..., None, None] * state
    # 读出键 k 对应旧值，仅将修正残差按 beta 写回固定大小状态矩阵
    v_pred = torch.einsum("bhvk,bhk->bhv", decayed, k_unit)
    delta = beta[..., None] * (v - v_pred)
    new_state = decayed + torch.einsum("bhv,bhk->bhvk", delta, k_unit)
    out = torch.einsum("bhvk,bhk->bhv", new_state, q)
    return out, new_state

def dsa_topk_gather(q_abs, c_kv, index_scores, top_k: int = 2048):
    # q_abs: [B, H, 1, D_c], c_kv: [B, S, D_c], index_scores: [B, S]
    k_eff = min(top_k, c_kv.shape[1])
    _, idx = torch.topk(index_scores, k=k_eff, dim=-1)                   # [B, k_eff]
    gather_idx = idx.unsqueeze(-1).expand(-1, -1, c_kv.shape[-1])
    sel_kv = torch.gather(c_kv, dim=1, index=gather_idx)                 # [B, k_eff, D_c]
    logits = torch.einsum("bhqc,bkc->bhqk", q_abs, sel_kv)
    return torch.softmax(logits, dim=-1), sel_kv
\`\`\`

## 工程选型收口原则

2026 年的架构选型不再是追逐名词，而是把业务约束映射回物理瓶颈：

1. **端侧、单卡或高频率全参微调（≤ 32B）**：首选精调 Dense 或滑动窗口交错架构（Qwen3-32B / Gemma-4-31B），运维简单且延迟可预期。
2. **中大规模通用高吞吐服务（80B–400B、长文多轮并发）**：优先考察 3:1 混合线性 + 细粒度 MoE（Qwen3-Next / Qwen3.5 / Kimi-Linear），兼顾超低 128K PD 传输延迟与高吞吐。
3. **旗舰级超长上下文精确检索与重度推理（500B+ / 1M 上下文）**：首选 MLA + DSA 动态稀疏（DeepSeek-V3.2 / GLM-5），以百兆级单步 Decode KV 读取守住精确回忆与首字体验。

想继续拆解 Chunkwise WY 并行、400 Gbps PD 分离不等式与千亿 MoE 大 EP 冗余均衡，可前往 [混合线性 / DSA 与 PD 分离深度专题](#/deep/hybrid-pd)、[MLA 深度推导专题](#/deep/mla) 与 [312 模型基准雷达](#/benchmarks)，并通过 [MLA 矩阵吸收](#/arena/mla-absorb)、[Sparse MoE 路由](#/arena/moe-topk-router) 与 [PagedAttention 页表](#/arena/paged-attention) 三道手撕题巩固底层实现。`,
    },
  ];

  root.SQX_BLOG_DATA = {
    version: '2.0.0',
    CATEGORIES,
    CATEGORY_MAP,
    ARENA_CATALOG,
    INTERVIEW_CATALOG,
    SEED_POSTS,
  };
})(window);
