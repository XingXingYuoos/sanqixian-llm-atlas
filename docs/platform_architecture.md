# Online Platform Architecture (`sanqixian.com` / `sanqixian.cn`)

This repository open-sources the **verified LLM architecture knowledge base, mathematical reference cards, and Python KV-Cache / VRAM estimation engine** (`MIT` code / `CC BY-NC-SA 4.0` data).

The companion full-stack interactive web platform — **Sanqixian · LLM Architecture Atlas (「三七弦 · 大模型图鉴」)** — is deployed in production on a Singapore dual-domain edge at **[https://sanqixian.com](https://sanqixian.com)** and **[https://sanqixian.cn](https://sanqixian.cn)** (private production repository protecting original 49-chapter engineering narratives, 154 interactive SVG component plates, 147 architectural trade-off cards, and the 10-stage / 76-question assessment bank).

---

## Production Scale Snapshot

| Dimension | Live Platform Coverage | Open-Source Mirror in This Repo |
|---|---|---|
| **Flagship Labs & Model Variants** | **7** flagship labs · **161** model variants | **154** config/paper-verified LLM records (`data/models_architecture.json`) |
| **Interactive Architecture Plates** | **154** interactive SVG plates + full-component deep-dive workbenches (lazy-loaded) | Verified `config_arch` topology & KV specs (`135` models) |
| **Inference & VRAM Modeling** | **136** VRAM-estimable models + Sampling / Attention / MLA labs | Analytical Python CLI (`sqx_atlas.vram_estimator`, `sqx_atlas.kv_cache`) |
| **Engineering Narrative & Practice** | **49** story chapters · **147** trade-off dilemma cards · **10** stages / **76** questions | Landmark papers roadmap (`data/papers_roadmap.json`) & formula sheet |
| **Client Routes & Delivery** | **26** Apple × Linear routes · **`-81.6%`** cold-start CJK font payload via 4-tier lossless `unicode-range` subsetting + `sqx-perf v1.1` + `zstd` | CI-verified schema & physical-invariant validator (`sqx_atlas.validator`) |

---

## End-to-End System Architecture

```mermaid
flowchart TB
    subgraph Client["Browser Runtime · Editorial Precision (22 Routes)"]
        direction TB
        Intro["Obsidian 6-Act Opening Film & 3+7 Raw-String Breaking-Circle Logo"]
        Router["22-Route SPA Shell (Role Workspaces / Magazine / Compare / Labs / Quiz)"]
        Workbench["154-Model Full-Component Deep-Dive Workbench (On-Demand Lazy Loader)"]
        Perf["sqx-perf Runtime Layer (15 Deferred Scripts · Async Non-Critical CSS · Idle Prefetch)"]
        Audio["sqx-sfx Zero-Dependency Web Audio Engine (Karplus-Strong Strings · 3 Timbres · 3+7 Panning)"]

        Intro --> Router
        Perf --> Router
        Router --> Workbench
        Router --> Audio
        Workbench --> Audio
    end

    subgraph Edge["Singapore Dual-Domain Edge · Caddy HTTPS"]
        Caddy["Caddy Reverse Proxy (sanqixian.com + sanqixian.cn · Auto TLS · zstd / gzip · Cache Headers)"]
    end

    subgraph Backend["Application Tier · FastAPI + Uvicorn"]
        API["Same-Origin JSON API (scrypt Auth · HttpOnly Cookie · Sliding-Window Rate Limiter)"]
        Mail["Resend Transactional Mailer (6-Digit OTP Verification)"]
        Analytics["Privacy-Preserving Funnel & Focus Heartbeat Validator"]
    end

    subgraph Storage["Persistence Tier · SQLite WAL"]
        DB[("SQLite WAL + busy_timeout + FK · users / sessions / user_progress / study_daily / redeem_codes / page_events / audit_logs")]
    end

    Client -- "HTTPS (HTTP/2 & HTTP/3 + zstd/gzip)" --> Caddy
    Caddy -- "Static Assets + Immutable Chunks" --> Client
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
| **Obsidian 6-Act Entrance & 3+7 Logo** | Cinema-grade 6-act obsidian opening sequence (`#/`) featuring the **3+7 raw-string breaking-circle** emblem (`三七弦`) transitioning cleanly into the reading desk | Deterministic choreography with instant skip/return persistence, reduced-motion awareness, and zero external video bloat |
| **26-Route Apple × Linear UI & `SQX_MATH`** | Unified optical visual system spanning Theater Opening (`#/`), Magazine Home (`#/magazine`), Workspace Home (`#/workspace`), 4 role tracks, Obsidian Global Map (`#/globe`), R&D Atlas (`#/atlas`), Compare Studio, Labs, 5-Layer Deep Monographs (`#/deep`), Stories, and 10-Stage Quiz | Pure porcelain (`#FFFFFF` / borderless `#F5F5F7`) & calibrated obsidian (`#000000` with `1px` catchlight) surfaces, zero-dependency `SQX_MATH` typesetting engine, and 100% self-hosted SIL OFL-1.1 typography without multi-framework bundle overhead |
| **154-Model Component Deep-Dive Workbench** | Interactive SVG architecture plates with clickable internal blocks (Attention / GQA / MLA / Sparse MoE / Norm / RoPE / SSM) opening parameter-grounded inspection drawers | **On-demand lazy loading**: only the active model's diagram graph and component inspector payload hydrate on selection, keeping initial TTI lean across all 154 models |
| **`sqx-perf v1.1` & 4-Tier CJK Font Subsetting** | Critical-path scheduling, lossless 4-tier `unicode-range` Chinese variable-font slicing (`p0`–`p3`), CORS-aligned idle slice warmup, and deferred hydration orchestration | Cuts cold-start CJK WOFF2 transfer by **`-81.6%`** on `#/` (`1.42 MB → 261 KB`) and **`-59.8%`** on `#/magazine` (`571 KB`) while preserving 100% cmap glyph parity across all 4 tiers, paired with 15 deferred scripts, async secondary CSS, and edge `zstd`/`gzip` |
| **`sqx-sfx` Physical String Soundscape** | Zero-dependency **Web Audio API** acoustic interaction layer built on **Karplus-Strong plucked-string synthesis** | **No background music**; **3 selectable string timbres**; **3+7 spatial stereo panning** mirroring the brand motif; **4 role-specific curtain-transition ceremonial chords**; debounce throttling, persistent mute/timbre toggle, and mobile `AudioContext` gesture unlock |

---

## Edge, Backend & Data Persistence

| Layer | Technology | Key Production Guarantees |
|---|---|---|
| **Singapore Dual-Domain Edge** | **Caddy** (`sanqixian.com` & `sanqixian.cn`) | Automatic HTTPS / TLS provisioning across both global and mainland-friendly domains, native **`zstd` and `gzip`** content encoding, immutable asset caching, and reverse proxying to Uvicorn |
| **API & Identity Service** | **FastAPI** + **Uvicorn** | `scrypt` password hashing, `HttpOnly` / `SameSite` session cookies, sliding-window rate limiting, and **Resend** 6-digit OTP email verification |
| **Atomic Persistence** | **SQLite** (`WAL` mode + `busy_timeout` + foreign keys) | Explicit `BEGIN IMMEDIATE` write transactions guarantee single-use redemption code atomicity (`redeem_codes`) and idempotent cross-device progress merging (`user_progress`, `study_daily`, `audit_logs`) |
| **Privacy-Preserving Analytics** | Daily-Salted UV & Active Focus Heartbeat | Visitor fingerprints in `page_events` are hashed with a daily rotating salt (`YYYY-MM-DD`) — zero third-party trackers, zero plaintext IP retention; study heartbeats require `document.visibilityState === 'visible'` and user interaction within 120s, cross-checked against server wall time |

---

## Core Architectural Principles

1. **Zero-Dependency Craftsmanship**: Both the client acoustic synthesis (`sqx-sfx` Karplus-Strong Web Audio) and the backend persistence stack (FastAPI + SQLite WAL) avoid heavy external runtimes, minimizing cold-start latency and operational fragility.
2. **Performance by Construction (`sqx-perf`)**: Treating every kilobyte on the critical path as a first-class engineering budget — 15 deferred scripts, async secondary stylesheets, lazy-loaded 154-model component workbenches, and Caddy `zstd`/`gzip` deliver a measured **~40% load speedup**.
3. **Tactile Restraint in Interaction Audio (`sqx-sfx`)**: Sound reinforces spatial orientation and micro-interaction feedback without ever competing with deep reading — zero looping BGM, physically modeled strings with 3+7 stereo staging, and distinct ceremonial transitions for each of the four learning personas.
4. **Open-Core Verification Boundary**: All config-verified model specifications, landmark papers, KV-Cache/VRAM analytical formulas, and schema validators are openly auditable in this repository (see [`verification_policy.md`](verification_policy.md)), while the editorial narratives, interactive SVG deep-dive plates, and synced learning workspace live on `https://sanqixian.com` and `https://sanqixian.cn`.
