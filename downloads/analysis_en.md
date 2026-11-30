# 熬鹰资本 (Binance lead portfolio 5075281354358777856): strategy deep dive

> Generated 2026-11-30 22:05 (Singapore time, UTC+8). Sources: Binance copy-trading public endpoints (unofficial, may change), Binance USDⓈ-M public klines, and the trader's own public posts on X (@thankUcrypto). **Everything about which indicators he uses is statistical inference from his fills, not a strategy he has published. Not investment advice.**

> **TL;DR:** Event-driven, unafraid to short, quick to press winners: 熬鹰's 108 live trades (Jul 31–Nov 30) netted 1.44M USDT, with a 74% win rate on shorts and one big ETH short capturing 66% of the profit (about 32% of the ~2.90M full-period total since Jun 3). His core skill: sizing up and holding on when a big move comes. (73% of his 128 adds were made while in profit; median hold 15.62h, shorts 22.55h)

## 1. Key findings

1. **He is not a pure indicator trader. He trades events and narratives, then uses charts to confirm.** In his own words on X: "I don't trust candles alone, but I use them to judge market structure and fuzzy sentiment" and "I'm chasing a specific pattern over a period, maybe what different assets have in common, maybe an event, maybe a structure." The data agrees: his entries cluster at volume bursts and breakouts, which is what news shocks look like. They do not cluster at slow signals such as moving-average crosses.
2. **The entry trigger is minute-level (1m/5m), but positions are held for hours to days.** Indicator states at entry differ most from a random baseline on 1m and 5m (mean |z| 1m=3.996, 5m=3.778, against 1h=1.886, 4h=1.263, 1d=1.322). Median hold is 15.62h; he says his average is 23h.
3. **The most likely entry pattern: the 1h/4h chart reaches an extreme, then he enters when a 1m/5m volume breakout fires in the direction of his trade.** 36.1% of entries came with 1h/4h at an extreme against the trade (RSI overbought/oversold, outside the opposite Bollinger band, or a break of the opposite 20-bar extreme). The random baseline is 23.8%. Those trades won 79.5% of the time and made about 1,357,821 USDT of the 1,435,773 USDT total.
4. **He does not follow the higher-timeframe trend.** Entries with 4h moving averages and the daily MA120 aligned with the trade are slightly *less* common than at random (lift ≈ 0.9). He mentions the daily MA120 on X, but as context for market structure, not as an entry signal.
5. **His shorts are far stronger than his longs.** Shorts: 46 trades, 73.9% win rate, 1,424,119 USDT. Longs: 62 trades, 59.7% win rate, 11,654 USDT. **Profit is very concentrated.** The single best trade (ETH short, Nov 5) is 65.6% of total PnL. Without the top 3 trades, the rest add up to only 48,575 USDT.
6. **Stops are discretionary, with no fixed percentage.** On losing trades the median adverse price move is -1.302%, but the worst 10% lose more than -4.94%. Almost every close is a MARKET order, and no conditional stop orders appear. He has posted about cutting losers by hand (e.g. MU stopped at 805, ETH stopped before an 8% squeeze).
7. **He sizes very large.** Median notional is 658,360 USDT, the 90th percentile is 3,815,669, and the largest single position is above 14M USDT. The lead account's current margin is about 526,928 USDT, so the effective leverage on big trades is often 10–30x. His own profile says: "ultra-high leverage, not recommended to copy".

## 2. Data coverage

| Dataset | Rows | Range | Note |
|---|---|---|---|
| Closed positions | 108 | 2026-07-31 → 2026-11-30 | All the endpoint returns. Binance's 180D stats count 192 positions. Per Binance's daily curve, about 1.47M USDT (51% of the cumulative total) was earned before 2026-07-31, with no per-trade detail |
| Orders | 278 | 2026-10-01 → 2026-11-30 | Endpoint keeps about 60 days |
| Fills | 6994 | 2026-11-21 → 2026-11-30 | Endpoint reports 61,596 but hard-caps at 6,000 (about the last 7 days); time filters are ignored; accumulated nightly |
| Transfers | 16 | 2026-06-03 → 2026-11-26 | complete |
| Daily ROI/PnL | 181×2 | 2026-06-03 → 2026-11-30 | complete; the AUM/MDD daily endpoints actually return PnL and are not used |
| X posts | 1007 | 2026-06-01 → 2026-11-30 | full-archive search: every original post and reply (edited re-posts deduplicated); 348 hand-labelled |
| Klines | 24 symbols × 1m/5m/15m/1h/4h/1d | covers every entry and exit | 1m only for the window 16h before to 8h after each timestamp |

