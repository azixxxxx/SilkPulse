# SilkPulse 6-Day Build Roadmap (Jan 1 - Jan 6, 2027)

Official Hackathon Window: **Dec 29, 2026 - Jan 8, 2027** (internal freeze target: **Jan 6, 2027**, leaving Jan 7-8 as buffer).

## Operating Model: StepCode Authors, T3 Verifies
- **Authoring:** All application code (`data/`, `engine/`, `web/`, tests) is written in **Step Code** (`step-5` + `--plan` + `/ultracode` + `StepPage`).
- **Verification:** Independent T3 read-only review threads (`Astra Medium` / `codex/gpt-6.3-astra`, Playwright QA, invariant audits) audit each milestone and return precise fix prompts for Step Code.
- **Local Toolchain Note:** Use `pnpm` (`pnpm.cmd` on PATH; `npm` is not installed), `node v24.21.0`, `Python 3.12`, PowerShell 5.1 (`;` instead of `&&`).

## Operational Rules for Step Code + Step 5

- **Verification Loop First:** Build `vitest` tests alongside `engine/` on Day 1-2 so Step 5 iterates against deterministic green/red signals, never guesses.
- **Step Code Native Features:** Use `--plan` before each milestone, `/ultracode` for parallel independent branches (`data`, `engine`, `game`, `web`), and `--completion-review` before closing each day.
- **Beijing 2x Peak Guard:** Schedule heavy `Step 5` (`xhigh`/`max`) & `/ultracode` loops outside Mon-Fri `04:00-07:00` and `09:00-13:00 MSK` (`09:00-12:00` & `14:00-18:00 UTC+8`). Note: **Jan 2-3 (Sat-Sun) are 24/7 off-peak 1x!**
- **UI Stop-Rule:** Use fixed `shadcn/ui` components + `frontcraft` QA linter; max 2 visual fix passes (zero open-ended CSS loops).

## Day-by-Day Schedule

| Day | Date | Milestone | Deliverables & Gate |
|---|---|---|---|
| **Day 1** | **Jan 1 (Thu/Fri)** | Data Pipeline & Repo Scaffold | `data/fetch_worldbank.py` -> frozen `data/ca_baseline.json` (5 countries, 2015-2025, real indicators + source metadata); Vite + React + TS + Vitest scaffold; Zod schemas for `ScenarioPatch` and `BaselineData`. Gate: data schema test PASS, 0 missing countries. |
| **Day 2** | **Jan 2 (Sat, 1x all day)** | Deterministic Causal Engine (`engine/`) | Pure-TS 5-country system-dynamics model + water-energy nexus + Middle Corridor block + causal trace recorder + **40+ Vitest invariant & shock tests**. Gate: `vitest run` 40/40 PASS, `< 15ms` per 15y run, Astra Medium review. |
| **Day 3** | **Jan 3 (Sun, 1x all day)** | Game Logic + Core Web Sandbox | 15 crisis shock cards, 10-turn game state machine + archetype scoring + unit tests; interactive SVG map of 5 countries + slider panel + ECharts multi-country forecasts + causal trace drawer. Gate: engine+game tests PASS, `tsc --noEmit` + `vite build` exit 0. |
| **Day 4** | **Jan 4 (Mon)** | Playable Crisis Mode + Scenario Presets | Full 10-turn playable «Council of Central Asia» UI (budget/political capital HUD, event cards, cross-border ripple highlights, end-of-game scorecard); 10+ pre-baked scenario presets + source inspector modal. Gate: E2E Playwright happy-path test PASS. |
| **Day 5** | **Jan 5 (Tue)** | Step 5 Scenario Compiler + Frontcraft QA | Natural-language Step 5 compiler (Zod validation + clean error/offline fallback); run `frontcraft qa` (390/768/1280, WCAG+APCA, 0 overflow, 0 slop) + cross-family visual review + max 2 fix passes + Astra Medium audit. |
| **Day 6** | **Jan 6 (Wed)** | Deploy to StepPage, Demo Video & Submit | Static build deployed live on `StepPage`; full test regression green; record 2-min demo video showcasing Sandbox + 10-Turn Game + Step 5 NL shock + Vitest proof + Step Code `/ultracode` workflow; submit final entry! |
