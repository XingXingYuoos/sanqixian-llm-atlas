# 三七弦 · 大模型展廊 — 原生双端桌面与移动客户端（Tauri 2）

本目录为「三七弦 · 大模型展廊（LLM GALLERY）」独立原生客户端工程（`clients/`），不复用网页顶栏与页脚布局，面向桌面端（Windows / macOS）与移动端（Android / iOS PWA）分别提供原生交互范式，并通过 Tauri 2 单代码库统一编译打包。

## 界面范式与离线数据底座

- **桌面科研工作台（`native/desktop.html`）**：64px 左侧功能轨、`⌘K` 分栏命令面板、可拖拽双栏分屏、数字键 `1–5` 切台、154 模型五层张量解剖、显存带宽演算台、算子手撕实时 Python 语法高亮与离线四项契约自检、86 张结构化闪卡与前沿指标雷达。
- **移动触控交互端（`native/mobile.html`）**：底部四栏原生架构、左右物理滑卡与 3D 翻面、五层丝弦脊柱单指纵滑拨弦、三档景深底抽屉与旗舰模型快比、防手指遮挡悬浮读数放大镜（Loupe）刻盘与 Spotlight 快搜。
- **双外观体系**：支持 Apple 浅色光学精瓷与 Linear 黑曜石暗场切换（复用七家实验室官方深色高明度色表），预置 4 套自托管 SIL OFL-1.1 字体与离线知识数据集（打包运行目录 `dist-web/` 约 `4.06 MB`）。

## 本地开发与校验

```bash
cd clients
npm run sync:native   # 组装独立离线包 dist-web/（无需外部网页源码目录）
npm run check         # JSON 配置、Tauri/PWA 入口、JS 语法、CSS 括号与必需资产全量校验
npm run preview       # 启动双端实时交互预览台 http://127.0.0.1:8780/native/studio.html
```

## 云端多平台构建（GitHub Actions）

根目录流水线 `.github/workflows/release-clients.yml` 支持手动 `workflow_dispatch` 与 `client-v*` 标签触发，在云端并行构建：

- **Windows x64**：NSIS 安装程序（`.exe`）与 WiX 安装包（`.msi`）
- **macOS Universal**：Apple Silicon + Intel 通用镜像（`.dmg`）
- **Android arm64**：对齐并签名的独立安装包（`.apk`，入口切换至 `native/mobile.html`）
- **产物校验**：自动汇总并生成 `SHA256SUMS.txt` 及草稿 GitHub Release，供 `sanqixian.com` 官网核验分发。