**Not obtainable:** current open positions (he hides them from non-copiers); position detail before Jul 31; his 9 closed older lead portfolios (no public endpoint lists their IDs, and every guessed path returned 404); fills beyond the 6,000 cap. The third-party site trade-replayer.com has 55 position segments from Sep 2 to Nov 18, mostly paywalled. I did not use its data, only checked public conclusions against it (e.g. the ETH short of about +942k USDT).

## 3. Overall performance

| Window | ROI | PnL USDT | Max DD | Win rate | Positions | Copier PnL USDT |
|---|---|---|---|---|---|---|
| 7D | 10.4% | 58,411 | 5.8% | 80.0% | 5 | 212,867 |
| 30D | 55.1% | 678,038 | 46.7% | 74.2% | 31 | 7,168,612 |
| 90D | 166.0% | 1,190,258 | 48.8% | 62.7% | 75 | 6,886,887 |
| 180D | 5235.5% | 2,871,145 | 68.3% | 67.7% | 192 | 12,106,599 |

Binance's 180D ROI of 5,235% is inflated by the tiny starting balance (10k USDT on Jun 3, plus a 20k deposit the same day) and the large deposits and withdrawals that followed. Absolute PnL is more meaningful.

### By side

| Side | N | Win rate | PnL | Avg win | Avg loss | Profit factor | Median hold h |
|---|---|---|---|---|---|---|---|
| All | 108 | 65.7% | 1,435,773 | 41,465 | -40,764 | 1.952 | 15.62 |
| Long | 62 | 59.7% | 11,654 | 25,591 | -37,408 | 1.012 | 8.63 |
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
| NVDAUSDT | 5 | 80.0% | 54,498 | 25.06 |
| HYPEUSDT | 4 | 75.0% | 68,332 | 45.18 |
| CLUSDT | 3 | 66.7% | 19,130 | 21.22 |
| ASTERUSDT | 2 | 0.0% | -2,287 | 5.39 |
| ZAMAUSDT | 2 | 50.0% | 70,332 | 22.58 |
| XAUUSDT | 2 | 50.0% | -9,624 | 16.06 |

By asset class: crypto 65 trades, 1,419,999 USDT; US/KR stock perps 38 trades, 6,268 USDT (71.0% win rate, but one MU long lost 294k); commodities 5 trades, 9,506 USDT.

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

Holding-time quantiles: 10% 1.11h, 25% 3.9h, median 15.62h, 75% 30.35h, 90% 62.97h. **This is not scalping.** Trades under 1h are rare and lose money overall; the profit comes from 4–12h and 1–3 day holds.

| Hold | N | Win rate | PnL |
|---|---|---|---|
| <15m | 1 | 0.0% | -497 |
| 15m-1h | 9 | 33.3% | -29,178 |
| 1-4h | 18 | 61.1% | 19,666 |
| 4-12h | 21 | 76.2% | 362,315 |
| 12-24h | 22 | 68.2% | -170,287 |
| 1-3d | 28 | 78.6% | 1,526,712 |
| 3-7d | 8 | 37.5% | -341,690 |
| >7d | 1 | 100.0% | 68,731 |

### Entry time

The busiest UTC entry hours are 14:00 (11), 13:00 (10), 19:00 (9), 17:00 (8), 1:00 (7). 13–14 UTC is the US data-release (8:30 ET) and pre-market/open window, and 19 UTC is the FOMC slot (14:00 ET), which fits event-driven trading. Wednesday and Friday have the most entries. He also trades on weekends; he has posted "weekend crashes are buyable". Entry sessions for US/KR stock perps: {'US after-hours': 1, 'US pre-market': 7, 'KRX session (09:00-15:30 KST)': 7, 'asia/overnight': 8, 'US open 0-30min': 2, 'US cash session': 11, 'weekend': 2}.

