"""Verified LLM VRAM footprint and Decode HBM bandwidth roofline estimator.

Reproduces the exact estimation methodology used in Sanqixian Interactive Labs
(https://sanqixian.com/#/labs?tab=vram):
- Weights are accounted across ALL parameters (including all MoE experts) because
  every expert must reside in GPU HBM for low-latency serving.
- Per-token KV Cache bytes prioritize config-/paper-verified values (naturally
  covering MLA, sliding-window attention, and hybrid linear/SSM layers).
- Runtime overhead reserves 12% of (weights + KV) plus a 1.5 GiB CUDA/framework floor.
- Decode TPOT lower bound follows the memory-bandwidth roofline using ACTIVE parameters
  (MoE activates only a sparse subset per token) plus per-stream KV reads at 72% HBM efficiency.
"""

from __future__ import annotations

import argparse
import json
import math
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

GIB = 1024**3
KIB = 1024
FALLBACK_KV_BYTES_BF16 = 131072  # 128 KiB conservative fallback when undisclosed

WEIGHT_PREC_BYTES: Dict[str, float] = {
    "bf16": 2.0,
    "fp16": 2.0,
    "fp8": 1.0,
    "int8": 1.0,
    "int4": 0.55,  # AWQ / GPTQ group-quantization effective bytes per weight
}

KV_PREC_SCALE: Dict[str, float] = {
    "bf16": 1.0,
    "fp16": 1.0,
    "fp8": 0.5,
    "int8": 0.5,
}


@dataclass(frozen=True)
class GPUSpec:
    name: str
    vram_gib: float
    hbm_bw_gbs: float  # Peak HBM bandwidth in GB/s


DEFAULT_GPUS: tuple[GPUSpec, ...] = (
    GPUSpec("RTX 4090 (24 GB)", 24.0, 1008.0),
    GPUSpec("NVIDIA A100 80GB SXM", 80.0, 2039.0),
    GPUSpec("NVIDIA H100 80GB SXM", 80.0, 3350.0),
    GPUSpec("NVIDIA H20 96GB", 96.0, 4000.0),
    GPUSpec("NVIDIA H200 141GB SXM", 141.0, 4800.0),
)


@dataclass(frozen=True)
class HardwareRecommendation:
    gpu_name: str
    min_cards: int
    total_vram_gib: float
    free_headroom_gib: float
    est_decode_tok_s: int
    est_tpot_ms: float


@dataclass(frozen=True)
class VRAMEstimate:
    model_key: str
    model_name: str
    company: str
    total_params_b: float
    active_params_b: float
    is_moe: bool
    attention: str
    weight_prec: str
    kv_prec: str
    context_tokens: int
    batch_size: int
    kv_bytes_per_token: float
    kv_used_fallback: bool
    weights_gib: float
    kv_cache_gib: float
    runtime_overhead_gib: float
    total_vram_gib: float
    hardware: List[HardwareRecommendation]


def default_data_path() -> Path:
    return Path(__file__).resolve().parents[2] / "data" / "models_architecture.json"


def load_models(data_path: Optional[Path] = None) -> List[Dict[str, Any]]:
    path = data_path or default_data_path()
    doc = json.loads(path.read_text(encoding="utf-8"))
    return list(doc.get("models", []))


def find_model(model_key: str, data_path: Optional[Path] = None) -> Dict[str, Any]:
    models = load_models(data_path)
    needle = model_key.strip().lower()
    for m in models:
        if m["key"].lower() == needle:
            return m
    # Prefix / substring convenience match if unique
    hits = [m for m in models if needle in m["key"].lower() or needle in m["name"].lower()]
    if len(hits) == 1:
        return hits[0]
    if len(hits) > 1:
        choices = ", ".join(h["key"] for h in hits[:8])
        raise KeyError(f"Ambiguous model '{model_key}'. Matches: {choices}")
    raise KeyError(f"Model '{model_key}' not found in knowledge base.")


def _round_gpu_count(raw_cards: int) -> int:
    """Round awkward TP counts (3, 5, 6, 7) to practical tensor-parallel topologies."""
    if raw_cards <= 1:
        return 1
    if raw_cards <= 2:
        return 2
    if raw_cards <= 4:
        return 4
    if raw_cards <= 8:
        return 8
    return raw_cards


