"""Sanqixian LLM Atlas — Verified LLM Architecture Knowledge Base & Memory/KV-Cache Toolkit."""

from __future__ import annotations

from typing import Any

__version__ = "1.0.0"

__all__ = [
    "__version__",
    "DEFAULT_GPUS",
    "GPUSpec",
    "HardwareRecommendation",
    "KVComparison",
    "VRAMEstimate",
    "compare_kv_mechanisms",
    "estimate_vram",
    "gqa_kv_bytes_per_token",
    "load_models",
    "mla_kv_bytes_per_token",
]


def __getattr__(name: str) -> Any:
    if name in {"KVComparison", "compare_kv_mechanisms", "gqa_kv_bytes_per_token", "mla_kv_bytes_per_token"}:
        from sqx_atlas import kv_cache

        return getattr(kv_cache, name)
    if name in {"DEFAULT_GPUS", "GPUSpec", "HardwareRecommendation", "VRAMEstimate", "estimate_vram", "load_models"}:
        from sqx_atlas import vram_estimator

        return getattr(vram_estimator, name)
    raise AttributeError(f"module 'sqx_atlas' has no attribute {name!r}")
