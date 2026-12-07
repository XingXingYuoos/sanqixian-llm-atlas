<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hero-banner-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/hero-banner-light.svg">
    <img alt="Sanqixian · LLM Research Atlas — 三七弦 · 大模型图鉴" src="docs/assets/hero-banner-light.svg" width="100%">
  </picture>
</p>

<p align="center">
  <em>Config- and paper-verified LLM architecture knowledge base, KV-Cache compression math, and zero-dependency VRAM / HBM bandwidth roofline estimator.</em>
</p>

<p align="center">
  <strong>English</strong> &nbsp;/&nbsp; <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://sanqixian.com"><strong>Live Platform (sanqixian.com) ↗</strong></a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/globe">Global Atlas</a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/kb">154 SVG Plates</a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/paths">165-Node Skill Tree</a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/arena">Operator Arena</a> &nbsp;·&nbsp;
  <a href="https://sanqixian.com/#/labs?tab=vram">136-Model VRAM Lab</a>
</p>

<p align="center">
  <a href="https://github.com/XingXingYuoos/sanqixian-llm-atlas/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/XingXingYuoos/sanqixian-llm-atlas/ci.yml?style=flat&label=CI&labelColor=1D1D1F&color=0071E3" alt="CI Status"></a>
  <a href="https://github.com/XingXingYuoos/sanqixian-llm-atlas/stargazers"><img src="https://img.shields.io/github/stars/XingXingYuoos/sanqixian-llm-atlas?style=flat&label=Stars&labelColor=1D1D1F&color=0071E3" alt="GitHub Stars"></a>
  <a href="data/models_architecture.json"><img src="https://img.shields.io/badge/Verified%20KB-154%20Models%20%7C%20136%20VRAM-3A3A3C?style=flat&labelColor=1D1D1F" alt="154 Verified Models | 136 VRAM"></a>
  <img src="https://img.shields.io/badge/Python-3.10%2B-3A3A3C?style=flat&labelColor=1D1D1F" alt="Python 3.10+">
  <a href="LICENSE-CODE"><img src="https://img.shields.io/badge/License-MIT%20%2F%20CC%20BY--NC--SA%204.0-3A3A3C?style=flat&labelColor=1D1D1F" alt="Dual License MIT / CC BY-NC-SA 4.0"></a>
  <a href="https://sanqixian.com"><img src="https://img.shields.io/badge/Live%20Atlas-sanqixian.com-0071E3?style=flat&labelColor=1D1D1F" alt="Live Atlas"></a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/divider-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/divider-light.svg">
    <img src="docs/assets/divider-light.svg" width="100%" alt="">
  </picture>
</p>

## Live Visual Showcase

