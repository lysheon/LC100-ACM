
给你一个字符串 `s` 和一个字符串列表 `wordDict` 作为字典。如果可以利用字典中出现的单词拼接出 `s`，返回 `true`，否则返回 `false`。

注意：不要求字典中出现的单词全部都使用，并且字典中的单词可以**重复使用**。

### 示例

- 输入：`s = "leetcode", wordDict = ["leet","code"]`，输出：`true`（"leet" + "code" 可以拼成 "leetcode"）
- 输入：`s = "applepenapple", wordDict = ["apple","pen"]`，输出：`true`（单词可以重复使用）
- 输入：`s = "catsandog", wordDict = ["cats","dog","sand","and","cat"]`，输出：`false`

### 提示

- `1 <= s.length <= 300`
- `1 <= wordDict.length <= 1000`
- `1 <= wordDict[i].length <= 20`
- `s` 和 `wordDict[i]` 仅由小写英文字母组成
- `wordDict` 中的所有字符串互不相同

### ACM 模式输入输出格式

- 输入：第一行为字符串 `s`；第二行为整数 `m`（字典大小）；第三行为 `m` 个单词（空格分隔）
- 输出：`true` 或 `false`（小写）

ACM 输入示例：
```
leetcode
2
leet code
```
输出：`true`
