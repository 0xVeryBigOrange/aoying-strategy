(function(){
'use strict';
const DAY=86400000;
let C=null,VIEW='aoying',O=null,loading=null,timer=null,busy=false,generation=0;
const P={}; // live prices keyed by source:symbol
const S={curve:'30d',curveType:'exchange',period:'since',cmpType:'account',metric:'pnl',asset:'',side:'',contract:'',result:'',sort:'closed',page:0,tl:'BTC'};
const T=(a,b)=>C&&C.lang()==='en'?b:a;
const $=s=>document.querySelector(s);
const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ok=x=>x!==null&&x!==undefined&&x!==''&&isFinite(Number(x));
const F=(x,d=0)=>!ok(x)?'–':Number(x).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d});
const Q=x=>!ok(x)?'–':Number(x).toLocaleString('en-US',{maximumFractionDigits:Math.abs(x)>=100?2:4});
const PX=x=>!ok(x)?'–':Number(x).toLocaleString('en-US',{maximumFractionDigits:Math.abs(x)>=1000?1:Math.abs(x)>=1?2:5});
const M=(x,d=0)=>!ok(x)?'–':(Number(x)<0?'−':Number(x)>0?'+':'')+F(Math.abs(Number(x)),d);
const PC=(x,d=1,signed=false)=>!ok(x)?'–':(signed&&x>0?'+':'')+(x<0?'−':'')+F(Math.abs(x*100),d)+'%';
const CL=x=>!ok(x)?'':x>0?'up':x<0?'dn':'';
const SM=x=>'<span class="'+CL(x)+'">'+M(x)+'</span>';
const K=x=>{if(!ok(x))return '–';const a=Math.abs(x),s=x<0?'−':'';return s+(a>=1e6?(a/1e6).toFixed(2)+'M':a>=1e3?(a/1e3).toFixed(1)+'K':a.toFixed(0))};
const dt=ms=>{if(!ms)return '–';return new Date(Number(ms)+8*3600e3).toISOString().slice(0,16).replace('T',' ')};
const day=ms=>dt(ms).slice(0,10);
const parse=s=>s?Date.parse(String(s).replace(' ','T')+(String(s).length===10?'T00:00:00':'')+'+08:00'):NaN;
const clock=ms=>new Date(ms+8*3600e3).toISOString().slice(11,19);
const side=s=>s==='Long'?T('多','Long'):s==='Short'?T('空','Short'):T('未知','Unknown');
const sideTag=s=>'<span class="mv-side '+(s==='Long'?'up':s==='Short'?'dn':'')+'">'+side(s)+'</span>';
const hold=h=>!ok(h)?'–':h>=48?F(h/24,1)+T(' 天',' d'):F(h,1)+T(' 小时',' h');
const sum=(a,f=x=>x)=>a.reduce((s,x)=>s+(Number(f(x))||0),0);
const median=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y),m=Math.floor(b.length/2);return b.length%2?b[m]:(b[m-1]+b[m])/2};
const norm=a=>({ANTHROPIC:'ANT',SKHY:'SKHYNIX'}[a]||a);
const link=(u,t)=>'<a href="'+E(u)+'" target="_blank" rel="noopener noreferrer">'+E(t)+'</a>';
const kpi=(l,v,s='',id='')=>'<div class="card kpi"><div class="l">'+l+'</div><div class="v"'+(id?' id="'+id+'"':'')+'>'+v+'</div>'+(s?'<div class="s">'+s+'</div>':'')+'</div>';
const sec=(id,title,sub,body)=>'<section id="'+id+'"><h2>'+title+'</h2>'+(sub?'<p class="sub">'+sub+'</p>':'<div style="height:12px"></div>')+body+'</section>';
const tabs=(name,items,cur)=>'<div class="tabs" data-tabs="'+name+'">'+items.map(i=>'<button type="button" data-v="'+E(i[0])+'" class="'+(i[0]===cur?'on':'')+'" aria-pressed="'+(i[0]===cur)+'">'+i[1]+'</button>').join('')+'</div>';
const table=(heads,rows,cls='')=>'<div class="tw"><table class="mv-table '+cls+'"><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>';
const last=a=>a&&a.length?a[a.length-1]:null;

function urlFor(v){
 const u=new URL(location.href);
 if(v==='aoying')u.searchParams.delete('view');else u.searchParams.set('view',v);
 u.searchParams.set('lang',C.lang());u.hash='';
 return u.pathname+u.search;
}
function switcher(ctx,view){
 C=ctx;VIEW=view;
 let el=$('#traderSwitch');
 if(!el){el=document.createElement('div');el.id='traderSwitch';el.className='mv-switch-wrap';const h=document.querySelector('header.topbar');h.insertAdjacentElement('afterend',el);}
 const items=[['aoying',T('熬鹰','Aoying')],['ouyang',T('欧阳拽白','Ouyang')],['compare',T('对比','Compare')]];
 el.innerHTML='<nav class="wrap mv-switch" aria-label="'+T('交易员页面切换','Trader views')+'">'+items.map(i=>'<a href="'+E(urlFor(i[0]))+'" data-view="'+i[0]+'" class="'+(i[0]===view?'on':'')+'"'+(i[0]===view?' aria-current="page"':'')+'>'+i[1]+'</a>').join('')+'</nav>';
 el.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{
   if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();const v=a.dataset.view;if(v===VIEW)return;
   history.pushState(null,'',urlFor(v));C.setView(v);window.scrollTo(0,0);
 }));
}
function stop(){if(timer){clearInterval(timer);timer=null;}generation++;}

function stats(rows){
 const v=rows.map(r=>Number(r.pnl)).filter(isFinite),w=v.filter(x=>x>0),l=v.filter(x=>x<0);
 let c=0,p=0,dd=0;
 rows.slice().sort((a,b)=>a.closed_ms-b.closed_ms).forEach(r=>{c+=Number(r.pnl)||0;p=Math.max(p,c);dd=Math.min(dd,c-p)});
 const aw=w.length?sum(w)/w.length:null,al=l.length?sum(l)/l.length:null;
 const assets={};rows.forEach(r=>assets[r.asset]=(assets[r.asset]||0)+1);
 return {n:rows.length,wins:w.length,win:v.length?w.length/v.length:null,pnl:sum(v),
  payoff:aw!==null&&al!==null?aw/Math.abs(al):null,pf:l.length?sum(w)/Math.abs(sum(l)):null,
  avgHold:rows.length?sum(rows,r=>r.hold_h)/rows.length:null,
  long:rows.filter(r=>r.side==='Long').length,short:rows.filter(r=>r.side==='Short').length,
  lev:median(rows.map(r=>Number(r.lever)).filter(x=>x>0)),dd,
  top:Object.entries(assets).sort((a,b)=>b[1]-a[1]).slice(0,4),
  liq:rows.filter(r=>r.liquidated).length};
}
function ddSeries(pts){let p=0,d=0;pts.forEach(x=>{p=Math.max(p,x.v);d=Math.min(d,x.v-p)});return d;}

