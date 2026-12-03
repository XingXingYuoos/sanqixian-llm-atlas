# Online Platform Architecture (`sanqixian.com`)

This repository open-sources the **verified LLM architecture knowledge base, mathematical reference cards, and Python KV-Cache/VRAM estimation engine** (`MIT` code / `CC BY-NC-SA 4.0` data).

The companion full-stack interactive web platform is deployed in production at **[https://sanqixian.com](https://sanqixian.com)** (private production repository protecting original long-form narratives, interactive SVG diagram plates, and full assessment banks).

## System Overview

```text
                        ┌─────────────────────────────────────────────┐
                        │   Static Frontend (sanqixian.com / HTTPS)   │
                        │  • Role-Based Workspace & Learning Paths    │
                        │  • 154 Interactive SVG Architecture Plates  │
                        │  • 136-Model VRAM / Sampling / MLA Labs     │
                        │  • Side-by-Side Compare Studio & Quiz Bank  │
                        └─────────────────────┬───────────────────────┘
                                              │ Same-Origin JSON API
                                              ▼
                        ┌─────────────────────────────────────────────┐
                        │    FastAPI Backend (Python / Uvicorn)       │
                        │  • scrypt Password Hashing + HttpOnly Cookie│
                        │  • Sliding-Window Rate Limiter              │
                        │  • Resend Email Verification (6-digit OTP)  │
                        │  • Atomic SQLite Transaction Redeem Codes   │
                        │  • Daily-Salted Privacy-Preserving UV Funnel│
                        └─────────────────────┬───────────────────────┘
                                              │ WAL Mode + Foreign Keys
                                              ▼
                        ┌─────────────────────────────────────────────┐
                        │         SQLite (WAL + busy_timeout)         │
                        │  users · sessions · user_progress ·         │
                        │  study_daily · redeem_codes · page_events · │
                        │  audit_logs                                 │
                        └─────────────────────────────────────────────┘
```

## Key Engineering Design Decisions

1. **Zero-Dependency, High-Reliability Backend**: Built on FastAPI + SQLite in `WAL` mode with explicit `BEGIN IMMEDIATE` write transactions for atomic one-time redemption code consumption and idempotent cross-device progress merging.
2. **Privacy-Preserving Funnel Analytics**: Anonymous page and module events (`page_events`) hash visitor fingerprints with a daily rotating salt (`YYYY-MM-DD`), avoiding persistent tracking cookies or plaintext IP storage while still computing daily UV and 14-day conversion funnels in `/admin`.
3. **Active Focus Heartbeat**: Frontend heartbeats only credit focus study duration when `document.visibilityState === 'visible'` and user input occurred within the last 120 seconds, cross-checked against server-side elapsed wall time to prevent spoofing on the global leaderboard.
4. **Open-Core Knowledge Separation**: Core config-verified model parameters, landmark papers, formulas, and analytical memory calculators are openly auditable here, while the interactive web visualizers, 49-chapter engineering stories, scenario practice bank, and cloud progress sync live on `https://sanqixian.com`.
