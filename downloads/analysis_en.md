# 熬鹰资本 (Binance lead portfolio 5075281354358777856): strategy deep dive

> Generated 2027-01-02 22:08 (Singapore time, UTC+8). Sources: Binance copy-trading public endpoints (unofficial, may change), Binance USDⓈ-M public klines, and the trader's own public posts on X (@thankUcrypto). **Everything about which indicators he uses is statistical inference from his fills, not a strategy he has published. Not investment advice.**

> **TL;DR:** Event-driven, unafraid to short, quick to press winners: 熬鹰's 127 live trades (Jul 31–Dec 31) netted 1.34M USDT, with a 69% win rate on shorts and one big ETH short capturing 70% of the profit (about 31% of the ~3.01M full-period total since Jun 3). His core skill: sizing up and holding on when a big move comes. (68% of his 186 adds were made while in profit; median hold 15.80h, shorts 23.61h)

## 1. Key findings

1. **He is not a pure indicator trader. He trades events and narratives, then uses charts to confirm.** In his own words on X: "I don't trust candles alone, but I use them to judge market structure and fuzzy sentiment" and "I'm chasing a specific pattern over a period, maybe what different assets have in common, maybe an event, maybe a structure." The data agrees: his entries cluster at volume bursts and breakouts, which is what news shocks look like. They do not cluster at slow signals such as moving-average crosses.
2. **The entry trigger is minute-level (1m/5m), but positions are held for hours to days.** Indicator states at entry differ most from a random baseline on 1m and 5m (mean |z| 1m=4.419, 5m=3.84, against 1h=2.314, 4h=1.663, 1d=1.364). Median hold is 15.8h; he says his average is 23h.
3. **The most likely entry pattern: the 1h/4h chart reaches an extreme, then he enters when a 1m/5m volume breakout fires in the direction of his trade.** 39.5% of entries came with 1h/4h at an extreme against the trade (RSI overbought/oversold, outside the opposite Bollinger band, or a break of the opposite 20-bar extreme). The random baseline is 24.1%. Those trades won 77.6% of the time and made about 2,038,561 USDT of the 1,339,352 USDT total.
4. **He does not follow the higher-timeframe trend.** Entries with 4h moving averages and the daily MA120 aligned with the trade are slightly *less* common than at random (lift ≈ 0.9). He mentions the daily MA120 on X, but as context for market structure, not as an entry signal.
5. **His shorts are far stronger than his longs.** Shorts: 55 trades, 69.1% win rate, 1,069,243 USDT. Longs: 72 trades, 59.7% win rate, 270,109 USDT. **Profit is very concentrated.** The single best trade (ETH short, Nov 5) is 70.3% of total PnL. Without the top 3 trades, the rest add up to only -297,066 USDT.
6. **Stops are discretionary, with no fixed percentage.** On losing trades the median adverse price move is -1.588%, but the worst 10% lose more than -6.543%. Almost every close is a MARKET order, and no conditional stop orders appear. He has posted about cutting losers by hand (e.g. MU stopped at 805, ETH stopped before an 8% squeeze).
7. **He sizes very large.** Median notional is 772,978 USDT, the 90th percentile is 4,674,356, and the largest single position is above 14M USDT. The lead account's current margin is about 2,103,920 USDT, so the effective leverage on big trades is often 10–30x. His own profile says: "ultra-high leverage, not recommended to copy".

## 2. Data coverage

