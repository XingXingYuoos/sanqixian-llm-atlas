# LLM 核心公式与双语术语速查表（Sanqixian Reference）

> 摘录自「三七弦 · 大模型图鉴」核验知识库（在线交互实验与完整矢量图谱见 [sanqixian.com](https://sanqixian.com)）。数据采用 **CC BY-NC-SA 4.0** 协议，允许学习研究与署名分享，禁止未经授权的商业搬运。

## 一、10 张核心机制标准公式卡

### EQ. 01 · 缩放点积自注意力（架构核心）

```text
Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k + M ) · V
```

- **`Q, K, V`**：由输入隐状态分别线性投影得到的查询、键、值矩阵
- **`√d_k`**：单头维度开方缩放因子，防止维度较大时点积方差暴涨导致 softmax 梯度饱和
- **`M`**：因果上三角掩码矩阵（未来位置为 −∞，历史与当前位置为 0）

> **工程直觉**：时间与显存复杂度随序列长度 N 呈 O(N²) 增长，这正是 FlashAttention、GQA/MLA 与混合线性注意力攻关的根本出发点。

### EQ. 02 · 标准 GQA / MHA 单 Token KV 缓存字节数（显存算账）

```text
Bytes_KV / token = 2 × L × n_kv × d_head × b_dtype
```

- **`2`**：同时缓存 Key 与 Value 两个张量
- **`L`**：采用标准注意力的 Transformer 层数
- **`n_kv × d_head`**：每层 KV 头数乘单头维度（MHA 时 n_kv = n_q；GQA 时显著缩小）
- **`b_dtype`**：每元素字节数（BF16/FP16 为 2 字节，FP8/INT8 为 1 字节）

> **工程直觉**：总 KV 显存 = 单 Token 字节数 × 上下文长度 S × 并发批大小 B。用 128K 上下文与 32 并发一乘，就能立刻看出是否撑爆单卡 80 GB 显存。

### EQ. 03 · DeepSeek MLA 单 Token 压缩缓存字节数（注意力压缩）

```text
Bytes_MLA / token = L × (d_c + d_rope) × b_dtype
```

- **`d_c`**：低秩联合压缩潜向量维度（DeepSeek-V2/V3 中为 512）
- **`d_rope`**：解耦携带旋转位置编码的共享键维度（DeepSeek-V2/V3 中为 64）
- **`L, b_dtype`**：网络层数与缓存精度字节数（无需再乘 2 或注意力头数）

> **工程直觉**：因为 K 与 V 共享同一压缩潜向量 c_KV，单 token 缓存与注意力头数彻底解耦，在 DeepSeek-V3（61 层 BF16）下仅约 68.6 KiB/token。

### EQ. 04 · Transformer 稠密模型预训练算力近似与 Chinchilla 比例（规模定律）

```text
C ≈ 6 · N · D     |     D_opt ≈ 20 · N
```

- **`C`**：预训练总浮点运算量（FLOPs），前向约 2ND，反向约 4ND
- **`N`**：非嵌入激活参数量（MoE 模型按每 token 激活参数计）
- **`D`**：预训练阶段消耗的总词元数（Tokens）

> **工程直觉**：给定算力预算，Chinchilla 约按 20 token/参数分配可获最低训练损失；但生产小模型（如 7B–32B）为压低线上推理费用，通常会过训练至 100–500+ token/参数。

### EQ. 05 · 带温度缩放的采样概率分布（解码采样）

```text
P(y_i) = exp(z_i / T) / Σ_j exp(z_j / T)
```

- **`z_i`**：语言模型输出头对词表中第 i 个候选词元给出的未归一化对数几率（Logit）
- **`T`**：温度超参数（T → 0 退化为贪心选最大值；T = 1 保持原始分布；T > 1 拉平概率）

> **工程直觉**：温度只重塑相对差距、不改变词元排序；配合 Top-p（保留累积概率恰超 p 的最小前缀集合）即可在保持创意的同时砍掉长尾低质词。

### EQ. 06 · RoPE 旋转位置编码相对位置不变性（位置编码）

```text
(R_m · q)ᵀ (R_n · k) = qᵀ · R_{n − m} · k
```

- **`R_m, R_n`**：作用在位置 m 与 n 上的分块二维正交旋转矩阵，频率按 θ_i = base^(−2i/d) 递减
- **`n − m`**：两个词元之间的相对位置偏移量

> **工程直觉**：不同维度的旋转周期构成类似时钟「秒针到时针」的多尺度标尺；扩展超长上下文时，YaRN 等方法本质是调大旋转基底或分频插值。

### EQ. 07 · LoRA 低秩旁路微调与零开销推理合并（参数高效微调）

```text
h = W_0 x + (α / r) · B A x     (A ∈ ℝ^{r×d}, B ∈ ℝ^{k×r}, r ≪ min(d, k))
```

- **`W_0`**：完全冻结的预训练原始权重矩阵
- **`A, B`**：可训练低秩分解矩阵，通常 A 高斯初始化、B 全零初始化保证起点恒等
- **`r, α`**：低秩维数（常取 8–64）与缩放系数

> **工程直觉**：训练时仅需为极少量参数保存优化器状态（省下 60%–80% 显存）；上线前直接把 (α/r)BA 加回 W_0，推理零额外延迟。

### EQ. 08 · 直接偏好优化（DPO）目标函数（对齐优化）

```text
L_DPO = − E[ log σ( β log(π_θ(y_w|x)/π_ref(y_w|x)) − β log(π_θ(y_l|x)/π_ref(y_l|x)) ) ]
```

- **`y_w, y_l`**：同一提示 x 下的人类偏好胜出回答（chosen）与落败回答（rejected）
- **`π_θ, π_ref`**：待优化策略模型与冻结参考基线模型
- **`β`**：控制偏离参考模型 KL 惩罚强度的温度系数（常取 0.1–0.5）

> **工程直觉**：本质是增大「好回答相对参考模型的对数几率提升」与「坏回答相对提升」之差，无需训练独立奖励网络即可实现稳定偏好对齐。

### EQ. 09 · GRPO 组内相对优势估计（推理强化学习）

```text
A_i = ( r_i − mean({r_1,…,r_G}) ) / ( std({r_1,…,r_G}) + ε )
```

- **`G`**：针对同一道题并行采样出的候选完整轨迹组大小（如 8–64 条）
- **`r_i`**：第 i 条轨迹由判题器/格式校验器给出的标量奖励
- **`A_i`**：该轨迹的标准化组内相对优势，直接用于裁剪策略梯度更新

> **工程直觉**：当一组回答全对或全错时方差为零、梯度自动退火，避免了价值网络估计失真，也解释了为何 GRPO 依赖难度适中的「可区分题池」。

### EQ. 10 · Decode 单步理论延迟下界（显存带宽视角）（推理性能）

```text
TPOT_min ≈ ( Bytes_ActiveWeights + Bytes_TotalKV ) / BW_HBM
```

- **`Bytes_ActiveWeights`**：单步解码需从显存读入的激活权重字节数（MoE 仅计实际激活的专家子集）
- **`Bytes_TotalKV`**：当前批内所有并发请求的历史 KV 缓存总字节数
- **`BW_HBM`**：显卡高带宽显存的有效实测带宽（如 H100 SXM 理论 3.35 TB/s，实测约 2.2–2.6 TB/s）

> **工程直觉**：这是推理工程师做性能诊断的第一条尺子：若单步延迟逼近该下界，优化方向不是换更快算子，而是减量化比特、压缩 KV 或引入投机解码。

---

## 二、32 词条大模型中英双语核心术语词典

### 架构与注意力

| 术语 | 英文 | 核心定义 | 工程直觉 |
|---|---|---|---|
| **词元与 BPE 分词** | `Token / Byte-Pair Encoding` | 将原始文本按高频字节/子词合并规则切分为离散整数编号的过程，是大模型读写与计费的最小原子单元。 | 英文高频词通常占 1 个 token，中文常见字在多语种词表下通常占 1–2 个 token，词表越偏重英文则中文同等篇幅耗费越多窗口。 |
| **自注意力与因果掩码** | `Causal Self-Attention` | 计算序列中每个位置与所有历史位置的相关性权重，并用上三角负无穷掩码禁止模型偷看未来词元。 | 训练时可把整篇长文一次并行算完，推理生成时则只看已输出的前文逐字续写。 |
| **旋转位置编码** | `RoPE (Rotary Position Embedding)` | 在复平面内按位置索引旋转 Query 与 Key 向量，使两者点积自然编码相对位置差。 | 相比直接加绝对位置向量，RoPE 更利于通过频率插值（如 YaRN）扩展至百万级长上下文。 |
| **分组查询注意力** | `GQA (Grouped-Query Attention)` | 让多个 Query 头共享同一组 Key/Value 头，在多头注意力（MHA）与单键值头（MQA）间取得折中。 | 典型如 64 个 Q 头配 8 个 KV 头，即可将单 token KV 显存直接压低至原来的 1/8。 |
| **多头潜在注意力** | `MLA (Multi-Head Latent Attention)` | 先将每步的 Key/Value 联合低秩压缩为极小潜向量缓存，计算注意力时再经矩阵吸收还原。 | 解耦了注意力表达头数与 KV 显存开销，在 DeepSeek-V2/V3 中压掉超过 90% 缓存占用。 |
| **混合线性注意力** | `Hybrid Linear / SSM Attention` | 把大部分网络层替换为固定状态大小的线性注意力或状态空间层（如 Gated DeltaNet / Mamba-2），仅隔数层保留全注意力。 | 线性层不累积随长度增长的 KV 缓存，少数全注意力层负责守住精确回查能力。 |
| **稀疏混合专家** | `Sparse MoE (Mixture of Experts)` | 将单一庞大前馈网络拆分为数十至数百个专家子网，路由器为每个 token 仅挑出少量专家参与计算。 | 解耦了「总参数知识容量」与「单步计算量」，但部署时仍须把全部专家权重装入显存。 |
| **RMSNorm 与 SwiGLU** | `Root Mean Square Norm / SwiGLU FFN` | 现代解码器标配的归一化与门控前馈激活组合，省略均值中心化并用门控逐元素相乘增强非线性表达。 | 几乎所有 Llama、Qwen、DeepSeek 与 Gemma 开放权重均以 Pre-RMSNorm + SwiGLU 为主干积木。 |

### 训练与微调

| 术语 | 英文 | 核心定义 | 工程直觉 |
|---|---|---|---|
| **规模定律** | `Scaling Laws (Kaplan / Chinchilla)` | 描述预训练交叉熵损失随模型参数量 N、数据词元量 D 与总算力 C 呈平滑幂律下降的经验规律。 | Chinchilla 给出训练算力最优比约 20 token/参数；为省推理成本，现代小模型常故意过训练至数百 token/参数。 |
| **多词元预测** | `MTP (Multi-Token Prediction)` | 训练时在每一步不仅预测紧邻的下一个 token，还串联轻量预测头同时预测未来第 2、第 3 个 token。 | 既给主干提供更密集的训练监督信号，又可在推理阶段直接复用预测头执行投机解码提速。 |
| **FP8 混合精度训练** | `FP8 Mixed-Precision Training` | 在矩阵乘累加环节引入 8 比特浮点表示，配合细粒度分块缩放与高精度主权重累加来控制数值下溢。 | 将计算吞吐翻倍并压低激活显存，但须精细处理离群激活值以防训练发散。 |
| **低秩适配微调** | `LoRA / QLoRA` | 冻结原权重矩阵 W，仅学习低秩增量 ΔW = B·A；QLoRA 进一步把冻结底座量化至 4-bit NF4。 | 单张消费级或单卡 80GB 显卡即可微调数十亿至七百亿模型，且合并后不增加推理延迟。 |
| **有监督微调与灾难性遗忘** | `SFT & Catastrophic Forgetting` | 用高质量指令-回答对调整预训练基座的过程；若领域数据过窄或步数过大，会冲刷原有通用能力。 | SFT 擅长教会模型「如何按格式作答」，但不适合拿来高频灌输实时变动的新闻事实。 |

### 对齐与推理

| 术语 | 英文 | 核心定义 | 工程直觉 |
|---|---|---|---|
| **人类反馈强化学习** | `RLHF (Reinforcement Learning from Human Feedback)` | 收集人类偏好排序训练奖励模型，再用策略梯度算法引导模型生成更符合人类意图的回复。 | 把「只管流畅续写」的基座模型雕琢成「遵循指令、诚实且拒绝有害请求」的对话助手。 |
| **直接偏好优化** | `DPO (Direct Preference Optimization)` | 跳过显式奖励模型与在线采样，直接用成对好/坏样本的似然比优化策略模型。 | 实现简单、显存友好，但在离线静态数据上容易受分布偏移限制，常与在线迭代结合。 |
| **组相对策略优化** | `GRPO (Group Relative Policy Optimization)` | 对同一问题采样一组输出，直接以组内奖励均值与标准差归一化计算相对优势，砍掉庞大价值模型。 | 大幅释放大规模强化学习显存，成为可验证推理任务训练的核心引擎。 |
| **可验证奖励强化学习** | `RLVR (RL with Verifiable Rewards)` | 围绕数学判题器、代码单元测试等客观程序化验收信号而非主观打分开展强化学习。 | 消除人类奖励模型易被钻空子（Reward Hacking）的顽疾，催生模型自发检验与回溯能力。 |
| **测试时算力扩展** | `Test-Time Compute Scaling` | 不再只靠扩大训练参数，而是允许模型在作答阶段投入更长思维链与多次验证换取更高准确率。 | 用「多想 30 秒」替代「把模型再扩大十倍」，彻底改变了难题求解的性价比曲线。 |

### 部署与显存

| 术语 | 英文 | 核心定义 | 工程直觉 |
|---|---|---|---|
| **键值缓存** | `KV Cache` | 自回归解码过程中缓存在显存里的历史所有层 Key 与 Value 向量，避免每吐一个字都重算前文。 | 随层数、KV 头数、上下文长度与并发批大小线性暴涨，是长上下文高并发部署的第一显存杀手。 |
| **预填充与解码阶段** | `Prefill vs Decode` | 一次生成请求的两个截然不同物理阶段：Prefill 并行吃进全输入（算力受限），Decode 串行吐新字（带宽受限）。 | 前者决定用户等多久看到第一个字（TTFT），后者决定后续文字每秒蹦多快（TPOT）。 |
| **分页注意力** | `PagedAttention` | 将每个请求的 KV 缓存拆成定长物理块按需分配，通过块表映射逻辑连续序列，杜绝预分配碎片。 | 类似操作系统的虚拟内存分页，让同一张显卡能同时塞下数倍于传统方案的并发会话。 |
| **连续批处理** | `Continuous Batching` | 在迭代步级别动态调度请求：批内任一序列生成完毕立即腾位给新请求，无需等待最长序列结束。 | 相比静态批处理把整批人绑在同一班车上等最慢的乘客，显著提高 GPU 利用率。 |
| **权重量化与 KV 量化** | `Quantization (FP8 / INT8 / INT4)` | 用更低比特数值格式存储权重与缓存（如 AWQ、GPTQ、FP8），以极小精度代价大幅压缩显存与带宽。 | 解码阶段瓶颈在显存搬运，因此把权重从 16-bit 压到 4-bit 不仅省卡，还直接换来吐字加速。 |
| **投机解码** | `Speculative Decoding` | 用轻量草稿模型或 MTP 头快猜多个 token，由目标大模型单次并行验证并以拒绝采样保证数学无损。 | 相当于秘书先拟初稿、主审一次批改多段，只要命中率够高就能成倍压低端到端延迟。 |
| **前缀缓存复用** | `Prefix / Prompt Caching` | 将多个请求共用的相同开头提示词（系统指令、长文档）对应的 KV 缓存持久化复用。 | 提示词工程中务必把静态内容放前面、动态变量放末尾，否则微小改动就会令整段缓存失效。 |
| **温度与核采样** | `Temperature / Top-p / Top-k` | 解码阶段调控候选词概率分布锐度与截断集合的超参数，决定生成结果的确定性与多样性。 | 低温（0.0–0.3）适合代码与严谨抽取；高温配合 Top-p 适合发散创作，但过高会诱发胡言乱语。 |

### 智能体与检索

| 术语 | 英文 | 核心定义 | 工程直觉 |
|---|---|---|---|
| **检索增强生成** | `RAG (Retrieval-Augmented Generation)` | 先从外部文档库经关键词/向量混合检索与重排序获取证据片段，再注入上下文辅助模型忠实作答。 | 给闭卷考试的大模型配上一台可即时更新、按权限隔离的开卷资料检索台。 |
| **函数调用与工具编排** | `Function Calling & Tool Use` | 模型按预定义 Schema 输出结构化工具调用请求，由外围宿主程序在沙盒中执行并回填观察结果。 | 牢记边界：模型只产出调用意图，真正读写文件、查库或调接口的是外围软件编排层。 |
| **模型上下文协议** | `MCP (Model Context Protocol)` | 开放的标准通信协议，用于统一连接大模型客户端与外部工具服务器、数据源及提示模板。 | 相当于智能体世界的通用接口插座，一套工具服务可被不同客户端即插即用。 |

### 评测与基准

| 术语 | 英文 | 核心定义 | 工程直觉 |
|---|---|---|---|
| **基准污染** | `Benchmark Contamination` | 公开评测题及其变体泄漏进模型训练语料，造成榜单分数虚高而真实新任务表现落差巨大的现象。 | 看待高分旧榜必须保持克制，应优先核查动态防污染基准（如 LiveBench）与自有业务验证集。 |
| **Pass@k 与 Cons@k** | `Sampling Pass Rate vs Majority Vote` | Pass@k 衡量独立采样 k 次至少有一次通过测试的概率；Cons@k 衡量 k 次采样取多数投票的准确率。 | 横向对比模型报告时必须对齐 k 值与思考预算，绝不可把 Cons@64 直接和 Pass@1 混为一谈。 |
| **模型自动裁判偏差** | `LLM-as-a-Judge Bias` | 使用强模型为候选回答打分时常见的位置偏好、冗长偏好与偏爱同源模型风格等系统误差。 | 自动化评测必须做 A/B 顺序对调与人工金标抽检校准，切忌盲信单一模型打分。 |

---

## 三、24 篇顶会里程碑论文路线图（2017–2025）

| 年份 | 论文标题 | 机构 | 方向 | 推荐层级 | 核心贡献 |
|---|---|---|---|---|---|
| 2017 | [Attention Is All You Need](https://arxiv.org/abs/1706.03762) | Google Brain | 架构奠基 | 入门必读 | 提出纯自注意力驱动的 Transformer 架构，彻底摆脱循环网络序列依赖，开启并行扩展时代。 |
| 2018 | [Improving Language Understanding by Generative Pre-Training (GPT-1)](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf) | OpenAI | 预训练与规模 | 入门必读 | 以 1.17 亿参数确立「大规模无监督自回归预训练 + 下游有监督微调」的现代范式。 |
| 2020 | [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361) | OpenAI | 预训练与规模 | 入门必读 | 揭示测试损失随参数量、数据量与计算量呈稳定幂律下降，把研发从试错变为可外推的工程。 |
| 2020 | [Language Models are Few-Shot Learners (GPT-3)](https://arxiv.org/abs/2005.14165) | OpenAI | 预训练与规模 | 入门必读 | 将模型推至 175B 参数，证明无需更新梯度即可在上下文中凭少量示例完成新任务（ICL）。 |
| 2020 | [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) | Meta AI | 系统与智能体 | 入门必读 | 系统提出将非参数化外部文档检索与参数化生成模型联合，用于知识密集型问答。 |
| 2021 | [RoFormer: Enhanced Transformer with Rotary Position Embedding (RoPE)](https://arxiv.org/abs/2104.09864) | 追一科技 | 架构奠基 | 进阶深研 | 通过旋转矩阵将绝对位置编码注入 Query/Key，使注意力内积自然只依赖相对距离。 |
| 2021 | [LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685) | Microsoft | 微调与对齐 | 入门必读 | 冻结预训练主干权重，仅训练旁路低秩矩阵增量，将微调显存占用压低数倍且推理零额外延迟。 |
| 2022 | [Training Compute-Optimal Large Language Models (Chinchilla)](https://arxiv.org/abs/2203.15556) | DeepMind | 预训练与规模 | 进阶深研 | 指出固定训练算力下参数与训练词元应等比例扩展（约 20 token/参数），纠正了早期模型训练不足。 |
| 2022 | [Training language models to follow instructions with human feedback (InstructGPT)](https://arxiv.org/abs/2203.02155) | OpenAI | 微调与对齐 | 入门必读 | 系统建立「SFT → 奖励模型 → PPO 强化学习」三阶段 RLHF 对齐流水线。 |
| 2022 | [FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness](https://arxiv.org/abs/2205.14135) | Stanford | 推理与系统 | 进阶深研 | 通过分块在线 Softmax 将注意力计算留在片上 SRAM，免去 O(N²) 注意力矩阵落盘 HBM。 |
| 2022 | [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) | Princeton / Google | 系统与智能体 | 入门必读 | 将交错的思维链推演（Reason）与外部环境动作（Act）统一在同一轨迹中，大幅降低幻觉。 |
| 2022 | [Constitutional AI: Harmlessness from AI Feedback](https://arxiv.org/abs/2212.08073) | Anthropic | 微调与对齐 | 进阶深研 | 用明文原则清单驱动模型自我批评改写，并以 AI 偏好替代部分人工标注（RLAIF）。 |
| 2022 | [Fast Inference from Transformers via Speculative Decoding](https://arxiv.org/abs/2211.17192) | Google Research | 推理与系统 | 进阶深研 | 利用轻量草稿模型并行起草多步 token，再由目标大模型一次验证并通过拒绝采样保持严格无损。 |
| 2023 | [GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints](https://arxiv.org/abs/2305.13245) | Google Research | 架构奠基 | 进阶深研 | 让多个 Query 头共享同一组 Key/Value 头，在极小质量损失下成倍压缩推理 KV 缓存。 |
| 2023 | [Direct Preference Optimization: Your Language Model is Secretly a Reward Model](https://arxiv.org/abs/2305.18290) | Stanford | 微调与对齐 | 进阶深研 | 推导出闭式映射消除独立奖励模型与 PPO 采样循环，将偏好对齐转化为简洁分类损失。 |
| 2023 | [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) | LMSYS | 评测与基准 | 入门必读 | 实证分析强模型充当自动裁判的可靠性，并定量揭示位置偏差、冗长偏好与自我偏爱。 |
| 2023 | [Efficient Memory Management for Large Language Model Serving with PagedAttention (vLLM)](https://arxiv.org/abs/2309.06180) | UC Berkeley | 推理与系统 | 入门必读 | 借鉴操作系统分页机制管理非连续 KV 缓存块，消除推理服务显存碎片并实现前缀共享。 |
| 2023 | [SWE-bench: Can Language Models Resolve Real-World GitHub Issues?](https://arxiv.org/abs/2310.06770) | Princeton | 评测与基准 | 进阶深研 | 基于真实开源仓库的 Issue 与单元测试构建端到端编码智能体评测基准。 |
| 2023 | [Lost in the Middle: How Language Models Use Long Contexts](https://arxiv.org/abs/2307.03172) | Stanford / UC Berkeley | 系统与智能体 | 入门必读 | 实证发现长上下文模型对开头与结尾信息敏感，但对中段关键证据的召回呈 U 形塌陷。 |
| 2024 | [DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models (GRPO)](https://arxiv.org/abs/2402.03300) | DeepSeek-AI | 微调与对齐 | 前沿专题 | 提出组相对策略优化（GRPO），用同题多路采样组内均值替代庞大价值网络，大幅节省 RL 显存。 |
| 2024 | [DeepSeek-V2: A Strong, Economical, and Efficient Mixture-of-Experts Language Model (MLA)](https://arxiv.org/abs/2405.04434) | DeepSeek-AI | 架构奠基 | 前沿专题 | 首创多头潜在注意力（MLA）配合细粒度共享专家 MoE，将 KV 缓存压缩至传统 MHA 的 6.7%。 |
| 2024 | [LiveBench: A Challenging, Contamination-Limited LLM Benchmark](https://arxiv.org/abs/2406.19314) | Abacus.AI 等 | 评测与基准 | 进阶深研 | 按月滚动更新源自最新新闻、论文与代码的新题且采用客观自动判分，系统性对抗基准污染。 |
| 2024 | [DeepSeek-V3 Technical Report](https://arxiv.org/abs/2412.19437) | DeepSeek-AI | 推理与系统 | 前沿专题 | 融合 MLA、无辅助损失负载均衡、多词元预测（MTP）与细粒度 FP8 混合精度训练，展示极致性价比架构。 |
| 2025 | [DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning](https://arxiv.org/abs/2501.12948) | DeepSeek-AI | 微调与对齐 | 前沿专题 | 证明纯基于可验证结果的强化学习（R1-Zero）即可自发涌现反思与长思维链，并开源 R1 与蒸馏系列。 |

