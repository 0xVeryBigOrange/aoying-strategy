"""Public OKX profile 10D55B51A3A16F9D ('allincrypto熬鹰资本') -> site-data/okx.json
The site combines these OKX figures with the Binance lead account in the cross-exchange totals at the top
(computed in app.js from okx.json); per-trade strategy statistics elsewhere stay Binance lead-only.
Fetches OKX public web endpoints (no key): closed position history, trade records, current positions,
asset mix, and the profile page (nickname, bio, overview). On any fetch failure keeps the previous
okx.json, marks it stale and exits 0 with a WARN line, so the Binance nightly update is not blocked."""
import json, os, re, sys, time, datetime as D, urllib.request, urllib.parse
SD='/workspace/aoying/site-data'; RAW=f'{SD}/raw/okx'; OUT=f'{SD}/okx.json'
UID='10D55B51A3A16F9D'; B='https://www.okx.com/priapi/v5/ecotrade/public/community/user'
PAGE=f'https://www.okx.com/zh-hans/copy-trading/account/{UID}'  # ?tab=trade now redirects (301) to /orbit, which lacks profile data
SGT=D.timezone(D.timedelta(hours=8))
sgt=lambda ms:D.datetime.fromtimestamp(int(ms)/1000,SGT).strftime('%Y-%m-%d %H:%M')
now=lambda:D.datetime.now(SGT).strftime('%Y-%m-%d %H:%M')
ASSET_MAP={'ANTHROPIC':'ANT'}   # OKX display name -> Binance lead asset name
os.makedirs(RAW,exist_ok=True)
def get(url,tries=3):
    err=None
    for i in range(tries):
        try:
            r=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Accept-Language':'zh-CN'}),timeout=30)
            return r.read().decode('utf-8')
        except Exception as e: err=e; time.sleep(3*(i+1))
    raise RuntimeError(f'{url}: {err}')
def api(path,**q):
    d=json.loads(get(f'{B}/{path}?'+urllib.parse.urlencode(dict(uniqueName=UID,**q))))
    if str(d.get('code'))!='0' or d.get('data') is None: raise RuntimeError(f'{path}: code={d.get("code")} msg={d.get("msg")}')
    return d['data']
def fetch():
    pos=api('position-history',limit=100)
    # the endpoint returns the full list when it fits; walk older pages defensively if it hits 100
    seen={p['posId'] for p in pos}
    trades=[]; after=None
    for _ in range(40):
        q=dict(limit=100); 
        if after: q['after']=after
        d=api('trade-records',**q)
        new=[t for t in d if t['ordId'] not in {x['ordId'] for x in trades}]
        trades+=new
        if len(d)<100 or not new: break
        after=d[-1]['ordId']
    cur=api('position-current'); asset=api('asset')
    html=get(PAGE)
    prof={}
    m=re.search(r'"leaderAccountInfo":(\{.*?\}),"',html.replace('\\"','"'))
    h=html.replace('\\"','"')
    for k in ['nickName','sign','day','count','countryId']:
        mm=re.search(r'"leaderAccountInfo":\{[^}]*?"'+k+r'":"([^"]*)"',h)
        if mm: prof[k]=mm.group(1)
    ov={}
    mo=re.search(r'"overviewData":\{"ccy":"USDT","equity":"([^"]*)".*?"maxRetreat":"([^"]*)".*?"onboardDuration":"([^"]*)","pnl":"([^"]*)","pnlRatio":"([^"]*)".*?"winRate":"([^"]*)"',h)
    if mo: ov=dict(equity=float(mo.group(1) or 0),max_retreat=mo.group(2),onboard_days=mo.group(3),pnl=float(mo.group(4) or 0),pnl_ratio=mo.group(5),win_rate=mo.group(6))
    for n,o in [('position_history',pos),('trade_records',trades),('position_current',cur),('asset',asset)]:
        json.dump(o,open(f'{RAW}/{n}.json','w'),ensure_ascii=False)
    json.dump(dict(profile=prof,overview=ov),open(f'{RAW}/profile.json','w'),ensure_ascii=False)
    return pos,trades,cur,asset,prof,ov

def st(rows):
    n=len(rows); w=sum(1 for r in rows if r['pnl']>0)
    return dict(n=n,wins=w,win_rate=round(w/n,4) if n else None,pnl=round(sum(r['pnl'] for r in rows)),
                liquidations=sum(1 for r in rows if r['liquidated']),fees=round(sum(r['fee'] for r in rows)),funding=round(sum(r['funding'] for r in rows)))

