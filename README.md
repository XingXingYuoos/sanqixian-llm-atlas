<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-banner-light.svg">
  <img alt="Sanqixian · LLM Architecture Atlas — 三七弦 · 大模型图鉴" src="docs/assets/hero-banner-dark.svg" width="100%">
</picture>

<p align="center">
  <strong>「看见大模型的每一根弦 · Every Activation Chain Resonates」</strong>
</p>

<p align="center">
  <em>Config- and paper-verified LLM architecture knowledge base, KV-Cache compression math, and serving VRAM/bandwidth roofline estimator.</em>
</p>

<p align="center">
  <strong>English</strong> &nbsp;|&nbsp; <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://sanqixian.com"><strong>🌐 Live Platform (sanqixian.com)</strong></a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/kb"><strong>📐 154 Interactive Plates</strong></a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/labs?tab=vram"><strong>⚡ 136-Model VRAM Calculator</strong></a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/stories"><strong>📖 49 R&amp;D Story Chapters</strong></a>
</p>

<p align="center">
  <a href="https://github.com/XingXingYuoos/sanqixian-llm-atlas/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/XingXingYuoos/sanqixian-llm-atlas/ci.yml?style=flat-square&label=CI&labelColor=141519&color=B08636" alt="CI Status"></a>
  <a href="https://github.com/XingXingYuoos/sanqixian-llm-atlas/stargazers"><img src="https://img.shields.io/github/stars/XingXingYuoos/sanqixian-llm-atlas?style=flat-square&label=Stars&labelColor=141519&color=B08636" alt="GitHub Stars"></a>
  <img src="https://img.shields.io/badge/Python-3.10%2B-2A2B30?style=flat-square&labelColor=141519" alt="Python 3.10+">
  <a href="data/models_architecture.json"><img src="https://img.shields.io/badge/Verified%20Models-154%20%7C%20136%20VRAM-B08636?style=flat-square&labelColor=141519" alt="154 Verified Models | 136 VRAM"></a>
  <a href="LICENSE-CODE"><img src="https://img.shields.io/badge/License-MIT%20%2F%20CC%20BY--NC--SA%204.0-2A2B30?style=flat-square&labelColor=141519" alt="Dual License MIT / CC BY-NC-SA 4.0"></a>
  <a href="https://sanqixian.com"><img src="https://img.shields.io/badge/Live%20Atlas-sanqixian.com-B52634?style=flat-square&labelColor=141519" alt="Live Atlas"></a>
</p>

<p align="center"><img src="docs/assets/divider-string.svg" width="100%" alt=""></p>

## Live Visual Showcase

