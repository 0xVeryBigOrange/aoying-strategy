#!/usr/bin/env python3
"""Observed Ouyang position changes and current-position analysis."""
import os, re, time, datetime as D
from ouyang_deep import SD, R, load, stats, size, div, val

LOG=f'{SD}/ouyang_changes.json'
DAY=86400000
TZ=D.timezone(D.timedelta(hours=8))
FIELDS=['id','inst','asset','side','contract','contracts','ct_val','qty','entry','price','notional','lever','opened_ms']

def slim(p):return {k:p.get(k) for k in FIELDS}
def key(p):return '|'.join(str(p.get(k)) for k in ('inst','side','opened_ms'))
def parse(s):
 if not s:return int(time.time()*1000)
 return int(D.datetime.strptime(s[:16],'%Y-%m-%d %H:%M').replace(tzinfo=TZ).timestamp()*1000)

def closing(p,rows,since):
 matches=[r for r in rows if r.get('inst')==p.get('inst') and r.get('side')==p.get('side')
          and r.get('close_type')!='partClose' and val(r.get('closed_ms'))>=val(p.get('opened_ms'))
          and (r.get('opened_ms')==p.get('opened_ms') or
               (str(r.get('id'))==str(p.get('id')) and val(r.get('closed_ms'))>=since-3600000))]
 return max(matches,key=lambda r:r['closed_ms']) if matches else None

def observe(log,o,source='sync'):
 """Compare successful snapshots. Unknown empty responses never imply a closure."""
 if not o or o.get('stale'):return log
 current=o.get('open_positions')
 if not isinstance(current,list):return log
 status=o.get('position_status')
 if not current and status!='flat':return log
 t=int(o.get('positions_checked_ms') or parse(o.get('last_ok_sgt')))
 if log and t<int(log.get('last_checked_ms') or 0):return log
 cur={key(p):slim(p) for p in current}
 if not log:
  return dict(version=1,baseline_ms=t,last_checked_ms=t,snapshot=list(cur.values()),
              initial=list(cur.values()),pending={},events=[])
 prev_t=int(log.get('last_checked_ms') or t)
 old={key(p):p for p in log.get('snapshot') or []}
 pending=log.setdefault('pending',{})
 events=log.setdefault('events',[])
 rows=o.get('positions') or []

 def add(kind,before,after,**extra):
  p=after or before
  e=dict(id=f'{t}:{kind}:{key(p)}',type=kind,t=t,previous_t=prev_t,source=source,
         key=key(p),inst=p.get('inst'),asset=p.get('asset'),side=p.get('side'),
         contract=p.get('contract'),ct_val=p.get('ct_val'),opened_ms=p.get('opened_ms'),
         before=val(before.get('contracts')) if before else 0,
         after=val(after.get('contracts')) if after else 0,
         entry_before=before.get('entry') if before else None,
         entry_after=after.get('entry') if after else None,
         lever=p.get('lever'),price=p.get('price'))
  e['delta']=e['after']-e['before']
  e.update(extra)
  if not any(x['id']==e['id'] for x in events):events.append(e)

 for k,p in cur.items():
  b=old.get(k)
  if b is None and k in pending:
   b=pending.pop(k)
   add('reappeared',b,p)
   continue
  if b is None:
   add('open',None,p)
   continue
  delta=val(p.get('contracts'))-val(b.get('contracts'))
  if abs(delta)>1e-8:
   add('add' if delta>0 else 'reduce',b,p)
  elif val(b.get('entry')) and abs(val(p.get('entry'))-val(b.get('entry')))>max(1e-8,abs(val(b.get('entry')))*1e-8):
   add('entry',b,p)

 for k,b in old.items():
  if k in cur:continue
  c=closing(b,rows,prev_t)
  if c:
   add('close',b,None,closed_ms=c['closed_ms'],close_px=c.get('close_px'),pnl=c.get('pnl'),close_id=c.get('id'))
  else:
   add('missing',b,None)
   pending[k]=b

 for k,b in list(pending.items()):
  c=closing(b,rows,prev_t)
  if c:
   for e in reversed(events):
    if e.get('key')==k and e.get('type')=='missing':
     e.update(type='close',closed_ms=c['closed_ms'],close_px=c.get('close_px'),pnl=c.get('pnl'),close_id=c.get('id'))
     break
   pending.pop(k)

 log.update(last_checked_ms=t,snapshot=list(cur.values()))
 return log

def track(d):
 """Persist changes only after a successful OKX refresh."""
 try:
  import ouyang
  o=d.get('okx') or {}
  log=load(LOG,None)
  new=observe(log,o)
  if new is not None and not o.get('stale'):
   ouyang.save(LOG,new)
 except Exception as e:
  print('WARN: Ouyang position changes not recorded:',repr(e))
 return d

MARKET=re.compile(r'BTC|ETH|SOL|比特币|大饼|以太|行情|市场|趋势|做多|做空|多单|空单|仓位|止损|止盈|杠杆|加仓|减仓|开仓|平仓|抄底|大底|底部|暴跌|上涨|下跌|震荡|现货|合约|牛市|熊市',re.I)
BLOCK=re.compile(r'割韭菜|收割|先建仓后发帖|喊单|出货|榨取流动性|大橙子')
TRANS={
 '2137141140470329671':'Even if this is a long-term bottom, the medium term may be choppy and the short term may still fall sharply. An all-in position would not last until the long-term bottom.',
 '2137138437379805673':'Not investment advice; going all in is not recommended.',
 '2137098832433627243':'Three lines converging; a bottom of the century.',
 '2135369912319447251':'Competitions are time-limited and can only be short-term, but trading itself is a long marathon: survival is the only principle, and following major trends is the main way to profit.',
 '2132353702925389876':'No longer holding long term; I may exit mostly around 60,000–80,000, keeping a small long-term core position of at most 20–30%.',
}

