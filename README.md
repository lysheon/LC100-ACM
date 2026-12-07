# LC100 ACM

极简技术文档风格（参考 Linear / Vercel / Notion，支持浅色与中性炭灰深色双主题）的本地 **LeetCode Hot 100** 刷题应用，支持**核心代码 / ACM 双模式多语言判题**、官方 17 章节索引榜单、错题三轮复习与算法知识补充。零依赖、零构建，无需 AI 模块即可专注刷题。

## 核心特性

- **官方 17 章节索引榜单**：对照力扣「Hot 100」官方学习计划按 17 个专题（哈希、双指针、滑动窗口、子串、普通数组、矩阵、链表、二叉树、图论、回溯、二分查找、栈、堆、贪心算法、动态规划、多维动态规划、技巧）整理全部 100 道题，桌面端配有支持滚动高亮（Scroll-Spy）的右侧吸顶索引目录、筛选一键「重置」与「显示标签」开关，移动端提供横向快速跳转胶囊。
- **核心代码 / ACM 双模式多语言判题**：
  - **JavaScript**：浏览器 Web Worker 本地沙箱执行，离线可用。
  - **Python**：基于 Pyodide 在浏览器端本地执行，支持实时语法检查与**断点单步调试器**（点击编辑器行号左侧打断点，支持继续 / 上一步 / 下一步回溯查看局部变量变化与调用栈）。
  - **C++**：支持核心代码与 ACM 双模式，通过远程编译服务（Judge0，不可用时自动回退 Wandbox）编译执行。
  - **Java (JDK 17) & Go**：支持 ACM 模式，内置对应语言 ACM 输入输出模板、IntelliSense 补全与远程编译判题（Judge0，不可用时自动回退 Wandbox）。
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
│   ├── store.js             # localStorage 持久化与备份导入导出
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
├── tools/                   # 本地静态服务与索引校验脚本
├── start.sh                 # 一键本地启动脚本
└── package.json             # 项目元信息与校验命令
```

## 快速启动

### 环境要求

- 本机安装 **Python 3** 或 **Node.js**（macOS 默认自带 Python 3）。
- 请通过本地 HTTP 服务访问，**不要直接双击 `index.html`**（浏览器在 `file://` 协议下会拦截 ES Module 与 Worker）。

### 启动命令

```bash
bash start.sh
```

脚本会自动检测 `8940–8960` 之间的空闲端口启动本地服务器（默认 `http://127.0.0.1:8940`）。按 `Ctrl + C` 停止服务。

也可以手动指定端口启动：

```bash
python3 -m http.server 8940 --bind 127.0.0.1
# 或使用 Node.js
node tools/serve.js 8940
```

## 配置说明

### 1. 运行时与离线配置（`vendor/`）

- 默认情况下，仓库不包含体积较大的第三方构建产物（`.gitignore` 已忽略 `vendor/`）：
  - **Monaco Editor**：优先尝试 `/vendor/monaco/vs`，缺失时自动回退 jsDelivr CDN（`monaco-editor@0.52.2`）；若完全断网则降级为支持 `Tab` 缩进的纯文本框。
  - **Pyodide（Python 判题与断点调试）**：优先尝试 `/vendor/pyodide/`，缺失时自动回退 jsDelivr CDN（`pyodide@0.28.2`）。
- 如需完全离线使用 Python 判题、断点调试与 Monaco 编辑器，可运行一键拉取脚本下载全部依赖到 `vendor/`：

```bash
npm run fetch-vendor
```

### 2. C++ / Java / Go 远程编译判题

- 浏览器无法在本地直接编译 C++、Java 与 Go，提交对应语言代码时会发送至公共远程编译接口：
  - 主接口：`https://ce.judge0.com/submissions?base64_encoded=true&wait=true`
  - 备用接口（C++ / Java / Go）：`https://wandbox.org/api/compile.json`
- 如需更换为自建 Judge0 实例，修改 `js/judge.js` 中的 `JUDGE0_URL` 常量即可。

### 3. 本地数据与跨设备迁移

- 所有刷题进度、草稿代码、错题复盘笔记与视图偏好均保存在当前浏览器的 `localStorage` 中（命名空间前缀 `hot100_`）。
- 点击顶栏右上角**下载图标**可打开「本地数据备份」抽屉，支持一键导出 `lc100-acm-backup-YYYY-MM-DD.json` 并在新设备选择「合并」或「替换」导入。

### 4. 开发与索引校验

```bash
npm run check:manifests   # 校验 problems/index.js 与 knowledge/index.js 清单一致性
npm run validate          # 校验题库结构与参考答案（需本机安装 Node.js / python3 / g++）
```

## 快捷键

- `⌘K` / `Ctrl + K`：打开全局命令面板搜索题目或知识文章
- `⌘ + Enter` / `Ctrl + Enter`：做题页直接执行并判题
- `Alt + ←` / `Alt + →`：在当前题单队列中切换上一题 / 下一题
- `Esc`：关闭命令面板、右侧抽屉或左侧目录

## 许可证与声明

- 项目自有代码基于 [MIT License](./LICENSE) 开源；第三方组件许可详见 [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md)。
- 题单结构与题面仅作个人算法学习与面试练习参考，与 LeetCode / 力扣无隶属或授权关系。
