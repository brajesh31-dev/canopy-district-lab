# Canopy District Lab

**A transparent urban-planning scenario notebook** for exploring environmental priority and budget tradeoffs. Select a district, choose a hypothetical investment, inspect how the index changes, and export a local scenario. No runtime dependencies; no account, external data fetch, or upload is required.

## Purpose

An independent educational prototype inspired by [NASA Space Apps 2025: Data Pathways to Healthy Cities and Human Settlements](https://www.spaceappschallenge.org/2025/challenges/data-pathways-to-healthy-cities-and-human-settlements/). This repository is not a NASA submission or an official NASA application. Default measurements describe fictional districts, not locations or NASA observations. Intervention effects/costs are invented scenario assumptions, not scientific predictions.

## Features

| Capability | What it does |
| --- | --- |
| District atlas | Inspect 12 fictional districts, select score, canopy or impervious layer |
| Priorities | Independently adjust four normalized weights |
| Planning | Allocate one intervention per district under a set credit budget |
| Compare | Inspect baseline, scenario and improvement, sortable by district |
| Suggested plan | Deterministic reduction-per-credit heuristic with a budget constraint |
| Local data | Import validated CSV; retain old records if invalid |
| Export | Download actual scenario JSON, with inputs, plan, provenance and report |

## Run

```sh
python -m http.server 8000
node --test tests/*.test.mjs
```

Open http://localhost:8000. The site is designed for GitHub Pages using Actions.

## Model

A weighted mean of bounded inputs (temperature mapped from 20–50°C, canopy gap, impervious cover, and resident count capped at 1000). User-assigned weights are normalized by their sum. Intervention effects change **scenario feature points**, never the original observations. See [methodology](docs/methodology.md) for equations, bounds and caveats.

## Data contract

See [sample CSV](data-sample.csv). Required columns: `id,name,temp,canopy,impervious,residents`. Temperature is in degrees Celsius, canopy and impervious area are percentages, residents a count. Import validates all rows transactionally and preserves the dataset on error. Imported data is user-supplied and unverified; no automatic remote download.

## Code and docs

```text
CSV / fictional data → validate → state → score and plan → atlas / table
                                           └───────→ JSON export
```

- [Methodology and limitations](docs/methodology.md)
- [Accessibility](docs/accessibility.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [License](LICENSE) and [artwork / source notice](NOTICE.md)

Original educational project by Brajesh Kumar.
