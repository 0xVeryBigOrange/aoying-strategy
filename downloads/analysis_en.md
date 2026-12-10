# 熬鹰资本 (Binance lead portfolio 5075281354358777856): strategy deep dive

> Generated 2026-12-10 22:03 (Singapore time, UTC+8). Sources: Binance copy-trading public endpoints (unofficial, may change), Binance USDⓈ-M public klines, and the trader's own public posts on X (@thankUcrypto). **Everything about which indicators he uses is statistical inference from his fills, not a strategy he has published. Not investment advice.**

> **TL;DR:** Event-driven, unafraid to short, quick to press winners: 熬鹰's 119 live trades (Jul 31–Dec 8) netted 1.42M USDT, with a 70% win rate on shorts and one big ETH short capturing 66% of the profit (about 32% of the ~2.91M full-period total since Jun 3). His core skill: sizing up and holding on when a big move comes. (68% of his 162 adds were made while in profit; median hold 15.45h, shorts 23.58h)

## 1. Key findings

1. **He is not a pure indicator trader. He trades events and narratives, then uses charts to confirm.** In his own words on X: "I don't trust candles alone, but I use them to judge market structure and fuzzy sentiment" and "I'm chasing a specific pattern over a period, maybe what different assets have in common, maybe an event, maybe a structure." The data agrees: his entries cluster at volume bursts and breakouts, which is what news shocks look like. They do not cluster at slow signals such as moving-average crosses.
2. **The entry trigger is minute-level (1m/5m), but positions are held for hours to days.** Indicator states at entry differ most from a random baseline on 1m and 5m (mean |z| 1m=3.921, 5m=3.758, against 1h=2.379, 4h=1.602, 1d=1.235). Median hold is 15.45h; he says his average is 23h.
3. **The most likely entry pattern: the 1h/4h chart reaches an extreme, then he enters when a 1m/5m volume breakout fires in the direction of his trade.** 39.8% of entries came with 1h/4h at an extreme against the trade (RSI overbought/oversold, outside the opposite Bollinger band, or a break of the opposite 20-bar extreme). The random baseline is 24.2%. Those trades won 76.6% of the time and made about 1,509,046 USDT of the 1,424,253 USDT total.
4. **He does not follow the higher-timeframe trend.** Entries with 4h moving averages and the daily MA120 aligned with the trade are slightly *less* common than at random (lift ≈ 0.9). He mentions the daily MA120 on X, but as context for market structure, not as an entry signal.
5. **His shorts are far stronger than his longs.** Shorts: 50 trades, 70.0% win rate, 1,202,449 USDT. Longs: 69 trades, 59.4% win rate, 221,804 USDT. **Profit is very concentrated.** The single best trade (ETH short, Nov 5) is 66.1% of total PnL. Without the top 3 trades, the rest add up to only 37,056 USDT.
6. **Stops are discretionary, with no fixed percentage.** On losing trades the median adverse price move is -1.513%, but the worst 10% lose more than -5.592%. Almost every close is a MARKET order, and no conditional stop orders appear. He has posted about cutting losers by hand (e.g. MU stopped at 805, ETH stopped before an 8% squeeze).
7. **He sizes very large.** Median notional is 723,818 USDT, the 90th percentile is 4,072,541, and the largest single position is above 14M USDT. The lead account's current margin is about 1,271,989 USDT, so the effective leverage on big trades is often 10–30x. His own profile says: "ultra-high leverage, not recommended to copy".

## 2. Data coverage

| Dataset | Rows | Range | Note |
|---|---|---|---|
| Closed positions | 119 | 2026-07-31 → 2026-12-08 | All the endpoint returns. Binance's 180D stats count 185 positions. Per Binance's daily curve, about 1.47M USDT (51% of the cumulative total) was earned before 2026-07-31, with no per-trade detail |
| Orders | 2324 | 2026-10-01 → 2026-12-08 | Endpoint keeps about 60 days |
| Fills | 28860 | 2026-11-21 → 2026-12-08 | Endpoint reports 67,565 but hard-caps at 6,000 (about the last 7 days); time filters are ignored; accumulated nightly |
| Transfers | 18 | 2026-06-03 → 2026-12-05 | complete |
| Daily ROI/PnL | 191×2 | 2026-06-03 → 2026-12-10 | complete; the AUM/MDD daily endpoints actually return PnL and are not used |
| X posts | 1086 | 2026-06-01 → 2026-12-10 | full-archive search: every original post and reply (edited re-posts deduplicated); 402 hand-labelled |
| Klines | 25 symbols × 1m/5m/15m/1h/4h/1d | covers every entry and exit | 1m only for the window 16h before to 8h after each timestamp |

