#!/bin/zsh
set -eu
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1 || ! python3 -I -c 'import http.server' >/dev/null 2>&1; then
  if [[ "${1:-}" == "--mirror" ]]; then open AI宠物试衣镜.html; else open 三维试穿.html; fi
  exit 0
fi
mkdir -p .check
if [[ ! -x .check/vision || Vision.swift -nt .check/vision ]]; then
  echo '准备本机识别，首次启动需要等待编译…'
  if command -v swiftc >/dev/null 2>&1 && swiftc -O -module-cache-path .check/cache Vision.swift -o .check/vision.tmp; then
    mv .check/vision.tmp .check/vision
  else
    echo '系统未能编译本机识别组件，将使用浏览器版。'
  fi
fi
python3 -I local.py "$@"