function lineChart(el,series,opts={}){
 if(!el)return;
 series=series.filter(s=>s.pts&&s.pts.length);
 if(!series.length){el.innerHTML='<div class="mut mv-empty">'+T('暂无曲线数据','No chart data available')+'</div>';return;}
 const W=Math.max(300,Math.min(1100,Math.round(el.clientWidth||800))),H=W<500?250:320;
 const L=W<500?48:62,R=12,TP=12,B=30;
 let xs=[],ys=[0];
 series.forEach(s=>s.pts.forEach(p=>{xs.push(p.t);ys.push(p.v)}));
 let x0=opts.start||Math.min(...xs),x1=opts.end||Math.max(...xs);
 if(x1<=x0)x1=x0+DAY;
 let y0=Math.min(...ys),y1=Math.max(...ys);if(y1===y0){y1+=1;y0-=1;}
 const pad=(y1-y0)*.06;y0-=pad;y1+=pad;
 const X=t=>L+(t-x0)/(x1-x0)*(W-L-R),Y=v=>TP+(y1-v)/(y1-y0)*(H-TP-B);
 const yf=v=>opts.percent?F(v*100,Math.abs(y1-y0)<.1?1:0)+'%':K(v);
 let g='';
 for(let i=0;i<=4;i++){const v=y0+(y1-y0)*i/4,y=Y(v);g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="#232c40"/><text x="'+(L-6)+'" y="'+(y+4)+'" text-anchor="end">'+yf(v)+'</text>';}
 g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#5d6780" stroke-dasharray="3 3"/>';
 const nt=W<500?3:5;
 for(let i=0;i<nt;i++){const t=x0+(x1-x0)*i/(nt-1);const lab=(x1-x0)>400*DAY?day(t).slice(0,7):day(t).slice(5);g+='<text x="'+X(t)+'" y="'+(H-8)+'" text-anchor="'+(i===0?'start':i===nt-1?'end':'middle')+'">'+lab+'</text>';}
 series.forEach(s=>{
  let d='';
  s.pts.forEach((p,i)=>{if(i===0)d+='M'+X(p.t).toFixed(1)+','+Y(p.v).toFixed(1);else if(s.step)d+='H'+X(p.t).toFixed(1)+'V'+Y(p.v).toFixed(1);else d+='L'+X(p.t).toFixed(1)+','+Y(p.v).toFixed(1);});
  g+='<path d="'+d+'" fill="none" stroke="'+s.color+'" stroke-width="2.2" '+(s.dash?'stroke-dasharray="6 4" ':'')+'stroke-linejoin="round"/>';
 });
 el.innerHTML='<div class="legend">'+series.map(s=>'<span><i class="dot" style="background:'+s.color+'"></i>'+E(s.name)+' <b>'+ (opts.percent?PC(last(s.pts).v,1,true):M(last(s.pts).v))+ '</b></span>').join('')+'</div><div class="mv-plot"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+E(opts.label||T('收益曲线','Performance chart'))+'">'+g+'<line class="mv-cross" x1="0" x2="0" y1="'+TP+'" y2="'+(H-B)+'" stroke="#8a94a8" visibility="hidden"/></svg><div class="mv-tip" hidden></div></div>';
 const svg=el.querySelector('svg'),tip=el.querySelector('.mv-tip'),cross=el.querySelector('.mv-cross');
 const move=e=>{
  const r=svg.getBoundingClientRect(),cx=(e.touches?e.touches[0].clientX:e.clientX);
  const xx=(cx-r.left)/r.width*W,t=x0+(xx-L)/(W-L-R)*(x1-x0);
  if(xx<L||xx>W-R){tip.hidden=true;cross.setAttribute('visibility','hidden');return;}
  cross.setAttribute('x1',xx);cross.setAttribute('x2',xx);cross.setAttribute('visibility','visible');
  tip.innerHTML='<div>'+dt(t)+' (UTC+8)</div>'+series.map(s=>{let p=null;for(const q of s.pts){if(q.t<=t)p=q;else break;}return '<div><i class="dot" style="background:'+s.color+'"></i>'+E(s.name)+': '+(p?(opts.percent?PC(p.v,1,true):M(p.v)+' U'):'–')+'</div>';}).join('');
  tip.hidden=false;
  const left=cx-r.left;tip.style.left=Math.max(0,Math.min(r.width-190,left+10))+'px';
 };
 svg.addEventListener('pointermove',move);
 svg.addEventListener('pointerleave',()=>{tip.hidden=true;cross.setAttribute('visibility','hidden');});
}

function curve(ex,k){return (((O||{})[ex]||{}).curves||{})[k]||{points:[],max_drawdown:null};}
function endPnl(ex,k){const p=last(curve(ex,k).points);return p?p.pnl:null;}
function endRoi(ex,k){const p=last(curve(ex,k).points);return p?p.roi:null;}
function add(a,b){return ok(a)&&ok(b)?Number(a)+Number(b):null;}

function staleNotes(){
 let h='';
 [['okx','OKX'],['binance',T('币安聪明钱','Binance Smart Money')]].forEach(([k,n])=>{
  const d=O[k]||{};
  if(d.stale)h+='<div class="stale">'+n+T(' 数据暂未更新，当前显示上次成功获取的数据',' data could not be refreshed; showing the last successful snapshot')+(d.last_ok_sgt?'（'+E(d.last_ok_sgt)+' UTC+8）':'')+'。</div>';
 });
 return h;
}
function liveBadge(){return '<span class="mv-live" data-live-status>'+T('快照 ','Snapshot ')+E((O.okx||{}).last_ok_sgt||'–')+' (UTC+8)</span>';}

function oPositions(){
 return ((O&&O.okx&&O.okx.open_positions)||[]).map(p=>({...p,who:'ouyang',source:'okx'}));
}
function aPositions(){
 const D=C.D,out=[],ex=D.extras||{},lt=D.latest||{};
 let rows=(ex.open_guess&&ex.open_guess.rows)||[];
 if(!ex.open_guess&&lt.show&&lt.mode==='open')rows=[lt];
 rows.forEach(r=>{
  if(!r.qty_est||!r.avg_entry_est)return;
  const asset=norm(String(r.symbol||'').replace(/USDT$/,''));
  out.push({who:'aoying',source:'binance',inferred:true,asset,symbol:r.symbol,side:String(r.side).toLowerCase().startsWith('s')?'Short':'Long',
   qty:Number(r.qty_est),entry:Number(r.avg_entry_est),price:lt.symbol===r.symbol&&lt.price?Number(lt.price):(Number(r.notional_est)>0?Number(r.notional_est)/Number(r.qty_est):null),
   notional:Number(r.notional_est)||0,contract:'linear',opened_ms:parse(r.first_order_sgt),lever:r.leverage||null});
 });
 ((D.okx||{}).open_positions||[]).forEach(p=>{
  const pos=Number(p.pos)||0;if(!pos)return;
  const inst=p.instId||'',asset=norm(inst.split('-')[0]),inv=inst.split('-')[1]==='USD';
  const price=Number(p.markPx||p.last)||null,entry=Number(p.avgPx)||0;
  const notional=Math.abs(Number(p.notionalUsd)||0);
  out.push({who:'aoying',source:'okx',aoyingOkx:true,inferred:false,asset,symbol:inst.split('-')[0]+'USDT',inst,
   side:p.posSide==='short'?'Short':p.posSide==='long'?'Long':pos>0?'Long':'Short',
   qty:inv?(price?notional/price:0):(price?notional/price:0),entry,price,notional,contract:inv?'inverse':'linear',
   contracts:Math.abs(pos),ct_val:inv&&price?notional/Math.abs(pos):0,lever:Number(p.lever)||null,
   opened_ms:Number(p.cTime)||0,upnl:Number(p.upl)||0,margin_ccy:p.marginCcy});
 });
 return out;
}
function priceKey(p){return p.source+':'+(p.source==='okx'?p.inst:p.symbol);}
function calc(p){
 const live=P[priceKey(p)];
 let price=live?live.price:p.price;
 if(!price)return {price:null,upnl:null,notional:p.notional,ratio:null,live:false};
 const dir=p.side==='Short'?-1:1;
 let upnl,notional;
 if(p.contract==='inverse'){
  const n=p.contracts*p.ct_val;
  upnl=p.entry?dir*n*(1/p.entry-1/price)*price:null;notional=n;
 }else{upnl=dir*p.qty*(price-p.entry);notional=p.qty*price;}
 let ratio=null,margin=p.margin;
 if(upnl!==null&&p.entry&&p.lever>0){
  if(p.contract==='inverse'){
   const initial=p.contracts*p.ct_val/p.entry/p.lever;
   ratio=initial?dir*p.contracts*p.ct_val*(1/p.entry-1/price)/initial:null;
  }else ratio=dir*(price-p.entry)/p.entry*p.lever;
 }else if(p.margin>0&&upnl!==null)ratio=upnl/p.margin;
 if(p.who==='ouyang'&&p.margin_mode==='cross'&&p.price>0&&ok(p.margin)){
  margin=p.margin*price/p.price;
 }
 return {price,upnl,notional,ratio,margin,live:!!live};
}
function posCard(p,i,prefix){
 const c=calc(p),id=prefix+i;
 const tag=p.inferred?T('推断持仓 · 币安带单','Inferred position · Binance copy trading'):p.aoyingOkx?T('OKX 公开实盘','OKX public trading'):T('OKX 公开实盘','OKX public trading');
 return '<div class="card mv-pos" data-pos="'+id+'"><div class="mv-pos-h"><div><b>'+E(p.asset)+'</b> '+sideTag(p.side)+' <span class="mut">'+E(p.contract==='inverse'?T('币本位','Coin-margined'):'USDT')+' '+T('永续','perpetual')+'</span></div><span class="badge '+(p.inferred?'mv-inf':'mv-pub')+'">'+tag+'</span></div>'+
 '<div class="mv-pos-main"><div><span>'+T('持仓数量','Quantity')+'</span><b data-f="qty">'+Q(c.price&&p.contract==='inverse'?c.notional/c.price:p.qty)+' '+E(p.asset)+'</b></div><div><span>'+T('浮动盈亏','Unrealized PnL')+'</span><b data-f="upnl" class="'+CL(c.upnl)+'">'+M(c.upnl)+' U</b></div></div>'+
 '<dl class="mv-dl"><div><dt>'+T('开仓均价','Avg. entry')+'</dt><dd>'+PX(p.entry)+'</dd></div><div><dt>'+T('当前价格','Current price')+'</dt><dd data-f="price">'+PX(c.price)+'</dd></div><div><dt>'+T('名义价值','Notional')+'</dt><dd data-f="notional">'+F(c.notional)+' U</dd></div>'+
 (p.lever?'<div><dt>'+T('杠杆 / 模式','Leverage / mode')+'</dt><dd>'+Q(p.lever)+'x'+(p.margin_mode?' · '+(p.margin_mode==='cross'?T('全仓','Cross'):T('逐仓','Isolated')):'')+'</dd></div>':'')+
 (ok(p.margin)?'<div><dt>'+T('仓位保证金','Position margin')+'</dt><dd data-f="margin">'+F(c.margin)+' U</dd></div>':'')+
 (p.who==='ouyang'?'<div><dt>'+T('收益率（按开仓保证金）','Return on initial margin')+'</dt><dd data-f="ratio" class="'+CL(c.ratio)+'">'+PC(c.ratio,2,true)+'</dd></div>':'')+
 '<div><dt>'+T('开仓时间 (UTC+8)','Opened (UTC+8)')+'</dt><dd>'+dt(p.opened_ms)+'</dd></div></dl></div>';
}
let shown={};
function positionCards(list,prefix){list.forEach((p,i)=>shown[prefix+i]=p);return list.map((p,i)=>posCard(p,i,prefix)).join('');}
function emptyO(){
 const o=O.okx||{};
 if(o.position_status==='flat')return '<div class="card mut">'+T('OKX 公开实盘当前空仓：此前公开的持仓均已有对应平仓记录。','OKX public trading is currently flat: all previously visible positions have corresponding closing records.')+'</div>';
 return '<div class="card mut">'+T('OKX 当前未返回持仓数据，无法确定是空仓还是持仓未公开。','OKX returned no position data; it is unclear whether the account is flat or its positions are not public.')+'</div>';
}

function distribution(title,groups,label){
 const entries=Object.entries(groups||{}),total=sum(entries,e=>e[1].n)||1;
 return '<div class="card"><h3>'+title+'</h3>'+entries.map(([k,v])=>'<div class="mv-bar"><div><span>'+E(label?label(k):k)+'</span><span>'+v.n+T(' 笔',' trades')+' · '+PC(v.n/total,0)+' · '+SM(v.pnl)+' U</span></div><div class="mv-track"><i style="width:'+(v.n/total*100).toFixed(1)+'%"></i></div></div>').join('')+'</div>';
}

const ADV=window.createAdvancedView({T,E,F,M,PC,SM,K,CL,dt,day,sec,table,lineChart,sideTag,hold,
 period:()=>S.period,view:()=>VIEW});
const OD=window.createOuyangDeep?window.createOuyangDeep({T,E,F,M,PC,SM,K,CL,dt,day,sec,table,lineChart,sideTag,hold,link,PX}):null;
const od=(k,o)=>OD&&o&&o.deep?OD.render(k,o):'';
const OA=window.createOuyangActivity?window.createOuyangActivity({T,E,F,M,PC,SM,CL,dt,day,sideTag,hold,link,PX,Q,calc,positions:oPositions}):null;
function renderOuyang(){
 const o=O.okx||{},b=O.binance||{},co=O.combined||{},st=o.stats||{},rows=o.positions||[],ps=oPositions();
 const first=rows.length?rows[rows.length-1].opened_sgt.slice(0,10):'–';
 const up=sum(ps,p=>p.upnl||0);
 const desc=ps.map(p=>side(p.side)+' '+Q(p.qty)+' '+p.asset);
 const descEn=ps.map(p=>(p.side==='Long'?'long ':'short ')+Q(p.qty)+' '+p.asset);
 let headline;
 if(ps.length)headline=T('欧阳拽白当前 OKX 公开实盘持有 '+ps.length+' 笔仓位：'+E(desc.join('、'))+'。','Ouyang currently has '+ps.length+' public OKX positions: '+E(descEn.join(', '))+'.');
 else headline=o.position_status==='flat'?T('欧阳拽白当前 OKX 公开实盘为空仓。','Ouyang currently has no open positions on the public OKX account.'):T('欧阳拽白当前 OKX 持仓状态暂无法确认。','The current status of Ouyang’s OKX positions cannot be confirmed.');
 const c30=add(endPnl('okx','30d'),endPnl('binance','30d')),c90=add(endPnl('okx','90d'),endPnl('binance','90d'));
 let h='<div class="hero mv-hero">'+staleNotes()+'<div class="verdict"><div class="mv-kicker">'+T('最新情况','Latest overview')+' · '+E(O.fetched_sgt||'')+' (UTC+8)</div><h1 class="mv-title">'+headline+'</h1>'+
 '<p class="mut">'+T('OKX 与币安聪明钱公开账户合计 ','Combined value of the public OKX and Binance Smart Money accounts: ')+'<b>'+F(co.total)+' U</b>'+T('；近 30 天两账户收益合计 ',' ; combined 30-day PnL: ')+SM(c30)+' U。'+'</p></div>';
 if(C.lang()==='en')h=h.replace(' ; combined','; combined').replace('U。</p>','U.</p>');
 h+='<div class="grid g4 mv-kpis">'+
 kpi(T('两交易所合计','Combined across exchanges'),F(co.total)+' U',T('OKX 总权益 + 币安合约保证金余额','OKX total equity + Binance futures margin balance'))+
 kpi(T('OKX 总权益','OKX total equity'),F((o.overview||{}).equity)+' U',T('含现货资产及合约权益','Includes spot assets and futures equity'))+
 kpi(T('币安聪明钱保证金余额','Binance Smart Money margin'),F(b.margin_balance)+' U',T('仅币安公开的合约账户','Binance public futures account only'))+
 kpi(T('OKX 当前浮动盈亏','OKX current unrealized PnL'),SM(ps.length||o.position_status==='flat'?up:null)+' U',T('已包含在账户权益中，不重复计入合计','Already included in account equity; not added again'),'mvTotalUp')+
 '</div>';
 h+='<div class="mv-summary">'+table([T('收益口径','PnL basis'),T('近 30 天','30 days'),T('近 90 天','90 days')],
 [
 '<tr><td>OKX</td><td>'+SM(endPnl('okx','30d'))+' <small>'+PC(endRoi('okx','30d'),1,true)+'</small></td><td>'+SM(endPnl('okx','90d'))+' <small>'+PC(endRoi('okx','90d'),1,true)+'</small></td></tr>',
 '<tr><td>'+T('币安聪明钱','Binance Smart Money')+'</td><td>'+SM(endPnl('binance','30d'))+' <small>'+PC(endRoi('binance','30d'),1,true)+'</small></td><td>'+SM(endPnl('binance','90d'))+' <small>'+PC(endRoi('binance','90d'),1,true)+'</small></td></tr>',
 '<tr><td><b>'+T('两账户合计 (U)','Combined (U)')+'</b></td><td><b>'+SM(c30)+'</b></td><td><b>'+SM(c90)+'</b></td></tr>'
 ])+'</div>';
 h+='<p class="scope">'+T('口径：合计金额为两个公开账户各自披露数值之和，USDT 按 1 美元计。OKX 为账户总权益，币安为合约保证金余额，两者范围不同；不代表交易者的全部资产。收益取自各交易所公布的对应周期曲线，两家交易所的周期起点不完全相同；对比页会统一起点。','Basis: the sum of values disclosed by the two public accounts, treating USDT as 1 USD. OKX reports total account equity, while Binance reports futures margin balance; the scopes differ and do not represent all of the trader’s assets. PnL comes from each exchange’s curve for the stated period. The exchanges do not use exactly the same starting times; the comparison page aligns them.')+' '+link(o.url||'https://www.okx.com/zh-hans/orbit/user/872855833611546624','OKX · '+T(o.nickname||'','Ouyang’s public profile'))+' · '+link(b.url||'https://www.binance.com/zh-CN/smart-money/profile/4555301953191358864',T('币安聪明钱','Binance Smart Money'))+' · '+link(O.x||'https://x.com/OuYangZhuaiBai','X @OuYangZhuaiBai')+'</p></div>';

 h+=(OA?OA.top(o):'');
 h+=sec('mv-current',T('当前持仓','Current positions'),T('OKX 公开实盘直接披露的持仓；价格每 30 秒刷新一次。','Positions disclosed directly by the public OKX account; prices refresh every 30 seconds.'),
  '<div class="mv-livebar"><span class="badge mv-pub">'+T('OKX 公开实盘','OKX public trading')+'</span>'+liveBadge()+'</div>'+
  (ps.length?'<div class="grid g2">'+positionCards(ps,'o')+'</div>':emptyO())+
  '<p class="mut mv-small">'+T('价格采用 OKX 标记价格。收益率 = 浮动盈亏 ÷ 按开仓均价和杠杆计算的初始保证金，与 OKX 的收益率口径一致；仓位保证金按当前价格显示。','Prices are OKX mark prices. Return = unrealized PnL ÷ initial margin calculated from the entry price and leverage, consistent with OKX. Position margin is shown at the current price.')+'</p>'+
  '<p class="note">'+T('币安聪明钱的逐笔持仓需要登录后查看，本页仅展示其免登录可获取的保证金余额和收益曲线。','Binance Smart Money position details require signing in; this page shows the margin balance and performance curves available without signing in.')+'</p>'+(OA?OA.focus(o):''));

 h+=od('core',o)+od('profit',o);
 h+=sec('mv-stats',T('OKX 历史平仓统计','OKX closed-trade statistics'),
  T('共 '+rows.length+' 条公开平仓记录，起始于 '+first+'，其中 '+rows.filter(r=>r.close_type==='partClose').length+' 条为部分平仓。每条记录单独计入统计；币本位合约的盈亏、手续费和资金费均按平仓价格换算为美元。',rows.length+' public closing records since '+first+', including '+rows.filter(r=>r.close_type==='partClose').length+' partial closes. Each record is counted separately. Coin-margined PnL, fees and funding are converted to USD at the closing price.'),
  '<div class="grid g4 mv-kpis">'+
  kpi(T('累计已实现盈亏','Cumulative realized PnL'),SM(st.pnl)+' U',T('已扣除手续费和资金费','After fees and funding'))+
  kpi(T('胜率','Win rate'),PC(st.n?st.wins/st.n:null),F(st.wins)+T(' 笔盈利 / ',' winning / ')+F(st.n)+T(' 笔',' trades'))+
  kpi(T('盈亏比','Payoff ratio'),F(st.payoff,2),T('平均盈利 ÷ 平均亏损','Average win ÷ average loss'))+
  kpi(T('平均持仓时长','Average holding time'),hold(st.avg_hold_h),T('中位数 ','Median ')+hold(st.median_hold_h))+
  kpi(T('已实现盈亏最大回撤','Max drawdown, realized PnL'),SM(st.max_drawdown)+' U',T('按平仓记录累计计算','From cumulative closing records'))+
  kpi(T('OKX 账户最大回撤','OKX account max drawdown'),PC((o.overview||{}).max_retreat),T('OKX 公布的账户指标','Account metric reported by OKX'))+
  kpi(T('手续费','Fees'),SM(st.fees)+' U','')+
  kpi(T('资金费','Funding'),SM(st.funding)+' U',T('强平记录 ','Liquidations: ')+F(st.liquidations))+
  '</div>'+(rows.length?'<p class="mut mv-small">'+T('平均盈利 ','Average win ')+SM(sum(rows.filter(r=>r.pnl>0),r=>r.pnl)/(st.wins||1))+T(' U · 平均亏损 ',' U · average loss ')+SM(sum(rows.filter(r=>r.pnl<0),r=>r.pnl)/(st.losses||1))+T(' U · 盈利因子 ',' U · profit factor ')+F(st.profit_factor,2)+T(' · 最大单条盈利 ',' · largest winning record ')+SM(Math.max(...rows.map(r=>r.pnl)))+T(' U · 最大单条亏损 ',' U · largest losing record ')+SM(Math.min(...rows.map(r=>r.pnl)))+T(' U · 杠杆中位数 ',' U · median leverage ')+Q(st.median_lever)+'x</p>':''));

 h+=od('cases',o);
 h+=sec('mv-curves',T('收益曲线与回撤','Performance and drawdowns'),T('交易所曲线包含各时点的浮动盈亏；已实现曲线仅累计 OKX 平仓记录。','Exchange curves include unrealized PnL at each point; the realized curve accumulates OKX closing records only.'),
 '<div class="card">'+tabs('curveType',[['exchange',T('交易所收益曲线','Exchange curves')],['realized',T('OKX 已实现盈亏','OKX realized PnL')]],S.curveType)+
 tabs('curve',[['30d',T('30 天','30 days')],['90d',T('90 天','90 days')],['all',T('全部','All')]],S.curve)+'<div id="mvCurve"></div><div id="mvCurveNote" class="mut mv-small"></div></div>');

 const native=Object.entries(o.native_pnl||{}).map(([k,v])=>'<tr><td>'+E(k)+'</td><td>'+((o.positions||[]).filter(r=>r.margin_ccy===k).length)+'</td><td class="'+CL(v)+'">'+M(v,k==='USDT'?0:4)+' '+E(k)+'</td><td>'+SM(sum(rows.filter(r=>r.margin_ccy===k),r=>r.pnl))+' U</td></tr>');
 h+=od('risk',o);
 h+=sec('mv-dist',T('品种、方向与合约类型','Assets, direction and contract types'),'',
 '<div class="grid g2">'+distribution(T('交易品种','Assets'),o.by_asset)+
 '<div class="mv-stack">'+distribution(T('多空方向','Direction'),o.by_side,side)+distribution(T('合约类型','Contract type'),o.by_contract,k=>k==='inverse'?T('币本位','Coin-margined'):T('U 本位','USDT-margined'))+'</div></div>'+
 '<h3>'+T('按结算币种区分的盈亏','PnL by settlement currency')+'</h3>'+table([T('结算币种','Currency'),T('记录数','Records'),T('原币盈亏','PnL in original currency'),T('折合美元','USD equivalent')],native));

 const assets=(o.assets||[]).slice().sort((a,b)=>(b.percent||0)-(a.percent||0));
 h+=od('contracts',o);
 h+=sec('mv-assets',T('OKX 资产分布','OKX asset allocation'),T('公开账户披露的资产；美元价值按同步时的价格估算。','Assets disclosed by the public account; USD values are estimated at prices at the time of sync.'),
 '<div class="card">'+(assets.length?assets.map(a=>'<div class="mv-bar"><div><span><b>'+E(a.currency)+'</b> <span class="mut">'+Q(a.amount)+'</span></span><span>'+PC(a.percent)+' · '+(ok(a.value_usd)?F(a.value_usd)+' U':'–')+'</span></div><div class="mv-track"><i style="width:'+Math.max(0,Math.min(100,a.percent*100)).toFixed(1)+'%"></i></div></div>').join(''):T('暂无资产数据','No asset data'))+'</div>');

 const opts=(vals,cur,all)=>'<option value="">'+all+'</option>'+vals.map(v=>'<option value="'+E(v[0])+'"'+(v[0]===cur?' selected':'')+'>'+E(v[1])+'</option>').join('');
 const assetsList=[...new Set(rows.map(r=>r.asset))].sort();
 h+=ADV.placeholders('ouyang');
 h+=od('x',o)+od('lessons',o);
 h+=sec('mv-history',T('OKX 历史平仓明细','OKX closing history'),T('时间均为 UTC+8。平仓数量为币数；币本位合约按合约面值换算。已实现盈亏已扣除手续费和资金费，收益率为 OKX 公布值。','All times are UTC+8. Closed quantities are in coins; coin-margined contracts are converted using their contract value. Realized PnL is after fees and funding; returns are as reported by OKX.'),
 '<div class="filters mv-filters"><select id="mvAsset" aria-label="'+T('品种','Asset')+'">'+opts(assetsList.map(a=>[a,a]),S.asset,T('全部品种','All assets'))+'</select>'+
 '<select id="mvSide" aria-label="'+T('方向','Direction')+'">'+opts([['Long',side('Long')],['Short',side('Short')]],S.side,T('全部方向','All directions'))+'</select>'+
 '<select id="mvContract" aria-label="'+T('合约类型','Contract type')+'">'+opts([['linear',T('U 本位','USDT-margined')],['inverse',T('币本位','Coin-margined')]],S.contract,T('全部合约','All contracts'))+'</select>'+
 '<select id="mvResult" aria-label="'+T('盈亏','Result')+'">'+opts([['win',T('盈利','Profitable')],['loss',T('亏损','Losing')]],S.result,T('全部盈亏','All results'))+'</select>'+
 '<select id="mvSort" aria-label="'+T('排序','Sort')+'"><option value="closed">'+T('最近平仓','Latest close')+'</option><option value="gain"'+ (S.sort==='gain'?' selected':'')+'>'+T('盈利从高到低','Highest profit')+'</option><option value="loss"'+(S.sort==='loss'?' selected':'')+'>'+T('亏损从大到小','Largest loss')+'</option></select></div><div id="mvHistory"></div>');
 $('#app').innerHTML=h;
 bindTabs({curveType:drawOCurve,curve:drawOCurve});
 drawOCurve();
 [['mvAsset','asset'],['mvSide','side'],['mvContract','contract'],['mvResult','result'],['mvSort','sort']].forEach(([id,k])=>{
  $('#'+id).value=S[k];$('#'+id).onchange=e=>{S[k]=e.target.value;S.page=0;drawHistory();};
 });
 drawHistory();
 ADV.mount('ouyang');
 if(OD)OD.mount(o);
 if(OA)OA.mount(o);
}

function closedCurve(rows,start,end){
 let c=0;const pts=[{t:start,v:0}];
 rows.filter(r=>r.closed_ms>=start&&r.closed_ms<=end).sort((a,b)=>a.closed_ms-b.closed_ms).forEach(r=>{c+=Number(r.pnl)||0;pts.push({t:r.closed_ms,v:c});});
 pts.push({t:end,v:c});return pts;
}
function drawOCurve(){
 const o=O.okx||{},k=S.curve,now=Date.now();let series=[];
 if(S.curveType==='realized'){
  const rows=o.positions||[];
  const start=k==='all'?(rows.length?Math.min(...rows.map(r=>r.closed_ms)):now-DAY):now-(k==='30d'?30:90)*DAY;
  series=[{name:T('OKX 已实现盈亏','OKX realized PnL'),color:'#3b82f6',pts:closedCurve(rows,start,now),step:true}];
 }else{
  series=[{name:'OKX',color:'#3b82f6',pts:(k==='all'?extendedAll('okx'):curve('okx',k).points).map(p=>({t:p.t,v:p.pnl}))},
   {name:T('币安聪明钱','Binance Smart Money'),color:'#f0b90b',pts:(k==='all'?extendedAll('binance'):curve('binance',k).points).map(p=>({t:p.t,v:p.pnl}))}];
 }
 lineChart($('#mvCurve'),series);
 $('#mvCurveNote').innerHTML=series.filter(s=>s.pts.length).map(s=>E(s.name)+T('：区间内累计盈亏最大回撤 ',' : maximum drawdown of cumulative PnL in this period ')+SM(ddSeries(s.pts))+' U').join(' · ')+
 '<br>'+T('回撤按曲线从前期高点到后续低点的金额计算，不代表账户净值回撤比例。','Drawdown is the largest decline in currency from a previous peak of the curve, not a percentage decline in account equity.');
}
function drawHistory(){
 let rows=((O.okx||{}).positions||[]).filter(r=>(!S.asset||r.asset===S.asset)&&(!S.side||r.side===S.side)&&(!S.contract||r.contract===S.contract)&&(!S.result||(S.result==='win'?r.pnl>0:r.pnl<0)));
 rows=rows.slice().sort((a,b)=>S.sort==='gain'?b.pnl-a.pnl:S.sort==='loss'?a.pnl-b.pnl:b.closed_ms-a.closed_ms);
 const size=25,pages=Math.max(1,Math.ceil(rows.length/size));S.page=Math.min(S.page,pages-1);
 const part=rows.slice(S.page*size,(S.page+1)*size),st=stats(rows);
 const body=part.map(r=>'<tr><td class="nw"><b>'+E(r.asset)+'</b> '+sideTag(r.side)+'<div class="mut mv-small">'+(r.contract==='inverse'?T('币本位','Coin-margined'):T('U 本位','USDT-margined'))+' · '+Q(r.lever)+'x</div></td>'+
 '<td class="nw">'+E(r.opened_sgt)+'<div class="mut">'+E(r.closed_sgt)+'</div></td><td class="nw">'+PX(r.open_px)+'<div class="mut">'+PX(r.close_px)+'</div></td>'+
 '<td class="nw">'+Q(r.qty)+' '+E(r.asset)+'</td><td class="nw">'+hold(r.hold_h)+'</td><td class="nw">'+SM(r.pnl)+(r.contract==='inverse'?'<div class="mut mv-small">'+M(r.pnl_native,4)+' '+E(r.margin_ccy)+'</div>':'')+'</td><td class="nw '+CL(r.roi)+'">'+PC(r.roi,2,true)+'</td>'+
 '<td class="nw">'+(r.liquidated?T('强平','Liquidated'):r.close_type==='partClose'?T('部分平仓','Partial close'):T('全部平仓','Closed'))+'</td></tr>');
 $('#mvHistory').innerHTML='<p class="mut mv-small">'+T('筛选结果：','Filtered: ')+rows.length+T(' 条 · 已实现盈亏 ',' records · realized PnL ')+SM(st.pnl)+T(' U · 胜率 ',' U · win rate ')+PC(st.win)+'</p>'+
 (rows.length?table([T('品种 / 方向','Asset / side'),T('开仓 / 平仓','Opened / closed'),T('开仓价 / 平仓价','Entry / exit'),T('平仓数量','Closed qty'),T('持仓时长','Holding'),T('已实现盈亏 (U)','Realized PnL (U)'),T('收益率','Return'),T('类型','Type')],body):'<div class="card mut">'+T('没有符合条件的记录','No matching records')+'</div>')+
 '<div class="mv-pager"><button type="button" class="chip" id="mvPrev"'+(S.page===0?' disabled':'')+'>'+T('上一页','Previous')+'</button><span>'+(S.page+1)+' / '+pages+'</span><button type="button" class="chip" id="mvNext"'+(S.page>=pages-1?' disabled':'')+'>'+T('下一页','Next')+'</button></div>';
 $('#mvPrev').onclick=()=>{S.page--;drawHistory();};$('#mvNext').onclick=()=>{S.page++;drawHistory();};
}

function period(){
 const end=Date.now();
 const lead=((C.D.summary||{}).lead||{}).start_sgt||'2026-06-03 00:00';
 const start=S.period==='since'?parse(lead.slice(0,10)+' 00:00'):end-(S.period==='30d'?30:90)*DAY;
 return {start,end};
}
function periodLabel(){return S.period==='since'?T('2026-06-03 至今','Since 2026-06-03'):S.period==='30d'?T('近 30 天','Last 30 days'):T('近 90 天','Last 90 days');}
function aTrades(){
 const D=C.D,out=[];
 (D.trades_table||[]).forEach(t=>out.push({asset:norm(t.asset),side:t.side,opened_ms:t.opened_ms||parse(t.opened_sgt),closed_ms:t.closed_ms||parse(t.closed_sgt),pnl:Number(t.pnl_usdt)||0,hold_h:Number(t.hold_hours)||0,lever:Number(t.leverage)||0,exchange:'Binance',liquidated:!!t.liquidated}));
 ((D.okx||{}).positions||[]).forEach(t=>out.push({asset:norm(t.lead_asset||t.asset),side:t.side,opened_ms:t.opened_ms,closed_ms:t.closed_ms,pnl:Number(t.pnl)||0,hold_h:Number(t.hold_h)||0,lever:Number(t.lever)||0,exchange:'OKX',liquidated:!!t.liquidated,native:t.inst&&t.inst.split('-')[1]==='USD'}));
 return out;
}
function valueAt(pts,t){let v=null;for(const p of pts){if(p.t<=t)v=p;else break;}return v;}
function interp(pts,t,field){
 if(!pts||!pts.length)return null;
 if(t<=pts[0].t)return pts[0][field];
 if(t>=pts[pts.length-1].t)return pts[pts.length-1][field];
 let lo=0,hi=pts.length-1;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(pts[mid].t<=t)lo=mid;else hi=mid;}
 const a=pts[lo],b=pts[hi];
 if(a.t===t)return a[field];
 if(!ok(a[field])||!ok(b[field]))return a[field];
 return Number(a[field])+(Number(b[field])-Number(a[field]))*(t-a.t)/(b.t-a.t);
}
function rebase(points,start,end,ex){
 if(!points||!points.length)return {pnl:[],roi:[]};
 const pts=points.slice().sort((a,b)=>a.t-b.t);
 const within=pts.filter(p=>p.t>start&&p.t<=end);
 if(!within.length&&pts[pts.length-1].t<start)return {pnl:[],roi:[]};
 const baseT=Math.max(start,pts[0].t);
 const base={t:baseT,pnl:interp(pts,baseT,'pnl'),roi:interp(pts,baseT,'roi'),balance:interp(pts,baseT,'balance')};
 const pnl=[{t:start,v:0},...within.map(p=>({t:p.t,v:p.pnl-base.pnl}))];
 let roi=[];
 if(ex==='binance'&&S.period==='since'&&ok(base.balance)&&base.balance>0){
  // Binance's all-time ROI uses a much larger historical denominator than the balance in this period.
  roi=[{t:start,v:0},...within.map(p=>({t:p.t,v:(p.pnl-base.pnl)/base.balance}))];
 }else if(ok(base.roi)&&1+base.roi>0){
  roi=[{t:start,v:0},...within.filter(p=>ok(p.roi)).map(p=>({t:p.t,v:(1+p.roi)/(1+base.roi)-1}))];
 }
 return {pnl,roi};
}
function combine(list,start,end){
 list=list.filter(a=>a&&a.length);if(!list.length)return [];
 const times=[...new Set([start,...list.flatMap(a=>a.map(p=>p.t))])].filter(t=>t>=start&&t<=end).sort((a,b)=>a-b);
 return times.map(t=>({t,v:sum(list,a=>interp(a,t,'v')||0)}));
}
function extendedAll(ex){
 const all=curve(ex,'all').points,recent=curve(ex,'90d').points;
 if(!all.length)return recent;
 if(!recent.length)return all;
 const end=last(all);
 const anchor=valueAt(recent,end.t);
 if(!anchor)return all;
 const out=all.slice();
 // Preserve the all-time basis and append only observations newer than its last point.
 recent.filter(p=>p.t>end.t).forEach(p=>{
  let roi=null;
  if(ok(end.roi)&&ok(anchor.roi)&&ok(p.roi)&&1+anchor.roi>0)roi=(1+end.roi)*(1+p.roi)/(1+anchor.roi)-1;
  out.push({t:p.t,pnl:end.pnl+p.pnl-anchor.pnl,roi,balance:p.balance});
 });
 return out;
}
function detailedAll(ex){
 const all=curve(ex,'all').points,recent=curve(ex,'90d').points;
 if(!all.length||!recent.length)return extendedAll(ex);
 // Use daily 90-day observations for the recent part of the long-term curve.
 let anchor=null;
 for(let i=all.length-1;i>=0;i--){
  const q=recent.find(p=>p.t===all[i].t);
  if(q){anchor=[all[i],q];break;}
 }
 if(!anchor)return extendedAll(ex);
 const [a,b]=anchor;
 const out=all.filter(p=>p.t<recent[0].t);
 recent.forEach(p=>{
  let roi=null;
  if(ok(a.roi)&&ok(b.roi)&&ok(p.roi)&&1+b.roi>0)roi=(1+a.roi)*(1+p.roi)/(1+b.roi)-1;
  out.push({t:p.t,pnl:a.pnl+p.pnl-b.pnl,roi,balance:p.balance});
 });
 return out;
}
function periodCurve(ex){
 if(S.period==='since')return detailedAll(ex);
 const pts=curve(ex,S.period).points;
 if(ex==='okx'&&pts.length){
  // OKX's first daily point already contains the change from the preceding midnight.
  return [{t:pts[0].t-DAY,pnl:0,roi:0},...pts];
 }
 return pts;
}
function accountSeries(){
 const {start,end}=period(),D=C.D;
 const bd=((D.equity_curve||{}).binance_daily)||{};
 let ap=[],ar=[];
 const daily=((D.extras||{}).full||{}).daily||[];
 // Preserve Binance's original snapshot timestamps (normally 08:00 UTC+8).
 const times=new Map((bd.pnl_180d||[]).map(d=>[day(Number(d.dateTime)),Number(d.dateTime)]));
 if(daily.length){
  ap=daily.map(d=>({t:times.get(d.d)||parse(d.d+' 08:00'),pnl:Number(d.cum)}));
 }else ap=(bd.pnl_180d||[]).map(d=>({t:Number(d.dateTime),pnl:Number(d.value)}));
 ar=(bd.roi_180d||[]).map(d=>({t:Number(d.dateTime),roi:Number(d.value)/100}));
 const amap=new Map(ap.map(p=>[day(p.t),p]));
 ar.forEach(r=>{const p=amap.get(day(r.t));if(p)p.roi=r.roi;});
 let A;
 if(S.period==='since'){
  A={pnl:ap.map(p=>({t:Math.max(start,p.t),v:p.pnl})),roi:ar.map(p=>({t:Math.max(start,p.t),v:p.roi}))};
  if(A.pnl.length&&A.pnl[0].t>start)A.pnl.unshift({t:start,v:0});
  if(A.roi.length&&A.roi[0].t>start)A.roi.unshift({t:start,v:0});
 }else{
  A=rebase(ap,start,end,'aoying');
 }
 const OO=rebase(periodCurve('okx'),start,end,'okx');
 const OB=rebase(periodCurve('binance'),start,end,'binance');
 return {A,OO,OB,Acomb:A.pnl,Ocomb:combine([OO.pnl,OB.pnl],start,end)};
}