**Not obtainable:** current open positions (he hides them from non-copiers); position detail before Jul 31; his 9 closed older lead portfolios (no public endpoint lists their IDs, and every guessed path returned 404); fills beyond the 6,000 cap. The third-party site trade-replayer.com has 55 position segments from Sep 2 to Nov 18, mostly paywalled. I did not use its data, only checked public conclusions against it (e.g. the ETH short of about +942k USDT).

## 3. Overall performance

| Window | ROI | PnL USDT | Max DD | Win rate | Positions | Copier PnL USDT |
|---|---|---|---|---|---|---|
| 7D | 20.0% | 216,307 | 8.3% | 50.0% | 8 | 591,153 |
| 30D | 16.7% | 185,974 | 19.7% | 67.6% | 34 | 1,990,633 |
| 90D | 144.8% | 1,138,993 | 48.8% | 67.1% | 70 | 5,732,870 |
| 180D | 1628.0% | 2,748,337 | 76.6% | 65.9% | 185 | 11,190,110 |

Binance's 180D ROI of 1,628% is inflated by the tiny starting balance (10k USDT on Jun 3, plus a 20k deposit the same day) and the large deposits and withdrawals that followed. Absolute PnL is more meaningful.

### By side

| Side | N | Win rate | PnL | Avg win | Avg loss | Profit factor | Median hold h |
|---|---|---|---|---|---|---|---|
| All | 119 | 63.9% | 1,424,253 | 42,763 | -42,459 | 1.78 | 15.45 |
| Long | 69 | 59.4% | 221,804 | 28,793 | -34,240 | 1.231 | 9.61 |
| Short | 50 | 70.0% | 1,202,449 | 59,128 | -57,802 | 2.387 | 23.58 |

### By symbol (top 12)

| Symbol | N | Win rate | PnL | Median hold h |
|---|---|---|---|---|
| BTCUSDT | 25 | 72.0% | 256,016 | 9.61 |
| ETHUSDT | 20 | 60.0% | 1,190,477 | 19.38 |
| SKHYNIXUSDT | 14 | 71.4% | -5,147 | 7.15 |
| SNDKUSDT | 11 | 72.7% | 214,276 | 6.66 |
| ZECUSDT | 10 | 50.0% | 24,005 | 24.4 |
| MUUSDT | 5 | 40.0% | -371,201 | 5.23 |
| NVDAUSDT | 5 | 80.0% | 54,498 | 25.06 |
| HYPEUSDT | 4 | 75.0% | 68,332 | 45.18 |
| XAUUSDT | 3 | 33.3% | -37,768 | 18.14 |
| CLUSDT | 3 | 66.7% | 19,130 | 21.22 |
| ASTERUSDT | 2 | 0.0% | -2,287 | 5.39 |
| ZAMAUSDT | 2 | 50.0% | 70,332 | 22.58 |

By asset class: crypto 73 trades, 1,702,451 USDT; US/KR stock perps 40 trades, -259,560 USDT (67.5% win rate, but one MU long lost 294k); commodities 6 trades, -18,638 USDT.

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
- 2026-12-02 00:54 ANT Short -155,668 USDT (held 93.3h, price move -15.46%)
- 2026-11-30 11:27 SKHYNIX Short -110,160 USDT (held 23.5h, price move -10.27%)

## 4. Trading behaviour

### Holding time

Holding-time quantiles: 10% 1.11h, 25% 4.31h, median 15.45h, 75% 27.65h, 90% 62.94h. **This is not scalping.** Trades under 1h are rare and lose money overall; the profit comes from 4–12h and 1–3 day holds.

| Hold | N | Win rate | PnL |
|---|---|---|---|
| <15m | 1 | 0.0% | -497 |
| 15m-1h | 10 | 30.0% | -45,606 |
| 1-4h | 18 | 61.1% | 19,666 |
| 4-12h | 24 | 79.2% | 489,885 |
| 12-24h | 27 | 63.0% | -109,137 |
| 1-3d | 29 | 75.9% | 1,498,569 |
| 3-7d | 9 | 33.3% | -497,358 |
| >7d | 1 | 100.0% | 68,731 |

