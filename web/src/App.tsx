import { AlertTriangle, CheckCircle2, Database, ExternalLink, Globe2 } from "lucide-react";

import baselineJson from "../../data/ca_baseline.json";

import { BaselineDataSchema } from "../../engine/schemas.js";

import { COUNTRY_CODES } from "../../engine/types.js";

import type { BaselineMetricKey, CountryCode, MetricObservation } from "../../engine/types.js";



type MetricFormat = "usd" | "usdPerCapita" | "percent" | "people";



interface MetricRow {

  key: BaselineMetricKey;

  label: string;

  format: MetricFormat;

}



const METRIC_ROWS: readonly MetricRow[] = [

  { key: "gdp", label: "GDP, current US$", format: "usd" },

  { key: "gdpPerCapita", label: "GDP per capita, current US$", format: "usdPerCapita" },

  { key: "gdpGrowth", label: "GDP growth, annual %", format: "percent" },

  { key: "inflation", label: "Consumer price inflation, annual %", format: "percent" },

  { key: "debtToGdp", label: "Central government debt, % of GDP", format: "percent" },

  { key: "fdi", label: "Foreign direct investment, % of GDP", format: "percent" },

  { key: "population", label: "Total population", format: "people" },

  { key: "urbanization", label: "Urban population, % of total", format: "percent" },

  { key: "remittancesPctGdp", label: "Personal remittances, % of GDP", format: "percent" },

  { key: "agricultureGdp", label: "Agriculture value added, % of GDP", format: "percent" },

  { key: "waterStress", label: "Freshwater withdrawal, % of resources", format: "percent" },

  { key: "renewablesShare", label: "Renewable electricity output, % of total", format: "percent" },

  { key: "hydroShare", label: "Hydro electricity output, % of total", format: "percent" },

  { key: "tradeGdp", label: "Trade, % of GDP", format: "percent" },

  { key: "exportsGdp", label: "Exports of goods and services, % of GDP", format: "percent" },

];



const compactNumber = new Intl.NumberFormat("en-US", {

  notation: "compact",

  maximumFractionDigits: 2,

});



const fullNumber = new Intl.NumberFormat("en-US", {

  maximumFractionDigits: 6,

});



function formatValue(value: number, format: MetricFormat): string {

  if (format === "percent") {

    return `${value.toFixed(2)}%`;

  }

  if (format === "usd" || format === "usdPerCapita") {

    return `$${compactNumber.format(value)}`;

  }

  return compactNumber.format(value);

}



function SourceLink({

  metric,

  countryCode,

  countryName,

  metricLabel,

}: {

  metric: MetricObservation;

  countryCode: CountryCode;

  countryName: string;

  metricLabel: string;

}) {

  return (

    <a

      className="source-link"

      href={metric.url}

      target="_blank"

      rel="noreferrer"

      aria-label={`Open World Bank API source for ${countryCode} (${countryName}) ${metricLabel}`}

    >

      Source

      <ExternalLink size={14} aria-hidden="true" />

    </a>

  );

}



function BaselineCell({

  metric,

  countryCode,

  countryName,

  metricLabel,

  format,

}: {

  metric: MetricObservation;

  countryCode: CountryCode;

  countryName: string;

  metricLabel: string;

  format: MetricFormat;

}) {

  if (metric.value === null || metric.year === null) {

    return (

      <td className="numeric">

        <div className="flex flex-col items-end gap-[var(--space-1)]">

          <span className="badge badge-na">

            <AlertTriangle size={14} aria-hidden="true" />

            N/A

          </span>

          <span className="meta">2015-2025</span>

          <SourceLink

            metric={metric}

            countryCode={countryCode}

            countryName={countryName}

            metricLabel={metricLabel}

          />

        </div>

      </td>

    );

  }



  return (

    <td className="numeric">

      <div className="flex flex-col items-end gap-[var(--space-1)]">

        <span className="block text-body text-ink" title={fullNumber.format(metric.value)}>

          {formatValue(metric.value, format)}

        </span>

        <span className="meta">{metric.year}</span>

        <SourceLink

          metric={metric}

          countryCode={countryCode}

          countryName={countryName}

          metricLabel={metricLabel}

        />

      </div>

    </td>

  );

}



