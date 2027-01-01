# SilkPulse Technical & Domain Specification

## 1. Geographic & Temporal Scope

- **Countries (`CountryCode`):** `KZ` (Kazakhstan), `UZ` (Uzbekistan), `KG` (Kyrgyzstan), `TJ` (Tajikistan), `TM` (Turkmenistan).
- **Historical calibration window:** `2015-2025` (real open indicators, frozen into `data/ca_baseline.json` with source URLs and indicator codes).
- **Simulation horizon:** `2026-2040` (annual discrete step `t`, deterministic pure function `simulate(baseline, levers, shocks) -> SimulationResult`).

## 2. Open Data Sources (Zero Fabricated Baseline Numbers)

Every baseline metric in `data/ca_baseline.json` carries `{ value, year, source, indicator_code }`:

| Domain | Source | Key Indicators |
|---|---|---|
| Macro & Fiscal | World Bank API (`api.worldbank.org/v2`) | GDP (`NY.GDP.MKTP.CD`), GDP/capita (`NY.GDP.PCAP.CD`), GDP growth (`NY.GDP.MKTP.KD.ZG`), Inflation CPI (`FP.CPI.TOTL.ZG`), Debt/GDP (`GC.DOD.TOTL.GD.ZS`) |
| Labor & Remittances | World Bank / ILO | Population (`SP.POP.TOTL`), Urbanization (`SP.URB.TOTL.IN.ZS`), Personal remittances % GDP (`BX.TRF.PWKR.DT.GD.ZS`), Agriculture % GDP (`NV.AGR.TOTL.ZS`) |
| Energy & Water | Ember Energy / FAO AQUASTAT | Electricity generation mix (hydro / gas / coal / renewables), Freshwater withdrawal stress (`ER.H2O.FWST.ZS`) |
| Trade & Commodities | UN Comtrade / ADB / IMF WEO | Middle Corridor transit share, Oil/Gas/Gold/Uranium/Cotton export exposure weights |

## 3. Coupled Causal Simulation Engine (`engine/`)

Pure TypeScript module (`zero` React/DOM dependencies) running in `< 10ms` per 15-year run so sliders update at 60fps.

### Core State Vector per Country (~25 coupled variables)
- **Macro:** `gdp`, `gdpPerCapita`, `gdpGrowth`, `inflation`, `fiscalBalance`, `debtToGdp`, `fdi`
- **External & Trade:** `exports`, `transitVolume`, `remittancesPctGdp`, `commodityPriceIndex`
- **Water-Energy Nexus (Signature Regional Mechanic):**
  - Upstream hydro release (`KG`, `TJ`) -> winter electricity availability vs summer irrigation runoff
  - Downstream irrigation water availability (`UZ`, `KZ`, `TM`) -> agricultural output -> food inflation -> social stability
  - Joint water-energy treaty lever reduces winter deficit AND downstream drought penalty simultaneously
- **Structural & Social:** `powerBalance`, `renewablesShare`, `waterStress`, `humanCapitalIndex`, `stabilityIndex`

### Policy Levers (Bounded Numeric Controls)
1. `taxRateDelta` (`-5..+5` pp)
2. `energyCapexMix` (`hydro | gas | nuclear | renewables`, budget-constrained)
3. `transitCustomsReform` (`0..100` index, boosts Middle Corridor throughput + lowers trade friction)
4. `waterCooperation` (`0..100`, cross-border upstream/downstream sharing treaty)
5. `policyRateDelta` (`-4..+6` pp, inflation vs growth trade-off)
6. `educationItSpend` (`% GDP`, lagged 3-5y productivity boost)

### Causal Trace Output (Explainability)
Every simulation step records top-5 causal edges `{ year, fromNode, toNode, country, delta, explanation }` so the UI highlights *why* a lever or shock moved any metric across borders (1st, 2nd, and 3rd-order ripples).

## 4. Verification Suite (`engine/__tests__/`, Target: 40+ Vitest Tests)

1. **Structural invariants:** zero `NaN`/`Infinity`, bounded percentages (`0..100`), population/GDP positivity, conservation of budget allocation.
2. **Sign & monotonicity tests:** higher water drought -> lower downstream agri output & higher food inflation; higher customs reform -> higher transit volume; higher policy rate -> lower inflation with growth drag.
3. **15 Named Macro-Shock Stress Tests:** Syr Darya `-25%` drought, oil `$45`, Middle Corridor `+40%`, winter energy spike, remittances `-25%`, joint KZ-UZ nuclear + customs pact, etc.
4. **Determinism & performance:** identical seed/inputs -> byte-identical JSON output in `< 15ms`.

## 5. Turn-Based Game Mode («Council of Central Asia»)

- **Length:** 10 turns (`2026 -> 2036`), 1 turn = 1 year.
- **Resources per turn:** Fiscal Budget points + Political Capital (`0..100`).
- **15 Realistic Shock Event Cards:** e.g., «Маловодье Сырдарьи -25%», «Бум Среднего коридора +40%», «Нефть $45», «Зимний энергодефицит», «Сжатие переводов -20%», «Тарифная реформа ЕАЭС/ЕС», «Бум уранового спроса».
- **Turn loop:** Event card drawn -> player picks 1-2 policy responses within budget -> engine simulates year + cross-border ripples -> live causal trace card shown -> next turn.
- **Endgame scoring:** Composite score across GDP/capita growth, inflation control, water-energy resilience, debt discipline, and regional stability -> archetype badge («Транзитный тигр», «Водный дипломат», «Ресурсная ловушка», «Технологический рывок», «Хрупкий баланс»).

## 6. Step 5 Natural-Language Scenario Compiler

- **Input:** Free-text user shock/reform in EN or RU (<= 300 chars).
- **Contract:** Step 5 returns strict JSON matching Zod schema `ScenarioPatchSchema`:
  ```ts
  type ScenarioPatch = {
    title: string;
    startYear: number; // 2026..2039
    durationYears: number; // 1..15
    countryPatches: Array<{
      country: "KZ" | "UZ" | "KG" | "TJ" | "TM";
      leverDeltas?: Record<string, number>;
      shockMultipliers?: Record<string, number>;
    }>;
    assumptions: string[]; // max 4 concise bullets
  };
  ```
- **Endpoint:** OpenAI-compatible `POST https://api.stepfun.ai/v1/chat/completions`, model `step-5` (supports `reasoning_effort` and structured JSON output).
- **Offline/Zero-Key Guarantee:** Ships with 10+ pre-compiled scenario presets so the live `StepPage` demo works 100% standalone for judges without entering any API key; optional BYOK / proxy connects live Step 5 calls.

## 7. Web UI & Visual Quality Floor (`web/`)

- **Stack:** Vite + React + TypeScript + Tailwind CSS + `shadcn/ui` + ECharts + custom clean SVG map of the 5 states (with animated cross-border flow lines for rivers & Middle Corridor).
- **Design Discipline:** Single analytical dark theme (high-contrast tokens, `tabular-nums` for all figures, `<= 2` font families, zero nested cards, zero emoji icons, zero `U+2014` in RU copy). Verify with `frontcraft` Playwright QA (`390 / 768 / 1280` viewports, 0 horizontal overflow, WCAG AA + APCA contrast).
