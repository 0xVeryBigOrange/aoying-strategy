"""Lightweight hourly refresh for the top 'latest' block.
Fetches only: portfolio detail, latest page(s) of position-/order-/transfer-history, recent 1h klines of the featured symbol.
Merges into raw/master without dropping old records, rebuilds positions/orders + open-position inference with the same rules as
analyze.py/extras.py, re-runs latest.py, and updates the served latest.json (+ summary lead margin/aum, extras open_guess).
Prints NEW_CLOSED=<n> when a newly closed position was merged, so hourly_latest.sh can run the full rebuild."""
import json, os, sys, time, csv, datetime as D, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bapi import call_retry, PID
import requests
SD='/workspace/aoying/site-data'; RAW=f'{SD}/raw'; M=f'{RAW}/master'; R='/workspace/aoying/site-repo'
SGT=D.timezone(D.timedelta(hours=8))
sgt=lambda ms:D.datetime.fromtimestamp(ms/1000,SGT).strftime('%Y-%m-%d %H:%M')
ts=lambda ms:D.datetime.fromtimestamp(ms/1000,SGT).strftime('%Y-%m-%d %H:%M:%S')
L=lambda f,d=None: json.load(open(f)) if os.path.exists(f) else d
F='v1/friendly/future/copy-trade/lead-portfolio/'
warn=[]
def W(msg): warn.append(msg); print('WARN', msg)

# ---------- 1. detail ----------
detail=None
c,j=call_retry(F+'detail', params={'portfolioId':PID}, tries=4)
if isinstance(j,dict) and j.get('data'):
    detail=j['data']
    json.dump(j,open(f'{RAW}/detail.json','w'),ensure_ascii=False,indent=1)
    h=L(f'{M}/detail_history.json',[]); h=h.get('rows',[]) if isinstance(h,dict) else h
    snap=dict(t=int(time.time()*1000),**{k:detail.get(k) for k in ('currentCopyCount','maxCopyCount','totalCopyCount','mockCopyCount','favoriteCount','aumAmount','copyAum','marginBalance','copierPnl','badgeCopierCount')})
    h.append(snap); json.dump(h,open(f'{M}/detail_history.json','w'),ensure_ascii=False)
    print(f"detail: margin {float(detail['marginBalance']):,.0f} | aum {float(detail['aumAmount']):,.0f} | history {len(h)} snapshots")
else:
    W(f'detail fetch failed: {str(j)[:160]}')

# ---------- 2. latest pages of histories ----------
KEYS={'position-history':lambda r:str(r['positionId']),
      'order-history':lambda r:f"{r['symbol']}|{r['orderTime']}|{r['side']}|{r['positionSide']}|{r['executedQty']}|{r['type']}",
      'transfer-history':lambda r:f"{r['time']}|{r['amount']}|{r.get('transType')}"}
TK={'position-history':'closed','order-history':'orderTime','transfer-history':'time'}
def page(ep,p,size=50):
    c,j=call_retry(F+ep, body={'pageNumber':p,'pageSize':size,'portfolioId':PID}, tries=4)
    d=j.get('data') if isinstance(j,dict) else None
    if not isinstance(d,dict): return None, str(j)[:160]
    return d.get('list') or [], None
def merge_unique(old,new,key):
    d={key(r):r for r in old}; added=[]; changed=[]; 
    for r in new:
        k=key(r)
        if k not in d: added.append(r)
        elif d[k]!=r: changed.append((d[k],r))
        d[k]=r
    return list(d.values()), added, changed
def merge_multiset(old,new,key,tk):
    # page-limited fetch: only rows at/after the oldest fetched row are compared, so older identical orders are never touched
    if not new: return old, 0
    lo=min(r[tk] for r in new)
    keep=[r for r in old if r[tk]<lo]; win=[r for r in old if r[tk]>=lo]
    co=collections.Counter(key(r) for r in win); cn=collections.Counter(key(r) for r in new)
    byk={}
    for r in win+new: byk.setdefault(key(r),r)
    out=[]; added=0
    for k in set(co)|set(cn):
        n=max(co[k],cn[k]); added+=max(0,cn[k]-co[k]); out+=[byk[k]]*n
    out=keep+out; out.sort(key=lambda r:r[tk]); return out, added
