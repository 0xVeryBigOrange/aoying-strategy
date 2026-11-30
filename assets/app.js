(function(){
'use strict';
const D={};let LANG='zh';const charts=[];
const qs=new URLSearchParams(location.search);
LANG=(qs.get('lang')||localStorage.getItem('aoying_lang')||'zh').toLowerCase().startsWith('en')?'en':'zh';
const T=(zh,en)=>LANG==='zh'?zh:en;
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=(x,d=0)=>x==null||isNaN(x)?'–':Number(x).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const money=x=>(x>0?'+':'')+fmt(x);
const pct=(x,d=1)=>x==null?'–':(x*100).toFixed(d)+'%';
const cls=x=>x>0?'up':x<0?'dn':'';
const compact=x=>{const a=Math.abs(x);const s=x<0?'-':'';if(a>=1e6)return s+(a/1e6).toFixed(2)+'M';if(a>=1e3)return s+(a/1e3).toFixed(1)+'K';return s+a.toFixed(0)};
const SGT=8*3600;const ASOF=()=>(D.summary.generated_sgt||'2026-11-29').slice(0,10);const NP=()=>D.trades_table.length;const R0=()=>D.trades_table.reduce((a,t)=>t.opened_sgt<a?t.opened_sgt:a,'9').slice(0,10);const R1=()=>D.trades_table.reduce((a,t)=>t.closed_sgt>a?t.closed_sgt:a,'0').slice(0,10);
const sgtMs=s=>Date.parse(s.replace(' ','T')+'+08:00');

const FILES=['summary','equity_curve','histograms','indicator_stats','hypotheses_stats','trades_table','x_posts','order_markers','copier_sim','x_timing'];
Promise.all(FILES.map(f=>fetch('data/'+f+'.json').then(r=>r.json()))).then(a=>{FILES.forEach((f,i)=>D[f]=a[i]);
  D.trades_table.forEach(t=>{t.opened_ms=sgtMs(t.opened_sgt);t.closed_ms=sgtMs(t.closed_sgt)});render();}).catch(e=>{$('#app').innerHTML='<div class="loading">Failed to load data: '+esc(e)+'</div>';console.error(e)});

document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{LANG=b.dataset.lang;localStorage.setItem('aoying_lang',LANG);
  const u=new URL(location.href);if(LANG==='en')u.searchParams.set('lang','en');else u.searchParams.delete('lang');history.replaceState(null,'',u);render();});

const COND={ema9_21:['EMA9/21 同向','EMA9 vs EMA21 aligned'],ema_cross3:['EMA9/21 近3根同向交叉','EMA9/21 cross (3 bars)'],above_ema50:['价格在EMA50同向侧','Price vs EMA50 aligned'],above_ema200:['价格在EMA200同向侧','Price vs EMA200 aligned'],above_ma120:['价格在MA120同向侧','Price vs MA120 aligned'],rsi_side:['RSI 同向(>50/<50)','RSI on trade side of 50'],rsi_extreme_with:['RSI 顺势极端(追)','RSI extreme with trade (chase)'],rsi_extreme_against:['RSI 逆势极端(抄底摸顶)','RSI extreme against trade (fade)'],macd_side:['MACD柱同向','MACD hist aligned'],macd_cross3:['MACD 近3根同向交叉','MACD cross (3 bars)'],bb_break_with:['突破布林同向轨','Close beyond BB with trade'],bb_break_against:['布林反向轨外(逆势)','Close beyond BB against trade'],vwap_side:['价格在VWAP同向侧','Price vs daily VWAP aligned'],donchian_with:['突破前20根高/低(顺势)','20-bar breakout with trade'],donchian_against:['反向突破20根极值(逆势)','20-bar break against trade'],vol_spike:['放量>2倍均量','Volume > 2x avg'],atr_bar:['振幅>1.5倍ATR','Range > 1.5x ATR'],mom24_with:['前24根同向动量','24-bar momentum with trade'],mom24_against:['前24根反向(逆势)','24-bar move against trade'],near_extreme_good:['入场在区间有利1/4','Entry in favourable quartile']};
const condName=k=>COND[k]?T(COND[k][0],COND[k][1]):k;

function destroyCharts(){while(charts.length){try{charts.pop().remove()}catch(e){}}}
function baseChart(el,opts){const c=LightweightCharts.createChart(el,Object.assign({autoSize:true,layout:{background:{type:'solid',color:'transparent'},textColor:'#8a94a8',fontSize:11},grid:{vertLines:{color:'rgba(35,44,64,.6)'},horzLines:{color:'rgba(35,44,64,.6)'}},rightPriceScale:{borderColor:'#232c40'},timeScale:{borderColor:'#232c40',timeVisible:true,secondsVisible:false},crosshair:{mode:0}},opts||{}));return c}

function nav(){const items=[['overview',T('总览','Overview')],['profile',T('策略画像','Strategy')],['indicators',T('指标证据','Indicators')],['trades',T('交易明细','Trades')],['sides',T('多空与品种','Long/Short')],['posts',T('推文与下载','Posts & Data')]];
  $('#nav').innerHTML=items.map(i=>`<a href="#${i[0]}">${i[1]}</a>`).join('');}

function render(){
  document.documentElement.lang=LANG==='zh'?'zh-CN':'en';
  document.title=T('熬鹰资本 策略拆解 · 交易记录与指标反推','熬鹰资本 (Aoying) strategy deep dive · trades & indicator evidence');
  $('#btn-zh').classList.toggle('on',LANG==='zh');$('#btn-en').classList.toggle('on',LANG==='en');
  $('#brandTitle').textContent=T('熬鹰资本 · 策略拆解','Aoying · Strategy Deep Dive');
  destroyCharts();nav();
  const S=D.summary,st=S.stats;
  $('#app').innerHTML=hero(S)+overview(S)+profile(S)+indicators(S)+tradesSec()+sides(S)+posts();
  $('#footer').innerHTML=`<div>${T('由 大橙子 制作','Made by 大橙子')} · <a href="https://x.com/0xVeryBigOrange" target="_blank" rel="noopener">@0xVeryBigOrange</a> · <a href="https://github.com/0xVeryBigOrange/aoying-strategy" target="_blank" rel="noopener">GitHub</a></div>
   <div style="margin-top:6px">${T('数据截至 '+ASOF()+'（每晚自动更新），来自币安带单公开/非官方接口、币安合约公开K线、@thankUcrypto 公开推文。策略部分为统计推断，不是交易者本人公布的策略，不构成投资建议。与熬鹰本人及币安无关。','Data as of '+ASOF()+' (refreshed nightly) from Binance copy-trading public/unofficial endpoints, Binance futures public klines and @thankUcrypto public posts. The strategy is statistical inference, not the trader\'s published method, and not investment advice. Not affiliated with the trader or Binance.')}</div>`;
  drawEquity('closed');drawCopier();bindAll();
}

function hero(S){const L=S.lead;return `<div class="hero"><h1>${T('熬鹰资本：从 '+NP()+' 笔实盘反推他的交易策略','熬鹰资本 (Aoying): reverse-engineering a strategy from '+NP()+' live trades')}</h1>
 <p>${T('币安带单号','Binance lead portfolio')} <a href="https://www.binance.com/zh-CN/copy-trading/lead-details/${L.portfolio_id}" target="_blank" rel="noopener">${L.portfolio_id}</a> · X <a href="https://x.com/thankUcrypto" target="_blank" rel="noopener">@thankUcrypto</a></p>
 <div style="margin-top:10px">${(L.tags||[]).map(t=>`<span class="badge">${esc(t)}</span>`).join('')}<span class="badge">${T('跟单','Copiers')} ${L.followers}/1000</span><span class="badge">${T('分润','Profit share')} ${L.profit_share}%</span></div>
 <div class="disc">⚠️ <b>${T('免责声明：','Disclaimer: ')}</b>${T('本站的“策略/指标”内容全部是根据公开成交记录做的<b>统计推断</b>，不是熬鹰本人公布的策略，<b>不构成任何投资建议</b>。数据截至 '+ASOF()+'，来自币安网页背后的公开/非官方接口，可能不完整或随时变化。他本人在带单简介里写着“超高杠杆，不建议跟”。','Everything about his "strategy" or "indicators" here is <b>statistical inference</b> from public fills. It is not the trader\'s own published method and <b>not investment advice</b>. Data as of '+ASOF()+' from Binance\'s public/unofficial web endpoints; it may be incomplete or change. His own profile says "ultra-high leverage, not recommended to copy".')}</div></div>`}

function overview(S){const st=S.stats,o=st.overall,BP=S.binance_performance,L=S.lead;
 const k=(l,v,s,c)=>`<div class="card kpi"><div class="l">${l}</div><div class="v ${c||''}">${v}</div><div class="s">${s||''}</div></div>`;
 const cov=[[T('平仓仓位','Closed positions'),String(NP()),R0()+' → '+R1().slice(5),T('接口上限；币安180天统计共194笔，6/3–7/31 约87笔拿不到','Endpoint limit; Binance 180D stats count 194, ~87 from Jun 3–Jul 31 unreachable')],
  [T('订单','Orders'),String(S.orders.n),S.orders.first.slice(0,10)+' → '+S.orders.last.slice(5,10),T('接口只保留约60天','Endpoint keeps ~60 days')],
  [T('逐笔成交','Fills'),fmt(S.fills.n_fills),S.fills.first.slice(0,10)+' → '+S.fills.last.slice(5,10),T('报告共61,494笔，但只能拿最近6,000笔','61,494 reported, only latest 6,000 retrievable')],
  [T('资金划转','Transfers'),'16','2026-06-03 → 11-26',T('完整','Complete')],
  [T('收益/回撤/AUM 日线','Daily ROI/PnL/AUM/MDD'),'180×4','2026-06-03 → 11-29',T('完整','Complete')],
  [T('X 推文','X posts'),String(D.x_posts.length),'2026-09-15 → 11-30',T('关键词检索+抽样','Keyword search + sample')],
  [T('K线','Klines'),T('24个品种','24 symbols'),'1m–1d',T('覆盖每笔进出场','Covers every entry/exit')]];
 return `<section id="overview"><h2>${T('一、总览','1 · Overview')}</h2><p class="sub">${T(R0().slice(5)+' – '+R1().slice(5)+' 全部 '+NP()+' 笔已平仓仓位的统计，以及币安官方口径的周期表现','Stats over all '+NP()+' closed positions ('+R0()+' – '+R1()+') plus Binance\'s own period metrics')}</p>
 <div class="grid g4">
  ${k(T('已平仓净盈亏','Closed PnL'),money(o.pnl)+' U',T(`${o.n} 笔仓位`,`${o.n} positions`),cls(o.pnl))}
  ${k(T('胜率','Win rate'),pct(o.win_rate),T(`盈亏比因子 ${o.profit_factor}`,`Profit factor ${o.profit_factor}`))}
  ${k(T('持仓中位数','Median hold'),o.median_hold_h+'h',T('他自称平均 23h','He claims 23h avg'))}
  ${k(T('最好一笔占比','Top trade share'),pct(st.top1_share_of_pnl),T(`去掉前3笔仅 ${money(st.pnl_ex_top3)} U`,`Ex-top-3: ${money(st.pnl_ex_top3)} U`),'acc')}
  ${k(T('90天收益率','90D ROI'),BP.perf_90D.roi.toFixed(1)+'%',T(`最大回撤 ${BP.perf_90D.mdd.toFixed(1)}%`,`Max DD ${BP.perf_90D.mdd.toFixed(1)}%`),'up')}
  ${k(T('180天盈亏(币安)','180D PnL (Binance)'),money(BP.perf_180D.pnl)+' U',T(`${BP.perf_180D.totalOrder} 笔 · 回撤 ${BP.perf_180D.mdd.toFixed(1)}%`,`${BP.perf_180D.totalOrder} trades · DD ${BP.perf_180D.mdd.toFixed(1)}%`),'up')}
  ${k(T('跟单者总盈亏','Copier PnL'),compact(L.copier_pnl)+' U',T(`管理规模 ${compact(L.aum)} U`,`AUM ${compact(L.aum)} U`))}
  ${k(T('名义仓位中位数','Median notional'),compact(st.notional_quantiles['0.5'])+' U',T(`保证金约 ${compact(L.margin_balance)} U`,`Margin ≈ ${compact(L.margin_balance)} U`))}
 </div>
 <h3>${T('资金曲线','Equity curve')}</h3>
 <div class="card"><div class="tabs" id="eqTabs"><button data-k="closed" class="on">${T('累计盈亏（含/不含前3笔）','Cum. PnL (with / ex top-3)')}</button><button data-k="dd">${T('回撤','Drawdown')}</button><button data-k="daily">${T('币安日度累计盈亏(180天)','Binance daily cum. PnL (180D)')}</button><button data-k="roi">${T('币安收益率%(180天)','Binance ROI % (180D)')}</button></div><div id="eqChart" class="chart"></div><div class="legend" id="eqLegend"></div></div>
 ${monthlyBlock()}${copierBlock()}
 <h3>${T('币安官方周期表现','Binance period metrics')}</h3>
 <div class="tw"><table><thead><tr><th>${T('周期','Window')}</th><th class="r">${T('收益率','ROI')}</th><th class="r">${T('盈亏 U','PnL U')}</th><th class="r">${T('最大回撤','Max DD')}</th><th class="r">${T('胜率','Win')}</th><th class="r">${T('仓位数','Positions')}</th><th class="r hide-m">${T('跟单者盈亏','Copier PnL')}</th></tr></thead><tbody>
 ${Object.values(BP).map(v=>`<tr><td>${v.timeRange}</td><td class="r up">${v.roi.toFixed(1)}%</td><td class="r">${fmt(v.pnl)}</td><td class="r dn">${v.mdd.toFixed(1)}%</td><td class="r">${v.winRate.toFixed(1)}%</td><td class="r">${v.totalOrder}</td><td class="r hide-m">${fmt(v.copierPnl)}</td></tr>`).join('')}</tbody></table></div>
 <h3>${T('数据覆盖','Data coverage')}</h3>
 <div class="tw"><table><thead><tr><th>${T('数据','Dataset')}</th><th class="r">${T('条数','Rows')}</th><th>${T('范围','Range')}</th><th>${T('说明','Note')}</th></tr></thead><tbody>${cov.map(r=>`<tr><td>${r[0]}</td><td class="r">${r[1]}</td><td>${r[2]}</td><td style="white-space:normal;min-width:220px">${r[3]}</td></tr>`).join('')}</tbody></table></div>
 <div class="card" style="margin-top:12px"><b>${T('拿不到的数据','What is missing')}</b><ul class="miss">
  <li>${T('当前持仓：他设置成跟单后才能看。','Current open positions: hidden from non-copiers.')}</li>
  <li>${T('7 月 31 日以前的仓位明细（2026-06-03 开号）。','Position detail before Jul 31 (account opened Jun 3).')}</li>
  <li>${T('他已关闭的 9 个旧带单号：公开接口没有列出旧号 ID，猜测的接口都返回 404。','His 9 closed older lead portfolios: no public endpoint lists their IDs; guessed paths returned 404.')}</li>
  <li>${T('超过 6,000 条上限的逐笔成交（约 5.5 万笔）。','Fills beyond the 6,000 cap (~55k).')}</li>
 </ul></div></section>`}

function monthlyBlock(){const M=D.histograms.monthly_closed||[];if(!M.length)return '';const mx=Math.max(...M.map(m=>Math.max(Math.abs(m.pnl),Math.abs(m.pnl_ex_top3))))||1;
 return `<h3>${T('月度盈亏（按平仓月份）','Monthly PnL (by close month)')}</h3><div class="card"><div class="tw" style="border:0;background:transparent"><table><thead><tr><th>${T('月份','Month')}</th><th class="r">${T('笔数','N')}</th><th class="r">${T('胜率','Win')}</th><th style="min-width:150px">${T('盈亏','PnL')}</th><th class="r">${T('去掉前3笔','Ex top-3')}</th><th class="r hide-m">${T('多/空','Long/Short')}</th></tr></thead><tbody>
 ${M.map(m=>{const w=Math.abs(m.pnl)/mx*50;return `<tr><td>${m.month}</td><td class="r">${m.n}</td><td class="r">${pct(m.win_rate,0)}</td><td><div style="position:relative;height:14px;background:var(--bg2);border-radius:4px"><div style="position:absolute;top:0;bottom:0;${m.pnl>=0?'left:50%':'right:50%'};width:${w}%;background:${m.pnl>=0?'var(--up)':'var(--dn)'};border-radius:4px"></div><div style="position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--line)"></div></div><div class="${cls(m.pnl)}" style="font-size:12px">${money(m.pnl)}</div></td><td class="r ${cls(m.pnl_ex_top3)}">${compact(m.pnl_ex_top3)}</td><td class="r hide-m"><span class="${cls(m.long_pnl)}">${compact(m.long_pnl)}</span> / <span class="${cls(m.short_pnl)}">${compact(m.short_pnl)}</span></td></tr>`}).join('')}</tbody></table></div>
 <div class="legend">${T('10 月和 11 月如果去掉最赚钱的 3 笔都是亏的；11 月的多单合计亏了约 30 万 U。','Without the 3 best trades, October and November are both negative; November longs lost ~300k U.')}</div></div>`}
function copierBlock(){const C=D.copier_sim;if(!C||!C.series)return '';
 return `<h3>${T('跟单者大概能拿到多少？（粗略模拟）','What would a copier have got? (rough simulation)')}</h3><div class="card"><div class="split"><div><div id="cpChart" class="chart" style="height:260px"></div>
 <div class="legend"><span><i class="dot" style="background:#3b82f6"></i>${T('毛收益（与带单同比例）','Gross (same % as lead)')}</span><span><i class="dot" style="background:#f0b90b"></i>${T('扣滑点+10%分润','After slippage + 10% share')}</span></div></div>
 <div><div class="grid g2" style="gap:8px"><div class="card kpi"><div class="l">${T('1 万 U 起步（净）','10k start (net)')}</div><div class="v up">${fmt(C.example_10k_net)} U</div><div class="s">${C.start.slice(0,10)} → ${C.end.slice(0,10)}</div></div>
 <div class="card kpi"><div class="l">${T('期间最大回撤','Max drawdown')}</div><div class="v dn">${pct(C.net_max_drawdown,0)}</div><div class="s">${T('币安公布 90 天 48.8%','Binance 90D: 48.8%')}</div></div></div>
 <div class="note" style="margin-top:10px">${T('用当前保证金倒推每笔开仓时带单余额，把每笔盈亏换算成占余额的百分比顺序复利。忽略资金费、未实现盈亏、持仓重叠与跟单延迟。<b>只在 7/31 就开始跟、并一直跟到现在才有这个结果</b>；中途进场的人很可能正好接在回撤上（单笔最差约 −28%）。','Lead balance at each entry is back-filled from today\'s margin; each trade is applied as a % of that balance and compounded. Ignores funding, unrealized PnL, overlap and copy latency. <b>This only applies to someone who copied from Jul 31 and never stopped</b>; late joiners may have bought straight into a drawdown (worst single trade ≈ −28%).')}</div>
 <div class="mut" style="font-size:12.5px">${T('币安显示跟单者合计盈亏','Binance-reported total copier PnL')}: <b class="up">${compact(C.binance_copier_pnl)} U</b></div></div></div></div>`}
function drawCopier(){const el=$('#cpChart');if(!el)return;const c=baseChart(el);charts.push(c);const C=D.copier_sim.series;
 const mk=k=>{const m=new Map();m.set(Math.floor(C[0].t_ms/1000)+SGT-3600,1);C.forEach(p=>m.set(Math.floor(p.t_ms/1000)+SGT,p[k]));return [...m.entries()].sort((a,b)=>a[0]-b[0]).map(([t,v])=>({time:t,value:v}))};
 const f={type:'custom',formatter:v=>v.toFixed(2)+'×'};
 c.addLineSeries({color:'#3b82f6',lineWidth:2,priceFormat:f}).setData(mk('copier_equity_gross'));
 c.addLineSeries({color:'#f0b90b',lineWidth:2,priceFormat:f}).setData(mk('copier_equity_net'));c.timeScale().fitContent();}
function bars(rows,opt){opt=opt||{};const mx=Math.max(...rows.map(r=>Math.abs(r.v)))||1;
 return `<div class="bars ${opt.center?'center':''}">${rows.map(r=>{const w=Math.abs(r.v)/mx*(opt.center?50:100);const col=r.c||(r.v>=0?'var(--up)':'var(--dn)');
  const st=opt.center?(r.v>=0?`left:50%;width:${w}%`:`right:50%;width:${w}%`):`left:0;width:${w}%`;
  return `<div class="row"><div class="lab" title="${esc(r.l)}">${esc(r.l)}</div><div class="track"><div class="fill" style="${st};background:${col}"></div></div><div class="val ${r.vc||''}">${r.t}</div></div>`}).join('')}</div>`}
function vbars(rows,color){const mx=Math.max(...rows.map(r=>r.v))||1;return `<div class="vbars">${rows.map(r=>`<div class="c" title="${esc(r.tip||'')}"><div class="b" style="height:${r.v/mx*100}%;background:${r.c||color||'var(--acc2)'}"></div><div class="t">${r.l}</div></div>`).join('')}</div>`}

function profile(S){const st=S.stats,H=D.histograms,O=S.orders,tf=S.timeframe_fit;
 const play=[[T('大级别找极端 / 找事件','Find extremes & catalysts on the higher timeframe'),T('1h/4h 走到反向极端（RSI超买超卖、布林反向轨外、反向突破20根极值）的入场占 35.5%，随机仅 24%；这类单胜率约 79%，贡献了几乎全部净利。同时盯美国数据、议息、黄仁勋/黑客/MSTR 这类事件。','35.5% of entries come with 1h/4h at an extreme against the trade (vs 24% at random); those win ~79% and make almost all net profit. He also trades catalysts: US data, FOMC, NVDA/hack/MSTR news.')],
  [T('小级别等放量启动再追','Wait for a low-timeframe volume ignition, then chase'),T('1m/5m 上“突破布林同向轨、突破前20根高低点、RSI顺势极端、振幅>1.5倍ATR”出现率是随机的 2.7–5 倍；入场前 1 小时价格已同向走了 72%。他说过“反弹 2%+ 才追的”。','On 1m/5m, band breaks, 20-bar breakouts, RSI extremes and >1.5×ATR bars are 2.7–5× more frequent than random; price had already moved his way in the prior hour 72% of the time. He has said: "chased only after a 2%+ bounce".')],
  [T('顺势加仓，不摊平','Pyramid into winners, never average down'),T(`10月以来 ${O.adds_total} 次加仓里 ${pct(O.adds_in_profit_share,0)} 发生在浮盈后；开仓约 23% 是限价挂单（多为抄底区间挂单）。`,`Since October, ${pct(O.adds_in_profit_share,0)} of ${O.adds_total} add-ons came while in profit; ~23% of opening orders are limits (mostly dip bids).`)],
  [T('重仓集中出手','Big, concentrated size'),T(`名义仓位中位数 ${compact(st.notional_quantiles['0.5'])} U，大单 400 万–1,400 万 U，而保证金约 55 万 U，实际杠杆常在 10–30 倍。`,`Median notional ${compact(st.notional_quantiles['0.5'])} U, big trades 4M–14M U on ~550k margin: effective leverage often 10–30×.`)],
  [T('主观止损，拿 1–3 天','Discretionary stops, ride 1–3 days'),T(`亏损单价格反向中位 ${st.loser_price_move_pct_quantiles['0.5']}%、分布很散，没有条件止损单，平仓几乎全是市价单。赚钱主要靠 4–12 小时和 1–3 天的单子。`,`Median adverse move on losers ${st.loser_price_move_pct_quantiles['0.5']}% with wide spread, no conditional stop orders, almost all market closes. Profit comes from 4–12h and 1–3 day holds.`)]];
 const hyp=[[T('事件/叙事驱动方向','Event/narrative-driven direction'),'h',T('推文大量提到事件；入场集中在美国数据/议息时段；入场时放量概率是随机的 2.5–2.8 倍。','Posts cite events constantly; entries cluster in US data/FOMC windows; volume spikes 2.5–2.8× baseline at entry.')],
  [T('分钟级动量突破作入场扳机','Minute-level momentum breakout trigger'),'mh',T('1m/5m 突破类条件 z 6–9；入场前 15–60 分钟已同向移动。','1m/5m breakout conditions z 6–9; price already moving his way 15–60 min before.')],
  [T('大级别反向极端 + 小级别确认','HTF exhaustion + LTF confirmation'),'m',T('1h/4h 反向极端条件 z 3.5–5，成立时胜率约 79%。','1h/4h against-extreme conditions z 3.5–5; ~79% win rate when true.')],
  [T('顺势加仓 + 少量限价单','Pyramiding + some limit bids'),'mh',T('订单数据直接支持：72% 加仓在浮盈后。','Directly supported by order data: 72% of adds in profit.')],
  [T('均线/MACD 交叉、日线 MA120 作信号','MA/MACD crosses, daily MA120 as signals'),'l',T('只略高于或低于基准；MACD 交叉成立时胜率反而更低。他看 MA120 判断大势，不按它下单。','Only marginally above/below baseline; MACD-cross trades win less. He watches MA120 for regime, not entries.')],
  [T('固定止损/固定盈亏比的机械系统','Mechanical fixed-stop / fixed-R system'),'l',T('亏损幅度分布很散，没有条件单。','Loss sizes widely spread, no conditional orders.')]];
 const cl={h:['c-h',T('高','High')],mh:['c-h',T('中高','Med-high')],m:['c-m',T('中','Medium')],l:['c-l',T('低','Low')]};
 // size buckets
 const nb=[[0,1e5,'<100K'],[1e5,3e5,'100–300K'],[3e5,1e6,'0.3–1M'],[1e6,3e6,'1–3M'],[3e6,1e7,'3–10M'],[1e7,1e12,'>10M']];
 const sz=nb.map(b=>{const tt=D.trades_table.filter(t=>t.notional_usdt>=b[0]&&t.notional_usdt<b[1]);return {l:b[2],n:tt.length,p:tt.reduce((a,t)=>a+t.pnl_usdt,0)}});
 const wd=T(['一','二','三','四','五','六','日'],['Mon','Tue','Wed','Thu','Fri','Sat','Sun']);
 return `<section id="profile"><h2>${T('二、策略画像（推断）','2 · Strategy profile (inference)')}</h2>
 <p class="sub">${T('一句话：大级别找极端和事件，小级别等放量启动时追进去；顺势加仓、重仓集中；主观止损，拿 1–3 天吃一段。收益严重依赖少数几笔大空单。','In one line: find extremes and catalysts on the higher timeframe, chase the volume ignition on the lower timeframe, pyramid into winners with heavy concentrated size, stop out by judgement and ride 1–3 day swings. Results depend on a few big shorts.')}</p>
 <div class="note">${T('你猜对了一半：<b>入场扳机在分钟级（1m/5m）</b>，但<b>持仓是小时到天级</b>（中位 15.5 小时）。他自己说：“我不信任单纯的 k 线，但是我也会通过 k 线判断市场结构和模糊的市场情绪。”','Half right: the <b>entry trigger is minute-level (1m/5m)</b>, but <b>holds are hours to days</b> (median 15.5h). In his words: "I don\'t trust candles alone, but I use them to judge market structure and fuzzy sentiment."')}</div>
 ${playbookCard(S)}<h3>${T('五步打法（细节）','The five-step playbook (detail)')}</h3><div class="grid g2 play">${play.map(p=>`<div class="card"><h4>${p[0]}</h4><p>${p[1]}</p></div>`).join('')}</div>
 <h3>${T('假设排名（按可信度）','Ranked hypotheses (by confidence)')}</h3>
 <div class="grid g2">${hyp.map((h,i)=>`<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><b>${i+1}. ${h[0]}</b><span class="conf ${cl[h[1]][0]}" style="flex:none">${cl[h[1]][1]}</span></div><div class="mut" style="font-size:13.5px;margin-top:4px">${h[2]}</div></div>`).join('')}</div>
 <div class="grid g2" style="margin-top:14px">
  <div class="card"><h3 style="margin-top:0">${T('持仓时长：盈亏与胜率','Hold time: PnL & win rate')}</h3>${bars(H.hold_hours.map(r=>({l:r.bucket,v:r.pnl,t:`${compact(r.pnl)}<div class="mut" style="font-size:10.5px">${r.n}${T('笔','')} · ${pct(r.win_rate,0)}</div>`,vc:cls(r.pnl)})),{center:true})}
   <div class="legend">${T('右侧小字：笔数 · 胜率。1 小时以内的单子整体亏钱；4–12 小时和 1–3 天最赚钱。','Small text: count · win rate. Sub-1h trades lose overall; 4–12h and 1–3d holds make the money.')}</div></div>
  <div class="card"><h3 style="margin-top:0">${T('入场时段（笔数）','Entry hour (count)')}</h3><div class="tabs" id="hrTabs"><button data-k="sgt" class="on">SGT ${T('笔数','count')}</button><button data-k="utc">UTC ${T('笔数','count')}</button><button data-k="wr">SGT ${T('胜率','win %')}</button></div><div id="hrBox">${hourBars('sgt')}</div>
   <div class="legend">${T('UTC 13–14 点＝美国数据公布/美股盘前开盘；UTC 19 点＝美联储议息。','UTC 13–14 = US data / pre-market & open; UTC 19 = FOMC.')}</div></div>
  <div class="card"><h3 style="margin-top:0">${T('设置杠杆：笔数 & 盈亏','Leverage setting: count & PnL')}</h3>${bars(H.leverage.map(r=>({l:parseFloat(r.leverage)+'x · '+r.n,v:r.pnl,t:compact(r.pnl),vc:cls(r.pnl)})),{center:true})}
   <div class="legend">${T('全部全仓。设置杠杆≠真实风险，见右侧仓位规模。','All cross margin. The setting is not real risk; see size.')}</div></div>
  <div class="card"><h3 style="margin-top:0">${T('名义仓位规模：笔数 & 盈亏','Notional size: count & PnL')}</h3>${bars(sz.map(r=>({l:r.l+' · '+r.n,v:r.p,t:compact(r.p),vc:cls(r.p)})),{center:true})}</div>
  <div class="card"><h3 style="margin-top:0">${T('星期分布（UTC）','Weekday (UTC)')}</h3>${bars(H.entry_weekday_utc.map(r=>({l:wd[r.weekday]+' · '+r.n,v:r.pnl,t:compact(r.pnl),vc:cls(r.pnl)})),{center:true})}</div>
  <div class="card"><h3 style="margin-top:0">${T('平仓价格变动分布（笔数）','Exit price move % (count)')}</h3>${vbars(Object.entries(H.price_move_pct_bins).map(([k,v])=>{const m=k.match(/\(([-\d.]+), ([-\d.]+)\]/);const lo=m?parseFloat(m[1]):0;return {l:m?(lo>=0?'+':'')+m[1]+'':k,v:v,c:lo>=0?'var(--up)':'var(--dn)',tip:k+': '+v}}))}
   <div class="legend">${T(`亏损单价格反向中位 ${st.loser_price_move_pct_quantiles['0.5']}%；盈利单顺向中位 +${st.winner_price_move_pct_quantiles['0.5']}%；盈利单最大浮亏中位 ${st.winners_mae_quantiles['0.5']}%。`,`Losers' median adverse move ${st.loser_price_move_pct_quantiles['0.5']}%; winners' median +${st.winner_price_move_pct_quantiles['0.5']}%; winners' median MAE ${st.winners_mae_quantiles['0.5']}%.`)}</div></div>
 </div>
 <div class="grid g3" style="margin-top:12px">
  <div class="card kpi"><div class="l">${T('订单类型（10月起）','Order types (since Oct)')}</div><div class="v">${T('市价','Market')} ${O.type_counts.MARKET} / ${T('限价','Limit')} ${O.type_counts.LIMIT}</div><div class="s">${T(`开仓 市价${O.type_by_action['open|MARKET']}/限价${O.type_by_action['open|LIMIT']} · 平仓 市价${O.type_by_action['close|MARKET']}/限价${O.type_by_action['close|LIMIT']}`,`Opens M${O.type_by_action['open|MARKET']}/L${O.type_by_action['open|LIMIT']} · Closes M${O.type_by_action['close|MARKET']}/L${O.type_by_action['close|LIMIT']}`)}</div></div>
  <div class="card kpi"><div class="l">${T('加仓在浮盈后','Adds made in profit')}</div><div class="v up">${pct(O.adds_in_profit_share,0)}</div><div class="s">${T(`${O.adds_total} 次加仓 · 中位 +${O.adds_move_quantiles['0.5']}%`,`${O.adds_total} adds · median +${O.adds_move_quantiles['0.5']}%`)}</div></div>
  <div class="card kpi"><div class="l">${T('执行方式（最近一周成交）','Execution (last week of fills)')}</div><div class="v">${S.fills.n_bursts} ${T('段','bursts')}</div><div class="s">${T(`每段中位 ${S.fills.median_fills_per_burst} 笔成交、多在同一秒：大市价单一次扫多档，不是分时下单。API 交易账户。`,`Median ${S.fills.median_fills_per_burst} fills per burst, mostly within one second: big market orders sweeping the book, not time-slicing. API-traded account.`)}</div></div>
 </div></section>`}
function playbookCard(S){const st=S.stats,O=S.orders;
 const cells=[
  [T('入场扳机','Entry trigger'),T('1m/5m 放量突破后追','Chase a 1m/5m volume breakout'),T('突破布林外轨、前20根高低点或RSI极端+放量；入场前1小时价格已同向走（72%）。','Band / 20-bar breakout or RSI extreme with volume; price already moved his way in the prior hour (72%).')],
  [T('周期','Timeframe'),T('看 1h/4h 找位置，1m/5m 下单','1h/4h for location, 1m/5m for timing'),T(`大级别找反向极端和事件；持仓中位 ${st.overall.median_hold_h}h，主要盈利来自 4h–3 天的单子。`,`Higher TF for exhaustion and catalysts; median hold ${st.overall.median_hold_h}h, profit mostly from 4h–3d holds.`)],
  [T('仓位','Sizing'),T(`名义中位 ${compact(st.notional_quantiles['0.5'])} U，大单 >1000 万`,`Median notional ${compact(st.notional_quantiles['0.5'])} U, big ones >10M`),T('全仓；真实杠杆常 10–30 倍（保证金约 55 万 U）。','Cross margin; effective leverage often 10–30× on ~550k margin.')],
  [T('加仓','Adds'),T(`顺势加仓 ${pct(O.adds_in_profit_share,0)}`,`${pct(O.adds_in_profit_share,0)} of adds in profit`),T('金字塔式加在盈利单上，不摊平；约 23% 开仓用限价挂单。','Pyramids into winners, never averages down; ~23% of opens are limit bids.')],
  [T('离场','Exits'),T('主观市价平仓','Discretionary market exits'),T(`没有条件止损单；止盈常挂整数关口。盈利单平均只吃到最大浮盈的 ${pct(st.exit_capture_median_winners,0)}。`,`No conditional stops; take-profits at round numbers. Winners capture ${pct(st.exit_capture_median_winners,0)} of max favourable move (median).`)],
  [T('风险','Risk'),T(`平仓曲线最大回撤 ${compact(st.max_drawdown_closed_usdt)} U`,`Closed-PnL max drawdown ${compact(st.max_drawdown_closed_usdt)} U`),T(`利润集中：去掉前 3 笔只剩 ${money(st.pnl_ex_top3)} U；单笔最差约亏余额 28%。`,`Concentrated: ex-top-3 PnL is ${money(st.pnl_ex_top3)} U; worst single trade ≈ −28% of balance.`)]];
 return `<div class="pb">${cells.map(c=>`<div><div class="k">${c[0]}</div><div class="h">${c[1]}</div><div class="d">${c[2]}</div></div>`).join('')}</div>`}
function hourBars(k){if(k==='wr'){const H=D.histograms.entry_hour_sgt;return vbars(H.map(r=>({l:r.hour%3===0?r.hour:'',v:r.n?r.win_rate*100:0,c:r.n?(r.win_rate>=.5?'var(--up)':'var(--dn)'):'transparent',tip:`${r.hour}:00 · ${r.n} · ${r.n?pct(r.win_rate,0):'–'}`})))+`<div class="legend">${T('柱高=胜率；样本少的时段（1–3 笔）不要过度解读。','Bar height = win rate; hours with 1–3 trades are noise.')}</div>`}
 const H=D.histograms[k==='utc'?'entry_hour_utc':'entry_hour_sgt'];return vbars(H.map(r=>({l:r.hour%3===0?r.hour:'',v:r.n,c:r.pnl>=0?'var(--up)':'var(--dn)',tip:`${r.hour}:00 · ${r.n} · ${compact(r.pnl)} U`})))+`<div class="legend"><span><i class="dot" style="background:var(--up)"></i>${T('该时段合计盈利','net profit in hour')}</span><span><i class="dot" style="background:var(--dn)"></i>${T('该时段合计亏损','net loss in hour')}</span></div>`}

function indicators(S){const tf=S.timeframe_fit,R=S.returns_profile;
 const tfs=['1m','5m','15m','1h','4h','1d'];
 const zc=z=>{const a=Math.abs(z);const c=a>=3?(z>0?'rgba(22,199,132,.22)':'rgba(234,57,67,.22)'):a>=2?'rgba(240,185,11,.15)':'transparent';return `<span class="pill-z" style="background:${c};color:${a>=3?(z>0?'var(--up)':'var(--dn)'):a>=2?'var(--acc)':'var(--mut)'}">${z.toFixed(1)}</span>`};
 const HZ=['5m','15m','1h','4h','12h','24h','72h'];
 return `<section id="indicators"><h2>${T('三、指标证据：分钟线还是小时线？','3 · Indicator evidence: minute or hourly charts?')}</h2>
 <p class="sub">${T('对每次入场取入场前最后一根已收盘K线，计算常用指标并按方向对齐，与同品种同时期约 6,000 个随机时点对比。','For each entry we take the last closed candle before entry, compute common indicators aligned to trade direction, and compare with ~6,000 random timestamps in the same symbols and period.')}</p>
 <div class="note">${T('<b>怎么看：</b>z 值表示入场时某条件比随机多出现多少。约做了 120 次检验，样本只有 '+NP()+' 笔且同一事件可能有多笔，<b>只有 z ≥ 3 才算比较可靠</b>，2–3 之间仅供参考。<b>自身冲击：</b>他和跟单资金（1,000 人、约 760 万 U，加上大量第三方信号同步）的下单本身会推动分钟级价格，他自己也说“开平仓只影响分钟级别行情”，所以入场后几分钟的有利走势不能全算作判断力。','<b>How to read:</b> z shows how much more often a condition appears at entry than at random. ~120 tests on only '+NP()+' (partly correlated) trades, so <b>only z ≥ 3 is reasonably solid</b>; 2–3 is suggestive. <b>Self-impact:</b> his orders plus copy capital (1,000 copiers, ~7.6M U, plus third-party signal mirrors) move minute-level prices — he admits "my opens and closes only move the minute chart" — so favourable moves right after entry are not all skill.')}</div>
 <ul class="take">
  <li>${T('<b>小级别看“顺势”：</b>1m/5m 上突破布林外轨、突破前 20 根高低点、RSI 顺势极端、放量，出现率是随机的 2.7–5 倍（z 6–9）。','<b>Low timeframe = with the move:</b> on 1m/5m, band breaks, 20-bar breakouts, RSI extremes in his direction and volume spikes are 2.7–5× more common than random (z 6–9).')}</li>
  <li>${T('<b>大级别看“反向极端”：</b>1h/4h 处在超买超卖、布林反向轨外时入场的单，胜率约 79%，几乎贡献了全部净利。','<b>Higher timeframe = against an extreme:</b> entries with 1h/4h overbought/oversold or outside the opposite band win ~79% and make almost all net profit.')}</li>
  <li>${T('<b>不是均线交易者：</b>EMA/MACD 交叉、日线 MA120 同侧都接近或低于随机。','<b>Not an MA trader:</b> EMA/MACD crosses and the daily MA120 side are at or below random.')}</li></ul>
 <h3>${T('热力图：每个条件在各周期的 z 值','Heatmap: z-score of each condition by timeframe')}</h3>
 <div class="tw" id="heatmap" style="margin-bottom:6px"></div>
 <div class="legend"><span><i class="dot" style="background:rgba(22,199,132,.7)"></i>${T('入场时明显更常见 (z≥3)','Much more common at entry (z≥3)')}</span><span><i class="dot" style="background:rgba(240,185,11,.5)"></i>2≤|z|<3</span><span><i class="dot" style="background:rgba(234,57,67,.7)"></i>${T('明显更少 (z≤−3)','Much rarer (z≤−3)')}</span></div>
 <div class="grid g2" style="margin-top:12px">
  <div class="card"><h3 style="margin-top:0">${T('各周期信号强度（平均 |z|）','Signal strength by timeframe (mean |z|)')}</h3>${bars(tfs.map(k=>({l:k,v:tf[k].mean_abs_z,t:tf[k].mean_abs_z.toFixed(2)+` · ${tf[k].n_sig_2}/${tf[k].n_tests}`,c:'var(--acc)'})))}
   <div class="legend">${T('右侧数字：平均|z| · |z|≥2 的条件数/检验数。越往大周期越接近随机 → 下单时机看分钟级。','Right: mean |z| · conditions with |z|≥2 / tests. Larger timeframes look closer to random → timing comes from minute charts.')}</div></div>
  <div class="card"><h3 style="margin-top:0">${T('入场前后价格（按方向对齐，中位%）','Price around entry (direction-aligned, median %)')}</h3>
   <div class="tw" style="border:0"><table><thead><tr><th>${T('窗口','Window')}</th><th class="r">${T('入场前','Before')}</th><th class="r">${T('同向占比','Share')}</th><th class="r">${T('入场后','After')}</th><th class="r">${T('同向占比','Share')}</th><th class="r hide-m">${T('随机','Random')}</th></tr></thead><tbody>
   ${HZ.map(h=>{const p=R.pre[h].entries,f=R.forward[h].entries;return `<tr><td>${h}</td><td class="r ${cls(p.median)}">${p.median>0?'+':''}${p.median}%</td><td class="r">${pct(p.pos_share,0)}</td><td class="r ${cls(f.median)}">${f.median>0?'+':''}${f.median}%</td><td class="r">${pct(f.pos_share,0)}</td><td class="r hide-m mut">${R.forward[h].baseline.median}%</td></tr>`}).join('')}</tbody></table></div>
   <div class="legend">${T('入场前 5 分钟到 1 小时价格已朝他的方向走（约 72%）→ 等启动后追，不提前埋伏。','In the 5–60 min before entry price already moved his way (~72%) → he chases after ignition rather than pre-positioning.')}</div></div>
 </div>
 <h3>${T('组合假设检验','Composite hypotheses')}</h3>
 <div class="tw"><table><thead><tr><th>${T('假设','Hypothesis')}</th><th class="r">${T('入场','Entry')}</th><th class="r">${T('随机','Random')}</th><th class="r hide-m">${T('倍数','Lift')}</th><th class="r">z</th><th class="r">${T('成立时胜率','Win% if true')}</th><th class="r hide-m">${T('成立时盈亏','PnL if true')}</th></tr></thead><tbody>
 ${D.hypotheses_stats.map(h=>`<tr><td style="white-space:normal;min-width:150px">${esc(T(h.desc_zh,h.desc_en))}</td><td class="r">${pct(h.entry_rate)}</td><td class="r mut">${pct(h.baseline_rate)}</td><td class="r hide-m">${h.lift}×</td><td class="r">${zc(h.z)}</td><td class="r">${pct(h.winrate_true,0)}</td><td class="r hide-m ${cls(h.pnl_true)}">${compact(h.pnl_true)}</td></tr>`).join('')}</tbody></table></div>
 <h3>${T('单项条件排名','Single-condition ranking')}</h3>
 <div class="filters"><div class="tabs" id="indTf" style="margin:0"><button data-k="all" class="on">${T('全部','All')}</button>${tfs.map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div>
  <label class="chip" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" id="indSolid" checked style="margin:0"> ${T('只看 |z|≥3','Only |z|≥3')}</label></div>
 <div class="tw tall" id="indTable"></div>
 <div class="legend"><span><i class="dot" style="background:var(--acc)"></i>${T('入场时出现率','At entry')}</span><span><i class="dot" style="background:#4b5674"></i>${T('随机基准','Random baseline')}</span></div>
 </section>`}
function heatmap(){const tfs=['1m','5m','15m','1h','4h','1d'];const keys=Object.keys(COND);const I={};D.indicator_stats.forEach(r=>{I[r.condition+'|'+r.timeframe]=r});
 const col=z=>{if(z==null)return 'transparent';const a=Math.min(Math.abs(z),8);if(Math.abs(z)<2)return 'rgba(93,103,128,.12)';const al=(.25+a/8*.6).toFixed(2);return Math.abs(z)<3?`rgba(240,185,11,${(.2+a/8*.3).toFixed(2)})`:(z>0?`rgba(22,199,132,${al})`:`rgba(234,57,67,${al})`)};
 const rows=keys.map(k=>({k,max:Math.max(...tfs.map(t=>Math.abs((I[k+'|'+t]||{}).z||0)))})).sort((a,b)=>b.max-a.max);
 return `<table class="hm"><thead><tr><th style="text-align:left;position:sticky;left:0;background:var(--card);z-index:2">${T('条件','Condition')}</th>${tfs.map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${rows.map(({k})=>`<tr><td class="n">${esc(condName(k))}</td>${tfs.map(t=>{const r=I[k+'|'+t];return `<td class="z" style="background:${col(r&&r.z)};color:${r&&Math.abs(r.z)>=2?'#fff':'var(--dim)'}" title="${r?`${t} · ${pct(r.entry_rate,0)} vs ${pct(r.baseline_rate,0)}`:''}">${r?r.z.toFixed(1):'·'}</td>`}).join('')}</tr>`).join('')}</tbody></table>`}
function indTable(tf,solid){const zc=z=>{const a=Math.abs(z);return `<span class="pill-z" style="background:${a>=3?(z>0?'rgba(22,199,132,.22)':'rgba(234,57,67,.22)'):a>=2?'rgba(240,185,11,.15)':'transparent'};color:${a>=3?(z>0?'var(--up)':'var(--dn)'):a>=2?'var(--acc)':'var(--mut)'}">${z.toFixed(1)}</span>`};
 const rows=D.indicator_stats.filter(r=>(tf==='all'||r.timeframe===tf)&&(!solid||Math.abs(r.z)>=3));
 return `<table><thead><tr><th>TF</th><th>${T('条件','Condition')}</th><th style="min-width:140px">${T('入场 vs 随机','Entry vs random')}</th><th class="r hide-m">${T('倍数','Lift')}</th><th class="r">z</th><th class="r hide-m">${T('成立时胜率','Win% if true')}</th></tr></thead><tbody>
 ${rows.map(r=>`<tr><td>${r.timeframe}</td><td style="white-space:normal;min-width:150px">${esc(T(r.desc_zh,r.desc_en))}</td><td><div style="display:grid;gap:2px"><div style="height:7px;border-radius:3px;background:var(--acc);width:${Math.max(2,r.entry_rate*100)}%"></div><div style="height:7px;border-radius:3px;background:#4b5674;width:${Math.max(2,r.baseline_rate*100)}%"></div></div><div class="mut" style="font-size:11px">${pct(r.entry_rate,0)} / ${pct(r.baseline_rate,0)}</div></td><td class="r hide-m">${r.lift}×</td><td class="r">${zc(r.z)}</td><td class="r hide-m">${pct(r.winrate_when_true,0)}</td></tr>`).join('')||`<tr><td colspan="6" class="mut">–</td></tr>`}</tbody></table>`}

let SORT={k:'opened_ms',d:-1};let FILT={sym:'',side:'',res:'',q:''};
function tradesSec(){const syms=[...new Set(D.trades_table.map(t=>t.asset))].sort();
 return `<section id="trades"><h2>${T('四、交易明细（'+NP()+' 笔）','4 · Trade explorer ('+NP()+' positions)')}</h2><p class="sub">${T('点任意一行查看 K 线回放：进场、出场与加减仓标记，可切换 5m/15m/1h/4h。时间为新加坡时间。','Tap a row for a candlestick replay with entry, exit and add/reduce markers; switch 5m/15m/1h/4h. Times in SGT.')}</p>
 <div class="filters"><select id="fSym"><option value="">${T('全部品种','All symbols')}</option>${syms.map(s=>`<option>${esc(s)}</option>`).join('')}</select>
 <select id="fSide"><option value="">${T('多空','Side')}</option><option value="Long">${T('多','Long')}</option><option value="Short">${T('空','Short')}</option></select>
 <select id="fRes"><option value="">${T('盈亏','Result')}</option><option value="w">${T('盈利','Win')}</option><option value="l">${T('亏损','Loss')}</option></select>
 <input id="fQ" placeholder="${T('搜索日期/品种…','Search date/symbol…')}"><span class="mut" id="fCount" style="font-size:13px"></span></div>
 <div class="tw tall sticky1" id="tradeTable"></div></section>`}
function tradeRows(){let r=D.trades_table.filter(t=>(!FILT.sym||t.asset===FILT.sym)&&(!FILT.side||t.side===FILT.side)&&(!FILT.res||(FILT.res==='w'?t.pnl_usdt>0:t.pnl_usdt<=0))&&(!FILT.q||(t.opened_sgt+' '+t.symbol).toLowerCase().includes(FILT.q.toLowerCase())));
 r.sort((a,b)=>{const x=a[SORT.k],y=b[SORT.k];return (typeof x==='string'?x.localeCompare(y):(x??-1e18)-(y??-1e18))*SORT.d});return r}
function tradeTable(){const rows=tradeRows();$('#fCount').textContent=T(`${rows.length} 笔 · 合计 ${money(rows.reduce((a,t)=>a+t.pnl_usdt,0))} U`,`${rows.length} trades · total ${money(rows.reduce((a,t)=>a+t.pnl_usdt,0))} U`);
 const cols=[['opened_ms',T('开仓(SGT)','Opened (SGT)')],['asset',T('品种','Symbol')],['side',T('方向','Side')],['hold_hours',T('持仓h','Hold h'),1],['leverage',T('杠杆','Lev'),1],['notional_usdt',T('名义U','Notional'),1,'hide-m'],['price_move_pct',T('价格%','Move %'),1],['pnl_usdt',T('盈亏U','PnL U'),1],['mae_pct','MAE%',1,'hide-m'],['mfe_pct','MFE%',1,'hide-m']];
 $('#tradeTable').innerHTML=`<table><thead><tr>${cols.map(c=>`<th class="sort ${c[2]?'r':''} ${c[3]||''} ${SORT.k===c[0]?(SORT.d>0?'asc':'desc'):''}" data-k="${c[0]}">${c[1]}</th>`).join('')}</tr></thead><tbody>
 ${rows.map(t=>`<tr class="click" data-id="${t.position_id}"><td>${t.opened_sgt.slice(2,16)}</td><td><b>${esc(t.asset)}</b></td><td class="${t.side==='Long'?'up':'dn'}">${t.side==='Long'?T('多','Long'):T('空','Short')}</td><td class="r">${fmt(t.hold_hours,1)}</td><td class="r">${t.leverage}x</td><td class="r hide-m">${compact(t.notional_usdt)}</td><td class="r ${cls(t.price_move_pct)}">${t.price_move_pct.toFixed(2)}</td><td class="r ${cls(t.pnl_usdt)}"><b>${money(t.pnl_usdt)}</b></td><td class="r hide-m dn">${t.mae_pct!=null?t.mae_pct.toFixed(2):'–'}</td><td class="r hide-m up">${t.mfe_pct!=null?t.mfe_pct.toFixed(2):'–'}</td></tr>`).join('')}</tbody></table>`;
 $('#tradeTable').querySelectorAll('th.sort').forEach(th=>th.onclick=()=>{const k=th.dataset.k;SORT=SORT.k===k?{k,d:-SORT.d}:{k,d:-1};tradeTable()});
 $('#tradeTable').querySelectorAll('tr.click').forEach(tr=>tr.onclick=()=>openTrade(tr.dataset.id));}

function sides(S){const st=S.stats;const sy=st.by_symbol.slice().sort((a,b)=>b.pnl-a.pnl);
 const tt=D.trades_table.slice().sort((a,b)=>b.pnl_usdt-a.pnl_usdt);const tot=st.overall.pnl;
 let c=0;const contrib=tt.slice(0,10).map(t=>{c+=t.pnl_usdt;return t});
 const card=(n,o,col)=>`<div class="card"><div class="l mut" style="font-size:13px">${n}</div><div style="font-size:24px;font-weight:700" class="${cls(o.pnl)}">${money(o.pnl)} U</div><div class="mut" style="font-size:13px">${o.n} ${T('笔','trades')} · ${T('胜率','win')} ${pct(o.win_rate)} · PF ${o.profit_factor} · ${T('持仓中位','median hold')} ${o.median_hold_h}h</div>
   <div class="mut" style="font-size:12.5px">${T('平均盈利','avg win')} ${fmt(o.avg_win)} · ${T('平均亏损','avg loss')} ${fmt(o.avg_loss)}</div></div>`;
 const bc=st.by_class;const cn={crypto:T('加密','Crypto'),us_stock:T('美股/韩股永续','US/KR stock perps'),commodity:T('商品','Commodities')};
 return `<section id="sides"><h2>${T('五、多空、品种与集中度','5 · Long vs short, symbols & concentration')}</h2><p class="sub">${T('做空是他真正赚钱的地方；利润高度集中在少数几笔大单。','Shorts are where he actually makes money; profit is concentrated in a few big trades.')}</p>
 <div class="grid g2">${card(T('空单','Shorts'),st.short)}${card(T('多单','Longs'),st.long)}</div>
 <div class="grid g3" style="margin-top:12px">${Object.keys(bc).map(k=>`<div class="card kpi"><div class="l">${cn[k]||k}</div><div class="v ${cls(bc[k].pnl)}">${money(bc[k].pnl)}</div><div class="s">${bc[k].n} ${T('笔','trades')} · ${T('胜率','win')} ${pct(bc[k].win_rate)}</div></div>`).join('')}</div>
 <div class="grid g2" style="margin-top:12px">
  <div class="card"><h3 style="margin-top:0">${T('各品种盈亏','PnL by symbol')}</h3>${bars(sy.map(r=>({l:r.symbol.replace('USDT','')+' · '+r.n,v:r.pnl,t:compact(r.pnl),vc:cls(r.pnl)})),{center:true})}</div>
  <div class="card"><h3 style="margin-top:0">${T('集中度','Concentration')}</h3>
   <div class="grid g2" style="gap:8px"><div class="card kpi"><div class="l">${T('最好一笔占比','Top-1 share')}</div><div class="v acc">${pct(st.top1_share_of_pnl)}</div></div><div class="card kpi"><div class="l">${T('去掉前3笔','Ex top-3')}</div><div class="v">${money(st.pnl_ex_top3)}</div></div></div>
   <h3>${T('盈利前 10 笔（累计占总盈利）','Top 10 winners (cumulative share of total)')}</h3>
   ${bars((()=>{let s=0;return contrib.map(t=>{s+=t.pnl_usdt;return {l:t.opened_sgt.slice(5,10)+' '+t.asset+(t.side==='Long'?'↑':'↓'),v:s/tot,t:pct(s/tot,0),c:'var(--acc)'}})})())}
   <h3>${T('亏损最多 5 笔','Worst 5 losers')}</h3>
   ${bars(tt.slice(-5).reverse().map(t=>({l:t.opened_sgt.slice(5,10)+' '+t.asset+(t.side==='Long'?'↑':'↓'),v:t.pnl_usdt,t:compact(t.pnl_usdt),vc:'dn'})))}</div>
 </div>
 <h3>${T('按月','By month')}</h3>
 <div class="tw"><table><thead><tr><th>${T('月份','Month')}</th><th class="r">${T('笔数','N')}</th><th class="r">${T('胜率','Win')}</th><th class="r">${T('盈亏 U','PnL U')}</th><th class="r hide-m">${T('名义中位数','Median notional')}</th></tr></thead><tbody>
 ${Object.entries(st.by_month).map(([m,v])=>`<tr><td>${m}</td><td class="r">${v.n}</td><td class="r">${pct(v.win_rate)}</td><td class="r ${cls(v.pnl)}">${money(v.pnl)}</td><td class="r hide-m">${compact(v.median_notional)}</td></tr>`).join('')}</tbody></table></div></section>`}

function posts(){return `<section id="posts"><h2>${T('六、他的推文与数据下载','6 · His X posts & downloads')}</h2><p class="sub">${T('@thankUcrypto 2026-09-15 至 11-30 的 110 条推文（关键词检索+抽样）。高亮点为与交易思路相关的推文。','110 posts by @thankUcrypto, Sep 15–Nov 30 (keyword search + sample). Highlighted dots mark strategy-relevant posts.')}</p>
 <div class="grid g2" style="align-items:start">
 <div><div class="filters"><label class="chip" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" id="pRel" checked style="margin:0"> ${T('只看交易相关','Strategy-relevant only')}</label><span class="mut" style="font-size:12px">${T('原文为中文','Posts are in Chinese')}</span></div>
 <div class="tl tw tall" id="postList" style="padding:14px 14px 4px 30px"></div></div>
 <div>${xTimingCard()}<h3>${T('数据下载','Downloads')}</h3><div class="dl">
  <a href="downloads/analysis_zh.md" download>analysis_zh.md<span>${T('完整中文分析报告','Full report (Chinese)')}</span></a>
  <a href="downloads/analysis_en.md" download>analysis_en.md<span>${T('完整英文分析报告','Full report (English)')}</span></a>
  <a href="downloads/positions.csv" download>positions.csv<span>${T(''+NP()+' 笔仓位 + 各周期指标快照',''+NP()+' positions + indicator snapshots')}</span></a>
  <a href="downloads/orders.csv" download>orders.csv<span>${T('268 条订单（10/1 起）','268 orders (since Oct 1)')}</span></a>
  <a href="downloads/fills.csv" download>fills.csv<span>${T('6,050 笔逐笔成交','6,050 fills')}</span></a>
  <a href="downloads/transfers.csv" download>transfers.csv<span>${T('16 笔资金划转','16 transfers')}</span></a>
  <a href="data/summary.json" download>summary.json<span>${T('汇总统计','Summary stats')}</span></a>
  <a href="data/indicator_stats.json" download>indicator_stats.json<span>${T('指标 vs 基准','Indicators vs baseline')}</span></a>
  <a href="data/x_posts.json" download>x_posts.json<span>${T('推文','Posts')}</span></a>
 </div>
 <div class="note">${T('方法局限：只有 7/31 之后的 '+NP()+' 笔仓位；入场参考价用首笔成交所在 1 分钟K线开盘价近似；推文只是抽样。','Limitations: only '+NP()+' positions after Jul 31; entry reference price approximated by the open of the first fill\'s 1-minute candle; posts are a sample.')}</div></div>
 </div></section>`}
function xTimingCard(){const X=D.summary.x_timing;if(!X)return '';
 return `<div class="card"><h3 style="margin-top:0">${T('开仓和发推谁先？','Trade first or post first?')}</h3><div class="grid g2" style="gap:8px">
 <div class="card kpi"><div class="l">${T('开仓前后 2 小时内有推文','Entries with a post within ±2h')}</div><div class="v">${pct(X.share_within_2h,0)}</div><div class="s">${T('随机时间点','Random times')} ${pct(X.baseline_share_within_2h,0)}</div></div>
 <div class="card kpi"><div class="l">${T('其中推文发在开仓之后','…of which posted after entry')}</div><div class="v acc">${pct(X.posted_after_share,0)}</div><div class="s">${T('间隔中位','median gap')} ${Math.round(X.median_abs_lag_min)} ${T('分钟','min')}</div></div></div>
 <div class="legend" style="margin-top:8px">${T(`基于 9/15 以后的 ${X.n_entries_covered} 笔开仓。他通常<b>先下单、再发推解释</b>，推文不适合当提前信号。推文是抽样，比例只是下限。`,`Based on ${X.n_entries_covered} entries after Sep 15. He usually <b>trades first, then explains</b>; posts are not a leading signal. Posts are a sample, so shares are lower bounds.`)}</div></div>`}
function postList(rel){const ps=D.x_posts.filter(p=>!rel||p.strategy_relevant).slice().reverse();
 return ps.map(p=>`<div class="post ${p.strategy_relevant?'rel':''}"><div class="meta"><span>${p.created_sgt} SGT</span><a href="${esc(p.url)}" target="_blank" rel="noopener">${T('原推','Open')} ↗</a></div><div class="txt">${esc(p.text)}</div><div class="mut" style="font-size:11.5px;margin-top:3px">♥ ${fmt(p.metrics&&p.metrics.like_count)} · 👁 ${compact((p.metrics&&p.metrics.impression_count)||0)}</div></div>`).join('')}

function drawEquity(k){const el=$('#eqChart');if(!el)return;if(el._c){try{el._c.remove()}catch(e){};const i=charts.indexOf(el._c);if(i>=0)charts.splice(i,1)}
 const c=baseChart(el);el._c=c;charts.push(c);const E=D.equity_curve;let data=[];
 const cv=E.curve_v2||[];const ser=key=>{const m=new Map();m.set(Math.floor(cv[0].t_ms/1000)+SGT-3600,0);cv.forEach(p=>m.set(Math.floor(p.t_ms/1000)+SGT,p[key]));return [...m.entries()].sort((a,b)=>a[0]-b[0]).map(([t,v])=>({time:t,value:v}))};
 if(k==='closed'){data=ser('cum_pnl');const s2=c.addLineSeries({color:'#8a94a8',lineWidth:2,lineStyle:2,priceLineVisible:false,lastValueVisible:true,priceFormat:{type:'custom',formatter:v=>compact(v)}});s2.setData(ser('cum_pnl_ex_top3'))}
 else if(k==='dd'){const s=c.addAreaSeries({lineColor:'#ea3943',topColor:'rgba(234,57,67,0)',bottomColor:'rgba(234,57,67,.35)',lineWidth:2,invertFilledArea:true,priceFormat:{type:'custom',formatter:v=>compact(v)}});s.setData(ser('drawdown'));c.timeScale().fitContent();$('#eqLegend').innerHTML=T('已平仓累计盈亏相对历史高点的回撤（USDT）。','Drawdown of cumulative closed PnL from its running peak (USDT).');return}
 else{const arr=k==='daily'?E.binance_daily.pnl_180d:E.binance_daily.roi_180d;data=arr.map(p=>({time:Math.floor(p.dateTime/1000)+SGT,value:p.value}))}
 const s=c.addAreaSeries({lineColor:'#f0b90b',topColor:'rgba(240,185,11,.35)',bottomColor:'rgba(240,185,11,0)',lineWidth:2,priceFormat:{type:'custom',formatter:v=>k==='roi'?v.toFixed(0)+'%':compact(v)}});
 s.setData(data);c.timeScale().fitContent();
 $('#eqLegend').innerHTML=k==='closed'?`<span><i class="dot" style="background:#f0b90b"></i>${T('全部仓位','All positions')}</span><span><i class="dot" style="background:#8a94a8"></i>${T('去掉最赚钱的 3 笔','Excluding the 3 best trades')}</span><span>${T('时间 SGT','Times SGT')}</span>`:T('币安官方日度数据（时间 SGT）。收益率因起始本金只有1万U、之后多次出入金而严重失真，看绝对盈亏更有意义。','Binance daily data (SGT). ROI is distorted by a 10k start and later large transfers; absolute PnL is more meaningful.');}

function aggregate(bars,sec){const out=[];let cur=null;for(const b of bars){const t=Math.floor(b[0]/1000/sec)*sec;if(!cur||cur.t!==t){if(cur)out.push(cur);cur={t,o:+b[1],h:+b[2],l:+b[3],c:+b[4],v:+b[5]}}else{cur.h=Math.max(cur.h,+b[2]);cur.l=Math.min(cur.l,+b[3]);cur.c=+b[4];cur.v+=+b[5]}}if(cur)out.push(cur);return out}
const KL={};let CUR=null,TF='15m';
function openTrade(id){const t=D.trades_table.find(x=>x.position_id===id);if(!t)return;CUR=t;
 $('#modal').hidden=false;document.body.style.overflow='hidden';
 $('#modalTitle').innerHTML=`${esc(t.asset)} <span class="${t.side==='Long'?'up':'dn'}">${t.side==='Long'?T('多','Long'):T('空','Short')}</span> · <span class="${cls(t.pnl_usdt)}">${money(t.pnl_usdt)} U</span><div class="mut" style="font-size:12.5px;font-weight:400">${t.opened_sgt} → ${t.closed_sgt} SGT</div>`;
 
 const sig=t.signals||{};
 $('#modalBody').innerHTML=`<div class="kv">
  <div><div class="l">${T('均价 进/出','Avg entry/exit')}</div><div class="v">${fmt(t.avg_entry,4)} / ${fmt(t.avg_exit,4)}</div></div>
  <div><div class="l">${T('持仓','Hold')}</div><div class="v">${fmt(t.hold_hours,1)}h</div></div>
  <div><div class="l">${T('名义 / 杠杆','Notional / lev')}</div><div class="v">${compact(t.notional_usdt)} · ${t.leverage}x</div></div>
  <div><div class="l">${T('价格变动','Price move')}</div><div class="v ${cls(t.price_move_pct)}">${t.price_move_pct.toFixed(2)}%</div></div>
  <div><div class="l">MAE / MFE</div><div class="v"><span class="dn">${t.mae_pct??'–'}%</span> / <span class="up">${t.mfe_pct??'–'}%</span></div></div>
  <div><div class="l">${T('入场前 15m / 1h','Before 15m / 1h')}</div><div class="v">${t.pre_15m_pct??'–'}% / ${t.pre_1h_pct??'–'}%</div></div>
  <div><div class="l">${T('入场后 1h / 4h / 24h','After 1h / 4h / 24h')}</div><div class="v">${t.fwd_1h_pct??'–'} / ${t.fwd_4h_pct??'–'} / ${t.fwd_24h_pct??'–'}%</div></div>
  <div><div class="l">${T('开/平订单数','Open/close orders')}</div><div class="v">${t.n_open_orders??'–'} / ${t.n_close_orders??'–'}</div></div></div>
  <h3>${T('入场时成立的条件（按方向对齐）','Conditions true at entry (direction-aligned)')}</h3>
  ${['1m','5m','15m','1h','4h','1d'].map(k=>`<div><b style="font-size:12.5px">${k}</b> · RSI ${sig&&t.values&&t.values[k]?t.values[k].rsi:'–'}<div class="sig">${(sig[k]||[]).map(c=>`<span>${esc(condName(c))}</span>`).join('')||'<span>–</span>'}</div></div>`).join('')}
  ${t.n_open_orders==null?`<div class="mut" style="font-size:12px">${T('订单明细只覆盖 10/1 之后，此笔没有加减仓标记。','Order detail only covers Oct 1 onward; no add/reduce markers for this trade.')}</div>`:''}`;
 $('#chartLegend').innerHTML=`<span><i class="dot" style="background:#16c784"></i>${T('开/加仓','Open/add')}</span><span><i class="dot" style="background:#ea3943"></i>${T('平/减仓','Close/reduce')}</span><span><i class="dot" style="background:#f0b90b"></i>${T('均价线','Avg price lines')}</span><span>${T('时间 SGT','Times SGT')}</span>`;
 const go=()=>{const k=KL[id];const tfs=(k.bars['1m']?['1m']:[]).concat(['5m','15m','1h','4h']);if(!tfs.includes(TF))TF=t.hold_hours<6&&k.bars['1m']?'1m':'15m';
  $('#tfRow').innerHTML=tfs.map(x=>`<button data-k="${x}" class="${x===TF?'on':''}">${x}</button>`).join('');
  $('#tfRow').querySelectorAll('button').forEach(b=>b.onclick=()=>{TF=b.dataset.k;$('#tfRow').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));drawTrade()});drawTrade()};
 $('#tfRow').innerHTML='';const tc=$('#tradeChart');if(tc._c){try{tc._c.remove()}catch(e){};tc._c=null}
 if(KL[id])go();else{tc.innerHTML='<div class="loading">Loading…</div>';fetch('data/k/'+id+'.json').then(r=>r.json()).then(j=>{KL[id]=j;if(CUR!==t)return;tc.innerHTML='';go()}).catch(e=>{console.error(e);tc.innerHTML='<div class="loading">–</div>'})}}
function drawTrade(){const t=CUR,el=$('#tradeChart');if(el._c){try{el._c.remove()}catch(e){};el._c=null}
 const k=KL[t.position_id];if(!k){el.innerHTML='<div class="loading">–</div>';return}
 const src=TF==='1m'?k.bars['1m']:(TF==='5m'||TF==='15m')?k.bars['5m']:k.bars['1h'];const sec={'1m':60,'5m':300,'15m':900,'1h':3600,'4h':14400}[TF];
 const bars=aggregate(src,sec).map(b=>({time:b.t+SGT,open:b.o,high:b.h,low:b.l,close:b.c,v:b.v}));
 const c=baseChart(el,{localization:{priceFormatter:p=>p>=1000?p.toFixed(1):p>=1?p.toFixed(3):p.toPrecision(4)}});el._c=c;
 const s=c.addCandlestickSeries({upColor:'#16c784',downColor:'#ea3943',borderVisible:false,wickUpColor:'#16c784',wickDownColor:'#ea3943'});s.setData(bars);
 const vol=c.addHistogramSeries({priceScaleId:'v',priceFormat:{type:'volume'},color:'rgba(59,130,246,.35)',lastValueVisible:false,priceLineVisible:false});c.priceScale('v').applyOptions({scaleMargins:{top:.82,bottom:0}});
 vol.setData(bars.map(b=>({time:b.time,value:b.v,color:b.close>=b.open?'rgba(22,199,132,.3)':'rgba(234,57,67,.3)'})));
 const times=bars.map(b=>b.time);const snap=ms=>{const x=Math.floor(ms/1000)+SGT;let lo=0,hi=times.length-1;if(!times.length)return x;if(x<=times[0])return times[0];while(lo<hi){const m=(lo+hi+1)>>1;if(times[m]<=x)lo=m;else hi=m-1}return times[lo]};
 const L=t.side==='Long';const mk=[];
 const om=D.order_markers[t.position_id]||[];
 if(om.length){om.forEach(o=>{const open=o[1]==='open';const buy=o[5]==='BUY';mk.push({time:snap(o[0]),position:buy?'belowBar':'aboveBar',color:open?'#16c784':'#ea3943',shape:buy?'arrowUp':'arrowDown',text:(open?T('开','O'):T('平','C'))+(o[2]==='LIMIT'?'L':'')})})}
 else{mk.push({time:snap(t.opened_ms),position:L?'belowBar':'aboveBar',color:'#16c784',shape:L?'arrowUp':'arrowDown',text:T('开仓','Entry')});mk.push({time:snap(t.closed_ms),position:L?'aboveBar':'belowBar',color:'#ea3943',shape:L?'arrowDown':'arrowUp',text:T('平仓','Exit')})}
 mk.sort((a,b)=>a.time-b.time);s.setMarkers(mk);
 s.createPriceLine({price:t.avg_entry,color:'#f0b90b',lineWidth:1,lineStyle:2,axisLabelVisible:true,title:T('进','In')});
 s.createPriceLine({price:t.avg_exit,color:'#a78bfa',lineWidth:1,lineStyle:2,axisLabelVisible:true,title:T('出','Out')});
 // focus range on the trade
 const a=snap(t.opened_ms),b=snap(t.closed_ms);const pad=Math.max((b-a)*0.4,sec*30);
 c.timeScale().setVisibleRange({from:Math.max(times[0],a-pad),to:Math.min(times[times.length-1],b+pad)});}
$('#toTop')&&($('#toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'}));
function closeModal(){$('#modal').hidden=true;document.body.style.overflow='';const el=$('#tradeChart');if(el._c){try{el._c.remove()}catch(e){};el._c=null}}
$('#modalClose').onclick=closeModal;$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});

function bindAll(){
 $('#eqTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#eqTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));drawEquity(b.dataset.k)});
 $('#hrTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#hrTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('#hrBox').innerHTML=hourBars(b.dataset.k)});
 $('#heatmap').innerHTML=heatmap();let itf='all';const ri=()=>$('#indTable').innerHTML=indTable(itf,$('#indSolid').checked);
 $('#indTf').querySelectorAll('button').forEach(b=>b.onclick=()=>{itf=b.dataset.k;$('#indTf').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));ri()});$('#indSolid').onchange=ri;ri();
 const f=()=>{FILT={sym:$('#fSym').value,side:$('#fSide').value,res:$('#fRes').value,q:$('#fQ').value.trim()};tradeTable()};['#fSym','#fSide','#fRes'].forEach(s=>$(s).onchange=f);$('#fQ').oninput=f;tradeTable();
 const pr=()=>$('#postList').innerHTML=postList($('#pRel').checked);$('#pRel').onchange=pr;pr();
 const links=[...document.querySelectorAll('#nav a')];const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
 window.onscroll=()=>{$('#toTop').hidden=scrollY<900;let i=0;secs.forEach((s,j)=>{if(s&&s.getBoundingClientRect().top<140)i=j});links.forEach((a,j)=>a.classList.toggle('on',j===i))};window.onscroll();
}
})();
