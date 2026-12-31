# 人生重启模拟器

当前版本：**v0.0.6** · 第 6 轮迭代：都市扩展：300事件+负债出轨

修复 50–60 岁跨阶段、补负债惩罚与已婚出轨事件、追加 200 条年度事件（总数 300+）、因果链扩到 48 条、测试模式

## 本代更新文件

- `index.html`
- `js/addon-child.js`
- `js/addon-late.js`
- `js/addon-lib.js`
- `js/addon-mid.js`
- `js/addon-middle.js`
- `js/addon-old.js`
- `js/addon-primary.js`
- `js/addon-young.js`
- `js/addon.js`
- `js/app.js`
- `js/chains.js`
- `js/data.js`
- `js/engine.js`
- `js/testmode.js`

## 运行与构建

- 网页版：直接用浏览器打开 `index.html`
- Android：`bash android/build-apk.sh`（需要 Android SDK platforms;android-34 与 build-tools;34.0.0）；已构建的 APK 见 Releases
- Windows 桌面版（Electron）：`npm install` 后执行 `npm run dist:win`；已构建的安装包见 Releases。
- 验收脚本：`python3 tests/verify*.py`

## 版本历史

- v0.0.1 · 初始MVP（手机版+APK）
- v0.0.2 · 108天赋+100年度事件
- v0.0.3 · 结婚误判结局修复
- v0.0.4 · 稳定性验收
- v0.0.5 · 电脑版双栏+Windows exe
- **v0.0.6** · 都市扩展：300事件+负债出轨
