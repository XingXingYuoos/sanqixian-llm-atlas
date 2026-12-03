# Contributing to Sanqixian · LLM Architecture Atlas

Thank you for helping make **Sanqixian LLM Architecture Atlas** the cleanest, most rigorously verified open-source LLM architecture & inference math reference!

## Golden Rule: Evidence Over Speculation
- Every architecture number (layers, heads, KV dimensions, expert counts, pretraining tokens) **MUST** cite a primary source: an official `config.json`, technical report, arXiv paper, or model card.
- If a publisher has not disclosed an attribute, set it to `null`. Never extrapolate or copy unverified rumors.

---

## 4-Step Quick Contribution Guide (~10 Minutes)

### 1. Fork & Clone
```bash
git clone https://github.com/<your-username>/sanqixian-llm-atlas.git
cd sanqixian-llm-atlas
pip install --no-build-isolation -e .
```

### 2. Pick a Contribution Track
- **Add or correct a model record**: Edit `data/models_architecture.json` (and update the 4 counters in `metadata`: `total_models`, `models_with_params`, `models_with_kv_bytes`, `models_with_config_arch`).
- **Add GPU hardware presets or inference math improvements**: Edit `src/sqx_atlas/vram_estimator.py` or `src/sqx_atlas/kv_cache.py` and add unit tests under `tests/`.
- **Expand the landmark papers / glossary**: Edit `data/papers_roadmap.json` or `data/glossary_and_formulas.json` (plus `data/glossary_and_formulas.md`).

### 3. Run Automated Validation & Unit Tests Locally
Both commands must pass with zero errors:
```bash
python -m sqx_atlas.validator
python -m unittest discover -s tests -v
```

### 4. Open a Pull Request
Fill out the PR checklist with primary-source URLs. GitHub Actions CI automatically validates your PR across Python 3.10, 3.11, and 3.12.

---

## Starter Tasks
Browse issues labeled **[`good first issue`](https://github.com/XingXingYuoos/sanqixian-llm-atlas/labels/good%20first%20issue)** or **[`help wanted`](https://github.com/XingXingYuoos/sanqixian-llm-atlas/labels/help%20wanted)** to claim a beginner-friendly task. Every merged PR is automatically credited in the README Contributors wall and acknowledged on [sanqixian.com](https://sanqixian.com).
