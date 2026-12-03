# Verification & Evidence Boundary Policy

The core editorial and engineering discipline of **Sanqixian · LLM Research Atlas** is strict refusal to fabricate or extrapolate undisclosed model internals.

## 1. Primary-Source Hierarchy
1. **Open-weight model `config.json` and official reference code** (highest authority for layers, hidden size, head counts, RoPE/NoPE mix, MoE expert routing, and KV-cache dimensions).
2. **Official technical reports, arXiv papers, and model cards** (authority for pretraining token budgets, post-training stages such as SFT/DPO/GRPO/RLVR, and license terms).
3. **Official release blog posts** (used only when no formal paper or model card exists).

## 2. Explicit Nullability (`null` over Guesswork)
- For proprietary models (e.g., closed frontier families) where parameter counts, training budgets, or internal attention topologies are not disclosed by the publisher, fields are explicitly stored as `null`.
- The VRAM estimator (`sqx_atlas.vram_estimator`) intentionally raises a `ValueError` rather than inventing parameter counts for undisclosed models.
- Pure recurrent architectures with constant-size hidden states and zero attention layers (e.g., `xlstm-7b`) record `kv_cache_bf16_bytes = 0`, distinguishing constant-state architectures from missing (`null`) records.

## 3. Automated CI Invariants
Every pull request and push executes `python -m sqx_atlas.validator` and `tests/test_kb_integrity.py` to enforce:
- Unique slug keys matching `^[a-z0-9-]+$`;
- Physical bounds (`0 < active_params_b <= total_params_b`, `num_kv_heads <= num_attention_heads`, `active_experts <= routed_experts`);
- Metadata counter parity (`total_models`, `models_with_params`, `models_with_kv_bytes`, `models_with_config_arch`);
- Normalization of `"Not disclosed"` / `"未公开"` placeholders to JSON `null`.

## 4. Reporting Corrections
If you spot a discrepancy against an official `config.json` or technical report, please open an issue at [Issues](https://github.com/lijinyang439-arch/sanqixian-llm-atlas/issues) with the model key, disputed field, and primary-source link.