def build(pos,trades,cur,asset,prof,ov,fetched):
    L=json.load(open(f'{SD}/summary.json'))['lead']; lead_start=L['start_sgt'][:10]
    BP=json.load(open(f'{SD}/positions.json')) if os.path.exists(f'{SD}/positions.json') else []
    E=json.load(open(f'{SD}/extras.json')) if os.path.exists(f'{SD}/extras.json') else {}
    OG=(E.get('open_guess') or {}).get('rows') or []
    rows=[]
    for p in pos:
        name=p.get('displayName') or p['instId'].split('-')[0]
        r=dict(pos_id=p['posId'],inst=p['instId'],asset=name,lead_asset=ASSET_MAP.get(name,name),side='Long' if p['posSide']=='long' else 'Short' if p['posSide']=='short' else p['posSide'],
               lever=float(p.get('lever') or 0),opened_ms=int(p['cTime']),closed_ms=int(p['uTime']),opened_sgt=sgt(p['cTime']),closed_sgt=sgt(p['uTime']),
               open_px=float(p.get('openAvgPx') or 0),close_px=float(p.get('closeAvgPx') or 0),qty=float(p.get('openMaxAmount') or 0),
               notional=round(float(p.get('openMaxAmount') or 0)*float(p.get('ctVal') or 1)*float(p.get('openAvgPx') or 0)),
               pnl=float(p.get('realizedPnl') or 0),price_pnl=round(float(p.get('pnl') or 0)),fee=float(p.get('fee') or 0),funding=float(p.get('fundingFee') or 0),
               close_type=p.get('closeType'),liquidated=p.get('closeType')=='liquidateClose' or str(p.get('liquidationStatus'))=='1')
        r['hold_h']=round((r['closed_ms']-r['opened_ms'])/3.6e6,1)
        # same-asset, same-direction Binance lead positions overlapping in time
        ov_=[b for b in BP if b['asset']==r['lead_asset'] and b['side']==r['side'] and b['opened_ms']<=r['closed_ms'] and b['closed_ms']>=r['opened_ms']]
        r['lead_match']=[dict(position_id=b['position_id'],opened_sgt=b['opened_sgt'][:16],closed_sgt=b['closed_sgt'][:16],pnl=round(b['pnl_usdt']),leverage=b.get('leverage')) for b in ov_]
        if not ov_:
            g=[x for x in OG if x['symbol'].replace('USDT','')==r['lead_asset'] and x['side']==r['side'] and D.datetime.strptime(x['first_order_sgt'],'%Y-%m-%d %H:%M').replace(tzinfo=SGT).timestamp()*1000<=r['closed_ms']]
            if g: r['lead_open_inferred']=dict(first_order_sgt=g[0]['first_order_sgt'],avg_entry_est=g[0]['avg_entry_est'],notional_est=g[0]['notional_est'])
        for k in ('pnl','fee','funding'): r[k]=round(r[k],2)
        rows.append(r)
    rows.sort(key=lambda r:r['closed_ms'],reverse=True)
    lead_ms=int(D.datetime.strptime(lead_start,'%Y-%m-%d').replace(tzinfo=SGT).timestamp()*1000)
    nowms=int(time.time()*1000)
    month=D.datetime.now(SGT).strftime('%Y-%m')
    bym={}
    for r in rows: bym.setdefault(r['closed_sgt'][:7],[]).append(r)
    open_pos=[]
    for c in cur or []:
        for p in c.get('posData') or []: open_pos.append(p)
    first_ms=min((r['opened_ms'] for r in rows),default=None)
    out=dict(ok=True,stale=False,fetched_sgt=fetched,last_ok_sgt=fetched,unique_name=UID,url=f'https://www.okx.com/zh-hans/copy-trading/account/{UID}',
             profile=dict(nickname=prof.get('nickName'),bio=prof.get('sign'),days_on_okx=prof.get('day'),followers=prof.get('count')),
             overview=ov,assets=[dict(currency=a.get('currency'),amount=float(a.get('amount') or 0),percent=a.get('percent')) for a in asset or []],
             open_positions=open_pos,n_trade_records=len(trades),last_trade_sgt=sgt(max(int(t['fillTime']) for t in trades)) if trades else None,
             first_position_sgt=sgt(first_ms) if first_ms else None,lead_start=lead_start,
             stats=dict(all=st(rows),since_lead_start=st([r for r in rows if r['opened_ms']>=lead_ms]),this_month=dict(month=month,**st(bym.get(month,[]))),
                        last30d=st([r for r in rows if r['closed_ms']>=nowms-30*86400e3])),
             monthly=[dict(month=m,**st(v)) for m,v in sorted(bym.items())],
             positions=rows)
    # overlap summary within the lead period
    lp=[r for r in rows if r['opened_ms']>=lead_ms]
    mt=[r for r in lp if r['lead_match'] or r.get('lead_open_inferred')]
    out['overlap']=dict(n_since_lead=len(lp),n_same_direction=len(mt),okx_pnl=round(sum(r['pnl'] for r in mt)),lead_pnl_closed=round(sum(sum(b['pnl'] for b in r['lead_match']) for r in mt)))
    return out

def main():
    fetched=now()
    try:
        data=fetch()
        if not data[0]: raise RuntimeError('empty position history')
        out=build(*data,fetched)
        json.dump(out,open(OUT,'w'),ensure_ascii=False,indent=1)
        s=out['stats']
        print(f"okx: {s['all']['n']} closed positions, all-time {s['all']['pnl']:+,} U, since {out['lead_start']} {s['since_lead_start']['n']} / {s['since_lead_start']['pnl']:+,} U, open {len(out['open_positions'])}, equity {out['overview'].get('equity')}")
    except Exception as e:
        prev=json.load(open(OUT)) if os.path.exists(OUT) else dict(ok=False,positions=[],stats={})
        prev.update(ok=False,stale=True,fetch_error=str(e)[:300],fetch_attempt_sgt=fetched)
        json.dump(prev,open(OUT,'w'),ensure_ascii=False,indent=1)
        print(f'WARN: OKX refresh failed ({e}); keeping data from {prev.get("last_ok_sgt")} marked stale')
if __name__=='__main__': main()
