#!/usr/bin/env bash
# 在 CI 或本地用已验证的构建结果打包。只收录发布必需的目录。
set -euo pipefail
cd "$(dirname "$0")/.."
archive="${1:?请指定输出文件名}"
for file in frontend/dist/index.html shared/generated/judge-contract.js problems/generated/index.js; do
  test -s "$file" || { echo "缺少构建文件 $file" >&2; exit 1; }
done
tar -czf "$archive" package.json package-lock.json tsconfig.json \
  frontend/dist frontend/src frontend/index.html vite.config.js \
  backend judge shared problems scripts tests tools deploy LICENSE THIRD-PARTY-NOTICES.md
