# LeetCode Hot100

极简技术文档风格（参考 Linear / Vercel / Notion，支持浅色与中性炭灰深色双主题）的本地 **LeetCode Hot 100** 刷题应用，支持**核心代码 / ACM 双模式多语言判题**、官方 17 章节索引榜单、错题三轮复习与算法知识补充。前端无需构建，支持游客练习与本机账号登录。

## 核心特性

- **官方 17 章节索引榜单**：对照力扣「Hot 100」官方学习计划按 17 个专题（哈希、双指针、滑动窗口、子串、普通数组、矩阵、链表、二叉树、图论、回溯、二分查找、栈、堆、贪心算法、动态规划、多维动态规划、技巧）整理全部 100 道题，桌面端配有支持滚动高亮（Scroll-Spy）的右侧吸顶索引目录、筛选一键「重置」与「显示标签」开关，移动端提供横向快速跳转胶囊。
- **核心代码 / ACM 双模式多语言判题**：
  - **JavaScript**：浏览器 Web Worker 本地沙箱执行，离线可用。
  - **Python**：基于 Pyodide 在浏览器端本地执行，支持实时语法检查与**断点单步调试器**（点击编辑器行号左侧打断点，支持继续 / 上一步 / 下一步回溯查看局部变量变化与调用栈）。
  - **C++**：支持核心代码与 ACM 双模式，默认使用本机 g++ 编译执行。
  - **Java (JDK 17) & Go**：支持 ACM 模式，内置输入输出模板与补全，默认使用本机 JDK 或 Go 工具链。
- **个人刷题记录**：在顶栏注册或登录，各账号独立保存进度、错题、复习记录与草稿。点击用户名可看统计和最近 15 条记录。
- **高效工作台与智能编码**：
  - **Monaco 编辑器增强**：集成 VS Code 风格 IntelliSense 自动补全、常用算法/ACM 代码片段与悬停文档提示，并支持浅/深色主题无缝切换。
  - **可拖拽分栏与计时器**：做题页支持左右分栏拖拽调整宽度，工具栏内置极简做题计时器（全部通过 AC 后自动暂停并展示耗时）与结构化题解分析卡片（核心思路 / 代码拆解 / 参考代码）。
- **全局深色模式与高效浮层**：顶栏支持浅色 / 深色（中性炭灰调）主题一键切换；全局 `⌘K` / `Ctrl+K` 命令面板支持按题号、题名、专题章节、标签与知识文章瞬时检索（展示完成状态图标与所属章节徽章）；列表页点击「速览」可在右侧滑出抽屉（Drawer）直接查看题面与结构化解析。
- **错题闭环与知识补充**：判题失败自动收录错题，按「已逾期 / 今日复习 / 后续计划 / 已掌握」分组推进三轮复习；内置 13 篇算法专题文档、关联题目掌握进度条与可运行代码示例。
- **全端自适应**：桌面端与 iOS / Android 窄屏自适应布局，支持 `viewport-fit=cover`、`env(safe-area-inset-*)`、`100dvh` 动态视口与 `overflow-x: clip`。

## 目录结构

```text
.
├── index.html               # 应用入口（含 Drawer 与 ⌘K 挂载点）
├── css/
│   └── style.css            # 浅色 / 深色双主题设计系统与响应式样式
├── js/
│   ├── app.js               # Hash 路由入口
│   ├── studyplan.js         # 官方 Hot 100 17 章节索引数据
│   ├── store.js             # 刷题记录与备份导入导出
│   ├── judge.js             # 核心代码 / ACM 判题引擎（JS / Python / C++ / Java / Go）
│   ├── judge-cpp.js         # C++ 判题代码拼装与结果解析
│   ├── judge-contract.js    # 判题结果契约定义
│   ├── compare.js           # 核心模式与 ACM 输出比对规则
│   ├── editor.js            # 浅/深色 Monaco 编辑器封装（失败自动降级 textarea）
│   ├── intellisense.js      # VS Code 风格智能补全、算法/ACM 代码片段与悬停提示
│   ├── directory.js         # 做题页 / 知识页左侧悬浮目录
│   ├── md.js                # 轻量 Markdown 与 Callout 渲染器
│   ├── learning.js          # 学习掌握度状态机
│   ├── review.js            # 遗忘曲线三轮复习调度
│   ├── recommend.js         # 今日推荐算法
│   ├── components/
│   │   ├── cmdk.js          # 全局 ⌘K 命令面板弹窗
│   │   ├── confirm.js       # 轻量内置确认弹窗（适配浅/深色与危险操作）
│   │   ├── drawer.js        # 右侧滑出抽屉（题目速览 / 笔记 / 备份）
│   │   └── select.js        # 自定义无障碍下拉选择组件
│   └── views/
│       ├── topbar.js        # 响应式顶栏
│       ├── list.js          # 官方榜单与筛选列表页
│       ├── problem.js       # 做题工作台
│       ├── mistakes.js      # 错题集与复习队列页
│       ├── knowledge.js     # 知识补充列表页
│       └── knowledgeDetail.js # 知识详情与可运行示例页
├── problems/                # 100 道题目数据、测试用例与参考题解
├── knowledge/               # 13 篇算法知识文章
├── tools/                   # 本地 HTTP 服务、编译判题与题库校验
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
npm ci        # 首次安装 SQLite 依赖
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

### 2. C++ / Java / Go 本地判题

- C++ 使用支持 C++17 的 `g++`，Java 使用 JDK 17+ 的 `javac` 和 `java`，Go 使用 `go` 和标准库。按使用的语言配好工具链即可。Windows 也会搜索项目里的 `.toolchains/w64devkit/bin` 和 `.toolchains/go/bin`。便携包来自 [w64devkit](https://github.com/skeeto/w64devkit/releases) 和 [Go](https://go.dev/dl/)。
- 运行题目、自定义输入和 C++ 知识示例都使用同一个本机接口。每份 ACM 提交编译一次，每组输入启动独立进程。服务只监听回环地址，程序以当前用户权限执行，适合运行自己信任的代码。
- 如需公共编译服务，在地址的 `#` 前加 `?judge=remote`，例如 `/?judge=remote#/problem/1`。此模式将代码和输入发送到 Judge0，服务故障时尝试 Wandbox。本地模式缺少编译器时会提示具体原因。

