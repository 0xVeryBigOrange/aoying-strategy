#!/usr/bin/env bash
# Nightly refresh for the 熬鹰 strategy site. Usage: /workspace/aoying/scripts/nightly.sh
set -uo pipefail
cd /workspace/aoying/scripts
LOG=/workspace/aoying/scripts/nightly.log
exec > >(tee -a "$LOG") 2>&1
echo "=== nightly $(date '+%F %T %Z') ==="
# shared lock with hourly_latest.sh (never run both at once)
exec 9>/workspace/aoying/scripts/.pipeline.lock
flock -w 1800 9 || { echo "FAIL: pipeline lock busy for 30 min"; exit 1; }
# proxy settings (KEY, HOST, PORT) live in .env.local, which is not committed
[ -f /workspace/aoying/scripts/.env.local ] && . /workspace/aoying/scripts/.env.local
: "${KEY:?set KEY in .env.local}" "${HOST:?set HOST in .env.local}"; PORT=${PORT:-1088}
OPENED=0
cleanup(){ [ "$OPENED" = 1 ] && pkill -f "ssh -i $KEY .* -D 127.0.0.1:$PORT" ; true; }
OUYANG_DONE=0
refresh_ouyang(){
 OUYANG_DONE=1
 cd /workspace/aoying/scripts
 timeout -k 10 180 python3 /workspace/aoying/scripts/ouyang.py --full 9>&- || {
   echo "WARN: Ouyang refresh failed or timed out; keeping previous data"
   timeout -k 5 15 python3 /workspace/aoying/scripts/ouyang.py --mark-stale 9>&- || echo "WARN: could not mark Ouyang data stale"
 }
}
finish(){
 local rc=$?
 trap - EXIT
 if [ "$OUYANG_DONE" = 0 ]; then
   echo "WARN: Aoying pipeline stopped early; refreshing Ouyang independently (published on the next successful run)"
   refresh_ouyang || true
 fi
 cleanup
 exit "$rc"
}
trap finish EXIT
if ! curl -s -m 8 --socks5-hostname 127.0.0.1:$PORT https://fapi.binance.com/fapi/v1/ping >/dev/null 2>&1; then
  ssh -i "$KEY" -o ConnectTimeout=20 -o ServerAliveInterval=30 -o ExitOnForwardFailure=yes -f -N -D 127.0.0.1:$PORT "$HOST" || { echo "FAIL: cannot open SOCKS tunnel"; exit 1; }
  OPENED=1; sleep 2
fi
python3 collect.py 2>collect.err; RC=$?; cat collect.err
[ $RC = 0 ] || { echo "FAIL: collect"; exit 1; }
NWARN=$(grep -c '^WARN' collect.err 2>/dev/null || true)
python3 klines.py    || { echo "FAIL: klines"; exit 1; }
python3 analyze.py > analyze.log 2>&1 || { echo "FAIL: analyze (see analyze.log)"; tail -20 analyze.log; exit 1; }
python3 xanalyze.py > xanalyze.log 2>&1 || { echo "FAIL: xanalyze (see xanalyze.log)"; tail -20 xanalyze.log; exit 1; }
python3 extras.py    || { echo "FAIL: extras"; exit 1; }
python3 latest.py    || echo "WARN: latest focus block not refreshed"
python3 okx.py       || echo "WARN: OKX public profile not refreshed (site keeps previous OKX data, marked stale)"
python3 report.py    || { echo "FAIL: report"; exit 1; }
python3 build_site.py || { echo "FAIL: build_site"; exit 1; }
python3 -m playwright install chromium-headless-shell >/dev/null 2>&1 || true
python3 og.py        || echo "WARN: og image not refreshed"
python3 stamp.py     || echo "WARN: asset version stamp failed"
python3 - <<'PY'
import json,datetime
s=json.load(open('/workspace/aoying/scripts/last_collect.json'))
new=s.get('new_positions',[])
print(f"new closed positions: {len(new)} | new orders: {s['order-history']['new']} | new fills: {s['trade-history']['new']} | totals: positions {s['position-history']['total']}, orders {s['order-history']['total']}, fills {s['trade-history']['total']}")
tz=datetime.timezone(datetime.timedelta(hours=8))
for r in sorted(new,key=lambda r:r['opened']):
    o=datetime.datetime.fromtimestamp(r['opened']/1000,tz).strftime('%m-%d %H:%M'); c=datetime.datetime.fromtimestamp(r['closed']/1000,tz).strftime('%m-%d %H:%M')
    print(f"  {r['symbol']:<14} {r['side']:<5} {o} → {c} SGT  PnL {r['closingPnl']:+,.0f} USDT  lev {r['leverage']}x")
PY
python3 - <<'PY' || echo "WARN: OKX summary unavailable"
import json
o=json.load(open('/workspace/aoying/site-data/okx.json'))
if o.get('stale'): print(f"WARN: OKX data stale since {o.get('last_ok_sgt')} ({o.get('fetch_error')})")
else:
    s=o['stats']; print(f"okx: fetched {o['fetched_sgt']} | {s['all']['n']} closed, this month {s['this_month']['n']} / {s['this_month']['pnl']:+,} U, open {len(o['open_positions'])} (included in the top cross-exchange totals)")
PY
# Ouyang is independent: a failure or timeout keeps the previous snapshot and never blocks Aoying.
refresh_ouyang
timeout -k 5 60 python3 /workspace/aoying/scripts/advanced.py 9>&- || echo 'WARN: advanced analytics not refreshed; keeping previous data'
# keep a copy of the pipeline (minus logs, local secrets and caches) in the repo
python3 /workspace/aoying/scripts/sync_pipeline.py || echo 'WARN: pipeline mirror failed'
cd /workspace/aoying/site-repo
git add -A
if git diff --cached --quiet; then echo "site: no changes"; else
  git commit -qm "Nightly data refresh $(date '+%F')" || { echo "FAIL: git commit"; exit 1; }
  git pull -q --rebase origin main || { git rebase --abort 2>/dev/null; echo "FAIL: git pull --rebase (remote has conflicting changes)"; exit 1; }
  git push -q origin HEAD:main || { echo "FAIL: git push"; exit 1; }
  echo "site: pushed $(git rev-parse --short HEAD) → https://0xverybigorange.github.io/aoying-strategy/"
fi
python3 /workspace/aoying/scripts/monitor.py --wait 600 || echo "FAIL: live site check" 
[ "${NWARN:-0}" != 0 ] && echo "WARN: collect reported ${NWARN} endpoint warning(s), see above"
echo "=== done $(date '+%T') ==="
