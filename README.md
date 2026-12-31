# 人生重启模拟器

当前版本：**v0.0.12** · 第 12 轮迭代：打包+踩坑日志+游戏背景

全部产物打包、踩坑日志、游戏基础背景文档

## 本代更新文件

- `docs/游戏基础背景.md`
- `docs/踩坑日志.md`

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
- v0.0.11 · 职业系统
- **v0.0.12** · 打包+踩坑日志+游戏背景