### Entry time

The busiest UTC entry hours are 14:00 (12), 13:00 (10), 3:00 (9), 19:00 (9), 1:00 (8). 13–14 UTC is the US data-release (8:30 ET) and pre-market/open window, and 19 UTC is the FOMC slot (14:00 ET), which fits event-driven trading. Wednesday and Friday have the most entries. He also trades on weekends; he has posted "weekend crashes are buyable". Entry sessions for US/KR stock perps: {'US after-hours': 1, 'US pre-market': 7, 'KRX session (09:00-15:30 KST)': 8, 'asia/overnight': 8, 'US open 0-30min': 2, 'US cash session': 12, 'weekend': 2}.

### Leverage and size

Leverage settings: {'1.0': 5, '2.0': 29, '3.0': 16, '4.0': 7, '5.0': 28, '6.0': 3, '10.0': 25, '15.0': 4, '20.0': 2} (all cross margin). The setting is not the real risk. Median notional is 723,818 USDT, and from October single positions are often 4M–14M USDT. Size grows with account profit (August median 280k, October median 4.2M). He has posted that copy-trading risk controls limited him to 2x on one trade (Nov 9).

### Scaling in and out

Among the 52 positions with order detail (October onward), open orders per position: {'2': 12, '9': 1, '3': 7, '7': 2, '10': 2, '5': 7, '4': 7, '1': 8, '8': 4, '17': 1, '6': 1}; close orders per position: {'1': 24, '5': 5, '4': 2, '2': 12, '12': 1, '7': 2, '3': 5, '1983': 1}. Of 162 add-on orders, 67.9% came after price had already moved his way (median +0.218%). **He pyramids into winners rather than averaging down**, which matches his "never martingale" claim. Order types: opens MARKET 168 / LIMIT 49; closes MARKET 119 / LIMIT 1988. Mostly market orders.

Fills (about the last week): 28860 fills group into 80 bursts with a median of 184.5 fills each, mostly within one second. That means **one large market order sweeping the book**, not time-sliced execution. (On Nov 28 he mentioned using a "bot shorting in time slices" on WLFI, but that was not on this lead account.) The account carries the API_KEY_TRADE tag. Fee rates are 2.5 bps on crypto and 1.25 bps on stock perps, fixed by symbol, so maker/taker share cannot be inferred.

### Stops and exits

Adverse price move on losers: 10% -5.592%, 25% -2.408%, median -1.513%, 75% -0.519%. Favourable move on winners: median 2.67%, 75% 4.845%, 90% 7.646%. Winners' maximum adverse excursion (MAE) has a median of -0.812% and a 10th percentile of -4.384%, so he sits through 2–5% heat. Winners capture a median 0.555 of their maximum favourable move. Take-profits often sit at round numbers (he posted "TP placed at 150"). In short: **no fixed stop percentage; he exits when the thesis breaks.** Losers are held shorter than winners (median 12.3h against 17.9h), so overall he cuts losers and lets winners run. But 3–7 day holds won only 29% and lost 385k in total (ETH short −302k, ZEC long −220k), so he sometimes holds a loser too long.

## 5. Minute or hourly charts? Reverse-engineering the indicators (inference)

**Method:** for each of the 107 entries, take the last closed candle before entry on 1m/5m/15m/1h/4h/1d. Compute EMA9/21/50/200, MA120, RSI14, MACD(12,26,9), Bollinger(20,2), daily VWAP, ATR14, the Donchian 20-bar high/low, volume against its 20-bar average, and the prior 24-bar return, all aligned to trade direction (bullish conditions for longs, mirrored bearish conditions for shorts). Baseline: about 6,000 random timestamps in the same symbols and period, scored the same way. The z-score shows how much more often a condition appears at entries than at random (|z| ≥ 3 counts as strong). Caveats: several positions can come from one event, so samples are not fully independent; about 120 tests were run, so treat |z| < 3 with caution.

### Signal strength by timeframe

