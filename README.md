# 人生重启模拟器

当前版本：**v0.0.11** · 第 11 轮迭代：职业系统

新增完整职业系统（无业/在职/离职冷静期/退休硬状态、工资公式与年度结算、就职离职跳槽事件、事件硬过滤、日志与标签显示、200 局职业审计）

## 本代更新文件

- `css/style.css`
- `index.html`
- `js/addon-job.js`
- `js/addon-mid.js`
- `js/addon-young.js`
- `js/addon.js`
- `js/app.js`
- `js/data.js`
- `js/engine.js`
- `js/events-mid.js`
- `js/events-young.js`
- `js/testmode.js`
- `tests/verify_career.py`
- `tests/verify_city_hardrules.py`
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
- v0.0.10 · 都市三bug硬规则修复
- **v0.0.11** · 职业系统
