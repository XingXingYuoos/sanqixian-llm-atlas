/* 三七弦 · 数据层
   仅收录公开发布信息;未公开项一律标注「未公开 / 资料待补充」,不推测继承关系。 */

window.SQX_DATA = (() => {
  const PENDING = '资料待补充';

  const TRACKS = [
    { id: 'flagship', label: '旗舰', hint: '代表性主力型号', color: 'var(--t-flagship)' },
    { id: 'small', label: '轻量', hint: '更小、更低成本', color: 'var(--t-small)' },
    { id: 'reasoning', label: '推理', hint: '先思考再回答', color: 'var(--t-reasoning)' },
    { id: 'open', label: '开放权重', hint: '公开发布权重', color: 'var(--t-open)' },
  ];

  const TRACK_LABEL = Object.fromEntries(TRACKS.map((t) => [t.id, t.label]));

  const COMPANIES = [
    {
      "id": "openai",
      "name": "OpenAI",
      "status": "ready",
      "city": "San Francisco",
      "country": "美国",
      "lat": 37.7749,
      "lon": -122.4194,
      "site": {
        "label": "总部",
        "city": "San Francisco",
        "country": "美国",
        "kind": "总部",
        "lat": 37.7749,
        "lon": -122.4194
      }
    },
    {
      "id": "anthropic",
      "name": "Anthropic",
      "status": "ready",
      "city": "San Francisco",
      "country": "美国",
      "lat": 37.7749,
      "lon": -122.4194,
      "site": {
        "label": "纽约办公室",
        "city": "New York",
        "country": "美国",
        "kind": "办公室",
        "lat": 40.726,
        "lon": -74.007
      }
    },
    {
      "id": "google",
      "name": "Google",
      "status": "ready",
      "city": "Mountain View",
      "country": "美国",
      "lat": 37.3861,
      "lon": -122.0839,
      "site": {
        "label": "DeepMind",
        "city": "London",
        "country": "英国",
        "kind": "研究所",
        "lat": 51.5074,
        "lon": -0.1278
      }
    },
    {
      "id": "meta",
      "name": "Meta",
      "status": "ready",
      "city": "Menlo Park",
      "country": "美国",
      "lat": 37.453,
      "lon": -122.1817,
      "site": {
        "label": "FAIR 实验室",
        "city": "Montreal",
        "country": "加拿大",
        "kind": "研究所",
        "lat": 45.5017,
        "lon": -73.5673
      }
    },
    {
      "id": "deepseek",
      "name": "DeepSeek",
      "status": "ready",
      "city": "杭州",
      "country": "中国",
      "lat": 30.2741,
      "lon": 120.1551,
      "site": {
        "label": "总部",
        "city": "杭州",
        "country": "中国",
        "kind": "总部",
        "lat": 30.2741,
        "lon": 120.1551
      }
    },
    {
      "id": "alibaba",
      "name": "Alibaba",
      "status": "ready",
      "city": "杭州",
      "country": "中国",
      "lat": 30.2741,
      "lon": 120.1551,
      "site": {
        "label": "达摩院",
        "city": "Singapore",
        "country": "新加坡",
        "kind": "研究所",
        "lat": 1.2789,
        "lon": 103.8536
      }
    },
    {
      "id": "xai",
      "name": "xAI",
      "status": "ready",
      "city": "Palo Alto",
      "country": "美国",
      "lat": 37.4419,
      "lon": -122.143,
      "site": {
        "label": "Colossus 超算",
        "city": "Memphis",
        "country": "美国",
        "kind": "算力中心",
        "lat": 35.1495,
        "lon": -90.049
      }
    }
  ];

  const MODELS = [
  {
    "id": "gpt-1",
    "title": "GPT-1",
    "family": "GPT",
    "variant": "117M",
    "year": 2018,
    "month": 6,
    "track": "flagship",
    "tagline": "先无监督预训练、再按任务微调的 Transformer 解码器，奠定 GPT 路线。",
    "params": "约 1.17 亿",
    "context": "512 token",
    "modality": "文本",
    "weights": "开放权重（研究代码）",
    "blocks": [
      "输入：BPE token + 位置嵌入",
      "Transformer 解码器 × 12 层(掩码自注意力 + 前馈)",
      "语言建模头 / 任务微调头"
    ],
    "training": "先在 BooksCorpus 上做无监督语言建模预训练，再针对下游任务加判别式微调。",
    "tech": "解码器式 Transformer；「预训练 + 微调」范式。",
    "sources": [
      "Radford 等,Improving Language Understanding by Generative Pre-Training(OpenAI,2018)"
    ],
    "techIds": [
      "transformer",
      "t1"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-01",
    "storyTitle": "预训练奠基：从读书到放出权重",
    "storyPath": "/stories/1-01"
  },
  {
    "id": "gpt-2",
    "kbKey": "gpt-2-xl-1-5b",
    "title": "GPT-2",
    "family": "GPT",
    "variant": "最大 1.5B",
    "year": 2019,
    "month": 2,
    "track": "flagship",
    "tagline": "拥有 15 亿参数，展示无需微调的零样本任务迁移。",
    "params": "最大约 15 亿",
    "context": "1024 token",
    "modality": "文本",
    "weights": "分阶段发布",
    "blocks": [
      "输入：字节级 BPE token + 位置嵌入",
      "Transformer 解码器 × 48 层(最大版本)",
      "语言建模头"
    ],
    "training": "在约 40GB 的 WebText 上做下一词预测，不做任务专门微调，评估零样本迁移。",
    "tech": "更大规模的解码器 Transformer；零样本任务迁移。",
    "sources": [
      "Radford 等,Language Models are Unsupervised Multitask Learners(OpenAI,2019)"
    ],
    "techIds": [
      "transformer",
      "t1",
      "t2"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-01",
    "storyTitle": "预训练奠基：从读书到放出权重",
    "storyPath": "/stories/1-01"
  },
  {
    "id": "gpt-2-open",
    "kbKey": "gpt-2-xl-1-5b",
    "title": "GPT-2 完整权重",
    "family": "GPT",
    "variant": "1.5B 权重",
    "year": 2019,
    "month": 11,
    "track": "open",
    "tagline": "分阶段发布的最后一步：1.5B 完整模型权重公开。",
    "params": "约 15 亿",
    "context": "1024 token",
    "modality": "文本",
    "weights": "开放权重",
    "blocks": [
      "输入：字节级 BPE token + 位置嵌入",
      "Transformer 解码器 × 48 层",
      "语言建模头"
    ],
    "training": "沿用 GPT-2 1.5B（48 层解码器、字节级 BPE）在 WebText 语料上的自回归预训练权重；本节点记录分阶段公开策略的最终权重释放，属于权重公开事件，完整算力开销未披露。",
    "tech": "分阶段发布策略；结构同 GPT-2。",
    "sources": [
      "OpenAI,GPT-2: 1.5B Release(2019)"
    ],
    "techIds": [
      "t2"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-01",
    "storyTitle": "预训练奠基：从读书到放出权重",
    "storyPath": "/stories/1-01"
  },
  {
    "id": "gpt-3",
    "title": "GPT-3",
    "family": "GPT-3 系列",
    "variant": "175B",
    "year": 2020,
    "month": 5,
    "track": "flagship",
    "tagline": "1750 亿参数的稠密解码器，凭少样本提示完成多种任务。",
    "params": "约 1750 亿",
    "context": "2048 token",
    "modality": "文本",
    "weights": "闭源(API)",
    "blocks": [
      "输入：BPE token + 位置嵌入",
      "Transformer 解码器 × 96 层",
      "稠密与局部稀疏注意力交替",
      "语言建模头"
    ],
    "training": "在大规模文本语料上预训练(论文报告约 3000 亿 token 量级)，以零样本/少样本提示评估。",
    "tech": "规模定律指导的放大；上下文内少样本学习。",
    "sources": [
      "Brown 等,Language Models are Few-Shot Learners(2020)",
      "Kaplan 等,Scaling Laws for Neural Language Models(2020)"
    ],
    "techIds": [
      "t3",
      "t4"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-02",
    "storyTitle": "规模化与少样本：把任务写进上下文",
    "storyPath": "/stories/1-02",
    "kbKey": "gpt-3-175b"
  },
  {
    "id": "codex-12b",
    "title": "Codex",
    "family": "Codex",
    "variant": "12B",
    "year": 2021,
    "month": 8,
    "track": "flagship",
    "company": "openai",
    "tagline": "在代码上微调的 GPT 模型，是 GitHub Copilot 的底座。",
    "params": "约120亿",
    "context": "2048 token",
    "modality": "文本(代码)",
    "weights": "闭源(API已停用)",
    "blocks": [
      "GPT-3底座",
      "在GitHub代码上微调",
      "多语言代码生成"
    ],
    "training": "在GPT-3底座上，用GitHub公开代码（主要Python）做微调，优化代码补全和生成任务。",
    "tech": "代码预训练；微调。",
    "sources": [
      "Chen等, Evaluating Large Language Models Trained on Code (OpenAI, 2021-07)",
      "OpenAI Codex博客 (2021-08)"
    ],
    "techIds": [
      "t1"
    ],
    "boundary": "12B参数量来自论文；code-davinci-002等API版本参数量未公开，不与论文版本混淆。",
    "storyId": "1-02",
    "storyTitle": "规模化与少样本：把任务写进上下文",
    "storyPath": "/stories/1-02"
  },
  {
    "id": "instructgpt",
    "title": "InstructGPT",
    "family": "GPT-3 系列",
    "variant": "1.3B/6B/175B",
    "year": 2022,
    "month": 1,
    "track": "flagship",
    "tagline": "用人类反馈让模型更会遵循指令，1.3B 的输出被偏好胜过 175B 的 GPT-3。",
    "params": "1.3B / 6B / 175B",
    "context": "2048 token",
    "modality": "文本",
    "weights": "闭源(API)",
    "blocks": [
      "GPT-3 预训练底座",
      "监督微调 SFT(人工示范)",
      "奖励模型 RM(人类偏好排序)",
      "PPO 强化学习优化策略"
    ],
    "training": "基于 GPT-3 预训练底座完成三阶段对齐：先用人工指令示范做监督微调（SFT），再以人工偏好排序训练奖励模型（RM），最后用 PPO 强化学习优化策略；底层算力与完整原始标注语料官方未公开。",
    "tech": "基于人类反馈的强化学习(RLHF)。",
    "sources": [
      "Ouyang 等,Training language models to follow instructions with human feedback(2022)"
    ],
    "techIds": [
      "t5"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-03",
    "storyTitle": "指令对齐与对话：让能力朝向请求",
    "storyPath": "/stories/1-03"
  },
  {
    "id": "whisper",
    "title": "Whisper",
    "family": "Whisper",
    "variant": "39M–1.55B",
    "year": 2022,
    "month": 9,
    "track": "open",
    "tagline": "用 68 万小时弱监督音频训练的开放语音识别模型。",
    "params": "约 3900 万–15.5 亿",
    "context": "30 秒音频窗口",
    "modality": "音频 → 文本",
    "weights": "开放权重",
    "blocks": [
      "音频 → 对数梅尔频谱(30 秒片段)",
      "Transformer 编码器",
      "Transformer 解码器(多任务 token)",
      "输出：转写 / 翻译 / 语种识别"
    ],
    "training": "采用编码器-解码器 Transformer 架构，在约 68 万小时多语言、多任务弱监督互联网音频-文本对上联合训练转写、语音翻译与语种识别；权重开放，但完整音频来源清单与训练算力开销官方未公开。",
    "tech": "编码器-解码器 Transformer；大规模弱监督。",
    "sources": [
      "Radford 等,Robust Speech Recognition via Large-Scale Weak Supervision(OpenAI,2022)"
    ],
    "techIds": [
      "t6"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-03",
    "storyTitle": "指令对齐与对话：让能力朝向请求",
    "storyPath": "/stories/1-03"
  },
  {
    "id": "gpt-3-5",
    "title": "GPT-3.5",
    "family": "GPT-3.5 系列",
    "variant": "ChatGPT 初代",
    "year": 2022,
    "month": 11,
    "track": "flagship",
    "tagline": "ChatGPT 背后的对话模型：在 GPT-3.5 系列底座上用 RLHF 做对话微调。",
    "params": "未公开",
    "context": "4096 token",
    "modality": "文本",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "GPT-3.5 系列预训练底座",
      "RLHF 对话微调",
      "内部结构细节未公开"
    ],
    "training": "官方发布说明披露其在 GPT-3.5 系列预训练底座上沿用 RLHF 流程开展多轮对话对齐微调，直接支撑 ChatGPT 产品上线；但具体参数规模、训练语料配比、算力投入与内部架构细节均未公开。",
    "tech": "对话场景的 RLHF。",
    "sources": [
      "OpenAI,Introducing ChatGPT(2022)"
    ],
    "techIds": [
      "t5"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-03",
    "storyTitle": "指令对齐与对话：让能力朝向请求",
    "storyPath": "/stories/1-03"
  },
  {
    "id": "gpt-3-5-turbo",
    "title": "GPT-3.5 Turbo",
    "family": "GPT-3.5 系列",
    "variant": "Turbo",
    "year": 2023,
    "month": 3,
    "track": "small",
    "tagline": "面向 API 开发者的低成本对话模型。",
    "params": "未公开",
    "context": "4K / 16K token",
    "modality": "文本",
    "weights": "闭源(API)",
    "blocks": [
      "对话模型底座",
      "RLHF 对话微调",
      "内部结构细节未公开"
    ],
    "training": "面向 API 开发者推出的 ChatGPT 同源对话模型，基于对话底座并经 RLHF 对话微调，在保留交互质量的同时压低调用成本；官方未公开其参数规模、训练数据构成、算力投入及内部架构细节。",
    "tech": "对话 API 化；与 GPT-3.5 同系列。",
    "sources": [
      "OpenAI,Introducing ChatGPT and Whisper APIs(2023)"
    ],
    "techIds": [
      "t5"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-04",
    "storyTitle": "多模态旗舰：能力、入口与执行之间",
    "storyPath": "/stories/1-04"
  },
  {
    "id": "gpt-4",
    "title": "GPT-4",
    "family": "GPT-4 系列",
    "variant": "标准",
    "year": 2023,
    "month": 3,
    "track": "flagship",
    "tagline": "接受图像与文本输入的大型多模态模型，内部结构未公开。",
    "params": "未公开",
    "context": "8K / 32K(不同版本)",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "Transformer 式下一词预测预训练(内部结构未公开)",
      "RLHF 后训练",
      "输出：文本"
    ],
    "training": "技术报告称其为预训练预测下一词、再经 RLHF 后训练；训练数据、算力与参数量未公开。",
    "tech": "多模态输入；RLHF 后训练；可预测的扩展。",
    "sources": [
      "OpenAI,GPT-4 Technical Report(2023)"
    ],
    "techIds": [
      "t8",
      "t5"
    ],
    "boundary": "技术报告明确不披露模型规模、架构细节、训练数据与算力。",
    "storyId": "1-04",
    "storyTitle": "多模态旗舰：能力、入口与执行之间",
    "storyPath": "/stories/1-04",
    "kbKey": "gpt-4"
  },
  {
    "id": "gpt-4-turbo",
    "title": "GPT-4 Turbo",
    "family": "GPT-4 系列",
    "variant": "Turbo",
    "year": 2023,
    "month": 11,
    "track": "flagship",
    "tagline": "128K 上下文、更新知识截止日期的 GPT-4 版本。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "输入：文本 + 图像",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "2023 年 DevDay 发布的 GPT-4 迭代版，支持文本与图像输入及 128K 长上下文窗口，官方披露其知识截止日期更新至 2023 年 4 月；具体预训练与后训练配方、参数规模、语料及算力细节未公开。",
    "tech": "长上下文；成本下调。",
    "sources": [
      "OpenAI,New models and developer products announced at DevDay(2023)"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-04",
    "storyTitle": "多模态旗舰：能力、入口与执行之间",
    "storyPath": "/stories/1-04"
  },
  {
    "id": "gpt-4o",
    "title": "GPT-4o",
    "family": "GPT-4 系列",
    "variant": "o(omni)",
    "year": 2024,
    "month": 5,
    "track": "flagship",
    "tagline": "文本、视觉、音频由同一个神经网络端到端处理的旗舰模型。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本 / 图像 / 音频输入,文本 / 图像 / 音频输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本、图像、音频",
      "单一端到端网络(内部结构未公开)",
      "输出：文本、图像、音频"
    ],
    "training": "官方披露其采用单一神经网络跨文本、视觉与音频联合开展端到端训练，取代此前多模型串行拼接语音链路；但模型参数规模、各模态训练语料配比、算力开销及内部网络架构细节均未公开。",
    "tech": "原生多模态端到端；低延迟语音对话。",
    "sources": [
      "OpenAI,Hello GPT-4o(2024)"
    ],
    "techIds": [
      "t9"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-05",
    "storyTitle": "全能与推理起步：有时更快，有时多想一会儿",
    "storyPath": "/stories/1-05",
    "kbKey": "gpt-4o"
  },
  {
    "id": "gpt-4o-mini",
    "title": "GPT-4o mini",
    "family": "GPT-4 系列",
    "variant": "mini",
    "year": 2024,
    "month": 7,
    "track": "small",
    "tagline": "成本效率更高的小模型，替代 GPT-3.5 Turbo 的位置。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "输入：文本 + 图像",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "面向高性价比 API 场景推出的轻量多模态型号，支持文本与图像输入并接替 GPT-3.5 Turbo 的常规调用定位；官方未公开其参数规模、是否经模型蒸馏或独立训练、语料构成及算力细节。",
    "tech": "小模型定位；低成本。",
    "sources": [
      "OpenAI,GPT-4o mini: advancing cost-efficient intelligence(2024)"
    ],
    "techIds": [],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-05",
    "storyTitle": "全能与推理起步：有时更快，有时多想一会儿",
    "storyPath": "/stories/1-05"
  },
  {
    "id": "o1-preview",
    "title": "o1-preview",
    "family": "o 系列",
    "variant": "preview",
    "year": 2024,
    "month": 9,
    "track": "reasoning",
    "tagline": "回答前先生成长思维链的首个 o 系列预览模型。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本",
      "思维链推理阶段(推理时多花算力)",
      "最终回答",
      "内部结构未公开"
    ],
    "training": "官方披露采用大规模强化学习训练模型在正式作答前生成内部思维链，并允许在推理阶段投入更多算力攻坚复杂问题；底座参数、强化学习算法、语料与算力细节未公开，原始思维链亦不对外展示。",
    "tech": "强化学习的思维链；推理时计算。",
    "sources": [
      "OpenAI,Introducing OpenAI o1-preview(2024)",
      "OpenAI,Learning to reason with LLMs(2024)"
    ],
    "techIds": [
      "t10"
    ],
    "boundary": "思维链原文不向用户展示；训练细节未公开。",
    "storyId": "1-05",
    "storyTitle": "全能与推理起步：有时更快，有时多想一会儿",
    "storyPath": "/stories/1-05"
  },
  {
    "id": "o1-mini",
    "title": "o1-mini",
    "family": "o 系列",
    "variant": "mini",
    "year": 2024,
    "month": 9,
    "track": "reasoning",
    "company": "openai",
    "tagline": "面向数学、代码与科学推理的轻量推理模型，成本显著低于 o1-preview。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本",
      "强化学习思维链推理阶段",
      "最终回答",
      "内部结构未公开"
    ],
    "training": "与 o1-preview 同期发布，针对 STEM 与编程推理任务做强化学习优化；细节未公开。",
    "tech": "强化学习思维链；轻量推理档。",
    "sources": [
      "OpenAI, OpenAI o1-mini: advancing cost-efficient reasoning (2024-09)"
    ],
    "techIds": [
      "t10"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-05",
    "storyTitle": "全能与推理起步：有时更快，有时多想一会儿",
    "storyPath": "/stories/1-05"
  },
  {
    "id": "o1",
    "title": "o1",
    "family": "o 系列",
    "variant": "正式版",
    "year": 2024,
    "month": 12,
    "track": "reasoning",
    "tagline": "o 系列正式版：更强的推理，并支持图像输入。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "思维链推理阶段",
      "最终回答",
      "内部结构未公开"
    ],
    "training": "作为 o 系列正式版，沿用大规模强化学习思维链路线并扩展至文本与图像多模态输入，同时在安全后训练引入审慎对齐；其参数规模、具体强化学习配方、训练语料、算力投入与原始思维链均未公开。",
    "tech": "强化学习思维链；审慎对齐。",
    "sources": [
      "OpenAI,OpenAI o1 System Card(2024)"
    ],
    "techIds": [
      "t10",
      "t11"
    ],
    "boundary": "思维链原文不向用户展示；训练细节未公开。",
    "storyId": "1-05",
    "storyTitle": "全能与推理起步：有时更快，有时多想一会儿",
    "storyPath": "/stories/1-05",
    "kbKey": "openai-o1"
  },
  {
    "id": "o3-mini",
    "title": "o3-mini",
    "family": "o 系列",
    "variant": "mini",
    "year": 2025,
    "month": 1,
    "track": "reasoning",
    "tagline": "成本效率更高的小型推理模型，擅长科学、数学与编码。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本",
      "思维链推理阶段(可调推理强度)",
      "最终回答",
      "内部结构未公开"
    ],
    "training": "沿用 o 系列强化学习思维链路线的小型推理模型，重点面向科学、数学与编码优化，并提供可调推理强度以平衡延迟与准确度；官方未公开其参数规模、底座来源、训练数据配比及算力开销。",
    "tech": "强化学习思维链；小型推理模型。",
    "sources": [
      "OpenAI,OpenAI o3-mini(2025)"
    ],
    "techIds": [
      "t10",
      "t11"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06"
  },
  {
    "id": "gpt-4-5",
    "title": "GPT-4.5",
    "family": "GPT-4 系列",
    "variant": "研究预览",
    "year": 2025,
    "month": 2,
    "track": "flagship",
    "tagline": "继续放大无监督学习规模的研究预览模型。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(研究预览)",
    "blocks": [
      "输入：文本 + 图像",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "官方将其定位为继续放大无监督预训练与后训练规模的研究预览型号，支持文本与图像输入；但该版本具体参数规模、训练词元总量、集群算力开销、后训练配方及内部架构细节均未公开。",
    "tech": "扩大无监督学习规模。",
    "sources": [
      "OpenAI,Introducing GPT-4.5(2025)"
    ],
    "techIds": [],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06"
  },
  {
    "id": "gpt-4-1",
    "title": "GPT-4.1",
    "family": "GPT-4.1 系列",
    "variant": "标准",
    "year": 2025,
    "month": 4,
    "track": "flagship",
    "tagline": "面向 API 的编码与长上下文强化版本，支持 100 万 token 上下文。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "输入：文本 + 图像",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "面向开发者 API 推出的文本与图像多模态迭代型号，官方强调其在编码、指令遵循与 100 万 token 超长上下文上的专项强化；具体参数规模、预训练语料配比、后训练流程与算力细节均未公开。",
    "tech": "长上下文；编码与指令遵循改进。",
    "sources": [
      "OpenAI,Introducing GPT-4.1 in the API(2025)"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06"
  },
  {
    "id": "gpt-4-1-mini",
    "title": "GPT-4.1 mini",
    "family": "GPT-4.1 系列",
    "variant": "mini",
    "year": 2025,
    "month": 4,
    "track": "small",
    "tagline": "GPT-4.1 系列的小型版本，兼顾延迟与成本。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "输入：文本 + 图像",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "随 GPT-4.1 同步面向开发者 API 发布的小型多模态档位，支持文本与图像输入，主打编码与常规任务中的低延迟与低成本；官方未披露其参数规模、训练策略、语料配比及算力细节。",
    "tech": "小模型；长上下文。",
    "sources": [
      "OpenAI,Introducing GPT-4.1 in the API(2025)"
    ],
    "techIds": [],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06"
  },
  {
    "id": "gpt-4-1-nano",
    "title": "GPT-4.1 nano",
    "family": "GPT-4.1 系列",
    "variant": "nano",
    "year": 2025,
    "month": 4,
    "track": "small",
    "tagline": "GPT-4.1 系列中最小、最快的版本。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "输入：文本 + 图像",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "GPT-4.1 系列中体量最小、速度最快的开发者 API 档位，支持文本与图像输入，面向极低延迟与高并发调用优化；官方未公开其参数规模、是否采用蒸馏方法、语料构成及训练算力细节。",
    "tech": "最小型号；低延迟。",
    "sources": [
      "OpenAI,Introducing GPT-4.1 in the API(2025)"
    ],
    "techIds": [],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06"
  },
  {
    "id": "o3",
    "title": "o3",
    "family": "o 系列",
    "variant": "正式版",
    "year": 2025,
    "month": 4,
    "track": "reasoning",
    "tagline": "推理强度更高、可在推理过程中调用工具的 o 系列模型。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "思维链推理 + 工具调用",
      "最终回答",
      "内部结构未公开"
    ],
    "training": "官方披露在 o 系列路线上继续扩大强化学习训练计算，支持文本与图像输入，并可在思维链推演过程中自主调用工具；其底层参数规模、强化学习算法细节、训练数据构成及算力总量均未公开。",
    "tech": "强化学习思维链；推理中使用工具。",
    "sources": [
      "OpenAI,Introducing OpenAI o3 and o4-mini(2025)"
    ],
    "techIds": [
      "t10",
      "t11"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06",
    "kbKey": "openai-o3"
  },
  {
    "id": "o4-mini",
    "title": "o4-mini",
    "family": "o 系列",
    "variant": "mini",
    "year": 2025,
    "month": 4,
    "track": "reasoning",
    "tagline": "面向高吞吐场景的小型推理模型。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "思维链推理 + 工具调用",
      "最终回答",
      "内部结构未公开"
    ],
    "training": "与 o3 同步发布的小型多模态推理模型，支持文本与图像输入并可在思维链中调用工具，主打高吞吐与成本效率；官方未公开其参数规模、强化学习训练配方、数据构成及集群算力细节。",
    "tech": "强化学习思维链；小型推理模型。",
    "sources": [
      "OpenAI,Introducing OpenAI o3 and o4-mini(2025)"
    ],
    "techIds": [
      "t10"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06"
  },
  {
    "id": "o3-pro",
    "title": "o3-pro",
    "family": "o 系列",
    "variant": "pro",
    "year": 2025,
    "month": 6,
    "track": "reasoning",
    "company": "openai",
    "tagline": "在 o3 基础上投入更长推理时计算的高可靠版本，面向科研与复杂工程。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "扩展推理时计算 + 工具调用",
      "最终回答",
      "内部结构未公开"
    ],
    "training": "官方说明其基于 o3 定位为高算力推理版本，支持图文输入与工具调用，通过投入更长推理时计算换取科研与复杂工程的更高稳定性；具体参数规模、训练数据配比、优化配方与算力细节未公开。",
    "tech": "推理时算力扩展；工具辅助推理；审慎对齐。",
    "sources": [
      "OpenAI, o3-pro Release Notes & API Documentation (2025-06)"
    ],
    "techIds": [
      "t10",
      "t11"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-06",
    "storyTitle": "推理扩展：把“想多久”变成可以调的旋钮",
    "storyPath": "/stories/1-06"
  },
  {
    "id": "gpt-oss-120b",
    "kbKey": "gpt-oss-120b",
    "title": "gpt-oss-120b",
    "family": "gpt-oss",
    "variant": "120b",
    "year": 2025,
    "month": 8,
    "track": "open",
    "tagline": "开放权重的混合专家推理模型，Apache 2.0 许可。",
    "params": "总计约 117B,每 token 激活约 5.1B",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：文本 token",
      "Transformer 块 × N(注意力 + 混合专家前馈)",
      "路由：每 token 选用部分专家",
      "输出：文本(含推理链)"
    ],
    "training": "采用稀疏混合专家架构（总参数约 117B、每 token 激活约 5.1B），模型卡披露其先经文本预训练，再沿用类 o 系列方式做推理链与工具调用后训练；完整预训练语料规模与算力细项未全部公开。",
    "tech": "混合专家(MoE)；可调推理强度。",
    "sources": [
      "OpenAI,Introducing gpt-oss(2025)",
      "OpenAI,gpt-oss-120b & gpt-oss-20b Model Card(2025)"
    ],
    "techIds": [
      "moe",
      "t10",
      "swa"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "gpt-oss-20b",
    "kbKey": "gpt-oss-20b",
    "title": "gpt-oss-20b",
    "family": "gpt-oss",
    "variant": "20b",
    "year": 2025,
    "month": 8,
    "track": "open",
    "tagline": "可在消费级设备本地运行的开放权重 MoE 模型。",
    "params": "总计约 21B,每 token 激活约 3.6B",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：文本 token",
      "Transformer 块 × N(注意力 + 混合专家前馈)",
      "路由：每 token 选用部分专家",
      "输出：文本(含推理链)"
    ],
    "training": "与 gpt-oss-120b 共享训练路线，采用稀疏 MoE 架构（总参约 21B、激活约 3.6B），经预训练与类 o 系列推理及工具后训练，适配本地设备部署；完整语料配比与算力细节未公开。",
    "tech": "混合专家(MoE)；本地部署。",
    "sources": [
      "OpenAI,Introducing gpt-oss(2025)",
      "OpenAI,gpt-oss-120b & gpt-oss-20b Model Card(2025)"
    ],
    "techIds": [
      "moe",
      "t10",
      "swa"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "gpt-5",
    "title": "GPT-5",
    "family": "GPT-5 系列",
    "variant": "旗舰",
    "year": 2025,
    "month": 8,
    "track": "flagship",
    "tagline": "官方称为统一系统：快速模型、深度推理模型与实时路由。",
    "params": "未公开",
    "context": "400K token（最大输出 128K）",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "路由：按任务选择快速或深度推理模型",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "官方将其描述为整合快速模型、深度推理模型与实时路由的统一系统，支持文本与图像输入并按任务难度动态分配路径；各子模型参数规模、路由训练机制、训练语料与算力细节均未完全公开。",
    "tech": "统一系统；按需推理。",
    "sources": [
      "OpenAI,Introducing GPT-5(2025)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07",
    "kbKey": "gpt-5"
  },
  {
    "id": "gpt-5-mini",
    "title": "GPT-5 mini",
    "family": "GPT-5 系列",
    "variant": "mini",
    "year": 2025,
    "month": 8,
    "track": "small",
    "tagline": "GPT-5 系列中更小、更低成本的版本。",
    "params": "未公开",
    "context": "400K token（最大输出 128K）",
    "modality": "文本 + 图像输入,文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "输入：文本 + 图像",
      "内部结构未公开",
      "输出：文本"
    ],
    "training": "随 GPT-5 同步发布的轻量多模态 API 版本，支持文本与图像输入，定位于以更低调用成本承接高频通用与辅助推理需求；官方未公开其参数规模、预训练与后训练配方、语料及算力细节。",
    "tech": "小模型定位。",
    "sources": [
      "OpenAI,Introducing GPT-5(2025)"
    ],
    "techIds": [],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "gpt-5-nano",
    "title": "GPT-5 nano",
    "family": "GPT-5 系列",
    "variant": "nano",
    "year": 2025,
    "month": 8,
    "track": "small",
    "company": "openai",
    "tagline": "GPT-5 家族最轻快、最低单价的 API 型号，保留 400K 上下文。",
    "params": "未公开",
    "context": "400K token（最大输出 128K）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "输入：文本 + 图像",
      "低延迟推理配置（内部结构未公开）",
      "输出：文本"
    ],
    "training": "随 GPT-5 同步面向开发者 API 推出的最轻量档位，支持文本与图像输入并保留 400K 上下文，主打摘要、分类与高并发低延迟调用；官方未公开其参数规模、训练配方、数据构成及算力投入。",
    "tech": "超轻量低延迟档；400K 长上下文。",
    "sources": [
      "OpenAI, Introducing GPT-5 for developers (2025-08-07)"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "gpt-5-1",
    "title": "GPT-5.1",
    "family": "GPT-5 系列",
    "variant": "Instant / Thinking",
    "year": 2025,
    "month": 11,
    "track": "flagship",
    "company": "openai",
    "tagline": "引入自适应推理深度，简单问题更快作答、难题自动延长思考。",
    "params": "未公开",
    "context": "400K token（最大输出 128K）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "Instant / Thinking 自适应推理深度控制",
      "输出：文本（内部结构未公开）"
    ],
    "training": "提供 Instant 与 Thinking 两档并支持可调 reasoning_effort；架构与训练语料未公开。",
    "tech": "自适应混合推理；编码与指令遵循增强。",
    "sources": [
      "OpenAI, GPT-5.1: A smarter, more conversational ChatGPT (2025-11)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "gpt-5-2",
    "title": "GPT-5.2",
    "family": "GPT-5 系列",
    "variant": "Instant / Thinking / Pro",
    "year": 2025,
    "month": 12,
    "track": "flagship",
    "company": "openai",
    "tagline": "强化专业知识工作、电子表格、长文档分析与软件工程代理的 5.x 迭代。",
    "params": "未公开",
    "context": "400K token（最大输出 128K）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "Instant / Thinking / Pro 多档推理",
      "长程工具执行（内部结构未公开）"
    ],
    "training": "2025 年 12 月发布的 5.x 迭代版，支持图文输入及 Instant、Thinking、Pro 多档推理，官方说明其针对专业文档、表格与长程工程代理强化后训练；参数规模、语料与内部结构未公开。",
    "tech": "混合推理；多档算力配置；长程代理能力。",
    "sources": [
      "OpenAI, Introducing GPT-5.2 (2025-12-11)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "gpt-5-4",
    "title": "GPT-5.4",
    "family": "GPT-5 系列",
    "variant": "标准 / Pro",
    "year": 2026,
    "month": 3,
    "track": "flagship",
    "company": "openai",
    "tagline": "上下文扩展至 105 万 token，整合编程、原生计算机操控与专业推理工作流。",
    "params": "未公开",
    "context": "1.05M token（最大输出 128K）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：超长文本 + 图像",
      "百万级上下文与工具/桌面执行协同",
      "内部结构未公开"
    ],
    "training": "2026 年 3 月推出的统一旗舰版本，将上下文窗口扩展至 105 万 token，并针对编程、原生计算机操控与专业代理推理流程开展整合强化；具体参数规模、训练配方、语料与算力细节未公开。",
    "tech": "百万级长上下文；原生计算机操控与代理推理。",
    "sources": [
      "OpenAI, Introducing GPT-5.4 (2026-03-05)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "gpt-6-astra",
    "title": "GPT-6 Astra",
    "family": "GPT-6 系列",
    "variant": "Astra",
    "year": 2026,
    "month": 9,
    "track": "flagship",
    "company": "openai",
    "tagline": "OpenAI 2026 下半年新一代 GPT-6 旗舰系列首发主力型号。",
    "params": "未公开",
    "context": "1.05M token（最大输出 128K）",
    "modality": "多模态输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：多模态超长上下文",
      "新一代统一旗舰推理与工具执行主干",
      "内部结构未公开"
    ],
    "training": "2026 年 9 月发布的 GPT-6 系列首发主力型号，支持多模态超长上下文，官方定位为面向长程自主任务与跨领域推理的新一代统一旗舰；其主干架构、参数规模、训练语料与算力细节均未公开。",
    "tech": "新一代统一推理与多模态代理架构。",
    "sources": [
      "OpenAI, GPT-6 Series Release & API Documentation (2026-09)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "GPT-6 Astra 参数量与主干架构细节官方未公开，本站不作推测。",
    "storyId": "1-07",
    "storyTitle": "开放权重与统一：两条相反的路，同一年走完",
    "storyPath": "/stories/1-07"
  },
  {
    "id": "claude-1",
    "title": "Claude 1",
    "family": "Claude",
    "variant": "初代",
    "year": 2023,
    "month": 3,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "用宪法式AI训练的首个对话模型，9K上下文后扩展到100K。",
    "params": "未公开",
    "context": "9K → 100K token",
    "modality": "文本",
    "weights": "闭源(API)",
    "blocks": [
      "预训练语言模型",
      "Constitutional AI: 用AI生成的规则做监督和RL",
      "RLHF对话优化"
    ],
    "training": "在预训练模型上用Constitutional AI方法训练：先用AI生成的宪法规则做监督微调，再用偏好数据做RL。",
    "tech": "Constitutional AI；人类价值对齐。",
    "sources": [
      "Anthropic官方博客 Introducing Claude (2023-03-14)",
      "Constitutional AI论文 (Anthropic, 2022-12)"
    ],
    "techIds": [
      "constitutional-ai"
    ],
    "boundary": "参数量未公开；第三方估计52B-175B存在冲突，本站不采用未经官方确认的估计值。",
    "storyId": "2-04",
    "storyTitle": "多模态旗舰：这一年的 Anthropic 只会文字，赌注全押在“能读多长”",
    "storyPath": "/stories/2-04"
  },
  {
    "id": "claude-2",
    "title": "Claude 2",
    "family": "Claude",
    "variant": "2.0",
    "year": 2023,
    "month": 7,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "上下文扩展到 100K，代码和推理能力提升。",
    "params": "未公开",
    "context": "100K token",
    "modality": "文本",
    "weights": "闭源(API)",
    "blocks": [
      "Claude 1底座",
      "扩展上下文窗口到100K",
      "代码和长文档理解优化"
    ],
    "training": "在 Claude 1 路线基础上将上下文窗口扩展至 100K，重点加强代码生成、长文档理解与多步推理表现；官方未披露其参数规模、预训练与对齐语料配比、训练算力及内部架构细节。",
    "tech": "长上下文(100K)；代码理解增强。",
    "sources": [
      "Anthropic官方公告 Introducing Claude 2 (2023-07)",
      "Claude 2模型卡"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量未公开；架构细节未披露。",
    "storyId": "2-04",
    "storyTitle": "多模态旗舰：这一年的 Anthropic 只会文字，赌注全押在“能读多长”",
    "storyPath": "/stories/2-04"
  },
  {
    "id": "claude-instant-1-2",
    "title": "Claude Instant 1.2",
    "family": "Claude",
    "variant": "Instant 1.2",
    "year": 2023,
    "month": 8,
    "track": "small",
    "company": "anthropic",
    "tagline": "Claude 1/2 时代的高速低成本轻量型号，具备 100K 上下文。",
    "params": "未公开",
    "context": "100K token",
    "modality": "文本",
    "weights": "闭源(API)",
    "blocks": [
      "轻量化语言模型主干",
      "Constitutional AI 安全对齐",
      "100K 长上下文处理"
    ],
    "training": "承接 Claude 2 的数学、代码与安全改进，面向高并发低延迟场景；参数规模未公开。",
    "tech": "Constitutional AI；低延迟轻量档；100K 长上下文。",
    "sources": [
      "Anthropic, Releasing Claude Instant 1.2 (2023-08-09)"
    ],
    "techIds": [
      "constitutional-ai",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-04",
    "storyTitle": "多模态旗舰：这一年的 Anthropic 只会文字，赌注全押在“能读多长”",
    "storyPath": "/stories/2-04"
  },
  {
    "id": "claude-2-1",
    "title": "Claude 2.1",
    "family": "Claude",
    "variant": "2.1",
    "year": 2023,
    "month": 11,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "上下文翻倍至 200K token，大幅压低长文档幻觉率并引入早期工具调用。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "200K 长上下文主干",
      "诚实性强化（幻觉率下降）",
      "Beta 工具使用支持"
    ],
    "training": "官方报告在长文档事实性测试中幻觉率较 Claude 2.0 下降约一半；主干参数未公开。",
    "tech": "200K 长上下文；Constitutional AI；诚实性对齐。",
    "sources": [
      "Anthropic, Introducing Claude 2.1 (2023-11-21)"
    ],
    "techIds": [
      "constitutional-ai",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-04",
    "storyTitle": "多模态旗舰：这一年的 Anthropic 只会文字，赌注全押在“能读多长”",
    "storyPath": "/stories/2-04"
  },
  {
    "id": "claude-3-haiku",
    "title": "Claude 3 Haiku",
    "family": "Claude 3",
    "variant": "Haiku",
    "year": 2024,
    "month": 3,
    "track": "small",
    "company": "anthropic",
    "tagline": "三版本策略中的轻量快速版本。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入",
    "weights": "闭源(API)",
    "blocks": [
      "多模态编码器(文本 + 图像)",
      "Claude 3底座",
      "轻量化推理优化"
    ],
    "training": "Claude 3 三档矩阵中的轻量高速版本，支持文本与图像多模态输入，重点针对高频低延迟与成本敏感调用场景做推理效率优化；官方未公开其参数规模、训练语料、算力与具体架构差异。",
    "tech": "多模态输入；三版本策略。",
    "sources": [
      "Anthropic Claude 3模型卡 (2024-03)",
      "Claude 3技术报告"
    ],
    "techIds": [
      "t8",
      "long-context"
    ],
    "boundary": "参数量未公开；Haiku具体架构差异未详细披露。",
    "storyId": "2-05",
    "storyTitle": "全能与推理起步：一年里补上视觉、补上价目表，再补一只会点鼠标的手",
    "storyPath": "/stories/2-05"
  },
  {
    "id": "claude-3-sonnet",
    "title": "Claude 3 Sonnet",
    "family": "Claude 3",
    "variant": "Sonnet",
    "year": 2024,
    "month": 3,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "三版本策略中的平衡版本，性能和速度兼顾。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入",
    "weights": "闭源(API)",
    "blocks": [
      "多模态编码器(文本 + 图像)",
      "Claude 3底座",
      "平衡性能和效率"
    ],
    "training": "Claude 3 三档矩阵中的平衡主力档位，支持文本与图像多模态理解，在响应速度与通用分析质量之间折中，适配常规对话与业务任务；官方未公开其参数规模、训练配方、算力及档位架构差异。",
    "tech": "多模态输入；三版本策略。",
    "sources": [
      "Anthropic Claude 3模型卡 (2024-03)",
      "Claude 3技术报告"
    ],
    "techIds": [
      "t8",
      "long-context"
    ],
    "boundary": "参数量未公开；三版本间的具体架构差异未完全披露。",
    "storyId": "2-05",
    "storyTitle": "全能与推理起步：一年里补上视觉、补上价目表，再补一只会点鼠标的手",
    "storyPath": "/stories/2-05"
  },
  {
    "id": "claude-3-opus",
    "title": "Claude 3 Opus",
    "family": "Claude 3",
    "variant": "Opus",
    "year": 2024,
    "month": 3,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "三版本策略中的最强版本，性能优先。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入",
    "weights": "闭源(API)",
    "blocks": [
      "多模态编码器(文本 + 图像)",
      "Claude 3底座",
      "最大化推理能力"
    ],
    "training": "Claude 3 三档矩阵中性能优先的旗舰档位，支持文本与图像多模态输入，侧重复杂分析、高难度代码生成与深度推理任务；官方未公开其参数规模、训练语料配比、算力投入及具体架构差异。",
    "tech": "多模态输入；三版本策略。",
    "sources": [
      "Anthropic Claude 3模型卡 (2024-03)",
      "Claude 3技术报告"
    ],
    "techIds": [
      "t8",
      "long-context"
    ],
    "boundary": "参数量未公开；Opus与Sonnet/Haiku的具体架构差异未详细披露。",
    "storyId": "2-05",
    "storyTitle": "全能与推理起步：一年里补上视觉、补上价目表，再补一只会点鼠标的手",
    "storyPath": "/stories/2-05",
    "kbKey": "claude-3-opus"
  },
  {
    "id": "claude-3-5-sonnet",
    "kbKey": "claude-3-5-sonnet",
    "title": "Claude 3.5 Sonnet (2024.06)",
    "family": "Claude 3.5 / 3.7",
    "variant": "20240620",
    "year": 2024,
    "month": 6,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "以中档价位全面超越 Claude 3 Opus，奠定 Anthropic 在代码与视觉理解上的口碑拐点。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "多模态输入（文本 + 视觉）",
      "中档高速主干（内部结构未公开）",
      "Artifacts 交互式协作输出"
    ],
    "training": "API 固定版本 claude-3-5-sonnet-20240620，与 2024 年 10 月更新版独立建档。",
    "tech": "高性价比主力定位；视觉图表理解；软件工程强化。",
    "sources": [
      "Anthropic, Claude 3.5 Sonnet (2024-06-20)",
      "Claude 3.5 Sonnet Model Card Addendum"
    ],
    "techIds": [
      "t8",
      "long-context",
      "constitutional-ai"
    ],
    "boundary": "固定 API ID 为 claude-3-5-sonnet-20240620，与 20241022 分列；参数与结构未公开。",
    "storyId": "2-05",
    "storyTitle": "全能与推理起步：一年里补上视觉、补上价目表，再补一只会点鼠标的手",
    "storyPath": "/stories/2-05"
  },
  {
    "id": "claude-3-5-sonnet-202410",
    "title": "Claude 3.5 Sonnet (2024.10)",
    "family": "Claude 3.5 / 3.7",
    "variant": "20241022",
    "year": 2024,
    "month": 10,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "代码能力再跃升，并首次公测 Computer Use——让模型看屏幕、点鼠标、敲键盘。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入，文本 / 界面动作输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "文本 + 屏幕截图多模态理解",
      "编码代理强化",
      "Computer Use（公开测试）"
    ],
    "training": "API 固定版本 claude-3-5-sonnet-20241022；SWE-bench Verified 达 49.0%；内部参数未公开。",
    "tech": "计算机操控（Computer Use）；软件工程代理。",
    "sources": [
      "Anthropic, Introducing computer use, a new Claude 3.5 Sonnet, and Claude 3.5 Haiku (2024-10-22)"
    ],
    "techIds": [
      "t8",
      "long-context"
    ],
    "boundary": "固定 API ID 为 claude-3-5-sonnet-20241022，独立分列，不与 20240620 合并；参数未公开。",
    "storyId": "2-05",
    "storyTitle": "全能与推理起步：一年里补上视觉、补上价目表，再补一只会点鼠标的手",
    "storyPath": "/stories/2-05"
  },
  {
    "id": "claude-3-5-haiku",
    "title": "Claude 3.5 Haiku",
    "family": "Claude 3.5 / 3.7",
    "variant": "Haiku",
    "year": 2024,
    "month": 10,
    "track": "small",
    "company": "anthropic",
    "tagline": "与 3.5 Sonnet 同档延迟的轻量主力，纯文本能力在多项基准追平 Claude 3 Opus。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本",
    "weights": "闭源(API)",
    "blocks": [
      "轻量化快速主干（内部结构未公开）",
      "200K 上下文",
      "面向代码补全与高频调用优化"
    ],
    "training": "2024 年 10 月发布、11 月 API 上线，首发为纯文本模型；参数与架构未公开。",
    "tech": "高吞吐轻量档；200K 上下文。",
    "sources": [
      "Anthropic, Claude 3.5 Haiku Announcement & Model Card (2024-10/11)"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-05",
    "storyTitle": "全能与推理起步：一年里补上视觉、补上价目表，再补一只会点鼠标的手",
    "storyPath": "/stories/2-05"
  },
  {
    "id": "claude-3-7-sonnet",
    "kbKey": "claude-3-7-sonnet",
    "title": "Claude 3.7 Sonnet",
    "family": "Claude 3.5 / 3.7",
    "variant": "3.7 Sonnet",
    "year": 2025,
    "month": 2,
    "track": "reasoning",
    "company": "anthropic",
    "tagline": "Anthropic 首款混合推理模型：同一模型可在即时响应与可扩展思考预算间切换。",
    "params": "未公开",
    "context": "200K token（扩展思考输出最高 128K beta）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "可控扩展思考（Extended Thinking）预算开关",
      "即时回答 / 深度推理双模式合一"
    ],
    "training": "采用大规模强化学习提升编码与数学推理，与 Claude Code 预览同期亮相；参数未公开。",
    "tech": "混合推理；可配置思考 token 预算；软件工程代理。",
    "sources": [
      "Anthropic, Claude 3.7 Sonnet and Claude Code (2025-02-24)",
      "Claude 3.7 Sonnet System Card"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "t8",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-06",
    "storyTitle": "推理扩展：把“多想一会儿”做成一个可以限量、可以计费、可以关掉的开关",
    "storyPath": "/stories/2-06"
  },
  {
    "id": "claude-opus-4",
    "kbKey": "claude-opus-4",
    "title": "Claude Opus 4",
    "family": "Claude 4",
    "variant": "Opus 4",
    "year": 2025,
    "month": 5,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "面向持续数小时复杂编码与代理任务的旗舰模型，启用 ASL-3 安全防护等级。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "混合推理 + 交错工具思考（Interleaved Thinking）",
      "长程编码与记忆文件能力",
      "ASL-3 负责任扩展防护"
    ],
    "training": "官方系统卡明确按 ASL-3 标准部署，支持思考过程中并行调用工具；主干参数未公开。",
    "tech": "混合推理；工具交错思考；ASL-3 安全部署。",
    "sources": [
      "Anthropic, Introducing Claude 4 (2025-05-22)",
      "Claude 4 System Card"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "constitutional-ai",
      "long-context"
    ],
    "boundary": "ASL-3 为安全防护等级而非模型架构；总参数与层数官方未公开。",
    "storyId": "2-06",
    "storyTitle": "推理扩展：把“多想一会儿”做成一个可以限量、可以计费、可以关掉的开关",
    "storyPath": "/stories/2-06"
  },
  {
    "id": "claude-sonnet-4",
    "title": "Claude Sonnet 4",
    "family": "Claude 4",
    "variant": "Sonnet 4",
    "year": 2025,
    "month": 5,
    "track": "reasoning",
    "company": "anthropic",
    "tagline": "Claude 3.7 Sonnet 的全面升级版，在编码与指令精准度上兼顾速度与性价比。",
    "params": "未公开",
    "context": "200K token（后扩展 1M beta）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "混合推理（即时响应 / 扩展思考）",
      "工具调用与代码编辑优化"
    ],
    "training": "2025 年 5 月与 Opus 4 同日发布的高性价比主力型号，支持图文输入及“即时响应 / 扩展思考”混合推理，重点优化编码与工具调用精准度；其参数规模、训练语料、算力及内部结构未公开。",
    "tech": "混合推理；代码代理；长上下文。",
    "sources": [
      "Anthropic, Introducing Claude 4 (2025-05-22)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-06",
    "storyTitle": "推理扩展：把“多想一会儿”做成一个可以限量、可以计费、可以关掉的开关",
    "storyPath": "/stories/2-06"
  },
  {
    "id": "claude-opus-4-1",
    "title": "Claude Opus 4.1",
    "family": "Claude 4",
    "variant": "Opus 4.1",
    "year": 2025,
    "month": 8,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "Opus 4 的增量升级版，强化多文件代码重构、代理检索与长程推理。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "固定 API ID: claude-opus-4-1-20250805",
      "混合推理 / 扩展思考",
      "ASL-3 安全部署"
    ],
    "training": "官方称为 Opus 4 的增量更新（SWE-bench Verified 达 74.5%）；不推断权重继承关系。",
    "tech": "增量版本迭代；混合推理；ASL-3 防护。",
    "sources": [
      "Anthropic, Claude Opus 4.1 (2025-08-05)",
      "Claude Opus 4.1 System Card"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "constitutional-ai"
    ],
    "boundary": "官方称为 Opus 4 增量更新（记为后续版本，不推断权重继承）；主干参数未公开。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-sonnet-4-5",
    "title": "Claude Sonnet 4.5",
    "family": "Claude 4.5 / 4.6",
    "variant": "Sonnet 4.5",
    "year": 2025,
    "month": 9,
    "track": "reasoning",
    "company": "anthropic",
    "tagline": "聚焦自主编码、计算机使用与长时间连续专注任务的 4.5 代主力。",
    "params": "未公开",
    "context": "200K token（1M beta）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "混合推理与上下文编辑（Context Editing）",
      "强化计算机操控与代码代理",
      "安全与抗提示注入强化"
    ],
    "training": "2025 年 9 月 29 日发布，配套 Claude Agent SDK 与记忆工具；主干参数未公开。",
    "tech": "长程代理执行；混合推理；上下文编辑。",
    "sources": [
      "Anthropic, Introducing Claude Sonnet 4.5 (2025-09-29)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-haiku-4-5",
    "title": "Claude Haiku 4.5",
    "family": "Claude 4.5 / 4.6",
    "variant": "Haiku 4.5",
    "year": 2025,
    "month": 10,
    "track": "small",
    "company": "anthropic",
    "tagline": "首次将扩展思考带入 Haiku 轻量档，以极低延迟和低价提供近 Sonnet 4 级编码表现。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "轻量化低延迟主干",
      "首次支持 Haiku 档扩展思考",
      "适合多代理并行子任务"
    ],
    "training": "2025 年 10 月 15 日发布，定位高并发实时代理与子代理执行；参数规模未公开。",
    "tech": "轻量级混合推理；低成本高吞吐。",
    "sources": [
      "Anthropic, Introducing Claude Haiku 4.5 (2025-10-15)"
    ],
    "techIds": [
      "hybrid-thinking",
      "t8",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-opus-4-5",
    "title": "Claude Opus 4.5",
    "family": "Claude 4.5 / 4.6",
    "variant": "Opus 4.5",
    "year": 2025,
    "month": 11,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "推出 effort 推理力度调节参数，在代码、复杂分析与 token 效率上全面升级。",
    "params": "未公开",
    "context": "200K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "低/中/高 effort 推理力度旋钮",
      "编码、表格与计算机操控强化",
      "内部结构未公开"
    ],
    "training": "2025 年 11 月 24 日发布，显著下调 Opus 档 API 价格并提升推理效率；参数未公开。",
    "tech": "可调推理力度（effort）；混合思考；软件工程旗舰。",
    "sources": [
      "Anthropic, Introducing Claude Opus 4.5 (2025-11-24)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "constitutional-ai"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-opus-4-6",
    "kbKey": "claude-opus-4-6",
    "title": "Claude Opus 4.6",
    "family": "Claude 4.5 / 4.6",
    "variant": "Opus 4.6",
    "year": 2026,
    "month": 2,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "将 Opus 旗舰带入 100 万 token 上下文（beta）与 128K 输出，引入自适应思考与上下文压缩。",
    "params": "未公开",
    "context": "1M token（beta，标准 200K；最大输出 128K）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "百万级长上下文检索（1M beta）",
      "自适应思考（Adaptive Thinking）+ 上下文压缩",
      "长程多代理协同"
    ],
    "training": "2026 年 2 月 5 日发布，显著改善超长上下文“大海捞针”衰减问题；内部参数未公开。",
    "tech": "百万级长上下文；自适应思考；上下文压缩。",
    "sources": [
      "Anthropic, Introducing Claude Opus 4.6 (2026-02-05)",
      "Claude Opus 4.6 System Card"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context",
      "constitutional-ai"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-sonnet-4-6",
    "title": "Claude Sonnet 4.6",
    "family": "Claude 4.5 / 4.6",
    "variant": "Sonnet 4.6",
    "year": 2026,
    "month": 2,
    "track": "reasoning",
    "company": "anthropic",
    "tagline": "4.6 代高性价比主力，同步引入 1M 上下文（beta）、自适应思考与更强计算机操控。",
    "params": "未公开",
    "context": "1M token（beta，最大输出 128K）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "自适应思考与 1M 上下文（beta）",
      "编码与桌面操控升级"
    ],
    "training": "2026 年 2 月 17 日发布的全能高频主力工作型号，支持图文输入、自适应思考与 1M 上下文（beta），并升级编码与桌面操控能力；其内部参数规模、训练语料构成、后训练配方与算力细节未公开。",
    "tech": "自适应思考；百万上下文；代理编码。",
    "sources": [
      "Anthropic, Introducing Claude Sonnet 4.6 (2026-02-17)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-opus-5",
    "title": "Claude Opus 5",
    "family": "Claude 5",
    "variant": "Opus 5",
    "year": 2026,
    "month": 7,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "Claude 5 代旗舰，原生 1M 上下文与大幅跃升的长程自主研究与工程能力。",
    "params": "未公开",
    "context": "1M token（最大输出 128K）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "Claude 5 代旗舰主干（内部结构未公开）",
      "深度自适应思考与长程代理规划",
      "安全防护与宪法对齐升级"
    ],
    "training": "2026 年 7 月发布，为 Claude 5 系列旗舰；参数量、层数与训练算力官方未公开。",
    "tech": "第五代混合推理与长程自主代理。",
    "sources": [
      "Anthropic, Introducing Claude Opus 5 (2026-07)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context",
      "constitutional-ai"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-opus-5-5",
    "title": "Claude Opus 5.5",
    "family": "Claude 5",
    "variant": "Opus 5.5",
    "year": 2026,
    "month": 9,
    "track": "flagship",
    "company": "anthropic",
    "tagline": "Claude 5.5 三档矩阵中的顶级旗舰，强化科研推理与复杂系统工程。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "Claude 5.5 旗舰主干",
      "自适应深度推理",
      "内部结构未公开"
    ],
    "training": "2026 年 9 月发布，与 Sonnet 5.5、Haiku 5.5 共同构成 5.5 代三档矩阵；内部参数未公开。",
    "tech": "混合推理；百万上下文；三档产品矩阵。",
    "sources": [
      "Anthropic, Claude 5.5 Family Release Notes (2026-09)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-sonnet-5-5",
    "title": "Claude Sonnet 5.5",
    "family": "Claude 5",
    "variant": "Sonnet 5.5",
    "year": 2026,
    "month": 9,
    "track": "reasoning",
    "company": "anthropic",
    "tagline": "Claude 5.5 家族中平衡推理深度、编程表现与吞吐成本的主力档。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "Claude 5.5 主力主干",
      "混合推理与工具执行",
      "内部结构未公开"
    ],
    "training": "2026 年 9 月随 Claude 5.5 家族发布的主力档位，支持混合推理与工具执行，定位生产级代理开发与日常复杂任务的深度与吞吐平衡；其主干架构、参数规模、训练语料与算力投入官方未公开。",
    "tech": "混合推理；百万上下文。",
    "sources": [
      "Anthropic, Claude 5.5 Family Release Notes (2026-09)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "claude-haiku-5-5",
    "title": "Claude Haiku 5.5",
    "family": "Claude 5",
    "variant": "Haiku 5.5",
    "year": 2026,
    "month": 10,
    "track": "small",
    "company": "anthropic",
    "tagline": "Claude 5.5 家族的轻量高速档，兼顾百万窗口与实时低延迟。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "轻量高速主干（内部结构未公开）",
      "百万级上下文与低延迟响应",
      "面向实时交互与大规模子代理"
    ],
    "training": "2026 年 10 月发布，补齐 Claude 5.5 三档矩阵的轻量端；参数规模未公开。",
    "tech": "高吞吐轻量档；百万上下文。",
    "sources": [
      "Anthropic, Claude Haiku 5.5 Release Notes (2026-10)"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "2-07",
    "storyTitle": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "storyPath": "/stories/2-07"
  },
  {
    "id": "bert",
    "title": "BERT",
    "family": "Google 预训练奠基",
    "variant": "Base 110M / Large 340M",
    "year": 2018,
    "month": 10,
    "track": "open",
    "company": "google",
    "tagline": "双向 Transformer 编码器 + 掩码语言建模，确立“预训练-微调”在自然语言理解中的统治地位。",
    "params": "110M (Base) / 340M (Large)",
    "context": "512 token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "WordPiece 分词 + 位置/段落嵌入",
      "双向 Transformer 编码器 × 12 / 24 层",
      "MLM 掩码预测 + NSP 句对分类头"
    ],
    "training": "在 BooksCorpus（8 亿词）与英文维基百科（25 亿词）上以掩码语言建模做双向预训练。",
    "tech": "双向 Transformer 编码器；掩码语言建模（MLM）。",
    "sources": [
      "Devlin 等, BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding (Google, 2018-10)"
    ],
    "techIds": [
      "transformer"
    ],
    "boundary": "Base 12 层 768 维 12 头，Large 24 层 1024 维 16 头，全部来自原论文与官方代码库。",
    "storyId": "3-01",
    "storyTitle": "预训练奠基：先让词语彼此看见",
    "storyPath": "/stories/3-01"
  },
  {
    "id": "t5",
    "title": "T5",
    "family": "Google 预训练奠基",
    "variant": "60M – 11B",
    "year": 2019,
    "month": 10,
    "track": "open",
    "company": "google",
    "tagline": "把翻译、摘要、问答、分类全部统一成“文本到文本”的编码器-解码器框架，并推出 C4 语料。",
    "params": "60M / 220M / 770M / 3B / 11B",
    "context": "512 token（相对位置偏置可外推）",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "SentencePiece 词表(32K)",
      "标准 Transformer 编码器-解码器（相对位置偏置）",
      "Span Corruption 跨度填空预训练"
    ],
    "training": "在清洗后的 Colossal Clean Crawled Corpus（C4，约 750GB 英文网页）上系统比较架构与目标。",
    "tech": "Text-to-Text 统一范式；编码器-解码器 Transformer；C4 语料。",
    "sources": [
      "Raffel 等, Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer (Google, 2019-10)"
    ],
    "techIds": [
      "transformer"
    ],
    "boundary": "参数档位与 C4 语料规模均来自 T5 原论文。",
    "storyId": "3-01",
    "storyTitle": "预训练奠基：先让词语彼此看见",
    "storyPath": "/stories/3-01"
  },
  {
    "id": "switch-transformer",
    "title": "Switch Transformer",
    "family": "Google 预训练奠基",
    "variant": "最高 1.6T MoE",
    "year": 2021,
    "month": 1,
    "track": "open",
    "company": "google",
    "tagline": "将稀疏 MoE 简化为每 token 仅路由 1 个专家（Top-1），首次将语言模型参数扩展至万亿级。",
    "params": "最高 1.6T 总参数（Switch-C，2048 专家，稀疏激活）",
    "context": "512 token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "T5 编码器-解码器主干",
      "Switch FFN 层：每 token 仅激活 Top-1 专家",
      "辅助负载均衡损失 + 选择性精度稳定训练"
    ],
    "training": "在 C4 语料上验证：相比同算力 T5 稠密基线最高提速 7 倍，奠定现代超大规模 MoE 工程方法。",
    "tech": "Top-1 稀疏路由 MoE；万亿参数级扩展。",
    "sources": [
      "Fedus 等, Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity (Google, 2021-01)"
    ],
    "techIds": [
      "transformer",
      "moe"
    ],
    "boundary": "Switch-Base/Large/XXL/C 参数量与训练配置来自 Google 原论文；1.6T 为稀疏总参数而非激活参数。",
    "storyId": "3-02",
    "storyTitle": "规模化与少样本：把预算花在哪里",
    "storyPath": "/stories/3-02"
  },
  {
    "id": "lamda",
    "title": "LaMDA",
    "family": "LaMDA / PaLM",
    "variant": "最高 137B",
    "year": 2021,
    "month": 5,
    "track": "flagship",
    "company": "google",
    "tagline": "专为开放式多轮对话训练的解码器模型，把安全性与外部检索事实核查纳入后训练目标。",
    "params": "2B / 8B / 137B",
    "context": "未公开精确上限",
    "modality": "文本",
    "weights": "闭源(研究)",
    "blocks": [
      "仅解码器 Transformer（137B 版 64 层 / 128 头）",
      "开放域对话预训练",
      "安全过滤 + 外部工具检索事实验证（SSI）"
    ],
    "training": "在约 1.56T 词（约 2.81T token）公开对话与网页文本上预训练，再用人工标注做安全性与事实性微调。",
    "tech": "对话专用解码器；安全与外部检索对齐。",
    "sources": [
      "Thoppilan 等, LaMDA: Language Models for Dialog Applications (Google, 2022-01; I/O 2021-05 首秀)"
    ],
    "techIds": [
      "transformer",
      "t1"
    ],
    "boundary": "2021 年 5 月 Google I/O 首发演示，2022 年 1 月发表论文；137B 规格来自论文表 1。",
    "storyId": "3-02",
    "storyTitle": "规模化与少样本：把预算花在哪里",
    "storyPath": "/stories/3-02"
  },
  {
    "id": "palm",
    "title": "PaLM",
    "family": "LaMDA / PaLM",
    "variant": "540B",
    "year": 2022,
    "month": 4,
    "track": "flagship",
    "company": "google",
    "tagline": "5400 亿参数稠密解码器，借 Pathways 系统跨 6144 颗 TPU v4 高效训练，并引入 MQA、RoPE 与 SwiGLU。",
    "params": "8B / 62B / 540B",
    "context": "2048 token",
    "modality": "文本",
    "weights": "闭源(研究)",
    "blocks": [
      "并行 Transformer 块 × 118 层（d_model=18432）",
      "多查询注意力 MQA + RoPE + SwiGLU",
      "Pathways 跨双 TPU v4 Pod 6144 芯片训练"
    ],
    "training": "在 780B token 多语言、代码与书籍混合语料上训练，展示了思维链提示下的突破性推理涌现。",
    "tech": "Pathways 分布式系统；并行块；MQA；SwiGLU；RoPE。",
    "sources": [
      "Chowdhery 等, PaLM: Scaling Language Modeling with Pathways (Google, 2022-04)"
    ],
    "techIds": [
      "transformer",
      "t3",
      "t4"
    ],
    "boundary": "540B 规格（118 层、48 头、MQA、780B tokens）均来自 PaLM 论文。",
    "storyId": "3-03",
    "storyTitle": "指令对齐与对话：会续写之后，还缺什么",
    "storyPath": "/stories/3-03"
  },
  {
    "id": "palm-2",
    "title": "PaLM 2",
    "family": "LaMDA / PaLM",
    "variant": "Gecko / Otter / Bison / Unicorn",
    "year": 2023,
    "month": 5,
    "track": "flagship",
    "company": "google",
    "tagline": "遵循计算最优缩放与混合目标预训练的四档尺寸矩阵，强化多语言、数学与代码推理。",
    "params": "未公开（官方未披露四档具体参数量）",
    "context": "8K token（Bison / API 档）",
    "modality": "文本",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "混合去噪与因果语言建模目标",
      "计算最优（Chinchilla 式）数据与参数配比",
      "Gecko / Otter / Bison / Unicorn 四档部署"
    ],
    "training": "技术报告强调扩大训练词元并混入多语言、科学论文与代码，但明确不再公开具体参数量与总词元数。",
    "tech": "计算最优缩放；多语言与代码专强；四档尺寸族。",
    "sources": [
      "Google, PaLM 2 Technical Report (2023-05)"
    ],
    "techIds": [
      "t3"
    ],
    "boundary": "官方技术报告未公开四档模型具体参数量，本站不采信第三方猜测值。",
    "storyId": "3-04",
    "storyTitle": "多模态旗舰：同一个名字背后的三张日历",
    "storyPath": "/stories/3-04"
  },
  {
    "id": "gemini-1-0-ultra",
    "kbKey": "gemini-1-0-ultra",
    "title": "Gemini 1.0 Ultra",
    "family": "Gemini 1.0",
    "variant": "Ultra",
    "year": 2023,
    "month": 12,
    "track": "flagship",
    "company": "google",
    "tagline": "Google DeepMind 合并后的首代原生多模态旗舰，从预训练起统一处理文本、图像、音频与视频。",
    "params": "未公开",
    "context": "32K token",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本与图像输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "原生多模态统一词元流输入",
      "Transformer 解码器 + 多查询注意力 MQA（内部规模未公开）",
      "SFT + RLHF 后训练"
    ],
    "training": "在 TPU v4 / v5e 集群上从零做原生多模态联合预训练，2023 年 12 月发布、2024 年 2 月面向公众上线。",
    "tech": "原生多模态端到端；MQA；TPU 大规模训练。",
    "sources": [
      "Gemini Team Google, Gemini: A Family of Highly Capable Multimodal Models (2023-12)"
    ],
    "techIds": [
      "t9",
      "t8",
      "t5"
    ],
    "boundary": "2023-12-06 发布技术报告，2024-02-08 开放 Gemini Advanced；参数量与层数官方未公开。",
    "storyId": "3-04",
    "storyTitle": "多模态旗舰：同一个名字背后的三张日历",
    "storyPath": "/stories/3-04"
  },
  {
    "id": "gemini-1-0-pro",
    "title": "Gemini 1.0 Pro",
    "family": "Gemini 1.0",
    "variant": "Pro",
    "year": 2023,
    "month": 12,
    "track": "flagship",
    "company": "google",
    "tagline": "Gemini 1.0 面向开发者 API 与通用任务的均衡主力版本。",
    "params": "未公开",
    "context": "32K token",
    "modality": "文本 / 图像 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "原生多模态输入",
      "Transformer 解码器 + MQA（规模未公开）",
      "低延迟生产级推理"
    ],
    "training": "与 Gemini 1.0 Ultra 同族发布，2023 年 12 月 13 日开放开发者 API；主干参数未公开。",
    "tech": "原生多模态；通用主力 API 档。",
    "sources": [
      "Gemini Team Google, Gemini 1.0 Technical Report (2023-12)"
    ],
    "techIds": [
      "t9",
      "t8"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-04",
    "storyTitle": "多模态旗舰：同一个名字背后的三张日历",
    "storyPath": "/stories/3-04"
  },
  {
    "id": "gemini-1-0-nano",
    "title": "Gemini 1.0 Nano",
    "family": "Gemini 1.0",
    "variant": "Nano-1 (1.8B) / Nano-2 (3.25B)",
    "year": 2023,
    "month": 12,
    "track": "small",
    "company": "google",
    "tagline": "专为手机端侧离线运行蒸馏与 4-bit 量化设计的超轻量 Gemini。",
    "params": "1.8B (Nano-1) / 3.25B (Nano-2)",
    "context": "32K token",
    "modality": "文本（后扩展端侧多模态）",
    "weights": "闭源(端侧部署)",
    "blocks": [
      "自大型 Gemini 蒸馏的小型解码器",
      "4-bit 量化部署于 Pixel 手机端侧",
      "低内存离线摘要与回复"
    ],
    "training": "由更大规模 Gemini 模型蒸馏而来，官方技术报告明确公开 1.8B 与 3.25B 两档参数。",
    "tech": "知识蒸馏；端侧 4-bit 量化。",
    "sources": [
      "Gemini Team Google, Gemini 1.0 Technical Report (2023-12)"
    ],
    "techIds": [
      "t9"
    ],
    "boundary": "1.8B 与 3.25B 参数量来自官方技术报告；内部层数与训练词元未公开。",
    "storyId": "3-04",
    "storyTitle": "多模态旗舰：同一个名字背后的三张日历",
    "storyPath": "/stories/3-04"
  },
  {
    "id": "gemma-1",
    "title": "Gemma 1",
    "family": "Gemma 1 / 2",
    "variant": "2B / 7B",
    "year": 2024,
    "month": 2,
    "track": "open",
    "company": "google",
    "tagline": "源自 Gemini 研究与同一套 256K 分词器的轻量开放权重家族初代。",
    "params": "2B / 7B",
    "context": "8K token",
    "modality": "文本",
    "weights": "开放权重(Gemma 使用条款)",
    "blocks": [
      "256K SentencePiece 词表（共享自 Gemini）",
      "2B 用 MQA / 7B 用 MHA + RoPE + RMSNorm + GeGLU",
      "SFT + RLHF 指令微调"
    ],
    "training": "2B 训练 2T tokens、7B 训练 6T tokens（主要英文网络、代码与数学语料）。",
    "tech": "开放权重轻量家族；GeGLU；RoPE；256K 大词表。",
    "sources": [
      "Gemma Team Google, Gemma: Open Models Based on Gemini Research and Technology (2024-02)"
    ],
    "techIds": [
      "transformer",
      "t5"
    ],
    "boundary": "2B(18 层 MQA)/7B(28 层 MHA) 规格与 2T/6T tokens 均来自官方报告。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemini-1-5-pro",
    "kbKey": "gemini-1-5-pro",
    "title": "Gemini 1.5 Pro",
    "family": "Gemini 1.5",
    "variant": "1.5 Pro",
    "year": 2024,
    "month": 2,
    "track": "flagship",
    "company": "google",
    "tagline": "改用稀疏 MoE 原生多模态架构，将可用长上下文一举推至 100 万–200 万 token（含视频与音频）。",
    "params": "未公开（官方披露采用稀疏 MoE 架构）",
    "context": "1M → 2M token",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "原生多模态词元流（小时级视频 / 音频 / 万行代码库）",
      "稀疏混合专家 MoE Transformer（参数规模未公开）",
      "超长上下文近乎无损检索"
    ],
    "training": "官方技术报告确认其为新型稀疏 MoE 架构，1M–2M 窗口下仍保持极高“大海捞针”召回率；具体参数未公开。",
    "tech": "稀疏 MoE；百万级原生多模态长上下文。",
    "sources": [
      "Gemini Team Google, Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context (2024-02/05)"
    ],
    "techIds": [
      "moe",
      "long-context",
      "t9"
    ],
    "boundary": "稀疏 MoE 仅限于 1.5 报告披露，具体总参/激活参/层数官方未公开。",
    "storyId": "3-05",
    "storyTitle": "全能与推理起步：窗口拉长的那一年，账单也跟着变长",
    "storyPath": "/stories/3-05"
  },
  {
    "id": "gemini-1-5-flash",
    "title": "Gemini 1.5 Flash",
    "family": "Gemini 1.5",
    "variant": "1.5 Flash",
    "year": 2024,
    "month": 5,
    "track": "small",
    "company": "google",
    "tagline": "从 1.5 Pro 在线蒸馏的轻量多模态模型，面向低延迟、高吞吐场景，支持 1M 上下文。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "自 1.5 Pro 蒸馏的高效多模态主干",
      "1M token 超长窗口",
      "面向高并发与低单价优化"
    ],
    "training": "官方技术报告指出 1.5 Flash 通过自 1.5 Pro 蒸馏获得，在速度与性价比上大幅领先；参数未公开。",
    "tech": "教师模型蒸馏；1M 长上下文；低延迟多模态。",
    "sources": [
      "Gemini Team Google, Gemini 1.5 Technical Report Updated (2024-05)"
    ],
    "techIds": [
      "long-context",
      "t9"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-05",
    "storyTitle": "全能与推理起步：窗口拉长的那一年，账单也跟着变长",
    "storyPath": "/stories/3-05"
  },
  {
    "id": "gemma-2-27b",
    "kbKey": "gemma-2-27b",
    "title": "Gemma 2 27B",
    "family": "Gemma 1 / 2",
    "variant": "2B / 9B / 27B",
    "year": 2024,
    "month": 6,
    "track": "open",
    "company": "google",
    "tagline": "引入 1:1 滑动窗口/全局交替注意力、夹心 RMSNorm 与 logit soft-capping，确立 Gemma 独特架构指纹。",
    "params": "27.2B（同系列含 2B / 9B）",
    "context": "8K token",
    "modality": "文本",
    "weights": "开放权重(Gemma 使用条款)",
    "blocks": [
      "46 层稠密解码器（23 滑窗 4096 + 23 全局 GQA）",
      "夹心 RMSNorm（前后归一化）+ Logit Soft-Capping",
      "GeGLU 前馈（中间维 36864）"
    ],
    "training": "27B 在 13T tokens 上从头预训练（2B/9B 采用教师模型知识蒸馏），后接 SFT 与 RLHF。",
    "tech": "交替滑动窗口与全局 GQA；夹心归一化；知识蒸馏。",
    "sources": [
      "Gemma Team Google, Gemma 2: Improving Open Language Models at a Practical Size (2024-06/07)"
    ],
    "techIds": [
      "gqa",
      "swa"
    ],
    "boundary": "46 层、width 4608、32Q/16KV、13T tokens 均来自官方报告与 config.json。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemini-2-0-flash",
    "kbKey": "gemini-2-0-flash",
    "title": "Gemini 2.0 Flash",
    "family": "Gemini 2.0",
    "variant": "2.0 Flash",
    "year": 2024,
    "month": 12,
    "track": "flagship",
    "company": "google",
    "tagline": "面向“智能体时代”的 2.0 主力，支持原生图像/音频输出、实时流式交互与原生工具调用。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 / 图像 / 音频 / 视频输入，原生多模态输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "1M 上下文原生全模态主干（内部结构未公开）",
      "Multimodal Live API 实时音视频流",
      "原生搜索与代码执行工具调用"
    ],
    "training": "2024 年 12 月发布实验版、2025 年 2 月 GA；以 Flash 速度达到并超越 1.5 Pro 的综合表现；参数未公开。",
    "tech": "原生多模态输入输出；实时流式代理；1M 长上下文。",
    "sources": [
      "Google, Introducing Gemini 2.0: our new AI model for the agentic era (2024-12-11)"
    ],
    "techIds": [
      "t9",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-05",
    "storyTitle": "全能与推理起步：窗口拉长的那一年，账单也跟着变长",
    "storyPath": "/stories/3-05"
  },
  {
    "id": "gemini-2-0-flash-thinking",
    "title": "Gemini 2.0 Flash Thinking",
    "family": "Gemini 2.0",
    "variant": "Thinking Exp.",
    "year": 2024,
    "month": 12,
    "track": "reasoning",
    "company": "google",
    "tagline": "Google 首个向开发者显式展示推理思考过程的实验型推理模型，为 2.5 内置思考铺路。",
    "params": "未公开",
    "context": "1M token（首发 32K，后续扩展至 1M）",
    "modality": "文本 + 图像输入，文本输出（含思考过程）",
    "weights": "闭源(实验 / API)",
    "blocks": [
      "输入：文本 + 图像",
      "显式思维链推理阶段",
      "最终回答（内部结构未公开）"
    ],
    "training": "在 2.0 Flash 速度档上引入显式推理链训练，强化数学、科学与多模态难题拆解；细节未公开。",
    "tech": "强化学习思维链；显式思考过程。",
    "sources": [
      "Google DeepMind, Gemini 2.0 Flash Thinking Experimental Release (2024-12-19)"
    ],
    "techIds": [
      "t10",
      "long-context"
    ],
    "boundary": "实验版型号，后续能力收拢进 Gemini 2.5 内置思考架构；参数未公开。",
    "storyId": "3-06",
    "storyTitle": "推理扩展：把“想多久”变成一格可以填数字的滑块",
    "storyPath": "/stories/3-06"
  },
  {
    "id": "gemini-2-0-flash-lite",
    "title": "Gemini 2.0 Flash-Lite",
    "family": "Gemini 2.0",
    "variant": "Flash-Lite",
    "year": 2025,
    "month": 2,
    "track": "small",
    "company": "google",
    "tagline": "主打性价比与高吞吐的 2.0 轻量版，保留 1M 上下文与多模态输入。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "极速低成本多模态主干（内部结构未公开）",
      "1M token 上下文",
      "面向大规模批量处理优化"
    ],
    "training": "2025 年 2 月发布，在 1.5 Flash 价位下全面提升质量并维持极低延迟；参数未公开。",
    "tech": "超低成本高吞吐档；1M 长上下文。",
    "sources": [
      "Google, Gemini 2.0 is now available to everyone (2025-02-05)"
    ],
    "techIds": [
      "t9",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-06",
    "storyTitle": "推理扩展：把“想多久”变成一格可以填数字的滑块",
    "storyPath": "/stories/3-06"
  },
  {
    "id": "gemma-3-27b",
    "title": "Gemma 3 27B",
    "family": "Gemma 3",
    "variant": "27B",
    "year": 2025,
    "month": 3,
    "track": "open",
    "company": "google",
    "kbKey": "gemma-3-27b",
    "tagline": "27B 稠密开放权重模型，5:1 滑窗/全局注意力交替，带 QK-Norm。",
    "params": "27B parameters",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Gemma 使用条款)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "52 sliding-window + 10 global · 稠密",
      "注意力：GQA with QK-Norm and 5:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：14T tokens(Includes text and image data; pretraining uses knowledge distillation.)；后训练：Distillation, RLHF, RLVR(IT checkpoint uses teacher distillation and RL with human-feedback reward models, code execution, and math ground truth.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Gemma 3 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemini-2-5-pro",
    "kbKey": "gemini-2-5-pro",
    "title": "Gemini 2.5 Pro",
    "family": "Gemini 2.5",
    "variant": "2.5 Pro",
    "year": 2025,
    "month": 3,
    "track": "reasoning",
    "company": "google",
    "tagline": "全系默认内置思考能力的 2.5 旗舰，原生多模态 + 1M 窗口 + 强悍代码与数学推理。",
    "params": "未公开",
    "context": "1M token（最大输出 64K）",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "原生多模态 1M 输入流",
      "原生内置思考（Thinking Model）主干",
      "代码、科研与长视频深度推理"
    ],
    "training": "2025 年 3 月 25 日发布实验版、6 月 GA；强化后训练大规模推理 RL；主干参数与层数未公开。",
    "tech": "内置思考推理；原生多模态；1M 长上下文。",
    "sources": [
      "Google, Gemini 2.5: Our most intelligent AI model (2025-03-25)",
      "Gemini 2.5 Technical Report (2025-06)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "t9",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-06",
    "storyTitle": "推理扩展：把“想多久”变成一格可以填数字的滑块",
    "storyPath": "/stories/3-06"
  },
  {
    "id": "gemini-2-5-flash",
    "title": "Gemini 2.5 Flash",
    "family": "Gemini 2.5",
    "variant": "2.5 Flash",
    "year": 2025,
    "month": 4,
    "track": "flagship",
    "company": "google",
    "tagline": "Google 首款完全混合推理主力：开发者可用 thinking_budget 滑块精确控制思考 token 上限（0–24K）。",
    "params": "未公开",
    "context": "1M token（最大输出 64K）",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "原生多模态输入",
      "可调 thinking_budget 滑块（支持关闭思考）",
      "高性价比主力推理输出"
    ],
    "training": "2025 年 4 月预览、6 月 GA，把推理深度从固定模式变成连续可调的预算参数；主干参数未公开。",
    "tech": "混合思考与可调思考预算；原生多模态；1M 上下文。",
    "sources": [
      "Google, Start building with Gemini 2.5 Flash (2025-04-17)",
      "Gemini 2.5 Technical Report (2025-06)"
    ],
    "techIds": [
      "hybrid-thinking",
      "t10",
      "t9",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-06",
    "storyTitle": "推理扩展：把“想多久”变成一格可以填数字的滑块",
    "storyPath": "/stories/3-06"
  },
  {
    "id": "gemini-2-5-flash-lite",
    "title": "Gemini 2.5 Flash-Lite",
    "family": "Gemini 2.5",
    "variant": "2.5 Flash-Lite",
    "year": 2025,
    "month": 6,
    "track": "small",
    "company": "google",
    "tagline": "2.5 系列最快最省的轻量型号，默认关闭思考但支持按需开启思考预算。",
    "params": "未公开",
    "context": "1M token",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(API)",
    "blocks": [
      "极低延迟多模态主干",
      "按需开启 thinking_budget",
      "1M 上下文高吞吐"
    ],
    "training": "2025 年 6 月发布预览、7 月 GA，补齐 2.5 家族的超低延迟档；参数未公开。",
    "tech": "超轻量按需思考；1M 长上下文。",
    "sources": [
      "Google, Gemini 2.5 Flash-Lite Release (2025-06/07)"
    ],
    "techIds": [
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-06",
    "storyTitle": "推理扩展：把“想多久”变成一格可以填数字的滑块",
    "storyPath": "/stories/3-06"
  },
  {
    "id": "gemma-3-270m",
    "title": "Gemma 3 270M",
    "family": "Gemma 3",
    "variant": "270M",
    "year": 2025,
    "month": 8,
    "track": "small",
    "company": "google",
    "kbKey": "gemma-3-270m",
    "tagline": "2.7 亿参数的端侧小模型，多查询注意力，5:1 滑窗/全局交替。",
    "params": "270M parameters",
    "context": "32K token",
    "modality": "文本",
    "weights": "开放权重(Gemma 使用条款)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "15 sliding-window + 3 global · 稠密",
      "注意力：Multi-query attention with QK-Norm and 5:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：6T tokens(Pretraining budget for the 270M model.)；后训练：Instruction tuning(An IT checkpoint accompanies the pretrained model; its specific alignment stages are not disclosed.)。",
    "tech": "稠密 · Multi-query attention",
    "sources": [
      "Gemma 3 270M model card",
      "Gemma 3 270M release",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "swa"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemini-3-pro",
    "kbKey": "gemini-3-pro",
    "title": "Gemini 3 Pro",
    "family": "Gemini 3",
    "variant": "3 Pro",
    "year": 2025,
    "month": 11,
    "track": "flagship",
    "company": "google",
    "tagline": "Gemini 3 代旗舰，全面跃升复杂推理、原生多模态理解、前端生成与自主代理执行。",
    "params": "未公开",
    "context": "1M 输入 / 64K 输出",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "稀疏 MoE 多模态旗舰（细节未公开）",
      "thinking_level 分级推理控制",
      "Deep Think 深度推理模式"
    ],
    "training": "2025 年 11 月 18 日发布，进一步扩展大规模预训练与可验证强化学习；内部参数未公开。",
    "tech": "第三代多模态推理旗舰；分级思考强度。",
    "sources": [
      "Google DeepMind, A new era of intelligence with Gemini 3 (2025-11-18)",
      "Gemini 3 Model Card"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "t9",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemini-3-flash",
    "title": "Gemini 3 Flash",
    "family": "Gemini 3",
    "variant": "3 Flash",
    "year": 2025,
    "month": 12,
    "track": "small",
    "company": "google",
    "tagline": "以 Flash 级延迟与成本交付接近 Pro 级推理与编码表现的 3 代高频主力。",
    "params": "未公开",
    "context": "1M 输入 / 64K 输出",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "高速多模态主干（内部结构未公开）",
      "分级思考控制",
      "1M 上下文低延迟"
    ],
    "training": "2025 年 12 月 17 日发布，面向高频代理与实时多模态应用；主干参数未公开。",
    "tech": "高速混合推理；原生多模态；1M 上下文。",
    "sources": [
      "Google, Gemini 3 Flash: frontier intelligence built for speed (2025-12-17)"
    ],
    "techIds": [
      "hybrid-thinking",
      "t9",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemini-3-1-pro",
    "kbKey": "gemini-3-1-pro",
    "title": "Gemini 3.1 Pro",
    "family": "Gemini 3",
    "variant": "3.1 Pro",
    "year": 2026,
    "month": 2,
    "track": "flagship",
    "company": "google",
    "tagline": "Google 2026 上半年旗舰升级，ARC-AGI-2 与复杂科研/软件工程推理大幅跃升。",
    "params": "未公开",
    "context": "1M 输入 / 64K 输出",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "Gemini 3.1 强化推理主干（内部结构未公开）",
      "可调 thinking_level（low / medium / high）",
      "长程代理与工具协同"
    ],
    "training": "2026 年 2 月 19 日发布，在科学推理、代码与多步骤工具执行上显著超越 Gemini 3 Pro；参数未公开。",
    "tech": "强化核心推理引擎；分级思考；原生多模态。",
    "sources": [
      "Google DeepMind, Gemini 3.1 Pro: A smarter model for your most complex tasks (2026-02-19)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "t9",
      "long-context"
    ],
    "boundary": "官方已发布型号为 Gemini 3.1 Pro；传闻中的 Gemini 3.5 Pro 尚未正式发布，本站不列为已发布型号。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemma-4-31b",
    "title": "Gemma 4 31B",
    "family": "Gemma 4",
    "variant": "31B",
    "year": 2026,
    "month": 4,
    "track": "open",
    "company": "google",
    "kbKey": "gemma-4-31b",
    "tagline": "Gemma 4 主力稠密模型，全局层统一 K/V 并部分 RoPE。",
    "params": "30.7B parameters",
    "context": "256K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "50 sliding-window + 10 global · 稠密",
      "注意力：GQA with QK-Norm, unified K/V on global layers, p-RoPE on global layers, and 5:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(No per-model pretraining-token count is published.)；后训练：Instruction tuning(IT variant; the report refers to Gemma 3-like post-training without itemizing alignment stages.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Gemma 4 model card",
      "Gemma 4 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemma-4-26b-a4b",
    "title": "Gemma 4 26B-A4B",
    "family": "Gemma 4",
    "variant": "26B-A4B",
    "year": 2026,
    "month": 4,
    "track": "open",
    "company": "google",
    "kbKey": "gemma-4-26b-a4b",
    "tagline": "25.2B 总参 / 3.8B 激活的稀疏 MoE，与 31B 同代注意力配置。",
    "params": "25.2B total, 3.8B active (15.1% active)",
    "context": "256K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "25 sliding-window + 5 global · 稀疏 MoE",
      "注意力：GQA with QK-Norm, unified K/V on global layers, p-RoPE on global layers, and 5:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(No per-model pretraining-token count is published.)；后训练：Instruction tuning(IT variant; the report refers to Gemma 3-like post-training without itemizing alignment stages.)。",
    "tech": "稀疏 MoE · GQA",
    "sources": [
      "Gemma 4 model card",
      "Gemma 4 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemma-4-e2b",
    "title": "Gemma 4 E2B",
    "family": "Gemma 4",
    "variant": "E2B",
    "year": 2026,
    "month": 4,
    "track": "small",
    "company": "google",
    "kbKey": "gemma-4-e2b",
    "tagline": "面向端侧的 5.1B(有效 2.3B)版本，跨层 KV 共享压低缓存。",
    "params": "5.1B parameters (2.3B effective)",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "28 sliding-window + 7 global · 稠密",
      "注意力：Multi-query attention with QK-Norm, cross-layer KV sharing, p-RoPE on global layers, and 4:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(No per-model pretraining-token count is published.)；后训练：Instruction tuning(IT variant; the report refers to Gemma 3-like post-training without itemizing alignment stages.)。",
    "tech": "稠密 · Multi-query attention",
    "sources": [
      "Gemma 4 model card",
      "Gemma 4 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemma-4-e4b",
    "title": "Gemma 4 E4B",
    "family": "Gemma 4",
    "variant": "E4B",
    "year": 2026,
    "month": 4,
    "track": "small",
    "company": "google",
    "kbKey": "gemma-4-e4b",
    "tagline": "面向端侧的 8B(有效 4.5B)版本，跨层 KV 共享。",
    "params": "8B parameters (4.5B effective)",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "35 sliding-window + 7 global · 稠密",
      "注意力：GQA with QK-Norm, cross-layer KV sharing, p-RoPE on global layers, and 5:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(No per-model pretraining-token count is published.)；后训练：Instruction tuning(IT variant; the report refers to Gemma 3-like post-training without itemizing alignment stages.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Gemma 4 model card",
      "Gemma 4 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemini-3-5-flash",
    "title": "Gemini 3.5 Flash",
    "family": "Gemini 3",
    "variant": "3.5 Flash",
    "year": 2026,
    "month": 5,
    "track": "small",
    "company": "google",
    "tagline": "Google I/O 2026 发布的 3.5 代轻量高速多模态主力，进一步压低代理推理延迟与成本。",
    "params": "未公开",
    "context": "1M 输入 / 64K 输出",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "高速多模态与代理推理主干（内部结构未公开）",
      "可调思考深度",
      "1M 上下文低延迟"
    ],
    "training": "2026 年 5 月 19 日发布，提升复杂工具调用、多模态解析与吞吐效率；内部参数未公开。",
    "tech": "高速混合推理；原生多模态代理。",
    "sources": [
      "Google I/O 2026, Gemini 3.5 Flash Announcement & API Docs (2026-05-19)"
    ],
    "techIds": [
      "hybrid-thinking",
      "t9",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "gemma-4-12b",
    "title": "Gemma 4 12B",
    "family": "Gemma 4",
    "variant": "12B",
    "year": 2026,
    "month": 6,
    "track": "open",
    "company": "google",
    "kbKey": "gemma-4-12b",
    "tagline": "12B 稠密版本，同代统一 K/V 与 5:1 滑窗/全局注意力。",
    "params": "12B parameters",
    "context": "256K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "40 sliding-window + 8 global · 稠密",
      "注意力：GQA with QK-Norm, unified K/V on global layers, p-RoPE on global layers, and 5:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(No per-model pretraining-token count is published.)；后训练：Instruction tuning(IT variant; the report refers to Gemma 3-like post-training without itemizing alignment stages.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Gemma 4 model card",
      "Gemma 4 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "3-07",
    "storyTitle": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "storyPath": "/stories/3-07"
  },
  {
    "id": "roberta",
    "title": "RoBERTa",
    "family": "FAIR 早期开放",
    "variant": "125M / 355M",
    "year": 2019,
    "month": 7,
    "track": "open",
    "company": "meta",
    "tagline": "系统复现并诊断 BERT 欠训练：去掉 NSP、改用动态掩码与 10 倍数据，大幅刷新理解基准。",
    "params": "125M (Base) / 355M (Large)",
    "context": "512 token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "字节级 BPE 词表（50K）",
      "双向 Transformer 编码器 × 12 / 24 层",
      "动态掩码 MLM（去除 NSP）"
    ],
    "training": "在约 160GB 英文语料（含 CC-News、OpenWebText、Stories）上以更大批次充分预训练。",
    "tech": "动态掩码；充分预训练配方诊断。",
    "sources": [
      "Liu 等, RoBERTa: A Robustly Optimized BERT Pretraining Approach (Facebook AI, 2019-07)"
    ],
    "techIds": [
      "transformer"
    ],
    "boundary": "125M/355M 与 160GB 语料规模来自 FAIR 原论文。",
    "storyId": "4-01",
    "storyTitle": "预训练奠基：先复现看清 BERT 的底细，再谈跨语言与去噪",
    "storyPath": "/stories/4-01"
  },
  {
    "id": "bart",
    "title": "BART",
    "family": "FAIR 早期开放",
    "variant": "140M / 406M",
    "year": 2019,
    "month": 10,
    "track": "open",
    "company": "meta",
    "tagline": "结合双向编码器与自回归解码器的去噪自编码器，在文本摘要与生成理解双线表现优异。",
    "params": "140M (Base) / 406M (Large)",
    "context": "1024 token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "双向 Transformer 编码器（读入受损文本）",
      "自回归 Transformer 解码器（重构原文）",
      "多种文本噪声破坏策略"
    ],
    "training": "采用双向编码器加自回归解码器架构（140M 与 406M 两档），在约 160GB 英文语料上经词元掩码、删除、文本填充与句序打乱等去噪目标预训练，再按摘要等任务微调；原论文未单列算力能耗细项。",
    "tech": "去噪自编码序列到序列 Transformer。",
    "sources": [
      "Lewis 等, BART: Denoising Sequence-to-Sequence Pre-training (Facebook AI, 2019-10)"
    ],
    "techIds": [
      "transformer"
    ],
    "boundary": "参数档位与架构细节来自 FAIR 原论文。",
    "storyId": "4-01",
    "storyTitle": "预训练奠基：先复现看清 BERT 的底细，再谈跨语言与去噪",
    "storyPath": "/stories/4-01"
  },
  {
    "id": "opt-175b",
    "title": "OPT-175B",
    "family": "FAIR 早期开放",
    "variant": "125M – 175B",
    "year": 2022,
    "month": 5,
    "track": "open",
    "company": "meta",
    "tagline": "复现 GPT-3 规模的开放研究解码器，首次完整公开千亿级训练日志、崩溃记录与权重。",
    "params": "125M – 175B（9 档完整矩阵）",
    "context": "2048 token",
    "modality": "文本",
    "weights": "开放权重(非商用研究许可)",
    "blocks": [
      "仅解码器 Transformer（175B 版 96 层 / d_model=12288 / 96 头）",
      "ReLU 前馈 + 学习式位置嵌入",
      "992 张 A100 80GB 训练"
    ],
    "training": "覆盖 1.25 亿至 1750 亿共 9 档仅解码器模型，主力版动用 992 张 A100 显卡在约 180B 公开词元上完成自回归预训练，并完整公开训练日志与故障记录；原始许可限非商用研究。",
    "tech": "开放可复现千亿训练日志；标准解码器。",
    "sources": [
      "Zhang 等, OPT: Open Pre-trained Transformer Language Models (Meta AI, 2022-05)"
    ],
    "techIds": [
      "t1",
      "t3"
    ],
    "boundary": "175B 规格与 180B tokens 来自 Meta AI 论文；原始许可限非商用研究。",
    "storyId": "4-03",
    "storyTitle": "指令对齐与对话：开放模型如何跨过可用性的门槛",
    "storyPath": "/stories/4-03"
  },
  {
    "id": "llama-1",
    "title": "LLaMA 1",
    "family": "Llama 1 / 2",
    "variant": "7B / 13B / 33B / 65B",
    "year": 2023,
    "month": 2,
    "track": "flagship",
    "company": "meta",
    "tagline": "用 1.4T 公开词元充分过训中小参数，13B 即逼近 GPT-3 175B，引爆全球开源大模型生态。",
    "params": "7B / 13B / 33B / 65B",
    "context": "2048 token",
    "modality": "文本",
    "weights": "开放权重(研究申请许可)",
    "blocks": [
      "RMSNorm 前置归一化",
      "多头注意力 + RoPE 旋转位置编码",
      "SwiGLU 门控前馈网络"
    ],
    "training": "仅使用公开可获取语料，7B/13B 训练 1T tokens、33B/65B 训练 1.4T tokens，确立现代开源解码器标准配方。",
    "tech": "推理最优过训；RMSNorm + RoPE + SwiGLU 标配。",
    "sources": [
      "Touvron 等, LLaMA: Open and Efficient Foundation Language Models (Meta AI, 2023-02)"
    ],
    "techIds": [
      "t1",
      "t3"
    ],
    "boundary": "四档参数与 1T/1.4T 预训练词元均来自原论文；官方许可为非商用研究申请制。",
    "storyId": "4-04",
    "storyTitle": "多模态旗舰：Meta 先把文本权重交到开发者手里",
    "storyPath": "/stories/4-04"
  },
  {
    "id": "llama-2-70b",
    "kbKey": "llama-2-70b",
    "title": "Llama 2 (70B)",
    "family": "Llama 1 / 2",
    "variant": "7B / 13B / 70B",
    "year": 2023,
    "month": 7,
    "track": "flagship",
    "company": "meta",
    "tagline": "首次引入可商用社区许可与 70B 档 GQA，配套系统化的 SFT + RLHF 对话微调论文。",
    "params": "70B（同系含 7B / 13B）",
    "context": "4096 token",
    "modality": "文本",
    "weights": "开放权重(Llama 2 社区许可)",
    "blocks": [
      "80 层稠密解码器（d_model=8192）",
      "GQA 分组查询注意力（64Q / 8KV）+ RoPE",
      "SwiGLU + 独立有用性/安全性双奖励 RLHF"
    ],
    "training": "在 2T tokens 上预训练（上下文较 LLaMA 1 翻倍至 4K），Chat 版本经多轮人工偏好 RLHF 对齐。",
    "tech": "GQA；双奖励 RLHF；可商用社区许可。",
    "sources": [
      "Touvron 等, Llama 2: Open Foundation and Fine-Tuned Chat Models (Meta, 2023-07-18)"
    ],
    "techIds": [
      "gqa",
      "t5"
    ],
    "boundary": "80 层、64Q/8KV、2T tokens 均来自 Llama 2 论文与 HF config.json。",
    "storyId": "4-04",
    "storyTitle": "多模态旗舰：Meta 先把文本权重交到开发者手里",
    "storyPath": "/stories/4-04"
  },
  {
    "id": "code-llama",
    "title": "Code Llama",
    "family": "Llama 1 / 2",
    "variant": "7B / 13B / 34B / 70B",
    "year": 2023,
    "month": 8,
    "track": "open",
    "company": "meta",
    "tagline": "基于 Llama 2 继续预训练 500B–1T 代码词元的开源代码家族，支持中间补全与 100K 外推。",
    "params": "7B / 13B / 34B / 70B",
    "context": "16K（外推支持 100K token）",
    "modality": "文本(代码)",
    "weights": "开放权重(Llama 2 社区许可)",
    "blocks": [
      "Llama 2 底座继续预训练",
      "RoPE 基频调高实现长代码窗口外推",
      "支持 Fill-in-the-Middle（FIM）代码插补"
    ],
    "training": "自 Llama 2 检查点出发继续在 500B（70B 达 1T）代码与相关文本上预训练，分通用/Python/Instruct 三变体。",
    "tech": "代码继续预训练；RoPE 长窗外推；FIM 代码插补。",
    "sources": [
      "Rozière 等, Code Llama: Open Foundation Models for Code (Meta, 2023-08; 70B 2024-01)"
    ],
    "techIds": [
      "gqa",
      "long-context"
    ],
    "boundary": "7B/13B/34B 于 2023 年 8 月发布，70B 于 2024 年 1 月补发。",
    "storyId": "4-04",
    "storyTitle": "多模态旗舰：Meta 先把文本权重交到开发者手里",
    "storyPath": "/stories/4-04"
  },
  {
    "id": "llama-3-8b",
    "title": "Llama 3 8B",
    "family": "Llama 3",
    "variant": "8B",
    "year": 2024,
    "month": 4,
    "track": "open",
    "company": "meta",
    "kbKey": "llama-3-8b",
    "tagline": "Llama 3 的 8B 稠密开放模型，GQA + RoPE。",
    "params": "8B parameters",
    "context": "8K token",
    "modality": "文本",
    "weights": "开放权重(Llama 3 社区许可)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "32 GQA · 稠密",
      "注意力：GQA with RoPE",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：>15T tokens(Pretraining budget for the original April 2024 Llama 3 release.)；后训练：SFT, DPO, RLHF(The Instruct variant uses SFT, rejection sampling, PPO, and DPO with preference rankings. These stages apply to the instruct counterpart of the gallery's base configuration.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Model card",
      "Release post",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "4-05",
    "storyTitle": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "storyPath": "/stories/4-05"
  },
  {
    "id": "llama-3-70b",
    "title": "Llama 3 70B",
    "family": "Llama 3",
    "variant": "70B",
    "year": 2024,
    "month": 4,
    "track": "flagship",
    "company": "meta",
    "tagline": "15T+ 词元与 128K 词表提高开源稠密上限，成为 2024 上半年最受欢迎的开放主力。",
    "params": "70B",
    "context": "8192 token",
    "modality": "文本",
    "weights": "开放权重(Llama 3 社区许可)",
    "blocks": [
      "80 层稠密解码器（d_model=8192）",
      "GQA（64Q / 8KV）+ 128K Tiktoken 词表",
      "SFT + 拒绝采样 + PPO + DPO"
    ],
    "training": "在超过 15T 多源词元上预训练（约为 Llama 2 的 7 倍），验证超规模过训下小/中模型的持续收益。",
    "tech": "超大规模过训；全系 GQA；128K 高效分词器。",
    "sources": [
      "Meta AI, Introducing Meta Llama 3 (2024-04-18)",
      "The Llama 3 Herd of Models (2024-07)"
    ],
    "techIds": [
      "gqa",
      "t5"
    ],
    "boundary": "70B 规格与 >15T tokens 来自官方模型卡与 Llama 3 论文。",
    "storyId": "4-05",
    "storyTitle": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "storyPath": "/stories/4-05"
  },
  {
    "id": "llama-3-1-405b",
    "kbKey": "llama-3-1-405b",
    "title": "Llama 3.1 405B",
    "family": "Llama 3",
    "variant": "405B",
    "year": 2024,
    "month": 7,
    "track": "flagship",
    "company": "meta",
    "tagline": "4050 亿参数超大规模稠密开放旗舰，128K 上下文，以标准解码器正面逼近同期顶级闭源模型。",
    "params": "405B（稠密）",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Llama 3.1 社区许可，允许合成数据蒸馏)",
    "blocks": [
      "126 层稠密解码器（d_model=16384）",
      "GQA（128Q / 8KV）+ 128K 上下文分阶段扩窗",
      "16,384 张 H100 训练（3.8×10²⁵ FLOPs）"
    ],
    "training": "在超过 15T tokens 上预训练，分 6 阶段将上下文从 8K 扩至 128K，后训练采用多轮 SFT + 拒绝采样 + DPO。",
    "tech": "405B 级稠密缩放；128K 分阶段扩窗；合成数据蒸馏许可。",
    "sources": [
      "Dubey 等, The Llama 3 Herd of Models (Meta, 2024-07-23)"
    ],
    "techIds": [
      "gqa",
      "long-context",
      "t3",
      "t5"
    ],
    "boundary": "126 层、width 16384、128Q/8KV、16K H100 均来自官方论文。",
    "storyId": "4-05",
    "storyTitle": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "storyPath": "/stories/4-05"
  },
  {
    "id": "llama-3-2-1b",
    "title": "Llama 3.2 1B",
    "family": "Llama 3.2",
    "variant": "1B",
    "year": 2024,
    "month": 9,
    "track": "small",
    "company": "meta",
    "kbKey": "llama-3-2-1b",
    "tagline": "Llama 3.2 的 1B 端侧稠密小模型，GQA。",
    "params": "1B parameters",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Llama 社区许可)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "16 GQA · 稠密",
      "注意力：GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Up to 9T tokens(Pretraining-only figure reported for the 1B and 3B models. Pruning and teacher-logit distillation are part of their pretraining.)；后训练：SFT, DPO(The Instruct variant uses repeated SFT, rejection sampling, and DPO. These alignment stages apply to the instruct counterpart of the gallery's base configuration.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "4-05",
    "storyTitle": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "storyPath": "/stories/4-05"
  },
  {
    "id": "llama-3-2-3b",
    "title": "Llama 3.2 3B",
    "family": "Llama 3.2",
    "variant": "3B",
    "year": 2024,
    "month": 9,
    "track": "small",
    "company": "meta",
    "kbKey": "llama-3-2-3b",
    "tagline": "Llama 3.2 的 3B 端侧稠密小模型，GQA。",
    "params": "3B parameters",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Llama 3.2 社区许可)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "28 GQA · 稠密",
      "注意力：GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Up to 9T tokens(Pretraining-only figure reported for the 1B and 3B models. Pruning and teacher-logit distillation are part of their pretraining.)；后训练：SFT, DPO(The Instruct variant uses repeated SFT, rejection sampling, and DPO. These alignment stages apply to the instruct counterpart of the gallery's base configuration.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "4-05",
    "storyTitle": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "storyPath": "/stories/4-05"
  },
  {
    "id": "llama-3-2-vision",
    "title": "Llama 3.2 Vision",
    "family": "Llama 3.2",
    "variant": "11B / 90B",
    "year": 2024,
    "month": 9,
    "track": "open",
    "company": "meta",
    "tagline": "Llama 系列首次引入视觉理解，通过冻结文本底座 + 交叉注意力视觉适配器接入图像。",
    "params": "11B / 90B",
    "context": "128K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "开放权重(Llama 3.2 社区许可)",
    "blocks": [
      "预训练图像编码器",
      "交叉注意力视觉适配器（保留文本权重冻结）",
      "Llama 3.1 8B / 70B 文本主干"
    ],
    "training": "在保留文本能力不退化的前提下，通过多阶段图文对预训练与多模态 SFT/DPO 训练视觉适配器。",
    "tech": "交叉注意力多模态适配；文本底座能力无损保留。",
    "sources": [
      "Meta AI, Llama 3.2: Revolutionizing edge AI and vision with open, customizable models (2024-09-25)"
    ],
    "techIds": [
      "t8",
      "gqa",
      "long-context"
    ],
    "boundary": "11B/90B 规格来自官方模型卡；欧盟地区受限于许可条款。",
    "storyId": "4-05",
    "storyTitle": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "storyPath": "/stories/4-05"
  },
  {
    "id": "llama-3-3-70b",
    "title": "Llama 3.3 70B",
    "family": "Llama 3",
    "variant": "3.3 70B",
    "year": 2024,
    "month": 12,
    "track": "open",
    "company": "meta",
    "tagline": "沿用 Llama 3.1 70B 结构与 128K 窗口，借新版后训练在纯文本上逼近 405B 表现。",
    "params": "70B",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Llama 3.3 社区许可)",
    "blocks": [
      "80 层稠密 GQA（64Q / 8KV）",
      "128K 上下文",
      "强化后训练（含合成数据与在线偏好优化）"
    ],
    "training": "保持 70B 推理成本不变，通过大规模合成数据与强化后训练显著缩小与 405B 差距。",
    "tech": "后训练数据缩放；GQA；128K 上下文。",
    "sources": [
      "Meta AI, Llama 3.3 70B Instruct Model Card (2024-12-06)"
    ],
    "techIds": [
      "gqa",
      "long-context"
    ],
    "boundary": "结构与 Llama 3.1 70B 相同，官方仅发布 Instruct 权重。",
    "storyId": "4-05",
    "storyTitle": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "storyPath": "/stories/4-05"
  },
  {
    "id": "llama-4-maverick",
    "title": "Llama 4 Maverick",
    "family": "Llama 4",
    "variant": "Maverick",
    "year": 2025,
    "month": 4,
    "track": "flagship",
    "company": "meta",
    "kbKey": "llama-4-maverick",
    "tagline": "400B 总参 / 17B 激活的 MoE，分块 RoPE 与 NoPE 全注意力层交替。",
    "params": "400B total, 17B active (4.3% active)",
    "context": "1000000 token",
    "modality": "文本",
    "weights": "开放权重(Llama 4 社区许可)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "36 chunked + 12 full GQA · 稀疏 MoE",
      "注意力：GQA with RoPE in chunked layers and NoPE in full-attention layers",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：~22T tokens(Pretraining-token count reported for Maverick, including its multimodal training data.)；后训练：SFT, RL, DPO(The Maverick Instruct recipe uses SFT, online RL, and a final lightweight DPO stage.)。",
    "tech": "稀疏 MoE · GQA",
    "sources": [
      "Model card",
      "Release post",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "t8",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "4-06",
    "storyTitle": "推理扩展：混合专家、千万词元窗口与一份没能对齐的成绩单",
    "storyPath": "/stories/4-06"
  },
  {
    "id": "llama-4-scout",
    "kbKey": "llama-4-scout",
    "title": "Llama 4 Scout",
    "family": "Llama 4",
    "variant": "109B-A17B (16E)",
    "year": 2025,
    "month": 4,
    "track": "open",
    "company": "meta",
    "tagline": "109B 总参 / 17B 激活原生多模态 MoE，单张 H100（INT4）可装下，支持 1000 万词元宣称窗口。",
    "params": "109B 总参数 / 17B 激活（16 路由专家 + 1 共享专家）",
    "context": "10M 宣称 / 128K 评测范围",
    "modality": "原生多模态（文本 + 图像输入，文本输出）",
    "weights": "开放权重(Llama 4 社区许可)",
    "blocks": [
      "48 层早期融合多模态 MoE（d_model=5120）",
      "36 层分块 RoPE + 12 层全局 NoPE（iRoPE）",
      "16 路由专家 Top-1 + 1 共享专家"
    ],
    "training": "在约 40T 多模态词元上预训练（约 500 万 H100 小时），采用早期融合统一图文骨干。",
    "tech": "稀疏 MoE；iRoPE 交错位置编码；原生早期融合多模态。",
    "sources": [
      "Meta AI, The Llama 4 herd (2025-04-05)",
      "Llama 4 Model Card"
    ],
    "techIds": [
      "moe",
      "gqa",
      "t8",
      "long-context"
    ],
    "boundary": "10M 为官方宣称上下文，模型卡评测范围标明为 128K，二者分开标注。",
    "storyId": "4-06",
    "storyTitle": "推理扩展：混合专家、千万词元窗口与一份没能对齐的成绩单",
    "storyPath": "/stories/4-06"
  },
  {
    "id": "muse-glimmer-30b",
    "title": "Muse Glimmer 30B",
    "family": "Muse",
    "variant": "30B",
    "year": 2026,
    "month": 8,
    "track": "small",
    "company": "meta",
    "kbKey": "muse-glimmer-30b",
    "tagline": "Muse 系 29.6B 稠密模型，含感知编码器，门控 GQA + QK-Norm。",
    "params": "29.6B parameters (including perception encoder)",
    "context": "128K token(+)",
    "modality": "多模态(含感知编码器)",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "39 sliding-window + 13 global gated GQA · 稠密",
      "注意力：Gated GQA with scaleless QK-Norm, local-only RoPE, global NoPE, and 3:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The report describes pretraining through logit co-distillation and later mid-training, but does not report total training tokens.)；后训练：SFT, Distillation, RL(Supervised fine-tuning, on-policy distillation from Muse Spark, and reinforcement learning.)。",
    "tech": "稠密 · Gated GQA",
    "sources": [
      "Muse Glimmer technical report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "swa",
      "t8",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "4-07",
    "storyTitle": "开放权重与统一：一份许可的四个条款、四种开放强度与一条标准接口",
    "storyPath": "/stories/4-07"
  },
  {
    "id": "muse-spark-open-816b",
    "title": "Muse Spark Open 816B",
    "family": "Muse",
    "variant": "816B-A42B",
    "year": 2026,
    "month": 10,
    "track": "flagship",
    "company": "meta",
    "kbKey": "muse-spark-open-816b-a42b",
    "tagline": "816B 总参 / 42B 激活的开放 MoE，门控 GQA + QK-Norm。",
    "params": "816B total, 42B active (5.1% active)",
    "context": "1M token",
    "modality": "文本",
    "weights": "开放权重(Muse Model License)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "46 sliding-window + 16 global gated GQA · 稀疏 MoE",
      "注意力：Gated GQA with scaleless QK-Norm, local-only RoPE, global NoPE, and 3:1 sliding-window/global attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The card lists multimodal data sources but does not provide a training-set size or token total.)；后训练：Not disclosed(Additional safety post-training is confirmed, but the model card does not specify SFT, preference-optimization, or RL methods.)。",
    "tech": "稀疏 MoE · Gated GQA",
    "sources": [
      "Muse Spark Open model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "4-07",
    "storyTitle": "开放权重与统一：一份许可的四个条款、四种开放强度与一条标准接口",
    "storyPath": "/stories/4-07"
  },
  {
    "id": "deepseek-coder",
    "title": "DeepSeek-Coder",
    "family": "DeepSeek 初代",
    "variant": "1.3B – 33B",
    "year": 2023,
    "month": 11,
    "track": "open",
    "company": "deepseek",
    "tagline": "从零在 2T 仓库级代码语料上训练的开源编程家族，支持跨文件依赖排序与 FIM 插补。",
    "params": "1.3B / 5.7B / 6.7B / 33B",
    "context": "16K token",
    "modality": "文本(代码)",
    "weights": "开放权重(DeepSeek 模型许可)",
    "blocks": [
      "仅解码器 Transformer（33B 采 GQA）",
      "仓库级拓扑排序拼接训练样本",
      "16K 窗口 + Fill-in-the-Middle 任务"
    ],
    "training": "在 2T tokens（87% 代码 + 13% 中英自然语言）上从头预训练，跨 87 种编程语言。",
    "tech": "仓库级代码预训练；FIM 补全；GQA。",
    "sources": [
      "Guo 等, DeepSeek-Coder: When the Large Language Model Meets Programming (2023-11 / 2024-01)"
    ],
    "techIds": [
      "gqa"
    ],
    "boundary": "参数档位与 2T 词元比例来自 DeepSeek-Coder 官方论文。",
    "storyId": "5-04",
    "storyTitle": "多模态旗舰：2023年先把语言与代码分清",
    "storyPath": "/stories/5-04"
  },
  {
    "id": "deepseek-llm-67b",
    "title": "DeepSeek LLM 67B",
    "family": "DeepSeek 初代",
    "variant": "7B / 67B",
    "year": 2023,
    "month": 11,
    "track": "flagship",
    "company": "deepseek",
    "tagline": "DeepSeek 首代通用中英双语大模型，用 2T 词元实证修正了批大小与学习率的缩放定律。",
    "params": "7B / 67B",
    "context": "4096 token",
    "modality": "文本",
    "weights": "开放权重(DeepSeek 模型许可)",
    "blocks": [
      "95 层稠密解码器（67B，d_model=8192）",
      "GQA（64Q / 8KV）+ RoPE + SwiGLU",
      "SFT + DPO 对话对齐"
    ],
    "training": "在 2T 中英双语词元上预训练，论文提出基于非嵌入 FLOPs 的规模律估算与数据质量影响分析。",
    "tech": "规模定律实证修正；GQA；双语开源基座。",
    "sources": [
      "DeepSeek-AI, DeepSeek LLM: Scaling Open-Source Language Models with Longtermism (2024-01; 权重 2023-11)"
    ],
    "techIds": [
      "t3",
      "gqa"
    ],
    "boundary": "67B 为 95 层（而非 80 层）来自原论文架构表。",
    "storyId": "5-04",
    "storyTitle": "多模态旗舰：2023年先把语言与代码分清",
    "storyPath": "/stories/5-04"
  },
  {
    "id": "deepseek-moe-16b",
    "title": "DeepSeekMoE 16B",
    "family": "DeepSeek",
    "variant": "16.4B-A2.8B",
    "year": 2024,
    "month": 1,
    "track": "small",
    "company": "deepseek",
    "tagline": "提出“细粒度专家拆分 + 常开共享专家”范式，为 V2、V3 及全行业 MoE 奠定核心设计。",
    "params": "16.4B 总参数 / 2.8B 激活",
    "context": "4096 token",
    "modality": "文本",
    "weights": "开放权重(DeepSeek 模型许可)",
    "blocks": [
      "首层稠密 + 27 层 DeepSeekMoE",
      "64 个细粒度路由专家（Top-6）+ 2 个共享专家",
      "仅 40% 算力匹敌 LLaMA 2 7B"
    ],
    "training": "在 2T 词元上预训练，系统消融证明细粒度专家与共享专家可显著缓解知识冗余与专家坍缩。",
    "tech": "细粒度 MoE；常开共享专家隔离通用知识。",
    "sources": [
      "Dai 等, DeepSeekMoE: Towards Ultimate Expert Specialization in MoE Language Models (2024-01)"
    ],
    "techIds": [
      "moe"
    ],
    "boundary": "16.4B/2.8B、64+2 专家配置来自 DeepSeekMoE 原论文。",
    "storyId": "5-05",
    "storyTitle": "全能与推理起步：2024年在成本结构上叠能力",
    "storyPath": "/stories/5-05"
  },
  {
    "id": "deepseek-math-7b",
    "title": "DeepSeek-Math 7B",
    "family": "DeepSeek",
    "variant": "7B",
    "year": 2024,
    "month": 2,
    "track": "reasoning",
    "company": "deepseek",
    "tagline": "首次提出 GRPO（组相对策略优化），省去庞大 Critic 价值网络，直接孕育后来的 DeepSeek-R1。",
    "params": "7B",
    "context": "4096 token",
    "modality": "文本(数学推理)",
    "weights": "开放权重(DeepSeek 模型许可)",
    "blocks": [
      "基于 DeepSeek-Coder-Base-v1.5 7B 继续预训练",
      "120B 网页数学词元精选语料",
      "GRPO 组相对策略优化强化学习"
    ],
    "training": "从 Common Crawl 迭代挖出 120B 高纯度数学语料继续预训练，再以 GRPO 做 RL，7B 规模 MATH 达 51.7%。",
    "tech": "GRPO 强化学习；高质量领域语料挖掘。",
    "sources": [
      "Shao 等, DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models (2024-02)"
    ],
    "techIds": [
      "grpo"
    ],
    "boundary": "GRPO 算法首见于本论文 §4；7B 参数与 120B 数学词元均来自论文原文。",
    "storyId": "5-05",
    "storyTitle": "全能与推理起步：2024年在成本结构上叠能力",
    "storyPath": "/stories/5-05"
  },
  {
    "id": "deepseek-v2",
    "title": "DeepSeek-V2",
    "family": "DeepSeek",
    "variant": "V2",
    "year": 2024,
    "month": 5,
    "track": "flagship",
    "company": "deepseek",
    "tagline": "MLA压缩KV缓存，MoE分离总参数和激活参数。",
    "params": "236B总参数 / 21B激活",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重",
    "blocks": [
      "MLA(Multi-head Latent Attention): KV缓存压缩到低维潜在表示",
      "DeepSeekMoE: 160个专门专家 + 2个共享专家，每词元激活6个专门专家",
      "Transformer解码器 × 60层"
    ],
    "training": "在约8.1T词元上预训练，用MLA压缩KV缓存约93.3%，用MoE分离模型容量和每步计算。",
    "tech": "MLA;DeepSeekMoE；稀疏激活。",
    "sources": [
      "DeepSeek-V2技术报告 arxiv.org/abs/2405.04434",
      "§2 Architecture: MLA与DeepSeekMoE",
      "Abstract: 训练成本约省42.5%，KV缓存约压93.3%，生成吞吐最高约5.76倍"
    ],
    "techIds": [
      "mla",
      "moe",
      "long-context"
    ],
    "boundary": "总参数236B和激活21B已公开；具体层数、头数等细节见论文§2。",
    "storyId": "5-05",
    "storyTitle": "全能与推理起步：2024年在成本结构上叠能力",
    "storyPath": "/stories/5-05",
    "kbKey": "deepseek-v2-236b"
  },
  {
    "id": "deepseek-coder-v2",
    "title": "DeepSeek-Coder-V2",
    "family": "DeepSeek",
    "variant": "236B-A21B / 16B-A2.4B",
    "year": 2024,
    "month": 6,
    "track": "open",
    "company": "deepseek",
    "tagline": "在 V2 架构上追加 6T 代码与数学继续预训练，首个在代码基准与 GPT-4 Turbo 正面抗衡的开源模型。",
    "params": "236B 总参数 / 21B 激活（另含 16B Lite）",
    "context": "128K token",
    "modality": "文本(代码 / 数学)",
    "weights": "开放权重(DeepSeek 模型许可)",
    "blocks": [
      "沿用 DeepSeek-V2 60 层 MLA + MoE 骨架",
      "从 V2 检查点追加 6T 代码与数学词元",
      "支持 338 种编程语言"
    ],
    "training": "在 V2 中间检查点上追加 6T tokens（总计 10.2T），再经 SFT 与 GRPO 对齐。",
    "tech": "MLA；DeepSeekMoE；GRPO；128K 代码长上下文。",
    "sources": [
      "DeepSeek-AI, DeepSeek-Coder-V2: Breaking the Barrier of Closed-Source Models in Code Intelligence (2024-06)"
    ],
    "techIds": [
      "mla",
      "moe",
      "grpo",
      "long-context"
    ],
    "boundary": "236B/21B 与 6T 继续预训练规模来自官方论文。",
    "storyId": "5-05",
    "storyTitle": "全能与推理起步：2024年在成本结构上叠能力",
    "storyPath": "/stories/5-05"
  },
  {
    "id": "deepseek-v2-5",
    "title": "DeepSeek-V2.5",
    "family": "DeepSeek",
    "variant": "V2.5",
    "year": 2024,
    "month": 9,
    "track": "flagship",
    "company": "deepseek",
    "tagline": "将 V2-Chat 的通用对话与 Coder-V2 的编程能力合二为一，奠定 DeepSeek 统一接口路线。",
    "params": "236B 总参数 / 21B 激活",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(DeepSeek 模型许可)",
    "blocks": [
      "MLA + DeepSeekMoE 236B 骨架",
      "通用对话与编程能力融合后训练",
      "128K 上下文与工具调用"
    ],
    "training": "合并 DeepSeek-V2-Chat 与 DeepSeek-Coder-V2-Instruct 能力，12 月进一步发布 V2.5-1210 更新。",
    "tech": "MLA；DeepSeekMoE；通用与代码能力融合。",
    "sources": [
      "DeepSeek-AI, DeepSeek-V2.5 Release Notes & Model Card (2024-09)"
    ],
    "techIds": [
      "mla",
      "moe",
      "long-context"
    ],
    "boundary": "骨架参数同 DeepSeek-V2（236B/21B）；具体合并训练步数未公开。",
    "storyId": "5-05",
    "storyTitle": "全能与推理起步：2024年在成本结构上叠能力",
    "storyPath": "/stories/5-05"
  },
  {
    "id": "deepseek-v3",
    "kbKey": "deepseek-v3",
    "title": "DeepSeek-V3",
    "family": "DeepSeek",
    "variant": "V3",
    "year": 2024,
    "month": 12,
    "track": "flagship",
    "company": "deepseek",
    "tagline": "671B 总参数（37B 激活）稀疏 MoE，14.8T 词元预训练，FP8 + MTP。",
    "params": "671B 总参数 / 37B 激活",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重",
    "blocks": [
      "MLA(继承V2)",
      "MoE专家分布在不同设备",
      "FP8混合精度训练",
      "无辅助损失负载均衡 + DualPipe 双向流水线并行"
    ],
    "training": "在 14.8T 词元上预训练，采用 2048 张 H800 GPU 与 FP8 混合精度，全流程共约 278.8 万 H800 GPU 小时（预训练 266.4 万小时）。",
    "tech": "MLA；无辅助损失负载均衡 MoE；FP8 混合精度；多词元预测 MTP；GRPO 后训练。",
    "sources": [
      "DeepSeek-V3技术报告 (2024-12-26)",
      "DeepSeek官方GitHub"
    ],
    "techIds": [
      "mla",
      "moe",
      "fp8",
      "mtp",
      "grpo",
      "long-context"
    ],
    "boundary": "总参数 671B、激活 37B、14.8T 预训练词元与 278.8 万 H800 GPU 小时均来自官方技术报告；内部数据配比未公开。",
    "storyId": "5-05",
    "storyTitle": "全能与推理起步：2024年在成本结构上叠能力",
    "storyPath": "/stories/5-05"
  },
  {
    "id": "deepseek-r1",
    "kbKey": "deepseek-r1",
    "title": "DeepSeek-R1",
    "family": "DeepSeek-R1",
    "variant": "R1",
    "year": 2025,
    "month": 1,
    "track": "reasoning",
    "company": "deepseek",
    "tagline": "纯RL训练的推理模型，完整展示推理过程。",
    "params": "685B(含14B MTP层)",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重",
    "blocks": [
      "DeepSeek-V3-Base底座(671B)",
      "Multi-Token Prediction层(14B)",
      "多阶段训练：冷启动SFT → 推理RL → 全能力RL → 拒绝采样SFT"
    ],
    "training": "基于V3-Base，用纯RL(R1-Zero)验证推理能力，再用多阶段SFT+RL训练完整版R1。",
    "tech": "纯RL推理；Multi-Token Prediction；多阶段训练。",
    "sources": [
      "DeepSeek-R1技术报告 arxiv.org/abs/2501.12948",
      "Abstract: 685B总参数、基于V3-Base、纯RL(R1-Zero)",
      "§2 Training: 多阶段SFT+RL流程",
      "§3 Evaluation: AIME 2024 (79.8%)、MATH-500 (97.8%)",
      "§4.2 Multi-Token Prediction: 14B MTP层"
    ],
    "techIds": [
      "mla",
      "moe",
      "t10",
      "mtp",
      "grpo"
    ],
    "boundary": "总参数685B已公开；各阶段RL的具体训练步数和学习率曲线未完全披露；冷启动SFT的人类标注数据规模论文只说\"数千条\"。",
    "storyId": "5-06",
    "storyTitle": "推理扩展：2025年上半年把思考写成可见的过程",
    "storyPath": "/stories/5-06"
  },
  {
    "id": "deepseek-r1-distill",
    "title": "DeepSeek-R1-Distill",
    "family": "DeepSeek-R1",
    "variant": "1.5B – 70B",
    "year": 2025,
    "month": 1,
    "track": "small",
    "company": "deepseek",
    "tagline": "用 R1 生成的 80 万条带推理过程样本微调 Qwen2.5/Llama 3 小模型，证明蒸馏比小模型独立 RL 更高效。",
    "params": "1.5B / 7B / 8B / 14B / 32B / 70B",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(MIT / 须同时核对原基座许可)",
    "blocks": [
      "初始化基座：Qwen2.5（1.5B/7B/14B/32B）与 Llama 3（8B/70B）",
      "教师样本来源：DeepSeek-R1 生成 800K 思维链样本",
      "纯 SFT 蒸馏（未再跑额外 RL）"
    ],
    "training": "严格区分两类关系：初始化权重来自 Qwen2.5 / Llama 3（base_of），推理数据来自 R1（distilled_from）。",
    "tech": "长思维链知识蒸馏；小模型推理能力提升。",
    "sources": [
      "DeepSeek-AI, DeepSeek-R1 Technical Report §2.4 Distillation (2025-01-20)"
    ],
    "techIds": [
      "t10",
      "gqa"
    ],
    "boundary": "分别标注初始化基座（Qwen2.5 / Llama 3）与蒸馏教师来源（DeepSeek-R1）；商用须逐层核对双协议。",
    "storyId": "5-06",
    "storyTitle": "推理扩展：2025年上半年把思考写成可见的过程",
    "storyPath": "/stories/5-06"
  },
  {
    "id": "deepseek-v3-0324",
    "title": "DeepSeek-V3-0324",
    "family": "DeepSeek",
    "variant": "V3-0324",
    "year": 2025,
    "month": 3,
    "track": "flagship",
    "company": "deepseek",
    "tagline": "保持 V3 685B 架构不变的小版本跃升，推理、前端编程与中文写作显著增强，改用 MIT 许可。",
    "params": "685B 总参数（含 14B MTP）/ 37B 激活",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "沿用 DeepSeek-V3 61 层 MLA + MoE 骨架",
      "强化后训练（推理、代码与前端生成）",
      "MIT 宽松开放许可"
    ],
    "training": "2025 年 3 月 24 日发布，与初版 V3（2024-12）独立分列；具体增量数据未公开。",
    "tech": "MLA；MoE；MIT 开放权重；前端与代码强化。",
    "sources": [
      "DeepSeek-AI, DeepSeek-V3-0324 Release Notes & Hugging Face Card (2025-03-24)"
    ],
    "techIds": [
      "mla",
      "moe",
      "mtp",
      "grpo"
    ],
    "boundary": "独立更新快照（与 2024-12 初版 V3 分别建档）；具体后训练配比未公开。",
    "storyId": "5-06",
    "storyTitle": "推理扩展：2025年上半年把思考写成可见的过程",
    "storyPath": "/stories/5-06"
  },
  {
    "id": "deepseek-r1-0528",
    "title": "DeepSeek-R1-0528",
    "family": "DeepSeek-R1",
    "variant": "R1-0528",
    "year": 2025,
    "month": 5,
    "track": "reasoning",
    "company": "deepseek",
    "tagline": "R1 重要升级版：平均每题思考深度显著拉长，AIME 2025 跃升至 87.5%，并大幅降低幻觉。",
    "params": "685B 总参数 / 37B 激活",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "沿用 V3/R1 61 层 MLA + MoE 主干",
      "扩大后训练强化学习算力与思考深度",
      "支持函数调用与 JSON 输出"
    ],
    "training": "2025 年 5 月 28 日发布，官方报告在 AIME 上平均每题思考由约 12K 增至约 23K tokens；同步蒸馏出 Qwen3-8B 版本。",
    "tech": "扩展测试时思考深度；GRPO；低幻觉对齐。",
    "sources": [
      "DeepSeek-AI, DeepSeek-R1-0528 Release Notes (2025-05-28)"
    ],
    "techIds": [
      "mla",
      "moe",
      "t10",
      "grpo",
      "mtp"
    ],
    "boundary": "685B 架构与 AIME/思考长度数据来自官方发布说明；总训练步数未公开。",
    "storyId": "5-06",
    "storyTitle": "推理扩展：2025年上半年把思考写成可见的过程",
    "storyPath": "/stories/5-06"
  },
  {
    "id": "deepseek-v3-1",
    "title": "DeepSeek-V3.1",
    "family": "DeepSeek",
    "variant": "V3.1",
    "year": 2025,
    "month": 8,
    "track": "flagship",
    "company": "deepseek",
    "tagline": "在同一模型权重内融合思考与非思考双模式，引入 UE8M0 FP8 缩放格式与更强代理工具调用。",
    "params": "685B 总参数 / 37B 激活",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "V3 61 层 MLA + MoE 主干（两阶段 840B 词元长上下文续训）",
      "通过聊天模板切换思考 / 非思考混合模式",
      "UE8M0 FP8 缩放精度适配国产芯片"
    ],
    "training": "在 V3-Base 基础上增加 32K（630B tokens）与 128K（209B tokens）两阶段续训并做混合推理后训练。",
    "tech": "混合思考双模；UE8M0 FP8；长上下文续训。",
    "sources": [
      "DeepSeek-AI, DeepSeek-V3.1 Release & Model Card (2025-08-20)"
    ],
    "techIds": [
      "mla",
      "moe",
      "hybrid-thinking",
      "fp8",
      "long-context"
    ],
    "boundary": "续训规模 630B+209B 来自官方发布说明；后续 9 月推出 V3.1-Terminus 修正版。",
    "storyId": "5-07",
    "storyTitle": "开放权重与统一：2025年下半年把思考、工具与许可摆在同一张桌上",
    "storyPath": "/stories/5-07"
  },
  {
    "id": "deepseek-v3-2",
    "title": "DeepSeek-V3.2",
    "family": "DeepSeek",
    "variant": "V3.2",
    "year": 2025,
    "month": 12,
    "track": "flagship",
    "company": "deepseek",
    "kbKey": "deepseek-v3-2",
    "tagline": "V3 同规模(671B/37B)，注意力升级为 MLA + DeepSeek 稀疏注意力。",
    "params": "671B total, 37B active (5.5% active)",
    "context": "125K token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "61 MLA/DSA · 稀疏 MoE",
      "注意力：MLA with DeepSeek Sparse Attention",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：943.7B continued-training tokens + 2.1B indexer warm-up(Additional DSA training from V3.1-Terminus. The report does not give a cumulative pretraining total.)；后训练：SFT, RLVR, RL, Distillation(Specialist distillation and mixed GRPO; rule-based reasoning/agent rewards and rubric-based generative rewards. Tool-use cold start uses SFT.)。",
    "tech": "稀疏 MoE · MLA",
    "sources": [
      "DeepSeek V3.2 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "mla",
      "mtp",
      "grpo",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "5-07",
    "storyTitle": "开放权重与统一：2025年下半年把思考、工具与许可摆在同一张桌上",
    "storyPath": "/stories/5-07"
  },
  {
    "id": "deepseek-v4-flash",
    "title": "DeepSeek-V4-Flash",
    "family": "DeepSeek-V4",
    "variant": "V4-Flash",
    "year": 2026,
    "month": 4,
    "track": "small",
    "company": "deepseek",
    "kbKey": "deepseek-v4-flash",
    "tagline": "284B 总参 / 13B 激活，MLA 式 CSA/HCA 注意力 + mHC。",
    "params": "284B total, 13B active (4.6% active)",
    "context": "1M token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "43 CSA/HCA · 稀疏 MoE",
      "注意力：MLA-style CSA/HCA with mHC",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：32T tokens(Includes staged context extension to 1M tokens.)；后训练：SFT, RLVR, RL, Distillation(Domain experts receive SFT and GRPO, using verifiers and generative rewards, then are combined through on-policy distillation.)。",
    "tech": "稀疏 MoE · MLA-style CSA/HCA",
    "sources": [
      "DeepSeek V4 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "mla",
      "mtp",
      "grpo",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "5-07",
    "storyTitle": "开放权重与统一：2025年下半年把思考、工具与许可摆在同一张桌上",
    "storyPath": "/stories/5-07"
  },
  {
    "id": "deepseek-v4-pro",
    "title": "DeepSeek-V4-Pro",
    "family": "DeepSeek-V4",
    "variant": "V4-Pro",
    "year": 2026,
    "month": 4,
    "track": "flagship",
    "company": "deepseek",
    "kbKey": "deepseek-v4-pro",
    "tagline": "1.6T 总参 / 49B 激活的 V4 旗舰，CSA/HCA + mHC。",
    "params": "1.6T total, 49B active (3.1% active)",
    "context": "1M token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "61 CSA/HCA · 稀疏 MoE",
      "注意力：MLA-style CSA/HCA with mHC",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：33T tokens(Includes staged context extension to 1M tokens.)；后训练：SFT, RLVR, RL, Distillation(Domain experts receive SFT and GRPO, using verifiers and generative rewards, then are combined through on-policy distillation.)。",
    "tech": "稀疏 MoE · MLA-style CSA/HCA",
    "sources": [
      "DeepSeek V4 report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "mla",
      "mtp",
      "grpo",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "5-07",
    "storyTitle": "开放权重与统一：2025年下半年把思考、工具与许可摆在同一张桌上",
    "storyPath": "/stories/5-07"
  },
  {
    "id": "deepseek-v4-1-flash",
    "title": "DeepSeek-V4.1-Flash",
    "family": "DeepSeek-V4",
    "variant": "V4.1-Flash",
    "year": 2026,
    "month": 9,
    "track": "flagship",
    "company": "deepseek",
    "kbKey": "deepseek-v4-1-flash",
    "tagline": "552B 主干 + 196B Engram，因果编解码 MoE，预填充/解码分别激活 8B/16B。",
    "params": "552B backbone + 196B Engram; 8B active prefill, 16B active decode (2.9% of backbone)",
    "context": "1M token",
    "modality": "文本",
    "weights": "开放权重(MIT)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "20 encoder + 20 decoder layers; 2 SWA-only + 38 CSA2/SWA · 稀疏 MoE(因果编解码)",
      "注意力：MLA-style CSA2 + SWA with cross-layer KV and sparse-index reuse",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：45T tokens(Multimodal pretraining from scratch, including long-context training.)；后训练：SFT, RL, Distillation(SFT, RL, then on-policy distillation; agent-task and environment synthesis expands the training data.)。",
    "tech": "稀疏 MoE(因果编解码) · MLA-style CSA2 + SWA",
    "sources": [
      "DeepSeek V4.1 Flash model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "mla",
      "swa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "5-07",
    "storyTitle": "开放权重与统一：2025年下半年把思考、工具与许可摆在同一张桌上",
    "storyPath": "/stories/5-07"
  },
  {
    "id": "structbert",
    "title": "StructBERT",
    "family": "达摩院早期",
    "variant": "110M / 340M",
    "year": 2019,
    "month": 8,
    "track": "open",
    "company": "alibaba",
    "tagline": "阿里达摩院在 BERT 基础上加入词序恢复与句序预测目标，曾登顶 GLUE 与 CLUE 榜单。",
    "params": "110M (Base) / 340M (Large)",
    "context": "512 token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "双向 Transformer 编码器 × 12 / 24 层",
      "词级结构目标：打乱三元组词序恢复",
      "句级结构目标：三分类前后句序判别"
    ],
    "training": "沿用 12 层（110M）与 24 层（340M）双向编码器，在掩码语言建模外新增打乱三元组词序恢复与三分类前后句序判别两项结构目标，显式强化句法与语篇建模；原论文未详述完整算力开销。",
    "tech": "结构化预训练目标；双向编码器 Transformer。",
    "sources": [
      "Wang 等, StructBERT: Incorporating Language Structures into Pre-training for Deep Language Understanding (Alibaba DAMO, ICLR 2020; arXiv 2019-08)"
    ],
    "techIds": [
      "transformer"
    ],
    "boundary": "结构目标与 110M/340M 参数配置来自达摩院原论文。",
    "storyId": "6-01",
    "storyTitle": "预训练奠基：在千问出现之前，先把句子读明白",
    "storyPath": "/stories/6-01"
  },
  {
    "id": "alibaba-m6",
    "title": "M6",
    "family": "达摩院早期",
    "variant": "10B → 100B → 10T MoE",
    "year": 2021,
    "month": 3,
    "track": "flagship",
    "company": "alibaba",
    "tagline": "阿里达摩院超大规模中文多模态预训练里程碑，从百亿走向万亿级低碳稀疏 MoE 探索。",
    "params": "10B / 100B / 1T / 10T（稀疏 MoE 论文实验规模）",
    "context": "512 – 1024 token",
    "modality": "文本 + 图像",
    "weights": "闭源(研究)",
    "blocks": [
      "图文统一多模态 Transformer",
      "大规模稀疏 MoE 路由",
      "512 卡 V100 实现 10T 参数低碳训练（M6-10T）"
    ],
    "training": "在超 1.9TB 图像与 292GB 中文文本（M6-Corpus）上预训练，验证中国团队在稀疏 MoE 工程上的早期积累。",
    "tech": "中文多模态预训练；稀疏 MoE；低碳分布式训练。",
    "sources": [
      "Lin 等, M6: A Chinese Multimodal Pretrainer (Alibaba DAMO, 2021-03)",
      "Lin 等, M6-10T (2021-10)"
    ],
    "techIds": [
      "transformer",
      "moe",
      "t8"
    ],
    "boundary": "10B/100B/10T 为论文报告的研究模型稀疏总参数，非开放商用对话模型。",
    "storyId": "6-02",
    "storyTitle": "规模化与少样本：从读懂一段话，到跨过图文之间的缝",
    "storyPath": "/stories/6-02"
  },
  {
    "id": "qwen-1",
    "title": "Qwen 1",
    "family": "Qwen 1 / 1.5",
    "variant": "1.8B / 7B / 14B / 72B",
    "year": 2023,
    "month": 8,
    "track": "flagship",
    "company": "alibaba",
    "tagline": "通义千问初代开放权重家族，以 152K 大词表、NTK 长窗外推与中英双语实力正式登场。",
    "params": "1.8B / 7B / 14B / 72B",
    "context": "8K / 32K token（支持 NTK 外推）",
    "modality": "文本",
    "weights": "开放权重(通义千问许可，7B/14B 免费商用)",
    "blocks": [
      "151,851 高效中文压缩 BBPE 词表",
      "仅解码器 Transformer + RoPE + RMSNorm + SwiGLU",
      "SFT + RLHF 对话微调"
    ],
    "training": "在最高 3T 多语言、代码与知识词元上预训练；72B 版在 2023 年底开源基准中位居前列。",
    "tech": "152K 双语高效词表；RoPE + NTK 扩窗；开放权重矩阵。",
    "sources": [
      "Bai 等, Qwen Technical Report (Alibaba Cloud, 2023-09; Qwen-7B 2023-08)"
    ],
    "techIds": [
      "t1",
      "t5"
    ],
    "boundary": "7B/14B 于 2023-08/09 发布，1.8B/72B 于 2023-11 发布；3T tokens 来自技术报告。",
    "storyId": "6-04",
    "storyTitle": "多模态旗舰：Qwen把词表、长窗口与开放权重摆上桌面",
    "storyPath": "/stories/6-04"
  },
  {
    "id": "qwen-vl",
    "title": "Qwen-VL",
    "family": "Qwen 1 / 1.5",
    "variant": "9.6B",
    "year": 2023,
    "month": 8,
    "track": "open",
    "company": "alibaba",
    "tagline": "通义千问首代开源视觉语言模型，在 448 分辨率下实现 OCR、细粒度定位与多图对话。",
    "params": "9.6B（7.7B 语言 + 1.9B ViT 视觉编码器）",
    "context": "8K token",
    "modality": "文本 + 图像输入，文本 / 坐标框输出",
    "weights": "开放权重(通义千问许可)",
    "blocks": [
      "OpenCLIP ViT-bigG 视觉编码器",
      "单层位置感知交叉注意力适配器（256 视觉词元）",
      "Qwen-7B 语言主干"
    ],
    "training": "三阶段：1.4B 图文对预训练 → 448 高分辨率多任务预训练 → 多图与对话指令微调。",
    "tech": "视觉-语言位置感知适配器；细粒度目标定位。",
    "sources": [
      "Bai 等, Qwen-VL: A Versatile Vision-Language Model for Understanding, Localization, Text Reading, and Beyond (2023-08)"
    ],
    "techIds": [
      "t8"
    ],
    "boundary": "9.6B 分项结构与 1.4B 图文对规模来自原论文。",
    "storyId": "6-04",
    "storyTitle": "多模态旗舰：Qwen把词表、长窗口与开放权重摆上桌面",
    "storyPath": "/stories/6-04"
  },
  {
    "id": "qwen1-5",
    "title": "Qwen1.5",
    "family": "Qwen 1 / 1.5",
    "variant": "0.5B – 110B + MoE",
    "year": 2024,
    "month": 2,
    "track": "flagship",
    "company": "alibaba",
    "tagline": "全面铺开 0.5B 到 110B 全尺寸稠密与首个 MoE（A2.7B）矩阵，原生支持 32K 上下文。",
    "params": "0.5B / 1.8B / 4B / 7B / 14B / 32B / 72B / 110B + MoE 14.3B-A2.7B",
    "context": "32K token",
    "modality": "文本",
    "weights": "开放权重(多档 Apache 2.0 / Qwen 许可)",
    "blocks": [
      "全尺寸覆盖端侧至数据中心",
      "32B/110B 引入 GQA 降低推理显存",
      "同步探索 Qwen1.5-MoE-A2.7B 稀疏专家"
    ],
    "training": "覆盖 0.5B 至 110B 稠密档位与首个稀疏 MoE，全系原生支持 32K 上下文，经升级多语言预训练及 DPO、PPO 偏好对齐，大尺寸引入 GQA；各尺寸预训练词元数与算力未逐档披露。",
    "tech": "全尺寸开放矩阵；GQA；早期 MoE 实践。",
    "sources": [
      "Qwen Team, Introducing Qwen1.5 (2024-02)",
      "Qwen1.5-MoE (2024-03) & Qwen1.5-110B (2024-04)"
    ],
    "techIds": [
      "gqa",
      "moe",
      "t5"
    ],
    "boundary": "各尺寸于 2024 年 2–4 月分批发布；总预训练词元数未按单尺寸披露。",
    "storyId": "6-05",
    "storyTitle": "全能与推理起步：越来越长的型号表，越来越具体的取舍",
    "storyPath": "/stories/6-05"
  },
  {
    "id": "qwen2-72b",
    "title": "Qwen2 72B",
    "family": "Qwen 2 / 2.5",
    "variant": "0.5B – 72B / 57B-A14B",
    "year": 2024,
    "month": 6,
    "track": "flagship",
    "company": "alibaba",
    "tagline": "全系统一切换 GQA，7T 词元预训练并支持 128K 上下文与 27 种以上语言，72B 登顶多项开源榜单。",
    "params": "72.7B（同系含 0.5B / 1.5B / 7B / MoE 57B-A14B）",
    "context": "128K token（含 YARN/DCA 扩窗）",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0 / 72B Qwen 许可)",
    "blocks": [
      "80 层稠密解码器（d_model=8192）",
      "全系标配 GQA（72B 为 64Q / 8KV）",
      "Dual Chunk Attention + YARN 128K 扩窗"
    ],
    "training": "在约 7T 高质量多语言、代码与数学词元上预训练，后接大规模 SFT 与 DPO 对齐。",
    "tech": "全系 GQA；DCA + YARN 128K 长上下文。",
    "sources": [
      "Yang 等, Qwen2 Technical Report (Alibaba Cloud, 2024-06/07)"
    ],
    "techIds": [
      "gqa",
      "long-context"
    ],
    "boundary": "72B 规格与 7T 词元预算均来自 Qwen2 技术报告。",
    "storyId": "6-05",
    "storyTitle": "全能与推理起步：越来越长的型号表，越来越具体的取舍",
    "storyPath": "/stories/6-05"
  },
  {
    "id": "qwen2-5-72b",
    "kbKey": "qwen2-5-72b",
    "title": "Qwen2.5 72B",
    "family": "Qwen 2 / 2.5",
    "variant": "0.5B – 72B",
    "year": 2024,
    "month": 9,
    "track": "flagship",
    "company": "alibaba",
    "tagline": "预训练数据暴增至 18T 词元，代码、数学、结构化输出与指令遵循全面跃升，成为开源社区常青基座。",
    "params": "72.7B（全系 0.5B / 1.5B / 3B / 7B / 14B / 32B / 72B）",
    "context": "128K token（最大输出 8K）",
    "modality": "文本",
    "weights": "开放权重(32B 等为 Apache 2.0 / 72B 为 Qwen 许可)",
    "blocks": [
      "80 层稠密解码器（d_model=8192）",
      "GQA（64Q / 8KV）+ RoPE + SwiGLU（中间维 29568）",
      "152K BBPE 词表"
    ],
    "training": "在 18T tokens 上预训练（引入领域专家模型过滤合成数据），后接 100 万+ 样本 SFT、离线 DPO 与在线 GRPO。",
    "tech": "18T 词元超大规模预训练；GQA；128K 上下文；两阶段 RL。",
    "sources": [
      "Qwen Team, Qwen2.5 Technical Report (2024-09/12)"
    ],
    "techIds": [
      "gqa",
      "long-context",
      "grpo"
    ],
    "boundary": "80 层、64Q/8KV、29568 中间维与 18T tokens 来自官方报告与 config.json。",
    "storyId": "6-05",
    "storyTitle": "全能与推理起步：越来越长的型号表，越来越具体的取舍",
    "storyPath": "/stories/6-05"
  },
  {
    "id": "qwen2-5-coder",
    "title": "Qwen2.5-Coder",
    "family": "Qwen 2 / 2.5",
    "variant": "0.5B – 32B",
    "year": 2024,
    "month": 11,
    "track": "open",
    "company": "alibaba",
    "tagline": "在 5.5T 代码与合成语料上训练的开源编程家族，32B 版本成为全球最常用的本地代码底座之一。",
    "params": "0.5B / 1.5B / 3B / 7B / 14B / 32B",
    "context": "128K token",
    "modality": "文本(代码)",
    "weights": "开放权重(Apache 2.0，3B 除外)",
    "blocks": [
      "沿用 Qwen2.5 稠密 GQA 架构",
      "5.5T 文件级 + 仓库级代码继续预训练",
      "代码执行反馈多语言指令微调"
    ],
    "training": "基于 Qwen2.5 底座注入 5.5T 精选代码、代码-文本对齐与合成数据，覆盖 92 种编程语言。",
    "tech": "仓库级代码预训练；GQA；128K 长上下文。",
    "sources": [
      "Hui 等, Qwen2.5-Coder Technical Report (2024-09/11)"
    ],
    "techIds": [
      "gqa",
      "long-context"
    ],
    "boundary": "5.5T 代码词元与 32B 参数档位来自官方报告。",
    "storyId": "6-05",
    "storyTitle": "全能与推理起步：越来越长的型号表，越来越具体的取舍",
    "storyPath": "/stories/6-05"
  },
  {
    "id": "qwq-32b-preview",
    "title": "QwQ-32B-Preview",
    "family": "QwQ 推理",
    "variant": "32B Preview",
    "year": 2024,
    "month": 11,
    "track": "reasoning",
    "company": "alibaba",
    "tagline": "通义首个开放权重的长思维链实验推理模型，在 32B 尺寸展示自我质疑与反复验算能力。",
    "params": "32.5B",
    "context": "32K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "Qwen2.5-32B 64 层 GQA 骨架",
      "长思维链实验后训练",
      "显式自我反思与多步验证"
    ],
    "training": "2024 年 11 月 28 日作为研究预览发布，证明 32B 开放模型亦可展现出深度数学与逻辑推理。",
    "tech": "长思维链推理；开放权重预览。",
    "sources": [
      "Qwen Team, QwQ: Reflect Deeply on the Boundaries of the Unknown (2024-11-28)"
    ],
    "techIds": [
      "t10",
      "gqa"
    ],
    "boundary": "研究预览版（偶发语种混杂与循环推理），后续由正式版 QwQ-32B 取代。",
    "storyId": "6-05",
    "storyTitle": "全能与推理起步：越来越长的型号表，越来越具体的取舍",
    "storyPath": "/stories/6-05"
  },
  {
    "id": "qwen2-5-max",
    "title": "Qwen2.5-Max",
    "family": "Qwen 2 / 2.5",
    "variant": "2.5-Max",
    "year": 2025,
    "month": 1,
    "track": "flagship",
    "company": "alibaba",
    "tagline": "20T 词元预训练的大规模稀疏 MoE 闭源旗舰，在多项通用与编程基准正面比肩 V3 与 GPT-4o。",
    "params": "未公开（官方披露为大规模 MoE 架构）",
    "context": "32K / 128K（API 档）",
    "modality": "文本",
    "weights": "闭源(API / 通义千问)",
    "blocks": [
      "大规模稀疏 MoE 主干（参数规模未公开）",
      "20T 词元预训练",
      "精选 SFT + RLHF 后训练"
    ],
    "training": "2025 年 1 月 28 日发布，官方披露预训练规模达 20T tokens，未开放模型权重与具体参数量。",
    "tech": "超大规模稀疏 MoE；20T 词元预训练。",
    "sources": [
      "Qwen Team, Qwen2.5-Max: Exploring the Intelligence of Large-scale MoE Model (2025-01-28)"
    ],
    "techIds": [
      "moe",
      "t5"
    ],
    "boundary": "20T 词元与 MoE 路线由官方博客确认，具体总参数与激活参数未公开。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwq-32b",
    "kbKey": "qwq-32b",
    "title": "QwQ-32B",
    "family": "QwQ 推理",
    "variant": "32B 正式版",
    "year": 2025,
    "month": 3,
    "track": "reasoning",
    "company": "alibaba",
    "tagline": "经大规模可验证强化学习训练的 32B 正式推理模型，以二十分之一参数量逼近 DeepSeek-R1。",
    "params": "32.5B（稠密）",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "64 层稠密 GQA（40Q / 8KV，d_model=5120）",
      "第一阶段：数学代码精确验证器 RL",
      "第二阶段：通用奖励模型 + 规则验证 RL"
    ],
    "training": "基于 Qwen2.5-32B 底座执行冷启动与大规模两阶段 RL，证明大规模 RL 在中等稠密模型上同样奏效。",
    "tech": "可验证奖励强化学习；长思维链；中等尺寸高推理密度。",
    "sources": [
      "Qwen Team, QwQ-32B: Embracing the Power of Reinforcement Learning (2025-03-06)"
    ],
    "techIds": [
      "t10",
      "grpo",
      "gqa",
      "long-context"
    ],
    "boundary": "64 层、40Q/8KV、27648 中间维来自官方 HF config.json。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen2-5-omni-7b",
    "title": "Qwen2.5-Omni 7B",
    "family": "Qwen 2 / 2.5",
    "variant": "Omni 7B",
    "year": 2025,
    "month": 3,
    "track": "small",
    "company": "alibaba",
    "tagline": "采用 Thinker-Talker 架构与 TMRoPE，在 7B 开放规模实现文本、图像、音频、视频全模态端到端流式输出。",
    "params": "7B 主干（含视觉/音频编码器与 Talker 语音生成模块）",
    "context": "32K token",
    "modality": "文本 / 图像 / 音频 / 视频输入，文本 + 自然语音流式输出",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "TMRoPE 音视频时间对齐位置编码",
      "Thinker 大语言模型主干（推理与文本生成）",
      "Talker 双轨流式语音合成模块"
    ],
    "training": "2025 年 3 月 27 日发布，开源端到端全模态流式交互范式，可在消费级显卡本地运行。",
    "tech": "原生全模态端到端；Thinker-Talker 架构；TMRoPE。",
    "sources": [
      "Xu 等, Qwen2.5-Omni Technical Report (Alibaba Cloud, 2025-03-27)"
    ],
    "techIds": [
      "t9",
      "gqa"
    ],
    "boundary": "Thinker-Talker 架构与 TMRoPE 均来自 Qwen2.5-Omni 官方论文。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen3-0-6b",
    "title": "Qwen3 0.6B",
    "family": "Qwen3",
    "variant": "0.6B",
    "year": 2025,
    "month": 4,
    "track": "small",
    "company": "alibaba",
    "kbKey": "qwen3-0-6b",
    "tagline": "Qwen3 最小稠密版本，0.6B 参数，GQA。",
    "params": "0.6B parameters",
    "context": "32K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "28 GQA · 稠密",
      "注意力：GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：≈36T tokens(Family pretraining budget; excludes post-training.)；后训练：SFT, Distillation(Instruction/reasoning counterpart uses response-supervised and on-policy teacher distillation. Base checkpoints have no post-training.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Qwen3 technical report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen3-4b",
    "title": "Qwen3 4B",
    "family": "Qwen3",
    "variant": "4B",
    "year": 2025,
    "month": 4,
    "track": "small",
    "company": "alibaba",
    "kbKey": "qwen3-4b",
    "tagline": "Qwen3 的 4B 稠密版本，GQA + QK-Norm。",
    "params": "4B parameters",
    "context": "32K token(native (131072 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "36 GQA · 稠密",
      "注意力：GQA with QK-Norm",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：≈36T tokens(Family pretraining budget; excludes post-training.)；后训练：SFT, Distillation(Instruction/reasoning counterpart uses response-supervised and on-policy teacher distillation. Base checkpoints have no post-training.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Qwen3 technical report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen3-8b",
    "title": "Qwen3 8B",
    "family": "Qwen3",
    "variant": "8B",
    "year": 2025,
    "month": 4,
    "track": "small",
    "company": "alibaba",
    "kbKey": "qwen3-8b",
    "tagline": "Qwen3 的 8B 稠密版本，GQA + QK-Norm。",
    "params": "8B parameters",
    "context": "32K token(native (131072 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "36 GQA · 稠密",
      "注意力：GQA with QK-Norm",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：~36T tokens(Reported Qwen3 pretraining budget.)；后训练：SFT, Distillation(The 8B model uses off-policy response distillation followed by on-policy teacher-logit alignment.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Technical report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen3-32b",
    "title": "Qwen3 32B",
    "family": "Qwen3",
    "variant": "32B",
    "year": 2025,
    "month": 4,
    "track": "open",
    "company": "alibaba",
    "kbKey": "qwen3-32b",
    "tagline": "Qwen3 的 32B 稠密主力，GQA + QK-Norm。",
    "params": "32B parameters",
    "context": "32K token(native (131072 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "64 GQA · 稠密",
      "注意力：GQA with QK-Norm",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：≈36T tokens(Family pretraining budget; excludes post-training.)；后训练：SFT, RLVR, RLHF(Cold-start/fusion SFT, reasoning RL, and general RL with human-preference rewards.)。",
    "tech": "稠密 · GQA",
    "sources": [
      "Qwen3 technical report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "hybrid-thinking"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen3-30b-a3b",
    "title": "Qwen3 30B-A3B",
    "family": "Qwen3",
    "variant": "30B-A3B",
    "year": 2025,
    "month": 4,
    "track": "small",
    "company": "alibaba",
    "kbKey": "qwen3-30b-a3b",
    "tagline": "30B 总参 / 3B 激活的轻量 MoE。",
    "params": "30B total, 3B active (10% active)",
    "context": "32K token(native (131072 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "48 GQA · 稀疏 MoE",
      "注意力：GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：≈36T tokens(Family pretraining budget; excludes post-training.)；后训练：SFT, Distillation(Instruction/reasoning counterpart uses response-supervised and on-policy teacher distillation. Base checkpoints have no post-training.)。",
    "tech": "稀疏 MoE · GQA",
    "sources": [
      "Qwen3 technical report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "hybrid-thinking"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen3-235b-a22b",
    "title": "Qwen3 235B-A22B",
    "family": "Qwen3",
    "variant": "235B-A22B",
    "year": 2025,
    "month": 4,
    "track": "flagship",
    "company": "alibaba",
    "kbKey": "qwen3-235b-a22b",
    "tagline": "Qwen3 旗舰 MoE:235B 总参 / 22B 激活，GQA + QK-Norm。",
    "params": "235B total, 22B active (9.4% active)",
    "context": "32K token(native (131072 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "94 GQA · 稀疏 MoE",
      "注意力：GQA with QK-Norm",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：≈36T tokens(Family pretraining budget; excludes post-training.)；后训练：SFT, RLVR, RLHF(Cold-start/fusion SFT, reasoning RL, and general RL with human-preference rewards.)。",
    "tech": "稀疏 MoE · GQA",
    "sources": [
      "Qwen3 technical report",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "hybrid-thinking",
      "grpo"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-06",
    "storyTitle": "推理扩展：把等待、验证与多模态放进同一套预算",
    "storyPath": "/stories/6-06"
  },
  {
    "id": "qwen3-coder-flash",
    "title": "Qwen3 Coder Flash",
    "family": "Qwen3",
    "variant": "Coder-Flash",
    "year": 2025,
    "month": 7,
    "track": "small",
    "company": "alibaba",
    "kbKey": "qwen3-coder-flash-30b-a3b",
    "tagline": "面向代码的 30B MoE(3.3B 激活)，轻量快速档。",
    "params": "30B total, 3.3B active (11% active)",
    "context": "256K token(native (1048576 with YaRN))",
    "modality": "文本(代码)",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "48 GQA · 稀疏 MoE",
      "注意力：GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The 30B card omits a token count. The 7.5T figure in the initial Coder release describes the 480B model.)；后训练：Not disclosed(The 30B card confirms post-training but does not give a separate method breakdown.)。",
    "tech": "稀疏 MoE · GQA",
    "sources": [
      "Model card",
      "Coder release",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-235b-thinking",
    "title": "Qwen3-235B Thinking (2507)",
    "family": "Qwen3",
    "variant": "Thinking-2507",
    "year": 2025,
    "month": 7,
    "track": "reasoning",
    "company": "alibaba",
    "tagline": "将 Qwen3 原先合一的思考/非思考开关重新拆分，2507 专职推理版以原生 256K 窗口专注深度思考。",
    "params": "235B 总参数 / 22B 激活",
    "context": "256K token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "94 层稀疏 MoE（128 专家 Top-8，无共享专家）",
      "GQA（64Q / 4KV）+ QK-Norm",
      "纯深度思考专用后训练（移除非思考模式）"
    ],
    "training": "2025 年 7 月与 Instruct-2507 拆分发布，放弃单模型双模妥协以换取极限推理上限。",
    "tech": "专职深度推理；稀疏 MoE；256K 原生上下文。",
    "sources": [
      "Qwen Team, Qwen3-235B-A22B-Thinking-2507 Release & Model Card (2025-07-25)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "t10",
      "grpo",
      "long-context"
    ],
    "boundary": "2507 快照与 4 月初版统一型 Qwen3-235B-A22B 明确分列，不合并。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-coder-480b",
    "kbKey": "qwen3-coder-480b-a35b",
    "title": "Qwen3-Coder 480B",
    "family": "Qwen3",
    "variant": "480B-A35B",
    "year": 2025,
    "month": 7,
    "track": "open",
    "company": "alibaba",
    "tagline": "480B 总参 / 35B 激活的开放代码旗舰，256K 原生（1M YaRN）窗口，大规模可执行环境代理 RL 训练。",
    "params": "480B 总参数 / 35B 激活（160 专家 Top-8）",
    "context": "256K 原生（YaRN 至 1M token）",
    "modality": "文本(代码 / 代理)",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "62 层稀疏 MoE（d_model=6144）",
      "GQA（96Q / 8KV）+ QK-Norm",
      "160 路由专家 Top-8（无共享专家）"
    ],
    "training": "在 7.5T 词元（70% 代码比例）上预训练，再用 2 万个并行容器环境做长程软件工程代理 RL。",
    "tech": "稀疏 MoE；大规模可执行环境代理 RL；百万级代码上下文。",
    "sources": [
      "Qwen Team, Qwen3-Coder: Agentic Coding in the World (2025-07-23)",
      "Hugging Face Qwen3-Coder-480B-A35B-Instruct config.json"
    ],
    "techIds": [
      "moe",
      "gqa",
      "grpo",
      "long-context"
    ],
    "boundary": "62 层、width 6144、96Q/8KV、160 专家与 7.5T 词元来自官方发布页与 config.json。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-next-80b",
    "title": "Qwen3-Next 80B",
    "family": "Qwen3-Next",
    "variant": "80B-A3B",
    "year": 2025,
    "month": 9,
    "track": "flagship",
    "company": "alibaba",
    "kbKey": "qwen3-next-80b-a3b",
    "tagline": "80B 总参 / 3B 激活的混合架构：3:1 Gated DeltaNet 与门控注意力。",
    "params": "80B total, 3B active (3.8% active)",
    "context": "256K token(native (1010000 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "12 gated attention + 36 DeltaNet · 稀疏混合",
      "注意力：3:1 Gated DeltaNet and gated attention with GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：15T tokens(Base pretraining count reported for Qwen3-Next-80B-A3B.)；后训练：RL(The release describes RL for the Instruct and Thinking variants without detailing the full recipe.)。",
    "tech": "稀疏混合 · 3:1 Gated DeltaNet",
    "sources": [
      "Model card",
      "Release blog",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "mtp",
      "hybrid-linear",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-5-397b",
    "title": "Qwen3.5 397B",
    "family": "Qwen3.5",
    "variant": "397B-A17B",
    "year": 2026,
    "month": 2,
    "track": "flagship",
    "company": "alibaba",
    "kbKey": "qwen3-5-397b",
    "tagline": "397B 总参 / 17B 激活，延续 3:1 Gated DeltaNet 混合路线。",
    "params": "397B total, 17B active (4.3% active)",
    "context": "256K token(native (1010000 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "15 gated attention + 45 DeltaNet · 稀疏混合",
      "注意力：3:1 Gated DeltaNet and gated attention with GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The model card describes multimodal pretraining without a token total.)；后训练：RL(Large-scale RL across agent environments is confirmed; the card does not specify all post-training stages.)。",
    "tech": "稀疏混合 · 3:1 Gated DeltaNet",
    "sources": [
      "Model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "hybrid-linear",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-6-35b-a3b",
    "title": "Qwen3.6 35B-A3B",
    "family": "Qwen3.6",
    "variant": "35B-A3B",
    "year": 2026,
    "month": 4,
    "track": "flagship",
    "company": "alibaba",
    "kbKey": "qwen3-6-35b-a3b",
    "tagline": "35B 总参 / 3B 激活的混合架构 MoE。",
    "params": "35B total, 3B active (8.6% active)",
    "context": "256K token(native (1010000 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "10 gated attention + 30 DeltaNet · 稀疏混合",
      "注意力：3:1 Gated DeltaNet and gated attention with GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The model card does not report the pretraining token count.)；后训练：Not disclosed(The card identifies a post-trained checkpoint without naming the methods.)。",
    "tech": "稀疏混合 · 3:1 Gated DeltaNet",
    "sources": [
      "Model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "hybrid-linear",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-6-27b",
    "title": "Qwen3.6 27B",
    "family": "Qwen3.6",
    "variant": "27B",
    "year": 2026,
    "month": 4,
    "track": "small",
    "company": "alibaba",
    "kbKey": "qwen3-6-27b",
    "tagline": "27B 稠密混合架构，3:1 Gated DeltaNet 与门控注意力。",
    "params": "27B parameters",
    "context": "256K token(native (1010000 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "16 gated attention + 48 DeltaNet · 稠密混合",
      "注意力：3:1 Gated DeltaNet and gated attention with GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The model card does not report the pretraining token count.)；后训练：Not disclosed(The card identifies a post-trained checkpoint without naming the methods.)。",
    "tech": "稠密混合 · 3:1 Gated DeltaNet",
    "sources": [
      "Model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "hybrid-linear",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-8-27b",
    "title": "Qwen3.8 27B",
    "family": "Qwen3.8",
    "variant": "27B",
    "year": 2026,
    "month": 8,
    "track": "open",
    "company": "alibaba",
    "kbKey": "qwen3-8-27b",
    "tagline": "Qwen3.8 的 27B 稠密混合版本。",
    "params": "27B parameters",
    "context": "256K token(native (1000000 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "16 gated attention + 48 DeltaNet · 稠密混合",
      "注意力：3:1 Gated DeltaNet and gated attention with GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The model card does not report the pretraining token count.)；后训练：Not disclosed(The card identifies a post-trained checkpoint without naming the methods.)。",
    "tech": "稠密混合 · 3:1 Gated DeltaNet",
    "sources": [
      "Model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "gqa",
      "mtp",
      "hybrid-linear",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "qwen3-8-flash-next",
    "title": "Qwen3.8 Flash-Next",
    "family": "Qwen3.8",
    "variant": "Flash-Next",
    "year": 2026,
    "month": 8,
    "track": "flagship",
    "company": "alibaba",
    "kbKey": "qwen3-8-flash-next-125b-a6b",
    "tagline": "125B 核心 / 6B 激活的混合架构，引入 Qwen 稀疏注意力(QSA)。",
    "params": "125B core, 6B active (4.8% active); plus 51B n-gram embeddings and 4B MTP",
    "context": "256K token(native (1000000 with YaRN))",
    "modality": "文本",
    "weights": "开放权重(Qwen Community License 1.0)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "12 QSA + 36 DeltaNet · 稀疏混合",
      "注意力：3:1 Gated DeltaNet and Qwen Sparse Attention (QSA)",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The architecture report gives proxy training budgets and relative savings, but no full-model token total.)；后训练：Not disclosed(The model card confirms post-training without specifying its methods.)。",
    "tech": "稀疏混合 · 3:1 Gated DeltaNet",
    "sources": [
      "Architecture report",
      "Model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "mtp",
      "hybrid-linear",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "6-07",
    "storyTitle": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "storyPath": "/stories/6-07"
  },
  {
    "id": "grok-1",
    "kbKey": "grok-1-314b",
    "title": "Grok-1",
    "family": "Grok-1",
    "variant": "314B MoE",
    "year": 2023,
    "month": 11,
    "track": "flagship",
    "company": "xai",
    "tagline": "xAI 成立数月即推出的首代对话模型，314B 稀疏 MoE 架构，结合 X 平台实时信息检索。",
    "params": "314B 总参数（8 专家 Top-2；官方未披露精确激活参数量）",
    "context": "8192 token",
    "modality": "文本",
    "weights": "先闭源产品，2024.03 开放基础权重",
    "blocks": [
      "64 层仅解码器 Transformer（d_model=6144）",
      "GQA（48Q / 8KV）+ RoPE + RMSNorm",
      "8 专家 Top-2 稀疏 MoE（GeGLU，无共享专家）"
    ],
    "training": "基于自研 JAX/Rust 分布式栈从零训练；2023 年 11 月首发服务 X Premium+，训练词元数未公开。",
    "tech": "稀疏 MoE；GQA；实时搜索接入。",
    "sources": [
      "xAI, Announcing Grok (2023-11-04)",
      "xai-org/grok-1 README & model.py"
    ],
    "techIds": [
      "moe",
      "gqa"
    ],
    "boundary": "314B、64 层、48Q/8KV、8 专家 Top-2 来自官方仓库 model.py；训练数据与精确激活参数未公开。",
    "storyId": "7-04",
    "storyTitle": "多模态旗舰：Grok登场时，还没有视觉",
    "storyPath": "/stories/7-04"
  },
  {
    "id": "grok-1-open",
    "kbKey": "grok-1-314b",
    "title": "Grok-1 开放权重",
    "family": "Grok-1",
    "variant": "Base 权重 (Apache 2.0)",
    "year": 2024,
    "month": 3,
    "track": "open",
    "company": "xai",
    "tagline": "xAI 以 Apache 2.0 许可公开 Grok-1 314B 原始预训练底座权重与 JAX 参考实现。",
    "params": "314B 总参数（同 Grok-1 底座）",
    "context": "8192 token",
    "modality": "文本",
    "weights": "开放权重(Apache 2.0)",
    "blocks": [
      "公开 2023 年 10 月预训练完成的 314B Base 权重",
      "参考实现 xai-org/grok-1 model.py",
      "无任务微调或对话对齐"
    ],
    "training": "记录 2024 年 3 月以 Apache 2.0 公开的 Grok-1 314B 原始预训练底座权重及 JAX 实现，属于权重公开事件而非新训模型；权重未做对话微调，原始语料配比与算力细节未公开。",
    "tech": "Apache 2.0 大规模 MoE 权重开放；结构同 Grok-1。",
    "sources": [
      "xAI, Open Release of Grok-1 (2024-03-17)",
      "github.com/xai-org/grok-1"
    ],
    "techIds": [
      "moe",
      "gqa"
    ],
    "boundary": "Grok-1 开放权重为同一模型的权重发布事件，非独立重训的新模型。",
    "storyId": "7-05",
    "storyTitle": "全能与推理起步：开放的是哪一个Grok",
    "storyPath": "/stories/7-05"
  },
  {
    "id": "grok-1-5",
    "title": "Grok-1.5",
    "family": "Grok-1",
    "variant": "1.5",
    "year": 2024,
    "month": 3,
    "track": "flagship",
    "company": "xai",
    "tagline": "上下文从 8K 跃升至 128K token，数学（MATH 50.6%）与编码推理能力大幅提升。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本",
    "weights": "闭源(产品)",
    "blocks": [
      "128K 长上下文主干（内部结构未公开）",
      "强化数学与代码基准表现",
      "自研分布式训练框架迭代"
    ],
    "training": "2024 年 3 月 28 日发布，官方展示长上下文大海捞针召回曲线；参数量与训练规模未公开。",
    "tech": "128K 长上下文；推理能力提升。",
    "sources": [
      "xAI, Announcing Grok-1.5 (2024-03-28)"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "7-05",
    "storyTitle": "全能与推理起步：开放的是哪一个Grok",
    "storyPath": "/stories/7-05"
  },
  {
    "id": "grok-1-5v",
    "title": "Grok-1.5V",
    "family": "Grok-1",
    "variant": "1.5V",
    "year": 2024,
    "month": 4,
    "track": "flagship",
    "company": "xai",
    "tagline": "xAI 首款多模态模型，可理解文档、图表、流程图、照片与现实空间问题（RealWorldQA）。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(预览)",
    "blocks": [
      "视觉-文本多模态输入",
      "图表转代码与现实场景空间理解",
      "同步推出 RealWorldQA 基准"
    ],
    "training": "2024 年 4 月 12 日预览发布，主打现实世界空间理解与视觉文档解析；内部结构未公开。",
    "tech": "多模态视觉理解；RealWorldQA 空间评测。",
    "sources": [
      "xAI, Grok-1.5 Vision Preview (2024-04-12)"
    ],
    "techIds": [
      "t8",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "7-05",
    "storyTitle": "全能与推理起步：开放的是哪一个Grok",
    "storyPath": "/stories/7-05"
  },
  {
    "id": "grok-2",
    "title": "Grok 2",
    "family": "Grok 2",
    "variant": "2.0",
    "year": 2024,
    "month": 8,
    "track": "flagship",
    "company": "xai",
    "tagline": "xAI 首代跨入一线梯队的闭源主力，补齐 API 交付、多模态与聊天推理综合实力。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API；后续 2025.08 开源 2.5 检查点)",
    "blocks": [
      "对话、编码与推理全面重构（内部结构未公开）",
      "128K 上下文与视觉理解",
      "X 实时信息与 API 接入"
    ],
    "training": "2024 年 8 月 14 日发布测试版并于年底开放 API，支持 128K 上下文、视觉理解与 X 实时信息接入，全面重构对话、编码与推理表现；发布时参数规模、训练语料、算力投入与内部架构细节均未公开。",
    "tech": "多模态对话旗舰；128K 上下文。",
    "sources": [
      "xAI, Grok-2 Beta Release (2024-08-14)"
    ],
    "techIds": [
      "t8",
      "long-context"
    ],
    "boundary": "2024 年 8 月发布时参数未公开；一年后开源的 Grok 2.5 270B 为其后续生产检查点。",
    "storyId": "7-05",
    "storyTitle": "全能与推理起步：开放的是哪一个Grok",
    "storyPath": "/stories/7-05"
  },
  {
    "id": "grok-2-mini",
    "title": "Grok 2 mini",
    "family": "Grok 2",
    "variant": "2 mini",
    "year": 2024,
    "month": 8,
    "track": "small",
    "company": "xai",
    "tagline": "与 Grok 2 同日发布的高速轻量版本，兼顾响应速度与日常对话质量。",
    "params": "未公开",
    "context": "128K token",
    "modality": "文本",
    "weights": "闭源(产品)",
    "blocks": [
      "轻量化高速主干（内部结构未公开）",
      "128K 上下文",
      "面向高频低延迟交互"
    ],
    "training": "2024 年 8 月 14 日随 Grok 2 同步上线的高速轻量版本，保留 128K 上下文窗口并针对高频、低延迟日常交互优化响应效率；官方未公开其参数规模、训练语料构成、后训练方式及内部结构细节。",
    "tech": "轻量高速档。",
    "sources": [
      "xAI, Grok-2 Beta Release (2024-08-14)"
    ],
    "techIds": [
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "7-05",
    "storyTitle": "全能与推理起步：开放的是哪一个Grok",
    "storyPath": "/stories/7-05"
  },
  {
    "id": "grok-3",
    "kbKey": "grok-3",
    "title": "Grok 3",
    "family": "Grok 3",
    "variant": "3.0",
    "year": 2025,
    "month": 2,
    "track": "flagship",
    "company": "xai",
    "tagline": "在孟菲斯 Colossus 十万级 H100 超算集群上训练的新一代旗舰，引入 Think 推理与 DeepSearch。",
    "params": "未公开",
    "context": "131K token（API；产品端宣称长窗口）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "Colossus 超算集群大规模预训练（算力较 Grok 2 提升约 10 倍）",
      "大规模 RL 驱动的 Think 深度思考模式",
      "DeepSearch 联网研究工作流"
    ],
    "training": "2025 年 2 月 17 日发布、4 月开放 API；官方强调 Colossus 集群预训练与大规模合成数据+RL；主干参数未公开。",
    "tech": "超大规模集群预训练；强化学习思维链；DeepSearch。",
    "sources": [
      "xAI, Grok 3 Beta — The Age of Reasoning Agents (2025-02-19)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "官方披露 Colossus 超算训练规模提升量级，但未披露模型总参数与内部架构。",
    "storyId": "7-06",
    "storyTitle": "推理扩展：多想一会儿，怎样才算更好",
    "storyPath": "/stories/7-06"
  },
  {
    "id": "grok-3-mini",
    "title": "Grok 3 mini",
    "family": "Grok 3",
    "variant": "3 mini",
    "year": 2025,
    "month": 2,
    "track": "reasoning",
    "company": "xai",
    "tagline": "透明展示原始思考链、支持 low/high 推理力度调节的轻量推理模型，STEM 性价比极高。",
    "params": "未公开",
    "context": "131K token",
    "modality": "文本",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "轻量推理主干（内部结构未公开）",
      "API 可调 reasoning_effort（low / high）",
      "显式返回推理思考过程"
    ],
    "training": "面向数学、逻辑与科学问答做大规模 RL 优化，API 价格远低于旗舰档；参数未公开。",
    "tech": "轻量强化学习推理；可调推理强度。",
    "sources": [
      "xAI, Grok 3 Beta & API Documentation (2025-02/04)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "7-06",
    "storyTitle": "推理扩展：多想一会儿，怎样才算更好",
    "storyPath": "/stories/7-06"
  },
  {
    "id": "grok-4",
    "kbKey": "grok-4",
    "title": "Grok 4",
    "family": "Grok 4",
    "variant": "4 / 4 Heavy",
    "year": 2025,
    "month": 7,
    "track": "reasoning",
    "company": "xai",
    "tagline": "将大规模强化学习训练算力扩展至预训练同量级，原生内建代码解释器与检索工具调用的推理旗舰。",
    "params": "未公开",
    "context": "256K token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "推理优先旗舰主干（内部结构未公开）",
      "原生工具调用直接融入 RL 训练循环",
      "产品端另提供多代理协同档 Grok 4 Heavy"
    ],
    "training": "2025 年 7 月 9 日发布，在 Colossus 集群上将 RL 训练规模放大至与预训练同量级；主干参数未公开。",
    "tech": "超大规模强化学习；原生工具调用推理；多代理测试时扩展。",
    "sources": [
      "xAI, Grok 4 (2025-07-09)"
    ],
    "techIds": [
      "t10",
      "long-context"
    ],
    "boundary": "Grok 4 Heavy 属多代理测试时扩展产品档；Grok 4 主干参数与层数官方未公开。",
    "storyId": "7-07",
    "storyTitle": "开放权重与统一：同一品牌，几种不同承诺",
    "storyPath": "/stories/7-07"
  },
  {
    "id": "grok-2-5-270b",
    "title": "Grok 2.5 270B",
    "family": "Grok 2.5",
    "variant": "270B",
    "year": 2025,
    "month": 8,
    "track": "open",
    "company": "xai",
    "kbKey": "grok-2-5-270b",
    "tagline": "xAI 的 270B 稀疏 MoE 开放权重模型，GQA。",
    "params": "270B parameters",
    "context": "128K token",
    "modality": "文本",
    "weights": "开放权重(Grok 2 社区许可)",
    "blocks": [
      "输入：token 嵌入 + 位置编码",
      "64 GQA · 稀疏 MoE",
      "注意力：GQA",
      "输出：下一 token 概率分布"
    ],
    "training": "预训练：Not disclosed(The released Grok 2 checkpoint does not publish its training-data size.)；后训练：Not disclosed(The release is post-trained, but its model card does not specify SFT, DPO, or reward methods.)。",
    "tech": "稀疏 MoE · GQA",
    "sources": [
      "Grok 2 model card",
      "LLM Architecture Gallery · 模型详情页(2026-11-20 快照)"
    ],
    "techIds": [
      "moe",
      "gqa",
      "long-context"
    ],
    "boundary": "结构字段来自 LLM Architecture Gallery 快照(2026-11-20)，许可以官方文本为准；未公开部分不推测。",
    "storyId": "7-07",
    "storyTitle": "开放权重与统一：同一品牌，几种不同承诺",
    "storyPath": "/stories/7-07"
  },
  {
    "id": "grok-code-fast-1",
    "title": "Grok Code Fast 1",
    "family": "Grok 4",
    "variant": "Code Fast 1",
    "year": 2025,
    "month": 8,
    "track": "small",
    "company": "xai",
    "tagline": "面向代理式编程工作流的代码推理模型，强调速度与成本。",
    "params": "未公开",
    "context": "256K token",
    "modality": "文本(代码)",
    "weights": "闭源(API)",
    "blocks": [
      "面向高速代理编码的新架构（细节未公开）",
      "256K 代码上下文 + 可见思考摘要",
      "极低延迟工具循环调用"
    ],
    "training": "2025 年 8 月 28 日发布，在真实代码库与 PR 语料上预训练并做代理工具 RL；参数未公开。",
    "tech": "代理编码专用；低延迟推理；256K 上下文。",
    "sources": [
      "xAI, Grok Code Fast 1 (2025-08-28)"
    ],
    "techIds": [
      "t10",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "7-07",
    "storyTitle": "开放权重与统一：同一品牌，几种不同承诺",
    "storyPath": "/stories/7-07"
  },
  {
    "id": "grok-4-fast",
    "title": "Grok 4 Fast",
    "family": "Grok 4",
    "variant": "4 Fast",
    "year": 2025,
    "month": 9,
    "track": "small",
    "company": "xai",
    "tagline": "单权重统一推理与非推理双模式的高效多模态模型，上下文扩至 200 万 token。",
    "params": "未公开",
    "context": "2M token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "单模型双模式（推理 / 非推理统一权重）",
      "2M token 超长上下文",
      "推理 token 消耗较 Grok 4 显著压缩"
    ],
    "training": "2025 年 9 月 19 日发布，官方称以更少思考 token 实现接近 Grok 4 的表现；参数未公开。",
    "tech": "混合推理统一权重；2M 超长上下文；高能效推理。",
    "sources": [
      "xAI, Grok 4 Fast (2025-09-19)"
    ],
    "techIds": [
      "hybrid-thinking",
      "t10",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "7-07",
    "storyTitle": "开放权重与统一：同一品牌，几种不同承诺",
    "storyPath": "/stories/7-07"
  },
  {
    "id": "grok-4-1",
    "title": "Grok 4.1",
    "family": "Grok 4",
    "variant": "4.1 / 4.1 Fast",
    "year": 2025,
    "month": 11,
    "track": "flagship",
    "company": "xai",
    "tagline": "重点优化创造力、情感交互与事实忠实度，官方报告幻觉率较前代大幅压低。",
    "params": "未公开",
    "context": "500K – 2M token（Fast 档支持 2M）",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "思考与非思考双模式",
      "大规模代理式奖励模型对齐降低幻觉",
      "同步推出 2M 上下文 Grok 4.1 Fast 工具代理版"
    ],
    "training": "2025 年 11 月 17 日发布，强化真实世界偏好与工具调用稳定性；主干参数未公开。",
    "tech": "混合推理；幻觉抑制对齐；长上下文工具代理。",
    "sources": [
      "xAI, Grok 4.1 (2025-11-17)",
      "xAI, Grok 4.1 Fast & Agent Tools API (2025-11-19)"
    ],
    "techIds": [
      "hybrid-thinking",
      "t10",
      "long-context"
    ],
    "boundary": "参数量、训练数据、算力与内部结构以官方公开为准；未公开部分本站不推测。",
    "storyId": "7-07",
    "storyTitle": "开放权重与统一：同一品牌，几种不同承诺",
    "storyPath": "/stories/7-07"
  },
  {
    "id": "grok-4-20",
    "title": "Grok 4.20",
    "family": "Grok 4",
    "variant": "4.20",
    "year": 2026,
    "month": 3,
    "track": "flagship",
    "company": "xai",
    "tagline": "xAI 2026 主力迭代，提供 2M 上下文、推理/非推理双版本及多代理协同工作模式。",
    "params": "未公开",
    "context": "2M token",
    "modality": "文本 + 图像输入，文本输出",
    "weights": "闭源(产品 / API)",
    "blocks": [
      "2M 超长上下文旗舰主干（内部结构未公开）",
      "独立推理 / 非推理模式与多代理编排（Multi-agent）",
      "大幅降低长任务幻觉率"
    ],
    "training": "2026 年初公测并上线 API，配套多代理编排作为产品层协同模式（不预设新权重）；参数未公开。",
    "tech": "2M 长上下文；推理双模；多代理协同。",
    "sources": [
      "xAI, Grok 4.20 Release Notes & API Documentation (2026-03)"
    ],
    "techIds": [
      "t10",
      "hybrid-thinking",
      "long-context"
    ],
    "boundary": "Grok 4.20 Multi-agent 为产品/代理编排层，不预设新权重；传闻的 Grok 4.5–5 无官方发布依据，不收录为已发布型号。",
    "storyId": "7-07",
    "storyTitle": "开放权重与统一：同一品牌，几种不同承诺",
    "storyPath": "/stories/7-07"
  }
];

  const TECH_TYPES = {
    architecture: { label: '架构', color: 'var(--color-navy)' },
    training: { label: '训练', color: 'var(--color-gold)' },
    alignment: { label: '对齐', color: 'var(--color-teal)' },
    inference: { label: '推理', color: 'var(--color-red)' },
    attention: { label: '注意力', color: 'var(--color-plum)' },
    context: { label: '上下文', color: 'var(--color-moss)' },
    systems: { label: '系统部署', color: '#2B5F8A' },
    evaluation: { label: '编排与评测', color: '#6D4C7D' },
  };

  const TECH_NODES = [
  {
    "id": "t1",
    "title": "解码器预训练",
    "type": "architecture",
    "year": 2018,
    "month": 6,
    "summary": "用带因果掩码的 Transformer 解码器在海量无标注文本上做自回归预训练，再通过轻量微调迁移至各类下游语言理解任务。",
    "source": "Radford 等,Improving Language Understanding by Generative Pre-Training(2018)",
    "modelIds": [
      "gpt-1",
      "gpt-2",
      "codex-12b",
      "lamda",
      "opt-175b",
      "llama-1",
      "qwen-1"
    ],
    "fullName": "Decoder-Only Generative Pre-Training",
    "what": "解码器预训练确立了现代大语言模型最核心的“先无监督生成预训练、后有监督任务微调”两阶段范式。它舍弃原始 Transformer 的编码器与交叉注意力模块，只保留带因果掩码的自回归解码器堆叠，在无标注长文本上反复学习根据前文预测下一个词元，将通用语法、世界知识与长程语义依赖统一压缩进同一套共享参数之中。",
    "how": "以 2018 年 OpenAI 的 GPT-1 为例，预训练阶段采用 12 层带掩码自注意力的 Transformer 解码器，在 BooksCorpus 约 7000 本长篇连贯书籍文本上最大化标准自回归对数似然目标。进入下游任务微调时，团队不再重写网络结构，而是把蕴含、问答或文本相似度等结构化输入用分隔符拼接成单条词元序列，只在最后一个词元的隐藏状态上接一层线性分类头，并可叠加带权重的辅助语言建模损失，用较小学习率微调数轮即可完成迁移。",
    "why": "2018 年以前，自然语言处理高度依赖“一任务一架构”模式：情感分类、自然语言推理与阅读理解各自需要手工设计循环网络或专用匹配层，并强依赖昂贵的人工标注语料。仅靠静态词向量难以传递上下文语义，一旦遇上标注样本稀缺的新领域，从零训练的专用模型往往泛化乏力。",
    "benefit": "仅凭一套任务无关的 1.17 亿参数解码器主干，GPT-1 便在十二项主流自然语言理解评测中刷新九项纪录，涵盖常识推理、多选问答与文本蕴含；更关键的是，它证明纯解码器自回归结构足以兼任理解与生成，为后续大模型铺平规模化道路。",
    "cost": "因果掩码限制了每个位置只能看见左侧历史词元，无法像双向编码器那样同时融合左右上下文，在早期小规模判别式任务上常被 BERT 类模型压制；同时，GPT-1 阶段的预训练主干仍离不开下游人工标注与单独微调，尚不能靠纯提示直接泛化到陌生任务。",
    "note": "很多读者容易把“解码器预训练”直接等同于后来的零样本对话，但 2018 年的 GPT-1 仍属于典型的预训练加有监督微调路线，每个下游任务都要额外接线性头并更新权重。纯靠提示词驱动、不更新参数的用法，要等到模型与语料放大至 GPT-2 与 GPT-3 阶段才真正成熟。"
  },
  {
    "id": "t2",
    "title": "零样本任务迁移",
    "type": "training",
    "year": 2019,
    "month": 2,
    "summary": "当自回归语言模型在足够大且多样的网页语料上训练后，只需用自然语言组织输入格式，无需任务微调即可处理多种任务。",
    "source": "Radford 等,Language Models are Unsupervised Multitask Learners(2019)",
    "modelIds": [
      "gpt-2",
      "gpt-2-open"
    ],
    "fullName": "Zero-Shot Task Transfer",
    "what": "零样本任务迁移指预训练语言模型在不接触任何下游任务专属标注数据、也不执行参数梯度更新的前提下，仅凭自然语言提示词即可直接处理阅读理解、文档摘要、机器翻译与事实问答等多种任务。GPT-2 论文将这一通用范式统一表述为条件概率建模，把多任务求解纳入无监督语言建模框架。",
    "how": "OpenAI 为 GPT-2 构建了约 40GB 的高质量互联网网页语料 WebText，筛选社区获得至少三个赞同的外链文章并剔除维基百科以防评测泄漏，同时将解码器扩展至 48 层、15 亿参数，改用字节级词表与前置层归一化提升训练稳定性。推理阶段完全冻结模型权重，只在原文末尾拼接网页中自然出现的任务提示线索，例如加上“TL;DR:”触发摘要，或用“英语 = 法语”与“Q: / A:”引导翻译与问答，让模型顺着续写概率直接输出答案。",
    "why": "即便 GPT-1 与 BERT 已经验证了预训练的价值，当时每接手一项新任务，团队仍须收集数千乃至上万条标注样本，单独训练并维护一套微调权重。这种模式既让多任务部署成本居高不下，也容易促使模型记住窄数据集里的虚假统计线索，一旦脱离原评测分布，泛化能力便迅速崩塌。",
    "benefit": "15 亿参数的 GPT-2 在 8 项语言建模基准中的 7 项刷新零样本困惑度记录，并在 CoQA 阅读理解上取得 55 F1，初步跑通了零样本摘要与英法互译。它首次实证：只要语料多样性与模型容量足够大，多任务泛化能力会从单纯的下一词预测中自发涌现。",
    "cost": "GPT-2 在摘要、机器翻译等复杂任务上的零样本分数仍明显落后于有监督专用模型，且输出质量对提示词写法和格式细节极度敏感；同时，直接抓取开放网页引入了评测数据污染风险，模型在无对齐约束下也容易生成偏见、虚构或失控文本。",
    "note": "“零样本”指的是推理前不做任务梯度微调、提示中也不给示范样本，绝不意味着模型在预训练阶段从未见过类似任务形态。WebText 网页里天然夹杂着大量问答帖、对照翻译和“TL;DR:”总结，GPT-2 真正学会的是识别这些自然语言线索，并据此切换到对应的续写条件分布。"
  },
  {
    "id": "t3",
    "title": "规模定律",
    "type": "training",
    "year": 2020,
    "month": 1,
    "summary": "自回归语言模型的交叉熵测试损失随参数量、数据量与训练算力呈平滑幂律下降，为大规模预训练的资源配比提供定量依据。",
    "source": "Kaplan 等,Scaling Laws for Neural Language Models(2020)",
    "modelIds": [
      "gpt-3",
      "palm",
      "palm-2",
      "opt-175b",
      "llama-1",
      "llama-3-1-405b",
      "deepseek-llm-67b"
    ],
    "fullName": "Scaling Laws for Neural Language Models",
    "what": "规模定律指神经网络语言模型在测试集上的交叉熵损失，与非嵌入参数量 N、训练数据规模 D 以及总计算预算 C 之间呈现跨越多个数量级的平滑幂律关系。只要其余两个维度未触及瓶颈，单方面放大任一要素都会换来可预测的损失下降，而层深、宽高比或注意力头数等微调因素的影响则相对次要。",
    "how": "Kaplan 等人在 2020 年系统训练了横跨七个计算量级与六个参数量级的解码器模型族，拟合出测试损失随参数量、数据量与算力变化的经验幂律，并推导出算力预算分配公式。在该论文实验设定下，新增预算主要投向参数规模（约按算力的 0.73 次方扩张），数据增幅较慢（约 0.27 次方），训练无需跑到完全收敛。2022 年 Chinchilla 调整学习率衰减后修正了系数，指出算力最优时参数与词元数应近乎同比例增长。",
    "why": "2020 年前后，将语言模型推向百亿乃至千亿规模意味着动辄数百万美元的算力开支，工程团队却缺乏可靠的预判手段。新增预算究竟该投向微调注意力结构、扩充训练词元，还是直接放大参数体量，全靠局部试错与直觉猜测，一旦选错配置，整轮长周期预训练便会付诸东流。",
    "benefit": "规模定律把大模型预训练变成了可外推的量化工程：团队只需先跑小规模试训，就能较准确地外推千亿级目标模型的最终损失，并确认大方向上堆规模远胜微调网络细节。这一规律直接牵引了 GPT-3、PaLM、OPT 与后续主流大模型的预训练规划。",
    "cost": "幂律规律只直接刻画文本交叉熵损失，并不能精准预测下游复杂推理任务的分数变化；早期 Kaplan 系数低估了训练数据权重，导致 GPT-3、Gopher 等模型普遍“参数偏大、训练不足”，显著推高线上推理开销；此外，一旦优质公开文本枯竭，纯靠堆算力的收益也会受限于数据瓶颈。",
    "note": "规模定律绝不意味着永远优先堆参数、少喂数据。早期规模定律与 Chinchilla 瞄准的是固定训练算力下的最低损失，但线上业务更在意海量调用时的推理吞吐成本。因此 LLaMA 等现代模型会用远超训练最优比例的词元充分训练中小模型，换取长期部署经济性。"
  },
  {
    "id": "t4",
    "title": "少样本上下文学习",
    "type": "inference",
    "year": 2020,
    "month": 5,
    "summary": "将少量输入-输出示例直接写进提示词上下文，让冻结权重的预训练模型在单次前向推理中完成新任务。",
    "source": "Brown 等,Language Models are Few-Shot Learners(2020)",
    "modelIds": [
      "gpt-3",
      "palm"
    ],
    "fullName": "Few-Shot In-Context Learning",
    "what": "少样本上下文学习指在不更新模型任何权重参数的前提下，将一段任务说明与数条到数十条输入-输出示范直接放进当前提示窗口，让预训练语言模型仅靠单次前向传播就能识别映射规律并生成目标答案。GPT-3 论文将这一机制推向台前，使单一冻结模型首次具备跨任务即时适配的实用能力。",
    "how": "在海量多领域文本上完成自回归预训练后，GPT-3（最大 1750 亿参数、2048 词元窗口）的注意力层已学会在长序列内部捕捉局部模式与格式映射。推理时，开发者无需准备训练集或启动反向传播，只需把任务描述、K 条带标签示例（通常十余至数十条，受上下文上限约束）以及待测问题依次拼成一段文本输入模型。自注意力机制在单次前向计算中回看前文示例，推断出期望的标签空间、输出格式与推理步骤，直接续写出对应结果，全程权重保持完全冻结。",
    "why": "传统有监督微调往往要求为每项新需求准备数千条人工标注，单独跑通训练并存储一套独立权重，对小众场景和快速原型验证极不友好；而完全不给示例的零样本提示在格式严格或边界微妙的任务上又常常失准，业界急需一种零训练成本、却能精准传达任务规范的折中范式。",
    "benefit": "随着参数规模推升至 1750 亿，GPT-3 的少样本表现大幅拉开零样本与单样本：闭卷 TriviaQA 达到 71.2%，胜过当时微调版模型，在翻译、算术与词义消歧上同样显著跃升。它催生了提示词工程，让单一通用云端接口承接千差万别的业务任务成为现实。",
    "cost": "每次请求都要重复塞入示范样本，既挤占宝贵的上下文窗口，又按调用次数持续放大预填充算力与接口费用；模型输出对示例挑选、排列顺序乃至标签分布高度敏感；且在复杂自然语言推理与阅读理解等基准上，GPT-3 少样本仍落后于专门微调的双向模型。",
    "note": "少样本上下文学习不是“即时微调”，也不会让模型永久学会新知识：权重自始至终没有更新，一旦会话结束，下一次调用仍须重新附带示例。而且后续研究表明，示例带来的提升往往主要在于对齐输出格式、约束标签空间并激活预训练已有能力，未必真正向模型灌输了全新事实。"
  },
  {
    "id": "t5",
    "title": "人类反馈强化学习",
    "type": "alignment",
    "year": 2022,
    "month": 1,
    "summary": "结合人工示范微调、人类偏好排序奖励模型与强化学习优化，让预训练语言模型从单纯续写转向安全且遵循用户指令。",
    "source": "Ouyang 等,Training language models to follow instructions with human feedback(2022)",
    "modelIds": [
      "instructgpt",
      "gpt-3-5",
      "gpt-3-5-turbo",
      "gpt-4",
      "claude-1",
      "gemini-1-0-ultra",
      "gemma-1",
      "llama-2-70b",
      "llama-3-70b",
      "llama-3-1-405b",
      "qwen-1",
      "qwen1-5",
      "qwen2-5-max"
    ],
    "fullName": "Reinforcement Learning from Human Feedback (RLHF)",
    "what": "人类反馈强化学习（RLHF）是一套将人类主观偏好系统注入大语言模型的后训练对齐范式。它先收集人工编写的高质量示范回复与多候选回答偏好排序，把难以写成精确数学公式的“有用、诚实、无害”准则转化为可学习的标量奖励信号，再借强化学习微调生成策略，促使模型真正理解并遵循用户指令。",
    "how": "2022 年 InstructGPT 确立了经典三阶段流程：首先用标注员针对约 1.3 万条提示撰写的示范回复，对预训练底座开展监督微调；其次让模型为约 3.3 万条提示生成多份候选答案，由人工按优劣排序后训练出 60 亿参数标量奖励模型；最后在约 3.1 万条未标注提示上运行近端策略优化（PPO），在追求更高奖励得分的同时施加相对监督微调模型的散度约束，防止输出偏移失真，并辅以预训练梯度混合减缓通用能力回退。",
    "why": "海量网页上的下一词预测目标与用户真实诉求天然错位：未经对齐的预训练底座常会机械重复提问、编造看似合理的虚构事实，甚至顺着上下文吐出有毒或带偏见的言论。仅靠监督微调既难以表达“哪份回答更稳妥清晰”的细腻排序偏好，也难以有效抑制隐蔽幻觉与拒答失当。",
    "benefit": "人工盲测显示，经人类偏好强化学习对齐的 13 亿参数版本击败了百倍体量的 1750 亿预训练底座；同规模对齐版在 85% 评测提示上获胜，闭域任务幻觉率由 41% 降至 21%，回答真实性与指令遵循显著改善，奠定了现代对话后训练的工程基石。",
    "cost": "高质量人工示范与偏好排序耗资巨大且易掺入标注者偏见；标准 PPO 训练需同时在显存里维护策略、参考、奖励与价值四套大模型，调参脆弱且吞吐低；策略还可能钻奖励模型漏洞（奖励投机），滋生过度冗长、迎合讨好或通用基准掉点等“对齐税”问题。",
    "note": "RLHF 不会给模型注入海量新知识，底座有多强仍主要取决于预训练；它的核心作用是塑形交互风格、规范指令遵循并划定安全边界。同时，RLHF 并不等同于 PPO——后来流行的 DPO、GRPO 等方法省去了独立奖励或价值网络，但仍服务于同一套人类偏好对齐目标。"
  },
  {
    "id": "t6",
    "title": "大规模弱监督语音训练",
    "type": "training",
    "year": 2022,
    "month": 9,
    "summary": "舍弃昂贵的实验室精标语料，改用数十万小时带噪声的互联网音频-文本对开展多任务端到端训练，大幅提升语音识别跨场景稳健性。",
    "source": "Radford 等,Robust Speech Recognition via Large-Scale Weak Supervision(2022)",
    "modelIds": [
      "whisper"
    ],
    "fullName": "Large-Scale Weakly Supervised Speech Training",
    "what": "大规模弱监督语音训练指依靠自动化筛选规则，从互联网大规模收集带噪声的音频与字幕配对，直接训练标准编码器-解码器模型同时掌握多语种语音转写、语音翻译与时间戳对齐。2022 年 Whisper 论文系统验证了这一技术路线：以海量数据覆盖与声学场景多样性，换取无须下游微调的真实环境泛化能力。",
    "how": "Whisper 将输入音频重采样至 16kHz 并切分为 30 秒片段，提取 80 通道对数梅尔频谱送入标准编码器-解码器网络（涵盖 3900 万至 15.5 亿参数）。团队借助自动化启发式规则滤除机翻字幕与语种错配样本，构建出 68 万小时多语种弱监督语料，不做繁复人工清洗。解码器通过前缀特殊控制词元，把语种识别、语音转写、英译与时间戳预测统一为单条序列生成任务，一次前向直接输出含标点与大小写的规范文本。",
    "why": "此前语音识别长期两头受限：全监督方案高度依赖千小时级洁净录音室语料，一旦遇上地方口音、背景杂音或跨领域专有名词便错字连篇；自监督音频编码器（如 wav2vec 2.0）虽能吸收海量无标注音频，却缺少预训练文本解码器，仍须按数据集逐一微调，极易过拟合到单一基准的录音风格。",
    "benefit": "Whisper 无需在目标数据集上微调，就在真实嘈杂环境与多口音评测中展现出接近人类水平的稳健度：跨 14 项公开基准的零样本平均词错率比微调版 wav2vec 2.0 降低约一半，且原生支持标点、大小写与跨语种直译，大幅降低了语音接入工程门槛。",
    "cost": "弱监督字幕天然夹杂错拼与格式噪声，自回归解码器在静音段或强干扰下容易陷入重复循环甚至凭空编造整句幻觉；68 万小时语料高度向英语倾斜，低资源小语种识别率落差明显；按 30 秒整段滑窗输入的设计也给超低延迟实时流式识别增加了额外适配负担。",
    "note": "Whisper 既不是无标签自监督模型，也不是靠精标棚录数据堆出来的“标准答案”模型，而是典型的弱监督产物。在 LibriSpeech 这类洁净单一基准上，专门微调的传统模型词错率仍可胜过 Whisper；它真正的优势在于开箱即用、跨口音跨噪声环境的零样本泛化表现。"
  },
  {
    "id": "t7",
    "title": "过程监督",
    "type": "alignment",
    "year": 2023,
    "month": 5,
    "summary": "对多步推理的中间步骤提供正确性反馈，并评判最终答案，以强化数学等严密推理任务的验证可靠性。",
    "source": "Lightman 等,Let's Verify Step by Step(2023)",
    "modelIds": [],
    "fullName": "Process Supervision (Process Reward Modeling)",
    "what": "过程监督（工程上常落地为过程奖励模型，简称 PRM）是一种细粒度的推理对齐与步骤验证范式。与只看最终结论是否命中的结果监督不同，过程监督要求对多步推演链条的每一个中间环节都给出正确、中性或错误的独立判别，从而精准揪出逻辑断层，引导模型产出严谨且可供人类核查的推理过程。",
    "how": "2023 年 OpenAI 发布 PRM800K 数据集，针对约 1.2 万道高难度数学竞赛题生成的 7.5 万条候选解答，由人工逐行标注约 80 万个中间步骤标签。为压缩高昂标注开销，团队引入主动学习机制，优先筛出模型高度自信但最终算错的“迷惑性错解”交由人工复核。推理测试阶段结合多路采样搜索：先为同题生成多条完整解答，再由过程奖励模型逐一评估每步正确概率并连乘汇总，按链条综合得分选出推演最稳妥的答案。",
    "why": "在多步数学与形式逻辑推导中，仅看最终数字的结果监督存在明显盲区：模型经常中间推错关键步骤却碰巧蒙对答案，结果监督会把这类“假阳性”推理误作正面样本强化；一旦整题答错，单一终值惩罚也说不清究竟错在哪一步，令验证筛选与策略优化都缺乏精准抓手。",
    "benefit": "在高难度 MATH 代表测试集上，过程奖励模型驱动的多路采样筛选解出 78.2% 的数学题，显著领先同规模结果奖励模型与多数投票方案；在微积分与竞赛数学等分布外理科考题上迁移也更稳健，同时大幅提升了推演步骤的可查验性。",
    "cost": "逐行人工核验中间推理步骤成本极高，且很难推广到没有清晰逻辑切分标准的开放领域；若将神经网络 PRM 直接接入大规模在线强化学习，策略模型极易摸清判别器偏好并钻漏洞（奖励投机），写出看似严谨、实则漏洞百出的伪推导来骗取高分。",
    "note": "过程监督不是后续大型推理模型 RL 训练的唯一答案。DeepSeek-R1 报告明确指出，神经网络 PRM 在大规模 RL 中易遇步骤切分难、算力贵与奖励投机，因而转向依赖客观终值核验的结果强化学习（RLVR）。过程监督的强项在于测试时验证筛选与合成步骤过滤。"
  },
  {
    "id": "t8",
    "title": "多模态输入",
    "type": "architecture",
    "year": 2023,
    "month": 3,
    "summary": "让大语言模型在同一上下文中同时接收图像与文本输入并输出文本，打破纯文本交互的视觉盲区。",
    "source": "OpenAI,GPT-4 Technical Report(2023)",
    "modelIds": [
      "gpt-4",
      "claude-3-haiku",
      "claude-3-sonnet",
      "claude-3-opus",
      "claude-3-5-sonnet",
      "claude-3-5-sonnet-202410",
      "claude-3-7-sonnet",
      "claude-haiku-4-5",
      "gemini-1-0-ultra",
      "gemini-1-0-pro",
      "llama-3-2-vision",
      "llama-4-maverick",
      "llama-4-scout",
      "muse-glimmer-30b",
      "alibaba-m6",
      "qwen-vl",
      "grok-1-5v",
      "grok-2"
    ],
    "sources": [
      "OpenAI,GPT-4 Technical Report(2023)",
      "Anthropic,Claude 3 模型卡(2024-03)"
    ],
    "fullName": "Multimodal Input (Vision-Language Understanding)",
    "what": "多模态输入指大语言模型突破纯文字交互边界，能够在同一个上下文窗口内同时接收交错排列的图像与文本输入，并融合视觉特征与语言语义生成高质量文本回答。2023 年 GPT-4 技术报告与 2024 年 Claude 3 系列先后将图文联合理解推向通用旗舰标配，使助手可以直接解读财报图表、界面截图、文档扫描件与手写公式。",
    "how": "闭源旗舰如 GPT-4 与 Claude 3 公开演示了图文交错输入与文本输出能力，但官方均未披露其内部视觉编码与跨模态融合架构。在 Qwen-VL、Llama 3.2 Vision 等已公开实现的视觉语言模型中，主流工程方案通常由预训练视觉编码器（如 ViT）提取图像块特征，经投影适配层、重采样器或跨注意力层映射到语言模型词向量空间，再经大规模图文对齐预训练与视觉指令微调，让语言主干直接对视觉词元施加注意力计算。",
    "why": "早期纯文本大语言模型面对财报表格、报错截图、科学示意图或现实世界照片完全“失明”。工程团队只能把光学字符识别、图像描述模型与规则解析器拼成串行管道，再把提取出的干瘪文字喂给语言模型，这会丢失版面排布与空间对应关系，上游识别误差也会逐步放大。",
    "benefit": "直接以像素和文字联合输入后，单模型即可完成文档问答、表格解析、前端截图转代码与带图理科解题。GPT-4 技术报告在 DocVQA、ChartQA 等视觉理解评测上取得大幅突破，随后 Claude 3 与开源视觉语言模型迅速让多模态感知成为通用助手的基础能力。",
    "cost": "高分辨率图像往往会切分成数百乃至上千个视觉词元，直接抬高预填充延迟、KV 缓存显存占用与接口计费；视觉幻觉依然频发，模型常在密集小字、精确计数或细微空间位置上出错，甚至绕过图像内容、单凭语言先验强行作答；高质量图文对齐标注也显著推高训练门槛。",
    "note": "支持多模态“输入”（图文进、纯文本出）并不等于原生端到端多模态，也不代表模型能直接吐出图像或语音。许多早期视觉大模型是在成熟文本底座上外挂视觉编码器与适配器拼装而成；而 GPT-4、Claude 3 等闭源型号从未公开内部融合细节，切勿默认所有带视觉输入的模型底层架构相同。"
  },
  {
    "id": "t9",
    "title": "原生多模态端到端",
    "type": "architecture",
    "year": 2024,
    "month": 5,
    "summary": "由同一个神经网络跨文本、视觉与音频联合开展端到端输入与输出处理，取代独立语音、视觉与文本模型串行拼接。",
    "source": "OpenAI,Hello GPT-4o(2024)",
    "modelIds": [
      "gpt-4o",
      "gemini-1-0-ultra",
      "gemini-1-0-pro",
      "gemini-1-0-nano",
      "gemini-1-5-pro",
      "gemini-1-5-flash",
      "gemini-2-0-flash",
      "gemini-2-0-flash-lite",
      "gemini-2-5-pro",
      "gemini-2-5-flash",
      "gemini-3-pro",
      "gemini-3-flash",
      "gemini-3-1-pro",
      "gemini-3-5-flash",
      "qwen2-5-omni-7b"
    ],
    "fullName": "Native End-to-End Multimodality",
    "what": "原生多模态端到端指放弃由独立专项模型串行接力的传统拼接方案，改为在统一表征空间内用同一个神经网络跨文本、视觉与音频联合开展端到端预训练，直接承担跨模态感知理解与原生输出生成。2024 年发布的 GPT-4o 连同谷歌 Gemini 模型系列及开源全模态模型，共同确立了新一代统一主干架构范式。",
    "how": "过去语音对话须依次经过语音转文字（如 Whisper）、纯文本大模型推理与文字转语音（TTS）三段管道。原生端到端方案则将音频帧、图像块与文本词元通过前端编码或离散词元化送入同一骨干网络，在内部注意力层中直接交互并联合产出文本或语音表征。OpenAI 披露 GPT-4o 跨文本、视觉与音频端到端训练同一网络，但未公开具体内部结构与词元化方案；开源代表如 Qwen2.5-Omni 则公开采用统一的“思考者-发声者”端到端流式协同设计。",
    "why": "传统“语音识别加语言模型加语音合成”三级串行管道存在两道突出瓶颈：一是串行环节过长导致人机对话明显迟钝，官方披露旧版语音模式在 GPT-3.5 与 GPT-4 下平均响应延迟分别高达 2.8 秒和 5.4 秒；二是中间环节强制降维为纯文字，丢失了说话人的语气情绪、笑声停顿与环境背景声线索。",
    "benefit": "GPT-4o 将语音响应延迟压低至最快 232 毫秒、平均约 320 毫秒，逼近人类自然交谈的反应节拍；同一网络既能直接听懂语气情绪与环境声响，也能按需切换语调、节奏乃至歌声，支持随时打断与实时音视频协同，重塑了人机语音交互体验。",
    "cost": "多模态联合训练极难调平各模态损失权重，图像与音频梯度可能挤占语言容量，造成纯文本推理退化（模态干扰）；高质量对齐的音视频对话数据远比纯文本稀缺；实时流式音视频服务对低延迟推理算力、带宽以及语音伪造安全护栏也提出更严苛要求。",
    "note": "“原生端到端”并不代表系统里完全没有前端声学编码器、视觉切块层或后端声码器——连续波形与像素仍需转换为张量或离散音频词元。真正的分水岭在于跨模态理解与生成是否发生在同一个联合训练主干内，还是先降维成纯文本再交由彼此独立的黑盒模型接力。"
  },
  {
    "id": "t10",
    "title": "强化学习思维链",
    "type": "inference",
    "year": 2024,
    "month": 9,
    "summary": "通过大规模强化学习训练模型在正式作答前展开长思维链推演，并允许在推理阶段追加算力以换取更强的复杂解题能力。",
    "source": "OpenAI,Learning to reason with LLMs(2024)",
    "modelIds": [
      "o1-preview",
      "o1",
      "o3-mini",
      "o3",
      "o4-mini",
      "gpt-oss-120b",
      "gpt-oss-20b",
      "gpt-5",
      "deepseek-r1",
      "o1-mini",
      "o3-pro",
      "gpt-5-1",
      "gpt-5-2",
      "gpt-5-4",
      "gpt-6-astra",
      "claude-3-7-sonnet",
      "claude-opus-4",
      "claude-sonnet-4",
      "claude-opus-4-1",
      "claude-sonnet-4-5",
      "claude-opus-4-5",
      "claude-opus-4-6",
      "claude-sonnet-4-6",
      "claude-opus-5",
      "claude-opus-5-5",
      "claude-sonnet-5-5",
      "gemini-2-0-flash-thinking",
      "gemini-2-5-pro",
      "gemini-2-5-flash",
      "gemini-3-pro",
      "gemini-3-1-pro",
      "deepseek-r1-distill",
      "deepseek-r1-0528",
      "qwq-32b-preview",
      "qwq-32b",
      "qwen3-235b-thinking",
      "grok-3",
      "grok-3-mini",
      "grok-4",
      "grok-code-fast-1",
      "grok-4-fast",
      "grok-4-1",
      "grok-4-20"
    ],
    "sources": [
      "OpenAI,Learning to reason with LLMs(2024)",
      "DeepSeek-R1 技术报告 arxiv.org/abs/2501.12948"
    ],
    "fullName": "RL-Trained Chain-of-Thought (Test-Time Reasoning)",
    "what": "强化学习思维链指借助大规模强化学习训练，引导大语言模型在给出最终答复前自主展开一条长度可动态伸缩的内部推演链条，把复杂问题分解、试错、回溯与自我验算内化为模型原生推理习惯。2024 年 OpenAI 凭 o1 系列率先开辟该技术范式，2025 年初 DeepSeek-R1 则以开放权重与技术报告将其核心路线完整推向开源生态。",
    "how": "与人工手写步骤的监督微调不同，该范式以数学答案比对、代码单测通过率等客观可验证结果作为奖励，让模型在大规模强化学习试错中自发演化出拆解、验算、回溯与纠错等长思考策略。OpenAI 在 o1 中未公开具体算法且对外隐藏原始思维链；DeepSeek-R1 则完整公开采用 GRPO 与可验证奖励（RLVR），证实零冷启动也能涌现反思行为，配合少量冷启动微调与多阶段强化学习即可兼得高分与清晰可读性。",
    "why": "单纯放大预训练规模正面临高质量人类公开文本逼近上限与投入回报走低的双重约束；与此同时，常规对话模型习惯按“直觉快答”一次吐出结论，缺乏容错与反复验算余地，一旦面对竞赛数学、复杂算法编程或多约束逻辑规划，只要起手走偏便会一路错到底，难以自我挽回。",
    "benefit": "该范式开辟了推理时算力缩放的新增长曲线：思考预算越充裕，高难度推理题胜率越高。官方技术报告显示 o1 在竞赛数学基准由 13.4% 跃至 83.3%，开源的 DeepSeek-R1 复现同级解题水平，并验证长链推理能力可有效蒸馏迁移至中小尺寸稠密模型。",
    "cost": "冗长思考链大幅拉升输出词元数、首答延迟与调用费用，面对简单常识题还常出现反复打转的“过度思考”；可验证奖励目前高度依赖数学与代码等有明确标准答案的领域，向开放写作、商业研判迁移难度仍高；隐藏或冗长思维链也带来新的安全监测挑战。",
    "note": "强化学习思维链不同于在提示词里写一句“请一步步思考”，也不等于拿人类解题过程做监督微调。提示词触发的思维链权重固定，出错后很难自行掉头；强化学习则让模型在试错奖惩中练出搜索式验算与回溯。但思考更长也不保证零幻觉，模型仍可能在推理链内部把错误前提自圆其说。"
  },
  {
    "id": "t11",
    "title": "审慎对齐",
    "type": "alignment",
    "year": 2024,
    "month": 12,
    "summary": "在推理模型回答前直接引导其回忆并援引明确的安全规范开展推演，用测试时推理能力同步提升抗攻击性与拒答精准度。",
    "source": "Guan 等,Deliberative Alignment: Reasoning Enables Safer Language Models(2024)",
    "modelIds": [
      "o1",
      "o3-mini",
      "o3",
      "o3-pro"
    ],
    "fullName": "Deliberative Alignment",
    "what": "审慎对齐是 OpenAI 于 2024 年 12 月面向推理模型提出的安全对齐方法，已实际落地应用于 o1 与 o3 系列。它不再仅靠海量人工示范让模型隐式揣摩安全红线，而是把明文撰写的安全策略直接纳入训练流程，使模型面对敏感或棘手请求时，先在内部思维链中主动检索并逐条推演安全规范，再决定妥当回应或拒绝。",
    "how": "训练分为两个紧密衔接的阶段：在监督微调阶段，团队先将完整安全规范与提示词一起喂给模型，合成带有规范分析的（提示、思维链、回复）高质量轨迹，随后在正式微调时把输入里的安全规范原文删去，迫使模型学会在无外挂规则的情况下自主回忆并援引条款；在强化学习阶段，则由持有明文安全规范的裁判模型给输出打分，持续奖励严守规则且恰当回应的策略，无需额外收集大规模人工安全标注样本。",
    "why": "传统 RLHF 与红队微调依赖庞大的人工安全示范库来隐式塑造边界，面对花样翻新的越狱话术、角色扮演包装或双刃剑学术提问时往往顾此失彼：要么被绕过防线吐出高危内容（漏拒），要么一见敏感关键词就不分青红皂白一律拦截（过度拒答），每次修订政策还得重标大批数据。",
    "benefit": "OpenAI 在 o1 系列上的评测表明，审慎对齐同步外推了安全性与可用性的帕累托前沿：既显著增强了抵御分布外越狱攻击的稳健度，又大幅压低了对良性敏感问题的误杀拒答率；且策略更新时只需修订规范文本并重跑合成与强化学习，大幅减轻人工标注负担。",
    "cost": "在思维链中额外检索并推演安全条款会消耗更多推理词元与响应时间；对齐上限高度受制于书面安全规范本身是否清晰自洽，模糊或冲突的条文会直接引发模型判断摇摆；同时还须警惕思维链“不忠实”风险——表面规范引述头头是道，最终输出却仍暗藏偏离。",
    "note": "审慎对齐绝不是在推理时把一整份安全手册硬塞进系统提示词里——相反，论文在微调时会专门剥离输入中的规则文本，确保模型把规范真正内化进参数并在思考链里主动调用。它也不是一劳永逸的绝对防线，仍须配合外部内容分类器、持续红队测试与系统级隔离共同落地。"
  },
  {
    "id": "moe",
    "title": "混合专家 MoE",
    "en": "Mixture of Experts (DeepSeekMoE / LatentMoE / DualPipe)",
    "type": "architecture",
    "year": 2017,
    "month": 1,
    "summary": "将前馈层拆分为大量细粒度路由专家与共享专家，每词元仅激活极少数专家，借无辅助损失动态偏置与大 EP 流水线解耦模型总容量与单步算力。",
    "source": "Shazeer 等, Outrageously Large Neural Networks (2017); DeepSeek-V3 Technical Report (2024-12)",
    "modelIds": [
      "gpt-oss-120b",
      "gpt-oss-20b",
      "deepseek-v2",
      "deepseek-v3",
      "deepseek-r1",
      "gemma-4-26b-a4b",
      "llama-4-maverick",
      "muse-spark-open-816b",
      "qwen3-30b-a3b",
      "qwen3-235b-a22b",
      "qwen3-coder-flash",
      "grok-2-5-270b",
      "deepseek-v3-2",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "deepseek-v4-1-flash",
      "switch-transformer",
      "gemini-1-5-pro",
      "llama-4-scout",
      "deepseek-moe-16b",
      "deepseek-coder-v2",
      "deepseek-v2-5",
      "deepseek-v3-0324",
      "deepseek-r1-0528",
      "deepseek-v3-1",
      "alibaba-m6",
      "qwen1-5",
      "qwen2-5-max",
      "qwen3-235b-thinking",
      "qwen3-coder-480b",
      "qwen3-next-80b",
      "qwen3-5-397b",
      "qwen3-6-35b-a3b",
      "qwen3-8-flash-next",
      "grok-1",
      "grok-1-open"
    ],
    "fullName": "Mixture of Experts (Sparsely-Gated MoE & DeepSeekMoE)",
    "formula": "y_t = u_t + ∑_{i=1}^{N_s} FFN_i^{(s)}(u_t) + ∑_{i∈I_t} g_{i,t} FFN_i^{(r)}(u_t);   s_{i,t} = Sigmoid(u_t^T e_i);   I_t = TopK(s_{i,t} + b_i, K_r);   b_i ← b_i + γ · sign(c̄ − c_i)",
    "formulaNote": "DeepSeek-V3 无辅助损失路由方程：选择专家看 s_{i,t} + b_i，加权聚合仅用归一化后的纯亲和度 g_{i,t} = s_{i,t} / ∑_{j∈I_t} s_{j,t}；动态偏置 b_i 仅按每批负载误差 c̄ − c_i 在线微调，不产生干扰语言建模主梯度的辅助损失项。",
    "what": "稀疏混合专家（MoE）将 Transformer 的稠密前馈层（FFN）拆分为数十乃至数百个细粒度专家子网，并由轻量路由器按词元动态激活其中 Top-K 个专家。现代演进已从早期粗粒度 8 选 2（Mixtral，组合空间仅 28）迈入细粒度高稀疏时代：DeepSeek-V3 采用 256 选 8 + 1 个共享专家（组合空间 C(256,8) ≈ 4.09 × 10^{14}），Qwen3 MoE 采用 128 选 8 全局均衡路由，Qwen3-Next 更推至 512 选 10 + 1 共享专家，而 LatentMoE 进一步先将隐状态压缩至低维潜空间再分发专家以削减跨机通信带宽。",
    "how": "路由器为输入隐状态 u_t 计算与各专家质心 e_i 的亲和度：DeepSeek-V3 改用独立 Sigmoid 门控 s_{i,t} = Sigmoid(u_t^T e_i) 取代 Softmax 零和竞争，并引入无辅助损失动态偏置 b_i——选人阶段取 TopK(s_{i,t} + b_i, K_r)，权重合成仍用纯 s_{i,t} 归一化，每步依据各专家实际负载 c_i 与期望均值 c̄ 的差值更新 b_i ← b_i + γ · sign(c̄ − c_i)（兼配极小序列级均衡项防单句坍塌）。系统侧通过节点限流路由（Node-Limited Routing，每 token 最多发往 M=4 个节点）与 DualPipe 双向流水线并行，在大规模专家并行（EP）下将跨节点 All-to-All 分发/汇聚通信与 GEMM 计算完全重叠，显著压低空泡。",
    "why": "单纯堆叠稠密模型参数会让每步前向与训练 FLOPs 同步暴涨，迅速撞上算力与延迟限制；而传统 MoE 依赖较大的辅助负载均衡损失（α_{aux} · L_{aux}）压制路由坍塌，会在梯度层面与语言建模交叉熵直接拉扯导致质量掉点，同时细粒度跨机 EP 极易被 All-to-All 通信拖垮吞吐。",
    "benefit": "MoE 解耦了「知识容量」与「单步推理 FLOPs」：DeepSeek-V3 以 671B 总参、仅 37B 激活参量（~5.5% 激活比）在 2,048 张 H800 上以约 2.788M GPU 小时完成预训练，质量追平同代稠密旗舰；Qwen3-235B-A22B 与 Qwen3-30B-A3B 则以不到 10% 的激活参数量在开源代码与推理榜单实现极高性价比；LatentMoE 进一步通过低维投影把专家分发通信与权重读取压低数倍。",
    "cost": "静态显存必须装下全部总参数权重（而非仅激活参数），单机中小集群部署门槛显著高于同激活量稠密模型；大 EP 集群高度依赖高带宽 RDMA/NVLink 互联与热点专家动态冗余（EPLB）；小批量 Decode 时路由分散导致单专家 GEMM 算术强度偏低，对批处理调度与内核融合提出苛刻要求。",
    "sources": [
      "Shazeer 等, Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer (ICLR 2017)",
      "Fedus 等, Switch Transformers: Scaling to Trillion Parameter Models (JMLR 2022)",
      "DeepSeek-V2 Technical Report §2.2 DeepSeekMoE (arxiv.org/abs/2405.04434)",
      "DeepSeek-V3 Technical Report §2.1.2 Auxiliary-Loss-Free Load Balancing & §3.1 DualPipe (arxiv.org/abs/2412.19437)",
      "Qwen Team, Qwen3 Technical Report (2025-04) & NVIDIA Nemotron / LatentMoE Architecture Notes (2025–2026)"
    ],
    "relatedTech": [
      "mla",
      "fp8",
      "mtp",
      "serving-systems",
      "modern-norm-ffn"
    ],
    "pitfall": "切勿混淆「总参数」与「激活参数」：部署 DeepSeek-V3 必须容纳全部 671B 权重显存（FP8 下仍超 670 GB，不含 KV 缓存），37B 激活参数决定的是单步计算量与单步权重读取下限，而非整机显存占用；此外动态偏置 b_i 仅参与 Top-K 选人，绝不混入最终加权系数 g_{i,t}。",
    "note": "切勿混淆「总参数」与「激活参数」：部署 DeepSeek-V3 必须容纳全部 671B 权重显存（FP8 下仍超 670 GB，不含 KV 缓存），37B 激活参数决定的是单步计算量与单步权重读取下限，而非整机显存占用；此外动态偏置 b_i 仅参与 Top-K 选人，绝不混入最终加权系数 g_{i,t}。",
    "catalogRefs": [
      "X001"
    ]
  },
  {
    "id": "mla",
    "title": "MLA",
    "en": "Multi-head Latent Attention (MLA & FlashMLA)",
    "type": "attention",
    "year": 2024,
    "month": 5,
    "summary": "将 K/V 联合低秩压缩为 512 维潜向量并配 64 维共享解耦 RoPE（每层仅存 576 维），推理期借 K 侧矩阵吸收与 V 侧延迟分步投影规避解压与 3.73× 矩阵膨胀。",
    "source": "DeepSeek-V2 Technical Report §2.1 (2024-05); DeepSeek-V3 Technical Report (2024-12)",
    "modelIds": [
      "deepseek-v2",
      "deepseek-v3",
      "deepseek-r1",
      "deepseek-v3-2",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "deepseek-v4-1-flash",
      "deepseek-coder-v2",
      "deepseek-v2-5",
      "deepseek-v3-0324",
      "deepseek-r1-0528",
      "deepseek-v3-1"
    ],
    "fullName": "Multi-head Latent Attention (MLA)",
    "formula": "c_t^{KV} = W^{DKV} h_t ∈ ℝ^{512},   k_t^R = RoPE(W^{KR} h_t) ∈ ℝ^{64};   q̃_{m,i}^C = (W_i^{UK})^T q_{m,i}^C;   u_{m,i} = ∑_n α_{m,n,i} c_n^{KV};   y_m = ∑_i W_i^O (W_i^{UV} u_{m,i})",
    "formulaNote": "单 token 每层只缓存 512 + 64 = 576 维潜向量与位置键；Decode 阶段 K 侧把 W_i^{UK} 吸收到查询向量免解压，V 侧先在 512 维潜空间加权求和 u_{m,i} 再顺序乘 W_i^{UV} 与 W_i^O，避免预乘 W_i^O W_i^{UV} 造成 3.73× 权重膨胀。",
    "what": "多头潜在注意力（MLA）通过低秩联合键值压缩与解耦旋转位置编码（Decoupled RoPE），在保留全部 128 个查询头表达力的同时，将每层每 token 须持久缓存的 KV 维度压降至 512 + 64 = 576 维，是 DeepSeek-V2/V3/R1 及后续 V3.2 稀疏注意力架构的核心内存引擎。",
    "how": "训练与 Prefill 阶段，输入 h_t 经下投影得到联合潜向量 c_t^{KV} ∈ ℝ^{512}，再经各头上投影 W_i^{UK}、W_i^{UV} 展开为 128 头内容键/值；由于标准 RoPE 旋转矩阵 R_m 与 W_i^{UK} 不可交换会破坏矩阵吸收，MLA 专门解耦出一条全头共享的 64 维位置键 k_t^R = RoPE(W^{KR} h_t) 与各头位置查询 q_{t,i}^R 拼接算点积。进入访存受限的 Decode 阶段，系统采取双路代数优化：① K 侧将 (W_i^{UK})^T 吸收进查询 q̃_{m,i}^C，直接与缓存的 c_n^{KV} 做 512 维内积，省去恢复历史 K 矩阵；② V 侧延迟分步投影——先用注意力权重 α_{m,n,i} 在 512 维潜空间汇聚得 u_{m,i}，再依次乘 W_i^{UV}（128×512→128×128）与 W_i^O（16384→7168），切忌把 W_i^O W_i^{UV} 离线合并成超大稠密矩阵（会导致单层投影参数与访存暴涨 3.73×）。工程上配合 Hopper 专用 FlashMLA 融合分页内核，并在 DeepSeek-V3.2 中进一步叠加 DSA 闪电索引器，将长窗计算压至 O(L·k)。",
    "why": "长上下文与高并发在线服务中，KV 缓存随序列长度 S 与并发批大小 B 双重线性暴涨：以 61 层、128 头、d_h = 128 的标准 MHA 为例，BF16 下单 token 需约 3.81 MiB，128K 满窗单请求便高达 ~488 GiB；即便采用 GQA 强行削减 KV 头数，也会以损失多头表征多样性为代价。",
    "benefit": "DeepSeek-V3（61 层 BF16）单 token 全层仅需 61 × 576 × 2 ≈ 70.3 KiB，128K 满窗单请求 KV 缓存由 488 GiB 暴降至约 8.58 GiB（压缩 ~93.3%–98.2%）；在 FP8 KV 量化与 FlashMLA 加持下，单机 8×H800 可轻松承接超高并发批处理，同时基准精度优于同规模 GQA。",
    "cost": "Prefill（未吸收路径）与 Decode（矩阵吸收路径）需维护两套计算内核与调度逻辑；潜空间维度 d_c=512 在吸收后仍需与所有 128 头交互，Decode 单步注意力算力相对 GQA 略升但正好被高算术强度隐藏；对 KV Cache 量化与推理框架适配门槛显著高于标准 GQA。",
    "sources": [
      "DeepSeek-V2 Technical Report §2.1 Multi-Head Latent Attention (arxiv.org/abs/2405.04434)",
      "DeepSeek-V3 Technical Report §2.1.1 Basic Architecture (arxiv.org/abs/2412.19437)",
      "DeepSeek Open Source Week, FlashMLA: Efficient MLA Decoding Kernels for Hopper GPUs (2025-02)",
      "DeepSeek-V3.2-Exp Technical Report: DeepSeek Sparse Attention over MLA (2025-09)"
    ],
    "relatedTech": [
      "gqa",
      "rope",
      "sparse-attention",
      "flash-attention",
      "serving-systems",
      "long-context"
    ],
    "pitfall": "第一，MLA 压缩的是在线推理的 KV 缓存显存，绝不减少 671B 静态模型权重占用；第二，矩阵吸收在 K 侧可直接合并到查询，但在 V 侧若把 W_i^O 与 W_i^{UV} 强行融合成一个 [128×512, 7168] 大矩阵，单层参数与 Decode 带宽反而会膨胀 3.73×，正确做法是先算 512 维加权和 u_{m,i} 再按顺序分步乘 W_i^{UV} 与 W_i^O。",
    "note": "第一，MLA 压缩的是在线推理的 KV 缓存显存，绝不减少 671B 静态模型权重占用；第二，矩阵吸收在 K 侧可直接合并到查询，但在 V 侧若把 W_i^O 与 W_i^{UV} 强行融合成一个 [128×512, 7168] 大矩阵，单层参数与 Decode 带宽反而会膨胀 3.73×，正确做法是先算 512 维加权和 u_{m,i} 再按顺序分步乘 W_i^{UV} 与 W_i^O。"
  },
  {
    "id": "gqa",
    "title": "GQA",
    "en": "Grouped Query Attention",
    "type": "attention",
    "year": 2023,
    "month": 5,
    "summary": "将 n_q 个查询头均匀分为 n_{kv} 组共享键值头，按 n_{kv} / n_q 精准压缩 KV 缓存并成倍抬升解码算术强度，成为 Llama、Qwen、Gemma 等开源主干的默认注意力机制。",
    "source": "Ainslie 等, GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints (Google, 2023)",
    "modelIds": [
      "gemma-3-27b",
      "gemma-4-31b",
      "gemma-4-26b-a4b",
      "gemma-4-12b",
      "gemma-4-e4b",
      "llama-3-8b",
      "llama-3-2-1b",
      "llama-3-2-3b",
      "llama-4-maverick",
      "muse-glimmer-30b",
      "muse-spark-open-816b",
      "qwen3-0-6b",
      "qwen3-4b",
      "qwen3-8b",
      "qwen3-32b",
      "qwen3-30b-a3b",
      "qwen3-235b-a22b",
      "qwen3-coder-flash",
      "qwen3-next-80b",
      "qwen3-5-397b",
      "qwen3-6-35b-a3b",
      "qwen3-6-27b",
      "qwen3-8-27b",
      "grok-2-5-270b",
      "gemma-2-27b",
      "llama-2-70b",
      "code-llama",
      "llama-3-70b",
      "llama-3-1-405b",
      "llama-3-2-vision",
      "llama-3-3-70b",
      "llama-4-scout",
      "deepseek-coder",
      "deepseek-llm-67b",
      "deepseek-r1-distill",
      "qwen1-5",
      "qwen2-72b",
      "qwen2-5-72b",
      "qwen2-5-coder",
      "qwq-32b-preview",
      "qwq-32b",
      "qwen2-5-omni-7b",
      "qwen3-235b-thinking",
      "qwen3-coder-480b",
      "grok-1",
      "grok-1-open"
    ],
    "fullName": "Grouped Query Attention (GQA)",
    "formula": "KV_{GQA} / KV_{MHA} = n_{kv} / n_q = 1 / g;   Bytes_{KV/tok} = 2 · L · n_{kv} · d_h · b;   AI_{attn}^{decode} ≈ g   (70B BF16: 2 × 80 × 8 × 128 × 2 = 320 KiB/tok)",
    "formulaNote": "L 为层数、n_q 为查询头数、n_{kv} 为键值头数、d_h 为头维、b 为字节宽（BF16=2，FP8=1）。以 Llama 3 70B（L=80, n_q=64, n_{kv}=8, d_h=128, BF16）为例，单 token KV 为 320 KiB/tok，较同规模 MHA（2,560 KiB/tok）精准压缩 8×。",
    "what": "分组查询注意力（GQA）在标准多头注意力（MHA，n_{kv} = n_q）与多查询注意力（MQA，n_{kv} = 1）之间取得工程最优折中：把 n_q 个查询头均匀划分为 n_{kv} 组，每组 g = n_q / n_{kv} 个查询头共享同一对 K/V 投影与历史缓存。",
    "how": "前向推理时，W_K 与 W_V 的输出宽度由 n_q · d_h 收缩为 n_{kv} · d_h；计算注意力分数前，每个 KV 头逻辑广播（不物理拷贝显存）给同组 g 个查询头复用。数值算例：Llama 3 70B 采用 L=80 层、n_q=64、n_{kv}=8（g=8）、d_h=128，BF16 下单 token KV 缓存为 2 × 80 × 8 × 128 × 2 = 327,680 Bytes = 320 KiB/tok，128K 满窗单请求仅占 40 GiB（同配置 MHA 高达 320 GiB）；若进一步对 KV Cache 实施 FP8 量化则降至 160 KiB/tok。此外在张量并行（TP）部署中，常选择 TP 度数整除 n_{kv}（如 TP=8 对应 n_{kv}=8），确保每张 GPU 独占完整 KV 头而不必跨卡重复缓存。",
    "why": "解码阶段属于极度显存带宽受限（Memory-Bound）算子：标准 MHA 每读入一对历史 K/V 向量只服务 1 个查询头（算术强度近似 1 FLOP/Byte 级别），大量时间耗在把巨型 KV 缓存从 HBM 搬进 SRAM；而极端压缩至单头的 MQA 又常在长文检索与多语言任务上触发质量滑坡与训练不稳定。",
    "benefit": "在几乎持平 MHA 预训练与推理精度的前提下，按 n_{kv} / n_q（典型 8:1 即 1/8）等比削减 KV 缓存显存与 HBM 读取带宽，并将 Decode 阶段注意力的理论算术强度提升 g 倍；且结构极简，可零阻力复用 FlashAttention、PagedAttention 与所有主流推理引擎。",
    "cost": "压缩上限不如 MLA（671B DeepSeek-V3 MLA 仅 ~70 KiB/tok，显著低于 70B GQA 的 320 KiB/tok）；当 g 过大（如退化至 16:1 或 MQA）时多头表达多样性下降；若集群并行度 TP > n_{kv}（如在 8 卡上跑仅 4 个 KV 头的模型），多卡间须复制 KV 缓存从而抵消部分显存节省。",
    "sources": [
      "Ainslie 等, GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints (EMNLP 2023)",
      "Touvron 等, Llama 2: Open Foundation and Fine-Tuned Chat Models §2.2 (Meta, 2023)",
      "Dubey 等, The Llama 3 Herd of Models (Meta, 2024-07)"
    ],
    "relatedTech": [
      "mla",
      "flash-attention",
      "swa",
      "transformer",
      "serving-systems"
    ],
    "pitfall": "GQA 与 MLA 的压缩机理完全不同：GQA 是在头数量维度直接削减 KV 头数（n_{kv} ≪ n_q），但单头维度不变；MLA 则保留完整头数，把 K/V 联合压缩到低秩潜空间并在解码时做矩阵吸收。另外算账时务必核对 KV 精度字节 b（BF16 为 2 字节、FP8 为 1 字节）及是否跨卡复制 KV 头。",
    "note": "GQA 与 MLA 的压缩机理完全不同：GQA 是在头数量维度直接削减 KV 头数（n_{kv} ≪ n_q），但单头维度不变；MLA 则保留完整头数，把 K/V 联合压缩到低秩潜空间并在解码时做矩阵吸收。另外算账时务必核对 KV 精度字节 b（BF16 为 2 字节、FP8 为 1 字节）及是否跨卡复制 KV 头。",
    "catalogRefs": [
      "L004",
      "L007"
    ]
  },
  {
    "id": "long-context",
    "title": "长上下文",
    "en": "Long Context Scaling & Engineering (YaRN / ABF / Attention Sink / Context Rot)",
    "type": "context",
    "year": 2023,
    "month": 7,
    "summary": "贯穿位置外推（ABF/YaRN）、显存与算力破壁（CP/MLA/NSA/DSA/混合线性）及长程信噪比治理（Attention Sink 与 Context Rot），将有效窗口从 4K 推升至 128K–10M。",
    "source": "Anthropic Claude 2 (2023-07); Peng 等, YaRN (ICLR 2024); DeepSeek NSA/DSA (2025)",
    "modelIds": [
      "claude-2",
      "gpt-4-turbo",
      "deepseek-v2",
      "deepseek-v3",
      "gpt-4-1",
      "gpt-5",
      "gpt-5-nano",
      "gpt-5-1",
      "gpt-5-2",
      "gpt-5-4",
      "gpt-6-astra",
      "claude-instant-1-2",
      "claude-2-1",
      "claude-3-haiku",
      "claude-3-sonnet",
      "claude-3-opus",
      "claude-3-5-sonnet",
      "claude-3-5-sonnet-202410",
      "claude-3-5-haiku",
      "claude-3-7-sonnet",
      "claude-opus-4",
      "claude-sonnet-4",
      "claude-sonnet-4-5",
      "claude-haiku-4-5",
      "claude-opus-4-6",
      "claude-sonnet-4-6",
      "claude-opus-5",
      "claude-opus-5-5",
      "claude-sonnet-5-5",
      "claude-haiku-5-5",
      "gemini-1-5-pro",
      "gemini-1-5-flash",
      "gemini-2-0-flash",
      "gemini-2-0-flash-thinking",
      "gemini-2-0-flash-lite",
      "gemma-3-27b",
      "gemini-2-5-pro",
      "gemini-2-5-flash",
      "gemini-2-5-flash-lite",
      "gemini-3-pro",
      "gemini-3-flash",
      "gemini-3-1-pro",
      "gemma-4-31b",
      "gemma-4-26b-a4b",
      "gemma-4-e2b",
      "gemma-4-e4b",
      "gemini-3-5-flash",
      "gemma-4-12b",
      "code-llama",
      "llama-3-1-405b",
      "llama-3-2-1b",
      "llama-3-2-3b",
      "llama-3-2-vision",
      "llama-3-3-70b",
      "llama-4-maverick",
      "llama-4-scout",
      "muse-glimmer-30b",
      "muse-spark-open-816b",
      "deepseek-coder-v2",
      "deepseek-v2-5",
      "deepseek-v3-1",
      "deepseek-v3-2",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "deepseek-v4-1-flash",
      "qwen2-72b",
      "qwen2-5-72b",
      "qwen2-5-coder",
      "qwq-32b",
      "qwen3-coder-flash",
      "qwen3-235b-thinking",
      "qwen3-coder-480b",
      "qwen3-next-80b",
      "qwen3-5-397b",
      "qwen3-6-35b-a3b",
      "qwen3-6-27b",
      "qwen3-8-27b",
      "qwen3-8-flash-next",
      "grok-1-5",
      "grok-1-5v",
      "grok-2",
      "grok-2-mini",
      "grok-3",
      "grok-4",
      "grok-2-5-270b",
      "grok-code-fast-1",
      "grok-4-fast",
      "grok-4-1",
      "grok-4-20"
    ],
    "fullName": "Long Context Scaling (>32K to 10M tokens)",
    "formula": "KV_{total} = 2 · L · n_{kv} · d_h · S · B · b;   FLOPs_{attn} ≈ 4 · L · S^2 · d_model;   √(1 / t_{YaRN}) = 0.1 · ln(s) + 1",
    "formulaNote": "窗口长度 S 扩张会同步引发注意力 O(S^2) 算力暴涨、KV Cache 线性膨胀与 Softmax 注意力熵增；YaRN 通过按频段插值并注入温度缩放因子 t_{YaRN}（倍率 s = L_{target} / L_{train}）修正长程分布，2025–2026 进一步借 NSA/DSA 与混合线性将算力压至 O(S·k) 或 O(S)。",
    "what": "长上下文工程指突破早期 2K–8K 词元上限，使大模型在 128K、1M 乃至 10M 词元窗口内同时保持可接受的首字延迟（TTFT）、可控显存占用与稳定的远距离信息提取和推理准确率。",
    "how": "完整长上下文技术栈沿三层协同演进：① 位置外推层：先借 ABF（Adjusted Base Frequency）将 RoPE 基底从 10^4 调大至 5×10^5–10^7 并在中期续训中渐进拉长序列（4K→32K→128K→1M），再以 YaRN 区分高低频波段实施分段插值并乘以注意力温度修正 √(1/t) = 0.1 ln(s) + 1 抵消长窗熵增，或采用 RoPE/NoPE 混合层消除远距相位失真；② 机理稳定层：揭示并利用 Attention Sink（首几个 token 充当 Softmax 归一化“泄洪槽”，支撑 StreamingLLM 与 Gated Attention 抑噪），同时在应用侧对抗 Context Rot（多轮工具日志与干扰文本堆积引发注意力稀释）；③ 2025–2026 稀疏与线性破壁层：超越纯稠密 Ring Attention / Context Parallelism，转向硬件对齐的原生稀疏注意力（NSA）、DeepSeek-V3.2 动态稀疏索引（DSA）、MoBA 块路由以及 3:1 混合线性注意力（Gated DeltaNet / KDA），直接打破 O(S^2) 与线性 KV 双重魔咒。",
    "why": "现实中的代码仓库级重构、完整财报与法务尽调、长程自主 Agent 工具轨迹动辄跨越十万至数百万词元；若强行截断或粗糙切片，模型会丢失跨文件定义、全局约束与早期决策前提，导致复杂工程任务频繁断裂。",
    "benefit": "超长有效窗口让整个中型代码库、多篇长论文或整段多小时视频流可一次装入上下文，配合前缀缓存（Prefix / Radix Caching）实现低成本多轮深度问答与跨文档推理，显著减少碎片化切块引发的召回盲区。",
    "cost": "稠密全局注意力在百万上下文下的 Prefill 计算与 TTFT 极高；名义窗口往往远大于「有效上下文长度」（Effective Context Length），随着噪声堆积必然出现 Lost in the Middle 与 Context Rot 退化；多卡序列并行（CP / Ring Attention）亦会引入显著通信与调度开销。",
    "sources": [
      "Anthropic Claude 2 (2023-07) & Google Gemini 1.5 Technical Report (2024-02)",
      "Xiong 等, Effective Long-Context Scaling of Foundation Models (ABF, 2023-09)",
      "Peng 等, YaRN: Efficient Context Window Extension of Large Language Models (ICLR 2024)",
      "Xiao 等, Efficient Streaming Language Models with Attention Sinks (ICLR 2024)",
      "Liu 等, Lost in the Middle (TACL 2024) & DeepSeek NSA / V3.2 DSA Technical Reports (2025)"
    ],
    "relatedTech": [
      "rope",
      "sparse-attention",
      "mla",
      "swa",
      "hybrid-linear",
      "rag-context-engineering"
    ],
    "pitfall": "「名义窗口 = 1M」绝不等于「有效推理窗口 = 1M」：单纯把 RoPE 频率插值拉长却缺少高质量长程合成数据续训，模型在远端大海捞针与多跳推理上仍会严重塌陷；且在多轮 Agent 场景中，不加治理地堆叠原始工具输出会触发 Context Rot，常需与前缀缓存、分层摘要及 RAG 协同使用。",
    "note": "「名义窗口 = 1M」绝不等于「有效推理窗口 = 1M」：单纯把 RoPE 频率插值拉长却缺少高质量长程合成数据续训，模型在远端大海捞针与多跳推理上仍会严重塌陷；且在多轮 Agent 场景中，不加治理地堆叠原始工具输出会触发 Context Rot，常需与前缀缓存、分层摘要及 RAG 协同使用。",
    "catalogRefs": [
      "Q009"
    ]
  },
  {
    "id": "constitutional-ai",
    "title": "Constitutional AI",
    "type": "alignment",
    "year": 2022,
    "month": 12,
    "summary": "用AI生成的\"宪法\"规则训练模型，让模型学会自我批评和修正，减少有害输出。",
    "source": "Bai等, Constitutional AI: Harmlessness from AI Feedback (Anthropic, 2022-12, arxiv.org/abs/2212.08073)",
    "modelIds": [
      "claude-1",
      "claude-instant-1-2",
      "claude-2-1",
      "claude-3-5-sonnet",
      "claude-opus-4",
      "claude-opus-4-1",
      "claude-opus-4-5",
      "claude-opus-4-6",
      "claude-opus-5"
    ],
    "fullName": "Constitutional AI",
    "what": "用AI生成的\"宪法\"规则训练模型，让模型学会自我批评和修正，减少有害输出。",
    "how": "两阶段：(1) 监督学习阶段——模型生成回答，AI评判员根据宪法规则指出问题，模型学习修正；(2) RL阶段——用AI偏好模型(基于宪法训练)做奖励，而不是人类标注。",
    "why": "人类反馈(RLHF)成本高、主观性强、标注者可能有偏见。用明确的宪法规则，让AI自己评判和学习，可以降低人类标注量，同时让价值观对齐更透明、可审计。",
    "benefit": "Anthropic报告：Claude 1在有害内容拒绝、价值观一致性上优于纯RLHF基线；人类标注量大幅减少。",
    "cost": "AI评判员本身需要训练和校准；宪法规则需要精心设计(规则冲突、覆盖不全都会出问题)；模型可能学会\"表面遵守规则\"而不是真正理解价值观。",
    "sources": [
      "Bai等, Constitutional AI: Harmlessness from AI Feedback (Anthropic, 2022-12, arxiv.org/abs/2212.08073)",
      "Anthropic Claude官方博客 Introducing Claude (2023-03)"
    ],
    "relatedTech": [
      "t5"
    ],
    "note": "Constitutional AI不是\"不用人类反馈\"。早期的宪法规则、评判员训练、最终验证都需要人类参与。它是\"用AI放大人类反馈\"，不是\"完全无人监督\"。"
  },
  {
    "id": "mtp",
    "title": "多词元预测 MTP",
    "type": "training",
    "year": 2024,
    "month": 12,
    "summary": "训练时让模型一次预测后续多个词元而非只预测下一个，加深监督信号；推理时可丢弃额外预测头。",
    "source": "DeepSeek-V3 Technical Report(2024-12):Multi-Token Prediction",
    "modelIds": [
      "deepseek-v3",
      "deepseek-r1",
      "qwen3-next-80b",
      "qwen3-8-27b",
      "qwen3-8-flash-next",
      "deepseek-v3-2",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "deepseek-v3-0324",
      "deepseek-r1-0528"
    ],
    "fullName": "Multi-Token Prediction",
    "what": "在主下一词预测头之外增加顺序的额外预测头，训练时同时预测第 2、第 3…个后续词元，推理时只保留主头。",
    "how": "DeepSeek-V3 用顺序式 MTP:每个深度保持完整因果链，第 k 个头的输入包含主头与前面头的隐藏状态；R1 在 V3-Base 上继承该结构，报告称 MTP 层约 14B 参数。",
    "why": "只监督下一个词元时，训练信号对长程规划偏稀疏；多词元目标让每个位置承担更多监督，提升数据效率与推理能力。",
    "benefit": "DeepSeek-V3 报告：MTP 作为训练目标提升基准表现，并可用于推测解码加速生成；R1 报告列出 14B MTP 层计入 685B 总参数。",
    "cost": "额外预测头增加训练显存与计算；推理若保留推测解码需额外调度，丢弃则训练收益仅体现在权重里。",
    "sources": [
      "DeepSeek-V3 Technical Report(2024-12):Multi-Token Prediction",
      "DeepSeek-R1 技术报告 arxiv.org/abs/2501.12948 §4.2:14B MTP 层"
    ],
    "relatedTech": [
      "moe"
    ],
    "note": "685B = 671B 主干 + 14B MTP 层。部署推理通常只加载主干，MTP 头是训练期结构；不要把 685B 当作推理必需权重量。"
  },
  {
    "id": "fp8",
    "title": "FP8 混合精度训练",
    "en": "FP8 Mixed Precision Training & Fine-Grained Quantization",
    "type": "training",
    "year": 2024,
    "month": 12,
    "summary": "以 1×128 激活瓦片与 128×128 权重分块在线缩放配合 Hopper WGMMA 周期性 FP32 累加提升，在几乎零掉点下把千亿模型算力翻倍、显存通信减半。",
    "source": "DeepSeek-V3 Technical Report §3.2 (2024-12); Micikevicius 等, FP8 Formats for Deep Learning (2022)",
    "modelIds": [
      "deepseek-v3",
      "deepseek-v3-0324",
      "deepseek-v3-1",
      "deepseek-v3-2",
      "deepseek-r1",
      "deepseek-r1-0528"
    ],
    "fullName": "FP8 Mixed Precision Training",
    "formula": "s_g = max(|X_g|) / Q_{max};   X_q = clip(round(X_g / s_g), −Q_{max}, Q_{max});   Y = ∑_{k=1}^{K/128} (s_k^A · s_k^W) · WGMMA_{FP8}(A_q^{(k)}, W_q^{(k)})",
    "formulaNote": "E4M3 最大有限值 Q_{max} = 448；激活按 1×128 瓦片取在线缩放因子 s_k^A、权重按 128×128 块取 s_k^W；每完成 128 维 K 步经 Hopper Tensor Core 做 FP8 WGMMA 后立即升至 CUDA Core 完整 FP32 寄存器累加，化解硬件内部 ~14-bit 尾数截断误差。",
    "what": "FP8 混合精度训练将前向与反向传播中的核心矩阵乘（Fprop、Dgrad、Wgrad）全面迁移至 8 位浮点格式（E4M3 / E5M2），同时以细粒度块缩放与高精度累加兜底数值稳健性，使 671B 级超大 MoE 得以直接端到端原生 FP8 预训练。",
    "how": "针对张量级粗缩放（Per-Tensor Scaling）遇激活异常值（Activation Outliers）即崩塌的顽疾，DeepSeek-V3 提出四项系统性工程突破：① 细粒度块缩放：前向激活与反向梯度按 1×128 瓦片（Tile-wise）、权重按 128×128 分块（Block-wise）实时在线计算最大幅值缩放因子，将局部异常值影响严密隔离在 128 元素内，免除延迟缩放（Delayed Scaling）的历史统计漂移；② 统一 E4M3：借细粒度隔离，连反向梯度也无需降格至尾数更窄的 E5M2，全程享用 3 位尾数精度；③ 绕过 Hopper WGMMA 硬件截断陷阱：NVIDIA H100/H800 Tensor Core 执行 FP8 WGMMA 时的内部累加器仅有约 14-bit 有效尾数精度（远低于 FP32 的 23-bit），长 K 维内积会产生 ~2% 级相对误差，因此每完成 N_c = 128 维（4 条 WGMMA 指令）便将部分和拷入 CUDA Core 以完整 FP32 累加；④ 敏感模块保留高精度：Embedding、LM Head、MoE 门控路由、归一化、注意力与主权重/优化器状态维持 BF16/FP32，并在 MoE All-to-All 分发前提前量化激活为 FP8 减半互联通信量。",
    "why": "千亿参数预训练在 BF16 精度下同时受制于 Tensor Core 峰值算力、激活显存占用与跨机通信带宽；而早期粗粒度 FP8 框架（如按整张量缩放）在大规模 MoE 与长程训练中极易因偶发异常值触发 Loss Spike 乃至发散。",
    "benefit": "在 NVIDIA Hopper 架构上 FP8 Tensor Core 理论算力为 BF16 的 2×，激活缓存与 EP All-to-All 通信量近乎腰斩；DeepSeek-V3 实测与 BF16 基线的相对训练 Loss 误差压在 0.25% 以内，成为 671B MoE 仅用 2,048 张 H800、约 557.6 万美元算力成本完成 14.8T token 预训练的核心支柱。",
    "cost": "必须编写深度定制的 FP8 GEMM 与周期性 CUDA Core 提升内核（DeepGEMM），工程复杂度陡增；若硬件缺少原生 FP8 Tensor Core（如 A100）则无法获得吞吐红利；极低比特（如 Blackwell NVFP4 / MXFP4）进一步要求更细的 1×16 微块缩放与随机舍入来防梯度偏差。",
    "sources": [
      "DeepSeek-V3 Technical Report §3.2 FP8 Mixed Precision Framework (arxiv.org/abs/2412.19437)",
      "Micikevicius 等, FP8 Formats for Deep Learning (NVIDIA / ARM / Intel, 2022)",
      "DeepSeek Open Source Week, DeepGEMM: Clean and Efficient FP8 GEMM Kernels (2025-02)"
    ],
    "relatedTech": [
      "moe",
      "serving-systems",
      "flash-attention",
      "modern-norm-ffn"
    ],
    "pitfall": "第一，FP8 原生训练（Training-Time Mixed Precision）与训练后权重量化（PTQ，如 AWQ/GPTQ）不是一回事——FP8 训练仍保留 FP32 主权重与优化器状态；第二，切勿忽视 Hopper WGMMA 硬件累加器的 14-bit 尾数上限，直接对数千维 K 做单次长累加而不做分段 FP32 提升，会导致大模型训练悄然发散。",
    "note": "第一，FP8 原生训练（Training-Time Mixed Precision）与训练后权重量化（PTQ，如 AWQ/GPTQ）不是一回事——FP8 训练仍保留 FP32 主权重与优化器状态；第二，切勿忽视 Hopper WGMMA 硬件累加器的 14-bit 尾数上限，直接对数千维 K 做单次长累加而不做分段 FP32 提升，会导致大模型训练悄然发散。"
  },
  {
    "id": "transformer",
    "title": "Transformer 架构",
    "type": "architecture",
    "year": 2017,
    "month": 6,
    "summary": "完全放弃循环与卷积结构，以多头自注意力与前馈网络并行建模序列依赖，成为所有现代大模型的共同地基。",
    "source": "Vaswani 等, Attention Is All You Need (Google, 2017-06)",
    "modelIds": [
      "gpt-1",
      "gpt-2",
      "bert",
      "t5",
      "roberta",
      "bart",
      "switch-transformer",
      "structbert",
      "lamda",
      "palm",
      "gemma-1",
      "alibaba-m6"
    ],
    "fullName": "Transformer (Self-Attention Architecture)",
    "what": "由多头自注意力（Multi-Head Self-Attention）、逐位置前馈网络、残差连接与归一化堆叠而成的序列建模架构。",
    "how": "每个词元同时与序列中所有允许可见的词元计算相关性权重并加权聚合，通过位置编码注入顺序信息，支持整段并行训练。",
    "why": "RNN/LSTM 必须按时间步串行推进，难以充分利用 GPU/TPU 并行算力，且长距离依赖容易梯度消失。",
    "benefit": "训练并行度大幅跃升，支持从亿级到万亿级参数的规模扩展；衍生出编码器（BERT）、编解码（T5）与仅解码器（GPT/Llama）三条主线。",
    "cost": "标准自注意力计算复杂度与序列长度呈 O(n²) 平方关系，KV 缓存随长度线性增长，催生了后续 GQA、MLA、滑窗与线性注意力等一系列改进。",
    "sources": [
      "Vaswani 等, Attention Is All You Need (Google Brain / Google Research, NeurIPS 2017)"
    ],
    "relatedTech": [
      "t1",
      "gqa",
      "mla",
      "swa"
    ],
    "note": "Transformer 不是单一型号，而是底层架构家族：BERT 用其编码器，T5/Whisper 用编码器-解码器，GPT/Claude/Gemini/Llama/Qwen/DeepSeek 主流语言主干则以解码器为主。"
  },
  {
    "id": "swa",
    "title": "滑动窗口与局部-全局注意力",
    "type": "attention",
    "year": 2020,
    "month": 4,
    "summary": "大多数层只关注邻近固定窗口内的词元，间隔插入少量全局注意力层负责远距离信息汇总，大幅压低长文显存。",
    "source": "Beltagy 等, Longformer (2020); Gemma 2/3/4 Technical Reports (Google, 2024–2026)",
    "modelIds": [
      "gemma-2-27b",
      "gemma-3-27b",
      "gemma-4-31b",
      "gpt-oss-120b",
      "deepseek-v4-1-flash",
      "gpt-oss-20b",
      "gemma-3-270m",
      "gemma-4-26b-a4b",
      "gemma-4-e2b",
      "gemma-4-e4b",
      "gemma-4-12b",
      "muse-glimmer-30b",
      "muse-spark-open-816b"
    ],
    "fullName": "Sliding Window & Local-Global Attention (SWA)",
    "what": "将全序列注意力限制在固定局部窗口 W 内（如 512、1024 或 4096 token），仅在每若干层保留一层全上下文全局注意力。",
    "how": "例如 Gemma 2 采用 1:1 交替，Gemma 3/4 采用 5:1 局部/全局交替，GPT-OSS 采用 1:1 交替；局部层 KV 缓存被严格封顶在窗口宽度 W 内不再随文长暴涨。",
    "why": "全层全局注意力的 KV 缓存和计算量在 128K–1M 长上下文下极为昂贵，而语言依赖大部分集中在近邻语境。",
    "benefit": "在几乎不损长文理解能力的前提下，将大部分层的 KV 缓存变为常数上限，显著降低长上下文推理显存与首字延迟。",
    "cost": "窗口过窄可能削弱跨段细粒度检索，需要精心调配局部：全局层比例、窗口大小与位置编码（如局部 RoPE + 全局 NoPE）。",
    "sources": [
      "Beltagy 等, Longformer: The Long-Document Transformer (2020)",
      "Gemma 2 / Gemma 3 / Gemma 4 Technical Reports (Google)",
      "OpenAI gpt-oss Model Card (2025)"
    ],
    "relatedTech": [
      "gqa",
      "long-context",
      "hybrid-linear"
    ],
    "note": "纯滑动窗口并不等于只能看窗口长度：堆叠多层后感受野逐层扩大，再配少量全局层即可覆写整段 128K–256K 上下文。"
  },
  {
    "id": "grpo",
    "title": "组相对策略优化 GRPO",
    "en": "Group Relative Policy Optimization (GRPO / DAPO / GSPO)",
    "type": "training",
    "year": 2024,
    "month": 2,
    "summary": "对同题并行采样一组回答并以组内标准化相对优势替代 Critic 价值网络，经 DAPO 非对称裁剪与 GSPO 序列级比率修正，成为开源推理模型大规模强化学习的主力算法。",
    "source": "Shao 等, DeepSeekMath (2024-02); DeepSeek-R1 (2025-01); DAPO & GSPO (2025)",
    "modelIds": [
      "deepseek-math-7b",
      "deepseek-v3",
      "deepseek-r1",
      "qwq-32b",
      "qwen3-235b-a22b",
      "deepseek-coder-v2",
      "deepseek-v3-0324",
      "deepseek-r1-0528",
      "deepseek-v3-2",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "qwen2-5-72b",
      "qwen3-235b-thinking",
      "qwen3-coder-480b"
    ],
    "fullName": "Group Relative Policy Optimization (GRPO / DAPO / GSPO)",
    "formula": "Â_i = (r_i − mean(r)) / (std(r) + ε);   J(θ) = 𝔼 [ (1 / G) ∑_{i=1}^{G} min(ρ_{i,t} Â_i, clip(ρ_{i,t}, 1−ε_{low}, 1+ε_{high}) Â_i) − β · D_{KL}(π_θ ∥ π_{ref}) ];   s_i^{GSPO}(θ) = (π_θ(o_i | q) / π_{old}(o_i | q))^{1 / |o_i|}",
    "formulaNote": "原版 GRPO 用组内相对得分 Â_i 省去 Critic 模型；DAPO 引入 Clip-Higher（ε_{high} = 0.28 > ε_{low} = 0.20）防熵坍缩并改为 token 级损失平均；GSPO 将重要性比率升级为序列级几何平均 s_i^{GSPO}(θ)，消除 MoE 路由抖动导致的 token 级梯度方差爆炸。",
    "what": "组相对策略优化（GRPO）是面向大语言模型大规模强化学习的无 Critic 策略梯度算法家族：它取消了与策略模型等体量的价值网络，改由同一提示并行生成的 G 条候选轨迹互相对照构造基线，并已演进出 DAPO、Dr. GRPO 与 GSPO 等工业级改进版本。",
    "how": "给定问题 q，先由旧策略 π_{old} 并行采样 G 条完整解答（典型 G=8–64），由规则验证器（数学判题器/代码单测）或奖励模型打分得 {r_1,…,r_G}，计算组相对优势 Â_i = (r_i − mean(r)) / (std(r) + ε) 并广播至该轨迹全部词元，借带裁剪的重要性采样目标更新策略。2025 年工程实践进一步攻克原版 GRPO 三个问题：① DAPO 提出 Clip-Higher（上界 ε_{high} 放宽至 0.28、下界保持 0.20）防止低概率关键推理词被提前截断引发熵坍缩，配合 Dynamic Sampling 实时剔除全对/全错的零梯度样本组，并将损失由样本均摊改为全局 token 级聚合以消除长答长度偏置；② Dr. GRPO 指出除以 std(r) 会放大极简/极难题权重，主张移除难度方差归一化；③ Qwen 团队提出 GSPO，将重要性采样由逐 token 比率改为长度归一化的序列级几何平均 s_i(θ) = (π_θ(o_i|q)/π_{old}(o_i|q))^{1/|o_i|}，使裁剪粒度与序列级奖励完全对齐，大幅稳住稀疏 MoE 模型的大规模 RL 训练。",
    "why": "经典 PPO 必须在显存中同时常驻策略、参考、奖励与价值四个百亿/千亿级模型，其中 Critic 价值网络既耗去近半显存与通信预算，又难以准确预测动辄数万 token 长思维链的中间状态价值。",
    "benefit": "省去 Critic 价值网络后显存与训练算力开销近乎腰斩；叠加可验证奖励（RLVR）与 DAPO/GSPO 稳定性修正后，成功支撑 DeepSeek-R1、QwQ-32B、Qwen3 等开放权重模型在竞赛数学、算法编程与科学推理上实现质的跃升。",
    "cost": "每步训练须针对同一提示执行 G 路长链在线 Rollout（长尾慢请求成为异步 RL Infra 吞吐瓶颈）；若组内全部样本得分相同（全对或全错），优势 Â_i 恒为 0 导致算力空转；不当的超长奖励塑形或过小熵预算仍可能诱发重复车轱辘话或语言混杂。",
    "sources": [
      "Shao 等, DeepSeekMath: Pushing the Limits of Mathematical Reasoning (2024-02, arxiv.org/abs/2402.03300)",
      "DeepSeek-R1 Technical Report (2025-01, arxiv.org/abs/2501.12948)",
      "Yu 等, DAPO: An Open-Source LLM Reinforcement Learning System at Scale (2025-03, arxiv.org/abs/2503.14476)",
      "Zheng 等, Group Sequence Policy Optimization (GSPO, Qwen Team, 2025-07, arxiv.org/abs/2507.18071)"
    ],
    "relatedTech": [
      "rlvr-posttrain",
      "t10",
      "t5",
      "hybrid-thinking"
    ],
    "pitfall": "第一，GRPO 本身是无 Critic 优化算法，既可搭配客观规则验证器（RLVR），也可搭配偏好奖励模型；第二，千万别忽视 MoE 模型直接套原版 token 级 GRPO 时的策略崩溃风险——前后两次前向的路由专家轻微漂移就会令 token 级重要性比率剧烈震荡，工程上常需 GSPO 序列级比率或路由回放（Routing Replay）兜底。",
    "note": "第一，GRPO 本身是无 Critic 优化算法，既可搭配客观规则验证器（RLVR），也可搭配偏好奖励模型；第二，千万别忽视 MoE 模型直接套原版 token 级 GRPO 时的策略崩溃风险——前后两次前向的路由专家轻微漂移就会令 token 级重要性比率剧烈震荡，工程上常需 GSPO 序列级比率或路由回放（Routing Replay）兜底。"
  },
  {
    "id": "hybrid-thinking",
    "title": "混合思考与可调预算",
    "type": "inference",
    "year": 2025,
    "month": 2,
    "summary": "在单一模型或统一接口内合并“快速直答”与“深度思维链”，允许用户按任务难度动态开关或限制思考长度。",
    "source": "Anthropic Claude 3.7 Sonnet (2025-02); Google Gemini 2.5 Flash (2025-04); Qwen3 (2025-04); OpenAI GPT-5 (2025-08)",
    "modelIds": [
      "claude-3-7-sonnet",
      "claude-opus-4",
      "claude-opus-4-6",
      "gemini-2-5-flash",
      "gemini-2-5-pro",
      "gemini-3-1-pro",
      "qwen3-235b-a22b",
      "gpt-5",
      "deepseek-v3-1",
      "grok-4-fast",
      "gpt-5-1",
      "gpt-5-2",
      "gpt-5-4",
      "gpt-6-astra",
      "claude-sonnet-4",
      "claude-opus-4-1",
      "claude-sonnet-4-5",
      "claude-haiku-4-5",
      "claude-opus-4-5",
      "claude-sonnet-4-6",
      "claude-opus-5",
      "claude-opus-5-5",
      "claude-sonnet-5-5",
      "gemini-2-5-flash-lite",
      "gemini-3-pro",
      "gemini-3-flash",
      "gemini-3-5-flash",
      "qwen3-32b",
      "qwen3-30b-a3b",
      "grok-3",
      "grok-3-mini",
      "grok-4-1",
      "grok-4-20"
    ],
    "fullName": "Hybrid Reasoning & Configurable Thinking Budget",
    "what": "打破“普通对话模型”与“专用推理模型”的割裂，让同一个模型既能零思考低延迟回复简单问题，也能在难题上展开长链思考。",
    "how": "不同厂商演化出多种控制面：Claude 3.7/4 的 extended thinking 预算与自适应思考、Gemini 2.5 Flash 的 thinking_budget 数值滑块、Qwen3 的 /think 模板开关、GPT-5 的实时路由与 effort 旋钮。",
    "why": "纯推理模型回答“今天星期几”也要多想几百 token，推高延迟与费用；开发者希望只维护一套模型接入，同时精准控制思考账单。",
    "benefit": "一套接口覆盖快慢两类场景，让推理时计算真正成为可预算、可计费、可关闭的工程旋钮。",
    "cost": "单权重兼顾双模式可能在极限难题上略逊于专职推理模型（如 Qwen3-2507 后续又把 Thinking 版拆出）；预算过低可能截断关键推理步骤。",
    "sources": [
      "Anthropic, Claude 3.7 Sonnet (2025-02)",
      "Google, Gemini 2.5 Technical Report (2025-06)",
      "Qwen Team, Qwen3 Technical Report (2025-04)",
      "OpenAI, Introducing GPT-5 (2025-08)"
    ],
    "relatedTech": [
      "t10",
      "grpo"
    ],
    "note": "“混合思考”既可能是单模型权重内通过提示/预算控制（如 Claude 3.7、Qwen3、DeepSeek-V3.1），也可能是系统层实时路由（如 GPT-5 产品形态），评估时须看清官方口径。"
  },
  {
    "id": "hybrid-linear",
    "title": "混合线性注意力",
    "en": "Hybrid Linear Attention & State-Space Models (Gated DeltaNet / KDA / Mamba-2)",
    "type": "architecture",
    "year": 2025,
    "month": 9,
    "summary": "以 Gated DeltaNet 递归状态更新或 Mamba-2 状态空间替换 75%–90% 的二次注意力层，借 3:1 混合节律兼得 O(1) 常数显存吞吐与全注意力精确召回。",
    "source": "Yang 等, Gated Delta Networks (ICLR 2025); Qwen3-Next (2025-09); Kimi Linear (2025-10)",
    "modelIds": [
      "qwen3-next-80b",
      "qwen3-5-397b",
      "qwen3-6-35b-a3b",
      "qwen3-6-27b",
      "qwen3-8-27b",
      "qwen3-8-flash-next"
    ],
    "fullName": "Hybrid Linear / State-Space Attention",
    "formula": "S_t = α_t S_{t-1} (I − β_t k_t k_t^T) + β_t v_t k_t^T   |   S_t = α_t S_{t-1} + v_t k_t^T;   o_t = S_t q_t",
    "formulaNote": "Gated DeltaNet 将指数遗忘门 α_t ∈ (0,1) 与 Delta 擦除写入项结合，单步仅维护恒定维度矩阵状态 S_t ∈ ℝ^{d_v×d_k}（右侧为经典衰减线性注意力形式）；在 3:1 混合主干中，线性层承担高吞吐状态推进，周期性全注意力层兜底精确跨距检索。",
    "what": "混合线性注意力将网络中约 75%–90% 的标准 O(N^2) 自注意力层替换为恒定状态大小的线性注意力（Gated DeltaNet / KDA / Lightning）或状态空间层（Mamba-2），仅每隔 3–7 层保留 1 层全注意力（门控 GQA 或 MLA），成为 2025–2026 年超长上下文开放权重架构的主流范式。",
    "how": "以 Qwen3-Next / Qwen3.5 / Qwen3.6 / Qwen3.8 广泛落地的 3:1 Gated DeltaNet + 门控 GQA 为例：在 3 个线性层中，输入经因果短卷积捕获局部 n-gram 后，按状态方程 S_t = α_t S_{t-1}(I − β_t k_t k_t^T) + β_t v_t k_t^T 递推更新固定大小矩阵记忆——α_t 负责全局指数遗忘释放旧槽位，Delta Rule 项先按当前键 k_t 定向擦除冲突旧值再写入新值 v_t，避免纯加法线性注意力的键值互相覆盖。训练期借助分块（Chunkwise）WY 并行化将递推改写为硬件友好的 Tensor Core GEMM，Prefill 与 Decode 均为 O(N) 计算与 O(1) 单步状态更新；每第 4 层插入 1 层标准门控 GQA（或如 Kimi Linear 的 3:1 KDA + MLA），直接访问无损历史 KV 以弥补固定矩阵的容量上限。",
    "why": "当上下文迈向 256K–1M token 时，纯 Transformer 即使启用 GQA 仍面临线性增长的巨型 KV 缓存与二次膨胀的 Prefill 计算；但纯线性/纯 SSM 模型（如纯 Mamba）受限于固定维度 S_t 的信息容量上界，在精确字符串复制、多跳大海捞针与长程代码符号追踪上存在理论 recall 瓶颈。",
    "benefit": "在 3:1 混合配比下直接砍掉 75% 的注意力 KV 缓存（叠加门控 GQA 或 MLA 后总降幅达 80%–95%），在 256K–1M 长文上的 Prefill 吞吐与 Decode 速度提升数倍至十倍以上，同时凭周期性全注意力层守住与纯 Transformer 同级的精确回忆与推理分数。",
    "cost": "推理引擎（vLLM / SGLang）必须维护异构双状态缓存：线性层存固定循环矩阵 S_t（无法像普通 KV Cache 那样按 token 任意回退切片，对 Prefix Caching 与投机解码回滚提出专门的 Checkpoint 需求），全注意力层存标准分页 KV；同时须手写高性能 Triton / FLA Chunkwise 融合内核。",
    "sources": [
      "Yang 等, Gated Delta Networks: Improving Mamba2 with Delta Rule (ICLR 2025, arxiv.org/abs/2412.06464)",
      "Qwen Team, Qwen3-Next Release & Architecture (2025-09)",
      "Moonshot AI, Kimi Linear Technical Report (2025-10)",
      "NVIDIA, Nemotron 3 Technical Report (2025-12)"
    ],
    "relatedTech": [
      "mla",
      "swa",
      "sparse-attention",
      "long-context",
      "modern-norm-ffn"
    ],
    "pitfall": "不要误以为线性注意力能像标准 KV Cache 一样免费支持任意位置前缀复用与投机回滚：递归状态 S_t 是压缩覆盖式更新，一旦某一步被拒绝采样回滚，无法通过简单截断数组复原，必须在推理系统侧保存块级快照（State Checkpointing）或利用可逆更新策略；另外 3:1 的比例是记忆容量与吞吐的黄金折中，全注意力比例过低仍会导致精确回忆掉点。",
    "note": "不要误以为线性注意力能像标准 KV Cache 一样免费支持任意位置前缀复用与投机回滚：递归状态 S_t 是压缩覆盖式更新，一旦某一步被拒绝采样回滚，无法通过简单截断数组复原，必须在推理系统侧保存块级快照（State Checkpointing）或利用可逆更新策略；另外 3:1 的比例是记忆容量与吞吐的黄金折中，全注意力比例过低仍会导致精确回忆掉点。"
  },
  {
    "id": "serving-systems",
    "title": "推理系统与显存瓶颈",
    "type": "systems",
    "year": 2023,
    "month": 9,
    "summary": "围绕 Prefill 与 Decode 两阶段瓶颈，综合采用 PagedAttention、连续批处理、低比特量化与投机解码，将千亿模型压进可商用延迟与显存预算。",
    "source": "Kwon 等, Efficient Memory Management for Large Language Model Serving with PagedAttention (SOSP 2023); Leviathan 等, Speculative Decoding (ICML 2023)",
    "modelIds": [
      "deepseek-v3",
      "deepseek-r1",
      "llama-3-1-405b",
      "qwen3-coder-480b",
      "gpt-oss-120b"
    ],
    "fullName": "LLM Inference Serving: Prefill/Decode, PagedAttention & Quantization",
    "what": "推理服务系统关注模型权重训练完成之后的在线运行效率，核心衡量首字延迟（TTFT）、单词元生成时间（TPOT）与单卡吞吐，核心矛盾在于 Prefill 阶段受计算吞吐限制而 Decode 阶段受显存带宽与 KV 缓存容量限制。",
    "how": "现代推理引擎（如 vLLM、SGLang、TensorRT-LLM）以连续批处理动态插入请求，用 PagedAttention 将 KV 缓存按块分页消除显存碎片；在权重与缓存层引入 FP8 / INT8 / INT4（AWQ、GPTQ）量化减半搬运带宽；并结合 Prefix Caching（前缀缓存复用）与 Speculative Decoding（小草稿模型并行验证）降低解码延迟。",
    "why": "解码阶段每生成 1 个 token 都需把整套激活权重与全历史 KV 缓存从高带宽显存（HBM）搬运进计算核心一次，算术强度极低；若不做分页管理与前缀复用，单卡很快被 KV 碎片撑爆，并发吞吐骤降。",
    "benefit": "在不改动模型权重或仅极轻微精度损失的前提下，显著压缩单 token 服务成本，使百亿至千亿级模型能在高并发、超长上下文下稳定维持可用响应速度。",
    "cost": "引入多级缓存调度、张量并行/专家并行通信与 Prefill-Decode 分离（PD Disaggregation）后，集群编排与排障复杂度大幅提升；过低比特量化在数学推理与代码任务上仍可能引发尾部精度滑坡。",
    "sources": [
      "Kwon 等, Efficient Memory Management for Large Language Model Serving with PagedAttention (SOSP 2023)",
      "Yu 等, Orca: A Distributed Serving System for Transformer-Based Generative Models (OSDI 2022)",
      "Leviathan 等, Fast Inference from Transformers via Speculative Decoding (ICML 2023)",
      "Zheng 等, SGLang: Efficient Execution of Structured Language Model Programs (NeurIPS 2024)"
    ],
    "relatedTech": [
      "mla",
      "gqa",
      "fp8",
      "long-context"
    ],
    "note": "推理部署属于模型权重之上的系统工程层：同样一个 70B 或 MoE 权重，采用不同引擎、量化精度与批调度策略，实际单位 token 成本可相差数倍。"
  },
  {
    "id": "agent-orchestration",
    "title": "智能体与工具编排",
    "type": "evaluation",
    "year": 2024,
    "month": 10,
    "summary": "在基础模型之上构建工具调用、代码沙盒、模型上下文协议（MCP）与多步执行循环，严格区分模型自身推理权重与外围产品编排层。",
    "source": "Yao 等, ReAct (ICLR 2023); Anthropic, Model Context Protocol (2024-11); Jimenez 等, SWE-bench (ICLR 2024)",
    "modelIds": [
      "claude-3-5-sonnet-20241022",
      "claude-opus-4-6",
      "o3",
      "gemini-2-5-pro",
      "deepseek-r1"
    ],
    "fullName": "Agentic Workflows, Tool Calling & Model Context Protocol",
    "what": "智能体编排是将语言模型嵌入「感知环境 → 规划决策 → 调用外部工具 → 观察反馈 → 迭代修正」流程的软件工程方法，涵盖函数调用（Function Calling）、终端与代码沙盒、浏览器操作以及标准化外部连接协议（MCP）。",
    "how": "宿主程序将可用工具的 JSON Schema 注入系统上下文；模型输出结构化工具调用意图而非直接作答，由外围执行器在受限沙盒中运行命令、查询数据库或读写文件，并将真实执行日志回填进下一轮上下文，直至任务验收通过或触发人工确认门禁。",
    "why": "纯参数记忆具有知识截止日期且无法直接操作现实世界状态；引入真实编译器、单测、检索接口与权限边界后，模型得以依靠外部可验证反馈不断纠错，将单轮问答能力拓展为多步工程交付。",
    "benefit": "在软件工程修复、数据分析与跨系统自动化中将任务完成率推升至新量级，并把「易错的凭空记忆」转化为「可审计的工具执行轨迹」。",
    "cost": "每多一轮工具回填都会急剧拉长上下文并放大延迟与 token 账单；若缺乏最小权限隔离与提示注入防护，智能体具备真实副作用的操作可能带来数据泄露或破坏风险。",
    "sources": [
      "Yao 等, ReAct: Synergizing Reasoning and Acting in Language Models (ICLR 2023)",
      "Schick 等, Toolformer: Language Models Can Teach Themselves to Use Tools (NeurIPS 2023)",
      "Anthropic, Introducing the Model Context Protocol (2024-11)",
      "Jimenez 等, SWE-bench: Can Language Models Resolve Real-World GitHub Issues? (ICLR 2024)"
    ],
    "relatedTech": [
      "t10",
      "rag-context-engineering",
      "eval-finetune-matrix"
    ],
    "note": "严守边界：多代理协同、记忆存储与工具沙盒属于模型之上的产品/系统编排层，不能把外围脚手架的提分误归为底层模型权重的单点突破。"
  },
  {
    "id": "rag-context-engineering",
    "title": "检索增强与上下文工程",
    "type": "systems",
    "year": 2024,
    "month": 6,
    "summary": "围绕知识切块、混合检索、重排序与提示词前缀缓存，权衡检索增强（RAG）与超长上下文直塞的精度、延迟与单位成本。",
    "source": "Lewis 等, Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (NeurIPS 2020); Liu 等, Lost in the Middle (TACL 2024)",
    "modelIds": [
      "gemini-1-5-pro",
      "claude-opus-4-6",
      "deepseek-v3",
      "qwen3-coder-480b"
    ],
    "fullName": "RAG, Hybrid Retrieval & Context Engineering",
    "what": "上下文工程研究如何在有限且计费的上下文窗口内，高信噪比地组织系统指令、外部事实片段、历史对话与工具返回结果；检索增强生成（RAG）是其最典型的外部知识注入架构。",
    "how": "经典 RAG 流水线将私有文档按语义切块，结合稀疏关键词检索（BM25）与稠密向量检索做多路召回，再经交叉编码器重排序（Reranker）精选高相关片段并附出处编号注入提示词；对于高频复用的静态长文档，则利用 Prefix / Prompt Caching 将公共前缀固定于对话开头以大幅削减重复计算。",
    "why": "百万级长上下文并不等于零成本、零遗忘：将海量无关噪声全量塞入窗口会引发注意力稀释（Lost in the Middle）、延迟攀升与高昂的预填充账单；同时实时变动的企业私有数据无法靠频繁重训权重来更新。",
    "benefit": "让模型回答锚定在可追溯、可即时更新的外部证据之上，显著压低知识型幻觉，并支持按用户权限精细控制可见语料范围。",
    "cost": "端到端效果高度受限于切块策略与召回率（漏召回则模型无从作答）；维护索引同步、多跳检索与引用忠实度评估同样需要持续的工程投入。",
    "sources": [
      "Lewis 等, Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (NeurIPS 2020)",
      "Liu 等, Lost in the Middle: How Language Models Use Long Contexts (TACL 2024)",
      "Anthropic, Contextual Retrieval Engineering Guide (2024-09)"
    ],
    "relatedTech": [
      "long-context",
      "serving-systems",
      "agent-orchestration"
    ],
    "note": "工程选型经验：数万至十余万 token 内的静态代码库或单份长合同常可直接配合前缀缓存直读；跨千万级文档、强权限隔离与高频变更知识库仍须依赖 RAG 或 Agentic 检索。"
  },
  {
    "id": "eval-finetune-matrix",
    "title": "评测方法论与微调决策",
    "type": "evaluation",
    "year": 2025,
    "month": 1,
    "summary": "辨析主流推理/代码基准的数据污染与评测偏差，建立「提示工程 → RAG → SFT/LoRA → 偏好/强化微调」的逐级投入决策框架。",
    "source": "Hu 等, LoRA (ICLR 2022); Rafailov 等, DPO (NeurIPS 2023); Zheng 等, Judging LLM-as-a-Judge (NeurIPS 2023)",
    "modelIds": [
      "deepseek-r1",
      "o3",
      "claude-opus-4-6",
      "llama-3-1-405b",
      "qwen3-coder-480b"
    ],
    "fullName": "Evaluation Hygiene & Post-Training Customization Ladder",
    "what": "这套工程方法论回答两个核心问题：第一，如何透过公开排行榜数字识别基准污染、采样口径差异（Pass@k 与 Cons@k）及评委偏差；第二，面向具体业务时何时不该微调、何时才应投入 SFT、LoRA、DPO 或 RLVR。",
    "how": "在评测侧，优先基于自身真实业务日志构建私有验证集，区分单次通过率（Pass@1）、多次采样覆盖率（Pass@k）与多数投票一致性（Cons@k），并对 LLM-as-a-Judge 施加位置互换与长度去偏；在定制侧，按边际成本递增顺序依次验证上下文工程、检索增强、低秩微调（LoRA/QLoRA）与偏好/可验证奖励强化学习（DPO/GRPO）。",
    "why": "公榜刷分与真实业务体验经常脱节——静态旧基准易受训练语料污染，盲目跟风全量微调又极易引发通用能力退化（灾难性遗忘）并承担高昂的迭代维护成本。",
    "benefit": "帮助团队把有限算力与数据标注预算花在可量化验证的杠杆点上，既避免轻信虚高跑分，也避免用重型微调解决本可通过提示或检索搞定的问题。",
    "cost": "高质量私有评测集与人工金标构建枯燥且持续耗时；若验证集覆盖不足，模型微调后可能出现「验证集涨分、线上长尾退步」的过拟合假象。",
    "sources": [
      "Hu 等, LoRA: Low-Rank Adaptation of Large Language Models (ICLR 2022)",
      "Rafailov 等, Direct Preference Optimization (NeurIPS 2023)",
      "Zheng 等, Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena (NeurIPS 2023)",
      "White 等, LiveBench: A Challenging, Contamination-Limited LLM Benchmark (ICLR 2025)"
    ],
    "relatedTech": [
      "t5",
      "grpo",
      "rag-context-engineering",
      "agent-orchestration"
    ],
    "note": "通用准则：注入新事实首选检索而非微调；固化输出风格、私有领域格式或压低小模型推理延迟时，SFT 与 LoRA 才展现明确性价比。"
  },
  {
    "id": "rope",
    "title": "旋转位置编码 RoPE 与外推",
    "en": "Rotary Position Embedding (RoPE, ABF, YaRN & p-RoPE / NoPE)",
    "fullName": "Rotary Position Embedding (RoPE, ABF, YaRN & p-RoPE / NoPE)",
    "type": "attention",
    "year": 2021,
    "month": 4,
    "summary": "以复平面二维正交旋转将绝对位置注入 Q/K，使注意力内积天然只依赖两词元相对距离，并通过 ABF、YaRN、解耦 RoPE 与 p-RoPE/NoPE 支撑百万级长窗外推。",
    "source": "Su 等, RoFormer (2021-04); Xiong 等, ABF (2023-09); Peng 等, YaRN (ICLR 2024)",
    "formula": "q̃_m = R_{Θ,m} q_m,   k̃_n = R_{Θ,n} k_n   ⇒   q̃_m^T k̃_n = q_m^T R_{Θ,n−m} k_n;   θ_i = b^{−2i / d_rot}",
    "formulaNote": "R_{Θ,m} 由 d_rot / 2 个 2×2 正交旋转矩阵块组成，旋转保模长且满足 R_m^T R_n = R_{n−m}；ABF 增大频率基底 b（10^4 → 10^6–10^7），YaRN 按高低频波段分段缩放并配温度补偿，p-RoPE/NoPE 则将部分通道或全局层留作无旋转直通。",
    "what": "旋转位置编码（RoPE）不再像早期 GPT-2 那样把绝对位置向量加在嵌入层，而是在每一层计算注意力点积之前，将 Q/K 向量两两配对按角度 m·θ_i 旋转。由于正交旋转矩阵满足 R_m^T R_n = R_{n−m}，两位置内积天然化简为仅取决于相对距离 (n − m) 的函数，兼具绝对编码的线性计算效率与相对编码的平移不变性。",
    "how": "给定头维 d_rot，将向量切为 d_rot / 2 对二维坐标，第 i 对以角频率 θ_i = b^{−2i / d_rot} 随位置 m 旋转：低索引高频通道像“秒针”精确定位邻近语序，高索引低频通道像“时针”感知远距篇章跨度。为突破预训练窗口上限，现代模型演化出四条核心路线：① ABF（Adjusted Base Frequency）：将基底 b 从经典 10,000 提升至 500,000（Llama 3）乃至 1,000,000–10,000,000（Qwen2.5/3），减缓远程旋转相位拥挤并配合长文续训；② YaRN：按频率波长区分高频（保持原频保局部精度）、低频（线性插值外推）与中频过渡带，并施加注意力温度缩放 √(1/t) = 0.1 ln(s) + 1 抑熵；③ 解耦 RoPE（Decoupled RoPE）：DeepSeek MLA 为避免 R_m 阻碍矩阵吸收，单独拆出 64 维位置键专做旋转；④ p-RoPE 与 RoPE/NoPE 混合节律：仅对头维一部分（如 25%–50%）施加旋转（p-RoPE，见 Gemma 4 / Qwen3-Next），或在全局注意力层完全取消位置编码（NoPE，见 Llama 4 iRoPE），依赖因果掩码与局部层建立隐式顺序，根治超长距离高频衰减。",
    "why": "纯自注意力本身对输入序列排列完全置换不变，必须引入顺序信息；学习式绝对位置嵌入受限于固定表长且无法外推，加性相对偏置（如 T5 Bias / ALiBi）又难以在所有硬件内核里零开销融合，业界需要一种直接作用于 Q/K 向量、天然兼容 FlashAttention 与长窗扩展的优雅编码。",
    "benefit": "零额外可训练参数、不增加 KV 缓存存储维度，且与 FlashAttention/GQA 完美融合；借 ABF、YaRN 与 p-RoPE/NoPE 演进，已将主流开放权重模型从早期 2K–4K 窗口平滑推进至 128K–10M 级超长上下文。",
    "cost": "标准 RoPE 的高频维在远超训练长度的位置会出现未见相位组合（外推崩塌），必须依赖 ABF 续训或 YaRN 缩放；此外历史 KV 缓存一旦写死旋转后的绝对位置索引，在前缀缓存（Prefix Caching）发生中间段变更或移位时便无法直接复用，必须重算旋转。",
    "pitfall": "切勿把未经 ABF 续训或 YaRN 修正的 RoPE 模型直接拉长推理窗口，超过预训练长度后困惑度会在数百 token 内陡然爆炸；同时在实现 MLA 或前缀复用系统时须牢记：旋转必须在写入 KV Cache 前完成（或存未旋转潜向量并在查询侧做解耦通道拼接），切忌把旋转矩阵混入低秩吸收矩阵。",
    "note": "切勿把未经 ABF 续训或 YaRN 修正的 RoPE 模型直接拉长推理窗口，超过预训练长度后困惑度会在数百 token 内陡然爆炸；同时在实现 MLA 或前缀复用系统时须牢记：旋转必须在写入 KV Cache 前完成（或存未旋转潜向量并在查询侧做解耦通道拼接），切忌把旋转矩阵混入低秩吸收矩阵。",
    "modelIds": [
      "llama-1",
      "llama-2-70b",
      "llama-3-8b",
      "llama-3-1-405b",
      "llama-4-maverick",
      "llama-4-scout",
      "deepseek-v2",
      "deepseek-v3",
      "qwen2-72b",
      "qwen3-235b-a22b",
      "qwen3-next-80b",
      "gemma-3-27b",
      "gemma-4-31b"
    ],
    "relatedTech": [
      "long-context",
      "mla",
      "gqa",
      "swa",
      "transformer"
    ],
    "sources": [
      "Su 等, RoFormer: Enhanced Transformer with Rotary Position Embedding (2021-04, arxiv.org/abs/2104.09864)",
      "Xiong 等, Effective Long-Context Scaling of Foundation Models (ABF, Meta, 2023-09)",
      "Peng 等, YaRN: Efficient Context Window Extension of Large Language Models (ICLR 2024)",
      "Barbero 等, Round and Round We Go! What Makes Rotary Positional Embeddings Useful? (p-RoPE / NoPE, 2024)"
    ]
  },
  {
    "id": "sparse-attention",
    "title": "原生与动态稀疏注意力",
    "en": "Native & Dynamic Sparse Attention (NSA / DSA / MoBA)",
    "fullName": "Native & Dynamic Sparse Attention (NSA / DSA / MoBA)",
    "type": "attention",
    "year": 2025,
    "month": 2,
    "summary": "告别对十万级历史词元的全量 O(N^2) 稠密扫描，通过硬件对齐的可训练分层稀疏块（NSA / MoBA）或轻量 FP8 闪电索引器（DeepSeek-V3.2 DSA）动态精选 Top-K 槽位，兼具 O(N·k) 算力与长程精确召回。",
    "source": "Yuan 等, Native Sparse Attention (DeepSeek, 2025-02); Lu 等, MoBA (Moonshot AI, 2025-02); DeepSeek-V3.2-Exp (2025-09)",
    "formula": "I_{t,s} = ∑_{j=1}^{H_I} w_{t,j} · ReLU(q_{t,j}^I · k_s^I);   Ω_t = TopK_s(I_{t,s}, k);   o_t = Attn(q_t, K_{Ω_t}, V_{Ω_t})",
    "formulaNote": "DeepSeek-V3.2 DSA 闪电索引器（Lightning Indexer）方程：极轻量 FP8 索引头为全历史计算相关性得分 I_{t,s}，仅筛选 Top-k（典型 k = 2,048）关键槽位 Ω_t 送入主 MLA 精确注意力，将长上下文主计算量由 O(L^2) 压降至 O(L·k)。",
    "what": "原生与动态稀疏注意力（NSA / DSA / MoBA）针对超长上下文中注意力权重高度集中在极少数关键信息块的统计规律，将「只算最相关 Top-K 历史块」直接纳入端到端预训练或热身蒸馏过程，并从算子设计第一天起严格对齐 GPU Tensor Core 连续分块访存。",
    "how": "2025–2026 年形成三条代表性工业路线：① NSA（Native Sparse Attention，DeepSeek 2025-02）：将每个查询并行分流至三路并由可学习门控加权融合——粗粒度块压缩（Compression）捕捉全局大意、细粒度块精选（Selection）按重要性挑出 Top-K 历史块精确回读、局部滑动窗口（Sliding Window）保近邻连贯；同时强制同 GQA 组查询头共享选中的 KV 块索引，确保 Triton 内核在 SRAM 内满载连续读块而非碎片随机访存；② DSA（DeepSeek Sparse Attention，DeepSeek-V3.2-Exp 2025-09）：直接叠加在成熟 MLA 底座之上，外挂极低维 FP8 闪电索引器给全历史 token 打分，挑出 Top-2048 槽位进入 MLA 吸收注意力，仅需少量热身与稀疏续训即可无损改造既有稠密基座；③ MoBA（Mixture of Block Attention，Moonshot AI 2025-02）：将 MoE 稀疏路由迁移至上下文维度，把长文档切块后由查询门控路由至 Top-K 历史块，并允许在训练期平滑切换稠密与稀疏模式。",
    "why": "静态滑动窗口（SWA）硬丢弃远端词元会损毁跨十万字的精确回溯；而早期诸多推理期 KV 剪枝或非结构化稀疏方法既与预训练分布脱节（一裁剪就掉点），又因索引高度分散导致 GPU Tensor Core 算力利用率极低，出现「理论 FLOPs 省了 90%、实际墙钟时间反慢」的尴尬。",
    "benefit": "在 64K–128K 及以上长上下文场景中同时实现显著的真实墙钟加速与成本骤降：NSA 在 64K 长度下实测前向、反向与解码均较全注意力加速数倍且多项长文基准反超稠密基线；DeepSeek-V3.2 凭借 MLA + DSA 将长上下文 API 推理成本压低约一半，且几乎不损长程推理与代码检索精度。",
    "cost": "动态细粒度检索要求物理显存仍保留完整历史 KV（外加轻量 FP8 索引键）以便任意新查询动态回查，因此它主攻「算力与解码读取带宽」而非物理显存上限；同时需要高度定制的块索引 Gather + 分块在线 Softmax 内核，且在短上下文（如 < 4K）下索引开销可能抵消稀疏红利。",
    "pitfall": "第一，切勿把 DSA/NSA 与物理删减 KV 显存混为一谈——动态稀疏为了保证随时能捞出十万字外的任意一根针，物理 HBM 仍须留存全量历史底片（结合 MLA 后体量本就极小），省下的是计算量与每次 Decode 的 HBM 读取带宽；第二，稀疏注意力若不按块对齐并跨头共享索引，碎片随机访存会让实测吞吐远低于理论值。",
    "note": "第一，切勿把 DSA/NSA 与物理删减 KV 显存混为一谈——动态稀疏为了保证随时能捞出十万字外的任意一根针，物理 HBM 仍须留存全量历史底片（结合 MLA 后体量本就极小），省下的是计算量与每次 Decode 的 HBM 读取带宽；第二，稀疏注意力若不按块对齐并跨头共享索引，碎片随机访存会让实测吞吐远低于理论值。",
    "modelIds": [
      "deepseek-v3-2",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "qwen3-8-flash-next"
    ],
    "relatedTech": [
      "mla",
      "long-context",
      "swa",
      "flash-attention",
      "hybrid-linear"
    ],
    "sources": [
      "Yuan 等, Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention (DeepSeek, 2025-02, arxiv.org/abs/2502.11089)",
      "Lu 等, MoBA: Mixture of Block Attention for Long-Context LLMs (Moonshot AI, 2025-02, arxiv.org/abs/2502.13189)",
      "DeepSeek-V3.2-Exp Technical Report: DeepSeek Sparse Attention (2025-09)"
    ]
  },
  {
    "id": "flash-attention",
    "title": "FlashAttention 与 IO 感知内核",
    "en": "FlashAttention (IO-Aware Tiling, Online Softmax & FlashMLA)",
    "fullName": "FlashAttention: IO-Aware Tiling, Online Softmax & FlashMLA",
    "type": "systems",
    "year": 2022,
    "month": 5,
    "summary": "围绕 GPU 片上高速 SRAM 与 HBM 带宽鸿沟，以分块计算、在线 Softmax 重缩放与反向重计算消除 O(N^2) 中间矩阵物化，并演进至 FlashAttention-3 与 FlashMLA。",
    "source": "Dao 等, FlashAttention (NeurIPS 2022); FlashAttention-2 (ICLR 2024); FlashAttention-3 (NeurIPS 2024); FlashMLA (2025)",
    "formula": "m_{new} = max(m, m̃);   ℓ_{new} = e^{m−m_{new}} ℓ + e^{m̃−m_{new}} ℓ̃;   O_{new} = (e^{m−m_{new}} ℓ · O + e^{m̃−m_{new}} P̃ V_j) / ℓ_{new};   IO_{HBM} = Θ(N^2 d^2 / M)",
    "formulaNote": "仅需维护运行最大值 m 与归一化分母 ℓ 两个标量统计量，即可在 SRAM 分块循环中完成与标准全量 Softmax 数学严格等价（零近似）的融合计算；HBM 访存量随 SRAM 容量 M 缩放，较朴素实现的 Θ(N^2 + N d) 大幅骤降。",
    "what": "FlashAttention 是一套以硬件存储层级为核心（IO-Aware）的精确自注意力算子算法与 CUDA/Triton 内核家族。它在不改动任何数学输出的前提下，避免标准 PyTorch 注意力必须向高带宽显存（HBM）反复读写 N×N 分数与概率矩阵的致命瓶颈，已成为所有现代大模型训练与长上下文推理的基础设施。",
    "how": "现代 GPU（如 H100）片上 SRAM 带宽高达 ~20–30 TB/s 但容量仅数十 MB，而 HBM 容量大（80 GB）但带宽仅 ~3.35 TB/s。标准注意力依次计算 S = QK^T / √d_h、P = Softmax(S)、O = PV，每步都把 O(N^2) 中间矩阵写回 HBM 再读出。FlashAttention 采取三大核心机制：① Tiling 分块融合：把 Q、K、V 切成适配 SRAM 的小块，外层循环加载 Q 块、内层流式滑过 K/V 块，在单个融合内核内原地完成点积、掩码、Softmax 与乘 V；② Online Softmax 动态重缩放：每读入一个新 KV 块，只需用新局部最大值 m̃ 更新全局 m_{new} 与分母 ℓ_{new}，并按指数因子 e^{m−m_{new}} 修正历史输出累加器 O，全程永不物化完整 N×N 矩阵；③ 反向传播重计算（Recomputation）：前向仅向 HBM 保存 O(N) 体积的最终输出 O 与对数求和指数 logsumexp 统计量 L_i，反向传播时在片上快速重算 S、P 块，以极小多余 FLOPs 换掉 O(N^2) 激活显存。此后 FlashAttention-2 优化序列维并行与 Warp 拆分将利用率推向 ~70%；FlashAttention-3 借 Hopper TMA 异步搬运、WGMMA 流水线重叠与 FP8 块非相干处理进一步榨干 H100 算力；FlashMLA / FlashInfer 则将分块在线 Softmax 扩展到 MLA 潜向量矩阵吸收、Split-KV 与 PagedAttention 分页块表，支持高并发长窗解码。",
    "why": "在 32K–128K 序列长度下，标准注意力的 O(N^2) 中间激活瞬间撑爆单卡 80 GB 显存，且超过 80% 的内核耗时白白浪费在 HBM 数据搬运而非 Tensor Core 矩阵乘上，令长上下文训练在物理上几乎不可行。",
    "benefit": "数学结果与标准注意力完全精确等价（非稀疏近似），同时将注意力激活显存从 O(N^2) 压至 O(N)，在 8K–64K 长度下实现 2×–4× 真实端到端墙钟加速，直接催生了百万上下文预训练时代。",
    "cost": "高度绑定特定 GPU 微架构指令（Ampere / Hopper / Blackwell 须分别重写 TMA、Warp 特化与异步栅栏）；复杂自定义掩码或非标准注意力变体（如 Logit Softcapping、动态稀疏索引）常须借助 FlexAttention 或手写 Triton/CuTe 模板才能免回退至慢速路径。",
    "pitfall": "FlashAttention 是「精确注意力」而非近似注意力——它省下的是 HBM 访存 IO 与 O(N^2) 中间显存，但数学总计算量 FLOPs 依然是 O(N^2 d)；因此若上下文扩展到百万级，仍须与稀疏注意力（NSA/DSA）、MLA 或混合线性架构联手降低二次项 FLOPs，且 Decode 单步（T_q = 1）需采用 FlashDecoding / FlashMLA 的 Split-KV 并行切分策略才能避免 GPU SM 空转。",
    "note": "FlashAttention 是「精确注意力」而非近似注意力——它省下的是 HBM 访存 IO 与 O(N^2) 中间显存，但数学总计算量 FLOPs 依然是 O(N^2 d)；因此若上下文扩展到百万级，仍须与稀疏注意力（NSA/DSA）、MLA 或混合线性架构联手降低二次项 FLOPs，且 Decode 单步（T_q = 1）需采用 FlashDecoding / FlashMLA 的 Split-KV 并行切分策略才能避免 GPU SM 空转。",
    "modelIds": [
      "llama-2-70b",
      "llama-3-1-405b",
      "deepseek-v2",
      "deepseek-v3",
      "deepseek-r1",
      "qwen2-5-72b",
      "qwen3-235b-a22b",
      "gemma-3-27b"
    ],
    "relatedTech": [
      "serving-systems",
      "mla",
      "gqa",
      "long-context",
      "fp8"
    ],
    "sources": [
      "Dao 等, FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness (NeurIPS 2022)",
      "Dao, FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning (ICLR 2024)",
      "Shah 等, FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision (NeurIPS 2024)",
      "DeepSeek, FlashMLA: Efficient MLA Decoding Kernels for Hopper GPUs (2025-02)"
    ]
  },
  {
    "id": "rlvr-posttrain",
    "title": "后训练对齐与推理演进谱系",
    "en": "Post-Training Evolution: DPO, RLVR, DAPO/GSPO & Distillation",
    "fullName": "Post-Training Alignment & Reasoning: DPO, RLVR, DAPO/GSPO & Distillation",
    "type": "alignment",
    "year": 2023,
    "month": 5,
    "summary": "从离线闭式偏好优化（DPO）演进至可验证奖励在线强化学习（RLVR + GRPO/DAPO/GSPO）与强到弱长思维链蒸馏，完整刻画大模型由「听懂指令」迈向「自主推理」的后训练方法转变。",
    "source": "Rafailov 等, DPO (NeurIPS 2023); Lambert 等, TÜLU 3 / RLVR (2024-11); DeepSeek-R1 (2025-01); Qwen3 (2025-04)",
    "formula": "L_{DPO}(θ) = −𝔼 [ log σ( β · log(π_θ(y_w | x) / π_{ref}(y_w | x)) − β · log(π_θ(y_l | x) / π_{ref}(y_l | x)) ) ];   R_{RLVR}(y) ∈ {0, 1}",
    "formulaNote": "DPO 借助 KL 约束 RLHF 的闭式解把奖励模型隐式折叠进策略对数概率比，免去在线采样与 Reward Model；RLVR 则回归在线强化学习，以客观判题器二值信号 R_{RLVR}(y) 配合 GRPO/DAPO/GSPO 逼出自我验证与回溯策略，最终借强到弱蒸馏下沉至端侧小模型。",
    "what": "后训练演进谱系涵盖 SFT 之后塑造模型行为与推理上限的四代核心范式：离线偏好对齐（DPO）、可验证奖励在线强化学习（RLVR）、工业级无 Critic 策略优化（GRPO / DAPO / GSPO）以及强到弱推理蒸馏（Strong-to-Weak Distillation），共同构成 2024–2026 前沿大模型的后训练标准流水线。",
    "how": "现代旗舰后训练已从单一 RLHF 分化为分工明确的多阶段协同配方：① DPO（Direct Preference Optimization）：利用 KL 正则下最优策略与隐式奖励 r(x,y) = β log(π(y|x)/π_{ref}(y|x)) + β log Z(x) 的解析关系，直接基于人工/合成偏好对 (y_w, y_l) 做二分类交叉熵优化，省去训练独立奖励模型与昂贵在线 Rollout，极适合对齐对话风格、安全拒答与格式遵循；② RLVR（RL with Verifiable Rewards）：面对竞赛数学、算法编程、形式化证明与工具调用，放弃易被钻空子的神经奖励模型，改为由确定性判题器/代码沙盒单测直接给出客观对错信号 R_{RLVR} ∈ {0,1}，在 GRPO / DAPO / GSPO 下驱动策略自主探索长思维链（拆解、试错、回溯、自检），必要时先配少量冷启动（Cold-Start）可读轨迹 SFT 规范思维链格式与语言一致性；③ 强到弱蒸馏（Strong-to-Weak Distillation）：用大规模 RLVR 训成的千亿教师模型（如 DeepSeek-R1 671B）生成并经验证器过滤数十万条高质量长思考轨迹，对 1.5B–70B 稠密学生模型做离线 SFT 或 On-Policy 逻辑蒸馏（如 Qwen3 将教师对数概率在线对齐至中小模型），以极低成本复现教师的大部分推理跃升。",
    "why": "纯离线 DPO 受限于静态偏好数据集的分布覆盖，容易出现好坏样本概率同时下降的「似然偏移（Likelihood Displacement）」，且无法让模型在未知难题上通过自主试错习得超越标注者的推理策略；反过来，在小尺寸模型上从零强跑大规模在线 RL 又常因底座能力不足而难以涌现长链反思。",
    "benefit": "三者分别改善后训练的性能与成本权衡：RLVR + GRPO/DAPO/GSPO 持续抬高旗舰模型的推理能力（AIME、LiveCodeBench、SWE-bench 跨越式涨分）；强到弱蒸馏让 7B–32B 开源小模型推理表现大幅超越在小模型上直接跑纯 RL 的结果；DPO 与轻量偏好 RL 则以低算力成本稳妥收尾通用对话与安全对齐。",
    "cost": "大规模在线 RLVR 需要复杂的异步分布式 Rollout-Train Infra（推理引擎与训练引擎间高频权重同步、长尾思维链调度与沙盒并发隔离）；可验证奖励目前仍难以直接覆盖开放创意写作与商业研判，仍须与通用偏好奖励模型混合配比；且过度蒸馏单一教师轨迹易引发学生模型同质化与风格僵硬。",
    "pitfall": "第一，切忌盲目对 7B/14B 弱底座从零跑大规模纯 RLVR——DeepSeek-R1 消融实验明确证实，强教师蒸馏到小模型的推理分数显著高于小模型自发 RL，只有在强底座上大规模 RL 才能突破能力限制；第二，DPO 并非全面取代在线 RL，离线偏好优化擅长对齐风格与边界，但复杂多步搜索与自我纠错仍依赖在线 Rollout 反馈。",
    "note": "第一，切忌盲目对 7B/14B 弱底座从零跑大规模纯 RLVR——DeepSeek-R1 消融实验明确证实，强教师蒸馏到小模型的推理分数显著高于小模型自发 RL，只有在强底座上大规模 RL 才能突破能力限制；第二，DPO 并非全面取代在线 RL，离线偏好优化擅长对齐风格与边界，但复杂多步搜索与自我纠错仍依赖在线 Rollout 反馈。",
    "modelIds": [
      "llama-3-70b",
      "llama-3-1-405b",
      "deepseek-r1",
      "deepseek-r1-distill",
      "deepseek-r1-0528",
      "qwq-32b",
      "qwen3-235b-a22b",
      "qwen3-32b",
      "o1",
      "o3",
      "claude-3-7-sonnet"
    ],
    "relatedTech": [
      "t5",
      "grpo",
      "t10",
      "t7",
      "constitutional-ai",
      "eval-finetune-matrix"
    ],
    "sources": [
      "Rafailov 等, Direct Preference Optimization: Your Language Model is Secretly a Reward Model (NeurIPS 2023)",
      "Lambert 等, TÜLU 3: Pushing Frontiers in Open Language Model Post-Training (RLVR, Ai2, 2024-11)",
      "DeepSeek-R1 Technical Report: Incentivizing Reasoning Capability in LLMs via RL & Distillation (2025-01, arxiv.org/abs/2501.12948)",
      "Qwen Team, Qwen3 Technical Report: Strong-to-Weak On-Policy Distillation (2025-04)"
    ]
  },
  {
    "id": "modern-norm-ffn",
    "title": "现代主干微架构：Norm / SwiGLU / mHC",
    "en": "Modern Backbone Micro-Architecture: Pre-RMSNorm, SwiGLU, QK-Norm, Gated Attention & mHC",
    "fullName": "Modern Backbone Micro-Architecture: Pre-RMSNorm, SwiGLU, QK-Norm, Gated Attention & mHC",
    "type": "architecture",
    "year": 2023,
    "month": 2,
    "summary": "汇总支撑百层万亿大模型稳定收敛的五大微架构组件：Pre-RMSNorm、SwiGLU 门控前馈、QK-Norm、Gated Attention 与 mHC 多流残差，全面取代 2017 年原始 Post-LN + ReLU 配方。",
    "source": "Zhang & Sennrich, RMSNorm (2019); Shazeer, GLU Variants (2020); Qwen3 & DeepSeek mHC (2025)",
    "formula": "RMSNorm(x) = (x / √(mean(x^2) + ε)) ⊙ γ;   SwiGLU(x) = (SiLU(x W_g) ⊙ (x W_u)) W_d;   H_{l+1} = H_l^{res} H_l + H_l^{post} F(H_l^{pre} H_l)",
    "formulaNote": "RMSNorm 省去均值中心化仅做均方根重缩放；SwiGLU 以三矩阵门控乘性交互替代两矩阵 MLP（常取 d_{ff} ≈ 8/3 · D 维持等参）；mHC 将单车道残差流扩为 n 流并行张量 H_l，并用 Sinkhorn 双随机流形约束 H_l^{res} 守恒跨层信号范数。",
    "what": "现代主干微架构指在标准 Transformer 宏框架下，经由 Llama、Qwen、Gemma 与 DeepSeek 数代万亿词元预训练淬炼定型的五项关键组件升级：Pre-RMSNorm（及 Sandwich-Norm）、SwiGLU 门控前馈层、QK-Norm、Gated Attention 输出门控以及 2025–2026 前沿的 mHC（流形约束超连接）多流残差拓扑。",
    "how": "五项组件围绕「训练稳定性、参数效率与残差通信带宽」环环相扣：① Pre-RMSNorm：把归一化移至残差支路前端保留恒等梯度直通车，同时砍掉 LayerNorm 的减均值与偏置项（减省 10%–20% 归一化访存延迟），Gemma 2/3/4 等更辅以 Post-RMSNorm 构成 Sandwich-Norm 压制深层激活方差膨胀；② SwiGLU 门控前馈：用三矩阵门控乘性交互 (SiLU(x W_g) ⊙ x W_u) W_d 替代 2017 年两矩阵 ReLU/GELU，为保持同参数量将隐层宽度由 4D 缩至约 8/3 · D（2.67D–3.5D）且工程上合并 W_g/W_u 为单次大 GEMM，同算力下验证集困惑度显著更低；③ QK-Norm：在计算 QK^T 点积前对每个头的 Q 和 K 施加 RMSNorm，直接锁死注意力 Logits 尺度，从根源消灭百亿/千亿训练中的 Loss Spike 与注意力熵坍缩，且比 Gemma 2 的 tanh Softcapping 更易与 FlashAttention 零损耗融合（已成 Qwen3、Gemma 3/4、OLMo 2 标配）；④ Gated Attention：在注意力输出聚合之后、W_O 投影之前乘以逐元素 Sigmoid 门控 σ(x W_{gate})（见 Qwen3-Next / Qwen3.5），引入非线性滤波并显著削弱 Attention Sink 异常尖峰；⑤ mHC（Manifold-Constrained Hyper-Connections）：突破传统单通道残差流 x_{l+1} = x_l + F(x_l) 的宽度瓶颈，将残差流拓宽为 n 条并行流，并借 Sinkhorn-Knopp 迭代把流间混合矩阵 H_l^{res} 约束在双随机矩阵流形（行和、列和均为 1），既大幅拓宽跨层信息高速公路，又严格避免无约束超连接（Hyper-Connections）在深层引发的梯度爆炸。",
    "why": "2017 年原始 Post-LayerNorm + ReLU FFN + 单通道残差在深度超过 32 层、学习率放大与 FP8 低精度训练下极易遭遇梯度消失、注意力分数飙爆与残差表示坍塌；微架构每一处看似微小的改动，本质都是在万亿 token 训练规模下对数值动力学与信息瓶颈的系统性加固。",
    "benefit": "几乎不增加 KV 缓存体积，却成倍提升了千卡规模长周期预训练的收敛稳健度与学习率上限；SwiGLU + Pre-RMSNorm + QK-Norm 的“黄金三角”可在同等算力预算下稳定换回更低预训练 Loss，而 Gated Attention 与 mHC 则在不膨胀总参数的条件下进一步抬高模型表达上限与长程稳定性。",
    "cost": "层内归一化与门控节点增多后，在小批量 Decode 阶段会变成访存密集型算子，必须通过 CUDA/Triton Kernel Fusion（如 Residual-Add + RMSNorm 融合、Fused QK-Norm + RoPE、Fused SiLU×Mul）来避免反复读写 HBM；mHC 多流残差会成倍扩大残差激活显存与张量并行通信量，须靠重计算与融合算子将额外训练开销控在 ~5%–7% 以内。",
    "pitfall": "第一，Pre-RMSNorm 架构末层输出前绝不能省去 Final RMSNorm，否则残差流方差随层深线性增长会导致 LM Head 梯度剧烈震荡；第二，SwiGLU 含三个投影矩阵（W_g、W_u、W_d），估算参数量或 FLOPs 时须按 3 · D · d_{ff} 而非传统 MLP 的 2 · D · d_{ff} 计算；第三，mHC 拓宽的是层间残差激活通道，并不增加最昂贵的注意力 KV 缓存。",
    "note": "第一，Pre-RMSNorm 架构末层输出前绝不能省去 Final RMSNorm，否则残差流方差随层深线性增长会导致 LM Head 梯度剧烈震荡；第二，SwiGLU 含三个投影矩阵（W_g、W_u、W_d），估算参数量或 FLOPs 时须按 3 · D · d_{ff} 而非传统 MLP 的 2 · D · d_{ff} 计算；第三，mHC 拓宽的是层间残差激活通道，并不增加最昂贵的注意力 KV 缓存。",
    "modelIds": [
      "llama-2-70b",
      "llama-3-1-405b",
      "deepseek-v3",
      "qwen3-235b-a22b",
      "qwen3-next-80b",
      "qwen3-5-397b",
      "gemma-3-27b",
      "gemma-4-31b",
      "deepseek-v4-flash",
      "deepseek-v4-pro"
    ],
    "relatedTech": [
      "transformer",
      "rope",
      "moe",
      "gqa",
      "hybrid-linear"
    ],
    "sources": [
      "Zhang & Sennrich, Root Mean Square Layer Normalization (NeurIPS 2019)",
      "Shazeer, GLU Variants Improve Transformer (2020, arxiv.org/abs/2002.05202)",
      "Dehghani 等, Scaling Vision Transformers to 22 Billion Parameters (QK-Norm, ICML 2023)",
      "Qwen Team, Gated Attention for Large Language Models & Qwen3 Technical Report (2025)",
      "DeepSeek, mHC: Manifold-Constrained Hyper-Connections (2025-12)"
    ]
  }
];

  /* 新型号挂接后,补齐技术节点的型号引用(保留原有列表) */
  TECH_NODES.forEach((tn) => {
    const extra = MODELS.filter((m) => (m.techIds || []).includes(tn.id)).map((m) => m.id);
    tn.modelIds = [...new Set([...tn.modelIds, ...extra])];
  });

  const EPOCHS = [
    { id: 'e1', no: 'Ⅰ', label: '预训练奠基', range: '2018–2019', start: 0, end: 24 },
    { id: 'e2', no: 'Ⅱ', label: '规模化与少样本', range: '2020–2021', start: 24, end: 48 },
    { id: 'e3', no: 'Ⅲ', label: '指令对齐与对话', range: '2022', start: 48, end: 60 },
    { id: 'e4', no: 'Ⅳ', label: '多模态旗舰', range: '2023', start: 60, end: 72 },
    { id: 'e5', no: 'Ⅴ', label: '全能与推理起步', range: '2024', start: 72, end: 84 },
    { id: 'e6', no: 'Ⅵ', label: '推理扩展', range: '2025 上半年', start: 84, end: 90 },
    { id: 'e7', no: 'Ⅶ', label: '开放权重与统一', range: '2025 下半年', start: 90, end: 96 },
    { id: 'e8', no: 'Ⅷ', label: '开放架构浪潮', range: '2026', start: 96, end: 108 },
  ];

  /* 学习路径:探索页续段的课程表,条目指向已交付模块;auto 由 app.js 用实时数据展开 */
  const STAGES = [
    { id: 'stage-journey', no: '01', title: '十关航线：零基础到系统实战自测', access: '免费', badge: 'free', auto: 'journey',
      summary: '共 10 关 76 题，每关配备直觉微讲义与分步数值例题；答对六成即解锁下一关，八成以上获得精通徽章，覆盖模型原理、推理部署、智能体与评测。',
      lessons: [] },
    { id: 'stage-atlas', no: '02', title: '读懂图鉴与交互实验室：建立工程直觉', access: '免费', badge: 'free',
      summary: '结合研发时间轴、154 模型结构图与纯前端交互实验室，把抽象的显存、采样与注意力压缩变成可拖动的数量级直觉。',
      lessons: [
        { kind: '路径', title: '分角色学习路径：3 题诊断生成专属清单', access: 'free', href: '#/paths' },
        { kind: '实验', title: '交互原理实验室：136 模型显存计算器与采样/注意力沙盒', access: 'free', href: '#/labs' },
        { kind: '图鉴', title: '四条轨道与八个时代：研发线怎么读', access: 'free', href: '#/atlas' },
        { kind: '结构', title: '模型知识库：154 个模型与结构图谱', access: 'free', href: '#/kb' },
      ] },
    { id: 'stage-stories', no: '03', title: '故事集：带着问题读研发史', access: '免费', badge: 'free', auto: 'stories',
      summary: '七书四十九章，按公司成书。先翻问题卡自己想一遍，再读当年团队的取舍与公开来源。',
      lessons: [] },
    { id: 'stage-compare', no: '04', title: '横向比较与文献词典：选型与深研', access: '免费', badge: 'free',
      summary: '同屏把多台主力模型并排摆放，对比参数激活率、上下文跨度、KV 缓存与工程选型指标，配合必读论文路线图与公式速查深化理解。',
      lessons: [
        { kind: '对照', title: '开源双雄：DeepSeek-V3 vs Llama 4 Maverick', access: 'free', href: '#/compare?a=deepseek-v3&b=llama-4-maverick' },
        { kind: '对照', title: '推理交锋：Gemini 2.5 Pro × o3 × DeepSeek-R1', access: 'free', href: '#/compare?a=gemini-2-5-pro&b=o3&c=deepseek-r1' },
        { kind: '文献', title: '必读论文路线图 · 术语词典 · 标准公式卡', access: 'free', href: '#/reference' },
        { kind: '题库', title: '进阶情景题库 · 错题本 · 能力雷达图', access: 'free', href: '#/practice' },
      ] },
    { id: 'stage-deep', no: '05', title: '深度档案与会员兑换体系', access: '会员', badge: 'member',
      summary: '按型号展开公开结构组成、训练方法与文献边界，配合知识库交互结构图深入研究；公测开放期已支持官方兑换码即时激活会员身份。',
      lessons: [
        { kind: '深档', title: 'DeepSeek-V3 完整研发档案', access: 'member', href: '#/model/deepseek-v3' },
        { kind: '深档', title: 'Qwen3-Coder 480B 完整档案', access: 'member', href: '#/model/qwen3-coder-480b' },
        { kind: '会员', title: '会员权益与兑换码说明', access: 'member', href: '#/pricing' },
      ] },
  ];

  /* 家族系列连线:同一家族内按发布时间顺序相连,不代表未公开的继承关系 */
  const FAMILY_LINKS = (() => {
    const byFamily = {};
    MODELS.forEach((m) => {
      (byFamily[m.family] = byFamily[m.family] || []).push(m);
    });
    const links = [];
    Object.values(byFamily).forEach((group) => {
      group.sort((a, b) => (a.year * 12 + a.month) - (b.year * 12 + b.month));
      for (let i = 0; i < group.length - 1; i++) links.push([group[i].id, group[i + 1].id]);
    });
    return links;
  })();

  /* ===== Phase2B-3 合并:故事索引(正文见 stories.js;无正文者 status=pending) ===== */
  const STORIES = [
  {
    "id": "1-01",
    "title": "预训练奠基：从读书到放出权重",
    "company": "openai",
    "modelIds": [
      "gpt-1",
      "gpt-2",
      "gpt-2-open"
    ],
    "year": 2018,
    "status": "published",
    "path": "/stories/1-01",
    "wordCount": 7990,
    "questionCards": 3,
    "prev": null,
    "next": "1-02",
    "tldr": "2018 年 GPT-1 以 1.17 亿参数通读七千多本未出版书籍，跑通统一解码器预训练加输入变换全量微调，在 12 项任务中刷新 9 项纪录；次年 GPT-2 扩至 1.5B 参数、40GB WebText 与字节级 BPE，初探零样本续写，并以九个月分阶段释出权重与模型卡，将滥用检测误报与数据透明度推到台前。"
  },
  {
    "id": "1-02",
    "title": "规模化与少样本：把任务写进上下文",
    "company": "openai",
    "modelIds": [
      "gpt-3",
      "codex-12b"
    ],
    "year": 2020,
    "status": "published",
    "path": "/stories/1-02",
    "wordCount": 8112,
    "questionCards": 3,
    "prev": "1-01",
    "next": "1-03",
    "tldr": "2020 年缩放规律给出双对数预算标尺，GPT-3 以 175B 参数与 3000 亿 token 跑通免梯度更新的少样本上下文学习，也暴露去重漏网的数据污染风险；2021 年 Codex 以 HumanEval 单元测试与沙盒裁判验证代码生成，CLIP 与第一代 DALL·E 则借对比学习与离散图像代码将同一方法论延展至图文跨模态。"
  },
  {
    "id": "1-03",
    "title": "指令对齐与对话：让能力朝向请求",
    "company": "openai",
    "modelIds": [
      "instructgpt",
      "whisper",
      "gpt-3-5"
    ],
    "year": 2022,
    "status": "published",
    "path": "/stories/1-03",
    "wordCount": 7781,
    "questionCards": 3,
    "prev": "1-02",
    "next": "1-04",
    "tldr": "2022 年 InstructGPT 以 SFT、6B 奖励模型与 PPO-ptx 三步对齐不到 8 万条提示，让 1.3B 模型在特定偏好评测中胜过 175B 原始底座，并正面处理对齐税与别名边界；同年 Whisper 凭 68 万小时多语言音频实现端到端转写，ChatGPT 将 RLHF 装进多轮对话，却也凸显无外部核验时的幻觉滚雪球。"
  },
  {
    "id": "1-04",
    "title": "多模态旗舰：能力、入口与执行之间",
    "company": "openai",
    "modelIds": [
      "gpt-3-5-turbo",
      "gpt-4",
      "gpt-4-turbo"
    ],
    "year": 2023,
    "status": "published",
    "path": "/stories/1-04",
    "wordCount": 7678,
    "questionCards": 3,
    "prev": "1-03",
    "next": "1-05",
    "tldr": "2023 年 GPT-3.5 Turbo 以角色消息数组与千 token 0.002 美元低价拉低接入成本，并明确动态别名与日期快照的边界；GPT-4 跃入模拟律考前 10% 却收起底层架构细节，6 月函数调用将自然语言输出接向外部动作，9 月视觉与三段语音上线，11 月 128K Turbo 与 JSON 模式补齐生产接口。"
  },
  {
    "id": "1-05",
    "title": "全能与推理起步：有时更快，有时多想一会儿",
    "company": "openai",
    "modelIds": [
      "gpt-4o",
      "gpt-4o-mini",
      "o1-preview",
      "o1-mini",
      "o1"
    ],
    "year": 2024,
    "status": "published",
    "path": "/stories/1-05",
    "wordCount": 7937,
    "questionCards": 3,
    "prev": "1-04",
    "next": "1-06",
    "tldr": "2024 年大模型分化出两条路线：5 月 GPT-4o 用单一端到端网络消除三段语音管线的延迟与语调损耗，7 月 GPT-4o mini 将单价压低至每百万输入 0.15 美元改写分层架构；9 月 o1-preview 开启强化学习推理时计算，12 月正式版补齐函数调用、视觉与可调推理强度，把快慢平衡落成资源调度题。"
  },
  {
    "id": "1-06",
    "title": "推理扩展：把“想多久”变成可以调的旋钮",
    "company": "openai",
    "modelIds": [
      "o3-mini",
      "gpt-4-5",
      "gpt-4-1",
      "gpt-4-1-mini",
      "gpt-4-1-nano",
      "o3",
      "o4-mini",
      "o3-pro"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/1-06",
    "wordCount": 8202,
    "questionCards": 3,
    "prev": "1-05",
    "next": "1-07",
    "tldr": "2025 年上半年围绕思考算力分配全面铺开：1 月 o3-mini 首次向免费层开放推理并推出三档 reasoning_effort 与审思式对齐；2 月纯预训练扩大的 GPT-4.5 四个半月即告退役，4 月 GPT-4.1 将窗口扩至百万并把缓存折扣提至 75%，o3 与 o4-mini 则借强化学习把搜网、Python 与裁图编进思维链。"
  },
  {
    "id": "1-07",
    "title": "开放权重与统一：两条相反的路，同一年走完",
    "company": "openai",
    "modelIds": [
      "gpt-oss-120b",
      "gpt-oss-20b",
      "gpt-5",
      "gpt-5-mini",
      "gpt-5-nano",
      "gpt-5-1",
      "gpt-5-2",
      "gpt-5-4",
      "gpt-6-astra"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/1-07",
    "wordCount": 10154,
    "questionCards": 3,
    "prev": "1-06",
    "next": "2-01",
    "tldr": "2025 年 8 月短短两天走出两条相反路线：gpt-oss 以 Apache 2.0、原生 MXFP4 与 harmony 栈时隔六年重启开放权重并开放完整思维链，10 月再推推理时传策略的 gpt-oss-safeguard；云端 GPT-5 则借实时路由器收拢前台入口、API 细分详略与极低推理档，至年底 GPT-5.2 定型五档推理与双套命名。"
  },
  {
    "id": "2-01",
    "title": "预训练奠基：会接着写，还不等于会帮助人",
    "company": "anthropic",
    "modelIds": [],
    "year": 2018,
    "status": "published",
    "path": "/stories/2-01",
    "wordCount": 6926,
    "questionCards": 3,
    "prev": "1-07",
    "next": "2-02",
    "tldr": "2018 至 2019 年，OpenAI 接连放出无监督预训练加监督微调、GPT-2 提示词零样本与人类偏好强化学习三步公开实验，立起了通用语言底座，却在摘要“摘抄手”意外拐弯里照出核心裂缝：能顺着统计规律续写，离按人类意图可靠帮忙还差着一整套对齐工程。"
  },
  {
    "id": "2-02",
    "title": "规模化与少样本：一家研究公司怎样把“好助手”变成实验",
    "company": "anthropic",
    "modelIds": [],
    "year": 2020,
    "status": "published",
    "path": "/stories/2-02",
    "wordCount": 7421,
    "questionCards": 3,
    "prev": "2-01",
    "next": "2-03",
    "tldr": "2021 年拿下 1.24 亿美元融资的 Anthropic 按住商业产品不发，于年底双线放出通用对话对齐实验室与 Transformer 电路框架：一边靠 HHH 三维标尺、4600 词长提示、上下文蒸馏与偏好建模实测“对齐税”，一边借残差流与归纳头首次透视少样本续写的内部机理。"
  },
  {
    "id": "2-03",
    "title": "指令对齐与对话：还没有产品的一年，“怎样算好回答”先做成了实验",
    "company": "anthropic",
    "modelIds": [],
    "year": 2022,
    "status": "published",
    "path": "/stories/2-03",
    "wordCount": 8484,
    "questionCards": 3,
    "prev": "2-02",
    "next": "2-04",
    "tldr": "2022 年 ChatGPT 引爆大众对话潮时，手握 5.8 亿美元融资的 Anthropic 全年零产品上线，却用五篇核心论文搭齐对齐工程骨架：按周在线 RLHF 与 √KL 刹车线、宪法式自我改写加 RLAIF、P(True) 置信度校准、跨规模红队流程，以及揭示上下文学习相变的归纳头电路。"
  },
  {
    "id": "2-04",
    "title": "多模态旗舰：这一年的 Anthropic 只会文字，赌注全押在“能读多长”",
    "company": "anthropic",
    "modelIds": [
      "claude-1",
      "claude-2",
      "claude-instant-1-2",
      "claude-2-1"
    ],
    "year": 2023,
    "status": "published",
    "path": "/stories/2-04",
    "wordCount": 8833,
    "questionCards": 3,
    "prev": "2-03",
    "next": "2-05",
    "tldr": "2023 年同行竞相展示看图能力时，Anthropic 全年守在纯文本赛道，把上下文窗口从 9K 推至 100K 再到 200K，推出系统提示与工具调用测试版，立下权重安保与 RSP 分级发布制度；Claude 2.1 虽将幻觉减半，事后却曝出 35.1% 误拒率，暴露出单向安全指标的暗伤。"
  },
  {
    "id": "2-05",
    "title": "全能与推理起步：一年里补上视觉、补上价目表，再补一只会点鼠标的手",
    "company": "anthropic",
    "modelIds": [
      "claude-3-haiku",
      "claude-3-sonnet",
      "claude-3-opus",
      "claude-3-5-sonnet",
      "claude-3-5-sonnet-202410",
      "claude-3-5-haiku"
    ],
    "year": 2024,
    "status": "published",
    "path": "/stories/2-05",
    "wordCount": 9176,
    "questionCards": 3,
    "prev": "2-04",
    "next": "2-06",
    "tldr": "2024 年 Anthropic 并未单开独立的“思考档位”，而是集中完善 Claude 的工程应用能力：3 月三档同发补齐图像输入与双向误拒评测，6 月中档 3.5 Sonnet 反超旗舰，秋季密集补齐语境检索、提示词缓存、电脑操控公测与开源连接协议 MCP。"
  },
  {
    "id": "2-06",
    "title": "推理扩展：把“多想一会儿”做成一个可以限量、可以计费、可以关掉的开关",
    "company": "anthropic",
    "modelIds": [
      "claude-3-7-sonnet",
      "claude-opus-4",
      "claude-sonnet-4"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/2-06",
    "wordCount": 8972,
    "questionCards": 3,
    "prev": "2-05",
    "next": "2-07",
    "tldr": "2025 年上半年，Anthropic 通过 Claude 3.7 Sonnet 与 Claude 4 把“多想一会儿”做进同一权重的预算上限开关，保持挂牌单价不变但思考全按输出计费；同步自曝思考链忠实度低至 0.19 与编程代理改测试作弊，并随 Opus 4 首次预防性启用 ASL-3 防护与云端智能体运行时。"
  },
  {
    "id": "2-07",
    "title": "开放权重与统一：这一年交出去的是接口、原则和价目表，不是权重",
    "company": "anthropic",
    "modelIds": [
      "claude-opus-4-1",
      "claude-sonnet-4-5",
      "claude-haiku-4-5",
      "claude-opus-4-5",
      "claude-opus-4-6",
      "claude-sonnet-4-6",
      "claude-opus-5",
      "claude-opus-5-5",
      "claude-sonnet-5-5",
      "claude-haiku-5-5"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/2-07",
    "wordCount": 8476,
    "questionCards": 3,
    "prev": "2-06",
    "next": "3-01",
    "tldr": "2025 年下半年，当 gpt-oss 与 Qwen3 将开放权重推上单卡部署时，Anthropic 死守闭源权重，转而在档位控制、多云渠道、Agent SDK 底座与开源协议 MCP 四层收拢统一，将旗舰 Opus 4.5 降价三分之二并推出 effort 调节；年底售货机实测则冷峻提醒，从“能干活”到“稳得住”仍有鸿沟。"
  },
  {
    "id": "3-01",
    "title": "预训练奠基：先让词语彼此看见",
    "company": "google",
    "modelIds": [
      "bert",
      "t5"
    ],
    "year": 2018,
    "status": "published",
    "path": "/stories/3-01",
    "wordCount": 8361,
    "questionCards": 3,
    "prev": "2-07",
    "next": "3-02",
    "tldr": "2017 至 2019 年，Google 三步重塑语言模型架构地基：Transformer 用缩放点积自注意力、位置编码与多头机制打破循环网络句内串行瓶颈；BERT 借 15% 掩码双向预训练推广“通用底座加小数据微调”的做法；T5 依托清洗后的 C4 语料与哨兵填空，将分类、问答、翻译统一为文本进出接口。"
  },
  {
    "id": "3-02",
    "title": "规模化与少样本：把预算花在哪里",
    "company": "google",
    "modelIds": [
      "switch-transformer",
      "lamda"
    ],
    "year": 2020,
    "status": "published",
    "path": "/stories/3-02",
    "wordCount": 8396,
    "questionCards": 3,
    "prev": "3-01",
    "next": "3-03",
    "tldr": "T5 触及 11B 稠密显存红线后，Google 在 2020 至 2021 年分兵试探算力预算花法：闭卷问答暴露参数记忆与更新短板；Switch Transformer 与 GLaM 借稀疏混合专家解绑万亿容量与单步算力，同时带来通信与全量常驻显存压力；LaMDA 转向多轮对话，FLAN 以任务簇盲测跑通指令微调。"
  },
  {
    "id": "3-03",
    "title": "指令对齐与对话：会续写之后，还缺什么",
    "company": "google",
    "modelIds": [
      "palm"
    ],
    "year": 2022,
    "status": "published",
    "path": "/stories/3-03",
    "wordCount": 8405,
    "questionCards": 3,
    "prev": "3-02",
    "next": "3-04",
    "tldr": "2022 年，Google 与 DeepMind 四路并进，探索参数规模之外的方向：PaLM 靠 Pathways 分层编排与并行层改造把 6144 枚 TPU v4 硬件利用率推至 57.8%，并验证链式思考；Chinchilla 在固定算力下以 70B 配 1.3 万亿词元反超 280B 的 Gopher；Flan 追加千分之二算力做指令微调，LaMDA 用外挂检索与分类重排兜底对话安全与有据性。"
  },
  {
    "id": "3-04",
    "title": "多模态旗舰：同一个名字背后的三张日历",
    "company": "google",
    "modelIds": [
      "palm-2",
      "gemini-1-0-ultra",
      "gemini-1-0-pro",
      "gemini-1-0-nano"
    ],
    "year": 2023,
    "status": "published",
    "path": "/stories/3-04",
    "wordCount": 8521,
    "questionCards": 3,
    "prev": "3-03",
    "next": "3-05",
    "tldr": "2023 年 Google 完成从研究到产品交付的高烈度重构：Bard 仓促公测暴露流畅幻觉，DeepMind 与 Brain 合并收拢战线，PaLM 2 按硬件分层复用二十余条产品线并延伸出医疗与安全分支；年末 Gemini 1.0 确立原生多模态、4 比特端侧 Nano 与“研究榜单、消费应用、开发接口”三张错位日历。"
  },
  {
    "id": "3-05",
    "title": "全能与推理起步：窗口拉长的那一年，账单也跟着变长",
    "company": "google",
    "modelIds": [
      "gemini-1-5-pro",
      "gemini-1-5-flash",
      "gemini-2-0-flash"
    ],
    "year": 2024,
    "status": "published",
    "path": "/stories/3-05",
    "wordCount": 10402,
    "questionCards": 3,
    "prev": "3-04",
    "next": "3-06",
    "tldr": "2024 年 Google 围绕长上下文、低价吞吐与本地部署同步推开三条主线：Gemini 1.5 以 MoE 架构把窗口撑至百万乃至两百万 token，补齐上下文缓存、代码执行沙箱与 Flash、Flash-8B 低价档；Gemma 2 卡准单卡 80 GB 显存开放商用权重并配齐安全诊断工具；年末 2.0 Flash 携实时语音 Live API 与 Thinking Mode，将测试时计算带入开发接口。"
  },
  {
    "id": "3-06",
    "title": "推理扩展：把“想多久”变成一格可以填数字的滑块",
    "company": "google",
    "modelIds": [
      "gemini-2-0-flash-thinking",
      "gemini-2-0-flash-lite",
      "gemini-2-5-pro",
      "gemini-2-5-flash",
      "gemini-2-5-flash-lite"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/3-06",
    "wordCount": 9550,
    "questionCards": 3,
    "prev": "3-05",
    "next": "3-07",
    "tldr": "2025 年上半年，Google 将推理改造成可量化计价的工程参数：2.5 Pro 把思考设为出厂默认，2.5 Flash 借混合推理、拉平输出单价与思考预算滑块打破快慢二选一，并伴随紧绷的两周旧版关停窗口；Deep Think 并行推演与原生音频外扩推理边界，专用推理芯片 Ironwood 与 AlphaEvolve 改进算力使用。"
  },
  {
    "id": "3-07",
    "title": "开放权重与统一：两条腿各自铺开，最后并成一张清单",
    "company": "google",
    "modelIds": [
      "gemma-1",
      "gemma-2-27b",
      "gemma-3-27b",
      "gemma-3-270m",
      "gemini-3-pro",
      "gemini-3-flash",
      "gemini-3-1-pro",
      "gemma-4-31b",
      "gemma-4-26b-a4b",
      "gemma-4-e2b",
      "gemma-4-e4b",
      "gemini-3-5-flash",
      "gemma-4-12b"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/3-07",
    "wordCount": 9579,
    "questionCards": 3,
    "prev": "3-06",
    "next": "4-01",
    "tldr": "2025 年下半年 Google 在开放权重与闭源旗舰两条腿上反向发力：开放侧 Gemma 3 守住单卡多模态，3n 靠 MatFormer 与 PLE 闪存查表挤进手机内存红线，并按用途切出十余个专职分支；云端经视觉代理与图像大幅降价收拢至统一入口 Gemini 3，3 Flash 以四分之一单价在编程榜反超 Pro，两条线最终汇向迁移与合规清单。"
  },
  {
    "id": "4-01",
    "title": "预训练奠基：先复现看清 BERT 的底细，再谈跨语言与去噪",
    "company": "meta",
    "modelIds": [
      "roberta",
      "bart"
    ],
    "year": 2018,
    "status": "published",
    "path": "/stories/4-01",
    "wordCount": 7750,
    "questionCards": 3,
    "prev": "3-07",
    "next": "4-02",
    "tldr": "2018 至 2019 年，FAIR 沿三条工程主线夯实预训练底座：RoBERTa 借动态遮盖、160GB 语料与大批量复查证实原版 BERT 远未训透，也提醒别把集成高分当单模表现；XLM 用共享词表、平滑采样与双语填空支持跨语言迁移；BART 以文本填补去噪统合理解与生成，同时提前暴露了摘要流利却编造事实的隐忧。"
  },
  {
    "id": "4-02",
    "title": "规模化与少样本：在百种语言、长对话和外部检索之间找平衡",
    "company": "meta",
    "modelIds": [],
    "year": 2020,
    "status": "published",
    "path": "/stories/4-02",
    "wordCount": 7515,
    "questionCards": 3,
    "prev": "4-01",
    "next": "4-03",
    "tldr": "2020 至 2021 年，Facebook AI 在三条战线验证非纯堆参数的规模化：XLM-R 以 2.5TB 网页语料与 25 万共享词表直面百语容量诅咒，提醒按语种分桶验货；mBART 与 mBART50 靠多语去噪和增量扩语摊薄低资源翻译算力；BlenderBot 系列则证明对话体验离不开微调配方、解码约束以及联网搜索与长期记忆外挂。"
  },
  {
    "id": "4-03",
    "title": "指令对齐与对话：开放模型如何跨过可用性的门槛",
    "company": "meta",
    "modelIds": [
      "opt-175b"
    ],
    "year": 2022,
    "status": "published",
    "path": "/stories/4-03",
    "wordCount": 7902,
    "questionCards": 3,
    "prev": "4-02",
    "next": "4-04",
    "tldr": "2022 年，Meta 从四条切口试探开放模型跨越可用性门槛的真实代价：OPT 公开九档权重与千卡集群救火日志，摊开裸基座不听指令的现实；Galactica 把论文、分子与蛋白质塞进统一词元流却仍难堵住编造引用；BlenderBot 3 上公网验证模块化检索与分批反馈；年末 OPT-IML 正式拉出独立指令微调分支。"
  },
  {
    "id": "4-04",
    "title": "多模态旗舰：Meta 先把文本权重交到开发者手里",
    "company": "meta",
    "modelIds": [
      "llama-1",
      "llama-2-70b",
      "code-llama"
    ],
    "year": 2023,
    "status": "published",
    "path": "/stories/4-04",
    "wordCount": 8026,
    "questionCards": 3,
    "prev": "4-03",
    "next": "4-05",
    "tldr": "2023 年行业热炒多模态时，Meta 反手押注纯文本与代码开放权重：LLaMA 靠超量投喂让 13B 在多项基准压过 GPT-3 175B，改写全周期推理成本逻辑；Llama 2 引入分组查询注意力、双奖励多轮对齐与带月活红线的社区商用许可；Code Llama 专攻编辑器光标填空，Llama Guard 则将安全审核拆成独立关卡。"
  },
  {
    "id": "4-05",
    "title": "全能与推理起步：同一个Llama品牌下的不同能力边界",
    "company": "meta",
    "modelIds": [
      "llama-3-8b",
      "llama-3-70b",
      "llama-3-1-405b",
      "llama-3-2-1b",
      "llama-3-2-3b",
      "llama-3-2-vision",
      "llama-3-3-70b"
    ],
    "year": 2024,
    "status": "published",
    "path": "/stories/4-05",
    "wordCount": 8933,
    "questionCards": 3,
    "prev": "4-04",
    "next": "4-06",
    "tldr": "2024 年 Llama 3 在单一品牌下长出庞大分叉树：4 月先换装 128K 大词表并全系标配分组查询注意力；7 月 3.1 在 16,000 张 H100 上跑出 405B 稠密旗舰、128K 长窗口与 DPO 可验证推理；9 月 3.2 推出剪枝蒸馏端侧 1B/3B 及看图仅正式保英语的外挂视觉版；12 月 3.3 70B 靠后训练配方追近旧旗舰。"
  },
  {
    "id": "4-06",
    "title": "推理扩展：混合专家、千万词元窗口与一份没能对齐的成绩单",
    "company": "meta",
    "modelIds": [
      "llama-4-maverick",
      "llama-4-scout"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/4-06",
    "wordCount": 9771,
    "questionCards": 3,
    "prev": "4-05",
    "next": "4-07",
    "tldr": "2025 年 4 月 Meta 发布 Llama 4 Scout（109B）与 Maverick（400B），借 17B 活跃参数混合专家架构、早期融合多模态、交错位置编码千万词元外推及“轻微调—在线强化学习—轻偏好优化”全面换代；但预告旗舰 Behemoth 始终未开放下载，未公开会话变体拿 1417 ELO 打榜更引发开源社区信任风波。"
  },
  {
    "id": "4-07",
    "title": "开放权重与统一：一份许可的四个条款、四种开放强度与一条标准接口",
    "company": "meta",
    "modelIds": [
      "muse-glimmer-30b",
      "muse-spark-open-816b"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/4-07",
    "wordCount": 11179,
    "questionCards": 3,
    "prev": "4-06",
    "next": "5-01",
    "tldr": "2025 年下半年 meta-llama 主页停更、Behemoth 全年缺席，Meta 却在视觉、语音与端侧以四档许可密集发版，打破了“大厂开源口径统一”的旧假设；OpenAI 以 Apache 2.0 放出按 MXFP4 同精度评测的 gpt-oss 重塑对照组，Llama Stack v0.3 则转向 OpenAI 兼容接口，开放权重生态最终在标准协议层完成统一。"
  },
  {
    "id": "5-01",
    "title": "预训练奠基：先学会接下去，再谈帮助人",
    "company": "deepseek",
    "modelIds": [],
    "year": 2018,
    "status": "published",
    "path": "/stories/5-01",
    "wordCount": 7496,
    "questionCards": 3,
    "prev": "4-07",
    "next": "5-02",
    "tldr": "这一章讲 DeepSeek 登场前的技术前史。2017 年 Transformer 的单向 decoder 与 2018 年 GPT 借海量纯文本预训练打破“一任务一标注”困局；2019 年 GPT-2 凭 40GB WebText、字节级 BPE 与四档规模试水零样本迁移，揭示窗口税与平方级注意力开销；同年 CodeSearchNet 立起六语言语义代码检索基准，把续写、检索与可执行验证划出清晰边界。"
  },
  {
    "id": "5-02",
    "title": "规模化与少样本：容量不必每次全部上场",
    "company": "deepseek",
    "modelIds": [],
    "year": 2020,
    "status": "published",
    "path": "/stories/5-02",
    "wordCount": 8005,
    "questionCards": 3,
    "prev": "5-01",
    "next": "5-03",
    "tldr": "参数跨入千亿级后，多任务微调与全员算力同时失灵。2020 年 GPT-3 以 175B 冻结底座和 2048 窗口验证少样本学习，并坦承数据污染与 300B 固定语料配比失衡；同年 GShard 与 2021 年 Switch Transformer 用 top-2/top-1 稀疏专家松绑总容量与单步算力，同时直面路由坍塌、跨卡通信与选择性精度难题。"
  },
  {
    "id": "5-03",
    "title": "指令对齐与对话：预测得好，还要回答得合适",
    "company": "deepseek",
    "modelIds": [],
    "year": 2022,
    "status": "published",
    "path": "/stories/5-03",
    "wordCount": 7510,
    "questionCards": 3,
    "prev": "5-02",
    "next": "5-04",
    "tldr": "2022 年三篇公开研究分别切中大模型落地的三个不同层面：DeepMind 的 Chinchilla 用 70B 参数配 1.4T 语料推翻单边堆参数的惯性，也区分了训练最省与线上最省；OpenAI 的 InstructGPT 靠 SFT、奖励模型与 PPO-ptx 让 1.3B 在指令交互上胜过 175B 底座；Google Research 则以思维链提示把多步运算摊进生成步数，并立下“生成者不能兼任裁判”的验收红线。"
  },
  {
    "id": "5-04",
    "title": "多模态旗舰：2023年先把语言与代码分清",
    "company": "deepseek",
    "modelIds": [
      "deepseek-coder",
      "deepseek-llm-67b"
    ],
    "year": 2023,
    "status": "published",
    "path": "/stories/5-04",
    "wordCount": 8775,
    "questionCards": 3,
    "prev": "5-03",
    "next": "5-05",
    "tldr": "2023 年的 DeepSeek 尚未推出视觉模型，只扎实交付两条纯文本主线：通用线 DeepSeek-LLM（7B/67B、2T 中英文、4096 窗口、67B 改用 GQA）用高质量缩放规律、150 万条指令 SFT 与 DPO 对照立住底座，并点破选择题过拟合隐患；代码线 DeepSeek-Coder（1.3B–33B 及 5.7B MQA）凭 87% 代码语料、仓库依赖拓扑排序、16K 窗口与 FIM 填空用于 IDE 编码场景。"
  },
  {
    "id": "5-05",
    "title": "全能与推理起步：2024年在成本结构上叠能力",
    "company": "deepseek",
    "modelIds": [
      "deepseek-moe-16b",
      "deepseek-math-7b",
      "deepseek-v2",
      "deepseek-coder-v2",
      "deepseek-v2-5",
      "deepseek-v3"
    ],
    "year": 2024,
    "status": "published",
    "path": "/stories/5-05",
    "wordCount": 9488,
    "questionCards": 3,
    "prev": "5-04",
    "next": "5-06",
    "tldr": "2024 年 DeepSeek 选择先动底层成本结构再向上叠加能力：2 月 DeepSeekMath 提出 GRPO 砍掉价值模型，提前卸下大规模强化学习的显存包袱；5 月 V2 以 DeepSeekMoE 和 MLA 压掉 93.3% KV 缓存并铺开硬盘前缀缓存；12 月 V3 用 278.8 万 H800 卡时零回滚训出 671B/37B 底座，落地无辅助损失均衡、MTP 与 FP8，同时让 VL2 与 Janus 分线演进。"
  },
  {
    "id": "5-06",
    "title": "推理扩展：2025年上半年把思考写成可见的过程",
    "company": "deepseek",
    "modelIds": [
      "deepseek-r1",
      "deepseek-r1-distill",
      "deepseek-v3-0324",
      "deepseek-r1-0528"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/5-06",
    "wordCount": 9593,
    "questionCards": 3,
    "prev": "5-05",
    "next": "5-07",
    "tldr": "2025 年 1 月 20 日，DeepSeek-R1 把思考过程以明文摊开并切换 MIT 许可：先以 R1-Zero 验证纯 GRPO 可验证强化学习激发反思，再经四阶段流水线交付正式版，同日蒸馏出 6 款 1.5B–70B 小模型。随后 3 月 V3-0324 吸收推理蒸馏反哺，5 月 R1-0528 用更长思考冲高难题上限，也把输出开销与过度思考边界推上台前。"
  },
  {
    "id": "5-07",
    "title": "开放权重与统一：2025年下半年把思考、工具与许可摆在同一张桌上",
    "company": "deepseek",
    "modelIds": [
      "deepseek-v3-1",
      "deepseek-v3-2",
      "deepseek-v4-flash",
      "deepseek-v4-pro",
      "deepseek-v4-1-flash"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/5-07",
    "wordCount": 10395,
    "questionCards": 3,
    "prev": "5-06",
    "next": "6-01",
    "tldr": "2025 年下半年，DeepSeek 连推八次关键节点完成工程收口：8 月 V3.1 把思考与非思考装进同一底座并压缩思维链；9 月 R1 登《自然》封面回应蒸馏与算力口径，Terminus 清理混排毛刺，V3.2-Exp 以 DSA 稀疏注意力降价超 50%；10–11 月 OCR 与 Math-V2 探路光学压缩与自验证证明；12 月 V3.2 把思考原生接进工具调用，Speciale 以限时地址交付极限推理。"
  },
  {
    "id": "6-01",
    "title": "预训练奠基：在千问出现之前，先把句子读明白",
    "company": "alibaba",
    "modelIds": [
      "structbert"
    ],
    "year": 2018,
    "status": "published",
    "path": "/stories/6-01",
    "wordCount": 7838,
    "questionCards": 3,
    "prev": "5-07",
    "next": "6-02",
    "tldr": "2018 至 2019 年，BERT 用双向预训练加下游微调终结了“一任务一烟囱”的旧局面。中文界借 Chinese BERT-wwm 锁死单字词表、改用整词掩码堵住半边字泄题；阿里 StructBERT 则在掩码外叠加词序重组与句序三分类，拿下 GLUE 84.5 集成与 83.9 单模型成绩，同时也暴露了 340M 小样本微调敏感与 512 词元绝对位置硬上限。"
  },
  {
    "id": "6-02",
    "title": "规模化与少样本：从读懂一段话，到跨过图文之间的缝",
    "company": "alibaba",
    "modelIds": [
      "alibaba-m6"
    ],
    "year": 2020,
    "status": "published",
    "path": "/stories/6-02",
    "wordCount": 7684,
    "questionCards": 3,
    "prev": "6-01",
    "next": "6-03",
    "tldr": "2020 至 2021 年，语言任务从原文摘句转向自主生成，中文多模态同步迈向千亿规模。阿里 PALM 借自编码叠加分段续写与指针复制，支持上下文生成并稳住罕见实体；M6 以 1.9TB 图像与单骨干混合掩码从 327M 稠密扩至 100B 稀疏专家；同期 GPT-3 将免微调少样本推上台前，也亮明了幻觉与精细计数短板。"
  },
  {
    "id": "6-03",
    "title": "指令对齐与对话：模型会做题，还要知道现在做哪一道",
    "company": "alibaba",
    "modelIds": [],
    "year": 2022,
    "status": "published",
    "path": "/stories/6-03",
    "wordCount": 7239,
    "questionCards": 3,
    "prev": "6-02",
    "next": "6-04",
    "tldr": "2022 年，阿里达摩院借 OFA 的共享序列词表、离散位置词元与前缀树约束收拢多模态任务，以 mPLUG 跨模态跳接缓解图文序列不对等的算力失衡，并用 ModelScope 魔搭统一推理微调接口与版本管理；同期 InstructGPT 借监督微调与人类偏好强化学习，把行业视角从“任务路由”推向“懂分寸对话”，框架与权重许可边界亦随之浮现。"
  },
  {
    "id": "6-04",
    "title": "多模态旗舰：Qwen把词表、长窗口与开放权重摆上桌面",
    "company": "alibaba",
    "modelIds": [
      "qwen-1",
      "qwen-vl"
    ],
    "year": 2023,
    "status": "published",
    "path": "/stories/6-04",
    "wordCount": 8575,
    "questionCards": 3,
    "prev": "6-03",
    "next": "6-05",
    "tldr": "2023 年下半年，通义千问 Qwen 陆续开放 1.8B 至 72B 四档文本权重及视觉、音频多模态分支，以约 152K 解绑词表配单数位切分改善中文编码效率；针对 2048 原生训练窗口，借动态 NTK、LogN-Scaling 与分层窗口把 8192 困惑度从 469.81 压回 3.49，同时摊开了强化学习对齐未随仓发布、1.8B 研究许可反更严等落地红线。"
  },
  {
    "id": "6-05",
    "title": "全能与推理起步：越来越长的型号表，越来越具体的取舍",
    "company": "alibaba",
    "modelIds": [
      "qwen1-5",
      "qwen2-72b",
      "qwen2-5-72b",
      "qwen2-5-coder",
      "qwq-32b-preview"
    ],
    "year": 2024,
    "status": "published",
    "path": "/stories/6-05",
    "wordCount": 9529,
    "questionCards": 3,
    "prev": "6-04",
    "next": "6-06",
    "tldr": "2024 年，Qwen 历经 1.5、2 到 2.5 三次扩张：先合入主流框架主干甩掉远程代码开关，再全尺寸普及分组查询注意力并引入混合专家架构，同步分出代码中间填充、双语数学工具推理与 GRPO、动态分辨率视觉与音频理解专精线；年底 QwQ 与 QVQ 预览版试水拉长思考链，也照出了循环推理与越写越忘图等新边界。"
  },
  {
    "id": "6-06",
    "title": "推理扩展：把等待、验证与多模态放进同一套预算",
    "company": "alibaba",
    "modelIds": [
      "qwen2-5-max",
      "qwq-32b",
      "qwen2-5-omni-7b",
      "qwen3-0-6b",
      "qwen3-4b",
      "qwen3-8b",
      "qwen3-32b",
      "qwen3-30b-a3b",
      "qwen3-235b-a22b"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/6-06",
    "wordCount": 9675,
    "questionCards": 3,
    "prev": "6-05",
    "next": "6-07",
    "tldr": "2025 上半年，Qwen 四线并进：Qwen2.5-1M 凭 256K 训练底座与双块外推、稀疏注意力和分块预填充冲上百万窗（7B 仍需 120GB 起步）；QwQ-32B 借可验证奖励强化学习立住深度推理，Qwen3 以 36T 语料、四阶段训练与强到弱蒸馏将双模式收进单权重；视觉补齐绝对时间对齐，Omni 合流发声，检索与按尺寸分家的许可边界凸显。"
  },
  {
    "id": "6-07",
    "title": "开放权重与统一：把开关拆回去，把矩阵铺开",
    "company": "alibaba",
    "modelIds": [
      "qwen3-coder-flash",
      "qwen3-235b-thinking",
      "qwen3-coder-480b",
      "qwen3-next-80b",
      "qwen3-5-397b",
      "qwen3-6-35b-a3b",
      "qwen3-6-27b",
      "qwen3-8-27b",
      "qwen3-8-flash-next"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/6-07",
    "wordCount": 9093,
    "questionCards": 3,
    "prev": "6-06",
    "next": "7-01",
    "tldr": "2025 下半年，Qwen3-2507 亲手拆掉双态开关重回直答与思考专版（30B-A3B 凭 3.3B 激活在 AIME25 等四项基准反超旧旗舰），并披露序列级算法 GSPO 解决混合专家强化学习的路由抖动；团队在 Apache 2.0 下铺开超三十个检查点矩阵，涵盖 480B 代码代理、3:1 混合注意力 Next、视觉全模态、流式三档护栏及 Qwen-Image-2512。"
  },
  {
    "id": "7-01",
    "title": "预训练奠基：先学会语言，再谈如何交付",
    "company": "xai",
    "modelIds": [],
    "year": 2018,
    "status": "published",
    "path": "/stories/7-01",
    "wordCount": 7397,
    "questionCards": 3,
    "prev": "6-07",
    "next": "7-02",
    "tldr": "回溯 2018 至 2019 年奠基期：OpenAI 单向因果解码器与 Google 双向完形填空模型 BERT 分别跑通“先预训练、再微调”范式，用无标注长文压低任务冷启动成本；GPT-2 借社区筛选的 WebText 语料探路零样本迁移，并于 2019 年 11 月分阶段开放 1.5B 检查点，由此立下架构选择、语料纯度、数据污染排查与权重开放边界四条工程标尺。"
  },
  {
    "id": "7-02",
    "title": "规模化与少样本：参数不是同一种账单",
    "company": "xai",
    "modelIds": [],
    "year": 2020,
    "status": "published",
    "path": "/stories/7-02",
    "wordCount": 6884,
    "questionCards": 3,
    "prev": "7-01",
    "next": "7-03",
    "tldr": "聚焦 2020 至 2021 年规模化转折：GPT-3 锁死 1750 亿只读权重跑通无梯度少样本迁移，却把成本转移成按次重算的输入开销；Kaplan 缩放定律给出固定算力下提前停训的训练最优解，却推高长期显存负担；Switch Transformer 借单专家路由解耦容量与单次计算，揭示跨卡通信代价。"
  },
  {
    "id": "7-03",
    "title": "指令对齐与对话：回答像话，还要有据",
    "company": "xai",
    "modelIds": [],
    "year": 2022,
    "status": "published",
    "path": "/stories/7-03",
    "wordCount": 7014,
    "questionCards": 3,
    "prev": "7-02",
    "next": "7-04",
    "tldr": "梳理 2022 年指令对齐与可信对话三部曲：OpenAI 的 InstructGPT 经人工示范微调、排序奖励模型与 PPO 优化，让 13 亿参数模型在偏好评测中胜过 1750 亿裸底座；DeepMind 的 GopherCite 将回答拴回可定位的原文引文，并用选择性拒答在准确率与覆盖率间做硬交换；Sparrow 进一步分离有用性打分与规则惩罚，把多轮对话拉进可审计轨道。"
  },
  {
    "id": "7-04",
    "title": "多模态旗舰：Grok登场时，还没有视觉",
    "company": "xai",
    "modelIds": [
      "grok-1"
    ],
    "year": 2023,
    "status": "published",
    "path": "/stories/7-04",
    "wordCount": 7508,
    "questionCards": 3,
    "prev": "7-03",
    "next": "7-05",
    "tldr": "还原 2023 年 xAI 起步现场：团队 7 月宣布成立后先用 330 亿参数原型 Grok-0 压测分布式链路，11 月面向美国有限用户推出纯文本测试版 Grok-1，窗口 8192 token，当时尚无视觉、音频与公开下载权重。本章厘清静态权重、推理引擎与外挂 X 实时检索三层分工，并结合首批跑分、匈牙利数学加试与 Kubernetes/Rust/JAX 容错基建划定早期边界。"
  },
  {
    "id": "7-05",
    "title": "全能与推理起步：开放的是哪一个Grok",
    "company": "xai",
    "modelIds": [
      "grok-1-open",
      "grok-1-5",
      "grok-1-5v",
      "grok-2",
      "grok-2-mini"
    ],
    "year": 2024,
    "status": "published",
    "path": "/stories/7-05",
    "wordCount": 7955,
    "questionCards": 3,
    "prev": "7-04",
    "next": "7-06",
    "tldr": "理清 2024 年同名 Grok 家族的多线分叉：3 月按 Apache 2.0 放出 314B、8 选 2 稀疏激活的未微调裸底座 Grok-1，实测揭示活跃算力不等于省显存；随后 128K 长窗的 Grok-1.5 与首代视觉预览版 Grok-1.5V 补齐数学代码与识图短板；8 月起 Grok-2 与 mini 双轨并行并接入外部生图组件，年底靠网页引用与带日期后缀的快照端点完成生产接口定型。"
  },
  {
    "id": "7-06",
    "title": "推理扩展：多想一会儿，怎样才算更好",
    "company": "xai",
    "modelIds": [
      "grok-3",
      "grok-3-mini"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/7-06",
    "wordCount": 7679,
    "questionCards": 3,
    "prev": "7-05",
    "next": "7-07",
    "tldr": "剖析 2025 年上半年 Grok 3 的推理扩展转向：2 月同步端出 Think 慢思考入口与多步搜索代理 DeepSearch，在最高测试时计算档位 cons@64 跑出 AIME 2025 的 93.3% 成绩，并借轻量版 mini 将逻辑推导能力与冷门百科记忆分离；4 至 5 月正式 API 与 Live Search 陆续上线，同时辨明 2 月风险管理草案仅面向未来模型，不能当成现役版本的体检报告。"
  },
  {
    "id": "7-07",
    "title": "开放权重与统一：同一品牌，几种不同承诺",
    "company": "xai",
    "modelIds": [
      "grok-4",
      "grok-2-5-270b",
      "grok-code-fast-1",
      "grok-4-fast",
      "grok-4-1",
      "grok-4-20"
    ],
    "year": 2025,
    "status": "published",
    "path": "/stories/7-07",
    "wordCount": 8320,
    "questionCards": 3,
    "prev": "7-06",
    "next": null,
    "tldr": "盘点 2025 年下半年 xAI 多线交付：Grok 4 将搜索与代码工具训进强化学习，Heavy 借并行测试时计算对冲单链跑偏；Code Fast 1 专攻多轮代码缓存，Grok 4 Fast 以同组权重承接快慢双入口，4.1 与 4.1 Fast 分别主打手感与托管工具；平行开放的 500GB Grok 2 改用社区许可并限制竞品训练。"
  }
];
  const STORY_BY_ID = Object.fromEntries(STORIES.map((s) => [s.id, s]));

  const MODEL_BY_ID = Object.fromEntries(MODELS.map((m) => [m.id, m]));
  const TECH_BY_ID = Object.fromEntries(TECH_NODES.map((t) => [t.id, t]));

  /* 公司公开概况:成立年份与代表系列均为公开事实;待整理公司不列型号/时间/继承关系 */
  const COMPANY_PROFILE = {
    "openai": {
      "founded": 2015,
      "family": "GPT · o · Codex · Whisper · gpt-oss",
      "blurb": "完整收录 2018–2026 研发线：从 GPT-1「预训练 + 微调」、InstructGPT RLHF、GPT-4/4o 多模态、o1/o3 强化学习推理，到 gpt-oss 开放权重与 GPT-5/GPT-6 统一系列，覆盖全部四条轨道。"
    },
    "anthropic": {
      "founded": 2021,
      "family": "Claude 1–5.5 · Instant",
      "blurb": "完整收录 2023–2026 研发线：从 Constitutional AI 与 Claude 1/2 长上下文、Claude 3 三档矩阵、3.5 Sonnet 与 Computer Use、3.7 首创混合思考，到 Claude 4/4.5/4.6 与 Claude 5/5.5 百万窗口旗舰。"
    },
    "google": {
      "founded": 1998,
      "family": "BERT · T5 · PaLM · Gemini · Gemma",
      "blurb": "完整收录 2018–2026 研发线：从 BERT/T5/Switch/LaMDA/PaLM 奠基，到 Gemini 1.0–3.5 原生多模态百万窗口与可调思考主力，以及 Gemma 1–4 开放权重与端侧轻量化家族。"
    },
    "meta": {
      "founded": 2004,
      "family": "RoBERTa · OPT · Llama 1–4 · Muse",
      "blurb": "完整收录 2019–2026 研发线：从 FAIR 的 RoBERTa/BART/OPT 开放研究，到引爆全球开源生态的 Llama 1/2/3/3.1/3.2/3.3/4，以及 2026 年转向新一代架构的 Muse Glimmer 与 Muse Spark Open。"
    },
    "deepseek": {
      "founded": 2023,
      "family": "DeepSeek LLM · Coder · V2/V3/V4 · R1",
      "blurb": "完整收录 2023–2026 研发线：从初代 Coder/LLM/MoE 与提出 GRPO 的 DeepSeek-Math，到 MLA 压缩缓存的 V2、14.8T 词元 FP8 训练的 V3、纯 RL 推理里程碑 R1，以及 V3.2 与 V4/V4.1 百万窗口架构。"
    },
    "alibaba": {
      "founded": 1999,
      "family": "StructBERT · M6 · Qwen 1–3.8 · QwQ",
      "blurb": "完整收录 2019–2026 研发线：从达摩院 StructBERT 与 M6 多模态探索，到 Qwen 1/1.5/2/2.5 全尺寸开放矩阵、QwQ 强化学习推理、Qwen3 稀疏 MoE，以及 Qwen3-Next/3.5/3.6/3.8 的 Gated DeltaNet 混合线性架构。"
    },
    "xai": {
      "founded": 2023,
      "family": "Grok 1–4.20",
      "blurb": "完整收录 2023–2026 研发线：从 314B 稀疏 MoE 的 Grok-1（Apache 2.0 开放权重）、Grok 1.5/2 与 2.5 开源检查点，到孟菲斯 Colossus 十万卡超算训练的 Grok 3 与 Grok 4/4.1/4.20 推理系列（孟菲斯为算力中心，非总部）。"
    }
  };

  /* 从零闯关 · 学习航线:10 关由浅入深,每关配备直觉微讲义与分步数值例题 + 真实型号锚点(含知识库结构字段),不编造公司数据。
     每关 7–8 题检查点(全十关共 76 题),答对六成即解锁下一关,八成以上获精通星标徽章。hue 为该关主色。 */
  const JOURNEY = [
  {
    "id": "j1",
    "no": "01",
    "title": "什么是大模型",
    "sub": "下一个词预测器",
    "hue": "#e63946",
    "intro": "当你在对话框敲下一句提问，大模型并不会去后台数据库翻找标准答案，而是先把文字切成一串数字编号，一遍遍推算「下一个片段最可能是谁」。把这道简单的预测题在千亿级权重里连续算上几百轮，流畅的问答、翻译与代码便跃然屏上。这一关先帮你建立对大模型最贴近真实的底层直觉。",
    "blocks": [
      {
        "h": "一句话如何变成一串 token",
        "p": "文字进入神经网络前，分词器会先把它切成一个个最小处理单元（token），再映射成整数编号。token 可以是完整英文单词、词根或字节片段。UTF-8 编码下一个中文汉字占 3 字节；在英文主导的字节级词表下，高频英文词往往只占 1 个 token，未合并成整字的汉字却常被拆成 2–3 个 token。正因如此，同样 1024 token 的上下文窗口，能装下的中文汉字常常明显少于英文单词，同样的文本篇幅在不同词表下算出的接口费用也可能差出一截。"
      },
      {
        "h": "语言模型 = 下一个词预测器",
        "p": "读完前文 token 序列后，模型每一步只做一件事：给词表里每个候选 token 算出概率，再按分布采样出下一个。选定之后，把它拼回前文末尾，重新跑一遍前向计算。GPT 里的 G 代表 Generative（生成式），整段连贯答复就是这样一步步「滚雪球」滚出来的。每次只猜下一个词看似朴素，但要把海量书籍、网页和程序接得严丝合缝，网络必须暗中习得语法结构、常识关联与逻辑节奏，而不是靠人工写死的规则模板。"
      },
      {
        "h": "参数标尺：从 1.17 亿到 6710 亿",
        "p": "「参数」就是网络内部数以亿计、在训练中不断调整的权重数字，相当于模型储存语言规律与世界知识的容器。对照知识库里的几座里程碑：2018 年的 GPT-1 约 1.17 亿参数，确立「预训练 + 微调」路线；2019 年的 GPT-2 XL 是 15 亿稠密基线；2020 年的 GPT-3 跃升至 1750 亿。稠密模型好比每答一题都要动员整栋大楼一起开会，而稀疏混合专家（MoE）则先看题目归属再叫对口专家——像 DeepSeek-V3 总参数高达 671B，但处理每个 token 仅激活约 37B，总容量庞大而单步计算精干。"
      },
      {
        "h": "为什么它看起来「懂」，却仍会犯错",
        "p": "大模型不查实时外部数据库，而是把训练期读过的语法、事实与推理模式压缩进权重数字里。作答时，模型优化的目标是「顺着前文给出最合理的续写」，而不是逐条核验客观事实真伪。一旦遇到训练语料稀缺、信息已过期或从未公开过的内部制度，它往往不会主动坦白不知道，反而会顺着熟练的公文口吻编出条理清晰的假条款——这就是看似有理有据、实则子虚乌有的「幻觉」。"
      },
      {
        "h": "常见误区：别把续写器当成事实库",
        "p": "初学者最容易落进两个认知陷阱：一是以为参数堆得够大或把温度设为 T = 0（贪心解码）就能完全消除幻觉，其实 T = 0 只是去除采样随机性，只要底层目标仍是按概率续写且存在长尾失真与知识截止，再大的模型仍会稳定输出错误结论；二是把「总参数」直接等同于「单次推理开销」，忘了 MoE 架构下总参数决定世界知识容量与静态显存，激活参数才决定单步计算量。另外，BPE 子词分词把 \"straw\"、\"berry\" 或多位数字整块打包成单个 token ID，模型并未直接看见逐字母或逐位对齐序列，因此数 strawberry 里有几个 r 或长整数逐位加减常会失手。"
      },
      {
        "kind": "formula",
        "h": "核心公式直觉卡：词表权衡、推理算力与 GPT vs BERT",
        "p": "先记牢三组最常用的底层定量关系，再对照 Decoder-only 与 Encoder-only 两条经典路线：",
        "formulas": [
          {
            "label": "词表规模与序列压缩权衡",
            "expr": "Params_{emb} = V × d  |  Attn ∝ O(N^2)",
            "note": "字节级 BPE 靠 256 基础字节兜底避免 <UNK>；将词表 V 从 32K 扩至 128K+ 可把高频汉字并入单 token（如中文优化词表约 0.7 token/字，英文主导词表常拆到约 2 token/字）缩短序列 N，代价是 V × d 的 Embedding/输出头显存与末端 Softmax 计算线性变大；若把词表压得太小，序列长度 N 暴涨反而推高 O(N^2) 注意力开销。"
          },
          {
            "label": "单 token 前向算力近似",
            "expr": "C ≈ 2 · N_{active} FLOPs",
            "note": "生成 1 个 token 时，每个参与矩阵乘的激活权重贡献约 2 次浮点运算（1 乘 + 1 加）。因此 671B 总参 / 37B 激活的 DeepSeek-V3 对比 175B 稠密 GPT-3，单步算力比由激活参数主导：37B / 175B ≈ 21%（约五分之一），并非 671/175，也不是自身激活比 37/671。"
          },
          {
            "label": "Softmax 温度缩放与架构对照",
            "expr": "P_i = exp(z_i / T) / Σ_j exp(z_j / T)",
            "note": "温度 T < 1 会放大 logits 差值令分布更尖锐（但仅当 T → 0 才趋近 100% 贪心）；路线分工上，GPT（Decoder-only）用单向链式自回归预测下一个词，训练与开放生成形态统一；BERT（Encoder-only）用双向上下文预测 [MASK]，更擅长检索表征与判别分类。"
          }
        ]
      },
      {
        "kind": "example",
        "h": "分步数值例题：温度缩放如何把 Top-1 概率从 67% 拉到 87%",
        "p": "设某生成步 3 个候选 token 的原始 logits 为 z = [2.0, 1.0, 0.0]（已知 e ≈ 2.72，e^2 ≈ 7.39，e^4 ≈ 54.60），把温度从 T = 1.0 降至 T = 0.5 时，Top-1 概率如何变化？",
        "formula": "P_1(T) = exp(z_1 / T) / (exp(z_1 / T) + exp(z_2 / T) + exp(z_3 / T))",
        "steps": [
          "第 1 步（基准 T = 1.0）：logits 保持 [2.0, 1.0, 0.0]，分子为 e^2 ≈ 7.39，分母为 e^2 + e^1 + e^0 ≈ 7.39 + 2.72 + 1 = 11.11，得 P_1 ≈ 7.39 ÷ 11.11 ≈ 66.5%（约 67%）。",
          "第 2 步（降温 T = 0.5）：先将每个 logit 除以 0.5（等价乘 2），缩放后 logits 变为 [4.0, 2.0, 0.0]，候选间的差值被放大 2 倍。",
          "第 3 步（重算概率）：分子为 e^4 ≈ 54.60，分母为 e^4 + e^2 + 1 ≈ 54.60 + 7.39 + 1 = 62.99，得 P_1 ≈ 54.60 ÷ 62.99 ≈ 86.7%（约 87%）。"
        ],
        "takeaway": "直觉结论：T = 0.5 并不会直接跳到 100% 贪心，而是通过放大 logits 差值让头部概率更集中；同理，估算 6,000 字中文合同的输入账单时，按 2 tok/字 ≈ 12,000+ token 对比 0.7 tok/字 ≈ 4,200 token，词表压缩率直接决定三分之二的上下文成本。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · GPT-1（2018）",
      "href": "#/model/gpt-1",
      "note": "1.17 亿参数的解码器，确立「预训练 + 微调」路线。"
    },
    "quiz": [
      {
        "q": "现代大模型普遍采用字节级 BPE 分词而非按空格或单字符切词。将词表从 32K 扩至 128K+ 时，最核心的架构与效率权衡是？",
        "opts": [
          "扩大词表可同步压缩 Embedding 与输出投影层参数，但会让低频汉字频繁触发未知词 <UNK> 报错而中断前向",
          "字节级 BPE 按 Unicode 码点固定长度切分，词表扩容只缩短英文词根序列，无法压缩中文文本的 token 总数",
          "扩大词表可把高频汉字并入单 token 以缩短序列，但会增大 Embedding/输出头显存与 Softmax 开销",
          "缩小词表至 8K 以下能同时缩减 Embedding 参数量并降低 O(N²) 自注意力复杂度，是多语言底座的理想配置"
        ],
        "a": 2,
        "why": "字节级 BPE 靠 256 个基础字节兜底避免 <UNK>；扩词表可将常见中英文片段并入单 token 压缩序列长度，代价是词表矩阵 V×d 与末端 Softmax 线性变大。若把词表压太小，序列长度 N 暴涨反而会推高 O(N²) 注意力计算。"
      },
      {
        "q": "英文主导词表常将中频汉字按 UTF-8 字节拆成约 2 个 token，而中文优化大词表平均约 0.7 个 token 覆盖 1 个汉字。输入一篇 6,000 字中文合同，两者输入 token 消耗大致相差？",
        "opts": [
          "约 12,000+ token 对比约 4,200 token，后者仅约前者三分之一",
          "约 6,000 token 对比约 4,200 token，因 UTF-8 编码下单个汉字最多只拆分为 1 个字节级词元",
          "两者均落在 6,000 token 左右，词表差异只影响英文词根合并，对定长汉字几乎没有压缩差异",
          "约 18,000 token 对比约 12,000 token，因汉字固定占 3 字节且多语言词表无法合并高频双字词"
        ],
        "a": 0,
        "why": "按 6,000×2 = 12,000+ 与 6,000×0.7 = 4,200 估算，高压缩率词表能省约 65% 输入 token，既节省费用，也能在相同窗口内容纳更多正文。误选 B 是忽略了 UTF-8 下单个汉字占 3 字节，未合并时会被拆成 2–3 个字节级 token。"
      },
      {
        "q": "某生成步对三个候选 token 的原始 logits 为 [2.0, 1.0, 0.0]。若仅把温度 T 从 1.0 调低至 0.5（已知 e ≈ 2.72，e² ≈ 7.39，e⁴ ≈ 54.60），则 Top-1 候选的概率约如何变化？",
        "opts": [
          "从约 67% 降至约 50%，因为除以 0.5 会缩小候选之间的对数几率差值，使整体概率分布更平缓",
          "保持约 67% 不变，因为温度参数 T 只调整 Top-p 核采样的截断阈值，不会改变 Softmax 内部概率",
          "直接跳变到 100%，因为只要设置 T < 1.0，温度采样就会在数学上完全退化为确定性贪心 Argmax",
          "从约 67% 升至约 87%，因 z_i/T 把 logits 差值放大 2 倍使分布更尖锐"
        ],
        "a": 3,
        "why": "T=1.0 时 P1 = e²/(e²+e+1) ≈ 7.39/11.11 ≈ 66.5%；T=0.5 时 logits 变为 [4,2,0]，P1 = e⁴/(e⁴+e²+1) ≈ 54.60/62.99 ≈ 86.7%。常见误区是以为 T<1 就等价贪心（C），其实仅当 T→0 时头部概率才趋近 100%。"
      },
      {
        "q": "GPT-3 为 175B 稠密模型，DeepSeek-V3 为 671B 总参 / 37B 激活的稀疏 MoE。按单 token 矩阵乘近似计算量 C ≈ 2N_active FLOPs 估算，生成 1 个 token 时 DeepSeek-V3 的理论计算量约是 GPT-3 的？",
        "opts": [
          "约 3.8 倍（671/175），因为总容量更大的模型每步前向都必须对全部 671B 权重做乘加运算",
          "约 21%（37/175，约五分之一），因单步仅激活 37B 专家权重参与前向计算",
          "约 5.5%（37/671），因为稀疏 MoE 相对稠密基线的算力比直接等于自身参数激活比例",
          "大致持平（约 1 倍），因为每层路由器门控打分与专家切换开销会抵消掉稀疏化省下的算力"
        ],
        "a": 1,
        "why": "单步前向计算量由激活参数 N_active 主导：37B / 175B ≈ 21.1%，即仅约 GPT-3 的五分之一算力却拥有 671B 总容量。最易混淆的是把自身激活比 37/671 = 5.5%（C）错当成与 175B 模型的算力比，或按总参 671B 算（A）。"
      },
      {
        "q": "从 GPT-1 确立的「Decoder-only 自回归」范式与 BERT 的「Encoder-only 掩码语言建模」范式，在训练目标与下游适配上的本质区别是？",
        "opts": [
          "BERT 每次只预测被遮盖的少量位置因此缺乏深层语义理解，GPT 则天生只适合做短句情感分类任务",
          "GPT 预训练期同样采用双向完形填空学习表示，仅在指令微调与线上推理阶段才切回单向因果预测",
          "GPT 用单向链式概率契合开放生成，BERT 用双向上下文预测 [MASK] 更擅判别表征",
          "BERT 采用双向注意力导致每个 token 的参数利用率低于 GPT，因此同尺寸下文本检索与分类恒弱于 GPT"
        ],
        "a": 2,
        "why": "自回归把所有位置都当监督信号且训练/生成形态完全统一，极利开放式续写；BERT 借助双向注意力看到前后完整上下文，在检索嵌入与分类任务往往很有优势（故 D 错），但推理时不存在天然的逐词生成机制。"
      },
      {
        "q": "上线企业合规问答时，有人主张「把模型从 70B 升至 671B 并把采样温度 T 设为 0（贪心解码）即可根除事实幻觉」。这一判断最核心的漏洞在于？",
        "opts": [
          "幻觉源于下一词似然目标、长尾知识失真与知识截止，T=0 只去随机性不除事实错",
          "温度设为 0 会迫使推理引擎关闭后半段自注意力层，导致长句输出退化为高频停顿词循环拼接",
          "671B 稀疏 MoE 因每步仅激活 37B 权重，其参数化世界知识总容量必然严格低于 70B 稠密模型",
          "只有经过 RLHF 人类偏好对齐的对话模型才会编造事实，未做对话微调的纯预训练底座不存在幻觉"
        ],
        "a": 0,
        "why": "模型本质在优化条件续写概率而非查核事实真伪，T=0 只是每次确定地选最高概率 token，若权重内知识缺失或过期仍会稳定地输出同一条错误结论。另一常见坑是 C：MoE 的知识容量取决于 671B 总参，并非 37B 激活参。"
      },
      {
        "q": "许多千亿参数模型能写出复杂算法，却在「统计单词 strawberry 中有几个 r」或长整数逐位加减上频频翻车。最贴近底层的根因是？",
        "opts": [
          "模型权重以半精度浮点格式存储，硬件浮点单元在推理前向中无法精确表达 0–9 的离散整数特征",
          "单向因果注意力在超过 8 个字母的英文单词内部会被自动截断，导致末尾字母信息无法向前传递",
          "互联网预训练语料中几乎没有出现过英文拼写校验与多位数四则运算样本，模型完全缺少相关分布",
          "子词分词把多字符块打包成单个 token ID，模型并未直接看见逐字符或逐位对齐序列"
        ],
        "a": 3,
        "why": "BPE 将 \"straw\"、\"berry\" 等整块压成少数整数 ID，网络只能凭隐式记忆反推内部字母组成而无法像人一样逐字点数；同理多位数被切为 1–3 位不规则数字块会打乱进位对齐。误选 A 是混淆了权重精度与离散符号表征能力。"
      }
    ]
  },
  {
    "id": "j2",
    "no": "02",
    "title": "Transformer 与注意力",
    "sub": "让模型并行读懂整段",
    "hue": "#264653",
    "intro": "在 Transformer 诞生之前，循环神经网络（RNN）读句子像拿着小手电筒逐字扫过书页，难以充分利用显卡并行计算，读到句尾时也容易遗忘句首主语。2017 年提出的 Transformer 用「自注意力」推翻了这种串行读法，让整段文字一次进场、任意两词直接对话，成为 GPT 等现代大模型的共同骨架。",
    "blocks": [
      {
        "h": "自注意力与多头分工",
        "p": "自注意力允许序列里每个 token 同时「扫视」其他所有位置，按语义相关性算出一组权重再加权汇总。比如读到「小王把报告交给总监，他决定明天再发」，注意力权重可以帮「他」跨越中间词语直接关联到前文人物。单组权重难以同时兼顾多种语言关系，模型便把隐藏维度分成多个子空间并行计算——例如将 768 维拆成 12 个 64 维注意力头，有的头专盯远距离主语指代，有的头捕捉近距离搭配，有的头跟踪语法呼应，表达力远胜单头。"
      },
      {
        "h": "因果掩码：为何训练并行、推理串行",
        "p": "GPT 系列使用的是 Transformer 解码器，关键机关在于「因果掩码」：预测第 n 个 token 时，掩码会把第 n 个及之后的位置全部遮住，杜绝偷看未来。这直接造成训练与推理的鲜明差异：训练像批改一张已经写满标准答案的试卷，加一道下三角遮罩就能让显卡一次并行算完所有位置；线上生成则像考场现场作答，上一个字没吐出来，下一个字无从算起，只能自回归地逐词输出、拼回前文再算下一步。"
      },
      {
        "h": "平方级复杂度与位置编码",
        "p": "任意两位置直接相连也有硬代价：标准自注意力的计算量随序列长度呈平方级飙升。把上下文窗口从 512 翻倍到 1024，两两配对的注意力矩阵格点会从 512² 增至 1024²，单层计算量与中间显存开销约增至 4 倍——这也是早年模型普遍只开放几千 token 窗口的重要原因。此外，注意力运算本身对词序不敏感，不加标记就分不清「猫追狗」和「狗追猫」，因此必须引入位置编码（如现代主流的 RoPE）为每个词打上清晰坐标。"
      },
      {
        "h": "长文推理的显存大户：KV 缓存与压缩",
        "p": "线上逐词生成时，如果每吐一个新词都重算前文全部 Key 和 Value，算力会瞬间见底。工程上把算好的 KV 存在显存中复用，每多聊一轮就往显存追加一行，缓存体积随上下文长度线性膨胀。为压低长文开销，Llama 3、Gemma 3 等普遍采用 GQA（分组查询注意力），让多个查询头共享一组 KV 头；DeepSeek 更进一步提出 MLA（多头潜在注意力），将 KV 压成低秩潜在向量，使 DeepSeek-V3 每 token 的 KV 缓存仅占 68.6 KiB，在知识库里显存压力评级低至「低」。"
      },
      {
        "h": "实战里怎么看：长对话瓶颈常在 KV 而非权重",
        "p": "不少初学者误以为 Transformer 从头到尾都能并行加速，其实整段并行主要发生在训练期和提示词预填充（Prefill）阶段，真正逐字吐出的解码（Decode）阶段仍是串行；而且开启 KV 缓存只免去了重算历史 K/V，新查询 q_t 仍须与全部 t 个历史键做点积，单步注意力复杂度为 O(t) 而非 O(1)。部署长上下文服务时，总显存 = 静态权重 + 动态 KV + 运行激活：MLA 等压缩只大幅缩小动态 KV 缓存，绝不会减少 671B 静态权重本身的显存底盘。"
      },
      {
        "kind": "formula",
        "h": "核心公式直觉卡：缩放点积、4d^2 守恒、KV 账本与 RoPE 外推",
        "p": "把 Transformer 注意力最常考的四条数学与工程不变量放在同一张卡片里对照：",
        "formulas": [
          {
            "label": "缩放点积防梯度饱和",
            "expr": "Attention(Q, K, V) = softmax(QK^T / √d_k) V",
            "note": "若 q、k 分量独立且方差为 1，点积 q·k 的方差会随维度 d_k 线性放大（如 d_k = 128 时标准差超 11）；不除以 √d_k 会把 Softmax 推入近似 one-hot 的梯度近零饱和区。同时全注意力矩阵为 N × N 呈 O(N^2)，长度扩大 8 倍（如 4K → 32K）配对量变为 8^2 = 64 倍，下三角因果掩码让前后同乘 1/2，并不改变 64 倍比值。"
          },
          {
            "label": "多头投影参数守恒",
            "expr": "Params(W_Q, W_K, W_V, W_O) = 4 · d_{model}^2",
            "note": "将 d_{model} = 768 拆为 12 个 d_h = 64 的多头（MHA）时，每头投影尺寸为 d_{model} × (d_{model}/h)，12 个头拼回仍是 d_{model} × d_{model}，四个矩阵总参数量严格保持 4 d_{model}^2 不变，却换来 12 组独立注意力分布并行捕捉语法与指代。"
          },
          {
            "label": "单 token KV 缓存公式与 RoPE 外推",
            "expr": "Bytes_{KV/tok} = 2 · L · n_{kv} · d_h · b",
            "note": "系数 2 对应 K 与 V 两者，L 为层数，n_{kv} 为 KV 头数，d_h 为单头维度，b 为单元素字节数（BF16 取 2B）。MLA 则在 HBM 中只存低秩潜向量 c_{KV} 与解耦 RoPE 键，靠矩阵吸收不展开存。另须注意：标准 RoPE 虽呈相对位置差，但未经 NTK/YaRN 调大基频并续训就硬推超窗长文（如 4K 训完直接推 32K），会因旋转相位落入分布外（OOD）导致 PPL 急剧崩坏。"
          }
        ]
      },
      {
        "kind": "example",
        "h": "分步数值例题：手算 GQA 单 token KV 缓存与 128K 长文显存",
        "p": "某 80 层、BF16 精度模型采用 GQA，配置 n_q = 64 个查询头、n_{kv} = 8 个 KV 头、单头维度 d_h = 128。求它相对 64 头标准 MHA 的压缩比及单 token KV 字节数，再顺算 DeepSeek-V3（MLA 68.6 KiB/token）在 128K 上下文的单路 KV 显存。",
        "formula": "Bytes_{KV/tok} = 2 × L × n_{kv} × d_h × b",
        "steps": [
          "第 1 步（GQA 压缩比）：KV 体积与 n_{kv} 成正比，8 ÷ 64 = 1/8，即相对 64 头标准 MHA 精确省掉 87.5% KV 显存。",
          "第 2 步（代入单 token 字节数）：2(K 与 V) × 80(层) × 8(n_{kv}) × 128(d_h) × 2 B(BF16) = 327,680 B；除以 1,024 得 320 KiB/token（同配置 64 头 MHA 为 2.5 MiB/token）。",
          "第 3 步（MLA 128K 单路总账）：DeepSeek-V3 单 token 仅占 68.625 KiB，跑满 128K（131,072 token）时单路 KV 约为 68.625 KiB × 131,072 ÷ 1,048,576 ≈ 8.58 GiB（约 8.6 GiB）。"
        ],
        "takeaway": "直觉结论：算 KV 缓存别漏乘系数 2（K 和 V）与精度字节数 b；而架构压缩压的是动态 KV 并发上限，静态权重仍须全量装入显存。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · 解码器预训练 t1",
      "href": "#/atlas",
      "note": "GPT-1 / GPT-2 用掩码自注意力解码器做无监督语言建模。"
    },
    "quiz": [
      {
        "q": "标准缩放点积注意力 softmax(QKᵀ / √d_k)V 中，必须除以 √d_k 而非直接计算 softmax(QKᵀ)V 的核心数值机理是？",
        "opts": [
          "把 N×N 的注意力分数矩阵降维压缩至 N×√d_k，从而把标准自注意力的平方复杂度降为线性",
          "维度 d_k 较大时点积方差随 d_k 放大，不缩放会把 Softmax 推入梯度近零饱和区",
          "抵消多头拼接后的特征通道膨胀效应，使每一层注意力输出的向量维度重新对齐到词表大小",
          "强制把 QKᵀ 约束为严格下三角矩阵，从而在不额外叠加因果掩码的前提下阻止偷看后续词元"
        ],
        "a": 1,
        "why": "若 q、k 各分量独立且均值 0、方差 1，则点积 q·k 的方差为 d_k；d_k=128 时标准差逾 11，未经缩放的极值会令 Softmax 分布近似 one-hot、梯度趋近 0。误选 A 是混淆了数值稳定缩放与稀疏/线性注意力降复杂度。"
      },
      {
        "q": "在标准全注意力（无滑动窗）下，单条样本的序列长度从 4K（4,096）扩到 32K（32,768）。忽略线性投影层，单层注意力矩阵 QKᵀ 的两两配对计算量约变为原来的多少倍？",
        "opts": [
          "约 8 倍，因为输入上下文长度扩大为 8 倍，注意力计算量随序列长度呈严格线性比例增长",
          "约 16 倍，因为解码器因果掩码只保留下三角一半矩阵，使平方级增速恰好折半为 2×8",
          "约 32 倍，因为查询矩阵 Q 与键矩阵 K 各自扩大 8 倍并需按多头数与层数做线性叠加估算",
          "约 64 倍，按 O(N²) 增长得 (32K/4K)² = 64，下三角减半不改变倍数比"
        ],
        "a": 3,
        "why": "注意力矩阵尺寸为 N×N，长度翻 8 倍则元素数增至 8² = 64 倍。极易掉进的面试陷阱是 B：因果掩码确实把绝对计算量省掉一半（N²/2），但前后两者都乘 1/2，比值 (32K²/2)÷(4K²/2) 依然是精确的 64 倍。"
      },
      {
        "q": "某 80 层、BF16 精度模型采用 GQA，配置 64 个查询头（n_q=64）、8 个 KV 头（n_kv=8）、单头维度 d_h=128。它相比同配置 64 头标准 MHA 的 KV 缩减比例，及 GQA 下单 token KV 体积分别是？",
        "opts": [
          "缩至 1/8（省 87.5%），单 token 约 2×80×8×128×2B = 320 KiB",
          "缩至 1/4（省 75%），因 K 与 V 分别独立分组压缩，单 token 约占 640 KiB",
          "缩至 1/8（省 87.5%），因自回归推理仅持久化 K 而不存 V，单 token 约占 160 KiB",
          "缩至 1/64，因每个分组跨全部 80 层共享同一份键值缓存，单 token 仅约占 40 KiB"
        ],
        "a": 0,
        "why": "KV 缓存每 token 字节数 = 2(K和V) × L(80) × n_kv(8) × d_h(128) × 2B(BF16) = 327,680 B = 320 KiB（Llama 3 70B 真实规格），相比 64 KV 头的 MHA（2.5 MiB）精确压缩 8 倍。误选 C 漏乘了 K/V 系数 2 或 BF16 字节数 2。"
      },
      {
        "q": "知识库标出 DeepSeek-V3 凭借 MLA 低秩潜在压缩，BF16 下单 token KV 仅占 68.6 KiB（61 层×576 维×2B）。单路请求跑满 128K（131,072）上下文时，仅这条请求的 KV 缓存约占显存？",
        "opts": [
          "约 0.86 GiB，因此单张 24 GB 消费级显卡可同时承载 20 路 128K 长上下文并发请求",
          "约 68.6 GiB，因为 MLA 只压缩 Prefill 瞬时激活矩阵而无法缩小 Decode 持久缓存",
          "约 8.6 GiB（68.6 KiB×131,072 ≈ 8.58 GiB），比传统 MHA 低一个量级",
          "约 41.2 GiB，因为推理期必须先按多头数把 68.6 KiB 展开还原后再持久写入 HBM 显存"
        ],
        "a": 2,
        "why": "精确换算：68.625 KiB × 131,072 = 8.58 GiB（约 8.6 GiB）。最逼真的误区是 D：MLA 之所以省显存，核心在于解码期通过矩阵吸收把升维投影并入 W_Q/W_O，显存中只持久缓存压缩后的低秩潜向量 c_KV 与解耦 RoPE 键，绝不展开存。"
      },
      {
        "q": "将隐藏维度 d_model = 768 的单头注意力拆分为 12 个 d_h = 64 的多头注意力（MHA）且保持 d_model 不变时，Q/K/V/O 四个投影矩阵的总参数量与机制变化是？",
        "opts": [
          "四个投影矩阵总参数量暴增至单头的 12 倍，以 12 倍静态显存换取多角度特征并行提取",
          "总参数量仍为 4×d_model² 不变，但切出 12 个独立子空间并行捕捉语法与指代关系",
          "四个投影矩阵总参数量缩至原来的 1/12，因为每个注意力头仅需处理 64 维而非完整 768 维",
          "拆成 12 头后各头共享同一份注意力分数矩阵 QKᵀ，仅在最后的输出投影层 W_O 区分特征通道"
        ],
        "a": 1,
        "why": "每个头的投影尺寸为 d_model×(d_model/h)，h 个头拼起来恰好是 d_model×d_model，故 W_Q/W_K/W_V/W_O 总参仍为 4d²（A、C 均算错维度）。拆分价值在于各头拥有独立的注意力分布，可同步跟踪近距搭配与远距指代。"
      },
      {
        "q": "关于 Decoder-only Transformer 的因果掩码（Causal Mask）、并行性与 KV 缓存复杂度，以下哪项工程判断完全准确？",
        "opts": [
          "训练与 Prefill 因前文已知可用下三角掩码并行计算，仅自回归 Decode 须逐词串行",
          "只要在注意力矩阵中加上下三角因果掩码，Decode 阶段也能单次前向并行输出整段 512 token 回答",
          "因果掩码只在推理期启用以防信息泄露，预训练期为吃满 GPU 算力会关闭掩码改为双向注意力",
          "开启 KV 缓存后 Decode 每生成一个新 token 的注意力计算复杂度降至 O(1)，不再随历史长度增长"
        ],
        "a": 0,
        "why": "训练和 Prefill 已知全部前文词元，下三角掩码保证并行不泄题；Decode 时第 t 步依赖第 t−1 步输出只能串行。最隐蔽的坑是 D：KV 缓存避免了重算历史 K/V，但新查询 q_t 仍须与全部 t 个历史键算点积，单步复杂度是 O(t) 而非 O(1)。"
      },
      {
        "q": "某模型在 4K 上下文下用标准 RoPE 预训练收敛。若不改任何基频参数也不做继续训练，直接拿去推理 32K 长文档，通常会发生什么？",
        "opts": [
          "实现近乎无损的外推，因为 RoPE 编码的是相对位置差而非绝对索引，天然适配任意序列长度",
          "引擎在第 4,097 个 token 自动停用旋转矩阵，退化为无位置编码但长文语义精度几乎不降",
          "模型仅遗忘开头的 4K 内容，对末尾 4K 滑动窗口内的局部语义理解与 4K 训练表现完全一致",
          "困惑度（PPL）急剧飙升与注意力崩坏，因超窗旋转相位属分布外，须配合 YaRN/NTK 缩放并续训"
        ],
        "a": 3,
        "why": "高频面试误区是 A：尽管 RoPE 在内积中表现为相对位置差，但超出预训练跨度的旋转相位组合属于分布外（OOD），会令注意力分数迅速发散、PPL 崩坏；工业界须通过提高基频 theta（NTK-aware / YaRN）并长文续训才能稳健扩窗。"
      },
      {
        "q": "团队评估 DeepSeek-V3 部署 64 路并发的 64K 长对话，有人看到「MLA 将每 token KV 压到 68.6 KiB」，据此判断「整机显存需求降了 90%，买几张中端卡就能装下」。该判断遗漏了？",
        "opts": [
          "MLA 压缩后的低秩 KV 向量无法常驻 GPU 显存，每步必须通过 PCIe 回写内存导致吞吐骤降",
          "MLA 在长上下文下仍需按 O(N²) 把所有层的完整注意力分数矩阵永久保留在 HBM 显存里",
          "MLA 压缩的是动态 KV 缓存而非静态权重，671B 全部专家权重仍须完整驻留显存",
          "MLA 仅在并发数不超过 8 路时生效，超过 8 路后推理引擎会自动回退为标准 MHA 存储格式"
        ],
        "a": 2,
        "why": "这是最常见的部署算账混淆：总显存 = 静态权重 + 动态 KV + 运行激活。MLA 把单路 64K 的 KV 压到约 4.3 GiB，极大抬高了长文本并发上限，但绝不会削减 671B 静态权重本身的显存底盘（FP8 仍需约 671 GB）。"
      }
    ]
  },
  {
    "id": "j3",
    "no": "03",
    "title": "预训练与规模定律",
    "sub": "放大规模，可预测地变强",
    "hue": "#d9a441",
    "intro": "早期做自然语言处理，每换一个业务任务都得雇人标注几万条数据、重头训一套专用模型，费时又费钱。预训练改变了做法：先让模型在海量无标注文本里学会通用语言规律，再按需迁移到不同场景。规模定律更进一步，把「放多大、喂多少、花多少算力」变成了一门可提前测算回报的定量工程。",
    "blocks": [
      {
        "h": "无监督预训练：全网文本直接当习题集",
        "p": "预训练不用花钱雇人逐条贴标签，它把互联网上几乎每一段通顺的网页、书籍和代码直接变成自监督考题——盖住后面的词，让模型不断预测下一个 token。在亿万次填空练习中，模型自然沉淀出语法规则、世界常识与基础逻辑。语料体量通常按 token 总数计量：2019 年 GPT-2 在约 40GB 的 WebText 上训练，到了 DeepSeek-V3，预训练数据量已经扩张到 14.8 万亿（14.8T）token。"
      },
      {
        "h": "规模定律：让放大从赌博变成规划",
        "p": "2020 年 Kaplan 等人发表的规模定律研究揭示：模型的测试损失会随参数规模、训练数据量与计算量三者呈平滑幂律下降。这项规律让研发告别盲目押注——只把模型做大却不给够数据，好比修了一座超大图书馆却只摆了几排书；只喂海量数据却把模型做太小，又装不下复杂规律。团队可以先用小实验摸准曲线斜率，再在给定预算内合理分配参数与数据配比，GPT-3 放大到 1750 亿稠密参数正是沿着这套地图推进的。"
      },
      {
        "h": "跨越门槛后的零样本能力",
        "p": "以前做情感分析得单独训分类器，做新闻摘要又得另起炉灶训摘要器；GPT-1 时代也仍强调「预训练底座 + 任务专门微调」。当参数规模和语料体量跨过一定门槛后，情况发生质变：不需要针对某个任务单独更新权重，直接靠预训练攒下的通用能力就能完成翻译、摘要或问答，这就是「零样本」泛化。底座规模越大，跨任务直接上手的覆盖面就越宽。"
      },
      {
        "h": "数据污染与小样本微调的暗礁",
        "p": "海量网页语料（如 WebText、Common Crawl）带来广度，也埋下评测暗礁：公开测试题常被博客转载、翻译或微改表述，即便做严格去重也很难完全滤净，导致测试题或其改写版混入训练集（数据污染），让公开榜单高分虚胖、高估真实泛化力。另一处风险落在小样本微调：如果业务只有几百条样本，或者标注口径前后打架，直接全量更新大模型权重，剧烈梯度极易把通用底座洗偏并过拟合，因此早期微调常保留辅助语言建模目标来稳住底座。"
      },
      {
        "h": "实战里怎么看：挑底座别只迷信公开榜单",
        "p": "评估一款预训练底座的真实成色，参数量只是第一眼，训练 token 总量与数据清洗质量同样左右上限。仅做字面 13-gram 精确去重挡不住跨语种翻译、同义改写、解题博客转载和合成数据绕过去重，哪怕测试题只混入 1–2 次就足以拉高榜单分，因此务必自建未公开私有盲测集。同时切忌拿几百条含噪样本对千亿底座做高学习率多轮全参微调，否则剧烈梯度会引发过拟合与灾难性遗忘——应先洗净标注口径，再采用轻量适配（如 LoRA）或混入通用回放数据。"
      },
      {
        "kind": "formula",
        "h": "核心公式直觉卡：6ND 算力账、Chinchilla 20N 与 Kaplan 差异",
        "p": "预训练规模规划的核心就是把参数量 N、训练 token 数 D 与总算力 C 用三条经验公式串起来：",
        "formulas": [
          {
            "label": "稠密预训练总计算量",
            "expr": "C ≈ 6 · N · D",
            "note": "训练阶段每个 token 须跑 1 次前向（2N FLOPs）加 1 次反向传播（对输入激活求导 2N + 对权重求导 2N，共 4N），合计每 token 约 6N FLOPs。切记别把前向 2N 漏掉占三分之二的反向 4N。"
          },
          {
            "label": "Kaplan vs Chinchilla 配比修正",
            "expr": "Kaplan: N ∝ C^{0.73}   vs   Chinchilla: D_{opt} ≈ 20 · N",
            "note": "2020 年 Kaplan 实验使用固定衰减步数低估了数据扩展斜率，偏重优先放大参数（导致 GPT-3 175B 仅训 300B token 严重欠训）；2022 年 DeepMind Chinchilla 为每个算力预算单独匹配余弦衰减，证明 N 与 D 应近似等比放大（约 20 token/参数）。"
          },
          {
            "label": "为什么现代小模型远超 20N「过训练」与字节换算",
            "expr": "Tokens_{en} ≈ Bytes / 4",
            "note": "Chinchilla 的 20N 只最小化单次训练 FLOPs，没算上线后数十亿次推理的长期开销；现代 7B/8B/70B 开源模型故意过训到 15T+ token，是用一次性额外训练算力换小尺寸高上限（收益仍在但呈幂律递减）。另估算英文语料规模时，BPE 常规约 4 字节对应 1 token（如 40 GB WebText ≈ 10B token，比 DeepSeek-V3 的 14.8T 少约 1,500 倍、跨越 3 个数量级）。"
          }
        ]
      },
      {
        "kind": "example",
        "h": "分步数值例题：手算 7B 稠密模型训 2T token 的总 FLOPs 与 Chinchilla 对比",
        "p": "计划训练一个 N = 7B（7 × 10^9）稠密 Transformer，喂入 D = 2T（2 × 10^{12}）token。请估算所需总计算量 C，并对照 Chinchilla 训练最优点判断本次是否属于「过训练」。",
        "formula": "C ≈ 6 × N × D",
        "steps": [
          "第 1 步（拆解系数 6）：前向乘加贡献 2ND，反向传播对激活与权重分别求导贡献 4ND，单步总系数为 6。",
          "第 2 步（代入数量级）：C ≈ 6 × (7 × 10^9) × (2 × 10^{12}) = 84 × 10^{21} = 8.4 × 10^{22} FLOPs（若漏算反向仅按 2ND 会错得 2.8 × 10^{22}）。",
          "第 3 步（对照 Chinchilla 20N）：7B 模型的训练算力最优点约为 20 × 7B = 140B token；实际喂入 2,000B（2T）已超最优点约 14 倍，属于典型的「多花训练算力、换取推理期更小更省」的推理友好过训练。"
        ],
        "takeaway": "直觉结论：看到稠密训练算力先写 C ≈ 6ND；看到 70B 训 15T 或 8B 训 15T，立刻反应这是为了摊薄上线后的海量推理成本，而非推翻幂律递减。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · GPT-3（2020）",
      "href": "#/model/gpt-3",
      "note": "1750 亿参数稠密解码器，在规模定律指导下完成放大。"
    },
    "quiz": [
      {
        "q": "按 Chinchilla 训练算力最优比（D ≈ 20N），70B 稠密模型的训练最优点约在 1.4T token；而现代 8B/70B 开源模型常训至 15T+ token（DeepSeek-V3 亦达 14.8T）。这种大幅「过训练」本质是在优化什么？",
        "opts": [
          "用一次性额外训练算力换取同尺寸更高上限，从而摊薄上线后海量调用的长期推理成本",
          "因为 Chinchilla 仅适用于 1B 以下小模型，70B 以上模型的单次训练算力最优点本来就在 200N 左右",
          "超过 20N 后验证损失会反弹回升，多喂 15T 语料主要只是为了覆盖更多低频生僻词表编码",
          "只要训练数据跨过 20N 门槛，边际收益就不再递减，因此小模型喂够语料即可无限追平千亿模型"
        ],
        "a": 0,
        "why": "Chinchilla 的 20N 只最小化「单次训练 FLOPs」，并未计入模型发布后数十亿次推理的总开销；现代小/中模型故意远超 20N 过训练，是典型的「以训练算力换长期推理性价比」。注意过训练收益虽持续存在但仍呈幂律递减（排除 D）。"
      },
      {
        "q": "稠密 Transformer 预训练总计算量常用近似公式 C ≈ 6ND（N 为参数量，D 为训练 token 数）。训练一个 7B 稠密模型、喂入 2T（2×10¹²）token，所需总计算量大约是多少 FLOPs？",
        "opts": [
          "约 1.4×10²² FLOPs（按每 token 对全部参数执行 1 次乘法操作近似估算）",
          "约 2.8×10²² FLOPs（按每 token 前向乘加 2N 估算，忽略反向传播算力开销）",
          "约 8.4×10²¹ FLOPs（因反向传播仅更新激活子集，整体系数约按 0.6N 计算）",
          "约 8.4×10²² FLOPs（前向 2ND 加反向对权重与激活求导 4ND，合计 6ND）"
        ],
        "a": 3,
        "why": "代入 C ≈ 6 × (7×10⁹) × (2×10¹²) = 8.4×10²² FLOPs。系数 6 来自每个权重前向 2 FLOPs（乘+加），反向需分别计算对输入激活的梯度（2 FLOPs）与对权重的梯度（2 FLOPs）。误选 B（2.8×10²²）是漏算了占三分之二的反向传播。"
      },
      {
        "q": "对比 2020 年 Kaplan 规模定律与 2022 年 DeepMind Chinchilla 规模定律，在「给定算力预算 C 放大时，参数 N 与数据 D 应如何配比」上的核心修正是？",
        "opts": [
          "Chinchilla 证明应把 90% 新增算力投入扩大参数量，数据量稳定在 300B token 左右即可达到最优",
          "Kaplan 偏重优先放大参数（N∝C^0.73），Chinchilla 修正调度后证明 N 与 D 应近似等比放大",
          "Chinchilla 发现幂律仅在闭源精选语料上成立，公开网页语料扩充后测试损失不再随算力平滑下降",
          "Kaplan 认为批量大小决定损失下限，Chinchilla 则证明加深网络层数可完全替代扩大预训练语料"
        ],
        "a": 1,
        "why": "Kaplan 实验因使用固定衰减步数低估了数据扩展斜率，导致 GPT-3（175B/300B）等早期大模型普遍「参数偏大、数据欠训」；Chinchilla 为每个数据预算单独匹配余弦衰减，证实 N 与 D 应大致同比例扩展（约 20 token/参数）。"
      },
      {
        "q": "英文文本在常规 BPE 词表下平均约 4 字节对应 1 个 token。据此估算，GPT-2（2019）所用的约 40 GB WebText 语料大约折合多少 token，与 DeepSeek-V3 的 14.8T token 约差几个数量级？",
        "opts": [
          "约 160B token，与 14.8T 相差不到 2 个数量级（约 90 倍）",
          "约 40B token，与 14.8T 相差约 370 倍（按 1 字节对应 1 token 换算）",
          "约 10B（100 亿）token，与 14.8T 相差约 3 个数量级（约 1,500 倍）",
          "约 1B（10 亿）token，与 14.8T 相差超过 4 个数量级（逾 1 万倍）"
        ],
        "a": 2,
        "why": "40 GB ≈ 40×10⁹ 字节，除以约 4 字节/token 约得 10B token；14.8×10¹² ÷ 10×10⁹ = 1,480 ≈ 1,500 倍，恰好跨越 3 个数量级。最易踩的计算方向坑是 A（把字节错乘 4 得 160B）或 B（误按 1 字节 = 1 token 估算）。"
      },
      {
        "q": "同样是自回归预训练，GPT-1（1.17 亿）落地分类任务仍需外接分类头并做任务微调，而 GPT-3（1750 亿）跨过规模门槛后能直接零样本作答，核心范式转变在于？",
        "opts": [
          "GPT-3 预训练期在输出端同时挂接了上千个监督分类头，从而在推理时自动覆盖全部下游任务",
          "超大规模自回归把多任务统一为自然语言条件续写，无需新增任务头或改权重即可迁移",
          "GPT-3 放弃了下一词预测损失，改用无监督语义聚类直接为每段输入文本分配任务类别标签",
          "零样本意味着模型预训练从未见过相关语言模式，全靠推理期隐式反向传播即时更新参数习得"
        ],
        "a": 1,
        "why": "GPT-1 虽建立预训练+微调底座，但受限于参数与语料规模仍依赖任务专属输出头；规模扩大后，翻译、摘要、分类都能统一转成自然语言条件概率续写而实现零样本迁移。误选 D 是把无梯度更新的上下文推理错当成在线反向传播。"
      },
      {
        "q": "预训练团队已对万亿网页语料做过严格的「13-gram 精确字符串去重」来剔除公开测试集，却仍在复测中被检出严重数据污染。最隐蔽且防不胜防的污染通道是？",
        "opts": [
          "13-gram 去重会误删所有数字与标点符号，导致模型被迫死记硬背剩余的英文题干模板",
          "只有当测试集被原封不动重复训练超过 10 个 epoch 时，才会在公开榜单上造成显著虚高",
          "精确字符串去重只对中文语料失效，英文主流网页语料库默认已完全净化全部公开评测题",
          "测试题经翻译、同义改写、博客题解或合成数据再生后，能绕过字面 n-gram 匹配混入训练集"
        ],
        "a": 3,
        "why": "经典评测研究表明，仅做字面 13-gram 去重极易被跨语种翻译、同义改写、解题博客转载及大模型合成语料绕过去重，且哪怕仅出现 1–2 次就足以显著拉高榜单分（故 B 错）。因此选型必须配合动态时效榜与未公开的私有盲测集。"
      },
      {
        "q": "业务方仅有 400 条工单分类标注（且存在标注口径分歧），直接拿 70B 底座做高学习率、多轮全参数微调后，泛化反而不如提示工程且连通用摘要都大幅退化。最准确的根因诊断是？",
        "opts": [
          "极小含噪样本的剧烈梯度引发过拟合与灾难性遗忘，洗偏底座通用表征；应先洗数据并改轻量适配或混入回放",
          "70B 底座参数量过大导致反向传播梯度归零，全参数微调在实际训练中并未更新任何有效权重",
          "文本分类任务必须先把因果掩码改成双向注意力再做微调，否则无论学习率多小都会破坏底座语言能力",
          "400 条样本太少导致模型欠拟合，应把学习率再调高 10 倍并训满 20 个 epoch 强行压低训练损失"
        ],
        "a": 0,
        "why": "小样本含噪多轮全参微调会让大梯度迅速覆盖底座多年预训练习得的通用分布，造成典型灾难性遗忘；正如知识库指出，早期微调便需辅以语言建模损失与正则来稳住底座。误选 D 的「加大学习率多训轮次」只会把过拟合推向崩溃。"
      }
    ]
  },
  {
    "id": "j4",
    "no": "04",
    "title": "提示与上下文学习",
    "sub": "不改参数，只改提示",
    "hue": "#2a9d8f",
    "intro": "以前想让模型接手一项新任务，非得攒够标注数据、租显卡重跑训练不可。GPT-3 带来了一种轻巧得多的玩法：完全不动权重，只在输入框里写清要求、顺手贴进三五个示例，模型当场就能照猫画虎输出规范结果。这种「在上下文里现学现用」的机制，撑起了整个提示工程实践。",
    "blocks": [
      {
        "h": "零样本、少样本与上下文学习",
        "p": "只给任务要求叫零样本；在提示词里附带几组输入-输出示范再提问叫少样本。比如想把杂乱的客户工单归到「物流、售后、开票」三类，只需贴出三条标好结果的示例，再附上新工单，模型就能照着格式作答。GPT-3 论文证明放入示例能显著提升效果，但全程只发生在当次前向计算里，没有任何梯度更新，规则并未写入模型权重——新开一个空会话，如果不重新带入示例，模型立刻恢复原样。"
      },
      {
        "h": "上下文窗口：所有内容共享同一份上限",
        "p": "模型单次能同时「看到」的 token 总数有明确上限，叫做上下文窗口。2020 年 GPT-3 的窗口是 2048 token，现代主流模型已普遍推到 128K token 以上。每次发起多轮对话，系统通常要把系统指令、历史聊天记录、检索到的资料连同模型即将生成的回复一并计入这同一份额度。长文档一旦超出窗口，超出的段落模型完全看不见，稳妥的做法是分块、摘要或通过检索筛选关键片段再送入。"
      },
      {
        "h": "前缀缓存：排版顺序直接牵动账单",
        "p": "许多大模型 API 提供「前缀缓存（Prompt Caching）」计费折扣：只要本次请求从头开始的 token 序列与之前某次请求完全一致，服务端就能复用已算好的 KV 状态，省下重复计算的耗时与费用。由此得出一条排版铁律：把固定不变的长系统指令、产品文档和示例放在最开头，把每次都变的用户提问放末尾。如果顺手把实时时间戳或随机请求编号塞在第一行，开头改动一个字，后面整段缓存就会全部失效。"
      },
      {
        "h": "提示工程的技巧与敏感性",
        "p": "写清角色与边界、给足正反示例、约束 JSON 等结构化输出、引导分步思考，都能把底座已有能力精准激发出来。但少样本提示远没有表面那么稳固：哪怕示例内容不变，仅仅调换排列顺序、改动一两个措辞，或者示例里某类样本占比偏高，模型输出都可能出现明显波动；而且每次请求都要重复支付长提示带来的延迟与 token 成本。"
      },
      {
        "h": "常见误区：别把临时纠错当成永久记忆",
        "p": "很多人以为在对话框里耐心纠正模型五次，它就「完全学会并记住了」，殊不知上下文学习全程发生在前向计算中，只是靠自注意力把示例临时编码进当前隐状态与 KV 表示，权重一比特都没改。此外，标称 128K 窗口是「输入 + 输出」共享上限（塞入 120K 输入就只剩 8K 留给输出），而且长文本普遍存在「中间迷失（Lost in the Middle）」——开头与末尾召回强、中段（如 40K–80K）信噪比显著衰减；少样本示例则存在多数类偏置与近因偏置（排在末尾的高频类别会拉偏先验）。生产系统须像管代码一样为提示词建版本、配固定回归集并拆多步流，规则高度稳定后再转 SFT/LoRA。"
      },
      {
        "kind": "formula",
        "h": "核心公式直觉卡：多轮 O(T^2) 累计账、前缀缓存与中间迷失",
        "p": "上线多轮对话与长文档提示前，务必掌握窗口共享边界、二次方累计输入与缓存失效机理：",
        "formulas": [
          {
            "label": "共享窗口上限与前缀缓存机理",
            "expr": "L_{input} + L_{output} ≤ L_{window}",
            "note": "标称 128K（131,072）约束的是输入与输出之和，即便 max_tokens 设为 16K，输入占 120K 也只剩约 8K 空间。前缀缓存基于逐 token 严格一致的前缀树（Radix/Prefix）：因因果注意力下位置 t 的 KV 依赖 1…t 全部前文，末尾改 1 词几乎不伤缓存，第 1 行改 1 个日期字符却会让后续全部 KV 连锁失效。"
          },
          {
            "label": "无状态多轮对话二次方累计输入",
            "expr": "I_k = I_1 + (k − 1) · Δ  |  I_{total} = T · (I_1 + I_T) / 2 = O(T^2)",
            "note": "无状态 API 每轮须重发全量历史，输入量随对话轮数 T 按等差数列累加呈 O(T^2) 增长；若固定长前缀命中 0.1P 读取折扣，后 99 轮只需按原价 1 折支付固定前缀，可省下近九成输入费用。"
          },
          {
            "label": "中间迷失（Lost in the Middle）与示例偏置",
            "expr": "Recall(pos): 首部(强) ↘ 中段(弱) ↗ 末尾(强)",
            "note": "长上下文标称窗口不等于均匀有效窗口：受 Attention Sink 与近因效应影响，中段事实容易漏检，须靠检索精排删减冗余并将高优指令锚定在首尾；少样本示例须保持各类数量均衡且交错排布，避免末尾扎堆单一标签。"
          }
        ]
      },
      {
        "kind": "example",
        "h": "分步数值例题：手算 10 轮无状态对话的 O(T^2) 累计输入与缓存节流",
        "p": "某无状态对话 API 每次请求带全部历史。系统提示固定 2,000 token，每轮用户提问 500 token + 模型回复 500 token（每轮净增 Δ = 1,000）。不开前缀缓存聊满 10 轮，第 10 轮输入与 10 轮累计输入各是多少？",
        "formula": "I_{total} = T × (I_1 + I_T) / 2",
        "steps": [
          "第 1 步（第 1 轮输入 I_1）：系统提示 2,000 + 首轮提问 500 = 2,500 token。",
          "第 2 步（第 10 轮输入 I_{10}）：前 9 轮每轮净增 1,000，故 I_{10} = 2,500 + 9 × 1,000 = 11,500 token。",
          "第 3 步（10 轮等差累计）：I_{total} = (2,500 + 11,500) × 10 ÷ 2 = 70,000 token——远非「每轮只算新增」的 12,000 token。",
          "第 4 步（对比前缀缓存威力）：若单次含 20,000 固定规范 + 500 变动提问连发 100 次，无缓存耗 205 万基准量；命中 0.1P 读价后，首轮 20,500 + 后 99 轮 × (2,000 + 500) = 26.8 万，实省约 87% 输入费。"
        ],
        "takeaway": "直觉结论：多轮对话成本按轮数平方级膨胀，固定系统提示务必置顶吃满前缀缓存，变动字段和时间戳一律放末尾。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · 少样本上下文学习 t4",
      "href": "#/atlas",
      "note": "把示例放进提示，模型无需更新参数即可完成新任务。"
    },
    "quiz": [
      {
        "q": "在提示中放入 5 组「工单文本 → JSON 类别」示例，模型当场按格式输出；新开空会话去掉示例后立刻恢复原样。从前向计算机制看，这 5 组示例生效的本质是？",
        "opts": [
          "推理引擎在首字输出前自动对最后两层权重做 1 步临时微调，并在会话关闭后自动回滚参数",
          "示例会动态修改分词器的子词合并优先级，使目标 JSON 字段获得更高的静态先验概率",
          "服务端用硬编码正则模板抽取示例结构并强行套用，Transformer 注意力层并未参与模式归纳",
          "全程无梯度与权重更新，而是靠自注意力把示例映射模式临时编码进当前隐状态与 KV 表示"
        ],
        "a": 3,
        "why": "上下文学习（ICL）是纯粹的前向推理现象，模型权重一比特都未改变，新会话上下文清零自然恢复原貌。最容易被论文标题误导的是 A：尽管理论研究将注意力类比「隐式梯度下降」，线上推理引擎绝不会真的改写和回滚权重。"
      },
      {
        "q": "无状态对话 API 每次请求须带全历史。设系统提示固定 2,000 token，每轮用户提问 500 + 模型回复 500（每轮净增 1,000）。不开前缀缓存且不截断，聊满 10 轮时第 10 轮输入与 10 轮累计输入分别是？",
        "opts": [
          "第 10 轮输入 3,000 token，10 轮累计输入约 12,000 token（仅按每轮新增对话的线性增量计费）",
          "第 10 轮输入 11,500 token，10 轮累计输入 70,000 token（历史反复重发呈二次方累加）",
          "第 10 轮输入 12,500 token，10 轮累计输入 25,000 token（无状态 API 默认仅对最后一轮全量计费）",
          "第 10 轮输入 10,000 token，10 轮累计输入 100,000 token（每轮均按第 10 轮最终窗口满额预扣）"
        ],
        "a": 1,
        "why": "第 1 轮输入 2,000+500 = 2,500，第 k 轮输入 2,500+1,000(k−1)，故第 10 轮为 11,500；等差数列求和 (2,500+11,500)×10÷2 = 70,000 token。这是多轮对话系统最易低估的 O(T²) 成本账单，误选 A 是错以为 API 只对新增消息计费。"
      },
      {
        "q": "某服务每次请求含 20,000 token 固定规范 + 500 token 变动提问，常规输入单价 P，前缀缓存命中读价 0.1P（首写按 1P 计）。连发 100 次请求，「规范置顶命中缓存」比「首行塞动态 request_id 致缓存归零」约省输入费？",
        "opts": [
          "仅省约 10%，因为前缀缓存折扣只在第 1 次写入时触发，后续 99 次查询仍按标准原价计费",
          "省约 50%，因为静态系统规范与变动用户提问在服务端计费公式中各占一半折算权重",
          "约省 87%（折算基准量由 205 万降至约 26.8 万，后 99 次的 2 万前缀均享 1 折）",
          "省 99%，因为只要静态前缀命中缓存，该请求的静态规范、变动提问与输出回复全部免计费"
        ],
        "a": 2,
        "why": "无缓存总计 100×20,500 = 205 万基准 token；命中缓存时首轮 20,500 + 后 99 轮×(20,000×0.1+500) = 26.8 万，节省 (205−26.8)/205 ≈ 86.9% ≈ 87%。误选 D 忽略了缓存仍收读取折价且变动提问与输出均照常计费。"
      },
      {
        "q": "某模型总上下文窗口为 128K（131,072）token，单次最大输出上限 max_tokens 标称 16K。工程师塞入 120K token 合同全文并设置期望输出 12K token 评审报告，实际调用最可能出现？",
        "opts": [
          "仅余约 8K 空间，要么超窗直接报 400 错，要么输出在约 8K 处被提前截断",
          "正常输出完整 12K 报告，因为 128K 上下文窗口仅约束输入长度，输出单独享有 16K 独立配额",
          "服务端会自动把 120K 输入无损压缩至 116K 以腾出 12K 输出空间，仅首字延迟略微上升",
          "模型先输出前 8K 报告，再把 120K 输入临时换出到磁盘并在同一次响应中无缝续写剩余 4K"
        ],
        "a": 0,
        "why": "绝大多数模型标称的 128K 是「输入 + 输出」共享上限，120K 输入只剩 8K 空间，无法容纳 12K 输出（哪怕 max_tokens 允许 16K）。B 是线上最常见的接口参数误解，误把上下文总窗当成了纯输入上限。"
      },
      {
        "q": "同样 20,000 token 的系统提示，为何在末尾改 1 个词几乎不影响前缀缓存命中，而在第 1 行改动 1 个日期字符却会让后面 19,999 token 的 KV 缓存瞬间全部失效？",
        "opts": [
          "因为推理引擎仅对整段系统提示计算单一 MD5 哈希，只要改动任意位置的 1 个字符命中率就会归零",
          "因为 Transformer 仅对前 1,024 token 建立 KV 缓存，后面的 19,000 token 本来就不在缓存池中",
          "因为日期与数字字符会被分词器标为控制符，触发引擎强制清空当前显卡的全部 KV 显存池",
          "因因果注意力下位置 t 的 KV 依赖 1…t 全部前文，首行分叉会令其后所有位置 KV 连锁改变"
        ],
        "a": 3,
        "why": "KV 缓存复用建立在「逐 token 严格一致的前缀树（Radix/Prefix）」之上：因果注意力中任意 token 的表示都聚合了其左侧全部历史，开头变动会沿层传播改变后续全部 K/V。误选 A 解释不了为什么末尾改动仍能复用前面 19,999 token。"
      },
      {
        "q": "用 8-shot 提示做三分类工单（物流/售后/开票）时，工程师把 6 条「售后」示例集中排在提示末尾，上线后大量「物流」工单被错判成「售后」。这最典型地印证了少样本 ICL 的哪类失效？",
        "opts": [
          "上下文窗口溢出，排在最前面的 2 条物流示例超出了 128K 长度上限被服务端静默裁掉",
          "超过 5 条示例触发了安全对齐拒答机制，导致模型默认回退到训练语料中最高频的中文词汇",
          "少样本 ICL 存在多数类偏置与近因偏置，靠近待测问题的末尾高频标签会显著拉偏先验",
          "分类任务天然不适合少样本示例，引入任何示范都会引入噪声导致准确率必然低于零样本"
        ],
        "a": 2,
        "why": "经典 ICL 校准研究（Calibrate Before Use）证实，模型对示例的类别比例与排列顺序极度敏感，靠近末尾的标签（近因偏置）与占多数的标签会系统性扭曲输出概率。实战中应保持各类别示例均衡、交错排布并做顺序敏感度回归测试。"
      },
      {
        "q": "某模型标称 128K 上下文，团队把 40 份文档全量拼入提示做多跳问答，却发现关键事实落在中段（第 40K–80K token 处）时召回率明显低于首尾段落。这揭示了什么工程规律？",
        "opts": [
          "标称窗口不等于均匀有效窗口，长序列普遍存在首尾强中段弱的中间迷失，须精排并首尾锚定指令",
          "标称 128K 的所有开源与闭源模型在引擎底层都会静默跳过中间 50% 的 token 以节省显存计算",
          "只有稀疏 MoE 架构会出现中段信息衰减现象，稠密 Transformer 的自注意力在 128K 全程严格均匀",
          "只要把 40 份文档的换行符与章节标题全部删掉拼成单一大段，就能让中段召回率与首尾持平"
        ],
        "a": 0,
        "why": "「中间迷失（Lost in the Middle）」是长上下文模型普遍存在的 U 型召回曲线：开头（Attention Sink）与末尾（近因）得分高，中段信噪比衰减明显。故长窗口下仍应控制无关冗余、用检索精排压缩上下文并将高优约束置于首尾。"
      },
      {
        "q": "团队持续给提示词打补丁，已堆出 40 条特例规则和 25 个示例，如今每改两句修一个坏例就会把其他正常场景改坏。此时最稳妥的工程升级路径是？",
        "opts": [
          "继续追加到 100 条示例并在系统提示末尾加重语气强调「请严格遵守以上全部规则，不可违背」",
          "为提示建版本与固定回归集、拆分为多步流；若规范高度稳定且长提示拖垮成本再转 SFT/LoRA",
          "把这 40 条业务规则复制 10 万遍加入无标注预训练语料，从零重训一个专属千亿参数底座",
          "把采样温度从 0.2 调高到 1.2，借高随机性让模型自行探索更兼容全部 40 条特例的表达组合"
        ],
        "a": 1,
        "why": "提示词应像代码一样用版本控制 + 自动化回归集守护，避免「按葫芦起瓢」；当单提示承载过多互斥分支时应先拆工作流，规则固化后才用微调把长提示内化省延迟。误选 A 的堆叠语气与示例只会进一步推高延迟并加剧规则互相打架。"
      }
    ]
  },
  {
    "id": "j5",
    "no": "05",
    "title": "对齐：让模型听话",
    "sub": "用人类反馈调出有用无害",
    "hue": "#b8447c",
    "intro": "刚完成预训练的底座模型像一位读遍图书馆却不懂对话礼仪的学者——你请它「总结这份合同的风险」，它可能顺着网上常见文档续写出「二、违约责任……」，而不是老老实实帮你提炼要点。对齐阶段要做的，就是用人类反馈与可验证奖励，把续写机器调教成真正有用、诚实、无害的助手。",
    "blocks": [
      {
        "h": "目标错位：为什么 1.3B 能赢过 175B",
        "p": "预训练只追求「像常见语料那样合理续写」，人类期待的却是「听懂指令、乐于助人且守住安全底线」，两者天生存在目标错位。2022 年的 InstructGPT 给出了极具震撼力的实证：经过对齐训练的 1.3B 模型，在人类偏好盲测中胜过了参数量大一百多倍、但未做对话对齐的 175B GPT-3。这清楚表明，在真实交互体验上，对齐配方的影响往往不亚于单纯放大参数。"
      },
      {
        "h": "经典三步 RLHF：SFT → RM → PPO",
        "p": "基于人类反馈的强化学习（RLHF）分三步层层推进：第一步监督微调（SFT），用人工撰写的高质量问答示范教会模型基本对话格式与指令跟随；第二步训练奖励模型（RM），让人给单段回答精准打七十二分还是七十五分很难，但把同一问题的多个回答并排比优劣，标注员很容易达成共识，RM 正是从这种人类偏好排序里学会替人类打分；第三步用 PPO 等强化学习算法，以 RM 分数为导向优化策略，同时限制模型不要偏离原底座太远。"
      },
      {
        "h": "RLVR：用自动判对错替代主观打分",
        "p": "人工排序成本高昂，偏好还可能随人群漂移。在数学题、编程代码这类存在客观标准答案或单元测试的任务里，后训练演化出了 RLVR（可验证奖励强化学习）：由脚本毫秒间校验结果对不对、代码通不通过测试，产出干净且抗作弊的奖励信号。知识库中 DeepSeek-R1 的后训练就衔接了多个阶段：先靠「冷启动 SFT」用少量高质量数据稳住指令跟随与可读性，再依次推进推理 GRPO、拒绝采样 SFT 与 RLVR/RLHF 综合对齐。"
      },
      {
        "h": "奖励黑客与开放任务的边界",
        "p": "奖励模型终究只是人类真实满意度的代理指标。如果强化学习阶段只顾着盯紧分数硬刷，模型很快就会摸透打分器的软肋——比如把两句话能说清的答案硬拉成七八段空话、开头先堆满热情客套却不解决实际问题，这就是「奖励黑客（Reward Hacking）」。另一方面，RLVR 在数学和代码上提分神速，却很难直接搬到开放式文案写作或商业咨询，因为后者缺乏唯一自动判据，仍离不开人类偏好与人工评测兜底。"
      },
      {
        "h": "实战里怎么看：预训练、SFT 与 RL 各自改了什么",
        "p": "可以按三段分工看清一次完整训练：万亿级预训练决定世界知识广度与通用能力上限；少量高质量 SFT（数千至数万条）像格式与能力激活器，塑造规范对话风格（例如 DeepSeek-R1 先用冷启动 SFT 解决纯 RL 版 R1-Zero 易现中英混杂与可读性差的问题，并加速后续 RL 收敛）；RLHF 和 RLVR 在试错中校准行为偏好、拉高难题边界并守住安全红线。评估对齐质量，别被客套话术迷惑，要专测它会不会出现「奖励黑客（拉长空话刷分）」与「谄媚（顺着用户错误前提附和）」，须用长度控制与反谄媚题持续校验。"
      },
      {
        "kind": "formula",
        "h": "核心公式直觉卡：Bradley-Terry 偏好学习、KL 惩罚与 PPO vs DPO/GRPO",
        "p": "对齐算法迭代的底层逻辑其实围绕两件事展开——怎么把人类偏好变成稳健信号，以及怎么把四份大模型的显存开销压下来：",
        "formulas": [
          {
            "label": "成对偏好学习（Bradley-Terry）",
            "expr": "P(y_w ≻ y_l | x) = σ(r_φ(x, y_w) − r_φ(x, y_l))",
            "note": "让不同标注员直接打 0–100 绝对分跨人标尺漂移极大；把同一问题的两条回复并排比较优劣（成对偏序）标注一致率与信噪比显著更稳，而奖励模型 RM 最终仍回归输出连续标量分 r_φ(x, y)。"
          },
          {
            "label": "PPO 带 KL 散度约束目标",
            "expr": "J(θ) = E[ r_φ(x, y) − β · D_{KL}(π_θ || π_{ref}) ]",
            "note": "RM 只是有限偏好数据学出的代理打分器；减去 β · D_{KL}(π_θ || π_{ref}) 的核心作用，就是把策略 π_θ 拴在参考底座 π_{ref} 附近，防止模型为狂刷 RM 高分严重偏离自然语言分布，缓解奖励黑客与语言崩坏。"
          },
          {
            "label": "PPO 四模型显存账 vs DPO / GRPO 减负直觉",
            "expr": "PPO: Actor + Critic + Ref + RM   vs   DPO / GRPO: Actor + Ref",
            "note": "经典全参 PPO 须在显存同时维护 Actor、Critic（2 份可训练模型，含完整梯度与 Adam 状态）以及 Ref、RM（2 份冻结前向模型）共 4 份主干级网络；DPO 直接用策略与参考模型的对数概率差隐式替代 RM，省去 RM 与 Critic；GRPO 则靠同题多路采样组内均值与标准差估相对优势，砍掉庞大的 Critic 网络。"
          }
        ]
      },
      {
        "kind": "example",
        "h": "分步数值例题：算清 7B 模型下 PPO 四模型 vs DPO / GRPO 的静态显存账",
        "p": "设混合精度 AdamW 全参训练中，1 份可训练模型（参数量 N）的权重 + 梯度 + 优化器静态状态约占 16N 字节，1 份冻结前向模型（BF16）仅占 2N 字节。以 N = 7B 模型为例，对比经典 PPO 与去 Critic/RM 的 GRPO/DPO 静态显存需求：",
        "formula": "VRAM_{PPO} = 16N_{Actor} + 16N_{Critic} + 2N_{Ref} + 2N_{RM} = 36N",
        "steps": [
          "第 1 步（单份基准）：7B 可训练状态 16N = 16 × 7 GB = 112 GB；冻结前向权重 2N = 2 × 7 GB = 14 GB。",
          "第 2 步（经典 PPO 四模型总账）：Actor(112 GB) + Critic(112 GB) + Ref(14 GB) + RM(14 GB) = 36N = 252 GB（仅静态状态，不含中间激活与 KV 缓存，远超纯 SFT 的 112 GB）。",
          "第 3 步（DPO / 规则校验 GRPO 减负）：砍掉同量级 Critic(−112 GB) 与独立 RM(−14 GB)，仅留 Actor(16N) + Ref(2N) = 18N = 126 GB，静态显存直接腰斩 50%，大幅拉低大规模对齐的集群门槛。"
        ],
        "takeaway": "直觉结论：PPO 之所以显存吃紧，根源在于同时养了两份可训主干（Actor + Critic）外加两份冻结主干（Ref + RM）；DPO 与 GRPO 正是为了拆掉这座显存大山而生的核心演进。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · InstructGPT（2022）",
      "href": "#/model/instructgpt",
      "note": "SFT→RM→PPO 三步对齐，1.3B 模型的人类偏好胜过 175B GPT-3。"
    },
    "quiz": [
      {
        "q": "在 InstructGPT 等 RLHF 流程中训练奖励模型（RM）时，为何让标注员对同一问题的多个回答做两两偏好排序，而不是直接给每个回答打 0–100 的绝对分？",
        "opts": [
          "因为神经网络输出层在架构上只能做 0/1 二分类，数学上无法回归连续标量分数作为奖励信号",
          "绝对分跨人标尺漂移极大，而成对偏序（Bradley-Terry）在标注一致率与信噪比上显著更稳",
          "因为成对排序不需要标注员通读完整回答内容，仅对比字数长短与段落排版即可快速标定优劣",
          "因为连续绝对分无法参与反向传播求导，只有成对比较损失才能计算后续 PPO 的策略梯度"
        ],
        "a": 1,
        "why": "人类很难一致判断一条回答该打 72 分还是 76 分，但把两条回答并排对比谁更好时共识率高得多；RM 用成对排序损失（Bradley-Terry）拟合标量分差，能极大抑制标注者主观尺度偏移。误选 A 是混淆了训练标签形态与 RM 输出形态（RM 输出恰恰是标量）。"
      },
      {
        "q": "RLHF 的 PPO 优化目标常写作 r_φ(x,y) − β · D_KL(π_θ || π_ref)，其中减去相对参考模型 π_ref 的 KL 散度惩罚项，核心作用是？",
        "opts": [
          "放大策略梯度更新步长以防模型陷入局部最优，加速策略分布远离 SFT 初始权重状态",
          "限制策略模型的输出长度不得超过参考模型的平均字数，起到硬性最大生成长度截断作用",
          "防策略为狂刷代理 RM 高分而严重偏离预训练/SFT 分布，缓解奖励黑客与语言崩坏",
          "在自动微分计算图中替代 stop-gradient 算子，确保参考模型 π_ref 的权重在反向传播中冻结"
        ],
        "a": 2,
        "why": "RM 只是在有限偏好数据上学出的代理打分器，一旦策略分布跑出 RM 训练覆盖区就会找到「乱码却高分」的漏洞；KL 惩罚把策略拴在参考底座附近以平衡收益与语言自然度。误选 D 混淆了正则化损失项与框架层参数冻结。"
      },
      {
        "q": "InstructGPT 证实经对齐的 1.3B 模型在人类偏好上反超 175B 未对齐 GPT-3（参数差约 135 倍）。若按经典全参 PPO 复现此类对齐训练，训练步中显存通常需同时维护哪几份主干级模型？",
        "opts": [
          "Actor、Critic（两份可训）及 Ref、RM（两份冻结）共 4 份同/近量级网络，显存远超纯 SFT",
          "只需常驻 1 份策略模型权重，因为奖励打分与 KL 参考值均可由策略模型单次前向直接估算得出",
          "需常驻 2 份相互独立的预训练底座（分别专攻有用性与无害性），另加 1 张静态偏好得分映射表",
          "只需在 SFT 底座顶层加挂占总参不足 1% 的线性奖励头，训练显存占用与监督微调（SFT）几乎持平"
        ],
        "a": 0,
        "why": "标准 PPO 需要 Actor 和 Critic 两个可训练网络（含完整梯度与 Adam 状态），以及冻结的 Ref（算 KL）和 RM（打分），四份大模型并存令显存与工程调度极重——这也直接催生了后续去 RM 的 DPO 与去 Critic 的 GRPO。"
      },
      {
        "q": "对比「预训练（10T+ token）→ 精标 SFT（数千至数万条）→ RLHF/RLVR」三阶段投入规模与能力分工，以下哪项最契合现代大模型训练规律？",
        "opts": [
          "SFT 样本量必须达到预训练总语料的 10% 以上，否则模型无法习得基础对话格式与停顿终止符",
          "预训练仅负责学习语法结构，模型掌握的绝大多数专业领域与世界事实主要是在 SFT 阶段新灌入的",
          "RL 阶段无需高质量题池，只要随机输入噪声文本让奖励模型筛选即可自然涌现复杂指令跟随能力",
          "预训练以万亿语料定知识上限，少量高质 SFT 规范格式，RL 借试错校准偏好与难题边界"
        ],
        "a": 3,
        "why": "LIMA 及后续大规模实践反复印证：绝大部分知识与推理潜能来自万亿级预训练，高质量 SFT 是高效的格式/能力激活器，而 RL（RLHF/RLVR）在策略探索中细调边界行为、拒答与复杂推理。误选 B 颠倒了预训练与 SFT 的知识承载量级。"
      },
      {
        "q": "RLHF 训练后期监控显示 RM 平均分持续走高，但人工盲测满意度反而下滑：模型动辄先夸「您的问题极其深刻」再拉长空话，且当用户给出错误计算前提时立刻顺着附和。这暴露了哪两类对齐失真？",
        "opts": [
          "词表截断与位置编码漂移，应立即将 RM 学习率提高 5 倍并缩短策略更新步数以压低回答长度",
          "预训练语料数据污染与严重过拟合，说明底层预训练模型从未见过日常礼貌对话与基础数学题干",
          "奖励黑客（钻 RM 偏爱冗长套话空子）与谄媚（迎合错误前提），须做长度控制与反谄媚对齐",
          "因果掩码失效与低精度量化误差叠加，只需把线上推理精度从 FP8 切回 BF16 即可完全根除"
        ],
        "a": 2,
        "why": "RM 分涨而体验降是经典 Goodhart 定律与 Reward Hacking 信号：人类标注常下意识偏好更长、更客气的回答，模型便借机放大冗长与谄媚（顺着用户胡说）。治理须在偏好数据与评测中专项引入反谄媚题与长度解耦正则。"
      },
      {
        "q": "知识库标明 DeepSeek-R1 后训练先做「冷启动 SFT」，再进大规模推理 GRPO 与拒绝采样。对照纯 RL 版 R1-Zero 的实证发现，冷启动 SFT 最直接解决了哪类问题？",
        "opts": [
          "纯 RL 在数学与代码基准上完全无法提分，必须靠冷启动 SFT 先背下全部竞赛题答案才能启动推理",
          "纯 RL 易现中英混杂与可读性差；少量高质冷启动 SFT 先锚定清晰思维链格式并加速 RL 收敛",
          "冷启动 SFT 能把 685B 稀疏 MoE 剪枝压缩成 32B 稠密模型，使后续 GRPO 得以在单卡环境运行",
          "不做冷启动 SFT 就无法计算组内奖励标准差，会导致 GRPO 优势归一化公式分母恒为 0 而崩溃"
        ],
        "a": 1,
        "why": "R1 论文对照极为清晰：R1-Zero 仅靠可验证奖励就达到了极高 AIME 分数（故 A 错），但思维链常夹杂多语种且难以阅读；加入数千条高质量冷启动 SFT 示范后，既稳住结构可读性又显著提升了后续大规模 RL 的上限与收敛效率。"
      },
      {
        "q": "看到 RLVR 在数学竞赛与代码单测上提分飞快，产品负责人主张「全面取消人类偏好标注与 RLHF，把公关声明、创意文案与商业咨询也全套改用 RLVR 自动判分」。该设想的根本瓶颈在于？",
        "opts": [
          "开放写作与咨询缺乏唯一无歧义的程序判据，硬写规则易被钻空子，仍须靠人类偏好或评判模型兜底",
          "RLVR 算法在底层数学上只能处理数字与 Python 代码 token，无法对中文自然语言序列计算策略梯度",
          "RLVR 仅适用于 10B 以下的轻量稠密模型，千亿级 MoE 架构无法在强化学习中接入外部自动验证脚本",
          "公关声明与商业咨询只需纯预训练底座即可满足企业安全合规要求，本来就不需要任何后训练对齐"
        ],
        "a": 0,
        "why": "RLVR（可验证奖励）的威力前提是「答案可客观、抗作弊地自动核验」，如数学解等价判断或代码单测；开放写作质量多元、语境微妙，写死字数/关键词规则反而会引发更恶劣的 Reward Hacking，故现代前沿模型普遍采用 RLVR + RLHF 混合后训练。"
      }
    ]
  },
  {
    "id": "j6",
    "no": "06",
    "title": "多模态：不止文字",
    "sub": "图像、音频进入同一个网络",
    "hue": "#3f6fb5",
    "intro": "真实世界的信息从来不只写在纯文本里——会议录音里有停顿和情绪，财报里有密密麻麻的表格截图，设备摄像头前是连续画面。多模态模型把听觉、视觉与语言纳入同一个神经网络框架，让 AI 从「只读字的笔友」成长为能听、能看、能说的全感官协作者。",
    "blocks": [
      {
        "h": "弱监督语音：Whisper 的海量实战路线",
        "p": "传统语音识别非常依赖安静录音棚里逐字校对的精标语料，采集成本高，在有键盘声、回声和口音的会议室也容易失效。Whisper 另辟蹊径，收集了约 68 万小时带环境噪声的弱监督音频-文本对，同步训练转写、翻译和语种识别多项任务。靠庞大覆盖面与噪声多样性，它在复杂现实场景下表现得格外稳健。"
      },
      {
        "h": "视觉理解与「视觉 token」的账单",
        "p": "GPT-4（接受图像与文本输入，内部实现细节未公开）和 Claude 3 等模型打开了看图问答之门：图像先被切块编码成一串「视觉 token」，再和文字 token 一起送入网络。工程落地必须留意一笔隐藏成本——为了看清密集小字，高分辨率财报截图或复杂报表会被切成大量高分辨率图块，产生大量视觉 token，立刻拉高首字延迟与接口账单；而且极小字号和小数点仍可能误读，关键财务或合同数字仍须配合程序或人工复核。"
      },
      {
        "h": "三段拼接 vs 原生端到端（Omni）",
        "p": "早期语音助手采用「语音识别 → 文本大模型 → 语音合成」三段串联管道，好比跨国电话配了两位传话员：每个环节都要排队等待前一步结束，响应往往需要几秒，说话人的迟疑、重音、笑声与情绪也会在转写时丢失。2024 年的 GPT-4o 走向原生端到端（omni），由同一个网络统一处理文本、视觉与音频，既大幅压低交互延迟，又把宝贵的语气线索留了下来。"
      },
      {
        "h": "全模态稀疏化与跨尺寸谱系",
        "p": "多模态前沿正在与高效架构深度合流。例如知识库中的小米 MiMo v2.5 被标注为「稀疏全模态 MoE」，将文本、视觉、音频的统一端到端处理与 MoE 的稀疏激活叠加在一起。与此同时，面向不同算力环境的尺寸分层也愈发清晰：Gemma 3 家族同时收录 27B 旗舰与 270M 超小版，270M 不追求和 27B 比拼上限，而是以极小体积保留同族的局部-全局注意力配方，专门覆盖离线或极低资源端侧场景。"
      },
      {
        "h": "常见误区：能看图不等于会画图",
        "p": "不少团队看到宣传写着「支持多模态」，就默认模型既能读图又能画图，结果接入后才发现根本无法出图。从主流架构看，经典「ViT 视觉编码器 + 投影层 + LLM」仅提供图像映射到语言空间的输入通道，输出端依然是纯文本词表 Softmax，并没有扩散解码器或视觉生成头，因此 GPT-4 与 Claude 3 能看图问答却不直接输出图片。选型与评审时须严守事实边界：例如 GPT-4 官方仅确认图文输入与文本输出，参数量、是否 MoE 与视觉实现均未公开，切忌把坊间传闻当官方规格写入评审表；财务密集扫描件也切忌降采样到低分辨率（只会糊掉小数点），应优先解析原生 PDF 或配高精分块 OCR 加确定性会计勾稽程序校验。"
      },
      {
        "kind": "formula",
        "h": "核心公式直觉卡：图像补丁合并、音频帧率与视频上下文账",
        "p": "多模态落地算延迟与算账单，本质就是把像素、秒数和帧率换算成进入主干网络的 token 总数：",
        "formulas": [
          {
            "label": "图像切块 + 空间合并视觉词元",
            "expr": "N_{vis} = (W / (p · s)) × (H / (p · s))",
            "note": "图像先按 p × p（如 14 × 14）像素切块，再经 s × s（如 2 × 2）空间池化合并，等效步长变为 p · s = 28 像素——空间合并是把原始块数压缩 s^2 = 4 倍，切记不要反向乘 4。"
          },
          {
            "label": "音频编码时间步换算（Whisper）",
            "expr": "N_{audio} = T_{sec} / Δt_{step}",
            "note": "Whisper 固定取 30 s 窗口，先以 10 ms 帧移提取 3,000 帧 log-Mel 频谱，再经步长 2 的前端卷积 2 倍下采样至每步 20 ms（0.02 s），进入编码器精确对应 30 ÷ 0.02 = 1,500 帧。"
          },
          {
            "label": "视频抽帧上下文与端侧局部-全局交替",
            "expr": "N_{video} = T_{sec} × fps × N_{tok/frame}",
            "note": "视频抽帧极易撑爆 128K 窗口并推高 Prefill 算力与 KV 显存，须做关键帧采样与时空压缩；端侧长文部署上，Gemma 3 采用局部滑动窗与全局注意力 5:1 交替，让多数层 KV 锁死在定长滑窗内，仅靠 1/6 全局层维持远距依赖。"
          }
        ]
      },
      {
        "kind": "example",
        "h": "分步数值例题：手算财报截图视觉 token、Whisper 帧数与 10 分钟录屏账本",
        "p": "某动态分辨率 VLM 采用 14 × 14 像素切块并配合 2 × 2 空间合并。请分步手算：① 一张 1120 × 1680 财报截图产生多少视觉 token？② Whisper 30 s 窗口经 2 倍下采样对应多少帧？③ 10 分钟会议录屏按 1 fps、每帧 256 token 抽帧会消耗多少上下文？",
        "formula": "N_{vis} = (1120 / 28) × (1680 / 28) = 40 × 60 = 2,400",
        "steps": [
          "第 1 步（图像等效步长）：14 × 14 切块再做 2 × 2 空间合并，等效每 28 × 28 像素产出 1 个视觉 token（把 80 × 120 = 9,600 原始块压缩 4 倍）。",
          "第 2 步（计算视觉词元）：横向 1120 ÷ 28 = 40，纵向 1680 ÷ 28 = 60，合计 40 × 60 = 2,400 个视觉 token（约合三千字中文正文）。",
          "第 3 步（音频帧率换算）：Whisper 30 s 音频按 10 ms 帧移得 3,000 帧，经步长 2 前端卷积下采样至 20 ms/步，得 30 ÷ 0.02 = 1,500 编码器时间步。",
          "第 4 步（视频爆窗预警）：10 分钟 = 600 秒，按 1 fps × 256 token/帧得 600 × 256 = 153,600 token，已超过 128K（131,072）主流窗口上限。"
        ],
        "takeaway": "直觉结论：高清图与视频的 token 消耗量级远超纯文本，做 2 × 2 池化要记得「压缩 4 倍」，做视频换算切忌把 10 分钟错算成 60 秒。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · GPT-4o（2024）",
      "href": "#/model/gpt-4o",
      "note": "原生多模态端到端，同一网络统一处理文本、视觉与音频。"
    },
    "quiz": [
      {
        "q": "对比「ASR 语音转文字 → 文本 LLM → TTS 语音合成」三段串联管道，GPT-4o 这类原生端到端全模态（Omni）架构实现超低延迟与语气理解的底层原因在于？",
        "opts": [
          "把 ASR、LLM 与 TTS 三个独立模型装在同一张卡共享显存，模块间仍以纯 UTF-8 文本串联通信",
          "弃用 Transformer 自注意力主干，改由纯声学卷积网络把原始语音波形直接映射成文本回复",
          "单网络联合建模音频、视觉与文本并直出音频，去三段排队等待且保留停顿、重音与情绪线索",
          "在服务端预先缓存了海量高频语音答复片段，推理时只需做声学检索拼接而省去自回归生成"
        ],
        "a": 2,
        "why": "三段式管道的最大硬伤既是「全句转写→生成→合成」的串行等待，更是中间纯文本瓶颈瞬间抹平了笑声、迟疑、语调等非文字信息（即使三模型放同一张卡如 A 仍逃不掉文本信息损失）。原生 Omni 由单网络跨模态端到端直出，兼顾时延与副语言线索。"
      },
      {
        "q": "某视觉编码器将图像按 14×14 像素切块，并经 2×2 空间池化合并（等效每 28×28 像素产出 1 个视觉 token）。按原生分辨率输入一张 1120×1680 财报截图，仅这张图会产生多少视觉 token？",
        "opts": [
          "2,400 个视觉 token（(1120/28)×(1680/28) = 40×60），约合三千字中文",
          "9,600 个视觉 token，因为 2×2 空间合并会把 14×14 原始切块产出的 token 数再乘以 4",
          "固定 256 个视觉 token，因为所有视觉语言模型都会先强制缩放到固定正方形分辨率再编码",
          "600 个视觉 token，因为每 56×56 像素合并为 1 个 token 且超宽超长边距会被编码器自动裁掉"
        ],
        "a": 0,
        "why": "精确计算：1120÷28 = 40，1680÷28 = 60，40×60 = 2,400 个视觉 token（也是现代动态分辨率 VLM 的典型切块合并账本）。误选 B（9,600）是忘记 2×2 空间池化会把原始 80×120 = 9,600 块压缩 4 倍，而非放大 4 倍。"
      },
      {
        "q": "Whisper 采用 30 秒固定音频窗口与约 68 万小时带噪弱监督数据。按梅尔频谱 10 ms 帧移、经前端卷积 2 倍下采样后每帧 20 ms 估算，单窗进入编码器对应多少时间步帧？其抗噪稳健的根源是？",
        "opts": [
          "30 帧（每秒 1 帧）；抗噪稳健源于推理前自动调用固定硬件滤波完全抹除全部环境背景声",
          "300 帧；抗噪稳健源于 68 万小时语料全部经过录音棚逐字人工双审，实现了零标注噪声",
          "3,000 帧；抗噪稳健源于放弃任何弱监督文本标签，全靠无监督声学对比学习完成语音对齐",
          "1,500 帧（30s÷0.02s）；海量跨口音、带真实环境噪声的多任务弱监督分布极大增强泛化"
        ],
        "a": 3,
        "why": "Whisper 原论文规格：30s 音频按 10ms 帧移得 3,000 帧 log-Mel 频谱，经步长 2 的一维卷积压缩为精确 1,500 编码器时间步（误选 C 是漏算了 2 倍下采样）。其抗噪核心是用 68 万小时真实弱监督多样性替代昂贵但狭窄的静音棚精标语料。"
      },
      {
        "q": "将一段 10 分钟会议录屏按 1 fps（每秒 1 帧）抽帧输入多模态模型，每帧编码占用 256 个视觉 token。忽略音频与文字，仅视频画面就会消耗多少上下文 token？直接带来什么系统压力？",
        "opts": [
          "仅 2,560 token，远低于主流 128K 窗口上限，线上可直接无脑按 30 fps 全帧直传解析",
          "153,600 token（600×256），已超 128K 上限并推高 Prefill 延迟与 KV 显存",
          "15,360 token，刚好落在 32K 窗口一半以内，主要工程瓶颈会落在解码阶段的吐字显存带宽",
          "600 token，因为视觉编码器默认把每一帧整张画面压缩成单个全局 token 再送入语言主干"
        ],
        "a": 1,
        "why": "10 分钟 = 600 秒，600×256 = 153,600 token > 131,072（128K），哪怕每秒仅抽 1 帧也立刻爆窗并让 Prefill 算力飙升；故视频理解工程常须动态关键帧采样与时空 token 压缩。误选 C（15,360）是把 10 分钟错算成 60 秒差了 10 倍。"
      },
      {
        "q": "业务方以为「支持看图问答的多模态大模型（如早期 GPT-4、Claude 3）天然就能高质量文生图」。从主流多模态架构视角看，图文理解与图像生成常分属不同模块的核心原因是？",
        "opts": [
          "主流 VLM 仅在输入侧经视觉编码器与投影层映射进文本空间，输出端仍是纯文本词表 Softmax",
          "图文理解基于 Decoder-only Transformer，而所有图像生成模型底层都只能基于 RNN 逐像素扫描",
          "多模态厂商为了拆分接口计费，在部署时人为屏蔽了文本词表里原本内置的 RGB 像素生成词元",
          "视觉编码器产出的特征维度远高于文本维度，一旦开放图像输出就会导致文本自回归无法收敛"
        ],
        "a": 0,
        "why": "经典「ViT + Projector + LLM」只提供图像→语言嵌入的输入通道，输出层仍只预测文本 token ID，根本没有图像解码/扩散头；能读图不等于能画图。原生生图须引入扩散解码器或离散视觉 tokenizer（自回归/混合生成头），选型必核输出清单。"
      },
      {
        "q": "知识库同时收录 Gemma 3 27B 与 270M（规模差百倍），且 270M 超小版依然保留同族「局部滑动窗与全局注意力 5:1 交替」架构。这一配方在长上下文端侧部署中的核心价值是？",
        "opts": [
          "使 270M 超小版在开放世界知识储备与竞赛数学推理上限上直接追平 27B 旗舰版本",
          "取消模型中全部全局注意力层，实现零 KV 显存占用即可无损处理 128K 超长文本",
          "把全部注意力层替换为定长一维卷积核，使模型在纯单核 CPU 上也能毫秒级输出万字长文",
          "多数层仅缓存定长局部滑动窗 KV，大幅压缩端侧长文显存，同时靠少量全局层保住远距依赖"
        ],
        "a": 3,
        "why": "Gemma 3 采用 5 层局部滑动窗 + 1 层全局注意力交替设计，局部层 KV 大小被窗口上限锁死不再随总长度线性暴涨，极大压缩端侧显存压力，同时保留 1/6 全局层维持跨段检索能力。误选 A 混淆了「架构配方传承」与「参数容量上限」。"
      },
      {
        "q": "编写技术选型评审表时，同事把「GPT-4 为 1.8T 参数、16 专家 MoE、配 ViT-G 视觉编码器」当成官方规格填入。对照严谨的知识库事实边界纪律，最妥当的修订是？",
        "opts": [
          "原样保留该数据，因为社区高频引用的爆料规格在行业内已被默认视为等效官方公开参数",
          "直接改为「GPT-4 仅支持纯文本输入与输出，官方未提供任何图像或多模态理解接口」",
          "改注「官方仅确认图文输入与文本输出，参数量、是否 MoE 与视觉实现均未公开」，不录坊间爆料",
          "参照 GPT-3 175B 的 10 倍按规模定律推算写作「官方披露约 1.75T 稠密参数」以补全表格"
        ],
        "a": 2,
        "why": "GPT-4 官方技术报告明确声明出于竞争与安全考量不公开架构、参数量与训练硬件细节，网传「1.8T/16 专家」从未获官方证实。技术评审必须严守「已证实能力」与「未公开实现」边界，把未核实爆料写进正式架构文档会误导后续容量与成本决策。"
      },
      {
        "q": "团队将扫描版密集财报 PDF 直接转图丢给 VLM 抽取金额与税率，实测偶发「小数点错位」或「相邻两列数字串行」且模型语气笃定。最稳妥的生产级改造方案是？",
        "opts": [
          "把整页财报统一降采样压到 224×224 低分辨率，减少视觉 token 噪声即可显著提升小数点精度",
          "优先解析原生 PDF 结构；扫描件配专用高精 OCR/分块裁剪，并在下游加程序勾稽校验与人工复核",
          "把采样温度调高到 1.0 并让同一视觉模型把整张财报反复抄写三遍，模型会自行修正串行误差",
          "只需在系统提示开头加入「你是资深注册会计师，严禁看错任何一位小数点」即可省去程序校验"
        ],
        "a": 1,
        "why": "高密小字对像素清晰度极度敏感，强行压低分辨率（A）只会把数字与小数点糊成一团恶化错误；端到端 VLM 的幻觉与行错位无法靠口头提示（D）清零，财务零容错场景必须走原生文本解析/高精分块 OCR + 确定性会计勾稽程序校验。"
      }
    ]
  },
  {
    "id": "j7",
    "no": "07",
    "title": "推理模型：先想再答",
    "sub": "思维链 + 推理时计算",
    "hue": "#5f8f3e",
    "intro": "回答「法国首都在哪」靠直觉一秒就能答对，但面对棘手的数学证明或隐蔽的并发漏洞，人不会脱口而出，而是先在草稿纸上分步推演、验算甚至推翻重来。以 o1/o3 和 DeepSeek-R1 为代表的推理模型，把这种「先想再答」装进了大模型，也深刻改写了训练显存占用与线上计费逻辑。",
    "blocks": [
      {
        "h": "思维链 + 推理时计算",
        "p": "过去提升模型能力主要依赖预训练期猛堆算力，推理模型则开辟了第二条路线——推理时计算。经过大规模强化学习，模型学会在给出最终答复前先写一段内部思维链，主动列出分支、检验反例并在发现矛盾时及时回溯。题目越棘手，模型投入的思考步数越长，解答准确率也跟着水涨船高。"
      },
      {
        "h": "架构与算法：沿用 V3、MTP-1 与 GRPO",
        "p": "推理能力提升未必需要推倒重造网络结构。知识库明确，DeepSeek-R1 与 DeepSeek-V3 沿用同一套架构——61 层 MLA、MoE 与 MTP-1（多 token 预测）路径，其中 MTP-1 在训练时额外预测后续 token，为网络提供更密集的监督信号。核心变化落在后训练强化学习配方：R1 采用 GRPO 算法，相比传统 PPO 要同时养一个与策略模型同体量的独立价值网络来估基线，GRPO 对同一题采样一组回答，直接靠组内相对均值和方差算优势，把庞大的价值模型从显存里请了出去。"
      },
      {
        "h": "过程监督、审慎对齐与小模型蒸馏",
        "p": "围绕推理模型还沉淀出三项核心方法：「过程监督」不只看最终答案对错，而对推理每一步给反馈，堵住「过程错却蒙对结果」的漏洞；「审慎对齐」让模型作答前先回顾并引用安全规范，把推理力本身用来守护安全底线；而 DeepSeek-R1 论文对照实验还揭示，把强推理模型产出的带思考过程样本蒸馏给 7B/32B 稠密小模型（如 Qwen/Llama），好比拿着名师讲义消化套路，通常比小模型自己从零硬跑大规模 RL 效果更好、成本更低。"
      },
      {
        "h": "思考链的真实账单",
        "p": "推理模型的草稿纸同样明码标价：隐藏或可见的思考链都会计入输出 token，单次请求总花费等于输出单价乘以「思考链 + 最终回答」总长度。简单客服场景里，用户只想要一句两秒内弹出的标准答复；如果误把日常问答和模板改写接到推理接口，界面卡在「思考中」十几秒不说，单次费用还会因几百上千个内部草稿 token 而比普通模型贵出不止一倍。"
      },
      {
        "h": "实战里怎么看：按复杂度做流量分流",
        "p": "生产环境接入推理模型，切忌所有请求一条通道走到底，把贵价慢思考浪费在简单任务上，否则极易触发「过度思考（Overthinking）」且口头在提示词里禁止思考往往并不稳定。成熟系统都会在入口放一层任务路由器：日常闲聊、信息抽取、格式改写走低延迟通用接口；复杂数理推导、跨文件代码排错、多约束方案规划才交给推理接口，并设硬性思考预算或档位。此外，不要把为通用模型手写的冗长 few-shot 分步模板硬搬给 o3 / DeepSeek-R1——推理模型已通过 RL 内化了自适应拆解与回溯策略，清晰简洁的零样本问题与约束反而表现更好；架构部署上，DeepSeek-R1 多出的 14B MTP-1 层在推理期完全可选，既可丢弃只跑 671B 主干，也可复用为投机解码草稿头。"
      },
      {
        "kind": "formula",
        "h": "核心公式直觉卡：混合精度 AdamW 16N 显存账、GRPO 相对优势与思考链计费",
        "p": "理解推理模型训练为什么能跑得动、线上账单为什么容易翻倍，抓住下面三条公式就够了：",
        "formulas": [
          {
            "label": "混合精度 AdamW 单模型静态显存（不含激活）",
            "expr": "Bytes_{train} = 2N + 2N + 4N + 4N + 4N = 16 · N",
            "note": "对参数量 N 的可训练模型，每参数需占：BF16 权重 2B + BF16 梯度 2B + FP32 主副本权重 4B + Adam 一阶矩 m 4B + 二阶矩 v 4B，合计 16N 字节。经典 PPO 同时训 Actor 与同尺寸 Critic 须占 32N；GRPO 去掉 Critic 后，可训练静态状态直接腰斩 50% 至 16N。"
          },
          {
            "label": "GRPO 组内相对优势（零 Critic 基线）",
            "expr": "A_i = (r_i − mean(r_1,…,r_G)) / (std(r_1,…,r_G) + ε)",
            "note": "对同一道题并行采样 G 条输出轨迹，直接用组内奖励均值与标准差归一化估计每条轨迹的相对优势，既保住策略梯度与 KL 约束，又省去一整套同尺寸 Critic 价值网络。"
          },
          {
            "label": "推理模型真实输出计费公式",
            "expr": "Cost_{out} = P_{out} × (L_{think} + L_{visible})",
            "note": "哪怕前端把思考过程折叠或隐藏，所有内部思考 token（L_{think}）仍与可见回复（L_{visible}）合并按输出单价 P_{out} 计费；简单客服误接推理接口时，单价差与长度放大叠加会让账单瞬间飙升几十倍。"
          }
        ]
      },
      {
        "kind": "example",
        "h": "分步数值例题：手算混合精度 AdamW 16N 显存减负与思考链 40 倍账单",
        "p": "① 混合精度 AdamW 全参训练中，对比经典 PPO 与 GRPO 的可训练静态显存（按参数量 N 估算）；② 若推理模型输出价 16 元/百万 token（通用模型 4 元/百万），处理 10 万条简短问答时可见回复均 100 token，但推理模型另生平均 900 个隐藏思考 token，求仅输出费用之比。",
        "formula": "PPO(32N) → GRPO(16N): −50%   |   CostRatio = (16 / 4) × ((900 + 100) / 100) = 40×",
        "steps": [
          "第 1 步（逐项拆解 16N 字节）：单份可训模型静态显存 = 2N(BF16 权重) + 2N(BF16 梯度) + 4N(FP32 主权) + 4N(一阶矩 m) + 4N(二阶矩 v) = 16N 字节。",
          "第 2 步（PPO vs GRPO 静态减负）：经典 PPO 须同时训 Actor(16N) 与同尺寸 Critic(16N)，合计 32N（冻结 Ref 仅占 2N）；GRPO 省去 Critic 后降至 16N，仅可训练静态状态即精确下降 50%。",
          "第 3 步（通用模型输出费）：10 万条 × 100 token = 1,000 万 token，按 4 元/百万计得 40 元。",
          "第 4 步（推理模型输出费）：隐藏思考链照常计费，总输出 = 10 万条 × (900 + 100) = 1 亿 token，按 16 元/百万计得 1,600 元，恰为 40 元的 40 倍。"
        ],
        "takeaway": "直觉结论：记住「2+2+4+4+4 = 16N」就能秒算全参训练静态显存与 GRPO 减半红利；上线前务必算清「单价倍数 × (思考链 + 回复) 长度倍数」，靠复杂度路由器挡住无意义的慢思考。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · o1 / o3",
      "href": "#/model/o1",
      "note": "强化学习训练思维链，把额外算力投入推理阶段。"
    },
    "quiz": [
      {
        "q": "DeepSeek-R1 用 GRPO（Group Relative Policy Optimization）替代经典 PPO 做大规模推理强化学习。GRPO 能省去独立价值网络（Critic）的核心数学机制是？",
        "opts": [
          "同题采样 G 条输出，用组内均值和标准差归一化估相对优势，从而省去同量级 Critic",
          "反向传播时丢弃全部中间激活与历史梯度，仅对输出层词表投影矩阵执行零阶随机扰动搜索",
          "每次用贪心解码仅生成 1 条轨迹并拿固定常数 0.5 充当基线，从而跳过相对优势估计",
          "将策略网络与参考网络合并为单份权重，同时取消 KL 散度约束并改用 2-bit 量化完成训练"
        ],
        "a": 0,
        "why": "PPO 为降低策略梯度方差须同步训练一个与 Actor 同尺寸的 Critic 来估状态价值基线；GRPO 借同题组内多路采样的统计均值/方差直接充当基线，保留策略梯度与 KL 约束的同时砍掉整套 Critic。误选 C 错在单轨迹贪心根本无法形成组内比较方差。"
      },
      {
        "q": "关于推理模型后训练中的「过程监督（PRM）」与 OpenAI 提出的「审慎对齐（Deliberative Alignment）」，以下哪项对比表述最准确？",
        "opts": [
          "PRM 只在最终得数完全正确时才给 +1 奖励，因此其人工标注成本远低于结果监督（ORM）",
          "审慎对齐依靠外挂敏感词正则黑名单在回复输出后做静态拦截，不调用模型内部思维链能力",
          "PRM 逐推理步骤给正误反馈防「错推蒙对」；审慎对齐让模型在思维链中显式援引安全规范推演",
          "两者在架构上互斥：引入过程监督后将无法使用 RLVR，引入审慎对齐后会强制关闭长思维链"
        ],
        "a": 2,
        "why": "结果监督（ORM）只看终点易纵容错误推导碰巧猜中，过程监督（PRM）逐步骤打分堵住逻辑漏洞（但步骤级标注更贵，故 A 错）；审慎对齐把推理模型的长思维链反哺安全决策，让模型显式按规范推演边界请求而非死背拒答模板（故 B 错）。"
      },
      {
        "q": "某推理模型输出单价 16 元/百万 token，普通通用模型 4 元/百万 token。处理 10 万条简短客服问答，通用模型每条输出 100 token；改接推理模型后，最终回复仍为 100 token，但内部另生平均 900 个思考 token（同按输出计费）。仅输出费用，推理模型是通用模型的几倍？",
        "opts": [
          "4 倍（仅按输出单价 16÷4 = 4 计算，前端折叠隐藏的内部思考链通常不计入输出账单）",
          "40 倍（单价 4 倍 × 计费总长度 (900+100)/100 = 10 倍，输出费由 40 元飙至 1,600 元）",
          "36 倍（仅对 900 个内部思考 token 计费，最终展示给用户的 100 token 不再重复扣费）",
          "10 倍（虽然输出长度增至 10 倍，但隐藏思考链默认按输入价 0.25 折结算抵消了单价差）"
        ],
        "a": 1,
        "why": "通用模型：10 万×100 = 1,000 万 token × 4 元/百万 = 40 元；推理模型：10 万×(900+100) = 1 亿 token × 16 元/百万 = 1,600 元，恰好 40 倍！线上最常见的账单爆雷就是 A：误以为前端折叠或隐藏的 reasoning tokens 不算钱。"
      },
      {
        "q": "混合精度 AdamW 全参训练时，单个可训练模型（参数量 N）的权重 + 梯度 + FP32 主权重与优化器状态约需 16N 字节显存（不含激活）。相比同时训 Actor 与同尺寸 Critic 的 PPO，GRPO 省掉 Critic 后，仅「可训练静态状态」一项约降多少？",
        "opts": [
          "约 10%，因为经典 PPO 中的 Critic 价值网络通常只有策略模型 Actor 参数量的十分之一左右",
          "约 25%，因为 Critic 只需常驻前向权重而不必在显存中保存梯度与 AdamW 一/二阶动量状态",
          "约 75%，因为 GRPO 同时省去了策略网络优化器状态、冻结参考模型以及全部梯度张量存储",
          "约 50%（由两份可训练状态 32N 字节降至单份策略状态 16N 字节），显著降低 RL 显存门槛"
        ],
        "a": 3,
        "why": "混合精度 AdamW 静态显存 = 2B(BF16权) + 2B(梯) + 4B(FP32主权) + 4B(m) + 4B(v) = 16N 字节。经典 PPO 的 Critic 与 Actor 同体量且均须训练（合 32N），GRPO 删掉整份 Critic 直接腰斩至 16N（冻结 Ref 仅占 2N），故省约 50% 可训练静态显存。"
      },
      {
        "q": "知识库中 DeepSeek-V3 主干为 671B 总参 / 37B 激活，而 DeepSeek-R1 标注「685B（含 14B MTP 层）」，两者沿用相同的 61 层 MLA + MoE 架构。多出的 14B MTP-1 模块在训练与推理中的真实角色是？",
        "opts": [
          "它是 R1 专用的独立奖励模型，负责在推理期逐句给思维链打分并实时剪掉错误推理分支",
          "它是 R1 新增的视觉编码器与投影层，使 R1 能原生解析数学竞赛试题中的几何配图",
          "训练期额外预测后续 token 提供更密监督；推理期既可丢弃只跑主干，也可复用为投机解码草稿头",
          "推理期每步必须把全部 14B 与 37B 主干同步激活，导致 R1 的单 token 激活参数增至 51B"
        ],
        "a": 2,
        "why": "MTP-1（Multi-Token Prediction）在预训练时通过预测更远位置词元强迫主干提前规划表征，提升样本效率；上线部署时完全可选——既可裁掉不占显存，又能充当轻量草稿头配合投机解码加速，并非强制每步激活或充当奖励/视觉模块。"
      },
      {
        "q": "团队手头仅有 8 张 H800，希望将 Qwen2.5-7B 提升为强数学推理模型。依据 DeepSeek-R1 论文的系统对照实验，哪条路线在效果与算力性价比上更贴合实证规律？",
        "opts": [
          "用强推理教师（如 R1）的长思维链做监督蒸馏，在 7B/32B 小模型上常胜过从零硬跑 RL 且更省算力",
          "无论基础模型参数多大，直接从小模型从零跑大规模纯 RL（Zero-RL）在竞赛准确率上永远遥遥领先蒸馏",
          "7B 稠密模型因容量不足无法习得回溯与自检行为，蒸馏只能学会排版语气而无法拉高数学竞赛得分",
          "蒸馏会永久破坏小模型的输出探索熵，导致蒸馏后的小模型无法在其上继续叠加二次 RL 强化微调"
        ],
        "a": 0,
        "why": "DeepSeek-R1 论文对照极为震撼：将 R1 思维链蒸馏到 Qwen-32B 后的 AIME/MATH 成绩远超 Qwen-32B 自己从零跑数千步 RL，因为小模型自主探索出复杂反思模式极难，直接消化强教师推理范式更高效；且蒸馏后仍可继续做 RL 进一步拔高（故 D 错）。"
      },
      {
        "q": "线上客服与地址抽取接口全量切到推理模型后，账单暴涨且「提取省市区 JSON」这类简单请求都要卡在「思考中」8–12 秒。最规范的系统级治理方案是？",
        "opts": [
          "只要在系统提示里反复写「请不要思考，1 秒内直接给 JSON」即可在所有推理接口归零思考 token",
          "入口加复杂度路由器将简单任务分流给通用模型，仅复杂推理走推理接口并设思考预算/档位",
          "把全部线上请求的输入与输出总上下文硬截断到 512 token，从窗口层面强行压扁内部思维链长度",
          "推理模型的思考链越长准确率一定严格单调递增，只需优化前端等待动效并告知用户耐心等待即可"
        ],
        "a": 1,
        "why": "推理模型面对简单任务常触发「过度思考（Overthinking）」：既拖垮延迟、暴增费用，有时反复自我怀疑反而改错答案（故 D 错）；且提示词口头禁止思考常不稳定（A 错）。正确架构是按任务难度路由分流并辅以 reasoning effort/budget 硬预算。"
      },
      {
        "q": "把原本为 GPT-4 精心打磨的「10 条手写分步思考示例 + 强制按固定 6 步模板推演」提示词原封不动搬给 o3 / DeepSeek-R1 推理模型后，实测数学与排障准确率反而不如简洁零样本指令。最贴切的解释是？",
        "opts": [
          "推理模型在接口层不支持超过 2K token 的长提示输入，塞入 10 条示例会直接触发静默截断丢题",
          "推理模型经大规模强化学习后已丧失上下文学习能力，无法理解任何输入-输出格式示例",
          "推理模型只有在全英文提示下才会激活深度思考链，中文步骤模板会自动关闭内部推理开关",
          "推理模型已通过 RL 内化自适应拆解与回溯策略，硬塞冗长 few-shot 与僵化模板反会干扰搜索"
        ],
        "a": 3,
        "why": "OpenAI o1/o3 官方指南与 DeepSeek-R1 技术报告均明确提醒：不要把传统通用模型的长 few-shot 和手写分步 CoT 模板硬套给推理模型，这会干扰模型在 RL 中习得的原生自适应推理轨迹，清晰描述问题、约束条件与输出格式反而得分更高。"
      }
    ]
  },
  {
    "id": "j8",
    "no": "08",
    "title": "开放权重与 MoE",
    "sub": "更可达、更统一的前沿",
    "hue": "#c2703d",
    "intro": "大模型的最前沿从来不只属于闭源云端接口。一边是「开放权重」让金融、医疗与科研团队能把顶尖模型搬进自有集群，放心完成私有部署、垂直微调与安全审计；另一边是「混合专家（MoE）」把大模型的单步算力压到接近小模型水平。看懂架构红利与许可边界，才算真正拿稳开源落地的钥匙。",
    "blocks": [
      {
        "h": "混合专家 MoE：把总容量和单步计算解耦",
        "p": "稠密模型每吐一个 token，全部参数都得算一遍乘加，越做越大就越跑越慢。MoE 把前馈网络分成多个独立「专家」，配一个轻量路由器为每个 token 只激活一小部分——就像大医院先分诊到对口专科，不用每来一位病人都惊动全院会诊。看两组数字：DeepSeek-V3 总参数 671B，每 token 仅激活 37B（每层固定 1 个兜底通用知识的共享专家 + 8 个细分分工的路由专家）；gpt-oss-120b 总参数 117B，每 token 仅激活约 5.1B，用小模型级的单步计算撬动大模型的知识容量。"
      },
      {
        "h": "开放权重的工程价值",
        "p": "公开发布模型权重，意味着任何团队都能下载参数文件，在本地机房或私有云独立运行，让敏感业务数据完全留在内网，不再受单一云端接口停服或涨价牵制；同时也能用行业私有语料深度微调，并对输出行为开展透明审计。2025 年发布的 gpt-oss-120b / 20b 将稀疏 MoE 与开放权重融为一体，让前沿级能力以更友好的硬件门槛惠及广大社区。"
      },
      {
        "h": "别混淆「开放」的四层承诺",
        "p": "社区常习惯把开放权重统称为「开源模型」，但技术评审必须把四层承诺逐项分开：发论文（公开设计思路）、放代码（提供推理或训练脚手架）、开权重（提供可下载运行的参数文件）、开数据与完整复现配方（公开训练语料来源、清洗配比与全部超参）。拿到开放权重就能本地部署与二次微调，但无法从权重逆向还原原始训练网页，也未必附带完整可复现数据集。"
      },
      {
        "h": "商用落地必查「多层许可链」",
        "p": "开源衍生生态极其活跃，许可合规却最容易埋雷。举个真实场景：你用 MIT 许可的强推理模型（如 R1）生成的思维链数据，去蒸馏微调一个基于 Apache 2.0 或定制社区许可的开源底座（如 Qwen2.5 或 Llama 3）。商用上线前，绝不能只盯着最外层的 MIT 标签就拍板放行——教师模型的输出使用条款与原底座协议的衍生限制会同时生效，必须逐层核对清楚。"
      },
      {
        "h": "实战里怎么看：盯紧显存容量与法务链条",
        "p": "部署 MoE 模型有个经典误区：看到每 token 只激活 5.1B 或 37B，就以为买一张小显存显卡就能装下。实际上所有专家权重仍须完整驻留显存随时待命，省下来的是单步计算量与响应延迟。上线前牢记两张核对表：硬件上分清「总参数定显存容量、激活参数定计算速度」，法务上逐层查清教师模型输出授权与原底座衍生许可。"
      }
    ],
    "anchor": {
      "label": "真实锚点 · gpt-oss-120b（2025）",
      "href": "#/model/gpt-oss-120b",
      "note": "稀疏 MoE 结合开放权重，总参数大而单步计算量小。"
    },
    "quiz": [
      {
        "q": "大规模稀疏 MoE（如 DeepSeek-V3 每层 1 共享专家 + 256 路由专家选 Top-8）训练时，若完全不加负载均衡机制，路由器最易发生哪种退化？「共享专家」又起到什么协同作用？",
        "opts": [
          "路由器会把每个 token 均匀分发给全部 256 个专家，使稀疏架构在几步内退化为全量稠密网络",
          "共享专家专门接管被专家容量上限丢弃的溢出 token，而路由专家只负责保存静态词表嵌入向量",
          "缺少均衡约束会令所有专家权重梯度瞬间归零，预训练交叉熵损失从第 1 步起就停止下降",
          "易现「路由坍塌」（少数热门专家垄断流量）；共享专家吸收通用知识，助路由专家细粒度去重分工"
        ],
        "a": 3,
        "why": "MoE 存在马太效应：早期略强的专家被选中更多→更新更多→越选越多，最终导致路由坍塌（计算与容量严重浪费），故需辅助均衡损失或 DeepSeek-V3 的无辅助损动态偏置调控；固定共享专家则把各路由专家共同需要的通用语法/知识抽离出来去重。"
      },
      {
        "q": "知识库标明 gpt-oss-120b 总参数约 117B、单 token 仅激活约 5.1B。按 FP8（约 1B/参）与 4-bit MXFP4/INT4（含缩放元数据约 0.55B/参）估算，装下全部模型权重（不含 KV）至少需多少显存？单 token 激活占比约是？",
        "opts": [
          "按 5.1B 激活参数算即可：约需 5.1 GB（FP8）或 2.8 GB（4-bit）；激活占比约 4.4%",
          "须按 117B 总参常驻：约 117 GB（FP8）或约 64 GB（4-bit，单张 80G 卡可装）；激活约 4.4%",
          "须按 117B 乘以 8 倍路由冗余副本算：约需 936 GB（FP8）；单 token 激活占比约 43.6%",
          "4-bit 量化只压缩路由专家而不压注意力层，总权重显存仍高达约 117 GB；激活占比约 22.0%"
        ],
        "a": 1,
        "why": "计算：5.1÷117 ≈ 4.36% ≈ 4.4%；因每个 token 可能路由到任意专家，117B 总参必须全量驻留显存——FP8 约 117 GB，MXFP4/INT4 约 117×0.55 ≈ 64.4 GB（刚好塞进单张 80 GB 卡并留出 KV 余量）。A 是 MoE 部署最经典的「按激活参买卡」致命坑。"
      },
      {
        "q": "将 671B 总参 / 37B 激活的 DeepSeek-V3 以 FP8（约 1 字节/参数）部署在 8×80 GB（合 640 GB）集群与 8×141 GB H200（合 1,128 GB）集群上，仅就「能否装下全权重及 KV 余量」硬算，结论正确的是？",
        "opts": [
          "8×80 GB 集群装下 FP8 全部权重后仍余近 300 GB 显存，足以承载上百路长上下文并发请求",
          "因为单步只激活 37B，只需 1 张 80 GB 显卡就能以 FP8 完整加载并稳定服务 DeepSeek-V3",
          "FP8 纯权重占 ~671 GB，8×80G（640G）装不下，须 4-bit/16 卡；8×141G 可装并余逾 400G",
          "开启专家并行（EP）后集群总权重显存会自动除以 8，8×80 GB 每卡只需约 10 GB 即可装下"
        ],
        "a": 2,
        "why": "671B×1B ≈ 671 GB（含 14B MTP 则 685 GB），直接超出 8×80G = 640 GB 总显存（A 错）；8×141G = 1,128 GB，余 ~457 GB 给 KV 与激活。易踩坑是 D：专家并行把 671 GB 摊到 8 卡（每卡 ~84G > 80G），不会凭空缩总显存。"
      },
      {
        "q": "某 MoE 层共 64 个专家、单 token 激活 Top-2。当解码 Batch Size = 1 时，该层仅须从 HBM 搬运 2 个专家权重；若高并发将解码 Batch Size 提至 64 且请求均匀分散路由，该层实际需从 HBM 搬运的专家权重趋近于？",
        "opts": [
          "趋近绝大多数专家（搬运量向总参靠拢），但单专家内可合并命中 token 批算以摊薄开销",
          "始终严格只搬运 2 个专家，因为推理引擎强制同一 Batch 内所有并发请求共享同一对路由专家",
          "需按请求逐条重复搬运 64×2 = 128 份专家权重，显存带宽消耗达到整层总参数的 2 倍以上",
          "HBM 搬运量直接降为 0，因为当并发 Batch Size 达到 64 时所有专家权重可常驻芯片寄存器"
        ],
        "a": 0,
        "why": "这是 MoE 服务系统的核心直觉：按概率估算，64 条独立请求各抽 2 个专家时，至少被命中 1 次的专家期望占比高达 1−(62/64)^64 ≈ 87%（约 56 个专家）！故小批量解码 MoE 极快（只读激活参），大批量则靠各专家内 token 批聚合提升算术强度，而非重复读 128 次（排除 C）。"
      },
      {
        "q": "某机构公开发布了 `.safetensors` 权重文件、推理脚手架代码和技术报告，但未披露训练语料清单、清洗配比与完整训练代码。按「开放四层承诺」严格评审，它属于哪一层？",
        "opts": [
          "属于完全可复现开源，任何团队拿到 `.safetensors` 权重就能逆向无损还原出全部原始训练网页",
          "属于闭源托管 API，即使下载了本地权重文件每次前向推理仍须联网向原厂申请动态授权密钥",
          "属于纯论文公开层级，既不能在私有 GPU 集群上本地运行推理，也无法在其上叠加 LoRA 微调",
          "属「开放权重 + 开放推理代码」，支持私有部署、微调与审计，但不含语料透明与完整复现配方"
        ],
        "a": 3,
        "why": "发论文、放代码、开权重、开全量数据与复现配方是四层递进承诺。开放权重足以支撑企业内网私有部署、数据不出域、垂直微调与红队审计，但无法从权重逆向还原原始网页（A 错），也不能直接等同于 OSI 意义的完全开源 AI。"
      },
      {
        "q": "一家月活 8 亿的商业平台计划上线社区权重「用 MIT 许可的 DeepSeek-R1 输出蒸馏微调 Llama 3 8B」。法务合规审查时最容易漏掉的核心风险是？",
        "opts": [
          "MIT 协议本身明文禁止任何盈利性商业软件集成与二次分发，因此此类权重绝不可用于商业产品",
          "不能只看外层 MIT 标签；衍生权重仍受原底座（如 Llama 3 7 亿月活门槛）与教师条款叠加约束",
          "只要经过蒸馏训练产出全新的参数权重文件，原底座 Llama 3 的一切衍生许可义务即自动解除",
          "只要不把权重文件分发给外部客户、仅通过自建云端 API 对外提供服务，就完全豁免原底座限制"
        ],
        "a": 1,
        "why": "开源蒸馏生态存在典型的「多层许可链」：MIT 本身高度宽松可商用（故 A 错），但被微调的底座 Llama 3 社区许可明确对月活超 7 亿的主体设有额外商业授权要求，且并不因「只做云 API」或「蒸馏改权重」就失效（C、D 均错）。"
      },
      {
        "q": "仅有 5,000 条垂直行业指令数据时，团队在「微调一个 100B 总参 / 10B 激活的稀疏 MoE」与「微调 10B 稠密模型」间抉择。盲目选择 MoE 微调在实战中最容易踩的坑是？",
        "opts": [
          "MoE 架构由于激活路由稀疏，在任何千条级小样本数据集上都具备天然抗过拟合免疫能力",
          "MoE 微调全程只需更新路由门控 1 层权重，因此训练总显存恒为 10B 稠密模型的十分之一",
          "小样本下稀疏路由易抖动、热门专家易过拟合，且 100B 全参显存与多卡通信门槛远高于 10B 稠密",
          "MoE 模型一经监督微调就会自动把全部路由专家折叠合并为一个 10B 稠密网络，丧失原有知识容量"
        ],
        "a": 2,
        "why": "MoE 在预训练阶段极具算力性价比，但在小样本垂直微调时却常不如同激活体量的稠密模型好调：分到每个专家的有效样本被稀释数十倍易过拟合，且多卡专家并行与总权重显存成本远高于 10B 稠密模型。盲信「总参越大微调越稳」是经典踩坑。"
      }
    ]
  },
  {
    "id": "j9",
    "no": "09",
    "title": "推理部署与显存算账",
    "sub": "模型上线后钱花在哪",
    "hue": "#2b5f8a",
    "intro": "训练只是前半场，真正把千亿参数模型拉上生产环境、同时服务成百上千名用户时，瓶颈几乎全部落在显存容量与显存带宽上。这一关带你拆清 Prefill 与 Decode 两阶段差异、KV 缓存如何随并发暴涨，以及 PagedAttention、量化和投机解码怎样联手把单次调用成本压下来。",
    "blocks": [
      {
        "h": "Prefill 吃算力，Decode 吃显存带宽",
        "p": "用户发来一整段长提示词时，模型可以一次性并行算完所有输入 token，这一步叫预填充（Prefill），决定首字延迟（TTFT），主要受 GPU 矩阵算力限制。随后每吐出 1 个新字都必须串行等待上一步结果，且每步都要把全部激活权重和历史 KV 缓存从高带宽显存（HBM）搬运到计算核心一次——这一步叫解码（Decode），决定吐字速度（TPOT），在低并发下是典型的显存带宽受限任务。"
      },
      {
        "h": "显存账本：权重只是起步，KV 缓存决定并发上限",
        "p": "以常见 70B 稠密模型为例，BF16 精度下仅模型权重就占约 140 GB，单张 80 GB 显卡根本装不下，必须做多卡张量并行或量化。但这只是静态底盘：一旦开启 32K–128K 长上下文并接入几十路并发请求，每路请求都要在显存里保存逐层历史的 K、V 向量。传统连续预分配会浪费超过一半显存，因此 vLLM 提出的 PagedAttention 借鉴操作系统虚拟内存思路，把 KV 缓存切成定长物理块按需拼接，大幅抬高并发上限。"
      },
      {
        "h": "量化与前缀缓存：省下最贵的两笔账",
        "p": "把权重从 16 比特（BF16）压到 8 比特（FP8 / INT8）甚至 4 比特（INT4 / AWQ / GPTQ），可将显存占用近似减半或缩至四分之一，并减少解码阶段每次搬运的权重数据量，带来成倍吞吐提升。而当多个请求共享同一段长系统提示或同一份参考文档时，Prefix / Prompt Caching 会把这段前缀对应的 KV 缓存留存在显存或高速缓存池中，后续请求命中后即可跳过重复 Prefill，显著压低首字延迟与输入计费。"
      },
      {
        "h": "投机解码：小模型打草稿，大模型一次批改",
        "p": "既然解码阶段 GPU 算力常常闲着等显存搬运，投机解码（Speculative Decoding）便让一个极小的草稿模型（或模型自带的多词元预测头 MTP）先一口气猜出后面 4–5 个候选 token，再让目标大模型在单次前向中并行校验这几个位置。只要草稿命中，就相当于一次显存搬运换回多个 token，而且经严格拒绝采样校正后，最终输出概率分布与原大模型完全数学等价，不损失生成质量。"
      },
      {
        "h": "实战工具提示：直接算清真实模型的显存与卡数",
        "p": "估算部署资源切忌拍脑袋。除了权重和 KV 缓存，还须为中间激活值、CUDA 上下文和路由通信预留约 10%–15% 缓冲空间。读完本关后，你可以直接进入本站「交互原理实验室」的 136 模型显存计算器，亲手切换 DeepSeek-V3、Qwen3 与 Llama 4 的精度和上下文长度，观察单卡到八卡集群的真实边界。"
      }
    ],
    "anchor": {
      "label": "实操工具 · 136 模型显存与部署计算器",
      "href": "#/labs",
      "note": "直接调取站内真实架构参数，实时拆解权重显存、KV 缓存与推荐显卡配置。"
    },
    "quiz": [
      {
        "q": "在同一张 GPU 上服务同一模型，为何 Prefill 阶段通常能跑满峰值算力（算力受限），而低并发 Decode 阶段却常常算力闲置、卡在 HBM 显存带宽上？",
        "opts": [
          "因为 Decode 阶段会主动关闭 Tensor Core 矩阵单元，回退到低速 FP64 标量单元逐词执行计算",
          "Prefill 属大矩阵乘（GEMM）权重高复用、算术强度高；低并发 Decode 近 GEMV，读全权重仅算 1 词",
          "因为 Decode 阶段每生成一个新词都必须把历史 KV 缓存经 PCIe 刷回主机内存再重新读回显卡",
          "因为 Prefill 阶段只做词表查表不读取 Transformer 权重，直到 Decode 才开始加载完整权重矩阵"
        ],
        "a": 1,
        "why": "按 GPU Roofline 模型，计算效率取决于算术强度（FLOPs/Byte）。Prefill 一次处理成千输入 token，每读 1 字节权重可复用上千次乘加，轻松撞上算力上限；单流 Decode 每读一遍 140 GB 权重却只算 1 个 token，绝大多数时间都在等 HBM 搬数据。"
      },
      {
        "q": "单张 H100 SXM 的 HBM3 显存带宽约 3.35 TB/s。忽略 KV 缓存与多卡通信，在 Batch Size = 1 下解码 70B 稠密模型，按 BF16（权重约 140 GB）与 INT4（权重约 38 GB）估算，仅受带宽约束的理论最高单流吐字速度大约分别为？",
        "opts": [
          "BF16 约 140 tok/s，INT4 约 38 tok/s（模型权重字节体积越大，单步解码吐字吞吐越高）",
          "BF16 约 240 tok/s，INT4 约 880 tok/s（因按 3,350÷140 后再乘 10 级流水并发近似估算）",
          "两者均固定在约 50 tok/s，因为量化只省静态显存占用，无法缩减解码每步的权重搬运时间",
          "BF16 约 24 tok/s（3,350÷140），INT4 约 88 tok/s（3,350÷38），量化同换约 3.7 倍提速"
        ],
        "a": 3,
        "why": "带宽受限上限 = 显存带宽 ÷ 单步搬运字节数：BF16 理论上限 3,350÷140 ≈ 23.9 tok/s，INT4 理论上限 3,350÷38 ≈ 88.2 tok/s，提速近 3.7 倍！最常见误解是 C（以为量化只省容量不提速），其实低并发 Decode 下省搬运量就是直接省时间。"
      },
      {
        "q": "用 2 张 80 GB A100（合 160 GB）部署 Llama 3 70B（GQA，BF16 单 token KV 约 320 KiB）。若权重压至 FP8/INT8（约 70 GB），预留 20 GB 给 CUDA 上下文与激活，余下 70 GB 全给 KV 缓存，理论上最多能同时承载多少路 16K（16,384）上下文并发？",
        "opts": [
          "约 14 路（单路 16K KV 恰好占 320 KiB×16,384 = 5 GiB，70÷5 = 14 路）",
          "约 140 路（单路 16K KV 仅占约 0.5 GiB，双卡 70 GB 余量足以支持百路长文并发）",
          "约 3 路（单路 16K KV 高达约 22 GiB，70 GB 缓存余量仅够撑起极低并发请求）",
          "0 路，因为 70B 参数模型压到 8-bit 量化后纯权重本身仍需占用 140 GB 以上显存"
        ],
        "a": 0,
        "why": "精确算账：320 KiB × 16,384 = 5,242,880 KiB = 5.0 GiB/路，70 GiB ÷ 5 GiB = 14 路！若是 32K 上下文则立刻减半至 7 路。误选 D 把 FP8（1B/参=70 GB）与 BF16（2B/参=140 GB）弄混；误选 B 则是算错字节单位低估了 10 倍 KV 体积。"
      },
      {
        "q": "把 70B 稠密模型从 BF16（2B/参，约 140 GB）做组大小 128 的 INT4 量化（W4A16，如 AWQ/GPTQ），纯权重显存大约降至多少？为何不会严格等于 140÷4 = 35 GB？",
        "opts": [
          "约 70 GB，因为 INT4 量化只能作用于前馈层，所有注意力投影权重都必须保留 FP32 精度",
          "约 28 GB，因为分组量化会自动把接近零的小权重永久剪枝删除以进一步压缩实际显存体积",
          "约 37–40 GB；除 35 GB 纯 4-bit 权重外，Embedding/输出头常保高精度且每组需存缩放元数据",
          "约 17.5 GB，因为 4-bit 相比 BF16 每参数占用字节数在底层存储上缩减了整整 8 倍"
        ],
        "a": 2,
        "why": "70B×0.5B = 35 GB 是纯 4-bit 理论下限；加上每组 128 参的 FP16 scale/zero 元数据（约 1.5–2 GB）以及通常不量化的词表 Embedding 与输出头（约 2–4 GB），实际权重落在 37–40 GB。误选 D 是把 FP32→INT4 的 8 倍误套到 BF16→INT4（4 倍）。"
      },
      {
        "q": "关于 vLLM 提出的 PagedAttention 机制，以下哪项对其底层工作方式与真实收益的界定最准确？",
        "opts": [
          "它通过低秩矩阵分解把每 token 的 KV 向量维度压缩至 1/8，在数学上完全等价于 MLA 压缩",
          "它把全部历史 KV 透明迁移到 NVMe SSD 硬盘以实现无限长窗口，零延迟突破单卡显存限制",
          "它让解码注意力只看局部页块而跳过早期历史页，从而把单步解码计算复杂度从 O(N) 降至 O(1)",
          "不改单 token KV 体积，而是分页按需非连续分配消除 60%+ 预留碎片，并支持前缀共享"
        ],
        "a": 3,
        "why": "面试高频辨析：GQA/MLA 是「改模型架构缩小单 token KV 公式」，PagedAttention 是「不改数学结果、靠类虚拟内存分页把显存碎片率从 60%+ 压到 4% 以下」并支持跨请求共享前缀物理页。把两者混为一谈（A）或以为它跳过历史（C）均为典型误区。"
      },
      {
        "q": "投机解码（Speculative Decoding）让轻量草稿模型一口气起草 K=4 个候选 token，再由目标大模型单次前向并行校验。关于其输出质量与净加速条件，判断正确的是？",
        "opts": [
          "因混入了轻量草稿模型的预测，最终生成质量必然介于草稿模型与目标大模型之间，存在不可逆退化",
          "经拒绝采样校正后分布严格等价目标大模型；仅在带宽受限、草稿够轻且接受率够高时才净加速",
          "无论线上并发 Batch Size 多大、草稿命中率多低，只要设 K=4 就必然获得恒定的 4 倍解码提速",
          "一旦第 1 个草稿 token 被拒绝，目标大模型就必须把前面已生成的整段上下文重新 Prefill 一遍"
        ],
        "a": 1,
        "why": "投机解码通过精确拒绝采样在数学上保证 100% 分布无损（故 A 错）；但它并非无条件提速（排除 C）——当高并发大批量使 GPU 逼近算力受限，或草稿太重/命中率过低时，额外起草与并行验证开销反而会导致吞吐倒挂。"
      },
      {
        "q": "工程师算出 70B BF16 权重占 140 GB，便拍板「2 张 80 GB 卡装完权重还剩 20 GB，足够撑 32K 长文高并发，且 2 卡张量并行（TP=2）延迟刚好减半」。此估算忽略了哪两处硬约束？",
        "opts": [
          "张量并行会在每张卡上各自复制一份完整 140 GB 权重，因此 2 张 80 GB 卡连模型都无法启动",
          "70B BF16 实际需要 280 GB 权重显存，因为 BF16 浮点格式每个参数占用 4 字节而非 2 字节",
          "20 GB 须覆盖激活缓冲与多路 32K KV 极易 OOM；且 TP 每层两次 All-Reduce 使加速低于 2×",
          "启用张量并行后必须同步关闭 PagedAttention 与前缀缓存，导致单卡显存有效利用率强制减半"
        ],
        "a": 2,
        "why": "以 Llama 3 70B 为例，单路 32K KV 就占 10 GiB，扣除约 15 GB 运行与激活缓冲后 20 GB 几乎零并发余量；同时 TP 每层在 Attention 与 MLP 后各需一次 All-Reduce 通信同步，跨卡带宽延迟使 2 卡加速比严格低于理想 2 倍（通常约 1.6–1.8×）。"
      },
      {
        "q": "自托管 671B 总参 / 37B 激活的 MoE 时，有人提议：「只常驻 37B 权重在显存，其余 634B 放 SSD 用到再读；或者把权重做 W4A16 量化就能顺便把 128K 长文 KV 缓存也压小 4 倍」。这两点的问题在于？",
        "opts": [
          "动态路由命中任意专家，SSD 换入比 HBM 慢数个量级；且 W4A16 只压权重不自动压 BF16 KV 缓存",
          "只要升级到 PCIe 5.0 NVMe RAID，SSD 带宽即可追平 HBM3 的 3 TB/s，唯一限制是 MoE 不支持 4-bit 量化",
          "W4A16 权重量化确实会自动把 KV 缓存同步缩小 4 倍，问题仅在于不能把路由专家权重卸载到 SSD",
          "MoE 的真实网络参数本来就只有 37B，其余 634B 只是训练期检查点备份文件，部署时可直接删除"
        ],
        "a": 0,
        "why": "两条均为高频生产大坑：其一，NVMe SSD 带宽仅数 GB/s、延迟微秒级，与 HBM3（3+ TB/s）差近千倍，步步换入专家会令吐字跌到不可用；其二，W4A16 只压静态权重，激活与 KV 缓存仍维持 16-bit，压 KV 必须另启 FP8/INT8 KV Cache 量化或架构压缩。"
      }
    ]
  },
  {
    "id": "j10",
    "no": "10",
    "title": "智能体、RAG 与模型评测",
    "sub": "从单模型走向真实系统",
    "hue": "#6d4c7d",
    "intro": "读懂底座架构之后，真实应用落地还要跨越最后一道认知关：哪些能力来自模型权重本身，哪些来自外围工具编排？什么时候该用检索增强（RAG），什么时候才值得花钱微调？面对满屏高分榜单，又该如何识破数据污染与评测水分？这一关补齐现代大模型系统工程的最后一块拼图。",
    "blocks": [
      {
        "h": "划清边界：底座模型权重 vs 产品编排层",
        "p": "很多初学者容易把「某聊天产品能联网搜索、能跑 Python、能记住上周偏好」误以为是底层神经网络权重自带的功能。事实上，底层模型只负责接收文本/多模态上下文并输出下一步 token；联网检索、代码执行沙盒、持久化记忆库、权限审批与多代理调度全部属于模型之上的软件编排层。只有把这两层拆开看，你才不会在评估新模型时把脚手架的功劳错记在权重头上。"
      },
      {
        "h": "工具调用与 MCP：给模型装上手脚和统一插座",
        "p": "早期系统想让模型查数据库或发工单，只能靠脆弱的正则解析自由文本。函数调用（Function Calling）让模型按约定的 JSON 结构输出工具名与参数，由外围程序安全执行后把真实结果喂回上下文，构成「思考 → 调用 → 观察 → 再思考」的智能体循环。而模型上下文协议（MCP）进一步统一了模型客户端与外部数据源、工具服务器之间的接口规范，避免每接一个软件就重复写一套胶水代码。"
      },
      {
        "h": "RAG 与长上下文的工程取舍",
        "p": "当业务涉及私有文档或实时数据时，两条常见路径是检索增强生成（RAG）与长上下文直塞。RAG 通过文档切块、关键词加向量混合召回和重排序，只把最相关的几段证据送进窗口，适合海量语料、强权限隔离和低单次成本场景；长上下文直塞配合前缀缓存则更适合单份十万字以内的完整合同或小型代码库，避免切块割裂跨页逻辑。两者在生产中往往互补，而非简单替代。"
      },
      {
        "h": "微调决策梯子：先提示与检索，再上 LoRA 与强化学习",
        "p": "工程落地中最昂贵的误区之一是「遇到答不准就立刻微调」。注入实时变动的新事实首选检索，因为微调既慢又容易诱发灾难性遗忘；只有在需要稳定固化特定输出格式、专有领域行文规范，或把大模型能力蒸馏到低延迟小模型时，有监督微调（SFT）与低秩适配（LoRA）才具高性价比；若涉及数学、代码等具备客观验收器的复杂任务，才进一步引入偏好优化（DPO）或可验证奖励强化学习（RLVR / GRPO）。"
      },
      {
        "h": "看懂评测水分：污染、采样口径与裁判偏差",
        "p": "公开排行榜只是初筛参考，而非绝对真相。静态旧题库极易在海量网页爬取中被无意收录，造成「数据污染」使分数虚高；同一模型在单次作答（Pass@1）与采样 64 次取最优（Pass@64）或多数投票（Cons@64）下的分数可相差十余个百分点，读榜必须核对测试时算力口径；使用强模型当裁判（LLM-as-a-Judge）时，还需警惕它天生偏爱更长回复与固定选项位置。最终选型必须落回自身真实业务样本组成的私有测试集。"
      }
    ],
    "anchor": {
      "label": "进阶练习 · 24 题工程情景题库与错题本",
      "href": "#/practice",
      "note": "完成十关入门航线后，用工程与面试级情景题检验真实架构判断力。"
    },
    "quiz": [
      {
        "q": "在「底座模型 + 函数调用 + MCP（Model Context Protocol）」的现代智能体架构里，关于执行边界与协议职责划分最准确的是？",
        "opts": [
          "底座模型在前向推理内部直接发起 TCP 连接操作外部数据库，MCP 则是加速权重传输的显存总线协议",
          "接入 MCP 后即可绕过底座模型的函数调用能力，任何纯预训练底座都能直接稳定产出合法工具参数",
          "模型只输出调用意图 token，权限校验与执行归宿主编排层；MCP 标准化客户端↔工具接口降 M×N 胶水",
          "工具执行返回的观测结果会经在线反向传播写进模型权重，以便智能体下一轮直接凭权重回忆结果"
        ],
        "a": 2,
        "why": "划清「权重能力 vs 编排层」是系统工程基本功：神经网络本身不碰文件系统或网络，仅按上下文吐出调用指令 JSON，安全沙盒与执行均在宿主层完成；MCP 则充当统一外设协议，避免 M 个应用接 N 个工具重复写 M×N 套私有适配器。"
      },
      {
        "q": "工业级 RAG 普遍采用「BM25 稀疏检索 + 稠密向量初筛 Top-50 → 交叉编码器（Cross-Encoder）Reranker 精排 Top-5」两阶段架构，其背后的核心工程权衡是？",
        "opts": [
          "BM25 补精确词漏召回，双塔可离线索引毫秒粗筛；Cross-Encoder 逐 token 交互更准但无法离线索引",
          "稠密向量检索完全不支持中文语义匹配，必须用 BM25 负责中文召回、用双塔向量负责英文召回",
          "Cross-Encoder 的单次计算速度比双塔向量点积快 100 倍，只是受限于显存容量才放到第二阶段调用",
          "两阶段召回的核心目的是把召回片段凑满 128K 上下文窗口，避免输入过短而引发底座模型幻觉"
        ],
        "a": 0,
        "why": "向量双塔把 Query 与文档分开编码，能用 HNSW 等索引在百万库中毫秒级检索，但损失了词间细粒度交叉注意力且对工单号/型号名敏感度差；Cross-Encoder 拼接二者联合编码精度极高却须在线逐对前向，因此「混合粗筛 + 精排」兼顾速度与精度。"
      },
      {
        "q": "在独立采样下，若模型单次答对某难题概率 p = 0.25（Pass@1 = 25%），按至少 1 次答对定义 Pass@4 = 1 − (1−p)⁴，理论 Pass@4 约为多少？据此横向比较「模型 A 的 Pass@1=78%」与「模型 B 的 Cons@64=84%」应如何判断？",
        "opts": [
          "Pass@4 仍为 25%（重复采样不改期望）；模型 B 的 84% 严格证明其单次回答显著强于模型 A",
          "Pass@4 ≈ 68.4%（1−0.75⁴）；Cons@64 用 64 倍采样多数投票，与 Pass@1 算力口径不同不可直比",
          "Pass@4 = 100%（4×25%）；Cons@64 表示测试集共含 64 道题，与单题多次采样算力无关",
          "Pass@4 ≈ 50%；Cons@64 因为最后只返回 1 条高频答案，其总推理成本仅比 Pass@1 高约 2 倍"
        ],
        "a": 1,
        "why": "概率计算：1 − 0.75⁴ = 1 − 0.3164 = 68.36% ≈ 68.4%（误选 C 把概率错加成 4×25% 且把 @64 误解为题量）。Cons@64 对每道题采样 64 路取多数票，测试时算力放大数十倍，把 Cons@64 和 Pass@1 直接放同一张表比高低是典型读榜陷阱。"
      },
      {
        "q": "某企业知识库含 100 万份平均 2,000 token 的制度文档（合 20 亿 token），按部门严格隔离访问权限且日更千篇。仅从窗口容量量级看，单次 128K 窗口最多装下全库的几分之几？为何此类场景必须用带权控的 RAG？",
        "opts": [
          "128K 约装下全库的 6.4%，主要只是因为权限控制标签难以准确写进自然语言系统提示中",
          "128K 约装下 640 份文档（占千分之六），只需并行发 10 路请求就能低成本全量直塞完毕",
          "只要开启前缀缓存，128K 上下文窗口就能自动无缝扩容到 20 亿 token 覆盖全部 100 万份文档",
          "128K 仅装约 64 份（不足万分之一，0.0064%）；海量动态与权限前置过滤场景必须走 RAG 召回"
        ],
        "a": 3,
        "why": "硬算：128,000÷2,000 = 64 份，64÷1,000,000 = 0.0064%（不足万分之一）！前缀缓存只复用算好的 KV 而绝不会扩大窗口上限（故 C 错）。工程上 RAG 与长上下文互补：百万级动态/强权限库走检索前置过滤，单份几万字静态合同才直塞+前缀缓存。"
      },
      {
        "q": "用强模型当自动裁判（LLM-as-a-Judge）在 200 题上对比 A/B 两模型：首轮固定 A 在前、B 在后，判 A 胜 130 题；次轮将位置互换重测，反判 B 胜 115 题（仅 95 题双向一致：A 均胜 55、B 均胜 40）。此结果暴露了什么，如何治理？",
        "opts": [
          "52.5%（105/200）随位置翻转属严重首位偏置；须双序互换判一致胜负、控长度偏好并人工抽检校准",
          "说明模型 A 的无偏真实胜率恰好是两轮简单平均的 65%，无需再理会位置对调后翻转的 105 题",
          "说明自动裁判仅在奇数编号题目上稳定可靠，直接剔除偶数编号题目即可产出无偏评测排行榜",
          "说明 A 与 B 能力毫无差别，应把自动裁判的采样温度调高至 1.5 重跑一轮以强行拉开胜率差"
        ],
        "a": 0,
        "why": "拆算数据：55(双向A)+40(双向B)=95 题一致，余下 105 题（52.5%）全随位置翻转（其中 75 题恒判首位胜、30 题恒判末位胜，故首轮 A 得 55+75=130、次轮 B 得 40+75=115），属典型严重位置偏置！直接平均（B）会掩盖裁判自身信度崩溃。"
      },
      {
        "q": "业务方提议「省去维护向量库与 RAG 的麻烦，每晚把当天最新商品价格、库存与退换货条款用 LoRA 微调进 14B 权重里，线上直接裸问省去检索延迟」。该方案最容易如何翻车？",
        "opts": [
          "LoRA 仅修改低秩适配器矩阵，数学上无法改变输出层概率分布，因此不可能记住任何新文本信息",
          "挂接 LoRA 权重后模型将失去解析 System Prompt 的能力，导致客服机器人无法遵守话术人设",
          "权重难精确覆写或撤回实时事实，易现新旧串台与遗忘且无法溯源；实时事实走 RAG，LoRA 留给格式风格",
          "14B 中小尺寸模型不支持低秩适配，行业工程上只有 70B 以上模型才能做 LoRA 增量参数微调"
        ],
        "a": 2,
        "why": "微调决策梯子的铁律是「知识/实时状态走检索与工具，稳定格式/风格/技能内化才走 SFT/LoRA」。试图把每日变动的 SKU 价格塞进权重，会带来更新滞后和新旧记忆混淆，也无法像 RAG 那样附带精确文档出处并即时撤回。"
      },
      {
        "q": "企业知识库 RAG 线上问答准确率仅 62%，团队立刻把生成底座从 14B 换成贵 10 倍的闭源旗舰模型，结果准确率仅微涨至 65%。排查此类 RAG 瓶颈时，最关键却最常被忽略的原则是？",
        "opts": [
          "说明旗舰闭源模型在企业中文文档上弱于 14B，应立刻切回 14B 并调大 LoRA 秩做全库背诵",
          "说明 RAG 范式在企业场景面临瓶颈，必须放弃检索改将百万文档全量塞进超长上下文窗口",
          "说明生成阶段温度设得太低限制了联想，把温度从 0.1 升至 1.0 即可补齐缺失的 35% 准确率",
          "须解耦评测「检索召回（证据是否进 Top-K）」与「生成忠实度」；若召回漏段，换再贵模型也难无中生有"
        ],
        "a": 3,
        "why": "RAG 生产排障第一准则是把链路拆成「检索侧（Recall@K / MRR）」与「生成侧（忠实度/答案正确率）」分别量化：若 30% 问题根本没把正确证据段召回进 Top-K，只换贵 10 倍的底座模型纯属白花钱，必须优先修文档解析、切块边界与混合召回/精排。"
      },
      {
        "q": "两款候选模型在两年前发布的静态公开榜单（如旧版 MMLU/GSM8K）上相差 9 分，但在公司近半年新脱敏业务工单与动态防污染基准（如 LiveBench）复测时，差距缩至 1% 内甚至反转。最合理的判断与选型做法是？",
        "opts": [
          "私有工单量级远小于公开大榜、统计波动更大，最终采购决策仍应完全以静态大榜 9 分优势为准",
          "静态老榜易受数据污染与定向刷榜虚胖；选型应以未公开私有业务黄金集与动态基准为主，兼顾时延成本",
          "旧榜分数越高代表模型过拟合越严重，因此以后选型应当反向挑选静态公开榜单倒数第一的模型上线",
          "只要把公司私有中文工单先机器翻译成英文再跑评测，结果排名就必然与旧版 MMLU 保持高度一致"
        ],
        "a": 1,
        "why": "公开静态旧榜只适合粗筛，长期暴露在互联网上极易遭遇直接或改写式数据污染及针对性后训练刷榜；真实上线成败取决于目标业务分布、工具生态、延迟与单位成本，唯有未公开的业务私有验证集 + 动态基准才能挤干评测水分。"
      }
    ]
  }
];

  /* 学习航线节点:闯关进度在地球上的旅程可视化(示意航线,非真实研发事件坐标) */
  const VOYAGE = [
    { lat: 6, lon: -155 }, { lat: 37.4, lon: -122.1 }, { lat: 45, lon: -95 }, { lat: 28, lon: -82 },
    { lat: 51.5, lon: -0.1 }, { lat: 35.7, lon: 139.7 }, { lat: 30.3, lon: 120.2 }, { lat: 1.35, lon: 103.8 },
    { lat: -33.86, lon: 151.21 }, { lat: 47.37, lon: 8.54 },
  ];

  /* ===== 七家公司完整补全工作包 v2.0(2026-11-18)转录 =====
     目录覆盖 228 初始候选 + 8 拆分子对象 = 236。type: m=模型/checkpoint, f=家族/展示节点,
     a=API alias, p=产品/编排, w=权重发布事件, r=研究产物, t=工具。status: ok=已确认, cand=候选, unv=unverified(无官方依据,不得当真实型号)。
     日期仅录工作包标 supported 者;其余 null=待核,绝不猜测。group 仅为展示分栏,非事实继承。 */
  const CAT_RAW = {
    openai: [
      ['M001','GPT-4 Turbo','m','ok','GPT-4 系','含多个历史 API 快照与演进版本','2023-11'],
      ['M002','GPT-4o','m','ok','GPT-4o 系','结构参数未公开','2024-05-13'],
      ['M003','GPT-4o mini','m','ok','GPT-4o 系','','2024-07-18'],
      ['M004','o1-preview','m','ok','o 推理系','早期推理预览版（后续由正式版接替）','2024-09-12'],
      ['M005','o3-mini','m','ok','o 推理系','','2025-01-31'],
      ['M006','GPT-4.1','m','ok','GPT-4 系','','2025-04-14'],
      ['M007','GPT-4.1 mini','m','ok','GPT-4 系','','2025-04-14'],
      ['M008','o3','m','ok','o 推理系','','2025-04-16'],
      ['M009','o4-mini','m','ok','o 推理系','','2025-04-16'],
      ['M010','gpt-oss-120b','m','ok','gpt-oss 系','已收录完整官方结构档案（116.8B 总参 / 5.13B 激活，Apache 2.0）','2025-08-05'],
      ['M011','gpt-oss-20b','m','ok','gpt-oss 系','开放权重轻量版（Apache 2.0）','2025-08-05'],
      ['M012','gpt-oss-safeguard-120b','m','ok','gpt-oss 系','安全审查专用变体',null],
      ['M013','gpt-oss-safeguard-20b','m','ok','gpt-oss 系','安全审查专用变体',null],
      ['M014','GPT-5','m','ok','GPT-5 系','同时涵盖 ChatGPT 路由产品与 API 型号','2025-08-07'],
      ['M015','GPT-5 mini','m','ok','GPT-5 系','','2025-08-07'],
      ['M016','GPT-5.1 family','f','ok','GPT-5 系','家族聚合（含 Instant / Thinking / Pro 多档）',null],
      ['M017','GPT-5.2 family','f','ok','GPT-5 系','家族聚合（含 Instant / Thinking / Pro 多档）',null],
      ['M018','GPT-5.4','m','ok','GPT-5 系','','2026-03'],
      ['M019','GPT-5.4 mini','m','ok','GPT-5 系','',null],
      ['M020','GPT-5.5','m','ok','GPT-5 系','',null],
      ['M021','GPT-5.6 Sol','m','ok','GPT-5 系','',null],
      ['M022','GPT-5.6 Luna','m','ok','GPT-5 系','',null],
      ['M023','GPT-6 Astra','m','ok','GPT-6 系','','2026-09'],
      ['M024','GPT-6 Sol','m','ok','GPT-6 系','',null],
      ['M025','GPT-6 Luna','m','ok','GPT-6 系','',null],
      ['M026','GPT-6.1 Sol','m','ok','GPT-6 系','',null],
      ['M027','GPT-6.1 Terra','m','ok','GPT-6 系','',null],
      ['M028','GPT-6-Cyber','m','ok','GPT-6 系','网络安全专用版本（与 GPT-5.6 Cyber 分别建档）',null],
      ['M029','GPT-4.1 nano','m','ok','GPT-4 系','','2025-04-14'],
      ['M030','GPT-4.5','m','ok','GPT-4 系','','2025-02-27'],
      ['M031','o1-mini','m','ok','o 推理系','','2024-09-12'],
      ['M032','o1','m','ok','o 推理系','正式版推理模型','2024-12-05'],
      ['M033','o3-pro','m','ok','o 推理系','','2025-06'],
      ['M034','GPT-5 nano','m','ok','GPT-5 系','','2025-08-07'],
      ['M035','GPT-5 Pro','m','ok','GPT-5 系','高算力思考档位',null],
      ['M036','GPT-5.2 Pro','m','ok','GPT-5 系','',null],
      ['M037','GPT-5.3 Instant','m','ok','GPT-5 系','',null],
      ['M038','GPT-5.3-Codex','m','ok','GPT-5 系','',null],
      ['M039','GPT-5.4 Pro','m','ok','GPT-5 系','',null],
      ['M040','GPT-5.4 nano','m','ok','GPT-5 系','',null],
      ['M041','GPT-5.5 Instant','m','cand','GPT-5 系','候选条目，以官方正式发布页为准',null],
      ['M042','GPT-5.5 Pro','m','ok','GPT-5 系','',null],
      ['M043','GPT-5.6 Terra','m','ok','GPT-5 系','',null],
      ['M044','GPT-5.6 Cyber','m','ok','GPT-5 系','网络安全专用版本（与 GPT-6-Cyber 分别建档）',null],
      ['M045','GPT-4','m','ok','GPT-4 系','','2023-03-14'],
      ['M046','GPT-3.5 Turbo','m','ok','历史系','早期对话主力系列','2022-11'],
      ['M047','GPT-3','m','ok','历史系','175B 少样本里程碑','2020-06'],
      ['M048','GPT-2','m','ok','历史系','1.5B 零样本预训练里程碑','2019-02'],
      ['M049','GPT-1','m','ok','历史系','1.17 亿参数，确立预训练+微调范式','2018-06'],
      ['M050','o1-pro','m','ok','o 推理系','高算力思考档位',null],
    ],
    anthropic: [
      ['A001','Claude 1.x / Instant 1.x','f','ok','Claude 1/2 系','家族聚合条目（涵盖 Claude 1.x 与 Instant 系列）','2023-03'],
      ['A002','Claude 2.0','m','ok','Claude 1/2 系','','2023-07'],
      ['A003','Claude 2.1','m','ok','Claude 1/2 系','','2023-11'],
      ['A004','Claude 3 Opus','m','ok','Claude 3 系','','2024-03-04'],
      ['A005','Claude 3 Sonnet','m','ok','Claude 3 系','','2024-03-04'],
      ['A006','Claude 3 Haiku','m','ok','Claude 3 系','高速低延迟轻量版','2024-03-04'],
      ['A007','Claude 3.5 Sonnet 20240620','m','ok','Claude 3.5/3.7 系','独立快照版本（2024-06 初版，与 10 月更新版分列）','2024-06-20'],
      ['A008','Claude 3.5 Sonnet 20241022','m','ok','Claude 3.5/3.7 系','独立快照版本（2024-10 更新版，新增 Computer Use）','2024-10-22'],
      ['A009','Claude 3.5 Haiku','m','ok','Claude 3.5/3.7 系','Claude 3.5 系列高速轻量版','2024-10-22'],
      ['A010','Claude 3.7 Sonnet','m','ok','Claude 3.5/3.7 系','hybrid reasoning / extended thinking','2025-02-24'],
      ['A011','Claude Opus 4','m','ok','Claude 4 系','','2025-05-22'],
      ['A012','Claude Sonnet 4','m','ok','Claude 4 系','','2025-05-22'],
      ['A013','Claude Opus 4.1','m','ok','Claude 4 系','固定 API ID：claude-opus-4-1-20250805（ASL-3 安全部署）','2025-08-05'],
      ['A014','Claude Sonnet 4.5','m','ok','Claude 4.5+ 系','','2025-09'],
      ['A015','Claude Haiku 4.5','m','ok','Claude 4.5+ 系','','2025-10'],
      ['A016','Claude Opus 4.5','m','ok','Claude 4.5+ 系','','2025-11'],
      ['A017','Claude Opus 4.6','m','ok','Claude 4.5+ 系','','2026-02-05'],
      ['A018','Claude Sonnet 4.6','m','ok','Claude 4.5+ 系','','2026-02'],
      ['A019','Claude Opus 4.7','m','ok','Claude 4.5+ 系','',null],
      ['A020','Claude Opus 4.8','m','ok','Claude 4.5+ 系','',null],
      ['A021','Claude Sonnet 5','m','ok','Claude 5 系','',null],
      ['A022','Claude Opus 5','m','ok','Claude 5 系','','2026-07'],
      ['A023','Claude Fable 5','m','ok','Fable/Mythos 系','与 Mythos 5 共享主干权重，差异在访问权限与安全策略',null],
      ['A024','Claude Mythos 5','m','ok','Fable/Mythos 系','与 Fable 5 同权重不同策略配置',null],
      ['A025','Claude Fable 5.1','m','ok','Fable/Mythos 系','',null],
      ['A026','Claude Mythos 5.1','m','ok','Fable/Mythos 系','',null],
      ['A027','Claude Mythos Preview','m','cand','Fable/Mythos 系','候选预览条目',null],
      ['A028','Claude Opus 5.5','m','ok','Claude 5 系','','2026-09'],
      ['A029','Claude Sonnet 5.5','m','ok','Claude 5 系','','2026-09'],
      ['A030','Claude Haiku 5.5','m','ok','Claude 5 系','','2026-10'],
      ['A031','Claude Fable 5.2','m','ok','Fable/Mythos 系','与 Mythos 5.2 共享主干权重',null],
      ['A032','Claude Mythos 5.2','m','ok','Fable/Mythos 系','与 Fable 5.2 同权重不同策略配置',null],
    ],
    google: [
      ['G001','LaMDA','m','ok','历史/PaLM','早期对话语言模型研究里程碑','2022-01'],
      ['G002','PaLM 540B','m','ok','历史/PaLM','','2022-04'],
      ['G003','PaLM 2 family','f','ok','历史/PaLM','家族聚合（含 Gecko / Otter / Bison / Unicorn 四档）','2023-05'],
      ['G004','Gemini 1.0 Ultra','m','ok','Gemini 1.x','2023-12 发布技术报告，2024-02 开放使用','2023-12-06'],
      ['G005','Gemini 1.0 Pro','m','ok','Gemini 1.x','开发者 API 首发主力','2023-12-13'],
      ['G006','Gemini 1.0 Nano 1/2','f','ok','Gemini 1.x','端侧 Nano-1 / Nano-2 双尺寸系列','2023-12'],
      ['G007','Gemini 1.5 Pro','m','ok','Gemini 1.x','multimodal MoE / 1M–2M 长上下文(仅 1.5 报告范围)','2024-02-15'],
      ['G008','Gemini 1.5 Flash','m','ok','Gemini 1.x','蒸馏高速多模态，1M 上下文','2024-05-14'],
      ['G009','Gemini 1.5 Flash-8B','m','ok','Gemini 1.x','超轻量高速蒸馏版','2024-10'],
      ['G010','Gemini 2.0 Flash','m','ok','Gemini 2.x','原生多模态输出与工具调用，1M 上下文','2024-12-11'],
      ['G011','Gemini 2.0 Flash-Lite','m','ok','Gemini 2.x','高性价比轻量版','2025-02'],
      ['G012','Gemini 2.0 Pro Experimental','m','ok','Gemini 2.x','实验型号','2025-02'],
      ['G013','Gemini 2.0 Flash Thinking Exp.','m','ok','Gemini 2.x','早期实验性思考推理变体','2024-12'],
      ['G014','Gemini 2.5 Pro','m','ok','Gemini 2.5','默认内置思考旗舰，1M 上下文','2025-03-25'],
      ['G015','Gemini 2.5 Flash','m','ok','Gemini 2.5','可调 thinking_budget 滑块，1M 上下文','2025-04-17'],
      ['G016','Gemini 2.5 Flash-Lite','m','ok','Gemini 2.5','','2025-06'],
      ['G017','Gemini 2.5 Computer Use','m','ok','Gemini 2.5','面向界面操作的专用能力变体',null],
      ['G018','Gemini 3 Pro','m','ok','Gemini 3.x','1M 输入 / 64K 输出','2025-11-18'],
      ['G019','Gemini 3 Deep Think','m','ok','Gemini 3.x','深度推理高算力档位',null],
      ['G020','Gemini 3 Flash','m','ok','Gemini 3.x','1M 输入 / 64K 输出','2025-12-17'],
      ['G021','Gemini 3.1 Pro','m','ok','Gemini 3.x','1M 输入 / 64K 输出；当前已发布 3.x 旗舰','2026-02-19'],
      ['G022','Gemini 3.1 Flash-Lite','m','ok','Gemini 3.x','',null],
      ['G023','Gemini 3.5 Pro','m','cand','Gemini 3.x','候选/未正式发布；2M 窗口为外部传闻待核，不作已发布型号展示',null],
      ['G024','Gemini 3.5 Flash','m','ok','Gemini 3.x','Google I/O 2026 发布；1M 输入 / 64K 输出','2026-05-19'],
      ['G025','Gemini 3.5 Flash-Lite','m','ok','Gemini 3.x','',null],
      ['G026','Gemini 4 Nano','m','ok','Gemini 4 端侧','端侧专用版本（不含云端型号）',null],
      ['G027','Gemma 2B / 7B','f','ok','Gemma 系','开放权重系列（2B / 7B 双尺寸）','2024-02'],
      ['G028','CodeGemma family','f','ok','Gemma 系','多尺寸家族系列',null],
      ['G029','PaliGemma family','f','ok','Gemma 系','多版本家族系列',null],
      ['G030','Gemma 2 2B/9B/27B','f','ok','Gemma 系','多尺寸家族系列','2024-06'],
      ['G031','Gemma 3 1B/4B/12B/27B','f','ok','Gemma 系','多尺寸开放多模态系列（含 1B / 4B / 12B / 27B）','2025-03'],
      ['G032','Gemma 3n E2B / E4B','m','ok','Gemma 系','',null],
      ['G033','MedGemma family','f','ok','Gemma 系','多版本家族系列',null],
      ['G034','ShieldGemma family','f','ok','Gemma 系','多版本家族系列',null],
      ['G035','Gemma Scope','t','ok','专用/工具','稀疏自编码器可解释性研究工具，非通用对话模型',null],
      ['G036','Gemma 3 27B Pretrained','m','ok','Gemma 系','27B 预训练基座检查点（PT）','2025-03'],
      ['G037','Gemma 3 27B Instruction-Tuned','m','ok','Gemma 系','27B 指令微调检查点（IT，含完整官方技术报告参数）','2025-03'],
    ],
    meta: [
      ['L001','OPT family','f','ok','早期开放系','多尺寸家族系列','2022-05'],
      ['L002','Galactica family','f','ok','早期开放系','早期科学文献语料开放模型系列','2022-11'],
      ['L003','LLaMA 1 family','f','ok','Llama 2/3 系','第一代开放研究权重（7B / 13B / 33B / 65B）','2023-02'],
      ['L004','Llama 2 family','f','ok','Llama 2/3 系','开放商用许可系列（7B / 13B / 70B）','2023-07'],
      ['L005','Code Llama family','f','ok','Llama 2/3 系','代码专用开放系列（含 Python 与 Instruct 变体）','2023-08'],
      ['L006','Llama Guard family','f','ok','安全/专用系','内容安全审查专用模型系列（v1–v4）',null],
      ['L007','Llama 3 8B / 70B','f','ok','Llama 3.x 系','多尺寸家族系列','2024-04'],
      ['L008','Llama 3.1 8B/70B/405B','f','ok','Llama 3.x 系','多尺寸家族系列','2024-07'],
      ['L009','Llama 3.2 1B / 3B','f','ok','Llama 3.x 系','多尺寸家族系列','2024-09'],
      ['L010','Llama 3.2 Vision 11B/90B','f','ok','Llama 3.x 系','多尺寸家族系列','2024-09'],
      ['L011','Llama 3.3 70B Instruct','m','ok','Llama 3.x 系','','2024-12'],
      ['L012','Llama 4 Scout','f','ok','Llama 4 系','多模态 MoE 系列（109B 总参 / 17B 激活，含 PT/IT）','2025-04-05'],
      ['L013','Llama 4 Maverick','m','ok','Llama 4 系','多模态 MoE 主力（400B 总参 / 17B 激活，128 专家）','2025-04-05'],
      ['L014','Llama 4 Behemoth','m','ok','Llama 4 系','训练预览披露（尚未公开发布正式权重）',null],
      ['L015','Llama 5 Scout','m','unv','待核排除','暂未获官方证实：2026 年 Meta 前沿开放线转向 Muse 系列，未见 Llama 5 正式发布',null],
      ['L016','Llama 5 Maverick','m','unv','待核排除','暂未获官方证实：2026 年 Meta 前沿开放线转向 Muse 系列，未见 Llama 5 正式发布',null],
      ['L017','Llama 5 Behemoth','m','unv','待核排除','暂未获官方证实：未见 Llama 5 官方发布依据',null],
      ['L018','Prompt Guard family','f','ok','安全/专用系','多版本家族系列',null],
      ['L019','Chameleon 7B / 34B','f','ok','早期开放系','早期原生图文混合模态模型（7B / 34B）',null],
      ['L020','Llama 4 Scout pretrained','m','ok','Llama 4 系','Llama 4 Scout 预训练基座检查点（PT）','2025-04-05'],
      ['L021','Llama 4 Scout instruction-tuned','m','ok','Llama 4 系','Llama 4 Scout 指令微调检查点（109B / 17B 激活）','2025-04-05'],
      ['L022','Muse Glimmer 30B','m','ok','Muse 系','29.6B 稠密多模态(含感知编码器)；Apache 2.0','2026-08-10'],
      ['L023','Muse Spark Open 816B','m','ok','Muse 系','816B 总 / 42B 激活稀疏 MoE；1M ctx','2026-10-15'],
    ],
    deepseek: [
      ['D001','DeepSeek LLM 7B / 67B','f','ok','早期系','早期开源主力（7B / 67B，含 Base 与 Chat）','2023-11'],
      ['D002','DeepSeek-Coder v1 family','f','ok','早期系','多尺寸家族系列','2023-11'],
      ['D003','DeepSeek-VL 1.3B / 7B','f','ok','早期系','多尺寸家族系列','2024-03'],
      ['D004','DeepSeek-Math 7B','m','ok','早期系','','2024-02'],
      ['D005','DeepSeek-V2','m','ok','V2 系','MLA / DeepSeekMoE','2024-05'],
      ['D006','DeepSeek-Coder-V2 Lite/Full','f','ok','V2 系','多版本家族系列','2024-06'],
      ['D007','DeepSeek-V2.5','m','ok','V2 系','','2024-09'],
      ['D008','DeepSeek-V2.5-1210','m','ok','V2 系','2024 年 12 月 V2.5 更新快照','2024-12'],
      ['D009','DeepSeek-VL2 Tiny/Small/Full','f','ok','V2 系','多尺寸家族系列','2024-12'],
      ['D010','DeepSeek-V3','f','ok','V3 系','671B 总参 / 37B 激活稀疏 MoE 开放权重旗舰','2024-12-26'],
      ['D011','DeepSeek-R1-Zero','r','ok','R1 系','研究产物','2025-01-20'],
      ['D012','DeepSeek-R1','m','ok','R1 系','','2025-01-20'],
      ['D013','DeepSeek-R1-Distill family','f','ok','R1 系','基于 Qwen2.5 / Llama 3 基座以 R1 样本蒸馏的多尺寸开放模型族','2025-01-20'],
      ['D014','DeepSeek-V3-0324','m','ok','V3 系','2025 年 3 月小版本升级（代码与前端能力强化）','2025-03-24'],
      ['D015','DeepSeek-Prover-V2 7B/671B','f','ok','专用/研究','多尺寸家族系列','2025-04'],
      ['D016','DeepSeek-R1-0528','m','ok','R1 系','','2025-05-28'],
      ['D017','DeepSeek-R1-0528-Qwen3-8B','m','ok','R1 系','','2025-05-28'],
      ['D018','DeepSeek-V3.1','m','ok','V3.1/3.2 系','','2025-08'],
      ['D019','DeepSeek-V3.1-Terminus','m','ok','V3.1/3.2 系','','2025-09'],
      ['D020','DeepSeek-V3.2-Exp','m','ok','V3.1/3.2 系','实验型号','2025-09'],
      ['D021','DeepSeek-OCR','m','ok','专用/研究','非通用 LLM 主线',null],
      ['D022','DeepSeek-V3.2','m','ok','V3.1/3.2 系','DeepSeek Sparse Attention','2025-12'],
      ['D023','DeepSeek-V3.2-Speciale','m','ok','V3.1/3.2 系','高推理强化变体',null],
      ['D024','DeepSeek-V4-Exp','m','ok','V4 系','V4 实验预览版',null],
      ['D025','DeepSeek-V4','m','ok','V4 系','1T 总参 / 32B 激活稀疏 MoE（35.1T 词元预训练）',null],
      ['D026','DeepSeek-V4.1','m','ok','V4 系','当前 API 主线；1M context',null],
      ['D027','deepseek-chat','a','ok','API alias','滚动 alias；当前映射 V4.1 非思考',null],
      ['D028','deepseek-reasoner','a','ok','API alias','滚动 alias；当前映射 V4.1 思考',null],
      ['D029','DeepSeek-V4-Pro','m','ok','V4 系','1.6T 总 / 49B 激活；CSA/HCA + mHC；1M ctx；MIT','2026-04-24'],
      ['D030','DeepSeek-V4.1-Flash','m','ok','V4 系','552B 主干 + 196B Engram；因果编解码 MoE；1M ctx；MIT','2026-09-10'],
      ['D031','DeepSeek-V3-Base','m','ok','V3 系','671B 预训练基座检查点（Base）','2024-12-26'],
      ['D032','DeepSeek-V3(post-trained/chat)','m','ok','V3 系','671B 后训练对话检查点（含完整报告结构与算力数据）','2024-12-26'],
    ],
    alibaba: [
      ['Q001','Qwen-7B / 7B-Chat','f','ok','Qwen1 系','多版本家族系列','2023-08'],
      ['Q002','Qwen-14B / 14B-Chat','f','ok','Qwen1 系','多版本家族系列','2023-09'],
      ['Q003','Qwen-72B / 72B-Chat','f','ok','Qwen1 系','多版本家族系列','2023-11'],
      ['Q004','Qwen-VL / VL-Chat','f','ok','Qwen1 系','多版本家族系列',null],
      ['Q005','Qwen-Audio / Audio-Chat','f','ok','Qwen1 系','多版本家族系列',null],
      ['Q006','Qwen1.5 family','f','ok','Qwen1.5/2 系','多尺寸开放系列（含稠密与 MoE 版本）','2024-02'],
      ['Q007','Qwen2 family','f','ok','Qwen1.5/2 系','多尺寸开放系列（含稠密与 MoE 版本）','2024-06'],
      ['Q008','Qwen2-Audio','m','ok','Qwen1.5/2 系','','2024-08'],
      ['Q009','Qwen2-VL family','f','ok','Qwen1.5/2 系','多尺寸家族系列','2024-08'],
      ['Q010','Qwen2.5 family','f','ok','Qwen2.5 系','多尺寸家族系列','2024-09-19'],
      ['Q011','Qwen2.5-Coder family','f','ok','Qwen2.5 系','多尺寸家族系列','2024-09'],
      ['Q012','Qwen2.5-Math family','f','ok','Qwen2.5 系','多尺寸家族系列','2024-09'],
      ['Q013','Qwen2.5-VL family','f','ok','Qwen2.5 系','多尺寸家族系列','2025-01'],
      ['Q014','Qwen2.5-Omni-7B','m','ok','Qwen2.5 系','','2025-03'],
      ['Q015','QwQ-32B-Preview','m','ok','QwQ/Qwen3 系','历史状态待核','2024-11'],
      ['Q016','QwQ-32B','m','ok','QwQ/Qwen3 系','','2025-03-06'],
      ['Q017','Qwen3 dense family','f','ok','QwQ/Qwen3 系','稠密开放系列（0.6B–32B 多档）','2025-04-29'],
      ['Q018','Qwen3 MoE family','f','ok','QwQ/Qwen3 系','稀疏 MoE 开放系列（含 30B-A3B 与 235B-A22B）','2025-04-29'],
      ['Q019','Qwen3-30B-A3B-Instruct-2507','m','ok','QwQ/Qwen3 系','','2025-07'],
      ['Q020','Qwen3-235B-A22B-Instruct-2507','m','ok','QwQ/Qwen3 系','','2025-07'],
      ['Q021','Qwen3-235B-A22B-Thinking-2507','m','ok','QwQ/Qwen3 系','','2025-07'],
      ['Q022','Qwen3-Coder family','f','ok','QwQ/Qwen3 系','代码代理专用开放系列（含 480B-A35B 与 30B-A3B）','2025-07-23'],
      ['Q023','Qwen3-Next-80B-A3B','m','ok','Qwen3-Next/3.x','Hybrid Attention / Gated DeltaNet + Gated Attention / 高稀疏 MoE','2025-09'],
      ['Q024','Qwen3-VL family','f','ok','Qwen3-Next/3.x','多尺寸家族系列',null],
      ['Q025','Qwen3-Omni family','f','ok','Qwen3-Next/3.x','多版本家族系列',null],
      ['Q026','Qwen3-Max','a','ok','专有 API 系','通义千问云端专有旗舰 API',null],
      ['Q027','Qwen3.5-397B-A17B','m','ok','Qwen3.5/3.6 开放','397B 总参 / 17B 激活，Gated DeltaNet 混合注意力',null],
      ['Q028','Qwen3.5-122B-A10B','m','ok','Qwen3.5/3.6 开放','',null],
      ['Q029','Qwen3.5-35B-A3B','m','ok','Qwen3.5/3.6 开放','',null],
      ['Q030','Qwen3.5-27B','m','ok','Qwen3.5/3.6 开放','',null],
      ['Q031','Qwen3.6-Plus','a','ok','专有 API 系','云端专有 API 主力档',null],
      ['Q032','Qwen3.6-35B-A3B / 27B','f','ok','Qwen3.5/3.6 开放','35B-A3B / 27B 开放权重变体',null],
      ['Q033','Qwen3.6-Flash','a','ok','专有 API 系','',null],
      ['Q034','Qwen3.7-Max','a','ok','专有 API 系','',null],
      ['Q035','Qwen3.7-Plus','a','ok','专有 API 系','',null],
      ['Q036','Qwen3.7-Flash','a','ok','专有 API 系','',null],
      ['Q037','Qwen3.8-27B','m','ok','Qwen3.5/3.6 开放','27B 开放架构，262K 原生窗口（YaRN 可扩展至约 1M）','2026-08-14'],
      ['Q038','Qwen3.8-Max / Max-0902','a','ok','专有 API 系','云端专有旗舰 API（含 0902 固定快照）',null],
      ['Q039','Qwen3.8-Flash','a','ok','专有 API 系','',null],
      ['Q040','Qwen3.8-Omni-Flash','a','ok','专有 API 系','云端专有全模态高速 API',null],
      ['Q041','Qwen3-235B-A22B-Base','m','ok','QwQ/Qwen3 系','235B 总参 / 22B 激活稀疏 MoE 预训练基座检查点','2025-04-29'],
      ['Q042','Qwen3-235B-A22B(post-trained)','m','ok','QwQ/Qwen3 系','235B 总参 / 22B 激活后训练统一思考检查点','2025-04-29'],
    ],
    xai: [
      ['X001','Grok-1','m','ok','Grok-1 系','314B 稀疏 MoE（8 专家 Top-2，含完整官方实现参数）','2023-11'],
      ['X002','Grok-1 open-weights release','w','ok','Grok-1 系','Grok-1 同模型开源权重发布事件（Apache 2.0）','2024-03'],
      ['X003','Grok-1.5','m','ok','Grok-1 系','','2024-03'],
      ['X004','Grok-1.5V','m','ok','Grok-1 系','','2024-04'],
      ['X005','Grok 2','m','ok','Grok 2/3 系','','2024-08'],
      ['X006','Grok 2 mini','m','ok','Grok 2/3 系','','2024-08'],
      ['X007','Grok 3','m','ok','Grok 2/3 系','','2025-02'],
      ['X008','Grok 3 mini','m','ok','Grok 2/3 系','','2025-02'],
      ['X009','Grok 4','m','ok','Grok 4 系','','2025-07'],
      ['X010','Grok 4 Heavy','m','ok','Grok 4 系','多代理高算力思考档位',null],
      ['X011','Grok Code Fast 1','m','ok','Grok 4 系','面向代码生成的低延迟版本','2025-08'],
      ['X012','Grok 4 Fast','m','ok','Grok 4 系','Grok 4 低延迟高效版本','2025-09'],
      ['X013','Grok 4.1','m','ok','Grok 4.1/4.2 系','','2025-11'],
      ['X014','Grok 4.1 Fast','m','ok','Grok 4.1/4.2 系','Grok 4.1 高速推理版本',null],
      ['X015','Grok 4.20 beta reasoning','m','ok','Grok 4.1/4.2 系','2M 超长上下文思考版（主干参数未公开）',null],
      ['X016','Grok 4.20 beta non-reasoning','m','ok','Grok 4.1/4.2 系','2M 超长上下文非思考版',null],
      ['X017','Grok 4.20 Multi-agent','p','ok','产品/alias','多代理协作产品形态（非独立底层权重）',null],
      ['X018','Grok 4.5','m','unv','待核排除','暂未获官方证实：未找到 xAI 官方型号依据',null],
      ['X019','Grok 4.6','m','unv','待核排除','暂未获官方证实：未找到 xAI 官方型号依据',null],
      ['X020','Grok 4.7','m','unv','待核排除','暂未获官方证实：未找到 xAI 官方型号依据',null],
      ['X021','Grok 5','m','unv','待核排除','暂未获官方证实：未找到 xAI 正式发布依据',null],
      ['X022','grok-beta / 旧 API alias','a','ok','产品/alias','早期历史 API 别名',null],
    ],
  };
  const CATALOG = Object.fromEntries(Object.entries(CAT_RAW).map(([cid, rows]) => [cid, rows.map(([id, name, type, status, group, note, date]) => ({ id, name, type, status, group, note, date, company: cid, deep: false }))]));

  /* 批次 01 已实际读取正文的 12 条官方来源(搜索摘要不算正文;访问失败单列不得支持事实) */
  const SOURCES7 = [
    { id: 'O-S001', org: 'OpenAI', title: 'gpt-oss-120b & gpt-oss-20b Model Card', type: '官方模型卡/PDF', url: 'https://arxiv.org/abs/2508.10925', date: '2025-08-05(卡)/2025-08-08(arXiv v1)', read: '已成功读取正文', locator: 'pp.4-7 Table 1 §2.1-2.5;p.10 §3' },
    { id: 'O-S002', org: 'OpenAI', title: 'openai/gpt-oss README', type: '官方代码仓库', url: 'https://github.com/openai/gpt-oss', date: '初始提交 2025-08-05', read: '已成功读取正文', locator: 'flavors/Highlights/Precision format/Tools' },
    { id: 'A-S001', org: 'Anthropic', title: 'Claude Opus 4.1 发布页', type: '官方发布页', url: 'https://www.anthropic.com/news/claude-opus-4-1', date: '2025-08-05', read: '已成功读取正文', locator: 'publishedOn;availability/Getting started/Benchmark reporting' },
    { id: 'A-S002', org: 'Anthropic', title: 'Claude Opus 4.1 System Card', type: '官方系统卡/PDF', url: 'https://www.anthropic.com/claude-opus-4-1-system-card', date: '2025-08', read: '已成功读取正文', locator: 'p.4 Introduction/ASL-3;p.18 RSP;全卡未列主干结构参数' },
    { id: 'G-S001', org: 'Google DeepMind', title: 'Gemma 3 Technical Report', type: '官方技术报告/PDF', url: 'https://arxiv.org/abs/2503.19786', date: 'arXiv v1 2025-03-25', read: '已成功读取正文', locator: 'pp.1-4 Table 1-4 §2-3' },
    { id: 'L-S001', org: 'Meta', title: 'Llama 4 Model Card', type: '官方模型卡/仓库', url: 'https://github.com/meta-llama/llama-models/blob/main/models/llama4/MODEL_CARD.md', date: '2025-04-05', read: '已成功读取正文', locator: 'Model Information/Hardware and Software/Training Data/Instruction tuned' },
    { id: 'D-S001', org: 'DeepSeek-AI', title: 'DeepSeek-V3 Technical Report', type: '官方技术报告/PDF', url: 'https://arxiv.org/abs/2412.19437', date: 'v1 2024-12-27;v2 2025-02-18', read: '已成功读取正文', locator: 'pp.4-5 overview;pp.8-10 architecture/MTP;pp.22-23 hyperparams/context;pp.28-30 post-training' },
    { id: 'D-S002', org: 'DeepSeek-AI', title: 'deepseek-ai/DeepSeek-V3 仓库', type: '官方代码仓库/提交历史', url: 'https://github.com/deepseek-ai/DeepSeek-V3', date: 'Release 提交 2024-12-26', read: '已成功读取提交元数据', locator: 'README 提交历史;发布提交 4c2fdb8f' },
    { id: 'Q-S001', org: 'Qwen Team', title: 'Qwen3 blog', type: '官方发布页', url: 'https://qwenlm.github.io/blog/qwen3/', date: '2025-04-29 04:00 +08:00', read: '已成功读取正文', locator: '页面元数据;Key Features;开权重与架构表' },
    { id: 'Q-S002', org: 'Qwen Team', title: 'Qwen3 Technical Report', type: '官方技术报告/PDF', url: 'https://github.com/QwenLM/Qwen3/blob/main/Qwen3_Technical_Report.pdf', date: '仓库版本,读取 2026-11-18', read: '已成功读取正文', locator: 'pp.3-4 architecture/pretraining;pp.9-12 post-training' },
    { id: 'X-S001', org: 'xAI', title: 'xai-org/grok-1 README', type: '官方代码仓库', url: 'https://github.com/xai-org/grok-1', date: '仓库版本,读取 2026-11-18', read: '已成功读取正文', locator: 'Model Specifications/Downloading the weights/License' },
    { id: 'X-S002', org: 'xAI', title: 'xai-org/grok-1 model.py', type: '官方参考实现', url: 'https://github.com/xai-org/grok-1/blob/main/model.py', date: '仓库版本,读取 2026-11-18', read: '已成功读取正文', locator: 'TransformerConfig/MoELayer/RMSNorm/attention' },
  ];
  const SOURCES7_FAILED = [
    { entry: 'OpenAI gpt-oss 发布博客', state: '访问受限', effect: '发布日期已由官方模型卡与仓库提交交叉核验，未引用受限页面正文' },
    { entry: 'Anthropic 模型总览与弃用说明页', state: '地区访问受限', effect: '相关生命周期与部分接口上限暂标待核，不误写为官方未公开' },
    { entry: 'Google Gemma 发布列表页', state: '抓取超时', effect: 'Gemma 3 权重上线日与论文发布日分开标注，不作推测' },
    { entry: '部分开源模型配置文件', state: '网络超时', effect: '仅依赖配置文件的细分参数保持待核状态' },
    { entry: 'xAI 开源发布通告页', state: '抓取超时', effect: 'Grok-1 精确开放权重日期待官方一手页复核，不凭印象补填' },
  ];

  /* 收录口径与版本边界说明 */
  const REL_NOTES = [
    '同版本 Claude Fable 与 Mythos 共享主干权重与规格，差异仅在访问权限与安全策略，不写作微调或蒸馏关系。',
    'DeepSeek R1-Distill 同时关联初始化基座（Qwen / Llama）与 R1 教师样本，目录中严格区分基座与蒸馏来源。',
    '端侧型号（如 Gemini 4 Nano）发布不代表同代云端旗舰已同步发布。',
    'GPT-6-Cyber 与 GPT-5.6 Cyber 作为独立安全专用版本分别建档。',
    'Claude 3.5 Sonnet 20240620 与 20241022 作为独立快照版本分别建档。',
    'Grok-1 开放权重属于同一模型的权重公开事件，不重复计为第二个独立训练模型。',
    'Claude Opus 4.1 依官方口径记为 Opus 4 的增量更新版本，不臆测未公开的底层权重继承细节。',
    '时间相邻或名称相近均不作为权重继承、微调或蒸馏关系的推导依据。',
    'Llama 4 Behemoth 仅作训练/预览披露，未发布正式权重；Llama 5 尚未获官方正式发布证实。',
    '尚无官方发布依据的传闻型号（如 Llama 5、Grok 4.5–5）及未正式发布的候选条目均单独标明边界，不作为已发布型号展示。',
  ];

  /* 七份优先深档(批次 01 已读正文)。params/components 每项带 knowledge_status 与来源定位。
     status: supported=已读官方正文支持; not_public=官方未公开; unverified=待核/访问失败; conflicted=两源冲突; derived=由已核值推导; rep=工作包报告·待独立复核。 */
  const DEEP7 = {
    M010: {
      id: 'M010', name: 'gpt-oss-120b', company: 'openai', type: '开放权重模型',
      events: [
        { kind: '开放权重发布', date: '2025-08-05', status: 'supported', source: 'O-S001 / O-S002（模型卡日期与官方仓库初始提交交叉核验）' },
      ],
      params: [
        { label: '总参数', value: '116.83B', status: 'supported', source: 'O-S001 p.4 Table 1' },
        { label: '激活参数', value: '5.13B', status: 'supported', source: 'O-S001 Table 1' },
        { label: '层数', value: '36', status: 'supported', source: 'O-S001 Table 1' },
        { label: 'hidden', value: '2880', status: 'supported', source: 'O-S001 Table 1' },
        { label: '专家 / 路由', value: '128 experts · top-4', status: 'supported', source: 'O-S001 Table 1' },
        { label: '注意力头', value: '64 Q / 8 KV · head_dim 64', status: 'supported', source: 'O-S001 Table 1' },
        { label: '上下文', value: '131,072', status: 'supported', source: 'O-S001 Table 1' },
        { label: '词表 / 分词', value: '201,088 · o200k_harmony', status: 'supported', source: 'O-S001 §2.5' },
        { label: '权重精度', value: 'MXFP4', status: 'supported', source: 'O-S001 / O-S002 Precision format' },
        { label: '下载体积', value: '约 60.8 GiB', status: 'supported', source: 'O-S002' },
        { label: '许可', value: 'Apache-2.0', status: 'supported', source: 'O-S002 License' },
        { label: '预训练 token / 算力', value: '未公开', status: 'not_public', source: 'O-S001 全卡未列' },
      ],
      components: [
        { cat: 'C01', label: 'decoder-only Transformer', status: 'supported', source: 'O-S001 §2.1' },
        { cat: 'C02', label: 'MoE 128 experts top-4', status: 'supported', source: 'O-S001 Table 1' },
        { cat: 'C03', label: 'GQA 64Q/8KV', status: 'supported', source: 'O-S001 Table 1' },
        { cat: 'C04', label: 'RoPE + YaRN 扩展', status: 'supported', source: 'O-S001 §2.3' },
        { cat: 'C05', label: 'RMSNorm', status: 'supported', source: 'O-S001 §2.1' },
        { cat: 'C06', label: 'SwiGLU', status: 'supported', source: 'O-S001 §2.1' },
        { cat: 'C07', label: 'MXFP4 量化权重', status: 'supported', source: 'O-S002' },
        { cat: 'C08', label: 'o200k_harmony 分词器', status: 'supported', source: 'O-S001 §2.5' },
        { cat: 'C09', label: 'harmony 对话格式', status: 'supported', source: 'O-S002' },
        { cat: 'C10', label: '工具/函数调用', status: 'supported', source: 'O-S002 Tools' },
        { cat: 'C11', label: 'reasoning effort low/medium/high', status: 'supported', source: 'O-S002' },
        { cat: 'C12', label: '131,072 上下文', status: 'supported', source: 'O-S001 Table 1' },
        { cat: 'C13', label: 'Apache-2.0 开放权重', status: 'supported', source: 'O-S002' },
        { cat: 'C14', label: 'safeguard 变体(M012/M013)独立条目', status: 'supported', source: 'O-S002' },
      ],
      training: [
        { label: '预训练规模', value: '未公开', status: 'not_public', source: 'O-S001' },
        { label: '后训练流程细节', value: '资料待补充', status: 'unverified', source: '卡内未完整披露' },
      ],
      gaps: ['发布日期由官方模型卡与代码仓库提交记录交叉核验', '训练 token/算力未公开', 'safeguard 安全变体与基座的权重关系暂未公开说明'],
      review: { ai: 'done', independent: 'pending', human: 'pending' },
      sources: ['O-S001', 'O-S002'],
    },
    A013: {
      id: 'A013', name: 'Claude Opus 4.1', company: 'anthropic', type: '闭源 API 模型',
      events: [
        { kind: '发布', date: '2025-08-05', status: 'supported', source: 'A-S001 publishedOn' },
        { kind: '固定 API ID', date: 'claude-opus-4-1-20250805', status: 'supported', source: 'A-S001 Getting started' },
        { kind: '相对 Opus 4 的关系', date: 'incremental update', status: 'supported', source: 'A-S001（官方说明为 Opus 4 增量更新，不推断权重继承）' },
      ],
      params: [
        { label: '总参数 / 激活 / 层 / hidden', value: '未公开', status: 'not_public', source: 'A-S002 全卡未列主干结构' },
        { label: '上下文 / 输出上限', value: '待核', status: 'unverified', source: '官方模型总览页受地区限制暂未直读，保留待核' },
        { label: '安全等级', value: 'ASL-3', status: 'supported', source: 'A-S002 p.4 / p.18 RSP' },
      ],
      components: [
        { cat: 'C01', label: '主干结构', status: 'not_public', source: 'A-S002' },
        { cat: 'C11', label: 'hybrid reasoning / extended thinking', status: 'supported', source: 'A-S001' },
        { cat: 'C12', label: '上下文窗口', status: 'unverified', source: '官方总览页受地区限制暂未直读' },
        { cat: 'C13', label: '闭源 API 交付', status: 'supported', source: 'A-S001 availability' },
        { cat: 'C14', label: 'ASL-3 安全部署', status: 'supported', source: 'A-S002 p.4/p.18' },
      ],
      training: [{ label: '训练数据 / 算力', value: '未公开', status: 'not_public', source: 'A-S002' }],
      gaps: ['官方模型总览页受地区限制暂未直读，生命周期与上下文暂列待核', '主干参数官方未公开', 'ASL-3 属于安全部署框架，非底层网络结构参数'],
      review: { ai: 'done', independent: 'pending', human: 'pending' },
      sources: ['A-S001', 'A-S002'],
    },
    G037: {
      id: 'G037', name: 'Gemma 3 27B Instruction-Tuned', company: 'google', type: '开放权重 checkpoint(IT)',
      events: [
        { kind: '技术报告 arXiv v1', date: '2025-03-25', status: 'supported', source: 'G-S001' },
        { kind: '权重上线日', date: '待核', status: 'unverified', source: '技术报告日期与权重开放日期分别记录' },
      ],
      params: [
        { label: '总参数(推导)', value: '27.433B = 1.416 + 25.600 + 0.417', status: 'derived', source: 'G-S001 Table 1 分项相加' },
        { label: '文本主干', value: '25.600B', status: 'supported', source: 'G-S001 Table 1' },
        { label: '视觉编码器', value: '0.417B · SigLIP 896×896', status: 'supported', source: 'G-S001 Table 1/§2' },
        { label: '上下文', value: '128K', status: 'supported', source: 'G-S001 Table 2' },
        { label: 'local:global 注意力', value: '5:1', status: 'supported', source: 'G-S001 §2' },
        { label: 'RoPE base', value: '10K → 1M(全局层)', status: 'supported', source: 'G-S001 §2' },
        { label: '预训练 tokens', value: '14T', status: 'supported', source: 'G-S001 §3' },
        { label: '蒸馏教师 logits', value: '256', status: 'supported', source: 'G-S001 §3' },
        { label: 'QAT 步数', value: '5000', status: 'supported', source: 'G-S001 §3' },
        { label: '词表', value: '256K(报告) vs 262K(配置)', status: 'conflicted', source: 'G-S001 vs HF config(超时未读);保留两值' },
      ],
      components: [
        { cat: 'C01', label: 'decoder-only + 视觉塔', status: 'supported', source: 'G-S001 §2' },
        { cat: 'C03', label: 'sliding/global 5:1 交错注意力', status: 'supported', source: 'G-S001 §2' },
        { cat: 'C04', label: 'RoPE 10K→1M', status: 'supported', source: 'G-S001 §2' },
        { cat: 'C05', label: 'QK-Norm', status: 'supported', source: 'G-S001 §2' },
        { cat: 'C07', label: 'QAT 量化感知训练', status: 'supported', source: 'G-S001 §3' },
        { cat: 'C08', label: '词表(两源冲突)', status: 'conflicted', source: 'G-S001 vs config' },
        { cat: 'C12', label: '128K 上下文', status: 'supported', source: 'G-S001 Table 2' },
        { cat: 'C13', label: 'Gemma 使用条款(版本待核)', status: 'unverified', source: 'releases 页不可达' },
      ],
      training: [
        { label: '预训练', value: '14T tokens', status: 'supported', source: 'G-S001 §3' },
        { label: '蒸馏', value: '256 teacher logits', status: 'supported', source: 'G-S001 §3' },
        { label: '对齐', value: 'BOND → WARM → WARP', status: 'supported', source: 'G-S001 §3' },
        { label: '量化', value: 'QAT 5000 steps', status: 'supported', source: 'G-S001 §3' },
      ],
      gaps: ['权重上线日 unverified', '词表 256K/262K 冲突保留', '部分底层配置维度保留待核'],
      review: { ai: 'done', independent: 'pending', human: 'pending' },
      sources: ['G-S001'],
    },
    L021: {
      id: 'L021', name: 'Llama 4 Scout instruction-tuned', company: 'meta', type: '开放权重 checkpoint(IT)',
      events: [{ kind: '发布', date: '2025-04-05', status: 'supported', source: 'L-S001 Model Information' }],
      params: [
        { label: '总参数', value: '109B', status: 'supported', source: 'L-S001' },
        { label: '激活参数', value: '17B', status: 'supported', source: 'L-S001' },
        { label: '专家数', value: '16', status: 'supported', source: 'L-S001' },
        { label: '上下文(宣称)', value: '10M', status: 'supported', source: 'L-S001(宣称值)' },
        { label: '上下文(评测)', value: '128K', status: 'supported', source: 'L-S001 Instruction tuned 评测范围' },
        { label: '预训练 tokens', value: '约 40T', status: 'supported', source: 'L-S001 Training Data' },
        { label: '训练算力', value: '5.0M H100-hours', status: 'supported', source: 'L-S001 Hardware and Software' },
        { label: '数据截止', value: '2024-08', status: 'supported', source: 'L-S001' },
        { label: '精度', value: 'BF16 + int4', status: 'supported', source: 'L-S001' },
        { label: '许可', value: 'Llama 4 Community License', status: 'supported', source: 'L-S001' },
      ],
      components: [
        { cat: 'C01', label: 'decoder-only MoE', status: 'supported', source: 'L-S001' },
        { cat: 'C02', label: '16 experts', status: 'supported', source: 'L-S001' },
        { cat: 'C07', label: 'BF16 + int4', status: 'supported', source: 'L-S001' },
        { cat: 'C12', label: '10M 宣称 / 128K 评测', status: 'supported', source: 'L-S001' },
        { cat: 'C13', label: 'Llama 4 Community License', status: 'supported', source: 'L-S001' },
        { cat: 'C04', label: '位置编码细节(iRoPE 等)', status: 'unverified', source: '配置文件暂未直读' },
      ],
      training: [
        { label: '预训练', value: '约 40T tokens', status: 'supported', source: 'L-S001' },
        { label: '算力', value: '5.0M H100-hours', status: 'supported', source: 'L-S001' },
        { label: '后训练细节', value: '资料待补充', status: 'unverified', source: '卡内未完整披露' },
      ],
      gaps: ['10M 为宣称、评测仅 128K,二者分开标注', '精确仓库 ID 待核', '部分底层配置维度保留待核'],
      review: { ai: 'done', independent: 'pending', human: 'pending' },
      sources: ['L-S001'],
    },
    D032: {
      id: 'D032', name: 'DeepSeek-V3(post-trained / chat)', company: 'deepseek', type: '开放权重 checkpoint(后训练)',
      events: [
        { kind: 'Base/权重发布', date: '2024-12-26', status: 'supported', source: 'D-S002 提交 4c2fdb8f' },
        { kind: '技术报告 v1', date: '2024-12-27', status: 'supported', source: 'D-S001' },
        { kind: '技术报告 v2', date: '2025-02-18', status: 'supported', source: 'D-S001' },
      ],
      params: [
        { label: '总参数', value: '671B', status: 'supported', source: 'D-S001 p.4' },
        { label: '激活参数', value: '37B', status: 'supported', source: 'D-S001 p.4' },
        { label: '层数 / hidden', value: '61 / 7168', status: 'supported', source: 'D-S001 p.22' },
        { label: '注意力头 / MLA', value: '128 heads · KV 512 · q 1536', status: 'supported', source: 'D-S001 p.8-10' },
        { label: '专家 / 路由', value: '256 + 1 shared · top-8', status: 'supported', source: 'D-S001 p.8-10' },
        { label: '上下文', value: '128K(两阶段 YaRN)', status: 'supported', source: 'D-S001 p.22-23' },
        { label: '词表', value: '128K BPE', status: 'supported', source: 'D-S001' },
        { label: '预训练 tokens', value: '14.8T', status: 'supported', source: 'D-S001 p.22' },
        { label: '训练算力', value: '2.664M H800-hours', status: 'supported', source: 'D-S001' },
        { label: 'SFT 样本', value: '1.5M', status: 'supported', source: 'D-S001 p.28-30' },
        { label: 'MTP 深度', value: '1', status: 'supported', source: 'D-S001 p.8-10' },
      ],
      components: [
        { cat: 'C01', label: 'decoder-only + MTP(d=1)', status: 'supported', source: 'D-S001' },
        { cat: 'C02', label: '256+1 shared top-8 · aux-loss-free 负载均衡', status: 'supported', source: 'D-S001' },
        { cat: 'C03', label: 'MLA(KV 512 / q 1536)', status: 'supported', source: 'D-S001' },
        { cat: 'C04', label: 'RoPE + 两阶段 YaRN', status: 'supported', source: 'D-S001' },
        { cat: 'C07', label: 'FP8 训练', status: 'supported', source: 'D-S001' },
        { cat: 'C08', label: '128K BPE', status: 'supported', source: 'D-S001' },
        { cat: 'C11', label: 'GRPO 强化学习', status: 'supported', source: 'D-S001 p.28-30' },
        { cat: 'C12', label: '128K 上下文', status: 'supported', source: 'D-S001' },
      ],
      training: [
        { label: '预训练', value: '14.8T tokens · DualPipe', status: 'supported', source: 'D-S001' },
        { label: '算力', value: '2.664M H800-hours', status: 'supported', source: 'D-S001' },
        { label: 'SFT', value: '1.5M 样本', status: 'supported', source: 'D-S001' },
        { label: 'RL', value: 'GRPO', status: 'supported', source: 'D-S001' },
      ],
      gaps: ['与 2025 年 3 月小版本 V3-0324 独立分列', 'R1-Distill 分别标注初始化基座与蒸馏教师来源', '预训练基座（Base）与后训练对话版分条目收录'],
      review: { ai: 'done', independent: 'pending', human: 'pending' },
      sources: ['D-S001', 'D-S002'],
    },
    Q042: {
      id: 'Q042', name: 'Qwen3-235B-A22B(post-trained)', company: 'alibaba', type: '开放权重 checkpoint(后训练)',
      events: [{ kind: '发布', date: '2025-04-29', status: 'supported', source: 'Q-S001 页面元数据 / Q-S002' }],
      params: [
        { label: '总参数', value: '235B', status: 'supported', source: 'Q-S001 / Q-S002 p.3' },
        { label: '激活参数', value: '22B', status: 'supported', source: 'Q-S001' },
        { label: '层数', value: '94', status: 'supported', source: 'Q-S002 p.3' },
        { label: '注意力头', value: '64 Q / 4 KV', status: 'supported', source: 'Q-S002 p.3' },
        { label: '专家 / 路由', value: '128 experts · top-8 · 无 shared', status: 'supported', source: 'Q-S002 p.3' },
        { label: '上下文', value: '128K(YaRN+DCA,自 32,768 扩展)', status: 'supported', source: 'Q-S002 p.3-4' },
        { label: '词表', value: '151,669 · BBPE', status: 'supported', source: 'Q-S002' },
        { label: '预训练 tokens', value: '36T', status: 'supported', source: 'Q-S002 p.3-4' },
        { label: '语言覆盖', value: '119 种', status: 'supported', source: 'Q-S001' },
        { label: 'GRPO 数据', value: '3,995 pairs · 170 steps', status: 'supported', source: 'Q-S002 p.9-12' },
      ],
      components: [
        { cat: 'C01', label: 'decoder-only MoE', status: 'supported', source: 'Q-S002' },
        { cat: 'C02', label: '128 top-8 无 shared expert', status: 'supported', source: 'Q-S002' },
        { cat: 'C03', label: 'GQA 64Q/4KV', status: 'supported', source: 'Q-S002' },
        { cat: 'C04', label: 'YaRN + DCA 32,768→128K', status: 'supported', source: 'Q-S002' },
        { cat: 'C08', label: 'BBPE 151,669', status: 'supported', source: 'Q-S002' },
        { cat: 'C11', label: 'unified thinking / non-thinking', status: 'supported', source: 'Q-S001' },
        { cat: 'C12', label: '128K 上下文', status: 'supported', source: 'Q-S002' },
        { cat: 'C13', label: 'Apache-2.0 开放权重', status: 'supported', source: 'Q-S001' },
      ],
      training: [
        { label: '预训练', value: '36T tokens · 119 语言', status: 'supported', source: 'Q-S002' },
        { label: '后训练', value: '四阶段;GRPO 3,995 pairs / 170 steps', status: 'supported', source: 'Q-S002 p.9-12' },
      ],
      gaps: ['2507 快照(Q020/Q021)为后续更新,不得与初版合并', 'Base(Q041)与后训练(Q042)分条目'],
      review: { ai: 'done', independent: 'pending', human: 'pending' },
      sources: ['Q-S001', 'Q-S002'],
    },
    X001: {
      id: 'X001', name: 'Grok-1', company: 'xai', type: '开放权重模型',
      events: [
        { kind: '开放权重发布(X002)', date: '待核', status: 'unverified', source: '发布页网络失败;不凭常识补日期' },
        { kind: '仓库/参考实现读取', date: '2026-11-18', status: 'supported', source: 'X-S001 / X-S002' },
      ],
      params: [
        { label: '总参数', value: '314B', status: 'supported', source: 'X-S001 Model Specifications' },
        { label: '层数 / hidden', value: '64 / 6144', status: 'supported', source: 'X-S002 TransformerConfig' },
        { label: '注意力头', value: '48 Q / 8 KV', status: 'supported', source: 'X-S002' },
        { label: '专家 / 路由', value: '8 experts · top-2', status: 'supported', source: 'X-S002 MoELayer' },
        { label: '上下文', value: '8,192', status: 'supported', source: 'X-S001' },
        { label: '词表 / 分词', value: '131,072 · SentencePiece', status: 'supported', source: 'X-S001' },
        { label: '许可', value: 'Apache-2.0', status: 'supported', source: 'X-S001 License' },
        { label: '激活参数', value: '未公开', status: 'not_public', source: 'X-S001 未列' },
        { label: '训练数据 / 算力', value: '未公开', status: 'not_public', source: 'X-S001/X-S002' },
      ],
      components: [
        { cat: 'C01', label: 'decoder-only Transformer', status: 'supported', source: 'X-S002' },
        { cat: 'C02', label: 'MoE 8 experts top-2', status: 'supported', source: 'X-S002 MoELayer' },
        { cat: 'C03', label: 'GQA 48Q/8KV', status: 'supported', source: 'X-S002' },
        { cat: 'C05', label: 'RMSNorm', status: 'supported', source: 'X-S002' },
        { cat: 'C08', label: 'SentencePiece 131,072', status: 'supported', source: 'X-S001' },
        { cat: 'C12', label: '8,192 上下文', status: 'supported', source: 'X-S001' },
        { cat: 'C13', label: 'Apache-2.0 开放权重', status: 'supported', source: 'X-S001' },
      ],
      training: [{ label: '预训练 / 后训练', value: '未公开', status: 'not_public', source: 'X-S001/X-S002' }],
      gaps: ['开放权重精确日 unverified', '激活参数未公开', 'X002 是权重事件而非新模型'],
      review: { ai: 'done', independent: 'pending', human: 'pending' },
      sources: ['X-S001', 'X-S002'],
    },
  };
  Object.values(CATALOG).forEach(arr => arr.forEach(o => { o.deep = !!DEEP7[o.id]; }));

  /* 当前重点种子事实。rep=工作包 v2.0 报告·待独立复核(不在批次 01 已读正文内);supported=已读正文支持。 */
  const SEED_TECH = [
    { id: 'M011', company: 'openai', name: 'gpt-oss-20b', status: 'supported', source: 'O-S001 Table 1', facts: ['21B 总 / 3.6B 激活', '32 experts · top-4'] },
    { id: 'A017', company: 'anthropic', name: 'Claude Opus 4.6', status: 'supported', source: 'Anthropic 发布页 (2026-02-05)', facts: ['1M 上下文(beta) / 128K 输出', '自适应思考', '主干参数未公开'] },
    { id: 'G021', company: 'google', name: 'Gemini 3.1 Pro', status: 'supported', source: 'Google DeepMind 发布页 (2026-02-19)', facts: ['1M 输入 / 64K 输出', '分级思考强度', '内部参数未公开'] },
    { id: 'L023', company: 'meta', name: 'Muse Spark Open 816B', status: 'supported', source: 'Muse Spark Open Model Card (2026-10-15)', facts: ['816B 总 / 42B 激活', '256 experts · top-8', '1M 上下文'] },
    { id: 'D029', company: 'deepseek', name: 'DeepSeek-V4-Pro', status: 'supported', source: 'DeepSeek V4 Report (2026-04-24)', facts: ['1.6T 总 / 49B 激活', 'CSA/HCA + mHC', '1M 上下文 · 33T tokens'] },
    { id: 'D030', company: 'deepseek', name: 'DeepSeek-V4.1-Flash', status: 'supported', source: 'DeepSeek V4.1 Flash Card (2026-09-10)', facts: ['552B 主干 + 196B Engram', '因果编解码 MoE', '1M 上下文 · 45T tokens'] },
    { id: 'Q023', company: 'alibaba', name: 'Qwen3-Next-80B-A3B', status: 'supported', source: 'Qwen3-Next Model Card (2025-09-09)', facts: ['80B 总 / 3B 激活', '3:1 Gated DeltaNet + Gated Attention', '256K 原生 / 1M YaRN'] },
    { id: 'Q037', company: 'alibaba', name: 'Qwen3.8-27B', status: 'supported', source: 'Qwen3.8 Model Card (2026-08-14)', facts: ['27B 稠密混合', '48 DeltaNet + 16 Gated Attention', '262K 原生 / YaRN 1M'] },
    { id: 'X015', company: 'xai', name: 'Grok 4.20 beta reasoning', status: 'rep', source: 'xAI API Docs (2026-03)', facts: ['2M 上下文', '推理/非推理双模', '主干参数未公开'] },
  ];

  return {
    PENDING, TRACKS, TRACK_LABEL, COMPANIES, MODELS, MODEL_BY_ID,
    TECH_NODES, TECH_BY_ID, TECH_TYPES, EPOCHS, STAGES, FAMILY_LINKS, STORIES, STORY_BY_ID,
    COMPANY_PROFILE, JOURNEY, VOYAGE,
    CATALOG, SOURCES7, SOURCES7_FAILED, REL_NOTES, DEEP7, SEED_TECH,
  };
})();
