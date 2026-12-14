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

rm -rf "${REL_DIR}"
mkdir -p "${REL_DIR}"
tar -xzf "${TARBALL}" -C "${REL_DIR}"
printf '%s\n' "${FULL_SHA}" > "${REL_DIR}/.revision"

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
  mkdir -p "${SANDBOX_APP}/tools" "${SANDBOX_APP}/js"
  for file in js/judge-contract.js js/languages.js tools/local-judge.js tools/sandbox-entry.js; do
    install -m 0644 "${release}/${file}" "${SANDBOX_APP}/${file}"
  done
  if [ "${NEED_NPM_CI}" -eq 1 ] && [ -d "${release}/node_modules/typescript" ]; then
    rm -rf "${SANDBOX_APP}/node_modules/typescript"
    cp -a "${release}/node_modules/typescript" "${SANDBOX_APP}/node_modules/typescript"
    chmod -R a+rX "${SANDBOX_APP}/node_modules/typescript"
  fi
}

if [ -d "${SANDBOX_APP}" ]; then
  sync_runtime "${REL_DIR}"
  if [ -n "${PREV_DIR}" ] && ! (cd "${REL_DIR}" && node tools/test-sandbox.mjs); then
    sync_runtime "${PREV_DIR}"
    echo "Sandbox check failed. Kept ${PREV_DIR}." >&2
    exit 1
  fi
fi

# 原子切换 current 软链并重启 Web 服务
ln -sfn "${REL_DIR}" "${BASE_DIR}/current_next"
mv -Tf "${BASE_DIR}/current_next" "${CURRENT_LINK}"
systemctl restart lc100-web

# 等待本地 8940 端口就绪并检查核心服务状态
for _ in $(seq 1 20); do
  if curl -fsS http://127.0.0.1:8940/ >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

curl -fsS http://127.0.0.1:8940/ >/dev/null
systemctl is-active --quiet lc100-web
systemctl is-active --quiet lc100-judge.socket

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
