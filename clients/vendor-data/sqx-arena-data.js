/* ============================================================================
 * 三七弦 · 大模型图鉴 — 大模型算子手撕判题台题库与冲刺题单 (SQX_ARENA_DATA v2.0.0)
 * 收录 18 道大模型算法与推理 Infra 核心手撕算子题（6 Free 样板 + 12 Pro 进阶题）、
 * 54 组公开自动化测试（另 36 组隐藏边界测试与 Pro 题解/进阶剖析由服务端受控鉴权提供）、4 套冲刺题单。
 * ============================================================================ */
(function (root) {
  'use strict';

  const TRACK_META = {
    interview: { id: 'interview', label: '面试高频', desc: '头部大模型算法岗与 Infra 面试现场高命中算子手撕' },
    learn: { id: 'learn', label: '机制学习', desc: '对照论文公式从零实现 Transformer 与现代架构主干' },
    prep: { id: 'prep', label: '备战冲刺', desc: '聚焦推理优化、微调适配与后训练目标的工程落地' },
  };

  const SPRINT_SHEETS = [
    {
      id: 'interview-top',
      title: '大厂算法岗 14 天高频手撕冲刺',
      subtitle: '12 道题涵盖注意力、RoPE、GQA、交叉熵与 LoRA 反向、AdamW、MoE、MLA、FlashAttention 和 DPO/GRPO。',
      estHours: '15–20 小时',
      badge: '算法岗主线',
      slugs: [
        'sdpa-causal',
        'rmsnorm-swiglu',
        'rope-1d',
        'gqa-kv-cache',
        'stable-cross-entropy-backward',
        'adamw-step-clip',
        'lora-linear',
        'lora-backward',
        'moe-topk-router',
        'mla-absorb',
        'flash-online-softmax',
        'dpo-grpo-loss',
      ],
    },
    {
      id: 'infra-serving',
      title: '推理与系统 Infra 必考手撕',
      subtitle: '练习 PagedAttention 与 CoW、RadixAttention、W4/FP8 量化、MLA、分块归约和投机解码无损校验。',
      estHours: '12–16 小时',
      badge: '推理系统',
      slugs: [
        'gqa-kv-cache',
        'mla-absorb',
        'flash-online-softmax',
        'paged-attention',
        'radix-prefix-cache',
        'group-quant-dequant',
        'moe-topk-router',
        'topp-topk-sampling',
        'speculative-verify',
      ],
    },
    {
      id: 'backprop-optim',
      title: '手写解析反向与训练优化专项',
      subtitle: '手推交叉熵与 LoRA 梯度，练习有限差分、AdamW 和 DPO/GRPO 目标。',
      estHours: '8–10 小时',
      badge: '反向与优化',
      slugs: [
        'sdpa-causal',
        'stable-cross-entropy-backward',
        'adamw-step-clip',
        'lora-linear',
        'lora-backward',
        'dpo-grpo-loss',
      ],
    },
    {
      id: 'from-scratch',
      title: '零到一理解现代 Transformer 主干',
      subtitle: '按训练与推理流程学习分词、归一化、注意力、RoPE、缓存、交叉熵反向、AdamW、低秩微调与强化对齐。',
      estHours: '12–15 小时',
      badge: '架构主干',
      slugs: [
        'bpe-merge',
        'rmsnorm-swiglu',
        'sdpa-causal',
        'rope-1d',
        'gqa-kv-cache',
        'stable-cross-entropy-backward',
        'adamw-step-clip',
        'lora-linear',
        'dpo-grpo-loss',
      ],
    },
  ];

  const PROBLEMS = [
    /* ========================================================================
       01. sdpa-causal
       ======================================================================== */
    {
      id: 'arena-01',
      no: 1,
      slug: 'sdpa-causal',
      title: '带因果掩码与数值稳定 Softmax 的缩放点积注意力',
      subtitle: 'Scaled Dot-Product Attention with Causal Mask & Stable Softmax',
      difficulty: 'easy',
      tier: 'free',
      tracks: ['interview', 'learn', 'prep'],
      companies: ['OpenAI', '字节 Seed', '阿里通义', '月之暗面'],
      frequency: 5,
      estMins: 15,
      forbidCalls: ['scaled_dot_product_attention'],
      relatedRoutes: [
        { label: '大厂面经 · Safe Softmax 与注意力', href: '#/interviews?qid=iv-01' },
        { label: 'Transformer 架构原理', href: '#/tech/transformer' },
        { label: 'KV Cache 推理专题', href: '#/deep/kv-serving' },
        { label: '模型结构 · GPT-2 XL', href: '#/kb/gpt-2-xl-1-5b' },
        { label: '研发故事 · 先让词语彼此看见', href: '#/story/3-01' },
      ],
      problemDesc:
        '缩放点积注意力（Scaled Dot-Product Attention）是自回归大语言模型的核心算子。请基于 PyTorch 张量基础运算手写支持因果掩码（Causal Mask）、可选外部屏蔽掩码以及数值稳定 Softmax 的前向计算函数，禁止直接调用 F.scaled_dot_product_attention。实现需同时兼容训练期方阵注意力（T_q = T_k）与增量解码/分块预填充期的矩形注意力（T_q ≤ T_k）。',
      formulas: [
        'S = (Q K^T) / √(d_k) + M_{causal} + M_{pad}',
        'P = softmax(S) = exp(S − max_j(S)) / Σ_j exp(S_j − max_j(S))   ;   O = P V',
        'M_{causal}[i, j] = 0  (j ≤ i + T_k − T_q),   −∞  (j > i + T_k − T_q)',
      ],
      tensorContract: [
        { name: 'q', shape: '(B, H, T_q, D)', desc: '查询张量，D 为单头通道维度 d_k' },
        { name: 'k', shape: '(B, H, T_k, D)', desc: '键张量，与 q 共享批次、头数与 D' },
        { name: 'v', shape: '(B, H, T_k, D_v)', desc: '值张量，D_v 允许与 D 不同' },
        { name: 'is_causal', shape: 'bool', desc: '是否启用右下对齐因果掩码（默认 True）' },
        { name: 'attn_mask', shape: '(..., T_q, T_k) | None', desc: '可选布尔屏蔽掩码，True 表示该位置被屏蔽（置为 -inf）' },
        { name: 'return', shape: '(output, attn_weights)', desc: 'output: (B, H, T_q, D_v)，attn_weights: (B, H, T_q, T_k)' },
      ],
      constraints: [
        '必须执行 1 / sqrt(D) 缩放，防止内积方差随通道维度 D 线性放大导致 Softmax 梯度饱和。',
        '当 is_causal=True 且 T_q != T_k 时，因果对角线必须向右下角对齐（j <= i + T_k - T_q），以匹配带 KV Cache 的增量推理语义。',
        'Softmax 必须先减去每行最大值再取指数，确保输入 logits 达到 1e3 量级时依然无 NaN/Inf 溢出。',
        '禁止调用 torch.nn.functional.scaled_dot_product_attention。',
      ],
      starterCode: `import math
import torch

def scaled_dot_product_attention(
    q: torch.Tensor,
    k: torch.Tensor,
    v: torch.Tensor,
    is_causal: bool = True,
    attn_mask: torch.Tensor | None = None,
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    参数:
        q: (B, H, T_q, D)
        k: (B, H, T_k, D)
        v: (B, H, T_k, D_v)
        is_causal: 是否施加右下对齐因果掩码 (j > i + T_k - T_q 置为 -inf)
        attn_mask: 可选布尔掩码，True 表示屏蔽该位置
    返回:
        output: (B, H, T_q, D_v)
        attn_weights: (B, H, T_q, T_k)
    """
    # 在此实现缩放点积、因果掩码与数值稳定 Softmax
    raise NotImplementedError
`,
      tests: [
        {
          name: '基础形状与因果注意力数值对齐',
          hidden: false,
          code: `torch.manual_seed(42)
B, H, T, D = 2, 4, 6, 16
q = torch.randn(B, H, T, D)
k = torch.randn(B, H, T, D)
v = torch.randn(B, H, T, D)
out, w = scaled_dot_product_attention(q, k, v, is_causal=True)
assert_shape(out, (B, H, T, D), "output")
assert_shape(w, (B, H, T, T), "attn_weights")
ref_out = F.scaled_dot_product_attention(q, k, v, is_causal=True)
err = assert_tensor_close(out, ref_out, atol=1e-5, label="output")
_case_note = f"形状与输出精确匹配，max_abs_err = {err:.2e}"`,
        },
        {
          name: '因果下三角严格性与未来信息零泄漏校验',
          hidden: false,
          code: `torch.manual_seed(7)
B, H, T, D = 1, 2, 5, 8
q = torch.randn(B, H, T, D)
k = torch.randn(B, H, T, D)
v = torch.randn(B, H, T, D)
out1, w1 = scaled_dot_product_attention(q, k, v, is_causal=True)
upper = np.triu(w1.numpy(), k=1)
assert np.all(upper == 0.0), f"因果掩码上三角存在非零权重，最大值 {float(np.max(np.abs(upper))):.3e}"
row_sums = w1.sum(dim=-1)
assert_tensor_close(row_sums, torch.ones(B, H, T), atol=1e-5, label="row_sums")
k2 = k.clone()
v2 = v.clone()
k2[:, :, 3:, :] = 99.0
v2[:, :, 3:, :] = -99.0
out2, _ = scaled_dot_product_attention(q, k2, v2, is_causal=True)
err = assert_tensor_close(out1[:, :, :3, :], out2[:, :, :3, :], atol=1e-6, label="prefix_output")
_case_note = f"上三角严格为 0 且前 3 步不受未来 token 干扰，max_abs_err = {err:.2e}"`,
        },
        {
          name: '双向模式与自定义布尔屏蔽掩码',
          hidden: false,
          code: `torch.manual_seed(11)
B, H, T, D = 2, 3, 5, 12
q = torch.randn(B, H, T, D)
k = torch.randn(B, H, T, D)
v = torch.randn(B, H, T, D)
mask = torch.zeros(B, 1, 1, T, dtype=torch.bool)
mask[:, :, :, -1] = True
out, w = scaled_dot_product_attention(q, k, v, is_causal=False, attn_mask=mask)
assert_tensor_close(w[:, :, :, -1], torch.zeros(B, H, T), atol=1e-6, label="masked_col")
allow_mask = ~mask
ref_out = F.scaled_dot_product_attention(q, k, v, attn_mask=allow_mask, is_causal=False)
err = assert_tensor_close(out, ref_out, atol=1e-5, label="bidirectional_output")
_case_note = f"非因果与布尔屏蔽掩码对齐，max_abs_err = {err:.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '先用 k.transpose(-2, -1) 将 K 从 (B, H, T_k, D) 转置为 (B, H, D, T_k)，与 Q 做批量矩阵乘并除以 math.sqrt(D)。',
        '右下对齐因果掩码可用位置索引直接构造：qi = torch.arange(T_q).unsqueeze(1)，kj = torch.arange(T_k).unsqueeze(0)，屏蔽条件为 kj > qi + (T_k - T_q)。',
        '手写数值稳定 Softmax 时先求 row_max = scores.max(dim=-1, keepdim=True).values，再对 scores - row_max 取指数并按行求和归一化，避免大数直接 exp 溢出为 Inf。',
      ],
      referenceSolution: `import math
import torch

def scaled_dot_product_attention(
    q: torch.Tensor,
    k: torch.Tensor,
    v: torch.Tensor,
    is_causal: bool = True,
    attn_mask: torch.Tensor | None = None,
) -> tuple[torch.Tensor, torch.Tensor]:
    t_q, d_k = q.shape[-2], q.shape[-1]
    t_k = k.shape[-2]

    # 1. 缩放点积打分: (B, H, T_q, T_k)
    scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(d_k)

    # 2. 右下对齐因果掩码（兼容 T_q == T_k 与增量推理 T_q < T_k）
    if is_causal:
        qi = torch.arange(t_q, device=q.device).unsqueeze(1)
        kj = torch.arange(t_k, device=q.device).unsqueeze(0)
        causal_mask = kj > (qi + (t_k - t_q))
        scores = scores.masked_fill(causal_mask, float("-inf"))

    # 3. 可选外部布尔掩码（True 表示被屏蔽）
    if attn_mask is not None:
        scores = scores.masked_fill(attn_mask.bool(), float("-inf"))

    # 4. 数值稳定 Softmax（减去每行最大值防 exp 上溢，并对全屏蔽行置 0 防 NaN）
    row_max = scores.max(dim=-1, keepdim=True).values
    safe_max = torch.where(torch.isfinite(row_max), row_max, torch.zeros_like(row_max))
    shifted = scores - safe_max
    exp_scores = torch.where(torch.isfinite(scores), torch.exp(shifted), torch.zeros_like(scores))
    denom = exp_scores.sum(dim=-1, keepdim=True)
    safe_denom = torch.where(denom > 0, denom, torch.ones_like(denom))
    attn_weights = exp_scores / safe_denom

    # 5. 加权聚合 Value: (B, H, T_q, D_v)
    output = torch.matmul(attn_weights, v)
    return output, attn_weights
`,
      complexityNote:
        '计算复杂度 O(B·H·T_q·T_k·(D + D_v))；标准实现需在显存（HBM）中显式物化 (B, H, T_q, T_k) 的注意力分数与概率矩阵，空间与 HBM 读写复杂度均为 O(B·H·T_q·T_k)。当上下文扩展至 32K–128K 时，中间矩阵成为显存容量与带宽双重瓶颈，这正是 FlashAttention 分块在线 Softmax 的核心动因。',
      kernelDiffs: [
        {
          tag: 'SRAM 驻留融合',
          title: '消除 O(T²) 显存物化：四步合一单 Fused Kernel',
          teaching: '教学版依次执行 QK^T → Mask → Softmax → PV，每步把 (B, H, T_q, T_k) 完整矩阵写回 HBM 再重新读入。',
          production: '工业 FlashAttention / cuDNN SDPA 将四步融合进单 CUDA Kernel，分块得分矩阵全程驻留片上 Shared Memory / 寄存器，HBM 仅读写输入 Q/K/V 与输出 O。',
          gain: 'HBM 流量降 5–20× · 额外显存 O(T²) → O(T)',
        },
        {
          tag: 'Warp Shuffle 归约',
          title: '寄存器级 __shfl_xor_sync 替代跨线程块 Softmax 归约',
          teaching: 'PyTorch 高层 max/sum 在长行上会触发多轮独立 Kernel 启动与全局内存同步。',
          production: 'Triton / CUTLASS Kernel 让单个 Warp 负责一行分块，利用寄存器蝶形 Warp Shuffle（__shfl_xor_sync）在 5 条指令内完成行最大值与指数和归约，并使用低延迟硬件近似指令 exp2f(x * log2e)。',
          gain: '非 Matmul 标量开销降 40–60%',
        },
        {
          tag: '因果剪枝与异步流水',
          title: 'Block-Level 上三角整块跳过与 TMA/WGMMA 双缓冲',
          teaching: '教学版先算完整个 QK^T 再用 masked_fill 覆盖上三角，浪费近一半矩阵乘算力。',
          production: '工业内核在块循环边界直接跳过所有 j_block > i_block 的全掩码瓦片（仅对角块执行逐元素掩码），并在 Hopper GPU 上以 TMA 异步搬运下一 K/V 块与 WGMMA Tensor Core 计算重叠。',
          gain: '因果 Prefill 吞吐近 2× · H100 MFU 突破 70%',
        },
      ],
      followups: [
        {
          round: '一面 · 数学直觉',
          q: '为什么一定要除以 sqrt(d_k) 而不是 d_k 或直接不除？',
          a: '假设 q、k 各分量独立同分布且均值为 0、方差为 1，则点积 q·k 的方差恰好等于 d_k。除以 sqrt(d_k) 可将打分方差稳定在 1；若不除，大维度下极端正负值会把 Softmax 推入近似 one-hot 饱和区，导致 Jacobian 梯度趋近于零；若除以 d_k 则方差缩至 1/d_k，注意力退化为近均匀分布。',
          trap: '常见失误：只背诵“防止梯度消失”，未给出点积方差等于 d_k 的定量推导，也说不清除以 d_k 会产生什么反效果。',
        },
        {
          round: '二面 · 工程边界',
          q: '在 BF16/FP16 混合精度训练中，为什么常把 Softmax 显式升到 FP32，且掩码填 -inf 而不是 -1e9？',
          a: 'FP16 最大正数仅 65504，填 -1e9 会直接下溢成 -inf 或产生截断误差；填 -inf 在标准 IEEE 754 下 exp(-inf)=0 严格精确，且能被任意有限最大值稳定处理。将 Softmax 归约升到 FP32 可避免指数累加时因尾数位数不足（BF16 仅 7 位尾数）引发的分母舍入漂移。',
          trap: '常见失误：忽略全行全被屏蔽时 (-inf) - (-inf) 会产生 NaN 的 padding 边界问题。',
        },
        {
          round: '三面 · 系统演进',
          q: '这段实现在 H100 上跑 16K 上下文时，算力利用率（MFU）低的主要原因是什么？',
          a: '标准实现是典型的 Memory-Bound 访存受限链路：QK^T 写回 HBM、Mask 与 Softmax 反复读写 HBM、PV 再从 HBM 读取 P。HBM 带宽（约 3.35 TB/s）远低于片上 SRAM 带宽与 Tensor Core 算力（989 TFLOPS BF16），大部分时间耗在搬运 O(T^2) 中间张量上。',
          trap: '常见失误：把瓶颈归咎于 FLOPs 过高，忽视算术强度（Arithmetic Intensity）与 HBM/SRAM 层级差异。',
        },
      ],
    },

    /* ========================================================================
       02. rmsnorm-swiglu
       ======================================================================== */
    {
      id: 'arena-02',
      no: 2,
      slug: 'rmsnorm-swiglu',
      title: 'RMSNorm 与 SwiGLU 门控前馈层（LLaMA / Qwen 主干）',
      subtitle: 'Root Mean Square Layer Normalization & SwiGLU Feed-Forward Network',
      difficulty: 'easy',
      tier: 'free',
      tracks: ['learn', 'prep', 'interview'],
      companies: ['Meta', '阿里通义', 'DeepSeek', '智谱'],
      frequency: 5,
      estMins: 15,
      relatedRoutes: [
        { label: '大厂面经 · Pre-Norm 与 RMSNorm', href: '#/interviews?qid=iv-02' },
        { label: 'Transformer 架构原理', href: '#/tech/transformer' },
        { label: '模型结构 · Llama-3 8B', href: '#/kb/llama-3-8b' },
        { label: '模型结构 · Qwen3-32B', href: '#/kb/qwen3-32b' },
        { label: '研发故事 · 开放模型跨过可用门槛', href: '#/story/4-03' },
      ],
      problemDesc:
        '自 LLaMA 以来，现代主流开源大语言模型（Qwen、DeepSeek、Mistral、Gemma）几乎统一以 Pre-RMSNorm 替代 LayerNorm，以三矩阵 SwiGLU 门控前馈层替代传统两层 ReLU/GELU MLP。请分别实现 rms_norm 与 swiglu_ffn 两个核心算子，严格遵循 nn.Linear 权重布局约定。',
      formulas: [
        'RMS(x) = √((1 / d) Σ_{i=1}^{d} x_i^2 + ε)   ;   RMSNorm(x) = (x / RMS(x)) ⊙ γ',
        'SwiGLU(x) = (SiLU(x W_{gate}^T) ⊙ (x W_{up}^T)) W_{down}^T   |   SiLU(z) = z / (1 + e^{−z})',
      ],
      tensorContract: [
        { name: 'x', shape: '(..., D)', desc: '任意前导维度的输入隐藏状态，最后一维为通道数 D' },
        { name: 'weight', shape: '(D,)', desc: 'RMSNorm 可学习缩放参数 γ' },
        { name: 'eps', shape: 'float', desc: '数值稳定极小项（默认 1e-6）' },
        { name: 'w_gate, w_up', shape: '(D_ff, D)', desc: 'SwiGLU 门控分支与上投影线性层权重' },
        { name: 'w_down', shape: '(D, D_ff)', desc: 'SwiGLU 下投影线性层权重' },
      ],
      constraints: [
        'RMSNorm 不减均值、不加偏置项，仅对最后一维做均方根归一化后再乘以可学习增益 weight。',
        '平方均值计算建议在 FP32 下执行以防低精度累加溢出，最终还原为输入 dtype。',
        '当输入全为 0 时，凭借 eps 保护必须返回严格全 0 张量，不得产生 NaN 或 Inf。',
        'SwiGLU 权重遵循 PyTorch Linear 的 (out_features, in_features) 形状布局。',
      ],
      starterCode: `import torch
import torch.nn.functional as F

def rms_norm(x: torch.Tensor, weight: torch.Tensor, eps: float = 1e-6) -> torch.Tensor:
    """
    沿最后一维执行均方根归一化：y = x / sqrt(mean(x^2) + eps) * weight
    x: (..., D), weight: (D,)
    """
    raise NotImplementedError

def swiglu_ffn(
    x: torch.Tensor,
    w_gate: torch.Tensor,
    w_up: torch.Tensor,
    w_down: torch.Tensor,
) -> torch.Tensor:
    """
    三矩阵 SwiGLU 前馈网络: (SiLU(x @ w_gate.T) * (x @ w_up.T)) @ w_down.T
    x: (..., D), w_gate: (D_ff, D), w_up: (D_ff, D), w_down: (D, D_ff)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: 'RMSNorm 形状与数值精度校验',
          hidden: false,
          code: `torch.manual_seed(1)
x = torch.randn(2, 5, 32)
w = torch.randn(32)
out = rms_norm(x, w, eps=1e-6)
assert_shape(out, (2, 5, 32), "rms_norm")
arr = x.numpy().astype(np.float64)
ref = arr / np.sqrt(np.mean(arr ** 2, axis=-1, keepdims=True) + 1e-6) * w.numpy().astype(np.float64)
err = assert_tensor_close(out, ref, atol=1e-5, label="rms_norm")
_case_note = f"RMSNorm 数值对齐，max_abs_err = {err:.2e}"`,
        },
        {
          name: 'RMSNorm 尺度不变性与平移敏感性验证',
          hidden: false,
          code: `torch.manual_seed(2)
x = torch.randn(2, 4, 16) + 2.5
w = torch.ones(16)
y1 = rms_norm(x, w, eps=0.0)
y2 = rms_norm(x * 7.5, w, eps=0.0)
err = assert_tensor_close(y1, y2, atol=1e-5, label="scale_invariance")
y_shift = rms_norm(x + 10.0, w, eps=0.0)
diff_shift = float(np.max(np.abs(y1.numpy() - y_shift.numpy())))
assert diff_shift > 0.05, "RMSNorm 不应具备均值平移不变性，请检查是否误减了均值"
_case_note = f"正缩放不变性 max_abs_err = {err:.2e}，平移差异 = {diff_shift:.3f}"`,
        },
        {
          name: 'SwiGLU 前馈层维度变换与数值精度',
          hidden: false,
          code: `torch.manual_seed(3)
B, T, D, D_ff = 2, 4, 16, 44
x = torch.randn(B, T, D)
wg = torch.randn(D_ff, D) * 0.2
wu = torch.randn(D_ff, D) * 0.2
wd = torch.randn(D, D_ff) * 0.2
out = swiglu_ffn(x, wg, wu, wd)
assert_shape(out, (B, T, D), "swiglu_ffn")
xn = x.numpy().astype(np.float64)
g = xn @ wg.numpy().astype(np.float64).T
sig = 1.0 / (1.0 + np.exp(-g))
u = xn @ wu.numpy().astype(np.float64).T
ref = ((g * sig) * u) @ wd.numpy().astype(np.float64).T
err = assert_tensor_close(out, ref, atol=1e-5, label="swiglu_ffn")
_case_note = f"SwiGLU 输出对齐，max_abs_err = {err:.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        'RMSNorm 比 LayerNorm 少了一次均值减法：直接计算 x.pow(2).mean(dim=-1, keepdim=True)，再用 rsqrt(var + eps) 乘回 x。',
        'SwiGLU 含三个投影矩阵：先分别做门控分支 gate = F.silu(F.linear(x, w_gate)) 与上投影 up = F.linear(x, w_up)，再逐元素相乘后经 w_down 投回 D 维。',
        '工程细节：在 RMSNorm 内部将 x 临时转为 float32 做平方均值与 rsqrt，再转回 x.dtype 乘以 weight，可防止低精度下大通道平方和溢出。',
      ],
      referenceSolution: `import torch
import torch.nn.functional as F

def rms_norm(x: torch.Tensor, weight: torch.Tensor, eps: float = 1e-6) -> torch.Tensor:
    x_fp32 = x.float()
    inv_rms = torch.rsqrt(x_fp32.pow(2).mean(dim=-1, keepdim=True) + eps)
    return (x_fp32 * inv_rms).to(x.dtype) * weight

def swiglu_ffn(
    x: torch.Tensor,
    w_gate: torch.Tensor,
    w_up: torch.Tensor,
    w_down: torch.Tensor,
) -> torch.Tensor:
    gate = F.silu(F.linear(x, w_gate))
    up = F.linear(x, w_up)
    return F.linear(gate * up, w_down)
`,
      complexityNote:
        'RMSNorm 仅需单趟归约（计算均方和），比 LayerNorm 省去均值归约与减法，在 GPU 上融合为单 Kernel 后访存延迟降低约 15%–30%。SwiGLU 含 3 个矩阵，为保持与传统 4D 两层 MLP 等价参数量（2×4D^2 = 8D^2），通常将中间维度设为 D_ff ≈ (8/3)D 并向上对齐到 128/256 的倍数以契合 Tensor Core 瓦片尺寸。',
      kernelDiffs: [
        {
          tag: 'Fused Residual-RMSNorm',
          title: '残差相加 + 单趟 Warp Shuffle 归约融合与 float4 向量化加载',
          teaching: '教学版把 x_fp32.pow(2)、mean、rsqrt、multiply 拆成 5 次独立 Eager Kernel，每次都把隐藏状态读写 HBM。',
          production: '工业 Triton / vLLM Fused Add-RMSNorm Kernel 使用 128-bit 向量化加载（LDG.128）将一整行 D 缓存在寄存器中，单次 Warp/Block 归约算出 inv_rms 后直接就地缩放并写回，同时融合前序残差加法。',
          gain: '逐层 Norm 延迟降 3–5× · 省去 60%+ HBM 写回',
        },
        {
          tag: 'Gate/Up 权重拼接融合',
          title: 'W_gate 与 W_up 合并为单次大 GEMM + Fused SiLU-Mul Epilogue',
          teaching: '教学版对同一输入 x 分别执行两次 F.linear(x, w_gate) 与 F.linear(x, w_up)，再单独启动 silu 与 mul 核。',
          production: '生产引擎在加载权重时离线拼接 W_gate_up = cat([W_gate, W_up], dim=0)，仅读取一次激活 x 执行单次 2·D_ff 大 GEMM，并在 CUTLASS / Triton 融合核里直接拆分计算 SiLU(a)·b，不把未激活双通道写回 HBM。',
          gain: 'FFN 吞吐提速 1.3–1.6× · 激活中间显存减半',
        },
        {
          tag: 'FP32 累加与 128B 对齐',
          title: '隐藏维度对齐 128/256 契合 Tensor Core 瓦片与防低精度平方和溢出',
          teaching: '教学版直接对任意 D_ff（如 44）运算，BF16 下极端激活值平方易在非 FP32 累加器里丢失尾数。',
          production: '现代模型与 Triton 核强制将 D_ff 向上对齐至 128/256 的倍数以规避 Tensor Core 尾块退化，同时在寄存器内用 FP32 累加平方和与 rsqrtf 硬件倒数平方根指令。',
          gain: '消除尾块 Wave 量化损失 · 训练期零 NaN 漂移',
        },
      ],
      followups: [
        {
          round: '一面 · 维度换算',
          q: '为什么 LLaMA / Qwen 的 SwiGLU 中间维度是 8/3·D（再按 256 对齐），而不是传统 Transformer 的 4·D？',
          a: '传统两层 FFN 参数量为 W_1(4D×D) + W_2(D×4D) = 8D^2；SwiGLU 有 gate/up/down 三个矩阵，总参数量 3·D·D_ff，令 3·D·D_ff = 8D^2 即得 D_ff = 8/3·D。向 128 或 256 对齐是为了满足 Tensor Core MMA 指令和 HBM 内存对齐，避免尾块效率退化。',
          trap: '常见失误：只说“经验超参”，忘记从总参数量守恒和硬件对齐两个维度解释。',
        },
        {
          round: '二面 · 算子融合',
          q: '推理时 W_gate 和 W_up 如何优化调度？',
          a: '由于 W_gate 与 W_up 接收完全相同的输入 x，生产引擎（vLLM / TensorRT-LLM / Megatron）会将两者沿行维拼接为单个 (2·D_ff, D) 的融合权重 W_gate_up，仅做一次大型 GEMM 读取一次 x，随后在单个融合 Kernel 内拆半执行 SiLU(a)·b，大幅提升算术强度并减少激活写回。',
          trap: '常见失误：忽视输入 x 重复加载造成的带宽浪费，或未提及张量并行（TP）下的列切分同步需求。',
        },
        {
          round: '三面 · 训练稳定性',
          q: '为什么深层大模型普遍采用 Pre-RMSNorm，且部分新架构（如 Gemma-2 / Qwen3）还加入了 QK-Norm？',
          a: 'Pre-Norm 使残差主干保持恒等通路，梯度可直接传至深层而无需剧烈 Warmup；但在百层深网或长上下文下，注意力打分 QK^T 仍可能随权重增长而熵坍塌，对 Q、K 单头单独施加 RMSNorm（QK-Norm）可直接钳制内积尺度，抑制 Loss Spike。',
          trap: '常见失误：把 Post-Norm 与 Pre-Norm 的梯度流向说反，或混淆 QK-Norm 与 LayerNorm 位置。',
        },
      ],
    },

    /* ========================================================================
       03. rope-1d
       ======================================================================== */
    {
      id: 'arena-03',
      no: 3,
      slug: 'rope-1d',
      title: '旋转位置编码（RoPE）实现与相对位置不变性验证',
      subtitle: 'Rotary Position Embedding (Half-Split / Llama-Style) & Relative Shift Invariance',
      difficulty: 'medium',
      tier: 'free',
      tracks: ['interview', 'learn', 'prep'],
      companies: ['Meta', 'DeepSeek', '字节 Seed', '月之暗面'],
      frequency: 5,
      estMins: 20,
      relatedRoutes: [
        { label: '大厂面经 · RoPE 与长窗外推', href: '#/interviews?qid=iv-03' },
        { label: '长上下文与外推机制', href: '#/tech/long-context' },
        { label: 'DeepSeek MLA 解耦 RoPE', href: '#/deep/mla' },
        { label: '模型结构 · Llama-3.1 405B', href: '#/kb/llama-3-1-405b' },
        { label: '研发故事 · 词表、长窗口与开放权重', href: '#/story/6-04' },
      ],
      problemDesc:
        '旋转位置编码（Rotary Position Embedding, RoPE）通过在复平面上对 Query 和 Key 施加与绝对位置成比例的二维正交旋转，使内积结果天然仅依赖相对位置差 (n - m)。请按照 LLaMA / HuggingFace 标准的半切分（Half-Split）配对方式实现频率表预计算与旋转应用函数，并支持增量解码/序列拼接场景下的任意 position_ids。',
      formulas: [
        'θ_i = base^{−2i / d},   i ∈ {0, 1, ..., d/2 − 1}',
        'RoPE(x, m) = [x_1 ⊙ cos(m θ) − x_2 ⊙ sin(m θ) ;  x_1 ⊙ sin(m θ) + x_2 ⊙ cos(m θ)]',
        '⟨RoPE(q, m), RoPE(k, n)⟩ = ⟨RoPE(q, m + Δ), RoPE(k, n + Δ)⟩   ∀ Δ ∈ ℤ',
      ],
      tensorContract: [
        { name: 'seq_len, head_dim', shape: 'int, int (偶数)', desc: '最大缓存长度与单头维度 D' },
        { name: 'precompute_rope_freqs 返回', shape: '(cos, sin)', desc: '各为 (seq_len, head_dim // 2) 的 float32 张量' },
        { name: 'x', shape: '(B, H, T, D)', desc: '待旋转的 Q 或 K 张量，前一半 x[..., :D//2] 与后一半 x[..., D//2:] 配对' },
        { name: 'position_ids', shape: '(B, T) | (T,) | None', desc: '可选绝对位置索引；为 None 时默认取 [0, 1, ..., T-1]' },
      ],
      constraints: [
        '必须使用半切分（Half-Split）配对：[x_1, x_2] -> [x_1*cos - x_2*sin, x_1*sin + x_2*cos]，确保与 LLaMA/Qwen/DeepSeek 权重一致。',
        '旋转变换必须严格正交保模长：||RoPE(x, m)||_2 == ||x||_2。',
        '当传入 position_ids（形状 (B, T) 或 (T,)）时，需正确按索引抽取对应位置的 cos/sin 并广播至所有注意力头。',
        '大 base（如 1e6 用于长上下文扩展）下频率表须以 float32/float64 精确计算，不得出现精度截断。',
      ],
      starterCode: `import torch

def precompute_rope_freqs(
    seq_len: int,
    head_dim: int,
    base: float = 10000.0,
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    预计算 RoPE 余弦/正弦表
    返回:
        cos: (seq_len, head_dim // 2)
        sin: (seq_len, head_dim // 2)
    """
    raise NotImplementedError

def apply_rope(
    x: torch.Tensor,
    cos: torch.Tensor,
    sin: torch.Tensor,
    position_ids: torch.Tensor | None = None,
) -> torch.Tensor:
    """
    对 x: (B, H, T, D) 施加 Half-Split 旋转位置编码
    cos, sin: (max_seq_len, D // 2)
    position_ids: 可选 (B, T) 或 (T,) 整型位置索引
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '频率表形状、零位恒等性与数值对齐',
          hidden: false,
          code: `cos, sin = precompute_rope_freqs(16, 8, base=10000.0)
assert_shape(cos, (16, 4), "cos")
assert_shape(sin, (16, 4), "sin")
assert_tensor_close(cos[0], torch.ones(4), atol=1e-6, label="cos_pos0")
assert_tensor_close(sin[0], torch.zeros(4), atol=1e-6, label="sin_pos0")
torch.manual_seed(5)
x = torch.randn(2, 3, 1, 8)
y = apply_rope(x, cos, sin)
err = assert_tensor_close(y, x, atol=1e-6, label="pos0_identity")
_case_note = f"pos=0 恒等旋转验证通过，max_abs_err = {err:.2e}"`,
        },
        {
          name: '旋转变换正交保模长校验',
          hidden: false,
          code: `torch.manual_seed(13)
B, H, T, D = 2, 4, 10, 16
cos, sin = precompute_rope_freqs(32, D, base=10000.0)
x = torch.randn(B, H, T, D)
y = apply_rope(x, cos, sin)
assert_shape(y, (B, H, T, D), "apply_rope")
norm_x = x.pow(2).sum(dim=-1).sqrt()
norm_y = y.pow(2).sum(dim=-1).sqrt()
err = assert_tensor_close(norm_y, norm_x, atol=1e-5, label="l2_norm")
_case_note = f"旋转严格保 L2 模长，max_abs_err = {err:.2e}"`,
        },
        {
          name: '核心不变量：任意平移下的相对位置不变性',
          hidden: false,
          code: `torch.manual_seed(21)
B, H, D = 2, 4, 32
cos, sin = precompute_rope_freqs(64, D, base=10000.0)
q = torch.randn(B, H, 1, D)
k = torch.randn(B, H, 1, D)
m, n, delta = 7, 2, 19
q_m = apply_rope(q, cos, sin, position_ids=torch.tensor([m]))
k_n = apply_rope(k, cos, sin, position_ids=torch.tensor([n]))
q_md = apply_rope(q, cos, sin, position_ids=torch.tensor([m + delta]))
k_nd = apply_rope(k, cos, sin, position_ids=torch.tensor([n + delta]))
dot_1 = (q_m * k_n).sum(dim=-1)
dot_2 = (q_md * k_nd).sum(dim=-1)
err = assert_tensor_close(dot_1, dot_2, atol=1e-5, label="relative_invariance")
_case_note = f"平移 Δ={delta} 后内积严格不变，max_abs_err = {err:.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '频率向量 inv_freq = 1.0 / (base ** (torch.arange(0, head_dim, 2, dtype=torch.float32) / head_dim))，外积 torch.outer(positions, inv_freq) 即得角度矩阵 (seq_len, head_dim // 2)。',
        '处理 position_ids 时区分三种形状：None 取 cos[:T] 扩维到 (1, 1, T, D//2)；1D (T,) 取 cos[position_ids] 扩维到 (1, 1, T, D//2)；2D (B, T) 取 cos[position_ids] 扩维到 (B, 1, T, D//2)。',
        '半切分旋转写法：x1 = x[..., :half]，x2 = x[..., half:]，返回 torch.cat([x1 * cos_t - x2 * sin_t, x1 * sin_t + x2 * cos_t], dim=-1)。',
      ],
      referenceSolution: `import torch

def precompute_rope_freqs(
    seq_len: int,
    head_dim: int,
    base: float = 10000.0,
) -> tuple[torch.Tensor, torch.Tensor]:
    idx = torch.arange(0, head_dim, 2, dtype=torch.float32)
    inv_freq = 1.0 / (base ** (idx / head_dim))
    positions = torch.arange(seq_len, dtype=torch.float32)
    angles = torch.outer(positions, inv_freq)
    return torch.cos(angles), torch.sin(angles)

def apply_rope(
    x: torch.Tensor,
    cos: torch.Tensor,
    sin: torch.Tensor,
    position_ids: torch.Tensor | None = None,
) -> torch.Tensor:
    t = x.shape[-2]
    half = x.shape[-1] // 2

    if position_ids is None:
        cos_t = cos[:t].unsqueeze(0).unsqueeze(0)
        sin_t = sin[:t].unsqueeze(0).unsqueeze(0)
    elif position_ids.ndim == 1:
        idx = position_ids.long()
        cos_t = cos[idx].unsqueeze(0).unsqueeze(0)
        sin_t = sin[idx].unsqueeze(0).unsqueeze(0)
    else:
        idx = position_ids.long()
        cos_t = cos[idx].unsqueeze(1)
        sin_t = sin[idx].unsqueeze(1)

    cos_t = cos_t.to(x.dtype)
    sin_t = sin_t.to(x.dtype)

    x1 = x[..., :half]
    x2 = x[..., half:]
    out1 = x1 * cos_t - x2 * sin_t
    out2 = x1 * sin_t + x2 * cos_t
    return torch.cat([out1, out2], dim=-1)
`,
      complexityNote:
        'RoPE 时间复杂度 O(B·H·T·D)，无额外可训练参数，仅需预缓存 (max_seq_len, D/2) 的 cos/sin 表（128K×64 FP32 仅占 32 MB）。因其逐元素独立且为 Memory-Bound 操作，生产推理框架通常将 RoPE 与 QKV 投影或 KV Cache 写入融合为单一 Kernel。',
      kernelDiffs: [
        {
          tag: 'Fused RoPE + KV Cache Write',
          title: '旋转位置编码与 Paged KV Cache 写入融合成单一就地 Kernel',
          teaching: '教学版把 x 切成 x1/x2、相乘再 torch.cat 生成全新张量，导致 Q/K 各自额外触发一次完整 HBM 读写。',
          production: 'vLLM / FlashInfer 将 Q/K 旋转与 PagedAttention slot 写入融合：线程读入一对 (x_1, x_2) 与对应 (cos, sin) 到寄存器，完成就地旋转后直接把 K 写入物理 KV 块槽位。',
          gain: '消除 100% RoPE 额外 HBM 拷贝 · Decode 尾延迟降 10–15%',
        },
        {
          tag: '片上实时三角与合并访存',
          title: '按 Head 线程块映射 + 合并读取预计算 cos/sin 表或硬件 __sincosf',
          teaching: '教学版索引 cos[position_ids] 后广播扩维，Eager 模式下会生成多个中间视图与临时张量。',
          production: '工业 CUDA / Triton Kernel 在单线程块内由全部注意力头共享加载同一位置 token 的 cos/sin 到 Shared Memory，或对超长上下文用硬件 SFU 指令 __sincosf 实时计算，避免 1M 窗口下的巨型查表。',
          gain: '共享内存复用率 H× · 支持 1M+ 无表上限',
        },
        {
          tag: 'Varlen Packed 变长索引',
          title: '零 Padding 连续拼接序列（cu_seqlens）下的无分支位置映射',
          teaching: '教学版假设规则 4D 张量 (B, H, T, D)，在长短句混批时必须补齐大量无效 Padding。',
          production: 'FlashAttention Varlen / Megatron Packed 训练将整个批次压平为 (total_tokens, H, D) 并传入 1D positions 数组，RoPE 内核按扁平 token 索引直接原地旋转，完全消除 Padding 算力浪费。',
          gain: '长短混批吞吐提升 1.4–2.2×',
        },
      ],
      followups: [
        {
          round: '一面 · 编码布局',
          q: '原论文的相邻交错配对（x_{2i}, x_{2i+1}）与 HuggingFace/LLaMA 的半切分（x_i, x_{i+d/2}）数学上等价吗？能否混用权重？',
          a: '二者在纯旋转数学性质上完全同构，仅相差一个固定的通道置换矩阵 P；但一旦模型完成预训练，W_Q 和 W_K 的列通道已经绑定了训练时的配对顺序，推理时若切换配对方式却不重排 W_Q/W_K 权重行，会导致注意力完全错乱。',
          trap: '常见失误：认为两种写法“等价所以推理时可以随便互换”。',
        },
        {
          round: '二面 · 长上下文外推',
          q: '为什么扩展上下文长度时普遍把 base 从 10000 调大到 500000 甚至 1000000（ABF / NTK-Aware），而不是简单把位置除以缩放因子（线性 PI）？',
          a: '线性位置插值（PI）等比例压缩所有频率维度，会破坏高频分量对相邻局部词距的精细分辨能力；增大 base（或 YaRN 按频段分治）在保留高频局部旋转速度的同时拉长低频波长，避免低频分量在超长窗口下发生未见过的相位越界。',
          trap: '常见失误：把高频通道与低频通道的物理含义说反（i 越小频率越高、管局部；i 越大频率越低、管远距）。',
        },
        {
          round: '三面 · 架构冲突',
          q: '为什么 DeepSeek MLA 必须设计“解耦 RoPE（Decoupled RoPE）”而不能把标准 RoPE 直接套在压缩后的潜向量上？',
          a: '因为矩阵吸收要求在解码时把上投影 W^{UK} 直接左乘吸收进 W^{UQ}，即 (q^T W^{UQ}) (W^{UK})^T c^{KV}；若中间夹入与位置相关的旋转矩阵 R_m^T R_n，矩阵乘法不可交换导致 W^{UQ} 与 W^{UK} 无法离线合并。因此 MLA 将通道拆分为无位置编码的压缩分支与独立的短维 RoPE 分支。',
          trap: '常见失误：无法从矩阵乘法结合律角度说明 R_{n-m} 阻断吸收的代数原因。',
        },
      ],
    },

    /* ========================================================================
       04. gqa-kv-cache
       ======================================================================== */
    {
      id: 'arena-04',
      no: 4,
      slug: 'gqa-kv-cache',
      title: '分组查询注意力（GQA）与增量 KV Cache 推理步进',
      subtitle: 'Grouped-Query Attention & Incremental KV Cache Prefill/Decode Equivalence',
      difficulty: 'medium',
      tier: 'free',
      tracks: ['interview', 'prep', 'learn'],
      companies: ['字节 Seed', '阿里通义', '腾讯混元', 'vLLM / SGLang'],
      frequency: 5,
      estMins: 20,
      relatedRoutes: [
        { label: '大厂面经 · MHA/GQA/MLA 显存账', href: '#/interviews?qid=iv-04' },
        { label: 'GQA 架构解析', href: '#/tech/gqa' },
        { label: 'KV Cache 推理系统专题', href: '#/deep/kv-serving' },
        { label: '模型结构 · Llama-2 70B', href: '#/kb/llama-2-70b' },
        { label: '研发故事 · Llama 能力边界演进', href: '#/story/4-05' },
      ],
      problemDesc:
        '分组查询注意力（Grouped-Query Attention, GQA）将 H_q 个查询头均匀划分为 H_kv 组，每组共享 1 组 Key/Value 头，在几乎不损失精度的前提下将 KV Cache 显存占用与解码期带宽需求压缩 H_q / H_kv 倍。请实现支持 kv_cache 增量拼接与返回的 gqa_forward_with_cache，保证“全量一次性 Prefill”与“分块 Prefill + 逐 Token Decode”输出严格一致。',
      formulas: [
        'K_{full} = Concat(K_{past}, K_{new}) ∈ ℝ^{B × H_{kv} × (T_{past} + T_{new}) × d}',
        'g = H_q / H_{kv}   ;   K_{exp} = RepeatInterleave(K_{full}, g, dim=1) ∈ ℝ^{B × H_q × T_{total} × d}',
        'M_{causal}[i, j] = 0  (j ≤ T_{past} + i),   −∞  (j > T_{past} + i)',
      ],
      tensorContract: [
        { name: 'q', shape: '(B, H_q, T_new, D)', desc: '当前步输入查询张量，满足 H_q % H_kv == 0' },
        { name: 'k, v', shape: '(B, H_kv, T_new, D)', desc: '当前步新产生的压缩头键/值张量' },
        { name: 'kv_cache', shape: '(k_past, v_past) | None', desc: '历史缓存，各为 (B, H_kv, T_past, D)' },
        { name: 'return', shape: '(out, (k_full, v_full))', desc: 'out: (B, H_q, T_new, D)，更新后缓存仍保持 H_kv 头' },
      ],
      constraints: [
        '返回的 (k_full, v_full) 必须保留压缩后的 H_kv 头数，严禁将展开至 H_q 后的副本存入缓存。',
        '当 H_kv == 1 时自然退化为 MQA，当 H_kv == H_q 时自然退化为标准 MHA。',
        '当 is_causal=True 且存在历史缓存 T_past > 0 时，当前步第 i 个 query 可关注所有 T_past 历史键以及当前步中 j <= i 的新键（即 j <= T_past + i）。',
        '分段 Prefill（Chunked Prefill）与逐 Token Decode 的最终拼接输出必须与全量一次前向误差 < 1e-5。',
      ],
      starterCode: `import math
import torch

def gqa_forward_with_cache(
    q: torch.Tensor,
    k: torch.Tensor,
    v: torch.Tensor,
    kv_cache: tuple[torch.Tensor, torch.Tensor] | None = None,
    is_causal: bool = True,
) -> tuple[torch.Tensor, tuple[torch.Tensor, torch.Tensor]]:
    """
    分组查询注意力与增量 KV Cache 更新
    参数:
        q: (B, H_q, T_new, D)
        k, v: (B, H_kv, T_new, D)
        kv_cache: 可选 (k_past, v_past)，各为 (B, H_kv, T_past, D)
        is_causal: 是否启用因果掩码
    返回:
        out: (B, H_q, T_new, D)
        new_cache: (k_full, v_full)，保持 H_kv 头数 (B, H_kv, T_past + T_new, D)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: 'Prefill 阶段 GQA 输出与压缩头缓存形状校验',
          hidden: false,
          code: `torch.manual_seed(10)
B, Hq, Hkv, T, D = 2, 8, 2, 6, 16
q = torch.randn(B, Hq, T, D)
k = torch.randn(B, Hkv, T, D)
v = torch.randn(B, Hkv, T, D)
out, (kc, vc) = gqa_forward_with_cache(q, k, v, kv_cache=None, is_causal=True)
assert_shape(out, (B, Hq, T, D), "gqa_out")
assert_shape(kc, (B, Hkv, T, D), "k_cache")
assert_shape(vc, (B, Hkv, T, D), "v_cache")
k_exp = k.repeat_interleave(Hq // Hkv, dim=1)
v_exp = v.repeat_interleave(Hq // Hkv, dim=1)
ref = F.scaled_dot_product_attention(q, k_exp, v_exp, is_causal=True)
err = assert_tensor_close(out, ref, atol=1e-5, label="gqa_prefill")
_case_note = f"Prefill 输出与压缩缓存校验通过，max_abs_err = {err:.2e}"`,
        },
        {
          name: '核心等价性：全量前向 === Prefill + 逐 Token Decode',
          hidden: false,
          code: `torch.manual_seed(20)
B, Hq, Hkv, T, D = 2, 6, 2, 8, 16
q = torch.randn(B, Hq, T, D)
k = torch.randn(B, Hkv, T, D)
v = torch.randn(B, Hkv, T, D)
full_out, _ = gqa_forward_with_cache(q, k, v, kv_cache=None, is_causal=True)
# 步进：前 5 token Prefill + 后 3 token 逐一 Decode
out_pre, cache = gqa_forward_with_cache(q[:, :, :5, :], k[:, :, :5, :], v[:, :, :5, :], None, True)
outs = [out_pre]
for step in range(5, T):
    o_step, cache = gqa_forward_with_cache(
        q[:, :, step:step+1, :], k[:, :, step:step+1, :], v[:, :, step:step+1, :], cache, True
    )
    outs.append(o_step)
assert_shape(cache[0], (B, Hkv, T, D), "final_k_cache")
inc_out = torch.cat(outs, dim=2)
err = assert_tensor_close(inc_out, full_out, atol=1e-5, label="incremental_vs_full")
_case_note = f"增量 Decode 与全量前向严格等价，max_abs_err = {err:.2e}"`,
        },
        {
          name: 'MQA 退化（H_kv=1）与 MHA 退化（H_kv=H_q）',
          hidden: false,
          code: `torch.manual_seed(30)
B, T, D = 1, 5, 12
for Hq, Hkv in [(4, 1), (4, 4)]:
    q = torch.randn(B, Hq, T, D)
    k = torch.randn(B, Hkv, T, D)
    v = torch.randn(B, Hkv, T, D)
    out, (kc, vc) = gqa_forward_with_cache(q, k, v, None, True)
    assert_shape(kc, (B, Hkv, T, D), f"k_cache_{Hkv}")
    ref = F.scaled_dot_product_attention(
        q, k.repeat_interleave(Hq // Hkv, dim=1), v.repeat_interleave(Hq // Hkv, dim=1), is_causal=True
    )
    assert_tensor_close(out, ref, atol=1e-5, label=f"gqa_{Hq}_{Hkv}")
_case_note = "MQA (H_kv=1) 与 MHA (H_kv=H_q) 两种边界模式均精确匹配"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '先处理缓存拼接：若 kv_cache 非空，令 k_full = torch.cat([kv_cache[0], k], dim=2)，v_full 同理；务必将未展开的 (k_full, v_full) 作为 new_cache 返回。',
        '头组广播可用 k_exp = k_full.repeat_interleave(group_size, dim=1)，或者更省内存地将 Q 视图重塑为 (B, H_kv, group_size, T_new, D) 后与 (B, H_kv, 1, T_total, D) 直接广播相乘。',
        '因果掩码的列阈值必须是 T_past + i（即 T_total - T_new + i），不可误写为 j > i，否则单步 Decode（T_new=1）时 i=0 会把全部历史 token 错误屏蔽。',
      ],
      referenceSolution: `import math
import torch

def gqa_forward_with_cache(
    q: torch.Tensor,
    k: torch.Tensor,
    v: torch.Tensor,
    kv_cache: tuple[torch.Tensor, torch.Tensor] | None = None,
    is_causal: bool = True,
) -> tuple[torch.Tensor, tuple[torch.Tensor, torch.Tensor]]:
    b, h_q, t_new, d = q.shape
    h_kv = k.shape[1]
    assert h_q % h_kv == 0, f"H_q ({h_q}) 必须能被 H_kv ({h_kv}) 整除"
    group_size = h_q // h_kv

    if kv_cache is not None:
        k_past, v_past = kv_cache
        k_full = torch.cat([k_past, k], dim=2)
        v_full = torch.cat([v_past, v], dim=2)
    else:
        k_full, v_full = k, v

    t_total = k_full.shape[2]
    t_past = t_total - t_new

    # 零显存拷贝分组广播视图: (B, H_kv, group_size, T_new, D)
    q_g = q.reshape(b, h_kv, group_size, t_new, d)
    k_g = k_full.unsqueeze(2)  # (B, H_kv, 1, T_total, D)
    v_g = v_full.unsqueeze(2)

    scores = torch.matmul(q_g, k_g.transpose(-2, -1)) / math.sqrt(d)

    if is_causal and t_new > 1:
        qi = torch.arange(t_new, device=q.device).unsqueeze(1)
        kj = torch.arange(t_total, device=q.device).unsqueeze(0)
        causal_mask = kj > (t_past + qi)
        scores = scores.masked_fill(causal_mask, float("-inf"))

    row_max = scores.max(dim=-1, keepdim=True).values
    exp_s = torch.exp(scores - row_max)
    attn = exp_s / exp_s.sum(dim=-1, keepdim=True)

    out_g = torch.matmul(attn, v_g)
    out = out_g.reshape(b, h_q, t_new, d)
    return out, (k_full, v_full)
`,
      complexityNote:
        '以 Llama-3 70B（L=80, H_q=64, H_kv=8, d=128, BF16）为例，单 Token KV Cache 仅占 2×80×8×128×2 = 320 KiB，相比 MHA（2.50 MiB/token）压缩 8 倍。Decode 阶段将 Q 重塑为 5D 分组视图而非 repeat_interleave 拷贝，可避免额外 HBM 写放大，并将单组 KV 的计算强度提升 g 倍。',
      kernelDiffs: [
        {
          tag: '组内 Query 打包入 MMA',
          title: '将 group_size 个 Q 头折叠进 Tensor Core M 维，单次加载共享 KV',
          teaching: '教学版把 Q 重塑为 5D 张量或调用 repeat_interleave，Decode (T_q=1) 时本质仍是向量-矩阵乘（GEMV），Tensor Core 严重空转。',
          production: 'FlashInfer / FlashDecoding 将同组 g = H_q / H_kv（如 g=8）个 Query 头打包进 Tensor Core 的 M 维（16×8×16 MMA），每个 KV 块从 HBM 仅加载一次到 SRAM 即并行服务整组 Q 头。',
          gain: 'Decode 算术强度提升 g 倍 · KV 带宽零拷贝放大',
        },
        {
          tag: 'Paged 原位槽位写入',
          title: '固定页表原位槽位写入替代 O(T²) torch.cat 历史重拷贝',
          teaching: '教学版每 Decode 一步调用 torch.cat([k_past, k], dim=2)，触发 O(T) 显存重分配与整段历史搬运，T 步累计 O(T²) 访存。',
          production: '生产引擎预先分配全局物理 KV 块池，每步仅将新 token 的 K/V 原位写入 slot_mapping[t] 对应槽位，零内存重分配与零历史复制。',
          gain: '缓存更新复杂度 O(T) → O(1) · 消除显存碎片',
        },
        {
          tag: 'FlashDecoding Split-KV',
          title: '长上下文 Decode 沿 KV 序列维切分并行 + 最终 LSE 归约',
          teaching: '教学版单核按 (B, H) 遍历全部 T_total 历史键，小 Batch 超长序列时仅占用少量 SM，GPU 利用率极低。',
          production: 'FlashDecoding 将长 KV 切分为多个 Split-KV 段分派到全卡 SM 并行计算局部 (O_s, lse_s)，末尾用极轻量 Combine Kernel 按 log-sum-exp 无损合并。',
          gain: 'Batch=1 长窗 32K–128K Decode 提速 4–8×',
        },
      ],
      followups: [
        {
          round: '一面 · 内存拷贝陷阱',
          q: '直接调用 k.repeat_interleave(group_size, dim=1) 与重塑为 5D 视图广播在推理时有什么本质区别？',
          a: 'repeat_interleave 会在 HBM 中真实分配并写出 g 倍大小的连续 K/V 张量副本，抵消了 GQA 节省的显存带宽收益；而在底层 Kernel（如 FlashDecoding / PagedAttention）中采用分组索引或 5D 广播，每个 KV 块只需从 HBM 读入片上 SRAM 一次，同时服务组内 g 个 Query 头。',
          trap: '常见失误：认为 PyTorch 的 repeat_interleave 是零拷贝视图（其实 expand 才是视图，repeat_interleave 必然触发实体拷贝）。',
        },
        {
          round: '二面 · 张量并行边界',
          q: '如果一个模型只有 H_kv = 4 个 KV 头，却要在 TP = 8（8 张 GPU）上做张量并行推理，KV 头怎么切分？',
          a: '无法将 4 个头均分到 8 张卡，此时需要把每个 KV 头在相邻两张卡上各复制一份（Replication Factor = TP / H_kv = 2），而 64 个 Query 头仍均匀切分为每卡 8 头，保证每卡本地拥有完整的对应 KV 副本而无需跨卡搬运 KV Cache。',
          trap: '常见失误：说“把 head_dim 切一半”，切 head_dim 会导致每步点积都要多一次 All-Reduce 通信。',
        },
        {
          round: '三面 · 缓存碎片',
          q: '实际生产推理中为什么不能像本题一样每步用 torch.cat 动态拼接 kv_cache？',
          a: '每步 cat 都会重新申请更大显存并复制全部历史 KV，复杂度退化为 O(T^2) 显存拷贝且引发严重碎片化。vLLM 的 PagedAttention 将物理显存按固定 Block Size（如 16 tokens）分页预分配，通过逻辑页表映射写入，完全消除重分配与内部碎片。',
          trap: '常见失误：只说“cat 慢”，未指出其 O(T^2) 复制成本与 PagedAttention 页表映射方案。',
        },
      ],
    },

    /* ========================================================================
       05. mla-absorb
       ======================================================================== */
    {
      id: 'arena-05',
      no: 5,
      slug: 'mla-absorb',
      title: 'DeepSeek-V3 多头潜在注意力（MLA）：解耦 RoPE 与矩阵吸收',
      subtitle: 'Multi-Head Latent Attention: Decoupled RoPE & KV-Projection Matrix Absorption',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'learn'],
      companies: ['DeepSeek', '字节 Seed', '阿里通义', '腾讯混元'],
      frequency: 5,
      estMins: 30,
      relatedRoutes: [
        { label: '大厂面经 · MLA 解耦与矩阵吸收', href: '#/interviews?qid=iv-04' },
        { label: 'MLA 五层推导与实现', href: '#/deep/mla' },
        { label: 'MLA 技术词条', href: '#/tech/mla' },
        { label: '模型结构 · DeepSeek-V3', href: '#/kb/deepseek-v3' },
        { label: '研发故事 · 在成本结构上叠能力', href: '#/story/5-05' },
      ],
      problemDesc:
        'DeepSeek-V2 / V3 提出的 Multi-Head Latent Attention（MLA）将所有历史 Key/Value 压缩为低维共享潜向量 c_kv ∈ ℝ^{d_c} 与单头共享的旋转键 k_rope ∈ ℝ^{d_rope}。推理解码时，若将 c_kv 显式展开为全部 H 个头的 K/V 会重新触发 HBM 读写爆炸；借助矩阵吸收（Matrix Absorption），可将各头键上投影 W^{UK} 吸收进查询侧 q_nope，直接在压缩潜空间 d_c 中完成注意力打分与加权汇聚，最后再经 W^{UV} 投回各头值空间。请实现矩阵吸收版 MLA 前向函数，并确保与显式展开（Naive Expand）数学严格等价。',
      formulas: [
        'q̃_{i}^C = q_{i}^C W_i^{UK} ∈ ℝ^{d_c}   ;   s_{m,n,i} = (q̃_{m,i}^C (c_n^{KV})^T + q_{m,i}^R (k_n^R)^T) / √(d_{nope} + d_{rope})',
        'α_{m,n,i} = softmax_n(s_{m,n,i} + M_{m,n})   ;   u_{m,i} = Σ_n α_{m,n,i} c_n^{KV} ∈ ℝ^{d_c}',
        'o_{m,i} = u_{m,i} (W_i^{UV})^T ∈ ℝ^{d_v}',
      ],
      tensorContract: [
        { name: 'q_nope', shape: '(B, H, T_q, d_nope)', desc: '无位置编码的查询内容分支' },
        { name: 'q_rope', shape: '(B, H, T_q, d_rope)', desc: '已施加 RoPE 的解耦位置查询分支' },
        { name: 'c_kv', shape: '(B, T_k, d_c)', desc: '全头共享的 KV 潜在压缩缓存（不展开）' },
        { name: 'k_rope', shape: '(B, 1, T_k, d_rope)', desc: '已施加 RoPE 的全头共享位置键缓存' },
        { name: 'w_uk', shape: '(H, d_nope, d_c)', desc: '各头键上投影权重（显式展开对应 k_nope[h] = c_kv @ w_uk[h]^T）' },
        { name: 'w_uv', shape: '(H, d_v, d_c)', desc: '各头值上投影权重（显式展开对应 v[h] = c_kv @ w_uv[h]^T）' },
        { name: 'return', shape: '(B, H, T_q, d_v)', desc: '吸收态 MLA 多头输出张量' },
      ],
      constraints: [
        '禁止先将 c_kv 沿全序列 T_k 显式展开为 (B, H, T_k, d_nope) 或 (B, H, T_k, d_v)，必须通过矩阵吸收在 d_c 潜空间完成注意力计算。',
        '缩放因子必须为 1 / sqrt(d_nope + d_rope)，而非仅 sqrt(d_nope) 或 sqrt(d_c)。',
        'k_rope 形状为 (B, 1, T_k, d_rope)，需自动广播至全部 H 个注意力头。',
        '当 is_causal=True 时支持右下对齐因果掩码（兼容 T_q=1 单步 Decode 与 T_q>1 Prefill）。',
      ],
      starterCode: `import math
import torch

def mla_absorbed_attention(
    q_nope: torch.Tensor,
    q_rope: torch.Tensor,
    c_kv: torch.Tensor,
    k_rope: torch.Tensor,
    w_uk: torch.Tensor,
    w_uv: torch.Tensor,
    is_causal: bool = True,
) -> torch.Tensor:
    """
    DeepSeek-V3 MLA 矩阵吸收态前向计算（不物化展开态 K_nope 与 V）
    参数:
        q_nope: (B, H, T_q, d_nope)
        q_rope: (B, H, T_q, d_rope)
        c_kv:   (B, T_k, d_c)
        k_rope: (B, 1, T_k, d_rope)
        w_uk:   (H, d_nope, d_c)
        w_uv:   (H, d_v, d_c)
        is_causal: 是否启用右下对齐因果掩码
    返回:
        out: (B, H, T_q, d_v)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '矩阵吸收态与显式展开（Naive Expand）严格等价',
          hidden: false,
          code: `torch.manual_seed(7)
B, H, T, d_nope, d_rope, d_c, d_v = 2, 4, 8, 12, 6, 10, 14
q_nope = torch.randn(B, H, T, d_nope)
q_rope = torch.randn(B, H, T, d_rope)
c_kv = torch.randn(B, T, d_c)
k_rope = torch.randn(B, 1, T, d_rope)
w_uk = torch.randn(H, d_nope, d_c) * 0.2
w_uv = torch.randn(H, d_v, d_c) * 0.2
out = mla_absorbed_attention(q_nope, q_rope, c_kv, k_rope, w_uk, w_uv, is_causal=True)
assert_shape(out, (B, H, T, d_v), "mla_out")
# 显式展开参考实现
k_nope_exp = torch.einsum("btc,hnc->bhtn", c_kv, w_uk)
v_exp = torch.einsum("btc,hvc->bhtv", c_kv, w_uv)
q_cat = torch.cat([q_nope, q_rope], dim=-1)
k_cat = torch.cat([k_nope_exp, k_rope.expand(B, H, T, d_rope)], dim=-1)
ref = F.scaled_dot_product_attention(q_cat, k_cat, v_exp, is_causal=True)
err = assert_tensor_close(out, ref, atol=1e-5, label="mla_vs_naive")
_case_note = f"矩阵吸收与显式拼接展开严格等价，max_abs_err = {err:.2e}"`,
        },
        {
          name: 'Decode 单步增量场景（T_q=1, T_k=16）吸收等价性',
          hidden: false,
          code: `torch.manual_seed(17)
B, H, Tq, Tk, d_nope, d_rope, d_c, d_v = 2, 8, 1, 16, 16, 8, 12, 16
q_nope = torch.randn(B, H, Tq, d_nope)
q_rope = torch.randn(B, H, Tq, d_rope)
c_kv = torch.randn(B, Tk, d_c)
k_rope = torch.randn(B, 1, Tk, d_rope)
w_uk = torch.randn(H, d_nope, d_c) * 0.15
w_uv = torch.randn(H, d_v, d_c) * 0.15
out = mla_absorbed_attention(q_nope, q_rope, c_kv, k_rope, w_uk, w_uv, is_causal=True)
assert_shape(out, (B, H, 1, d_v), "mla_decode_out")
k_nope_exp = torch.einsum("btc,hnc->bhtn", c_kv, w_uk)
v_exp = torch.einsum("btc,hvc->bhtv", c_kv, w_uv)
q_cat = torch.cat([q_nope, q_rope], dim=-1)
k_cat = torch.cat([k_nope_exp, k_rope.expand(B, H, Tk, d_rope)], dim=-1)
q_idx = torch.arange(Tq, device=q_nope.device)[:, None]
k_idx = torch.arange(Tk, device=q_nope.device)[None, :]
causal_mask = k_idx <= q_idx + (Tk - Tq)
ref = F.scaled_dot_product_attention(q_cat, k_cat, v_exp, attn_mask=causal_mask, is_causal=False)
err = assert_tensor_close(out, ref, atol=1e-5, label="mla_decode")
_case_note = f"单步 Decode 吸收等价校验通过，max_abs_err = {err:.2e}"`,
        },
        {
          name: '解耦 RoPE 分支贡献与 1/sqrt(d_nope + d_rope) 缩放验证',
          hidden: false,
          code: `torch.manual_seed(27)
B, H, T, d_nope, d_rope, d_c, d_v = 1, 3, 6, 8, 8, 6, 8
q_nope = torch.randn(B, H, T, d_nope)
q_rope = torch.randn(B, H, T, d_rope) * 2.0
c_kv = torch.randn(B, T, d_c)
k_rope = torch.randn(B, 1, T, d_rope) * 2.0
w_uk = torch.randn(H, d_nope, d_c) * 0.3
w_uv = torch.randn(H, d_v, d_c) * 0.3
out_with = mla_absorbed_attention(q_nope, q_rope, c_kv, k_rope, w_uk, w_uv, True)
out_zero = mla_absorbed_attention(q_nope, torch.zeros_like(q_rope), c_kv, k_rope, w_uk, w_uv, True)
assert float(np.max(np.abs(out_with.numpy() - out_zero.numpy()))) > 1e-2, "解耦 RoPE 分支未生效"
k_nope_exp = torch.einsum("btc,hnc->bhtn", c_kv, w_uk)
v_exp = torch.einsum("btc,hvc->bhtv", c_kv, w_uv)
ref_zero = F.scaled_dot_product_attention(
    torch.cat([q_nope, torch.zeros_like(q_rope)], dim=-1),
    torch.cat([k_nope_exp, k_rope.expand(B, H, T, d_rope)], dim=-1),
    v_exp, is_causal=True,
)
err = assert_tensor_close(out_zero, ref_zero, atol=1e-5, label="scale_check")
_case_note = f"解耦 RoPE 与联合缩放因子校验通过，max_abs_err = {err:.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '关键代数恒等式：q_nope · (c_kv @ w_uk^T)^T = (q_nope @ w_uk) · c_kv^T。先计算 q_absorb = torch.einsum("bhqn,hnc->bhqc", q_nope, w_uk)，把键上投影吸收进查询端。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        'DeepSeek-V3 配置（H=128, d_nope=128, d_rope=64, d_c=512, 61 层 BF16）下，单 Token 仅缓存 c_kv(512) + k_rope(64) = 576 维，占 68.6 KiB（128K 序列仅 8.58 GiB），相比标准 MHA（3.81 MiB/token、128K 占 488 GiB）压缩 98.24%，甚至远小于 GQA-8（244.0 KiB/token）。Decode 期（T_q=1）吸收态直接把 128 个头的 KV 访存变成单头 MQA 级共享潜向量读取，算术强度提升近百倍。',
      kernelDiffs: [
        {
          tag: 'FlashMLA 潜空间吸收核',
          title: '576 维共享分页潜向量单次加载服务全部 128 个 Query 头',
          teaching: '教学版分 4 步调用 torch.einsum / matmul，在 HBM 中多次物化 q_absorb、score_nope、score_rope 与潜空间输出。',
          production: '工业 FlashMLA（Hopper WGMMA + TMA）将 c_kv(512) 与 k_rope(64) 紧凑打包为连续分页块，一次加载至片上 Shared Memory 即可并行服务全部 128 个 Q 头，并在寄存器内融合在线 Softmax 与潜空间聚合。',
          gain: 'H800 HBM 带宽利用率 > 90% · Decode 算力达 580+ TFLOPS',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · Prefill vs Decode 分流',
          q: '既然矩阵吸收如此节省显存带宽，为什么 DeepSeek-V3 在 Prefill 阶段往往反而不走吸收态，而是显式展开走 FlashAttention？',
          a: 'Prefill 期 T_q 很大且是 Compute-Bound：吸收态中查询与缓存内积维度从 d_nope(128) 涨到 d_c(512)，O(T^2 · d_c) 的计算量反而比显式展开 O(T^2 · (d_nope + d_rope)) 高出近 3 倍。因此生产引擎通常在 Prefill 走显式展开，Decode 走吸收态（FlashMLA）。',
          trap: '常见失误：误以为吸收态在所有阶段都比显式展开更快，忽视 Prefill 阶段 T_q·T_k·d_c 的二次 FLOPs 膨胀。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       06. flash-online-softmax
       ======================================================================== */
    {
      id: 'arena-06',
      no: 6,
      slug: 'flash-online-softmax',
      title: 'FlashAttention 分块在线 Softmax（Online Softmax Tiling）',
      subtitle: 'IO-Aware Tiled Attention with Safe Online Softmax Rescaling',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'prep', 'learn'],
      companies: ['NVIDIA', '字节 Seed', 'DeepSeek', '阿里通义'],
      frequency: 5,
      estMins: 30,
      forbidCalls: ['scaled_dot_product_attention'],
      relatedRoutes: [
        { label: '大厂面经 · FlashAttention 1/2/3', href: '#/interviews?qid=iv-05' },
        { label: 'KV Cache 深度专题', href: '#/deep/kv-serving' },
        { label: '推理系统与显存瓶颈', href: '#/tech/serving-systems' },
        { label: '模型结构 · Llama-3.1 405B', href: '#/kb/llama-3-1-405b' },
        { label: '研发故事 · 窗口拉长与账单变长', href: '#/story/3-05' },
      ],
      problemDesc:
        'FlashAttention 的核心突破在于通过分块（Tiling）与在线 Softmax 重缩放（Online Softmax Rescaling），无需物化完整的 (T_q, T_k) 注意力矩阵即可在单次遍历 K/V 块的过程中精确算出与标准注意力数学等价的结果。请实现分块版的 flash_attention_tiled：外层遍历 Q 块（大小 block_q），内层遍历 K/V 块（大小 block_kv），实时维护每个 Query 行的在线统计量 (m_i, l_i, acc_i)，并在因果模式下正确处理全掩码块与跨对角线半掩码块。',
      formulas: [
        'm_i^{new} = max(m_i, rowmax(S_{ij}))   ;   α = exp(m_i − m_i^{new})   ;   P_{ij} = exp(S_{ij} − m_i^{new})',
        'l_i^{new} = α · l_i + rowsum(P_{ij})   ;   O_i^{new} = α · O_i + P_{ij} V_j',
        'O_i^{final} = O_i / l_i',
      ],
      tensorContract: [
        { name: 'q', shape: '(B, H, T_q, D)', desc: '查询张量' },
        { name: 'k', shape: '(B, H, T_k, D)', desc: '键张量' },
        { name: 'v', shape: '(B, H, T_k, D_v)', desc: '值张量' },
        { name: 'block_q, block_kv', shape: 'int, int', desc: 'Q 与 K/V 分块尺寸（不要求整除 T_q / T_k）' },
        { name: 'is_causal', shape: 'bool', desc: '是否启用右下对齐因果掩码' },
        { name: 'return', shape: '(B, H, T_q, D_v)', desc: '精确等价于全局 SDPA 的分块输出' },
      ],
      constraints: [
        '必须按 block_q、block_kv 双层分块迭代计算，严禁构造全局 (T_q, T_k) 分数矩阵或调用 F.scaled_dot_product_attention。',
        '支持不可整除的尾部残块（如 T=13, block_q=4, block_kv=5）以及 block_q=1, block_kv=1 极限逐元素流式更新。',
        '必须安全防护因果掩码全被屏蔽块导致的 (-inf) - (-inf) = NaN 陷阱。',
        '与标准全局 SDPA 的最大绝对误差必须小于 1e-5。',
      ],
      starterCode: `import math
import torch

def flash_attention_tiled(
    q: torch.Tensor,
    k: torch.Tensor,
    v: torch.Tensor,
    block_q: int = 4,
    block_kv: int = 4,
    is_causal: bool = True,
) -> torch.Tensor:
    """
    FlashAttention 分块在线 Softmax 精确前向实现
    参数:
        q: (B, H, T_q, D)
        k: (B, H, T_k, D)
        v: (B, H, T_k, D_v)
        block_q: Q 块大小
        block_kv: K/V 块大小
        is_causal: 是否施加右下对齐因果掩码
    返回:
        out: (B, H, T_q, D_v)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '标准分块（4×4）与全局 SDPA 严格等价',
          hidden: false,
          code: `torch.manual_seed(61)
B, H, T, D = 2, 3, 12, 16
q = torch.randn(B, H, T, D)
k = torch.randn(B, H, T, D)
v = torch.randn(B, H, T, D)
out = flash_attention_tiled(q, k, v, block_q=4, block_kv=4, is_causal=True)
assert_shape(out, (B, H, T, D), "flash_out")
ref = F.scaled_dot_product_attention(q, k, v, is_causal=True)
err = assert_tensor_close(out, ref, atol=1e-5, label="flash_4x4")
_case_note = f"4x4 分块与全局 SDPA 对齐，max_abs_err = {err:.2e}"`,
        },
        {
          name: '不可整除序列尾部残块切分（T=13, bq=4, bkv=5）',
          hidden: false,
          code: `torch.manual_seed(62)
B, H, T, D = 2, 2, 13, 16
q = torch.randn(B, H, T, D)
k = torch.randn(B, H, T, D)
v = torch.randn(B, H, T, D)
out = flash_attention_tiled(q, k, v, block_q=4, block_kv=5, is_causal=True)
ref = F.scaled_dot_product_attention(q, k, v, is_causal=True)
err = assert_tensor_close(out, ref, atol=1e-5, label="flash_unaligned")
_case_note = f"非整除残块切分通过，max_abs_err = {err:.2e}"`,
        },
        {
          name: '极限逐块流式（1×1）与大幅值跨度重缩放稳定校验',
          hidden: false,
          code: `torch.manual_seed(63)
B, H, T, D = 1, 2, 8, 8
q = torch.randn(B, H, T, D) * 15.0
k = torch.randn(B, H, T, D) * 15.0
v = torch.randn(B, H, T, D)
out = flash_attention_tiled(q, k, v, block_q=1, block_kv=1, is_causal=True)
ref = F.scaled_dot_product_attention(q, k, v, is_causal=True)
err = assert_tensor_close(out, ref, atol=1e-5, label="flash_1x1_large")
_case_note = f"1x1 极限分块大幅值重缩放无误差，max_abs_err = {err:.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '每个 Q 块 [q_start:q_end] 初始化运行统计量：m_i 全 -inf（形状 B,H,bq,1）、l_i 全 0（形状 B,H,bq,1）、acc 全 0（形状 B,H,bq,D_v），用 float32 累加。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        'FlashAttention 保持计算量 O(N^2·d) 不变，却将 HBM 读写复杂度从 O(N^2 + N·d) 降至 O(N^2·d^2 / M)（M 为片上 SRAM 容量），额外显存从 O(N^2) 降至 O(N)（反向传播仅存 logsumexp L_i 而重算 P_ij）。在因果掩码下直接跳过上三角全屏蔽块，有效算力再提速近 2 倍。',
      kernelDiffs: [
        {
          tag: 'TMA + WGMMA 异步流水',
          title: 'Warp Group 生产者/消费者解耦与片上双缓冲掩盖 HBM 延迟',
          teaching: '教学版在 Python 双层 for 循环中同步搬运每个 Q/K/V 瓦片，每块启动十余个 Eager 小核，无法隐藏访存延迟。',
          production: 'FlashAttention-3 在 Hopper 架构上将线程块拆分为 Producer（TMA 异步预取下一 K/V 块至 Shared Memory）与 Consumer（WGMMA 异步 Tensor Core 乘加 + 在线 Softmax 重叠执行）。',
          gain: 'H100 FP16 利用率推至 75%（740+ TFLOPS）',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · V1 到 V2 演进',
          q: 'FlashAttention-2 相比 V1 做了哪两项最关键的循环与归约改进？',
          a: '其一，交换外/内层循环（外层遍历 Q 块、内层遍历 KV 块），避免多线程块同时原子写回同一行 O_i；其二，取消内循环每步除以 l_new 再乘回 l_old 的冗余非矩阵运算，改为循环结束一次性除以 l_i，把非 Matmul FLOPs 降至最低。',
          trap: '常见失误：把循环顺序说反，或误以为 V2 改变了数学公式而非调度与延迟归一化。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       07. moe-topk-router
       ======================================================================== */
    {
      id: 'arena-07',
      no: 7,
      slug: 'moe-topk-router',
      title: 'Sparse MoE Top-K 路由、专家分发与负载均衡辅助损失',
      subtitle: 'Sparse Mixture-of-Experts Top-K Gating, Expert Dispatch & Load-Balancing Loss',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'learn', 'prep'],
      companies: ['DeepSeek', '阿里通义', 'Mistral', '字节 Seed'],
      frequency: 5,
      estMins: 25,
      relatedRoutes: [
        { label: '大厂面经 · Sparse MoE 与均衡偏置', href: '#/interviews?qid=iv-07' },
        { label: 'MoE 五层推导与实现', href: '#/deep/moe' },
        { label: '模型结构 · DeepSeek-V3', href: '#/kb/deepseek-v3' },
        { label: '模型结构 · Qwen3-235B-A22B', href: '#/kb/qwen3-235b-a22b' },
        { label: '研发故事 · 容量不必每次全部上场', href: '#/story/5-02' },
      ],
      problemDesc:
        '稀疏混合专家（Sparse Mixture-of-Experts）让每个 Token 仅激活 E 个专家中的 Top-K 个，从而在不增加单步计算量的前提下大幅扩充模型总参数容量。请实现 moe_route_and_forward：完成线性路由器打分与 Softmax 概率计算、Top-K 专家选择与可选重归一化、按专家稀疏分发加权聚合，以及标准负载均衡辅助损失（Load-Balancing Auxiliary Loss）计算。',
      formulas: [
        'p_t = softmax(x_t W_r^T) ∈ ℝ^E   ;   I_t = TopK(p_t, K)',
        'g_{t,j} = p_{t, I_{t,j}} / Σ_{m=1}^{K} p_{t, I_{t,m}}   ;   y_t = Σ_{j=1}^{K} g_{t,j} · (x_t W_{I_{t,j}}^T)',
        'f_e = (1 / (N · K)) Σ_{t=1}^{N} 𝟙[e ∈ I_t]   ;   P_e = (1 / N) Σ_{t=1}^{N} p_{t,e}   ;   L_{aux} = E · Σ_{e=1}^{E} f_e P_e',
      ],
      tensorContract: [
        { name: 'x', shape: '(B, T, D)', desc: '输入 Token 隐藏状态，令 N = B · T' },
        { name: 'router_weight', shape: '(E, D)', desc: '门控路由权重矩阵，E 为专家总数' },
        { name: 'expert_weights', shape: '(E, D_out, D)', desc: 'E 个独立线性专家的权重集合（每个专家计算 h @ W_e^T）' },
        { name: 'top_k', shape: 'int', desc: '每个 Token 激活的专家数量（1 <= top_k <= E）' },
        { name: 'norm_topk_prob', shape: 'bool', desc: '是否将选中的 Top-K 概率重新归一化使其和为 1（默认 True）' },
        { name: 'return', shape: '(output, aux_loss)', desc: 'output: (B, T, D_out)，aux_loss: 标量张量' },
      ],
      constraints: [
        '专家分发必须安全处理“某专家在本批次命中 0 个 Token”的空桶情况，不得触发空张量索引异常。',
        '当所有专家负载严格均衡（f_e = P_e = 1/E）时，L_aux 必须精确等于 1.0（与 top_k 取值无关）。',
        '当全部 Token 坍塌路由到单一专家（f_0 = 1, P_0 → 1）时，L_aux 趋近于 E。',
        '当 norm_topk_prob=False 时直接保留原始 Softmax 概率作为加权系数，不做二次归一化。',
      ],
      starterCode: `import torch
import torch.nn.functional as F

def moe_route_and_forward(
    x: torch.Tensor,
    router_weight: torch.Tensor,
    expert_weights: torch.Tensor,
    top_k: int = 2,
    norm_topk_prob: bool = True,
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    Sparse MoE 路由、稀疏专家分发与负载均衡辅助损失
    参数:
        x: (B, T, D)
        router_weight: (E, D)
        expert_weights: (E, D_out, D)
        top_k: 每 Token 激活专家数
        norm_topk_prob: 是否对 Top-K 门控概率重归一化
    返回:
        output: (B, T, D_out)
        aux_loss: 标量 Tensor，L_aux = E * sum_e (f_e * P_e)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: 'Top-2 稀疏路由输出与数值精确对齐',
          hidden: false,
          code: `torch.manual_seed(71)
B, T, D, D_out, E, K = 2, 5, 16, 12, 6, 2
x = torch.randn(B, T, D)
rw = torch.randn(E, D) * 0.5
ew = torch.randn(E, D_out, D) * 0.2
out, aux = moe_route_and_forward(x, rw, ew, top_k=K, norm_topk_prob=True)
assert_shape(out, (B, T, D_out), "moe_out")
# 逐 token 参考验证
xn = x.numpy().astype(np.float64).reshape(-1, D)
logits = xn @ rw.numpy().astype(np.float64).T
logits -= logits.max(axis=-1, keepdims=True)
probs = np.exp(logits) / np.exp(logits).sum(axis=-1, keepdims=True)
ref_out = np.zeros((B * T, D_out), dtype=np.float64)
counts = np.zeros(E, dtype=np.float64)
for n in range(B * T):
    idx = np.argsort(-probs[n], kind="stable")[:K]
    w = probs[n, idx]
    w = w / w.sum()
    for j, e in enumerate(idx):
        counts[e] += 1.0
        ref_out[n] += w[j] * (xn[n] @ ew.numpy().astype(np.float64)[e].T)
f_e = counts / (B * T * K)
p_e = probs.mean(axis=0)
ref_aux = E * float(np.sum(f_e * p_e))
err_o = assert_tensor_close(out, ref_out.reshape(B, T, D_out), atol=1e-5, label="moe_out")
err_a = assert_tensor_close(aux, ref_aux, atol=1e-5, label="aux_loss")
_case_note = f"输出 max_abs_err={err_o:.2e}，aux_loss 误差={err_a:.2e}"`,
        },
        {
          name: '完美均衡负载下 aux_loss 严格等于 1.0',
          hidden: false,
          code: `E, K, D, D_out = 4, 2, 8, 8
# 构造循环对称路由权重：每个 token 唯一选中 2 个相邻专家，每个专家恰被选 K=2 次且均值概率 P_e 严格为 1/E
x = torch.eye(E, D).unsqueeze(0)
rw = torch.zeros(E, D)
for e in range(E):
    rw[e, e] = 2.0
    rw[e, (e - 1) % E] = 1.0
ew = torch.ones(E, D_out, D)
out, aux = moe_route_and_forward(x, rw, ew, top_k=K, norm_topk_prob=True)
err = assert_tensor_close(aux, 1.0, atol=1e-5, label="balanced_aux_loss")
_case_note = f"Top-{K} 均衡负载 aux_loss = {float(aux.item()):.6f}（理论值 1.0），误差 {err:.2e}"`,
        },
        {
          name: '路由坍塌（Routing Collapse）惩罚校验',
          hidden: false,
          code: `torch.manual_seed(73)
B, T, D, D_out, E = 2, 6, 8, 8, 8
x = torch.ones(B, T, D)
rw = torch.zeros(E, D)
rw[0, :] = 20.0
ew = torch.randn(E, D_out, D)
out, aux = moe_route_and_forward(x, rw, ew, top_k=1, norm_topk_prob=True)
err = assert_tensor_close(aux, float(E), atol=1e-4, label="collapse_aux_loss")
_case_note = f"坍塌路由 aux_loss = {float(aux.item()):.4f}（理论上限 E={E}）"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '先将 x 展平为 (N, D)（N = B * T），经 F.linear(x_flat, router_weight) 得 (N, E) 路由 logits，做 Softmax 得到全专家概率 probs。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '稀疏激活将单 Token 计算量从 O(E·D·D_out) 降至 O(K·D·D_out)，但总权重显存仍为 O(E·D·D_out)。在多机专家并行（EP）集群中，Token 分发与回收对应两次 All-to-All 通信，若缺乏负载均衡，热点专家会成为全集群长尾 Straggler 拖垮吞吐。',
      kernelDiffs: [
        {
          tag: 'Fused Grouped GEMM',
          title: 'Token 桶排序（Permute）+ 单核并发 Grouped GEMM 消除逐专家循环',
          teaching: '教学版用 for e in range(E) 串行遍历专家并做布尔索引切片，在 64–256 专家下触发上百次微小 Kernel Launch 与 SM 饥饿。',
          production: 'Triton fused_moe / CUTLASS Grouped GEMM 先对 (N·K) 路由槽位按 expert_id 基数排序并计算桶偏移 offsets，再用单次持久化 Grouped GEMM 内核在全部 SM 上并发计算所有非空专家并融合 Unpermute 加权写回。',
          gain: '单层 MoE 延迟降 3–6× · 消除 E 次 Kernel 启动开销',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · 梯度传导',
          q: 'L_aux = E · sum(f_e · P_e) 中，指示函数计数项 f_e 不可导，为什么该损失依然能驱动路由均衡？',
          a: 'f_e 虽对路由器参数无梯度，但它作为动态权重乘在可导项 P_e（路由器 Softmax 均值概率）上：哪个专家被选得过多（f_e 偏大），对应 P_e 的梯度惩罚系数就越大，从而在反向传播时直接压低热点专家的路由 logits，把概率质量推给冷门专家。',
          trap: '常见失误：误以为需要对 Top-K 离散选择加 Straight-Through Estimator 才能让 L_aux 生效。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       08. topp-topk-sampling
       ======================================================================== */
    {
      id: 'arena-08',
      no: 8,
      slug: 'topp-topk-sampling',
      title: '温度缩放、Top-k 与 Top-p（Nucleus）核采样分布过滤',
      subtitle: 'Temperature Scaling, Top-k & Top-p Nucleus Probability Filtering',
      difficulty: 'medium',
      tier: 'free',
      tracks: ['interview', 'prep'],
      companies: ['OpenAI', '字节 Seed', '阿里通义', '月之暗面'],
      frequency: 4,
      estMins: 20,
      relatedRoutes: [
        { label: '大厂面经 · 约束解码与采样过滤', href: '#/interviews?qid=iv-26' },
        { label: '推理系统与采样链路', href: '#/tech/serving-systems' },
        { label: '模型结构 · Qwen2.5-72B', href: '#/kb/qwen2-5-72b' },
        { label: '研发故事 · 从读书到放出权重', href: '#/story/1-01' },
        { label: '交互实验台', href: '#/labs' },
      ],
      problemDesc:
        '大语言模型解码阶段需要把词表维度的原始 Logits 转化为受控的候选概率分布，以在确定性与多样性之间取得平衡。请实现标准顺序的采样过滤管道 filter_and_normalize_logits：依次执行温度缩放（含 temperature <= 0 贪婪退化）、Top-k 截断与 Top-p（Nucleus）核采样截断，并将过滤后的合法概率重新归一化并还原回原始词表索引位置。',
      formulas: [
        'z_i = logits_i / τ   (τ > 0)   |   τ ≤ 0 ⇒ one_hot(argmax(logits))',
        'p_{(1)} ≥ p_{(2)} ≥ ... ≥ p_{(V)}   ;   S_p = { (1), ..., (m) },   m = min { k ≥ 1 : Σ_{j=1}^{k} p_{(j)} ≥ top_p }',
        'p̃_i = p_i / Σ_{j ∈ S_p} p_j   (i ∈ S_p),   0   (i ∉ S_p)',
      ],
      tensorContract: [
        { name: 'logits', shape: '(B, V)', desc: '批量词表原始未归一化 logits' },
        { name: 'temperature', shape: 'float', desc: '采样温度，<= 0 时退化为确定性贪婪 one-hot 分布' },
        { name: 'top_k', shape: 'int', desc: '仅保留排名前 top_k 个词元；<= 0 或 >= V 表示不启用' },
        { name: 'top_p', shape: 'float', desc: '核采样累计概率阈值 (0, 1]；>= 1.0 表示不启用' },
        { name: 'return', shape: '(B, V)', desc: '过滤并重归一化后的合法概率分布，每行之和严格为 1.0' },
      ],
      constraints: [
        '执行顺序固定为：温度缩放 -> Top-k 过滤 -> Softmax -> Top-p 核过滤 -> 概率重归一化 -> 还原原词表位置。',
        'Top-p 必须包含使累计概率“首次达到或超过 top_p”的那一个词元（经典右移 1 位技巧），且无论 top_p 多小每行至少保留概率最高的 1 个词元。',
        '禁止直接返回排序后的概率向量，必须通过 scatter_ 映射回原始词表下标。',
        '输入 logits 整体叠加极大偏移（如 +1e4）时，输出分布必须数值稳定且完全不变。',
      ],
      starterCode: `import torch
import torch.nn.functional as F

def filter_and_normalize_logits(
    logits: torch.Tensor,
    temperature: float = 1.0,
    top_k: int = 0,
    top_p: float = 1.0,
) -> torch.Tensor:
    """
    依次应用温度缩放、Top-k 与 Top-p（Nucleus）核采样过滤并返回归一化概率分布
    参数:
        logits: (B, V)
        temperature: 温度系数（<= 0 返回贪婪 argmax one-hot）
        top_k: 保留前 k 个候选（0 表示不截断）
        top_p: 核采样累计概率阈值（1.0 表示不截断）
    返回:
        probs: (B, V)，与原始词表顺序对齐，每行求和为 1.0
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '纯温度缩放锐化/平滑与概率归一化',
          hidden: false,
          code: `logits = torch.tensor([[2.0, 1.0, 0.0, -1.0], [0.5, 0.5, 0.5, 0.5]])
p_cold = filter_and_normalize_logits(logits, temperature=0.5, top_k=0, top_p=1.0)
p_hot = filter_and_normalize_logits(logits, temperature=2.0, top_k=0, top_p=1.0)
assert_shape(p_cold, (2, 4), "p_cold")
assert_tensor_close(p_cold, F.softmax(logits / 0.5, dim=-1), atol=1e-6, label="p_cold")
assert_tensor_close(p_hot, F.softmax(logits / 2.0, dim=-1), atol=1e-6, label="p_hot")
assert float(p_cold[0, 0].item()) > float(p_hot[0, 0].item()), "低温应使峰值概率更集中"
_case_note = "低温锐化与高温平滑均与参考 Softmax 完全一致"`,
        },
        {
          name: 'Top-p 首次越界词元保留与原索引映射校验',
          hidden: false,
          code: `# 构造非单调排列，真实概率对应 [0.15, 0.50, 0.05, 0.30]
probs_raw = torch.tensor([[0.15, 0.50, 0.05, 0.30]])
logits = torch.log(probs_raw)
out = filter_and_normalize_logits(logits, temperature=1.0, top_k=0, top_p=0.7)
# 降序为 0.50(idx1), 0.30(idx3) 累计 0.80 >= 0.70 -> 保留 idx1 和 idx3，重归一化为 5/8 与 3/8
expected = torch.tensor([[0.0, 0.625, 0.0, 0.375]])
err = assert_tensor_close(out, expected, atol=1e-5, label="top_p_nucleus")
_case_note = f"Nucleus 首次越界词元与原索引映射精确对齐，max_abs_err = {err:.2e}"`,
        },
        {
          name: '极小 Top-p 保底机制与 temperature=0 贪婪模式',
          hidden: false,
          code: `logits = torch.tensor([[1.0, 4.0, 2.0, 3.0], [-5.0, -2.0, -1.0, -3.0]])
p_tiny = filter_and_normalize_logits(logits, temperature=1.0, top_k=0, top_p=0.01)
p_greedy = filter_and_normalize_logits(logits, temperature=0.0, top_k=2, top_p=0.5)
expected = torch.tensor([[0.0, 1.0, 0.0, 0.0], [0.0, 0.0, 1.0, 0.0]])
assert_tensor_close(p_tiny, expected, atol=1e-6, label="tiny_top_p")
assert_tensor_close(p_greedy, expected, atol=1e-6, label="greedy_temp0")
_case_note = "极小 top_p=0.01 保底与 temperature=0 贪婪模式均输出精确 one-hot"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '先处理 temperature <= 0 的快速分支：直接对 logits.argmax(dim=-1) 调用 F.one_hot(..., num_classes=V) 转为与输入同类型浮点张量返回。',
        '对 scaled = logits / temperature 做降序排序 sorted_logits, sorted_idx = torch.sort(scaled, dim=-1, descending=True)，若 0 < top_k < V 将排位 >= top_k 的列置为 -inf，再做 Softmax 得 sorted_probs。',
        'Top-p 右移技巧：remove = torch.cumsum(sorted_probs, dim=-1) > top_p，构造同形全 False 掩码将 remove[:, :-1] 复制到 remove_shifted[:, 1:]，既保留首次越过 top_p 的词元又保底保留首位，最后归一化并 scatter_ 回原始索引。',
      ],
      referenceSolution: `import torch
import torch.nn.functional as F

def filter_and_normalize_logits(
    logits: torch.Tensor,
    temperature: float = 1.0,
    top_k: int = 0,
    top_p: float = 1.0,
) -> torch.Tensor:
    v = logits.shape[-1]
    if temperature <= 0.0:
        best = logits.argmax(dim=-1)
        return F.one_hot(best, num_classes=v).to(logits.dtype)

    scaled = logits.float() / float(temperature)
    sorted_logits, sorted_idx = torch.sort(scaled, dim=-1, descending=True)

    if 0 < top_k < v:
        sorted_logits = sorted_logits.clone()
        sorted_logits[:, top_k:] = float("-inf")

    sorted_probs = F.softmax(sorted_logits, dim=-1)

    if 0.0 < top_p < 1.0:
        cum_probs = torch.cumsum(sorted_probs, dim=-1)
        remove = cum_probs > top_p
        remove_shifted = torch.zeros_like(remove)
        if v > 1:
            remove_shifted[:, 1:] = remove[:, :-1]
        sorted_probs = sorted_probs.masked_fill(remove_shifted, 0.0)
        sorted_probs = sorted_probs / sorted_probs.sum(dim=-1, keepdim=True)

    out = torch.zeros_like(sorted_probs)
    out.scatter_(dim=-1, index=sorted_idx, src=sorted_probs)
    return out.to(logits.dtype)
`,
      complexityNote:
        '对全词表（如 V = 152,064 的 Qwen2.5/3）执行完整排序的复杂度为 O(B·V·log V)，在极小 Batch 单步 Decode 时可能占到数毫秒尾延迟。生产推理引擎（FlashInfer / SGLang）通常采用无需全排序的 Rejection-Based Top-p/Top-k 二分枢轴核，将采样延迟压缩至 O(V) 单趟扫描。',
      kernelDiffs: [
        {
          tag: '免排序 Dual-Pivot 拒绝采样',
          title: 'O(V) 无排序二分枢轴核替代 O(V log V) 全词表 Radix Sort',
          teaching: '教学版对整个词表调用 torch.sort 与 cumsum，在 152K 词表下需多趟全局排序并产生多份 (B, V) 临时副本。',
          production: 'FlashInfer / SGLang 采用基于二分枢轴与拒绝采样的单核算法（Dual-Pivot Rejection Sampling），无需对 152K 词表全排序即可精确满足 Top-p / Top-k 数学分布。',
          gain: '152K 词表采样延迟从 ~2.0 ms 压至 < 0.08 ms',
        },
        {
          tag: '异构 Batch 向量化单核调度',
          title: '每请求独立温度/Top-p/Min-p 张量参数化 + 贪婪/随机分流',
          teaching: '教学版对整个 Batch 使用统一标量超参，真实服务中每条请求的 temperature、top_p、repetition_penalty 各不相同。',
          production: '生产引擎将全批超参打包为长度 B 的 GPU 1D 张量并在内核内按请求索引分支，对 temperature=0 贪婪请求直接走快速 argmax 通路，全程零 GPU-CPU 同步。',
          gain: '高并发异构混批零同步气泡',
        },
        {
          tag: '片上 Gumbel-Max 融合抽样',
          title: '寄存器内融合温度除、在线归一化与抽样，不落地 (B, V) 概率表',
          teaching: '教学版依次生成 scaled、sorted_logits、sorted_probs 与 scatter_ 后的 out，导致词表维反复读写 HBM。',
          production: '工业 CUDA Kernel 将温度缩放、块级在线最大值归约与 Gumbel-Max / 逆变换抽样融于单次 HBM 读取，直接输出长度 B 的整型 token_id 向量。',
          gain: '词表维 HBM 流量降 4–5× · 节省数百 MB 临时显存',
        },
      ],
      followups: [
        {
          round: '一面 · 过滤顺序',
          q: '先做 Top-k 再做 Top-p 与先做 Top-p 再做 Top-k 结果一样吗？为什么工程上通常先 Top-k 后 Top-p？',
          a: '结果不同：先 Top-k 后对剩余 k 个词元重新 Softmax 再做 Top-p，会放大前 k 项的概率占比；若在大型词表上先截断到 Top-k（如 k=50）再排序做 Top-p，计算量立刻从 O(V log V) 降为 O(V + k log k)，大幅节省排序耗时。',
          trap: '常见失误：以为二者满足交换律，忽略中间重归一化改变了累计概率分布。',
        },
        {
          round: '二面 · Min-p 采样',
          q: '近年来开源社区高频使用的 Min-p 采样解决了 Top-p 的什么问题？',
          a: '当模型非常确定（p_max = 0.96）时，固定 top_p = 0.95 会把仅占 0.001 的低质尾词挡掉没问题，但当分布极平坦（p_max = 0.08）时，top_p = 0.95 会放进数千个极低概率噪声词。Min-p 设定动态下限 p_thresh = min_p * p_max，随模型置信度自适应收放候选集。',
          trap: '常见失误：把 Min-p 混淆为固定绝对概率下限，而非与最大概率 p_max 挂钩的相对阈值。',
        },
        {
          round: '三面 · 批量异构采样',
          q: '在线服务同一批次（Batch=64）里每个请求传入的 temperature/top_p 都不一样，推理引擎如何批量执行？',
          a: '将每条请求的采样超参打包成长度 B 的一维张量传入融合采样 Kernel，并在调度器里按“纯贪婪组”与“随机采样组”拆分两条快速路径：贪婪请求直接做 argmax，完全绕开排序与随机数生成。',
          trap: '常见失误：按请求逐条退回 CPU Python 循环处理，导致每步 Decode 频繁 GPU-CPU 同步停顿。',
        },
      ],
    },

    /* ========================================================================
       09. bpe-merge
       ======================================================================== */
    {
      id: 'arena-09',
      no: 9,
      slug: 'bpe-merge',
      title: '字节对编码（BPE）词表训练与贪心合并编码器',
      subtitle: 'Byte-Pair Encoding (BPE) Merge Training & Rank-Priority Encoding',
      difficulty: 'medium',
      tier: 'free',
      tracks: ['learn', 'interview', 'prep'],
      companies: ['OpenAI', '字节 Seed', '智谱', '月之暗面'],
      frequency: 4,
      estMins: 25,
      relatedRoutes: [
        { label: '大厂面经 · 词表与解码边界', href: '#/interviews?qid=iv-26' },
        { label: '解码器预训练基础', href: '#/tech/t1' },
        { label: '模型结构 · GPT-2 XL', href: '#/kb/gpt-2-xl-1-5b' },
        { label: '模型结构 · Qwen3-8B', href: '#/kb/qwen3-8b' },
        { label: '研发故事 · 词表、长窗口与开放权重', href: '#/story/6-04' },
      ],
      problemDesc:
        '字节级 BPE（Byte-Level Byte-Pair Encoding）是 GPT-2/4、LLaMA-3、Qwen 与 DeepSeek 的统一分词基石：它以 0–255 原始 UTF-8 字节为起点，消除未知词（UNK），通过迭代合并最高频相邻词元对构建子词词表。请纯 Python 实现 train_bpe（词表训练）与 encode_bpe（新文本编码），严格遵守“同频按字典序取最小 pair”、“左到右非重叠合并”以及“编码时按最小合并序号（Rank）优先合并”三大工业标准。',
      formulas: [
        '(a^*, b^*) = argmax_{(a,b)} freq(a, b)   ;   merges[(a^*, b^*)] = id_{new}',
        'Encode: 每轮选取当前序列中 rank(a, b) = merges[(a, b)] 最小的相邻对执行合并，直至无可合并对',
      ],
      tensorContract: [
        { name: 'token_ids', shape: 'list[int]', desc: '输入初始整数 token 序列（如 UTF-8 字节 list(text.encode("utf-8"))）' },
        { name: 'num_merges', shape: 'int', desc: '最多执行的 BPE 合并轮数' },
        { name: 'start_id', shape: 'int', desc: '新合并词元的起始编号（默认 256）' },
        { name: 'train_bpe 返回', shape: '(merges, compressed_ids)', desc: 'merges: dict[tuple[int,int], int]（映射 pair -> 新 ID）；compressed_ids: list[int]' },
        { name: 'encode_bpe 返回', shape: 'list[int]', desc: '严格按合并优先级编码后的 token ID 列表' },
      ],
      constraints: [
        '训练时每轮统计相邻对频次；若出现多个最高频 pair，按 pair 元组字典序最小者打破平局，即 min(counts.items(), key=lambda kv: (-kv[1], kv[0]))；即使最高频次为 1 仍继续合并直至达到 num_merges 或序列长度为 1。',
        '单轮替换必须从左到右非重叠扫描：例如对 [97, 97, 97, 97] 合并 (97, 97)->256，结果为 [256, 256]，不可产生重叠吞并。',
        '编码函数 encode_bpe 必须每轮挑选当前序列中在 merges 里编号最小（即训练时最早学到）的 pair 进行合并，绝不可按文本出现先后随意合并。',
        '输入为空列表、长度为 1 或序列合并至长度 < 2（无可合并相邻对）时必须安全早停，不修改调用方原始列表。',
      ],
      starterCode: `def train_bpe(
    token_ids: list[int],
    num_merges: int,
    start_id: int = 256,
) -> tuple[dict[tuple[int, int], int], list[int]]:
    """
    训练 BPE 合并表并返回压缩后的序列
    参数:
        token_ids: 初始 token ID 列表
        num_merges: 最大合并轮数
        start_id: 新词元起始 ID（默认 256）
    返回:
        merges: {(a, b): new_id}
        compressed_ids: 合并完成后的整数列表
    """
    raise NotImplementedError

def encode_bpe(
    token_ids: list[int],
    merges: dict[tuple[int, int], int],
) -> list[int]:
    """
    使用训练好的 merges 表对新序列按最小 Rank（最早合并优先级）迭代编码
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '经典 aaabdaaabac 序列 BPE 训练与精确压缩',
          hidden: false,
          code: `raw = list(b"aaabdaaabac")
merges, compressed = train_bpe(raw, num_merges=3, start_id=256)
# 轮1: (97,97) 频次4 -> 256 => [256,97,98,100,256,97,98,97,99]
# 轮2: (97,98) 与 (256,97) 同频2，按字典序 (97,98) < (256,97) -> 257 => [256,257,100,256,257,97,99]
# 轮3: (256,257) 频次2 -> 258 => [258,100,258,97,99]
exp_merges = {(97, 97): 256, (97, 98): 257, (256, 257): 258}
exp_ids = [258, 100, 258, 97, 99]
assert merges == exp_merges, f"merges 不匹配：期望 {exp_merges}，实际 {merges}"
assert compressed == exp_ids, f"压缩序列不匹配：期望 {exp_ids}，实际 {compressed}"
_case_note = "经典 aaabdaaabac 3 轮合并表与压缩输出精确一致"`,
        },
        {
          name: '重叠重复字符（aaaa / aaaaa）左到右非重叠规则',
          hidden: false,
          code: `m4, c4 = train_bpe([97, 97, 97, 97], num_merges=1, start_id=256)
assert c4 == [256, 256], f"aaaa 合并应得 [256, 256]，实际 {c4}"
m5, c5 = train_bpe([97, 97, 97, 97, 97], num_merges=1, start_id=256)
assert c5 == [256, 256, 97], f"aaaaa 合并应得 [256, 256, 97]，实际 {c5}"
_case_note = "连续重复序列的非重叠扫描规则校验通过"`,
        },
        {
          name: '编码器最小 Rank 优先级合并验证',
          hidden: false,
          code: `# merges 中 (2,3) 优先级高于 (1,2)，对 [1,2,3] 必须先合 (2,3)->256 再看 (1,256)->258
merges = {
    (2, 3): 256,
    (1, 2): 257,
    (1, 256): 258,
}
encoded = encode_bpe([1, 2, 3], merges)
assert encoded == [258], f"未按最小 Rank 优先合并：期望 [258]，实际 {encoded}"
encoded2 = encode_bpe([1, 2, 1, 2, 3], merges)
assert encoded2 == [257, 258], f"复合序列编码错误：期望 [257, 258]，实际 {encoded2}"
_case_note = "最小 Rank 优先合并（而非左到右盲合）验证通过"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '先写一个公共辅助函数 _merge_pair(ids, pair, new_id)：用索引 i = 0 开始 while 循环，若 i + 1 < len(ids) 且 (ids[i], ids[i+1]) == pair 则追加 new_id 并 i += 2，否则追加 ids[i] 并 i += 1。',
        'train_bpe 中每轮用 dict 统计相邻对频次，若 counts 为空立刻 break；取最优对用 min(counts.items(), key=lambda kv: (-kv[1], kv[0]))[0] 实现确定性字典序打破平局。',
        'encode_bpe 中每轮枚举当前序列所有相邻对，选出 best_pair = min(pairs, key=lambda p: merges.get(p, float("inf")))；若 best_pair 不在 merges 中即退出循环，否则调用 _merge_pair 合并。',
      ],
      referenceSolution: `def _merge_pair(ids: list[int], pair: tuple[int, int], new_id: int) -> list[int]:
    out: list[int] = []
    i = 0
    n = len(ids)
    a, b = pair
    while i < n:
        if i + 1 < n and ids[i] == a and ids[i + 1] == b:
            out.append(new_id)
            i += 2
        else:
            out.append(ids[i])
            i += 1
    return out

def train_bpe(
    token_ids: list[int],
    num_merges: int,
    start_id: int = 256,
) -> tuple[dict[tuple[int, int], int], list[int]]:
    ids = list(token_ids)
    merges: dict[tuple[int, int], int] = {}
    for step in range(num_merges):
        if len(ids) < 2:
            break
        counts: dict[tuple[int, int], int] = {}
        for i in range(len(ids) - 1):
            pair = (ids[i], ids[i + 1])
            counts[pair] = counts.get(pair, 0) + 1
        if not counts:
            break
        best_pair = min(counts.items(), key=lambda kv: (-kv[1], kv[0]))[0]
        new_id = start_id + step
        merges[best_pair] = new_id
        ids = _merge_pair(ids, best_pair, new_id)
    return merges, ids

def encode_bpe(
    token_ids: list[int],
    merges: dict[tuple[int, int], int],
) -> list[int]:
    ids = list(token_ids)
    while len(ids) >= 2:
        best_pair = None
        best_rank = None
        for i in range(len(ids) - 1):
            pair = (ids[i], ids[i + 1])
            rank = merges.get(pair)
            if rank is not None and (best_rank is None or rank < best_rank):
                best_rank = rank
                best_pair = pair
        if best_pair is None:
            break
        ids = _merge_pair(ids, best_pair, best_rank)
    return ids
`,
      complexityNote:
        '朴素 BPE 编码复杂度为 O(L^2)（L 为单段字节长），因此工业实现（tiktoken / HuggingFace Tokenizers）会在 BPE 前施加正则预切分（Pre-tokenization，如按空白、标点、数字切块，限制单块长度）并配合优先队列/双向链表将长文本编码优化至近线性 O(L log L)。',
      kernelDiffs: [
        {
          tag: '双向链表 + 最小堆 O(L log L)',
          title: '局部邻居增量更新替代 O(L²) 全序列扫描重构',
          teaching: '教学版每轮线性遍历整个列表寻找最小 Rank 相邻对，并新建列表复制全部元素，遇到长代码段时呈平方耗时。',
          production: 'Rust tiktoken / HuggingFace Tokenizers 维护原位双向链表与按合并优先级排序的最小堆，每次合并仅刷新被合并节点左右两侧的 2 个新相邻对。',
          gain: '长片段编码吞吐提升 10–100×',
        },
        {
          tag: '编译级正则预切分 + 词片缓存',
          title: '高频预切分词块 O(1) 哈希表直出，绕过 85%+ BPE 循环',
          teaching: '教学版直接对未切分原始字节流迭代合并，每个常见单词每次出现都要重新跑完整个合并过程。',
          production: '生产分词器先用 DFA 正则引擎（如 cl100k_base / o200k_base）把文本切分为独立短词块，并配合并发只读词片缓存将 85% 以上高频词 O(1) 查表直出。',
          gain: '单核 CPU 编码速率达 10–30 MB/s',
        },
        {
          tag: 'Rust 无 GIL 异步服务化流水',
          title: '多核无锁并行分词并与 GPU 推理批调度异步重叠',
          teaching: '教学版运行在单线程 Python 解释器下，高并发场景易受 GIL 阻塞拉长请求排队时间。',
          production: 'vLLM / SGLang 在独立 Rust/C++ 线程池中异步执行 Tokenize 与流式 UTF-8 Detokenize，与 GPU 调度主循环解耦。',
          gain: '高并发 API 入口零 GIL 抖动 · TTFT 尾延迟可控',
        },
      ],
      followups: [
        {
          round: '一面 · 预切分正则',
          q: '为什么 GPT-4 / LLaMA-3 在 BPE 之前要先用正则表达式把文本切成独立片段（例如把数字按 1–3 位切分、禁止跨标点合并）？',
          a: '如果不做预切分，高频标点会与相邻高频词黏连出海量冗余词元（如 "dog."、"dog,"、"dog?" 各自占词表槽位），浪费词表容量；把数字按 1–3 位切分（如 cl100k_base）能防止多位整数被随机切碎，显著改善算术推理一致性。',
          trap: '常见失误：以为 BPE 是直接把整篇语料当成一条长字符串盲目统计。',
        },
        {
          round: '二面 · 词表扩大权衡',
          q: '为什么近年来新模型词表从 32K（Llama-2）普遍扩到 128K–152K（Llama-3 / Qwen2.5 / DeepSeek-V3）？代价是什么？',
          a: '更大词表显著提高中文、代码与多语言的压缩率（每个 Token 承载更多字符），等同于拉长有效上下文并降低推理生成步数；代价是 Embedding 与 LM Head 矩阵参数量按 V·D 线性膨胀，且解码最后一步 Softmax 带宽开销随之增大。',
          trap: '常见失误：只提到 Embedding 参数增加，忽视 LM Head 计算开销与低频词元欠训练风险。',
        },
        {
          round: '三面 · 尾字与流式边界',
          q: '流式输出 UTF-8 字节级 BPE 时，如果单个汉字被拆成 2–3 个不完整字节 Token 依次吐出，前端如何避免乱码？',
          a: '字节级 BPE 允许单个 Token 仅含多字节 UTF-8 字符的前半段，直接逐 Token 解码会触发 U+FFFD 替换符；流式解码器必须维护增量 UTF-8 字节缓冲（如 TextDecoder({ stream: true })），等完整码点凑齐后再推送可见字符。',
          trap: '常见失误：误以为每个 BPE Token 都必然是合法完整 UTF-8 字符串。',
        },
      ],
    },

    /* ========================================================================
       10. speculative-verify
       ======================================================================== */
    {
      id: 'arena-10',
      no: 10,
      slug: 'speculative-verify',
      title: '投机解码（Speculative Decoding）无损拒绝采样校验',
      subtitle: 'Lossless Rejection Sampling Verification & Residual Distribution Resampling',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'prep', 'learn'],
      companies: ['Google DeepMind', 'vLLM / SGLang', '字节 Seed', 'DeepSeek'],
      frequency: 4,
      estMins: 25,
      relatedRoutes: [
        { label: '大厂面经 · 投机解码与无损证明', href: '#/interviews?qid=iv-17' },
        { label: '多词元预测 MTP 演进', href: '#/tech/mtp' },
        { label: 'KV Cache 深度专题', href: '#/deep/kv-serving' },
        { label: '模型结构 · DeepSeek-V3', href: '#/kb/deepseek-v3' },
        { label: '研发故事 · 在成本结构上叠能力', href: '#/story/5-05' },
      ],
      problemDesc:
        '投机解码（Speculative Decoding）利用轻量草稿模型（或 MTP 预测头）串行起草 K 个候选词元，再交由目标大模型单次并行前向计算 K+1 步分布并校验，在显著提升 Decode 吞吐的同时从数学上保证最终输出分布与目标大模型 100% 严格等价。请实现确定性校验核心 speculative_verify：逐位检查接收率 r_i = min(1, p_i(x_i) / q_i(x_i))，若在第 i 步首次拒绝则返回已接收前缀长度 i 与归一化残差重采样分布 norm(max(0, p_i - q_i))；若 K 步全部接收，则返回 K 与目标模型额外产出的第 K+1 步 Bonus 分布。',
      formulas: [
        'r_i = min(1,  p_i(x_i) / q_i(x_i))   ;   u_i < r_i ⇒ Accept x_i',
        '首个拒绝位 i:   p_{res}(x) = max(0, p_i(x) − q_i(x)) / Σ_v max(0, p_i(v) − q_i(v))',
        '无损证明:   ℙ(X = x) = q(x) min(1, p(x)/q(x)) + (1 − α) · p_{res}(x) ≡ p(x)',
      ],
      tensorContract: [
        { name: 'draft_tokens', shape: '(K,) int64', desc: '草稿模型提议的 K 个候选 token ID' },
        { name: 'draft_probs', shape: '(K, V) float', desc: '草稿模型在每步的完整概率分布 q_0..q_{K-1}' },
        { name: 'target_probs', shape: '(K + 1, V) float', desc: '目标模型并行验证得到的 K+1 步概率分布（末行为 Bonus 分布）' },
        { name: 'rand_u', shape: '(K,) float', desc: '外部注入的 [0, 1) 均匀随机数序列，确保校验完全可复现' },
        { name: 'return', shape: '(accepted_count, next_dist)', desc: 'accepted_count ∈ [0, K] 为接收草稿数；next_dist 形状 (V,) 为下一步合法采样分布' },
      ],
      constraints: [
        '当 p_i(x_i) >= q_i(x_i) 时接收率必为 1.0（由于 u_i ∈ [0, 1)，必然接收，包括 p_i > 0 且 q_i == 0 的边界）。',
        '必须在首个 u_i >= r_i 的位置立刻停止并构造残差分布；残差分布每项非负且总和严格为 1.0。',
        '全部 K 个草稿词元通过时，单轮共可推进 K + 1 个词元，此时返回 (K, target_probs[K])。',
        '避免 q_i(x_i) == 0 导致的除零异常，以及残差和极小时的数值不稳定。',
      ],
      starterCode: `import torch

def speculative_verify(
    draft_tokens: torch.Tensor,
    draft_probs: torch.Tensor,
    target_probs: torch.Tensor,
    rand_u: torch.Tensor,
) -> tuple[int, torch.Tensor]:
    """
    投机解码无损拒绝采样校验
    参数:
        draft_tokens: (K,) int64
        draft_probs:  (K, V) float
        target_probs: (K + 1, V) float
        rand_u:       (K,) float in [0, 1)
    返回:
        accepted: int，连续接收的草稿 token 数 (0 .. K)
        next_dist: (V,) float，拒绝位残差重采样分布或全接收 Bonus 分布
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '全部接收分支与 Bonus 分布校验',
          hidden: false,
          code: `draft_tokens = torch.tensor([1, 2, 0], dtype=torch.long)
draft_probs = torch.tensor([
    [0.2, 0.5, 0.3],
    [0.1, 0.3, 0.6],
    [0.5, 0.3, 0.2],
])
target_probs = torch.tensor([
    [0.1, 0.7, 0.2],
    [0.1, 0.2, 0.7],
    [0.6, 0.2, 0.2],
    [0.25, 0.25, 0.50],  # Bonus
])
rand_u = torch.tensor([0.99, 0.99, 0.99])
acc, dist = speculative_verify(draft_tokens, draft_probs, target_probs, rand_u)
assert acc == 3, f"p >= q 时应全接收 3 个，实际 {acc}"
err = assert_tensor_close(dist, target_probs[3], atol=1e-6, label="bonus_dist")
_case_note = f"全接收 K=3 并返回 Bonus 分布，max_abs_err = {err:.2e}"`,
        },
        {
          name: '中途拒绝与归一化残差分布 max(0, p - q) 精确校验',
          hidden: false,
          code: `draft_tokens = torch.tensor([0, 1, 2], dtype=torch.long)
draft_probs = torch.tensor([
    [0.5, 0.3, 0.2],
    [0.1, 0.8, 0.1],
    [0.2, 0.2, 0.6],
])
target_probs = torch.tensor([
    [0.6, 0.2, 0.2],   # step0: p/q=1.2 -> accept
    [0.4, 0.2, 0.4],   # step1: p/q=0.25, u=0.5 -> reject! diff=[0.3, 0, 0.3] -> [0.5, 0, 0.5]
    [0.2, 0.2, 0.6],
    [0.1, 0.1, 0.8],
])
rand_u = torch.tensor([0.9, 0.5, 0.1])
acc, dist = speculative_verify(draft_tokens, draft_probs, target_probs, rand_u)
assert acc == 1, f"应在第 1 步拒绝（接收 1 个），实际 {acc}"
expected = torch.tensor([0.5, 0.0, 0.5])
err = assert_tensor_close(dist, expected, atol=1e-6, label="residual_dist")
_case_note = f"第 1 步拒绝残差分布精确匹配，max_abs_err = {err:.2e}"`,
        },
        {
          name: '首步拒绝（accepted=0）边界校验',
          hidden: false,
          code: `draft_tokens = torch.tensor([0, 1], dtype=torch.long)
draft_probs = torch.tensor([[0.9, 0.05, 0.05], [0.5, 0.5, 0.0]])
target_probs = torch.tensor([[0.1, 0.6, 0.3], [0.5, 0.5, 0.0], [0.3, 0.3, 0.4]])
rand_u = torch.tensor([0.5, 0.0])  # r0 = 1/9 < 0.5 -> reject immediately
acc, dist = speculative_verify(draft_tokens, draft_probs, target_probs, rand_u)
assert acc == 0, f"首步应拒绝返回 0，实际 {acc}"
# diff = [0, 0.55, 0.25], sum = 0.80 -> [0, 0.6875, 0.3125]
expected = torch.tensor([0.0, 0.55 / 0.80, 0.25 / 0.80])
err = assert_tensor_close(dist, expected, atol=1e-6, label="step0_reject")
_case_note = f"首步拒绝残差精确对齐，max_abs_err = {err:.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '顺序遍历 i = 0 .. K-1：取 tok = int(draft_tokens[i].item())，p_val = float(target_probs[i, tok].item())，q_val = float(draft_probs[i, tok].item())。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '在 Decode 阶段（Memory-Bound），目标大模型单次并行验证 K 个 Token 的耗时几乎等同于生成 1 个 Token（只需读一次权重）。若平均接收率为 α，期望单轮产出词元数为 (1 - α^{K+1}) / (1 - α)；例如 α=0.8, K=4 时单轮平均推进 3.36 个词元，在不损失任何分布精度的前提下换取 2–3 倍端到端加速。',
      kernelDiffs: [
        {
          tag: '全 GPU 向量化零同步校验核',
          title: '单 CUDA Kernel 批量完成拒绝判定与残差抽样，消除 .item() 同步',
          teaching: '教学版在 Python 循环中逐位调用 .item() 把标量从 GPU 拉回 CPU 分支判断，每步触发一次昂贵的设备流同步。',
          production: 'vLLM / FlashInfer 拒绝采样核在 GPU 上并发计算整批 (B, K) 的接收掩码、借助 Warp Ballot 定位首个拒绝位并原位完成残差分布归一化抽样，全程零 Host-Device 同步。',
          gain: '消除每轮 20–50 μs GPU-CPU 同步气泡',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · 无损证明直觉',
          q: '为什么被拒绝后不能直接从 target_probs[i] 重采样，而必须从 norm(max(0, p - q)) 重采样？',
          a: '如果某个词元满足 q(x) > p(x)，它在第一阶段草稿接收时就已经以概率 q(x)·(p(x)/q(x)) = p(x) 被完整抽够了配额；若拒绝后再直接从 p(x) 重采样，这些词元会被重复多抽导致分布偏斜。残差分布只在 p(x) > q(x) 的欠采样词元上补齐差额 p(x) - q(x)，使总边际概率严格等于 p(x)。',
          trap: '常见失误：说“从残差采样是为了避开刚才被拒绝的那个词”（实际是避开所有 q >= p 的词元，而非仅避开单个被拒词）。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       11. lora-linear
       ======================================================================== */
    {
      id: 'arena-11',
      no: 11,
      slug: 'lora-linear',
      title: 'LoRA 低秩适配层前向计算与零延迟权重合并',
      subtitle: 'Low-Rank Adaptation Forward Pass, Scaling & Zero-Latency Weight Merge/Unmerge',
      difficulty: 'medium',
      tier: 'pro',
      tracks: ['prep', 'interview', 'learn'],
      companies: ['微软', '阿里通义', '智谱', '字节 Seed'],
      frequency: 5,
      estMins: 20,
      relatedRoutes: [
        { label: '大厂面经 · LoRA / QLoRA 与 FFT', href: '#/interviews?qid=iv-24' },
        { label: '评测与微调决策矩阵', href: '#/tech/eval-finetune-matrix' },
        { label: '模型结构 · Llama-3 8B', href: '#/kb/llama-3-8b' },
        { label: '模型结构 · Qwen3-8B', href: '#/kb/qwen3-8b' },
        { label: '研发故事 · 开放模型跨过可用门槛', href: '#/story/4-03' },
      ],
      problemDesc:
        '低秩适配（LoRA, Hu et al. 2021）在冻结预训练权重 W_0 ∈ ℝ^{d_out × d_in} 的前提下，旁路引入低秩分解矩阵 B ∈ ℝ^{d_out × r} 与 A ∈ ℝ^{r × d_in}（r ≪ min(d_in, d_out)），大幅压缩微调显存占用；并在推理部署前支持将旁路增量 (α/r)·B A 无损合并入主权重，实现零额外推理延迟。请基于 nn.Module 实现完整的 LoRALinear 类，支持初始化恒等保护、高效低秩前向与幂等 merge() / unmerge()。',
      formulas: [
        'h = x W_0^T + b + (α / r) · ((x A^T) B^T)',
        'Merge:   W_{merged} = W_0 + (α / r) · (B A)   ⇒   推理期零额外算子与延迟',
        '初始化契约:   A ~ 𝒩(0, σ^2),   B = 0   ⇒   t = 0 时 ΔW = B A = 0',
      ],
      tensorContract: [
        { name: 'base_weight', shape: '(d_out, d_in)', desc: '冻结的预训练线性层主权重（内部需 clone 隔离）' },
        { name: 'base_bias', shape: '(d_out,) | None', desc: '可选预训练偏置向量' },
        { name: 'r, alpha', shape: 'int, float', desc: '低秩秩数 r (>= 0) 与缩放超参 alpha，scaling = alpha / r (r > 0)' },
        { name: 'lora_A, lora_B', shape: '(r, d_in), (d_out, r)', desc: 'A 非零随机初始化，B 必须严格全零初始化' },
        { name: 'forward(x)', shape: '(..., d_in) -> (..., d_out)', desc: '支持 2D/3D 任意前导维度输入' },
      ],
      constraints: [
        '初始化完成后 lora_B 必须全为 0，确保未经训练时 LoRALinear(x) 与原基础线性层输出完全一致。',
        '未合并态前向必须按 ((x @ A^T) @ B^T) * scaling 顺序计算以维持 O(r·(d_in + d_out)) 低秩复杂度，不可在每次前向中显式构造完整的 B @ A 稠密矩阵。',
        'merge() 与 unmerge() 必须严格幂等：连续调用两次 merge() 不得重复叠加增量，连续调用 unmerge() 不得重复扣减，且 self.merged 标志位准确同步。',
        '当 r == 0 时退化为纯基础线性层，merge() / unmerge() 安全空操作。',
      ],
      starterCode: `import math
import torch
import torch.nn as nn
import torch.nn.functional as F

class LoRALinear(nn.Module):
    def __init__(
        self,
        base_weight: torch.Tensor,
        base_bias: torch.Tensor | None,
        r: int,
        alpha: float,
    ):
        super().__init__()
        # 1. 保存克隆后的主权重与偏置（不原地污染外部传入张量）
        # 2. 初始化 self.r, self.alpha, self.scaling, self.merged = False
        # 3. r > 0 时初始化 self.lora_A (r, d_in) 非零随机，self.lora_B (d_out, r) 全零
        raise NotImplementedError

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        raise NotImplementedError

    def merge(self) -> None:
        raise NotImplementedError

    def unmerge(self) -> None:
        raise NotImplementedError
`,
      tests: [
        {
          name: '零初始化恒等性校验（初始输出严格等于基座层）',
          hidden: false,
          code: `torch.manual_seed(111)
d_in, d_out, r, alpha = 32, 24, 4, 8.0
w0 = torch.randn(d_out, d_in) * 0.2
b0 = torch.randn(d_out) * 0.1
layer = LoRALinear(w0, b0, r=r, alpha=alpha)
assert_shape(layer.lora_A, (r, d_in), "lora_A")
assert_shape(layer.lora_B, (d_out, r), "lora_B")
assert_tensor_close(layer.lora_B, torch.zeros(d_out, r), atol=1e-7, label="lora_B_init_zero")
assert float(layer.lora_A.abs().sum().item()) > 0.0, "lora_A 不应全零，否则反向传播产生对称死梯度"
x = torch.randn(2, 5, d_in)
y_init = layer(x)
y_base = F.linear(x, w0, b0)
err = assert_tensor_close(y_init, y_base, atol=1e-6, label="init_identity")
_case_note = f"lora_B 零初始化恒等性通过，max_abs_err = {err:.2e}"`,
        },
        {
          name: '非零低秩适配权重前向精度与 alpha/r 缩放验证',
          hidden: false,
          code: `torch.manual_seed(112)
d_in, d_out, r, alpha = 20, 16, 4, 12.0
w0 = torch.randn(d_out, d_in) * 0.1
b0 = torch.randn(d_out) * 0.1
layer = LoRALinear(w0, b0, r=r, alpha=alpha)
layer.lora_A = nn.Parameter(torch.randn(r, d_in) * 0.3)
layer.lora_B = nn.Parameter(torch.randn(d_out, r) * 0.3)
x = torch.randn(3, 6, d_in)
y = layer(x)
ref_w = w0 + (alpha / r) * (layer.lora_B @ layer.lora_A)
ref = F.linear(x, ref_w, b0)
err = assert_tensor_close(y, ref, atol=1e-5, label="lora_forward")
_case_note = f"低秩分支与 alpha/r={alpha/r:.1f} 缩放精度对齐，max_abs_err = {err:.2e}"`,
        },
        {
          name: '核心工程不变量：merge() 严格等价且双次调用幂等',
          hidden: false,
          code: `torch.manual_seed(113)
d_in, d_out, r, alpha = 24, 18, 6, 12.0
w0 = torch.randn(d_out, d_in) * 0.2
w0_snapshot = w0.clone()
b0 = torch.randn(d_out)
layer = LoRALinear(w0, b0, r=r, alpha=alpha)
layer.lora_A = nn.Parameter(torch.randn(r, d_in) * 0.25)
layer.lora_B = nn.Parameter(torch.randn(d_out, r) * 0.25)
x = torch.randn(2, 4, d_in)
y_before = layer(x)
layer.merge()
assert layer.merged is True, "merge() 后 self.merged 应为 True"
assert_tensor_close(w0, w0_snapshot, atol=1e-7, label="caller_w0_untouched")
y_merged_1 = layer(x)
layer.merge()  # 幂等第二次调用
y_merged_2 = layer(x)
err1 = assert_tensor_close(y_merged_1, y_before, atol=1e-5, label="merged_vs_unmerged")
err2 = assert_tensor_close(y_merged_2, y_before, atol=1e-5, label="idempotent_merge")
_case_note = f"merge 零误差合并且双调幂等，max_abs_err = {max(err1, err2):.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '在 __init__ 中通过 self.weight = nn.Parameter(base_weight.clone(), requires_grad=False) 保存隔离副本；lora_A 可用高斯或 Kaiming 尺度初始化（1 / sqrt(in_features)），lora_B 必须全零 torch.zeros(d_out, r)。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '以 70B 模型单层 8192×8192 投影矩阵为例，r=16 的 LoRA 仅新增 2×8192×16 = 262K 参数（原矩阵的 0.39%），AdamW 优化器状态显存同步压缩 250 倍以上；合并后推理延迟与吞吐与原始基座模型完全持平。',
      kernelDiffs: [
        {
          tag: 'Punica / S-LoRA SGMV 多租户核',
          title: 'Segmented Gather MatMul 单批混跑百级客户 LoRA 适配器',
          teaching: '教学版假定整个 Batch 共用同一套 (lora_A, lora_B)，多租户在线服务下既无法统一合并，也无法按请求逐条循环。',
          production: 'S-LoRA / vLLM Punica 在显存中仅驻留 1 份冻结基座权重跑主干大 GEMM，同时以 Segmented Gather Matrix Multiplication（SGMV）按请求索引直接从统一权重池聚集各自低秩矩阵并并行累加。',
          gain: '单卡并发服务 50–100+ 租户适配器 · 吞吐逼近单模型',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · 初始化对称性',
          q: '为什么是 A 随机初始化、B 全零初始化？如果 A 和 B 都全零，或者 A 全零、B 随机初始化会怎样？',
          a: '若 A、B 同为全零，反向传播时 dL/dA = B^T · g = 0 且 dL/dB = g · A^T = 0，产生永久鞍点死锁、权重永远无法更新。只要恰有一侧非零、另一侧为零（通常 A 非零 B 为零），第 1 步即保证初始输出不变且 B 获得非零梯度，第 2 步起 A 也随之更新。',
          trap: '常见失误：只说“为了让初始增量为 0”，忽略双全零导致的梯度死锁机制。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       12. dpo-grpo-loss
       ======================================================================== */
    {
      id: 'arena-12',
      no: 12,
      slug: 'dpo-grpo-loss',
      title: 'DPO 偏好优化与 GRPO / DAPO Token 级策略对齐损失',
      subtitle: 'DPO & GRPO / DAPO Objective (Token-Level Mask, Asymmetric Clip-Higher & k3 KL)',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'learn', 'prep'],
      companies: ['DeepSeek', '字节 Seed', 'OpenAI', '阿里通义'],
      frequency: 5,
      estMins: 25,
      relatedRoutes: [
        { label: '大厂面经 · DPO 隐式奖励推导', href: '#/interviews?qid=iv-21' },
        { label: '大厂面经 · GRPO 与 DAPO 演进', href: '#/interviews?qid=iv-22' },
        { label: 'RLVR / GRPO / DAPO 深度专题', href: '#/deep/rlvr-grpo' },
        { label: 'GRPO 组相对策略优化', href: '#/tech/grpo' },
        { label: '模型结构 · DeepSeek-R1', href: '#/kb/deepseek-r1' },
      ],
      problemDesc:
        '大模型后训练对齐已从四模型 PPO 演进出两条轻量化核心范式：面向成对偏好数据的离线对齐目标 DPO（Rafailov et al. 2023），以及 DeepSeek-R1 与字节 Seed DAPO（Yu et al. 2025）用来激发长思维链推理能力的无 Critic 在线强化学习目标 GRPO / DAPO。请分别实现 dpo_loss 与升级版 grpo_loss：后者需同时兼容 2D 序列级 (B, G) 与 3D Token 级 (B, G, T) 输入，支持 response_mask 全局 Token 级去长度偏置归一、DAPO 非对称 Clip-Higher 截断（clip_eps_high）以及 Schulman k3 非负 KL 惩罚。',
      formulas: [
        'r_w = β (log π_θ(y_w) − log π_{ref}(y_w))   ;   L_{DPO} = −mean(log σ(r_w − r_l))',
        'A_{i,g} = (R_{i,g} − mean_g(R_i)) / (std_g(R_i) + ε)   ;   ρ = exp(log π_{new} − log π_{old})',
        'D_{KL}^{k3} = exp(log π_{ref} − log π_{new}) − (log π_{ref} − log π_{new}) − 1 ≥ 0',
        'L_{GRPO/DAPO} = − (Σ m · [min(ρ A, clip(ρ, 1−ε_{low}, 1+ε_{high}) A) − β_{KL} D_{KL}^{k3}]) / max(1, Σ m)',
      ],
      tensorContract: [
        { name: 'dpo_loss 输入', shape: '4 个 (B,) float 张量', desc: '策略与参考模型在 chosen / rejected 响应上的对数概率，以及温度系数 beta' },
        { name: 'dpo_loss 返回', shape: '(loss, mean_chosen_r, mean_rejected_r)', desc: '标量 DPO 损失与批次平均隐式奖励' },
        { name: 'new_logps, old_logps, ref_logps', shape: '(B, G) 或 (B, G, T)', desc: 'B 个提示词、每组 G 条回复的序列级或逐 Token 新策略 / 旧策略 / 参考策略对数概率' },
        { name: 'rewards', shape: '(B, G)', desc: '每条采样回复获得的标量规则或模型奖励' },
        { name: 'response_mask', shape: '(B, G, T) | (B, G) | None', desc: '可选有效回复掩码（1/True 表示有效回复 token，0/False 表示 Prompt 或 Padding）' },
        { name: 'clip_eps, clip_eps_high', shape: 'float, float | None', desc: '下界裁剪 ε_low 与 DAPO 非对称上界裁剪 ε_high（为 None 时退化为对称 clip_eps）' },
        { name: 'grpo_loss 返回', shape: '(loss, advantages)', desc: 'loss 为标量张量，advantages 形状 (B, G) 为组内相对优势' },
      ],
      constraints: [
        'DPO 必须使用数值稳定的 F.logsigmoid(margins)（或等价 logaddexp），严禁写 -torch.log(torch.sigmoid(margins))，否则极端负 Margin（如 -1000）会下溢产生 Inf。',
        'GRPO 组内标准差统一采用总体标准差 unbiased=False（沿 dim=-1 计算），且分母加 eps 防止组内全相同奖励（std=0）除零产生 NaN。',
        '当输入为 3D (B, G, T) 时，须将 (B, G) 优势广播至 (B, G, 1)，并按 response_mask 全局有效 token 总数归一化（DAPO Token-Level Loss），而非先按单条回复求均值再平均。',
        '被 response_mask 屏蔽（0/False）的位置即使存在极大异常对数概率差（如 ±1e3），也不得因 exp 溢出再乘 0 引发 NaN；当掩码全为 0 时安全返回 loss = 0.0。',
        '当传入 clip_eps_high 时（如 DAPO 经典配置 clip_eps=0.2, clip_eps_high=0.28），重要性比率 ρ 裁剪区间必须为 [1 - clip_eps, 1 + clip_eps_high]。',
      ],
      starterCode: `import torch
import torch.nn.functional as F

def dpo_loss(
    policy_chosen_logps: torch.Tensor,
    policy_rejected_logps: torch.Tensor,
    ref_chosen_logps: torch.Tensor,
    ref_rejected_logps: torch.Tensor,
    beta: float = 0.1,
) -> tuple[torch.Tensor, torch.Tensor, torch.Tensor]:
    """
    计算数值稳定 DPO 损失与平均隐式奖励
    返回: (loss, chosen_rewards_mean, rejected_rewards_mean)
    """
    raise NotImplementedError

def grpo_loss(
    new_logps: torch.Tensor,
    old_logps: torch.Tensor,
    ref_logps: torch.Tensor,
    rewards: torch.Tensor,
    response_mask: torch.Tensor | None = None,
    clip_eps: float = 0.2,
    clip_eps_high: float | None = None,
    kl_beta: float = 0.04,
    eps: float = 1e-8,
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    计算 GRPO / DAPO 策略优化损失与组内归一化优势（unbiased=False, Schulman k3 KL）
    支持 2D (B, G) 序列级与 3D (B, G, T) Token-Level Mask 输入及非对称 Clip-Higher 截断
    返回: (loss, advantages)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: 'DPO 损失、隐式奖励与极端负 Margin（-1000）防下溢校验',
          hidden: false,
          code: `torch.manual_seed(121)
B = 8
pi_w = -torch.rand(B) * 20.0
pi_l = -torch.rand(B) * 20.0
ref_w = -torch.rand(B) * 20.0
ref_l = -torch.rand(B) * 20.0
loss, rw_m, rl_m = dpo_loss(pi_w, pi_l, ref_w, ref_l, beta=0.1)
rw = 0.1 * (pi_w.numpy().astype(np.float64) - ref_w.numpy().astype(np.float64))
rl = 0.1 * (pi_l.numpy().astype(np.float64) - ref_l.numpy().astype(np.float64))
ref_loss = float(np.mean(np.logaddexp(0.0, -(rw - rl))))
err_l = assert_tensor_close(loss, ref_loss, atol=1e-5, label="dpo_loss")
assert_tensor_close(rw_m, float(np.mean(rw)), atol=1e-5, label="chosen_reward")
assert_tensor_close(rl_m, float(np.mean(rl)), atol=1e-5, label="rejected_reward")
# 极端负 Margin (-1000) 防下溢
loss_ext, _, _ = dpo_loss(
    torch.tensor([-10000.0, -10.0]), torch.tensor([0.0, -10.0]),
    torch.tensor([0.0, -10.0]), torch.tensor([0.0, -10.0]), beta=0.1
)
expected_ext = (1000.0 + math.log(2.0)) / 2.0
err_e = assert_tensor_close(loss_ext, expected_ext, atol=1e-3, label="extreme_neg_margin")
_case_note = f"DPO 数值与 -1000 极端 Margin 均稳定对齐，err = {err_l:.2e} / {err_e:.2e}"`,
        },
        {
          name: 'GRPO 2D 序列级组内相对优势与 Schulman k3 KL 校验',
          hidden: false,
          code: `torch.manual_seed(123)
B, G = 3, 6
new_lp = -torch.rand(B, G) * 5.0
old_lp = new_lp + torch.randn(B, G) * 0.15
ref_lp = new_lp + torch.randn(B, G) * 0.2
rewards = torch.randn(B, G)
loss, adv = grpo_loss(new_lp, old_lp, ref_lp, rewards, clip_eps=0.2, kl_beta=0.04, eps=1e-8)
assert_shape(adv, (B, G), "advantages")
assert_tensor_close(adv.mean(dim=-1), torch.zeros(B), atol=1e-5, label="adv_zero_mean")
rn = rewards.numpy().astype(np.float64)
adv_ref = (rn - rn.mean(axis=-1, keepdims=True)) / (rn.std(axis=-1, ddof=0, keepdims=True) + 1e-8)
ratio = np.exp(new_lp.numpy().astype(np.float64) - old_lp.numpy().astype(np.float64))
surr = np.minimum(ratio * adv_ref, np.clip(ratio, 0.8, 1.2) * adv_ref)
lr = ref_lp.numpy().astype(np.float64) - new_lp.numpy().astype(np.float64)
kl = np.exp(lr) - lr - 1.0
ref_loss = float(-np.mean(surr - 0.04 * kl))
assert_tensor_close(adv, adv_ref, atol=1e-5, label="advantages")
err_l = assert_tensor_close(loss, ref_loss, atol=1e-5, label="grpo_2d_loss")
_case_note = f"2D GRPO 优势与 k3 KL 总损失精确对齐，err = {err_l:.2e}"`,
        },
        {
          name: 'DAPO 3D Token-Level Mask 全局去长度偏置与屏蔽隔离校验',
          hidden: false,
          code: `torch.manual_seed(125)
B, G, T = 2, 4, 6
new_lp = -torch.rand(B, G, T) * 2.0
old_lp = new_lp + torch.randn(B, G, T) * 0.12
ref_lp = new_lp + torch.randn(B, G, T) * 0.15
rewards = torch.tensor([[1.0, 0.0, 1.0, 0.0], [2.0, 1.0, 0.0, -1.0]])
# 构造显著不等长的有效回复掩码（长度分别为 1..6）
lengths = [[1, 6, 2, 5], [4, 2, 6, 1]]
mask = torch.zeros(B, G, T, dtype=torch.float32)
for b in range(B):
    for g in range(G):
        mask[b, g, :lengths[b][g]] = 1.0
# 在屏蔽位注入极大异常值，检验是否泄漏或触发 inf * 0 = NaN
new_lp_dirty = new_lp.clone()
old_lp_dirty = old_lp.clone()
ref_lp_dirty = ref_lp.clone()
inv = (mask == 0)
new_lp_dirty[inv] = 500.0
old_lp_dirty[inv] = -500.0
ref_lp_dirty[inv] = 1000.0
loss, adv = grpo_loss(
    new_lp_dirty, old_lp_dirty, ref_lp_dirty, rewards,
    response_mask=mask, clip_eps=0.2, clip_eps_high=0.28, kl_beta=0.04, eps=1e-8
)
# NumPy FP64 Token-Level 参考
rn = rewards.numpy().astype(np.float64)
adv_ref = (rn - rn.mean(axis=-1, keepdims=True)) / (rn.std(axis=-1, ddof=0, keepdims=True) + 1e-8)
m_np = mask.numpy().astype(np.float64)
d_old = np.where(m_np > 0, new_lp.numpy().astype(np.float64) - old_lp.numpy().astype(np.float64), 0.0)
d_ref = np.where(m_np > 0, ref_lp.numpy().astype(np.float64) - new_lp.numpy().astype(np.float64), 0.0)
ratio = np.exp(d_old)
adv3 = adv_ref[:, :, None]
surr = np.minimum(ratio * adv3, np.clip(ratio, 0.8, 1.28) * adv3)
kl = np.exp(d_ref) - d_ref - 1.0
per_tok = -(surr - 0.04 * kl)
ref_loss = float(np.sum(per_tok * m_np) / np.sum(m_np))
err = assert_tensor_close(loss, ref_loss, atol=1e-5, label="dapo_token_level_loss")
_case_note = f"3D Token-Level Mask 全局归一与屏蔽位防 NaN 精确对齐，err = {err:.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        'DPO 数值稳定的核心：margins = chosen_rewards - rejected_rewards，直接调用 loss = -F.logsigmoid(margins).mean()，避免先 sigmoid 再 log 引发浮点下溢。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        'DPO 无需独立奖励模型与在线 Rollout，显存占用仅为完整 PPO 的一半；GRPO 通过组内基线移除与策略等大的 Critic 网络（671B 规模直接省下数 TB 训练显存）；DAPO 进一步通过 Token-Level 全局归一化消除长短 CoT 长度偏置，并通过 Clip-Higher（如 ε_high=0.28 > ε_low=0.20）放宽低概率探索词元的上行空间，显著缓解长程 RLVR 熵坍塌。',
      kernelDiffs: [
        {
          tag: 'Fused Chunked LogProb + GRPO 核',
          title: 'LM Head 与在线 LogProb/GRPO 分块融合，不物化 (B·G, T, V) 巨型张量',
          teaching: '教学版假定已物化完整词表 logits 再切片提取 logp，在 V=152K、16K CoT 下单步 logits 激活即可占数十 GB 显存直接 OOM。',
          production: 'Liger-Kernel / verl 将隐藏态投影、在线 LogSumExp 与目标 token 的 GRPO/DAPO 损失和梯度分块融合计算，按序列块（如 1024 tokens）流式回传梯度。',
          gain: 'RLVR 峰值激活显存降 80–90% · 支持 32K+ 长思维链训练',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · DPO 退化风险',
          q: '实际用 DPO 微调时，为什么经常观察到 chosen 和 rejected 的绝对对数概率同时持续下降，只是差值 Margin 在扩大？',
          a: 'DPO 损失只约束 log π(y_w) - log π(y_l) 的相对差值；当被拒样本 y_l 与正样本 y_w 存在高词面重叠时，压低 y_l 梯度会连带把概率质量挤向数据分布外的长尾词元，导致 chosen 自身似然也被拖垮。工程上常叠加轻量 SFT NLL 正则项（如 RPO / CPO）锚定正样本似然。',
          trap: '常见失误：以为只要 DPO loss 下降，模型生成质量就一定持续提升。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       13. paged-attention
       ======================================================================== */
    {
      id: 'arena-13',
      no: 13,
      slug: 'paged-attention',
      title: 'PagedAttention 分页块表注意力与 Copy-on-Write 物理块管理',
      subtitle: 'PagedAttention Block-Table KV Gather, Variable Sequence Lengths & Copy-on-Write',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'prep', 'learn'],
      companies: ['vLLM / SGLang', 'NVIDIA', '字节 Seed', '阿里通义'],
      frequency: 5,
      estMins: 30,
      relatedRoutes: [
        { label: '大厂面经 · PagedAttention 与 CoW', href: '#/interviews?qid=iv-14' },
        { label: 'KV Cache 与 PagedAttention 深度专题', href: '#/deep/kv-serving' },
        { label: '推理系统与显存瓶颈', href: '#/tech/serving-systems' },
        { label: '模型结构 · Llama-3 8B', href: '#/kb/llama-3-8b' },
        { label: '研发故事 · 窗口拉长与账单变长', href: '#/story/3-05' },
      ],
      problemDesc:
        '传统推理框架为每条请求按 max_seq_len 预分配连续 KV 显存，导致高达 60%–80% 的预留与内部碎片浪费。vLLM 提出的 PagedAttention 借鉴操作系统虚拟内存分页机制，将物理 KV 显存切分为固定大小（block_size）的物理块池，通过每条请求独立的逻辑页表 block_tables 实现非连续存储与变长解码，并借助 Copy-on-Write（写时复制）在多分支并行采样/共享前缀场景实现物理块零拷贝复用。请实现 paged_attention_decode（分页解码注意力）与 cow_write_slot（写时复制物理块写入）。',
      formulas: [
        'logical_blk = ⌊t / B_{blk}⌋   ;   offset = t mod B_{blk}   ;   phys_blk = block_table[b, logical_blk]',
        's_{b,h,t} = (q_{b,h} · K_{phys_blk, ⌊h/g⌋, offset}^T) / √(D)   (0 ≤ t < L_b,  g = H_q / H_{kv})',
        'CoW:  ref[phys] > 1 ⇒ 分配新块 phys_{new}、深拷贝旧块、ref[phys] -= 1、ref[phys_{new}] = 1 后再写入',
      ],
      tensorContract: [
        { name: 'q', shape: '(B, H_q, D)', desc: '当前单步 Decode 的批量查询向量，支持 MHA 与 GQA（H_q % H_kv == 0）' },
        { name: 'k_cache, v_cache', shape: '(num_blocks, H_kv, block_size, D)', desc: '全局预分配的物理 KV 显存块池' },
        { name: 'block_tables', shape: '(B, max_num_blocks) int64', desc: '逻辑块号到物理块号的映射表（超出有效块数的尾部可能填 -1 占位）' },
        { name: 'context_lens', shape: '(B,) int64', desc: '每条请求的真实有效历史长度 L_b >= 1（末块可能未满）' },
        { name: 'cow_write_slot 输入', shape: '(block_table, ref_counts, k_cache, v_cache, token_pos, new_k, new_v, free_blocks)', desc: '逻辑页表 list[int]、引用计数 dict[int,int]、物理池、写入逻辑位置、新 KV (H_kv, D) 及空闲物理块队列 list[int]' },
        { name: 'cow_write_slot 返回', shape: '(new_block_table, new_ref_counts)', desc: '更新后的逻辑页表与引用计数（不原地修改调用方传入的 block_table/ref_counts 引用）' },
      ],
      constraints: [
        'paged_attention_decode 必须严格截断在 [0, context_lens[b]) 有效槽位内，严禁读取末块未填充尾槽中的垃圾/NaN 数据或越界访问 block_tables 中 -1 占位项。',
        '支持标准 GQA 头组映射：第 h 个 Query 头映射至第 h // (H_q // H_kv) 个 KV 头，且 Softmax 须在 FP32 下减去最大值防溢出。',
        'cow_write_slot 须正确区分三种写入路径：① 跨入新逻辑块（logical_blk == len(block_table)）从 free_blocks[0] 分配新块；② 共享块（ref_counts[old_phys] > 1）触发深拷贝克隆 + 递减旧块计数；③ 独占块（ref_counts[old_phys] == 1）直接原地写入零新块分配。',
        'CoW 触发时必须先完整拷贝旧物理块内容到新物理块，再覆盖写入 offset 槽位，确保旧物理块对父/兄弟序列零污染且新块完整继承该块内此前已写入的槽位。',
      ],
      starterCode: `import math
import torch

def paged_attention_decode(
    q: torch.Tensor,
    k_cache: torch.Tensor,
    v_cache: torch.Tensor,
    block_tables: torch.Tensor,
    context_lens: torch.Tensor,
) -> torch.Tensor:
    """
    PagedAttention 单步解码注意力（支持变长序列与 GQA 分组头）
    参数:
        q: (B, H_q, D)
        k_cache, v_cache: (num_blocks, H_kv, block_size, D)
        block_tables: (B, max_num_blocks) int64
        context_lens: (B,) int64，每条序列有效 KV 长度 L_b >= 1
    返回:
        out: (B, H_q, D)
    """
    raise NotImplementedError

def cow_write_slot(
    block_table: list[int],
    ref_counts: dict[int, int],
    k_cache: torch.Tensor,
    v_cache: torch.Tensor,
    token_pos: int,
    new_k: torch.Tensor,
    new_v: torch.Tensor,
    free_blocks: list[int],
) -> tuple[list[int], dict[int, int]]:
    """
    带 Copy-on-Write（写时复制）语义的物理 KV 槽位写入
    参数:
        block_table: 当前序列的逻辑块 -> 物理块列表
        ref_counts: 全局物理块引用计数 {phys_id: count}
        k_cache, v_cache: (num_blocks, H_kv, block_size, D) 全局物理块池（原地写入）
        token_pos: 本次写入的逻辑 token 下标（0-indexed）
        new_k, new_v: (H_kv, D) 当前步待写入的 K/V 向量
        free_blocks: 全局空闲物理块 ID 列表（分配时 pop(0)）
    返回:
        (updated_block_table, updated_ref_counts)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '非连续页表映射、变长序列与末块垃圾值防泄漏校验',
          hidden: false,
          code: `torch.manual_seed(131)
B, H, D, block_size, num_blocks = 3, 4, 16, 4, 12
k_cache = torch.full((num_blocks, H, block_size, D), float("nan"))
v_cache = torch.full((num_blocks, H, block_size, D), float("nan"))
# 3 条长度各异的序列：L = 6 (2块,末块半满), L = 3 (1块未满), L = 9 (3块,末块仅1槽)
lens = [6, 3, 9]
tables = [[7, 2, -1], [5, -1, -1], [10, 0, 4]]
q = torch.randn(B, H, D)
ref_outs = []
for b in range(B):
    L = lens[b]
    k_seq = torch.randn(H, L, D)
    v_seq = torch.randn(H, L, D)
    for t in range(L):
        phys = tables[b][t // block_size]
        off = t % block_size
        k_cache[phys, :, off, :] = k_seq[:, t, :]
        v_cache[phys, :, off, :] = v_seq[:, t, :]
    ref_b = F.scaled_dot_product_attention(
        q[b:b+1].unsqueeze(2), k_seq.unsqueeze(0), v_seq.unsqueeze(0), is_causal=False
    ).squeeze(0).squeeze(1)
    ref_outs.append(ref_b)
ref = torch.stack(ref_outs, dim=0)
out = paged_attention_decode(
    q, k_cache, v_cache,
    torch.tensor(tables, dtype=torch.long),
    torch.tensor(lens, dtype=torch.long),
)
assert_shape(out, (B, H, D), "paged_out")
err = assert_tensor_close(out, ref, atol=1e-5, label="paged_vs_contiguous")
_case_note = f"非连续分页与末块 NaN 垃圾槽严格隔离，max_abs_err = {err:.2e}"`,
        },
        {
          name: 'GQA 分组头（H_q=8, H_kv=2）变长混合批次解码精度',
          hidden: false,
          code: `torch.manual_seed(132)
B, Hq, Hkv, D, block_size, num_blocks = 2, 8, 2, 16, 4, 10
k_cache = torch.zeros(num_blocks, Hkv, block_size, D)
v_cache = torch.zeros(num_blocks, Hkv, block_size, D)
lens = [5, 11]
tables = [[3, 8, -1], [6, 1, 9]]
q = torch.randn(B, Hq, D)
ref_outs = []
for b in range(B):
    L = lens[b]
    ks = torch.randn(Hkv, L, D)
    vs = torch.randn(Hkv, L, D)
    for t in range(L):
        k_cache[tables[b][t // block_size], :, t % block_size, :] = ks[:, t, :]
        v_cache[tables[b][t // block_size], :, t % block_size, :] = vs[:, t, :]
    k_exp = ks.repeat_interleave(Hq // Hkv, dim=0).unsqueeze(0)
    v_exp = vs.repeat_interleave(Hq // Hkv, dim=0).unsqueeze(0)
    ref_b = F.scaled_dot_product_attention(q[b:b+1].unsqueeze(2), k_exp, v_exp, is_causal=False).squeeze(0).squeeze(1)
    ref_outs.append(ref_b)
out = paged_attention_decode(
    q, k_cache, v_cache,
    torch.tensor(tables, dtype=torch.long),
    torch.tensor(lens, dtype=torch.long),
)
err = assert_tensor_close(out, torch.stack(ref_outs, dim=0), atol=1e-5, label="paged_gqa")
_case_note = f"GQA (H_q={Hq}, H_kv={Hkv}) 分页解码对齐，max_abs_err = {err:.2e}"`,
        },
        {
          name: 'Copy-on-Write 共享块克隆隔离、独占原地写与跨块新分配',
          hidden: false,
          code: `torch.manual_seed(133)
Hkv, block_size, D, num_blocks = 2, 4, 8, 8
k_cache = torch.zeros(num_blocks, Hkv, block_size, D)
v_cache = torch.zeros(num_blocks, Hkv, block_size, D)
# 预填共享前缀 6 个 token 占用物理块 [1, 3]
prefix_k = torch.randn(Hkv, 6, D)
prefix_v = torch.randn(Hkv, 6, D)
for t in range(6):
    p = 1 if t < 4 else 3
    k_cache[p, :, t % 4, :] = prefix_k[:, t, :]
    v_cache[p, :, t % 4, :] = prefix_v[:, t, :]
parent_bt = [1, 3]
parent_b3_snap = k_cache[3].clone()
refs = {1: 2, 3: 2}
free = [5, 6, 7]
# 步骤1：子序列在 pos=6 (逻辑块1, 槽2) 写入 -> 物理块 3 ref=2 > 1，触发 CoW 克隆到块 5
nk6, nv6 = torch.randn(Hkv, D), torch.randn(Hkv, D)
child_bt, refs = cow_write_slot(parent_bt, refs, k_cache, v_cache, 6, nk6, nv6, free)
assert parent_bt == [1, 3], "不应原地修改父序列 block_table"
assert child_bt == [1, 5], f"CoW 应将逻辑块1重映射至块5，实际 {child_bt}"
assert refs[1] == 2 and refs[3] == 1 and refs[5] == 1, f"CoW 后引用计数错误：{refs}"
assert_tensor_close(k_cache[3], parent_b3_snap, atol=1e-7, label="parent_block_untouched")
assert_tensor_close(k_cache[5, :, :2, :], parent_b3_snap[:, :2, :], atol=1e-7, label="cow_inherited_slots")
assert_tensor_close(k_cache[5, :, 2, :], nk6, atol=1e-7, label="cow_written_slot")
# 步骤2：子序列在 pos=7 (逻辑块1, 槽3) 写入 -> 块 5 已独占 ref=1，原地写入零新分配
nk7, nv7 = torch.randn(Hkv, D), torch.randn(Hkv, D)
child_bt, refs = cow_write_slot(child_bt, refs, k_cache, v_cache, 7, nk7, nv7, free)
assert child_bt == [1, 5] and free == [6, 7], f"独占块应原地写入不消耗 free_blocks：{child_bt}, {free}"
# 步骤3：子序列在 pos=8 (新逻辑块2, 槽0) 写入 -> 消耗块 6
nk8, nv8 = torch.randn(Hkv, D), torch.randn(Hkv, D)
child_bt, refs = cow_write_slot(child_bt, refs, k_cache, v_cache, 8, nk8, nv8, free)
assert child_bt == [1, 5, 6] and refs[6] == 1 and free == [7], f"新块分配状态错误：{child_bt}, {refs}, {free}"
_case_note = "CoW 克隆隔离、独占零分配写入与跨块自动分配三路径全通过"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        'paged_attention_decode 中对每条序列 b 取出有效长度 L = int(context_lens[b].item())，计算所需逻辑块数 n_blks = (L + block_size - 1) // block_size，切片出有效物理块 ID phys_ids = block_tables[b, :n_blks].long()。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        'PagedAttention 将单条请求的显存碎片率从传统连续预分配的 60%–80% 压降至平均仅半个块（block_size=16 时 < 4%），在 Beam Search / Best-of-N 并行采样与系统提示词共享场景下，Copy-on-Write 进一步将公共前缀物理显存开销降低至 1/N，使有效并发 Batch Size 扩大 2–4 倍。',
      kernelDiffs: [
        {
          tag: '页表寻址融合零聚集拷贝',
          title: 'Kernel 内直接按 block_tables 间接寻址读取物理块，严禁实体拼接连续 KV',
          teaching: '教学版先通过 k_cache[phys_ids].reshape(...) 在显存中把散落物理块拷贝拼接为连续张量再做点积，带来 2× HBM 带宽浪费。',
          production: 'vLLM PagedAttention / FlashInfer Kernel 在线程块内直接读取 block_tables[b, blk_idx] 计算物理块基址指针，用异步拷贝（cp.async / TMA）将散落物理块直拉片上 Shared Memory 完成在线 Softmax，零连续缓冲区分配。',
          gain: '省去 100% KV 聚集拷贝 · Decode 带宽利用率 > 85%',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · Block Size 权衡',
          q: 'vLLM 默认常选 block_size = 16 或 32，为什么不选 1（内部碎片为零）也不选 256（更大连续读）？',
          a: 'block_size = 1 会使页表体积膨胀 16×、物理地址高度离散破坏 GPU 128B 缓存行与合并访存效率；而 block_size = 256 虽有利连续读，却会让平均每条请求的末块内部浪费达到 128 tokens，同时显著降低前缀共享与 Copy-on-Write 的命中粒度。16/32 是碎片率、页表开销与 GPU 向量化读取的帕累托最优点。',
          trap: '常见失误：只从内存碎片角度分析，忽略 GPU 内存事务合并与 Prefix Caching 粒度。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       14. stable-cross-entropy-backward
       ======================================================================== */
    {
      id: 'arena-14',
      no: 14,
      slug: 'stable-cross-entropy-backward',
      title: '数值稳定交叉熵（LogSumExp）与无 Autograd 手写解析反向传播',
      subtitle: 'Numerically Stable Cross-Entropy with SFT ignore_index Mask & Analytical dLogits',
      difficulty: 'medium',
      tier: 'pro',
      tracks: ['interview', 'learn', 'prep'],
      companies: ['OpenAI', '字节 Seed', 'DeepSeek', '阿里通义'],
      frequency: 5,
      estMins: 20,
      forbidCalls: ['cross_entropy', 'nll_loss', 'log_softmax'],
      relatedRoutes: [
        { label: '大厂面经 · Safe Softmax 与交叉熵梯度', href: '#/interviews?qid=iv-01' },
        { label: '大厂面经 · SFT 掩码隔离工程', href: '#/interviews?qid=iv-19' },
        { label: '解码器预训练基础', href: '#/tech/t1' },
        { label: '模型结构 · Qwen3-32B', href: '#/kb/qwen3-32b' },
        { label: '研发故事 · 从读书到放出权重', href: '#/story/1-01' },
      ],
      problemDesc:
        '交叉熵损失是语言模型预训练与监督微调（SFT）的终极监督信号。但在 SFT 中，Prompt 部分标签会被置为 ignore_index = -100 以仅对 Assistant 回复计算梯度；且在混合精度大词表下，直接算 log(softmax(z)) 极易触发上溢 Inf 或下溢 NaN。请在不依赖 autograd 且禁止调用 F.cross_entropy / F.nll_loss / F.log_softmax 的前提下，基于 LogSumExp 技巧同时手写前向标量损失与解析反向梯度 dLogits = ∂L / ∂z，并支持可选的 Label Smoothing。',
      formulas: [
        'LSE(z_i) = m_i + log(Σ_{v=1}^{V} exp(z_{i,v} − m_i))   ,   m_i = max_v z_{i,v}',
        'q_{i,v} = (1 − ε) · 𝟙[v = y_i] + ε / V   ;   L_i = −Σ_v q_{i,v} (z_{i,v} − LSE(z_i))',
        'L = (1 / N_{valid}) Σ_{y_i ≠ ignore} L_i   ;   ∂L / ∂z_{i,v} = 𝟙[y_i ≠ ignore] · (p_{i,v} − q_{i,v}) / N_{valid}',
      ],
      tensorContract: [
        { name: 'logits', shape: '(N, V)', desc: '展平后的批量词表未归一化打分矩阵' },
        { name: 'targets', shape: '(N,) int64', desc: '目标词元类别索引（Prompt / Padding 位置为 ignore_index）' },
        { name: 'ignore_index', shape: 'int', desc: '需从损失分母与梯度中屏蔽的标签值（默认 -100）' },
        { name: 'label_smoothing', shape: 'float', desc: '标签平滑系数 ε ∈ [0, 1)（默认 0.0）' },
        { name: 'return', shape: '(loss, dlogits)', desc: 'loss 为标量张量，dlogits 形状 (N, V) 为解析梯度 ∂loss / ∂logits' },
      ],
      constraints: [
        '禁止调用 F.cross_entropy、F.nll_loss 与 F.log_softmax，必须通过减行最大值 LogSumExp 手写实现。',
        '所有 targets[i] == ignore_index 的行不得计入有效样本分母 N_valid，且对应 dlogits[i, :] 必须严格全为 0（不可拿负数 -100 直接索引 logits 或传给 one_hot）。',
        '当整个批次所有样本均为 ignore_index（N_valid == 0）时，必须安全返回 (0.0, 全零张量)，绝不产生 0/0 NaN。',
        '无论输入 logits 幅值达到 ±1e4 或整体叠加任意大常数偏移，前向损失与解析梯度必须数值稳定且与中心有限差分误差 < 1e-4。',
      ],
      starterCode: `import torch
import torch.nn.functional as F

def stable_cross_entropy_with_grad(
    logits: torch.Tensor,
    targets: torch.Tensor,
    ignore_index: int = -100,
    label_smoothing: float = 0.0,
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    基于 LogSumExp 的数值稳定交叉熵前向 + 无 Autograd 手写解析反向梯度 dLogits
    参数:
        logits: (N, V) float
        targets: (N,) int64，等于 ignore_index 的位置不参与损失与梯度
        ignore_index: 屏蔽标签值（默认 -100）
        label_smoothing: 标签平滑系数 ε ∈ [0, 1)
    返回:
        loss: 标量 Tensor
        dlogits: (N, V) 解析梯度 ∂loss / ∂logits
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '前向对齐 F.cross_entropy 与解析梯度有限差分（Grad Check）校验',
          hidden: false,
          code: `torch.manual_seed(141)
N, V = 6, 9
logits = torch.randn(N, V) * 1.5
targets = torch.tensor([2, 0, 8, 4, 1, 7], dtype=torch.long)
loss, dlogits = stable_cross_entropy_with_grad(logits, targets, ignore_index=-100, label_smoothing=0.0)
assert_shape(dlogits, (N, V), "dlogits")
ref_loss = F.cross_entropy(logits, targets, ignore_index=-100)
err_l = assert_tensor_close(loss, ref_loss, atol=1e-5, label="ce_loss")
# 中心有限差分验算解析梯度（兼容 float32/float64 标量归约）
eps = 2e-3
z64 = logits.double()
num_grad = torch.zeros_like(z64)
for i in range(N):
    for j in range(V):
        v0 = float(z64[i, j].item())
        zp = z64.clone(); zp[i, j] = v0 + eps
        zm = z64.clone(); zm[i, j] = v0 - eps
        lp, _ = stable_cross_entropy_with_grad(zp, targets)
        lm, _ = stable_cross_entropy_with_grad(zm, targets)
        num_grad[i, j] = (float(lp.item()) - float(lm.item())) / (2.0 * eps)
err_g = assert_tensor_close(dlogits, num_grad, atol=5e-4, label="dlogits_vs_fd")
_case_note = f"前向误差={err_l:.2e}，全矩阵有限差分梯度误差={err_g:.2e}"`,
        },
        {
          name: 'SFT ignore_index=-100 屏蔽隔离与有效分母归一校验',
          hidden: false,
          code: `torch.manual_seed(142)
N, V = 6, 8
logits = torch.randn(N, V)
targets = torch.tensor([-100, -100, 3, 5, -100, 1], dtype=torch.long)
# 在被屏蔽的 Prompt 行注入极大异常值，验证不会影响损失且梯度严格全 0
logits_dirty = logits.clone()
logits_dirty[0] = 1e5
logits_dirty[1] = -1e5
logits_dirty[4] = 9999.0
loss, dlogits = stable_cross_entropy_with_grad(logits_dirty, targets, ignore_index=-100)
valid_idx = [2, 3, 5]
loss_clean, dlogits_clean = stable_cross_entropy_with_grad(logits[valid_idx], targets[valid_idx])
err_l = assert_tensor_close(loss, loss_clean, atol=1e-6, label="sft_masked_loss")
assert_tensor_close(dlogits[[0, 1, 4]], torch.zeros(3, V), atol=1e-7, label="ignored_rows_zero_grad")
err_g = assert_tensor_close(dlogits[valid_idx], dlogits_clean, atol=1e-6, label="valid_rows_grad")
_case_note = f"SFT Prompt 屏蔽行梯度严格为 0 且有效分母一致，err = {max(err_l, err_g):.2e}"`,
        },
        {
          name: '极端幅值（±1e4）与常数平移不变性防溢出校验',
          hidden: false,
          code: `torch.manual_seed(143)
N, V = 4, 7
logits = torch.randn(N, V) * 2.0
targets = torch.tensor([1, 4, 0, 6], dtype=torch.long)
l1, g1 = stable_cross_entropy_with_grad(logits, targets)
l2, g2 = stable_cross_entropy_with_grad(logits + 10000.0, targets)
l3, g3 = stable_cross_entropy_with_grad(logits - 10000.0, targets)
err_hi = assert_tensor_close(l2, l1, atol=1e-3, label="shift_plus_1e4")
err_lo = assert_tensor_close(l3, l1, atol=1e-3, label="shift_minus_1e4")
assert_tensor_close(g2, g1, atol=1e-4, label="grad_shift_plus")
assert_tensor_close(g3, g1, atol=1e-4, label="grad_shift_minus")
_case_note = f"±10000 平移无 Inf/NaN 且损失/梯度严格不变，err = {max(err_hi, err_lo):.2e}"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '先构造有效掩码 valid = (targets != ignore_index) 与有效计数 n_valid = int(valid.sum().item())；若 n_valid == 0 直接返回全零标量与 torch.zeros_like(logits)，并把屏蔽行目标替换为安全下标 0 再传给 F.one_hot。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '在大词表模型（如 Qwen3 V=152,064, B·T=8,192）下，仅 FP32 logits 与其梯度 dlogits 两张表就需 2 × 8192 × 152064 × 4 ≈ 9.97 GB 显存，往往成为单卡训练首要 OOM 来源。现代训练框架通过 Fused Linear Cross-Entropy（如 Liger-Kernel / Apple Cut Cross-Entropy）按 token 块在线融合 LM Head 投影与 (p - q) 原地覆盖梯度，避免物化全量 (N, V) logits。',
      kernelDiffs: [
        {
          tag: 'Fused Linear Cross-Entropy',
          title: '分块融合 LM Head 与交叉熵（Liger / Cut Cross-Entropy），消除 (N, V) 显存峰值',
          teaching: '教学版接收完整物化的 (N, V) logits 并单独分配等大的 probs、one_hot 与 dlogits 张量，152K 词表下显存爆炸。',
          production: 'Apple Cut Cross-Entropy 与 Liger-Kernel 将隐藏态 H (N, D) 按 1024-token 分块与 W_lm (V, D) 在片上即时乘出局部 logits，直接计算 LSE 与梯度并即时回传给 dH、dW_lm，HBM 永不落地完整 (N, V) 矩阵。',
          gain: '词表头峰值显存从 ~10 GB 压降至 < 400 MB（降 95%+）',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · 梯度推导直觉',
          q: '为什么交叉熵对 logits 的梯度化简后恰好等于 p - y（预测概率减去真实分布）？这在物理上意味着什么？',
          a: '对 L = log(Σ_k e^{z_k}) - z_y 求偏导：第一项导数为 e^{z_v} / Σ_k e^{z_k} = p_v，第二项导数为 -1[v=y]，相减即得 p_v - y_v。这表明正确类别的梯度恒在 [-1, 0]（拉高正确词元打分），错误类别恒在 [0, 1]（压低错误词元打分），且全行梯度和恒为 0，天然对 logits 整体常数漂移免疫。',
          trap: '常见失误：忘记除以有效样本数 N_valid，或搞反符号写成 y - p。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       15. group-quant-dequant
       ======================================================================== */
    {
      id: 'arena-15',
      no: 15,
      slug: 'group-quant-dequant',
      title: 'W4A16/INT4 分组量化反量化与 FP8 块级缩放（Tile Scaling）',
      subtitle: 'Groupwise Asymmetric/Symmetric INT4 (W4A16) & DeepSeek-V3 Blockwise FP8 E4M3 Scaling',
      difficulty: 'medium',
      tier: 'pro',
      tracks: ['interview', 'prep', 'learn'],
      companies: ['DeepSeek', 'NVIDIA', '阿里通义', '字节 Seed'],
      frequency: 5,
      estMins: 25,
      relatedRoutes: [
        { label: '大厂面经 · FP8 细粒度分块量化', href: '#/interviews?qid=iv-10' },
        { label: '大厂面经 · KV Cache 量化（FP8 / INT4）', href: '#/interviews?qid=iv-16' },
        { label: 'FP8 混合精度训练专题', href: '#/tech/fp8' },
        { label: '模型结构 · DeepSeek-V3', href: '#/kb/deepseek-v3' },
        { label: '研发故事 · 在成本结构上叠能力', href: '#/story/5-05' },
      ],
      problemDesc:
        '大语言模型激活与权重存在显著的离群通道（Outlier Channels），粗粒度的 Per-Tensor 量化会让绝大多数正常数值在统一缩放下丧失有效精度。现代推理与训练系统统一采用细粒度分组/分块量化：面向端侧与高并发解码的 W4A16（AWQ / GPTQ 按 group_size=128 独立计算缩放与零点），以及 DeepSeek-V3 FP8 训练/推理采用的 1×128 激活块与 128×128 权重块（E4M3FN Tile Scaling）。请实现 groupwise_int4_quant_dequant 与 fp8_tile_quant_dequant 两个核心量化算子。',
      formulas: [
        'Asym INT4 [0, 15]:  s = (max(w_g, 0) − min(w_g, 0)) / 15   ;   z = clamp(round(−w_{min} / s), 0, 15)   ;   ŵ = (q − z) · s',
        'Sym INT4 [−7, 7]:  s = max|w_g| / 7   ;   q = clamp(round(w_g / s), −7, 7)   ;   ŵ = q · s',
        'FP8 E4M3 Tile:  s_{r,c} = max|X_{tile}| / 448   ;   step(v) = 2^{max(⌊log_2|v|⌋, −6) − 3}   ;   X̂_{tile} = Q_{E4M3}(X_{tile} / s_{r,c}) · s_{r,c}',
      ],
      tensorContract: [
        { name: 'weight', shape: '(O, I)', desc: '待量化的 2D 权重矩阵，要求输入维 I 能被 group_size 整除（G = I // group_size）' },
        { name: 'group_size, symmetric', shape: 'int, bool', desc: '每组通道数（默认 128）及是否启用对称 [-7, 7] 模式（默认 False 为非对称 [0, 15]）' },
        { name: 'groupwise 返回', shape: '(q_weight, scales, zeros, dequant_weight)', desc: 'q_weight: (O, I) int8；scales, zeros: (O, G) float32；dequant_weight: (O, I) 同输入 dtype' },
        { name: 'x, tile_m, tile_n, fp8_max', shape: '(M, N), int, int, float', desc: '待块级 FP8 量化的 2D 矩阵（支持不可整除的任意 M, N），默认 fp8_max = 448.0' },
        { name: 'fp8_tile 返回', shape: '(dequant_x, scales)', desc: 'dequant_x: (M, N) 同输入 dtype；scales: (ceil(M/tile_m), ceil(N/tile_n)) float32' },
      ],
      constraints: [
        '非对称 INT4 必须满足零点锚定（w_min <= 0 <= w_max），确保精确浮点数 0.0 零误差可表示，且在全常量非零分组（如全为 3.0）上不会出现 w_max - w_min == 0 除零错误。',
        '全零分组或全零 FP8 瓦片的 scale 统一安全置为 1.0（量化值与反量化值严格为 0.0，绝不产生 NaN/Inf）。',
        'FP8 E4M3FN 瓦片模拟器须遵循 1 符号位 + 4 指数位（偏置 7，正常指数 [-6, 8]）+ 3 尾数位（含次正规步长 2^{-9}）与截断上界 fp8_max=448.0，并支持不能被 tile_m / tile_n 整除的边缘残块。',
        '单组量化理论最大重建误差必须满足 |w - w_hat| <= scale / 2 + 1e-5（INT4）与正常值相对误差 <= 6.25%（FP8 E4M3 3-bit 尾数上界）。',
      ],
      starterCode: `import math
import torch

def groupwise_int4_quant_dequant(
    weight: torch.Tensor,
    group_size: int = 128,
    symmetric: bool = False,
) -> tuple[torch.Tensor, torch.Tensor, torch.Tensor, torch.Tensor]:
    """
    W4A16 / INT4 分组量化与反量化
    参数:
        weight: (O, I) float，要求 I % group_size == 0
        group_size: 分组大小
        symmetric: False -> 非对称 uint4 [0, 15]（零点锚定）；True -> 对称 int4 [-7, 7]
    返回:
        (q_weight: int8 (O, I), scales: float32 (O, G), zeros: float32 (O, G), dequant_weight: (O, I))
    """
    raise NotImplementedError

def fp8_tile_quant_dequant(
    x: torch.Tensor,
    tile_m: int = 128,
    tile_n: int = 128,
    fp8_max: float = 448.0,
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    DeepSeek-V3 风格 2D/1D 分块 FP8 (E4M3FN) 量化与反量化（支持非整除边缘瓦片）
    参数:
        x: (M, N) float
        tile_m, tile_n: 瓦片行/列尺寸（例如 1x128 激活块或 128x128 权重块）
        fp8_max: E4M3FN 最大可表示正数（默认 448.0）
    返回:
        (dequant_x: (M, N), scales: float32 (ceil(M/tile_m), ceil(N/tile_n)))
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '非对称 W4A16（[0, 15]）整数范围、零点锚定与误差上界校验',
          hidden: false,
          code: `torch.manual_seed(151)
O, I, G = 4, 64, 16
w = torch.randn(O, I) * 0.5 + 0.3
w[0, 0] = 0.0  # 验证 0.0 精确可表示
qw, sc, zp, dq = groupwise_int4_quant_dequant(w, group_size=G, symmetric=False)
assert_shape(qw, (O, I), "q_weight")
assert_shape(sc, (O, I // G), "scales")
assert_shape(zp, (O, I // G), "zeros")
assert_shape(dq, (O, I), "dequant_weight")
q_np = qw.numpy()
assert int(q_np.min()) >= 0 and int(q_np.max()) <= 15, f"非对称 INT4 越界：[{q_np.min()}, {q_np.max()}]"
assert abs(float(dq[0, 0].item())) < 1e-6, f"零点锚定应使 0.0 零误差重建，实际 {float(dq[0, 0].item())}"
# 检验每组最大绝对误差 <= scale / 2 + 1e-5
diff = (w - dq).abs().reshape(O, I // G, G).max(dim=-1).values
assert bool((diff <= sc * 0.5 + 1e-5).all().item()), "重建误差超过理论半步长上界 scale/2"
_case_note = f"非对称 W4A16 范围 [0,15]、保零且全组误差 <= scale/2（最大误差 {float(diff.max().item()):.2e}）"`,
        },
        {
          name: '对称 INT4（[-7, 7]）与分组抗离群通道隔离验证',
          hidden: false,
          code: `torch.manual_seed(152)
O, I, G = 2, 32, 8
w = torch.randn(O, I) * 0.2
w_out = w.clone()
w_out[:, 0] = 50.0  # 仅在第 0 组注入极端离群通道
qw, sc, zp, dq = groupwise_int4_quant_dequant(w_out, group_size=G, symmetric=True)
q_np = qw.numpy()
assert int(q_np.min()) >= -7 and int(q_np.max()) <= 7, f"对称 INT4 越界：[{q_np.min()}, {q_np.max()}]"
assert_tensor_close(zp, torch.zeros(O, I // G), atol=1e-7, label="sym_zeros")
# 第 1..3 组不受第 0 组离群值 50.0 污染，误差仍保持极小（< 0.06）
clean_err = float((w_out[:, G:] - dq[:, G:]).abs().max().item())
assert clean_err < 0.06, f"非离群组被第 0 组离群值污染：max_err = {clean_err:.4f}"
# 离群值 50.0 本身应被精确还原（q=7, scale=50/7）
assert_tensor_close(dq[:, 0], torch.full((O,), 50.0), atol=1e-4, label="outlier_exact")
_case_note = f"对称 INT4 隔离离群通道生效，正常组 max_err = {clean_err:.2e}"`,
        },
        {
          name: 'DeepSeek-V3 FP8 E4M3 块级缩放（1×128 / 非整除 2D 瓦片）校验',
          hidden: false,
          code: `torch.manual_seed(153)
M, N = 5, 200  # 200 不能被 128 整除，测试残块
x = torch.randn(M, N) * 0.5
x[0, 0] = 100000.0  # 仅 (0, 0) 瓦片含极端离群尖峰，Per-Tensor 下会诱发正常通道 E4M3 次正规下溢归零
dq_tile, sc_tile = fp8_tile_quant_dequant(x, tile_m=1, tile_n=128, fp8_max=448.0)
assert_shape(dq_tile, (M, N), "fp8_dq")
assert_shape(sc_tile, (5, 2), "fp8_scales")
assert_tensor_close(sc_tile[0, 0], 100000.0 / 448.0, atol=1e-2, label="outlier_tile_scale")
# 其余未受离群值影响的正常元素（|x| > 0.1）应满足 E4M3 3-bit 尾数相对误差 <= 6.25%
normal_x = x[1:, :]
normal_dq = dq_tile[1:, :]
big_mask = normal_x.abs() > 0.1
rel_err = float(((normal_x - normal_dq).abs()[big_mask] / normal_x.abs()[big_mask]).max().item())
assert rel_err <= 0.063, f"FP8 E4M3 正常瓦片相对误差超标：{rel_err:.4f} > 6.25%"
# 对比粗粒度 Per-Tensor 量化（正常通道落入 E4M3 下溢区），细粒度 Tile MSE 应严格低至少 50 倍
dq_pt, _ = fp8_tile_quant_dequant(x, tile_m=M, tile_n=N, fp8_max=448.0)
mse_tile = float(((x[1:] - dq_tile[1:]) ** 2).mean().item())
mse_pt = float(((x[1:] - dq_pt[1:]) ** 2).mean().item())
assert mse_tile < mse_pt * 0.02, f"细粒度 1x128 Tile 应显著优于 Per-Tensor：{mse_tile:.3e} vs {mse_pt:.3e}"
_case_note = f"1x128 E4M3 正常瓦片最大相对误差={rel_err*100:.2f}%，MSE 比 Per-Tensor 降 {mse_pt/max(mse_tile,1e-12):.1f}×"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        'groupwise_int4_quant_dequant 先把 weight.float() 重塑为 (O, G, group_size)：非对称模式用 w_min = w_g.min(dim=-1, keepdim=True).values.clamp(max=0.0) 与 w_max = w_g.max(dim=-1, keepdim=True).values.clamp(min=0.0) 实现零点锚定，再算 scale = (w_max - w_min) / 15.0 并把 <= 0 处安全置 1.0。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '以 70B 模型为例，group_size=128 的 W4A16 仅在 4-bit 权重旁增加 2 个 FP16 元数据（scale + zero_point），有效比特宽为 4 + 32/128 = 4.25 bits/param（权重显存从 140 GB 压至 ~37 GB），Decode 阶段因受限于权重 HBM 带宽可获得近 3× 实测加速；而 DeepSeek-V3 的 1×128 / 128×128 FP8 Tile Scaling 在维持 BF16 级收敛精度的同时直接翻倍 H800 Tensor Core 峰值算力。',
      kernelDiffs: [
        {
          tag: 'Marlin / AWQ 寄存器位解包融合',
          title: '8 个 INT4 打包入 1 个 uint32 + LOP3/PRMT 指令寄存器即时反量化',
          teaching: '教学版把 INT4 存在 int8 张量里再整体反量化成完整 FP32 权重矩阵写回 HBM，完全抵消了 4-bit 压缩的显存带宽红利。',
          production: 'vLLM Marlin / TensorRT-LLM 将 8 个 4-bit 权重预交错打包进单个 uint32，加载到寄存器后用 PTX 位操作指令（lop3 / prmt）在 4 条指令内直接解包为 FP16 送入 Tensor Core MMA 流水线，绝不把反量化权重写回 HBM。',
          gain: 'Decode 权重带宽降 ~3.7× · 小 Batch 吞吐提速 2.8–3.5×',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · AWQ 激活感知保护',
          q: '同样是 W4A16 分组量化，为什么 AWQ（Activation-Aware Weight Quantization）比直接 Round-to-Nearest（RTN）精度高出一大截？',
          a: '研究发现决定量化误差的并不是权重本身绝对值最大的通道，而是对应“激活值长期偏大（约 1% 显著通道）”的权重列。AWQ 通过对显著通道乘以离线缩放因子 s > 1（并把 1/s 吸收进前层 RMSNorm/线性层）降低该通道相对量化步长，在不引入混合精度硬件分叉的前提下保护关键通道。',
          trap: '常见失误：误以为 AWQ 把 1% 权重单独存成 FP16（那是 LLM.int8() 的做法，AWQ 仍保持 100% 均匀 INT4 布局）。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       16. adamw-step-clip
       ======================================================================== */
    {
      id: 'arena-16',
      no: 16,
      slug: 'adamw-step-clip',
      title: 'AdamW 解耦权重衰减、偏置校正与全局梯度 L2 范数裁剪',
      subtitle: 'Decoupled Weight Decay AdamW Step, Bias Correction & Global L2 Gradient Clipping',
      difficulty: 'medium',
      tier: 'pro',
      tracks: ['interview', 'learn', 'prep'],
      companies: ['OpenAI', 'DeepSeek', 'Meta', '字节 Seed'],
      frequency: 5,
      estMins: 20,
      relatedRoutes: [
        { label: '大厂面经 · ZeRO 优化器显存核算', href: '#/interviews?qid=iv-09' },
        { label: '大厂面经 · 预训练 Loss Spike 与梯度裁剪', href: '#/interviews?qid=iv-11' },
        { label: '规模定律与训练稳定', href: '#/tech/t3' },
        { label: '模型结构 · Llama-3.1 405B', href: '#/kb/llama-3-1-405b' },
        { label: '研发故事 · 在成本结构上叠能力', href: '#/story/5-05' },
      ],
      problemDesc:
        'AdamW（Loshchilov & Hutter 2019）配合全局 L2 梯度范数裁剪（Global Grad Norm Clipping）是当今几乎所有千亿级大语言模型预训练与后训练的标准优化器底座。面试中极易踩坑的两大细节在于：① 将“解耦权重衰减”误写成向梯度叠加 λθ（退化为耦合 Adam+L2）；② 按单个参数张量各自裁剪梯度而非跨全部参数统一计算全局 L2 范数。请实现 clip_grad_norm_global 与 adamw_step（支持 Norm/Bias 衰减豁免掩码 decay_mask 与可选裁剪联动）。',
      formulas: [
        '‖g‖_2 = √(Σ_k Σ_j g_{k,j}^2)   ;   c = min(1,  max_norm / (‖g‖_2 + ε_c))   ;   g̃_k = c · g_k',
        'm_t = β_1 m_{t−1} + (1 − β_1) g̃_t   ;   v_t = β_2 v_{t−1} + (1 − β_2) g̃_t^2',
        'm̂_t = m_t / (1 − β_1^t)   ;   v̂_t = v_t / (1 − β_2^t)   ;   θ_t = (1 − η λ_k) θ_{t−1} − η · m̂_t / (√(v̂_t) + ε)',
      ],
      tensorContract: [
        { name: 'grads, max_norm, eps', shape: 'list[Tensor], float, float', desc: '全部参数的梯度张量列表、全局 L2 范数上限与防除零项（默认 1e-6）' },
        { name: 'clip_grad_norm_global 返回', shape: '(clipped_grads, total_norm)', desc: '等比例缩放后的梯度列表（不修改原输入）与裁剪前原始全局 L2 范数 float' },
        { name: 'params, grads, exp_avgs, exp_avg_sqs', shape: '4 个长度 K 的 list[Tensor]', desc: '当前参数、当前梯度、一阶矩 m_{t-1} 与二阶矩 v_{t-1}' },
        { name: 'step, lr, betas, eps, weight_decay', shape: 'int (>=1), float, (float,float), float, float', desc: '1-indexed 步数 t、学习率 η、动量超参 (β_1, β_2)、稳定项 ε 与权重衰减 λ' },
        { name: 'decay_mask, max_grad_norm', shape: 'list[bool] | None, float | None', desc: '可选逐张量衰减开关（False 豁免 Norm/Bias）及步进前全局梯度裁剪阈值' },
        { name: 'adamw_step 返回', shape: '(new_params, new_m, new_v, grad_norm)', desc: '更新后的参数/一阶矩/二阶矩列表以及裁剪前全局梯度范数' },
      ],
      constraints: [
        'clip_grad_norm_global 必须跨列表内全部参数张量联合求全局 L2 范数，且当 total_norm <= max_norm 时绝不可放大梯度（clip_coef 上限为 1.0）。',
        'AdamW 权重衰减必须严格与梯度解耦：直接对参数乘以 (1 - lr * wd_i)，严禁把 wd_i * param 加进梯度参与 m_t、v_t 估计。',
        '步数 step 为 1-indexed（t >= 1），一阶/二阶矩偏置校正分母分别为 1 - beta1**step 与 1 - beta2**step；所有矩估计与更新须在 FP32 下完成。',
        '两个函数均不得原地污染调用方传入的 params、grads、exp_avgs 与 exp_avg_sqs 张量。',
      ],
      starterCode: `import math
import torch

def clip_grad_norm_global(
    grads: list[torch.Tensor],
    max_norm: float,
    eps: float = 1e-6,
) -> tuple[list[torch.Tensor], float]:
    """
    跨全部参数张量计算全局 L2 梯度范数并在超过 max_norm 时等比例缩小
    返回:
        clipped_grads: list[torch.Tensor]（新张量，不原地修改输入）
        total_norm: float（裁剪前的全局 L2 范数）
    """
    raise NotImplementedError

def adamw_step(
    params: list[torch.Tensor],
    grads: list[torch.Tensor],
    exp_avgs: list[torch.Tensor],
    exp_avg_sqs: list[torch.Tensor],
    step: int,
    lr: float = 1e-3,
    betas: tuple[float, float] = (0.9, 0.999),
    eps: float = 1e-8,
    weight_decay: float = 0.01,
    decay_mask: list[bool] | None = None,
    max_grad_norm: float | None = None,
) -> tuple[list[torch.Tensor], list[torch.Tensor], list[torch.Tensor], float]:
    """
    执行一步标准解耦权重衰减 AdamW 优化（可选全局梯度裁剪与 decay_mask 豁免）
    返回:
        (new_params, new_exp_avgs, new_exp_avg_sqs, grad_norm)
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '全局 L2 梯度范数裁剪：等比例缩放、零放大与不污染原输入',
          hidden: false,
          code: `g1 = torch.tensor([[3.0, 4.0]])    # norm^2 = 25
g2 = torch.tensor([12.0])          # norm^2 = 144 -> global norm = sqrt(169) = 13.0
g1_snap, g2_snap = g1.clone(), g2.clone()
clipped, norm = clip_grad_norm_global([g1, g2], max_norm=2.6, eps=1e-6)
assert abs(norm - 13.0) < 1e-5, f"裁剪前全局范数应为 13.0，实际 {norm}"
assert_tensor_close(g1, g1_snap, atol=1e-7, label="g1_untouched")
assert_tensor_close(g2, g2_snap, atol=1e-7, label="g2_untouched")
coef = 2.6 / (13.0 + 1e-6)
assert_tensor_close(clipped[0], g1 * coef, atol=1e-5, label="clipped_g1")
assert_tensor_close(clipped[1], g2 * coef, atol=1e-5, label="clipped_g2")
# 当 max_norm >= total_norm 时绝不可放大梯度
unclipped, norm2 = clip_grad_norm_global([g1, g2], max_norm=20.0)
assert abs(norm2 - 13.0) < 1e-5
assert_tensor_close(unclipped[0], g1, atol=1e-6, label="no_amplify_g1")
assert_tensor_close(unclipped[1], g2, atol=1e-6, label="no_amplify_g2")
_case_note = f"全局裁剪（13.0 -> 2.6）与未超限原样保留校验均通过"`,
        },
        {
          name: 'AdamW 多步轨迹（step=1..5）偏置校正与二阶矩精确对齐',
          hidden: false,
          code: `torch.manual_seed(162)
p = [torch.randn(4, 3), torch.randn(3)]
m = [torch.zeros_like(t) for t in p]
v = [torch.zeros_like(t) for t in p]
p_ref = [t.numpy().astype(np.float64).copy() for t in p]
m_ref = [np.zeros_like(a) for a in p_ref]
v_ref = [np.zeros_like(a) for a in p_ref]
lr, b1, b2, eps, wd = 3e-3, 0.9, 0.95, 1e-8, 0.1
for step in range(1, 6):
    gs = [torch.randn(4, 3), torch.randn(3)]
    p, m, v, _ = adamw_step(p, gs, m, v, step=step, lr=lr, betas=(b1, b2), eps=eps, weight_decay=wd)
    for k in range(2):
        gn = gs[k].numpy().astype(np.float64)
        p_ref[k] = p_ref[k] * (1.0 - lr * wd)
        m_ref[k] = b1 * m_ref[k] + (1.0 - b1) * gn
        v_ref[k] = b2 * v_ref[k] + (1.0 - b2) * (gn ** 2)
        mh = m_ref[k] / (1.0 - b1 ** step)
        vh = v_ref[k] / (1.0 - b2 ** step)
        p_ref[k] = p_ref[k] - lr * mh / (np.sqrt(vh) + eps)
err0 = assert_tensor_close(p[0], p_ref[0], atol=1e-5, label="adamw_p0_step5")
err1 = assert_tensor_close(p[1], p_ref[1], atol=1e-5, label="adamw_p1_step5")
assert_tensor_close(m[0], m_ref[0], atol=1e-5, label="adamw_m0")
assert_tensor_close(v[0], v_ref[0], atol=1e-5, label="adamw_v0")
_case_note = f"5 步完整 AdamW 轨迹精确对齐，max_abs_err = {max(err0, err1):.2e}"`,
        },
        {
          name: '核心不变量：解耦衰减 vs 耦合 L2 正则区分 + decay_mask 豁免 Norm/Bias',
          hidden: false,
          code: `# 构造零梯度：解耦 AdamW 仍精确衰减 p*(1 - lr*wd) 且 m=0, v=0；耦合 Adam+L2 会把 wd*p 混入 m/v 导致错误更新！
w_mat = torch.tensor([[2.0, -4.0], [1.0, 3.0]])
norm_w = torch.tensor([1.0, 1.0])
zeros_g = [torch.zeros_like(w_mat), torch.zeros_like(norm_w)]
m0 = [torch.zeros_like(w_mat), torch.zeros_like(norm_w)]
v0 = [torch.zeros_like(w_mat), torch.zeros_like(norm_w)]
new_p, new_m, new_v, gn = adamw_step(
    [w_mat, norm_w], zeros_g, m0, v0,
    step=1, lr=0.1, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.5,
    decay_mask=[True, False],
)
assert abs(gn) < 1e-7, f"零梯度范数应为 0，实际 {gn}"
assert_tensor_close(new_p[0], w_mat * (1.0 - 0.1 * 0.5), atol=1e-6, label="decoupled_wd_matrix")
assert_tensor_close(new_p[1], norm_w, atol=1e-6, label="exempt_norm_weight")
assert_tensor_close(new_m[0], torch.zeros_like(w_mat), atol=1e-7, label="zero_grad_zero_m")
assert_tensor_close(new_v[0], torch.zeros_like(w_mat), atol=1e-7, label="zero_grad_zero_v")
_case_note = "解耦权重衰减不污染动量且 decay_mask 精确豁免 Norm 权重"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        'clip_grad_norm_global 先累计全局平方和 total_sq = sum(float(g.float().pow(2).sum().item()) for g in grads)，开方得 total_norm；若 clip_coef = max_norm / (total_norm + eps) < 1.0 则逐张量乘以 clip_coef，否则仅 clone 原梯度返回。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '标准混合精度（BF16 + FP32 主权重）AdamW 每参数需要：2 B（BF16 权重）+ 2 B（BF16 梯度）+ 4 B（FP32 主权重）+ 4 B（FP32 一阶矩 m）+ 4 B（FP32 二阶矩 v）= 16 字节/参数（70B 模型光静态训练状态就需要 1.12 TB，这正是 ZeRO-1/2/3 与 FSDP 分片优化器状态的直接动因）。由于每步每个参数仅做少量浮点运算却需全量读写 4 份大张量，AdamW 是极典型的 Memory-Bound 访存密集算子。',
      kernelDiffs: [
        {
          tag: 'Fused Multi-Tensor AdamW',
          title: '单 CUDA Kernel 批量更新全部参数张量，消除数百次逐层启动与重复访存',
          teaching: '教学版对列表里每个参数逐一调用多次 Eager 算子（mul/add/sqrt/div），400 个参数张量会触发数千次 Kernel Launch 与多趟 HBM 往返。',
          production: 'PyTorch fused=True / Apex FusedAdam 将整个模型所有参数打包进扁平指针表，在单次 Multi-Tensor CUDA Kernel 中把 (p, g, m, v) 向量化读入寄存器，一次算完就地写回。',
          gain: '优化器步进延迟降 5–10× · HBM 带宽利用率 > 85%',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · AdamW vs Adam+L2 本质区别',
          q: '为什么说在自适应优化器（Adam）里，把 λθ 加到梯度里（L2 正则）与直接衰减权重（AdamW）完全不等价？',
          a: '在纯 SGD 中两者等价；但在 Adam 中，若把 λθ 加进梯度 g，它会同时进入分母二阶矩 √(v_t) 中被自适应除法抵消掉——梯度历史较大的参数受到的实际权重衰减会被大幅削弱，且衰减强度与学习率、梯度尺度纠缠不清。AdamW 将权重衰减与梯度估计解耦，保证所有非豁免参数以恒定比例 (1 - ηλ) 收缩。',
          trap: '常见失误：认为“AdamW 只是把 L2 正则移到后面写，数学近似一样”。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       17. lora-backward
       ======================================================================== */
    {
      id: 'arena-17',
      no: 17,
      slug: 'lora-backward',
      title: 'LoRA 低秩适配手写解析反向传播（dA / dB / dX）与有限差分验算',
      subtitle: 'LoRA Analytical Backward Pass (dA, dB, dX) & Central Finite-Difference Gradient Check',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'learn', 'prep'],
      companies: ['字节 Seed', '阿里通义', '微软', '智谱'],
      frequency: 5,
      estMins: 25,
      relatedRoutes: [
        { label: '大厂面经 · LoRA / QLoRA 秩与微调边界', href: '#/interviews?qid=iv-24' },
        { label: '配套手撕 · LoRA 前向与零延迟合并', href: '#/arena/lora-linear' },
        { label: '评测与微调决策矩阵', href: '#/tech/eval-finetune-matrix' },
        { label: '模型结构 · Llama-3 8B', href: '#/kb/llama-3-8b' },
        { label: '模型结构 · Qwen3-8B', href: '#/kb/qwen3-8b' },
      ],
      problemDesc:
        '大厂算法深水区面试常要求脱离 PyTorch autograd，白板手推并代码实现核心微调算子的解析反向传播，再用中心有限差分（Numerical Gradient Check）自证零求导错误。对于冻结基座 W_0 的 LoRA 线性层 Y = X W_0^T + s · (X A^T) B^T（s = α / r），请实现不物化稠密 ΔW 梯度的低秩解析前反向算子 lora_forward_backward，以及通用中心有限差分梯度验算工具 numerical_grad_check。',
      formulas: [
        'H = X A^T ∈ ℝ^{N × r}   ;   Y = X W_0^T + s · H B^T   (s = α / r)',
        'G_H = ∂L / ∂H = s · G B ∈ ℝ^{N × r}   ;   ∂L / ∂B = s · G^T H ∈ ℝ^{d_{out} × r}   ;   ∂L / ∂A = G_H^T X ∈ ℝ^{r × d_{in}}',
        '∂L / ∂X = G W_0 + G_H A   ;   ∂L / ∂θ_i ≈ (L(θ + ε e_i) − L(θ − ε e_i)) / (2ε)',
      ],
      tensorContract: [
        { name: 'x, grad_out', shape: '(..., d_in), (..., d_out)', desc: '支持 2D (N, d) 与 3D (B, T, d) 的前向输入 X 与上游回传梯度 G = ∂L/∂Y' },
        { name: 'w0', shape: '(d_out, d_in)', desc: '冻结基座线性权重（不计算 dW_0，但必须参与 dX 回传！）' },
        { name: 'lora_a, lora_b', shape: '(r, d_in), (d_out, r)', desc: '低秩适配降维矩阵 A 与升维矩阵 B' },
        { name: 'alpha, r', shape: 'float, int', desc: '缩放系数 α 与低秩秩数 r（r == 0 时退化为纯基座线性层）' },
        { name: 'lora_forward_backward 返回', shape: '(y, dX, dA, dB)', desc: '前向输出与三个精确解析梯度张量，形状分别与 Y / X / A / B 一致' },
        { name: 'numerical_grad_check(fn, tensor, eps)', shape: '(Callable, Tensor, float) -> Tensor', desc: '对任意形状张量逐元素施加 ±eps 中心扰动，返回与 tensor 同形的数值梯度' },
      ],
      constraints: [
        '严禁计算或物化稠密 (d_out, d_in) 矩阵 G^T @ X，必须借助中间低秩态 H = X A^T 与 G_H = s G B 维持 O(N·r·(d_in + d_out)) 低秩反向复杂度。',
        'dX 必须同时包含冻结基座项 G @ W_0 与低秩旁路项 G_H @ A——即使 W_0 冻结不更新，前层梯度仍必须通过 W_0 向底层继续反传。',
        '保留 float64 输入精度（当 x.dtype == torch.float64 时全程以 float64 计算，其余精度升至 float32 再转回），确保有限差分验算精度优于 1e-6。',
        'numerical_grad_check 不得原地修改传入 tensor，且须兼容任意维度（1D/2D/3D）并保持与输入相同的 dtype（避免实机 PyTorch 混合 dtype 报错）。',
      ],
      starterCode: `import torch

def lora_forward_backward(
    x: torch.Tensor,
    w0: torch.Tensor,
    lora_a: torch.Tensor,
    lora_b: torch.Tensor,
    grad_out: torch.Tensor,
    alpha: float,
    r: int,
) -> tuple[torch.Tensor, torch.Tensor, torch.Tensor, torch.Tensor]:
    """
    无 Autograd 手写 LoRA 前向与低秩解析反向传播 (y, dX, dA, dB)
    参数:
        x:        (..., d_in)
        w0:       (d_out, d_in) 冻结基座权重
        lora_a:   (r, d_in)
        lora_b:   (d_out, r)
        grad_out: (..., d_out) 上游梯度 ∂L/∂Y
        alpha, r: 缩放超参与秩数
    返回:
        (y, dX, dA, dB)
    """
    raise NotImplementedError

def numerical_grad_check(
    fn,
    tensor: torch.Tensor,
    eps: float = 1e-4,
) -> torch.Tensor:
    """
    通用中心有限差分梯度验算器: (fn(t + eps*e_i) - fn(t - eps*e_i)) / (2 * eps)
    参数:
        fn: 接收同形 Tensor 并返回标量 float 或 0D Tensor 的目标函数
        tensor: 待求数值梯度的输入张量（任意维度，不可原地修改）
        eps: 中心差分步长
    返回:
        与 tensor 同形同 dtype 的数值梯度张量
    """
    raise NotImplementedError
`,
      tests: [
        {
          name: '2D 批量输入前向与 dX / dA / dB 三向中心有限差分全量验算',
          hidden: false,
          code: `torch.manual_seed(171)
N, d_in, d_out, r, alpha = 4, 6, 5, 3, 6.0
x = torch.randn(N, d_in).double()
w0 = (torch.randn(d_out, d_in) * 0.3).double()
a = (torch.randn(r, d_in) * 0.4).double()
b = (torch.randn(d_out, r) * 0.4).double()
g_out = torch.randn(N, d_out).double()
y, dx, da, db = lora_forward_backward(x, w0, a, b, g_out, alpha=alpha, r=r)
assert_shape(y, (N, d_out), "y")
assert_shape(dx, (N, d_in), "dX")
assert_shape(da, (r, d_in), "dA")
assert_shape(db, (d_out, r), "dB")
# 用标量代理损失 L = sum(Y * g_out) 做三向有限差分检验（线性代理损失对任意 eps 零截断误差）
def loss_x(t): return (lora_forward_backward(t, w0, a, b, g_out, alpha, r)[0] * g_out).sum()
def loss_a(t): return (lora_forward_backward(x, w0, t, b, g_out, alpha, r)[0] * g_out).sum()
def loss_b(t): return (lora_forward_backward(x, w0, a, t, g_out, alpha, r)[0] * g_out).sum()
num_dx = numerical_grad_check(loss_x, x, eps=1e-2)
num_da = numerical_grad_check(loss_a, a, eps=1e-2)
num_db = numerical_grad_check(loss_b, b, eps=1e-2)
e_x = assert_tensor_close(dx, num_dx, atol=1e-3, label="dX_vs_fd")
e_a = assert_tensor_close(da, num_da, atol=1e-3, label="dA_vs_fd")
e_b = assert_tensor_close(db, num_db, atol=1e-3, label="dB_vs_fd")
_case_note = f"三向有限差分全对齐：dX={e_x:.2e}, dA={e_a:.2e}, dB={e_b:.2e}"`,
        },
        {
          name: '3D 序列张量 (B, T, d_in) 形状保持与基座+旁路双路径回传校验',
          hidden: false,
          code: `torch.manual_seed(172)
B, T, d_in, d_out, r, alpha = 2, 3, 5, 4, 2, 8.0
x = torch.randn(B, T, d_in).double()
w0 = (torch.randn(d_out, d_in) * 0.25).double()
a = (torch.randn(r, d_in) * 0.3).double()
b = (torch.randn(d_out, r) * 0.3).double()
g_out = torch.randn(B, T, d_out).double()
y, dx, da, db = lora_forward_backward(x, w0, a, b, g_out, alpha=alpha, r=r)
assert_shape(y, (B, T, d_out), "y_3d")
assert_shape(dx, (B, T, d_in), "dx_3d")
# 显式合并权重参考：Y = X @ (W0 + s B A)^T, dX = G @ (W0 + s B A)
w_eff = w0 + (alpha / r) * (b @ a)
ref_y = torch.matmul(x, w_eff.t())
ref_dx = torch.matmul(g_out, w_eff)
err_y = assert_tensor_close(y, ref_y, atol=1e-6, label="y_3d_ref")
err_dx = assert_tensor_close(dx, ref_dx, atol=1e-6, label="dx_3d_ref")
# 检验漏算基座项 W0 会立即暴露
dx_only_lora = torch.matmul(g_out, (alpha / r) * (b @ a))
assert float((dx - dx_only_lora).abs().max().item()) > 0.05, "dX 漏掉了冻结基座 W0 回传项"
_case_note = f"3D 序列前向与双路径 dX 精确对齐，err = {max(err_y, err_dx):.2e}"`,
        },
        {
          name: 'LoRA 初始化梯度动力学不变量：B=0 破死锁 vs 双全零死锁校验',
          hidden: false,
          code: `torch.manual_seed(173)
N, d_in, d_out, r, alpha = 5, 8, 6, 4, 8.0
x = torch.randn(N, d_in)
w0 = torch.randn(d_out, d_in) * 0.2
g_out = torch.randn(N, d_out)
# 情况1：标准初始化 A 非零、B 全零 -> 首步 dB != 0（有效启动），dA == 0，输出严格等于基座
a_nz = torch.randn(r, d_in) * 0.3
b_zero = torch.zeros(d_out, r)
y1, dx1, da1, db1 = lora_forward_backward(x, w0, a_nz, b_zero, g_out, alpha, r)
assert_tensor_close(y1, torch.matmul(x, w0.t()), atol=1e-6, label="init_y_base")
assert_tensor_close(da1, torch.zeros(r, d_in), atol=1e-6, label="step1_dA_zero")
assert float(db1.abs().max().item()) > 1e-2, "B=0, A!=0 时首步 dB 必须非零才能打破对称性"
# 情况2：反例双全零初始化 A=0, B=0 -> dA == 0 且 dB == 0 永久死锁
a_zero = torch.zeros(r, d_in)
_, _, da2, db2 = lora_forward_backward(x, w0, a_zero, b_zero, g_out, alpha, r)
assert_tensor_close(da2, torch.zeros(r, d_in), atol=1e-7, label="deadlock_dA")
assert_tensor_close(db2, torch.zeros(d_out, r), atol=1e-7, label="deadlock_dB")
_case_note = "标准零初始化首步启动与双全零梯度死锁定理均验证通过"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '先将任意前导维的 x 与 grad_out 展平为 2D：X_2d (N, d_in) 与 G_2d (N, d_out)，若 x.dtype == torch.float64 则保留 float64，否则升至 float32。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '传统自动微分框架若对低秩分支未作优化，会在计算图中为每层额外保留 x、x@A^T、dropout 掩码等多份激活；手动解析反向只需复用主干已保存的 X 与极小的 (N, r) 激活 H（r=16 时仅为原隐藏维 8192 的 0.2%），并完全免除 dW_0 的计算与存储，使反传 FLOPs 与激活显存同步大幅压缩。',
      kernelDiffs: [
        {
          tag: 'Unsloth 手写反向 + 零额外激活保存',
          title: '定制 torch.autograd.Function 复用主干输入 X 并融合计算 dA / dB / dX',
          teaching: 'PyTorch 默认自动微分在 QKV/MLP 的每条 LoRA 旁路都会重复保存输入副本与中间广播节点，引发额外激活显存拷贝。',
          production: 'Unsloth 将整个 QKV 或 SwiGLU+LoRA 封装为手写反向的 Triton/CUDA Function，前向仅保留 1 份主干激活 X（或反向即时重算 H = X A^T），反向按矩阵结合律最优顺序连算 G_H、dB、dA 与 dX。',
          gain: 'LoRA 训练速度提升 1.8–2.2× · 激活显存降 40–60%',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · 为什么冻结 W_0 仍要算 G @ W_0',
          q: '既然 LoRA 冻结了全部预训练基座权重 W_0（requires_grad=False），反向传播时能不能直接跳过 G @ W_0 只算低秩旁路梯度？',
          a: '绝对不能！冻结 W_0 只意味着不需要计算 ∂L / ∂W_0 = G^T @ X；但第 l 层的输出是第 l-1 层的梯度来源，∂L / ∂X = G @ W_0 + s · G @ B @ A 中绝大多数梯度能量来自 W_0。若跳过 G @ W_0，第 1 步 B=0 时前层收到零梯度、整个深层网络断流。',
          trap: '常见失误：混淆“参数不需要梯度（dW_0）”与“输入激活不需要回传梯度（dX）”。',
        },
      ],
      totalFollowUpCount: 3,
    },

    /* ========================================================================
       18. radix-prefix-cache
       ======================================================================== */
    {
      id: 'arena-18',
      no: 18,
      slug: 'radix-prefix-cache',
      title: 'RadixAttention 前缀树（Radix Tree）最长前缀匹配与 LRU 块淘汰',
      subtitle: 'SGLang RadixAttention Prefix Tree: Longest-Prefix Match, Edge Splitting & Pin-Aware LRU Eviction',
      difficulty: 'hard',
      tier: 'pro',
      tracks: ['interview', 'prep', 'learn'],
      companies: ['SGLang / LMSYS', 'DeepSeek', '字节 Seed', '阿里通义'],
      frequency: 5,
      estMins: 30,
      relatedRoutes: [
        { label: '大厂面经 · 前缀缓存与 RadixAttention', href: '#/interviews?qid=iv-16' },
        { label: 'KV Cache 推理系统深度专题', href: '#/deep/kv-serving' },
        { label: '推理系统与显存瓶颈', href: '#/tech/serving-systems' },
        { label: '配套手撕 · PagedAttention 分页块表', href: '#/arena/paged-attention' },
        { label: '模型结构 · DeepSeek-V3', href: '#/kb/deepseek-v3' },
      ],
      problemDesc:
        '在多轮对话、长系统提示词（System Prompt）、Few-Shot 示例与 Agent 树状思考场景下，不同请求之间往往共享数千至数万个相同前缀 token。SGLang 提出的 RadixAttention 用一棵压缩基数前缀树（Radix Tree）统一管理 GPU 上全部已计算的 KV Cache 槽位：新请求到达时自动查找最长公共前缀实现零重算复用，分叉时动态切分压缩边，在显存满载时按 LRU 淘汰未加锁（lock_ref == 0）的叶子分支，同时对正在执行计算的在途请求前缀加引用锁防止误淘。请纯 Python 实现完整的 RadixPrefixCache 类。',
      formulas: [
        'LCP(q, T) = argmax_{p ⊑ q,  p ∈ T} |p|   ⇒   TTFT 降为仅预填充增量后缀 q[|p|:]',
        '边分裂:  edge(u, v) = (k_{pre} ∥ k_{old})  ⇒  u → mid(k_{pre}) → { v(k_{old}),  w(k_{new}) }',
        'LRU 淘汰集合:  L_{evict} = { v ∈ T \\ {root} : children(v) = ∅  ∧  lock_ref(v) = 0 }   ;   v^* = argmin_{v ∈ L_{evict}} last_access(v)',
      ],
      tensorContract: [
        { name: 'max_tokens', shape: 'int', desc: '前缀树缓存允许保留的最大总 token 槽位数' },
        { name: 'match_prefix(token_ids)', shape: 'list[int] -> (matched_kv_ids, matched_len)', desc: '查找最长公共前缀（支持压缩边内部精确截断）并刷新命中路径 LRU 逻辑时钟' },
        { name: 'insert(token_ids, kv_ids)', shape: '(list[int], list[int]) -> int', desc: '写入序列（复用公共前缀原 kv_ids、边中分叉自动分裂、超容自动触发 LRU 淘汰），返回本次新增写入树中的 token 数' },
        { name: 'pin_prefix / unpin_prefix', shape: 'list[int] -> int', desc: '对匹配前缀路径加锁（lock_ref += 1，边内命中须先分裂再只锁前缀）与解锁，返回加/解锁前缀长度' },
        { name: 'evict(num_tokens)', shape: 'int -> int', desc: '按最久未访问（last_access 最小）循环淘汰未加锁叶子（含父节点级联成为新叶子），返回实际淘汰 token 数' },
        { name: 'cached_tokens', shape: '@property -> int', desc: '当前前缀树中实际保存的总 token 槽位数' },
      ],
      constraints: [
        '压缩边分裂时，已有公共前缀必须保留原先存入的 kv_ids（绝不覆写为新插入传入的副本），且分裂出的父/子两段须继承原节点的 lock_ref 与 last_access。',
        '请使用单调递增的逻辑时钟（self._clock += 1）作为 LRU 时间戳，确保确定性且不受系统时钟精度抖动影响；每次 match_prefix / insert / pin_prefix 均须刷新命中路径时间戳。',
        'insert 触发超容自动淘汰时，不得把刚刚新插入的节点自身立刻淘汰掉；且所有 lock_ref > 0 的在途受保护节点绝不可被淘汰。',
        '删除叶子节点后，若其父节点因此变成新叶子且 lock_ref == 0，须立即具备被后续淘汰轮次级联回收的资格；若所有剩余节点均已加锁，evict 须安全早停。',
      ],
      starterCode: `class RadixPrefixCache:
    def __init__(self, max_tokens: int):
        """
        SGLang 风格压缩基数前缀树 KV 缓存管理器
        参数:
            max_tokens: 缓存允许容纳的最大总 token 槽位数
        """
        raise NotImplementedError

    @property
    def cached_tokens(self) -> int:
        raise NotImplementedError

    def match_prefix(self, token_ids: list[int]) -> tuple[list[int], int]:
        """查找最长公共前缀，返回 (matched_kv_ids, matched_len)，并刷新命中路径 LRU 时间戳"""
        raise NotImplementedError

    def insert(self, token_ids: list[int], kv_ids: list[int]) -> int:
        """插入序列 (token_ids, kv_ids)，自动复用前缀/边分裂/超容 LRU 淘汰，返回新增 token 数"""
        raise NotImplementedError

    def pin_prefix(self, token_ids: list[int]) -> int:
        """锁定匹配前缀路径（lock_ref += 1，若命中边内部先分裂），返回锁定长度"""
        raise NotImplementedError

    def unpin_prefix(self, token_ids: list[int]) -> int:
        """释放匹配前缀路径引用锁（lock_ref = max(0, lock_ref - 1)），返回释放长度"""
        raise NotImplementedError

    def evict(self, num_tokens: int) -> int:
        """按 LRU 淘汰至少 num_tokens 个未加锁叶子 token（支持级联），返回实际淘汰 token 数"""
        raise NotImplementedError
`,
      tests: [
        {
          name: '压缩边插入、边内部分匹配与分裂后原始共享前缀 KV 复用',
          hidden: false,
          code: `cache = RadixPrefixCache(max_tokens=32)
n1 = cache.insert([1, 2, 3, 4], [10, 11, 12, 13])
assert n1 == 4 and cache.cached_tokens == 4, f"首次插入异常：{n1}, {cache.cached_tokens}"
# 边内部分匹配：仅匹配 [1, 2]
kv_m, l_m = cache.match_prefix([1, 2, 9, 9])
assert l_m == 2 and kv_m == [10, 11], f"边内部分匹配错误：{kv_m}, {l_m}"
assert cache.cached_tokens == 4, "只读匹配不应改变总缓存 token 数"
# 分叉插入 [1, 2, 5, 6]（故意传不同前缀 kv [99, 98]，必须复用原 [10, 11]）
n2 = cache.insert([1, 2, 5, 6], [99, 98, 25, 26])
assert n2 == 2 and cache.cached_tokens == 6, f"边分裂后新增数/总数错误：{n2}, {cache.cached_tokens}"
kv_a, la = cache.match_prefix([1, 2, 3, 4])
kv_b, lb = cache.match_prefix([1, 2, 5, 6])
assert la == 4 and kv_a == [10, 11, 12, 13], f"分支 A 受损：{kv_a}"
assert lb == 4 and kv_b == [10, 11, 25, 26], f"分支 B 未复用共享前缀原 KV：{kv_b}"
_case_note = "压缩边内匹配、分裂与共享前缀原始 KV 复用全部精确通过"`,
        },
        {
          name: '多轮 System Prompt 共享前缀与多级树状分支最长匹配',
          hidden: false,
          code: `cache = RadixPrefixCache(max_tokens=64)
sys_p = [100, 101, 102]
cache.insert(sys_p + [1, 2, 3], [1, 2, 3, 4, 5, 6])
cache.insert(sys_p + [1, 2, 9, 10], [99, 99, 99, 99, 99, 29, 30])
cache.insert(sys_p + [7, 8], [88, 88, 88, 37, 38])
# 总计: sys_p(3) + [1,2](2) + [3](1) + [9,10](2) + [7,8](2) = 10
assert cache.cached_tokens == 10, f"多级共享树总 token 应为 10，实际 {cache.cached_tokens}"
kv1, l1 = cache.match_prefix(sys_p + [1, 2, 9, 10, 999])
assert l1 == 7 and kv1 == [1, 2, 3, 4, 5, 29, 30], f"三级分支匹配错误：{kv1}, {l1}"
kv2, l2 = cache.match_prefix(sys_p + [7, 999])
assert l2 == 4 and kv2 == [1, 2, 3, 37], f"边内二次前缀匹配错误：{kv2}, {l2}"
kv0, l0 = cache.match_prefix([404, 405])
assert l0 == 0 and kv0 == [], f"无公共前缀应返回空：{kv0}, {l0}"
_case_note = "多级树状分支精确共享 10 槽且最长前缀命中率 100%"`,
        },
        {
          name: 'LRU 淘汰机制：match_prefix 刷新热点分支 + 超容精准淘汰最冷叶子',
          hidden: false,
          code: `cache = RadixPrefixCache(max_tokens=8)
cache.insert([1, 2, 3, 4], [10, 11, 12, 13])   # ts=1, total=4
cache.insert([1, 2, 5, 6], [10, 11, 15, 16])   # ts=2, total=6 (共享 [1,2] + 叶子 [3,4] + 叶子 [5,6])
# 刷新分支 [1,2,3,4] 使其成为热点 -> 此时 [5,6] 是最冷叶子
_, lm = cache.match_prefix([1, 2, 3, 4])       # ts=3
assert lm == 4
# 再插入 4 个新 token -> total=10 > max_tokens=8，自动淘汰 2 个最冷叶子 [5,6]
n_new = cache.insert([7, 8, 9, 10], [70, 71, 72, 73])
assert n_new == 4 and cache.cached_tokens == 8, f"超容自动淘汰后总数应为 8，实际 {cache.cached_tokens}"
assert cache.match_prefix([1, 2, 3, 4])[1] == 4, "热点分支 [1,2,3,4] 不应被误淘"
assert cache.match_prefix([7, 8, 9, 10])[1] == 4, "刚插入的新分支不应被自淘"
assert cache.match_prefix([1, 2, 5, 6])[1] == 2, "最冷叶子 [5,6] 应被淘汰，仅保留共享前缀 [1,2]"
_case_note = "LRU 刷新保热点、精准淘汰最冷叶子 [5,6] 并完整保留共享前缀"`,
        },
      ],
      hiddenTestCount: 2,
      hints: [
        '每个内部节点 _RadixNode 存储 key: tuple[int, ...]、value: list[int]、children: dict[int, _RadixNode]（以首 token 为键）、parent、lock_ref 与 last_access；维护单调自增逻辑时钟 self._clock 与总计数 self._cached_tokens。',
      ],
      totalHintCount: 3,
      referenceSolution: '',
      protectedOnServer: true,
      complexityNote:
        '压缩基数树将最长前缀匹配压至 O(L)（L 为查询长度，与树内总节点数几乎无关），并在多轮对话、Agent 工具调用与 Few-Shot 评测中实现高达 70%–95% 的前缀 KV 命中率，使首字延迟（TTFT）降低 3–10 倍。配合全局最小堆维护可淘汰叶子，单次淘汰复杂度可进一步从 O(N_nodes) 降至 O(log N_leaves)。',
      kernelDiffs: [
        {
          tag: '页粒度对齐（Page-Aligned Radix Tree）',
          title: '以 Page Size（如 16/64 tokens）为切分步长对齐 FlashInfer / FlashMLA 物理块',
          teaching: '教学版支持单 token 任意位置切分压缩边，在按块管理的 GPU 显存池中会导致块内碎片或额外的半块拷贝。',
          production: 'SGLang 生产实现支持 page_size 对齐模式：所有节点键长与分裂边界严格为 page_size 的整数倍，使前缀树节点直接映射整块物理 KV 指针，零块内搬运与完美兼容 FlashAttention-3 / FlashMLA 分页核。',
          gain: '树节点数缩减 16–64× · 零开销直连 Paged Attention 核',
        },
      ],
      totalKernelDiffCount: 3,
      followups: [
        {
          round: '一面 · RadixAttention vs vLLM Block Hash APC',
          q: 'SGLang 的 RadixAttention 前缀树与 vLLM 的块哈希自动前缀缓存（Automatic Prefix Caching, APC）在数据结构和灵活性上有什么差异？',
          a: 'vLLM APC 对每个固定长度（如 16 token）逻辑块计算内容+前序块链式哈希存入哈希表，实现简洁、查找 O(L/B)，但难以高效表达树形分支优先级与按前缀拓扑调度；RadixAttention 以显式前缀树维护全部活跃与历史请求拓扑，支持任意前缀切分与引用计数，并可驱动 Cache-Aware 调度器将共享同一子树前缀的请求聚批执行。',
          trap: '常见失误：以为 vLLM 的块哈希只对当前块本身做哈希（必须把父块哈希链式混入，否则相同片段出现在不同上下文开头会产生致命 KV 串味！）。',
        },
      ],
      totalFollowUpCount: 3,
    },
  ];

  root.SQX_ARENA_DATA = {
    version: '2.0.0',
    TRACK_META,
    SPRINT_SHEETS,
    PROBLEMS,
    getBySlug(slug) {
      return PROBLEMS.find((p) => p.slug === slug) || null;
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);

