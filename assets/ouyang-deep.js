(function(){
'use strict';
window.createOuyangDeep=function(h){
 const {T,E,F,M,PC,SM,K,CL,dt,day,sec,table,lineChart,sideTag,hold,link,PX}=h;
 let caseTab='win';
 const ok=x=>x!==null&&x!==undefined&&x!==''&&isFinite(Number(x));
 const div=(a,b)=>ok(a)&&ok(b)&&Number(b)!==0?a/b:null;
 const U=x=>{
  if(!ok(x))return '–';
  const a=Math.abs(x),s=x<0?'−':x>0?'+':'';
  return T(s+(a>=1e4?F(a/1e4,a>=1e6?1:2)+' 万':F(a))+' U',s+(a>=1e6?F(a/1e6,2)+'M':a>=1e3?F(a/1e3,1)+'K':F(a))+' U');
 };
 const A=x=>U(ok(x)?Math.abs(x):x).replace('+','');
 const V=x=>'<b class="'+CL(x)+'">'+U(x)+'</b>';
 const B=x=>'<b>'+x+'</b>';
 const P=x=>'<p>'+x+'</p>';
 const note=x=>'<p class="mut mv-small od-note">'+x+'</p>';
 const card=(title,body,cls='')=>'<div class="card od-card '+cls+'"><h3>'+title+'</h3>'+body+'</div>';
 const grid=(items,n=2)=>'<div class="od-grid od-g'+n+'">'+items.join('')+'</div>';
 const chips=items=>'<div class="vchips od-chips">'+items.map(i=>'<div class="vchip"><div class="vl">'+i[0]+'</div><div class="vv '+(i[3]||'')+'">'+i[1]+'</div><div class="vs">'+(i[2]||'')+'</div></div>').join('')+'</div>';
 const row=(label,...cells)=>'<tr><th scope="row">'+label+'</th>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
 const tbl=(heads,rows)=>'<div class="od-table">'+table(heads,rows,'od-t')+'</div>';
 const con=c=>c==='inverse'?T('币本位','Coin-margined'):T('U 本位','USDT-margined');
 const sd=s=>s==='Long'?T('多','Long'):T('空','Short');
 const lev=x=>ok(x)?F(x,Number(x)%1?1:0)+'x':'–';
 const days=x=>F(x)+T(' 天',' days');
 const HL=()=>({h6:T('<6 小时','<6 h'),h24:T('6–24 小时','6–24 h'),d3:T('1–3 天','1–3 days'),d7:T('3–7 天','3–7 days'),d7p:T('≥7 天','≥7 days')});
 const best=a=>a.filter(x=>x&&x.n).slice().sort((x,y)=>y.pnl-x.pnl)[0]||null;
 const worst=a=>a.filter(x=>x&&x.n).slice().sort((x,y)=>x.pnl-y.pnl)[0]||null;
 const end=T('。','.');
 function S(id,title,sub,body){return '<div class="od-wrap">'+sec(id,title,sub,body)+'</div>';}

 function core(o){
  const d=o.deep,a=d.all,w=d.winners,l=d.losers,c5=d.concentration[2],c10=d.concentration[3];
  const L=d.sides.Long,Sh=d.sides.Short,li=d.contracts.linear,iv=d.contracts.inverse,lv=d.leverage[0];
  const bh=best(d.holds),q=d.quarters[d.quarters.length-1],r=d.risk,ls=d.streaks.loss.longest;
  const months=d.monthly,pos=months.filter(m=>m.pnl>0).length;
  const asymmetric=a.win!==null&&a.win<.5&&a.payoff>1;
  const title=asymmetric?
   T('欧阳拽白：<em>偏多的大仓位方向交易者</em>，靠少数大盈利覆盖频繁亏损',
     'Ouyang: a <em>long-biased, large-position directional trader</em> whose few big wins cover frequent losses'):
   T('欧阳拽白：<em>以主流币为主的方向性合约交易者</em>','Ouyang: a <em>directional futures trader focused on major crypto assets</em>');
  let body='<div class="verdict od-verdict"><div class="vtop"><span class="vbadge">'+T('核心策略画像','STRATEGY PROFILE')+'</span><span class="vupd">'+T('数据更新 ','Updated ')+E(d.asof||'–')+' (UTC+8)</span></div>'+
   '<div class="vtext">'+title+'</div><p class="od-lead">'+
   T(day(d.first)+' 至 '+day(d.last)+'，OKX 公开实盘共 '+a.n+' 条平仓记录，其中 '+a.wins+' 条盈利、'+a.losses+' 条亏损，扣除手续费和资金费后净盈亏为 '+V(a.pnl)+'。',
     'From '+day(d.first)+' to '+day(d.last)+', the public OKX account recorded '+a.n+' closing records: '+a.wins+' profitable and '+a.losses+' losing. Net PnL after trading fees and funding was '+V(a.pnl)+'. ')+
   (a.payoff?T('平均每笔盈利 '+V(a.avg_win)+'，平均每笔亏损 '+V(a.avg_loss)+'，前者是后者的 '+B(F(a.payoff,2)+' 倍')+'。',
     'The average winner made '+V(a.avg_win)+' and the average loser lost '+A(a.avg_loss)+', a payoff ratio of '+B(F(a.payoff,2))+'. '):'')+
   T('前 '+c5.k+' 笔盈利单贡献了全部盈利单收益的 '+PC(c5.share)+'；若剔除这几笔，其余记录合计为 '+V(c5.remaining)+'。',
     'The top '+c5.k+' winners generated '+PC(c5.share)+' of all winning-trade profits. Excluding them, the remaining records total '+V(c5.remaining)+'.')+
   '</p>'+chips([
    [T('胜率','Win rate'),PC(a.win),T('按当前盈亏比计算的盈亏平衡胜率 ','Break-even win rate at this payoff: ')+PC(d.breakeven)],
    [T('盈亏比','Payoff ratio'),F(a.payoff,2),T('利润因子（总盈利 ÷ 总亏损）','Profit factor (gains ÷ losses): ')+F(a.pf,2)],
    [T('前 '+c10.k+' 笔盈利集中度','Top '+c10.k+' profit concentration'),PC(c10.share),T('占全部盈利单收益','Share of all winning-trade profits')],
    [T('OKX 公布的最大回撤','OKX-reported max drawdown'),PC(r.reported_dd,2),T('公开平仓记录中的强平次数：','Liquidations in public closing records: ')+r.liquidations]
   ])+'</div>';
  body+='<div class="pb od-pb">'+[
   [T('盈利引擎','Profit engine'),T('大仓位捕捉较大波动','Large positions capture larger moves'),
    (q?T('按平仓名义价值划分，最大的四分之一仓位共 '+q.n+' 笔，净盈亏 '+U(q.pnl)+'。','The largest quarter of positions by closed notional comprises '+q.n+' records, with net PnL of '+U(q.pnl)+'. '):'')+
    (bh?T('持仓 '+HL()[bh.key]+' 的交易贡献最高，净盈亏 '+U(bh.pnl)+'。','The most profitable holding period was '+HL()[bh.key]+', with '+U(bh.pnl)+'.'):'')],
   [T('方向与工具','Direction and instruments'),L.n>=Sh.n?T('以做多和 U 本位为主','Mostly long, mostly USDT-margined'):T('以做空为主','Mostly short'),
    T('多单 '+L.n+' 笔（'+PC(div(L.n,a.n))+'），空单 '+Sh.n+' 笔。U 本位净盈亏 '+U(li.pnl)+'，币本位 '+U(iv.pnl)+'。',
      L.n+' longs ('+PC(div(L.n,a.n))+') and '+Sh.n+' shorts. USDT-margined net PnL '+U(li.pnl)+'; coin-margined '+U(iv.pnl)+'.')],
   [T('核心风险','Main risks'),T('收益集中，回撤持续较久','Concentrated profits and prolonged drawdowns'),
    (ls?T('最长连续亏损 '+ls.n+' 笔，合计 '+U(ls.pnl)+'。','Longest losing streak: '+ls.n+' records, totaling '+U(ls.pnl)+'. '):'')+
    T(months.length+' 个有平仓记录的月份中，'+pos+' 个月为正收益。',pos+' of '+months.length+' months with closing records were profitable.')]
  ].map(x=>'<div><div class="k">'+x[0]+'</div><div class="h">'+x[1]+'</div><div class="d">'+x[2]+'</div></div>').join('')+'</div>';

  const bc=d.curves.binance&&d.curves.binance.all,oc=d.curves.okx&&d.curves.okx.all;
  let longterm='';
  if(bc){
   const bd=bd0(bc);
   longterm+=P(T('币安聪明钱公开曲线始于 '+day(bc.start)+'，截至 '+day(bc.end)+' 的累计盈亏为 '+V(bc.pnl)+'。',
    'The public Binance Smart Money curve starts on '+day(bc.start)+'; as of '+day(bc.end)+', its cumulative PnL is '+V(bc.pnl)+'. ')+
    (bd?T('该曲线最大的金额回撤为 '+V(bd.dd)+'，从 '+day(bd.peak_t)+' 的 '+U(bd.peak)+' 降至 '+day(bd.trough_t)+' 的 '+U(bd.trough)+'，之后回升 '+V(bd.rebound)+'。',
    'Its largest decline in dollar terms was '+V(bd.dd)+', from '+U(bd.peak)+' on '+day(bd.peak_t)+' to '+U(bd.trough)+' on '+day(bd.trough_t)+', followed by a rebound of '+V(bd.rebound)+'.'):''));
   longterm+=note(T('币安逐笔持仓明细：交易所未单独披露（需登录）。','Binance position-level details: not separately disclosed by the exchange (login required). ')+
    (d.binance_negative?T('币安早期历史曲线存在负余额等异常数值，长期金额仅作参考。','Early Binance history contains anomalous values, including negative balances; long-term amounts should be treated with caution.'):''));
  }
  let okx='';
  if(oc)okx+=P(T('OKX 全周期账户曲线覆盖 '+day(oc.start)+' 至 '+day(oc.end)+'，期末累计盈亏为 '+V(oc.pnl)+'。该曲线包含浮动盈亏，统计范围与上方可获取的平仓明细不同，两者不能直接相加或互相替代。',
   'The full OKX account curve covers '+day(oc.start)+' to '+day(oc.end)+' and ends at '+V(oc.pnl)+'. It includes unrealized PnL and has a different scope from the available closing records; the two figures should not be added together or used interchangeably.'));
  okx+=P(T('最常用的杠杆设置为 '+(lv?B(lev(lv.lever)):'–')+(lv?'，共 '+lv.n+' 笔（'+PC(div(lv.n,a.n))+'）':'')+'。'+(d.assets[0]?'累计盈利最高的品种是 '+B(E(d.assets[0].asset))+'，'+d.assets[0].n+' 笔合计 '+V(d.assets[0].pnl)+'。':''),
   'The most common leverage setting is '+(lv?B(lev(lv.lever))+', used in '+lv.n+' records ('+PC(div(lv.n,a.n))+'). ':'–. ')+(d.assets[0]?'The most profitable asset is '+B(E(d.assets[0].asset))+', with '+V(d.assets[0].pnl)+' across '+d.assets[0].n+' records.':'')));
  body+=grid([card(T('OKX：当前可逐笔复盘的主要样本','OKX: the main record available for trade-by-trade analysis'),okx),card(T('币安聪明钱：更长的账户历史','Binance Smart Money: a longer account history'),longterm||note(T('交易所未单独披露','Not separately disclosed by the exchange')))]);
  body+=note(T('策略定性依据公开成交记录推断；交易所未披露具体入场指标和止损委托。部分平仓按独立记录统计。','The strategy profile is inferred from public trading records. The exchange does not disclose entry indicators or stop-loss orders. Partial closes are counted as separate records.'));
  return S('od-core',T('核心结论与策略定性','Core conclusions and strategy profile'),T('基于全部可获取的 OKX 平仓记录，并结合币安聪明钱历史曲线。','Based on all available OKX closing records and the Binance Smart Money history.'),body);
 }
 function bd0(c){return c&&c.drawdown&&c.drawdown.dd<0?c.drawdown:null;}

 function profit(o){
  const d=o.deep,a=d.all,w=d.winners,l=d.losers,L=d.sides.Long,Sh=d.sides.Short;
  const c5=d.concentration[2],c10=d.concentration[3],bh=best(d.holds),wh=worst(d.holds);
  let body=grid([
   card(T('低胜率如何形成正收益','How a modest win rate produces positive returns'),
    P(T('全部盈利单合计 '+V(a.gross_win)+'，全部亏损单合计 '+V(a.gross_loss)+'。按已扣除成本的净盈亏计算，当前盈亏比 '+F(a.payoff,2)+' 对应的盈亏平衡胜率为 '+PC(d.breakeven)+'，实际胜率为 '+B(PC(a.win))+'。',
    'Winning records made '+V(a.gross_win)+' in total, while losing records lost '+A(a.gross_loss)+'. Using net PnL after costs, the current payoff ratio of '+F(a.payoff,2)+' implies a break-even win rate of '+PC(d.breakeven)+'; the actual win rate is '+B(PC(a.win))+'. ')+
    T('平均盈亏比并不极端，决定最终结果的是少数大额盈利，以及这些盈利出现时较大的仓位。',
      'The average payoff ratio is not extreme; the final result depends on a small number of large profits and the size of the positions when they occur.')),
    'od-accent'),
   card(T('盈利单与亏损单的持仓差异','Holding time: winners versus losers'),
    P(T('盈利单平均持仓 '+B(hold(w.avg_hold))+'、中位数 '+B(hold(w.median_hold))+'；亏损单平均 '+B(hold(l.avg_hold))+'、中位数 '+B(hold(l.median_hold))+'。',
    'Winners were held for '+B(hold(w.avg_hold))+' on average (median '+B(hold(w.median_hold))+'); losers for '+B(hold(l.avg_hold))+' (median '+B(hold(l.median_hold))+'). ')+
    (w.median_hold>l.median_hold?T('典型盈利单拿得更久，但平均值差距较小，说明部分亏损单也被持有了很长时间。','Typical winners were held longer, but the smaller gap in averages indicates that some losing positions were also held for a long time.'):T('亏损单的典型持仓时间并不短于盈利单。','Typical losing positions were not held for less time than winning positions.')))+
    P(T('盈利单平仓时的有利价格变动中位数为 '+PC(w.median_move,2,true)+'，亏损单为 '+PC(l.median_move,2,true)+'。单笔价格变化通常不大，金额差异主要来自数百万至数千万 U 的名义仓位。',
    'At close, the median directional price move was '+PC(w.median_move,2,true)+' for winners and '+PC(l.median_move,2,true)+' for losers. Price changes per trade were usually modest; dollar differences largely reflect notional positions worth millions or tens of millions.')))
  ]);
  // Correct wording dynamically below if needed.
  body=body.replace(T('平均盈亏比并不极端，决定最终结果的是少数大额盈利，以及这些盈利出现时较大的仓位。','The average payoff ratio is not extreme; the final result depends on a small number of large profits and the size of the positions when they occur.'),
   a.payoff&&a.payoff>=4?T('较高的盈亏比足以弥补较低的胜率。','The high payoff ratio more than offsets the low win rate.'):T('这一盈亏比属于中等水平，最终利润仍高度依赖少数大额盈利。','This is a moderate payoff ratio, and final profit still depends heavily on a few large winners.'));

  const conc=d.concentration.map(c=>row(T('前 '+c.k+' 笔','Top '+c.k),V(c.pnl),
   '<div class="od-meter"><span style="width:'+Math.max(0,Math.min(100,(c.share||0)*100)).toFixed(1)+'%"></span></div>'+PC(c.share),V(c.remaining)));
  const holds=d.holds.map(x=>row(HL()[x.key],F(x.n),PC(x.win),V(x.pnl),V(x.funding)));
  body+='<h3>'+T('盈利集中度','Profit concentration')+'</h3>'+
   tbl([T('按净盈利排序','Ranked by net profit'),T('盈利合计','Combined profit'),T('占全部盈利单收益','Share of winning-trade profits'),T('剔除后其余记录净盈亏','Net PnL of remaining records')],conc)+
   note(T('集中度的分母是全部盈利记录的正收益之和（'+U(a.gross_win)+'），不是正负相抵后的净利润。剔除计算仅用于衡量依赖程度，不代表可执行的替代策略。',
   'Concentration is measured against the sum of all positive closing records ('+U(a.gross_win)+'), not net profit after losses. The exclusion test measures dependence and is not an executable alternative strategy.'));

  body+='<h3>'+T('持仓时长分布','Results by holding time')+'</h3>'+
   tbl([T('持仓时长','Holding time'),T('笔数','Records'),T('胜率','Win rate'),T('净盈亏','Net PnL'),T('资金费','Funding')],holds);
  if(bh&&wh)body+=P(T('表现最好的区间是 '+B(HL()[bh.key])+'（'+V(bh.pnl)+'），表现最弱的是 '+B(HL()[wh.key])+'（'+V(wh.pnl)+'）。持仓时长是平仓后才能确定的结果：短持仓可能包含迅速止损的交易，不能据此认定延长持仓本身会提高收益。',
   'The strongest interval was '+B(HL()[bh.key])+' ('+V(bh.pnl)+'), and the weakest was '+B(HL()[wh.key])+' ('+V(wh.pnl)+'). Holding time is only known after a position closes; short trades may include quick stop-outs, so this does not mean that holding longer itself improves returns.'));

  const sideRow=(name,x)=>row(name,F(x.n),PC(x.win),V(x.pnl),F(x.payoff,2),hold(x.avg_hold));
  body+='<h3>'+T('多空偏好与杠杆','Direction and leverage')+'</h3>'+
   tbl([T('分组','Group'),T('笔数','Records'),T('胜率','Win rate'),T('净盈亏','Net PnL'),T('盈亏比','Payoff'),T('平均持仓','Avg. hold')],
   [sideRow(sideTag('Long'),L),sideRow(sideTag('Short'),Sh),...d.leverage.map(x=>sideRow(lev(x.lever)+T(' 杠杆',' leverage'),x))]);
  body+=P(T('多单占 '+PC(div(L.n,a.n))+'，多空胜率分别为 '+PC(L.win)+' 和 '+PC(Sh.win)+'。多单平均持仓 '+hold(L.avg_hold)+'，空单平均持仓 '+hold(Sh.avg_hold)+'。',
   'Longs account for '+PC(div(L.n,a.n))+' of records. Win rates were '+PC(L.win)+' for longs and '+PC(Sh.win)+' for shorts. Longs were held '+hold(L.avg_hold)+' on average, versus '+hold(Sh.avg_hold)+' for shorts. ')+
   T('杠杆是交易所设置值，不等于名义仓位除以账户总权益所得的实际杠杆。','Leverage here is the exchange setting, which differs from effective leverage measured as notional exposure divided by total account equity.'));

  body+='<h3>'+T('仓位规模分组','Results by position size')+'</h3>'+
   tbl([T('按名义价值四等分','Notional quartile'),T('名义价值范围','Notional range'),T('笔数','Records'),T('胜率','Win rate'),T('净盈亏','Net PnL')],
   d.quarters.map(q=>row(T('第 '+q.q+' 组','Q'+q.q),A(q.low)+' – '+A(q.high),F(q.n),PC(q.win),V(q.pnl))))+
   note(T('名义价值按已平仓数量和开仓均价估算；币本位合约按合约固定美元面值计算。','Notional value is estimated from the closed quantity and average entry price; coin-margined contracts use their fixed USD contract value.'));

  const sw=d.streaks.win,sl=d.streaks.loss;
  const buckets=[[1,1,'1'],[2,2,'2'],[3,4,'3–4'],[5,7,'5–7'],[8,Infinity,'≥8']];
  const count=(s,b)=>Object.entries(s.distribution).reduce((n,[k,v])=>n+(+k>=b[0]&&+k<=b[1]?v:0),0);
  const max=Math.max(1,...buckets.flatMap(b=>[count(sw,b),count(sl,b)]));
  const bars=buckets.map(b=>'<div class="od-streak"><div class="od-streak-l">'+b[2]+T(' 笔',' trades')+'</div><div>'+
   [[sw,'up'],[sl,'dn']].map(([s,c])=>'<div class="od-streak-bar"><span class="'+c+'" style="width:'+(count(s,b)/max*100).toFixed(1)+'%"></span><em>'+count(s,b)+'</em></div>').join('')+'</div></div>').join('');
  let st='<div class="legend"><span><i class="dot od-dot-up"></i>'+T('连胜次数','Winning streaks')+'</span><span><i class="dot od-dot-dn"></i>'+T('连亏次数','Losing streaks')+'</span></div>'+bars;
  let stxt=(sl.longest?P(T('按平仓时间排序，最长连亏为 '+B(sl.longest.n+' 笔')+'（'+day(sl.longest.start)+' 至 '+day(sl.longest.end)+'），合计 '+V(sl.longest.pnl)+'。',
   'Ordered by closing time, the longest losing streak was '+B(sl.longest.n+' records')+' ('+day(sl.longest.start)+' to '+day(sl.longest.end)+'), totaling '+V(sl.longest.pnl)+'.')):'')+
   (sw.longest?P(T('最长连胜为 '+B(sw.longest.n+' 笔')+'（'+day(sw.longest.start)+' 至 '+day(sw.longest.end)+'），合计 '+V(sw.longest.pnl)+'。',
   'The longest winning streak was '+B(sw.longest.n+' records')+' ('+day(sw.longest.start)+' to '+day(sw.longest.end)+'), totaling '+V(sw.longest.pnl)+'.')):'')+
   P(T('共出现 '+sl.runs+' 段连亏，其中 '+sl.long_runs+' 段达到 5 笔及以上；连胜共 '+sw.runs+' 段，其中 '+sw.long_runs+' 段达到 5 笔及以上。',
   'There were '+sl.runs+' losing streaks, '+sl.long_runs+' of which lasted five or more records, and '+sw.runs+' winning streaks, '+sw.long_runs+' of which lasted five or more.'))+
   (sl.worst&&sl.longest&&sl.worst.start!==sl.longest.start?P(T('金额损失最大的连亏为 '+sl.worst.n+' 笔，合计 '+V(sl.worst.pnl)+'。','The costliest losing streak lasted '+sl.worst.n+' records and totaled '+V(sl.worst.pnl)+'.')):'');
  body+='<h3>'+T('连续盈利与连续亏损','Winning and losing streaks')+'</h3>'+grid([card(T('连续记录分布','Distribution of streaks'),st),card(T('连续盈亏的主要特征','Losing streaks are a recurring risk'),stxt)]);
  return S('od-profit',T('盈利结构与打法拆解','Profit structure and trading approach'),T('净盈亏均已扣除手续费与资金费；盈亏比 = 平均盈利 ÷ 平均亏损绝对值。','All net PnL figures are after trading fees and funding. Payoff ratio = average win ÷ absolute average loss.'),body);
 }

 function comment(t,d){
  const cost=(t.fee||0)+(t.funding||0),share=div(t.pnl,t.pnl>0?d.all.gross_win:d.all.gross_loss);
  let s='';
  if(t.pnl>0){
   if(Math.abs(t.move||0)>=.1)s=T('标的朝有利方向变动 '+PC(t.move,2,true)+'，是一次较大幅度的方向性获利。','The underlying moved '+PC(t.move,2,true)+' in the position’s favor, producing a large directional gain.');
   else s=T('标的有利变动为 '+PC(t.move,2,true)+'，较大的名义仓位放大了这笔收益。','The underlying moved '+PC(t.move,2,true)+' in favor; the large notional position amplified the gain.');
   s+=T(' 占全部盈利单收益的 '+PC(share)+'。',' It represents '+PC(share)+' of all winning-trade profits.');
  }else{
   if(t.hold_h>=168)s=T('亏损仓位持有超过一周，价格朝不利方向变动 '+PC(Math.abs(t.move||0),2)+'，体现了长时间持有逆势仓位的风险。','This losing position was held for more than a week while the price moved '+PC(Math.abs(t.move||0),2)+' against it, illustrating the risk of retaining an adverse position.');
   else if(Math.abs(t.move||0)<.03)s=T('价格仅朝不利方向变动 '+PC(Math.abs(t.move||0),2)+'，但名义仓位很大，因此金额损失仍然较高。','The price moved only '+PC(Math.abs(t.move||0),2)+' against the position, but its large notional size still produced a substantial loss.');
   else s=T('价格朝不利方向变动 '+PC(Math.abs(t.move||0),2)+'，该仓位随后被平掉。','The price moved '+PC(Math.abs(t.move||0),2)+' against the position before it was closed.');
   s+=T(' 占全部亏损单损失的 '+PC(share)+'。',' It represents '+PC(share)+' of all losing-trade losses.');
  }
  if(cost>0)s+=T(' 手续费与资金费合计为 '+U(cost)+'。',' Combined fees and funding were '+U(cost)+'.');
  return s;
 }
 function casesBody(d){
  const list=d.cases[caseTab]||[];
  return '<div class="od-cases">'+list.map((t,i)=>'<article class="card od-case '+(t.pnl>=0?'od-win':'od-loss')+'">'+
   '<div class="od-case-head"><div><span class="od-rank">#'+(i+1)+'</span><b>'+E(t.asset)+'</b> '+sideTag(t.side)+
   '<span class="od-tag">'+con(t.contract)+'</span><span class="od-tag">'+lev(t.lever)+'</span></div><div class="od-case-pnl '+CL(t.pnl)+'">'+U(t.pnl)+'</div></div>'+
   '<div class="od-case-sub">'+E(t.inst)+(t.close_type==='partClose'?T(' · 部分平仓',' · Partial close'):'')+'</div>'+
   '<dl><div><dt>'+T('开仓（UTC+8）','Opened (UTC+8)')+'</dt><dd>'+dt(t.opened_ms)+'</dd></div><div><dt>'+T('平仓（UTC+8）','Closed (UTC+8)')+'</dt><dd>'+dt(t.closed_ms)+'</dd></div>'+
   '<div><dt>'+T('开仓均价','Average entry')+'</dt><dd>'+PX(t.open_px)+'</dd></div><div><dt>'+T('平仓均价','Average exit')+'</dt><dd>'+PX(t.close_px)+'</dd></div>'+
   '<div><dt>'+T('持仓时长','Holding time')+'</dt><dd>'+hold(t.hold_h)+'</dd></div><div><dt>'+T('名义价值','Notional value')+'</dt><dd>'+A(t.size)+'</dd></div>'+
   '<div><dt>'+T('价格盈亏','Price PnL')+'</dt><dd>'+V(t.price_pnl)+'</dd></div><div><dt>'+T('手续费 / 资金费','Fees / funding')+'</dt><dd>'+U(t.fee)+' / '+U(t.funding)+'</dd></div></dl>'+
   '<p>'+comment(t,d)+'</p></article>').join('')+'</div>';
 }
 function cases(o){
  const d=o.deep,W=d.cases.win,Ls=d.cases.loss;
  const sum=a=>a.reduce((s,t)=>s+t.pnl,0);
  let body='<div class="od-intro">'+P(T('最大的 '+W.length+' 笔盈利合计 '+V(sum(W))+'，其中 '+W.filter(t=>t.side==='Long').length+' 笔为多单、'+W.filter(t=>t.side==='Short').length+' 笔为空单；最大的 '+Ls.length+' 笔亏损合计 '+V(sum(Ls))+'，其中 '+Ls.filter(t=>t.side==='Long').length+' 笔为多单。',
   'The '+W.length+' largest winners made '+V(sum(W))+' in total ('+W.filter(t=>t.side==='Long').length+' long, '+W.filter(t=>t.side==='Short').length+' short). The '+Ls.length+' largest losers lost '+A(sum(Ls))+' in total, '+Ls.filter(t=>t.side==='Long').length+' of them on long positions. ')+
   T('这些案例显示，同一交易者可以在相同品种和相同方向上取得截然不同的结果，单笔结果不能单独代表整体策略。','These cases show that the same trader can achieve very different results on the same asset and in the same direction; no single trade represents the whole strategy.'))+'</div>';
  body+='<div class="tabs" id="odCaseTabs">'+[['win',T('最大盈利 Top ','Largest wins · Top ')+W.length],['loss',T('最大亏损 Top ','Largest losses · Top ')+Ls.length]].map(x=>'<button type="button" data-od-case="'+x[0]+'" class="'+(caseTab===x[0]?'on':'')+'" aria-pressed="'+(caseTab===x[0])+'">'+x[1]+'</button>').join('')+'</div>';
  body+='<div id="odCases">'+casesBody(d)+'</div>';
  const all=[...W,...Ls];
  body+='<details class="od-details"><summary>'+T('以表格查看全部 '+all.length+' 笔代表交易','View all '+all.length+' representative trades as a table')+'</summary>'+
   tbl([T('合约','Contract'),T('方向 / 杠杆','Side / leverage'),T('开仓 → 平仓（UTC+8）','Opened → closed (UTC+8)'),T('开仓 → 平仓均价','Entry → exit'),T('时长','Duration'),T('净盈亏','Net PnL')],
   all.map(t=>row(E(t.inst),sd(t.side)+' / '+lev(t.lever),dt(t.opened_ms)+'<br>'+dt(t.closed_ms),PX(t.open_px)+' → '+PX(t.close_px),hold(t.hold_h),V(t.pnl))))+'</details>';
  return S('od-cases',T('代表性战役复盘','Review of representative trades'),T('按单条平仓记录的净盈亏自动排序。简评仅依据开平仓数据，不推断交易者当时的具体动机。','Automatically ranked by net PnL per closing record. Comments use only entry and exit data and do not assume the trader’s specific motives.'),body);
 }

 function contracts(o){
  const d=o.deep,a=d.all,li=d.contracts.linear,iv=d.contracts.inverse,c=d.costs,L=d.sides.Long,Sh=d.sides.Short;
  const wi=worst(d.inverse_assets),bi=best(d.inverse_assets);
  let body=grid([
   card(T('差异主要来自方向、品种和持仓方式','Differences mainly reflect direction, assets and holding behavior'),
    P(T(li.n+' 笔 U 本位交易净盈亏 '+V(li.pnl)+'，'+iv.n+' 笔币本位交易净盈亏 '+V(iv.pnl)+'。币本位多单 '+iv.long.n+' 笔，合计 '+V(iv.long.pnl)+'；币本位空单 '+iv.short.n+' 笔，合计 '+V(iv.short.pnl)+'。',
    li.n+' USDT-margined records produced '+V(li.pnl)+', while '+iv.n+' coin-margined records produced '+V(iv.pnl)+'. Coin-margined longs ('+iv.long.n+') totaled '+V(iv.long.pnl)+', and coin-margined shorts ('+iv.short.n+') totaled '+V(iv.short.pnl)+'.'))+
    P(T('币本位亏损单平均持仓 '+B(hold(iv.loss_hold.avg_hold))+'，U 本位亏损单平均持仓 '+B(hold(li.loss_hold.avg_hold))+'。',
    'Losing coin-margined positions were held for '+B(hold(iv.loss_hold.avg_hold))+' on average, compared with '+B(hold(li.loss_hold.avg_hold))+' for losing USDT-margined positions. ')+
    (wi?T('币本位中表现最弱的品种是 '+E(wi.asset)+'（'+V(wi.pnl)+'）'+(bi&&bi.asset!==wi.asset?'，表现最好的是 '+E(bi.asset)+'（'+V(bi.pnl)+'）。':'。'),
          'The weakest coin-margined asset was '+E(wi.asset)+' ('+V(wi.pnl)+')'+(bi&&bi.asset!==wi.asset?', and the strongest was '+E(bi.asset)+' ('+V(bi.pnl)+').':'.')):'')),
   'od-accent'),
   card(T('两种合约并行使用，而非一次性切换','Parallel use rather than a single switch'),
    P(T('按开仓时间排序，相邻记录在两种合约之间切换了 '+B(d.switches+' 次')+'；'+iv.n+' 笔币本位交易中，有 '+B(d.inverse_overlap+' 笔')+' 与至少一笔 U 本位交易的持仓时间重叠。',
    'Ordered by opening time, consecutive records switched between the two contract types '+B(d.switches+' times')+'. Of '+iv.n+' coin-margined records, '+B(d.inverse_overlap)+' overlapped with at least one USDT-margined position.'))+
    (iv.last?P(T('最近一笔已平仓币本位交易开仓于 '+day(iv.last)+'；币本位平均持仓 '+hold(iv.avg_hold)+'，U 本位为 '+hold(li.avg_hold)+'。公开数据未说明每次选择合约类型的原因。',
    'The most recently opened coin-margined position among closed records began on '+day(iv.last)+'. Average holding time was '+hold(iv.avg_hold)+' for coin-margined trades and '+hold(li.avg_hold)+' for USDT-margined trades. Public data do not explain why each contract type was chosen.')):''))
  ]);
  const cr=(name,f)=>row(name,f(li),f(iv));
  body+='<h3>'+T('U 本位与币本位对比','USDT-margined versus coin-margined')+'</h3>'+tbl([T('指标','Metric'),T('U 本位','USDT-margined'),T('币本位','Coin-margined')],[
   cr(T('笔数 / 胜率','Records / win rate'),x=>x.n+' / '+PC(x.win)),
   cr(T('价格盈亏','Price PnL'),x=>V(x.gross)),
   cr(T('手续费','Trading fees'),x=>V(x.fee)),
   cr(T('资金费','Funding'),x=>V(x.funding)),
   cr(T('净盈亏','Net PnL'),x=>V(x.pnl)),
   cr(T('多单：笔数 / 净盈亏','Longs: records / net PnL'),x=>x.long.n+' / '+V(x.long.pnl)),
   cr(T('空单：笔数 / 净盈亏','Shorts: records / net PnL'),x=>x.short.n+' / '+V(x.short.pnl)),
   cr(T('平均持仓','Average holding time'),x=>hold(x.avg_hold))
  ]);
  body+='<div class="od-gap"></div>'+grid([
   card(T('按平仓年份','By closing year'),tbl([T('年份','Year'),T('U 本位','USDT-margined'),T('币本位','Coin-margined')],
    d.years.map(y=>row(E(y.year),V(y.linear.pnl)+'<small>'+y.linear.n+T(' 笔',' records')+'</small>',V(y.inverse.pnl)+'<small>'+y.inverse.n+T(' 笔',' records')+'</small>')))),
   card(T('币本位分品种','Coin-margined results by asset'),tbl([T('品种','Asset'),T('笔数','Records'),T('原币净盈亏','Net PnL in coin'),T('折合美元','USD equivalent')],
    d.inverse_assets.map(x=>{const n=d.native.find(v=>v.ccy===x.asset);return row(E(x.asset),F(x.n),n?'<span class="'+CL(n.pnl)+'">'+M(n.pnl,2)+' '+E(n.ccy)+'</span>':'–',V(x.pnl));})))
  ]);
  body+= '<div class="note">'+T('换算口径：币本位盈亏以币结算，本页按各笔平仓价折算为美元。若仅作敏感性对照、改用各笔开仓价折算同样的原币净盈亏，结果为 '+U(d.inverse_entry_value)+'，与平仓价口径相差 '+U(d.inverse_conversion)+'（平仓价口径减开仓价口径）。按平仓价折算时，币本位的价格盈亏在数学上等于相同开仓美元名义价值的线性合约；因此，币本位的整体结果主要应结合其多空方向、品种选择和持仓成本来解释。这里未计入结算币在平仓后继续持有所产生的价格变化。',
   'Conversion: coin-margined PnL is settled in crypto and converted to USD at each closing price. As a sensitivity check, converting the same native-coin net PnL at each entry price gives '+U(d.inverse_entry_value)+', a difference of '+U(d.inverse_conversion)+' (closing-price basis minus entry-price basis). At the closing price, coin-margined price PnL is mathematically equal to that of a linear contract with the same entry USD notional. The overall coin-margined result is therefore best explained by direction, asset selection and holding costs. Subsequent price changes from retaining the settlement coins after closing are not included.')+'</div>';

  const totalCost=-c.total;
  body+='<h3>'+T('手续费与资金费','Trading fees and funding')+'</h3>';
  body+=chips([
   [T('价格盈亏','Price PnL'),U(a.gross),T('扣除手续费和资金费之前','Before trading fees and funding'),CL(a.gross)],
   [T('手续费','Trading fees'),U(c.fee),T('累计平仓名义价值 ','Cumulative closed notional ')+A(a.size),CL(c.fee)],
   [T('资金费','Funding'),U(c.funding),T('支付 ','Paid ')+A(c.funding_paid)+T(' · 收取 ',' · received ')+A(c.funding_received),CL(c.funding)],
   [T('净盈亏','Net PnL'),U(a.pnl),c.drag!==null?T('两项成本占价格盈亏 ','Combined costs as share of price PnL: ')+PC(c.drag):'',CL(a.pnl)]
  ]);
  const short=d.holds[0],long=d.holds[d.holds.length-1];
  body+=grid([
   card(T('反复交易累积手续费','Repeated trading accumulates fees'),
    P(T('手续费合计 '+V(c.fee)+'，约占累计平仓名义价值的 '+PC(div(-c.fee,a.size),3)+'。其中亏损单承担 '+A(d.losers.fee)+'，盈利单承担 '+A(d.winners.fee)+'。',
    'Trading fees totaled '+V(c.fee)+', about '+PC(div(-c.fee,a.size),3)+' of cumulative closed notional. Losing records incurred '+A(d.losers.fee)+' and winning records '+A(d.winners.fee)+'.'))+
    P(T('持仓不足 6 小时的 '+short.n+' 笔交易，价格盈亏为 '+V(short.gross)+'，手续费 '+V(short.fee)+'，净盈亏 '+V(short.pnl)+'。',
    'The '+short.n+' records held for less than six hours had price PnL of '+V(short.gross)+', trading fees of '+V(short.fee)+', and net PnL of '+V(short.pnl)+'.'))),
   card(T('资金费集中在长期多单','Funding costs are concentrated in longer longs'),
    P(T('多单资金费 '+V(L.funding)+'，空单资金费 '+V(Sh.funding)+'。持仓 7 天及以上的 '+long.n+' 笔交易，资金费为 '+V(long.funding)+'。',
    'Funding was '+V(L.funding)+' on longs and '+V(Sh.funding)+' on shorts. The '+long.n+' records held for seven days or more had funding of '+V(long.funding)+'.'))+
    P(T('币本位资金费 '+V(iv.funding)+'，U 本位资金费 '+V(iv.n?li.funding:li.funding)+'。有 '+c.flipped+' 笔交易价格盈亏为正，但扣除成本后转为净亏损。',
    'Coin-margined funding was '+V(iv.funding)+' and USDT-margined funding was '+V(li.funding)+'. '+c.flipped+' records had positive price PnL but ended as net losses after costs.')))
  ]);
  body+=note(T('总成本为 '+A(totalCost)+'。资金费正数表示收取，负数表示支付。下方<a href="#adv-cost">手续费与资金费拆解</a>可按不同时间范围查看。',
   'Total costs were '+A(totalCost)+'. Positive funding means received; negative means paid. The <a href="#adv-cost">trading fees and funding section</a> below provides different time ranges.'));
  return S('od-contracts',T('币本位、U 本位与交易成本','Contract types and trading costs'),T('比较全部可获取记录；两种合约的交易时点和品种并不完全相同。','Comparison across all available records. The two contract types were not always traded at the same times or on the same assets.'),body);
 }

 function ddCard(title,x,desc){
  if(!x)return card(title,note(T('暂无可计算的回撤数据。','No drawdown data available.')));
  const timeline='<ol class="od-time"><li><span>'+T('高点','Peak')+'</span><b>'+U(x.peak)+'</b><em>'+ (x.peak_t?day(x.peak_t):T('起始','Start'))+'</em></li>'+
   '<li><span>'+T('低点','Trough')+'</span><b>'+U(x.trough)+'</b><em>'+day(x.trough_t)+'</em></li>'+
   '<li><span>'+(x.recover_t?T('恢复前高','Recovered'):T('最新','Latest'))+'</span><b>'+U(x.recover_t?x.peak:x.latest)+'</b><em>'+day(x.recover_t||x.latest_t)+'</em></li></ol>';
  return card(title,timeline+P(T('回撤金额 '+V(x.dd)+'，下降历时 '+days(x.decline_days)+'。',
   'The decline was '+V(x.dd)+' and lasted '+days(x.decline_days)+'. ')+
   (x.recover_t?T('低点后 '+days(x.recovery_days)+' 恢复至此前高点。','It recovered to the previous peak '+days(x.recovery_days)+' after the trough.'):
   T('低点后已回升 '+V(x.rebound)+'，修复了该段回撤的 '+B(PC(x.recovered_share))+'，尚未恢复前高。',
   'Since the trough it has rebounded '+V(x.rebound)+', recovering '+B(PC(x.recovered_share))+' of the decline; the previous peak has not been regained.')))+desc);
 }
 function risk(o){
  const d=o.deep,r=d.risk,a=d.all,cd=r.closed,oc=d.curves.okx||{},lv=d.leverage[0];
  let body=chips([
   [T('强平记录','Liquidation records'),F(r.liquidations),T('共 ','Out of ')+a.n+T(' 条公开平仓记录',' public closing records')],
   [T('全仓模式','Cross margin'),F(r.cross)+' / '+F(a.n),T('账户资金共同承担仓位风险','Account funds jointly support positions')],
   [T('OKX 公布的最大回撤','OKX-reported max drawdown'),PC(r.reported_dd,2),T('交易所未单独披露该指标的起止日期','The exchange does not disclose dates for this metric')],
   [T('单笔亏损 ≥ 50 万 U','Losses of at least 500K U'),F(r.large_losses.n),T('合计 ','Total ')+U(r.large_losses.pnl)]
  ]);
  body+=P(T(r.liquidations===0?'公开的 OKX 平仓记录中没有强平，但这并不意味着回撤较小。':'公开的 OKX 平仓记录中存在强平。',
   r.liquidations===0?'The public OKX closing records contain no liquidations, but this does not mean drawdowns were small. ':'The public OKX closing records include liquidations. ')+
   T('OKX 当前公布的账户最大回撤为 '+B(PC(r.reported_dd,2))+'。该百分比会随交易所统计更新；由于交易所未提供对应日期，下面分别展示从账户累计盈亏曲线和已平仓记录中识别出的最大金额回撤。三种口径不同，不能将其中一段日期直接认定为 OKX 百分比回撤的发生区间。',
   'OKX currently reports a maximum account drawdown of '+B(PC(r.reported_dd,2))+'. This percentage can change as the exchange updates its statistics. Because the exchange does not provide corresponding dates, the largest dollar declines identified in the account cumulative-PnL curve and in closed records are shown separately below. These are different measures, and neither period should be assumed to be the exact interval of OKX’s reported percentage drawdown.'));
  let closedDesc='';
  if(cd&&cd.trades)closedDesc=P(T('这一阶段共 '+cd.trades.n+' 条平仓记录，胜率 '+PC(cd.trades.win)+'。多单 '+V(cd.long.pnl)+'，空单 '+V(cd.short.pnl)+'；U 本位 '+V(cd.linear.pnl)+'，币本位 '+V(cd.inverse.pnl)+'。',
   'During this phase there were '+cd.trades.n+' closing records, with a win rate of '+PC(cd.trades.win)+'. Longs: '+V(cd.long.pnl)+'; shorts: '+V(cd.short.pnl)+'. USDT-margined: '+V(cd.linear.pnl)+'; coin-margined: '+V(cd.inverse.pnl)+'.'))+
   (cd.worst_assets&&cd.worst_assets.length?note(T('期间亏损最大的品种：','Largest asset losses in this period: ')+cd.worst_assets.map(x=>E(x.asset)+' '+U(x.pnl)).join(T('；','; '))):'');
  body+='<div class="card od-chart"><h3>'+T('OKX 全周期账户累计盈亏','OKX full-period cumulative account PnL')+'</h3><div id="odRiskChart"></div></div>';
  body+=grid([
   ddCard(T('OKX 账户曲线：最大金额回撤','OKX account curve: largest dollar drawdown'),bd0(oc.all),note(T('包含浮动盈亏，按交易所全周期曲线的采样点计算。','Includes unrealized PnL; calculated from sampled points on the exchange’s full-period curve.'))),
   ddCard(T('OKX 已平仓记录：最大金额回撤','OKX closed records: largest dollar drawdown'),cd&&cd.dd<0?cd:null,closedDesc)
  ]);
  if(bd0(oc['90d']))body+='<div class="od-gap"></div>'+ddCard(T('近 90 天：近期回撤与修复','Last 90 days: recent drawdown and recovery'),oc['90d'].drawdown,'');
  body+='<h3>'+T('杠杆与尾部亏损','Leverage and tail losses')+'</h3>'+grid([
   card(T('常用杠杆与实际风险','Typical leverage and actual risk'),
    P((lv?T('最常用的 '+lev(lv.lever)+' 杠杆出现在 '+lv.n+' 笔交易中，净盈亏 '+V(lv.pnl)+'。','The most common setting, '+lev(lv.lever)+', was used in '+lv.n+' records, with net PnL of '+V(lv.pnl)+'. '):'')+
    T('全部记录中有 '+r.cross+' 笔使用全仓。全仓模式下，账户内其他资金可以缓冲单笔亏损，但也会让多个仓位共同暴露于账户风险。',
    r.cross+' of all records used cross margin. In cross margin, other account funds can absorb a loss on one position, while multiple positions share the risk of the account.'))),
   card(T('少数大额亏损','A small number of large losses'),
    P(T('亏损达到或超过 50 万 U 的记录有 '+r.large_losses.n+' 笔，合计 '+V(r.large_losses.pnl)+'，占全部亏损金额的 '+PC(div(r.large_losses.pnl,a.gross_loss))+'。',
    r.large_losses.n+' records lost at least 500K U, totaling '+V(r.large_losses.pnl)+', or '+PC(div(r.large_losses.pnl,a.gross_loss))+' of all losses. ')+
    T('亏损达到或超过初始保证金 50% 的记录共 '+r.loss_roi_over50+' 笔（统计范围为全部亏损单）。平仓数据无法证明每笔交易是否预先设置了止损单。',
    'Across all losing records, '+r.loss_roi_over50+' lost at least 50% of initial margin. Closing data cannot establish whether each trade had a stop-loss order in advance.')))
  ]);
  return S('od-risk',T('风控与回撤剖析','Risk management and drawdowns'),T('区分交易所公布的回撤率、账户曲线回撤和已实现盈亏回撤。','Distinguishes the exchange-reported drawdown rate, account-curve drawdowns and realized-PnL drawdowns.'),body);
 }

 function xview(o){
  const d=o.deep,a=d.all,w=d.winners,l=d.losers,L=d.sides.Long,Sh=d.sides.Short,r=d.risk,lv=d.leverage[0];
  const c5=d.concentration[2],iv=d.contracts.inverse,li=d.contracts.linear,q=d.quarters[d.quarters.length-1];
  const match=T('大体一致','Broadly consistent'),partial=T('部分一致','Partly consistent'),diff=T('口径不同','Different scopes'),context=T('仅作背景','Context only');
  const evidence={
   trend:[partial,T('前 '+c5.k+' 笔盈利贡献了盈利总额的 '+PC(c5.share)+'，符合依靠大行情获利的描述；同时，公开记录中强平 '+r.liquidations+' 次，但 OKX 公布的最大回撤仍为 '+PC(r.reported_dd,2)+'，生存过程伴随较大波动。',
    'The top '+c5.k+' winners generated '+PC(c5.share)+' of winning-trade profits, consistent with relying on major moves. Public records show '+r.liquidations+' liquidations, while OKX reports a maximum drawdown of '+PC(r.reported_dd,2)+', indicating substantial fluctuations.')],
   trend2:[match,T('剔除前 '+c5.k+' 笔盈利后，其余记录净盈亏为 '+V(c5.remaining)+'。'+d.monthly.length+' 个有平仓记录的月份里，只有 '+d.monthly.filter(m=>m.pnl>0).length+' 个月为正，收益在时间上分布不均。',
    'Excluding the top '+c5.k+' winners, the remaining records total '+V(c5.remaining)+'. Only '+d.monthly.filter(m=>m.pnl>0).length+' of '+d.monthly.length+' months with closes were positive, showing uneven returns over time.')],
   stop:[partial,T('亏损单持仓中位数 '+hold(l.median_hold)+'，盈利单为 '+hold(w.median_hold)+'；平均亏损 '+A(a.avg_loss)+'，小于平均盈利 '+A(a.avg_win)+'。不过，币本位亏损单平均持仓 '+hold(iv.loss_hold.avg_hold)+'，且有 '+r.large_losses.n+' 笔亏损达到 50 万 U 以上，说明止损并非始终迅速。',
    'Median holding time was '+hold(l.median_hold)+' for losers and '+hold(w.median_hold)+' for winners. The average loss ('+A(a.avg_loss)+') was smaller than the average win ('+A(a.avg_win)+'). However, losing coin-margined trades lasted '+hold(iv.loss_hold.avg_hold)+' on average, and '+r.large_losses.n+' losses were at least 500K U, so exits were not always quick.')],
   position:[partial,T('公开记录中强平次数为 '+r.liquidations+'。与此同时，最大四分之一仓位的名义价值介于 '+(q?A(q.low)+' 至 '+A(q.high):'–')+'，净盈亏 '+(q?V(q.pnl):'–')+'。仓位规模较大，结果也更依赖这些大仓位。',
    'Public records show '+r.liquidations+' liquidations. Meanwhile, the largest quarter of positions had notional values from '+(q?A(q.low)+' to '+A(q.high):'–')+' and net PnL of '+(q?V(q.pnl):'–')+'. These positions were large, and overall results depended heavily on them.')],
   leverage:[diff,T('该帖仅有标题文字和附件，无法仅凭标题确定其完整论述。OKX 实际记录中最常见的设置是 '+(lv?lev(lv.lever)+'（'+lv.n+' 笔）':'–')+'；2 倍杠杆记录为 '+d.leverage.filter(x=>x.lever===2).reduce((n,x)=>n+x.n,0)+' 笔。设置杠杆与账户实际杠杆不同，不能直接判定两者矛盾。',
    'This post consists of a short title and an attachment; its full argument cannot be determined from the title alone. The most common OKX setting was '+(lv?lev(lv.lever)+' ('+lv.n+' records)':'–')+', and '+d.leverage.filter(x=>x.lever===2).reduce((n,x)=>n+x.n,0)+' records used 2x. Configured leverage differs from effective account leverage, so this alone does not establish a contradiction.')],
   mind:[match,T('最长连续亏损 '+((d.streaks.loss.longest||{}).n||0)+' 笔。'+(r.closed&&r.closed.dd<0?'已实现盈亏最大回撤的低点之后，累计回升 '+V(r.closed.rebound)+'。':'')+'交易记录显示其在连续亏损后仍继续交易。',
    'The longest losing streak was '+((d.streaks.loss.longest||{}).n||0)+' records. '+(r.closed&&r.closed.dd<0?'After the trough of the largest realized-PnL drawdown, cumulative PnL rebounded by '+V(r.closed.rebound)+'. ':'')+'The records show continued trading after losing streaks.')],
   direction:[partial,T('多单 '+L.n+' 笔、空单 '+Sh.n+' 笔，方向明显偏向一侧；但空单净盈亏为 '+V(Sh.pnl)+'，说明反向交易同样贡献了收益。U 本位亏损单平均持仓 '+hold(li.loss_hold.avg_hold)+'。',
    'There were '+L.n+' longs and '+Sh.n+' shorts, a clear directional preference. Shorts nevertheless produced '+V(Sh.pnl)+', contributing to overall profit. Losing USDT-margined trades were held for '+hold(li.loss_hold.avg_hold)+' on average.')],
   funding:[diff,T('本页 OKX 样本内，多单资金费为 '+V(L.funding)+'，空单为 '+V(Sh.funding)+'。原帖谈的是八年经历，本页只覆盖可获取的 OKX 平仓记录，时间范围和账户范围不同，不能直接否定原帖。',
    'In this OKX sample, funding was '+V(L.funding)+' on longs and '+V(Sh.funding)+' on shorts. The original post refers to eight years, whereas this page covers only available OKX closing records. The different periods and account scopes mean the sample does not directly refute the post.')],
   payoff:[match,T('实际盈亏比为 '+F(a.payoff,2)+'，平均盈利 '+U(a.avg_win)+'，平均亏损 '+U(a.avg_loss)+'。在胜率 '+PC(a.win)+' 的情况下，盈利幅度大于亏损幅度是整体结果为正的重要条件。',
    'The realized payoff ratio was '+F(a.payoff,2)+', with an average win of '+U(a.avg_win)+' and an average loss of '+U(a.avg_loss)+'. With a win rate of '+PC(a.win)+', gains larger than losses were an important condition for a positive overall result.')]
  };
  if(L.n<Sh.n)evidence.direction[1]=T('多单 '+L.n+' 笔、空单 '+Sh.n+' 笔；空单净盈亏 '+V(Sh.pnl)+'。','There were '+L.n+' longs and '+Sh.n+' shorts; short net PnL was '+V(Sh.pnl)+'.');
  const posts=d.posts||[];
  let body=posts.length?'<div class="od-grid od-g2">'+posts.map(p=>{
   const e=evidence[p.key]||[context,''];
   return '<article class="card od-post"><div class="od-post-head"><span>'+link('https://x.com/OuYangZhuaiBai','@OuYangZhuaiBai')+' · '+E(p.date_sgt)+' (UTC+8)</span><span class="od-tag">'+e[0]+'</span></div>'+
    '<blockquote>'+T('「'+E(p.zh)+'」','“'+E(p.en)+'”')+'</blockquote>'+
    (T('', '<div class="od-original" lang="zh-CN">'+E(p.zh)+'</div>'))+
    '<p><b class="od-label">'+T('实盘对照','Trading record')+'</b>'+e[1]+'</p>'+
    '<div class="od-post-foot">'+link(p.url,T('查看原帖 ↗','View original post ↗'))+'<span>ID '+E(p.id)+'</span></div></article>';
  }).join('')+'</div>':note(T('暂无可展示的公开帖子。','No public posts are available.'));
  body+=note(T('精选帖子来自 '+E(String(d.x_fetched||'').slice(0,10))+' 收集的 '+d.x_sample+' 条公开帖子样本，并非其全部发言。帖子内容为固定摘录，实盘对照数据随交易记录更新。英文引文为译文。',
   'Selected from a sample of '+d.x_sample+' public posts collected on '+E(String(d.x_fetched||'').slice(0,10))+', not his complete posting history. Excerpts are fixed; trading comparisons update with the trading records. English quotations are translations.'));
  return S('od-x',T('X 公开言论与实盘对照','Public X posts compared with trading'),T('将欧阳拽白公开表达的交易理念，与 OKX 公开实盘的统计结果进行对照。','Compares the trading principles Ouyang has expressed publicly with statistics from his public OKX account.'),body);
 }

 function lessons(o){
  const d=o.deep,a=d.all,c5=d.concentration[2],iv=d.contracts.inverse,r=d.risk;
  const items=[
   [T('同时评估胜率与盈亏幅度','Evaluate win rate together with payoff'),
    T('胜率 '+PC(a.win)+'、盈亏比 '+F(a.payoff,2)+'。只看胜率会低估这类策略，只看净利润又会忽略连续亏损的压力。',
     'Win rate '+PC(a.win)+' and payoff ratio '+F(a.payoff,2)+'. Win rate alone understates this type of strategy, while net profit alone hides the pressure of consecutive losses.')],
   [T('检查收益对少数交易的依赖','Check dependence on a few trades'),
    T('剔除前 '+c5.k+' 笔盈利后，净盈亏为 '+U(c5.remaining)+'。复盘时应分别观察最佳交易与其余交易，判断结果是否稳定。',
     'Without the top '+c5.k+' winners, net PnL would be '+U(c5.remaining)+'. Reviewing the best trades separately from the rest helps assess stability.')],
   [T('分别复盘不同合约类型','Review contract types separately'),
    T('币本位多单净盈亏 '+U(iv.long.pnl)+'，币本位空单 '+U(iv.short.pnl)+'。按合约、品种和方向交叉拆分，比只看总数更容易发现薄弱环节。',
     'Coin-margined longs: '+U(iv.long.pnl)+'; coin-margined shorts: '+U(iv.short.pnl)+'. Crossing contract type, asset and direction reveals weaknesses that aggregate totals can hide.')],
   [T('把交易成本纳入每次复盘','Include trading costs in every review'),
    T('手续费和资金费合计 '+U(d.costs.total)+'。频繁交易会累积手续费，长期持仓则需要额外考虑资金费。',
     'Trading fees and funding totaled '+U(d.costs.total)+'. Frequent trading accumulates fees, while longer holding periods add funding considerations.')],
   [T('用名义仓位衡量风险','Measure risk by notional exposure'),
    T('杠杆设置不能完整反映风险。仓位名义价值、账户总权益以及多个仓位是否同向，共同决定价格波动对账户的影响。',
     'Configured leverage does not fully describe risk. Notional size, total account equity and whether several positions point in the same direction jointly determine the effect of price moves.')],
   [T('为长时间回撤预留空间','Allow for prolonged drawdowns'),
    T('OKX 公布的最大回撤为 '+PC(r.reported_dd,2)+'。即使没有强平，账户也可能经历数月回撤；该账户的资金规模和风险承受能力未必适用于其他交易者。',
     'OKX reports a maximum drawdown of '+PC(r.reported_dd,2)+'. Even without liquidation, an account can spend months in drawdown. This account’s capital and risk tolerance may not apply to other traders.')]
  ];
  return S('od-lessons',T('可借鉴的复盘要点','Takeaways for reviewing trades'),T('从历史记录中提炼的复盘方法，仅供研究，不构成投资建议。','Review methods drawn from historical records. For research only; not investment advice.'),
   '<div class="od-grid od-g3">'+items.map((x,i)=>'<div class="card od-lesson"><span class="od-num">'+String(i+1).padStart(2,'0')+'</span><h3>'+x[0]+'</h3><p>'+x[1]+'</p></div>').join('')+'</div>');
 }

 const views={core,profit,cases,contracts,risk,x:xview,lessons};
 function render(k,o){
  try{return views[k](o);}
  catch(e){console.error('Ouyang deep analysis:',k,e);return '';}
 }
 function mount(o){
  if(!o||!o.deep)return;
  const d=o.deep,tabs=document.getElementById('odCaseTabs');
  if(tabs)tabs.onclick=e=>{
   const b=e.target.closest('[data-od-case]');if(!b)return;
   caseTab=b.dataset.odCase;
   tabs.querySelectorAll('button').forEach(x=>{const on=x.dataset.odCase===caseTab;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});
   document.getElementById('odCases').innerHTML=casesBody(d);
  };
  const el=document.getElementById('odRiskChart');
  if(el)lineChart(el,[{name:T('OKX 账户累计盈亏','OKX cumulative account PnL'),color:'#f0b90b',pts:(((o.curves||{}).all||{}).points||[]).map(p=>({t:p.t,v:p.pnl}))}],{label:T('OKX 全周期账户累计盈亏','OKX full-period cumulative account PnL')});
 }
 return {render,mount};
};
})();