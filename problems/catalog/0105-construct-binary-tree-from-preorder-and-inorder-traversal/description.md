
给定两个整数数组 `preorder` 和 `inorder`，其中 `preorder` 是二叉树的**前序遍历**，`inorder` 是同一棵树的**中序遍历**，请构造二叉树并返回其根节点。

### 示例

- 输入：`preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]`，输出：`[3,9,20,null,null,15,7]`
- 输入：`preorder = [-1], inorder = [-1]`，输出：`[-1]`

### 提示

- `1 <= preorder.length <= 3000`
- `inorder.length == preorder.length`
- `-3000 <= preorder[i], inorder[i] <= 3000`
- `preorder` 和 `inorder` 均无重复元素
- `inorder` 中的值均出现在 `preorder` 中
- `preorder` 保证为二叉树的前序遍历序列，`inorder` 保证为二叉树的中序遍历序列

### ACM 模式输入输出格式

- 输入：第一行为整数 `n`（节点个数）；第二行为前序遍历的 `n` 个整数（空格分隔；`n = 0` 时该行为空行）；第三行为中序遍历的 `n` 个整数（`n = 0` 时同样为空行）
- 输出：构造出的二叉树的层序序列（空格分隔，`null` 保留以表结构、末尾 `null` 省略；空树输出一个空行）

ACM 输入示例：
```
5
3 9 20 15 7
9 3 15 20 7
```
输出：`3 9 20 null null 15 7`
