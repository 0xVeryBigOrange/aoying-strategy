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
const SGT=8*3600;const ASOF=()=>(D.summary.generated_sgt||'').slice(0,16)+' (UTC+8)';const MD=x=>+x.slice(5,7)+'/'+ +x.slice(8,10);const ME=x=>['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+x.slice(5,7)]+' '+ +x.slice(8,10);const NP=()=>D.trades_table.length;const R0=()=>D.trades_table.reduce((a,t)=>t.opened_sgt<a?t.opened_sgt:a,'9').slice(0,10);const R1=()=>D.trades_table.reduce((a,t)=>t.closed_sgt>a?t.closed_sgt:a,'0').slice(0,10);
const sgtMs=s=>Date.parse(s.replace(' ','T')+'+08:00');

const FILES=['summary','equity_curve','histograms','indicator_stats','hypotheses_stats','trades_table','order_markers','copier_sim','x_timing','posts_trades','px/_index','extras','latest'];
const OPT=['okx','disclosures'];Promise.all([...FILES.map(f=>fetch('data/'+f+'.json').then(r=>r.json())),...OPT.map(f=>fetch('data/'+f+'.json').then(r=>r.ok?r.json():null).catch(()=>null))]).then(a=>{FILES.forEach((f,i)=>D[f.replace('px/_index','px_index')]=a[i]);OPT.forEach((f,i)=>D[f]=a[FILES.length+i]);D.x_posts=[];
  D.trades_table.forEach(t=>{t.opened_ms=sgtMs(t.opened_sgt);t.closed_ms=sgtMs(t.closed_sgt)});render();}).catch(e=>{$('#app').innerHTML='<div class="loading">Failed to load data: '+esc(e)+'</div>';console.error(e)});

document.querySelectorAll('.lang button').forEach(b=>b.onclick=()=>{LANG=b.dataset.lang;localStorage.setItem('aoying_lang',LANG);
  const u=new URL(location.href);if(LANG==='en'||VIEW!=='aoying')u.searchParams.set('lang',LANG);else u.searchParams.delete('lang');history.replaceState(null,'',u);render();});

const COND={ema9_21:['EMA9/21 同向','EMA9 vs EMA21 aligned'],ema_cross3:['EMA9/21 近3根同向交叉','EMA9/21 cross (3 bars)'],above_ema50:['价格在EMA50同向侧','Price vs EMA50 aligned'],above_ema200:['价格在EMA200同向侧','Price vs EMA200 aligned'],above_ma120:['价格在MA120同向侧','Price vs MA120 aligned'],rsi_side:['RSI 同向(>50/<50)','RSI on trade side of 50'],rsi_extreme_with:['RSI 顺势极端(追)','RSI extreme with trade (chase)'],rsi_extreme_against:['RSI 逆势极端(抄底摸顶)','RSI extreme against trade (fade)'],macd_side:['MACD柱同向','MACD hist aligned'],macd_cross3:['MACD 近3根同向交叉','MACD cross (3 bars)'],bb_break_with:['突破布林同向轨','Close beyond BB with trade'],bb_break_against:['布林反向轨外(逆势)','Close beyond BB against trade'],vwap_side:['价格在VWAP同向侧','Price vs daily VWAP aligned'],donchian_with:['突破前20根高/低(顺势)','20-bar breakout with trade'],donchian_against:['反向突破20根极值(逆势)','20-bar break against trade'],vol_spike:['放量>2倍均量','Volume > 2x avg'],atr_bar:['振幅>1.5倍ATR','Range > 1.5x ATR'],mom24_with:['前24根同向动量','24-bar momentum with trade'],mom24_against:['前24根反向(逆势)','24-bar move against trade'],near_extreme_good:['入场在区间有利1/4','Entry in favourable quartile']};
const condName=k=>COND[k]?T(COND[k][0],COND[k][1]):k;

function destroyCharts(){while(charts.length){try{charts.pop().remove()}catch(e){}}}
function baseChart(el,opts){const c=LightweightCharts.createChart(el,Object.assign({autoSize:true,layout:{background:{type:'solid',color:'transparent'},textColor:'#8a94a8',fontSize:11},grid:{vertLines:{color:'rgba(35,44,64,.6)'},horzLines:{color:'rgba(35,44,64,.6)'}},rightPriceScale:{borderColor:'#232c40'},timeScale:{borderColor:'#232c40',timeVisible:true,secondsVisible:false},crosshair:{mode:0}},opts||{}));return c}

function nav(){const items=[['overview',T('总览','Overview')],['full',T('全周期与风险','Full period & risk')],['profile',T('策略画像','Strategy')],['indicators',T('指标证据','Indicators')],['trades',T('交易明细','Trades')],['sides',T('多空与品种','Long/Short')],['postsx',T('推文×交易','Posts×Trades')],['posts',T('推文与下载','Posts & Data')],['okx',T('OKX账户','OKX')],['disclose',T('本人披露','Self-disclosed')]];
  $('#nav').innerHTML=items.map(i=>`<a href="#${i[0]}">${i[1]}</a>`).join('');}

const MV={lang:()=>LANG,D,setView:v=>{VIEW=v;render();}};
let VIEW=['ouyang','compare'].includes(qs.get('view'))?qs.get('view'):'aoying';
window.addEventListener('popstate',()=>{const q=new URLSearchParams(location.search),l=q.get('lang');if(l==='zh'||l==='en')LANG=l;const v=q.get('view');VIEW=['ouyang','compare'].includes(v)?v:'aoying';render();});
function render(){
  document.documentElement.lang=LANG==='zh'?'zh-CN':'en';
  document.title=T('熬鹰资本 策略拆解 · 交易记录与指标反推','熬鹰资本 (Aoying) strategy deep dive · trades & indicator evidence');
  $('#btn-zh').classList.toggle('on',LANG==='zh');$('#btn-en').classList.toggle('on',LANG==='en');
  {const u=$('#hupd');if(u&&D.summary)u.textContent=T('更新 ','Updated ')+(D.summary.generated_sgt||'').slice(5,16)+' SGT';}
  $('#brandTitle').textContent=T('熬鹰资本 · 策略拆解','Aoying · Strategy Deep Dive');
  destroyCharts();
  if(window.MultiView){
   if(VIEW!=='aoying'){
    if(LIVE.timer){clearInterval(LIVE.timer);LIVE.timer=null;}
    window.MultiView.mount(MV,VIEW);return;
   }
   window.MultiView.mount(MV,'aoying');
  }else if(VIEW!=='aoying'){
   $('#app').innerHTML='<div class="loading">'+T('页面暂时无法加载。','This page is temporarily unavailable.')+'</div>';return;
  }
  nav();
  const S=D.summary,st=S.stats;
  $('#app').innerHTML=hero(S)+overview(S)+fullSec()+profile(S)+indicators(S)+tradesSec()+sides(S)+postsx()+posts()+okxSec()+discloseSec();
  $('#footer').innerHTML=`<div>${T('由 大橙子 制作','Made by 大橙子')} · <a href="https://x.com/0xVeryBigOrange" target="_blank" rel="noopener">@0xVeryBigOrange</a> · <a href="https://github.com/0xVeryBigOrange/aoying-strategy" target="_blank" rel="noopener">GitHub</a></div>
   <div style="margin-top:6px">${T('数据截至 '+ASOF()+'（每晚自动更新），来自币安带单公开/非官方接口、币安合约公开K线、@thankUcrypto 公开推文。策略部分为统计推断，不是交易者本人公布的策略，不构成投资建议。与熬鹰本人及币安无关。','Data as of '+ASOF()+' (refreshed nightly) from Binance copy-trading public/unofficial endpoints, Binance futures public klines and @thankUcrypto public posts. The strategy is statistical inference, not the trader\'s published method, and not investment advice. Not affiliated with the trader or Binance.')}</div>`;
  drawEquity('closed');drawCopier();drawFull();drawLatest();bindAll();liveStart();
}

function verdict(S){const st=S.stats,o=st.overall,sh=st.short,PT=D.posts_trades||{},c=(PT.state||{}).counts||{};
 const top=[...D.trades_table].sort((a,b)=>b.pnl_usdt-a.pnl_usdt)[0]||{};const ts=st.top1_share_of_pnl||0;
 const wan=x=>(x/1e4).toFixed(0)+' 万 U',mm=x=>(Math.abs(x)>=1e6?(x/1e6).toFixed(2)+'M':(x/1e3).toFixed(0)+'K')+' USDT';
 const all=sh.pnl>=o.pnl,tsym=top.asset||'',tside=top.side==='Short'?T('空单','short'):T('多单','long');
 const FX=(D.extras||{}).full;const ia=c.in_same||0,ib=Math.max(c.opens_after||0,1);
 const ad=(S.orders||{}).adds_in_profit_share,adn=(S.orders||{}).adds_total;
 const zh=`事件驱动、敢于做空、顺势加仓：熬鹰 ${MD(R0())}–${MD(R1())} 共 ${NP()} 笔实盘净赚 <em>${wan(o.pnl)}</em>，空单胜率 <em>${pct(sh.win_rate,0)}</em>，一笔 ${tsym} 大${tside}拿下 <em>${pct(ts,0)}</em> 的利润${FX?`（放到 ${MD(FX.start)} 开号以来全周期 <em>${wan(FX.total)}</em> 里约占 ${pct(FX.top_trade.share_full,0)}）`:''}——看准大行情时敢重仓、拿得住，是他最核心的本事。`;
 const en=`Event-driven, unafraid to short, quick to press winners: 熬鹰's ${NP()} live trades (${ME(R0())}–${ME(R1())}) netted <em>${mm(o.pnl)}</em>, with a <em>${pct(sh.win_rate,0)}</em> win rate on shorts and one big ${tsym} ${tside} capturing <em>${pct(ts,0)}</em> of the profit${FX?` (about ${pct(FX.top_trade.share_full,0)} of the <em>${mm(FX.total)}</em> full-period total since ${ME(FX.start)})`:''}. His core skill: sizing up and holding on when a big move comes.`;
 const chips=[[T('空单胜率','Short win rate'),pct(sh.win_rate,0),T(`${sh.n} 笔 · ${money(sh.pnl)} U`,`${sh.n} trades · ${money(sh.pnl)} U`)],
  [T('加仓发生在浮盈之后','Adds made while in profit'),pct(ad,0),T(`共 ${adn} 次加仓 · 多给赚钱的仓位加码`,`${adn} adds · mostly pressing winners`)],
  [T(`单笔 ${tsym} ${tside}占总利润`,`One ${tsym} ${tside}, share of profit`),pct(ts,0),T(`${money(top.pnl_usdt||0)} U · 抓住大波段`,`${money(top.pnl_usdt||0)} U · one big swing`)],
  [T('中位持仓','Median hold'),(+o.median_hold_h).toFixed(2)+'h',T(`空单中位 ${(+sh.median_hold_h).toFixed(2)}h · 拿得住`,`shorts ${(+sh.median_hold_h).toFixed(2)}h · patient holds`)]];
 
return `<div class="verdict"><div class="vtop"><span class="vbadge">${T('一句话结论','TL;DR')}</span><span class="vupd">${T('最后更新 ','Updated ')}${ASOF()}</span></div><p class="vtext">${T(zh,en)}</p>${dualWindow()}
 <div class="vchips">${chips.map(x=>`<div class="vchip"><div class="vl">${x[0]}</div><div class="vv">${x[1]}</div><div class="vs">${x[2]}</div></div>`).join('')}</div>
 <a class="vby" href="https://x.com/0xVeryBigOrange" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>${T('分析：大橙子 @0xVeryBigOrange','Analysis by 大橙子 @0xVeryBigOrange')}</a></div>`}
function hero(S){const L=S.lead;return `<div class="hero">${latestSec()}${verdict(S)}<h1>${T('熬鹰资本：从 '+NP()+' 笔实盘反推他的交易策略','熬鹰资本 (Aoying): reverse-engineering a strategy from '+NP()+' live trades')}</h1>
 <p>${T('币安带单号','Binance lead portfolio')} <a href="https://www.binance.com/zh-CN/copy-trading/lead-details/${L.portfolio_id}" target="_blank" rel="noopener">${L.portfolio_id}</a> · X <a href="https://x.com/thankUcrypto" target="_blank" rel="noopener">@thankUcrypto</a></p>
 <div style="margin-top:10px">${(L.tags||[]).map(t=>`<span class="badge">${esc(tagName(t))}</span>`).join('')}<span class="badge">${T('跟单','Copiers')} ${L.followers}/1000</span><span class="badge">${T('分润','Profit share')} ${L.profit_share}%</span></div>
 <div class="disc">⚠️ <b>${T('免责声明：','Disclaimer: ')}</b>${T('本站的“策略/指标”内容全部是根据公开成交记录做的<b>统计推断</b>，不是熬鹰本人公布的策略，<b>不构成任何投资建议</b>。数据截至 '+ASOF()+'，来自币安网页背后的公开/非官方接口，可能不完整或随时变化。他本人在带单简介里写着“超高杠杆，不建议跟”。','Everything about his "strategy" or "indicators" here is <b>statistical inference</b> from public fills. It is not the trader\'s own published method and <b>not investment advice</b>. Data as of '+ASOF()+' from Binance\'s public/unofficial web endpoints; it may be incomplete or change. His own profile says "ultra-high leverage, not recommended to copy".')}</div>${scopeNote()}</div>`}

function overview(S){const st=S.stats,o=st.overall,BP=S.binance_performance,L=S.lead;
 const k=(l,v,s,c)=>`<div class="card kpi"><div class="l">${l}</div><div class="v ${c||''}">${v}</div><div class="s">${s||''}</div></div>`;
 const E=D.equity_curve||{},TRF=(E.transfers||[]).map(t=>t.time_sgt).sort(),BD=(E.binance_daily||{}).pnl_180d||[],CV=S.coverage||{};
 const dms=x=>new Date(x+8*3600e3).toISOString().slice(0,10),p0=Date.parse(R0()+'T00:00:00Z')-8*3600e3+8*3600e3,pre=BD.filter(x=>x.dateTime<=p0),prepnl=pre.length?+pre[pre.length-1].value:0,tot=BD.length?+BD[BD.length-1].value:0;
 const nsym=new Set(D.trades_table.map(t=>t.symbol)).size,ftot=CV.fills_reported_total?fmt(CV.fills_reported_total):'61,494';
 const cov=[[T('平仓仓位','Closed positions'),String(NP()),R0()+' → '+R1().slice(5),T(`接口上限；币安近 180 天统计共 ${BP.perf_180D.totalOrder} 笔。按币安日线，${R0()} 之前已累计盈亏约 ${(prepnl/1e4).toFixed(0)} 万 U（占累计 ${tot?(prepnl/tot*100).toFixed(0):'–'}%），这段没有逐笔明细`,`Endpoint limit; Binance 180D stats count ${BP.perf_180D.totalOrder}. Per Binance's daily curve, ~${(prepnl/1e6).toFixed(2)}M USDT (${tot?(prepnl/tot*100).toFixed(0):'–'}% of the cumulative total) was earned before ${R0()}, with no per-trade detail`)],
  [T('订单','Orders'),String(S.orders.n),S.orders.first.slice(0,10)+' → '+S.orders.last.slice(5,10),T('接口只保留约60天','Endpoint keeps ~60 days')],
  [T('逐笔成交','Fills'),fmt(S.fills.n_fills),S.fills.first.slice(0,10)+' → '+S.fills.last.slice(5,10),T(`报告共 ${ftot} 笔，但只能拿最近 6,000 笔；每晚累积保存`,`${ftot} reported, only the latest 6,000 retrievable; accumulated nightly`)],
  [T('资金划转','Transfers'),String(TRF.length),TRF.length?TRF[0].slice(0,10)+' → '+TRF[TRF.length-1].slice(5,10):'–',T('完整','Complete')],
  [T('收益率/盈亏日线','Daily ROI/PnL'),BD.length+'×2',BD.length?dms(BD[0].dateTime)+' → '+dms(BD[BD.length-1].dateTime).slice(5):'–',T('完整；AUM/回撤日线接口实际返回的是盈亏，未使用','Complete; the AUM/MDD daily endpoints actually return PnL and are not used')],
  [T('X 推文','X posts'),String(D.posts_trades.posts.n),D.posts_trades.posts.first.slice(0,10)+' → '+D.posts_trades.posts.last.slice(5,10),T(`全部原创 + 全部回复；人工标注 ${D.posts_trades.posts.labeled} 条`,`All originals + all replies; ${D.posts_trades.posts.labeled} hand-labelled`)],
  [T('K线','Klines'),T(nsym+'个品种',nsym+' symbols'),'1m–1d',T('覆盖每笔进出场','Covers every entry/exit')]];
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
 <div class="card"><div class="tabs" id="eqTabs"><button data-k="closed" class="on">${T('累计盈亏（含/不含前3笔）','Cum. PnL (with / ex top-3)')}</button><button data-k="dd">${T('回撤','Drawdown')}</button><button data-k="daily">${T('币安日度累计盈亏(全周期)','Binance daily cum. PnL (full period)')}</button><button data-k="roi">${T('币安收益率%(180天)','Binance ROI % (180D)')}</button></div><div id="eqChart" class="chart"></div><div class="legend" id="eqLegend"></div></div>
 ${monthlyBlock()}${copierBlock()}
 <h3>${T('币安官方周期表现','Binance period metrics')}</h3>
 <div class="tw"><table><thead><tr><th>${T('周期','Window')}</th><th class="r">${T('收益率','ROI')}</th><th class="r">${T('盈亏 U','PnL U')}</th><th class="r">${T('最大回撤','Max DD')}</th><th class="r">${T('胜率','Win')}</th><th class="r">${T('仓位数','Positions')}</th><th class="r hide-m">${T('跟单者盈亏','Copier PnL')}</th></tr></thead><tbody>
 ${Object.values(BP).map(v=>`<tr><td>${v.timeRange}</td><td class="r up">${v.roi.toFixed(1)}%</td><td class="r">${fmt(v.pnl)}</td><td class="r dn">${v.mdd.toFixed(1)}%</td><td class="r">${v.winRate.toFixed(1)}%</td><td class="r">${v.totalOrder}</td><td class="r hide-m">${fmt(v.copierPnl)}</td></tr>`).join('')}</tbody></table></div>
 <h3>${T('数据覆盖','Data coverage')}</h3>
 ${covCards(cov)}<div class="tw covt-d"><table><thead><tr><th>${T('数据','Dataset')}</th><th class="r">${T('条数','Rows')}</th><th>${T('范围','Range')}</th><th>${T('说明','Note')}</th></tr></thead><tbody>${cov.map(r=>`<tr><td>${r[0]}</td><td class="r">${r[1]}</td><td>${r[2]}</td><td style="white-space:normal;min-width:220px">${r[3]}</td></tr>`).join('')}</tbody></table></div>
 <div class="card" style="margin-top:12px"><b>${T('拿不到的数据','What is missing')}</b><ul class="miss">
  <li>${T('当前持仓：他设置成跟单后才能看。','Current open positions: hidden from non-copiers.')}</li>
  <li>${T('7 月 31 日以前的仓位明细（2026-06-03 开号）。','Position detail before Jul 31 (account opened Jun 3).')}</li>
  <li>${T('他已关闭的 9 个旧带单号：公开接口没有列出旧号 ID，猜测的接口都返回 404。','His 9 closed older lead portfolios: no public endpoint lists their IDs; guessed paths returned 404.')}</li>
  <li>${T('超过 6,000 条上限的逐笔成交（约 5.5 万笔）。','Fills beyond the 6,000 cap (~55k).')}</li>
 </ul></div></section>`}

function monthlyBlock(){const M=D.histograms.monthly_closed||[];if(!M.length)return '';const mx=Math.max(...M.map(m=>Math.max(Math.abs(m.pnl),Math.abs(m.pnl_ex_top3))))||1;
 return `<h3>${T('月度盈亏（按平仓月份）','Monthly PnL (by close month)')}</h3><div class="card"><div class="tw" style="border:0;background:transparent"><table><thead><tr><th>${T('月份','Month')}</th><th class="r">${T('笔数','N')}</th><th class="r">${T('胜率','Win')}</th><th style="min-width:150px">${T('盈亏','PnL')}</th><th class="r">${T('去掉前3笔','Ex top-3')}</th><th class="r hide-m">${T('多/空','Long/Short')}</th></tr></thead><tbody>
 ${M.map(m=>{const w=Math.abs(m.pnl)/mx*50;return `<tr><td>${m.month}</td><td class="r">${m.n}</td><td class="r">${pct(m.win_rate,0)}</td><td><div style="position:relative;height:14px;background:var(--bg2);border-radius:4px"><div style="position:absolute;top:0;bottom:0;${m.pnl>=0?'left:50%':'right:50%'};width:${w}%;background:${m.pnl>=0?'var(--up)':'var(--dn)'};border-radius:4px"></div><div style="position:absolute;left:50%;top:0;bottom:0;width:1px;background:var(--line)"></div></div><div class="${cls(m.pnl)}" style="font-size:12px">${money(m.pnl)}</div></td><td class="r ${cls(m.pnl_ex_top3)}">${compact(m.pnl_ex_top3)}</td><td class="r hide-m"><span class="${cls(m.long_pnl)}">${compact(m.long_pnl)}</span> / <span class="${cls(m.short_pnl)}">${compact(m.short_pnl)}</span></td></tr>`}).join('')}</tbody></table></div>
 <div class="legend">${(()=>{const neg=M.filter(m=>m.pnl_ex_top3<0).map(m=>m.month);return neg.length?T(`去掉当月最赚钱的 3 笔后为负的月份：${neg.join('、')}。`,`Months that turn negative without their 3 best trades: ${neg.join(', ')}.`):T('去掉当月最赚钱的 3 笔后，各月仍为正。','Every month stays positive without its 3 best trades.')})()}</div></div></div>`}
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
 <div class="note">${T('一句话：<b>入场扳机在分钟级（1m/5m）</b>，但<b>持仓是小时到天级</b>（中位 15.5 小时）。他自己说：“我不信任单纯的 k 线，但是我也会通过 k 线判断市场结构和模糊的市场情绪。”','In short: the <b>entry trigger is minute-level (1m/5m)</b>, but <b>holds are hours to days</b> (median 15.5h). In his words: "I don\'t trust candles alone, but I use them to judge market structure and fuzzy sentiment."')}</div>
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
 <div class="note">${T('<b>怎么看：</b>z 值表示入场时某条件比随机多出现多少。约做了 120 次检验，样本只有 '+NP()+' 笔且同一事件可能有多笔，<b>只有 z ≥ 3 才算比较可靠</b>，2–3 之间仅供参考。<b>自身冲击：</b>他和跟单资金（1,000 人、约 760 万 U，加上大量第三方信号同步）的下单本身会推动分钟级价格，他自己也说“开平仓只影响分钟级别行情”，所以入场后几分钟的有利走势不能全算作判断力。','<b>How to read:</b> z shows how much more often a condition appears at entry than at random. ~120 tests on only '+NP()+' (partly correlated) trades, so <b>only z ≥ 3 is reasonably solid</b>; 2–3 is suggestive. <b>Self-impact:</b> his orders plus copy capital (1,000 copiers, ~7.6M U, plus third-party signal mirrors) move minute-level prices — as he notes himself, "my opens and closes only move the minute chart" — so favourable moves right after entry are not all skill.')}</div>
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

function posts(){return `<section id="posts"><h2>${T('七、他的推文与数据下载','7 · His X posts & downloads')}</h2><p class="sub">${T('@thankUcrypto '+D.posts_trades.posts.first.slice(0,10)+' 至 '+D.posts_trades.posts.last.slice(5,10)+' 的全部 '+D.posts_trades.posts.n+' 条推文（原创 + 全部回复）。高亮的是人工标注为交易相关的推文。','All '+D.posts_trades.posts.n+' posts by @thankUcrypto, '+D.posts_trades.posts.first.slice(0,10)+' to '+D.posts_trades.posts.last.slice(5,10)+' (originals + all replies). Highlighted posts are hand-labelled as trade-related.')}</p>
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
  <a href="data/x_posts.json" download>x_posts.json<span>${T('全部推文 + 人工标注','All posts + hand labels')}</span></a>
  <a href="data/posts_trades.json" download>posts_trades.json<span>${T('推文 × 交易 分析结果','Posts × Trades results')}</span></a>
 </div>
 <div class="note">${T('方法局限：只有 7/31 之后的 '+NP()+' 笔仓位；入场参考价用首笔成交所在 1 分钟K线开盘价近似；推文分类为人工标注，有主观性。','Limitations: only '+NP()+' positions after Jul 31; entry reference price approximated by the open of the first fill\'s 1-minute candle; post labels are hand-assigned and partly subjective.')}</div></div>
 </div></section>`}
// ===== v3: Posts x Trades
const PXC={};let PXSYM='BTCUSDT';
const CLSN={P:['自曝持仓','Position disclosure','#f0b90b'],C:['方向观点','Directional call','#3b82f6'],M:['宏观/新闻','Macro / news','#8a94a8'],F:['谈跟单影响','Copy-follower impact','#a855f7'],O:['其他','Other','#4b5563']};
const clsTag=c=>`<span class="ctag" style="background:${CLSN[c][2]}22;color:${CLSN[c][2]};border-color:${CLSN[c][2]}55">${T(CLSN[c][0],CLSN[c][1])}</span>`;
const zc=z=>z==null?'':Math.abs(z)>=3?'z3':Math.abs(z)>=2?'z2':'';
const ms2=m=>m>=3600000?(m/3600000)+'h':(m/60000)+'m';
function confB(k){const m={h:['c-h',T('高','High')],m:['c-m',T('中','Medium')],l:['c-l',T('低','Low')],ml:['c-m',T('中低','Med-low')],mh:['c-h',T('中高','Med-high')]};return `<span class="conf ${m[k][0]}">${T('可信度：','Confidence: ')}${m[k][1]}</span>`}
function postsx(){const X=D.posts_trades,S=X.state,I=S.in_same,C=X.copiers,PS=X.posts,M=X.macro;
 const k=(l,v,s,c)=>`<div class="card kpi"><div class="l">${l}</div><div class="v ${c||''}">${v}</div><div class="s">${s||''}</div></div>`;
 const n=S.n_pairs,cnt=S.counts;
 const F=[
  ['h',T('他的推文多是分享已有持仓的思路和复盘，而不是交易信号。','His posts mostly share the thinking behind positions he already holds; they are commentary, not trade signals.'),
   T(`${n} 组“有方向的推文 × 他交易过的品种”里，${cnt.in_same} 组（${pct(cnt.in_same/n,0)}）是在他已有同方向持仓时分享的，通常是思路已经得到行情初步验证之后（中位在开仓后约 ${Math.round(I.median_entry_to_post_min/60*10)/10} 小时）。所以读他的推文，更适合理解他怎么看市场，而不是拿来当进场信号。没有持仓时发的 ${cnt.none} 条观点，之后价格也没有可测的变化。`,
     `Of ${n} directional post × traded-symbol pairs, ${cnt.in_same} (${pct(cnt.in_same/n,0)}) were shared while he already held a position in the same direction, usually once the idea had started to play out (a median ${Math.round(I.median_entry_to_post_min/60*10)/10}h after entry). His posts are best read as a window into how he thinks about the market, not as entry signals. His ${cnt.none} views shared without a position were followed by no measurable price change.`)],
  ['ml',T('分享持仓思路后，价格有一小段、很快消失的顺势延续。','After he shares a position, price continues briefly in that direction, then the effect fades.'),
   T(`和“同样刚涨/跌过一段”的随机时点对比（动量匹配基准），发推后 15/30 分钟同向多走 ${X.post_event_5m_matched.in_same['900000'].real_mean.toFixed(2)}% / ${X.post_event_5m_matched.in_same['1800000'].real_mean.toFixed(2)}%（基准 ${X.post_event_5m_matched.in_same['1800000'].base_mean.toFixed(2)}%，z≈${X.post_event_5m_matched.in_same['1800000'].z}）。1 到 4 小时后就不显著了，发推后的主动买卖盘也没有偏向他（${X.post_event_5m.in_same.taker_after.real_mean.toFixed(3)}，随机 ${X.post_event_5m.in_same.taker_after.base_mean.toFixed(3)}）。这可能来自关注者的参与，也可能只是行情动量本身，现有数据分不开。`,
     `Against a momentum-matched baseline (random times right after a similar move), price moved a further ${X.post_event_5m_matched.in_same['900000'].real_mean.toFixed(2)}% / ${X.post_event_5m_matched.in_same['1800000'].real_mean.toFixed(2)}% his way 15/30 min after a post (baseline ${X.post_event_5m_matched.in_same['1800000'].base_mean.toFixed(2)}%, z≈${X.post_event_5m_matched.in_same['1800000'].z}). By 1–4h the effect is no longer significant. Taker flow after posts is not tilted his way (${X.post_event_5m.in_same.taker_after.real_mean.toFixed(3)} vs ${X.post_event_5m.in_same.taker_after.base_mean.toFixed(3)}). This could be follower participation or plain momentum; the data cannot tell them apart.`)],
  ['m',T('他分享过的仓位通常还会继续拿很久，离场也很克制。','Positions he shares are usually held much longer, and his exits are measured.'),
   T(`分享之后，他的中位持仓还有 ${Math.round(I.median_post_to_close_min/60)} 小时（剩下 ${pct(I.median_frac_hold_remaining,0)} 的持仓时间），2 小时内平仓的只有 ${pct(I.share_close_within_2h,0)}。有订单记录的 ${I.reduce_known} 次里，分享到第一次减仓的中位数是 ${Math.round(I.median_post_to_first_reduce_min/60*10)/10} 小时。这些仓位平掉之后，价格下一小时平均还朝原方向走 ${X.exit_context.with_inhold_post.median_move_1h_after_close_in_pos_dir}%，反转比例只有 ${pct(X.exit_context.with_inhold_post.share_reversal_after_close,0)}（其他仓位是 ${pct(X.exit_context.without.share_reversal_after_close,0)}）。平仓前 1 小时价格往往在回撤（${X.exit_context.with_inhold_post.median_fav_move_last1h}%），他多是在回撤时按纪律离场。`,
     `After sharing, he held a median ${Math.round(I.median_post_to_close_min/60)} more hours (${pct(I.median_frac_hold_remaining,0)} of the hold still ahead). Only ${pct(I.share_close_within_2h,0)} of those positions closed within 2h. In the ${I.reduce_known} cases with order data, the first reduce came a median ${Math.round(I.median_post_to_first_reduce_min/60*10)/10}h after the post. After these positions were closed, price kept moving the same way by ${X.exit_context.with_inhold_post.median_move_1h_after_close_in_pos_dir}% over the next hour and reversed only ${pct(X.exit_context.with_inhold_post.share_reversal_after_close,0)} of the time (vs ${pct(X.exit_context.without.share_reversal_after_close,0)} for other positions). In the last hour before an exit, price was usually retracing (${X.exit_context.with_inhold_post.median_fav_move_last1h}%), so he tends to exit with discipline on pullbacks.`)],
  ['mh',T('规模带来的市场冲击：1000 名跟单者同步成交，他本人也坦诚谈过这一点。','Scale has a footprint: 1,000 copiers fill alongside him, something he has openly discussed.'),
   T(`跟单资金 ${compact(C.copy_aum)} U，约是他保证金的 ${C.ratio_copy_to_lead} 倍，另有 ${fmt(C.mock)} 人模拟跟单。订单级（1 分钟）检验：美股休市时段的 TradFi 合约，他开仓后 1–3 分钟价格同向多走约 ${X.order_event_1m.open_tradfi_offhours['60000'].real_mean.toFixed(2)}%（z ${X.order_event_1m.open_tradfi_offhours['60000'].z}），1 小时内回吐；平仓后约 3 分钟价格继续朝平仓方向走 ${X.order_event_1m.close_tradfi_offhours['180000'].real_mean.toFixed(2)}%，15 分钟回摆 ${X.order_event_1m.close_tradfi_offhours['900000'].real_mean.toFixed(2)}%（z ${X.order_event_1m.close_tradfi_offhours['900000'].z}）。美股正常交易时段流动性深，看不到这种效应。这是大规模跟单在薄盘口里的自然现象，他也因此调整过公开仓位的方式（见原话）。`,
     `Copy AUM is ${compact(C.copy_aum)} USDT, about ${C.ratio_copy_to_lead}× his own margin, plus ${fmt(C.mock)} mock copiers. In an order-level (1-minute) test on TradFi perps outside US hours, price moved about ${X.order_event_1m.open_tradfi_offhours['60000'].real_mean.toFixed(2)}% further in the order direction 1–3 min after his opening orders (z ${X.order_event_1m.open_tradfi_offhours['60000'].z}), then gave it back within an hour. After his closing orders, price kept moving in the closing direction for about 3 min (${X.order_event_1m.close_tradfi_offhours['180000'].real_mean.toFixed(2)}%), then swung back ${X.order_event_1m.close_tradfi_offhours['900000'].real_mean.toFixed(2)}% by 15 min (z ${X.order_event_1m.close_tradfi_offhours['900000'].z}). The effect disappears in deep US regular hours. It is the natural footprint of large-scale copy trading in thin books, and he has adjusted how he shares positions because of it (see his own words).`)],
  ['h',T('他乐于分享的，往往是拿得住的大波段。','The trades he chooses to share tend to be the big swings he holds with conviction.'),
   T(`持仓期间分享过的 ${X.positions_with_inhold_post.n} 笔：胜率 ${pct(X.positions_with_inhold_post.win,0)}，合计 ${money(X.positions_with_inhold_post.pnl)} U，中位持仓 ${X.positions_with_inhold_post.median_hold_h.toFixed(1)} 小时；其余 ${X.positions_without.n} 笔：胜率 ${pct(X.positions_without.win,0)}，合计 ${money(X.positions_without.pnl)} U，中位持仓 ${X.positions_without.median_hold_h.toFixed(1)} 小时。他通常在思路被行情验证、准备长拿时才分享（例如 11/5 那笔 94 万 U 的 ETH 空单），这反映的是他抓大波段、拿得住的能力。`,
     `The ${X.positions_with_inhold_post.n} positions he shared while holding: ${pct(X.positions_with_inhold_post.win,0)} win rate, ${money(X.positions_with_inhold_post.pnl)} USDT, median hold ${X.positions_with_inhold_post.median_hold_h.toFixed(1)}h. The other ${X.positions_without.n}: ${pct(X.positions_without.win,0)} win rate, ${money(X.positions_without.pnl)} USDT, median hold ${X.positions_without.median_hold_h.toFixed(1)}h. He tends to share once an idea is confirmed and he plans to hold (e.g. the 942K ETH short on Nov 5). That reflects his ability to catch and hold big swings.`)],
  ['l',T('靠近宏观事件的交易并没有更好。','Trades near macro events were not better.'),
   T(`在 FOMC、CPI、非农、PPI 或英伟达/美光财报前后 24 小时内开仓、或持仓跨过这些事件的有 ${M.near_event.n} 笔：胜率 ${pct(M.near_event.win,0)}，合计 ${money(M.near_event.pnl)} U。其余 ${M.not_near.n} 笔：胜率 ${pct(M.not_near.win,0)}，合计 ${money(M.not_near.pnl)} U。分开看，CPI 附近 ${M.by_type.CPI.n} 笔胜率 ${pct(M.by_type.CPI.win,0)}，非农附近 ${M.by_type.NFP.n} 笔合计 ${money(M.by_type.NFP.pnl)} U。样本太小，只能参考。`,
     `${M.near_event.n} trades were opened within 24h of, or held across, an FOMC, CPI, NFP, PPI, or NVDA/MU earnings release: ${pct(M.near_event.win,0)} win rate, ${money(M.near_event.pnl)} USDT. The other ${M.not_near.n}: ${pct(M.not_near.win,0)} win rate, ${money(M.not_near.pnl)} USDT. By event type, the ${M.by_type.CPI.n} CPI trades won ${pct(M.by_type.CPI.win,0)} of the time, while the ${M.by_type.NFP.n} NFP trades totalled ${money(M.by_type.NFP.pnl)} USDT. The samples are too small to rely on.`)],
  ['l',T('跟单人数和 AUM 跟推文的关系目前测不了。','Whether copier count and AUM respond to posts can\'t be tested yet.'),
   T(`跟单名额一直是满的（${C.current}/${C.max}），币安的 AUM 历史接口实际返回的是 PnL，拿不到历史 AUM。夜间任务从现在起每天记录一次跟单人数、AUM 和收藏数，积累一段时间后就能检验。`,
     `Copy slots have stayed full (${C.current}/${C.max}), and Binance's AUM history endpoint actually returns PnL, so there is no AUM history. From now on the nightly job saves a daily snapshot of copier count, AUM and favourites, so this can be tested once enough days accumulate.`)]];
 const ev=(o,keys)=>keys.map(kk=>{const v=o[String(kk)];return v?`<td class="r"><span class="${zc(v.z)}">${(typeof kk==='number'&&kk!==0)?(v.real_mean>0?'+':'')+v.real_mean.toFixed(2)+'%':v.real_mean.toFixed(kk==='vol_ratio'?1:3)}</span><div class="mut" style="font-size:10.5px">${T('基准','base')} ${(typeof kk==='number')?v.base_mean.toFixed(2)+'%':v.base_mean.toFixed(kk==='vol_ratio'?1:3)} · z ${v.z}</div></td>`:'<td class="r">–</td>'}).join('');
 const PE=X.post_event_5m,PM=X.post_event_5m_matched,OE=X.order_event_1m;
 const hk=[-3600000,-900000,900000,1800000,3600000,14400000];
 const ok=[-900000,-300000,60000,180000,900000,3600000];
 const quotes=[['2026-08-17','闪迪这6%插针我只是不小心点到核按钮了……我一平，外面跟单工具的大资金疯狂平，平过1700导致市场里的止损连环触发。','"That 6% SNDK wick — I just accidentally hit the nuke button… I closed, the big money on outside copy tools closed, it broke 1700 and set off a chain of stops."'],
  ['2026-08-17','上周我平HYPE……跟随资金的持仓量是我自己带单规模对应持仓的4倍，我平仓0.8x直接平Hype平出1.65%。','"When I closed HYPE last week… follower positions were 4× my own; closing 0.8× moved HYPE 1.65%."'],
  ['2026-08-21','想多个0.5倍neiro做突破。才开0.25x，你们就冲进去。这样以后公开仓位还咋开？（随后：就给定一只龙头好了）','"I wanted 0.5× NEIRO for a breakout, opened 0.25× and you all piled in. How am I supposed to open public positions?" (then: "I\'ll just name a leader.")'],
  ['2026-08-22','多了zama……我来点火吧，不加杠杆了，1x拉满。（几小时后：平了，不行……损了）','"Went long ZAMA… let me light the fuse, 1× full size." (hours later: "Closed, didn\'t work… stopped out.")'],
  ['2026-11-20','昨天开的时候占了ANT大概7%持仓，不方便公开。','"When I opened ANT yesterday I was ~7% of open interest, not convenient to make public."'],
  ['2026-11-22','我ZEC开1倍空以后，多空比立马1.21变成0.72……我平仓1倍杠杆能给ZEC平上去4%。','"After my 1× ZEC short the long/short ratio flipped 1.21→0.72… closing 1× can push ZEC up 4%."'],
  ['2026-11-26','公开账户英伟达是因为用户能跟满。','"I put NVDA on the public account because followers can fill fully."']];
 const counter=(S.in_same.n?X.state_rows.filter(r=>r.state==='in_same'&&r.pnl<0):[]).filter((r,i,a)=>a.findIndex(x=>x.pos_id===r.pos_id)===i);
 return `<section id="postsx"><h2>${T('六、推文 × 交易（推断）','6 · Posts × Trades (inference)')}</h2>
 <p class="sub">${T('他在 X 上很活跃，经常分享持仓思路、行情观点和宏观看法。本节把他的全部推文和逐笔成交放在一起，看他的分享和交易是怎样配合的。','He is active on X, regularly sharing the thinking behind his positions, market views and macro takes. This section lines up every post with every fill to see how his sharing and his trading fit together.')}</p>
 <div class="disc">⚖️ ${T('以下是基于公开数据的<b>统计观察</b>，仅供研究交流。推文和价格同时出现，不代表推文造成了价格变化。分类是人工标注，有主观性。','Everything below is <b>statistical observation</b> from public data, for research and discussion only. A post and a price move happening together does not mean the post caused the move. Post labels are hand-assigned and partly subjective.')}</div>
 <div class="grid g4" style="margin-top:12px">${k(T('收集推文','Posts collected'),fmt(PS.n),T(`${PS.first.slice(0,10)} → ${PS.last.slice(5,10)} · 原创 ${PS.n_original} + 回复 ${PS.n_reply_keyword}`,`${PS.first.slice(0,10)} → ${PS.last.slice(5,10)} · ${PS.n_original} original + ${PS.n_reply_keyword} replies`))}
  ${k(T('人工标注','Hand-labelled'),fmt(PS.labeled),T(`自曝持仓 ${PS.by_cls.P||0} · 观点 ${PS.by_cls.C||0} · 宏观 ${PS.by_cls.M||0} · 谈跟单 ${PS.by_cls.F||0}`,`Position ${PS.by_cls.P||0} · call ${PS.by_cls.C||0} · macro ${PS.by_cls.M||0} · follower ${PS.by_cls.F||0}`))}
  ${k(T('平均每天发推','Posts per day'),(PS.n/Math.max(1,(Date.parse(PS.last.slice(0,10))-Date.parse(PS.first.slice(0,10)))/864e5)).toFixed(1),T('分享持仓思路、行情与宏观观点','sharing position ideas, market and macro views'),'acc')}
  ${k(T('跟单资金 / 他的保证金','Copy AUM / his margin'),C.ratio_copy_to_lead+'×',T(`${compact(C.copy_aum)} U · 模拟跟单 ${compact(C.mock)}`,`${compact(C.copy_aum)} U · ${compact(C.mock)} mock copiers`))}</div>
 <h3>${T('时间线：价格 × 他的仓位 × 推文','Timeline: price × his positions × posts')}</h3>
 <div class="card"><div class="tabs" id="pxTabs">${(D.px_index||[]).map(s=>`<button data-s="${esc(s)}" class="${s===PXSYM?'on':''}">${esc(s.replace('USDT',''))}</button>`).join('')}</div>
  <div class="chart" id="pxChart" style="height:380px"></div>
  <div class="legend">${T('1 小时 K 线（新加坡时间）。▲/▼ = 他开多/开空，■ = 平仓（绿赚红亏）。圆点 = 推文：','1h candles (SGT). ▲/▼ = he opened long/short, ■ = close (green win / red loss). Dots = posts: ')}${['P','C','M','F'].map(c=>`<span style="color:${CLSN[c][2]}">●</span> ${T(CLSN[c][0],CLSN[c][1])}`).join(' · ')}</div>
  <div id="pxPosts" class="tl tw" style="max-height:340px;padding:12px 12px 2px 26px;margin-top:10px"></div></div>
 <h3>${T('结论（附可信度）','Findings (with confidence)')}</h3>
 <div class="take">${F.map(f=>`<div class="card" style="margin-bottom:10px"><b>${f[1]}</b> ${confB(f[0])}<div class="mut" style="font-size:13.5px;margin-top:6px;line-height:1.6">${f[2]}</div></div>`).join('')}</div>
 <h3>${T('发推前后的价格、成交量与主动买卖（5 分钟K线）','Price, volume and taker flow around posts (5m bars)')}</h3>
 <div class="tw sticky1"><table><thead><tr><th>${T('样本','Sample')}</th><th class="r">${T('前1h','−1h')}</th><th class="r">${T('前15m','−15m')}</th><th class="r">+15m</th><th class="r">+30m</th><th class="r">+1h</th><th class="r">+4h</th><th class="r">${T('量比','Vol ×')}</th><th class="r">${T('主动同向','Taker with')}</th></tr></thead><tbody>
  <tr><td>${T('持仓中发推','In-position posts')} (n=${PE.in_same['900000']?PE.in_same['900000'].n:0})</td>${ev(PE.in_same,hk)}${ev(PE.in_same,['vol_ratio','taker_after'])}</tr>
  <tr><td>${T('同上 · 动量匹配基准','Same · momentum-matched baseline')}</td>${ev(PM.in_same,hk)}${ev(PM.in_same,['vol_ratio','taker_after'])}</tr>
  <tr><td>${T('无持仓时的观点','Calls with no position')} (n=${PE.no_position['900000']?PE.no_position['900000'].n:0})</td>${ev(PE.no_position,hk)}${ev(PE.no_position,['vol_ratio','taker_after'])}</tr></tbody></table></div>
 <div class="note">${T('方向按推文观点或他的持仓方向对齐，正数表示朝他的方向走。基准是同一品种 ±7 天内的随机时点（动量匹配行要求这些时点之前 1 小时也走过类似幅度）。|z|≥3 记为显著（金色），2–3 记为弱（浅色）。','Returns are aligned to the post\'s or position\'s direction, so positive means his way. The baseline is random times in the same symbol within ±7 days; the momentum-matched row requires a similar prior-1h move. |z|≥3 counts as strong (gold), 2–3 as weak.')}</div>
 <h3>${T('他下单前后 1 分钟级的价格（10/1 起的订单）','1-minute price around his own orders (orders since Oct 1)')}</h3>
 <div class="tw sticky1"><table><thead><tr><th>${T('订单类型','Orders')}</th><th class="r">−15m</th><th class="r">−5m</th><th class="r">+1m</th><th class="r">+3m</th><th class="r">+15m</th><th class="r">+1h</th></tr></thead><tbody>
 ${[['open_crypto',T('开仓 · 加密','Open · crypto')],['close_crypto',T('平仓 · 加密','Close · crypto')],['open_tradfi_offhours',T('开仓 · 美股合约(美股休市)','Open · TradFi (US closed)')],['close_tradfi_offhours',T('平仓 · 美股合约(美股休市)','Close · TradFi (US closed)')],['open_tradfi_rth',T('开仓 · 美股合约(交易时段)','Open · TradFi (US hours)')],['close_tradfi_rth',T('平仓 · 美股合约(交易时段)','Close · TradFi (US hours)')]].map(([kk,l])=>`<tr><td>${l} <span class="mut">(${OE[kk].n_orders})</span></td>${ev(OE[kk],ok)}</tr>`).join('')}</tbody></table></div>
 <div class="note">${T('方向按订单的买卖方向对齐（买=+）。平仓单前 5 分钟是正数，表示价格先朝平仓方向走了，也就是他多在回撤时离场。休市时段开平仓后 1–3 分钟的同向延续、随后回吐，符合大规模跟单同步成交带来的短暂冲击。','Aligned to order side (buy = +). A positive −5m before close orders means price had already moved in the closing direction, so he mostly exits on pullbacks. The 1–3 min continuation after his orders in US-closed hours, followed by a giveback, fits a short-lived impact from large-scale copy trading filling alongside him.')}</div>
 <div class="grid g2" style="align-items:start;margin-top:14px">
 <div><h3>${T('他自己怎么说（原话摘录）','In his own words')}</h3>${quotes.map(q=>`<div class="post rel" style="margin-left:0"><div class="meta"><span>${q[0]}</span></div><div class="txt">${esc(LANG==='zh'?q[1]:q[2])}</div></div>`).join('')}</div>
 <div><h3>${T('他也会公开分享最终止损的单子','He also shares trades that end in a stop-out')}</h3>
 <div class="tw"><table><thead><tr><th>${T('时间','Time')}</th><th>${T('品种','Sym')}</th><th class="r">${T('发推→平仓','Post→close')}</th><th class="r">${T('盈亏 U','PnL U')}</th></tr></thead><tbody>${counter.map(r=>`<tr><td><a href="${esc(r.url)}" target="_blank" rel="noopener">${r.sgt.slice(5)}</a></td><td>${r.sym.replace('USDT','')} ${r.side>0?T('多','L'):T('空','S')}</td><td class="r ${cls(r.move_post_to_close_pct)}">${r.move_post_to_close_pct==null?'–':(r.move_post_to_close_pct>0?'+':'')+r.move_post_to_close_pct+'%'}</td><td class="r dn">${money(r.pnl)}</td></tr>`).join('')}</tbody></table></div>
 <div class="note">${T('他对亏损单同样坦诚：ZAMA “我来点火吧”之后几小时跌了 16%，他随即止损并公开说明；10/2 ZEC “进了等周末”亏了 22 万 U。','He is just as open about losing trades: ZAMA fell 16% within hours of "let me light the fuse" and he stopped out and said so publicly; the Oct 2 ZEC "in, holding through the weekend" trade lost 220K USDT.')}</div>
 <h3>${T('宏观事件附近的交易','Trades near macro events')}</h3>
 <div class="tw"><table><thead><tr><th>${T('事件','Event')}</th><th class="r">N</th><th class="r">${T('胜率','Win')}</th><th class="r">${T('盈亏 U','PnL U')}</th></tr></thead><tbody>${Object.entries(M.by_type).filter(([,v])=>v.n).map(([kk,v])=>`<tr><td>${kk}</td><td class="r">${v.n}</td><td class="r">${pct(v.win,0)}</td><td class="r ${cls(v.pnl)}">${money(v.pnl)}</td></tr>`).join('')}<tr><td><b>${T('任一事件','Any event')}</b></td><td class="r">${M.near_event.n}</td><td class="r">${pct(M.near_event.win,0)}</td><td class="r ${cls(M.near_event.pnl)}">${money(M.near_event.pnl)}</td></tr><tr><td>${T('其余','Others')}</td><td class="r">${M.not_near.n}</td><td class="r">${pct(M.not_near.win,0)}</td><td class="r ${cls(M.not_near.pnl)}">${money(M.not_near.pnl)}</td></tr></tbody></table></div></div></div>
 <div class="note">${T(`方法：用 X 全量检索收集 @thankUcrypto ${PS.first.slice(5,10)}–${PS.last.slice(5,10)} 的全部原创推文和全部回复（不含转推，编辑后重发的版本已去重）。其中 ${PS.labeled} 条与交易相关的推文由人工标注类别、方向和品种（“存储”映射到海力士/闪迪/美光），另有一批含交易关键词的推文经人工审阅判定为无关。“持仓中”按币安仓位的开平仓时间判断，7/31 之前没有逐笔仓位，那段推文只用于时间线展示。宏观日期来自 BLS、美联储和公司 IR（见 pipeline/macro_calendar.json）。局限：推文只有时间戳，看不到浏览量随时间的变化；5 分钟K线无法分离几分钟内的冲击；订单数据只保留约 60 天；跟单者的真实成交价拿不到。`,`Method: full-archive X search for every original @thankUcrypto post and reply from ${PS.first.slice(0,10)} to ${PS.last.slice(0,10)} (no reposts; edited re-posts deduplicated). ${PS.labeled} trade-related posts were hand-labelled for class, direction and symbol ("storage" maps to SK hynix/SanDisk/Micron); further keyword-matching posts were reviewed by hand and judged unrelated. "In position" comes from Binance position open/close times; there is no per-position data before Jul 31, so earlier posts are shown on the timeline only. Macro dates are from BLS, the Fed and company IR (see pipeline/macro_calendar.json). Limits: posts only have a timestamp, with no view curve; 5m bars cannot isolate minute-level impact; orders are kept for ~60 days; copiers\' actual fill prices are not available.`)}</div>
 </section>`}
function drawPx(sym){PXSYM=sym;const el=$('#pxChart');if(!el)return;
 const go=d=>{if(el._c){try{el._c.remove()}catch(e){};const i=charts.indexOf(el._c);if(i>=0)charts.splice(i,1)}
  const c=baseChart(el);el._c=c;charts.push(c);c.applyOptions({timeScale:{minBarSpacing:0.02}});
  const s=c.addCandlestickSeries({upColor:'#16c784',downColor:'#ea3943',borderVisible:false,wickUpColor:'#16c784',wickDownColor:'#ea3943',priceFormat:{type:'price',precision:d.bars.length&&d.bars[0][4]<1?5:d.bars[0][4]<50?3:2,minMove:d.bars.length&&d.bars[0][4]<1?0.00001:0.001}});
  s.setData(d.bars.map(b=>({time:b[0]+SGT,open:b[1],high:b[2],low:b[3],close:b[4]})));
  const H=3600,snap=t=>Math.floor((t+SGT)/H)*H;const mk=[];
  d.positions.forEach(p=>{mk.push({time:snap(p.o),position:p.side>0?'belowBar':'aboveBar',color:p.side>0?'#16c784':'#ea3943',shape:p.side>0?'arrowUp':'arrowDown',text:''});mk.push({time:snap(p.c),position:'inBar',color:p.pnl>=0?'#16c784':'#ea3943',shape:'square',text:''})});
  d.posts.forEach(p=>mk.push({time:snap(p.t),position:p.dir>0?'belowBar':'aboveBar',color:CLSN[p.cls]?CLSN[p.cls][2]:'#888',shape:'circle',text:''}));
  mk.sort((a,b)=>a.time-b.time);s.setMarkers(mk);c.timeScale().fitContent();setTimeout(()=>{try{c.timeScale().fitContent()}catch(e){}},80);
  const st=new Map((D.posts_trades.state_rows||[]).filter(r=>r.sym===sym).map(r=>[r.post_id,r]));
  const SN={in_same:T('已持同向仓','in same-side position'),in_opposite:T('持反向仓','in opposite position'),opens_after:T('之后才开仓','entered after'),closed_before:T('刚平仓','just closed'),none:T('无持仓','no position')};
  $('#pxPosts').innerHTML=d.posts.slice().reverse().map(p=>{const r=st.get(p.id);return `<div class="post ${p.cls!=='O'?'rel':''}"><div class="meta"><span>${p.sgt} SGT ${clsTag(p.cls)} ${p.dir>0?'↑':p.dir<0?'↓':''} ${r?`<span class="mut">· ${SN[r.state]}${r.pnl!=null?` · ${T('该仓','pos')} ${money(r.pnl)} U`:''}</span>`:''}</span><a href="${esc(p.url)}" target="_blank" rel="noopener">${T('原推','Open')} ↗</a></div><div class="txt">${esc(p.text)}</div></div>`}).join('')||`<div class="mut">${T('该品种没有标注的推文','No labelled posts for this symbol')}</div>`;};
 if(PXC[sym])go(PXC[sym]);else fetch('data/px/'+encodeURIComponent(sym)+'.json').then(r=>r.json()).then(d=>{PXC[sym]=d;go(d)}).catch(e=>console.error(e));}

function xTimingCard(){const X=D.summary.x_timing;if(!X)return '';
 return `<div class="card"><h3 style="margin-top:0">${T('开仓与公开发文的时间关系','Timing of entries and public posts')}</h3><div class="grid g2" style="gap:8px">
 <div class="card kpi"><div class="l">${T('开仓前后 2 小时内有推文','Entries with a post within ±2h')}</div><div class="v">${pct(X.share_within_2h,0)}</div><div class="s">${T('随机时间点','Random times')} ${pct(X.baseline_share_within_2h,0)}</div></div>
 <div class="card kpi"><div class="l">${T('其中推文发在开仓之后','…of which posted after entry')}</div><div class="v acc">${pct(X.posted_after_share,0)}</div><div class="s">${T('间隔中位','median gap')} ${Math.round(X.median_abs_lag_min)} ${T('分钟','min')}</div></div></div>
 <div class="legend" style="margin-top:8px">${T(`基于全部 ${X.n_entries_covered} 笔开仓和 ${X.posts} 条推文（全部原创 + 全部回复）。他发推很频繁，随机时间点 ±2h 内也有 ${pct(X.baseline_share_within_2h)} 的概率碰到推文；时间上的接近不代表两者存在因果关系，这些推文不适合当作交易信号。`,`Based on all ${X.n_entries_covered} entries and ${X.posts} posts (every original post and reply). He posts a lot, so even a random time has a ${pct(X.baseline_share_within_2h)} chance of a post within ±2h. Temporal proximity does not imply causation, and these posts should not be treated as trade signals.`)}</div></div>`}
function postList(rel){const ps=D.x_posts.filter(p=>!rel||p.strategy_relevant).slice().reverse();
 return ps.map(p=>`<div class="post ${p.strategy_relevant?'rel':''}"><div class="meta"><span>${p.created_sgt} SGT ${p.cls&&p.cls!=='O'?clsTag(p.cls):''}</span><a href="${esc(p.url)}" target="_blank" rel="noopener">${T('原推','Open')} ↗</a></div><div class="txt">${esc(p.text)}</div><div class="mut" style="font-size:11.5px;margin-top:3px">♥ ${fmt(p.metrics&&p.metrics.like_count)} · 👁 ${compact((p.metrics&&p.metrics.impression_count)||0)}</div></div>`).join('')}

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

const TAGZ={Tradfi:['TradFi 品种','TradFi'],API_KEY_TRADE:['API 下单','API trading'],Top_Performer:['90天收益榜第1','Top performer (90D #1)'],Money_Maker:['收益额榜第1','Money maker #1'],LEGEND:['传奇徽章','Legend badge']};
const tagName=t=>TAGZ[t]?T(TAGZ[t][0],TAGZ[t][1]):t;
function dualWindow(){const E=D.extras;if(!E||!E.full)return combinedBlock();const F=E.full,tt=F.top_trade||{},o=D.summary.stats.overall;
 const card=(h,v,s,c)=>`<div class="dw ${c||''}"><div class="dwh">${h}</div><div class="dwv">${v}</div><div class="dws">${s}</div></div>`;
 return combinedBlock()+`<div class="dualw">${card(T(`币安带单号 · 全周期 ${MD(F.start)}–${MD(F.end)}（币安日线口径）`,`Binance lead · full period ${ME(F.start)}–${ME(F.end)} (Binance daily)`),money(F.total)+' U',T(`其中 ${MD(F.window_start)} 前约 ${(F.pre_window_pnl/1e4).toFixed(0)} 万 U（${pct(F.pre_share,0)}），没有逐笔明细 · ${tt.asset} 那笔${tt.side==='Short'?'空单':'多单'}占 ${pct(tt.share_full,0)}`,`${(F.pre_window_pnl/1e6).toFixed(2)}M (${pct(F.pre_share,0)}) came before ${ME(F.window_start)}, with no per-trade detail · the ${tt.asset} ${tt.side==='Short'?'short':'long'} is ${pct(tt.share_full,0)}`),'full')}
 ${card(T(`币安带单号 · 逐笔口径 ${MD(R0())}–${MD(R1())}（${NP()} 笔已平仓）`,`Binance lead · per-trade ${ME(R0())}–${ME(R1())} (${NP()} closed)`),money(o.pnl)+' U',T(`本站大部分分析基于这一段 · ${tt.asset} 那笔占 ${pct(tt.share_window,0)}`,`Most analysis on this site uses this window · the ${tt.asset} trade is ${pct(tt.share_window,0)}`),'win')}</div>`}
function covCards(cov){return `<div class="covc">${cov.map(r=>`<div class="covi"><div class="covt"><b>${r[0]}</b><span>${r[1]}</span></div><div class="mut">${r[2]}</div><div class="covn">${r[3]}</div></div>`).join('')}</div>`}
function fullSec(){const E=D.extras;if(!E||!E.full)return '';const F=E.full,PU=E.full.period_u||{full:{},pre:{},post:{}},RK=E.risk||{},W=RK.window||{},FT=RK.full_twr||{},PR=RK.pre_twr||{},PO=RK.post_twr||{},A=E.assets||{},FE=E.fees,OG=E.open_guess||{},CP=E.copiers||{},MC=E.macro||{};
 const k=(l,v,s,c)=>`<div class="card kpi"><div class="l">${l}</div><div class="v ${c||''}">${v}</div><div class="s">${s||''}</div></div>`;
 const pctx=x=>x==null?'–':(x*100).toFixed(1)+'%',num=x=>x==null?'–':x;
 const mx=Math.max(...F.monthly.map(m=>Math.abs(m.pnl)))||1;
 const per={pre:T('7/31 前','pre-window'),mixed:T('跨两段','mixed'),post:T('逐笔期','per-trade')};
 const dayList=rows=>rows.map(x=>`<div class="evd"><div class="evh"><b>${x.d}</b><span class="${cls(x.delta)}">${money(Math.round(x.delta))} U</span></div>${x.posts.length?x.posts.slice(0,1).map(p=>`<a class="evp" href="${p.url}" target="_blank" rel="noopener"><span class="mut">${p.sgt.slice(5)} SGT</span> ${esc(p.text)}</a>`).join(''):`<div class="mut" style="font-size:12.5px">${T('当天没有标注过的相关推文','No labelled post that day')}</div>`}</div>`).join('');
 const CL={crypto:T('加密货币','Crypto'),us_stock:T('美股/个股合约','US stock perps'),commodity:T('大宗商品','Commodities')};
 const SES={'US cash session':T('美股常规时段','US cash session'),'US open 0-30min':T('美股开盘30分钟','US open 0–30min'),'US pre-market':T('美股盘前','US pre-market'),'US after-hours':T('美股盘后','US after-hours'),'KRX session (09:00-15:30 KST)':T('韩股交易时段','KRX session'),'asia/overnight':T('亚洲/隔夜','Asia / overnight'),'weekend':T('周末','Weekend')};
 const ogRows=(OG.rows||[]);
 const cs=CP.series||[];const cl=cs.length?cs[cs.length-1]:{};
 return `<section id="full"><h2>${T('全周期 · 风险 · 资金','Full period · Risk · Costs')}</h2>
 <p class="sub">${T(`币安日线从 ${F.start} 开号起完整保留（365 天图表每晚存档），用来补上 7/31 之前没有逐笔明细的那段；风险、品类和费用基于逐笔数据。`,`Binance's daily series is archived nightly from account opening (${F.start}), filling the period before Jul 31 that has no per-trade detail. Risk, asset-class and cost figures use per-trade data.`)}</p>
 <div class="tw cmp"><table><thead><tr><th>${T('口径','Basis')}</th><th>${T('区间','Range')}</th><th class="r">${T('累计盈亏 U','PnL U')}</th><th class="r">${T('最大回撤 U','Max DD U')}</th><th class="r hide-m">${T('最好一天 U','Best day U')}</th><th class="r hide-m">${T('最差一天 U','Worst day U')}</th><th class="r">${T('夏普(估)','Sharpe (est.)')}</th><th class="r hide-m">${T('收益率回撤(参考)','ROI drawdown (ref.)')}</th></tr></thead><tbody>
 ${[[T('全周期（币安日线）','Full period (Binance daily)'),F.start,F.end,F.total,PU.full,FT],[T('其中 7/31 前','of which pre-Jul 31'),F.start,F.window_start,F.pre_window_pnl,PU.pre,PR],[T('7/31 后（币安日线）','From Jul 31 (Binance daily)'),F.window_start,F.end,F.post_window_binance,PU.post,PO]].map(([n,a,b,v,u,t])=>`<tr><td>${n}</td><td>${a.slice(5)} → ${b.slice(5)}</td><td class="r up">${fmt(v)}</td><td class="r dn">${u.max_dd_u!=null?fmt(u.max_dd_u):'–'}</td><td class="r hide-m up">${u.best_u!=null?compact(u.best_u):'–'}</td><td class="r hide-m dn">${u.worst_u!=null?compact(u.worst_u):'–'}</td><td class="r">${num(t.sharpe_ann)}</td><td class="r hide-m mut">${pctx(t.max_dd_twr)}</td></tr>`).join('')}
 <tr><td>${T('7/31 后（逐笔已平仓）','From Jul 31 (closed positions)')}</td><td>${R0().slice(5)} → ${R1().slice(5)}</td><td class="r up">${fmt(F.closed_positions_pnl)}</td><td class="r dn">${fmt(W.max_dd_u)}</td><td class="r hide-m up">${compact(W.best_trade)}*</td><td class="r hide-m dn">${compact(W.worst_trade)}*</td><td class="r">–</td><td class="r hide-m mut">–</td></tr></tbody></table></div>
 <div class="legend">${(()=>{const cap=F.start_capital||[],c0=cap[0],c1=cap.slice(1).reduce((a,x)=>a+x.amount,0);
  const cum=d=>{let v=0;for(const x of F.daily){if(x.d<=d)v=x.cum;else break}return v};
  const eq=d=>(F.transfers||[]).filter(t=>t.sgt.slice(0,10)<=d).reduce((a,t)=>a+(/WITHDRAW/.test(t.type)?-t.amount:t.amount),0)+cum(d);
  const ddU=PR.dd_peak&&PR.dd_trough?cum(PR.dd_trough)-cum(PR.dd_peak):null,eqPk=PR.dd_peak?eq(PR.dd_peak):null;
  const bd=PR.best_day_d?(F.daily.find(x=>x.d===PR.best_day_d)||{}).delta:null;
  const capZ=c0?`开号当天（${MD(F.start)}）本金只有 ${fmt(c0.amount)} U${c1?`，当天再入金 ${fmt(c1)} U`:''}`:'开号初期本金很小';
  const capE=c0?`the account opened on ${ME(F.start)} with only ${fmt(c0.amount)} U${c1?`, plus a ${fmt(c1)} U deposit the same day`:''}`:'the account started very small';
  const zh=`回撤和最好/最差一天按 U 金额计算（币安日线每日变化），不受本金大小影响；*逐笔一行是单笔仓位的最好/最差。收益率回撤只作参考：${capZ}，账户基数很小，收益率百分比会被放大。7/31 前收益率回撤 ${pctx(PR.max_dd_twr)}${PR.dd_peak?`（${MD(PR.dd_peak)}→${MD(PR.dd_trough)}，同期金额回撤约 ${compact(ddU)} U，回撤开始时账户权益约 ${compact(eqPk)} U）`:''}，最好一天收益率 ${pctx(PR.best_day)}${PR.best_day_d?`（${MD(PR.best_day_d)}，当天盈利约 ${compact(bd)} U）`:''}。这些百分比是相对当时很小的账户权益算的，金额上${PR.dd_peak?`这次回撤约 ${compact(Math.abs(ddU))} U，${Math.abs(ddU)<Math.abs(PU.full.max_dd_u||0)?`小于全周期最大的 ${compact(Math.abs(PU.full.max_dd_u))} U 回撤（${MD(PU.full.dd_peak)}→${MD(PU.full.dd_trough)}）`:'也是全周期最大的一次'}`:''}；比较不同时期的风险，以 U 金额为准。夏普用币安收益率日线估算（365 天年化、无风险利率取 0），仅供参考；币安自己显示的夏普是 ${RK.binance_sharpe?(+RK.binance_sharpe).toFixed(2):'–'}。币安日线含每日快照时的浮动盈亏，所以和已平仓合计略有差别。`;
  const en=`Drawdowns and best/worst days are in USDT (day-over-day change of Binance's daily curve), so they do not depend on account size; *the per-trade row shows the best/worst single position. ROI drawdown is for reference only: ${capE}, so percentages are inflated by the tiny base. Before Jul 31 the ROI drawdown was ${pctx(PR.max_dd_twr)}${PR.dd_peak?` (${ME(PR.dd_peak)}→${ME(PR.dd_trough)}, about ${compact(ddU)} U in money terms, with account equity of roughly ${compact(eqPk)} U when it began)`:''}, and the best day was ${pctx(PR.best_day)}${PR.best_day_d?` (${ME(PR.best_day_d)}, about ${compact(bd)} U)`:''}. These percentages are relative to a very small account at the time; in money terms${PR.dd_peak?` that drawdown was about ${compact(Math.abs(ddU))} U, ${Math.abs(ddU)<Math.abs(PU.full.max_dd_u||0)?`smaller than the largest full-period drawdown of ${compact(Math.abs(PU.full.max_dd_u))} U (${ME(PU.full.dd_peak)}→${ME(PU.full.dd_trough)})`:'also the largest of the full period'}`:''}. Use the USDT figures to compare risk across periods. Sharpe is estimated from Binance's daily ROI (365-day annualisation, zero risk-free rate), for reference only; Binance itself shows ${RK.binance_sharpe?(+RK.binance_sharpe).toFixed(2):'–'}. Binance's daily curve includes unrealised PnL at each snapshot, so it differs slightly from summed closed positions.`;
  return T(zh,en)})()}</div>
 <h3>${T('全周期累计盈亏（币安日线）','Full-period cumulative PnL (Binance daily)')}</h3>
 <div class="card"><div id="fullChart" class="chart"></div><div class="legend"><span><i class="dot" style="background:#8a94a8"></i>${T(MD(F.window_start)+' 之前（无逐笔明细）','Before '+ME(F.window_start)+' (no per-trade detail)')}</span><span><i class="dot" style="background:#f0b90b"></i>${T(MD(F.window_start)+' 之后（有逐笔明细）','From '+ME(F.window_start)+' (per-trade detail)')}</span><span>${T(`最大回撤 ${compact(F.max_dd.u)} U（${F.max_dd.peak} → ${F.max_dd.trough}${F.max_dd.recovered?'，'+F.max_dd.recovered+' 收复':''}）`,`Max drawdown ${compact(F.max_dd.u)} U (${F.max_dd.peak} → ${F.max_dd.trough}${F.max_dd.recovered?', recovered '+F.max_dd.recovered:''})`)}</span></div></div>
 <div class="grid g2 gtop" style="margin-top:12px"><div class="card"><b>${T('按月盈亏（币安日线）','Monthly PnL (Binance daily)')}</b>
 ${F.monthly.map(m=>`<div class="mrow"><span>${m.m}<i class="mut"> ${per[m.period]}</i></span><div class="mbar"><div style="${m.pnl>=0?'left:50%':'right:50%'};width:${Math.abs(m.pnl)/mx*50}%;background:${m.pnl>=0?'var(--up)':'var(--dn)'}"></div></div><span class="${cls(m.pnl)} r">${compact(m.pnl)}</span></div>`).join('')}
 <div class="legend">${T(`正收益天数 ${F.pos_days} / 负收益天数 ${F.neg_days}`,`${F.pos_days} up days / ${F.neg_days} down days`)}</div>
 <b style="display:block;margin-top:14px">${T('全周期单日盈亏最大的几天（U）','Biggest single days, full period (U)')}</b>
 <div class="bwd"><div>${(F.best_days||[]).slice(0,4).map(x=>`<div class="bwr"><span>${x.d}</span><span class="up">${money(Math.round(x.delta))}</span></div>`).join('')}</div><div>${(F.worst_days||[]).slice(0,4).map(x=>`<div class="bwr"><span>${x.d}</span><span class="dn">${money(Math.round(x.delta))}</span></div>`).join('')}</div></div></div>
 <div class="card"><b>${T('7/31 之前的大事件（按日盈亏，附当天推文）','Biggest days before Jul 31 (with that day\'s posts)')}</b>${dayList(F.pre_best.slice(0,3))}${dayList(F.pre_worst.slice(0,2))}</div></div>
 <h3>${T('风险指标（逐笔已平仓）','Risk metrics (closed positions)')}</h3>
 <div class="grid g4">
 ${k(T('最大回撤','Max drawdown'),compact(W.max_dd_u)+' U',T(`${(W.dd_peak||'').slice(5,10)} 高点 → ${(W.dd_trough||'').slice(5,10)} 低点`,`peak ${(W.dd_peak||'').slice(5,10)} → trough ${(W.dd_trough||'').slice(5,10)}`),'dn')}
 ${k(T('最长连亏','Longest losing streak'),W.longest_loss_streak+T(' 笔',''),T(`最长连赢 ${W.longest_win_streak} 笔`,`longest win streak ${W.longest_win_streak}`))}
 ${k(T('盈亏比（均盈/均亏）','Payoff (avg win / avg loss)'),num(W.payoff),T(`盈利因子 ${W.profit_factor}`,`profit factor ${W.profit_factor}`))}
 ${k(T('每笔期望','Expectancy per trade'),money(W.expectancy)+' U',T(`去掉最好一笔 ${money(W.expectancy_ex_top)} U`,`ex best trade ${money(W.expectancy_ex_top)} U`))}
 ${k(T('持仓时长 盈/亏','Hold: winners / losers'),(+W.hold_win_med).toFixed(1)+'h / '+(+W.hold_loss_med).toFixed(1)+'h',T('亏损单拿得更短：砍亏比拿盈快','Losers are cut faster than winners are held'))}
 ${k(T('亏损单最大浮亏(中位)','Losers: median MAE'),(W.mae_loss_med!=null?W.mae_loss_med.toFixed(2):'–')+'%',T(`盈利单中位 ${W.mae_win_med!=null?W.mae_win_med.toFixed(2):'–'}%`,`winners ${W.mae_win_med!=null?W.mae_win_med.toFixed(2):'–'}%`))}
 ${k(T('亏损单价格反向(中位/最差10%)','Losers: adverse move (median / worst 10%)'),(+W.loss_move_med).toFixed(2)+'% / '+(+W.loss_move_p90).toFixed(2)+'%',T('没有固定止损幅度','No fixed stop distance'))}
 ${k(T('大亏后下一笔仓位','Size after a big loss'),W.size_ratio_after_big_loss_med!=null?(W.size_ratio_after_big_loss_med*100).toFixed(0)+'%':'–',T(`亏损超过 5 万 U 后（${W.n_big_losses} 次），下一笔名义仓位相对上一笔的中位数`,`median next-trade notional vs the losing trade, after ${W.n_big_losses} losses > 50k U`))}
 </div>
 <h3>${T('按资产类别','By asset class')}</h3>
 <div class="tw"><table><thead><tr><th>${T('类别','Class')}</th><th class="r">${T('笔数','N')}</th><th class="r">${T('胜率','Win')}</th><th class="r">${T('盈亏 U','PnL U')}</th><th class="r hide-m">${T('盈利因子','PF')}</th><th class="r hide-m">${T('多/空 盈亏','Long / Short PnL')}</th><th class="r hide-m">${T('中位持仓','Med. hold')}</th><th class="r hide-m">${T('中位杠杆','Med. lev')}</th></tr></thead><tbody>
 ${Object.entries(A.by_class||{}).filter(e=>e[1]).map(([c,g])=>`<tr><td>${CL[c]||c}</td><td class="r">${g.n}</td><td class="r">${pct(g.win_rate,0)}</td><td class="r ${cls(g.pnl)}">${fmt(g.pnl)}</td><td class="r hide-m">${num(g.pf)}</td><td class="r hide-m"><span class="${cls(g.long_pnl)}">${compact(g.long_pnl)}</span> / <span class="${cls(g.short_pnl)}">${compact(g.short_pnl)}</span></td><td class="r hide-m">${(+g.med_hold).toFixed(1)}h</td><td class="r hide-m">${g.med_lev}x</td></tr>`).join('')}</tbody></table></div>
 <div class="grid g2" style="margin-top:12px"><div class="card"><b>${T('美股/商品合约：按开仓时段','TradFi perps: by entry session')}</b><div class="tw" style="border:0;background:transparent"><table><tbody>${Object.entries(A.tradfi_sessions||{}).sort((a,b)=>b[1].n-a[1].n).map(([s,g])=>`<tr><td>${SES[s]||s}</td><td class="r">${g.n}${T(' 笔','')}</td><td class="r">${pct(g.win_rate,0)}</td><td class="r ${cls(g.pnl)}">${compact(g.pnl)}</td></tr>`).join('')}</tbody></table></div><div class="legend">${(()=>{const ng=Object.entries(A.tradfi_sessions||{}).filter(e=>e[1].pnl<0).map(e=>SES[e[0]]||e[0]);return T(`合计为负的时段：${ng.join('、')||'无'}。按开仓时间（美东/韩国时间）划分，样本小，仅供参考。`,`Net-negative sessions: ${ng.join(', ')||'none'}. Split by entry time (US Eastern / Korea time); small samples.`)})()}</div></div>
 <div class="card"><b>${T('全周期品种偏好（币安口径，按交易量）','Lifetime asset mix (Binance, by volume)')}</b>${(A.coin_all||[]).map(c=>`<div class="mrow"><span>${c.asset}</span><div class="mbar"><div style="left:0;width:${c.volume}%;background:var(--acc)"></div></div><span class="r">${c.volume}%</span></div>`).join('')||'<div class="mut">–</div>'}</div></div>
 ${FE?`<h3>${T('手续费与资金费','Fees and funding')}</h3><div class="grid g4">
 ${k(T('成交覆盖仓位','Positions with fills'),FE.n_covered+T(' 笔',''),T(`成交额 ${compact(FE.turnover)} U`,`turnover ${compact(FE.turnover)} U`))}
 ${k(T('毛利 → 净利','Gross → net'),compact(FE.gross)+' → '+compact(FE.net),T(`手续费 ${compact(FE.fees)} · 资金费等 ${compact(FE.funding_other)}`,`fees ${compact(FE.fees)} · funding etc. ${compact(FE.funding_other)}`))}
 ${k(T('实际费率','Effective fee rate'),FE.fee_bps+' bp',T(`手续费占毛利 ${pct(FE.fee_share_of_gross)}`,`fees are ${pct(FE.fee_share_of_gross)} of gross`))}
 ${k(T('全部仓位手续费(估)','All positions: fees (est.)'),'≈'+compact(FE.est_all_fees)+' U',T(`约占已平仓净利 ${pct(FE.est_fee_share_of_net)}`,`≈${pct(FE.est_fee_share_of_net)} of closed net PnL`))}</div>
 <div class="legend">${T('逐笔成交接口只保留最近 6,000 条，所以精确拆分只覆盖成交窗口内的仓位，每晚累积后会越来越多；全部仓位的手续费按“2 × 最大名义仓位 × 实际费率”估算。仓位盈亏 = 已实现盈亏 + 手续费 + 资金费等。','Fills keep only the latest 6,000 rows, so the exact split covers positions inside the fill window and grows as fills accumulate nightly. All-position fees are estimated as 2 × max notional × effective fee rate. Position PnL = realised + fees + funding etc.')}</div>`:''}
 <div class="grid g2" style="margin-top:12px"><div class="card guess"><b>${T('当前未平仓（推测）','Open positions (inferred)')}</b><span class="badge" style="margin-left:6px">${T('推测，非官方','inference')}</span>
 ${ogRows.length?ogRows.map(r=>`<div class="ogr"><b>${r.symbol.replace('USDT','')} ${r.side==='Short'?T('空','short'):T('多','long')}</b><span>${T('约','≈')} ${compact(r.notional_est)} U · ${T('均价约','avg ≈')} ${(+r.avg_entry_est).toFixed(2)}</span>${r.partial_realized_pnl!=null?`<span class="mut">${T('已部分平仓，已实现','partly closed, realized')} ${compact(r.partial_realized_pnl)} U</span>`:''}<span class="mut">${T('首笔','first')} ${r.first_order_sgt.slice(5)} · ${T('最近','last')} ${r.last_order_sgt.slice(5)} SGT · ${r.n_orders} ${T('笔订单','orders')}</span></div>`).join(''):`<div class="mut" style="margin-top:6px">${T('按目前的订单记录，没有推测出未平仓仓位。','No open position inferred from current orders.')}</div>`}
 <div class="legend">${T(`币安对非跟单者隐藏当前持仓。这里用“最近一次平仓之后、同品种同方向的开仓订单，减去之后的平仓订单”来推测，订单数据截至 ${(OG.orders_until||'').slice(5)} SGT，每晚更新，可能滞后。`,`Binance hides current positions from non-copiers. This infers them from opening orders after the latest close of the same symbol and side, net of later closing orders. Orders up to ${(OG.orders_until||'').slice(5)} SGT, refreshed nightly, so it can lag.`)}</div></div>
 <div class="card"><b>${T('跟单数据变化','Copier & AUM history')}</b>${CP.status==='accumulating'?`<span class="badge" style="margin-left:6px">${T(`累积中 · ${CP.n_days}/${CP.min_days} 天`,`accumulating · ${CP.n_days}/${CP.min_days} days`)}</span>`:''}
 <div class="kvs"><div><span class="mut">${T('跟单人数','Copiers')}</span><b>${fmt(cl.currentCopyCount)}/${fmt(cl.maxCopyCount)}</b></div><div><span class="mut">${T('跟单资金','Copy AUM')}</span><b>${compact(cl.copyAum||0)} U</b></div><div><span class="mut">${T('收藏数','Favourites')}</span><b>${fmt(cl.favoriteCount)}</b></div><div><span class="mut">${T('模拟跟单','Mock copiers')}</span><b>${fmt(cl.mockCopyCount)}</b></div><div><span class="mut">${T('累计跟单过','Total ever copied')}</span><b>${fmt(cl.totalCopyCount)}</b></div><div><span class="mut">${T('跟单者盈亏','Copier PnL')}</span><b>${compact(cl.copierPnl||0)} U</b></div></div>
 ${cs.length>=2?'<div id="cpHist" class="chart" style="height:180px"></div>':''}
 <div class="legend">${T(`每晚记录一次快照（已有 ${CP.n_snapshots} 次）。攒够 ${CP.min_days} 天后，再看跟单资金、收藏数和他的推文、大单之间的关系。`,`One snapshot per nightly run (${CP.n_snapshots} so far). Once ${CP.min_days} days accumulate, the site will look at how copy AUM and favourites move around his posts and big trades.`)}</div></div></div>
 <h3>${T('接下来的宏观事件','Upcoming macro events')}</h3>
 <div class="tw"><table><thead><tr><th>${T('时间 (SGT)','Time (SGT)')}</th><th>${T('事件','Event')}</th><th class="hide-m">${T('来源','Source')}</th></tr></thead><tbody>${(MC.upcoming||[]).map(e=>`<tr><td>${e.sgt}</td><td>${e.name}</td><td class="hide-m mut" style="white-space:normal">${esc(e.source)}</td></tr>`).join('')}</tbody></table></div>
 <div class="legend">${T('日期来自美联储 FOMC 日程、BLS 发布日程和公司 IR 公告，配置在 pipeline/macro_calendar.json；2027 年 FOMC 日期为美联储标注的暂定日期。','Dates from the Fed FOMC calendar, the BLS release schedule and company IR notices, kept in pipeline/macro_calendar.json; 2027 FOMC dates are tentative per the Fed.')}</div>
 </section>`}
function drawFull(){const el=$('#fullChart');if(!el||!D.extras)return;const F=D.extras.full;const c=baseChart(el,{timeScale:{borderColor:'#232c40',timeVisible:false}});charts.push(c);
 const pt=x=>({time:Math.floor(Date.parse(x.d+'T00:00:00Z')/1000),value:x.cum});const pre=F.daily.filter(x=>x.d<F.window_start),post=F.daily.filter(x=>x.d>=F.window_start);
 const fm={type:'custom',formatter:v=>compact(v)};
 const s1=c.addAreaSeries({lineColor:'#8a94a8',topColor:'rgba(138,148,168,.3)',bottomColor:'rgba(138,148,168,0)',lineWidth:2,priceFormat:fm,lastValueVisible:false,priceLineVisible:false});s1.setData([...pre,post[0]].filter(Boolean).map(pt));
 const s2=c.addAreaSeries({lineColor:'#f0b90b',topColor:'rgba(240,185,11,.35)',bottomColor:'rgba(240,185,11,0)',lineWidth:2,priceFormat:fm});s2.setData(post.map(pt));c.timeScale().fitContent();
 const h=$('#cpHist');if(h){const cs=D.extras.copiers.series||[];const m=new Map();cs.forEach(x=>{const t=Math.floor(sgtMs(x.t)/1000)+SGT,v=x.copyAum;if(Number.isFinite(t)&&v!=null&&Number.isFinite(Number(v)))m.set(t,{time:t,value:Number(v)})});const data=[...m.values()].sort((a,b)=>a.time-b.time);const c2=baseChart(h);charts.push(c2);const s=c2.addLineSeries({color:'#3b82f6',lineWidth:2,priceFormat:fm});s.setData(data);c2.timeScale().fitContent()}}

function latestSec(){const X=D.latest;if(!X||!X.show){const ok0=okxLatest();return ok0?`<section class="latest" id="latest"><div class="lt-head"><span class="lt-badge">${T('最新动态 · 当前重点','Latest · Current focus')}</span></div>${ok0}</section>`:''}
 const A=X.asset,short=String(X.side).toLowerCase().startsWith('s');
 const sideZ=short?'空单':'多单',sideE=short?'short':'long';
 const md=s=>MD(s),hm=s=>s.slice(11,16),mdt=s=>`${MD(s)} ${hm(s)}`;
 const mde=s=>ME(s),mdte=s=>`${ME(s)} ${hm(s)}`;
 const wan=v=>(Math.abs(v)>=1e4?`${(Math.abs(v)/1e4).toFixed(1)} 万`:`${Math.abs(Math.round(v))}`)+' U';
 const wanS=v=>(v<0?'−':'+')+wan(v);
 const musd=v=>(Math.abs(v)>=1e6?`${(Math.abs(v)/1e6).toFixed(2)}M`:`${Math.round(Math.abs(v)/1e3)}k`)+' USDT';
 const musdS=v=>(v<0?'−':'+')+musd(v);
 const px=v=>v==null?'–':(+v).toFixed(2);
 const up=X.move_pct>0, adv=short?up:!up;
 const k=(l,v,s,c)=>`<div class="lt-k"><div class="l">${l}</div><div class="v ${c||''}">${v}</div><div class="s">${s||''}</div></div>`;
 let lead,leadE,cards,body='',bodyE='';
 const P=X.prev,AC=X.acct,MG=X.margin;
 if(X.mode==='open'){
  const LP=(a,id)=>`<span data-lp="${id}">${a}</span>`;
  lead=`按订单记录推测，熬鹰在 ${mdt(X.first_order_sgt)}–${hm(X.last_order_sgt)}（UTC+8）分 ${X.n_orders} 笔开了一笔 ${A} ${sideZ}，约 ${fmt(Math.round(X.qty_est))} 个，推断均价约 ${px(X.avg_entry_est)}，名义约 ${wan(X.notional_est)}。截至 ${LP(mdt(X.price_sgt),'asof')}，${A} 价格 ${LP(px(X.price),'px')}，比推断均价${LP(up?'高':'低','dir')} ${LP(Math.abs(X.move_pct).toFixed(2),'mv')}%，按推断仓位估算浮${LP(X.upnl_est<0?'亏':'盈','pl')}约 <em>${LP(wan(Math.abs(X.upnl_est)),'upnl')}</em>。`;
  leadE=`Based on order records, 熬鹰 appears to have opened an ${A} ${sideE} in ${X.n_orders} orders between ${mdte(X.first_order_sgt)} and ${hm(X.last_order_sgt)} (UTC+8): about ${fmt(Math.round(X.qty_est))} units at an inferred average of ${px(X.avg_entry_est)}, roughly ${musd(X.notional_est)} notional. As of ${LP(mdte(X.price_sgt),'asof')}, ${A} trades at ${LP(px(X.price),'px')}, ${LP(Math.abs(X.move_pct).toFixed(2),'mv')}% ${LP(up?'above':'below','dir')} that average, an estimated unrealised ${LP(X.upnl_est<0?'loss':'gain','pl')} of about <em>${LP(musd(X.upnl_est),'upnl')}</em>.`;
  const W=v=>T(wan(v),musd(v)),WS=v=>T(wanS(v),musdS(v));
  cards=k(T(`推断持仓 · ${A} ${sideZ}`,`Inferred · ${A} ${sideE}`),T(`约 ${wan(X.notional_est)}`,`≈${musd(X.notional_est)}`),T(`${fmt(Math.round(X.qty_est))} 个 · ${X.n_orders} 笔开仓单`,`${fmt(Math.round(X.qty_est))} units · ${X.n_orders} opening orders`))
   +k(T('推断均价 → 现价',`Inferred avg → price`),`${px(X.avg_entry_est)} → ${LP(px(X.price),'px')}`,short?T(`开仓后最高 ${LP(px(X.extreme_since_open),'ext')}`,`high since entry ${LP(px(X.extreme_since_open),'ext')}`):T(`开仓后最低 ${LP(px(X.extreme_since_open),'ext')}`,`low since entry ${LP(px(X.extreme_since_open),'ext')}`))
   +k(T(`价格相对推断均价`,`Price vs inferred avg`),`${LP(`${up?'+':''}${X.move_pct.toFixed(2)}%`,'mvp')}`,LP(T(adv?'对这笔仓位不利':'对这笔仓位有利',adv?'against the position':'in favour of the position'),'advs'),adv?'dn':'up')
   +k(T('估算浮盈浮亏','Estimated unrealised PnL'),X.upnl_est!=null?LP(WS(X.upnl_est),'upnls'):'–',T('按推断数量 × 价差估算，未计手续费和资金费','inferred size × price gap; excl. fees and funding'),cls(X.upnl_est));
  if(P){const c1=(P.closes||[])[0];
   body+=`<p><b>${T('前一笔 '+A+'：','Previous '+A+' trade: ')}</b>${T(`${mdt(P.opened_sgt)} 开${P.side==='Short'?'空':'多'}，均价 ${px(P.avg_entry)}，名义约 ${wan(P.notional)}。${c1?`${mdt(c1.sgt)} 先平掉约一半（${fmt(Math.round(c1.qty))} 个，均价 ${px(c1.price)}）；`:''}剩余部分在 ${mdt(P.closed_sgt)} 前后平掉，平仓均价 ${px(P.avg_exit)}。这笔按币安已平仓记录合计 ${wanS(P.pnl)}。`,
    `opened ${P.side.toLowerCase()} ${mdte(P.opened_sgt)}, average ${px(P.avg_entry)}, about ${musd(P.notional)} notional. ${c1?`About half (${fmt(Math.round(c1.qty))} units at ${px(c1.price)}) was closed at ${mdte(c1.sgt)}; `:''}the rest was closed around ${mdte(P.closed_sgt)}, average exit ${px(P.avg_exit)}. Binance's closed-position record shows ${musdS(P.pnl)} for this trade.`)}</p>`}
  if(AC){const cs=X.closed_since_open||{n:0};
   body+=`<p><b>${T('账户变化：','Account: ')}</b>${T(`开仓后${cs.n?`有 ${cs.n} 笔已平仓，合计 ${wanS(cs.pnl)}`:'没有新的已平仓'}。币安全周期累计盈亏（含未实现盈亏）从开仓前一日线 ${wan(AC.base)} 变为 ${mdt(AC.last_sgt)} 的 ${wan(AC.last)}，变化 ${wanS(AC.change)}。${MG?`带单账户保证金余额从 ${mdt(MG.base_sgt)} 的 ${wan(MG.base)} 变为 ${mdt(MG.last_sgt)} 的 ${wan(MG.last)}（${wanS(MG.change)}）。`:''}${cs.n?'':'这段回撤很可能主要来自这笔推断仓位的浮动盈亏，属于推断。'}`,
    `${cs.n?`${cs.n} position(s) closed after the entry, totalling ${musdS(cs.pnl)}`:'no positions have closed since the entry'}. Binance's full-period cumulative PnL (including unrealised) moved from ${musd(AC.base)} on the daily point before the entry to ${musd(AC.last)} at ${mdte(AC.last_sgt)} (${musdS(AC.change)}). ${MG?`The lead account's margin balance went from ${musd(MG.base)} (${mdte(MG.base_sgt)}) to ${musd(MG.last)} (${mdte(MG.last_sgt)}), ${musdS(MG.change)}. `:''}${cs.n?'':'This drawdown most likely comes mainly from the unrealised PnL of the inferred position; that link is an inference.'}`)}</p>`}
 } else {
  lead=`${A} ${sideZ}已平仓：${mdt(X.opened_sgt)} 开仓，均价 ${px(X.avg_entry)}；${mdt(X.closed_sgt)} 平仓，均价 ${px(X.avg_exit)}，按币安已平仓记录 ${wanS(X.pnl)}。`;
  leadE=`The ${A} ${sideE} is closed: opened ${mdte(X.opened_sgt)} at ${px(X.avg_entry)}, closed ${mdte(X.closed_sgt)} at ${px(X.avg_exit)}; Binance's closed-position record shows ${musdS(X.pnl)}.`;
  const W=v=>T(wan(v),musd(v)),WS=v=>T(wanS(v),musdS(v));
  cards=k(T(`${A} ${sideZ} 结果`,`${A} ${sideE} result`),WS(X.pnl),T(`名义约 ${wan(X.notional)} · 持仓 ${X.hold_h} 小时`,`≈${musd(X.notional)} notional · held ${X.hold_h}h`),cls(X.pnl))
   +k(T('开仓均价 → 平仓均价','Avg entry → exit'),`${px(X.avg_entry)} → ${px(X.avg_exit)}`,T(`${mdt(X.opened_sgt)} → ${mdt(X.closed_sgt)}`,`${mdte(X.opened_sgt)} → ${mdte(X.closed_sgt)}`))
   +(AC?k(T('全周期累计盈亏','Full-period cum. PnL'),W(AC.last),T(`开仓前 ${wan(AC.base)} · ${wanS(AC.change)}`,`before entry ${musd(AC.base)} · ${musdS(AC.change)}`)):'')
   +(P?k(T('前一笔 '+A,'Previous '+A),WS(P.pnl),`${md(P.opened_sgt)} → ${md(P.closed_sgt)}`,cls(P.pnl)):'');
 }
 const posts=(X.posts||[]);
 const okxL=okxLatest();
 return `<section class="latest" id="latest"><div class="lt-head"><span class="lt-badge">${T('最新动态 · 当前重点','Latest · Current focus')}</span>${X.mode==='open'?`<span class="badge">${T('持仓为推断，非币安公开数据','position inferred, not published by Binance')}</span>`:`<span class="badge">${T('已平仓','closed')}</span>`}<span class="lt-upd mut">${T('数据截至 ','Data as of ')}${mdt(X.generated_sgt)} (UTC+8)</span></div>
 <p class="lt-lead">${T(lead,leadE)}</p>
 <div class="lt-grid">${cards}</div>${okxL}
 <div class="lt-body"><div class="lt-chartbox"><div id="ltChart" class="chart lt-chart"></div><div class="legend"><span><i class="dot" style="background:#f0b90b"></i>${T(X.mode==='open'?'推断均价线':'开仓均价线',X.mode==='open'?'inferred average entry':'average entry')}</span>${P?`<span>▲▼ ${T('前一笔开/平仓','previous trade open/close')}</span>`:''}<span>■ ${T('本笔开仓','this entry')}</span></div></div>
 <div class="lt-txt">${body}${posts.length?`<div class="lt-posts"><b>${T('相关推文（按时间）','Related posts (chronological)')}</b>${posts.map(p=>`<a class="lt-post" href="${esc(p.url)}" target="_blank" rel="noopener"><span class="mut">${mdt(p.sgt)}</span> ${esc(p.text.replace(/https:\/\/t\.co\/\S+/g,'').replace(/\s+/g,' ').trim())}</a>`).join('')}</div>`:''}
 <div class="legend">${T(`币安对非跟单者隐藏当前持仓，持仓数量和均价由开仓订单推算（订单截至 ${X.orders_until?mdt(X.orders_until):'–'} UTC+8）；价格取最新 1 小时 K 线收盘价；页面打开后会直接读取币安公开行情，约每 30 秒刷新一次现价与估算浮盈浮亏（连不上时保留快照数据）。平仓后本板块会改为平仓结果，几天后自动撤下。`,`Binance hides live positions from non-copiers, so size and average entry are inferred from opening orders (orders up to ${X.orders_until?mdte(X.orders_until):'–'} UTC+8); the price is the latest 1h close; while the page is open it also reads Binance's public market data and refreshes the price and estimated unrealised PnL about every 30 seconds (the snapshot is kept if that feed is unavailable). Once the position closes, this block shows the result and is removed automatically a few days later.`)}</div></div></div></section>`}

// ---- v9: live price & estimated unrealised PnL for the inferred open position (browser -> Binance public futures ticker, every 30s)
const LIVE={timer:null,busy:false,last:null,fails:0};
const LIVE_MS=30000;
function liveActive(){const X=D.latest;return !!(X&&X.show&&X.mode==='open'&&X.symbol&&X.qty_est&&X.avg_entry_est)}
function liveClock(ms){const d=new Date(ms+8*3600e3),p=n=>String(n).padStart(2,'0');return `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`}
function liveMD(ms,en){const d=new Date(ms+8*3600e3);const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return en?`${M[d.getUTCMonth()]} ${d.getUTCDate()} ${liveClock(ms).slice(0,5)}`:`${d.getUTCMonth()+1}/${d.getUTCDate()} ${liveClock(ms).slice(0,5)}`}
function liveApply(){
 if(!liveActive()||!LIVE.last)return;
 const X=D.latest,sec=document.getElementById('latest');if(!sec)return;
 const px=LIVE.last.price,ref=+X.avg_entry_est,q=+X.qty_est,short=String(X.side).toLowerCase().startsWith('s');
 const move=Math.round((px/ref-1)*10000)/100, upnl=Math.round(short?q*(ref-px):q*(px-ref));
 const up=move>0, adv=short?up:!up;
 const wan=v=>(Math.abs(v)>=1e4?`${(Math.abs(v)/1e4).toFixed(1)} 万`:`${Math.abs(Math.round(v))}`)+' U';
 const musd=v=>(Math.abs(v)>=1e6?`${(Math.abs(v)/1e6).toFixed(2)}M`:`${Math.round(Math.abs(v)/1e3)}k`)+' USDT';
 const wanS=v=>(v<0?'−':'+')+wan(v), musdS=v=>(v<0?'−':'+')+musd(v);
 const f2=v=>(+v).toFixed(2);
 const set=(id,txt,root)=>{root.querySelectorAll(`[data-lp="${id}"]`).forEach(e=>{if(e.textContent!==txt)e.textContent=txt})};
 const lead=sec.querySelector('.lt-lead')||sec, grid=sec.querySelector('.lt-grid')||sec;
 set('asof',liveMD(LIVE.last.ms,LANG==='en'),lead); set('px',f2(px),lead); set('dir',T(up?'高':'低',up?'above':'below'),lead);
 set('mv',Math.abs(move).toFixed(2),lead); set('pl',T(upnl<0?'亏':'盈',upnl<0?'loss':'gain'),lead); set('upnl',T(wan(Math.abs(upnl)),musd(upnl)),lead);
 set('px',f2(px),grid); set('mvp',`${up?'+':''}${move.toFixed(2)}%`,grid);
 set('advs',T(adv?'对这笔仓位不利':'对这笔仓位有利',adv?'against the position':'in favour of the position'),grid);
 set('upnls',T(wanS(upnl),musdS(upnl)),grid);
 grid.querySelectorAll('[data-lp="mvp"]').forEach(e=>{const c=e.closest('.lt-k');if(c){const v=c.querySelector('.v');v.classList.remove('up','dn');v.classList.add(adv?'dn':'up')}});
 grid.querySelectorAll('[data-lp="upnls"]').forEach(e=>{const c=e.closest('.lt-k');if(c){const v=c.querySelector('.v');v.classList.remove('up','dn');if(cls(upnl))v.classList.add(cls(upnl))}});
 const ext=X.extreme_since_open!=null?+X.extreme_since_open:null;
 if(ext!=null){const nx=short?Math.max(ext,px):Math.min(ext,px);set('ext',f2(nx),grid)}
 let ind=sec.querySelector('.lt-live');const head=sec.querySelector('.lt-head');
 if(!ind&&head){ind=document.createElement('span');ind.className='lt-live';head.insertBefore(ind,head.querySelector('.lt-upd'))}
 if(ind)ind.innerHTML=`<i></i>${T('实时','Live')} ${liveClock(LIVE.last.ms)} (UTC+8)`;
}
async function liveFetch(){
 if(VIEW!=='aoying')return;
 if(!liveActive()||LIVE.busy||document.visibilityState!=='visible')return;
 LIVE.busy=true;const sym=encodeURIComponent(D.latest.symbol);const ctl=typeof AbortController!=='undefined'?new AbortController():null;
 const to=ctl?setTimeout(()=>ctl.abort(),8000):null;
 try{
  let px=null;
  for(const u of [`https://fapi.binance.com/fapi/v1/ticker/price?symbol=${sym}`,`https://www.binance.com/fapi/v1/ticker/price?symbol=${sym}`]){
   try{const r=await fetch(u,{signal:ctl?ctl.signal:undefined,cache:'no-store'});if(!r.ok)continue;const j=await r.json();const v=parseFloat(j&&j.price);if(v>0){px=v;break}}catch(e){if(ctl&&ctl.signal.aborted)break}
  }
  if(px){LIVE.last={price:px,ms:Date.now()};LIVE.fails=0;liveApply()}else LIVE.fails++;
 }catch(e){LIVE.fails++}
 finally{if(to)clearTimeout(to);LIVE.busy=false}
}
function liveStart(){
 if(LIVE.timer){clearInterval(LIVE.timer);LIVE.timer=null}
 if(!liveActive())return;
 liveApply();
 liveFetch();
 LIVE.timer=setInterval(liveFetch,LIVE_MS);
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&liveActive())liveFetch()});
function drawLatest(){const el=$('#ltChart');const X=D.latest;if(!el||!X||!X.show||!(X.bars||[]).length)return;
 const c=baseChart(el);charts.push(c);
 const s=c.addCandlestickSeries({upColor:'#16c784',downColor:'#ea3943',borderVisible:false,wickUpColor:'#16c784',wickDownColor:'#ea3943',priceFormat:{type:'price',precision:2,minMove:0.01}});
 s.setData(X.bars.map(b=>({time:b[0]+SGT,open:b[1],high:b[2],low:b[3],close:b[4]})));
 const H=3600,snap=t=>Math.floor((t+SGT)/H)*H,sec=s0=>Math.floor(ms_of_sgt(s0)/1000);
 const short=String(X.side).toLowerCase().startsWith('s');const mk=[];
 const P=X.prev;if(P){mk.push({time:snap(sec(P.opened_sgt)),position:P.side==='Short'?'aboveBar':'belowBar',color:'#8a94a8',shape:P.side==='Short'?'arrowDown':'arrowUp',text:T('前一笔开','prev open')});
  const cls0=[...new Set((P.closes||[]).map(x=>snap(sec(x.sgt.slice(0,16)))))];cls0.forEach((t,i)=>mk.push({time:t,position:P.side==='Short'?'belowBar':'aboveBar',color:'#8a94a8',shape:'square',text:i===0?T('前一笔平','prev close'):''}))}
 const t0=X.mode==='open'?X.first_order_sgt:X.opened_sgt;
 mk.push({time:snap(sec(t0)),position:short?'aboveBar':'belowBar',color:short?'#ea3943':'#16c784',shape:short?'arrowDown':'arrowUp',text:T(X.mode==='open'?'本笔开仓（推断）':'本笔开仓','entry')});
 if(X.mode==='closed')mk.push({time:snap(sec(X.closed_sgt)),position:'belowBar',color:X.pnl>=0?'#16c784':'#ea3943',shape:'square',text:T('平仓','close')});
  mk.sort((a,b)=>a.time-b.time);s.setMarkers(mk);
 const ref=X.mode==='open'?X.avg_entry_est:X.avg_entry;
 if(ref)s.createPriceLine({price:ref,color:'#f0b90b',lineWidth:1,lineStyle:2,axisLabelVisible:true,title:T(X.mode==='open'?'推断均价':'开仓均价',X.mode==='open'?'inferred avg':'avg entry')});
 c.timeScale().fitContent();setTimeout(()=>{try{c.timeScale().fitContent()}catch(e){}},120)}
const ms_of_sgt=s=>Date.parse(s.replace(' ','T')+(s.length<=16?':00':'')+'+08:00');



// ---- v8: latest OKX situation inside the top latest block + cross-exchange combined totals
function okxLatest(){const O=D.okx;if(!O||!O.stats||!O.stats.all)return '';
 const P=(O.positions||[]).slice().sort((a,b)=>b.closed_ms-a.closed_ms),L=P[0],OP=O.open_positions||[],eq=(O.overview||{}).equity,M=O.stats.this_month,nk=esc((O.profile||{}).nickname||'');
 const nm=r=>esc(r.lead_asset||r.asset)+(r.lead_asset&&r.asset!==r.lead_asset?T('（OKX 显示为 '+esc(r.asset)+'）',' (shown on OKX as '+esc(r.asset)+')'):'');
 const sdZ=r=>r.side==='Short'?'空单':'多单',sdE=r=>r.side==='Short'?'short':'long';
 const dt=s=>MD(s)+' '+s.slice(11,16),dte=s=>ME(s)+' '+s.slice(11,16);
 let zh,en;
 if(OP.length){zh='OKX 公开账户「'+nk+'」目前有 '+OP.length+' 个持仓';en='The OKX public profile "'+nk+'" has '+OP.length+' open position(s) now';}
 else{zh='OKX 公开账户「'+nk+'」目前<b>无持仓</b>';en='The OKX public profile "'+nk+'" has <b>no open positions</b> now';}
 if(eq!=null){zh+='，账户权益约 '+fmt(eq)+' U';en+='; account equity is about '+fmt(eq)+' USDT';}
 zh+='。';en+='.';
 if(L){zh+='最近一笔已平仓：'+dt(L.opened_sgt)+' 开 '+nm(L)+' '+sdZ(L)+'（'+L.lever+'x），'+dt(L.closed_sgt)+(L.liquidated?' 被<strong>强平</strong>':' 平仓')+'，已实现盈亏 <span class="'+cls(L.pnl)+'">'+money(Math.round(L.pnl))+' U</span>。';
  en+=' Last closed position: '+nm(L)+' '+sdE(L)+' ('+L.lever+'x), opened '+dte(L.opened_sgt)+', '+(L.liquidated?'<strong>liquidated</strong>':'closed')+' '+dte(L.closed_sgt)+', realised <span class="'+cls(L.pnl)+'">'+money(Math.round(L.pnl))+' USDT</span>.';}
 if(M){zh+=' '+(+M.month.slice(5))+' 月 OKX 共 '+M.n+' 笔已平仓，合计 <span class="'+cls(M.pnl)+'">'+money(M.pnl)+' U</span>。';
  en+=' In '+ME(M.month+'-01').split(' ')[0]+', OKX closed '+M.n+' position(s) totalling <span class="'+cls(M.pnl)+'">'+money(M.pnl)+' USDT</span>.';}
 const stale=okxStale();
 return '<div class="lt-okx"><div class="lt-okx-h"><b>'+T('OKX 最新情况','Latest on OKX')+'</b><span class="mut">'+T('OKX 数据抓取于 ','OKX data fetched ')+esc(O.last_ok_sgt||O.fetched_sgt||'–')+' (UTC+8)</span>'+(stale?'<span class="stale-tag">'+T('不是最新','may be out of date')+'</span>':'')+'</div>'+
  '<p>'+T(zh,en)+' <a href="#okx">'+T('OKX 明细见第八节','OKX detail in section 8')+'</a></p>'+
  '<div class="mut lt-okx-a">'+T('归属说明：该 OKX 主页的昵称和简介「是本人，占个名，防山寨。」指向熬鹰本人，但他没有在 X 上直接确认过这个 OKX 账户。','Attribution: the nickname and bio of this OKX profile ("It is me, just reserving the name against impersonators") point to 熬鹰, but he has not directly confirmed this OKX account on X.')+'</div></div>';
}
function okxWin(start){const O=D.okx;if(!O||!(O.positions||[]).length)return null;const rows=O.positions.filter(r=>r.opened_sgt.slice(0,10)>=start);const w=rows.filter(r=>r.pnl>0).length;
 return {n:rows.length,wins:w,pnl:rows.reduce((a,r)=>a+r.pnl,0),price:rows.reduce((a,r)=>a+(r.price_pnl||0),0),fee:rows.reduce((a,r)=>a+(r.fee||0),0),funding:rows.reduce((a,r)=>a+(r.funding||0),0)};}
function combinedBlock(){const O=D.okx,E=D.extras;if(!O||!O.stats||!O.stats.all||!E||!E.full)return '';
 const F=E.full,o=D.summary.stats.overall,LS=O.lead_start||F.start,A=okxWin(LS),B=okxWin(R0());if(!A||!B)return '';
 const cA=F.total+A.pnl,cB=o.pnl+B.pnl,stale=okxStale();
 const bw=D.trades_table.filter(t=>t.pnl_usdt>0).length;
 const row=(l,v,sub)=>'<tr><td>'+l+(sub?'<div class="mut sm">'+sub+'</div>':'')+'</td><td class="r '+cls(v)+'">'+money(Math.round(v))+'</td></tr>';
 const tbl=rows=>'<div class="tw cx-t"><table><tbody>'+rows+'</tbody></table></div>';
 const okxSub=w=>T('OKX 已实现盈亏，含手续费和资金费 · 盈利 '+w.wins+' 笔','OKX realised PnL, incl. fees and funding · '+w.wins+' winners');
 return '<div class="cx" id="combined"><div class="cx-h"><b>'+T('跨交易所合计 · 币安带单号 + OKX 公开账户','Cross-exchange total · Binance lead + OKX public profile')+'</b>'+(stale?'<span class="stale-tag">'+T('OKX 数据不是最新','OKX data may be out of date')+'</span>':'')+'</div>'+
 '<div class="cx-grid">'+
 '<div class="cx-c"><div class="dwh">'+T('全周期 '+MD(F.start)+'–'+MD(F.end)+' · 账户口径合计','Full period '+ME(F.start)+'–'+ME(F.end)+' · account-level total')+'</div><div class="dwv '+cls(cA)+'">'+money(Math.round(cA))+' U</div>'+
  tbl(row(T('币安带单号：日线累计盈亏','Binance lead: daily cumulative PnL'),F.total,T('含未实现盈亏；截至 '+MD(F.end),'incl. unrealised PnL; as of '+ME(F.end)))+row(T('OKX：'+MD(LS)+' 以来已实现盈亏','OKX: realised PnL since '+ME(LS)),A.pnl,okxSub(A)))+
  '<div class="dws">'+T('同一起点（带单号 6/3 开号）。OKX 当前无持仓，已实现盈亏即其账户结果；币安日线含推断中 ANT 空单的未实现盈亏。','Same start (the lead account opened on Jun 3). OKX has no open positions, so its realised PnL is its account result; the Binance daily figure includes the unrealised PnL of the inferred ANT short.')+'</div></div>'+
 '<div class="cx-c"><div class="dwh">'+T('逐笔口径 '+MD(R0())+'–'+MD(R1())+' · 已平仓合计','Per-trade '+ME(R0())+'–'+ME(R1())+' · closed-position total')+'</div><div class="dwv '+cls(cB)+'">'+money(Math.round(cB))+' U</div>'+
  tbl(row(T('币安带单号：'+o.n+' 笔已平仓','Binance lead: '+o.n+' closed'),o.pnl,T('平仓盈亏，不含手续费和资金费 · 盈利 '+bw+' 笔','closing PnL, excl. fees and funding · '+bw+' winners'))+row(T('OKX：'+MD(R0())+' 以来开仓的 '+B.n+' 笔已平仓','OKX: '+B.n+' closed, opened since '+ME(R0())),B.pnl,okxSub(B)))+
  '<div class="dws">'+T('合计笔数 '+(o.n+B.n)+'（币安带单号 '+o.n+' 笔 + OKX '+B.n+' 笔）；盈利 '+(bw+B.wins)+' 笔。两边盈亏口径略有差别，见下方说明。','Combined count '+(o.n+B.n)+' (Binance lead '+o.n+' + OKX '+B.n+'); '+(bw+B.wins)+' winners. PnL definitions differ slightly; see the note below.')+'</div></div>'+
 '</div><div class="cx-n mut">'+T('口径说明：币安已平仓盈亏是币安仓位记录里的平仓盈亏，不含手续费和资金费；OKX 已实现盈亏含手续费和资金费，因此 OKX 部分相对偏保守。OKX 公开账户不是带单产品，按“不同交易所的总数合并、不区分是否带单”的口径计入。OKX 归属见最新动态里的说明；他本人披露的其他账户没有公开逐笔数据，未计入。下方两张卡仍是币安带单号单独的数字。',
  'Definitions: Binance closed PnL is the closing PnL in Binance position records, excluding fees and funding; OKX realised PnL includes fees and funding, so the OKX part is comparatively conservative. The OKX public profile is not a copy-trading product; it is included here because totals are combined across exchanges regardless of lead status. See the latest block for the OKX attribution note. Other accounts he has self-disclosed have no public per-trade data and are not included. The two cards below remain Binance lead-only figures.')+'</div></div>';
}

// ---- v7: OKX public profile + self-disclosures
function okxStale(){const O=D.okx;if(!O)return true;if(O.stale)return true;const t=O.fetched_sgt?sgtMs(O.fetched_sgt):0;return Date.now()-t>36*3600e3}
function okxSec(){const O=D.okx;if(!O||!O.stats||!O.stats.all)return '';
 const S=O.stats,A=S.all,L=S.since_lead_start,M=S.this_month,P=O.profile||{},OV=O.overview||{};
 const wan=v=>(Math.abs(v)>=1e4?(v/1e4).toFixed(1)+' 万':fmt(v))+' U',wanS=v=>(v>0?'+':v<0?'−':'')+wan(Math.abs(v));
 const kU=v=>(v>0?'+':v<0?'−':'')+(Math.abs(v)>=1e3?(Math.abs(v)/1e3).toFixed(1)+'K':fmt(Math.abs(v)))+' USDT';
 const LS=MD(O.lead_start),LSe=ME(O.lead_start),mon=(M.month||'').slice(5);
 const op=(O.open_positions||[]).length,eq=OV.equity,as=(O.assets||[]).map(a=>fmt(a.amount,2)+' '+a.currency).join(', ');
 const stale=okxStale();
 const zh='OKX 公开账户：'+(+mon)+' 月 '+M.n+' 笔合计 <em>'+wanS(M.pnl)+'</em>；'+LS+' 以来（与带单号同期）'+L.n+' 笔合计 <em>'+wanS(L.pnl)+'</em>，胜率 '+pct(L.win_rate)+'；页面可见的全部 '+A.n+' 笔合计 '+wanS(A.pnl)+'，其中 '+A.liquidations+' 笔被强平。'+(op?'目前有 '+op+' 个持仓。':'目前无持仓')+(eq!=null?'，账户权益约 '+fmt(eq)+' U'+(as?'（资产 '+as+'）':''):'')+'。';
 const en='OKX public profile: '+M.n+' trades in '+ME(M.month+'-01').split(' ')[0]+' total <em>'+kU(M.pnl)+'</em>; since '+LSe+' (same period as the lead account) '+L.n+' trades total <em>'+kU(L.pnl)+'</em>, win rate '+pct(L.win_rate)+'; all '+A.n+' visible trades total '+kU(A.pnl)+', '+A.liquidations+' of them liquidated. '+(op?op+' open position(s) now':'No open positions now')+(eq!=null?'; account equity about '+fmt(eq)+' USDT'+(as?' (assets: '+as+')':''):'')+'.';
 const kpi=(l,o,s)=>'<div class="card kpi"><div class="l">'+l+'</div><div class="v '+cls(o.pnl)+'">'+money(o.pnl)+'</div><div class="s">'+o.n+' '+T('笔','trades')+' · '+T('胜率','win')+' '+pct(o.win_rate)+' · '+T('强平','liq.')+' '+o.liquidations+(s?' · '+s:'')+'</div></div>';
 const nm=r=>esc(r.asset)+(r.asset!==r.lead_asset?'<span class="mut">（'+esc(r.lead_asset)+'）</span>':'');
 const sd=r=>r.side==='Long'?'<span class="up">'+T('多','Long')+'</span>':'<span class="dn">'+T('空','Short')+'</span>';
 const lsMs=sgtMs(O.lead_start+' 00:00');
 const mt=O.positions.filter(r=>r.opened_ms>=lsMs&&((r.lead_match||[]).length||r.lead_open_inferred));
 const leadCell=r=>(r.lead_match||[]).length?r.lead_match.map(b=>MD(b.opened_sgt)+' '+b.opened_sgt.slice(11)+' → '+MD(b.closed_sgt)+' '+b.closed_sgt.slice(11)+' · '+b.leverage+'x · <span class="'+cls(b.pnl)+'">'+money(b.pnl)+'</span>').join('<br>'):
   T('按订单推断仍持有（推断开仓 '+MD(r.lead_open_inferred.first_order_sgt)+' '+r.lead_open_inferred.first_order_sgt.slice(11)+'，均价约 '+(+r.lead_open_inferred.avg_entry_est).toFixed(2)+'）','Inferred still open from orders (inferred entry '+ME(r.lead_open_inferred.first_order_sgt)+' '+r.lead_open_inferred.first_order_sgt.slice(11)+', avg ≈ '+(+r.lead_open_inferred.avg_entry_est).toFixed(2)+')');
 const dt=r=>MD(r.opened_sgt)+' '+r.opened_sgt.slice(11)+' → '+MD(r.closed_sgt)+' '+r.closed_sgt.slice(11);const row=r=>'<tr><td>'+nm(r)+' '+sd(r)+' <span class="mut">'+r.lever+'x</span><div class="only-m mut sm">'+dt(r)+'</div></td><td class="nw hide-m">'+MD(r.opened_sgt)+' '+r.opened_sgt.slice(11)+' → '+MD(r.closed_sgt)+' '+r.closed_sgt.slice(11)+'</td><td class="r hide-m">'+fmt(r.open_px,2)+' → '+fmt(r.close_px,2)+'</td><td class="r '+cls(r.pnl)+'">'+money(r.pnl)+(r.liquidated?' <span class="liq">'+T('强平','liq')+'</span>':'')+'</td>';
 const mtot=mt.reduce((a,r)=>a+r.pnl,0),ltot=mt.reduce((a,r)=>a+(r.lead_match||[]).reduce((b,x)=>b+x.pnl,0),0);
 return '<section id="okx"><h2>'+T('八、OKX 公开账户（逐笔明细）','8 · OKX public profile (position detail)')+'</h2>'+
 '<div class="okx-attr"><b>'+T('归属说明：','Attribution: ')+'</b>'+T('OKX 上有一个公开的个人交易主页 <a href="'+O.url+'" target="_blank" rel="noopener">'+O.unique_name+'</a>，昵称「'+esc(P.nickname)+'」，简介「'+esc(P.bio)+'」。从昵称和简介看，这个主页指向熬鹰本人，但<b>他没有在 X 上直接确认过这个 OKX 账户</b>。它是普通的个人公开主页，不是带单产品，也没有跟单功能。本节数字只反映这个主页公开显示的内容。',
   'OKX shows a public personal trading profile <a href="'+O.url+'" target="_blank" rel="noopener">'+O.unique_name+'</a> with the nickname "'+esc(P.nickname)+'" and the bio "'+esc(P.bio)+'" ("It\'s me, just reserving the name against impersonators"). The nickname and bio point to 熬鹰, but <b>he has not directly confirmed this OKX account on X</b>. It is an ordinary personal public profile, not a copy-trading product. The figures below only reflect what that profile shows publicly.')+'</div>'+
 '<div class="scope">'+T('📏 <b>口径：</b>本节是这个 OKX 主页的逐笔明细。顶部<a href="#combined">跨交易所合计</a>已把这里的 OKX 盈亏与币安带单号合并；其余各节的逐笔策略统计（笔数、胜率、指标证据等）仍只覆盖币安带单号。盈亏为 OKX 显示的已实现盈亏，含手续费和资金费。','📏 <b>Scope:</b> this section gives the position-level detail of this OKX profile. The <a href="#combined">cross-exchange totals</a> at the top already combine its PnL with the Binance lead account; per-trade strategy statistics elsewhere (trade count, win rate, indicator evidence) still cover only the Binance lead account. PnL is OKX\'s realised PnL, including fees and funding.')+'</div>'+
 (stale?'<div class="stale">⚠️ '+T('最近一次 OKX 数据刷新'+(O.fetch_attempt_sgt?'（'+O.fetch_attempt_sgt+'，UTC+8）':'')+'没有成功，下面仍是 '+(O.last_ok_sgt||'–')+'（UTC+8）抓取的数据，不是最新。','The latest OKX refresh'+(O.fetch_attempt_sgt?' ('+O.fetch_attempt_sgt+' UTC+8)':'')+' did not succeed; the data below is from '+(O.last_ok_sgt||'–')+' (UTC+8) and may be out of date.')+'</div>':'')+
 '<div class="verdict okx-v"><div class="vtop"><span class="vbadge">'+T('OKX 结论','OKX summary')+'</span><span class="vupd">'+T('OKX 数据抓取于 ','OKX data fetched ')+esc(O.last_ok_sgt||O.fetched_sgt)+' (UTC+8)</span></div><p class="vtext">'+T(zh,en)+'</p></div>'+
 '<div class="grid g4" style="margin-top:12px">'+kpi(T((+mon)+' 月','This month ('+(M.month||'')+')'),M)+kpi(T(LS+' 以来（带单号同期）','Since '+LSe+' (lead period)'),L)+kpi(T('全部可见历史','All visible history'),A,T('自 ','from ')+(O.first_position_sgt||'').slice(0,10))+
 '<div class="card kpi"><div class="l">'+T('当前持仓 / 权益','Open positions / equity')+'</div><div class="v">'+op+' · '+(eq!=null?fmt(eq):'–')+' U</div><div class="s">'+(as?T('资产 ','Assets ')+esc(as):'')+(OV.pnl!=null?' · '+T('OKX 页面自报累计收益 ','OKX page cumulative PnL ')+money(OV.pnl)+' U':'')+'</div></div></div>'+
 '<p class="mut" style="font-size:12.5px;margin-top:8px">'+T('OKX 页面自报的累计收益（'+money(OV.pnl||0)+' U）是 OKX 自己的口径和统计区间，和上面按已平仓位逐笔加总的结果不同，仅作对照。','The cumulative PnL OKX shows on the page ('+money(OV.pnl||0)+' USDT) uses OKX\'s own definition and period and differs from the per-position totals above; shown for reference only.')+'</p>'+
 (mt.length?'<h3>'+T('与带单号同期、同品种同方向的仓位','Positions matching the lead account (same asset, same direction, overlapping time)')+'</h3><p class="sub">'+T(LS+' 以来 OKX 共 '+O.overlap.n_since_lead+' 笔，其中 '+mt.length+' 笔在同一时间段内和币安带单号做了同品种、同方向的仓位。下表把两边盈亏并排列出以便对照；两边的盈亏都已计入顶部的跨交易所合计。OKX 这 '+mt.length+' 笔合计 '+money(Math.round(mtot))+' U，对应带单号已平仓位合计 '+money(ltot)+' U。',
   'Since '+LSe+', '+mt.length+' of '+O.overlap.n_since_lead+' OKX positions overlap in time with a Binance lead position in the same asset and direction. The table lists both sides side by side for comparison; both are included in the cross-exchange totals at the top. These '+mt.length+' OKX positions total '+money(Math.round(mtot))+' USDT; the matching closed lead positions total '+money(ltot)+' USDT.')+'</p>'+
 '<div class="tw"><table><thead><tr><th>'+T('OKX 仓位','OKX position')+'</th><th class="hide-m">'+T('开 → 平 (UTC+8)','Open → close (UTC+8)')+'</th><th class="r hide-m">'+T('开 → 平价格','Entry → exit')+'</th><th class="r">'+T('OKX 盈亏 U','OKX PnL U')+'</th><th>'+T('币安带单号同期同向仓位（对照）','Binance lead position, same period (reference)')+'</th></tr></thead><tbody>'+
 mt.map(r=>row(r)+'<td class="lm">'+leadCell(r)+'</td></tr>').join('')+'</tbody></table></div>':'')+
 '<h3>'+T('OKX 按月（按平仓月份）','OKX by month (close month)')+'</h3><div class="tw"><table><thead><tr><th>'+T('月份','Month')+'</th><th class="r">'+T('笔数','N')+'</th><th class="r">'+T('胜率','Win')+'</th><th class="r">'+T('强平','Liq.')+'</th><th class="r">'+T('盈亏 U','PnL U')+'</th></tr></thead><tbody>'+
 O.monthly.slice().reverse().map(m=>'<tr><td>'+m.month+'</td><td class="r">'+m.n+'</td><td class="r">'+pct(m.win_rate)+'</td><td class="r">'+(m.liquidations||'')+'</td><td class="r '+cls(m.pnl)+'">'+money(m.pnl)+'</td></tr>').join('')+'</tbody></table></div>'+
 '<details class="okx-all"><summary>'+T('OKX 全部 '+A.n+' 笔已平仓位','All '+A.n+' closed OKX positions')+'</summary><div class="tw"><table><thead><tr><th>'+T('仓位','Position')+'</th><th class="hide-m">'+T('开 → 平 (UTC+8)','Open → close (UTC+8)')+'</th><th class="r hide-m">'+T('开 → 平价格','Entry → exit')+'</th><th class="r">'+T('盈亏 U','PnL U')+'</th></tr></thead><tbody>'+
 O.positions.map(r=>row(r)+'</tr>').join('')+'</tbody></table></div></details>'+
 '<p class="mut" style="font-size:12.5px">'+T('来源：OKX 网页背后的公开接口（仓位历史、成交记录、当前持仓、资产），每晚随本站自动刷新；时间均为 UTC+8。','Source: public endpoints behind the OKX web profile (position history, trade records, current positions, assets), refreshed nightly with the site; times UTC+8.')+'</p></section>'}
function discloseSec(){const X=D.disclosures;if(!X||!(X.rows||[]).length)return '';
 return '<section id="disclose"><h2>'+T('九、本人披露的其他账户与资产（未经核实）','9 · Accounts and assets he has self-disclosed (unverified)')+'</h2><p class="sub">'+T('下面是熬鹰在 X 上公开提到过的个人账户和资产，按原文摘录。本站<b>无法核实</b>这些说法，也没有把其中任何数字计入统计。','Personal accounts and assets 熬鹰 has mentioned in public X posts, quoted from the originals. This site <b>cannot verify</b> these statements and does not include any of these figures in its statistics.')+'</p>'+
 '<div class="tw"><table class="disc-t"><thead><tr><th>'+T('日期 (UTC+8)','Date (UTC+8)')+'</th><th>'+T('类别','Type')+'</th><th>'+T('他怎么说','What he said')+'</th><th>'+T('核实','Verified')+'</th><th>'+T('来源','Source')+'</th></tr></thead><tbody>'+
 X.rows.slice().sort((a,b)=>a.date<b.date?1:-1).map(r=>'<tr><td class="nw">'+esc(r.date.slice(0,10))+'</td><td>'+esc(T(r.cat_zh,r.cat_en))+'</td><td>'+(LANG==='zh'?'「'+esc(r.quote)+'」':esc(r.en)+'<div class="mut" style="font-size:12px">「'+esc(r.quote)+'」</div>')+'</td><td><span class="unv">'+T('未经核实','Unverified')+'</span></td><td><a href="'+esc(r.url)+'" target="_blank" rel="noopener">X</a></td></tr>').join('')+'</tbody></table></div></section>'}
function scopeNote(){return '<div class="scope">'+T('📏 <b>统计口径：</b>顶部「最新动态」同时展示币安带单号（持仓为推断）和 OKX 公开账户的最新情况；顶部「跨交易所合计」把币安带单号与 OKX 公开账户的盈亏合并，不区分是否带单，并列出两边的组成。<a href="#combined">合计</a>以下各节的逐笔策略统计（笔数、胜率、指标证据等）仍只覆盖币安带单号 5075281354358777856，除非该节另有说明。OKX 逐笔明细见<a href="#okx">第八节</a>；该 OKX 主页的昵称和简介指向熬鹰本人，但他没有在 X 上直接确认过这个账户。他本人披露的其他账户见<a href="#disclose">第九节</a>，没有公开逐笔数据，均未经核实，未计入合计。','📏 <b>Scope:</b> the "Latest" block at the top shows the current situation of both the Binance lead account (position inferred) and the OKX public profile. The "cross-exchange total" at the top combines PnL from the Binance lead account and the OKX public profile regardless of lead status, with both components shown. Below that, per-trade strategy statistics (trade count, win rate, indicator evidence) cover only Binance lead portfolio 5075281354358777856 unless a section says otherwise. Position detail for OKX is in <a href="#okx">section 8</a>; the nickname and bio of that OKX profile point to 熬鹰, but he has not directly confirmed this account on X. Other accounts he has self-disclosed are listed, unverified, in <a href="#disclose">section 9</a>; they have no public per-trade data and are not included in the totals.')+'</div>'}

function bindAll(){
 $('#eqTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#eqTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));drawEquity(b.dataset.k)});
 $('#hrTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#hrTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('#hrBox').innerHTML=hourBars(b.dataset.k)});
 $('#heatmap').innerHTML=heatmap();let itf='all';const ri=()=>$('#indTable').innerHTML=indTable(itf,$('#indSolid').checked);
 $('#indTf').querySelectorAll('button').forEach(b=>b.onclick=()=>{itf=b.dataset.k;$('#indTf').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));ri()});$('#indSolid').onchange=ri;ri();
 const f=()=>{FILT={sym:$('#fSym').value,side:$('#fSide').value,res:$('#fRes').value,q:$('#fQ').value.trim()};tradeTable()};['#fSym','#fSide','#fRes'].forEach(s=>$(s).onchange=f);$('#fQ').oninput=f;tradeTable();
 const pr=()=>$('#postList').innerHTML=postList($('#pRel').checked);$('#pRel').onchange=pr;if(D.x_posts.length)pr();else{$('#postList').innerHTML='<div class="mut">…</div>';fetch('data/x_posts.json').then(r=>r.json()).then(x=>{D.x_posts=x;pr()})}
 $('#pxTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('#pxTabs').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));drawPx(b.dataset.s)});drawPx(PXSYM);
 const links=[...document.querySelectorAll('#nav a')];const secs=links.map(a=>document.querySelector(a.getAttribute('href')));
 window.onscroll=()=>{$('#toTop').hidden=scrollY<900;let i=0;secs.forEach((s,j)=>{if(s&&s.getBoundingClientRect().top<140)i=j});links.forEach((a,j)=>a.classList.toggle('on',j===i))};window.onscroll();
}
})();
