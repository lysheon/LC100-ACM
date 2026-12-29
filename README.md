# 🧩 LC100 · LeetCode Hot100 / CodeTop

[![License](https://img.shields.io/badge/License-MIT-22c55e.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
![Languages](https://img.shields.io/badge/Languages-9-3b82f6)
![Problems](https://img.shields.io/badge/Problems-121-f59e0b)

**简体中文** | [English](README.en.md)

> 🎯 一个为面试冲刺而生的算法刷题平台：九种语言、核心代码 / ACM 双模式判题、题解推导、错题复习与跨设备同步，开箱即用。

---

## ✨ 刷题功能

| 功能 | 说明 |
| --- | --- |
| 🐍 **九语言双模式** | 支持 Python、JavaScript、TypeScript、C++、C、Rust、Java、Go 和 Swift，每种语言均有核心代码与 ACM 两种模式。草稿按题目、语言、模式分别保存。 |
| ✍️ **智能编辑器** | 只补全当前文档中出现过的名字；上下键选择，Tab / Enter 接受，Esc 关闭。支持语法诊断、自动缩进、括号配对和 Python 断点调试。 |
| 🖥️ **工作台** | 可调整分栏与控制台尺寸，支持自测、正式判题、提交历史、练习和考试模式。窄屏和深色主题可用。 |
| 📖 **完整题解** | 「显示完整题解」提供力扣高赞前三篇链接、站内推导、演算、易错点、复杂度对比和参考代码。 |
| 📝 **总结与错题** | 每道题都能写总结。判题失败后自动收录错题，可安排三轮复习。移出错题集会保留总结，旧错题笔记会合并到总结。 |
| ☁️ **账号与同步** | 登录后可查看个人看板、提交热力图、历史记录，支持跨设备同步与备份。 |

> Hot100 按 17 个专题整理 100 道题。CodeTop 按面试频度排列 121 道题，支持公司筛选。两份题单共用同一道题的刷题记录、个人总结和错题复习进度。

---

## 🚀 快速启动

### 🪟 Windows 桌面版

双击 `LC100-ACM.exe` 即可打开线上刷题界面，登录网站账号就能继续原来的进度。桌面版需要联网，优先用 Edge 或 Chrome 的独立窗口打开。
[⬇️ 下载 Windows 桌面版](https://github.com/lysheon/LC100-ACM/releases/latest/download/LC100-ACM.exe)

从源码生成启动器时，在项目根目录的 PowerShell 运行 `.\desktop\build.ps1`。生成的 `desktop\dist\LC100-ACM.exe` 可单独分发。

网页和启动器共用 [Hot100 标识](frontend/src/assets/hot100.svg)。修改 SVG 后，在装有 Edge 的开发环境运行 `node scripts/generate-icon.mjs` 更新 `desktop/lc100.ico`，再重新构建启动器。

### 💻 本机开发

推荐 Node.js 22，已在 Node.js 20.15 上验证。请从仓库根目录运行。

```bash
npm ci
npm run dev
```

`npm ci` 会生成共享模块和题库索引。开发模式由同一个 Node 服务提供 Vite 热更新、账号和判题接口。默认打开 [本机网站](http://127.0.0.1:8940/)，端口占用时依次尝试到 8960。以终端打印的地址为准。

`npm start` 构建并启动正式版。已经运行过 `npm run build` 时，可用 `node backend/src/server.js 8940` 指定端口并复用已有构建。按 Ctrl+C 停止。

### 🧭 开发导航

| 要做的事 | 入口 |
| --- | --- |
| 🎨 改页面、编辑器、样式 | [frontend/src](frontend/src/) |
| 🔌 改接口、账号、数据库 | [backend/src](backend/src/) |
| ⚖️ 改判题、运行器、语言模板 | [judge](judge/) 和 [shared](shared/) |
| ➕ 增加题目或修改题解 | [题库维护指南](docs/problem-authoring.md) |
| 🏗️ 了解目录分工、校验、打包和回滚 | [项目结构与开发规范](docs/architecture.md) |

修改后运行 `npm run check`。本地可用 `npm run hooks:install` 在本仓库启用提交前检查。完整回归使用 `npm test` 和 `npm run validate`，工具链要求见开发规范。

---

## 📁 项目结构

```text
.
├── frontend/                # 网页前端（Vite 构建）
│   ├── index.html
│   └── src/
│       ├── main.js          # 入口
│       ├── router/          # 路由与页面切换
│       ├── pages/           # 首页、做题、登录、错题集、个人看板
│       ├── components/      # 顶栏、命令面板、题解、提交列表等
│       ├── editor/          # Monaco 编辑器封装、补全与缩进
│       ├── services/        # 账号与数据接口
│       ├── store/           # 主题、分栏等显示状态
│       ├── styles/          # 基础、组件、布局、响应式与主题样式
│       ├── utils/           # Markdown、HTML 工具
│       └── assets/          # 图标资源
├── backend/                 # Node.js 服务
│   └── src/
│       ├── server.js        # HTTP 入口与静态资源
│       ├── routes/          # 账号、资源、判题接口
│       ├── services/        # 账号与判题队列
│       ├── middleware/      # HTTP 处理、登录限流
│       ├── database/        # SQLite 与账号存储
│       └── config/          # 数据目录配置
├── judge/                   # 判题引擎
│   ├── engine/              # 自测/提交流程、编解码、模板与判定
│   ├── languages/           # C/C++/Go/Java/JS/TS/Python/Rust/Swift 驱动
│   ├── comparators/         # 输出比较规则
│   ├── runners/             # 本机、远程与浏览器传输
│   └── sandbox/             # gVisor 隔离沙箱入口与客户端
├── shared/                  # 前后端与判题器共享
│   ├── languages.ts         # 语言定义（编译为同名 .js）
│   ├── judge-contract.ts    # 判题请求与结果契约（编译为同名 .js）
│   └── records/             # 草稿、提交、进度、复习与备份
├── problems/                # 题库
│   ├── catalog/             # 每题独立目录：题面、用例、题解、模板、参考解
│   ├── collections/         # Hot100 与 CodeTop 题单定义
│   ├── rankings/            # CodeTop 频度快照
│   └── index.js             # 题库入口与按需加载
├── scripts/                 # 索引生成、题单/题解更新、图标、校验与打包
├── tests/                   # 账号、判题、题库、发布与浏览器回归测试
├── deploy/                  # systemd、Nginx、gVisor 部署与发布脚本
├── desktop/                 # Windows 启动器源码与打包脚本
├── docs/                    # 架构说明与题库维护指南
├── tools/                   # 兼容旧部署路径的 serve.js / sandbox-entry.js
└── .github/workflows/       # CI 检查、构建与自动部署
```

各目录的职责边界、校验命令与发布回滚流程见 [项目结构与开发规范](docs/architecture.md)。

---

## ⚙️ 配置说明

### 1. 🧠 编辑器与浏览器 Python 环境

Monaco Editor 0.52.2 与 Pyodide 0.28.2 优先从 `vendor/` 加载，缺失时尝试 jsDelivr。编辑器加载失败时会退回支持 Tab 缩进的文本框。运行 `npm run fetch-vendor` 可预先下载依赖，供断网时使用。

### 2. ⚖️ 本地与统一判题

本地服务默认通过 `/api/judge` 执行九种语言。只需安装会用到的语言。Windows 还会搜索项目下的 `.toolchains/w64devkit/bin`、`.toolchains/go/bin` 和 `.toolchains/rust/bin`。

| 语言 | 模式 | 本地工具链 |
| --- | --- | --- |
| 🐍 Python | 核心、ACM | Python 3，Windows 使用 `python`，其他平台使用 `python3` |
| 🟨 JavaScript | 核心、ACM | Node.js |
| 🔷 TypeScript | 核心、ACM | `npm ci` 安装的 TypeScript 5.9.3，按 ES2022 类型检查后由 Node.js 执行 |
| ⚔️ C++ | 核心、ACM | `g++`，C++17 |
| 🔧 C | 核心、ACM | `gcc`，C17 |
| 🦀 Rust | 核心、ACM | `rustc`，Edition 2021，使用标准库 |
| ☕ Java | 核心、ACM | JDK 17+ 的 `javac` 和 `java` |
| 🐹 Go | 核心、ACM | `go` 和标准库 |
| 🦅 Swift | 核心、ACM | `swiftc` 与 Foundation |

#### 📦 起始代码与标准库

核心代码参考[力扣编译环境](https://support.leetcode.com/hc/en-us/articles/360011833974-What-are-the-environments-for-the-programming-languages)，只需实现给定的函数或类。ACM 参考[牛客笔试模式](https://hr.nowcoder.com/article/486)，提交完整程序，自己处理输入输出。不同考试提供的依赖会有差异，本站各题统一采用下表的基础配置。

| 语言 | 核心代码可直接使用 | ACM 编辑器预填 |
| --- | --- | --- |
| ⚔️ C++ | 常用标准库和 `using namespace std;`，含 `vector`、`string`、`function`、`unordered_map`、`sort` 等 | `<iostream>` 和 `using namespace std;` |
| 🔧 C | `stdio.h`、`stdlib.h`、`stdbool.h`、`stddef.h`、`ctype.h`、`stdint.h`、`limits.h`、`string.h`、`math.h` | `stdio.h` |
| ☕ Java | `java.util.*` | `java.io.*` 和 `java.util.*` |
| 🐍 Python | `List`、`Optional`、`Counter`、`defaultdict`、`deque`、`heapq`、`bisect`、`math`、`cache` 等 | `import sys` |
| 🟨 JavaScript / 🔷 TypeScript | 语言内置对象 | `const fs = require('node:fs');` |
| 🐹 Go | 语言内置类型和题目节点 | `bufio`、`os`、缓冲流 `in` 和 `out`、退出时刷新输出 |
| 🦀 Rust | 标准预导入项，按签名预填 `Rc` 和 `RefCell` | `use std::io::{self, Read};` |
| 🦅 Swift | 预填 `import Foundation` | `import Foundation` |

核心代码中，C、C++、Java、Python 的常用依赖由判题器提供。Rust、Swift 的预填导入和所有语言的 ACM 预填依赖都在编辑器里，删掉后需要自己按需添加。其他库请自行引入。自测和正式提交使用相同规则。

核心代码判题器负责构造链表、二叉树等输入，以及检查原地修改和节点引用。C 的返回数组需填写 `returnSize`，二维数组还需填写 `returnColumnSizes`。Rust 普通链表使用 `Box`，涉及环或共享节点的题目使用 `Rc<RefCell<_>>`。

自测时，普通题输入 JSON 参数数组，例如两数之和可填 `[[2,7,11,15],9]`。设计题输入 `[操作列表,参数列表]`，例如 `[["MinStack","push","top"],[[],[3],[]]]`。

ACM 模式提供输入格式注释和程序入口。JavaScript 和 TypeScript 使用 Node.js 标准输入，支持 `require` 和顶层 `import`。在预填的 `fs` 声明下写 `const data = fs.readFileSync(0, 'utf8')` 读取输入，通过 `console.log` 输出结果。TypeScript 每次提交只编译一次，所有用例复用编译结果。

已有草稿保留原文。新建或主动重置时载入新版模板，重置会清空当前草稿。旧版 JS/TS ACM 草稿仍可用 `input`，点击「旧版 input · 切换」可以保留代码并改用标准输入。

仅通过本机静态服务器浏览时，Python、普通 JavaScript 核心代码和旧版 JS ACM 可回退到浏览器执行。使用 Node.js 模块或标准输入需要运行本机判题服务或使用线上网站。使用 `?judge=remote` 会把 C、C++、Rust、Java、Go、Swift 的源码和输入发送到 Judge0，失败后尝试 Wandbox。TypeScript 始终使用本机或本站的判题服务。

ACM 自测和正式提交使用相同的输出比较规则。最后一行可以不换行，例如 `4` 和 `4\n` 都能通过。行与行之间的换行和额外的空行仍会参与判题。第 4、295 题允许用整数或等值小数输出中位数。

#### 🕘 提交历史

- 做题页底部的「提交历史」显示本题的正式提交。个人看板的「提交历史」可以搜索题号和题名。两处均支持按结果、语言、模式筛选，每页 20 条。
- 点击一条提交可查看当时的代码、时间、判题结果和可用的运行耗时、通过用例数。练习模式记录首个失败用例或错误信息。考试提交不保存隐藏用例，考试模式下也不会展示练习历史中的失败用例。
- 「对比草稿」以同一道题、同一种语言和答题模式的草稿为准。查看和复制不会改变编辑器。选择「载入编辑器」并确认后才会替换对应草稿，可在 Monaco 中用 Ctrl/Cmd + Z 撤销。
- 每题最多保留最近 200 次正式提交。自测和手动复习不计入提交。累计提交次数不受明细上限影响。旧版没有保存的源码无法补回，列表会标记「无代码」。
- 备份默认包含历史代码。如果超过 5 MiB，可取消勾选「包含历史代码」导出不含历史源码和失败详情的备份。「合并」会保留备份之后的新提交并按编号去重。「替换」会用备份覆盖当前记录。导出文件含个人作答内容，请妥善保存。

#### 🔄 更新 CodeTop 题单

题库从 `problems/rankings/codetop.js` 读取 [CodeTop](https://codetop.cc/home/) 公开频度快照。按力扣题号和英文路径同时匹配，CodeTop 的「手撕快速排序」映射到 LC 912「排序数组」。公司榜只展示当前公司有记录的题目。同频时按题号升序排。总榜使用来源网站的总榜频度。页面标明快照日期，使用时无需访问第三方接口。

运行 `npm run update:codetop` 更新快照。脚本会逐页读取并控制请求间隔。公司数据异常或总榜没有完整覆盖 Hot 100 时保留旧文件。更新后运行 `npm run test:practice` 检查排序和数据完整性。

#### 🔗 力扣高赞题解

需要刷新链接时运行 `npm run update:solutions` 更新 `problems/catalog/<题号>-<slug>/references.json`。脚本使用力扣中文站的 `MOST_UPVOTE` 排序，保留官方题解，按题号和路径核对归属，并检查每题三篇、点赞降序和全局文章编号唯一。全部通过才会替换原快照。页面显示更新日期，打开题解时仅加载本站数据，点击文章链接才会访问力扣。

### 3. 👤 账号与数据备份

- 游客可浏览题库。进入题目或错题集时会引导至 `#/login` 登录或创建账号。注册时若浏览器保留有旧游客记录，可勾选迁移到新账号。
- 登录后的记录保存在系统应用数据目录的 `LC100-ACM/accounts.sqlite3`。Windows 的目录是 `%LOCALAPPDATA%\LC100-ACM`。账号密码使用独立盐值和 scrypt 派生后保存。连接同一服务的浏览器登录同一账号即可恢复进度和草稿。点击顶栏用户名进入 `#/profile` 个人看板，支持修改密码与退出登录。
- 登录后顶栏提供备份按钮，可导出当前账号数据。备份整套账号库时先停止服务，再复制数据库所在目录。可用 `LC100_DATA_DIR` 指定存储位置。
- 本机判题以启动服务的系统用户身份执行代码。账号隔离适用于共用本机的可信练习者。向外部用户开放编译执行需要独立的执行沙箱。

#### 🌐 多人部署

线上由 Nginx 提供 HTTPS，再转发到回环地址上的 `lc100-web`。登录后的账号和刷题记录保存在 `/var/lib/lc100-acm/accounts.sqlite3`，应用版本放在 `/opt/lc100-acm/releases/`。可信网站来源在 `/etc/lc100-acm/site.env` 的 `LC100_PUBLIC_ORIGINS` 中配置，多个 HTTPS 来源用逗号分隔。

线上判题需要登录。每份提交通过 Unix 套接字启动一个独立的 gVisor 沙箱，仅加载工具链和本次提交。沙箱关闭网络，限制为一个 CPU 核、640 MiB 内存，整次执行最长 125 秒。可用 `systemctl status lc100-web lc100-judge.socket lc100-certificate.timer` 检查网站、判题入口和证书续期。服务配置位于 `deploy/`。

发布脚本同步沙箱入口与共享模块。部署前请先阅读 [发布与回滚](docs/architecture.md#发布与回滚)。

---

## ⌨️ 快捷键

| 快捷键 | 功能 |
| --- | --- |
| `Ctrl + K` / `⌘ + K` | 打开全局命令面板搜索题目 |
| `Ctrl + Enter` / `⌘ + Enter` | 在做题页执行判题 |
| `Alt + ←` / `Alt + →` | 在当前题单队列中切换题目 |
| `Esc` | 关闭命令面板、右侧抽屉或左侧目录 |

---

## 📄 许可证与声明

- 项目自有代码基于 [MIT License](./LICENSE) 开源。第三方组件许可详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
- 题单结构与题面仅作个人算法学习与面试练习参考，与 LeetCode / 力扣无隶属或授权关系。
