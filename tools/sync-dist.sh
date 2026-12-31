#!/usr/bin/env bash
# 同步 Web 资源到 Tauri 的 frontendDist（dist/），保证 Windows exe 只内嵌运行所需文件
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$ROOT/dist"
mkdir -p "$ROOT/dist"
cp -r "$ROOT/index.html" "$ROOT/css" "$ROOT/js" "$ROOT/dist/"
echo "dist 已同步：$(find "$ROOT/dist" -type f | wc -l) 个文件"