function relation(asset,A,B){
 const a=A.filter(p=>p.asset===asset),b=B.filter(p=>p.asset===asset);
 if(!a.length||!b.length)return 'none';
 const as=new Set(a.map(p=>p.side)),bs=new Set(b.map(p=>p.side));
 if(as.size>1||bs.size>1)return 'mixed';
 return a[0].side===b[0].side?'same':'opposite';
}
function relText(r){return {same:T('同向','Same direction'),opposite:T('反向','Opposite directions'),mixed:T('多空并存','Mixed directions'),none:T('无重叠','No overlap')}[r];}

function renderCompare(){
 const D=C.D,A=aPositions(),B=oPositions(),o=O.okx||{},b=O.binance||{};
 const common=[...new Set([...A.map(p=>p.asset),...B.map(p=>p.asset)])];
 const overlaps=common.filter(a=>relation(a,A,B)!=='none');
 const describe=list=>list.map(p=>T((p.side==='Long'?'多':'空')+' '+Q(p.qty)+' '+p.asset,(p.side==='Long'?'long ':'short ')+Q(p.qty)+' '+p.asset)).join(T('、',', '));
 let headline;
 if(overlaps.length){
  headline=overlaps.map(a=>{
   const aa=A.filter(p=>p.asset===a),bb=B.filter(p=>p.asset===a),r=relation(a,A,B);
   return T(a+'：熬鹰'+E(describe(aa))+(aa.some(p=>p.inferred)?'（推断）':'')+'，欧阳拽白'+E(describe(bb))+'（OKX 公开实盘），两人持仓'+relText(r)+'。',
    E(a)+': Aoying '+E(describe(aa))+(aa.some(p=>p.inferred)?' (inferred)':'')+', Ouyang '+E(describe(bb))+' (OKX public trading) — '+relText(r).toLowerCase()+'.');
  }).join(T('',' '));
 }else headline=T('两位交易者当前公开或推断的持仓中，没有相同品种。','The two traders currently have no overlapping assets among their public or inferred positions.');
 const {start,end}=period();
 const at=aTrades().filter(r=>r.closed_ms>=start&&r.closed_ms<=end),ot=(o.positions||[]).filter(r=>r.closed_ms>=start&&r.closed_ms<=end);
 const as=stats(at),os=stats(ot);
 const ac=accountSeries();
 const endV=pts=>pts&&pts.length?last(pts).v:null;
 const ab=at.filter(r=>r.exchange==='Binance'),ao=at.filter(r=>r.exchange==='OKX');
 const abP=sum(ab,r=>r.pnl),aoP=sum(ao,r=>r.pnl);
 const summaryTable='<div class="mv-summary">'+table(
  [T('口径','Basis'),'<span class="mv-col-a">'+T('熬鹰','Aoying')+'</span>','<span class="mv-col-o">'+T('欧阳拽白','Ouyang')+'</span>'],
  [
   '<tr><th scope="row">'+T('账户曲线收益','Account curve PnL')+'</th><td><b>'+SM(endV(ac.A.pnl))+' U</b><div class="mut mv-small">'+T('币安带单，含浮动盈亏','Binance copy trading, incl. unrealized PnL')+'</div></td><td><b>'+SM(endV(ac.Ocomb))+' U</b><div class="mut mv-small">OKX '+SM(endV(ac.OO.pnl))+' U · '+T('币安 ','Binance ')+SM(endV(ac.OB.pnl))+' U</div></td></tr>',
   '<tr><th scope="row">'+T('已平仓明细','Closed-trade records')+'</th><td><b>'+SM(as.pnl)+' U</b><div class="mut mv-small">'+as.n+T(' 笔 · 胜率 ',' records · win rate ')+PC(as.win)+'<br>'+T('币安 ','Binance ')+SM(abP)+' U · OKX '+SM(aoP)+' U</div></td><td><b>'+SM(os.pnl)+' U</b><div class="mut mv-small">'+os.n+T(' 笔 · 胜率 ',' records · win rate ')+PC(os.win)+'<br>'+T('仅 OKX','OKX only')+'</div></td></tr>'
  ],'mv-profile')+'</div>';
 let explain=T('两种口径不同：账户曲线包含浮动盈亏及账户内其他收益变化；已平仓明细只累计所选期间内可获取的平仓记录。','The two measures differ: account curves include unrealized PnL and other changes in account performance; closed-trade records include only available closing records within the selected period.');
 const fullA=(D.extras||{}).full||{};
 if(S.period==='since'){
  explain+=T(' 熬鹰的币安逐笔明细从 2026-07-31 开始，6 月 3 日至 7 月 30 日的币安账户收益 '+M(fullA.pre_window_pnl)+' U 仅体现在账户曲线中。',' Aoying’s detailed Binance records begin on 2026-07-31; Binance account PnL of '+M(fullA.pre_window_pnl)+' U from June 3 to July 30 appears only in the account curve.');
 }
 explain+=T(' 熬鹰的已平仓明细还包含其 OKX 账户，而账户曲线不含该账户；欧阳拽白的账户曲线包含币安聪明钱，已平仓明细不含该账户。',' Aoying’s closed trades also include Aoying’s OKX account, which is excluded from Aoying’s account curve. Ouyang’s account curve includes Binance Smart Money, which is excluded from Ouyang’s closed trades.');
 let h='<div class="hero mv-hero">'+staleNotes()+'<div class="verdict"><div class="mv-kicker">'+T('核心结论','Key takeaway')+' · '+periodLabel()+'</div><h1 class="mv-title">'+headline+'</h1>'+summaryTable+'<p class="mv-small mv-explain">'+T('账户曲线包含浮动盈亏；已平仓明细只统计可获取的平仓记录，两者覆盖的账户和时间范围不同。','Account curves include unrealized PnL; closed-trade records include only available closings. The accounts and time ranges covered differ.')+'</p><details class="mv-explain-more"><summary>'+T('两种口径的具体差异','Details of the two measures')+'</summary><p class="mv-small mv-explain">'+explain+'</p></details></div></div>';

 h+=sec('mv-c-current',T('当前持仓对照','Current positions compared'),T('熬鹰的币安持仓由公开订单推断；欧阳拽白的 OKX 持仓为交易所公开数据。','Aoying’s Binance positions are inferred from public orders; Ouyang’s OKX positions are disclosed by the exchange.'),
 '<div class="mv-livebar">'+liveBadge()+'</div>'+
 '<div class="mv-pairs"><div class="mv-pair mv-pair-head"><h3 class="mv-col-a">'+T('熬鹰','Aoying')+' <small>'+T('浮动盈亏合计 ','Total unrealized PnL ')+'<span id="mvAUp"></span></small></h3><h3 class="mv-col-o">'+T('欧阳拽白','Ouyang')+' <small>'+T('浮动盈亏合计 ','Total unrealized PnL ')+'<span id="mvOUp"></span></small></h3></div>'+
 (()=>{
  const rank=x=>{const r=relation(x,A,B);return r==='opposite'?0:r==='same'||r==='mixed'?1:2;};
  const order=common.slice().sort((x,y)=>rank(x)-rank(y));
  // Register every card with a stable index before grouping by asset.
  A.forEach((p,i)=>shown['a'+i]=p);B.forEach((p,i)=>shown['b'+i]=p);
  const cell=(list,prefix,asset,who)=>{
   const cards=list.map((p,i)=>p.asset===asset?posCard(p,i,prefix):'').join('');
   return '<div class="mv-stack"><div class="mv-mobile-who '+ (prefix==='a'?'mv-col-a':'mv-col-o')+'">'+who+'</div>'+
    (cards||'<div class="card mut mv-absent">'+T('没有 '+E(asset)+' 的公开或推断持仓','No public or inferred '+E(asset)+' position')+'</div>')+'</div>';
  };
  if(!order.length)return '<div class="mv-pair"><div class="card mut">'+T('当前没有推断出的持仓，也没有公开的 OKX 持仓。','No inferred positions or public OKX positions currently.')+'</div>'+emptyO()+'</div>';
  return order.map(asset=>{
   const r=relation(asset,A,B);
   return '<div class="mv-pair-label"><b>'+E(asset)+'</b> <span class="mut">'+(r==='none'?T('仅一方持有','Held by one trader'):relText(r))+'</span></div><div class="mv-pair">'+
    cell(A,'a',asset,T('熬鹰','Aoying'))+cell(B,'b',asset,T('欧阳拽白','Ouyang'))+'</div>';
  }).join('');
 })()+'</div><p class="mut mv-small">'+T('重合品种排在前面。熬鹰的币安持仓使用币安合约最新价，OKX 持仓使用 OKX 标记价格。欧阳拽白的币安聪明钱逐笔持仓未免登录公开，因此未列入。','Overlapping assets are shown first. Aoying’s Binance positions use Binance futures last prices; OKX positions use OKX mark prices. Ouyang’s Binance Smart Money position details are not available without signing in and are not included.')+'</p>');

 h+=sec('mv-c-curves',T('同周期收益对比','Performance over the same period'),T('所选周期同时作用于顶部结论、收益曲线、策略画像和持仓时间线。','The selected period applies to the summary above, the performance chart, strategy profile and position timeline.'),
 '<div class="card">'+tabs('period',[['since',T('2026-06-03 至今','Since 2026-06-03')],['30d',T('30 天','30 days')],['90d',T('90 天','90 days')]],S.period)+
 '<div class="mv-controls">'+tabs('cmpType',[['account',T('交易所账户曲线','Exchange account curves')],['closed',T('已平仓累计盈亏','Cumulative closed-trade PnL')]],S.cmpType)+
 (S.cmpType==='account'?tabs('metric',[['pnl',T('盈亏金额','PnL amount')],['roi',T('收益率','Return %')]],S.metric):'')+'</div><div id="mvCmpChart"></div><div id="mvCmpNote" class="mut mv-small"></div></div>');

 const span=Math.max(1,(end-start)/DAY);
 const freq=s=>F(s.n/span*7,1);
 const top=s=>s.top.length?s.top.map(x=>E(x[0])+' ('+x[1]+')').join(', '):'–';
 const row=(l,a,b)=>'<tr><th scope="row">'+l+'</th><td>'+a+'</td><td>'+b+'</td></tr>';
 const aLead=(D.summary||{}).lead||{};
 const profileRows=[
 row(T('已平仓记录数','Closing records'),F(as.n),F(os.n)),
 row(T('已实现盈亏','Realized PnL'),SM(as.pnl)+' U',SM(os.pnl)+' U'),
 row(T('胜率','Win rate'),PC(as.win),PC(os.win)),
 row(T('盈亏比','Payoff ratio'),F(as.payoff,2),F(os.payoff,2)),
 row(T('盈利因子','Profit factor'),F(as.pf,2),F(os.pf,2)),
 row(T('平均持仓时长','Average holding time'),hold(as.avgHold),hold(os.avgHold)),
 row(T('交易频率','Trading frequency'),freq(as)+T(' 笔/周',' / week'),freq(os)+T(' 笔/周',' / week')),
 row(T('多 / 空比例','Long / short'),as.n?PC(as.long/as.n,0)+' / '+PC(as.short/as.n,0):'–',os.n?PC(os.long/os.n,0)+' / '+PC(os.short/os.n,0):'–'),
 row(T('主要品种','Main assets'),top(as),top(os)),
 row(T('杠杆中位数','Median leverage'),as.lev?Q(as.lev)+'x':'–',os.lev?Q(os.lev)+'x':'–'),
 row(T('已实现盈亏最大回撤','Max drawdown, realized PnL'),SM(as.dd)+' U',SM(os.dd)+' U'),
 row(T('账户曲线最大回撤','Max drawdown, account curves'),T('币安 ','Binance ')+SM(ddSeries(ac.A.pnl))+' U', 'OKX '+SM(ddSeries(ac.OO.pnl))+' U<br>'+T('币安 ','Binance ')+SM(ddSeries(ac.OB.pnl))+' U'),
 row(T('当前公开账户资金','Current disclosed capital'),
 T('币安保证金 ','Binance margin ')+F(aLead.margin_balance)+' U'+
 (ok(((D.okx||{}).overview||{}).equity)?'<br>'+T('OKX 权益 ','OKX equity ')+F(D.okx.overview.equity)+' U<br><b>'+T('合计 ','Combined ')+F(Number(aLead.margin_balance||0)+Number(D.okx.overview.equity))+' U</b>':''),
 T('两账户合计 ','Combined ')+F((O.combined||{}).total)+' U')
 ];
 h+=sec('mv-c-profile',T('策略画像对比','Strategy profile comparison'),periodLabel()+T('内平仓的记录。盈亏比 = 平均盈利 ÷ 平均亏损；盈利因子 = 总盈利 ÷ 总亏损。交易频率按所选期间的全部天数计算；熬鹰 2026-07-31 之前缺少币安逐笔明细，因此全周期频率偏低。',' — records closed in this period. Payoff ratio = average win ÷ average loss; profit factor = gross profit ÷ gross loss. Frequency uses all days in the selected period; Aoying’s full-period frequency is understated because detailed Binance records before 2026-07-31 are unavailable.'),
 table([T('指标','Metric'),'<span class="mv-col-a">'+T('熬鹰','Aoying')+'</span>','<span class="mv-col-o">'+T('欧阳拽白','Ouyang')+'</span>'],profileRows,'mv-profile'));

 const allA=aTrades(),allO=o.positions||[];
 const counts={};
 [...allA,...allO].forEach(r=>{if(r.closed_ms>=start)counts[r.asset]=(counts[r.asset]||0)+1;});
 [...A,...B].forEach(p=>counts[p.asset]=(counts[p.asset]||0)+1);
 const assets=[...new Set(['BTC','ETH',...Object.keys(counts).sort((a,b)=>counts[b]-counts[a])])];
 if(!assets.includes(S.tl))S.tl='BTC';
 h+=sec('mv-c-time',T('同品种持仓时间线','Position timeline by asset'),T('绿色为多单，红色为空单；斜线表示推断持仓。','Green bars are long positions; red bars are short positions. Hatched bars are inferred positions.'),
 '<div class="card"><div class="filters"><select id="mvTL" aria-label="'+T('品种','Asset')+'">'+assets.map(a=>'<option value="'+E(a)+'"'+(a===S.tl?' selected':'')+'>'+E(a)+'</option>').join('')+'</select></div><div id="mvTimeline"></div></div>');
 
 h+=ADV.placeholders('compare');
 h+=sec('mv-c-scope',T('数据口径说明','Data coverage'),'',
 '<div class="grid g2"><div class="card"><h3 class="mv-col-a">'+T('熬鹰','Aoying')+'</h3><p>'+T('币安带单账户自 2026-06-03 起，另含 OKX 公开账户。币安逐笔平仓明细从 2026-07-31 起可用；更早时间仅有账户收益曲线。当前币安持仓为推断。','Binance copy-trading account since 2026-06-03, plus a public OKX account. Detailed Binance closed trades are available from 2026-07-31; earlier performance is available only as an account curve. Current Binance positions are inferred.')+'</p></div>'+
 '<div class="card"><h3 class="mv-col-o">'+T('欧阳拽白','Ouyang')+'</h3><p>'+T('OKX 公开实盘逐笔平仓记录自 '+E((o.positions||[]).length?o.positions[o.positions.length-1].opened_sgt.slice(0,10):'2024-09')+' 起；币安聪明钱仅含保证金余额和收益曲线，不含逐笔交易。币本位盈亏按平仓价折算为美元。','Detailed OKX public closing records since '+E((o.positions||[]).length?o.positions[o.positions.length-1].opened_sgt.slice(0,10):'2024-09')+'. Binance Smart Money contributes margin balance and performance curves only, without individual trades. Coin-margined PnL is converted to USD at closing prices.')+'</p></div></div>'+
 '<p class="note">'+T('两位交易者的资金规模和公开范围不同，盈亏金额不能直接等同于策略收益率。本页仅整理公开数据，不构成投资建议。','The traders differ in capital size and disclosure coverage; PnL amounts alone are not equivalent to strategy returns. This page summarizes public data and is not investment advice.')+'</p>');
 $('#app').innerHTML=h;
 bindTabs({period:()=>render(),cmpType:()=>render(),metric:()=>render()});
 $('#mvTL').onchange=e=>{S.tl=e.target.value;drawTimeline();};
 drawCompare();drawTimeline();
 ADV.mount('compare');
}

