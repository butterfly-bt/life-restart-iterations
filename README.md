# 人生重启模拟器

当前版本：**v0.0.4** · 第 4 轮迭代：稳定性验收

稳定性验收与修复（结局判定、因果链真实生效、旧档容错、返回键、测试模式）

## 本代更新文件

- `android/app/src/main/java/com/workbuddy/liferestart/MainActivity.java`
- `js/app.js`
- `js/engine.js`
- `tests/verify_stability.py`

## 运行与构建

- 网页版：直接用浏览器打开 `index.html`
- Android：`bash android/build-apk.sh`（需要 Android SDK platforms;android-34 与 build-tools;34.0.0）；已构建的 APK 见 Releases
- Windows 桌面版：本代仅手机版与网页版，暂无桌面壳。
- 验收脚本：`python3 tests/verify*.py`

## 版本历史

- v0.0.1 · 初始MVP（手机版+APK）
- v0.0.2 · 108天赋+100年度事件
- v0.0.3 · 结婚误判结局修复
- **v0.0.4** · 稳定性验收
