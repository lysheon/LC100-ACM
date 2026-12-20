
请你设计并实现一个满足 **LRU（最近最少使用）** 缓存约束的数据结构。

实现 `LRUCache` 类：

- `LRUCache(capacity)`：以正整数 `capacity` 初始化缓存
- `get(key)`：如果关键字 `key` 存在于缓存中，则返回其值，否则返回 `-1`
- `put(key, value)`：如果关键字已存在，则变更其值；如果不存在，则插入该组键值对。当缓存容量达到上限时，它应该在写入新数据之前**删除最久未使用的数据**，以腾出空间

`get` 和 `put` 必须以 **O(1)** 的平均时间复杂度运行。

### 示例

- 输入：`LRUCache(2)`，依次执行 `put(1,1)`、`put(2,2)`、`get(1)`、`put(3,3)`、`get(2)`、`put(4,4)`、`get(1)`、`get(3)`、`get(4)`
- 输出：`[null, null, null, 1, null, -1, null, -1, 3, 4]`
- 解释：`put(3,3)` 时缓存已满，淘汰最久未使用的 `key=2`；之后 `get(2)` 返回 `-1`

### 提示

- `1 <= capacity <= 3000`，`0 <= key <= 10^4`，`0 <= value <= 10^5`
- 最多调用 `2 * 10^5` 次 `get` 和 `put`

### ACM 模式输入输出格式

- 输入：第一行为整数 `n`（操作总数）；随后 `n` 行，每行一个操作：`LRUCache 容量`、`put key value` 或 `get key`
- 输出：每个操作一行结果——`get` 输出其返回值，`put` 与构造函数输出 `null`

ACM 输入示例：
```
10
LRUCache 2
put 1 1
put 2 2
get 1
put 3 3
get 2
put 4 4
get 1
get 3
get 4
```
输出（每行一个）：
```
null
null
null
1
null
-1
null
-1
3
4
```
