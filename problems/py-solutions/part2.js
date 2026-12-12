// LeetCode Hot100 多解法 Python 题解 · 第 2 批（#39 ~ #76，共 20 题）

export default {
  39: {
    approaches: [
      {
        name: '回溯（枚举可选下标）',
        time: 'O(n log n + T + S)',
        space: 'O(n + target / min(candidates))',
        optimal: false,
        summary: '先排序，保证每个组合内部升序。选中第 `i` 个数后仍从 `i` 继续，可以重复选择但不会换个顺序重复生成。本方法在剩余目标变为负数后才回退。T 是尝试选择的总次数，S 是输出的元素总数。',
        code: `def combinationSum(candidates, target):
    candidates.sort()
    res, path = [], []

    def dfs(start, remain):
        if remain == 0:
            res.append(path[:])
            return
        if remain < 0:
            return
        for i in range(start, len(candidates)):
            path.append(candidates[i])
            dfs(i, remain - candidates[i])
            path.pop()

    dfs(0, target)
    return res`,
      },
      {
        name: '排序 + 回溯提前剪枝',
        time: 'O(n log n + T + S)',
        space: 'O(n + target / min(candidates))',
        optimal: true,
        summary: '候选数已经升序排列。一旦 `candidates[i] > remain`，后面的数也都太大，当前循环可以直接结束。T 是尝试选择的总次数，提前停止可以减少 T。S 是输出的元素总数。',
        code: `def combinationSum(candidates, target):
    candidates.sort()
    res, path = [], []

    def dfs(start, remain):
        if remain == 0:
            res.append(path[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > remain:
                break
            path.append(candidates[i])
            dfs(i, remain - candidates[i])
            path.pop()

    dfs(0, target)
    return res`,
      },
    ],
  },

  41: {
    requirement: '题目要求：时间复杂度 O(n)，且只使用常数级额外空间 O(1)',
    approaches: [
      {
        name: '哈希集合查找',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '将所有正数放入集合，从 `1` 到 `n + 1` 依次检查首个未出现的正整数。时间线性，但使用了 `O(n)` 额外空间。',
        code: `def firstMissingPositive(nums):
    seen = set(nums)
    ans = 1
    while ans in seen:
        ans += 1
    return ans`,
      },
      {
        name: '原地哈希（置换归位）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '答案必在 `[1, n + 1]` 之间。把每个满足 `1 <= x <= n` 的数交换到下标 `x - 1` 处，再扫描找出首个 `nums[i] != i + 1` 的位置。每个元素最多归位一次。',
        code: `def firstMissingPositive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            j = nums[i] - 1
            nums[i], nums[j] = nums[j], nums[i]
    for i, x in enumerate(nums):
        if x != i + 1:
            return i + 1
    return n + 1`,
      },
    ],
  },

  42: {
    requirement: '最优目标：时间复杂度 O(n)，空间复杂度 O(1) 双指针',
    approaches: [
      {
        name: '前后缀最大值（动态规划）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '预处理每个位置左侧最高柱 `left_max[i]` 与右侧最高柱 `right_max[i]`，位置 `i` 的接水量为 `min(left_max[i], right_max[i]) - height[i]`。',
        code: `def trap(height):
    n = len(height)
    if n < 3:
        return 0
    left_max = [0] * n
    right_max = [0] * n
    left_max[0] = height[0]
    for i in range(1, n):
        left_max[i] = max(left_max[i - 1], height[i])
    right_max[-1] = height[-1]
    for i in range(n - 2, -1, -1):
        right_max[i] = max(right_max[i + 1], height[i])
    return sum(min(left_max[i], right_max[i]) - height[i] for i in range(n))`,
      },
      {
        name: '单调递减栈（按行结算）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        meetsRequirement: false,
        summary: '维护柱高单调递减的下标栈；遇到更高柱子时弹出凹槽底部 `mid`，与新栈顶及当前柱子围成一个横向水层累加面积。',
        code: `def trap(height):
    stack = []
    ans = 0
    for i, h in enumerate(height):
        while stack and h > height[stack[-1]]:
            mid = stack.pop()
            if not stack:
                break
            width = i - stack[-1] - 1
            bounded = min(h, height[stack[-1]]) - height[mid]
            ans += width * bounded
        stack.append(i)
    return ans`,
      },
      {
        name: '相向双指针（常数空间最优）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '维护 `left_max` 与 `right_max`：当 `left_max < right_max` 时，左指针处的水位由较小的 `left_max` 唯一决定，直接结算并右移；反之结算右指针。',
        code: `def trap(height):
    l, r = 0, len(height) - 1
    left_max = right_max = 0
    ans = 0
    while l < r:
        left_max = max(left_max, height[l])
        right_max = max(right_max, height[r])
        if left_max < right_max:
            ans += left_max - height[l]
            l += 1
        else:
            ans += right_max - height[r]
            r -= 1
    return ans`,
      },
    ],
  },

  45: {
    approaches: [
      {
        name: '动态规划',
        time: 'O(n²)',
        space: 'O(n)',
        optimal: false,
        summary: '`dp[i]` 表示到达下标 `i` 的最少跳跃次数，遍历所有能一步跳到 `i` 的前驱 `j` 取最小值。思路清晰但在 `n = 10^4` 时较慢。',
        code: `def jump(nums):
    n = len(nums)
    dp = [float('inf')] * n
    dp[0] = 0
    for i in range(n):
        for j in range(1, nums[i] + 1):
            if i + j < n:
                dp[i + j] = min(dp[i + j], dp[i] + 1)
    return dp[-1]`,
      },
      {
        name: '贪心（按层维护最远边界）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '把每一次跳跃能覆盖的区间视为 BFS 的一层：在当前层边界 `end` 内扫描并更新下一层最远可达位置 `farthest`，到达 `end` 时步数加 1。',
        code: `def jump(nums):
    steps = 0
    end = 0
    farthest = 0
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == end:
            steps += 1
            end = farthest
    return steps`,
      },
    ],
  },

  46: {
    approaches: [
      {
        name: '回溯 + used 标记数组',
        time: 'O(n · n!)',
        space: 'O(n)',
        optimal: true,
        summary: '用布尔数组 `used` 记录已选元素，每层枚举所有未使用元素加入 `path` 并递归，回溯时撤销标记。逻辑最清晰，易于扩展到含重复元素的全排列。',
        code: `def permute(nums):
    n = len(nums)
    res, path = [], []
    used = [False] * n

    def dfs():
        if len(path) == n:
            res.append(path[:])
            return
        for i in range(n):
            if not used[i]:
                used[i] = True
                path.append(nums[i])
                dfs()
                path.pop()
                used[i] = False

    dfs()
    return res`,
      },
      {
        name: '原地交换回溯',
        time: 'O(n · n!)',
        space: 'O(n)（仅递归栈）',
        optimal: false,
        summary: '用下标 `first` 划分已固定前缀与待选后缀，依次将后缀元素交换到 `first` 位置并递归，省去 `used` 数组与 `path` 列表。',
        code: `def permute(nums):
    n = len(nums)
    res = []

    def dfs(first):
        if first == n:
            res.append(nums[:])
            return
        for i in range(first, n):
            nums[first], nums[i] = nums[i], nums[first]
            dfs(first + 1)
            nums[first], nums[i] = nums[i], nums[first]

    dfs(0)
    return res`,
      },
    ],
  },

  48: {
    requirement: '题目要求：原地旋转图像，空间复杂度 O(1)',
    approaches: [
      {
        name: '先转置再左右翻转',
        time: 'O(n²)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '顺时针旋转 90° 等价于「沿主对角线转置 + 每行左右反转」。代码最简洁且几乎不会写错坐标映射。',
        code: `def rotate(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()`,
      },
      {
        name: '按圈四元原地轮换',
        time: 'O(n²)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: true,
        summary: '只遍历左上角四分之一区域，每次将四个对称位置的元素一次性顺时针轮换到位，每个元素仅被移动一次。',
        code: `def rotate(matrix):
    n = len(matrix)
    for i in range(n // 2):
        for j in range((n + 1) // 2):
            (
                matrix[i][j],
                matrix[j][n - 1 - i],
                matrix[n - 1 - i][n - 1 - j],
                matrix[n - 1 - j][i],
            ) = (
                matrix[n - 1 - j][i],
                matrix[i][j],
                matrix[j][n - 1 - i],
                matrix[n - 1 - i][n - 1 - j],
            )`,
      },
    ],
  },

  49: {
    approaches: [
      {
        name: '排序字符串作为哈希键',
        time: 'O(n · k log k)',
        space: 'O(n · k)',
        optimal: true,
        summary: '互为字母异位词的字符串排序后完全相同，用 `"".join(sorted(s))` 作为字典键分组。Python 内置 Timsort 在短字符串上极快，是工程首选。',
        code: `from collections import defaultdict

def groupAnagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        groups[''.join(sorted(s))].append(s)
    return list(groups.values())`,
      },
      {
        name: '26 字母频次元组作为哈希键',
        time: 'O(n · (k + 26))',
        space: 'O(n · (k + 26))',
        optimal: false,
        summary: '统计每个字符串中 26 个小写字母的出现次数，以长度为 26 的元组为键分组，当单个字符串很长（`k` 大）时渐近时间更优。',
        code: `from collections import defaultdict

def groupAnagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        cnt = [0] * 26
        for ch in s:
            cnt[ord(ch) - ord('a')] += 1
        groups[tuple(cnt)].append(s)
    return list(groups.values())`,
      },
    ],
  },

  51: {
    approaches: [
      {
        name: '回溯 + 集合标记列与对角线',
        time: 'O(n!)',
        space: 'O(n)',
        optimal: true,
        summary: '按行放置皇后，用三个集合 `cols`、`diag1 (r - c)`、`diag2 (r + c)` 在 `O(1)` 时间内判断冲突，清晰高效。',
        code: `def solveNQueens(n):
    res = []
    cols, d1, d2 = set(), set(), set()
    queens = [-1] * n

    def dfs(r):
        if r == n:
            res.append(['.' * c + 'Q' + '.' * (n - 1 - c) for c in queens])
            return
        for c in range(n):
            if c in cols or (r - c) in d1 or (r + c) in d2:
                continue
            queens[r] = c
            cols.add(c)
            d1.add(r - c)
            d2.add(r + c)
            dfs(r + 1)
            cols.remove(c)
            d1.remove(r - c)
            d2.remove(r + c)

    dfs(0)
    return res`,
      },
      {
        name: '位运算加速回溯',
        time: 'O(n!)',
        space: 'O(n)',
        optimal: false,
        summary: '用三个整数位掩码表示已被占用的列与两条斜线，用 `avail & -avail` 每次直接取出最低位的合法列，常数时间更小。',
        code: `def solveNQueens(n):
    res = []
    queens = [-1] * n
    full = (1 << n) - 1

    def dfs(r, col, d1, d2):
        if r == n:
            res.append(['.' * c + 'Q' + '.' * (n - 1 - c) for c in queens])
            return
        avail = full & ~(col | d1 | d2)
        while avail:
            bit = avail & -avail
            avail &= avail - 1
            queens[r] = bit.bit_length() - 1
            dfs(r + 1, col | bit, (d1 | bit) << 1, (d2 | bit) >> 1)

    dfs(0, 0, 0, 0)
    return res`,
      },
    ],
  },

  53: {
    requirement: '进阶要求：O(n) 时间 O(1) 空间（Kadane），并掌握 O(n) 分治思想',
    approaches: [
      {
        name: 'Kadane 动态规划（空间压缩）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '维护以当前元素结尾的最大子数组和 `cur = max(x, cur + x)`，全局取最大值。思路最简、时间线性且常数空间。',
        code: `def maxSubArray(nums):
    cur = ans = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        ans = max(ans, cur)
    return ans`,
      },
      {
        name: '前缀和 + 历史最小前缀和',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: true,
        summary: '任意子数组和等于 `prefix[j] - prefix[i]`；遍历时维护当前前缀和与之前最小前缀和，差值最大值即答案。',
        code: `def maxSubArray(nums):
    prefix = 0
    min_prefix = 0
    ans = float('-inf')
    for x in nums:
        prefix += x
        ans = max(ans, prefix - min_prefix)
        min_prefix = min(min_prefix, prefix)
    return ans`,
      },
      {
        name: '分治法（线段树区间合并思想）',
        time: 'O(n)',
        space: 'O(log n)（递归栈）',
        optimal: false,
        meetsRequirement: true,
        summary: '对每个区间维护四元组 `(区间总和, 最大前缀和, 最大后缀和, 最大子段和)`，合并左右区间只需 `O(1)`，可扩展至动态区间查询。',
        code: `def maxSubArray(nums):
    def solve(l, r):
        if l == r:
            v = nums[l]
            return v, v, v, v
        mid = (l + r) // 2
        lsum, lpre, lsuf, lbest = solve(l, mid)
        rsum, rpre, rsuf, rbest = solve(mid + 1, r)
        total = lsum + rsum
        pre = max(lpre, lsum + rpre)
        suf = max(rsuf, rsum + lsuf)
        best = max(lbest, rbest, lsuf + rpre)
        return total, pre, suf, best

    return solve(0, len(nums) - 1)[3]`,
      },
    ],
  },

  54: {
    approaches: [
      {
        name: '四边界收缩模拟',
        time: 'O(m · n)',
        space: 'O(1)（不计输出）',
        optimal: true,
        summary: '维护上下左右四个边界 `top, bottom, left, right`，按右→下→左→上顺序遍历每条边并立即收缩边界，越界即停，无需额外访问数组。',
        code: `def spiralOrder(matrix):
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    res = []
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            res.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            res.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                res.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                res.append(matrix[r][left])
            left += 1
    return res`,
      },
      {
        name: '方向数组 + 访问矩阵',
        time: 'O(m · n)',
        space: 'O(m · n)',
        optimal: false,
        summary: '按顺时针方向向量前进，遇到越界或已访问格子就右转 90°。适合不规则边界模拟，但需要额外 `visited` 矩阵。',
        code: `def spiralOrder(matrix):
    m, n = len(matrix), len(matrix[0])
    visited = [[False] * n for _ in range(m)]
    dirs = [(0, 1), (1, 0), (0, -1), (-1, 0)]
    r = c = d = 0
    res = []
    for _ in range(m * n):
        res.append(matrix[r][c])
        visited[r][c] = True
        nr, nc = r + dirs[d][0], c + dirs[d][1]
        if not (0 <= nr < m and 0 <= nc < n and not visited[nr][nc]):
            d = (d + 1) % 4
            nr, nc = r + dirs[d][0], c + dirs[d][1]
        r, c = nr, nc
    return res`,
      },
    ],
  },

  55: {
    approaches: [
      {
        name: '贪心维护最远可达下标',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '顺序遍历数组并更新最远可达位置 `farthest`；若当前下标 `i > farthest` 说明断层不可达，若 `farthest >= n - 1` 可提前返回 `True`。',
        code: `def canJump(nums):
    farthest = 0
    last = len(nums) - 1
    for i, step in enumerate(nums):
        if i > farthest:
            return False
        farthest = max(farthest, i + step)
        if farthest >= last:
            return True
    return True`,
      },
      {
        name: '倒序贪心收缩目标点',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        summary: '从终点 `target = n - 1` 倒推，只要 `i + nums[i] >= target` 就把目标点左移到 `i`，最终判断 `target == 0`。',
        code: `def canJump(nums):
    target = len(nums) - 1
    for i in range(len(nums) - 2, -1, -1):
        if i + nums[i] >= target:
            target = i
    return target == 0`,
      },
    ],
  },

  56: {
    approaches: [
      {
        name: '按左端点排序 + 线性合并',
        time: 'O(n log n)',
        space: 'O(log n)（排序栈，不计输出）',
        optimal: true,
        summary: '按区间起点升序排列后依次扫描：若当前区间起点 `<=` 结果末尾区间终点则合并（更新右端点取最大值），否则直接追加新区间。',
        code: `def merge(intervals):
    intervals.sort(key=lambda x: x[0])
    res = []
    for start, end in intervals:
        if not res or start > res[-1][1]:
            res.append([start, end])
        else:
            res[-1][1] = max(res[-1][1], end)
    return res`,
      },
      {
        name: '扫描线（事件点计数）',
        time: 'O(n log n)',
        space: 'O(n)',
        optimal: false,
        summary: '把每个区间的起点记为 `+1`（优先于同点终点）、终点记为 `-1`，排序后累加活跃区间数：从 0 变正为合并起点，归 0 为合并终点。',
        code: `def merge(intervals):
    events = []
    for s, e in intervals:
        events.append((s, 0))
        events.append((e, 1))
    events.sort()
    res = []
    active = 0
    cur_start = 0
    for pos, kind in events:
        if kind == 0:
            if active == 0:
                cur_start = pos
            active += 1
        else:
            active -= 1
            if active == 0:
                res.append([cur_start, pos])
    return res`,
      },
    ],
  },

  62: {
    approaches: [
      {
        name: '一维滚动数组动态规划',
        time: 'O(m · n)',
        space: 'O(n)',
        optimal: false,
        summary: '每格路径数等于上方与左方之和，压缩为一维数组 `dp[j] += dp[j - 1]`，通用性强，易适配障碍物变体。',
        code: `def uniquePaths(m, n):
    dp = [1] * n
    for _ in range(1, m):
        for j in range(1, n):
            dp[j] += dp[j - 1]
    return dp[-1]`,
      },
      {
        name: '组合数学公式 C(m+n-2, m-1)',
        time: 'O(min(m, n))',
        space: 'O(1)',
        optimal: true,
        summary: '共需走 `m + n - 2` 步，其中向下 `m - 1` 步、向右 `n - 1` 步，直接计算组合数即可达到线性时间与常数空间。',
        code: `import math

def uniquePaths(m, n):
    return math.comb(m + n - 2, min(m, n) - 1)`,
      },
    ],
  },

  64: {
    approaches: [
      {
        name: '二维动态规划',
        time: 'O(m · n)',
        space: 'O(m · n)',
        optimal: false,
        summary: '`dp[i][j] = grid[i][j] + min(dp[i-1][j], dp[i][j-1])`，边界第一行与第一列只能单向累加。不修改原矩阵，状态直观。',
        code: `def minPathSum(grid):
    m, n = len(grid), len(grid[0])
    dp = [[0] * n for _ in range(m)]
    dp[0][0] = grid[0][0]
    for i in range(1, m):
        dp[i][0] = dp[i - 1][0] + grid[i][0]
    for j in range(1, n):
        dp[0][j] = dp[0][j - 1] + grid[0][j]
    for i in range(1, m):
        for j in range(1, n):
            dp[i][j] = min(dp[i - 1][j], dp[i][j - 1]) + grid[i][j]
    return dp[-1][-1]`,
      },
      {
        name: '一维滚动数组动态规划',
        time: 'O(m · n)',
        space: 'O(n)',
        optimal: true,
        summary: '按行更新一维数组 `dp[j]`，新值只依赖上一行同列 `dp[j]` 和同行左格 `dp[j - 1]`，不破坏原数组且空间压缩至 `O(n)`。',
        code: `def minPathSum(grid):
    m, n = len(grid), len(grid[0])
    dp = [float('inf')] * n
    dp[0] = 0
    for i in range(m):
        dp[0] += grid[i][0]
        for j in range(1, n):
            dp[j] = min(dp[j], dp[j - 1]) + grid[i][j]
    return dp[-1]`,
      },
    ],
  },

  70: {
    approaches: [
      {
        name: '动态规划（滚动变量）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '状态转移 `f(n) = f(n - 1) + f(n - 2)`，只保留前两项滚动推进，面试最实用、代码最简洁。',
        code: `def climbStairs(n):
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b`,
      },
      {
        name: '矩阵快速幂（对数进阶）',
        time: 'O(log n)',
        space: 'O(1)',
        optimal: false,
        summary: '将斐波那契递推写成 2×2 矩阵乘法，利用二分快速幂在 `O(log n)` 时间内算出结果，适合 `n` 极大的场景。',
        code: `def climbStairs(n):
    def mul(a, b):
        return [
            [a[0][0] * b[0][0] + a[0][1] * b[1][0], a[0][0] * b[0][1] + a[0][1] * b[1][1]],
            [a[1][0] * b[0][0] + a[1][1] * b[1][0], a[1][0] * b[0][1] + a[1][1] * b[1][1]],
        ]

    res = [[1, 0], [0, 1]]
    base = [[1, 1], [1, 0]]
    k = n
    while k:
        if k & 1:
            res = mul(res, base)
        base = mul(base, base)
        k >>= 1
    return res[0][0]`,
      },
    ],
  },

  72: {
    approaches: [
      {
        name: '二维动态规划',
        time: 'O(m · n)',
        space: 'O(m · n)',
        optimal: false,
        summary: '`dp[i][j]` 表示 `word1[:i]` 变为 `word2[:j]` 的最少操作数：字符相同直接继承 `dp[i-1][j-1]`，否则取插入、删除、替换三者最小加 1。',
        code: `def minDistance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
      },
      {
        name: '一维滚动数组动态规划',
        time: 'O(m · n)',
        space: 'O(min(m, n))',
        optimal: true,
        summary: '始终让较短串作为列维度，用变量 `prev_diag` 缓存左上角 `dp[i-1][j-1]`，将空间压缩至 `O(min(m, n))`。',
        code: `def minDistance(word1, word2):
    if len(word1) < len(word2):
        word1, word2 = word2, word1
    m, n = len(word1), len(word2)
    dp = list(range(n + 1))
    for i in range(1, m + 1):
        prev_diag = dp[0]
        dp[0] = i
        for j in range(1, n + 1):
            temp = dp[j]
            if word1[i - 1] == word2[j - 1]:
                dp[j] = prev_diag
            else:
                dp[j] = 1 + min(dp[j], dp[j - 1], prev_diag)
            prev_diag = temp
    return dp[n]`,
      },
    ],
  },

  73: {
    requirement: '进阶要求：原地修改，只使用常数级额外空间 O(1)',
    approaches: [
      {
        name: '行列标记集合',
        time: 'O(m · n)',
        space: 'O(m + n)',
        optimal: false,
        meetsRequirement: false,
        summary: '第一遍记录所有含 0 的行号与列号，第二遍将对应行或列统一置零。写法简单，但需要 `O(m + n)` 额外空间。',
        code: `def setZeroes(matrix):
    m, n = len(matrix), len(matrix[0])
    rows, cols = set(), set()
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                rows.add(i)
                cols.add(j)
    for i in range(m):
        for j in range(n):
            if i in rows or j in cols:
                matrix[i][j] = 0`,
      },
      {
        name: '首行首列作标记（常数空间）',
        time: 'O(m · n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '先用两个布尔变量记录第一行与第一列原本是否含 0，再用矩阵首行与首列充当标记数组，最后根据布尔变量处理首行首列。',
        code: `def setZeroes(matrix):
    m, n = len(matrix), len(matrix[0])
    row0 = any(matrix[0][j] == 0 for j in range(n))
    col0 = any(matrix[i][0] == 0 for i in range(m))
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][j] == 0:
                matrix[i][0] = 0
                matrix[0][j] = 0
    for i in range(1, m):
        for j in range(1, n):
            if matrix[i][0] == 0 or matrix[0][j] == 0:
                matrix[i][j] = 0
    if row0:
        for j in range(n):
            matrix[0][j] = 0
    if col0:
        for i in range(m):
            matrix[i][0] = 0`,
      },
    ],
  },

  74: {
    requirement: '题目要求：时间复杂度 O(log(m · n))',
    approaches: [
      {
        name: '右上角 Z 字形排除',
        time: 'O(m + n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '从右上角出发，大于目标左移、小于目标下移，单趟线性排除行列，但未达到对数复杂度要求。',
        code: `def searchMatrix(matrix, target):
    m, n = len(matrix), len(matrix[0])
    r, c = 0, n - 1
    while r < m and c >= 0:
        if matrix[r][c] == target:
            return True
        if matrix[r][c] > target:
            c -= 1
        else:
            r += 1
    return False`,
      },
      {
        name: '一次全局二分查找（坐标映射）',
        time: 'O(log(m · n))',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '矩阵按行展开整体严格有序，在 `[0, m * n - 1]` 上做一次二分，用 `divmod(mid, n)` 映射回二维坐标即可。',
        code: `def searchMatrix(matrix, target):
    m, n = len(matrix), len(matrix[0])
    lo, hi = 0, m * n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        val = matrix[mid // n][mid % n]
        if val == target:
            return True
        if val < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,
      },
    ],
  },

  75: {
    requirement: '进阶要求：一趟扫描 + 常数空间 O(1) 原地排序',
    approaches: [
      {
        name: '两次遍历计数覆写',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '第一遍统计 `0, 1, 2` 各自数量，第二遍按顺序覆写回数组。实现极简单，但需要两趟扫描。',
        code: `def sortColors(nums):
    cnt = [0, 0, 0]
    for x in nums:
        cnt[x] += 1
    idx = 0
    for color in range(3):
        for _ in range(cnt[color]):
            nums[idx] = color
            idx += 1`,
      },
      {
        name: '荷兰国旗三指针一趟扫描',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '维护三段不变量：`[0, p0)` 全为 0、`[p0, i)` 全为 1、`(p2, n-1]` 全为 2。遇到 0 与 `p0` 交换并双指针前进，遇到 2 与 `p2` 交换且 `i` 原地重检。',
        code: `def sortColors(nums):
    p0, i, p2 = 0, 0, len(nums) - 1
    while i <= p2:
        if nums[i] == 0:
            nums[p0], nums[i] = nums[i], nums[p0]
            p0 += 1
            i += 1
        elif nums[i] == 2:
            nums[i], nums[p2] = nums[p2], nums[i]
            p2 -= 1
        else:
            i += 1`,
      },
    ],
  },

  76: {
    requirement: '进阶要求：时间复杂度 O(m + n)',
    approaches: [
      {
        name: '滑动窗口 + Counter 计数覆盖',
        time: 'O(m + n)',
        space: 'O(|Σ|)',
        optimal: true,
        meetsRequirement: true,
        summary: '维护 `need` 频次表与还需匹配的字符种类数 `missing`：右指针扩张直到 `missing == 0`，随后左指针尽可能收缩并更新最短窗口。',
        code: `from collections import Counter

def minWindow(s, t):
    if not s or not t or len(s) < len(t):
        return ''
    need = Counter(t)
    missing = len(need)
    left = 0
    best_l, best_len = 0, float('inf')
    for right, ch in enumerate(s):
        if ch in need:
            need[ch] -= 1
            if need[ch] == 0:
                missing -= 1
        while missing == 0:
            if right - left + 1 < best_len:
                best_l, best_len = left, right - left + 1
            out = s[left]
            if out in need:
                if need[out] == 0:
                    missing += 1
                need[out] += 1
            left += 1
    return '' if best_len == float('inf') else s[best_l:best_l + best_len]`,
      },
      {
        name: '过滤无关字符后的滑动窗口',
        time: 'O(m + n)',
        space: 'O(m + |Σ|)',
        optimal: false,
        meetsRequirement: true,
        summary: '当 `s` 中大量字符不在 `t` 中时，先提取出 `[(idx, ch)]` 有效序列再跑滑动窗口，可显著降低稀疏匹配场景的迭代次数。',
        code: `from collections import Counter

def minWindow(s, t):
    if not s or not t:
        return ''
    need = Counter(t)
    filtered = [(i, ch) for i, ch in enumerate(s) if ch in need]
    missing = len(need)
    left = 0
    best_l, best_len = 0, float('inf')
    for right, (r_idx, ch) in enumerate(filtered):
        need[ch] -= 1
        if need[ch] == 0:
            missing -= 1
        while missing == 0:
            l_idx, out = filtered[left]
            if r_idx - l_idx + 1 < best_len:
                best_l, best_len = l_idx, r_idx - l_idx + 1
            if need[out] == 0:
                missing += 1
            need[out] += 1
            left += 1
    return '' if best_len == float('inf') else s[best_l:best_l + best_len]`,
      },
    ],
  },
};
