# 🧩 LC100 · LeetCode Hot100 / CodeTop

[![License](https://img.shields.io/badge/License-MIT-22c55e.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
![Languages](https://img.shields.io/badge/Languages-9-3b82f6)
![Problems](https://img.shields.io/badge/Problems-121-f59e0b)

**简体中文** | [English](README.en.md)

> 🎯 一个为面试冲刺而生的算法刷题平台：九种语言、核心代码 / ACM 双模式判题、题解推导、错题复习与跨设备同步，开箱即用。

---

## ✨ 功能亮点

| 功能 | 说明 |
| --- | --- |
| 🐍 **九语言双模式** | Python、JavaScript、TypeScript、C++、C、Rust、Java、Go、Swift，均支持核心代码与 ACM 两种模式。草稿按题目、语言、模式分别保存。 |
| ✍️ **智能编辑器** | 只补全当前文档中出现过的名字；支持语法诊断、自动缩进、括号配对和 Python 断点调试。 |
| 🖥️ **工作台** | 可调整分栏与控制台，支持自测、正式判题、提交历史、练习和考试模式；适配窄屏与深色主题。 |
| 📖 **完整题解** | 提供力扣高赞题解链接、站内推导、演算、易错点、复杂度对比和参考代码。 |
| 📝 **总结与错题** | 每道题可写总结；判题失败自动收录错题，支持三轮复习。 |
| ☁️ **账号与同步** | 个人看板、提交热力图、历史记录、跨设备同步与备份。 |

> Hot100 按 17 个专题整理 100 道题。CodeTop 按面试频度排列 121 道题，支持公司筛选。两份题单共用刷题记录、个人总结和错题复习进度。

---

## 🚀 快速开始

### 🪟 Windows 启动器

`LC100-ACM.exe` 是一个轻量启动器：双击后会用 Edge 或 Chrome 的应用窗口打开线上刷题网站，登录账号即可继续原有进度。**它不是离线客户端，需要联网。**
[⬇️ 下载 Windows 启动器](https://github.com/lysheon/LC100-ACM/releases/latest/download/LC100-ACM.exe)

从源码构建：在项目根目录的 PowerShell 运行 `.\desktop\build.ps1`，产物为 `desktop\dist\LC100-ACM.exe`，可单独分发。

### 💻 本机开发

推荐 Node.js 22（已在 20.15 验证），在仓库根目录运行：

```bash
npm ci
npm run dev
```

`npm ci` 会生成共享模块和题库索引。开发模式由单个 Node 服务提供 Vite 热更新、账号与判题接口，默认打开 [http://127.0.0.1:8940/](http://127.0.0.1:8940/)（端口占用时依次尝试到 8960，以终端输出为准）。

`npm start` 构建并启动正式版。已运行过 `npm run build` 时，可用 `node backend/src/server.js 8940` 指定端口复用构建。按 Ctrl+C 停止。

### 🧭 开发导航

| 要做的事 | 入口 |
| --- | --- |
| 🎨 改页面、编辑器、样式 | [frontend/src](frontend/src/) |
| 🔌 改接口、账号、数据库 | [backend/src](backend/src/) |
| ⚖️ 改判题、运行器、语言模板 | [judge](judge/) 和 [shared](shared/) |
| ➕ 增加题目或修改题解 | [题库维护指南](docs/problem-authoring.md) |
| 🏗️ 目录分工、校验、打包与回滚 | [项目结构与开发规范](docs/architecture.md) |

修改后运行 `npm run check`；本地可用 `npm run hooks:install` 启用提交前检查。完整回归使用 `npm test` 和 `npm run validate`。

---

## 📁 项目结构

```text
.
├── frontend/          # 网页前端：Vite、路由、页面、编辑器、样式
├── backend/           # Node.js 服务：接口、账号、SQLite、判题队列
├── judge/             # 判题引擎：引擎、语言驱动、比较器、运行器、沙箱
├── shared/            # 前后端共享：语言定义、判题契约、刷题记录
├── problems/          # 题库：catalog 按题目录、collections 题单、rankings 快照
├── scripts/           # 索引生成、题单/题解更新、图标、校验与打包
├── tests/             # 账号、判题、题库、发布与浏览器回归测试
├── deploy/            # systemd、Nginx、gVisor 配置与发布脚本
├── desktop/           # Windows 启动器源码与构建脚本
├── docs/              # 架构说明与题库维护指南
├── tools/             # 兼容旧部署路径的 serve.js / sandbox-entry.js
└── .github/workflows/ # CI 检查、构建与自动部署
```

各目录的职责边界与开发规范见 [项目结构与开发规范](docs/architecture.md)。

---

## ⚖️ 判题与语言

支持 Python、JavaScript、TypeScript、C++、C、Rust、Java、Go、Swift，全部支持核心代码与 ACM 双模式。各语言工具链要求、起始模板、标准库预置与判题比较规则见 [语言与判题说明](docs/architecture.md#语言与判题说明)。

编辑器与浏览器 Python 环境优先从 `vendor/` 加载 Monaco 与 Pyodide，缺失时回退 jsDelivr；运行 `npm run fetch-vendor` 可提前下载离线使用。

---

## 👤 账号与数据

- 游客可浏览题库，登录后可同步进度、草稿、总结和错题。数据保存在系统应用数据目录的 `LC100-ACM/accounts.sqlite3`（可用 `LC100_DATA_DIR` 指定）；账号密码使用独立盐值 + scrypt 保存。
- 顶栏提供备份导出；备份较大时可选择不包含历史代码。个人看板支持修改密码与退出登录。
- 本机判题以服务运行用户身份执行代码，仅适用于可信的共用环境；线上部署与沙箱配置见 [部署与回滚](docs/architecture.md#发布与回滚)。

---

## 📄 许可证与声明

- 项目自有代码基于 [MIT License](./LICENSE) 开源。第三方组件许可详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
- 题单结构与题面仅作个人算法学习与面试练习参考，与 LeetCode / 力扣无隶属或授权关系。
