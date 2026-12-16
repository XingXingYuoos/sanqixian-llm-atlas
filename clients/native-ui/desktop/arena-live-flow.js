/* ============================================================================
 * 三七弦 · 大模型展廊 — 桌面客户端算子手撕实时光学网络流与代码错误诊断引擎
 * 模块：native-ui/desktop/arena-live-flow.js (window.SQX_ARENA_LIVE_FLOW)
 * 职责：
 *   1. 通用 Python 词法与跨行语法校验（缺逗号、括号/引号未闭合、未定义变量拼写建议、黑盒禁令）；
 *   2. 符号化张量维度推导引擎（einsum 逐轴统一、matmul/@ 收缩维与转置校验、广播/掩码/返回契约）；
 *   3. 面向全部 18 道算子的四类全景光学矩阵流 SVG 渲染器（浅/深双主题自适应、行级悬停联动）。
 * ============================================================================ */
(function (root) {
  'use strict';

  const T = 6;
  const Q_NOPE = [
    [0.82, -0.35, 0.48, 0.22],
    [0.25, 0.91, -0.42, 0.54],
    [-0.38, 0.64, 0.88, -0.18],
    [0.74, 0.19, 0.62, 0.71],
    [0.56, -0.44, 0.93, 0.39],
    [-0.21, 0.78, 0.45, 0.86],
  ];
  const W_UK = [[0.72, -0.28], [-0.18, 0.84], [0.65, 0.42], [0.34, 0.61]];
  const C_KV = [[0.88, 0.24], [0.31, 0.92], [0.74, 0.56], [0.52, -0.28], [0.94, 0.44], [0.41, 0.86]];
  const Q_ROPE = [[0.90, 0.43], [0.54, 0.84], [-0.12, 0.99], [-0.68, 0.73], [-0.96, 0.28], [-0.82, -0.57]];
  const K_ROPE = [[0.95, 0.31], [0.62, 0.78], [0.05, 0.99], [-0.55, 0.83], [-0.91, 0.41], [-0.88, -0.47]];
  const W_UV = [[0.76, 0.22, -0.31, 0.54], [-0.24, 0.81, 0.66, 0.38]];

  const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  const tr = (A) => A[0].map((_, j) => A.map((r) => r[j]));
  const Q_ABS = mm(Q_NOPE, W_UK);
  const S_NOPE = mm(Q_ABS, tr(C_KV));
  const S_ROPE = mm(Q_ROPE, tr(K_ROPE));

  function computeMiniMla(useRope, useMask) {
    const scores = S_NOPE.map((r, i) => r.map((v, j) => (v + (useRope ? S_ROPE[i][j] : 0)) / Math.sqrt(6)));
    const attn = scores.map((r, i) => {
      const m = r.map((v, j) => (useMask && j > i ? -Infinity : v));
      const mx = Math.max(...m);
      const ex = m.map((v) => (v === -Infinity ? 0 : Math.exp((v - mx) * 1.75)));
      const s = ex.reduce((a, b) => a + b, 0) || 1;
      return ex.map((e) => e / s);
    });
    const oLat = mm(attn, C_KV);
    const out = mm(oLat, W_UV);
    return { scores, attn, oLat, out };
  }

  const PY_KEYWORDS = new Set([
    'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is',
    'True', 'False', 'None', 'import', 'from', 'as', 'pass', 'raise', 'with', 'lambda', 'yield',
    'try', 'except', 'finally', 'break', 'continue', 'assert', 'del', 'global', 'nonlocal', 'async', 'await',
    'float', 'int', 'bool', 'str', 'list', 'dict', 'set', 'tuple', 'len', 'range', 'min', 'max', 'sum',
    'abs', 'zip', 'enumerate', 'isinstance', 'super', 'round', 'sorted', 'reversed', 'any', 'all', 'map',
    'math', 'torch', 'F', 'nn', 'np', 'tl', 'triton', 'Callable', 'Optional', 'Any', 'Tensor', 'property',
    'NotImplementedError', 'ValueError', 'RuntimeError', 'TypeError', 'KeyError', 'IndexError',
  ]);

  /* 全部 18 道算子的符号张量契约与全景光学流蓝图（4 大几何原语族） */
  const OP_SPECS = {
    'sdpa-causal': {
      archetype: 'attention',
      title: 'SDPA 因果缩放点积流',
      metric: 'O(T²) 注意力矩阵',
      checkCausalMask: true,
      shapes: {
        q: ['B', 'H', 'T_q', 'D'],
        k: ['B', 'H', 'T_k', 'D'],
        v: ['B', 'H', 'T_k', 'D_v'],
        attn_mask: ['1', '1', 'T_q', 'T_k'],
      },
      stages: [
        { id: 'in', label: 'Q / K', dim: 'T_q × D', re: /\bq\b|\bk\b/, desc: '缩放点积输入查询与键张量 (B, H, T, D)' },
        { id: 'proj', label: 'QKᵀ / √D', dim: 'T_q × T_k', re: /matmul|@|einsum|sqrt|\*\*|transpose/, desc: '计算缩放相似度矩阵并对齐历史键位置' },
        { id: 'auxA', label: '因果掩码', sub: 'j ≤ i', re: /masked_fill|triu|tril|causal|mask/, desc: '屏蔽未来步上三角为 −∞，兼容矩形增量步进' },
        { id: 'auxB', label: 'Safe Max', sub: 's − max', re: /amax|max\(|softmax/, desc: '减去行最大值防止 exp 数值上溢' },
        { id: 'core', label: 'Causal Softmax', dim: 'T_q × T_k', mode: 'causal', re: /softmax|exp\(/, desc: '沿最后一维归一化为严格下三角注意力权重' },
        { id: 'mid', label: 'P · V', dim: 'T_q × D_v', re: /\bv\b/, desc: '按注意力权重对历史 Value 加权聚合' },
        { id: 'out', label: 'Out', dim: '(O, P)', re: /\breturn\b/, desc: '输出汇聚张量与归一化注意力权重矩阵' },
      ],
    },
    'rmsnorm-swiglu': {
      archetype: 'transform',
      title: 'RMSNorm 与 SwiGLU 门控流',
      metric: '无均值平移 · 双门控',
      shapes: {
        x: ['B', 'T', 'D'],
        weight: ['D'],
        w_gate: ['D_ff', 'D'],
        w_up: ['D_ff', 'D'],
        w_down: ['D', 'D_ff'],
      },
      stages: [
        { id: 'in', label: 'x', dim: 'T × D', re: /\bx\b/, desc: '隐藏状态输入 (..., D)' },
        { id: 'proj', label: 'RMSNorm', dim: 'x / rms(x)', re: /rsqrt|sqrt|mean|pow|\*\*\s*2/, desc: '仅按均方根归一化并乘以可学习缩放权重' },
        { id: 'auxA', label: 'Gate SiLU', sub: 'σ(xW_g)', re: /w_gate|silu|sigmoid/, desc: '门控支路经 SiLU 平滑激活筛选通道' },
        { id: 'auxB', label: 'Up 升维', sub: 'xW_u', re: /w_up/, desc: '内容支路升维至 D_ff 后与门控逐元素相乘' },
        { id: 'core', label: 'SwiGLU 通道矩阵', dim: 'T × D_ff', mode: 'band', re: /w_gate|w_up|\*/, desc: 'SiLU(xW_gate) ⊙ (xW_up) 门控融合激活' },
        { id: 'mid', label: '× W_down', dim: 'D_ff → D', re: /w_down/, desc: '下投影回残差流隐藏维度 D' },
        { id: 'out', label: 'Out', dim: 'T × D', re: /\breturn\b/, desc: '返回与输入同形的门控前馈输出' },
      ],
    },
    'rope-1d': {
      archetype: 'transform',
      title: '1D RoPE 复平面旋转流',
      metric: '相对位置内积不变',
      shapes: {
        x: ['B', 'H', 'T', 'D'],
        cos: ['T', 'D/2'],
        sin: ['T', 'D/2'],
        position_ids: ['B', 'T'],
      },
      stages: [
        { id: 'in', label: 'x', dim: 'T × D', re: /\bx\b|head_dim/, desc: '待编码查询或键张量 (B, H, T, D)' },
        { id: 'proj', label: 'θ_i 逆频', dim: 'base^(−2i/D)', re: /arange|base|10000|inv_freq|theta/, desc: '按维度下标生成几何衰减角频率向量' },
        { id: 'auxA', label: 'cos(mθ)', sub: '实部保留', re: /\bcos\b/, desc: '外积位置索引 m·θ 后的余弦旋转分量' },
        { id: 'auxB', label: 'sin(mθ)', sub: '偶奇正交', re: /\bsin\b/, desc: '奇偶成对交错或半切后的正弦旋转分量' },
        { id: 'core', label: '2D 相位旋转矩阵', dim: 'm − n 相对相位', mode: 'phase', re: /cos|sin|rotate|outer/, desc: '每对通道在二维平面旋转 mθ_i，使 q_m·k_n 仅依赖 m−n' },
        { id: 'mid', label: '成对重组', dim: 'T × D', re: /cat|stack|view|reshape/, desc: '恢复原通道排布并保持张量范数不变' },
        { id: 'out', label: 'x_rot', dim: 'B·H·T×D', re: /\breturn\b/, desc: '输出携带相对位置相位的旋转张量' },
      ],
    },
    'gqa-kv-cache': {
      archetype: 'attention',
      title: 'GQA 分组共享与增量缓存流',
      metric: 'KV 带宽降至 1/g',
      checkCausalMask: true,
      shapes: {
        q: ['B', 'H_q', 'T_new', 'D'],
        k: ['B', 'H_kv', 'T_new', 'D'],
        v: ['B', 'H_kv', 'T_new', 'D'],
      },
      stages: [
        { id: 'in', label: 'Q (H_q)', dim: 'H_q × T', re: /\bq\b/, desc: '多组查询头 (B, H_q, T_new, D)' },
        { id: 'proj', label: 'KV 拼接', dim: 'T_past+T_new', re: /kv_cache|cat\(/, desc: '沿序列维拼接历史 kv_cache 与当前步 k, v' },
        { id: 'auxA', label: '头分组映射', sub: 'H_q / H_kv', re: /repeat_interleave|expand|reshape|view/, desc: '每 g 个 Query 头共享同一份 KV 头' },
        { id: 'auxB', label: '矩形因果', sub: 'T_new ≤ T_k', re: /masked_fill|triu|tril|causal|is_causal/, desc: '解码期按偏置对角线屏蔽未来位置' },
        { id: 'core', label: 'GQA 因果注意力', dim: 'T_q × T_k', mode: 'gqa', re: /softmax|matmul|@|einsum/, desc: '同组查询头共享键值缓存完成缩放注意力' },
        { id: 'mid', label: '汇聚 V', dim: 'H_q × D', re: /\bv\b|v_full/, desc: '以归一化权重加权汇聚完整历史 Value' },
        { id: 'out', label: 'Out + Cache', dim: '(O, KV)', re: /\breturn\b/, desc: '返回本步输出及更新后的完整 KV Cache' },
      ],
    },
    'mla-absorb': {
      archetype: 'mla',
      title: 'MLA 实时光学网络流',
      metric: 'KV 缓存压缩 8×',
      checkCausalMask: true,
      shapes: {
        q_nope: ['B', 'H', 'T_q', 'd_nope'],
        q_rope: ['B', 'H', 'T_q', 'd_rope'],
        c_kv: ['B', 'T_k', 'd_c'],
        k_rope: ['B', '1', 'T_k', 'd_rope'],
        w_uk: ['H', 'd_nope', 'd_c'],
        w_uv: ['H', 'd_v', 'd_c'],
        causal_mask: ['1', '1', 'T_q', 'T_k'],
      },
      expectedReturn: ['B', 'H', 'T_q', 'd_v'],
    },
    'flash-online-softmax': {
      archetype: 'attention',
      title: 'FlashAttention 分块在线归约流',
      metric: 'O(N) 显存 · 零整阵物化',
      checkCausalMask: true,
      shapes: {
        q: ['B', 'H', 'T_q', 'D'],
        k: ['B', 'H', 'T_k', 'D'],
        v: ['B', 'H', 'T_k', 'D_v'],
      },
      stages: [
        { id: 'in', label: 'Q_i 块', dim: 'B_q × D', re: /block_q|range\(/, desc: '外循环切分查询块 Q_i 驻留片上 SRAM' },
        { id: 'proj', label: 'K_j / V_j', dim: 'B_kv × D', re: /block_kv|k\[|v\[/, desc: '内循环流式读入键值分块，不写回全量 S' },
        { id: 'auxA', label: '在线 m_i', sub: 'max 更新', re: /maximum|max\(|m_new|m_i/, desc: '维护块间运行最大值 m_i 保障数值稳定' },
        { id: 'auxB', label: '尺度修正', sub: 'exp(m−m\')', re: /exp\(|l_new|l_i|alpha|scale/, desc: '用缩放因子修正历史累加分母 l_i 与输出 O_i' },
        { id: 'core', label: '分块因果网格', dim: 'B_q × B_kv', mode: 'tiled', re: /masked_fill|triu|is_causal|softmax|exp\(/, desc: '跳过全屏蔽未来块，逐块完成在线 Softmax 归约' },
        { id: 'mid', label: 'O_i / l_i', dim: '片上归约', re: /o_i|acc|\/\s*l/, desc: '内循环结束后一次性除以最终分母 l_i' },
        { id: 'out', label: 'Out', dim: 'T_q × D_v', re: /\breturn\b/, desc: '与完整标准注意力的数值误差在浮点精度内等价' },
      ],
    },
    'moe-topk-router': {
      archetype: 'routing',
      title: 'Sparse MoE Top-K 稀疏路由流',
      metric: '条件计算 · 负载均衡',
      shapes: {
        x: ['B', 'T', 'D'],
        router_weight: ['E', 'D'],
        expert_weights: ['E', 'D_out', 'D'],
      },
      stages: [
        { id: 'in', label: 'Tokens x', dim: 'B·T × D', re: /\bx\b/, desc: '展平后的输入 Token 隐藏向量序列' },
        { id: 'proj', label: 'Router', dim: 'x · W_rᵀ', re: /router_weight|logits|linear|@|matmul|einsum/, desc: '门控线性投影输出每个专家的路由打分' },
        { id: 'auxA', label: 'Top-K 筛选', sub: '稀疏激活', re: /topk|top_k/, desc: '每个 Token 仅激活得分最高的 K 个专家' },
        { id: 'auxB', label: 'Aux Loss', sub: 'E·Σ f_i·P_i', re: /aux|load|balance|mean/, desc: 'Switch 辅助均衡损失防止路由坍缩到少数专家' },
        { id: 'core', label: 'Token → Expert 路由矩阵', dim: 'T × E 稀疏分发', mode: 'moe', re: /softmax|topk|expert_weights/, desc: '仅将 Token 分发至 Top-K 命中专家执行独立前馈' },
        { id: 'mid', label: '加权聚合', dim: 'Σ g_k·E_k(x)', re: /expert_weights|scatter|index_add|sum\(/, desc: '按归一化门控概率合并选中专家输出' },
        { id: 'out', label: '(Out, Aux)', dim: 'B·T×D_out', re: /\breturn\b/, desc: '返回稀疏前馈输出与负载均衡辅助损失标量' },
      ],
    },
    'topp-topk-sampling': {
      archetype: 'routing',
      title: '温度缩放与 Top-k / Top-p 核采样流',
      metric: '长尾截断 · 概率重归一',
      shapes: {
        logits: ['B', 'V'],
      },
      stages: [
        { id: 'in', label: 'Logits', dim: 'B × V', re: /\blogits\b/, desc: '词表原始未归一化对数几率 (B, V)' },
        { id: 'proj', label: '÷ Temp', dim: '锐化/平滑', re: /temperature/, desc: '除以温度系数调节分布熵与随机性' },
        { id: 'auxA', label: 'Top-k 阈值', sub: '截断低频', re: /top_k|topk/, desc: '保留前 k 高分候选，其余位置置为 −∞' },
        { id: 'auxB', label: 'Top-p 核', sub: 'cumsum ≤ p', re: /top_p|cumsum|sort\(/, desc: '按降序累积概率截断长尾且至少保留首词' },
        { id: 'core', label: '概率截断与重分布', dim: 'Nucleus 过滤', mode: 'sampling', re: /softmax|cumsum|masked_fill/, desc: '屏蔽尾部噪声词后重新归一化合法采样分布' },
        { id: 'mid', label: '重归一', dim: 'Σ p = 1', re: /softmax|\/\s*sum/, desc: '确保过滤后剩余候选概率严格和为 1' },
        { id: 'out', label: 'Probs', dim: 'B × V', re: /\breturn\b/, desc: '输出供多项式抽样的合法词表概率分布' },
      ],
    },
    'bpe-merge': {
      archetype: 'state',
      title: 'BPE 字节对频次统计与贪心合并流',
      metric: '无损压缩 · 确定性词表',
      shapes: {
        token_ids: ['L'],
      },
      stages: [
        { id: 'in', label: 'Token 序列', dim: 'list[int]', re: /token_ids/, desc: '初始字节或字符 ID 序列' },
        { id: 'proj', label: '邻接对计数', dim: '(a, b) 频次', re: /zip\(|Counter|counts|pair/, desc: '统计所有相邻二元组出现次数' },
        { id: 'auxA', label: 'Argmax 选优', sub: '高频优先', re: /max\(|best_pair|key=/, desc: '选取频次最高且字典序确定的合并对' },
        { id: 'auxB', label: '新 ID 分配', sub: 'start_id + i', re: /start_id|merges\[/, desc: '将获胜二元组映射为递增新词元 ID' },
        { id: 'core', label: '贪心序列压缩过程', dim: '多轮迭代合并', mode: 'bpe', re: /while|for\s+.*num_merges|merge/, desc: '从左到右不重叠替换命中对，逐轮缩短序列' },
        { id: 'mid', label: '编码回放', dim: 'encode_bpe', re: /encode_bpe|merges/, desc: '推理编码按学习顺序依次应用合并规则' },
        { id: 'out', label: '(Merges, IDs)', dim: '词表+序列', re: /\breturn\b/, desc: '返回合并映射表与压缩后的词元序列' },
      ],
    },
    'speculative-verify': {
      archetype: 'routing',
      title: '投机解码无损拒绝采样校验流',
      metric: '分布严格等价于目标模型',
      shapes: {
        draft_tokens: ['K'],
        draft_probs: ['K', 'V'],
        target_probs: ['K+1', 'V'],
        rand_u: ['K'],
      },
      stages: [
        { id: 'in', label: 'Draft K 步', dim: 'q(x_i)', re: /draft_tokens|draft_probs/, desc: '小模型连续草拟 K 个候选 Token 及其概率' },
        { id: 'proj', label: '目标并行验', dim: 'p(x_i)', re: /target_probs/, desc: '大模型单次前向并行给出 K+1 步真实分布' },
        { id: 'auxA', label: '接受准则', sub: 'u ≤ p/q', re: /rand_u|min\(|p\s*\/\s*q|ratio/, desc: '按 min(1, p/q) 判定是否无损接受草稿词' },
        { id: 'auxB', label: '残差修正', sub: 'norm(p−q)₊', re: /clamp|maximum|relu|residual/, desc: '首次拒绝处从正残差分布 norm(max(0, p−q)) 补采' },
        { id: 'core', label: '逐位接受/拒绝校验阵', dim: 'K 步串行判定', mode: 'spec', re: /for\s+|break|clamp|target_probs/, desc: '全接受时额外白嫖第 K+1 步 Bonus Token' },
        { id: 'mid', label: '下一词分布', dim: 'V 维分布', re: /next_dist|sum\(/, desc: '归一化残差分布或直接采用目标第 K+1 分布' },
        { id: 'out', label: '(Acc, Dist)', dim: '无损等价', re: /\breturn\b/, desc: '保证输出分布与纯目标模型自回归完全一致' },
      ],
    },
    'lora-linear': {
      archetype: 'transform',
      title: 'LoRA 低秩旁路与零延迟合并流',
      metric: 'r ≪ d · 推理零额外开销',
      shapes: {
        x: ['B', 'T', 'd_in'],
        base_weight: ['d_out', 'd_in'],
        lora_A: ['r', 'd_in'],
        lora_B: ['d_out', 'r'],
      },
      stages: [
        { id: 'in', label: 'x', dim: 'T × d_in', re: /\bx\b|base_weight/, desc: '输入激活张量 (..., d_in)' },
        { id: 'proj', label: '冻结主干', dim: 'x · W₀ᵀ', re: /base_weight|linear|@|matmul/, desc: '冻结预训练权重 W₀ 保持基础表征能力' },
        { id: 'auxA', label: '低秩降维 A', sub: 'd_in → r', re: /lora_A|lora_a/, desc: '高斯初始化矩阵 A 将激活压缩至低秩瓶颈 r' },
        { id: 'auxB', label: '零初始化 B', sub: 'r → d_out', re: /lora_B|lora_b|alpha/, desc: '零初始化矩阵 B 乘以缩放系数 α/r 保证起点恒等' },
        { id: 'core', label: '主干 + 低秩双路矩阵', dim: 'W₀ + (α/r)·BA', mode: 'lora', re: /merge|alpha|lora_B|lora_A/, desc: '训练态双路并行相加，部署态直接合并权重零延迟' },
        { id: 'mid', label: '合并/拆分', dim: 'merge()', re: /merge|unmerge|merged/, desc: '支持无损权重合并与热卸载回退' },
        { id: 'out', label: 'y', dim: 'T × d_out', re: /\breturn\b/, desc: '返回适配后的线性层输出张量' },
      ],
    },
    'dpo-grpo-loss': {
      archetype: 'routing',
      title: 'DPO 偏好与 GRPO 组内相对策略对齐流',
      metric: '无独立 Critic · 裁剪防崩塌',
      shapes: {
        policy_chosen_logps: ['B'],
        policy_rejected_logps: ['B'],
        ref_chosen_logps: ['B'],
        ref_rejected_logps: ['B'],
        new_logps: ['B', 'G', 'T'],
        old_logps: ['B', 'G', 'T'],
        ref_logps: ['B', 'G', 'T'],
        rewards: ['B', 'G'],
      },
      stages: [
        { id: 'in', label: 'Policy/Ref', dim: 'log π / π_ref', re: /logps/, desc: '策略模型与参考模型在正负样本或组采样上的对数概率' },
        { id: 'proj', label: '隐式奖励/优势', dim: 'β·Δlogπ / Â', re: /beta|rewards|mean|std/, desc: '计算 DPO 隐式奖励差或 GRPO 组内标准化优势' },
        { id: 'auxA', label: '比率裁剪', sub: 'clip[1−ε,1+ε]', re: /clip|clamp|ratio|exp\(/, desc: '非对称/对称 PPO 重要性比率裁剪限制步长' },
        { id: 'auxB', label: 'KL 惩罚', sub: 'D_KL(π‖π_ref)', re: /ref_logps|kl|logsigmoid/, desc: '约束策略分布不偏离参考基座模型过远' },
        { id: 'core', label: 'Token 级策略目标矩阵', dim: 'B × G × T', mode: 'align', re: /logsigmoid|minimum|min\(|response_mask/, desc: '按有效响应掩码聚合损失，避免长度偏置' },
        { id: 'mid', label: '掩码均值', dim: 'Mask Mean', re: /response_mask|mean\(|sum\(/, desc: '仅对非填充有效 Token 求梯度期望' },
        { id: 'out', label: 'Loss', dim: '标量目标', re: /\breturn\b/, desc: '返回可微标量损失及奖励/优势监控指标' },
      ],
    },
    'paged-attention': {
      archetype: 'attention',
      title: 'PagedAttention 块表映射与 CoW 写时复制流',
      metric: '零连续显存碎片',
      shapes: {
        q: ['B', 'H_q', 'D'],
        k_cache: ['num_blocks', 'H_kv', 'block_size', 'D'],
        v_cache: ['num_blocks', 'H_kv', 'block_size', 'D'],
        block_tables: ['B', 'max_num_blocks'],
        context_lens: ['B'],
      },
      stages: [
        { id: 'in', label: 'Decode q', dim: 'B × H_q × D', re: /\bq\b/, desc: '单步自回归解码查询向量' },
        { id: 'proj', label: 'Block Table', dim: '逻辑 → 物理块', re: /block_tables|context_lens|block_size/, desc: '按逻辑页号索引非连续物理 KV 块地址' },
        { id: 'auxA', label: '物理页汇聚', sub: 'Gather KV', re: /k_cache|v_cache/, desc: '从块池零碎片读取有效长度内的历史键值' },
        { id: 'auxB', label: 'CoW 写复制', sub: 'ref_count > 1', re: /ref_counts|free_blocks|clone|copy/, desc: '共享前缀写入前检查引用计数，大于 1 时分配新物理块' },
        { id: 'core', label: '分页块注意力矩阵', dim: '多块非连续寻址', mode: 'paged', re: /softmax|matmul|@|einsum/, desc: '跨物理块计算缩放点积并忽略尾块空槽位' },
        { id: 'mid', label: '加权聚合', dim: 'Σ α·V_blk', re: /v_cache|out/, desc: '汇总各物理块值向量输出单步表征' },
        { id: 'out', label: 'Out / Table', dim: 'B·H_q×D', re: /\breturn\b/, desc: '返回解码结果及 CoW 更新后的块表与引用计数' },
      ],
    },
    'stable-cross-entropy-backward': {
      archetype: 'state',
      title: '数值稳定交叉熵与解析反向梯度流',
      metric: '无 Autograd · 手写 dLogits',
      shapes: {
        logits: ['N', 'V'],
        targets: ['N'],
      },
      stages: [
        { id: 'in', label: 'Logits', dim: 'N × V', re: /\blogits\b/, desc: '分类头原始打分矩阵与目标标签索引' },
        { id: 'proj', label: 'LogSumExp', dim: 'm + log Σe^(x−m)', re: /max\(|amax|logsumexp|exp\(/, desc: '先减每行最大值消除 exp 溢出与下溢' },
        { id: 'auxA', label: 'Ignore 掩码', sub: '!= −100', re: /ignore_index|valid/, desc: '屏蔽填充标签位置，不计入有效分母与梯度' },
        { id: 'auxB', label: '平滑标签', sub: '(1−ε)y + ε/V', re: /label_smoothing|smooth/, desc: '按平滑系数融合独热分布与均匀先验' },
        { id: 'core', label: '前向损失 & 解析梯度', dim: 'dL/dz = (p − y)/N', mode: 'ce', re: /softmax|exp\(|dlogits|grad/, desc: '解析求导直接得到 (softmax − target_dist) / N_valid' },
        { id: 'mid', label: '有效归一化', dim: '÷ N_valid', re: /sum\(|mean\(|clamp/, desc: '全 ignore 边界安全返回 0 损失与全零梯度' },
        { id: 'out', label: '(Loss, dZ)', dim: '前向+反向', re: /\breturn\b/, desc: '返回标量交叉熵与解析梯度矩阵 dlogits' },
      ],
    },
    'group-quant-dequant': {
      archetype: 'state',
      title: 'W4/INT4 分组量化与 FP8 块缩放流',
      metric: '分组动态范围 · 压缩量化误差',
      shapes: {
        weight: ['O', 'I'],
        x: ['M', 'N'],
      },
      stages: [
        { id: 'in', label: 'FP 权重', dim: 'O × I', re: /\bweight\b|\bx\b/, desc: '高精度浮点权重矩阵或激活张量' },
        { id: 'proj', label: 'Group/Tile 切分', dim: '按组/块重排', re: /group_size|tile_m|tile_n|reshape|view/, desc: '切分为局部组或二维 Tile 以抑制离群值污染' },
        { id: 'auxA', label: 'Scale / Zero', sub: '对称/非对称', re: /symmetric|scale|zero|amax|max\(/, desc: '按组计算缩放因子 s 与零点偏移 z' },
        { id: 'auxB', label: '整点截断', sub: 'round+clamp', re: /round|clamp|fp8_max/, desc: '量化映射至目标低比特整数或 FP8 范围' },
        { id: 'core', label: '分组量化与反量化块阵', dim: '组内独立缩放', mode: 'quant', re: /dequant|scales|zeros/, desc: '反量化重建 (q − z) · s 并可视化量化误差分布' },
        { id: 'mid', label: '形状还原', dim: 'O × I', re: /reshape|view/, desc: '还原至原始矩阵尺寸以接入线性层计算' },
        { id: 'out', label: '(Q, S, Deq)', dim: '量化产物', re: /\breturn\b/, desc: '输出量化编码、缩放表与反量化重建矩阵' },
      ],
    },
    'adamw-step-clip': {
      archetype: 'state',
      title: 'AdamW 解耦权重衰减与全局范数裁剪流',
      metric: '解耦衰减 · 偏置校正',
      shapes: {
        params: ['K'],
        grads: ['K'],
        exp_avgs: ['K'],
        exp_avg_sqs: ['K'],
      },
      stages: [
        { id: 'in', label: 'Grads gₜ', dim: 'K 组参数', re: /\bgrads\b|\bparams\b/, desc: '本步反向传播采集的全部参数梯度列表' },
        { id: 'proj', label: '全局 L2 裁剪', dim: '‖g‖₂ ≤ max', re: /clip_grad|max_norm|total_norm|norm/, desc: '跨全部参数联合计算全局 L2 范数并等比缩放' },
        { id: 'auxA', label: '一阶矩 mₜ', sub: 'β₁m + (1−β₁)g', re: /exp_avgs|beta1|betas/, desc: '指数移动平均累积梯度方向动量' },
        { id: 'auxB', label: '二阶矩 vₜ', sub: 'β₂v + (1−β₂)g²', re: /exp_avg_sqs|beta2|\*\*\s*2/, desc: '累积梯度平方自适应调节逐通道学习率' },
        { id: 'core', label: '动量校正与解耦更新', dim: 'm̂ / (√v̂ + ε)', mode: 'adam', re: /bias_correction|weight_decay|sqrt/, desc: '权重衰减直接作用于参数本身，不混入二阶矩' },
        { id: 'mid', label: 'decay_mask', sub: '跳过 Norm/Bias', dim: '选择性衰减', re: /decay_mask|weight_decay/, desc: '按掩码保护归一化权重与偏置项免受衰减' },
        { id: 'out', label: 'θₜ₊₁', dim: '(P, M, V, ‖g‖)', re: /\breturn\b/, desc: '返回更新后的参数、动量状态与裁剪前总范数' },
      ],
    },
    'lora-backward': {
      archetype: 'transform',
      title: 'LoRA 解析反向传播与有限差分验算流',
      metric: '手推 dA / dB / dX · 中心差分',
      shapes: {
        x: ['B', 'T', 'd_in'],
        w0: ['d_out', 'd_in'],
        lora_a: ['r', 'd_in'],
        lora_b: ['d_out', 'r'],
        grad_out: ['B', 'T', 'd_out'],
      },
      stages: [
        { id: 'in', label: 'x / dY', dim: 'd_in & d_out', re: /\bx\b|grad_out/, desc: '前向输入激活与上游回传梯度 grad_out' },
        { id: 'proj', label: '前向低秩', dim: 'h = x · Aᵀ', re: /lora_a|lora_b|w0/, desc: '缓存中间低秩激活 h = xAᵀ 供反向复用' },
        { id: 'auxA', label: '解析 dB / dA', sub: '链式法则', re: /dB|dA|grad_b|grad_a/, desc: 'dB = s·dYᵀh，dA = s·(dY·B)ᵀx 精确匹配缩放因子' },
        { id: 'auxB', label: '解析 dX', sub: 'W₀ + s·BA', re: /dX|grad_x/, desc: '同时合并主干路径 dY·W₀ 与低秩路径 s·dY·B·A' },
        { id: 'core', label: '前后向梯度耦合矩阵', dim: '解析 vs 数值差分', mode: 'lora_bwd', re: /numerical_grad|eps|2\s*\*\s*eps/, desc: '中心有限差分 (f(θ+ε)−f(θ−ε))/(2ε) 交叉校验手写梯度' },
        { id: 'mid', label: '误差校验', dim: 'max|Δ| < 1e-5', re: /eps|numerical/, desc: '确保解析梯度与数值梯度严格对齐' },
        { id: 'out', label: '(y,dX,dA,dB)', dim: '四元组', re: /\breturn\b/, desc: '返回前向输出及三路解析梯度张量' },
      ],
    },
    'radix-prefix-cache': {
      archetype: 'attention',
      title: 'RadixAttention 前缀树匹配与 LRU 淘汰流',
      metric: '跨请求前缀共享 · 零重复预填充',
      shapes: {
        token_ids: ['L'],
        kv_ids: ['L'],
      },
      stages: [
        { id: 'in', label: 'Token IDs', dim: '输入前缀', re: /token_ids/, desc: '新到达请求的完整 Token ID 序列' },
        { id: 'proj', label: '最长前缀匹配', dim: 'match_prefix', re: /match_prefix|children/, desc: '沿 Radix 压缩边逐段匹配已缓存 KV 句柄' },
        { id: 'auxA', label: '边分裂插入', sub: 'Edge Split', re: /insert|split/, desc: '部分重合时原位分裂边节点并复用共享前缀段' },
        { id: 'auxB', label: 'Pin 保护', sub: 'pin_prefix', re: /pin_prefix|unpin|lock|pin/, desc: '在途请求加锁路径禁止被淘汰，结束后释放' },
        { id: 'core', label: '前缀树共享与 LRU 矩阵', dim: '命中 / 锁定 / 淘汰', mode: 'radix', re: /evict|lru|timestamp|time/, desc: '优先淘汰未加锁的最久未使用叶节点释放预算' },
        { id: 'mid', label: '缓存水位', dim: 'cached_tokens', re: /cached_tokens|max_tokens/, desc: '实时维护树内总缓存 Token 数不超配额' },
        { id: 'out', label: 'KV Reuse', dim: '共享命中', re: /\breturn\b/, desc: '直接复用命中段 KV，仅对增量后缀做预填充' },
      ],
    },
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtShape(sh) {
    return '(' + sh.join(', ') + ')';
  }

  function levenshtein(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
    }
    return dp[a.length][b.length];
  }

  function suggestName(name, knownSet) {
    let best = '';
    let bestD = 3;
    knownSet.forEach((cand) => {
      if (cand.length < 2) return;
      const d = levenshtein(name, cand);
      if (d < bestD) {
        bestD = d;
        best = cand;
      }
    });
    return best;
  }

  function tokenizeLine(raw) {
    const tokens = [];
    let i = 0;
    while (i < raw.length) {
      const ch = raw[i];
      if (ch === '#') break;
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"' || ch === "'") {
        const q = ch;
        const start = i;
        if (raw.slice(i, i + 3) === q + q + q) {
          const endIdx = raw.indexOf(q + q + q, i + 3);
          if (endIdx === -1) {
            tokens.push({ type: 'DOC_OPEN', val: raw.slice(start), q, start, end: raw.length });
            break;
          }
          i = endIdx + 3;
          tokens.push({ type: 'STR', val: raw.slice(start, i), inner: raw.slice(start + 3, i - 3), start, end: i });
          continue;
        }
        i++;
        while (i < raw.length && raw[i] !== q) {
          if (raw[i] === '\\') i++;
          i++;
        }
        if (i >= raw.length) {
          tokens.push({ type: 'UNCLOSED_STR', val: raw.slice(start), start, end: raw.length });
          break;
        }
        i++;
        tokens.push({ type: 'STR', val: raw.slice(start, i), inner: raw.slice(start + 1, i - 1), start, end: i });
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        const start = i++;
        while (i < raw.length && /[A-Za-z0-9_]/.test(raw[i])) i++;
        tokens.push({ type: 'ID', val: raw.slice(start, i), start, end: i });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        const start = i++;
        while (i < raw.length && /[0-9._eEjJ]/.test(raw[i])) i++;
        tokens.push({ type: 'NUM', val: raw.slice(start, i), start, end: i });
        continue;
      }
      const two = raw.slice(i, i + 2);
      if (['==', '!=', '<=', '>=', '->', '**', '//', '+=', '-=', '*=', '/=', ':='].includes(two)) {
        tokens.push({ type: 'OP', val: two, start: i, end: i + 2 });
        i += 2;
        continue;
      }
      const map = { '(': 'LP', ')': 'RP', '[': 'LB', ']': 'RB', '{': 'LC', '}': 'RC', ',': 'COMMA', ':': 'COLON', '.': 'DOT', ';': 'SEMI' };
      if (map[ch]) {
        tokens.push({ type: map[ch], val: ch, start: i, end: i + 1 });
        i++;
        continue;
      }
      if ('=+-*/@%<>|&^~'.includes(ch)) {
        tokens.push({ type: 'OP', val: ch, start: i, end: i + 1 });
        i++;
        continue;
      }
      tokens.push({ type: 'OTHER', val: ch, start: i, end: i + 1 });
      i++;
    }
    return tokens;
  }

  function splitCallArgs(toks, openIdx) {
    const args = [];
    let cur = [];
    let depth = 0;
    for (let i = openIdx + 1; i < toks.length; i++) {
      const t = toks[i];
      if (t.type === 'LP' || t.type === 'LB' || t.type === 'LC') { depth++; cur.push(t); }
      else if (t.type === 'RP' || t.type === 'RB' || t.type === 'RC') {
        if (depth === 0) {
          if (cur.length) args.push(cur);
          return { args, closeIdx: i, unclosed: false };
        }
        depth--;
        cur.push(t);
      } else if (t.type === 'COMMA' && depth === 0) {
        args.push(cur);
        cur = [];
      } else {
        cur.push(t);
      }
    }
    if (cur.length) args.push(cur);
    return { args, closeIdx: toks.length - 1, unclosed: true };
  }

  function parseSignatureParams(code) {
    const params = new Set(['self', 'cls', 'causal_mask']);
    const clean = String(code || '').replace(/"""[\s\S]*?"""|'''[\s\S]*?'''/g, '');
    const defRe = /\bdef\s+([A-Za-z_]\w*)\s*\(([\s\S]*?)\)\s*(?:->[\s\S]*?)?:/g;
    let m;
    while ((m = defRe.exec(clean)) !== null) {
      params.add(m[1]);
      const rawArgs = m[2].split(',');
      for (const a of rawArgs) {
        const name = a.split(':')[0].split('=')[0].replace(/^\*+/, '').trim();
        if (/^[A-Za-z_]\w*$/.test(name)) params.add(name);
      }
    }
    const clsRe = /\bclass\s+([A-Za-z_]\w*)/g;
    while ((m = clsRe.exec(clean)) !== null) params.add(m[1]);
    const impRe = /\b(?:import|from)\s+([A-Za-z_]\w*)(?:\s+import\s+([^\n]+))?/g;
    while ((m = impRe.exec(clean)) !== null) {
      params.add(m[1]);
      if (m[2]) {
        m[2].split(',').forEach((part) => {
          const alias = part.split(/\s+as\s+/);
          const nm = (alias[1] || alias[0]).trim();
          if (/^[A-Za-z_]\w*$/.test(nm)) params.add(nm);
        });
      }
    }
    return params;
  }

  function inferMlaStage(lhs, raw) {
    const s = (lhs || '') + ' ' + (raw || '');
    if (/\bq_abs\b/.test(lhs || '') || (/\bw_uk\b/.test(raw) && !/\bs_nope\b/.test(lhs || ''))) return 'q_abs';
    if (/\bs_rope\b|rope/.test(s)) return 'rope';
    if (/\bs_nope\b/.test(lhs || '')) return 'c_kv';
    if (/\bscores\b|\battn\b|softmax|masked_fill/.test(s)) return 'attn';
    if (/\bo_lat\b/.test(lhs || '')) return 'o_lat';
    if (/\bout\b|\bw_uv\b/.test(s)) return 'out';
    if (/\bc_kv\b/.test(s)) return 'c_kv';
    return 'attn';
  }

  /* ===================== 通用静态语法与符号张量维度分析引擎 ===================== */
  function analyzeOperatorCode(op, code) {
    const slug = (op && op.slug) || 'mla-absorb';
    const spec = OP_SPECS[slug] || OP_SPECS['sdpa-causal'];
    const rawCode = String(code == null ? '' : code);
    const lines = rawCode.split('\n');
    const diags = [];

    const env = {};
    const defined = parseSignatureParams(rawCode);
    Object.keys(spec.shapes || {}).forEach((k) => {
      env[k] = spec.shapes[k].slice();
      defined.add(k);
    });

    // 收集禁止调用的黑盒 API
    const forbidCalls = [];
    if (op && Array.isArray(op.forbidCalls)) {
      op.forbidCalls.forEach((f) => { if (f) forbidCalls.push(String(f)); });
    }

    // 初始化阶段状态
    const stageState = {};
    if (spec.archetype === 'mla') {
      stageState.q_abs = { ok: false, err: false, line: null, shape: null, diag: null };
      stageState.c_kv = { ok: false, err: false, line: null, shape: null, diag: null, wrongVar: null };
      stageState.rope = { ok: false, err: false, line: null, shape: null, diag: null };
      stageState.attn = { ok: false, err: false, warn: false, line: null, shape: null, diag: null, hasMask: false };
      stageState.o_lat = { ok: false, err: false, line: null, shape: null, diag: null };
      stageState.out = { ok: false, err: false, line: null, shape: null, diag: null };
    } else {
      (spec.stages || []).forEach((st) => {
        stageState[st.id] = { ok: false, err: false, warn: false, line: null, shape: null, diag: null, wrongVar: null };
      });
      stageState.hasMask = false;
    }

    let inDocstring = null; // '"""' | "'''" | null
    let inDefHeader = false;
    let openStack = []; // { ch, line, col }
    let hasBodyStatements = false;
    let onlyPlaceholder = true;
    let hasSoftmax = false;
    let softmaxLine = null;
    let hasCausalMask = false;

    const isValToken = (t) => t && (t.type === 'ID' || t.type === 'NUM' || t.type === 'STR' || t.type === 'RP' || t.type === 'RB');

    for (let li = 0; li < lines.length; li++) {
      const raw = lines[li];
      const lineNo = li + 1;
      const trimmed = raw.trim();

      // 跨行 docstring 跳过
      if (inDocstring) {
        const closeIdx = raw.indexOf(inDocstring);
        if (closeIdx !== -1) inDocstring = null;
        continue;
      }
      if (/^("""|''')/.test(trimmed)) {
        const q3 = trimmed.slice(0, 3);
        const rest = trimmed.slice(3);
        if (rest.indexOf(q3) === -1) inDocstring = q3;
        continue;
      }

      if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('@')) continue;

      const toks = tokenizeLine(raw);
      if (!toks.length) continue;

      // 跳过 import / from / class / def 头部（跨行签名追踪）
      if (toks[0].type === 'ID' && (toks[0].val === 'import' || toks[0].val === 'from' || toks[0].val === 'class')) {
        continue;
      }
      if (toks[0].type === 'ID' && toks[0].val === 'def') {
        inDefHeader = !trimmed.replace(/#.*$/, '').trim().endsWith(':');
        continue;
      }
      if (inDefHeader) {
        if (trimmed.replace(/#.*$/, '').trim().endsWith(':')) inDefHeader = false;
        continue;
      }

      // 检测到有效函数体语句
      hasBodyStatements = true;
      if (/\braise\s+NotImplementedError\b/.test(raw) || trimmed === 'pass') {
        continue;
      }
      onlyPlaceholder = false;

      // 检查 docstring 位于行中起始
      const docOpen = toks.find((t) => t.type === 'DOC_OPEN');
      if (docOpen) {
        inDocstring = docOpen.q + docOpen.q + docOpen.q;
        continue;
      }

      // 识别赋值目标 (支持 `a = ...` 和 `a, b = ...` 和 `for x in ...`)
      let lhsList = [];
      let rhsStart = 0;
      const eqIdx = toks.findIndex((t, idx) => t.type === 'OP' && t.val === '=' && idx > 0);
      const parenBeforeEq = eqIdx > 0 && toks.slice(0, eqIdx).some((t) => t.type === 'LP');
      if (eqIdx > 0 && !parenBeforeEq) {
        for (let k = 0; k < eqIdx; k++) {
          if (toks[k].type === 'ID' && !(k > 0 && toks[k - 1].type === 'DOT')) {
            lhsList.push(toks[k].val);
          }
        }
        rhsStart = eqIdx + 1;
      }
      if (toks[0].type === 'ID' && toks[0].val === 'for') {
        const inIdx = toks.findIndex((t) => t.type === 'ID' && t.val === 'in');
        if (inIdx > 1) {
          for (let k = 1; k < inIdx; k++) {
            if (toks[k].type === 'ID') defined.add(toks[k].val);
          }
          rhsStart = inIdx + 1;
        }
      }
      // 列表推导 / 生成器表达式内部变量预先加入 scope
      for (let ti = 0; ti < toks.length - 1; ti++) {
        if (toks[ti].type === 'ID' && toks[ti].val === 'for' && toks[ti + 1].type === 'ID') {
          defined.add(toks[ti + 1].val);
          if (toks[ti + 2] && toks[ti + 2].type === 'COMMA' && toks[ti + 3] && toks[ti + 3].type === 'ID') {
            defined.add(toks[ti + 3].val);
          }
        }
      }

      const lhs = lhsList[0] || null;
      const isReturn = toks[0].type === 'ID' && toks[0].val === 'return';

      // 确定当前行归属的网络阶段
      let stageKey = 'core';
      if (spec.archetype === 'mla') {
        stageKey = isReturn ? 'out' : inferMlaStage(lhs, raw);
      } else {
        stageKey = isReturn ? 'out' : 'core';
        const stagesArr = spec.stages || [];
        for (let si = stagesArr.length - 1; si >= 0; si--) {
          const stDef = stagesArr[si];
          if (stDef.id === 'in' || stDef.id === 'out') continue;
          if (stDef.re && stDef.re.test(raw.replace(/#.*$/, ''))) {
            stageKey = stDef.id;
            break;
          }
        }
      }

      const markStageErr = (d) => {
        diags.push(d);
        if (stageState[stageKey]) {
          stageState[stageKey].err = true;
          stageState[stageKey].line = lineNo;
          stageState[stageKey].diag = d;
          if (d.wrongVar) stageState[stageKey].wrongVar = d.wrongVar;
        }
      };

      // 1) 未闭合引号检测
      const unclosedStr = toks.find((t) => t.type === 'UNCLOSED_STR');
      if (unclosedStr) {
        markStageErr({
          line: lineNo, severity: 'err', kind: '语法错误', stage: stageKey,
          colStart: unclosedStr.start, colEnd: unclosedStr.end,
          msg: '字符串引号未闭合',
          htmlMsg: '字符串引号未闭合，请补全成对引号。',
        });
        lhsList.forEach((v) => defined.add(v));
        continue;
      }

      // 2) 跨行括号平衡栈更新（捕获多余右括号）
      let strayClose = null;
      const openMap = { LP: ')', LB: ']', LC: '}' };
      const closeSet = new Set(['RP', 'RB', 'RC']);
      for (const t of toks) {
        if (openMap[t.type]) {
          openStack.push({ expected: openMap[t.type], ch: t.val, line: lineNo, colStart: t.start, colEnd: t.end, stage: stageKey });
        } else if (closeSet.has(t.type)) {
          if (!openStack.length || openStack[openStack.length - 1].expected !== t.val) {
            strayClose = t;
            break;
          }
          openStack.pop();
        }
      }
      if (strayClose) {
        markStageErr({
          line: lineNo, severity: 'err', kind: '括号不匹配', stage: stageKey,
          colStart: strayClose.start, colEnd: strayClose.end,
          msg: `存在多余或错配的闭合括号 "${strayClose.val}"`,
          htmlMsg: `存在多余或错配的闭合括号 <code>${esc(strayClose.val)}</code>。`,
        });
        lhsList.forEach((v) => defined.add(v));
        continue;
      }

      // 3) 相邻值之间漏写逗号或运算符检测（精确捕获 `c_kv q_abs`）
      let syntaxErr = false;
      for (let ti = rhsStart; ti < toks.length - 1; ti++) {
        const a = toks[ti];
        const b = toks[ti + 1];
        if (a.type === 'ID' && PY_KEYWORDS.has(a.val)) continue;
        if (b.type === 'ID' && PY_KEYWORDS.has(b.val)) continue;
        if (a.type === 'ID' && a.val === 'f' && b.type === 'STR') continue; // f-string
        if (a.type === 'ID' && a.val === 'r' && b.type === 'STR') continue; // raw string
        if (isValToken(a) && (b.type === 'ID' || b.type === 'NUM' || b.type === 'STR')) {
          syntaxErr = true;
          markStageErr({
            line: lineNo, severity: 'err', kind: '语法错误', stage: stageKey,
            colStart: a.start, colEnd: b.end,
            msg: `参数 ${a.val} 与 ${b.val} 之间缺少逗号 ',' 或运算符`,
            htmlMsg: `<code>${esc(a.val)}</code> 与 <code>${esc(b.val)}</code> 之间缺少逗号 <code>,</code>（或运算符）。`,
          });
          break;
        }
      }
      if (syntaxErr) {
        lhsList.forEach((v) => defined.add(v));
        continue;
      }

      // 4) 禁止调用黑盒高阶算子检查
      let hitForbid = null;
      for (const fb of forbidCalls) {
        const idx = raw.replace(/#.*$/, '').indexOf(fb);
        if (idx !== -1 && !/^\s*def\s+/.test(raw)) {
          hitForbid = { name: fb, start: idx, end: idx + fb.length };
          break;
        }
      }
      if (hitForbid) {
        markStageErr({
          line: lineNo, severity: 'err', kind: '黑盒禁令', stage: stageKey,
          colStart: hitForbid.start, colEnd: hitForbid.end,
          msg: `题目禁止直接调用高阶黑盒接口 ${hitForbid.name}`,
          htmlMsg: `本题禁止直接调用高阶接口 <code>${esc(hitForbid.name)}</code>，请使用基础张量运算手写。`,
        });
        lhsList.forEach((v) => defined.add(v));
        continue;
      }

      // 5) 未定义变量与拼写建议检查
      let undefErr = false;
      for (let ti = rhsStart; ti < toks.length; ti++) {
        const t = toks[ti];
        if (t.type !== 'ID' || PY_KEYWORDS.has(t.val)) continue;
        const prev = toks[ti - 1];
        const next = toks[ti + 1];
        if (prev && prev.type === 'DOT') continue;
        if (next && next.type === 'OP' && next.val === '=') continue;
        if (next && next.type === 'COLON') continue;
        if (!defined.has(t.val)) {
          undefErr = true;
          const sug = suggestName(t.val, defined);
          markStageErr({
            line: lineNo, severity: 'err', kind: '未定义变量', stage: stageKey,
            colStart: t.start, colEnd: t.end,
            msg: `变量 ${t.val} 未定义` + (sug ? `（是否拼写为 ${sug}？）` : ''),
            htmlMsg: `变量 <code>${esc(t.val)}</code> 未定义` + (sug ? `，是否拼写为 <code>${esc(sug)}</code>？` : '。'),
          });
          break;
        }
      }
      if (undefErr) {
        lhsList.forEach((v) => defined.add(v));
        continue;
      }

      // 6) 符号化 torch.einsum("...", a, b) 阶数与逐轴维度推导
      const einsumIdx = toks.findIndex((t, idx) => t.type === 'ID' && t.val === 'einsum' && toks[idx + 1] && toks[idx + 1].type === 'LP');
      if (einsumIdx !== -1) {
        const call = splitCallArgs(toks, einsumIdx + 1);
        const nonEmpty = call.args.filter((a) => a.length > 0);
        if (!call.unclosed && nonEmpty.length >= 2 && nonEmpty[0].length === 1 && nonEmpty[0][0].type === 'STR') {
          const eqStr = nonEmpty[0][0].inner.replace(/\s+/g, '');
          const parts = eqStr.split('->');
          const inSpecs = parts[0].split(',').filter(Boolean);
          const outSpec = parts[1] || '';
          const tensorArgs = nonEmpty.slice(1);

          if (inSpecs.length !== tensorArgs.length) {
            markStageErr({
              line: lineNo, severity: 'err', kind: '参数数量错配', stage: stageKey,
              colStart: nonEmpty[0][0].start, colEnd: toks[call.closeIdx].end,
              msg: `einsum 方程 "${eqStr}" 声明了 ${inSpecs.length} 个输入，实际传入 ${tensorArgs.length} 个`,
              htmlMsg: `方程 <code>"${esc(eqStr)}"</code> 期望 <code>${inSpecs.length}</code> 个张量，实际传入 <code>${tensorArgs.length}</code> 个。`,
            });
            lhsList.forEach((v) => defined.add(v));
            continue;
          }

          const bindings = {};
          let einsumErr = null;
          const argNames = [];

          for (let ai = 0; ai < inSpecs.length; ai++) {
            const sp = inSpecs[ai];
            const argToks = tensorArgs[ai];
            const argName = argToks.length === 1 && argToks[0].type === 'ID' ? argToks[0].val : argToks.map((x) => x.val).join('');
            argNames.push(argName);
            const shape = env[argName];
            const s0 = argToks[0].start;
            const s1 = argToks[argToks.length - 1].end;
            if (!shape) continue;

            if (sp.length !== shape.length) {
              einsumErr = {
                line: lineNo, severity: 'err', kind: '阶数失配', stage: stageKey,
                colStart: s0, colEnd: s1,
                msg: `${argName} 为 ${shape.length} 维 ${fmtShape(shape)}，但下标 "${sp}" 需要 ${sp.length} 维`,
                htmlMsg: `<code>${esc(argName)}</code> 实际为 ${shape.length} 维 <code>${esc(fmtShape(shape))}</code>，与下标 <code>"${esc(sp)}"</code>（${sp.length} 维）不匹配。`,
              };
              break;
            }

            for (let ax = 0; ax < sp.length; ax++) {
              const ch = sp[ax];
              const dim = shape[ax];
              if (ch === '1') {
                if (dim !== '1') {
                  einsumErr = {
                    line: lineNo, severity: 'err', kind: '广播轴冲突', stage: stageKey,
                    colStart: s0, colEnd: s1,
                    msg: `下标 "${sp}" 第 ${ax} 维要求为 1，但 ${argName} 该维为 ${dim}`,
                    htmlMsg: `下标 <code>"${esc(sp)}"</code> 第 ${ax} 维要求为 <code>1</code>，但 <code>${esc(argName)}</code> 该维为 <code>${esc(dim)}</code>。`,
                  };
                  break;
                }
                continue;
              }
              if (!bindings[ch]) {
                bindings[ch] = { dim, arg: argName, axis: ax };
              } else {
                const prev = bindings[ch];
                if (prev.dim !== dim && prev.dim !== '1' && dim !== '1') {
                  const extra = (slug === 'mla-absorb' && stageKey === 'c_kv' && argName === 'w_uk')
                    ? '（疑似误传 w_uk，内容打分应接入 c_kv）'
                    : (slug === 'mla-absorb' && stageKey === 'rope' && (argName === 'c_kv' || argName === 'q_abs'))
                      ? '（旋转支路应接入 q_rope 与 k_rope）'
                      : '';
                  einsumErr = {
                    line: lineNo, severity: 'err', kind: '维度冲突', stage: stageKey,
                    colStart: s0, colEnd: s1, wrongVar: argName,
                    msg: `下标 '${ch}' 冲突：${prev.arg}[${prev.axis}]=${prev.dim} ≠ ${argName}[${ax}]=${dim}${extra}`,
                    htmlMsg: `下标 <code>'${esc(ch)}'</code> 维度冲突：<code>${esc(prev.arg)}</code> 为 <code>${esc(prev.dim)}</code>，而 <code>${esc(argName)}</code> 为 <code>${esc(dim)}</code>${esc(extra)}。`,
                  };
                  break;
                }
                if (prev.dim === '1' && dim !== '1') bindings[ch] = { dim, arg: argName, axis: ax };
              }
            }
            if (einsumErr) break;
          }

          if (einsumErr) {
            markStageErr(einsumErr);
            lhsList.forEach((v) => defined.add(v));
            continue;
          }

          if (outSpec) {
            const outShape = [];
            let missing = null;
            for (const ch of outSpec) {
              if (!bindings[ch]) { missing = ch; break; }
              outShape.push(bindings[ch].dim);
            }
            if (missing) {
              markStageErr({
                line: lineNo, severity: 'err', kind: '下标未绑定', stage: stageKey,
                colStart: nonEmpty[0][0].start, colEnd: nonEmpty[0][0].end,
                msg: `输出下标 '${missing}' 未在输入侧声明`,
                htmlMsg: `输出下标 <code>'${esc(missing)}'</code> 未在输入张量中出现。`,
              });
            } else {
              if (lhs) env[lhs] = outShape;
              if (spec.archetype === 'mla') {
                if (argNames.includes('w_uk') && argNames.includes('q_nope')) {
                  stageState.q_abs = { ok: true, err: false, line: lineNo, shape: outShape, diag: null };
                } else if (argNames.includes('c_kv') && argNames.includes('q_abs')) {
                  stageState.c_kv = { ok: true, err: false, line: lineNo, shape: outShape, diag: null };
                } else if (argNames.includes('q_rope') && argNames.includes('k_rope')) {
                  stageState.rope = { ok: true, err: false, line: lineNo, shape: outShape, diag: null };
                } else if (argNames.includes('c_kv') && argNames.includes('attn')) {
                  stageState.o_lat = { ok: true, err: false, line: lineNo, shape: outShape, diag: null };
                } else if (argNames.includes('w_uv') && argNames.includes('o_lat')) {
                  stageState.out = { ok: true, err: false, line: lineNo, shape: outShape, diag: null };
                } else if (isReturn && spec.expectedReturn && outShape.join(',') !== spec.expectedReturn.join(',')) {
                  markStageErr({
                    line: lineNo, severity: 'err', kind: '返回维度错配', stage: 'out',
                    colStart: toks[einsumIdx].start, colEnd: toks[call.closeIdx].end,
                    msg: `返回张量形状 ${fmtShape(outShape)} 与契约期望 ${fmtShape(spec.expectedReturn)} 不符`,
                    htmlMsg: `返回形状 <code>${esc(fmtShape(outShape))}</code> 与契约期望 <code>${esc(fmtShape(spec.expectedReturn))}</code> 不符。`,
                  });
                } else if (isReturn) {
                  stageState.out = { ok: true, err: false, line: lineNo, shape: outShape, diag: null };
                }
              } else if (stageState[stageKey]) {
                stageState[stageKey].ok = true;
                stageState[stageKey].line = lineNo;
                stageState[stageKey].shape = outShape;
              }
            }
          }
          lhsList.forEach((v) => defined.add(v));
          continue;
        }
      }

      // 7) 轻量矩阵乘 `@` 与 `.transpose(-2, -1)` 符号维度校验
      const atIdx = toks.findIndex((t, idx) => idx >= rhsStart && t.type === 'OP' && t.val === '@');
      if (atIdx > rhsStart && atIdx < toks.length - 1) {
        const leftTok = toks[atIdx - 1];
        const rightTok = toks[atIdx + 1];
        const leftShape = leftTok.type === 'ID' ? env[leftTok.val] : null;
        let rightShape = rightTok.type === 'ID' ? env[rightTok.val] : null;
        const rightHasTranspose = /\.(transpose|swapaxes)\(\s*-2\s*,\s*-1\s*\)|\.T\b/.test(raw.slice(rightTok.start));
        if (rightShape && rightShape.length >= 2 && rightHasTranspose) {
          rightShape = rightShape.slice();
          const n = rightShape.length;
          const tmp = rightShape[n - 1];
          rightShape[n - 1] = rightShape[n - 2];
          rightShape[n - 2] = tmp;
        }
        if (leftShape && rightShape && leftShape.length >= 2 && rightShape.length >= 2) {
          const kA = leftShape[leftShape.length - 1];
          const kB = rightShape[rightShape.length - 2];
          if (kA !== kB) {
            const needT = kA === rightShape[rightShape.length - 1] ? '（是否漏写了 .transpose(-2, -1)？）' : '';
            markStageErr({
              line: lineNo, severity: 'err', kind: '矩阵乘维冲突', stage: stageKey,
              colStart: leftTok.start, colEnd: rightTok.end,
              msg: `矩阵乘内积维不匹配：${leftTok.val} 末维 ${kA} ≠ ${rightTok.val} 倒数第二维 ${kB}${needT}`,
              htmlMsg: `<code>${esc(leftTok.val)} @ ${esc(rightTok.val)}</code> 内积维不匹配：<code>${esc(kA)} ≠ ${esc(kB)}</code>${esc(needT)}。`,
            });
            lhsList.forEach((v) => defined.add(v));
            continue;
          } else if (lhs) {
            env[lhs] = leftShape.slice(0, -1).concat([rightShape[rightShape.length - 1]]);
          }
        }
      }

      // 8) 通用阶段激活、掩码与 softmax 追踪
      const cleanLine = raw.replace(/#.*$/, '');
      if (/masked_fill|triu|tril|causal_mask/.test(cleanLine)) {
        hasCausalMask = true;
        if (spec.archetype === 'mla') {
          stageState.attn.hasMask = true;
          stageState.attn.line = stageState.attn.line || lineNo;
        } else {
          stageState.hasMask = true;
        }
      }
      if (/\bsoftmax\b/.test(cleanLine)) {
        hasSoftmax = true;
        softmaxLine = lineNo;
        if (spec.archetype === 'mla') {
          stageState.attn.ok = true;
          stageState.attn.line = lineNo;
          stageState.attn.shape = ['B', 'H', 'T_q', 'T_k'];
          if (lhs) env[lhs] = ['B', 'H', 'T_q', 'T_k'];
        }
      }
      if (spec.archetype === 'mla' && lhs && /\bscores\b/.test(lhs)) {
        env[lhs] = ['B', 'H', 'T_q', 'T_k'];
      }
      if (spec.archetype !== 'mla') {
        (spec.stages || []).forEach((stDef) => {
          if (stDef.id === 'in') return;
          if (stDef.re && stDef.re.test(cleanLine) && stageState[stDef.id]) {
            stageState[stDef.id].ok = true;
            stageState[stDef.id].line = stageState[stDef.id].line || lineNo;
          }
        });
      }

      // 返回契约形状提示（MLA 等已知返回形状）
      if (isReturn && spec.expectedReturn && toks[1] && toks[1].type === 'ID' && env[toks[1].val]) {
        const rSh = env[toks[1].val];
        if (rSh.join(',') !== spec.expectedReturn.join(',')) {
          const d = {
            line: lineNo, severity: 'warn', kind: '返回形状提示', stage: 'out',
            colStart: toks[1].start, colEnd: toks[1].end,
            msg: `当前返回 ${toks[1].val} 形状为 ${fmtShape(rSh)}，契约期望 ${fmtShape(spec.expectedReturn)}`,
            htmlMsg: `当前返回 <code>${esc(toks[1].val)}</code> 形状为 <code>${esc(fmtShape(rSh))}</code>，完整实现须返回 <code>${esc(fmtShape(spec.expectedReturn))}</code>。`,
          };
          diags.push(d);
          if (stageState.out) { stageState.out.line = lineNo; stageState.out.diag = d; }
        }
      }

      lhsList.forEach((v) => defined.add(v));
    }

    // 跨行未闭合括号收尾报错
    if (openStack.length) {
      const top = openStack[openStack.length - 1];
      const d = {
        line: top.line, severity: 'err', kind: '括号未闭合', stage: top.stage,
        colStart: top.colStart, colEnd: top.colEnd,
        msg: `第 ${top.line} 行的 "${top.ch}" 缺少闭合 "${top.expected}"`,
        htmlMsg: `第 ${top.line} 行的 <code>${esc(top.ch)}</code> 未闭合，缺少 <code>${esc(top.expected)}</code>。`,
      };
      diags.push(d);
      if (stageState[top.stage]) {
        stageState[top.stage].err = true;
        stageState[top.stage].line = top.line;
        stageState[top.stage].diag = d;
      }
    }

    // 注意力题缺失因果掩码提醒
    if (spec.checkCausalMask && hasSoftmax && !hasCausalMask) {
      const targetStage = spec.archetype === 'mla' ? 'attn' : 'core';
      const d = {
        line: softmaxLine || 1, severity: 'warn', kind: '因果掩码缺失', stage: targetStage,
        colStart: 4, colEnd: (lines[(softmaxLine || 1) - 1] || '').length,
        msg: '在 softmax 前未检测到上三角因果屏蔽（masked_fill），未来 Token 信息将发生泄露',
        htmlMsg: '在 <code>softmax</code> 前未检测到上三角因果掩码（<code>masked_fill</code>），未来步权重将泄露至当前步。',
      };
      diags.push(d);
      if (stageState[targetStage]) {
        stageState[targetStage].warn = true;
        stageState[targetStage].diag = d;
      }
    }

    return {
      slug,
      spec,
      lines,
      diags,
      stageState,
      env,
      isStarterOnly: !hasBodyStatements || onlyPlaceholder,
      hasSoftmax,
      hasCausalMask,
    };
  }

  /* ===================== 带行内红/琥珀波浪线的 Python 高亮 ===================== */
  const PY_TOK_RE =
    /("""[\s\S]*?"""|'''[\s\S]*?''')|(#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(def|class)(\s+)([A-Za-z_]\w*)|\b((?:torch|F|nn|math|np|tl|triton)\.[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)|\b(import|from|as|return|if|elif|else|for|while|in|not|and|or|is|None|True|False|raise|try|except|with|lambda|yield|pass|break|continue|assert|del|global|nonlocal|async|await)\b|\b(tuple|list|dict|set|int|float|bool|str|range|len|zip|enumerate|min|max|sum|abs|isinstance|super|NotImplementedError|ValueError|RuntimeError)\b|\b(\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g;

  function highlightSegment(seg) {
    let out = '';
    let last = 0;
    PY_TOK_RE.lastIndex = 0;
    let m;
    while ((m = PY_TOK_RE.exec(seg)) !== null) {
      if (m.index > last) out += esc(seg.slice(last, m.index));
      if (m[1]) out += `<span class="sqx-py-str">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="sqx-py-cmt">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="sqx-py-str">${esc(m[3])}</span>`;
      else if (m[4]) out += `<span class="sqx-py-kw">${esc(m[4])}</span>${esc(m[5])}<span class="sqx-py-fn">${esc(m[6])}</span>`;
      else if (m[7]) out += `<span class="sqx-py-torch">${esc(m[7])}</span>`;
      else if (m[8]) out += `<span class="sqx-py-kw">${esc(m[8])}</span>`;
      else if (m[9]) out += `<span class="sqx-py-type">${esc(m[9])}</span>`;
      else if (m[10]) out += `<span class="sqx-py-num">${esc(m[10])}</span>`;
      else out += esc(m[0]);
      last = PY_TOK_RE.lastIndex;
    }
    if (last < seg.length) out += esc(seg.slice(last));
    return out;
  }

  function highlightPythonWithDiags(code, diags) {
    const src = String(code == null ? '' : code);
    const diagByLine = Object.create(null);
    (diags || []).forEach((d) => {
      if (!diagByLine[d.line] || d.severity === 'err') diagByLine[d.line] = d;
    });
    if (!Object.keys(diagByLine).length) {
      return highlightSegment(src) + '\n';
    }
    const lines = src.split('\n');
    let inDoc = null;
    const htmlLines = lines.map((line, idx) => {
      const ln = idx + 1;
      const trimmed = line.trim();
      if (inDoc) {
        if (line.indexOf(inDoc) !== -1) inDoc = null;
        return `<span class="sqx-py-str">${esc(line)}</span>`;
      }
      if (/^("""|''')/.test(trimmed)) {
        const q3 = trimmed.slice(0, 3);
        if (trimmed.slice(3).indexOf(q3) === -1) {
          inDoc = q3;
          return `<span class="sqx-py-str">${esc(line)}</span>`;
        }
      }
      const d = diagByLine[ln];
      if (!d || d.colStart == null) return highlightSegment(line);
      const a = Math.max(0, Math.min(line.length, d.colStart));
      const b = Math.max(a + 1, Math.min(line.length, d.colEnd || line.length));
      const cls = d.severity === 'err' ? 'sqx-py-err-wave' : 'sqx-py-warn-wave';
      return highlightSegment(line.slice(0, a)) + `<span class="${cls}">${highlightSegment(line.slice(a, b))}</span>` + highlightSegment(line.slice(b));
    });
    return htmlLines.join('\n') + '\n';
  }

  /* ===================== 全景光学网络流 SVG 渲染器（浅/深双主题自适应） ===================== */
  function isDarkTheme() {
    try {
      return document.documentElement.dataset.theme === 'dark';
    } catch (_) {
      return false;
    }
  }

  function palette() {
    const dark = isDarkTheme();
    return {
      dark,
      ink1: dark ? '#edf1f8' : '#1d1d1f',
      ink2: dark ? '#a1abbd' : '#5b6475',
      ink3: dark ? '#6e788b' : '#858e9e',
      cardBg: dark ? '#191d26' : '#ffffff',
      cardErrBg: dark ? 'rgba(239, 77, 68, 0.14)' : '#fff5f5',
      cardBorder: dark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.11)',
      cellEmpty: dark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(15, 23, 42, 0.028)',
      blue: dark ? '#6b9aff' : '#3961df',
      blueDeep: dark ? '#9ec0ff' : '#1f3fa6',
      gold: dark ? '#e5aa46' : '#c6861c',
      goldDeep: dark ? '#f3c674' : '#8f5807',
      jade: dark ? '#34c99b' : '#139271',
      jadeDeep: dark ? '#6ee7c2' : '#0d6b52',
      red: dark ? '#ff6961' : '#c9342b',
      redDeep: dark ? '#ff9d98' : '#b4261e',
    };
  }

  function barTone(kind, val, hi, err, pal) {
    const m = Math.max(0.16, Math.min(1, (val + 0.9) * 0.52));
    if (err) return `rgba(217, 56, 46, ${(hi ? 0.5 + m * 0.38 : 0.2 + m * 0.22).toFixed(2)})`;
    if (kind === 'blue') {
      return pal.dark
        ? `rgba(107, 154, 255, ${(hi ? 0.42 + m * 0.5 : 0.18 + m * 0.26).toFixed(2)})`
        : `rgba(57, 97, 223, ${(hi ? 0.34 + m * 0.56 : 0.12 + m * 0.26).toFixed(2)})`;
    }
    if (kind === 'gold') {
      return `rgba(206, 142, 34, ${(hi ? 0.42 + m * 0.48 : 0.16 + m * 0.24).toFixed(2)})`;
    }
    if (kind === 'jade') {
      return pal.dark
        ? `rgba(52, 201, 155, ${(hi ? 0.42 + m * 0.48 : 0.18 + m * 0.24).toFixed(2)})`
        : `rgba(19, 146, 113, ${(hi ? 0.36 + m * 0.52 : 0.12 + m * 0.25).toFixed(2)})`;
    }
    return pal.dark
      ? `rgba(168, 179, 198, ${(hi ? 0.38 + m * 0.44 : 0.15 + m * 0.2).toFixed(2)})`
      : `rgba(51, 61, 78, ${(hi ? 0.32 + m * 0.46 : 0.1 + m * 0.22).toFixed(2)})`;
  }

  function renderMlaSvg(ana, uiState) {
    const pal = palette();
    const stages = ana.stageState;
    const rSel = uiState.row;
    const cSel = uiState.col;
    const anyErr = ana.diags.some((d) => d.severity === 'err');
    const fwd = computeMiniMla(stages.rope.ok && !stages.rope.err, stages.attn.hasMask || ana.isStarterOnly);

    const y0 = 36, rowH = 15.5, rowGap = 4.1, rowStep = rowH + rowGap; // total 113.5px (36..149.5)
    const bandH = T * rowH + (T - 1) * rowGap;
    const cyRow = (i) => y0 + i * rowStep + rowH / 2;

    const xQn = 38, wQn = 72;
    const xQa = 170, wQa = 40;
    const xAux = 248, wAux = 62;
    const xAtt = 362, wAtt = bandH; // exact square 113.5 x 113.5
    const xLat = 574, wLat = 40;
    const xOut = 686, wOut = 72;

    const ckvBad = stages.c_kv.err;
    const ropeBad = stages.rope.err;
    const absBad = stages.q_abs.err;
    const noMask = stages.attn.warn;
    const starter = ana.isStarterOnly;

    let s = '';

    function drawParallel(x1, x2, tone, active, dashed) {
      for (let i = 0; i < T; i++) {
        const y = cyRow(i);
        const hi = i === rSel;
        const col = tone === 'err' ? pal.red : tone === 'jade' ? pal.jade : tone === 'gold' ? pal.gold : pal.blue;
        const sw = !active ? 0.85 : (hi ? 2.0 : 0.85);
        const op = !active ? 0.16 : (hi ? 0.82 : 0.16);
        const dAttr = dashed || !active ? ' stroke-dasharray="3 3"' : '';
        s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="${sw}" stroke-opacity="${op}"${dAttr}/>`;
      }
    }

    // 1) Q_nope -> Q_abs
    drawParallel(xQn + wQn + 4, xQa - 4, absBad ? 'err' : 'blue', stages.q_abs.ok || absBad, absBad);
    s += `<text x="${(xQn + wQn + xQa) / 2}" y="26" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="9.5" fill="${absBad ? pal.red : (stages.q_abs.ok ? pal.ink2 : pal.ink3)}">× W_uk</text>`;

    // 2) Q_abs -> C_kv -> Softmax & RoPE -> Softmax
    {
      const yA = cyRow(rSel);
      const ckvMidY = y0 + 25;
      const ropeMidY = y0 + bandH - 25;
      for (let i = 0; i < T; i++) {
        const yi = cyRow(i);
        const hi = i === rSel;
        const act = stages.c_kv.ok || ckvBad;
        const col = ckvBad ? pal.red : pal.blue;
        s += `<path d="M ${xQa + wQa + 4} ${yi} C ${xQa + wQa + 20} ${yi}, ${xAux - 18} ${ckvMidY}, ${xAux - 4} ${ckvMidY}" fill="none" stroke="${col}" stroke-width="${hi && act ? 1.9 : 0.75}" stroke-opacity="${hi && act ? 0.78 : 0.13}"${stages.c_kv.ok ? '' : ' stroke-dasharray="3 3"'}/>`;
      }
      s += `<path d="M ${xAux + wAux + 4} ${ckvMidY} C ${xAux + wAux + 26} ${ckvMidY}, ${xAtt - 24} ${yA}, ${xAtt - 5} ${yA}" fill="none" stroke="${ckvBad ? pal.red : pal.blue}" stroke-width="${stages.c_kv.ok || ckvBad ? 1.9 : 1}" stroke-opacity="${stages.c_kv.ok || ckvBad ? 0.78 : 0.18}"${stages.c_kv.ok ? '' : ' stroke-dasharray="3 3"'}/>`;
      s += `<path d="M ${xAux + wAux + 4} ${ropeMidY} C ${xAux + wAux + 26} ${ropeMidY}, ${xAtt - 24} ${yA}, ${xAtt - 5} ${yA}" fill="none" stroke="${ropeBad ? pal.red : pal.gold}" stroke-width="${stages.rope.ok || ropeBad ? 1.7 : 1}" stroke-opacity="${stages.rope.ok || ropeBad ? 0.78 : 0.18}"${stages.rope.ok ? '' : ' stroke-dasharray="3 3"'}/>`;
    }

    // 3) Softmax -> O_lat + sparkbar
    {
      const act = stages.attn.ok && stages.o_lat.ok && !anyErr;
      drawParallel(xAtt + wAtt + 5, xLat - 5, noMask ? 'gold' : 'blue', act, false);
      const spX = xAtt + wAtt + 16, spW = (xLat - 16) - spX;
      const barW = (spW - (T - 1) * 3) / T, maxBarH = 16, baseY = 22;
      const rowW = fwd.attn[rSel];
      s += `<g opacity="${act || (stages.attn.ok && !anyErr) ? 1 : 0.28}">`;
      for (let j = 0; j < T; j++) {
        const w = rowW[j], bh = Math.max(1.6, w * maxBarH * 1.45);
        const bx = spX + j * (barW + 3);
        const leak = !stages.attn.hasMask && !starter && j > rSel;
        const fill = leak ? pal.gold : (j === cSel ? pal.blueDeep : (w > 0.005 ? pal.blue : pal.cellEmpty));
        s += `<rect x="${bx}" y="${baseY - bh}" width="${barW}" height="${bh}" rx="1.5" fill="${fill}" fill-opacity="${j === cSel || leak ? 0.9 : 0.45}"/>`;
      }
      s += `<text x="${spX + spW / 2}" y="${baseY + 10.5}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="8.6" fill="${pal.ink3}">α[t${rSel}]·C_kv</text></g>`;
    }

    // 4) O_lat -> Out
    drawParallel(xLat + wLat + 4, xOut - 4, 'jade', stages.out.ok && !anyErr, false);
    s += `<text x="${(xLat + wLat + xOut) / 2}" y="26" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="9.5" fill="${stages.out.ok && !anyErr ? pal.jadeDeep : pal.ink3}">× W_uv</text>`;

    function drawCol(cfg) {
      const { id, title, dim, x, w, data, kind, ghost, err, showIdx } = cfg;
      const cols = data[0].length, segGap = 1.5, segW = (w - (cols - 1) * segGap) / cols;
      const focused = uiState.stage === id;
      s += `<g class="${ghost ? 'sqx-alf-ghost' : 'sqx-alf-active'}">`;
      if (focused || err) {
        s += `<rect x="${x - 5}" y="${y0 - 5}" width="${w + 10}" height="${bandH + 10}" rx="8" fill="${err ? 'rgba(201,52,43,0.05)' : 'rgba(57,97,223,0.035)'}" stroke="${err ? pal.red : (kind === 'jade' ? pal.jade : pal.blue)}" stroke-width="1.1" stroke-opacity="0.62"/>`;
      }
      for (let i = 0; i < T; i++) {
        const y = y0 + i * rowStep, hi = i === rSel;
        if (showIdx) s += `<text x="${x - 9}" y="${y + rowH / 2 + 3.2}" text-anchor="end" font-family="var(--n-font-mono,monospace)" font-size="9.2" font-weight="${hi ? 700 : 500}" fill="${hi ? pal.blueDeep : pal.ink3}">t${i}</text>`;
        s += `<g class="sqx-alf-hit" data-alf-stage="${id}" data-alf-r="${i}">`;
        for (let k = 0; k < cols; k++) {
          const sx = x + k * (segW + segGap);
          s += `<rect x="${sx}" y="${y}" width="${segW}" height="${rowH}" rx="${k === 0 || k === cols - 1 ? 2.5 : 1.1}" fill="${barTone(kind, data[i][k], hi, err, pal)}"/>`;
        }
        if (hi) s += `<rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${rowH + 2}" rx="3.2" fill="none" stroke="${err ? pal.red : (kind === 'jade' ? pal.jade : pal.blue)}" stroke-width="1.05" stroke-opacity="0.72"/>`;
        s += `</g>`;
      }
      s += `<text x="${x + w / 2}" y="22" text-anchor="middle" font-size="10.8" font-weight="600" fill="${err ? pal.redDeep : pal.ink1}">${title}</text>`;
      s += `<text x="${x + w / 2}" y="${y0 + bandH + 22}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="9.2" fill="${err ? pal.red : pal.ink3}">${dim}</text></g>`;
    }

    drawCol({ id: 'q_nope', title: 'Q_nope', dim: 'T × d_n', x: xQn, w: wQn, data: Q_NOPE, kind: 'slate', ghost: false, err: false, showIdx: true });
    drawCol({ id: 'q_abs', title: 'Q_abs', dim: stages.q_abs.shape ? 'T × d_c' : '待吸收', x: xQa, w: wQa, data: Q_ABS, kind: 'blue', ghost: !stages.q_abs.ok && !absBad, err: absBad, showIdx: false });

    // Dual-feed cards: C_kv & RoPE
    {
      const ghost = !stages.c_kv.ok && !ckvBad;
      const focused = uiState.stage === 'c_kv';
      s += `<g class="sqx-alf-hit ${ghost ? 'sqx-alf-ghost' : 'sqx-alf-active'}" data-alf-stage="c_kv">`;
      s += `<rect x="${xAux}" y="${y0}" width="${wAux}" height="51" rx="8" fill="${ckvBad ? pal.cardErrBg : pal.cardBg}" stroke="${ckvBad ? pal.red : (focused ? pal.blue : pal.cardBorder)}" stroke-width="${ckvBad || focused ? 1.35 : 1}"/>`;
      s += `<text x="${xAux + wAux / 2}" y="${y0 + 16}" text-anchor="middle" font-size="10.2" font-weight="600" fill="${ckvBad ? pal.redDeep : pal.blueDeep}">${stages.c_kv.wrongVar ? '误接 ' + esc(stages.c_kv.wrongVar) : 'C_kv'}</text>`;
      const mg = 2, mw = (wAux - 14 - 5 * mg) / 6;
      for (let j = 0; j < T; j++) {
        s += `<rect x="${xAux + 7 + j * (mw + mg)}" y="${y0 + 22}" width="${mw}" height="12" rx="1.8" fill="${ckvBad ? 'rgba(201,52,43,0.48)' : (j === cSel ? pal.blue : 'rgba(57,97,223,0.26)')}"/>`;
      }
      s += `<text x="${xAux + wAux / 2}" y="${y0 + 45}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="8.2" fill="${ckvBad ? pal.red : pal.ink3}">${ckvBad ? `L${stages.c_kv.line} ${esc(stages.c_kv.diag.kind)}` : '共享 d_c'}</text></g>`;
    }
    {
      const ghost = !stages.rope.ok && !ropeBad;
      const focused = uiState.stage === 'rope';
      const ry = y0 + bandH - 51;
      s += `<g class="sqx-alf-hit ${ghost ? 'sqx-alf-ghost' : 'sqx-alf-active'}" data-alf-stage="rope">`;
      s += `<rect x="${xAux}" y="${ry}" width="${wAux}" height="51" rx="8" fill="${ropeBad ? pal.cardErrBg : pal.cardBg}" stroke="${ropeBad ? pal.red : (focused ? pal.gold : pal.cardBorder)}" stroke-width="${ropeBad || focused ? 1.35 : 1}"/>`;
      s += `<text x="${xAux + wAux / 2}" y="${ry + 16}" text-anchor="middle" font-size="10.2" font-weight="600" fill="${ropeBad ? pal.redDeep : pal.goldDeep}">RoPE</text>`;
      s += `<path d="M ${xAux + 10} ${ry + 29} Q ${xAux + 21} ${ry + 20}, ${xAux + 31} ${ry + 29} T ${xAux + 52} ${ry + 29}" fill="none" stroke="${ropeBad ? pal.red : pal.gold}" stroke-width="1.5" stroke-linecap="round"${ropeBad ? ' stroke-dasharray="3 2"' : ''}/>`;
      s += `<text x="${xAux + wAux / 2}" y="${ry + 45}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="8.2" fill="${ropeBad ? pal.red : pal.goldDeep}">${ropeBad ? `L${stages.rope.line} ${esc(stages.rope.diag.kind)}` : '解耦位置'}</text></g>`;
    }

    // Causal Softmax square
    {
      const ghost = !stages.attn.ok || anyErr;
      const pad = 4, inner = wAtt - pad * 2, cg = 1.5, cw = (inner - (T - 1) * cg) / T;
      const focused = uiState.stage === 'attn';
      s += `<g class="${ghost ? 'sqx-alf-ghost' : 'sqx-alf-active'}">`;
      s += `<rect x="${xAtt}" y="${y0}" width="${wAtt}" height="${wAtt}" rx="8.5" fill="${pal.cardBg}" stroke="${noMask ? pal.gold : (focused ? pal.blue : pal.cardBorder)}" stroke-width="${focused || noMask ? 1.25 : 1}"/>`;
      for (let i = 0; i < T; i++) {
        for (let j = 0; j < T; j++) {
          const cx = xAtt + pad + j * (cw + cg), cy = y0 + pad + i * (cw + cg);
          const upper = j > i, val = fwd.attn[i][j], isExact = i === rSel && j === cSel, isRow = i === rSel;
          let fill = pal.cellEmpty;
          if (upper && !stages.attn.hasMask && !starter) fill = `rgba(212,136,26,${(0.2 + val * 0.82).toFixed(2)})`;
          else if (!upper) fill = pal.dark
            ? `rgba(107,154,255,${Math.max(0.12, Math.min(0.92, val * 1.45 + (isRow ? 0.12 : 0))).toFixed(2)})`
            : `rgba(57,97,223,${Math.max(0.08, Math.min(0.92, val * 1.45 + (isRow ? 0.1 : 0))).toFixed(2)})`;
          s += `<rect class="sqx-alf-hit" data-alf-stage="attn" data-alf-r="${i}" data-alf-c="${j}" x="${cx}" y="${cy}" width="${cw}" height="${cw}" rx="2.2" fill="${fill}" stroke="${isExact ? pal.blueDeep : 'none'}" stroke-width="${isExact ? 1.4 : 0}"/>`;
        }
      }
      if (!ghost) {
        const ry = y0 + pad + rSel * (cw + cg) - 1;
        s += `<rect pointer-events="none" x="${xAtt + pad - 1}" y="${ry}" width="${inner + 2}" height="${cw + 2}" rx="3.2" fill="none" stroke="${noMask ? pal.gold : pal.blue}" stroke-width="1" stroke-opacity="0.52"/>`;
      }
      for (let j = 0; j < T; j++) {
        const kx = xAtt + pad + j * (cw + cg) + cw / 2;
        s += `<text x="${kx}" y="${y0 + wAtt + 12}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="8.4" font-weight="${j === cSel ? 700 : 500}" fill="${j === cSel ? pal.blueDeep : pal.ink3}">k${j}</text>`;
      }
      s += `<text x="${xAtt + wAtt / 2}" y="22" text-anchor="middle" font-size="10.8" font-weight="600" fill="${noMask ? pal.goldDeep : pal.ink1}">${anyErr ? '等待上游修复' : (noMask ? 'Softmax（缺因果掩码）' : 'Causal Softmax')}</text>`;
      s += `<text x="${xAtt + wAtt / 2}" y="${y0 + wAtt + 25}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="9" fill="${pal.ink3}">T_q × T_k</text></g>`;
    }

    drawCol({ id: 'o_lat', title: 'O_lat', dim: 'T × d_c', x: xLat, w: wLat, data: fwd.oLat, kind: 'blue', ghost: !stages.o_lat.ok || anyErr, err: stages.o_lat.err, showIdx: false });
    drawCol({ id: 'out', title: 'Out', dim: 'T × d_v', x: xOut, w: wOut, data: fwd.out, kind: 'jade', ghost: !stages.out.ok || anyErr, err: stages.out.err, showIdx: false });

    return s;
  }

  /* 通用 17 题全景光学流渲染器（严格沿用同一水平平行视带、双路馈入卡片与 6×6 光学核心矩阵） */
  function renderGenericSvg(ana, uiState) {
    const pal = palette();
    const spec = ana.spec;
    const stages = ana.stageState;
    const defs = Object.create(null);
    (spec.stages || []).forEach((d) => { defs[d.id] = d; });
    const rSel = uiState.row;
    const cSel = uiState.col;
    const anyErr = ana.diags.some((d) => d.severity === 'err');
    const starter = ana.isStarterOnly;

    const y0 = 36, rowH = 15.5, rowGap = 4.1, rowStep = rowH + rowGap;
    const bandH = T * rowH + (T - 1) * rowGap;
    const cyRow = (i) => y0 + i * rowStep + rowH / 2;

    const xIn = 38, wIn = 72;
    const xPr = 166, wPr = 46;
    const xAux = 248, wAux = 68;
    const xCore = 366, wCore = bandH;
    const xMid = 574, wMid = 46;
    const xOut = 686, wOut = 72;

    const stProj = stages.proj || {};
    const stAuxA = stages.auxA || {};
    const stAuxB = stages.auxB || {};
    const stCore = stages.core || {};
    const stMid = stages.mid || {};
    const stOut = stages.out || {};
    const mode = (defs.core && defs.core.mode) || 'causal';
    const noMask = Boolean(stCore.warn);

    let s = '';

    function drawParallel(x1, x2, tone, active, dashed) {
      for (let i = 0; i < T; i++) {
        const y = cyRow(i);
        const hi = i === rSel;
        const col = tone === 'err' ? pal.red : tone === 'jade' ? pal.jade : tone === 'gold' ? pal.gold : pal.blue;
        const sw = !active ? 0.85 : (hi ? 2.0 : 0.85);
        const op = !active ? 0.16 : (hi ? 0.82 : 0.16);
        const dAttr = dashed || !active ? ' stroke-dasharray="3 3"' : '';
        s += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="${sw}" stroke-opacity="${op}"${dAttr}/>`;
      }
    }

    drawParallel(xIn + wIn + 4, xPr - 4, stProj.err ? 'err' : 'blue', stProj.ok || stProj.err, stProj.err);
    {
      const yA = cyRow(rSel);
      const topY = y0 + 25, botY = y0 + bandH - 25;
      for (let i = 0; i < T; i++) {
        const yi = cyRow(i), hi = i === rSel;
        const act = stAuxA.ok || stAuxA.err;
        s += `<path d="M ${xPr + wPr + 4} ${yi} C ${xPr + wPr + 18} ${yi}, ${xAux - 18} ${topY}, ${xAux - 4} ${topY}" fill="none" stroke="${stAuxA.err ? pal.red : pal.blue}" stroke-width="${hi && act ? 1.85 : 0.75}" stroke-opacity="${hi && act ? 0.76 : 0.13}"${stAuxA.ok ? '' : ' stroke-dasharray="3 3"'}/>`;
      }
      s += `<path d="M ${xAux + wAux + 4} ${topY} C ${xAux + wAux + 24} ${topY}, ${xCore - 22} ${yA}, ${xCore - 5} ${yA}" fill="none" stroke="${stAuxA.err ? pal.red : pal.blue}" stroke-width="${stAuxA.ok || stAuxA.err ? 1.85 : 1}" stroke-opacity="${stAuxA.ok || stAuxA.err ? 0.76 : 0.18}"${stAuxA.ok ? '' : ' stroke-dasharray="3 3"'}/>`;
      s += `<path d="M ${xAux + wAux + 4} ${botY} C ${xAux + wAux + 24} ${botY}, ${xCore - 22} ${yA}, ${xCore - 5} ${yA}" fill="none" stroke="${stAuxB.err ? pal.red : pal.gold}" stroke-width="${stAuxB.ok || stAuxB.err ? 1.7 : 1}" stroke-opacity="${stAuxB.ok || stAuxB.err ? 0.76 : 0.18}"${stAuxB.ok ? '' : ' stroke-dasharray="3 3"'}/>`;
    }
    drawParallel(xCore + wCore + 5, xMid - 5, noMask ? 'gold' : (stMid.err ? 'err' : 'blue'), (stCore.ok || stMid.ok) && !anyErr, stMid.err);
    drawParallel(xMid + wMid + 4, xOut - 4, stOut.err ? 'err' : 'jade', stOut.ok && !anyErr, stOut.err);

    function drawCol(id, def, x, w, data, kind, ghost, err, showIdx) {
      const cols = data[0].length, segGap = 1.5, segW = (w - (cols - 1) * segGap) / cols;
      const focused = uiState.stage === id;
      s += `<g class="${ghost ? 'sqx-alf-ghost' : 'sqx-alf-active'}">`;
      if (focused || err) {
        s += `<rect x="${x - 5}" y="${y0 - 5}" width="${w + 10}" height="${bandH + 10}" rx="8" fill="${err ? 'rgba(201,52,43,0.05)' : 'rgba(57,97,223,0.035)'}" stroke="${err ? pal.red : (kind === 'jade' ? pal.jade : pal.blue)}" stroke-width="1.1" stroke-opacity="0.62"/>`;
      }
      for (let i = 0; i < T; i++) {
        const y = y0 + i * rowStep, hi = i === rSel;
        if (showIdx) s += `<text x="${x - 9}" y="${y + rowH / 2 + 3.2}" text-anchor="end" font-family="var(--n-font-mono,monospace)" font-size="9.2" font-weight="${hi ? 700 : 500}" fill="${hi ? pal.blueDeep : pal.ink3}">t${i}</text>`;
        s += `<g class="sqx-alf-hit" data-alf-stage="${id}" data-alf-r="${i}">`;
        for (let k = 0; k < cols; k++) {
          s += `<rect x="${x + k * (segW + segGap)}" y="${y}" width="${segW}" height="${rowH}" rx="${k === 0 || k === cols - 1 ? 2.5 : 1.1}" fill="${barTone(kind, data[i][k], hi, err, pal)}"/>`;
        }
        if (hi) s += `<rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${rowH + 2}" rx="3.2" fill="none" stroke="${err ? pal.red : (kind === 'jade' ? pal.jade : pal.blue)}" stroke-width="1.05" stroke-opacity="0.72"/>`;
        s += `</g>`;
      }
      s += `<text x="${x + w / 2}" y="22" text-anchor="middle" font-size="10.6" font-weight="600" fill="${err ? pal.redDeep : pal.ink1}">${esc(def.label)}</text>`;
      s += `<text x="${x + w / 2}" y="${y0 + bandH + 22}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="9" fill="${err ? pal.red : pal.ink3}">${esc(def.dim || '')}</text></g>`;
    }

    drawCol('in', defs.in, xIn, wIn, Q_NOPE, 'slate', false, false, true);
    drawCol('proj', defs.proj, xPr, wPr, Q_ABS, 'blue', !stProj.ok && !stProj.err, stProj.err, false);

    // Dual middle cards (auxA / auxB)
    [
      { id: 'auxA', def: defs.auxA, st: stAuxA, y: y0, accent: pal.blue, deep: pal.blueDeep },
      { id: 'auxB', def: defs.auxB, st: stAuxB, y: y0 + bandH - 51, accent: pal.gold, deep: pal.goldDeep },
    ].forEach((c) => {
      const ghost = !c.st.ok && !c.st.err;
      const focused = uiState.stage === c.id;
      s += `<g class="sqx-alf-hit ${ghost ? 'sqx-alf-ghost' : 'sqx-alf-active'}" data-alf-stage="${c.id}">`;
      s += `<rect x="${xAux}" y="${c.y}" width="${wAux}" height="51" rx="8" fill="${c.st.err ? pal.cardErrBg : pal.cardBg}" stroke="${c.st.err ? pal.red : (focused ? c.accent : pal.cardBorder)}" stroke-width="${c.st.err || focused ? 1.35 : 1}"/>`;
      s += `<text x="${xAux + wAux / 2}" y="${c.y + 18}" text-anchor="middle" font-size="10" font-weight="600" fill="${c.st.err ? pal.redDeep : c.deep}">${esc(c.def.label)}</text>`;
      s += `<line x1="${xAux + 12}" y1="${c.y + 28}" x2="${xAux + wAux - 12}" y2="${c.y + 28}" stroke="${c.st.err ? pal.red : c.accent}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.45"/>`;
      s += `<text x="${xAux + wAux / 2}" y="${c.y + 43}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="8.2" fill="${c.st.err ? pal.red : pal.ink3}">${c.st.err ? `L${c.st.line} ${esc(c.st.diag.kind)}` : esc(c.def.sub || '')}</text></g>`;
    });

    // Core 6x6 optical pattern matrix tailored to each archetype mode
    {
      const ghost = !stCore.ok && !stCore.err;
      const pad = 4, inner = wCore - pad * 2, cg = 1.5, cw = (inner - (T - 1) * cg) / T;
      const focused = uiState.stage === 'core';
      s += `<g class="${ghost ? 'sqx-alf-ghost' : 'sqx-alf-active'}">`;
      s += `<rect x="${xCore}" y="${y0}" width="${wCore}" height="${wCore}" rx="8.5" fill="${stCore.err ? pal.cardErrBg : pal.cardBg}" stroke="${stCore.err ? pal.red : (noMask ? pal.gold : (focused ? pal.blue : pal.cardBorder))}" stroke-width="${focused || stCore.err || noMask ? 1.25 : 1}"/>`;

      for (let i = 0; i < T; i++) {
        for (let j = 0; j < T; j++) {
          const cx = xCore + pad + j * (cw + cg), cy = y0 + pad + i * (cw + cg);
          const isExact = i === rSel && j === cSel, isRow = i === rSel;
          let fill = pal.cellEmpty;
          if (mode === 'causal' || mode === 'gqa' || mode === 'tiled' || mode === 'paged' || mode === 'radix') {
            const upper = j > i;
            if (upper && noMask && !starter) {
              fill = `rgba(212,136,26,${(0.28 + (isRow ? 0.25 : 0)).toFixed(2)})`;
            } else if (!upper) {
              let a = i === j ? 0.82 : Math.max(0.14, 0.56 - (i - j) * 0.09);
              if (mode === 'tiled' && Math.floor(i / 2) === Math.floor(j / 2)) a = Math.min(0.92, a + 0.18);
              if (mode === 'gqa') fill = Math.floor(j / 2) % 2 === 0 ? `rgba(57,97,223,${a.toFixed(2)})` : `rgba(19,146,113,${a.toFixed(2)})`;
              else if (mode === 'radix' && j < 3) fill = `rgba(19,146,113,${Math.min(0.9, a + 0.2).toFixed(2)})`;
              else fill = pal.dark ? `rgba(107,154,255,${a.toFixed(2)})` : `rgba(57,97,223,${a.toFixed(2)})`;
            }
          } else if (mode === 'moe') {
            const e1 = (i * 2 + 1) % T, e2 = (i * 3 + 4) % T;
            if (j === e1) fill = `rgba(112,72,214,${isRow ? 0.88 : 0.65})`;
            else if (j === e2) fill = `rgba(19,146,113,${isRow ? 0.78 : 0.48})`;
          } else if (mode === 'sampling' || mode === 'spec' || mode === 'align') {
            const cut = mode === 'sampling' ? j < 3 : (mode === 'spec' ? j <= 3 : true);
            const strength = Math.max(0.14, 0.85 - j * 0.13);
            if (cut) fill = j === 0 ? `rgba(19,146,113,${strength.toFixed(2)})` : `rgba(57,97,223,${strength.toFixed(2)})`;
            else if (mode === 'spec' && j === 4) fill = 'rgba(212,136,26,0.52)';
          } else if (mode === 'phase' || mode === 'lora' || mode === 'lora_bwd') {
            const diag = Math.abs(i - j) <= 1;
            const lowRank = j < 2;
            if (mode === 'phase') fill = diag ? `rgba(198,134,28,${(0.32 + 0.48 * Math.abs(Math.cos((i + j) * 0.6))).toFixed(2)})` : pal.cellEmpty;
            else if (lowRank) fill = `rgba(198,134,28,${isRow ? 0.8 : 0.5})`;
            else fill = `rgba(57,97,223,${(0.14 + ((i + j) % 3) * 0.12).toFixed(2)})`;
          } else {
            // band / ce / quant / adam / bpe
            const blk = Math.floor(j / 2) === Math.floor(i / 2);
            const a = i === j ? 0.82 : (blk ? 0.44 : 0.16);
            fill = i === j && mode === 'ce' ? 'rgba(19,146,113,0.82)' : `rgba(57,97,223,${a.toFixed(2)})`;
          }
          s += `<rect class="sqx-alf-hit" data-alf-stage="core" data-alf-r="${i}" data-alf-c="${j}" x="${cx}" y="${cy}" width="${cw}" height="${cw}" rx="2.2" fill="${fill}" stroke="${isExact ? pal.blueDeep : 'none'}" stroke-width="${isExact ? 1.4 : 0}"/>`;
        }
      }
      if (!ghost && !stCore.err) {
        const ry = y0 + pad + rSel * (cw + cg) - 1;
        s += `<rect pointer-events="none" x="${xCore + pad - 1}" y="${ry}" width="${inner + 2}" height="${cw + 2}" rx="3.2" fill="none" stroke="${noMask ? pal.gold : pal.blue}" stroke-width="1" stroke-opacity="0.5"/>`;
      }
      s += `<text x="${xCore + wCore / 2}" y="22" text-anchor="middle" font-size="10.6" font-weight="600" fill="${stCore.err ? pal.redDeep : (noMask ? pal.goldDeep : pal.ink1)}">${stCore.err ? `L${stCore.line} ${esc(stCore.diag.kind)}` : esc(defs.core.label)}</text>`;
      s += `<text x="${xCore + wCore / 2}" y="${y0 + wCore + 22}" text-anchor="middle" font-family="var(--n-font-mono,monospace)" font-size="9" fill="${pal.ink3}">${esc(defs.core.dim || '')}</text></g>`;
    }

    drawCol('mid', defs.mid, xMid, wMid, Q_ABS, 'blue', !stMid.ok && !stMid.err, stMid.err, false);
    drawCol('out', defs.out, xOut, wOut, Q_NOPE, 'jade', !stOut.ok && !stOut.err, stOut.err, false);

    return s;
  }

  function buildBridgeSummary(ana, uiState) {
    const { spec, stageState, diags, isStarterOnly } = ana;
    const st = uiState.stage;
    const stObj = stageState[st];

    if (stObj && stObj.diag) {
      return {
        tag: stObj.diag.kind,
        tone: stObj.diag.severity === 'err' ? 'is-err' : 'is-warn',
        text: stObj.diag.msg,
        line: stObj.diag.line,
      };
    }
    if (diags.length && diags[0].severity === 'err') {
      return {
        tag: diags[0].kind,
        tone: 'is-err',
        text: diags[0].msg,
        line: diags[0].line,
      };
    }
    if (isStarterOnly) {
      return {
        tag: '实时就绪',
        tone: '',
        text: '在下方编辑器编写张量运算，上方光学网络流与符号维度校验将实时同步响应',
        line: null,
      };
    }

    if (spec.archetype === 'mla') {
      const i = uiState.row, j = uiState.col;
      const fwd = computeMiniMla(stageState.rope.ok && !stageState.rope.err, stageState.attn.hasMask);
      if (st === 'q_abs') {
        return { tag: '矩阵吸收', tone: '', text: `q_abs 推导形状 ${stageState.q_abs.shape ? fmtShape(stageState.q_abs.shape) : '待投影'} · q_abs[t${i}] = [${Q_ABS[i].map((v) => v.toFixed(2)).join(', ')}]`, line: stageState.q_abs.line };
      }
      if (st === 'c_kv') {
        return { tag: '共享潜缓存', tone: '', text: `s_nope 形状 ${stageState.c_kv.shape ? fmtShape(stageState.c_kv.shape) : '待补全'} · 共享 c_kv[k${j}] = [${C_KV[j].map((v) => v.toFixed(2)).join(', ')}]`, line: stageState.c_kv.line };
      }
      if (st === 'rope') {
        return { tag: '解耦 RoPE', tone: 'is-warn', text: `s_rope 形状 ${stageState.rope.shape ? fmtShape(stageState.rope.shape) : '待补全'} · q_rope[t${i}]·k_rope[k${j}]ᵀ = ${S_ROPE[i][j].toFixed(2)}`, line: stageState.rope.line };
      }
      if (st === 'o_lat' || st === 'out') {
        const vec = st === 'out' ? fwd.out[i] : fwd.oLat[i];
        return { tag: st === 'out' ? 'W_uv 投回' : '潜空间汇聚', tone: st === 'out' ? 'is-ok' : '', text: `${st}[t${i}] = [${vec.map((v) => v.toFixed(2)).join(', ')}] · ${stObj && stObj.shape ? fmtShape(stObj.shape) : ''}`, line: stObj && stObj.line };
      }
      if (st === 'attn') {
        const upper = j > i;
        const prob = fwd.attn[i][j];
        if (upper && stageState.attn.hasMask) {
          return { tag: `t${i} × k${j} 屏蔽`, tone: '', text: `j > i 触发上三角因果掩码 → score = −∞ → α[${i},${j}] = 0.00`, line: stageState.attn.line };
        }
        return { tag: `t${i} ← k${j}`, tone: '', text: `(${S_NOPE[i][j].toFixed(2)} + ${S_ROPE[i][j].toFixed(2)}) / √6 = ${fwd.scores[i][j].toFixed(2)} → α[${i},${j}] = ${prob.toFixed(2)}`, line: stageState.attn.line };
      }
      return { tag: '输入查询', tone: '', text: `q_nope (B, H, T_q, d_nope) · 经 W_uk 压缩至 d_c 后与共享 c_kv 交互`, line: 1 };
    }

    const def = (spec.stages || []).find((x) => x.id === st) || (spec.stages || [])[0];
    const sh = stObj && stObj.shape ? ` · 推导形状 ${fmtShape(stObj.shape)}` : '';
    return {
      tag: def ? def.label : '实时流',
      tone: st === 'out' && stObj && stObj.ok ? 'is-ok' : '',
      text: (def ? def.desc : '') + sh,
      line: stObj && stObj.line,
    };
  }

  /* ===================== 挂载接口：嵌入桌面客户端算子精炼台 ===================== */
  function createController(opts) {
    const op = opts.op;
    const panelHost = opts.panelHost;
    const bridgeHost = opts.bridgeHost;
    const diagHost = opts.diagHost;
    const onSelectLine = typeof opts.onSelectLine === 'function' ? opts.onSelectLine : function () {};

    const uiState = {
      row: 4,
      col: 2,
      stage: op && op.slug === 'mla-absorb' ? 'attn' : 'core',
      collapsed: Boolean(opts.collapsed),
    };

    let lastAnalysis = null;

    function update(code) {
      const ana = analyzeOperatorCode(op, code);
      lastAnalysis = ana;
      const errCount = ana.diags.filter((d) => d.severity === 'err').length;
      const warnCount = ana.diags.filter((d) => d.severity === 'warn').length;

      // 1) 渲染顶部全景光学矩阵流面板
      if (panelHost) {
        let pillCls = '';
        let pillText = ana.spec.metric;
        if (errCount > 0) {
          pillCls = 'is-err';
          pillText = `检测到 ${errCount} 处错误${warnCount ? ` · ${warnCount} 项提醒` : ''}`;
        } else if (warnCount > 0) {
          pillCls = 'is-warn';
          pillText = `${warnCount} 项逻辑提醒`;
        } else if (!ana.isStarterOnly) {
          const stVals = Object.values(ana.stageState).filter((v) => v && typeof v === 'object' && 'ok' in v);
          const doneCount = stVals.filter((v) => v.ok).length;
          if (doneCount >= Math.max(3, stVals.length - 1)) {
            pillCls = 'is-ok';
            pillText = `${ana.spec.metric} · 全链契约一致`;
          } else {
            pillText = `已点亮 ${doneCount}/${stVals.length} 阶段 · 语法正常`;
          }
        }

        const svgBody = ana.spec.archetype === 'mla'
          ? renderMlaSvg(ana, uiState)
          : renderGenericSvg(ana, uiState);

        panelHost.classList.toggle('is-collapsed', uiState.collapsed);
        panelHost.innerHTML = uiState.collapsed
          ? ''
          : `
            <div class="sqx-alf-head">
              <div class="sqx-alf-head-l">
                <span class="sqx-alf-title">${esc(ana.spec.title)}</span>
                <span class="sqx-alf-hint">随代码实时同步 · 悬停节点定位代码行</span>
              </div>
              <span class="sqx-alf-pill ${pillCls}">${esc(pillText)}</span>
            </div>
            <div class="sqx-alf-svg-wrap">
              <svg class="sqx-alf-svg" viewBox="0 0 820 184" role="img" aria-label="${esc(ana.spec.title)}">${svgBody}</svg>
            </div>
          `;

        if (!uiState.collapsed) {
          panelHost.querySelectorAll('[data-alf-stage]').forEach((el) => {
            el.addEventListener('mouseenter', () => {
              const st = el.getAttribute('data-alf-stage');
              const r = el.getAttribute('data-alf-r');
              const c = el.getAttribute('data-alf-c');
              const nr = r !== null ? Number(r) : uiState.row;
              const nc = c !== null ? Number(c) : uiState.col;
              if (uiState.stage === st && uiState.row === nr && uiState.col === nc) return;
              uiState.stage = st;
              uiState.row = nr;
              uiState.col = nc;
              renderInteractiveOnly();
            });
            el.addEventListener('click', () => {
              const st = el.getAttribute('data-alf-stage');
              const stObj = lastAnalysis && lastAnalysis.stageState[st];
              if (stObj && stObj.line) onSelectLine(stObj.line);
            });
          });
        }
      }

      // 2) 渲染单行公式桥接条
      renderBridgeOnly(ana);

      // 3) 渲染实时错误诊断抽屉（仅存在真实报错/提醒时展示，零噪音）
      if (diagHost) {
        if (!ana.diags.length) {
          diagHost.classList.add('is-empty');
          diagHost.innerHTML = '';
        } else {
          diagHost.classList.remove('is-empty');
          diagHost.innerHTML = ana.diags.map((d, idx) => `
            <button type="button" class="sqx-alf-diag-row ${d.severity === 'warn' ? 'is-warn' : ''}" data-alf-diag="${idx}">
              <span class="sqx-alf-diag-loc font-mono">L${d.line}</span>
              <span class="sqx-alf-diag-kind">${esc(d.kind)}</span>
              <span class="sqx-alf-diag-msg">${d.htmlMsg}</span>
            </button>
          `).join('');
          diagHost.querySelectorAll('[data-alf-diag]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const d = ana.diags[Number(btn.getAttribute('data-alf-diag'))];
              if (!d) return;
              uiState.stage = d.stage;
              renderInteractiveOnly();
              onSelectLine(d.line);
            });
          });
        }
      }

      return ana;
    }

    function renderBridgeOnly(ana) {
      if (!bridgeHost || !ana) return;
      const sum = buildBridgeSummary(ana, uiState);
      bridgeHost.innerHTML = `
        <div class="sqx-alf-br-l">
          <span class="sqx-alf-br-tag ${sum.tone}">${esc(sum.tag)}</span>
          <span class="sqx-alf-br-math">${esc(sum.text)}</span>
        </div>
        <span class="sqx-alf-br-loc font-mono">${sum.line ? `第 ${sum.line} 行` : '实时校验'}</span>
      `;
    }

    function renderInteractiveOnly() {
      if (!lastAnalysis) return;
      const svgEl = panelHost && panelHost.querySelector('.sqx-alf-svg');
      if (svgEl && !uiState.collapsed) {
        svgEl.innerHTML = lastAnalysis.spec.archetype === 'mla'
          ? renderMlaSvg(lastAnalysis, uiState)
          : renderGenericSvg(lastAnalysis, uiState);
        panelHost.querySelectorAll('[data-alf-stage]').forEach((el) => {
          el.addEventListener('mouseenter', () => {
            const st = el.getAttribute('data-alf-stage');
            const r = el.getAttribute('data-alf-r');
            const c = el.getAttribute('data-alf-c');
            const nr = r !== null ? Number(r) : uiState.row;
            const nc = c !== null ? Number(c) : uiState.col;
            if (uiState.stage === st && uiState.row === nr && uiState.col === nc) return;
            uiState.stage = st;
            uiState.row = nr;
            uiState.col = nc;
            renderInteractiveOnly();
          });
          el.addEventListener('click', () => {
            const st = el.getAttribute('data-alf-stage');
            const stObj = lastAnalysis && lastAnalysis.stageState[st];
            if (stObj && stObj.line) onSelectLine(stObj.line);
          });
        });
      }
      renderBridgeOnly(lastAnalysis);
    }

    function setCollapsed(flag) {
      uiState.collapsed = Boolean(flag);
      if (lastAnalysis) update(lastAnalysis.lines.join('\n'));
    }

    function focusLine(lineNo) {
      if (!lastAnalysis) return;
      const hit = lastAnalysis.diags.find((d) => d.line === lineNo);
      if (hit) {
        uiState.stage = hit.stage;
        renderInteractiveOnly();
        return;
      }
      const entries = Object.entries(lastAnalysis.stageState);
      for (let i = 0; i < entries.length; i++) {
        const [k, v] = entries[i];
        if (v && typeof v === 'object' && v.line === lineNo) {
          uiState.stage = k;
          renderInteractiveOnly();
          return;
        }
      }
    }

    return {
      update,
      setCollapsed,
      focusLine,
      getAnalysis: () => lastAnalysis,
    };
  }

  root.SQX_ARENA_LIVE_FLOW = {
    version: '2.3.0',
    OP_SPECS,
    analyzeOperatorCode,
    highlightPythonWithDiags,
    createController,
  };
})(typeof window !== 'undefined' ? window : globalThis);