function drawCompare(){
 const {start,end}=period();let series=[],note='';
 if(S.cmpType==='closed'){
  const A=aTrades(),B=(O.okx||{}).positions||[];
  series=[{name:T('熬鹰 · 币安 + OKX','Aoying · Binance + OKX'),color:'#f0b90b',pts:closedCurve(A,start,end),step:true},
   {name:T('欧阳拽白 · OKX','Ouyang · OKX'),color:'#3b82f6',pts:closedCurve(B,start,end),step:true}];
  note=T('仅统计所选期间内平仓的记录，不含浮动盈亏。熬鹰合并币安带单与 OKX；欧阳拽白仅含 OKX。熬鹰币安逐笔明细从 2026-07-31 开始。','Only records closed during the selected period, excluding unrealized PnL. Aoying combines Binance copy trading and OKX; Ouyang includes OKX only. Aoying’s detailed Binance trades begin on 2026-07-31.');
  lineChart($('#mvCmpChart'),series,{start,end});
 }else{
  const a=accountSeries();
  if(S.metric==='roi'){
   series=[{name:T('熬鹰 · 币安带单','Aoying · Binance copy trading'),color:'#f0b90b',pts:a.A.roi},
    {name:T('欧阳拽白 · OKX','Ouyang · OKX'),color:'#3b82f6',pts:a.OO.roi},
    {name:T('欧阳拽白 · 币安聪明钱','Ouyang · Binance Smart Money'),color:'#a78bfa',pts:a.OB.roi}];
   note=T('各账户分别展示收益率，均从所选期间的共同起点重新计算，为近似值。欧阳拽白自 2026-06-03 起的币安收益率，以起点附近的币安保证金余额为基数。熬鹰起始本金较小且此后有多次出入金，其全周期收益率因此失真，比较时建议参考盈亏金额。','Returns are shown separately for each account and rebased to the same start of the selected period; values are approximate. Ouyang’s Binance return since 2026-06-03 uses the Binance margin balance near the start as its base. Aoying started with a small amount of capital and made several transfers, which distorts the full-period return; PnL amounts are more informative for comparison.');
   lineChart($('#mvCmpChart'),series,{start,end,percent:true});
  }else{
   series=[{name:T('熬鹰 · 币安带单','Aoying · Binance copy trading'),color:'#f0b90b',pts:a.A.pnl},
    {name:T('欧阳拽白 · 两账户合计','Ouyang · both accounts'),color:'#3b82f6',pts:a.Ocomb},
    {name:T('欧阳拽白 · OKX','Ouyang · OKX'),color:'#60a5fa',pts:a.OO.pnl,dash:true},
    {name:T('欧阳拽白 · 币安聪明钱','Ouyang · Binance Smart Money'),color:'#a78bfa',pts:a.OB.pnl,dash:true}];
   note=T('交易所账户曲线包含浮动盈亏。各交易所公布的周期起点不同，本图统一从 '+dt(start)+' (UTC+8) 起归零；起点位于两个采样点之间时按线性插值估算。因此这里的 30 天、90 天数值可能与欧阳拽白页面上交易所直接公布的周期数值略有不同。熬鹰此处仅含币安带单账户。','Exchange account curves include unrealized PnL. Exchanges use different starting points for their reported periods; this chart resets every series to zero at '+dt(start)+' (UTC+8), using linear interpolation when the start falls between observations. The 30-day and 90-day values may therefore differ from the exchange-reported periods on Ouyang’s page. Aoying’s line here covers Binance copy trading only.');
   lineChart($('#mvCmpChart'),series,{start,end});
  }
 }
 $('#mvCmpNote').textContent=note;
}

