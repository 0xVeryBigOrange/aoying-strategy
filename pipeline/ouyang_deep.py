#!/usr/bin/env python3
"""Dynamic statistics and curated public-post evidence for Ouyang's strategy analysis."""
import os, json, statistics, collections, datetime as D

SD=os.environ.get('AOYING_DATA','/workspace/aoying/site-data')
R=os.environ.get('AOYING_REPO','/workspace/aoying/site-repo')
DAY=86400000
TZ=D.timezone(D.timedelta(hours=8))

# Curated excerpts from the trader's own public posts. IDs refer to ouyang_x_posts.json.
SELECTED=[
 ('trend','2135369912319447251','交易本身是一场长期的马拉松，活下来是唯一宗旨，跟随大趋势是主要盈利手段。',
  'Trading itself is a long marathon: survival is the only principle, and following major trends is the main way to profit.'),
 ('trend2','1975854549819965550','在忍受一段盈利平庸的漫长时期之后，巨额的利润会以短平快的节奏突然爆发涌现。',
  'After enduring a long period of mediocre profits, huge profits can suddenly emerge in a short, rapid burst.'),
 ('stop','2128892494532460770','如果你做多，但你预判到了有可能会下跌，理性的你就一定会设置止损。',
  'If you are long but anticipate a possible decline, rationally you will set a stop-loss.'),
 ('position','2078448582647279853','仓位管理的核心： 让你始终能呆在牌桌上。',
  'The core of position management is to ensure that you can always stay at the table.'),
 ('leverage','2045897503506325548','2倍杠杆为最佳杠杆的原因',
  'Why 2x leverage is the optimal leverage'),
 ('mind','1947120329618510181','亏的时候还是要保持良好心态，做好风控，留好弹药，等待趋势到来。',
  'When losing, maintain a good mindset, manage risk, preserve capital, and wait for a trend.'),
 ('direction','1999311382865674389','所以在一段时间内，保持单方向的思维，叠加理性的止损已属成功，不妄谈多空双飞。',
  'Maintaining one directional view over a period, together with rational stop-losses, is already a success; do not assume you can profit in both directions.'),
 ('funding','2080899923126743525','我这八年的多单资金费居然是正的，我也很惊讶',
  'My funding fees on long positions over these eight years have actually been positive, which surprises me too.'),
 ('payoff','1952924822155214891','盈亏比太小，不值得做',
  'The reward-to-risk ratio is too small; it is not worth trading.'),
]

def load(p,default=None):
 try:
  with open(p) as f:return json.load(f)
 except FileNotFoundError:return default

def val(x):
 try:
  v=float(x)
  return v if v==v and abs(v)!=float('inf') else 0.0
 except (TypeError,ValueError):return 0.0

def total(rows,k='pnl'):return sum(val(r.get(k)) for r in rows)
def div(a,b):return a/b if b else None
def avg(a):return statistics.mean(a) if a else None
def med(a):return statistics.median(a) if a else None
def size(r):
 v=r.get('closed_notional')
 return abs(val(r.get('notional') if v is None else v))

def stats(rows):
 w=[r for r in rows if val(r.get('pnl'))>0];l=[r for r in rows if val(r.get('pnl'))<0]
 aw=avg([r['pnl'] for r in w]);al=avg([r['pnl'] for r in l])
 return dict(n=len(rows),wins=len(w),losses=len(l),win=div(len(w),len(rows)),
  pnl=total(rows),gross=total(rows,'price_pnl'),fee=total(rows,'fee'),funding=total(rows,'funding'),
  gross_win=total(w),gross_loss=total(l),avg_win=aw,avg_loss=al,
  payoff=div(aw,-al) if aw is not None and al else None,
  pf=div(total(w),-total(l)),median_hold=med([r['hold_h'] for r in rows]),
  avg_hold=avg([r['hold_h'] for r in rows]),median_size=med([size(r) for r in rows]),
  size=sum(size(r) for r in rows))

def side_stats(rows):
 return dict(**stats(rows),
  median_roi=med([r['roi'] for r in rows if r.get('roi') is not None]),
  median_move=med([(-1 if r['side']=='Short' else 1)*(r['close_px']/r['open_px']-1)
                   for r in rows if r.get('open_px') and r.get('close_px')]))

