// LeetCode Hot100 多解法 Python 题解 · 第 5 批（#238 ~ #1143，共 20 题）

export default {
  238: {
    requirement: '题目要求：O(n) 时间且不使用除法；进阶：O(1) 额外空间（输出数组不计）',
    approaches: [
      {
        name: '左右前缀积数组',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '分别预处理左侧乘积 `L[i]` 与右侧乘积 `R[i]`，位置 `i` 的答案即 `L[i] * R[i]`。思路清晰，但需要两个额外数组。',
        code: `def productExceptSelf(nums):
    n = len(nums)
    L = [1] * n
    R = [1] * n
    for i in range(1, n):
        L[i] = L[i - 1] * nums[i - 1]
    for i in range(n - 2, -1, -1):
        R[i] = R[i + 1] * nums[i + 1]
    return [L[i] * R[i] for i in range(n)]`,
      },
      {
        name: '输出数组复用 + 动态后缀积（O(1) 额外空间）',
        time: 'O(n)',
        space: 'O(1)（不计输出数组）',
        optimal: true,
        meetsRequirement: true,
        summary: '第一遍直接用 `ans[i]` 存左侧乘积；第二遍倒序用单个变量 `suffix` 动态累乘右侧乘积并乘入 `ans[i]`，满足全部进阶要求。',
        code: `def productExceptSelf(nums):
    n = len(nums)
    ans = [1] * n
    for i in range(1, n):
        ans[i] = ans[i - 1] * nums[i - 1]
    suffix = 1
    for i in range(n - 1, -1, -1):
        ans[i] *= suffix
        suffix *= nums[i]
    return ans`,
      },
    ],
  },

  239: {
    requirement: '最优目标：单调队列实现时间复杂度 O(n)',
    approaches: [
      {
        name: '最大堆 + 延迟删除',
        time: 'O(n log n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '用大顶堆（存 `(-val, idx)`）维护窗口元素，读取最大值前先弹出所有已滑出窗口左边界的过期堆顶。实现直观，但时间带对数因子。',
        code: `import heapq

def maxSlidingWindow(nums, k):
    heap = []
    res = []
    for i, x in enumerate(nums):
        heapq.heappush(heap, (-x, i))
        if i >= k - 1:
            while heap[0][1] <= i - k:
                heapq.heappop(heap)
            res.append(-heap[0][0])
    return res`,
      },
      {
        name: '单调递减双端队列',
        time: 'O(n)',
        space: 'O(k)',
        optimal: true,
        meetsRequirement: true,
        summary: '双端队列保存下标且对应值严格递减：新元素入队前弹出队尾所有更小元素，队首越界即出队，队首始终是当前窗口最大值，每个元素最多进出队各一次。',
        code: `from collections import deque

def maxSlidingWindow(nums, k):
    dq = deque()
    res = []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res`,
      },
    ],
  },

  240: {
    requirement: '最优目标：Z 字形查找，时间复杂度 O(m + n)、空间复杂度 O(1)',
    approaches: [
      {
        name: '逐行二分查找',
        time: 'O(m log n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '利用每行有序的性质，对可能包含目标值的行执行二分查找。当列数远大于行数时表现也很好。',
        code: `import bisect

def searchMatrix(matrix, target):
    for row in matrix:
        if row[0] > target:
            break
        if row[-1] < target:
            continue
        idx = bisect.bisect_left(row, target)
        if idx < len(row) and row[idx] == target:
            return True
    return False`,
      },
      {
        name: '右上角 Z 字形排除（类二叉搜索树）',
        time: 'O(m + n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '从右上角 `(0, n - 1)` 出发：比 `target` 大则整列可排除（左移），比 `target` 小则整行可排除（下移），最多走 `m + n` 步。',
        code: `def searchMatrix(matrix, target):
    m, n = len(matrix), len(matrix[0])
    r, c = 0, n - 1
    while r < m and c >= 0:
        val = matrix[r][c]
        if val == target:
            return True
        if val > target:
            c -= 1
        else:
            r += 1
    return False`,
      },
    ],
  },

  279: {
    approaches: [
      {
        name: '完全背包动态规划',
        time: 'O(n · √n)',
        space: 'O(n)',
        optimal: false,
        summary: '`dp[i]` 表示组成 `i` 的最少完全平方数个数，枚举所有 `j * j <= i` 转移 `dp[i] = min(dp[i], dp[i - j * j] + 1)`。通用模板。',
        code: `def numSquares(n):
    dp = [float('inf')] * (n + 1)
    dp[0] = 0
    for i in range(1, n + 1):
        j = 1
        while j * j <= i:
            dp[i] = min(dp[i], dp[i - j * j] + 1)
            j += 1
    return dp[n]`,
      },
      {
        name: 'BFS 最短路径（按层减平方数）',
        time: 'O(n · √n)（实际层数 ≤ 4，速度很快）',
        space: 'O(n)',
        optimal: false,
        summary: '从 `n` 出发每步减去一个完全平方数，首次到达 `0` 的层数即最少个数；由四平方和定理保证最多展开 4 层。',
        code: `def numSquares(n):
    squares = [i * i for i in range(1, int(n ** 0.5) + 1)]
    level = {n}
    steps = 0
    while level:
        steps += 1
        nxt = set()
        for cur in level:
            for sq in squares:
                if cur == sq:
                    return steps
                if cur < sq:
                    break
                nxt.add(cur - sq)
        level = nxt
    return steps`,
      },
      {
        name: '拉格朗日四平方和定理（数学最优）',
        time: 'O(√n)',
        space: 'O(1)',
        optimal: true,
        summary: '任何正整数最多表示为 4 个平方数之和：先判本身是否为平方数（返回 1），再判是否满足 `4^k(8m+7)`（返回 4），再枚举是否可拆为两平方数之和（返回 2），其余返回 3。',
        code: `import math

def numSquares(n):
    def is_sq(x):
        r = math.isqrt(x)
        return r * r == x

    if is_sq(n):
        return 1
    m = n
    while m % 4 == 0:
        m //= 4
    if m % 8 == 7:
        return 4
    for i in range(1, math.isqrt(n) + 1):
        if is_sq(n - i * i):
            return 2
    return 3`,
      },
    ],
  },

  283: {
    requirement: '题目要求：原地操作，不复制数组（O(1) 空间）',
    approaches: [
      {
        name: '快慢指针覆写 + 末尾补零',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: true,
        summary: '快指针把所有非零元素按顺序覆写到慢指针位置，最后把 `slow` 之后的位置全部填 0。',
        code: `def moveZeroes(nums):
    slow = 0
    for x in nums:
        if x != 0:
            nums[slow] = x
            slow += 1
    for i in range(slow, len(nums)):
        nums[i] = 0`,
      },
      {
        name: '一次遍历双指针交换（非零少时写入最少）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '快指针遇到非零元素时直接与 `nums[slow]` 交换（仅在 `fast != slow` 时交换），一趟完成且零多时操作次数极少。',
        code: `def moveZeroes(nums):
    slow = 0
    for fast in range(len(nums)):
        if nums[fast] != 0:
            if fast != slow:
                nums[slow], nums[fast] = nums[fast], nums[slow]
            slow += 1`,
      },
    ],
  },

  287: {
    requirement: '题目要求：不修改原数组，且只使用常量级 O(1) 额外空间',
    approaches: [
      {
        name: '值域二分查找（抽屉原理）',
        time: 'O(n log n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: true,
        summary: '在值域 `[1, n]` 上二分中点 `mid`，统计 `<= mid` 的元素个数：若超过 `mid` 说明重复数必在左半值域 `[lo, mid]`。不改数组且 `O(1)` 空间。',
        code: `def findDuplicate(nums):
    lo, hi = 1, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        cnt = sum(x <= mid for x in nums)
        if cnt > mid:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      },
      {
        name: 'Floyd 判圈法（数组视作静态链表）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '将 `i -> nums[i]` 视作链表指针，因存在重复值必形成入度为 2 的环入口。用快慢指针先相遇、再同步寻入口，达到时间 `O(n)` 且空间 `O(1)` 最优。',
        code: `def findDuplicate(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = 0
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow`,
      },
    ],
  },

  295: {
    requirement: '最优目标：addNum O(log n)，findMedian O(1)',
    approaches: [
      {
        name: '有序列表二分插入（insort）',
        time: 'addNum O(n) / findMedian O(1)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '用 `bisect.insort` 维持列表有序，`findMedian` 直接取中位数。写法最简单，但数组插入移动耗时 `O(n)`。',
        code: `import bisect

class MedianFinder:
    def __init__(self):
        self.arr = []

    def addNum(self, num):
        bisect.insort(self.arr, num)

    def findMedian(self):
        n = len(self.arr)
        mid = n // 2
        if n % 2 == 1:
            return float(self.arr[mid])
        return (self.arr[mid - 1] + self.arr[mid]) / 2.0`,
      },
      {
        name: '对顶双堆（大顶堆 + 小顶堆）',
        time: 'addNum O(log n) / findMedian O(1)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '`small` 用存相反数模拟大顶堆保存较小一半，`large` 用小顶堆保存较大一半，始终保持两堆大小相等或 `large` 多 1 个，中位数 `O(1)` 可得。',
        code: `import heapq

class MedianFinder:
    def __init__(self):
        self.small = []  # 大顶堆（存相反数）
        self.large = []  # 小顶堆

    def addNum(self, num):
        if len(self.small) == len(self.large):
            heapq.heappush(self.small, -num)
            heapq.heappush(self.large, -heapq.heappop(self.small))
        else:
            heapq.heappush(self.large, num)
            heapq.heappush(self.small, -heapq.heappop(self.large))

    def findMedian(self):
        if len(self.small) == len(self.large):
            return (self.large[0] - self.small[0]) / 2.0
        return float(self.large[0])`,
      },
    ],
  },

  300: {
    requirement: '进阶要求：时间复杂度优化至 O(n log n)',
    approaches: [
      {
        name: '动态规划',
        time: 'O(n²)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '`dp[i]` 表示以 `nums[i]` 结尾的最长递增子序列长度，枚举所有 `j < i` 且 `nums[j] < nums[i]` 转移。思路直观，但不满足进阶要求。',
        code: `def lengthOfLIS(nums):
    n = len(nums)
    dp = [1] * n
    for i in range(n):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)`,
      },
      {
        name: '贪心 + 二分查找（维护最小尾值数组）',
        time: 'O(n log n)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '维护递增数组 `tails`，其中 `tails[k]` 是长度为 `k + 1` 的递增子序列的最小末尾值；对每个 `x` 用 `bisect_left` 替换首个 `>= x` 的位置或追加到末尾。',
        code: `import bisect

def lengthOfLIS(nums):
    tails = []
    for x in nums:
        idx = bisect.bisect_left(tails, x)
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)`,
      },
    ],
  },

  322: {
    approaches: [
      {
        name: '完全背包动态规划（自底向上）',
        time: 'O(amount · len(coins))',
        space: 'O(amount)',
        optimal: true,
        summary: '`dp[a]` 表示凑出金额 `a` 的最少硬币数；外层枚举硬币、内层正序更新 `dp[a] = min(dp[a], dp[a - c] + 1)`，常数小且无递归开销。',
        code: `def coinChange(coins, amount):
    inf = amount + 1
    dp = [inf] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for a in range(c, amount + 1):
            if dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1
    return dp[amount] if dp[amount] != inf else -1`,
      },
      {
        name: 'BFS 按层求最少硬币数',
        time: 'O(amount · len(coins))',
        space: 'O(amount)',
        optimal: false,
        summary: '把每个剩余金额视为图节点，每层减去一枚硬币，首次抵达 `0` 的层数即最少硬币数；当硬币面额大、答案步数少时可提前结束。',
        code: `from collections import deque

def coinChange(coins, amount):
    if amount == 0:
        return 0
    q = deque([(amount, 0)])
    visited = {amount}
    while q:
        rem, step = q.popleft()
        for c in coins:
            nxt = rem - c
            if nxt == 0:
                return step + 1
            if nxt > 0 and nxt not in visited:
                visited.add(nxt)
                q.append((nxt, step + 1))
    return -1`,
      },
    ],
  },

  347: {
    requirement: '进阶要求：时间复杂度必须优于 O(n log n)',
    approaches: [
      {
        name: '哈希计数 + 容量 k 小顶堆',
        time: 'O(n log k)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: true,
        summary: '先用 `Counter` 统计频次，再用大小为 `k` 的小顶堆筛选前 `k` 大频次，当 `k < n` 时时间复杂度 `O(n log k)` 优于整体排序。',
        code: `from collections import Counter
import heapq

def topKFrequent(nums, k):
    cnt = Counter(nums)
    return heapq.nlargest(k, cnt.keys(), key=cnt.get)`,
      },
      {
        name: '哈希计数 + 桶排序（严格线性）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '频次范围必在 `[1, n]` 内，以频次为桶下标存放对应数字，最后从高频桶向低频桶收集前 `k` 个元素，严格 `O(n)` 最优。',
        code: `from collections import Counter

def topKFrequent(nums, k):
    cnt = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, freq in cnt.items():
        buckets[freq].append(num)
    res = []
    for freq in range(len(buckets) - 1, 0, -1):
        for num in buckets[freq]:
            res.append(num)
            if len(res) == k:
                return res
    return res`,
      },
    ],
  },

  394: {
    approaches: [
      {
        name: '辅助栈迭代解码',
        time: 'O(输出长度)',
        space: 'O(输出长度)',
        optimal: true,
        summary: '遇 `[` 将当前 `(已拼字符串, 重复次数)` 入栈并重置；遇 `]` 弹栈并按 `prev + cur * k` 拼接。处理任意层嵌套均安全无爆栈风险。',
        code: `def decodeString(s):
    stack = []
    cur = []
    num = 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == '[':
            stack.append((''.join(cur), num))
            cur = []
            num = 0
        elif ch == ']':
            prev, k = stack.pop()
            cur = [prev + ''.join(cur) * k]
        else:
            cur.append(ch)
    return ''.join(cur)`,
      },
      {
        name: '递归下降解析',
        time: 'O(输出长度)',
        space: 'O(输出长度 + 嵌套深度)',
        optimal: false,
        summary: '用全局游标 `idx` 顺序扫描，每遇到 `[` 递归解码括号内子串，遇到 `]` 返回当前层结果，结构贴合语法树。',
        code: `def decodeString(s):
    idx = 0
    n = len(s)

    def parse():
        nonlocal idx
        res = []
        num = 0
        while idx < n:
            ch = s[idx]
            idx += 1
            if ch.isdigit():
                num = num * 10 + int(ch)
            elif ch == '[':
                res.append(parse() * num)
                num = 0
            elif ch == ']':
                break
            else:
                res.append(ch)
        return ''.join(res)

    return parse()`,
      },
    ],
  },

  416: {
    approaches: [
      {
        name: '0-1 背包一维动态规划',
        time: 'O(n · target)',
        space: 'O(target)',
        optimal: false,
        summary: '总和为奇数直接返回 `False`；否则转化为容量 `target = total // 2` 的 0-1 背包可行性问题，内层必须倒序遍历避免重复选用同一元素。',
        code: `def canPartition(nums):
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    if max(nums) > target:
        return False
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):
            if dp[s - x]:
                dp[s] = True
        if dp[target]:
            return True
    return dp[target]`,
      },
      {
        name: '位运算 Bitset 状态压缩（Python 极速）',
        time: 'O(n · target / w)',
        space: 'O(target / w)',
        optimal: true,
        summary: '利用 Python 任意精度整数充当位集：`bits` 的第 `k` 位为 1 表示能凑出和 `k`，每读入一个数 `x` 只需一次 `bits |= bits << x`，实测比布尔数组快一个量级。',
        code: `def canPartition(nums):
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    bits = 1
    mask = (1 << (target + 1)) - 1
    for x in nums:
        bits = (bits | (bits << x)) & mask
        if (bits >> target) & 1:
            return True
    return False`,
      },
    ],
  },

  437: {
    approaches: [
      {
        name: '双重 DFS（枚举每个节点作起点）',
        time: 'O(n²)',
        space: 'O(h)（递归栈）',
        optimal: false,
        summary: '外层遍历树中每个节点作为路径起点，内层向下深搜统计和为 `targetSum` 的路径数。思路最直接，但链状树下退化为 `O(n²)`。',
        code: `def pathSum(root, targetSum):
    def count_from(node, remain):
        if not node:
            return 0
        hit = 1 if node.val == remain else 0
        return hit + count_from(node.left, remain - node.val) + count_from(node.right, remain - node.val)

    if not root:
        return 0
    return (
        count_from(root, targetSum)
        + pathSum(root.left, targetSum)
        + pathSum(root.right, targetSum)
    )`,
      },
      {
        name: '树上前缀和 + 哈希表回溯',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        summary: '维护从根到当前节点路径上的前缀和频次表 `prefix`：当前和为 `cur` 时，累加 `prefix[cur - targetSum]`；离开子树时回溯减 1 避免跨分支串扰。',
        code: `from collections import defaultdict

def pathSum(root, targetSum):
    prefix = defaultdict(int)
    prefix[0] = 1

    def dfs(node, cur):
        if not node:
            return 0
        cur += node.val
        res = prefix[cur - targetSum]
        prefix[cur] += 1
        res += dfs(node.left, cur) + dfs(node.right, cur)
        prefix[cur] -= 1
        return res

    return dfs(root, 0)`,
      },
    ],
  },

  438: {
    approaches: [
      {
        name: '定长滑动窗口 + 26 字母数组比较',
        time: 'O(n · 26) = O(n)',
        space: 'O(26) = O(1)',
        optimal: false,
        summary: '维护长度为 `len(p)` 的窗口频次数组，每滑动一步增减两端字符计数并与目标频次数组直接比较。代码清晰不易出错。',
        code: `def findAnagrams(s, p):
    m, n = len(s), len(p)
    if m < n:
        return []
    p_cnt = [0] * 26
    w_cnt = [0] * 26
    for ch in p:
        p_cnt[ord(ch) - 97] += 1
    res = []
    for i, ch in enumerate(s):
        w_cnt[ord(ch) - 97] += 1
        if i >= n:
            w_cnt[ord(s[i - n]) - 97] -= 1
        if w_cnt == p_cnt:
            res.append(i - n + 1)
    return res`,
      },
      {
        name: '滑动窗口 + 差异计数 differ（O(1) 判定）',
        time: 'O(n + |Σ|)',
        space: 'O(|Σ|)',
        optimal: true,
        summary: '用单数组 `diff` 记录窗口与 `p` 的频次差，并用变量 `differ` 统计非零槽位数；每步只维护出入两个字符，无需每次比较 26 长度数组。',
        code: `def findAnagrams(s, p):
    m, n = len(s), len(p)
    if m < n:
        return []
    diff = [0] * 26
    for i in range(n):
        diff[ord(s[i]) - 97] += 1
        diff[ord(p[i]) - 97] -= 1
    differ = sum(c != 0 for c in diff)
    res = [0] if differ == 0 else []
    for i in range(n, m):
        in_idx = ord(s[i]) - 97
        if diff[in_idx] == 0:
            differ += 1
        diff[in_idx] += 1
        if diff[in_idx] == 0:
            differ -= 1

        out_idx = ord(s[i - n]) - 97
        if diff[out_idx] == 0:
            differ += 1
        diff[out_idx] -= 1
        if diff[out_idx] == 0:
            differ -= 1

        if differ == 0:
            res.append(i - n + 1)
    return res`,
      },
    ],
  },

  543: {
    approaches: [
      {
        name: '后序 DFS 同步更新直径',
        time: 'O(n)',
        space: 'O(h)（递归栈）',
        optimal: true,
        summary: '任意路径必有唯一最高节点：在自底向上计算子树高度的同时，用 `left_h + right_h` 更新全局最大直径（边数）。',
        code: `def diameterOfBinaryTree(root):
    ans = 0

    def height(node):
        nonlocal ans
        if not node:
            return 0
        lh = height(node.left)
        rh = height(node.right)
        ans = max(ans, lh + rh)
        return 1 + max(lh, rh)

    height(root)
    return ans`,
      },
      {
        name: '迭代后序遍历计算高度',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '通过显式栈获得后序序列，自底向上用字典记录每个节点高度并更新直径，避免极端深度树栈溢出。',
        code: `def diameterOfBinaryTree(root):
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
    h = {None: 0}
    ans = 0
    for node in reversed(order):
        lh, rh = h[node.left], h[node.right]
        ans = max(ans, lh + rh)
        h[node] = 1 + max(lh, rh)
    return ans`,
      },
    ],
  },

  560: {
    requirement: '最优目标：前缀和 + 哈希表，时间复杂度 O(n)',
    approaches: [
      {
        name: '双重循环枚举子数组',
        time: 'O(n²)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '固定起点 `i` 向右累加子数组和，等于 `k` 则计数加 1。因数组含负数不能用滑动窗口，暴力在大数据下会超时。',
        code: `def subarraySum(nums, k):
    n = len(nums)
    ans = 0
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += nums[j]
            if total == k:
                ans += 1
    return ans`,
      },
      {
        name: '前缀和 + 哈希表一次遍历',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '子数组和等于 `k` 等价于 `prefix[j] - prefix[i] == k`；用字典记录历史前缀和出现次数（初始化 `{0: 1}`），边累加边查 `prefix - k`。',
        code: `from collections import defaultdict

def subarraySum(nums, k):
    cnt = defaultdict(int)
    cnt[0] = 1
    prefix = 0
    ans = 0
    for x in nums:
        prefix += x
        ans += cnt[prefix - k]
        cnt[prefix] += 1
    return ans`,
      },
    ],
  },

  739: {
    requirement: '最优目标：单调栈一次遍历，时间复杂度 O(n)',
    approaches: [
      {
        name: '单调递减栈（存待匹配下标）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '栈中存放尚未遇到更高温度的日期下标（对应温度单调不增）；遇到更高温度时循环弹栈并结算天数差 `i - idx`。',
        code: `def dailyTemperatures(temperatures):
    n = len(temperatures)
    ans = [0] * n
    stack = []
    for i, t in enumerate(temperatures):
        while stack and temperatures[stack[-1]] < t:
            prev = stack.pop()
            ans[prev] = i - prev
        stack.append(i)
    return ans`,
      },
      {
        name: '倒序利用已算结果跳跃（O(1) 额外空间）',
        time: 'O(n)',
        space: 'O(1)（不计输出）',
        optimal: false,
        meetsRequirement: true,
        summary: '从右向左遍历，若右侧 `j` 温度不够高则直接借助 `ans[j]` 跳到下一个更高温度处，省去显式栈空间。',
        code: `def dailyTemperatures(temperatures):
    n = len(temperatures)
    ans = [0] * n
    hottest = 0
    for i in range(n - 1, -1, -1):
        t = temperatures[i]
        if t >= hottest:
            hottest = t
            continue
        days = 1
        while temperatures[i + days] <= t:
            days += ans[i + days]
        ans[i] = days
    return ans`,
      },
    ],
  },

  763: {
    approaches: [
      {
        name: '贪心（记录最远末位置 + 实时截断）',
        time: 'O(n)',
        space: 'O(|Σ|) = O(1)',
        optimal: true,
        summary: '先记录每个字母最后一次出现的下标 `last[ch]`；再扫描字符串维护当前片段必须延伸到的最右边界 `end`，当 `i == end` 时即可切出一段。',
        code: `def partitionLabels(s):
    last = {ch: i for i, ch in enumerate(s)}
    res = []
    start = end = 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            res.append(end - start + 1)
            start = i + 1
    return res`,
      },
      {
        name: '区间合并视角',
        time: 'O(n)',
        space: 'O(|Σ|) = O(1)',
        optimal: false,
        summary: '将每个出现过的字符映射为区间 `[首次出现, 末次出现]`，因按首次出现顺序自然有序，直接线性合并重叠区间即得每段长度。',
        code: `def partitionLabels(s):
    bounds = {}
    for i, ch in enumerate(s):
        if ch not in bounds:
            bounds[ch] = [i, i]
        else:
            bounds[ch][1] = i
    merged = []
    for l, r in bounds.values():
        if not merged or l > merged[-1][1]:
            merged.append([l, r])
        else:
            merged[-1][1] = max(merged[-1][1], r)
    return [r - l + 1 for l, r in merged]`,
      },
    ],
  },

  994: {
    approaches: [
      {
        name: '多源 BFS 按层扩散',
        time: 'O(m · n)',
        space: 'O(m · n)',
        optimal: true,
        summary: '把所有初始腐烂橘子同时入队作为第 0 层，同步统计新鲜橘子数 `fresh`；每推进一层耗时加 1，最后若 `fresh == 0` 返回耗时，否则返回 `-1`。',
        code: `from collections import deque

def orangesRotting(grid):
    m, n = len(grid), len(grid[0])
    q = deque()
    fresh = 0
    for i in range(m):
        for j in range(n):
            if grid[i][j] == 2:
                q.append((i, j))
            elif grid[i][j] == 1:
                fresh += 1
    minutes = 0
    while q and fresh > 0:
        minutes += 1
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                    grid[nr][nc] = 2
                    fresh -= 1
                    q.append((nr, nc))
    return minutes if fresh == 0 else -1`,
      },
      {
        name: '原位轮次标记模拟（不使用队列）',
        time: 'O((m · n)²)',
        space: 'O(1)',
        optimal: false,
        summary: '用时间戳 `2, 3, 4...` 原地标记每分钟新腐烂的橘子，直到某一轮不再产生新腐烂。空间 `O(1)`，适合小网格对比理解。',
        code: `def orangesRotting(grid):
    m, n = len(grid), len(grid[0])
    ts = 2
    while True:
        changed = False
        for i in range(m):
            for j in range(n):
                if grid[i][j] == ts:
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = i + dr, j + dc
                        if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                            grid[nr][nc] = ts + 1
                            changed = True
        if not changed:
            break
        ts += 1
    for row in grid:
        if 1 in row:
            return -1
    return ts - 2`,
      },
    ],
  },

  1143: {
    approaches: [
      {
        name: '二维动态规划',
        time: 'O(m · n)',
        space: 'O(m · n)',
        optimal: false,
        summary: '`dp[i][j]` 表示 `text1[:i]` 与 `text2[:j]` 的最长公共子序列长度：末字符相等则 `dp[i-1][j-1] + 1`，否则取 `max(dp[i-1][j], dp[i][j-1])`。',
        code: `def longestCommonSubsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
      },
      {
        name: '一维滚动数组动态规划（空间优化）',
        time: 'O(m · n)',
        space: 'O(min(m, n))',
        optimal: true,
        summary: '始终令较短字符串为列维度，用变量 `prev_diag` 暂存左上角 `dp[i-1][j-1]`，将空间压缩至 `O(min(m, n))`。',
        code: `def longestCommonSubsequence(text1, text2):
    if len(text1) < len(text2):
        text1, text2 = text2, text1
    m, n = len(text1), len(text2)
    dp = [0] * (n + 1)
    for i in range(1, m + 1):
        prev_diag = 0
        for j in range(1, n + 1):
            temp = dp[j]
            if text1[i - 1] == text2[j - 1]:
                dp[j] = prev_diag + 1
            else:
                dp[j] = max(dp[j], dp[j - 1])
            prev_diag = temp
    return dp[n]`,
      },
    ],
  },
};
