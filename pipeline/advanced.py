#!/usr/bin/env python3
"""Precompute advanced, bilingual-ready analytics for the Ouyang and comparison pages."""
import os, json, math, time, datetime as D, statistics, tempfile, bisect, collections, sys

SD=os.environ.get('AOYING_DATA','/workspace/aoying/site-data')
R=os.environ.get('AOYING_REPO','/workspace/aoying/site-repo')
DAY=86400000
TZ=D.timezone(D.timedelta(hours=8))
ALIAS={'ANTHROPIC':'ANT','SKHY':'SKHYNIX'}

def n(x):
    try:
        if x is None or x=='' or isinstance(x,bool):return None
        v=float(x)
        return v if math.isfinite(v) else None
    except (TypeError,ValueError):return None

def rd(x,d=2):
    return None if x is None else round(x,d)

def load(path,default=None,required=False):
    try:
        with open(path) as f:return json.load(f)
    except FileNotFoundError:
        if required:raise
        return default

def save(path,obj):
    os.makedirs(os.path.dirname(path),exist_ok=True)
    fd,tmp=tempfile.mkstemp(dir=os.path.dirname(path),prefix='.advanced-')
    try:
        with os.fdopen(fd,'w') as f:
            json.dump(obj,f,ensure_ascii=False,separators=(',',':'),allow_nan=False)
        os.chmod(tmp,0o644)
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp):os.remove(tmp)

def parse(s):
    if not s:return None
    s=str(s).replace(' ','T')
    if len(s)==10:s+='T00:00:00'
    return int(D.datetime.fromisoformat(s).replace(tzinfo=TZ).timestamp()*1000)

def day(t):return D.datetime.fromtimestamp(t/1000,TZ).strftime('%Y-%m-%d')
def norm(a):
    a=str(a or '')
    return ALIAS.get(a,a)

def pub(name,default=None,required=False):
    return load(f'{R}/data/{name}.json',default,required)

def stats(rows):
    vals=[r['pnl'] for r in rows if n(r.get('pnl')) is not None]
    wins=sum(v>0 for v in vals)
    return dict(n=len(rows),wins=wins,win=rd(wins/len(vals),6) if vals else None,
                pnl=rd(sum(vals)),avg=rd(sum(vals)/len(vals)) if vals else None)

def closed_trades(oy):
    A=[];O=[]
    for i,t in enumerate(pub('trades_table',required=True)):
        A.append(dict(id='ab-'+str(t.get('position_id') or i),asset=norm(t.get('asset')),side=t.get('side'),
            opened=parse(t.get('opened_sgt')) if t.get('opened_sgt') else t.get('opened_ms'),
            closed=parse(t.get('closed_sgt')) if t.get('closed_sgt') else t.get('closed_ms'),
            pnl=n(t.get('pnl_usdt')),lever=n(t.get('leverage')),hold=n(t.get('hold_hours')),
            notional=abs(n(t.get('notional_usdt')) or 0),ex='Binance',open=False,
            symbol=t.get('symbol')))
    for i,t in enumerate((pub('okx',{}) or {}).get('positions') or []):
        A.append(dict(id='ao-'+str(t.get('pos_id') or i),asset=norm(t.get('lead_asset') or t.get('asset')),side=t.get('side'),
            opened=t.get('opened_ms'),closed=t.get('closed_ms'),pnl=n(t.get('pnl')),lever=n(t.get('lever')),
            hold=n(t.get('hold_h')),notional=abs(n(t.get('notional')) or 0),ex='OKX',open=False))
    for i,t in enumerate((oy.get('okx') or {}).get('positions') or []):
        size=t.get('closed_notional')
        if size is None:size=t.get('notional')
        O.append(dict(id='o-'+str(t.get('id') or i),asset=norm(t.get('asset')),side=t.get('side'),
            opened=t.get('opened_ms'),closed=t.get('closed_ms'),pnl=n(t.get('pnl')),lever=n(t.get('lever')),
            hold=n(t.get('hold_h')),notional=abs(n(size) or 0),ex='OKX',open=False,
            contract=t.get('contract'),partial=t.get('close_type')=='partClose'))
    return A,O

