
你这个学期必须选修 `numCourses` 门课程，记为 `0` 到 `numCourses - 1`。

在选修某些课程之前需要一些先修课程。先修课程按数组 `prerequisites` 给出，其中 `prerequisites[i] = [ai, bi]`，表示如果要学习课程 `ai` 则**必须**先学习课程 `bi`。

例如，先修课程对 `[0, 1]` 表示：想要学习课程 `0`，你需要先完成课程 `1`。

请你判断是否可能完成所有课程的学习？如果可以，返回 `true`；否则，返回 `false`。

### 示例

- 输入：`numCourses = 2, prerequisites = [[1,0]]`，输出：`true`（先完成课程 1，再完成课程 0 即可）
- 输入：`numCourses = 2, prerequisites = [[1,0],[0,1]]`，输出：`false`（两门课程互相依赖，形成循环，无法完成）

### 提示

- `1 <= numCourses <= 2000`
- `0 <= prerequisites.length <= 5000`
- `prerequisites[i].length == 2`
- `0 <= ai, bi < numCourses`
- `prerequisites[i]` 中的所有课程对**互不相同**

### ACM 模式输入输出格式

- 输入：第一行为两个整数 `numCourses m`（课程数、先修关系数，空格分隔）；随后 `m` 行，每行两个整数 `ai bi`（学习 `ai` 前必须先学习 `bi`；`m = 0` 时没有后续行）
- 输出：能完成所有课程输出 `true`，否则输出 `false`（均为小写）

ACM 输入示例：
```
2 1
1 0
```
输出：`true`
