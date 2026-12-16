/* ============================================================================
   三七弦 · 原生双端共享四联交互原理实验室与三机对比台 (shared/labs-studio.js)
   导出契约：window.SQX_LABS_STUDIO = { mount(hostEl, opts) } -> { destroy, setLab, refresh }
   opts = {
     compact?: boolean,
     initialLab?: 'tokenizer' | 'sampling' | 'attention' | 'compare',
     onOpenModel?: (key: string) => void,
     onOpenOperator?: (slug: string) => void,
     showToast?: (msg: string) => void
   }
   包含 4 大交互实验：
     1. BPE 分词沙盒 (tokenizer)
     2. 采样分布实验 (sampling)
     3. 注意力压缩与掩码 (attention)
     4. 多模型对比 · 最多 3 机 (compare)
   说明：零外部依赖、零裸 TeX、浅/深双主题实时同步、375px 与 1280px 零横向溢出。
   ============================================================================ */
(function (global) {
  'use strict';

  var VALID_LABS = ['tokenizer', 'sampling', 'attention', 'compare'];

  var LAB_META = [
    { id: 'tokenizer', full: 'BPE 分词沙盒', short: '分词沙盒', opSlug: 'bpe-merge', opLabel: '手撕 BPE 合并算子' },
    { id: 'sampling', full: '采样分布实验', short: '采样分布', opSlug: 'topp-topk-sampling', opLabel: '手撕 Top-p / Top-k 算子' },
    { id: 'attention', full: '注意力压缩与掩码', short: '注意力压缩', opSlug: 'mla-absorb', opLabel: '手撕 MLA 矩阵吸收' },
    { id: 'compare', full: '多模型对比 (3 机)', short: '多机对比', opSlug: '', opLabel: '' }
  ];

  /* ==================== Utilities ==================== */

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(v, lo, hi) {
    var n = Number(v);
    if (!Number.isFinite(n)) return lo;
    return n < lo ? lo : (n > hi ? hi : n);
  }

  function isDarkTheme() {
    try {
      return document.documentElement && document.documentElement.dataset.theme === 'dark';
    } catch (_e) {
      return false;
    }
  }

  function getThemedCompanyHex(companyName, fallbackLightHex) {
    var dark = isDarkTheme();
    var s = String(companyName || '').trim().toLowerCase();
    if (s.indexOf('openai') !== -1 || s === 'gpt' || s.indexOf('gpt-') === 0) return dark ? '#34d399' : '#139271';
    if (s.indexOf('anthropic') !== -1 || s.indexOf('claude') !== -1) return dark ? '#f3b652' : '#d4881a';
    if (s.indexOf('google') !== -1 || s.indexOf('gemini') !== -1 || s.indexOf('deepmind') !== -1) return dark ? '#f4776e' : '#d1453d';
    if (s.indexOf('meta') !== -1 || s.indexOf('llama') !== -1) return dark ? '#3ecae8' : '#0e84a2';
    if (s.indexOf('deepseek') !== -1) return dark ? '#7ca0ff' : '#3961df';
    if (s.indexOf('alibaba') !== -1 || s.indexOf('qwen') !== -1 || s.indexOf('通义') !== -1 || s.indexOf('阿里') !== -1) return dark ? '#ae8eff' : '#7048d6';
    if (s === 'xai' || s.indexOf('xai') !== -1 || s.indexOf('grok') !== -1) return dark ? '#e0e5ee' : '#2b303a';
    if (s.indexOf('z.ai') !== -1 || s.indexOf('zhipu') !== -1 || s.indexOf('智谱') !== -1 || s.indexOf('glm') !== -1) return dark ? '#34d399' : '#0c6e54';
    if (s.indexOf('moonshot') !== -1 || s.indexOf('kimi') !== -1) return dark ? '#7ca0ff' : '#3961df';
    if (fallbackLightHex && !dark) return fallbackLightHex;
    return dark ? '#7ca0ff' : '#0071e3';
  }

  function haptics(kind) {
    try {
      var h = global.SQX_HAPTICS;
      if (!h) return;
      if (typeof h.playStringPluck === 'function') {
        h.playStringPluck(kind === 'tick' ? 'tap' : (kind || 'tap'));
        return;
      }
      if ((kind === 'pluck' || kind === 'select') && typeof h.pluck === 'function') h.pluck();
      else if ((kind === 'tick' || kind === 'tap') && typeof h.tick === 'function') h.tick();
      else if (typeof h.pluck === 'function') h.pluck();
    } catch (_e) {
      // Ignore haptics errors.
    }
  }

  function recordLabVisit(labId) {
    try {
      if (global.SQX_SRS && typeof global.SQX_SRS.recordLabVisit === 'function') {
        global.SQX_SRS.recordLabVisit(labId);
      }
    } catch (_e) {
      // Ignore telemetry errors.
    }
  }

  function utf8Bytes(str) {
    var s = String(str || '');
    if (typeof global.TextEncoder === 'function') {
      try {
        return Array.prototype.slice.call(new global.TextEncoder().encode(s));
      } catch (_e) {
        // Fallback below.
      }
    }
    var bytes = [];
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      if (code < 0x80) {
        bytes.push(code);
      } else if (code < 0x800) {
        bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < s.length) {
        var next = s.charCodeAt(++i);
        var cp = 0x10000 + (((code & 0x3ff) << 10) | (next & 0x3ff));
        bytes.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      } else {
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      }
    }
    return bytes;
  }

  function bytesToHex(bytes) {
    var out = [];
    for (var i = 0; i < bytes.length && i < 8; i++) {
      var h = bytes[i].toString(16).toUpperCase();
      out.push(h.length < 2 ? '0' + h : h);
    }
    if (bytes.length > 8) out.push('…');
    return out.join(' ');
  }

  function fnv1aHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul ? Math.imul(h, 16777619) : ((h * 16777619) >>> 0);
    }
    return h >>> 0;
  }

  function fmtFixed(n, digits) {
    var v = Number(n);
    if (!Number.isFinite(v)) return '0';
    var s = v.toFixed(digits);
    if (digits > 0 && s.indexOf('.') !== -1) {
      s = s.replace(/\.?0+$/, '');
    }
    return s === '-0' ? '0' : s;
  }

  /* ============================================================================
     LAB 1 DATA & DETERMINISTIC BPE ENGINE (Tokenizer Sandbox)
     ============================================================================ */

  var TOK_PRESETS = [
    {
      id: 'mla',
      label: 'DeepSeek MLA 摘要',
      text: 'DeepSeek-V3 将 61 层 128 头注意力 KV Cache 联合投影压缩至 512 维低秩潜向量，并搭配 64 维解耦 RoPE 键，使单 token 显存占用从 MHA 的 3904 KiB 降至 68.6 KiB（约 56.9 倍压缩）。'
    },
    {
      id: 'poetry',
      label: '中文诗词与技术混排',
      text: '「落霞与孤鹜齐飞，秋水共长天一色。」当我们在 128K 长上下文里混排古典诗词、RMSNorm 归一化与 FlashAttention-3 分块计算时，词表对中文双字词与英文词根的合并效率会直接决定推理成本。'
    },
    {
      id: 'pytorch',
      label: 'PyTorch 算子代码',
      text: 'def rms_norm(x: torch.Tensor, weight: torch.Tensor, eps: float = 1e-6):\n    variance = x.pow(2).mean(dim=-1, keepdim=True)\n    return x * torch.rsqrt(variance + eps) * weight'
    },
    {
      id: 'json',
      label: '长数字与 JSON',
      text: '{"model": "qwen3-next-80b-a3b", "context_window": 262144, "kv_kib_per_tok": 24.0, "release_ts": 1757376000, "scores": [0.9142, 0.8875, 1417.22]}'
    }
  ];

  var TOKENIZER_SPECS = [
    {
      id: 'qwen',
      name: 'Qwen2.5/3',
      shortName: 'Qwen2.5/3',
      vocabLabel: '152K 中文优化',
      vocabSize: 151643,
      digitChunk: 1,
      cjkMergeTier: 3,
      enVocabTier: 2,
      rareCjkByteSplit: 'none',
      colorVar: 'var(--co-alibaba, #7048d6)'
    },
    {
      id: 'o200k',
      name: 'GPT-4o (o200k)',
      shortName: 'GPT-4o',
      vocabLabel: '200K 词表',
      vocabSize: 200019,
      digitChunk: 3,
      cjkMergeTier: 2,
      enVocabTier: 3,
      rareCjkByteSplit: 'rare',
      colorVar: 'var(--co-openai, #139271)'
    },
    {
      id: 'llama3',
      name: 'LLaMA-3',
      shortName: 'LLaMA-3',
      vocabLabel: '128K 词表',
      vocabSize: 128000,
      digitChunk: 3,
      cjkMergeTier: 1,
      enVocabTier: 3,
      rareCjkByteSplit: 'medium',
      colorVar: 'var(--co-meta, #0e84a2)'
    }
  ];

  /* Qwen2.5/3 (152K CJK-dense BPE) authentic 4-char & 3-char Chinese technical merges */
  var CJK_4_WORDS_QWEN = {
    '注意力机制': 1, '上下文窗口': 1, '强化学习': 1, '深度学习': 1, '机器学习': 1,
    '自然语言': 1, '神经网络': 1, '人工智能': 1, '反向传播': 1, '梯度下降': 1,
    '位置编码': 1, '负载均衡': 1, '混合精度': 1, '模型架构': 1, '显存占用': 1,
    '推理成本': 1, '联合投影': 1
  };

  var CJK_3_WORDS_QWEN = {
    '大模型': 1, '注意力': 1, '预训练': 1, '上下文': 1, '归一化': 1, '潜向量': 1, '低延迟': 1,
    '多模态': 1, '浮点数': 1, '时间戳': 1, '吞吐量': 1, '分词器': 1, '双字词': 1, '单字词': 1,
    '关键词': 1, '高并发': 1, '低并发': 1, '长文本': 1, '短文本': 1, '纯中文': 1, '中英文': 1,
    '准确率': 1, '复杂度': 1, '稳定性': 1, '一致性': 1, '有效性': 1, '可扩展': 1, '高性能': 1,
    '大规模': 1, '分布式': 1, '自适应': 1, '自回归': 1, '初始化': 1, '正则化': 1, '最优化': 1,
    '结构化': 1, '工程化': 1, '并行化': 1, '序列化': 1, '开源模型': 1, '语言模型': 1, '基础模型': 1,
    '推理模型': 1, '编码器': 1, '解码器': 1, '优化器': 1, '路由器': 1, '索引器': 1, '注意力头': 1,
    '思维链': 1, '智能体': 1, '细粒度': 1, '粗粒度': 1, '性价比': 1, '时间轴': 1, '里程碑': 1,
    '计算量': 1, '显存池': 1
  };

  /* Qwen2.5/3 broad 2-char Chinese technical & prose vocabulary */
  var CJK_2_WORDS_QWEN = {
    '模型': 1, '显存': 1, '压缩': 1, '推理': 1, '训练': 1, '微调': 1, '参数': 1, '向量': 1, '编码': 1, '解码': 1,
    '计算': 1, '成本': 1, '效率': 1, '合并': 1, '词表': 1, '中文': 1, '英文': 1, '我们': 1, '直接': 1, '决定': 1,
    '联合': 1, '投影': 1, '搭配': 1, '占用': 1, '分块': 1, '古典': 1, '诗词': 1, '混排': 1, '技术': 1, '序列': 1,
    '缓存': 1, '低秩': 1, '解耦': 1, '架构': 1, '创新': 1, '矩阵': 1, '分布': 1, '采样': 1, '温度': 1, '权重': 1,
    '专家': 1, '稀疏': 1, '激活': 1, '优化': 1, '对齐': 1, '评测': 1, '阶段': 1, '算法': 1, '代码': 1, '函数': 1,
    '数据': 1, '生成': 1, '速度': 1, '吞吐': 1, '带宽': 1, '内存': 1, '量化': 1, '精度': 1, '系统': 1, '字符': 1,
    '数字': 1, '落霞': 1, '孤鹜': 1, '齐飞': 1, '秋水': 1, '长天': 1, '一色': 1, '词根': 1, '长文': 1, '路由': 1,
    '门控': 1, '前向': 1, '反向': 1, '梯度': 1, '并行': 1, '窗口': 1, '节点': 1, '语言': 1, '语义': 1, '预测': 1,
    '偏置': 1, '机制': 1, '分词': 1, '长度': 1, '学习': 1, '工程': 1, '字节': 1, '概率': 1, '降至': 1, '可以': 1,
    '使用': 1, '方法': 1, '问题': 1, '时间': 1, '结果': 1, '过程': 1, '分析': 1, '不同': 1, '主要': 1, '核心': 1,
    '实现': 1, '支持': 1, '提供': 1, '进行': 1, '需要': 1, '通过': 1, '因为': 1, '所以': 1, '如果': 1, '已经': 1,
    '同时': 1, '目前': 1, '当前': 1, '能够': 1, '必须': 1, '常见': 1, '典型': 1, '实际': 1, '真实': 1, '标准': 1,
    '动态': 1, '静态': 1, '局部': 1, '全局': 1, '双向': 1, '线性': 1, '稠密': 1, '共享': 1, '独立': 1, '异步': 1,
    '混合': 1, '维度': 1, '规模': 1, '能力': 1, '质量': 1, '性能': 1, '延迟': 1, '并发': 1, '算子': 1, '张量': 1,
    '掩码': 1, '残差': 1, '蒸馏': 1, '词元': 1, '外推': 1, '检索': 1, '召回': 1, '瓶颈': 1, '集群': 1, '通信': 1,
    '分页': 1, '前缀': 1, '策略': 1, '奖励': 1, '验证': 1, '思考': 1, '预算': 1, '显著': 1, '提升': 1, '降低': 1,
    '减少': 1, '增加': 1, '保持': 1, '避免': 1, '导致': 1, '解决': 1, '突破': 1, '演进': 1, '开源': 1, '闭源': 1,
    '单卡': 1, '多卡': 1, '基座': 1, '底座': 1, '前沿': 1, '实战': 1, '误差': 1, '方差': 1, '损失': 1, '特征': 1,
    '状态': 1, '记忆': 1, '知识': 1, '收益': 1, '代价': 1, '权衡': 1, '选择': 1, '网络': 1, '结构': 1, '基础': 1,
    '自然': 1, '应用': 1, '处理': 1, '服务': 1, '用户': 1, '设计': 1, '内容': 1, '信息': 1, '中国': 1, '世界': 1,
    '工作': 1, '开发': 1, '文件': 1, '大小': 1, '数量': 1, '比例': 1, '倍率': 1, '边界': 1, '范围': 1, '注意': 1,
    '由于': 1, '因此': 1, '以及': 1, '或者': 1, '合理': 1, '稳定': 1, '配合': 1, '大幅': 1
  };

  /* GPT-4o (o200k): multilingual 200K vocab merges everyday & general-CS 2-char Chinese words,
     but lacks Qwen's 3-4 char Chinese technical phrases and specialized LLM compounds */
  var CJK_2_WORDS_O200K = {
    '我们': 1, '可以': 1, '使用': 1, '模型': 1, '系统': 1, '计算': 1, '方法': 1, '问题': 1, '时间': 1, '数据': 1,
    '技术': 1, '中文': 1, '英文': 1, '代码': 1, '语言': 1, '学习': 1, '直接': 1, '决定': 1, '结果': 1, '过程': 1,
    '分析': 1, '不同': 1, '主要': 1, '核心': 1, '实现': 1, '支持': 1, '提供': 1, '进行': 1, '需要': 1, '通过': 1,
    '因为': 1, '所以': 1, '如果': 1, '已经': 1, '同时': 1, '目前': 1, '中国': 1, '世界': 1, '工作': 1, '开发': 1,
    '服务': 1, '用户': 1, '功能': 1, '设计': 1, '内容': 1, '信息': 1, '数字': 1, '字符': 1, '网络': 1, '文件': 1,
    '长度': 1, '大小': 1, '数量': 1, '速度': 1, '质量': 1, '能力': 1, '性能': 1, '结构': 1, '基础': 1, '标准': 1,
    '自然': 1, '实际': 1, '应用': 1, '处理': 1, '生成': 1, '训练': 1, '参数': 1, '优化': 1, '内存': 1, '成本': 1,
    '效率': 1, '注意': 1, '以及': 1, '或者': 1, '因此': 1, '能够': 1, '必须': 1, '显著': 1, '提升': 1, '工程': 1,
    '架构': 1, '矩阵': 1, '序列': 1, '缓存': 1, '推理': 1, '机制': 1, '专家': 1, '分布': 1, '阶段': 1, '合理': 1,
    '稳定': 1, '字节': 1, '概率': 1, '窗口': 1, '配合': 1, '大幅': 1
  };

  var CJK_2_WORDS_LLAMA = {
    '模型': 1, '我们': 1, '直接': 1, '决定': 1, '计算': 1, '系统': 1, '技术': 1, '数据': 1, '代码': 1, '语言': 1,
    '中文': 1, '英文': 1, '训练': 1, '参数': 1, '时间': 1, '世界': 1, '中国': 1, '问题': 1, '方法': 1
  };

  /* Uncommon CJK chars that fall back to UTF-8 byte tokens in o200k and LLaMA-3 (1 token in Qwen2.5/3) */
  var RARE_CJK_CHARS_O200K = {
    '鹜': 1, '秩': 1, '耦': 1, '坍': 1, '塌': 1, '熵': 1, '阈': 1, '廓': 1
  };

  var RARE_CJK_CHARS_LLAMA = {
    '鹜': 1, '秩': 1, '耦': 1, '霞': 1, '坍': 1, '塌': 1, '熵': 1, '阈': 1, '锚': 1, '廓': 1,
    '潜': 1, '吞': 1, '吐': 1, '稠': 1, '稀': 1, '疏': 1, '馏': 1, '截': 1, '掩': 1, '缀': 1,
    '孤': 1, '齐': 1, '诗': 1, '词': 1, '混': 1, '搭': 1, '降': 1, '键': 1, '梯': 1, '缓': 1,
    '矩': 1, '阵': 1, '缩': 1, '量': 1, '微': 1, '显': 1, '占': 1, '块': 1, '归': 1, '根': 1
  };

  /* Basic top-tier CJK chars that remain single tokens in LLaMA-3 (non-basic CJK has byte fallback rate) */
  var LLAMA_SAFE_CJK = {
    '的': 1, '一': 1, '是': 1, '在': 1, '不': 1, '了': 1, '有': 1, '和': 1, '人': 1, '这': 1,
    '中': 1, '大': 1, '为': 1, '上': 1, '个': 1, '国': 1, '我': 1, '以': 1, '要': 1, '他': 1,
    '时': 1, '来': 1, '用': 1, '们': 1, '生': 1, '到': 1, '作': 1, '地': 1, '于': 1, '出': 1,
    '就': 1, '分': 1, '对': 1, '成': 1, '会': 1, '可': 1, '主': 1, '发': 1, '年': 1, '动': 1,
    '同': 1, '工': 1, '也': 1, '能': 1, '下': 1, '过': 1, '子': 1, '说': 1, '产': 1, '种': 1,
    '面': 1, '而': 1, '方': 1, '后': 1, '多': 1, '定': 1, '行': 1, '学': 1, '法': 1, '所': 1,
    '民': 1, '得': 1, '经': 1, '十': 1, '三': 1, '之': 1, '进': 1, '着': 1, '等': 1, '部': 1,
    '度': 1, '家': 1, '电': 1, '力': 1, '里': 1, '如': 1, '水': 1, '化': 1, '高': 1, '自': 1,
    '二': 1, '理': 1, '起': 1, '小': 1, '物': 1, '现': 1, '实': 1, '加': 1, '量': 1, '都': 1,
    '两': 1, '体': 1, '制': 1, '机': 1, '当': 1, '使': 1, '点': 1, '从': 1, '业': 1, '本': 1,
    '去': 1, '把': 1, '性': 1, '好': 1, '应': 1, '开': 1, '它': 1, '合': 1, '还': 1, '因': 1,
    '由': 1, '其': 1, '些': 1, '然': 1, '前': 1, '外': 1, '天': 1, '政': 1, '四': 1, '日': 1,
    '那': 1, '社': 1, '义': 1, '事': 1, '平': 1, '形': 1, '相': 1, '全': 1, '表': 1, '间': 1,
    '样': 1, '与': 1, '关': 1, '各': 1, '重': 1, '新': 1, '线': 1, '内': 1, '数': 1, '正': 1,
    '心': 1, '反': 1, '你': 1, '明': 1, '看': 1, '原': 1, '又': 1, '么': 1, '利': 1, '比': 1,
    '或': 1, '但': 1, '质': 1, '气': 1, '第': 1, '向': 1, '道': 1, '命': 1, '此': 1, '变': 1,
    '条': 1, '只': 1, '没': 1, '结': 1, '解': 1, '问': 1, '意': 1, '建': 1, '月': 1, '公': 1,
    '无': 1, '系': 1, '军': 1, '很': 1, '情': 1, '者': 1, '最': 1, '立': 1, '代': 1, '想': 1,
    '已': 1, '通': 1, '并': 1, '提': 1, '直': 1, '题': 1, '党': 1, '程': 1, '展': 1, '五': 1,
    '果': 1, '料': 1, '象': 1, '员': 1, '革': 1, '位': 1, '入': 1, '常': 1, '文': 1, '总': 1,
    '次': 1, '品': 1, '式': 1, '活': 1, '设': 1, '及': 1, '管': 1, '特': 1, '件': 1, '长': 1,
    '求': 1, '老': 1, '头': 1, '基': 1, '资': 1, '边': 1, '流': 1, '路': 1, '级': 1, '少': 1,
    '图': 1, '山': 1, '统': 1, '接': 1, '知': 1, '较': 1, '将': 1, '组': 1, '见': 1, '计': 1,
    '别': 1, '她': 1, '手': 1, '角': 1, '期': 1, '根': 1, '论': 1, '运': 1, '农': 1, '指': 1,
    '几': 1, '九': 1, '区': 1, '强': 1, '放': 1, '决': 1, '西': 1, '被': 1, '干': 1, '做': 1,
    '必': 1, '战': 1, '先': 1, '回': 1, '则': 1, '任': 1, '取': 1, '据': 1, '处': 1, '队': 1,
    '南': 1, '给': 1, '色': 1, '光': 1, '门': 1, '即': 1, '保': 1, '治': 1, '北': 1, '造': 1,
    '百': 1, '规': 1, '热': 1, '领': 1, '七': 1, '海': 1, '口': 1, '东': 1, '导': 1, '器': 1,
    '压': 1, '志': 1, '世': 1, '金': 1, '增': 1, '争': 1, '济': 1, '阶': 1, '油': 1, '思': 1,
    '术': 1, '极': 1, '交': 1, '受': 1, '联': 1, '什': 1, '认': 1, '六': 1, '共': 1, '权': 1,
    '收': 1, '证': 1, '改': 1, '清': 1, '己': 1, '美': 1, '再': 1, '采': 1, '转': 1, '更': 1,
    '单': 1, '风': 1, '切': 1, '打': 1, '白': 1, '教': 1, '速': 1, '花': 1, '带': 1, '安': 1,
    '场': 1, '身': 1, '车': 1, '例': 1, '真': 1, '务': 1, '具': 1, '万': 1, '每': 1, '目': 1,
    '至': 1, '达': 1, '走': 1, '积': 1, '示': 1, '议': 1, '声': 1, '报': 1, '斗': 1, '完': 1,
    '类': 1, '八': 1, '离': 1, '华': 1, '名': 1, '确': 1, '才': 1, '科': 1, '张': 1, '信': 1,
    '马': 1, '节': 1, '话': 1, '米': 1, '整': 1, '空': 1, '元': 1, '况': 1, '今': 1, '集': 1,
    '温': 1, '传': 1, '土': 1, '许': 1, '步': 1, '群': 1, '广': 1, '石': 1, '记': 1, '需': 1,
    '段': 1, '研': 1, '界': 1, '拉': 1, '林': 1, '律': 1, '叫': 1, '且': 1, '究': 1, '观': 1,
    '越': 1, '织': 1, '装': 1, '影': 1, '算': 1, '低': 1, '持': 1, '音': 1, '众': 1, '书': 1,
    '布': 1, '复': 1, '容': 1, '儿': 1, '须': 1, '际': 1, '商': 1, '非': 1, '验': 1, '连': 1,
    '断': 1, '深': 1, '难': 1, '近': 1, '矿': 1, '千': 1, '周': 1, '委': 1, '素': 1, '技': 1,
    '备': 1, '半': 1, '办': 1, '青': 1, '省': 1, '列': 1, '习': 1, '响': 1, '约': 1, '支': 1,
    '般': 1, '史': 1, '感': 1, '劳': 1, '便': 1, '团': 1, '往': 1, '酸': 1, '历': 1, '市': 1,
    '克': 1, '何': 1, '除': 1, '消': 1, '构': 1, '府': 1, '称': 1, '太': 1, '准': 1, '精': 1,
    '值': 1, '号': 1, '率': 1, '族': 1, '维': 1, '划': 1, '选': 1, '标': 1, '写': 1, '存': 1,
    '候': 1, '毛': 1, '亲': 1, '快': 1, '效': 1, '斯': 1, '院': 1, '查': 1, '江': 1, '型': 1,
    '眼': 1, '王': 1, '按': 1, '格': 1, '养': 1, '易': 1, '置': 1, '派': 1, '层': 1, '片': 1,
    '始': 1, '却': 1, '专': 1, '状': 1, '育': 1, '厂': 1, '京': 1, '识': 1, '适': 1, '属': 1,
    '圆': 1, '包': 1, '火': 1, '住': 1, '调': 1, '满': 1, '县': 1, '局': 1, '照': 1, '参': 1,
    '红': 1, '细': 1, '引': 1, '听': 1, '该': 1, '铁': 1, '价': 1, '严': 1, '显': 1, '模': 1,
    '推': 1, '算': 1, '词': 1, '字': 1, '数': 1, '语': 1, '训': 1, '练': 1, '优': 1, '缓': 1,
    '序': 1, '矩': 1, '阵': 1, '缩': 1, '注': 1, '向': 1, '键': 1, '倍': 1, '降': 1, '占': 1,
    '配': 1, '投': 1, '搭': 1, '秋': 1, '落': 1, '飞': 1, '古': 1, '典': 1, '诗': 1, '混': 1,
    '排': 1, '块': 1, '归': 1, '直': 1, '成': 1, '本': 1, '双': 1, '英': 1, '孤': 1, '齐': 1
  };

  var EN_COMMON_WHOLE = {
    'the': 1, 'and': 1, 'for': 1, 'with': 1, 'from': 1, 'that': 1, 'this': 1, 'into': 1, 'plus': 1,
    'def': 1, 'return': 1, 'import': 1, 'class': 1, 'float': 1, 'int': 1, 'true': 1, 'false': 1, 'none': 1,
    'torch': 1, 'tensor': 1, 'weight': 1, 'variance': 1, 'mean': 1, 'dim': 1, 'eps': 1, 'pow': 1, 'sqrt': 1, 'rsqrt': 1,
    'model': 1, 'models': 1, 'context': 1, 'window': 1, 'scores': 1, 'release': 1, 'token': 1, 'tokens': 1,
    'cache': 1, 'layer': 1, 'layers': 1, 'attention': 1, 'flash': 1, 'norm': 1, 'deep': 1, 'seek': 1,
    'rope': 1, 'mla': 1, 'mha': 1, 'gqa': 1, 'kv': 1, 'kib': 1, 'qwen': 1, 'next': 1, 'llama': 1,
    'math': 1, 'mask': 1, 'transpose': 1, 'keepdim': 1, 'rms': 1, 'per': 1, 'tok': 1,
    'memory': 1, 'latency': 1, 'throughput': 1, 'inference': 1, 'training': 1, 'weights': 1,
    'matrix': 1, 'vector': 1, 'hidden': 1, 'query': 1, 'value': 1, 'output': 1, 'input': 1,
    'batch': 1, 'sequence': 1, 'length': 1, 'compute': 1, 'bandwidth': 1, 'kernel': 1,
    'sparse': 1, 'expert': 1, 'experts': 1, 'router': 1, 'routing': 1, 'softmax': 1, 'linear': 1,
    'gradient': 1, 'forward': 1, 'backward': 1, 'transformer': 1, 'language': 1, 'scaling': 1,
    'quantization': 1, 'compression': 1, 'architecture': 1, 'efficient': 1, 'precision': 1,
    'system': 1, 'systems': 1, 'parallel': 1, 'decoding': 1, 'prefill': 1, 'decode': 1
  };

  var EN_SUFFIXES = ['tion', 'sion', 'ment', 'ness', 'able', 'ible', 'ing', 'ous', 'ive', 'ity', 'ize', 'ise', 'ful', 'est', 'ers', 'er', 'ed', 'ly', 'al', 'es', 's'];

  function isCjkChar(ch) {
    var c = ch.charCodeAt(0);
    return (c >= 0x4e00 && c <= 0x9fff) || (c >= 0x3400 && c <= 0x4dbf);
  }

  function splitEnglishWord(piece, vocabBoost) {
    var leadingSpace = piece.charAt(0) === ' ' ? ' ' : '';
    var word = leadingSpace ? piece.slice(1) : piece;
    var low = word.toLowerCase();
    if (word.length <= 4 || EN_COMMON_WHOLE[low]) {
      return [piece];
    }
    // CamelCase boundary split (e.g., DeepSeek, FlashAttention, RMSNorm)
    var camelParts = word.match(/[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+/g);
    if (camelParts && camelParts.length > 1) {
      var out = [];
      for (var c = 0; c < camelParts.length; c++) {
        var sub = (c === 0 ? leadingSpace : '') + camelParts[c];
        var subRes = splitEnglishWord(sub, vocabBoost);
        for (var k = 0; k < subRes.length; k++) out.push(subRes[k]);
      }
      return out;
    }
    if (word.length <= (vocabBoost ? 7 : 6)) {
      return [piece];
    }
    for (var i = 0; i < EN_SUFFIXES.length; i++) {
      var suf = EN_SUFFIXES[i];
      if (low.length > suf.length + 2 && low.slice(low.length - suf.length) === suf) {
        var stem = word.slice(0, word.length - suf.length);
        var tail = word.slice(word.length - suf.length);
        return splitEnglishWord(leadingSpace + stem, vocabBoost).concat([tail]);
      }
    }
    var mid = Math.ceil(word.length * 0.56);
    return [leadingSpace + word.slice(0, mid), word.slice(mid)];
  }

  function tokenizeBpe(text, spec) {
    var s = String(text || '');
    if (!s) return [];
    var rawPieces = [];
    var i = 0;
    var n = s.length;

    while (i < n) {
      var ch = s.charAt(i);

      // Newlines
      if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && s.charAt(i + 1) === '\n') {
          rawPieces.push({ text: '\r\n', kind: 'ws' });
          i += 2;
        } else {
          rawPieces.push({ text: ch, kind: 'ws' });
          i += 1;
        }
        continue;
      }

      // Indentation spaces (modern BPE merges 2-4 spaces)
      if (ch === ' ' || ch === '\t') {
        var j = i;
        while (j < n && s.charAt(j) === ' ') j++;
        var spaceCount = j - i;
        if (spaceCount >= 2) {
          while (spaceCount > 0) {
            var take = Math.min(spaceCount, 4);
            rawPieces.push({ text: s.slice(i, i + take), kind: 'ws' });
            i += take;
            spaceCount -= take;
          }
          continue;
        }
        // Single space followed by ASCII word merges as leading space
        if (ch === ' ' && i + 1 < n && /[A-Za-z]/.test(s.charAt(i + 1))) {
          var wEnd = i + 1;
          while (wEnd < n && /[A-Za-z]/.test(s.charAt(wEnd))) wEnd++;
          var engParts = splitEnglishWord(s.slice(i, wEnd), (spec.enVocabTier || 2) >= 3);
          for (var ep = 0; ep < engParts.length; ep++) {
            rawPieces.push({ text: engParts[ep], kind: 'en' });
          }
          i = wEnd;
          continue;
        }
        // Single space followed by common JSON/code punctuation
        if (ch === ' ' && i + 1 < n && (s.charAt(i + 1) === '"' || s.charAt(i + 1) === '[' || s.charAt(i + 1) === '{') && spec.id !== 'llama3') {
          rawPieces.push({ text: s.slice(i, i + 2), kind: 'punct' });
          i += 2;
          continue;
        }
        rawPieces.push({ text: ch, kind: 'ws' });
        i += 1;
        continue;
      }

      // ASCII word
      if (/[A-Za-z]/.test(ch)) {
        var aEnd = i + 1;
        while (aEnd < n && /[A-Za-z]/.test(s.charAt(aEnd))) aEnd++;
        var aParts = splitEnglishWord(s.slice(i, aEnd), (spec.enVocabTier || 2) >= 3);
        for (var ap = 0; ap < aParts.length; ap++) {
          rawPieces.push({ text: aParts[ap], kind: 'en' });
        }
        i = aEnd;
        continue;
      }

      // Digits: Qwen splits 1-by-1; o200k & LLaMA-3 merge 1-3 digits
      if (/[0-9]/.test(ch)) {
        var dEnd = i + 1;
        while (dEnd < n && /[0-9]/.test(s.charAt(dEnd))) dEnd++;
        var digits = s.slice(i, dEnd);
        var chunk = spec.digitChunk || 3;
        for (var d = 0; d < digits.length; d += chunk) {
          rawPieces.push({ text: digits.slice(d, d + chunk), kind: 'num' });
        }
        i = dEnd;
        continue;
      }

      // CJK characters (calibrated to real Qwen2.5/3 152K > o200k 200K > LLaMA-3 128K CJK merge density)
      if (isCjkChar(ch)) {
        var quad = i + 4 <= n ? s.slice(i, i + 4) : '';
        var tri = i + 3 <= n ? s.slice(i, i + 3) : '';
        var bi = i + 2 <= n ? s.slice(i, i + 2) : '';
        var nextQuad = i + 5 <= n ? s.slice(i + 1, i + 5) : '';
        var nextTri = i + 4 <= n ? s.slice(i + 1, i + 4) : '';
        var nextBi = i + 3 <= n ? s.slice(i + 1, i + 3) : '';

        if (spec.cjkMergeTier >= 3) {
          if (quad && CJK_4_WORDS_QWEN[quad]) {
            rawPieces.push({ text: quad, kind: 'cjk' });
            i += 4;
            continue;
          }
          if (tri && CJK_3_WORDS_QWEN[tri]) {
            rawPieces.push({ text: tri, kind: 'cjk' });
            i += 3;
            continue;
          }
          if (bi && CJK_2_WORDS_QWEN[bi]) {
            rawPieces.push({ text: bi, kind: 'cjk' });
            i += 2;
            continue;
          }
          var nextHasQwenWord = (nextQuad && CJK_4_WORDS_QWEN[nextQuad]) ||
            (nextTri && CJK_3_WORDS_QWEN[nextTri]) ||
            (nextBi && CJK_2_WORDS_QWEN[nextBi]);
          if (bi && isCjkChar(bi.charAt(1)) && !nextHasQwenWord) {
            // Qwen2.5/3 152K merges ~35% of remaining adjacent fluent CJK pairs without breaking known words
            var qHash = fnv1aHash('qwen-pair:' + bi) % 20;
            if (qHash < 7) {
              rawPieces.push({ text: bi, kind: 'cjk' });
              i += 2;
              continue;
            }
          }
        } else if (spec.cjkMergeTier === 2) {
          if (bi && CJK_2_WORDS_O200K[bi]) {
            rawPieces.push({ text: bi, kind: 'cjk' });
            i += 2;
            continue;
          }
          var nextHasO200kWord = Boolean(nextBi && CJK_2_WORDS_O200K[nextBi]);
          if (bi && isCjkChar(bi.charAt(1)) && !nextHasO200kWord && !RARE_CJK_CHARS_O200K[ch] && !RARE_CJK_CHARS_O200K[bi.charAt(1)]) {
            // GPT-4o o200k merges ~10% of remaining everyday CJK pairs without breaking known words
            var oHash = fnv1aHash('o200k-pair:' + bi) % 20;
            if (oHash < 2) {
              rawPieces.push({ text: bi, kind: 'cjk' });
              i += 2;
              continue;
            }
          }
        } else if (spec.cjkMergeTier === 1) {
          if (bi && CJK_2_WORDS_LLAMA[bi]) {
            rawPieces.push({ text: bi, kind: 'cjk' });
            i += 2;
            continue;
          }
        }

        // UTF-8 byte-level fallback for rarer CJK characters on English-heavy / multilingual vocabs
        var doByteSplit = false;
        if (spec.rareCjkByteSplit === 'rare' && RARE_CJK_CHARS_O200K[ch]) {
          doByteSplit = true;
        } else if (spec.rareCjkByteSplit === 'medium') {
          if (RARE_CJK_CHARS_LLAMA[ch]) {
            doByteSplit = true;
          } else if (!LLAMA_SAFE_CJK[ch]) {
            // LLaMA-3 128K falls back to multi-byte UTF-8 tokens on lower-frequency CJK chars
            doByteSplit = (fnv1aHash('llama-cjk:' + ch) % 10) < 6;
          }
        }
        if (doByteSplit) {
          var cBytes = utf8Bytes(ch);
          rawPieces.push({ text: ch, displayOverride: ch + ' [B0..1]', bytesOverride: cBytes.slice(0, 2), kind: 'byte' });
          rawPieces.push({ text: '', displayOverride: '[B2]', bytesOverride: cBytes.slice(2), kind: 'byte' });
          i += 1;
          continue;
        }

        rawPieces.push({ text: ch, kind: 'cjk' });
        i += 1;
        continue;
      }

      // Common JSON/code punctuation digraphs (": ", ", ", "==", "!=", "->")
      var two = i + 2 <= n ? s.slice(i, i + 2) : '';
      var three = i + 3 <= n ? s.slice(i, i + 3) : '';
      if ((three === '": ' || three === '", ') && spec.id === 'o200k') {
        rawPieces.push({ text: three, kind: 'punct' });
        i += 3;
        continue;
      }
      if (two === '":' || two === '",' || two === ', ' || two === ': ' || two === '==' || two === '!=' || two === '->' || two === '={' || two === '{"' || two === '"}' || two === '):') {
        rawPieces.push({ text: two, kind: 'punct' });
        i += 2;
        continue;
      }

      rawPieces.push({ text: ch, kind: 'punct' });
      i += 1;
    }

    // Assign deterministic realistic token IDs and byte metadata
    var tokens = [];
    for (var t = 0; t < rawPieces.length; t++) {
      var item = rawPieces[t];
      var bArr = item.bytesOverride || utf8Bytes(item.text);
      var key = spec.id + '|' + (item.displayOverride || item.text);
      var h = fnv1aHash(key);
      var id;
      if (item.kind === 'byte') {
        id = 128 + (h % 256);
      } else if (item.kind === 'ws' || item.kind === 'punct') {
        id = 10 + (h % 1400);
      } else if (item.kind === 'en' && EN_COMMON_WHOLE[item.text.trim().toLowerCase()]) {
        id = 260 + (h % 8200);
      } else {
        id = 2000 + (h % Math.max(1000, spec.vocabSize - 2500));
      }
      var isNl = item.text === '\n' || item.text === '\r\n' || item.text === '\r';
      var isSpaceRun = /^ +$/.test(item.text);
      tokens.push({
        idx: t,
        text: item.text,
        display: item.displayOverride || formatTokenDisplay(item.text),
        inspectDisplay: item.displayOverride || formatInspectDisplay(item.text),
        id: id,
        byteLen: bArr.length,
        hex: bytesToHex(bArr),
        kind: item.kind,
        isNewline: isNl,
        isSpace: isSpaceRun,
        wsLen: isSpaceRun ? item.text.length : 0
      });
    }
    return tokens;
  }

  function formatTokenDisplay(raw) {
    if (raw === '\n' || raw === '\r\n' || raw === '\r') return '↵';
    if (/^ +$/.test(raw)) {
      return raw.replace(/ /g, '·');
    }
    if (raw === '\t') return '⇥';
    return raw.replace(/\n/g, '↵');
  }

  function formatInspectDisplay(raw) {
    if (raw === '\n' || raw === '\r\n' || raw === '\r') return '↵ (Newline)';
    if (raw === ' ') return '␣ (Space)';
    if (/^ {2,}$/.test(raw)) return '␣×' + raw.length + ' (Indent)';
    if (raw === '\t') return '⇥ (Tab)';
    if (raw.charAt(0) === ' ') return '␣' + raw.slice(1);
    return raw.replace(/\n/g, '↵');
  }

  function tokenKindLabel(kind) {
    if (kind === 'cjk') return '中文合并词元';
    if (kind === 'en') return '英文子词';
    if (kind === 'num') return '数字切分';
    if (kind === 'byte') return 'UTF-8 字节回退';
    if (kind === 'ws') return '空白控制符';
    return '标点 / 语法';
  }

  function countCjkChars(str) {
    var s = String(str || '');
    var n = 0;
    for (var i = 0; i < s.length; i++) {
      if (isCjkChar(s.charAt(i))) n++;
    }
    return n;
  }

  function formatHexCellsHtml(hexStr) {
    var parts = String(hexStr || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '<span class="sqx-labs-hex-byte">—</span>';
    return parts.map(function (b) {
      return '<span class="sqx-labs-hex-byte">' + esc(b) + '</span>';
    }).join('');
  }

  /* ============================================================================
     LAB 2 DATA & SAMPLING MATH (Sampling Distribution Lab)
     ============================================================================ */

  var SAMPLING_PROMPTS = [
    {
      id: 'mla-kv',
      label: 'MLA 显存优化',
      prefix: '「在 DeepSeek-V3 推理阶段，为了降低 KV Cache 显存，最关键的架构创新是 ',
      suffix: '」',
      candidates: [
        { token: 'MLA', logit: 6.85 },
        { token: '低秩压缩', logit: 5.75 },
        { token: '潜在向量', logit: 5.05 },
        { token: 'GQA', logit: 4.35 },
        { token: 'KV 量化', logit: 3.70 },
        { token: '权重吸收', logit: 3.15 },
        { token: '分页缓存', logit: 2.55 },
        { token: '稀疏路由', logit: 1.95 },
        { token: '滑窗局部', logit: 1.30 },
        { token: '重计算', logit: 0.75 }
      ]
    },
    {
      id: 'moe-balance',
      label: 'MoE 负载均衡',
      prefix: '「为避免路由坍塌且不损伤语言建模精度，DeepSeek-V3 在 MoE 门控中引入了 ',
      suffix: '」',
      candidates: [
        { token: '无辅助损失', logit: 6.45 },
        { token: '动态偏置', logit: 6.00 },
        { token: '共享专家', logit: 5.15 },
        { token: '细粒度切分', logit: 4.40 },
        { token: 'Top-K 门控', logit: 3.65 },
        { token: '容量因子', logit: 2.90 },
        { token: '负载均衡项', logit: 2.35 },
        { token: '随机丢弃', logit: 1.55 },
        { token: '软合并', logit: 1.05 },
        { token: '稠密旁路', logit: 0.45 }
      ]
    },
    {
      id: 'code-sdpa',
      label: 'PyTorch 代码补全',
      prefix: 'scores = (q @ k.transpose(-2, -1)) / math.',
      suffix: '(d_k)',
      candidates: [
        { token: 'sqrt', logit: 7.70 },
        { token: 'pow', logit: 4.25 },
        { token: 'isqrt', logit: 3.35 },
        { token: 'exp', logit: 2.70 },
        { token: 'log', logit: 2.15 },
        { token: 'fabs', logit: 1.50 },
        { token: 'prod', logit: 1.05 },
        { token: 'floor', logit: 0.60 },
        { token: 'ceil', logit: 0.20 },
        { token: 'sin', logit: -0.25 }
      ]
    }
  ];

  function computeSamplingDist(candidates, temperature, topK, topP) {
    var n = candidates.length;
    var T = Number(temperature);
    var k = Math.max(1, Math.min(n, Math.round(Number(topK) || n)));
    var pThresh = clamp(topP, 0.1, 1.0);

    var sorted = candidates.map(function (c, i) {
      return { origIdx: i, token: c.token, logit: c.logit };
    }).sort(function (a, b) {
      return b.logit - a.logit;
    });

    // Greedy argmax when T == 0
    if (T <= 0.001) {
      var greedyRows = sorted.map(function (c, rank) {
        var kept = rank === 0;
        return {
          token: c.token,
          logit: c.logit,
          prob: kept ? 1 : 0,
          rawProb: kept ? 1 : 0,
          kept: kept,
          pruneReason: kept ? '' : 'Greedy 跳过'
        };
      });
      return {
        rows: greedyRows,
        entropy: 0,
        entropyNats: 0,
        maxEntropyNats: Math.log(Math.max(2, n)),
        effVocab: 1,
        keptCount: 1,
        isGreedy: true
      };
    }

    // 1. Raw scaled softmax for reference
    var maxL = sorted[0].logit;
    var rawExps = [];
    var rawSum = 0;
    for (var i = 0; i < n; i++) {
      var e = Math.exp((sorted[i].logit - maxL) / T);
      rawExps.push(e);
      rawSum += e;
    }

    // 2. Apply Top-K then Softmax over Top-K survivors
    var kSum = 0;
    for (var j = 0; j < k; j++) kSum += rawExps[j];
    var afterK = [];
    for (var r = 0; r < n; r++) {
      afterK.push(r < k ? rawExps[r] / kSum : 0);
    }

    // 3. Apply Top-P (Nucleus): keep smallest prefix whose cumulative prob >= topP (always keep rank 0)
    var cum = 0;
    var keptMask = [];
    var keptSum = 0;
    for (var m = 0; m < n; m++) {
      if (m >= k) {
        keptMask.push({ kept: false, reason: 'Top-K 截断' });
      } else if (m === 0 || cum < pThresh - 1e-9) {
        keptMask.push({ kept: true, reason: '' });
        keptSum += afterK[m];
        cum += afterK[m];
      } else {
        keptMask.push({ kept: false, reason: 'Top-P 截断' });
        cum += afterK[m];
      }
    }

    // 4. Final normalized distribution + Shannon entropy H (bits & nats) + exp(H)
    var entropyBits = 0;
    var entropyNats = 0;
    var keptCount = 0;
    var rows = [];
    for (var idx = 0; idx < n; idx++) {
      var isKept = keptMask[idx].kept;
      var prob = isKept && keptSum > 0 ? afterK[idx] / keptSum : 0;
      if (isKept) {
        keptCount++;
        if (prob > 1e-12) {
          var negP = -prob;
          entropyBits += negP * (Math.log(prob) / Math.LN2);
          entropyNats += negP * Math.log(prob);
        }
      }
      rows.push({
        token: sorted[idx].token,
        logit: sorted[idx].logit,
        prob: prob,
        rawProb: rawExps[idx] / rawSum,
        kept: isKept,
        pruneReason: keptMask[idx].reason
      });
    }

    var safeNats = Math.max(0, entropyNats);
    return {
      rows: rows,
      entropy: Math.max(0, entropyBits),
      entropyNats: safeNats,
      maxEntropyNats: Math.log(Math.max(2, n)),
      effVocab: Math.exp(safeNats),
      keptCount: keptCount,
      isGreedy: false
    };
  }

  function sampleOneIndex(rows) {
    var u = Math.random();
    var acc = 0;
    for (var i = 0; i < rows.length; i++) {
      acc += rows[i].prob;
      if (u <= acc) return i;
    }
    for (var j = rows.length - 1; j >= 0; j--) {
      if (rows[j].prob > 0) return j;
    }
    return 0;
  }

  /* ============================================================================
     LAB 3 DATA & KV / MASK CALCULATOR (Attention Compression & Mask)
     ============================================================================ */

  var ATTN_TOKENS = ['[SYS]', '深度', '求索', '采用', 'MLA', '压缩', 'KV', '缓存'];

  var MASK_MODES = [
    { id: 'causal', label: 'Causal 下三角', short: 'Causal 下三角' },
    { id: 'swa', label: 'Sliding Window 滑窗 W=3', short: '滑窗 W=3' },
    { id: 'prefix', label: 'Prefix-LM 前缀双向', short: 'Prefix-LM' },
    { id: 'mla', label: 'MLA 潜向量吸收', short: 'MLA 潜向量' }
  ];

  function computeKvBars(layers, nq, seqLen, precision) {
    var dh = 128;
    var bytes = precision === 'FP8' ? 1 : 2;
    var mhaB = 2 * layers * nq * dh * bytes;
    var gqaKv = Math.min(8, nq);
    var gqaB = 2 * layers * gqaKv * dh * bytes;
    var mqaB = 2 * layers * 1 * dh * bytes;
    var mlaB = layers * (512 + 64) * bytes;

    var specs = [
      {
        id: 'mha',
        name: 'MHA 标准多头',
        tag: nq + ' KV 头',
        bytesPerTok: mhaB,
        colorVar: 'var(--labs-ink-3)',
        note: '每个查询头独立缓存 K 与 V，长上下文下 KV 显存随头数线性暴涨。'
      },
      {
        id: 'gqa',
        name: 'GQA-8KV 分组查询',
        tag: gqaKv + ' KV 头',
        bytesPerTok: gqaB,
        colorVar: 'var(--co-meta, #0e84a2)',
        note: '每 ' + Math.round(nq / gqaKv) + ' 个 Q 头共享 1 组 KV 头，Llama-3 / Qwen 主流折中方案。'
      },
      {
        id: 'mqa',
        name: 'MQA-1KV 单键值头',
        tag: '1 KV 头',
        bytesPerTok: mqaB,
        colorVar: 'var(--co-anthropic, #d4881a)',
        note: '全查询头共用 1 组键值，显存极省但超大规模下表达能力易受限。'
      },
      {
        id: 'mla',
        name: 'MLA 低秩潜向量 (512+64)',
        tag: '576 维/层',
        bytesPerTok: mlaB,
        colorVar: 'var(--co-deepseek, #3961df)',
        highlight: true,
        note: '每层仅缓存 512 维联合潜在向量与 64 维解耦 RoPE 键，推理吸收后兼得压缩与精度。'
      }
    ];

    var gibDenom = 1024 * 1024 * 1024;
    return specs.map(function (sp) {
      var kib = sp.bytesPerTok / 1024;
      var totalGiB = (sp.bytesPerTok * seqLen) / gibDenom;
      var pct = (sp.bytesPerTok / mhaB) * 100;
      var ratio = mhaB / Math.max(sp.bytesPerTok, 1);
      return {
        id: sp.id,
        name: sp.name,
        tag: sp.tag,
        kibPerTok: kib,
        totalGiB: totalGiB,
        pct: pct,
        ratio: ratio,
        colorVar: sp.colorVar,
        highlight: Boolean(sp.highlight),
        note: sp.note
      };
    });
  }

  function computeAttentionRowWeights(mode, row) {
    var logits = [];
    var maxL = -Infinity;
    for (var col = 0; col < 8; col++) {
      var ev = evaluateMaskCell(mode, row, col);
      if (!ev.can) {
        logits.push(-Infinity);
        continue;
      }
      var dist = Math.abs(row - col);
      var l = -0.34 * dist;
      if (col === 0) l += 0.55; // Attention sink on [SYS]
      if (col === row) l += 0.42; // Self-attention peak
      if ((row === 7 && (col === 4 || col === 6)) || (row === 6 && col === 4) || (row === 5 && col === 4)) {
        l += 0.72; // Semantic link: 缓存/KV/压缩 -> MLA
      }
      if (row === 2 && col === 1) l += 0.65; // 深度 -> 求索
      if (mode === 'mla') l += 0.08 * (col === 4 ? 1 : 0);
      logits.push(l);
      if (l > maxL) maxL = l;
    }
    var exps = [];
    var sum = 0;
    for (var i = 0; i < 8; i++) {
      if (logits[i] === -Infinity) {
        exps.push(0);
      } else {
        var e = Math.exp(logits[i] - maxL);
        exps.push(e);
        sum += e;
      }
    }
    var weights = [];
    for (var j = 0; j < 8; j++) {
      weights.push(sum > 0 ? exps[j] / sum : 0);
    }
    return weights;
  }

  function evaluateMaskCell(mode, row, col) {
    var qTok = ATTN_TOKENS[row];
    var kTok = ATTN_TOKENS[col];
    var qLbl = 'Query t' + row + '「' + qTok + '」';
    var kLbl = 'Key t' + col + '「' + kTok + '」';

    if (mode === 'causal') {
      var can = col <= row;
      return {
        can: can,
        cls: can ? 'is-on' : '',
        symbol: can ? '1' : '0',
        verdictLabel: can ? '因果可见' : '因果掩码遮蔽',
        sentence: can
          ? qLbl + ' 关注 ' + kLbl + '：键位置 ' + col + ' ≤ 查询位置 ' + row + '，满足自回归下三角因果可见性，参与 Softmax 归一化加权。'
          : qLbl + ' 无法关注 ' + kLbl + '：键位置 ' + col + ' > 查询位置 ' + row + ' 属未来词元，注意力分数置为 −∞ 以杜绝未来信息泄漏。'
      };
    }

    if (mode === 'swa') {
      var inWin = col <= row && (row - col) < 3;
      if (col > row) {
        return {
          can: false,
          cls: '',
          symbol: '0',
          verdictLabel: '未来掩码遮蔽',
          sentence: qLbl + ' 无法关注 ' + kLbl + '：未来词元（' + col + ' > ' + row + '）被严格因果掩码置 −∞ 屏蔽。'
        };
      }
      if (inWin) {
        return {
          can: true,
          cls: 'is-on',
          symbol: '1',
          verdictLabel: '滑窗内直连',
          sentence: qLbl + ' 关注 ' + kLbl + '：相对距离 ' + (row - col) + ' < 滑窗宽度 W=3，直接命中环形局部 KV 缓冲。'
        };
      }
      return {
        can: false,
        cls: '',
        symbol: '·',
        verdictLabel: '滑窗外驱逐',
        sentence: qLbl + ' 无法直连 ' + kLbl + '：相对距离 ' + (row - col) + ' 超出滑窗 W=3，对应 KV 已被环形缓冲淘汰，仅靠深层叠代间接传递感受野。'
      };
    }

    if (mode === 'prefix') {
      var isPrefixPair = row < 3 && col < 3;
      var canPref = isPrefixPair || col <= row;
      if (isPrefixPair) {
        return {
          can: true,
          cls: 'is-prefix',
          symbol: '↔',
          verdictLabel: '前缀双向可见',
          sentence: qLbl + ' 双向关注 ' + kLbl + '：两者均位于前 3 个前缀词元区（0..2），Prefix-LM 允许系统提示内部全双向交互。'
        };
      }
      if (canPref) {
        return {
          can: true,
          cls: 'is-on',
          symbol: '1',
          verdictLabel: '生成因果可见',
          sentence: qLbl + ' 关注 ' + kLbl + '：生成区（位置 ≥ 3）恢复下三角因果掩码，可回看完整前缀与已生成历史词元。'
        };
      }
      return {
        can: false,
        cls: '',
        symbol: '0',
        verdictLabel: '因果掩码遮蔽',
        sentence: qLbl + ' 无法关注 ' + kLbl + '：位置 ' + col + ' 位于尚未生成的未来步，由因果掩码阻断。'
      };
    }

    // MLA latent absorption mode
    var canMla = col <= row;
    return {
      can: canMla,
      cls: canMla ? 'is-latent' : '',
      symbol: canMla ? 'c' : '0',
      verdictLabel: canMla ? '潜向量吸收' : '因果掩码遮蔽',
      sentence: canMla
        ? qLbl + ' 通过低秩潜向量关注 ' + kLbl + '：推理期将上投影权重 W_UK 吸收至查询侧，直接与位置 ' + col + ' 缓存的 576 维潜状态点积，免去展开多头 KV。'
        : qLbl + ' 无法关注 ' + kLbl + '：MLA 仍严格遵守自回归因果掩码，未来位置 ' + col + ' 置 −∞ 不参与加权。'
    };
  }

  /* ============================================================================
     LAB 4 DATA HELPERS (3-Model Compare Studio)
     ============================================================================ */

  var DEFAULT_COMPARE_KEYS = ['deepseek-v3', 'qwen3-next-80b-a3b', 'llama-4-maverick'];

  function normLookupKey(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function buildBenchmarkMap() {
    var byKey = Object.create(null);
    var byNorm = Object.create(null);

    // 1. Primary source via SQX_NATIVE_DATA.getBenchmarks(500)
    var adapter = global.SQX_NATIVE_DATA;
    var list = (adapter && typeof adapter.getBenchmarks === 'function') ? adapter.getBenchmarks(500) : [];
    for (var i = 0; i < list.length; i++) {
      var b = list[i];
      if (!b || !b.key) continue;
      var rec = {
        key: b.key,
        name: b.name || b.key,
        eci: Number.isFinite(b.eci) ? b.eci : null,
        gpqa: Number.isFinite(b.gpqa) ? b.gpqa : null,
        frontierMath: Number.isFinite(b.frontierMath) ? b.frontierMath : null,
        swe: null,
        sweSource: '',
        lmarena: null
      };
      byKey[b.key] = rec;
      byNorm[normLookupKey(b.key)] = rec;
      if (b.name) byNorm[normLookupKey(b.name)] = rec;
    }

    // 2. Enrich verified coding/SWE & additional scores from global SQX_BENCHMARKS_DATA if present
    var rawBm = global.SQX_BENCHMARKS_DATA;
    if (rawBm && Array.isArray(rawBm.models)) {
      for (var j = 0; j < rawBm.models.length; j++) {
        var rm = rawBm.models[j];
        if (!rm || !rm.k) continue;
        var s = rm.s || {};
        var target = byKey[rm.k] || {
          key: rm.k,
          name: rm.n || rm.k,
          eci: s.eci && Number.isFinite(s.eci.v) ? s.eci.v : null,
          gpqa: s.gpqa_diamond && Number.isFinite(s.gpqa_diamond.v) ? s.gpqa_diamond.v : null,
          frontierMath: s.frontiermath && Number.isFinite(s.frontiermath.v) ? s.frontiermath.v : null,
          swe: null,
          sweSource: '',
          lmarena: null
        };
        if (s.swe_bench_verified && Number.isFinite(s.swe_bench_verified.v)) {
          target.swe = s.swe_bench_verified.v;
          target.sweSource = 'SWE';
        } else if (s.deepswe && Number.isFinite(s.deepswe.v)) {
          target.swe = s.deepswe.v;
          target.sweSource = 'DeepSWE';
        } else if (s.aider_polyglot && Number.isFinite(s.aider_polyglot.v)) {
          target.swe = s.aider_polyglot.v;
          target.sweSource = 'Aider';
        }
        if (s.lmarena_text && Number.isFinite(s.lmarena_text.v)) {
          target.lmarena = s.lmarena_text.v;
        }
        byKey[rm.k] = target;
        byNorm[normLookupKey(rm.k)] = target;
        if (rm.n) byNorm[normLookupKey(rm.n)] = target;
      }
    }

    return { byKey: byKey, byNorm: byNorm };
  }

  function lookupBenchmarkForModel(model, bmIndex) {
    if (!model || !bmIndex) return null;
    if (bmIndex.byKey[model.key]) return bmIndex.byKey[model.key];
    var nk = normLookupKey(model.key);
    if (nk && bmIndex.byNorm[nk]) return bmIndex.byNorm[nk];
    var nn = normLookupKey(model.name);
    if (nn && bmIndex.byNorm[nn]) return bmIndex.byNorm[nn];
    return null;
  }

  function computeKvEfficiencyScore(model) {
    if (!model || model.kvUnknown) return null;
    var kv = Number(model.kvKiB);
    if (!Number.isFinite(kv) || kv < 0) return null;
    if (kv === 0) return 100;
    var raw = 100 - (Math.log(Math.max(kv, 12) / 12) / Math.LN2) / 6.8 * 90;
    return Math.round(clamp(raw, 8, 99));
  }

  function computeContextScore(model) {
    if (!model) return 10;
    var ctx = Math.max(2048, Number(model.contextTokens) || 131072);
    var raw = ((Math.log(ctx) / Math.LN2 - 11) / (21 - 11)) * 100;
    return Math.round(clamp(raw, 10, 100));
  }

  function formatGiB(gib) {
    if (!Number.isFinite(gib)) return '—';
    if (gib < 1) return fmtFixed(gib * 1024, 1) + ' MiB';
    if (gib >= 1024) return fmtFixed(gib / 1024, 2) + ' TiB (' + Math.round(gib) + ' GiB)';
    return fmtFixed(gib, gib >= 100 ? 1 : 2) + ' GiB';
  }

  function pickDefaultModelKeys(models) {
    var keySet = Object.create(null);
    for (var i = 0; i < models.length; i++) keySet[models[i].key] = true;
    var out = [];
    for (var d = 0; d < DEFAULT_COMPARE_KEYS.length; d++) {
      if (keySet[DEFAULT_COMPARE_KEYS[d]]) out.push(DEFAULT_COMPARE_KEYS[d]);
    }
    for (var j = 0; j < models.length && out.length < 3; j++) {
      if (out.indexOf(models[j].key) === -1) out.push(models[j].key);
    }
    return out;
  }

  function resolveSeriesColors(selectedModels) {
    var fallbackPalette = isDarkTheme()
      ? ['#7ca0ff', '#ae8eff', '#3ecae8']
      : ['#3961df', '#7048d6', '#0e84a2'];
    var used = Object.create(null);
    return selectedModels.map(function (m, idx) {
      var c = getThemedCompanyHex(m.company, m.companyHex);
      if (used[c]) {
        // Differentiate two models from the same company cleanly
        var alt = fallbackPalette[(idx + 1) % fallbackPalette.length];
        if (!used[alt]) c = alt;
        else c = isDarkTheme() ? '#f3b652' : '#d4881a';
      }
      used[c] = true;
      return c;
    });
  }

  function buildCompareSvg(selectedModels, bmIndex, isNarrow) {
    var count = selectedModels.length;
    var colors = resolveSeriesColors(selectedModels);
    var slotTags = ['A', 'B', 'C'];

    var dims = [
      {
        label: '综合 ECI',
        items: selectedModels.map(function (m) {
          var bm = lookupBenchmarkForModel(m, bmIndex);
          if (!bm || bm.eci == null) return { pct: null, text: '暂未收录' };
          var pct = clamp(((bm.eci - 80) / (175 - 80)) * 100, 6, 100);
          return { pct: pct, text: fmtFixed(bm.eci, 1) };
        })
      },
      {
        label: '推理 GPQA',
        items: selectedModels.map(function (m) {
          var bm = lookupBenchmarkForModel(m, bmIndex);
          if (!bm || bm.gpqa == null) return { pct: null, text: '暂未收录' };
          return { pct: clamp(bm.gpqa, 4, 100), text: fmtFixed(bm.gpqa, 1) + '%' };
        })
      },
      {
        label: '编程 SWE',
        items: selectedModels.map(function (m) {
          var bm = lookupBenchmarkForModel(m, bmIndex);
          if (!bm || bm.swe == null) return { pct: null, text: '暂未收录' };
          var tag = bm.sweSource && bm.sweSource !== 'SWE' ? ' (' + bm.sweSource + ')' : '';
          return { pct: clamp(bm.swe, 4, 100), text: fmtFixed(bm.swe, 1) + '%' + tag };
        })
      },
      {
        label: '单字 KV 效率',
        items: selectedModels.map(function (m) {
          var score = computeKvEfficiencyScore(m);
          if (score == null) return { pct: null, text: '未公开' };
          return { pct: score, text: m.kv };
        })
      },
      {
        label: '上下文窗口',
        items: selectedModels.map(function (m) {
          return { pct: computeContextScore(m), text: m.context };
        })
      }
    ];

    var W = isNarrow ? 344 : 680;
    var leftPad = isNarrow ? 76 : 108;
    var rightPad = isNarrow ? 82 : 114;
    var plotW = W - leftPad - rightPad;
    var barH = isNarrow ? 9 : 11;
    var barGap = isNarrow ? 4 : 5;
    var groupH = count * barH + (count - 1) * barGap;
    var rowStep = groupH + (isNarrow ? 18 : 20);
    var topPad = isNarrow ? 40 : 38;
    var H = topPad + dims.length * rowStep + 14;

    var gridColor = isDarkTheme() ? 'rgba(255,255,255,0.08)' : 'rgba(29,29,31,0.075)';
    var trackColor = isDarkTheme() ? 'rgba(255,255,255,0.06)' : 'rgba(29,29,31,0.055)';
    var ink1 = isDarkTheme() ? '#f5f5f7' : '#1d1d1f';
    var ink3 = isDarkTheme() ? '#8e919d' : '#6e6e73';
    var ink4 = isDarkTheme() ? '#686b76' : '#86868b';

    var parts = [];
    parts.push('<svg class="sqx-labs-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="多模型五维能力与效率对比图">');

    // Top legend strip
    var legendSlotW = Math.floor((W - 12) / count);
    for (var l = 0; l < count; l++) {
      var lx = 6 + l * legendSlotW;
      var shortName = selectedModels[l].name;
      var maxChars = isNarrow ? (count === 3 ? 9 : 16) : 24;
      if (shortName.length > maxChars) shortName = shortName.slice(0, maxChars - 1) + '…';
      parts.push('<circle cx="' + (lx + 5) + '" cy="13" r="4.5" fill="' + colors[l] + '"></circle>');
      parts.push('<text x="' + (lx + 14) + '" y="17" fill="' + ink1 + '" font-size="' + (isNarrow ? 10.5 : 12) + '" font-weight="600">' + esc(slotTags[l] + ' · ' + shortName) + '</text>');
    }

    // Subtle vertical gridlines (0%, 25%, 50%, 75%, 100%)
    var ticks = [0, 25, 50, 75, 100];
    var gridTop = topPad - 8;
    var gridBot = H - 14;
    for (var t = 0; t < ticks.length; t++) {
      var gx = leftPad + (plotW * ticks[t]) / 100;
      parts.push('<line x1="' + fmtFixed(gx, 1) + '" y1="' + gridTop + '" x2="' + fmtFixed(gx, 1) + '" y2="' + gridBot + '" stroke="' + gridColor + '" stroke-width="1"' + (ticks[t] > 0 && ticks[t] < 100 ? ' stroke-dasharray="2.5 3"' : '') + '></line>');
      if (ticks[t] === 0 || ticks[t] === 50 || ticks[t] === 100) {
        parts.push('<text x="' + fmtFixed(gx, 1) + '" y="' + (H - 2) + '" text-anchor="' + (ticks[t] === 0 ? 'start' : (ticks[t] === 100 ? 'end' : 'middle')) + '" fill="' + ink4 + '" font-size="9.5" class="sqx-labs-num">' + ticks[t] + '%</text>');
      }
    }

    // Dimension groups
    for (var d = 0; d < dims.length; d++) {
      var dim = dims[d];
      var gy = topPad + d * rowStep;
      var midY = gy + groupH / 2 + 4;
      parts.push('<text x="' + (leftPad - 10) + '" y="' + fmtFixed(midY, 1) + '" text-anchor="end" fill="' + ink1 + '" font-size="' + (isNarrow ? 10.5 : 12) + '" font-weight="600">' + esc(dim.label) + '</text>');

      for (var sIdx = 0; sIdx < count; sIdx++) {
        var item = dim.items[sIdx];
        var by = gy + sIdx * (barH + barGap);
        var radius = barH / 2;
        if (item.pct == null) {
          parts.push('<rect x="' + leftPad + '" y="' + by + '" width="' + plotW + '" height="' + barH + '" rx="' + radius + '" fill="none" stroke="' + gridColor + '" stroke-width="1" stroke-dasharray="3 3"></rect>');
          parts.push('<text x="' + (leftPad + plotW + 8) + '" y="' + (by + barH - 1) + '" fill="' + ink4 + '" font-size="' + (isNarrow ? 9.5 : 10.5) + '">' + esc(item.text) + '</text>');
        } else {
          var fillW = Math.max(barH, (plotW * item.pct) / 100);
          parts.push('<rect x="' + leftPad + '" y="' + by + '" width="' + plotW + '" height="' + barH + '" rx="' + radius + '" fill="' + trackColor + '"></rect>');
          parts.push('<rect x="' + leftPad + '" y="' + by + '" width="' + fmtFixed(fillW, 1) + '" height="' + barH + '" rx="' + radius + '" fill="' + colors[sIdx] + '"></rect>');
          parts.push('<text x="' + (leftPad + plotW + 8) + '" y="' + (by + barH - 1) + '" fill="' + ink3 + '" font-size="' + (isNarrow ? 9.5 : 11) + '" font-weight="600" class="sqx-labs-num">' + esc(item.text) + '</text>');
        }
      }
    }

    parts.push('</svg>');
    return parts.join('');
  }

  /* ============================================================================
     MAIN STUDIO CONTROLLER · mount(hostEl, opts)
     ============================================================================ */

  function mount(hostEl, opts) {
    if (!hostEl) {
      return { destroy: function () {}, setLab: function () {}, refresh: function () {} };
    }

    // Tear down previous mount on the same host if present
    if (hostEl.__sqxLabsDestroy && typeof hostEl.__sqxLabsDestroy === 'function') {
      try { hostEl.__sqxLabsDestroy(); } catch (_e) {}
    }

    var cfg = opts && typeof opts === 'object' ? opts : {};
    var isCompact = Boolean(cfg.compact);

    function normalizeLabId(id) {
      return VALID_LABS.indexOf(id) !== -1 ? id : 'tokenizer';
    }

    var initialViewportNarrow = isCompact || (hostEl.clientWidth > 0 && hostEl.clientWidth < 760) || (global.innerWidth > 0 && global.innerWidth < 760);

    var state = {
      activeLab: normalizeLabId(cfg.initialLab),
      // Lab 1: Tokenizer
      tokPresetId: TOK_PRESETS[0].id,
      tokText: TOK_PRESETS[0].text,
      tokModelId: 'qwen',
      tokSelectedIdx: 0,
      // Lab 2: Sampling
      sampPromptId: SAMPLING_PROMPTS[0].id,
      sampTemp: 0.8,
      sampTopK: 6,
      sampTopP: 0.9,
      sampLastPicked: -1,
      sampMcTotal: 0,
      sampMcCounts: null,
      // Lab 3: Attention
      attnLayers: 61,
      attnNq: 128,
      attnSeq: 131072,
      attnPrec: 'BF16',
      attnMaskMode: 'causal',
      attnSelRow: 4,
      attnSelCol: 1,
      // Lab 4: Compare
      cmpModels: [],
      cmpBmIndex: null,
      cmpKeys: [],
      cmpSlotCount: initialViewportNarrow ? 2 : 3
    };

    function loadCompareCatalog() {
      var adapter = global.SQX_NATIVE_DATA;
      var models = (adapter && typeof adapter.getModels === 'function') ? adapter.getModels() : [];
      state.cmpModels = Array.isArray(models) ? models : [];
      state.cmpBmIndex = buildBenchmarkMap();
      var validMap = Object.create(null);
      for (var i = 0; i < state.cmpModels.length; i++) validMap[state.cmpModels[i].key] = true;
      var defaults = pickDefaultModelKeys(state.cmpModels);
      if (!state.cmpKeys.length) {
        state.cmpKeys = defaults;
      } else {
        for (var k = 0; k < 3; k++) {
          if (!state.cmpKeys[k] || !validMap[state.cmpKeys[k]]) {
            state.cmpKeys[k] = defaults[k] || (state.cmpModels[k] ? state.cmpModels[k].key : '');
          }
        }
      }
    }

    loadCompareCatalog();

    // Build root DOM skeleton
    hostEl.innerHTML = '';
    var root = document.createElement('div');
    root.className = 'sqx-labs' + (isCompact ? ' is-compact' : '');
    root.setAttribute('data-sqx-labs', '1');

    var shell = document.createElement('div');
    shell.className = 'sqx-labs-shell';

    var topbar = document.createElement('div');
    topbar.className = 'sqx-labs-topbar';

    var stage = document.createElement('div');
    stage.className = 'sqx-labs-stage';

    shell.appendChild(topbar);
    shell.appendChild(stage);
    root.appendChild(shell);
    hostEl.appendChild(root);

    function notifyToast(msg) {
      if (typeof cfg.showToast === 'function') {
        cfg.showToast(msg);
      }
    }

    var segEl = null;
    var opSlotEl = null;
    var glidingPillCtrl = null;

    function destroyGlidingPill() {
      if (!glidingPillCtrl) return;
      try {
        if (typeof glidingPillCtrl.destroy === 'function') glidingPillCtrl.destroy();
        else if (typeof glidingPillCtrl === 'function') glidingPillCtrl();
      } catch (_e) {}
      glidingPillCtrl = null;
      if (segEl) segEl.classList.remove('has-gliding-pill');
    }

    function attachDesktopGlidingPill() {
      destroyGlidingPill();
      if (isCompact || !segEl) return;
      var beforeCount = segEl.children ? segEl.children.length : 0;
      if (global.SQX_SPRING && typeof global.SQX_SPRING.attachGlidingPill === 'function') {
        try {
          glidingPillCtrl = global.SQX_SPRING.attachGlidingPill(segEl, '.sqx-labs-seg-btn', 'is-active');
        } catch (_e) {
          glidingPillCtrl = null;
        }
      } else if (global.SQX_SPRING && typeof global.SQX_SPRING.attachSlidingIndicator === 'function') {
        try {
          glidingPillCtrl = global.SQX_SPRING.attachSlidingIndicator(segEl, '.sqx-labs-seg-btn', 'sqx-labs-seg-pill');
        } catch (_e) {
          glidingPillCtrl = null;
        }
      }
      if (glidingPillCtrl && segEl.children && segEl.children.length > beforeCount) {
        segEl.classList.add('has-gliding-pill');
      }
    }

    function initTopbar() {
      var segBtns = [];
      for (var i = 0; i < LAB_META.length; i++) {
        var m = LAB_META[i];
        var active = m.id === state.activeLab;
        segBtns.push(
          '<button type="button" class="sqx-labs-seg-btn' + (active ? ' is-active' : '') + '" data-labs-tab="' + m.id + '" role="tab" aria-selected="' + (active ? 'true' : 'false') + '">' +
            '<span class="sqx-labs-seg-label-full">' + esc(m.full) + '</span>' +
            '<span class="sqx-labs-seg-label-short">' + esc(m.short) + '</span>' +
          '</button>'
        );
      }

      topbar.innerHTML =
        '<div class="sqx-labs-seg" role="tablist" aria-label="原理实验室切换">' + segBtns.join('') + '</div>' +
        '<div class="sqx-labs-op-slot" data-labs-op-slot></div>';

      segEl = topbar.querySelector('.sqx-labs-seg');
      opSlotEl = topbar.querySelector('[data-labs-op-slot]');
      attachDesktopGlidingPill();
    }

    function renderTopbar() {
      if (!segEl || !opSlotEl) {
        initTopbar();
      }
      var activeMeta = LAB_META[0];
      var btns = segEl.querySelectorAll('[data-labs-tab]');
      for (var i = 0; i < btns.length; i++) {
        var id = btns[i].getAttribute('data-labs-tab');
        var active = id === state.activeLab;
        btns[i].classList.toggle('is-active', active);
        btns[i].setAttribute('aria-selected', active ? 'true' : 'false');
      }
      for (var j = 0; j < LAB_META.length; j++) {
        if (LAB_META[j].id === state.activeLab) {
          activeMeta = LAB_META[j];
          break;
        }
      }

      if (activeMeta.opSlug && typeof cfg.onOpenOperator === 'function') {
        opSlotEl.innerHTML = '<button type="button" class="sqx-labs-action-link" data-labs-op="' + esc(activeMeta.opSlug) + '">' + esc(activeMeta.opLabel) + ' →</button>';
        opSlotEl.style.display = '';
      } else {
        opSlotEl.innerHTML = '';
        opSlotEl.style.display = 'none';
      }

      if (glidingPillCtrl && typeof glidingPillCtrl.update === 'function') {
        try { glidingPillCtrl.update(); } catch (_e) {}
      }
    }

    /* -------------------- Render Lab 1: BPE Tokenizer -------------------- */

    function updateTokenizerDynamic(refs) {
      var text = state.tokText;
      var charCount = text.length;
      var totalBytes = utf8Bytes(text).length;

      var results = TOKENIZER_SPECS.map(function (sp) {
        var toks = tokenizeBpe(text, sp);
        return { spec: sp, tokens: toks };
      });

      var minTok = Infinity;
      for (var i = 0; i < results.length; i++) {
        if (results[i].tokens.length < minTok) minTok = results[i].tokens.length;
      }

      var activeRes = results[0];
      for (var j = 0; j < results.length; j++) {
        if (results[j].spec.id === state.tokModelId) {
          activeRes = results[j];
          break;
        }
      }

      var tokens = activeRes.tokens;
      if (state.tokSelectedIdx >= tokens.length) {
        state.tokSelectedIdx = Math.max(0, tokens.length - 1);
      }

      refs.metaEl.innerHTML =
        '<span class="sqx-labs-num">字符 <strong>' + charCount + '</strong> · UTF-8 <strong>' + totalBytes + ' B</strong></span>' +
        '<span class="sqx-labs-num">当前视图：<strong>' + esc(activeRes.spec.name) + '</strong> · <strong>' + tokens.length + '</strong> Tokens</span>';

      // Render color-coded pastel token chips (soften whitespace to clean low-contrast micro-gaps)
      if (!tokens.length) {
        refs.canvasEl.innerHTML = '<span class="sqx-labs-card-sub">输入任意中文、英文、代码或 JSON，实时观察 BPE 子词切分边界与跨词表效率差异。</span>';
      } else {
        var maxVis = Math.min(tokens.length, 400);
        var chipHtml = [];
        var tintCursor = 0;
        for (var t = 0; t < maxVis; t++) {
          var tk = tokens[t];
          var isSel = t === state.tokSelectedIdx;
          var tip = (tk.inspectDisplay || tk.display) + ' · Token #' + tk.id + ' · ' + tk.byteLen + ' B · [' + tk.hex + ']';
          if (tk.kind === 'ws') {
            var wsCls = 'sqx-labs-tok-chip is-ws' + (tk.isNewline ? ' is-nl' : ' is-space') + (isSel ? ' is-selected' : '');
            var wsAttr = tk.wsLen > 1 ? ' data-ws-len="' + tk.wsLen + '"' : '';
            chipHtml.push(
              '<button type="button" class="' + wsCls + '" data-tok-idx="' + t + '"' + wsAttr + ' title="' + esc(tip) + '" aria-label="' + esc(tk.inspectDisplay || '空白符') + '">' +
                '<span class="sqx-labs-ws-glyph">' + esc(tk.display) + '</span>' +
              '</button>'
            );
            if (tk.isNewline) {
              chipHtml.push('<span class="sqx-labs-tok-br" aria-hidden="true"></span>');
            }
          } else {
            var tint = tintCursor % 6;
            tintCursor += 1;
            chipHtml.push(
              '<button type="button" class="sqx-labs-tok-chip' + (isSel ? ' is-selected' : '') + '" data-tok-idx="' + t + '" data-tint="' + tint + '" title="' + esc(tip) + '">' +
                esc(tk.display) +
              '</button>'
            );
          }
        }
        if (tokens.length > maxVis) {
          chipHtml.push('<span class="sqx-labs-card-sub">… 其余 ' + (tokens.length - maxVis) + ' 个 Token 已计入下方统计</span>');
        }
        refs.canvasEl.innerHTML = chipHtml.join('');
      }

      // Store latest tokens & cross-family results for quick hover/click inspection
      refs.latestTokens = tokens;
      refs.latestSpec = activeRes.spec;
      refs.latestResults = results;
      refs.latestCharCount = charCount;

      updateTokenizerInspector(refs.inspectorEl, tokens, activeRes.spec, results, charCount);

      // Render 3-Tokenizer comparison strip
      var stripHtml = [];
      for (var s = 0; s < results.length; s++) {
        var r = results[s];
        var cnt = r.tokens.length;
        var ratio = cnt > 0 ? fmtFixed(charCount / cnt, 2) : '—';
        // Simulated 1M calls cost normalized at $1.00 / 1M input tokens (so 1M calls of cnt tokens = cnt * $1.00)
        var simCost = cnt > 0 ? '$' + fmtFixed(cnt * 1.0, 0) : '$0';
        var isBest = cnt > 0 && cnt === minTok;
        var savePct = cnt > 0 && minTok > 0 && !isBest ? Math.round(((cnt - minTok) / cnt) * 100) : 0;
        var activeCard = r.spec.id === state.tokModelId;

        stripHtml.push(
          '<button type="button" class="sqx-labs-tok-card' + (activeCard ? ' is-active' : '') + '" data-tok-model="' + r.spec.id + '">' +
            '<div class="sqx-labs-tok-card-top">' +
              '<div class="sqx-labs-tok-card-id">' +
                '<span class="sqx-labs-ink-dot" style="background:' + esc(r.spec.colorVar) + '" aria-hidden="true"></span>' +
                '<div>' +
                  '<div class="sqx-labs-tok-card-name">' + esc(r.spec.name) + '</div>' +
                  '<div class="sqx-labs-tok-card-vocab">' + esc(r.spec.vocabLabel) + '</div>' +
                '</div>' +
              '</div>' +
              (isBest
                ? '<span class="sqx-labs-tok-badge">最紧凑</span>'
                : (savePct > 0 ? '<span class="sqx-labs-tok-card-vocab sqx-labs-num">多 ' + savePct + '%</span>' : '')) +
            '</div>' +
            '<div class="sqx-labs-tok-stats">' +
              '<div class="sqx-labs-tok-stat">' +
                '<span class="sqx-labs-tok-stat-val sqx-labs-num">' + cnt + '</span>' +
                '<span class="sqx-labs-tok-stat-lbl">Token 数</span>' +
              '</div>' +
              '<div class="sqx-labs-tok-stat">' +
                '<span class="sqx-labs-tok-stat-val sqx-labs-num">' + ratio + '</span>' +
                '<span class="sqx-labs-tok-stat-lbl">字符 / Tok</span>' +
              '</div>' +
              '<div class="sqx-labs-tok-stat">' +
                '<span class="sqx-labs-tok-stat-val sqx-labs-num">' + simCost + '</span>' +
                '<span class="sqx-labs-tok-stat-lbl">1M 调用成本</span>' +
              '</div>' +
            '</div>' +
          '</button>'
        );
      }
      refs.stripEl.innerHTML = stripHtml.join('');
    }

    function updateTokenizerInspector(el, tokens, spec, results, charCount) {
      if (!tokens || !tokens.length) {
        el.innerHTML =
          '<div class="sqx-labs-plate-empty">悬停或点选上方任意 Token 气泡，检视词元序号、UTF-8 十六进制字节与三词表压缩率对照。</div>';
        return;
      }
      var idx = clamp(state.tokSelectedIdx, 0, tokens.length - 1);
      var tk = tokens[idx];
      var allResults = Array.isArray(results) && results.length ? results : [];
      var cCount = Number(charCount) || state.tokText.length;
      var cjkCount = countCjkChars(state.tokText);

      // Cross-family char-to-token compression ratio bar across all 3 families
      var maxRatio = 0.01;
      var bestId = '';
      var qwenCnt = 0;
      var o200kCnt = 0;
      var llamaCnt = 0;
      var familyRows = allResults.map(function (r) {
        var cnt = r.tokens.length;
        var ratio = cnt > 0 ? (cCount / cnt) : 0;
        if (ratio > maxRatio) {
          maxRatio = ratio;
          bestId = r.spec.id;
        }
        if (r.spec.id === 'qwen') qwenCnt = cnt;
        else if (r.spec.id === 'o200k') o200kCnt = cnt;
        else if (r.spec.id === 'llama3') llamaCnt = cnt;
        return { spec: r.spec, cnt: cnt, ratio: ratio };
      });

      var ratioBarsHtml = '';
      if (familyRows.length) {
        ratioBarsHtml =
          '<div class="sqx-labs-plate-ratios" role="group" aria-label="三词表字符压缩率对比">' +
            '<div class="sqx-labs-plate-section-hd">' +
              '<span>跨词表压缩率（字符 / Token · 越高越紧凑）</span>' +
              '<span class="sqx-labs-mono">点选切换视图</span>' +
            '</div>' +
            '<div class="sqx-labs-ratio-list">' +
              familyRows.map(function (fr) {
                var pct = maxRatio > 0 ? clamp((fr.ratio / maxRatio) * 100, 8, 100) : 0;
                var isBest = fr.spec.id === bestId && fr.cnt > 0;
                var isCur = fr.spec.id === spec.id;
                return (
                  '<button type="button" class="sqx-labs-ratio-row' + (isCur ? ' is-current' : '') + (isBest ? ' is-best' : '') + '" data-tok-model="' + esc(fr.spec.id) + '">' +
                    '<span class="sqx-labs-ratio-name">' +
                      '<span class="sqx-labs-ink-dot" style="background:' + esc(fr.spec.colorVar) + '" aria-hidden="true"></span>' +
                      '<span>' + esc(fr.spec.shortName) + '</span>' +
                    '</span>' +
                    '<span class="sqx-labs-ratio-track" aria-hidden="true">' +
                      '<span class="sqx-labs-ratio-fill" style="width:' + fmtFixed(pct, 1) + '%;background:' + esc(fr.spec.colorVar) + '"></span>' +
                    '</span>' +
                    '<span class="sqx-labs-ratio-val sqx-labs-mono">' +
                      (isBest ? '<span class="sqx-labs-best-dot" aria-hidden="true"></span>' : '') +
                      '<strong>' + fmtFixed(fr.ratio, 2) + '</strong>' +
                      '<span class="sqx-labs-ratio-toks">(' + fr.cnt + ' tok)</span>' +
                    '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>';
      }

      var insightText = '';
      if (cjkCount >= 4 && qwenCnt > 0 && llamaCnt > 0 && qwenCnt < llamaCnt) {
        var vsLlama = Math.round(((llamaCnt - qwenCnt) / llamaCnt) * 100);
        var vsGpt = o200kCnt > qwenCnt ? Math.round(((o200kCnt - qwenCnt) / o200kCnt) * 100) : 0;
        insightText =
          '词表机制洞察：Qwen2.5/3（152K CJK 高密词表）将高频 2–4 字中文词整词合并，本段较 LLaMA-3 节省 ' + vsLlama + '% Token' +
          (vsGpt > 0 ? ('、较 GPT-4o 节省 ' + vsGpt + '%') : '') +
          '；英语主导词表在低频汉字上被迫退化为多字节 UTF-8 切分。';
      } else {
        insightText =
          '词表机制洞察：中文语境下 Qwen2.5/3（152K CJK 高密词表）凭借多字中文合并压缩最紧；当前以英文/数字为主，o200k 与 LLaMA-3 的 1–3 位数字合并策略可进一步缩减序列长度。';
      }

      el.innerHTML =
        '<div class="sqx-labs-plate-top">' +
          '<div class="sqx-labs-plate-lead">' +
            '<span class="sqx-labs-plate-idx sqx-labs-mono">TOKEN #' + (idx + 1) + ' / ' + tokens.length + '</span>' +
            '<span class="sqx-labs-tok-inspector-piece">' + esc(tk.inspectDisplay || tk.display) + '</span>' +
            '<span class="sqx-labs-plate-kind' + (tk.kind === 'byte' ? ' is-warn' : '') + '">' + esc(tokenKindLabel(tk.kind)) + '</span>' +
          '</div>' +
          '<div class="sqx-labs-plate-metrics sqx-labs-mono">' +
            '<span class="sqx-labs-plate-cell"><span class="sqx-labs-plate-k">词表 ID</span><strong>' + tk.id + '</strong></span>' +
            '<span class="sqx-labs-plate-cell"><span class="sqx-labs-plate-k">长度</span><strong>' + tk.byteLen + ' B</strong></span>' +
            '<span class="sqx-labs-plate-cell is-hex"><span class="sqx-labs-plate-k">UTF-8 HEX</span><span class="sqx-labs-hex-strip">' + formatHexCellsHtml(tk.hex) + '</span></span>' +
          '</div>' +
        '</div>' +
        ratioBarsHtml +
        '<div class="sqx-labs-plate-insight">' + esc(insightText) + '</div>';
    }

    function renderTokenizerLab() {
      var presetBtns = TOK_PRESETS.map(function (p) {
        var active = p.id === state.tokPresetId && state.tokText === p.text;
        return '<button type="button" class="sqx-labs-chip sqx-labs-chip--inline' + (active ? ' is-active' : '') + '" data-tok-preset="' + p.id + '">' + esc(p.label) + '</button>';
      }).join('');

      stage.innerHTML =
        '<div class="sqx-labs-card">' +
          '<div class="sqx-labs-card-head sqx-labs-card-head--stacked">' +
            '<div class="sqx-labs-card-head-top">' +
              '<div>' +
                '<span class="sqx-labs-eyebrow">LAB 01 · SUBWORD TOKENIZATION</span>' +
                '<h3 class="sqx-labs-card-title sqx-labs-serif-title">BPE 子词切分与词表压缩实验室</h3>' +
                '<p class="sqx-labs-card-sub">支持中英混排、代码与 JSON 实时切分；悬停或点选任意词元检视 UTF-8 字节与三词表压缩率。</p>' +
              '</div>' +
              '<button type="button" class="sqx-labs-inline-clear" data-tok-clear>清空</button>' +
            '</div>' +
            '<div class="sqx-labs-preset-strip" data-tok-presets role="group" aria-label="内置分词样例">' +
              '<span class="sqx-labs-preset-label">样例</span>' +
              presetBtns +
            '</div>' +
          '</div>' +
          '<div class="sqx-labs-textarea-wrap">' +
            '<textarea class="sqx-labs-textarea" data-tok-input rows="3" spellcheck="false" aria-label="输入待分词文本"></textarea>' +
            '<div class="sqx-labs-tok-meta" data-tok-meta></div>' +
          '</div>' +
          '<div class="sqx-labs-tok-canvas" data-tok-canvas aria-label="分词边界预览"></div>' +
          '<div class="sqx-labs-tok-inspector" data-tok-inspector></div>' +
        '</div>' +
        '<div class="sqx-labs-card">' +
          '<div class="sqx-labs-card-head">' +
            '<div>' +
              '<span class="sqx-labs-eyebrow">VOCABULARY BENCHMARK</span>' +
              '<h3 class="sqx-labs-card-title sqx-labs-serif-title">三主流词表实时对照</h3>' +
            '</div>' +
            '<p class="sqx-labs-card-sub">1M 次调用成本按统一基准单价 $1.00 / 1M input tokens 折算，直观衡量纯词表压缩收益（点选切换视图）。</p>' +
          '</div>' +
          '<div class="sqx-labs-tok-strip" data-tok-strip></div>' +
        '</div>';

      var inputEl = stage.querySelector('[data-tok-input]');
      var clearBtnEl = stage.querySelector('[data-tok-clear]');
      inputEl.value = state.tokText;

      var refs = {
        inputEl: inputEl,
        presetsEl: stage.querySelector('[data-tok-presets]'),
        metaEl: stage.querySelector('[data-tok-meta]'),
        canvasEl: stage.querySelector('[data-tok-canvas]'),
        inspectorEl: stage.querySelector('[data-tok-inspector]'),
        stripEl: stage.querySelector('[data-tok-strip]'),
        latestTokens: [],
        latestSpec: TOKENIZER_SPECS[0],
        latestResults: [],
        latestCharCount: 0
      };

      updateTokenizerDynamic(refs);

      inputEl.addEventListener('input', function () {
        state.tokText = inputEl.value;
        state.tokPresetId = '';
        var chips = refs.presetsEl.querySelectorAll('[data-tok-preset]');
        for (var i = 0; i < chips.length; i++) chips[i].classList.remove('is-active');
        updateTokenizerDynamic(refs);
      });

      if (clearBtnEl) {
        clearBtnEl.addEventListener('click', function () {
          state.tokText = '';
          state.tokPresetId = '';
          inputEl.value = '';
          var allC = refs.presetsEl.querySelectorAll('[data-tok-preset]');
          for (var c = 0; c < allC.length; c++) allC[c].classList.remove('is-active');
          haptics('tick');
          updateTokenizerDynamic(refs);
          inputEl.focus();
        });
      }

      refs.presetsEl.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-tok-preset]');
        if (!btn) return;
        var pid = btn.getAttribute('data-tok-preset');
        for (var i = 0; i < TOK_PRESETS.length; i++) {
          if (TOK_PRESETS[i].id === pid) {
            state.tokPresetId = pid;
            state.tokText = TOK_PRESETS[i].text;
            state.tokSelectedIdx = 0;
            inputEl.value = state.tokText;
            var chips = refs.presetsEl.querySelectorAll('[data-tok-preset]');
            for (var j = 0; j < chips.length; j++) {
              chips[j].classList.toggle('is-active', chips[j].getAttribute('data-tok-preset') === pid);
            }
            haptics('pluck');
            updateTokenizerDynamic(refs);
            break;
          }
        }
      });

      refs.canvasEl.addEventListener('click', function (ev) {
        var chip = ev.target.closest('[data-tok-idx]');
        if (!chip) return;
        var idx = Number(chip.getAttribute('data-tok-idx'));
        if (!Number.isFinite(idx)) return;
        state.tokSelectedIdx = idx;
        var prev = refs.canvasEl.querySelector('.sqx-labs-tok-chip.is-selected');
        if (prev) prev.classList.remove('is-selected');
        chip.classList.add('is-selected');
        haptics('tap');
        updateTokenizerInspector(refs.inspectorEl, refs.latestTokens, refs.latestSpec, refs.latestResults, refs.latestCharCount);
      });

      refs.canvasEl.addEventListener('mouseover', function (ev) {
        var chip = ev.target.closest('[data-tok-idx]');
        if (!chip) return;
        var idx = Number(chip.getAttribute('data-tok-idx'));
        if (!Number.isFinite(idx) || idx === state.tokSelectedIdx) return;
        state.tokSelectedIdx = idx;
        var prev = refs.canvasEl.querySelector('.sqx-labs-tok-chip.is-selected');
        if (prev) prev.classList.remove('is-selected');
        chip.classList.add('is-selected');
        updateTokenizerInspector(refs.inspectorEl, refs.latestTokens, refs.latestSpec, refs.latestResults, refs.latestCharCount);
      });

      function handleSwitchTokenizerModel(ev) {
        var card = ev.target.closest('[data-tok-model]');
        if (!card) return;
        var mid = card.getAttribute('data-tok-model');
        if (mid && mid !== state.tokModelId) {
          state.tokModelId = mid;
          state.tokSelectedIdx = 0;
          haptics('pluck');
          updateTokenizerDynamic(refs);
        }
      }

      refs.stripEl.addEventListener('click', handleSwitchTokenizerModel);
      refs.inspectorEl.addEventListener('click', handleSwitchTokenizerModel);
    }

    /* -------------------- Render Lab 2: Sampling Distribution -------------------- */

    function getActiveSamplingPrompt() {
      for (var i = 0; i < SAMPLING_PROMPTS.length; i++) {
        if (SAMPLING_PROMPTS[i].id === state.sampPromptId) return SAMPLING_PROMPTS[i];
      }
      return SAMPLING_PROMPTS[0];
    }

    function syncSliderFill(sliderEl) {
      if (!sliderEl || !sliderEl.style) return;
      var min = Number(sliderEl.min) || 0;
      var max = Number(sliderEl.max) || 1;
      var val = Number(sliderEl.value) || 0;
      var pct = max > min ? clamp(((val - min) / (max - min)) * 100, 0, 100) : 0;
      sliderEl.style.setProperty('--range-pct', pct.toFixed(1) + '%');
    }

    function updateSamplingDynamic(refs, animateMcFromZero) {
      var promptObj = getActiveSamplingPrompt();
      var dist = computeSamplingDist(promptObj.candidates, state.sampTemp, state.sampTopK, state.sampTopP);
      refs.latestDist = dist;

      // Update slider readouts & track fills
      refs.tempValEl.textContent = state.sampTemp <= 0.001 ? '0.00 · Greedy' : state.sampTemp.toFixed(2);
      refs.kValEl.textContent = String(state.sampTopK) + ' / 10';
      refs.pValEl.textContent = state.sampTopP.toFixed(2);
      if (refs.tempRangeEl) syncSliderFill(refs.tempRangeEl);
      if (refs.kRangeEl) syncSliderFill(refs.kRangeEl);
      if (refs.pRangeEl) syncSliderFill(refs.pRangeEl);

      // Update prompt blank fill
      var blankText = '___';
      if (state.sampLastPicked >= 0 && dist.rows[state.sampLastPicked]) {
        blankText = dist.rows[state.sampLastPicked].token;
      }
      refs.promptBoxEl.innerHTML =
        esc(promptObj.prefix) +
        '<span class="sqx-labs-prompt-blank">' + esc(blankText) + '</span>' +
        esc(promptObj.suffix);

      // KPIs: Shannon Entropy H(p) (nats & bits), Effective Vocab exp(H), Kept count
      var hNats = Number.isFinite(dist.entropyNats) ? dist.entropyNats : (dist.entropy * Math.LN2);
      var hNormPct = dist.maxEntropyNats > 0 ? clamp((hNats / dist.maxEntropyNats) * 100, 0, 100) : 0;
      var regime = dist.isGreedy ? '确定性贪婪' : (dist.effVocab <= 2.2 ? '低熵收敛' : (dist.effVocab <= 5.5 ? '均衡探索' : '高熵发散'));

      refs.kpiEntropyEl.textContent = hNats.toFixed(2) + ' nats';
      if (refs.kpiEntropySubEl) refs.kpiEntropySubEl.textContent = dist.entropy.toFixed(2) + ' bits';
      refs.kpiVocabEl.textContent = dist.effVocab.toFixed(2);
      refs.kpiKeptEl.textContent = dist.keptCount + ' / 10';

      // Precision Shannon Entropy H(p) & Effective Vocab exp(H) live telemetry badge
      if (refs.entropyBadgeEl) {
        refs.entropyBadgeEl.innerHTML =
          '<div class="sqx-labs-entropy-row">' +
            '<span class="sqx-labs-entropy-pair sqx-labs-mono">' +
              '<span class="sqx-labs-entropy-k">H(p)</span>' +
              '<strong>' + hNats.toFixed(2) + '</strong>' +
              '<span class="sqx-labs-entropy-unit">nats (' + dist.entropy.toFixed(2) + ' bits)</span>' +
            '</span>' +
            '<span class="sqx-labs-entropy-sep" aria-hidden="true">·</span>' +
            '<span class="sqx-labs-entropy-pair sqx-labs-mono">' +
              '<span class="sqx-labs-entropy-k">exp(H)</span>' +
              '<strong>' + dist.effVocab.toFixed(2) + '</strong>' +
              '<span class="sqx-labs-entropy-unit">有效词表</span>' +
            '</span>' +
            '<span class="sqx-labs-entropy-regime">' + esc(regime) + '</span>' +
          '</div>' +
          '<div class="sqx-labs-entropy-gauge" aria-hidden="true">' +
            '<div class="sqx-labs-entropy-gauge-fill" style="width:' + fmtFixed(hNormPct, 1) + '%"></div>' +
          '</div>';
      }

      // Draw feedback banner
      var hasMc = state.sampMcTotal > 0 && Array.isArray(state.sampMcCounts);
      if (hasMc) {
        var maxDiff = 0;
        var topEmpIdx = 0;
        for (var m = 0; m < dist.rows.length; m++) {
          var empP = (state.sampMcCounts[m] || 0) / state.sampMcTotal;
          var diff = Math.abs(empP - dist.rows[m].prob);
          if (diff > maxDiff) maxDiff = diff;
          if ((state.sampMcCounts[m] || 0) > (state.sampMcCounts[topEmpIdx] || 0)) topEmpIdx = m;
        }
        refs.bannerEl.style.display = 'flex';
        refs.bannerEl.innerHTML =
          '<span>蒙特卡洛 <strong>' + state.sampMcTotal + ' 次</strong> 实测：最高频「' + esc(dist.rows[topEmpIdx].token) + '」(' + (state.sampMcCounts[topEmpIdx] || 0) + '次) · 最大偏差 ±' + (maxDiff * 100).toFixed(1) + '%</span>' +
          '<button type="button" class="sqx-labs-btn is-ghost" data-samp-reset-mc>清除统计</button>';
      } else if (state.sampLastPicked >= 0 && dist.rows[state.sampLastPicked]) {
        var picked = dist.rows[state.sampLastPicked];
        refs.bannerEl.style.display = 'flex';
        refs.bannerEl.innerHTML =
          '<span>单次抽样命中：<strong>「' + esc(picked.token) + '」</strong> · 当前理论概率 ' + (picked.prob * 100).toFixed(1) + '%</span>';
      } else {
        refs.bannerEl.style.display = 'none';
      }

      // Smooth in-place update of all 10 probability & Monte-Carlo histogram bars
      var pendingEmpWidths = [];
      for (var i = 0; i < dist.rows.length; i++) {
        var r = dist.rows[i];
        var rowEl = refs.rowEls[i];
        if (!rowEl) continue;

        rowEl.classList.toggle('is-pruned', !r.kept);
        rowEl.classList.toggle('is-picked', i === state.sampLastPicked);

        rowEl.tokNameEl.textContent = r.token;
        rowEl.tokLogitEl.textContent = 'z=' + r.logit.toFixed(2);

        var pct = r.prob * 100;
        var visW = r.kept ? Math.max(pct, pct > 0.05 ? 1.5 : 0) : Math.max(r.rawProb * 100, 1.5);
        rowEl.theoFillEl.style.width = fmtFixed(visW, 2) + '%';
        rowEl.theoFillEl.classList.toggle('is-pruned', !r.kept);

        rowEl.pctMainEl.textContent = pct.toFixed(1) + '%';

        if (hasMc) {
          var empCnt = state.sampMcCounts[i] || 0;
          var empPct = (empCnt / state.sampMcTotal) * 100;
          var wasHidden = rowEl.empTrackEl.style.display === 'none';
          rowEl.empTrackEl.style.display = 'block';
          if (animateMcFromZero || wasHidden) {
            rowEl.empFillEl.style.width = '0%';
            pendingEmpWidths.push({ el: rowEl.empFillEl, w: fmtFixed(empPct, 2) + '%' });
          } else {
            rowEl.empFillEl.style.width = fmtFixed(empPct, 2) + '%';
          }
          rowEl.pctSubEl.textContent = '实测 ' + empPct.toFixed(0) + '% (' + empCnt + ')';
          rowEl.pctSubEl.className = 'sqx-labs-prob-pct-sub is-emp sqx-labs-num';
        } else {
          rowEl.empTrackEl.style.display = 'none';
          rowEl.empFillEl.style.width = '0%';
          rowEl.pctSubEl.textContent = r.kept ? '已保留' : r.pruneReason;
          rowEl.pctSubEl.className = 'sqx-labs-prob-pct-sub';
        }
      }

      if (pendingEmpWidths.length) {
        var applyEmp = function () {
          for (var pw = 0; pw < pendingEmpWidths.length; pw++) {
            pendingEmpWidths[pw].el.style.width = pendingEmpWidths[pw].w;
          }
        };
        if (typeof global.requestAnimationFrame === 'function') {
          global.requestAnimationFrame(function () {
            global.requestAnimationFrame(applyEmp);
          });
        } else {
          applyEmp();
        }
      }
    }

    function renderSamplingLab() {
      var promptChips = SAMPLING_PROMPTS.map(function (p) {
        return '<button type="button" class="sqx-labs-chip sqx-labs-chip--inline' + (p.id === state.sampPromptId ? ' is-active' : '') + '" data-samp-prompt="' + p.id + '">' + esc(p.label) + '</button>';
      }).join('');

      var rowsHtml = [];
      for (var i = 0; i < 10; i++) {
        rowsHtml.push(
          '<div class="sqx-labs-prob-row" data-prob-row="' + i + '">' +
            '<div class="sqx-labs-prob-tok">' +
              '<span class="sqx-labs-prob-tok-name" data-tok-name></span>' +
              '<span class="sqx-labs-prob-tok-logit sqx-labs-mono" data-tok-logit></span>' +
            '</div>' +
            '<div class="sqx-labs-prob-bars">' +
              '<div class="sqx-labs-bar-track"><div class="sqx-labs-bar-fill" data-theo-fill style="width:0%"></div></div>' +
              '<div class="sqx-labs-bar-track is-emp" data-emp-track style="display:none"><div class="sqx-labs-bar-fill is-emp" data-emp-fill style="width:0%"></div></div>' +
            '</div>' +
            '<div class="sqx-labs-prob-pct">' +
              '<span class="sqx-labs-prob-pct-main sqx-labs-num" data-pct-main>0.0%</span>' +
              '<span class="sqx-labs-prob-pct-sub" data-pct-sub></span>' +
            '</div>' +
          '</div>'
        );
      }

      stage.innerHTML =
        '<div class="sqx-labs-split">' +
          '<div class="sqx-labs-card">' +
            '<div class="sqx-labs-card-head sqx-labs-card-head--stacked">' +
              '<div>' +
                '<span class="sqx-labs-eyebrow">LAB 02 · AUTOREGRESSIVE DECODING</span>' +
                '<h3 class="sqx-labs-card-title sqx-labs-serif-title">解码上下文与采样超参</h3>' +
                '<p class="sqx-labs-card-sub">调节 T、Top-K、Top-P 观察截断边界与香农熵演化；T = 0 时自动退化为 100% 贪婪解码。</p>' +
              '</div>' +
              '<div class="sqx-labs-preset-strip" data-samp-prompts role="group" aria-label="采样上下文样例">' +
                '<span class="sqx-labs-preset-label">场景</span>' +
                promptChips +
              '</div>' +
            '</div>' +
            '<div class="sqx-labs-prompt-box" data-samp-prompt-box></div>' +
            '<div class="sqx-labs-slider-group">' +
              '<div class="sqx-labs-slider-row">' +
                '<div class="sqx-labs-slider-head">' +
                  '<label class="sqx-labs-slider-label" for="sqx-samp-temp">温度 Temperature (T)</label>' +
                  '<span class="sqx-labs-slider-val sqx-labs-num" data-val-temp></span>' +
                '</div>' +
                '<input id="sqx-samp-temp" class="sqx-labs-range" type="range" min="0" max="2" step="0.05" value="' + state.sampTemp + '" data-slider="temp">' +
              '</div>' +
              '<div class="sqx-labs-slider-row">' +
                '<div class="sqx-labs-slider-head">' +
                  '<label class="sqx-labs-slider-label" for="sqx-samp-topk">Top-K 截断</label>' +
                  '<span class="sqx-labs-slider-val sqx-labs-num" data-val-topk></span>' +
                '</div>' +
                '<input id="sqx-samp-topk" class="sqx-labs-range" type="range" min="1" max="10" step="1" value="' + state.sampTopK + '" data-slider="topk">' +
              '</div>' +
              '<div class="sqx-labs-slider-row">' +
                '<div class="sqx-labs-slider-head">' +
                  '<label class="sqx-labs-slider-label" for="sqx-samp-topp">Top-P 核采样 (Nucleus)</label>' +
                  '<span class="sqx-labs-slider-val sqx-labs-num" data-val-topp></span>' +
                '</div>' +
                '<input id="sqx-samp-topp" class="sqx-labs-range" type="range" min="0.10" max="1.00" step="0.05" value="' + state.sampTopP + '" data-slider="topp">' +
              '</div>' +
            '</div>' +
            '<div class="sqx-labs-kpi-grid">' +
              '<div class="sqx-labs-kpi">' +
                '<span class="sqx-labs-kpi-val sqx-labs-num" data-kpi-entropy>0.00 nats</span>' +
                '<span class="sqx-labs-kpi-lbl">香农熵 H(p) · <span data-kpi-entropy-sub>0.00 bits</span></span>' +
              '</div>' +
              '<div class="sqx-labs-kpi">' +
                '<span class="sqx-labs-kpi-val sqx-labs-num" data-kpi-vocab>1.00</span>' +
                '<span class="sqx-labs-kpi-lbl">有效词表 exp(H)</span>' +
              '</div>' +
              '<div class="sqx-labs-kpi">' +
                '<span class="sqx-labs-kpi-val sqx-labs-num" data-kpi-kept>6 / 10</span>' +
                '<span class="sqx-labs-kpi-lbl">核内保留数</span>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-labs-btn-row">' +
              '<button type="button" class="sqx-labs-btn is-primary" data-samp-draw-one>抽样 1 次</button>' +
              '<button type="button" class="sqx-labs-btn" data-samp-draw-100>蒙特卡洛抽样 100 次</button>' +
            '</div>' +
          '</div>' +
          '<div class="sqx-labs-card">' +
            '<div class="sqx-labs-card-head">' +
              '<div>' +
                '<span class="sqx-labs-eyebrow">PROBABILITY &amp; MONTE-CARLO TELEMETRY</span>' +
                '<h3 class="sqx-labs-card-title sqx-labs-serif-title">Top-10 候选概率分布与实测直方图</h3>' +
              '</div>' +
              '<div class="sqx-labs-legend-inline">' +
                '<span><span class="sqx-labs-legend-dot" style="background:var(--labs-accent)"></span>理论概率</span>' +
                '<span><span class="sqx-labs-legend-dot" style="background:var(--labs-green)"></span>蒙特卡洛实测</span>' +
                '<span><span class="sqx-labs-legend-dot" style="background:var(--labs-ink-4)"></span>已截断</span>' +
              '</div>' +
            '</div>' +
            '<div class="sqx-labs-entropy-badge" data-samp-entropy-badge aria-live="polite"></div>' +
            '<div class="sqx-labs-draw-banner" data-samp-banner style="display:none"></div>' +
            '<div class="sqx-labs-prob-list">' + rowsHtml.join('') + '</div>' +
          '</div>' +
        '</div>';

      var rowEls = [];
      for (var r = 0; r < 10; r++) {
        var el = stage.querySelector('[data-prob-row="' + r + '"]');
        rowEls.push({
          el: el,
          tokNameEl: el.querySelector('[data-tok-name]'),
          tokLogitEl: el.querySelector('[data-tok-logit]'),
          theoFillEl: el.querySelector('[data-theo-fill]'),
          empTrackEl: el.querySelector('[data-emp-track]'),
          empFillEl: el.querySelector('[data-emp-fill]'),
          pctMainEl: el.querySelector('[data-pct-main]'),
          pctSubEl: el.querySelector('[data-pct-sub]'),
          classList: el.classList
        });
      }

      var refs = {
        promptsEl: stage.querySelector('[data-samp-prompts]'),
        promptBoxEl: stage.querySelector('[data-samp-prompt-box]'),
        tempValEl: stage.querySelector('[data-val-temp]'),
        kValEl: stage.querySelector('[data-val-topk]'),
        pValEl: stage.querySelector('[data-val-topp]'),
        tempRangeEl: stage.querySelector('[data-slider="temp"]'),
        kRangeEl: stage.querySelector('[data-slider="topk"]'),
        pRangeEl: stage.querySelector('[data-slider="topp"]'),
        kpiEntropyEl: stage.querySelector('[data-kpi-entropy]'),
        kpiEntropySubEl: stage.querySelector('[data-kpi-entropy-sub]'),
        kpiVocabEl: stage.querySelector('[data-kpi-vocab]'),
        kpiKeptEl: stage.querySelector('[data-kpi-kept]'),
        entropyBadgeEl: stage.querySelector('[data-samp-entropy-badge]'),
        bannerEl: stage.querySelector('[data-samp-banner]'),
        rowEls: rowEls,
        latestDist: null
      };

      updateSamplingDynamic(refs, false);

      refs.promptsEl.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-samp-prompt]');
        if (!btn) return;
        var pid = btn.getAttribute('data-samp-prompt');
        if (pid === state.sampPromptId) return;
        state.sampPromptId = pid;
        state.sampLastPicked = -1;
        state.sampMcTotal = 0;
        state.sampMcCounts = null;
        var all = refs.promptsEl.querySelectorAll('[data-samp-prompt]');
        for (var j = 0; j < all.length; j++) {
          all[j].classList.toggle('is-active', all[j].getAttribute('data-samp-prompt') === pid);
        }
        haptics('pluck');
        updateSamplingDynamic(refs, false);
      });

      var sliders = stage.querySelectorAll('[data-slider]');
      for (var s = 0; s < sliders.length; s++) {
        sliders[s].addEventListener('input', function (ev) {
          var kind = ev.target.getAttribute('data-slider');
          var val = Number(ev.target.value);
          if (kind === 'temp') state.sampTemp = clamp(val, 0, 2);
          else if (kind === 'topk') state.sampTopK = Math.round(clamp(val, 1, 10));
          else if (kind === 'topp') state.sampTopP = clamp(val, 0.1, 1);
          // Clear previous empirical samples when distribution changes to keep stats honest
          state.sampMcTotal = 0;
          state.sampMcCounts = null;
          state.sampLastPicked = -1;
          haptics('tap');
          updateSamplingDynamic(refs, false);
        });
      }

      stage.querySelector('[data-samp-draw-one]').addEventListener('click', function () {
        if (!refs.latestDist) return;
        var idx = sampleOneIndex(refs.latestDist.rows);
        state.sampLastPicked = idx;
        haptics('pluck');
        updateSamplingDynamic(refs, false);
      });

      stage.querySelector('[data-samp-draw-100]').addEventListener('click', function () {
        if (!refs.latestDist) return;
        var counts = [];
        for (var c = 0; c < refs.latestDist.rows.length; c++) counts.push(0);
        var last = 0;
        for (var n = 0; n < 100; n++) {
          last = sampleOneIndex(refs.latestDist.rows);
          counts[last] += 1;
        }
        var firstDraw = state.sampMcTotal === 0;
        state.sampMcTotal = 100;
        state.sampMcCounts = counts;
        state.sampLastPicked = last;
        haptics('pluck');
        updateSamplingDynamic(refs, firstDraw);
      });

      refs.bannerEl.addEventListener('click', function (ev) {
        if (!ev.target.closest('[data-samp-reset-mc]')) return;
        state.sampMcTotal = 0;
        state.sampMcCounts = null;
        state.sampLastPicked = -1;
        haptics('tap');
        updateSamplingDynamic(refs, false);
      });
    }

    /* -------------------- Render Lab 3: Attention Compression & Mask -------------------- */

    function updateAttentionKvDynamic(refs) {
      var bars = computeKvBars(state.attnLayers, state.attnNq, state.attnSeq, state.attnPrec);
      refs.latestKvBars = bars;
      var seqLabel = state.attnSeq >= 1048576 ? '1M' : (Math.round(state.attnSeq / 1024) + 'K');
      refs.kvSubEl.innerHTML =
        '设定单头维度 d<sub>h</sub> = 128 · L = ' + state.attnLayers + ' · n<sub>q</sub> = ' + state.attnNq +
        ' · 上下文 S = ' + seqLabel + ' · ' + state.attnPrec + ' 单路 KV 缓存对比。';

      for (var i = 0; i < bars.length; i++) {
        var b = bars[i];
        var itemRef = refs.kvItems[i];
        if (!itemRef) continue;
        itemRef.tagEl.textContent = b.tag;
        itemRef.ratioEl.textContent = i === 0 ? '基准 100%' : (fmtFixed(b.ratio, 1) + '× 节省');
        itemRef.ratioEl.className = 'sqx-labs-kv-ratio sqx-labs-num' + (i === 0 ? ' is-base' : '');
        itemRef.kibEl.textContent = fmtFixed(b.kibPerTok, b.kibPerTok >= 100 ? 1 : 2) + ' KiB / token';
        var h100Tag = b.totalGiB <= 80 ? ' · 单卡 H100 可容纳' : ' · 需多卡 / 卸载';
        itemRef.gibEl.textContent = '总计 ' + formatGiB(b.totalGiB) + h100Tag;
        itemRef.fillEl.style.width = fmtFixed(Math.max(b.pct, 3), 2) + '%';
        itemRef.noteEl.textContent = b.note;
      }
    }

    function updateAttentionMaskDynamic(refs) {
      var activeCount = 0;
      for (var r = 0; r < 8; r++) {
        refs.rowAxes[r].classList.toggle('is-hl', r === state.attnSelRow);
        refs.colAxes[r].classList.toggle('is-hl', r === state.attnSelCol);
        for (var c = 0; c < 8; c++) {
          var res = evaluateMaskCell(state.attnMaskMode, r, c);
          if (res.can) activeCount++;
          var cell = refs.cells[r * 8 + c];
          var isSel = r === state.attnSelRow && c === state.attnSelCol;
          var isCross = !isSel && (r === state.attnSelRow || c === state.attnSelCol);
          cell.className = 'sqx-labs-matrix-cell' +
            (res.cls ? ' ' + res.cls : '') +
            (isCross ? ' is-cross' : '') +
            (isSel ? ' is-selected' : '');
          cell.textContent = res.symbol;
          cell.setAttribute('aria-pressed', isSel ? 'true' : 'false');
        }
      }

      var selectedEval = evaluateMaskCell(state.attnMaskMode, state.attnSelRow, state.attnSelCol);
      var rowWeights = computeAttentionRowWeights(state.attnMaskMode, state.attnSelRow);
      var cellWeightPct = (rowWeights[state.attnSelCol] || 0) * 100;
      var pct = ((activeCount / 64) * 100).toFixed(1);
      refs.maskStatEl.textContent = '可见单元 ' + activeCount + ' / 64 (' + pct + '%)';

      var kvBars = refs.latestKvBars || computeKvBars(state.attnLayers, state.attnNq, state.attnSeq, state.attnPrec);
      var mhaBar = kvBars[0];
      var gqaBar = kvBars[1];
      var mlaBar = kvBars[3];
      var bBytes = state.attnPrec === 'FP8' ? '1B' : '2B';

      refs.explainEl.innerHTML =
        '<div class="sqx-labs-matrix-explain-head">' +
          '<span class="sqx-labs-qk-route sqx-labs-mono">' +
            'Query t<sub>' + state.attnSelRow + '</sub>「' + esc(ATTN_TOKENS[state.attnSelRow]) + '」' +
            '<span class="sqx-labs-qk-arrow" aria-hidden="true">→</span>' +
            'Key t<sub>' + state.attnSelCol + '</sub>「' + esc(ATTN_TOKENS[state.attnSelCol]) + '」' +
          '</span>' +
          '<span class="sqx-labs-qk-badges">' +
            '<span class="sqx-labs-qk-weight sqx-labs-mono">' +
              (selectedEval.can ? ('α = ' + cellWeightPct.toFixed(1) + '%') : 'α = 0.0% (−∞)') +
            '</span>' +
            '<span class="sqx-labs-matrix-verdict ' + (selectedEval.can ? 'is-yes' : 'is-no') + '">' + esc(selectedEval.verdictLabel || (selectedEval.can ? '允许关注' : '掩码屏蔽')) + '</span>' +
          '</span>' +
        '</div>' +
        '<p class="sqx-labs-matrix-explain-body">' + esc(selectedEval.sentence) + '</p>' +
        '<div class="sqx-labs-kv-formula-strip" aria-label="MHA 与 GQA 与 MLA 的 KV Cache 压缩公式对照">' +
          '<div class="sqx-labs-kv-f-cell">' +
            '<span class="sqx-labs-kv-f-tag">MHA 基准</span>' +
            '<span class="sqx-labs-kv-f-eq sqx-labs-mono">2·L·n<sub>q</sub>·d<sub>h</sub>·' + bBytes + '</span>' +
            '<span class="sqx-labs-kv-f-val sqx-labs-mono">' + fmtFixed(mhaBar.kibPerTok, 1) + ' KiB/tok</span>' +
          '</div>' +
          '<div class="sqx-labs-kv-f-cell">' +
            '<span class="sqx-labs-kv-f-tag">GQA-8 分组</span>' +
            '<span class="sqx-labs-kv-f-eq sqx-labs-mono">2·L·n<sub>kv</sub>·d<sub>h</sub>·' + bBytes + '</span>' +
            '<span class="sqx-labs-kv-f-val sqx-labs-mono">' + fmtFixed(gqaBar.kibPerTok, 1) + ' KiB · ' + fmtFixed(gqaBar.ratio, 1) + '×</span>' +
          '</div>' +
          '<div class="sqx-labs-kv-f-cell is-mla">' +
            '<span class="sqx-labs-kv-f-tag">MLA 低秩潜向量</span>' +
            '<span class="sqx-labs-kv-f-eq sqx-labs-mono">L·(d<sub>c</sub>+d<sub>R</sub>)·' + bBytes + '</span>' +
            '<span class="sqx-labs-kv-f-val sqx-labs-mono">' + fmtFixed(mlaBar.kibPerTok, 1) + ' KiB · ' + fmtFixed(mlaBar.ratio, 1) + '×</span>' +
          '</div>' +
        '</div>';
    }

    function renderAttentionLab() {
      function pillGroup(attr, options, activeVal) {
        return options.map(function (opt) {
          var isAct = String(opt.v) === String(activeVal);
          return '<button type="button" class="sqx-labs-mini-pill sqx-labs-num' + (isAct ? ' is-active' : '') + '" data-attn-ctrl="' + attr + '" data-val="' + opt.v + '">' + esc(opt.l) + '</button>';
        }).join('');
      }

      var initialBars = computeKvBars(state.attnLayers, state.attnNq, state.attnSeq, state.attnPrec);
      var kvListHtml = initialBars.map(function (b, idx) {
        return (
          '<div class="sqx-labs-kv-item' + (b.highlight ? ' is-highlight' : '') + '" data-kv-item="' + idx + '">' +
            '<div class="sqx-labs-kv-top">' +
              '<span class="sqx-labs-kv-name">' + esc(b.name) + ' <span class="sqx-labs-card-sub" data-kv-tag>' + esc(b.tag) + '</span></span>' +
              '<span class="sqx-labs-kv-ratio sqx-labs-num" data-kv-ratio></span>' +
            '</div>' +
            '<div class="sqx-labs-kv-bar-track">' +
              '<div class="sqx-labs-kv-bar-fill" data-kv-fill style="width:0%;background:' + b.colorVar + '"></div>' +
            '</div>' +
            '<div class="sqx-labs-kv-nums sqx-labs-num">' +
              '<strong data-kv-kib></strong>' +
              '<span data-kv-gib></span>' +
            '</div>' +
            '<div class="sqx-labs-kv-note" data-kv-note></div>' +
          '</div>'
        );
      }).join('');

      var maskPillsHtml = MASK_MODES.map(function (m) {
        return '<button type="button" class="sqx-labs-chip sqx-labs-chip--inline' + (m.id === state.attnMaskMode ? ' is-active' : '') + '" data-mask-mode="' + m.id + '">' + esc(isCompact ? m.short : m.label) + '</button>';
      }).join('');

      // Build 8x8 matrix HTML
      var matrixCellsHtml = ['<div class="sqx-labs-matrix-axis sqx-labs-mono">Q\\K</div>'];
      for (var c = 0; c < 8; c++) {
        matrixCellsHtml.push('<div class="sqx-labs-matrix-axis" data-col-axis="' + c + '" title="K' + c + ' ' + esc(ATTN_TOKENS[c]) + '">' + esc(ATTN_TOKENS[c]) + '</div>');
      }
      for (var r = 0; r < 8; r++) {
        matrixCellsHtml.push('<div class="sqx-labs-matrix-axis is-row" data-row-axis="' + r + '" title="Q' + r + ' ' + esc(ATTN_TOKENS[r]) + '">' + esc(ATTN_TOKENS[r]) + '</div>');
        for (var k = 0; k < 8; k++) {
          matrixCellsHtml.push(
            '<button type="button" class="sqx-labs-matrix-cell" data-cell-r="' + r + '" data-cell-c="' + k + '" aria-label="查询 ' + r + ' 关注键 ' + k + '"></button>'
          );
        }
      }

      stage.innerHTML =
        '<div class="sqx-labs-card">' +
          '<div class="sqx-labs-card-head">' +
            '<div>' +
              '<span class="sqx-labs-eyebrow">LAB 03 · ATTENTION &amp; KV CACHE COMPRESSION</span>' +
              '<h3 class="sqx-labs-card-title sqx-labs-serif-title">KV Cache 显存压缩演算器</h3>' +
            '</div>' +
            '<p class="sqx-labs-card-sub" data-kv-sub></p>' +
          '</div>' +
          '<div class="sqx-labs-ctrl-grid" data-attn-ctrls>' +
            '<div class="sqx-labs-ctrl-box">' +
              '<span class="sqx-labs-ctrl-lbl">层数 L</span>' +
              '<div class="sqx-labs-mini-seg">' + pillGroup('layers', [{ v: 32, l: '32' }, { v: 61, l: '61' }, { v: 80, l: '80' }], state.attnLayers) + '</div>' +
            '</div>' +
            '<div class="sqx-labs-ctrl-box">' +
              '<span class="sqx-labs-ctrl-lbl">查询头 n<sub>q</sub></span>' +
              '<div class="sqx-labs-mini-seg">' + pillGroup('nq', [{ v: 32, l: '32' }, { v: 64, l: '64' }, { v: 128, l: '128' }], state.attnNq) + '</div>' +
            '</div>' +
            '<div class="sqx-labs-ctrl-box">' +
              '<span class="sqx-labs-ctrl-lbl">上下文 S</span>' +
              '<div class="sqx-labs-mini-seg">' + pillGroup('seq', [{ v: 4096, l: '4K' }, { v: 32768, l: '32K' }, { v: 131072, l: '128K' }, { v: 1048576, l: '1M' }], state.attnSeq) + '</div>' +
            '</div>' +
            '<div class="sqx-labs-ctrl-box">' +
              '<span class="sqx-labs-ctrl-lbl">KV 精度</span>' +
              '<div class="sqx-labs-mini-seg">' + pillGroup('prec', [{ v: 'BF16', l: 'BF16' }, { v: 'FP8', l: 'FP8' }], state.attnPrec) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="sqx-labs-split">' +
          '<div class="sqx-labs-card">' +
            '<div class="sqx-labs-card-head">' +
              '<h3 class="sqx-labs-card-title sqx-labs-serif-title">四架构单路 KV 占用对照</h3>' +
              '<p class="sqx-labs-card-sub">MHA 记作 100% 基准，实时观察低秩压缩与头共享节省倍率。</p>' +
            '</div>' +
            '<div class="sqx-labs-kv-list">' + kvListHtml + '</div>' +
          '</div>' +
          '<div class="sqx-labs-card">' +
            '<div class="sqx-labs-card-head sqx-labs-card-head--stacked">' +
              '<div class="sqx-labs-card-head-top">' +
                '<div>' +
                  '<h3 class="sqx-labs-card-title sqx-labs-serif-title">交互式 8×8 注意力掩码矩阵</h3>' +
                  '<p class="sqx-labs-card-sub">悬停或点选任意单元 (i, j) 检视 Query → Key 权重与掩码遮蔽机理。</p>' +
                '</div>' +
                '<span class="sqx-labs-card-sub sqx-labs-num" data-mask-stat></span>' +
              '</div>' +
              '<div class="sqx-labs-preset-strip" data-mask-modes role="group" aria-label="注意力掩码模式">' +
                '<span class="sqx-labs-preset-label">模式</span>' +
                maskPillsHtml +
              '</div>' +
            '</div>' +
            '<div class="sqx-labs-matrix-wrap">' +
              '<div class="sqx-labs-matrix-grid" data-mask-grid>' + matrixCellsHtml.join('') + '</div>' +
              '<div class="sqx-labs-matrix-explain" data-mask-explain></div>' +
            '</div>' +
          '</div>' +
        '</div>';

      var kvItems = [];
      for (var i = 0; i < 4; i++) {
        var el = stage.querySelector('[data-kv-item="' + i + '"]');
        kvItems.push({
          tagEl: el.querySelector('[data-kv-tag]'),
          ratioEl: el.querySelector('[data-kv-ratio]'),
          fillEl: el.querySelector('[data-kv-fill]'),
          kibEl: el.querySelector('[data-kv-kib]'),
          gibEl: el.querySelector('[data-kv-gib]'),
          noteEl: el.querySelector('[data-kv-note]')
        });
      }

      var rowAxes = [];
      var colAxes = [];
      for (var a = 0; a < 8; a++) {
        rowAxes.push(stage.querySelector('[data-row-axis="' + a + '"]'));
        colAxes.push(stage.querySelector('[data-col-axis="' + a + '"]'));
      }
      var cells = Array.prototype.slice.call(stage.querySelectorAll('.sqx-labs-matrix-cell'));

      var refs = {
        kvSubEl: stage.querySelector('[data-kv-sub]'),
        kvItems: kvItems,
        latestKvBars: initialBars,
        maskStatEl: stage.querySelector('[data-mask-stat]'),
        explainEl: stage.querySelector('[data-mask-explain]'),
        rowAxes: rowAxes,
        colAxes: colAxes,
        cells: cells
      };

      updateAttentionKvDynamic(refs);
      updateAttentionMaskDynamic(refs);

      stage.querySelector('[data-attn-ctrls]').addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-attn-ctrl]');
        if (!btn) return;
        var ctrl = btn.getAttribute('data-attn-ctrl');
        var val = btn.getAttribute('data-val');
        if (ctrl === 'layers') state.attnLayers = Number(val);
        else if (ctrl === 'nq') state.attnNq = Number(val);
        else if (ctrl === 'seq') state.attnSeq = Number(val);
        else if (ctrl === 'prec') state.attnPrec = val;

        var sibs = btn.parentNode.querySelectorAll('[data-attn-ctrl="' + ctrl + '"]');
        for (var j = 0; j < sibs.length; j++) {
          sibs[j].classList.toggle('is-active', sibs[j] === btn);
        }
        haptics('tap');
        updateAttentionKvDynamic(refs);
        updateAttentionMaskDynamic(refs);
      });

      var maskModesEl = stage.querySelector('[data-mask-modes]');
      maskModesEl.addEventListener('click', function (ev) {
        var btn = ev.target.closest('[data-mask-mode]');
        if (!btn) return;
        var mode = btn.getAttribute('data-mask-mode');
        if (mode === state.attnMaskMode) return;
        state.attnMaskMode = mode;
        var all = maskModesEl.querySelectorAll('[data-mask-mode]');
        for (var j = 0; j < all.length; j++) {
          all[j].classList.toggle('is-active', all[j].getAttribute('data-mask-mode') === mode);
        }
        haptics('pluck');
        updateAttentionMaskDynamic(refs);
      });

      var maskGridEl = stage.querySelector('[data-mask-grid]');
      maskGridEl.addEventListener('click', function (ev) {
        var cell = ev.target.closest('.sqx-labs-matrix-cell');
        if (!cell) return;
        state.attnSelRow = Number(cell.getAttribute('data-cell-r'));
        state.attnSelCol = Number(cell.getAttribute('data-cell-c'));
        haptics('tap');
        updateAttentionMaskDynamic(refs);
      });

      maskGridEl.addEventListener('mouseover', function (ev) {
        var cell = ev.target.closest('.sqx-labs-matrix-cell');
        if (!cell) return;
        var r = Number(cell.getAttribute('data-cell-r'));
        var c = Number(cell.getAttribute('data-cell-c'));
        if (r === state.attnSelRow && c === state.attnSelCol) return;
        state.attnSelRow = r;
        state.attnSelCol = c;
        updateAttentionMaskDynamic(refs);
      });
    }

    /* -------------------- Render Lab 4: 3-Model Compare Studio -------------------- */

    function renderCompareLab() {
      var models = state.cmpModels;
      if (!models.length) {
        stage.innerHTML =
          '<div class="sqx-labs-card">' +
            '<h3 class="sqx-labs-card-title">多模型对比台</h3>' +
            '<p class="sqx-labs-card-sub">尚未读取到模型知识库（window.SQX_NATIVE_DATA.getModels），请确认核心数据脚本已就绪。</p>' +
          '</div>';
        return;
      }

      var activeCount = clamp(state.cmpSlotCount, 2, Math.min(3, models.length));
      var byKey = Object.create(null);
      for (var i = 0; i < models.length; i++) byKey[models[i].key] = models[i];

      var selected = [];
      for (var s = 0; s < activeCount; s++) {
        var k = state.cmpKeys[s];
        var mObj = byKey[k] || models[s] || models[0];
        state.cmpKeys[s] = mObj.key;
        selected.push(mObj);
      }

      var seriesColors = resolveSeriesColors(selected);
      var slotTags = ['机型 A', '机型 B', '机型 C'];

      // Build shared option list string once
      var optionsBySlot = [];
      for (var sl = 0; sl < activeCount; sl++) {
        var optsArr = [];
        for (var mi = 0; mi < models.length; mi++) {
          var mod = models[mi];
          var label = mod.name + ' · ' + mod.company + (mod.total && mod.total !== '未公开' ? ' (' + mod.total + ')' : '');
          optsArr.push(
            '<option value="' + esc(mod.key) + '"' + (mod.key === selected[sl].key ? ' selected' : '') + '>' +
              esc(label) +
            '</option>'
          );
        }
        optionsBySlot.push(optsArr.join(''));
      }

      var slotsHtml = selected.map(function (m, idx) {
        return (
          '<div class="sqx-labs-cmp-slot">' +
            '<div class="sqx-labs-cmp-slot-top">' +
              '<span class="sqx-labs-cmp-slot-tag">' +
                '<span class="sqx-labs-cmp-dot" style="background:' + seriesColors[idx] + '"></span>' +
                esc(slotTags[idx]) +
              '</span>' +
              '<span class="sqx-labs-cmp-meta">' + esc(m.company) + '</span>' +
            '</div>' +
            '<select class="sqx-labs-select" data-cmp-select="' + idx + '" aria-label="选择' + esc(slotTags[idx]) + '">' +
              optionsBySlot[idx] +
            '</select>' +
            '<div class="sqx-labs-cmp-slot-foot">' +
              '<span class="sqx-labs-cmp-meta">' + esc(m.decoderZh || m.decoder) + ' · ' + esc(m.kv) + '</span>' +
              '<button type="button" class="sqx-labs-cmp-open" data-cmp-open="' + esc(m.key) + '">查看完整解剖 →</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      var isNarrowSvg = isCompact || (hostEl.clientWidth > 0 && hostEl.clientWidth < 580) || (global.innerWidth > 0 && global.innerWidth < 580);
      var svgHtml = buildCompareSvg(selected, state.cmpBmIndex, isNarrowSvg);

      // Compute FP8 VRAM (32K context, B=1) via SQX_NATIVE_DATA.estimateVram
      var adapter = global.SQX_NATIVE_DATA;
      var vramList = selected.map(function (m) {
        if (adapter && typeof adapter.estimateVram === 'function') {
          try {
            return adapter.estimateVram(m.key, { weightBits: 8, kvBits: 16, contextTokens: 32768, batchSize: 1 });
          } catch (_e) {
            return null;
          }
        }
        return null;
      });

      // Determine best-in-row indices for KV (lowest known), Context (highest), FP8 VRAM (lowest disclosed), ECI (highest)
      var bmList = selected.map(function (m) {
        return lookupBenchmarkForModel(m, state.cmpBmIndex);
      });
      var bestKvVal = Infinity;
      var bestCtxVal = -1;
      var bestVramVal = Infinity;
      var bestEciVal = -1;
      for (var b = 0; b < selected.length; b++) {
        if (!selected[b].kvUnknown && selected[b].kvKiB >= 0 && selected[b].kvKiB < bestKvVal) {
          bestKvVal = selected[b].kvKiB;
        }
        if (selected[b].contextTokens > bestCtxVal) {
          bestCtxVal = selected[b].contextTokens;
        }
        if (vramList[b] && !vramList[b].undisclosed && vramList[b].totalGiB > 0 && vramList[b].totalGiB < bestVramVal) {
          bestVramVal = vramList[b].totalGiB;
        }
        if (bmList[b] && bmList[b].eci != null && bmList[b].eci > bestEciVal) {
          bestEciVal = bmList[b].eci;
        }
      }

      var tableHeadCols = selected.map(function (m, idx) {
        return (
          '<th>' +
            '<div class="sqx-labs-th-model">' +
              '<span class="sqx-labs-cmp-dot sqx-labs-cmp-dot--ring" style="background:' + seriesColors[idx] + '" aria-hidden="true"></span>' +
              '<span class="sqx-labs-th-copy">' +
                '<span class="sqx-labs-th-name">' + esc(m.name) + '</span>' +
                '<span class="sqx-labs-th-org">' + esc(m.company) + '</span>' +
              '</span>' +
            '</div>' +
          '</th>'
        );
      }).join('');

      function buildRow(dimLabel, renderCell) {
        var tds = selected.map(function (m, idx) {
          var cell = renderCell(m, idx);
          return '<td class="' + (cell.cls || '') + '">' + cell.html + '</td>';
        }).join('');
        return '<tr><td class="is-dim">' + esc(dimLabel) + '</td>' + tds + '</tr>';
      }

      function bestValHtml(text, isBest) {
        return (isBest ? '<span class="sqx-labs-best-dot" title="同栏最优" aria-hidden="true"></span>' : '') + esc(text);
      }

      var diffRowsHtml = [
        buildRow('总参', function (m) {
          return { cls: 'sqx-labs-num', html: esc(m.total || '未公开') + '<span class="sqx-labs-table-sub">' + esc(m.decoderZh || m.decoder) + '</span>' };
        }),
        buildRow('激活', function (m) {
          var sub = m.isMoE && m.totalB > 0 ? ('激活比 ' + fmtFixed((m.activeB / m.totalB) * 100, 1) + '%') : (m.isProprietary ? '闭源未公开' : '全参激活');
          return { cls: 'sqx-labs-num', html: esc(m.active || '未公开') + '<span class="sqx-labs-table-sub">' + esc(sub) + '</span>' };
        }),
        buildRow('注意力', function (m) {
          return { html: esc(m.attention || '未公开') + (m.layerMix ? '<span class="sqx-labs-table-sub">' + esc(m.layerMix) + '</span>' : '') };
        }),
        buildRow('单字 KV', function (m) {
          var isBest = !m.kvUnknown && m.kvKiB === bestKvVal;
          return {
            cls: 'sqx-labs-num' + (isBest ? ' is-best' : ''),
            html: '<span class="sqx-labs-val-line">' + bestValHtml(m.kv || '未公开', isBest) + '</span><span class="sqx-labs-table-sub">评级：' + esc(m.kvRating || '—') + '</span>'
          };
        }),
        buildRow('上下文', function (m) {
          var isBest = m.contextTokens === bestCtxVal && bestCtxVal > 0;
          return {
            cls: 'sqx-labs-num' + (isBest ? ' is-best' : ''),
            html: '<span class="sqx-labs-val-line">' + bestValHtml(m.context || '未公开', isBest) + '</span>'
          };
        }),
        buildRow('FP8 显存', function (m, idx) {
          var vr = vramList[idx];
          if (!vr || vr.undisclosed || vr.totalGiB <= 0) {
            return { html: '未公开<span class="sqx-labs-table-sub">闭源权重</span>' };
          }
          var isBest = vr.totalGiB === bestVramVal;
          var h100 = vr.gpus && vr.gpus[2] ? (vr.gpus[2].minCards + '× H100') : '';
          return {
            cls: 'sqx-labs-num' + (isBest ? ' is-best' : ''),
            html: '<span class="sqx-labs-val-line">' + bestValHtml(formatGiB(vr.totalGiB), isBest) + '</span><span class="sqx-labs-table-sub">32K B=1' + (h100 ? ' · ' + esc(h100) : '') + '</span>'
          };
        }),
        buildRow('综合 ECI', function (m, idx) {
          var bm = bmList[idx];
          if (!bm || bm.eci == null) {
            return { html: '暂未收录<span class="sqx-labs-table-sub">独立基准</span>' };
          }
          var isBest = bm.eci === bestEciVal;
          var gpqaSub = bm.gpqa != null ? ('GPQA ' + fmtFixed(bm.gpqa, 1) + '%') : '核验综合分';
          return {
            cls: 'sqx-labs-num' + (isBest ? ' is-best' : ''),
            html: '<span class="sqx-labs-val-line">' + bestValHtml(fmtFixed(bm.eci, 1), isBest) + '</span><span class="sqx-labs-table-sub">' + esc(gpqaSub) + '</span>'
          };
        }),
        buildRow('发布日期', function (m) {
          return { cls: 'sqx-labs-num', html: esc(m.date || '未记录') };
        })
      ].join('');

      var toggleThirdHtml = models.length >= 3
        ? '<button type="button" class="sqx-labs-btn" data-cmp-toggle-third>' + (activeCount < 3 ? '+ 添加第 3 台' : '收起第 3 台') + '</button>'
        : '';

      stage.innerHTML =
        '<div class="sqx-labs-card">' +
          '<div class="sqx-labs-card-head">' +
            '<div>' +
              '<span class="sqx-labs-eyebrow">LAB 04 · SIDE-BY-SIDE BENCHMARK STUDIO</span>' +
              '<h3 class="sqx-labs-card-title sqx-labs-serif-title">多模型架构与评测对比台</h3>' +
              '<p class="sqx-labs-card-sub">覆盖 ' + models.length + ' 款模型知识库与 312 款评测基准，支持 2–3 台同屏横评。</p>' +
            '</div>' +
            toggleThirdHtml +
          '</div>' +
          '<div class="sqx-labs-cmp-slots' + (activeCount === 2 ? ' is-two' : '') + '">' + slotsHtml + '</div>' +
        '</div>' +
        '<div class="sqx-labs-card">' +
          '<div class="sqx-labs-card-head">' +
            '<div>' +
              '<span class="sqx-labs-eyebrow">NORMALIZED PROFILE</span>' +
              '<h3 class="sqx-labs-card-title sqx-labs-serif-title">五维归一化能力与效率叠加图</h3>' +
            '</div>' +
            '<p class="sqx-labs-card-sub">ECI (80–175)、GPQA / SWE (0–100%)、单字 KV 效率与上下文窗口对数标尺；缺失项如实标注暂未收录。</p>' +
          '</div>' +
          '<div class="sqx-labs-svg-wrap">' + svgHtml + '</div>' +
        '</div>' +
        '<div class="sqx-labs-card">' +
          '<div class="sqx-labs-card-head">' +
            '<div>' +
              '<span class="sqx-labs-eyebrow">SPECIFICATION MATRIX</span>' +
              '<h3 class="sqx-labs-card-title sqx-labs-serif-title">结构化架构规格差异表</h3>' +
            '</div>' +
            '<p class="sqx-labs-card-sub">FP8 显存按权重 FP8 + KV BF16、32K 上下文、Batch=1 实时测算；<span class="sqx-labs-best-legend"><span class="sqx-labs-best-dot" aria-hidden="true"></span>翡色圆点标注同栏最优</span>。</p>' +
          '</div>' +
          '<div class="sqx-labs-table-wrap">' +
            '<table class="sqx-labs-table">' +
              '<thead><tr><th class="is-dim">维度</th>' + tableHeadCols + '</tr></thead>' +
              '<tbody>' + diffRowsHtml + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>';

      var selects = stage.querySelectorAll('[data-cmp-select]');
      for (var se = 0; se < selects.length; se++) {
        selects[se].addEventListener('change', function (ev) {
          var slotIdx = Number(ev.target.getAttribute('data-cmp-select'));
          state.cmpKeys[slotIdx] = ev.target.value;
          haptics('pluck');
          renderCompareLab();
        });
      }

      var toggleBtn = stage.querySelector('[data-cmp-toggle-third]');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
          state.cmpSlotCount = activeCount < 3 ? 3 : 2;
          if (state.cmpSlotCount === 3 && (!state.cmpKeys[2] || state.cmpKeys[2] === state.cmpKeys[0] || state.cmpKeys[2] === state.cmpKeys[1])) {
            for (var c = 0; c < models.length; c++) {
              if (models[c].key !== state.cmpKeys[0] && models[c].key !== state.cmpKeys[1]) {
                state.cmpKeys[2] = models[c].key;
                break;
              }
            }
          }
          haptics('pluck');
          renderCompareLab();
        });
      }

      var openBtns = stage.querySelectorAll('[data-cmp-open]');
      for (var ob = 0; ob < openBtns.length; ob++) {
        openBtns[ob].addEventListener('click', function (ev) {
          var key = ev.currentTarget.getAttribute('data-cmp-open');
          haptics('pluck');
          if (typeof cfg.onOpenModel === 'function') {
            cfg.onOpenModel(key);
          } else {
            notifyToast('已选中模型：' + key);
          }
        });
      }
    }

    /* -------------------- Lab Switch & Lifecycle -------------------- */

    function renderActiveLab() {
      renderTopbar();
      if (state.activeLab === 'tokenizer') renderTokenizerLab();
      else if (state.activeLab === 'sampling') renderSamplingLab();
      else if (state.activeLab === 'attention') renderAttentionLab();
      else if (state.activeLab === 'compare') renderCompareLab();
    }

    function setLab(labId) {
      var next = normalizeLabId(labId);
      state.activeLab = next;
      recordLabVisit(next);
      renderActiveLab();
    }

    function refresh() {
      loadCompareCatalog();
      renderActiveLab();
    }

    function onTopbarClick(ev) {
      var tabBtn = ev.target.closest('[data-labs-tab]');
      if (tabBtn) {
        var nextId = tabBtn.getAttribute('data-labs-tab');
        if (nextId && nextId !== state.activeLab) {
          haptics('pluck');
          setLab(nextId);
        }
        return;
      }
      var opBtn = ev.target.closest('[data-labs-op]');
      if (opBtn) {
        var slug = opBtn.getAttribute('data-labs-op');
        haptics('pluck');
        if (typeof cfg.onOpenOperator === 'function') {
          cfg.onOpenOperator(slug);
        }
      }
    }

    topbar.addEventListener('click', onTopbarClick);

    // Sync SVG colors live on light/dark theme switch
    var lastTheme = isDarkTheme() ? 'dark' : 'light';
    function onThemeChange() {
      var cur = isDarkTheme() ? 'dark' : 'light';
      if (cur === lastTheme) return;
      lastTheme = cur;
      if (state.activeLab === 'compare') {
        renderCompareLab();
      }
    }

    global.addEventListener('sqx-native-theme', onThemeChange);
    var themeObserver = null;
    if (typeof global.MutationObserver === 'function' && document.documentElement) {
      themeObserver = new global.MutationObserver(onThemeChange);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // Initial render & visit tracking
    recordLabVisit(state.activeLab);
    renderActiveLab();

    function destroy() {
      destroyGlidingPill();
      topbar.removeEventListener('click', onTopbarClick);
      global.removeEventListener('sqx-native-theme', onThemeChange);
      if (themeObserver) {
        try { themeObserver.disconnect(); } catch (_e) {}
        themeObserver = null;
      }
      hostEl.innerHTML = '';
      if (hostEl.__sqxLabsDestroy === destroy) {
        delete hostEl.__sqxLabsDestroy;
      }
    }

    hostEl.__sqxLabsDestroy = destroy;

    return {
      destroy: destroy,
      setLab: setLab,
      refresh: refresh
    };
  }

  global.SQX_LABS_STUDIO = {
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
