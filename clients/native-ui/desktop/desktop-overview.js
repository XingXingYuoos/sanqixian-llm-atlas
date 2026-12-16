/* ============================================================================
 * 三七弦 · 桌面端「今日学习」液态光学总览与大模型展廊 (desktop-overview.js) v2.6 Liquid Glass
 * 导出契约：window.SQX_DESKTOP_OVERVIEW = { mount(hostEl, api) }
 *           mount() 返回 { destroy, refresh, openLoginModal }
 * 美学基准：Apple iOS 26 / macOS Tahoe Liquid Glass × 三七弦极简丝弦工艺
 * 数据契约：SQX_NATIVE_DATA / SQX_VIZ / SQX_SPRING / SQX_HAPTICS /
 *           SQX_AVATAR_RING / SQX_CLOUD / SQX_DESK_QUEUE / SQX_MATH（全部 typeof 安全守卫）
 * ============================================================================ */
(function (root) {
  'use strict';

  var ROLE_META = [
    {
      id: 'beginner',
      no: '01',
      label: '零基础入门',
      short: '零基础',
      focus: '从 Token 到大模型产品直觉 · 十关微课与故事主线',
      hex: '#139271',
      darkHex: '#34D399',
      pace: '约 2–3 周 · 每日 25 分钟',
      skipNote: '刻意跳过分布式并行切分、CUDA/Triton 底层核函数与手写反向传播，先建立准确无误的系统心智模型。',
      mix: [
        { label: '直觉微课与实验', pct: 48, color: '#139271' },
        { label: '七厂研发故事', pct: 32, color: '#0E84A2' },
        { label: '基础算子与选型', pct: 20, color: '#D4881A' }
      ],
      capstone: {
        stage: '第 4 阶段 · 结业检验与转轨',
        goal: '能看懂任意新模型发布公告并向工程或算法主线平滑过渡',
        items: [
          { title: '实战情景题库（24 题）', note: '按架构 / 训练 / 推理自检直觉漏洞', href: '#/scenarios' },
          { title: '核心词典（32 词）与公式卡', note: '用直觉白话复述 MLA、MoE、KV Cache', href: '#/glossary' },
          { title: '入门必撕：Causal SDPA 算子', note: '用 30 行代码亲手验证一次因果掩码', href: '#/arena/sdpa-causal' }
        ]
      }
    },
    {
      id: 'engineer',
      no: '02',
      label: '应用与系统工程',
      short: '系统工程',
      focus: '推理部署、显存算账、算子实现与线上排障',
      hex: '#3961DF',
      darkHex: '#7AA4FF',
      pace: '约 4–6 周 · 每日 45 分钟',
      skipNote: '刻意跳过预训练超参理论与对齐数学推导，聚焦 KV 显存墙、量化部署、高并发排障与大厂工程面经。',
      mix: [
        { label: '算子与推理系统', pct: 44, color: '#3961DF' },
        { label: '生产排障沙盘', pct: 32, color: '#139271' },
        { label: '显存与工程面经', pct: 24, color: '#7048D6' }
      ],
      capstone: {
        stage: '第 4 阶段 · 生产实战与面试通关',
        goal: '独立完成 70B/MoE 部署显存预算、线上 OOM 抢救与系统工程终面',
        items: [
          { title: '排障沙盘：70B 高并发 OOM 抢救', note: '在终端取证并手算 KV Cache 显存边界', href: '#/sandbox/case-oom-70b' },
          { title: '手撕推理核心：PagedAttention', note: '物理页表调度 + 实时光学张量流对照', href: '#/arena/paged-attention' },
          { title: '显存演算与 Roofline 吞吐台', note: '联调 FP8/INT4 量化与多卡带宽瓶颈', href: '#/vram' }
        ]
      }
    },
    {
      id: 'researcher',
      no: '03',
      label: '算法深研与架构',
      short: '算法深研',
      focus: 'MLA / MoE / GRPO 推导、五层拆解与 18 道算子手撕',
      hex: '#7048D6',
      darkHex: '#AE8EFF',
      pace: '约 6–8 周 · 每日 60 分钟',
      skipNote: '跳过应用层 Prompt 封装与商业定价细则，聚焦注意力低秩压缩、MoE 负载均衡、RLVR 后训练与反向传播手撕。',
      mix: [
        { label: '五层专论与论文', pct: 40, color: '#7048D6' },
        { label: '18 题算子闭卷手撕', pct: 38, color: '#3961DF' },
        { label: '算法面经与源码', pct: 22, color: '#D1453D' }
      ],
      capstone: {
        stage: '第 4 阶段 · 算子手撕与论文复现',
        goal: '闭卷手写 MLA 吸收与 GRPO 损失，能独立诊断后训练熵坍塌',
        items: [
          { title: '五层深潜专论：MLA 低秩矩阵吸收', note: '从矩阵恒等变形推导到单 Token 68.6 KiB 账本', href: '#/deep/mla' },
          { title: '手撕：MLA 矩阵吸收推理', note: '写一行看一步光学张量流与符号维度诊断', href: '#/arena/mla-absorb' },
          { title: '排障沙盘：MoE / GRPO 熵坍塌', note: '定位 235B RLVR 梯度尖峰与 KL 失衡', href: '#/sandbox/case-grpo-collapse' }
        ]
      }
    },
    {
      id: 'product',
      no: '04',
      label: 'AI 产品与决策',
      short: '产品决策',
      focus: '七厂路线横评、312 指标榜判读、TCO 算账与评测护栏',
      hex: '#D4881A',
      darkHex: '#F3B652',
      pace: '约 2–4 周 · 每日 30 分钟',
      skipNote: '刻意跳过算子源码实现与底层 CUDA 核优化，专注代际能力边界、闭源 API 与私有化 TCO 盈亏平衡及评测集防刷榜。',
      mix: [
        { label: '七厂路线与故事', pct: 42, color: '#D4881A' },
        { label: '312 榜单与 TCO 决策', pct: 36, color: '#139271' },
        { label: '选型情景与面经', pct: 22, color: '#3961DF' }
      ],
      capstone: {
        stage: '第 4 阶段 · 选型决策与成本护栏',
        goal: '能在真实业务流量下给出有硬账支撑的模型选型与评测上线标准',
        items: [
          { title: '决策沙盘：月 5 亿 Token 闭源 vs 自建 TCO', note: '潮汐流量、PII 合规与租卡盈亏平衡测算', href: '#/sandbox/case-tco-500m' },
          { title: '312 台前沿指标排行榜', note: '分闭源 / 开源横评综合智商与代码推理能力', href: '#/benchmarks' },
          { title: '2018–2026 三线演化时间轴', note: '从缩放规律与推理范式判读下一代产品窗口', href: '#/timeline' }
        ]
      }
    }
  ];

  var GALLERY_LABS = [
    { id: 'deepseek',  name: 'DeepSeek',  match: /deepseek/i,            hex: '#3961DF', darkHex: '#7AA4FF', tag: 'MLA · 细粒度 MoE · GRPO',  flagship: 'deepseek-v3',        storyId: '5-01' },
    { id: 'openai',    name: 'OpenAI',    match: /openai|gpt|o[134]/i,   hex: '#139271', darkHex: '#34D399', tag: '缩放定律 · 推理链 o 系列', flagship: 'gpt-4o',             storyId: '1-01' },
    { id: 'qwen',      name: 'Qwen',      match: /qwen|alibaba/i,        hex: '#7048D6', darkHex: '#AE8EFF', tag: '全尺寸开源 · 3:1 混合线性', flagship: 'qwen3-next-80b-a3b', storyId: '6-01' },
    { id: 'meta',      name: 'Meta',      match: /meta|llama/i,          hex: '#0E84A2', darkHex: '#38BDF8', tag: 'GQA 标杆 · 128E MoE',       flagship: 'llama-4-maverick',   storyId: '4-01' },
    { id: 'anthropic', name: 'Anthropic', match: /anthropic|claude/i,    hex: '#D4881A', darkHex: '#F3B652', tag: '宪法对齐 · 代码与 Agent',  flagship: 'claude-3-7-sonnet',  storyId: '2-01' },
    { id: 'google',    name: 'Google',    match: /google|gemini|gemma/i, hex: '#D1453D', darkHex: '#F87171', tag: '原生多模态 · 百万上下文',  flagship: 'gemini-2-5-pro',     storyId: '3-01' },
    { id: 'xai',       name: 'xAI',       match: /xai|grok/i,            hex: '#2B303A', darkHex: '#E0E5EE', tag: '万卡集群 · 实时检索推理',  flagship: 'grok-3',             storyId: '7-01' }
  ];

  var ROLE_OP_PREFS = {
    researcher: ['mla-absorb', 'sdpa-causal', 'rope-1d', 'dpo-grpo-loss', 'moe-topk-router'],
    engineer: ['gqa-kv-cache', 'paged-attention', 'flash-online-softmax', 'radix-prefix-cache', 'sdpa-causal'],
    beginner: ['sdpa-causal', 'rmsnorm-swiglu', 'rope-1d', 'topp-topk-sampling', 'bpe-merge'],
    product: ['topp-topk-sampling', 'bpe-merge', 'sdpa-causal', 'gqa-kv-cache', 'speculative-verify']
  };

  var CLASSIC_QUOTES = [
    {
      text: '以全局自注意力取代循环递归，让长程依赖建模首次在并行硬件上彻底释放。',
      cite: 'Vaswani et al. · NeurIPS 2017'
    },
    {
      text: '语言模型损失随算力、数据与参数呈平滑幂律演化，上限总由最先触顶的瓶颈决定。',
      cite: 'Kaplan et al. · OpenAI 2020'
    },
    {
      text: '在给定算力预算下，参数规模与训练 Token 须等比例扩张，算力最优配比胜过盲目堆参。',
      cite: 'Hoffmann et al. (Chinchilla) · 2022'
    },
    {
      text: 'IO 感知分块归约把注意力留在片上 SRAM 内完成，无需任何近似即可跨越显存墙。',
      cite: 'Dao et al. (FlashAttention) · NeurIPS 2022'
    },
    {
      text: '借虚拟内存分页化解 KV Cache 碎片，把高并发长序列推理吞吐推向硬件带宽极限。',
      cite: 'Kwon et al. (PagedAttention) · SOSP 2023'
    },
    {
      text: '低秩键值联合压缩配合解耦位置编码，让九成 KV 显存归零的同时反超标准 MHA。',
      cite: 'DeepSeek-AI (DeepSeek-V2 / V3) · 2024'
    },
    {
      text: '以 3:1 比例编织门控线性递归与全注意力，使超长上下文兼得线性吞吐与全局检索。',
      cite: 'Qwen Team (Qwen3-Next) · 2025'
    },
    {
      text: '稀疏门控专家将知识容量与单 Token 算力解耦，在百亿激活下调度千亿参数储备。',
      cite: 'Shazeer et al. (Sparse MoE) · ICLR 2017'
    }
  ];

  var CURATED_FLAGSHIPS = [
    {
      key: 'deepseek-v3',
      match: /deepseek[\s-]*v3(?!\.2)/i,
      displayName: 'DeepSeek-V3',
      companyFallback: 'DeepSeek',
      hexFallback: '#3961DF',
      darkHexFallback: '#7AA4FF',
      highlight: 'MLA 低秩压缩',
      totalFallback: '671B',
      activeFallback: '37B',
      kvFallback: '68.6 KiB'
    },
    {
      key: 'qwen3-next-80b-a3b',
      match: /qwen3[\s-]*next/i,
      displayName: 'Qwen3-Next',
      companyFallback: 'Qwen',
      hexFallback: '#7048D6',
      darkHexFallback: '#AE8EFF',
      highlight: '3:1 混合线性',
      totalFallback: '80B',
      activeFallback: '3B',
      kvFallback: '12.0 KiB'
    },
    {
      key: 'llama-4-maverick',
      match: /llama[\s-]*4[\s-]*maverick/i,
      displayName: 'Llama-4 Maverick',
      companyFallback: 'Meta',
      hexFallback: '#0E84A2',
      darkHexFallback: '#38BDF8',
      highlight: '128E 稀疏路由',
      totalFallback: '400B',
      activeFallback: '17B',
      kvFallback: '96.0 KiB'
    },
    {
      key: 'glm-5-744b',
      match: /glm[\s-]*5/i,
      displayName: 'GLM-5',
      companyFallback: 'Zhipu',
      hexFallback: '#0C6E54',
      darkHexFallback: '#34D399',
      highlight: 'DSA 稀疏注意',
      totalFallback: '744B',
      activeFallback: '40B',
      kvFallback: '54.0 KiB'
    }
  ];

  var SANDBOX_FALLBACKS = {
    'case-oom-70b': {
      id: 'case-oom-70b',
      no: '01',
      domain: '推理部署',
      title: '70B 模型上线高并发 OOM 抢救',
      brief: '线上 4×80G 集群突发 CUDA OOM 与队列雪崩，需通过诊断命令取证并手算 KV 显存边界。',
      telemetryLine: '70B · 32K · 4×80G · CUDA OOM',
      estMins: 8
    },
    'case-tco-500m': {
      id: 'case-tco-500m',
      no: '04',
      domain: '成本与选型',
      title: '月 5 亿 Token：闭源 API vs 私有化 TCO 决断',
      brief: '工作日潮汐流量与 PII 合规压力并存，核算租卡利用率、运维人力与盈亏平衡点。',
      telemetryLine: '500M tok/月 · ¥19,800 · 潮汐流量',
      estMins: 10
    },
    'case-grpo-collapse': {
      id: 'case-grpo-collapse',
      no: '06',
      domain: '后训练排障',
      title: '千亿 MoE / GRPO 后训练熵坍塌排障',
      brief: '235B MoE RLVR 跑到 380 步奖励虚高但盲测暴跌，策略熵跌穿 0.06 且爆发梯度尖峰。',
      telemetryLine: '235B MoE · G=16 · grad_norm 84.6',
      estMins: 10
    }
  };

  var DESK_QUEUE_STORAGE_KEY = 'sqx_native_desk_queue_v1';
  var LOCAL_ROLE_FALLBACK_KEY = 'sqx_native_role_v1';

  /* -------------------- Escaping & Zero Raw TeX Sanitizer -------------------- */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeText(raw) {
    var s = String(raw == null ? '' : raw);
    if (!s) return '';
    s = s
      .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
      .replace(/\$([^$\n]*?(?:\\[A-Za-z]+|[_^]\{|[=+\-×·≤≥≈→])[^$\n]*?)\$/g, '$1')
      .replace(/\\(?:text|mathrm|operatorname|mathbf|mathit|mathcal|mathbb)\{([^{}]*)\}/g, '$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\sum\b/g, 'Σ')
      .replace(/\\prod\b/g, 'Π')
      .replace(/\\cdot\b/g, '·')
      .replace(/\\times\b/g, '×')
      .replace(/\\leq?\b/g, '≤')
      .replace(/\\geq?\b/g, '≥')
      .replace(/\\approx\b/g, '≈')
      .replace(/\\infty\b/g, '∞')
      .replace(/\\top\b/g, 'ᵀ')
      .replace(/\\(?:rightarrow|to)\b/g, '→');
    return s;
  }

  function renderCleanInline(raw) {
    var clean = sanitizeText(raw).trim();
    if (!clean) return '';
    clean = clean
      .replace(/cᴷV/g, 'c^{KV}')
      .replace(/([A-Za-zα-ωΑ-Ω\)\]])\^([A-Z]{2,5}|nope|rope|post|pre|res|GSPO)\b/g, '$1^{$2}')
      .replace(/(^|[^A-Za-z0-9_])(KV|AI|BW|HBM|TPOT|TTFT|FLOPs|Bytes|Cost|FFN)_([A-Za-z0-9]+)(?![A-Za-z0-9_])/g, function (m, lead, pfx, sub) {
        if (pfx === 'KV' && (sub === 'Cache' || sub === 'Memory')) return m;
        return lead + pfx + '_{' + sub + '}';
      });
    var html = '';
    if (root.SQX_MATH && typeof root.SQX_MATH.renderInline === 'function') {
      try {
        html = root.SQX_MATH.renderInline(clean);
      } catch (_) {
        html = esc(clean);
      }
    } else {
      html = esc(clean);
    }
    html = html
      .replace(/_\{([^{}]+)\}/g, '<sub class="sqx-msub">$1</sub>')
      .replace(/\^\{([^{}]+)\}/g, '<sup class="sqx-msup">$1</sup>');
    return html;
  }

  function haptic(name) {
    try {
      var h = root.SQX_HAPTICS;
      if (!h) return;
      if (typeof h.playStringPluck === 'function') {
        if (name === 'commitOk' || name === 'know') { h.playStringPluck('know'); return; }
        if (name === 'pluck' || name === 'reveal') { h.playStringPluck('reveal'); return; }
        if (name === 'tick') { h.playStringPluck('tap'); return; }
      }
      if (typeof h[name] === 'function') {
        h[name]();
      }
    } catch (_) {}
  }

  function isDarkTheme() {
    try {
      if (document.documentElement) {
        var dt = document.documentElement.dataset ? document.documentElement.dataset.theme : '';
        if (dt === 'dark' || dt === 'light') return dt === 'dark';
        var attr = document.documentElement.getAttribute && document.documentElement.getAttribute('data-theme');
        if (attr === 'dark' || attr === 'light') return attr === 'dark';
      }
      if (root.SQX_THEME && typeof root.SQX_THEME.getTheme === 'function') {
        return root.SQX_THEME.getTheme() === 'dark';
      }
      return false;
    } catch (_) {
      return false;
    }
  }

  function getGreetingPrefix() {
    var h = new Date().getHours();
    if (h < 6) return '夜深好';
    if (h < 11) return '早安';
    if (h < 14) return '中午好';
    if (h < 18) return '下午好';
    return '晚上好';
  }

  function formatDateLine() {
    try {
      var d = new Date();
      var wk = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()] || '';
      return d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0') + ' · ' + wk;
    } catch (_) {
      return '';
    }
  }

  function formatRelativeTime(ts) {
    var n = Number(ts || 0);
    if (!Number.isFinite(n) || n <= 0) return '本地安全保存';
    if (n < 1e12) n = n * 1000;
    var diffSec = Math.max(0, Math.floor((Date.now() - n) / 1000));
    if (diffSec < 45) return '刚刚同步';
    if (diffSec < 3600) return Math.floor(diffSec / 60) + ' 分钟前';
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + ' 小时前';
    return Math.floor(diffSec / 86400) + ' 天前';
  }

  function getRoleInfo(roleId) {
    for (var i = 0; i < ROLE_META.length; i++) {
      if (ROLE_META[i].id === roleId) return ROLE_META[i];
    }
    return ROLE_META[0];
  }

  /* -------------------- Safe Data & State Readers -------------------- */

  function getDataApi() {
    return root.SQX_NATIVE_DATA || null;
  }

  function getCurrentRole() {
    var d = getDataApi();
    if (d && typeof d.getUserRole === 'function') {
      try {
        var r = d.getUserRole();
        if (r) return String(r);
      } catch (_) {}
    }
    try {
      var saved = root.localStorage && (
        root.localStorage.getItem(LOCAL_ROLE_FALLBACK_KEY) ||
        root.localStorage.getItem('sqx_role_track')
      );
      if (saved) return String(saved);
    } catch (_) {}
    return 'researcher';
  }

  function setCurrentRole(roleId) {
    var d = getDataApi();
    if (d && typeof d.setUserRole === 'function') {
      try {
        return d.setUserRole(roleId);
      } catch (_) {}
    }
    try {
      if (root.localStorage) {
        root.localStorage.setItem(LOCAL_ROLE_FALLBACK_KEY, roleId);
        root.localStorage.setItem('sqx_role_track', roleId);
      }
    } catch (_) {}
    try {
      if (typeof root.dispatchEvent === 'function' && typeof root.CustomEvent === 'function') {
        root.dispatchEvent(new root.CustomEvent('sqx-native-role', { detail: { role: roleId } }));
      }
    } catch (_) {}
    return roleId;
  }

  function getDailyData() {
    var d = getDataApi();
    if (d && typeof d.getDailyGoals === 'function') {
      try {
        var g = d.getDailyGoals();
        if (g && typeof g === 'object') return g;
      } catch (_) {}
    }
    var prog = (d && typeof d.getProgress === 'function') ? d.getProgress() : { masteredIds: [], streakDays: 0, todayDone: 0 };
    var qProg = (d && typeof d.getQuizProgress === 'function') ? d.getQuizProgress() : { todayQuizCount: 0, masteredQuizIds: [] };
    var quizDone = Number(qProg.todayQuizCount || 0);
    var cardDone = Number(prog.todayDone || 0);
    var studyMins = Math.round(quizDone * 1.5 + cardDone * 1.0);
    var xp = (qProg.masteredQuizIds ? qProg.masteredQuizIds.length : 0) * 15 +
      (prog.masteredIds ? prog.masteredIds.length : 0) * 10;
    var history7d = [];
    var wd = ['日', '一', '二', '三', '四', '五', '六'];
    for (var i = -6; i <= 0; i++) {
      var dt = new Date(Date.now() + i * 86400000);
      var cnt = i === 0 ? (quizDone + cardDone) : 0;
      history7d.push({
        date: dt.toISOString().slice(0, 10),
        label: i === 0 ? '今日' : wd[dt.getDay()],
        count: cnt,
        level: cnt <= 0 ? 0 : cnt <= 3 ? 1 : cnt <= 8 ? 2 : 3,
        isToday: i === 0
      });
    }
    return {
      quizDone: quizDone,
      quizTarget: 10,
      cardDone: cardDone,
      cardTarget: 10,
      studyMins: studyMins,
      studyTarget: 20,
      streakDays: Number(prog.streakDays || 0),
      xp: xp,
      tierLevel: Math.max(1, 1 + Math.floor(xp / 200)),
      history7d: history7d
    };
  }

  function hasAnyPracticeProgress(daily, mastered, cloud) {
    var d = getDataApi();
    var totalXp = Math.max(Number((daily && daily.xp) || 0), Number((cloud && cloud.xp) || 0));
    if (totalXp > 0) return true;
    if (daily && ((daily.quizDone || 0) > 0 || (daily.cardDone || 0) > 0)) return true;
    if (mastered && Object.keys(mastered).length > 0) return true;
    if (d && typeof d.getQuizProgress === 'function') {
      try {
        var qp = d.getQuizProgress();
        if (qp) {
          if (Array.isArray(qp.masteredQuizIds) && qp.masteredQuizIds.length > 0) return true;
          if (qp.answered && Object.keys(qp.answered).length > 0) return true;
        }
      } catch (_) {}
    }
    if (d && typeof d.getRoadmapProgress === 'function') {
      try {
        var rp = d.getRoadmapProgress();
        if (rp && ((Array.isArray(rp.checkedIds) && rp.checkedIds.length > 0) || (rp.count || 0) > 0)) return true;
      } catch (_) {}
    }
    return false;
  }

  function getRadarData(hasProgress) {
    if (!hasProgress) {
      return { arch: 0, operators: 0, systems: 0, training: 0 };
    }
    var d = getDataApi();
    if (d && typeof d.getMasteryRadar === 'function') {
      try {
        var r = d.getMasteryRadar();
        if (r && typeof r === 'object') return r;
      } catch (_) {}
    }
    return { arch: 0, operators: 0, systems: 0, training: 0 };
  }

  function getCloudSnapshot() {
    var cloud = root.SQX_CLOUD;
    var raw = null;
    if (cloud) {
      try {
        if (typeof cloud.getState === 'function') raw = cloud.getState();
        else if (cloud.state && typeof cloud.state === 'object') raw = cloud.state;
      } catch (_) {}
    }
    raw = raw || {};
    var user = raw.user && typeof raw.user === 'object' ? raw.user : null;
    var loggedIn = Boolean(raw.loggedIn || raw.authenticated || (user && (user.email || user.id || user.nickname || user.display_name)));
    var name = user
      ? String(user.display_name || user.nickname || user.name || (user.email ? user.email.split('@')[0] : '研究员'))
      : '';
    var email = user ? String(user.email || '') : '';
    var tierLabel = '';
    if (user) {
      if (user.is_pro || (user.membership && (user.membership.is_member || user.membership.is_lifetime))) {
        tierLabel = (user.membership && user.membership.tier_label) || (user.tier === 'lifetime' ? '终身会员' : 'Pro 会员');
      } else if (user.tier_label) {
        tierLabel = String(user.tier_label);
      } else {
        tierLabel = '云同步';
      }
    }
    return {
      available: Boolean(cloud),
      loggedIn: loggedIn,
      syncing: Boolean(raw.syncing),
      lastSyncAt: Number(raw.lastSyncAt || 0),
      error: raw.error ? String(raw.error) : '',
      user: user,
      name: name,
      email: email,
      tierLabel: tierLabel,
      xp: user && Number.isFinite(Number(user.xp)) ? Number(user.xp) : 0
    };
  }

  function getDeskQueueItems() {
    var dq = root.SQX_DESK_QUEUE;
    if (dq) {
      try {
        if (typeof dq.list === 'function') {
          var arr = dq.list();
          if (Array.isArray(arr)) return arr;
        }
        if (typeof dq.getAll === 'function') {
          var arr2 = dq.getAll();
          if (Array.isArray(arr2)) return arr2;
        }
        if (Array.isArray(dq.items)) return dq.items;
      } catch (_) {}
    }
    try {
      var raw = root.localStorage && root.localStorage.getItem(DESK_QUEUE_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function removeDeskQueueItem(id) {
    if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.remove === 'function') {
      try {
        root.SQX_DESK_QUEUE.remove(id);
        return;
      } catch (_) {}
    }
    try {
      if (root.localStorage) {
        var next = getDeskQueueItems().filter(function (it) { return it && String(it.id) !== String(id); });
        root.localStorage.setItem(DESK_QUEUE_STORAGE_KEY, JSON.stringify(next));
      }
    } catch (_) {}
  }

  function clearDeskQueueAll() {
    if (root.SQX_DESK_QUEUE && typeof root.SQX_DESK_QUEUE.clear === 'function') {
      try {
        root.SQX_DESK_QUEUE.clear();
        return;
      } catch (_) {}
    }
    try {
      if (root.localStorage) root.localStorage.setItem(DESK_QUEUE_STORAGE_KEY, '[]');
    } catch (_) {}
  }

  /* -------------------- 3+7 Silk-String Micro-Icons & SVG Fallbacks -------------------- */

  function renderSilkStringsMicroIcon() {
    return '<svg class="sqx-ov-silk-micro" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
      '<line x1="3" y1="2.6" x2="3" y2="13.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>' +
      '<line x1="5.5" y1="4.2" x2="5.5" y2="11.8" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" opacity="0.34"/>' +
      '<line x1="8" y1="1.8" x2="8" y2="14.2" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>' +
      '<line x1="10.5" y1="4.2" x2="10.5" y2="11.8" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" opacity="0.34"/>' +
      '<line x1="13" y1="3" x2="13" y2="13" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>' +
      '<circle cx="8" cy="5.8" r="1.45" fill="currentColor"/>' +
    '</svg>';
  }

  function renderGallerySilkEmblem() {
    return '<svg class="sqx-gal-silk-svg" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">' +
      '<line x1="3.2" y1="3" x2="3.2" y2="15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '<line x1="5.15" y1="4.8" x2="5.15" y2="13.2" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" opacity="0.30"/>' +
      '<line x1="7.05" y1="3.9" x2="7.05" y2="14.1" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" opacity="0.34"/>' +
      '<line x1="9" y1="2" x2="9" y2="16" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/>' +
      '<line x1="10.95" y1="3.9" x2="10.95" y2="14.1" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" opacity="0.34"/>' +
      '<line x1="12.85" y1="4.8" x2="12.85" y2="13.2" stroke="currentColor" stroke-width="0.75" stroke-linecap="round" opacity="0.30"/>' +
      '<line x1="14.8" y1="3.4" x2="14.8" y2="14.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '<circle cx="9" cy="6.4" r="1.5" fill="var(--n-accent, #0071e3)"/>' +
      '<circle cx="14.8" cy="11.2" r="1.1" fill="var(--n-accent, #0071e3)" opacity="0.72"/>' +
    '</svg>';
  }

  function renderSilkStringBannerSafe(tierLevel, roleId, dark) {
    var viz = root.SQX_VIZ;
    if (viz && typeof viz.renderSilkStringBanner === 'function') {
      try {
        var res = viz.renderSilkStringBanner({
          tier: tierLevel,
          role: roleId,
          theme: dark ? 'dark' : 'light',
          width: 1040,
          height: 144
        });
        if (typeof res === 'string' && res.trim()) return res;
        if (res && res.outerHTML) return res.outerHTML;
      } catch (_) {}
    }
    var roles = ['researcher', 'engineer', 'beginner', 'product'];
    var activeIdx = Math.max(0, roles.indexOf(roleId));
    var colors = dark
      ? ['#7AA4FF', '#3ED1A4', '#E2BC72', '#A588FF']
      : ['#3961DF', '#139271', '#B68632', '#7048D6'];
    var dimStroke = dark ? 'rgba(234,230,222,0.22)' : 'rgba(28,25,23,0.18)';
    var ys = [24, 56, 88, 120];
    var paths = ys.map(function (y, idx) {
      var lit = idx === activeIdx;
      return '<path d="M -20 ' + y + ' C 290 ' + (y + (idx % 2 ? 13 : -13)) + ', 680 ' + (y + (idx % 2 ? -11 : 11)) + ', 1060 ' + y + '"' +
        ' stroke="' + (lit ? colors[idx] : dimStroke) + '" stroke-width="' + (lit ? '2.0' : '1.0') + '" opacity="' + (lit ? '0.88' : '0.45') + '"/>';
    }).join('');
    return '<svg class="sqx-ov-silk-svg" data-active-role="' + esc(roleId) + '" data-theme="' + (dark ? 'dark' : 'light') + '" viewBox="0 0 1040 144" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">' +
      '<g fill="none" stroke-linecap="round">' + paths + '</g>' +
    '</svg>';
  }

  function renderFallbackRings(daily) {
    var p1 = Math.min(1, Math.max(0, (daily.quizDone || 0) / Math.max(1, daily.quizTarget || 10)));
    var p2 = Math.min(1, Math.max(0, (daily.cardDone || 0) / Math.max(1, daily.cardTarget || 10)));
    var p3 = Math.min(1, Math.max(0, (daily.studyMins || 0) / Math.max(1, daily.studyTarget || 20)));
    var pct = Math.round(((p1 + p2 + p3) / 3) * 100);
    var specs = [
      { r: 49, p: p1, c: 'var(--n-accent, #0071e3)', t: 'rgba(0,113,227,0.13)' },
      { r: 37.5, p: p2, c: 'var(--n-green, #0c6e54)', t: 'rgba(12,110,84,0.13)' },
      { r: 26, p: p3, c: 'var(--n-amber, #b45309)', t: 'rgba(180,83,9,0.14)' }
    ];
    var arcs = '';
    for (var i = 0; i < specs.length; i++) {
      var sp = specs[i];
      var circ = 2 * Math.PI * sp.r;
      var vis = sp.p > 0 ? Math.max(0.04, sp.p) : 0;
      arcs += '<circle cx="60" cy="60" r="' + sp.r + '" fill="none" stroke="' + sp.t + '" stroke-width="9"/>' +
        '<circle cx="60" cy="60" r="' + sp.r + '" fill="none" stroke="' + sp.c + '" stroke-width="9" stroke-linecap="round"' +
        ' stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + (circ * (1 - vis)).toFixed(1) + '"' +
        ' stroke-opacity="' + (sp.p > 0 ? '1' : '0') + '" transform="rotate(-90 60 60)"/>';
    }
    return '<svg viewBox="0 0 120 120" width="112" height="112" role="img" aria-label="今日学习三环">' +
      arcs +
      '<text x="60" y="58" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="var(--n-ink-1)">' + pct + '%</text>' +
      '<text x="60" y="72" text-anchor="middle" dominant-baseline="central" font-size="7.5" fill="var(--n-ink-3)">今日进度</text>' +
      '</svg>';
  }

  function renderFallbackRadar(radar) {
    var vals = [
      { label: '架构', v: Number(radar.arch || 0), dx: 0, dy: -1 },
      { label: '算子', v: Number(radar.operators || 0), dx: 1, dy: 0 },
      { label: '推理', v: Number(radar.systems || 0), dx: 0, dy: 1 },
      { label: '训练', v: Number(radar.training || 0), dx: -1, dy: 0 }
    ];
    var cx = 110;
    var cy = 110;
    var R = 56;
    var pts = vals.map(function (it) {
      var clamped = Math.min(100, Math.max(0, it.v));
      var r = clamped > 0 ? Math.max(6, (clamped / 100) * R) : 4;
      return (cx + it.dx * r).toFixed(1) + ',' + (cy + it.dy * r).toFixed(1);
    }).join(' ');
    var outer = vals.map(function (it) { return (cx + it.dx * R) + ',' + (cy + it.dy * R); }).join(' ');
    var mid = vals.map(function (it) { return (cx + it.dx * (R * 0.5)) + ',' + (cy + it.dy * (R * 0.5)); }).join(' ');
    return '<svg viewBox="0 0 220 220" width="148" height="148" role="img" aria-label="四维能力雷达">' +
      '<polygon points="' + outer + '" fill="none" stroke="var(--n-hairline-strong)" stroke-width="1"/>' +
      '<polygon points="' + mid + '" fill="none" stroke="var(--n-hairline)" stroke-width="0.9"/>' +
      '<polygon points="' + pts + '" fill="var(--n-accent-soft)" stroke="var(--n-accent)" stroke-width="2"/>' +
      '<text x="110" y="26" text-anchor="middle" font-size="11" font-weight="600" fill="var(--n-ink-2)">架构 ' + Math.round(vals[0].v) + '%</text>' +
      '<text x="174" y="114" text-anchor="start" font-size="11" font-weight="600" fill="var(--n-ink-2)">算子 ' + Math.round(vals[1].v) + '%</text>' +
      '<text x="110" y="196" text-anchor="middle" font-size="11" font-weight="600" fill="var(--n-ink-2)">推理 ' + Math.round(vals[2].v) + '%</text>' +
      '<text x="46" y="114" text-anchor="end" font-size="11" font-weight="600" fill="var(--n-ink-2)">训练 ' + Math.round(vals[3].v) + '%</text>' +
      '</svg>';
  }

  function renderFallbackHeatmap(history7d) {
    var list = Array.isArray(history7d) ? history7d.slice(-7) : [];
    var cells = '';
    for (var i = 0; i < list.length; i++) {
      var item = list[i] || {};
      var lvl = Math.max(0, Math.min(3, Number(item.level || 0)));
      var isToday = i === list.length - 1 || Boolean(item.isToday);
      cells += '<div class="sqx-ov-heat-cell' + (isToday ? ' is-today' : '') + '" title="' + esc((item.date || item.label || '') + ' · ' + (item.count || 0) + ' 项') + '">' +
        '<div class="sqx-ov-heat-tile lvl-' + lvl + '"></div>' +
        '<span class="sqx-ov-heat-day">' + esc(item.label || '') + '</span>' +
        '</div>';
    }
    return '<div class="sqx-ov-heat-row">' + cells + '</div>';
  }

  function renderVizSafe(fnName, arg1, arg2, fallbackHtml) {
    var viz = root.SQX_VIZ;
    if (viz && typeof viz[fnName] === 'function') {
      try {
        var res = arg2 !== undefined ? viz[fnName](arg1, arg2) : viz[fnName](arg1);
        if (typeof res === 'string' && res.trim()) return res;
        if (res && res.outerHTML) return res.outerHTML;
      } catch (_) {}
    }
    return fallbackHtml;
  }

  /* -------------------- Engineering Artifact Extractors -------------------- */

  function extractOperatorSignature(op) {
    if (!op) return 'def sdpa_causal(q, k, v):';
    var src = String(op.starterCode || '');
    var m = src.match(/def\s+([A-Za-z_]\w*)\s*\(([\s\S]*?)\)\s*(?:->\s*([^:\n]+))?:/);
    if (m) {
      var fnName = m[1];
      var params = m[2]
        .split(',')
        .map(function (p) {
          return p.split(':')[0].split('=')[0].trim();
        })
        .filter(Boolean);
      var shownParams = params.length > 5 ? params.slice(0, 4).concat(['...']) : params;
      return 'def ' + fnName + '(' + shownParams.join(', ') + ')';
    }
    return 'def ' + String(op.slug || 'kernel').replace(/-/g, '_') + '(x):';
  }

  function extractOperatorReturnShape(op) {
    if (!op || !Array.isArray(op.tensorContract)) return '';
    for (var i = 0; i < op.tensorContract.length; i++) {
      var c = op.tensorContract[i];
      if (c && typeof c === 'object' && String(c.name || '').toLowerCase() === 'return' && c.shape) {
        return String(c.shape);
      }
    }
    return '';
  }

  function extractInterviewTrapPreview(iv) {
    if (!iv) {
      return { label: '盲测考察焦点', text: '推导低秩潜在投影与解耦 RoPE 如何协同压缩单 Token KV Cache' };
    }
    if (Array.isArray(iv.pitfalls) && iv.pitfalls.length && iv.pitfalls[0]) {
      return { label: '高频失分陷阱', text: String(iv.pitfalls[0]) };
    }
    if (Array.isArray(iv.rubricPoints) && iv.rubricPoints.length && iv.rubricPoints[0]) {
      return { label: '面试官核心采分点', text: String(iv.rubricPoints[0]) };
    }
    return {
      label: '盲测场景切入',
      text: String(iv.blindPrompt || '遮挡参考答案限时三分钟结构化口述，对照四维采分点自评')
    };
  }

  function extractSandboxTelemetryLine(sb, fallbackLine) {
    if (sb && Array.isArray(sb.telemetry) && sb.telemetry.length) {
      var parts = [];
      for (var i = 0; i < Math.min(3, sb.telemetry.length); i++) {
        var t = sb.telemetry[i];
        if (t && t.v) parts.push(String(t.v));
      }
      if (parts.length) return parts.join(' · ');
    }
    return fallbackLine || '70B · 32K · 4×80G · CUDA OOM';
  }

  function pickCuratedFlagships() {
    var d = getDataApi();
    var allModels = (d && typeof d.getModels === 'function') ? (d.getModels() || []) : [];
    return CURATED_FLAGSHIPS.map(function (spec) {
      var hit = null;
      for (var i = 0; i < allModels.length; i++) {
        if (allModels[i] && allModels[i].key === spec.key) {
          hit = allModels[i];
          break;
        }
      }
      if (!hit) {
        for (var j = 0; j < allModels.length; j++) {
          var m = allModels[j];
          if (m && (spec.match.test(String(m.name || '')) || spec.match.test(String(m.key || '')))) {
            hit = m;
            break;
          }
        }
      }
      var dateStr = hit && hit.date ? String(hit.date).slice(0, 7) : '';
      return {
        key: hit ? hit.key : spec.key,
        name: spec.displayName,
        company: (hit && hit.company) || spec.companyFallback,
        hex: (hit && hit.companyHex) || spec.hexFallback,
        darkHex: spec.darkHexFallback || (hit && hit.companyHex) || spec.hexFallback,
        date: dateStr,
        total: (hit && hit.total) || spec.totalFallback,
        active: (hit && hit.active) || spec.activeFallback,
        kv: (hit && hit.kv) || spec.kvFallback,
        highlight: spec.highlight
      };
    });
  }

  /* -------------------- Recommendations & Progress Calculations -------------------- */

  function collectMasteredSets() {
    var d = getDataApi();
    var prog = (d && typeof d.getProgress === 'function') ? d.getProgress() : { masteredIds: [], reviewIds: [] };
    var mastered = Object.create(null);
    var list = Array.isArray(prog.masteredIds) ? prog.masteredIds : [];
    for (var i = 0; i < list.length; i++) {
      var rawId = String(list[i]);
      mastered[rawId] = true;
      if (rawId.indexOf('op-') === 0) mastered['operator:' + rawId.slice(3)] = true;
    }

    try {
      if (root.localStorage) {
        var ar = JSON.parse(root.localStorage.getItem('sqx_arena_solved') || 'null');
        if (Array.isArray(ar)) {
          for (var a = 0; a < ar.length; a++) mastered['operator:' + String(ar[a])] = true;
        } else if (ar && typeof ar === 'object') {
          Object.keys(ar).forEach(function (k) { if (ar[k]) mastered['operator:' + k] = true; });
        }
        var iv = JSON.parse(root.localStorage.getItem('sqx_interview_progress') || 'null');
        if (iv && typeof iv === 'object') {
          Object.keys(iv).forEach(function (k) { if (iv[k]) mastered['interview:' + k] = true; });
        }
        var sr = JSON.parse(root.localStorage.getItem('sqx_native_stories_read_v1') || 'null');
        if (Array.isArray(sr)) {
          for (var s = 0; s < sr.length; s++) mastered['story:' + String(sr[s])] = true;
        }
      }
    } catch (_) {}
    return mastered;
  }

  function pickRecommendations(roleId, mastered) {
    var d = getDataApi();
    var ops = (d && typeof d.getOperators === 'function') ? d.getOperators() : [];
    var interviews = (d && typeof d.getInterviews === 'function') ? d.getInterviews() : [];
    var sandboxes = (d && typeof d.getCaseSandboxes === 'function') ? d.getCaseSandboxes() : [];

    // 1. Next unsolved operator (prefer role priority list)
    var prefSlugs = ROLE_OP_PREFS[roleId] || ROLE_OP_PREFS.researcher;
    var pickedOp = null;
    for (var pi = 0; pi < prefSlugs.length && !pickedOp; pi++) {
      for (var oi = 0; oi < ops.length; oi++) {
        if (ops[oi].slug === prefSlugs[pi] && !mastered['operator:' + ops[oi].slug]) {
          pickedOp = ops[oi];
          break;
        }
      }
    }
    if (!pickedOp) {
      for (var oj = 0; oj < ops.length; oj++) {
        if (!mastered['operator:' + ops[oj].slug]) {
          pickedOp = ops[oj];
          break;
        }
      }
    }
    if (!pickedOp && ops.length) pickedOp = ops[0];

    // 2. Next unmastered interview (role-aware)
    var pickedIv = null;
    for (var ii = 0; ii < interviews.length; ii++) {
      var iv = interviews[ii];
      var isDone = Boolean(mastered['interview:' + iv.id] || mastered[iv.id]);
      if (isDone) continue;
      if (Array.isArray(iv.roles) && iv.roles.indexOf(roleId) !== -1) {
        pickedIv = iv;
        break;
      }
    }
    if (!pickedIv) {
      for (var ij = 0; ij < interviews.length; ij++) {
        var iv2 = interviews[ij];
        if (!mastered['interview:' + iv2.id] && !mastered[iv2.id]) {
          pickedIv = iv2;
          break;
        }
      }
    }
    if (!pickedIv && interviews.length) pickedIv = interviews[0];
    if (!pickedIv) {
      pickedIv = {
        id: '',
        domainShort: '核心架构',
        title: 'MLA 与 GQA 的 KV 显存本质差异',
        blindPrompt: '遮挡参考答案限时三分钟结构化口述，对照四维采分点自评',
        freq: 5
      };
    }

    // 3. Production Troubleshooting Sandbox (role-aware with authentic lazy-load fallback)
    var preferredSandboxId = roleId === 'product' ? 'case-tco-500m' : 'case-oom-70b';
    var pickedSandbox = null;
    if (sandboxes.length) {
      var preferredHit = sandboxes.find(function (x) { return x && x.id === preferredSandboxId && !mastered['sandbox:' + x.id]; });
      var firstUnmastered = sandboxes.find(function (x) { return x && !mastered['sandbox:' + x.id]; });
      var sb = preferredHit || firstUnmastered || sandboxes[0];
      var fbMeta = SANDBOX_FALLBACKS[sb.id] || SANDBOX_FALLBACKS['case-oom-70b'];
      pickedSandbox = {
        kind: 'sandbox',
        id: sb.id,
        no: String(sb.no || fbMeta.no || '01'),
        kicker: '生产排障',
        tag: sb.domain || fbMeta.domain || '推理部署',
        title: sb.title || fbMeta.title,
        desc: sb.brief || sb.subtitle || fbMeta.brief,
        telemetryLine: extractSandboxTelemetryLine(sb, fbMeta.telemetryLine),
        estMins: Number(sb.estMins || fbMeta.estMins || 8),
        cta: '进入排障推演 →'
      };
    } else {
      var fb = SANDBOX_FALLBACKS[preferredSandboxId] || SANDBOX_FALLBACKS['case-oom-70b'];
      pickedSandbox = {
        kind: 'sandbox',
        id: fb.id,
        no: fb.no,
        kicker: '生产排障',
        tag: fb.domain,
        title: fb.title,
        desc: fb.brief,
        telemetryLine: fb.telemetryLine,
        estMins: fb.estMins,
        cta: '进入排障推演 →'
      };
    }

    // Primary Focus CTA (role-aware decisive first step)
    var primaryFocus = null;
    if ((roleId === 'product' || roleId === 'beginner') && pickedIv && pickedIv.id) {
      primaryFocus = {
        kind: 'interview',
        action: 'open-iv',
        id: pickedIv.id,
        badge: '大厂面经 · ' + (pickedIv.domainShort || '高频盲测'),
        title: pickedIv.title,
        estMins: 8,
        meta: '遮挡参考答案限时口述 · 四维采分点自评'
      };
    } else if (pickedOp) {
      primaryFocus = {
        kind: 'operator',
        action: 'open-op',
        slug: pickedOp.slug,
        badge: '手撕算子 · #' + String(pickedOp.no || 1).padStart(2, '0'),
        title: pickedOp.title,
        estMins: Number(pickedOp.estMins || 15),
        meta: extractOperatorSignature(pickedOp)
      };
    } else if (pickedIv) {
      primaryFocus = {
        kind: 'interview',
        action: 'open-iv',
        id: pickedIv.id,
        badge: '大厂面经',
        title: pickedIv.title,
        estMins: 8,
        meta: '结构化口述与追问演练'
      };
    }

    return {
      op: pickedOp,
      iv: pickedIv,
      sandbox: pickedSandbox,
      focus: primaryFocus
    };
  }

  function computeLibraryMetrics(mastered) {
    var d = getDataApi();
    var ops = (d && typeof d.getOperators === 'function') ? d.getOperators() : [];
    var ivs = (d && typeof d.getInterviews === 'function') ? d.getInterviews() : [];
    var models = (d && typeof d.getModels === 'function') ? d.getModels() : [];
    var deepMods = (d && typeof d.getDeepModules === 'function') ? d.getDeepModules() : [];
    var sandboxes = (d && typeof d.getCaseSandboxes === 'function') ? d.getCaseSandboxes() : [];
    var stories = (d && typeof d.getStories === 'function')
      ? d.getStories()
      : ((root.SQX_DATA && Array.isArray(root.SQX_DATA.STORIES)) ? root.SQX_DATA.STORIES : []);

    var rmProg = (d && typeof d.getRoadmapProgress === 'function')
      ? d.getRoadmapProgress()
      : { checkedIds: [], count: 0 };

    var roleNodeTotal = 125;
    var roleCheckedCount = 0;
    var roleCheckedMap = Object.create(null);
    for (var rc = 0; rc < (rmProg.checkedIds || []).length; rc++) {
      roleCheckedMap[rmProg.checkedIds[rc]] = true;
    }
    if (d && typeof d.getRoadmaps === 'function') {
      var roleIds = ['researcher', 'engineer', 'beginner', 'product'];
      var sumNodes = 0;
      for (var ri = 0; ri < roleIds.length; ri++) {
        var tr = d.getRoadmaps(roleIds[ri]);
        if (tr && Array.isArray(tr.stages)) {
          for (var st = 0; st < tr.stages.length; st++) {
            var nds = tr.stages[st].nodes || [];
            sumNodes += nds.length;
            for (var ni = 0; ni < nds.length; ni++) {
              if (roleCheckedMap[nds[ni].id]) roleCheckedCount++;
            }
          }
        }
      }
      if (sumNodes > 0) roleNodeTotal = sumNodes;
    } else {
      roleCheckedCount = rmProg.count || 0;
    }

    function countMatches(arr, prefixFn) {
      var c = 0;
      for (var i = 0; i < arr.length; i++) {
        var k = prefixFn(arr[i]);
        if (mastered[k]) c++;
      }
      return c;
    }

    var opDone = countMatches(ops, function (x) { return 'operator:' + x.slug; });
    var ivDone = countMatches(ivs, function (x) { return 'interview:' + x.id; });
    var modDone = countMatches(models, function (x) { return 'model:' + x.key; });
    var deepDone = countMatches(deepMods, function (x) { return 'deep:' + x.id; });
    var sbDone = countMatches(sandboxes, function (x) { return 'sandbox:' + x.id; });
    var storyDone = countMatches(stories, function (x) { return 'story:' + x.id; });

    var qProg = (d && typeof d.getQuizProgress === 'function') ? d.getQuizProgress() : { masteredQuizIds: [] };
    var mq = Array.isArray(qProg.masteredQuizIds) ? qProg.masteredQuizIds : [];
    if (deepDone === 0 && mq.length) {
      var deepHit = Object.create(null);
      for (var q1 = 0; q1 < mq.length; q1++) {
        if (mq[q1].indexOf('deep:') === 0) deepHit[mq[q1].split('-')[0]] = true;
      }
      deepDone = Math.min(deepMods.length || 5, Object.keys(deepHit).length);
    }
    if (sbDone === 0 && mq.length) {
      var sbHit = Object.create(null);
      for (var q2 = 0; q2 < mq.length; q2++) {
        if (mq[q2].indexOf('sandbox:') === 0) sbHit[mq[q2].replace(/-s\d+$/, '')] = true;
      }
      sbDone = Math.min(sandboxes.length || 6, Object.keys(sbHit).length);
    }

    var totals = null;
    if (d && typeof d.getDatasetTotals === 'function') {
      try {
        totals = d.getDatasetTotals();
      } catch (_) {
        totals = null;
      }
    }
    totals = totals && typeof totals === 'object' ? totals : {};

    return [
      { id: 'arena', label: '算子手撕', done: opDone, total: ops.length || Number(totals.operators) || 18, action: 'arena' },
      { id: 'interviews', label: '大厂面经', done: ivDone, total: Math.max(ivs.length, Number(totals.interviews) || 0) || 59, action: 'flashcards' },
      { id: 'models', label: '模型知识库', done: modDone, total: models.length || Number(totals.models) || 154, action: 'workbench-models' },
      { id: 'deep', label: '深度专题', done: deepDone, total: deepMods.length || Number(totals.deepModules || totals.modules || totals.deep) || 5, action: 'workbench-deep' },
      { id: 'sandboxes', label: '排障沙盘', done: sbDone, total: sandboxes.length || Number(totals.sandboxes || totals.caseSandboxes) || 6, action: 'workbench-sandboxes' },
      { id: 'stories', label: '研发故事', done: storyDone, total: stories.length || Number(totals.stories) || 49, action: 'library-stories' },
      { id: 'roadmap', label: '路线节点', done: roleCheckedCount, total: roleNodeTotal || Number(totals.roadmapNodes || totals.roadmap) || 125, action: 'library-roadmap' }
    ];
  }

  /* -------------------- Gliding Pill Attachment (Squad E1 + Fallback) -------------------- */

  function attachRoleGlidingPill(trackEl, prevGeomRef) {
    if (!trackEl) return null;
    var sp = root.SQX_SPRING;
    if (sp && typeof sp.attachGlidingPill === 'function') {
      try {
        trackEl.classList.add('has-gliding-pill');
        var ctrl = sp.attachGlidingPill(trackEl, '.sqx-ov-role-btn', 'is-active');
        if (ctrl) {
          if (typeof ctrl.sync === 'function') ctrl.sync(true);
          else if (typeof ctrl.update === 'function') ctrl.update();
        }
        return ctrl;
      } catch (_) {
        trackEl.classList.remove('has-gliding-pill');
      }
    }

    // Crisp fallback gliding slider using CSS transform + geometry memory
    var activeBtn = trackEl.querySelector('.sqx-ov-role-btn.is-active');
    if (!activeBtn) return null;
    var ind = trackEl.querySelector('.sqx-ov-role-slider');
    if (!ind) {
      ind = document.createElement('span');
      ind.className = 'sqx-ov-role-slider';
      ind.setAttribute('aria-hidden', 'true');
      trackEl.insertBefore(ind, trackEl.firstChild);
    }
    trackEl.classList.add('has-gliding-pill');

    function syncPosition(animate) {
      var cur = trackEl.querySelector('.sqx-ov-role-btn.is-active');
      if (!cur) return;
      var targetLeft = cur.offsetLeft;
      var targetWidth = cur.offsetWidth;
      if (targetWidth <= 0) return;
      var prev = prevGeomRef && prevGeomRef.val;
      if (animate && prev && (Math.abs(prev.left - targetLeft) > 0.5 || Math.abs(prev.width - targetWidth) > 0.5)) {
        ind.style.transition = 'none';
        ind.style.width = prev.width + 'px';
        ind.style.transform = 'translate3d(' + prev.left + 'px, 0, 0)';
        void ind.offsetWidth;
        requestAnimationFrame(function () {
          ind.style.transition = '';
          ind.style.width = targetWidth + 'px';
          ind.style.transform = 'translate3d(' + targetLeft + 'px, 0, 0)';
        });
      } else {
        ind.style.transition = animate ? '' : 'none';
        ind.style.width = targetWidth + 'px';
        ind.style.transform = 'translate3d(' + targetLeft + 'px, 0, 0)';
        if (!animate) {
          requestAnimationFrame(function () {
            ind.style.transition = '';
          });
        }
      }
      if (prevGeomRef) prevGeomRef.val = { left: targetLeft, width: targetWidth };
    }

    syncPosition(Boolean(prevGeomRef && prevGeomRef.val));
    return {
      update: function () { syncPosition(true); },
      destroy: function () {}
    };
  }

  /* -------------------- Main Mount Factory -------------------- */

  function mount(hostEl, api) {
    if (!hostEl) {
      return { destroy: function () {}, refresh: function () {}, openLoginModal: function () {} };
    }

    var safeApi = api && typeof api === 'object' ? api : {};
    var viewMode = safeApi.viewMode === 'gallery' ? 'gallery' : 'learning';
    var galleryBenchOpenOnly = false;
    var isDestroyed = false;
    var modalEl = null;
    var modalBusy = false;
    var quoteIdx = Math.floor(Date.now() / 86400000) % CLASSIC_QUOTES.length;
    var rolePillCtrl = null;
    var rolePrevGeom = { val: null };

    function cleanupPillCtrl() {
      if (rolePillCtrl && typeof rolePillCtrl.destroy === 'function') {
        try { rolePillCtrl.destroy(); } catch (_) {}
      }
      rolePillCtrl = null;
    }

    function notifyToast(msg) {
      if (typeof safeApi.showToast === 'function') {
        try { safeApi.showToast(msg); } catch (_) {}
      }
    }

    function openMode(mode, extra) {
      if (typeof safeApi.setMode === 'function') {
        try { safeApi.setMode(mode, extra); } catch (_) {}
      }
    }

    function handleQueueOpen(item) {
      if (!item) return;
      haptic('pluck');
      if (item.kind === 'operator' || item.operatorSlug) {
        var slug = item.operatorSlug || String(item.id || '').replace(/^operator:/, '');
        if (typeof safeApi.selectOperator === 'function') safeApi.selectOperator(slug);
        else openMode('arena');
      } else if (item.kind === 'interview' || String(item.id || '').indexOf('interview:') === 0) {
        var ivId = String(item.id || '').replace(/^interview:/, '');
        if (typeof safeApi.selectInterview === 'function') safeApi.selectInterview(ivId);
        else openMode('flashcards');
      } else if (item.kind === 'story' || String(item.id || '').indexOf('story:') === 0) {
        var stId = String(item.id || '').replace(/^story:/, '');
        if (typeof safeApi.openStory === 'function') safeApi.openStory(stId);
        else openMode('library');
      } else if (item.modelKey) {
        if (typeof safeApi.selectModel === 'function') safeApi.selectModel(item.modelKey);
        else openMode('workbench');
      } else {
        openMode('workbench');
      }
    }

    /* ---------- Apple Translucent Auth Modal (Login / Register / Reset) ---------- */

    var modalReqGen = 0;
    var modalCodeTimer = null;

    function closeLoginModal() {
      modalReqGen += 1;
      if (modalCodeTimer) {
        clearInterval(modalCodeTimer);
        modalCodeTimer = null;
      }
      if (modalEl && modalEl.parentNode) {
        modalEl.parentNode.removeChild(modalEl);
      }
      modalEl = null;
      modalBusy = false;
    }

    function openLoginModal(initialMode) {
      closeLoginModal();
      haptic('tick');

      var authMode = (initialMode === 'register' || initialMode === 'reset') ? initialMode : 'login';
      var wrap = document.createElement('div');
      wrap.className = 'sqx-ov-modal-backdrop';
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-modal', 'true');
      wrap.setAttribute('aria-label', '三七弦云端账号');

      wrap.innerHTML =
        '<div class="sqx-ov-modal">' +
          '<div class="sqx-ov-modal-head">' +
            '<div>' +
              '<h3 class="sqx-ov-modal-title" data-modal-title>登录三七弦账号</h3>' +
              '<p class="sqx-ov-modal-sub" data-modal-sub>登录后将把本机学习进度与网页端、手机端双向合并同步。</p>' +
            '</div>' +
            '<button type="button" class="sqx-ov-modal-close" data-modal-close aria-label="关闭">×</button>' +
          '</div>' +
          '<div class="sqx-ov-auth-tabs" role="tablist" aria-label="账号操作模式" data-auth-tabs>' +
            '<button type="button" class="sqx-ov-auth-tab is-active" role="tab" aria-selected="true" data-auth-mode="login">登录</button>' +
            '<button type="button" class="sqx-ov-auth-tab" role="tab" aria-selected="false" data-auth-mode="register">注册新账号</button>' +
          '</div>' +
          '<form class="sqx-ov-modal-form" novalidate>' +
            '<div class="sqx-ov-field">' +
              '<label for="sqx-ov-email">邮箱账号</label>' +
              '<input id="sqx-ov-email" class="sqx-ov-input" name="email" type="email" autocomplete="email" placeholder="name@example.com" required />' +
            '</div>' +
            '<div class="sqx-ov-field" data-field-nickname hidden>' +
              '<label for="sqx-ov-nickname">昵称（选填）</label>' +
              '<input id="sqx-ov-nickname" class="sqx-ov-input" name="nickname" type="text" maxlength="24" autocomplete="nickname" placeholder="如：大模型研习生" />' +
            '</div>' +
            '<div class="sqx-ov-field" data-field-code hidden>' +
              '<label for="sqx-ov-code" data-code-label>邮箱验证码（按需填写）</label>' +
              '<div class="sqx-ov-code-row">' +
                '<input id="sqx-ov-code" class="sqx-ov-input" name="code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="6 位数字验证码" />' +
                '<button type="button" class="sqx-ov-code-btn" data-auth-send-code>发送验证码</button>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-ov-field">' +
              '<div class="sqx-ov-field-head">' +
                '<label for="sqx-ov-password" data-pwd-label>密码</label>' +
                '<button type="button" class="sqx-ov-link-btn" data-auth-mode="reset" data-forgot-link>忘记密码？</button>' +
              '</div>' +
              '<input id="sqx-ov-password" class="sqx-ov-input" name="password" type="password" autocomplete="current-password" placeholder="输入三七弦账号密码" required />' +
            '</div>' +
            '<div class="sqx-ov-modal-ok" data-modal-ok hidden></div>' +
            '<div class="sqx-ov-modal-error" data-modal-err hidden></div>' +
            '<div class="sqx-ov-modal-foot">' +
              '<span class="sqx-ov-modal-hint" data-modal-hint>离线时自动保留本地记录</span>' +
              '<div style="display:flex;align-items:center;gap:8px;">' +
                '<button type="button" class="sqx-ov-link-btn" data-auth-mode="login" data-back-login hidden>← 返回登录</button>' +
                '<button type="submit" class="sqx-ov-btn-primary" data-modal-submit>登录并同步</button>' +
              '</div>' +
            '</div>' +
          '</form>' +
        '</div>';

      var form = wrap.querySelector('form');
      var titleEl = wrap.querySelector('[data-modal-title]');
      var subEl = wrap.querySelector('[data-modal-sub]');
      var tabsEl = wrap.querySelector('[data-auth-tabs]');
      var emailInput = wrap.querySelector('#sqx-ov-email');
      var nickField = wrap.querySelector('[data-field-nickname]');
      var nickInput = wrap.querySelector('#sqx-ov-nickname');
      var codeField = wrap.querySelector('[data-field-code]');
      var codeLabel = wrap.querySelector('[data-code-label]');
      var codeInput = wrap.querySelector('#sqx-ov-code');
      var sendCodeBtn = wrap.querySelector('[data-auth-send-code]');
      var pwdLabel = wrap.querySelector('[data-pwd-label]');
      var pwdInput = wrap.querySelector('#sqx-ov-password');
      var forgotLink = wrap.querySelector('[data-forgot-link]');
      var backLoginLink = wrap.querySelector('[data-back-login]');
      var hintEl = wrap.querySelector('[data-modal-hint]');
      var okBox = wrap.querySelector('[data-modal-ok]');
      var errBox = wrap.querySelector('[data-modal-err]');
      var submitBtn = wrap.querySelector('[data-modal-submit]');

      function clearFeedback() {
        errBox.hidden = true;
        errBox.textContent = '';
        okBox.hidden = true;
        okBox.textContent = '';
      }

      function applyMode(nextMode) {
        authMode = nextMode;
        clearFeedback();
        modalBusy = false;
        submitBtn.disabled = false;
        var tabBtns = wrap.querySelectorAll('.sqx-ov-auth-tab');
        for (var i = 0; i < tabBtns.length; i++) {
          var isAct = tabBtns[i].getAttribute('data-auth-mode') === authMode;
          tabBtns[i].classList.toggle('is-active', isAct);
          tabBtns[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
        }
        if (authMode === 'register') {
          tabsEl.hidden = false;
          titleEl.textContent = '注册三七弦账号';
          subEl.textContent = '创建账号后，桌面端、手机端与网页端学习进度实时互通。';
          nickField.hidden = false;
          codeField.hidden = false;
          codeLabel.textContent = '邮箱验证码（服务端启用校验时填写）';
          pwdLabel.textContent = '设置密码（至少 8 位）';
          pwdInput.placeholder = '输入至少 8 位密码';
          pwdInput.setAttribute('autocomplete', 'new-password');
          forgotLink.hidden = true;
          backLoginLink.hidden = true;
          hintEl.textContent = '与 sanqixian.com 账号通用';
          submitBtn.textContent = '注册并同步';
        } else if (authMode === 'reset') {
          tabsEl.hidden = true;
          titleEl.textContent = '重置账号密码';
          subEl.textContent = '向注册邮箱发送 6 位验证码后即可设置新密码。';
          nickField.hidden = true;
          codeField.hidden = false;
          codeLabel.textContent = '6 位邮箱验证码';
          pwdLabel.textContent = '新密码（至少 8 位）';
          pwdInput.placeholder = '输入新的 8 位以上密码';
          pwdInput.setAttribute('autocomplete', 'new-password');
          forgotLink.hidden = true;
          backLoginLink.hidden = false;
          hintEl.textContent = '重置后将自动注销旧会话';
          submitBtn.textContent = '确认重置密码';
        } else {
          tabsEl.hidden = false;
          titleEl.textContent = '登录三七弦账号';
          subEl.textContent = '登录后将把本机学习进度与网页端、手机端双向合并同步。';
          nickField.hidden = true;
          codeField.hidden = true;
          pwdLabel.textContent = '密码';
          pwdInput.placeholder = '输入三七弦账号密码';
          pwdInput.setAttribute('autocomplete', 'current-password');
          forgotLink.hidden = false;
          backLoginLink.hidden = true;
          hintEl.textContent = '离线时自动保留本地记录';
          submitBtn.textContent = '登录并同步';
        }
      }

      applyMode(authMode);

      wrap.addEventListener('click', function (ev) {
        if (ev.target === wrap || ev.target.closest('[data-modal-close]')) {
          closeLoginModal();
          return;
        }
        var modeBtn = ev.target.closest('[data-auth-mode]');
        if (modeBtn) {
          haptic('tick');
          applyMode(modeBtn.getAttribute('data-auth-mode') || 'login');
          return;
        }
        if (ev.target.closest('[data-auth-send-code]')) {
          var em = String(emailInput.value || '').trim();
          if (!em || em.indexOf('@') === -1) {
            errBox.textContent = '请先输入有效的邮箱地址再获取验证码。';
            errBox.hidden = false;
            emailInput.focus();
            return;
          }
          var cl = root.SQX_CLOUD;
          if (!cl || typeof cl.sendCode !== 'function') {
            errBox.textContent = '当前离线环境暂不支持发送验证码。';
            errBox.hidden = false;
            return;
          }
          clearFeedback();
          sendCodeBtn.disabled = true;
          sendCodeBtn.textContent = '发送中…';
          var myGen = modalReqGen;
          Promise.resolve(cl.sendCode(em, authMode === 'reset' ? 'reset' : 'register')).then(function (r) {
            if (isDestroyed || myGen !== modalReqGen) return;
            if (r && r.ok) {
              okBox.textContent = r.message || '验证码已发送至邮箱，请查收。';
              okBox.hidden = false;
              var left = 60;
              sendCodeBtn.textContent = left + 's 后重发';
              if (modalCodeTimer) clearInterval(modalCodeTimer);
              modalCodeTimer = setInterval(function () {
                left -= 1;
                if (left <= 0 || isDestroyed || !modalEl) {
                  clearInterval(modalCodeTimer);
                  modalCodeTimer = null;
                  if (sendCodeBtn) {
                    sendCodeBtn.disabled = false;
                    sendCodeBtn.textContent = '发送验证码';
                  }
                } else {
                  sendCodeBtn.textContent = left + 's 后重发';
                }
              }, 1000);
            } else {
              sendCodeBtn.disabled = false;
              sendCodeBtn.textContent = '发送验证码';
              errBox.textContent = (r && r.error) || '验证码发送失败，请稍后重试。';
              errBox.hidden = false;
            }
          });
        }
      });

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (modalBusy) return;
        var email = String(emailInput.value || '').trim();
        var password = String(pwdInput.value || '');
        var nickname = nickInput ? String(nickInput.value || '').trim() : '';
        var code = codeInput ? String(codeInput.value || '').trim() : '';

        if (!email || email.indexOf('@') === -1) {
          errBox.textContent = '请输入有效的邮箱地址。';
          errBox.hidden = false;
          emailInput.focus();
          return;
        }
        if (authMode === 'login' && !password) {
          errBox.textContent = '请输入登录密码。';
          errBox.hidden = false;
          pwdInput.focus();
          return;
        }
        if ((authMode === 'register' || authMode === 'reset') && password.length < 8) {
          errBox.textContent = '密码长度至少需要 8 位字符。';
          errBox.hidden = false;
          pwdInput.focus();
          return;
        }
        if (authMode === 'reset' && code.length !== 6) {
          errBox.textContent = '请输入邮箱收到的 6 位数字验证码。';
          errBox.hidden = false;
          if (codeInput) codeInput.focus();
          return;
        }

        var cloud = root.SQX_CLOUD;
        if (!cloud || typeof cloud.login !== 'function') {
          errBox.textContent = '当前环境未加载云同步模块，本地进度已自动安全保存。';
          errBox.hidden = false;
          return;
        }

        modalBusy = true;
        clearFeedback();
        submitBtn.disabled = true;
        submitBtn.textContent = authMode === 'register' ? '正在注册…' : (authMode === 'reset' ? '正在重置…' : '正在登录…');
        var myGen = modalReqGen;

        var req;
        try {
          if (authMode === 'register' && typeof cloud.register === 'function') {
            req = cloud.register({ email: email, password: password, nickname: nickname, code: code });
          } else if (authMode === 'reset' && typeof cloud.resetPassword === 'function') {
            req = cloud.resetPassword({ email: email, code: code, new_password: password });
          } else {
            req = cloud.login({ email: email, password: password });
          }
        } catch (syncErr) {
          req = Promise.resolve({ ok: false, error: (syncErr && syncErr.message) || '云端请求异常' });
        }

        Promise.resolve(req).then(function (res) {
          if (isDestroyed || myGen !== modalReqGen) return;
          modalBusy = false;
          var ok = Boolean(res && (res.ok === true || (res.user && res.ok !== false)));
          if (ok) {
            haptic('commitOk');
            if (authMode === 'reset') {
              applyMode('login');
              okBox.textContent = (res && res.message) || '密码已重置，请使用新密码登录。';
              okBox.hidden = false;
              pwdInput.value = '';
              pwdInput.focus();
              return;
            }
            closeLoginModal();
            notifyToast(authMode === 'register' ? '注册成功，已开启三端云端同步' : '已登录三七弦账号，后台正在同步三端进度');
            render();
          } else {
            submitBtn.disabled = false;
            submitBtn.textContent = authMode === 'register' ? '注册并同步' : (authMode === 'reset' ? '确认重置密码' : '登录并同步');
            errBox.textContent = (res && res.error) || '操作失败，请核对输入信息或网络连接。';
            errBox.hidden = false;
          }
        }).catch(function (err) {
          if (isDestroyed || myGen !== modalReqGen) return;
          modalBusy = false;
          submitBtn.disabled = false;
          submitBtn.textContent = authMode === 'register' ? '注册并同步' : (authMode === 'reset' ? '确认重置密码' : '登录并同步');
          errBox.textContent = (err && err.message) || '无法连接三七弦云端，本地进度不受影响。';
          errBox.hidden = false;
        });
      });

      document.body.appendChild(wrap);
      modalEl = wrap;
      setTimeout(function () {
        if (emailInput && !isDestroyed && modalEl === wrap) emailInput.focus();
      }, 30);
    }

    /* ---------- Render Builders for Dynamic Role Sections ---------- */

    function getCanonicalRoleTrack(roleId) {
      var d = getDataApi();
      var tracks = (d && typeof d.getRoleTracks === 'function')
        ? d.getRoleTracks()
        : ((root.SQX_LEARNING_DATA && Array.isArray(root.SQX_LEARNING_DATA.ROLE_TRACKS)) ? root.SQX_LEARNING_DATA.ROLE_TRACKS : []);
      for (var i = 0; i < tracks.length; i++) {
        if (tracks[i] && tracks[i].id === roleId) return tracks[i];
      }
      return tracks[0] || null;
    }

    function getRoleNodeCount(roleId) {
      var d = getDataApi();
      if (d && typeof d.getRoadmaps === 'function') {
        try {
          var tr = d.getRoadmaps(roleId);
          if (tr && Number(tr.totalNodes) > 0) return Number(tr.totalNodes);
          if (tr && Array.isArray(tr.stages)) {
            var sum = 0;
            for (var i = 0; i < tr.stages.length; i++) {
              sum += Array.isArray(tr.stages[i].nodes) ? tr.stages[i].nodes.length : 0;
            }
            if (sum > 0) return sum;
          }
        } catch (_) {}
      }
      return 0;
    }

    function formatQuietSkipNote(raw) {
      var s = sanitizeText(raw).trim();
      if (!s) return '';
      s = s.replace(/^(?:本路径)?(?:刻意)?跳过\s*/, '');
      var cutIdx = s.search(/[，,]\s*(?:先|聚焦|专注|直接|优先|保留)/);
      if (cutIdx > 6) s = s.slice(0, cutIdx);
      s = s.replace(/[。；;]+$/, '').trim();
      return s ? ('暂不展开' + s) : '';
    }

    function stripStagePrefix(raw) {
      var s = sanitizeText(raw).trim();
      if (!s) return '';
      var stripped = s.replace(/^第\s*\d+\s*阶段\s*[·:：\-–—]\s*/, '').trim();
      return stripped || s;
    }

    function getTodayQuietSummary(daily) {
      if (!daily || typeof daily !== 'object') return '';
      var doneCnt = Number(daily.quizDone || 0) + Number(daily.cardDone || 0);
      var mins = Number(daily.studyMins || 0);
      if (doneCnt > 0) return '今日已完成 ' + doneCnt + ' 项';
      if (mins > 0) return '今日已学习 ' + mins + ' 分钟';
      return '';
    }

    function buildPathDifferentiationHtml(roleId) {
      var roleInfo = getRoleInfo(roleId);
      var track = getCanonicalRoleTrack(roleId);
      var phases = [];
      if (track && Array.isArray(track.phases)) {
        for (var i = 0; i < track.phases.length; i++) {
          var ph = track.phases[i];
          phases.push({
            no: '0' + (i + 1),
            stage: stripStagePrefix(ph.stage || ('第 ' + (i + 1) + ' 阶段')),
            items: Array.isArray(ph.items) ? ph.items : []
          });
        }
      }
      if (roleInfo.capstone) {
        phases.push({
          no: '0' + (phases.length + 1),
          stage: stripStagePrefix(roleInfo.capstone.stage),
          items: roleInfo.capstone.items || []
        });
      }

      var rawPace = String((track && track.pace) || roleInfo.pace || '').trim();
      var shortPace = rawPace ? rawPace.split(/[·•]/)[0].trim() : '';
      var nodeCnt = getRoleNodeCount(roleId);
      var quietSkip = formatQuietSkipNote((track && track.skipNote) || roleInfo.skipNote || '');
      var tagline = (track && track.tagline) || roleInfo.focus;

      var metaParts = [];
      if (shortPace) metaParts.push(shortPace);
      if (nodeCnt > 0) metaParts.push(nodeCnt + ' 节点');
      if (quietSkip) metaParts.push(quietSkip);
      var metaLine = metaParts.join(' · ');

      var stagesHtml = phases.map(function (ph) {
        var itemsHtml = ph.items.map(function (it) {
          var tip = sanitizeText(it.note || it.title || '');
          return '<button type="button" class="sqx-ov-stage-item" data-ov-action="open-curr-href" data-href="' + esc(it.href || '') + '"' + (tip ? ' title="' + esc(tip) + '"' : '') + '>' +
            '<span class="sqx-ov-stage-item-title">' + renderCleanInline(it.title || '') + '</span>' +
            '<span class="sqx-ov-stage-go" aria-hidden="true">›</span>' +
          '</button>';
        }).join('');
        return '<section class="sqx-ov-stage-col">' +
          '<header class="sqx-ov-stage-head">' +
            '<span class="sqx-ov-stage-no font-mono">' + esc(ph.no) + '</span>' +
            '<h3 class="sqx-ov-stage-title">' + esc(ph.stage) + '</h3>' +
          '</header>' +
          '<div class="sqx-ov-stage-list">' + itemsHtml + '</div>' +
        '</section>';
      }).join('');

      return '<section class="sqx-ov-path-dir" aria-label="路径目录">' +
        '<header class="sqx-ov-dir-head">' +
          '<h2 class="sqx-ov-dir-title">' + renderCleanInline(tagline) + '</h2>' +
          (metaLine ? '<p class="sqx-ov-dir-sub">' + renderCleanInline(metaLine) + '</p>' : '') +
        '</header>' +
        '<div class="sqx-ov-stages-grid">' + stagesHtml + '</div>' +
      '</section>';
    }

    function buildGalleryBenchRowsHtml(allBench) {
      var list = Array.isArray(allBench) ? allBench : [];
      var benchFiltered = list.filter(function (b) {
        if (!b) return false;
        var bOpen = Boolean(b.openWeight || b.open || b.isOpen || b.ow);
        if (galleryBenchOpenOnly && !bOpen) return false;
        return Number(b.eci || b.score || b.overall || 0) > 0;
      }).sort(function (a, b) {
        return Number(b.eci || b.score || b.overall || 0) - Number(a.eci || a.score || a.overall || 0);
      }).slice(0, 6);

      if (!benchFiltered.length) {
        return '<div class="sqx-gal-bench-empty">前沿指标榜离线数据准备中</div>';
      }
      return benchFiltered.map(function (b, idx) {
        var score = Number(b.eci || b.score || b.overall || 0);
        var isOpen = Boolean(b.openWeight || b.open || b.isOpen || b.ow);
        var orgStr = String(b.org || b.company || '').trim();
        var subMeta = orgStr + (isOpen && !galleryBenchOpenOnly ? (orgStr ? ' · 开源' : '开源') : '');
        return '<button type="button" class="sqx-gal-bench-row" data-ov-action="open-bench-row" data-key="' + esc(b.key || '') + '">' +
          '<span class="sqx-gal-bench-rank font-mono">0' + (idx + 1) + '</span>' +
          '<span class="sqx-gal-bench-main">' +
            '<strong>' + esc(b.name || b.key) + '</strong>' +
            (subMeta ? '<span>' + esc(subMeta) + '</span>' : '') +
          '</span>' +
          '<span class="sqx-gal-bench-score font-mono">' + score.toFixed(1) + '</span>' +
        '</button>';
      }).join('');
    }

    function buildGalleryViewHtml() {
      var d = getDataApi();
      var allModels = (d && typeof d.getModels === 'function') ? (d.getModels() || []) : [];
      var allBench = (d && typeof d.getBenchmarks === 'function') ? (d.getBenchmarks('all') || []) : [];
      var storiesList = (d && typeof d.getStories === 'function')
        ? (d.getStories() || [])
        : ((root.SQX_DATA && Array.isArray(root.SQX_DATA.STORIES)) ? root.SQX_DATA.STORIES : []);
      var totals = (d && typeof d.getDatasetTotals === 'function') ? (d.getDatasetTotals() || {}) : {};
      var modelTotal = allModels.length || Number(totals.models) || 154;
      var benchTotal = allBench.length || Number(totals.benchmarks) || 312;
      var storyTotal = storiesList.length || Number(totals.stories) || 49;

      var curatedModels = pickCuratedFlagships();
      var commPosts = [];
      try {
        if (root.SQX_COMMUNITY && typeof root.SQX_COMMUNITY.listPosts === 'function') {
          commPosts = root.SQX_COMMUNITY.listPosts({ category: 'all', sort: 'hot' }).slice(0, 4);
        }
      } catch (_) {}

      var labsHtml = GALLERY_LABS.map(function (lab) {
        var cnt = 0;
        var firstHitKey = '';
        for (var i = 0; i < allModels.length; i++) {
          var m = allModels[i];
          var blob = String((m.company || '') + ' ' + (m.name || '') + ' ' + (m.key || ''));
          if (lab.match.test(blob)) {
            cnt++;
            if (!firstHitKey) firstHitKey = m.key;
          }
        }
        var targetKey = allModels.some(function (x) { return x && x.key === lab.flagship; })
          ? lab.flagship
          : (firstHitKey || lab.flagship);
        return '<button type="button" class="sqx-gal-lab-item" data-ov-action="open-model" data-lab="' + esc(lab.id) + '" data-lab-name="' + esc(lab.name) + '" data-model-key="' + esc(targetKey) + '" aria-label="' + esc(lab.name + (cnt ? ('，' + cnt + ' 台架构') : '')) + '">' +
          '<span class="sqx-gal-lab-dot" style="--dot-light:' + esc(lab.hex) + ';--dot-dark:' + esc(lab.darkHex || lab.hex) + '" aria-hidden="true"></span>' +
          '<span class="sqx-gal-lab-name">' + esc(lab.name) + '</span>' +
          (cnt ? '<span class="sqx-gal-lab-cnt font-mono">' + cnt + '</span>' : '') +
        '</button>';
      }).join('');

      var benchRowsHtml = buildGalleryBenchRowsHtml(allBench);

      var showcaseHtml = curatedModels.map(function (m) {
        return '<button type="button" class="sqx-gal-arch-card" data-ov-action="open-model" data-model-key="' + esc(m.key) + '">' +
          '<div class="sqx-gal-arch-head">' +
            '<span class="sqx-gal-arch-co">' +
              '<span class="sqx-gal-lab-dot" style="--dot-light:' + esc(m.hex) + ';--dot-dark:' + esc(m.darkHex || m.hex) + '" aria-hidden="true"></span>' +
              esc(m.company) +
            '</span>' +
            '<span class="sqx-gal-arch-hl">' + esc(m.highlight) + '</span>' +
          '</div>' +
          '<h3 class="sqx-gal-arch-name">' + esc(m.name) + '</h3>' +
          '<div class="sqx-gal-arch-specs font-mono">' +
            '<div><span>总参</span><strong>' + esc(m.total) + '</strong></div>' +
            '<div><span>激活</span><strong>' + esc(m.active) + '</strong></div>' +
            '<div><span>单 Tok KV</span><strong>' + esc(m.kv) + '</strong></div>' +
          '</div>' +
        '</button>';
      }).join('');

      var commCardsHtml = commPosts.length
        ? commPosts.map(function (p) {
            var authorName = (p.author && p.author.name) || '三七弦研习者';
            var likesNum = Number(p.likes || 0);
            var metaLine = likesNum > 0 ? (authorName + ' · ' + likesNum + ' 共振') : authorName;
            var excerpt = p.coverSubtitle || (p.slides && p.slides[0] && p.slides[0].body) || '';
            return '<button type="button" class="sqx-gal-post-item" data-ov-action="go-community"' + (p.id ? ' data-post-id="' + esc(p.id) + '"' : '') + '>' +
              '<span class="sqx-gal-post-cat">' + esc(p.categoryLabel || '研记') + '</span>' +
              '<h3 class="sqx-gal-post-title">' + renderCleanInline(p.title || '') + '</h3>' +
              (excerpt ? '<p class="sqx-gal-post-excerpt">' + renderCleanInline(excerpt) + '</p>' : '') +
              '<span class="sqx-gal-post-meta font-mono">' + esc(metaLine) + '</span>' +
            '</button>';
          }).join('')
        : '';

      var archiveFallbackHtml = !commCardsHtml
        ? [
            { cat: '研发史', title: '研发故事集 · 7 册 49 章', sub: '还原 OpenAI 至 xAI 的关键架构取舍', action: 'open-sec', sec: 'stories', meta: '49 章长文' },
            { cat: '深度专栏', title: '10 篇专栏 · 32 篇奠基论文', sub: '含 MLA、FlashAttention 与 GRPO 对照', action: 'open-sec', sec: 'editorial', meta: '42 篇藏书' },
            { cat: '速查索引', title: '32 核心词典 · 10 张公式卡', sub: '直觉说明与核心变量边界速查', action: 'open-sec', sec: 'reference', meta: '42 项词条' },
            { cat: '交互实验', title: '4 座交互实验室 · 演化轴', sub: 'BPE 分词、采样分布与三线演化史', action: 'go-labs', sec: '', meta: '2018–2026' }
          ].map(function (pt) {
            return '<button type="button" class="sqx-gal-post-item" data-ov-action="' + esc(pt.action) + '"' + (pt.sec ? ' data-sec="' + esc(pt.sec) + '"' : '') + '>' +
              '<span class="sqx-gal-post-cat">' + esc(pt.cat) + '</span>' +
              '<h3 class="sqx-gal-post-title">' + esc(pt.title) + '</h3>' +
              '<p class="sqx-gal-post-excerpt">' + esc(pt.sub) + '</p>' +
              '<span class="sqx-gal-post-meta font-mono">' + esc(pt.meta) + '</span>' +
            '</button>';
          }).join('')
        : '';

      return '<div class="sqx-ov-root sqx-gal-root">' +
        '<div class="sqx-ov-scroll">' +
          '<div class="sqx-ov-shell sqx-gal-shell">' +

            '<header class="sqx-gal-masthead" aria-label="大模型展廊抬头">' +
              '<div class="sqx-gal-masthead-l">' +
                '<div class="sqx-gal-title-row">' +
                  '<span class="sqx-gal-silk-mark" aria-hidden="true">' + renderGallerySilkEmblem() + '</span>' +
                  '<h1 class="sqx-gal-title">大模型展廊</h1>' +
                '</div>' +
                '<p class="sqx-gal-sub font-mono">' + modelTotal + ' 台架构 · ' + benchTotal + ' 台评测榜 · ' + storyTotal + ' 章研发故事</p>' +
              '</div>' +
              '<button type="button" class="sqx-gal-community-link" data-ov-action="go-community">进入弦音社区 <span class="sqx-gal-arrow" aria-hidden="true">→</span></button>' +
            '</header>' +

            '<nav class="sqx-gal-labs-strip" aria-label="七大前沿实验室索引">' + labsHtml + '</nav>' +

            '<section class="sqx-gal-split-grid" aria-label="代表架构与前沿指标榜">' +
              '<div class="sqx-gal-col">' +
                '<div class="sqx-gal-col-head">' +
                  '<h2 class="sqx-gal-col-title">代表架构</h2>' +
                  '<button type="button" class="sqx-gal-quiet-link" data-ov-action="go-workbench">全部 ' + modelTotal + ' 台 →</button>' +
                '</div>' +
                '<div class="sqx-gal-arch-2col">' + showcaseHtml + '</div>' +
              '</div>' +

              '<div class="sqx-gal-col">' +
                '<div class="sqx-gal-col-head">' +
                  '<h2 class="sqx-gal-col-title">前沿指标榜</h2>' +
                  '<div class="sqx-gal-bench-ctrl">' +
                    '<div class="sqx-gal-bench-switch" role="tablist" aria-label="榜单范围切换">' +
                      '<button type="button" role="tab" class="sqx-gal-switch-btn' + (!galleryBenchOpenOnly ? ' is-active' : '') + '" data-ov-action="gal-bench-filter" data-open="all" aria-selected="' + (!galleryBenchOpenOnly ? 'true' : 'false') + '">综合</button>' +
                      '<span class="sqx-gal-switch-sep" aria-hidden="true">|</span>' +
                      '<button type="button" role="tab" class="sqx-gal-switch-btn' + (galleryBenchOpenOnly ? ' is-active' : '') + '" data-ov-action="gal-bench-filter" data-open="open" aria-selected="' + (galleryBenchOpenOnly ? 'true' : 'false') + '">开源</button>' +
                    '</div>' +
                    '<button type="button" class="sqx-gal-quiet-link" data-ov-action="go-vram-bench">全部 →</button>' +
                  '</div>' +
                '</div>' +
                '<div class="sqx-gal-bench-card" data-slot="gal-bench-list">' + benchRowsHtml + '</div>' +
              '</div>' +
            '</section>' +

            '<section class="sqx-gal-posts-sec" aria-label="' + (commCardsHtml ? '弦音社区精选' : '藏书与参考索引') + '">' +
              '<div class="sqx-gal-col-head">' +
                '<h2 class="sqx-gal-col-title">' + (commCardsHtml ? '弦音社区精选' : '藏书与实验索引') + '</h2>' +
                '<button type="button" class="sqx-gal-quiet-link" data-ov-action="' + (commCardsHtml ? 'go-community' : 'go-library') + '">' + (commCardsHtml ? '全部研记 →' : '进入书房 →') + '</button>' +
              '</div>' +
              '<div class="sqx-gal-posts-grid">' + (commCardsHtml || archiveFallbackHtml) + '</div>' +
            '</section>' +

          '</div>' +
        '</div>' +
      '</div>';
    }

    function buildFocusCtaHtml(recs) {
      var focus = recs && recs.focus;
      if (!focus) return '';
      var dataAttr = focus.kind === 'operator'
        ? ' data-ov-action="open-op" data-slug="' + esc(focus.slug || '') + '"'
        : ' data-ov-action="open-iv" data-id="' + esc(focus.id || '') + '"';
      return '<div class="sqx-ov-next-card">' +
        '<div class="sqx-ov-next-body">' +
          '<div class="sqx-ov-next-kicker font-mono">' +
            '<span class="sqx-ov-next-kicker-icon" aria-hidden="true">' + renderSilkStringsMicroIcon() + '</span>' +
            '<span>今日主线 · 约 ' + esc(focus.estMins || 15) + ' 分钟</span>' +
          '</div>' +
          '<div class="sqx-ov-next-title">' + renderCleanInline(focus.title) + '</div>' +
        '</div>' +
        '<button type="button" class="sqx-ov-next-btn"' + dataAttr + '>开始 →</button>' +
      '</div>';
    }

    function buildThreeCasesHtml(recs) {
      var opCardHtml = '';
      if (recs.op) {
        var diffLabel = { easy: '基础', medium: '进阶', hard: '深水', core: '核心' }[String(recs.op.difficulty || '').toLowerCase()] || recs.op.difficulty || '核心';
        var opBrief = recs.op.problemDesc || recs.op.subtitle || '本地闭卷手撕与张量契约静态校验';
        opCardHtml =
          '<button type="button" class="sqx-ov-loop-card is-op" data-ov-action="open-op" data-slug="' + esc(recs.op.slug) + '">' +
            '<div class="sqx-ov-loop-body">' +
              '<div class="sqx-ov-loop-top">' +
                '<span class="sqx-ov-loop-kicker">手撕算子</span>' +
                '<span class="sqx-ov-loop-tag font-mono">' + esc((recs.op.estMins || 15) + ' min') + '</span>' +
              '</div>' +
              '<h4 class="sqx-ov-loop-title">' + renderCleanInline(recs.op.title) + '</h4>' +
              '<p class="sqx-ov-loop-desc">' + renderCleanInline(opBrief) + '</p>' +
            '</div>' +
            '<div class="sqx-ov-loop-foot">' +
              '<span>' + esc(diffLabel) + '</span>' +
              '<span class="sqx-ov-loop-go">立即开撕 →</span>' +
            '</div>' +
          '</button>';
      }

      var ivCardHtml = '';
      if (recs.iv) {
        var ivPrompt = recs.iv.blindPrompt || extractInterviewTrapPreview(recs.iv).text;
        ivCardHtml =
          '<button type="button" class="sqx-ov-loop-card is-iv" data-ov-action="open-iv" data-id="' + esc(recs.iv.id) + '">' +
            '<div class="sqx-ov-loop-body">' +
              '<div class="sqx-ov-loop-top">' +
                '<span class="sqx-ov-loop-kicker">大厂面经</span>' +
                '<span class="sqx-ov-loop-tag font-mono">高频 ' + esc(recs.iv.freq || 5) + '/5</span>' +
              '</div>' +
              '<h4 class="sqx-ov-loop-title">' + renderCleanInline(recs.iv.title) + '</h4>' +
              '<p class="sqx-ov-loop-desc">' + renderCleanInline(ivPrompt) + '</p>' +
            '</div>' +
            '<div class="sqx-ov-loop-foot">' +
              '<span>无剧透盲测</span>' +
              '<span class="sqx-ov-loop-go">开始盲测 →</span>' +
            '</div>' +
          '</button>';
      }

      var sbCardHtml = '';
      if (recs.sandbox) {
        var sb = recs.sandbox;
        sbCardHtml =
          '<button type="button" class="sqx-ov-loop-card is-sb" data-ov-action="open-sandbox" data-id="' + esc(sb.id) + '">' +
            '<div class="sqx-ov-loop-body">' +
              '<div class="sqx-ov-loop-top">' +
                '<span class="sqx-ov-loop-kicker">生产排障</span>' +
                '<span class="sqx-ov-loop-tag font-mono">' + esc((sb.estMins || 8) + ' min') + '</span>' +
              '</div>' +
              '<h4 class="sqx-ov-loop-title">' + renderCleanInline(sb.title) + '</h4>' +
              '<p class="sqx-ov-loop-desc">' + renderCleanInline(sb.desc) + '</p>' +
            '</div>' +
            '<div class="sqx-ov-loop-foot">' +
              '<span class="font-mono">' + esc(sb.telemetryLine || sb.tag) + '</span>' +
              '<span class="sqx-ov-loop-go">' + esc(sb.cta || '进入推演 →') + '</span>' +
            '</div>' +
          '</button>';
      }

      return opCardHtml + ivCardHtml + sbCardHtml;
    }

    /* ---------- Main Render ---------- */

    function render() {
      if (isDestroyed || !hostEl) return;
      cleanupPillCtrl();

      var prevScrollEl = hostEl.querySelector('.sqx-ov-scroll');
      var savedScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

      if (viewMode === 'gallery') {
        hostEl.innerHTML = buildGalleryViewHtml();
        if (savedScrollTop > 0) {
          var nextGalScroll = hostEl.querySelector('.sqx-ov-scroll');
          if (nextGalScroll) nextGalScroll.scrollTop = savedScrollTop;
        }
        return;
      }

      var roleId = getCurrentRole();
      var daily = getDailyData();
      var cloud = getCloudSnapshot();
      var mastered = collectMasteredSets();
      var recs = pickRecommendations(roleId, mastered);
      var queue = getDeskQueueItems();

      var displayName = cloud.loggedIn ? cloud.name : '研究员';
      var todaySummary = getTodayQuietSummary(daily);
      var tierLevel = Math.max(1, Number((daily && daily.tierLevel) || 1));
      var silkBannerSvg = renderSilkStringBannerSafe(tierLevel, roleId, isDarkTheme());

      var roleButtonsHtml = ROLE_META.map(function (r) {
        var active = r.id === roleId;
        return '<button type="button" role="tab" class="sqx-ov-role-btn' + (active ? ' is-active' : '') + '"' +
          ' data-ov-action="set-role" data-role="' + esc(r.id) + '" aria-pressed="' + (active ? 'true' : 'false') + '" aria-selected="' + (active ? 'true' : 'false') + '">' +
          esc(r.label) +
        '</button>';
      }).join('');

      // Conditional Mobile Handoff Queue (only shown when real pending items exist)
      var queueSectionHtml = '';
      if (queue.length) {
        var qVisible = queue.slice(0, 5);
        queueSectionHtml =
          '<section class="sqx-ov-handoff-sec" aria-label="手机端待深挖">' +
            '<div class="sqx-ov-handoff-head">' +
              '<span class="sqx-ov-handoff-title">来自手机端的待深挖 <span class="font-mono">' + queue.length + '</span></span>' +
              '<button type="button" class="sqx-ov-quiet-nav" data-ov-action="queue-clear">清空</button>' +
            '</div>' +
            '<div class="sqx-ov-handoff-list">' +
              qVisible.map(function (item, idx) {
                var kindLbl = item.kind === 'operator' ? '算子'
                  : item.kind === 'model' ? '模型'
                    : item.kind === 'interview' ? '面经'
                      : item.kind === 'story' ? '故事' : '深挖';
                return '<div class="sqx-ov-handoff-row">' +
                  '<button type="button" class="sqx-ov-handoff-main" data-ov-action="queue-open" data-qidx="' + idx + '">' +
                    '<span class="sqx-ov-handoff-kind">' + esc(kindLbl) + '</span>' +
                    '<span class="sqx-ov-handoff-name">' + renderCleanInline(item.title || item.id) + '</span>' +
                    '<span class="sqx-ov-stage-go" aria-hidden="true">›</span>' +
                  '</button>' +
                  '<button type="button" class="sqx-ov-handoff-del" data-ov-action="queue-del" data-qid="' + esc(item.id) + '" title="移出队列" aria-label="移出队列">×</button>' +
                '</div>';
              }).join('') +
            '</div>' +
          '</section>';
      }

      hostEl.innerHTML =
        '<div class="sqx-ov-root">' +
          '<div class="sqx-ov-scroll">' +
            '<div class="sqx-ov-shell">' +

              /* Zone 1 · Primacy Focus: Where am I + Single Next Step */
              '<section class="sqx-ov-focus-zone" data-slot="ov-hero-stage" data-active-role="' + esc(roleId) + '" aria-label="今日学习焦点">' +
                '<header class="sqx-ov-top-bar">' +
                  '<div class="sqx-ov-masthead-banner" data-slot="ov-silk-banner" aria-hidden="true">' + silkBannerSvg + '</div>' +
                  '<div class="sqx-ov-greet-row">' +
                    '<h1 class="sqx-ov-greeting">' + esc(getGreetingPrefix() + '，' + displayName) + '</h1>' +
                    (todaySummary ? '<span class="sqx-ov-today-stat font-mono">' + esc(todaySummary) + '</span>' : '') +
                  '</div>' +
                  '<div class="sqx-ov-role-nav">' +
                    '<div class="sqx-ov-role-tabs" data-slot="ov-role-track" data-active-role="' + esc(roleId) + '" role="tablist" aria-label="切换学习路径">' + roleButtonsHtml + '</div>' +
                    '<button type="button" class="sqx-ov-quiet-nav" data-ov-action="go-gallery">展廊 →</button>' +
                  '</div>' +
                '</header>' +

                '<div class="sqx-ov-next-slot" data-slot="ov-focus-cta">' + buildFocusCtaHtml(recs) + '</div>' +
              '</section>' +

              /* Zone 2 · Frameless Editorial Path Directory */
              '<div data-slot="ov-path-studio">' +
                buildPathDifferentiationHtml(roleId) +
              '</div>' +

              queueSectionHtml +

            '</div>' +
          '</div>' +
        '</div>';

      if (savedScrollTop > 0) {
        var nextScrollEl = hostEl.querySelector('.sqx-ov-scroll');
        if (nextScrollEl) nextScrollEl.scrollTop = savedScrollTop;
      }
    }

    function syncSilkBannerRoleInPlace(nextRole) {
      var bannerEl = hostEl.querySelector('[data-slot="ov-silk-banner"]');
      if (!bannerEl) return;
      var dark = isDarkTheme();
      var targetTheme = dark ? 'dark' : 'light';
      var liveSvg = bannerEl.querySelector('.sqx-viz-silk-banner');
      var liveTheme = liveSvg ? liveSvg.getAttribute('data-theme') : '';
      var themeMatches = !liveTheme || liveTheme === targetTheme;
      var synced = false;
      if (themeMatches && root.SQX_VIZ && typeof root.SQX_VIZ.syncSilkStringBannerRole === 'function') {
        try {
          synced = Boolean(root.SQX_VIZ.syncSilkStringBannerRole(bannerEl, nextRole));
        } catch (_) {
          synced = false;
        }
      }
      if (!synced) {
        var daily = getDailyData();
        var tierLevel = Math.max(1, Number((daily && daily.tierLevel) || 1));
        bannerEl.innerHTML = renderSilkStringBannerSafe(tierLevel, nextRole, dark);
      }
    }

    function refreshSilkBannerTheme(themeHint) {
      if (isDestroyed || viewMode !== 'learning' || !hostEl) return;
      var bannerEl = hostEl.querySelector('[data-slot="ov-silk-banner"]');
      if (!bannerEl) return;
      var dark = themeHint === 'dark' ? true : (themeHint === 'light' ? false : isDarkTheme());
      var targetTheme = dark ? 'dark' : 'light';
      var svg = bannerEl.querySelector('.sqx-viz-silk-banner, .sqx-ov-silk-svg');
      if (svg && svg.getAttribute('data-theme') === targetTheme) return;
      var daily = getDailyData();
      var tierLevel = Math.max(1, Number((daily && daily.tierLevel) || 1));
      bannerEl.innerHTML = renderSilkStringBannerSafe(tierLevel, getCurrentRole(), dark);
    }

    function applyRoleSwitchInPlace(nextRole) {
      var stageEl = hostEl.querySelector('[data-slot="ov-hero-stage"]');
      if (stageEl && stageEl.getAttribute('data-active-role') === nextRole) {
        syncSilkBannerRoleInPlace(nextRole);
        return;
      }

      var mastered = collectMasteredSets();
      var recs = pickRecommendations(nextRole, mastered);

      if (stageEl) {
        stageEl.setAttribute('data-active-role', nextRole);
      }

      var roleTrackEl = hostEl.querySelector('[data-slot="ov-role-track"]');
      if (roleTrackEl) {
        roleTrackEl.setAttribute('data-active-role', nextRole);
        var btns = roleTrackEl.querySelectorAll('.sqx-ov-role-btn');
        for (var i = 0; i < btns.length; i++) {
          var isAct = btns[i].getAttribute('data-role') === nextRole;
          btns[i].classList.toggle('is-active', isAct);
          btns[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
          btns[i].setAttribute('aria-selected', isAct ? 'true' : 'false');
        }
      }

      syncSilkBannerRoleInPlace(nextRole);

      var focusCta = hostEl.querySelector('[data-slot="ov-focus-cta"]');
      if (focusCta) focusCta.innerHTML = buildFocusCtaHtml(recs);

      var pathStudioEl = hostEl.querySelector('[data-slot="ov-path-studio"]');
      if (pathStudioEl) {
        pathStudioEl.innerHTML = buildPathDifferentiationHtml(nextRole);
        pathStudioEl.classList.remove('sqx-ov-soft-refresh');
        void pathStudioEl.offsetWidth;
        pathStudioEl.classList.add('sqx-ov-soft-refresh');
      }
    }

    /* ---------- Event Delegation ---------- */

    function onClick(ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-ov-action]') : null;
      if (!btn || !hostEl.contains(btn)) return;
      var act = btn.getAttribute('data-ov-action');

      if (act === 'set-role') {
        var r = btn.getAttribute('data-role');
        if (r && r !== getCurrentRole()) {
          haptic('tick');
          setCurrentRole(r);
          applyRoleSwitchInPlace(r);
        }
      } else if (act === 'next-quote') {
        quoteIdx = (quoteIdx + 1) % CLASSIC_QUOTES.length;
        haptic('tick');
        var q = CLASSIC_QUOTES[quoteIdx];
        var qtEl = hostEl.querySelector('[data-slot="ov-quote-text"]');
        var qcEl = hostEl.querySelector('[data-slot="ov-quote-cite"]');
        var qbEl = hostEl.querySelector('[data-slot="ov-quote-bar"]');
        if (qtEl) qtEl.textContent = '“' + q.text + '”';
        if (qcEl) qcEl.textContent = q.cite;
        if (qbEl) {
          qbEl.classList.remove('is-cycling');
          void qbEl.offsetWidth;
          qbEl.classList.add('is-cycling');
        }
      } else if (act === 'open-model' || act === 'open-lab') {
        var labId = btn.getAttribute('data-lab') || '';
        var labName = btn.getAttribute('data-lab-name') || '';
        var mKey = btn.getAttribute('data-model-key') || '';
        haptic('pluck');
        if (labId && typeof safeApi.filterModelsByLab === 'function') {
          safeApi.filterModelsByLab(labId, labName);
        } else if (mKey && typeof safeApi.selectModel === 'function') {
          safeApi.selectModel(mKey);
        } else {
          openMode('workbench', labId ? { subTab: 'models', lab: labId, company: labName } : undefined);
        }
      } else if (act === 'go-arena') {
        haptic('pluck');
        openMode('arena');
      } else if (act === 'go-flashcards') {
        haptic('pluck');
        openMode('flashcards');
      } else if (act === 'open-curr-href') {
        var href = btn.getAttribute('data-href');
        haptic('pluck');
        if (href && typeof safeApi.onJumpResource === 'function') {
          safeApi.onJumpResource(href);
        } else if (href && href.indexOf('#/arena') === 0) {
          openMode('arena');
        } else {
          openMode('library', { section: 'roadmap' });
        }
      } else if (act === 'open-sec') {
        var secName = btn.getAttribute('data-sec') || 'roadmap';
        var secRole = btn.getAttribute('data-role') || '';
        haptic('pluck');
        if (typeof safeApi.openSection === 'function') {
          safeApi.openSection(secName, secRole ? { role: secRole } : undefined);
        } else {
          openMode('library', { section: secName });
        }
      } else if (act === 'go-gallery') {
        haptic('pluck');
        openMode('gallery');
      } else if (act === 'go-learning') {
        haptic('pluck');
        openMode('overview');
      } else if (act === 'go-community') {
        var postId = btn.getAttribute('data-post-id') || '';
        haptic('pluck');
        openMode('community', postId ? { postId: postId } : undefined);
      } else if (act === 'go-workbench') {
        haptic('pluck');
        openMode('workbench', { subTab: 'models' });
      } else if (act === 'go-vram-bench') {
        haptic('pluck');
        openMode('vram', { subTab: 'bench' });
      } else if (act === 'go-labs') {
        haptic('pluck');
        openMode('labs');
      } else if (act === 'go-timeline') {
        haptic('pluck');
        openMode('timeline');
      } else if (act === 'open-palette') {
        haptic('tick');
        if (typeof safeApi.openCommandPalette === 'function') safeApi.openCommandPalette('');
      } else if (act === 'gal-bench-filter') {
        var nextOpen = btn.getAttribute('data-open') === 'open';
        if (nextOpen !== galleryBenchOpenOnly) {
          galleryBenchOpenOnly = nextOpen;
          haptic('tick');
          var benchHost = hostEl.querySelector('[data-slot="gal-bench-list"]');
          var filterBtns = hostEl.querySelectorAll('[data-ov-action="gal-bench-filter"]');
          if (benchHost && filterBtns.length) {
            var dBench = getDataApi();
            var freshBench = (dBench && typeof dBench.getBenchmarks === 'function') ? (dBench.getBenchmarks('all') || []) : [];
            benchHost.innerHTML = buildGalleryBenchRowsHtml(freshBench);
            for (var fi = 0; fi < filterBtns.length; fi++) {
              var isSel = (filterBtns[fi].getAttribute('data-open') === 'open') === galleryBenchOpenOnly;
              filterBtns[fi].classList.toggle('is-active', isSel);
              filterBtns[fi].setAttribute('aria-selected', isSel ? 'true' : 'false');
            }
          } else {
            render();
          }
        }
      } else if (act === 'open-bench-row') {
        var bKey = btn.getAttribute('data-key');
        haptic('pluck');
        if (bKey && typeof safeApi.onJumpResource === 'function') {
          safeApi.onJumpResource({ type: 'benchmark', key: bKey });
        } else {
          openMode('vram', { subTab: 'bench' });
        }
      } else if (act === 'go-library') {
        haptic('pluck');
        openMode('library');
      } else if (act === 'open-login') {
        openLoginModal();
      } else if (act === 'cloud-sync') {
        var cloud = root.SQX_CLOUD;
        if (!cloud) return;
        haptic('tick');
        btn.disabled = true;
        btn.textContent = '同步中…';
        var syncFn = cloud.syncNow || cloud.sync || cloud.pushProgressNow;
        if (typeof syncFn === 'function') {
          Promise.resolve(syncFn.call(cloud)).then(function (res) {
            if (isDestroyed) return;
            if (res && res.ok === false && res.error) {
              notifyToast(res.error);
            } else {
              haptic('commitOk');
              notifyToast('三端进度已完成双向同步');
            }
            render();
          }).catch(function () {
            if (!isDestroyed) render();
          });
        }
      } else if (act === 'cloud-logout') {
        var cl = root.SQX_CLOUD;
        if (cl && typeof cl.logout === 'function') {
          haptic('tick');
          Promise.resolve(cl.logout()).then(function () {
            if (!isDestroyed) {
              notifyToast('已退出云端账号，本地进度保留');
              render();
            }
          });
        }
      } else if (act === 'open-op') {
        var slug = btn.getAttribute('data-slug');
        haptic('pluck');
        if (slug && typeof safeApi.selectOperator === 'function') safeApi.selectOperator(slug);
        else openMode('arena');
      } else if (act === 'open-iv') {
        var ivId = btn.getAttribute('data-id');
        haptic('pluck');
        if (ivId && typeof safeApi.selectInterview === 'function') safeApi.selectInterview(ivId);
        else openMode('flashcards');
      } else if (act === 'open-deep') {
        var modId = btn.getAttribute('data-id');
        haptic('pluck');
        if (modId && typeof safeApi.selectDeepModule === 'function') safeApi.selectDeepModule(modId);
        else openMode('monographs');
      } else if (act === 'open-sandbox') {
        var sbId = btn.getAttribute('data-id');
        haptic('pluck');
        if (sbId && typeof safeApi.selectSandbox === 'function') safeApi.selectSandbox(sbId);
        else openMode('sandboxes');
      } else if (act === 'queue-open') {
        var idx = parseInt(btn.getAttribute('data-qidx'), 10);
        var qItems = getDeskQueueItems();
        if (Number.isFinite(idx) && qItems[idx]) handleQueueOpen(qItems[idx]);
      } else if (act === 'queue-del') {
        var qid = btn.getAttribute('data-qid');
        haptic('tick');
        if (qid) removeDeskQueueItem(qid);
        render();
      } else if (act === 'queue-clear') {
        haptic('tick');
        clearDeskQueueAll();
        render();
        notifyToast('已清空手机待深挖队列');
      } else if (act === 'jump-metric') {
        var target = btn.getAttribute('data-target');
        haptic('pluck');
        if (target === 'arena') {
          openMode('arena');
        } else if (target === 'flashcards') {
          openMode('flashcards');
        } else if (target === 'workbench-models') {
          openMode('workbench', { subTab: 'models' });
        } else if (target === 'workbench-deep') {
          var dm = getDataApi() && typeof getDataApi().getDeepModules === 'function' ? getDataApi().getDeepModules() : [];
          if (dm.length && typeof safeApi.selectDeepModule === 'function') safeApi.selectDeepModule(dm[0].id);
          else openMode('monographs');
        } else if (target === 'workbench-sandboxes') {
          var sbs = getDataApi() && typeof getDataApi().getCaseSandboxes === 'function' ? getDataApi().getCaseSandboxes() : [];
          if (sbs.length && typeof safeApi.selectSandbox === 'function') safeApi.selectSandbox(sbs[0].id);
          else openMode('sandboxes');
        } else if (target === 'library-stories') {
          if (typeof safeApi.openStory === 'function') safeApi.openStory('1-01');
          else openMode('library', { section: 'stories' });
        } else if (target === 'library-roadmap') {
          openMode('library', { section: 'roadmap' });
        }
      }
    }

    function onKeyDown(ev) {
      if (ev.key === 'Escape' && modalEl) {
        ev.preventDefault();
        closeLoginModal();
      }
    }

    function onThemeChange(ev) {
      if (isDestroyed) return;
      var hint = ev && ev.detail && (ev.detail.theme === 'dark' || ev.detail.theme === 'light')
        ? ev.detail.theme
        : '';
      if (viewMode === 'learning') {
        refreshSilkBannerTheme(hint);
      }
    }

    function onExternalRefresh(ev) {
      if (isDestroyed || modalEl) return;
      if (viewMode === 'learning' && ev && ev.type === 'sqx-native-role' && ev.detail && ev.detail.role) {
        applyRoleSwitchInPlace(String(ev.detail.role));
        return;
      }
      render();
    }

    function onResize() {
      if (!isDestroyed && rolePillCtrl) {
        if (typeof rolePillCtrl.sync === 'function') rolePillCtrl.sync(true);
        else if (typeof rolePillCtrl.update === 'function') rolePillCtrl.update();
      }
    }

    var unsubCloud = null;
    if (root.SQX_CLOUD && typeof root.SQX_CLOUD.subscribe === 'function') {
      try {
        unsubCloud = root.SQX_CLOUD.subscribe(function () {
          if (!isDestroyed && !modalEl) render();
        });
      } catch (_) {}
    }

    var themeObserver = null;
    if (typeof MutationObserver === 'function' && document.documentElement) {
      try {
        themeObserver = new MutationObserver(function () {
          refreshSilkBannerTheme('');
        });
        themeObserver.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['data-theme']
        });
      } catch (_) {
        themeObserver = null;
      }
    }

    hostEl.addEventListener('click', onClick);
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('resize', onResize);
    root.addEventListener('sqx-native-progress', onExternalRefresh);
    root.addEventListener('sqx-quiz-progress', onExternalRefresh);
    root.addEventListener('sqx-native-role', onExternalRefresh);
    root.addEventListener('sqx-native-theme', onThemeChange);
    root.addEventListener('sqx-cloud-auth', onExternalRefresh);
    root.addEventListener('sqx-desk-queue', onExternalRefresh);
    root.addEventListener('sqx-desk-queue-change', onExternalRefresh);
    root.addEventListener('storage', onExternalRefresh);

    render();

    function destroy() {
      isDestroyed = true;
      cleanupPillCtrl();
      closeLoginModal();
      if (typeof unsubCloud === 'function') {
        try { unsubCloud(); } catch (_) {}
      }
      if (themeObserver) {
        try { themeObserver.disconnect(); } catch (_) {}
        themeObserver = null;
      }
      hostEl.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('resize', onResize);
      root.removeEventListener('sqx-native-progress', onExternalRefresh);
      root.removeEventListener('sqx-quiz-progress', onExternalRefresh);
      root.removeEventListener('sqx-native-role', onExternalRefresh);
      root.removeEventListener('sqx-native-theme', onThemeChange);
      root.removeEventListener('sqx-cloud-auth', onExternalRefresh);
      root.removeEventListener('sqx-desk-queue', onExternalRefresh);
      root.removeEventListener('sqx-desk-queue-change', onExternalRefresh);
      root.removeEventListener('storage', onExternalRefresh);
    }

    return {
      destroy: destroy,
      refresh: render,
      openLoginModal: openLoginModal
    };
  }

  root.SQX_DESKTOP_OVERVIEW = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
