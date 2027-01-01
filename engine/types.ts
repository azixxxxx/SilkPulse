export const COUNTRY_CODES = ["KZ", "UZ", "KG", "TJ", "TM"] as const;
export type CountryCode = (typeof COUNTRY_CODES)[number];

export const BASELINE_METRIC_KEYS = [
  "gdp",
  "gdpPerCapita",
  "gdpGrowth",
  "inflation",
  "debtToGdp",
  "fdi",
  "population",
  "urbanization",
  "remittancesPctGdp",
  "agricultureGdp",
  "waterStress",
  "renewablesShare",
  "hydroShare",
  "tradeGdp",
  "exportsGdp",
] as const;
export type BaselineMetricKey = (typeof BASELINE_METRIC_KEYS)[number];

export const SIMULATION_METRIC_KEYS = [
  ...BASELINE_METRIC_KEYS,
  "fiscalBalance",
  "transitVolume",
  "commodityPriceIndex",
  "powerBalance",
  "humanCapitalIndex",
  "stabilityIndex",
  "foodInflation",
  "electricityDeficit",
  "irrigationWater",
  "politicalCapital",
] as const;
export type SimulationMetricKey = (typeof SIMULATION_METRIC_KEYS)[number];

export interface MetricObservation {
  value: number | null;
  year: number | null;
  source: "World Bank";
  indicator_code: string;
  url: string;
  history: Record<number, number>;
}

export interface CountryBaseline {
  code: CountryCode;
  iso3: string;
  name: string;
  metrics: Record<BaselineMetricKey, MetricObservation>;
}

export interface BaselineGap {
  country: CountryCode;
  indicator_code: string;
  indicator: string;
  period: string;
  reason: string;
}

export interface BaselineMetadata {
  title: string;
  source: "World Bank";
  api_base: string;
  period_start: 2015;
  period_end: 2025;
  fetched_at: string;
  country_count: 5;
  indicator_count: 15;
  api_last_updated: Record<string, string | null>;
  selection_rule: string;
  notes: string[];
}

export interface BaselineData {
  metadata: BaselineMetadata;
  countries: Record<CountryCode, CountryBaseline>;
  gaps: BaselineGap[];
}

export type EnergyCapexMix = "hydro" | "gas" | "nuclear" | "renewables";

export interface PolicyLevers {
  taxRateDelta: number;
  energyCapexMix: EnergyCapexMix;
  transitCustomsReform: number;
  waterCooperation: number;
  policyRateDelta: number;
  educationItSpend: number;
}

export type ShockSeverity = "moderate" | "severe" | "critical";

export interface ShockCard {
  id: string;
  title: string;
  description: string;
  startYear: number;
  durationYears: number;
  targetCountries: CountryCode[];
  severity: ShockSeverity;
  multipliers: Record<string, number>;
  sourceNote: string;
}

export interface CausalEdge {
  year: number;
  fromNode: string;
  toNode: string;
  country: CountryCode;
  delta: number;
  explanation: string;
}

export interface AnnualMetricPoint {
  year: number;
  value: number;
}

export interface CountrySimulation {
  trajectories: Record<SimulationMetricKey, AnnualMetricPoint[]>;
}

export interface SimulationResult {
  baselineYear: 2025;
  startYear: 2026;
  endYear: 2040;
  countries: Record<CountryCode, CountrySimulation>;
  causalEdges: CausalEdge[];
}

export interface ScenarioCountryPatch {
  country: CountryCode;
  leverDeltas?: Record<string, number> | undefined;
  shockMultipliers?: Record<string, number> | undefined;
}

export interface ScenarioPatch {
  title: string;
  startYear: number;
  durationYears: number;
  countryPatches: ScenarioCountryPatch[];
  assumptions: string[];
}

export interface Step5CompilerConfig {
  endpoint: "https://api.stepfun.ai/v1/chat/completions";
  model: "step-5";
}
