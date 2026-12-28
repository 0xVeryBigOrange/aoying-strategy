#!/usr/bin/env python3
"""欧阳拽白 public trading data: OKX public profile + Binance Smart Money.
Independent of the Aoying collectors. Each exchange keeps its previous data on failure.
Usage: ouyang.py [--full] [--publish-only]"""
import os, sys, json, time, datetime as D, statistics, tempfile, copy
import requests

SD=os.environ.get('AOYING_DATA','/workspace/aoying/site-data')
R=os.environ.get('AOYING_REPO','/workspace/aoying/site-repo')
OUT=f'{SD}/ouyang.json'; RAW=f'{SD}/raw/ouyang_history.json'
UID='BAE096C1DD31D029'; AUTHOR='872855833611546624'; TID='4555301953191358864'
OKX='https://www.okx.com/priapi/v5/ecotrade/public/community/user'
CONTENT='https://www.okx.com/priapi/v5/content/public/community'
BN='https://www.binance.com/bapi/asset/v1/friendly/future/smart-money/profile'
SGT=D.timezone(D.timedelta(hours=8))
ALIAS={'ANTHROPIC':'ANT','SKHY':'SKHYNIX'}
S=requests.Session()
S.headers.update({'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36','Accept-Language':'zh-CN'})

def now(): return D.datetime.now(SGT).strftime('%Y-%m-%d %H:%M')
def sgt(ms): return D.datetime.fromtimestamp(int(ms)/1000,SGT).strftime('%Y-%m-%d %H:%M') if ms else None
def num(x,default=0.0):
    try:
        if x is None or x=='': return default
        v=float(x)
        return v if v==v and abs(v)!=float('inf') else default
    except (TypeError,ValueError): return default
def load(p,default=None):
    try:
        with open(p) as f:return json.load(f)
    except FileNotFoundError:return copy.deepcopy(default)
def save(p,o,compact=False):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    fd,tmp=tempfile.mkstemp(dir=os.path.dirname(p),prefix='.ouyang-')
    try:
        with os.fdopen(fd,'w') as f:
            json.dump(o,f,ensure_ascii=False,separators=(',',':') if compact else None,indent=None if compact else 1,allow_nan=False)
        os.chmod(tmp,0o644);os.replace(tmp,p)
    finally:
        if os.path.exists(tmp):os.remove(tmp)

def get(url,params=None,binance=False):
    routes=[None]
    if binance:
        port=os.environ.get('PORT','1088')
        routes.append({'http':f'socks5h://127.0.0.1:{port}','https':f'socks5h://127.0.0.1:{port}'})
    err=None
    for attempt in range(2):
        for route in routes:
            try:
                headers={'clienttype':'web','lang':'zh-CN'} if binance else {}
                r=S.get(url,params=params,headers=headers,proxies=route,timeout=12)
                r.raise_for_status()
                d=r.json()
                code=str(d.get('code'))
                if code!=('000000' if binance else '0') or d.get('data') is None:
                    raise RuntimeError(f'code={code} msg={d.get("msg") or d.get("message")}')
                return d['data']
            except Exception as e:
                err=e
        if attempt==0:time.sleep(1)
    raise RuntimeError(f'{url.rsplit("/",2)[-2]}/{url.rsplit("/",1)[-1]}: {str(err)[:220]}')

def okx(path,**q):return get(f'{OKX}/{path}',dict(uniqueName=UID,**q))
def asset_of(inst):
    a=str(inst).split('-')[0]
    return ALIAS.get(a,a)
def inverse(inst):
    p=str(inst).split('-')
    return len(p)>1 and p[1]=='USD'

