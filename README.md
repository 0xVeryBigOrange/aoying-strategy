# 熬鹰资本 策略拆解 · Aoying Strategy Deep Dive

Live: https://0xverybigorange.github.io/aoying-strategy/ (`?lang=en` for English)

Static bilingual (中文 / English) dashboard that reverse-engineers the Binance copy-trading lead trader 「熬鹰资本」 (lead id 5075281354358777856, X @thankUcrypto) from 107 closed positions, orders, fills, public klines and his X posts.

- `index.html`, `assets/` — the site (vanilla JS + TradingView Lightweight Charts, vendored)
- `data/` — chart-ready JSON (summary, equity, histograms, indicator stats, trades table, per-trade klines, X posts)
- `downloads/` — CSV exports

**Disclaimer:** the strategy content is statistical inference, not the trader's published method, and not investment advice. Data as of 2026-11-29 from Binance public/unofficial endpoints. Not affiliated with the trader or Binance.

By 大橙子 · [@0xVeryBigOrange](https://x.com/0xVeryBigOrange)

## Data pipeline & nightly refresh

Everything is rebuilt by one command on the box:

```bash
/workspace/aoying/scripts/nightly.sh
```

It:
1. opens an SSH SOCKS tunnel (127.0.0.1:1088) to the Singapore VPS, because Binance endpoints are geo-blocked from the box. If a tunnel is already up it reuses it.
2. `collect.py` fetches the lead's detail, performance charts, position history, orders, transfers and fills, then **merges** them into `site-data/raw/master/*.json`. It never drops old records: positions are keyed by positionId, orders and transfers by their fields, and fills by multiset so identical same-second fills are kept. Daily ROI/PnL/AUM/MDD series are merged by date, so history older than Binance's 180-day window survives.
3. `klines.py` incrementally extends Binance USDⓈ-M klines (1d/4h/1h/15m/5m to now, plus 1m windows from 16h before to 8h after every new entry, exit or order).
4. `analyze.py` and `report.py` recompute every statistic and the zh/en markdown reports.
5. `build_site.py` writes minified JSON, per-trade kline files (`data/k/<position_id>.json`) and CSVs into this repo.
6. It commits and pushes to `main` only if something changed (GitHub Pages redeploys), closes the tunnel and prints a summary of the new closed positions. The log is at `scripts/nightly.log`.

The X posts (`x_posts.json`) are not refreshed by the script, because they need the X API tool. Update `site-data/x_posts.json` separately, and the next run picks it up.
