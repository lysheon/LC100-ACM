# 🧩 LC100 · LeetCode Hot100 / CodeTop

[![License](https://img.shields.io/badge/License-MIT-22c55e.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
![Languages](https://img.shields.io/badge/Languages-9-3b82f6)
![Problems](https://img.shields.io/badge/Problems-121-f59e0b)

> 🎯 一个为面试冲刺而生的算法刷题平台：九种语言、核心代码 / ACM 双模式判题、题解推导、错题复习与跨设备同步，开箱即用。
>
> 🎯 An interview-focused algorithm practice platform with 9 languages, dual-mode judging (Core & ACM), solution walkthroughs, mistake review, and cross-device sync.

🇨🇳 中文 · 🌐 English · Bilingual README

---

## ✨ 刷题功能 · Features

| 功能 Feature | 说明 Description |
| --- | --- |
| 🐍 **九语言双模式** · 9 Languages, 2 Modes | 支持 Python、JavaScript、TypeScript、C++、C、Rust、Java、Go 和 Swift，每种语言均有核心代码与 ACM 两种模式。草稿按题目、语言、模式分别保存。<br>Python, JS, TS, C++, C, Rust, Java, Go & Swift — each with Core Code and ACM modes. Drafts are saved per problem, language and mode. |
| ✍️ **智能编辑器** · Smart Editor | 只补全当前文档中出现过的名字；上下键选择，Tab / Enter 接受，Esc 关闭。支持语法诊断、自动缩进、括号配对和 Python 断点调试。<br>Completes only identifiers already present in the file. Arrow keys to choose, Tab/Enter to accept, Esc to close. Includes diagnostics, auto-indent, bracket matching and a Python debugger. |
| 🖥️ **工作台** · Workbench | 可调整分栏与控制台尺寸，支持自测、正式判题、提交历史、练习和考试模式。窄屏和深色主题可用。<br>Resizable split panes and console, self-test, official submission, submission history, practice & exam modes. Responsive layout and dark theme. |
| 📖 **完整题解** · Full Solutions | 「显示完整题解」提供力扣高赞前三篇链接、站内推导、演算、易错点、复杂度对比和参考代码。<br>Shows top-3 LeetCode voted posts, in-site derivations, walkthroughs, pitfalls, complexity comparisons and reference code. |
| 📝 **总结与错题** · Notes & Review | 每道题都能写总结。判题失败后自动收录错题，可安排三轮复习。移出错题集会保留总结，旧错题笔记会合并到总结。<br>Per-problem notes. Failed submissions auto-enter the mistake set with 3-round review scheduling. Notes survive removal from the set. |
| ☁️ **账号与同步** · Accounts & Sync | 登录后可查看个人看板、提交热力图、历史记录，支持跨设备同步与备份。<br>Personal dashboard, submission heatmap, history, cross-device sync and backups after sign-in. |

---

## 🚀 快速启动 · Quick Start

### 🪟 Windows 桌面版 · Desktop App

双击 `LC100-ACM.exe` 即可打开线上刷题界面，登录网站账号就能继续原来的进度。桌面版需要联网，优先用 Edge 或 Chrome 的独立窗口打开。
[⬇️ 下载 Windows 桌面版](https://github.com/lysheon/LC100-ACM/releases/latest/download/LC100-ACM.exe)

*Double-click `LC100-ACM.exe` to open the hosted app with your existing account. Internet required; opens in an Edge/Chrome app window.*

从源码生成启动器：在项目根目录的 PowerShell 运行 `.\desktop\build.ps1`，生成的 `desktop\dist\LC100-ACM.exe` 可单独分发。

*To build the launcher from source, run `.\desktop\build.ps1` in PowerShell; the output `desktop\dist\LC100-ACM.exe` is standalone.*

网页和启动器共用 [Hot100 标识](frontend/src/assets/hot100.svg)。修改 SVG 后，在装有 Edge 的开发环境运行 `node scripts/generate-icon.mjs` 更新 `desktop/lc100.ico`，再重新构建启动器。

*The web app and launcher share the [Hot100 logo](frontend/src/assets/hot100.svg). After editing the SVG, run `node scripts/generate-icon.mjs` (with Edge installed) to regenerate `desktop/lc100.ico`, then rebuild.*

### 💻 本机开发 · Local Development

推荐 Node.js 22，已在 Node.js 20.15 上验证。请从仓库根目录运行。
*Recommended Node.js 22 (verified on 20.15). Run from the repository root.*

```bash
npm ci
npm run dev
```

`npm ci` 会生成共享模块和题库索引。开发模式由同一个 Node 服务提供 Vite 热更新、账号和判题接口。默认打开 [本机网站](http://127.0.0.1:8940/)，端口占用时依次尝试到 8960，以终端打印的地址为准。

*`npm ci` generates shared modules and the problem index. Dev mode serves Vite HMR, accounts and judging from one Node process. Opens [http://127.0.0.1:8940/](http://127.0.0.1:8940/), trying ports up to 8960; use the URL printed in the terminal.*

`npm start` 构建并启动正式版。已经运行过 `npm run build` 时，可用 `node backend/src/server.js 8940` 指定端口并复用已有构建。按 Ctrl+C 停止。

*`npm start` builds and runs the production build. If already built, `node backend/src/server.js 8940` reuses it on a given port. Press Ctrl+C to stop.*

### 🧭 开发导航 · Where to Start

| 要做的事 · Task | 入口 · Entry |
| --- | --- |
| 🎨 改页面、编辑器、样式 · UI, editor, styles | [frontend/src](frontend/src/) |
| 🔌 改接口、账号、数据库 · APIs, accounts, database | [backend/src](backend/src/) |
| ⚖️ 改判题、运行器、语言模板 · Judge, runners, templates | [judge](judge/) 和 [shared](shared/) |
| ➕ 增加题目或修改题解 · Add/edit problems | [题库维护指南](docs/problem-authoring.md) |
| 🏗️ 了解目录分工、校验、打包和回滚 · Architecture & release | [项目结构与开发规范](docs/architecture.md) |

修改后运行 `npm run check`。本地可用 `npm run hooks:install` 在本仓库启用提交前检查。完整回归使用 `npm test` 和 `npm run validate`，工具链要求见开发规范。

*Run `npm run check` after changes. Use `npm run hooks:install` to enable the pre-commit hook. Full regression: `npm test` and `npm run validate`; toolchain requirements are in the architecture doc.*

---

## 📁 项目结构 · Project Structure

```text
.
├── frontend/                # 网页前端（Vite 构建）· Web app (Vite)
│   ├── index.html
│   └── src/
│       ├── main.js          # 入口 · Entry
│       ├── router/          # 路由与页面切换 · Router
│       ├── pages/           # 首页、做题、登录、错题集、个人看板 · Pages
│       ├── components/      # 顶栏、命令面板、题解、提交列表等 · Shared components
│       ├── editor/          # Monaco 编辑器封装、补全与缩进 · Editor integration
│       ├── services/        # 账号与数据接口 · Account & data APIs
│       ├── store/           # 主题、分栏等显示状态 · Display state
│       ├── styles/          # 基础、组件、布局、响应式与主题样式 · Styles
│       ├── utils/           # Markdown、HTML 工具 · Utilities
│       └── assets/          # 图标资源 · Assets
├── backend/                 # Node.js 服务 · Server
│   └── src/
│       ├── server.js        # HTTP 入口与静态资源 · HTTP entry & static assets
│       ├── routes/          # 账号、资源、判题接口 · Routes
│       ├── services/        # 账号与判题队列 · Services
│       ├── middleware/      # HTTP 处理、登录限流 · Middleware
│       ├── database/        # SQLite 与账号存储 · SQLite & accounts
│       └── config/          # 数据目录配置 · Config
├── judge/                   # 判题引擎 · Judge engine
│   ├── engine/              # 自测/提交流程、编解码、模板与判定 · Engine
│   ├── languages/           # C/C++/Go/Java/JS/TS/Python/Rust/Swift 驱动 · Drivers
│   ├── comparators/         # 输出比较规则 · Comparators
│   ├── runners/             # 本机、远程与浏览器传输 · Local/remote/transport
│   └── sandbox/             # gVisor 隔离沙箱入口与客户端 · Sandbox
├── shared/                  # 前后端与判题器共享 · Shared modules
│   ├── languages.ts         # 语言定义（编译为同名 .js）· Language definitions
│   ├── judge-contract.ts    # 判题请求与结果契约（编译为同名 .js）· Judge contract
│   └── records/             # 草稿、提交、进度、复习与备份 · Records & backup
├── problems/                # 题库 · Problem bank
│   ├── catalog/             # 每题独立目录：题面、用例、题解、模板、参考解 · Per-problem dirs
│   ├── collections/         # Hot100 与 CodeTop 题单定义 · Problem lists
│   ├── rankings/            # CodeTop 频度快照 · CodeTop frequency snapshot
│   └── index.js             # 题库入口与按需加载 · Index & lazy loading
├── scripts/                 # 索引生成、题单/题解更新、图标、校验与打包 · Tooling
├── tests/                   # 账号、判题、题库、发布与浏览器回归测试 · Tests
├── deploy/                  # systemd、Nginx、gVisor 部署与发布脚本 · Deployment
├── desktop/                 # Windows 启动器源码与打包脚本 · Windows launcher
├── docs/                    # 架构说明与题库维护指南 · Docs
├── tools/                   # 兼容旧部署路径的 serve.js / sandbox-entry.js · Compat shims
└── .github/workflows/       # CI 检查、构建与自动部署 · CI/CD
```

各目录的职责边界、校验命令与发布回滚流程见 [项目结构与开发规范](docs/architecture.md)。
*See [Architecture](docs/architecture.md) for boundaries, checks and release/rollback workflow.*

---

## ⚙️ 配置说明 · Configuration

### 1. 🧠 编辑器与浏览器 Python 环境 · Editor & Browser Python

Monaco Editor 0.52.2 与 Pyodide 0.28.2 优先从 `vendor/` 加载，缺失时尝试 jsDelivr。编辑器加载失败时会退回支持 Tab 缩进的文本框。运行 `npm run fetch-vendor` 可预先下载依赖，供断网时使用。

*Monaco Editor 0.52.2 and Pyodide 0.28.2 load from `vendor/` first, falling back to jsDelivr. If loading fails, a Tab-aware textarea is used. Run `npm run fetch-vendor` to pre-download for offline use.*

### 2. ⚖️ 本地与统一判题 · Local & Unified Judging

本地服务默认通过 `/api/judge` 执行九种语言。只需安装会用到的语言。Windows 还会搜索项目下的 `.toolchains/w64devkit/bin`、`.toolchains/go/bin` 和 `.toolchains/rust/bin`。

*The local server runs all 9 languages via `/api/judge`; install only what you need. On Windows it also searches `.toolchains/w64devkit/bin`, `.toolchains/go/bin` and `.toolchains/rust/bin`.*

| 语言 · Language | 模式 · Modes | 本地工具链 · Local Toolchain |
| --- | --- | --- |
| 🐍 Python | 核心、ACM · Core, ACM | Python 3，Windows 使用 `python`，其他平台使用 `python3` |
| 🟨 JavaScript | 核心、ACM · Core, ACM | Node.js |
| 🔷 TypeScript | 核心、ACM · Core, ACM | `npm ci` 安装的 TypeScript 5.9.3，按 ES2022 类型检查后由 Node.js 执行 |
| ⚔️ C++ | 核心、ACM · Core, ACM | `g++`，C++17 |
| 🔧 C | 核心、ACM · Core, ACM | `gcc`，C17 |
| 🦀 Rust | 核心、ACM · Core, ACM | `rustc`，Edition 2021，使用标准库 |
| ☕ Java | 核心、ACM · Core, ACM | JDK 17+ 的 `javac` 和 `java` |
| 🐹 Go | 核心、ACM · Core, ACM | `go` 和标准库 |
| 🦅 Swift | 核心、ACM · Core, ACM | `swiftc` 与 Foundation |

#### 📦 起始代码与标准库 · Languages & Stdlib

核心代码参考[力扣编译环境](https://support.leetcode.com/hc/en-us/articles/360011833974-What-are-the-environments-for-the-programming-languages)，只需实现给定的函数或类。ACM 参考[牛客笔试模式](https://hr.nowcoder.com/article/486)，提交完整程序，自己处理输入输出。不同考试提供的依赖会有差异，本站各题统一采用下表的基础配置。

*Core mode follows the LeetCode environment; implement the given function/class only. ACM mode follows Nowcoder written-test style: submit a full program with your own I/O. The table below is the unified baseline.*

| 语言 · Language | 核心代码可直接使用 · Available in Core | ACM 编辑器预填 · ACM Prefilled |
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

*Core-mode imports for C/C++/Java/Python are injected by the judge. Rust/Swift core imports and all ACM prefills live in the editor — re-add them if deleted. Self-test and submission follow the same rules.*

核心代码判题器负责构造链表、二叉树等输入，以及检查原地修改和节点引用。C 的返回数组需填写 `returnSize`，二维数组还需填写 `returnColumnSizes`。Rust 普通链表使用 `Box`，涉及环或共享节点的题目使用 `Rc<RefCell<_>>`。

*The judge builds linked-list/tree inputs and validates in-place edits and node references. C array returns need `returnSize` (and `returnColumnSizes` for 2D). Rust uses `Box` for plain lists and `Rc<RefCell<_>>` for cycles/shared nodes.*

自测时，普通题输入 JSON 参数数组，例如两数之和可填 `[[2,7,11,15],9]`。设计题输入 `[操作列表,参数列表]`，例如 `[["MinStack","push","top"],[[],[3],[]]]`。

*For self-test, pass a JSON array of arguments, e.g. `[[2,7,11,15],9]`. Design problems use `[operations, params]`, e.g. `[["MinStack","push","top"],[[],[3],[]]]`.*

ACM 模式提供输入格式注释和程序入口。JavaScript 和 TypeScript 使用 Node.js 标准输入，支持 `require` 和顶层 `import`。在预填的 `fs` 声明下写 `const data = fs.readFileSync(0, 'utf8')` 读取输入，通过 `console.log` 输出结果。TypeScript 每次提交只编译一次，所有用例复用编译结果。

*ACM mode includes input-format comments and a program entry. JS/TS use Node.js stdin with `require` and top-level `import`: read via `const data = fs.readFileSync(0, 'utf8')`, print via `console.log`. TypeScript compiles once per submission and reuses it across cases.*

已有草稿保留原文。新建或主动重置时载入新版模板，重置会清空当前草稿。旧版 JS/TS ACM 草稿仍可用 `input`，点击「旧版 input · 切换」可以保留代码并改用标准输入。

*Existing drafts keep their text. New/reset drafts load the new templates (reset clears the draft). Legacy JS/TS ACM drafts can keep `input` or click “Legacy input · Switch” to keep the code and move to stdin.*

仅通过本机静态服务器浏览时，Python、普通 JavaScript 核心代码和旧版 JS ACM 可回退到浏览器执行。使用 Node.js 模块或标准输入需要运行本机判题服务或使用线上网站。使用 `?judge=remote` 会把 C、C++、Rust、Java、Go、Swift 的源码和输入发送到 Judge0，失败后尝试 Wandbox。TypeScript 始终使用本机或本站的判题服务。

*On a static server only, Python, plain JS core and legacy JS ACM fall back to in-browser execution. Node modules and stdin require the local judge service or the hosted site. `?judge=remote` sends C/C++/Rust/Java/Go/Swift code and input to Judge0, then Wandbox on failure. TypeScript always uses the local/site judge.*

ACM 自测和正式提交使用相同的输出比较规则。最后一行可以不换行，例如 `4` 和 `4\n` 都能通过。行与行之间的换行和额外的空行仍会参与判题。第 4、295 题允许用整数或等值小数输出中位数。

*ACM self-test and submission share the same comparison rules. A single trailing newline is optional (`4` and `4\n` both pass); inner blank lines still matter. Problems 4 and 295 accept integers or equivalent decimals for the median.*

#### 🕘 提交历史 · Submission History

- 做题页底部的「提交历史」显示本题的正式提交。个人看板的「提交历史」可以搜索题号和题名。两处均支持按结果、语言、模式筛选，每页 20 条。
- 点击一条提交可查看当时的代码、时间、判题结果和可用的运行耗时、通过用例数。练习模式记录首个失败用例或错误信息。考试提交不保存隐藏用例，考试模式下也不会展示练习历史中的失败用例。
- 「对比草稿」以同一道题、同一种语言和答题模式的草稿为准。查看和复制不会改变编辑器。选择「载入编辑器」并确认后才会替换对应草稿，可在 Monaco 中用 Ctrl/Cmd + Z 撤销。
- 每题最多保留最近 200 次正式提交。自测和手动复习不计入提交。累计提交次数不受明细上限影响。旧版没有保存的源码无法补回，列表会标记「无代码」。
- 备份默认包含历史代码。如果超过 5 MiB，可取消勾选「包含历史代码」导出不含历史源码和失败详情的备份。「合并」会保留备份之后的新提交并按编号去重。「替换」会用备份覆盖当前记录。导出文件含个人作答内容，请妥善保存。

*Submission history on the problem page lists official submissions; the profile page adds search by ID/title. Both filter by verdict, language and mode (20 per page). Click a record to see code, time, verdict, runtime, passed cases, and the first failing case in practice mode (hidden cases are neither saved nor shown in exam mode). “Compare draft” uses the same problem/language/mode draft; viewing/copying doesn't modify the editor, “Load into editor” replaces the draft after confirmation and can be undone with Ctrl/Cmd+Z. Up to 200 official submissions are kept per problem; self-tests and manual reviews don't count. Legacy records without source show “No code”. Backups include history by default; if over 5 MiB, uncheck “Include history” to drop source and failure details. “Merge” keeps newer submissions and deduplicates by ID; “Replace” overwrites. Exported files contain personal answers — store them safely.*

#### 🔄 更新 CodeTop 题单 · Updating CodeTop

题库从 `problems/rankings/codetop.js` 读取 [CodeTop](https://codetop.cc/home/) 公开频度快照。按力扣题号和英文路径同时匹配，CodeTop 的「手撕快速排序」映射到 LC 912「排序数组」。公司榜只展示当前公司有记录的题目。同频时按题号升序排。总榜使用来源网站的总榜频度。页面标明快照日期，使用时无需访问第三方接口。

*The bank reads a public CodeTop frequency snapshot from `problems/rankings/codetop.js`, matched by LeetCode ID + English slug (CodeTop's “手撕快速排序” maps to LC 912). Company lists show only recorded problems; ties sort by ID ascending; the overall list uses the source's overall frequency. The snapshot date is shown and no third-party API is called at runtime.*

运行 `npm run update:codetop` 更新快照。脚本会逐页读取并控制请求间隔。公司数据异常或总榜没有完整覆盖 Hot 100 时保留旧文件。更新后运行 `npm run test:practice` 检查排序和数据完整性。

*Run `npm run update:codetop` to refresh the snapshot. It pages through with throttling and keeps the old file if company data is abnormal or the overall list doesn't fully cover Hot100. Then run `npm run test:practice` to verify ordering and integrity.*

#### 🔗 力扣高赞题解 · Top-Voted Solutions

需要刷新链接时运行 `npm run update:solutions` 更新 `problems/catalog/<题号>-<slug>/references.json`。脚本使用力扣中文站的 `MOST_UPVOTE` 排序，保留官方题解，按题号和路径核对归属，并检查每题三篇、点赞降序和全局文章编号唯一。全部通过才会替换原快照。页面显示更新日期，打开题解时仅加载本站数据，点击文章链接才会访问力扣。

*Run `npm run update:solutions` to refresh `problems/catalog/<id>-<slug>/references.json`. It uses LeetCode CN's `MOST_UPVOTE` ordering, keeps official editorials, verifies ownership by ID + slug, and checks exactly 3 per problem, descending votes and globally unique article IDs before replacing. The page shows the update date; solutions load only local data and visit LeetCode only when you click an article link.*

### 3. 👤 账号与数据备份 · Accounts & Backup

- 游客可浏览题库。进入题目或错题集时会引导至 `#/login` 登录或创建账号。注册时若浏览器保留有旧游客记录，可勾选迁移到新账号。
- 登录后的记录保存在系统应用数据目录的 `LC100-ACM/accounts.sqlite3`。Windows 的目录是 `%LOCALAPPDATA%\LC100-ACM`。账号密码使用独立盐值和 scrypt 派生后保存。连接同一服务的浏览器登录同一账号即可恢复进度和草稿。点击顶栏用户名进入 `#/profile` 个人看板，支持修改密码与退出登录。
- 登录后顶栏提供备份按钮，可导出当前账号数据。备份整套账号库时先停止服务，再复制数据库所在目录。可用 `LC100_DATA_DIR` 指定存储位置。
- 本机判题以启动服务的系统用户身份执行代码。账号隔离适用于共用本机的可信练习者。向外部用户开放编译执行需要独立的执行沙箱。

*Guests can browse the bank; entering a problem or mistakes page redirects to `#/login`. New accounts can migrate legacy guest data. Records live in `LC100-ACM/accounts.sqlite3` under the OS app-data dir (Windows: `%LOCALAPPDATA%\LC100-ACM`); passwords use per-account salt + scrypt. Signing into the same service on another browser restores progress and drafts. Click the topbar username for `#/profile` (change password / sign out). A backup button exports account data; to back up the whole database, stop the service and copy the data dir (override with `LC100_DATA_DIR`). Local judging runs as the service user — account isolation assumes trusted local users; exposing compile/run to untrusted users requires a sandbox.*

#### 🌐 多人部署 · Multi-user Deployment

线上由 Nginx 提供 HTTPS，再转发到回环地址上的 `lc100-web`。登录后的账号和刷题记录保存在 `/var/lib/lc100-acm/accounts.sqlite3`，应用版本放在 `/opt/lc100-acm/releases/`。可信网站来源在 `/etc/lc100-acm/site.env` 的 `LC100_PUBLIC_ORIGINS` 中配置，多个 HTTPS 来源用逗号分隔。

*Nginx terminates HTTPS and proxies to `lc100-web` on loopback. Accounts/records live in `/var/lib/lc100-acm/accounts.sqlite3`; releases in `/opt/lc100-acm/releases/`. Trusted origins go in `/etc/lc100-acm/site.env` as `LC100_PUBLIC_ORIGINS` (comma-separated).*

线上判题需要登录。每份提交通过 Unix 套接字启动一个独立的 gVisor 沙箱，仅加载工具链和本次提交。沙箱关闭网络，限制为一个 CPU 核、640 MiB 内存，整次执行最长 125 秒。可用 `systemctl status lc100-web lc100-judge.socket lc100-certificate.timer` 检查网站、判题入口和证书续期。服务配置位于 `deploy/`。

*Hosted judging requires sign-in. Each submission launches an isolated gVisor sandbox over a Unix socket with only the toolchain and the submission. No network, 1 CPU core, 640 MiB RAM, 125 s max. Check `systemctl status lc100-web lc100-judge.socket lc100-certificate.timer`. Service configs are in `deploy/`.*

发布脚本同步沙箱入口与共享模块。部署前请先阅读 [发布与回滚](docs/architecture.md#发布与回滚)。

*The release script syncs the sandbox entry and shared modules. Read [Release & Rollback](docs/architecture.md#发布与回滚) before deploying.*

---

## ⌨️ 快捷键 · Shortcuts

| 快捷键 · Shortcut | 功能 · Action |
| --- | --- |
| `Ctrl + K` / `⌘ + K` | 打开全局命令面板搜索题目 · Open global command palette |
| `Ctrl + Enter` / `⌘ + Enter` | 在做题页执行判题 · Run judge on problem page |
| `Alt + ←` / `Alt + →` | 在当前题单队列中切换题目 · Previous / next in list |
| `Esc` | 关闭命令面板、右侧抽屉或左侧目录 · Close palette/drawer/directory |

---

## 📄 许可证与声明 · License & Disclaimer

- 项目自有代码基于 [MIT License](./LICENSE) 开源。第三方组件许可详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
  *Project code is licensed under the [MIT License](./LICENSE). Third-party notices: [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).*
- 题单结构与题面仅作个人算法学习与面试练习参考，与 LeetCode / 力扣无隶属或授权关系。
  *Lists and statements are for personal study and interview prep only; not affiliated with or endorsed by LeetCode.*
