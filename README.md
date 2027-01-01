# SilkPulse (Central Asia 2040)

**StepUp AI Hackathon (StepFun / Step Code + Step 5, Dec 29, 2026 - Jan 8, 2027; internal freeze: Jan 6, 2027)**
**Repository:** [github.com/azixxxxx/SilkPulse](https://github.com/azixxxxx/SilkPulse)

> **Hackathon Pitch (`391` chars):**
> For macro analysts, students, and strategy gamers exploring Central Asia. Users input a policy reform or shock (e.g., "-25% Syr Darya drought + Middle Corridor tariff cut"). Step 5 compiles it into validated parameters for a causal 5-country engine on World Bank data. By Jan 6: a live web sandbox & 10-turn crisis game with an interactive map, 2026-2040 forecasts, and causal ripple traces.

## 1. Core Concept

Interactive browser-based macro-economic simulator and turn-based strategy game covering **5 Central Asian states** (**Kazakhstan, Uzbekistan, Kyrgyzstan, Tajikistan, Turkmenistan**) across **2026-2040**, built and verified with **Step 5** inside **Step Code**.

### Three Modes on One Site (100% Client-Side Engine, Deployable on StepPage)

1. **Policy Sandbox:** Interactive SVG map of the 5 countries with live cross-border flows (Middle Corridor transit, Syr Darya / Amu Darya water-energy nexus, electricity grids, remittances). Users adjust policy levers (taxes, energy capex, customs tariffs, water treaties, interest rate, IT/education spend) and see instant 2026-2040 charts plus causal trace explanations.
2. **«Council of Central Asia» (10-Turn Crisis Game, 2026-2036):** Play as a country minister or regional council under real budget and political-capital constraints. Each turn deals a realistic macro-shock card (drought, Middle Corridor surge, oil crash, winter power deficit, remittance drop). The deterministic engine computes 1st, 2nd, and 3rd-order cross-border cascades and scores the final outcome with a policy archetype.
3. **Natural-Language Scenario Compiler (Step 5):** Type any free-text policy shock (e.g., «Joint KZ-UZ nuclear plant + unified digital customs in 2028»). Step 5 compiles it into a strict Zod-validated JSON parameter patch, runs the deterministic engine, and generates a concise causal briefing. Works 100% offline/static with 10+ pre-baked scenarios even without an API key.

## 2. Target Architecture

```text
data/              # Open data fetchers (World Bank / Ember / FAO) -> frozen ca_baseline.json + sources
engine/            # Pure TypeScript deterministic causal engine (zero UI deps, 60fps in browser)
engine/__tests__/  # 40+ Vitest invariant, calibration (2015-2025), and macro-shock tests
web/               # Vite + React + TypeScript + Tailwind + shadcn/ui + ECharts + 5-country SVG map
docs/              # SPEC.md (domain math & schemas) and ROADMAP.md (Jan 1 - Jan 6 build plan)
```

## 3. Why Built Around Step 5 + Step Code

- **Deterministic quantitative core (`engine/` + `vitest`):** Leverages Step 5's verified strength in multi-step math, coupled dependency graphs, and test-driven refactoring.
- **Native Step Code workflow:** Built end-to-end inside **Step Code** (`step-5` + `--plan` + `/ultracode` + `StepPage` static deploy), paired with independent verification reviews.
- **Anti-loop UI discipline:** Fixed `shadcn/ui` analytical design system + `frontcraft` Floor rules prevent open-ended visual polish loops.

## 4. Docs

- Technical & Mathematical Spec: [docs/SPEC.md](docs/SPEC.md)
- 6-Day Build Plan (Jan 1 - Jan 6): [docs/ROADMAP.md](docs/ROADMAP.md)
- Agent Rules: [AGENTS.md](AGENTS.md)
- Live Session State: [HANDOFF.md](HANDOFF.md)
