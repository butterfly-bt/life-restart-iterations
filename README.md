# 人生重启模拟器

当前版本：**v0.0.1** · 第 1 轮迭代：初始MVP（手机版+APK）

纯文字人生重启模拟器手机版 MVP（六维属性、天赋三选一、年度主事件、因果标签、多结局、localStorage 存档、打包 Android APK）

## 本代更新文件

- `android/app/src/main/AndroidManifest.xml`
- `android/app/src/main/java/com/workbuddy/liferestart/MainActivity.java`
- `android/app/src/main/res/values/strings.xml`
- `android/app/src/main/res/values/styles.xml`
- `android/build-apk.sh`
- `css/style.css`
- `index.html`
- `js/app.js`
- `js/data.js`
- `js/engine.js`
- `tests/verify.py`

## 运行与构建

- 网页版：直接用浏览器打开 `index.html`
- Android：`bash android/build-apk.sh`（需要 Android SDK platforms;android-34 与 build-tools;34.0.0）；已构建的 APK 见 Releases
- Windows 桌面版：本代仅手机版与网页版，暂无桌面壳。
- 验收脚本：`python3 tests/verify*.py`

## 版本历史

- **v0.0.1** · 初始MVP（手机版+APK）
