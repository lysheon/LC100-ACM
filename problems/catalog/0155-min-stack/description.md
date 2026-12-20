
设计一个支持 `push`、`pop`、`top` 操作，并能在**常数时间内**检索到最小元素的栈。

实现 `MinStack` 类：

- `MinStack()`：初始化堆栈对象
- `push(val)`：将元素 `val` 推入堆栈
- `pop()`：删除堆栈顶部的元素
- `top()`：获取堆栈顶部的元素
- `getMin()`：获取堆栈中的最小元素

### 示例

- 输入：`MinStack()`，依次执行 `push(-2)`、`push(0)`、`push(-3)`、`getMin()`、`pop()`、`top()`、`getMin()`
- 输出：`[null, null, null, null, -3, null, 0, -2]`
- 解释：压入 `-2, 0, -3` 后最小值是 `-3`；弹出 `-3` 后栈顶为 `0`，最小值恢复为 `-2`

### 提示

- `-2^31 <= val <= 2^31 - 1`
- `pop`、`top` 和 `getMin` 操作总是在**非空栈**上调用
- 最多调用 `3 * 10^4` 次 `push`、`pop`、`top` 和 `getMin`

### ACM 模式输入输出格式

- 输入：第一行为整数 `n`（操作总数）；随后 `n` 行，每行一个操作：`MinStack`、`push val`、`pop`、`top` 或 `getMin`
- 输出：每个操作一行结果——`top` / `getMin` 输出其返回值，`MinStack` / `push` / `pop` 输出 `null`

ACM 输入示例：
```
8
MinStack
push -2
push 0
push -3
getMin
pop
top
getMin
```
输出（每行一个）：
```
null
null
null
null
-3
null
0
-2
```
