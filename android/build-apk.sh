#!/usr/bin/env bash
# 纯原生 WebView 壳打包脚本：仅依赖 Android SDK（aapt2 / d8 / zipalign / apksigner），无第三方库
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT/android"
SRC="$ANDROID_DIR/app/src/main"
BUILD="$ANDROID_DIR/build"
SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/opt/android-sdk}}"
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"

for tool in "$BT/aapt2" "$BT/d8" "$BT/zipalign" "$BT/apksigner" "$ANDROID_JAR"; do
  if [ ! -e "$tool" ]; then
    echo "缺少 Android SDK 组件：$tool（请设置 ANDROID_HOME 并安装 platforms;android-34 与 build-tools;34.0.0）" >&2
    exit 1
  fi
done

echo "[1/7] 同步 Web 资源到 assets"
rm -rf "$SRC/assets"
mkdir -p "$SRC/assets"
cp -r "$ROOT/index.html" "$ROOT/css" "$ROOT/js" "$SRC/assets/"

echo "[2/7] 清理构建目录"
rm -rf "$BUILD/flat" "$BUILD/gen" "$BUILD/obj" "$BUILD/base.apk" "$BUILD/unsigned.apk" "$BUILD/aligned.apk" "$BUILD/classes.dex"
mkdir -p "$BUILD/flat" "$BUILD/gen" "$BUILD/obj"

echo "[3/7] 编译并链接资源"
"$BT/aapt2" compile --dir "$SRC/res" -o "$BUILD/flat"
mapfile -t FLATS < <(find "$BUILD/flat" -name "*.flat")
"$BT/aapt2" link \
  -o "$BUILD/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$SRC/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  "${FLATS[@]}"

echo "[4/7] 编译 Java"
find "$SRC/java" "$BUILD/gen" -name "*.java" > "$BUILD/sources.txt"
javac -source 8 -target 8 -Xlint:-options -cp "$ANDROID_JAR" -d "$BUILD/obj" @"$BUILD/sources.txt"

echo "[5/7] 生成 dex 并打包 assets"
find "$BUILD/obj" -name "*.class" > "$BUILD/classes.txt"
"$BT/d8" --min-api 24 --lib "$ANDROID_JAR" --output "$BUILD" @"$BUILD/classes.txt"
cp "$BUILD/base.apk" "$BUILD/unsigned.apk"
(cd "$SRC" && zip -q -r "$BUILD/unsigned.apk" assets)
(cd "$BUILD" && zip -q "$BUILD/unsigned.apk" classes.dex)

echo "[6/7] 对齐与签名"
"$BT/zipalign" -f -p 4 "$BUILD/unsigned.apk" "$BUILD/aligned.apk"
if [ ! -f "$BUILD/debug.keystore" ]; then
  keytool -genkeypair -v \
    -keystore "$BUILD/debug.keystore" \
    -storepass android -keypass android \
    -alias lifekey -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=LifeRestart, OU=Dev, O=WorkBuddy, L=CN, ST=CN, C=CN" >/dev/null 2>&1
fi
"$BT/apksigner" sign \
  --ks "$BUILD/debug.keystore" \
  --ks-pass pass:android --key-pass pass:android \
  --out "$BUILD/life-restart.apk" "$BUILD/aligned.apk"

echo "[7/7] 校验 APK"
"$BT/apksigner" verify "$BUILD/life-restart.apk"
"$BT/aapt" dump badging "$BUILD/life-restart.apk" | head -12
echo "APK 输出：$BUILD/life-restart.apk"
