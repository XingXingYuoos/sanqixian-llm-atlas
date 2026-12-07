# Online Platform Architecture (`sanqixian.com` / `sanqixian.cn`)

This repository open-sources the **verified LLM architecture knowledge base, mathematical reference cards, and zero-dependency Python KV-Cache / VRAM roofline engine** (`MIT` code / `CC BY-NC-SA 4.0` data).

The companion full-stack interactive web platform — **Sanqixian · LLM Architecture Atlas (「三七弦 · 大模型图鉴」)** — runs in production on a Singapore dual-domain edge at **[https://sanqixian.com](https://sanqixian.com)** and **[https://sanqixian.cn](https://sanqixian.cn)**. Original editorial chapters, interactive SVG component workbenches, browser-local operator test suites, and interview banks remain in a private production repository to protect authored content.

---

## Production Scale Snapshot (`r111`)

| Dimension | Live Platform Coverage | Open-Source Mirror in This Repo |
|---|---|---|
| **Frontier Labs & Lineage** | **7** frontier labs (`2018–2026`) · **161** curated public models · **27** core tech & system nodes · Obsidian Global Atlas (`#/globe`) | **154** config/paper-verified LLM records (`data/models_architecture.json`, `null`-strict) |
| **Interactive Architecture Plates** | **154** parameter-level SVG plates + lazy-loaded **154-model component deep-dive workbench** (internal SVG schematics, live tensor shapes, PyTorch code) | Verified `config_arch` topology & per-token KV-Cache bytes (`135` models) |
| **Vector Skill Tree & Roadmap** | **165-node** interactive DAG skill tree (**8** core knowledge domains × **40** granular master nodes + **4** role tracks × **125** nodes) + 5D profile weekly study planner (`#/paths`) | Landmark papers roadmap (`data/papers_roadmap.json`) & study formula sheet |
| **Operator Arena & Interview Prep** | **12** browser-local LLM operator coding problems (**60** public/hidden unit tests via Web Worker Pyodide/NumPy + lightweight `torch` compat layer, `#/arena`) · **36** frontier interview questions (`#/interviews`) | Analytical Python CLI (`sqx_atlas.vram_estimator`, `sqx_atlas.kv_cache`) |
| **Inference Labs & R&D Narratives** | **4** interactive principle labs (**136-model** VRAM roofline, Attention, Sampling, Tokenizer) · **7** volumes **49** R&D chapters (**147** dilemma cards · **364** refs) · **10**-stage **76**-question micro-curriculum · **3** 5-layer deep monographs & **4** troubleshooting sandboxes · Engineering Blog & 7-tier Ranks | Zero-dependency Python estimator for **136** models + **24** papers / **32** terms / **10** formulas |
| **Visual System & Delivery** | **33** **Apple × Linear** optical-craft routes · **`SQX_MATH`** zero-dependency formula engine · **`-81.6%`** cold-start CJK font transfer via 4-tier lossless `unicode-range` subsetting + `sqx-perf v1.1` + `zstd` | CI-verified Draft 2020-12 JSON Schema & physical-invariant validator (`sqx_atlas.validator`) |

---

## End-to-End System Architecture

```mermaid
flowchart TB
    subgraph Client["Browser Runtime · Apple x Linear Optical Craft (33 Routes)"]
        direction TB
        Intro["Obsidian 6-Act Opening Theater & 3+7 Medallion (#/)"]
        Router["33-Route SPA Shell (Magazine / Global Atlas / Skill Tree / Compare / Labs / Interviews / Blog)"]
        Workbench["154-Model Component Deep-Dive Workbench (On-Demand Lazy Loader)"]
        Arena["Browser-Local Operator Coding Arena (Web Worker · Pyodide/NumPy + Torch Compat · Zero Server Load)"]
        Perf["sqx-perf v1.1 + SQX_MATH + 4-Tier Lossless CJK Font Subsetting (-81.6% Cold WOFF2)"]
        Audio["sqx-sfx Zero-Dependency Web Audio Engine (Karplus-Strong Plucked Strings · 3+7 Spatial Panning)"]

        Intro --> Router
        Perf --> Router
        Router --> Workbench
        Router --> Arena
        Router --> Audio
        Workbench --> Audio
    end

    subgraph Edge["Singapore Dual-Domain Edge · Caddy HTTPS"]
        Caddy["Caddy Reverse Proxy (sanqixian.com + sanqixian.cn · Auto TLS 1.3 · HTTP/2 & HTTP/3 · zstd / gzip)"]
    end

    subgraph Backend["Application Tier · FastAPI + Uvicorn"]
        API["Same-Origin JSON API (scrypt Auth · HttpOnly Cookie · Rate Limiter · GitHub Stats Cache · Custom Study Planner)"]
        Mail["Resend Transactional Mailer (6-Digit OTP Email Verification)"]
        Analytics["Privacy-Preserving Daily-Salted UV & Active Focus Heartbeat Validator"]
    end

    subgraph Storage["Persistence Tier · SQLite WAL"]
        DB[("SQLite WAL + busy_timeout + FK · users / sessions / user_progress / study_daily / arena_submissions / interview_progress / blog_posts / redeem_codes / page_events")]
    end

    Client -- "HTTPS (HTTP/2 & HTTP/3 + zstd/gzip)" --> Caddy
    Caddy -- "Static Assets + Immutable Versioned Chunks" --> Client
    Caddy -- "Same-Origin /api/*" --> API
    API --> Mail
    API --> Analytics
    API -- "BEGIN IMMEDIATE Atomic Transactions" --> DB
    Analytics -- "Daily-Salted UV & Verified Focus Seconds" --> DB
```

---

## Frontend Architecture & Runtime Modules

| Layer / Module | Scope & Responsibilities | Engineering Highlights |
|---|---|---|
| **Obsidian 6-Act Opening Theater (`#/`)** | Calibrated pure-black (`#000000`) opening sequence featuring the official **3+7 raw-string circular emblem**, titanium precision rings, and dual-medium silver & ice-blue optical strings | Deterministic choreography with instant skip/jump controls, permanent Act 06 finale lock, reduced-motion awareness, and zero external video bloat |
| **33-Route Apple × Linear UI & `SQX_MATH`** | Unified optical design language across Magazine Home (`#/magazine`), Workspace (`#/workspace`), Obsidian Global Map (`#/globe`), R&D Atlas (`#/atlas`), 4-Module Learning Hub (`#/learn`), 165-Node Skill Tree (`#/paths`), Operator Arena (`#/arena`), Interview Bank (`#/interviews`), Deep Monographs (`#/deep`), Compare Studio, Labs, Stories, Blog, and Leaderboard | Pure porcelain (`#FFFFFF` / borderless concentric `#F5F5F7`), single-voltage Apple Blue (`#0071E3` / `#2997FF`), dark-panel `1px` top specular catchlight, zero-dependency `SQX_MATH` typesetting engine, and 100% self-hosted SIL OFL-1.1 typography (`Inter`, `Noto Sans SC`, `Noto Serif SC`, `Fragment Mono`) |
| **154-Model Component Deep-Dive Workbench** | Interactive SVG architecture plates with clickable blocks (`Attention / GQA / MLA / Sparse MoE / Norm / RoPE / SSM`) opening grounded technical inspection panels | **On-demand lazy loading**: component schematics and payload hydrate only on model-detail entry (`0 B` overhead on `#/` and `#/magazine`) |
| **Browser-Local Operator Coding Arena (`#/arena`)** | 12 frontier LLM operator coding problems (`RMSNorm`, `SwiGLU`, `RoPE`, `GQA`, `FlashAttention`, `MLA`, `MoE Top-K`, etc.) with 60 public and hidden numerical tests | **Zero server compute**: executes user Python code inside an isolated browser **Web Worker** backed by lazily loaded Pyodide/NumPy and a custom lightweight `torch` compatibility layer |
| **`sqx-perf v1.1` & 4-Tier CJK Font Subsetting** | Critical-path scheduling, lossless 4-tier `unicode-range` Chinese variable-font slicing (`p0`–`p3`), CORS-aligned idle slice warmup, and deferred script/CSS hydration | Cuts cold-start CJK WOFF2 payload by **`-81.6%`** on `#/` (`1.42 MB → 261 KB`) and **`-59.8%`** on `#/magazine` (`571 KB`) with 100% cmap parity across all 4 tiers |
| **`sqx-sfx` Physical String Soundscape** | Zero-dependency **Web Audio API** acoustic feedback layer built on **Karplus-Strong plucked-string synthesis** | Tactile micro-audio with **3+7 stereo staging**, debounced triggers, persistent mute/timbre toggle, and mobile `AudioContext` gesture unlock |

---

## Edge, Backend & Data Persistence

| Layer | Technology | Key Production Guarantees |
|---|---|---|
| **Singapore Dual-Domain Edge** | **Caddy** (`sanqixian.com` & `sanqixian.cn`) | Independent Let's Encrypt TLS 1.3 certificates across global and mainland-friendly domains, native **`zstd` and `gzip`** encoding, immutable `?v=` asset caching, and reverse proxying to Uvicorn |
| **API & Identity Service** | **FastAPI** + **Uvicorn** | `scrypt` password hashing, `HttpOnly` / `SameSite` session cookies, sliding-window rate limiting, **Resend** 6-digit OTP email verification, 60-second cached `/api/github/repo-stats`, and 5D custom study plan generation |
| **Atomic Persistence** | **SQLite** (`WAL` mode + `busy_timeout` + foreign keys) | Explicit `BEGIN IMMEDIATE` write transactions guarantee single-use redemption code atomicity and idempotent cross-device merging across progress, operator submissions, interview mastery, blog posts, and seven-tier leaderboards |
| **Privacy-Preserving Analytics** | Daily-Salted UV & Active Focus Heartbeat | Visitor fingerprints in `page_events` are hashed with a daily rotating salt (`YYYY-MM-DD`) — zero third-party trackers, zero plaintext IP retention; focus heartbeats verify visible tab state and active user interaction against server wall time |

---

## Core Architectural Principles

1. **Zero-Dependency Craftsmanship**: From the browser-side `SQX_MATH` typesetter and `sqx-sfx` Karplus-Strong synthesizer to the Python `sqx_atlas` CLI and FastAPI + SQLite WAL backend, every critical path avoids unnecessary external runtime bloat.
2. **Performance & Optical Precision by Construction**: Borderless concentric surfaces, lossless 4-tier CJK font subsetting (`-81.6%` cold-start WOFF2), lazy-loaded 154-model workbenches, and browser-local Web Worker code judging keep interaction latency crisp and server operating cost minimal.
3. **Strict Open-Core Verification Boundary**: All config-verified model specifications, landmark papers, analytical KV-Cache/VRAM formulas, and CI schema validators are openly auditable in this repository (see [`verification_policy.md`](verification_policy.md)), while original editorial narratives, SVG workbenches, operator test suites, and synced workspaces live on `https://sanqixian.com` and `https://sanqixian.cn`.