def brief(rows):
 s=stats(rows)
 return {k:s[k] for k in ('n','wins','win','pnl','median_hold')}

def build(d):
 o=d.get('okx') or {}
 rows=sorted(o.get('positions') or [],key=lambda r:r.get('closed_ms') or 0,reverse=True)
 current=o.get('open_positions') or []
 asof=int(o.get('positions_checked_ms') or parse(o.get('last_ok_sgt') or d.get('fetched_sgt')))
 log=load(LOG,None)
 previous=(o.get('activity') or {})
 if log is None:
  log=dict(events=previous.get('changes') or [],baseline_ms=previous.get('baseline_ms'),
           last_checked_ms=previous.get('last_checked_ms'),initial=previous.get('initial') or [])
 hist=[size(r) for r in rows]
 equity=(o.get('overview') or {}).get('equity')
 positions=[]
 for p in current:
  entry_size=abs(val(p.get('contracts'))*val(p.get('ct_val')))
  if p.get('contract')!='inverse':entry_size*=val(p.get('entry'))
  less=sum(x<entry_size for x in hist);equal=sum(x==entry_size for x in hist)
  pct=(less+.5*equal)/len(hist) if hist else None
  same=[r for r in rows if r.get('inst')==p.get('inst') and r.get('side')==p.get('side') and r.get('opened_ms')==p.get('opened_ms')]
  k=key(p)
  initial=next((x for x in log.get('initial') or [] if key(x)==k),None)
  positions.append(dict(key=k,id=p.get('id'),inst=p.get('inst'),asset=p.get('asset'),side=p.get('side'),
   entry_size=entry_size,percentile=pct,
   history=brief([r for r in rows if r.get('asset')==p.get('asset')]),
   same_side=brief([r for r in rows if r.get('asset')==p.get('asset') and r.get('side')==p.get('side')]),
   partial=brief(same),initial_contracts=initial.get('contracts') if initial else None))

 def close_event(r):
  return dict(type='exchange_partial' if r.get('close_type')=='partClose' else 'exchange_close',
   t=r['closed_ms'],source='exchange',id='close:'+str(r.get('id')),inst=r.get('inst'),asset=r.get('asset'),
   side=r.get('side'),contract=r.get('contract'),qty=r.get('qty'),contracts=r.get('contracts'),
   ct_val=r.get('ct_val'),open_px=r.get('open_px'),close_px=r.get('close_px'),pnl=r.get('pnl'),
   lever=r.get('lever'),opened_ms=r.get('opened_ms'),hold_h=r.get('hold_h'))

 changes=sorted(log.get('events') or [],key=lambda e:e['t'],reverse=True)
 timeline=list(changes[:40])
 for r in rows[:12]:
  timeline.append(close_event(r))
 openings={}
 for p in current:
  openings[key(p)]=dict(type='exchange_open',t=p.get('opened_ms'),source='exchange',
   id='open:'+key(p),key=key(p),inst=p.get('inst'),asset=p.get('asset'),side=p.get('side'),
   contract=p.get('contract'),open_px=p.get('entry'),lever=p.get('lever'),current=True)
 # Prefer the exchange's exact opening time over the later detection time.
 detected_opens={e['key'] for e in changes if e['type']=='open'}
 timeline=[e for e in timeline if not (e['type']=='open' and e.get('key') in openings)]
 timeline.extend(openings.values())
 # A confirmed snapshot closure and its exchange record describe the same action.
 close_ids={e.get('id') for e in timeline if e['type']=='exchange_close'}
 timeline=[e for e in timeline if not (e['type']=='close' and 'close:'+str(e.get('close_id')) in close_ids)]
 timeline=sorted([e for e in timeline if e.get('t')],key=lambda e:e['t'],reverse=True)

 x=load(f'{SD}/ouyang_x_posts.json',{}) or {}
 posts=[]
 for p in sorted(x.get('posts') or [],key=lambda p:p.get('created_at') or '',reverse=True):
  text=p.get('text') or ''
  if BLOCK.search(text) or not MARKET.search(text):continue
  text=re.sub(r'https?://\S+','',text)
  text=' '.join(text.split())
  if text.startswith('@'):
   text=text.split(' ',1)[1] if ' ' in text else ''
  if not text:continue
  pid=str(p['id'])
  posts.append(dict(id=pid,date_sgt=p.get('date_sgt'),url=f'https://x.com/OuYangZhuaiBai/status/{pid}',
                    text=text[:220]+('…' if len(text)>220 else ''),en=TRANS.get(pid)))
  if len(posts)>=3:break
 if not x and previous.get('posts'):posts=previous['posts']

 windows={}
 for n in (7,14):
  windows[str(n)]=brief([r for r in rows if r['closed_ms']>=asof-n*DAY])
 return dict(version=1,asof=asof,status=o.get('position_status'),equity=equity,
  historical_n=len(rows),historical_sizes=sorted(round(v,2) for v in hist),
  winners=brief([r for r in rows if val(r.get('pnl'))>0]),
  losers=brief([r for r in rows if val(r.get('pnl'))<0]),
  positions=positions,windows=windows,timeline=timeline[:60],changes=changes[:40],
  baseline_ms=log.get('baseline_ms'),last_checked_ms=log.get('last_checked_ms'),
  initial=log.get('initial') or [],last_close=close_event(rows[0]) if rows else None,
  posts=posts,x_fetched=x.get('fetched_at') or previous.get('x_fetched'))

def attach(d):
 try:d.setdefault('okx',{})['activity']=build(d)
 except Exception as e:
  print('WARN: Ouyang current activity not refreshed:',repr(e))
 return d