def trade(r):
 keys=['id','inst','asset','side','contract','margin_ccy','lever','opened_ms','closed_ms','open_px','close_px',
       'hold_h','pnl','price_pnl','fee','funding','roi','pnl_native','close_type']
 d={k:r.get(k) for k in keys}
 d['size']=size(r)
 d['move']=(-1 if r['side']=='Short' else 1)*(r['close_px']/r['open_px']-1) if r.get('open_px') and r.get('close_px') else None
 return d

def grouped(rows,fn):
 g=collections.defaultdict(list)
 for r in rows:g[str(fn(r))].append(r)
 return g

def streaks(rows,kind):
 runs=[];cur=[]
 def hit(r):return r['pnl']>0 if kind=='win' else r['pnl']<0
 for r in rows:
  if hit(r):cur.append(r)
  else:
   if cur:runs.append(cur)
   cur=[]
 if cur:runs.append(cur)
 dist=collections.Counter(len(x) for x in runs)
 m=max(runs,key=len) if runs else []
 worst=min(runs,key=lambda x:total(x)) if runs else []
 def pack(x):
  return dict(n=len(x),pnl=total(x),start=x[0]['closed_ms'],end=x[-1]['closed_ms']) if x else None
 return dict(runs=len(runs),distribution={str(k):v for k,v in sorted(dist.items())},
             longest=pack(m),worst=pack(worst) if kind=='loss' else None,
             long_runs=sum(len(x)>=5 for x in runs))

def drawdown(points,field='pnl',account=False):
 pts=[p for p in points if p.get(field) is not None]
 if not pts:return None
 peak=pts[0][field] if account else 0.0
 peak_t=pts[0]['t'] if account else None
 best=None
 for p in pts:
  v=p[field]
  if v>=peak:
   peak=v;peak_t=p['t']
  dd=v-peak
  if dd<0 and (best is None or dd<best['dd']):
   best=dict(dd=dd,peak=peak,peak_t=peak_t,trough=v,trough_t=p['t'])
 if not best:return dict(dd=0,peak=peak,peak_t=pts[0]['t'],trough=peak,trough_t=pts[0]['t'],recover_t=None)
 rec=next((p['t'] for p in pts if p['t']>best['trough_t'] and p[field]>=best['peak']),None)
 best['recover_t']=rec
 end=rec or pts[-1]['t']
 start=best['peak_t'] or pts[0]['t']
 best['decline_days']=(best['trough_t']-start)/DAY
 best['recovery_days']=(rec-best['trough_t'])/DAY if rec else None
 best['under_days']=(end-start)/DAY
 best['latest']=pts[-1][field];best['latest_t']=pts[-1]['t']
 best['rebound']=pts[-1][field]-best['trough']
 best['recovered_share']=div(pts[-1][field]-best['trough'],-best['dd'])
 return best

def curve_summary(c):
 pts=(c or {}).get('points') or []
 if not pts:return None
 return dict(start=pts[0]['t'],end=pts[-1]['t'],pnl=pts[-1]['pnl'],roi=pts[-1].get('roi'),
             drawdown=drawdown(pts,account=True))

