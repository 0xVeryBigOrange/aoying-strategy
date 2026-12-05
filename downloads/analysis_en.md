# 熬鹰资本 (Binance lead portfolio 5075281354358777856): strategy deep dive

> Generated 2026-12-05 22:29 (Singapore time, UTC+8). Sources: Binance copy-trading public endpoints (unofficial, may change), Binance USDⓈ-M public klines, and the trader's own public posts on X (@thankUcrypto). **Everything about which indicators he uses is statistical inference from his fills, not a strategy he has published. Not investment advice.**

> **TL;DR:** Event-driven, unafraid to short, quick to press winners: 熬鹰's 113 live trades (Jul 31–Dec 5) netted 1.31M USDT, with a 72% win rate on shorts and one big ETH short capturing 72% of the profit (about 36% of the ~2.64M full-period total since Jun 3). His core skill: sizing up and holding on when a big move comes. (73% of his 140 adds were made while in profit; median hold 14.55h, shorts 23.54h)

## 1. Key findings

1. **He is not a pure indicator trader. He trades events and narratives, then uses charts to confirm.** In his own words on X: "I don't trust candles alone, but I use them to judge market structure and fuzzy sentiment" and "I'm chasing a specific pattern over a period, maybe what different assets have in common, maybe an event, maybe a structure." The data agrees: his entries cluster at volume bursts and breakouts, which is what news shocks look like. They do not cluster at slow signals such as moving-average crosses.
2. **The entry trigger is minute-level (1m/5m), but positions are held for hours to days.** Indicator states at entry differ most from a random baseline on 1m and 5m (mean |z| 1m=3.893, 5m=3.926, against 1h=2.208, 4h=1.316, 1d=1.137). Median hold is 14.55h; he says his average is 23h.
3. **The most likely entry pattern: the 1h/4h chart reaches an extreme, then he enters when a 1m/5m volume breakout fires in the direction of his trade.** 37.2% of entries came with 1h/4h at an extreme against the trade (RSI overbought/oversold, outside the opposite Bollinger band, or a break of the opposite 20-bar extreme). The random baseline is 23.5%. Those trades won 76.2% of the time and made about 1,236,649 USDT of the 1,307,524 USDT total.
4. **He does not follow the higher-timeframe trend.** Entries with 4h moving averages and the daily MA120 aligned with the trade are slightly *less* common than at random (lift ≈ 0.9). He mentions the daily MA120 on X, but as context for market structure, not as an entry signal.
5. **His shorts are far stronger than his longs.** Shorts: 47 trades, 72.3% win rate, 1,313,959 USDT. Longs: 66 trades, 57.6% win rate, -6,435 USDT. **Profit is very concentrated.** The single best trade (ETH short, Nov 5) is 72.0% of total PnL. Without the top 3 trades, the rest add up to only -79,673 USDT.
6. **Stops are discretionary, with no fixed percentage.** On losing trades the median adverse price move is -1.513%, but the worst 10% lose more than -5.099%. Almost every close is a MARKET order, and no conditional stop orders appear. He has posted about cutting losers by hand (e.g. MU stopped at 805, ETH stopped before an 8% squeeze).
7. **He sizes very large.** Median notional is 666,505 USDT, the 90th percentile is 3,738,548, and the largest single position is above 14M USDT. The lead account's current margin is about 1,022,858 USDT, so the effective leverage on big trades is often 10–30x. His own profile says: "ultra-high leverage, not recommended to copy".

## 2. Data coverage

| Dataset | Rows | Range | Note |
|---|---|---|---|
| Closed positions | 113 | 2026-07-31 → 2026-12-05 | All the endpoint returns. Binance's 180D stats count 186 positions. Per Binance's daily curve, about 1.47M USDT (56% of the cumulative total) was earned before 2026-07-31, with no per-trade detail |
| Orders | 2296 | 2026-10-01 → 2026-12-05 | Endpoint keeps about 60 days |
| Fills | 17746 | 2026-11-21 → 2026-12-05 | Endpoint reports 63,319 but hard-caps at 6,000 (about the last 7 days); time filters are ignored; accumulated nightly |
| Transfers | 18 | 2026-06-03 → 2026-12-05 | complete |
| Daily ROI/PnL | 186×2 | 2026-06-03 → 2026-12-05 | complete; the AUM/MDD daily endpoints actually return PnL and are not used |
| X posts | 1023 | 2026-06-01 → 2026-12-05 | full-archive search: every original post and reply (edited re-posts deduplicated); 361 hand-labelled |
| Klines | 24 symbols × 1m/5m/15m/1h/4h/1d | covers every entry and exit | 1m only for the window 16h before to 8h after each timestamp |

