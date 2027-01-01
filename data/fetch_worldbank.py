#!/usr/bin/env python3
"""Fetch and freeze the SilkPulse World Bank baseline using only the stdlib."""

from __future__ import annotations

import json
import math
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
DATA_DIR = ROOT / "data"
API_BASE = "https://api.worldbank.org/v2"
START_YEAR = 2015
END_YEAR = 2025
TIMEOUT_SECONDS = 20
MAX_ATTEMPTS = 4

COUNTRIES = (
    ("KZ", "KAZ", "Kazakhstan"),
    ("UZ", "UZB", "Uzbekistan"),
    ("KG", "KGZ", "Kyrgyzstan"),
    ("TJ", "TJK", "Tajikistan"),
    ("TM", "TKM", "Turkmenistan"),
)

INDICATORS = (
    ("gdp", "NY.GDP.MKTP.CD", "GDP (current US$)", "usd"),
    ("gdpPerCapita", "NY.GDP.PCAP.CD", "GDP per capita (current US$)", "usdPerCapita"),
    ("gdpGrowth", "NY.GDP.MKTP.KD.ZG", "GDP growth (annual %)", "percent"),
    ("inflation", "FP.CPI.TOTL.ZG", "Inflation, consumer prices (annual %)", "percent"),
    ("debtToGdp", "GC.DOD.TOTL.GD.ZS", "Central government debt (% of GDP)", "percent"),
    ("fdi", "BX.KLT.DINV.WD.GD.ZS", "Foreign direct investment (% of GDP)", "percent"),
    ("population", "SP.POP.TOTL", "Total population", "people"),
    ("urbanization", "SP.URB.TOTL.IN.ZS", "Urban population (% of total)", "percent"),
    ("remittancesPctGdp", "BX.TRF.PWKR.DT.GD.ZS", "Personal remittances (% of GDP)", "percent"),
    ("agricultureGdp", "NV.AGR.TOTL.ZS", "Agriculture, value added (% of GDP)", "percent"),
    ("waterStress", "ER.H2O.FWST.ZS", "Freshwater withdrawal as % of resources", "percent"),
    ("renewablesShare", "EG.ELC.RNEW.ZS", "Renewable electricity output (% of total)", "percent"),
    ("hydroShare", "EG.ELC.HYRO.ZS", "Electricity production from hydro (% of total)", "percent"),
    ("tradeGdp", "NE.TRD.GNFS.ZS", "Trade (% of GDP)", "percent"),
    ("exportsGdp", "NE.EXP.GNFS.ZS", "Exports of goods and services (% of GDP)", "percent"),
)

COUNTRY_ISO3 = ";".join(country[1] for country in COUNTRIES)
COUNTRY_BY_ISO3 = {country[1]: country for country in COUNTRIES}


def indicator_url(indicator_code: str) -> str:
    return (
        f"{API_BASE}/country/{COUNTRY_ISO3}/indicator/{indicator_code}"
        f"?format=json&per_page=1000&date={START_YEAR}:{END_YEAR}"
    )


def fetch_indicator(indicator_code: str) -> tuple[list[Any], str]:
    url = indicator_url(indicator_code)
    last_error: Exception | None = None

    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            request = urllib.request.Request(
                url,
                headers={
                    "Accept": "application/json",
                    "User-Agent": "SilkPulse/1.0 (StepUp AI Hackathon)",
                },
            )
            with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
                payload = json.load(response)
            if (
                isinstance(payload, list)
                and len(payload) == 1
                and isinstance(payload[0], dict)
                and "message" in payload[0]
            ):
                raise RuntimeError(f"World Bank API error for {indicator_code}: {payload[0]['message']}")
            if not isinstance(payload, list) or len(payload) != 2:
                raise ValueError("World Bank response must be a two-item JSON array")
            if not isinstance(payload[0], dict) or not isinstance(payload[1], list):
                raise ValueError("World Bank metadata or observation list has an invalid shape")
            return payload, url
        except urllib.error.HTTPError as exc:
            last_error = exc
            retryable = exc.code in {408, 425, 429, 500, 502, 503, 504}
            if not retryable or attempt == MAX_ATTEMPTS:
                raise RuntimeError(f"World Bank request failed for {indicator_code}: {exc}") from exc
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, ValueError) as exc:
            last_error = exc
            if attempt == MAX_ATTEMPTS:
                raise RuntimeError(
                    f"World Bank request failed after {MAX_ATTEMPTS} attempts for {indicator_code}: {exc}"
                ) from exc

        delay = 2**attempt
        print(
            f"Retry {attempt}/{MAX_ATTEMPTS - 1} for {indicator_code} in {delay}s: {last_error}",
            file=sys.stderr,
        )
        time.sleep(delay)

    raise RuntimeError(f"World Bank request failed for {indicator_code}: {last_error}")