### Leverage and size

Leverage settings: {'1.0': 5, '2.0': 28, '3.0': 16, '4.0': 7, '5.0': 25, '6.0': 3, '10.0': 18, '15.0': 4, '20.0': 2} (all cross margin). The setting is not the real risk. Median notional is 658,360 USDT, and from October single positions are often 4M–14M USDT. Size grows with account profit (August median 280k, October median 4.2M). He has posted that copy-trading risk controls limited him to 2x on one trade (Nov 9).

### Scaling in and out

Among the 41 positions with order detail (October onward), open orders per position: {'2': 9, '9': 1, '3': 5, '7': 2, '10': 1, '5': 4, '4': 7, '1': 7, '8': 4, '16': 1}; close orders per position: {'1': 20, '5': 4, '4': 2, '2': 8, '12': 1, '7': 2, '3': 4}. Of 128 add-on orders, 72.7% came after price had already moved his way (median +0.273%). **He pyramids into winners rather than averaging down**, which matches his "never martingale" claim. Order types: opens MARKET 133 / LIMIT 41; closes MARKET 101 / LIMIT 3. Mostly market orders.

Fills (about the last week): 6994 fills group into 38 bursts with a median of 128.0 fills each, mostly within one second. That means **one large market order sweeping the book**, not time-sliced execution. (On Nov 28 he mentioned using a "bot shorting in time slices" on WLFI, but that was not on this lead account.) The account carries the API_KEY_TRADE tag. Fee rates are 2.5 bps on crypto and 1.25 bps on stock perps, fixed by symbol, so maker/taker share cannot be inferred.

### Stops and exits

Adverse price move on losers: 10% -4.94%, 25% -2.328%, median -1.302%, 75% -0.546%. Favourable move on winners: median 2.704%, 75% 5.205%, 90% 7.811%. Winners' maximum adverse excursion (MAE) has a median of -0.841% and a 10th percentile of -4.491%, so he sits through 2–5% heat. Winners capture a median 0.562 of their maximum favourable move. Take-profits often sit at round numbers (he posted "TP placed at 150"). In short: **no fixed stop percentage; he exits when the thesis breaks.** Losers are held shorter than winners (median 10.5h against 18.1h), so overall he cuts losers and lets winners run. But 3–7 day holds won only 29% and lost 385k in total (ETH short −302k, ZEC long −220k), so he sometimes holds a loser too long.

## 5. Minute or hourly charts? Reverse-engineering the indicators (inference)

**Method:** for each of the 107 entries, take the last closed candle before entry on 1m/5m/15m/1h/4h/1d. Compute EMA9/21/50/200, MA120, RSI14, MACD(12,26,9), Bollinger(20,2), daily VWAP, ATR14, the Donchian 20-bar high/low, volume against its 20-bar average, and the prior 24-bar return, all aligned to trade direction (bullish conditions for longs, mirrored bearish conditions for shorts). Baseline: about 6,000 random timestamps in the same symbols and period, scored the same way. The z-score shows how much more often a condition appears at entries than at random (|z| ≥ 3 counts as strong). Caveats: several positions can come from one event, so samples are not fully independent; about 120 tests were run, so treat |z| < 3 with caution.

### Signal strength by timeframe

| Timeframe | Mean abs(z) | Conditions with abs(z)≥2 | Tests |
|---|---|---|---|
| 1m | 3.996 | 15 | 20 |
| 5m | 3.778 | 15 | 20 |
| 15m | 2.768 | 10 | 20 |
| 1h | 1.886 | 8 | 20 |
| 4h | 1.263 | 5 | 20 |
| 1d | 1.322 | 4 | 19 |

