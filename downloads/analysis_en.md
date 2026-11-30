# 熬鹰资本 (Binance lead portfolio 5075281354358777856): strategy deep dive

> Generated 2026-11-30 09:02 (Singapore time, UTC+8). Sources: Binance copy-trading public endpoints (unofficial, may change), Binance USDⓈ-M public klines, and the trader's own public posts on X (@thankUcrypto). **Everything about which indicators he uses is statistical inference from his fills, not a strategy he has published. Not investment advice.**

> **TL;DR:** Event-driven, unafraid to short, quick to press winners: 熬鹰's 107 live trades netted 1.39M USDT, with a 74% win rate on shorts and one big ETH short capturing 68% of the profit. His core skill: sizing up and holding on when a big move comes. (72% of his 121 adds were made while in profit; median hold 15.45h, shorts 22.55h)

## 1. Key findings

1. **He is not a pure indicator trader. He trades events and narratives, then uses charts to confirm.** In his own words on X: "I don't trust candles alone, but I use them to judge market structure and fuzzy sentiment" and "I'm chasing a specific pattern over a period, maybe what different assets have in common, maybe an event, maybe a structure." The data agrees: his entries cluster at volume bursts and breakouts, which is what news shocks look like. They do not cluster at slow signals such as moving-average crosses.
2. **The entry trigger is minute-level (1m/5m), but positions are held for hours to days.** Indicator states at entry differ most from a random baseline on 1m and 5m (mean |z| 1m=3.937, 5m=3.696, against 1h=1.988, 4h=1.309, 1d=1.254). Median hold is 15.45h; he says his average is 23h.
3. **The most likely entry pattern: the 1h/4h chart reaches an extreme, then he enters when a 1m/5m volume breakout fires in the direction of his trade.** 35.5% of entries came with 1h/4h at an extreme against the trade (RSI overbought/oversold, outside the opposite Bollinger band, or a break of the opposite 20-bar extreme). The random baseline is 24.4%. Those trades won 78.9% of the time and made about 1,314,216 USDT of the 1,392,167 USDT total.
4. **He does not follow the higher-timeframe trend.** Entries with 4h moving averages and the daily MA120 aligned with the trade are slightly *less* common than at random (lift ≈ 0.9). He mentions the daily MA120 on X, but as context for market structure, not as an entry signal.
5. **His shorts are far stronger than his longs.** Shorts: 46 trades, 73.9% win rate, 1,424,119 USDT. Longs: 61 trades, 59.0% win rate, -31,951 USDT. **Profit is very concentrated.** The single best trade (ETH short, Nov 5) is 67.7% of total PnL. Without the top 3 trades, the rest add up to only 4,970 USDT.
6. **Stops are discretionary, with no fixed percentage.** On losing trades the median adverse price move is -1.302%, but the worst 10% lose more than -4.94%. Almost every close is a MARKET order, and no conditional stop orders appear. He has posted about cutting losers by hand (e.g. MU stopped at 805, ETH stopped before an 8% squeeze).
7. **He sizes very large.** Median notional is 650,739 USDT, the 90th percentile is 3,834,600, and the largest single position is above 14M USDT. The lead account's current margin is about 556,047 USDT, so the effective leverage on big trades is often 10–30x. His own profile says: "ultra-high leverage, not recommended to copy".

## 2. Data coverage

| Dataset | Rows | Range | Note |
|---|---|---|---|
| Closed positions | 107 | 2026-07-31 → 2026-11-28 | All the endpoint returns. Binance's 180D stats count 194 positions, so roughly 87 from Jun 3 to Jul 31 are unreachable |
| Orders | 268 | 2026-10-01 → 2026-11-28 | Endpoint keeps about 60 days |
| Fills | 6050 | 2026-11-21 → 2026-11-28 | Endpoint reports 61,494 but hard-caps at 6,000 (about the last 7 days); time filters are ignored |
| Transfers | 16 | 2026-06-03 → 2026-11-26 | complete |
| Daily ROI/PnL/AUM/MDD | 180×4 | 2026-06-03 → 2026-11-29 | complete |
| X posts | 628 | 2026-07-28 → 2026-11-30 | full-archive search: every original post plus trade-keyword replies; 241 hand-labelled |
| Klines | 24 symbols × 1m/5m/15m/1h/4h/1d | covers every entry and exit | 1m only for the window 16h before to 8h after each timestamp |

