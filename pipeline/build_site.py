"""Copy analysis outputs into the static site repo (minified), incl. per-trade kline files."""
import json, os, shutil, glob
import pandas as pd
SD='/workspace/aoying/site-data'; R='/workspace/aoying/site-repo'
os.makedirs(f'{R}/data/k',exist_ok=True); os.makedirs(f'{R}/downloads',exist_ok=True)
def mini(src,dst=None):
    o=json.load(open(f'{SD}/{src}')); json.dump(o,open(f'{R}/data/{dst or src}','w'),ensure_ascii=False,separators=(',',':'))
for f in ['summary','equity_curve','histograms','indicator_stats','hypotheses_stats','trades_table','x_posts','copier_sim','x_timing','extras','latest']:
    mini(f+'.json')
# v7: OKX public profile (separate scope) + hand-curated self-disclosures; optional, never block the build
for f in ['okx','disclosures']:
    try: mini(f+'.json')
    except Exception as e: print('WARN site data',f,e)
# Independent Ouyang data: publish atomically and never block the Aoying build.
try:
    if os.path.exists(f'{SD}/ouyang.json'):
        _oy=json.load(open(f'{SD}/ouyang.json'))
        try:
            import sys as _ds
            _ddir=os.path.dirname(os.path.abspath(__file__))
            if _ddir not in _ds.path:_ds.path.insert(0,_ddir)
            import ouyang_deep as _od
            _od.attach(_oy)
            import ouyang as _om
            _om.save(f'{SD}/ouyang.json',_oy)
        except Exception as e:print('WARN Ouyang deep analysis',e)
        _tmp=f'{R}/data/.ouyang.json.tmp'
        with open(_tmp,'w') as _fh:json.dump(_oy,_fh,ensure_ascii=False,separators=(',',':'))
        os.replace(_tmp,f'{R}/data/ouyang.json')
except Exception as e: print('WARN site data ouyang',e)
# v6: coverage meta for the site (reported fill total from the raw endpoint meta)
try:
    _fr=json.load(open(f'{SD}/raw/trade-history.json')); _ft=max(int(x.get('total') or 0) for x in _fr['meta'])
    _s=json.load(open(f'{R}/data/summary.json')); _s['coverage']=dict(fills_reported_total=_ft); json.dump(_s,open(f'{R}/data/summary.json','w'),ensure_ascii=False,separators=(',',':'))
except Exception as e: print('WARN coverage meta',e)
O=json.load(open(f'{SD}/orders.json')); m={}
for o in O:
    if o['position_id']: m.setdefault(o['position_id'],[]).append([o['order_ms'],o['action'],o['type'],o['avg_price'],round(o['qty'],4),o['side']])
json.dump(m,open(f'{R}/data/order_markers.json','w'),separators=(',',':'))
for f in ['positions','orders','fills','transfers']: shutil.copy(f'{SD}/{f}.csv',f'{R}/downloads/{f}.csv')
for f in ['analysis_zh.md','analysis_en.md']: shutil.copy(f'{SD}/{f}',f'{R}/downloads/{f}')
# per-trade klines
P=json.load(open(f'{SD}/positions.json')); cache={}
def K(sym,iv):
    if (sym,iv) not in cache:
        f=f'{SD}/klines/{iv}/{sym}.csv'; cache[(sym,iv)]=pd.read_csv(f) if os.path.exists(f) else None
    return cache[(sym,iv)]
keep=set()
for p in P:
    rec={}
    o,c=p['opened_ms'],p['closed_ms']; hold=c-o
    wins={'1h':(o-48*3.6e6,c+24*3.6e6),'5m':(o-6*3.6e6,min(c,o+24*3.6e6)+3*3.6e6)}
    if hold<=6*3.6e6: wins['1m']=(o-90*60e3,c+90*60e3)
    for iv,(a,b) in wins.items():
        d=K(p['symbol'],iv)
        if d is None: continue
        d=d[(d.open_time>=a)&(d.open_time<=b)]
        if iv=='1m' and len(d)<(b-a)/60e3*0.8: continue
        rec[iv]=[[int(r[0]),*[float(x) for x in r[1:6]]] for r in d[['open_time','open','high','low','close','volume']].values.tolist()]
    fn=f"{p['position_id']}.json"; keep.add(fn)
    json.dump(dict(symbol=p['symbol'],side=p['side'],opened_ms=o,closed_ms=c,avg_entry=p['avg_entry'],avg_exit=p['avg_exit'],bars=rec),open(f'{R}/data/k/{fn}','w'),separators=(',',':'))
