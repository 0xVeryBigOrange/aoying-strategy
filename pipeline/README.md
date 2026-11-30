# Pipeline

Scripts that build this site's data. They run nightly on the maintainer's box (`nightly.sh`) and are mirrored here automatically.

| Script | Role |
|---|---|
| `bapi.py` | Thin client for Binance copy-trading web endpoints (through a SOCKS proxy) |
| `collect.py` | Fetches lead profile, daily charts, positions, orders, fills, transfers; merges into a never-shrinking master store |
| `klines.py` | Binance USDⓈ-M public klines for every traded symbol |
| `analyze.py` | Per-position stats, indicators, equity curve, copier simulation |
| `xmerge.py` / `xclassify.py` / `xanalyze.py` | X posts merge/dedupe, rule tags, posts × trades analysis |
| `extras.py` | Full-period reconstruction, risk metrics, asset classes, fees, open-position inference, copier history, macro calendar |
| `report.py` | Bilingual markdown report and headline |
| `build_site.py` | Copies minified data into the static site |
| `monitor.py` | Post-push checks (live 200, asset version, fill-gap alert) |
| `nightly.sh` | Orchestrates everything; proxy settings come from an uncommitted `.env.local` |

Secrets are never committed: no API keys are used, and the SSH key / proxy host live outside the repo.