def history(full=False):
    old=load(RAW,[]) or []
    merged={str(p['posId']):p for p in old}
    known=set(merged)
    after=None; seen=set(); complete=False
    for page in range(60):
        q=dict(limit=100)
        if after is not None:q['after']=after
        rows=okx('position-history',**q)
        if not isinstance(rows,list):raise RuntimeError('unexpected position-history format')
        new=0
        for p in rows:
            k=str(p['posId'])
            if k not in seen:new+=1
            seen.add(k);merged[k]=p
        if len(rows)<100:
            complete=True;break
        if not full and known and all(str(p['posId']) in known for p in rows):
            complete=True;break
        oldest=min(int(p['uTime']) for p in rows)
        if new==0:
            raise RuntimeError('position-history pagination made no progress')
        after=oldest
        time.sleep(.2)
    if not complete:raise RuntimeError('position-history pagination limit reached')
    if not merged:raise RuntimeError('empty position history')
    return sorted(merged.values(),key=lambda p:int(p['uTime']),reverse=True)

def normalize(p,prices):
    inst=p['instId']; inv=inverse(inst); ccy=p.get('marginCcy') or ('USDT' if not inv else inst.split('-')[0])
    ct=num(p.get('ctVal'),0)
    if ct<=0:raise RuntimeError(f'missing contract value for {inst}')
    op=num(p.get('openAvgPx')); cl=num(p.get('closeAvgPx'))
    mx=abs(num(p.get('openMaxAmount'))); closed=abs(num(p.get('closeAmount')))
    if ccy in ('USDT','USDC','USD'):fx=1.0
    elif ccy==inst.split('-')[0] and cl>0:fx=cl
    else:
        fx=prices.get(ccy)
        if not fx:raise RuntimeError(f'no conversion price for {ccy}')
    if inv:
        notional=mx*ct
        qty=closed*ct/cl if cl else 0
    else:
        notional=mx*ct*op
        qty=closed*ct
    side=p.get('posSide')
    if side not in ('long','short'):
        # Historical net-mode records: infer direction from price movement and price PnL.
        move=cl-op; pnl=num(p.get('pnl'))
        side=('long' if move*pnl>=0 else 'short') if move and pnl else 'unknown'
    o=int(p['cTime']);c=int(p['uTime'])
    realized=num(p.get('realizedPnl'))
    return dict(id=str(p['posId']),inst=inst,asset=asset_of(inst),side='Long' if side=='long' else 'Short' if side=='short' else 'Unknown',
        contract='inverse' if inv else 'linear',margin_ccy=ccy,lever=num(p.get('lever')),margin_mode=p.get('mgnMode'),
        opened_ms=o,closed_ms=c,opened_sgt=sgt(o),closed_sgt=sgt(c),open_px=op,close_px=cl,
        qty=round(qty,6),contracts=closed,ct_val=ct,notional=round(notional,2),
        closed_notional=round(closed*ct if inv else closed*ct*op,2),pnl_native=realized,fx=fx,
        pnl=round(realized*fx,2),price_pnl=round(num(p.get('pnl'))*fx,2),
        fee=round(num(p.get('fee'))*fx,2),funding=round(num(p.get('fundingFee'))*fx,2),
        roi=num(p.get('pnlRatio'),None),close_type=p.get('closeType'),
        liquidated=p.get('closeType')=='liquidateClose' or str(p.get('liquidationStatus'))=='1',
        hold_h=round(max(0,c-o)/3.6e6,2))

def stats(rows):
    vals=[r['pnl'] for r in rows];wins=[v for v in vals if v>0];losses=[v for v in vals if v<0]
    n=len(rows);cum=peak=dd=0.0
    for r in sorted(rows,key=lambda r:r['closed_ms']):
        cum+=r['pnl'];peak=max(peak,cum);dd=min(dd,cum-peak)
    return dict(n=n,wins=len(wins),losses=len(losses),win_rate=round(len(wins)/n,4) if n else None,
        pnl=round(sum(vals),2),fees=round(sum(r['fee'] for r in rows),2),funding=round(sum(r['funding'] for r in rows),2),
        payoff=round((sum(wins)/len(wins))/abs(sum(losses)/len(losses)),4) if wins and losses else None,
        profit_factor=round(sum(wins)/abs(sum(losses)),4) if losses else None,
        avg_hold_h=round(sum(r['hold_h'] for r in rows)/n,2) if n else None,
        median_hold_h=round(statistics.median(r['hold_h'] for r in rows),2) if n else None,
        median_lever=statistics.median(r['lever'] for r in rows) if n else None,
        max_drawdown=round(dd,2),liquidations=sum(bool(r['liquidated']) for r in rows),
        avg_win=round(sum(wins)/len(wins),2) if wins else None,
        avg_loss=round(sum(losses)/len(losses),2) if losses else None,
        max_win=round(max(wins),2) if wins else None,max_loss=round(min(losses),2) if losses else None,
        partial_closes=sum(r['close_type']=='partClose' for r in rows))

