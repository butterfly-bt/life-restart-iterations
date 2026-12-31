# 人生重启模拟器

当前版本：**v0.0.7** · 第 7 轮迭代：电脑端改用Tauri

“电脑端用 tauri”，桌面壳从 Electron 切换为 Tauri 2，保留 APK 打包，新增资源同步与 Windows 交叉编译配置

## 本代更新文件

- `package.json`
- `src-tauri/Cargo.lock`
- `src-tauri/Cargo.toml`
- `src-tauri/build.rs`
- `src-tauri/capabilities/default.json`
- `src-tauri/icons/128x128.png`
- `src-tauri/icons/256x256.png`
- `src-tauri/icons/32x32.png`
- `src-tauri/icons/512x512.png`
- `src-tauri/icons/icon.ico`
- `src-tauri/src/main.rs`
- `src-tauri/tauri.conf.json`
- `tools/sync-dist.sh`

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
- **v0.0.7** · 电脑端改用Tauri
