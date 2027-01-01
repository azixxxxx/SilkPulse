# SilkPulse Data Sources

- Fetch date (UTC): `2027-01-01T11:48:22Z`
- API base: `https://api.worldbank.org/v2`
- Historical window: `2015-2025`
- Selection rule: latest non-null observation in the window; no interpolation, extrapolation, or estimation.
- History: only years with real non-null World Bank observations are stored.
- Indicator correction: requested `ER.ELC.RNEW.ZS` is invalid; official `EG.ELC.RNEW.ZS` is used for renewable electricity output.

## Indicator API URLs

| Metric key | Indicator code | World Bank label | Exact API URL | API last updated |
|---|---|---|---|---|
| `gdp` | `NY.GDP.MKTP.CD` | GDP (current US$) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/NY.GDP.MKTP.CD?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `gdpPerCapita` | `NY.GDP.PCAP.CD` | GDP per capita (current US$) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/NY.GDP.PCAP.CD?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `gdpGrowth` | `NY.GDP.MKTP.KD.ZG` | GDP growth (annual %) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `inflation` | `FP.CPI.TOTL.ZG` | Inflation, consumer prices (annual %) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/FP.CPI.TOTL.ZG?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `debtToGdp` | `GC.DOD.TOTL.GD.ZS` | Central government debt (% of GDP) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/GC.DOD.TOTL.GD.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `fdi` | `BX.KLT.DINV.WD.GD.ZS` | Foreign direct investment (% of GDP) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/BX.KLT.DINV.WD.GD.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `population` | `SP.POP.TOTL` | Total population | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/SP.POP.TOTL?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `urbanization` | `SP.URB.TOTL.IN.ZS` | Urban population (% of total) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/SP.URB.TOTL.IN.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `remittancesPctGdp` | `BX.TRF.PWKR.DT.GD.ZS` | Personal remittances (% of GDP) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/BX.TRF.PWKR.DT.GD.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `agricultureGdp` | `NV.AGR.TOTL.ZS` | Agriculture, value added (% of GDP) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/NV.AGR.TOTL.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `waterStress` | `ER.H2O.FWST.ZS` | Freshwater withdrawal as % of resources | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/ER.H2O.FWST.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `renewablesShare` | `EG.ELC.RNEW.ZS` | Renewable electricity output (% of total) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/EG.ELC.RNEW.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `hydroShare` | `EG.ELC.HYRO.ZS` | Electricity production from hydro (% of total) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/EG.ELC.HYRO.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `tradeGdp` | `NE.TRD.GNFS.ZS` | Trade (% of GDP) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/NE.TRD.GNFS.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |
| `exportsGdp` | `NE.EXP.GNFS.ZS` | Exports of goods and services (% of GDP) | `https://api.worldbank.org/v2/country/KAZ;UZB;KGZ;TJK;TKM/indicator/NE.EXP.GNFS.ZS?format=json&per_page=1000&date=2015:2025` | `2026-12-16` |

## Five-country coverage

Each available cell shows the latest value and its observation year. `N/A` means no non-null observation exists for 2015-2025.

| Indicator | KAZ | UZB | KGZ | TJK | TKM |
|---|---:|---:|---:|---:|---:|
| `NY.GDP.MKTP.CD` | $306.33B (2025) | $169.07B (2025) | $22.62B (2025) | $17.66B (2025) | $49.83B (2025) |
| `NY.GDP.PCAP.CD` | $14.70K (2025) | $4.56K (2025) | $3.08K (2025) | $1.64K (2025) | $6.54K (2025) |
| `NY.GDP.MKTP.KD.ZG` | 6.50% (2025) | 7.83% (2025) | 11.10% (2025) | 8.40% (2025) | 6.30% (2025) |
| `FP.CPI.TOTL.ZG` | 11.38% (2025) | 8.80% (2025) | 8.21% (2025) | 3.39% (2025) | N/A |
| `GC.DOD.TOTL.GD.ZS` | 20.89% (2023) | N/A | 38.72% (2024) | N/A | N/A |
| `BX.KLT.DINV.WD.GD.ZS` | -0.31% (2025) | 2.56% (2025) | 1.06% (2025) | 0.49% (2025) | 1.41% (2025) |
| `SP.POP.TOTL` | 20.84M (2025) | 37.05M (2025) | 7.34M (2025) | 10.79M (2025) | 7.62M (2025) |
| `SP.URB.TOTL.IN.ZS` | 62.39% (2025) | 51.02% (2025) | 34.75% (2025) | 26.16% (2025) | 47.11% (2025) |
| `BX.TRF.PWKR.DT.GD.ZS` | 0.08% (2025) | 12.98% (2025) | 16.64% (2025) | 57.66% (2025) | N/A |
| `NV.AGR.TOTL.ZS` | 3.86% (2025) | 16.50% (2025) | 8.00% (2025) | 23.05% (2024) | 12.36% (2025) |
| `ER.H2O.FWST.ZS` | 34.63% (2022) | 123.03% (2022) | 50.04% (2022) | 69.94% (2022) | 135.21% (2022) |
| `EG.ELC.RNEW.ZS` | 11.00% (2021) | 7.08% (2021) | 85.59% (2021) | 93.38% (2021) | 0.01% (2021) |
| `EG.ELC.HYRO.ZS` | 9.05% (2024) | 9.06% (2024) | 87.78% (2024) | 92.54% (2024) | 0.02% (2023) |
| `NE.TRD.GNFS.ZS` | 55.77% (2025) | 50.25% (2025) | 92.41% (2025) | 59.09% (2024) | 28.13% (2025) |
| `NE.EXP.GNFS.ZS` | 29.51% (2025) | 19.16% (2025) | 26.81% (2025) | 11.21% (2024) | 14.46% (2025) |

## Exact data gaps

- `TM` (Turkmenistan), `FP.CPI.TOTL.ZG`, 2015-2025: No non-null World Bank observations were returned for this country and period.
- `UZ` (Uzbekistan), `GC.DOD.TOTL.GD.ZS`, 2015-2025: No non-null World Bank observations were returned for this country and period.
- `TJ` (Tajikistan), `GC.DOD.TOTL.GD.ZS`, 2015-2025: No non-null World Bank observations were returned for this country and period.
- `TM` (Turkmenistan), `GC.DOD.TOTL.GD.ZS`, 2015-2025: No non-null World Bank observations were returned for this country and period.
- `TM` (Turkmenistan), `BX.TRF.PWKR.DT.GD.ZS`, 2015-2025: No non-null World Bank observations were returned for this country and period.

## Reproduction

```powershell
python data/fetch_worldbank.py
```

The command replaces `data/ca_baseline.json` and this file with a fresh frozen snapshot.