Entries look most unusual on 1m and 5m, and closer to random the higher the timeframe. **He times orders from the minute-level tape and candles.** 15m and 1h carry moderate signal; on 4h and 1d the signal shows up mainly in the against-the-trade-extreme conditions.

### Conditions well above baseline (z ≥ 3)

| TF | Condition | At entry | Baseline | Lift | z | Win rate when true |
|---|---|---|---|---|---|---|
| 1m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 25.9% | 5.0% | 5.169 | 9.96 | 53.6% |
| 5m | Close beyond Bollinger band in trade direction | 24.1% | 5.3% | 4.522 | 8.68 | 53.8% |
| 1m | Close beyond Bollinger band in trade direction | 23.2% | 5.6% | 4.167 | 7.98 | 52.0% |
| 5m | Breakout of prior 20-bar high/low in trade direction | 33.3% | 10.4% | 3.195 | 7.79 | 61.1% |
| 5m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 18.5% | 4.0% | 4.651 | 7.73 | 60.0% |
| 15m | Close beyond Bollinger band in trade direction | 21.3% | 5.4% | 3.966 | 7.34 | 73.9% |
| 5m | Bar range > 1.5x ATR | 36.1% | 13.2% | 2.743 | 7.05 | 61.5% |
| 15m | Volume > 2x 20-bar average | 30.6% | 10.6% | 2.891 | 6.75 | 69.7% |
| 1m | Breakout of prior 20-bar high/low in trade direction | 29.6% | 10.9% | 2.723 | 6.26 | 56.2% |
| 1h | Volume > 2x 20-bar average | 32.4% | 13.2% | 2.459 | 5.91 | 68.6% |
| 5m | Volume > 2x 20-bar average | 26.9% | 10.0% | 2.698 | 5.87 | 65.5% |
| 15m | Breakout of prior 20-bar high/low in trade direction | 25.9% | 9.5% | 2.741 | 5.85 | 64.3% |
| 15m | RSI extreme in trade direction (chasing: >70 long / <30 short) | 16.7% | 4.8% | 3.473 | 5.77 | 77.8% |
| 15m | Bar range > 1.5x ATR | 31.5% | 13.2% | 2.389 | 5.62 | 70.6% |

### Conditions well below baseline

| TF | Condition | At entry | Baseline | z |
|---|---|---|---|---|
| 1m | Prior 24-bar return against trade direction (contrarian) | 28.7% | 50.4% | -4.5 |
| 5m | Prior 24-bar return against trade direction (contrarian) | 30.6% | 49.1% | -3.87 |
| 1m | Entry in favourable quartile of last-24-bar range (long near low / short near high) | 12.0% | 26.0% | -3.3 |
| 1d | Price on trade side of EMA200 | 36.1% | 49.9% | -2.86 |

### Price path around entry (direction-aligned, median)

| Window | Before entry % | Share moving his way before | Baseline % | After entry % | Share moving his way after | Baseline % |
|---|---|---|---|---|---|---|
| 5m | 0.146 | 72.2% | 0.0 | 0.345 | 78.7% | 0.0 |
| 15m | 0.243 | 71.3% | -0.002 | 0.31 | 75.9% | 0.0 |
| 1h | 0.556 | 72.2% | 0.005 | 0.302 | 66.7% | 0.0 |
| 4h | 0.467 | 64.8% | -0.014 | 0.612 | 61.1% | -0.001 |
| 12h | 0.284 | 53.7% | -0.056 | 0.659 | 57.4% | -0.024 |
| 24h | 0.681 | 55.6% | -0.03 | 0.821 | 61.1% | -0.051 |
| 72h | 0.615 | 52.8% | -0.275 | 0.451 | 53.3% | -0.249 |

Reading: in the 5 minutes to 1 hour before entry, price had already moved his way (72% of entries, median about +0.55% over 1h). **He waits for the move to start and then chases it**; he does not pre-position. He says so himself: "chased only after a 2%+ bounce", "chased a bit at the launch". In the 5 minutes after entry, 78% of trades kept moving his way. Part of that is likely market impact from his own orders and from copy capital (1,000 copiers, about 7.6M USDT, plus many third-party signal mirrors). As he notes himself, "my opens and closes only move the minute-level chart", so this number is not all skill.

