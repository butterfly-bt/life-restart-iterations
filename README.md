# 人生重启模拟器

当前版本：**v0.0.2** · 第 2 轮迭代：108天赋+100年度事件

扩展 108 个天赋、100 个年度事件种子、20+ 跨年因果链、测试模式一键模拟 100 局，重新打 APK

## 本代更新文件

- `index.html`
- `js/app.js`
- `js/chains.js`
- `js/data.js`
- `js/engine.js`
- `js/events-child.js`
- `js/events-mid.js`
- `js/events-old.js`
- `js/events-school.js`
- `js/events-young.js`
- `js/events.js`
- `js/talents.js`
- `js/testmode.js`
- `tests/verify.py`
- `tests/verify_v2.py`

## 运行与构建

- 网页版：直接用浏览器打开 `index.html`
- Android：`bash android/build-apk.sh`（需要 Android SDK platforms;android-34 与 build-tools;34.0.0）；已构建的 APK 见 Releases
- Windows 桌面版：本代仅手机版与网页版，暂无桌面壳。
- 验收脚本：`python3 tests/verify*.py`

## 版本历史

- v0.0.1 · 初始MVP（手机版+APK）
- **v0.0.2** · 108天赋+100年度事件