def valid_number(value: Any) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def build_baseline() -> dict[str, Any]:
    fetched_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    metrics_by_country: dict[str, dict[str, Any]] = {code: {} for code, _, _ in COUNTRIES}
    gaps: list[dict[str, str]] = []
    api_last_updated: dict[str, str | None] = {}

    for metric_key, indicator_code, indicator_label, _unit in INDICATORS:
        payload, url = fetch_indicator(indicator_code)
        metadata, rows = payload
        api_last_updated[indicator_code] = metadata.get("lastupdated")
        histories: dict[str, dict[int, float | int]] = {code: {} for code, _, _ in COUNTRIES}

        for row in rows:
            if not isinstance(row, dict):
                raise ValueError(f"Invalid observation row for {indicator_code}")
            country_iso3 = row.get("countryiso3code")
            if country_iso3 not in COUNTRY_BY_ISO3:
                raise ValueError(f"Unexpected country {country_iso3!r} for {indicator_code}")
            if row.get("indicator", {}).get("id") != indicator_code:
                raise ValueError(f"Unexpected indicator in row for {indicator_code}")
            try:
                year = int(row["date"])
            except (KeyError, TypeError, ValueError) as exc:
                raise ValueError(f"Invalid observation year for {indicator_code}") from exc
            if not START_YEAR <= year <= END_YEAR:
                raise ValueError(f"Out-of-range year {year} for {indicator_code}")

            value = row.get("value")
            if value is None:
                continue
            if not valid_number(value):
                raise ValueError(f"Non-numeric observation for {indicator_code}: {value!r}")

            country_code = COUNTRY_BY_ISO3[country_iso3][0]
            existing = histories[country_code].get(year)
            if existing is not None and existing != value:
                raise ValueError(f"Conflicting values for {country_code}/{indicator_code}/{year}")
            histories[country_code][year] = value

        for country_code, _iso3, _country_name in COUNTRIES:
            history = dict(sorted(histories[country_code].items()))
            if history:
                latest_year = max(history)
                value = history[latest_year]
            else:
                latest_year = None
                value = None
                gaps.append(
                    {
                        "country": country_code,
                        "indicator_code": indicator_code,
                        "indicator": indicator_label,
                        "period": f"{START_YEAR}-{END_YEAR}",
                        "reason": "No non-null World Bank observations were returned for this country and period.",
                    }
                )

            metrics_by_country[country_code][metric_key] = {
                "value": value,
                "year": latest_year,
                "source": "World Bank",
                "indicator_code": indicator_code,
                "url": url,
                "history": history,
            }

    countries = {
        code: {"code": code, "iso3": iso3, "name": name, "metrics": metrics_by_country[code]}
        for code, iso3, name in COUNTRIES
    }
    return {
        "metadata": {
            "title": "SilkPulse Central Asia baseline",
            "source": "World Bank",
            "api_base": API_BASE,
            "period_start": START_YEAR,
            "period_end": END_YEAR,
            "fetched_at": fetched_at,
            "country_count": len(COUNTRIES),
            "indicator_count": len(INDICATORS),
            "api_last_updated": api_last_updated,
            "selection_rule": "Latest non-null observation in 2015-2025; no interpolation or estimation.",
            "notes": [
                "Requested code ER.ELC.RNEW.ZS is invalid in the World Bank API; "
                "official code EG.ELC.RNEW.ZS is used for renewable electricity output."
            ],
        },
        "countries": countries,
        "gaps": gaps,
    }


