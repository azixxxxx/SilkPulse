# SilkPulse Agent Guide

## Project Identity
- **Product:** `SilkPulse` (Central Asia 2040): interactive 5-country macro simulator & 10-turn crisis game for the StepUp AI Hackathon (`https://github.com/azixxxxx/SilkPulse`, Dec 29, 2026 - Jan 8, 2027; internal freeze Jan 6, 2027).
- **Authoring Split:** **Step Code** (`step-5`) authors all implementation code; T3 orchestrator writes specs/prompts and runs read-only verification/review threads (`Astra Medium` / QA).
- **Primary Specs:** Read [README.md](README.md), [docs/SPEC.md](docs/SPEC.md), and [docs/ROADMAP.md](docs/ROADMAP.md) before planning or coding.
- **Local Toolchain:** Windows PowerShell 5.1 (no `&&`/`||`, use `;`), `node v24.21.0`, **`pnpm`** (`npm` is absent), `Python 3.12`, `step.exe 0.1.9`.

## Hard Engineering Rules
- **Pure Engine Separation:** `engine/` MUST stay pure TypeScript with zero React/DOM/browser dependencies and run a 15-year simulation in `< 15ms`.
- **Verification Loop First:** Every equation, water-energy link, and shock card requires a deterministic `vitest` test (invariants, monotonicity, zero `NaN`). Never weaken tests to pass.
- **Real Open Data Only:** Baseline 2015-2025 figures MUST come from frozen `data/ca_baseline.json` with indicator codes and source URLs (World Bank / Ember / FAO / ADB). Never invent statistics.
- **Offline-First Demo:** The deployed static site (`StepPage`) MUST be 100% playable (Sandbox + 10-Turn Game + 10+ pre-compiled scenarios) with zero API keys; live Step 5 NL compilation is additive via strict Zod `ScenarioPatchSchema`.
- **UI Anti-Loop Guard:** Use fixed `shadcn/ui` + Tailwind analytical theme + `frontcraft` Floor rules. Max 2 visual fix passes; no open-ended CSS polishing without a failing lint ID or review finding.
- **Russian Copy Hygiene:** Zero em-dash (`U+2014`) in Russian UI strings or docs; use guillemets `«...»`.

<!-- agent-core:begin -->
## Agent Core Memory
- Read `brain/index.md` at session start (after `~/.agents/brain-global/index.md`) and `HANDOFF.md` last (`<= 80` lines).
- Single-writer rule: T2 workers never edit `brain/`; T1 stages `<= 3` lessons in `HANDOFF.md` (`reflect_staged`); only T0 promotes to `brain/` or `brain-global/`.
- Rebuild `brain/index.md` with `node ~/.agents/bin/brain-index.mjs build --root .` after updates.
<!-- agent-core:end -->
