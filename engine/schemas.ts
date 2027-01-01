import { z } from "zod";
import { BASELINE_METRIC_KEYS, COUNTRY_CODES, SIMULATION_METRIC_KEYS } from "./types.js";
import type {
  BaselineData,
  BaselineGap,
  BaselineMetadata,
  BaselineMetricKey,
  CountryBaseline,
  CausalEdge,
  CountrySimulation,
  MetricObservation,
  PolicyLevers,
  ScenarioPatch,
  ShockCard,
  SimulationResult,
  Step5CompilerConfig,
} from "./types.js";

const API_BASE = "https://api.worldbank.org/v2";
const BASELINE_COUNTRIES = "KAZ;UZB;KGZ;TJK;TKM";

export const BASELINE_INDICATOR_CODES: Record<BaselineMetricKey, string> = {
  gdp: "NY.GDP.MKTP.CD",
  gdpPerCapita: "NY.GDP.PCAP.CD",
  gdpGrowth: "NY.GDP.MKTP.KD.ZG",
  inflation: "FP.CPI.TOTL.ZG",
  debtToGdp: "GC.DOD.TOTL.GD.ZS",
  fdi: "BX.KLT.DINV.WD.GD.ZS",
  population: "SP.POP.TOTL",
  urbanization: "SP.URB.TOTL.IN.ZS",
  remittancesPctGdp: "BX.TRF.PWKR.DT.GD.ZS",
  agricultureGdp: "NV.AGR.TOTL.ZS",
  waterStress: "ER.H2O.FWST.ZS",
  renewablesShare: "EG.ELC.RNEW.ZS",
  hydroShare: "EG.ELC.HYRO.ZS",
  tradeGdp: "NE.TRD.GNFS.ZS",
  exportsGdp: "NE.EXP.GNFS.ZS",
};

export const CountryCodeSchema: z.ZodType<import("./types.js").CountryCode> = z.enum(COUNTRY_CODES);
export const BaselineMetricKeySchema = z.enum(BASELINE_METRIC_KEYS);
export const SimulationMetricKeySchema = z.enum(SIMULATION_METRIC_KEYS);

const HistorySchema = z.record(
  z.coerce.number().int().min(2015).max(2025),
  z.number().finite(),
);

export const MetricObservationSchema: z.ZodType<MetricObservation> = z
  .object({
    value: z.number().finite().nullable(),
    year: z.number().int().min(2015).max(2025).nullable(),
    source: z.literal("World Bank"),
    indicator_code: z.string().regex(/^[A-Z0-9.]+$/),
    url: z.string().url(),
    history: HistorySchema,
  })
  .strict()
  .superRefine((metric, context) => {
    if (metric.value === null) {
      if (metric.year !== null) {
        context.addIssue({ code: "custom", path: ["year"], message: "Null values must have a null year" });
      }
      if (Object.keys(metric.history).length !== 0) {
        context.addIssue({ code: "custom", path: ["history"], message: "Null values must have empty history" });
      }
      return;
    }

    if (metric.year === null) {
      context.addIssue({ code: "custom", path: ["year"], message: "Non-null values must have an observation year" });
      return;
    }
    if (metric.history[metric.year] !== metric.value) {
      context.addIssue({
        code: "custom",
        path: ["history", metric.year],
        message: "Latest value must equal the history entry for its year",
      });
    }
  });

export const CountryBaselineSchema: z.ZodType<CountryBaseline> = z
  .object({
    code: CountryCodeSchema,
    iso3: z.enum(["KAZ", "UZB", "KGZ", "TJK", "TKM"]),
    name: z.string().min(1),
    metrics: z.record(BaselineMetricKeySchema, MetricObservationSchema),
  })
  .strict();

export const BaselineGapSchema: z.ZodType<BaselineGap> = z
  .object({
    country: CountryCodeSchema,
    indicator_code: z.string().regex(/^[A-Z0-9.]+$/),
    indicator: z.string().min(1),
    period: z.literal("2015-2025"),
    reason: z.string().min(1),
  })
  .strict();

export const BaselineMetadataSchema: z.ZodType<BaselineMetadata> = z
  .object({
    title: z.string().min(1),
    source: z.literal("World Bank"),
    api_base: z.literal(API_BASE),
    period_start: z.literal(2015),
    period_end: z.literal(2025),
    fetched_at: z.string().datetime(),
    country_count: z.literal(5),
    indicator_count: z.literal(15),
    api_last_updated: z.record(z.string().min(1), z.string().nullable()),
    selection_rule: z.string().min(1),
    notes: z.array(z.string().min(1)),
  })
  .strict();