| Timeframe | Mean abs(z) | Conditions with abs(z)≥2 | Tests |
|---|---|---|---|
| 1m | 3.921 | 16 | 20 |
| 5m | 3.758 | 15 | 20 |
| 15m | 2.644 | 10 | 20 |
| 1h | 2.379 | 8 | 20 |
| 4h | 1.602 | 6 | 20 |
| 1d | 1.235 | 5 | 19 |

Entries look most unusual on 1m and 5m, and closer to random the higher the timeframe. **He times orders from the minute-level tape and candles.** 15m and 1h carry moderate signal; on 4h and 1d the signal shows up mainly in the against-the-trade-extreme conditions.

### Conditions well above baseline (z ≥ 3)

| TF | Condition | At entry | Baseline | Lift | z | Win rate when true |
|---|---|---|---|---|---|---|
| 1m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 25.2% | 5.1% | 4.986 | 10.03 | 53.3% |
| 5m | Close beyond Bollinger band in trade direction | 23.5% | 5.4% | 4.341 | 8.73 | 53.6% |
| 5m | Breakout of prior 20-bar high/low in trade direction | 32.8% | 10.3% | 3.166 | 8.03 | 61.5% |
| 1m | Close beyond Bollinger band in trade direction | 21.9% | 5.4% | 4.052 | 7.95 | 53.8% |
| 5m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 18.5% | 4.2% | 4.371 | 7.73 | 59.1% |
| 1h | Volume > 2x 20-bar average | 35.3% | 12.5% | 2.828 | 7.53 | 59.5% |
| 15m | Close beyond Bollinger band in trade direction | 20.2% | 5.2% | 3.892 | 7.38 | 70.8% |
| 5m | Bar range > 1.5x ATR | 34.4% | 12.8% | 2.697 | 7.09 | 61.0% |
| 15m | Volume > 2x 20-bar average | 29.4% | 10.8% | 2.724 | 6.54 | 65.7% |
| 15m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 16.8% | 4.5% | 3.727 | 6.46 | 70.0% |
| 1h | RSI extreme against trade (fading: <30 long / >70 short) | 19.3% | 5.9% | 3.27 | 6.21 | 73.9% |
| 1h | Bar range > 1.5x ATR | 35.3% | 15.2% | 2.318 | 6.09 | 57.1% |
| 15m | Breakout of prior 20-bar high/low in trade direction | 25.2% | 9.4% | 2.679 | 5.9 | 63.3% |
| 1m | Breakout of prior 20-bar high/low in trade direction | 28.6% | 11.4% | 2.497 | 5.87 | 55.9% |

### Conditions well below baseline

| TF | Condition | At entry | Baseline | z |
|---|---|---|---|---|
| 1m | Prior 24-bar return against trade direction (contrarian) | 31.1% | 49.3% | -3.96 |
| 5m | Prior 24-bar return against trade direction (contrarian) | 31.1% | 49.2% | -3.95 |
| 1d | Price on trade side of EMA200 | 35.6% | 51.4% | -3.44 |
| 1m | Entry in favourable quartile of last-24-bar range (long near low / short near high) | 12.6% | 25.2% | -3.18 |

### Price path around entry (direction-aligned, median)

| Window | Before entry % | Share moving his way before | Baseline % | After entry % | Share moving his way after | Baseline % |
|---|---|---|---|---|---|---|
| 5m | 0.145 | 71.4% | 0.001 | 0.366 | 79.8% | 0.0 |
| 15m | 0.24 | 70.6% | 0.002 | 0.27 | 76.5% | 0.0 |
| 1h | 0.551 | 72.3% | 0.003 | 0.296 | 66.4% | -0.001 |
| 4h | 0.459 | 63.9% | 0.006 | 0.522 | 62.2% | -0.005 |
| 12h | 0.293 | 53.8% | 0.009 | 0.679 | 58.8% | -0.027 |
| 24h | 0.473 | 53.8% | -0.041 | 0.79 | 60.5% | -0.083 |
| 72h | 0.382 | 51.3% | -0.266 | 0.297 | 51.3% | -0.21 |

Reading: in the 5 minutes to 1 hour before entry, price had already moved his way (72% of entries, median about +0.55% over 1h). **He waits for the move to start and then chases it**; he does not pre-position. He says so himself: "chased only after a 2%+ bounce", "chased a bit at the launch". In the 5 minutes after entry, 78% of trades kept moving his way. Part of that is likely market impact from his own orders and from copy capital (1,000 copiers, about 7.6M USDT, plus many third-party signal mirrors). As he notes himself, "my opens and closes only move the minute-level chart", so this number is not all skill.