**Not obtainable:** current open positions (he hides them from non-copiers); position detail before Jul 31; his 9 closed older lead portfolios (no public endpoint lists their IDs, and every guessed path returned 404); fills beyond the 6,000 cap. The third-party site trade-replayer.com has 55 position segments from Sep 2 to Nov 18, mostly paywalled. I did not use its data, only checked public conclusions against it (e.g. the ETH short of about +942k USDT).

## 3. Overall performance

| Window | ROI | PnL USDT | Max DD | Win rate | Positions | Copier PnL USDT |
|---|---|---|---|---|---|---|
| 7D | 17.9% | 99,204 | 2.5% | 75.0% | 4 | 556,867 |
| 30D | 50.5% | 652,600 | 46.7% | 73.3% | 30 | 7,512,611 |
| 90D | 165.0% | 1,210,267 | 48.8% | 62.2% | 74 | 7,230,887 |
| 180D | 9773.7% | 2,932,117 | 68.3% | 67.5% | 191 | 12,450,598 |

Binance's 180D ROI of 9,733% is inflated by the 10k USDT starting balance on Jun 3 and the large deposits and withdrawals that followed. Absolute PnL is more meaningful.

### By side

| Side | N | Win rate | PnL | Avg win | Avg loss | Profit factor | Median hold h |
|---|---|---|---|---|---|---|---|
| All | 107 | 65.4% | 1,392,167 | 41,435 | -40,764 | 1.923 | 15.45 |
| Long | 61 | 59.0% | -31,951 | 25,090 | -37,408 | 0.966 | 7.97 |
| Short | 46 | 73.9% | 1,424,119 | 58,740 | -47,755 | 3.485 | 22.55 |

### By symbol (top 12)

| Symbol | N | Win rate | PnL | Median hold h |
|---|---|---|---|---|
| BTCUSDT | 20 | 70.0% | 49,101 | 11.33 |
| ETHUSDT | 18 | 61.1% | 1,108,899 | 19.38 |
| SKHYNIXUSDT | 13 | 76.9% | 105,013 | 6.93 |
| SNDKUSDT | 11 | 72.7% | 214,276 | 6.66 |
| ZECUSDT | 10 | 50.0% | 24,005 | 24.4 |
| MUUSDT | 5 | 40.0% | -371,201 | 5.23 |
| HYPEUSDT | 4 | 75.0% | 68,332 | 45.18 |
| NVDAUSDT | 4 | 75.0% | 10,893 | 15.87 |
| CLUSDT | 3 | 66.7% | 19,130 | 21.22 |
| ASTERUSDT | 2 | 0.0% | -2,287 | 5.39 |
| ZAMAUSDT | 2 | 50.0% | 70,332 | 22.58 |
| XAUUSDT | 2 | 50.0% | -9,624 | 16.06 |

By asset class: crypto 65 trades, 1,419,999 USDT; US/KR stock perps 37 trades, -37,338 USDT (70.3% win rate, but one MU long lost 294k); commodities 5 trades, 9,506 USDT.

### Biggest winners and losers

Top winners:

- 2026-11-05 03:03 ETH Short 941,979 USDT (held 24.2h, price move +6.68%)
- 2026-10-30 05:00 ETH Short 251,568 USDT (held 5.3h, price move +2.70%)
- 2026-10-09 00:10 ZEC Long 193,650 USDT (held 25.1h, price move +6.56%)
- 2026-10-23 11:51 SNDK Long 186,511 USDT (held 132.6h, price move +4.29%)
- 2026-09-15 12:00 ETH Short 109,605 USDT (held 31.7h, price move +3.05%)

Top losers:

- 2026-10-30 16:26 ETH Short -301,830 USDT (held 117.4h, price move -2.46%)
- 2026-11-04 13:53 MU Long -293,550 USDT (held 13.2h, price move -5.71%)
- 2026-10-02 12:27 ZEC Long -220,189 USDT (held 82.7h, price move -5.10%)
- 2026-10-01 21:46 BTC Short -100,322 USDT (held 14.6h, price move -2.33%)
- 2026-10-29 01:50 ETH Long -98,421 USDT (held 24.8h, price move -0.87%)

## 4. Trading behaviour

### Holding time

