// LeetCode Hot100 多解法 Python 题解 · 第 3 批（#78 ~ #141，共 20 题）

export default {
  78: {
    approaches: [
      {
        name: '回溯（枚举子集起点）',
        time: 'O(n · 2ⁿ)',
        space: 'O(n)（递归栈与路径）',
        optimal: true,
        summary: '每进入一层就把当前 `path` 收集为合法子集，再从 `start` 向后枚举下一个加入的元素。模板通用，易于推广到含重复元素的子集 II。',
        code: `def subsets(nums):
    res, path = [], []

    def dfs(start):
        res.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return res`,
      },
      {
        name: '迭代逐个扩充',
        time: 'O(n · 2ⁿ)',
        space: 'O(1)（不计输出）',
        optimal: false,
        summary: '初始 `res = [[]]`，每遍历一个新数字 `x`，把已有子集各复制一份并追加 `x` 拼入结果中。写法极简。',
        code: `def subsets(nums):
    res = [[]]
    for x in nums:
        res += [sub + [x] for sub in res]
    return res`,
      },
      {
        name: '二进制位掩码枚举',
        time: 'O(n · 2ⁿ)',
        space: 'O(1)（不计输出）',
        optimal: false,
        summary: '用 `0` 到 `2^n - 1` 的二进制位表示每个元素选或不选，直接映射出全部 `2^n` 个子集。',
        code: `def subsets(nums):
    n = len(nums)
    res = []
    for mask in range(1 << n):
        res.append([nums[i] for i in range(n) if mask & (1 << i)])
    return res`,
      },
    ],
  },

  79: {
    approaches: [
      {
        name: '网格 DFS + 原地回溯标记',
        time: 'O(m · n · 3ᴸ)（L 为单词长度）',
        space: 'O(L)（递归栈）',
        optimal: false,
        summary: '从每个与 `word[0]` 匹配的格子出发向四邻域深搜，进入时临时将当前格改写为哨兵字符防止重复访问，回溯时还原。',
        code: `def exist(board, word):
    m, n = len(board), len(board[0])

    def dfs(r, c, k):
        if board[r][c] != word[k]:
            return False
        if k == len(word) - 1:
            return True
        ch = board[r][c]
        board[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != '#':
                if dfs(nr, nc, k + 1):
                    board[r][c] = ch
                    return True
        board[r][c] = ch
        return False

    for i in range(m):
        for j in range(n):
            if dfs(i, j, 0):
                return True
    return False`,
      },
      {
        name: '频次预检 + 稀疏端反转剪枝 DFS',
        time: 'O(m · n · 3ᴸ)（大幅剪枝）',
        space: 'O(L)',
        optimal: true,
        summary: '先检查网格字符频次是否覆盖 `word`；若首字符在网格中出现次数多于尾字符，则反转 `word` 从更稀少的一端开始搜索，极端用例可提速数十倍。',
        code: `from collections import Counter

def exist(board, word):
    m, n = len(board), len(board[0])
    cnt = Counter(ch for row in board for ch in row)
    if Counter(word) - cnt:
        return False
    if cnt[word[0]] > cnt[word[-1]]:
        word = word[::-1]

    def dfs(r, c, k):
        if board[r][c] != word[k]:
            return False
        if k == len(word) - 1:
            return True
        ch = board[r][c]
        board[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != '#':
                if dfs(nr, nc, k + 1):
                    board[r][c] = ch
                    return True
        board[r][c] = ch
        return False

    for i in range(m):
        for j in range(n):
            if dfs(i, j, 0):
                return True
    return False`,
      },
    ],
  },

  84: {
    requirement: '最优目标：单调栈一次扫描，时间复杂度 O(n)',
    approaches: [
      {
        name: '两次单调栈（分别求左右首个更矮柱）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: true,
        summary: '分别用单调递增栈求出每根柱子左侧与右侧第一个严格更矮的柱子位置 `left[i]`、`right[i]`，面积即 `heights[i] * (right[i] - left[i] - 1)`。',
        code: `def largestRectangleArea(heights):
    n = len(heights)
    left = [-1] * n
    right = [n] * n
    stack = []
    for i, h in enumerate(heights):
        while stack and heights[stack[-1]] >= h:
            stack.pop()
        left[i] = stack[-1] if stack else -1
        stack.append(i)
    stack.clear()
    for i in range(n - 1, -1, -1):
        while stack and heights[stack[-1]] >= heights[i]:
            stack.pop()
        right[i] = stack[-1] if stack else n
        stack.append(i)
    return max(heights[i] * (right[i] - left[i] - 1) for i in range(n))`,
      },
      {
        name: '单调递增栈 + 两端哨兵（一次遍历）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '首尾各补一个高度 0 作为哨兵，避免判空与末尾清算；当柱子被更矮柱子弹出时，新栈顶即为左边界、当前下标即为右边界，一趟算出最大面积。',
        code: `def largestRectangleArea(heights):
    hs = [0] + heights + [0]
    stack = [0]
    ans = 0
    for i in range(1, len(hs)):
        while hs[i] < hs[stack[-1]]:
            h = hs[stack.pop()]
            w = i - stack[-1] - 1
            ans = max(ans, h * w)
        stack.append(i)
    return ans`,
      },
    ],
  },

  94: {
    requirement: '进阶要求：掌握迭代法与 Morris 遍历（O(1) 额外空间）',
    approaches: [
      {
        name: '递归 DFS',
        time: 'O(n)',
        space: 'O(h)（递归栈，最坏 O(n)）',
        optimal: false,
        meetsRequirement: false,
        summary: '按照「左 → 根 → 右」顺序递归收集节点值，代码最简洁。',
        code: `def inorderTraversal(root):
    res = []

    def dfs(node):
        if not node:
            return
        dfs(node.left)
        res.append(node.val)
        dfs(node.right)

    dfs(root)
    return res`,
      },
      {
        name: '显式栈迭代',
        time: 'O(n)',
        space: 'O(h)（栈空间，最坏 O(n)）',
        optimal: true,
        meetsRequirement: true,
        summary: '一路向左压栈，触底后弹栈访问并转向右子树，模拟递归过程且避免超深树导致的栈溢出。',
        code: `def inorderTraversal(root):
    res, stack = [], []
    cur = root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        res.append(cur.val)
        cur = cur.right
    return res`,
      },
      {
        name: 'Morris 遍历（O(1) 额外空间）',
        time: 'O(n)',
        space: 'O(1)（不计输出）',
        optimal: false,
        meetsRequirement: true,
        summary: '临时将左子树最右节点（前驱）的 `right` 指向当前节点作为回溯线索，第二次访问时恢复原树结构，实现常数额外空间遍历。',
        code: `def inorderTraversal(root):
    res = []
    cur = root
    while cur:
        if not cur.left:
            res.append(cur.val)
            cur = cur.right
        else:
            pre = cur.left
            while pre.right and pre.right is not cur:
                pre = pre.right
            if not pre.right:
                pre.right = cur
                cur = cur.left
            else:
                pre.right = None
                res.append(cur.val)
                cur = cur.right
    return res`,
      },
    ],
  },

  98: {
    approaches: [
      {
        name: '递归传递上下界（前序约束）',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '为每个节点维护开区间 `(low, high)`：左子树收紧上界为 `node.val`，右子树收紧下界为 `node.val`，保证整棵子树满足严格不等关系。',
        code: `def isValidBST(root):
    def dfs(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return dfs(node.left, low, node.val) and dfs(node.right, node.val, high)

    return dfs(root, float('-inf'), float('inf'))`,
      },
      {
        name: '中序遍历严格递增检验',
        time: 'O(n)',
        space: 'O(h)（栈空间）',
        optimal: false,
        summary: '合法二叉搜索树的中序遍历必严格递增；迭代中序遍历时只需记录上一个访问值 `prev`，一旦 `cur.val <= prev` 立即返回 `False`。',
        code: `def isValidBST(root):
    stack = []
    cur = root
    prev = float('-inf')
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        if cur.val <= prev:
            return False
        prev = cur.val
        cur = cur.right
    return True`,
      },
    ],
  },

  101: {
    approaches: [
      {
        name: '递归镜像对比',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '判断两棵子树 `a, b` 是否互为镜像：节点值相等，且 `a.left` 与 `b.right` 对称、`a.right` 与 `b.left` 对称。',
        code: `def isSymmetric(root):
    def check(a, b):
        if not a and not b:
            return True
        if not a or not b or a.val != b.val:
            return False
        return check(a.left, b.right) and check(a.right, b.left)

    return not root or check(root.left, root.right)`,
      },
      {
        name: '队列成对 BFS 迭代',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '使用双端队列每次成对弹出 `(a, b)` 校验值相等，再按外侧 `(a.left, b.right)` 与内侧 `(a.right, b.left)` 成对入队。',
        code: `from collections import deque

def isSymmetric(root):
    if not root:
        return True
    q = deque([(root.left, root.right)])
    while q:
        a, b = q.popleft()
        if not a and not b:
            continue
        if not a or not b or a.val != b.val:
            return False
        q.append((a.left, b.right))
        q.append((a.right, b.left))
    return True`,
      },
    ],
  },

  102: {
    approaches: [
      {
        name: '队列 BFS 按层遍历',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        summary: '每轮开始先记录当前队列长度 `len(q)`，只弹出该层的全部节点并将下一层非空子节点入队，是最直观标准的层序遍历。',
        code: `from collections import deque

def levelOrder(root):
    if not root:
        return []
    res = []
    q = deque([root])
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        res.append(level)
    return res`,
      },
      {
        name: '递归 DFS 携带深度',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: false,
        summary: '前序遍历时传入当前层号 `depth`，按 `depth` 将节点值追加到对应桶 `res[depth]` 中，代码简短。',
        code: `def levelOrder(root):
    res = []

    def dfs(node, depth):
        if not node:
            return
        if depth == len(res):
            res.append([])
        res[depth].append(node.val)
        dfs(node.left, depth + 1)
        dfs(node.right, depth + 1)

    dfs(root, 0)
    return res`,
      },
    ],
  },

  104: {
    approaches: [
      {
        name: '递归 DFS（自底向上）',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '树的最大深度等于 `1 + max(左子树深度, 右子树深度)`，空节点深度为 0。写法极简。',
        code: `def maxDepth(root):
    if not root:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))`,
      },
      {
        name: '队列 BFS 逐层计数',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '每完成一层出队就将深度 `depth` 加 1，避免极端链状树引发递归深度限制。',
        code: `from collections import deque

def maxDepth(root):
    if not root:
        return 0
    q = deque([root])
    depth = 0
    while q:
        depth += 1
        for _ in range(len(q)):
            node = q.popleft()
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
    return depth`,
      },
    ],
  },

  105: {
    approaches: [
      {
        name: '分治递归 + 哈希表定位中序根',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        summary: '预先把 `inorder` 值到下标的映射存入字典，前序首元素即当前根，按下标区间 `O(1)` 切分左右子树，避免切片拷贝带来的 `O(n²)` 开销。',
        code: `def buildTree(preorder, inorder):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    pos = {v: i for i, v in enumerate(inorder)}

    def build(pl, pr, il, ir):
        if pl > pr:
            return None
        val = preorder[pl]
        idx = pos[val]
        left_size = idx - il
        root = TreeNode(val)
        root.left = build(pl + 1, pl + left_size, il, idx - 1)
        root.right = build(pl + left_size + 1, pr, idx + 1, ir)
        return root

    return build(0, len(preorder) - 1, 0, len(inorder) - 1)`,
      },
      {
        name: '迭代单调栈构造',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '维护尚未确定右子树的祖先栈：若栈顶不等于 `inorder[in_idx]`，当前前序节点必为栈顶左孩子；否则不断弹栈推进 `in_idx`，将当前节点挂到最后弹出节点的右孩子。',
        code: `def buildTree(preorder, inorder):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    if not preorder:
        return None
    root = TreeNode(preorder[0])
    stack = [root]
    in_idx = 0
    for val in preorder[1:]:
        node = TreeNode(val)
        if stack[-1].val != inorder[in_idx]:
            stack[-1].left = node
        else:
            parent = None
            while stack and stack[-1].val == inorder[in_idx]:
                parent = stack.pop()
                in_idx += 1
            parent.right = node
        stack.append(node)
    return root`,
      },
    ],
  },

  108: {
    approaches: [
      {
        name: '分治递归（取中点作根）',
        time: 'O(n)',
        space: 'O(log n)（递归栈，不计输出）',
        optimal: true,
        summary: '有序数组的中点 `mid` 作为根节点可保证左右子树节点数相差不超过 1，递归构建左右半区间即可得到高度平衡 BST。',
        code: `def sortedArrayToBST(nums):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    def build(l, r):
        if l > r:
            return None
        mid = (l + r) // 2
        return TreeNode(nums[mid], build(l, mid - 1), build(mid + 1, r))

    return build(0, len(nums) - 1)`,
      },
      {
        name: '显式栈迭代构建',
        time: 'O(n)',
        space: 'O(log n)',
        optimal: false,
        summary: '用栈保存 `(父节点, 是否左孩, l, r)`，按区间中点迭代创建节点并挂接，避免递归调用栈。',
        code: `def sortedArrayToBST(nums):
    class TreeNode:
        def __init__(self, val=0, left=None, right=None):
            self.val = val
            self.left = left
            self.right = right

    if not nums:
        return None
    mid = (len(nums) - 1) // 2
    root = TreeNode(nums[mid])
    stack = [(root, True, 0, mid - 1), (root, False, mid + 1, len(nums) - 1)]
    while stack:
        parent, is_left, l, r = stack.pop()
        if l > r:
            continue
        m = (l + r) // 2
        node = TreeNode(nums[m])
        if is_left:
            parent.left = node
        else:
            parent.right = node
        stack.append((node, True, l, m - 1))
        stack.append((node, False, m + 1, r))
    return root`,
      },
    ],
  },

  114: {
    requirement: '进阶要求：使用 O(1) 额外空间原地展开',
    approaches: [
      {
        name: '反前序递归（右 → 左 → 根）',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: false,
        meetsRequirement: false,
        summary: '按「右 → 左 → 根」的逆前序遍历，维护已展开链表的头指针 `prev`，逐个把当前节点的 `right` 指向 `prev` 并将 `left` 置空。',
        code: `def flatten(root):
    prev = None

    def dfs(node):
        nonlocal prev
        if not node:
            return
        dfs(node.right)
        dfs(node.left)
        node.right = prev
        node.left = None
        prev = node

    dfs(root)`,
      },
      {
        name: '寻找左子树前驱（Morris 原地展开）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '对每个存在左子树的节点，找到其左子树最右节点 `pre`，将原右子树接到 `pre.right`，再把左子树整体移到右侧并清空 `left`。严格 `O(1)` 空间。',
        code: `def flatten(root):
    cur = root
    while cur:
        if cur.left:
            pre = cur.left
            while pre.right:
                pre = pre.right
            pre.right = cur.right
            cur.right = cur.left
            cur.left = None
        cur = cur.right`,
      },
    ],
  },

  118: {
    approaches: [
      {
        name: '逐行动态规划递推',
        time: 'O(numRows²)',
        space: 'O(1)（不计输出）',
        optimal: true,
        summary: '每行首尾均为 1，中间元素 `row[j] = prev[j - 1] + prev[j]`，按行依次生成。',
        code: `def generate(numRows):
    res = []
    for i in range(numRows):
        row = [1] * (i + 1)
        for j in range(1, i):
            row[j] = res[i - 1][j - 1] + res[i - 1][j]
        res.append(row)
    return res`,
      },
      {
        name: '错位相加（Pythonic 写法）',
        time: 'O(numRows²)',
        space: 'O(numRows)（临时列表）',
        optimal: false,
        summary: '下一行等价于 `[0] + prev` 与 `prev + [0]` 逐位相加，利用 `zip` 一行生成新行。',
        code: `def generate(numRows):
    if numRows == 0:
        return []
    res = [[1]]
    for _ in range(1, numRows):
        prev = res[-1]
        res.append([a + b for a, b in zip([0] + prev, prev + [0])])
    return res`,
      },
    ],
  },

  121: {
    approaches: [
      {
        name: '一次遍历维护历史最低价',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '遍历每天价格时维护截至当天的最低买入价 `min_price`，同步更新当日卖出可得的最大利润 `p - min_price`。',
        code: `def maxProfit(prices):
    min_price = float('inf')
    ans = 0
    for p in prices:
        if p < min_price:
            min_price = p
        elif p - min_price > ans:
            ans = p - min_price
    return ans`,
      },
      {
        name: '状态机动态规划（持股/不持股）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        summary: '用 `hold` 和 `cash` 表示第 `i` 天持股与不持股的最大收益，可无缝扩展到含冷冻期、手续费或多次交易的股票系列题。',
        code: `def maxProfit(prices):
    hold = -prices[0]
    cash = 0
    for p in prices[1:]:
        hold = max(hold, -p)
        cash = max(cash, hold + p)
    return cash`,
      },
    ],
  },

  124: {
    approaches: [
      {
        name: '后序递归（最大单边贡献 + 全局拐点更新）',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '递归返回节点向上提供的最大单边贡献（负贡献与 0 取最大直接舍弃），同时用 `left + node.val + right` 更新以当前节点为最高拐点的全局最大路径和。',
        code: `def maxPathSum(root):
    ans = float('-inf')

    def gain(node):
        nonlocal ans
        if not node:
            return 0
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        ans = max(ans, node.val + left + right)
        return node.val + max(left, right)

    gain(root)
    return ans`,
      },
      {
        name: '迭代后序遍历（防爆栈）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '先按根→左→右收集拓扑逆序，再自底向上用字典计算每个节点的单边贡献并更新全局答案，完全避免递归深度限制。',
        code: `def maxPathSum(root):
    if not root:
        return 0
    order = []
    stack = [root]
    while stack:
        node = stack.pop()
        order.append(node)
        if node.left:
            stack.append(node.left)
        if node.right:
            stack.append(node.right)
    dp = {None: 0}
    ans = float('-inf')
    for node in reversed(order):
        l = max(dp[node.left], 0)
        r = max(dp[node.right], 0)
        ans = max(ans, node.val + l + r)
        dp[node] = node.val + max(l, r)
    return ans`,
      },
    ],
  },

  128: {
    requirement: '题目要求：时间复杂度 O(n)',
    approaches: [
      {
        name: '排序后线性扫描',
        time: 'O(n log n)',
        space: 'O(1) 或 O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '排序去重后统计最长连续递增段，思路直观但排序导致时间复杂度为 `O(n log n)`，不满足线性要求。',
        code: `def longestConsecutive(nums):
    if not nums:
        return 0
    arr = sorted(set(nums))
    ans = cur = 1
    for i in range(1, len(arr)):
        if arr[i] == arr[i - 1] + 1:
            cur += 1
            ans = max(ans, cur)
        else:
            cur = 1
    return ans`,
      },
      {
        name: '哈希集合（仅从连续序列起点扩张）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '将所有元素存入集合，只对满足 `x - 1 not in num_set` 的序列起点不断向右查 `x + 1, x + 2...`。每个元素最多被访问两次，总时间严格 `O(n)`。',
        code: `def longestConsecutive(nums):
    num_set = set(nums)
    ans = 0
    for x in num_set:
        if x - 1 not in num_set:
            y = x
            while y in num_set:
                y += 1
            ans = max(ans, y - x)
    return ans`,
      },
    ],
  },

  131: {
    approaches: [
      {
        name: '回溯 + 实时双指针判回文',
        time: 'O(n · 2ⁿ)',
        space: 'O(n)',
        optimal: false,
        summary: '从下标 `start` 枚举切分终点 `end`，若子串 `s[start:end+1]` 是回文则加入路径并递归。空间最省，但同一子串可能被重复判断。',
        code: `def partition(s):
    n = len(s)
    res, path = [], []

    def dfs(start):
        if start == n:
            res.append(path[:])
            return
        for end in range(start, n):
            sub = s[start:end + 1]
            if sub == sub[::-1]:
                path.append(sub)
                dfs(end + 1)
                path.pop()

    dfs(0)
    return res`,
      },
      {
        name: 'DP 预处理回文表 + 回溯',
        time: 'O(n · 2ⁿ)',
        space: 'O(n²)',
        optimal: true,
        summary: '先用 `O(n²)` 动态规划预处理任意区间 `is_pal[i][j]` 是否回文，回溯时 `O(1)` 查表剪枝，避免重复扫描子串。',
        code: `def partition(s):
    n = len(s)
    is_pal = [[False] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i <= 2 or is_pal[i + 1][j - 1]):
                is_pal[i][j] = True

    res, path = [], []

    def dfs(start):
        if start == n:
            res.append(path[:])
            return
        for end in range(start, n):
            if is_pal[start][end]:
                path.append(s[start:end + 1])
                dfs(end + 1)
                path.pop()

    dfs(0)
    return res`,
      },
    ],
  },

  136: {
    requirement: '题目要求：线性时间复杂度 O(n)，且不使用额外空间 O(1)',
    approaches: [
      {
        name: '哈希表计数',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '统计每个数字出现次数，返回频次为 1 的元素。直观但使用了 `O(n)` 额外空间。',
        code: `from collections import Counter

def singleNumber(nums):
    for k, v in Counter(nums).items():
        if v == 1:
            return k
    return 0`,
      },
      {
        name: '全部元素按位异或',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '利用异或性质 `a ^ a = 0`、`a ^ 0 = a` 及交换结合律，所有成对数字两两抵消，最终异或和即为唯一落单的数字。',
        code: `def singleNumber(nums):
    ans = 0
    for x in nums:
        ans ^= x
    return ans`,
      },
    ],
  },

  138: {
    requirement: '进阶要求：O(1) 额外空间（原地交错复制再拆分）',
    approaches: [
      {
        name: '哈希表两遍映射拷贝',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '第一遍建立「原节点 → 新节点」字典，第二遍通过字典分别接好 `next` 与 `random` 指针。逻辑清晰、不改动原链表。',
        code: `def copyRandomList(head):
    class Node:
        def __init__(self, val=0, next=None, random=None):
            self.val = val
            self.next = next
            self.random = random

    if not head:
        return None
    mp = {}
    cur = head
    while cur:
        mp[cur] = Node(cur.val)
        cur = cur.next
    cur = head
    while cur:
        mp[cur].next = mp.get(cur.next)
        mp[cur].random = mp.get(cur.random)
        cur = cur.next
    return mp[head]`,
      },
      {
        name: '原地交错插入 + 拆分（O(1) 空间）',
        time: 'O(n)',
        space: 'O(1)（不计返回链表）',
        optimal: true,
        meetsRequirement: true,
        summary: '三步走：① 在每个原节点后紧跟插入其拷贝节点；② `copy.random = orig.random.next`；③ 按奇偶位置拆分还原原链表并抽出拷贝链表。',
        code: `def copyRandomList(head):
    class Node:
        def __init__(self, val=0, next=None, random=None):
            self.val = val
            self.next = next
            self.random = random

    if not head:
        return None
    cur = head
    while cur:
        copy = Node(cur.val, cur.next)
        cur.next = copy
        cur = copy.next
    cur = head
    while cur:
        if cur.random:
            cur.next.random = cur.random.next
        cur = cur.next.next
    new_head = head.next
    cur = head
    while cur:
        copy = cur.next
        cur.next = copy.next
        copy.next = copy.next.next if copy.next else None
        cur = cur.next
    return new_head`,
      },
    ],
  },

  139: {
    approaches: [
      {
        name: '完全背包动态规划（限长剪枝）',
        time: 'O(n · L)（L 为字典最大词长）',
        space: 'O(n + M)（M 为字典总字符数）',
        optimal: true,
        summary: '`dp[i]` 表示前缀 `s[:i]` 能否被拆分；枚举最后一段词长 `1..max_len`，若 `dp[i - l]` 为真且 `s[i - l:i]` 在字典集合中即置真。',
        code: `def wordBreak(s, wordDict):
    words = set(wordDict)
    max_len = max((len(w) for w in words), default=0)
    n = len(s)
    dp = [False] * (n + 1)
    dp[0] = True
    for i in range(1, n + 1):
        for j in range(max(0, i - max_len), i):
            if dp[j] and s[j:i] in words:
                dp[i] = True
                break
    return dp[n]`,
      },
      {
        name: '记忆化递归 DFS',
        time: 'O(n · L)',
        space: 'O(n + M)',
        optimal: false,
        summary: '自顶向下记忆化搜索 `dfs(i)` 表示后缀 `s[i:]` 能否拆分，利用 `@lru_cache` 避免重复状态计算，直觉贴近暴力拆词。',
        code: `from functools import lru_cache

def wordBreak(s, wordDict):
    words = set(wordDict)
    max_len = max((len(w) for w in words), default=0)
    n = len(s)

    @lru_cache(maxsize=None)
    def dfs(i):
        if i == n:
            return True
        for end in range(i + 1, min(n, i + max_len) + 1):
            if s[i:end] in words and dfs(end):
                return True
        return False

    return dfs(0)`,
      },
    ],
  },

  141: {
    requirement: '进阶要求：使用 O(1) 常量内存解决',
    approaches: [
      {
        name: '哈希集合判重',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '边遍历边将节点引用存入集合，若再次遇到已存节点则有环。思路最直接但消耗 `O(n)` 空间。',
        code: `def hasCycle(head):
    seen = set()
    cur = head
    while cur:
        if cur in seen:
            return True
        seen.add(cur)
        cur = cur.next
    return False`,
      },
      {
        name: 'Floyd 快慢双指针（龟兔赛跑）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '慢指针每次走 1 步、快指针每次走 2 步：无环时快指针先抵达 `None`；有环时二者必在环内相遇，空间严格 `O(1)`。',
        code: `def hasCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
      },
    ],
  },
};
