// LeetCode Hot100 多解法 Python 题解 · 第 4 批（#142 ~ #236，共 20 题）

export default {
  142: {
    requirement: '进阶要求：使用 O(1) 空间解决此题',
    approaches: [
      {
        name: '哈希集合记录访问节点',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '遍历链表并把节点存入集合，第一个重复出现的节点即为入环口。实现简单但需要 `O(n)` 空间。',
        code: `def detectCycle(head):
    seen = set()
    cur = head
    while cur:
        if cur in seen:
            return cur
        seen.add(cur)
        cur = cur.next
    return None`,
      },
      {
        name: 'Floyd 快慢指针 + 数学推导找入口',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '快慢指针首次相遇后，将一指针重置回 `head`，两指针同速每次走 1 步，再次相遇处必为环入口（由 `a = c + (k-1)(b+c)` 保证）。',
        code: `def detectCycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            p = head
            while p is not slow:
                p = p.next
                slow = slow.next
            return p
    return None`,
      },
    ],
  },

  146: {
    requirement: '题目要求：get 和 put 平均时间复杂度均为 O(1)',
    approaches: [
      {
        name: 'Python OrderedDict（工程最简）',
        time: 'O(1)',
        space: 'O(capacity)',
        optimal: true,
        meetsRequirement: true,
        summary: '利用标准库 `OrderedDict` 底层自带哈希表+双向链表：`move_to_end` 更新热点，`popitem(last=False)` 淘汰最久未使用键。',
        code: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.od = OrderedDict()

    def get(self, key):
        if key not in self.od:
            return -1
        self.od.move_to_end(key)
        return self.od[key]

    def put(self, key, value):
        if key in self.od:
            self.od.move_to_end(key)
        self.od[key] = value
        if len(self.od) > self.cap:
            self.od.popitem(last=False)`,
      },
      {
        name: '手写哈希表 + 双向链表（面试标准手撕）',
        time: 'O(1)',
        space: 'O(capacity)',
        optimal: true,
        meetsRequirement: true,
        summary: '面试常要求不依赖 `OrderedDict` 手撕：哈希表 `O(1)` 定位节点，带哑头尾的双向链表 `O(1)` 完成删除与头插，逻辑清晰无边界特判。',
        code: `class LRUCache:
    class _Node:
        __slots__ = ('key', 'val', 'prev', 'next')
        def __init__(self, key=0, val=0):
            self.key = key
            self.val = val
            self.prev = None
            self.next = None

    def __init__(self, capacity):
        self.cap = capacity
        self.cache = {}
        self.head = self._Node()
        self.tail = self._Node()
        self.head.next = self.tail
        self.tail.prev = self.head

    def _remove(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _add_front(self, node):
        node.prev = self.head
        node.next = self.head.next
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        node = self.cache.get(key)
        if not node:
            return -1
        self._remove(node)
        self._add_front(node)
        return node.val

    def put(self, key, value):
        node = self.cache.get(key)
        if node:
            node.val = value
            self._remove(node)
            self._add_front(node)
            return
        node = self._Node(key, value)
        self.cache[key] = node
        self._add_front(node)
        if len(self.cache) > self.cap:
            lru = self.tail.prev
            self._remove(lru)
            del self.cache[lru.key]`,
      },
    ],
  },

  148: {
    requirement: '进阶要求：时间复杂度 O(n log n)，常数级空间复杂度 O(1)',
    approaches: [
      {
        name: '自顶向下归并排序（快慢指针找中点）',
        time: 'O(n log n)',
        space: 'O(log n)（递归栈）',
        optimal: false,
        meetsRequirement: false,
        summary: '快慢指针将链表一分为二并断开，递归排序左右两半后再合并。代码清晰好写，但递归栈占用 `O(log n)` 空间。',
        code: `def sortList(head):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def merge(a, b):
        dummy = tail = Node()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next

    if not head or not head.next:
        return head
    slow, fast = head, head.next
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    mid = slow.next
    slow.next = None
    return merge(sortList(head), sortList(mid))`,
      },
      {
        name: '自底向上迭代归并排序（O(1) 空间）',
        time: 'O(n log n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '按子链表步长 `step = 1, 2, 4, 8...` 倍增，每轮两两切分并原地归并，完全消除递归栈，严格满足 `O(n log n)` 时间与 `O(1)` 空间。',
        code: `def sortList(head):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    if not head or not head.next:
        return head
    length = 0
    cur = head
    while cur:
        length += 1
        cur = cur.next

    def split(node, step):
        for _ in range(step - 1):
            if not node:
                break
            node = node.next
        if not node:
            return None
        rest = node.next
        node.next = None
        return rest

    def merge(a, b):
        dummy = tail = Node()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        while tail.next:
            tail = tail.next
        return dummy.next, tail

    dummy = Node(0, head)
    step = 1
    while step < length:
        prev, cur = dummy, dummy.next
        while cur:
            left = cur
            right = split(left, step)
            cur = split(right, step)
            merged_head, merged_tail = merge(left, right)
            prev.next = merged_head
            prev = merged_tail
        step <<= 1
    return dummy.next`,
      },
    ],
  },

  152: {
    approaches: [
      {
        name: '动态规划（同时维护最大与最小乘积）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '负数乘积可能负负得正，因此同步维护以当前位置结尾的最大乘积 `cur_max` 和最小乘积 `cur_min`，遇到负数时二者互换角色。',
        code: `def maxProduct(nums):
    cur_max = cur_min = ans = nums[0]
    for x in nums[1:]:
        if x < 0:
            cur_max, cur_min = cur_min, cur_max
        cur_max = max(x, cur_max * x)
        cur_min = min(x, cur_min * x)
        ans = max(ans, cur_max)
    return ans`,
      },
      {
        name: '前后缀双向累乘（遇 0 重置）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        summary: '不含 0 的区间内，最大乘积子数组必紧贴左端或右端；从左到右、从右到左各累乘一次（遇 0 重置为 1）即可覆盖所有情况。',
        code: `def maxProduct(nums):
    ans = float('-inf')
    prod = 1
    for x in nums:
        prod *= x
        ans = max(ans, prod)
        if prod == 0:
            prod = 1
    prod = 1
    for x in reversed(nums):
        prod *= x
        ans = max(ans, prod)
        if prod == 0:
            prod = 1
    return ans`,
      },
    ],
  },

  153: {
    requirement: '题目要求：时间复杂度 O(log n)',
    approaches: [
      {
        name: '线性扫描找最小值',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '直接遍历数组或调用 `min(nums)`，不利用旋转有序性质，不满足 `O(log n)` 要求。',
        code: `def findMin(nums):
    ans = nums[0]
    for x in nums[1:]:
        if x < ans:
            ans = x
    return ans`,
      },
      {
        name: '二分查找（与右端点比较）',
        time: 'O(log n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '将 `nums[mid]` 与当前右端点 `nums[hi]` 比较：若 `nums[mid] > nums[hi]` 说明最小值必在右半区 `(mid, hi]`；否则最小值在 `[lo, mid]`。',
        code: `def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
      },
    ],
  },

  155: {
    requirement: '题目要求：push / pop / top / getMin 均为常数时间 O(1)',
    approaches: [
      {
        name: '辅助最小值栈（或元组单栈）',
        time: 'O(1)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '每个入栈元素同时保存 `(val, 当前栈内最小值)`，出栈时同步弹出，所有操作均严格 `O(1)` 且实现最稳健。',
        code: `class MinStack:
    def __init__(self):
        self.stack = []

    def push(self, val):
        cur_min = val if not self.stack else min(val, self.stack[-1][1])
        self.stack.append((val, cur_min))

    def pop(self):
        self.stack.pop()

    def top(self):
        return self.stack[-1][0]

    def getMin(self):
        return self.stack[-1][1]`,
      },
      {
        name: '差值编码单栈（O(1) 额外辅助空间）',
        time: 'O(1)',
        space: 'O(n)（无额外辅助栈）',
        optimal: false,
        meetsRequirement: true,
        summary: '栈中仅存 `val - min_val` 差值并单独维护当前 `min_val`：差值为负时代表刷新了最小值，出栈时可反向还原上一个最小值。',
        code: `class MinStack:
    def __init__(self):
        self.diffs = []
        self.min_val = 0

    def push(self, val):
        if not self.diffs:
            self.diffs.append(0)
            self.min_val = val
        else:
            diff = val - self.min_val
            self.diffs.append(diff)
            if diff < 0:
                self.min_val = val

    def pop(self):
        diff = self.diffs.pop()
        if diff < 0:
            self.min_val -= diff

    def top(self):
        diff = self.diffs[-1]
        return self.min_val if diff < 0 else self.min_val + diff

    def getMin(self):
        return self.min_val`,
      },
    ],
  },

  160: {
    requirement: '进阶要求：时间复杂度 O(m + n)，空间复杂度 O(1)',
    approaches: [
      {
        name: '哈希集合判交点',
        time: 'O(m + n)',
        space: 'O(m)',
        optimal: false,
        meetsRequirement: false,
        summary: '把链表 A 的所有节点存入集合，再遍历链表 B 找到第一个出现在集合中的节点。直观但需要 `O(m)` 额外空间。',
        code: `def getIntersectionNode(headA, headB):
    seen = set()
    cur = headA
    while cur:
        seen.add(cur)
        cur = cur.next
    cur = headB
    while cur:
        if cur in seen:
            return cur
        cur = cur.next
    return None`,
      },
      {
        name: '双指针浪漫相遇（走完接对方表头）',
        time: 'O(m + n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '指针 `pa` 走完 A 转去 B、`pb` 走完 B 转去 A，两指针总路程同为 `a + b + c`，有交点必在交点相遇，无交点同达 `None`。',
        code: `def getIntersectionNode(headA, headB):
    pa, pb = headA, headB
    while pa is not pb:
        pa = pa.next if pa else headB
        pb = pb.next if pb else headA
    return pa`,
      },
    ],
  },

  169: {
    requirement: '进阶要求：时间复杂度 O(n)，空间复杂度 O(1)',
    approaches: [
      {
        name: '哈希表计数 / 排序取中位数',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '使用 `Counter` 统计各元素频次并取出频次 `> n // 2` 的元素（或排序后取 `nums[n // 2]`），不满足常数空间要求。',
        code: `from collections import Counter

def majorityElement(nums):
    cnt = Counter(nums)
    return max(cnt, key=cnt.get)`,
      },
      {
        name: 'Boyer-Moore 摩尔投票法',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '维护候选众数 `cand` 与票数 `votes`：同阵营 `+1`、不同阵营两两抵消 `-1`，票数归零时换候选。因多数元素过半，最终留下的必是答案。',
        code: `def majorityElement(nums):
    cand = None
    votes = 0
    for x in nums:
        if votes == 0:
            cand = x
        votes += 1 if x == cand else -1
    return cand`,
      },
    ],
  },

  189: {
    requirement: '进阶要求：原地修改，空间复杂度 O(1)',
    approaches: [
      {
        name: '切片 / 额外数组搬移',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '取模 `k %= n` 后用切片拼接回 `nums[:]`，Python 写法一行搞定，但切片会开辟 `O(n)` 临时空间。',
        code: `def rotate(nums, k):
    n = len(nums)
    k %= n
    if k:
        nums[:] = nums[-k:] + nums[:-k]`,
      },
      {
        name: '三次原地反转',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '先整体反转数组，再分别反转前 `k` 个与后 `n - k` 个元素，严格 `O(1)` 额外空间原地完成轮转。',
        code: `def rotate(nums, k):
    n = len(nums)
    k %= n

    def rev(l, r):
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1

    rev(0, n - 1)
    rev(0, k - 1)
    rev(k, n - 1)`,
      },
    ],
  },

  198: {
    approaches: [
      {
        name: '一维数组动态规划',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '`dp[i]` 表示前 `i` 间房能偷到的最大金额，转移方程 `dp[i] = max(dp[i-1], dp[i-2] + nums[i-1])`。',
        code: `def rob(nums):
    n = len(nums)
    dp = [0] * (n + 1)
    dp[1] = nums[0]
    for i in range(2, n + 1):
        dp[i] = max(dp[i - 1], dp[i - 2] + nums[i - 1])
    return dp[n]`,
      },
      {
        name: '滚动变量动态规划（空间优化）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '状态仅依赖前两项，用 `prev2, prev1` 两个变量滚动更新，将空间复杂度压缩至 `O(1)`。',
        code: `def rob(nums):
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`,
      },
    ],
  },

  199: {
    approaches: [
      {
        name: '层序遍历 BFS 取每层最右节点',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '按层遍历二叉树，每层最后一个出队的节点即为该层从右侧看到的节点。',
        code: `from collections import deque

def rightSideView(root):
    if not root:
        return []
    res = []
    q = deque([root])
    while q:
        size = len(q)
        for i in range(size):
            node = q.popleft()
            if i == size - 1:
                res.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
    return res`,
      },
      {
        name: '右优先 DFS（根 → 右 → 左）',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '优先访问右子树，首次抵达某一深度 `depth == len(res)` 时，当前节点必为该层最右节点。代码精简，平衡树下空间仅 `O(log n)`。',
        code: `def rightSideView(root):
    res = []

    def dfs(node, depth):
        if not node:
            return
        if depth == len(res):
            res.append(node.val)
        dfs(node.right, depth + 1)
        dfs(node.left, depth + 1)

    dfs(root, 0)
    return res`,
      },
    ],
  },

  200: {
    approaches: [
      {
        name: 'DFS 泛洪淹没',
        time: 'O(m · n)',
        space: 'O(m · n)（最坏递归栈）',
        optimal: true,
        summary: '遍历网格，每遇到 `"1"` 岛屿数加 1，并立即 DFS 将相连陆地全部原地置为 `"0"` 避免重复计数。',
        code: `def numIslands(grid):
    m, n = len(grid), len(grid[0])

    def dfs(r, c):
        if r < 0 or r >= m or c < 0 or c >= n or grid[r][c] != '1':
            return
        grid[r][c] = '0'
        dfs(r + 1, c)
        dfs(r - 1, c)
        dfs(r, c + 1)
        dfs(r, c - 1)

    ans = 0
    for i in range(m):
        for j in range(n):
            if grid[i][j] == '1':
                ans += 1
                dfs(i, j)
    return ans`,
      },
      {
        name: 'BFS 队列扩散（防超深递归）',
        time: 'O(m · n)',
        space: 'O(min(m, n))（队列峰值）',
        optimal: false,
        summary: '遇到 `"1"` 后在入队前即标记为 `"0"`，按层向四邻域扩展，队列峰值空间最多为网格较短边量级。',
        code: `from collections import deque

def numIslands(grid):
    m, n = len(grid), len(grid[0])
    ans = 0
    for i in range(m):
        for j in range(n):
            if grid[i][j] == '1':
                ans += 1
                grid[i][j] = '0'
                q = deque([(i, j)])
                while q:
                    r, c = q.popleft()
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = r + dr, c + dc
                        if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == '1':
                            grid[nr][nc] = '0'
                            q.append((nr, nc))
    return ans`,
      },
    ],
  },

  206: {
    approaches: [
      {
        name: '三指针原地迭代反转',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '维护 `prev` 和 `cur`，每步暂存 `nxt = cur.next`，将 `cur.next` 指回 `prev` 再双双前移，常数空间最优。',
        code: `def reverseList(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev`,
      },
      {
        name: '递归反转',
        time: 'O(n)',
        space: 'O(n)（递归栈）',
        optimal: false,
        summary: '假设 `head.next` 之后已反转完成，只需令 `head.next.next = head` 并断开 `head.next = None`。',
        code: `def reverseList(head):
    if not head or not head.next:
        return head
    new_head = reverseList(head.next)
    head.next.next = head
    head.next = None
    return new_head`,
      },
    ],
  },

  207: {
    approaches: [
      {
        name: 'Kahn 算法（入度表 + BFS 拓扑排序）',
        time: 'O(V + E)',
        space: 'O(V + E)',
        optimal: true,
        summary: '统计每门课入度并将入度为 0 的课程入队；不断弹出课程并减少后继课程入度，若最终弹出总数等于 `numCourses` 则无环可修完。',
        code: `from collections import deque

def canFinish(numCourses, prerequisites):
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    for a, b in prerequisites:
        adj[b].append(a)
        indeg[a] += 1
    q = deque([i for i in range(numCourses) if indeg[i] == 0])
    taken = 0
    while q:
        u = q.popleft()
        taken += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return taken == numCourses`,
      },
      {
        name: '三色标记 DFS 判环',
        time: 'O(V + E)',
        space: 'O(V + E)',
        optimal: false,
        summary: '用 `0=未访问, 1=当前递归栈中, 2=已完成` 三种状态深搜：若访问到状态 `1` 的节点说明存在有向环。',
        code: `def canFinish(numCourses, prerequisites):
    adj = [[] for _ in range(numCourses)]
    for a, b in prerequisites:
        adj[b].append(a)
    state = [0] * numCourses

    def has_cycle(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and has_cycle(v)):
                return True
        state[u] = 2
        return False

    return not any(state[i] == 0 and has_cycle(i) for i in range(numCourses))`,
      },
    ],
  },

  208: {
    approaches: [
      {
        name: '字典子节点 Trie（推荐）',
        time: 'O(L)（每次操作，L 为词长）',
        space: 'O(总字符数)',
        optimal: true,
        summary: '每个节点用字典 `children` 按需存储字符分支，稀疏字符集下极省内存，且易于支持任意 Unicode 字符。',
        code: `class Trie:
    def __init__(self):
        self.children = {}
        self.is_end = False

    def insert(self, word):
        node = self
        for ch in word:
            if ch not in node.children:
                node.children[ch] = Trie()
            node = node.children[ch]
        node.is_end = True

    def _find(self, prefix):
        node = self
        for ch in prefix:
            if ch not in node.children:
                return None
            node = node.children[ch]
        return node

    def search(self, word):
        node = self._find(word)
        return node is not None and node.is_end

    def startsWith(self, prefix):
        return self._find(prefix) is not None`,
      },
      {
        name: '定长 26 槽数组 Trie',
        time: 'O(L)',
        space: 'O(26 · 节点数)',
        optimal: false,
        summary: '针对纯小写英文字母使用长度为 26 的列表直接按 `ord(ch) - 97` 寻址，无哈希冲突，稠密前缀下访问速度稳定。',
        code: `class Trie:
    def __init__(self):
        self.children = [None] * 26
        self.is_end = False

    def insert(self, word):
        node = self
        for ch in word:
            idx = ord(ch) - 97
            if node.children[idx] is None:
                node.children[idx] = Trie()
            node = node.children[idx]
        node.is_end = True

    def _find(self, prefix):
        node = self
        for ch in prefix:
            node = node.children[ord(ch) - 97]
            if node is None:
                return None
        return node

    def search(self, word):
        node = self._find(word)
        return node is not None and node.is_end

    def startsWith(self, prefix):
        return self._find(prefix) is not None`,
      },
    ],
  },

  215: {
    requirement: '题目要求：时间复杂度 O(n)',
    approaches: [
      {
        name: '大小为 k 的最小堆',
        time: 'O(n log k)',
        space: 'O(k)',
        optimal: false,
        meetsRequirement: false,
        summary: '维护容量为 `k` 的小顶堆，堆顶始终是当前第 `k` 大元素。适合流式数据与 `k << n` 场景，但渐近时间为 `O(n log k)`。',
        code: `import heapq

def findKthLargest(nums, k):
    heap = nums[:k]
    heapq.heapify(heap)
    for i in range(k, len(nums)):
        x = nums[i]
        if x > heap[0]:
            heapq.heapreplace(heap, x)
    return heap[0]`,
      },
      {
        name: '随机化三路快速选择（Quickselect）',
        time: 'O(n)（期望）',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '目标是升序下标 `n - k`。每轮把当前区间原地分成小于、等于、大于基准值的三段。若目标在相等段就返回，否则缩小搜索区间。随机选择基准时，期望时间为 `O(n)`，最坏为 `O(n²)`。',
        code: `import random

def findKthLargest(nums, k):
    target = len(nums) - k
    left, right = 0, len(nums) - 1
    while left <= right:
        pivot = nums[random.randint(left, right)]
        lt, i, gt = left, left, right
        while i <= gt:
            if nums[i] < pivot:
                nums[lt], nums[i] = nums[i], nums[lt]
                lt += 1
                i += 1
            elif nums[i] > pivot:
                nums[i], nums[gt] = nums[gt], nums[i]
                gt -= 1  # 换来的数尚未检查
            else:
                i += 1
        if target < lt:
            right = lt - 1
        elif target > gt:
            left = gt + 1
        else:
            return pivot`,
      },
    ],
  },

  226: {
    approaches: [
      {
        name: '递归 DFS 翻转',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '交换当前节点的左右孩子引用，并递归翻转左右子树，写法最简洁。',
        code: `def invertTree(root):
    if not root:
        return None
    root.left, root.right = invertTree(root.right), invertTree(root.left)
    return root`,
      },
      {
        name: '队列 BFS 迭代翻转',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '用队列逐个弹出节点并交换其左右子节点，适合深度极大的树以避免递归栈溢出。',
        code: `from collections import deque

def invertTree(root):
    if not root:
        return None
    q = deque([root])
    while q:
        node = q.popleft()
        node.left, node.right = node.right, node.left
        if node.left:
            q.append(node.left)
        if node.right:
            q.append(node.right)
    return root`,
      },
    ],
  },

  230: {
    approaches: [
      {
        name: '迭代中序遍历（到第 k 个即停）',
        time: 'O(h + k)',
        space: 'O(h)',
        optimal: true,
        summary: 'BST 的中序遍历是有序序列；用显式栈中序遍历，每弹出一个节点就将 `k` 减 1，减到 0 立刻返回，无需遍历整棵树。',
        code: `def kthSmallest(root, k):
    stack = []
    cur = root
    while cur or stack:
        while cur:
            stack.append(cur)
            cur = cur.left
        cur = stack.pop()
        k -= 1
        if k == 0:
            return cur.val
        cur = cur.right
    return -1`,
      },
      {
        name: '递归中序遍历提前终止',
        time: 'O(h + k)',
        space: 'O(h)（递归栈）',
        optimal: false,
        summary: '递归中序计数并在找到第 `k` 个节点后立即短路返回，写法直观。',
        code: `def kthSmallest(root, k):
    ans = None

    def dfs(node):
        nonlocal k, ans
        if not node or ans is not None:
            return
        dfs(node.left)
        k -= 1
        if k == 0:
            ans = node.val
            return
        dfs(node.right)

    dfs(root)
    return ans`,
      },
    ],
  },

  234: {
    requirement: '进阶要求：时间复杂度 O(n)，空间复杂度 O(1)',
    approaches: [
      {
        name: '转数组 + 双指针比对',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '先收集所有节点值到列表，再判断 `vals == vals[::-1]`。不改动原链表，但占用 `O(n)` 空间。',
        code: `def isPalindrome(head):
    vals = []
    cur = head
    while cur:
        vals.append(cur.val)
        cur = cur.next
    return vals == vals[::-1]`,
      },
      {
        name: '快慢指针找中点 + 反转后半段（O(1) 空间）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '快慢指针找到中点，原地反转后半段链表并与前半段逐位比较，比较结束后再将后半段反转还原以保持输入结构完好。',
        code: `def isPalindrome(head):
    if not head or not head.next:
        return True
    slow = fast = head
    while fast.next and fast.next.next:
        slow = slow.next
        fast = fast.next.next

    def reverse(node):
        prev, cur = None, node
        while cur:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        return prev

    second = reverse(slow.next)
    p1, p2 = head, second
    ok = True
    while p2:
        if p1.val != p2.val:
            ok = False
            break
        p1 = p1.next
        p2 = p2.next
    slow.next = reverse(second)
    return ok`,
      },
    ],
  },

  236: {
    approaches: [
      {
        name: '后序递归分治',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '若当前节点为空或等于 `p`、`q` 直接返回；否则递归搜左右子树：两侧均非空说明 `p, q` 分居两侧、当前节点即 LCA，否则返回非空那一侧。',
        code: `def lowestCommonAncestor(root, p, q):
    if not root or root is p or root is q:
        return root
    left = lowestCommonAncestor(root.left, p, q)
    right = lowestCommonAncestor(root.right, p, q)
    if left and right:
        return root
    return left or right`,
      },
      {
        name: '哈希表记录父指针 + 祖先集合',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '遍历记录每个节点的父节点，先沿 `p` 向上把所有祖先加入集合，再沿 `q` 向上找到第一个出现在集合中的节点。',
        code: `def lowestCommonAncestor(root, p, q):
    parent = {root: None}
    stack = [root]
    while p not in parent or q not in parent:
        node = stack.pop()
        if node.left:
            parent[node.left] = node
            stack.append(node.left)
        if node.right:
            parent[node.right] = node
            stack.append(node.right)
    ancestors = set()
    cur = p
    while cur:
        ancestors.add(cur)
        cur = parent[cur]
    cur = q
    while cur not in ancestors:
        cur = parent[cur]
    return cur`,
      },
    ],
  },
};