**Not obtainable:** current open positions (he hides them from non-copiers); position detail before Jul 31; his 9 closed older lead portfolios (no public endpoint lists their IDs, and every guessed path returned 404); fills beyond the 6,000 cap. The third-party site trade-replayer.com has 55 position segments from Sep 2 to Nov 18, mostly paywalled. I did not use its data, only checked public conclusions against it (e.g. the ETH short of about +942k USDT).

## 3. Overall performance

| Window | ROI | PnL USDT | Max DD | Win rate | Positions | Copier PnL USDT |
|---|---|---|---|---|---|---|
| 7D | -45.7% | -270,828 | 47.8% | 42.9% | 7 | -2,270,749 |
| 30D | 0.4% | 1,599 | 44.9% | 72.7% | 33 | 3,103,754 |
| 90D | 129.8% | 932,498 | 48.8% | 63.9% | 72 | 4,522,011 |
| 180D | 2151.2% | 2,550,584 | 68.3% | 66.1% | 186 | 9,847,418 |

Binance's 180D ROI of 2,151% is inflated by the tiny starting balance (10k USDT on Jun 3, plus a 20k deposit the same day) and the large deposits and withdrawals that followed. Absolute PnL is more meaningful.

### By side

| Side | N | Win rate | PnL | Avg win | Avg loss | Profit factor | Median hold h |
|---|---|---|---|---|---|---|---|
| All | 113 | 63.7% | 1,307,524 | 40,965 | -40,047 | 1.796 | 14.55 |
| Long | 66 | 57.6% | -6,435 | 25,060 | -34,240 | 0.993 | 9.46 |
| Short | 47 | 72.3% | 1,313,959 | 58,740 | -52,555 | 2.923 | 23.54 |

### By symbol (top 12)

| Symbol | N | Win rate | PnL | Median hold h |
|---|---|---|---|---|
| BTCUSDT | 22 | 68.2% | 38,090 | 10.64 |
| ETHUSDT | 19 | 57.9% | 1,107,863 | 19.19 |
| SKHYNIXUSDT | 14 | 71.4% | -5,147 | 7.15 |
| SNDKUSDT | 11 | 72.7% | 214,276 | 6.66 |
| ZECUSDT | 10 | 50.0% | 24,005 | 24.4 |
| MUUSDT | 5 | 40.0% | -371,201 | 5.23 |
| NVDAUSDT | 5 | 80.0% | 54,498 | 25.06 |
| HYPEUSDT | 4 | 75.0% | 68,332 | 45.18 |
| CLUSDT | 3 | 66.7% | 19,130 | 21.22 |
| ASTERUSDT | 2 | 0.0% | -2,287 | 5.39 |
| ZAMAUSDT | 2 | 50.0% | 70,332 | 22.58 |
| XAUUSDT | 2 | 50.0% | -9,624 | 16.06 |

By asset class: crypto 69 trades, 1,401,911 USDT; US/KR stock perps 39 trades, -103,893 USDT (69.2% win rate, but one MU long lost 294k); commodities 5 trades, 9,506 USDT.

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
- 2026-11-30 11:27 SKHYNIX Short -110,160 USDT (held 23.5h, price move -10.27%)
- 2026-10-01 21:46 BTC Short -100,322 USDT (held 14.6h, price move -2.33%)

## 4. Trading behaviour

### Holding time

Holding-time quantiles: 10% 1.1h, 25% 3.95h, median 14.55h, 75% 29.44h, 90% 62.61h. **This is not scalping.** Trades under 1h are rare and lose money overall; the profit comes from 4–12h and 1–3 day holds.

