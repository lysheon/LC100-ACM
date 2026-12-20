# LeetCode Hot100

**LeetCode Hot100** 刷题应用，支持九种语言的核心代码和 ACM 双模式判题。Hot100 保留 17 个章节，CodeTop 按面试频度排列 121 道题。两份题单共享同一题目的刷题记录、个人总结和错题复习进度。前端无需构建，支持浅色和深色主题。

## 核心特性

- **官方 17 章节索引榜单**：对照力扣「Hot 100」官方学习计划按 17 个专题（哈希、双指针、滑动窗口、子串、普通数组、矩阵、链表、二叉树、图论、回溯、二分查找、栈、堆、贪心算法、动态规划、多维动态规划、技巧）整理全部 100 道题，桌面端配有支持滚动高亮（Scroll-Spy）的右侧吸顶索引目录与筛选一键「重置」，移动端提供横向快速跳转胶囊。
- **CodeTop** 支持按公司、难度、标签、状态和关键词组合筛选。上一题、下一题和随机一题沿用筛选结果。
- **九种语言均支持核心代码和 ACM**：支持 Python、JavaScript、TypeScript、C++、C、Rust、Java、Go、Swift。切换模式保留所选语言，切换语言保留当前模式。草稿按题目、语言和模式分别保存。
- **Python 调试器** 支持语法检查、断点和单步调试（查看当前行、局部作用域变量变更、调用栈与控制台输出），基于浏览器内的 Pyodide 执行。
- **个人数据看板（`#/profile`）**：点击顶栏用户名进入独立看板页，展示三段式解题进度环（简单 / 中等 / 困难）、12 个月每日提交热力图（支持「过去一年」与按年份切换）、最近通过与全部判题记录、密码修改与退出登录；账号与记录保存在本地 SQLite 数据库（优先使用 `better-sqlite3`，缺失时自动回退 Node 内置 `node:sqlite`）。
- **工作台与底部可折叠控制台**：
  - **基础代码补全** 仅提示当前编辑器中已出现的单词。按上下键选择，`Tab` 或 `Enter` 接受，`Esc` 关闭。保留语法诊断、缩进和括号配对，依赖和头文件由自己填写。
  - **可拖拽分栏与底部运行台**：支持左右分栏调宽、编辑器与控制台顶边拖拽调高及右上角一键折叠/展开；集成 `执行结果 | 自测输入 | 提交记录 | 调试器` 四大页签，支持「自测运行」（自动预填示例 1）与「保存并提交」，并提供**练习模式 / 考试模式**切换（考试模式仅显示通过率与首个未通过用例提示）。
  - **题解与复杂度对比**：点击「显示完整题解」后，先展示该题在力扣中文站按点赞数排序的前三篇题解链接，再展示站内推导、实例演算、易错点、解法对比与多语言/多思路参考代码（Python 多解法按需懒加载）。列表的「速览」也可查看讲解。
- **顶栏与全局搜索** 顶栏提供题库、错题集（含到期数量徽标）、全局搜索、主题切换、本地备份与账号入口。点击「点个 Star」可在新标签页打开 GitHub 仓库。
- **个人总结** 每道题的「总结」页签可记录思路、技巧与易错点，按账号和题号自动保存，切换语言或模式后仍可继续编辑。旧版错题的失败原因与复盘笔记会合并到总结。
- **错题复习** 判题失败后自动收录错题，可直接点击「写总结」。错题集按已逾期、今日复习、后续计划与已掌握分组，支持三轮复习。移出错题集时保留总结。
- **全端自适应**：桌面端与 iOS / Android 窄屏自适应布局，支持 `viewport-fit=cover`、`env(safe-area-inset-*)`、`100dvh` 动态视口与 `overflow-x: clip`。

## 目录结构