Experience the **Apple × Linear Optical Craft** visual system of **[sanqixian.com](https://sanqixian.com)** — pairing pure porcelain surfaces (`#FFFFFF` / borderless `#F5F5F7` concentric panels / `#0071E3` single-voltage accents) and calibrated obsidian dark rooms (`#000000`) across 26 routes with 4-tier lossless `unicode-range` CJK font subsetting (100% self-hosted SIL OFL-1.1), the zero-dependency `SQX_MATH` formula engine, and physical string micro-audio feedback.

<table>
  <tr>
    <td colspan="2" align="center" width="100%">
      <a href="https://sanqixian.com">
        <img src="docs/assets/showcase-cinema.png" alt="Sanqixian Flagship Opening Theater" width="100%">
      </a>
      <br/>
      <strong>Flagship Opening Theater &amp; Brand Monograph</strong><br/>
      <sub>Eight-year frontier lineage (2018–2026) across 7 labs, paired with zero-dependency physical string micro-audio and instant workspace entry · <a href="https://sanqixian.com">Launch Theater →</a></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/kb/deepseek-v3">
        <img src="docs/assets/showcase-inspector.png" alt="154-Model Component Interactive Deep-Dive Workbench" width="100%">
      </a>
      <br/>
      <strong>154-Model Component Deep-Dive Workbench</strong><br/>
      <sub>Click any module on all 154 SVG plates to inspect internal schematics, live tensor shapes, and PyTorch code · <a href="https://sanqixian.com/#/kb/deepseek-v3">Inspect DeepSeek-V3 →</a></sub>
    </td>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/magazine">
        <img src="docs/assets/showcase-magazine.png" alt="Editorial Magazine Desk" width="100%">
      </a>
      <br/>
      <strong>Editorial Magazine &amp; Curated Study Desk</strong><br/>
      <sub>Calm gallery typography connecting 7-volume 49-chapter R&amp;D stories (147 dilemma cards · 364 refs) with 4 tailored tracks · <a href="https://sanqixian.com/#/magazine">Open Magazine →</a></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/atlas">
        <img src="docs/assets/showcase-atlas.png" alt="7-Lab R&D Lineage & 27 Technical Nodes" width="100%">
      </a>
      <br/>
      <strong>7-Lab R&amp;D Lineage &amp; 27 Core Tech Nodes</strong><br/>
      <sub>Trace 161 curated public models across OpenAI, Anthropic, Google, Meta, DeepSeek, Qwen, and xAI · <a href="https://sanqixian.com/#/atlas">Explore Atlas →</a></sub>
    </td>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/compare">
        <img src="docs/assets/showcase-compare.png" alt="Side-by-Side Model Compare Studio" width="100%">
      </a>
      <br/>
      <strong>Side-by-Side Architecture Compare Studio</strong><br/>
      <sub>Benchmark total vs. active MoE parameters, per-token KV-Cache bytes, disclosure boundaries, and GPU clusters · <a href="https://sanqixian.com/#/compare">Compare Models →</a></sub>
    </td>
  </tr>
</table>

### Platform & Knowledge Scope at a Glance

| Dimension | Verified Live Scope on [`sanqixian.com`](https://sanqixian.com) |
|---|---|
| **Frontier Lineage** | **7 research institutions** (OpenAI · Anthropic · Google · Meta · DeepSeek · Qwen · xAI), covering the **2018–2026** eight-year evolution |
| **Model & Architecture Plates** | **161 curated public models** · **27 core technical & system nodes** · **154 parameter-level interactive SVG architecture plates** with full **154-model component interactive deep-dive workbench** (internal SVG schematics, live tensor flow & shape derivation, PyTorch implementation) |
| **R&D Narrative Anthology** | **7 volumes · 49 curated R&D story chapters**, featuring **147 real engineering dilemma cards** and **364 primary-source references** |
| **Curriculum & Principle Labs** | **10-stage, 76-question interactive micro-curriculum** · **4 interactive principle labs** (built-in **136-model** VRAM & HBM bandwidth roofline calculator, Attention, Sampling, and real Tokenizer sandboxes) |
| **Reference & Deep Monographs** | **24 landmark must-read papers** · **32 bilingual core terms** · **10 mathematical formula cards** · **5-layer deep technical monographs & 4 production troubleshooting sandboxes** · **24 advanced scenario problems** with a **4D mistake radar** |
| **Learning Craft & Performance** | **4 tailored learning-identity tracks** + **zero-dependency physical string micro-audio & `SQX_MATH` typesetting engine** + **4-tier lossless on-demand CJK font subsetting (`-81.6%` cold-start font payload)** |

<p align="center"><img src="docs/assets/divider-string.svg" width="100%" alt=""></p>

## Why This Repository Exists

In LLM systems engineering and technical interviews, second-hand summaries routinely conflate **total vs. active MoE parameters**, ignore **MLA / sliding-window / hybrid-SSM KV-Cache compression**, or fabricate undisclosed specs for proprietary models.

**Sanqixian LLM Atlas** enforces two non-negotiable engineering disciplines:

1. **Primary-Source Provenance & Explicit Nullability**: Every record in [`data/models_architecture.json`](data/models_architecture.json) is verified directly against official `config.json` files, technical reports, or model cards. Undisclosed attributes are explicitly stored as `null` — never guessed or backfilled (see [docs/verification_policy.md](docs/verification_policy.md)).
2. **Executable Architecture Math**: Rather than a static link list, the verified dataset directly drives a zero-dependency Python 3.10+ engine (`sqx_atlas`) for **MHA / GQA / MLA KV-Cache compression**, **multi-GPU VRAM sizing**, **Decode HBM bandwidth roofline estimation**, and **automated CI physical-invariant validation**.

<p align="center"><img src="docs/assets/divider-string.svg" width="100%" alt=""></p>

## 30-Second Quick Start

Pure Python 3.10+ standard library — **zero third-party runtime dependencies**:

```bash
git clone https://github.com/XingXingYuoos/sanqixian-llm-atlas.git
cd sanqixian-llm-atlas
pip install --no-build-isolation -e .
```

*(Editable install also registers three console commands: `sqx-vram`, `sqx-kv`, and `sqx-validate`.)*

### 1. Multi-GPU VRAM & Decode Bandwidth Roofline (DeepSeek-V3 671B MoE + MLA)

```bash
python -m sqx_atlas.vram_estimator --model deepseek-v3 --weight-prec fp8 --kv-prec bf16 --ctx 32768 --batch 8
```

```text
Model      : DeepSeek V3 (671B) (DeepSeek) [deepseek-v3]
Topology   : Sparse MoE (671B total / 37B active) | Attention: MLA
Config     : Weights=FP8 | KV=BF16 | Context=32,768 | Batch=8
----------------------------------------------------------------------------------------
  Weights VRAM        :   624.92 GiB
  KV Cache (8x ctx)  :    17.15 GiB  (68.60 KiB/token)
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
Interactive visualizer: https://sanqixian.com/#/labs?tab=vram&model=deepseek-v3
```

List all **136 verified models** with disclosed parameter counts (or append `--json` for CI / deployment pipelines):

```bash
python -m sqx_atlas.vram_estimator --list
```

### 2. Analytical KV-Cache Compression & CI Integrity Suite

<details>
<summary><strong>Click to expand: MHA vs. GQA vs. MLA KV-Cache Compression CLI &amp; Output</strong></summary>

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

</details>

<details>
<summary><strong>Click to expand: Automated Dataset Validator &amp; Unit Test Suite</strong></summary>

```bash
python -m sqx_atlas.validator
python -m unittest discover -s tests -v
```

```text
VALIDATION PASSED:
  total_models              : 154
  models_with_params        : 136
  models_with_kv_bytes      : 135
  models_with_config_arch   : 135
  papers                    : 24
  formulas                  : 10
  glossary_terms            : 32
```

```text
Ran 9 tests in 0.026s — OK
```

</details>

<p align="center"><img src="docs/assets/divider-string.svg" width="100%" alt=""></p>

## Open-Source Repository vs. Online Interactive Platform

This repository serves as the **auditable open-source data & mathematical engine**, while **[sanqixian.com](https://sanqixian.com)** delivers the complete visual, editorial, and interactive learning workspace.

| Capability | Open-Source Repo (`GitHub`) | Online Platform ([`sanqixian.com`](https://sanqixian.com)) |
|---|---|---|
| **Verified Architecture Dataset** | **154** verified models in JSON + Draft 2020-12 Schema + CI Validator (`136` w/ params, `135` w/ config arch & KV bytes) | **161** curated public models across **7 labs** (2018–2026) · **27** core technical & system nodes |
| **Interactive Architecture Plates** | Structured JSON specs & `online_url` deep links | **154** parameter-level SVG plates + **154-model component deep-dive workbench** (internal SVG, live tensor shapes, PyTorch code) |
| **VRAM & Principle Labs** | Zero-dependency Python CLI & API (`sqx_atlas`) for **136** models | **4 interactive labs**: **136-model** VRAM/roofline calculator, Attention, Sampling, and real Tokenizer |
| **Papers · Glossary · Formulas** | Clean Markdown & JSON ([`glossary_and_formulas.md`](data/glossary_and_formulas.md)) — **24** papers, **32** terms, **10** formulas | Reading checklist, bidirectional cross-links to models, tech nodes, and interactive labs |
| **R&D Story Anthology** | — *(Protected Original Editorial Work)* | **7 volumes · 49 chapters** · **147** real engineering dilemma cards · **364** primary references |
| **Curriculum & Scenario Bank** | — *(Protected Assessment Bank)* | **10-stage, 76-question** micro-curriculum · **24** advanced production scenarios · **4D** mistake radar |
| **Guided Tracks & Audio Craft** | — *(Web Experience)* | **4** learning-identity tracks · Side-by-side Compare Studio · Physical string micro-audio · Site-wide perf tuning |

## Choose Your Learning Track

Start directly from the learning identity that matches your role on [`sanqixian.com`](https://sanqixian.com/#/paths):

| Reader Identity | Best For | Curated Core Modules | Direct Launch |
|---|---|---|---|
| **Foundations & Generalists** | Students, cross-functional builders, newcomers to LLMs | 10-stage 76-Q curriculum · Sampling lab · Landmark R&D stories | [Start Beginner Track →](https://sanqixian.com/#/paths?track=beginner) |
| **Applied & Systems Engineering** | Backend, full-stack, inference & infra engineers | 136-model VRAM roofline lab · Serving systems node · Compare Studio | [Start Engineer Track →](https://sanqixian.com/#/paths?track=engineer) |
| **Algorithm & Architecture Deep-Dive** | Pre-training / post-training researchers & ML engineers | 154-model component workbench · MLA / GRPO nodes · 10 formula cards | [Start Researcher Track →](https://sanqixian.com/#/paths?track=researcher) |
| **AI Product & Tech Strategy** | Product managers, technical leads & decision makers | 7-lab panoramic lineage · Open vs. closed compare · Real Tokenizer lab | [Start Product Track →](https://sanqixian.com/#/paths?track=product) |

<p align="center"><img src="docs/assets/divider-string.svg" width="100%" alt=""></p>

## Core Analytical Formulations

All equations below are implemented verbatim in [`src/sqx_atlas/`](src/sqx_atlas/) and cross-checked against [`data/glossary_and_formulas.md`](data/glossary_and_formulas.md):

- **Weights VRAM vs. Active Decode Traffic (Dense & Sparse MoE)** — All weights must stay resident in HBM during serving, whereas single-token decode reads only active parameters plus per-stream KV cache:

$$\text{Bytes}_{\text{Weights}} = N_{\text{total}} \cdot b_{\text{weight}}, \qquad \text{Bytes}_{\text{DecodeRead}} = N_{\text{active}} \cdot b_{\text{weight}} + \text{Bytes}_{\text{StreamKV}}$$

- **Standard MHA / GQA / MQA KV-Cache Footprint**:

$$\text{Bytes}_{\text{KV}} / \text{token} = 2 \cdot L \cdot n_{\text{kv}} \cdot d_{\text{head}} \cdot b_{\text{dtype}}$$

- **DeepSeek MLA Compressed KV-Cache Footprint**:

$$\text{Bytes}_{\text{MLA}} / \text{token} = L \cdot (d_c + d_{\text{rope}}) \cdot b_{\text{dtype}}$$

- **Pure Recurrent / SSM Architectures (e.g., xLSTM-7B)** — Constant-size recurrent state yields `0 B/token` growing KV-Cache across context length.
- **Decode HBM Bandwidth Roofline Lower Bound** (assuming 72% practical sustained HBM utilization):

$$\text{TPOT}_{\min} \approx \frac{\text{Bytes}_{\text{ActiveWeights}} + \text{Bytes}_{\text{StreamKV}}}{0.72 \cdot \text{BW}_{\text{HBM}}}$$

For complete derivations, symbol tables, and all 10 mathematical formula cards alongside 32 bilingual terms, read **[`data/glossary_and_formulas.md`](data/glossary_and_formulas.md)**.

### Repository Structure & Verified Assets

<details>
<summary><strong>Click to expand: Full Repository Directory Tree</strong></summary>

```text
sanqixian-llm-atlas/
├── data/
│   ├── models_architecture.json     # 154 verified models (136 w/ params, 135 w/ config arch & KV bytes)
│   ├── papers_roadmap.json          # 24 landmark LLM papers with prerequisites & engineering relevance
│   ├── glossary_and_formulas.json   # 32 bilingual core terms + 10 mathematical formula cards (JSON)
│   ├── glossary_and_formulas.md     # Clean Markdown reference sheet for study & interview review
│   └── schema/
│       └── model_arch.schema.json   # Formal JSON Schema (Draft 2020-12)
├── src/sqx_atlas/
│   ├── vram_estimator.py            # Multi-GPU VRAM & Decode HBM roofline estimator (CLI + API)
│   ├── kv_cache.py                  # Analytical MHA / GQA / MLA KV-Cache calculator (CLI + API)
│   └── validator.py                 # Automated provenance, schema, and physical-invariant checker
├── tests/
│   ├── test_vram_estimator.py       # Regression tests (DeepSeek-V3 MLA, Qwen3 quant, xLSTM 0-KV, null guard)
│   └── test_kb_integrity.py         # Full dataset integrity assertions
├── docs/
│   ├── assets/                      # Editorial dark/light Hero SVGs, string divider & live platform gallery
│   ├── verification_policy.md       # Evidence hierarchy & explicit nullability policy
│   └── platform_architecture.md     # Full-stack production architecture of sanqixian.com
├── .github/workflows/ci.yml         # Automated Python 3.10–3.12 CI verification
├── CONTRIBUTING.md                  # 4-step contribution & primary-source verification guide
├── LICENSE-CODE                     # MIT License (src/, tests/)
└── LICENSE-DATA                     # CC BY-NC-SA 4.0 License (data/, docs/)
```

</details>

<p align="center"><img src="docs/assets/divider-string.svg" width="100%" alt=""></p>

## Contributing & Corrections

Spotted a newly published `config.json`, a frontier model release, a new GPU HBM spec, or a KV-Cache derivation worth refining? We warmly welcome primary-source pull requests:

1. Read **[CONTRIBUTING.md](CONTRIBUTING.md)** and our evidence discipline in **[docs/verification_policy.md](docs/verification_policy.md)**.
2. Browse open **[`good first issue`](https://github.com/XingXingYuoos/sanqixian-llm-atlas/labels/good%20first%20issue)** tasks or file an **[Issue](https://github.com/XingXingYuoos/sanqixian-llm-atlas/issues)** citing the model key and primary source (official paper, model card, or HuggingFace `config.json`).
3. Submit a **Pull Request** — GitHub Actions automatically verifies JSON Schema contracts, physical invariants, and the full unit test suite.
4. Every merged contributor is credited below and acknowledged on **[sanqixian.com](https://sanqixian.com)**.

### Contributors

<a href="https://github.com/XingXingYuoos/sanqixian-llm-atlas/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=XingXingYuoos/sanqixian-llm-atlas" alt="Contributors">
</a>

### Star History

<details>
<summary><strong>View Repository Star Growth</strong></summary>
<br/>
<a href="https://star-history.com/#XingXingYuoos/sanqixian-llm-atlas&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=XingXingYuoos/sanqixian-llm-atlas&type=Date&theme=dark">
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=XingXingYuoos/sanqixian-llm-atlas&type=Date">
    <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=XingXingYuoos/sanqixian-llm-atlas&type=Date" width="100%">
  </picture>
</a>
</details>

## Dual License

- **Source Code (`src/`, `tests/`)**: Licensed under the **MIT License** ([LICENSE-CODE](LICENSE-CODE)).
- **Knowledge Base Data & Documentation (`data/`, `docs/`)**: Licensed under **CC BY-NC-SA 4.0** ([LICENSE-DATA](LICENSE-DATA)) — free for personal study, academic research, and non-commercial sharing with attribution to **[sanqixian.com](https://sanqixian.com)**; commercial redistribution requires written permission.

<p align="center"><img src="docs/assets/divider-string.svg" width="100%" alt=""></p>

<p align="center">
  If this verified dataset or VRAM roofline toolkit saved you hours of calculation, consider giving the repository a <strong>★ Star</strong> — and explore the full interactive atlas at <a href="https://sanqixian.com"><strong>sanqixian.com</strong></a>.<br/>
  <sub>Sanqixian · 三七弦大模型图鉴 — Every Activation Chain Resonates.</sub>
</p>
