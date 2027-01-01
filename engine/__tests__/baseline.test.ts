import { describe, expect, it } from "vitest";
import baselineJson from "../../data/ca_baseline.json";
import { BASELINE_INDICATOR_CODES, BaselineDataSchema } from "../schemas.js";
import { BASELINE_METRIC_KEYS, COUNTRY_CODES } from "../types.js";

const baseline = BaselineDataSchema.parse(baselineJson);
const coreMetrics = ["gdp", "gdpPerCapita", "population", "urbanization"] as const;

describe("frozen World Bank baseline", () => {
  it("validates against BaselineDataSchema", () => {
    expect(BaselineDataSchema.safeParse(baselineJson).success).toBe(true);
    expect(baseline.metadata.source).toBe("World Bank");
    expect(baseline.metadata.period_start).toBe(2015);
    expect(baseline.metadata.period_end).toBe(2025);
  });

  it("contains exactly the five Central Asian countries", () => {
    expect(Object.keys(baseline.countries)).toEqual([...COUNTRY_CODES]);
    expect(baseline.countries.KZ?.iso3).toBe("KAZ");
    expect(baseline.countries.UZ?.iso3).toBe("UZB");
    expect(baseline.countries.KG?.iso3).toBe("KGZ");
    expect(baseline.countries.TJ?.iso3).toBe("TJK");
    expect(baseline.countries.TM?.iso3).toBe("TKM");
  });

  it.each(COUNTRY_CODES)("has finite positive core metrics for %s", (countryCode) => {
    const country = baseline.countries[countryCode];
    for (const metricKey of coreMetrics) {
      const metric = country.metrics[metricKey];
      expect(metric.value).not.toBeNull();
      expect(Number.isFinite(metric.value)).toBe(true);
      expect(metric.value).toBeGreaterThan(0);
    }
  });

  it("stores all 15 indicators for every country", () => {
    for (const countryCode of COUNTRY_CODES) {
      expect(Object.keys(baseline.countries[countryCode].metrics)).toEqual([...BASELINE_METRIC_KEYS]);
    }
  });

  it("uses only valid 2015-2025 observation years", () => {
    for (const country of Object.values(baseline.countries)) {
      for (const metric of Object.values(country.metrics)) {
        if (metric.value === null) {
          expect(metric.year).toBeNull();
          expect(metric.history).toEqual({});
          continue;
        }
        expect(metric.year).toBeGreaterThanOrEqual(2015);
        expect(metric.year).toBeLessThanOrEqual(2025);
        for (const year of Object.keys(metric.history).map(Number)) {
          expect(year).toBeGreaterThanOrEqual(2015);
          expect(year).toBeLessThanOrEqual(2025);
        }
      }
    }
  });

  it("contains only finite real numbers in histories", () => {
    for (const country of Object.values(baseline.countries)) {
      for (const metric of Object.values(country.metrics)) {
        for (const value of Object.values(metric.history)) {
          expect(Number.isFinite(value)).toBe(true);
        }
      }
    }
  });

  it("selects the latest non-null history entry without estimation", () => {
    for (const country of Object.values(baseline.countries)) {
      for (const metric of Object.values(country.metrics)) {
        if (metric.value === null) {
          expect(metric.year).toBeNull();
          continue;
        }
        const years = Object.keys(metric.history).map(Number);
        expect(metric.year).toBe(Math.max(...years));
        expect(metric.value).toBe(metric.history[metric.year as number]);
      }
    }
  });

  it("stores exact World Bank API URLs and indicator codes", () => {
    for (const country of Object.values(baseline.countries)) {
      for (const metricKey of BASELINE_METRIC_KEYS) {
        const metric = country.metrics[metricKey];
        const indicatorCode = BASELINE_INDICATOR_CODES[metricKey];
        expect(metric.source).toBe("World Bank");
        expect(metric.indicator_code).toBe(indicatorCode);
        expect(metric.url).toBe(
          `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/${indicatorCode}?format=json&per_page=1000&date=2015:2025`,
        );
      }
    }
  });

  it("documents every null metric as an exact gap and no available metric as a gap", () => {
    const nullMetrics = new Set<string>();
    for (const [countryCode, country] of Object.entries(baseline.countries)) {
      for (const metric of Object.values(country.metrics)) {
        if (metric.value === null) {
          nullMetrics.add(`${countryCode}/${metric.indicator_code}`);
        }
      }
    }
    const documentedGaps = new Set(baseline.gaps.map((gap) => `${gap.country}/${gap.indicator_code}`));
    expect(documentedGaps).toEqual(nullMetrics);
    expect(baseline.gaps).toHaveLength(5);
  });
});