| Hold | N | Win rate | PnL |
|---|---|---|---|
| <15m | 1 | 0.0% | -497 |
| 15m-1h | 10 | 30.0% | -45,606 |
| 1-4h | 18 | 61.1% | 19,666 |
| 4-12h | 22 | 77.3% | 367,732 |
| 12-24h | 25 | 60.0% | -287,524 |
| 1-3d | 28 | 78.6% | 1,526,712 |
| 3-7d | 8 | 37.5% | -341,690 |
| >7d | 1 | 100.0% | 68,731 |

### Entry time

The busiest UTC entry hours are 14:00 (11), 13:00 (10), 19:00 (9), 3:00 (8), 17:00 (8). 13–14 UTC is the US data-release (8:30 ET) and pre-market/open window, and 19 UTC is the FOMC slot (14:00 ET), which fits event-driven trading. Wednesday and Friday have the most entries. He also trades on weekends; he has posted "weekend crashes are buyable". Entry sessions for US/KR stock perps: {'US after-hours': 1, 'US pre-market': 7, 'KRX session (09:00-15:30 KST)': 8, 'asia/overnight': 8, 'US open 0-30min': 2, 'US cash session': 11, 'weekend': 2}.

### Leverage and size

Leverage settings: {'1.0': 5, '2.0': 29, '3.0': 16, '4.0': 7, '5.0': 25, '6.0': 3, '10.0': 22, '15.0': 4, '20.0': 2} (all cross margin). The setting is not the real risk. Median notional is 666,505 USDT, and from October single positions are often 4M–14M USDT. Size grows with account profit (August median 280k, October median 4.2M). He has posted that copy-trading risk controls limited him to 2x on one trade (Nov 9).

### Scaling in and out

Among the 46 positions with order detail (October onward), open orders per position: {'2': 10, '9': 1, '3': 6, '7': 2, '10': 1, '5': 6, '4': 7, '1': 8, '8': 4, '17': 1}; close orders per position: {'1': 23, '5': 5, '4': 2, '2': 8, '12': 1, '7': 2, '3': 4, '1983': 1}. Of 140 add-on orders, 72.9% came after price had already moved his way (median +0.264%). **He pyramids into winners rather than averaging down**, which matches his "never martingale" claim. Order types: opens MARKET 152 / LIMIT 46; closes MARKET 110 / LIMIT 1988. Mostly market orders.

Fills (about the last week): 17746 fills group into 65 bursts with a median of 133.0 fills each, mostly within one second. That means **one large market order sweeping the book**, not time-sliced execution. (On Nov 28 he mentioned using a "bot shorting in time slices" on WLFI, but that was not on this lead account.) The account carries the API_KEY_TRADE tag. Fee rates are 2.5 bps on crypto and 1.25 bps on stock perps, fixed by symbol, so maker/taker share cannot be inferred.

### Stops and exits

Adverse price move on losers: 10% -5.099%, 25% -2.36%, median -1.513%, 75% -0.546%. Favourable move on winners: median 2.7%, 75% 5.095%, 90% 7.778%. Winners' maximum adverse excursion (MAE) has a median of -0.812% and a 10th percentile of -4.47%, so he sits through 2–5% heat. Winners capture a median 0.561 of their maximum favourable move. Take-profits often sit at round numbers (he posted "TP placed at 150"). In short: **no fixed stop percentage; he exits when the thesis breaks.** Losers are held shorter than winners (median 12.2h against 17.9h), so overall he cuts losers and lets winners run. But 3–7 day holds won only 29% and lost 385k in total (ETH short −302k, ZEC long −220k), so he sometimes holds a loser too long.

## 5. Minute or hourly charts? Reverse-engineering the indicators (inference)

**Method:** for each of the 107 entries, take the last closed candle before entry on 1m/5m/15m/1h/4h/1d. Compute EMA9/21/50/200, MA120, RSI14, MACD(12,26,9), Bollinger(20,2), daily VWAP, ATR14, the Donchian 20-bar high/low, volume against its 20-bar average, and the prior 24-bar return, all aligned to trade direction (bullish conditions for longs, mirrored bearish conditions for shorts). Baseline: about 6,000 random timestamps in the same symbols and period, scored the same way. The z-score shows how much more often a condition appears at entries than at random (|z| ≥ 3 counts as strong). Caveats: several positions can come from one event, so samples are not fully independent; about 120 tests were run, so treat |z| < 3 with caution.

