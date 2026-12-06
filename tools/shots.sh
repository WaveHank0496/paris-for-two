#!/bin/sh
# 用無頭 Chrome 截圖：sh mvp/tools/shots.sh 輸出資料夾 0 1 2.5 ...
OUT="$1"; shift
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
DIR="$(cd "$(dirname "$0")/.." && pwd -W)"
mkdir -p "$OUT"
for s in "$@"; do
  "$CH" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$OUT/prof" \
    --window-size=1600,900 --virtual-time-budget=3000 --allow-file-access-from-files \
    --screenshot="$OUT/s$s.png" "file:///$DIR/index.html#$s" 2>/dev/null
done
