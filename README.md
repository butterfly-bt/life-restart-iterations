# 人生重启模拟器

当前版本：**v0.0.5** · 第 5 轮迭代：电脑版双栏+Windows exe

电脑版宽屏双栏、键盘快捷键、Windows exe 打包（Electron 优先方案）

## 本代更新文件

- `css/style.css`
- `desktop/main.js`
- `index.html`
- `js/app.js`
- `js/desktop.js`
- `package.json`
- `tests/verify_desktop.py`
- `tests/verify_electron.py`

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
- **v0.0.5** · 电脑版双栏+Windows exe