new_closed=[]; stats={}; orders_changed=False
for ep,key in KEYS.items():
    old=L(f'{M}/{ep}.json',[])
    oldkeys=collections.Counter(key(r) for r in old)
    rows=[]; err=None; pages=0
    for p in range(1,4):
        l,err=page(ep,p); pages+=1
        if l is None: break
        rows+=l
        if len(l)<50: break
        # stop once this page overlaps records already stored (nothing older can be new)
        if all(oldkeys[key(r)]>0 for r in l): break
        time.sleep(1.0)
    if err and not rows:
        W(f'{ep} fetch failed: {err}'); continue
    if err: W(f'{ep} fetch partial ({len(rows)} rows): {err}')
    if ep=='order-history':
        merged,added=merge_multiset(old,rows,key,'orderTime'); added_rows=[None]*added; changed=0
        orders_changed=added>0
    else:
        merged,added_rows,changed_rows=merge_unique(old,rows,key); added=len(added_rows); changed=len(changed_rows)
    if len(merged)<len(old): W(f'{ep} merge would shrink {len(old)} -> {len(merged)}; kept old file'); continue
    if sorted(map(lambda r: json.dumps(r,sort_keys=True),merged))==sorted(map(lambda r: json.dumps(r,sort_keys=True),old)): merged=old  # nothing new: keep file untouched
    json.dump(merged,open(f'{M}/{ep}.json','w'),ensure_ascii=False)
    stats[ep]=dict(pages=pages,fetched=len(rows),new=added,updated=changed,total=len(merged))
    print(ep, stats[ep])
    if ep=='position-history':
        new_closed=[r for r in added_rows if r.get('closed')]
        # a record stored earlier as still open / partially closed that is now closed
        new_closed+=[n for o,n in changed_rows if n.get('closed') and not o.get('closed')]
        if changed: orders_changed=True   # e.g. a 'Partially Closed' record changed

# ---------- 3. rebuild positions.json / orders.json mapping (same rules as analyze.py) ----------
TRADFI={'SKHYNIX','SNDK','MU','NVDA','CL','SPCX','XAU','CRCL','MSTR','ANT','GOOGL','TSLA','QQQ','XAG'}
base=lambda s:s[:-4] if s.endswith('USDT') else s
def aclass(s):
    b=base(s)
    if b in ('CL','XAU','XAG'): return 'commodity'
    return 'us_stock' if b in TRADFI else 'crypto'
posraw=L(f'{M}/position-history.json',[]); ords=L(f'{M}/order-history.json',[])
P_old={p['position_id']:p for p in L(f'{SD}/positions.json',[])}
pos=[r for r in posraw if r.get('closed')]
P=[]
for r in sorted(pos,key=lambda x:x['opened']):
    dirn=1 if r['side']=='Long' else -1
    notional=r['maxOpenInterest']*r['avgCost']; lev=float(r['leverage'])
    p=dict(P_old.get(r['positionId']) or {})   # keep kline-derived fields (mfe/mae/...) computed by analyze.py
    p.update(dict(position_id=r['positionId'],symbol=r['symbol'],asset=base(r['symbol']),asset_class=aclass(r['symbol']),side=r['side'],dir=dirn,
      opened_ms=r['opened'],closed_ms=r['closed'],opened_sgt=ts(r['opened']),closed_sgt=ts(r['closed']),opened_utc=D.datetime.fromtimestamp(r['opened']/1000,D.timezone.utc).strftime('%Y-%m-%d %H:%M:%S'),
      hold_hours=round((r['closed']-r['opened'])/3.6e6,3),avg_entry=r['avgCost'],avg_exit=r['avgClosePrice'],qty=r['maxOpenInterest'],notional_usdt=round(notional,2),
      leverage=lev,margin_est_usdt=round(notional/lev,2) if lev else None,pnl_usdt=round(r['closingPnl'],2),roi_reported=float(r['roi'] or 0),
      price_move_pct=round(dirn*(r['avgClosePrice']/r['avgCost']-1)*100,4),win=r['closingPnl']>0,
      entry_hour_sgt=int(ts(r['opened'])[11:13]),entry_hour_utc=D.datetime.fromtimestamp(r['opened']/1000,D.timezone.utc).hour,
      entry_weekday_utc=D.datetime.fromtimestamp(r['opened']/1000,D.timezone.utc).weekday()))
    P.append(p)