def open_trades(oy,now):
    A=[];O=[]
    ex=pub('extras',{}) or {}
    lt=pub('latest',{}) or {}
    rows=(ex.get('open_guess') or {}).get('rows') or []
    if 'open_guess' not in ex and lt.get('show') and lt.get('mode')=='open':rows=[lt]
    for i,p in enumerate(rows):
        if not p.get('qty_est') or not p.get('avg_entry_est') or not p.get('first_order_sgt'):continue
        A.append(dict(id=f'ab-open-{i}',asset=norm(str(p.get('symbol','')).removesuffix('USDT')),
            side='Short' if str(p.get('side')).lower().startswith('s') else 'Long',
            opened=parse(p['first_order_sgt']),closed=None,pnl=None,
            notional=abs(n(p.get('notional_est')) or 0),ex='Binance',open=True,inferred=True))
    for i,p in enumerate((pub('okx',{}) or {}).get('open_positions') or []):
        pos=n(p.get('pos')) or 0
        if not pos or not n(p.get('cTime')):continue
        ps=p.get('posSide')
        A.append(dict(id=f'ao-open-{i}',asset=norm(str(p.get('instId','')).split('-')[0]),
            side='Short' if ps=='short' else 'Long' if ps=='long' else 'Long' if pos>0 else 'Short',
            opened=int(p['cTime']),closed=None,pnl=None,notional=abs(n(p.get('notionalUsd')) or 0),
            ex='OKX',open=True))
    for i,p in enumerate((oy.get('okx') or {}).get('open_positions') or []):
        if not p.get('opened_ms'):continue
        qty=n(p.get('qty'));entry=n(p.get('entry'))
        size=abs(qty*entry) if p.get('contract')!='inverse' and qty is not None and entry else abs(n(p.get('notional')) or 0)
        O.append(dict(id='o-open-'+str(p.get('id') or i),asset=norm(p.get('asset')),side=p.get('side'),
            opened=p['opened_ms'],closed=None,pnl=None,notional=size,ex='OKX',open=True))
    return A,O

def cost_row(rows):
    """Sum only disclosed components. A missing component is never treated as zero."""
    out=dict(n=len(rows))
    for k in ['gross','fee','funding','net']:
        vals=[n(r.get(k)) for r in rows]
        known=[v for v in vals if v is not None]
        out[k]=rd(sum(known)) if rows and len(known)==len(rows) else None
        out[k+'_n']=len(known)
    if all(out[k] is not None for k in ['gross','fee','funding','net']):
        out['other']=rd(out['net']-out['gross']-out['fee']-out['funding'])
    elif all(out[k] is not None for k in ['gross','fee','net']):
        out['other']=rd(out['net']-out['gross']-out['fee'])
    else:out['other']=None
    g=out['gross']
    for k in ['fee','funding']:
        v=out[k]
        out[k+'_drag']=rd(-v/g,6) if v is not None and g is not None and g>0 else None
    if out['fee'] is not None and out['funding'] is not None:
        cost=-(out['fee']+out['funding'])
        out['cost']=rd(cost)
        out['drag']=rd(cost/g,6) if g is not None and g>0 else None
    else:
        out['cost']=None;out['drag']=None
    turns=[n(r.get('turnover')) for r in rows]
    out['turnover']=rd(sum(turns)) if rows and all(v is not None for v in turns) else None
    out['fee_bps']=rd(-out['fee']/out['turnover']*10000,3) if out['fee'] is not None and out['turnover'] else None
    times=[r['closed'] for r in rows if r.get('closed')]
    out['first']=min(times) if times else None
    out['last']=max(times) if times else None
    return out

def okx_costs(rows,raw,idkey,who):
    rawmap={str(x.get('posId')):x for x in (raw or [])}
    out=[]
    for t in rows:
        ident=str(t.get(idkey))
        src=rawmap.get(ident)
        if who=='ouyang':
            fx=n(t.get('fx'))
            def val(k,rk):
                if src is not None:
                    v=n(src.get(rk))
                    return v*fx if v is not None and fx is not None else None
                return n(t.get(k))
            gross=val('price_pnl','pnl');fee=val('fee','fee');funding=val('funding','fundingFee');net=val('pnl','realizedPnl')
        else:
            def val(k,rk):
                return n(src.get(rk)) if src is not None else n(t.get(k))
            gross=val('price_pnl','pnl');fee=val('fee','fee');funding=val('funding','fundingFee');net=val('pnl','realizedPnl')
        out.append(dict(gross=gross,fee=fee,funding=funding,net=net,closed=t.get('closed_ms'),
                        contract=t.get('contract'),partial=t.get('close_type')=='partClose'))
    return out

