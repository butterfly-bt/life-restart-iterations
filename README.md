# 人生重启模拟器

当前版本：**v0.0.10** · 第 10 轮迭代：都市三bug硬规则修复

59 岁仍出小学事件、已婚仍催婚、负债无惩罚三个 bug 的硬字段修复（minAge/maxAge/requiresSingle/requiresDebt 等），200 局测试模式

## 本代更新文件

- `js/app.js`
- `js/engine.js`
- `js/testmode.js`
- `tests/verify_city_hardrules.py`
- `tests/verify_stability.py`
- `tests/verify_v2.py`

## 运行与构建

- 网页版：直接用浏览器打开 `index.html`
- Android：`bash android/build-apk.sh`（需要 Android SDK platforms;android-34 与 build-tools;34.0.0）；已构建的 APK 见 Releases
- Windows 桌面版（Tauri 2）：`npm install` 后执行 `npm run dist:tauri`（等价于 `bash tools/sync-dist.sh && tauri build`）；已构建的安装包见 Releases。
- 验收脚本：`python3 tests/verify*.py`

## 版本历史

- v0.0.1 · 初始MVP（手机版+APK）
- v0.0.2 · 108天赋+100年度事件
- v0.0.3 · 结婚误判结局修复
- v0.0.4 · 稳定性验收
- v0.0.5 · 电脑版双栏+Windows exe
- v0.0.6 · 都市扩展：300事件+负债出轨
- v0.0.7 · 电脑端改用Tauri
- v0.0.8 · 修仙模式
- v0.0.9 · 修仙种子扩写+突破逻辑
- **v0.0.10** · 都市三bug硬规则修复