Built with the **Apple × Linear Optical Craft** design system of **[sanqixian.com](https://sanqixian.com)** — uniting borderless porcelain surfaces (`#FFFFFF` / `#F5F5F7`), single-voltage Apple Blue accents (`#0071E3`), calibrated obsidian dark rooms (`#000000` with `1px` top specular catchlights), self-hosted SIL OFL-1.1 typography (`Inter`, `Noto Sans SC`, `Noto Serif SC`, `Fragment Mono` with 4-tier lossless CJK subsetting), the zero-dependency `SQX_MATH` formula engine, and Karplus-Strong physical string micro-audio across **33 routes**.

<table>
  <tr>
    <td colspan="2" align="center" width="100%">
      <a href="https://sanqixian.com">
        <img src="docs/assets/showcase-cinema.png" alt="Sanqixian Flagship Opening Theater" width="100%">
      </a>
      <br/>
      <strong>01 · Flagship Obsidian Opening Theater</strong><br/>
      <sub>Six-act architectural prologue across seven frontier labs (2018–2026), official 3+7 medallion, and zero-dependency physical string micro-audio · <a href="https://sanqixian.com">Launch Theater →</a></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/magazine">
        <img src="docs/assets/showcase-magazine.png" alt="Porcelain Magazine Home" width="100%">
      </a>
      <br/>
      <strong>02 · Porcelain Magazine Home</strong><br/>
      <sub>Borderless concentric typography connecting 7-volume 49-chapter R&amp;D stories (147 dilemma cards · 364 refs) with 4 tailored tracks · <a href="https://sanqixian.com/#/magazine">Open Magazine →</a></sub>
    </td>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/globe">
        <img src="docs/assets/showcase-globe.png" alt="Obsidian Global Coordinate Atlas" width="100%">
      </a>
      <br/>
      <strong>03 · Obsidian Global Coordinate Atlas</strong><br/>
      <sub>Dark-mode world map indexing seven frontier research labs, the 10-stage journey route, and live repository sync · <a href="https://sanqixian.com/#/globe">Explore Global Atlas →</a></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/kb/deepseek-v3">
        <img src="docs/assets/showcase-inspector.png" alt="154-Model Component Deep-Dive Workbench" width="100%">
      </a>
      <br/>
      <strong>04 · 154-Model Component Deep-Dive Workbench</strong><br/>
      <sub>Click any module across 154 parameter-level SVG plates for internal schematics, live tensor shapes, and PyTorch code · <a href="https://sanqixian.com/#/kb/deepseek-v3">Inspect DeepSeek-V3 →</a></sub>
    </td>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/paths">
        <img src="docs/assets/showcase-paths.png" alt="165-Node Interactive Vector Skill Tree & Master Roadmap" width="100%">
      </a>
      <br/>
      <strong>05 · 165-Node Vector Skill Tree &amp; Master Roadmap</strong><br/>
      <sub>8 core knowledge domains (40 master nodes) + 4 role DAG tracks (125 nodes), obsidian spec drawer, and 5D weekly study planner · <a href="https://sanqixian.com/#/paths">Open Skill Tree →</a></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/arena/rmsnorm-swiglu">
        <img src="docs/assets/showcase-arena.png" alt="Browser-Local Operator Coding Arena" width="100%">
      </a>
      <br/>
      <strong>06 · Browser-Local Operator Coding Arena</strong><br/>
      <sub>12 frontier LLM operators × 60 numerical tests executed locally in Web Worker via Pyodide/NumPy + lightweight torch layer · <a href="https://sanqixian.com/#/arena">Try Operator Arena →</a></sub>
    </td>
    <td align="center" width="50%">
      <a href="https://sanqixian.com/#/compare">
        <img src="docs/assets/showcase-compare.png" alt="Side-by-Side Model Compare Studio" width="100%">
      </a>
      <br/>
      <strong>07 · Side-by-Side Architecture Compare Studio</strong><br/>
      <sub>Benchmark total vs. active MoE parameters, per-token KV-Cache bytes, disclosure boundaries, and multi-GPU deployments · <a href="https://sanqixian.com/#/compare">Compare Models →</a></sub>
    </td>
  </tr>
</table>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/divider-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/divider-light.svg">
    <img src="docs/assets/divider-light.svg" width="100%" alt="">
  </picture>
</p>

## Open-Core Ecosystem & Seven-Lab Spectrum

This repository serves as the **auditable open-source data & mathematical engine**, while **[sanqixian.com](https://sanqixian.com)** delivers the full 33-route interactive atlas, skill tree, operator arena, and study workspace.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/platform-map-en-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/platform-map-en-light.svg">
    <img alt="Sanqixian Open-Core Ecosystem & Seven Frontier Labs" src="docs/assets/platform-map-en-light.svg" width="100%">
  </picture>
</p>

### Verified Live Scope on [`sanqixian.com`](https://sanqixian.com)

| Dimension | Authoritative Live Coverage |
|---|---|
| **Frontier Lineage & Maps** | **7 research labs** (`OpenAI · Anthropic · Google · Meta · DeepSeek · Qwen · xAI`) across **2018–2026** · Obsidian Global Coordinate Atlas ([`#/globe`](https://sanqixian.com/#/globe)) & 7-Lab R&D Lineage ([`#/atlas`](https://sanqixian.com/#/atlas)) |
| **Models & SVG Workbenches** | **161 curated public models** · **27 core technical & system nodes** · **154 parameter-level interactive SVG plates** + lazy-loaded **154-model component deep-dive workbench** |
| **Vector Skill Tree & Roadmap** | **165-node acyclic DAG graph**: **8 core knowledge domains × 40 granular master nodes** + **4 role tracks × 125 nodes**, paired with an obsidian technical drawer and **5-dimension profile study planner** ([`#/paths`](https://sanqixian.com/#/paths)) |
| **Hands-On Arena & Interviews** | **12 browser-local LLM operator coding problems** (**60** public/hidden unit tests via Web Worker Pyodide/NumPy + `torch` compat layer, [`#/arena`](https://sanqixian.com/#/arena)) · **36 frontier LLM interview questions** across 6 domains with 3-round follow-ups ([`#/interviews`](https://sanqixian.com/#/interviews)) |
| **Stories, Curriculum & Labs** | **7 volumes · 49 R&D chapters** (**147** dilemma cards · **364** primary references) · **10-stage, 76-question micro-curriculum** · **4 interactive principle labs** (**136-model** VRAM roofline, Attention, Sampling, Tokenizer) |
| **Deep Monographs & Community** | **3 five-layer deep monographs & 4 production troubleshooting sandboxes** ([`#/deep`](https://sanqixian.com/#/deep)) · **24 papers · 32 terms · 10 formulas** · **24 scenarios & 4D mistake radar** · Engineering Blog ([`#/blog`](https://sanqixian.com/#/blog)) & Seven-Tier Ranks ([`#/leaderboard`](https://sanqixian.com/#/leaderboard)) |
| **Craft & Performance** | **33 Apple × Linear routes** · zero-dependency **`SQX_MATH`** typesetter · **4-tier lossless CJK font subsetting (`-81.6%` cold-start WOFF2)** · zero-dependency Karplus-Strong string micro-audio |

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/divider-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/divider-light.svg">
    <img src="docs/assets/divider-light.svg" width="100%" alt="">
  </picture>
</p>

## Why This Repository Exists

In LLM systems engineering and technical interviews, second-hand summaries routinely conflate **total vs. active MoE parameters**, omit **MLA / sliding-window / hybrid-SSM KV-Cache compression**, or fabricate undisclosed dimensions for proprietary models.

**Sanqixian LLM Atlas** enforces two non-negotiable engineering disciplines:

1. **Primary-Source Provenance & Explicit `null`**: Every record in [`data/models_architecture.json`](data/models_architecture.json) is verified directly against official `config.json` files, arXiv technical reports, or model cards. Undisclosed attributes are stored explicitly as `null` — never extrapolated or backfilled (see [`docs/verification_policy.md`](docs/verification_policy.md)).
2. **Executable Architecture Math**: Rather than a static link list, the verified dataset directly powers a zero-dependency Python 3.10+ package (`sqx_atlas`) for **MHA / GQA / MLA KV-Cache compression**, **multi-GPU VRAM sizing**, **Decode HBM bandwidth roofline bounds**, and **CI physical-invariant verification**.

## 30-Second Quick Start

Pure Python 3.10+ standard library — **zero third-party runtime dependencies**:

```bash
git clone https://github.com/XingXingYuoos/sanqixian-llm-atlas.git
cd sanqixian-llm-atlas
pip install --no-build-isolation -e .
```

*(Editable installation registers three console entry points: `sqx-vram`, `sqx-kv`, and `sqx-validate`.)*

### 01 · Multi-GPU VRAM & Decode Bandwidth Roofline (DeepSeek-V3 671B MoE + MLA)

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

List all **136 verified models** with disclosed parameter counts (append `--json` for CI or serving capacity pipelines):

```bash
python -m sqx_atlas.vram_estimator --list
```

### 02 · Analytical KV-Cache Compression & CI Integrity Suite

<details>
<summary><strong>Expand: MHA vs. GQA vs. MLA KV-Cache Compression CLI &amp; Output</strong></summary>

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
<summary><strong>Expand: Automated Dataset Validator &amp; Unit Test Suite</strong></summary>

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

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/divider-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/divider-light.svg">
    <img src="docs/assets/divider-light.svg" width="100%" alt="">
  </picture>
</p>

## Open-Source Core vs. Live Interactive Platform

| Capability | Open-Source Repo (`GitHub`) | Live Platform ([`sanqixian.com`](https://sanqixian.com)) |
|---|---|---|
| **Verified Architecture Dataset** | **154** verified models in JSON + Draft 2020-12 Schema + CI Validator (`136` w/ params, `135` w/ config arch & KV bytes) | **161** curated public models across **7 labs** (`2018–2026`) · **27** core tech nodes · Obsidian Global Atlas |
| **Interactive Architecture Plates** | Structured JSON specs & `online_url` deep links | **154** parameter-level SVG plates + **154-model component deep-dive workbench** (schematics, tensor shapes, PyTorch code) |
| **VRAM & Principle Labs** | Zero-dependency Python CLI & API (`sqx_atlas`) for **136** models | **4 interactive labs**: **136-model** VRAM/roofline calculator, Attention, Sampling, and real Tokenizer |
| **Papers · Glossary · Formulas** | Clean Markdown & JSON ([`glossary_and_formulas.md`](data/glossary_and_formulas.md)) — **24** papers, **32** terms, **10** formulas | Reading checklist cross-linked to models, tech nodes, skill tree, and interactive labs |
| **Vector Skill Tree & Planner** | — *(Web Interactive Graph)* | **165-node** DAG skill tree (**40** master + **125** 4-role nodes) + 5D profile weekly study planner |
| **Operator Arena & Interview Bank** | — *(Protected Practice & Judge Suite)* | **12** browser-local Pyodide operator problems (**60** tests) · **36** frontier interview questions · **7-tier** leaderboard |
| **R&D Stories & Micro-Curriculum** | — *(Protected Original Editorial Work)* | **7 volumes · 49 chapters** (**147** dilemma cards · **364** refs) · **10-stage, 76-question** curriculum · **3** deep monographs & **4** sandboxes |

## Choose Your Learning Track

Launch directly into the full-site knowledge roadmap or a role-specific DAG skill tree on [`sanqixian.com/#/paths`](https://sanqixian.com/#/paths):

| Track | Best For | Signature Modules | Direct Launch |
|---|---|---|---|
| **Full-Site Master Roadmap** | Complete end-to-end LLM architecture & systems mastery | 8 core knowledge domains · 40 granular L1–L3 nodes · role overlay lens | [Open Master Roadmap →](https://sanqixian.com/#/paths?mode=master) |
| **Algorithm & Architecture Deep-Dive** | Pre-training / post-training researchers & ML engineers | 154-model component workbench · 12 operator arena tasks · 26 algorithm interviews | [Start Researcher Track →](https://sanqixian.com/#/paths?track=researcher) |
| **Applied & Systems Engineering** | Backend, full-stack, inference & infra engineers | 136-model VRAM roofline lab · serving systems node · Compare Studio | [Start Engineer Track →](https://sanqixian.com/#/paths?track=engineer) |
| **Foundations & Generalists** | Students, cross-functional builders & newcomers | 10-stage 76-Q curriculum · Sampling lab · landmark R&D stories | [Start Beginner Track →](https://sanqixian.com/#/paths?track=beginner) |
| **AI Product & Tech Strategy** | Product managers, technical leads & decision makers | 7-lab panoramic lineage · open vs. closed compare · real Tokenizer lab | [Start Product Track →](https://sanqixian.com/#/paths?track=product) |

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/divider-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/divider-light.svg">
    <img src="docs/assets/divider-light.svg" width="100%" alt="">
  </picture>
</p>

## Core Analytical Formulations

All equations below are implemented verbatim in [`src/sqx_atlas/`](src/sqx_atlas/) and cross-checked against [`data/glossary_and_formulas.md`](data/glossary_and_formulas.md):

- **Weights VRAM vs. Active Decode Traffic (Dense & Sparse MoE)** — All weights remain resident in HBM during serving, whereas single-token decode reads only active parameters plus per-stream KV cache:

$$\text{Bytes}_{\text{Weights}} = N_{\text{total}} \cdot b_{\text{weight}}, \qquad \text{Bytes}_{\text{DecodeRead}} = N_{\text{active}} \cdot b_{\text{weight}} + \text{Bytes}_{\text{StreamKV}}$$

- **Standard MHA / GQA / MQA KV-Cache Footprint**:

$$\text{Bytes}_{\text{KV}} / \text{token} = 2 \cdot L \cdot n_{\text{kv}} \cdot d_{\text{head}} \cdot b_{\text{dtype}}$$

- **DeepSeek MLA Compressed KV-Cache Footprint**:

$$\text{Bytes}_{\text{MLA}} / \text{token} = L \cdot (d_c + d_{\text{rope}}) \cdot b_{\text{dtype}}$$

- **Pure Recurrent / SSM Architectures (e.g., xLSTM-7B)** — Constant-size recurrent state yields `0 B/token` growing KV-Cache across context length.
- **Decode HBM Bandwidth Roofline Lower Bound** (assuming 72% practical sustained HBM utilization):

$$\text{TPOT}_{\min} \approx \frac{\text{Bytes}_{\text{ActiveWeights}} + \text{Bytes}_{\text{StreamKV}}}{0.72 \cdot \text{BW}_{\text{HBM}}}$$

For complete derivations, symbol tables, all 10 mathematical formula cards, and 32 bilingual terms, read **[`data/glossary_and_formulas.md`](data/glossary_and_formulas.md)**.

### Repository Structure & Verified Assets

<details>
<summary><strong>Expand: Full Repository Directory Tree</strong></summary>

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
│   ├── assets/                      # Apple x Linear light/dark SVGs, 7-lab spectrum & r111 Retina gallery
│   ├── verification_policy.md       # Evidence hierarchy & explicit nullability policy
│   └── platform_architecture.md     # 33-route full-stack production architecture of sanqixian.com
├── .github/workflows/ci.yml         # Automated Python 3.10–3.12 CI verification
├── CONTRIBUTING.md                  # 4-step contribution & primary-source verification guide
├── LICENSE-CODE                     # MIT License (src/, tests/)
└── LICENSE-DATA                     # CC BY-NC-SA 4.0 License (data/, docs/)
```

</details>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/divider-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/divider-light.svg">
    <img src="docs/assets/divider-light.svg" width="100%" alt="">
  </picture>
</p>

## Contributing & Corrections

Spotted a newly published `config.json`, a frontier model release, a new GPU HBM specification, or a KV-Cache derivation worth refining? Primary-source pull requests are welcome:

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

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/divider-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/divider-light.svg">
    <img src="docs/assets/divider-light.svg" width="100%" alt="">
  </picture>
</p>

<p align="center">
  If this verified knowledge base or VRAM roofline CLI saved you time, consider leaving a <strong>★ Star</strong> — and explore the full interactive atlas at <a href="https://sanqixian.com"><strong>sanqixian.com</strong></a>.<br/>
  <sub>Sanqixian · 三七弦大模型图鉴 — Every Activation Chain Resonates.</sub>
</p>