export const BaselineDataSchema: z.ZodType<BaselineData> = z
  .object({
    metadata: BaselineMetadataSchema,
    countries: z.record(CountryCodeSchema, CountryBaselineSchema),
    gaps: z.array(BaselineGapSchema),
  })
  .strict()
  .superRefine((baseline, context) => {
    for (const [countryCode, country] of Object.entries(baseline.countries)) {
      if (country.code !== countryCode) {
        context.addIssue({
          code: "custom",
          path: ["countries", countryCode, "code"],
          message: "Country key must match country code",
        });
      }
      for (const metricKey of BASELINE_METRIC_KEYS) {
        const metric = country.metrics[metricKey];
        const expectedCode = BASELINE_INDICATOR_CODES[metricKey];
        const expectedUrl = `${API_BASE}/country/${BASELINE_COUNTRIES}/indicator/${expectedCode}?format=json&per_page=1000&date=2015:2025`;
        if (metric.indicator_code !== expectedCode) {
          context.addIssue({
            code: "custom",
            path: ["countries", countryCode, "metrics", metricKey, "indicator_code"],
            message: `Expected indicator code ${expectedCode}`,
          });
        }
        if (metric.url !== expectedUrl) {
          context.addIssue({
            code: "custom",
            path: ["countries", countryCode, "metrics", metricKey, "url"],
            message: "URL must match the frozen World Bank request",
          });
        }
      }
    }

    const nullMetrics = new Set<string>();
    for (const [countryCode, country] of Object.entries(baseline.countries)) {
      for (const metric of Object.values(country.metrics)) {
        if (metric.value === null) {
          nullMetrics.add(`${countryCode}/${metric.indicator_code}`);
        }
      }
    }
    const documentedGaps = new Set(baseline.gaps.map((gap) => `${gap.country}/${gap.indicator_code}`));
    for (const metric of nullMetrics) {
      if (!documentedGaps.has(metric)) {
        context.addIssue({ code: "custom", path: ["gaps"], message: `Missing gap documentation for ${metric}` });
      }
    }
    for (const gap of documentedGaps) {
      if (!nullMetrics.has(gap)) {
        context.addIssue({ code: "custom", path: ["gaps"], message: `Gap has a non-null metric: ${gap}` });
      }
    }
  });

export const PolicyLeversSchema: z.ZodType<PolicyLevers> = z
  .object({
    taxRateDelta: z.number().finite().min(-5).max(5),
    energyCapexMix: z.enum(["hydro", "gas", "nuclear", "renewables"]),
    transitCustomsReform: z.number().finite().min(0).max(100),
    waterCooperation: z.number().finite().min(0).max(100),
    policyRateDelta: z.number().finite().min(-4).max(6),
    // The spec gives no narrower cap for this % of GDP lever, so enforce the global 0..100 percentage invariant.
    educationItSpend: z.number().finite().min(0).max(100),
  })
  .strict();

const FiniteRecordSchema = z.record(z.string().min(1), z.number().finite());

export const ShockCardSchema: z.ZodType<ShockCard> = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1).max(120),
    description: z.string().min(1).max(500),
    startYear: z.number().int().min(2026).max(2040),
    durationYears: z.number().int().min(1).max(15),
    targetCountries: z.array(CountryCodeSchema).min(1).max(5),
    severity: z.enum(["moderate", "severe", "critical"]),
    multipliers: FiniteRecordSchema,
    sourceNote: z.string().min(1).max(500),
  })
  .strict()
  .superRefine((shock, context) => {
    if (shock.startYear + shock.durationYears - 1 > 2040) {
      context.addIssue({ code: "custom", path: ["durationYears"], message: "Shock must end by 2040" });
    }
    if (new Set(shock.targetCountries).size !== shock.targetCountries.length) {
      context.addIssue({ code: "custom", path: ["targetCountries"], message: "Target countries must be unique" });
    }
  });

export const CausalEdgeSchema: z.ZodType<CausalEdge> = z
  .object({
    year: z.number().int().min(2026).max(2040),
    fromNode: z.string().min(1),
    toNode: z.string().min(1),
    country: CountryCodeSchema,
    delta: z.number().finite(),
    explanation: z.string().min(1).max(500),
  })
  .strict();

const AnnualMetricPointSchema = z
  .object({
    year: z.number().int().min(2026).max(2040),
    value: z.number().finite(),
  })
  .strict();

export const CountrySimulationSchema: z.ZodType<CountrySimulation> = z
  .object({
    trajectories: z.record(SimulationMetricKeySchema, z.array(AnnualMetricPointSchema).length(15)),
  })
  .strict()
  .superRefine((simulation, context) => {
    for (const [metricKey, points] of Object.entries(simulation.trajectories)) {
      if (points.some((point, index) => point.year !== 2026 + index)) {
        context.addIssue({
          code: "custom",
          path: ["trajectories", metricKey],
          message: "Trajectory years must be sequential from 2026 through 2040",
        });
      }
    }
  });

export const SimulationResultSchema: z.ZodType<SimulationResult> = z
  .object({
    baselineYear: z.literal(2025),
    startYear: z.literal(2026),
    endYear: z.literal(2040),
    countries: z.record(CountryCodeSchema, CountrySimulationSchema),
    causalEdges: z.array(CausalEdgeSchema),
  })
  .strict();

const ScenarioCountryPatchSchema = z
  .object({
    country: CountryCodeSchema,
    leverDeltas: FiniteRecordSchema.optional(),
    shockMultipliers: FiniteRecordSchema.optional(),
  })
  .strict();

export const ScenarioPatchSchema: z.ZodType<ScenarioPatch> = z
  .object({
    title: z.string().min(1).max(120),
    startYear: z.number().int().min(2026).max(2039),
    durationYears: z.number().int().min(1).max(15),
    countryPatches: z.array(ScenarioCountryPatchSchema).min(1).max(5),
    assumptions: z.array(z.string().min(1).max(160)).max(4),
  })
  .strict()
  .superRefine((patch, context) => {
    if (patch.startYear + patch.durationYears - 1 > 2040) {
      context.addIssue({ code: "custom", path: ["durationYears"], message: "Scenario must end by 2040" });
    }
    const countries = patch.countryPatches.map((countryPatch) => countryPatch.country);
    if (new Set(countries).size !== countries.length) {
      context.addIssue({ code: "custom", path: ["countryPatches"], message: "Country patches must be unique" });
    }
  });

export const STEP5_COMPILER_CONFIG: Step5CompilerConfig = {
  endpoint: "https://api.stepfun.ai/v1/chat/completions",
  model: "step-5",
};
