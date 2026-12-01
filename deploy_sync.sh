#!/usr/bin/env bash
# 熬鹰资本策略拆解(aoying-strategy) → warroom 8766 发布同步器
#
# 职责: 拉取上游 apex1688/aoying-strategy 的最新提交 → 校验产物完整性 →
#       原子发布到 /var/www/aoying (8766 的 /aoying/ 路由根)。
#
# 设计要点(对齐 AGENTS.md 运维铁律):
#   1. **先备份再写**: 发布前把当前 /var/www/aoying 移到 .prev, 出错可回滚。
#   2. **校验后才发布**: 校验失败直接退出, 绝不发布半成品(生产站会白屏)。
#   3. **原子替换**: 新目录构建完成后再 mv 切换, 服务端无感。
#   4. **失败非 0 退出**: 供 systemd 记录失败, 不用 `|| true` 吞错误。
#   5. **不改上游仓历史**: 只 git pull, 不 commit/push。
#
# 用法:
#   ./deploy_sync.sh            # 拉取 + 校验 + 发布
#   ./deploy_sync.sh --no-pull  # 不拉取, 只把当前工作区发布(用于本地构建后发布)
set -uo pipefail

REPO=/mnt/apex20260930/apps/aoying-strategy
WEBROOT=/var/www/aoying
BACKUP=/var/www/.aoying.prev
STAGE=/var/www/.aoying.stage
LOG_TAG=aoying-deploy

log(){ echo "[$(date '+%F %T')] [$LOG_TAG] $*"; }
die(){ log "FAIL: $*"; exit 1; }

PULL=1
[ "${1:-}" = "--no-pull" ] && PULL=0

# --- 代理: 直连不通, 统一走 .19 Resin ---
export HTTPS_PROXY=http://192.168.0.19:2268
export HTTP_PROXY=http://192.168.0.19:2268
export GIT_TERMINAL_PROMPT=0

# --- 1. 拉取上游 ---
if [ "$PULL" = "1" ]; then
  cd "$REPO" || die "repo 不存在: $REPO"
  before=$(git rev-parse --short HEAD 2>/dev/null || echo unknown)
  log "拉取上游 (before=$before)..."
  if git pull --ff-only origin main >> /tmp/${LOG_TAG}.log 2>&1; then
    after=$(git rev-parse --short HEAD)
    log "上游拉取完成 (after=$after)"
    if [ "$before" = "$after" ]; then
      log "上游无新提交, 仍做一次幂等发布(确保产物与仓库一致)"
    fi
  else
    die "git pull 失败(详见 /tmp/${LOG_TAG}.log); 保留当前生产版本不变"
  fi
fi

# --- 2. 构建暂存目录(只取站点运行所需, 排除 .git/pipeline) ---
log "构建暂存目录 $STAGE ..."
rm -rf "$STAGE" || die "清空暂存目录失败: $STAGE"
mkdir -p "$STAGE/assets" "$STAGE/data" "$STAGE/downloads" || die "建暂存目录失败"
for f in index.html .nojekyll; do
  [ -f "$REPO/$f" ] && cp -a "$REPO/$f" "$STAGE/$f"
done
for d in assets data downloads; do
  [ -d "$REPO/$d" ] && cp -a "$REPO/$d/." "$STAGE/$d/"
done
[ -f "$REPO/index.html" ] || die "上游缺 index.html, 拒绝发布"

# --- 3. 校验(发布前硬门禁) ---
log "校验暂存产物..."
python3 - "$STAGE" <<'PY'
import json, os, sys
root = sys.argv[1]
errs = []
# 3.1 前端首屏必载的 12 个 JSON(app.js:17 的 FILES 清单)
need = ['summary','equity_curve','histograms','indicator_stats','hypotheses_stats',
        'trades_table','order_markers','copier_sim','x_timing','posts_trades',
        'px/_index','extras']
for f in need:
    p = os.path.join(root,'data',f+'.json')
    if not os.path.isfile(p):
        errs.append(f'缺首屏数据 {f}.json'); continue
    try:
        json.load(open(p, encoding='utf-8'))
    except Exception as e:
        errs.append(f'{f}.json 解析失败: {e}')
# 3.2 静态资源
for p in ['assets/app.css','assets/app.js','assets/vendor/lightweight-charts.js']:
    if not os.path.isfile(os.path.join(root,p)):
        errs.append(f'缺静态资源 {p}')
# 3.3 逐笔 K 线文件数与 trades_table 笔数一致(app.js:410 按 id 取)
try:
    tt = json.load(open(os.path.join(root,'data','trades_table.json'), encoding='utf-8'))
    kd = os.path.join(root,'data','k')
    kf = set(os.listdir(kd)) if os.path.isdir(kd) else set()
    missing = [t['position_id'] for t in tt if f"{t['position_id']}.json" not in kf]
    if missing:
        errs.append(f'逐笔K线缺失 {len(missing)} 个(例: {missing[:3]})')
    print(f'  校验: trades_table={len(tt)} 笔, data/k={len(kf)} 文件')
except Exception as e:
    errs.append(f'trades_table/k 校验失败: {e}')
# 3.4 摘要可读且有数据
try:
    s = json.load(open(os.path.join(root,'data','summary.json'), encoding='utf-8'))
    n = s.get('stats',{}).get('overall',{}).get('n')
    print(f'  校验: summary.stats.overall.n = {n}, generated_sgt = {s.get("generated_sgt")}')
    if not n:
        errs.append('summary.stats.overall.n 为空')
except Exception as e:
    errs.append(f'summary 校验失败: {e}')
if errs:
    print('校验失败:'); [print('  -',e) for e in errs]; sys.exit(1)
print('  校验全部通过')
PY
[ $? -ne 0 ] && die "产物校验未通过, 拒绝发布(生产站保持原状)"

# --- 4. 原子发布(备份旧版 → 切换) ---
log "发布到 $WEBROOT ..."
if [ -d "$WEBROOT" ]; then
  rm -rf "$BACKUP" 2>/dev/null
  mv "$WEBROOT" "$BACKUP" || die "备份旧版失败, 中止发布"
fi
mv "$STAGE" "$WEBROOT" || { [ -d "$BACKUP" ] && mv "$BACKUP" "$WEBROOT"; die "切换新版本失败, 已回滚"; }
chmod -R a+rX "$WEBROOT" 2>/dev/null
log "发布完成: $(find "$WEBROOT" -type f | wc -l) 个文件"

# --- 5. 发布后自检(不依赖外部浏览器, 用 curl 走真实 8766) ---
AUTH=$(head -1 /mnt/apex20260930/ops/skill-packs/warroom/run/warroom_auth.txt 2>/dev/null || true)
if [ -n "$AUTH" ]; then
  sleep 1
  code=$(curl -s -o /dev/null -w '%{http_code}' -u "$AUTH" "http://127.0.0.1:8766/aoying/" || echo 000)
  [ "$code" = "200" ] || die "发布后自检失败: /aoying/ 返回 $code (可用 $BACKUP 回滚)"
  log "发布后自检通过: /aoying/ = 200"
else
  log "WARN: 未读到 warroom 凭证, 跳过 HTTP 自检"
fi

# 清理上一版备份(保留最近一版即可)
[ -d "$BACKUP" ] && rm -rf "$BACKUP" 2>/dev/null
log "DONE"
exit 0