### Composite hypothesis tests

| Hypothesis | Definition | At entry | Baseline | Lift | z | Win rate when true | PnL when true |
|---|---|---|---|---|---|---|---|
| lowtf_momentum_breakout | 1m/5m momentum breakout (BB band, 20-bar high/low, RSI extreme) in trade direction | 54.6% | 20.7% | 2.64 | 8.71 | 62.7% | 999,683 |
| volume_burst | Volume >2x on 5m, 15m or 1h | 58.3% | 29.4% | 1.98 | 6.59 | 63.5% | 706,262 |
| htf_exhaustion_plus_lowtf_trigger | HTF exhaustion against + LTF momentum trigger together | 13.9% | 3.8% | 3.61 | 5.43 | 80.0% | 816,544 |
| htf_exhaustion_fade | 1h/4h at an extreme against the trade (RSI, Bollinger, 20-bar extreme) | 36.1% | 23.8% | 1.52 | 3.01 | 79.5% | 1,357,821 |
| macd_cross_15m_1h | MACD cross within 3 bars on 15m or 1h | 32.4% | 21.6% | 1.5 | 2.72 | 57.1% | -132,142 |
| ema_cross_15m_1h | EMA9/21 cross within 3 bars on 15m or 1h | 16.7% | 12.9% | 1.29 | 1.16 | 72.2% | 213,905 |
| htf_trend_aligned | 4h EMA9/21 + EMA50 aligned and daily MA120 aligned (trend following) | 26.9% | 30.1% | 0.89 | -0.74 | 62.1% | 290,345 |
| daily_ma120_side | Price on trade side of daily MA120 | 37.0% | 44.1% | 0.84 | -1.49 | 62.5% | 245,315 |

## 6. Ranked strategy hypotheses (inference, by confidence)