Holding-time quantiles: 10% 1.11h, 25% 3.84h, median 15.45h, 75% 29.77h, 90% 62.04h. **This is not scalping.** Trades under 1h are rare and lose money overall; the profit comes from 4–12h and 1–3 day holds.

| Hold | N | Win rate | PnL |
|---|---|---|---|
| <15m | 1 | 0.0% | -497 |
| 15m-1h | 9 | 33.3% | -29,178 |
| 1-4h | 18 | 61.1% | 19,666 |
| 4-12h | 21 | 76.2% | 362,315 |
| 12-24h | 22 | 68.2% | -170,287 |
| 1-3d | 28 | 78.6% | 1,526,712 |
| 3-7d | 7 | 28.6% | -385,295 |
| >7d | 1 | 100.0% | 68,731 |

### Entry time

The busiest UTC entry hours are 14:00 (11), 13:00 (10), 19:00 (9), 1:00 (7), 17:00 (7). 13–14 UTC is the US data-release (8:30 ET) and pre-market/open window, and 19 UTC is the FOMC slot (14:00 ET), which fits event-driven trading. Wednesday and Friday have the most entries. He also trades on weekends; he has posted "weekend crashes are buyable". Entry sessions for US/KR stock perps: {'US after-hours': 1, 'US pre-market': 7, 'KRX session (09:00-15:30 KST)': 7, 'asia/overnight': 8, 'US open 0-30min': 2, 'US cash session': 10, 'weekend': 2}.

### Leverage and size

Leverage settings: {'1.0': 5, '2.0': 28, '3.0': 15, '4.0': 7, '5.0': 25, '6.0': 3, '10.0': 18, '15.0': 4, '20.0': 2} (all cross margin). The setting is not the real risk. Median notional is 650,739 USDT, and from October single positions are often 4M–14M USDT. Size grows with account profit (August median 280k, October median 4.2M). He has posted that copy-trading risk controls limited him to 2x on one trade (Nov 9).

### Scaling in and out

Among the 40 positions with order detail (October onward), open orders per position: {'2': 9, '9': 1, '3': 5, '7': 2, '10': 1, '5': 4, '4': 7, '1': 7, '8': 3, '16': 1}; close orders per position: {'1': 20, '5': 3, '4': 2, '2': 8, '12': 1, '7': 2, '3': 4}. Of 121 add-on orders, 71.9% came after price had already moved his way (median +0.314%). **He pyramids into winners rather than averaging down**, which matches his "never martingale" claim. Order types: opens MARKET 130 / LIMIT 39; closes MARKET 96 / LIMIT 3. Mostly market orders.

Fills (about the last week): 6050 fills group into 33 bursts with a median of 128.0 fills each, mostly within one second. That means **one large market order sweeping the book**, not time-sliced execution. (On Nov 28 he mentioned using a "bot shorting in time slices" on WLFI, but that was not on this lead account.) The account carries the API_KEY_TRADE tag. Fee rates are 2.5 bps on crypto and 1.25 bps on stock perps, fixed by symbol, so maker/taker share cannot be inferred.

### Stops and exits

Adverse price move on losers: 10% -4.94%, 25% -2.328%, median -1.302%, 75% -0.546%. Favourable move on winners: median 2.7%, 75% 5.315%, 90% 7.854%. Winners' maximum adverse excursion (MAE) has a median of -0.871% and a 10th percentile of -4.494%, so he sits through 2–5% heat. Winners capture a median 0.565 of their maximum favourable move. Take-profits often sit at round numbers (he posted "TP placed at 150"). In short: **no fixed stop percentage; he exits when the thesis breaks.** Losers are held shorter than winners (median 10.5h against 17.9h), so overall he cuts losers and lets winners run. But 3–7 day holds won only 29% and lost 385k in total (ETH short −302k, ZEC long −220k), so he sometimes holds a loser too long.

## 5. Minute or hourly charts? Reverse-engineering the indicators (inference)

