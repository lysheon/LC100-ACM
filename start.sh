#!/bin/bash
# 本地一键启动：bash start.sh
cd "$(dirname "$0")" || exit 1

PORT=8940
while lsof -nP -i :"$PORT" >/dev/null 2>&1; do
  PORT=$((PORT + 1))
  if [ "$PORT" -gt 8960 ]; then
    echo "错误：8940-8960 端口都被占用。"
    exit 1
  fi
done

URL="http://127.0.0.1:$PORT"

if command -v node >/dev/null 2>&1; then
  npm run build || exit 1
  CMD=(node backend/src/server.js "$PORT")
elif command -v python3 >/dev/null 2>&1 && [ -s frontend/dist/index.html ]; then
  CMD=(python3 -m http.server "$PORT" --bind 127.0.0.1 --directory frontend/dist)
else
  echo "错误：请安装 Node.js 并运行 npm ci。"
  exit 1
fi

echo "启动：$URL （按 Ctrl+C 停止）"

( sleep 1
  if command -v open >/dev/null 2>&1; then open "$URL"
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL"
  fi ) &

"${CMD[@]}"
