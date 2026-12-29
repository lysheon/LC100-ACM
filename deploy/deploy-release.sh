#!/usr/bin/env bash
set -euo pipefail

# 服务器原子发布脚本：由 GitHub Actions 通过 SSH 执行
# 参数：$1=REL_TAG  $2=FULL_SHA  $3=REMOTE_TARBALL

REL_TAG="${1:?缺少 REL_TAG}"
FULL_SHA="${2:?缺少 FULL_SHA}"
TARBALL="${3:?缺少 TARBALL 路径}"

BASE_DIR="/opt/lc100-acm"
RELEASES_DIR="${BASE_DIR}/releases"
CURRENT_LINK="${BASE_DIR}/current"
REL_DIR="${RELEASES_DIR}/${REL_TAG}"
SANDBOX_APP="${BASE_DIR}/sandbox/rootfs/opt/lc100"

PREV_DIR=""
if [ -L "${CURRENT_LINK}" ] || [ -d "${CURRENT_LINK}" ]; then
  PREV_DIR="$(readlink -f "${CURRENT_LINK}" || true)"
fi

cleanup_tmp() {
  rm -f "${TARBALL}"
}
trap cleanup_tmp EXIT

[[ "$REL_TAG" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]*$ ]] || { echo "Invalid release tag" >&2; exit 1; }
mkdir -p "${RELEASES_DIR}"
mkdir "${REL_DIR}"
tar -xzf "${TARBALL}" -C "${REL_DIR}"
printf '%s\n' "${FULL_SHA}" > "${REL_DIR}/.revision"

test -s "$REL_DIR/frontend/dist/index.html"
test -s "$REL_DIR/problems/generated/index.js"
test -s "$REL_DIR/shared/generated/judge-contract.js"

# 复用未变化的 node_modules，lockfile 有变更时再重新安装生产依赖
NEED_NPM_CI=1
if [ -n "${PREV_DIR}" ] && [ -d "${PREV_DIR}/node_modules" ] && [ -f "${PREV_DIR}/package-lock.json" ]; then
  if cmp -s "${REL_DIR}/package-lock.json" "${PREV_DIR}/package-lock.json"; then
    cp -a "${PREV_DIR}/node_modules" "${REL_DIR}/node_modules"
    NEED_NPM_CI=0
  fi
fi

if [ "${NEED_NPM_CI}" -eq 1 ]; then
  (cd "${REL_DIR}" && npm ci --omit=dev)
fi

# 复用静态前端依赖软链（Monaco / Pyodide）
if [ -n "${PREV_DIR}" ] && [ -e "${PREV_DIR}/vendor" ]; then
  cp -a "${PREV_DIR}/vendor" "${REL_DIR}/vendor"
fi

chmod -R a+rX "${REL_DIR}"

# 切换软链前先核对题库索引与基础启动文件
(cd "${REL_DIR}" && npm run check:manifests)

# 切换网站前先用生产沙箱验证标准输入和 Swift 导入，失败时恢复配套运行时。
sync_runtime() {
  local release="$1"
  local file
  local files=()
  if [ -f "$release/judge/sandbox/entry.js" ]; then
    files+=(judge/sandbox/entry.js judge/runners/local.js shared/languages.js shared/judge-contract.js
            shared/generated/languages.js shared/generated/judge-contract.js)
  else
    # 首次迁移失败时还原旧版沙箱目录结构。
    files+=(js/judge-contract.js js/languages.js tools/local-judge.js)
  fi
  # 先写依赖，最后替换入口，避免首次升级时入口指向还不存在的模块。
  files+=(tools/sandbox-entry.js)
  for file in "${files[@]}"; do
    mkdir -p "$SANDBOX_APP/$(dirname "$file")"
    install -m 0644 "${release}/${file}" "${SANDBOX_APP}/${file}"
  done
  if [ "${NEED_NPM_CI}" -eq 1 ] && [ -d "${release}/node_modules/typescript" ]; then
    rm -rf "${SANDBOX_APP}/node_modules/typescript"
    cp -a "${release}/node_modules/typescript" "${SANDBOX_APP}/node_modules/typescript"
    chmod -R a+rX "${SANDBOX_APP}/node_modules/typescript"
  fi
}

activate() {
  ln -sfn "$1" "${BASE_DIR}/current_next"
  mv -Tf "${BASE_DIR}/current_next" "${CURRENT_LINK}"
}

# 只有准备改动运行环境时才启用回滚。首次安装没有可恢复的旧版本。
rollback() {
  local status=$?
  trap - ERR
  if [ -d "$PREV_DIR" ]; then
    echo "Restoring ${PREV_DIR} after failed release" >&2
    if [ -d "$SANDBOX_APP" ]; then sync_runtime "$PREV_DIR"; fi
    if [ "$(readlink -f "$CURRENT_LINK")" = "$REL_DIR" ]; then
      activate "$PREV_DIR"
      systemctl restart lc100-web
    fi
  fi
  exit "$status"
}
set -E
trap rollback ERR
if [ -d "${SANDBOX_APP}" ]; then
  sync_runtime "${REL_DIR}"
  (trap - ERR; cd "${REL_DIR}" && node tests/test-sandbox.mjs)
fi

activate "${REL_DIR}"
systemctl restart lc100-web

# 等待本地 8940 端口就绪并检查核心服务状态
for _ in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:8940/api/health >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

curl -fsS http://127.0.0.1:8940/ >/dev/null
health="$(curl -fsS http://127.0.0.1:8940/api/health)"
printf '%s' "$health" | grep -q '"ok":true'
systemctl is-active --quiet lc100-web
systemctl is-active --quiet lc100-judge.socket
trap - ERR

# 保留最近 5 个版本目录，避免磁盘积累
ACTIVE_REAL="$(readlink -f "${CURRENT_LINK}")"
mapfile -t OLD_RELEASES < <(ls -1dt "${RELEASES_DIR}"/*/ 2>/dev/null | sed 's:/$::' || true)
if [ "${#OLD_RELEASES[@]}" -gt 5 ]; then
  for old in "${OLD_RELEASES[@]:5}"; do
    if [ "${old}" != "${ACTIVE_REAL}" ]; then
      rm -rf "${old}"
    fi
  done
fi

echo "Deployed ${REL_TAG} (${FULL_SHA}) -> ${ACTIVE_REAL}"