### 3. 账号与数据备份

- 游客记录保存在当前浏览器。注册时可勾选「将此浏览器的游客记录复制到新账号」，原记录会保留。已有账号可在备份抽屉导入先前导出的 JSON。
- 登录后的记录保存在系统应用数据目录的 `LC100-ACM/accounts.sqlite3`。Windows 的目录是 `%LOCALAPPDATA%\LC100-ACM`。账号密码使用独立盐值和 scrypt 派生后保存。连接同一服务的浏览器登录同一账号即可恢复进度和草稿。点顶栏用户名查看最近提交或退出。
- 顶栏的备份按钮导出当前使用的账号或游客数据。备份整套账号库时先停止服务，再复制数据库所在目录。可用 `LC100_DATA_DIR` 指定存储位置。
- 本机判题以启动服务的系统用户身份执行代码。账号隔离适用于共用本机的可信练习者。向外部用户开放编译执行需要独立的执行沙箱。

#### 多人部署

线上由 Nginx 提供 HTTPS，再转发到回环地址上的 `lc100-web`。登录后的账号和刷题记录保存在 `/var/lib/lc100-acm/accounts.sqlite3`，应用版本放在 `/opt/lc100-acm/releases/`。可信网站来源在 `/etc/lc100-acm/site.env` 的 `LC100_PUBLIC_ORIGINS` 中配置，多个 HTTPS 来源用逗号分隔。

C++、Java 和 Go 需要先登录。每份提交通过 Unix 套接字启动一个独立的 gVisor 沙箱，仅加载工具链和本次提交。沙箱关闭网络，限制为一个 CPU 核、640 MiB 内存，整次执行最长 125 秒。可用 `systemctl status lc100-web lc100-judge.socket lc100-certificate.timer` 检查网站、判题入口和证书续期。服务配置位于 `deploy/`。

### 4. 新增本地题目

以 `problems/p001-two-sum.js` 为模板，在 `problems/` 新建题目文件，如 `p10001-my-sum.js`。使用唯一的题号、标题和 slug，把题面、模板与参考解改为自己的内容。`tests` 存核心模式的参数与期望值，`acmTests` 存标准输入与期望输出，C++、Java、Go 共用这些 ACM 用例。期望输出应保留程序最后打印的换行。

```bash
npm run generate
npm run validate -- problems/p10001-my-sum.js
```

刷新后可在榜单末尾的「本地题目」找到新题。官方 17 个专题保留原有顺序。

```bash
npm run check:manifests   # 核对索引
npm run validate          # 校验全题库及参考解，使用 Python 3 和 g++
npm run test:accounts     # 校验账号隔离、并发与重启持久化
npm run test:judge        # 实际编译运行 C++、Java、Go，验证本机判题接口
```

## 快捷键

- `⌘K` / `Ctrl + K`：打开全局命令面板搜索题目或知识文章
- `⌘ + Enter` / `Ctrl + Enter`：做题页直接执行并判题
- `Alt + ←` / `Alt + →`：在当前题单队列中切换上一题 / 下一题
- `Esc`：关闭命令面板、右侧抽屉或左侧目录

## 许可证与声明

- 项目自有代码基于 [MIT License](./LICENSE) 开源；第三方组件许可详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
- 题单结构与题面仅作个人算法学习与面试练习参考，与 LeetCode / 力扣无隶属或授权关系。