def format_compact(value: float | int, unit: str) -> str:
    prefix = "$" if unit in {"usd", "usdPerCapita"} else ""
    for divisor, suffix in ((1e12, "T"), (1e9, "B"), (1e6, "M"), (1e3, "K")):
        if abs(value) >= divisor:
            return f"{prefix}{value / divisor:.2f}{suffix}"
    if unit == "percent":
        return f"{value:.2f}%"
    return f"{prefix}{value:,.0f}"


def render_sources(baseline: dict[str, Any]) -> str:
    metadata = baseline["metadata"]
    countries = baseline["countries"]
    lines = [
        "# SilkPulse Data Sources",
        "",
        f"- Fetch date (UTC): `{metadata['fetched_at']}`",
        f"- API base: `{metadata['api_base']}`",
        f"- Historical window: `{metadata['period_start']}-{metadata['period_end']}`",
        "- Selection rule: latest non-null observation in the window; no interpolation, extrapolation, or estimation.",
        "- History: only years with real non-null World Bank observations are stored.",
        "- Indicator correction: requested `ER.ELC.RNEW.ZS` is invalid; official `EG.ELC.RNEW.ZS` is used for renewable electricity output.",
        "",
        "## Indicator API URLs",
        "",
        "| Metric key | Indicator code | World Bank label | Exact API URL | API last updated |",
        "|---|---|---|---|---|",
    ]
    for metric_key, indicator_code, indicator_label, _unit in INDICATORS:
        lines.append(
            f"| `{metric_key}` | `{indicator_code}` | {indicator_label} | "
            f"`{indicator_url(indicator_code)}` | `{metadata['api_last_updated'][indicator_code]}` |"
        )

    lines.extend(
        [
            "",
            "## Five-country coverage",
            "",
            "Each available cell shows the latest value and its observation year. `N/A` means no non-null observation exists for 2015-2025.",
            "",
            "| Indicator | KAZ | UZB | KGZ | TJK | TKM |",
            "|---|---:|---:|---:|---:|---:|",
        ]
    )
    for metric_key, indicator_code, _indicator_label, unit in INDICATORS:
        cells = []
        for _code, iso3, _name in COUNTRIES:
            metric = countries[iso3_to_code(iso3)]["metrics"][metric_key]
            if metric["value"] is None:
                cells.append("N/A")
            else:
                cells.append(f"{format_compact(metric['value'], unit)} ({metric['year']})")
        lines.append(f"| `{indicator_code}` | " + " | ".join(cells) + " |")

    lines.extend(["", "## Exact data gaps", ""])
    if baseline["gaps"]:
        for gap in baseline["gaps"]:
            country = countries[gap["country"]]
            lines.append(
                f"- `{gap['country']}` ({country['name']}), `{gap['indicator_code']}`, "
                f"{gap['period']}: {gap['reason']}"
            )
    else:
        lines.append("None. All 75 country-indicator pairs have at least one non-null observation.")

    lines.extend(
        [
            "",
            "## Reproduction",
            "",
            "```powershell",
            "python data/fetch_worldbank.py",
            "```",
            "",
            "The command replaces `data/ca_baseline.json` and this file with a fresh frozen snapshot.",
            "",
        ]
    )
    return "\n".join(lines)


def iso3_to_code(iso3: str) -> str:
    return COUNTRY_BY_ISO3[iso3][0]


def main() -> None:
    baseline = build_baseline()
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    json_path = DATA_DIR / "ca_baseline.json"
    sources_path = DATA_DIR / "SOURCES.md"
    json_path.write_text(json.dumps(baseline, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    sources_path.write_text(render_sources(baseline), encoding="utf-8")

    available = sum(
        metric["value"] is not None
        for country in baseline["countries"].values()
        for metric in country["metrics"].values()
    )
    total = len(COUNTRIES) * len(INDICATORS)
    print(f"Wrote {json_path} ({available}/{total} available country-indicator pairs)")
    print(f"Wrote {sources_path}")
    print(f"Fetch timestamp: {baseline['metadata']['fetched_at']}")
    print(f"Exact gaps: {len(baseline['gaps'])}")
    for gap in baseline["gaps"]:
        print(f"- {gap['country']} / {gap['indicator_code']}: {gap['reason']}")


if __name__ == "__main__":
    main()
