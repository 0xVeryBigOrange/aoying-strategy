#!/usr/bin/env bash
# Lightweight hourly refresh of the top 'latest' block (inferred open position, margin, price).
# Usage: /workspace/aoying/scripts/hourly_latest.sh
# Shares the lock /workspace/aoying/scripts/.pipeline.lock with nightly.sh, so the two never run at the same time.
set -uo pipefail
cd /workspace/aoying/scripts
LOG=/workspace/aoying/scripts/hourly.log
exec > >(tee -a "$LOG") 2>&1
T0=$(date +%s)
echo "=== hourly $(date '+%F %T %Z') ==="
exec 9>/workspace/aoying/scripts/.pipeline.lock
if ! flock -w 1500 9; then echo "SKIP: pipeline lock busy for 25 min (nightly still running?)"; exit 0; fi
[ -f /workspace/aoying/scripts/.env.local ] && . /workspace/aoying/scripts/.env.local
: "${KEY:?set KEY in .env.local}" "${HOST:?set HOST in .env.local}"; PORT=${PORT:-1088}
OPENED=0
cleanup(){ [ "$OPENED" = 1 ] && pkill -f "ssh -i $KEY .* -D 127.0.0.1:$PORT" ; true; }
OUYANG_DONE=0
refresh_ouyang(){
 OUYANG_DONE=1
 cd /workspace/aoying/scripts
 timeout -k 10 180 python3 /workspace/aoying/scripts/ouyang.py 9>&- || {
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
OUT=$(python3 hourly_latest.py 2>&1); RC=$?; echo "$OUT"
[ $RC = 0 ] || { echo "FAIL: hourly_latest.py"; exit 1; }
NC=$(echo "$OUT" | sed -n 's/^NEW_CLOSED=\([0-9]*\).*/\1/p' | tail -1); NC=${NC:-0}
if [ "$NC" != 0 ]; then
  echo "new closed position(s): $NC -> full rebuild so closed-trade stats match the latest block"
  python3 klines.py    || echo "WARN: klines"
  python3 analyze.py > analyze.log 2>&1 || { echo "FAIL: analyze (see analyze.log)"; exit 1; }
  python3 xanalyze.py > xanalyze.log 2>&1 || { echo "FAIL: xanalyze (see xanalyze.log)"; exit 1; }
  python3 extras.py    || { echo "FAIL: extras"; exit 1; }
  python3 latest.py    || echo "WARN: latest"
  python3 okx.py       || echo "WARN: OKX not refreshed"
  python3 report.py    || { echo "FAIL: report"; exit 1; }
  python3 build_site.py || { echo "FAIL: build_site"; exit 1; }
  python3 stamp.py     || echo "WARN: stamp"
fi
# Ouyang is independent: a failure or timeout keeps the previous snapshot and never blocks Aoying.
refresh_ouyang
timeout -k 5 60 python3 /workspace/aoying/scripts/advanced.py 9>&- || echo 'WARN: advanced analytics not refreshed; keeping previous data'
python3 /workspace/aoying/scripts/sync_pipeline.py >/dev/null || echo 'WARN: pipeline mirror failed'
cd /workspace/aoying/site-repo
git add -A
if git diff --cached --quiet; then echo "site: no changes"; else
  git commit -qm "Hourly latest-block refresh $(date '+%F %H:%M')" || { echo "FAIL: git commit"; exit 1; }
  git pull -q --rebase origin main || { git rebase --abort 2>/dev/null; echo "FAIL: git pull --rebase"; exit 1; }
  git push -q origin HEAD:main || { echo "FAIL: git push"; exit 1; }
  echo "site: pushed $(git rev-parse --short HEAD) → https://0xverybigorange.github.io/aoying-strategy/"
fi
echo "=== done $(date '+%T') in $(( $(date +%s)-T0 ))s ==="