```text
.
├── .github/workflows/
│   └── deploy.yml           # CI 校验与 main 分支自动部署工作流
├── index.html               # 应用入口（含 Drawer 与 ⌘K 挂载点）
├── css/
│   └── style.css            # 浅色 / 深色双主题设计系统与响应式样式
├── js/
│   ├── app.js               # Hash 路由入口
│   ├── account.js           # 账号会话、刷题状态与草稿缓存
│   ├── account-actions.js   # 登录、注册、密码修改与备份请求
│   ├── studyplan.js         # 官方 Hot 100 17 章节索引数据
│   ├── store.js             # 刷题记录与备份导入导出
│   ├── judge.js             # 核心代码 / ACM 判题调度与 Python 调试器
│   ├── judge-cpp.js         # C++ 判题代码拼装与结果解析
│   ├── judge-contract.js    # 判题结果契约定义
│   ├── judge-remote.js      # Judge0 / Wandbox 远程编译回退
│   ├── core/                # 多语言核心模式代码生成器（C/Java/Go/Rust/Swift）
│   ├── languages.js         # 语言名称、模式限制、TypeScript 输出声明
│   ├── templates.js         # ACM 与 TypeScript 起始代码
│   ├── solution-guides.js   # 逐题推导、演算与易错点
│   ├── solution-links.js    # 力扣高赞题解快照
│   ├── codetop-data.js      # 公司与题目频度快照
│   ├── compare.js           # 核心模式与 ACM 输出比对规则
│   ├── editor.js            # 浅/深色 Monaco 编辑器封装（失败自动降级 textarea）
│   ├── directory.js         # 做题页左侧悬浮目录
│   ├── md.js                # 轻量 Markdown 与 Callout 渲染器
│   ├── learning.js          # 学习掌握度状态机
│   ├── review.js            # 遗忘曲线三轮复习调度
│   ├── components/
│   │   ├── cmdk.js          # 全局 ⌘K 命令面板弹窗
│   │   ├── codeblock.js     # 多语言页签高亮代码块与复制组件
│   │   ├── confirm.js       # 轻量内置确认弹窗（适配浅/深色与危险操作）
│   │   ├── drawer.js        # 题目速览与数据备份
│   │   ├── select.js        # 自定义无障碍下拉选择组件
│   │   ├── solution-guide.js# 完整题解按需渲染组件
│   │   └── summary.js       # 个人总结编辑与自动保存
│   └── views/
│       ├── topbar.js        # 响应式顶栏（导航、搜索、GitHub 入口与主题/账号切换）
│       ├── login.js         # 独立登录 / 注册页（#/login）
│       ├── profile.js       # 个人数据看板（#/profile，进度环与热力图）
│       ├── list.js          # 官方榜单与 CodeTop 高频筛选列表页
│       ├── problem.js       # 做题工作台
│       └── mistakes.js      # 错题集与复习队列页
├── problems/                # 121 道题目数据、测试用例、参考题解与 py-solutions 多解法
├── desktop/                 # Windows 桌面端启动器源码与打包脚本
├── deploy/                  # Nginx、systemd、gVisor 沙箱配置与自动发布脚本（deploy-release.sh）
├── tools/                   # 本地 HTTP 服务、编译判题、账号存储与校验脚本
├── start.sh                 # 一键本地启动脚本
└── package.json             # 项目元信息与校验命令
```

## 快速启动

### Windows 桌面版