O=[]
for o in sorted(ords,key=lambda x:x['orderTime']):
    opening=(o['side']=='BUY' and o['positionSide']=='LONG') or (o['side']=='SELL' and o['positionSide']=='SHORT')
    O.append(dict(symbol=o['symbol'],asset=base(o['symbol']),side=o['side'],position_side=o['positionSide'],type=o['type'],action='open' if opening else 'close',
       qty=o['executedQty'],avg_price=o['avgPrice'],notional_usdt=round(o['executedQty']*o['avgPrice'],2),pnl_usdt=round(o['totalPnl'],2),order_ms=o['orderTime'],order_sgt=ts(o['orderTime']),position_id=None))
for p in P:
    ps='LONG' if p['dir']>0 else 'SHORT'
    mine=[o for o in O if o['symbol']==p['symbol'] and o['position_side']==ps and p['opened_ms']-2000<=o['order_ms']<=p['closed_ms']+2000]
    for o in mine: o['position_id']=p['position_id']
    p['orders_mapped']=len(mine)
    op=[o for o in mine if o['action']=='open']; cl=[o for o in mine if o['action']=='close']
    p['n_open_orders']=len(op) if p['opened_ms']>=1790800000000 else None
    p['n_close_orders']=len(cl) if p['opened_ms']>=1790800000000 else None
# compare with existing derived files (ignore kline extras) before writing
old_O=L(f'{SD}/orders.json',[])
sig=lambda rows,ks: sorted(json.dumps([r.get(k) for k in ks],sort_keys=True) for r in rows)
if sig(old_O,['symbol','order_ms','qty','action','position_id'])!=sig(O,['symbol','order_ms','qty','action','position_id']):
    json.dump(O,open(f'{SD}/orders.json','w'),ensure_ascii=False,indent=1); orders_changed=True; print('orders.json rebuilt:',len(old_O),'->',len(O))
old_P=L(f'{SD}/positions.json',[])
if sig(old_P,['position_id','closed_ms','pnl_usdt'])!=sig(P,['position_id','closed_ms','pnl_usdt']):
    json.dump(P,open(f'{SD}/positions.json','w'),ensure_ascii=False,indent=1); print('positions.json rebuilt:',len(old_P),'->',len(P))

# ---------- 4. open-position inference (same rules as extras.py) ----------
E=L(f'{SD}/extras.json',{})
last_close=collections.defaultdict(int)
for p in P: last_close[(p['symbol'],p['side'].upper())]=max(last_close[(p['symbol'],p['side'].upper())],p['closed_ms'])
og=collections.defaultdict(lambda:dict(qty=0.0,cost=0.0,oq=0.0,first=None,last=None,n=0))
for o in O:
    if o.get('position_id'): continue
    ps=(o.get('position_side') or '').upper(); k=(o['symbol'],ps)
    if o['order_ms']<=last_close.get(k,0): continue
    g=og[k]; sgn=1 if o['action']=='open' else -1; g['qty']+=sgn*o['qty']; g['n']+=1
    if o['action']=='open': g['cost']+=o['qty']*o['avg_price']; g['oq']+=o['qty']
    g['first']=min(g['first'] or o['order_ms'],o['order_ms']); g['last']=max(g['last'] or 0,o['order_ms'])
POSRAW={r['positionId']:r for r in posraw}
_pc={(r['symbol'],(r.get('side') or '').upper()):r for r in POSRAW.values() if not r.get('closed')}
_ae=lambda g: g['cost']/g['oq'] if g['oq']>0 else None
og_rows=[dict(symbol=k[0],side=k[1].title(),qty_est=round(g['qty'],4),avg_entry_est=round(_ae(g),6) if _ae(g) else None,
   notional_est=round(g['qty']*_ae(g)) if _ae(g) else None,first_order_sgt=sgt(g['first']),last_order_sgt=sgt(g['last']),n_orders=g['n'],
   partial_realized_pnl=round(float(_pc[k]['closingPnl'])) if k in _pc else None,partial_avg_close=float(_pc[k]['avgClosePrice']) if k in _pc else None,
   binance_avg_cost=float(_pc[k]['avgCost']) if k in _pc else None) for k,g in og.items() if g['qty']>1e-9]