def estimate_vram(
    model: Dict[str, Any],
    *,
    weight_prec: str = "fp8",
    kv_prec: str = "bf16",
    context_tokens: int = 32768,
    batch_size: int = 8,
    gpus: Sequence[GPUSpec] = DEFAULT_GPUS,
    overhead_ratio: float = 0.12,
    overhead_floor_gib: float = 1.5,
    usable_vram_ratio: float = 0.92,
    hbm_efficiency: float = 0.72,
) -> VRAMEstimate:
    """Estimate total GPU VRAM and decode bandwidth roofline for a verified model record."""
    w_key = weight_prec.lower()
    kv_key = kv_prec.lower()
    if w_key not in WEIGHT_PREC_BYTES:
        raise ValueError(f"Unsupported weight_prec '{weight_prec}'. Choose from {sorted(WEIGHT_PREC_BYTES)}.")
    if kv_key not in KV_PREC_SCALE:
        raise ValueError(f"Unsupported kv_prec '{kv_prec}'. Choose from {sorted(KV_PREC_SCALE)}.")
    if context_tokens <= 0 or batch_size <= 0:
        raise ValueError("context_tokens and batch_size must be positive.")

    total_b = model.get("total_params_b")
    if total_b is None or total_b <= 0:
        raise ValueError(
            f"Model '{model.get('key')}' has undisclosed total parameter count (null); "
            "Sanqixian policy refuses to fabricate estimates for undisclosed weights."
        )
    active_b = model.get("active_params_b") or total_b

    w_bytes = WEIGHT_PREC_BYTES[w_key]
    kv_scale = KV_PREC_SCALE[kv_key]

    raw_kv_bf16 = model.get("kv_cache_bf16_bytes")
    kv_used_fallback = raw_kv_bf16 is None
    kv_bf16 = float(raw_kv_bf16) if raw_kv_bf16 is not None else float(FALLBACK_KV_BYTES_BF16)
    kv_per_tok = kv_bf16 * kv_scale

    weights_gib = (total_b * 1e9 * w_bytes) / GIB
    kv_cache_gib = (kv_per_tok * context_tokens * batch_size) / GIB
    runtime_overhead_gib = (weights_gib + kv_cache_gib) * overhead_ratio + overhead_floor_gib
    total_vram_gib = weights_gib + kv_cache_gib + runtime_overhead_gib

    # Decode step HBM traffic for single-stream latency lower bound: active weights + 1 stream KV
    active_read_gib = (active_b * 1e9 * w_bytes) / GIB + (kv_cache_gib / max(1, batch_size))

    hw_recs: List[HardwareRecommendation] = []
    for gpu in gpus:
        raw_cards = math.ceil(total_vram_gib / (gpu.vram_gib * usable_vram_ratio))
        cards = _round_gpu_count(raw_cards)
        cap_gib = cards * gpu.vram_gib
        headroom_gib = cap_gib - total_vram_gib
        eff_bw_gbs = gpu.hbm_bw_gbs * hbm_efficiency * min(cards, 8)
        eff_bw_gibs = eff_bw_gbs / 1.073741824  # GB/s -> GiB/s
        tpot_ms = (active_read_gib / eff_bw_gibs) * 1000.0
        tok_s = max(1, round(1000.0 / max(tpot_ms, 1.0)))
        hw_recs.append(
            HardwareRecommendation(
                gpu_name=gpu.name,
                min_cards=cards,
                total_vram_gib=round(cap_gib, 1),
                free_headroom_gib=round(headroom_gib, 1),
                est_decode_tok_s=tok_s,
                est_tpot_ms=round(tpot_ms, 1),
            )
        )

    return VRAMEstimate(
        model_key=model["key"],
        model_name=model["name"],
        company=model["company"],
        total_params_b=float(total_b),
        active_params_b=float(active_b),
        is_moe=bool(model.get("is_moe")),
        attention=model.get("attention") or "Undisclosed",
        weight_prec=w_key,
        kv_prec=kv_key,
        context_tokens=context_tokens,
        batch_size=batch_size,
        kv_bytes_per_token=round(kv_per_tok, 1),
        kv_used_fallback=kv_used_fallback,
        weights_gib=round(weights_gib, 2),
        kv_cache_gib=round(kv_cache_gib, 2),
        runtime_overhead_gib=round(runtime_overhead_gib, 2),
        total_vram_gib=round(total_vram_gib, 2),
        hardware=hw_recs,
    )


