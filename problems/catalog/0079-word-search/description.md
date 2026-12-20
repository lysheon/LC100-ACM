
给定一个 `m x n` 二维字符网格 `board` 和一个字符串单词 `word`。如果 `word` 存在于网格中，返回 `true`；否则，返回 `false`。

单词必须按照字母顺序，通过相邻的单元格内的字母构成，其中「相邻」单元格是那些水平相邻或垂直相邻的单元格。同一个单元格内的字母不允许被重复使用。

### 示例

- 输入：`board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"`，输出：`true`
- 输入：同样的 `board`，`word = "SEE"`，输出：`true`
- 输入：同样的 `board`，`word = "ABCB"`，输出：`false`

### 提示

- `m == board.length`，`n = board[i].length`
- `1 <= m, n <= 6`
- `1 <= word.length <= 15`
- `board` 和 `word` 仅由大小写英文字母组成

### ACM 模式输入输出格式

- 输入：第一行为两个整数 `m n`；随后 `m` 行，每行一个长度为 `n` 的字符串（网格的一行）；最后一行为 `word`
- 输出：`true` 或 `false`（小写）

ACM 输入示例：
```
3 4
ABCE
SFCS
ADEE
ABCCED
```
输出：`true`