function InvalidBaseline({ issues }: { issues: readonly string[] }) {

  return (

    <main id="main" className="shell py-[var(--space-10)]">

      <section className="panel p-[var(--space-6)]" role="alert" aria-labelledby="invalid-title">

        <h1 id="invalid-title" className="text-heading font-semibold text-warning">

          Baseline validation failed

        </h1>

        <p className="mt-[var(--space-3)] text-muted">

          SilkPulse stopped before rendering because the frozen World Bank snapshot does not match its strict schema.
          Re-run <span className="numeric">python data/fetch_worldbank.py</span>, then run{" "}
          <span className="numeric">pnpm run build</span> to regenerate and verify the snapshot.

        </p>

        <ul className="mt-[var(--space-4)] list-disc pl-[var(--space-5)] text-muted">

          {issues.map((issue) => (

            <li key={issue}>{issue}</li>

          ))}

        </ul>

      </section>

    </main>

  );

}



export default function App() {

  const validation = BaselineDataSchema.safeParse(baselineJson);

  if (!validation.success) {
    const issues = validation.error.issues
      .slice(0, 8)
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`);
    return <InvalidBaseline issues={issues} />;
  }

  const baseline = validation.data;
  const totalPairs = COUNTRY_CODES.length * METRIC_ROWS.length;
  const availablePairs = COUNTRY_CODES.reduce(
    (total, code) =>
      total + Object.values(baseline.countries[code].metrics).filter((metric) => metric.value !== null).length,
    0,
  );
  const gapCount = baseline.gaps.length;
  const freezeDate = baseline.metadata.fetched_at.slice(0, 10);

  return (

    <div className="min-h-screen bg-canvas text-ink">

      <a className="skip-link" href="#main">

        Skip to verified baseline

      </a>



      <header className="border-b border-hairline">

        <div className="shell flex flex-wrap items-center justify-between gap-[var(--space-4)] py-[var(--space-5)]">

          <div className="flex items-center gap-[var(--space-3)]">

            <span className="brand-mark" aria-hidden="true">

              SP

            </span>

            <div>

              <p className="text-body font-semibold leading-tight">SilkPulse</p>

              <p className="meta">Central Asia 2040</p>

            </div>

          </div>

          <span className="badge badge-ok">

            <CheckCircle2 size={14} aria-hidden="true" />

            Offline snapshot

          </span>

        </div>

      </header>



      <main id="main" tabIndex={-1}>

        <section className="shell-grid py-[var(--space-8)]" aria-labelledby="page-title">

          <div className="span-large">

            <p className="eyebrow">Verified open data</p>

            <h1

              id="page-title"

              className="mt-[var(--space-3)] max-w-[var(--measure)] text-display font-semibold leading-[var(--leading-display)] tracking-tight"

            >

              Central Asia 2040 starts with a verified baseline.

            </h1>

            <p className="mt-[var(--space-5)] max-w-[var(--measure)] text-body text-muted">

              Real World Bank observations for Kazakhstan, Uzbekistan, Kyrgyzstan, Tajikistan, and Turkmenistan.

              Every figure keeps its observation year and direct API source.

            </p>

          </div>



          <aside className="span-side panel" aria-label="Baseline coverage summary">

            <dl className="summary-grid">

              <div className="summary-item">

                <dt className="meta">Countries</dt>

                <dd className="numeric text-heading font-semibold">5</dd>

              </div>

              <div className="summary-item">

                <dt className="meta">Indicators</dt>

                <dd className="numeric text-heading font-semibold">15</dd>

              </div>

              <div className="summary-item">

                <dt className="meta">Available pairs</dt>

                <dd className="numeric text-heading font-semibold">

                  {availablePairs}/{totalPairs}

                </dd>

              </div>

              <div className="summary-item">

                <dt className="meta">Explicit gaps</dt>

                <dd className="numeric text-heading font-semibold text-warning">{gapCount}</dd>

              </div>

            </dl>

          </aside>

        </section>



        <section className="shell-grid" aria-labelledby="methodology-title">

          <div className="span-full panel p-[var(--space-5)]">

            <div className="flex flex-wrap items-start justify-between gap-[var(--space-4)]">

              <div>

                <h2 id="methodology-title" className="text-heading font-semibold">

                  Methodology and provenance

                </h2>

                <p className="meta mt-[var(--space-2)] max-w-[var(--measure)]">

                  Latest non-null observation in 2015-2025. No interpolation, extrapolation, or estimation.

                  Histories contain only years with real World Bank values.

                </p>

              </div>

              <p className="meta flex items-center gap-[var(--space-2)]">

                <Database size={16} aria-hidden="true" />

                Frozen {freezeDate}

              </p>

            </div>

            <p className="meta mt-[var(--space-3)]">

              Indicator correction: requested <span className="numeric">ER.ELC.RNEW.ZS</span> is invalid.

              Official <span className="numeric">EG.ELC.RNEW.ZS</span> is used for renewable electricity output.

            </p>

          </div>

        </section>



        <section id="baseline" className="shell-grid py-[var(--space-8)]" aria-labelledby="baseline-title">

          <div className="span-full">

            <div className="mb-[var(--space-5)] flex flex-wrap items-end justify-between gap-[var(--space-4)]">

              <div>

                <p className="eyebrow">2015-2025</p>

                <h2 id="baseline-title" className="mt-[var(--space-2)] text-heading font-semibold">

                  Verified baseline ledger

                </h2>

              </div>

              <p className="meta flex items-center gap-[var(--space-2)]">

                <Globe2 size={16} aria-hidden="true" />

                World Bank API, five countries

              </p>

            </div>



            <div className="panel">

              <div

                className="table-reel"

                tabIndex={0}

                role="region"

                aria-label="Five-country baseline table, horizontally scrollable"

              >

                <table className="baseline-table">

                  <caption className="sr-only">

                    Latest available World Bank baseline values, observation years, source links, and coverage for 15

                    indicators across five Central Asian countries.

                  </caption>

                  <thead>

                    <tr>

                      <th scope="col">Indicator</th>

                      {COUNTRY_CODES.map((code) => (

                        <th key={code} scope="col">

                          <span className="block text-ink">{baseline.countries[code].name}</span>

                          <span className="numeric mt-[var(--space-1)] block">{baseline.countries[code].iso3}</span>

                        </th>

                      ))}

                      <th scope="col">Coverage</th>

                    </tr>

                  </thead>

                  <tbody>

                    {METRIC_ROWS.map((row) => {

                      const metrics = COUNTRY_CODES.map((code) => baseline.countries[code].metrics[row.key]);

                      const availableCount = metrics.filter((metric) => metric.value !== null).length;

                      const missingCount = COUNTRY_CODES.length - availableCount;

                      return (

                        <tr key={row.key}>

                          <th scope="row">

                            <span className="block font-medium text-ink">{row.label}</span>

                            <span className="numeric meta mt-[var(--space-1)] block">

                              {metrics[0]?.indicator_code}

                            </span>

                          </th>

                          {COUNTRY_CODES.map((code) => (

                            <BaselineCell

                              key={code}

                              metric={baseline.countries[code].metrics[row.key]}

                              countryCode={code}

                              countryName={baseline.countries[code].name}

                              metricLabel={row.label}

                              format={row.format}

                            />

                          ))}

                          <td>

                            <div className="flex flex-col items-end gap-[var(--space-1)]">

                              <span className="numeric text-body">{availableCount}/5</span>

                              <span className={missingCount === 0 ? "badge badge-ok" : "badge badge-na"}>

                                {missingCount === 0 ? (

                                  <CheckCircle2 size={14} aria-hidden="true" />

                                ) : (

                                  <AlertTriangle size={14} aria-hidden="true" />

                                )}

                                {missingCount === 0 ? "Complete" : `${missingCount} ${missingCount === 1 ? "gap" : "gaps"}`}

                              </span>

                            </div>

                          </td>

                        </tr>

                      );

                    })}

                  </tbody>

                </table>

              </div>

            </div>

          </div>

        </section>

      </main>



      <footer className="border-t border-hairline">

        <div className="shell flex flex-wrap items-center justify-between gap-[var(--space-3)] py-[var(--space-6)]">

          <p className="meta">Source: World Bank. Snapshot frozen {freezeDate}.</p>

          <p className="meta numeric">SilkPulse / Day 1</p>

        </div>

      </footer>

    </div>

  );

}

