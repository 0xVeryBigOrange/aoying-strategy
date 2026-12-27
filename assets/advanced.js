(function(){
'use strict';
window.createAdvancedView=function(h){
 const {T,E,F,M,PC,SM,K,CL,dt,day,sec,table,lineChart,sideTag,hold}=h;
 const $=s=>document.querySelector(s);
 const st={op:'all',dim:'asset',attrMetric:'pnl',curve:'rolling',ov:'detail',asset:'BTC',rel:'all',page:0,dailyPage:0};
 let data=null,loading=null,failed=false;
 const missing=()=>'<span class="mut">'+T('交易所未单独披露','Not separately disclosed by the exchange')+'</span>';
 const money=x=>x===null||x===undefined?missing():SM(x)+' U';
 const note=s=>'<p class="mut mv-small">'+s+'</p>';
 const an=()=>'<span class="mv-col-a">'+T('熬鹰','Aoying')+'</span>';
 const on=()=>'<span class="mv-col-o">'+T('欧阳拽白','Ouyang')+'</span>';
 const row=(label,...cells)=>'<tr><th scope="row">'+label+'</th>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
 const btn=(group,items,cur)=>'<div class="tabs" data-adv="'+group+'">'+items.map(([v,l])=>'<button type="button" data-v="'+E(v)+'" class="'+(v===cur?'on':'')+'" aria-pressed="'+(v===cur)+'">'+l+'</button>').join('')+'</div>';
 const labels=k=>({
  l3:'≤3x',l5:T('>3–5x','>3–5x'),l10:T('>5–10x','>5–10x'),l10p:'>10x',
  h1:T('<1 小时','<1 h'),h6:T('1–6 小时','1–6 h'),d1:T('6–24 小时','6–24 h'),
  d3:T('1–3 天','1–3 d'),d7:T('3–7 天','3–7 d'),d7p:T('≥7 天','≥7 d'),
  __other:T('其他品种','Other assets'),unknown:T('未知','Unknown')
 }[k]||k);
 const periodName=k=>({all:T('全部可获取记录','All available records'),since:T('2026-06-03 至今','Since 2026-06-03'),'30d':T('近 30 天','Last 30 days'),'90d':T('近 90 天','Last 90 days')}[k]);
 const ids=view=>view==='ouyang'?['adv-cost','adv-attr']:['adv-cost','adv-attr','adv-stable','adv-overlap'];

 function placeholders(view){
  const list=[['adv-cost',T('手续费与资金费拆解','Trading fees and funding')],['adv-attr',T('分维度盈亏归因','PnL attribution')]];
  if(view==='compare')list.push(['adv-stable',T('滚动 30 天收益与稳定性','Rolling 30-day PnL and stability')],['adv-overlap',T('同品种多空重合度','Historical position overlap')]);
  return list.map(([id,title])=>sec(id,title,'','<div class="adv-body"><div class="card mut">'+T('正在加载…','Loading…')+'</div></div>')).join('');
 }
 function nav(view){
  return view==='ouyang'?[['adv-cost',T('费用拆解','Costs')],['adv-attr',T('盈亏归因','Attribution')]]:
   [['adv-cost',T('费用拆解','Costs')],['adv-attr',T('盈亏归因','Attribution')],['adv-stable',T('稳定性','Stability')],['adv-overlap',T('多空重合','Overlap')]];
 }
 function set(id,html){const el=document.getElementById(id);if(el)el.querySelector('.adv-body').innerHTML=html;}
 function period(view){return view==='ouyang'?st.op:h.period();}
 function periodControl(view){
  const p=period(view),d=data.periods[p];
  const range=(d.start?dt(d.start):T('最早可获取记录','Earliest available record'))+' — '+dt(d.end)+' (UTC+8)';
  return (view==='ouyang'?btn('op',['all','since','90d','30d'].map(k=>[k,periodName(k)]),p):'')+
   note(T('统计期间：','Period: ')+periodName(p)+' · '+range+T('。按平仓时间筛选。','. Selected by closing time.')+
   (view==='compare'?T('与上方收益对比所选周期一致。','Follows the period selected for the performance comparison above.'):''));
 }

 function costCard(title,c,subtitle,kind){
  if(!c||!c.n)return '<div class="card adv-cost"><h3>'+title+'</h3>'+note(T('该期间没有可获取的平仓记录。','No closing records are available for this period.'))+'</div>';
  const drag=(v)=>v===null||v===undefined?'–':PC(v,1);
  let html='<div class="card adv-cost"><h3>'+title+'</h3>'+note(subtitle+' · '+c.n+T(' 笔',' records'));
  const items=[
   [T('毛盈亏','Gross PnL'),money(c.gross)],
   [T('手续费','Trading fees'),money(c.fee)],
   [T('资金费','Funding'),money(c.funding)]
  ];
  if(kind==='covered')items.push([T('差额（含资金费及其他）','Residual (funding and other)'),c.other===null?'–':SM(c.other)+' U']);
  else if(c.other!==null&&Math.abs(c.other)>=1)items.push([T('其他未拆分差额','Other undisclosed difference'),SM(c.other)+' U']);
  items.push(['<b>'+T('净已实现盈亏','Net realized PnL')+'</b>','<b>'+money(c.net)+'</b>']);
  html+='<dl class="adv-cost-list">'+items.map(x=>'<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>').join('')+'</dl>';
  if(c.gross!==null&&c.gross>0&&c.cost!==null){
   html+='<div class="adv-drag"><b>'+PC(c.drag,1)+'</b><span>'+T('手续费与资金费净成本占毛盈利','Net fees and funding as a share of gross profit')+'</span></div>'+
    note(T('其中手续费 ','Trading fees ')+drag(c.fee_drag)+T('，资金费 ',', funding ')+drag(c.funding_drag)+T('。','.'));
  }else if(c.cost!==null){
   html+=note(T('手续费与资金费净成本 ','Net cost of fees and funding: ')+F(c.cost)+T(' U。毛盈亏不为正，因此不计算占毛盈利的比例。',' U. Gross PnL is not positive, so the share of gross profit is not calculated.'));
  }else if(kind==='covered'){
   html+=note(T('手续费相当于该组实际成交额的 ','Trading fees equal ')+(c.fee_bps===null?'–':F(c.fee_bps,2))+T(' 个基点（1 个基点 = 0.01%）。',' basis points of actual turnover in this group (1 bp = 0.01%).')+
    (c.gross>0?T(' 手续费占毛盈利 ',' Trading fees are ')+PC(c.fee_drag,1)+T('。',' of gross profit.'):T(' 该组毛盈亏不为正，不计算占毛盈利的比例。',' Gross PnL is not positive, so the share of gross profit is not calculated.')));
  }
  if(c.gross!==null&&c.net!==null){
   const max=Math.max(Math.abs(c.gross),Math.abs(c.net),Math.abs(c.fee||0),Math.abs(c.funding||0),1);
   const bars=[[T('毛盈亏','Gross'),c.gross],[T('手续费','Fees'),c.fee]];
   if(c.funding!==null)bars.push([T('资金费','Funding'),c.funding]);
   bars.push([T('净盈亏','Net'),c.net]);
   html+='<div class="adv-mini">'+bars.map(([l,v])=>'<div><span>'+l+'</span><div class="adv-track"><i class="'+(v<0?'neg':'pos')+'" style="width:'+(Math.abs(v)/max*100).toFixed(2)+'%"></i></div><b class="'+CL(v)+'">'+K(v)+'</b></div>').join('')+'</div>';
  }
  return html+'</div>';
 }

 function costs(view){
  const p=data.periods[period(view)],c=p.costs;
  let html=periodControl(view)+'<div class="adv-cost-grid">';
  if(view==='compare'){
   html+=costCard(an()+' · '+T('币安带单','Binance copy trading'),c.a_binance,T('全部可获取的币安平仓记录','All available Binance closing records'));
   html+=costCard(an()+' · '+T('币安有成交明细的部分','Binance subset with fills'),c.a_binance_covered,T('仅含成交明细覆盖的平仓记录','Only closed positions covered by fill records'),'covered');
   html+=costCard(an()+' · OKX',c.a_okx,T('OKX 公开平仓记录','OKX public closing records'));
  }
  html+=costCard(on()+' · OKX',c.o_okx,T('OKX 公开平仓记录，含币本位折算','OKX public closing records, including converted coin-margined contracts'));
  html+='<div class="card adv-cost"><h3>'+on()+' · '+T('币安聪明钱','Binance Smart Money')+'</h3><dl class="adv-cost-list">'+
   [T('毛盈亏','Gross PnL'),T('手续费','Trading fees'),T('资金费','Funding')].map(l=>'<div><dt>'+l+'</dt><dd>'+missing()+'</dd></div>').join('')+
   '</dl>'+note(T('该账户仅公开账户收益曲线和保证金余额，无法拆解逐笔费用。','This account only discloses account performance and margin balance, so individual trading costs cannot be separated.'))+'</div>';
  html+='</div>';
  html+='<details class="adv-details"><summary>'+T('欧阳拽白：U 本位与币本位分别查看','Ouyang: USDT-margined and coin-margined breakdown')+'</summary><div class="adv-cost-grid">'+
   costCard(T('U 本位','USDT-margined'),c.o_linear,'OKX')+costCard(T('币本位','Coin-margined'),c.o_inverse,T('OKX，按平仓价折算为美元','OKX, converted to USD at closing prices'))+'</div></details>';
  html+=note(T('负数表示支出，正数表示收入。拖累占比 = −（手续费 + 资金费）÷ 毛盈亏，仅在毛盈亏为正时计算；收到的资金费会抵减成本。各账户按交易所披露范围分别展示，未披露的字段不作估算。','Negative values are costs; positive values are credits. Cost drag = −(trading fees + funding) ÷ gross PnL, calculated only when gross PnL is positive. Funding received offsets costs. Accounts are shown separately according to exchange disclosure; undisclosed fields are not estimated.'));
  if(view==='compare'){
   const f=data.fills||{};
   html+=note(T('熬鹰币安平仓记录只披露最终盈亏。成交明细'+(f.first?'覆盖 '+dt(f.first)+' 至 '+dt(f.last)+' (UTC+8)':'暂不可用')+'，其中完整覆盖的平仓记录可拆出毛盈亏和手续费；其“差额”为净盈亏减去毛盈亏和手续费，可能包含资金费及其他调整，不等同于单独披露的资金费。熬鹰 OKX 的“其他未拆分差额”= 净盈亏 − 毛盈亏 − 手续费 − 资金费，交易所未说明其具体构成。',
    'Aoying’s Binance closing records disclose only final PnL. '+(f.first?'Fill records cover '+dt(f.first)+' to '+dt(f.last)+' (UTC+8). ':'Fill records are unavailable. ')+'Gross PnL and trading fees can be separated for fully covered closed positions. The residual equals net PnL minus gross PnL and fees; it may include funding and other adjustments and is not separately disclosed funding. For Aoying on OKX, the other difference = net PnL − gross PnL − fees − funding; the exchange does not specify its components.'));
  }
  set('adv-cost',html);
 }

 function attribution(view){
  const a=data.periods[period(view)].attribution,dim=st.dim,rows=a.dims[dim];
  const who=view==='ouyang'?['o']:['a','o'];
  let html=periodControl(view)+'<div class="mv-controls">'+
   btn('dim',[['asset',T('品种','Asset')],['lever',T('杠杆区间','Leverage')],['hold',T('持仓时长','Holding time')]],dim)+
   btn('attrMetric',[['pnl',T('累计盈亏','Cumulative PnL')],['n',T('交易笔数','Trade count')],['win',T('胜率','Win rate')]],st.attrMetric)+'</div>';
  const metric=st.attrMetric;
  const max=Math.max(1,...rows.flatMap(r=>who.map(w=>Math.abs(Number(r[w][metric])||0))));
  const scale=metric==='win'?1:max;
  html+='<div class="adv-highlights">'+who.map(w=>{
   const x=a.highlights[dim][w],tot=a.total[w];
   return '<div class="card"><b>'+(w==='a'?an():on())+'</b> · '+tot.n+T(' 笔 · ',' records · ')+SM(tot.pnl)+' U'+
    '<div class="mv-small">'+T('最大盈利来源：','Largest source of profit: ')+(x.best?E(labels(x.best.key))+' '+SM(x.best.pnl)+' U':T('无','None'))+
    '<br>'+T('最大亏损来源：','Largest source of loss: ')+(x.worst?E(labels(x.worst.key))+' '+SM(x.worst.pnl)+' U':T('无','None'))+'</div></div>';
  }).join('')+'</div>';
  html+='<div class="card adv-attr"><div class="legend">'+who.map(w=>'<span><i class="dot" style="background:'+(w==='a'?'#f0b90b':'#3b82f6')+'"></i>'+(w==='a'?T('熬鹰','Aoying'):T('欧阳拽白','Ouyang'))+'</span>').join('')+'</div>';
  rows.forEach(r=>{
   html+='<div class="adv-attr-row"><div class="adv-attr-label">'+E(labels(r.key))+'</div><div class="adv-attr-vals">';
   who.forEach(w=>{
    const s=r[w],v=s[metric];
    let bar='';
    if(metric==='pnl'){
     const width=Math.abs(v||0)/scale*50;
     bar='<div class="adv-div"><i style="'+(v<0?'right:50%;':'left:50%;')+'width:'+width.toFixed(2)+'%;background:'+(w==='a'?'#f0b90b':'#3b82f6')+'"></i></div>';
    }else bar='<div class="adv-track"><i style="width:'+((Number(v)||0)/scale*100).toFixed(2)+'%;background:'+(w==='a'?'#f0b90b':'#3b82f6')+'"></i></div>';
    const val=!s.n?'–':metric==='pnl'?SM(s.pnl)+' U':metric==='n'?F(s.n)+T(' 笔',''):PC(s.win);
    html+='<div class="adv-attr-line"><span class="adv-who '+(w==='a'?'mv-col-a':'mv-col-o')+'">'+(w==='a'?T('熬鹰','Aoying'):T('欧阳','Ouyang'))+'</span>'+bar+
     '<div class="adv-attr-num"><b>'+val+'</b><small>'+(s.n?s.n+T(' 笔 · 胜率 ',' records · win ')+PC(s.win,0):T('无记录','No records'))+'</small></div></div>';
   });
   html+='</div></div>';
  });
  html+='</div>';
  html+=note((view==='compare'?T('熬鹰包含币安带单和 OKX 的已平仓记录；欧阳拽白仅包含 OKX 已平仓记录。','Aoying includes closed records from Binance copy trading and OKX; Ouyang includes closed OKX records only.'):T('仅统计欧阳拽白 OKX 已平仓记录，U 本位与币本位合并，币本位按平仓价折算。','Ouyang’s closed OKX records only. USDT-margined and coin-margined contracts are combined, with coin-margined results converted at closing prices.'))+
   T('部分平仓按独立记录计数。区间左端包含、右端按标签划分：杠杆区间包含上限；持仓时长区间不包含上限。','Partial closes count as separate records. Leverage ranges include their upper limits; holding-time ranges include their lower limits and exclude their upper limits.'));
  set('adv-attr',html);
 }

 function stability(view){
  const s=data.stability,keys=['a','o','oo','ob'];
  const names={a:T('熬鹰 · 币安带单','Aoying · Binance copy trading'),o:T('欧阳拽白 · 两账户合计','Ouyang · both accounts'),oo:T('欧阳拽白 · OKX','Ouyang · OKX'),ob:T('欧阳拽白 · 币安聪明钱','Ouyang · Binance Smart Money')};
  const colors={a:'#f0b90b',o:'#3b82f6',oo:'#60a5fa',ob:'#a78bfa'};
  let html=note(T('时间范围：','Time range: ')+dt(s.start)+' — '+dt(s.end)+T(' (UTC+8)，共 ',' (UTC+8), ')+s.days+T(' 个完整日。固定统计自 2026-06-03 起的账户曲线，不随上方周期切换。',' full days. This section always uses account curves since 2026-06-03 and does not change with the period selected above.'))+
   '<div class="card">'+btn('curve',[['rolling',T('滚动 30 天收益','Rolling 30-day PnL')],['drawdown',T('回撤','Drawdown')]],st.curve)+'<div id="advStableChart"></div></div>';
  const days=v=>v===null||v===undefined?'–':F(v,0)+T(' 天',' d');
  const defs=[
   [T('区间累计盈亏','Cumulative PnL'),x=>SM(x.total)+' U'],
   [T('滚动 30 天正收益占比','Positive rolling 30-day windows'),x=>PC(x.positive_rate)+'<div class="mut mv-small">'+x.positive+' / '+x.windows+'</div>'],
   [T('滚动 30 天中位数','Median rolling 30-day PnL'),x=>SM(x.median30)+' U'],
   [T('最佳 / 最差 30 天','Best / worst 30 days'),x=>SM(x.best30)+' / '+SM(x.worst30)+' U'],
   [T('日盈亏波动率','Daily PnL volatility'),x=>F(x.daily_vol)+' U'],
   [T('最近 90 日日盈亏波动率','Daily PnL volatility, latest 90 days'),x=>F(x.daily_vol_90)+' U'],
   [T('最大回撤','Maximum drawdown'),x=>SM(x.max_dd)+' U'+(x.dd_peak?'<div class="mut mv-small">'+day(x.dd_peak)+' → '+day(x.dd_trough)+'</div>':'')],
   [T('收益回撤比','PnL / max drawdown'),x=>x.return_dd===null?'–':F(x.return_dd,2)],
   [T('最长水下周期','Longest underwater period'),x=>days(x.longest_under)],
   [T('当前水下周期','Current underwater period'),x=>days(x.current_under)]
  ];
  html+=note(T('表格可左右滑动查看各账户。','Swipe the table horizontally to see all accounts.')).replace('class="mut mv-small"','class="mut mv-small adv-swipe"')+'<div class="adv-stable-table">'+table([T('指标','Metric'),...keys.map(k=>'<span style="color:'+colors[k]+'">'+names[k]+'</span>')],
   defs.map(([l,f])=>row(l,...keys.map(k=>f(s.series[k])))),'adv-wide')+'</div>';
  const cov=s.coverage;
  html+=note(T('口径：熬鹰仅含币安带单；欧阳拽白合计为 OKX 与币安聪明钱之和。账户曲线包含浮动盈亏。每日按 UTC+8 00:00 对齐，采样点之间线性插值，终点取三个账户均有数据的最后一个完整日。日盈亏波动率为每日盈亏变化的样本标准差；收益回撤比 = 区间累计盈亏 ÷ 最大回撤绝对值；水下周期指累计盈亏低于此前高点的持续时间。滚动窗口彼此重叠。由于这里只取完整日，区间累计盈亏可能与上方包含最新日内数据的账户曲线不同。',
   'Scope: Aoying covers Binance copy trading only; Ouyang’s combined series adds OKX and Binance Smart Money. Account curves include unrealized PnL. Values are aligned at 00:00 UTC+8 each day, with linear interpolation between observations, ending on the last full day covered by all three accounts. Daily PnL volatility is the sample standard deviation of daily PnL changes. PnL / max drawdown = cumulative PnL ÷ absolute maximum drawdown. Underwater periods measure time below a previous cumulative PnL peak. Rolling windows overlap. Because this section uses full days only, cumulative PnL may differ from the account curves above, which include the latest intraday data.'));
  if(cov.oo.gaps||cov.ob.gaps){
   html+=note(T('数据频率：欧阳拽白早期账户曲线并非每日披露（OKX 最长间隔 '+F(cov.oo.max_gap,0)+' 天，币安聪明钱最长间隔 '+F(cov.ob.max_gap,0)+' 天），插值会平滑早期波动，并可能低估早期回撤。最近 90 日的数据更密集，因此另列最近 90 日波动率。',
    'Data frequency: Ouyang’s earlier account curves are not daily (maximum gap: '+F(cov.oo.max_gap,0)+' days on OKX and '+F(cov.ob.max_gap,0)+' days on Binance Smart Money). Interpolation smooths earlier movements and may understate earlier drawdowns. Data for the latest 90 days are denser, so volatility for those days is also shown.'));
  }
  set('adv-stable',html);
  const draw=()=>{
   const el=$('#advStableChart');if(!el)return;
   lineChart(el,keys.map(k=>({name:names[k],color:colors[k],pts:s.series[k][st.curve],dash:k==='oo'||k==='ob'})),
    {start:st.curve==='rolling'&&s.series.a.rolling.length?s.series.a.rolling[0].t:s.start,end:s.end,
     label:st.curve==='rolling'?T('滚动 30 天收益','Rolling 30-day PnL'):T('累计盈亏回撤','Cumulative PnL drawdown')});
  };
  draw();
 }

 const relName=r=>({same:T('同向','Same direction'),opposite:T('反向','Opposite directions'),none:T('均无记录持仓','No recorded positions'),a_only:T('仅熬鹰持有','Aoying only'),o_only:T('仅欧阳拽白持有','Ouyang only')}[r]||r);
 const dirName=v=>v>0?T('多','Long'):v<0?T('空','Short'):T('无','Flat');
 const dirClass=v=>v>0?'long':v<0?'short':'flat';

 function overlap(){
  const w=data.overlap[st.ov];
  if(st.asset!=='all'&&!w.by_asset[st.asset])st.asset=w.assets[0]||'all';
  const all=st.asset==='all';
  const x=all?w.total:w.by_asset[st.asset];
  let html=btn('ov',[['detail',T('2026-07-31 至今（默认）','Since 2026-07-31 (default)')],['since',T('2026-06-03 至今（熬鹰明细不完整）','Since 2026-06-03 (incomplete Aoying details)')]],st.ov);
  html+=note(T('时间范围：','Time range: ')+dt(w.start)+' — '+dt(w.end)+' (UTC+8)。'+
   T('熬鹰包含币安带单和 OKX，欧阳拽白仅包含 OKX 公开持仓；欧阳拽白的币安逐笔持仓未公开。熬鹰币安逐笔记录从 2026-07-31 起才完整，此前只有其 OKX 记录。当前熬鹰币安持仓为推断。',
   'Aoying includes Binance copy trading and OKX; Ouyang includes public OKX positions only, as Ouyang’s individual Binance positions are not public. Aoying’s detailed Binance records are complete only from 2026-07-31; earlier data cover Aoying’s OKX account only. Aoying’s current Binance positions are inferred.'));
  if(T('zh','en')==='en')html=html.replace(' (UTC+8)。',' (UTC+8). ');
  html+='<div class="filters adv-filter"><label for="advAsset">'+T('品种','Asset')+'</label><select id="advAsset"><option value="all"'+(all?' selected':'')+'>'+T('全部品种','All assets')+'</option>'+
   w.assets.map(a=>'<option value="'+E(a)+'"'+(a===st.asset?' selected':'')+'>'+E(a)+'</option>').join('')+'</select></div>';
  if(!x){set('adv-overlap',html+note(T('暂无数据','No data')));return;}
  const total=x.same_h+x.opposite_h;
  html+='<div class="card"><div class="adv-split" role="img" aria-label="'+E(T('同向与反向持仓时间占比','Share of time in same and opposite directions'))+'">'+
   (total?'<i class="same" style="width:'+(x.same_rate*100).toFixed(2)+'%"></i><i class="opposite" style="width:'+(x.opposite_rate*100).toFixed(2)+'%"></i>':'')+'</div>'+
   '<div class="adv-split-legend"><span><i class="same"></i>'+T('同向 ','Same direction ')+'<b>'+PC(x.same_rate)+'</b> · '+hold(x.same_h)+'</span><span><i class="opposite"></i>'+T('反向 ','Opposite directions ')+'<b>'+PC(x.opposite_rate)+'</b> · '+hold(x.opposite_h)+'</span></div>'+
   note(T('按两人同时持有同一品种的时间计算，每个品种内不重复计时；全部品种为各品种时长之和。方向按该品种跨账户合并后的估算净敞口判断。','Based on time when both traders held the same asset. Time is counted once per asset; the all-assets total sums time across assets. Direction uses estimated net exposure across each trader’s accounts for that asset.'))+'</div>';

  const outcome=o=>o.n?SM(o.pnl)+' U<div class="mut mv-small">'+o.n+T(' 笔 · 胜率 ',' records · win rate ')+PC(o.win)+'</div>'+(o.open?'<div class="mut mv-small">'+T('另有 ','Plus ')+o.open+T(' 笔未平仓',' open')+'</div>':''):
   '<span class="mut">'+T('无已平仓记录','No closed records')+'</span>'+(o.open?'<div class="mut mv-small">'+o.open+T(' 笔未平仓',' open')+'</div>':'');
  html+='<h3 class="adv-h">'+T('重叠交易的最终平仓结果','Final results of overlapping trades')+'</h3>'+
   table([T('重叠类型','Overlap'),an(),on()],[
    row(T('同向（同多或同空）','Same direction (both long or both short)'),outcome(x.outcomes.same.a),outcome(x.outcomes.same.o)),
    row(T('反向（多空对手盘）','Opposite directions'),outcome(x.outcomes.opposite.a),outcome(x.outcomes.opposite.o))
   ],'mv-profile adv-outcome');
  html+=note(T('这里统计与对方至少重叠过一次的已平仓记录，盈亏为整笔交易的最终已实现盈亏，并非仅重叠期间产生的盈亏。同一交易者的一笔记录在同一类别中只计一次；若一笔记录分别与对方发生过同向和反向重叠，会同时出现在两类中。未平仓记录不计入胜率和盈亏。',
   'These are closed records that overlapped with the other trader at least once. PnL is the final realized result of the entire trade, not only the PnL during the overlap. Each trader’s record counts once per category; a record that overlapped in both directions at different times appears in both categories. Open positions are excluded from win rates and PnL.'));

  if(!all){
   const dc=x.daycounts||{};
   html+='<h3 class="adv-h">'+T('每日估算净敞口方向','Estimated daily net exposure')+'</h3><div class="card">'+
    '<div class="adv-heat-wrap"><div class="adv-heat">'+x.daily.map(d=>'<div class="adv-day" title="'+E(d[0]+' · '+T('熬鹰 ','Aoying ')+dirName(d[1])+' '+K(d[1])+' U · '+T('欧阳拽白 ','Ouyang ')+dirName(d[2])+' '+K(d[2])+' U')+'"><i class="'+dirClass(d[1])+'"></i><i class="'+dirClass(d[2])+'"></i></div>').join('')+'</div></div>'+
    note(T('按时间从左到右、从上到下排列：','Chronological order, left to right and top to bottom: ')+day(w.start)+' → '+day(w.end))+
    '<div class="legend"><span>'+T('每格上半：熬鹰；下半：欧阳拽白','Each cell: Aoying on top, Ouyang below')+'</span><span><i class="dot" style="background:#16c784"></i>'+T('净多','Net long')+'</span><span><i class="dot" style="background:#ea3943"></i>'+T('净空','Net short')+'</span><span><i class="dot" style="background:#30384b"></i>'+T('无记录持仓','No recorded position')+'</span></div>'+
    note(T('每日取 UTC+8 日末状态，今天取最新数据。同向 '+F(dc.same||0)+' 天，反向 '+F(dc.opposite||0)+' 天。净敞口按各笔记录的开仓名义价值估算，未还原持仓期间的逐次加减仓，因此仅为方向参考。',
    'Daily values use the end of each UTC+8 day; today uses the latest data. Same direction: '+F(dc.same||0)+' days; opposite: '+F(dc.opposite||0)+' days. Net exposure is estimated from the entry notional of each record and does not reconstruct every intraposition adjustment, so it indicates direction only.'));
   const dp=x.daily.slice().reverse(),size=15,pages=Math.max(1,Math.ceil(dp.length/size));
   st.dailyPage=Math.min(st.dailyPage,pages-1);
   html+='<details class="adv-details" id="advDaily"><summary>'+T('查看每日明细','View daily details')+'</summary>'+
    table([T('日期 (UTC+8)','Date (UTC+8)'),an(),on(),T('关系','Relationship')],dp.slice(st.dailyPage*size,(st.dailyPage+1)*size).map(d=>
     '<tr><td class="nw">'+d[0]+'</td><td>'+dirName(d[1])+(d[1]?'<div class="mut mv-small">'+K(d[1])+' U</div>':'')+'</td><td>'+dirName(d[2])+(d[2]?'<div class="mut mv-small">'+K(d[2])+' U</div>':'')+'</td><td>'+relName(d[3])+'</td></tr>'))+
    pager('daily',st.dailyPage,pages)+'</details></div>';
  }else{
   const assets=w.assets.filter(a=>w.by_asset[a].same_h+w.by_asset[a].opposite_h>0);
   html+='<h3 class="adv-h">'+T('分品种重叠时长','Overlap time by asset')+'</h3>'+
    table([T('品种','Asset'),T('同向','Same direction'),T('反向','Opposite directions'),T('反向占比','Opposite share')],
    assets.map(a=>{const z=w.by_asset[a];return row(E(a),hold(z.same_h),hold(z.opposite_h),PC(z.opposite_rate));}),'mv-profile');
  }

  let pairs=all?w.assets.flatMap(a=>w.by_asset[a].pairs):x.pairs;
  pairs=pairs.filter(p=>st.rel==='all'||p.rel===st.rel).sort((a,b)=>b.start-a.start);
  const size=10,pages=Math.max(1,Math.ceil(pairs.length/size));
  st.page=Math.min(st.page,pages-1);
  const trade=t=>'<div><b>'+E(t.asset)+'</b> '+sideTag(t.side)+' <small class="mut">'+(t.ex==='Binance'?T('币安','Binance'):'OKX')+(t.inferred?T(' · 推断',' · inferred'):'')+(t.partial?T(' · 部分平仓',' · partial close'):'')+'</small></div>'+
   '<div class="mut mv-small">'+dt(t.opened)+' → '+(t.open?T('持仓中','Open'):dt(t.closed))+'</div>'+
   '<div>'+(t.open?T('未平仓','Open'):SM(t.pnl)+' U')+'</div>';
  html+='<h3 class="adv-h">'+T('具体重叠记录','Overlapping records')+' ('+pairs.length+')</h3>'+
   btn('rel',[['all',T('全部','All')],['same',T('同向','Same direction')],['opposite',T('反向','Opposite directions')]],st.rel)+
   (pairs.length?table([T('重叠时间 (UTC+8)','Overlap (UTC+8)'),an(),on()],pairs.slice(st.page*size,(st.page+1)*size).map(p=>
    '<tr><td><b>'+relName(p.rel)+'</b><div class="mut mv-small">'+dt(p.start)+' → '+dt(p.end)+'<br>'+hold(p.hours)+'</div></td><td>'+trade(p.a)+'</td><td>'+trade(p.o)+'</td></tr>'),'adv-pairs')+pager('pairs',st.page,pages):
    '<div class="card mut">'+T('没有符合条件的重叠记录','No matching overlapping records')+'</div>');
  html+=note(T('具体记录按两人的单笔交易配对，因此同一笔交易可能对应多条配对记录。','Detailed records pair individual trades, so one trade may appear in several pairs.'));
  const wasOpen=!!$('#advDaily')&&$('#advDaily').open;
  set('adv-overlap',html);
  if(wasOpen&&$('#advDaily'))$('#advDaily').open=true;
 }
 function pager(kind,page,pages){
  return '<div class="mv-pager"><button type="button" class="chip" data-page="'+kind+'" data-step="-1"'+(page===0?' disabled':'')+'>'+T('上一页','Previous')+'</button><span>'+(page+1)+' / '+pages+'</span><button type="button" class="chip" data-page="'+kind+'" data-step="1"'+(page>=pages-1?' disabled':'')+'>'+T('下一页','Next')+'</button></div>';
 }

 function draw(view){
  if(!data)return;
  const stale=Object.entries((data.sources||{}).stale||{}).filter(([,v])=>v).map(([k])=>({ouyang_okx:T('欧阳拽白 OKX','Ouyang OKX'),ouyang_binance:T('欧阳拽白币安','Ouyang Binance'),aoying_okx:T('熬鹰 OKX','Aoying OKX')}[k]));
  costs(view);attribution(view);
  if(view==='compare'){stability(view);overlap();}
  if(stale.length)ids(view).forEach(id=>{
   const el=document.getElementById(id);if(el)el.querySelector('.adv-body').insertAdjacentHTML('afterbegin','<div class="stale">'+E(stale.join(T('、',', ')))+T(' 数据暂未更新，分析使用上次成功获取的数据。',' data could not be refreshed; analysis uses the last successful data.')+'</div>');
  });
  ids(view).forEach(id=>{
   const root=document.getElementById(id);if(!root)return;
   root.onclick=e=>{
    const b=e.target.closest('button');if(!b||!root.contains(b)||b.disabled)return;
    const group=b.closest('[data-adv]');
    if(group){
     const k=group.dataset.adv;st[k]=b.dataset.v;
     if(k==='op'){costs(view);attribution(view);}
     else if(k==='dim'||k==='attrMetric')attribution(view);
     else if(k==='curve')stability(view);
     else {st.page=0;if(k==='ov')st.dailyPage=0;overlap();}
    }else if(b.dataset.page){
     if(b.dataset.page==='daily')st.dailyPage+=Number(b.dataset.step);else st.page+=Number(b.dataset.step);
     overlap();
    }
   };
   root.onchange=e=>{
    if(e.target.id==='advAsset'){st.asset=e.target.value;st.page=0;st.dailyPage=0;overlap();}
   };
  });
 }
 function mount(view){
  if(data){try{draw(view);}catch(e){console.error(e);}return;}
  if(!loading)loading=fetch('data/advanced.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('advanced.json: '+r.status);return r.json();});
  loading.then(d=>{data=d;failed=false;if(h.view()===view)draw(view);}).catch(e=>{
   console.error(e);loading=null;failed=true;
   if(h.view()===view)ids(view).forEach(id=>set(id,'<div class="card mut">'+T('进阶分析数据暂时无法加载。','Advanced analysis data are temporarily unavailable.')+'</div>'));
  });
 }
 window.addEventListener('resize',()=>{clearTimeout(mount.timer);mount.timer=setTimeout(()=>{if(data&&h.view()==='compare'&&$('#advStableChart'))draw('compare');},250);});
 return {placeholders,nav,mount};
};
})();