双击 `LC100-ACM.exe` 即可打开线上刷题界面，登录网站账号就能继续原来的进度。桌面版需要联网，优先用 Edge 或 Chrome 的独立窗口打开。[下载 Windows 桌面版](https://github.com/lysheon/LC100-ACM/releases/latest/download/LC100-ACM.exe)

从源码生成启动器时，在项目根目录的 PowerShell 运行 `.\desktop\build.ps1`。生成的 `desktop\dist\LC100-ACM.exe` 可单独分发。

### 本机开发

使用 Node.js 18 或更新版本，在项目目录运行以下命令即可启动。

```bash
npm ci        # 安装 SQLite 和 TypeScript 编译器
npm start
```

打开终端打印的地址，默认是 `http://127.0.0.1:8940`。端口占用时依次尝试到 8960。按 Ctrl+C 停止服务。固定端口可运行 `node tools/serve.js 8940`。仅需静态页面时也可运行 `python -m http.server 8940 --bind 127.0.0.1`。

## 配置说明

### 1. 运行时与离线配置（`vendor/`）

- 默认情况下，仓库不包含体积较大的第三方构建产物（`.gitignore` 已忽略 `vendor/`）：
  - **Monaco Editor**：优先尝试 `/vendor/monaco/vs`，缺失时自动回退 jsDelivr CDN（`monaco-editor@0.52.2`）；若完全断网则降级为支持 `Tab` 缩进的纯文本框。
  - **Pyodide（Python 判题与断点调试）**：优先尝试 `/vendor/pyodide/`，缺失时自动回退 jsDelivr CDN（`pyodide@0.28.2`）。
- 如需完全离线使用 Python 判题、断点调试与 Monaco 编辑器，可运行一键拉取脚本下载全部依赖到 `vendor/`：

```bash
npm run fetch-vendor
```

### 2. 本地与统一判题

用 `npm start` 启动后，**全部九种语言（含 JavaScript 与 Python）默认统一通过 `/api/judge` 在服务端执行**；只需安装自己使用的语言。Windows 还会搜索项目的 `.toolchains/w64devkit/bin`、`.toolchains/go/bin`、`.toolchains/rust/bin`。

| 语言 | 模式 | 本地工具链 |
| --- | --- | --- |
| Python | 核心、ACM | Python 3，Windows 使用 `python`，其他平台使用 `python3` |
| JavaScript | 核心、ACM | Node.js |
| TypeScript | 核心、ACM | `npm ci` 安装的 TypeScript 5.9.3，按 ES2022 类型检查后由 Node.js 执行 |
| C++ | 核心、ACM | `g++`，C++17 |
| C | 核心、ACM | `gcc`，C17 |
| Rust | 核心、ACM | `rustc`，Edition 2021，使用标准库 |
| Java | 核心、ACM | JDK 17+ 的 `javac` 和 `java` |
| Go | 核心、ACM | `go` 和标准库 |
| Swift | 核心、ACM | `swiftc` 与 Foundation |

核心代码模式提供函数或类的签名。请手写所需的导入和命名空间，包括签名本身依赖的类型，例如 C++ 的 `vector`、Java 的 `List` 和 Rust 的 `Rc`。判题器负责构造链表、二叉树等输入，以及检查原地修改和节点引用。C 的返回数组需填写 `returnSize`，二维数组还需填写 `returnColumnSizes`。Rust 普通链表使用 `Box`，涉及环或共享节点的题目使用 `Rc<RefCell<_>>`。

自测时，普通题输入 JSON 参数数组，例如两数之和可填 `[[2,7,11,15],9]`。设计题输入 `[操作列表,参数列表]`，例如 `[["MinStack","push","top"],[[],[3],[]]]`。

ACM 模式只预留输入格式注释和程序入口，读写逻辑由自己实现。JavaScript 和 TypeScript 使用 Node.js 标准输入，支持 `require` 和顶层 `import`。例如 `const data = require('node:fs').readFileSync(0, 'utf8')`，通过 `console.log` 输出结果。TypeScript 每次提交只编译一次，所有用例复用编译结果。

已有草稿保留原文。旧版 JS/TS ACM 草稿仍可用 `input`，点击「旧版 input · 切换」可以保留代码并改用标准输入，重置会清空当前草稿并载入新版模板。其他语言如果曾依赖判题器隐式导入的库，再次提交时需要自行补齐。

仅通过本机静态服务器浏览时，Python、普通 JavaScript 核心代码和旧版 JS ACM 可回退到浏览器执行。使用 Node.js 模块或标准输入需要运行本机判题服务或使用线上网站。使用 `?judge=remote` 会把 C、C++、Rust、Java、Go、Swift 的源码和输入发送到 Judge0，失败后尝试 Wandbox。TypeScript 始终使用本机或本站的判题服务。

ACM 自测和正式提交使用相同的输出比较规则。最后一行可以不换行，例如 `4` 和 `4\n` 都能通过。行与行之间的换行和额外的空行仍会参与判题。

#### 更新 CodeTop 题单

题库从 `js/codetop-data.js` 读取[CodeTop](https://codetop.cc/home/)公开频度快照。按力扣题号和英文路径同时匹配，CodeTop 的「手撕快速排序」映射到 LC 912「排序数组」。公司榜只展示当前公司有记录的题目。同频时按题号升序排。总榜使用来源网站的总榜频度。页面标明快照日期，使用时无需访问第三方接口。

运行 `npm run update:codetop` 更新快照。脚本会逐页读取并控制请求间隔。公司数据异常或总榜没有完整覆盖 Hot 100 时保留旧文件。更新后运行 `npm run test:practice` 检查排序和数据完整性。

#### 力扣高赞题解

发布前运行 `npm run update:solutions` 更新 `js/solution-links.js`。脚本使用力扣中文站的 `MOST_UPVOTE` 排序，保留官方题解，按题号和路径核对归属，并检查每题三篇、点赞降序和全局文章编号唯一。全部通过才会替换原快照。页面显示更新日期，打开题解时仅加载本站数据，点击文章链接才会访问力扣。

### 3. 账号与数据备份

- 游客可浏览题库。进入题目或错题集时会引导至 `#/login` 登录或创建账号（用户名与密码任意非空即可）。注册时若浏览器保留有旧游客记录，可勾选迁移到新账号。
- 登录后的记录保存在系统应用数据目录的 `LC100-ACM/accounts.sqlite3`。Windows 的目录是 `%LOCALAPPDATA%\LC100-ACM`。账号密码使用独立盐值和 scrypt 派生后保存。连接同一服务的浏览器登录同一账号即可恢复进度和草稿。点击顶栏用户名进入 `#/profile` 个人看板，支持修改密码与退出登录。
- 登录后顶栏提供备份按钮，可导出当前账号数据；备份整套账号库时先停止服务，再复制数据库所在目录。可用 `LC100_DATA_DIR` 指定存储位置。
- 本机判题以启动服务的系统用户身份执行代码。账号隔离适用于共用本机的可信练习者。向外部用户开放编译执行需要独立的执行沙箱。

#### 多人部署

线上由 Nginx 提供 HTTPS，再转发到回环地址上的 `lc100-web`。登录后的账号和刷题记录保存在 `/var/lib/lc100-acm/accounts.sqlite3`，应用版本放在 `/opt/lc100-acm/releases/`。可信网站来源在 `/etc/lc100-acm/site.env` 的 `LC100_PUBLIC_ORIGINS` 中配置，多个 HTTPS 来源用逗号分隔。

线上判题需要登录。每份提交通过 Unix 套接字启动一个独立的 gVisor 沙箱，仅加载工具链和本次提交。沙箱关闭网络，限制为一个 CPU 核、640 MiB 内存，整次执行最长 125 秒。可用 `systemctl status lc100-web lc100-judge.socket lc100-certificate.timer` 检查网站、判题入口和证书续期。服务配置位于 `deploy/`。

升级判题服务时同步更新只读沙箱内的 `/opt/lc100/tools/{local-judge,sandbox-entry}.js`、`/opt/lc100/js/{judge-contract,languages}.js` 和 `/opt/lc100/node_modules/typescript`。沙箱自身也需要 GCC、Rust 编译器和标准库。仓库已配置 `.github/workflows/deploy.yml` 与 `deploy/deploy-release.sh`，推送至 `main` 分支通过校验后会自动原子更新并同步沙箱运行时文件（需在仓库 Secrets 配置 `DEPLOY_HOST`、`DEPLOY_USER`、`DEPLOY_SSH_KEY`）。

### 4. 新增本地题目

以 `problems/p001-two-sum.js` 为模板，在 `problems/` 新建题目文件，如 `p10001-my-sum.js`。使用唯一的题号、标题和 slug，把题面、模板与参考解改为自己的内容。`tests` 存核心模式的参数与期望值，`acmTests` 存各语言共用的标准输入与期望输出。期望输出应保留程序最后打印的换行。TypeScript 核心模板默认从 JavaScript 模板的 JSDoc 推导，也可在 `templates.core.typescript` 直接提供。

```bash
npm run generate
npm run validate -- problems/p10001-my-sum.js
```

刷新后可在榜单末尾的「本地题目」找到新题。官方 17 个专题保留原有顺序。

```bash
npm run check:manifests   # 核对索引
npm run validate          # 校验全题库及参考解，使用 Python 3 和 g++
npm run test:accounts     # 校验账号隔离、并发与重启持久化
npm run test:practice     # 核对 CodeTop 排序、讲解、备份和九语言双模式模板
npm run test:judge        # 实测双模式判题和 Python 全部多解法，Swift 按工具链可用性运行
npm run test:core -- c java go rust swift  # 按需选择语言，逐题编译并运行原生核心模板
```

## 快捷键

- `⌘K` / `Ctrl + K` 打开全局命令面板搜索题目
- `⌘ + Enter` / `Ctrl + Enter`：做题页直接执行并判题
- `Alt + ←` / `Alt + →`：在当前题单队列中切换上一题 / 下一题
- `Esc`：关闭命令面板、右侧抽屉或左侧目录

## 许可证与声明

- 项目自有代码基于 [MIT License](./LICENSE) 开源；第三方组件许可详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
- 题单结构与题面仅作个人算法学习与面试练习参考，与 LeetCode / 力扣无隶属或授权关系。