### Signal strength by timeframe

| Timeframe | Mean abs(z) | Conditions with abs(z)≥2 | Tests |
|---|---|---|---|
| 1m | 3.893 | 15 | 20 |
| 5m | 3.926 | 15 | 20 |
| 15m | 2.743 | 10 | 20 |
| 1h | 2.208 | 8 | 20 |
| 4h | 1.316 | 6 | 20 |
| 1d | 1.137 | 4 | 19 |

Entries look most unusual on 1m and 5m, and closer to random the higher the timeframe. **He times orders from the minute-level tape and candles.** 15m and 1h carry moderate signal; on 4h and 1d the signal shows up mainly in the against-the-trade-extreme conditions.

### Conditions well above baseline (z ≥ 3)

| TF | Condition | At entry | Baseline | Lift | z | Win rate when true |
|---|---|---|---|---|---|---|
| 1m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 24.8% | 5.4% | 4.578 | 9.1 | 53.6% |
| 5m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 18.6% | 3.6% | 5.101 | 8.48 | 57.1% |
| 5m | Close beyond Bollinger band in trade direction | 23.0% | 5.2% | 4.382 | 8.46 | 53.8% |
| 1m | Close beyond Bollinger band in trade direction | 22.1% | 5.3% | 4.178 | 7.99 | 52.0% |
| 5m | Breakout of prior 20-bar high/low in trade direction | 31.9% | 9.8% | 3.263 | 7.91 | 61.1% |
| 15m | Close beyond Bollinger band in trade direction | 21.2% | 5.5% | 3.85 | 7.32 | 70.8% |
| 5m | Bar range > 1.5x ATR | 34.5% | 12.4% | 2.776 | 7.11 | 61.5% |
| 1h | Volume > 2x 20-bar average | 35.4% | 13.0% | 2.733 | 7.11 | 62.5% |
| 15m | Volume > 2x 20-bar average | 30.1% | 10.6% | 2.833 | 6.72 | 67.6% |
| 15m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 17.7% | 4.8% | 3.715 | 6.46 | 70.0% |
| 5m | Volume > 2x 20-bar average | 25.7% | 9.1% | 2.82 | 6.12 | 65.5% |
| 1m | Breakout of prior 20-bar high/low in trade direction | 28.3% | 10.8% | 2.63 | 6.02 | 56.2% |
| 1h | Bar range > 1.5x ATR | 35.4% | 15.5% | 2.29 | 5.86 | 60.0% |
| 15m | Breakout of prior 20-bar high/low in trade direction | 25.7% | 9.6% | 2.677 | 5.8 | 62.1% |

### Conditions well below baseline

| TF | Condition | At entry | Baseline | z |
|---|---|---|---|---|
| 5m | Prior 24-bar return against trade direction (contrarian) | 31.0% | 51.5% | -4.36 |
| 1m | Prior 24-bar return against trade direction (contrarian) | 30.1% | 49.2% | -4.06 |
| 1d | Price on trade side of EMA200 | 35.4% | 51.3% | -3.38 |
| 1m | Entry in favourable quartile of last-24-bar range (long near low / short near high) | 12.4% | 24.6% | -3.01 |

### Price path around entry (direction-aligned, median)

| Window | Before entry % | Share moving his way before | Baseline % | After entry % | Share moving his way after | Baseline % |
|---|---|---|---|---|---|---|
| 5m | 0.145 | 72.6% | 0.0 | 0.366 | 79.6% | 0.0 |
| 15m | 0.237 | 70.8% | 0.0 | 0.27 | 76.1% | 0.0 |
| 1h | 0.551 | 72.6% | 0.0 | 0.296 | 66.4% | 0.005 |
| 4h | 0.474 | 64.6% | 0.0 | 0.522 | 61.1% | -0.007 |
| 12h | 0.293 | 54.0% | 0.0 | 0.617 | 56.6% | -0.028 |
| 24h | 0.576 | 55.8% | -0.077 | 0.698 | 58.9% | -0.031 |
| 72h | 0.675 | 53.1% | -0.374 | 0.205 | 50.9% | -0.262 |