| Dataset | Rows | Range | Note |
|---|---|---|---|
| Closed positions | 127 | 2026-07-31 → 2026-12-31 | All the endpoint returns. Binance's 180D stats count 167 positions. Per Binance's daily curve, about 1.47M USDT (49% of the cumulative total) was earned before 2026-07-31, with no per-trade detail |
| Orders | 2412 | 2026-10-01 → 2026-12-31 | Endpoint keeps about 60 days |
| Fills | 53461 | 2026-11-21 → 2026-12-31 | Endpoint reports 72,496 but hard-caps at 6,000 (about the last 7 days); time filters are ignored; accumulated nightly |
| Transfers | 19 | 2026-06-03 → 2026-12-19 | complete |
| Daily ROI/PnL | 214×2 | 2026-06-03 → 2027-01-02 | complete; the AUM/MDD daily endpoints actually return PnL and are not used |
| X posts | 1114 | 2026-06-01 → 2027-01-02 | full-archive search: every original post and reply (edited re-posts deduplicated); 416 hand-labelled |
| Klines | 25 symbols × 1m/5m/15m/1h/4h/1d | covers every entry and exit | 1m only for the window 16h before to 8h after each timestamp |

**Not obtainable:** current open positions (he hides them from non-copiers); position detail before Jul 31; his 9 closed older lead portfolios (no public endpoint lists their IDs, and every guessed path returned 404); fills beyond the 6,000 cap. The third-party site trade-replayer.com has 55 position segments from Sep 2 to Nov 18, mostly paywalled. I did not use its data, only checked public conclusions against it (e.g. the ETH short of about +942k USDT).

## 3. Overall performance

| Window | ROI | PnL USDT | Max DD | Win rate | Positions | Copier PnL USDT |
|---|---|---|---|---|---|---|
| 7D | 38.1% | 576,553 | 31.1% | 40.0% | 5 | 727,079 |
| 30D | 17.4% | 309,911 | 72.8% | 52.9% | 17 | 394,604 |
| 90D | 169.5% | 1,314,663 | 72.8% | 68.9% | 61 | 7,124,030 |
| 180D | 714.3% | 2,641,040 | 54.0% | 65.3% | 167 | 10,407,542 |

Binance's 180D ROI of 714% is inflated by the tiny starting balance (10k USDT on Jun 3, plus a 20k deposit the same day) and the large deposits and withdrawals that followed. Absolute PnL is more meaningful.

### By side

| Side | N | Win rate | PnL | Avg win | Avg loss | Profit factor | Median hold h |
|---|---|---|---|---|---|---|---|
| All | 127 | 63.8% | 1,339,352 | 52,752 | -63,773 | 1.457 | 15.8 |
| Long | 72 | 59.7% | 270,109 | 34,965 | -42,531 | 1.219 | 10.54 |
| Short | 55 | 69.1% | 1,069,243 | 72,879 | -100,009 | 1.629 | 23.61 |

### By symbol (top 12)

| Symbol | N | Win rate | PnL | Median hold h |
|---|---|---|---|---|
| BTCUSDT | 27 | 74.1% | 785,532 | 11.67 |
| ETHUSDT | 22 | 63.6% | 1,625,061 | 20.78 |
| SKHYNIXUSDT | 14 | 71.4% | -5,147 | 7.15 |
| SNDKUSDT | 11 | 72.7% | 214,276 | 6.66 |
| ZECUSDT | 11 | 54.5% | 82,819 | 23.74 |
| NVDAUSDT | 6 | 66.7% | -220,188 | 42.15 |
| MUUSDT | 5 | 40.0% | -371,201 | 5.23 |
| HYPEUSDT | 4 | 75.0% | 68,332 | 45.18 |
| XAUUSDT | 3 | 33.3% | -37,768 | 18.14 |
| CLUSDT | 3 | 66.7% | 19,130 | 21.22 |
| ANTUSDT | 3 | 0.0% | -988,795 | 93.34 |
| ASTERUSDT | 2 | 0.0% | -2,287 | 5.39 |

By asset class: crypto 78 trades, 2,725,364 USDT; US/KR stock perps 43 trades, -1,367,375 USDT (62.8% win rate, but one MU long lost 294k); commodities 6 trades, -18,638 USDT.

### Biggest winners and losers

Top winners:

