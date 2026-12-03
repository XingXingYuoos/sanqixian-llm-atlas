<p align="center">
  <img src="docs/assets/og-cover.png" alt="三七弦 · 大模型图鉴 — Sanqixian LLM Research Atlas" width="840">
</p>

<h1 align="center">Sanqixian · LLM Architecture Atlas（三七弦 · 大模型架构知识库）</h1>

<p align="center">
  <strong>Config- and paper-verified LLM architecture dataset, KV-Cache compression math, and serving VRAM/bandwidth roofline estimator.</strong><br/>
  面向大模型算法与 AI 工程实践的结构化核验知识库与推理显存/KV 缓存测算工具包。
</p>

<p align="center">
  <a href="https://github.com/XingXingYuoos/sanqixian-llm-atlas/actions/workflows/ci.yml"><img src="https://github.com/XingXingYuoos/sanqixian-llm-atlas/actions/workflows/ci.yml/badge.svg" alt="CI Status"></a>
  <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/Verified%20Models-154%20(136%20VRAM)-0C6E54" alt="154 Verified Models">
  <img src="https://img.shields.io/badge/Code-MIT-blue" alt="Code MIT">
  <img src="https://img.shields.io/badge/Data-CC%20BY--NC--SA%204.0-orange" alt="Data CC BY-NC-SA 4.0">
  <a href="https://sanqixian.com"><img src="https://img.shields.io/badge/Live%20Atlas-sanqixian.com-C62B38" alt="Live Interactive Atlas"></a>
</p>

---

## Why This Repository Exists

In LLM engineering and interview prep, second-hand blog posts frequently mix up **total vs. active MoE parameters**, omit **MLA / sliding-window / hybrid-SSM KV-cache compression**, or speculate about undisclosed closed-model internals.

**Sanqixian LLM Atlas** enforces two engineering disciplines:
1. **Primary-Source Provenance & Explicit Nullability**: Every architectural record is verified against official `config.json` files, technical reports, or model cards. Undisclosed attributes are explicitly stored as `null` — never guessed (see [docs/verification_policy.md](docs/verification_policy.md)).
2. **Executable Architecture Math**: Instead of a static link dump, the structured knowledge base directly powers a zero-dependency Python engine (`sqx_atlas`) for **MHA / GQA / MLA KV-Cache analysis**, **multi-GPU VRAM sizing**, **Decode HBM bandwidth roofline estimation**, and **automated CI invariant checking**.