for f in glob.glob(f'{R}/data/k/*.json'):
    if os.path.basename(f) not in keep: os.remove(f)
if os.path.exists(f'{R}/data/trade_klines.json'): os.remove(f'{R}/data/trade_klines.json')
print('site data built:',len(keep),'trades')

# ---- v3: posts x trades
import os as _os
pt=json.load(open(f'{SD}/posts_trades.json'))
json.dump(pt,open(f'{R}/data/posts_trades.json','w'),ensure_ascii=False,separators=(',',':'))
allp=json.load(open(f'{SD}/x_posts_all.json'))
slim=[dict(id=p['id'],url=p['url'],created_sgt=p['created_sgt'],text=p['text'],metrics={k:p['metrics'].get(k) for k in ('like_count','impression_count')},
           cls=p['cls'],dir=p['dir'],symbols=p['symbols'],reply=p['is_reply'],strategy_relevant=p['cls']!='O') for p in allp]
json.dump(slim,open(f'{R}/data/x_posts.json','w'),ensure_ascii=False,separators=(',',':'))
_os.makedirs(f'{R}/data/px',exist_ok=True)
for f in _os.listdir(f'{R}/data/px'): _os.remove(f'{R}/data/px/{f}')
from collections import Counter as _C
cnt=_C(r['sym'] for r in pt['state_rows'])
PXS=[s for s,n in cnt.most_common() if n>=3]
t0=min(p['ts'] for p in allp)-2*86400000
pos_all=[r for r in json.load(open(f'{SD}/raw/master/position-history.json')) if r.get('closed')]
for s in PXS:
    f=f'{SD}/klines/1h/{s}.csv'
    if not _os.path.exists(f): continue
    bars=[]
    for i,line in enumerate(open(f)):
        if i==0: continue
        a=line.split(',');t=int(a[0])
        if t<t0: continue
        bars.append([t//1000]+[float('%.6g'%float(x)) for x in a[1:5]])
    ps=[dict(o=r['opened']//1000,c=r['closed']//1000,side=1 if r['side'].lower().startswith('l') else -1,pnl=round(float(r['closingPnl'])),e=float('%.6g'%float(r['avgCost'])),x=float('%.6g'%float(r['avgClosePrice']))) for r in pos_all if r['symbol']==s]
    exp={'SKHYNIXUSDT','SNDKUSDT','MUUSDT'}
    po=[dict(t=p['ts']//1000,id=p['id'],cls=p['cls'],dir=p['dir'],sgt=p['created_sgt'],text=p['text'][:220],url=p['url']) for p in allp if p['labeled'] and (s in p['symbols'] or (s in exp and 'STORAGE' in p['symbols']))]
    json.dump(dict(symbol=s,bars=bars,positions=ps,posts=po),open(f'{R}/data/px/{s}.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(PXS,open(f'{R}/data/px/_index.json','w'))
print('px symbols',PXS)
# Advanced analytics are independent: failure keeps the previously published analysis.
try:
    import subprocess as _sp, sys as _sys
    _ar=_sp.run([_sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'advanced.py')],
                capture_output=True,text=True,timeout=60)
    print((_ar.stdout+_ar.stderr).strip())
except Exception as e: print('WARN advanced analytics',e)
# v4: cache-bust app assets on every build
import re as _re, time as _t
_ix=f'{R}/index.html'; _h=open(_ix).read(); _v=_t.strftime('%Y%m%d%H%M')
_h=_re.sub(r'assets/app\.(css|js)(\?v=[^"]*)?"',lambda m:f'assets/app.{m.group(1)}?v={_v}"',_h); open(_ix,'w').write(_h)
