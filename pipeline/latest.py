"""'Latest focus' block for the top of the 熬鹰 site -> site-data/latest.json
Follows the largest inferred open position (from orders; Binance hides live positions).
When that position is closed, the block shows the closed result for SHOW_CLOSED_DAYS days,
then falls back to the ordinary headline (show=false). Runs nightly after extras.py."""
import json, os, csv, re, datetime as D
SD='/workspace/aoying/site-data'; M=f'{SD}/raw/master'
SGT=D.timezone(D.timedelta(hours=8))
sgt=lambda ms:D.datetime.fromtimestamp(ms/1000,SGT).strftime('%Y-%m-%d %H:%M')
ms_of=lambda s:int(D.datetime.strptime(s,'%Y-%m-%d %H:%M').replace(tzinfo=SGT).timestamp()*1000)
L=lambda f,d=None: json.load(open(f)) if os.path.exists(f) else d
SHOW_CLOSED_DAYS=3; MIN_NOTIONAL=100_000
E=L(f'{SD}/extras.json',{}); OG=(E.get('open_guess') or {})
P=L(f'{SD}/positions.json',[]); O=L(f'{SD}/orders.json',[])
perf=L(f'{M}/performance_charts.json',{}); DH=L(f'{M}/detail_history.json',[])
XP=L(f'{SD}/x_posts_raw.json',[]); LAB=L(f'{SD}/x_manual_labels.json',{})
state_f=f'{SD}/latest_state.json'; state=L(state_f,{}) or {}
now_ms=int(D.datetime.now(SGT).timestamp()*1000)
out=dict(show=False,generated_sgt=D.datetime.now(SGT).strftime('%Y-%m-%d %H:%M'))

rows=[r for r in OG.get('rows') or [] if (r.get('notional_est') or 0)>=MIN_NOTIONAL]
feat=None; mode=None
if rows:
    g=max(rows,key=lambda r:r['notional_est']); mode='open'
    feat=dict(symbol=g['symbol'],side=g['side'],first_order_sgt=g['first_order_sgt'])
    state['featured']=feat
else:
    f=state.get('featured')
    if f:
        t0=ms_of(f['first_order_sgt'])
        c=[p for p in P if p['symbol']==f['symbol'] and p['side'].lower()==f['side'].lower() and p['closed_ms']>=t0]
        if c:
            p=max(c,key=lambda p:p['closed_ms'])
            if now_ms-p['closed_ms']<=SHOW_CLOSED_DAYS*86400e3: mode='closed'; feat=f
            else: state.pop('featured',None)
        elif now_ms-t0>14*86400e3: state.pop('featured',None)

def bars(sym,tf='1h'):
    f=f'{SD}/klines/{tf}/{sym}.csv'
    if not os.path.exists(f): return []
    return [[int(r['open_time']),float(r['open']),float(r['high']),float(r['low']),float(r['close'])] for r in csv.DictReader(open(f))]

def acct_series():
    s=perf.get('chart_ALL_PNL') or []
    return [(int(x['dateTime']),float(x['value'])) for x in s]