**Method:** for each of the 107 entries, take the last closed candle before entry on 1m/5m/15m/1h/4h/1d. Compute EMA9/21/50/200, MA120, RSI14, MACD(12,26,9), Bollinger(20,2), daily VWAP, ATR14, the Donchian 20-bar high/low, volume against its 20-bar average, and the prior 24-bar return, all aligned to trade direction (bullish conditions for longs, mirrored bearish conditions for shorts). Baseline: about 6,000 random timestamps in the same symbols and period, scored the same way. The z-score shows how much more often a condition appears at entries than at random (|z| ≥ 3 counts as strong). Caveats: several positions can come from one event, so samples are not fully independent; about 120 tests were run, so treat |z| < 3 with caution.

### Signal strength by timeframe

| Timeframe | Mean abs(z) | Conditions with abs(z)≥2 | Tests |
|---|---|---|---|
| 1m | 3.937 | 16 | 20 |
| 5m | 3.696 | 15 | 20 |
| 15m | 2.765 | 10 | 20 |
| 1h | 1.988 | 8 | 20 |
| 4h | 1.309 | 6 | 20 |
| 1d | 1.254 | 3 | 19 |

Entries look most unusual on 1m and 5m, and closer to random the higher the timeframe. **He times orders from the minute-level tape and candles.** 15m and 1h carry moderate signal; on 4h and 1d the signal shows up mainly in the against-the-trade-extreme conditions.

### Conditions well above baseline (z ≥ 3)

| TF | Condition | At entry | Baseline | Lift | z | Win rate when true |
|---|---|---|---|---|---|---|
| 1m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 25.2% | 5.1% | 5.0 | 9.54 | 51.9% |
| 5m | Close beyond Bollinger band in trade direction | 24.3% | 5.6% | 4.321 | 8.39 | 53.8% |
| 1m | Close beyond Bollinger band in trade direction | 23.4% | 5.5% | 4.261 | 8.13 | 52.0% |
| 5m | Breakout of prior 20-bar high/low in trade direction | 33.6% | 10.2% | 3.308 | 8.03 | 61.1% |
| 15m | Close beyond Bollinger band in trade direction | 21.5% | 5.2% | 4.157 | 7.63 | 73.9% |
| 5m | Bar range > 1.5x ATR | 36.4% | 12.9% | 2.816 | 7.24 | 61.5% |
| 5m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 18.7% | 4.5% | 4.181 | 7.12 | 60.0% |
| 15m | Volume > 2x 20-bar average | 30.8% | 11.5% | 2.679 | 6.27 | 69.7% |
| 1h | Volume > 2x 20-bar average | 32.7% | 12.7% | 2.586 | 6.24 | 68.6% |
| 15m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 16.8% | 4.5% | 3.763 | 6.18 | 77.8% |
| 1m | Breakout of prior 20-bar high/low in trade direction | 29.0% | 10.8% | 2.696 | 6.09 | 54.8% |
| 5m | Volume > 2x 20-bar average | 27.1% | 10.0% | 2.702 | 5.88 | 65.5% |
| 15m | Breakout of prior 20-bar high/low in trade direction | 26.2% | 9.6% | 2.727 | 5.82 | 64.3% |
| 15m | Bar range > 1.5x ATR | 31.8% | 13.9% | 2.284 | 5.34 | 70.6% |

### Conditions well below baseline

| TF | Condition | At entry | Baseline | z |
|---|---|---|---|---|
| 1m | Prior 24-bar return against trade direction (contrarian) | 29.0% | 49.4% | -4.23 |
| 5m | Prior 24-bar return against trade direction (contrarian) | 29.9% | 49.5% | -4.05 |
| 1m | Entry in favourable quartile of last-24-bar range (long near low / short near high) | 12.2% | 25.1% | -3.09 |
| 1d | Price on trade side of EMA200 | 36.4% | 50.7% | -2.95 |

### Price path around entry (direction-aligned, median)

| Window | Before entry % | Share moving his way before | Baseline % | After entry % | Share moving his way after | Baseline % |
|---|---|---|---|---|---|---|
| 5m | 0.145 | 72.0% | 0.001 | 0.323 | 78.5% | 0.0 |
| 15m | 0.24 | 71.0% | 0.001 | 0.314 | 75.7% | 0.0 |
| 1h | 0.551 | 72.0% | 0.005 | 0.296 | 66.4% | 0.01 |
| 4h | 0.474 | 65.4% | -0.011 | 0.602 | 60.7% | 0.007 |
| 12h | 0.293 | 54.2% | -0.055 | 0.638 | 57.0% | -0.026 |
| 24h | 0.787 | 56.1% | -0.029 | 0.79 | 60.7% | -0.005 |
| 72h | 0.554 | 52.3% | -0.096 | 0.397 | 52.8% | -0.18 |

