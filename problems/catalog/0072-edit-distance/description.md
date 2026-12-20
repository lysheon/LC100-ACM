
给你两个单词 `word1` 和 `word2`，请返回将 `word1` 转换成 `word2` 所使用的最少操作数。

你可以对一个单词进行如下三种操作：

- 插入一个字符
- 删除一个字符
- 替换一个字符

### 示例

- 输入：`word1 = "horse", word2 = "ros"`，输出：`3`（horse → rorse（替换 h 为 r）→ rose（删除 r）→ ros（删除 e））
- 输入：`word1 = "intention", word2 = "execution"`，输出：`5`（intention → inention（删除 t）→ enention（替换 i 为 e）→ exention（替换 n 为 x）→ exection（替换 n 为 c）→ execution（插入 u））
- 输入：`word1 = "", word2 = "abc"`，输出：`3`

### 提示

- `0 <= word1.length, word2.length <= 500`
- `word1` 和 `word2` 由小写英文字母组成

### ACM 模式输入输出格式

- 输入：第一行为 `word1`，第二行为 `word2`（某个单词为空串时对应行为空行）
- 输出：一个整数，即最少操作数

ACM 输入示例：
```
horse
ros
```
输出：`3`
