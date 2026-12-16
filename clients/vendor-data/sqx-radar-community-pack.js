/* ============================================================================
   三七弦 · 前沿雷达实测与一手架构社区扩展包 (sqx-radar-community-pack.js)
   契约：window.SQX_RADAR_COMMUNITY_PACK = { version, posts }
   v2.2 精装升级：为全部 24 篇雷达笔记补齐 6 类均衡封面原型（coverArchetype）与
                 精装结构字段（keyPoints / compareRows / codeSnippet / archNodes），
                 100% 兼容既有字段，同步深化正文与图卡专业质感。
   数据依据：971 模型前沿雷达数据库（2,479 条核验评测 + 600 份架构规格 + 462 条实时报价）
             与 154 模型知识库一手 config.json 核验参数。
   质量红线：去 AI 味、零裸 TeX、零孤立右花括号、零虚构闭源参数（闭源严格标注 not_public）、
             与内置 24 篇笔记零 ID / 零选题重复。
   ============================================================================ */
(function (global) {
  'use strict';

  var POSTS = [
  {
    "id": "radar-iv-01",
    "category": "interview",
    "categoryLabel": "面经复盘",
    "title": "推理量化专项面复盘：AWQ 保护 1% 显著通道与 SmoothQuant 迁移推导",
    "author": {
      "name": "陆峥",
      "role": "量化与编译工程师",
      "tier": "PRO",
      "initial": "陆"
    },
    "createdAt": "2026-12-14 09:20",
    "aspectRatio": "3/4",
    "coverTheme": "amber",
    "coverKicker": "INTERVIEW · PTQ QUANTIZATION",
    "coverHeadline": "推理量化专项面\nAWQ 与 SmoothQuant",
    "coverMetric": "1% 显著通道",
    "coverSub": "激活离群值成因 · 数学等价缩放 · W4A16 与 W8A8 分界",
    "coverVisual": "formula-card",
    "slides": [
      {
        "title": "高频第一问：同样 4-bit，为什么 AWQ 不直接保护大权重？",
        "kicker": "SLIDE 01 · ACTIVATION-AWARE",
        "visualType": "formula-card",
        "headline": "决定量化误差的不是权重自身幅度，而是对应输入激活列的峰值",
        "metric": "sⱼ = max(|Xⱼ|)^α",
        "formula": "Y = X W = (X · diag(s)⁻¹) · (diag(s) · W)",
        "points": [
          "百亿以上模型在少数固定输入特征维存在幅值高出均值数十倍的激活离群值（Outlier Channels）。",
          "AWQ 仅依据少量校准集激活幅值挑出约 1% 的关键通道，放大对应权重再在上一层逆缩放，实现硬件友好保护。",
          "相比把 1% 权重单独存 FP16 的混合精度排布，逐通道缩放不需要稀疏索引内核，直接走统一 INT4 解包路径。"
        ]
      },
      {
        "title": "第二追问：SmoothQuant 解决的是 W4A16 还是 W8A8 的难题？",
        "kicker": "SLIDE 02 · MIGRATION DIFFICULTY",
        "visualType": "compare-bars",
        "headline": "把激活的陡峭尖峰按系数 α 均匀搬运到平滑的权重矩阵上",
        "metric": "α ≈ 0.5 均衡点",
        "formula": "sⱼ = max(|Xⱼ|)^α / max(|Wⱼ|)^(1−α)",
        "points": [
          "W8A8 需要同时量化权重与激活以吃满 INT8/FP8 Tensor Core，但激活离群峰会把整张张量的动态范围撑爆。",
          "SmoothQuant 通过离线等价变换把激活尖峰压低、权重方差小幅抬升，使两者都能平稳落入 8-bit 表示区间。",
          "面试官常追问：为什么不能对所有模型一律设 α = 0.5？当模型激活尖峰极强（如 GLM 系列）时需上调 α 至 0.75。"
        ]
      },
      {
        "title": "工程选型收口：什么时候选 W4A16，什么时候选 W8A8 FP8？",
        "kicker": "SLIDE 03 · DEPLOYMENT DECISION",
        "visualType": "checklist",
        "headline": "低并发带宽区选 W4A16，高并发算力区选原生 W8A8 FP8",
        "metric": "Batch 拐点划分",
        "points": [
          "个人工作站与低并发服务处于带宽受限区，W4A16 将权重搬运量压至 BF16 的四分之一，延迟收益最直接。",
          "H100 / H200 线上高并发场景若用 W4A16 仍须反量化回 FP16 计算，吞吐反而不如原生 W8A8 FP8。",
          "上线验收必须对代码、数学与长上下文多跳检索单独建回归集，不可只凭通用困惑度放行。"
        ]
      }
    ],
    "body": "近期两家模型厂的推理优化面都将量化拆解列为核心考察项。面试官较少追问论文年份，而是直接给出 70B 模型的校准掉点日志，要求现场界定 AWQ、GPTQ 与 SmoothQuant 的代数前提与硬件边界。\n\n以下三页卡片按「显著通道判据 → 迁移缩放系数 → 带宽/算力拐点」递进拆解：先讲明逐通道等价缩放如何规避混合精度稀疏存储，再以 H100 并发拐点区分 W4A16 与原生 W8A8 FP8，即可把整轮追问稳妥收束。",
    "tags": [
      "AWQ",
      "SmoothQuant",
      "推理量化",
      "面经复盘"
    ],
    "likes": 312,
    "saves": 279,
    "comments": [
      {
        "id": "c-riv01-1",
        "author": "许舟",
        "tier": "PRO",
        "text": "把 AWQ 不做混合精度稀疏存储的原因讲透了，上次面试正好被问到硬件解包对齐。",
        "time": "3小时前"
      },
      {
        "id": "c-riv01-2",
        "author": "白露",
        "tier": "FREE",
        "text": "SmoothQuant 的 α 调节和 W4A16/W8A8 分界线非常清晰，直接收藏背诵。",
        "time": "1小时前"
      }
    ],
    "linkedRoute": {
      "type": "interview",
      "id": "iv-37",
      "label": "精读面经 · 推理期 PTQ 量化核心机理"
    },
    "coverArchetype": "interview-dossier",
    "keyPoints": [
      "输入激活离群值主导量化误差",
      "逐通道等价缩放避开稀疏内核",
      "高并发算力区切原生 FP8"
    ],
    "compareRows": [
      {
        "label": "W4A16 (AWQ)",
        "before": "BF16 140 GB",
        "after": "INT4 36.1 GB",
        "delta": "带宽省 74%"
      },
      {
        "label": "SmoothQuant α",
        "before": "激活峰值 60+",
        "after": "双侧齐平 3.0",
        "delta": "适配 W8A8"
      },
      {
        "label": "吞吐拐点 (H100)",
        "before": "B ≤ 16 带宽墙",
        "after": "B ≥ 64 算力墙",
        "delta": "W8A8 反超"
      }
    ]
  },
  {
    "id": "radar-iv-02",
    "category": "interview",
    "categoryLabel": "面经复盘",
    "title": "超长上下文训练面复盘：Ring Attention 与 DeepSpeed Ulysses 通信量对照",
    "author": {
      "name": "顾临",
      "role": "分布式训练工程师",
      "tier": "LIFETIME",
      "initial": "顾"
    },
    "createdAt": "2026-12-13 22:10",
    "aspectRatio": "4/5",
    "coverTheme": "indigo",
    "coverKicker": "INTERVIEW · CONTEXT PARALLELISM",
    "coverHeadline": "超长序列并行面\nRing vs Ulysses",
    "coverMetric": "1M 上下文训练",
    "coverSub": "环形点对点传递 · All-to-All 头切分 · 混合 CP 拓扑",
    "coverVisual": "flow-mini",
    "slides": [
      {
        "title": "第一问：为什么 128K–1M 训练不能只靠 TP 硬撑？",
        "kicker": "SLIDE 01 · ACTIVATION WALL",
        "visualType": "metric-poster",
        "headline": "单条 1M 序列的激活显存远超单机 8 卡，且 TP 跨机通信代价过高",
        "metric": "TP 限机内 NVLink",
        "points": [
          "TP 每层前后都要做高频率 AllReduce，跨节点走 InfiniBand 会迅速把集群有效算力利用率拖垮。",
          "Context Parallelism（CP）沿序列维切分样本，让单条超长文档平摊到多张显卡上独立维护局部激活。",
          "面试关键追问：因果掩码下前半段序列计算量远小于后半段，直接均分序列会造成严重负载倾斜。"
        ]
      },
      {
        "title": "第二问：Ring Attention 与 DeepSpeed Ulysses 本质差异在哪？",
        "kicker": "SLIDE 02 · RING VS ULYSSES",
        "visualType": "compare-bars",
        "headline": "Ring 绕环传 KV 块靠计算掩盖；Ulysses 靠 All-to-All 换维度切头",
        "metric": "受限 n_kv 头数",
        "formula": "Ulysses: [S/P, H] ⇄ All-to-All ⇄ [S, H/P]",
        "points": [
          "Ring Attention 每步向下一张卡异步发送本地 K/V 块并同步做局部 FlashAttention，对头数无硬上限。",
          "Ulysses 在注意力前后各做一次 All-to-All，将序列切分转为注意力头切分，单次通信量更低但并发度受制于 KV 头数。",
          "在 GQA-8 模型上，纯 Ulysses 最多切 8 路，否则会产生重复 KV 通信。"
        ]
      },
      {
        "title": "第三问：百万窗口工程最优解与 ZigZag 负载均衡",
        "kicker": "SLIDE 03 · HYBRID USP & ZIGZAG",
        "visualType": "checklist",
        "headline": "机内 Ulysses + 机间 Ring 混合，并按首尾配对消除因果三角失衡",
        "metric": "ZigZag 2× 均衡",
        "points": [
          "把序列首块与尾块配对分给同一张卡（ZigZag 切分），每张卡承担的因果注意力有效三角形面积完全一致。",
          "机内高带宽 NVLink 域跑 Ulysses All-to-All，机间低带宽域跑 Ring Attention 与计算重叠。",
          "追问加分项：结合 GQA 仅传递低维 K/V 块，Ring 通信量相比 MHA 再下降 8 倍。"
        ]
      }
    ],
    "body": "面向 128K 至 1M 长上下文训练岗，序列并行（Context Parallelism）已成为二面高频必考题。面试官常以 GQA-8 模型设问：为何不能直接将纯 DeepSpeed Ulysses 扩展至 32 卡，以及因果掩码为何造成后段显卡严重拖尾。\n\n三页卡片将 Ring Attention、Ulysses、ZigZag 首尾配对与机内机间混合拓扑的约束边界并列厘清，便于白板作图时一眼锁定通信瓶颈。",
    "tags": [
      "序列并行",
      "RingAttention",
      "Ulysses",
      "面经复盘"
    ],
    "likes": 268,
    "saves": 244,
    "comments": [
      {
        "id": "c-riv02-1",
        "author": "程远",
        "tier": "PRO",
        "text": "GQA-8 限制 Ulysses 路数和 ZigZag 首尾配对这两点，上周二面一字不差被问到了。",
        "time": "5小时前"
      }
    ],
    "linkedRoute": {
      "type": "interview",
      "id": "iv-40",
      "label": "精读面经 · 超长上下文序列并行推导"
    },
    "coverArchetype": "interview-dossier",
    "keyPoints": [
      "Ulysses 路数受制 KV 头数",
      "Ring 传 KV 块靠计算掩盖通信",
      "ZigZag 首尾配对拉平因果负载"
    ],
    "compareRows": [
      {
        "label": "单步通信模式",
        "before": "Ring P2P 绕环",
        "after": "Ulysses A2A",
        "delta": "头数受限"
      },
      {
        "label": "GQA-8 切分上限",
        "before": "纯 Ulysses 8 路",
        "after": "混合 USP 32+ 路",
        "delta": "无重复 KV"
      },
      {
        "label": "因果三角负载",
        "before": "顺序切分倾斜",
        "after": "ZigZag 首尾配",
        "delta": "均衡 2.0×"
      }
    ],
    "archNodes": [
      {
        "name": "ZigZag 分片",
        "sub": "首尾块配对均衡"
      },
      {
        "name": "机内 Ulysses",
        "sub": "NVLink All-to-All"
      },
      {
        "name": "机间 Ring CP",
        "sub": "IB 环传 K/V 重叠"
      },
      {
        "name": "Online Softmax",
        "sub": "局部块精确归约"
      }
    ]
  },
  {
    "id": "radar-iv-03",
    "category": "interview",
    "categoryLabel": "面经复盘",
    "title": "生产级 Agent 工程二面复盘：15 步复合失效率与 MCP 最小权限防线",
    "author": {
      "name": "周明",
      "role": "智能体系统负责人",
      "tier": "PRO",
      "initial": "周"
    },
    "createdAt": "2026-12-13 18:45",
    "aspectRatio": "1/1",
    "coverTheme": "emerald",
    "coverKicker": "INTERVIEW · AGENT RELIABILITY",
    "coverHeadline": "Agent 工程二面\n长链衰减与安全边界",
    "coverMetric": "0.95¹⁵ = 46.3%",
    "coverSub": "复合可靠性建模 · 幂等键防重放 · MCP 工具投毒隔离",
    "coverVisual": "checklist",
    "slides": [
      {
        "title": "定量建模：为什么单步 95% 准确率线上依然不可用？",
        "kicker": "SLIDE 01 · COMPOUND DECAY",
        "visualType": "formula-card",
        "headline": "串行步骤一拉长，端到端成功率呈指数级滑坡",
        "metric": "46.3% 端到端",
        "formula": "P_total = pⁿ  ⇒  0.95¹⁵ ≈ 0.463  ;  0.98¹⁵ ≈ 0.739",
        "points": [
          "串联 15 次工具调用时，哪怕单步高达 95%，整体一次跑通概率也跌破一半。",
          "工程对策不是盲目叠 Prompt，而是缩短无状态链长、把确定性步骤下沉为代码工作流并设步数与费用硬熔断。",
          "在节点间加确定性 Schema 校验与有界重试（区分瞬时超时与参数逻辑错误），截断错误向下游扩散。"
        ]
      },
      {
        "title": "高危考点：模型重试触发重复扣款或重复发帖怎么防？",
        "kicker": "SLIDE 02 · IDEMPOTENCY & STATE",
        "visualType": "flow-mini",
        "headline": "所有带副作用的写入工具必须由宿主层强绑定幂等键",
        "metric": "Idempotency-Key",
        "points": [
          "网络超时后模型看到报错极易再次发起相同写入调用，缺少幂等校验会造成双倍退款或重复提交。",
          "只读查询允许自动重试；不可逆写入（删除、转账、对外发布）必须在宿主编排层拦截并做人工确认或状态机锁。",
          "上下文里避免把十万字节原始返回全文塞回历史，改以句柄引用 + 精简摘要防 Context Rot。"
        ]
      },
      {
        "title": "安全追问：MCP 接入外部工具服务器如何防间接提示注入？",
        "kicker": "SLIDE 03 · MCP SECURITY BOUNDARY",
        "visualType": "checklist",
        "headline": "把模型视为不受信任的意图生成器，权限边界落在宿主层",
        "metric": "零隐式提权",
        "points": [
          "网页、工单与第三方 MCP 工具描述都可能夹带恶意指令（Tool Poisoning），诱导模型外泄本地凭据。",
          "宿主层实施按工具粒度的最小权限白名单、参数类型与路径沙盒校验，严禁将密钥直接暴露在上下文中。",
          "对每次跨边界工具调用落不可篡改审计日志，便于事后回溯触发链。"
        ]
      }
    ],
    "body": "智能体工程二面通常跳过概念寒暄，直接要求手算 15 步工具链的端到端可用率，并追问外部 MCP 工具返回恶意文本时如何阻断越权执行。\n\n三页卡片聚焦生产系统最关键的三道工程防线：指数复合失效率核算、带副作用写入的宿主幂等键锁，以及最小权限沙盒隔离，帮助把面试讨论锚定在真实系统架构层面。",
    "tags": [
      "Agent工程",
      "MCP安全",
      "可靠性建模",
      "面经复盘"
    ],
    "likes": 239,
    "saves": 215,
    "comments": [
      {
        "id": "c-riv03-1",
        "author": "陈澈",
        "tier": "FREE",
        "text": "把模型当成不受信任的意图生成器、由宿主层守权限，这句话在面试时特别能镇住场。",
        "time": "4小时前"
      }
    ],
    "linkedRoute": {
      "type": "interview",
      "id": "iv-43",
      "label": "精读面经 · MCP 安全与长链失效率建模"
    },
    "coverArchetype": "interview-dossier",
    "keyPoints": [
      "15 步 95% 串行仅剩 46%",
      "副作用写入须由宿主绑幂等键",
      "模型视作不可信意图生成器"
    ],
    "compareRows": [
      {
        "label": "15 步端到端率",
        "before": "p=0.95 → 46.3%",
        "after": "p=0.98 → 73.9%",
        "delta": "+27.6 pp"
      },
      {
        "label": "写入重试策略",
        "before": "无键重复提交",
        "after": "宿主幂等锁",
        "delta": "零双扣风险"
      },
      {
        "label": "MCP 权限落点",
        "before": "提示词口头约束",
        "after": "宿主白名单沙盒",
        "delta": "防间接注入"
      }
    ],
    "archNodes": [
      {
        "name": "模型意图输出",
        "sub": "不可信结构化请求"
      },
      {
        "name": "宿主策略网关",
        "sub": "白名单 + 参数校验"
      },
      {
        "name": "幂等与熔断层",
        "sub": "Key 锁 + 步数上限"
      },
      {
        "name": "隔离工具执行",
        "sub": "零密钥进上下文"
      }
    ]
  },
  {
    "id": "radar-iv-04",
    "category": "interview",
    "categoryLabel": "面经复盘",
    "title": "大模型架构师终面：API 按量付费 vs 自建开源集群的 TCO 盈亏平衡点",
    "author": {
      "name": "韩牧",
      "role": "AI 平台技术总监",
      "tier": "LIFETIME",
      "initial": "韩"
    },
    "createdAt": "2026-12-13 15:10",
    "aspectRatio": "3/4",
    "coverTheme": "porcelain",
    "coverKicker": "INTERVIEW · TCO ECONOMICS",
    "coverHeadline": "架构师终面必算题\nAPI 与自建盈亏点",
    "coverMetric": "日耗 80M tok 分水岭",
    "coverSub": "有效利用率折损 · 峰谷潮汐冗余 · 阶梯路由降本",
    "coverVisual": "metric-poster",
    "slides": [
      {
        "title": "第一步：先算清自建 8 卡节点的真实每百万 Token 成本",
        "kicker": "SLIDE 01 · SELF-HOSTED UNIT COST",
        "visualType": "formula-card",
        "headline": "千万别按 24 小时满载算，潮汐流量下真实有效利用率常仅 25%–35%",
        "metric": "≈ $0.35–$0.90 / 1M",
        "formula": "Cost_1M = 月硬件与运维总成本 / (有效吞吐 × 月有效秒数 / 10⁶)",
        "points": [
          "按 8×H100 节点月租约 $18K–$24K 计，外加监控、灰度与值守人力，固定成本不随低谷归零。",
          "白天高峰需要 2 倍冗余扛突发，夜间低谷 GPU 空转，导致平均单价往往是纸面峰值单价的 3 倍以上。",
          "若日均消耗不足数千万 Token，直接采购 $0.05–$0.30/1M 档位的托管 API 远比自建划算。"
        ]
      },
      {
        "title": "第二步：用真实雷达报价对照表锚定决策边界",
        "kicker": "SLIDE 02 · VERIFIED MARKET RATES",
        "visualType": "compare-bars",
        "headline": "2026 年 3:1 混合定价已横跨 300 倍区间，单模型通吃最浪费",
        "metric": "$0.05 vs $16.00",
        "points": [
          "轻量高效开源梯队：Qwen4-35B-A3B（ECI 151.3）3:1 混合约 $0.05/1M；GLM-5.3-Flash（ECI 153.7）约 $0.28/1M。",
          "高性价比闭源梯队：GPT-6 Luna（ECI 156.7）约 $0.20/1M；Claude Haiku 5.5（ECI 160.1）约 $0.27/1M。",
          "顶配前沿梯队：Gemini 4 Neon（ECI 171.6）约 $6.00/1M；Claude Fable 5.2（ECI 172.9）约 $16.00/1M。"
        ]
      },
      {
        "title": "终面高分答法：什么场景即便更贵也必须私有化自建？",
        "kicker": "SLIDE 03 · NON-COST TRIGGERS",
        "visualType": "checklist",
        "headline": "数据主权红线、专属权重微调与超高日耗（> 200M tok/日）",
        "metric": "三级阶梯路由",
        "points": [
          "医疗、金融与内部代码库有严格数据不出域约束时，私有化部署是合规刚需而非纯成本题。",
          "最优商业落地常采用分级路由：80% 常规任务走 $0.05–$0.28 档位，仅 5%–10% 难样本升级至顶配推理档。",
          "配合前缀缓存复用与输出长度预算，往往比盲目换小模型降本更稳且不损体验。"
        ]
      }
    ],
    "body": "高阶研发与架构师终面考察的核心在于技术决策之外的财务严谨性：能否在潮汐流量、运维冗余与合规约束下算清真实单位成本。直接拿显卡理论峰值乘以 30 天估算单价，往往会被一句夜间空载追问击穿。\n\n三页卡片结合 2026 雷达实测混合报价与有效利用率折损公式，给出清晰的 API 与自建盈亏分界及三级路由框架。",
    "tags": [
      "TCO成本",
      "模型选型",
      "API定价",
      "面经复盘"
    ],
    "likes": 294,
    "saves": 318,
    "comments": [
      {
        "id": "c-riv04-1",
        "author": "宋岩",
        "tier": "PRO",
        "text": "把真实有效利用率 25%–35% 和 2026 最新混合报价放一起算，一下子就有说服力了。",
        "time": "6小时前"
      }
    ],
    "linkedRoute": {
      "type": "interview",
      "id": "iv-32",
      "label": "精读面经 · API 调用与私有化 TCO 核算"
    },
    "coverArchetype": "interview-dossier",
    "keyPoints": [
      "潮汐流量真实利用率仅三成",
      "3:1 混合价横跨 320 倍区间",
      "八成常规请求走低价路由档"
    ],
    "compareRows": [
      {
        "label": "自建有效利用率",
        "before": "纸面满载 100%",
        "after": "潮汐实测 25–35%",
        "delta": "单价涨 ~3×"
      },
      {
        "label": "3:1 混合价区间",
        "before": "Qwen4 $0.05/1M",
        "after": "Fable $16.00/1M",
        "delta": "320× 价差"
      },
      {
        "label": "分级路由账单",
        "before": "全量顶配调用",
        "after": "80/15/5 阶梯",
        "delta": "月费省 ~78%"
      }
    ]
  },
  {
    "id": "radar-arch-01",
    "category": "arch",
    "categoryLabel": "架构深拆",
    "title": "单字 KV 压到 3.125 KiB：DeepSeek V4.1-Flash 编解码 CSA2 架构实拆",
    "author": {
      "name": "江砚",
      "role": "架构研究员",
      "tier": "LIFETIME",
      "initial": "江"
    },
    "createdAt": "2026-12-14 08:40",
    "aspectRatio": "3/4",
    "coverTheme": "indigo",
    "coverKicker": "ARCHITECTURE · DEEPSEEK V4.1-FLASH",
    "coverHeadline": "552B 总参仅 8B 激活\n单字 KV 3.125 KiB",
    "coverMetric": "3.125 KiB / tok",
    "coverSub": "20 Encoder + 20 Decoder · CSA2/SWA · 激活比 1.45%",
    "coverVisual": "metric-poster",
    "slides": [
      {
        "title": "一手配置实核：40 层编解码分离与极窄激活比",
        "kicker": "SLIDE 01 · VERIFIED CONFIG SPEC",
        "visualType": "metric-poster",
        "headline": "552B 总参配 384 路由专家（Top-6 + 1 共享），每步仅激活 8B",
        "metric": "8B / 552B (1.45%)",
        "points": [
          "原始 config.json 核验：40 层总深度、隐藏维 5,120、64 个 Q 头配 1 个压缩键值通道、词表 129,280。",
          "拓扑拆分为 20 层编码层 + 20 层解码层；其中 2 层为纯滑窗注意力，38 层采用 CSA2 与滑窗协同。",
          "单步激活参数仅占总参 1.45%，远低于 DeepSeek-V3 的 5.51%，为超高并发低延迟解码留出充裕带宽。"
        ]
      },
      {
        "title": "3.125 KiB 怎么来的？与 MLA 68.6 KiB 横向对比",
        "kicker": "SLIDE 02 · KV COMPRESSION LEAP",
        "visualType": "compare-bars",
        "headline": "全局增长缓存再降 22 倍，128K 单路全局 KV 仅约 0.39 GiB",
        "metric": "0.39 GiB @ 128K",
        "formula": "3.125 KiB × 131,072 / 1024² = 0.391 GiB",
        "points": [
          "对比 DeepSeek-V3（68.625 KiB/tok，128K 占 8.58 GiB），V4.1-Flash 的全局随长增长缓存仅为 3.125 KiB/tok。",
          "原因在于滑窗局部缓存尺寸恒定为 O(1)，只有压缩后的 CSA2 全局通道随上下文长度线性增长。",
          "若再套用 8-bit 缓存量化，单路 128K 全局缓存低至 200 MiB 量级，KV 不再是长窗并发第一瓶颈。"
        ]
      },
      {
        "title": "工程提醒：计算这类特殊缓存架构时切忌套用通用公式",
        "kicker": "SLIDE 03 · ESTIMATION PITFALL",
        "visualType": "checklist",
        "headline": "若按传统 40 层全注意力估算会产生 20 倍以上偏差",
        "metric": "区分全局与定长滑窗",
        "points": [
          "常规 2 × L × n_kv × d_h 公式默认每层每词元都永久驻留缓存，直接套在编解码/滑窗混合层上完全失真。",
          "核验方法：必须读取 config.json 的层类型数组与缓存源索引，把定长滑窗和跨层共享缓存分开入账。",
          "权重显存仍按 552B 总参核算（FP8 约 514 GiB），不可误按 8B 激活参数估算显卡张数。"
        ]
      }
    ],
    "body": "2026 年开源大模型在显存效率上的关键跃迁，是从单层低秩压缩推进到「编解码跨层共享 + 滑窗定长化」。依据一手配置文件与知识库双重核验，DeepSeek V4.1-Flash 在 552B 总参规模下将随序列长度增长的全局缓存压低至 3.125 KiB/tok。\n\n三页卡片逐一拆解其 20+20 编解码拓扑、128K 精确显存账以及避免套错稠密估算公式的核验要点。",
    "tags": [
      "DeepSeek",
      "CSA2",
      "KVCache",
      "架构深拆"
    ],
    "likes": 436,
    "saves": 389,
    "comments": [
      {
        "id": "c-rarch01-1",
        "author": "谢宁",
        "tier": "LIFETIME",
        "text": "3.125 KiB 算下来 128K 单路才 0.39 GiB，再也不用只看 68.6 KiB 那套旧心算了。",
        "time": "2小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "deepseek-v4-1-flash",
      "label": "模型档案 · DeepSeek V4.1-Flash (552B)"
    },
    "coverArchetype": "arch-blueprint",
    "keyPoints": [
      "552B 总参每步仅激活 8B 权重",
      "全局随长增长缓存压至 3.125K",
      "128K 单路 KV 仅 0.39G"
    ],
    "compareRows": [
      {
        "label": "单字全局 KV",
        "before": "V3 68.625 KiB",
        "after": "V4.1-F 3.125 KiB",
        "delta": "压缩 22.0×"
      },
      {
        "label": "单步激活占比",
        "before": "V3 5.51% (37B)",
        "after": "V4.1-F 1.45% (8B)",
        "delta": "降幅 73.7%"
      },
      {
        "label": "128K 单路 KV",
        "before": "V3 8.58 GiB",
        "after": "V4.1-F 0.39 GiB",
        "delta": "省 8.19 GiB"
      }
    ],
    "archNodes": [
      {
        "name": "20 Encoder 层",
        "sub": "压缩编码共享源"
      },
      {
        "name": "20 Decoder 层",
        "sub": "38 CSA2 + 2 SWA"
      },
      {
        "name": "384 路由专家",
        "sub": "Top-6 + 1 共享 (8B)"
      },
      {
        "name": "3.125 KiB KV",
        "sub": "128K 仅 0.39 GiB"
      }
    ]
  },
  {
    "id": "radar-arch-02",
    "category": "arch",
    "categoryLabel": "架构深拆",
    "title": "2.8T 总参却只要 27 KiB/tok：Kimi K3 的 69 KDA + 24 门控 MLA 账本",
    "author": {
      "name": "林栖",
      "role": "架构与预训练研究员",
      "tier": "PRO",
      "initial": "林"
    },
    "createdAt": "2026-12-13 20:30",
    "aspectRatio": "4/5",
    "coverTheme": "obsidian",
    "coverKicker": "ARCHITECTURE · KIMI K3 (2.8T)",
    "coverHeadline": "2.8T 万亿级混合架构\n69 KDA + 24 门控 MLA",
    "coverMetric": "27.0 KiB / tok",
    "coverSub": "93 层总深 · 896 路由专家 Top-16+2 · kv_lora=512",
    "coverVisual": "compare-bars",
    "slides": [
      {
        "title": "核心配方：93 层里只有 24 层累积 KV，其余 69 层全走恒定状态",
        "kicker": "SLIDE 01 · LAYER MIX RATIO",
        "visualType": "compare-bars",
        "headline": "约 3:1 的 Kimi Delta Attention 与门控 MLA 黄金混编",
        "metric": "24 / 93 层存 KV",
        "formula": "24 × (512 + 64) × 2 B / 1024 = 27.000 KiB / tok",
        "points": [
          "一手 config.json 核验：总深度 93 层、隐藏维 7,168、96 注意力头、kv_lora_rank = 512、词表 163,840。",
          "69 层采用 Kimi Delta Attention（线性擦写状态，不随序列长度膨胀），仅 24 层采用门控 MLA 承担全局回查。",
          "24 × 576 × 2 B 精确等于 27,648 B = 27.0 KiB/tok，比 93 层全 MLA 节省了 74.2% 的 KV 缓存。"
        ]
      },
      {
        "title": "超细粒度稀疏 MoE：896 个路由专家每次选 16 个 + 2 共享",
        "kicker": "SLIDE 02 · ULTRA-FINE MOE",
        "visualType": "metric-poster",
        "headline": "总参推高至 2.8T，单步激活控制在 104B（占比 3.71%）",
        "metric": "896 专家 · 3.71% 激活",
        "points": [
          "相比 Kimi K2（1T 总参 / 32B 激活 / 全 61 层 MLA 占 68.6 KiB），K3 总参放大 2.8 倍而单字 KV 反降六成。",
          "门控 MLA 在注意力输出侧叠加可学习门控，帮助抑制长上下文无关词元的噪声注入。",
          "同样规格的 2.8T 模型若走传统 GQA-8，单字 KV 会飙升至 372 KiB 以上，相差近 14 倍。"
        ]
      },
      {
        "title": "部署硬账：104B 激活与 2.8T 权重的显存分工",
        "kicker": "SLIDE 03 · CLUSTER SIZING",
        "visualType": "flow-mini",
        "headline": "FP8 权重约 2.61 TiB，128K 单路 KV 仅 3.38 GiB",
        "metric": "2.61 TiB 权重",
        "points": [
          "按二进制精确换算，2,800B × 1 B / 1024³ ≈ 2,607.7 GiB，至少需要多机大专家并行（EP）承载。",
          "但每条 128K 长上下文请求的 KV 缓存只有 3.375 GiB（FP8 下仅 1.69 GiB），极适合多机集群承接海量长文档并发。",
          "核验要点：读取混合架构 KV 时，只对 24 层全注意力层累加，69 层 KDA 仅按固定状态矩阵一次性计入显存。"
        ]
      }
    ],
    "body": "当总参数量突破 2.8T、深度拉升至 93 层后，若全栈保留注意力键值缓存，长上下文并发将迅速撞上显存墙。Kimi K3 给出的解法简明而克制：以 69 层定长状态的 Kimi Delta Attention 承担常规序列压缩，仅以 24 层门控 MLA 负责全局回查。\n\n按一手配置文件核算的 27.0 KiB/tok 精确吻合，直观呈现了「线性混合 + 低秩压缩」双机制叠加的工程收益。",
    "tags": [
      "KimiK3",
      "KDA",
      "门控MLA",
      "架构深拆"
    ],
    "likes": 381,
    "saves": 342,
    "comments": [
      {
        "id": "c-rarch02-1",
        "author": "陶然",
        "tier": "PRO",
        "text": "24 × 576 × 2 / 1024 = 27.0 KiB 这个心算一秒对上号，混合层算 KV 的思路彻底通了。",
        "time": "4小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "kimi-k3",
      "label": "模型档案 · Kimi K3 (2.8T)"
    },
    "coverArchetype": "obsidian-silk",
    "keyPoints": [
      "93 层仅 24 层存低秩 KV",
      "69 层 KDA 维持恒定递推状态",
      "896 路由专家单步激活 3.71%"
    ],
    "compareRows": [
      {
        "label": "单字 BF16 KV",
        "before": "全 MLA 104.6 KiB",
        "after": "69 KDA+24 MLA 27K",
        "delta": "节省 74.2%"
      },
      {
        "label": "相比 Kimi K2",
        "before": "1T / 68.6 KiB",
        "after": "2.8T / 27.0 KiB",
        "delta": "参增 2.8× KV 降 61%"
      },
      {
        "label": "128K 单路 KV",
        "before": "BF16 3.38 GiB",
        "after": "FP8 1.69 GiB",
        "delta": "再减半"
      }
    ],
    "archNodes": [
      {
        "name": "69 层 KDA",
        "sub": "逐通道衰减定长状态"
      },
      {
        "name": "24 层门控 MLA",
        "sub": "d_c=512 + d_r=64"
      },
      {
        "name": "896 稀疏专家",
        "sub": "Top-16 + 2 (104B)"
      },
      {
        "name": "27.0 KiB KV",
        "sub": "24×576×2 B 精确值"
      }
    ]
  },
  {
    "id": "radar-arch-03",
    "category": "arch",
    "categoryLabel": "架构深拆",
    "title": "Mamba-2 + MoE 混合路线实拆：Nemotron 3 Ultra 如何把 550B 压到 12 KiB/tok",
    "author": {
      "name": "沈澈",
      "role": "推理系统架构师",
      "tier": "LIFETIME",
      "initial": "沈"
    },
    "createdAt": "2026-12-13 14:20",
    "aspectRatio": "3/4",
    "coverTheme": "emerald",
    "coverKicker": "ARCHITECTURE · NEMOTRON 3 ULTRA",
    "coverHeadline": "108 层仅 12 层 GQA\n550B 单字 12 KiB",
    "coverMetric": "12.0 KiB / tok",
    "coverSub": "12 GQA + 48 Mamba-2 + 48 MoE · 55B 激活",
    "coverVisual": "flow-mini",
    "slides": [
      {
        "title": "解耦模块堆栈：不是每层都挂注意力与前馈",
        "kicker": "SLIDE 01 · INTERLEAVED STACK",
        "visualType": "flow-mini",
        "headline": "108 个独立子层拆成 12 层 GQA、48 层 Mamba-2 与 48 层 MoE",
        "metric": "12 / 108 层存 KV",
        "formula": "2 × 12(GQA) × 2(n_kv) × 128(d_h) × 2 B = 12,288 B = 12.0 KiB",
        "points": [
          "核验参数：总参 550B、激活 55B（10%）、隐藏维 8,192、64 个 Q 头配仅 2 个 KV 头、词表 131,072。",
          "48 层 Mamba-2 状态空间层承担主力序列混合，仅在关键深度穿插 12 层 2-KV GQA 负责精确跨距检索。",
          "单字 KV 精确为 12.0 KiB，128K 单路仅占 1.50 GiB，相比同规模纯 GQA 削减一个量级。"
        ]
      },
      {
        "title": "同家族三档横向对照：30B / 120B / 550B 统一设计语法",
        "kicker": "SLIDE 02 · FAMILY SCALING",
        "visualType": "compare-bars",
        "headline": "从 30B Nano 到 550B Ultra，单字 KV 稳定压在 6–12 KiB 区间",
        "metric": "6 / 8 / 12 KiB",
        "points": [
          "Nemotron 3 Nano（30B-A3B）：6 GQA + 23 Mamba-2 + 23 MoE，单字 KV 仅 6.0 KiB。",
          "Nemotron 3 Super（120B-A12B）：8 GQA + 40 Mamba-2 + 40 MoE，单字 KV 仅 8.0 KiB。",
          "Nemotron 3.5 Super VL 进一步引入 LatentMoE 与 GQA+MoE 多步投机预测头，兼顾吞吐与视觉多模态。"
        ]
      },
      {
        "title": "工程师落地提醒：SSM 状态缓存与 Prefix Caching 的新边界",
        "kicker": "SLIDE 03 · SERVING TRADE-OFF",
        "visualType": "checklist",
        "headline": "Mamba-2 省了 KV 显存，但前缀缓存需要按块做 SSM 状态快照",
        "metric": "SSM State Snapshot",
        "points": [
          "纯注意力模型可以随意截断任意位置 KV 实现前缀复用；Mamba-2 递推状态无法直接回退，须在检查点边界保存状态。",
          "vLLM / TensorRT-LLM 对混合 Mamba-GQA 引擎已支持双池内存管理，部署前务必核对引擎版本。",
          "在大批量长上下文生成场景下，12 KiB/tok 带来的并发空间足以抵消额外状态管理开销。"
        ]
      }
    ],
    "body": "除 DeltaNet 与 MLA 路线外，以 NVIDIA Nemotron 3 家族为代表的「Mamba-2 + 稀疏 GQA + 解耦 MoE」同样跑通了百亿至五千五百亿规模。其工程回报直接体现在显存账上：550B 总参的 Ultra 版本单字 KV 仅为 12.0 KiB。\n\n三页卡片对照 Nano、Super、Ultra 三档核验规格，并专门点明 SSM 递推状态在前缀缓存（Prefix Caching）场景下的快照边界。",
    "tags": [
      "Mamba2",
      "Nemotron",
      "混合架构",
      "架构深拆"
    ],
    "likes": 274,
    "saves": 249,
    "comments": [
      {
        "id": "c-rarch03-1",
        "author": "梁川",
        "tier": "FREE",
        "text": "Mamba-2 状态不能随便截断回退、Prefix Cache 要存检查点快照，这个工程细节很少有人提。",
        "time": "5小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "nemotron-3-ultra-550b-a55b",
      "label": "模型档案 · Nemotron 3 Ultra (550B)"
    },
    "coverArchetype": "arch-blueprint",
    "keyPoints": [
      "108 层仅 12 层存 KV",
      "550B 单字压至 12 KiB",
      "SSM 前缀复用须保存状态快照"
    ],
    "compareRows": [
      {
        "label": "Nemotron 3 Nano",
        "before": "30B / 3B 激活",
        "after": "6 GQA + 23 M2",
        "delta": "6.0 KiB/tok"
      },
      {
        "label": "Nemotron 3 Super",
        "before": "120B / 12B 激活",
        "after": "8 GQA + 40 M2",
        "delta": "8.0 KiB/tok"
      },
      {
        "label": "Nemotron 3 Ultra",
        "before": "550B / 55B 激活",
        "after": "12 GQA + 48 M2",
        "delta": "12.0 KiB/tok"
      }
    ],
    "archNodes": [
      {
        "name": "48 层 Mamba-2",
        "sub": "SSD 状态空间混合"
      },
      {
        "name": "12 层 2-KV GQA",
        "sub": "跨距精确检索锚点"
      },
      {
        "name": "48 层 Sparse MoE",
        "sub": "独立解耦前馈专家"
      },
      {
        "name": "12.0 KiB KV",
        "sub": "128K 仅 1.50 GiB"
      }
    ]
  },
  {
    "id": "radar-arch-04",
    "category": "arch",
    "categoryLabel": "架构深拆",
    "title": "Google Gemma 4 紧凑 K=V 布局解剖：为什么 26B-A4B 与 31B 的 KV 差 4 倍？",
    "author": {
      "name": "方宁",
      "role": "端侧模型工程师",
      "tier": "PRO",
      "initial": "方"
    },
    "createdAt": "2026-12-13 11:30",
    "aspectRatio": "1/1",
    "coverTheme": "crimson",
    "coverKicker": "ARCHITECTURE · GEMMA 4 FAMILY",
    "coverHeadline": "Gemma 4 家族解剖\n紧凑 K=V 与端侧滑窗",
    "coverMetric": "18 vs 212 vs 850 KiB",
    "coverSub": "全局 K=V 复用 · 滑窗与全局层配比 · 262K 超大词表",
    "coverVisual": "compare-bars",
    "slides": [
      {
        "title": "实测规格对照：同代 Gemma 4 内部四档 KV 跨度达 47 倍",
        "kicker": "SLIDE 01 · VERIFIED SPEC MATRIX",
        "visualType": "compare-bars",
        "headline": "端侧 E2B 仅 18 KiB/tok，旗舰稠密 31B 达 850 KiB/tok",
        "metric": "47× KV 跨度",
        "points": [
          "Gemma 4 E2B（5.1B）：35 层（28 滑窗 + 7 全局）MQA，仅 18.0 KiB/tok，专为手机与笔记本端设计。",
          "Gemma 4 26B-A4B（25.2B 总参 / 3.8B 激活）：稀疏 MoE + 紧凑全局 K=V 布局，212.5 KiB/tok，3:1 API 约 $0.20/1M。",
          "Gemma 4 31B 稠密版：ECI 145.5、GPQA 86.6%，同样 $0.20/1M 档位，但因更宽头维与深层配置单字 KV 达 850 KiB。"
        ]
      },
      {
        "title": "什么是「紧凑全局 K=V 布局」与 262,144 大词表？",
        "kicker": "SLIDE 02 · COMPACT GLOBAL K=V",
        "visualType": "formula-card",
        "headline": "在全局注意力层让 Value 共享 Key 缓存，直接砍掉全局层一半 KV",
        "metric": "V 复用 K 缓存",
        "formula": "KV_global(K=V) = L_global × n_kv × d_h × b  (省去 ×2 因子)",
        "points": [
          "常规注意力每层须同时存储 K 与 V 两套张量；在长程全局层复用单一键值表征，可在不改局部滑窗下省去一半全局缓存。",
          "Gemma 4 延续 262,144 超大词表（256K），显著提升多语言与代码压缩率，但也让嵌入层参数在端侧小模型中占比极高。",
          "因此 E2B 总参标称 5.1B 中相当比例落在词表嵌入，实际主干计算体量接近 2B 级模型。"
        ]
      },
      {
        "title": "选型建议：31B 稠密 vs 26B-A4B MoE 怎么挑？",
        "kicker": "SLIDE 03 · DENSE VS MOE CHOICE",
        "visualType": "checklist",
        "headline": "高并发长窗选 26B-A4B，低并发重推理精度选 31B 稠密",
        "metric": "GPQA 86.6% vs 73.2%",
        "points": [
          "雷达核验数据：31B 稠密在 GPQA Diamond 拿下 86.55%，比 26B-A4B（73.23%）高出 13.3 个百分点。",
          "但 26B-A4B 激活仅 3.8B 且 KV 体积只有 31B 的四分之一，交互速度与高并发承载力明显占优。",
          "两者在开源托管 API 上 3:1 混合价同为 $0.20/1M，业务路由时可直接按任务难度与时延目标分流。"
        ]
      }
    ],
    "body": "同样隶属 Gemma 4 家族且托管 API 3:1 混合报价同在 $0.20/1M 档位，31B 稠密版与 26B-A4B 稀疏版在底层架构取舍上泾渭分明：前者以稠密宽度换取 86.6% 的 GPQA 深度推理精度，后者则凭 3.8B 激活与四分之一 KV 体积主打高并发低延迟。\n\n三页卡片把紧凑全局 K=V 布局、262K 大词表对端侧参数占比的影响及双档选型分界一次梳理清楚。",
    "tags": [
      "Gemma4",
      "端侧模型",
      "紧凑KV",
      "架构深拆"
    ],
    "likes": 258,
    "saves": 231,
    "comments": [
      {
        "id": "c-rarch04-1",
        "author": "林可",
        "tier": "FREE",
        "text": "之前一直疑惑为什么 E2B 叫 2B 但文件像 5B，原来 262K 大词表嵌入占了这么多参数。",
        "time": "6小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "gemma-4-26b-a4b",
      "label": "模型档案 · Gemma 4 (26B-A4B)"
    },
    "coverArchetype": "metric-duel",
    "keyPoints": [
      "Gemma 4 KV 跨度 47 倍",
      "全局 K=V 复用砍半全局缓存",
      "31B 稠密 GPQA 高 13 分"
    ],
    "compareRows": [
      {
        "label": "单字 BF16 KV",
        "before": "31B 稠密 850 KiB",
        "after": "26B-A4B 212.5 KiB",
        "delta": "压缩 4.0×"
      },
      {
        "label": "GPQA Diamond",
        "before": "26B-A4B 73.23%",
        "after": "31B 稠密 86.55%",
        "delta": "+13.32 pp"
      },
      {
        "label": "单步激活参数",
        "before": "31B 全量 31B",
        "after": "26B-A4B 仅 3.8B",
        "delta": "降幅 87.7%"
      }
    ]
  },
  {
    "id": "radar-arena-01",
    "category": "arena",
    "categoryLabel": "手撕笔记",
    "title": "手撕投机解码拒绝采样验证：10 行修正分布为何严格数学无损？",
    "author": {
      "name": "陆峥",
      "role": "量化与编译工程师",
      "tier": "PRO",
      "initial": "陆"
    },
    "createdAt": "2026-12-14 07:50",
    "aspectRatio": "3/4",
    "coverTheme": "violet",
    "coverKicker": "ARENA · SPECULATIVE VERIFY",
    "coverHeadline": "手撕投机解码验证\n10 行守住严格无损",
    "coverMetric": "norm(max(0, p − q))",
    "coverSub": "接受概率 min(1, p/q) · 首次拒绝即停 · 残差重采样",
    "coverVisual": "formula-card",
    "slides": [
      {
        "title": "核心验收条件：为什么不是比较 p(x) 与阈值 0.5？",
        "kicker": "SLIDE 01 · ACCEPTANCE RULE",
        "visualType": "formula-card",
        "headline": "对草稿猜出的词 x，以 min(1, p(x)/q(x)) 概率接受",
        "metric": "严格同分布证明",
        "formula": "P_accept(x) = min(1, p(x) / q(x))  ;  r ~ Uniform(0, 1)",
        "points": [
          "若目标概率 p(x) ≥ 草稿概率 q(x)，草稿低估了该词，必须 100% 接受。",
          "若 p(x) < q(x)，草稿高估了该词，仅以 p(x)/q(x) 概率接受，避免把草稿的偏置带入最终输出。",
          "手撕必踩坑 1：草稿连猜 K 步时，必须在第一个被拒绝的位置立刻截断，后续词元全部作废不可跳过验收。"
        ]
      },
      {
        "title": "拒绝之后怎么补词？直接从目标分布 p 重采是错的",
        "kicker": "SLIDE 02 · RESIDUAL DISTRIBUTION",
        "visualType": "formula-card",
        "headline": "必须从归一化残差分布 p_res = norm(max(0, p − q)) 重采样",
        "metric": "补偿被低估概率",
        "formula": "p_res(x) = max(0, p(x) − q(x)) / Σ max(0, p(y) − q(y))",
        "points": [
          "如果拒绝后直接从 p(x) 采样，那些已被草稿以高概率接受的词会被重复加权，破坏分布等价性。",
          "使用 max(0, p − q) 恰好把所有被拒绝腾出的概率质量，按缺口比例精确补给草稿低估的候选词。",
          "边界细节：若所有 K 个草稿词全部通过，别忘了利用目标模型一次前向顺带算出的第 K+1 步 logits 多采 1 个 bonus token。"
        ]
      },
      {
        "title": "数值稳健清单：手撕代码过单测的 3 个护栏",
        "kicker": "SLIDE 03 · IMPLEMENTATION GUARD",
        "visualType": "checklist",
        "headline": "防 q(x)=0 除零、防全等分布残差全零、严格区分温度缩放顺序",
        "metric": "0 NaN 零偏移",
        "points": [
          "对分母 q(x) 加极小下界 clamp(min=1e-12)，防止 Top-p 截断后的零概率词触发 inf/NaN。",
          "草稿与目标分布必须先做完完全一致的温度与 Top-p/Top-k 截断，再进入拒绝采样校验。",
          "全通过时单步产出 K+1 个词元，首步即拒时产出 1 个词元，确保每轮前向至少推进 1 步绝不死循环。"
        ]
      }
    ],
    "body": "投机解码的核心验证循环是推理系统面试高频手撕题。多数候选人熟悉「草稿猜、目标验」的宏观流程，落笔写代码时却容易把拒绝后的补词写成直接从目标分布 p 重采，或遗漏全数通过时的第 K+1 个额外词元。\n\n三页卡片将接受率条件、归一化残差分布与除零保护逐行拆明，可直接对照算子台测试用例完成数值校验。",
    "tags": [
      "投机解码",
      "手撕算子",
      "拒绝采样",
      "手撕笔记"
    ],
    "likes": 342,
    "saves": 319,
    "comments": [
      {
        "id": "c-rarena01-1",
        "author": "夏至",
        "tier": "PRO",
        "text": "全通过时还能白赚第 K+1 个 bonus token，以前写代码一直漏掉这一步。",
        "time": "3小时前"
      }
    ],
    "linkedRoute": {
      "type": "operator",
      "id": "speculative-verify",
      "label": "动手手撕 · 投机解码拒绝采样验证"
    },
    "coverArchetype": "code-plate",
    "keyPoints": [
      "按 min(1,p/q) 接受草稿",
      "首次拒绝立刻截断全部后续词",
      "拒绝后须从残差分布重采样"
    ],
    "codeSnippet": {
      "lang": "python",
      "filename": "spec_verify.py",
      "lines": [
        "accept_prob = torch.clamp(p_x / q_x.clamp(min=1e-12), max=1.0)",
        "if torch.rand(1, device=p.device).item() < accept_prob:",
        "    accepted.append(draft_id)",
        "else:",
        "    residual = torch.clamp(p_dist - q_dist, min=0.0)"
      ],
      "highlightLine": 5
    }
  },
  {
    "id": "radar-arena-02",
    "category": "arena",
    "categoryLabel": "手撕笔记",
    "title": "手撕 RadixAttention 前缀树缓存：最长公共前缀匹配与 LRU 块回收",
    "author": {
      "name": "沈澈",
      "role": "推理系统架构师",
      "tier": "LIFETIME",
      "initial": "沈"
    },
    "createdAt": "2026-12-13 19:20",
    "aspectRatio": "4/5",
    "coverTheme": "obsidian",
    "coverKicker": "ARENA · RADIX PREFIX CACHE",
    "coverHeadline": "手撕 Radix 前缀树\n匹配分裂与 LRU 淘汰",
    "coverMetric": "O(L) 命中复用",
    "coverSub": "边分裂逻辑 · 引用计数锁 · 仅淘汰零引用叶节点",
    "coverVisual": "flow-mini",
    "slides": [
      {
        "title": "数据结构骨架：为什么用压缩基数树而非哈希表？",
        "kicker": "SLIDE 01 · RADIX TREE VS HASH",
        "visualType": "flow-mini",
        "headline": "每条边存一段 token 序列切片与对应物理 KV 块列表",
        "metric": "部分前缀可分裂",
        "points": [
          "定长块哈希（vLLM）按 16 token 块对齐查表；RadixAttention（SGLang）用压缩前缀树支持任意词元边界分裂复用。",
          "插入新序列遇到部分重合边时，把原边拆为「公共前缀父节点 + 旧后缀子节点 + 新后缀子节点」。",
          "手撕核心方法仅 3 个：match_prefix、insert（含 split）、evict（按时间戳淘汰）。"
        ]
      },
      {
        "title": "最容易写挂的环节：正在推理的请求绝不能被 LRU 淘汰",
        "kicker": "SLIDE 02 · LOCK REF-COUNT",
        "visualType": "checklist",
        "headline": "命中路径全链 lock_ref += 1，淘汰器只碰 lock_ref == 0 的叶节点",
        "metric": "零悬空块指针",
        "points": [
          "请求命中一条从根到节点的路径后，必须沿途把所有祖先与当前节点的引用计数加 1，释放时逐级减 1。",
          "当显存池紧张触发 evict(num_tokens) 时，用最小堆按 last_access_time 仅弹出零引用叶节点。",
          "叶节点被删空后，若其父节点也变为零引用叶节点，立刻回推入可淘汰队列继续释放空间。"
        ]
      },
      {
        "title": "工程收益与多轮 Agent 命中率实测法则",
        "kicker": "SLIDE 03 · AGENT WORKLOAD",
        "visualType": "metric-poster",
        "headline": "树形分支天然适配多轮对话、Few-shot 与并行采样共享前缀",
        "metric": "TTFT 降 60%–85%",
        "points": [
          "在 Tree-of-Thought 或同题多路 GRPO 采样中，所有分支天然共享根节点与题干 KV 无需重复 Prefill。",
          "调度器把具有相同前缀的排队请求聚在一起优先执行（Cache-Aware Scheduling），能进一步抬高命中率。",
          "去算子台亲手实现一次边分裂与引用计数，就能把 SGLang 的看家底座吃透。"
        ]
      }
    ],
    "body": "推理引擎面试中「手写 Prefix Cache」的考察深度正逐步向 RadixAttention 演进。定长块哈希易于解释，但面对非对齐词元边界的边分裂逻辑，以及在途请求并发防淘汰机制时，必须把压缩前缀树与引用计数锁的不变式写严谨。\n\n三页卡片梳理了匹配、分裂与零引用叶节点回推入堆三大核心约束，便于快速通过手撕单测。",
    "tags": [
      "RadixAttention",
      "SGLang",
      "手撕算子",
      "手撕笔记"
    ],
    "likes": 289,
    "saves": 274,
    "comments": [
      {
        "id": "c-rarena02-1",
        "author": "于明",
        "tier": "PRO",
        "text": "叶节点删完后父节点退化成新叶节点要重新入堆，这个细节面试手写太容易漏了。",
        "time": "4小时前"
      }
    ],
    "linkedRoute": {
      "type": "operator",
      "id": "radix-prefix-cache",
      "label": "动手手撕 · Radix 前缀缓存树"
    },
    "coverArchetype": "code-plate",
    "keyPoints": [
      "压缩基数树支持任意词元分裂",
      "命中路径全链加锁防并发驱逐",
      "LRU 仅回收零引用叶节点"
    ],
    "codeSnippet": {
      "lang": "python",
      "filename": "radix_cache.py",
      "lines": [
        "def lock_path(node, delta):",
        "    while node is not None:",
        "        node.lock_ref += delta",
        "        node = node.parent",
        "# evict heap pops only leaf nodes where lock_ref == 0"
      ],
      "highlightLine": 3
    }
  },
  {
    "id": "radar-arena-03",
    "category": "arena",
    "categoryLabel": "手撕笔记",
    "title": "手撕 LoRA 前反向传播：梯度如何绕过冻结基座 W₀ 仅流向低秩 A 与 B",
    "author": {
      "name": "林栖",
      "role": "后训练算法工程师",
      "tier": "PRO",
      "initial": "林"
    },
    "createdAt": "2026-12-13 13:15",
    "aspectRatio": "1/1",
    "coverTheme": "porcelain",
    "coverKicker": "ARENA · LORA BACKWARD",
    "coverHeadline": "手撕 LoRA 反向传播\n零初始化与链式求导",
    "coverMetric": "B=0, A~Kaiming",
    "coverSub": "为什么不能 A/B 全零 · 缩放因子 α/r · 梯度形状核验",
    "coverVisual": "formula-card",
    "slides": [
      {
        "title": "前向等价与初始化铁律：为什么 B 初始化为 0 而 A 不能？",
        "kicker": "SLIDE 01 · INIT SYMMETRY",
        "visualType": "formula-card",
        "headline": "B = 0 保证微调第 0 步输出严格等于原模型；A 非零保证第 1 步有梯度",
        "metric": "ΔW = (α/r) · B A",
        "formula": "y = x W₀ᵀ + (α/r) · (x Aᵀ) Bᵀ",
        "points": [
          "若把 A 与 B 同时初始化为 0，反向传播时 ∂L/∂A 依赖 B、∂L/∂B 依赖 A，两路梯度恒为 0 彻底锁死。",
          "让 A 走高斯/Kaiming 随机初始化、B 全零，第 0 步旁路输出为 0 不破坏基座，第 1 步 B 立刻收到非零梯度，第 2 步起 A 也开始更新。",
          "反向传播无需计算 ∂L/∂W₀，直接省掉基座巨型梯度矩阵与对应的 12 Bytes/param AdamW 优化器状态。"
        ]
      },
      {
        "title": "手推三路梯度：∂L/∂B、∂L/∂A 与传回下层的 ∂L/∂x",
        "kicker": "SLIDE 02 · EXACT GRADIENTS",
        "visualType": "formula-card",
        "headline": "保留中间低秩激活 h = x Aᵀ，避免物化大矩阵 B A",
        "metric": "O(d·r) 临时激活",
        "formula": "dB = s·dyᵀ h  ;  dA = s·(dy B)ᵀ x  ;  dx = dy W₀ + s·(dy B) A",
        "points": [
          "记 s = α / r，先算低维投影 h = x Aᵀ（维度仅 r，极省显存），再算 y_lora = s · h Bᵀ。",
          "传回上一层的输入梯度 dx 必须同时累加主干项 dy W₀ 与旁路项 s·(dy B) A，漏掉旁路项会导致多卡/多层梯度检验失败。",
          "若用矩阵连乘顺序 (dy B) A 而不是先乘 BA，计算复杂度从 O(d²) 降至 O(d·r)。"
        ]
      },
      {
        "title": "手撕自检要点与 LoRA+ / rsLoRA 进阶追问",
        "kicker": "SLIDE 03 · FOLLOW-UP READY",
        "visualType": "checklist",
        "headline": "大秩场景用 α/√r 稳梯度，上线前合并权重零延迟",
        "metric": "rsLoRA: α / √r",
        "points": [
          "高秩（如 r = 64 或 128）下原版 α/r 会让旁路更新过慢，rsLoRA 改用 α/√r 保持不同秩下梯度范数稳定。",
          "LoRA+ 指出 B 的学习率应显著高于 A（常见 4×–16×），可加快特征空间收敛速度。",
          "去算子台跑通 lora-backward 的数值梯度校验（finite-diff），手推与代码双端交叉验证。"
        ]
      }
    ],
    "body": "LoRA 前向计算仅需数行，但算法面试常要求脱离 autograd 手推反向传播并解释为何不可将 A、B 同时置零。关键在于利用低秩中间量 h = x Aᵀ 将复杂度从 O(d²) 压至 O(d·r)，并在计算传回下层的 dx 时不忘累加旁路梯度项。\n\n三页卡片完整覆盖初始化对称性破缺、三路解析梯度与 rsLoRA 进阶追问。",
    "tags": [
      "LoRA",
      "反向传播",
      "手撕算子",
      "手撕笔记"
    ],
    "likes": 276,
    "saves": 263,
    "comments": [
      {
        "id": "c-rarena03-1",
        "author": "高远",
        "tier": "FREE",
        "text": "dx 必须加主干项 dy W₀ 和旁路项 s(dy B)A，自己手推时差点把旁路漏了。",
        "time": "7小时前"
      }
    ],
    "linkedRoute": {
      "type": "operator",
      "id": "lora-backward",
      "label": "动手手撕 · LoRA 反向传播解析梯度"
    },
    "coverArchetype": "code-plate",
    "keyPoints": [
      "B 全零保初始无损 A 随机破锁",
      "保留低秩激活 h 避开大矩阵 BA",
      "输入梯度 dx 须叠加旁路回传项"
    ],
    "codeSnippet": {
      "lang": "python",
      "filename": "lora_backward.py",
      "lines": [
        "scale = alpha / r",
        "h = x @ A.T                        # [N, r] low-rank cache",
        "dB = scale * (dy.T @ h)            # [out, r]",
        "dA = scale * ((dy @ B).T @ x)      # [r, in]",
        "dx = dy @ W0 + scale * ((dy @ B) @ A)"
      ],
      "highlightLine": 5
    }
  },
  {
    "id": "radar-arena-04",
    "category": "arena",
    "categoryLabel": "手撕笔记",
    "title": "手撕分组权重量化与反量化：为什么 1×128 分组能锁死离群值误差？",
    "author": {
      "name": "方宁",
      "role": "端侧模型工程师",
      "tier": "PRO",
      "initial": "方"
    },
    "createdAt": "2026-12-12 21:05",
    "aspectRatio": "3/4",
    "coverTheme": "amber",
    "coverKicker": "ARENA · GROUP QUANTIZATION",
    "coverHeadline": "手撕分组量化反量化\n对称与非对称核心代码",
    "coverMetric": "G = 128 分组粒度",
    "coverSub": "Zero-Point 边界 · Clamp 防溢出 · 有效比特开销",
    "coverVisual": "checklist",
    "slides": [
      {
        "title": "对称 vs 非对称量化：两行公式核对量化网格",
        "kicker": "SLIDE 01 · QUANT FORMULAS",
        "visualType": "formula-card",
        "headline": "对称省掉零点减法更适合硬件，非对称对偏态分布精度更高",
        "metric": "INT4: [−8, 7] / [0, 15]",
        "formula": "sym: q = clamp(round(w/s), −7, 7)  ;  asym: q = clamp(round(w/s) + z, 0, 15)",
        "points": [
          "对称量化取 s = max(|w_g|) / 7（INT4 常用 [−7, 7] 保持正负对称），反量化直接 q × s 无零点开销。",
          "非对称量化取 s = (max − min) / 15、z = round(−min / s)，能充分利用 16 个离散格点表达偏斜区间。",
          "手撕必查：遇到整组全零张量时 s = 0 会触发 NaN，必须加 s = clamp(s, min=1e-8)。"
        ]
      },
      {
        "title": "有效比特账：group_size = 128 到底额外占了多少显存？",
        "kicker": "SLIDE 02 · METADATA OVERHEAD",
        "visualType": "metric-poster",
        "headline": "每 128 个 INT4 权重共用 1 个 FP16 scale，仅增 0.125 bit/param",
        "metric": "4.125 bits / param",
        "formula": "bits_eff = 4 + 16 / 128 = 4.125 bits  (非对称含 zp 为 4.25 bits)",
        "points": [
          "group_size 越小，离群值污染范围越窄、精度越高，但每参数元数据开销同步上升（G=32 时升至 4.5 bits）。",
          "工程折中点普遍落在 G = 128：精度几乎追平 G = 32，同时总权重体积仅比纯 4-bit 多 3.1%。",
          "DeepSeek-V3 原生 FP8 训练采用 1×128 激活分片 + 128×128 权重分块，正是同一隔离思路。"
        ]
      },
      {
        "title": "手撕张量重排技巧：一行 reshape 替代慢速 Python 循环",
        "kicker": "SLIDE 03 · VECTORIZED TENSOR",
        "visualType": "checklist",
        "headline": "把最后一维拆成 [..., K // G, G]，沿末维规约求最值并广播",
        "metric": "纯向量化零循环",
        "points": [
          "若列数 K 不能被 G 整除，先右侧 zero-pad 至 G 的整数倍，反量化后再按原长度切片还原。",
          "存储阶段将两个 4-bit 整数按位打包进 1 个 uint8，运行时再通过移位与掩码解包。",
          "在算子台完成 group-quant-dequant，顺手核验最大重构误差是否严格 ≤ s / 2。"
        ]
      }
    ],
    "body": "分组权重量化与反量化是端侧与推理编译岗的常见手撕题。主体逻辑虽不足 25 行，但全零分组除零保护、列宽非整除 Padding、对称范围 [−7, 7] 与 4.125 bit 有效体积核算这四处细节最能检验真实工程功底。\n\n三页卡片将量化网格、元数据账本与纯向量化张量重排步骤一次对齐。",
    "tags": [
      "分组量化",
      "INT4",
      "手撕算子",
      "手撕笔记"
    ],
    "likes": 231,
    "saves": 218,
    "comments": [
      {
        "id": "c-rarena04-1",
        "author": "魏哲",
        "tier": "FREE",
        "text": "重构误差严格 ≤ s/2 这个自检断言太实用了，写单测直接加上。",
        "time": "9小时前"
      }
    ],
    "linkedRoute": {
      "type": "operator",
      "id": "group-quant-dequant",
      "label": "动手手撕 · 分组权重量化与反量化"
    },
    "coverArchetype": "code-plate",
    "keyPoints": [
      "G=128 仅多 0.125 bit",
      "全零分组须加下界防除零 NaN",
      "重构误差上界严格满足 s / 2"
    ],
    "codeSnippet": {
      "lang": "python",
      "filename": "group_quant.py",
      "lines": [
        "w_g = w.reshape(-1, G)                       # [num_groups, 128]",
        "scale = w_g.abs().amax(dim=-1, keepdim=True).clamp(min=1e-8) / 7.0",
        "q = torch.clamp(torch.round(w_g / scale), -7, 7).to(torch.int8)",
        "w_hat = (q.to(w.dtype) * scale).reshape_as(w)",
        "assert (w - w_hat).abs().max() <= scale.max() * 0.5 + 1e-6"
      ],
      "highlightLine": 2
    }
  },
  {
    "id": "radar-vram-01",
    "category": "vram",
    "categoryLabel": "显存避坑",
    "title": "3:1 混合成本实测：Qwen4-35B-A3B ($0.05) 对比闭源旗舰 ($16) 的 320 倍价差",
    "author": {
      "name": "韩牧",
      "role": "AI 平台技术总监",
      "tier": "LIFETIME",
      "initial": "韩"
    },
    "createdAt": "2026-12-14 08:10",
    "aspectRatio": "3/4",
    "coverTheme": "emerald",
    "coverKicker": "COST & VRAM · PARETO FRONTIER",
    "coverHeadline": "320 倍 API 价差\n怎么按任务分级花钱？",
    "coverMetric": "$0.05 vs $16.00 / 1M",
    "coverSub": "雷达数据库 462 条实时报价 × 2,479 条评测交叉实核",
    "coverVisual": "compare-bars",
    "slides": [
      {
        "title": "口径先对齐：为什么行业横评统一用 3:1 混合价？",
        "kicker": "SLIDE 01 · BLENDED METRIC",
        "visualType": "formula-card",
        "headline": "真实对话与 Agent 场景输入远长于输出，3 份输入配 1 份输出最贴近账单",
        "metric": "0.75×In + 0.25×Out",
        "formula": "Blended_3:1 = (3 × Price_in + 1 × Price_out) / 4",
        "points": [
          "只看输入单价容易被 5× 输出倍率误导，尤其慢思考推理模型输出 token 常常比输入更长。",
          "举例：Claude Fable 5.2 标价 $8/$40，按 3:1 混合为 $16.00/1M；若推理长思考输入输出倒挂为 1:3，实际均价会冲到 $32/1M。",
          "读榜做预算时，必须先测自己业务真实的输入/输出 token 比例。"
        ]
      },
      {
        "title": "2026 雷达实测：四档能力与 3:1 混合价格阶梯",
        "kicker": "SLIDE 02 · VERIFIED TIERS",
        "visualType": "compare-bars",
        "headline": "每抬高 10 分 ECI 能力，边际价格呈指数级跃升",
        "metric": "ECI 151 → 173",
        "points": [
          "极致开源档：Qwen4-35B-A3B（ECI 151.3 / GPQA 88.0%）3:1 混合仅 $0.05/1M（$0.02/$0.14），单字 KV 仅 20 KiB。",
          "均衡主力档：GPT-6 Luna（ECI 156.7 / GPQA 90.5%）$0.20/1M；Claude Haiku 5.5（ECI 160.1）$0.27/1M。",
          "顶级前沿档：Gemini 4 Neon（ECI 171.6 / GPQA 96.3%）$6.00/1M；Claude Fable 5.2（ECI 172.9 / FrontierMath 95.1%）$16.00/1M。"
        ]
      },
      {
        "title": "避坑落地方案：路由分类器省下 78% 月账单",
        "kicker": "SLIDE 03 · CASCADE ROUTING",
        "visualType": "checklist",
        "headline": "简单改写与检索走 $0.05 开源档，仅高难推理路由至顶配档",
        "metric": "月账单压降 ~78%",
        "points": [
          "全量无脑调用 $16/1M 旗舰模型，大量资金其实浪费在意图分类、摘要和格式清洗上。",
          "用轻量级分类或置信度门控把 80% 请求留在 $0.05–$0.28 档，15% 交给 $2–$6 档，5% 难关才上 $16 档。",
          "所有价位与评测分均来自三七弦雷达库一手快照，选型前可直接在指标榜切帕累托散点核验。"
        ]
      }
    ],
    "body": "交叉核对三七弦雷达库 462 条实时报价与 2,479 条核验评测后，最显著的趋势是前沿能力与边际价格的高度非线性：顶配闭源旗舰与高效开源 MoE 的 3:1 混合单价相差 320 倍（$16.00 vs $0.05/1M），而 GPQA 分别为 96% 级与 88.0%。\n\n工程降本的核心并非追逐虚构的「低价全能」单模型，而是按任务难度将流量精准切分至帕累托前沿的对应档位。",
    "tags": [
      "API成本",
      "帕累托前沿",
      "Qwen4",
      "显存避坑"
    ],
    "likes": 412,
    "saves": 396,
    "comments": [
      {
        "id": "c-rvram01-1",
        "author": "许舟",
        "tier": "PRO",
        "text": "把真实 ECI/GPQA 和 3:1 混合价放一张对照表，给老板写选型预算报告太省事了。",
        "time": "2小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "qwen3-6-35b-a3b",
      "label": "模型档案 · 35B-A3B 混合线性架构"
    },
    "coverArchetype": "metric-duel",
    "keyPoints": [
      "3:1 混合价差拉大至 320 倍",
      "慢思考输出长须重算实际均价",
      "分级路由压降约 78% 月账单"
    ],
    "compareRows": [
      {
        "label": "Qwen4-35B-A3B",
        "before": "GPQA 88.0%",
        "after": "3:1 $0.05/1M",
        "delta": "极致开源"
      },
      {
        "label": "GPT-6 Luna",
        "before": "GPQA 90.5%",
        "after": "3:1 $0.20/1M",
        "delta": "均衡主力"
      },
      {
        "label": "Claude Fable 5.2",
        "before": "FMath 95.1%",
        "after": "3:1 $16.00/1M",
        "delta": "320× 顶配"
      }
    ]
  },
  {
    "id": "radar-vram-02",
    "category": "vram",
    "categoryLabel": "显存避坑",
    "title": "混合线性模型 KV 算错避坑：为什么拿稠密公式套 Qwen4-35B 会高估 4 倍？",
    "author": {
      "name": "江砚",
      "role": "架构研究员",
      "tier": "LIFETIME",
      "initial": "江"
    },
    "createdAt": "2026-12-13 17:40",
    "aspectRatio": "4/5",
    "coverTheme": "violet",
    "coverKicker": "VRAM PITFALL · HYBRID KV MATH",
    "coverHeadline": "混合线性 KV 算错坑\n40 层里只有 10 层存 KV",
    "coverMetric": "20.0 vs 80.0 KiB",
    "coverSub": "30 DeltaNet + 10 Full GQA · 显存规划避免虚买 4 倍卡",
    "coverVisual": "formula-card",
    "slides": [
      {
        "title": "事故现场：拿在线显存计算器算 35B-A3B 长窗直接多报 4 倍",
        "kicker": "SLIDE 01 · 4× OVERESTIMATE",
        "visualType": "compare-bars",
        "headline": "盲乘总层数 L=40 会算出 80 KiB/tok，真实一手值仅 20.0 KiB/tok",
        "metric": "4.0× 估算偏差",
        "formula": "精确: 2 × 10(Full) × 2(n_kv) × 256(d_h) × 2 B = 20.0 KiB",
        "points": [
          "核验 config.json：Qwen3.5/3.6/4 的 35B-A3B 共 40 层、2 个 KV 头、头维 256，但 layer_types 写明 30 层为线性 DeltaNet。",
          "只有 10 层全注意力层会随上下文长度累积 KV Cache，其余 30 层仅占极小定长递推状态矩阵。",
          "在 128K 上下文下，单路真实 KV 仅 2.50 GiB，而非按 40 层误算出的 10.0 GiB。"
        ]
      },
      {
        "title": "同类坑位盘点：2026 常见混合架构的真实 KV 占比",
        "kicker": "SLIDE 02 · HYBRID AUDIT LIST",
        "visualType": "metric-poster",
        "headline": "只看总层数不看 layer_types，几乎所有 2026 开源主力都会算错",
        "metric": "偏差 3.88×–25.6×",
        "points": [
          "Qwen3-Next（80B-A3B）：48 层仅 12 层全注意力，精确 24.0 KiB/tok（满层误算为 96 KiB）。",
          "Qwen3.5（397B-A17B）：60 层仅 15 层门控全注意力，精确 30.0 KiB/tok（满层误算为 120 KiB）。",
          "Kimi Linear（48B-A3B）：27 层仅 7 层 MLA，精确 7.9 KiB/tok；Ling 2.6（1T）：80 层仅 10 层 MLA，精确 11.2 KiB/tok。"
        ]
      },
      {
        "title": "三步自查法：给新模型做显存预算前必看 config.json 三个字段",
        "kicker": "SLIDE 03 · CONFIG CHECKLIST",
        "visualType": "checklist",
        "headline": "先查 layer_types、再查 kv_lora_rank、最后查 sliding_window",
        "metric": "3 字段避雷",
        "points": [
          "步骤 1：检索 layer_types 或 full_attn_layers，确认真正随长度增长的注意力层数 L_full。",
          "步骤 2：若有 kv_lora_rank（如 512 或 256），立刻切换 MLA 公式 L_full × (d_c + d_r) × b，去掉系数 2。",
          "步骤 3：确认是否存在 sliding_window，滑窗层的缓存上限锁定在窗口大小而非 128K 全长。"
        ]
      }
    ],
    "body": "复核多份 GPU 集群采购方案时反复出现同一类低级误差：沿用旧版稠密显存脚本直接乘以总层数 L=40 估算 35B-A3B 混合线性模型，导致 128K 单路 KV 被高估 4 倍（10.0 GiB 对比真实 2.50 GiB）。\n\n三页卡片汇总 2026 主流混合模型的全注意力层真实占比，并给出读取 config.json 的三步自查清单。",
    "tags": [
      "混合注意力",
      "显存核算",
      "Qwen3.6",
      "显存避坑"
    ],
    "likes": 348,
    "saves": 334,
    "comments": [
      {
        "id": "c-rvram02-1",
        "author": "程远",
        "tier": "PRO",
        "text": "把 layer_types、kv_lora_rank、sliding_window 当成显存预算前必查三字段，太干货了。",
        "time": "3小时前"
      }
    ],
    "linkedRoute": {
      "type": "lab",
      "id": "vram",
      "label": "打开实验室 · 154 模型精确显存演算"
    },
    "coverArchetype": "metric-duel",
    "keyPoints": [
      "40 层仅 10 层全注意力存 KV",
      "套用稠密公式高估显存整 4 倍",
      "预算前必查 config 三个字段"
    ],
    "compareRows": [
      {
        "label": "Qwen4-35B-A3B",
        "before": "误按 40L: 80 KiB",
        "after": "实核 10L: 20 KiB",
        "delta": "虚高 4.0×"
      },
      {
        "label": "Qwen3-Next 80B",
        "before": "误按 48L: 96 KiB",
        "after": "实核 12L: 24 KiB",
        "delta": "虚高 4.0×"
      },
      {
        "label": "Ling 2.6 (1T)",
        "before": "误按 80L: 89.6K",
        "after": "实核 10L: 11.2K",
        "delta": "虚高 8.0×"
      }
    ]
  },
  {
    "id": "radar-vram-03",
    "category": "vram",
    "categoryLabel": "显存避坑",
    "title": "单机 8×H200 塞进大 MoE 实算：GLM-5.3-Flash (320B) 与 Ling 2.6 (1T) 并发账",
    "author": {
      "name": "沈澈",
      "role": "推理系统架构师",
      "tier": "LIFETIME",
      "initial": "沈"
    },
    "createdAt": "2026-12-13 12:00",
    "aspectRatio": "1/1",
    "coverTheme": "obsidian",
    "coverKicker": "VRAM LEDGER · 8×H200 NODE",
    "coverHeadline": "单机 8×H200 (1,128 GB)\n320B 与 1T MoE 并发账",
    "coverMetric": "11.2 / 11.7 KiB",
    "coverSub": "FP8 权重余量 · 128K 并发上限 · 激活峰值安全垫",
    "coverVisual": "metric-poster",
    "slides": [
      {
        "title": "基线池子：单机 8×H200 共有 1,128 GB（约 1,050 GiB 可用池）",
        "kicker": "SLIDE 01 · HARDWARE BUDGET",
        "visualType": "metric-poster",
        "headline": "扣掉 CUDA 上下文、通信缓冲与 10% 峰值余量，可用池约 950–1,000 GiB",
        "metric": "8 × 141 GB HBM3e",
        "points": [
          "单张 H200 配备 141 GB 显存与 4.8 TB/s 带宽，8 卡整机合计 1,128 GB，相比 8×H100 多出 488 GB 关键空间。",
          "这多出来的近 500 GB 恰好决定了一批 500B–1T FP8 稀疏模型能不能「单机不下机间网」原地起服。",
          "生产严禁把显存打到 98%：必须为长输入 Prefill 激活和通信缓冲区留出至少 8%–10% 安全垫。"
        ]
      },
      {
        "title": "方案 A：GLM-5.3-Flash（320B 总参 / 18B 激活 / 11.69 KiB）",
        "kicker": "SLIDE 02 · GLM-5.3-FLASH",
        "visualType": "compare-bars",
        "headline": "FP8 权重仅 298 GiB，余下 650+ GiB 可轻松扛 400+ 路 128K 并发",
        "metric": "298 GiB 权重 · 1.46 GiB/128K",
        "formula": "11.6875 KiB × 131,072 / 1024² ≈ 1.46 GiB (BF16 KV)",
        "points": [
          "一手 config.json 核验：45 层 = 34 KDA + 11 MLA/DSA + 1 MTP 层，288 路由专家选 8 + 1 共享，ECI 153.7 / GPQA 90.2%。",
          "单机 8×H200 甚至可在 4 卡分片部署两套独立副本做主备高可用，大幅压低跨卡通信开销。",
          "FP8 KV 下单路 128K 仅 0.73 GiB，显存彻底让位于算力吞吐。"
        ]
      },
      {
        "title": "方案 B：Ling 2.6（1T 总参 / 63B 激活 / 11.2 KiB）极限单机账",
        "kicker": "SLIDE 03 · LING 2.6 1T",
        "visualType": "checklist",
        "headline": "FP8 权重约 931 GiB 逼近 8×H200 上限，INT4/FP4 才留足高并发池",
        "metric": "931 GiB (FP8) vs 466 GiB (4-bit)",
        "points": [
          "1,000B × 1 B / 1024³ ≈ 931.3 GiB，装进 8×H200（1,050 GiB）后余量仅约 110 GiB，扣除激活缓冲后仅够低中并发。",
          "若切至 4-bit 权重量化（~466–490 GiB），瞬间释放 450+ GiB KV 空间；配合 11.2 KiB/tok（128K 仅 1.40 GiB），可稳定支撑百路超长窗。",
          "选型结论：追求单机 FP8 无损且高并发优先 300B–670B 级 MoE；1T 级走单机建议配 4-bit 或扩双机。"
        ]
      }
    ],
    "body": "面对单机 8×H200 标称的 1,128 GB 显存，不少团队忽略了十进制 GB 到二进制 GiB 的换算折损、通信缓冲与 Prefill 激活安全垫，误以为 1T 参数 FP8 权重可在单机轻松扛高并发。\n\n三页卡片以核验后的 GLM-5.3-Flash（320B）与 Ling 2.6（1T）为例，给出精确到 GiB 的单机显存分配账本。",
    "tags": [
      "H200",
      "GLM5.3",
      "Ling2.6",
      "显存避坑"
    ],
    "likes": 295,
    "saves": 286,
    "comments": [
      {
        "id": "c-rvram03-1",
        "author": "周明",
        "tier": "PRO",
        "text": "1,000B FP8 占 931 GiB 看似能塞进 8×H200，但扣掉激活和缓冲后并发余量确实捉襟见肘，算得太细了。",
        "time": "5小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "glm-5-3-flash",
      "label": "模型档案 · GLM-5.3-Flash (320B)"
    },
    "coverArchetype": "obsidian-silk",
    "keyPoints": [
      "8×H200 可用池 1000G",
      "320B FP8 权重 298G",
      "1T 单机高并发切 4-bit"
    ],
    "compareRows": [
      {
        "label": "GLM-5.3-Flash",
        "before": "320B FP8 298 GiB",
        "after": "128K 1.46 GiB",
        "delta": "余 650+ GiB"
      },
      {
        "label": "Ling 2.6 FP8",
        "before": "1T FP8 931 GiB",
        "after": "余量约 110 GiB",
        "delta": "低中并发"
      },
      {
        "label": "Ling 2.6 4-bit",
        "before": "权重 ~470 GiB",
        "after": "128K 1.40 GiB",
        "delta": "余 450+ GiB"
      }
    ]
  },
  {
    "id": "radar-vram-04",
    "category": "vram",
    "categoryLabel": "显存避坑",
    "title": "单张 24GB 显卡本地跑模型实测表：从 LFM2.5 到 Qwen3-30B-A3B INT4",
    "author": {
      "name": "方宁",
      "role": "端侧模型工程师",
      "tier": "PRO",
      "initial": "方"
    },
    "createdAt": "2026-12-12 16:30",
    "aspectRatio": "3/4",
    "coverTheme": "porcelain",
    "coverKicker": "LOCAL GPU · 24GB WORKSTATION",
    "coverHeadline": "单张 24GB 显卡\n2026 本地选型避坑表",
    "coverMetric": "15–18 GiB 安全线",
    "coverSub": "权重 + 32K KV + 激活三合账 · 速度与智力兼顾",
    "coverVisual": "checklist",
    "slides": [
      {
        "title": "24GB 卡黄金预算线：权重最好压在 16–18 GiB 以内",
        "kicker": "SLIDE 01 · 24GB BUDGET RULE",
        "visualType": "metric-poster",
        "headline": "必须为桌面显示占用、KV 缓存与上下文激活预留 5–6 GiB",
        "metric": "留 6 GiB 防爆显存",
        "points": [
          "消费级 24GB（如 RTX 4090 / 3090）若把权重塞到 22 GiB，一开 16K 上下文立刻触发 CPU Offload 掉速十倍。",
          "稀疏 MoE 在本地单卡有天然优势：INT4 吃掉总参显存，但解码速度仅按 3B 激活参搬运，吐字极快。",
          "以下三档全部按实测核验 KV 规格换算，32K 窗口单路均可稳跑不掉出显存。"
        ]
      },
      {
        "title": "三档实测主力：极速轻载 / 稀疏甜点 / 稠密满血",
        "kicker": "SLIDE 02 · THREE VERIFIED PICKS",
        "visualType": "compare-bars",
        "headline": "优先选小激活 MoE 或低 KV 混合层，长文档流畅度天壤之别",
        "metric": "12 / 96 / 256 KiB",
        "points": [
          "超轻极速档：LFM2.5 (8B-A1B) 或 Gemma 4 E2B（12–18 KiB/tok），INT4 仅 3–5 GiB，连笔记本集成显存都能流畅跑。",
          "单卡甜点档：Qwen3-30B-A3B（30B 总参 / 3B 激活 / 96 KiB），INT4 权重约 15.5 GiB，32K KV 仅 3.0 GiB，单卡轻松飙出高 tok/s。",
          "稠密上限档：Qwen3-32B（32B 稠密 / 256 KiB），INT4 权重约 16.5 GiB，但 32K BF16 KV 占 8.0 GiB，务必开启 FP8/Q8 KV 压至 4 GiB。"
        ]
      },
      {
        "title": "本地推理提速 3 条实操设置",
        "kicker": "SLIDE 03 · TUNING TIPS",
        "visualType": "checklist",
        "headline": "开 FlashAttention、开 Q8 KV 量化、关掉无用的超大上下文预分配",
        "metric": "实测省 40% KV",
        "points": [
          "在 llama.cpp / vLLM / Ollama 中按真实需求设置 ctx=16384 或 32768，别盲目拉满 128K 预分配吃光显存。",
          "对 32B 稠密模型开启 KV 8-bit 量化几乎无感掉点，却能立刻腾出 4 GiB 空间保住零 CPU 卸载。",
          "核查显存是否全部驻留 GPU：只要有一层被卸载到主内存走 PCIe，解码速度就会从 80+ tok/s 跌到个位数。"
        ]
      }
    ],
    "body": "单张 24GB 显卡仍是个人研究者最常用的本地环境。32B 级模型本地跑出个位数 tok/s 的常见根因，在于上下文预分配过大将尾部层挤出显存、被迫经 PCIe 卸载至系统内存。\n\n三页卡片明确 16–18 GiB 权重安全线、三档实测主力规格与零卸载调优清单，便于装机直接按表配置。",
    "tags": [
      "RTX4090",
      "本地部署",
      "INT4",
      "显存避坑"
    ],
    "likes": 365,
    "saves": 382,
    "comments": [
      {
        "id": "c-rvram04-1",
        "author": "小满",
        "tier": "FREE",
        "text": "之前跑 Qwen3-32B 开满 64K 窗口卡成 PPT，照着开 Q8 KV 和 32K 窗口立刻满速了。",
        "time": "4小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "qwen3-30b-a3b",
      "label": "模型档案 · Qwen3 (30B-A3B)"
    },
    "coverArchetype": "editorial-ivory",
    "keyPoints": [
      "24G 卡权重压至 18G 内",
      "小激活 MoE 本地解码远快稠密",
      "关掉冗余 128K 预分配防卸载"
    ],
    "compareRows": [
      {
        "label": "LFM2.5 / E2B",
        "before": "INT4 3–5 GiB",
        "after": "12–18 KiB/tok",
        "delta": "轻薄本可用"
      },
      {
        "label": "Qwen3-30B-A3B",
        "before": "INT4 14.4 GiB",
        "after": "32K KV 3.0 GiB",
        "delta": "3B 高速吐字"
      },
      {
        "label": "Qwen3-32B 稠密",
        "before": "BF16 KV 8.0 GiB",
        "after": "Q8 KV 4.0 GiB",
        "delta": "省 4 GiB 防爆"
      }
    ]
  },
  {
    "id": "radar-paper-01",
    "category": "paper",
    "categoryLabel": "论文精读",
    "title": "精读 xLSTM (7B) 与零 KV 状态空间：mLSTM 矩阵记忆为何能省掉全部缓存？",
    "author": {
      "name": "江砚",
      "role": "架构研究员",
      "tier": "LIFETIME",
      "initial": "江"
    },
    "createdAt": "2026-12-14 07:10",
    "aspectRatio": "3/4",
    "coverTheme": "violet",
    "coverKicker": "PAPER READING · XLSTM 7B",
    "coverHeadline": "零 KV 缓存的回归\nxLSTM 7B 矩阵记忆拆解",
    "coverMetric": "0 B / tok KV",
    "coverSub": "指数门控 · 矩阵协方差记忆 Cₜ · 精确回查短板",
    "coverVisual": "formula-card",
    "slides": [
      {
        "title": "核心改动：把经典 LSTM 的标量细胞升级为可并行矩阵记忆 mLSTM",
        "kicker": "SLIDE 01 · MATRIX MEMORY",
        "visualType": "formula-card",
        "headline": "以固定维度矩阵 Cₜ 持续累积外积键值，彻底摆脱 O(N) KV 缓存",
        "metric": "32 层纯 mLSTM",
        "formula": "Cₜ = fₜ Cₜ₋₁ + iₜ vₜ kₜᵀ  ;  hₜ = oₜ ⊙ (Cₜ qₜ / max(|nₜᵀ qₜ|, 1))",
        "points": [
          "核验规格：xLSTM-7B 共 32 层纯 mLSTM、隐藏维 4,096、词表 50,304，随序列增长的 KV 缓存严格为 0 B。",
          "引入指数门控（Exponential Gating）与归一化稳态因子，克服经典 LSTM 无法在长序列上及时覆盖旧记忆的局限。",
          "因为移除了隐藏态回连，mLSTM 训练期可像 Transformer 一样分块并行计算，推理期则保持 O(1) 单步复杂度。"
        ]
      },
      {
        "title": "硬币另一面：零 KV 为什么在「大海捞针」精确抄写上仍有天花板？",
        "kicker": "SLIDE 02 · CAPACITY BOUND",
        "visualType": "compare-bars",
        "headline": "固定尺寸矩阵总容量有限，超长文档随机精确引用易发生记忆混叠",
        "metric": "O(1) 状态容量边界",
        "points": [
          "信息论下界决定了定长状态无法无损存储任意长度的随机键值映射（如 100K 文档里的任意 16 位订单号）。",
          "这直接解释了为什么 2025–2026 工业界旗舰（Qwen3-Next、Kimi K3、Nemotron 3）普遍转向「3:1 混合线性 + 全注意力」。",
          "在长序列总结、流式语音与端侧极速推理中，纯线性/零 KV 依然拥有极具竞争力的吞吐与功耗比。"
        ]
      },
      {
        "title": "读懂架构演化脉络：纯注意力 → 纯线性 → 混合分层",
        "kicker": "SLIDE 03 · EVOLUTION MAP",
        "visualType": "flow-mini",
        "headline": "线性递推解决常态序列压缩，稀疏全注意力充当精准随机访问内存",
        "metric": "压缩 + 精确回查",
        "points": [
          "把 mLSTM / DeltaNet / Mamba-2 看作高速缓存中的压缩工作记忆，把每 4 层出现一次的全注意力看作精确查找表。",
          "读完 xLSTM 再回看 Qwen3-Next 的 Gated DeltaNet，就能一眼看清两代状态更新方程之间的亲缘关系。",
          "面试延伸题：为什么 DeltaNet 比朴素线性注意力（无擦写项）召回更强？关键在于按误差先擦除旧键值再写入新值。"
        ]
      }
    ],
    "body": "在行业聚焦 KV Cache 压缩的背景下，回读 xLSTM-7B 这类「0 B 随长增长 KV」的纯矩阵记忆架构，能清晰看见混合线性设计的第一性原理：定长状态换来常数显存，却受信息论容量上界制约，难以替代随机精确回查。\n\n三页卡片将 mLSTM 方程、容量下界与其对 2026 主流 3:1 混合架构的启发串联呈现。",
    "tags": [
      "xLSTM",
      "线性注意力",
      "零KV",
      "论文精读"
    ],
    "likes": 263,
    "saves": 247,
    "comments": [
      {
        "id": "c-rpaper01-1",
        "author": "苏醒",
        "tier": "FREE",
        "text": "把线性层比作压缩工作记忆、全注意力比作随机访问表，一下就懂为什么要 3:1 混排了。",
        "time": "3小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "xlstm-7b",
      "label": "模型档案 · xLSTM (7B)"
    },
    "coverArchetype": "arch-blueprint",
    "keyPoints": [
      "mLSTM 矩阵记忆零 KV",
      "定长状态受限于精确抄写容量",
      "工业界转向 3:1 线性混全注意"
    ],
    "archNodes": [
      {
        "name": "指数门控 fₜ/iₜ",
        "sub": "稳定动态覆写旧记忆"
      },
      {
        "name": "矩阵记忆 Cₜ",
        "sub": "外积累加 vₜkₜᵀ"
      },
      {
        "name": "归一化态 nₜ",
        "sub": "防数值溢出与衰减"
      },
      {
        "name": "0 B/tok KV",
        "sub": "O(1) 单步恒定显存"
      }
    ]
  },
  {
    "id": "radar-paper-02",
    "category": "paper",
    "categoryLabel": "论文精读",
    "title": "精读结构化输出 FSM / CFG 约束解码：零开销词表掩码如何根治 JSON 报错？",
    "author": {
      "name": "周明",
      "role": "智能体系统负责人",
      "tier": "PRO",
      "initial": "周"
    },
    "createdAt": "2026-12-13 16:05",
    "aspectRatio": "4/5",
    "coverTheme": "emerald",
    "coverKicker": "PAPER READING · XGRAMMAR & OUTLINES",
    "coverHeadline": "约束解码底层原理\n编译有限状态机零报错",
    "coverMetric": "< 40 μs / 步掩码",
    "coverSub": "上下文无关掩码预计算 · 非法词元置 −∞ · 推理能力副作用",
    "coverVisual": "flow-mini",
    "slides": [
      {
        "title": "核心原理：把 JSON Schema 编译成状态机，每步只放行合法词元",
        "kicker": "SLIDE 01 · FSM MASKING",
        "visualType": "flow-mini",
        "headline": "在 Softmax 之前，将当前语法状态不允许的词元 logits 置为 −∞",
        "metric": "100% 语法合规",
        "points": [
          "仅靠 Prompt 喊「请只输出合法 JSON」永远存在长尾格式破损风险，尤其在长嵌套对象和转义引号场景。",
          "Outlines / XGrammar 将正则或 CFG 语法离线编译成状态迁移表，为每个状态预计算合法词元位图（Bitmask）。",
          "推理每步仅需按当前状态索引位图并覆盖 logits，彻底消除输出后正则修补与重试浪费。"
        ]
      },
      {
        "title": "XGrammar 提速关键：拆分「上下文无关」与「上下文相关」词元",
        "kicker": "SLIDE 02 · ADAPTIVE CACHE",
        "visualType": "metric-poster",
        "headline": "超过 99% 的词表合法性仅由栈顶决定，可离线预编译为压缩位图",
        "metric": "掩码耗时降 100×",
        "points": [
          "早期方案每解码 1 个词都要遍历 152K 词表做正则匹配，CPU 掩码延迟甚至超过了 GPU 前向计算。",
          "XGrammar 将词表拆为占 99%+ 的上下文无关词元（离线算好缓存）与极少数跨括号边界词元（运行时按栈校验）。",
          "单步 CPU 掩码开销压到几十微秒以内，几乎完全隐藏在 GPU 解码步长中。"
        ]
      },
      {
        "title": "极易忽略的副作用：强约束 JSON 会拉低复杂推理准确率",
        "kicker": "SLIDE 03 · REASONING TRADE-OFF",
        "visualType": "checklist",
        "headline": "切忌在思考之前直接套硬结构，须把推理字段放在结论字段前面",
        "metric": "先想后填字段顺序",
        "points": [
          "Tam et al. 实证表明，若 Schema 要求首字段直接输出最终答案，模型被迫在零思考草稿下直接拍板，准确率显著下滑。",
          "生产最佳实践：要么在思考区外单独套结构化输出，要么在 Schema 中将 reasoning 放在 answer 之前生成。",
          "配合 Jump-Forward 解码（对唯一确定的键名如 {\"status\":\" 整段跳过），还能额外提速。"
        ]
      }
    ],
    "body": "结构化输出是企业级工作流与工具调用的基础构件。许多开发者日常调用 `response_format`，却不清楚 XGrammar 为何能在 152K 大词表下将单步 CPU 掩码开销压至数十微秒，也常忽略字段排布顺序对推理质量的隐性折损。\n\n三页卡片拆解自适应位图缓存机理，并给出避免强格式压低准确率的 Schema 设计原则。",
    "tags": [
      "约束解码",
      "XGrammar",
      "JSON输出",
      "论文精读"
    ],
    "likes": 246,
    "saves": 238,
    "comments": [
      {
        "id": "c-rpaper02-1",
        "author": "白露",
        "tier": "FREE",
        "text": "把 reasoning 字段放 answer 前面这一招亲测有效，改完 Schema 顺序准确率立刻回升了。",
        "time": "5小时前"
      }
    ],
    "linkedRoute": {
      "type": "interview",
      "id": "iv-26",
      "label": "精读面经 · 结构化输出与约束解码原理"
    },
    "coverArchetype": "arch-blueprint",
    "keyPoints": [
      "非法词元采样前强制置负无穷",
      "99% 词表位图离线预编译缓存",
      "推理字段须排在结论字段之前"
    ],
    "compareRows": [
      {
        "label": "152K 词表掩码",
        "before": "朴素正则数毫秒",
        "after": "XGrammar <40 μs",
        "delta": "提速 100×"
      },
      {
        "label": "JSON 语法合规",
        "before": "Prompt 长尾出错",
        "after": "FSM 硬掩码",
        "delta": "100% 合法"
      }
    ],
    "archNodes": [
      {
        "name": "Schema 语法",
        "sub": "正则 / CFG 编译"
      },
      {
        "name": "自适应位图缓存",
        "sub": "99% 上下文无关预算"
      },
      {
        "name": "Logits 掩码层",
        "sub": "非法词元置 −∞"
      },
      {
        "name": "先想后填顺序",
        "sub": "reasoning 前置护智"
      }
    ]
  },
  {
    "id": "radar-paper-03",
    "category": "paper",
    "categoryLabel": "论文精读",
    "title": "精读在线蒸馏（On-Policy KD）与模型坍塌：为何纯 SFT 轨迹蒸馏越学越僵？",
    "author": {
      "name": "林栖",
      "role": "后训练算法工程师",
      "tier": "PRO",
      "initial": "林"
    },
    "createdAt": "2026-12-13 10:15",
    "aspectRatio": "1/1",
    "coverTheme": "indigo",
    "coverKicker": "PAPER READING · ON-POLICY KD",
    "coverHeadline": "在线蒸馏 vs 离策略 SFT\n根治暴露偏差与分布漂移",
    "coverMetric": "反向 KL 锁精度",
    "coverSub": "Exposure Bias · 学生自采轨迹 · 合成数据多样性红线",
    "coverVisual": "formula-card",
    "slides": [
      {
        "title": "离策略 SFT 蒸馏的暗伤：学生永远在「老师写好的完美前缀」下学",
        "kicker": "SLIDE 01 · EXPOSURE BIAS",
        "visualType": "formula-card",
        "headline": "一到真实推理学生自己走偏一步，立刻坠入从未见过的状态分布",
        "metric": "分布漂移累积",
        "formula": "L_OnPolicy = 𝔼[ D_KL(π_student(·|y_<t) ‖ π_teacher(·|y_<t)) ]  (y ~ π_student)",
        "points": [
          "传统做法是让大模型批量生成 10 万条完美思维链，再拿小模型做交叉熵 SFT（即离策略前向 KL）。",
          "训练时学生看到的每一步前缀都是老师写的；一旦上线自己生成一个微小笔误，后续推理迅速失控。",
          "前向 KL 具有「覆盖全部模态」倾向，小模型容量有限时会把概率摊平在多个候选之间，输出变得含糊保守。"
        ]
      },
      {
        "title": "On-Policy 蒸馏（GKD / MiniLLM）如何逆转局势？",
        "kicker": "SLIDE 02 · STUDENT ROLLOUT",
        "visualType": "flow-mini",
        "headline": "让学生先自己生成轨迹，再请老师在学生走过的每一步逐词打分纠偏",
        "metric": "同分布纠错",
        "points": [
          "学生模型自己采样完整回复（暴露真实弱点），教师模型只需对学生轨迹做一次前向计算给出 logits 反馈。",
          "配合反向 KL 或广义 JSD 散度，小模型学会把有限容量集中在教师高置信度的核心解路径上。",
          "在代码修复与多步数学任务上，同等算力预算下 On-Policy 蒸馏往往显著超越同规模纯 SFT 轨迹蒸馏。"
        ]
      },
      {
        "title": "合成数据防坍塌铁律：严禁多代近亲循环自食",
        "kicker": "SLIDE 03 · MODEL COLLAPSE",
        "visualType": "checklist",
        "headline": "Shumailov et al. 证实纯合成迭代会快速抹平分布尾部信息",
        "metric": "保真与客观验真",
        "points": [
          "无外部真实语料或客观验证器介入时，多代模型互相吃合成输出会令词汇与思路多样性单调萎缩。",
          "工业界可行配方：以客观判题器（单测/形式化证明）筛选合成轨迹 + 强制保留高比例真实人类语料锚定分布。",
          "这也是小模型「强师在线蒸馏 + RLVR 二次拉升」成为 2025–2026 标准后训练管线的原因。"
        ]
      }
    ],
    "body": "小模型蒸馏中常见一种反差：使用二十万条大模型满分轨迹做完 SFT，离线验证损失很低，但上线处理长链推理题仍频频中途跑偏。根因在于训练分布与推理分布错位（Exposure Bias）以及前向 KL 对小容量模型的摊平效应。\n\n三页卡片理清 On-Policy 蒸馏的纠错机制与防范合成数据近亲坍塌的工程红线。",
    "tags": [
      "模型蒸馏",
      "OnPolicyKD",
      "合成数据",
      "论文精读"
    ],
    "likes": 287,
    "saves": 271,
    "comments": [
      {
        "id": "c-rpaper03-1",
        "author": "陈默",
        "tier": "PRO",
        "text": "学生自己走一步、老师在学生轨迹上做一次前向纠偏，这个直觉比背 KL 散度公式好记多了。",
        "time": "6小时前"
      }
    ],
    "linkedRoute": {
      "type": "interview",
      "id": "iv-39",
      "label": "精读面经 · 大模型蒸馏与合成数据坍塌"
    },
    "coverArchetype": "editorial-ivory",
    "keyPoints": [
      "离策略 SFT 易触发暴露偏差",
      "学生自采轨迹老师单次前向纠偏",
      "纯合成循环多代必致分布坍塌"
    ],
    "compareRows": [
      {
        "label": "离策略 SFT",
        "before": "仅见教师完美前缀",
        "after": "推理自偏失控",
        "delta": "暴露偏差"
      },
      {
        "label": "On-Policy GKD",
        "before": "学生自采暴露弱点",
        "after": "教师并行前向纠偏",
        "delta": "同分布对齐"
      }
    ]
  },
  {
    "id": "radar-paper-04",
    "category": "paper",
    "categoryLabel": "论文精读",
    "title": "读懂 2026 基准抗污染体系：LiveBench、WebDev 与 FrontierMath 如何交叉验真",
    "author": {
      "name": "韩牧",
      "role": "AI 平台技术总监",
      "tier": "LIFETIME",
      "initial": "韩"
    },
    "createdAt": "2026-12-12 19:40",
    "aspectRatio": "3/4",
    "coverTheme": "porcelain",
    "coverKicker": "PAPER READING · EVAL METHODOLOGY",
    "coverHeadline": "拒绝被刷榜误导\n四类正交评测交叉法",
    "coverMetric": "20 基准 × 2,479 实测",
    "coverSub": "月更防泄露 · 可执行单测 · 双盲 Elo 偏好 · 置信区间",
    "coverVisual": "checklist",
    "slides": [
      {
        "title": "旧榜为何失效？MMLU / GSM8K 已普遍逼近 95% 饱和与泄露区",
        "kicker": "SLIDE 01 · CONTAMINATION CRISIS",
        "visualType": "compare-bars",
        "headline": "静态公开题库一旦流入预训练语料，高分只代表背题而非泛化",
        "metric": "单榜看分易失真",
        "points": [
          "传统静态多选题存在大量网络镜像与衍生问答对，新模型极易在无意中记住原题与答案映射。",
          "同样高分下，不看采样次数（Pass@1 vs Cons@64）和工具权限口径，横评结论会完全失真。",
          "三七弦雷达库坚持采集标准误与置信区间，并把 20 项基准拆成推理、数学、代码、智能体与盲测正交维度。"
        ]
      },
      {
        "title": "四类抗污染标尺与 2026 雷达实测领先线",
        "kicker": "SLIDE 02 · ORTHOGONAL BENCHMARKS",
        "visualType": "metric-poster",
        "headline": "同时盯紧客观硬题、真实仓库修复与人类双盲偏好三根标尺",
        "metric": "四维互验",
        "points": [
          "前沿数学抗泄露：FrontierMath 采用未公开专家级研究题，Claude Fable 5.2 实测 95.1%、GPT-6.1 Sol 93.7%。",
          "真实工程修复：SWE-bench Verified（Claude Opus 4.7 83.5%）与 DeepSWE（GPT-6 Astra 74.1%）用真实容器单测验真。",
          "人类双盲盲测：LMArena Text（Gemini 4 Carbon 1538.9）与 WebDev Arena（Claude Opus 5.5 1820.3）实时捕获交互观感。"
        ]
      },
      {
        "title": "企业自建 Golden Eval Set 的 3 条实操底线",
        "kicker": "SLIDE 03 · PRIVATE GOLDEN SET",
        "visualType": "checklist",
        "headline": "脱敏真实线上工单 + 双向换位裁判 + 拒绝率与格式回归红线",
        "metric": "换位纠偏防 Bias",
        "points": [
          "公开榜单只能帮你圈定 3–4 个候选模型，最终切流量必须过 200–500 条自有脱敏业务金标集。",
          "若用强模型做自动裁判（LLM-as-a-Judge），必须把 A/B 位置对调跑两遍剔除位置偏差，并限制字数偏爱。",
          "切新版本模型时，除了看总分提升，更要单列「旧版做对而新版做错」的负向回退比例。"
        ]
      }
    ],
    "body": "面对频繁刷新的宣传榜单，避免被单一分数误导的务实方法是用四类正交标尺交叉验真：未公开研究硬题、真实容器代码单测、双盲成对偏好与企业自有脱敏金标集。\n\n三页卡片结合雷达主库 2,479 条核验评测，拆解抗污染评测体系与自动裁判换位纠偏标准。",
    "tags": [
      "评测方法",
      "基准污染",
      "FrontierMath",
      "论文精读"
    ],
    "likes": 279,
    "saves": 294,
    "comments": [
      {
        "id": "c-rpaper04-1",
        "author": "沈澈",
        "tier": "LIFETIME",
        "text": "把“旧版做对但新版做错的回退率”作为发版硬门禁，这比只盯平均分实用十倍。",
        "time": "8小时前"
      }
    ],
    "linkedRoute": {
      "type": "interview",
      "id": "iv-29",
      "label": "精读面经 · 基准污染与裁判偏差治理"
    },
    "coverArchetype": "editorial-ivory",
    "keyPoints": [
      "静态旧榜高分难区分背题泛化",
      "未公开硬题单测盲测四维互验",
      "切模型须单列负向回退比例"
    ],
    "compareRows": [
      {
        "label": "研究数学抗泄露",
        "before": "GSM8K 饱和",
        "after": "FrontierMath 95.1%",
        "delta": "未公开新题"
      },
      {
        "label": "真实仓库工程",
        "before": "孤立函数补全",
        "after": "SWE Verified 83.5%",
        "delta": "容器全单测"
      },
      {
        "label": "人类双盲交互",
        "before": "主观口径飘移",
        "after": "WebDev 1820.3",
        "delta": "置信区间约束"
      }
    ]
  },
  {
    "id": "radar-fr-01",
    "category": "frontier",
    "categoryLabel": "前沿动态",
    "title": "2026 旗舰基准分化图谱：GPQA、FrontierMath 与 WebDev 各自领跑者实核",
    "author": {
      "name": "江砚",
      "role": "架构研究员",
      "tier": "LIFETIME",
      "initial": "江"
    },
    "createdAt": "2026-12-14 09:05",
    "aspectRatio": "3/4",
    "coverTheme": "obsidian",
    "coverKicker": "FRONTIER RADAR · 2026 Q4 SNAPSHOT",
    "coverHeadline": "2026 基准分化实核\n三巨头各占一座高地",
    "coverMetric": "96.8% / 95.1% / 1820",
    "coverSub": "基于 32 路信源 2,479 条核验分 · 闭源参数严格标 not_public",
    "coverVisual": "compare-bars",
    "slides": [
      {
        "title": "综合指数 ECI 榜首梯队：三家差距压缩在 1.5 分以内",
        "kicker": "SLIDE 01 · ECI TOP TIER",
        "visualType": "compare-bars",
        "headline": "Claude Fable 5.2、Gemini 4 Neon 与 GPT-6.2 Astra 三足鼎立",
        "metric": "ECI 171.4–172.9",
        "points": [
          "Claude Fable 5.2（Anthropic，2026-11）：ECI 172.87、FrontierMath 95.1%、WebDev 1815.5，3:1 混合 $16.00/1M。",
          "Gemini 4 Neon（Google DeepMind，2026-11）：ECI 171.58、GPQA 96.3%、LMArena 1522.9，3:1 混合 $6.00/1M。",
          "GPT-6.2 Astra（OpenAI，2026-11）：ECI 171.38、GPQA 96.84%（单项领跑）、FrontierMath 92.6%，3:1 混合 $16.00/1M。"
        ]
      },
      {
        "title": "细分赛道分化：盲测偏好 vs 前端代码 vs 科学推理",
        "kicker": "SLIDE 02 · DOMAIN SPECIALIZATION",
        "visualType": "metric-poster",
        "headline": "不存在单一全能通吃者，不同工种的最优解已清晰分化",
        "metric": "四赛道各自领跑",
        "points": [
          "科学难题 GPQA Diamond：GPT-6.2 Astra（96.84%）与 Gemini 4 Hydrogen（96.78%）领跑。",
          "人类文本双盲 LMArena Text：Gemini 4 Carbon（1538.9）与 Gemini 4 Argon（1527.7）占据前列。",
          "前端与全栈生成 WebDev Arena：Claude Opus 5.5（1820.3）与 Claude Fable 5.2（1815.5）持续领先。"
        ]
      },
      {
        "title": "严谨口径说明：闭源模型架构参数严守 not_public 红线",
        "kicker": "SLIDE 03 · EVIDENCE DISCIPLINE",
        "visualType": "checklist",
        "headline": "只记录独立核验分数、官方上下文与 API 报价，绝不猜写闭源层数",
        "metric": "1M 窗口成标配",
        "points": [
          "上述三家闭源旗舰均已原生提供 1,000K–1,050K 上下文窗口，但参数量、专家数与单字 KV 均未公开（not_public）。",
          "工程选型若对性价比敏感，同梯队的 GPT-6.1 Sol（ECI 168.3 / $4.00）与 GPT-6.1 Terra（ECI 167.1 / $2.00）已极接近顶配。",
          "完整置信区间与原榜出处链接均可在三七弦指标排行榜抽屉中逐条回溯。"
        ]
      }
    ],
    "body": "复核 2026 年 12 月 32 路信源实测快照可以确认，单一厂商通吃全部指标的格局已经结束：科学推理、研究级数学、文本双盲与前端交互四条赛道分别由不同旗舰领跑，而 $2–$6 档位正迅速逼近顶配能力线。\n\n三页卡片全部采用雷达库实测分与官方报价，闭源模型未公开参数严格维持 not_public 口径。",
    "tags": [
      "前沿动态",
      "ECI榜单",
      "模型横评",
      "基准实测"
    ],
    "likes": 468,
    "saves": 412,
    "comments": [
      {
        "id": "c-rfr01-1",
        "author": "陆峥",
        "tier": "PRO",
        "text": "把闭源参数标清 not_public 只写核验分数和价格，这比到处瞎编参数量的榜单靠谱多了。",
        "time": "1小时前"
      }
    ],
    "linkedRoute": {
      "type": "lab",
      "id": "vram",
      "label": "打开指标与显存台 · 查看 312 模型排行"
    },
    "coverArchetype": "obsidian-silk",
    "keyPoints": [
      "三家顶配 ECI 差 1.5 分",
      "科学数学前端赛道各自领跑",
      "闭源架构严守未公开红线"
    ],
    "compareRows": [
      {
        "label": "Claude Fable 5.2",
        "before": "ECI 172.87",
        "after": "FMath 95.1% / $16",
        "delta": "数学/前端领跑"
      },
      {
        "label": "Gemini 4 Neon",
        "before": "ECI 171.58",
        "after": "GPQA 96.3% / $6",
        "delta": "顶配性价比"
      },
      {
        "label": "GPT-6.2 Astra",
        "before": "ECI 171.38",
        "after": "GPQA 96.84% / $16",
        "delta": "科学单项榜首"
      }
    ]
  },
  {
    "id": "radar-fr-02",
    "category": "frontier",
    "categoryLabel": "前沿动态",
    "title": "1M 长窗开源低 KV 竞赛：DeepSeek V4-Pro、Ling 3.1 与 ERNIE 5.5 架构收敛",
    "author": {
      "name": "沈澈",
      "role": "推理系统架构师",
      "tier": "LIFETIME",
      "initial": "沈"
    },
    "createdAt": "2026-12-13 21:00",
    "aspectRatio": "4/5",
    "coverTheme": "indigo",
    "coverKicker": "FRONTIER RADAR · SUB-12 KiB CLUB",
    "coverHeadline": "开源旗舰跨入\n10 KiB 单字缓存时代",
    "coverMetric": "6.7–11.7 KiB / tok",
    "coverSub": "四家大厂路线殊途同归：稀疏线性 + 压缩全局注意力",
    "coverVisual": "compare-bars",
    "slides": [
      {
        "title": "四家代表开源旗舰一手 KV 账本横向对照",
        "kicker": "SLIDE 01 · VERIFIED OPEN SPECS",
        "visualType": "compare-bars",
        "headline": "即便总参飙至 560B–1.6T，单字全局缓存已被齐齐压到 12 KiB 以内",
        "metric": "较 2024 压缩 30×",
        "points": [
          "DeepSeek V4-Pro（1.6T / 49B 激活，61 层 CSA/HCA）：全局增长缓存 9.62 KiB/tok；V4-Flash（284B/13B）低至 6.72 KiB。",
          "ERNIE 5.5 Flash Base（280B / 14B 激活，37 HCA + 6 MLA/DSA）：8.54 KiB/tok，配 42 层 Latent MoE。",
          "Ling 3.1 Flash（560B / 25B 激活，63 KDA + 9 门控 MLA）：10.10 KiB/tok；GLM-5.3-Flash（320B / 18B）：11.69 KiB/tok。"
        ]
      },
      {
        "title": "技术收敛点：三大共通架构基因",
        "kicker": "SLIDE 02 · CONVERGENCE PATTERN",
        "visualType": "flow-mini",
        "headline": "超稀疏激活（< 5%）+ 线性/分层压缩缓存 + 内置 MTP 草稿头",
        "metric": "3 大共通基因",
        "points": [
          "基因 1：总参继续向 300B–2.8T 扩张吸收知识，激活参却严守 13B–50B 区间控制单步带宽。",
          "基因 2：全面放弃全层稠密 GQA，改由 75%–88% 线性/滑窗层配 12%–25% 压缩全局注意力层。",
          "基因 3：把 1 层 MTP 多词元预测头固化进基座，出厂即自带零外挂投机加速能力。"
        ]
      },
      {
        "title": "对推理引擎与硬件规划的直接影响",
        "kicker": "SLIDE 03 · INFRA IMPACT",
        "visualType": "checklist",
        "headline": "长上下文并发不再卡死在 KV 池，瓶颈重新回到 MoE 专家通信与权重加载",
        "metric": "EP 通信成主矛盾",
        "points": [
          "10 KiB/tok 意味着 1M 窗口单路 BF16 KV 也不过 10 GiB（FP8 仅 5 GiB），长窗显存墙已被架构创新基本拆除。",
          "下一阶段集群优化主战场转向大规模 Expert Parallelism（EP）的 All-to-All 负载均衡与低延迟互联。",
          "对开发者而言，阅读模型卡时关注「激活参 + 单字 KV + 层混排比」比只看总参数更有意义。"
        ]
      }
    ],
    "body": "将 2024 年 70B 稠密模型的 320 KiB/tok 与 2026 年四家开源大厂旗舰并排核对，可观察到一次高度一致的架构收敛：DeepSeek、ERNIE、Ling 与 GLM 均把数百亿至万亿模型的单字全局缓存压入 10 KiB 量级。\n\n三页卡片归纳四家一手核验规格、三大共通架构基因与集群瓶颈向 EP 通信转移的工程判断。",
    "tags": [
      "开源旗舰",
      "低KV趋势",
      "DeepSeekV4",
      "前沿动态"
    ],
    "likes": 356,
    "saves": 341,
    "comments": [
      {
        "id": "c-rfr02-1",
        "author": "顾临",
        "tier": "LIFETIME",
        "text": "320 KiB 降到 10 KiB 确实把长窗显存墙拆了，现在集群瓶颈真全跑到 EP 通信和路由均衡上了。",
        "time": "4小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "deepseek-v4-pro",
      "label": "模型档案 · DeepSeek V4-Pro (1.6T)"
    },
    "coverArchetype": "obsidian-silk",
    "keyPoints": [
      "四家开源旗舰单字压入 12 KiB",
      "75% 以上层改走线性或滑窗压缩",
      "1M 窗口并发瓶颈转向 EP 通信"
    ],
    "compareRows": [
      {
        "label": "DeepSeek V4-Pro",
        "before": "1.6T / 49B 激活",
        "after": "61L CSA/HCA",
        "delta": "9.62 KiB/tok"
      },
      {
        "label": "ERNIE 5.5 Flash",
        "before": "280B / 14B 激活",
        "after": "37 HCA + 6 MLA",
        "delta": "8.54 KiB/tok"
      },
      {
        "label": "Ling 3.1 Flash",
        "before": "560B / 25B 激活",
        "after": "63 KDA + 9 MLA",
        "delta": "10.10 KiB/tok"
      }
    ],
    "archNodes": [
      {
        "name": "超稀疏激活 <5%",
        "sub": "300B–1.6T 总参底座"
      },
      {
        "name": "线性/分层压缩",
        "sub": "75–88% 非全注意层"
      },
      {
        "name": "内置 MTP 头",
        "sub": "零外挂投机加速"
      },
      {
        "name": "Sub-12 KiB KV",
        "sub": "1M 满窗 ~10 GiB"
      }
    ]
  },
  {
    "id": "radar-fr-03",
    "category": "frontier",
    "categoryLabel": "前沿动态",
    "title": "帕累托成本前沿实测：$0.20–$0.30/1M 档位的四匹高效主力盘点",
    "author": {
      "name": "韩牧",
      "role": "AI 平台技术总监",
      "tier": "LIFETIME",
      "initial": "韩"
    },
    "createdAt": "2026-12-13 13:50",
    "aspectRatio": "1/1",
    "coverTheme": "emerald",
    "coverKicker": "FRONTIER RADAR · $0.25 SWEET SPOT",
    "coverHeadline": "$0.20–$0.30 甜点带\n四匹高能主力横评",
    "coverMetric": "ECI 147–160",
    "coverSub": "Claude Haiku 5.5 · GPT-6 Luna · GLM-5.3-Flash · V4-Flash",
    "coverVisual": "metric-poster",
    "slides": [
      {
        "title": "为什么 $0.20–$0.30/1M 是 2026 商业落地的黄金主力带？",
        "kicker": "SLIDE 01 · SWEET SPOT",
        "visualType": "metric-poster",
        "headline": "以不到旗舰 2% 的单价，拿到 ECI 147–160 与 90% GPQA 科学推理线",
        "metric": "< 2% 旗舰成本",
        "points": [
          "过去低价小模型往往在复杂推理上断崖下跌；2026 借助强师在线蒸馏与稀疏 MoE，甜点带能力已逼近去年顶配。",
          "单日消耗 1 亿 token（3:1 混合）月账单仅约 $600–$840，让中小型 SaaS 与独立开发者也能直接跑通正毛利。",
          "以下四台模型均来自三七弦雷达数据库同步实测报价与核验评测分。"
        ]
      },
      {
        "title": "四匹主力核验参数与价格一表看清",
        "kicker": "SLIDE 02 · VERIFIED COMPARISON",
        "visualType": "compare-bars",
        "headline": "闭源强蒸馏与开源稀疏 MoE 在这一价位短兵相接",
        "metric": "4 台实测对照",
        "points": [
          "Claude Haiku 5.5（闭源）：ECI 160.1 / GPQA 89.6% / WebDev 1594.7，$0.14/$0.68（3:1 混合 $0.27/1M）。",
          "GPT-6 Luna（闭源）：ECI 156.7 / GPQA 90.5%，$0.10/$0.50（3:1 混合 $0.20/1M）。",
          "GLM-5.3-Flash（开源 320B/18B）：ECI 153.7 / GPQA 90.2%，$0.20/$0.50（3:1 $0.28/1M），支持私有化自建。",
          "DeepSeek V4-Flash（开源 284B/13B）：ECI 146.9，$0.25/$0.30（3:1 $0.26/1M），单字 KV 仅 6.72 KiB。"
        ]
      },
      {
        "title": "选型决策树：闭源低价 vs 开源可自建",
        "kicker": "SLIDE 03 · SELECTION GUIDE",
        "visualType": "checklist",
        "headline": "前端交互与快速试错用 Haiku/Luna，数据合规与自建扩展用 GLM/V4-Flash",
        "metric": "开源可无缝迁自建",
        "points": [
          "早期冷启动阶段优先走低价闭源 API，零运维验证商业留存。",
          "若客户有本地部署或长上下文极低 KV 诉求，从第一天就把 Prompt 与单测对齐到开源 Flash 系模型。",
          "避免把系统硬绑定到单一厂商专有参数，保留统一 OpenAI 兼容网关随时按月度报价热切换。"
        ]
      }
    ],
    "body": "对大多数产品与独立开发团队而言，决定毛利结构的并非 $16/1M 的榜首旗舰，而是 $0.20–$0.30/1M 甜点带中哪台主力兼顾稳定性与可迁移性。\n\n三页卡片横向核对落在此区间的四台实测代表模型（Haiku 5.5、GPT-6 Luna、GLM-5.3-Flash 与 DeepSeek V4-Flash），厘清冷启动与私有化扩展的分界。",
    "tags": [
      "性价比模型",
      "帕累托前沿",
      "开源选型",
      "前沿动态"
    ],
    "likes": 334,
    "saves": 358,
    "comments": [
      {
        "id": "c-rfr03-1",
        "author": "周砚",
        "tier": "FREE",
        "text": "日耗 1 亿 token 月费才不到八百美元还能有 90% GPQA，独立开发者的成本红利太大了。",
        "time": "5小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "deepseek-v4-flash",
      "label": "模型档案 · DeepSeek V4-Flash (284B)"
    },
    "coverArchetype": "editorial-ivory",
    "keyPoints": [
      "不到 2% 价达九成 GPQA",
      "日耗 1 亿词元月账单不足八百",
      "开源 Flash 系支持平滑迁自建"
    ],
    "compareRows": [
      {
        "label": "Claude Haiku 5.5",
        "before": "ECI 160.1 / 闭源",
        "after": "3:1 $0.27/1M",
        "delta": "前端与速度稳"
      },
      {
        "label": "GPT-6 Luna",
        "before": "GPQA 90.5% / 闭源",
        "after": "3:1 $0.20/1M",
        "delta": "推理甜点"
      },
      {
        "label": "GLM-5.3-Flash",
        "before": "320B/18B 开源",
        "after": "3:1 $0.28/1M",
        "delta": "可私有化自建"
      }
    ]
  },
  {
    "id": "radar-fr-04",
    "category": "frontier",
    "categoryLabel": "前沿动态",
    "title": "120B 级超稀疏小巨人对决：Mistral Small 4 (119B) vs GPT-OSS (120B)",
    "author": {
      "name": "方宁",
      "role": "端侧模型工程师",
      "tier": "PRO",
      "initial": "方"
    },
    "createdAt": "2026-12-12 18:15",
    "aspectRatio": "3/4",
    "coverTheme": "amber",
    "coverKicker": "FRONTIER RADAR · 120B ULTRA-SPARSE",
    "coverHeadline": "120B 级超稀疏双雄\nMLA 22.5 vs 滑窗 72 KiB",
    "coverMetric": "5.1B / 6.6B 激活",
    "coverSub": "两套截然不同的百亿级低延迟开源架构路线对比",
    "coverVisual": "compare-bars",
    "slides": [
      {
        "title": "同体量、同激活比，但注意力路线完全分道扬镳",
        "kicker": "SLIDE 01 · ARCHITECTURE SPLIT",
        "visualType": "compare-bars",
        "headline": "Mistral Small 4 走全 36 层 MLA，GPT-OSS 120B 走交替滑窗 + 全局 GQA",
        "metric": "22.5 vs 72.0 KiB",
        "points": [
          "Mistral Small 4（119B 总参 / 6.63B 激活，占比 5.57%）：36 层全 MLA（kv_lora=256）、128 路由专家选 4 + 1 共享，单字 KV 仅 22.5 KiB。",
          "GPT-OSS 120B（117B 总参 / 5.1B 激活，占比 4.36%）：交替滑窗注意力与全局 GQA、词表 201K，单字 KV 为 72.0 KiB。",
          "同等 128K 上下文下，Mistral Small 4 单路 KV 仅 2.81 GiB，比 GPT-OSS 120B（9.0 GiB）省下近七成缓存空间。"
        ]
      },
      {
        "title": "实测成本与能力锚点：极低推理定价的背后是 5B 级激活量",
        "kicker": "SLIDE 02 · EFFICIENCY ECONOMICS",
        "visualType": "metric-poster",
        "headline": "百亿级总参装下广博知识，5B–6.6B 激活带来小模型级首字与吐字速度",
        "metric": "GPT-OSS $0.10 / 1M",
        "points": [
          "雷达实测：GPT-OSS 120B 达到 ECI 140.3 / GPQA 75.8%，3:1 混合托管报价低至 $0.10/1M（$0.05/$0.25）。",
          "单张 H100（80GB）在 4-bit 量化下即可独立装下整台 117B–119B 权重（~58–62 GiB），单卡就能服务百亿级知识底座。",
          "相比 70B 稠密模型（FP8 权重 65 GiB、每步搬运 65 GB），120B 超稀疏 MoE 单步搬运量压低十倍以上。"
        ]
      },
      {
        "title": "选型结论：长上下文并发优先 MLA，短窗工具路由两者皆可",
        "kicker": "SLIDE 03 · TAKEAWAY",
        "visualType": "checklist",
        "headline": "70B 稠密正在被 120B/5B 超稀疏 MoE 全面替代",
        "metric": "单张 80GB 卡甜点",
        "points": [
          "单卡 80GB / 141GB 部署场景下，120B 级超稀疏 MoE 同时兼顾更高总知识容量与数倍于 70B 稠密的解码速度。",
          "涉及长文档分析与高并发多轮对话时，Mistral Small 4 的 22.5 KiB/tok MLA 显存优势更为明显。",
          "若追求最低公有云 API 单价或生态开箱即用，GPT-OSS 120B（$0.10/1M）极具性价比。"
        ]
      }
    ],
    "body": "2026 年单张 80GB 显卡的开源主力已由 70B 稠密转向「120B 总参 + 5B–6.6B 激活」的超稀疏小巨人。将 Mistral Small 4 与 GPT-OSS 120B 并列对照，恰好能直观比较全 MLA 与交替滑窗 GQA 在长上下文显存账上的分水岭。\n\n三页卡片对齐两款模型的核验规格、单卡装载余量与适用场景。",
    "tags": [
      "MistralSmall4",
      "GPTOSS",
      "超稀疏MoE",
      "前沿动态"
    ],
    "likes": 289,
    "saves": 274,
    "comments": [
      {
        "id": "c-rfr04-1",
        "author": "江砚",
        "tier": "LIFETIME",
        "text": "Mistral Small 4 把 kv_lora 压到 256 做出 22.5 KiB/tok，说明 MLA 已经从 DeepSeek 扩散成行业通用原语了。",
        "time": "6小时前"
      }
    ],
    "linkedRoute": {
      "type": "model",
      "id": "mistral-small-4",
      "label": "模型档案 · Mistral Small 4 (119B)"
    },
    "coverArchetype": "metric-duel",
    "keyPoints": [
      "120B 稀疏 5B 替 70B",
      "全 MLA 较滑窗省七成 KV",
      "单张 80G 卡 4-bit 可装"
    ],
    "compareRows": [
      {
        "label": "单字 BF16 KV",
        "before": "GPT-OSS 72.0 KiB",
        "after": "Mistral S4 22.5K",
        "delta": "省 68.8% KV"
      },
      {
        "label": "128K 单路 KV",
        "before": "GPT-OSS 9.00 GiB",
        "after": "Mistral S4 2.81G",
        "delta": "省 6.19 GiB"
      },
      {
        "label": "激活参 / 总参",
        "before": "GPT-OSS 5.1B/117B",
        "after": "Mistral 6.6B/119B",
        "delta": "4.4% vs 5.6%"
      }
    ]
  }
];

  global.SQX_RADAR_COMMUNITY_PACK = {
    version: '2026-12-14.v2',
    generatedAt: '2026-12-14',
    source: '三七弦前沿雷达 971 模型主库 & 154 模型一手架构核验',
    posts: POSTS
  };
})(typeof window !== 'undefined' ? window : globalThis);