if mode:
    sym=feat['symbol']; asset=sym.replace('USDT',''); short=feat['side'].lower().startswith('s')
    t_open=ms_of(feat['first_order_sgt'])
    d=dict(show=True,mode=mode,symbol=sym,asset=asset,side=feat['side'],orders_until=OG.get('orders_until'),generated_sgt=out['generated_sgt'])
    oo=[o for o in O if o['symbol']==sym and (o.get('position_side') or '').upper()==feat['side'].upper()]
    # previous closed position of the same symbol (before this one)
    prev=[p for p in P if p['symbol']==sym and p['closed_ms']<t_open+60000 and p['opened_ms']<t_open]
    prev=max(prev,key=lambda p:p['closed_ms']) if prev else None
    if prev:
        po=[o for o in O if o.get('position_id')==prev['position_id'] and o['action']=='close']
        pc=[]
        for o in sorted(po,key=lambda o:o['order_ms']):
            pc.append(dict(sgt=o['order_sgt'],qty=round(o['qty'],2),price=round(o['avg_price'],4),order_pnl=round(o['pnl_usdt']),share=round(o['qty']/prev['qty'],3) if prev.get('qty') else None))
        d['prev']=dict(side=prev['side'],opened_sgt=prev['opened_sgt'][:16],closed_sgt=prev['closed_sgt'][:16],avg_entry=round(prev['avg_entry'],4),avg_exit=round(prev['avg_exit'],4),
                       qty=prev.get('qty'),notional=round(prev['notional_usdt']),pnl=round(prev['pnl_usdt']),leverage=prev.get('leverage'),hold_h=round(prev['hold_hours'],1),closes=pc)
    if mode=='open':
        g=next(r for r in rows if r['symbol']==sym and r['side']==feat['side'])
        ops=[o for o in oo if not o.get('position_id') and o['order_ms']>=t_open-60000 and o['action']=='open']
        d.update(qty_est=g['qty_est'],avg_entry_est=g['avg_entry_est'],notional_est=g['notional_est'],first_order_sgt=g['first_order_sgt'],last_order_sgt=g['last_order_sgt'],
                 n_orders=g['n_orders'],partial_realized_pnl=g.get('partial_realized_pnl'),partial_avg_close=g.get('partial_avg_close'),
                 entries=[dict(sgt=o['order_sgt'],qty=round(o['qty'],2),price=round(o['avg_price'],4),type=o['type']) for o in ops])
        # closing orders since open that did not fully close it (partial)
        d['closes_since_open']=[dict(sgt=o['order_sgt'],qty=round(o['qty'],2),price=round(o['avg_price'],4)) for o in oo if not o.get('position_id') and o['order_ms']>=t_open-60000 and o['action']=='close']
    else:
        p=max([p for p in P if p['symbol']==sym and p['closed_ms']>=t_open],key=lambda p:p['closed_ms'])
        d.update(opened_sgt=p['opened_sgt'][:16],closed_sgt=p['closed_sgt'][:16],avg_entry=round(p['avg_entry'],4),avg_exit=round(p['avg_exit'],4),qty=p.get('qty'),
                 notional=round(p['notional_usdt']),pnl=round(p['pnl_usdt']),leverage=p.get('leverage'),hold_h=round(p['hold_hours'],1),price_move_pct=p.get('price_move_pct'))
        d['entries']=[dict(sgt=o['order_sgt'],qty=round(o['qty'],2),price=round(o['avg_price'],4),type=o['type']) for o in oo if o.get('position_id')==p['position_id'] and o['action']=='open']
    # price
    B=bars(sym)
    if B:
        last=B[-1]; price=last[4]; d['price']=price; d['price_sgt']=sgt(last[0]+3600e3 if last[0]+3600e3<=now_ms else now_ms)
        ref=d.get('avg_entry_est') if mode=='open' else d.get('avg_entry')
        if ref:
            d['move_pct']=round((price/ref-1)*100,2)
            q=d.get('qty_est') if mode=='open' else d.get('qty')
            if mode=='open' and q: d['upnl_est']=round(q*(ref-price) if short else q*(price-ref))
            since=[b for b in B if b[0]>=t_open-3600e3]
            if since:
                d['extreme_since_open']=round(max(b[2] for b in since) if short else min(b[3] for b in since),4)
                d['best_since_open']=round(min(b[3] for b in since) if short else max(b[2] for b in since),4)
        start=(prev['opened_ms'] if prev else t_open)-3*86400e3
        d['bars']=[[b[0]//1000]+[round(x,6) for x in b[1:]] for b in B if b[0]>=start]
    # account curve since the open
    A=acct_series()
    if A:
        base=[x for x in A if x[0]<=t_open]; b=base[-1] if base else A[0]
        d['acct']=dict(base_sgt=sgt(b[0]),base=round(b[1]),last_sgt=sgt(A[-1][0]),last=round(A[-1][1]),change=round(A[-1][1]-b[1]),
                       series=[[sgt(x[0]),round(x[1])] for x in A if x[0]>=b[0]])
        n90=[(int(x['dateTime']),float(x['value'])) for x in perf.get('chart_90D_PNL') or []]
        if n90:
            b90=[x for x in n90 if x[0]<=t_open]; b90=b90[-1] if b90 else n90[0]
            d['acct90']=dict(base_sgt=sgt(b90[0]),base=round(b90[1]),last_sgt=sgt(n90[-1][0]),last=round(n90[-1][1]))
    if DH:
        mb=[(x['t'],float(x['marginBalance'])) for x in DH if x.get('marginBalance') not in (None,'')]
        b=[x for x in mb if x[0]<=t_open+12*3600e3]
        if mb and b: d['margin']=dict(base_sgt=sgt(b[-1][0]),base=round(b[-1][1]),last_sgt=sgt(mb[-1][0]),last=round(mb[-1][1]),change=round(mb[-1][1]-b[-1][1]))
    closed_after=[p for p in P if p['closed_ms']>=t_open]
    d['closed_since_open']=dict(n=len(closed_after),pnl=round(sum(p['pnl_usdt'] for p in closed_after)))
    # related posts: labelled with this symbol, or mentioning the asset by name
    lo=(prev['opened_ms'] if prev else t_open)-2*86400e3
    pat=re.compile(r'(?i)(?<![a-z0-9])'+re.escape(asset)+r'(?![a-z0-9])')
    posts=[]
    for p in XP:
        t=p.get('ts') or 0
        if t<lo: continue
        lab=LAB.get(p['id']) or {}
        if sym in (lab.get('symbols') or []) or pat.search(p['text']):
            if any(w in p['text'] for w in ('割韭菜','收割','先建仓后发帖','喊单','出货','榨取流动性')): continue
            posts.append(dict(sgt=p['created_sgt'][:16],text=p['text'],url=p['url'],cls=lab.get('cls'),dir=lab.get('dir')))
    d['posts']=sorted(posts,key=lambda x:x['sgt'])
    out=d
json.dump(state,open(state_f,'w'),ensure_ascii=False,indent=1)
json.dump(out,open(f'{SD}/latest.json','w'),ensure_ascii=False)
print('latest:',out.get('mode'),out.get('symbol'),out.get('price'),out.get('move_pct'),out.get('upnl_est'),(out.get('acct') or {}).get('change'),'posts',len(out.get('posts') or []))