- 2026-11-05 03:03 ETH Short 941,979 USDT (held 24.2h, price move +6.68%)
- 2026-12-27 18:10 BTC Short 430,261 USDT (held 66.9h, price move +2.93%)
- 2026-12-24 00:37 ETH Long 264,178 USDT (held 25.3h, price move +4.25%)
- 2026-10-30 05:00 ETH Short 251,568 USDT (held 5.3h, price move +2.70%)
- 2026-10-09 00:10 ZEC Long 193,650 USDT (held 25.1h, price move +6.56%)

Top losers:

- 2026-12-11 22:37 ANT Short -740,550 USDT (held 172.0h, price move -25.42%)
- 2026-10-30 16:26 ETH Short -301,830 USDT (held 117.4h, price move -2.46%)
- 2026-11-04 13:53 MU Long -293,550 USDT (held 13.2h, price move -5.71%)
- 2026-12-08 22:37 NVDA Long -274,687 USDT (held 59.2h, price move -6.99%)
- 2026-10-02 12:27 ZEC Long -220,189 USDT (held 82.7h, price move -5.10%)

## 4. Trading behaviour

### Holding time

Holding-time quantiles: 10% 1.14h, 25% 4.8h, median 15.8h, 75% 30.61h, 90% 66.99h. **This is not scalping.** Trades under 1h are rare and lose money overall; the profit comes from 4–12h and 1–3 day holds.

| Hold | N | Win rate | PnL |
|---|---|---|---|
| <15m | 1 | 0.0% | -497 |
| 15m-1h | 10 | 30.0% | -45,606 |
| 1-4h | 18 | 61.1% | 19,666 |
| 4-12h | 26 | 76.9% | 456,121 |
| 12-24h | 28 | 64.3% | -9,882 |
| 1-3d | 32 | 75.0% | 1,918,321 |
| 3-7d | 10 | 40.0% | -326,952 |
| >7d | 2 | 50.0% | -671,819 |

### Entry time

The busiest UTC entry hours are 14:00 (14), 3:00 (10), 13:00 (10), 19:00 (10), 1:00 (8). 13–14 UTC is the US data-release (8:30 ET) and pre-market/open window, and 19 UTC is the FOMC slot (14:00 ET), which fits event-driven trading. Wednesday and Friday have the most entries. He also trades on weekends; he has posted "weekend crashes are buyable". Entry sessions for US/KR stock perps: {'US after-hours': 1, 'US pre-market': 7, 'KRX session (09:00-15:30 KST)': 8, 'asia/overnight': 8, 'US open 0-30min': 4, 'US cash session': 13, 'weekend': 2}.

### Leverage and size

Leverage settings: {'1.0': 5, '2.0': 31, '3.0': 18, '4.0': 7, '5.0': 28, '6.0': 3, '10.0': 29, '15.0': 4, '20.0': 2} (all cross margin). The setting is not the real risk. Median notional is 772,978 USDT, and from October single positions are often 4M–14M USDT. Size grows with account profit (August median 280k, October median 4.2M). He has posted that copy-trading risk controls limited him to 2x on one trade (Nov 9).

### Scaling in and out

Among the 60 positions with order detail (October onward), open orders per position: {'2': 14, '9': 1, '3': 9, '7': 3, '10': 2, '5': 8, '4': 8, '1': 8, '8': 4, '17': 1, '6': 2}; close orders per position: {'1': 24, '5': 8, '4': 2, '2': 12, '12': 1, '7': 2, '3': 7, '1983': 1, '16': 1, '6': 1, '9': 1}. Of 186 add-on orders, 68.3% came after price had already moved his way (median +0.203%). **He pyramids into winners rather than averaging down**, which matches his "never martingale" claim. Order types: opens MARKET 179 / LIMIT 72; closes MARKET 170 / LIMIT 1991. Mostly market orders.

