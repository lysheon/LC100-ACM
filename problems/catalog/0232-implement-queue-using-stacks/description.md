只用两个栈实现先进先出队列 MyQueue。push(x) 将 x 放到队尾，peek() 查看队首，pop() 取出并返回队首，empty() 返回队列是否为空。只能使用栈顶读写、判空和取大小等栈操作。核心模式用操作名和参数两组数组表示调用过程，构造和插入对应 null。

### 示例

- 输入：`["MyQueue", "push", "push", "peek", "pop", "empty"]，[[], [1], [2], [], [], []]`，输出：`[null, null, null, 1, 1, false]`
- 输入：`["MyQueue", "empty", "push", "pop", "empty"]，[[], [], [5], [], []]`，输出：`[null, true, null, 5, true]`

### 数据范围

最多 100 次操作，1 ≤ x ≤ 9。只在队列非空时调用 pop 或 peek。

### ACM 模式输入输出格式

- 输入：第一行操作数 q，随后 q 行各为 push x、peek、pop 或 empty，队列初始为空。
- 输出：每次 peek、pop 或 empty 各输出一行，布尔值写作 true 或 false。

ACM 输入示例：
```
5
push 1
push 2
peek
pop
empty
```

ACM 输出示例：
```
1
1
false
```
