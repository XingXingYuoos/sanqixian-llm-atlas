/* 三七弦 · 大模型图鉴 — 全站知识总线路（40点）+ 四角色深度技能树（125点）统一数据层（r109 · 165 节点 · 精修公式口径、闭卷判分要点与硬门槛验收） */
window.SQX_ROADMAP_DATA = {
  "master": {
    "trackId": "master",
    "treeSubtitle": "按八个知识域学习 40 个知识点，分为 L1 通识、L2 工程和 L3 进阶。",
    "benchmarkLabel": "全站大语言模型完整知识总线路（8 域 · 40 知识点）",
    "stages": [
      {
        "stageNo": "DOMAIN 01",
        "stageTitle": "语言表征与现代 Transformer 基石",
        "stageGoal": "学习字节分词与现代 Decoder-Only 主干的计算过程和数学基础，闭卷掌握 BPE、因果 SDPA、Pre-RMSNorm/SwiGLU 与 1D RoPE 长文外推。",
        "days": "阶段 1 · 奠基",
        "spine": {
          "id": "m-s1",
          "code": "01",
          "depth": "L1",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "自回归与现代 Transformer",
          "sub": "Decoder-Only · 残差流主干",
          "kind": "核心主干",
          "mins": "45 min",
          "tags": [
            "core",
            "paper"
          ],
          "prereqs": [],
          "unlocks": [
            "m-s1-l1",
            "m-s1-l2",
            "m-s1-r1",
            "m-s1-r2",
            "m-s2"
          ],
          "mechanism": "现代前沿大语言模型统一收敛于纯解码器（Decoder-Only）自回归主干：离散词元经词嵌入映射到 d_model 维残差流，在 L 层堆叠中交替通过 Pre-RMSNorm、旋转位置因果注意力与 SwiGLU 门控前馈子层，末层归一化后投影至词表维度 V。统一因果掩码使单次前向并行计算全部 S 个词元交叉熵，无畸变的恒等残差通路保障了百层深网的梯度尺度稳定，为后续注意力压缩、稀疏专家扩展与后训练对齐提供统一骨架。",
          "formula": "h̃_l = h_l + Attn(RMSNorm(h_l)) ;   h_{l+1} = h̃_l + FFN(RMSNorm(h̃_l))",
          "formulaNote": "h_l ∈ ℝ^{B×S×d} 为第 l 层残差流隐藏态，h̃_l 为注意力子层输出，Pre-Norm 保持恒等梯度通路。",
          "masteryChecks": [
            "闭卷画出 L 层现代 Decoder-Only 主干的前向张量流（嵌入、QKV、SwiGLU 与 LM Head）并口算各部分参数占比",
            "从因果矩阵秩表达力、并行训练效率与上下文学习泛化角度，阐明 Decoder-Only 为何在规模化后取代 Encoder-Decoder",
            "给定任意开源模型的 config.json 关键字段（hidden_size、num_layers、intermediate_size、vocab_size），独立算出总参数量"
          ],
          "pitfalls": [
            "将 2017 原论文的 Post-LayerNorm 与 ReLU 前馈误当作 Llama / Qwen / DeepSeek 现代主干默认实现",
            "忽略非共享词表权重（tie_word_embeddings=false）时 Embedding 与 LM Head 各自独立占用 V·d_model 参数"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "Transformer 架构原理解析",
              "href": "#/tech/transformer",
              "check": {
                "type": "tech_visit",
                "id": "transformer"
              }
            },
            {
              "kind": "节点",
              "title": "解码器预训练范式演进",
              "href": "#/tech/t1",
              "check": {
                "type": "tech_visit",
                "id": "t1"
              }
            },
            {
              "kind": "结构图",
              "title": "Llama 3.1 405B 稠密主干图谱",
              "href": "#/kb/llama-3-1-405b",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            },
            {
              "kind": "论文",
              "title": "必读论文：Attention Is All You Need",
              "href": "#/reference?tab=papers",
              "check": {
                "type": "papers_min",
                "count": 1
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：Embedding(V·d) → L×[Pre-RMSNorm → Causal Attn(Q,K,V,O) + 残差 → Pre-RMSNorm → SwiGLU(W1,W3,W2) + 残差] → Final Norm → LM Head；常规稠密模型 FFN 约占单层参数 2/3，Attn 约占 1/3。",
            "关键要点：单向因果下三角矩阵满秩且无需独立编码器参数翻倍；全部 token 一步并行算交叉熵，且天然契合自回归续写与上下文少样本（ICL）泛化。",
            "关键要点：单层 Params ≈ (2·d·d + 2·d·d_kv) [Attn] + 3·d·d_ff [SwiGLU] + 2·d [Norms]；再乘 L 并加 Embedding（若 tie_word_embeddings=false 则计 2·V·d）。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s1-l1",
            "code": "1A",
            "depth": "L1",
            "roles": [
              "beginner",
              "engineer",
              "researcher",
              "product"
            ],
            "title": "BPE 分词与词元经济学",
            "sub": "Byte-BPE · 压缩率 · 词表账",
            "kind": "词元手撕",
            "mins": "45 min",
            "tags": [
              "journey",
              "lab",
              "arena"
            ],
            "prereqs": [
              "m-s1"
            ],
            "unlocks": [
              "m-s3-l1",
              "m-s4-l1"
            ],
            "mechanism": "字节级 BPE 从 256 个 UTF-8 字节起步，在正则预切分块内迭代合并最高频相邻符号对，零 OOV 构造词表 V。词表从 32K 扩至 128K–152K，可将中文与代码压缩率提升 30%–40%，缩短有效序列长 S 以降低 O(S^2) 注意力成本与 API 计费；但非绑定嵌入与输出头按 2·V·d_model 膨胀（V=128K、d=8192 时达 2.1B），末层 B·S·V Logits 亦抬升显存峰值。",
            "formula": "(a*, b*) = argmax_{(a, b)} freq(a, b) ;   Params_{Emb} = 2 · V · d_{model}",
            "formulaNote": "freq(a, b) 为相邻符号对频次；非共享词表权重下嵌入与输出头合计 2·V·d_model，Logits 激活占 B·S·V。",
            "masteryChecks": [
              "在靶场闭卷编写 BPE 词表训练与按 merge rank 优先级执行的贪心编码器，正确处理正则预分词与 UTF-8 字节边界",
              "定量核算词表从 32K 扩至 128K 对中文 Token 压缩比、Embedding 显存及末层分块交叉熵（Chunked CE）的影响",
              "阐明数字单字符切分、代码缩进保留及对话特殊控制符（BOS/EOS/Role）对算术推理与 API 成本的具体影响"
            ],
            "pitfalls": [
              "编码阶段按当前文本频次而非训练产出的 merge rank 顺序合并，导致训练与推理切分不一致",
              "取消正则预切分并在全局直接合并字节对，造成标点与词尾粘连，显著破坏代码补全与少样本格式泛化"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 01 关 · 什么是大模型",
                "href": "#/journey?stage=j1",
                "check": {
                  "type": "journey",
                  "id": "j1"
                }
              },
              {
                "kind": "实验",
                "title": "彩色分词实验室：多语种压缩率对比",
                "href": "#/labs?tab=tokenizer",
                "check": {
                  "type": "lab",
                  "id": "tokenizer"
                }
              },
              {
                "kind": "手撕",
                "title": "字节对编码（BPE）词表训练与贪心合并",
                "href": "#/arena/bpe-merge",
                "check": {
                  "type": "arena",
                  "slug": "bpe-merge"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：先按正则切分避免跨词/标点错误合并，再将片断转 UTF-8 字节序列；编码阶段必须严格按词表 merge rank 从小到大循环合并相邻对，而非单次全局贪心扫描。",
              "关键要点：V 从 32K 扩至 128K 使中文每字 token 数从 ~2–3 降至 ~0.6–1.0（吞吐翻倍），但 Embedding + LM Head 增至 4×，且 logits [B,S,V] 显存暴涨，需用 Chunked Cross-Entropy 缓解。",
              "关键要点：多位数字拆成单字或固定 1–3 位可避免算术位对齐错乱；连续空格保留防 Python 缩进丢失；特殊控制符隔离系统/用户/工具角色防止提示词边界逃逸。"
            ]
          },
          {
            "id": "m-s1-l2",
            "code": "1B",
            "depth": "L2",
            "roles": [
              "beginner",
              "engineer",
              "researcher"
            ],
            "title": "Safe Softmax 与因果掩码",
            "sub": "LogSumExp · √d_k · 稳态",
            "kind": "算子手撕",
            "mins": "50 min",
            "tags": [
              "journey",
              "arena",
              "interview"
            ],
            "prereqs": [
              "m-s1"
            ],
            "unlocks": [
              "m-s2",
              "m-s2-r1"
            ],
            "mechanism": "缩放点积注意力将 Q K^⊤ 除以 √d_k，防止点积方差随头维度线性放大而把 Softmax 推入梯度趋零的饱和区。上三角因果掩码在归一化前将未来位置设为 −∞，阻断自回归信息泄漏。数值实现中必须执行行最大平移（Safe Softmax）并在 FP32 下累加分母，因为 FP16 最大正数仅 65504，logit 超过 11.09 即在 exp 后溢出为 Inf 并引发 NaN；交叉熵联合梯度最终化简为极其干净的 p − y。",
            "formula": "p_i = exp(z_i − m) / Σ_{j=1}^N exp(z_j − m) ;   z = (Q K^⊤) / √(d_k) + M",
            "formulaNote": "m = max_{j} z_j 为行最大值，M 上三角为 −∞、下三角为 0；FP16 需升至 FP32 算 Softmax 防溢出。",
            "masteryChecks": [
              "在靶场闭卷手撕带因果掩码与 Safe Softmax 的多头 SDPA，并通过大数值 Logits 防 NaN 与梯度数值校验",
              "从独立同分布变量方差 Var(q·k) = d_k 出发，完整推导 1/√d_k 缩放因子与 CrossEntropy 联合梯度 ∂L/∂z = p − y",
              "说出 FP16（65504）与 BF16（3.4×10^{38}）的溢出阈值差异，以及全行被掩码为 −∞ 时产生 0/0 NaN 的规避手段"
            ],
            "pitfalls": [
              "用极大负数（如 −1e9）直接写入 FP16 掩码导致溢出变 −Inf，或选值过小（如 −1e4）使未来词元仍残余非零注意力权重",
              "误把因果掩码施加在 Softmax 之后，破坏每行概率和为 1 的归一化约束并引发梯度分布偏移"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 02 关 · Transformer 与注意力",
                "href": "#/journey?stage=j2",
                "check": {
                  "type": "journey",
                  "id": "j2"
                }
              },
              {
                "kind": "手撕",
                "title": "带因果掩码与数值稳定 Softmax 的 SDPA",
                "href": "#/arena/sdpa-causal",
                "check": {
                  "type": "arena",
                  "slug": "sdpa-causal"
                }
              },
              {
                "kind": "面经",
                "title": "iv-01 · Safe Softmax 数值溢出边界与交叉熵联合梯度流",
                "href": "#/interviews?qid=iv-01",
                "check": {
                  "type": "interview",
                  "id": "iv-01"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：每行先减行最大值 m=max(z) 再 exp 防上溢；对被掩码的未来位置加 −∞（FP16 需防 −1e9 变 −inf 后全屏蔽行 0/0 NaN，可置零或 mask 后处理）。",
              "关键要点：若 q_i, k_i 独立零均值单位方差，则 Var(q·k)=d_k，除以 √d_k 使方差回到 1，避免 Softmax 过早进入梯度消失饱和区；CE 与 Softmax 联合导数化简为 p − y。",
              "关键要点：FP16 最大正规数 65504（log(65504)≈11.1 即溢出），BF16 指数 8 位上限约 3.4×10^38；全屏蔽行可通过 where(all_masked, 0, probs) 或用极小有限负值兜底。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s1-r1",
            "code": "1C",
            "depth": "L3",
            "roles": [
              "engineer",
              "researcher"
            ],
            "title": "Pre-RMSNorm 与 SwiGLU",
            "sub": "Pre-Norm · SwiGLU · QK",
            "kind": "算子手撕",
            "mins": "45 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "m-s1"
            ],
            "unlocks": [
              "m-s3-r2"
            ],
            "mechanism": "Post-Norm 将归一化置于残差相加之后，深层反向传播连乘雅可比导致底层梯度畸变并依赖长 Warmup；Pre-RMSNorm 将归一化移入子层入口，保留直通底层的恒等残差通路，且省去均值归约以降低访存。前馈层普遍采用三矩阵门控 SwiGLU（中间维取 8/3·d_model 保等参）增强非线性；面对百层与大 lr 下的注意力熵坍塌，Qwen3 与 Gemma 引入 QK-Norm 直接约束 Q/K 范数。",
            "formula": "RMSNorm(x) = (x / √(d^{−1} Σ_{i=1}^d x_i^2 + ε)) ⊙ γ ;   SwiGLU(x) = (SiLU(x W_1) ⊙ x W_3) W_2",
            "formulaNote": "ε 取 10^{−5}–10^{−6} 且平方均值在 FP32 累加；SwiGLU 中间维取 (8/3) d_{model} 保等参。",
            "masteryChecks": [
              "在靶场手撕 FP32 累加版 RMSNorm 与 SwiGLU 门控前馈层，精准对齐 Llama / Qwen 的权重维度与广播规则",
              "对比 Pre-Norm 与 Post-Norm 在百层深网中的梯度范数传播特征，并解释 Pre-Norm 深层方差累积的缓解策略",
              "阐明 QK-Norm 在进入 RoPE 前后归一化 Q/K 向量如何压制 Logit 极端尖峰、预防大步长训练发散"
            ],
            "pitfalls": [
              "在 BF16/FP16 下直接累加 x_i^2 而不升至 FP32，导致大维度向量均方根发生精度截断甚至溢出",
              "沿用两矩阵 FFN 的 4·d_model 中间维配置三矩阵 SwiGLU，使前馈层参数量与算力凭空暴涨 50%"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "RMSNorm 与 SwiGLU 门控前馈层（LLaMA / Qwen）",
                "href": "#/arena/rmsnorm-swiglu",
                "check": {
                  "type": "arena",
                  "slug": "rmsnorm-swiglu"
                }
              },
              {
                "kind": "面经",
                "title": "iv-02 · Pre-Norm 取代 Post-Norm 与 RMSNorm / QK-Norm 演进",
                "href": "#/interviews?qid=iv-02",
                "check": {
                  "type": "interview",
                  "id": "iv-02"
                }
              },
              {
                "kind": "节点",
                "title": "Transformer 现代主干归一化与门控组件",
                "href": "#/tech/transformer",
                "check": {
                  "type": "tech_visit",
                  "id": "transformer"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：RMSNorm 去掉减均值步骤，在 FP32 下算 mean(x^2)+ε 再开方归一化后乘 γ；SwiGLU 公式为 (SiLU(x W_gate) ⊙ (x W_up)) W_down，中间维通常取 ~8/3 d（对齐 128/256 倍数）。",
              "关键要点：Post-Norm 残差支路受 LayerNorm 雅可比缩放，深层梯度易爆炸/消失需极强 warmup；Pre-Norm 保留恒等残差高速路稳定百层训练，但深层输出方差会累积，常靠初始化缩放或残差控制缓解。",
              "关键要点：QK-Norm 在点积前对每个头的 Q/K 做 RMSNorm，限制点积模长上界，直接抑制大步长/FP8 训练中常见的注意力 Logit 爆炸（Attention Logit Spike）。"
            ]
          },
          {
            "id": "m-s1-r2",
            "code": "1D",
            "depth": "L3",
            "roles": [
              "engineer",
              "researcher"
            ],
            "title": "1D RoPE 与长文外推",
            "sub": "复数旋转 · PI/NTK/YaRN",
            "kind": "位置编码",
            "mins": "50 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "m-s1"
            ],
            "unlocks": [
              "m-s2-l2",
              "m-s2-r2"
            ],
            "mechanism": "RoPE 将每头 d_h 维拆为 d_h/2 对二维平面，以角频率 θ_i = b^{−2i/d_h} 对位置 m 的 Q 与位置 n 的 K 施加正交旋转，使内积仅依赖相对位移 n − m，兼具零额外显存与远程衰减特性。扩展至 128K–1M 长文时直接外推会击穿低频未见相位：位置插值（PI）压缩索引却挤压高频辨别力，NTK 拉大基频 b，YaRN 则按波长分段缩放并辅以注意力温度补偿。",
            "formula": "⟨R_m q, R_n k⟩ = q^⊤ R_{n−m} k ;   θ_i = b^{−2i/d_h}   |   i = 0, …, d_h/2 − 1",
            "formulaNote": "θ_i 决定各二维子空间旋转角速度；基频 b 随长文演进从 10^4 升至 5×10^5（Llama-3）乃至 10^7。",
            "masteryChecks": [
              "在靶场闭卷实现 1D RoPE 复数/半配对旋转算子，并编写单测验证内积对绝对位置平移的严格不变性",
              "对比 PI、NTK-Aware（拉大 rope_theta）与 YaRN 分频段缩放的数学机理，说清各自对高频局部与低频全局的影响",
              "推导高频维度周期短、低频维度周期长的频谱特性，解释为何 RoPE 在多维旋转下呈现天然远程衰减"
            ],
            "pitfalls": [
              "混用交错配对（2i, 2i+1，GPT-NeoX 前身）与前后半切分（i, i+d_h/2，HuggingFace Llama 实现）导致加载权重后精度崩溃",
              "只拉大 rope_theta 而不配合长文续训数据与 YaRN 温度缩放因子，导致远距检索召回与近距困惑度双双退化"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "旋转位置编码（RoPE）实现与相对位置不变性验证",
                "href": "#/arena/rope-1d",
                "check": {
                  "type": "arena",
                  "slug": "rope-1d"
                }
              },
              {
                "kind": "面经",
                "title": "iv-03 · RoPE 相对位置机理与 PI / NTK / YaRN 外推全对比",
                "href": "#/interviews?qid=iv-03",
                "check": {
                  "type": "interview",
                  "id": "iv-03"
                }
              },
              {
                "kind": "公式",
                "title": "核心公式速查：RoPE 旋转频率与外推缩放账",
                "href": "#/reference?tab=formulas",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：将 d_h 维两两配对做二维平面旋转 (x_{2i}cos mθ_i − x_{2i+1}sin mθ_i, x_{2i}sin mθ_i + x_{2i+1}cos mθ_i)；单测验证 ⟨R_m q, R_n k⟩ 与 ⟨R_{m+Δ} q, R_{n+Δ} k⟩ 误差 < 1e-5。",
              "关键要点：PI 线性压位置会挤坏高频局部细节；NTK 增大 base θ 等效保护高频、拉伸低频；YaRN 按波长分三段（高频不缩、低频全缩、中频线性插值）并引入温度因子 t 稳定熵。",
              "关键要点：低下标 i 对应大角频率 θ_i（短波长、对相邻词距敏感），高下标对应小角频率（长波长、编码全局跨度）；多频余弦叠加随相对距离 |m−n| 增大相互抵消产生远程衰减。"
            ]
          }
        ]
      },
      {
        "stageNo": "DOMAIN 02",
        "stageTitle": "注意力瓶颈、KV 压缩与超长上下文",
        "stageGoal": "分析 O(S^2) 算力瓶颈与 KV Cache 带宽瓶颈，学习 MHA→GQA→MLA 低秩矩阵吸收、FlashAttention 分块在线 Softmax 与超长文混合线性架构演进。",
        "days": "阶段 2 · 注意力",
        "spine": {
          "id": "m-s2",
          "code": "02",
          "depth": "L2",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "注意力瓶颈与 KV Cache",
          "sub": "MHA → GQA → MLA 演进主线",
          "kind": "核心主干",
          "mins": "45 min",
          "tags": [
            "core",
            "lab"
          ],
          "prereqs": [
            "m-s1",
            "m-s1-l2"
          ],
          "unlocks": [
            "m-s2-l1",
            "m-s2-l2",
            "m-s2-r1",
            "m-s2-r2",
            "m-s3"
          ],
          "mechanism": "标准因果自注意力同时受困于两道物理墙：预填充阶段计算与注意力矩阵访存随上下文长度呈 O(S^2) 二次增长，受算力与 HBM IO 双重夹击；自回归解码阶段为避免重复计算历史键值引入 KV Cache，单步仅算 1 个新词元却需搬运全部历史 KV 状态，显存容量与 HBM 带宽随 B·S 线性暴涨。过去三年架构演进沿三个方向发展：头共享与低秩压缩（GQA/MLA）、硬件分块融合（FlashAttention）及局部与线性混合架构。",
          "formula": "Bytes_{KV} = 2 · L · n_{kv} · d_h · S · B · b_{dtype} ;   FLOPs_{attn} = 4 · L · B · S^2 · d_{model}",
          "formulaNote": "因子 2 为 K/V 两份缓存，L 为层数，n_{kv} 为 KV 头数，BF16 取 2 字节、FP8 取 1 字节；S 为序列长度。",
          "masteryChecks": [
            "闭卷默写 KV Cache 字节公式，并在 30 秒内口算 70B 模型在 BF16、S=128K、B=8 下的 MHA 与 GQA-8 显存占用",
            "区分 Prefill 阶段 O(S^2) 算力受限（Compute-Bound）与 Decode 阶段访存受限（Memory-Bound）的本质成因",
            "梳理 GQA、MLA、FlashAttention 与 SWA/混合线性四类技术各自攻克的是容量墙、带宽墙还是二次算力墙"
          ],
          "pitfalls": [
            "只按模型权重显存估算并发上限，忽略长上下文下 KV Cache 容量可迅速反超权重成为 OOM 首要元凶",
            "误以为 FlashAttention 减少了注意力的理论 FLOPs，实则总乘加次数不变甚至略增，收益来自 HBM 读写量骤降"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "长上下文架构与显存带宽瓶颈",
              "href": "#/tech/long-context",
              "check": {
                "type": "tech_visit",
                "id": "long-context"
              }
            },
            {
              "kind": "实验",
              "title": "注意力权重矩阵与因果热力图沙盒",
              "href": "#/labs?tab=attention",
              "check": {
                "type": "lab",
                "id": "attention"
              }
            },
            {
              "kind": "公式",
              "title": "KV Cache 显存与注意力复杂度公式卡",
              "href": "#/reference?tab=formulas",
              "check": {
                "type": "route_visit",
                "id": "reference"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：公式 2·L·n_kv·d_h·S·B·b_dtype；70B(L=80,d_h=128,BF16=2B) 在 S=128K,B=8 下：GQA-8 约 320 KB/tok → 单路 40 GiB、8 路 320 GiB；若 MHA-64 则 8 倍即 2,560 GiB。",
            "关键要点：Prefill 一次并行吃 S 个 token，矩阵乘计算量与 S 成正比、注意力 O(S^2)，算术强度高属 Compute-Bound；Decode 每次只出 1 个 token，却要搬运全权重与全历史 KV，属 Memory-Bandwidth-Bound。",
            "关键要点：GQA/MLA 压缩 KV 字节同时打容量墙与 Decode 带宽墙；FlashAttention 消除 O(S^2) 中间矩阵写 HBM 打内存/IO 墙；SWA/混合线性将长文复杂度由 O(S^2) 压向 O(S) 打二次算力墙。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s2-l1",
            "code": "2A",
            "depth": "L2",
            "roles": [
              "beginner",
              "engineer",
              "researcher"
            ],
            "title": "MHA/GQA/MQA 显存与带宽账",
            "sub": "头分组共享 · KV 带宽压缩",
            "kind": "算子手撕",
            "mins": "50 min",
            "tags": [
              "arena",
              "interview",
              "lab"
            ],
            "prereqs": [
              "m-s2"
            ],
            "unlocks": [
              "m-s2-l2"
            ],
            "mechanism": "多头注意力（MHA）为每个 Query 头配独立 K/V 头，解码期每生成一词元都需全量搬运庞大的 K/V 缓存，使 GPU 算力利用率跌至个位数。MQA 将所有 Query 压到单组 K/V，缓存减至 1/n_q 却造成训练不稳与召回下降；分组查询注意力（GQA）取折中，将 n_q 个 Query 分为 n_{kv} 组共享键值（如 Llama-3 70B 取 64:8），在近乎无损质量下把 KV 显存与解码访存压低 g 倍。",
            "formula": "g = n_q / n_{kv} ;   Bytes_{GQA} = Bytes_{MHA} / g ;   BW_{step} ≈ (N_{param} + KV_{active}) · b_{dtype}",
            "formulaNote": "g 为共享同组 KV 的 Query 头数（MHA 为 1，MQA 为 n_q）；TP 超过 n_{kv} 时需复制 KV 头。",
            "masteryChecks": [
              "在靶场闭卷实现 GQA 增量 KV Cache 推理步进，正确处理 repeat_interleave 广播或零拷贝分组视图对齐",
              "核算 Llama-3 70B（L=80, n_q=64, n_{kv}=8, d_h=128）在 BF16 下的单 Token KV 字节数（320 KB/tok）与 8× 压缩收益",
              "解释张量并行度 TP 大于 n_{kv} 时引发的 KV 复制开销，并说明为何 n_{kv} 常选 8 的倍数以匹配单机 8 卡互联"
            ],
            "pitfalls": [
              "在增量推理步进中先对整段 KV 做物理 copy 拼接导致 O(S^2) 显存碎片，而非预分配缓存按位置指针原地写入",
              "误以为 GQA 也能同比例减少预填充阶段的 QK^⊤ 矩阵乘 FLOPs，实则 Query 头数未变故核心注意力算力不变"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "GQA 分组查询注意力原理解析",
                "href": "#/tech/gqa",
                "check": {
                  "type": "tech_visit",
                  "id": "gqa"
                }
              },
              {
                "kind": "实验",
                "title": "注意力沙盒：对比多头与分组头分布",
                "href": "#/labs?tab=attention",
                "check": {
                  "type": "lab",
                  "id": "attention"
                }
              },
              {
                "kind": "手撕",
                "title": "分组查询注意力（GQA）与增量 KV Cache 步进",
                "href": "#/arena/gqa-kv-cache",
                "check": {
                  "type": "arena",
                  "slug": "gqa-kv-cache"
                }
              },
              {
                "kind": "面经",
                "title": "iv-04 · MHA / GQA / MQA / MLA 显存账与矩阵吸收全推导",
                "href": "#/interviews?qid=iv-04",
                "check": {
                  "type": "interview",
                  "id": "iv-04"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：Decode 每步将新 k_t, v_t 沿序列维 concat 到缓存 [B, n_kv, S_prev+1, d_h]，再按组大小 g=n_q/n_kv 广播（reshape+expand 零拷贝优于 repeat_interleave 复制）与 Q 计算注意力。",
              "关键要点：2 × 80层 × 8头 × 128维 × 2B = 327,680 B = 320 KiB/tok；相比 MHA-64（2.5 MiB/tok）KV 显存与解码 KV 读取带宽同时压缩 8 倍。",
              "关键要点：当 TP > n_kv 时每张卡无法独占整数个 KV 头，必须跨卡复制同一 KV 头造成冗余显存；取 n_kv=8 的倍数可与 8 卡 NVLink 节点无冗余整除切分。"
            ]
          },
          {
            "id": "m-s2-l2",
            "code": "2B",
            "depth": "L3",
            "roles": [
              "engineer",
              "researcher"
            ],
            "title": "MLA 低秩压缩与矩阵吸收",
            "sub": "潜空间压缩 · 解耦 RoPE · 吸收",
            "kind": "架构深研",
            "mins": "65 min",
            "tags": [
              "deep",
              "arena"
            ],
            "prereqs": [
              "m-s2",
              "m-s1-r2",
              "m-s2-l1"
            ],
            "unlocks": [
              "m-s3-r1"
            ],
            "mechanism": "DeepSeek-V2/V3 的 MLA 用下投影 W^{DKV} 将每层 K/V 压缩进 d_c = 512 维潜向量 c_t^{KV}，免去 128 头分存高维键值。因 RoPE 旋转夹在 Q/K 间阻断权重吸收，MLA 拆出内容分支与 64 维共享解耦 RoPE 分支 k_t^R：解码时将 W_i^{UK} 吸收进 Q、W_i^{UV} 吸收进 W^O，每层仅缓 576 维，128K 上下文 KV 较 MHA 暴降 98%。",
            "formula": "c_t^{KV} = W^{DKV} h_t ∈ ℝ^{d_c} ;   (q_{t,i}^C)^⊤ (W_i^{UK} c_j^{KV}) = ((W_i^{UK})^⊤ q_{t,i}^C)^⊤ c_j^{KV}",
            "formulaNote": "DeepSeek-V3 取 d_c=512、d_R=64，单层每词元仅缓 576 维；内容分支吸收后直接与潜向量点积。",
            "masteryChecks": [
              "在靶场闭卷手撕 MLA 朴素展开与矩阵吸收两条等价路径，验证在 FP32 下两者前向输出误差严格小于 10^{−5}",
              "完整写出解耦 RoPE（Decoupled RoPE）解决位置旋转矩阵与升维权重不可交换矛盾的代数推导",
              "核算 DeepSeek-V3 61 层在 128K 序列下的 KV 字节账（由 MHA 488 GB 压缩至 8.58 GB），并说明 Prefill 与 Decode 路径分工"
            ],
            "pitfalls": [
              "在 Prefill 长序列阶段强行启用矩阵吸收，因吸收后 Q/K 维度变为 512 导致每词元 FLOPs 反高于先展开再做标准 FlashAttention",
              "矩阵吸收实现时漏转置 W_i^{UK}、漏乘缩放系数 1/√(d_c^{nope}+d_R) 或将 W_i^{UV} 误在 Softmax 权重聚合前乘入"
            ],
            "resources": [
              {
                "kind": "深水",
                "title": "MLA 多头潜在注意力：低秩压缩、解耦 RoPE 与矩阵吸收全推导",
                "href": "#/deep/mla",
                "check": {
                  "type": "deep",
                  "id": "mla"
                }
              },
              {
                "kind": "手撕",
                "title": "DeepSeek-V3 MLA：解耦 RoPE 与矩阵吸收",
                "href": "#/arena/mla-absorb",
                "check": {
                  "type": "arena",
                  "slug": "mla-absorb"
                }
              },
              {
                "kind": "博客",
                "title": "从 488 GB 到 8.58 GB：手撕 MLA 矩阵吸收最易写错的三个张量维度",
                "href": "#/blog/mla-matrix-absorption-three-tensor-traps",
                "check": {
                  "type": "route_visit",
                  "id": "blog"
                }
              },
              {
                "kind": "节点",
                "title": "MLA 架构技术卡片与压缩比对照",
                "href": "#/tech/mla",
                "check": {
                  "type": "tech_visit",
                  "id": "mla"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：朴素路径先由 c^{KV} 乘 W^{UK}/W^{UV} 还原全量 K/V 再算注意力；吸收路径将 W^{UK} 吸收进 Q（q̃=q^C W^{UK}），直接与共享潜向量 c^{KV} 点积，最后将权重聚合 c^{KV} 再乘 W^{UV}。",
              "关键要点：标准 RoPE 会让 q^T R_{m−n} W^{UK} c 中间夹着位置旋转矩阵 R_{m−n}，无法把 W^{UK} 左移合并到 q；解耦 RoPE 把内容支路（无 RoPE，可吸收）与位置支路 k^R（64 维共享，带 RoPE）拼接解耦。",
              "关键要点：DeepSeek-V3 61 层每 token 仅存 c^{KV}(512)+k^R(64)=576 维 BF16 ≈ 68.6 KiB/tok，128K 约 8.58 GiB（对比 MHA-128 的 488 GiB 省 ~98%）；Prefill 用展开省 FLOPs，Decode 用吸收省 HBM 带宽。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s2-r1",
            "code": "2C",
            "depth": "L3",
            "roles": [
              "engineer",
              "researcher"
            ],
            "title": "FlashAttention 在线分块",
            "sub": "SRAM Tiling · 在线归约",
            "kind": "算子手撕",
            "mins": "55 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "m-s2",
              "m-s1-l2"
            ],
            "unlocks": [
              "m-s2-r2"
            ],
            "mechanism": "标准注意力将 N×N 分数与概率矩阵反复读写 HBM，形成 Θ(N^2) 访存瓶颈。FlashAttention 按 SRAM 容量 M 将 Q、K、V 分块，在片上完成 QK^⊤、在线 Softmax 与 PV 累加，不落盘 N×N 矩阵，使 HBM IO 降至 Θ(N^2 d^2 / M)；反向仅存输出 O 与 L = m + log l 重算。FA-2 改外循环切 Q，FA-3 借 Hopper 异步流水与 FP8 提高吞吐。",
            "formula": "m_{new} = max(m, m̃) ;   l_{new} = e^{m−m_{new}} l + e^{m̃−m_{new}} l̃ ;   IO_{HBM} = Θ(N^2 d^2 / M)",
            "formulaNote": "m̃、l̃ 为当前 K/V 块局部最大值与指数和；每次切块按 e^{m−m_{new}} 修正历史输出累加器，激活显存降至 O(N)。",
            "masteryChecks": [
              "在靶场闭卷手撕分块在线 Softmax（Online Softmax Tiling），验证任意块大小下与全量 SDPA 输出精确数值等价",
              "阐明 FlashAttention-1 到 FA-2（外循环切 Q、因果块跳过）与 FA-3（Warp 特化、异步双缓冲、FP8 非相干处理）的核心演进",
              "推导出反向传播通过保存 O 与 LogSumExp 统计量 L_i 换取 O(N) 激活显存的精确重算公式"
            ],
            "pitfalls": [
              "将 FlashAttention 误解为稀疏或低秩近似算法，忽略其数学输出在浮点精度内与精确注意力完全等价",
              "更新运行输出 O_{new} 时忘记把旧块分子按 e^{m−m_{new}} 重新缩放，或忘记在最后统一除以最终分母 l"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "FlashAttention 分块在线 Softmax（Online Softmax Tiling）",
                "href": "#/arena/flash-online-softmax",
                "check": {
                  "type": "arena",
                  "slug": "flash-online-softmax"
                }
              },
              {
                "kind": "面经",
                "title": "iv-05 · FlashAttention-1/2/3 IO 复杂度下界与 Hopper 异步流水",
                "href": "#/interviews?qid=iv-05",
                "check": {
                  "type": "interview",
                  "id": "iv-05"
                }
              },
              {
                "kind": "节点",
                "title": "长上下文硬件 IO 感知注意力演进",
                "href": "#/tech/long-context",
                "check": {
                  "type": "tech_visit",
                  "id": "long-context"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：按块遍历 K/V，维护运行行最大值 m 和指数和 l；遇新块最大值 m_new=max(m, m̃) 时，旧累加输出 O 与 l 均乘校正因子 exp(m−m_new)，末尾再除以最终 l。",
              "关键要点：FA-1 外循环 K/V 导致多次原子写 O；FA-2 翻转外循环切 Q、内循环 K/V 减少非矩阵运算并直接跳过上三角因果全遮蔽块；FA-3 借 Hopper TMA/WGMMA 实现 Warp 生产-消费异步双缓冲与 FP8 块缩放。",
              "关键要点：前向不存 N×N 的 P 矩阵，仅存输出 O 与每行标量 L_i = m_i + log(l_i)（O(N) 显存）；反向按块从 HBM 读 Q,K,V,O,dO,L 在 SRAM 内实时重算 P，用少量 FLOPs 换数倍 HBM IO 降幅。"
            ]
          },
          {
            "id": "m-s2-r2",
            "code": "2D",
            "depth": "L2",
            "roles": [
              "engineer",
              "researcher",
              "product"
            ],
            "title": "长文退化、Sink 与混合线性",
            "sub": "中段遗忘 · SWA · 混合线性",
            "kind": "长文演进",
            "mins": "45 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "m-s2",
              "m-s1-r2",
              "m-s2-r1"
            ],
            "unlocks": [
              "m-s4-r2"
            ],
            "mechanism": "即便窗口延展至 128K–1M，长文仍普遍暴露中段遗忘与注意力稀释退化。Softmax 强制权重和为 1，无信息可关注时模型会把冗余权重倾倒给前几个初始词元形成 Attention Sink；流式窗口若逐出汇点词元，困惑度便瞬间崩塌。为此前沿架构将滑动窗口（SWA）、原生稀疏注意力（NSA）与线性状态空间/门控 DeltaNet 交替混排，在 O(1) 常数状态与全局精确检索间取得帕累托平衡。",
            "formula": "Bytes_{SWA} = 2 · L · n_{kv} · d_h · (s + W) · b ;   S_t = α_t S_{t−1} (I − β_t k_t k_t^⊤) + β_t v_t k_t^⊤",
            "formulaNote": "s 常取 4 个初始汇点词元，W 为滑动窗口宽；线性层以定长矩阵 S_t 递归压缩历史，需与少量全局注意力层交替混排。",
            "masteryChecks": [
              "从 Softmax 归一化约束与因果可见性频率角度，解释 Attention Sink 形成机理及 StreamingLLM 保前 s 词元的工程逻辑",
              "对比全注意力、滑动窗口（SWA）、原生稀疏注意力（NSA）与纯状态空间模型（Mamba）在召回精度与显存复杂度上的边界",
              "阐明为何 2025–2026 前沿长文架构普遍采用 3:1 或 7:1 的混合线性层 + 全局注意力层配比（如 Qwen3-Next / Jamba）"
            ],
            "pitfalls": [
              "误以为标称 1M 上下文窗口在全位置具备均一召回率，忽略有效上下文长度远小于训练窗口并需用多针检索评测验证",
              "企图用纯线性注意力或纯 SSM 100% 替代 Softmax 注意力，忽略定长状态 S_t 在精确键值拷贝与多跳回溯上的信息容量上限"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-06 · 长上下文退化根因：Lost in the Middle、Sink 与混合注意力",
                "href": "#/interviews?qid=iv-06",
                "check": {
                  "type": "interview",
                  "id": "iv-06"
                }
              },
              {
                "kind": "节点",
                "title": "滑动窗口与局部-全局注意力（SWA）",
                "href": "#/tech/swa",
                "check": {
                  "type": "tech_visit",
                  "id": "swa"
                }
              },
              {
                "kind": "节点",
                "title": "混合线性注意力与状态空间演进",
                "href": "#/tech/hybrid-linear",
                "check": {
                  "type": "tech_visit",
                  "id": "hybrid-linear"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：Softmax 强制一行权重和为 1，当某步无强相关历史词时，模型把多余概率质量“倾倒”到每步都可见的首批初始词元（Attention Sink）；StreamingLLM 永久保留前 s=4 初始 token + 最近 W 滑窗即稳住困惑度。",
              "关键要点：全注意力精确召回强但显存/算力 O(S)/O(S^2)；SWA 常数显存但窗外精确检索丢失；NSA 保留块级稀疏选择兼顾召回与提速；纯 SSM/Mamba 固定状态体积但多跳精确查表弱于全注意力。",
              "关键要点：3:1 或 7:1 混合层让多数层用线性/Gated DeltaNet 承担局部平滑压缩（省 75%+ KV），周期性穿插的全局 Full Attention 层充当“远程锚点”兜底大海捞针（NIAH）精确召回。"
            ]
          }
        ]
      },
      {
        "stageNo": "DOMAIN 03",
        "stageTitle": "预训练规模定律、稀疏 MoE 与分布式训练",
        "stageGoal": "建立从 Chinchilla 规模定律、推理过训练到细粒度 Sparse MoE 路由均衡的系统视角，算清 3D/EP 通信账、ZeRO/FSDP 显存账与 FP8 稳态排障。",
        "days": "阶段 3 · 预训练",
        "spine": {
          "id": "m-s3",
          "code": "03",
          "depth": "L2",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "预训练规模化与稀疏 MoE",
          "sub": "规模定律 · MoE · 3D 并行总纲",
          "kind": "核心主干",
          "mins": "50 min",
          "tags": [
            "core",
            "story"
          ],
          "prereqs": [
            "m-s2"
          ],
          "unlocks": [
            "m-s3-l1",
            "m-s3-l2",
            "m-s3-r1",
            "m-s3-r2",
            "m-s4"
          ],
          "mechanism": "大模型预训练是在固定算力 C、语料规模 D 与集群拓扑下最小化交叉熵的系统工程。前向 2·N_{act} 加反向 4·N_{act} 构成单词元约 6·N_{act} FLOPs 核心算力账；随着稠密扩展逼近显存与推理单价上限，前沿底座转向稀疏混合专家（Sparse MoE），以高总参容纳世界知识、以低激活参锁定单步算力，再借 3D+EP 通信重叠与 FP8 量化在万卡集群将 MFU 推至 40%–55%。",
          "formula": "C ≈ 6 · N_{act} · D ;   T_{step} = (6 · N_{act} · B_{global} · S) / (N_{GPU} · PeakFLOPs · MFU)",
          "formulaNote": "N_{act} 为每词元激活非嵌入参数量，D 为总训练词元数，B_{global}·S 为单步全局词元数（常取 4M–60M）。",
          "masteryChecks": [
            "闭卷由 C ≈ 6·N_{act}·D 与集群 MFU 估算千亿稠密模型及 671B-A37B 稀疏模型在 15T 语料下的 GPU-Hours 成本",
            "阐明稀疏 MoE 如何解耦模型知识容量（N_{total}）与单词元算力（N_{act}），并指出大 Batch 解码时的访存收敛效应",
            "串联 Scaling Laws、MoE 路由、3D/EP 分布式切分与 FP8 数值稳态四大支柱在预训练立项决策中的联动约束"
          ],
          "pitfalls": [
            "直接用 MoE 总参数量 N_{total} 代入 6·N·D 算训练算力，导致算力预算虚高一个数量级",
            "忽略数据质量分布与去重退火（Mid-training / Annealing）对最终损失曲线的决定性作用，盲目堆砌原始爬取 Token"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "混合专家 MoE 架构",
              "href": "#/tech/moe",
              "check": {
                "type": "tech_visit",
                "id": "moe"
              }
            },
            {
              "kind": "结构图",
              "title": "DeepSeek-V3 671B-A37B 结构图",
              "href": "#/kb/deepseek-v3",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            },
            {
              "kind": "故事",
              "title": "1-02 规模化与少样本：把任务写进上下文",
              "href": "#/story/1-02",
              "check": {
                "type": "stories_min",
                "count": 1
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：训练总算力 C ≈ 6·N_act·D；例如 671B-A37B 训 15T tokens 需 C ≈ 6×37e9×15e12 ≈ 3.33×10^24 FLOPs，除以单卡峰值与 MFU（如 H800 FP8 ~1000 TFLOPS × 40%）即得 GPU-Hours。",
            "关键要点：MoE 让每 token 只激活少数专家（N_act ≪ N_total），以小算力撑起大模型容量；但大 Batch Decode 时不同 token 路由到各异专家，激活专家并集迅速逼近 N_total，访存量收敛向稠密模型。",
            "关键要点：立项先由 Scaling Laws/过训练确定 N_act 与 D → 用 MoE 控制训练/推理算力 → 用 3D+EP 并行映射至集群拓扑 → 以 FP8 细粒度量化与监控把 MFU 推至实用线。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s3-l1",
            "code": "3A",
            "depth": "L1",
            "roles": [
              "beginner",
              "researcher",
              "product"
            ],
            "title": "Scaling Laws 与过训练",
            "sub": "Chinchilla · 20N · 过训",
            "kind": "基础定律",
            "mins": "45 min",
            "tags": [
              "journey",
              "interview",
              "story"
            ],
            "prereqs": [
              "m-s3",
              "m-s1-l1"
            ],
            "unlocks": [
              "m-s4-r2"
            ],
            "mechanism": "Kaplan 与 Chinchilla 规模定律揭示测试交叉熵随参数量 N 与数据量 D 呈幂律逼近不可约熵 E。仅优化一次性训练算力 C = 6ND 时，Chinchilla 导出 N 与 D 等比扩展，最优配比约每参数 20 Token。但线上模型需承担万亿级推理调用，总成本由单次推理价主导，故 Llama-3 8B（15T）与 Qwen3（36T）等小中底座主动执行 100N–2000N 的推理最优过训练。",
            "formula": "L(N, D) = E + A / N^α + B / D^β ;   D_{Chinchilla} ≈ 20 · N   vs   D_{over} ≫ 20 · N",
            "formulaNote": "E 约为 1.69 为自然语言熵下界；推理最优决策将训练算力前置投入更小模型，换取上线后持续更低的推理单价。",
            "masteryChecks": [
              "使用拉格朗日乘子法在 C = 6ND 约束下推导 Chinchilla 最优指数分配 N* ∝ C^{β/(α+β)} 与 D* ∝ C^{α/(α+β)}",
              "量化对比训练最优（20N）与推理最优过训练（如 8B 训 15T）在全生命周期总 TCO 上的临界调用量拐点",
              "说明多轮语料重复（Epoch > 4）何时触发有效数据收益衰减，以及高质量合成数据与代码数学配比的作用"
            ],
            "pitfalls": [
              "机械套用 20N 教条给线上高频调用的 7B/8B 业务模型只配 160B 训练语料，白白浪费小模型巨大的知识压缩潜力",
              "把预训练验证集交叉熵平滑下降直接等同于所有下游任务线性提升，忽略能力评测指标存在的阶跃阈值现象"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 03 关 · 预训练与规模定律",
                "href": "#/journey?stage=j3",
                "check": {
                  "type": "journey",
                  "id": "j3"
                }
              },
              {
                "kind": "节点",
                "title": "规模定律（Scaling Laws）演进与边界",
                "href": "#/tech/t3",
                "check": {
                  "type": "tech_visit",
                  "id": "t3"
                }
              },
              {
                "kind": "面经",
                "title": "iv-12 · Chinchilla 推导与现代推理最优过训练商业权衡",
                "href": "#/interviews?qid=iv-12",
                "check": {
                  "type": "interview",
                  "id": "iv-12"
                }
              },
              {
                "kind": "故事",
                "title": "1-01 预训练奠基：从读书到放出权重",
                "href": "#/story/1-01",
                "check": {
                  "type": "stories_min",
                  "count": 1
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：构造拉格朗日函数 L(N,D)+λ(6ND−C)，对 N、D 求偏导令 0 得 αA/N^α = βB/D^β，结合 ND∝C 解出 N*∝C^{β/(α+β)}、D*∝C^{α/(α+β)}；经验 α≈β≈0.34 时得 N*∝C^{0.5}, D*≈20N。",
              "关键要点：Chinchilla 只最小化单次训练成本；当模型上线服务万亿级推理 token 时，用 150N–2000N 语料把 8B 小模型“过训练”至更强质量，多花的训练费在极短上线周期内即被低推理成本摊平。",
              "关键要点：超过约 4 个 Epoch 后重复语料的边际 Loss 降幅急剧趋平甚至引发记忆过拟合；引入高质量代码、数学与合成推理语料可抬升有效数据上限并增强逻辑泛化。"
            ]
          },
          {
            "id": "m-s3-l2",
            "code": "3B",
            "depth": "L3",
            "roles": [
              "beginner",
              "engineer",
              "researcher"
            ],
            "title": "Sparse MoE 与动态偏置",
            "sub": "细粒度路由 · Aux-Loss-Free",
            "kind": "架构深研",
            "mins": "60 min",
            "tags": [
              "deep",
              "journey",
              "arena",
              "interview"
            ],
            "prereqs": [
              "m-s3"
            ],
            "unlocks": [
              "m-s3-r1"
            ],
            "mechanism": "稀疏 MoE 用门控路由器为每个词元动态激活 Top-K 个专家前馈层。DeepSeekMoE 通过两项设计突破传统粗粒度路由瓶颈：将大专家细分为更多窄专家（如 256 选 8）并常驻共享专家吸收共性知识，使组合空间指数级扩容；同时摒弃与主语言建模梯度冲突的传统辅助均衡损失 L_{aux}，改为在 Top-K 选路前叠加可动态微调的专家偏置 b_i（超载降偏置、欠载升偏置），而最终加权仍取原始亲和分 s_i，实现零梯度干扰的均衡路由。",
            "formula": "g_i' = s_i + b_i ;   b_i ← b_i + γ · sign(c̄ − c_i) ;   y = h + Σ_{s=1}^{N_s} FFN_s(h) + Σ_{i ∈ TopK} g_i FFN_i(h)",
            "formulaNote": "c_i 为专家 i 本步词元负载，c̄ 为均值，γ ≈ 10^{−3}；b_i 仅决定 Top-K 选路，加权融合仍使用原始 s_i。",
            "masteryChecks": [
              "在靶场闭卷手撕 Sparse MoE Top-K 路由、专家分发聚合与负载均衡损失，并完成无辅助损失偏置更新迭代",
              "解释路由坍塌（少数热专家吸干全部梯度）的马太效应成因，以及强加 L_{aux} 系数 α 过大为何损伤主任务困惑度",
              "量化说明细粒度切分倍数 m 与共享专家 N_s 如何提升专家专业化纯度，以及其对 Grouped GEMM 调度的工程代价"
            ],
            "pitfalls": [
              "将动态偏置 b_i 直接带入最终门控加权系数 g_i，破坏原始亲和分数梯度并引入不可控的输出漂移",
              "忽略单批内负载极不均衡时的 Token Drop 风险，或未对节点限流（Node-Limited Routing）管控跨机通信扇出"
            ],
            "resources": [
              {
                "kind": "深水",
                "title": "DeepSeekMoE 稀疏专家架构：细粒度路由、无辅助损失均衡与跨节点通信",
                "href": "#/deep/moe",
                "check": {
                  "type": "deep",
                  "id": "moe"
                }
              },
              {
                "kind": "微课",
                "title": "第 08 关 · 开放权重与 MoE",
                "href": "#/journey?stage=j8",
                "check": {
                  "type": "journey",
                  "id": "j8"
                }
              },
              {
                "kind": "手撕",
                "title": "Sparse MoE Top-K 路由、专家分发与负载均衡",
                "href": "#/arena/moe-topk-router",
                "check": {
                  "type": "arena",
                  "slug": "moe-topk-router"
                }
              },
              {
                "kind": "面经",
                "title": "iv-07 · Sparse MoE 路由坍塌、辅助损失与动态偏置机理",
                "href": "#/interviews?qid=iv-07",
                "check": {
                  "type": "interview",
                  "id": "iv-07"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：Router 算门控概率 → 选 Top-K 专家并归一化权重 → 按专家聚合输入跑各自 FFN → 加权散回原位；无辅助损失方案通过统计本批各专家负载 c_i 与均值 c̄ 迭代更新偏置 b_i ← b_i + γ·sign(c̄−c_i)。",
              "关键要点：被选多的专家获得更多梯度更新、表征变强后更易被门控选中形成马太坍塌；传统 L_aux 系数 α 过大会迫使路由器违背语义把 token 硬塞给冷专家，直接劣化主任务 Loss。",
              "关键要点：细粒度切分把大专家拆小使组合空间 C(mN, mK) 剧增，共享专家剥离通用语法减少冗余复制；代价是小矩阵增多导致 GEMM 碎片化，需依赖 Grouped GEMM 与跨卡 EP 通信优化。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s3-r1",
            "code": "3C",
            "depth": "L3",
            "roles": [
              "engineer",
              "researcher"
            ],
            "title": "3D/EP 并行与 ZeRO 显存",
            "sub": "TP/PP/EP 与 FSDP 通信账",
            "kind": "分布训练",
            "mins": "55 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "m-s3",
              "m-s2-l2",
              "m-s3-l2"
            ],
            "unlocks": [
              "m-s3-r2"
            ],
            "mechanism": "千亿模型混合精度训练静态状态达 16Ψ 字节（BF16 权重 2Ψ、梯度 2Ψ、FP32 主权重与 Adam 状态 12Ψ），必须组合四维切分：机内 NVLink 承接张量并行（TP，每层 4 次通信）与序列并行；跨机部署流水线并行（PP，1F1B 与双向 DualPipe 压气泡）；数据并行叠加 ZeRO-1/2/3（FSDP）分片状态；MoE 再引入专家并行（EP）执行 All-to-All 并限制单词元跨节点 M ≤ 4。",
            "formula": "V_{A2A} = 2 · B · S · K · d_{model} · b · (1 − 1 / EP) ;   M_{ZeRO3} = 16 · Ψ / N_d",
            "formulaNote": "因子 2 为双向分发回传；Ψ 为总参，N_d 为数据并行度，ZeRO-3 通信量约为 DDP 的 1.5 倍。",
            "masteryChecks": [
              "闭卷写出 AdamW 混合精度下 16Ψ 显存构成，并精确对比 ZeRO-1、ZeRO-2、ZeRO-3（FSDP）的显存占比与通信倍率",
              "推导 TP All-Reduce 通信量、PP 1F1B 气泡率 (PP−1)/(PP−1+M) 及 MoE EP All-to-All 通信量，说清各维度的硬件拓扑绑定",
              "结合 DeepSeek-V3 DualPipe 双向流水线，说明如何将 EP 跨节点 RDMA 通信与前反向计算时间完全重叠"
            ],
            "pitfalls": [
              "盲目将张量并行 TP 跨出单机 8 卡 NVLink 域走 InfiniBand/RoCE，导致每层同步延迟摧毁集群 MFU",
              "在 ZeRO-3 开启后仍忽略激活值显存占用（尤其长序列 S 与大 Batch 下），未配合选择性激活重计算导致 OOM"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-08 · 3D 并行（TP/PP/DP）与专家并行（EP）通信推导及重叠边界",
                "href": "#/interviews?qid=iv-08",
                "check": {
                  "type": "interview",
                  "id": "iv-08"
                }
              },
              {
                "kind": "面经",
                "title": "iv-09 · ZeRO-1 / 2 / 3 与 FSDP 显存精确核算与通信权衡",
                "href": "#/interviews?qid=iv-09",
                "check": {
                  "type": "interview",
                  "id": "iv-09"
                }
              },
              {
                "kind": "结构图",
                "title": "DeepSeek-V3 DualPipe 与跨节点 EP 系统架构",
                "href": "#/kb/deepseek-v3",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：16Ψ = 2Ψ(FP16/BF16权重) + 2Ψ(梯度) + 12Ψ(FP32主权重4Ψ + Adam一二阶动量8Ψ)；ZeRO-1 仅切优化器(4Ψ+12Ψ/Nd)，ZeRO-2 切优化器+梯度(2Ψ+14Ψ/Nd)，ZeRO-3 全切(16Ψ/Nd，通信从 2Ψ 增至 3Ψ)。",
              "关键要点：TP 每层前反向共 4 次 All-Reduce，强绑定机内高带宽 NVLink；PP 1F1B 气泡 (PP−1)/(PP−1+M) 适合跨节点；EP 跨卡 All-to-All 传输量 ∝ 2·B·S·K·d·(1−1/EP)，需限制单 token 最多路由至 M_nodes≤4 节点。",
              "关键要点：DualPipe 将微批次从流水线两端双向注入，让一个方向的前/反向计算与另一方向的 All-to-All 跨节点通信精确交错重叠，大幅压缩气泡与通信暴露时间。"
            ]
          },
          {
            "id": "m-s3-r2",
            "code": "3D",
            "depth": "L3",
            "roles": [
              "researcher"
            ],
            "title": "FP8 细粒度与 Loss Spike",
            "sub": "E4M3 分块量化 · 尖峰排障",
            "kind": "数值精度",
            "mins": "55 min",
            "tags": [
              "interview",
              "story"
            ],
            "prereqs": [
              "m-s3",
              "m-s1-r1",
              "m-s3-r1"
            ],
            "unlocks": [
              "m-s4"
            ],
            "mechanism": "FP8 训练将 Hopper Tensor Core 算力翻倍并减半通信带宽，传统方案前向用高精度 E4M3（最大 448）、反向梯度用宽动态 E5M2。但粗粒度张量缩放易被异常大值摧毁分辨率；DeepSeek-V3 改为激活 1×128 瓦片、权重 128×128 分块在线缩放，并定期升至 CUDA Core 执行 FP32 累加克服 WGMMA 尾数截断。预训练 Loss Spike 需联动排查脏数据、梯度突变、熵坍塌与量化溢出。",
            "formula": "x_q = clip(round(x / s_g), −Q_{max}, Q_{max}) ;   s_g = max_{i ∈ g}(|x_i|) / Q_{max}",
            "formulaNote": "E4M3 下 Q_{max}=448；细粒度块 g 压制异常值，Norm、门控与主权重保持高精度。",
            "masteryChecks": [
              "对比 E4M3 与 E5M2 的指数/尾数位宽与动态范围，阐明为何激活 1×128 + 权重 128×128 细粒度缩放可省去延迟缩放历史窗口",
              "解释 Hopper GPU 原生 FP8 WGMMA 内部仅约 14 位尾数累加导致的精度漂移，以及定时提至 FP32 累加的工程解法",
              "构建千亿模型预训练 Loss Spike 标准化排障手册：区分数据污染、数值下溢/上溢、学习率过高与注意力 Logits 爆炸并给出处置动作"
            ],
            "pitfalls": [
              "把 RMSNorm、Softmax、MoE 路由器与主权重一并压成 FP8，引发微小更新下溢归零与路由震荡发散",
              "遇到 Loss Spike 只会盲目回滚重跑而不定位异常数据分片或监控各层 grad_norm 与 max_logit，导致数小时后在同一位置复发"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "FP8 细粒度混合精度训练架构",
                "href": "#/tech/fp8",
                "check": {
                  "type": "tech_visit",
                  "id": "fp8"
                }
              },
              {
                "kind": "面经",
                "title": "iv-10 · FP8 E4M3/E5M2 分工、细粒度量化与 Hopper 累加陷阱",
                "href": "#/interviews?qid=iv-10",
                "check": {
                  "type": "interview",
                  "id": "iv-10"
                }
              },
              {
                "kind": "面经",
                "title": "iv-11 · 千亿大模型预训练 Loss Spike 根因归类与一线排障清单",
                "href": "#/interviews?qid=iv-11",
                "check": {
                  "type": "interview",
                  "id": "iv-11"
                }
              },
              {
                "kind": "故事",
                "title": "5-05 全能与推理起步：2024 年在成本结构上叠能力",
                "href": "#/story/5-05",
                "check": {
                  "type": "stories_min",
                  "count": 2
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：E4M3（4 指数 3 尾数，精度高、动态范围小）用于前向激活与权重；E5M2（5 指数 2 尾数，动态范围大）用于反向梯度；1×128 激活分组 + 128×128 权重分块将离群值局部化，实现在线即时缩放而无需历史滞后缩放因子。",
              "关键要点：Hopper FP8 WGMMA 硬件内部累加器约 14 位尾数精度，长内积累加会丢失低位尾数造成收敛漂移；解法是每累加少量步（如 4 次 MMA）即晋升至 CUDA Core 的 FP32 寄存器累加。",
              "关键要点：先查梯范数与样本 batch（排除脏/重复数据与学习率过大）→ 检查 FP8 下溢/上溢与注意力 Max Logit（防 Logit 爆炸）→ 立即回滚至尖峰前检查点并跳过坏批或收紧梯度裁剪/QK-Norm。"
            ]
          }
        ]
      },
      {
        "stageNo": "DOMAIN 04",
        "stageTitle": "后训练对齐、高效微调与 RLVR 慢思考推理",
        "stageGoal": "厘清基座模型向指令助手与慢思考推理模型的演进路径，吃透 SFT/LoRA、RLHF-PPO/DPO 偏好推导、GRPO/RLVR 强化学习与测试时算力扩展。",
        "days": "阶段 4 · 后训练",
        "spine": {
          "id": "m-s4",
          "code": "04",
          "depth": "L2",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "指令对齐与慢思考推理主线",
          "sub": "SFT → RLHF/DPO → RLVR",
          "kind": "核心主干",
          "mins": "50 min",
          "tags": [
            "core",
            "story"
          ],
          "prereqs": [
            "m-s3",
            "m-s3-r2"
          ],
          "unlocks": [
            "m-s4-l1",
            "m-s4-l2",
            "m-s4-r1",
            "m-s4-r2",
            "m-s5"
          ],
          "mechanism": "预训练基座只擅长按统计分布续写文本，后训练通过三阶段递进将其塑造成安全、可靠且会深度思考的智能体：SFT 用高质量指令对话与高效微调激活格式遵循与任务边界；偏好对齐（RLHF-PPO / Constitutional AI / DPO）在 KL 散度约束下最大化人类与原则偏好奖励，抑制有害与敷衍输出；2025 年以来，基于数学与代码可验证结果的 RLVR（GRPO/DAPO）激发长思维链反思纠错，开辟测试时算力扩展第二曲线。",
          "formula": "max_{π_θ} 𝔼_{x, y ∼ π_θ}[r_φ(x, y)] − β · D_{KL}(π_θ(y|x) ‖ π_{ref}(y|x))",
          "formulaNote": "π_{ref} 为冻结 SFT 参考策略，β 控制探索与防退化张力（0.01–0.1）；此目标统一导出 PPO、DPO 与 GRPO。",
          "masteryChecks": [
            "闭卷对比 SFT、RLHF-PPO、DPO 与 RLVR（GRPO）的数据需求形态、优化目标差异及各自最擅长的能力边界",
            "从 KL 正则化奖励最大化目标出发，解释惩罚系数 β 过小（奖励劫持）与过大（策略僵化）的双向失效机制",
            "结合具体业务场景，判断何时采用 Prompt/RAG、何时做 LoRA SFT、何时引入偏好对齐或可验证结果强化学习"
          ],
          "pitfalls": [
            "误以为 SFT 可以向模型高效灌输海量新事实知识，实则 SFT 主攻激发风格与格式对齐，强塞未知事实反会放大幻觉",
            "混淆人类主观偏好对齐（RLHF/DPO）与客观可验证奖励强化学习（RLVR），忽略后者完全规避了奖励模型拟合漏洞"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "人类反馈强化学习与后训练范式总览",
              "href": "#/tech/t5",
              "check": {
                "type": "tech_visit",
                "id": "t5"
              }
            },
            {
              "kind": "故事",
              "title": "1-03 指令对齐与对话：让能力朝向请求",
              "href": "#/story/1-03",
              "check": {
                "type": "stories_min",
                "count": 3
              }
            },
            {
              "kind": "结构图",
              "title": "DeepSeek-R1 推理模型后训练档案",
              "href": "#/kb/deepseek-r1",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：SFT 用 (x, y) 监督演示学格式与风格；PPO/RLHF 用偏好对训奖励模型在线采样优化；DPO 直接用 (x, y_w, y_l) 离线隐式优化省掉 RM；RLVR/GRPO 仅需 (x, 可验证标准答案) 靠规则判分驱动长推理。",
            "关键要点：β 过小策略迅速漂离 π_ref，学会钻奖励模型空子（啰嗦奉承、格式投机即 Reward Hacking）；β 过大则被死死拉回参考分布，策略僵化无法吸收新偏好或推理突破。",
            "关键要点：知识时效/事实靠 RAG，格式与话术规范靠 Prompt/少样本，稳定领域风格或工具调用习惯靠 LoRA SFT，价值观偏好靠 DPO/RLHF，数学/代码可验真推理才值得投入 RLVR。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s4-l1",
            "code": "4A",
            "depth": "L2",
            "roles": [
              "beginner",
              "engineer",
              "researcher"
            ],
            "title": "SFT、Packing 与 LoRA",
            "sub": "指令微调 · 块掩码 · 低秩合并",
            "kind": "对齐微调",
            "mins": "55 min",
            "tags": [
              "journey",
              "arena",
              "interview"
            ],
            "prereqs": [
              "m-s4",
              "m-s1-l1"
            ],
            "unlocks": [
              "m-s4-l2",
              "m-s4-r1"
            ],
            "mechanism": "监督微调（SFT）仅对助手回复词元 T_{ans} 计算交叉熵，提问段标签置为 −100；工程上将短样本拼接（Packing）并借 FlashAttention varlen 块对角掩码隔离跨样本串扰，混入通用语料与小学习率控制灾难性遗忘。LoRA 冻结基座 W_0，以低秩旁路 (α/r)·BA 近似权重增量（B 零初始化保起点无扰），推理前可直接线性合并至 W_0 实现零额外延迟。",
            "formula": "L_{SFT} = −(1 / N_{ans}) Σ_{t ∈ T_{ans}} log π_θ(y_t | x, y_{<t}) ;   W_{merged} = W_0 + (α / r) · B A",
            "formulaNote": "N_{ans} 为回复词元数；A ∈ ℝ^{r×d_{in}}、B ∈ ℝ^{d_{out}×r}，秩 r 常取 8–64。",
            "masteryChecks": [
              "在靶场闭卷手撕 LoRA 线性层前向、缩放因子 α/r 及零延迟权重合并逻辑，验证合并前后输出严格一致",
              "阐明 SFT 数据质量与多样性优先于盲目扩量的原则，写出 Packing 跨样本块对角掩码隔离与位置 ID 重置机制",
              "对比全参微调（FFT）、LoRA 与 4-bit NF4 QLoRA 的显存占比、目标层选取（Attention + MLP）与知识注入边界"
            ],
            "pitfalls": [
              "做样本 Packing 时未重置各段样本的 RoPE 位置索引或未隔离因果掩码，导致后一条样本错误关注前一条无关对话",
              "LoRA 将 A 与 B 同时零初始化造成对称死锁梯度为零，或仅微调 Q/V 而遗漏占参大头的 MLP 投影层导致欠拟合"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 05 关 · 对齐：让模型听话",
                "href": "#/journey?stage=j5",
                "check": {
                  "type": "journey",
                  "id": "j5"
                }
              },
              {
                "kind": "手撕",
                "title": "LoRA 低秩适配层前向计算与零延迟权重合并",
                "href": "#/arena/lora-linear",
                "check": {
                  "type": "arena",
                  "slug": "lora-linear"
                }
              },
              {
                "kind": "面经",
                "title": "iv-19 · SFT 数据多样性法则、Packing 掩码隔离与防遗忘工程",
                "href": "#/interviews?qid=iv-19",
                "check": {
                  "type": "interview",
                  "id": "iv-19"
                }
              },
              {
                "kind": "面经",
                "title": "iv-24 · LoRA / QLoRA 秩选择、微调目标层与全参微调边界",
                "href": "#/interviews?qid=iv-24",
                "check": {
                  "type": "interview",
                  "id": "iv-24"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：前向 h = x W_0^T + (α/r)(x A^T) B^T；初始化时 A 高斯随机、B 全零确保初始 ΔW=0；部署合并 W_merged = W_0 + (α/r)·B·A 后完全消除额外推理分支与延迟。",
              "关键要点：千条高多样性精标数据常胜过十万条模板化低质数据；Packing 将多段样本拼入定长序列提升 GPU 利用率，但必须构造块对角注意力掩码阻断跨样本关注，并重置每段 position_ids 及仅对 assistant 回复算 Loss。",
              "关键要点：FFT 需存全量优化器状态（~16Ψ），LoRA 只训低秩适配器省 70%+ 显存，QLoRA 将冻结基座压至 4-bit NF4 并反量化计算；推荐覆盖全 Attention+MLP 线性层；LoRA 擅长学格式/技能激活而非注入海量新事实。"
            ]
          },
          {
            "id": "m-s4-l2",
            "code": "4B",
            "depth": "L2",
            "roles": [
              "beginner",
              "researcher",
              "product"
            ],
            "title": "RLHF-PPO、CAI 与 DPO",
            "sub": "PPO · 原则对齐 · DPO 推导",
            "kind": "偏好对齐",
            "mins": "55 min",
            "tags": [
              "interview",
              "arena"
            ],
            "prereqs": [
              "m-s4",
              "m-s4-l1"
            ],
            "unlocks": [
              "m-s4-r1"
            ],
            "mechanism": "经典 RLHF-PPO 需同驻 Actor、Critic、Reference 与 Reward 四个模型，借 GAE 估词元优势并裁剪步幅，显存昂贵且易触发 Reward Hacking。Constitutional AI 以显式原则清单驱动自我批判与 RLAIF 反馈规模化；DPO 经 Bradley-Terry 与 KL 闭式解把奖励改写为策略对数似然比，省去独立 RM 与在线采样，但离线静态集易生长度偏置与双似然同步下滑。",
            "formula": "L_{CLIP}(θ) = 𝔼[min(r_t Â_t, clip(r_t, 1−ε, 1+ε) Â_t)] ;   L_{DPO} = −𝔼[log σ(β log(r_w / r_l))]",
            "formulaNote": "r_t = π_θ/π_{old}，ε 常取 0.2；DPO 中 r_w、r_l 为优劣回答相对参考似然比，β 取 0.1–0.5。",
            "masteryChecks": [
              "闭卷由 KL 约束最优策略解析解与 Bradley-Terry 模型完整推导出 DPO 损失函数，并写出其对优劣样本的梯度权值 σ(−Δ)",
              "精准核算 PPO 四模型混合精度训练的显存账，阐明 Critic 价值网络的作用及 Reward Hacking 的系统监测与治理手段",
              "对比在线 PPO、离线 DPO 与 Constitutional AI（RLAIF）在分布偏移容忍度、标注成本与长度偏置上的工程权衡"
            ],
            "pitfalls": [
              "认为 DPO 在所有场景下都严格等价并优于在线 PPO，忽略静态偏好集一旦偏离当前策略分布就会触发似然坍塌（好坏回答概率齐跌）",
              "未对偏好样本做长度归一化或去偏采样，导致对齐后模型把啰嗦堆砌格式当成高质量回答的捷径"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "人类反馈强化学习（RLHF）核心机制",
                "href": "#/tech/t5",
                "check": {
                  "type": "tech_visit",
                  "id": "t5"
                }
              },
              {
                "kind": "节点",
                "title": "Constitutional AI 宪法原则对齐体系",
                "href": "#/tech/constitutional-ai",
                "check": {
                  "type": "tech_visit",
                  "id": "constitutional-ai"
                }
              },
              {
                "kind": "面经",
                "title": "iv-20 · RLHF PPO 四模型显存账、GAE 与 Reward Hacking 治理",
                "href": "#/interviews?qid=iv-20",
                "check": {
                  "type": "interview",
                  "id": "iv-20"
                }
              },
              {
                "kind": "面经",
                "title": "iv-21 · DPO 隐式奖励闭式推导、等价前提与似然坍塌剖析",
                "href": "#/interviews?qid=iv-21",
                "check": {
                  "type": "interview",
                  "id": "iv-21"
                }
              },
              {
                "kind": "手撕",
                "title": "DPO / GRPO 偏好对齐与组相对策略损失实现",
                "href": "#/arena/dpo-grpo-loss",
                "check": {
                  "type": "arena",
                  "slug": "dpo-grpo-loss"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：KL 正则最优解满足 π*(y|x) ∝ π_ref(y|x)·exp(r(x,y)/β)，反解出 r(x,y)=β log(π*/π_ref)+β log Z(x)，代入 Bradley-Terry 偏好概率 σ(r_w−r_l) 时配分函数 Z(x) 消去得 L_DPO；梯度权重 σ(−Δ) 自动放大“当前排序出错”样本。",
              "关键要点：PPO 需同时驻留 Actor(训)、Critic(训)、Reference(冻)、Reward(冻) 四套模型，其中前两者均需全套优化器显存；监控需结合 KL 散度、回复长度漂移与外部独立留存裁判防 Reward Hacking。",
              "关键要点：在线 PPO 可随时探索新策略分布但工程复杂显存重；离线 DPO 简单省显存但受制于离线数据集分布偏移与似然同步下降（长度偏置）；CAI 用宪法原则自动生成偏好对大幅压低人工标注成本。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s4-r1",
            "code": "4C",
            "depth": "L3",
            "roles": [
              "researcher"
            ],
            "title": "GRPO、RLVR 与 DAPO",
            "sub": "去 Critic · 可验证奖励 · 修正",
            "kind": "强化推理",
            "mins": "60 min",
            "tags": [
              "arena",
              "interview",
              "story"
            ],
            "prereqs": [
              "m-s4",
              "m-s4-l1",
              "m-s4-l2"
            ],
            "unlocks": [
              "m-s4-r2"
            ],
            "mechanism": "DeepSeek-R1 的 GRPO 对同一问题并行采样 G 条轨迹，用组内奖励均值与标准差直接构造相对优势 Â_i，移除同规模 Critic 网络，近乎减半 RL 显存。结合数学判题与代码单测等可验证奖励（RLVR），模型在长链探索中自发涌现验算与回溯纠错。后续 DAPO 与 Dr.GRPO 通过非对称裁剪（Clip-Higher）、动态过滤零梯度组及去除长度与标准差偏置，稳固熵探索并修复错误长文惩罚衰减。",
            "formula": "Â_i = (r_i − mean(r_{1..G})) / std(r_{1..G}) ;   r_t ∈ [1 − ε_{low}, 1 + ε_{high}]",
            "formulaNote": "G 为同题采样组大小（8–64）；DAPO 将裁剪上界 ε_{high} 放宽至 0.28 以保护低概率探索词元。",
            "masteryChecks": [
              "在靶场闭卷手撕 DPO 与 GRPO 组内相对优势损失函数，正确处理组内零方差保护与词元级掩码均值",
              "解释 GRPO 去除 Critic 后的显存与稳定性收益，并剖析其在超长轨迹下仅靠终局稀疏奖励的信用分配局限",
              "逐条阐述 DAPO 四项修正（Clip-Higher、Dynamic Sampling、Token-Level Loss、Overlong Penalty）与 Dr.GRPO 解决的具体数学偏置"
            ],
            "pitfalls": [
              "同题采样组 G 条全对或全错时未做动态过滤，导致标准差为零、优势全为 0，产生大量浪费算力的无效梯度步",
              "对不同长度回复均做先序列内平均再组内平均，导致长错误回答的每词元惩罚被严重稀释、模型学会拉长废话逃避扣分"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "组相对策略优化 GRPO 原理解析",
                "href": "#/tech/grpo",
                "check": {
                  "type": "tech_visit",
                  "id": "grpo"
                }
              },
              {
                "kind": "手撕",
                "title": "DPO 偏好优化与 GRPO 组内相对优势损失函数",
                "href": "#/arena/dpo-grpo-loss",
                "check": {
                  "type": "arena",
                  "slug": "dpo-grpo-loss"
                }
              },
              {
                "kind": "面经",
                "title": "iv-22 · DeepSeek-R1 GRPO 去 Critic、RLVR 与 DAPO / Dr.GRPO 修正",
                "href": "#/interviews?qid=iv-22",
                "check": {
                  "type": "interview",
                  "id": "iv-22"
                }
              },
              {
                "kind": "故事",
                "title": "5-06 推理扩展：2025 年上半年把思考写成可见的过程",
                "href": "#/story/5-06",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：对同一题采 G 条回复得标量奖励 r_{1..G}，算组内相对优势 Â_i=(r_i−mean)/(std+ε)；当全对或全错 std=0 时需掩码屏蔽（置 0 优势防 NaN/无效梯度），再结合 PPO Clip 与 k3 非负 KL 估计。",
              "关键要点：GRPO 用组内均值替代同等规模的 Critic 价值网络，直接砍掉近半训练显存与 Critic 估计偏差；但在极长思维链下整条轨迹共享单一终局奖励，难以精细归因中间哪一步出错。",
              "关键要点：Clip-Higher 放宽上界 ε_high 防探索熵坍塌；Dynamic Sampling 过滤全 0/全 1 无梯度题组；Token-Level Loss 改按词元平均消除“错答越长梯度越小”偏差；Overlong Penalty 软惩罚截断冗长思考。"
            ]
          },
          {
            "id": "m-s4-r2",
            "code": "4D",
            "depth": "L2",
            "roles": [
              "beginner",
              "researcher",
              "product"
            ],
            "title": "测试时扩展与 PRM / ORM",
            "sub": "慢思考 · 过程监督 · 预算控制",
            "kind": "推理演进",
            "mins": "45 min",
            "tags": [
              "journey",
              "interview"
            ],
            "prereqs": [
              "m-s4",
              "m-s2-r2",
              "m-s3-l1",
              "m-s4-r1"
            ],
            "unlocks": [],
            "mechanism": "随预训练语料增速放缓，测试时算力扩展（Test-Time Compute）沿纵横双轴开辟新曲线：纵向延长单条思维链，令模型经自我校验与回溯攻克竞赛难题；横向并行采样 n 条轨迹，借多数投票、结果奖励模型（ORM）或逐步打分的过程奖励模型（PRM）做 Best-of-N 与树搜索剪枝。工业界进一步引入混合思考与推理预算控制，按题难动态分配思考词元上限，避免简单问答过度思考。",
            "formula": "Pass@k = 1 − C(n − c, k) / C(n, k) ;   Score_{PRM}(y) = min_{t=1..T} p_φ(step_t | x, y_{<t})",
            "formulaNote": "n 为并行采样数、c 为正确数，Pass@k 为无偏覆盖率；PRM 常取各推理步最小正确概率或乘积作为整链置信分。",
            "masteryChecks": [
              "对比纵向慢思考（长 CoT）与横向并行搜索（Best-of-N / Beam / MCTS）在延迟、KV 显存占用与准确率上限上的差异",
              "厘清 ORM（仅判终局）与 PRM（逐步评分）的标注获取方式（如蒙特卡洛回推）、抗 Reward Hacking 能力及适用边界",
              "说明预算强制（Budget Forcing）与混合思考开关如何在简单检索与高难规划任务间实现延迟与精度的最优路由"
            ],
            "pitfalls": [
              "对常识问答或简单分类任务盲目开启深度慢思考，导致数千冗余思考词元拉爆 TTFT/TPOT 与 API 成本却几乎零精度增益",
              "误以为无限拉长思维链必然单调提升正确率，忽略模型在超出训练推理步长后容易陷入循环复读与过度自我怀疑"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 07 关 · 推理模型：先想再答",
                "href": "#/journey?stage=j7",
                "check": {
                  "type": "journey",
                  "id": "j7"
                }
              },
              {
                "kind": "节点",
                "title": "强化学习思维链（RL CoT）演进",
                "href": "#/tech/t10",
                "check": {
                  "type": "tech_visit",
                  "id": "t10"
                }
              },
              {
                "kind": "节点",
                "title": "混合思考与可调推理预算架构",
                "href": "#/tech/hybrid-thinking",
                "check": {
                  "type": "tech_visit",
                  "id": "hybrid-thinking"
                }
              },
              {
                "kind": "面经",
                "title": "iv-23 · 测试时算力扩展、PRM vs ORM 与预算感知推理权衡",
                "href": "#/interviews?qid=iv-23",
                "check": {
                  "type": "interview",
                  "id": "iv-23"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：纵向长 CoT 串行扩展单条深度、利于自我回溯但拉高 E2E 延迟；横向 Best-of-N/MCTS 并行采样可共享前缀 KV 换取更低墙钟延迟，但需额外验证器选优且线性放大并发显存。",
              "关键要点：ORM 只判最终结果易被“错过程蒙对答案”欺骗；PRM 逐推理步打分（常用蒙特卡洛 Rollout 估算步骤续写成功率自动标注），抗过程投机更强但标注贵且跨域泛化弱于规则可验真 ORM。",
              "关键要点：Budget Forcing 通过注入“Wait”延长思考或强插 `</think>` 截断预算；混合思考路由让简单问答走 0/低思考预算保秒回，难题才放开高预算避免算力浪费。"
            ]
          }
        ]
      },
      {
        "stageNo": "DOMAIN 05",
        "stageTitle": "推理部署引擎、硬件 Roofline 与性能优化",
        "stageGoal": "学习 GPU Roofline 硬件双墙、KV 显存精确算账、PagedAttention 调度内核、核采样与量化前缀缓存、投机解码与 PD 分离架构。",
        "days": "阶段 5 · 推理部署",
        "spine": {
          "id": "m-s5",
          "code": "05",
          "depth": "L2",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "高并发推理与硬件双瓶颈",
          "sub": "算力墙 · 带宽墙 · 有效吞吐",
          "kind": "核心主干",
          "mins": "45 min",
          "tags": [
            "core",
            "deep",
            "interview",
            "journey"
          ],
          "prereqs": [
            "m-s4"
          ],
          "unlocks": [
            "m-s5-l1",
            "m-s5-l2",
            "m-s5-r1",
            "m-s5-r2",
            "m-s6"
          ],
          "mechanism": "大模型在线推理在硬件视角分裂为两类截然不同的瓶颈阶段：Prefill 一次并行处理全部输入词元，权重被高频复用，算术强度远超硬件脊点，受制于张量核心算力并主导首字延迟 TTFT；Decode 每步仅生成单个词元，小并发下每次计算均须从 HBM 重读全量权重与 KV Cache，受制于显存带宽并主导字间延迟 TPOT。现代推理引擎的核心使命，是在严格锁定 TTFT 与 TPOT 双重 SLO 下最大化集群有效吞吐 Goodput。",
          "formula": "Goodput = N_{SLO} / T_{win}   |   SLO: TTFT ≤ τ_1 ∧ TPOT ≤ τ_2",
          "formulaNote": "N_{SLO} 为统计窗口 T_{win} 内同时满足首字延迟 τ_1 与字间延迟 τ_2 契约的请求数。",
          "masteryChecks": [
            "能不查资料讲清 Prefill 为何受制于计算算力、Decode 为何受制于 HBM 带宽，并写出二者的切换条件。",
            "能区分总吞吐 TPS 与有效吞吐 Goodput，解释为何盲目拉大并发会击穿 TTFT 或 TPOT 尾延迟契约。",
            "能完整串联显存管理、迭代调度、KV 压缩、投机校验与 PD 分离五大优化手段各自击穿的硬件瓶颈。"
          ],
          "pitfalls": [
            "仅用离线压测峰值 token/s 衡量线上容量，忽略 P99 首字延迟与流式卡顿导致真实 Goodput 跌去过半。",
            "把降低权重精度与增大批大小混为一谈，未区分低并发带宽区与高并发算力区的收益衰减拐点。"
          ],
          "resources": [
            {
              "kind": "深水",
              "title": "五层拆解推理系统：Roofline 带宽墙、PagedAttention 与 PD 分离",
              "href": "#/deep/kv-serving",
              "check": {
                "type": "deep",
                "id": "kv-serving"
              }
            },
            {
              "kind": "节点",
              "title": "推理系统与显存瓶颈：高并发引擎架构原理图",
              "href": "#/tech/serving-systems",
              "check": {
                "type": "tech_visit",
                "id": "serving-systems"
              }
            },
            {
              "kind": "微课",
              "title": "第 09 关 · 推理部署与显存算账闯关自测",
              "href": "#/journey?stage=j9",
              "check": {
                "type": "journey",
                "id": "j9"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：Prefill 并行算全部输入 token，算术强度 ∝ S 超过硬件脊点故 Compute-Bound；Decode 每步读全部权重+KV 仅算 2·B·P 次 FLOPs，低并发时算术强度远低于脊点故 HBM Bandwidth-Bound；临界点在 AI_dec = PeakFLOPs/BW_HBM。",
            "关键要点：TPS 是不计等待的裸吞吐，Goodput 只统计同时满足 TTFT ≤ τ1 且 TPOT ≤ τ2 的有效请求数；并发超拐点后队列排队与 KV 抢占导致尾延迟暴涨，Goodput 反而断崖下跌。",
            "关键要点：PagedAttention 破显存碎片墙，Continuous Batching/Chunked Prefill 破调度气泡与首字阻塞，GQA/MLA/KV 量化破带宽与容量墙，投机解码破串行访存墙，PD 分离破 Prefill/Decode 互扰墙。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s5-l1",
            "code": "5A",
            "depth": "L2",
            "roles": [
              "beginner",
              "engineer",
              "researcher"
            ],
            "title": "Roofline 拐点与显存算账",
            "sub": "脊点推导 · 70B/671B 显存预算",
            "kind": "显存建模",
            "mins": "45 min",
            "tags": [
              "core",
              "deep",
              "journey",
              "lab",
              "interview"
            ],
            "prereqs": [
              "m-s5"
            ],
            "unlocks": [
              "m-s5-l2",
              "m-s5-r1",
              "m-s8-r1"
            ],
            "mechanism": "硬件 Roofline 脊点等于峰值稠密算力除以 HBM 带宽，如 H100 FP16 约 295 FLOPs/Byte。Decode 随并发 B 增大，权重读取被分摊而 KV 线性增长，二者决定转算力区的临界批大小。显存总账须联合计入权重、动态 KV Cache、预填激活峰值与 10%–15% 余量：Llama-3 70B 128K 单请求 KV 达 40 GB，DeepSeek-V3 借 MLA 仅 8.58 GB。",
            "formula": "AI_{dec} = 2 · B · P / (P · b_w + B · KV_{req})   |   M_{KV} = 2 · L · n_{kv} · d_h · S · B · b_{kv}",
            "formulaNote": "P 为激活参数量，b_w 与 b_{kv} 为权重和 KV 字节宽，L、n_{kv}、d_h、S、B 共同决定 KV 显存。",
            "masteryChecks": [
              "能手算 H100、H20 与 A100 的 FP16/FP8 算术强度脊点，并推导出 70B 模型 Decode 转算力受限的临界并发 B。",
              "给定层数 L、GQA 的 KV 头数 n_{kv}、头维 d_h 与精度，能在 2 分钟内精确算出 128K 单请求 KV 显存。",
              "能在显存计算器中核算 DeepSeek-V3 FP8 与 Llama-3 70B BF16 在 8 卡节点扣留激活余量后的最大并发数。"
            ],
            "pitfalls": [
              "直接拿 GPU 规格表上的 2:4 稀疏算力当稠密算力算 Roofline 脊点，导致 TTFT 理论估值乐观整整 2 倍。",
              "用旧版 MHA 公式按全部 Q 头数估算 GQA/MLA 模型显存，或漏算词表 128K 末层 Logits 激活尖峰导致上线 OOM。"
            ],
            "resources": [
              {
                "kind": "深水",
                "title": "推理系统与 Roofline 性能建模：算术强度与显存账",
                "href": "#/deep/kv-serving",
                "check": {
                  "type": "deep",
                  "id": "kv-serving"
                }
              },
              {
                "kind": "微课",
                "title": "第 09 关 · 推理部署、KV Cache 与显存预算精讲",
                "href": "#/journey?stage=j9",
                "check": {
                  "type": "journey",
                  "id": "j9"
                }
              },
              {
                "kind": "实验",
                "title": "显存计算器实验室：实测 70B 与 DeepSeek-V3 并发上限",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              },
              {
                "kind": "面经",
                "title": "iv-13 · Prefill 与 Decode Roofline 算术强度与双瓶颈切换",
                "href": "#/interviews?qid=iv-13",
                "check": {
                  "type": "interview",
                  "id": "iv-13"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：脊点 AI* = PeakFLOPs / BW_HBM：H100 FP16 ≈ 989T/3.35T ≈ 295 FLOPs/B，A100 ≈ 312/2.04 ≈ 153，H20 ≈ 148/4.0 ≈ 37（极易提前转算力受限）；FP8 算力翻倍且权重减半使 AI 翻倍。",
              "关键要点：套用 2·L·n_kv·d_h·S·b_kv；如 Llama-3 70B (80L, 8 KV, 128d, BF16=2B) 单 token 320 KiB × 131,072 = 40 GiB/请求（FP8 KV 减半为 20 GiB）。",
              "关键要点：总卡显存 × 安全利用率（如 88–90%）减去总权重显存与激活缓冲后，除以单路目标上下文 KV 即得最大并发；如 DeepSeek-V3 FP8 权重 ~671 GB 跑 8×H200(1128 GB) 余 ~340 GB 可撑数十路 128K。"
            ]
          },
          {
            "id": "m-s5-l2",
            "code": "5B",
            "depth": "L3",
            "roles": [
              "engineer",
              "researcher"
            ],
            "title": "PagedAttention 与分块预填",
            "sub": "虚拟页表 · 连续批 · 分块预填",
            "kind": "调度内核",
            "mins": "50 min",
            "tags": [
              "core",
              "interview",
              "case"
            ],
            "prereqs": [
              "m-s5",
              "m-s5-l1"
            ],
            "unlocks": [
              "m-s5-r2",
              "m-s6"
            ],
            "mechanism": "静态按最大长度连续预分配 KV，令显存内外碎片浪费高达 60%–80%。PagedAttention 借鉴操作系统虚拟页表将 KV 切为定长物理块按需分配，把浪费压至末块半页以内，并借写时复制支持共享前缀。迭代级连续批处理在吐出 EOS 后立即回收槽位，配合 Chunked Prefill 将长提示切块与 Decode 混排，既锁死单步延迟上界又消除 GPU 算力空泡，避免 70B 抢占雪崩与 OOM。",
            "formula": "Waste_{max} = (B_{blk} − 1) / S_{avg} ,  𝔼[Waste] = (B_{blk} − 1) / (2 · S_{avg})   |   T_{step} = max(T_{comp}, T_{mem})",
            "formulaNote": "B_{blk} 为页块词元数（常取 16），S_{avg} 为均长：最坏上界为 (B_{blk} − 1) / S_{avg}，均匀分布期望浪费为 (B_{blk} − 1) / (2 · S_{avg})；T_{step} 受分块预填算力与权重/KV 带宽墙共同约束。",
            "masteryChecks": [
              "能画出逻辑块到物理块的 Block Table 映射与写时复制流程，区分并算出页大小 B_{blk}=16 时的内部碎片最坏上界 (B_{blk}−1)/S_{avg} 与均匀分布期望 (B_{blk}−1)/(2·S_{avg})。",
              "能阐明 Chunked Prefill 如何调节 max_num_batched_tokens 平衡长文 TTFT 与在途请求 TPOT 抖动。",
              "面对 70B 高并发 OOM 与 num_preemptions_total 飙升，能用监控指标定位抢占雪崩并给出参数调优方案。"
            ],
            "pitfalls": [
              "误以为启用 PagedAttention 就能消除所有 OOM，仍放任 max_num_seqs 与显存利用率贴边触发大规模 Swap/Recompute。",
              "将 Chunked Prefill 块大小设得过小（如 128），导致长提示词被迫切分百次、重复读权重拖垮整体吞吐。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "推理系统与显存瓶颈：分页管理与迭代级调度",
                "href": "#/tech/serving-systems",
                "check": {
                  "type": "tech_visit",
                  "id": "serving-systems"
                }
              },
              {
                "kind": "面经",
                "title": "iv-14 · PagedAttention 虚拟页表映射、碎片消除与 Copy-on-Write",
                "href": "#/interviews?qid=iv-14",
                "check": {
                  "type": "interview",
                  "id": "iv-14"
                }
              },
              {
                "kind": "面经",
                "title": "iv-15 · Continuous Batching 与 Chunked Prefill 尾延迟权衡",
                "href": "#/interviews?qid=iv-15",
                "check": {
                  "type": "interview",
                  "id": "iv-15"
                }
              },
              {
                "kind": "沙盘",
                "title": "故障排障沙盘：70B 模型上线高并发 OOM 抢救实录",
                "href": "#/practice?mode=cases&case=case-oom-70b",
                "check": {
                  "type": "case",
                  "id": "case-oom-70b"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：逻辑块按序索引、通过 Block Table 映射到非连续物理块消除外部碎片；共享前缀多请求指向同物理块并维护 refcount，写入新私有 token 时若 refcount>1 触发 CoW 拷贝；末块最坏浪费 B_blk−1、均匀期望 (B_blk−1)/2。",
              "关键要点：Chunked Prefill 把超长 prompt 切成固定块（受 max_num_batched_tokens 约束）与在途 Decode 混批调度，避免 100K Prefill 独占 GPU 数秒造成其他用户 TPOT 严重卡顿。",
              "关键要点：监控 GPU KV Cache 使用率逼近 100% 且 num_preemptions_total 飙升即发生抢占/重算雪崩；立即下调 max_num_seqs / max_model_len、开启 FP8 KV Cache 或扩容节点，并复核前缀缓存命中率。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s5-r1",
            "code": "5C",
            "depth": "L2",
            "roles": [
              "beginner",
              "engineer",
              "researcher"
            ],
            "title": "核采样、KV 量化与前缀缓存",
            "sub": "核采样算子 · FP8 KV · 前缀复用",
            "kind": "采样缓存",
            "mins": "45 min",
            "tags": [
              "arena",
              "lab",
              "interview",
              "case"
            ],
            "prereqs": [
              "m-s5",
              "m-s5-l1"
            ],
            "unlocks": [
              "m-s5-r2",
              "m-s6-r1"
            ],
            "mechanism": "解码采样先经温度 T 重塑词表 Logits 分布，再由 Top-k 与 Top-p 核采样裁剪长尾噪声并重归一化，控制生成确定性与多样性。长上下文与多轮场景下，KV 量化与前缀缓存提供两条正交加速路径：FP8 KV 以近零损精度把显存与解码带宽砍半，INT4 须采用 Key 逐通道、Value 逐词元策略防离群值失真；RadixAttention 基数树跨请求复用系统提示与历史 KV，将重复 Prefill 耗时压低一个量级。",
            "formula": "p_i(T) = exp(z_i / T) / Σ_{j ∈ V_p} exp(z_j / T)   |   TTFT_{eff} ≈ (1 − r_{hit}) · TTFT_{full} + KV_{hit} / BW_{tier}",
            "formulaNote": "V_p 为核采样截断后最小词元子集；r_{hit} 为前缀树缓存命中率，BW_{tier} 为 HBM/DRAM 分级读带宽。",
            "masteryChecks": [
              "能在手撕靶场闭卷实现温度缩放、Top-k 与 Top-p 核采样过滤，正确处理 T→0 贪心边界与首个越界词元保留。",
              "能解释为何 INT4 KV 量化必须区分 Key 逐通道与 Value 逐词元粒度，以及 FP8 KV 在解码带宽墙上的定量收益。",
              "能排查 128K 长文 TTFT 飙升根因：定位动态时间戳破坏前缀哈希命中并设计稳定的静态前置提示布局。"
            ],
            "pitfalls": [
              "Top-p 过滤实现时直接丢弃使累计概率首次超过 p 的那个词元，导致单高概率词元场景出现空候选集崩溃。",
              "在系统提示词开头插入当前秒级时间或随机请求号，导致 RadixAttention 前缀树命中率归零、128K 反复重算。"
            ],
            "resources": [
              {
                "kind": "实验",
                "title": "采样分布实验室：实时调节 Temperature、Top-k 与 Top-p 曲线",
                "href": "#/labs?tab=sampling",
                "check": {
                  "type": "lab",
                  "id": "sampling"
                }
              },
              {
                "kind": "手撕",
                "title": "温度缩放、Top-k 与 Top-p（Nucleus）核采样分布过滤",
                "href": "#/arena/topp-topk-sampling",
                "check": {
                  "type": "arena",
                  "slug": "topp-topk-sampling"
                }
              },
              {
                "kind": "面经",
                "title": "iv-16 · KV Cache 量化（FP8 / INT4 KIVI）与前缀树缓存工程深度",
                "href": "#/interviews?qid=iv-16",
                "check": {
                  "type": "interview",
                  "id": "iv-16"
                }
              },
              {
                "kind": "沙盘",
                "title": "故障排障沙盘：128K 长上下文 TTFT 飙升 12 秒定位",
                "href": "#/practice?mode=cases&case=case-ttft-128k",
                "check": {
                  "type": "case",
                  "id": "case-ttft-128k"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：先做 T=0 贪心特判（直接 argmax 置 100%）；T>0 时 logits/T 后 Safe Softmax 排序，Top-k 截断前 k，Top-p 按累积概率截断并必须保留首个使累积和越过 p 的词元，最后重新归一化。",
              "关键要点：Key 通道维存在稳定离群通道故 INT4 需按通道（per-channel）量化，Value 离群点集中在少数 token 故需按词元（per-token）量化；FP8 KV 减半显存占用与解码 KV 搬运，几乎零精度损失。",
              "关键要点：动态时间戳/随机 request_id 放进 System Prompt 头部会导致 Radix/Prefix Hash 从第 1 块就失配；必须将静态系统指令、工具定义、公共文档严格前置，把动态变量统一放到末尾。"
            ]
          },
          {
            "id": "m-s5-r2",
            "code": "5D",
            "depth": "L3",
            "roles": [
              "engineer",
              "researcher"
            ],
            "title": "投机解码、MTP 与 PD 分离",
            "sub": "无损拒绝校验 · 多词元预测 · 池化分离",
            "kind": "解码加速",
            "mins": "50 min",
            "tags": [
              "core",
              "arena",
              "interview",
              "deep"
            ],
            "prereqs": [
              "m-s5",
              "m-s5-l2",
              "m-s5-r1"
            ],
            "unlocks": [
              "m-s6",
              "m-s8-r1"
            ],
            "mechanism": "小并发 Decode 存在巨大算力闲置：投机解码用轻草稿或原生多词元预测头 MTP 串联起草 γ 个候选词元，再由主模型单次并行前向一次校验全部 γ+1 位置；经由残差分布修正拒绝采样，可严格证明输出分布与目标模型完全无损等价。在集群架构层，Prefill-Decode 分离把算力密集的预填池与带宽密集的解码池物理拆解，经 RDMA 零拷贝迁移 KV，完全消除长短请求混排互扰并让两端采用各自最优的并行策略与硬件规格。",
            "formula": "Speedup ≈ (1 − α^{γ+1}) / [(1 − α) · (γ · c + 1)]   |   T_{xfer} = L · d_{kv} · S · b_{kv} / BW_{RDMA}",
            "formulaNote": "α 为单步接受率，γ 为草稿步长，c 为草稿与主模型耗时比；T_{xfer} 须远小于 Prefill 算力耗时。",
            "masteryChecks": [
              "能在手撕靶场写出投机解码严格无损拒绝采样校验逻辑，并手推接受率 α 下每步期望产出与加速比公式。",
              "能对比外挂小模型、EAGLE 特征头与 DeepSeek-V3 原生 MTP 在显存管理、树状校验与高并发衰减上的差异。",
              "能核算 GQA 与 MLA 模型在 400Gbps InfiniBand RDMA 下传输 32K KV 的耗时，给出 PD 分离的盈亏前提。"
            ],
            "pitfalls": [
              "在拒绝位置直接回退到目标模型原分布重采样而非残差分布 max(0, p − q) 归一化，破坏严格无损分布保证。",
              "在跨机仅配低速以太网或高并发算力已饱和的场景硬上 PD 分离与投机解码，反而因网络传输与校验算力开销倒退。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "多词元预测 MTP：训练增密与推理原生投机解码协同",
                "href": "#/tech/mtp",
                "check": {
                  "type": "tech_visit",
                  "id": "mtp"
                }
              },
              {
                "kind": "手撕",
                "title": "投机解码（Speculative Decoding）无损拒绝采样校验",
                "href": "#/arena/speculative-verify",
                "check": {
                  "type": "arena",
                  "slug": "speculative-verify"
                }
              },
              {
                "kind": "面经",
                "title": "iv-17 · 投机解码 / EAGLE / MTP 加速比上界与无损分布证明",
                "href": "#/interviews?qid=iv-17",
                "check": {
                  "type": "interview",
                  "id": "iv-17"
                }
              },
              {
                "kind": "面经",
                "title": "iv-18 · Prefill-Decode 分离架构与 RDMA KV 传输成本核算",
                "href": "#/interviews?qid=iv-18",
                "check": {
                  "type": "interview",
                  "id": "iv-18"
                }
              },
              {
                "kind": "复盘",
                "title": "生产推理排障实录：长上下文 TTFT 飙升与 KV Cache 溢出定位框架",
                "href": "#/blog/long-context-ttft-kvcache-oom-postmortem",
                "check": {
                  "type": "route_visit",
                  "id": "blog"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解推理系统：Roofline 带宽墙、PagedAttention 与 PD 分离",
                "href": "#/deep/kv-serving",
                "check": {
                  "type": "deep",
                  "id": "kv-serving"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：草稿模型连猜 γ 步，目标模型单次前向并行校验；若 p(x) ≥ q(x) 直接接受，否则以 p(x)/q(x) 接受，拒绝时从 norm(max(0, p−q)) 重采保证输出分布与目标模型数学严格同分布；期望步长 (1−α^{γ+1})/(1−α)。",
              "关键要点：外挂小模型需多管一套权重/词表对齐；EAGLE 复用主模型倒数层隐状态做轻量预测头且支持树状验证；DeepSeek-V3 原生 MTP 训练推理同构、共享嵌入与主干；但大 Batch 算力受限时三者加速比均会收窄。",
              "关键要点：400Gbps IB 有效带宽约 40–45 GB/s；GQA 70B 32K KV 约 10 GiB 传 ~230 ms，而 MLA 32K 仅 ~2.1 GiB 传 ~50 ms；只有当传输耗时显著小于 Prefill 且可流水掩盖，PD 分离才跑出正向收益。"
            ]
          }
        ]
      },
      {
        "stageNo": "DOMAIN 06",
        "stageTitle": "上下文工程、生产级 RAG 与智能体系统",
        "stageGoal": "从提示词学习系统级上下文工程，构建高召回低幻觉混合 RAG、零语法错约束解码及并发容错 MCP 智能体沙盒。",
        "days": "阶段 6 · 应用系统",
        "spine": {
          "id": "m-s6",
          "code": "06",
          "depth": "L2",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "上下文、RAG 与智能体总纲",
          "sub": "信息预算 · 检索锚定 · 工具调用",
          "kind": "核心主干",
          "mins": "40 min",
          "tags": [
            "core",
            "journey"
          ],
          "prereqs": [
            "m-s5",
            "m-s5-l2",
            "m-s5-r2"
          ],
          "unlocks": [
            "m-s6-l1",
            "m-s6-l2",
            "m-s6-r1",
            "m-s6-r2",
            "m-s7"
          ],
          "mechanism": "将静态语言模型转化为可靠生产系统，核心在于系统级上下文工程：把有限的注意力预算动态分配给系统指令、外部检索证据、分层工作记忆与工具交互轨迹。单纯依赖超长窗口硬塞全量文档会触发有效信噪比坍塌与成本飙升；生产应用架构因此收敛为四大正交支柱——上下文预算与记忆压缩、混合检索与重排知识锚定、FSM/CFG 确定性结构化输出，以及带权限沙盒和分布式幂等保护的并发智能体编排层。",
          "formula": "S_{ctx} = S_{sys} + S_{rag} + S_{mem} + S_{tool} ≤ L_{eff}   |   SNR_{ctx} = I(Y ; C_{rel}) / S_{ctx}",
          "formulaNote": "L_{eff} 为模型有效推理窗口（远小于标称上限），I(Y ; C_{rel}) 为有效证据信息量，决定上下文信噪比。",
          "masteryChecks": [
            "能区分标称上下文长度与有效上下文长度 L_{eff}，给出系统提示、检索证据与工具历史四类预算的分配原则。",
            "面对企业知识库问答或长程编码任务，能判断何时优先改上下文与 RAG、何时引入工具循环、何时才需要微调。",
            "能画出生产级智能体从意图路由、混合检索、约束解码到沙盒执行与失败自愈的完整端到端状态机。"
          ],
          "pitfalls": [
            "迷信百万级标称窗口而取消检索与摘要裁剪，导致关键事实被淹没在海量低质日志中且单次调用成本失控。",
            "把应用落地全部归结为调几句提示词或盲目 SFT，忽视检索召回、协议校验与工具幂等性等决定上线成败的工程环节。"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "检索增强与上下文工程：信息预算与检索漏斗",
              "href": "#/tech/rag-context-engineering",
              "check": {
                "type": "tech_visit",
                "id": "rag-context-engineering"
              }
            },
            {
              "kind": "节点",
              "title": "智能体与工具编排：控制流、沙盒与状态机架构",
              "href": "#/tech/agent-orchestration",
              "check": {
                "type": "tech_visit",
                "id": "agent-orchestration"
              }
            },
            {
              "kind": "微课",
              "title": "第 10 关 · 智能体、RAG 与模型评测通关自测",
              "href": "#/journey?stage=j10",
              "check": {
                "type": "journey",
                "id": "j10"
              }
            },
            {
              "kind": "题库",
              "title": "系统设计题库：RAG、上下文工程与 Agent 生产情景题",
              "href": "#/practice?domain=systems",
              "check": {
                "type": "scenario_domains",
                "domains": [
                  "systems"
                ],
                "count": 3
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：标称窗口（如 128K/1M）是位置编码支持上限，有效长度 L_eff 是复杂检索/推理不显著掉点的真实区间；预算应固定 System 与输出预留，给检索证据设上限并压缩冷对话历史。",
            "关键要点：缺最新私域事实用 RAG，需查外部状态/执行动作上 Agent 工具循环，仅当提示词+RAG 无法满足稳定输出风格、极低延迟小模型蒸馏或专业格式纪律时才启动微调。",
            "关键要点：处理流程：输入风控/意图路由 → 混合检索+重排 → 上下文装配 → FSM/CFG 结构化工具调用 → 最小权限沙盒执行 → 结构化错误回传自愈 → 输出溯源护栏与审计。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s6-l1",
            "code": "6A",
            "depth": "L1",
            "roles": [
              "beginner",
              "engineer",
              "product"
            ],
            "title": "上下文学习与分层记忆压缩",
            "sub": "ICL 边界 · 上下文腐烂 · 记忆分层",
            "kind": "记忆工程",
            "mins": "40 min",
            "tags": [
              "core",
              "journey",
              "interview"
            ],
            "prereqs": [
              "m-s6"
            ],
            "unlocks": [
              "m-s6-l2",
              "m-s6-r2"
            ],
            "mechanism": "少样本上下文学习（ICL）无需更新权重即可借示例引导隐式任务分布，但其效果对示例排序、指令冲突与位置衰减高度敏感。长程 Agent 运行数十轮后，冗余工具原始输出与过期试错日志会在远未触及窗口上限时诱发上下文腐烂（Context Rot），表现为指令遵循下滑与注意力迷失中段。工程治理须建立工作记忆、阶段性结构化摘要与外部持久化状态三级分层体系，仅保留高信噪比决策轨迹并维持前缀稳定性以兼得缓存折扣。",
            "formula": "Ratio_{comp} = S_{raw} / S_{sum}   |   Cost_{hist} = Σ_{t=1}^{K} (S_{p,t} + S_{tool,t}) · (1 − r_{cache,t})",
            "formulaNote": "S_{raw} 与 S_{sum} 为原始与压缩历史长度；K 轮交互须截断工具输出并维护前缀缓存命中率 r_{cache,t}。",
            "masteryChecks": [
              "能解释少样本提示（Few-shot ICL）与指令微调的能力边界，说明长提示中段信息遗忘的工程规避手段。",
              "能诊断长程 Agent 的上下文腐烂症状，设计「热轮次原文 + 冷轮次摘要 + 外部键值记忆」三层压缩策略。",
              "能量化每轮全量回放历史对话引发的平方级输入词元成本膨胀，以及定点压缩结合前缀缓存的降本幅度。"
            ],
            "pitfalls": [
              "对工具返回的数万字网页正文或完整报错堆栈不经截断直接拼入对话历史，两轮内耗尽有效注意力预算。",
              "每轮动态改写系统提示或频繁重排前置摘要，破坏服务端 Prompt Caching 前缀匹配导致延迟和费用双飙升。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 04 关 · 提示与上下文学习原理及交互闯关",
                "href": "#/journey?stage=j4",
                "check": {
                  "type": "journey",
                  "id": "j4"
                }
              },
              {
                "kind": "节点",
                "title": "少样本上下文学习（t4）：从示例诱导到指令边界",
                "href": "#/tech/t4",
                "check": {
                  "type": "tech_visit",
                  "id": "t4"
                }
              },
              {
                "kind": "面经",
                "title": "iv-27 · 长程 Agent 上下文腐烂、上下文工程与分层记忆压缩",
                "href": "#/interviews?qid=iv-27",
                "check": {
                  "type": "interview",
                  "id": "iv-27"
                }
              },
              {
                "kind": "节点",
                "title": "检索增强与上下文工程：记忆分层与缓存友好排布",
                "href": "#/tech/rag-context-engineering",
                "check": {
                  "type": "tech_visit",
                  "id": "rag-context-engineering"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：ICL 不更新权重（Δθ=0），适合快速切换少量示例与任务定义，但受窗口成本与示例排序敏感限制；对抗“中间迷失”应将关键指令与最高分检索片段置首尾，并精简无关噪声。",
              "关键要点：症状为随轮次增长遗忘早期约束、重复无效调用或被脏工具日志带偏；三层策略：保留最近 k 轮热原文 + 将冷轮次与冗长工具回包折叠为结构化摘要 + 关键事实写入外部 KV 长期记忆。",
              "关键要点：K 轮对话无压缩全量重放的累计输入 token 呈 K(K+1)/2 平方级膨胀；配合静态前缀稳定布局实现 >70% Prefix Cache 命中与定点冷轮压缩，可将长会话成本削减 60%–80%。"
            ]
          },
          {
            "id": "m-s6-l2",
            "code": "6B",
            "depth": "L2",
            "roles": [
              "engineer",
              "product"
            ],
            "title": "混合 RAG 与幻觉根因治理",
            "sub": "BM25+向量 · RRF · 证据锚定",
            "kind": "混合检索",
            "mins": "45 min",
            "tags": [
              "core",
              "interview",
              "case",
              "paper"
            ],
            "prereqs": [
              "m-s6",
              "m-s6-l1"
            ],
            "unlocks": [
              "m-s6-r2",
              "m-s8-l2"
            ],
            "mechanism": "纯稠密向量检索面对错误码、产品型号与专有名词存在语义平滑盲区。生产级 RAG 标配三阶漏斗：BM25 稀疏词法与稠密向量双路召回经 RRF 无参倒排融合，再由 Cross-Encoder 重排精筛 Top-K；同时采用小块索引检索、大块父文档回填解耦精度与语境完整性。治理 28% 高幻觉率必须把故障正交拆解为召回缺失、切片断义、旧文档污染与生成越界四层，配合片段级引用锚定与无证据显式拒答机制支持审计。",
            "formula": "RRF(d) = Σ_{m=1}^{M} (k + rank_m(d))^{−1}   |   Faithfulness = N_{cited} / N_{claims}",
            "formulaNote": "rank_m(d) 为文档 d 在第 m 路召回的名次（平滑常数 k 常取 60）；Faithfulness 衡量断言证据忠实率。",
            "masteryChecks": [
              "能手写 RRF 倒排融合评分公式，解释为何相比线性加权它对 BM25 与余弦相似度量纲差异天然免疫。",
              "面对企业知识库 28% 幻觉率，能用 Recall@K、MRR 与忠实度指标区分检索层失误还是生成层臆造。",
              "能设计父子文档切分、表格结构化解析、文档版本生效时间过滤与句级引用溯源四项生产治理方案。"
            ],
            "pitfalls": [
              "只调高大模型参数规模或更换提示词，却未发现幻觉主因是 PDF 跨页表格切碎与过期制度文档未清理。",
              "把检索粗排 Top-50 原封不动塞进提示词而不做 Cross-Encoder 重排与阈值截断，反而引入大量噪声诱发编造。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-25 · 生产级 RAG：BM25+Dense 混合检索、RRF、重排与切分解耦",
                "href": "#/interviews?qid=iv-25",
                "check": {
                  "type": "interview",
                  "id": "iv-25"
                }
              },
              {
                "kind": "沙盘",
                "title": "故障治理沙盘：企业知识库 RAG 幻觉率 28% 根因定位",
                "href": "#/practice?mode=cases&case=case-rag-hallucination",
                "check": {
                  "type": "case",
                  "id": "case-rag-hallucination"
                }
              },
              {
                "kind": "论文",
                "title": "顶会文献脉络：检索增强生成与长上下文评测经典论文",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 2
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：RRF(d) = Σ 1/(k + rank_i(d))（常取 k=60）；它只依赖各路召回排名而非原始分值，天然屏蔽 BM25 无界词频分与稠密向量 [−1,1] 余弦分的量纲差异。",
              "关键要点：先测 Recall@K 与 MRR 看正确证据是否进前 K（若低则查切分/召回/重排）；若证据已在上下文仍胡说（Faithfulness 低），则属生成层臆造，需加强拒答约束与句级证据绑定。",
              "关键要点：小块检索保精准 + 召回父文档补上下文；表格转 Markdown/HTML 保留行列结构防拆碎；元数据过滤生效日期剔除过期制度；要求模型输出 chunk_id 句级引用并在后置校验无源即拒答。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s6-r1",
            "code": "6C",
            "depth": "L3",
            "roles": [
              "engineer"
            ],
            "title": "结构化输出与 FSM/CFG 解码",
            "sub": "语法掩码 · 零格式破损 · 延迟陷阱",
            "kind": "约束解码",
            "mins": "40 min",
            "tags": [
              "core",
              "interview"
            ],
            "prereqs": [
              "m-s6",
              "m-s5-r1"
            ],
            "unlocks": [
              "m-s6-r2",
              "m-s8-l2"
            ],
            "mechanism": "仅靠提示词约束输出 JSON 在规模化调用中仍有 2%–5% 格式破损率，足以阻断下游写库与工作流解析。约束解码在每步采样前，基于有限状态机（FSM）或面向嵌套语法的上下文无关文法（CFG），将非法词元 Logits 掩码置为 −∞，从数学上保证 100% 语法合规。工程落地须用预编译位图缓存与跳转表（如 XGrammar）把每步掩码压至微秒级，同时避免过早强制字段顺序挤压思考预算导致逻辑降智。",
            "formula": "z'_v = z_v  (v ∈ V_{valid}(s_t))   ;   z'_v = −∞  (v ∉ V_{valid}(s_t))   |   T_{mask} = c_{bit} · V / W_{simd}",
            "formulaNote": "V_{valid}(s_t) 为当前语法状态 s_t 允许的词元子集，V 为词表规模，W_{simd} 为位图向量宽。",
            "masteryChecks": [
              "能完整描述从 JSON Schema 编译 DFA/FSM 到解码每步生成词表位掩码并叠加至 Logits 的执行流水线。",
              "能区分正则/FSM 与下推自动机/CFG 的表达边界（如任意嵌套结构与 SQL 语法），并解释预计算跳转加速原理。",
              "能说明强行约束字段顺序（先结论后理由）如何损害推理精度，并给出「先自由思考字段、后枚举结论」的 Schema 设计。"
            ],
            "pitfalls": [
              "在每次推理请求实时编译大型嵌套 Schema 语法状态机而不做缓存，导致首字 TTFT 凭空增加数百毫秒。",
              "把高复杂推理任务的 Schema 设计成首字段即输出布尔结论，剥夺模型自回归展开中间推导的词元预算，导致准确率暴跌。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-26 · 结构化输出与 FSM/CFG 约束解码零幻觉原理及延迟陷阱",
                "href": "#/interviews?qid=iv-26",
                "check": {
                  "type": "interview",
                  "id": "iv-26"
                }
              },
              {
                "kind": "节点",
                "title": "智能体与工具编排：强协议 Schema 与约束调用机制",
                "href": "#/tech/agent-orchestration",
                "check": {
                  "type": "tech_visit",
                  "id": "agent-orchestration"
                }
              },
              {
                "kind": "题库",
                "title": "系统工程题库：结构化输出与推理接口容错情景演练",
                "href": "#/practice?domain=systems",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "systems"
                  ],
                  "count": 4
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：离线将 JSON Schema / Regex 编译成 DFA/FSM 状态机，解码每步依据当前状态查预计算合法词元位掩码（bitmask），将非法词元 logits 置 −∞ 后再采样，并按选中 token 推进状态机。",
              "关键要点：正则/FSM 无法表达任意深度的括号/JSON 递归嵌套或完整 SQL 语法，需下推自动机/CFG（如 XGrammar/Outlines）；通过离线将上下文无关词元预编成压缩位图，把每步掩码开销压到亚毫秒级。",
              "关键要点：强制先输出枚举结论会剥夺模型自回归中间演算空间，使复杂分类/推理准确率明显跌落；最佳实践是在 Schema 中将 `reasoning`/`evidence` 字段排在 `verdict` 结论字段之前。"
            ]
          },
          {
            "id": "m-s6-r2",
            "code": "6D",
            "depth": "L2",
            "roles": [
              "beginner",
              "engineer",
              "product"
            ],
            "title": "Agent 工具编排与 MCP 沙盒",
            "sub": "DAG 并发 · 幂等键 · 最小权限隔离",
            "kind": "代理编排",
            "mins": "45 min",
            "tags": [
              "core",
              "journey",
              "interview"
            ],
            "prereqs": [
              "m-s6",
              "m-s6-l1",
              "m-s6-l2",
              "m-s6-r1"
            ],
            "unlocks": [
              "m-s7",
              "m-s8-l2"
            ],
            "mechanism": "生产级智能体不能将模型的 Tool Call 视为可信本地函数，而必须视作不可靠客户端发起的分布式 RPC。可靠编排层由四大工程支柱构成：对无依赖只读调用执行 DAG 并发扇出压低关键路径延迟；通过标准化 MCP 协议与容器化微沙盒隔离文件、网络与凭据权限；以结构化可修复错误反馈引导有界自愈并设置最大步数熔断；对一切资金、工单与写操作强制幂等键与人工确认闸门，防止网络超时重试或提示注入诱发不可逆破坏。",
            "formula": "L_{DAG} = Σ_{e ∈ Crit} t_e   ≪   Σ_{k=1}^{K} t_k   |   P_{succ}(N) = (1 − p_{err} · (1 − p_{rec}))^{N}",
            "formulaNote": "Crit 为工具依赖图关键路径，p_{err} 为单步工具失败率，p_{rec} 为结构化纠错自愈率，N 为链式步数。",
            "masteryChecks": [
              "能说明为何长链条 Agent 的端到端成功率随步数 N 指数衰减，以及结构化错误回传如何显著抬升整体完成率。",
              "能设计并发工具编排器的 DAG 调度与超时隔离策略，区分可安全重试的只读查询与必须加幂等键的写操作。",
              "能基于 MCP 协议设计最小权限工具沙盒，针对间接提示注入（如网页隐藏指令）阻断越权外泄与破坏性调用。"
            ],
            "pitfalls": [
              "将数据库写权限与敏感环境变量直接暴露给无隔离代码执行沙盒，一次间接提示注入即可造成数据外泄或删库。",
              "工具失败时直接把数百行原始异常堆栈抛回模型且不设步数熔断，导致 Agent 陷入无限重复调用烧光词元预算。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 10 关 · 智能体工具调用、RAG 与系统架构闯关",
                "href": "#/journey?stage=j10",
                "check": {
                  "type": "journey",
                  "id": "j10"
                }
              },
              {
                "kind": "面经",
                "title": "iv-28 · Tool Calling 并发编排、有界自愈与分布式幂等性设计",
                "href": "#/interviews?qid=iv-28",
                "check": {
                  "type": "interview",
                  "id": "iv-28"
                }
              },
              {
                "kind": "节点",
                "title": "智能体与工具编排：MCP 协议生态与最小权限沙盒图谱",
                "href": "#/tech/agent-orchestration",
                "check": {
                  "type": "tech_visit",
                  "id": "agent-orchestration"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：串行 N 步且无恢复时成功率为 (1−p)^N 指数衰减（如单步 95% 走 20 步只剩 36%）；将报错压缩为含错误码、字段提示与恢复建议的结构化回包，可把有效单步失效率压低一个量级。",
              "关键要点：无数据依赖的工具调用按 DAG 同层并发执行、总耗时收敛至关键路径；只读查询设超时与指数退避重试，写操作（扣款/发单/改库）必须携带确定性幂等键并限制自动重试。",
              "关键要点：MCP 沙盒遵循最小权限与数据/指令分离：网页或邮件内容严禁直接拼接为高权指令，所有破坏性/外发类工具均须白名单域名、参数范围校验与人工二次确认（HITL）。"
            ]
          }
        ]
      },
      {
        "stageNo": "DOMAIN 07",
        "stageTitle": "原生多模态与全球七厂 2018–2026 演进史",
        "stageGoal": "把握视觉音频原生融合演进方向，通览全站 154 模型架构库（含 136 开源有参显存模型）、七大前沿阵营技术特点与 49 章一线研发史脉络。",
        "days": "阶段 7 · 生态格局",
        "spine": {
          "id": "m-s7",
          "code": "07",
          "depth": "L1",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "多模态统一与七家公司演进",
          "sub": "全模态词元化 · 架构谱系 · 阵营格局",
          "kind": "核心主干",
          "mins": "40 min",
          "tags": [
            "core",
            "story",
            "paper"
          ],
          "prereqs": [
            "m-s6",
            "m-s6-r2"
          ],
          "unlocks": [
            "m-s7-l1",
            "m-s7-l2",
            "m-s7-r1",
            "m-s7-r2",
            "m-s8"
          ],
          "mechanism": "2018 至 2026 年大模型演进呈现出两条交织主线：在模型本体层面，从纯文本稠密预训练发展到稀疏 MoE、MLA/混合线性长上下文、强化学习慢思考，并进一步走向文本、图像、语音与视频统一词元流的全模态融合；在产业格局层面，OpenAI、Anthropic、Google、Meta、DeepSeek、Qwen 与 xAI 七大阵营围绕芯片基础设施、后训练数据飞轮、推理成本曲线与开放权重许可，分化出清晰的能力边界与生态差异。",
          "formula": "N_{tok} = N_{text} + N_{img} + N_{aud}   |   C_{train} ≈ 6 · N_{act} · D_{tok}",
          "formulaNote": "统一词元流将多模态输入折叠为同构序列 N_{tok}；稀疏化使有效训练算力 C_{train} 随激活参数 N_{act} 缩放。",
          "masteryChecks": [
            "能按时间线串起 2018–2026 预训练扩展、指令对齐、原生多模态与测试时推理扩展四次重要变化。",
            "能概括全球七大前沿模型阵营各自的代表架构特征、主力商业模式与开源开放强度差异。",
            "能熟练联动全站全球探索地图、时代演进轴、154 模型架构库（含 136 开源有参显存模型）与 49 章研发史核验任意旗舰规格事实。"
          ],
          "pitfalls": [
            "将单一厂商的封闭宣传口径当成行业通律，忽略芯片栈（GPU vs TPU）、权重许可与推理定价背后的结构性差异。",
            "脱离具体发布快照日期与架构代际泛谈模型强弱，混淆同系列稠密版、稀疏 MoE 版与慢思考推理版的适用边界。"
          ],
          "resources": [
            {
              "kind": "地图",
              "title": "全球探索地图：俯瞰七大厂商坐标与八个演进时代",
              "href": "#/globe",
              "check": {
                "type": "route_visit",
                "id": "globe"
              }
            },
            {
              "kind": "图谱",
              "title": "大模型演进：时间轴与技术里程碑",
              "href": "#/atlas",
              "check": {
                "type": "route_visit",
                "id": "atlas"
              }
            },
            {
              "kind": "图鉴",
              "title": "154 模型架构库：逐层查阅官方核验规格（含 136 开源有参显存模型）",
              "href": "#/kb",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            },
            {
              "kind": "故事",
              "title": "七册 49 章一线研发故事集：还原全球七厂关键决策现场",
              "href": "#/stories",
              "check": {
                "type": "route_visit",
                "id": "stories"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：四次变化：2018–2020 预训练规模化（GPT-1/2/3）→ 2022–2023 指令对齐对话化（ChatGPT/RLHF）→ 2024 原生多模态统一（GPT-4o/Gemini）→ 2024–2026 测试时慢思考与稀疏推理降本（o1/o3/R1/V3）。",
            "关键要点：闭源三强（OpenAI 推理/生态、Anthropic 编程/安全对齐、Google 原生多模态/长窗/TPU 全栈）+ xAI 超大集群实时语料 + 开放权重三杰（DeepSeek MLA/MoE 性价比、Qwen 全尺寸多语开放、Meta 社区生态）。",
            "关键要点：全球地图看阵营与时代分布、时代演进轴看技术分叉、154 模型架构库查核验层数/注意力/KV 字节、49 章研发史核对工程决策背景。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s7-l1",
            "code": "7A",
            "depth": "L2",
            "roles": [
              "beginner",
              "researcher",
              "product"
            ],
            "title": "外挂 ViT vs 原生多模态融合",
            "sub": "动态切片 · M-RoPE · 早期融合",
            "kind": "融合架构",
            "mins": "40 min",
            "tags": [
              "core",
              "journey",
              "interview"
            ],
            "prereqs": [
              "m-s7"
            ],
            "unlocks": [
              "m-s7-l2"
            ],
            "mechanism": "多模态大模型收敛为两条工程路线：外挂视觉编码器（ViT + 投影器，如 Qwen2.5-VL）复用成熟预训练视觉特征，数据效率高且易叠加动态高分辨率切片与 2D M-RoPE，是文档 OCR 与图像理解主力；原生早期融合（如 GPT-4o、Gemini、Llama 4）在输入层直接将视觉与音频块投影入统一 Transformer 残差流，支持低延迟全双工语音对话与跨模态细粒度交互，但对预训练配比与梯度平衡要求极高。",
            "formula": "N_{patch} = H · W / (p^{2} · r_{pool})   |   T_{attn} ∝ (N_{text} + N_{patch})^{2}",
            "formulaNote": "H、W 为图像分辨率，p 为视觉块边长，r_{pool} 为空间压缩倍率；视觉词元数直接主导多模态注意力与 KV 开销。",
            "masteryChecks": [
              "能从数据效率、细粒度视觉感知、端到端语音延迟与训练稳定性四个维度对比外挂 ViT 与原生早期融合取舍。",
              "给定图像分辨率、patch 大小与 2×2 空间合并池化，能口算单张高分文档图片折算的视觉词元数及 KV 显存代价。",
              "能说明动态分辨率切片（AnyRes）与 2D/3D M-RoPE 如何解决传统固定 336×336 缩放导致的表格小字识别失真。"
            ],
            "pitfalls": [
              "在语音实时对话场景误用 ASR+LLM+TTS 级联架构期待获得原生全双工打断与语气韵律理解体验。",
              "忽略高分辨率多图与长视频帧带来的视觉词元爆炸，上线后触发 Prefill 延迟激增与 KV Cache 显存耗尽。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 06 关 · 多模态：不止文字，跨模态表征闯关",
                "href": "#/journey?stage=j6",
                "check": {
                  "type": "journey",
                  "id": "j6"
                }
              },
              {
                "kind": "节点",
                "title": "多模态输入（t8）：外挂 ViT、投影对齐与动态切片",
                "href": "#/tech/t8",
                "check": {
                  "type": "tech_visit",
                  "id": "t8"
                }
              },
              {
                "kind": "节点",
                "title": "原生多模态端到端（t9）：统一词元流与低延迟实时语音",
                "href": "#/tech/t9",
                "check": {
                  "type": "tech_visit",
                  "id": "t9"
                }
              },
              {
                "kind": "面经",
                "title": "iv-30 · 多模态架构取舍：外挂 ViT 晚融合 vs 原生早期融合",
                "href": "#/interviews?qid=iv-30",
                "check": {
                  "type": "interview",
                  "id": "iv-30"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：外挂 ViT+Projector（晚融合）数据效率高、训练快、易复用强文本基座，但细粒度 OCR 与端到端语音延迟受限；原生早期融合统一 token 空间可直通图文音生图与低延迟语音，但训练极吃算力与模态平衡调优。",
              "关键要点：公式 N_patch = (H·W)/(P^2 · r_pool)；例：1024×1024 图、patch=14 且 2×2 合并（r_pool=4）约产生 (73×73)/4 ≈ 1,332 个视觉 token，高并发下将直接占用等量上下文与 KV Cache。",
              "关键要点：AnyRes 将高清文档按长宽比切成多张局部高清子图加全局缩略图避免小字糊成马赛克；2D/3D M-RoPE 将旋转频率分配给时间、高、宽三维坐标，保持图像空间邻接与视频时序结构。"
            ]
          },
          {
            "id": "m-s7-l2",
            "code": "7B",
            "depth": "L1",
            "roles": [
              "beginner",
              "engineer",
              "researcher",
              "product"
            ],
            "title": "154 模型架构库图谱与横评",
            "sub": "官方配置核验 · 开源闭源横评",
            "kind": "架构图谱",
            "mins": "35 min",
            "tags": [
              "core",
              "lab",
              "paper"
            ],
            "prereqs": [
              "m-s7",
              "m-s7-l1"
            ],
            "unlocks": [
              "m-s7-r1"
            ],
            "mechanism": "全站 154 模型架构库（含 136 开源有参显存模型与未披露参数量的闭源旗舰）依据官方论文与开源 config.json 逐层核验构建，并如实标明闭源旗舰的公开披露边界。横向对照可见清晰路线分化：DeepSeek-V3/R1 以 671B 总参、37B 激活叠加 MLA 与细粒度 MoE 压低显存；Gemini 2.5 Pro 依托百万原生窗口与全模态融合领跑长文理解；o3 以高强度测试时思维链结合工具执行刷新推理上限。结构化读卡是理性选型的前提。",
            "formula": "Ratio_{act} = N_{act} / N_{total}   |   Eff_{KV} = Bytes_{MHA} / Bytes_{comp}",
            "formulaNote": "Ratio_{act} 衡量 MoE 稀疏激活比（V3 约 5.5%），Eff_{KV} 衡量 GQA/MLA 的 KV 压缩倍。",
            "masteryChecks": [
              "能直接读懂 DeepSeek-V3、Llama 4 与 Qwen3 的结构矢量图，快速提取层数、注意力压缩机制、激活参数与上下文上限。",
              "能在横向对照工作台并排比对 Gemini 2.5 Pro、o3 与 DeepSeek-R1 的窗口长度、推理模式、披露透明度与部署方式。",
              "能区分官方已证实的架构参数事实与闭源黑盒模型的外部未证实传闻，避免在技术评审中引用伪参数。"
            ],
            "pitfalls": [
              "把 MoE 模型的激活参数量当作静态显存占用，或拿总参数量去估算单词元计算 FLOPs，造成硬件与速度双重误判。",
              "在未核查具体版本快照与是否开启联网/代码执行工具的前提下，把不同评测口径的旗舰模型分数直接横向比较。"
            ],
            "resources": [
              {
                "kind": "图鉴",
                "title": "154 模型架构库：检索 136 开源有参模型与闭源旗舰矢量图",
                "href": "#/kb",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              },
              {
                "kind": "结构图",
                "title": "DeepSeek-V3 671B-A37B 全组件矢量架构与 MLA 规格深潜",
                "href": "#/kb/deepseek-v3",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              },
              {
                "kind": "对照",
                "title": "旗舰横向对照台：Gemini 2.5 Pro vs o3 vs DeepSeek-R1",
                "href": "#/compare?a=gemini-2-5-pro&b=o3&c=deepseek-r1",
                "check": {
                  "type": "route_visit",
                  "id": "compare"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：查看结构图重点抓五项：总层数 L、注意力类型（MHA/GQA/MLA/混合线性）、总参 vs 激活参（MoE 路由+共享专家）、单 token KV 体积与原生上下文窗口。",
              "关键要点：横向对照时同屏比对能力定位（快/慢思考开关）、窗口与输入输出单价、开放权重许可或闭源 API 披露状态，结合自身并发与合规需求落地。",
              "关键要点：模型官方 Technical Report / config.json 公布的为核验事实；闭源模型（如 GPT-4/o3/Claude/Gemini）具体参数量与专家数未公开，技术评审严禁把传闻数字当事实写入预算表。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s7-r1",
            "code": "7C",
            "depth": "L1",
            "roles": [
              "beginner",
              "product"
            ],
            "title": "七家厂商的优势、披露与许可",
            "sub": "竞争优势 · 披露边界 · 权重许可条款",
            "kind": "生态格局",
            "mins": "35 min",
            "tags": [
              "core",
              "interview",
              "story"
            ],
            "prereqs": [
              "m-s7",
              "m-s7-l2"
            ],
            "unlocks": [
              "m-s8-r1"
            ],
            "mechanism": "企业选型须了解七家厂商的技术特点、披露边界与权重许可。OpenAI 与 Anthropic 领跑闭源推理与长程编程智能体生态；Google 凭借自研 TPU 与原生全模态窗口建立垂直优势；DeepSeek 与 Qwen 以 Apache-2.0/MIT 宽松开放权重和成本曲线重塑私有化生态；Meta 社区许可设月活 7 亿、命名与地域条款；xAI 依托超大算力集群快步迭代。核验许可与兼容接口是规避锁定的关键。",
            "formula": "厂商评估四维门禁：私有金标胜率 ≥ 基线  ∧  单月 TCO 达标  ∧  披露/合规条款可审计  ∧  可随时热备切换",
            "formulaNote": "模型选型不是线性加权打分游戏，而是硬约束门禁：许可地域限制、API 静默换模与供应商锁定任意一项触红即应否决。",
            "masteryChecks": [
              "能准确复述七大前沿阵营各自最核心的技术或生态差异，并指出闭源阵营的真实披露边界。",
              "能对比 MIT / Apache-2.0 宽松开源许可与 Meta 社区许可在商用月活门槛、衍生命名与地域限制上的实质区别。",
              "能基于 OpenAI 兼容协议与路由抽象层设计双供应商热备架构，降低单一模型停服或涨价带来的迁移成本。"
            ],
            "pitfalls": [
              "把所有「开放权重」模型统称为无限制开源，未审查社区许可条款导致出海或高月活业务上线前遭法务阻断。",
              "将业务深度耦合在某单一闭源厂商私有工具调用格式或专属扩展参数上，丧失跨模型议价与灾备切换能力。"
            ],
            "resources": [
              {
                "kind": "地图",
                "title": "全球探索地图：七大前沿阵营分布与代际演进坐标",
                "href": "#/globe",
                "check": {
                  "type": "route_visit",
                  "id": "globe"
                }
              },
              {
                "kind": "图谱",
                "title": "时代演进图谱：对比开源与闭源阵营技术路线分叉",
                "href": "#/atlas",
                "check": {
                  "type": "route_visit",
                  "id": "atlas"
                }
              },
              {
                "kind": "面经",
                "title": "iv-31 · 全球七大前沿厂商技术优势与披露边界研判",
                "href": "#/interviews?qid=iv-31",
                "check": {
                  "type": "interview",
                  "id": "iv-31"
                }
              },
              {
                "kind": "故事",
                "title": "4-07 开放权重与统一：许可四条款、四种开放强度与标准接口",
                "href": "#/story/4-07",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：核对各厂主要优势（算力栈/数据飞轮/系统架构/开发者生态），同时明确闭源厂商对参数规模、训练语料配比与内部路由结构的未披露红线。",
              "关键要点：Apache-2.0 / MIT 允许无月活上限自由商用与二次分发；Meta Llama 社区许可含 7 亿 MAU 商业限制、衍生命名要求及特定地区/竞品约束，企业出海或超大规模产品须法务前置核查。",
              "关键要点：业务侧通过统一 OpenAI 兼容抽象层 + 模型能力/提示词版本解耦 + 私有回归评测基线，可在主供应商限流、涨价或停服时小时级无感切流至热备模型。"
            ]
          },
          {
            "id": "m-s7-r2",
            "code": "7D",
            "depth": "L1",
            "roles": [
              "beginner",
              "researcher",
              "product"
            ],
            "title": "49 章研发史与 24 篇顶会",
            "sub": "七厂系统卡 · 旋钮与开关 · 经典论文",
            "kind": "史脉论文",
            "mins": "40 min",
            "tags": [
              "story",
              "paper"
            ],
            "prereqs": [
              "m-s7"
            ],
            "unlocks": [
              "m-s8-l1"
            ],
            "mechanism": "技术决策往往藏在官方系统卡脚注、产品退场记录与奠基论文的推导之中。全站七册 49 章一线研发史与 24 篇顶会论文脉络相互印证：从 Scaling Law 与指令对齐奠基，到 OpenAI 在 o3-mini 与 GPT-4.5 退场间验证测试时推理扩展，再到 Anthropic 将扩展思考做成可限额、可关闭的计费开关并在系统卡自曝思维链忠实度低至 0.19 与误拒抬升。以一手史料和原始论文建立坐标系，能区分宣传表述与技术演进。",
            "formula": "L(N, D) = E + A / N^{α} + B / D^{β}   |   Acc(C_{test}) = Acc_0 + k · ln(C_{test})",
            "formulaNote": "左侧为预训练参数 N 与数据 D 的幂律缩放律，右侧为测试时推理算力 C_{test} 带来的对数收益边界。",
            "masteryChecks": [
              "能结合 1-06 与 2-06 研发故事，说明纯预训练大模型退场与「思考时长参数化、可计费开关」兴起的深层原因。",
              "能从 24 篇顶会脉络中快速定位 Attention、Scaling Laws、FlashAttention、RoPE、DPO、DeepSeek-R1 与 PagedAttention 的核心贡献。",
              "能养成精读模型 System Card 安全章节与评测脚注的习惯，识别思维链忠实度、工具态评测与安全分级披露信息。"
            ],
            "pitfalls": [
              "只靠碎片化短视频和二手自媒体标题跟踪行业进展，误把系统卡的局限性披露或模型快照切换解读为技术倒退。",
              "只背模型版本号而不溯源底层论文与系统卡，在架构评审和面试追问为何放弃旧方案时无法给出第一手实证依据。"
            ],
            "resources": [
              {
                "kind": "故事",
                "title": "研发故事集总览：七大厂商 49 章 2018–2026 编年史",
                "href": "#/stories",
                "check": {
                  "type": "route_visit",
                  "id": "stories"
                }
              },
              {
                "kind": "故事",
                "title": "1-06 推理扩展：把「想多久」变成可以调的旋钮",
                "href": "#/story/1-06",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              },
              {
                "kind": "故事",
                "title": "2-06 推理扩展：把「多想一会儿」做成可限量可计费的开关",
                "href": "#/story/2-06",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "论文",
                "title": "24 篇大模型顶会论文脉络与核心贡献速查表",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：纯靠堆预训练参数与互联网公开文本已逼近语料与边际效益墙，把推理预算做成“按需开启、按思考 token 计费”的参数化开关，成为同时突破难题上限与控制简单请求成本的新范式。",
              "关键要点：精准定位 7 篇地标论文贡献：Transformer(自注意力并行)、Chinchilla(20N 算力最优)、FlashAttention(SRAM IO 感知)、RoPE(复数相对位置)、DPO(免 RM 隐式对齐)、PagedAttention(KV 虚拟分页)、DeepSeek-R1(RLVR 涌现)。",
              "关键要点：读 System Card 必看四项：Pass@1 vs 多数投票/工具态标注、CoT 忠实度与越狱红队通过率、拒答误杀率（Over-refusal）及模型安全能力分级门槛。"
            ]
          }
        ]
      },
      {
        "stageNo": "DOMAIN 08",
        "stageTitle": "评测治理、商业 TCO 账本与企业级护栏",
        "stageGoal": "建立防污染评测与裁判去偏体系，构建企业级回归流水线、多层护栏与 TCO 账本，完成全站手撕、面经与段位总验收。",
        "days": "阶段 8 · 评测治理",
        "spine": {
          "id": "m-s8",
          "code": "08",
          "depth": "L2",
          "roles": [
            "beginner",
            "engineer",
            "researcher",
            "product"
          ],
          "title": "防污染评测、TCO 与验收",
          "sub": "评测治本 · 商业账本 · 全栈段位",
          "kind": "核心主干",
          "mins": "40 min",
          "tags": [
            "core",
            "case",
            "interview"
          ],
          "prereqs": [
            "m-s7"
          ],
          "unlocks": [
            "m-s8-l1",
            "m-s8-l2",
            "m-s8-r1",
            "m-s8-r2"
          ],
          "mechanism": "大模型从演示样机迈向严肃生产，还需要工程治理和商业评估。没有防污染的私有评测基准，模型升级必然陷入提示词漂移与静默退化；没有按爆炸半径分级的输入输出护栏与慢思考交互折中，幻觉与尾延迟将直接摧毁用户信任；没有计入潮汐峰谷与隐性运维开销的 TCO 账本，技术选型将在规模放量后失血。本阶段收束全站八大知识域，将治理、成本与全栈能力纳入统一量化验收。",
          "formula": "上线准入三道硬闸门：离线防污金标过线 → 影子流量/灰度 P99 与安全护栏达标 → 单位业务成本低于人工/旧系统基线",
          "formulaNote": "以可审计的工程门禁替代拍脑袋立项：质量、延迟/风险与财务账本三项必须同时过线才允许放量。",
          "masteryChecks": [
            "能建立「防污染离线评测 → 金标回归门禁 → 灰度观测回流」的模型全生命周期治理流程。",
            "能针对真实业务同时交出技术质量指标（Pass@1、忠实度）、安全分级护栏与月度 TCO 财务测算表。",
            "能结合自身目标岗位在全站手撕靶场、面经盲测、排障沙盘与段位榜完成可量化的能力检验。"
          ],
          "pitfalls": [
            "仅凭十几个演示样例体感拍板上线或切换基座模型，缺少私有金标回归与线上失败日志回流飞轮。",
            "只追求最高技术指标而忽略慢思考延迟预算、企业合规红线与单位任务 ROI，做出叫好不叫座的高成本方案。"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "评测方法论与微调决策：评测防污与路线矩阵",
              "href": "#/tech/eval-finetune-matrix",
              "check": {
                "type": "tech_visit",
                "id": "eval-finetune-matrix"
              }
            },
            {
              "kind": "沙盘",
              "title": "多步生产排障与选型沙盘：累计首答达标 ≥ 2 案（含月 5 亿 Token TCO）",
              "href": "#/practice?mode=cases&case=case-tco-500m",
              "check": {
                "type": "case_min",
                "count": 2
              }
            },
            {
              "kind": "面经",
              "title": "36 题全栈面试真题库：至少闭卷吃透 8 道高频核心真题",
              "href": "#/interviews",
              "check": {
                "type": "interview_min",
                "count": 8
              }
            }
          ],
          "formulaKind": "decision",
          "checkHints": [
            "关键要点：评测与发布流程：离线防污染私域金标（阻断退化）→ 影子流量与小比例灰度（验 P99 与真实用户反馈）→ 线上坏案自动回流扩充金标集，形成持续飞轮。",
            "关键要点：交付物须同时齐备三张表：质量评测表（Pass@1/忠实度/分切片）、风控护栏表（L1–L3 拦截率与延迟开销）、财务 TCO 表（含峰谷冗余、缓存命中与运维人力）。",
            "关键要点：按目标岗位对齐硬实证：算法重算子 12/12 与深潜推导，工程重高并发排障沙盘与推理算子，产品重 TCO/RAG 决策沙盘与私域评测方案。"
          ]
        },
        "leftBranches": [
          {
            "id": "m-s8-l1",
            "code": "8A",
            "depth": "L2",
            "roles": [
              "beginner",
              "engineer",
              "researcher",
              "product"
            ],
            "title": "数据污染、读榜与裁判偏置",
            "sub": "动态题库 · 读榜脚注 · Judge 去偏",
            "kind": "防污评测",
            "mins": "40 min",
            "tags": [
              "core",
              "interview",
              "paper"
            ],
            "prereqs": [
              "m-s8",
              "m-s7-r2"
            ],
            "unlocks": [
              "m-s8-l2",
              "m-s8-r2"
            ],
            "mechanism": "静态公开基准（GSM8K、HumanEval、MMLU）因预训练语料泄露已广泛失真，须借发布时间截断动态题库、私有留存集以及改写前后困惑度差识别记忆污染；读榜时必须核验 Pass@1 与 Majority@k、零样本与少样本及是否外挂搜索/代码沙盒等脚注口径。面向开放生成评测，LLM-as-a-Judge 虽具高扩展性，但固有位置偏置、冗长偏好与同源自我偏置，必须通过双序互换、细粒度评分量表与跨家族裁判池加人工抽检校正。",
            "formula": "Δ_{contam} = Score_{pub} − Score_{fresh}   |   Bias_{pos} = abs(P_{AB} − P_{BA})",
            "formulaNote": "Δ_{contam} 为公开旧题与等价新题分差；Bias_{pos} 量化互换候选答案 A/B 顺序后的裁判胜率漂移。",
            "masteryChecks": [
              "能拆解公开跑分脚注四大陷阱：Pass@1 vs Cons@64、有无工具执行、思考预算档位差异及训练集泄露污染。",
              "能设计防污染评测方案：同分布改写变体测试、时间新鲜度盲测题库与私有业务留存集隔离机制。",
              "能列出 LLM-as-a-Judge 三大系统偏置，并写出位置互换去偏、Rubric 锚定评分与人工 Kappa 一致性校准流程。"
            ],
            "pitfalls": [
              "直接把新模型在公开 MMLU/GSM8K 上的高分等同于企业私域任务更强，忽略预训练背题与领域分布偏移。",
              "用待测模型同一家族当唯一裁判打分，因自我偏好与冗长偏置把啰嗦但含事实错误的回答评成高分。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "评测方法论与微调决策：防污染读榜与选型准则",
                "href": "#/tech/eval-finetune-matrix",
                "check": {
                  "type": "tech_visit",
                  "id": "eval-finetune-matrix"
                }
              },
              {
                "kind": "面经",
                "title": "iv-29 · 评测数据污染识别与 LLM-as-a-Judge 偏置校正",
                "href": "#/interviews?qid=iv-29",
                "check": {
                  "type": "interview",
                  "id": "iv-29"
                }
              },
              {
                "kind": "题库",
                "title": "系统与评测题库：读榜口径、裁判去偏与决策矩阵实战",
                "href": "#/practice?domain=systems",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "systems"
                  ],
                  "count": 6
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：四大脚注陷阱：Cons@64 多数投票冒充 Pass@1 对比、开代码解释器/联网工具对比裸模型、高思考预算档位对比快思考、公开题库已混入预训练集导致刷分虚高。",
              "关键要点：防污染三招：对公开题改写数值/变量名做同分布扰动检验掉分幅度、选用模型知识截止日后的新鲜考题、维护严禁上传第三方训练接口的私有业务留存盲测集。",
              "关键要点：LLM 裁判三大偏置：位置偏置（偏爱首位）、长度偏置（偏爱啰嗦回复）、自我偏好（偏爱同系模型）；对策为 AB/BA 双向互换取均值、细粒度 Rubric 锚定分值，并与人工双盲标注校核 Cohen's κ ≥ 0.75。"
            ]
          },
          {
            "id": "m-s8-l2",
            "code": "8B",
            "depth": "L2",
            "roles": [
              "engineer",
              "product"
            ],
            "title": "金标回归、慢思考与护栏",
            "sub": "防提示漂移 · 延迟预算 UX · 分级护栏",
            "kind": "安全护栏",
            "mins": "45 min",
            "tags": [
              "core",
              "interview",
              "story"
            ],
            "prereqs": [
              "m-s8",
              "m-s8-l1",
              "m-s6-l2",
              "m-s6-r1",
              "m-s6-r2"
            ],
            "unlocks": [
              "m-s8-r2"
            ],
            "mechanism": "企业级治理聚焦三大高频难题：模型换代易诱发提示词漂移与静默退化，须以分层私有 Golden Eval Set 把关 CI 门禁并执行影子灰度发布；慢思考模型以 5–60 秒延迟击穿实时体验且思考词元按输出高价计费，须用前置路由、思考预算上限与阶段进度流做 UX 折中；面向无法归零的自回归幻觉，须按爆炸半径划 L1/L2/L3 等级，串联脱敏防注入、证据锚定拒答与写操作复核多层护栏。",
            "formula": "Pass_{gate} = N_{pass} / N_{gold} ≥ 0.98   |   Cost_{think} = (S_{think} + S_{ans}) · c_{out}",
            "formulaNote": "Pass_{gate} 为换代硬门禁通过率；隐藏思考 S_{think} 与回答 S_{ans} 同按高价 c_{out} 计费。",
            "masteryChecks": [
              "能设计面向高风险写操作与合规问答的三层防御护栏（输入防注入脱敏、生成期证据锚定拒答、输出后置确定性校验）。",
              "能为慢思考模型设计「快慢双路路由 + 思考预算上限 + 中间状态流式可见」的产品与工程协同交互方案。",
              "能搭建包含主干样例、线上坏案与边界拒答用例的 Golden Eval Set，并规划影子流量到 5%–100% 灰度回滚流水线。"
            ],
            "pitfalls": [
              "把慢思考推理模型全局一刀切接入高频轻量问答入口，导致用户等待 20 秒流失且隐藏思考词元引爆月度账单。",
              "在模型小版本升级时跳过金标回归直接全量切流，线上遭遇格式破损或误拒率飙升后缺乏快速回滚开关。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-33 · 慢思考模型（o3 / R1 / Extended Thinking）延迟预算与 UX 架构",
                "href": "#/interviews?qid=iv-33",
                "check": {
                  "type": "interview",
                  "id": "iv-33"
                }
              },
              {
                "kind": "面经",
                "title": "iv-34 · 企业级幻觉容忍度分级与多层防御护栏（Guardrails）设计",
                "href": "#/interviews?qid=iv-34",
                "check": {
                  "type": "interview",
                  "id": "iv-34"
                }
              },
              {
                "kind": "面经",
                "title": "iv-35 · 模型换代私有 Golden Eval Set 建设与灰度发布流水线",
                "href": "#/interviews?qid=iv-35",
                "check": {
                  "type": "interview",
                  "id": "iv-35"
                }
              },
              {
                "kind": "故事",
                "title": "2-06 思考计费开关、0.19 思维链忠实度与 ASL-3 安全启示",
                "href": "#/story/2-06",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "节点",
                "title": "Constitutional AI 原则对齐与安全护栏边界",
                "href": "#/tech/constitutional-ai",
                "check": {
                  "type": "tech_visit",
                  "id": "constitutional-ai"
                }
              },
              {
                "kind": "节点",
                "title": "审慎对齐（Deliberative Alignment）：推理期显式安全规范",
                "href": "#/tech/t11",
                "check": {
                  "type": "tech_visit",
                  "id": "t11"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：输入层做提示注入检测与 PII 脱敏；生成层强约束仅基于检索证据作答并允许低置信度拒答；输出层用确定性正则/Schema/事实与权限规则做最终放行，总护栏延迟控制在 ≤ 50ms。",
              "关键要点：前置轻量分类器将常规查询导流快模型保秒回，高难任务路由慢思考模型并设 max_thinking_tokens 硬上限，前端流式展示思考摘要与进度安抚等待焦虑。",
              "关键要点：Golden Eval Set 应覆盖核心高频主干、历史线上坏案回归与安全/越权边界拒答三大切片；发布走影子流量 → 5% → 25% → 100% 灰度，并绑定自动回滚告警阈值。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "m-s8-r1",
            "code": "8C",
            "depth": "L2",
            "roles": [
              "engineer",
              "product"
            ],
            "title": "API vs 私有化 TCO 与选型",
            "sub": "潮汐利用率 · 盈亏平衡 · 算力卡选型",
            "kind": "成本选型",
            "mins": "45 min",
            "tags": [
              "core",
              "case",
              "interview",
              "lab"
            ],
            "prereqs": [
              "m-s8",
              "m-s5-l1",
              "m-s5-r2",
              "m-s7-r1"
            ],
            "unlocks": [
              "m-s8-r2"
            ],
            "mechanism": "私有化与闭源 API 的真实 TCO 分水岭在于 3×–5× 昼夜峰谷比折损后的全天均利用率（常仅 20%–35%）、双活冗余、运维人力以及 API 缓存折扣与输出溢价；日耗数亿词元以下且无强不出域约束时，API 或「基线自建 + 峰值溢流」往往更优。算力选型须匹配硬件四维特性：H100 兼顾重 Prefill 与大 TP，H20 高带宽低算力宜作 Decode 池，国产卡须实测算子融合与集合通信。",
            "formula": "C_{self} = (R_{GPU} · N_{GPU}) / (3600 · T_{good} · U_{avg})   vs   C_{API} = c_{in} · (1 − r_c · d_c) + ρ · c_{out}",
            "formulaNote": "R_{GPU} 为含运维单卡时薪，U_{avg} 为全天均利用率；r_c 与 d_c 为缓存命中率与折扣，ρ 为输出输入比。",
            "masteryChecks": [
              "给定月 5 亿 token、峰谷比 5:1 与输入输出比 4:1，能完整算清闭源 API、私有化 8 卡集群与混合路由三套月账。",
              "能针对长输入 RAG 摘要、长输出思维链推理与高并发轻量分类三类负载，给出 H100/H20/A100/国产卡匹配结论。",
              "能列出国产算力迁移的四大工程核验项：低精度算子覆盖、分页注意力融合内核、多卡互联带宽与精度回归线。"
            ],
            "pitfalls": [
              "按满载压测 TPS 直接折算自建单价，漏算低谷闲置、双活冗余与集群运维人力，将私有化真实成本低估 3 倍以上。",
              "把 H20 当作 H100 同级品去承载 64K 长文高并发 Prefill，因 148 TFLOPS 算力上限导致首字延迟暴涨失控。"
            ],
            "resources": [
              {
                "kind": "沙盘",
                "title": "商业决断沙盘：月 5 亿 Token 业务 API vs 私有化开源 TCO",
                "href": "#/practice?mode=cases&case=case-tco-500m",
                "check": {
                  "type": "case",
                  "id": "case-tco-500m"
                }
              },
              {
                "kind": "面经",
                "title": "iv-32 · 闭源 API 调用 vs 开源私有化部署 TCO 盈亏平衡核算",
                "href": "#/interviews?qid=iv-32",
                "check": {
                  "type": "interview",
                  "id": "iv-32"
                }
              },
              {
                "kind": "面经",
                "title": "iv-36 · 主流 GPU（H100 / H20 / A100 / 4090）与国产算力推理选型",
                "href": "#/interviews?qid=iv-36",
                "check": {
                  "type": "interview",
                  "id": "iv-36"
                }
              },
              {
                "kind": "实验",
                "title": "显存计算器：核验不同硬件卡数配置下的显存余量与部署成本",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：月 5 亿 token（4 亿输入 + 1 亿输出）须算清三账：闭源 API 按阶梯与前缀缓存命中折算；私有化按峰值 QPS（均值 ×5）配卡而非按均值配卡，再加双活冗余与运维；混合路由（80% 简单走轻模 + 20% 难模）常最优。",
              "关键要点：长输入 RAG 摘要（重算力/显存）选高算力大显存 H100/H200；长输出慢思考（重 Decode 带宽）H20/高带宽卡性价比突出；高频轻量分类用小模型 INT4/FP8 单卡 4090/L40S 即可。",
              "关键要点：国产卡迁移四项核验：FP8/BF16 与 FlashAttention/PagedAttention 融合算子覆盖度、机内/机间集合通信实测带宽、长上下文高精度对齐回归（防隐蔽掉点）及推理框架生态维护节奏。"
            ]
          },
          {
            "id": "m-s8-r2",
            "code": "8D",
            "depth": "L3",
            "roles": [
              "beginner",
              "engineer",
              "researcher",
              "product"
            ],
            "title": "全站验收：手撕、面经与段位",
            "sub": "12 题手撕 · 36 题面经 · 全站段位",
            "kind": "全栈验收",
            "mins": "60 min",
            "tags": [
              "core",
              "arena",
              "interview"
            ],
            "prereqs": [
              "m-s8",
              "m-s8-l1",
              "m-s8-l2",
              "m-s8-r1"
            ],
            "unlocks": [],
            "mechanism": "知识体系的终极检验不是被动阅读，而是限时闭卷输出与生产情景排障。全站收官验收将算法手撕、原理盲测、工程排障与成长复盘结合为四项练习：在纯前端算子靶场闭卷写通 12 道核心张量算子并全绿 AC，在 36 题大厂真题库按岗位完成公式与追问盲测，对照 2026 面试复盘和四角色 30 天备战路线查漏补缺，并在全站段位排行榜固化每一阶段的可追溯实战勋章，完成知识学习和岗位能力训练。",
            "formula": "终局验收硬门槛：核心算子手撕 ≥ 6 题 AC · 高频面经闭卷吃透 ≥ 12 题 · 生产排障沙盘 ≥ 3 案达标 · 实验室 POE ≥ 2 项验证",
            "formulaNote": "全站结业不再以“浏览页面”计分，而以可复现的代码 AC、盲测口述、沙盘首答与交互探究四项硬实证作为通关标准。",
            "masteryChecks": [
              "能按自身岗位目标在手撕靶场限时闭卷通过核心算子（算法岗 12/12、工程岗推理采样与注意力全通），零查表跑绿单测。",
              "能在 36 题面经盲测中对目标模块逐题独立口述核心公式、数量级估算与二阶追问，不留知识盲区。",
              "能对照 30 天四角色备战路线生成个人冲刺清零清单，并在全站排行榜验收综合积分与阶段徽章达成度。"
            ],
            "pitfalls": [
              "只收藏不敲代码、只看解析不闭卷口述，陷入虚假熟悉感，一上白板手撕或深挖张量维度推导即刻卡壳。",
              "不分岗位重点平均用力刷题，导致工程岗深陷冷门数学证明、算法岗漏掉 MLA 吸收与 GRPO 核心推导而失分。"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "大模型算子手撕靶场：至少 AC 6 道核心张量算子",
                "href": "#/arena",
                "check": {
                  "type": "arena_min",
                  "count": 6
                }
              },
              {
                "kind": "面经",
                "title": "36 题全栈高频面试真题库：至少闭卷吃透 12 道高频真题",
                "href": "#/interviews",
                "check": {
                  "type": "interview_min",
                  "count": 12
                }
              },
              {
                "kind": "沙盘",
                "title": "多步生产排障与选型沙盘：累计通关 ≥ 3 案（首答达标）",
                "href": "#/practice?mode=cases",
                "check": {
                  "type": "case_min",
                  "count": 3
                }
              },
              {
                "kind": "实验",
                "title": "交互原理实验室：完成 ≥ 2 项 POE 探究任务真实调参验收",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab_mission",
                  "count": 2
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：不翻答案闭卷跑绿核心张量算子（算法岗 12/12 全绿，工程岗优先 Causal SDPA / GQA KV Cache / Flash Online Softmax / Top-p Sampling / MLA / Speculative Verify）。",
              "关键要点：遮挡答案限时 3 分钟口述：先给核心结论与数量级，再展关键公式/张量流，最后主动补齐 2 个高频工程坑或边界反例。",
              "关键要点：把所有未 AC 算子、未吃透面经与未首答达标沙盘收敛到个人清零清单，按「原理校准 → 实战验收 → 模拟面核验」逐日完成。"
            ]
          }
        ]
      }
    ]
  },
  "researcher": {
    "trackId": "researcher",
    "treeSubtitle": "参考 Stanford CS336，学习预训练、后训练与模型架构（7 阶段 · 35 个核心技术节点）",
    "benchmarkLabel": "L4 → L6 算法与架构深研能力树",
    "stages": [
      {
        "stageNo": "STAGE 01",
        "stageTitle": "词元化、数值稳定与现代 Decoder-Only 主干",
        "stageGoal": "理解现代自回归主干每一层的张量变换与数值溢出边界，闭卷手撕 BPE、Causal SDPA、Pre-RMSNorm/SwiGLU 与 1D RoPE。",
        "days": "Day 1–5",
        "spine": {
          "id": "r-s1",
          "code": "01",
          "title": "现代自回归主干总览",
          "sub": "Decoder-Only · 残差流 · 稳态",
          "kind": "核心主干",
          "mins": "50 min",
          "tags": [
            "core",
            "story"
          ],
          "prereqs": [],
          "unlocks": [
            "r-s1-l1",
            "r-s1-l2",
            "r-s1-r1",
            "r-s1-r2",
            "r-s2"
          ],
          "mechanism": "现代前沿大语言模型普遍收敛于纯解码器（Decoder-Only）自回归主干：输入经词嵌入映射到 d_model 维残差流，交替经过 Pre-RMSNorm、带 RoPE 的多头因果自注意力与 SwiGLU 门控前馈层，末层归一化后投影至词表维度 V。统一因果掩码使单次前向并行计算全部 S 个词元交叉熵，干净的恒等残差通路保证了百层深网的梯度范数稳定，构成稀疏化与长上下文扩展的基座。",
          "formula": "h̃_l = h_l + Attn(RMSNorm(h_l)) ,  h_{l+1} = h̃_l + FFN(RMSNorm(h̃_l))",
          "formulaNote": "h_l ∈ ℝ^{B×S×d} 为第 l 层残差流状态，h̃_l 为注意力子层输出，Pre-Norm 保持恒等梯度通路。",
          "masteryChecks": [
            "闭卷画出 L 层 Decoder-Only 主干的完整前向张量维度流（含输入嵌入、QKV、MLP 与 LM Head）并核算参数占比",
            "从因果注意力矩阵秩与并行训练效率角度，阐明 Decoder-Only 为何在规模化后取代 Encoder-Decoder 与 Prefix-LM",
            "能针对任意开源模型的 config.json 字段（hidden_size、num_layers、intermediate_size、vocab_size）口算总参数量"
          ],
          "pitfalls": [
            "将标准 Transformer 原论文的 Post-LayerNorm + ReLU 当作现代 Llama / Qwen / DeepSeek 默认主干细节",
            "忽略非绑定词表权重（tie_word_embeddings=false）时 Embedding 与 LM Head 各自贡献 V·d_model 参数"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "Transformer 架构原理解析",
              "href": "#/tech/transformer",
              "check": {
                "type": "tech_visit",
                "id": "transformer"
              }
            },
            {
              "kind": "节点",
              "title": "解码器预训练范式演进",
              "href": "#/tech/t1",
              "check": {
                "type": "tech_visit",
                "id": "t1"
              }
            },
            {
              "kind": "故事",
              "title": "预训练奠基：从读书到放出权重",
              "href": "#/story/1-01",
              "check": {
                "type": "stories_min",
                "count": 1
              }
            },
            {
              "kind": "结构图",
              "title": "Llama 3.1 405B 稠密主干图谱",
              "href": "#/kb/llama-3-1-405b",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "r-s1-l1",
            "code": "1A",
            "title": "字节级 BPE 与词表设计",
            "sub": "Byte-BPE · 压缩率 · 词表显存账",
            "kind": "算子手撕",
            "mins": "45 min",
            "tags": [
              "arena",
              "lab"
            ],
            "prereqs": [
              "r-s1"
            ],
            "unlocks": [
              "r-s4-l1",
              "r-s6-r2"
            ],
            "mechanism": "字节级 BPE 从 256 个 UTF-8 字节起步，迭代合并最高频相邻符号对，在零 OOV 下构造词表 V。词表从 32K 扩至 128K–152K，可将中文压缩率提升 30%–40%，缩短有效序列长 S 以压低 O(S^2) 注意力开销；但非绑定 Embedding 与 LM Head 参数 2·V·d_model 线性膨胀（V=128K、d=8192 时达 2.1B），末层 B·S·V Logits 亦成激活峰值瓶颈。",
            "formula": "(a*, b*) = argmax_{(a, b)} freq(a, b) ,  Params_{Emb} = 2 · V · d_{model}",
            "formulaNote": "freq(a, b) 为相邻词元对频次；非共享权重下输入输出层合计 2·V·d_model，Logits 激活占用 B·S·V。",
            "masteryChecks": [
              "在浏览器靶场闭卷实现 BPE 词表训练与按合并优先级贪心编码，正确处理正则预切分与多字节 UTF-8 边界",
              "推导词表扩增对训练有效 Token 数、Embedding 显存及末层 CrossEntropy 分块计算（Chunked CE）的定量权衡",
              "解释数字按单字符切分、代码缩进保留及特殊控制符注入如何影响算术与指令边界能力"
            ],
            "pitfalls": [
              "推理编码时按词频而非训练记录的 merge rank 顺序执行合并，导致与训练切分结果不一致",
              "跨预分词块直接做全局 BPE 合并，造成标点与词尾粘连，破坏少样本格式泛化与代码补全"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "字节对编码（BPE）训练与贪心合并",
                "href": "#/arena/bpe-merge",
                "check": {
                  "type": "arena",
                  "slug": "bpe-merge"
                }
              },
              {
                "kind": "实验",
                "title": "Tokenizer 切分粒度与压缩率沙盒",
                "href": "#/labs?tab=tokenizer",
                "check": {
                  "type": "lab",
                  "id": "tokenizer"
                }
              },
              {
                "kind": "公式",
                "title": "词表显存与交叉熵开销公式速查",
                "href": "#/reference?tab=formulas",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s1-l2",
            "code": "1B",
            "title": "因果 SDPA 与数值稳态",
            "sub": "LogSumExp · √d_k · 防 NaN",
            "kind": "算子手撕",
            "mins": "50 min",
            "tags": [
              "arena",
              "interview",
              "lab"
            ],
            "prereqs": [
              "r-s1"
            ],
            "unlocks": [
              "r-s2",
              "r-s2-l2"
            ],
            "mechanism": "缩放点积注意力将 Q K^⊤ 除以 √(d_k)，把独立单位方差向量的点积方差从 d_k 拉回 1，避免落入 Softmax 饱和区。FP16 上限 65504，exp(11.09) 即上溢，须在 FP32 中按行减去最大值 m = max_j z_j（LogSumExp）将指数压至 (0, 1]。因果掩码加 −∞ 后须防护全屏蔽行 0/0 引发的 NaN，Softmax 与交叉熵联合梯度化简为 ∂L/∂z = p − y。",
            "formula": "p_i = exp(z_i − m) / Σ_{j=1}^N exp(z_j − m) ,  z = (Q K^⊤) / √(d_k) + M",
            "formulaNote": "m = max_j z_j 为行最大值，M 上三角为 −∞、下三角为 0；FP16 需升至 FP32 计算 Softmax 防溢出。",
            "masteryChecks": [
              "闭卷写出带因果掩码、Padding 掩码、全屏蔽行 NaN 防护与 FP32 累加的 Causal SDPA 并全绿通过",
              "手推 Softmax 的 Jacobian 矩阵以及与 CrossEntropy 联合后的梯度 ∂L/∂z = p − y，说明为何不分开求导",
              "精确计算 FP16（E5M10）与 BF16（E8M7）下 exp(x) 上溢与下溢的临界阈值"
            ],
            "pitfalls": [
              "在 FP16 中直接将掩码置为 −1e9 导致数值截断为 −inf 或掩码减 max 后出现 (−inf) − (−inf) = NaN",
              "仅靠 −1e4 近似掩码而在长序列或高注意力分数下泄露非零未来概率，引发训练与推理评估偏差"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "带因果掩码与数值稳定 Softmax 的 SDPA",
                "href": "#/arena/sdpa-causal",
                "check": {
                  "type": "arena",
                  "slug": "sdpa-causal"
                }
              },
              {
                "kind": "面经",
                "title": "Safe Softmax 溢出边界与联合梯度流",
                "href": "#/interviews?qid=iv-01",
                "check": {
                  "type": "interview",
                  "id": "iv-01"
                }
              },
              {
                "kind": "实验",
                "title": "注意力分数缩放与分布可视化实验",
                "href": "#/labs?tab=attention",
                "check": {
                  "type": "lab",
                  "id": "attention"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "r-s1-r1",
            "code": "1C",
            "title": "RMSNorm 与门控前馈",
            "sub": "Pre-Norm · SwiGLU · QK",
            "kind": "算子手撕",
            "mins": "50 min",
            "tags": [
              "arena",
              "interview",
              "paper"
            ],
            "prereqs": [
              "r-s1"
            ],
            "unlocks": [
              "r-s3",
              "r-s4-r2"
            ],
            "mechanism": "Post-Norm 把归一化串在残差主干上，深层梯度向浅层衰减且强依赖长 Warmup；Pre-Norm 将归一化移入分支保留恒等梯度通路。RMSNorm 省去均值中心化，仅做均方根缩放并乘 γ，减少归约访存且精度无损。SwiGLU 以三矩阵双路门控取代两矩阵 FFN，中间维取 (8/3)d 对齐 128 倍数以维持约 8d^2 等参量；千亿级训练再引入 QK-Norm 约束单头点积模长，防止注意力熵坍塌与尖峰。",
            "formula": "RMSNorm(x) = (x / √(d^{−1} Σ_{i=1}^d x_i^2 + ε)) ⊙ γ ,  SwiGLU(x) = (SiLU(x W_1) ⊙ x W_3) W_2",
            "formulaNote": "ε 取 10^{−5}–10^{−6} 且平方均值在 FP32 累加；SwiGLU 隐藏维取 (8/3) d_{model} 保持等参。",
            "masteryChecks": [
              "闭卷手撕 FP32 累加的 RMSNorm 与 SwiGLU 门控层，通过数值误差 ≤ 10^{−5} 与形状边界单测",
              "从特征值传播与残差分支方差累积 O(L) 角度，对比 Post-Norm、Pre-Norm 与 Sandwich/QK-Norm 的梯度特性",
              "准确计算标准 FFN（4d）与 SwiGLU（(8/3)d）的参数量、FLOPs 及中间激活显存差异"
            ],
            "pitfalls": [
              "在 BF16/FP16 下直接对 x^2 求均值导致大激活值平方溢出，未先转为 FP32 计算 rsqrt",
              "误把 QK-Norm 当成对整条注意力输出做归一化，忽略它必须施加在 RoPE 旋转前的每个单头 Q/K 上"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "RMSNorm 与 SwiGLU 门控前馈层手撕",
                "href": "#/arena/rmsnorm-swiglu",
                "check": {
                  "type": "arena",
                  "slug": "rmsnorm-swiglu"
                }
              },
              {
                "kind": "面经",
                "title": "Pre-Norm 演进与 RMSNorm / QK-Norm 机理",
                "href": "#/interviews?qid=iv-02",
                "check": {
                  "type": "interview",
                  "id": "iv-02"
                }
              },
              {
                "kind": "论文",
                "title": "经典文献库：GLU Variants 与 RMSNorm",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 1
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s1-r2",
            "code": "1D",
            "title": "1D RoPE 与长文外推",
            "sub": "复数旋转 · NTK · YaRN 外推",
            "kind": "算子手撕",
            "mins": "55 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "r-s1"
            ],
            "unlocks": [
              "r-s2-l1",
              "r-s2-r1"
            ],
            "mechanism": "RoPE 将 d_h 维头向量配对为 d_h/2 个二维平面，按位置 m 与角频率 θ_i = b^{−2i/d_h} 施正交旋转 R_m；因 R_m^⊤ R_n = R_{n−m}，Q/K 内积仅依赖相对距离 n − m 且保范数。超长外推时低频相位越界：PI 线性压缩会伤及局部高频，NTK 调大基频 b（10^4 升至 5×10^5 或 10^6）非线性延展，YaRN 按波长分段插值加温度修正实现 128K+ 稳健外推。",
            "formula": "⟨R_m q, R_n k⟩ = q^⊤ R_{n−m} k ,  θ_i = b^{−2i/d_h}",
            "formulaNote": "i ∈ {0, …, d_h/2 − 1}；基频 b 取 10^4（Llama-2）、5×10^5（Llama-3）或 10^6。",
            "masteryChecks": [
              "闭卷实现 1D RoPE 的复数旋转与半维切分（rotate_half）两种等价写法，并数值验证相对位置平移不变性",
              "手推二维旋转矩阵正交性 R_m^⊤ R_n = R_{n−m}，说明为何 RoPE 必须作用于 Q/K 而不能作用于 V",
              "定量对比 PI、NTK-Aware、Dynamic NTK 与 YaRN 对高频与低频维度的处理差异及 YaRN 温度系数公式"
            ],
            "pitfalls": [
              "混用奇偶交错配对（RoFormer/DeepSeek）与前后半维切分（HuggingFace Llama）导致加载权重后输出完全崩坏",
              "长上下文外推时忘记同步调整 KV Cache 的绝对位置偏移 offset，导致 Decode 阶段所有新词元挤在同一位置"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "旋转位置编码 RoPE 与相对位置验证",
                "href": "#/arena/rope-1d",
                "check": {
                  "type": "arena",
                  "slug": "rope-1d"
                }
              },
              {
                "kind": "面经",
                "title": "RoPE 相对位置机理与 PI / NTK / YaRN 对比",
                "href": "#/interviews?qid=iv-03",
                "check": {
                  "type": "interview",
                  "id": "iv-03"
                }
              },
              {
                "kind": "节点",
                "title": "长上下文窗口外推与扩展演进",
                "href": "#/tech/long-context",
                "check": {
                  "type": "tech_visit",
                  "id": "long-context"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 02",
        "stageTitle": "注意力瓶颈、KV 压缩与硬件 IO 感知",
        "stageGoal": "算清 KV Cache 显存账与 HBM IO 复杂度下界，手撕 GQA 增量推理、MLA 双侧矩阵吸收与 FlashAttention Online Softmax。",
        "days": "Day 6–10",
        "spine": {
          "id": "r-s2",
          "code": "02",
          "title": "注意力显存与 IO 瓶颈",
          "sub": "MHA → GQA → MLA 演进主轴",
          "kind": "核心主干",
          "mins": "55 min",
          "tags": [
            "core",
            "arena",
            "lab",
            "paper"
          ],
          "prereqs": [
            "r-s1",
            "r-s1-l2"
          ],
          "unlocks": [
            "r-s2-l1",
            "r-s2-l2",
            "r-s2-r1",
            "r-s2-r2",
            "r-s3"
          ],
          "mechanism": "自回归解码每步仅算 1 个新 Query，却需重读全部历史 Key/Value，使 KV Cache 成为长文本与高并发的头号显存带宽墙。80 层、d_h=128、BF16 的 70B 模型采用 64 头 MHA 时每词元占 2.62 MB，128K 单请求高达 320 GB；GQA 将 KV 头并为 8 组即可 8× 压至 40 GB 且困惑度几无损，同时规避了 MQA（n_kv=1）跨卡 TP 切分被迫复制头的弊端。",
          "formula": "Bytes_{KV} = 2 · L · n_{kv} · d_h · S · B · b_{dtype}",
          "formulaNote": "因子 2 为 K/V 两份缓存，L 为层数，n_{kv} 为 KV 头数，BF16 取 2 字节、FP8 取 1 字节。",
          "masteryChecks": [
            "闭卷实现 GQA 广播与 Prefill/Decode 增量 KV Cache 步进，并校验与全序列重算的数值严格等价",
            "30 秒内心算任意给定 L、n_kv、d_h、S、B、dtype 的 KV Cache 总显存与单卡 H100 可承载并发数上限",
            "定量对比 MHA、GQA、MQA、MLA 在 KV 显存占用、表达能力与 TP 张量并行切分兼容性上的权衡"
          ],
          "pitfalls": [
            "在实现 GQA 时使用 repeat 复制物理显存而非零拷贝广播/内核级头映射，抵消了 GQA 的带宽节省收益",
            "核算 KV Cache 时忘记乘以系数 2（K 与 V）或漏算 Batch Size 与每元素字节数，导致显存估算偏差 4 倍"
          ],
          "resources": [
            {
              "kind": "手撕",
              "title": "分组查询注意力 GQA 与增量 KV Cache",
              "href": "#/arena/gqa-kv-cache",
              "check": {
                "type": "arena",
                "slug": "gqa-kv-cache"
              }
            },
            {
              "kind": "节点",
              "title": "分组查询注意力 GQA 技术节点",
              "href": "#/tech/gqa",
              "check": {
                "type": "tech_visit",
                "id": "gqa"
              }
            },
            {
              "kind": "实验",
              "title": "KV Cache 与显存预算交互计算器",
              "href": "#/labs?tab=vram",
              "check": {
                "type": "lab",
                "id": "vram"
              }
            },
            {
              "kind": "论文",
              "title": "核心文献库：GQA 与高效注意力论文",
              "href": "#/reference?tab=papers",
              "check": {
                "type": "papers_min",
                "count": 2
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "r-s2-l1",
            "code": "2A",
            "title": "MLA 潜空间与矩阵吸收",
            "sub": "低秩压缩 · 解耦 RoPE · 矩阵吸收",
            "kind": "算子手撕",
            "mins": "70 min",
            "tags": [
              "arena",
              "deep",
              "interview"
            ],
            "prereqs": [
              "r-s2",
              "r-s1-r2"
            ],
            "unlocks": [
              "r-s3",
              "r-s7-l1"
            ],
            "mechanism": "DeepSeek-V2/V3 的 MLA 将 KV 压缩至低秩潜向量 c_t^{KV} ∈ ℝ^{512}，推理仅存 c_t^{KV} 与共享 64 维解耦键 k_t^R，每层仅 576 维，较 128 头 MHA 压缩 98.2%，把 61 层长文 KV 压至个位数 GB。因 RoPE 与 W^{UK} 不可交换，MLA 解耦内容与位置，Decode 时吸收 W_i^{UK} 入查询、W_i^{UV} 入 W^O。",
            "formula": "c_t^{KV} = W^{DKV} h_t ∈ ℝ^{512} ,  (q_{t,i}^C)^⊤ (W_i^{UK} c_j^{KV}) = ((W_i^{UK})^⊤ q_{t,i}^C)^⊤ c_j^{KV}",
            "formulaNote": "内容分支经吸收后直接与低秩 c_j^{KV} 点积，再叠加 64 维解耦 RoPE 分支 (q_{t,i}^R)^⊤ k_j^R。",
            "masteryChecks": [
              "闭卷写出 DeepSeek-V3 MLA 展开态与矩阵吸收态双路径代码，验证两者输出最大绝对误差 ≤ 10^{−5}",
              "逐行推导 Key 侧 W_i^{UK} 吸收与 Value 侧 W_i^{UV} 吸收的张量维度变换，证明为何 Prefill 展开、Decode 吸收",
              "准确阐明为何标准 RoPE 会破坏矩阵吸收结合律，以及解耦 RoPE（Decoupled RoPE）如何根治该冲突"
            ],
            "pitfalls": [
              "写错吸收后的缩放分母，忘记缩放因子仍是 √(d_h^{nope} + d_h^{rope}) = √(128 + 64) 而非 √(d_c)",
              "在 Value 侧吸收时错误地把 W_i^{UV} 先乘在历史 c_j^{KV} 上，导致退回逐词元展开、完全丧失潜空间聚合优势"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "DeepSeek-V3 MLA 解耦 RoPE 与矩阵吸收",
                "href": "#/arena/mla-absorb",
                "check": {
                  "type": "arena",
                  "slug": "mla-absorb"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解 MLA：低秩压缩与矩阵吸收全推导",
                "href": "#/deep/mla",
                "check": {
                  "type": "deep",
                  "id": "mla"
                }
              },
              {
                "kind": "面经",
                "title": "MHA / GQA / MQA / MLA 显存与吸收推导",
                "href": "#/interviews?qid=iv-04",
                "check": {
                  "type": "interview",
                  "id": "iv-04"
                }
              },
              {
                "kind": "博客",
                "title": "手撕 MLA 矩阵吸收最易写错的三个张量维度",
                "href": "#/blog/mla-matrix-absorption-three-tensor-traps",
                "check": {
                  "type": "route_visit",
                  "id": "blog"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：对比朴素展开与吸收路径输出 max|Δ| ≤ 1e-5；特别检查 k^R 广播维度（1→n_h）与 W^{UK} 转置索引方向。",
              "关键要点：Key 侧 q^C (W^{UK} c)^T = (q^C W^{UK}) c^T 直接压缩查询；Value 侧先在潜空间算 a·c 再统一乘 W^{UV}；Prefill S 大时展开用大 GEMM 省算力，Decode 单步吸收省带宽。",
              "关键要点：RoPE 旋转矩阵 R_{m−n} 与 W^{UK} 不可交换，因此拆出 64 维共享位置键 k^R 单独施加 RoPE 并与内容点积求和。"
            ]
          },
          {
            "id": "r-s2-l2",
            "code": "2B",
            "title": "FlashAttn 在线分块",
            "sub": "SRAM 分块 · Online Softmax",
            "kind": "算子手撕",
            "mins": "65 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "r-s2",
              "r-s1-l2"
            ],
            "unlocks": [
              "r-s2-r2",
              "r-s7-l1"
            ],
            "mechanism": "标准注意力将 N×N 分数与概率矩阵写回 HBM，触发 Θ(N^2) 慢速访存。FlashAttention 按 SRAM 容量 M（约 20 MB）将 Q/K/V 切为 Θ(M/d) 瓦片，用 Online Softmax 维护最大值 m、分母 l 并重缩放输出 O，零物化 N×N 矩阵，把 HBM IO 降至 Θ(N^2 d^2 / M)。FA-2 翻转外循环至 Q，FA-3 借 Hopper TMA 与 FP8 逼近峰值。",
            "formula": "m_{new} = max(m, m̃) ,  l_{new} = e^{m−m_{new}} l + e^{m̃−m_{new}} l̃ ,  IO_{HBM} = Θ(N^2 d^2 / M)",
            "formulaNote": "m̃、l̃ 为当前 K/V 块统计量；反向仅存 O 与 L = m + log l，用重计算换 O(N) 激活显存。",
            "masteryChecks": [
              "闭卷实现分块 Online Softmax 注意力前向算子，严格核对各块累加缩放因子与标准 SDPA 误差 ≤ 10^{−5}",
              "手推 FlashAttention 的 HBM 读写复杂度 Θ(N^2 d^2 / M)，说明反向重计算为何在总墙钟时间上反而更快",
              "准确阐述 FA-1 到 FA-2 的内外循环翻转与序列维并行改进，以及 FA-3 在 Hopper 架构上的异步流水与 FP8 误差抑制"
            ],
            "pitfalls": [
              "更新当前分块输出 O 时漏乘旧缩放系数 e^{m−m_{new}} 或在循环内过早除以 l_{new} 造成数值精度劣化",
              "误以为 FlashAttention 降低了注意力的 FLOPs 复杂度（实际计算量仍是 O(N^2 d)，节省的是 HBM IO 与激活显存）"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "FlashAttention 分块 Online Softmax 前向",
                "href": "#/arena/flash-online-softmax",
                "check": {
                  "type": "arena",
                  "slug": "flash-online-softmax"
                }
              },
              {
                "kind": "面经",
                "title": "FlashAttention-1/2/3 IO 下界与 Hopper 流水线",
                "href": "#/interviews?qid=iv-05",
                "check": {
                  "type": "interview",
                  "id": "iv-05"
                }
              },
              {
                "kind": "节点",
                "title": "长上下文：突破二次显存墙与 IO 感知注意力工程支撑",
                "href": "#/tech/long-context",
                "check": {
                  "type": "tech_visit",
                  "id": "long-context"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：单测覆盖多组块大小 (Br, Bc) 与非整除序列长度，核对校正因子 exp(m_old − m_new) 对分母 l 与未归一化累加器 O_acc 同步缩放。",
              "关键要点：HBM 访问量 O(N^2 d^2 / M) 相比标准 O(N^2 + Nd) 在 SRAM M ≫ d^2 时降低数倍；反向重算虽然多一次前向算力，但避开了 N×N 矩阵 HBM 读写故墙钟时间更短。",
              "关键要点：FA-2 外循环 Q 避免原子加且并行化序列维提升低头数占用率；FA-3 借 Hopper TMA/WGMMA 异步流水 + 块级非相干变换压低 FP8 量化误差。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "r-s2-r1",
            "code": "2C",
            "title": "长文退化与注意力汇点",
            "sub": "中段遗忘 · Sink · 滑动窗口",
            "kind": "数学机理",
            "mins": "45 min",
            "tags": [
              "interview",
              "case"
            ],
            "prereqs": [
              "r-s2",
              "r-s1-r2"
            ],
            "unlocks": [
              "r-s2-r2",
              "r-s7-l1"
            ],
            "mechanism": "长上下文即使位置编码扩至 128K，仍常见两头高、中段低的 U 型退化（Lost in the Middle），源于因果前缀偏置、RoPE 远距衰减、注意力稀释与长距多跳语料不足。Softmax 归一约束使无关查询把冗余概率倾倒至首部词元，形成 Attention Sink；滑动窗口直接淘汰首词元会令困惑度崩塌，而保留 s 个汇点词元配局部窗口 W（或交错全局注意层）能以 O(s + W) 恒定缓存维持流式稳定。",
            "formula": "Attn_{sink}(t) = {0, …, s−1} ∪ [max(s, t−W+1), t] ,  Bytes_{SWA} = 2 · L · n_{kv} · d_h · (s + W) · b",
            "formulaNote": "s 常取 4 个初始汇点词元，W 为局部滑动窗口大小（如 4096）；堆叠 L 层后理论感受野可达 L · W。",
            "masteryChecks": [
              "从 Softmax 归一约束与零均值激活偏置解释 Attention Sink 成因，并对比 StreamingLLM 与 Softmax-off-by-one 的异同",
              "区分模型标注窗口（如 128K）与 RULER / NIAH 有效上下文长度，并设计定位长文退化根因的消融实验",
              "对比静态滑动窗口 SWA、交错局部-全局（如 3:1）与动态稀疏注意力（NSA / MoBA）的召回率与硬件对齐性"
            ],
            "pitfalls": [
              "仅看长文本困惑度（PPL）下降就断定长上下文能力达标，忽略 PPL 对中段精确键值对检索不敏感",
              "在 SWA 滑动窗口驱逐 KV 时未同步区分物理缓存位置与相对 RoPE 位置，导致注意力距离错乱"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "长上下文退化、Attention Sink 与稀疏演进",
                "href": "#/interviews?qid=iv-06",
                "check": {
                  "type": "interview",
                  "id": "iv-06"
                }
              },
              {
                "kind": "节点",
                "title": "滑动窗口与局部-全局注意力 SWA",
                "href": "#/tech/swa",
                "check": {
                  "type": "tech_visit",
                  "id": "swa"
                }
              },
              {
                "kind": "排障",
                "title": "128K 长上下文 TTFT 飙升 12 秒定位沙盘",
                "href": "#/practice?mode=cases&case=case-ttft-128k",
                "check": {
                  "type": "case",
                  "id": "case-ttft-128k"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s2-r2",
            "code": "2D",
            "title": "混合线性与状态空间",
            "sub": "线性递归 · 局部与全局混合层",
            "kind": "架构拆解",
            "mins": "50 min",
            "tags": [
              "paper"
            ],
            "prereqs": [
              "r-s2",
              "r-s2-l2",
              "r-s2-r1"
            ],
            "unlocks": [
              "r-s3-r2"
            ],
            "mechanism": "线性注意力与状态空间模型（Mamba、GLA、Gated DeltaNet）将历史压缩进定长矩阵状态 S_t ∈ ℝ^{d_v×d_k}，实现 O(N) 分块并行训练与 O(1) 恒定内存解码。Gated DeltaNet 以衰减门 α_t 与秩-1 擦除 (I − β_t k_t k_t^⊤) 定点覆写旧键值；受限于 O(d_k) 记忆容量，纯线性层在逐字检索上逊于全注意，因此主流采用 3:1 或 7:1 线性与全注意交错排布。",
            "formula": "S_t = α_t S_{t−1} (I − β_t k_t k_t^⊤) + β_t v_t k_t^⊤ ,  o_t = S_t q_t",
            "formulaNote": "S_t ∈ ℝ^{d_v×d_k} 为定长状态，α_t ∈ (0, 1) 控制衰减，β_t 控制基于 Delta 误差的覆写步长。",
            "masteryChecks": [
              "推导出线性注意力的分块并行形式（Chunkwise Parallel Form），说明其如何在训练期映射为高利用率 Tensor Core GEMM",
              "从关联记忆容量上界（O(d_k) 个正交键值）阐明纯线性/SSM 模型为何在精确复制与大海捞针任务上劣于全注意力",
              "定量计算 3:1 或 7:1 混合线性架构在 256K 上下文下相对纯 GQA 的 KV Cache 与状态显存降幅"
            ],
            "pitfalls": [
              "误以为纯线性注意力在短上下文下一定更快，忽略其小块串行状态扫描在短序列上可能不如高度优化的 FlashAttention",
              "设计混合架构时把全注意力层全部堆在顶部而非均匀交错，导致深层特征无法及时进行跨段精确信息路由"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "混合线性注意力架构演进解析",
                "href": "#/tech/hybrid-linear",
                "check": {
                  "type": "tech_visit",
                  "id": "hybrid-linear"
                }
              },
              {
                "kind": "结构图",
                "title": "Qwen3-235B 现代架构设计对照",
                "href": "#/kb/qwen3-235b-a22b",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              },
              {
                "kind": "论文",
                "title": "核心文献库：状态空间与线性注意力论文",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 2
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 03",
        "stageTitle": "稀疏混合专家（Sparse MoE）与跨节点通信",
        "stageGoal": "吃透细粒度共享专家、无辅助损失动态偏置均衡、EP All-to-All 与 DualPipe 通信重叠，精准核算总参与激活参算力账。",
        "days": "Day 11–15",
        "spine": {
          "id": "r-s3",
          "code": "03",
          "title": "细粒度稀疏 MoE 架构",
          "sub": "Top-K 门控 · 共享专家 · 稀疏激活",
          "kind": "核心主干",
          "mins": "60 min",
          "tags": [
            "core",
            "arena",
            "deep"
          ],
          "prereqs": [
            "r-s2",
            "r-s2-l1",
            "r-s1-r1"
          ],
          "unlocks": [
            "r-s3-l1",
            "r-s3-l2",
            "r-s3-r1",
            "r-s3-r2",
            "r-s4"
          ],
          "mechanism": "稀疏混合专家用 N_s 个常驻共享专家与 N_r 个条件路由专家取代稠密 FFN，路由器按词元表征 h 仅激活得分最高的 Top-K 个路由专家并加权求和，将总参数容量与单词元算力解耦。DeepSeek-V3 每层含 1 共享 + 256 细粒度路由专家（每次激活 8 个），使 671B 总参模型单步仅激活 37B（激活率约 5.5%），以接近 37B 稠密模型的 FLOPs 换取超大规模参数知识容量。",
          "formula": "y = h + Σ_{s=1}^{N_s} FFN_s(h) + Σ_{i ∈ TopK(g)} g_i · FFN_i(h)",
          "formulaNote": "N_s 为共享专家数，TopK(g) 从 N_r 个路由专家选前 K 个并按归一化门控权重 g_i 加权聚合。",
          "masteryChecks": [
            "闭卷手撕 Sparse MoE Top-K 路由器、专家词元分发聚合与负载均衡辅助损失，确保梯度流经门控权重",
            "精准对比 Token-Choice（主流）与 Expert-Choice 路由的因果泄露风险及推理期自回归兼容性",
            "对比 Mixtral-8x7B（粗粒度）与 DeepSeek-V3 / Qwen3-235B（细粒度+共享）的架构与参数账差异"
          ],
          "pitfalls": [
            "对门控权重使用不可导索引或忘记把选中专家权重乘回专家输出，导致路由网络 W_g 根本收不到梯度",
            "将 Expert-Choice 路由直接照搬到自回归生成场景，忽略其在推理逐词生成时无法预知未来词元分布"
          ],
          "resources": [
            {
              "kind": "手撕",
              "title": "Sparse MoE Top-K 路由与专家分发手撕",
              "href": "#/arena/moe-topk-router",
              "check": {
                "type": "arena",
                "slug": "moe-topk-router"
              }
            },
            {
              "kind": "深水",
              "title": "五层拆解 DeepSeekMoE 稀疏专家架构",
              "href": "#/deep/moe",
              "check": {
                "type": "deep",
                "id": "moe"
              }
            },
            {
              "kind": "节点",
              "title": "混合专家 MoE 核心原理节点",
              "href": "#/tech/moe",
              "check": {
                "type": "tech_visit",
                "id": "moe"
              }
            },
            {
              "kind": "结构图",
              "title": "DeepSeek-V3 671B-A37B 矢量结构图",
              "href": "#/kb/deepseek-v3",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "r-s3-l1",
            "code": "3A",
            "title": "细粒度切分与共享专家",
            "sub": "256 路由专家 · 共享主干 · 专业化",
            "kind": "架构拆解",
            "mins": "45 min",
            "tags": [
              "deep",
              "story"
            ],
            "prereqs": [
              "r-s3"
            ],
            "unlocks": [
              "r-s3-l2",
              "r-s3-r2"
            ],
            "mechanism": "把 N 个粗专家的中间维按 1/m 切为 mN 个细粒度专家并将激活数扩为 mK，单词元激活参数与 FLOPs 恒定，但专家组合数从 C(N, K) 暴增至 C(mN, mK)（如 C(8, 2)=28 跃至 C(64, 8)≈4.4×10^9），极大增强子空间组合表达力。独立剥离的共享专家专职吸收所有词元共用的语法与高频常识，减少路由专家间的重复记忆，使各路由专家得以深度专业化。",
            "formula": "C(m N, m K) ≫ C(N, K) ,  d_{ff}^{fine} = d_{ff}^{coarse} / m",
            "formulaNote": "m 为细粒度切分倍数（常取 4–8）；等宽等算力前提下，细粒度化提升组合灵活性但增加 Grouped GEMM 调度粒度。",
            "masteryChecks": [
              "证明将专家按 m 倍细切并激活 mK 个时，总参数量、激活参数量与 FFN FLOPs 保持恒定，而路由投影开销上升 m 倍",
              "解释共享专家如何降低路由专家间的知识冗余，并分析若取消共享专家（如 Qwen3 MoE）需靠何种细粒度补偿",
              "分析细粒度化使每个专家分得的词元变少后，对 Grouped GEMM 硬件矩阵利用率与访存开销的副作用"
            ],
            "pitfalls": [
              "盲目增大细粒度倍数 m 却不配合 Grouped GEMM 融合内核，导致每专家矩阵过瘦、GPU 算力严重空转",
              "在门控函数上忽略 Sigmoid 替代 Softmax 的收益：当 K 较大且路由专家极多时，Sigmoid 避免专家间过度零和竞争"
            ],
            "resources": [
              {
                "kind": "深水",
                "title": "DeepSeekMoE 细粒度专家组合机理拆解",
                "href": "#/deep/moe",
                "check": {
                  "type": "deep",
                  "id": "moe"
                }
              },
              {
                "kind": "结构图",
                "title": "Llama 4 Maverick 交替 MoE 架构对照",
                "href": "#/kb/llama-4-maverick",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              },
              {
                "kind": "故事",
                "title": "2024 年在成本结构上叠能力",
                "href": "#/story/5-05",
                "check": {
                  "type": "stories_min",
                  "count": 2
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s3-l2",
            "code": "3B",
            "title": "路由坍塌与动态偏置",
            "sub": "Aux-Loss-Free · 偏置均衡",
            "kind": "数学机理",
            "mins": "50 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "r-s3",
              "r-s3-l1"
            ],
            "unlocks": [
              "r-s4-r2"
            ],
            "mechanism": "MoE 路由存在马太效应：少数初始高分专家捕获绝大多数词元，造成路由坍塌、丢词与其余专家欠拟合。传统 Switch/GShard 用可微辅助损失 L_aux = α·N Σ f_i P_i 强拉均衡，但 α 过大会干扰语言模型主梯度。DeepSeek-V3 提出无辅助损失策略：仅在 Top-K 选人时叠加动态偏置 b_i（不进加权系数），每步沿 sign(c̄ − c_i) 微调，零梯度干扰实现全局均衡。",
            "formula": "g_i' = s_i + b_i ,  b_i ← b_i + γ · sign(c̄ − c_i) ,  L_{aux} = α · N Σ_{i=1}^N f_i P_i",
            "formulaNote": "c_i 为专家 i 本步分得词元数，c̄ 为均值，γ ≈ 10^{−3} 为偏置步长；门控权重仍由原始 s_i 计算。",
            "masteryChecks": [
              "手推传统 L_aux = α·N Σ f_i P_i 为何能传递梯度（f_i 不可微但 P_i 可微），并证明完全均匀分布时下界等于 α",
              "精准说明 DeepSeek-V3 动态偏置为何只加在 Top-K 选人阶段而不加在加权系数 s_i 上，以及序列级极小平衡项的作用",
              "分析容量因子 CF（1.0–1.5）与无丢词 Dropless MoE（MegaBlocks）在显存波动与收敛质量上的权衡"
            ],
            "pitfalls": [
              "把动态偏置 b_i 一起代入最终加权门控或通过反向传播更新，违背了无梯度干扰的设计初衷",
              "认为有了无辅助损失动态偏置就能完全防止单条超长序列内部的局部专家倾斜，忽略序列级极弱辅助项的必要性"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "Sparse MoE 路由坍塌与无辅助损失动态偏置",
                "href": "#/interviews?qid=iv-07",
                "check": {
                  "type": "interview",
                  "id": "iv-07"
                }
              },
              {
                "kind": "手撕",
                "title": "MoE 负载均衡统计与辅助损失实现",
                "href": "#/arena/moe-topk-router",
                "check": {
                  "type": "arena",
                  "slug": "moe-topk-router"
                }
              },
              {
                "kind": "节点",
                "title": "MoE 路由稳定与容量因子演进",
                "href": "#/tech/moe",
                "check": {
                  "type": "tech_visit",
                  "id": "moe"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：虽然选人计数 f_i 含 argmax/TopK 不可微，但平均门控概率 P_i 对路由器权重可微，梯度经 P_i 压低高负载 f_i 专家概率；由 Cauchy-Schwarz 均匀时 f_i=P_i=1/N 得下界 α。",
              "关键要点：偏置 b_i 只参与 Top-K 选人决策，真正加权 FFN 输出的仍是原始门控分数 s_i，避免人为偏置扭曲语义权重；序列级极小平衡项防单条长样本内部极端失衡。",
              "关键要点：固定 CF 易在突发分布下丢弃 token（Token Dropping）损质量；Dropless MoE（MegaBlocks）用块稀疏/Grouped GEMM 零丢词，代价是显存随负载波动需预留安全余量。"
            ]
          }
        ],
        "rightBranches": [
          {
            "id": "r-s3-r1",
            "code": "3C",
            "title": "EP 跨节点与双向流水",
            "sub": "All-to-All · DualPipe 重叠",
            "kind": "分布式训练",
            "mins": "55 min",
            "tags": [
              "interview",
              "deep"
            ],
            "prereqs": [
              "r-s3"
            ],
            "unlocks": [
              "r-s4-l2"
            ],
            "mechanism": "专家并行（EP）将专家切分到多卡多节点，每层 MoE 须执行 Dispatch 与 Combine 两次 All-to-All，流量正比于 K·d_model。因跨机 IB 带宽仅为机内 NVLink 的约 1/3–1/4，无约束路由易致网络拥塞。DeepSeek-V3 用节点受限路由将单词元锁死在 M ≤ 4 节点（借机内 NVLink 扇出放大带宽），并用 DualPipe 双向流水将计算与通信重叠，逼近零暴露延迟。",
            "formula": "V_{A2A} = 2 · B · S · K · d_{model} · b · (1 − 1 / EP) ,  M_{nodes} ≤ 4",
            "formulaNote": "因子 2 为 Dispatch + Combine 双向传输，FP8 分发配合 BF16 回传可再减约 25% 通信量。",
            "masteryChecks": [
              "推导出单层 EP All-to-All 通信字节量及临界重叠条件：何时通信时间被 Attention + MLP 计算时间完全掩盖",
              "阐明节点受限路由（M ≤ 4）如何借助机内 NVLink 扇出放大机间 IB 带宽利用率，避免跨机流量随节点数线性恶化",
              "画出 DualPipe 双向流水线调度图，并说明其以 2× 权重显存为代价换取流水气泡减半与跨节点重叠的权衡"
            ],
            "pitfalls": [
              "忽略单个热点专家引发的长尾尾延迟（Straggler），按平均负载估算 All-to-All 耗时导致线上吞吐严重低于预期",
              "在通信受限集群上盲目增大 EP 并行度而未启用 FP8 Dispatch 压缩，使网络时间反超计算时间"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "3D 并行与 EP 专家并行通信量与重叠边界",
                "href": "#/interviews?qid=iv-08",
                "check": {
                  "type": "interview",
                  "id": "iv-08"
                }
              },
              {
                "kind": "深水",
                "title": "MoE 跨节点通信上限与 DualPipe 拆解",
                "href": "#/deep/moe",
                "check": {
                  "type": "deep",
                  "id": "moe"
                }
              },
              {
                "kind": "结构图",
                "title": "DeepSeek-V3 跨节点 EP 拓扑视图",
                "href": "#/kb/deepseek-v3",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s3-r2",
            "code": "3D",
            "title": "总参与激活参算力账",
            "sub": "总参显存 · 激活参算力 · 性价比",
            "kind": "系统协同",
            "mins": "45 min",
            "tags": [
              "lab",
              "story"
            ],
            "prereqs": [
              "r-s3",
              "r-s3-l1",
              "r-s2-r2"
            ],
            "unlocks": [
              "r-s4-l1",
              "r-s7-l1"
            ],
            "mechanism": "MoE 的核心经济学在于算力账与显存账的完全分离：训练（6·N_act）与 Prefill（2·N_act）算力仅由激活参数决定，而静态权重显存由总参 N_total · b_dtype 决定（671B FP8 仍需约 671 GB 显存）。Decode 阶段呈双态特征：低并发单步只搬运被激活专家、吐字极快；但高并发大 Batch 下各请求命中的专家并集迅速逼近全量 N_total，显存带宽优势被摊薄，需协同放大 EP 批规模。",
            "formula": "FLOPs_{tok} ≈ 6 · N_{act} ,  Bytes_{weight} = N_{total} · b_{dtype} ,  Ratio = N_{act} / N_{total}",
            "formulaNote": "训练约 6·N_{act}、推理约 2·N_{act}；大 Batch 解码时单步有效权重访存从 N_{act} 趋近 N_{total}。",
            "masteryChecks": [
              "精确拆算 DeepSeek-V3（671B/37B）与 Qwen3-235B-A22B 在 Prefill FLOPs、权重显存与最低部署卡数上的完整账本",
              "基于优惠券收集问题推导 Batch Size 增大时，MoE 单步解码期望被激活的不同专家数与有效带宽占用曲线",
              "论证在给定推理总成本（TCO）与延迟约束下，何时应选小稠密过训练模型、何时应选大总参低激活 MoE"
            ],
            "pitfalls": [
              "拿激活参数 N_act 估算 MoE 推理部署所需 GPU 显存，上线时直接因权重装不下而全线 OOM",
              "误以为 MoE 在所有 Batch Size 下都按 N_act 读取权重，忽略高并发下专家并集覆盖率趋近 100% 的带宽墙"
            ],
            "resources": [
              {
                "kind": "结构图",
                "title": "Qwen3-235B-A22B 激活参结构图谱",
                "href": "#/kb/qwen3-235b-a22b",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              },
              {
                "kind": "实验",
                "title": "大模型权重显存与激活显存计算器",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              },
              {
                "kind": "故事",
                "title": "开放权重与统一：把矩阵铺开",
                "href": "#/story/6-07",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 04",
        "stageTitle": "规模定律、分布式 3D 并行与混合精度训练",
        "stageGoal": "学习预训练全局算力预算、3D 并行通信推导、ZeRO/FSDP 显存精算、FP8 细粒度量化与千亿集群 Loss Spike 排障。",
        "days": "Day 16–20",
        "spine": {
          "id": "r-s4",
          "code": "04",
          "title": "大规模预训练系统总账",
          "sub": "算力预算 · 3D 并行 · 混合精度稳态",
          "kind": "核心主干",
          "mins": "55 min",
          "tags": [
            "core",
            "paper"
          ],
          "prereqs": [
            "r-s3"
          ],
          "unlocks": [
            "r-s4-l1",
            "r-s4-l2",
            "r-s4-r1",
            "r-s4-r2",
            "r-s5"
          ],
          "mechanism": "千亿参数预训练是在固定算力、显存、互联带宽与数值精度四重约束下求解最优吞吐与最低验证损失。短序列下每词元前向约 2N、反向（激活梯度与权重梯度）约 4N，合计 C ≈ 6·N·D；长序列还需补算 12·L·S·d_model 注意力二次项。万卡集群以有效算力利用率 MFU（H100 集群常为 35%–55%）为核心指标，统筹预算配比、3D/EP 并行拓扑、重计算与 FP8 稳态防线。",
          "formula": "C ≈ 6 · N · D ,  T_{step} = (6 · N · B_{global} · S) / (N_{GPU} · PeakFLOPs · MFU)",
          "formulaNote": "N 为激活非嵌入参数量，D 为总训练词元数，B_{global}·S 为全局单步词元数（常取 4M–60M tokens）。",
          "masteryChecks": [
            "闭卷从矩阵乘前向 2N 与反向 4N 推导出 C ≈ 6ND，并补全开启全量激活重计算后变为 8ND 的计算账",
            "给定目标模型规模、数据量、H100 卡数与目标 MFU，准确估算总训练天数与有效算力电费成本",
            "区分 HFU（硬件算力利用率，含重计算）与 MFU（仅计有效前反向），避免用虚高指标误导集群调优"
          ],
          "pitfalls": [
            "在长上下文（如 S=32K/128K）继续训练阶段仍套用 6ND 近似公式，漏算 12·L·S·d 级注意力 FLOPs 导致 MFU 严重失真",
            "把激活重计算带来的额外前向算力算入有效 MFU，造成关闭重计算反而看似利用率下降的错误判断"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "规模定律与算力前沿核心节点",
              "href": "#/tech/t3",
              "check": {
                "type": "tech_visit",
                "id": "t3"
              }
            },
            {
              "kind": "节点",
              "title": "FP8 混合精度训练核心节点",
              "href": "#/tech/fp8",
              "check": {
                "type": "tech_visit",
                "id": "fp8"
              }
            },
            {
              "kind": "论文",
              "title": "核心文献库：Chinchilla / Megatron / ZeRO",
              "href": "#/reference?tab=papers",
              "check": {
                "type": "papers_min",
                "count": 3
              }
            },
            {
              "kind": "结构图",
              "title": "Llama 3.1 405B 万卡集群基线架构",
              "href": "#/kb/llama-3-1-405b",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "r-s4-l1",
            "code": "4A",
            "title": "规模定律与推理过训练",
            "sub": "Chinchilla · 15T · 推理过训",
            "kind": "数学机理",
            "mins": "50 min",
            "tags": [
              "interview",
              "story"
            ],
            "prereqs": [
              "r-s4",
              "r-s1-l1",
              "r-s3-r2"
            ],
            "unlocks": [
              "r-s5",
              "r-s6-r1"
            ],
            "mechanism": "Chinchilla 借 IsoFLOP 拟合损失幂律 L(N, D) = E + A/N^α + B/D^β（α≈0.34、β≈0.28），证得固定训练算力下参数与数据应同步放大，最优比例 D ≈ 20·N。现代小中尺寸主力（如 Llama-3-8B 训 15T 词元，达 1875·N）却主动大规模过训练：面向亿级推理流量时，将全生命周期推理算力计入总账，多付一次性预训练换小尺寸 N 具压倒性 ROI。",
            "formula": "L(N, D) = E + A / N^α + B / D^β ,  D_{Chinchilla} ≈ 20 · N ,  D_{infer-opt} ≫ 20 · N",
            "formulaNote": "E 为自然语言不可约熵下界（约 1.69）；实际过训练倍率常达 100·N 至 2000·N，直至高质量语料重复收益递减。",
            "masteryChecks": [
              "用拉格朗日乘子法在 6ND = C 约束下求 L(N, D) 极小值，推导出 N_opt ∝ C^{β/(α+β)} 与 D_opt ∝ C^{α/(α+β)}",
              "构建包含训练算力 6ND 与全生命周期推理算力 2N·D_infer 的联合成本函数，证明推理最优 N 显著小于 Chinchilla 最优",
              "掌握 μP（Maximal Update Parameterization）如何实现小模型搜超参零迁移到大模型及 WSD 学习率调度优势"
            ],
            "pitfalls": [
              "把 Chinchilla 的 20N 当作唯一金科玉律，无视线上亿级推理吞吐成本去训练严重欠训练的超大模型",
              "将高质量语料无节制重复 10 个 Epoch 以上仍期望损失按幂律线性下降，忽略重复 4 轮后有效数据增益急剧衰减"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "Chinchilla Scaling Laws 与推理最优过训练权衡",
                "href": "#/interviews?qid=iv-12",
                "check": {
                  "type": "interview",
                  "id": "iv-12"
                }
              },
              {
                "kind": "节点",
                "title": "规模定律演进与幂律边界",
                "href": "#/tech/t3",
                "check": {
                  "type": "tech_visit",
                  "id": "t3"
                }
              },
              {
                "kind": "故事",
                "title": "同一个 Llama 品牌下的不同能力边界",
                "href": "#/story/4-05",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s4-l2",
            "code": "4B",
            "title": "3D 并行通信量推导",
            "sub": "TP · PP · DP · 通信重叠边界",
            "kind": "分布式训练",
            "mins": "60 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "r-s4",
              "r-s3-r1"
            ],
            "unlocks": [
              "r-s4-r1",
              "r-s7-l1"
            ],
            "mechanism": "Megatron 张量并行（TP）以列并行接行并行切分注意力与 MLP，每层前反向合计 4 次 AllReduce（SP 序列并行下等价拆为 AllGather + ReduceScatter），通信落在关键路径且量大，常限于机内 NVLink（TP ≤ 8）。流水线并行（PP）仅在阶段边界传激活，适配跨机，1F1B 气泡为 (PP−1)/(PP−1+M)；数据并行（DP）反向异步归约梯度以重叠通信。",
            "formula": "V_{TP} = 4 · L · B · S · d_{model} · b · ((TP − 1) / TP) ,  Bubble_{1F1B} = (PP − 1) / (PP − 1 + M)",
            "formulaNote": "M 为流水微批数（要求 M ≥ 4·PP 以压低气泡）；交错式 1F1B（Virtual Stages v）可将气泡再降为 1/v。",
            "masteryChecks": [
              "手绘 Megatron ColumnLinear + RowLinear 前向与反向算子图，证明每层恰好需要 4 次 AllReduce（或 SP 下等量集合通信）",
              "定量对比 TP、PP、DP、CP（Ring Attention 上下文并行）与 EP 的单步通信字节量、通信域与带宽敏感度",
              "推导交错式 1F1B（Interleaved 1F1B）为何能在降低流水气泡的同时使点对点通信频次翻倍，并界定其适用条件"
            ],
            "pitfalls": [
              "在跨节点低带宽网络上开启 TP=16，导致每次矩阵乘都被阻塞在跨机 AllReduce 上、MFU 断崖式暴跌",
              "误以为开启 Sequence Parallelism（SP）能减少 TP 通信量（SP 总通信字节不变，核心价值是切分 Norm/Dropout 冗余激活显存）"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "3D 并行（TP/PP/DP）与 EP 通信量精确推导",
                "href": "#/interviews?qid=iv-08",
                "check": {
                  "type": "interview",
                  "id": "iv-08"
                }
              },
              {
                "kind": "公式",
                "title": "分布式并行通信与气泡公式速查",
                "href": "#/reference?tab=formulas",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              },
              {
                "kind": "节点",
                "title": "分布式训练与推理系统瓶颈对照",
                "href": "#/tech/serving-systems",
                "check": {
                  "type": "tech_visit",
                  "id": "serving-systems"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "r-s4-r1",
            "code": "4C",
            "title": "ZeRO-3 与 FSDP",
            "sub": "16Ψ 显存拆分 · 通信权衡",
            "kind": "分布式训练",
            "mins": "55 min",
            "tags": [
              "interview",
              "lab",
              "case"
            ],
            "prereqs": [
              "r-s4",
              "r-s4-l2"
            ],
            "unlocks": [
              "r-s5-l2"
            ],
            "mechanism": "BF16/FP32 混合精度 AdamW 每参数静态状态占 16Ψ 字节：2Ψ 权重、2Ψ 梯度、4Ψ FP32 主权重与 8Ψ 一二阶动量。DDP 全卡复制；ZeRO-1 切分 12Ψ 优化器且零增通信，ZeRO-2 增切梯度仍保 2Ψ 通信（ReduceScatter + AllGather），ZeRO-3 / FSDP 连权重切分使静态显存降至 16Ψ/N_d，前反向各增一次参数 AllGather（共 3Ψ，靠预取掩盖）。",
            "formula": "M_{ZeRO1} = 4Ψ + 12Ψ / N_d ,  M_{ZeRO2} = 2Ψ + 14Ψ / N_d ,  M_{ZeRO3} = 16Ψ / N_d",
            "formulaNote": "Ψ 为模型参数总数，N_d 为数据并行度；70B 模型静态状态达 1.12 TB，需配合 FSDP 与选择性激活重计算落盘。",
            "masteryChecks": [
              "闭卷默写混合精度 AdamW 的 16Ψ 字节逐项明细，以及 ZeRO-1/2/3 与 FSDP 各自的静态显存公式与总通信量（2Ψ vs 3Ψ）",
              "精确对比完整激活重计算与选择性重计算（仅重算 Attention/Norm 而保留大矩阵输入）在显存降幅与计算开销间的帕累托前沿",
              "解释 FSDP Hybrid Sharding（机内全切分、机间 DDP）如何在多节点集群上平衡显存上限与跨机 AllGather 拥塞"
            ],
            "pitfalls": [
              "误算 70B 训练显存为 70×2 = 140 GB 而忽略 FP32 主权重与 Adam 动量，少算了整整 8 倍静态显存",
              "在梯度累积（Gradient Accumulation）多步微批场景下未启用 FSDP no_sync，导致每个微批都触发多余的梯度 ReduceScatter"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "ZeRO-1/2/3 与 FSDP 显存核算与通信权衡",
                "href": "#/interviews?qid=iv-09",
                "check": {
                  "type": "interview",
                  "id": "iv-09"
                }
              },
              {
                "kind": "实验",
                "title": "显存计算器：权重、梯度与优化器账本",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              },
              {
                "kind": "排障",
                "title": "70B 模型显存 OOM 抢救与切分实战",
                "href": "#/practice?mode=cases&case=case-oom-70b",
                "check": {
                  "type": "case",
                  "id": "case-oom-70b"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s4-r2",
            "code": "4D",
            "title": "FP8 量化与尖峰排障",
            "sub": "E4M3 · 分块缩放 · 尖峰定位",
            "kind": "分布式训练",
            "mins": "60 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "r-s4",
              "r-s1-r1",
              "r-s3-l2"
            ],
            "unlocks": [
              "r-s5",
              "r-s6"
            ],
            "mechanism": "FP8 严格分工：E4M3（最大 448）精度高用于前向，E5M2（最大 57344）动态范围宽用于反向梯度。DeepSeek-V3 用 1×128 激活瓦片与 128×128 权重块细粒度在线缩放隔离离群值，每 4 块将 Hopper WGMMA 约 14 位尾数累加器升至 FP32 防漂移。遇 Loss Spike 需联动监控逐层梯度范数、最大 Logit、Adam 更新比与毒分片，必要时回滚百步跳批并收紧裁剪。",
            "formula": "x_q = clip(round(x / s_g), −Q_{max}, Q_{max}) ,  s_g = max_{i ∈ g}(|x_i|) / Q_{max}",
            "formulaNote": "E4M3 下 Q_{max} = 448，激活取 1×128 瓦片、权重取 128×128 块；Norm/门控/主权重保高精度。",
            "masteryChecks": [
              "阐明 E4M3 与 E5M2 的指数/尾数位分配与动态范围，以及 Hopper Tensor Core FP8 GEMM 内部累加截断导致 2% 相对误差的硬件根因",
              "对比 Delayed Scaling（Transformer Engine）与在线细粒度块缩放（DeepSeek-V3）对离群激活值的鲁棒性差异",
              "背诵并演练千亿预训练 Loss Spike 的五步一线诊断清单（区分硬件静默故障、毒数据、梯度爆炸、注意力 Logit 暴走与 Adam 二阶矩滞后）"
            ],
            "pitfalls": [
              "对 RMSNorm、RoPE、注意力 Softmax、MoE 路由器与 LM Head 盲目施加 FP8 量化，引发训练早期不可逆发散",
              "遭遇 Loss Spike 后不检查毒数据与权重健康状态直接强行降 10 倍学习率，掩盖深层数值隐患且造成后期欠拟合"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "FP8 E4M3/E5M2、细粒度量化与 Hopper 累加陷阱",
                "href": "#/interviews?qid=iv-10",
                "check": {
                  "type": "interview",
                  "id": "iv-10"
                }
              },
              {
                "kind": "面经",
                "title": "千亿预训练 Loss Spike 根因归类与排障清单",
                "href": "#/interviews?qid=iv-11",
                "check": {
                  "type": "interview",
                  "id": "iv-11"
                }
              },
              {
                "kind": "节点",
                "title": "FP8 细粒度混合精度训练技术节点",
                "href": "#/tech/fp8",
                "check": {
                  "type": "tech_visit",
                  "id": "fp8"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 05",
        "stageTitle": "后训练对齐：SFT、RLHF-PPO、DPO 与参数高效微调",
        "stageGoal": "吃透后训练对齐全栈数学，手推 PPO 四模型显存账与 DPO 隐式奖励闭式解，闭卷手撕 LoRA 零延迟合并与 DPO 损失。",
        "days": "Day 21–25",
        "spine": {
          "id": "r-s5",
          "code": "05",
          "title": "后训练对齐与微调范式",
          "sub": "SFT → RLHF → DPO → PEFT",
          "kind": "核心主干",
          "mins": "50 min",
          "tags": [
            "core",
            "story"
          ],
          "prereqs": [
            "r-s4",
            "r-s4-l1",
            "r-s4-r2"
          ],
          "unlocks": [
            "r-s5-l1",
            "r-s5-l2",
            "r-s5-r1",
            "r-s5-r2",
            "r-s6"
          ],
          "mechanism": "预训练基座拟合的是互联网文本续写分布 P(x)，而非指令遵循与价值对齐助手。后训练沿 SFT（激发格式与既有知识）→ 偏好优化（RLHF-PPO 或 DPO）→ 参数高效微调（LoRA/QLoRA）逐级演进。无论在线强化学习还是离线对比优化，其统一数学内核均是在 KL 散度约束 β·D_KL(π_θ ‖ π_ref) 下最大化期望奖励，防止策略偏离预训练流形而缴纳高额对齐税（Alignment Tax）。",
          "formula": "max_{π_θ} 𝔼_{x, y ∼ π_θ}[r_φ(x, y)] − β · D_{KL}(π_θ(y|x) ‖ π_{ref}(y|x))",
          "formulaNote": "π_{ref} 常为 SFT 冻结快照，β 控制探索与防退化张力（通常取 0.01–0.1）；此目标同时导出 PPO 与 DPO。",
          "masteryChecks": [
            "在 Prompt Engineering、RAG、LoRA/SFT、全参微调与 RL 对齐之间，建立清晰的能力边界与投入产出决策矩阵",
            "推导 KL 正则化优化目标的解析最优解 π*(y|x) ∝ π_ref(y|x)·exp(r(x,y)/β)，理解 PPO 与 DPO 的理论联系",
            "解释对齐税（Alignment Tax）的量化观测手段以及如何通过回放预训练语料与多目标奖励予以抑制"
          ],
          "pitfalls": [
            "寄希望于用几千条 SFT 数据向模型注入全新长尾世界知识，忽略 SFT 本质是风格与既有知识路由的激发器",
            "仅看对话盲测胜率（Arena Elo）而不监控 MMLU/代码/数学基座回归集，导致对齐后通用推理能力暗中退化"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "Constitutional AI 与人类偏好对齐演进",
              "href": "#/tech/constitutional-ai",
              "check": {
                "type": "tech_visit",
                "id": "constitutional-ai"
              }
            },
            {
              "kind": "节点",
              "title": "评测方法论与微调决策矩阵",
              "href": "#/tech/eval-finetune-matrix",
              "check": {
                "type": "tech_visit",
                "id": "eval-finetune-matrix"
              }
            },
            {
              "kind": "故事",
              "title": "指令对齐与对话：怎样算好回答",
              "href": "#/story/2-03",
              "check": {
                "type": "stories_min",
                "count": 5
              }
            },
            {
              "kind": "节点",
              "title": "少样本上下文学习与微调边界",
              "href": "#/tech/t4",
              "check": {
                "type": "tech_visit",
                "id": "t4"
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "r-s5-l1",
            "code": "5A",
            "title": "SFT 掩码隔离与防遗忘",
            "sub": "Packing 块掩码 · 多样性 · 遗忘控制",
            "kind": "后训练对齐",
            "mins": "45 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "r-s5"
            ],
            "unlocks": [
              "r-s5-r2",
              "r-s6-l2"
            ],
            "mechanism": "高效 SFT 重视任务多样性与纯净度而非盲目堆量，且交叉熵损失必须仅落在助手回复词元 T_ans 上（屏蔽提示词），防止死记用户输入。为消除短样本 Padding 浪费，工程采用 Sequence Packing 将多样本拼入定长窗，但必须施加块对角因果注意力掩码并按文档重置 RoPE 位置索引，杜绝跨样本污染；辅以 5%–15% 通用回放数据与 1e-5 级低学习率（1–3 轮）控制灾难性遗忘。",
            "formula": "L_{SFT} = −(1 / N_{ans}) Σ_{t ∈ T_{ans}} log π_θ(y_t | x, y_{<t}) ,  M_{pack}[i, j] = −∞  (doc_i ≠ doc_j)",
            "formulaNote": "N_{ans} 为有效助手回复词元数；FlashAttention varlen 借 cu_seqlens 实现零显存块对角隔离。",
            "masteryChecks": [
              "画出多轮对话 + Sequence Packing 场景下正确的 labels 掩码、块对角注意力掩码与 position_ids 重置逻辑",
              "对比按样本平均与按词元平均（Token-level vs Sample-level Loss）在梯度累积下引发的长度偏差 Bug",
              "设计一套防止垂域 SFT 引发通用能力灾难性遗忘的数据混合比例、学习率调度与回归监控方案"
            ],
            "pitfalls": [
              "开启 Sequence Packing 却复用普通下三角因果掩码，导致后一条无关对话意外关注到前一条样本的上下文",
              "在分布式梯度累积时按微批内部有效回复词元数分别取均值再求和，导致短回复样本获得数倍于长回复的异常权重"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "SFT 数据多样性、Packing 掩码与防遗忘工程",
                "href": "#/interviews?qid=iv-19",
                "check": {
                  "type": "interview",
                  "id": "iv-19"
                }
              },
              {
                "kind": "节点",
                "title": "微调策略矩阵与数据质量治理",
                "href": "#/tech/eval-finetune-matrix",
                "check": {
                  "type": "tech_visit",
                  "id": "eval-finetune-matrix"
                }
              },
              {
                "kind": "故事",
                "title": "3-01 预训练奠基：Transformer、BERT 与 T5 统一文本多任务范式",
                "href": "#/story/3-01",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s5-l2",
            "code": "5B",
            "title": "RLHF-PPO 与奖励劫持",
            "sub": "四模型显存 · GAE · 防奖励劫持",
            "kind": "后训练对齐",
            "mins": "60 min",
            "tags": [
              "interview",
              "story"
            ],
            "prereqs": [
              "r-s5",
              "r-s4-r1"
            ],
            "unlocks": [
              "r-s5-r1",
              "r-s6-l1"
            ],
            "mechanism": "标准 RLHF-PPO 需同时调度四套大模型：可训练 Actor（π_θ）与 Critic（V_φ）、冻结 Ref（π_ref）与 RM（r_ψ），显存约达单模型训练的 2.5–3.5 倍，常借 Hybrid Engine 分时共卡切换推理与训练。优势靠 GAE 按 (γλ)^l 权衡偏差与方差；因神经 RM 只是偏好代理，极易诱发冗长讨好等 Reward Hacking，须靠自适应 KL 刹车与在线重标 RM 治理。",
            "formula": "L_{CLIP}(θ) = 𝔼[min(r_t(θ) Â_t, clip(r_t(θ), 1−ε, 1+ε) Â_t)] ,  Â_t = Σ_{l=0}^{T−t} (γ λ)^l δ_{t+l}",
            "formulaNote": "r_t = π_θ / π_{old}，ε 常取 0.2，δ_t = r_t + γ V_{t+1} − V_t 为 TD 残差。",
            "masteryChecks": [
              "精确核算 70B 规模下 PPO 四模型（Actor、Critic、Ref、RM）各自的参数、梯度与优化器显存，并说明 Hybrid Engine 共卡思路",
              "手推 GAE 中 λ = 0（纯 TD、低方差高偏差）与 λ = 1（纯 MC、无偏高方差）的退化行为及 LLM 场景通常取 γ=1、λ=0.95 的原因",
              "列举三种典型 Reward Hacking 失效模式及对应观测曲线（RM 分数虚高但 KL 飙升、响应长度异常拉长、人工胜率下滑）"
            ],
            "pitfalls": [
              "初始化 Critic 时未用奖励模型权重热启且未做早期 Critic Warmup，导致初期优势估计噪声极大、直接带崩 Actor 策略",
              "把 KL 惩罚直接减在最终 PPO 损失外而非逐词元融入每步即时奖励 r_t，造成不同步长的信用分配不一致"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "RLHF PPO 四模型显存、GAE 与 Reward Hacking",
                "href": "#/interviews?qid=iv-20",
                "check": {
                  "type": "interview",
                  "id": "iv-20"
                }
              },
              {
                "kind": "节点",
                "title": "人类反馈强化学习（RLHF）核心机制",
                "href": "#/tech/t5",
                "check": {
                  "type": "tech_visit",
                  "id": "t5"
                }
              },
              {
                "kind": "故事",
                "title": "在线 RLHF 与 √KL 刹车早期实践",
                "href": "#/story/2-03",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "r-s5-r1",
            "code": "5C",
            "title": "DPO 闭式推导与偏置",
            "sub": "隐式奖励 · 长度偏置 · 似然坍塌",
            "kind": "算子手撕",
            "mins": "55 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "r-s5",
              "r-s5-l2"
            ],
            "unlocks": [
              "r-s6-l1"
            ],
            "mechanism": "DPO 将 KL 最优策略反解为隐式奖励 r(x, y) = β log(π*/π_ref) + β log Z(x)，代入 Bradley-Terry 模型后配分函数 Z(x) 严格抵消，免去 RM 与在线采样，仅需 π_θ 与冻结 π_ref 即可监督优化。但静态离线 DPO 易现似然坍塌（好坏样本对数概率同步下滑）与长度偏置，工程常用在线迭代 DPO、SimPO 长度归一化或叠加 NLL 锚定损失校正。",
            "formula": "L_{DPO}(θ) = −𝔼[log σ(β log(π_θ(y_w|x) / π_{ref}(y_w|x)) − β log(π_θ(y_l|x) / π_{ref}(y_l|x)))]",
            "formulaNote": "隐式奖励差 Δ = β(log r_w − log r_l)，β 常取 0.1–0.5；梯度对误排样本自动加权 σ(−Δ)。",
            "masteryChecks": [
              "五步闭卷完成 DPO 闭式推导：从 KL 最优策略反解 r(x, y)，带入 Bradley-Terry 消去 Z(x)，并求出 ∂L_DPO/∂θ 梯度表达式",
              "闭卷在靶场实现 DPO 损失函数（正确掩蔽提示词并求回复级对数概率之和），验证隐式奖励精度与梯度数值",
              "剖析静态离线 DPO 与在线 PPO 不等价的根本原因（分布偏移与似然位移），对比 IPO、KTO、SimPO、ORPO 的改进点"
            ],
            "pitfalls": [
              "计算序列 log π(y|x) 时误把 Prompt 词元也算进对数概率求和，污染隐式奖励边界",
              "在代码与数学推理等强唯一解任务上仅凭离线 DPO 追求高 margin，导致正确答案的绝对生成概率反而持续下滑"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "DPO 隐式奖励闭式推导、等价前提与缺陷剖析",
                "href": "#/interviews?qid=iv-21",
                "check": {
                  "type": "interview",
                  "id": "iv-21"
                }
              },
              {
                "kind": "手撕",
                "title": "DPO 偏好优化与 GRPO 损失函数手撕",
                "href": "#/arena/dpo-grpo-loss",
                "check": {
                  "type": "arena",
                  "slug": "dpo-grpo-loss"
                }
              },
              {
                "kind": "公式",
                "title": "Bradley-Terry 与 DPO 梯度公式卡片",
                "href": "#/reference?tab=formulas",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s5-r2",
            "code": "5D",
            "title": "LoRA 秩选择与零合并",
            "sub": "低秩旁路 · QLoRA · 零延迟合并",
            "kind": "算子手撕",
            "mins": "50 min",
            "tags": [
              "arena",
              "interview",
              "lab"
            ],
            "prereqs": [
              "r-s5",
              "r-s5-l1"
            ],
            "unlocks": [
              "r-s7-r1"
            ],
            "mechanism": "LoRA 冻结原矩阵 W_0 并并联低秩残差 (α/r)·B A（A 随机初始化、B 全零初始化保证初始步零扰动）。全线性层挂载（注意力 Q/K/V/O 加 MLP 三矩阵）显著优于仅挂 Q/V，高秩可改用 rsLoRA 的 α/√r 稳态缩放。部署前直接合并 W_merged = W_0 + (α/r) B A，推理零新增延迟；QLoRA 以 NF4 双量化与分页优化器降约 70% 显存，代价是反量化带来约 30% 吞吐损失。",
            "formula": "h = W_0 x + (α / r) · B A x ,  W_{merged} = W_0 + (α / r) · B A",
            "formulaNote": "A ∈ ℝ^{r×d_{in}}、B ∈ ℝ^{d_{out}×r}，参数比约 2r/(d_{in}+d_{out})，r 取 8–64。",
            "masteryChecks": [
              "闭卷实现 LoRA 线性层的前向旁路、Dropout 位置、缩放系数与零延迟合并/解合并方法，通过全量数值等价单测",
              "解释为何必须将 B 零初始化而 A 非零初始化（若两者均零初始化则反向梯度全零对称锁死），并推导 LoRA+ 不同步学习率机理",
              "定量对比 LoRA、QLoRA（NF4 + 双量化 + 分页优化器）与全参微调（FFT）在显存账、知识注入上限与抗遗忘上的边界"
            ],
            "pitfalls": [
              "执行权重合并时忘记乘以缩放因子 α/r，或在推理引擎开启多租户动态 Adapter 时错误把某租户权重永久写回主矩阵",
              "在代码、医学等海量新知识领域盲目用 r=4 仅微调 Q/V 期望追平全参微调，忽略低秩更新的记忆容量上界"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "LoRA 低秩适配前向与零延迟权重合并",
                "href": "#/arena/lora-linear",
                "check": {
                  "type": "arena",
                  "slug": "lora-linear"
                }
              },
              {
                "kind": "面经",
                "title": "LoRA / QLoRA 秩选择、目标层与 FFT 边界",
                "href": "#/interviews?qid=iv-24",
                "check": {
                  "type": "interview",
                  "id": "iv-24"
                }
              },
              {
                "kind": "实验",
                "title": "微调显存对比：全参 FFT vs LoRA / QLoRA",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 06",
        "stageTitle": "可验证强化学习（RLVR）、GRPO 与多模态原生融合",
        "stageGoal": "掌握 RLVR 与 GRPO/DAPO 算法修正、R1-Zero 涌现与冷启动四阶段配方、Test-Time Compute 与原生早期融合多模态。",
        "days": "Day 26–30",
        "spine": {
          "id": "r-s6",
          "code": "06",
          "title": "RLVR 与慢思考推理范式",
          "sub": "可验证奖励 · 推理链涌现 · 模态融合",
          "kind": "核心主干",
          "mins": "55 min",
          "tags": [
            "core",
            "story"
          ],
          "prereqs": [
            "r-s5",
            "r-s4-r2"
          ],
          "unlocks": [
            "r-s6-l1",
            "r-s6-l2",
            "r-s6-r1",
            "r-s6-r2",
            "r-s7"
          ],
          "mechanism": "可验证强化学习（RLVR）用数学符号校验、代码单元测试与形式化证明器等确定性二元奖励 r(x, y) ∈ {0, 1} 替代脆弱的神经奖励模型，打破了 Reward Hacking 对强化学习步数的限制。随算力在海量可验证题目上持续扩展，模型自发演化出长思维链规划、验证与回溯，开辟出预训练之外的新规模曲线；同时原生早期融合多模态正把深思推理拓展至图文音统一词元流。",
          "formula": "r(x, y) ∈ {0, 1} ,  J_{RLVR}(θ) = 𝔼_{x ∼ D, y ∼ π_θ}[r_{verif}(x, y)] − β · D_{KL}(π_θ ‖ π_{ref})",
          "formulaNote": "r_{verif} 由规则/编译器/数学验证器客观给出；与传统 RLHF 相比，RLVR 允许更低 β 与更长 horizon 的探索。",
          "masteryChecks": [
            "从奖励信号信噪比与抗劫持能力对比 RLHF（主观神经 RM）与 RLVR（客观可验证规则），说明后者为何能支撑万步级规模化",
            "阐述前沿推理模型（o1/o3、DeepSeek-R1、Qwen3 Hybrid Thinking）在显式思考预算与长思维链蒸馏上的技术路线异同",
            "识别可验证奖励向开放域（写作、安全、Agent 轨迹）迁移时的验证器构造瓶颈与合成评测替代路径"
          ],
          "pitfalls": [
            "以为 RLVR 完全杜绝了 Reward Hacking，忽略代码测试覆盖不全时模型仍会硬编码测试用例或伪造输出绕过校验",
            "在缺乏基础能力的极小基座模型（< 3B）上直接做大规模纯 RL 期望涌现复杂推理，忽略蒸馏小模型远比纯 RL 高效"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "强化学习思维链与慢思考范式",
              "href": "#/tech/t10",
              "check": {
                "type": "tech_visit",
                "id": "t10"
              }
            },
            {
              "kind": "节点",
              "title": "组相对策略优化 GRPO 核心节点",
              "href": "#/tech/grpo",
              "check": {
                "type": "tech_visit",
                "id": "grpo"
              }
            },
            {
              "kind": "结构图",
              "title": "DeepSeek-R1 推理模型矢量谱系",
              "href": "#/kb/deepseek-r1",
              "check": {
                "type": "route_visit",
                "id": "kb"
              }
            },
            {
              "kind": "故事",
              "title": "推理扩展：把想多久变成可调旋钮",
              "href": "#/story/1-06",
              "check": {
                "type": "stories_min",
                "count": 6
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "r-s6-l1",
            "code": "6A",
            "title": "GRPO 与 DAPO 修正",
            "sub": "去 Critic · 组优势 · Dr.GRPO",
            "kind": "算子手撕",
            "mins": "65 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "r-s6",
              "r-s5-l2",
              "r-s5-r1"
            ],
            "unlocks": [
              "r-s6-l2",
              "r-s7-r1"
            ],
            "mechanism": "GRPO 砍掉与 Actor 等大的 Critic 价值网络，对同题采样 G 条轨迹（G=8–64），以组内标准化奖励 Â_i = (r_i − mean)/(std + ε) 估算优势，立省约 40%–50% 显存，并用无偏非负 k3 近似算 KL。前沿变体修复原版偏差：DAPO 用 Clip-Higher（0.28/0.2）保熵、动态滤除零方差组并改 Token 级损失；Dr.GRPO 去掉长度与 std 除数消除长度偏置。",
            "formula": "Â_i = (r_i − mean(r_{1..G})) / (std(r_{1..G}) + ε) ,  r_{i,t}(θ) = π_θ(o_{i,t} | q, o_{i,<t}) / π_{old}(o_{i,t} | q, o_{i,<t})",
            "formulaNote": "同组 G 条轨迹全对或全错时 std = 0 致梯度归零；Dr.GRPO 去掉分母 std 与 |o_i| 归一化以消除长度与难度偏置。",
            "masteryChecks": [
              "闭卷在靶场实现 GRPO 组内相对优势归一化、零方差样本掩码、PPO-Clip 替代目标与无偏 k3 KL 惩罚项",
              "数学推导出原版 GRPO 除以 |o_i| 为何会激励错误轨迹越写越长，以及除以 std 为何放大极端简单/极端困难题目的梯度权重",
              "准确复述 DAPO 四大核心组件（Clip-Higher、Dynamic Sampling、Token-Level Loss、Overlong Reward Shaping）各自的故障靶点"
            ],
            "pitfalls": [
              "实现 KL 惩罚时误用一阶近似 log(π/π_ref) 导致局部出现负 KL 与高方差震荡，而非 k3 形式 r − log r − 1",
              "忽略同组全 0 或全 1 奖励导致的有效 Batch Size 骤缩，未做动态重采样使后期大量 Rollout 算力白白浪费"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "GRPO 组内相对优势与 KL 损失手撕",
                "href": "#/arena/dpo-grpo-loss",
                "check": {
                  "type": "arena",
                  "slug": "dpo-grpo-loss"
                }
              },
              {
                "kind": "面经",
                "title": "DeepSeek-R1 GRPO、RLVR 与 DAPO / Dr.GRPO",
                "href": "#/interviews?qid=iv-22",
                "check": {
                  "type": "interview",
                  "id": "iv-22"
                }
              },
              {
                "kind": "节点",
                "title": "GRPO 算法演进与方差优化节点",
                "href": "#/tech/grpo",
                "check": {
                  "type": "tech_visit",
                  "id": "grpo"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：重点核对：同组奖励均方差归一化、std≈0 时将优势清零掩码、重要性比率 clip(r, 1−ε, 1+ε) 以及无偏非负 k3 KL 项 exp(log_ref − log_cur) − (log_ref − log_cur) − 1。",
              "关键要点：原版每条回复先除以 |o_i| 会让负优势的错误长回复单 token 惩罚更轻、反而鼓励废话拉长；除以组 std 会使极易/极难题（方差小）获得超大权重引发梯度抖动。",
              "关键要点：Clip-Higher 救探索熵坍塌；Dynamic Sampling 剔除全对/全错零梯度组；Token-Level Loss 修长度偏置；Overlong Shaping 温柔惩罚超长截断而非一刀切 −1。"
            ]
          },
          {
            "id": "r-s6-l2",
            "code": "6B",
            "title": "R1-Zero 涌现与冷启动",
            "sub": "纯 RL 反思 · 多阶段冷启动 · 拒绝采样",
            "kind": "强化推理",
            "mins": "50 min",
            "tags": [
              "story"
            ],
            "prereqs": [
              "r-s6",
              "r-s6-l1",
              "r-s5-l1"
            ],
            "unlocks": [
              "r-s6-r1"
            ],
            "mechanism": "DeepSeek-R1-Zero 跳过 SFT 直接在基座跑纯 GRPO（仅靠准确率与格式奖励），自发涌现长思维链、回溯检验与顿悟反思（Aha Moment），但存在中英混杂与可读性差短板。生产级 DeepSeek-R1 改用四阶段配方：数千条冷启动 SFT 稳格式 → 推理 RLVR（加语言一致奖）→ 拒绝采样合成约 600K 推理 + 200K 通用 SFT → 全场景 RL，并将 800K 轨迹蒸馏至小模型。",
            "formula": "DeepSeek-R1 四阶段演进流：基座模型 → 冷启动 SFT（可读性锚定）→ RLVR 推理强化 → 拒绝采样混合 SFT → 全场景偏好对齐",
            "formulaNote": "R1-Zero 证明纯可验证奖励可涌现反思与回溯，但工程落地需用冷启动 SFT 解决中英混杂与可读性缺陷，再经多阶段收敛。",
            "masteryChecks": [
              "完整复述 DeepSeek-R1 四阶段训练配方的每一阶段输入数据、奖励构成与核心目标，解释为何不能跳过冷启动或拒绝采样",
              "对比直接用 R1 轨迹 SFT 蒸馏 7B/32B 模型与在小模型上原生跑纯 RLVR 的性能差距，给出背后的搜索空间解释",
              "说明混合思考模型（如 Qwen3 / Claude Extended Thinking）如何通过单权重切换快思考与慢思考模式控制推理成本"
            ],
            "pitfalls": [
              "误以为长思维链越长准确率越高，忽略过度思考（Overthinking）会在简单题上浪费数千词元甚至把正确答案改错",
              "在纯 RL 阶段设置过重格式或语言惩罚压倒准确率奖励，导致模型优先保证格式工整而放弃深度探索"
            ],
            "resources": [
              {
                "kind": "故事",
                "title": "2025 上半年把思考写成可见的过程",
                "href": "#/story/5-06",
                "check": {
                  "type": "stories_min",
                  "count": 7
                }
              },
              {
                "kind": "结构图",
                "title": "DeepSeek-R1 推理架构与蒸馏谱系",
                "href": "#/kb/deepseek-r1",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              },
              {
                "kind": "节点",
                "title": "混合思考与可调推理预算演进",
                "href": "#/tech/hybrid-thinking",
                "check": {
                  "type": "tech_visit",
                  "id": "hybrid-thinking"
                }
              }
            ],
            "formulaKind": "mentalModel"
          }
        ],
        "rightBranches": [
          {
            "id": "r-s6-r1",
            "code": "6C",
            "title": "测试时扩展与 PRM/ORM",
            "sub": "推理扩展 · 过程奖励 · 延迟预算",
            "kind": "强化推理",
            "mins": "50 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "r-s6",
              "r-s6-l2",
              "r-s4-l1"
            ],
            "unlocks": [
              "r-s7-r2"
            ],
            "mechanism": "测试时算力扩展通过并行采样（Best-of-N、投票）、树搜索（Beam / MCTS）与串行自我修正换取更高解准确率。结果奖励 ORM 仅判终态、易构建但信用分配稀疏；过程奖励 PRM 逐步骤打分，可及早剪枝坏轨迹，但标注成本高且在高 K 搜索下易被过优化劫持。预算感知推理按题目难度分配思考词元（简单快答、中等深搜），在固定延迟与算力账单下常优于将模型参数盲目放大 10 倍。",
            "formula": "ŷ = argmax_{y ∈ {y_1, …, y_K}} Σ_{t=1}^{|y|} log p_{PRM}(s_t | x, s_{<t}) ,  Pass@K = 1 − C(N−c, K) / C(N, K)",
            "formulaNote": "s_t 为第 t 个推理步骤，N 为总采样次数，c 为通过验证的样本数；无偏 Pass@K 避免小样本直接采样的高方差。",
            "masteryChecks": [
              "手推无偏 Pass@K 估计器并阐明何时并行 Best-of-N（加 PRM）优于串行长思维链自我修改，反之亦然",
              "对比人工步骤标注、基于蒙特卡洛 Rollout 估计（Math-Shepherd）与隐式 PRM 的构造代价与抗劫持稳定性",
              "结合产品端到端延迟 SLO，设计思考词元预算上限、流式思考摘要展示与难易度路由折中架构"
            ],
            "pitfalls": [
              "用同一个未经防劫持加固的 PRM 对 K=256 候选解做强搜索，反而触发 Best-of-N 过优化导致真实准确率回落",
              "在线上所有请求默认开启最高档慢思考预算，导致简单客服/分类任务 TTFT 与词元账单同时飙升 10 倍"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "Test-Time Compute、PRM vs ORM 与算力权衡",
                "href": "#/interviews?qid=iv-23",
                "check": {
                  "type": "interview",
                  "id": "iv-23"
                }
              },
              {
                "kind": "面经",
                "title": "慢思考推理模型延迟预算与产品交互折中",
                "href": "#/interviews?qid=iv-33",
                "check": {
                  "type": "interview",
                  "id": "iv-33"
                }
              },
              {
                "kind": "节点",
                "title": "过程监督 PRM 与验证机制节点",
                "href": "#/tech/t7",
                "check": {
                  "type": "tech_visit",
                  "id": "t7"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s6-r2",
            "code": "6D",
            "title": "原生早期融合多模态",
            "sub": "统一词元 · 早融合 vs 外挂 ViT",
            "kind": "架构拆解",
            "mins": "50 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "r-s6",
              "r-s1-l1"
            ],
            "unlocks": [
              "r-s7-r2"
            ],
            "mechanism": "晚融合架构（外挂 ViT + MLP/Q-Former）训练廉价，却受制于视觉编码器分辨率与预训练偏置，且难做原生跨模态生成。原生早期融合（Chameleon、GPT-4o、Llama-4、Gemini）直接把动态图像块（N_patch = H·W/P^2 或 VQ 词元）与音频帧映射到共享词元流，从第 0 层起在统一主干联合交互；训练成败在于用 QK-Norm、z-loss 与模态专属归一化驯服跨模态梯度失衡。",
            "formula": "X_{seq} = [Emb_{txt}(t_{1:n}) ; Proj_{vis}(v_{1:m}) ; Emb_{aud}(a_{1:k})] ,  N_{patch} = (H · W) / P^2",
            "formulaNote": "单张高分辨率图像可展开为数百至数千视觉词元，需配合 2D/M-RoPE 位置编码与动态像素合并压缩序列长度。",
            "masteryChecks": [
              "从特征瓶颈、跨模态细粒度推理、统一生成能力与训练数据门槛四个维度，系统对比外挂 ViT 晚融合与原生早期融合",
              "阐明原生多模态联合训练中文本与图像/音频梯度尺度的冲突成因，以及 QK-Norm、Softmax z-loss 与 MoT（模态混合）的稳定作用",
              "推导 2D RoPE / M-RoPE（多维旋转位置编码）如何统一编码文本 1D、图像 2D 空间与视频 3D 时空相对位置"
            ],
            "pitfalls": [
              "将不同分辨率图片统一缩放到 336×336 固定尺寸输入，导致 OCR 密集文档、图表与小字截屏信息丢失",
              "把离散视觉 VQ Tokenizer 的图像重建保真度与理解语义表征混为一谈，忽略语义理解与像素重建在编码目标上的天然张力"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "外挂 ViT 晚融合 vs 原生早期融合架构取舍",
                "href": "#/interviews?qid=iv-30",
                "check": {
                  "type": "interview",
                  "id": "iv-30"
                }
              },
              {
                "kind": "节点",
                "title": "原生多模态端到端架构演进",
                "href": "#/tech/t9",
                "check": {
                  "type": "tech_visit",
                  "id": "t9"
                }
              },
              {
                "kind": "结构图",
                "title": "Llama 4 Maverick 原生多模态图谱",
                "href": "#/kb/llama-4-maverick",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 07",
        "stageTitle": "推理系统软硬协同与一线大厂全栈验收",
        "stageGoal": "学习算法架构与推理引擎的 Roofline 性能分析，完成 12 题算子闭卷全绿与 36 题大厂三轮连环追问定级验收。",
        "days": "Day 31–35",
        "spine": {
          "id": "r-s7",
          "code": "07",
          "title": "算法与推理系统",
          "sub": "软硬协同 · 算子全绿 · 三轮定级验收",
          "kind": "核心主干",
          "mins": "60 min",
          "tags": [
            "core",
            "deep",
            "interview"
          ],
          "prereqs": [
            "r-s6"
          ],
          "unlocks": [
            "r-s7-l1",
            "r-s7-l2",
            "r-s7-r1",
            "r-s7-r2"
          ],
          "mechanism": "一线算法岗的高阶竞争力在于模型设计与推理系统的双向协同：Prefill 并行吃进整段提示词，受算力上限约束决定首字延迟 TTFT；Decode 逐词生成反复搬运权重与 KV Cache，受 HBM 带宽约束决定词间延迟 TPOT。推理引擎借 Continuous Batching 消除变长气泡，以 Chunked Prefill 将长提示切块拼入解码批，防止长输入拖垮互动尾延迟，高并发下进一步分离 PD 集群。",
          "formula": "TTFT ≈ (2 · N_{act} · S_{in}) / PeakFLOPs ,  TPOT ≈ (Bytes_{weight} + Bytes_{KV}) / BW_{HBM}",
          "formulaNote": "实际工程中需计入系统有效利用率（约 50%–75%）与长序列注意力开销；双阶段瓶颈性质截然相反。",
          "masteryChecks": [
            "针对任意给定模型规格与 GPU 算力/带宽参数，分别估算 Prefill TTFT 与 Decode TPOT 的物理理论下界",
            "阐明 Continuous Batching 与 Chunked Prefill 如何在高吞吐（TPS）与低尾延迟（P99 TPOT）之间调节 max_num_batched_tokens",
            "将前六阶段所学（GQA/MLA、MoE 激活比、FP8、MTP）逐一映射到 TTFT 与 TPOT 公式中的具体缩减因子"
          ],
          "pitfalls": [
            "把 Prefill 优化手段（纯提矩阵算力）套用到小批量 Decode 瓶颈上，导致硬件升级后单请求吐字速度几乎毫无提升",
            "只看离线平均吞吐（tok/s）而忽视 P99 TTFT 与 TPOT 服务等级违约，造成线上交互体验在长提示词突刺时卡死"
          ],
          "resources": [
            {
              "kind": "深水",
              "title": "五层拆解推理系统与 Roofline 性能建模",
              "href": "#/deep/kv-serving",
              "check": {
                "type": "deep",
                "id": "kv-serving"
              }
            },
            {
              "kind": "节点",
              "title": "推理系统与显存带宽瓶颈总览",
              "href": "#/tech/serving-systems",
              "check": {
                "type": "tech_visit",
                "id": "serving-systems"
              }
            },
            {
              "kind": "面经",
              "title": "Continuous Batching 与 Chunked Prefill 权衡",
              "href": "#/interviews?qid=iv-15",
              "check": {
                "type": "interview",
                "id": "iv-15"
              }
            },
            {
              "kind": "博客",
              "title": "2026 大模型算法与推理岗面试复盘",
              "href": "#/blog/llm-interview-2026-panoramic-debrief",
              "check": {
                "type": "route_visit",
                "id": "blog"
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "r-s7-l1",
            "code": "7A",
            "title": "Roofline 与分页显存",
            "sub": "双瓶颈 · PagedAttn · PD 分离",
            "kind": "系统协同",
            "mins": "60 min",
            "tags": [
              "interview",
              "case"
            ],
            "prereqs": [
              "r-s7",
              "r-s2-l1",
              "r-s2-l2",
              "r-s2-r1",
              "r-s3-r2",
              "r-s4-l2"
            ],
            "unlocks": [
              "r-s7-l2",
              "r-s7-r2"
            ],
            "mechanism": "Roofline 脊点 AI* = PeakFLOPs / BW_HBM 划分算力墙与带宽墙：H100 SXM5（989 TFLOPS、3.35 TB/s）脊点约 295。Batch=1 解码算术强度仅约 1，须扩并发共享权重读取。连续 KV 预分配浪费 60%–80% 碎片，锁死并发；PagedAttention 借虚拟页表切分定长物理块（如 16 词元），将碎片压至 < 4% 并借 CoW 复用前缀。",
            "formula": "AI_{decode} ≈ (2 · B · N_{act}) / (Bytes_{weight} + B · Bytes_{KV}^{tok}) ,  AI* = PeakFLOPs / BW_{HBM}",
            "formulaNote": "H100 FP16 脊点约 295、FP8 约 590；多请求共享权重加载，扩大并发 B 是推高算术强度的核心杠杆。",
            "masteryChecks": [
              "手推 H100 / A100 / H20 各自 FP16 与 FP8 下的 Roofline 脊点，并计算 70B 稠密模型从带宽受限转为算力受限的临界 Batch Size",
              "画出 PagedAttention 逻辑块到物理显存块的页表映射与 Prefix Caching / Copy-on-Write 引用计数流转机制",
              "核算 Prefill-Decode 分离架构下跨机 RDMA 传输单请求 KV Cache 的耗时占比，界定何时 PD 分离收益覆盖传输成本"
            ],
            "pitfalls": [
              "在长上下文大并发下忘记将 B · Bytes_KV 计入分母，误以为只要不断加大 Batch Size 算术强度就能无限线性上升",
              "未监控 gpu_cache_usage_perc 与 num_preemptions_total 指标，致使线上 KV 换出重算雪崩时误判为算力不足"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "Prefill / Decode Roofline 算术强度双瓶颈推导",
                "href": "#/interviews?qid=iv-13",
                "check": {
                  "type": "interview",
                  "id": "iv-13"
                }
              },
              {
                "kind": "面经",
                "title": "PagedAttention 虚拟页表、碎片消除与 CoW",
                "href": "#/interviews?qid=iv-14",
                "check": {
                  "type": "interview",
                  "id": "iv-14"
                }
              },
              {
                "kind": "博客",
                "title": "生产排障：长上下文 TTFT 飙升与 KV OOM 定位",
                "href": "#/blog/long-context-ttft-kvcache-oom-postmortem",
                "check": {
                  "type": "route_visit",
                  "id": "blog"
                }
              },
              {
                "kind": "排障",
                "title": "70B 模型上线高并发 OOM 抢救实战沙盘",
                "href": "#/practice?mode=cases&case=case-oom-70b",
                "check": {
                  "type": "case",
                  "id": "case-oom-70b"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "r-s7-l2",
            "code": "7B",
            "title": "投机解码与 MTP 验证",
            "sub": "拒绝采样 · MTP 头 · 核采样过滤",
            "kind": "算子手撕",
            "mins": "60 min",
            "tags": [
              "arena",
              "interview"
            ],
            "prereqs": [
              "r-s7",
              "r-s7-l1"
            ],
            "unlocks": [
              "r-s7-r1"
            ],
            "mechanism": "低并发解码受带宽墙限制，搬一次权重校验 1 词元与并行校验 γ+1 词元耗时相近。投机解码以轻量草稿模型 q（或 EAGLE 特征头、DeepSeek-V3 训练联合优化的 MTP 多词元预测头）起草 γ 步，由目标模型 p 单步并行校验：以 min(1, p(x)/q(x)) 接受，拒绝时按残差分布 norm(max(0, p − q)) 重采样，数学上严格保证输出分布与 p 零损失等价，并衔接温度与 Top-k/Top-p 核采样。",
            "formula": "P_{acc}(x) = min(1, p(x) / q(x)) ,  p_{res}(x) = norm(max(0, p(x) − q(x))) ,  E[len] = (1 − α^{γ+1}) / (1 − α)",
            "formulaNote": "α 为单步期望接受率，每次并行校验至少产出 1 个词元、最多 γ+1 个词元；MTP 训练期还可提供更稠密梯度信号。",
            "masteryChecks": [
              "闭卷严格证明投机解码拒绝采样 + 残差重采样生成的边际分布精确等于目标分布 p(x)（无任何近似误差）",
              "在浏览器靶场闭卷手撕投机解码拒绝采样校验以及温度/Top-k/Top-p（Nucleus）核采样过滤器，全绿通过",
              "分析高并发大 Batch 场景（算力已饱和）下投机解码加速比为何消失甚至变慢，并对比草稿小模型、EAGLE 与 MTP 的运维成本"
            ],
            "pitfalls": [
              "拒绝草稿词元后直接从原始目标分布 p(x) 重采样而非残差分布 norm(max(0, p − q))，破坏严格无损分布等价性",
              "实现 Top-p 核采样时未保留首个使累积概率跨越阈值 p 的词元，导致尖锐分布下全部候选被清空引发采样崩溃"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "投机解码无损拒绝采样校验手撕",
                "href": "#/arena/speculative-verify",
                "check": {
                  "type": "arena",
                  "slug": "speculative-verify"
                }
              },
              {
                "kind": "手撕",
                "title": "温度缩放、Top-k 与 Top-p 核采样过滤",
                "href": "#/arena/topp-topk-sampling",
                "check": {
                  "type": "arena",
                  "slug": "topp-topk-sampling"
                }
              },
              {
                "kind": "面经",
                "title": "投机解码 / EAGLE / MTP 加速上界与无损证明",
                "href": "#/interviews?qid=iv-17",
                "check": {
                  "type": "interview",
                  "id": "iv-17"
                }
              },
              {
                "kind": "节点",
                "title": "多词元预测 MTP 架构与双收益节点",
                "href": "#/tech/mtp",
                "check": {
                  "type": "tech_visit",
                  "id": "mtp"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "r-s7-r1",
            "code": "7C",
            "title": "12 题算子闭卷全绿",
            "sub": "12 题算子手撕 · 数值全绿通关",
            "kind": "闭卷验收",
            "mins": "90 min",
            "tags": [
              "arena",
              "lab"
            ],
            "prereqs": [
              "r-s7",
              "r-s5-r2",
              "r-s6-l1",
              "r-s7-l2"
            ],
            "unlocks": [
              "r-s7-r2"
            ],
            "mechanism": "一线算法面核心淘汰线在于 35 分钟白板内把公式写为零缺陷、高精度张量代码。本节点汇总全站 12 道算子（BPE、Causal SDPA、RMSNorm/SwiGLU、1D RoPE、GQA Cache、MLA 矩阵吸收、Flash Online Softmax、MoE 路由、LoRA 合并、DPO/GRPO 损失、核采样与投机校验），要求闭卷手写、口述张量广播维度与极值单测，并将 FP32 参照误差稳控在 10^{−5} 以内。",
            "formula": "闭卷手撕验收判据：FP32 前向/梯度误差 ≤ 1e-5 · 12/12 隐藏边界用例（NaN / 全屏蔽 / 单元素 / 长序列）全绿",
            "formulaNote": "面试编码轮真正拉分的是张量形状对齐、数值稳定边界与零查表一次写通的工程纪律。",
            "masteryChecks": [
              "不查文档闭卷在 35 分钟内独立写通 MLA 双侧矩阵吸收与 FlashAttention Online Softmax 两道分水岭难题",
              "全站 12 道浏览器算子手撕靶场全部达到隐藏用例 100% 全绿，且能口头推导每道题的显存与 FLOPs 复杂度",
              "养成写前先写张量形状注释（B, H, S, D）、写后自造极值边界单测（NaN、全屏蔽、单元素、极长序列）的工程纪律"
            ],
            "pitfalls": [
              "只靠刷题背诵模板而未理解张量布局变换，面试官一旦把输入排布从 (B, S, H, D) 改为 (B, H, S, D) 即刻写乱转置",
              "写完前向逻辑忽略数值边界（如 std=0 除零、全 −inf 行 softmax 出 NaN、KV 偏移位置忘加 past_len）直接丢掉满分"
            ],
            "resources": [
              {
                "kind": "靶场",
                "title": "大模型算子手撕靶场：全部 12 道核心张量算子闭卷全绿",
                "href": "#/arena",
                "check": {
                  "type": "arena_min",
                  "count": 12
                }
              },
              {
                "kind": "手撕",
                "title": "综合盲写：MLA 双侧矩阵吸收",
                "href": "#/arena/mla-absorb",
                "check": {
                  "type": "arena",
                  "slug": "mla-absorb"
                }
              },
              {
                "kind": "手撕",
                "title": "综合盲写：FlashAttention 分块前向",
                "href": "#/arena/flash-online-softmax",
                "check": {
                  "type": "arena",
                  "slug": "flash-online-softmax"
                }
              },
              {
                "kind": "实验",
                "title": "采样分布实验室：完成至少 1 项 POE 解码探究验收",
                "href": "#/labs?tab=sampling",
                "check": {
                  "type": "lab_mission",
                  "id": "sampling",
                  "count": 1
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：闭卷 35 分钟内一次写通 MLA 双侧吸收与 Flash Online Softmax，不依赖查 API，主动先写 shape 注释与数值防溢步骤。",
              "关键要点：12/12 隐藏用例全绿且能顺手报出每题的显存复杂度与 FLOPs/IO 瓶颈（如 SDPA O(S^2) vs Flash O(S) 激活显存）。",
              "关键要点：每次提交前自测 4 类边界：极值 logits (±1e4)、全掩码行、S=1 单步与批量 B>1 广播对齐。"
            ]
          },
          {
            "id": "r-s7-r2",
            "code": "7D",
            "title": "大厂三轮追问与定级",
            "sub": "36 题盲测 · 评测防污染 · 段位定级",
            "kind": "闭卷验收",
            "mins": "90 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "r-s7",
              "r-s6-r1",
              "r-s6-r2",
              "r-s7-l1",
              "r-s7-r1"
            ],
            "unlocks": [],
            "mechanism": "高级别算法岗（L5/L6）通过三轮连环追问检验系统级工程判断：一面深挖算子数值与架构底层权衡，二面围绕预训练/后训练/推理事故追问根因定位与消融，三面考察科学评测防线与前沿路线研判——含基准污染排查、LLM-as-a-Judge 位置/长度/自我偏好纠偏，以及七大前沿厂商（OpenAI/Anthropic/Google/Meta/DeepSeek/Qwen/xAI）技术优势辨析，以实证成绩完成段位定级。",
            "formula": "算法深研定级三维度：一面算子手撕与数值边界 · 二面核心架构推导（MLA / MoE / GRPO）· 三面系统协同与项目反事实深挖",
            "formulaNote": "三面定级并非固定权重求和，任一维度出现原理硬伤或项目指标无法自洽都会触发降级或否决。",
            "masteryChecks": [
              "以自测盲答模式系统通关全站 36 题大厂三轮连环追问面经，做到每题先给定量结论、再展公式与工程边界",
              "设计一套抗数据污染、含位置交换纠偏与显著性置信区间（Bootstrap/配对检验）的私有 Golden Eval 评测体系",
              "能围绕个人实战项目用「背景约束 → 架构/算法决策 → 量化消融收益 → 线上边界与复盘」结构经受 20 分钟深挖"
            ],
            "pitfalls": [
              "背诵公开榜单单一标量分数而不核查评测协议（Zero-shot vs CoT、Pass@1 vs Majority@64、数据泄露风险）",
              "回答开放架构设计题只罗列名词堆砌，拿不出关键数量级心算（显存 GB、通信耗时 ms、训练 FLOPs 与成本边界）"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "评测基准防污染与 LLM-as-a-Judge 偏置校正",
                "href": "#/interviews?qid=iv-29",
                "check": {
                  "type": "interview",
                  "id": "iv-29"
                }
              },
              {
                "kind": "面经",
                "title": "七大前沿厂商技术优势与披露边界研判",
                "href": "#/interviews?qid=iv-31",
                "check": {
                  "type": "interview",
                  "id": "iv-31"
                }
              },
              {
                "kind": "面经",
                "title": "算法深研高频面经总验收：累计闭卷吃透 ≥ 12 道真题",
                "href": "#/interviews?role=researcher",
                "check": {
                  "type": "interview_min",
                  "count": 12
                }
              },
              {
                "kind": "题库",
                "title": "情景判断与架构权衡全站题库冲刺（答对 ≥ 10 题）",
                "href": "#/practice",
                "check": {
                  "type": "scenario_min",
                  "count": 10
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：36 题遮挡答案作答遵循“结论+数量级 → 关键方程 → 工程坑与权衡”三段式，杜绝绕圈铺垫。",
              "关键要点：私有评测体系含防污染扰动样本、位置互换去偏裁判、人工抽检 κ 校准与 Bootstrap 置信区间检验。",
              "关键要点：个人项目深挖准备 3 个反事实问题：若去掉某模块掉多少点、线上极限流量瓶颈在哪、重做一次会砍掉哪块设计。"
            ]
          }
        ]
      }
    ]
  },
  "engineer": {
    "trackId": "engineer",
    "treeSubtitle": "学习推理引擎、RAG 与 Agent 系统（6 阶段 · 30 个工程节点）",
    "benchmarkLabel": "LLM Inference × RAG × Agent 工程能力树",
    "stages": [
      {
        "stageNo": "STAGE 01",
        "stageTitle": "GPU 硬件边界、Roofline 建模与显存精确算账",
        "stageGoal": "建立从峰值算力、HBM 带宽与互联拓扑出发的量化建模能力，精确核算 70B–671B 模型权重、128K KV Cache、异构算力选型与私有化 TCO 盈亏线。",
        "days": "第 1–3 天",
        "spine": {
          "id": "e-s1",
          "code": "01",
          "title": "Roofline 硬件墙建模",
          "sub": "算力墙 vs HBM 带宽墙拐点",
          "kind": "核心主干",
          "mins": "45 min",
          "tags": [
            "core",
            "deep",
            "interview",
            "journey"
          ],
          "prereqs": [],
          "unlocks": [
            "e-s1-l1",
            "e-s1-l2",
            "e-s1-r1",
            "e-s1-r2",
            "e-s2"
          ],
          "mechanism": "LLM 推理分裂为两类硬件瓶颈区。以 H100 SXM 为例，FP16 稠密算力 989 TFLOPS、HBM3 带宽 3.35 TB/s，脊点约 295 FLOPs/Byte。Prefill 并行算长 S 输入矩阵，算术强度远超脊点，属算力受限并主导 TTFT；Decode 每步产 1 词元，batch=1 时读 2B 权重仅算 2 FLOPs，卡在 HBM 带宽墙并主导 TPOT，直至批大小 B 逼近脊点才转算力区。",
          "formula": "AI_{decode} = 2 · B · P / (P · b_w + B · KV_{req})",
          "formulaNote": "B 为批大小，P 为激活参数量，b_w 为权重字节宽（FP16=2），KV_{req} 为单请求全层 KV 字节。",
          "masteryChecks": [
            "不查资料手推 H100（989 TFLOPS / 3.35 TB/s）与 H20（148 TFLOPS / 4.0 TB/s）的 FP16 算术强度脊点及 FP8 减半效应。",
            "给定 Llama-3 70B BF16（权重 140 GB）与序列长度 8K，算出 Decode 从带宽受限转为算力受限的临界并发批大小 B。",
            "能用 Roofline 模型解释为何降低权重精度（BF16→FP8）在低并发时近乎线性加速 TPOT，但在高并发算力区收益趋缓。"
          ],
          "pitfalls": [
            "混淆硬件标注的稀疏算力（Sparsity 2:4）与实际稠密 GEMM 峰值，导致 TTFT 理论估算乐观 2 倍、上线容量规划严重不足。",
            "只看权重读取字节而忽略长上下文场景下 B·KV_{req} 超过权重体积，误以为增大 batch 就能无限摊薄 Decode 单词延迟。"
          ],
          "resources": [
            {
              "kind": "深水",
              "title": "五层拆解推理系统：Roofline 带宽墙、PagedAttention 与 PD 分离",
              "href": "#/deep/kv-serving",
              "check": {
                "type": "deep",
                "id": "kv-serving"
              }
            },
            {
              "kind": "面经",
              "title": "iv-13 · Prefill 与 Decode Roofline 算术强度推导与双瓶颈切换",
              "href": "#/interviews?qid=iv-13",
              "check": {
                "type": "interview",
                "id": "iv-13"
              }
            },
            {
              "kind": "微课",
              "title": "第 09 关 · 推理部署、KV Cache 与显存算账自测",
              "href": "#/journey?stage=j9",
              "check": {
                "type": "journey",
                "id": "j9"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：AI* = PeakFLOPs / BW_HBM：H100 FP16 ≈ 295、H20 FP16 ≈ 37；FP8 下张量算力翻倍且读取字节减半，使相同 Batch 的算术强度翻倍。",
            "关键要点：由 2·B·P / (P·b_w + B·KV_req) ≥ AI* 反解临界 B；70B BF16 权重 140GB、8K 单路 KV≈2.5GB，在 H100 上需约上百并发才真正触及算力脊点。",
            "关键要点：低并发带宽受限时，FP8 让单步读取权重字节减半，TPOT 近乎直接提速 ~1.8–2×；高并发进入算力受限区后瓶颈转为张量核吞吐，带宽缩减的边际加速趋缓。"
          ]
        },
        "leftBranches": [
          {
            "id": "e-s1-l1",
            "code": "1A",
            "title": "大模型权重与 KV 显存账",
            "sub": "70B–671B 权重与 128K 预算",
            "kind": "显存建模",
            "mins": "40 min",
            "tags": [
              "core",
              "lab",
              "interview"
            ],
            "prereqs": [
              "e-s1"
            ],
            "unlocks": [
              "e-s2-l1",
              "e-s2-r2",
              "e-s3-l1"
            ],
            "mechanism": "推理显存由权重、动态 KV Cache、Prefill 峰值激活及 10%–15% 框架/CUDA Graph 余量构成。Llama-3 70B（80L、GQA 8KV、BF16）权重占 140 GB，单 token KV 为 320 KB，128K 单请求 KV 达 40 GB；DeepSeek-V3 671B FP8 权重约 671 GB，借 MLA 压至约 70 KB/tok，128K 单请求仅耗 8.58 GB。",
            "formula": "M_{KV} = 2 · L · n_{kv} · d_h · S · B · b_{kv}",
            "formulaNote": "L 为层数，n_{kv} 为 KV 头数，d_h 为头维，S 为上下文总长，B 为并发数，b_{kv} 为 KV 字节宽。",
            "masteryChecks": [
              "三分钟内白板手算 Llama-3 70B（BF16）在 4×80GB H100（TP=4）下，保留 12% 激活余量后可支撑的 32K 上下文最大并发数。",
              "精确区分总显存与单卡显存分布：明确 TP 切分权重与 KV 头但需为 All-Reduce 留出临时缓冲，而 PP 不减少单卡激活峰值。",
              "核算 Prefill 阶段 logits 张量（B·S·V·4B）在词表 V=128K–152K 时产生的瞬时尖峰，并说明仅计算末位 token logits 的裁剪收益。"
            ],
            "pitfalls": [
              "套用旧版 MHA 公式按全部 Q 头数计算 Llama-3 / Qwen2.5 显存，高估 KV Cache 占用 4–8 倍，导致硬件采购预算严重虚高。",
              "按静态权重加平均长度 KV 贴边配置 gpu_memory_utilization=0.95，线上遭遇长 prompt Prefill 激活峰值与 CUDA Graph 捕获直接 OOM。"
            ],
            "resources": [
              {
                "kind": "实验",
                "title": "136 开源有参显存模型计算器：测算 70B / DeepSeek-V3 显存与并发上限",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              },
              {
                "kind": "面经",
                "title": "iv-04 · MHA / GQA / MQA / MLA KV Cache 显存账与矩阵吸收",
                "href": "#/interviews?qid=iv-04",
                "check": {
                  "type": "interview",
                  "id": "iv-04"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：推理系统与显存瓶颈（原理图）",
                "href": "#/tech/serving-systems",
                "check": {
                  "type": "tech_visit",
                  "id": "serving-systems"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s1-l2",
            "code": "1B",
            "title": "GPU 算力与国产卡选型",
            "sub": "H100·H20·A100·4090·国产卡",
            "kind": "算力选型",
            "mins": "40 min",
            "tags": [
              "core",
              "interview",
              "case"
            ],
            "prereqs": [
              "e-s1"
            ],
            "unlocks": [
              "e-s1-r2",
              "e-s3-r2"
            ],
            "mechanism": "硬件选型须联合评估算力、HBM 带宽、互联与算子生态。H100（80G、3.35 TB/s、989 TFLOPS、NVLink 900 GB/s）兼顾重 Prefill 与大 TP；H20（96G、4.0 TB/s、148 TFLOPS）带宽反超但算力弱，适合 Decode 池却畏长文 Prefill；A100 缺原生 FP8；4090 受制 24G 与 PCIe；昇腾 910B/C 须核验 HCCS 与算子融合度。",
            "formula": "TPOT_{min} = (P · b_w + B · KV_{req}) / (η_{bw} · BW_{HBM})",
            "formulaNote": "BW_{HBM} 为单卡或 TP 聚合显存带宽，η_{bw} 为有效利用率（实测 0.65–0.85），决定 TPOT 物理下界。",
            "masteryChecks": [
              "给定长输入短输出（RAG 摘要，输入 32K/输出 200）与短输入长输出（思维链推理，输入 1K/输出 8K）两类业务，分别给出 H100/H20/A100 选型结论。",
              "量化 PCIe Gen4（约 32 GB/s 单向）与 NVLink 4.0（900 GB/s 双向）在 TP=4/8 每层 2 次 All-Reduce 下的通信延迟占比。",
              "列出将线上服务从 CUDA 迁移至国产 NPU 时的四项核验清单（FP8/INT8 算子覆盖、PagedAttention 核融合、集合通信延迟、精度回归）。"
            ],
            "pitfalls": [
              "将 H20 当作 H100 替代品直接承载 64K 长文高并发 Prefill 流量，因 148 TFLOPS 算力上限导致 P99 TTFT 暴涨 5 倍以上。",
              "忽略单卡显存碎片与卡间通信，试图用多张消费级 4090 经 PCIe 做 TP=8 部署 70B 模型，最终跨卡同步耗时吃掉近半吞吐。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-36 · 主流 GPU（H100 / H20 / A100 / 4090）与国产算力推理选型框架",
                "href": "#/interviews?qid=iv-36",
                "check": {
                  "type": "interview",
                  "id": "iv-36"
                }
              },
              {
                "kind": "实验",
                "title": "136 开源有参显存模型计算器：不同显卡组合显存余量与硬件选型表",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              },
              {
                "kind": "沙盘",
                "title": "故障与选型沙盘：月 5 亿 Token 业务显卡与云端架构决断",
                "href": "#/practice?mode=cases&case=case-tco-500m",
                "check": {
                  "type": "case",
                  "id": "case-tco-500m"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "e-s1-r1",
            "code": "1C",
            "title": "开源模型显存与横评实操",
            "sub": "136 开源有参显存模型算账与横评",
            "kind": "选型实操",
            "mins": "35 min",
            "tags": [
              "lab",
              "core",
              "paper"
            ],
            "prereqs": [
              "e-s1"
            ],
            "unlocks": [
              "e-s2",
              "e-s3-l1"
            ],
            "mechanism": "在 154 模型架构库（含 136 开源有参显存模型）中选型须直查 config.json 的层数、KV 头数、激活参数与许可条款。稠密模型（Llama-3 70B、Qwen2.5 72B）算力与显存线性绑定；稀疏 MoE（DeepSeek-V3 671B-A37B、Llama 4 Maverick）虽单 token 激活参数低、低并发延迟极优，但全量专家须常驻 HBM，且大 batch 命中全部专家，Decode 权重读取向总参数逼近，须同步核查商用许可。",
            "formula": "B_{max} ≤ (M_{GPU} · u − M_{wt} − M_{act}) / KV_{req}",
            "formulaNote": "M_{GPU} 为节点总显存，u 取安全上限 0.85–0.90，扣除权重 M_{wt} 与激活 M_{act} 即得最大并发。",
            "masteryChecks": [
              "利用 136 开源有参显存模型计算器实测 DeepSeek-V3 FP8 与 Llama 4 Maverick 在 8×H100 下的剩余 KV 池容量与最大 32K 并发数。",
              "解释为何稀疏 MoE 在 batch=1 时带宽读取接近激活参数量，而在 batch=64 时 HBM 权重搬运量趋近于总参数量。",
              "在横评工作台完成主力开源模型对比，输出包含单 token KV 字节、上下文上限、商用许可与最低卡数门槛的选型矩阵。"
            ],
            "pitfalls": [
              "按 MoE 的激活参数量（如 37B）而非总参数量（671B）估算静态显存与卡数，导致采购方案差出整整一个 8 卡节点。",
              "忽略不同开源协议的 MAU 限制、衍生命名条款与地域合规边界，在业务放量后遭遇法务阻断或被迫紧急替换基座。"
            ],
            "resources": [
              {
                "kind": "实验",
                "title": "136 开源有参显存模型计算器：实时拖动精度、并发与上下文测算显存",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              },
              {
                "kind": "横评",
                "title": "横向对照工作台：DeepSeek-V3 vs Llama 4 部署选型与 KV 对比",
                "href": "#/compare?a=deepseek-v3&b=llama-4-maverick",
                "check": {
                  "type": "route_visit",
                  "id": "compare"
                }
              },
              {
                "kind": "公式",
                "title": "10 张核心数学公式速查卡：KV Cache、MLA 与激活参数口径核验",
                "href": "#/reference?tab=formulas",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s1-r2",
            "code": "1D",
            "title": "API 与私有化 TCO 账",
            "sub": "月 5 亿 Token 盈亏平衡核算",
            "kind": "成本工程",
            "mins": "40 min",
            "tags": [
              "case",
              "interview",
              "lab"
            ],
            "prereqs": [
              "e-s1",
              "e-s1-l2"
            ],
            "unlocks": [
              "e-s5-r2",
              "e-s6-l2"
            ],
            "mechanism": "私有化与闭源 API 的真实 TCO 分水岭在于峰谷潮汐折损后的全天平均利用率 U_{avg}、输入输出比与缓存折扣。线上流量多呈强昼夜波峰，即便晚高峰打满 SLO，24 小时均值利用率常仅 20%–35%，叠加主备冗余、运维人力与中英文分词压缩率差异（同段中文在不同词表下 token 数可差 1.4 倍），月量级数亿 token 以下且无强数据出境红线时，带 Prompt Caching 的商业 API 往往具备更优单位成本。",
            "formula": "C_{self} = (R_{GPU} · N_{GPU}) / (3600 · T_{good} · U_{avg})",
            "formulaNote": "R_{GPU} 为单卡小时全摊销成本，N_{GPU} 为含冗余卡数，T_{good} 为满载有效吞吐，U_{avg} 为全天利用率。",
            "masteryChecks": [
              "给定月 5 亿 token（输入输出比 4:1、峰谷比 5:1、单卡 3.5 美元/小时），完整算出私有化 8×H100 与商业 API 的月度总账及盈亏拐点。",
              "使用分词实验室输入真实中文业务工单，量化不同模型词表的 token 膨胀率对实际账单的乘数影响。",
              "设计「潮汐削峰混合路由」方案：自有集群承接基线流量、突发峰值与长尾疑难请求动态溢出至高配 API 池。"
            ],
            "pitfalls": [
              "用压测峰值吞吐直接除以小时租金来估算自建单价，漏算潮汐低谷闲置率、主备冗余节点与集群运维人力，低估成本 3 倍以上。",
              "只比较每百万输入 token 标价，忽视输出 token 3–5 倍溢价、慢思考隐藏推理词元消耗以及缓存命中后的 50%–90% 折扣差异。"
            ],
            "resources": [
              {
                "kind": "沙盘",
                "title": "生产决断沙盘：月 5 亿 Token 业务闭源 API vs 私有化开源 TCO",
                "href": "#/practice?mode=cases&case=case-tco-500m",
                "check": {
                  "type": "case",
                  "id": "case-tco-500m"
                }
              },
              {
                "kind": "面经",
                "title": "iv-32 · 闭源 API vs 开源私有化部署 TCO 盈亏平衡点精细核算",
                "href": "#/interviews?qid=iv-32",
                "check": {
                  "type": "interview",
                  "id": "iv-32"
                }
              },
              {
                "kind": "实验",
                "title": "彩色分词实验室：实测中英文业务语料 Token 膨胀与计费差异",
                "href": "#/labs?tab=tokenizer",
                "check": {
                  "type": "lab",
                  "id": "tokenizer"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 02",
        "stageTitle": "现代高并发推理引擎核心",
        "stageGoal": "学习 vLLM / SGLang 调度与内存管理，掌握虚拟页表、连续批处理、分块预填充与生产环境 70B OOM / 128K TTFT 排障流程。",
        "days": "第 4–7 天",
        "spine": {
          "id": "e-s2",
          "code": "02",
          "title": "高并发推理引擎调度内核",
          "sub": "vLLM·SGLang 调度与尾延迟控制",
          "kind": "核心主干",
          "mins": "50 min",
          "tags": [
            "core",
            "deep",
            "interview",
            "paper"
          ],
          "prereqs": [
            "e-s1",
            "e-s1-r1"
          ],
          "unlocks": [
            "e-s2-l1",
            "e-s2-l2",
            "e-s2-r1",
            "e-s2-r2",
            "e-s3"
          ],
          "mechanism": "现代推理引擎（vLLM V1 / SGLang / TRT-LLM）本质是面向异构序列长度与延迟 SLO 的实时调度内核，串联异步分词、迭代级调度器、物理块管理器、FlashAttention/FlashInfer 内核与 CUDA Graph 执行器。生产唯一北极星是同时满足 TTFT 与 TPOT 契约的有效吞吐 Goodput，并须借零开销异步调度掩盖 CPU 发射气泡，避免 GPU 空等。",
          "formula": "Goodput = N_{SLO} / T_{window} , SLO: TTFT ≤ τ_1 ∧ TPOT ≤ τ_2",
          "formulaNote": "N_{SLO} 为窗口 T_{window} 内同时达标首字 τ_1 与字间 τ_2 延迟的完成请求数，衡量真实服务容量。",
          "masteryChecks": [
            "绘出 vLLM / SGLang 从 HTTP 请求进入、队列排队、块分配、CUDA Graph/Eager 分发到流式返回完整数据流与 CPU/GPU 同步点。",
            "说明 FlashAttention-2/3 如何借由 SRAM Tiling 与异步流水线消除 O(S^2) HBM 中间矩阵读写，将注意力计算拉回高算术强度区。",
            "在压测中区分饱和前后的 QPS–Latency 拐点，解释为何单纯调大 max_num_seqs 会在超过拐点后反而压低 Goodput。"
          ],
          "pitfalls": [
            "用离线固定长度 benchmark 的总 TPS 直接套用于线上流式问答，上线后 P99 TTFT 与 ITL 全面击穿业务 SLA。",
            "在小模型或高吞吐 FP8 场景下禁用 CUDA Graph 或未开启异步调度，导致 CPU kernel launch 开销占满 30%–50% 步长。"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "技术节点：推理系统与显存瓶颈（PagedAttention 与连续批处理）",
              "href": "#/tech/serving-systems",
              "check": {
                "type": "tech_visit",
                "id": "serving-systems"
              }
            },
            {
              "kind": "深水",
              "title": "五层拆解推理系统：调度循环、带宽墙与吞吐延迟边界",
              "href": "#/deep/kv-serving",
              "check": {
                "type": "deep",
                "id": "kv-serving"
              }
            },
            {
              "kind": "面经",
              "title": "iv-05 · FlashAttention-1/2/3 IO 复杂度下界与 SRAM Tiling",
              "href": "#/interviews?qid=iv-05",
              "check": {
                "type": "interview",
                "id": "iv-05"
              }
            },
            {
              "kind": "论文",
              "title": "论文路线图：精读并勾选至少 3 篇系统工程奠基论文",
              "href": "#/reference?tab=papers",
              "check": {
                "type": "papers_min",
                "count": 3
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：请求进异步前端 → Tokenize → 调度器按空闲物理块决定入批/抢占 → 构造 Block Table 与元数据 → CUDA Graph/Eager 步进 → 采样回传流式输出（规避每步 CPU-GPU 同步停顿）。",
            "关键要点：将 Q/K/V 分块留在高速 SRAM 内部完成 Softmax 与加权求和，省掉把 S×S 中间矩阵写回再读出 HBM 的带宽开销。",
            "关键要点：超饱和拐点后排队时间与 KV 驱逐重算急剧拉高 TTFT/TPOT，导致满足 SLO 的 Goodput 反而低于适度限流时的稳态峰值。"
          ]
        },
        "leftBranches": [
          {
            "id": "e-s2-l1",
            "code": "2A",
            "title": "KV 分页页表与 CoW",
            "sub": "PagedAttention 虚拟页表与复用",
            "kind": "系统引擎",
            "mins": "40 min",
            "tags": [
              "core",
              "interview",
              "deep"
            ],
            "prereqs": [
              "e-s2",
              "e-s1-l1"
            ],
            "unlocks": [
              "e-s2-r2",
              "e-s3-l2"
            ],
            "mechanism": "静态按 max_seq_len 预分配 KV 会造成 60%–80% 预留浪费与外部碎片。PagedAttention 借虚拟内存思想将逻辑 KV 切为固定块长 B_{blk}（常取 16/32 token），经 block_table 映射离散物理块按需分配，完全消除外部碎片并将内部浪费锁在末块 <4%；结合引用计数还能实现公共前缀零拷贝共享与并行采样的 Copy-on-Write。",
            "formula": "Waste_{max} = (B_{blk} − 1) / S_{avg}   |   𝔼[Waste] = (B_{blk} − 1) / (2 · S_{avg})",
            "formulaNote": "B_{blk} 为单物理块容量（默认 16），S_{avg} 为均长：最坏上界为 (B_{blk} − 1) / S_{avg}，均匀分布期望浪费为 (B_{blk} − 1) / (2 · S_{avg})（S_{avg} ≥ 512 时期望浪费 < 1.5%，通常 < 4%）。",
            "masteryChecks": [
              "手画两条共享系统前缀的请求在 logic_blk → phys_blk 页表中的映射关系，并演示追加第 1 个私有 token 时引用计数降级与 CoW 拷贝步骤。",
              "量化块大小 B_{blk} 选型权衡：分析 B_{blk}=16 相比 64 或 4 在碎片率、页表查表开销与 FlashAttention 内核向量化读取间的平衡。",
              "说明 PagedAttention 如何在不搬移已生成物理块的前提下动态释放结束请求，使有效并发批大小提升 2–4 倍。"
            ],
            "pitfalls": [
              "误以为 PagedAttention 压缩了单个 token 的 KV 字节数；实际上它不减少理论 KV 体积，而是通过消除静态预留碎片释放被闲置的显存。",
              "忽略块哈希边界对齐要求：若前缀变动位置未对齐 B_{blk} 整数倍，或者每次在系统提示词头部注入当前秒级时间戳，物理块复用将失效。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-14 · PagedAttention 虚拟页表映射、碎片消除与 Copy-on-Write",
                "href": "#/interviews?qid=iv-14",
                "check": {
                  "type": "interview",
                  "id": "iv-14"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解推理系统：物理块池分配与页表寻址图解",
                "href": "#/deep/kv-serving",
                "check": {
                  "type": "deep",
                  "id": "kv-serving"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：推理系统与显存瓶颈（分页缓存原理）",
                "href": "#/tech/serving-systems",
                "check": {
                  "type": "tech_visit",
                  "id": "serving-systems"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：共享前缀对应物理块 refcount=2；当请求 B 追加第 1 个私有 token 需改写末块时，分配新物理块拷贝已有前缀尾部、更新 B 的页表并将原块 refcount 减为 1。",
              "关键要点：B_blk 过小（如 4）页表膨大且 FlashAttention 向量化效率下降；过大（如 64）末块内部碎片激增且前缀共享粒度变粗；B_blk=16 是碎片（<4%）与访存吞吐的工程甜点。",
              "关键要点：请求结束直接把对应物理块归还空闲链表供新请求复用，无需像静态连续缓冲那样预留 max_len 或整体搬移内存，有效并发常提升 2–4 倍。"
            ]
          },
          {
            "id": "e-s2-l2",
            "code": "2B",
            "title": "连续批处理迭代级调度",
            "sub": "Continuous Batching 与抢占",
            "kind": "系统引擎",
            "mins": "40 min",
            "tags": [
              "core",
              "interview",
              "deep"
            ],
            "prereqs": [
              "e-s2"
            ],
            "unlocks": [
              "e-s2-r1",
              "e-s2-r2"
            ],
            "mechanism": "静态批强制短请求苦等最长序列结束，造成严重 padding 空转。Continuous Batching 将调度细化至单步迭代级：任一请求吐出 EOS 即释放物理块离队，等待请求于下一步 forward 立刻插队补位，消除尾长木桶效应并获 2–10 倍吞吐提升。KV 池触顶时按 LIFO 抢占驱逐，在重计算（Recompute）与 PCIe 换出（Swap）间权衡回收代价。",
            "formula": "Util_{eff} = Σ_{i=1}^{B} L_i / (B · max_j L_j) → 1",
            "formulaNote": "静态批受限于最大序列长 max_j L_j 产生气泡，迭代级连续批动态补位使有效计算占比趋近于 1。",
            "masteryChecks": [
              "定量对比 Preemption 的两种实现：分析在 4K/32K 上下文与 PCIe Gen4 带宽（约 32 GB/s）下，Recompute 与 Swap 各自的耗时拐点。",
              "说明为何解码阶段不能随意把等待队列请求无限制塞进 running batch，并给出根据 KV 水位动态准入的控制逻辑。",
              "解释监控中 num_preemptions_total 突增为何会伴随 TPOT 尖刺与整体有效吞吐雪崩（显存抖动 Thrashing）。"
            ],
            "pitfalls": [
              "线上开启过高的 max_num_seqs 却不限制单请求最大生成长度，导致显存块池长期卡在 98%–100%，触发反复驱逐与重算死循环。",
              "在多节点高带宽环境下仍默认依赖 CPU Swap 换出长序列，结果 PCIe 拷贝队列堵塞成为全集群新的延迟黑洞。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-15 · Continuous Batching 与 Chunked Prefill 吞吐尾延迟均衡",
                "href": "#/interviews?qid=iv-15",
                "check": {
                  "type": "interview",
                  "id": "iv-15"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解推理系统：迭代级队列状态机与抢占代价分析",
                "href": "#/deep/kv-serving",
                "check": {
                  "type": "deep",
                  "id": "kv-serving"
                }
              },
              {
                "kind": "题库",
                "title": "进阶情景题库：完成 6 道推理部署与系统调度实战题",
                "href": "#/practice?domain=serving",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "serving",
                    "systems"
                  ],
                  "count": 6
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "e-s2-r1",
            "code": "2C",
            "title": "分块预填充消除长文阻塞",
            "sub": "Chunked Prefill 治理尾延迟抖动",
            "kind": "系统引擎",
            "mins": "40 min",
            "tags": [
              "core",
              "interview",
              "case"
            ],
            "prereqs": [
              "e-s2",
              "e-s2-l2"
            ],
            "unlocks": [
              "e-s2-r2",
              "e-s3-r2"
            ],
            "mechanism": "混合部署中，单条 32K–128K 长文档 Prefill 可独占 GPU 数秒，令同卡流式 Decode 遭遇队头阻塞、ITL 骤飙。Chunked Prefill 将长预填充切为受 max_num_batched_tokens（1024–4096）约束的固定词元块，并在同轮迭代把 Decode 词元搭便车拼入混合批：Decode 权重读取被 Prefill 高算术强度 GEMM 掩盖，同时将最大 ITL 锁死在单块耗时内。",
            "formula": "ITL_{max} ≈ T_{prefill}(C_{chunk}) + T_{decode}(B_d)",
            "formulaNote": "C_{chunk} 为单步分块预算，B_d 为同批 Decode 数；分块越小 ITL 越稳，但过小会反复重读前缀 KV。",
            "masteryChecks": [
              "分析为何 Chunked Prefill 存在「分块过小反伤吞吐」的折中：算出将 64K 拆成 128 块（每块 512）时，历史 KV 被重复从 HBM 读取的累计放大倍数。",
              "根据业务 P99 ITL 目标（如 80 ms）反推 70B 模型在 4×H100 上的 max_num_batched_tokens 合理取值区间。",
              "说明为何开启 Chunked Prefill 后，Prefill 优先调度与 Decode 优先调度在混合负载下的 P99 TTFT 与 TPOT 表现截然不同。"
            ],
            "pitfalls": [
              "在 128K 超长文场景盲目把 chunk size 设为 256，导致注意力阶段每块都要重扫前缀 KV，HBM 带宽反被二次打爆、总 TTFT 翻倍。",
              "在纯短上下文（<1K）高 QPS 场景盲目套用大并发分块配置，未配合调大 max_num_batched_tokens 反而引入额外分块拆分开销。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-15 · Chunked Prefill 分块预算权衡与混合批搭便车机理",
                "href": "#/interviews?qid=iv-15",
                "check": {
                  "type": "interview",
                  "id": "iv-15"
                }
              },
              {
                "kind": "沙盘",
                "title": "故障排障沙盘：128K 长上下文 TTFT 飙升 12 秒现场定位",
                "href": "#/practice?mode=cases&case=case-ttft-128k",
                "check": {
                  "type": "case",
                  "id": "case-ttft-128k"
                }
              },
              {
                "kind": "复盘",
                "title": "专栏复盘：长上下文 TTFT 飙升与 KV Cache OOM 生产排障实录",
                "href": "#/blog/long-context-ttft-kvcache-oom-postmortem",
                "check": {
                  "type": "route_visit",
                  "id": "blog"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s2-r2",
            "code": "2D",
            "title": "OOM 与长文延迟排障",
            "sub": "70B OOM 与 128K TTFT 飙升沙盘",
            "kind": "生产排障",
            "mins": "50 min",
            "tags": [
              "case",
              "core",
              "arena"
            ],
            "prereqs": [
              "e-s2",
              "e-s1-l1",
              "e-s2-l1",
              "e-s2-l2",
              "e-s2-r1"
            ],
            "unlocks": [
              "e-s3",
              "e-s6-l2"
            ],
            "mechanism": "线上排障须依托四项监控黄金指标定量定界：gpu_cache_usage_perc（>90% 块池告急）、num_preemptions_total（非零即驱逐抖动）、num_requests_waiting（排队积压）与 prefix_cache_hit_rate（骤降即缓存击穿）。70B OOM 先收敛 max_model_len 并调回显存上限至 0.85–0.88；128K TTFT 飙升则逐层排查排队、缓存、二次方注意力与分块。",
            "formula": "TTFT_{128K} ≈ (2 · P · S + 4 · L · S^2 · d) / (η · FLOPs_{peak})",
            "formulaNote": "128K 长文下二次项 4·L·S^2·d（注意力计算量）超越线性 FFN 项，成为首字延迟暴涨主因。",
            "masteryChecks": [
              "完整通关 70B 高并发 OOM 与 128K TTFT 飙升两座排障沙盘，在 5 分钟内给出零回滚风险的止血参数组。",
              "给出 4×80GB H100 部署 70B 时的上线前显存安全校核清单（max_model_len、max_num_batched_tokens、KV dtype、CUDA Graph 预留）。",
              "手撕 FlashAttention Online Softmax 分块前向，验证分块尺度下 O(N) 显存复杂度的数值等价性。"
            ],
            "pitfalls": [
              "线上 OOM 后第一反应把 gpu_memory_utilization 从 0.90 往上调到 0.98，反而挤压掉 Prefill 临时激活与 NCCL 缓冲，令崩溃更频繁。",
              "排查 128K TTFT 飙升时只盯单次 GPU kernel 耗时，忽略上游网关把随机 trace_id 插在 system prompt 首行导致全量前缀缓存归零。"
            ],
            "resources": [
              {
                "kind": "沙盘",
                "title": "排障沙盘：70B 模型上线高并发 OOM 抢救",
                "href": "#/practice?mode=cases&case=case-oom-70b",
                "check": {
                  "type": "case",
                  "id": "case-oom-70b"
                }
              },
              {
                "kind": "沙盘",
                "title": "排障沙盘：128K 长上下文 TTFT 飙升 12 秒定位",
                "href": "#/practice?mode=cases&case=case-ttft-128k",
                "check": {
                  "type": "case",
                  "id": "case-ttft-128k"
                }
              },
              {
                "kind": "复盘",
                "title": "专栏复盘：长上下文 TTFT 飙升与 KV Cache OOM 系统定位框架",
                "href": "#/blog/long-context-ttft-kvcache-oom-postmortem",
                "check": {
                  "type": "route_visit",
                  "id": "blog"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：FlashAttention 分块 Online Softmax 前向",
                "href": "#/arena/flash-online-softmax",
                "check": {
                  "type": "arena",
                  "slug": "flash-online-softmax"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 03",
        "stageTitle": "吞吐优化与显存压缩",
        "stageGoal": "突破 KV 带宽墙与单步自回归串行上限，学习 GQA/MLA 矩阵吸收部署、FP8/INT4 KV 量化、RadixAttention 前缀复用、投机解码与 PD 分离架构。",
        "days": "第 8–11 天",
        "spine": {
          "id": "e-s3",
          "code": "03",
          "title": "吞吐优化与显存压缩",
          "sub": "MLA·KV量化·投机解码与PD分离",
          "kind": "核心主干",
          "mins": "45 min",
          "tags": [
            "core",
            "deep",
            "interview"
          ],
          "prereqs": [
            "e-s2",
            "e-s2-r2"
          ],
          "unlocks": [
            "e-s3-l1",
            "e-s3-l2",
            "e-s3-r1",
            "e-s3-r2",
            "e-s4"
          ],
          "mechanism": "吃净分页与连续批处理红利后，推理引擎进一步扩容依赖四条正交杠杆：架构侧经 GQA 与 MLA 矩阵吸收压缩单 token KV 字节、成倍抬高并发上限；数值与复用侧用 FP8/INT4 KV 量化和 RadixAttention 前缀树同步砍掉冷预填充与访存；解码侧以投机解码/MTP 借闲置算力并行校验多词元；拓扑侧用 PD 分离解耦异构硬件选型，独立扩缩 Prefill 与 Decode 池。",
          "formula": "TPS_{sys} = B_{eff} / TPOT_{eff} ∝ (M_{KV} / KV_{tok}) · (BW_{HBM} / Bytes_{step})",
          "formulaNote": "M_{KV}/KV_{tok} 定并发上限，BW_{HBM}/Bytes_{step} 定步速，四杠杆正交提速。",
          "masteryChecks": [
            "针对低并发低延迟（代码补全）与超高并发批处理（离线清洗）两类业务，分别排出四项加速技术的优先投入顺序。",
            "定量说明为何 KV 压缩（MLA / FP8）在长上下文高并发下呈现「显存扩容 + 带宽减负」双重超线性吞吐收益。",
            "准确识别各项加速组合间的正交性与冲突点（例如大 batch 算力饱和时投机解码反降吞吐，PD 分离在无高速 RDMA 时反增延迟）。"
          ],
          "pitfalls": [
            "把所有加速开关同时全开而不做消融测试，导致高并发下投机解码额外算力开销与 KV 反量化开销叠加，整体 Goodput 不升反降。",
            "只关注离线基准吞吐提升，忽略低比特 KV 量化叠加长上下文推理对代码定位、多跳问答（Needle-in-a-Haystack）造成的隐性掉点。"
          ],
          "resources": [
            {
              "kind": "深水",
              "title": "五层拆解推理系统：KV 压缩、投机解码与 PD 分离",
              "href": "#/deep/kv-serving",
              "check": {
                "type": "deep",
                "id": "kv-serving"
              }
            },
            {
              "kind": "节点",
              "title": "技术节点：MLA 多头潜在注意力与矩阵吸收机理",
              "href": "#/tech/mla",
              "check": {
                "type": "tech_visit",
                "id": "mla"
              }
            },
            {
              "kind": "面经",
              "title": "iv-16 · KV Cache 量化与前缀缓存工程",
              "href": "#/interviews?qid=iv-16",
              "check": {
                "type": "interview",
                "id": "iv-16"
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "e-s3-l1",
            "code": "3A",
            "title": "GQA 与 MLA 吸收部署",
            "sub": "KV 压缩 98% 与双侧吸收手撕",
            "kind": "算子手撕",
            "mins": "60 min",
            "tags": [
              "arena",
              "deep",
              "interview",
              "lab"
            ],
            "prereqs": [
              "e-s3",
              "e-s1-l1",
              "e-s1-r1"
            ],
            "unlocks": [
              "e-s3-l2",
              "e-s6-r1"
            ],
            "mechanism": "GQA 让多组 Q 头共享少量 KV 头（如 64Q/8KV），压缩 4–8 倍 KV 显存。DeepSeek MLA 将 K/V 联合压缩为 512 维潜向量 c_KV，配 64 维解耦 RoPE 向量 k^R，每层仅存 576 维，较 128 头 MHA 省 98.2% 显存。Decode 期借双侧矩阵吸收把 W^{UK} 并入 Q、W^{UV} 并入 W^O，直接在潜空间算注意力，免于物化完整 K/V。",
            "formula": "Ratio_{MLA} = (d_c + d_h^R) / (2 · n_h · d_h) ≈ 576 / 32768 ≈ 1.76%",
            "formulaNote": "DeepSeek-V3 取 d_c=512、d_h^R=64、n_h=128、d_h=128，KV 压至 MHA 的 1.76%。",
            "masteryChecks": [
              "在手撕 IDE 独立跑通 gqa-kv-cache 与 mla-absorb 全部数值单元测试，确保矩阵吸收前向与朴素展开路径误差 < 1e-4。",
              "精确推导为何 MLA 必须将 RoPE 解耦到独立 64 维向量 k^R：旋转矩阵 R_{m−n} 夹在 q 与 k 之间会破坏 W^{UK} 向 Q 侧的结合律吸收。",
              "说明 Prefill 与 Decode 阶段 MLA 路径的切换依据：Decode 强制走吸收省带宽，而 Prefill 在长序列下直接展开 GEMM 计算效率更高。"
            ],
            "pitfalls": [
              "手撕或改写 MLA 推理核时漏掉 k^R 在多头维度的共享广播，或写反 W^{UK} 转置索引，引发隐蔽维度错位与胡言乱语。",
              "试图在 Prefill 阶段也强制合并 W^{UV} 到 W^O 预计算超大合并矩阵，反而使中间激活维度与 FLOPs 双双膨胀，触发显存与算力倒挂。"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "手撕 IDE：分组查询注意力 GQA 与增量 KV Cache 推理步进",
                "href": "#/arena/gqa-kv-cache",
                "check": {
                  "type": "arena",
                  "slug": "gqa-kv-cache"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：DeepSeek-V3 MLA 解耦 RoPE 与双侧矩阵吸收",
                "href": "#/arena/mla-absorb",
                "check": {
                  "type": "arena",
                  "slug": "mla-absorb"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解 MLA：488 GB 压至 8.58 GB 显存实时验证",
                "href": "#/deep/mla",
                "check": {
                  "type": "deep",
                  "id": "mla"
                }
              },
              {
                "kind": "复盘",
                "title": "专栏复盘：手撕 MLA 矩阵吸收最易写错的三个张量维度陷阱",
                "href": "#/blog/mla-matrix-absorption-three-tensor-traps",
                "check": {
                  "type": "route_visit",
                  "id": "blog"
                }
              }
            ],
            "formulaKind": "math",
            "checkHints": [
              "关键要点：验证 gqa-kv-cache 增量拼接与全量 Prefill 等价，以及 mla-absorb 吸收态与展开态在 FP32 下误差 < 1e-4。",
              "关键要点：RoPE 旋转与升维矩阵 W^{UK} 不可交换，拆出独立 64 维 k^R 承载旋转位置，使 512 维潜向量 c^{KV} 保持可吸收结合律。",
              "关键要点：Decode 每步仅 1 token 访存极贵，强制走吸收态只读 c^{KV}；Prefill 一次并行 S 个 token 算力占主导，展开为标准 GEMM 利用率更高。"
            ]
          },
          {
            "id": "e-s3-l2",
            "code": "3B",
            "title": "KV 量化与前缀树缓存",
            "sub": "FP8·INT4 KIVI 与前缀树复用",
            "kind": "压缩加速",
            "mins": "45 min",
            "tags": [
              "core",
              "interview",
              "deep",
              "lab"
            ],
            "prereqs": [
              "e-s3",
              "e-s2-l1",
              "e-s3-l1"
            ],
            "unlocks": [
              "e-s4-l2",
              "e-s4-r1"
            ],
            "mechanism": "FP8 E4M3 KV 量化在 Hopper/Ada 上直接减半 KV 显存与带宽且 PPL 损毁 <0.5%；INT4/INT2（KIVI）利用分布非对称性：Key 含通道离群值须 per-channel 量化，Value 平滑则 per-token 量化并留短 FP16 残差缓冲。SGLang RadixAttention 用 LRU 基数树索引历史 KV 块，多轮对话与共享 RAG 获 3–10 倍 TTFT 加速。",
            "formula": "TTFT_{hit} = (1 − r_{hit}) · TTFT_{cold} + T_{lookup}",
            "formulaNote": "r_{hit} 为前缀树命中词元比例，TTFT_{cold} 为冷预填充耗时，T_{lookup} 为毫秒级树检索与块挂载耗时。",
            "masteryChecks": [
              "解释 KIVI 中 Key 必须 per-channel、Value 必须 per-token 量化的物理统计根因，并说明流式追加 token 时如何借助残差缓冲实现按通道分组。",
              "设计多副本网关层的 Prefix-Aware 路由策略（如一致性哈希 + 前缀树元数据同步），避免轮询负载均衡把前缀命中率稀释至 1/N。",
              "在注意力压缩实验室对比不同精度与头配比下的 KV 显存曲线，制定 FP8 KV 上线前的长文精检索（NIAH）回归红线。"
            ],
            "pitfalls": [
              "在 8 副本集群前端只配普通轮询 LB，导致多轮对话请求被随机打散到不同节点，RadixAttention 缓存命中率从 85% 跌至不足 12%。",
              "在推理框架直接开启无校准静态 FP8 KV 量化，未收集真实业务长尾分布 scaling factor，导致代码补全与数学题精度隐性塌陷。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-16 · KV Cache 量化（FP8 / INT4 KIVI）与 RadixAttention 深度",
                "href": "#/interviews?qid=iv-16",
                "check": {
                  "type": "interview",
                  "id": "iv-16"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：FP8 细粒度量化与数值精度边界",
                "href": "#/tech/fp8",
                "check": {
                  "type": "tech_visit",
                  "id": "fp8"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：GQA 分组查询注意力演进与缓存账",
                "href": "#/tech/gqa",
                "check": {
                  "type": "tech_visit",
                  "id": "gqa"
                }
              },
              {
                "kind": "实验",
                "title": "注意力压缩实验室：同屏对比 MHA / GQA / MLA 显存曲线",
                "href": "#/labs?tab=attention",
                "check": {
                  "type": "lab",
                  "id": "attention"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解推理系统：KV Cache 显存账、量化与前缀复用",
                "href": "#/deep/kv-serving",
                "check": {
                  "type": "deep",
                  "id": "kv-serving"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "e-s3-r1",
            "code": "3C",
            "title": "投机解码与 MTP 加速",
            "sub": "Draft-Verify·EAGLE·MTP",
            "kind": "算子手撕",
            "mins": "50 min",
            "tags": [
              "arena",
              "interview",
              "core"
            ],
            "prereqs": [
              "e-s3"
            ],
            "unlocks": [
              "e-s6-r1"
            ],
            "mechanism": "低中并发 Decode 处于带宽受限区，GPU 算力严重闲置。投机解码借由轻量草稿模型、EAGLE 特征树或 DeepSeek 原生 MTP 头廉价起草 γ 个词元，再由目标大模型单次前向并行校验全部 γ+1 位。经修正拒绝采样（以 min(1, p/q) 接受，拒后从 norm(max(0, p−q)) 补采），严格保证输出边际分布与原模型 p(x) 数学等价且零质量损耗，代码与模板场景可获 1.8–3.2 倍加速。",
            "formula": "Speedup = (1 − α^{γ+1}) / ((1 − α) · (γ · c + 1))",
            "formulaNote": "α 为单步平均接受率（代码类达 0.75–0.88），γ 为起草步数，c 为草稿与目标步耗时比，高并发下加速回落。",
            "masteryChecks": [
              "在手撕 IDE 完成 speculative-verify 与 topp-topk-sampling 编码，手推并代码验证修正拒绝采样的全概率严格无损证明。",
              "分析为何 EAGLE-2 与 DeepSeek MTP 相比独立外挂小模型更易工程落地（共享词表、免维护双模型权重、复用高层隐态特征）。",
              "基于 Roofline 模型界定生产关闭投机解码的并发阈值：当并发 batch 推高算术强度接近硬件脊点时，并行校验 γ+1 步会直接拉长单步延迟。"
            ],
            "pitfalls": [
              "在温度 T>0 随机采样下直接用简单概率阈值拦截草稿词元，破坏残差分布重采样，导致输出分布严重偏移并触发重复复读。",
              "在晚高峰高并发（B≥64）集群中静态常开 γ=5 投机解码，额外 5 倍校验 FLOPs 打爆算力上限，反而令整体 TPOT 劣化 30% 以上。"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "手撕 IDE：投机解码（Speculative Decoding）无损拒绝采样校验",
                "href": "#/arena/speculative-verify",
                "check": {
                  "type": "arena",
                  "slug": "speculative-verify"
                }
              },
              {
                "kind": "面经",
                "title": "iv-17 · 投机解码 / EAGLE / MTP 加速比上界与无损分布证明",
                "href": "#/interviews?qid=iv-17",
                "check": {
                  "type": "interview",
                  "id": "iv-17"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：MTP 多词元预测与原生投机加速",
                "href": "#/tech/mtp",
                "check": {
                  "type": "tech_visit",
                  "id": "mtp"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：温度缩放、Top-k 与 Top-p（Nucleus）采样过滤",
                "href": "#/arena/topp-topk-sampling",
                "check": {
                  "type": "arena",
                  "slug": "topp-topk-sampling"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s3-r2",
            "code": "3D",
            "title": "PD 分离与 RDMA 账",
            "sub": "Prefill-Decode 解耦与 KV 传输",
            "kind": "架构解耦",
            "mins": "50 min",
            "tags": [
              "core",
              "interview",
              "deep",
              "arena"
            ],
            "prereqs": [
              "e-s3",
              "e-s1-l2",
              "e-s2-r1"
            ],
            "unlocks": [
              "e-s6-l2"
            ],
            "mechanism": "PD 分离（DistServe / Mooncake）将集群拆为高算力 Prefill 池（低 TP/EP 压 TTFT，配 H100/H800）与高带宽 Decode 池（大并发与 EP=64–320 压 TPOT，可配 H20 降本），经 400Gbps IB（50 GB/s）逐层异步传 KV。架构成立前提是跨节点传 KV 耗时远小于预填充计算，MLA 将传输量缩减一个量级，使大规模 PD 与 EP 部署可行。",
            "formula": "T_{xfer} = M_{KV}(S) / (N_{NIC} · BW_{RDMA} · η_{net}) < T_{prefill}",
            "formulaNote": "M_{KV}(S) 为单请求待迁 KV 字节，N_{NIC}·BW_{RDMA} 为有效 RDMA 带宽；逐层流水线传输可掩盖大部耗时。",
            "masteryChecks": [
              "核算 Llama-3 70B（320 KB/tok）与 DeepSeek-V3 MLA（70 KB/tok）在 32K 上下文、400Gbps InfiniBand（有效 40 GB/s）下的整包 KV 传输毫秒数。",
              "推导 MoE 推理在 Decode 节点采用大 EP（专家并行）替代大 TP 时，All-to-All 通信与权重 HBM 读取带宽的收益边界。",
              "设计 Prefill 池与 Decode 池配比动态调度公式：结合平均输入长度 S_{in}、输出长度 S_{out} 与目标 TTFT/TPOT SLO 确定最优 P:D 卡数比。"
            ],
            "pitfalls": [
              "在仅有普通 25Gbps/100Gbps TCP 以太网、缺乏 RDMA/RoCEv2 的中小集群强行上 PD 分离，网络传输与序列化排队反让 TTFT 暴增 3 倍。",
              "忽略输入/输出长度分布随业务时段波动，将 P:D 节点比例写死，导致白昼长文场景 Prefill 排长队而 Decode 池大量空转。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-18 · Prefill-Decode 分离架构与 RDMA KV 传输成本核算",
                "href": "#/interviews?qid=iv-18",
                "check": {
                  "type": "interview",
                  "id": "iv-18"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解推理系统：PD 分离拓扑与跨节点通信预算",
                "href": "#/deep/kv-serving",
                "check": {
                  "type": "deep",
                  "id": "kv-serving"
                }
              },
              {
                "kind": "深水",
                "title": "五层拆解稀疏 MoE：跨节点 EP 通信上限与掩盖策略",
                "href": "#/deep/moe",
                "check": {
                  "type": "deep",
                  "id": "moe"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：Sparse MoE Top-K 路由与专家分发实现",
                "href": "#/arena/moe-topk-router",
                "check": {
                  "type": "arena",
                  "slug": "moe-topk-router"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 04",
        "stageTitle": "生产级 RAG 与上下文工程",
        "stageGoal": "跳出玩具级向量检索原型，构建可观测、可归因、低幻觉的生产级混合检索漏斗与长程上下文防腐烂治理架构。",
        "days": "第 12–15 天",
        "spine": {
          "id": "e-s4",
          "code": "04",
          "title": "生产 RAG 与上下文工程",
          "sub": "召回·重排·布局与长程上下文治理",
          "kind": "核心主干",
          "mins": "40 min",
          "tags": [
            "core",
            "interview",
            "journey"
          ],
          "prereqs": [
            "e-s3"
          ],
          "unlocks": [
            "e-s4-l1",
            "e-s4-l2",
            "e-s4-r1",
            "e-s4-r2",
            "e-s5"
          ],
          "mechanism": "长上下文并未消灭 RAG，而是把工程核心从「装不下」转向「上下文信噪比治理」。生产级 RAG 须将端到端准确率严格拆解为文档解析保真度、检索 Recall@K、重排 NDCG@k 与生成忠实度四个独立可观测指标；同时把上下文视为稀缺工作内存，前置不可变 System 与工具定义保住前缀缓存，高密度投喂溯源证据并配置无证据拒答机制，压低幻觉与推理成本。",
          "formula": "Acc_{RAG} ≤ Recall@K_{ret} · P(Faithful | Gold ∈ Ctx_K)",
          "formulaNote": "端到端准确率受限于检索召回率与条件忠实度乘积，召回漏检是无法靠提示词调优弥补的硬上限。",
          "masteryChecks": [
            "建立清晰的决策边界：给定知识更新频率、语料总量（<50K vs >10M tokens）、权限隔离与单次查询成本约束，决策全量长上下文缓存还是混合 RAG。",
            "为一条生产 RAG 链路设计四段式埋点监控（文档解析完整性、Recall@20、Rerank@5、生成忠实度与引用命中率）。",
            "通关第 10 关交互微课，准确辨析底层基座能力缺陷与外围检索上下文脚手架失误的归因边界。"
          ],
          "pitfalls": [
            "遇到问答胡编直接调提示词或换更大参数模型，未先核查 Recall@K，结果 70% 错题根本是切片解析损坏导致正确段落未被召回。",
            "把 50 个低相关文档片段未经重排直接灌满 64K 窗口，会令 TTFT 增长、前缀缓存失效，并引入相互矛盾的内容，稀释注意力权重。"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "技术节点：检索增强与上下文工程（混合召回与缓存复用）",
              "href": "#/tech/rag-context-engineering",
              "check": {
                "type": "tech_visit",
                "id": "rag-context-engineering"
              }
            },
            {
              "kind": "微课",
              "title": "第 10 关 · 智能体、RAG 与评测防污染自测",
              "href": "#/journey?stage=j10",
              "check": {
                "type": "journey",
                "id": "j10"
              }
            },
            {
              "kind": "面经",
              "title": "iv-25 · 生产级 RAG：混合检索、Rerank 漏斗与切分粒度解耦",
              "href": "#/interviews?qid=iv-25",
              "check": {
                "type": "interview",
                "id": "iv-25"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：RAG 正确率上界受限于 Recall@K × 生成忠实度；必须先把问题拆清是检索漏召回还是模型不看证据胡说。",
            "关键要点：BM25 抓精确专有名词/报错码 + Dense 抓语义泛化，经 RRF 融合再过 Cross-Encoder Rerank 漏斗送入精简 Top-K。",
            "关键要点：结合父子块切分、生效时间/权限元数据过滤与句级引用溯源，杜绝过期文档与越权切片污染回答。"
          ]
        },
        "leftBranches": [
          {
            "id": "e-s4-l1",
            "code": "4A",
            "title": "混合检索与切分粒度解耦",
            "sub": "BM25+Dense+RRF 与父子块索引",
            "kind": "上下文工程",
            "mins": "45 min",
            "tags": [
              "core",
              "interview",
              "arena",
              "paper"
            ],
            "prereqs": [
              "e-s4"
            ],
            "unlocks": [
              "e-s4-l2",
              "e-s4-r2"
            ],
            "mechanism": "稠密向量擅长语义改写召回，但在精确错误码、SKU、条款号与低频专名上易漏检；稀疏 BM25/SPLADE 恰好补齐字面精确匹配。两路分数量纲异构，工程首选无参倒数排名融合 RRF（k=60）稳健合并。切片须解耦检索粒度与生成粒度：以 128–256 token 精细子块做高信噪检索，命中后回溯带章节标题路径与完整表格的 1K–2K token 父块供 LLM 生成。",
            "formula": "RRF(d) = Σ_{i=1}^{M} 1 / (k + rank_i(d)) , k = 60",
            "formulaNote": "M 为融合检索路数（BM25+Dense），rank_i(d) 为文档在第 i 路排名，k=60 平滑单路极端领先权重。",
            "masteryChecks": [
              "解释为何不能直接对 BM25 无界得分与 Cosine 相似度做简单线性加权，以及 RRF 与 Min-Max 归一化各自适用的分布条件。",
              "设计 PDF 多栏报表与跨页表格的解析与上下文注入方案（标题路径面包屑前缀 + Markdown 表格整块保底不截断）。",
              "理解子词 BPE 分词边界对 BM25 词袋切分与 Embedding 语义压缩的影响，完成 bpe-merge 手撕实现。"
            ],
            "pitfalls": [
              "按固定 500 字符硬切技术文档与财务表格，直接切断表头与数值行关联，即便 Embedding 模型再强也无法召回正确字段。",
              "多租户企业知识库先做全局 Top-K ANN 检索再按权限后置过滤（Post-filtering），导致高权限敏感文档挤占名额、普通用户最终结果为空。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-25 · 混合检索（BM25 + Dense + RRF）与父子块切分解耦",
                "href": "#/interviews?qid=iv-25",
                "check": {
                  "type": "interview",
                  "id": "iv-25"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：检索增强与上下文工程（切片与融合召回）",
                "href": "#/tech/rag-context-engineering",
                "check": {
                  "type": "tech_visit",
                  "id": "rag-context-engineering"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：字节对编码（BPE）词表训练与贪心合并编码器",
                "href": "#/arena/bpe-merge",
                "check": {
                  "type": "arena",
                  "slug": "bpe-merge"
                }
              },
              {
                "kind": "论文",
                "title": "论文路线图：精读并勾选至少 5 篇检索、架构与系统论文",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 5
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s4-l2",
            "code": "4B",
            "title": "重排漏斗与中间迷失治理",
            "sub": "Rerank 漏斗与位置布局防塌陷",
            "kind": "上下文工程",
            "mins": "40 min",
            "tags": [
              "core",
              "interview"
            ],
            "prereqs": [
              "e-s4",
              "e-s4-l1",
              "e-s3-l2"
            ],
            "unlocks": [
              "e-s4-r2",
              "e-s5"
            ],
            "mechanism": "双塔 Bi-Encoder 缺乏查询与文档细粒度交互，20 ms 粗召 Top-50 噪声偏高。生产漏斗须接入 Cross-Encoder Reranker 在 40–120 ms 内全交叉注意力精排，压至 Top-5/8 高纯度证据并配拒答阈值。受 RoPE 远程衰减与 Attention Sink 影响，LLM 对长窗口中部呈现 U 型「中间迷失」退化，工程须将静态前缀置顶保 KV 缓存，并把最高置信证据布局于首尾两端。",
            "formula": "Cost_{funnel} = O(log N)_{ANN} + K_1 · T_{rerank} + T_{prefill}(K_2 · L_c)",
            "formulaNote": "粗召 K_1（30–100）经精排压至 K_2（5–10），同步降低主模型预填充开销并提升上下文证据纯度。",
            "masteryChecks": [
              "阐述 Bi-Encoder 与 Cross-Encoder 的核心计算差异，并给出 K_1、K_2 与 Reranker 批量推理延迟预算的工程调优流程。",
              "从 Attention Sink 与 RoPE 相对距离衰减两个底层机理阐释 Lost-in-the-Middle 成因，并给出面向 RAG 证据重排的端首尾布局策略。",
              "说明如何兼顾静态系统前缀 KV 缓存复用（RadixAttention）与动态检索文档注入：严格固定前半段前缀字节流，仅在尾部追加动态证据。"
            ],
            "pitfalls": [
              "对全部粗召回 200 条长段同步调用大模型 Rerank 导致检索链路延迟飙破 1.5 秒，远超主生成 TTFT 预算。",
              "把检索返回的动态文档插在 System Prompt 与工具 Schema 之间，直接破坏全局静态前缀哈希，导致集群前缀缓存命中率归零。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-06 · 长上下文退化根因：Lost in the Middle 与 Attention Sink",
                "href": "#/interviews?qid=iv-06",
                "check": {
                  "type": "interview",
                  "id": "iv-06"
                }
              },
              {
                "kind": "面经",
                "title": "iv-25 · Rerank 漏斗配置与端到端检索延迟权衡",
                "href": "#/interviews?qid=iv-25",
                "check": {
                  "type": "interview",
                  "id": "iv-25"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：长上下文外推与有效检索退化边界",
                "href": "#/tech/long-context",
                "check": {
                  "type": "tech_visit",
                  "id": "long-context"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "e-s4-r1",
            "code": "4C",
            "title": "长程上下文腐烂与记忆压缩",
            "sub": "Context Rot 治理与分层记忆架构",
            "kind": "上下文工程",
            "mins": "40 min",
            "tags": [
              "core",
              "interview"
            ],
            "prereqs": [
              "e-s4",
              "e-s3-l2"
            ],
            "unlocks": [
              "e-s5-l2",
              "e-s5-r1"
            ],
            "mechanism": "长程 Agent 往往远未触及 128K–1M 窗口上限，便在 30K–50K 出现推理退化与循环试错（Context Rot），根因是原始大体积工具 JSON 与失败堆栈不断稀释注意力熵。治理依赖四层分层记忆与追加友好压缩：不可变前缀 + 定时阶段摘要检查点 + 活跃工作窗 + 外部文件句柄，对已完成工具的大观测值执行 Observation Masking，在降噪同时避免改写历史前缀击穿 KV 缓存。",
            "formula": "SNR_{ctx} = Tokens_{gold} / (Tokens_{gold} + Tokens_{stale} + Tokens_{distract})",
            "formulaNote": "Tokens_{gold} 为必需证据，stale 与 distract 为过时负载与噪声，低 SNR 诱发退化。",
            "masteryChecks": [
              "设计不击穿 RadixAttention 前缀缓存的记忆压缩触发策略：对比每步滚动删除头部消息（缓存命中 0%）与高水位批量折叠检查点（缓存命中 >80%）的成本账。",
              "针对 50 KB 日志查询或网页抓取工具输出，实现外部文件落盘 + 结构化摘录句柄返回的 Observation Masking 机制。",
              "给出多 Agent / 子任务隔离上下文的触发标准：何时该派发独立干净上下文的子代理执行探索，再仅回传精炼结论给主会话。"
            ],
            "pitfalls": [
              "每轮对话采用固定滑动窗口删掉最老一轮历史消息，导致整个消息前缀序列位移错位，令推理集群和云端 API 的前缀缓存每轮全量失效。",
              "将完整失败堆栈与未经裁剪的 HTML/JSON 原文不断追加进上下文，使模型被旧错误路径锚定，陷入反复执行同一无效命令的死循环。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-27 · 长程 Agent 上下文腐烂（Context Rot）与分层记忆压缩架构",
                "href": "#/interviews?qid=iv-27",
                "check": {
                  "type": "interview",
                  "id": "iv-27"
                }
              },
              {
                "kind": "面经",
                "title": "iv-06 · 长上下文注意力稀释与稀疏/混合注意力演进",
                "href": "#/interviews?qid=iv-06",
                "check": {
                  "type": "interview",
                  "id": "iv-06"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：检索增强与上下文工程（前缀缓存与防腐烂）",
                "href": "#/tech/rag-context-engineering",
                "check": {
                  "type": "tech_visit",
                  "id": "rag-context-engineering"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s4-r2",
            "code": "4D",
            "title": "RAG 幻觉 28% 排障",
            "sub": "召回漏检·重排错位与忠实度治理",
            "kind": "生产排障",
            "mins": "45 min",
            "tags": [
              "case",
              "core",
              "interview"
            ],
            "prereqs": [
              "e-s4",
              "e-s4-l1",
              "e-s4-l2"
            ],
            "unlocks": [
              "e-s6-l1",
              "e-s6-l2"
            ],
            "mechanism": "企业知识库 RAG 幻觉率高达 28% 时，须先做坏例三层归因：入库解析毁损（跨页表格截断、旧制度文档未下架）、召回漏检（纯向量漏掉精确条款编号）与生成违背证据（参数记忆覆盖新规、无证据时不拒答）。通过结构化表格清洗、版本元数据过滤、BM25+Dense+Rerank 漏斗、强制先引原句再作答以及轻量 NLI 忠实度校验，可将线上幻觉率稳定压降至 3% 以下。",
            "formula": "Err_{halluc} = (1 − Recall@K) + Recall@K · (1 − Faithfulness)",
            "formulaNote": "总幻觉率拆解为「未召回被迫编造」与「已召回未忠实作答」两项之和，先定归因占比再定点治理。",
            "masteryChecks": [
              "完整通关企业知识库 RAG 幻觉率 28% 根因治理沙盘，准确排出数据入库、混合召回、重排阈值与生成引用四项改造的投入优先级。",
              "对 100 条线上坏例建立四象限归因标注表（文档过期 / 召回缺失 / 排序掉出 / 生成违背证据），计算各环节对总幻觉率的贡献度。",
              "落地「证据不足显式拒答」双重门控：Rerank 最高分低于阈值直接拦截，生成阶段强制逐句绑定文档 chunk_id 并在后端核验引文存在性。"
            ],
            "pitfalls": [
              "知识库增量更新只追加新版本 PDF 不删除或标记旧制度版本，导致新旧条款同时被召回，模型在矛盾上下文中随机二选一产生高危幻觉。",
              "仅靠提示词反复强调「严禁胡编乱造」而不引入检索阈值拒答与后置引文核验，模型在零命中场景下依然顺从指令编造看似合理的条款。"
            ],
            "resources": [
              {
                "kind": "沙盘",
                "title": "生产排障沙盘：企业知识库 RAG 幻觉率 28% 根因治理",
                "href": "#/practice?mode=cases&case=case-rag-hallucination",
                "check": {
                  "type": "case",
                  "id": "case-rag-hallucination"
                }
              },
              {
                "kind": "面经",
                "title": "iv-25 · 生产级 RAG 召回、重排与切片治理核心考点",
                "href": "#/interviews?qid=iv-25",
                "check": {
                  "type": "interview",
                  "id": "iv-25"
                }
              },
              {
                "kind": "面经",
                "title": "iv-34 · 企业级幻觉容忍度分级与多层防御护栏设计",
                "href": "#/interviews?qid=iv-34",
                "check": {
                  "type": "interview",
                  "id": "iv-34"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 05",
        "stageTitle": "结构化输出、Agent 工具编排与微调边界",
        "stageGoal": "掌握零语法错误约束解码、高可靠并发工具调用与 MCP 最小权限沙盒，确立从提示工程到 LoRA 微调的理性 ROI 边界。",
        "days": "第 16–19 天",
        "spine": {
          "id": "e-s5",
          "code": "05",
          "title": "Agent 编排与微调决策",
          "sub": "约束解码·工具幂等·MCP 与 LoRA",
          "kind": "核心主干",
          "mins": "40 min",
          "tags": [
            "core",
            "interview",
            "journey"
          ],
          "prereqs": [
            "e-s4",
            "e-s4-l2"
          ],
          "unlocks": [
            "e-s5-l1",
            "e-s5-l2",
            "e-s5-r1",
            "e-s5-r2",
            "e-s6"
          ],
          "mechanism": "生产级 Agent 第一铁律是「概率推理与确定性编排解耦」：模型只负责意图规划与参数抽取，格式校验、执行状态机、有界重试、权限审批与分布式幂等全部由宿主代码强兜底。单步 95% 可靠性经 10 步串联会衰减至 60%，须靠约束解码与局部自愈守住链路；同时恪守「提示 → 前缀少样本 → RAG → LoRA → RL」升级阶梯，避免盲目微调。",
          "formula": "P_{sys}(k) = (1 − p_{err} · (1 − r_{rec}))^k",
          "formulaNote": "k 为串联步数，p_{err} 为单步错误率，r_{rec} 为校验重试恢复率；压缩步数与抬升自愈率同等重要。",
          "masteryChecks": [
            "绘出「LLM 意图规划 — 宿主策略闸门 — 工具执行沙盒 — 观测回灌」流程，明确哪些逻辑绝不能交给提示词软约束。",
            "结合 10 步工具链可靠性衰减公式，量化单步错误率从 5% 压至 1% 与把局部错误恢复率做到 80% 对端到端成功率的提升幅度。",
            "使用微调决策矩阵评审一项真实业务需求，清晰论证应停留在 RAG + Structured Output 还是启动 LoRA SFT。"
          ],
          "pitfalls": [
            "把审批逻辑、金额上限和状态流转规则全部写进 System Prompt 祈祷模型自觉遵守，遭遇长对话或异常输入即被轻易绕过。",
            "为追求所谓「全自主多智能体」，用自由循环替代本可确定性编排的 3 步固定工作流，导致延迟翻 5 倍、成本失控且不可复现。"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "技术节点：智能体与工具编排（宿主控制层与安全边界）",
              "href": "#/tech/agent-orchestration",
              "check": {
                "type": "tech_visit",
                "id": "agent-orchestration"
              }
            },
            {
              "kind": "微课",
              "title": "第 10 关 · 智能体、RAG 与评测微调边界微课",
              "href": "#/journey?stage=j10",
              "check": {
                "type": "journey",
                "id": "j10"
              }
            },
            {
              "kind": "节点",
              "title": "技术节点：评测方法论与微调决策矩阵",
              "href": "#/tech/eval-finetune-matrix",
              "check": {
                "type": "tech_visit",
                "id": "eval-finetune-matrix"
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "e-s5-l1",
            "code": "5A",
            "title": "FSM/CFG 约束解码",
            "sub": "零格式幻觉与推理延迟陷阱",
            "kind": "系统引擎",
            "mins": "45 min",
            "tags": [
              "core",
              "interview",
              "arena",
              "lab"
            ],
            "prereqs": [
              "e-s5"
            ],
            "unlocks": [
              "e-s5-l2",
              "e-s6-r1"
            ],
            "mechanism": "提示词软约束 JSON 仍残留 1%–5% 语法错。约束解码（Outlines / XGrammar / SGLang）将正则、JSON Schema 或 CFG 编译为自动机，每步采样前把非法词元 logits 置 −∞ 实现 100% 合规。针对 128K 词表掩码瓶颈，XGrammar 拆分上下文无关位图与少量动态词元，配 GPU 位掩码与 Jump-Forward 跳跃将延迟压至亚毫秒。",
            "formula": "p'(v) = Softmax(z_v + M_{FSM}(s_t, v)) , M ∈ {0, −∞}",
            "formulaNote": "z_v 为原始 logit，s_t 为文法状态，合法词元掩码为 0、非法词元置 −∞，确保采样支持集严格合规。",
            "masteryChecks": [
              "解释 XGrammar 如何通过上下文无关/相关词元切分与压缩位图缓存，将 128K 词表每步掩码构造耗时从数十毫秒压至 < 0.2 ms。",
              "说明为何强制模型在 JSON 首字段直接输出最终枚举结论会显著损伤复杂推理准确率，以及前置 reasoning 字段与两阶段解耦的修复方案。",
              "在采样实验室与手撕 IDE 验证 logits 掩码叠加 Temperature / Top-p 过滤时的执行先后顺序（先约束掩码还是先 Top-p）对空集死锁的影响。"
            ],
            "pitfalls": [
              "在应用层先做 Top-k/Top-p 截断再套 FSM 掩码，一旦合法语法词元不在截断集内会导致全 −∞ 概率 NaN 或服务异常崩溃。",
              "未开启 Schema 语法编译缓存，每次请求动态拼接略微不同的 JSON Schema，导致首字前反复触发数百毫秒冷编译阻塞队列。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-26 · 结构化输出与 FSM/CFG 约束解码零幻觉原理与延迟陷阱",
                "href": "#/interviews?qid=iv-26",
                "check": {
                  "type": "interview",
                  "id": "iv-26"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：温度缩放、Top-k 与 Top-p（Nucleus）核采样过滤",
                "href": "#/arena/topp-topk-sampling",
                "check": {
                  "type": "arena",
                  "slug": "topp-topk-sampling"
                }
              },
              {
                "kind": "实验",
                "title": "采样分布实验室：调节 Temperature 与 Top-p 观察候选概率重塑",
                "href": "#/labs?tab=sampling",
                "check": {
                  "type": "lab",
                  "id": "sampling"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s5-l2",
            "code": "5B",
            "title": "工具并发编排与分布式幂等",
            "sub": "Tool Calling·有界重试与幂等键",
            "kind": "智能体编排",
            "mins": "45 min",
            "tags": [
              "core",
              "interview"
            ],
            "prereqs": [
              "e-s5",
              "e-s4-r1",
              "e-s5-l1"
            ],
            "unlocks": [
              "e-s5-r1",
              "e-s6-l2"
            ],
            "mechanism": "串行 ReAct 循环会将多工具查询劣化为线性耗时累加与多轮首字延迟。生产编排引擎采用并行 Tool Calling 与 DAG 拓扑调度，将耗时收口至关键路径。所有带副作用写工具（扣款、建单、发信）须由宿主注入幂等键（trace_id+step_id+args_hash）并经存储层强校验防重放；错误则按瞬时超时指数退避、参数错回灌自愈（限 R_{max} ≤ 3）与不可恢复熔断分级治理。",
            "formula": "T_{DAG} = Σ_{e ∈ CritPath} T(e) + T_{LLM} ≪ Σ_{i=1}^{m} T_i",
            "formulaNote": "CritPath 为工具依赖有向无环图最长路径，并行扇出将多路 IO 收敛至最慢单路并削减 LLM 轮次。",
            "masteryChecks": [
              "设计一套支持并行工具调用、单工具独立超时（timeout）与部分失败降级（partial failure）的异步状态机执行器。",
              "给出分布式写操作幂等键生成、幂等表状态流转（IN_PROGRESS / SUCCEEDED / FAILED）与超时悬挂对账的标准工程实现。",
              "设置 Agent 环路熔断预算：同时限制最大推理步数 max_steps、最大消耗 token 预算与重复调用同一参数签名的死循环检测。"
            ],
            "pitfalls": [
              "未对写接口设计幂等键，网络超时触发编排器或 LLM 二次重发工具请求，直接造成生产环境重复退款或连发多封客户邮件。",
              "把下游微服务冗长 200 行堆栈直接原样抛回上下文，既污染注意力又泄露内部表结构，正确做法是映射为精简结构化错误码与修复指引。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-28 · Tool Calling 并发编排、有界错误恢复与分布式幂等架构",
                "href": "#/interviews?qid=iv-28",
                "check": {
                  "type": "interview",
                  "id": "iv-28"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：智能体与工具编排（Function Calling 状态机）",
                "href": "#/tech/agent-orchestration",
                "check": {
                  "type": "tech_visit",
                  "id": "agent-orchestration"
                }
              },
              {
                "kind": "题库",
                "title": "进阶情景题库：完成 8 道推理与智能体系统排障情景题",
                "href": "#/practice?domain=serving",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "serving",
                    "systems"
                  ],
                  "count": 8
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "e-s5-r1",
            "code": "5C",
            "title": "MCP 权限沙盒与防注入",
            "sub": "最小权限·人工审批与间接注入防御",
            "kind": "安全架构",
            "mins": "40 min",
            "tags": [
              "core",
              "interview"
            ],
            "prereqs": [
              "e-s5",
              "e-s4-r1",
              "e-s5-l2"
            ],
            "unlocks": [
              "e-s6-l2"
            ],
            "mechanism": "MCP 协议将工具集成成本从 M×N 压至 M+N，但放大了间接提示注入与供应链风险：恶意网页、邮件或 RAG 文本中暗藏的指令可劫持上下文，诱骗模型调用高权限工具外泄数据或删库。纵深防御绝不靠提示词自律，而须构建外部确定性边界：按会话签发最小权限短效令牌、代码运行隔离于无外网出口的 MicroVM 沙盒、对不可逆写操作与跨界外发强制触发人工审批（HITL）及全量审计。",
            "formula": "智能体最小权限防御链：不可信外部文本隔离 → 参数 Schema 强校验 → 写操作显式人工审批（HITL）→ 审计日志与即时熔断",
            "formulaNote": "安全边界由最薄弱环节决定：绝不能把“提示词告诫模型不要泄露”当作权限控制，必须在宿主执行层收口。",
            "masteryChecks": [
              "针对「工单附件暗藏提示词诱骗客服 Agent 查全库并发邮件外传」攻击链，给出至少四层不依赖 LLM 自律的确定性阻断措施。",
              "区分 MCP 生态中 Tool Poisoning（恶意工具描述投毒）与 Rug Pull（工具定义运行期静默篡改）风险，设计工具清单哈希锁定与签名校验。",
              "把所有注册工具按风险分为只读无敏、只读涉敏、可逆写入、不可逆高危四级，并绑定差异化的鉴权作用域与 HITL 审批策略。"
            ],
            "pitfalls": [
              "给内部 Agent 挂载拥有全库管理员凭据的万能 SQL MCP Server，只靠系统提示词声明「仅允许执行 SELECT」，极易被注入突破酿成删表事故。",
              "在代码解释器沙盒中保留宿主机内网元数据接口（169.254.169.254）与外网出站权限，导致沙盒内生成脚本直接窃取云账号临时密钥。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "技术节点：智能体与工具编排（MCP 权限沙盒与防间接注入）",
                "href": "#/tech/agent-orchestration",
                "check": {
                  "type": "tech_visit",
                  "id": "agent-orchestration"
                }
              },
              {
                "kind": "面经",
                "title": "iv-28 · 工具编排安全边界、权限隔离与故障隔离",
                "href": "#/interviews?qid=iv-28",
                "check": {
                  "type": "interview",
                  "id": "iv-28"
                }
              },
              {
                "kind": "面经",
                "title": "iv-34 · 企业级安全护栏与高危写操作防御体系",
                "href": "#/interviews?qid=iv-34",
                "check": {
                  "type": "interview",
                  "id": "iv-34"
                }
              }
            ],
            "formulaKind": "decision"
          },
          {
            "id": "e-s5-r2",
            "code": "5D",
            "title": "LoRA 合并与微调边界",
            "sub": "零延迟合并·QLoRA 与微调决策树",
            "kind": "算子手撕",
            "mins": "45 min",
            "tags": [
              "arena",
              "interview",
              "core",
              "paper"
            ],
            "prereqs": [
              "e-s5",
              "e-s1-r2"
            ],
            "unlocks": [
              "e-s6-l1",
              "e-s6-r1"
            ],
            "mechanism": "LoRA 冻结底座 W_0，在 Attention 与 MLP 线性层引入低秩旁路 ΔW=(α/r)BA（r=8–64），可训参数仅 0.1%–1%，配 4-bit QLoRA 降门槛。单租户静态合并 W'=W_0+(α/r)BA 零额外延迟；多租户用 S-LoRA/Punica 共享底座挂百套适配器。ROI 边界清晰：LoRA 专攻风格、格式、蒸馏与术语，绝不灌入高频变动事实。",
            "formula": "W_{merged} = W_0 + (α / r) · B · A , ΔParams = r · (d_{in} + d_{out})",
            "formulaNote": "A 用 Kaiming 初始化、B 零初始化保证起点等价原模型，静态合并后推理零延迟增量。",
            "masteryChecks": [
              "在手撕 IDE 独立实现 lora-linear 前向、零初始化校验与静态权重合并，并验证合并前后前向输出数值误差 < 1e-5。",
              "对比仅微调 Q/V 与同时覆盖全部 Attention+MLP 线性层在显存增量与指令遵循收益上的实测差异，以及 r 与 α 缩放比配置纪律。",
              "明确多租户动态 LoRA 服务（vLLM Multi-LoRA）在显存占用、批内异构适配器计算融合与前缀缓存兼容上的工程权衡。"
            ],
            "pitfalls": [
              "企图用 500 条公司制度问答做 LoRA 微调来替代 RAG，结果知识更新滞后、模型产生严重灾难性遗忘且通用指令遵循能力全面倒退。",
              "微调数据未做去重、格式清洗与 10%–20% 通用指令回放混训，导致模型上线后丧失基本拒答与多轮对话能力，变成过拟合复读机。"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "手撕 IDE：LoRA 低秩适配层前向计算与零延迟权重合并",
                "href": "#/arena/lora-linear",
                "check": {
                  "type": "arena",
                  "slug": "lora-linear"
                }
              },
              {
                "kind": "面经",
                "title": "iv-24 · LoRA / QLoRA 秩选择、目标层选取与全参微调边界",
                "href": "#/interviews?qid=iv-24",
                "check": {
                  "type": "interview",
                  "id": "iv-24"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：评测方法论与微调决策矩阵（Prompt/RAG/LoRA）",
                "href": "#/tech/eval-finetune-matrix",
                "check": {
                  "type": "tech_visit",
                  "id": "eval-finetune-matrix"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 06",
        "stageTitle": "线上评测体系、工程手撕与一线架构验收",
        "stageGoal": "建立防退化金标回归与分级护栏灰度体系，并通过高频核心算子闭卷手撕与一线大厂推理/Agent 面经盲测完成综合验收。",
        "days": "第 20–24 天",
        "spine": {
          "id": "e-s6",
          "code": "06",
          "title": "生产评测与一线工程验收",
          "sub": "Eval 回归·Guardrails·手撕冲榜",
          "kind": "核心主干",
          "mins": "40 min",
          "tags": [
            "core",
            "interview",
            "arena"
          ],
          "prereqs": [
            "e-s5"
          ],
          "unlocks": [
            "e-s6-l1",
            "e-s6-l2",
            "e-s6-r1",
            "e-s6-r2"
          ],
          "mechanism": "缺乏自动化评测与回滚闸门的 LLM 应用无法持续迭代：提示词润色、量化降比特、模型升级或检索微调都可能在长尾边界静默退化。成熟工程交付将离线金标 CI 门禁、在线低延迟护栏、影子流量与金丝雀灰度组合使用；同时对工程负责人提出双重要求——既能闭卷手撕核心推理算子，又能以量化指标驾驭线上事故与一线大厂深度架构评审。",
          "formula": "生产发布四重红线：私域金标无退化（Δ ≥ −ε）∧ P99 延迟不破 SLO ∧ 安全红队零高危泄漏 ∧ 5%→25%→100% 灰度可一键回滚",
          "formulaNote": "模型换代与 Prompt 变更同等视作线上代码发布，必须经由自动化回归门禁与分阶段流量观测。",
          "masteryChecks": [
            "将 LLM 变更（提示词、模型版本、检索配置、量化开关）全部纳入版本控制与自动化 CI 金标评测，杜绝人工「肉眼看几条」直接发版。",
            "建立「线上坏例抽样 → 脱敏回流金标集 → 修复验证 → 灰度放量」数据飞轮，使评测集随业务演化持续覆盖真实长尾。",
            "对照本阶段四个验收分支，完成离线评测、护栏发布、6 题算子手撕与面经盲测完成相关练习并核验榜单排名。"
          ],
          "pitfalls": [
            "轻信外部公开榜单跑分直接把线上主力模型切换到新版权重，未跑私域回归集，导致结构化输出格式与特定行业术语准确率断崖下跌。",
            "只统计全量均值得分而忽略分桶切片（Slice Metrics），平均值上涨 2% 的背后掩盖了 VIP 高危客诉场景错误率翻倍的严重退化。"
          ],
          "resources": [
            {
              "kind": "节点",
              "title": "技术节点：评测方法论与私域金标集建设",
              "href": "#/tech/eval-finetune-matrix",
              "check": {
                "type": "tech_visit",
                "id": "eval-finetune-matrix"
              }
            },
            {
              "kind": "面经",
              "title": "iv-35 · 模型升级回归评测集建设与灰度发布流水线",
              "href": "#/interviews?qid=iv-35",
              "check": {
                "type": "interview",
                "id": "iv-35"
              }
            },
            {
              "kind": "沙盘",
              "title": "生产排障与选型沙盘总验收：累计通关 ≥ 3 案",
              "href": "#/practice?mode=cases",
              "check": {
                "type": "case_min",
                "count": 3
              }
            }
          ],
          "formulaKind": "decision",
          "checkHints": [
            "关键要点：上线前必过三关：私域金标无显著退化、压测 P99 延迟不破 SLO、安全护栏与越权注入零高危放行。",
            "关键要点：回归集需包含主干用例、线上坏案与边界拒答，并通过影子流量 + 5%→25%→100% 灰度验证后再全量。",
            "关键要点：在生产排障沙盘中至少独立通关 3 案，形成 OOM、长文 TTFT、RAG 幻觉与 TCO 选型的标准排障流程。"
          ]
        },
        "leftBranches": [
          {
            "id": "e-s6-l1",
            "code": "6A",
            "title": "金标回归与裁判偏置校正",
            "sub": "Golden Eval·Judge 去偏置",
            "kind": "评测治理",
            "mins": "40 min",
            "tags": [
              "core",
              "interview"
            ],
            "prereqs": [
              "e-s6",
              "e-s4-r2",
              "e-s5-r2"
            ],
            "unlocks": [
              "e-s6-l2",
              "e-s6-r2"
            ],
            "mechanism": "公开榜单常受数据污染且偏离私域分布。生产评测须沉淀 300–1000 条分层金标集，能用单测与规则判题的坚决不交模型。开放题启用 LLM-as-a-Judge 时，必须校正三大偏置：位置偏置（A/B 正反交换一致判分）、冗长偏置（按事实 Checklist 打分并惩罚废话）与自我偏好（跨家族模型异构评判），并定期抽检对齐人工专家标注，满足 Cohen's κ ≥ 0.75 方可接入 CI。",
            "formula": "κ = (p_o − p_e) / (1 − p_e) ≥ 0.75",
            "formulaNote": "p_o 为自动裁判与人类专家一致率，p_e 为随机期望一致率；κ ≥ 0.75 是自动评判可信底线。",
            "masteryChecks": [
              "为开放式客服或代码审查任务设计带显式锚点（1–5 分制或二元 Checklist）的 Rubric 评分标准，消除裁判打分漂移。",
              "实现成对比较（Pairwise）双向位置交换测试：当正反序结论矛盾时自动判定为平局并送人工复核，量化自身裁判的位置偏置率。",
              "说明公开榜单数据污染的三种检测手段（n-gram 重叠排查、动态时序题集 LiveBench、语义等价改写扰动退化率）。"
            ],
            "pitfalls": [
              "把金标评测集直接混入 SFT 训练集或放进系统 Few-Shot 示例，造成评测分数虚高达 98% 而真实线上流量体验毫无改善。",
              "用未校准的弱模型做 LLM-as-a-Judge 充当线上发布闸门，模型偏爱华丽长篇大论却放行大量隐蔽事实错误。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-29 · 基准数据污染识别与 LLM-as-a-Judge 偏置校正",
                "href": "#/interviews?qid=iv-29",
                "check": {
                  "type": "interview",
                  "id": "iv-29"
                }
              },
              {
                "kind": "面经",
                "title": "iv-35 · 私有黄金评测集（Golden Eval Set）构建与维护纪律",
                "href": "#/interviews?qid=iv-35",
                "check": {
                  "type": "interview",
                  "id": "iv-35"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：评测方法论与防过拟合基准规范",
                "href": "#/tech/eval-finetune-matrix",
                "check": {
                  "type": "tech_visit",
                  "id": "eval-finetune-matrix"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s6-l2",
            "code": "6B",
            "title": "分级护栏与灰度切流发布",
            "sub": "Guardrails·影子流量与回滚闸门",
            "kind": "评测治理",
            "mins": "40 min",
            "tags": [
              "core",
              "interview",
              "case"
            ],
            "prereqs": [
              "e-s6",
              "e-s1-r2",
              "e-s2-r2",
              "e-s3-r2",
              "e-s4-r2",
              "e-s5-l2",
              "e-s5-r1",
              "e-s6-l1"
            ],
            "unlocks": [
              "e-s6-r2"
            ],
            "mechanism": "企业落地须按风险后果划分幻觉容忍度：L1 创意草稿（轻量过滤与异步抽检）、L2 知识问答（强溯源引用与拒答兜底）与 L3 金融/医疗/写操作（确定性规则核验加人工闸门）。在线 Guardrails 附加延迟须压在 50 ms 内：输入侧用正则加轻量分类器拦越狱，输出侧用流式滑动窗并行核查 PII 与忠实度。发布严格执行「金标门禁 → 5% 影子比对 → 1%/10%/50% 灰度」，绑定 P99 TTFT 与拒答异常自动回滚。",
            "formula": "T_{guard} = T_{in} + max(0, T_{out} − T_{stream}) ≤ 50 ms",
            "formulaNote": "输入初筛 T_{in} 常低于 15 ms，输出审核 T_{out} 与流式吐字并行掩盖，确保感知附加延迟不超 50 ms。",
            "masteryChecks": [
              "设计一套支持流式分段检测的在线 Guardrails 架构：处理「前 200 字已推送给前端、第 220 字命中敏感信息」时的截断与撤回兜底协议。",
              "制定完整的模型升级灰度发布 SOP：明确影子流量阶段对比字段、各灰度阶梯观测周期与 4 条触发自动回滚的硬指标阈值。",
              "针对 L3 级金融/医疗问答，组合使用确定性规则引擎、RAG 强引文绑定与高不确定性转人工降级路径，把高危错误暴露率压至可控范围。"
            ],
            "pitfalls": [
              "用另一台 70B 大模型做同步全量输出安全审核，导致每次回答必须等主模型全部生成完毕再二次推理，端到端首字延迟劣化至 5 秒以上。",
              "灰度切流只监控 HTTP 200 成功率与 QPS，忽略拒答率飙升、JSON 解析重试率上升与输出长度异常膨胀等语义级静默故障。"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "iv-34 · 企业级落地幻觉容忍度分级与多层防御护栏设计",
                "href": "#/interviews?qid=iv-34",
                "check": {
                  "type": "interview",
                  "id": "iv-34"
                }
              },
              {
                "kind": "面经",
                "title": "iv-35 · 大模型升级换代时的回归评测与灰度发布流水线",
                "href": "#/interviews?qid=iv-35",
                "check": {
                  "type": "interview",
                  "id": "iv-35"
                }
              },
              {
                "kind": "沙盘",
                "title": "排障沙盘：结合 RAG 幻觉治理案例落地分层护栏",
                "href": "#/practice?mode=cases&case=case-rag-hallucination",
                "check": {
                  "type": "case",
                  "id": "case-rag-hallucination"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "e-s6-r1",
            "code": "6C",
            "title": "工程核心 6 题算子闭卷手撕",
            "sub": "SDPA·GQA·Flash·MLA·LoRA",
            "kind": "算子手撕",
            "mins": "75 min",
            "tags": [
              "arena",
              "core",
              "interview"
            ],
            "prereqs": [
              "e-s6",
              "e-s3-l1",
              "e-s3-r1",
              "e-s5-l1",
              "e-s5-r2"
            ],
            "unlocks": [
              "e-s6-r2"
            ],
            "mechanism": "一线 LLM Infra 面试常将核心算子闭卷编码设为淘汰线。本节点聚焦高频 6 题限时过测：Causal SDPA（√d_k 缩放、FP16 掩码下溢与全屏蔽行防 NaN）、GQA 增量 KV Cache（头广播与双分支对齐）、FlashAttention Online Softmax（分块 m 与 l 重缩放）、MLA 双侧吸收、投机解码无损校验与 LoRA 零延迟合并，确保一次过测。",
            "formula": "m_{new} = max(m, m_{blk}) , l_{new} = e^{m − m_{new}} · l + Σ e^{S_{blk} − m_{new}}",
            "formulaNote": "Online Softmax 递推不变量使 FlashAttention 免去 O(S^2) 显存物化，手撕须先重缩放旧累积项。",
            "masteryChecks": [
              "在脱离提示条件下，60 分钟内于浏览器手撕 IDE 连续一次通过 sdpa-causal、gqa-kv-cache、flash-online-softmax、speculative-verify 全部边界测试。",
              "针对每道手撕算子，能在 90 秒内口述其真实生产 CUDA/Triton 优化延伸点（如 FP32 累加器、Warp 规约、内存合并访存与 KV 物理块间接寻址）。",
              "系统复盘 mla-absorb 与 lora-linear 中的张量广播、矩阵转置与合并精度误差红线，零依赖通过数值对齐校验。"
            ],
            "pitfalls": [
              "Causal SDPA 中直接对 FP16 分数加 −1e9 触发下溢，或未对全屏蔽行置零处理，导致 softmax(−∞/0) 产出全行 NaN 直接挂面。",
              "手撕 FlashAttention Online Softmax 时忘记用旧分母与新分母比值对已累加输出 O_i 做重缩放，造成跨块概率归一化失真。"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "手撕 IDE：缩放点积因果自注意力（Causal SDPA）",
                "href": "#/arena/sdpa-causal",
                "check": {
                  "type": "arena",
                  "slug": "sdpa-causal"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：分组查询注意力 GQA 与增量 KV Cache",
                "href": "#/arena/gqa-kv-cache",
                "check": {
                  "type": "arena",
                  "slug": "gqa-kv-cache"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：FlashAttention 分块 Online Softmax 前向",
                "href": "#/arena/flash-online-softmax",
                "check": {
                  "type": "arena",
                  "slug": "flash-online-softmax"
                }
              },
              {
                "kind": "手撕",
                "title": "手撕 IDE：投机解码（Speculative Decoding）无损拒绝采样校验",
                "href": "#/arena/speculative-verify",
                "check": {
                  "type": "arena",
                  "slug": "speculative-verify"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "e-s6-r2",
            "code": "6D",
            "title": "推理与 Agent 面经冲榜",
            "sub": "大厂 Infra·Agent 架构闭卷冲榜",
            "kind": "面试验收",
            "mins": "60 min",
            "tags": [
              "interview",
              "core"
            ],
            "prereqs": [
              "e-s6",
              "e-s6-l1",
              "e-s6-l2",
              "e-s6-r1"
            ],
            "unlocks": [],
            "mechanism": "完成全树 30 节点的学习验收：从看懂技术文档跃升至高压追问下的白板定量推导与架构拍板。对标一线大厂三面判分维度（Roofline 显存账、高并发引擎排障、RAG/Agent 安全边界与 Eval/TCO 决策），遮挡答案限时 3 分钟盲测核心面经，压测 12 道部署与系统进阶情景题；同步打磨简历量化指标（Goodput、P99 TTFT、Recall@K、幻觉率与单位成本降幅）并完成榜单定级。",
            "formula": "工程赛道结业验真：核心算子手撕 ≥ 4 题 AC · 推理/Agent 高频面经 ≥ 8 题吃透 · 生产排障沙盘 ≥ 2 案与情景压测 ≥ 12 题",
            "formulaNote": "用实操代码、排障决策与高并发定量口算三线验证工程战力，杜绝只背概念不落地的纸面准备。",
            "masteryChecks": [
              "完成「推理部署」与「智能体与评测」双专题 12 道进阶情景题并清零全部错题本薄弱维度。",
              "随机抽取 iv-13 至 iv-36 中 6 道高频面经遮挡答案限时口述，每题完整覆盖「物理原理 + 定量公式 + 生产边界 + 反例取舍」四段式回答。",
              "将自身核心工程项目复盘为含基线指标、瓶颈定位证据、架构改造方案与线上收益的 STAR-Metrics 脚本，登陆榜单验收最终段位。"
            ],
            "pitfalls": [
              "简历只罗列「基于 vLLM / LangGraph 搭建了 RAG 与 Agent 系统」却拿不出 QPS、P99 TTFT、Recall@K 与成本前后对比数据，在二面深挖迅速露馅。",
              "备考阶段沉迷被动刷教程与收藏论文，从未在遮挡参考答案下做限时盲测与手写公式推导，导致真实面试白板环节卡壳失分。"
            ],
            "resources": [
              {
                "kind": "手撕",
                "title": "工程赛道核心算子验收：至少 AC 4 道核心张量算子",
                "href": "#/arena",
                "check": {
                  "type": "arena_min",
                  "count": 4
                }
              },
              {
                "kind": "面经",
                "title": "推理与 Agent 高频面经验收：至少闭卷吃透 8 道真题",
                "href": "#/interviews?role=engineer",
                "check": {
                  "type": "interview_min",
                  "count": 8
                }
              },
              {
                "kind": "沙盘",
                "title": "多步生产排障沙盘验收：累计首答达标 ≥ 2 案",
                "href": "#/practice?mode=cases",
                "check": {
                  "type": "case_min",
                  "count": 2
                }
              },
              {
                "kind": "题库",
                "title": "进阶情景题库：完成推理部署与系统专题共 12 道高压验收题",
                "href": "#/practice?domain=serving",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "serving",
                    "systems"
                  ],
                  "count": 12
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：工程岗高频算子至少 AC 4 题（重点 Causal SDPA、GQA KV Cache、Flash Online Softmax、Top-p Sampling），确保无语法/维度低级失误。",
              "关键要点：遮挡答案口述至少 8 道推理与 Agent 高频面经（如 iv-13..18、iv-25..28），能随口给出 Roofline 脊点、KV 字节与 RRF 公式。",
              "关键要点：在进阶情景题库推理部署与系统专题答对 ≥ 12 题并清零错题本，检验跨模块故障定位迁移能力。"
            ]
          }
        ]
      }
    ]
  },
  "beginner": {
    "trackId": "beginner",
    "treeSubtitle": "通过概念学习与动手实验了解大模型（6 阶段 · 30 个节点）",
    "benchmarkLabel": "零基础 → 独立看懂前沿模型与架构直觉树",
    "stages": [
      {
        "stageNo": "STAGE 01",
        "stageTitle": "文本如何变成概率：分词、自回归与采样直觉",
        "stageGoal": "拆解大模型并非查库或死记硬背的底层逻辑，通过分词拆解、逐词自回归循环与采样沙盒建立可验证的概率心智模型。",
        "days": "第 1–2 天",
        "spine": {
          "id": "b-s1",
          "code": "01",
          "title": "大模型的本质：逐词概率预测",
          "sub": "把语言建模还原为条件概率链式乘积",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "journey"
          ],
          "prereqs": [],
          "unlocks": [
            "b-s1-l1",
            "b-s1-r1",
            "b-s2"
          ],
          "mechanism": "现代大语言模型的核心任务极其单一：给定前文所有词元，计算词表中 5 万至 15 万个候选词元成为下一个词的概率分布，再从中采样出一个词拼回序列末尾，如此往复直到输出停止符。之所以这种看似机械的接龙能涌现编程、翻译与逻辑推理，是因为要在数万亿字的人类文本上压低预测误差，模型必须把语法规律、世界常识与因果结构压缩进数百亿参数之中——压缩精度越高，内部世界模型就越接近真实。",
          "formula": "P(x_1, …, x_T) = Π_{t=1}^{T} P(x_t | x_{<t})",
          "formulaNote": "整段文本的联合概率等于每一步在已知前文条件下预测当前词元概率的连乘，这就是自回归语言建模的数学定义。",
          "masteryChecks": [
            "能否不借助术语表，用一句话解释为什么大模型生成 500 字回答实际上执行了约 500 次独立的前向预测。",
            "能否说明「把下一个词猜得极准」与「学会历史常识、代码语法和逻辑步骤」之间的压缩因果链。",
            "通过第 01 关交互微课中关于自回归预测与概率分布的全部自测题。"
          ],
          "pitfalls": [
            "误以为大模型内部存着一张类似维基百科的检索数据库；实际上知识被有损压缩在权重参数里，回答是逐词概率算出来的，而非查表调取。",
            "误以为模型先在脑中构思完整篇文章再一次性打印；实际上在没有额外思考链时，模型每次前向计算只决定下一个词元的概率。"
          ],
          "resources": [
            {
              "kind": "微课",
              "title": "第 01 关 · 什么是大模型",
              "meta": "7 题交互自测 · 建立逐词预测与概率生成直觉",
              "href": "#/journey?stage=j1",
              "check": {
                "type": "journey",
                "id": "j1"
              }
            },
            {
              "kind": "节点",
              "title": "解码器预训练",
              "meta": "技术原理卡片 · 看清自回归目标如何统一多任务",
              "href": "#/tech/t1",
              "check": {
                "type": "tech_visit",
                "id": "t1"
              }
            },
            {
              "kind": "故事",
              "title": "1-01 预训练奠基：从读书到放出权重",
              "meta": "研发故事集 · 回到 2018 年看 GPT-1 如何跑通语言建模",
              "href": "#/story/1-01",
              "check": {
                "type": "stories_min",
                "count": 1
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：大模型本质是按历史上下文预测下一个词元的概率分布 P(x_t | x_{<t})，本身无记忆状态，每次多轮对话都要把完整历史重新拼接输入。",
            "关键要点：中文在不同词表下膨胀率差异可达 2–3 倍（32K 早期词表拆 UTF-8 字节 vs 150K 现代词表整词切分），直接影响上下文容量与账单。",
            "关键要点：低温度（T→0）趋近确定性贪心适合事实与代码，高温度抬平长尾适合发散创作但显著增加幻觉风险。"
          ]
        },
        "leftBranches": [
          {
            "id": "b-s1-l1",
            "code": "1A",
            "title": "BPE 分词与中英文词元倍率",
            "sub": "字节对合并、词表规模与中文 Token 消耗",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core",
              "lab",
              "arena"
            ],
            "prereqs": [
              "b-s1"
            ],
            "unlocks": [
              "b-s1-l2",
              "b-s1-r2"
            ],
            "mechanism": "模型看不见原始字符，它读的是分词器切出的整数序列。字节对编码（BPE）从 256 个 UTF-8 字节起步，反复合并高频相邻片段，凑出 100K 至 152K 规模的词表。英文平均 1 词元约合 4 字符；早期英文词表处理 1 汉字常耗 1.5–2 词元，而 Qwen 152K 或 Llama 3 128K 等现代词表已把中文压到约 1.5–2 汉字对应 1 词元，直接决定接口计费、窗口容量与数字切分精度。",
            "formula": "N_{tokens} ≈ L_{chars} / r_{vocab}  (r_{zh} ≈ 1.5–2.0)",
            "formulaNote": "文本总词元数约等于字符数除以该语言在词表下的平均压缩率，现代中文词表压缩率通常在 1.5 到 2.0 字每词元。",
            "masteryChecks": [
              "在彩色分词实验室分别输入一段中文公告与一段英文代码，记录两者的字符与词元比值差异。",
              "能解释为什么早期模型经常数错 strawberry 里有几个 r，以及为何 Qwen 等现代词表特意采用单数位切分数字。",
              "能估算 10,000 字中文文档在现代 152K 词表下大致消耗约 5,000–7,000 个输入词元。"
            ],
            "pitfalls": [
              "误把 1 个 Token 等同于 1 个汉字或 1 个英文单词；不同模型词表对中英文、代码缩进与 JSON 符号的切分倍率差异极大。",
              "误以为词表越大永远越好；词表过大会增加输入和输出嵌入层的参数显存，也会使低频子词训练不充分。"
            ],
            "resources": [
              {
                "kind": "实验",
                "title": "彩色分词实验室",
                "meta": "动手对比中文、英文、数字与代码的实时词元切分",
                "href": "#/labs?tab=tokenizer",
                "check": {
                  "type": "lab",
                  "id": "tokenizer"
                }
              },
              {
                "kind": "故事",
                "title": "6-04 Qwen 词表、长窗口与开放权重",
                "meta": "研发故事集 · 看 152K 词表与单数位切分如何改善中文效率",
                "href": "#/story/6-04",
                "check": {
                  "type": "stories_min",
                  "count": 1
                }
              },
              {
                "kind": "手撕",
                "title": "进阶彩蛋：BPE 贪心合并编码器",
                "meta": "浏览器靶场 · 可选体验字节对合并的 20 行核心逻辑",
                "href": "#/arena/bpe-merge",
                "check": {
                  "type": "arena",
                  "slug": "bpe-merge"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s1-l2",
            "code": "1B",
            "title": "上下文窗口与无状态推理循环",
            "sub": "每轮对话重读全量历史与窗口截断边界",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core",
              "journey"
            ],
            "prereqs": [
              "b-s1-l1"
            ],
            "unlocks": [],
            "mechanism": "大语言模型本身是严格无状态的函数：模型权重在推理期完全冻结，所谓多轮记忆，其实是客户端每次发请求时，把系统提示词、历史提问与历史回答打包拼接成一条更长的词元序列重新送入模型。这条序列受限于上下文窗口上限（从早期的 4K 扩展到现代的 128K 乃至 1M 词元）。生成阶段每吐出 1 个新词，就拼在末尾进入下一步计算，直到命中结束符或触顶截断；任何被挤出窗口的早期信息对模型而言等同于消失。",
            "formula": "x_{t+1} ~ P(· | x_1, …, x_t),   t ≤ L_{ctx}",
            "formulaNote": "第 t+1 个词元基于窗口内全部历史词元采样得到，一旦总长度超过上下文上限，窗口外内容不再参与计算。",
            "masteryChecks": [
              "能解释为什么你在第 20 轮对话里纠正模型后，新开一个空白会话模型又会犯同样错误。",
              "能分清「最大上下文窗口（输入+输出总上限）」与「单次最大输出长度」这两个常被混淆的规格指标。",
              "能说明为什么多轮长对话的接口输入账单会按近似平方级累积增长（每轮都要重传历史记录）。"
            ],
            "pitfalls": [
              "误以为和模型聊天越多，模型权重就会把你的偏好永久学进去；普通对话不会改动任何参数，只是靠拼接历史维持当前窗口记忆。",
              "误以为标称 128K 窗口就能对第 6 万字里的细节保持与开头同等精度；超长序列往往出现中间信息遗忘现象。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 01 关 · 什么是大模型",
                "meta": "交互微课 · 巩固无状态前向循环与上下文窗口直觉",
                "href": "#/journey?stage=j1",
                "check": {
                  "type": "journey",
                  "id": "j1"
                }
              },
              {
                "kind": "节点",
                "title": "长上下文",
                "meta": "技术节点 · 理解上下文窗口从 4K 迈向 1M 的核心约束",
                "href": "#/tech/long-context",
                "check": {
                  "type": "tech_visit",
                  "id": "long-context"
                }
              },
              {
                "kind": "实验",
                "title": "彩色分词实验室",
                "meta": "实测多轮对话文本打包后的真实词元长度占用",
                "href": "#/labs?tab=tokenizer",
                "check": {
                  "type": "lab",
                  "id": "tokenizer"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "b-s1-r1",
            "code": "1C",
            "title": "温度与 Top-p 采样规律",
            "sub": "同一组打分如何切出严谨问答与创意写作",
            "kind": "动手实验",
            "mins": "20 min",
            "tags": [
              "core",
              "lab",
              "arena"
            ],
            "prereqs": [
              "b-s1"
            ],
            "unlocks": [
              "b-s1-r2"
            ],
            "mechanism": "神经网络输出层先为词表中每个词元打出原始分数（Logits），再经 Softmax 归一化成总和为 1 的概率分布。温度系数 τ 在归一化前缩放原始分数：τ 趋近 0 会放大第一名优势，逼近确定性的贪心解码，适合代码生成与结构化抽取；τ 大于 1 会拉平头部与尾部的差距，增加表达多样性却也显著抬高胡说八道的风险。核采样 Top-p（如 p = 0.9）则按概率从高到低累计，只保留累计和刚达 p 的最小候选集，果断砍掉长尾噪声词。",
            "formula": "p_i = exp(z_i / τ) / ∑_{j=1}^{V} exp(z_j / τ)",
            "formulaNote": "原始打分 z_i 先除以温度 τ 再做指数归一化；τ 越小最高分越占优，τ 越大分布越平坦。",
            "masteryChecks": [
              "在采样分布实验室将温度从 0.2 调到 1.4，观察头部候选词概率占比如何塌缩、长尾词如何获得被抽中机会。",
              "能解释为什么信息抽取或写 SQL 通常设低温度（0–0.2），而头脑风暴文案常设高温度并配合 Top-p = 0.9。",
              "能说明 Top-p 相比固定 Top-k 的核心优势：候选池大小会随语境确定性自动伸缩。"
            ],
            "pitfalls": [
              "误以为把温度调到 0 就能完全消除模型幻觉；温度为 0 只保证每次稳定选出概率最高的词，若模型本身记错了事实，它仍会稳定输出错误答案。",
              "误以为同时把 Temperature 和 Top-p 都大幅压低能叠加变聪明；过度截断常导致生成陷入重复循环。"
            ],
            "resources": [
              {
                "kind": "实验",
                "title": "采样分布实验室",
                "meta": "交互沙盒 · 实时拖动温度、Top-k 与 Top-p 观察概率柱状图变化",
                "href": "#/labs?tab=sampling",
                "check": {
                  "type": "lab",
                  "id": "sampling"
                }
              },
              {
                "kind": "词典",
                "title": "32 术语双语词典",
                "meta": "核对 Logits、Softmax、Temperature 与核采样精确定义",
                "href": "#/reference?tab=glossary",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              },
              {
                "kind": "手撕",
                "title": "进阶彩蛋：温度缩放与 Top-p 过滤",
                "meta": "浏览器靶场 · 可选查看采样分布重整的简洁代码实现",
                "href": "#/arena/topp-topk-sampling",
                "check": {
                  "type": "arena",
                  "slug": "topp-topk-sampling"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s1-r2",
            "code": "1D",
            "title": "第 01 关通关与双实验实操",
            "sub": "用分词与采样双沙盒亲手验真概率生成直觉",
            "kind": "动手实验",
            "mins": "25 min",
            "tags": [
              "journey",
              "lab"
            ],
            "prereqs": [
              "b-s1-l1",
              "b-s1-r1"
            ],
            "unlocks": [],
            "mechanism": "检验概念是否真正内化的唯一标准是能否在实验沙盒里提前预测现象。请串联本阶段两大实验室与第 01 关微课：先在分词实验室对比同一语义在中英文与 JSON 结构下的词元膨胀率，体会接口计费的底层账本；再在采样实验室对比高确定性语境（如固定搭配）与高熵开放语境（如故事开头）在相同 Top-p 下的候选词数量变化。最后独立通关第 01 关 7 题，确保进入 Transformer 架构前零概念悬空。",
            "formula": "H(p) = − ∑_{i=1}^{V} p_i · log_2(p_i)",
            "formulaNote": "信息熵 H(p) 衡量下一步预测的不确定度：语境越确定熵越低，候选项越分散熵越高。",
            "masteryChecks": [
              "独立通关第 01 关《什么是大模型》并复盘每一道犹豫过的选项。",
              "完成分词实验室与采样实验室两项互动操作，能口头复述「文本 → 词元 ID → Logits → 温度缩放 → 采样拼回」五步流程。",
              "给出一句固定成语前半段与一句开放小说开头，能预判哪一个分布的信息熵更低、Top-p 保留的词更少。"
            ],
            "pitfalls": [
              "只刷完文字解释却跳过实验室拖动参数；缺乏对分布形态的视觉直觉，后续调接口参数时仍只能盲试。",
              "把信息熵高当成模型能力差；在开放创作语境下，合理的高熵恰恰说明模型捕捉到了多种自然续写可能。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 01 关 · 什么是大模型",
                "meta": "阶段验收 · 通关 7 题交互微课点亮起点徽章",
                "href": "#/journey?stage=j1",
                "check": {
                  "type": "journey",
                  "id": "j1"
                }
              },
              {
                "kind": "实验",
                "title": "彩色分词实验室",
                "meta": "实操对比中英文、标点与代码片段的词元切分",
                "href": "#/labs?tab=tokenizer",
                "check": {
                  "type": "lab",
                  "id": "tokenizer"
                }
              },
              {
                "kind": "实验",
                "title": "采样分布实验室",
                "meta": "实操对比确定性语境与发散语境的采样截断效果",
                "href": "#/labs?tab=sampling",
                "check": {
                  "type": "lab",
                  "id": "sampling"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 02",
        "stageTitle": "Transformer 心脏：自注意力、掩码与位置直觉",
        "stageGoal": "跳过繁琐矩阵微分，吃透并行自注意力为何淘汰循环网络、Q/K/V 如何按需检索信息、因果掩码如何防泄题，以及词序如何靠旋转位置编码保留。",
        "days": "第 3–4 天",
        "spine": {
          "id": "b-s2",
          "code": "02",
          "title": "自注意力并行架构直觉",
          "sub": "为何 Transformer 淘汰顺序循环网络",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "journey",
            "paper"
          ],
          "prereqs": [
            "b-s1"
          ],
          "unlocks": [
            "b-s2-l1",
            "b-s2-r1",
            "b-s3"
          ],
          "mechanism": "2017 年之前，循环网络（RNN/LSTM）只能按时间步串行读句：算第 100 词必须等待前 99 步，既无法吃满 GPU 数千并行核心，又常把句首信息挤丢在固定隐藏状态里。Transformer 以自注意力打破串行链，让任意两词以 O(1) 步直接互连，训练时整句并行计算，从而打开万亿词元预训练的算力通道；其代价是标准注意力的两两配对开销随序列长度呈 O(T^2) 增长。",
          "formula": "Path_{RNN} = O(T)  →  Path_{Attn} = O(1),   Cost = O(T^2)",
          "formulaNote": "自注意力把长距离依赖传递步数从序列长度 T 降到一步直达，同时把两两比较计算量变为长度平方级。",
          "masteryChecks": [
            "能从「GPU 并行训练效率」与「长距离信息直达」两个维度讲清 Transformer 胜过 RNN 的根本原因。",
            "能说明当文本长度 T 从 4K 翻 4 倍到 16K 时，标准自注意力的两两配对计算量为何暴增约 16 倍。",
            "理解训练时所有词元可并行前向，但推理生成新词时仍需受限于逐词自回归循环。"
          ],
          "pitfalls": [
            "误以为 Transformer 在推理生成回答时也能一次性并行吐出整段文字；并行性主要体现在训练阶段与首字预填充阶段，生成仍是一个词接一个词。",
            "误以为长距离依赖只是语法细节；一旦架构放开 GPU 并行上限，更大规模的预训练才在工程和时间成本上变得可行。"
          ],
          "resources": [
            {
              "kind": "微课",
              "title": "第 02 关 · Transformer 与注意力",
              "meta": "8 题交互自测 · 无公式看懂并行阅读整段的机制",
              "href": "#/journey?stage=j2",
              "check": {
                "type": "journey",
                "id": "j2"
              }
            },
            {
              "kind": "节点",
              "title": "Transformer 架构",
              "meta": "技术节点 · 含矢量架构图与核心模块拆解",
              "href": "#/tech/transformer",
              "check": {
                "type": "tech_visit",
                "id": "transformer"
              }
            },
            {
              "kind": "论文",
              "title": "必读论文：Attention Is All You Need",
              "meta": "文献词典 · 勾选奠基论文，建立 2017 架构原点坐标",
              "href": "#/reference?tab=papers",
              "check": {
                "type": "papers_min",
                "count": 1
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：RNN 必须逐词串行传隐状态（路径 O(T) 难并行），Transformer 自注意力让任意两词一步直连（路径 O(1) 可全句并行），代价是两两打分呈 O(T^2)。",
            "关键要点：Q 是“我想查什么”，K 是“我手里有什么标签”，V 是“实际内容”；Q·K 匹配度经 Softmax 归一化后对 V 加权汇总。",
            "关键要点：因果掩码把上三角未来位置置 −∞，确保预测第 t 词时严禁偷看 t 之后的未来词元，保证训练与推理一致。"
          ]
        },
        "leftBranches": [
          {
            "id": "b-s2-l1",
            "code": "2A",
            "title": "Q·K·V 动态信息检索直觉",
            "sub": "把自注意力看成全句词元互相提问与加权汇总",
            "kind": "直觉原理",
            "mins": "25 min",
            "tags": [
              "core",
              "lab"
            ],
            "prereqs": [
              "b-s2"
            ],
            "unlocks": [
              "b-s2-l2"
            ],
            "mechanism": "读到「动物没过马路，因为它太累了」，自注意力通过三组投影自动完成指代匹配：每个词元同时生成 Query（我要查什么）、Key（我的检索标签）与 Value（匹配后递出的语义内容）。当前词的 Q 与全句的 K 做点积并除以 √d_k 防止梯度饱和，经 Softmax 归一成权重后再对所有 V 加权汇总。多头机制并行开设 8 至 128 组子空间，让不同头分别追踪代词指代、句法结构与固定搭配。",
            "formula": "Attn(Q, K, V) = Softmax(Q · K^⊤ / √d_k) · V",
            "formulaNote": "用查询 Q 与键 K 的相似度除以维度平方根并归一化成权重，再按权重把所有值 V 混合为新的上下文表示。",
            "masteryChecks": [
              "用「图书馆查资料」或「代词找先行词」的直觉，分别准确说出 Q、K、V 各自代表的角色。",
              "能解释为什么点积之后必须除以 √d_k，以及不除会导致概率权重过度尖锐、训练难以更新的问题。",
              "能说明为什么需要多头注意力（Multi-Head），而不是只用 1 个超大维度的单头。"
            ],
            "pitfalls": [
              "误以为 Q、K、V 权重表是固定写死的词典相似度；实际上注意力权重会根据当前整句话的语境动态实时重算，同一个「苹果」在不同句子里关注完全不同的上下文。",
              "误以为注意力的输出就是最终预测词；每个注意力层只是刷新词元的上下文语义向量，经过数十层交替提炼后才在顶层映射到词表概率。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "Transformer 架构",
                "meta": "技术节点 · 结合矢量图厘清 Q/K/V 与多头拼接流程",
                "href": "#/tech/transformer",
                "check": {
                  "type": "tech_visit",
                  "id": "transformer"
                }
              },
              {
                "kind": "实验",
                "title": "注意力压缩实验室",
                "meta": "动手调节注意力头数与维度，观察多头结构开销",
                "href": "#/labs?tab=attention",
                "check": {
                  "type": "lab",
                  "id": "attention"
                }
              },
              {
                "kind": "手撕",
                "title": "进阶彩蛋：缩放点积因果自注意力",
                "meta": "浏览器靶场 · 可选查看 Q·K^T 缩放与 Softmax 稳定代码",
                "href": "#/arena/sdpa-causal",
                "check": {
                  "type": "arena",
                  "slug": "sdpa-causal"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s2-l2",
            "code": "2B",
            "title": "因果掩码与防偷看未来机制",
            "sub": "训练并行算全句却严格锁死右向信息泄漏",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core",
              "journey",
              "arena"
            ],
            "prereqs": [
              "b-s2-l1"
            ],
            "unlocks": [
              "b-s2-r2"
            ],
            "mechanism": "训练时为了跑满 GPU 并行算力，整句数千词元会同时送入网络。若不加隔离，第 5 词就能直接偷看第 6 词答案，预测下一词立刻退化成抄写，推理时无未来词可看便会崩溃。解码器在 Softmax 前叠加下三角因果掩码：凡右侧未来位置（j > i），匹配分数统统加上 −∞，经指数运算后权重精确归零。于是单次前向就能无泄漏地并行算完 T 个位置的真实预测损失。",
            "formula": "M_{i,j} = 0  (j ≤ i),   M_{i,j} = −∞  (j > i)",
            "formulaNote": "掩码矩阵保留当前与历史位置分数不变，把所有未来位置置为负无穷，使 Softmax 后未来词权重精确归零。",
            "masteryChecks": [
              "能解释为什么是先加 −∞ 再做 Softmax，而不是把未来分数直接乘以 0（提示：exp(0) = 1 仍会分走权重）。",
              "能区分 GPT 这类仅解码器（因果掩码，只看左侧）与早期 BERT 编码器（双向可见，适合填空分类）的适用边界。",
              "能说明为什么一句包含 T 个词元的训练样本，实际上一次并行提供了 T − 1 组有效的下一词监督信号。"
            ],
            "pitfalls": [
              "误以为把注意力分数矩阵右上角设成 0 就能遮住未来词；在 Softmax 里分数 0 对应权重 e^0 = 1，反而会严重泄题，必须设为极小负数或 −∞。",
              "误以为因果掩码只在推理时启用；实际上推理生成时本来就没有未来词，因果掩码恰恰是并行训练与首字预填充阶段必不可少的隔离墙。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 02 关 · Transformer 与注意力",
                "meta": "交互微课 · 通过图解掌握下三角因果掩码直觉",
                "href": "#/journey?stage=j2",
                "check": {
                  "type": "journey",
                  "id": "j2"
                }
              },
              {
                "kind": "节点",
                "title": "解码器预训练",
                "meta": "技术节点 · 对比单向因果解码器与编码器-解码器路线",
                "href": "#/tech/t1",
                "check": {
                  "type": "tech_visit",
                  "id": "t1"
                }
              },
              {
                "kind": "手撕",
                "title": "进阶彩蛋：因果掩码实现细节",
                "meta": "浏览器靶场 · 可选体验用 −1e9 / −inf 屏蔽上三角的代码",
                "href": "#/arena/sdpa-causal",
                "check": {
                  "type": "arena",
                  "slug": "sdpa-causal"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "b-s2-r1",
            "code": "2C",
            "title": "位置编码：词序如何不丢失",
            "sub": "从绝对位置相加到 RoPE 旋转相对距离直觉",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core"
            ],
            "prereqs": [
              "b-s2"
            ],
            "unlocks": [
              "b-s2-r2"
            ],
            "mechanism": "纯自注意力是对称集合运算：若不注入序号，「猫追老鼠」与「老鼠追猫」包含完全相同的词元，模型根本分不清语序。早期架构将正弦波直接加到词嵌入标记绝对位置，但超出训练长度后外推急剧退化。现代 Llama、Qwen 与 DeepSeek 普遍采用旋转位置编码（RoPE）：按位置 m 将 Q、K 向量旋转对应角度，使两词点积只取决于相对距离 (m − n)，既锁死词序，又为长上下文外推打下几何基础。",
            "formula": "⟨RoPE(q, m), RoPE(k, n)⟩ = f(q, k, m − n)",
            "formulaNote": "经过旋转位置编码后的 Q 与 K 点积结果只依赖两词的相对距离 m − n，让模型直接感知词与词隔了多远。",
            "masteryChecks": [
              "能用反例（如「A 借给 B 钱」与「B 借给 A 钱」）解释为什么无位置编码的自注意力对语序盲视。",
              "能讲清绝对位置编码与 RoPE 相对位置直觉的核心差别：后者把「你在第几格」转化成「我们相距几格」。",
              "能说出为什么把上下文从 4K 扩到 128K 时，工程师常需调整 RoPE 的旋转基频（如增大 rope_theta 或采用 YaRN）。"
            ],
            "pitfalls": [
              "误以为 Transformer 天然像人类阅读那样自带从左到右的顺序感；没有位置编码和因果掩码，它只是一个无序词袋匹配器。",
              "误以为加了 RoPE 就能零代价把 4K 模型直接喂进 1M 文本；未见过的超大旋转角度仍会导致注意力失焦，仍需配合基频缩放与长文继续训练。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "长上下文",
                "meta": "技术节点 · 看懂 RoPE、NTK/YaRN 与上下文窗口扩展",
                "href": "#/tech/long-context",
                "check": {
                  "type": "tech_visit",
                  "id": "long-context"
                }
              },
              {
                "kind": "节点",
                "title": "Transformer 架构",
                "meta": "技术节点 · 对照位置编码在嵌入层与注意力层的注入位置",
                "href": "#/tech/transformer",
                "check": {
                  "type": "tech_visit",
                  "id": "transformer"
                }
              },
              {
                "kind": "词典",
                "title": "32 术语双语词典",
                "meta": "定位 RoPE 与上下文外推核心双语词条",
                "href": "#/reference?tab=glossary",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s2-r2",
            "code": "2D",
            "title": "第 02 关与术语表定锚",
            "sub": "串联残差前馈块、通关微课并在词典建立坐标",
            "kind": "动手实验",
            "mins": "25 min",
            "tags": [
              "journey",
              "lab",
              "paper"
            ],
            "prereqs": [
              "b-s2-l2",
              "b-s2-r1"
            ],
            "unlocks": [],
            "mechanism": "一个完整的 Transformer 层并不只有注意力：自注意力负责在词元之间搬运和汇总上下文，紧随其后的前馈网络（FFN，通常占稠密模型约三分之二的参数量）则对每个词元独立做非线性加工，大量事实记忆正沉淀在这里；层间依靠残差连接（把输入直接加回输出）与 RMSNorm 归一化防止百层深网梯度消失。请通关第 02 关 8 题，进入注意力实验室直观感受多头开销，并在 32 条双语术语词典完成高频术语定锚。",
            "formula": "h_{l+1} = h_l + Attn(Norm(h_l)) + FFN(Norm(h_l′))",
            "formulaNote": "每一层由归一化、注意力跨词汇总、前馈独立加工与残差直连叠加构成，现代旗舰模型将此积木堆叠 32 至 128 层。",
            "masteryChecks": [
              "独立通关第 02 关《Transformer 与注意力》全部 8 题，正确率达到通关要求。",
              "能清晰区分同一层里 Attention（跨词信息通信）与 FFN（单位置非线性计算与知识存储）的分工。",
              "在 32 术语双语词典中独立识别 Token、Attention、Causal Mask、RoPE、FFN 与 RMSNorm 的中英文含义。"
            ],
            "pitfalls": [
              "误以为大模型几乎全部参数都在自注意力层里；实际上在标准稠密 Transformer 中，前馈网络（FFN）往往占据了三分之二以上的参数体积。",
              "忽视残差连接的作用；若缺少把浅层特征直接保送往深层的高速公路，几十层网络根本无法稳定训练。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 02 关 · Transformer 与注意力",
                "meta": "阶段验收 · 完成 8 题核心架构自测",
                "href": "#/journey?stage=j2",
                "check": {
                  "type": "journey",
                  "id": "j2"
                }
              },
              {
                "kind": "词典",
                "title": "32 术语双语词典",
                "meta": "核心定锚 · 建立阅读英文模型博客的术语坐标系",
                "href": "#/reference?tab=glossary",
                "check": {
                  "type": "route_visit",
                  "id": "reference"
                }
              },
              {
                "kind": "实验",
                "title": "注意力压缩实验室",
                "meta": "可视化对比不同注意力变体的计算与缓存形态",
                "href": "#/labs?tab=attention",
                "check": {
                  "type": "lab",
                  "id": "attention"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 03",
        "stageTitle": "从小模型到涌现：预训练规模定律与上下文学习",
        "stageGoal": "看清「大力出奇迹」背后的可预测幂律算账、参数与语料配比的 Chinchilla 转向，以及模型为何无需改权重就能靠提示完成新任务。",
        "days": "第 5–6 天",
        "spine": {
          "id": "b-s3",
          "code": "03",
          "title": "预训练与规模定律算力三角",
          "sub": "参数 N、语料 D 与算力 C 的可预测幂律",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "journey",
            "paper"
          ],
          "prereqs": [
            "b-s2"
          ],
          "unlocks": [
            "b-s3-l1",
            "b-s3-r1",
            "b-s4"
          ],
          "mechanism": "预训练把清洗去重后的万亿级网页、书籍与代码送入网络，靠单一的下一词交叉熵损失迭代更新全部权重。2020 年规模定律揭示：横跨六个以上数量级，验证损失随参数量 N、语料量 D 与总算力 C 呈平滑幂律下降，稠密训练总算力可粗算为 C ≈ 6·N·D（每参数每词元约 2 次前向加 4 次反向运算）。研发团队借此用低成本小实验精准外推上亿美元旗舰训练的收敛水准。",
          "formula": "C ≈ 6 · N · D,   L(C) ≈ (C_0 / C)^{α_C}",
          "formulaNote": "稠密预训练总浮点运算量约等于 6 乘以参数量再乘以训练词元数，验证损失随算力按平滑幂律持续下降。",
          "masteryChecks": [
            "能用 6·N·D 粗略估算一个 10B 参数模型在 1T 词元上预训练大约需要 6×10^22 FLOPs 的计算量。",
            "能解释为什么规模定律让大模型研发从「盲目试错炼丹」变成了「可外推预算的精密工程」。",
            "通过第 03 关微课，厘清「训练损失平滑下降」与「下游评测分数看似突然跃升」之间的关系。"
          ],
          "pitfalls": [
            "误以为预训练需要人工给数万亿文本逐条标注标准答案；预训练属于自监督学习，文本自身的下一个词就是天然免费标签。",
            "把「规模越大越强」误解成「无脑堆脏数据也有效」；重复网页与低质垃圾语料会迅速拖垮幂律斜率，高质量清洗与代码配比同等决定上限。"
          ],
          "resources": [
            {
              "kind": "微课",
              "title": "第 03 关 · 预训练与规模定律",
              "meta": "7 题交互自测 · 吃透参数、语料与算力三角关系",
              "href": "#/journey?stage=j3",
              "check": {
                "type": "journey",
                "id": "j3"
              }
            },
            {
              "kind": "节点",
              "title": "规模定律",
              "meta": "技术节点 · 对比 Kaplan 2020 与 Chinchilla 2022 两条曲线",
              "href": "#/tech/t3",
              "check": {
                "type": "tech_visit",
                "id": "t3"
              }
            },
            {
              "kind": "故事",
              "title": "1-02 规模化与少样本：把任务写进上下文",
              "meta": "研发故事集 · 还原 2020 年双对数标尺与 GPT-3 豪赌现场",
              "href": "#/story/1-02",
              "check": {
                "type": "stories_min",
                "count": 2
              }
            }
          ],
          "formulaKind": "math"
        },
        "leftBranches": [
          {
            "id": "b-s3-l1",
            "code": "3A",
            "title": "数据与参数的配比转向",
            "sub": "从 Chinchilla 20× 配比到过训练",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core",
              "paper"
            ],
            "prereqs": [
              "b-s3"
            ],
            "unlocks": [
              "b-s3-l2"
            ],
            "mechanism": "早期 GPT-3（175B）只读 3,000 亿词元，每参数仅分到 1.7 词元，严重吃不饱。2022 年 Chinchilla 证明固定训练算力下最优配比约为每参数 20 词元（70B 读 1.4T 胜过 280B 的 Gopher）。此后行业因长期推理成本转向「过训练」：Llama 3 8B 喂进 15T 词元（约 1,875×），主动多花一次训练算力，换取未来亿次低成本推理。",
            "formula": "D_{Chinchilla} ≈ 20 · N   vs   D_{Llama3-8B} ≈ 1,875 · N",
            "formulaNote": "训练算力最优线约为参数量的 20 倍词元，但为了压低上线后的长期推理成本，现代小模型会大幅超量喂数据。",
            "masteryChecks": [
              "能解释为什么 70B 参数却读满 1.4T 词元的模型，反而在能力上胜过参数大 4 倍但数据不足的 280B 模型。",
              "能说明「训练最优（Chinchilla）」与「推理最优（Llama 3 / Qwen 小模型过训练）」在商业算账上的核心区别。",
              "在文献词典中勾选至少 2 篇奠基或规模定律核心论文，建立原始出处坐标。"
            ],
            "pitfalls": [
              "选模型时只看参数量大小，误以为 2021 年的 175B 模型必然强于 2025 年过训练的 8B–32B 模型；数据规模、质量与架构演进早已改写同尺寸上限。",
              "误以为 Chinchilla 定律已经过时失效；它精确刻画的是「单次训练算力最优」，现代过训练只是主动多花一次训练电费，去换未来数亿次调用的推理省钱。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "规模定律",
                "meta": "技术节点 · 梳理算力最优线向推理最优线偏移的全过程",
                "href": "#/tech/t3",
                "check": {
                  "type": "tech_visit",
                  "id": "t3"
                }
              },
              {
                "kind": "论文",
                "title": "必读论文：Scaling Laws 与 Chinchilla",
                "meta": "文献词典 · 勾选至少 2 篇必读论文收进个人书签",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 2
                }
              },
              {
                "kind": "微课",
                "title": "第 03 关 · 预训练与规模定律",
                "meta": "交互微课 · 通过情景题检验参数与数据配比直觉",
                "href": "#/journey?stage=j3",
                "check": {
                  "type": "journey",
                  "id": "j3"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s3-l2",
            "code": "3B",
            "title": "上下文学习与提示能力边界",
            "sub": "冻结全部权重，只靠几个示例激活任务模式",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core",
              "journey"
            ],
            "prereqs": [
              "b-s3-l1"
            ],
            "unlocks": [
              "b-s4"
            ],
            "mechanism": "当预训练规模跨过百亿门槛后，GPT-3 展现出惊人的上下文学习能力（ICL）：无需改动模型里的任何一个参数、也不做梯度更新，只需在提问前贴上 3 到 5 组「输入 → 输出」示例，模型就能借由自注意力把新问题与示例对齐，当场学会情感分类、字段抽取或风格改写。这种把任务指令直接写进文本的范式催生了提示工程，但它也有清晰边界：每次调用都重复消耗输入词元、无法凭空补齐训练截止后的私有事实，且对指令冲突与措辞漂移仍较敏感。",
            "formula": "ŷ = argmax_y P_θ(y | d_1, …, d_k, x),   Δθ = 0",
            "formulaNote": "在权重 θ 保持零更新（Δθ = 0）的前提下，仅凭前缀中 k 个示范样本 d_1…d_k 引导模型对新输入 x 产出目标输出。",
            "masteryChecks": [
              "能准确区分零样本提示（Zero-shot）、少样本上下文学习（Few-shot ICL）与参数微调（Fine-tuning）的本质差异。",
              "能列举至少 2 条上下文学习无能为力或性价比过低、必须引入检索或微调的真实场景边界。",
              "独立通关第 04 关《提示与上下文学习》交互微课。"
            ],
            "pitfalls": [
              "误以为「上下文学习」真的像微调那样更新了神经网络权重；它完全发生在单次前向推理的注意力计算里，请求结束即消散。",
              "迷信存在一套「神奇万能咒语」能凭空突破模型智商上限；提示只能激发与校准模型权重里已有的潜在能力，无法无中生有。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 04 关 · 提示与上下文学习",
                "meta": "交互微课 · 理解不改参数、只改提示的底层机理与边界",
                "href": "#/journey?stage=j4",
                "check": {
                  "type": "journey",
                  "id": "j4"
                }
              },
              {
                "kind": "节点",
                "title": "少样本上下文学习",
                "meta": "技术节点 · 深入理解 Few-shot 范式如何终结一任务一模型时代",
                "href": "#/tech/t4",
                "check": {
                  "type": "tech_visit",
                  "id": "t4"
                }
              },
              {
                "kind": "故事",
                "title": "1-02 规模化与少样本：把任务写进上下文",
                "meta": "研发故事集 · 看清 GPT-3 少样本发现与数据去重漏洞教训",
                "href": "#/story/1-02",
                "check": {
                  "type": "stories_min",
                  "count": 2
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "b-s3-r1",
            "code": "3C",
            "title": "全球七厂坐标系与代际脉络",
            "sub": "俯瞰 2018–2026 七家核心机构路线分叉",
            "kind": "研发史观",
            "mins": "20 min",
            "tags": [
              "story",
              "core"
            ],
            "prereqs": [
              "b-s3"
            ],
            "unlocks": [
              "b-s3-r2"
            ],
            "mechanism": "现代大模型是 2018–2026 年七大机构路线分叉的结果：Google 奠定 Transformer 与超长上下文原生多模态；OpenAI 率先押注解码器规模化、RLHF 与推理扩展；Anthropic 深耕宪法对齐与长程编码；Meta 以 Llama 引爆开放权重生态；DeepSeek 凭 MLA 与细粒度 MoE 击穿成本曲线；Qwen 则以多语种全尺寸开放权重覆盖端云两端。建立历史坐标，才能看清新品背后的代际定位。",
            "formula": "大模型八年四代演进心智图：预训练续写基座（Base）→ 指令对话助手（Chat）→ 图文音原生多模态 → 测试时慢思考推理（Reasoning）",
            "formulaNote": "理解四代演进坐标后，读任何新模型发布都能迅速定位它是在扩底座、换交互模态，还是增加思考算力。",
            "masteryChecks": [
              "漫游全球探索地图，能说出至少 5 家核心厂商各自最具代表性的技术押注方向。",
              "在型号图鉴中任选两款不同代际的代表型号，能读懂参数量、上下文长度与开放轨道三项基础档案字段。",
              "能辨别「同一代架构换壳刷分」与「真正重要的方法变化（如对齐、多模态、慢思考）」的差别。"
            ],
            "pitfalls": [
              "只盯最近一周的新闻热搜，误以为某家新发模型凭空发明了所有技术；几乎每项前沿突破都站在前面五到八年的公开论文接力棒上。",
              "把不同定位的模型（如主打低延迟的轻量 Flash 版与主打难题攻关的慢思考旗舰版）放在同一把尺子下做无意义对比。"
            ],
            "resources": [
              {
                "kind": "地图",
                "title": "全球探索地图中枢",
                "meta": "五分钟俯瞰全球七厂坐标与 2018–2026 八个演进时代",
                "href": "#/globe",
                "check": {
                  "type": "route_visit",
                  "id": "globe"
                }
              },
              {
                "kind": "图鉴",
                "title": "全站型号档案图鉴",
                "meta": "浏览全站 154 模型架构库与 161 精编型号档案，熟悉参数与上下文标注口径",
                "href": "#/kb",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              },
              {
                "kind": "微课",
                "title": "第 03 关 · 预训练与规模定律",
                "meta": "交互微课 · 结合代际时间线复盘规模化转折点",
                "href": "#/journey?stage=j3",
                "check": {
                  "type": "journey",
                  "id": "j3"
                }
              }
            ],
            "formulaKind": "mentalModel"
          },
          {
            "id": "b-s3-r2",
            "code": "3D",
            "title": "预训练奠基：GPT 演进史",
            "sub": "从 1.17 亿读书实验到 175B 少样本涌现",
            "kind": "研发史观",
            "mins": "25 min",
            "tags": [
              "story",
              "journey"
            ],
            "prereqs": [
              "b-s3-r1"
            ],
            "unlocks": [],
            "mechanism": "回到 2018–2020 年一手研发史，更能看清大模型基因：2018 年 GPT-1 仅用 1.17 亿参数和 7,000 余本未出版书籍，跑通统一解码器预训练并刷新 12 项任务中的 9 项；2019 年 GPT-2 扩到 15 亿参数展现零样本迁移，并引发首次权重分阶段开放争议；2020 年 GPT-3 跃至 175B 与 3,000 亿词元，跑通免梯度少样本学习，也坦白了去重漏洞引发的数据污染教训。",
            "formula": "GPT 早期规模变化：GPT-1（1.17 亿 · 预训练+微调）→ GPT-2（15 亿 · 零样本萌芽）→ GPT-3（1750 亿 · 上下文学习涌现）",
            "formulaNote": "参数量级与语料规模同步跨越三个数量级后，语言模型从“每任务单独微调”质变为“用提示词直接驱动”。",
            "masteryChecks": [
              "完整精读研发故事《1-01 预训练奠基》与《1-02 规模化与少样本》，并翻看其中的两难决策卡。",
              "能说出 GPT-1、GPT-2、GPT-3 各自证明的一条核心科学假设，以及它们仍无法直接做可靠聊天助手的原因。",
              "能复述 GPT-3 论文主动披露的数据污染事件，说明为何原始基座的跑分必须核查训练集重叠。"
            ],
            "pitfalls": [
              "误以为 GPT-3 发布时就具备像 ChatGPT 那样自然听懂指令的对话体验；原始 GPT-3 是纯粹的续写基座，你问它问题，它常常只会接着续写更多类似问题。",
              "把历史上的路线分叉当成事后诸葛亮的必然；当年编码器（BERT）与解码器（GPT）路线曾长期胶着，理解当时约束才能看清工程取舍。"
            ],
            "resources": [
              {
                "kind": "故事",
                "title": "1-01 预训练奠基：从读书到放出权重",
                "meta": "研发故事集 · 含两难决策卡，复盘 GPT-1 与 GPT-2 拐点",
                "href": "#/story/1-01",
                "check": {
                  "type": "stories_min",
                  "count": 1
                }
              },
              {
                "kind": "故事",
                "title": "1-02 规模化与少样本：把任务写进上下文",
                "meta": "研发故事集 · 复盘 GPT-3 八档缩放实验与数据污染教训",
                "href": "#/story/1-02",
                "check": {
                  "type": "stories_min",
                  "count": 2
                }
              },
              {
                "kind": "微课",
                "title": "第 04 关 · 提示与上下文学习",
                "meta": "交互微课 · 把历史演进落回到少样本提示实操认知",
                "href": "#/journey?stage=j4",
                "check": {
                  "type": "journey",
                  "id": "j4"
                }
              }
            ],
            "formulaKind": "mentalModel"
          }
        ]
      },
      {
        "stageNo": "STAGE 04",
        "stageTitle": "从续写引擎到智能助手：后训练对齐与多模态感知",
        "stageGoal": "弄懂基座模型如何经由 SFT 与 RLHF/DPO 蜕变为安全可靠的对话助手，并建立图像、音频与文本进入同一语义空间的底层直觉。",
        "days": "第 7–8 天",
        "spine": {
          "id": "b-s4",
          "code": "04",
          "title": "后训练对齐：从续写到助手",
          "sub": "SFT 示范与 RLHF 偏好校准的两个阶段",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "journey"
          ],
          "prereqs": [
            "b-s3",
            "b-s3-l2"
          ],
          "unlocks": [
            "b-s4-l1",
            "b-s4-r1",
            "b-s5"
          ],
          "mechanism": "刚预训练完的基座模型只是互联网续写器：问它「怎样准备面试」，它常顺手续写一串更多标题，而非直接作答。后训练分两步将其雕琢成助手：先用数万条优质问答做有监督微调（SFT），教会对话轮次与解题体裁；再用人类反馈强化学习（RLHF）或离线偏好优化（DPO），把输出校准向有用、诚实与无害。2022 年 InstructGPT 用不到 8 万条提示对齐的 1.3B 模型，在人类偏好评测中胜过了 175B 原始基座。",
          "formula": "从“文本续写机”到“对话助手”三段转化：预训练基座（存知识）→ SFT 指令示范（学对话格式）→ RLHF/DPO 偏好对齐（定好坏边界）",
          "formulaNote": "基座负责注入世界知识，后训练负责解锁交互方式与行为准则，二者分工明确不可颠倒。",
          "masteryChecks": [
            "能举出具体例子说明「原始基座模型（Base）」与「对齐后助手（Instruct/Chat）」面对同一问句时的行为差异。",
            "能解释为什么后训练所用的数据量比预训练少好几个数量级，却能改变产品体验（基座存知识，后训练解锁交互界面）。",
            "独立通关第 05 关《对齐：让模型听话》7 道核心自测题。"
          ],
          "pitfalls": [
            "误以为后训练阶段是在给模型灌输海量新学科知识；新世界知识主要来自万亿级预训练，后训练只用极少数据重塑输出风格、遵循指令与拒答习惯。",
            "误以为参数越大就一定比小模型更听话；InstructGPT 的 1.3B 胜过 175B 基座证明，未对齐的庞然大物在真实意图遵循上反而不如精调小模型。"
          ],
          "resources": [
            {
              "kind": "微课",
              "title": "第 05 关 · 对齐：让模型听话",
              "meta": "7 题交互自测 · 吃透基座向对话助手转型的完整路径",
              "href": "#/journey?stage=j5",
              "check": {
                "type": "journey",
                "id": "j5"
              }
            },
            {
              "kind": "节点",
              "title": "人类反馈强化学习",
              "meta": "技术节点 · 梳理 SFT、奖励模型与 PPO/DPO 的演化逻辑",
              "href": "#/tech/t5",
              "check": {
                "type": "tech_visit",
                "id": "t5"
              }
            },
            {
              "kind": "故事",
              "title": "1-03 指令对齐与对话：让能力朝向请求",
              "meta": "研发故事集 · 复盘 InstructGPT 1.3B 胜过 175B 底座的转折",
              "href": "#/story/1-03",
              "check": {
                "type": "stories_min",
                "count": 3
              }
            }
          ],
          "formulaKind": "mentalModel",
          "checkHints": [
            "关键要点：预训练基座只学会“像互联网那样续写”，经 SFT 学对话问答格式，再经 RLHF/DPO 按人类偏好校准有用、诚实与拒答边界。",
            "关键要点：理解浅层对齐假说：世界知识主要在预训练阶段存入，后训练主要是解锁交互界面与行为准则而非从零灌入海量知识。",
            "关键要点：通关第 05 关自测，确认能准确区分预训练、指令微调与偏好对齐各自负责的能力切面。"
          ]
        },
        "leftBranches": [
          {
            "id": "b-s4-l1",
            "code": "4A",
            "title": "SFT 与偏好对齐直觉",
            "sub": "为何单纯背示范答案不够，还需成对优劣比较",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core",
              "paper"
            ],
            "prereqs": [
              "b-s4"
            ],
            "unlocks": [
              "b-s4-l2",
              "b-s5"
            ],
            "mechanism": "单纯 SFT 模仿有明显上限：手写完美长文昂贵，且仅靠模仿难以区分「诚实承认未知」与「流畅却编造数字」的优劣。偏好对齐改用更容易稳定标注的成对排序（好回答 y_w 胜于差回答 y_l）：经典 RLHF 先训练奖励模型 r_φ 打分，再用强化学习拉高高分回复，同时靠 KL 惩罚 β 拴住策略防止遗忘语言能力；DPO 则省去独立奖励模型，直接以成对样本拉大好坏回复的对数概率差。",
            "formula": "max_π  𝔼[r_φ(x, y)] − β · KL(π ‖ π_{ref})",
            "formulaNote": "策略优化一边追逐奖励模型给出的高分，一边靠 KL 惩罚项约束权重别偏离原始参考模型太远。",
            "masteryChecks": [
              "能解释为什么让标注员从两个回答里选「哪个更好」比从零手写标准答案更可靠且易规模化。",
              "能说出奖励优化公式中 KL 惩罚项的直观作用：防止模型钻奖励模型空子（Reward Hacking），吐出怪异刷分话术。",
              "能用两句话说清 RLHF（在线强化学习 + 奖励模型）与 DPO（离线成对优化、无独立裁判）的核心取舍。"
            ],
            "pitfalls": [
              "误以为有了 RLHF 或 DPO 就可以跳过 SFT 直接从基座起跑；缺乏 SFT 示范冷启动时，基座生成的候选回答质量太差，强化学习几乎无从探索。",
              "误以为奖励模型打分越高实际体验就越好；过度优化代理奖励分极易诱发「讨好迎合（Sycophancy）」或堆砌冗长废话。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "人类反馈强化学习",
                "meta": "技术节点 · 对照 RLHF 三阶段流程与 DPO 简化原理",
                "href": "#/tech/t5",
                "check": {
                  "type": "tech_visit",
                  "id": "t5"
                }
              },
              {
                "kind": "论文",
                "title": "必读论文：InstructGPT 与 DPO",
                "meta": "文献词典 · 勾选至少 3 篇论文，补齐后训练文献坐标",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 3
                }
              },
              {
                "kind": "微课",
                "title": "第 05 关 · 对齐：让模型听话",
                "meta": "交互微课 · 巩固偏好排序与奖励黑客的核心直觉",
                "href": "#/journey?stage=j5",
                "check": {
                  "type": "journey",
                  "id": "j5"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s4-l2",
            "code": "4B",
            "title": "安全对齐、原则约束与拒答",
            "sub": "有用、诚实、无害三角张力与幻觉边界",
            "kind": "直觉原理",
            "mins": "20 min",
            "tags": [
              "core",
              "story"
            ],
            "prereqs": [
              "b-s4-l1"
            ],
            "unlocks": [],
            "mechanism": "对齐是在有用、诚实、无害（HHH）三者间走钢丝：护栏过紧会误杀正常编程与科普请求（过度拒答），过松又会被越狱提示绕过。宪法 AI 把模糊安全直觉写成明确书面原则，先让模型按原则自评改写草稿，再以 AI 反馈（RLAIF）替代部分高危人工红队标注。而幻觉源于下一词预测偏爱顺滑猜测胜过承认盲区，必须借由诚实校准教会模型在证据不足时主动拒答，而非凭空编造。",
            "formula": "安全对齐“三 H”平衡三角：有用（Helpful）× 诚实（Honest）× 无害（Harmless），须防“过度拒答”与“盲从越狱”两端失衡",
            "formulaNote": "安全对齐不是简单封禁关键词，而是在真实风险拦截与正常专业问答可用性之间维持可校准的边界。",
            "masteryChecks": [
              "能举例说明「过度拒答（良性请求被误杀）」与「幻觉编造（不知道却强行瞎编）」分别违背了 HHH 中的哪一角。",
              "能讲清宪法 AI 的两步直觉：显式原则指导自我修订（SFT 阶段）+ 原则裁判偏好排序（RLAIF 阶段）。",
              "能解释为什么仅靠口头在提示词里写「严禁幻觉」无法根治编造，仍需靠检索佐证与诚实对齐共同收敛。"
            ],
            "pitfalls": [
              "把幻觉当成偶尔出现的程序 Bug；在概率生成框架下，模型本就是按似然续写，缺乏事实核验回路时「顺滑地编造」其实是它的默认倾向。",
              "误以为安全对齐只在模型内部做一次就一劳永逸；生产环境必须把模型内生对齐与外围输入/输出审核、工具权限隔离组合起来。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "Constitutional AI",
                "meta": "技术节点 · 读懂书面原则、自省改写与 RLAIF 对齐范式",
                "href": "#/tech/constitutional-ai",
                "check": {
                  "type": "tech_visit",
                  "id": "constitutional-ai"
                }
              },
              {
                "kind": "故事",
                "title": "2-03 指令对齐：把「怎样算好回答」做成实验",
                "meta": "研发故事集 · 复盘 Anthropic 2022 年五篇对齐奠基论文",
                "href": "#/story/2-03",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              },
              {
                "kind": "微课",
                "title": "第 05 关 · 对齐：让模型听话",
                "meta": "交互微课 · 核对 HHH 三角与对齐税的边界案例",
                "href": "#/journey?stage=j5",
                "check": {
                  "type": "journey",
                  "id": "j5"
                }
              }
            ],
            "formulaKind": "mentalModel"
          }
        ],
        "rightBranches": [
          {
            "id": "b-s4-r1",
            "code": "4C",
            "title": "多模态：图文语音统一语义",
            "sub": "视觉切片、音频帧与文本词元如何共处同一序列",
            "kind": "直觉原理",
            "mins": "25 min",
            "tags": [
              "core",
              "journey"
            ],
            "prereqs": [
              "b-s4"
            ],
            "unlocks": [
              "b-s4-r2"
            ],
            "mechanism": "多模态模型并非把独立识图、听声软件硬拼在一起，而是将非文本信号转为与文字同维度的词元序列。视觉语言模型把图像切成数百个 14×14 像素块，经 ViT 编码并投影为视觉词元，直接与文字词元拼进同一个 Transformer 互做自注意力。原生端到端多模态模型（如 GPT-4o、Gemini）从早期联合训练图文声统一词元流，省去「语音转字→语言模型→字转语音」三级高延迟，还能直接感知停顿与语气。",
            "formula": "统一词元流心智模型：图像切片、音频帧与文字子词分别经编码映射后，拼入同一条上下文序列由同一套 Transformer 处理",
            "formulaNote": "多模态的本质是“万物皆 Token”：图片和语音一旦转成向量序列，就能与文字共享注意力和推理能力。",
            "masteryChecks": [
              "能解释为什么一张高清截图往往会消耗几百到上千个等价上下文词元（按图像切块数计入序列长度）。",
              "能分清「外挂拼接式语音（ASR + LLM + TTS）」与「原生端到端音频多模态」在延迟和语气理解上的根本区别。",
              "独立通关第 06 关《多模态：不止文字》交互微课。"
            ],
            "pitfalls": [
              "误以为模型看懂图片是先跑了一遍传统 OCR 把字全抠出来再读；视觉编码器直接把版面结构、颜色与物体空间关系压成了视觉词元。",
              "误以为传给多模态模型的图片分辨率越高越好且免费；高分辨率切片会成倍膨胀视觉词元数，迅速拉高首字延迟与账单费用。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 06 关 · 多模态：不止文字",
                "meta": "交互微课 · 图解图像切块、跨模态对齐与端到端语音直觉",
                "href": "#/journey?stage=j6",
                "check": {
                  "type": "journey",
                  "id": "j6"
                }
              },
              {
                "kind": "节点",
                "title": "多模态输入",
                "meta": "技术节点 · 厘清视觉编码器与语言主干的衔接方式",
                "href": "#/tech/t8",
                "check": {
                  "type": "tech_visit",
                  "id": "t8"
                }
              },
              {
                "kind": "节点",
                "title": "原生多模态端到端",
                "meta": "技术节点 · 看懂统一词元流如何消除级联延迟并保留语气",
                "href": "#/tech/t9",
                "check": {
                  "type": "tech_visit",
                  "id": "t9"
                }
              }
            ],
            "formulaKind": "mentalModel"
          },
          {
            "id": "b-s4-r2",
            "code": "4D",
            "title": "对齐与多模态双关验收",
            "sub": "05/06 双关与 Anthropic 对齐史",
            "kind": "研发史观",
            "mins": "25 min",
            "tags": [
              "journey",
              "story"
            ],
            "prereqs": [
              "b-s4-r1"
            ],
            "unlocks": [],
            "mechanism": "把技术原理放回真实研发历史里复验：2021 至 2022 年，Anthropic 在外部迎来 ChatGPT 爆火的整整一年里保持零消费产品上线，却用五篇连续论文把「会接着写不等于会帮助人」的难题拆解成可测量的偏好缩放、红队对抗与宪法原则实验，也直面了强化对齐可能轻微拉低某些原始基座能力的「对齐税」现象。请结合故事 2-01 与 2-03 完成第 05、06 双关微课验收，学习现代对话与多模态助手的基础。",
            "formula": "对齐税（Alignment Tax）直觉：过度收紧安全或风格偏好，可能让模型在知识检索与开放创作上变得保守或能力略降",
            "formulaNote": "理解对齐税有助于解释为何有时“更礼貌安全”的模型反而在极客推理或边界问题上显得死板。",
            "masteryChecks": [
              "完成第 05 关《对齐：让模型听话》与第 06 关《多模态：不止文字》两关通关。",
              "精读 Anthropic 研发故事 2-01 与 2-03，能讲清对齐路线与单纯刷大模型尺寸的本质分叉。",
              "能解释什么是「对齐税」，以及为什么好的对齐数据配比既能守住安全底线又能避免模型变笨。"
            ],
            "pitfalls": [
              "误以为对齐是产品经理写几条敏感词过滤规则就能搞定的事；真正改变模型回复品格的是深植在偏好分布里的后训练优化。",
              "误以为多模态只是给文本模型挂一个看图插件；端到端原生多模态正在把图文声统一进同一套下一词元预测框架。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 05 关 · 对齐：让模型听话",
                "meta": "双关验收之一 · 校验指令微调与人类反馈对齐直觉",
                "href": "#/journey?stage=j5",
                "check": {
                  "type": "journey",
                  "id": "j5"
                }
              },
              {
                "kind": "微课",
                "title": "第 06 关 · 多模态：不止文字",
                "meta": "双关验收之二 · 校验图文语音统一词元序列直觉",
                "href": "#/journey?stage=j6",
                "check": {
                  "type": "journey",
                  "id": "j6"
                }
              },
              {
                "kind": "故事",
                "title": "2-01 预训练奠基：会接着写不等于会帮助人",
                "meta": "研发故事集 · 理解 Anthropic 创立初期的对齐问题意识",
                "href": "#/story/2-01",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              },
              {
                "kind": "故事",
                "title": "2-03 指令对齐：怎样算好回答先做成实验",
                "meta": "研发故事集 · 复盘 HHH、红队与宪法 AI 完整拼图",
                "href": "#/story/2-03",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "mentalModel"
          }
        ]
      },
      {
        "stageNo": "STAGE 05",
        "stageTitle": "2025–2026 前沿范式：慢思考推理与稀疏 MoE",
        "stageGoal": "吃透当代旗舰模型的推理方法：以测试时算力换解题深度的慢思考范式，以及用稀疏专家 MoE 解耦知识总容量与单步算力。",
        "days": "第 9–10 天",
        "spine": {
          "id": "b-s5",
          "code": "05",
          "title": "测试时算力：先想再答原理",
          "sub": "o1 与 R1 如何把回答前的思考链变成可调预算",
          "kind": "前沿范式",
          "mins": "25 min",
          "tags": [
            "core",
            "journey",
            "paper"
          ],
          "prereqs": [
            "b-s4",
            "b-s4-l1"
          ],
          "unlocks": [
            "b-s5-l1",
            "b-s5-r1",
            "b-s6"
          ],
          "mechanism": "传统模型面对「你好」与奥数证明题，每个输出词投入的算力几乎相同，只能凭第一直觉单次作答。OpenAI o1/o3 与 DeepSeek-R1 开辟了第二增长曲线——测试时算力扩展：在数学与代码等结果可自动验真的任务上做强化学习（如 GRPO 对同题采样一组回答互比相对优劣，省去庞大价值网络），训练模型在作答前先用数百至数万思考词元拆解、回溯与自检，用额外推理算力换取难题准确率的阶跃提升。",
          "formula": "双轨扩展心智模型：训练时扩展（把模型训更大）影响能力上限；测试时扩展（允许模型多想多验算）把隐性知识充分兑现",
          "formulaNote": "慢思考模型并非换了神奇新大脑，而是把额外算力花在回答前的多步拆解、自我纠错与方案回溯上。",
          "masteryChecks": [
            "能说明「预训练规模扩展（训更大模型）」与「测试时算力扩展（让模型答前多想一会）」两条增长曲线的区别。",
            "能讲清为什么慢思考强化学习优先在数学与代码领域爆发（因为对错有客观确定性规则可自动验真，不易被话术糊弄）。",
            "独立通关第 07 关《推理模型：先想再答》8 道自测题。"
          ],
          "pitfalls": [
            "误以为推理模型只是在普通模型系统提示里硬塞了一句「请一步一步思考」；真正起作用的是大规模可验证强化学习内化出的长程反思、试错与回溯策略。",
            "误以为所有日常问答都该默认开最强慢思考；简单翻译、摘要或事实查询用慢思考只会白白增加等待延迟和思考词元账单。"
          ],
          "resources": [
            {
              "kind": "微课",
              "title": "第 07 关 · 推理模型：先想再答",
              "meta": "8 题交互自测 · 看懂测试时算力与自发回溯原理",
              "href": "#/journey?stage=j7",
              "check": {
                "type": "journey",
                "id": "j7"
              }
            },
            {
              "kind": "节点",
              "title": "强化学习思维链",
              "meta": "技术节点 · 梳理从手写 CoT 提示到 RLVR 内生推理的变化",
              "href": "#/tech/t10",
              "check": {
                "type": "tech_visit",
                "id": "t10"
              }
            },
            {
              "kind": "节点",
              "title": "组相对策略优化 GRPO",
              "meta": "技术节点 · 无晦涩推导理解「同题组内比优劣」的省显存直觉",
              "href": "#/tech/grpo",
              "check": {
                "type": "tech_visit",
                "id": "grpo"
              }
            }
          ],
          "formulaKind": "mentalModel",
          "checkHints": [
            "关键要点：预训练扩展靠增大参数与语料抬升基础能力，测试时扩展靠答前生成更长思考链与验算步骤在难题上以时间换准确率。",
            "关键要点：数学、编程、逻辑题有确定性规则/单测可自动判对错（可验证奖励 RLVR），不易被华丽废话糊弄，因此率先爆发慢思考涌现。",
            "关键要点：通关第 07 关自测，能结合日常任务判断何时该开慢思考、何时用快模型直出省时省钱。"
          ]
        },
        "leftBranches": [
          {
            "id": "b-s5-l1",
            "code": "5A",
            "title": "稀疏 MoE 解耦直觉",
            "sub": "为什么 671B 参数的模型每步只需算 37B",
            "kind": "前沿范式",
            "mins": "25 min",
            "tags": [
              "core",
              "journey"
            ],
            "prereqs": [
              "b-s5"
            ],
            "unlocks": [
              "b-s5-l2",
              "b-s6"
            ],
            "mechanism": "稠密模型每吐一词都要算遍 100% 参数，容量越大推理越慢。稀疏混合专家（MoE）把每层前馈网络拆成几十至数百个小专家，配一名轻量路由器按词元挑选少数专家激活。DeepSeek-V3 总参数达 671B（256 个路由专家加 1 个共享专家），但每个词元实际仅激活 37B（约 5.5%）。它由此以中型模型的单步速度承载超巨型知识容量，但部署时仍须有足够显存把全部 671B 权重常驻内存。",
            "formula": "N_{active} ≪ N_{total}  (DeepSeek-V3: 37B vs 671B)",
            "formulaNote": "MoE 把决定知识容量的总参数量与决定单步计算量的激活参数量拆开，兼得大容量与高吞吐。",
            "masteryChecks": [
              "能准确区分 MoE 型号规格表里的「总参数（如 671B）」与「激活参数（如 A37B）」各自决定什么指标（前者主导显存占用与知识容量，后者主导单步算力与速度）。",
              "能解释为什么 DeepSeek-V3 在 256 个路由专家外还特意保留共享专家（承接所有文本都需要的通用语法与基础语义）。",
              "打开 DeepSeek-V3 型号档案页，亲手核对它的总参、激活参、专家数与上下文规格。"
            ],
            "pitfalls": [
              "误以为激活参数只有 37B 的 MoE 模型只需要 37B 对应的显卡就能跑起来；因为下一个词元可能路由到任意专家，671B 全部权重仍必须装进显存（或高速内存池）。",
              "误以为每个专家严格对应人类划分的「数学专家」「法律专家」；实际训练出的专家更多按细粒度词元模式、语境与句法特征自动分工。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 08 关 · 开放权重与 MoE",
                "meta": "7 题交互自测 · 建立稀疏专家路由与参数解耦直觉",
                "href": "#/journey?stage=j8",
                "check": {
                  "type": "journey",
                  "id": "j8"
                }
              },
              {
                "kind": "节点",
                "title": "混合专家 MoE",
                "meta": "技术节点 · 含专家路由矢量图与负载均衡工程挑战",
                "href": "#/tech/moe",
                "check": {
                  "type": "tech_visit",
                  "id": "moe"
                }
              },
              {
                "kind": "图鉴",
                "title": "DeepSeek-V3 精编型号档案",
                "meta": "型号图鉴 · 实地对照 671B 总参、37B 激活与 MLA 架构规格",
                "href": "#/kb/deepseek-v3",
                "check": {
                  "type": "route_visit",
                  "id": "kb"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s5-l2",
            "code": "5B",
            "title": "混合思考与可调推理预算",
            "sub": "把思考深度做成按需旋钮，避免简单题过度思考",
            "kind": "前沿范式",
            "mins": "20 min",
            "tags": [
              "core",
              "story"
            ],
            "prereqs": [
              "b-s5-l1"
            ],
            "unlocks": [],
            "mechanism": "纯慢思考模型很快暴露出产品问题：问一句「北京今天适合穿什么」也会在后台绕弯想上千字，既拖慢首字响应又浪费输出词元费用。2025 年以来，前沿系列（Claude、Qwen3、Gemini 2.5、OpenAI 可调推理档位）走向「混合思考」统一架构——同一个模型既能秒回常规问题，又能按开发者传入的思考预算（低/中/高档或思考词元上限）动态开启深度推演。调用者从此能按任务难度精确拿捏响应时间、输出账单与多步准确率三者之间的杠杆。",
            "formula": "Cost_{req} = c_{in} · T_{in} + c_{out} · (T_{think} + T_{ans})",
            "formulaNote": "单次调用费用由输入词元加上全部思考词元与最终答案词元共同构成，思考过程同样按输出价格计费。",
            "masteryChecks": [
              "能解释什么是「过度思考（Overthinking）」现象，以及为何简单任务开启高推理预算反而可能画蛇添足。",
              "能看懂接口账单中为什么一次仅返回 50 字结论的慢思考调用，计费输出词元却可能高达 3,000 个。",
              "能为两类典型业务（客服意图分类 vs 复杂代码重构）分别设计合理的快慢思考路由档位。"
            ],
            "pitfalls": [
              "误以为隐藏在后台折叠栏里的思考链不花钱也不算延迟；绝大多数接口把内部思考词元一并计入输出词元账单与生成耗时。",
              "误以为思考链越长答案就必然越准；当模型走入错误假设却缺乏外部工具校验时，过长思考反而可能自我说服放大偏差。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "混合思考与可调预算",
                "meta": "技术节点 · 理解统一快慢双模态与推理档位路由设计",
                "href": "#/tech/hybrid-thinking",
                "check": {
                  "type": "tech_visit",
                  "id": "hybrid-thinking"
                }
              },
              {
                "kind": "故事",
                "title": "1-06 推理扩展：把「想多久」变成可调旋钮",
                "meta": "研发故事集 · 复盘 OpenAI 将推理算力做成产品档位的演进",
                "href": "#/story/1-06",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              },
              {
                "kind": "微课",
                "title": "第 07 关 · 推理模型：先想再答",
                "meta": "交互微课 · 复习推理耗时与输出预算的权衡直觉",
                "href": "#/journey?stage=j7",
                "check": {
                  "type": "journey",
                  "id": "j7"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "b-s5-r1",
            "code": "5C",
            "title": "开源权重与闭源 API 格局",
            "sub": "开放权重与许可边界：Llama·R1·Qwen",
            "kind": "研发史观",
            "mins": "20 min",
            "tags": [
              "core",
              "journey",
              "story"
            ],
            "prereqs": [
              "b-s5"
            ],
            "unlocks": [
              "b-s5-r2"
            ],
            "mechanism": "业界常说的「开源大模型」大多严格属于「开放权重（Open Weights）」：公开了可部署的权重与推理代码，但不含万亿级原始语料与完整清洗配方。许可协议差异极大：MIT 或 Apache 2.0（如 DeepSeek-V3/R1、主力 Qwen）允许几乎无门槛商用部署，而 Llama 等定制许可会附带月活上限或命名限制。厘清开放权重（隐私可控、成本可锁）与闭源接口（零运维、追前沿上限）的取舍，才能避免选型暗坑。",
            "formula": "开放度光谱：闭源 API（仅调用）< 开放权重（可自部署）< 开源代码与训练配方 < 全量数据与检查点可复现",
            "formulaNote": "行业常称的“开源大模型”多数实质是开放权重（Open Weights），评估时需核查商用许可与训练细节披露边界。",
            "masteryChecks": [
              "能清晰界定「开放权重」与「完整开源」的区别，避免在合规评审中混淆概念。",
              "能说出 Llama、DeepSeek、Qwen 三大开放权重谱系各自最突出的生态优势与许可关注点。",
              "能从数据隐私合规、运维团队能力与前沿能力差三个维度判断何时选私有部署、何时直接调闭源接口。"
            ],
            "pitfalls": [
              "误以为「开放权重 = 免费零成本」；私有化部署旗舰级模型需要高昂 GPU 购置/租用费与推理运维人力，低并发业务反而常比按量付费接口更贵。",
              "忽略开源许可证细则，误以为只要能在 Hugging Face 下载就能毫无限制地商用或蒸馏到其他闭源产品。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 08 关 · 开放权重与 MoE",
                "meta": "交互微课 · 厘清开放权重边界、许可条款与主流谱系",
                "href": "#/journey?stage=j8",
                "check": {
                  "type": "journey",
                  "id": "j8"
                }
              },
              {
                "kind": "故事",
                "title": "4-03 Meta 开放模型如何跨过可用性门槛",
                "meta": "研发故事集 · 复盘 Llama 谱系如何点燃全球开源生态",
                "href": "#/story/4-03",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "故事",
                "title": "6-04 Qwen 词表、长窗口与开放权重",
                "meta": "研发故事集 · 看全尺寸开放权重如何覆盖端侧与云端",
                "href": "#/story/6-04",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "地图",
                "title": "全球探索地图中枢",
                "meta": "对照开放权重阵营与闭源接口阵营的最新前沿发布坐标",
                "href": "#/globe",
                "check": {
                  "type": "route_visit",
                  "id": "globe"
                }
              }
            ],
            "formulaKind": "mentalModel"
          },
          {
            "id": "b-s5-r2",
            "code": "5D",
            "title": "推理降本史与双关验收",
            "sub": "07/08 关与 DeepSeek 成本突围史",
            "kind": "研发史观",
            "mins": "25 min",
            "tags": [
              "journey",
              "story",
              "paper"
            ],
            "prereqs": [
              "b-s5-r1"
            ],
            "unlocks": [],
            "mechanism": "DeepSeek 2024–2025 年的方案是三层架构降本的连环叠加：V2 先用多头潜在注意力（MLA）把长上下文 KV 缓存压减逾九成，叠加细粒度 MoE 降低单步算力；V3 再以 FP8 混合精度与无辅助损失负载均衡，用大幅低于同代闭源旗舰的算力训出 671B/37B 基座；R1 借 GRPO 把慢思考写成清晰可见过程并开放 MIT 权重。结合故事 5-05、5-06 通关第 07/08 双关，结合架构与成本分析。",
            "formula": "推理降本三大独立杠杆：MLA 压低 KV 显存 × 稀疏 MoE 压低单步激活算力 × FP8/INT4 量化压低显存搬运字节",
            "formulaNote": "近年 API 价格断崖式下降并非单点魔法，而是架构、稀疏计算与低精度系统工程叠加复利的结果。",
            "masteryChecks": [
              "完成第 07 关《推理模型：先想再答》与第 08 关《开放权重与 MoE》双关通关。",
              "精读故事 5-05 与 5-06，能有条理复述 DeepSeek 从成本结构优化到 R1 公开可见思考链的两步节奏。",
              "能解释为什么架构创新（MLA + MoE）既影响训练费用，也影响推理服务的单百万词元报价底线。"
            ],
            "pitfalls": [
              "把行业传闻里的单次最终训练算力账单当成全部研发总开销；真实成本还包含前期无数次架构探索、消融实验、数据清洗与集群基建。",
              "只盯 R1 的推理光环而忽略 V3 基座与 MLA/MoE 架构底座；没有高性价比强基座，纯强化学习根本无法单独变出旗舰推理能力。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 07 关 · 推理模型：先想再答",
                "meta": "双关验收之一 · 检验测试时算力与强化学习思维链理解",
                "href": "#/journey?stage=j7",
                "check": {
                  "type": "journey",
                  "id": "j7"
                }
              },
              {
                "kind": "微课",
                "title": "第 08 关 · 开放权重与 MoE",
                "meta": "双关验收之二 · 检验稀疏专家与开放权重格局理解",
                "href": "#/journey?stage=j8",
                "check": {
                  "type": "journey",
                  "id": "j8"
                }
              },
              {
                "kind": "故事",
                "title": "5-05 全能与推理起步：在成本结构上叠能力",
                "meta": "研发故事集 · 复盘 2024 年 DeepSeek-V2/V3 降本架构脉络",
                "href": "#/story/5-05",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "故事",
                "title": "5-06 推理扩展：把思考写成可见的过程",
                "meta": "研发故事集 · 复盘 2025 年 R1 公开思维链的震撼与取舍",
                "href": "#/story/5-06",
                "check": {
                  "type": "stories_min",
                  "count": 6
                }
              }
            ],
            "formulaKind": "mentalModel"
          }
        ]
      },
      {
        "stageNo": "STAGE 06",
        "stageTitle": "走入工程与实战：显存门槛、RAG/Agent 与进阶分流",
        "stageGoal": "补齐显存与 KV 缓存算账直觉、划清模型本体与 RAG/Agent 脚手架边界、识破评测跑分水分，经由情景题实战验收平滑分流进阶路线。",
        "days": "第 11–12 天",
        "spine": {
          "id": "b-s6",
          "code": "06",
          "title": "显存算账与 KV 缓存直觉",
          "sub": "70B 需 140GB 显存与长对话变慢之谜",
          "kind": "工程直觉",
          "mins": "25 min",
          "tags": [
            "core",
            "journey",
            "lab"
          ],
          "prereqs": [
            "b-s5",
            "b-s5-l1"
          ],
          "unlocks": [
            "b-s6-l1",
            "b-s6-r1"
          ],
          "mechanism": "线上部署大模型有两笔硬显存账：静态「模型权重」与动态「KV 缓存」。BF16（每参数 2 字节）下，70B 模型光装权重就占约 140 GB，单张 80GB 显卡根本装不下，需多卡切分或 INT4 量化压至约 35 GB。为避免每步重算历史注意力，系统须把每个词的 K/V 向量留在显存，体积随上下文长度与并发线性暴涨；且每吐一词都要把权重与缓存从显存搬入计算核，撞上显存带宽墙——这正是长对话越跑越慢与溢出的根源。",
          "formula": "Memory_{weights} ≈ 2 · P (BF16),   KV ∝ L · n_{kv} · d_h · T · B",
          "formulaNote": "BF16 权重显存约为参数量乘以 2 字节；KV 缓存随层数、KV 头数、单头维度、序列长度与并发数成正比增长。",
          "masteryChecks": [
            "不查表直接心算出 8B、70B 模型分别在 BF16 与 INT4 量化下的静态权重显存占用（约 16/4 GB 与 140/35 GB）。",
            "在 136 开源有参显存模型计算器中把上下文从 4K 拉到 64K 并调高并发数，亲眼观察 KV 缓存如何反超权重成为显存杀手。",
            "能用「反复从仓库搬书」的直觉解释为什么逐词生成（Decode）阶段通常卡在显存带宽而不是显卡峰值算力。"
          ],
          "pitfalls": [
            "只按模型权重大小买显卡（如给 70B INT4 只配一张 40GB 显存卡），结果一开长上下文或多用户并发立刻因 KV 缓存与激活显存爆内存。",
            "误以为长上下文变慢只是计算量变大；在单条长对话逐词吐字时，真正拖慢速度的主因是每步都要重新搬运越来越庞大的 KV 缓存。"
          ],
          "resources": [
            {
              "kind": "微课",
              "title": "第 09 关 · 推理部署与显存算账",
              "meta": "8 题交互自测 · 吃透权重显存、KV 缓存、量化与吞吐直觉",
              "href": "#/journey?stage=j9",
              "check": {
                "type": "journey",
                "id": "j9"
              }
            },
            {
              "kind": "实验",
              "title": "136 开源有参显存模型计算器",
              "meta": "动手调节参数量、量化精度、上下文与并发，实测硬件门槛",
              "href": "#/labs?tab=vram",
              "check": {
                "type": "lab",
                "id": "vram"
              }
            },
            {
              "kind": "节点",
              "title": "推理系统与显存瓶颈",
              "meta": "技术节点 · 了解 PagedAttention 分页管理与连续批处理直觉",
              "href": "#/tech/serving-systems",
              "check": {
                "type": "tech_visit",
                "id": "serving-systems"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：速算口诀：BF16 权重 ≈ 参数量×2 GB（8B≈16GB、70B≈140GB），INT4 ≈ 参数量×0.55 GB（8B≈4.4GB、70B≈38.5GB）。",
            "关键要点：KV 缓存随“上下文长度 × 并发路数”双线性暴涨，长文高并发下极易反超模型静态权重成为 OOM 罪魁祸首。",
            "关键要点：Decode 每吐 1 个词都要把全套权重和历史 KV 从显存搬到计算单元一次，所以吐字速度主要卡在显存带宽而非峰值算力。"
          ]
        },
        "leftBranches": [
          {
            "id": "b-s6-l1",
            "code": "6A",
            "title": "注意力缓存压缩直觉",
            "sub": "MHA → GQA → MLA 的缓存瘦身链",
            "kind": "工程直觉",
            "mins": "20 min",
            "tags": [
              "core",
              "lab"
            ],
            "prereqs": [
              "b-s6"
            ],
            "unlocks": [
              "b-s6-l2"
            ],
            "mechanism": "长对话的生死线是 KV 缓存体积，近三年架构演进主线之一便是给缓存瘦身。初代 MHA 给每个查询头各配独立 K/V，128K 长文单人便吃掉数十 GB 显存；Llama 3 与 Qwen 采用 GQA，让每 g 个查询头共享 1 组 KV 头（如 64 头共享 8 组），缓存直降 8 倍；DeepSeek 的 MLA 更将 K/V 压成 512 维低秩潜向量 c_KV 缓存，单词元占用砍去逾九成，让超长上下文真正用得起。",
            "formula": "KV_{GQA} = KV_{MHA} / g,   KV_{MLA} ≪ KV_{GQA}",
            "formulaNote": "GQA 通过让 g 个查询头共用一组键值把缓存缩为 1/g，MLA 则通过低秩潜向量把缓存进一步压缩一个数量级。",
            "masteryChecks": [
              "在注意力压缩实验室同屏对比 MHA、GQA 与 MLA 在 128K 上下文下的 KV 显存曲线，记录压缩倍率。",
              "能用通俗语言说明 GQA「分组共享笔记本」与 MLA「先写高度浓缩摘要再按需展开」的核心区别。",
              "阅读任意新模型参数表时，能一眼识别 num_attention_heads 与 num_key_value_heads 背后的缓存节省比例。"
            ],
            "pitfalls": [
              "误以为缩减 KV 头数或压缩成潜向量必然造成严重掉点；大量实证表明原本独立的 KV 头之间存在高度冗余，合理共享与低秩压缩几乎不损甚至反促长文效率。",
              "把 GQA/MLA 缓存压缩与 INT4 权重量化混为一谈；前者是改变模型架构减少动态缓存体积，后者是降低静态权重数值精度，两者可叠加生效。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "GQA 分组查询注意力",
                "meta": "技术节点 · 对比 MHA、GQA 与 MQA 的显存与精度权衡",
                "href": "#/tech/gqa",
                "check": {
                  "type": "tech_visit",
                  "id": "gqa"
                }
              },
              {
                "kind": "节点",
                "title": "MLA 多头潜在注意力",
                "meta": "技术节点 · 零晦涩推导看懂低秩潜向量如何省下九成缓存",
                "href": "#/tech/mla",
                "check": {
                  "type": "tech_visit",
                  "id": "mla"
                }
              },
              {
                "kind": "实验",
                "title": "注意力压缩实验室",
                "meta": "同屏动态对比三种注意力架构在长上下文下的显存差距",
                "href": "#/labs?tab=attention",
                "check": {
                  "type": "lab",
                  "id": "attention"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "b-s6-l2",
            "code": "6B",
            "title": "模型、RAG 与智能体边界",
            "sub": "分清权重固有能力、外挂知识检索与工具脚手架",
            "kind": "工程直觉",
            "mins": "25 min",
            "tags": [
              "core",
              "journey"
            ],
            "prereqs": [
              "b-s6-l1"
            ],
            "unlocks": [
              "b-s6-r2"
            ],
            "mechanism": "真实 AI 产品极少是裸模型，而是三层分工清晰的系统：底层「模型本体」提供冻结权重里的通用语言与推理能力；中层「检索增强（RAG）」用关键词与向量混合召回最新私有文档，经重排后注入上下文，让回答有据可查、无需频繁重训权重；外层「智能体（Agent）」由宿主程序借函数调用或 MCP 协议接入外部工具，并用沙盒与人工确认门控锁死删库、转账等不可逆写操作。分清三层边界，才能精准排错。",
            "formula": "生产 AI 系统三层分工：基座模型（语言与推理内核）+ RAG（外挂最新私域事实库）+ Agent（工具调用与权限沙盒执行层）",
            "formulaNote": "把“记不住公司新文档”交给 RAG，把“查数据库/发工单”交给 Agent，不要指望单靠换大模型解决所有系统问题。",
            "masteryChecks": [
              "面对「模型答不出公司上周新发布的报销规定」，能立刻判断应优先上 RAG 而不是花大钱微调模型权重。",
              "能解释智能体调用外部工具时，真正执行数据库读写或脚本运行的是「宿主编排程序」而非大模型权重本身。",
              "独立通关第 10 关《智能体、RAG 与模型评测》关于系统边界与安全防线的自测题。"
            ],
            "pitfalls": [
              "把 RAG 检索失败（没把正确段落召回进上下文）错怪成大模型「变笨或幻觉」；实际线上问答翻车一半以上出在切片与召回质量。",
              "给智能体裸露无审批的删除、发邮件或线上写库权限，忽视提示注入（Prompt Injection）可能诱导模型越权执行恶意指令。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 10 关 · 智能体、RAG 与模型评测",
                "meta": "8 题交互自测 · 划清模型本体与外围编排系统边界",
                "href": "#/journey?stage=j10",
                "check": {
                  "type": "journey",
                  "id": "j10"
                }
              },
              {
                "kind": "节点",
                "title": "检索增强与上下文工程",
                "meta": "技术节点 · 掌握混合召回、重排序与上下文组装直觉",
                "href": "#/tech/rag-context-engineering",
                "check": {
                  "type": "tech_visit",
                  "id": "rag-context-engineering"
                }
              },
              {
                "kind": "节点",
                "title": "智能体与工具编排",
                "meta": "技术节点 · 理解 Function Calling、MCP 与权限沙盒底线",
                "href": "#/tech/agent-orchestration",
                "check": {
                  "type": "tech_visit",
                  "id": "agent-orchestration"
                }
              }
            ],
            "formulaKind": "mentalModel"
          }
        ],
        "rightBranches": [
          {
            "id": "b-s6-r1",
            "code": "6C",
            "title": "识破跑分水分与评测常识",
            "sub": "看懂数据污染、刷榜套路与真实业务验收口径",
            "kind": "评测识真",
            "mins": "20 min",
            "tags": [
              "core",
              "journey",
              "paper"
            ],
            "prereqs": [
              "b-s6"
            ],
            "unlocks": [
              "b-s6-r2"
            ],
            "mechanism": "看穿发布会跑分水分需守住三条评测常识：第一防「数据污染」——公开考题混进训练语料后，模型靠死记硬背考出虚高分，换私密改写题立刻露馅；第二查「口径脚注」——拿多次投票成绩对比单次贪心，或悄悄拉高思考预算与联网搜索，都会制造假领先；第三回归「私有业务盲测」——数学冠军仍可能输出残缺 JSON，团队须自建脱敏测试集，严守「提示 → RAG → 微调 → 强化学习」的成本递增阶梯。",
            "formula": "读懂跑分三步验真法：先核脚注口径（Pass@1 / 开工具 / 思考档位）→ 再查公开榜泄露风险 → 最终以自家私域留存集实测为准",
            "formulaNote": "脱离业务成本与私域样本的公开榜单分数不构成采购依据；私域金标测试永远高于发布会柱状图。",
            "masteryChecks": [
              "看一份新模型发布博客的跑分表时，能主动检查底注中的采样次数（Pass@1 vs Cons@64）、是否开工具以及上下文截断口径。",
              "能解释为什么公开榜单发布半年后普遍失去区分度，以及「动态私密评测集」为何是产品落地的唯一准绳。",
              "能复述「先改提示与 RAG，确有稳定风格/格式缺口再上 LoRA 微调」的技术选型阶梯。"
            ],
            "pitfalls": [
              "迷信单一综合总榜第一名就直接全量切换线上模型；不同模型在中文指令遵循、长文提取、代码修改与拒答保守度上偏科极重。",
              "遇到业务效果不佳第一反应就去微调模型；在未清理干净提示词和 RAG 召回前盲目微调，往往花钱最长且一换基座就全部作废。"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "评测方法论与微调决策",
                "meta": "技术节点 · 建立防污染识榜习惯与四级技术选型阶梯",
                "href": "#/tech/eval-finetune-matrix",
                "check": {
                  "type": "tech_visit",
                  "id": "eval-finetune-matrix"
                }
              },
              {
                "kind": "微课",
                "title": "第 10 关 · 智能体、RAG 与模型评测",
                "meta": "交互微课 · 用反例练习识破营销跑分与口径陷阱",
                "href": "#/journey?stage=j10",
                "check": {
                  "type": "journey",
                  "id": "j10"
                }
              },
              {
                "kind": "论文",
                "title": "必读论文路线图",
                "meta": "文献词典 · 累计勾选至少 4 篇核心文献构建完整知识书架",
                "href": "#/reference?tab=papers",
                "check": {
                  "type": "papers_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：读榜必查四行小字：单次 Pass@1 还是多次投票 Cons@64、是否外挂代码/搜索工具、思考预算档位及上下文截断长度。",
              "关键要点：公开榜单题库很快被各厂吸收进预训练或针对性微调而失真，只有基于自家真实业务构造的动态私密评测集才能反映上线效果。",
              "关键要点：记住经典成本阶梯：先优提示词与输出结构 → 缺资料上 RAG → 仍不稳才做 LoRA 微调，切忌上来就微调。"
            ]
          },
          {
            "id": "b-s6-r2",
            "code": "6D",
            "title": "终局验收与进阶路线分流",
            "sub": "完成 09/10 关与情景题，切入进阶专修树",
            "kind": "结业验收",
            "mins": "30 min",
            "tags": [
              "journey",
              "interview",
              "core"
            ],
            "prereqs": [
              "b-s6-l2",
              "b-s6-r1"
            ],
            "unlocks": [],
            "mechanism": "至此你已从 UTF-8 字节与逐词条件概率出发，学习并行自注意力、规模定律、指令对齐、慢思考推理、稀疏 MoE、显存缓存算账与系统评测的六段因果链。最后一步用真实工程场景检验吸收度：通关第 09 与 10 关微课，在情景题库中独立答对至少 6 道跨维度实战题并复盘全部错题以消除隐藏盲区；随后精读四角色进阶路线指南，按个人目标平滑转入「应用与系统工程」「算法深研与架构」或「AI 产品与决策」专属技能树，正式告别碎片化科普。",
            "formula": "通识收官分流指南：夯实 01–10 关直觉 + 2 项实验室探究 + ≥ 6 道情景题 → 按岗位无缝切入系统工程 / 算法深研 / AI 产品决策主线",
            "formulaNote": "零基础通识的核心产出是“听懂行话、识破忽悠、看懂显存与成本账”，随后即可精准切入专业分叉路线。",
            "masteryChecks": [
              "完成第 09 关《推理部署与显存算账》与第 10 关《智能体、RAG 与模型评测》全部交互自测。",
              "在情景题库答对至少 6 道题，逐一复盘错题解析，确认不再混淆「权重显存 vs KV 缓存」「模型能力 vs RAG/Agent」。",
              "结合四角色路线指南，明确自己下一阶段的主攻技能树（系统工程 / 算法深研 / 产品决策）与未来 4 周行动计划。"
            ],
            "pitfalls": [
              "通关微课后停留在「看懂了」的舒适区而不做情景题检验；只有面对陌生工程故障做排除判断，才能暴露似懂非懂的概念断层。",
              "零基础刚入门就盲目直接啃底层 CUDA 算子或晦涩论文公式；先站稳本树的完整直觉地基，再按目标岗位精准补齐代码与推导才是最高效路径。"
            ],
            "resources": [
              {
                "kind": "微课",
                "title": "第 09 关 · 推理部署与显存算账",
                "meta": "终局验收之一 · 校验部署显存与延迟瓶颈常识",
                "href": "#/journey?stage=j9",
                "check": {
                  "type": "journey",
                  "id": "j9"
                }
              },
              {
                "kind": "微课",
                "title": "第 10 关 · 智能体、RAG 与模型评测",
                "meta": "终局验收之二 · 校验 RAG、智能体与防污染评测常识",
                "href": "#/journey?stage=j10",
                "check": {
                  "type": "journey",
                  "id": "j10"
                }
              },
              {
                "kind": "题库",
                "title": "进阶情景题库（答对 ≥ 6 题）",
                "meta": "四维能力雷达验收 · 真实工程案例排错并自动沉淀错题",
                "href": "#/practice",
                "check": {
                  "type": "scenario_min",
                  "count": 6
                }
              },
              {
                "kind": "实验",
                "title": "交互原理实验室验收：完成 ≥ 2 项 POE 探究任务",
                "meta": "动手调参验真 · 显存、采样、注意力与分词四台任选",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab_mission",
                  "count": 2
                }
              }
            ],
            "formulaKind": "mentalModel",
            "checkHints": [
              "关键要点：通关第 09、10 关交互微课并完成 ≥ 2 项原理实验室 POE 探究任务，将文字直觉沉淀为可动手验证的量化常识。",
              "关键要点：情景题库答对 ≥ 6 题并复盘错题，确保不再混淆权重显存 vs KV 显存、模型内生能力 vs RAG/Agent 编排层。",
              "关键要点：根据自身职业规划选定下一阶段主修路线（系统工程 / 算法深研 / 产品决策），生成 4 周定制计划开干。"
            ]
          }
        ]
      }
    ]
  },
  "product": {
    "trackId": "product",
    "treeSubtitle": "学习厂商选型、TCO 成本、评测防污染与安全护栏（6 阶段 · 30 节点）",
    "benchmarkLabel": "AI 产品战略 × TCO 账本 × 评测治理能力树",
    "stages": [
      {
        "stageNo": "STAGE 01",
        "stageTitle": "全球七家厂商的优势与披露边界",
        "stageGoal": "建立七大厂商的客观选型坐标：厘清闭源三强与开放权重四阵营的技术与生态差异、许可证门槛与官方披露边界，杜绝以社区传闻替代选型证据。",
        "days": "Day 1–2",
        "spine": {
          "id": "p-s1",
          "code": "01",
          "title": "七厂格局与多目标选型矩阵",
          "sub": "闭源开放坐标 · 质量成本锁定四维权衡",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "interview",
            "journey"
          ],
          "prereqs": [],
          "unlocks": [
            "p-s1-l1",
            "p-s1-l2",
            "p-s1-r1",
            "p-s1-r2",
            "p-s2"
          ],
          "mechanism": "企业级模型选型绝非在公开榜单上挑第一名，而是在业务质量、全生命周期成本、P99 延迟与生态锁定四个维度求加权最优。全球七大前沿厂商已分化出清晰阵营：闭源三强掌握前沿推理、长程编程代理与全栈算力红利，开放权重四阵营则围绕架构透明、单步低成本与多尺寸阶梯重塑私有化格局。决策者必须严格区分官方核实的技术事实与社区对闭源黑盒参数量的未经证实揣测，先立坐标再谈采购。",
          "formula": "多目标选型决策矩阵：业务金标准确率（硬门槛）→ 单位会话 TCO → P99 交互延迟 → 许可合规与供应商可替代性",
          "formulaNote": "实务中按业务阶段先设硬红线过滤候选池，再在过线模型中比较单位毛利与迁移风险，避免拍脑袋给任意权重。",
          "masteryChecks": [
            "能脱口而出七大厂商各自的主要优势与明确未公开的披露边界，不把传闻参数写进评审文档",
            "能针对给定业务 SLA 与客单价设定四维权重，淘汰高分但延迟或锁定过高的伪最优模型",
            "能清晰区分模型权重固有能力与厂商云端网关、工具链及生态协议带来的附加价值"
          ],
          "pitfalls": [
            "把社区流传的闭源模型参数量或专家数当成既定事实写进架构评审与立项报告",
            "只比较单次 API 挂牌单价，忽略生态锁定成本与未来切换模型的提示词重写开销"
          ],
          "resources": [
            {
              "kind": "地图",
              "title": "全球探索地图：七家公司与八个时代坐标",
              "meta": "全球坐标中枢 · 154 模型架构库 / 161 精编档案",
              "href": "#/globe",
              "check": {
                "type": "route_visit",
                "id": "globe"
              }
            },
            {
              "kind": "面经",
              "title": "七大前沿厂商技术优势与披露边界研判",
              "meta": "大厂面经 iv-31 · 三轮追问盲测",
              "href": "#/interviews?qid=iv-31",
              "check": {
                "type": "interview",
                "id": "iv-31"
              }
            },
            {
              "kind": "闯关",
              "title": "第 01 关 · 什么是大模型与自回归预测直觉",
              "meta": "交互微课 · 7 题无公式自测",
              "href": "#/journey?stage=j1",
              "check": {
                "type": "journey",
                "id": "j1"
              }
            }
          ],
          "formulaKind": "decision",
          "checkHints": [
            "关键要点：准确区分七家厂商的优势与闭源未公开项（如闭源旗舰具体参数量属商业机密，评审文档严禁引用网传伪数字）。",
            "关键要点：选型先划定业务 SLA、合规许可与预算硬红线，剔除高分但 P99 超时或锁死单供应商的伪最优方案。",
            "关键要点：分清“模型裸智力”与“厂商网关缓存/工具生态/定价阶梯”两部分价值，避免切模型时漏算配套改造成本。"
          ]
        },
        "leftBranches": [
          {
            "id": "p-s1-l1",
            "code": "1A",
            "title": "闭源三强技术路线分叉",
            "sub": "推理路由 · 编程代理协议 · TPU 全栈整合",
            "kind": "战略研判",
            "mins": "25 min",
            "tags": [
              "story"
            ],
            "prereqs": [
              "p-s1"
            ],
            "unlocks": [
              "p-s2-r2",
              "p-s6-l2"
            ],
            "mechanism": "OpenAI、Anthropic 与 Google 虽同守旗舰闭源，商业打法却截然分叉。OpenAI 以实时路由器收拢前台入口、在 API 拆细控制参数并以 gpt-oss 补位开放权重；Anthropic 坚持零开放权重，凭复杂代码重构、审慎对齐与 MCP 协议加多云分发绑定企业知识工作流；Google 依托自研 TPU、云底座与 1M–2M 原生多模态实现全栈垂直定价弹性。采购闭源模型需要考虑对应厂商的产品演进路线。",
            "formula": "NPV_{vendor} = Σ_{t=1}^T (Value_t − Cost_t − Switch_t) / (1 + r)^t",
            "formulaNote": "评估闭源供应商须做 12–24 个月跨期净现值核算，将接口迁移与提示词重调成本 Switch_{t} 显式计入。",
            "masteryChecks": [
              "能准确区分 OpenAI 实时路由、Anthropic 协议底座与 Google 全栈芯片三条闭源商业路径",
              "能针对编程代理、百万窗音视频处理与通用对话三类核心场景匹配对应闭源优势厂商",
              "能在采购评审中明确识别接口专有特性（如原生工具态）带来的长期切换成本"
            ],
            "pitfalls": [
              "认为闭源三强只是分数高低之别，忽视其在代码代理稳定性、长窗视频与多云托管上的结构差异",
              "深度绑定某家闭源厂商的专有编排接口，导致后续降价潮或区域合规变动时失去议价能力"
            ],
            "resources": [
              {
                "kind": "故事",
                "title": "1-07 开放权重与统一：OpenAI 两条相反的路",
                "meta": "研发故事集 · GPT-5 路由与 gpt-oss",
                "href": "#/story/1-07",
                "check": {
                  "type": "stories_min",
                  "count": 1
                }
              },
              {
                "kind": "故事",
                "title": "2-07 Anthropic：交付接口、原则与 MCP 底座",
                "meta": "研发故事集 · 纯闭源与多云分发策略",
                "href": "#/story/2-07",
                "check": {
                  "type": "stories_min",
                  "count": 2
                }
              },
              {
                "kind": "故事",
                "title": "3-05 Google：百万上下文与 TPU 全栈定价",
                "meta": "研发故事集 · Gemini 长窗与缓存账单",
                "href": "#/story/3-05",
                "check": {
                  "type": "stories_min",
                  "count": 2
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s1-l2",
            "code": "1B",
            "title": "开放权重四阵营商业策略",
            "sub": "成本曲线 · 全尺寸阶梯 · 社区生态",
            "kind": "战略研判",
            "mins": "25 min",
            "tags": [
              "story",
              "journey"
            ],
            "prereqs": [
              "p-s1"
            ],
            "unlocks": [
              "p-s3-r1",
              "p-s3-r2"
            ],
            "mechanism": "开放权重并非铁板一块，四家主力厂商的商业动机与交付形态高度分化。DeepSeek 先用 GRPO、MLA 与稀疏 MoE 改写训推成本曲线，以极高架构透明度与宽松许可重塑旗舰私有化底价；Qwen 凭 0.6B 至数百 B 全尺寸阶梯、双模式单权重与多模态体系覆盖从端侧到云端的完整生态；Meta 以社区分发构筑外围工具链但保留条款门槛；xAI 则将工具强化学习与高速集群迭代推向前台，权重开放呈阶段性跟进。",
            "formula": "Ratio_{act} = N_{active} / N_{total};   VRAM_{min} ≈ 1.2 · b_{bytes} · N_{total}",
            "formulaNote": "MoE 单步算力看激活参数 N_{active}，显存底线仍由总参数 N_{total} 与精度字节 b_{bytes} 锁定。",
            "masteryChecks": [
              "能分清开源权重与开源全流程的边界，不把仅公开推理权重误读为公开训练语料与配方",
              "能区分稀疏 MoE 总参数与激活参数在单步算力、HBM 显存占用与并发成本上的不同含义",
              "能根据端侧轻量、单机商用或超大集群私有化需求，在四阵营尺寸阶梯中定位合理候选"
            ],
            "pitfalls": [
              "误以为 671B MoE 仅激活 37B 就能放进单张 80 GB 显卡部署，忽略全部专家权重均须常驻显存",
              "把开源模型的免费权重下载等同于零成本上线，忽略集群租赁、量化校准与推理引擎运维开销"
            ],
            "resources": [
              {
                "kind": "闯关",
                "title": "第 08 关 · 开放权重与稀疏专家 MoE",
                "meta": "交互微课 · 7 题许可与激活参数自测",
                "href": "#/journey?stage=j8",
                "check": {
                  "type": "journey",
                  "id": "j8"
                }
              },
              {
                "kind": "故事",
                "title": "5-05 DeepSeek：在成本结构上叠加前沿能力",
                "meta": "研发故事集 · MLA、GRPO 与 V3 透明披露",
                "href": "#/story/5-05",
                "check": {
                  "type": "stories_min",
                  "count": 2
                }
              },
              {
                "kind": "故事",
                "title": "6-06 千问：把等待、验证与多模态放进同一预算",
                "meta": "研发故事集 · Qwen3 36T 语料与全尺寸谱系",
                "href": "#/story/6-06",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              },
              {
                "kind": "故事",
                "title": "7-07 xAI：同一品牌下的差异化交付承诺",
                "meta": "研发故事集 · Grok 工具强化学习与许可变化",
                "href": "#/story/7-07",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "p-s1-r1",
            "code": "1C",
            "title": "披露边界与权重许可合规",
            "sub": "宽松商用 vs 社区许可 · 月活与地域红线",
            "kind": "战略研判",
            "mins": "20 min",
            "tags": [
              "story",
              "interview"
            ],
            "prereqs": [
              "p-s1"
            ],
            "unlocks": [
              "p-s6-l2"
            ],
            "mechanism": "企业法务评审开源模型时，许可条款的细微差别直接决定能否合法商用与二次蒸馏。Apache 2.0 与 MIT 许可允许无门槛商用、修改权重及合成数据蒸馏；而部分社区许可内嵌四类隐性红线：超 7 亿月活需单独申请商用授权、衍生模型强制保留原始品牌命名、禁止用输出训练非同源竞品模型，以及针对特定法域（如欧盟多模态条款）的地域限制。同家族不同尺寸版本亦可能适用不同许可，上线前须逐条核验。",
            "formula": "开源权重商用合规三查：月活上限条款（如 Llama 7 亿 MAU）· 地域/行业禁令 · 合成数据蒸馏与衍生命名限制",
            "formulaNote": "法务合规是立项一票否决项，任何一项命中即须切换 Apache-2.0 / MIT 宽松许可模型或另签商业授权。",
            "masteryChecks": [
              "能在 2 分钟内核对 Apache 2.0、MIT 与主流社区许可在月活上限、命名与竞品训练上的区别",
              "能识别同系列模型按尺寸分叉的许可差异，避免小尺寸宽松而大尺寸受限引发上线违约",
              "能在内部评测与蒸馏合成数据立项前，主动排查上游 API 服务条款对输出二次训练的禁令"
            ],
            "pitfalls": [
              "看到模型托管在 Hugging Face 就默认可免费商用与蒸馏，上线后触发法务下架风险",
              "忽视闭源 API 条款中禁止使用输出训练竞品模型的约束，违规用商业 API 批量蒸馏自有模型"
            ],
            "resources": [
              {
                "kind": "故事",
                "title": "4-07 Meta：一份许可的四个条款与四种开放强度",
                "meta": "研发故事集 · 社区许可月活与地域红线",
                "href": "#/story/4-07",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              },
              {
                "kind": "故事",
                "title": "7-07 xAI：Grok 2 社区许可与竞品训练限制",
                "meta": "研发故事集 · 开源权重条款演变案例",
                "href": "#/story/7-07",
                "check": {
                  "type": "stories_min",
                  "count": 3
                }
              },
              {
                "kind": "面经",
                "title": "厂商披露边界与开源许可证法务追问",
                "meta": "大厂面经 iv-31 · 合规与锁定维度",
                "href": "#/interviews?qid=iv-31",
                "check": {
                  "type": "interview",
                  "id": "iv-31"
                }
              }
            ],
            "formulaKind": "decision"
          },
          {
            "id": "p-s1-r2",
            "code": "1D",
            "title": "旗舰横向对照与全球坐标",
            "sub": "闭源旗舰与开源推理同屏指标拆解",
            "kind": "战略研判",
            "mins": "20 min",
            "tags": [
              "core",
              "story"
            ],
            "prereqs": [
              "p-s1"
            ],
            "unlocks": [
              "p-s2-l1",
              "p-s5-l1"
            ],
            "mechanism": "脱离统一参照系看单家发布会宣传页极易失真，同屏横向对照才是比较厂商方案的一种方式。以 Gemini 2.5 Pro、o3 与 DeepSeek-R1 三款代表模型并排审视为例，决策者应按五层结构逐项核对：基础规格与披露完整度、上下文窗口与缓存折扣、思考模式与输出倍率、多模态与工具调用能力，以及私有化部署门槛。通过计算单位混合成本下的有效业务产出，才能识别真正具备替代价值的旗舰或中档主力。",
            "formula": "Value_{norm} = Quality_{task} / [P_{out} · r_{out} + P_{in} · (1 − r_{out})]",
            "formulaNote": "按业务真实输出占比 r_{out} 计算加权单价：若为摘要或检索问答，r_{out} 常低于 0.2，输入单价起主导作用。",
            "masteryChecks": [
              "能在横向对照台中同屏比对闭源旗舰与开放权重在透明度、上下文、缓存与工具层的差异",
              "能根据业务读写比例计算真实加权单价，发现中档模型以五分之一成本逼近旗舰的甜点区",
              "能形成标准一页纸选型对比矩阵，支撑跨部门研发与财务联合评审"
            ],
            "pitfalls": [
              "在输出占比极高的代码生成或慢思考场景中，误按输入挂牌单价对比不同模型的性价比",
              "盲目默认全站采购最贵旗舰模型，忽略中档主力（如 Sonnet、Flash 类）在 80% 流量上的高性价比"
            ],
            "resources": [
              {
                "kind": "对照",
                "title": "横向对照台：Gemini 2.5 Pro vs o3 vs DeepSeek-R1",
                "meta": "同屏多维规格、披露与部署路径横评",
                "href": "#/compare?a=gemini-2-5-pro&b=o3&c=deepseek-r1",
                "check": {
                  "type": "route_visit",
                  "id": "compare"
                }
              },
              {
                "kind": "地图",
                "title": "全球探索地图：按厂商与代际定位主力型号",
                "meta": "全站 154 模型架构库与 161 精编型号演进轴",
                "href": "#/globe",
                "check": {
                  "type": "route_visit",
                  "id": "globe"
                }
              },
              {
                "kind": "故事",
                "title": "2-05 中档反超旗舰：Claude 3.5 Sonnet 价目表重构",
                "meta": "研发故事集 · 五分之一价格逆袭案例",
                "href": "#/story/2-05",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 02",
        "stageTitle": "多模态能力边界与慢思考交互",
        "stageGoal": "了解慢思考推理模型与原生多模态的延迟和成本约束，建立快慢路由、15 秒等待交互承接、思考档位定价与下线日历治理框架。",
        "days": "Day 3–4",
        "spine": {
          "id": "p-s2",
          "code": "02",
          "title": "能力边界与交互范式总纲",
          "sub": "快慢双轨 · 延迟预算与多模态落地",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "interview",
            "journey"
          ],
          "prereqs": [
            "p-s1"
          ],
          "unlocks": [
            "p-s2-l1",
            "p-s2-l2",
            "p-s2-r1",
            "p-s2-r2",
            "p-s3"
          ],
          "mechanism": "进入测试时算力扩展与原生多模态时代后，AI 产品经理的核心命题从「写好一句提示词」转向「用交互架构消化模型物理约束」。慢思考模型靠拉长内部思维链突破数学、代码与复杂规划上限，但将首字延迟推高至 5–60 秒且隐性输出消耗放大数倍；原生多模态支持语音和画面实时流，却受限于帧率词元膨胀与弱网打断重连。唯有把准确度、延迟阈值与单次成本纳入统一效用函数，产品才能真正跑通留存。",
          "formula": "交互体验三角判据：任务交付准确率 × 端到端等待耐心上限（流式首字 ≤ 2s / 慢思考 ≤ 15s）× 单次调用成本上限",
          "formulaNote": "高于用户耐心上限的高分模型会导致流失；需通过快慢路由与思考过程流式反馈把等待转化为可见信任感。",
          "masteryChecks": [
            "能准确划分快思考直答、慢思考深推演与实时多模态三类能力各自适用的业务场景边界",
            "能在 PRD 中为每个核心功能写明 P50/P95 首字延迟、总耗时上限与单会话成本红线",
            "能向研发与管理层解释为何测试时算力并非越大越好，存在清晰的边际收益递减拐点"
          ],
          "pitfalls": [
            "跟风把所有对话入口默认切换为慢思考推理模型，导致普通客服问答耗时飙升、跳失率暴涨",
            "把高延迟归咎于前端渲染或网络抖动，未在产品设计阶段为推理思考链预留独立交互态"
          ],
          "resources": [
            {
              "kind": "闯关",
              "title": "第 07 关 · 推理模型：思维链与测试时计算",
              "meta": "交互微课 · 8 题慢思考核心机制自测",
              "href": "#/journey?stage=j7",
              "check": {
                "type": "journey",
                "id": "j7"
              }
            },
            {
              "kind": "节点",
              "title": "技术节点：混合思考与可调推理预算",
              "meta": "单权重双模式与思考档位演进拆解",
              "href": "#/tech/hybrid-thinking",
              "check": {
                "type": "tech_visit",
                "id": "hybrid-thinking"
              }
            },
            {
              "kind": "面经",
              "title": "慢思考推理模型的延迟预算与交互折中架构",
              "meta": "大厂面经 iv-33 · 交互与路由深挖",
              "href": "#/interviews?qid=iv-33",
              "check": {
                "type": "interview",
                "id": "iv-33"
              }
            }
          ],
          "formulaKind": "decision"
        },
        "leftBranches": [
          {
            "id": "p-s2-l1",
            "code": "2A",
            "title": "快思考与慢思考任务路由",
            "sub": "复杂度分流 · 避免简单题烧高价思考链",
            "kind": "交互范式",
            "mins": "25 min",
            "tags": [
              "interview",
              "story"
            ],
            "prereqs": [
              "p-s2",
              "p-s1-r2"
            ],
            "unlocks": [
              "p-s3-l1",
              "p-s4-l2"
            ],
            "mechanism": "生产流量通常服从二八分布：70%–85% 为闲聊、FAQ 改写与单跳信息抽取，只需轻量快模型在 500 ms 内首字响应；仅 15%–30% 的多步逻辑、跨文档矛盾核查或代码排障真正需要慢思考。优秀产品架构在网关层引入超低延迟路由分类器（小模型或规则加语义特征，耗时 < 30 ms），将简单流量拦截至低价快轨，同时对高难请求动态下发低、中、高思考档位，在维持综合准确率的同时将总账单压低 60% 以上。",
            "formula": "Cost_{route} = (1 − p_{hard}) · C_{fast} + p_{hard} · C_{slow} + C_{cls}",
            "formulaNote": "当难题比例 p_{hard} = 0.2 且慢轨单价 C_{slow} 为快轨 10 倍时，引入路由可将均摊成本压降至全慢轨的 28%。",
            "masteryChecks": [
              "能为真实业务流量设计至少 3 级复杂度路由规则，并量化路由误判导致的降级与返工成本",
              "能在混合思考单权重与快慢双模型路由之间权衡运维复杂度、风格一致性与前缀缓存复用",
              "能设计显式与隐式结合的升级触发机制（如用户点踩重答或低置信度自动升档重算）"
            ],
            "pitfalls": [
              "路由分类器本身调用大模型导致额外 800 ms 首字延迟，抵消了快慢分流的体验收益",
              "缺少路由误分兜底，把高价值复杂查询错误降级给弱模型且未向用户提供深度重算入口"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "技术节点：混合思考与动态推理强度路由",
                "meta": "核心原理 · 自适应推理预算机制",
                "href": "#/tech/hybrid-thinking",
                "check": {
                  "type": "tech_visit",
                  "id": "hybrid-thinking"
                }
              },
              {
                "kind": "面经",
                "title": "快慢双轨路由与延迟成本折中追问",
                "meta": "大厂面经 iv-33 · 流量分流量化算账",
                "href": "#/interviews?qid=iv-33",
                "check": {
                  "type": "interview",
                  "id": "iv-33"
                }
              },
              {
                "kind": "故事",
                "title": "1-06 推理扩展：把想多久变成可调旋钮",
                "meta": "研发故事集 · o3-mini 三档与 GPT-4.5 退场",
                "href": "#/story/1-06",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s2-l2",
            "code": "2B",
            "title": "15 秒延迟预算与思考 UX",
            "sub": "流式思考摘要 · 异步任务与中途打断",
            "kind": "交互范式",
            "mins": "25 min",
            "tags": [
              "interview",
              "case",
              "story"
            ],
            "prereqs": [
              "p-s2"
            ],
            "unlocks": [
              "p-s4-l2",
              "p-s5-r2"
            ],
            "mechanism": "慢思考模式下，隐藏思维链往往占据端到端耗时与输出账单的 70%–90%。交互心理学与线上留存数据表明，纯白屏等待超过 3–5 秒即触发显著流失，超过 15 秒必须脱离同步对话范式。成熟的思考 UX 分三层承接：1–3 秒即时返回意图确认与阶段状态；3–15 秒流式输出可折叠的脱敏思考摘要并支持随时打断改写；超过 15 秒的深度调研或代码重构直接转为异步后台任务，配合进度里程碑与完成通知。",
            "formula": "Lat_{E2E} = TTFT + (L_{think} + L_{ans}) · TPOT ≤ 15 s",
            "formulaNote": "以 TPOT = 25 ms/tok 计，15 秒同步交互红线最多容纳约 500–600 总输出词元，长推演必须转异步承接。",
            "masteryChecks": [
              "能依据 1 s / 3 s / 15 s 三道交互延迟红线，分别匹配流式直答、折叠思考态与异步任务队列",
              "理解模型展示的思维链存在忠实度偏差（公开系统卡曾录得 0.19），不将其作为审计唯一证据",
              "能为长耗时请求设计中途取消、参数修正与断点续跑机制，避免无效思考持续烧毁配额"
            ],
            "pitfalls": [
              "把未经脱敏的原始内部思维链直接裸露给终端用户，引发信息过载、系统提示泄露或合规投诉",
              "在超长文档首字延迟 12 秒场景下仍采用同步阻塞弹窗，未先做前缀缓存与阶段进度反馈"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "推理延迟拆解与流式思考交互设计标准",
                "meta": "大厂面经 iv-33 · 思考占比与 UX 分级",
                "href": "#/interviews?qid=iv-33",
                "check": {
                  "type": "interview",
                  "id": "iv-33"
                }
              },
              {
                "kind": "故事",
                "title": "2-06 扩展思考开关与 0.19 思维链忠实度自曝",
                "meta": "研发故事集 · Claude 3.7/4 思考交互边界",
                "href": "#/story/2-06",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "沙盘",
                "title": "128K 长上下文 TTFT 飙升 12 秒定位与治理",
                "meta": "生产决策沙盘 · 首字尾延迟止血实战",
                "href": "#/practice?mode=cases&case=case-ttft-128k",
                "check": {
                  "type": "case",
                  "id": "case-ttft-128k"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "p-s2-r1",
            "code": "2C",
            "title": "原生多模态语音视觉边界",
            "sub": "晚融合 vs 早期融合 · 视觉词元账单",
            "kind": "交互范式",
            "mins": "25 min",
            "tags": [
              "interview",
              "journey",
              "story"
            ],
            "prereqs": [
              "p-s2"
            ],
            "unlocks": [
              "p-s3-l1",
              "p-s4-r2"
            ],
            "mechanism": "多模态选型须先了解「外挂视觉编码器晚融合」与「端到端原生早期融合」两类架构的业务差异。语音交互方面，传统 ASR、LLM 和 TTS 三段串联的端到端延迟常超过 2–3 秒，也会丢失停顿与情绪线索；原生全双工语音流虽将响应压至数百毫秒并支持实时打断，却要求长连接状态维护，适合实时口语陪练，而不适合离线批量质检。视觉方面，高分辨率切片会瞬间推高输入词元，密集小字财报与票据识别仍需评估分辨率策略或传统 OCR 协同。",
            "formula": "N_{vis} = (H · W) / (P^2 · r_{merge})",
            "formulaNote": "1024×1024 图在 P = 14 与 2×2 合并下耗约 1,369 视觉词元，高帧率视频将极速推高账单。",
            "masteryChecks": [
              "能准确区分实时双向语音流与无状态音频请求响应各自适配的业务形态与基础设施开销",
              "能估算高分辨率截图、多页 PDF 转图与 1 fps 视频流对应的视觉词元账单与窗口占用",
              "能判断何时使用原生多模态直读版面、何时以传统 OCR 结合纯文本模型实现更低成本更高精度"
            ],
            "pitfalls": [
              "把 4K 原图或高频视频帧未经降采样直接喂给视觉模型，导致单次多模态请求成本飙升 10 倍以上",
              "在异步录音质检或客服摘要等离线场景强上昂贵的实时全双工语音接口，造成算力与连接双重浪费"
            ],
            "resources": [
              {
                "kind": "闯关",
                "title": "第 06 关 · 多模态：图文音进入同一网络",
                "meta": "交互微课 · 端到端语音与视觉通识",
                "href": "#/journey?stage=j6",
                "check": {
                  "type": "journey",
                  "id": "j6"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：原生多模态端到端架构",
                "meta": "从三段管线到统一词元流的能力变化",
                "href": "#/tech/t9",
                "check": {
                  "type": "tech_visit",
                  "id": "t9"
                }
              },
              {
                "kind": "面经",
                "title": "外挂 ViT 晚融合 vs 原生早期融合架构取舍",
                "meta": "大厂面经 iv-30 · 视觉词元核算与细粒度短板",
                "href": "#/interviews?qid=iv-30",
                "check": {
                  "type": "interview",
                  "id": "iv-30"
                }
              },
              {
                "kind": "故事",
                "title": "2-05 补上视觉、价目表与电脑操控公测",
                "meta": "研发故事集 · 视觉能力进入商业生产线",
                "href": "#/story/2-05",
                "check": {
                  "type": "stories_min",
                  "count": 4
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s2-r2",
            "code": "2D",
            "title": "思考档位定价与下线博弈",
            "sub": "输出计费倍率 · 两周停服日历与快照锁",
            "kind": "战略研判",
            "mins": "20 min",
            "tags": [
              "story"
            ],
            "prereqs": [
              "p-s2",
              "p-s1-l1"
            ],
            "unlocks": [
              "p-s3-l2",
              "p-s5-r1"
            ],
            "mechanism": "2025 年主流闭源厂商均将「思考时长」商品化为可配置、可计价的参数（如 effort 档位或 thinking budget 数值滑块），核心商业陷阱在于：挂牌输入输出单价看似未涨，但所有隐藏思维链词元一律按昂贵的输出单价全额计费，导致真实单次账单轻易膨胀 3–8 倍。同时，前沿模型迭代极速缩短了生命周期——从 GPT-4.5 四个月退场到部分旧版仅留两周关停窗口，未锁定日期快照且缺乏迁移缓冲的产品随时面临线上风格漂移或服务断崖。",
            "formula": "Bill_{think} = P_{in} · L_{in} + P_{out} · (L_{think} + L_{ans})",
            "formulaNote": "P_{out} 常为 P_{in} 的 4–5 倍，思考段 L_{think} 达答案 5 倍时单次账单陡增 5–8 倍。",
            "masteryChecks": [
              "能在预算测算中将不可见思考词元单独列项，并按业务场景设定硬性思考预算上限（budget cap）",
              "能在生产调用中强制锁定带日期的模型快照版本，杜绝使用漂移的 latest 别名引发静默回归",
              "能建立厂商下线日历预警机制，至少提前 4–6 周启动替代模型回归测试与提示词适配"
            ],
            "pitfalls": [
              "仅按最终展示给用户的回答字数估算推理模型账单，上线首月因隐藏思考词元超支数倍",
              "依赖前沿预览版模型直接承载核心营收流程，遭遇两周紧急下线通知时被迫裸切无评测模型"
            ],
            "resources": [
              {
                "kind": "故事",
                "title": "1-06 GPT-4.5 四个月下线与三档思考旋钮",
                "meta": "研发故事集 · 模型生命周期与定价迭代",
                "href": "#/story/1-06",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "故事",
                "title": "2-06 挂牌价不变但思考全按输出计费的商业逻辑",
                "meta": "研发故事集 · 预算上限与扩展思考计费",
                "href": "#/story/2-06",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              },
              {
                "kind": "故事",
                "title": "3-06 思考预算滑块与紧绷的两周旧版关停表",
                "meta": "研发故事集 · Gemini 2.5 混合推理与下线日历",
                "href": "#/story/3-06",
                "check": {
                  "type": "stories_min",
                  "count": 6
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 03",
        "stageTitle": "商业账本与私有化盈亏平衡",
        "stageGoal": "亲手算清真实生产账单：核算中英文词表倍率、多轮二次膨胀与前缀缓存杠杆，在月 5 亿至 150 亿 Token 规模下做出 API 与私有化硬件的理性决断。",
        "days": "Day 5–6",
        "spine": {
          "id": "p-s3",
          "code": "03",
          "title": "大模型商业 TCO 核算总账",
          "sub": "单位会话成本 · 毛利红线与算力杠杆",
          "kind": "核心主干",
          "mins": "30 min",
          "tags": [
            "core",
            "interview",
            "case"
          ],
          "prereqs": [
            "p-s2"
          ],
          "unlocks": [
            "p-s3-l1",
            "p-s3-l2",
            "p-s3-r1",
            "p-s3-r2",
            "p-s4"
          ],
          "mechanism": "传统 SaaS 的边际服务成本趋近于零，毛利率常达 75%–85%；而 AI 产品每次推理都在实时消耗 GPU 带宽与电费，可变算力极易击穿毛利红线。可信 TCO 总账须同时核算四项成本：词表差异导致的中英文通胀、多轮对话上下文的平方重传、昼夜 3–5 倍潮汐下的 GPU 真实利用率（仅 20%–35%），以及双活冗余与运维人力摊销。不懂算账的产品方案无法通过管理层终审。",
          "formula": "Margin_{gross} = 1 − (Tokens_{sess} · P_{mix} + Cost_{ops}) / ARPU_{sess}",
          "formulaNote": "健康 AI SaaS 毛利红线通常要求 ≥ 60%：若高粘性重度用户拉高单会话消耗，须引入分层额度或快慢路由止损。",
          "masteryChecks": [
            "能从日活、人均轮次、平均上下文与读写单价出发，在 5 分钟内手算产品月度推理账单与毛利率",
            "能识别重度用户逆向补贴风险，设计按量包、思考档位阶梯或分层路由保护单位经济模型",
            "能将硬件双活冗余、运维人力、评测开销与突发弹性全部纳入私有化 TCO 核算口径"
          ],
          "pitfalls": [
            "沿用传统互联网按固定服务器月租估算 AI 成本，忽视活跃度翻倍即导致推理账单线性甚至平方暴涨",
            "用单次问答的理论最低成本汇报商业计划书，漏算多轮历史重传、失败重试与护栏二次调用开销"
          ],
          "resources": [
            {
              "kind": "面经",
              "title": "闭源 API vs 开源私有化 TCO 盈亏平衡核算",
              "meta": "大厂面经 iv-32 · 白板精细算账标杆题",
              "href": "#/interviews?qid=iv-32",
              "check": {
                "type": "interview",
                "id": "iv-32"
              }
            },
            {
              "kind": "沙盘",
              "title": "月 5 亿 Token 业务：API 与私有化 TCO 决断",
              "meta": "生产决策沙盘 · ¥19,800 账单重构实战",
              "href": "#/practice?mode=cases&case=case-tco-500m",
              "check": {
                "type": "case",
                "id": "case-tco-500m"
              }
            },
            {
              "kind": "节点",
              "title": "技术节点：推理系统与显存带宽瓶颈",
              "meta": "理解成本背后的 Prefill/Decode 物理约束",
              "href": "#/tech/serving-systems",
              "check": {
                "type": "tech_visit",
                "id": "serving-systems"
              }
            }
          ],
          "formulaKind": "math",
          "checkHints": [
            "关键要点：月度账单 = DAU × 人均轮次 × (均输入 token × 输入单价 + 均输出 token × 输出单价) × 30，重点计入多轮历史重放膨胀与缓存折扣。",
            "关键要点：订阅制最怕前 5% 重度长文/慢思考用户吃光全部毛利，须靠分级路由、思考档位配额或超额按量包兜底单位经济模型。",
            "关键要点：私有化 TCO 不能只算 GPU 裸租金，必须按峰值 QPS 配卡并计入双活冗余、低谷闲置率、运维人力与评测成本。"
          ]
        },
        "leftBranches": [
          {
            "id": "p-s3-l1",
            "code": "3A",
            "title": "词表倍率与多轮输入膨胀",
            "sub": "中文分词溢价 · O(k²) 历史重传账单",
            "kind": "商业账本",
            "mins": "20 min",
            "tags": [
              "lab",
              "journey",
              "story"
            ],
            "prereqs": [
              "p-s3",
              "p-s2-l1",
              "p-s2-r1"
            ],
            "unlocks": [
              "p-s3-l2",
              "p-s4-l1"
            ],
            "mechanism": "同样的中文业务文本在不同分词器下账单可差出 1.5–2.5 倍：对中文优化充分的大词表常以 0.6–0.8 token/汉字压缩，而偏重英文的早期词表可能耗费 1.5–2.0 token/汉字，JSON 键名、代码缩进与表格排版更会显著拉高实际词元数。更大的隐性账单黑洞在于无状态对话协议：每次续聊都须把历史全文重新送入输入端，20 轮对话累计输入量可达单轮的 210 倍。不引入滑动窗口、摘要压缩或前缀缓存，长会话毛利将迅速转负。",
            "formula": "N_{in}(k) ≈ k · (k + 1) / 2 · T_{turn} · ρ_{tok}",
            "formulaNote": "第 k 轮累计输入按等差数列平方增长；ρ_{tok} 为词表倍率，实测中文业务语料须以真实 Tokenizer 计费为准。",
            "masteryChecks": [
              "能在分词实验室贴入真实中文业务提示词与 JSON 载荷，量化对比不同词表造成的真实成本差",
              "能手算 10 轮与 30 轮无状态对话的累计输入膨胀倍数，制定历史截断或分层记忆压缩策略",
              "理解长上下文标称百万窗口不等于低价使用，能预警输入阶梯加价档位引发的账单突变"
            ],
            "pitfalls": [
              "按「1 汉字等于 1 token」粗略拍脑袋做预算，导致 JSON 结构化与中英混排业务真实账单超标 60% 以上",
              "在多轮智能体中把每一步工具返回的完整 HTML 或原始日志原样拼进历史，引发输入词元指数失控"
            ],
            "resources": [
              {
                "kind": "实验",
                "title": "彩色分词实验室：实测中英文语料 Token 膨胀",
                "meta": "交互实验室 · 对比现代词表与字节回退倍率",
                "href": "#/labs?tab=tokenizer",
                "check": {
                  "type": "lab",
                  "id": "tokenizer"
                }
              },
              {
                "kind": "闯关",
                "title": "第 01 关 · 词元切分与自回归上下文基础",
                "meta": "交互微课 · 夯实词元计费原子单位直觉",
                "href": "#/journey?stage=j1",
                "check": {
                  "type": "journey",
                  "id": "j1"
                }
              },
              {
                "kind": "故事",
                "title": "3-05 窗口拉长的那一年，账单也跟着变长",
                "meta": "研发故事集 · 百万上下文与长短档位定价演变",
                "href": "#/story/3-05",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s3-l2",
            "code": "3B",
            "title": "前缀缓存命中率成本杠杆",
            "sub": "静态前缀置顶 · 写读价差与 TTL 衰减",
            "kind": "商业账本",
            "mins": "25 min",
            "tags": [
              "case",
              "story"
            ],
            "prereqs": [
              "p-s3",
              "p-s3-l1",
              "p-s2-r2"
            ],
            "unlocks": [
              "p-s4-l1"
            ],
            "mechanism": "Prompt Caching 是零精度损失降本提速的最强杠杆：主流云厂商与开源引擎对命中的静态前缀给予 50%–90% 折扣，并省去超长文档重复 Prefill 计算，将 TTFT 从十余秒压至亚秒级。但缓存命中极度脆弱——把动态时间戳、用户 ID 或随机变量错放系统提示开头，就会致整段哈希错位、命中率归零。此外显式缓存含写入溢价与 5–60 分钟 TTL，低复用流量盲目写入反而增支。",
            "formula": "Saving_{cache} = h · (1 − c_{hit}) − w_{prem} / N_{reuse}",
            "formulaNote": "若命中折价 c_{hit} = 0.1、写溢价 w_{prem} = 0.25，复用 ≥ 2 次且命中率 h ≥ 0.6 即净省。",
            "masteryChecks": [
              "能审查并重构 Prompt 拼装顺序：严格做到「全局静态指令 → 工具定义 → 长文档底稿 → 动态变量与问题」",
              "能根据显式缓存写入溢价、TTL 过期窗口与会话平均追问轮次，计算真实缓存净节省率",
              "理解前缀缓存对长上下文 TTFT 与同集群短请求 TPOT 抖动的双重拯救机制"
            ],
            "pitfalls": [
              "在 System Prompt 第一行注入精确到秒的当前时间或随机数，导致全站 Prefix Cache 命中率惨跌至 0%",
              "忽视多租户或低频单轮查询的 TTL 失效损耗，为只用一次的文档强制开启高写入费的显式缓存"
            ],
            "resources": [
              {
                "kind": "沙盘",
                "title": "128K 合同追问 TTFT 飙升 12 秒：前缀缓存治理",
                "meta": "生产决策沙盘 · 同文档 9.2 轮追问缓存复用",
                "href": "#/practice?mode=cases&case=case-ttft-128k",
                "check": {
                  "type": "case",
                  "id": "case-ttft-128k"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：检索增强与上下文工程缓存纪律",
                "meta": "静态前缀置顶与缓存失效根因剖析",
                "href": "#/tech/rag-context-engineering",
                "check": {
                  "type": "tech_visit",
                  "id": "rag-context-engineering"
                }
              },
              {
                "kind": "故事",
                "title": "5-05 硬盘上下文缓存如何改写 API 单位成本",
                "meta": "研发故事集 · DeepSeek 成本结构工程创新",
                "href": "#/story/5-05",
                "check": {
                  "type": "stories_min",
                  "count": 5
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "p-s3-r1",
            "code": "3C",
            "title": "API 与私有化盈亏沙盘",
            "sub": "月 5 亿 Token 决策 · 潮汐利用率陷阱",
            "kind": "商业账本",
            "mins": "30 min",
            "tags": [
              "case",
              "interview",
              "core"
            ],
            "prereqs": [
              "p-s3",
              "p-s1-l2"
            ],
            "unlocks": [
              "p-s3-r2",
              "p-s4-r1"
            ],
            "mechanism": "「月耗 5 亿 Token 选 API 还是私有化」是企业立项最常算错的账。月 5 亿词元折合全天均值仅约 193 tok/s，单套双活高可用 GPU 节点月租动辄数万美元，叠加工日潮汐导致的 20%–35% 实际均值利用率与专职 SRE 人力，自建单价常反超分层闭源 API 数倍。经验盈亏线通常在日耗 3 亿–5 亿词元（月百亿级）以上；中等流量更优解是以快慢分层路由、前缀缓存与脱敏网关先砍 70% 账单。",
            "formula": "Cost_{self} = [N_{GPU} · P_{hr} · (1 + α_{ops})] / (3.6 × 10^{−3} · TPS_{peak} · U_{avg})",
            "formulaNote": "结果单位为每百万 Token 自建成本；生产必须代入真实日均利用率 U_{avg}（0.20–0.35）与双活卡数 N_{GPU}。",
            "masteryChecks": [
              "能在月 5 亿与月 150 亿 Token 两个典型量级下，独立完成 API 与私有化部署的盈亏平衡核算",
              "能识别无高可用冗余、用峰值吞吐除以月租、漏算运维人力三大私有化立项经典财务造假点",
              "能区分合规驱动的私有化（数据不出域刚需）与成本驱动的私有化，避免拿错误理由强上集群"
            ],
            "pitfalls": [
              "按 24 小时 100% 满载理论 TPS 测算私有化单价，上线后因夜间零流量与双活冗余导致真实成本飙高 5 倍",
              "在仅有 1 名应用后端的小团队强推自建 70B 集群，遭遇高峰显存 OOM 与引擎崩溃拖垮主业务迭代"
            ],
            "resources": [
              {
                "kind": "沙盘",
                "title": "月 5 亿 Token 决断：闭源 API vs 私有化开源 TCO",
                "meta": "生产决策沙盘 · 60/30/10 流量分层重构",
                "href": "#/practice?mode=cases&case=case-tco-500m",
                "check": {
                  "type": "case",
                  "id": "case-tco-500m"
                }
              },
              {
                "kind": "面经",
                "title": "日耗 5 亿 Token 场景 API 与自部署白板核算",
                "meta": "大厂面经 iv-32 · 峰谷比与 HA 冗余追问",
                "href": "#/interviews?qid=iv-32",
                "check": {
                  "type": "interview",
                  "id": "iv-32"
                }
              },
              {
                "kind": "沙盘",
                "title": "70B 模型上线高并发 OOM 抢救与显存底线",
                "meta": "生产决策沙盘 · 体会自建推理运维隐性代价",
                "href": "#/practice?mode=cases&case=case-oom-70b",
                "check": {
                  "type": "case",
                  "id": "case-oom-70b"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s3-r2",
            "code": "3D",
            "title": "主流 GPU 与国产算力选型",
            "sub": "H100·H20·4090 带宽墙与迁移成本",
            "kind": "商业账本",
            "mins": "25 min",
            "tags": [
              "interview",
              "lab"
            ],
            "prereqs": [
              "p-s3",
              "p-s1-l2",
              "p-s3-r1"
            ],
            "unlocks": [
              "p-s6-l2"
            ],
            "mechanism": "私有化算力采购不能只盯宣传册峰值 TFLOPS，须区分瓶颈在算力受限（长窗 Prefill）还是显存带宽受限（Decode）。H100 SXM 算力与互联均衡，是高并发与 Prefill 主力；H20 算力虽仅约 H100 的 15%，但凭 96 GB 显存与 4.0 TB/s 带宽，单机 8 卡即可塞下 671B FP8 MoE 并在解码阶段胜出性价比；评估国产算力则须将算子适配周期与迁移人力摊销进 TCO。",
            "formula": "TPS_{decode} ≤ BW_{HBM} / Bytes_{active}",
            "formulaNote": "低并发逐词解码严格受限于 HBM 显存带宽 BW_{HBM} 与每步搬运的激活权重字节 Bytes_{active}，而非峰值算力。",
            "masteryChecks": [
              "能解释为何 H20 在算力大降条件下仍能在 DeepSeek-V3/R1 等 MoE 模型解码中胜出性价比",
              "能用 136 开源有参显存模型计算器快速反推 8B/32B/70B/671B 在 FP8/INT4 与目标并发下的最低卡数",
              "能列出评估国产算力部署的 4 项工程硬门槛（算子覆盖、量化精度损益、框架版本与迁移人力）"
            ],
            "pitfalls": [
              "只比较 GPU 纸面峰值 TFLOPS 采购推理硬件，忽略显存容量装不下或 HBM 带宽拖慢逐字吐字速度",
              "采购消费级 4090 搭建企业高并发服务却忽略无 ECC 纠错、PCIe 互联瓶颈与机房维保合规限制"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "主流 GPU 与国产算力推理部署系统选型框架",
                "meta": "大厂面经 iv-36 · H100/H20/A100/国产卡横评",
                "href": "#/interviews?qid=iv-36",
                "check": {
                  "type": "interview",
                  "id": "iv-36"
                }
              },
              {
                "kind": "实验",
                "title": "136 开源有参显存模型计算器：测算多卡与量化并发上限",
                "meta": "交互实验室 · 导出硬件选型与显存余量表",
                "href": "#/labs?tab=vram",
                "check": {
                  "type": "lab",
                  "id": "vram"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：推理系统与 Roofline 带宽墙",
                "meta": "PagedAttention、连续批处理与 PD 分离",
                "href": "#/tech/serving-systems",
                "check": {
                  "type": "tech_visit",
                  "id": "serving-systems"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 04",
        "stageTitle": "场景架构决策树与确定性交付",
        "stageGoal": "掌握企业级 AI 应用的四层演进纪律：厘清长上下文缓存与混合 RAG 边界、Agent 权限与失败降级、80% 业务不该盲目微调的 ROI 判据及结构化确定性交付。",
        "days": "Day 7–8",
        "spine": {
          "id": "p-s4",
          "code": "04",
          "title": "四层应用架构选型决策树",
          "sub": "提示 · 检索 · 代理 · 微调递增成本阶梯",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "journey"
          ],
          "prereqs": [
            "p-s3"
          ],
          "unlocks": [
            "p-s4-l1",
            "p-s4-l2",
            "p-s4-r1",
            "p-s4-r2",
            "p-s5"
          ],
          "mechanism": "一线 AI 产品架构的核心纪律是「按复杂度递增阶梯做减法」：优先用提示工程与少样本示例验证基线（天数级交付）；知识实时变动或规模超窗时接入 RAG 检索增强（周级交付）；需要跨系统读写与多步决策时再上受控 Agent 编排；仅当特定风格、严格格式内化或边缘小模型降本存在硬 ROI 时才启动微调。严禁跳过底层归因盲目升级架构复杂度——用最轻架构守住质量门槛，才能把迭代速度与毛利留在自己手里。",
          "formula": "应用架构四级升级阶梯：1. 提示词与结构化输出 → 2. 长窗缓存 / 混合 RAG → 3. 工具编排 Agent → 4. 确有稳定缺口才上 LoRA 微调",
          "formulaNote": "坚持“能用低阶方案解决绝不越级堆复杂度”的架构减法纪律，每升一级必须有归因数据证明低阶方案已触顶。",
          "masteryChecks": [
            "能依据知识时效性、动作读写需求、延迟上限与预算规模，为任一业务画出四层架构选型路径",
            "能在需求评审中先做失败归因（提示模糊、证据漏检或能力不足），再决定是否引入更重架构",
            "能清晰划定确定性代码逻辑与概率性模型推理的职责边界，不让大模型承担规则引擎的工作"
          ],
          "pitfalls": [
            "把多智能体编排或模型微调当成炫技 KPI，用重型架构解决原本优化系统提示与检索即可攻克的问题",
            "将底层模型能力不足与外围 RAG 检索失败混为一谈，导致预算反复错配在无效换模上"
          ],
          "resources": [
            {
              "kind": "闯关",
              "title": "第 10 关 · 智能体、RAG 与模型评测边界",
              "meta": "交互微课 · 8 题应用架构核心判据",
              "href": "#/journey?stage=j10",
              "check": {
                "type": "journey",
                "id": "j10"
              }
            },
            {
              "kind": "节点",
              "title": "技术节点：评测方法论与微调选型矩阵",
              "meta": "四层演进路径与投产门禁拆解",
              "href": "#/tech/eval-finetune-matrix",
              "check": {
                "type": "tech_visit",
                "id": "eval-finetune-matrix"
              }
            },
            {
              "kind": "题库",
              "title": "智能体与系统架构情景题（先通 2 题校准直觉）",
              "meta": "进阶情景题库 · systems 专题演练",
              "href": "#/practice?domain=systems",
              "check": {
                "type": "scenario_domains",
                "domains": [
                  "systems"
                ],
                "count": 2
              }
            }
          ],
          "formulaKind": "decision",
          "checkHints": [
            "关键要点：按“提示工程 → 长窗缓存/RAG → 工具 Agent → 微调”由轻到重逐级选型，匹配业务知识更新频率、延迟上限与开发维护预算。",
            "关键要点：需求评审先做坏案归因：规则不清改提示、知识缺失补 RAG、需外部写动作加 Agent、风格/小模型提速才做微调。",
            "关键要点：金额计费、权限鉴权、风控熔断等必须 100% 确定的逻辑交由传统代码执行，大模型只负责非结构化理解与草拟。"
          ]
        },
        "leftBranches": [
          {
            "id": "p-s4-l1",
            "code": "4A",
            "title": "长窗缓存与混合 RAG 边界",
            "sub": "语料规模 · 更新频率与中段迷失 ROI",
            "kind": "架构选型",
            "mins": "30 min",
            "tags": [
              "interview",
              "case"
            ],
            "prereqs": [
              "p-s4",
              "p-s3-l1",
              "p-s3-l2"
            ],
            "unlocks": [
              "p-s5-l1",
              "p-s6-l1"
            ],
            "mechanism": "百万上下文并非宣告 RAG 死亡，二者有清晰边界。语料小于 50K–100K 词元且同份文档高频追问时，全量入窗叠加前缀缓存开发极快；面对十万份制度、分钟级更新工单或行级权限隔离，长窗口成本高，也容易出现中段信息遗漏，须走 BM25 加向量双路召回、RRF 融合与重排漏斗的混合 RAG。生产审计显示，RAG 幻觉超六成源于检索漏检而非基座模型不够强。",
            "formula": "BE_{rag} = (C_{idx} + C_{ops}) / [Q_{mon} · (L_{full} − L_{rag}) · P_{in} · (1 − h)]",
            "formulaNote": "BE_{rag} 为建库回本周期（月）；当月查询量 Q_{mon} 越大、全量与切片词元差越大、缓存命中 h 越低时，RAG 越占优。",
            "masteryChecks": [
              "能依据语料规模、更新频率、行级权限隔离与单文档复用率，判定该走长窗缓存还是混合 RAG",
              "能拆解企业 RAG 幻觉率的双层归因：先看检索 Recall@K，再看有证据条件下的生成忠实度",
              "理解产品型号、错误码与制度条号场景为何纯向量检索易失灵，必须补齐 BM25 词法混合召回"
            ],
            "pitfalls": [
              "看到 RAG 幻觉率高达 28% 就立刻花 3 倍预算换顶级闭源模型，却未发现 38.8% 黄金证据根本未被召回",
              "忽略企业文档的部门行级访问权限，将跨权限全量知识直接灌入共享长上下文造成敏感数据越权泄露"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "技术节点：检索增强与上下文工程核心机制",
                "meta": "BM25+向量混合召回与中段迷失治理",
                "href": "#/tech/rag-context-engineering",
                "check": {
                  "type": "tech_visit",
                  "id": "rag-context-engineering"
                }
              },
              {
                "kind": "面经",
                "title": "生产级 RAG 混合检索、RRF 与切分粒度解耦",
                "meta": "大厂面经 iv-25 · 漏斗架构与评测归因",
                "href": "#/interviews?qid=iv-25",
                "check": {
                  "type": "interview",
                  "id": "iv-25"
                }
              },
              {
                "kind": "沙盘",
                "title": "企业知识库 RAG 幻觉率 28% 根因治理沙盘",
                "meta": "生产决策沙盘 · 500 题归因避免盲目换模",
                "href": "#/practice?mode=cases&case=case-rag-hallucination",
                "check": {
                  "type": "case",
                  "id": "case-rag-hallucination"
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s4-l2",
            "code": "4B",
            "title": "智能体权限与失败降级设计",
            "sub": "读写隔离 · 人类确认闸门与有界重试",
            "kind": "架构选型",
            "mins": "30 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "p-s4",
              "p-s2-l1",
              "p-s2-l2"
            ],
            "unlocks": [
              "p-s5-r2",
              "p-s6-l1"
            ],
            "mechanism": "长程 Agent 上线的最大隐忧在于多步错误连乘放大与上下文腐烂：若单步工具执行可靠率为 92%，连续 10 步全对概率便跌破 44%，且冗余工具回包迅速稀释关键指令信噪比。可靠的企业级 Agent 产品设计必须执行四条铁律：将工具按只读、可逆写、不可逆外发三级隔离；高危写操作强制挂接人类确认闸门（HITL）并携带分布式幂等键防重放；为循环设置最大步数、超时与费用熔断上限；失败时优雅降级为草稿建议或转人工工单而非死循环烧钱。",
            "formula": "P_{succ}(S) = p_{step}^S;   Risk_{act} = P_{err} · Blast · (1 − Gate_{HITL})",
            "formulaNote": "步数 S 呈指数压缩端到端成功率，设计原则是尽量合并确定性步骤、缩短 S 并对高爆炸半径动作强制置入人工审批。",
            "masteryChecks": [
              "能为所有 Agent 工具划分三级权限矩阵，明确哪些动作可自动静默执行、哪些必须用户二次确认",
              "能设计有界步数上限、循环死锁检测、单任务费用封顶与可解释的降级回退交互态",
              "能识别长程轨迹中的上下文腐烂与间接提示注入风险，要求隔离不可信外部网页/文档回包"
            ],
            "pitfalls": [
              "把发邮件、删数据或发起退款等不可逆写接口直接裸露给模型自主触发，引发线上资损事故",
              "允许 Agent 在工具报错后无限自我重试，几分钟内耗尽日预算却未向用户输出任何可用结果"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "技术节点：智能体与工具编排安全边界",
                "meta": "Function Calling、MCP 与权限沙盒拆解",
                "href": "#/tech/agent-orchestration",
                "check": {
                  "type": "tech_visit",
                  "id": "agent-orchestration"
                }
              },
              {
                "kind": "面经",
                "title": "长程 Agent 上下文腐烂与分层记忆压缩架构",
                "meta": "大厂面经 iv-27 · 信噪比衰减与压缩治理",
                "href": "#/interviews?qid=iv-27",
                "check": {
                  "type": "interview",
                  "id": "iv-27"
                }
              },
              {
                "kind": "面经",
                "title": "Tool Calling 并发编排、有界恢复与幂等性",
                "meta": "大厂面经 iv-28 · 写操作防重放与熔断设计",
                "href": "#/interviews?qid=iv-28",
                "check": {
                  "type": "interview",
                  "id": "iv-28"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "p-s4-r1",
            "code": "4C",
            "title": "反盲目微调的 ROI 判据",
            "sub": "80% 业务止步提示与 RAG · 微调真实门槛",
            "kind": "架构选型",
            "mins": "25 min",
            "tags": [
              "case"
            ],
            "prereqs": [
              "p-s4",
              "p-s3-r1"
            ],
            "unlocks": [
              "p-s5-r1"
            ],
            "mechanism": "一线企业实践中，约 80% 筹划微调的项目最终被证明得不偿失。核心误区在于企图用 SFT/LoRA 向模型灌输高频变动的业务事实——微调擅长固化特定输出风格、领域表达规范、复杂工具调用习惯，或将强模型能力蒸馏进 7B–32B 轻量模型以在高流量下大幅降本，却极不擅长保证事实记忆准确与实时更新。此外微调隐性成本极高：高质量清洗标注、防通用能力灾难遗忘评测，以及每半年底座升级后整套权重被迫重新训练的维护税。",
            "formula": "Payback_{ft} = (C_{data} + C_{train} + C_{eval}) / [Q_{mon} · (C_{api} − C_{ft})]",
            "formulaNote": "若微调数据治理与评测投入需超 6 个月才能通过单次推理价差回本，通常应延后立项，因基座半年迭代已抹平优势。",
            "masteryChecks": [
              "能清晰界定微调的 3 个合法场景（风格格式内化、超大流量小模型蒸馏降本、私有协议遵循）与禁区",
              "能在批准微调立项前，强制要求团队先跑通 Prompt+RAG 基线并拥有 ≥ 300 条高质量黄金评测集",
              "能核算底座模型换代导致的微调权重折旧周期，避免投入三个月训出已被新开源底座超越的旧版模型"
            ],
            "pitfalls": [
              "企图把每天更新的商品价格、促销规则或企业规章制度通过微调写进权重，导致知识过期与严重幻觉",
              "只算租卡训练几千元的显性算力费，漏算数据清洗标注、通用能力退化验证与重训迭代的人力总账"
            ],
            "resources": [
              {
                "kind": "节点",
                "title": "技术节点：微调决策矩阵与投产前评估门禁",
                "meta": "Prompt / RAG / LoRA / RL 理性选型纪律",
                "href": "#/tech/eval-finetune-matrix",
                "check": {
                  "type": "tech_visit",
                  "id": "eval-finetune-matrix"
                }
              },
              {
                "kind": "沙盘",
                "title": "RAG 幻觉治理：为何先修检索而非微调或换模",
                "meta": "生产决策沙盘 · 数据驱动否定盲目立项",
                "href": "#/practice?mode=cases&case=case-rag-hallucination",
                "check": {
                  "type": "case",
                  "id": "case-rag-hallucination"
                }
              },
              {
                "kind": "题库",
                "title": "系统选型情景题（累计答对 3 题检验 ROI 判据）",
                "meta": "进阶情景题库 · 反盲目微调与检索排障",
                "href": "#/practice?domain=systems",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "systems"
                  ],
                  "count": 3
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s4-r2",
            "code": "4D",
            "title": "结构化输出与确定性交付",
            "sub": "约束解码零破损 · 采样控制与延迟权衡",
            "kind": "架构选型",
            "mins": "20 min",
            "tags": [
              "interview",
              "lab"
            ],
            "prereqs": [
              "p-s4",
              "p-s2-r1"
            ],
            "unlocks": [
              "p-s5-r1",
              "p-s6-l1"
            ],
            "mechanism": "大模型接入 ERP、CRM 或审批流时，哪怕 2% 的 JSON 语法破损都会致下游链路报错。仅靠提示词祈祷无法达标，须落三层确定性工程：解码层启用基于 FSM/CFG 的约束解码（Structured Outputs）保证语法 100% 合法；抽取分类任务将 Temperature 压至 0–0.2 抑制漂移；防范复杂嵌套 Schema 拖慢语法编译并挤占推理空间——先输出 reasoning 字段再落结论枚举。",
            "formula": "P_{valid} = 1 − (1 − p_{schema})^m;   Lat_{cfg} = Lat_{base} + T_{fsm}",
            "formulaNote": "无约束下靠 m 次重试兜底会拉高尾延迟与账单；启用约束解码虽零语法破损，须控制复杂正则导致的首次编译开销 T_{fsm}。",
            "masteryChecks": [
              "能区分普通提示词约束与底层语法约束解码（FSM/CFG）在语法零破损与语义正确上的各自边界",
              "理解强制首字段直接输出分类标签会压缩推演空间，懂得通过字段顺序设计兼顾结构合规与推理质量",
              "能针对事实抽取、工单路由与文案创意三类场景分别设定合理的 Temperature 与 Top-p 参数档位"
            ],
            "pitfalls": [
              "误以为开启 Structured Outputs 就能消灭事实幻觉，忽视语法合法的 JSON 照样可以填入编造的金额与日期",
              "把极度复杂的多层嵌套动态 Schema 每次请求实时下发，触发云端语法图反复编译导致首字延迟飙升"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "结构化输出与约束解码零幻觉原理及延迟陷阱",
                "meta": "大厂面经 iv-26 · FSM/CFG 与推理质量权衡",
                "href": "#/interviews?qid=iv-26",
                "check": {
                  "type": "interview",
                  "id": "iv-26"
                }
              },
              {
                "kind": "实验",
                "title": "采样分布实验室：调节 Temperature 与 Top-p",
                "meta": "交互实验室 · 直观验证严谨抽取与创意边界",
                "href": "#/labs?tab=sampling",
                "check": {
                  "type": "lab",
                  "id": "sampling"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：智能体工具 Schema 与确定性校验",
                "meta": "参数类型校验与宿主层执行隔离",
                "href": "#/tech/agent-orchestration",
                "check": {
                  "type": "tech_visit",
                  "id": "agent-orchestration"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 05",
        "stageTitle": "识破刷榜水分与灰度升级体系",
        "stageGoal": "建立独立于厂商宣传册的私有评测体系：拆穿 Pass@1 与 Cons@64 跑分口径、校正自动裁判偏置，用 Golden Eval Set 与在线业务 KPI 用于模型迭代。",
        "days": "Day 9–10",
        "spine": {
          "id": "p-s5",
          "code": "05",
          "title": "私有评测体系与防污染总纲",
          "sub": "告别盲信公榜 · 业务切片门禁流水线",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "interview",
            "journey"
          ],
          "prereqs": [
            "p-s4"
          ],
          "unlocks": [
            "p-s5-l1",
            "p-s5-l2",
            "p-s5-r1",
            "p-s5-r2",
            "p-s6"
          ],
          "mechanism": "在基准饱和与脚手架包装泛滥的当下，公榜高分与真实业务表现之间常存在 15–30 个百分点的巨大鸿沟。公榜失真源自三大结构性偏差：静态公开题库被预训练或后训练语料污染、厂商用高倍率采样或专有脚手架抬升宣传分数，以及通用题分布与企业长尾脏数据严重错配。真正掌控模型选型话语权的团队，都把「持续演进的私有评测流水线」视为核心数据资产——没有自有标尺，每次新模型发布都只能被动听信厂商故事。",
          "formula": "公榜与线上落差三源拆解：公开题集数据污染 + 评测脚手架（多采样/外挂工具）差异 + 真实用户长尾脏数据分布偏移",
          "formulaNote": "发布会跑分领先 5 个点不等于业务提升 5 个点；私有留存金标集是抹平三类失真的唯一标尺。",
          "masteryChecks": [
            "能系统拆解公榜高分在真实业务落空的三类根因，拒绝仅凭发布会柱状图拍板全量换模",
            "能构建「确定性代码断言 → 标定自动裁判 → 抽样人工盲审」三级低成本高置信评测漏斗",
            "能在新产品立项第一周同步排期建设私有基准集，将其纳入日常发版与提示词改动的硬门禁"
          ],
          "pitfalls": [
            "仅凭个人在对话框里随手测试 5–10 条主观感受（Vibe Check）就决定切换主力生产模型",
            "一套私有测试集用满一年从不滚动更新，导致团队针对静态题面过度调优而丧失线上泛化能力"
          ],
          "resources": [
            {
              "kind": "闯关",
              "title": "第 10 关 · 识破跑分口径与评测防污染",
              "meta": "交互微课 · 评测水分与偏置通识检验",
              "href": "#/journey?stage=j10",
              "check": {
                "type": "journey",
                "id": "j10"
              }
            },
            {
              "kind": "节点",
              "title": "技术节点：评测方法论与私有基准防过拟合",
              "meta": "静态基准污染治理与动态滚雪球体系",
              "href": "#/tech/eval-finetune-matrix",
              "check": {
                "type": "tech_visit",
                "id": "eval-finetune-matrix"
              }
            },
            {
              "kind": "面经",
              "title": "基准数据污染识别与自动裁判偏置校正",
              "meta": "大厂面经 iv-29 · 评测防坑高频必考题",
              "href": "#/interviews?qid=iv-29",
              "check": {
                "type": "interview",
                "id": "iv-29"
              }
            }
          ],
          "formulaKind": "mentalModel",
          "checkHints": [
            "关键要点：公榜高分落空多源于三点：题库泄露污染、多采样/工具脚手架不对等、业务脏数据与长尾场景分布偏移。",
            "关键要点：三级漏斗降本增效：先用确定性单测/正则筛格式与规则 → 再用经人工标定的自动裁判跑全量 → 高风险与分歧切片交人工盲审。",
            "关键要点：产品立项首周即同步沉淀 100–300 条覆盖主干/坏案/拒答的私有 Golden Eval Set，作为提示与换模的硬发布门禁。"
          ]
        },
        "leftBranches": [
          {
            "id": "p-s5-l1",
            "code": "5A",
            "title": "拆穿刷榜口径与基准污染",
            "sub": "Pass@1 与多采样刷榜污染诊断",
            "kind": "评测治理",
            "mins": "25 min",
            "tags": [
              "interview",
              "story"
            ],
            "prereqs": [
              "p-s5",
              "p-s1-r2",
              "p-s4-l1"
            ],
            "unlocks": [
              "p-s5-l2",
              "p-s6-r1"
            ],
            "mechanism": "读懂厂商发布图表的第一习惯是先读底部小号脚注。同一道数学或编程难题，单次采样 Pass@1 与 64 次并行投票 Cons@64（或启用搜索、代码执行沙盒与多代理重排脚手架）之间的得分可相差 15–25 个百分点，但后者对应的推理成本与耗时往往翻涨数十倍，线上绝无可能全量照搬。面对静态基准污染，决策者应优先交叉核验按月滚动更新的无污染动态榜单，并在私有测试集上做数值微扰与同义改写测试——背题模型在参数微调后得分会断崖下跌。",
            "formula": "Pass@k ≈ 1 − (1 − p)^k",
            "formulaNote": "单次通过率仅 p = 0.30 的模型，靠 k = 16 次并行采样配合验证器即可将表面 Pass@16 推高至 99.7%，极具迷惑性。",
            "masteryChecks": [
              "能识别发布图脚注中的 Pass@1、Cons@64、高思考档位与外部工具脚手架口径混比套路",
              "能设计「数值扰动 + 实体替换 + 时间截断」三步污染探测实验，识破背题型刷榜模型",
              "能在横向对照选型中强制把全部候选模型拉回同一预算、同一工具开关与单次采样口径复测"
            ],
            "pitfalls": [
              "拿 A 厂开启工具加 64 路投票的宣传分，直接对比 B 厂纯文本单次采样 Pass@1 分数做出错误采购",
              "把高分 SWE-bench 或奥数榜单表现直接等价于企业客服、中文合同提取或表格清洗能力"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "数据污染识别与静态榜单失真拆解",
                "meta": "大厂面经 iv-29 · 污染诊断与动态基准",
                "href": "#/interviews?qid=iv-29",
                "check": {
                  "type": "interview",
                  "id": "iv-29"
                }
              },
              {
                "kind": "对照",
                "title": "横向对照台：核验三款旗舰模型的统一口径",
                "meta": "同屏对照工具态、窗口与披露细节",
                "href": "#/compare?a=gemini-2-5-pro&b=o3&c=deepseek-r1",
                "check": {
                  "type": "route_visit",
                  "id": "compare"
                }
              },
              {
                "kind": "故事",
                "title": "1-06 搜网与代码执行进入思维链如何改写跑分脚注",
                "meta": "研发故事集 · 拆解工具辅助与纯权重分界",
                "href": "#/story/1-06",
                "check": {
                  "type": "stories_min",
                  "count": 6
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s5-l2",
            "code": "5B",
            "title": "自动裁判偏置与标定工程",
            "sub": "位置 · 长度 · 自我偏好校正与人工抽检",
            "kind": "评测治理",
            "mins": "25 min",
            "tags": [
              "interview"
            ],
            "prereqs": [
              "p-s5",
              "p-s5-l1"
            ],
            "unlocks": [
              "p-s5-r1",
              "p-s5-r2"
            ],
            "mechanism": "强模型充当 LLM-as-a-Judge 可将千条评估压至分钟级，但裸用存在三大系统误差：位置偏置（偏好首位候选，胜率偏移 10%–20%）、长度偏置（偏好冗长废话）与自我偏好（同家族裁判偏爱自身 10%–15%）。工业标定须用四道防线：成对盲评执行 AB/BA 双向互换取均值；将 1–10 宽泛打分拆为二值原子量表；优先跨家族评审；并抽检 5%–10% 样本校核与领域专家的 Kappa 一致性（要求 κ ≥ 0.75）。",
            "formula": "Win_{debias} = 0.5 · [P(A ≻ B | A, B) + (1 − P(B ≻ A | B, A))]",
            "formulaNote": "通过正反两次位置互换并扣除不一致平局样本，可系统性抵消自动裁判的位置偏置，再辅以专家 Kappa 校准。",
            "masteryChecks": [
              "能准确说出 LLM-as-a-Judge 三大经典偏置的量化量级，并给出对应的工程校正手段",
              "能把宽泛的「回答是否有帮助（1–5 分）」改写为 4–6 条可客观判定的二值原子检查项",
              "能计算自动裁判与业务专家标注的 Cohen's Kappa 一致性，在一致性滑坡时及时重标裁判提示词"
            ],
            "pitfalls": [
              "用待测模型自身或其同源闭源旗舰充当唯一裁判，导致选型评审系统性偏向该厂商全家桶",
              "只用单一总分评价复杂业务回复，导致回复越写越冗长说教、裁判分升高而线上用户反而流失"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "LLM-as-a-Judge 位置、长度与自我偏好校正",
                "meta": "大厂面经 iv-29 · 双向互换与量表标定",
                "href": "#/interviews?qid=iv-29",
                "check": {
                  "type": "interview",
                  "id": "iv-29"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：自动化裁判流水线与人工标定纪律",
                "meta": "确定性断言优先与原子 Rubric 设计",
                "href": "#/tech/eval-finetune-matrix",
                "check": {
                  "type": "tech_visit",
                  "id": "eval-finetune-matrix"
                }
              },
              {
                "kind": "题库",
                "title": "评测防坑情景题（累计答对 4 题检验读榜免疫）",
                "meta": "进阶情景题库 · systems 专题评测题",
                "href": "#/practice?domain=systems",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "systems"
                  ],
                  "count": 4
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "p-s5-r1",
            "code": "5C",
            "title": "换代回归集与灰度切流",
            "sub": "黄金回归集 · 影子流量与防漂移门禁",
            "kind": "评测治理",
            "mins": "25 min",
            "tags": [
              "interview",
              "case",
              "story"
            ],
            "prereqs": [
              "p-s5",
              "p-s2-r2",
              "p-s4-r1",
              "p-s4-r2",
              "p-s5-l2"
            ],
            "unlocks": [
              "p-s6-l2",
              "p-s6-r1"
            ],
            "mechanism": "新模型公榜更高却直切线上常酿故障，根因在提示词漂移：不同代次模型对措辞敏感度、拒答阈值与格式习惯迥异。可靠换代须建分层 Golden Eval Set（300–1,000 样本：50% 主干流量、30% 历史坏案回归永不删除、20% 边界对抗，每季换新 15%–20%）。上线严守四步门禁：离线全切片无退化放行 → 零风险影子流量双跑比对 → 分批灰度放量 → 异常自动回滚熔断。",
            "formula": "换模发版门禁规则：核心切片（高频/高危/拒答）零显著回退 ∧ P99 延迟不破 SLA ∧ 影子流量无异常后再按 5%→25%→100% 切流",
            "formulaNote": "禁止用全量平均分掩盖关键高危切片退化；每次换模必须保留一键回切旧版本的路由开关。",
            "masteryChecks": [
              "能按 50% 主干 / 30% 历史坏案 / 20% 对抗边界结构搭建并维护滚动更新的 Golden Eval Set",
              "能设计影子流量零客诉对比方案，在真实生产流量下提前暴露格式破损、延迟尖峰与费用超支",
              "能明确定义灰度放量节奏与自动回滚熔断阈值（JSON 破损率、拒答飙升或 P99 超 SLA）"
            ],
            "pitfalls": [
              "只看总平均分上升 2% 就放行升级，忽略 VIP 合同解析或敏感词拒答子切片骤降 12% 引发投诉",
              "修好一次线上 Badcase 后未将其沉淀进回归集，三个月后模型换代时同款事故再次重演"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "Golden Eval Set 建设与模型升级灰度流水线",
                "meta": "大厂面经 iv-35 · 切片门禁与影子流量",
                "href": "#/interviews?qid=iv-35",
                "check": {
                  "type": "interview",
                  "id": "iv-35"
                }
              },
              {
                "kind": "故事",
                "title": "3-06 紧绷关停表下的快速回归与无痛迁模",
                "meta": "研发故事集 · 应对两周下线窗口的工程纪律",
                "href": "#/story/3-06",
                "check": {
                  "type": "stories_min",
                  "count": 6
                }
              },
              {
                "kind": "沙盘",
                "title": "500 题黄金评测集驱动 RAG 质量治理实战",
                "meta": "生产决策沙盘 · 分切片归因与验收红线",
                "href": "#/practice?mode=cases&case=case-rag-hallucination",
                "check": {
                  "type": "case",
                  "id": "case-rag-hallucination"
                }
              }
            ],
            "formulaKind": "decision"
          },
          {
            "id": "p-s5-r2",
            "code": "5D",
            "title": "离线分数与线上 KPI 对齐",
            "sub": "采纳率 · 转人工率与净留存归因",
            "kind": "评测治理",
            "mins": "20 min",
            "tags": [
              "interview",
              "case",
              "story"
            ],
            "prereqs": [
              "p-s5",
              "p-s2-l2",
              "p-s4-l2",
              "p-s5-l2"
            ],
            "unlocks": [
              "p-s6-r2"
            ],
            "mechanism": "离线评测分刷到 95% 却拉不动线上留存与付费，是 AI 产品团队最典型的指标脱节。必须建立从离线代理指标到在线业务北极星的映射与相关性校验：代码助手看采纳率与留存提交率而非单测合成题分；客服助手看一次解决率、转人工率与 24 小时复联率；交易或营销助手看转化增量与单位获客成本。由于用户显式点赞点踩往往高度稀疏（常低于 2%），须结合隐式行为信号（复制、二次追问改写、中途打断放弃）构建数据飞轮，持续反哺离线黄金集。",
            "formula": "Corr_{align} = Cov(Eval_{off}, KPI_{on}) / (σ_{off} · σ_{on}) ≥ 0.70",
            "formulaNote": "定期校验多版本迭代间离线分与线上核心 KPI 的相关性；若长期低于 0.70，说明离线量表维度已偏离真实用户价值。",
            "masteryChecks": [
              "能为代码、客服、检索与创作四类 AI 产品分别定义离线代理指标与线上核心 KPI 映射表",
              "能利用复制率、追问重算率、采纳编辑距离与中途中断率等隐式信号弥补显式反馈稀疏",
              "能建立线上负反馈自动聚类回流机制，每周将高频新坏案筛选入库更新 Golden Eval Set"
            ],
            "pitfalls": [
              "仅靠显式点赞率评估线上体验，忽视 98% 沉默用户遭遇挫败后直接关闭页面流失的幸存者偏差",
              "把实验室离线刷分当成最终交付目标，缺乏 A/B 实验验证新模型是否真正改善了业务转化或成本效率"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "灰度观测指标与离线评测的对齐",
                "meta": "大厂面经 iv-35 · 指标熔断与数据飞轮",
                "href": "#/interviews?qid=iv-35",
                "check": {
                  "type": "interview",
                  "id": "iv-35"
                }
              },
              {
                "kind": "故事",
                "title": "2-07 真实长程实测与离线基准的落差警示",
                "meta": "研发故事集 · 售货机实测揭示长程稳态差距",
                "href": "#/story/2-07",
                "check": {
                  "type": "stories_min",
                  "count": 6
                }
              },
              {
                "kind": "沙盘",
                "title": "单位经济账与线上业务 KPI 联动决断",
                "meta": "生产决策沙盘 · 质量、成本与毛利同步达标",
                "href": "#/practice?mode=cases&case=case-tco-500m",
                "check": {
                  "type": "case",
                  "id": "case-tco-500m"
                }
              }
            ],
            "formulaKind": "math"
          }
        ]
      },
      {
        "stageNo": "STAGE 06",
        "stageTitle": "风控护栏与 AI PM 终面验收",
        "stageGoal": "收拢企业级上线最后防线：按 L1–L3 三级幻觉容忍度部署多层 Guardrails、以多模型路由打破供应商锁定，并通过大厂面经三轮追问与四维能力雷达完成终面验收。",
        "days": "Day 11–12",
        "spine": {
          "id": "p-s6",
          "code": "06",
          "title": "企业级上线验收与风控总纲",
          "sub": "护栏合规 · 容灾切换与总监级决断",
          "kind": "核心主干",
          "mins": "25 min",
          "tags": [
            "core",
            "interview"
          ],
          "prereqs": [
            "p-s5"
          ],
          "unlocks": [
            "p-s6-l1",
            "p-s6-l2",
            "p-s6-r1",
            "p-s6-r2"
          ],
          "mechanism": "企业级 AI 产品从演示原型迈向规模化商用，最后也是最陡峭的一道门槛是风控治理与业务连续性。任何大语言模型都是概率生成器，不存在绝对零幻觉权重；真正能签字上线的系统，靠的是用确定性外围护栏收缩错误爆炸半径，用多模型抽象网关化解厂商断供与涨价风险，用数据脱敏与合规边界守住法律底线。收官阶段将前五阶的战略、交互、账本、架构与评测串联为可执行上线清单，并以总监级面经盲测完成最终考核。",
          "formula": "企业级上线风控三原则：高危写操作必须确定性代码兜底 · 按业务容错度划定 L1–L3 护栏 · 建立成本熔断与多厂商热备降级",
          "formulaNote": "把概率性推理限制在“理解与草拟”，把金额核算、权限审批与合规红线严格锁死在确定性代码层。",
          "masteryChecks": [
            "能出具一份覆盖安全护栏、合规数据流、降级容灾与成本熔断的企业级 AI 上线准入检查表",
            "能清晰阐述为何核心风控红线、费率计算与审批裁决必须剥离模型、由确定性代码独立执行",
            "能将战略选型、TCO 算账、评测防坑与风控护栏整合成结构化叙事，从容应对高管与终面质询"
          ],
          "pitfalls": [
            "试图靠往系统提示词里叠加「严禁胡编」「请绝对遵守合规」等口号替代工程级输入输出护栏",
            "上线前未演练主模型 API 限流或区域故障切换预案，导致上游抖动直接演变为全站不可用 P0 事故"
          ],
          "resources": [
            {
              "kind": "面经",
              "title": "企业级幻觉容忍度分级与多层防御护栏架构",
              "meta": "大厂面经 iv-34 · 爆炸半径与低延迟风控",
              "href": "#/interviews?qid=iv-34",
              "check": {
                "type": "interview",
                "id": "iv-34"
              }
            },
            {
              "kind": "节点",
              "title": "技术节点：Constitutional AI 与原则对齐边界",
              "meta": "理解模型内生安全对齐与外围护栏的分工",
              "href": "#/tech/constitutional-ai",
              "check": {
                "type": "tech_visit",
                "id": "constitutional-ai"
              }
            },
            {
              "kind": "专栏",
              "title": "30 天大模型四角色备战路线与刻意跳过清单",
              "meta": "精读专栏 · 校准 AI 产品岗面试交付口径",
              "href": "#/blog/30-day-llm-interview-prep-four-roles",
              "check": {
                "type": "route_visit",
                "id": "blog"
              }
            }
          ],
          "formulaKind": "decision",
          "checkHints": [
            "关键要点：企业级上线准入单必须涵盖：输入防注入与脱敏、事实溯源/拒答护栏、P99 降级方案、单日成本熔断线与数据合规流向。",
            "关键要点：大语言模型本质是概率采样器，永远存在非零幻觉率，核心账务/审批/风控红线必须剥离模型交由确定性代码裁决。",
            "关键要点：高管/终面汇报按“业务目标 → 四维选型与 TCO 账 → 私有评测基线 → 分级风控与灰度预案”四个环节展开。"
          ]
        },
        "leftBranches": [
          {
            "id": "p-s6-l1",
            "code": "6A",
            "title": "L1–L3 幻觉容忍与多层护栏",
            "sub": "爆炸半径分级 · 规则外置与低延迟防线",
            "kind": "风控验收",
            "mins": "25 min",
            "tags": [
              "interview",
              "story"
            ],
            "prereqs": [
              "p-s6",
              "p-s4-l1",
              "p-s4-l2",
              "p-s4-r2"
            ],
            "unlocks": [
              "p-s6-r1",
              "p-s6-r2"
            ],
            "mechanism": "业务对幻觉容忍度须按爆炸半径划 L1–L3 三级（对齐企业级护栏标准）：L1 创意辅助与内部草稿仅做轻量引用标注与基础安全过滤；L2 知识问答与对外客服要求 Grounded RAG 强制句级溯源、置信门槛拒答与 NLI 忠实度核查；L3 金融医疗、法务合规与具真实写权限的 Agent 严禁模型充当最终裁决者，必须剥离至确定性规则引擎并加设人工审批闸门（HITL）。工程严守延迟预算：输入侧用正则、PII 脱敏与轻量分类器（< 50 ms）拦截注入；输出侧流式分块异步审计，避免护栏把 500 ms 回答拖成 4 秒。",
            "formula": "Lat_{total} = Lat_{in} + Lat_{llm} + Lat_{out} ≤ SLA_{tier}",
            "formulaNote": "输入护栏 Lat_{in} 应控在 50 ms 内，高风险场景采用边流式缓冲边异步审计，在风控深度与首字体验间取稳态解。",
            "masteryChecks": [
              "能将自家业务所有 AI 触点精准映射至 L1–L3 三级幻觉容忍矩阵，匹配差异化护栏深度与 SLA",
              "能识别直接提示注入与间接文档注入两类攻击路径，在输入输出与工具执行三层布设独立防线",
              "能监测护栏自身的「误拒率（False Refusal）」与漏拦率双指标，防止过度风控杀死正常业务转化"
            ],
            "pitfalls": [
              "对全部低风险和极高风险场景套用同一套重型大模型裁判护栏，既拖垮响应速度又大幅推高账单",
              "只盯有害内容漏放率却不测边缘合规请求的误拒率，开启扩展思考或安全升级后导致正常问答频遭拒答"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "L1–L3 幻觉容忍度分级与多层 Guardrails 架构",
                "meta": "大厂面经 iv-34 · 输入输出与工具三层防线",
                "href": "#/interviews?qid=iv-34",
                "check": {
                  "type": "interview",
                  "id": "iv-34"
                }
              },
              {
                "kind": "节点",
                "title": "技术节点：Constitutional AI 审慎对齐机制",
                "meta": "可审计原则对齐与安全层级边界",
                "href": "#/tech/constitutional-ai",
                "check": {
                  "type": "tech_visit",
                  "id": "constitutional-ai"
                }
              },
              {
                "kind": "故事",
                "title": "2-06 扩展思考抬高边缘误拒与 ASL-3 安全启用",
                "meta": "研发故事集 · 真实系统卡安全风险披露",
                "href": "#/story/2-06",
                "check": {
                  "type": "stories_min",
                  "count": 6
                }
              }
            ],
            "formulaKind": "math"
          },
          {
            "id": "p-s6-l2",
            "code": "6B",
            "title": "防厂商锁定与数据不出域",
            "sub": "统一网关容灾 · 脱敏网关与主权合规",
            "kind": "风控验收",
            "mins": "25 min",
            "tags": [
              "interview",
              "case",
              "story"
            ],
            "prereqs": [
              "p-s6",
              "p-s1-l1",
              "p-s1-r1",
              "p-s3-r2",
              "p-s5-r1"
            ],
            "unlocks": [
              "p-s6-r1",
              "p-s6-r2"
            ],
            "mechanism": "企业级采购的长期安全垫来自「可替代性」。为防范单一闭源厂商断供、限流、单方涨价或突发停服，架构层应抽象统一模型网关（兼容标准协议与 MCP 工具层），至少保持「主闭源 + 备闭源或同级开源」的双轨热备，并将提示词模板与评估基准同版本管理以压缩迁移耗时。面对金融、政企与跨国业务的数据不出域与 PII 隐私红线，优先采用「PII 自动掩码脱敏网关 + 零数据留存（ZDR）企业云托管」组合；仅当监管明令物理隔离时再落地全私有化集群。",
            "formula": "Avail_{multi} = 1 − (1 − A_1) · (1 − A_2);   Cost_{lock} = T_{mig} · Burn_{team}",
            "formulaNote": "主备双通道各 99.5% 可用时联合可用性跃升至 99.9975%；压缩迁移周期 T_{mig} 至两周内是打破厂商锁定议价的关键。",
            "masteryChecks": [
              "能设计主备多模型降级路由策略（含错误码熔断、配额切换与降级提示词映射表）",
              "能准确区分零数据留存协议（ZDR）、VPC 私有云托管、PII 脱敏网关与物理隔离本地集群四档合规方案",
              "能在商业合同评审中主动争取数据不用于训练条款、下线通知缓冲期与跨区域多云备选渠道"
            ],
            "pitfalls": [
              "把客户提出 PII 隐私合规诉求直接等同于必须重资产自建机房，错失零留存企业云加脱敏网关的轻量合规解",
              "名义上接入了多模型网关，但从未在备用模型上跑过 Golden Eval Set，真正主通道故障切换后输出全面崩坏"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "供应商锁定系数评估与多阵营生态制衡",
                "meta": "大厂面经 iv-31 · 防锁定策略与采购议价",
                "href": "#/interviews?qid=iv-31",
                "check": {
                  "type": "interview",
                  "id": "iv-31"
                }
              },
              {
                "kind": "故事",
                "title": "2-07 多云渠道、MCP 协议与接口级解耦策略",
                "meta": "研发故事集 · 企业云托管与生态兼容格局",
                "href": "#/story/2-07",
                "check": {
                  "type": "stories_min",
                  "count": 7
                }
              },
              {
                "kind": "故事",
                "title": "4-07 开源兼容接口如何消解工具链锁定",
                "meta": "研发故事集 · 标准化协议层价值",
                "href": "#/story/4-07",
                "check": {
                  "type": "stories_min",
                  "count": 7
                }
              },
              {
                "kind": "沙盘",
                "title": "5 亿 Token 业务如何兼顾 PII 合规与低成本",
                "meta": "生产决策沙盘 · 脱敏网关替代盲目自建集群",
                "href": "#/practice?mode=cases&case=case-tco-500m",
                "check": {
                  "type": "case",
                  "id": "case-tco-500m"
                }
              }
            ],
            "formulaKind": "math"
          }
        ],
        "rightBranches": [
          {
            "id": "p-s6-r1",
            "code": "6C",
            "title": "AI 产品大厂面经三轮盲测",
            "sub": "战略·TCO·慢思考·评测·护栏·灰度六题",
            "kind": "风控验收",
            "mins": "40 min",
            "tags": [
              "interview",
              "core"
            ],
            "prereqs": [
              "p-s6",
              "p-s5-l1",
              "p-s5-r1",
              "p-s6-l1",
              "p-s6-l2"
            ],
            "unlocks": [
              "p-s6-r2"
            ],
            "mechanism": "一线大厂 AI 产品总监与资深选型岗的终面，已全面告别背诵概念定义，转而采用「单题三轮压力追问」检验真实落地厚度：第一轮考结构化框架（七厂定位、TCO 口径、慢思考路由、护栏分层）；第二轮立刻甩出边界反例逼你白板算账（潮汐利用率跌至 25%、思考段占账单 85%、公榜分数与线上背离）；第三轮追问组织落地与止损复盘（预算砍半如何保 SLA、模型紧急停服如何无感切换）。须遮挡参考答案限时口述，逐项核对核心判分点清零盲区。",
            "formula": "AI 产品终面四模块答题框架：厂商战略取舍 → Token/TCO 财务算账 → 私有防污染评测 → L1–L3 幻觉风控与上线治理",
            "formulaNote": "每道面试题按“业务结论先行 → 数量级核算依据 → 反例边界与降级兜底”三步作答，不空谈概念。",
            "masteryChecks": [
              "能在遮挡答案条件下，每题 3 分钟内结构化口述 iv-31 至 iv-36 六大 AI 产品核心专题",
              "面对面试官二轮反例追问时，能当场写出盈亏平衡、延迟拆解、偏置校正与发布门禁核心关系式",
              "能将自身过往项目改写为「业务问题 → 归因数据 → 架构减法 → 成本与 KPI 量化收益」案例"
            ],
            "pitfalls": [
              "面试回答堆砌最新模型热词与发布会宣传语，却被追问单会话成本、延迟预算或失败回退时当场卡壳",
              "只用眼睛浏览标准答案产生「已掌握错觉」，缺少限时无提示口述与反例追问实战演练"
            ],
            "resources": [
              {
                "kind": "面经",
                "title": "盲测 01：七大厂商技术优势与选型矩阵",
                "meta": "大厂面经 iv-31 · 限时 3 分钟三轮追问",
                "href": "#/interviews?qid=iv-31",
                "check": {
                  "type": "interview",
                  "id": "iv-31"
                }
              },
              {
                "kind": "面经",
                "title": "盲测 02：API vs 私有化 TCO 盈亏白板核算",
                "meta": "大厂面经 iv-32 · 潮汐利用率与冗余追问",
                "href": "#/interviews?qid=iv-32",
                "check": {
                  "type": "interview",
                  "id": "iv-32"
                }
              },
              {
                "kind": "面经",
                "title": "盲测 03：L1–L3 幻觉护栏与爆炸半径治理",
                "meta": "大厂面经 iv-34 · 低延迟风控架构追问",
                "href": "#/interviews?qid=iv-34",
                "check": {
                  "type": "interview",
                  "id": "iv-34"
                }
              },
              {
                "kind": "面经",
                "title": "盲测 04：Golden Eval Set 与灰度换代流水线",
                "meta": "大厂面经 iv-35 · 切片门禁与防漂移追问",
                "href": "#/interviews?qid=iv-35",
                "check": {
                  "type": "interview",
                  "id": "iv-35"
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：在盲测模式覆盖 iv-31 至 iv-36 六大核心专题（厂商优势、API vs 私有化 TCO、慢思考 UX、企业护栏、回归灰度、GPU 选型）。",
              "关键要点：被追问反例时能当场给出盈亏平衡点估算、15 秒延迟拆解（TTFT+思考+回答）、AB 位置去偏公式与灰度回滚条件。",
              "关键要点：项目案例突出“归因数据驱动的架构减法”与上线前后可验证的 KPI/毛利/延迟量化收益。"
            ]
          },
          {
            "id": "p-s6-r2",
            "code": "6D",
            "title": "情景压测与四维雷达验收",
            "sub": "全站 6 道情景题 · 生产案例分析",
            "kind": "风控验收",
            "mins": "35 min",
            "tags": [
              "case",
              "core"
            ],
            "prereqs": [
              "p-s6",
              "p-s5-r2",
              "p-s6-l1",
              "p-s6-l2",
              "p-s6-r1"
            ],
            "unlocks": [],
            "mechanism": "学习的目标不是读完所有卡片，而是在陌生生产故障与预算博弈中做出高胜率决策。终极验收要求完成全站智能体、RAG、缓存与评测专题全部 6 道进阶情景压测题，并在两场高拟真生产决策沙盘（月 5 亿 Token 预算决断、企业知识库 28% 幻觉治理）中完成端到端止血拍板。对照架构边界、商业账本、评测治理与风控交付四维能力雷达，任何单维短板低于 85% 均须回溯对应阶段节点复盘错题，直至形成可迁移的肌肉记忆。",
            "formula": "产品决策结业四项核验：情景压测（智能体与评测 6/6）· TCO 与 RAG 双沙盘过关 · 核心产品面经 ≥ 6 题盲测吃透",
            "formulaNote": "木桶短板决定上线成败：选型、财务、评测、风控四维均需过线，方具备独立主笔企业级 AI 立项评审的能力。",
            "masteryChecks": [
              "独立答对「智能体与评测」专题全部 6 道高阶情景压测题，并完成所有历史错题清零复盘",
              "在月 5 亿 Token 与 RAG 幻觉治理两场生产决策沙盘中给出无预算浪费、无风控漏洞的终极方案",
              "能够独立主笔一份涵盖选型矩阵、TCO 测算、Golden Eval Set 与 L1–L3 分级护栏的企业级 AI 立项文档"
            ],
            "pitfalls": [
              "只刷高正确率的舒适区维度（如厂商格局），长期回避 TCO 算账与 RAG 归因等偏定量短板",
              "答错情景题后仅扫一眼正确选项了事，未把错因沉淀为自己的上线检查清单与评审提问模板"
            ],
            "resources": [
              {
                "kind": "题库",
                "title": "通关「智能体与评测」专题全部 6 道进阶情景题",
                "meta": "情景题库验收 · 四维能力雷达校准",
                "href": "#/practice?domain=systems",
                "check": {
                  "type": "scenario_domains",
                  "domains": [
                    "systems"
                  ],
                  "count": 6
                }
              },
              {
                "kind": "沙盘",
                "title": "终极沙盘 01：月 5 亿 Token TCO 架构拍板",
                "meta": "生产决策沙盘 · 商业账本终极验收",
                "href": "#/practice?mode=cases&case=case-tco-500m",
                "check": {
                  "type": "case",
                  "id": "case-tco-500m"
                }
              },
              {
                "kind": "沙盘",
                "title": "终极沙盘 02：RAG 幻觉率 28% 归因与止血",
                "meta": "生产决策沙盘 · 评测与架构协同验收",
                "href": "#/practice?mode=cases&case=case-rag-hallucination",
                "check": {
                  "type": "case",
                  "id": "case-rag-hallucination"
                }
              },
              {
                "kind": "面经",
                "title": "AI 产品高阶面经验收：至少闭卷吃透 6 道选型、TCO 与评测真题",
                "meta": "面经盲测验收 · 结构化口述达标",
                "href": "#/interviews?role=product",
                "check": {
                  "type": "interview_min",
                  "count": 6
                }
              }
            ],
            "formulaKind": "decision",
            "checkHints": [
              "关键要点：进阶情景题库「智能体与评测」6/6 全通且错题本清零，能快速辨识评测污染、裁判偏置与越权注入隐患。",
              "关键要点：在月 5 亿 Token TCO 与 RAG 幻觉 28% 两场决策沙盘中首答达标，杜绝盲目私有化买卡或盲目启动全参微调。",
              "关键要点：能独立主笔一份含选型矩阵、财务 TCO 测算、Golden Eval Set 规格与 L1–L3 护栏的企业级 AI 立项评审文档。"
            ]
          }
        ]
      }
    ]
  }
};