def group(rows,key):
    g={}
    for r in rows:g.setdefault(str(r[key]),[]).append(r)
    return {k:stats(v) for k,v in sorted(g.items(),key=lambda kv:-len(kv[1]))}

def curve_dd(points):
    peak=0.0;dd=0.0
    for p in points:
        v=p['pnl'];peak=max(peak,v);dd=min(dd,v-peak)
    return round(dd,2)

def unresolved_positions(current,rows,prev):
    """Previously visible positions that disappeared without a full closing record."""
    if current:return []
    prev=prev or {}
    before=prev.get('open_positions') or prev.get('pending_positions') or []
    pending=[]
    for b in before:
        match=any(r['close_type']!='partClose' and r['inst']==b['inst'] and
                  (r['id']==b['id'] or r['opened_ms']==b['opened_ms'] or
                   (r['closed_ms']>=b['opened_ms'] and r['side']==b['side'] and
                    r['closed_ms']>=int(b.get('_missing_since') or prev.get('positions_checked_ms') or 0)-3600000))
                  for r in rows)
        if not match:
            item=dict(b)
            item.setdefault('_missing_since',int(prev.get('positions_checked_ms') or time.time()*1000))
            pending.append(item)
    return pending

def position_state(current,rows,prev):
    if current:return 'open','visible'
    prev=prev or {}
    before=prev.get('open_positions') or prev.get('pending_positions') or []
    if before:
        if not unresolved_positions(current,rows,prev):return 'flat','closing_records'
        return 'unknown','missing_closing_records'
    if prev.get('position_status')=='flat':return 'flat','previous_confirmed_flat'
    return 'unknown','empty_response'

