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

浏览器测试使用 playwright-core，Windows 默认使用已安装的 Edge，其他系统默认 Chrome。可指定 `LC100_BROWSER=chrome` 或 `msedge`，设置 `LC100_TEST_DEV=1` 可验证开发模式。请先运行 `npm run fetch-vendor` 或确保浏览器可以加载 Monaco。语言工具链要求见 [README](../README.md)。Swift 实际运行测试在检测到 swiftc 时执行。

## 发布与回滚

1. 向 main 提交合并请求时，GitHub Actions 在 Node 22 环境执行安装、检查、构建、入口测试和打包。仅 main 的推送或在 main 上手动触发工作流可以部署。仓库 Secrets 使用 `DEPLOY_HOST`、`DEPLOY_USER`、`DEPLOY_SSH_KEY`。
2. 本地检查压缩包可在构建后用 Bash 运行 `bash scripts/package-release.sh ../lc100.tar.gz`。解压到干净目录后运行 `npm ci --omit=dev`、`npm run check:manifests` 和 `npm run test:release`。此时可用 `node tools/serve.js 8940` 启动已构建的站点。
3. [发布脚本](../deploy/deploy-release.sh) 将同一份产物解压到独立版本目录。复用或安装生产依赖，检查题库和沙箱，切换 current 后重启服务并检查主页和服务状态。服务器保留最近五个版本，账号目录和 vendor 独立管理。
4. 已有上一版本时，沙箱同步或验证失败会尝试恢复旧运行时。若切换后重启或健康检查失败，还会尝试把 current 切回原版本并重启。首次部署没有旧版本可以恢复。
5. 需人工回退时，核对旧版本目录下的 `.revision`，用对应提交在干净目录重新构建并走发布流程。确保网页、沙箱入口与 TypeScript 运行时属于同一版本。本次目录重构保留数据库结构、备份格式与账号存储位置。
