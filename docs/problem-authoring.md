# 题库维护指南

每题单独放在 [problems/catalog](../problems/catalog/) 下。目录名由补齐至少四位的题号和英文 slug 组成。例如 [0001-two-sum](../problems/catalog/0001-two-sum/) 是普通函数题，[0103-binary-tree-zigzag-level-order-traversal](../problems/catalog/0103-binary-tree-zigzag-level-order-traversal/) 是二叉树题。

## 修改现有题目

| 文件 | 用途 |
| --- | --- |
| `problem.js` | 题号、标题、难度、标签、函数签名标识、比较策略、ACM 输入格式 |
| `description.md` | 题面、约束、示例和标准输入输出格式 |
| `hints.json` | 按顺序给出的四层中文提示 |
| `cases.json` | 核心代码和 ACM 的测试用例 |
| `templates/solution.*` | 核心代码起始模板 |
| `solutions/core/solution.*`、`solutions/acm/solution.*` | 两种模式下的完整参考答案 |
| `solution.md` | 站内讲解和推导 |
| `approaches.json` | Python 各种解法、时间与空间复杂度、对应文件 |
| `references.json` | 题目 slug、力扣题解链接快照和更新日期 |

只改第 103 题的讲解时，编辑该题目录下的 `solution.md`，再运行以下命令。

```bash
npm run generate
npm run check
npm run validate -- 103
```

`solution.md` 依次使用「核心思路」「详细讲解」「思考」「推导」「演算」「易错点」六个二级标题。标题与正文之间留空行。解法对比表里的每个 `file` 指向 `solutions/core/` 下的 Python 文件。

## 新增一道题

1. 复制题型接近的目录。使用唯一题号、标题和 slug，目录名要和 `problem.js` 一致。旧账号的进度和草稿都按题号查找，请保留现有题号。
2. 普通题设置 `functionName`。在 `templates/solution.js` 中用 JSDoc 写清参数和返回类型，保留 Python 和 C++ 模板。其他语言按签名和参数类型生成。链表、二叉树和原地修改还需设置对应的 `argSpec`、`resultKind` 或 `judgeContract`。新设计类题额外检查 [签名定义](../judge/engine/signature.js)、[模板生成](../judge/engine/templates.js) 和各语言的调用方式。
3. 在 `cases.json` 中，普通题的 `core` 每项含 `args` 与 `expected`。设计题使用等长的 `ops`、`params` 和 `expected`，先执行构造函数。每个 `acm` 用例都有字符串 `input` 和 `output`。第一组用例用于页面自测样例，要与题面一致。
4. ACM 默认忽略行尾水平空白与最后一个换行。中间的行和额外空行仍需匹配。仅当题意需要时才配置 `numericTolerance`。例如第 4 题设为 0，允许 `2` 和 `2.0` 两种等值写法。
5. 为 Python、JavaScript、C++ 提供两种模式的可执行参考答案。遵循[起始代码与标准库](architecture.md#起始代码与标准库)的统一配置，避免按解法添加特定依赖。ACM 参考答案须包含完整导入和读写逻辑，JS 从 Node.js 标准输入读取。
6. 为内置题提供至少两种 Python 解法和三篇对应的高赞链接。普通自建题如果没有力扣原文，可让 `references.json` 保留对应的 `slug`、日期 `updated` 和空的 `articles` 数组。没有链接时页面会隐藏排名卡片。
7. 在 [题单定义](../problems/collections/index.js) 管理归属。Hot100 对应固定的 100 道题。只进 CodeTop 的题登记到 `codeTopExtraIds` 并补齐排名快照。未登记的自建题进入「本地题目」分组。调整题单规模时，同步核对 `tests/test-practice.mjs`、`tests/browser/practice.mjs` 的题数和进度断言。
8. 运行 `npm run generate`、`npm run check` 和 `npm run validate -- 题号`。改动语言适配或通用判题逻辑时再运行 [完整回归](architecture.md#写代码和运行检查)。

## 快照与生成文件

- `npm run update:codetop` 通过网络更新 `problems/rankings/codetop.js` 的公司榜与总榜快照。脚本按力扣题号和英文路径同时匹配（CodeTop 的「手撕快速排序」映射到 LC 912），公司榜只展示有记录的题目，同频按题号升序，逐页读取并控制请求间隔；公司数据异常或总榜未完整覆盖 Hot 100 时保留旧文件。更新后执行 `npm run test:practice`。
- `npm run update:solutions` 使用力扣中文站 `MOST_UPVOTE` 排序，保留官方题解，按题号和路径核对归属，检查每题三篇、点赞降序和全局文章编号唯一，全部通过后才写入各题的 `references.json` 并重新生成索引。页面显示更新日期，打开题解时仅加载本站数据，点击文章链接才会访问力扣。
- 日常编辑与构建均使用仓库内数据。生成器只写入 `problems/generated/`，该目录由构建管理，修改应落在题目源文件上。上传变更前检查 Git 差异，确认只更新了预期的题目或快照。