Fills (about the last week): 53461 fills group into 118 bursts with a median of 203.5 fills each, mostly within one second. That means **one large market order sweeping the book**, not time-sliced execution. (On Nov 28 he mentioned using a "bot shorting in time slices" on WLFI, but that was not on this lead account.) The account carries the API_KEY_TRADE tag. Fee rates are 2.5 bps on crypto and 1.25 bps on stock perps, fixed by symbol, so maker/taker share cannot be inferred.

### Stops and exits

Adverse price move on losers: 10% -6.543%, 25% -3.216%, median -1.588%, 75% -0.56%. Favourable move on winners: median 2.645%, 75% 4.485%, 90% 7.481%. Winners' maximum adverse excursion (MAE) has a median of -0.902% and a 10th percentile of -4.491%, so he sits through 2–5% heat. Winners capture a median 0.56 of their maximum favourable move. Take-profits often sit at round numbers (he posted "TP placed at 150"). In short: **no fixed stop percentage; he exits when the thesis breaks.** Losers are held shorter than winners (median 12.7h against 18.1h), so overall he cuts losers and lets winners run. But 3–7 day holds won only 29% and lost 385k in total (ETH short −302k, ZEC long −220k), so he sometimes holds a loser too long.

## 5. Minute or hourly charts? Reverse-engineering the indicators (inference)

**Method:** for each of the 107 entries, take the last closed candle before entry on 1m/5m/15m/1h/4h/1d. Compute EMA9/21/50/200, MA120, RSI14, MACD(12,26,9), Bollinger(20,2), daily VWAP, ATR14, the Donchian 20-bar high/low, volume against its 20-bar average, and the prior 24-bar return, all aligned to trade direction (bullish conditions for longs, mirrored bearish conditions for shorts). Baseline: about 6,000 random timestamps in the same symbols and period, scored the same way. The z-score shows how much more often a condition appears at entries than at random (|z| ≥ 3 counts as strong). Caveats: several positions can come from one event, so samples are not fully independent; about 120 tests were run, so treat |z| < 3 with caution.

### Signal strength by timeframe

| Timeframe | Mean abs(z) | Conditions with abs(z)≥2 | Tests |
|---|---|---|---|
| 1m | 4.419 | 15 | 20 |
| 5m | 3.84 | 14 | 20 |
| 15m | 2.532 | 9 | 20 |
| 1h | 2.314 | 8 | 20 |
| 4h | 1.663 | 7 | 20 |
| 1d | 1.364 | 5 | 19 |

Entries look most unusual on 1m and 5m, and closer to random the higher the timeframe. **He times orders from the minute-level tape and candles.** 15m and 1h carry moderate signal; on 4h and 1d the signal shows up mainly in the against-the-trade-extreme conditions.

### Conditions well above baseline (z ≥ 3)

| TF | Condition | At entry | Baseline | Lift | z | Win rate when true |
|---|---|---|---|---|---|---|
| 1m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 25.2% | 5.0% | 5.053 | 10.46 | 53.1% |
| 1m | Close beyond Bollinger band in trade direction | 22.1% | 4.9% | 4.468 | 8.9 | 53.6% |
| 5m | Close beyond Bollinger band in trade direction | 22.8% | 5.2% | 4.361 | 8.9 | 55.2% |
| 5m | Breakout of prior 20-bar high/low in trade direction | 33.1% | 10.0% | 3.325 | 8.71 | 61.9% |
| 5m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 17.3% | 4.2% | 4.177 | 7.45 | 59.1% |
| 5m | Bar range > 1.5x ATR | 35.4% | 13.2% | 2.695 | 7.43 | 57.8% |
| 1h | Volume > 2x 20-bar average | 33.9% | 12.3% | 2.753 | 7.4 | 58.1% |
| 1m | Breakout of prior 20-bar high/low in trade direction | 29.9% | 10.2% | 2.927 | 7.33 | 55.3% |
| 15m | Volume > 2x 20-bar average | 29.9% | 10.6% | 2.811 | 7.04 | 60.5% |
| 15m | Close beyond Bollinger band in trade direction | 19.7% | 5.5% | 3.563 | 6.98 | 68.0% |
| 1h | Bar range > 1.5x ATR | 34.6% | 15.2% | 2.272 | 6.08 | 56.8% |
| 5m | Volume > 2x 20-bar average | 26.0% | 10.0% | 2.605 | 6.02 | 60.6% |
| 1m | RSI on trade side of 50 | 76.4% | 49.7% | 1.537 | 6.01 | 64.9% |
| 15m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 15.8% | 4.9% | 3.235 | 5.7 | 70.0% |