Reading: in the 5 minutes to 1 hour before entry, price had already moved his way (72% of entries, median about +0.55% over 1h). **He waits for the move to start and then chases it**; he does not pre-position. He says so himself: "chased only after a 2%+ bounce", "chased a bit at the launch". In the 5 minutes after entry, 78% of trades kept moving his way. Part of that is likely market impact from his own orders and from copy capital (1,000 copiers, about 7.6M USDT, plus many third-party signal mirrors). As he notes himself, "my opens and closes only move the minute-level chart", so this number is not all skill.

### Composite hypothesis tests

| Hypothesis | Definition | At entry | Baseline | Lift | z | Win rate when true | PnL when true |
|---|---|---|---|---|---|---|---|
| lowtf_momentum_breakout | 1m/5m momentum breakout (BB band, 20-bar high/low, RSI extreme) in trade direction | 53.1% | 22.3% | 2.38 | 7.86 | 61.7% | 998,648 |
| volume_burst | Volume >2x on 5m, 15m or 1h | 60.2% | 32.2% | 1.87 | 6.37 | 60.3% | 578,013 |
| htf_exhaustion_plus_lowtf_trigger | HTF exhaustion against + LTF momentum trigger together | 13.3% | 4.6% | 2.91 | 4.44 | 80.0% | 816,544 |
| htf_exhaustion_fade | 1h/4h at an extreme against the trade (RSI, Bollinger, 20-bar extreme) | 37.2% | 23.5% | 1.58 | 3.43 | 76.2% | 1,236,649 |
| macd_cross_15m_1h | MACD cross within 3 bars on 15m or 1h | 31.9% | 21.5% | 1.48 | 2.67 | 55.6% | -133,177 |
| ema_cross_15m_1h | EMA9/21 cross within 3 bars on 15m or 1h | 17.7% | 12.0% | 1.48 | 1.88 | 70.0% | 218,286 |
| htf_trend_aligned | 4h EMA9/21 + EMA50 aligned and daily MA120 aligned (trend following) | 25.7% | 29.0% | 0.88 | -0.78 | 62.1% | 290,345 |
| daily_ma120_side | Price on trade side of daily MA120 | 36.3% | 43.1% | 0.84 | -1.47 | 61.0% | 135,155 |

## 6. Ranked strategy hypotheses (inference, by confidence)