1. **Event and narrative-driven direction calls (confidence: high).** Evidence: many posts tie trades to events ("based on the Jensen Huang event chain", the exchange hack, MSTR's MSCI exclusion, "saw it, shorted MU immediately"). Entries cluster in the US data and FOMC windows. Volume spikes (>2x average) on 5m/15m/1h are 2.5–2.8x more common at entry than at random. Indicators play a supporting role.
2. **A minute-level momentum breakout as the entry trigger (confidence: medium-high).** Evidence: on 1m/5m, a close beyond the Bollinger band in his direction, a break of the prior 20-bar high/low, RSI at an extreme in his direction (>70 long / <30 short) and a bar range above 1.5x ATR appear 2.7–5x more often than baseline (z 6–9), and price had already moved his way in the 15–60 minutes before entry. **He follows a volume burst; he does not buy RSI-oversold dips** on the low timeframe.
3. **A 1h/4h extreme against the trade plus a low-timeframe trigger in the trade's direction (confidence: medium).** Evidence: 1h RSI at an extreme against the trade, 4h outside the opposite Bollinger band and a 4h/1h break of the opposite 20-bar extreme each show up 2–3x more than baseline (z 3.5–5). These trades win about 79% of the time and produce most of the profit. In other words, he looks for reversals or a second test after a big 4h move and uses the minute-level ignition as confirmation. This matches his posts about a "second test after a violent bounce… daily pin bar" and "weekend crashes are buyable".
4. **Pyramiding into winners, with some resting limit orders (confidence: medium-high; order data supports it directly).** 72% of add-ons come when he is already in profit. About 23% of opening orders are limits, mostly long bids placed in a dip zone (e.g. "68000–66000 is the dip zone, first tranche filled").
5. **Moving-average crosses, MACD crosses or the daily MA120 as entry signals (confidence: low).** EMA9/21 and MACD crosses on 15m/1h are only slightly above baseline (z 1.3–2.8), and trades taken with a MACD cross actually win less often. Being on the trade side of the daily MA120 is *below* baseline. He watches MA120 for regime ("who is still long after BTC lost the daily MA120?") but does not trade on it.
6. **A mechanical system with fixed stops or fixed R:R (confidence: low).** Loss sizes are widely spread, there are no conditional stop orders, and every exit is a market order. Risk is managed by discretion.

**One-line profile:** find extremes and catalysts on the higher timeframe, chase the volume ignition on the lower timeframe, pyramid into winners, bet big and concentrated, stop out by judgement, and ride 1–3 day swings. Results depend heavily on a few large shorts.

## 7. Extra analysis

**What a copier might have got (rough simulation):** the lead balance at each entry is back-filled from the current margin balance, each closed position is converted to a % of that balance, and the results are compounded in order. Gross ≈ 31.339×. After ~5 bp slippage per side and a 10% profit share on winners ≈ 12.389× (2026-08-05 to 2026-11-30), with a max drawdown of about 51.0%, close to Binance's reported 90D max drawdown of 48.8%. The worst single trade is ≈ −28% of balance (MU long, Nov 4). Illustration only: funding, unrealized PnL, overlapping positions and copy latency are ignored, and a copier's result depends heavily on when they joined. Binance reports 12,332,755 USDT total copier PnL.

**Entries vs his X posts:** of all 108 entries, 72.2% have a post within ±2h, against 35.0% for random times. 60.3% of those posts came *after* the entry (median gap ≈ 17.65 min). Posts near entries are mostly **commentary on positions he already holds**: useful for understanding his reasoning, not as trade signals. He posts about 5 times a day, so the random baseline is already high.

**MAE/MFE fix:** positions whose whole hold is covered by 1-minute candles (77 of 108) now use 1m data for max adverse/favourable excursion, which corrects inflated values on short trades (e.g. KAVA: −7.65% → −1.64%).

## 8. Posts × Trades: how he shares his trading (statistical observation)

**Data:** every original post and reply since Jun 1 (1007 posts), 348 hand-labelled as position disclosure / directional call / macro / follower-impact. 183 directional posts that name a symbol he traded give 251 post × symbol pairs, each aligned with his position at that moment.

**1. His posts mostly share the thinking behind positions he already holds; they are commentary, not trade signals (high confidence).** 65 of 251 pairs were shared while he held a same-direction position, usually once the idea had started to play out (median ≈ 6.1h after entry). His 174 views shared without a position were followed by no measurable price change.

**2. Positions he shares are usually held much longer (medium).** Median post→close 1242 min; only 13.8% close within 2h; 81.0% of the hold is still ahead at post time; first reduce after a post at a median 1228 min (n=16). He mostly shares positions he intends to hold.

**3. A small 15–30 min continuation after in-position posts that fades by 1–4h (medium-low).** +15m +0.33% vs +0.01% (z 4.34), +30m +0.34% vs +0.03% (z 2.83), +1h -0.11% vs +0.03% (z -0.93), +4h -0.16% vs +0.17% (z -1.19). Against a momentum-matched baseline (random times that also had a prior-1h move the same way): +15m +0.40% vs +0.02% (z 2.86), +30m +0.45% vs -0.08% (z 3.01), +1h +0.42% vs -0.14% (z 2.62). Calls with no position: +15m +0.00% vs +0.01% (z -0.07), no effect. Taker buy/sell share after posts does not change significantly.

**4. Scale has a footprint: 1,000 copiers fill alongside him, most visibly on tokenised US stocks outside US hours (medium-high).** Opens: +1m +0.08% vs -0.00% (z 6.93). TradFi tokens off-hours: opens +1m +0.12% vs +0.01% (z 4.48) but +1h -0.38% vs +0.00% (z -2.41); closes +15m -0.39% vs +0.00% (z -2.43), i.e. the brief impact of copiers closing alongside him fades. No such effect in regular US hours (opens +1m +0.03% vs +0.01% (z 0.7)). This is the natural footprint of large-scale copy trading in thin books; he has discussed it openly and adjusted how he shares positions (see quotes).

**5. He enters with momentum and exits with discipline on pullbacks (medium-high).** In the 5 min before opens, price already moved his way +0.39% vs -0.01% (z 15.73); before closes, price moved in the closing direction (against his position) +0.48% vs -0.02% (z 7.49). Positions with an in-hold post: last hour before exit median -0.87%, next hour after close +0.35% still his way, reversal only 22.5% (vs 41.2% without a post).

**6. The trades he chooses to share tend to be the big swings he holds with conviction (high).** 40 positions with an in-hold post: win 80.0%, 1,477,007 USDT, median hold 27.6h. 68 without: win 57.4%, -41,235 USDT. He tends to share once an idea is confirmed and he plans to hold; that reflects his skill at catching and holding big swings.

**7. Macro events: he trades them, but they are not his edge (low, small samples).** 31 trades opened within 24h of an event: win 61.3%, -143,497 USDT; the other 77: win 67.5%, 1,579,269 USDT. CPI 8 trades, win 87.5% (258,774); NFP 12, win 41.7% (-278,504); FOMC 3 (-132,689). 60 macro posts.

**8. Copier scale:** 1000/1000 copiers (full), 2046 ever, 100911 mock copiers, copy AUM ≈ 7,253,234 USDT = 13.8× his 526,928 margin. Binance's AUM chart endpoint actually returns PnL, so 'do posts bring in copier money?' cannot be tested yet; the nightly job now logs a daily snapshot.

**He is just as open about trades that stopped out:** ZAMA 'I'll light the fuse' 8/22 then −16% (−4.7k); ZEC 10/2 (−220k); ETH 10/29 (−98k); NVDA 11/16 (−45k); ZEC short 11/22 (−17k). On NEIRO (8/21) he noted 'I only opened 0.25x and you all rushed in', and adjusted how he shares positions afterwards.

**Verdict:** he combines technicals, events/macro, positioning and sentiment. His posts mainly share the thinking behind positions he already holds, have only a brief effect on price, and are not trade signals. His real edge is sizing up, pressing winners and holding on when a big move comes. The short-lived impact of 1,000 copiers filling alongside him is a natural footprint of large-scale copy trading, which he has discussed openly. Everything here is statistical observation from public data, for research and discussion only.


## 9. Full period, risk and costs

- **Full period (Binance daily, 2026-06-03 → 2026-11-30):** 2,895,985 U in total; 1,439,767 U (50%) came before 2026-07-31, a period with no per-trade detail. The ETH short is 32% of the full period and 66% of the per-trade window; without it the full period is still 1,954,006 U.
- **By month:** Jun +221k / Jul +1,251k / Aug +249k / Sep +239k / Oct +257k / Nov +678k. Full-period max drawdown -630,450 U (2026-10-30 → 2026-11-04).
- **Risk (per trade):** max drawdown -595,379 U; longest losing streak 6, winning streak 12; payoff 1.017, profit factor 1.952; median hold winners 18.1h / losers 10.5h; after losses over 50k U the next trade's notional is a median 42% of the losing one (7 cases). Annualised Sharpe estimated from Binance's daily ROI: full period 3.76, pre-Jul 31 6.24, post 2.15 (Binance shows 2.61).
- **By asset class:** Crypto 65 trades, win 63%, +1,419,999 U; US stock perps 38 trades, win 71%, +6,267 U; Commodities 5 trades, win 60%, +9,506 U.
- **Costs:** for the 8 positions covered by fills, gross 168,262 U, fees -3,231 U, funding etc. -1,330 U, effective fee rate 2.01 bp; estimated fees across all positions ≈ 63,735 U (≈4.4% of net).
- **Open positions (inferred):** SKHYNIXUSDT short ≈ 1.09M U, avg ≈ 901.51, since 2026-11-30 11:27. Inferred from orders, not official.
- **Copier data:** 1 day(s) of snapshots so far; changes will be analysed after 14 days.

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
*Limitations: only 108 positions after Jul 31 have per-trade detail (earlier months only have Binance's daily curve), so the sample is small. The entry reference price is approximated by the open of the 1-minute candle containing the first fill. Post-entry 1m/5m performance may be amplified by his own and his copiers' market impact. X post labels are hand-made and partly subjective. Every conclusion is inference, for research only, not investment advice.*
