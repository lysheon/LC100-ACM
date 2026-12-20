
**Trie**（前缀树，发音类似「try」）是一种树形数据结构，用于高效地存储和检索字符串数据集中的键。这一数据结构有相当多的应用情景，例如自动补全和拼写检查。

实现 `Trie` 类：

- `Trie()`：初始化前缀树对象
- `insert(word)`：向前缀树中插入字符串 `word`
- `search(word)`：如果字符串 `word` 在前缀树中（即之前已经插入过），返回 `true`；否则返回 `false`
- `startsWith(prefix)`：如果之前已经插入的字符串 `word` 的前缀之一为 `prefix`，返回 `true`；否则返回 `false`

### 示例

- 输入：`Trie()`，依次执行 `insert("apple")`、`search("apple")`、`search("app")`、`startsWith("app")`、`insert("app")`、`search("app")`
- 输出：`[null, null, true, false, true, null, true]`
- 解释：插入 `apple` 后，`app` 只是前缀而不是完整单词，所以 `search("app")` 返回 `false` 而 `startsWith("app")` 返回 `true`；插入 `app` 后 `search("app")` 才返回 `true`

### 提示

- `1 <= word.length, prefix.length <= 2000`
- `word` 和 `prefix` 仅由小写英文字母组成
- 最多调用 `3 * 10^4` 次 `insert`、`search` 和 `startsWith`

### ACM 模式输入输出格式

- 输入：第一行为整数 `n`（操作总数）；随后 `n` 行，每行一个操作：`Trie`、`insert word`、`search word` 或 `startsWith prefix`（`word` / `prefix` 均为无空格的小写字母串）
- 输出：每个操作一行结果——`search` / `startsWith` 输出 `true` 或 `false`，`Trie` / `insert` 输出 `null`

ACM 输入示例：
```
7
Trie
insert apple
search apple
search app
startsWith app
insert app
search app
```
输出（每行一个）：
```
null
null
true
false
true
null
true
```