def fetch_okx(prev,full):
    instruments=get('https://www.okx.com/api/v5/public/instruments',{'instType':'SWAP'})
    ins={x['instId']:x for x in instruments}
    tickers=get('https://www.okx.com/api/v5/market/tickers',{'instType':'SPOT'})
    prices={x['instId'].split('-')[0]:num(x.get('last')) for x in tickers if x['instId'].endswith('-USDT')}
    prices.update(USDT=1.0,USDC=1.0,USD=1.0)
    cur=okx('position-current')
    if not isinstance(cur,list):raise RuntimeError('unexpected current-position format')
    raw=history(full)
    rows=[normalize(p,prices) for p in raw]
    opened=[]
    for block in cur:
        if not isinstance(block,dict):raise RuntimeError('unexpected position block')
        for p in block.get('posData') or []:
            pos=num(p.get('pos'))
            if pos==0:continue
            inst=p['instId'];meta=ins.get(inst)
            if not meta:raise RuntimeError(f'missing instrument metadata for {inst}')
            ct=num(meta.get('ctVal'))*num(meta.get('ctMult'),1)
            if ct<=0:raise RuntimeError(f'missing contract value for {inst}')
            inv=meta.get('ctType')=='inverse' or inverse(inst)
            ps=p.get('posSide')
            side='Short' if pos<0 else 'Short' if ps=='short' else 'Long'
            entry=num(p.get('avgPx'));mark=num(p.get('markPx')) or num(p.get('last'))
            ccy=p.get('marginCcy') or 'USDT'
            fx=1.0 if ccy in ('USDT','USDC','USD') else (mark if ccy==inst.split('-')[0] else prices.get(ccy))
            if not fx:raise RuntimeError(f'no conversion price for {ccy}')
            qty=abs(pos)*ct/mark if inv and mark else abs(pos)*ct
            notional=abs(pos)*ct if inv else abs(pos)*ct*mark
            o=int(p.get('cTime') or 0)
            opened.append(dict(id=str(p.get('posId')),inst=inst,asset=asset_of(inst),symbol=inst.split('-')[0]+'USDT',
                side=side,contract='inverse' if inv else 'linear',contracts=abs(pos),ct_val=ct,
                qty=round(qty,6),entry=entry,price=mark,notional=round(notional,2),
                lever=num(p.get('lever')),margin_mode=p.get('mgnMode'),margin=round(num(p.get('margin'))*fx,2),
                margin_ccy=ccy,upnl=round(num(p.get('upl'))*fx,2),upnl_native=num(p.get('upl')),
                upnl_ratio=num(p.get('uplRatio'),None),liq_px=num(p.get('liqPx'),None),
                margin_ratio=num(p.get('mgnRatio'),None),opened_ms=o,opened_sgt=sgt(o)))
    assets=[]
    for a in okx('asset'):
        c=a.get('currency');amount=num(a.get('amount'));fx=prices.get(c)
        assets.append(dict(currency=c,amount=amount,percent=num(a.get('percent')),
                           value_usd=round(amount*fx,2) if fx else None))
    ov=get(f'{CONTENT}/metric/overview',{'authorId':AUTHOR})
    if not ov:raise RuntimeError('empty OKX overview')
    ov=ov[0]
    curves={}
    for key,span in [('30d',30),('90d',90),('all',0)]:
        d=get(f'{CONTENT}/metric-curve',dict(authorId=AUTHOR,metricType='PNL',timeSpan=span))
        rates=(d[0].get('rates') if d else None)
        if not rates:raise RuntimeError(f'empty OKX curve {key}')
        pts=[dict(t=int(x['statTime']),pnl=round(num(x.get('pnl',x.get('value'))),2),roi=num(x.get('pnlRatio'),None)) for x in rates]
        pts.sort(key=lambda x:x['t'])
        curves[key]=dict(points=pts,max_drawdown=curve_dd(pts))
    status,reason=position_state(opened,rows,prev)
    save(RAW,raw,compact=True)
    native={}
    for r in rows:native[r['margin_ccy']]=round(native.get(r['margin_ccy'],0)+r['pnl_native'],6)
    monthly={}
    for r in rows:monthly.setdefault(r['closed_sgt'][:7],[]).append(r)
    return dict(url=f'https://www.okx.com/zh-hans/orbit/user/{AUTHOR}',unique_name=UID,author_id=AUTHOR,
        nickname='逍遥散人（元婴中期）',open_positions=opened,position_status=status,position_status_reason=reason,
        pending_positions=unresolved_positions(opened,rows,prev),
        positions_checked_ms=int(time.time()*1000),
        leverage=dict(long=num(cur[0].get('longLever'),None) if cur else None,short=num(cur[0].get('shortLever'),None) if cur else None),
        assets=assets,overview=dict(equity=num(ov.get('equity'),None),pnl=num(ov.get('pnl'),None),
            pnl_ratio=num(ov.get('pnlRatio'),None),max_retreat=num(ov.get('maxRetreat'),None),
            win_rate=num(ov.get('winRate'),None),onboard_days=num(ov.get('onboardDuration'),None),follow_locked=bool(ov.get('followLocked'))),
        curves=curves,positions=rows,stats=stats(rows),native_pnl=native,
        by_asset=group(rows,'asset'),by_side=group(rows,'side'),by_contract=group(rows,'contract'),
        monthly=[dict(month=k,**stats(v)) for k,v in sorted(monthly.items())])