### Conditions well below baseline

| TF | Condition | At entry | Baseline | z |
|---|---|---|---|---|
| 1m | Prior 24-bar return against trade direction (contrarian) | 29.1% | 50.2% | -4.75 |
| 5m | Prior 24-bar return against trade direction (contrarian) | 31.5% | 49.0% | -3.96 |
| 1m | Entry in favourable quartile of last-24-bar range (long near low / short near high) | 11.8% | 25.6% | -3.55 |
| 1d | Price on trade side of EMA200 | 37.1% | 49.8% | -2.83 |

### Price path around entry (direction-aligned, median)

| Window | Before entry % | Share moving his way before | Baseline % | After entry % | Share moving his way after | Baseline % |
|---|---|---|---|---|---|---|
| 5m | 0.145 | 72.4% | 0.0 | 0.312 | 78.7% | 0.0 |
| 15m | 0.24 | 71.7% | 0.0 | 0.259 | 74.8% | 0.0 |
| 1h | 0.551 | 72.4% | 0.0 | 0.279 | 64.6% | 0.002 |
| 4h | 0.459 | 63.0% | -0.014 | 0.378 | 59.8% | -0.006 |
| 12h | 0.272 | 52.0% | -0.018 | 0.638 | 57.5% | 0.009 |
| 24h | 0.486 | 54.3% | -0.032 | 0.852 | 61.4% | -0.009 |
| 72h | -0.02 | 49.6% | -0.217 | 0.321 | 51.6% | -0.112 |

Reading: in the 5 minutes to 1 hour before entry, price had already moved his way (72% of entries, median about +0.55% over 1h). **He waits for the move to start and then chases it**; he does not pre-position. He says so himself: "chased only after a 2%+ bounce", "chased a bit at the launch". In the 5 minutes after entry, 78% of trades kept moving his way. Part of that is likely market impact from his own orders and from copy capital (1,000 copiers, about 7.6M USDT, plus many third-party signal mirrors). As he notes himself, "my opens and closes only move the minute-level chart", so this number is not all skill.

### Composite hypothesis tests

| Hypothesis | Definition | At entry | Baseline | Lift | z | Win rate when true | PnL when true |
|---|---|---|---|---|---|---|---|
| lowtf_momentum_breakout | 1m/5m momentum breakout (BB band, 20-bar high/low, RSI extreme) in trade direction | 54.0% | 22.5% | 2.4 | 8.39 | 62.7% | 1,416,613 |
| volume_burst | Volume >2x on 5m, 15m or 1h | 57.3% | 31.4% | 1.82 | 6.21 | 59.2% | 333,997 |
| htf_exhaustion_plus_lowtf_trigger | HTF exhaustion against + LTF momentum trigger together | 16.1% | 4.6% | 3.49 | 6.11 | 80.0% | 1,450,382 |
| htf_exhaustion_fade | 1h/4h at an extreme against the trade (RSI, Bollinger, 20-bar extreme) | 39.5% | 24.1% | 1.64 | 4.03 | 77.6% | 2,038,561 |
| macd_cross_15m_1h | MACD cross within 3 bars on 15m or 1h | 29.8% | 22.5% | 1.33 | 1.96 | 54.1% | -161,321 |
| ema_cross_15m_1h | EMA9/21 cross within 3 bars on 15m or 1h | 16.1% | 12.3% | 1.31 | 1.29 | 70.0% | 218,286 |
| htf_trend_aligned | 4h EMA9/21 + EMA50 aligned and daily MA120 aligned (trend following) | 24.2% | 27.8% | 0.87 | -0.91 | 63.3% | 362,647 |
| daily_ma120_side | Price on trade side of daily MA120 | 37.1% | 44.4% | 0.84 | -1.63 | 63.0% | 879,235 |