def binance_costs(A):
    fills=load(f'{SD}/raw/master/trade-history.json',None)
    if fills is None:
        fills=(load(f'{SD}/raw/trade-history.json',{}) or {}).get('rows') or []
    fills=[f for f in fills if n(f.get('time')) is not None]
    by=collections.defaultdict(list)
    for f in fills:by[(f.get('symbol'),str(f.get('positionSide','')).upper())].append(f)
    for v in by.values():v.sort(key=lambda f:f['time'])
    times={k:[f['time'] for f in v] for k,v in by.items()}
    f0=min((f['time'] for f in fills),default=None)
    covered={}
    for t in A:
        if t['ex']!='Binance' or f0 is None or t['opened']<f0:continue
        k=(t.get('symbol'),str(t.get('side','')).upper())
        ts=times.get(k,[])
        lo=bisect.bisect_left(ts,t['opened']-1000);hi=bisect.bisect_right(ts,t['closed']+1000)
        fs=by.get(k,[])[lo:hi]
        if not fs:continue
        fee=[n(f.get('fee')) if f.get('feeAsset') in ('USDT','USDC','USD') else None for f in fs]
        gross=[n(f.get('realizedProfit')) if f.get('realizedProfitAsset','USDT') in ('USDT','USDC','USD') else None for f in fs]
        turn=[n(f.get('quantity')) if f.get('quantityAsset','USDT') in ('USDT','USDC','USD') else None for f in fs]
        covered[t['id']]=dict(gross=sum(gross) if all(v is not None for v in gross) else None,
            fee=sum(fee) if all(v is not None for v in fee) else None,funding=None,net=t['pnl'],
            turnover=sum(abs(v) for v in turn) if all(v is not None for v in turn) else None,closed=t['closed'])
    valid=[f for f in fills if n(f.get('fee')) is not None and f.get('feeAsset') in ('USDT','USDC','USD')]
    fillinfo=dict(n=len(fills),fee_n=len(valid),fee=rd(sum(float(f['fee']) for f in valid)) if valid else None,
                  first=f0,last=max((f['time'] for f in fills),default=None))
    return covered,fillinfo

def lev_bucket(v):
    if v is None or v<=0:return 'unknown'
    if v<=3:return 'l3'
    if v<=5:return 'l5'
    if v<=10:return 'l10'
    return 'l10p'

def hold_bucket(v):
    if v is None or v<0:return 'unknown'
    for lim,key in [(1,'h1'),(6,'h6'),(24,'d1'),(72,'d3'),(168,'d7')]:
        if v<lim:return key
    return 'd7p'

def attribution(A,O):
    counts=collections.Counter(t['asset'] for t in A+O)
    others=[a for a,_ in sorted(counts.items(),key=lambda x:(-x[1],x[0])) if a not in ('BTC','ETH')]
    major=['BTC','ETH']+others[:5]
    def asset(t):return t['asset'] if t['asset'] in major else '__other'
    dims={}
    for dim,fn,keys in [
        ('asset',asset,major+(['__other'] if len(others)>5 else [])),
        ('lever',lambda t:lev_bucket(t['lever']),['l3','l5','l10','l10p']),
        ('hold',lambda t:hold_bucket(t['hold']),['h1','h6','d1','d3','d7','d7p'])]:
        ga=collections.defaultdict(list);go=collections.defaultdict(list)
        for t in A:ga[fn(t)].append(t)
        for t in O:go[fn(t)].append(t)
        ks=list(keys)
        if ('unknown' in ga or 'unknown' in go) and 'unknown' not in ks:ks.append('unknown')
        dims[dim]=[dict(key=k,a=stats(ga[k]),o=stats(go[k])) for k in ks]
    def best(dim,who):
        rows=[r for r in dims[dim] if r[who]['n']]
        if not rows:return dict(best=None,worst=None)
        b=max(rows,key=lambda r:r[who]['pnl']);w=min(rows,key=lambda r:r[who]['pnl'])
        return dict(best=dict(key=b['key'],pnl=b[who]['pnl']) if b[who]['pnl']>0 else None,
                    worst=dict(key=w['key'],pnl=w[who]['pnl']) if w[who]['pnl']<0 else None)
    return dict(dims=dims,total=dict(a=stats(A),o=stats(O)),
                highlights={dim:{who:best(dim,who) for who in ['a','o']} for dim in dims})