def fetch_binance():
    p=get(BN,{'topTraderId':TID},binance=True)
    if str(p.get('topTraderId'))!=TID:raise RuntimeError('unexpected Binance profile')
    curves={}
    for key,tr in [('30d','30D'),('90d','90D'),('all','ALL')]:
        data={}
        for typ in ['PNL','ROI','BALANCE']:
            d=get(BN+'/chart-data',dict(topTraderId=TID,timeRange=tr,chartDataType=typ),binance=True)
            items=d.get('items')
            if not isinstance(items,list) or not items:raise RuntimeError(f'empty Binance curve {tr} {typ}')
            data[typ]={int(x[0]):num(x[1],None) for x in items}
        pts=[dict(t=t,pnl=round(v,2),roi=data['ROI'].get(t),balance=data['BALANCE'].get(t)) for t,v in sorted(data['PNL'].items()) if v is not None]
        curves[key]=dict(points=pts,max_drawdown=curve_dd(pts))
    return dict(url=f'https://www.binance.com/zh-CN/smart-money/profile/{TID}',top_trader_id=TID,
        name=p.get('traderName'),account_name=p.get('accountName'),
        margin_balance=num(p.get('umMarginBalance'))+num(p.get('cmMarginBalance')),
        um_margin_balance=num(p.get('umMarginBalance')),cm_margin_balance=num(p.get('cmMarginBalance')),
        days_active=p.get('daysActive'),subscribers=p.get('subscribers'),
        sharing_positions=bool(p.get('sharingPosition')),positions_available=False,
        net_transfer=num(p.get('netTransfer'),None),curves=curves)

def publish(d):
    save(f'{R}/data/ouyang.json',d,compact=True)

def main():
    prev=load(OUT,{}) or {}
    if '--mark-stale' in sys.argv:
        d=copy.deepcopy(prev)
        stamp=now()
        for key in ('okx','binance'):
            v=d.get(key) or {}
            v.update(stale=True,fetch_error='refresh timed out or exited unexpectedly',attempted_sgt=stamp)
            d[key]=v
        d['stale']=True
        save(OUT,d);publish(d)
        return
    if '--publish-only' in sys.argv:
        if prev:
            try:
                import ouyang_deep
                ouyang_deep.attach(prev)
            except Exception as e:print('WARN: Ouyang deep analysis unavailable:',repr(e))
            publish(prev)
        return
    d=copy.deepcopy(prev)
    d.update(trader='欧阳拽白',x='https://x.com/OuYangZhuaiBai')
    stamp=now()
    for key,fn in [('okx',lambda:fetch_okx(prev.get('okx'), '--full' in sys.argv)),('binance',fetch_binance)]:
        try:
            v=fn();v.update(stale=False,fetched_sgt=stamp,last_ok_sgt=stamp)
            d[key]=v
        except Exception as e:
            v=d.get(key) or {}
            v.update(stale=True,fetch_error=str(e)[:300],attempted_sgt=stamp)
            d[key]=v
            print(f'WARN: Ouyang {key} not refreshed; keeping previous data ({str(e)[:300]})')
    o=d.get('okx') or {};b=d.get('binance') or {}
    oe=(o.get('overview') or {}).get('equity');bm=b.get('margin_balance')
    complete=oe is not None and bm is not None
    d['combined']=dict(total=round(oe+bm,2) if complete else None,complete=complete,
        okx_equity=oe,binance_margin=bm,
        unrealized_okx=round(sum(p['upnl'] for p in o.get('open_positions') or []),2) if o.get('open_positions') is not None else None)
    d['fetched_sgt']=stamp
    try:
        import ouyang_activity
        ouyang_activity.track(d)
    except Exception as e:
        print('WARN: Ouyang position tracking unavailable:',repr(e))
    try:
        import ouyang_deep
        ouyang_deep.attach(d)
    except Exception as e:
        print('WARN: Ouyang deep analysis unavailable:',repr(e))
    d['stale']=bool(o.get('stale') or b.get('stale'))
    save(OUT,d);publish(d)
    try:
        import advanced
        advanced.build()
    except Exception as e:
        print(f'WARN: advanced analytics not refreshed; keeping previous data ({str(e)[:300]})')
    print(f"ouyang: OKX {len(o.get('positions') or [])} closed, {len(o.get('open_positions') or [])} open ({o.get('position_status')}); "
          f"combined {d['combined']['total']}; stale={d['stale']}")

if __name__=='__main__':
    try:main()
    except Exception as e:
        print('WARN: Ouyang refresh failed:',str(e)[:300])
        sys.exit(1)