1. **Event and narrative-driven direction calls (confidence: high).** Evidence: many posts tie trades to events ("based on the Jensen Huang event chain", the exchange hack, MSTR's MSCI exclusion, "saw it, shorted MU immediately"). Entries cluster in the US data and FOMC windows. Volume spikes (>2x average) on 5m/15m/1h are 2.5–2.8x more common at entry than at random. Indicators play a supporting role.
2. **A minute-level momentum breakout as the entry trigger (confidence: medium-high).** Evidence: on 1m/5m, a close beyond the Bollinger band in his direction, a break of the prior 20-bar high/low, RSI at an extreme in his direction (>70 long / <30 short) and a bar range above 1.5x ATR appear 2.7–5x more often than baseline (z 6–9), and price had already moved his way in the 15–60 minutes before entry. **He follows a volume burst; he does not buy RSI-oversold dips** on the low timeframe.
3. **A 1h/4h extreme against the trade plus a low-timeframe trigger in the trade's direction (confidence: medium).** Evidence: 1h RSI at an extreme against the trade, 4h outside the opposite Bollinger band and a 4h/1h break of the opposite 20-bar extreme each show up 2–3x more than baseline (z 3.5–5). These trades win about 79% of the time and produce most of the profit. In other words, he looks for reversals or a second test after a big 4h move and uses the minute-level ignition as confirmation. This matches his posts about a "second test after a violent bounce… daily pin bar" and "weekend crashes are buyable".
4. **Pyramiding into winners, with some resting limit orders (confidence: medium-high; order data supports it directly).** 72% of add-ons come when he is already in profit. About 23% of opening orders are limits, mostly long bids placed in a dip zone (e.g. "68000–66000 is the dip zone, first tranche filled").
5. **Moving-average crosses, MACD crosses or the daily MA120 as entry signals (confidence: low).** EMA9/21 and MACD crosses on 15m/1h are only slightly above baseline (z 1.3–2.8), and trades taken with a MACD cross actually win less often. Being on the trade side of the daily MA120 is *below* baseline. He watches MA120 for regime ("who is still long after BTC lost the daily MA120?") but does not trade on it.
6. **A mechanical system with fixed stops or fixed R:R (confidence: low).** Loss sizes are widely spread, there are no conditional stop orders, and every exit is a market order. Risk is managed by discretion.

**One-line profile:** find extremes and catalysts on the higher timeframe, chase the volume ignition on the lower timeframe, pyramid into winners, bet big and concentrated, stop out by judgement, and ride 1–3 day swings. Results depend heavily on a few large shorts.

## 7. Extra analysis

**What a copier might have got (rough simulation):** the lead balance at each entry is back-filled from the current margin balance, each closed position is converted to a % of that balance, and the results are compounded in order. Gross ≈ 943.856×. After ~5 bp slippage per side and a 10% profit share on winners ≈ 210.425× (2026-08-19 to 2026-12-05), with a max drawdown of about 64.4%, close to Binance's reported 90D max drawdown of 48.8%. The worst single trade is ≈ −28% of balance (MU long, Nov 4). Illustration only: funding, unrealized PnL, overlapping positions and copy latency are ignored, and a copier's result depends heavily on when they joined. Binance reports 10,391,898 USDT total copier PnL.

**Entries vs his X posts:** of all 113 entries, 71.7% have a post within ±2h, against 39.1% for random times. 61.7% of those posts came *after* the entry (median gap ≈ 17.7 min). Posts near entries are mostly **commentary on positions he already holds**: useful for understanding his reasoning, not as trade signals. He posts about 5 times a day, so the random baseline is already high.

**MAE/MFE fix:** positions whose whole hold is covered by 1-minute candles (82 of 113) now use 1m data for max adverse/favourable excursion, which corrects inflated values on short trades (e.g. KAVA: −7.65% → −1.64%).

## 8. Posts × Trades: how he shares his trading (statistical observation)

**Data:** every original post and reply since Jun 1 (1023 posts), 361 hand-labelled as position disclosure / directional call / macro / follower-impact. 191 directional posts that name a symbol he traded give 261 post × symbol pairs, each aligned with his position at that moment.

**1. His posts mostly share the thinking behind positions he already holds; they are commentary, not trade signals (high confidence).** 67 of 261 pairs were shared while he held a same-direction position, usually once the idea had started to play out (median ≈ 6.0h after entry). His 182 views shared without a position were followed by no measurable price change.

**2. Positions he shares are usually held much longer (medium).** Median post→close 1241 min; only 13.4% close within 2h; 81.0% of the hold is still ahead at post time; first reduce after a post at a median 1118 min (n=18). He mostly shares positions he intends to hold.

**3. A small 15–30 min continuation after in-position posts that fades by 1–4h (medium-low).** +15m +0.32% vs +0.01% (z 4.41), +30m +0.34% vs +0.04% (z 3.31), +1h -0.11% vs +0.06% (z -1.19), +4h -0.15% vs +0.16% (z -1.18). Against a momentum-matched baseline (random times that also had a prior-1h move the same way): +15m +0.30% vs -0.05% (z 2.9), +30m +0.33% vs -0.12% (z 2.66), +1h +0.03% vs -0.16% (z 0.88). Calls with no position: +15m +0.00% vs +0.01% (z -0.12), no effect. Taker buy/sell share after posts does not change significantly.

**4. Scale has a footprint: 1,000 copiers fill alongside him, most visibly on tokenised US stocks outside US hours (medium-high).** Opens: +1m +0.10% vs +0.00% (z 8.41). TradFi tokens off-hours: opens +1m +0.12% vs +0.00% (z 5.13) but +1h -0.38% vs -0.14% (z -1.19); closes +15m -0.33% vs -0.06% (z -3.07), i.e. the brief impact of copiers closing alongside him fades. No such effect in regular US hours (opens +1m +0.03% vs -0.01% (z 1.11)). This is the natural footprint of large-scale copy trading in thin books; he has discussed it openly and adjusted how he shares positions (see quotes).

**5. He enters with momentum and exits with discipline on pullbacks (medium-high).** In the 5 min before opens, price already moved his way +0.39% vs +0.01% (z 11.27); before closes, price moved in the closing direction (against his position) +0.02% vs -0.00% (z 3.54). Positions with an in-hold post: last hour before exit median -0.87%, next hour after close +0.36% still his way, reversal only 21.4% (vs 40.8% without a post).

**6. The trades he chooses to share tend to be the big swings he holds with conviction (high).** 42 positions with an in-hold post: win 78.6%, 1,372,264 USDT, median hold 24.9h. 71 without: win 54.9%, -64,740 USDT. He tends to share once an idea is confirmed and he plans to hold; that reflects his skill at catching and holding big swings.

**7. Macro events: he trades them, but they are not his edge (low, small samples).** 32 trades opened within 24h of an event: win 59.4%, -159,925 USDT; the other 81: win 65.4%, 1,467,449 USDT. CPI 8 trades, win 87.5% (258,774); NFP 13, win 38.5% (-294,932); FOMC 3 (-132,689). 64 macro posts.

**8. Copier scale:** 1000/1000 copiers (full), 2061 ever, 106111 mock copiers, copy AUM ≈ 5,038,425 USDT = 4.9× his 1,022,858 margin. Binance's AUM chart endpoint actually returns PnL, so 'do posts bring in copier money?' cannot be tested yet; the nightly job now logs a daily snapshot.

**He is just as open about trades that stopped out:** ZAMA 'I'll light the fuse' 8/22 then −16% (−4.7k); ZEC 10/2 (−220k); ETH 10/29 (−98k); NVDA 11/16 (−45k); ZEC short 11/22 (−17k). On NEIRO (8/21) he noted 'I only opened 0.25x and you all rushed in', and adjusted how he shares positions afterwards.

**Verdict:** he combines technicals, events/macro, positioning and sentiment. His posts mainly share the thinking behind positions he already holds, have only a brief effect on price, and are not trade signals. His real edge is sizing up, pressing winners and holding on when a big move comes. The short-lived impact of 1,000 copiers filling alongside him is a natural footprint of large-scale copy trading, which he has discussed openly. Everything here is statistical observation from public data, for research and discussion only.


## 9. Full period, risk and costs

- **Full period (Binance daily, 2026-06-03 → 2026-12-05):** 2,639,149 U in total; 1,439,767 U (55%) came before 2026-07-31, a period with no per-trade detail. The ETH short is 36% of the full period and 72% of the per-trade window; without it the full period is still 1,697,169 U.
- **By month:** Jun +221k / Jul +1,251k / Aug +249k / Sep +239k / Oct +257k / Nov +638k / Dec -216k. Full-period max drawdown -630,450 U (2026-10-30 → 2026-11-04).
- **Risk (per trade):** max drawdown -595,379 U; longest losing streak 6, winning streak 12; payoff 1.023, profit factor 1.796; median hold winners 17.9h / losers 12.2h; after losses over 50k U the next trade's notional is a median 70% of the losing one (8 cases). Annualised Sharpe estimated from Binance's daily ROI: full period 3.66, pre-Jul 31 6.24, post 1.89 (Binance shows 2.34).
- **By asset class:** Crypto 69 trades, win 61%, +1,401,911 U; US stock perps 39 trades, win 69%, -103,893 U; Commodities 5 trades, win 60%, +9,506 U.
- **Costs:** for the 13 positions covered by fills, gross 39,647 U, fees -6,327 U, funding etc. 2,131 U, effective fee rate 2.1 bp; estimated fees across all positions ≈ 69,616 U (≈5.3% of net).
- **Open positions (inferred):** BTCUSDT long ≈ 5.04M U, avg ≈ 43014.56, since 2026-12-05 22:16. Inferred from orders, not official.
- **Copier data:** 6 day(s) of snapshots so far; changes will be analysed after 14 days.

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
*Limitations: only 113 positions after Jul 31 have per-trade detail (earlier months only have Binance's daily curve), so the sample is small. The entry reference price is approximated by the open of the 1-minute candle containing the first fill. Post-entry 1m/5m performance may be amplified by his own and his copiers' market impact. X post labels are hand-made and partly subjective. Every conclusion is inference, for research only, not investment advice.*