class Series:
    def __init__(self,pts):
        m={}
        for t,v in pts:
            if n(t) is not None and n(v) is not None:m[int(t)]=float(v)
        self.t=sorted(m);self.v=[m[t] for t in self.t]
    def at(self,t):
        if not self.t:return None
        if t<=self.t[0]:return self.v[0] if t==self.t[0] else None
        if t>=self.t[-1]:return self.v[-1] if t==self.t[-1] else None
        i=bisect.bisect_right(self.t,t)-1
        if self.t[i]==t:return self.v[i]
        a,b=self.t[i],self.t[i+1]
        return self.v[i]+(self.v[i+1]-self.v[i])*(t-a)/(b-a)

def ouyang_series(oy,ex,archive):
    curves=((oy.get(ex) or {}).get('curves') or {})
    allp=(curves.get('all') or {}).get('points') or []
    base=Series((p['t'],p.get('pnl')) for p in allp)
    roi=Series((p['t'],p.get('roi')) for p in allp)
    pnlmap=dict(zip(base.t,base.v))
    # Merge higher-resolution periods onto the all-time basis.
    for key in ['90d','30d']:
        recent=(curves.get(key) or {}).get('points') or []
        if not recent:continue
        rs=Series((p['t'],p.get('pnl')) for p in recent)
        if not base.t:
            pnlmap.update(zip(rs.t,rs.v));continue
        common=[t for t in rs.t if t in pnlmap]
        if common:
            anchor=common[-1]
        else:
            candidates=[t for t in rs.t if base.t[0]<=t<=base.t[-1]]
            if not candidates:continue
            anchor=candidates[-1]
        bv=base.at(anchor)
        if bv is None:continue
        offset=bv-rs.at(anchor)
        for t,v in zip(rs.t,rs.v):pnlmap[t]=v+offset
    # Preserve previously observed daily points after they leave the rolling exchange windows.
    saved=archive.setdefault(ex,{})
    current=Series(pnlmap.items())
    for ts,v in saved.items():
        t=int(ts)
        if t not in pnlmap:pnlmap[t]=v
    merged=Series(pnlmap.items())
    # Store only actual observations supplied by the exchange, never interpolated values.
    actual=set(base.t)
    for key in ['90d','30d']:
        actual.update(int(p['t']) for p in (curves.get(key) or {}).get('points') or [])
    start=parse('2026-05-25')
    for t,v in zip(current.t,current.v):
        if t>=start and t in actual:
            # Keep daily boundary observations; intraday latest snapshots change every hour.
            dt=D.datetime.fromtimestamp(t/1000,TZ)
            if dt.minute==0 and dt.second==0 and dt.hour in (0,8):
                saved[str(t)]=rd(v)
    return merged,roi

def metrics(ts,vals,returns):
    daily=[vals[i]-vals[i-1] for i in range(1,len(vals))]
    rolling=[]
    for i in range(30,len(vals)):
        rolling.append(dict(t=ts[i],v=rd(vals[i]-vals[i-30])))
    peak=vals[0];peak_i=0;maxdd=0;dd_peak=0;dd_trough=0
    longest=0;long_start=0;long_end=0
    under_start=None
    draw=[]
    for i,v in enumerate(vals):
        if v>=peak-1e-8:
            if under_start is not None:
                length=(ts[i]-ts[under_start])/DAY
                if length>longest:longest=length;long_start=under_start;long_end=i
                under_start=None
            peak=max(peak,v);peak_i=i
        else:
            if under_start is None:under_start=peak_i
        dd=v-peak
        draw.append(dict(t=ts[i],v=rd(dd)))
        if dd<maxdd:maxdd=dd;dd_peak=peak_i;dd_trough=i
    current=0
    if under_start is not None:
        current=(ts[-1]-ts[under_start])/DAY
        if current>longest:longest=current;long_start=under_start;long_end=len(ts)-1
    total=vals[-1]-vals[0]
    positive=sum(p['v']>0 for p in rolling)
    validret=[r for r in returns if r is not None]
    return dict(total=rd(total),rolling=rolling,drawdown=draw,
        windows=len(rolling),positive=positive,positive_rate=rd(positive/len(rolling),6) if rolling else None,
        best30=max((p['v'] for p in rolling),default=None),worst30=min((p['v'] for p in rolling),default=None),
        median30=rd(statistics.median(p['v'] for p in rolling)) if rolling else None,
        daily_vol=rd(statistics.stdev(daily)) if len(daily)>1 else None,
        daily_return_vol=rd(statistics.stdev(validret),6) if len(validret)>1 and len(validret)==len(returns) else None,
        max_dd=rd(maxdd),return_dd=rd(total/abs(maxdd),4) if maxdd<0 else None,
        dd_peak=ts[dd_peak] if maxdd<0 else None,dd_trough=ts[dd_trough] if maxdd<0 else None,
        longest_under=rd(longest,1),longest_start=ts[long_start] if longest else None,
        longest_end=ts[long_end] if longest else None,current_under=rd(current,1),
        positive_days=rd(sum(d>0 for d in daily)/len(daily),6) if daily else None)

