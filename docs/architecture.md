# 项目结构与开发规范

项目使用一个 npm 锁文件。前端由 Vite 构建，后端是 Node.js 服务，账号保存在 SQLite。网页和桌面启动器沿用同一套网址、接口与数据格式。

## 从哪里开始改

| 目录 | 职责 | 常见修改 |
| --- | --- | --- |
| [frontend/src](../frontend/src/) | 网页入口、路由、页面、编辑器、样式 | 题单筛选、工作台交互、主题 |
| [backend/src](../backend/src/) | HTTP 入口、路由、中间件、服务和数据库 | 登录、同步、排队和静态资源 |
| [shared](../shared/) | 两端共用的语言定义、判题请求校验、刷题记录 | 语言标识、备份、草稿和总结 |
| [judge](../judge/) | 构造判题程序、运行、比较与错误定位 | 编译参数、语言适配、判题规则 |
| [problems](../problems/) | 每题源文件、题单归属与排名快照 | [新增或修订题目](problem-authoring.md) |
| [scripts](../scripts/) | 构建题库、更新快照、验证参考答案、打包 | 数据维护与开发工具 |
| [tests](../tests/) | 数据、账号、浏览器、判题与发布验证 | 修复问题时添加回归用例 |
| [deploy](../deploy/) | systemd、Nginx、gVisor 与版本切换 | 服务端运维 |
| [desktop](../desktop/) | Windows 启动器 | 桌面入口与打包 |

`tools/serve.js` 和 `tools/sandbox-entry.js` 仅转发到新的入口。它们的路径已写入现有 systemd 和 gVisor 配置，更新网页无需重新分发桌面程序。

### 前端

- 从 `main.js` 进入 `router/index.js`。路由按需加载页面，切题时调用上个页面返回的清理函数。监听器、计时器、编辑器实例由创建它们的模块负责释放。
- 做题页由 `pages/problem/index.js` 组装。`state.js` 管理当前页面状态，`draft.js`、`custom-test.js`、`submission.js`、`result.js` 分别负责草稿、自测、提交和展示。异步回调需要核对当前页面和请求序号。
- 编辑器相关行为集中在 `editor/`。跨页面组件放在 `components/`。页面专属样式与页面同目录，共用主题和组件样式放在 `styles/`。调整导入顺序时需检查层叠效果。
- 浏览器通过 `problems/index.js` 载入题目。列表只读元数据，打开题目时按题号加载主体，展开讲解时按需加载对应的推导、排名和 Python 多解法。

### 账号与判题

- `backend/src/server.js` 分发请求。网页通过同源的 `/api/account/*` 同步操作，前后端共用 `shared/records/` 的读写和备份规则。草稿使用题号、模式、语言区分，旧版 JS/TS 的 input 草稿和 Node.js 标准输入草稿保留独立标识。总结跟随账号和题号。
- 账号数据库独立于安装目录。开发时可给进程指定 `LC100_DATA_DIR`。测试服务使用临时目录。变更记录字段时要同步检查旧备份、游客迁移、并发重试和跨设备同步。
- 正式提交在点击时固定代码版本和时间，判题完成后通过 `recordLearningAttempt` 一次写入进度、历史摘要和独立的源码记录。账号会话和冲突同步只返回摘要。打开详情时通过 `GET /api/account/submission` 按当前账号、题号、提交 ID 取回源码，完整导出使用 `GET /api/account/backup`。旧记录不依赖源码键。每题保留 200 条明细，自测与复习优先淘汰，过期源码和索引同步移除。
- `judge/engine/index.js` 统一调度自测和正式提交。`languages/` 处理语言差异，JS 与 TS 共用 Node.js 执行入口，TS 先做类型检查与编译。`comparators/` 负责判断输出是否相等。修改比较规则时要同时验证自测和正式判题。
- `judge/runners/transport.js` 处理浏览器端请求。后端的 `routes/judge.js` 和 `services/judge-queue.js` 负责校验与排队。本机调用 `judge/runners/local.js`，托管服务通过 `judge/sandbox/` 把任务交给隔离进程。本机判题会执行提交的代码，只用于可信环境。
- 编辑器与浏览器 Python 环境优先从 `vendor/` 加载 Monaco Editor 0.52.2 与 Pyodide 0.28.2，缺失时尝试 jsDelivr；加载失败会退回支持 Tab 缩进的文本框。运行 `npm run fetch-vendor` 可预先下载依赖供断网使用。

## 语言与判题说明