Reading: in the 5 minutes to 1 hour before entry, price had already moved his way (72% of entries, median about +0.55% over 1h). **He waits for the move to start and then chases it**; he does not pre-position. He says so himself: "chased only after a 2%+ bounce", "chased a bit at the launch". In the 5 minutes after entry, 78% of trades kept moving his way. Part of that is likely market impact from his own orders and from copy capital (1,000 copiers, about 7.6M USDT, plus many third-party signal mirrors). He admits "my opens and closes only move the minute-level chart", so this number is not all skill.

### Composite hypothesis tests

| Hypothesis | Definition | At entry | Baseline | Lift | z | Win rate when true | PnL when true |
|---|---|---|---|---|---|---|---|
| lowtf_momentum_breakout | 1m/5m momentum breakout (BB band, 20-bar high/low, RSI extreme) in trade direction | 54.2% | 22.5% | 2.41 | 7.86 | 62.1% | 956,078 |
| volume_burst | Volume >2x on 5m, 15m or 1h | 58.9% | 30.9% | 1.9 | 6.25 | 63.5% | 706,262 |
| htf_exhaustion_plus_lowtf_trigger | HTF exhaustion against + LTF momentum trigger together | 13.1% | 4.3% | 3.03 | 4.46 | 78.6% | 772,938 |
| macd_cross_15m_1h | MACD cross within 3 bars on 15m or 1h | 32.7% | 21.1% | 1.55 | 2.95 | 57.1% | -132,142 |
| htf_exhaustion_fade | 1h/4h at an extreme against the trade (RSI, Bollinger, 20-bar extreme) | 35.5% | 24.4% | 1.46 | 2.68 | 78.9% | 1,314,216 |
| ema_cross_15m_1h | EMA9/21 cross within 3 bars on 15m or 1h | 16.8% | 12.5% | 1.35 | 1.37 | 72.2% | 213,905 |
| htf_trend_aligned | 4h EMA9/21 + EMA50 aligned and daily MA120 aligned (trend following) | 27.1% | 29.8% | 0.91 | -0.6 | 62.1% | 290,345 |
| daily_ma120_side | Price on trade side of daily MA120 | 37.4% | 44.6% | 0.84 | -1.51 | 62.5% | 245,315 |

## 6. Ranked strategy hypotheses (inference, by confidence)