OG=E.get('open_guess') or {}
prev_rows=OG.get('rows')
DET=detail or (L(f'{RAW}/detail.json',{}) or {}).get('data') or {}
lt=DET.get('lastTradeTime'); lastclose=max((p['closed_ms'] for p in P),default=0)
OG.update(rows=og_rows,last_close_sgt=sgt(lastclose) if lastclose else None,orders_until=sgt(max(o['order_ms'] for o in O)) if O else None)
if lt: OG['last_trade_sgt']=sgt(int(lt))
OG['note']='Inference only: opening orders after the latest closed position of the same symbol/side, net of later closing orders. Binance hides current positions from non-copiers. Orders are refreshed hourly, so this can lag by up to an hour.'
E['open_guess']=OG
json.dump(E,open(f'{SD}/extras.json','w'),ensure_ascii=False)
if prev_rows!=og_rows: print('open_guess changed:',json.dumps(prev_rows,ensure_ascii=False),'->',json.dumps(og_rows,ensure_ascii=False))
else: print('open_guess unchanged:',', '.join(f"{r['symbol']} {r['side']} {r['qty_est']}" for r in og_rows) or 'none')

# ---------- 5. recent 1h klines for the featured symbol(s) ----------
syms={r['symbol'] for r in og_rows}
st=L(f'{SD}/latest_state.json',{}) or {}
if st.get('featured'): syms.add(st['featured']['symbol'])
PROX={'https':'socks5h://127.0.0.1:1088'}
for sym in sorted(syms):
    f=f'{SD}/klines/1h/{sym}.csv'
    if not os.path.exists(f): W(f'no 1h klines for {sym}'); continue
    with open(f) as fh:
        rd=csv.reader(fh); hdr=next(rd); d={int(r[0]):r for r in rd}
    try:
        rr=requests.get('https://fapi.binance.com/fapi/v1/klines',params={'symbol':sym,'interval':'1h','startTime':int(max(d)-2*3600e3),'limit':100},proxies=PROX,timeout=20)
        rows=rr.json() if rr.status_code==200 else []
    except Exception as e: rows=[]; W(f'klines {sym}: {e}')
    if not rows:
        try:
            rr=requests.get('https://www.binance.com/fapi/v1/klines',params={'symbol':sym,'interval':'1h','startTime':int(max(d)-2*3600e3),'limit':100},proxies=PROX,timeout=20)
            rows=rr.json() if rr.status_code==200 else []
        except Exception as e: W(f'klines fallback {sym}: {e}')
    if isinstance(rows,list) and rows:
        n0=len(d)
        for r in rows: d[int(r[0])]=[str(x) for x in [r[0],r[1],r[2],r[3],r[4],r[5],r[7],r[8],r[9]]]
        with open(f,'w',newline='') as fh:
            w=csv.writer(fh); w.writerow(hdr)
            for k in sorted(d): w.writerow(d[k])
        print(f'klines 1h {sym}: +{len(d)-n0} bars, last close {d[max(d)][4]}')
    else: W(f'klines {sym} not refreshed')

# ---------- 6. latest.py ----------
import subprocess
rc=subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'latest.py')],capture_output=True,text=True)
print(rc.stdout.strip())
if rc.returncode: W('latest.py failed: '+rc.stderr[-300:])

# ---------- 7. summary lead margin/aum ----------
if detail:
    S=L(f'{SD}/summary.json')
    if S and 'lead' in S:
        S['lead']['margin_balance']=float(detail['marginBalance']); S['lead']['aum']=float(detail['aumAmount'])
        if detail.get('copierPnl') not in (None,''): S['lead']['copier_pnl']=float(detail['copierPnl'])
        json.dump(S,open(f'{SD}/summary.json','w'),ensure_ascii=False,indent=1)

# ---------- 8. serve (only the files the hourly refresh owns) ----------
def mini(src,dst=None):
    o=json.load(open(f'{SD}/{src}')); json.dump(o,open(f'{R}/data/{dst or src}','w'),ensure_ascii=False,separators=(',',':'))
mini('latest.json'); mini('extras.json')
if detail:
    s=json.load(open(f'{R}/data/summary.json')); src=json.load(open(f'{SD}/summary.json'))
    for k in ('margin_balance','aum','copier_pnl'):
        if k in src['lead']: s['lead'][k]=src['lead'][k]
    json.dump(s,open(f'{R}/data/summary.json','w'),ensure_ascii=False,separators=(',',':'))
print(f'NEW_CLOSED={len(new_closed)}')
for r in new_closed:
    print(f"  closed {r['symbol']} {r['side']} {sgt(r['opened'])} -> {sgt(r['closed'])} SGT PnL {float(r['closingPnl']):+,.0f}")
print(f'WARNINGS={len(warn)}')