本地服务默认通过 `/api/judge` 执行九种语言，只需安装会用到的语言。Windows 还会搜索项目下的 `.toolchains/w64devkit/bin`、`.toolchains/go/bin` 和 `.toolchains/rust/bin`。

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

### 起始代码与标准库

核心代码参考[力扣编译环境](https://support.leetcode.com/hc/en-us/articles/360011833974-What-are-the-environments-for-the-programming-languages)，只需实现给定的函数或类。ACM 参考[牛客笔试模式](https://hr.nowcoder.com/article/486)，提交完整程序，自己处理输入输出。不同考试提供的依赖会有差异，本站各题统一采用下表的基础配置。

| 语言 | 核心代码可直接使用 | ACM 编辑器预填 |
| --- | --- | --- |
| C++ | 常用标准库和 `using namespace std;`，含 `vector`、`string`、`function`、`unordered_map`、`sort` 等 | `<iostream>` 和 `using namespace std;` |
| C | `stdio.h`、`stdlib.h`、`stdbool.h`、`stddef.h`、`ctype.h`、`stdint.h`、`limits.h`、`string.h`、`math.h` | `stdio.h` |
| Java | `java.util.*` | `java.io.*` 和 `java.util.*` |
| Python | `List`、`Optional`、`Counter`、`defaultdict`、`deque`、`heapq`、`bisect`、`math`、`cache` 等 | `import sys` |
| JavaScript / TypeScript | 语言内置对象 | `const fs = require('node:fs');` |
| Go | 语言内置类型和题目节点 | `bufio`、`os`、缓冲流 `in` 和 `out`、退出时刷新输出 |
| Rust | 标准预导入项，按签名预填 `Rc` 和 `RefCell` | `use std::io::{self, Read};` |
| Swift | 预填 `import Foundation` | `import Foundation` |

核心代码中，C、C++、Java、Python 的常用依赖由判题器提供。Rust、Swift 的预填导入和所有语言的 ACM 预填依赖都在编辑器里，删掉后需要自己按需添加。其他库请自行引入。自测和正式提交使用相同规则。

核心代码判题器负责构造链表、二叉树等输入，以及检查原地修改和节点引用。C 的返回数组需填写 `returnSize`，二维数组还需填写 `returnColumnSizes`。Rust 普通链表使用 `Box`，涉及环或共享节点的题目使用 `Rc<RefCell<_>>`。

自测时，普通题输入 JSON 参数数组，例如两数之和可填 `[[2,7,11,15],9]`。设计题输入 `[操作列表,参数列表]`，例如 `[["MinStack","push","top"],[[],[3],[]]]`。

ACM 模式提供输入格式注释和程序入口。JavaScript 和 TypeScript 使用 Node.js 标准输入，支持 `require` 和顶层 `import`。在预填的 `fs` 声明下写 `const data = fs.readFileSync(0, 'utf8')` 读取输入，通过 `console.log` 输出结果。TypeScript 每次提交只编译一次，所有用例复用编译结果。

已有草稿保留原文。新建或主动重置时载入新版模板，重置会清空当前草稿。旧版 JS/TS ACM 草稿仍可用 `input`，点击「旧版 input · 切换」可以保留代码并改用标准输入。

仅通过本机静态服务器浏览时，Python、普通 JavaScript 核心代码和旧版 JS ACM 可回退到浏览器执行。使用 Node.js 模块或标准输入需要运行本机判题服务或使用线上网站。使用 `?judge=remote` 会把 C、C++、Rust、Java、Go、Swift 的源码和输入发送到 Judge0，失败后尝试 Wandbox。TypeScript 始终使用本机或本站的判题服务。

ACM 自测和正式提交使用相同的输出比较规则。最后一行可以不换行，例如 `4` 和 `4\n` 都能通过。行与行之间的换行和额外的空行仍会参与判题。第 4、295 题允许用整数或等值小数输出中位数。

### 提交历史

- 做题页底部的「提交历史」显示本题的正式提交。个人看板的「提交历史」可以搜索题号和题名。两处均支持按结果、语言、模式筛选，每页 20 条。
- 点击一条提交可查看当时的代码、时间、判题结果和可用的运行耗时、通过用例数。练习模式记录首个失败用例或错误信息。考试提交不保存隐藏用例，考试模式下也不会展示练习历史中的失败用例。
- 「对比草稿」以同一道题、同一种语言和答题模式的草稿为准。查看和复制不会改变编辑器。选择「载入编辑器」并确认后才会替换对应草稿，可在 Monaco 中用 Ctrl/Cmd + Z 撤销。
- 每题最多保留最近 200 次正式提交。自测和手动复习不计入提交。累计提交次数不受明细上限影响。旧版没有保存的源码无法补回，列表会标记「无代码」。
- 备份默认包含历史代码。如果超过 5 MiB，可取消勾选「包含历史代码」导出不含历史源码和失败详情的备份。「合并」会保留备份之后的新提交并按编号去重。「替换」会用备份覆盖当前记录。导出文件含个人作答内容，请妥善保存。

## 写代码和运行检查

源码采用 UTF-8、LF、ES 模块和显式文件扩展名。普通模块按职责命名，页面和语言目录的公共入口用 `index.js`。新增样式优先沿用已有主题变量。ESLint 检查 JavaScript，Prettier 统一代码格式。题库源文件有独立格式，模板缩进、标准输入输出和参考代码会原样展示或执行，统一格式化时会跳过。

共享的 `languages.ts` 和 `judge-contract.ts` 使用严格类型检查。执行 `npm run typecheck` 后经同名 JS 入口供 Node 和浏览器使用。修改跨端接口时优先补充类型与运行时验证。其他模块可按需逐步迁移。

`npm ci` 会运行 `prepare`。自动生成的 `shared/generated/`、`problems/generated/` 和 `frontend/dist/` 均不提交。执行 `npm run dev` 启动带热更新的本机服务。修改题库或前述 TS 文件后运行 `npm run prepare`，必要时刷新页面。

| 命令 | 覆盖范围 |
| --- | --- |
| `npm run format` | 格式化应用、测试、脚本和配置 |
| `npm run check` | 类型、静态检查、格式、索引、题库结构、模板、学习记录与账号测试 |
| `npm run hooks:install` | 本仓库设置 Git 提交前执行 check，已有自定义钩子时可自行合并 |
| `npm run build` | 重新生成共享模块和题库，再构建网页 |
| `npm run test:release` | 构建后验证旧入口、资源、账号库和 TypeScript 标准输入 |
| `npm run test:browser` | 构建后用 Edge 或 Chrome 测试两份题单、深色与窄屏、计时、双模式判题、总结和题解 |
| `npm run test:judge` | 实际编译运行双模式代表题、错误路径和全部 Python 多解法 |
| `npm test` | 依次运行 check、build、test:release、test:browser 和 test:judge |
| `npm run validate` | 逐题运行 Python、JavaScript 和 C++ 双模式参考答案。有 Python 3 且有 g++ 时可完成三种语言的校验 |
| `npm run test:core -- c java go rust swift` | 按给定语言逐题测试原生核心代码，可只指定本机已安装的语言 |

浏览器测试使用 playwright-core，Windows 默认使用已安装的 Edge，其他系统默认 Chrome。可指定 `LC100_BROWSER=chrome` 或 `msedge`，设置 `LC100_TEST_DEV=1` 可验证开发模式。请先运行 `npm run fetch-vendor` 或确保浏览器可以加载 Monaco。语言工具链要求见[语言与判题说明](#语言与判题说明)。Swift 实际运行测试在检测到 swiftc 时执行。

## 发布与回滚

1. 向 main 提交合并请求时，GitHub Actions 在 Node 22 环境执行安装、检查、构建、入口测试和打包。仅 main 的推送或在 main 上手动触发工作流可以部署。仓库 Secrets 使用 `DEPLOY_HOST`、`DEPLOY_USER`、`DEPLOY_SSH_KEY`。
2. 本地检查压缩包可在构建后用 Bash 运行 `bash scripts/package-release.sh ../lc100.tar.gz`。解压到干净目录后运行 `npm ci --omit=dev`、`npm run check:manifests` 和 `npm run test:release`。此时可用 `node tools/serve.js 8940` 启动已构建的站点。
3. [发布脚本](../deploy/deploy-release.sh) 将同一份产物解压到独立版本目录。复用或安装生产依赖，检查题库和沙箱，切换 current 后重启服务并检查主页和服务状态。服务器保留最近五个版本，账号目录和 vendor 独立管理。
4. 已有上一版本时，沙箱同步或验证失败会尝试恢复旧运行时。若切换后重启或健康检查失败，还会尝试把 current 切回原版本并重启。首次部署没有旧版本可以恢复。
5. 需人工回退时，核对旧版本目录下的 `.revision`，用对应提交在干净目录重新构建并走发布流程。确保网页、沙箱入口与 TypeScript 运行时属于同一版本。本次目录重构保留数据库结构、备份格式与账号存储位置。
