"""Analytical KV-Cache byte calculators for MHA, GQA, MQA, and DeepSeek-style MLA.

Matches the reference formulas published in Sanqixian Model Atlas (https://sanqixian.com/#/labs?tab=attention):
- EQ.02 (MHA/GQA/MQA): Bytes_KV / token = 2 * L * n_kv * d_head * b_dtype
- EQ.03 (DeepSeek MLA): Bytes_MLA / token = L * (d_c + d_rope) * b_dtype
"""

from __future__ import annotations

import argparse
import json
from dataclasses import asdict, dataclass
from typing import Dict

DTYPE_BYTES: Dict[str, float] = {
    "bf16": 2.0,
    "fp16": 2.0,
    "fp8": 1.0,
    "int8": 1.0,
}

GIB = 1024**3
KIB = 1024


def gqa_kv_bytes_per_token(
    layers: int,
    num_kv_heads: int,
    head_dim: int = 128,
    dtype_bytes: float = 2.0,
) -> float:
    """Return KV-Cache bytes per token for standard MHA/GQA/MQA layers."""
    if layers <= 0 or num_kv_heads <= 0 or head_dim <= 0 or dtype_bytes <= 0:
        raise ValueError("All dimensions and dtype_bytes must be positive.")
    return 2.0 * layers * num_kv_heads * head_dim * dtype_bytes


def mla_kv_bytes_per_token(
    layers: int,
    d_c: int = 512,
    d_rope: int = 64,
    dtype_bytes: float = 2.0,
) -> float:
    """Return compressed KV-Cache bytes per token for Multi-Head Latent Attention (MLA).

    In DeepSeek-V2/V3 compressed inference, K and V share a single latent vector c_KV (dim d_c)
    plus a decoupled RoPE key component (dim d_rope), decoupling KV memory from head count.
    """
    if layers <= 0 or d_c <= 0 or d_rope < 0 or dtype_bytes <= 0:
        raise ValueError("layers, d_c, and dtype_bytes must be positive; d_rope >= 0.")
    return float(layers) * (d_c + d_rope) * dtype_bytes


@dataclass(frozen=True)
class KVComparison:
    layers: int
    num_q_heads: int
    num_gqa_kv_heads: int
    head_dim: int
    mla_dc: int
    mla_drope: int
    context_tokens: int
    dtype: str
    mha_kib_per_token: float
    gqa_kib_per_token: float
    mla_kib_per_token: float
    mha_total_gib: float
    gqa_total_gib: float
    mla_total_gib: float
    gqa_compression_vs_mha: float
    mla_compression_vs_mha: float
    mla_compression_vs_gqa: float


def compare_kv_mechanisms(
    *,
    layers: int = 61,
    num_q_heads: int = 128,
    num_gqa_kv_heads: int = 8,
    head_dim: int = 128,
    mla_dc: int = 512,
    mla_drope: int = 64,
    context_tokens: int = 131072,
    dtype: str = "bf16",
) -> KVComparison:
    """Compare single-stream KV Cache footprint across MHA, GQA, and MLA."""
    key = dtype.lower()
    if key not in DTYPE_BYTES:
        raise ValueError(f"Unsupported dtype '{dtype}'. Choose from {sorted(DTYPE_BYTES)}.")
    if num_gqa_kv_heads > num_q_heads:
        raise ValueError("num_gqa_kv_heads cannot exceed num_q_heads.")
    if context_tokens <= 0:
        raise ValueError("context_tokens must be positive.")

    b = DTYPE_BYTES[key]
    mha_b = gqa_kv_bytes_per_token(layers, num_q_heads, head_dim, b)
    gqa_b = gqa_kv_bytes_per_token(layers, num_gqa_kv_heads, head_dim, b)
    mla_b = mla_kv_bytes_per_token(layers, mla_dc, mla_drope, b)

    return KVComparison(
        layers=layers,
        num_q_heads=num_q_heads,
        num_gqa_kv_heads=num_gqa_kv_heads,
        head_dim=head_dim,
        mla_dc=mla_dc,
        mla_drope=mla_drope,
        context_tokens=context_tokens,
        dtype=key,
        mha_kib_per_token=round(mha_b / KIB, 3),
        gqa_kib_per_token=round(gqa_b / KIB, 3),
        mla_kib_per_token=round(mla_b / KIB, 3),
        mha_total_gib=round((mha_b * context_tokens) / GIB, 3),
        gqa_total_gib=round((gqa_b * context_tokens) / GIB, 3),
        mla_total_gib=round((mla_b * context_tokens) / GIB, 3),
        gqa_compression_vs_mha=round(mha_b / gqa_b, 2),
        mla_compression_vs_mha=round(mha_b / mla_b, 2),
        mla_compression_vs_gqa=round(gqa_b / mla_b, 2),
    )