> **Interactive Web Platform**: Explore all 154 interactive SVG model architecture plates, 136-model visual VRAM calculator, 49-chapter R&D history stories with engineering dilemma cards, 10-stage interactive curriculum, and 24 production failure scenarios online at **[https://sanqixian.com](https://sanqixian.com)**.

---

## Quick Start (30-Second CLI Demo)

Zero third-party runtime dependencies (pure Python 3.10+ standard library):

```bash
git clone https://github.com/XingXingYuoos/sanqixian-llm-atlas.git
cd sanqixian-llm-atlas
pip install --no-build-isolation -e .
```

### 1. Estimate Multi-GPU VRAM & Decode Bandwidth Roofline (e.g., DeepSeek-V3 671B MoE + MLA)

```bash
python -m sqx_atlas.vram_estimator --model deepseek-v3 --weight-prec fp8 --kv-prec bf16 --ctx 32768 --batch 8
```

```text
Model      : DeepSeek V3 (671B) (DeepSeek) [deepseek-v3]
Topology   : Sparse MoE (671B total / 37B active) | Attention: MLA
Config     : Weights=FP8 | KV=BF16 | Context=32,768 | Batch=8
----------------------------------------------------------------------------------------
  Weights VRAM        :   624.92 GiB
  KV Cache (8x ctx)   :    17.15 GiB  (68.60 KiB/token)
  Runtime Overhead    :    78.55 GiB  (12% activations + 1.5 GiB CUDA floor)
  TOTAL REQUIRED VRAM :   720.62 GiB
----------------------------------------------------------------------------------------
GPU Spec                    Min Cards   Cluster VRAM     Headroom      Decode Roofline
----------------------------------------------------------------------------------------
RTX 4090 (24 GB)                  33x        792 GiB     71.4 GiB  ~148 tok/s (6.8 ms)
NVIDIA A100 80GB SXM              10x        800 GiB     79.4 GiB  ~299 tok/s (3.3 ms)
NVIDIA H100 80GB SXM              10x        800 GiB     79.4 GiB  ~491 tok/s (2.0 ms)
NVIDIA H20 96GB                    9x        864 GiB    143.4 GiB  ~586 tok/s (1.7 ms)
NVIDIA H200 141GB SXM              8x       1128 GiB    407.4 GiB  ~703 tok/s (1.4 ms)
----------------------------------------------------------------------------------------
```

List all 136 verified models with disclosed parameter counts (or pass `--json` for pipeline integration):

```bash
python -m sqx_atlas.vram_estimator --list
```

### 2. Compare MHA vs. GQA vs. MLA KV-Cache Compression

```bash
python -m sqx_atlas.kv_cache --layers 61 --heads 128 --head-dim 128 --gqa-kv 8 --mla-dc 512 --ctx 131072
```

```text
KV-Cache Mechanism Comparison (61 layers, 128Q, d_head=128, ctx=131,072, BF16)
--------------------------------------------------------------------------------------
Mechanism                     Per-Token KV   Single-Stream KV     Compression vs MHA
--------------------------------------------------------------------------------------
MHA (128 KV heads)             3904.00 KiB         488.00 GiB       1.00x (baseline)
GQA (8 KV heads)                244.00 KiB          30.50 GiB                 16.00x
MLA (dc=512+dr=64)               68.62 KiB           8.58 GiB                 56.89x
--------------------------------------------------------------------------------------
MLA saves 3.56x additional KV memory over 8-head GQA.
```

### 3. Run Automated Dataset Integrity Validation & Unit Tests

```bash
python -m sqx_atlas.validator
python -m unittest discover -s tests -v
```

---

## Repository Structure & Verified Assets

```text
sanqixian-llm-atlas/
├── data/
│   ├── models_architecture.json     # 154 verified models (136 w/ disclosed params, 135 w/ config arch & KV bytes)
│   ├── papers_roadmap.json          # 24 landmark LLM papers (2017–2025) with prerequisites & engineering relevance
│   ├── glossary_and_formulas.json   # 32 bilingual core terms + 10 mathematical formula cards (structured JSON)
│   ├── glossary_and_formulas.md     # Clean Markdown reference sheet for quick study & interview review
│   └── schema/
│       └── model_arch.schema.json   # Formal JSON Schema (Draft 2020-12)
├── src/sqx_atlas/
│   ├── vram_estimator.py            # Multi-GPU VRAM & Decode HBM roofline estimator (CLI + Python API)
│   ├── kv_cache.py                  # Analytical MHA / GQA / MLA KV-Cache calculator (CLI + Python API)
│   └── validator.py                 # Automated provenance, schema, and physical-invariant checker
├── tests/
│   ├── test_vram_estimator.py       # Regression tests (DeepSeek-V3 MLA, Qwen3 quant, xLSTM 0-KV, null guard)
│   └── test_kb_integrity.py         # Full dataset integrity assertions
├── docs/
│   ├── verification_policy.md       # Evidence hierarchy & nullability policy
│   └── platform_architecture.md     # Full-stack production architecture of sanqixian.com
└── .github/workflows/ci.yml         # Python 3.10–3.12 automated CI verification
```

---

## Open-Source Knowledge Base vs. Online Interactive Platform

| Capability | This Open-Source Repo (`GitHub`) | Online Platform ([sanqixian.com](https://sanqixian.com)) |
|---|---|---|
| **154 Verified Model Architecture Specs** | Structured JSON + JSON Schema + CI Validator | Interactive SVG Architecture Plates + Search & Filters |
| **136-Model VRAM & KV-Cache Calculator** | Python CLI & Library (`sqx_atlas`) | Interactive Sliders + Real-Time Stack Chart + Hardware Table |
| **24 Landmark Papers · 32 Terms · 10 Formulas** | Clean Markdown + JSON ([glossary_and_formulas.md](data/glossary_and_formulas.md)) | Tracked Reading Checklist + Cross-Links to Models & Labs |
| **49-Chapter R&D Stories & 147 Dilemma Cards** | — *(Protected Original Editorial Content)* | Full Interactive Reader + Highlight Bookmarks |
| **10-Stage Curriculum & 24 Engineering Scenarios** | — *(Protected Assessment Bank)* | Interactive Quizzes, Mistake Book, 4D Radar & Cloud Sync |
| **Side-by-Side Model Compare Studio** | — *(Web Workspace)* | Multi-Model Comparison Matrix + Shareable Links |

---

## Core Analytical Formulations

- **Weights VRAM (Dense & Sparse MoE)**: All parameters must reside in HBM during serving (`Total_Params × b_weight`), whereas single-token Decode memory traffic reads only **active parameters** (`Active_Params × b_weight + KV_per_stream`).
- **Standard MHA / GQA / MQA KV-Cache**: $\text{Bytes}_{\text{KV}}/\text{token} = 2 \cdot L \cdot n_{\text{kv}} \cdot d_{\text{head}} \cdot b_{\text{dtype}}$
- **DeepSeek MLA KV-Cache**: $\text{Bytes}_{\text{MLA}}/\text{token} = L \cdot (d_c + d_{\text{rope}}) \cdot b_{\text{dtype}}$
- **Pure Recurrent / SSM Architectures (e.g., xLSTM-7B)**: Constant-size recurrent state $\Rightarrow$ `0 B/token` growing KV-Cache.
- **Decode Roofline Lower Bound**: $\text{TPOT}_{\min} \approx (\text{Bytes}_{\text{ActiveWeights}} + \text{Bytes}_{\text{StreamKV}}) / (0.72 \cdot \text{BW}_{\text{HBM}})$

For full derivations and all 10 formula cards, see [data/glossary_and_formulas.md](data/glossary_and_formulas.md).

---

## Contributing & Corrections

Spot a newer `config.json`, a newly released flagship architecture, a new GPU spec, or an inaccurate KV-cache citation?
We actively welcome community PRs — see **[CONTRIBUTING.md](CONTRIBUTING.md)** for our 4-step workflow and browse open **[`good first issue`](https://github.com/XingXingYuoos/sanqixian-llm-atlas/labels/good%20first%20issue)** tasks!

- Open an **[Issue](https://github.com/XingXingYuoos/sanqixian-llm-atlas/issues)** with the model key and primary-source link (official paper, model card, or HuggingFace `config.json`).
- Or submit a **Pull Request** — GitHub Actions automatically verifies all schema contracts, physical invariants, and unit tests.
- Every merged contribution is credited below and acknowledged on [sanqixian.com](https://sanqixian.com).

### Contributors

<a href="https://github.com/XingXingYuoos/sanqixian-llm-atlas/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=XingXingYuoos/sanqixian-llm-atlas" alt="Contributors" />
</a>

---

## Dual License

- **Source Code (`src/`, `tests/`)**: Licensed under the **MIT License** ([LICENSE-CODE](LICENSE-CODE)).
- **Knowledge Base Data & Docs (`data/`, `docs/`)**: Licensed under **CC BY-NC-SA 4.0** ([LICENSE-DATA](LICENSE-DATA)) — free for personal study, research, and non-commercial sharing with attribution to [sanqixian.com](https://sanqixian.com); commercial redistribution requires written permission. 