1. **Event and narrative-driven direction calls (confidence: high).** Evidence: many posts tie trades to events ("based on the Jensen Huang event chain", the exchange hack, MSTR's MSCI exclusion, "saw it, shorted MU immediately"). Entries cluster in the US data and FOMC windows. Volume spikes (>2x average) on 5m/15m/1h are 2.5–2.8x more common at entry than at random. Indicators play a supporting role.
2. **A minute-level momentum breakout as the entry trigger (confidence: medium-high).** Evidence: on 1m/5m, a close beyond the Bollinger band in his direction, a break of the prior 20-bar high/low, RSI at an extreme in his direction (>70 long / <30 short) and a bar range above 1.5x ATR appear 2.7–5x more often than baseline (z 6–9), and price had already moved his way in the 15–60 minutes before entry. **He follows a volume burst; he does not buy RSI-oversold dips** on the low timeframe.
3. **A 1h/4h extreme against the trade plus a low-timeframe trigger in the trade's direction (confidence: medium).** Evidence: 1h RSI at an extreme against the trade, 4h outside the opposite Bollinger band and a 4h/1h break of the opposite 20-bar extreme each show up 2–3x more than baseline (z 3.5–5). These trades win about 79% of the time and produce most of the profit. In other words, he looks for reversals or a second test after a big 4h move and uses the minute-level ignition as confirmation. This matches his posts about a "second test after a violent bounce… daily pin bar" and "weekend crashes are buyable".
4. **Pyramiding into winners, with some resting limit orders (confidence: medium-high; order data supports it directly).** 72% of add-ons come when he is already in profit. About 23% of opening orders are limits, mostly long bids placed in a dip zone (e.g. "68000–66000 is the dip zone, first tranche filled").
5. **Moving-average crosses, MACD crosses or the daily MA120 as entry signals (confidence: low).** EMA9/21 and MACD crosses on 15m/1h are only slightly above baseline (z 1.3–2.8), and trades taken with a MACD cross actually win less often. Being on the trade side of the daily MA120 is *below* baseline. He watches MA120 for regime ("who is still long after BTC lost the daily MA120?") but does not trade on it.
6. **A mechanical system with fixed stops or fixed R:R (confidence: low).** Loss sizes are widely spread, there are no conditional stop orders, and every exit is a market order. Risk is managed by discretion.

**One-line profile:** find extremes and catalysts on the higher timeframe, chase the volume ignition on the lower timeframe, pyramid into winners, bet big and concentrated, stop out by judgement, and ride 1–3 day swings. Results depend heavily on a few large shorts.

## 7. Extra analysis

**What a copier might have got (rough simulation):** the lead balance at each entry is back-filled from the current margin balance, each closed position is converted to a % of that balance, and the results are compounded in order. Gross ≈ 13.038×. After ~5 bp slippage per side and a 10% profit share on winners ≈ 6.277× (2026-08-05 to 2026-11-28), with a max drawdown of about 46.0%, close to Binance's reported 90D max drawdown of 48.8%. The worst single trade is ≈ −28% of balance (MU long, Nov 4). Illustration only: funding, unrealized PnL, overlapping positions and copy latency are ignored, and a copier's result depends heavily on when they joined. Binance reports 12,676,755 USDT total copier PnL.

**Entries vs his X posts:** of all 107 entries, 71.0% have a post within ±2h, against 41.9% for random times. 61.8% of those posts came *after* the entry (median gap ≈ 22.45 min). Posts near entries are mostly **commentary on positions he already holds**: useful for understanding his reasoning, not as trade signals. He posts about 5 times a day, so the random baseline is already high.

**MAE/MFE fix:** positions whose whole hold is covered by 1-minute candles (77 of 107) now use 1m data for max adverse/favourable excursion, which corrects inflated values on short trades (e.g. KAVA: −7.65% → −1.64%).

## 8. Posts × Trades: how he shares his trading (statistical observation)

**Data:** every original post since Jul 28 plus trade-keyword replies (628 posts), 241 hand-labelled as position disclosure / directional call / macro / follower-impact. 126 directional posts that name a symbol he traded give 165 post × symbol pairs, each aligned with his position at that moment.

**1. His posts mostly share the thinking behind positions he already holds; they are commentary, not trade signals (high confidence).** 60 of 165 pairs were shared while he held a same-direction position, usually once the idea had started to play out (median ≈ 4.0h after entry). His 96 views shared without a position were followed by no measurable price change, so the posts themselves don't move the market.

**2. Positions he shares are usually held much longer (medium).** Median post→close 1212 min; only 15.0% close within 2h; 81.0% of the hold is still ahead at post time; first reduce after a post at a median 329 min (n=12). He mostly shares positions he intends to hold.

**3. A small 15–30 min continuation after in-position posts that fades by 1–4h (medium-low).** +15m +0.39% vs +0.03% (z 5.05), +30m +0.45% vs +0.05% (z 3.82), +1h -0.12% vs +0.07% (z -1.08), +4h -0.20% vs +0.11% (z -1.11). Against a momentum-matched baseline (random times that also had a prior-1h move the same way): +15m +0.31% vs -0.03% (z 2.83), +30m +0.49% vs -0.05% (z 3.09), +1h +0.07% vs -0.19% (z 1.15). Calls with no position: +15m -0.02% vs -0.00% (z -0.34), no effect. Taker buy/sell share after posts does not change significantly.

**4. Scale has a footprint: 1,000 copiers fill alongside him, most visibly on tokenised US stocks outside US hours (medium-high).** Opens: +1m +0.08% vs +0.00% (z 5.81). TradFi tokens off-hours: opens +1m +0.13% vs -0.00% (z 4.94) but +1h -0.34% vs -0.24% (z -0.48); closes +15m -0.40% vs -0.07% (z -3.09), i.e. the brief impact of copiers closing alongside him fades. No such effect in regular US hours (opens +1m +0.03% vs +0.01% (z 0.78)). This is the natural footprint of large-scale copy trading in thin books; he has discussed it openly and adjusted how he shares positions (see quotes).

**5. He enters with momentum and exits with discipline on pullbacks (medium-high).** In the 5 min before opens, price already moved his way +0.40% vs +0.00% (z 10.89); before closes, price moved in the closing direction (against his position) +0.44% vs +0.00% (z 14.76). Positions with an in-hold post: last hour before exit median -0.85%, next hour after close +0.35% still his way, reversal only 23.1% (vs 41.2% without a post).

**6. The trades he chooses to share tend to be the big swings he holds with conviction (high).** 39 positions with an in-hold post: win 79.5%, 1,433,402 USDT, median hold 25.1h. 68 without: win 57.4%, -41,235 USDT. He tends to share once an idea is confirmed and he plans to hold; that reflects his skill at catching and holding big swings, not profit created by the posts.

**7. Macro events: he trades them, but they are not his edge (low, small samples).** 27 trades opened within 24h of an event: win 59.3%, -142,359 USDT; the other 80: win 67.5%, 1,534,526 USDT. CPI 8 trades, win 87.5% (258,774); NFP 12, win 41.7% (-278,504); FOMC 3 (-132,689). 46 macro posts.

**8. Copier scale:** 1000/1000 copiers (full), 2045 ever, 99537 mock copiers, copy AUM ≈ 7,571,241 USDT = 13.6× his 556,047 margin. Binance's AUM chart endpoint actually returns PnL, so 'do posts bring in copier money?' cannot be tested yet; the nightly job now logs a daily snapshot.

**He is just as open about trades that stopped out:** ZAMA 'I'll light the fuse' 8/22 then −16% (−4.7k); ZEC 10/2 (−220k); ETH 10/29 (−98k); NVDA 11/16 (−45k); ZEC short 11/22 (−17k). This also shows posts alone don't move prices. On NEIRO (8/21) he noted 'I only opened 0.25x and you all rushed in', and adjusted how he shares positions afterwards.

**Verdict:** he combines technicals, events/macro, positioning and sentiment. His posts mainly share the thinking behind positions he already holds, have only a brief effect on price, and are not trade signals. His real edge is sizing up, pressing winners and holding on when a big move comes. The short-lived impact of 1,000 copiers filling alongside him is a natural footprint of large-scale copy trading, which he has discussed openly. Everything here is statistical observation from public data, for research and discussion only.


## 9. Relevant quotes from his X account (@thankUcrypto, Chinese originals)

- 2026-11-29：“我不信任单纯的 k 线，但是我也会通过 k 线判断市场结构和模糊的市场情绪一提升我的成功概率。” [link](https://x.com/thankUcrypto/status/2126922003873693914)
- 2026-11-17：“我平均一个单子23H持仓……我只是在追寻某一段时间的某种特定规律，可能是观察不同标的共性，可能是某个事件，可能是某个特定结构。”
- 2026-11-24：“交易和短线不短线不重要。你为什么开，什么条件开，为什么平，什么条件平，很重要。……挂了150止盈。” [link](https://x.com/thankUcrypto/status/2125155429512855651)
- 2026-11-26：“昨天反弹 2%+才追的，日内其实位置买的很差。但是在日线来看，暴力反弹后的二探……这买点变成了日线级别收针。” [link](https://x.com/thankUcrypto/status/2125749179712676308)
- 2026-11-22：“开平仓只影响分钟级别行情。”
- 2026-11-14：“周末的暴跌可以抄，周末的阴跌不能碰。”
- 2026-11-13：“不知道大饼跌破日线Ma120以后还在做多的人怎么想的。”
- 2026-11-05：“昨天亏了一单以太空，亏30万美金，止损后以太拉了8%，不损要爆仓。还亏了一单美光多……805损的。” [link](https://x.com/thankUcrypto/status/2118423471659336188)
- 2026-11-26：“从不马丁，那时候是做震荡向下挂单每单都有止损。”
- 2026-11-29：“以目前的走法来看，4 小时级别有机会情绪反转向上。” [link](https://x.com/thankUcrypto/status/2127125184394252534)

---
*Limitations: only 107 positions after Jul 31, so the sample is small. The entry reference price is approximated by the open of the 1-minute candle containing the first fill. Post-entry 1m/5m performance may be amplified by his own and his copiers' market impact. X post labels are hand-made and partly subjective. Every conclusion is inference, for research only, not investment advice.*