def format_estimate(est: VRAMEstimate) -> str:
    arch_tag = (
        f"Sparse MoE ({est.total_params_b:g}B total / {est.active_params_b:g}B active)"
        if est.is_moe
        else f"Dense ({est.total_params_b:g}B)"
    )
    kv_note = " [conservative 128 KiB fallback]" if est.kv_used_fallback else ""
    lines = [
        f"Model      : {est.model_name} ({est.company}) [{est.model_key}]",
        f"Topology   : {arch_tag} | Attention: {est.attention}",
        f"Config     : Weights={est.weight_prec.upper()} | KV={est.kv_prec.upper()} | Context={est.context_tokens:,} | Batch={est.batch_size}",
        "-" * 88,
        f"  Weights VRAM        : {est.weights_gib:>8.2f} GiB",
        f"  KV Cache ({est.batch_size}x ctx)  : {est.kv_cache_gib:>8.2f} GiB  ({est.kv_bytes_per_token / KIB:.2f} KiB/token{kv_note})",
        f"  Runtime Overhead    : {est.runtime_overhead_gib:>8.2f} GiB  (12% activations + 1.5 GiB CUDA floor)",
        f"  TOTAL REQUIRED VRAM : {est.total_vram_gib:>8.2f} GiB",
        "-" * 88,
        f"{'GPU Spec':<26} {'Min Cards':>10} {'Cluster VRAM':>14} {'Headroom':>12} {'Decode Roofline':>20}",
        "-" * 88,
    ]
    for h in est.hardware:
        roof = f"~{h.est_decode_tok_s} tok/s ({h.est_tpot_ms:.1f} ms)"
        lines.append(
            f"{h.gpu_name:<26} {str(h.min_cards) + 'x':>10} {h.total_vram_gib:>10.0f} GiB {h.free_headroom_gib:>8.1f} GiB {roof:>20}"
        )
    lines.append("-" * 88)
    lines.append(f"Interactive visualizer: https://sanqixian.com/#/labs?tab=vram&model={est.model_key}")
    return "\n".join(lines)


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(
        description="Estimate LLM serving VRAM and Decode HBM roofline from verified architecture specs."
    )
    parser.add_argument("--model", default="deepseek-v3", help="Model key or substring (default: deepseek-v3)")
    parser.add_argument("--weight-prec", choices=sorted(WEIGHT_PREC_BYTES), default="fp8", help="Weight quantization (default: fp8)")
    parser.add_argument("--kv-prec", choices=sorted(KV_PREC_SCALE), default="bf16", help="KV cache precision (default: bf16)")
    parser.add_argument("--ctx", type=int, default=32768, help="Per-request context tokens (default: 32768)")
    parser.add_argument("--batch", type=int, default=8, help="Concurrent batch size (default: 8)")
    parser.add_argument("--list", action="store_true", help="List available models with disclosed parameter counts")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args(argv)

    if args.list:
        models = [m for m in load_models() if m.get("total_params_b") is not None]
        models.sort(key=lambda m: (-float(m["total_params_b"]), m["key"]))
        print(f"Available verified models with disclosed parameter counts ({len(models)} total):")
        for m in models:
            moe = f" / active {m['active_params_b']:g}B" if m.get("is_moe") else ""
            kv = f"{m['kv_cache_bf16_bytes'] / KIB:.1f} KiB" if m.get("kv_cache_bf16_bytes") else "undisclosed"
            print(f"  {m['key']:<36} {m['company']:<16} {m['total_params_b']:>6g}B{moe:<14} KV(BF16)={kv}")
        return 0

    model = find_model(args.model)
    est = estimate_vram(
        model,
        weight_prec=args.weight_prec,
        kv_prec=args.kv_prec,
        context_tokens=args.ctx,
        batch_size=args.batch,
    )
    if args.json:
        print(json.dumps(asdict(est), indent=2, ensure_ascii=False))
    else:
        print(format_estimate(est))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