## 6. Ranked strategy hypotheses (inference, by confidence)

1. **Event and narrative-driven direction calls (confidence: high).** Evidence: many posts tie trades to events ("based on the Jensen Huang event chain", the exchange hack, MSTR's MSCI exclusion, "saw it, shorted MU immediately"). Entries cluster in the US data and FOMC windows. Volume spikes (>2x average) on 5m/15m/1h are 2.5–2.8x more common at entry than at random. Indicators play a supporting role.
2. **A minute-level momentum breakout as the entry trigger (confidence: medium-high).** Evidence: on 1m/5m, a close beyond the Bollinger band in his direction, a break of the prior 20-bar high/low, RSI at an extreme in his direction (>70 long / <30 short) and a bar range above 1.5x ATR appear 2.7–5x more often than baseline (z 6–9), and price had already moved his way in the 15–60 minutes before entry. **He follows a volume burst; he does not buy RSI-oversold dips** on the low timeframe.
3. **A 1h/4h extreme against the trade plus a low-timeframe trigger in the trade's direction (confidence: medium).** Evidence: 1h RSI at an extreme against the trade, 4h outside the opposite Bollinger band and a 4h/1h break of the opposite 20-bar extreme each show up 2–3x more than baseline (z 3.5–5). These trades win about 79% of the time and produce most of the profit. In other words, he looks for reversals or a second test after a big 4h move and uses the minute-level ignition as confirmation. This matches his posts about a "second test after a violent bounce… daily pin bar" and "weekend crashes are buyable".
4. **Pyramiding into winners, with some resting limit orders (confidence: medium-high; order data supports it directly).** 72% of add-ons come when he is already in profit. About 23% of opening orders are limits, mostly long bids placed in a dip zone (e.g. "68000–66000 is the dip zone, first tranche filled").
5. **Moving-average crosses, MACD crosses or the daily MA120 as entry signals (confidence: low).** EMA9/21 and MACD crosses on 15m/1h are only slightly above baseline (z 1.3–2.8), and trades taken with a MACD cross actually win less often. Being on the trade side of the daily MA120 is *below* baseline. He watches MA120 for regime ("who is still long after BTC lost the daily MA120?") but does not trade on it.
6. **A mechanical system with fixed stops or fixed R:R (confidence: low).** Loss sizes are widely spread, there are no conditional stop orders, and every exit is a market order. Risk is managed by discretion.

**One-line profile:** find extremes and catalysts on the higher timeframe, chase the volume ignition on the lower timeframe, pyramid into winners, bet big and concentrated, stop out by judgement, and ride 1–3 day swings. Results depend heavily on a few large shorts.

## 7. Extra analysis

**What a copier might have got (rough simulation):** the lead balance at each entry is back-filled from the current margin balance, each closed position is converted to a % of that balance, and the results are compounded in order. Gross ≈ 2.818×. After ~5 bp slippage per side and a 10% profit share on winners ≈ 1.465× (2026-08-05 to 2026-12-31), with a max drawdown of about 74.0%, close to Binance's reported 90D max drawdown of 48.8%. The worst single trade is ≈ −28% of balance (MU long, Nov 4). Illustration only: funding, unrealized PnL, overlapping positions and copy latency are ignored, and a copier's result depends heavily on when they joined. Binance reports 11,158,538 USDT total copier PnL.

**Entries vs his X posts:** of all 127 entries, 66.9% have a post within ±2h, against 36.3% for random times. 62.4% of those posts came *after* the entry (median gap ≈ 17.7 min). Posts near entries are mostly **commentary on positions he already holds**: useful for understanding his reasoning, not as trade signals. He posts about 5 times a day, so the random baseline is already high.

**MAE/MFE fix:** positions whose whole hold is covered by 1-minute candles (90 of 127) now use 1m data for max adverse/favourable excursion, which corrects inflated values on short trades (e.g. KAVA: −7.65% → −1.64%).

## 8. Posts × Trades: how he shares his trading (statistical observation)

**Data:** every original post and reply since Jun 1 (1114 posts), 416 hand-labelled as position disclosure / directional call / macro / follower-impact. 214 directional posts that name a symbol he traded give 286 post × symbol pairs, each aligned with his position at that moment.

**1. His posts mostly share the thinking behind positions he already holds; they are commentary, not trade signals (high confidence).** 84 of 286 pairs were shared while he held a same-direction position, usually once the idea had started to play out (median ≈ 6.3h after entry). His 183 views shared without a position were followed by no measurable price change.

**2. Positions he shares are usually held much longer (medium).** Median post→close 959 min; only 15.5% close within 2h; 65.0% of the hold is still ahead at post time; first reduce after a post at a median 659 min (n=35). He mostly shares positions he intends to hold.

**3. A small 15–30 min continuation after in-position posts that fades by 1–4h (medium-low).** +15m +0.22% vs +0.01% (z 3.05), +30m +0.26% vs +0.01% (z 2.97), +1h -0.13% vs +0.01% (z -1.18), +4h -0.17% vs +0.07% (z -1.03). Against a momentum-matched baseline (random times that also had a prior-1h move the same way): +15m +0.21% vs +0.01% (z 2.54), +30m +0.27% vs -0.00% (z 2.32), +1h +0.19% vs -0.03% (z 1.51). Calls with no position: +15m +0.06% vs +0.01% (z 1.42), no effect. Taker buy/sell share after posts does not change significantly.

**4. Scale has a footprint: 1,000 copiers fill alongside him, most visibly on tokenised US stocks outside US hours (medium-high).** Opens: +1m +0.08% vs +0.00% (z 8.47). TradFi tokens off-hours: opens +1m +0.12% vs +0.01% (z 5.27) but +1h -0.37% vs -0.10% (z -1.57); closes +15m -0.35% vs +0.07% (z -7.18), i.e. the brief impact of copiers closing alongside him fades. No such effect in regular US hours (opens +1m -0.03% vs -0.00% (z -1.6)). This is the natural footprint of large-scale copy trading in thin books; he has discussed it openly and adjusted how he shares positions (see quotes).

**5. He enters with momentum and exits with discipline on pullbacks (medium-high).** In the 5 min before opens, price already moved his way +0.41% vs +0.01% (z 18.76); before closes, price moved in the closing direction (against his position) +0.04% vs -0.01% (z 6.86). Positions with an in-hold post: last hour before exit median -1.29%, next hour after close +0.36% still his way, reversal only 22.9% (vs 41.8% without a post).

**6. The trades he chooses to share tend to be the big swings he holds with conviction (high).** 48 positions with an in-hold post: win 79.2%, 1,804,578 USDT, median hold 24.5h. 79 without: win 54.4%, -465,226 USDT. He tends to share once an idea is confirmed and he plans to hold; that reflects his skill at catching and holding big swings.

**7. Macro events: he trades them, but they are not his edge (low, small samples).** 35 trades opened within 24h of an event: win 54.3%, -1,330,829 USDT; the other 92: win 67.4%, 2,670,181 USDT. CPI 9 trades, win 77.8% (-15,913); NFP 14, win 35.7% (-450,600); FOMC 4 (-407,376). 79 macro posts.

**8. Copier scale:** 1000/1000 copiers (full), 2099 ever, 118317 mock copiers, copy AUM ≈ 5,357,352 USDT = 2.5× his 2,103,920 margin. Binance's AUM chart endpoint actually returns PnL, so 'do posts bring in copier money?' cannot be tested yet; the nightly job now logs a daily snapshot.

**9. Dec 6–7 update (from his own posts):** after the weekend sell-off he bought the BTC dip near 44k and posted his staged take-profit levels (47.5k–51.9k) plus his reasoning for a ~48,700 target (the BlackRock spot ETF's Friday close). On the copy account, the ETH and BTC longs from that window closed at +82.6k and +95.8k USDT. He says most of his recent short-term profit (e.g. ~4M on Dec 5) was made on his own accounts, since the copy account's size does not suit short-term trading, and that the copy account may be closed later, with his fan group closing too. These are his public statements; check the Binance page for any change to the copy account.

**He is just as open about trades that stopped out:** ZAMA 'I'll light the fuse' 8/22 then −16% (−4.7k); ZEC 10/2 (−220k); ETH 10/29 (−98k); NVDA 11/16 (−45k); ZEC short 11/22 (−17k). On NEIRO (8/21) he noted 'I only opened 0.25x and you all rushed in', and adjusted how he shares positions afterwards.

**Verdict:** he combines technicals, events/macro, positioning and sentiment. His posts mainly share the thinking behind positions he already holds, have only a brief effect on price, and are not trade signals. His real edge is sizing up, pressing winners and holding on when a big move comes. The short-lived impact of 1,000 copiers filling alongside him is a natural footprint of large-scale copy trading, which he has discussed openly. Everything here is statistical observation from public data, for research and discussion only.


## 9. Full period, risk and costs

- **Full period (Binance daily, 2026-06-03 → 2027-01-02):** 3,007,912 U in total; 1,439,767 U (48%) came before 2026-07-31, a period with no per-trade detail. The ETH short is 31% of the full period and 70% of the per-trade window; without it the full period is still 2,065,933 U.
- **By month:** Jun +221k / Jul +1,251k / Aug +249k / Sep +239k / Oct +257k / Nov +638k / Dec -528k / Jan +681k. Full-period max drawdown -1,539,989 U (2026-12-09 → 2026-12-19).
- **Risk (per trade):** max drawdown -1,043,380 U; longest losing streak 6, winning streak 12; payoff 0.827, profit factor 1.457; median hold winners 18.1h / losers 12.7h; after losses over 50k U the next trade's notional is a median 99% of the losing one (11 cases). Annualised Sharpe estimated from Binance's daily ROI: full period 3.48, pre-Jul 31 6.24, post 1.84 (Binance shows 1.92).
- **By asset class:** Crypto 78 trades, win 65%, +2,725,364 U; US stock perps 43 trades, win 63%, -1,367,375 U; Commodities 6 trades, win 50%, -18,638 U.
- **Costs:** for the 27 positions covered by fills, gross 113,068 U, fees -37,844 U, funding etc. -7,945 U, effective fee rate 2.0 bp; estimated fees across all positions ≈ 98,030 U (≈7.3% of net).
- **Open positions (inferred):** BTCUSDT short ≈ 8.92M U, avg ≈ 48385.85, since 2026-12-31 04:18; ETHUSDT short ≈ 5.22M U, avg ≈ 1565.81, since 2026-12-31 04:20. Inferred from orders, not official.
- **Copier data:** 34 day(s) of snapshots so far; changes will be analysed after 14 days.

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
*Limitations: only 127 positions after Jul 31 have per-trade detail (earlier months only have Binance's daily curve), so the sample is small. The entry reference price is approximated by the open of the 1-minute candle containing the first fill. Post-entry 1m/5m performance may be amplified by his own and his copiers' market impact. X post labels are hand-made and partly subjective. Every conclusion is inference, for research only, not investment advice.*