def format_comparison_table(res: KVComparison) -> str:
    lines = [
        f"KV-Cache Mechanism Comparison ({res.layers} layers, {res.num_q_heads}Q, d_head={res.head_dim}, ctx={res.context_tokens:,}, {res.dtype.upper()})",
        "-" * 86,
        f"{'Mechanism':<26} {'Per-Token KV':>15} {'Single-Stream KV':>18} {'Compression vs MHA':>22}",
        "-" * 86,
        f"{'MHA (' + str(res.num_q_heads) + ' KV heads)':<26} {res.mha_kib_per_token:>11.2f} KiB {res.mha_total_gib:>14.2f} GiB {'1.00x (baseline)':>22}",
        f"{'GQA (' + str(res.num_gqa_kv_heads) + ' KV heads)':<26} {res.gqa_kib_per_token:>11.2f} KiB {res.gqa_total_gib:>14.2f} GiB {res.gqa_compression_vs_mha:>21.2f}x",
        f"{'MLA (dc=' + str(res.mla_dc) + '+dr=' + str(res.mla_drope) + ')':<26} {res.mla_kib_per_token:>11.2f} KiB {res.mla_total_gib:>14.2f} GiB {res.mla_compression_vs_mha:>21.2f}x",
        "-" * 86,
        f"MLA saves {res.mla_compression_vs_gqa:.2f}x additional KV memory over {res.num_gqa_kv_heads}-head GQA.",
    ]
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Compare MHA, GQA, and MLA KV-Cache memory footprints."
    )
    parser.add_argument("--layers", type=int, default=61, help="Number of attention layers (default: 61, DeepSeek-V3)")
    parser.add_argument("--heads", type=int, default=128, help="Number of query heads (default: 128)")
    parser.add_argument("--head-dim", type=int, default=128, help="Per-head dimension (default: 128)")
    parser.add_argument("--gqa-kv", type=int, default=8, help="Number of GQA KV heads (default: 8)")
    parser.add_argument("--mla-dc", type=int, default=512, help="MLA KV latent dimension d_c (default: 512)")
    parser.add_argument("--mla-drope", type=int, default=64, help="MLA decoupled RoPE dim d_rope (default: 64)")
    parser.add_argument("--ctx", type=int, default=131072, help="Context length in tokens (default: 131072)")
    parser.add_argument("--dtype", choices=sorted(DTYPE_BYTES), default="bf16", help="KV precision (default: bf16)")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args(argv)

    res = compare_kv_mechanisms(
        layers=args.layers,
        num_q_heads=args.heads,
        num_gqa_kv_heads=args.gqa_kv,
        head_dim=args.head_dim,
        mla_dc=args.mla_dc,
        mla_drope=args.mla_drope,
        context_tokens=args.ctx,
        dtype=args.dtype,
    )
    if args.json:
        print(json.dumps(asdict(res), indent=2, ensure_ascii=False))
    else:
        print(format_comparison_table(res))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