### Composite hypothesis tests

| Hypothesis | Definition | At entry | Baseline | Lift | z | Win rate when true | PnL when true |
|---|---|---|---|---|---|---|---|
| lowtf_momentum_breakout | 1m/5m momentum breakout (BB band, 20-bar high/low, RSI extreme) in trade direction | 53.4% | 22.8% | 2.34 | 7.91 | 61.9% | 1,102,970 |
| volume_burst | Volume >2x on 5m, 15m or 1h | 58.5% | 32.3% | 1.81 | 6.08 | 59.4% | 549,870 |
| htf_exhaustion_plus_lowtf_trigger | HTF exhaustion against + LTF momentum trigger together | 15.3% | 4.3% | 3.56 | 5.89 | 77.8% | 920,866 |
| htf_exhaustion_fade | 1h/4h at an extreme against the trade (RSI, Bollinger, 20-bar extreme) | 39.8% | 24.2% | 1.65 | 3.97 | 76.6% | 1,509,046 |
| macd_cross_15m_1h | MACD cross within 3 bars on 15m or 1h | 31.4% | 22.1% | 1.42 | 2.41 | 54.1% | -161,321 |
| ema_cross_15m_1h | EMA9/21 cross within 3 bars on 15m or 1h | 16.9% | 12.9% | 1.32 | 1.33 | 70.0% | 218,286 |
| htf_trend_aligned | 4h EMA9/21 + EMA50 aligned and daily MA120 aligned (trend following) | 25.4% | 30.0% | 0.85 | -1.08 | 63.3% | 362,647 |
| daily_ma120_side | Price on trade side of daily MA120 | 36.4% | 45.0% | 0.81 | -1.88 | 60.5% | 179,313 |

## 6. Ranked strategy hypotheses (inference, by confidence)