function drawTimeline(){
 const {start,end}=period(),asset=S.tl;
 const clip=r=>({...r,s:Math.max(start,r.opened_ms),e:Math.min(end,r.closed_ms||end)});
 const A=aTrades().filter(r=>r.asset===asset).map(clip);
 const B=((O.okx||{}).positions||[]).filter(r=>r.asset===asset).map(clip);
 aPositions().filter(p=>p.asset===asset).forEach(p=>A.push({...p,s:Math.max(start,p.opened_ms||start),e:end,open:true}));
 oPositions().filter(p=>p.asset===asset).forEach(p=>B.push({...p,s:Math.max(start,p.opened_ms||start),e:end,open:true}));
 const valid=r=>r.e>=start&&r.s<=end&&r.e>=r.s&&(r.closed_ms?r.closed_ms>=start:true);
 const aa=A.filter(valid),bb=B.filter(valid);
 const intervals={same:[],opp:[]};
 aa.forEach(a=>bb.forEach(b=>{const x=Math.max(a.s,b.s),y=Math.min(a.e,b.e);if(y>x)intervals[a.side===b.side?'same':'opp'].push([x,y]);}));
 const union=list=>{let total=0,endAt=-Infinity;list.sort((a,b)=>a[0]-b[0]).forEach(([x,y])=>{if(y>endAt){total+=y-Math.max(x,endAt);endAt=y;}});return total;};
 const same=union(intervals.same),opp=union(intervals.opp);
 const X=t=>((t-start)/(end-start)*100).toFixed(3);
 const lane=(name,rows)=>'<div class="mv-lane"><div class="mv-lane-name">'+name+'</div><div class="mv-lane-track">'+(rows.length?rows.map(r=>{
  const title=name+' · '+asset+' · '+side(r.side)+(r.inferred?T('（推断）',' (inferred)'):'')+' · '+dt(r.opened_ms)+' → '+(r.open?T('当前','now'):dt(r.closed_ms))+(r.open?'':' · '+M(r.pnl)+' U');
  return '<span tabindex="0" class="mv-seg '+(r.side==='Long'?'long':'short')+(r.inferred?' inferred':'')+'" style="left:'+X(r.s)+'%;width:'+Math.max(.35,(r.e-r.s)/(end-start)*100).toFixed(3)+'%" title="'+E(title)+'" aria-label="'+E(title)+'"></span>';
 }).join(''):'<span class="mv-none">'+T('无记录','No records')+'</span>')+'</div></div>';
 const recent=[...aa.map(r=>({...r,who:T('熬鹰','Aoying')})),...bb.map(r=>({...r,who:T('欧阳拽白','Ouyang')}))].sort((a,b)=>b.s-a.s).slice(0,12);
 $('#mvTimeline').innerHTML=lane(T('熬鹰','Aoying'),aa)+lane(T('欧阳拽白','Ouyang'),bb)+
 '<div class="mv-axis"><span>'+day(start)+'</span><span>'+day((start+end)/2)+'</span><span>'+day(end)+'</span></div>'+
 '<div class="legend"><span><i class="dot" style="background:#16c784"></i>'+T('多','Long')+'</span><span><i class="dot" style="background:#ea3943"></i>'+T('空','Short')+'</span><span>'+T('斜线：推断持仓','Hatched: inferred position')+'</span></div>'+
 '<p class="mut mv-small">'+T('重叠时长：同向 ','Overlapping time: same direction ')+hold(same/3600e3)+T('，反向 ',', opposite directions ')+hold(opp/3600e3)+'。</p>'+
 (recent.length?'<details><summary>'+T('最近 '+recent.length+' 条持仓记录','Latest '+recent.length+' position records')+'</summary>'+table([T('交易者','Trader'),T('方向','Direction'),T('开仓','Opened'),T('平仓','Closed'),T('已实现盈亏 (U)','Realized PnL (U)')],recent.map(r=>'<tr><td class="nw">'+r.who+'</td><td class="nw">'+sideTag(r.side)+(r.inferred?' <span class="unv">'+T('推断','Inferred')+'</span>':'')+'</td><td class="nw">'+dt(r.opened_ms)+'</td><td class="nw">'+(r.open?T('持仓中','Open'):dt(r.closed_ms))+'</td><td>'+(r.open?'–':SM(r.pnl))+'</td></tr>'))+'</details>':'');
 if(C.lang()==='en'){const p=$('#mvTimeline p');p.textContent=p.textContent.replace(/。$/,' .').replace(' .','.');}
}