def stability(oy,archive,now):
    start=parse('2026-06-03')
    bd=(pub('equity_curve',{}) or {}).get('binance_daily') or {}
    ap=[(int(p['dateTime']),p['value']) for p in bd.get('pnl_180d') or []]
    ar=[(int(p['dateTime']),float(p['value'])/100) for p in bd.get('roi_180d') or [] if n(p.get('value')) is not None]
    if ap and ap[0][0]>start:
        ap.insert(0,(start,0));ar.insert(0,(start,0))
    A=Series(ap);AR=Series(ar)
    OO,OR=ouyang_series(oy,'okx',archive)
    OB,BR=ouyang_series(oy,'binance',archive)
    if not all(s.t for s in [A,OO,OB]):raise ValueError('missing account curve')
    end=min(A.t[-1],OO.t[-1],OB.t[-1],now)
    # Equal 24-hour intervals at 00:00 UTC+8; start at the common June 3 baseline.
    ts=[]
    t=start
    while t<=end:
        ts.append(t);t+=DAY
    if len(ts)<2:raise ValueError('insufficient daily curve')
    series={'a':A,'oo':OO,'ob':OB}
    values={}
    for k,s in series.items():
        base=s.at(ts[0])
        if base is None:raise ValueError('curve does not cover start: '+k)
        values[k]=[s.at(t)-base for t in ts]
    values['o']=[a+b for a,b in zip(values['oo'],values['ob'])]

    def roi_returns(s):
        out=[]
        for i in range(1,len(ts)):
            a=s.at(ts[i-1]);b=s.at(ts[i])
            out.append((1+b)/(1+a)-1 if a is not None and b is not None and 1+a>0 else None)
        return out

    # Ouyang Binance all-time ROI uses a different denominator; use prior-day margin balance.
    bcurves=((oy.get('binance') or {}).get('curves') or {})
    balances={}
    for k in ['all','90d','30d']:
        for p in (bcurves.get(k) or {}).get('points') or []:
            if n(p.get('balance')) is not None:balances[int(p['t'])]=p['balance']
    savedb=archive.setdefault('binance_balance',{})
    for t,v in savedb.items():balances.setdefault(int(t),v)
    for t,v in balances.items():
        if t>=parse('2026-05-25'):savedb[str(t)]=v
    BS=Series(balances.items())
    br=[]
    for i in range(1,len(ts)):
        b=BS.at(ts[i-1])
        br.append((values['ob'][i]-values['ob'][i-1])/b if b and b>0 else None)
    rets={'a':roi_returns(AR),'oo':roi_returns(OR),'ob':br,'o':[None]*(len(ts)-1)}
    result={k:metrics(ts,values[k],rets[k]) for k in ['a','o','oo','ob']}
    for k in result:
        recent=[values[k][i]-values[k][i-1] for i in range(max(1,len(ts)-90),len(ts))]
        result[k]['daily_vol_90']=rd(statistics.stdev(recent)) if len(recent)>1 else None

    coverage={}
    for k,s in series.items():
        gaps=[]
        for i in range(1,len(s.t)):
            a,b=s.t[i-1],s.t[i]
            if b>ts[0] and a<ts[-1] and b-a>DAY*1.5:
                gaps.append(dict(start=max(a,ts[0]),end=min(b,ts[-1]),days=rd((b-a)/DAY,1)))
        coverage[k]=dict(last=s.t[-1],gaps=len(gaps),max_gap=max((g['days'] for g in gaps),default=0),
                         gap_end=max((g['end'] for g in gaps),default=None))
    return dict(start=ts[0],end=ts[-1],days=len(ts)-1,series=result,coverage=coverage)