def build(d):
 o=d.get('okx') or {};b=d.get('binance') or {}
 rows=sorted([r for r in o.get('positions') or [] if r.get('pnl') is not None and r.get('closed_ms')],key=lambda r:r['closed_ms'])
 if not rows:raise ValueError('no Ouyang closed records')
 w=[r for r in rows if r['pnl']>0];l=[r for r in rows if r['pnl']<0]
 sw=sorted(w,key=lambda r:-r['pnl']);sl=sorted(l,key=lambda r:r['pnl'])
 gw=total(w);net=total(rows)
 concentration=[]
 for k in [1,3,5,10,20]:
  top=sw[:k];v=total(top)
  concentration.append(dict(k=len(top),pnl=v,share=div(v,gw),remaining=net-v))

 contracts={}
 for c in ['linear','inverse']:
  g=[r for r in rows if r['contract']==c]
  contracts[c]=dict(**stats(g),long=stats([r for r in g if r['side']=='Long']),
   short=stats([r for r in g if r['side']=='Short']),
   win_hold=side_stats([r for r in g if r['pnl']>0]),loss_hold=side_stats([r for r in g if r['pnl']<0]),
   first=min((r['opened_ms'] for r in g),default=None),last=max((r['opened_ms'] for r in g),default=None))
 years=[]
 for y in sorted(set(r['closed_sgt'][:4] for r in rows)):
  g=[r for r in rows if r['closed_sgt'].startswith(y)]
  years.append(dict(year=y,linear=stats([r for r in g if r['contract']=='linear']),
                    inverse=stats([r for r in g if r['contract']=='inverse']),total=stats(g)))
 inv=[r for r in rows if r['contract']=='inverse']
 inv_assets=[dict(asset=k,**stats(v)) for k,v in grouped(inv,lambda r:r['asset']).items()]
 inv_assets.sort(key=lambda x:x['pnl'])
 native=[dict(ccy=k,pnl=total(v,'pnl_native'),usd=total(v)) for k,v in grouped(inv,lambda r:r['margin_ccy']).items()]
 native.sort(key=lambda x:x['usd'])
 byopen=sorted(rows,key=lambda r:r['opened_ms'])
 switches=sum(x['contract']!=y['contract'] for x,y in zip(byopen,byopen[1:]))
 overlap=sum(any(y['contract']=='linear' and max(x['opened_ms'],y['opened_ms'])<min(x['closed_ms'],y['closed_ms']) for y in rows) for x in inv)
 entry_value=sum(val(r.get('pnl_native'))*val(r.get('open_px')) for r in inv)

 holds=[]
 for key,lo,hi in [('h6',0,6),('h24',6,24),('d3',24,72),('d7',72,168),('d7p',168,float('inf'))]:
  holds.append(dict(key=key,**stats([r for r in rows if lo<=r['hold_h']<hi])))
 levs=[dict(lever=float(k),**stats(v)) for k,v in grouped(rows,lambda r:val(r.get('lever'))).items()]
 levs.sort(key=lambda x:-x['n'])
 assets=[dict(asset=k,**stats(v)) for k,v in grouped(rows,lambda r:r['asset']).items()]
 assets.sort(key=lambda x:-x['pnl'])
 sized=sorted(rows,key=size)
 quarters=[]
 for i in range(4):
  g=sized[i*len(sized)//4:(i+1)*len(sized)//4]
  if g:quarters.append(dict(q=i+1,low=size(g[0]),high=size(g[-1]),**stats(g)))
 months=grouped(rows,lambda r:r['closed_sgt'][:7])
 monthly=[dict(month=k,n=len(v),pnl=total(v)) for k,v in sorted(months.items())]

 c=0;closed_pts=[]
 for r in rows:
  c+=r['pnl'];closed_pts.append(dict(t=r['closed_ms'],pnl=c))
 cdd=drawdown(closed_pts)
 if cdd and cdd['dd']<0:
  p0=cdd['peak_t'] or rows[0]['closed_ms']-1
  seg=[r for r in rows if p0<r['closed_ms']<=cdd['trough_t']]
  cdd['trades']=stats(seg)
  cdd['long']=stats([r for r in seg if r['side']=='Long'])
  cdd['short']=stats([r for r in seg if r['side']=='Short'])
  cdd['inverse']=stats([r for r in seg if r['contract']=='inverse'])
  cdd['linear']=stats([r for r in seg if r['contract']=='linear'])
  ag=sorted(((k,total(v)) for k,v in grouped(seg,lambda r:r['asset']).items()),key=lambda x:x[1])
  cdd['worst_assets']=[dict(asset=k,pnl=v) for k,v in ag[:2]]

 curves={}
 for ex,src in [('okx',o),('binance',b)]:
  curves[ex]={k:curve_summary((src.get('curves') or {}).get(k)) for k in ['all','90d']}
 bpts=((b.get('curves') or {}).get('all') or {}).get('points') or []
 byears=[];prev=bpts[0]['pnl'] if bpts else 0
 for y in sorted(set(D.datetime.fromtimestamp(p['t']/1000,TZ).year for p in bpts)):
  g=[p for p in bpts if D.datetime.fromtimestamp(p['t']/1000,TZ).year==y]
  byears.append(dict(year=str(y),change=g[-1]['pnl']-prev,pnl=g[-1]['pnl'],end=g[-1]['t']))
  prev=g[-1]['pnl']

 x=load(f'{SD}/ouyang_x_posts.json',{}) or {}
 xp={str(p['id']):p for p in x.get('posts') or []}
 posts=[]
 if xp:
  for key,pid,zh,en in SELECTED:
   p=xp.get(pid)
   if not p:continue
   if ''.join(zh.split()) not in ''.join(p.get('text','').split()):
    raise ValueError('excerpt does not match saved post '+pid)
   posts.append(dict(key=key,id=pid,date_sgt=p['date_sgt'],url=p['url'],zh=zh,en=en,
                     likes=(p.get('public_metrics') or {}).get('like_count'),
                     pinned=pid==x.get('pinned_post_id')))
 else:
  posts=(o.get('deep') or {}).get('posts') or []

 allst=stats(rows)
 return dict(version=1,asof=o.get('last_ok_sgt') or d.get('fetched_sgt'),
  first=min(r['opened_ms'] for r in rows),last=max(r['closed_ms'] for r in rows),
  all=allst,winners=side_stats(w),losers=side_stats(l),
  concentration=concentration,
  breakeven=div(1,1+allst['payoff']) if allst['payoff'] else None,
  cases=dict(win=[trade(r) for r in sw[:5]],loss=[trade(r) for r in sl[:5]]),
  sides={s:stats([r for r in rows if r['side']==s]) for s in ['Long','Short']},
  contracts=contracts,years=years,inverse_assets=inv_assets,native=native,
  switches=switches,inverse_overlap=overlap,
  inverse_entry_value=entry_value,inverse_conversion=total(inv)-entry_value,
  holds=holds,leverage=levs,assets=assets,quarters=quarters,monthly=monthly,
  streaks=dict(win=streaks(rows,'win'),loss=streaks(rows,'loss')),
  costs=dict(fee=total(rows,'fee'),funding=total(rows,'funding'),
   total=total(rows,'fee')+total(rows,'funding'),
   drag=div(-(total(rows,'fee')+total(rows,'funding')),total(rows,'price_pnl')) if total(rows,'price_pnl')>0 else None,
   funding_paid=sum(r['funding'] for r in rows if val(r.get('funding'))<0),
   funding_received=sum(r['funding'] for r in rows if val(r.get('funding'))>0),
   flipped=sum(1 for r in rows if val(r.get('price_pnl'))>0 and r['pnl']<0)),
  risk=dict(liquidations=sum(bool(r.get('liquidated')) for r in rows),
   cross=sum(r.get('margin_mode')=='cross' for r in rows),
   reported_dd=(o.get('overview') or {}).get('max_retreat'),
   closed=cdd,large_losses=stats([r for r in l if r['pnl']<=-500000]),
   loss_roi_over50=sum(1 for r in l if r.get('roi') is not None and r['roi']<=-.5)),
  curves=curves,binance_years=byears,
  binance_negative=sum(1 for p in bpts if p.get('balance') is not None and p['balance']<0),
  posts=posts,x_sample=len(x.get('posts') or []),x_fetched=x.get('fetched_at'))

def attach(d):
 try:
  import ouyang_activity
  ouyang_activity.attach(d)
 except Exception as e:
  print('WARN: Ouyang activity unavailable:',repr(e))
 try:
  d.setdefault('okx',{})['deep']=build(d)
 except Exception as e:
  prev=None
  try:prev=(load(f'{R}/data/ouyang.json',{}) or {}).get('okx',{}).get('deep')
  except Exception:pass
  if prev and not (d.get('okx') or {}).get('deep'):d.setdefault('okx',{})['deep']=prev
  print('WARN: Ouyang deep analysis not refreshed; keeping previous analysis:',repr(e))
 return d

if __name__=='__main__':
 import sys
 sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
 import ouyang
 d=load(f'{SD}/ouyang.json')
 attach(d)
 ouyang.save(f'{SD}/ouyang.json',d)
 ouyang.publish(d)
 print('Ouyang deep analysis built')
