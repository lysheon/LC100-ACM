
**中位数**是有序整数列表中的中间值。如果列表的大小是偶数，则没有中间值，中位数是两个中间值的平均值。

- 例如，`[2, 3, 4]` 的中位数是 `3`
- 例如，`[2, 3]` 的中位数是 `(2 + 3) / 2 = 2.5`

实现 `MedianFinder` 类：

- `MedianFinder()`：初始化 `MedianFinder` 对象
- `addNum(num)`：将数据流中的整数 `num` 添加到数据结构中
- `findMedian()`：返回到目前为止所有元素的中位数

### 示例

- 输入：`MedianFinder()`，依次执行 `addNum(1)`、`addNum(2)`、`findMedian()`、`addNum(3)`、`findMedian()`
- 输出：`[null, null, null, 1.5, null, 2.0]`
- 解释：添加 `1` 和 `2` 后中位数为 `(1 + 2) / 2 = 1.5`；再添加 `3` 后有序列表为 `[1, 2, 3]`，中位数为 `2`

### 提示

- `-10^5 <= num <= 10^5`
- 在调用 `findMedian` 之前，数据结构中至少有一个元素
- 最多 `5 * 10^4` 次调用 `addNum` 和 `findMedian`

### ACM 模式输入输出格式

- 输入：第一行为整数 `n`（操作总数）；随后 `n` 行，每行一个操作：`MedianFinder`、`addNum num` 或 `findMedian`
- 输出：每个操作一行结果——`findMedian` 输出中位数（整数或小数形式均可，判题有数值容差），`MedianFinder` / `addNum` 输出 `null`

ACM 输入示例：
```
6
MedianFinder
addNum 1
addNum 2
findMedian
addNum 3
findMedian
```
输出（每行一个）：
```
null
null
null
1.5
null
2
```