def signed(t):
    if t.get('side')=='Long':return t.get('notional') or 0
    if t.get('side')=='Short':return -(t.get('notional') or 0)
    return 0

def direction(v):
    return 'Long' if v>1e-6 else 'Short' if v< -1e-6 else 'Flat'

def relation(a,b):
    da,db=direction(a),direction(b)
    if da=='Flat' or db=='Flat':
        if da=='Flat' and db=='Flat':return 'none'
        return 'a_only' if db=='Flat' else 'o_only'
    return 'same' if da==db else 'opposite'

def compact_trade(t):
    d={k:t.get(k) for k in ['id','asset','side','opened','closed','pnl','ex','open','inferred']}
    if t.get('partial'):d['partial']=True
    return d

def overlap_window(A,O,start,end):
    def active_list(rows):
        out=[]
        for t in rows:
            if not t.get('opened') or t.get('side') not in ('Long','Short'):continue
            e=end if t['open'] else t.get('closed')
            if not e or e<=start or t['opened']>=end or e<=t['opened']:continue
            out.append(t)
        return out
    A=active_list(A);O=active_list(O)
    assets=sorted(set(t['asset'] for t in A)|set(t['asset'] for t in O))
    result={}
    total_time=dict(same=0,opposite=0)
    total_groups={c:{'a':{},'o':{}} for c in ['same','opposite']}
    total_days=collections.Counter()
    for asset in assets:
        aa=[t for t in A if t['asset']==asset];oo=[t for t in O if t['asset']==asset]
        events=collections.defaultdict(list)
        for who,rows in [(0,aa),(1,oo)]:
            for t in rows:
                s=max(start,t['opened']);e=min(end,end if t['open'] else t['closed'])
                events[s].append((who,signed(t)));events[e].append((who,-signed(t)))
        times=sorted(set(events)|{start,end})
        net=[0.0,0.0];dur=dict(same=0,opposite=0)
        segments=[]
        for i,t in enumerate(times[:-1]):
            for who,v in events.get(t,[]):net[who]+=v
            # Remove floating-point residue.
            for who in (0,1):
                if abs(net[who])<0.01:net[who]=0.0
            rel=relation(net[0],net[1])
            nxt=times[i+1]
            if rel in dur:dur[rel]+=nxt-t
            segments.append((t,nxt,net[0],net[1],rel))
        segstarts=[s[0] for s in segments]

        def at(t):
            i=bisect.bisect_right(segstarts,t)-1
            if i<0:return (0,0,'none')
            s=segments[i]
            return s[2],s[3],s[4]

        daily=[];daycounts=collections.Counter()
        d=parse(day(start))
        while d<end:
            sample=min(d+DAY-1,end-1)
            if sample>=start:
                a,o,rel=at(sample)
                daily.append([day(d),round(a),round(o),rel])
                daycounts[rel]+=1
            d+=DAY

        groups={c:{'a':{},'o':{}} for c in ['same','opposite']}
        pairs=[]
        # Classify overlap by each pair's own directions, then aggregate unique trades.
        for a in aa:
            for o in oo:
                s=max(start,a['opened'],o['opened'])
                e=min(end,end if a['open'] else a['closed'],end if o['open'] else o['closed'])
                if e<=s:continue
                c='same' if a['side']==o['side'] else 'opposite'
                groups[c]['a'][a['id']]=a;groups[c]['o'][o['id']]=o
                total_groups[c]['a'][a['id']]=a;total_groups[c]['o'][o['id']]=o
                pairs.append(dict(asset=asset,rel=c,start=s,end=e,hours=rd((e-s)/3600000,2),
                                  a=compact_trade(a),o=compact_trade(o)))
        pairs.sort(key=lambda p:p['start'],reverse=True)
        total=dur['same']+dur['opposite']
        outcomes={}
        for c in ['same','opposite']:
            outcomes[c]={}
            for who in ['a','o']:
                rows=list(groups[c][who].values())
                outcomes[c][who]=dict(**stats([r for r in rows if not r['open']]),open=sum(r['open'] for r in rows))
        result[asset]=dict(same_h=rd(dur['same']/3600000,2),opposite_h=rd(dur['opposite']/3600000,2),
            same_rate=rd(dur['same']/total,6) if total else None,
            opposite_rate=rd(dur['opposite']/total,6) if total else None,
            outcomes=outcomes,daily=daily,daycounts=dict(daycounts),pairs=pairs,
            a_n=len(aa),o_n=len(oo))
        for c in total_time:total_time[c]+=dur[c]
    order=sorted(assets,key=lambda a:(0 if a=='BTC' else 1 if a=='ETH' else 2,
                  -(result[a]['same_h']+result[a]['opposite_h']),a))
    total=sum(total_time.values())
    outcomes={}
    for c in ['same','opposite']:
        outcomes[c]={}
        for who in ['a','o']:
            rows=list(total_groups[c][who].values())
            outcomes[c][who]=dict(**stats([r for r in rows if not r['open']]),open=sum(r['open'] for r in rows))
    return dict(start=start,end=end,assets=order,by_asset=result,
        total=dict(same_h=rd(total_time['same']/3600000,2),opposite_h=rd(total_time['opposite']/3600000,2),
        same_rate=rd(total_time['same']/total,6) if total else None,
        opposite_rate=rd(total_time['opposite']/total,6) if total else None,outcomes=outcomes))

