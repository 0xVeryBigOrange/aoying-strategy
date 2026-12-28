(function(){
'use strict';
window.createOuyangActivity=function(h){
 const {T,E,F,M,PC,SM,CL,dt,day,sideTag,hold,link,PX,Q,calc,positions}=h;
 let filter='all',expanded=false;
 const ok=x=>x!==null&&x!==undefined&&x!==''&&isFinite(Number(x));
 const div=(a,b)=>ok(a)&&ok(b)&&Number(b)!==0?a/b:null;
 const sum=(a,f)=>a.reduce((s,x)=>s+(Number(f(x))||0),0);
 const U=x=>{
  if(!ok(x))return '–';
  const a=Math.abs(x),s=x<0?'−':x>0?'+':'';
  return T(s+(a>=1e4?F(a/1e4,a>=1e6?1:2)+' 万':F(a))+' U',s+(a>=1e6?F(a/1e6,2)+'M':a>=1e3?F(a/1e3,1)+'K':F(a))+' U');
 };
 const A=x=>ok(x)?U(Math.abs(x)).replace('+',''):'–';
 const V=x=>'<b class="'+CL(x)+'">'+U(x)+'</b>';
 const con=c=>c==='inverse'?T('币本位','Coin-margined'):T('U 本位','USDT-margined');
 const sd=s=>s==='Long'?T('多','Long'):T('空','Short');
 const labels=()=>({
  open:T('新开仓','New position'),add:T('加仓','Increase'),reduce:T('减仓','Reduction'),
  close:T('平仓','Close'),missing:T('持仓不再显示','No longer visible'),
  entry:T('均价变化','Entry price change'),reappeared:T('持仓重新显示','Visible again'),
  exchange_open:T('开仓','Opened'),exchange_close:T('全部平仓','Full close'),
  exchange_partial:T('部分平仓记录','Partial-close record')
 });
 const amount=(e,c)=>{
  if(!ok(c))return '–';
  if(e.contract==='inverse')return Q(Math.abs(c)*e.ct_val)+T(' 美元面值',' USD face value');
  return Q(Math.abs(c)*e.ct_val)+' '+E(e.asset);
 };
 const shortTime=t=>t?dt(t).slice(5):'–';

 function event(e){
  let text='',meta='';
  const title=E(e.asset)+' '+sideTag(e.side)+' <span class="oa-type oa-'+(e.type.includes('close')||e.type==='exchange_partial'?'close':e.type)+'">'+E(labels()[e.type]||e.type)+'</span>';
  if(e.type==='exchange_open'){
   text=T('当前持仓的交易所开仓记录，当前开仓均价 ','Exchange opening record for a current position; current average entry ')+PX(e.open_px)+' · '+Q(e.lever)+'x';
  }else if(e.type==='exchange_close'||e.type==='exchange_partial'){
   const qty=e.contract==='inverse'?amount(e,e.contracts):Q(e.qty)+' '+E(e.asset);
   text=T('平仓 ','Closed ')+qty+' · '+PX(e.open_px)+' → '+PX(e.close_px)+' · '+T('净盈亏 ','Net PnL ')+V(e.pnl);
  }else if(e.type==='missing'){
   text=T('此前显示 ','Previously displayed ')+amount(e,e.before)+T('；尚未找到对应的全部平仓记录，不能确认已平仓。','; no corresponding full closing record has been found, so closure is unconfirmed.');
  }else if(e.type==='entry'){
   text=T('持仓数量未变，开仓均价 ','Position size unchanged; average entry ')+PX(e.entry_before)+' → '+PX(e.entry_after);
  }else if(e.type==='open'){
   text=T('首次检测到 ','First detected with ')+amount(e,e.after)+T('，开仓均价 ',', average entry ')+PX(e.entry_after);
  }else{
   text=amount(e,e.before)+' → '+amount(e,e.after)+'（'+T('净变化 ','net ')+(e.delta>0?'+':e.delta<0?'−':'')+amount(e,e.delta)+'）';
   if(T(false,true))text=text.replace('（',' (').replace('）',')');
   if(ok(e.entry_before)&&ok(e.entry_after)&&Math.abs(e.entry_before-e.entry_after)>1e-8)
    text+=' · '+T('开仓均价 ','average entry ')+PX(e.entry_before)+' → '+PX(e.entry_after);
  }
  const snap=e.source!=='exchange';
  meta=con(e.contract)+' · '+(snap?T('快照检测时间','Snapshot detection time')+(e.previous_t?T('；对比 ',' ; compared with ')+shortTime(e.previous_t):''):T('交易所记录时间','Exchange record time'));
  return '<li><div class="oa-time">'+shortTime(e.t)+'</div><div class="oa-event"><div class="oa-event-h">'+title+'</div><div class="oa-event-t">'+text+'</div><div class="oa-meta">'+meta+'</div></div></li>';
 }

 function list(a){
  let rows=a.timeline||[];
  if(filter==='changes')rows=a.changes||[];
  if(filter==='closes')rows=rows.filter(e=>e.type==='exchange_close'||e.type==='exchange_partial');
  const n=expanded?30:8;
  if(!rows.length)return '<p class="mut">'+T('暂无已记录的此类动态。','No recorded activity of this type yet.')+'</p>';
  return '<ol class="oa-list">'+rows.slice(0,n).map(event).join('')+'</ol>'+
   (rows.length>8?'<button type="button" class="chip oa-more" data-oa-more>'+(expanded?T('收起','Show less'):T('查看更多动态','Show more activity'))+'</button>':'');
 }

 function values(o){
  const ps=positions();
  const items=ps.map(p=>({p,c:calc(p)}));
  const long=sum(items.filter(x=>x.p.side==='Long'),x=>x.c.notional);
  const short=sum(items.filter(x=>x.p.side==='Short'),x=>x.c.notional);
  return {items,long,short,gross:long+short,net:long-short,upnl:sum(items,x=>x.c.upnl),margin:sum(items,x=>x.c.margin)};
 }
 function percentile(a,p){
  const s=p.contract==='inverse'?Math.abs(p.contracts*p.ct_val):Math.abs(p.contracts*p.ct_val*p.entry);
  const hs=a.historical_sizes||[];
  if(!hs.length)return null;
  return (hs.filter(x=>x<s).length+.5*hs.filter(x=>x===s).length)/hs.length;
 }
 function sizeClass(p){
  if(!ok(p))return '–';
  return p>=.75?T('较大仓位','Large position'):p>=.25?T('中等仓位','Medium position'):T('较小仓位','Small position');
 }
 function lead(o){
  const a=o.activity,v=values(o);
  if(!v.items.length){
   if(o.position_status==='flat'){
    const l=a.last_close;
    return T('欧阳拽白的 OKX 公开账户当前空仓，处于平仓后的等待状态。','Ouyang’s public OKX account is currently flat after closing its positions.')+
     (l?T('最近一次平仓为 '+dt(l.t)+'（UTC+8）的 '+E(l.asset)+' '+sd(l.side)+'单，净盈亏 '+V(l.pnl)+'。',' The latest closing record is '+E(l.asset)+' '+sd(l.side)+' on '+dt(l.t)+' (UTC+8), with net PnL of '+V(l.pnl)+'.'):'')+
     T('公开数据无法说明其空仓等待的原因。',' Public data do not reveal why the account is waiting.');
   }
   return T('OKX 当前持仓状态暂无法确认，不能据此判断为空仓。','The current OKX position status cannot be confirmed; this does not establish that the account is flat.');
  }
  const top=v.items.slice().sort((x,y)=>y.c.notional-x.c.notional)[0];
  const dir=v.long&&v.short?T('多空同时持有','both long and short positions'):v.long?T('全部为多单','all long'):T('全部为空单','all short');
  const latest=(a.changes||[])[0];
  let s=T('OKX 公开实盘当前持有 '+v.items.length+' 笔仓位，'+dir+'，总名义敞口 <em>'+A(v.gross)+'</em>。最大一笔是 '+E(top.p.asset)+' '+sd(top.p.side)+'单，占 '+PC(div(top.c.notional,v.gross))+'。',
   'The public OKX account currently holds '+v.items.length+' position'+(v.items.length===1?'':'s')+', '+dir+', with total notional exposure of <em>'+A(v.gross)+'</em>. The largest is '+E(top.p.asset)+' '+sd(top.p.side)+', accounting for '+PC(div(top.c.notional,v.gross))+'.');
  if(latest){
   s+=T(' 最近一次检测到的调仓：'+shortTime(latest.t)+'（UTC+8），'+E(latest.asset)+' '+sd(latest.side)+'单'+labels()[latest.type]+'。',
    ' Latest detected adjustment: '+shortTime(latest.t)+' (UTC+8), '+E(latest.asset)+' '+sd(latest.side)+' — '+labels()[latest.type].toLowerCase()+'.');
  }else{
   s+=T(' 自 '+dt(a.baseline_ms)+'（UTC+8）开始记录快照以来，尚未检测到持仓数量变化。',' No change in position size has been detected since snapshot tracking began on '+dt(a.baseline_ms)+' (UTC+8).');
  }
  return s;
 }
 function k(label,id,value,sub='',cls=''){
  return '<div class="lt-k"><div class="l">'+label+'</div><div class="v '+cls+'" data-oa="'+id+'">'+value+'</div><div class="s" data-oa="'+id+'-s">'+sub+'</div></div>';
 }
 function metrics(o){
  const a=o.activity,v=values(o),unknown=!v.items.length&&o.position_status!=='flat';
  return {
   gross:unknown?'–':A(v.gross),
   'gross-s':unknown?'–':T('多 ','Long ')+A(v.long)+' · '+T('空 ','Short ')+A(v.short),
   upnl:unknown?'–':U(v.upnl),
   'upnl-s':T('随价格每 30 秒刷新','Refreshes with prices every 30 seconds'),
   margin:unknown?'–':PC(div(v.margin,a.equity)),
   'margin-s':unknown?'–':T('仓位保证金 ','Position margin ')+A(v.margin)+T(' / OKX 权益',' / OKX equity'),
   lev:unknown?'–':ok(div(v.gross,a.equity))?F(v.gross/a.equity,2)+'x':'–',
   'lev-s':T('总名义敞口 ÷ OKX 账户权益','Total notional ÷ OKX account equity')
  };
 }

 function top(o){
  const a=o.activity;if(!a)return '';
  const m=metrics(o),v=values(o),w7=a.windows['7'],w14=a.windows['14'];
  let s='<div class="oa-wrap"><section class="latest oa-latest" id="oa-latest"><div class="lt-head"><span class="lt-badge">'+T('最新动态 · 当前重点','Latest · Current focus')+'</span><span class="badge mv-pub">'+T('OKX 公开实盘','OKX public trading')+'</span><span class="lt-upd mut">'+T('持仓快照 ','Position snapshot ')+dt(a.asof)+' (UTC+8)</span></div>';
  if(o.stale)s+='<div class="stale">'+T('OKX 数据暂未更新，以下为上次成功获取的持仓。','OKX data could not be refreshed; the last successful positions are shown.')+'</div>';
  s+='<p class="lt-lead" id="oaLead">'+lead(o)+'</p><div class="lt-grid">'+
   k(T('当前总名义敞口','Current total notional'),'gross',m.gross,m['gross-s'])+
   k(T('当前浮动盈亏','Current unrealized PnL'),'upnl',m.upnl,m['upnl-s'],CL(v.upnl))+
   k(T('保证金占账户权益','Margin / account equity'),'margin',m.margin,m['margin-s'])+
   k(T('账户实际杠杆','Effective account leverage'),'lev',m.lev,m['lev-s'])+'</div>';
  s+='<div class="oa-body"><div class="oa-timeline"><div class="oa-head"><h3>'+T('近期调仓与平仓','Recent adjustments and closes')+'</h3><span class="mut">'+T('时间均为 UTC+8','All times UTC+8')+'</span></div>'+
   '<div class="tabs" role="group" aria-label="'+T('筛选动态','Filter activity')+'">'+[['all',T('全部','All')],['changes',T('快照调仓','Snapshot changes')],['closes',T('交易所平仓','Exchange closes')]].map(x=>'<button type="button" data-oa-filter="'+x[0]+'" class="'+(filter===x[0]?'on':'')+'" aria-pressed="'+(filter===x[0])+'">'+x[1]+'</button>').join('')+'</div>'+
   '<div id="oaList">'+list(a)+'</div></div><aside class="oa-side"><div class="oa-panel"><h3>'+T('近期平仓概览','Recent closing summary')+'</h3>'+
   [[7,w7],[14,w14]].map(([n,w])=>'<div class="oa-window"><b>'+T('近 '+n+' 天','Last '+n+' days')+'</b><span>'+w.n+T(' 条',' records')+'</span>'+V(w.pnl)+'<small>'+T('胜率 ','Win rate ')+PC(w.win)+'</small></div>').join('')+
   '<p class="oa-meta">'+T('按当前持仓快照时间向前统计。OKX 的部分平仓记录可能汇总同一仓位的多次减仓，因此与单次快照变化不一定一一对应。','Measured back from the current position snapshot. An OKX partial-close record may aggregate several reductions of the same position, so it may not match individual snapshot changes one to one.')+'</p></div>';
  s+='<div class="oa-panel"><h3>'+link('https://x.com/OuYangZhuaiBai','@OuYangZhuaiBai')+T(' 近期市场观点',' recent market views')+'</h3>'+
   ((a.posts||[]).length?a.posts.map(p=>'<a class="lt-post" href="'+E(p.url)+'" target="_blank" rel="noopener noreferrer"><span class="mut">'+E(p.date_sgt)+' (UTC+8)</span><br>'+E(T(p.text,p.en||p.text))+(T(false,true)&&p.en?'<small class="oa-orig" lang="zh-CN">'+E(p.text)+'</small>':'')+'</a>').join(''):'<p class="mut">'+T('暂无相关公开帖子。','No related public posts available.')+'</p>')+
   '<p class="oa-meta">'+T('摘自已收集的公开帖子','Selected from collected public posts')+(a.x_fetched?T('，收集截至 ',' collected through ')+dt(Date.parse(a.x_fetched))+' (UTC+8)':'')+T('。','.')+'</p></div>'+
   '<a class="oa-jump" href="#oa-focus">'+T('查看逐笔当前持仓分析 ↓','View analysis of each current position ↓')+'</a></aside></div>';
  s+='<p class="oa-meta oa-foot">'+T('调仓记录自 ','Position tracking began ')+dt(a.baseline_ms)+T('（UTC+8）起，通过每小时及每晚同步比较 OKX 公开持仓快照生成。检测时间不是精确成交时间；两次快照之间相互抵消的交易可能无法识别。币安逐笔持仓：交易所未单独披露。',' (UTC+8), comparing public OKX position snapshots during hourly and nightly syncs. Detection time is not the exact execution time; offsetting trades between snapshots may not be detected. Binance position details: not separately disclosed by the exchange.')+'</p>';
  return s+'</section></div>';
 }

 function focusText(o,p,c,i){
  const a=o.activity,z=(a.positions||[]).find(x=>x.inst===p.inst&&x.side===p.side&&x.id===p.id)||{};
  const pct=percentile(a,p),hours=p.opened_ms?(Date.now()-p.opened_ms)/3600000:null;
  const wh=a.winners.median_hold,lh=a.losers.median_hold,hist=z.history||{},ss=z.same_side||{},part=z.partial||{};
  let duration='';
  if(ok(hours)){
   duration=T('已持仓 '+hold(hours)+'；历史盈利单持仓中位数为 '+hold(wh)+'，亏损单为 '+hold(lh)+'。',
    'Held for '+hold(hours)+'; historical median holding time is '+hold(wh)+' for winners and '+hold(lh)+' for losers. ');
   if(ok(wh)&&ok(lh)&&hours>Math.max(wh,lh))duration+=T('当前持仓时间已超过两者，属于该交易者较长的持仓。','This position has lasted longer than both medians, making it a relatively long holding for this trader.');
   else if(ok(wh)&&ok(lh)&&hours<Math.min(wh,lh))duration+=T('当前持仓时间仍短于两者。','This position is still shorter than both medians.');
   else duration+=T('当前持仓时间介于两者之间。','This holding time falls between the two medians.');
  }
  const initial=p.contract==='inverse'?(p.lever&&p.entry?p.contracts*p.ct_val/p.entry/p.lever:null):(p.lever?p.qty*p.entry/p.lever:null);
  const entrySize=p.contract==='inverse'?p.contracts*p.ct_val:p.qty*p.entry;
  return '<p><b>'+T('仓位规模：','Size: ')+'</b>'+
   T('按开仓均价计算，当前剩余仓位名义价值 '+A(entrySize)+'，处于历史 '+a.historical_n+' 条平仓记录的第 '+F(ok(pct)?pct*100:null,1)+' 百分位，属于'+sizeClass(pct)+'。',
   'At the average entry price, the remaining position has a notional value of '+A(entrySize)+', at percentile '+F(ok(pct)?pct*100:null,1)+' among '+a.historical_n+' historical closing records: '+sizeClass(pct).toLowerCase()+'.')+'</p>'+
   '<p><b>'+T('持仓时长：','Duration: ')+'</b>'+duration+'</p>'+
   '<p><b>'+T('历史表现：','History: ')+'</b>'+
   (hist.n?T(E(p.asset)+' 共 '+hist.n+' 条平仓记录，胜率 '+PC(hist.win)+'，累计净盈亏 '+V(hist.pnl)+'；其中同方向 '+sd(p.side)+'单 '+ss.n+' 条，胜率 '+PC(ss.win)+'，净盈亏 '+V(ss.pnl)+'。',
    E(p.asset)+' has '+hist.n+' closing records, with a '+PC(hist.win)+' win rate and cumulative net PnL of '+V(hist.pnl)+'. Of these, '+ss.n+' were '+sd(p.side).toLowerCase()+' positions, with a '+PC(ss.win)+' win rate and net PnL of '+V(ss.pnl)+'.'):
    T('该品种暂无历史平仓记录。','No historical closing records are available for this asset.'))+'</p>'+
   '<p><b>'+T('杠杆与保证金：','Leverage and margin: ')+'</b>'+
   T('设置杠杆 '+Q(p.lever)+'x，'+(p.margin_mode==='cross'?'全仓':p.margin_mode==='isolated'?'逐仓':'保证金模式未披露')+'；当前仓位保证金 '+A(c.margin)+'，占 OKX 账户权益 '+PC(div(c.margin,a.equity))+'。',
    'Configured leverage '+Q(p.lever)+'x, '+(p.margin_mode==='cross'?'cross margin':p.margin_mode==='isolated'?'isolated margin':'margin mode not disclosed')+'; current position margin '+A(c.margin)+', or '+PC(div(c.margin,a.equity))+' of OKX account equity.')+'</p>'+
   '<p><b>'+T('当前盈亏：','Current PnL: ')+'</b>'+
   T('浮动盈亏 '+V(c.upnl)+'，按开仓保证金'+(initial?' '+A(initial):'')+'计算的收益率为 ','Unrealized PnL '+V(c.upnl)+'; return on initial margin'+(initial?' of '+A(initial):'')+' is ')+'<b class="'+CL(c.ratio)+'">'+PC(c.ratio,2,true)+'</b>'+T('。','.')+
   (part.n?T(' 同一仓位已有部分平仓记录，已实现净盈亏 '+V(part.pnl)+'。',' This position has partial closing records with realized net PnL of '+V(part.pnl)+'.'):'')+'</p>'+
   (ok(z.initial_contracts)? '<p><b>'+T('跟踪期间变化：','Change during tracking: ')+'</b>'+
    T('自 '+dt(a.baseline_ms)+' 的首次快照以来，','Since the first snapshot on '+dt(a.baseline_ms)+', ')+amount(p,z.initial_contracts)+' → '+amount(p,p.contracts)+
    (z.initial_contracts?'（'+PC(p.contracts/z.initial_contracts-1,1,true)+'）':'')+T('。','.')+'</p>':'');
 }
 function focus(o){
  const a=o.activity;if(!a)return '';
  const v=values(o);
  let s='<div class="oa-wrap oa-focus" id="oa-focus"><h3>'+T('当前重点持仓分析','Current position analysis')+'</h3>';
  if(v.items.length){
   s+='<div class="oa-focus-grid">'+v.items.map((x,i)=>'<article class="card oa-focus-card" data-oa-pos="'+i+'"><div class="oa-focus-head"><b>'+E(x.p.asset)+'</b> '+sideTag(x.p.side)+'<span class="oa-class">'+sizeClass(percentile(a,x.p))+'</span></div><div data-oa-content>'+focusText(o,x.p,x.c,i)+'</div></article>').join('')+'</div>';
   s+='<p class="oa-meta">'+T('分位数按开仓价计算的名义价值比较，不代表交易者的主观意图。历史统计包含当前仓位已披露的部分平仓记录；账户权益采用最近一次同步的 OKX 数据。','Percentiles compare notional values at entry prices and do not indicate the trader’s intent. Historical statistics include disclosed partial closes of current positions; account equity comes from the latest OKX sync.')+'</p>';
  }else s+='<div class="card"><p class="oa-empty">'+lead(o)+'</p></div>';
  return s+'</div>';
 }
 function safe(fn,o){try{return fn(o);}catch(e){console.error('Ouyang activity:',e);return '';}}
 function mount(o){
  const root=document.getElementById('oa-latest');if(!root||!o.activity)return;
  root.onclick=e=>{
   const b=e.target.closest('[data-oa-filter],[data-oa-more]');if(!b)return;
   if(b.hasAttribute('data-oa-filter')){filter=b.dataset.oaFilter;expanded=false;}
   else expanded=!expanded;
   root.querySelectorAll('[data-oa-filter]').forEach(x=>{const on=x.dataset.oaFilter===filter;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});
   document.getElementById('oaList').innerHTML=list(o.activity);
  };
 }
 function live(o){
  if(!o||!o.activity||!document.getElementById('oa-latest'))return;
  const m=metrics(o),v=values(o);
  Object.entries(m).forEach(([key,value])=>{
   const el=document.querySelector('#oa-latest [data-oa="'+key+'"]');
   if(el&&el.textContent!==value)el.textContent=value;
   if(el&&key==='upnl')el.className='v '+CL(v.upnl);
  });
  const l=document.getElementById('oaLead'),html=lead(o);
  if(l&&l.innerHTML!==html)l.innerHTML=html;
  v.items.forEach((x,i)=>{
   const el=document.querySelector('[data-oa-pos="'+i+'"] [data-oa-content]');
   if(el){const content=focusText(o,x.p,x.c,i);if(el.innerHTML!==content)el.innerHTML=content;}
  });
 }
 return {top:o=>safe(top,o),focus:o=>safe(focus,o),mount,live};
};
})();