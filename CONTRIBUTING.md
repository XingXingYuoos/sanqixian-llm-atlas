# Contributing to Sanqixian · LLM Architecture Atlas

Thank you for helping keep **Sanqixian · LLM Architecture Atlas (「三七弦 · 大模型图鉴」)** a clean, primary-source-verified open reference for LLM architecture and inference memory engineering.

---

## Verification Iron Rules (核验铁律)

Before editing any dataset or formula, read [`docs/verification_policy.md`](docs/verification_policy.md). Every merged pull request upholds three non-negotiable invariants:

1. **Primary Sources Only**: Every architecture parameter (layers, hidden size, Q/KV heads, MLA latent dimensions, MoE routed/active experts, context length, pretraining tokens) **must** cite an official `config.json`, reference implementation, arXiv technical report, or model card.
2. **Explicit `null` Over Speculation**: If a publisher has not disclosed an attribute, store it explicitly as JSON `null`. Never extrapolate, guess, or write placeholder strings such as `"Not disclosed"` or `"未公开"`.
3. **Physical & Metadata Parity**: Any model addition or correction must satisfy all physical bounds (`0 < active_params_b <= total_params_b`, `num_kv_heads <= num_attention_heads`, `active_experts <= routed_experts`) and keep the four `metadata` counters in `data/models_architecture.json` synchronized.

> Want to see how this open-source knowledge base connects to the 33-route live platform (`sanqixian.com` / `sanqixian.cn`)? Read [`docs/platform_architecture.md`](docs/platform_architecture.md).

---

## 4-Step PR Workflow

### 01 · Fork, Clone & Install
```bash
git clone https://github.com/<your-username>/sanqixian-llm-atlas.git
cd sanqixian-llm-atlas
pip install --no-build-isolation -e .
```
*(You can also run all validators and tests directly without editable installation by setting `PYTHONPATH=src`.)*

### 02 · Pick a Contribution Track
- **Add or correct a verified LLM record**: Edit `data/models_architecture.json` and synchronize the 4 `metadata` counters (`total_models`, `models_with_params`, `models_with_kv_bytes`, `models_with_config_arch`).
- **Improve inference math or GPU presets**: Edit `src/sqx_atlas/vram_estimator.py` or `src/sqx_atlas/kv_cache.py` and add matching regression tests under `tests/`.
- **Expand landmark papers or formulas**: Edit `data/papers_roadmap.json` or `data/glossary_and_formulas.json` (plus `data/glossary_and_formulas.md`).

### 03 · Run Automated Validation & Tests Locally
Both the schema/invariant validator and the unit test suite **must pass with zero errors** before opening a pull request:

**macOS / Linux (Bash / Zsh):**
```bash
PYTHONPATH=src python -m sqx_atlas.validator
PYTHONPATH=src python -m unittest discover -s tests -v
```

**Windows (PowerShell):**
```powershell
$env:PYTHONPATH="src"
python -m sqx_atlas.validator
python -m unittest discover -s tests -v
```

**CLI Smoke Checks (executed in CI):**
```bash
PYTHONPATH=src python -m sqx_atlas.vram_estimator --model deepseek-v3 --weight-prec fp8 --kv-prec bf16 --ctx 32768 --batch 8
PYTHONPATH=src python -m sqx_atlas.kv_cache --layers 61 --heads 128 --head-dim 128 --gqa-kv 8 --mla-dc 512 --ctx 131072
```

### 04 · Open a Pull Request
Complete [`.github/pull_request_template.md`](.github/pull_request_template.md) with primary-source URLs. GitHub Actions automatically verifies the dataset validator, unit tests, and CLI smoke checks across **Python 3.10, 3.11, and 3.12**.

---

## Starter Tasks & Recognition

- Browse issues labeled **[`good first issue`](https://github.com/XingXingYuoos/sanqixian-llm-atlas/labels/good%20first%20issue)** or **[`help wanted`](https://github.com/XingXingYuoos/sanqixian-llm-atlas/labels/help%20wanted)** for well-scoped first contributions.
- Proposing a new model family, component deep-dive workbench, operator coding problem, or UX refinement? Open a **[Feature & Architecture Proposal](https://github.com/XingXingYuoos/sanqixian-llm-atlas/issues/new/choose)**.
- Every merged contributor is credited in the repository Contributors list and acknowledged on **[sanqixian.com](https://sanqixian.com)**.