1. **Event and narrative-driven direction calls (confidence: high).** Evidence: many posts tie trades to events ("based on the Jensen Huang event chain", the exchange hack, MSTR's MSCI exclusion, "saw it, shorted MU immediately"). Entries cluster in the US data and FOMC windows. Volume spikes (>2x average) on 5m/15m/1h are 2.5–2.8x more common at entry than at random. Indicators play a supporting role.
2. **A minute-level momentum breakout as the entry trigger (confidence: medium-high).** Evidence: on 1m/5m, a close beyond the Bollinger band in his direction, a break of the prior 20-bar high/low, RSI at an extreme in his direction (>70 long / <30 short) and a bar range above 1.5x ATR appear 2.7–5x more often than baseline (z 6–9), and price had already moved his way in the 15–60 minutes before entry. **He follows a volume burst; he does not buy RSI-oversold dips** on the low timeframe.
3. **A 1h/4h extreme against the trade plus a low-timeframe trigger in the trade's direction (confidence: medium).** Evidence: 1h RSI at an extreme against the trade, 4h outside the opposite Bollinger band and a 4h/1h break of the opposite 20-bar extreme each show up 2–3x more than baseline (z 3.5–5). These trades win about 79% of the time and produce most of the profit. In other words, he looks for reversals or a second test after a big 4h move and uses the minute-level ignition as confirmation. This matches his posts about a "second test after a violent bounce… daily pin bar" and "weekend crashes are buyable".
4. **Pyramiding into winners, with some resting limit orders (confidence: medium-high; order data supports it directly).** 72% of add-ons come when he is already in profit. About 23% of opening orders are limits, mostly long bids placed in a dip zone (e.g. "68000–66000 is the dip zone, first tranche filled").
5. **Moving-average crosses, MACD crosses or the daily MA120 as entry signals (confidence: low).** EMA9/21 and MACD crosses on 15m/1h are only slightly above baseline (z 1.3–2.8), and trades taken with a MACD cross actually win less often. Being on the trade side of the daily MA120 is *below* baseline. He watches MA120 for regime ("who is still long after BTC lost the daily MA120?") but does not trade on it.
6. **A mechanical system with fixed stops or fixed R:R (confidence: low).** Loss sizes are widely spread, there are no conditional stop orders, and every exit is a market order. Risk is managed by discretion.

**One-line profile:** find extremes and catalysts on the higher timeframe, chase the volume ignition on the lower timeframe, pyramid into winners, bet big and concentrated, stop out by judgement, and ride 1–3 day swings. Results depend heavily on a few large shorts.

## 7. Extra analysis

**What a copier might have got (rough simulation):** the lead balance at each entry is back-filled from the current margin balance, each closed position is converted to a % of that balance, and the results are compounded in order. Gross ≈ 15.886×. After ~5 bp slippage per side and a 10% profit share on winners ≈ 6.306× (2026-08-05 to 2026-12-08), with a max drawdown of about 49.5%, close to Binance's reported 90D max drawdown of 48.8%. The worst single trade is ≈ −28% of balance (MU long, Nov 4). Illustration only: funding, unrealized PnL, overlapping positions and copy latency are ignored, and a copier's result depends heavily on when they joined. Binance reports 11,357,649 USDT total copier PnL.

**Entries vs his X posts:** of all 119 entries, 69.7% have a post within ±2h, against 37.6% for random times. 61.4% of those posts came *after* the entry (median gap ≈ 17.7 min). Posts near entries are mostly **commentary on positions he already holds**: useful for understanding his reasoning, not as trade signals. He posts about 5 times a day, so the random baseline is already high.

**MAE/MFE fix:** positions whose whole hold is covered by 1-minute candles (86 of 119) now use 1m data for max adverse/favourable excursion, which corrects inflated values on short trades (e.g. KAVA: −7.65% → −1.64%).

## 8. Posts × Trades: how he shares his trading (statistical observation)

**Data:** every original post and reply since Jun 1 (1086 posts), 402 hand-labelled as position disclosure / directional call / macro / follower-impact. 210 directional posts that name a symbol he traded give 282 post × symbol pairs, each aligned with his position at that moment.

**1. His posts mostly share the thinking behind positions he already holds; they are commentary, not trade signals (high confidence).** 80 of 282 pairs were shared while he held a same-direction position, usually once the idea had started to play out (median ≈ 6.1h after entry). His 185 views shared without a position were followed by no measurable price change.

**2. Positions he shares are usually held much longer (medium).** Median post→close 912 min; only 16.3% close within 2h; 68.0% of the hold is still ahead at post time; first reduce after a post at a median 652 min (n=31). He mostly shares positions he intends to hold.

**3. A small 15–30 min continuation after in-position posts that fades by 1–4h (medium-low).** +15m +0.24% vs -0.00% (z 3.95), +30m +0.28% vs -0.00% (z 3.36), +1h -0.18% vs +0.02% (z -1.69), +4h -0.14% vs +0.08% (z -0.83). Against a momentum-matched baseline (random times that also had a prior-1h move the same way): +15m +0.19% vs -0.03% (z 2.28), +30m +0.34% vs -0.11% (z 3.03), +1h +0.17% vs -0.19% (z 2.22). Calls with no position: +15m +0.04% vs +0.01% (z 0.71), no effect. Taker buy/sell share after posts does not change significantly.

**4. Scale has a footprint: 1,000 copiers fill alongside him, most visibly on tokenised US stocks outside US hours (medium-high).** Opens: +1m +0.09% vs +0.00% (z 7.73). TradFi tokens off-hours: opens +1m +0.12% vs +0.00% (z 4.67) but +1h -0.37% vs -0.17% (z -1.17); closes +15m -0.33% vs +0.07% (z -4.42), i.e. the brief impact of copiers closing alongside him fades. No such effect in regular US hours (opens +1m -0.03% vs +0.01% (z -0.54)). This is the natural footprint of large-scale copy trading in thin books; he has discussed it openly and adjusted how he shares positions (see quotes).

**5. He enters with momentum and exits with discipline on pullbacks (medium-high).** In the 5 min before opens, price already moved his way +0.39% vs -0.00% (z 16.49); before closes, price moved in the closing direction (against his position) +0.02% vs -0.01% (z 4.75). Positions with an in-hold post: last hour before exit median -0.90%, next hour after close +0.36% still his way, reversal only 22.2% (vs 39.2% without a post).

**6. The trades he chooses to share tend to be the big swings he holds with conviction (high).** 45 positions with an in-hold post: win 80.0%, 1,590,190 USDT, median hold 24.2h. 74 without: win 54.1%, -165,937 USDT. He tends to share once an idea is confirmed and he plans to hold; that reflects his skill at catching and holding big swings.

**7. Macro events: he trades them, but they are not his edge (low, small samples).** 33 trades opened within 24h of an event: win 57.6%, -315,592 USDT; the other 86: win 66.3%, 1,739,846 USDT. CPI 8 trades, win 87.5% (258,774); NFP 14, win 35.7% (-450,600); FOMC 3 (-132,689). 77 macro posts.

**8. Copier scale:** 1000/1000 copiers (full), 2064 ever, 110581 mock copiers, copy AUM ≈ 5,862,466 USDT = 4.6× his 1,271,989 margin. Binance's AUM chart endpoint actually returns PnL, so 'do posts bring in copier money?' cannot be tested yet; the nightly job now logs a daily snapshot.

**9. Dec 6–7 update (from his own posts):** after the weekend sell-off he bought the BTC dip near 44k and posted his staged take-profit levels (47.5k–51.9k) plus his reasoning for a ~48,700 target (the BlackRock spot ETF's Friday close). On the copy account, the ETH and BTC longs from that window closed at +82.6k and +95.8k USDT. He says most of his recent short-term profit (e.g. ~4M on Dec 5) was made on his own accounts, since the copy account's size does not suit short-term trading, and that the copy account may be closed later, with his fan group closing too. These are his public statements; check the Binance page for any change to the copy account.

**He is just as open about trades that stopped out:** ZAMA 'I'll light the fuse' 8/22 then −16% (−4.7k); ZEC 10/2 (−220k); ETH 10/29 (−98k); NVDA 11/16 (−45k); ZEC short 11/22 (−17k). On NEIRO (8/21) he noted 'I only opened 0.25x and you all rushed in', and adjusted how he shares positions afterwards.

**Verdict:** he combines technicals, events/macro, positioning and sentiment. His posts mainly share the thinking behind positions he already holds, have only a brief effect on price, and are not trade signals. His real edge is sizing up, pressing winners and holding on when a big move comes. The short-lived impact of 1,000 copiers filling alongside him is a natural footprint of large-scale copy trading, which he has discussed openly. Everything here is statistical observation from public data, for research and discussion only.


## 9. Full period, risk and costs

- **Full period (Binance daily, 2026-06-03 → 2026-12-10):** 2,914,308 U in total; 1,439,767 U (49%) came before 2026-07-31, a period with no per-trade detail. The ETH short is 32% of the full period and 66% of the per-trade window; without it the full period is still 1,972,329 U.
- **By month:** Jun +221k / Jul +1,251k / Aug +249k / Sep +239k / Oct +257k / Nov +638k / Dec +59k. Full-period max drawdown -630,450 U (2026-10-30 → 2026-11-04).
- **Risk (per trade):** max drawdown -595,379 U; longest losing streak 6, winning streak 12; payoff 1.007, profit factor 1.78; median hold winners 17.9h / losers 12.3h; after losses over 50k U the next trade's notional is a median 99% of the losing one (9 cases). Annualised Sharpe estimated from Binance's daily ROI: full period 3.66, pre-Jul 31 6.24, post 2.07 (Binance shows 2.51).
- **By asset class:** Crypto 73 trades, win 63%, +1,702,451 U; US stock perps 40 trades, win 68%, -259,560 U; Commodities 6 trades, win 50%, -18,638 U.
- **Costs:** for the 19 positions covered by fills, gross 169,160 U, fees -16,184 U, funding etc. -795 U, effective fee rate 2.1 bp; estimated fees across all positions ≈ 79,228 U (≈5.6% of net).
- **Open positions (inferred):** NVDAUSDT long ≈ 3.85M U, avg ≈ 132.75, since 2026-12-08 22:37. Inferred from orders, not official.
- **Copier data:** 11 day(s) of snapshots so far; changes will be analysed after 14 days.

## 10. Relevant quotes from his X account (@thankUcrypto, Chinese originals)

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
*Limitations: only 119 positions after Jul 31 have per-trade detail (earlier months only have Binance's daily curve), so the sample is small. The entry reference price is approximated by the open of the 1-minute candle containing the first fill. Post-entry 1m/5m performance may be amplified by his own and his copiers' market impact. X post labels are hand-made and partly subjective. Every conclusion is inference, for research only, not investment advice.*