function bindTabs(handlers){
 document.querySelectorAll('#app [data-tabs]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{
  const k=g.dataset.tabs;S[k]=b.dataset.v;
  g.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b));});
  handlers[k]();
 }));
}

async function getJSON(url){
 const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);
 try{const r=await fetch(url,{signal:ctl.signal,cache:'no-store'});if(!r.ok)throw new Error(String(r.status));return await r.json();}
 finally{clearTimeout(to);}
}
async function binancePrice(sym){
 for(const base of ['https://fapi.binance.com','https://www.binance.com']){
  try{const d=await getJSON(base+'/fapi/v1/ticker/price?symbol='+encodeURIComponent(sym));const v=parseFloat(d.price);if(v>0)return v;}catch(e){}
 }
 return null;
}
async function okxPrice(inst){
 try{const d=await getJSON('https://www.okx.com/api/v5/public/mark-price?instType=SWAP&instId='+encodeURIComponent(inst));const v=parseFloat(d&&d.data&&d.data[0]&&d.data[0].markPx);return v>0?v:null;}catch(e){return null;}
}
function applyLive(){
 if(VIEW==='aoying'||!O)return;
 if(VIEW==='ouyang'&&OA)OA.live(O.okx||{});
 Object.entries(shown).forEach(([id,p])=>{
  const el=document.querySelector('[data-pos="'+id+'"]');if(!el)return;
  const c=calc(p),set=(f,v)=>{const x=el.querySelector('[data-f="'+f+'"]');if(x)x.textContent=v;return x;};
  set('price',PX(c.price));set('notional',F(c.notional)+' U');
  if(ok(c.margin))set('margin',F(c.margin)+' U');
  if(p.contract==='inverse'&&c.price)set('qty',Q(c.notional/c.price)+' '+p.asset);
  const u=set('upnl',M(c.upnl)+' U');if(u)u.className=CL(c.upnl);
  const r=set('ratio',PC(c.ratio,2,true));if(r)r.className=CL(c.ratio);
 });
 const total=prefix=>sum(Object.entries(shown).filter(([id])=>id[0]===prefix),([,p])=>calc(p).upnl||0);
 const o=oPositions(),a=aPositions();
 const ot=$('#mvTotalUp');if(ot)ot.innerHTML=SM(o.length||(O.okx||{}).position_status==='flat'?total('o'):null)+' U';
 if($('#mvAUp'))$('#mvAUp').innerHTML=SM(a.length?total('a'):0)+' U';
 if($('#mvOUp'))$('#mvOUp').innerHTML=SM(o.length?total('b'):0)+' U';
 const entries=Object.values(shown),live=entries.filter(p=>P[priceKey(p)]);
 document.querySelectorAll('[data-live-status]').forEach(el=>{
  if(live.length){
   const t=Math.min(...live.map(p=>P[priceKey(p)].ms));
   el.className='mv-live on';
   el.innerHTML='<i></i>'+T('实时 ','Live ')+clock(t)+' (UTC+8)'+(live.length<entries.length?T(' · 部分为快照',' · some prices from snapshot'):'');
  }else{
   el.className='mv-live';el.textContent=T('快照 ','Snapshot ')+(O.fetched_sgt||'–')+' (UTC+8)';
  }
 });
}
async function refresh(){
 if(VIEW==='aoying'||!O||busy||document.visibilityState!=='visible')return;
 busy=true;const gen=generation;
 try{
  const unique=new Map(Object.values(shown).map(p=>[priceKey(p),p]));
  await Promise.all([...unique.entries()].map(async([key,p])=>{
   const v=p.source==='okx'?await okxPrice(p.inst):await binancePrice(p.symbol);
   if(v>0)P[key]={price:v,ms:Date.now()};else delete P[key];
  }));
  if(gen===generation)applyLive();
 }catch(e){}finally{busy=false;if(gen!==generation&&VIEW!=='aoying'&&O)setTimeout(refresh,0);}
}
function bindScroll(){
 const links=[...document.querySelectorAll('#nav a')];
 window.onscroll=()=>{
  const top=$('#toTop');if(top)top.hidden=scrollY<900;
  let idx=0;links.forEach((a,j)=>{const s=document.querySelector(a.getAttribute('href'));if(s&&s.getBoundingClientRect().top<140)idx=j;});
  links.forEach((a,j)=>a.classList.toggle('on',j===idx));
 };
 window.onscroll();
}
function render(){
 if(!C||VIEW==='aoying')return;
 shown={};
 const en=C.lang()==='en';
 const title=VIEW==='ouyang'?T('欧阳拽白 · 策略分析','Ouyang · Strategy Analysis'):T('熬鹰 vs 欧阳拽白 · 策略对比','Aoying vs Ouyang · Strategy Comparison');
 document.title=title;
 $('#brandTitle').textContent=VIEW==='ouyang'?T('欧阳拽白 · 策略分析','Ouyang · Strategy Analysis'):T('熬鹰 vs 欧阳拽白','Aoying vs Ouyang');
 const nav=VIEW==='ouyang'?
  [['oa-latest',T('最新动态','Latest')],['mv-current',T('当前持仓','Positions')],['od-core',T('核心策略','Core strategy')],['od-profit',T('盈利结构','Profit structure')],['mv-stats',T('平仓统计','Statistics')],['od-cases',T('战役复盘','Key trades')],['mv-curves',T('收益曲线','Performance')],['od-risk',T('风控与回撤','Risk & drawdowns')],['mv-dist',T('交易分布','Distribution')],['od-contracts',T('币本位与成本','Contracts & costs')],['mv-assets',T('资产分布','Assets')],...ADV.nav('ouyang'),['od-x',T('X 言论对照','X posts')],['od-lessons',T('复盘要点','Takeaways')],['mv-history',T('历史平仓','History')]]:
  [['mv-c-current',T('当前持仓','Positions')],['mv-c-curves',T('收益对比','Performance')],['mv-c-profile',T('策略画像','Strategy')],['mv-c-time',T('持仓时间线','Timeline')],...ADV.nav('compare'),['mv-c-scope',T('数据口径','Data coverage')]];
 $('#nav').innerHTML=nav.map(n=>'<a href="#'+n[0]+'">'+n[1]+'</a>').join('');
 if(!O){
  $('#app').innerHTML='<div class="loading">'+T('正在加载…','Loading…')+'</div>';
  if(!loading)loading=fetch('data/ouyang.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(String(r.status));return r.json();});
  loading.then(d=>{O=d;if(VIEW!=='aoying'){render();startLive();}}).catch((err)=>{
   console.error(err);
   loading=null;if(VIEW!=='aoying')$('#app').innerHTML='<div class="loading">'+T('欧阳拽白的数据暂时无法加载。','Ouyang’s data is temporarily unavailable.')+'</div>';
  });
  return;
 }
 const u=$('#hupd');if(u)u.textContent=T('更新 ','Updated ')+(O.fetched_sgt||'').slice(5,16)+' SGT';
 if(VIEW==='ouyang')renderOuyang();else renderCompare();
 $('#footer').innerHTML='<div>'+T('由 大橙子 制作','Made by 大橙子')+' · '+link('https://x.com/0xVeryBigOrange','@0xVeryBigOrange')+' · '+link('https://github.com/0xVeryBigOrange/aoying-strategy','GitHub')+'</div><div style="margin-top:6px">'+T('数据来自 OKX 与币安的公开页面及公开接口，每小时自动更新。仅供研究，不构成投资建议，与交易者本人及交易所无关。','Data from public OKX and Binance pages and endpoints, refreshed hourly. For research only; not investment advice. Not affiliated with the traders or the exchanges.')+'</div>';
 bindScroll();applyLive();
}
function startLive(){
 if(timer)clearInterval(timer);
 refresh();timer=setInterval(refresh,30000);
}
function mount(ctx,view){
 switcher(ctx,view);stop();
 if(view==='aoying')return false;
 render();if(O)startLive();
 return true;
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&VIEW!=='aoying')refresh();});
let rt=null;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(!O||VIEW==='aoying')return;if(VIEW==='ouyang'){drawOCurve();if(OD)OD.mount(O.okx||{});}else drawCompare();},200);});
window.MultiView={mount,stop};
})();