def build():
    now=int(time.time()*1000)
    oy=load(f'{SD}/ouyang.json',None)
    if oy is None:oy=pub('ouyang',required=True)
    A,O=closed_trades(oy)
    A=[t for t in A if t.get('opened') and t.get('closed')]
    O=[t for t in O if t.get('opened') and t.get('closed')]
    summary=pub('summary',{}) or {}
    lead=(summary.get('lead') or {}).get('start_sgt') or '2026-06-03'
    since=parse(lead[:10])
    periods={'all':(0,now),'since':(since,now),'30d':(now-30*DAY,now),'90d':(now-90*DAY,now)}
    ao_raw=load(f'{SD}/raw/okx/position_history.json',[])
    oy_raw=load(f'{SD}/raw/ouyang_history.json',[])
    aok=okx_costs((pub('okx',{}) or {}).get('positions') or [],ao_raw,'pos_id','aoying')
    ook=okx_costs((oy.get('okx') or {}).get('positions') or [],oy_raw,'id','ouyang')
    covered,fillinfo=binance_costs(A)
    out=dict(version=1,generated_ms=now,periods={},sources=dict(
        ouyang_okx=(oy.get('okx') or {}).get('last_ok_sgt'),
        ouyang_binance=(oy.get('binance') or {}).get('last_ok_sgt'),
        aoying=summary.get('data_as_of_sgt'),
        stale=dict(ouyang_okx=bool((oy.get('okx') or {}).get('stale')),
                   ouyang_binance=bool((oy.get('binance') or {}).get('stale')),
                   aoying_okx=bool((pub('okx',{}) or {}).get('stale')))))
    for key,(s,e) in periods.items():
        sel=lambda rows:[r for r in rows if r.get('closed') is not None and s<=r['closed']<=e]
        a=sel(A);o=sel(O)
        ab=[t for t in a if t['ex']=='Binance']
        ok=[r for r in sel(ook)]
        costs=dict(
            a_binance=cost_row([dict(net=t['pnl'],closed=t['closed']) for t in ab]),
            a_binance_covered=cost_row([covered[t['id']] for t in ab if t['id'] in covered]),
            a_okx=cost_row(sel(aok)),
            o_okx=cost_row(ok),
            o_linear=cost_row([r for r in ok if r.get('contract')=='linear']),
            o_inverse=cost_row([r for r in ok if r.get('contract')=='inverse']))
        out['periods'][key]=dict(start=s or None,end=e,costs=costs,attribution=attribution(a,o))
    out['fills']=fillinfo
    archive_path=f'{SD}/advanced_curve_archive.json'
    archive=load(archive_path,{}) or {}
    out['stability']=stability(oy,archive,now)
    ao,oo=open_trades(oy,now)
    full=(pub('extras',{}) or {}).get('full') or {}
    detail=parse(full.get('window_start') or '2026-07-31')
    out['overlap']={
        'detail':overlap_window(A+ao,O+oo,detail,now),
        'since':overlap_window(A+ao,O+oo,since,now)}
    save(archive_path,archive)
    save(f'{R}/data/advanced.json',out)
    return out

if __name__=='__main__':
    try:
        d=build()
        print('advanced analytics built:',len(d['periods']),'periods;',len(d['overlap']['detail']['assets']),'assets')
    except Exception as e:
        print('WARN: advanced analytics not refreshed; keeping previous data:',repr(e))
        sys.exit(1)
