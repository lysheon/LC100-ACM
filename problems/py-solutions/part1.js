// LeetCode Hot100 多解法 Python 题解 · 第 1 批（#1 ~ #35，共 20 题）

export default {
  1: {
    requirement: '进阶要求：时间复杂度优于 O(n²)',
    approaches: [
      {
        name: '暴力枚举',
        time: 'O(n²)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '双层循环枚举所有下标对 `(i, j)`，检查两数之和是否等于 `target`。思路直观、无需额外空间，但数据规模大时较慢。',
        code: `def twoSum(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`,
      },
      {
        name: '哈希表一次遍历',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        meetsRequirement: true,
        summary: '遍历时用字典记录已访问元素的下标，先查补数 `target - x` 再写入当前元素，将查找降至均摊 `O(1)`，避免同一元素被使用两次。',
        code: `def twoSum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`,
      },
    ],
  },

  2: {
    approaches: [
      {
        name: '迭代模拟竖式加法',
        time: 'O(max(m, n))',
        space: 'O(1)（不计返回链表）',
        optimal: true,
        summary: '用哑节点统一头节点处理，同步遍历两条链表并维护进位 `carry`，直到两条链表均走完且进位为 0。',
        code: `def addTwoNumbers(l1, l2):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node()
    cur = dummy
    carry = 0
    while l1 or l2 or carry:
        total = (l1.val if l1 else 0) + (l2.val if l2 else 0) + carry
        carry, val = divmod(total, 10)
        cur.next = Node(val)
        cur = cur.next
        if l1:
            l1 = l1.next
        if l2:
            l2 = l2.next
    return dummy.next`,
      },
      {
        name: '递归逐位相加',
        time: 'O(max(m, n))',
        space: 'O(max(m, n))（递归栈）',
        optimal: false,
        summary: '将当前节点与进位作为递归参数，每次构建当前位节点并递归生成 `next`。代码简洁，但需要额外的递归栈空间。',
        code: `def addTwoNumbers(l1, l2):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def dfs(a, b, carry):
        if not a and not b and carry == 0:
            return None
        total = (a.val if a else 0) + (b.val if b else 0) + carry
        node = Node(total % 10)
        node.next = dfs(a.next if a else None, b.next if b else None, total // 10)
        return node

    return dfs(l1, l2, 0)`,
      },
    ],
  },

  3: {
    approaches: [
      {
        name: '滑动窗口 + 集合逐步收缩',
        time: 'O(n)',
        space: 'O(min(n, |Σ|))',
        optimal: false,
        summary: '右指针不断扩张，若遇到重复字符则左指针逐格右移并从集合中移除字符，直到窗口内无重复。每个字符最多进出窗口各一次。',
        code: `def lengthOfLongestSubstring(s):
    window = set()
    left = 0
    ans = 0
    for right, ch in enumerate(s):
        while ch in window:
            window.remove(s[left])
            left += 1
        window.add(ch)
        ans = max(ans, right - left + 1)
    return ans`,
      },
      {
        name: '滑动窗口 + 哈希表直接跳跃',
        time: 'O(n)',
        space: 'O(min(n, |Σ|))',
        optimal: true,
        summary: '用字典记录每个字符最近一次出现的下标，遇到重复字符时左边界直接跳到 `last[ch] + 1`（且不回退），减少内层循环次数。',
        code: `def lengthOfLongestSubstring(s):
    last = {}
    left = 0
    ans = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        ans = max(ans, right - left + 1)
    return ans`,
      },
    ],
  },

  4: {
    requirement: '题目要求：时间复杂度 O(log(m + n))',
    approaches: [
      {
        name: '双指针归并查找',
        time: 'O(m + n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '按归并排序的合并过程用双指针前进到第 `(m + n) // 2` 步即可得到中位数，无需构造完整合并数组，但不满足对数时间要求。',
        code: `def findMedianSortedArrays(nums1, nums2):
    m, n = len(nums1), len(nums2)
    total = m + n
    i = j = 0
    prev = curr = 0
    for _ in range(total // 2 + 1):
        prev = curr
        if i < m and (j >= n or nums1[i] <= nums2[j]):
            curr = nums1[i]
            i += 1
        else:
            curr = nums2[j]
            j += 1
    return (prev + curr) / 2.0 if total % 2 == 0 else float(curr)`,
      },
      {
        name: '较短数组上二分划分点',
        time: 'O(log(min(m, n)))',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '在较短数组上二分切分位置 `i`，使左半部分共有 `(m + n + 1) // 2` 个元素，并满足 `left1 <= right2` 且 `left2 <= right1`。满足严格对数时间要求。',
        code: `def findMedianSortedArrays(nums1, nums2):
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    m, n = len(nums1), len(nums2)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        l1 = nums1[i - 1] if i > 0 else float('-inf')
        r1 = nums1[i] if i < m else float('inf')
        l2 = nums2[j - 1] if j > 0 else float('-inf')
        r2 = nums2[j] if j < n else float('inf')
        if l1 <= r2 and l2 <= r1:
            if (m + n) % 2 == 1:
                return float(max(l1, l2))
            return (max(l1, l2) + min(r1, r2)) / 2.0
        if l1 > r2:
            hi = i - 1
        else:
            lo = i + 1
    return 0.0`,
      },
    ],
  },

  5: {
    approaches: [
      {
        name: '中心扩展法',
        time: 'O(n²)',
        space: 'O(1)',
        optimal: true,
        summary: '枚举每个字符（奇数长度）和每对相邻间隙（偶数长度）作为回文中心向两侧扩展，面试中最推荐：空间 `O(1)` 且常数极小。',
        code: `def longestPalindrome(s):
    n = len(s)
    start, best = 0, 1

    def expand(l, r):
        nonlocal start, best
        while l >= 0 and r < n and s[l] == s[r]:
            l -= 1
            r += 1
        length = r - l - 1
        if length > best:
            start, best = l + 1, length

    for i in range(n):
        expand(i, i)
        expand(i, i + 1)
    return s[start:start + best]`,
      },
      {
        name: '区间动态规划',
        time: 'O(n²)',
        space: 'O(n²)',
        optimal: false,
        summary: '设 `dp[i][j]` 表示 `s[i..j]` 是否回文：当 `s[i] == s[j]` 且长度 `<= 3` 或 `dp[i+1][j-1]` 为真时成立。易于迁移到回文计数类问题。',
        code: `def longestPalindrome(s):
    n = len(s)
    if n < 2:
        return s
    dp = [[False] * n for _ in range(n)]
    start, best = 0, 1
    for i in range(n - 1, -1, -1):
        for j in range(i, n):
            if s[i] == s[j] and (j - i <= 2 or dp[i + 1][j - 1]):
                dp[i][j] = True
                if j - i + 1 > best:
                    start, best = i, j - i + 1
    return s[start:start + best]`,
      },
      {
        name: 'Manacher 算法（线性进阶）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '插入分隔符统一奇偶回文，维护当前最右回文边界及其中心，利用对称性复用已知回文半径，将时间压至严格线性 `O(n)`。',
        code: `def longestPalindrome(s):
    t = '^#' + '#'.join(s) + '#$'
    p = [0] * len(t)
    center = right = 0
    for i in range(1, len(t) - 1):
        if i < right:
            p[i] = min(right - i, p[2 * center - i])
        while t[i + p[i] + 1] == t[i - p[i] - 1]:
            p[i] += 1
        if i + p[i] > right:
            center, right = i, i + p[i]
    max_len = max(p)
    idx = p.index(max_len)
    start = (idx - max_len) // 2
    return s[start:start + max_len]`,
      },
    ],
  },

  11: {
    approaches: [
      {
        name: '暴力枚举两根柱子',
        time: 'O(n²)',
        space: 'O(1)',
        optimal: false,
        summary: '枚举所有左右端点 `(i, j)` 并计算 `min(height[i], height[j]) * (j - i)`，数据量达到 10^5 时会超时。',
        code: `def maxArea(height):
    n = len(height)
    ans = 0
    for i in range(n):
        for j in range(i + 1, n):
            ans = max(ans, min(height[i], height[j]) * (j - i))
    return ans`,
      },
      {
        name: '相向双指针（贪心收缩短板）',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '左右指针从两端向中间靠拢，每次只移动较短的一侧：因为宽度必然减小，移动长板不可能得到更大面积，只有移动短板才可能遇到更高的柱子。',
        code: `def maxArea(height):
    l, r = 0, len(height) - 1
    ans = 0
    while l < r:
        if height[l] < height[r]:
            ans = max(ans, height[l] * (r - l))
            l += 1
        else:
            ans = max(ans, height[r] * (r - l))
            r -= 1
    return ans`,
      },
    ],
  },

  15: {
    approaches: [
      {
        name: '排序 + 哈希表（固定两数查第三数）',
        time: 'O(n²)',
        space: 'O(n)',
        optimal: false,
        summary: '排序后固定 `nums[i]`，在内层用集合做两数之和查找并借助集合去重。思路直接，但需要额外哈希空间与去重开销。',
        code: `def threeSum(nums):
    nums.sort()
    n = len(nums)
    res = set()
    for i in range(n - 2):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        seen = set()
        for j in range(i + 1, n):
            need = -nums[i] - nums[j]
            if need in seen:
                res.add((nums[i], need, nums[j]))
            seen.add(nums[j])
    return [list(t) for t in res]`,
      },
      {
        name: '排序 + 相向双指针（原地去重）',
        time: 'O(n²)',
        space: 'O(log n)（排序栈）',
        optimal: true,
        summary: '排序后枚举第一个数 `nums[i]`，对右侧区间用双指针寻找和为 `-nums[i]` 的组合；利用有序性跳过相邻重复值并剪枝（`nums[i] > 0` 提前结束）。',
        code: `def threeSum(nums):
    nums.sort()
    n = len(nums)
    res = []
    for i in range(n - 2):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        l, r = i + 1, n - 1
        while l < r:
            s = nums[i] + nums[l] + nums[r]
            if s < 0:
                l += 1
            elif s > 0:
                r -= 1
            else:
                res.append([nums[i], nums[l], nums[r]])
                l += 1
                r -= 1
                while l < r and nums[l] == nums[l - 1]:
                    l += 1
                while l < r and nums[r] == nums[r + 1]:
                    r -= 1
    return res`,
      },
    ],
  },

  17: {
    approaches: [
      {
        name: '回溯（DFS 路径构建）',
        time: 'O(n · 4ⁿ)',
        space: 'O(n)（递归栈与路径）',
        optimal: true,
        summary: '按数字下标逐层递归，枚举当前按键对应的每个字母并回溯撤销，空间仅需 `O(n)` 递归深度，是组合生成类问题的标准模板。',
        code: `def letterCombinations(digits):
    if not digits:
        return []
    mp = {
        '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
        '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
    }
    res, path = [], []

    def dfs(i):
        if i == len(digits):
            res.append(''.join(path))
            return
        for ch in mp[digits[i]]:
            path.append(ch)
            dfs(i + 1)
            path.pop()

    dfs(0)
    return res`,
      },
      {
        name: '迭代广度扩展（队列 / 列表推导）',
        time: 'O(n · 4ⁿ)',
        space: 'O(n · 4ⁿ)',
        optimal: false,
        summary: '从 `[""]` 出发，每读入一个数字就将已有前缀与当前按键字母做笛卡尔积拼接。写法极其简洁，但会暂存中间层所有字符串。',
        code: `def letterCombinations(digits):
    if not digits:
        return []
    mp = {
        '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
        '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
    }
    res = ['']
    for d in digits:
        res = [prefix + ch for prefix in res for ch in mp[d]]
    return res`,
      },
    ],
  },

  19: {
    requirement: '进阶要求：一趟扫描完成，空间复杂度 O(1)',
    approaches: [
      {
        name: '两次遍历（先求长度）',
        time: 'O(L)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '先遍历统计链表总长度 `L`，再从哑节点出发走 `L - n` 步定位到目标前驱节点并删除。思路简单，但需要两趟扫描。',
        code: `def removeNthFromEnd(head, n):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    length = 0
    cur = head
    while cur:
        length += 1
        cur = cur.next
    prev = dummy
    for _ in range(length - n):
        prev = prev.next
    prev.next = prev.next.next
    return dummy.next`,
      },
      {
        name: '快慢双指针一趟扫描',
        time: 'O(L)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '引入哑节点，快指针先走 `n` 步，随后快慢指针同步前进；当快指针到达尾节点时，慢指针恰好停在待删节点的前驱位置。',
        code: `def removeNthFromEnd(head, n):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    fast = slow = dummy
    for _ in range(n):
        fast = fast.next
    while fast.next:
        fast = fast.next
        slow = slow.next
    slow.next = slow.next.next
    return dummy.next`,
      },
    ],
  },

  20: {
    approaches: [
      {
        name: '栈 + 映射表匹配',
        time: 'O(n)',
        space: 'O(n)',
        optimal: true,
        summary: '遇到左括号入栈，遇到右括号检查栈顶是否为对应左括号；奇数长度可提前剪枝，最后栈空则合法。',
        code: `def isValid(s):
    if len(s) % 2 == 1:
        return False
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return not stack`,
      },
      {
        name: '栈中直接压入期望右括号',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '遇到左括号时直接把对应的右括号压栈，遇到右括号只需判断是否与栈顶相等，省去反向查表分支。',
        code: `def isValid(s):
    if len(s) % 2 == 1:
        return False
    expect = {'(': ')', '[': ']', '{': '}'}
    stack = []
    for ch in s:
        if ch in expect:
            stack.append(expect[ch])
        elif not stack or stack.pop() != ch:
            return False
    return not stack`,
      },
    ],
  },

  21: {
    approaches: [
      {
        name: '迭代 + 哑节点原地归并',
        time: 'O(m + n)',
        space: 'O(1)',
        optimal: true,
        summary: '使用哑节点串联两个有序链表，每次取较小节点接到 `tail.next`，循环结束后直接挂接剩余链表，空间复杂度 `O(1)`。',
        code: `def mergeTwoLists(list1, list2):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node()
    tail = dummy
    while list1 and list2:
        if list1.val <= list2.val:
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next
    tail.next = list1 or list2
    return dummy.next`,
      },
      {
        name: '递归合并',
        time: 'O(m + n)',
        space: 'O(m + n)（递归栈）',
        optimal: false,
        summary: '比较两链表头节点，较小者作为当前头并递归合并其余部分。代码最简短，但需要线性递归栈空间。',
        code: `def mergeTwoLists(list1, list2):
    if not list1:
        return list2
    if not list2:
        return list1
    if list1.val <= list2.val:
        list1.next = mergeTwoLists(list1.next, list2)
        return list1
    list2.next = mergeTwoLists(list1, list2.next)
    return list2`,
      },
    ],
  },

  22: {
    approaches: [
      {
        name: '回溯 + 合法性剪枝',
        time: 'O(4ⁿ / √n)（卡特兰数）',
        space: 'O(n)（递归栈）',
        optimal: true,
        summary: '维护已放左括号数 `left` 与右括号数 `right`：`left < n` 可放 `(`，`right < left` 才可放 `)`，保证生成的每条路径都合法。',
        code: `def generateParenthesis(n):
    res, path = [], []

    def dfs(left, right):
        if len(path) == 2 * n:
            res.append(''.join(path))
            return
        if left < n:
            path.append('(')
            dfs(left + 1, right)
            path.pop()
        if right < left:
            path.append(')')
            dfs(left, right + 1)
            path.pop()

    dfs(0, 0)
    return res`,
      },
      {
        name: '动态规划（按最外层括号拆分）',
        time: 'O(4ⁿ / √n)',
        space: 'O(4ⁿ / √n)',
        optimal: false,
        summary: '任意 `i` 对合法括号都可唯一表示为 `"(" + p + ")" + q`，其中 `p` 含 `j` 对、`q` 含 `i - 1 - j` 对，自底向上递推即可。',
        code: `def generateParenthesis(n):
    dp = [['']]
    for i in range(1, n + 1):
        cur = []
        for j in range(i):
            for p in dp[j]:
                for q in dp[i - 1 - j]:
                    cur.append(f'({p}){q}')
        dp.append(cur)
    return dp[n]`,
      },
    ],
  },

  23: {
    approaches: [
      {
        name: '最小堆（优先队列）多路归并',
        time: 'O(N log k)',
        space: 'O(k)',
        optimal: true,
        summary: '将 `k` 条链表的头节点放入小顶堆（附带唯一序号避免节点直接比较），每次弹出最小值并将其 `next` 入堆。适合流式/多路归并场景。',
        code: `import heapq

def mergeKLists(lists):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    heap = []
    for idx, head in enumerate(lists):
        if head:
            heapq.heappush(heap, (head.val, idx, head))
    dummy = Node()
    tail = dummy
    while heap:
        _, idx, node = heapq.heappop(heap)
        tail.next = node
        tail = tail.next
        if node.next:
            heapq.heappush(heap, (node.next.val, idx, node.next))
    return dummy.next`,
      },
      {
        name: '分治两两归并',
        time: 'O(N log k)',
        space: 'O(log k)（递归栈）',
        optimal: true,
        summary: '像归并排序一样将 `k` 条链表两两合并，共合并 `log k` 轮，无需额外堆结构，常数开销通常比优先队列更小。',
        code: `def mergeKLists(lists):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    def merge_two(a, b):
        dummy = tail = Node()
        while a and b:
            if a.val <= b.val:
                tail.next, a = a, a.next
            else:
                tail.next, b = b, b.next
            tail = tail.next
        tail.next = a or b
        return dummy.next

    def solve(l, r):
        if l > r:
            return None
        if l == r:
            return lists[l]
        mid = (l + r) // 2
        return merge_two(solve(l, mid), solve(mid + 1, r))

    return solve(0, len(lists) - 1)`,
      },
    ],
  },

  24: {
    approaches: [
      {
        name: '迭代 + 哑节点原地交换',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '维护前驱指针 `prev`，每次检查后续是否存在两个节点 `a, b`，按三步改写指针完成两两交换并推进 `prev = a`。',
        code: `def swapPairs(head):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    prev = dummy
    while prev.next and prev.next.next:
        a = prev.next
        b = a.next
        prev.next = b
        a.next = b.next
        b.next = a
        prev = a
    return dummy.next`,
      },
      {
        name: '递归两两交换',
        time: 'O(n)',
        space: 'O(n)（递归栈）',
        optimal: false,
        summary: '交换当前一对节点 `(head, new_head)`，让 `head.next` 指向剩余链表的递归结果，逻辑清晰但消耗线性栈空间。',
        code: `def swapPairs(head):
    if not head or not head.next:
        return head
    new_head = head.next
    head.next = swapPairs(new_head.next)
    new_head.next = head
    return new_head`,
      },
    ],
  },

  25: {
    requirement: '进阶要求：空间复杂度 O(1) 原地翻转',
    approaches: [
      {
        name: '迭代原地分组翻转',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '借助哑节点逐组检查剩余长度是否满 `k`，满 `k` 则原地翻转组内指针并接回前后边界，不满足时原样保留，严格 `O(1)` 额外空间。',
        code: `def reverseKGroup(head, k):
    class Node:
        def __init__(self, val=0, next=None):
            self.val = val
            self.next = next

    dummy = Node(0, head)
    group_prev = dummy
    while True:
        kth = group_prev
        for _ in range(k):
            kth = kth.next
            if not kth:
                return dummy.next
        group_next = kth.next
        prev, cur = group_next, group_prev.next
        while cur is not group_next:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        tail = group_prev.next
        group_prev.next = kth
        group_prev = tail`,
      },
      {
        name: '递归分组翻转',
        time: 'O(n)',
        space: 'O(n / k)（递归栈）',
        optimal: false,
        meetsRequirement: false,
        summary: '先探测当前组是否有 `k` 个节点，若不足直接返回 `head`；否则翻转前 `k` 个节点并将原头节点连接到下一组的递归结果。',
        code: `def reverseKGroup(head, k):
    cur = head
    for _ in range(k):
        if not cur:
            return head
        cur = cur.next
    prev, node = None, head
    for _ in range(k):
        nxt = node.next
        node.next = prev
        prev = node
        node = nxt
    head.next = reverseKGroup(cur, k)
    return prev`,
      },
    ],
  },

  31: {
    requirement: '题目要求：原地修改，只使用常数额外空间 O(1)',
    approaches: [
      {
        name: '两遍扫描 + 尾部反转',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '从右向左找首个升序对 `nums[i] < nums[i+1]`；再从右向左找首个大于 `nums[i]` 的元素与之交换；最后双指针原地反转 `nums[i+1:]` 使其字典序最小。',
        code: `def nextPermutation(nums):
    n = len(nums)
    i = n - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = n - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    l, r = i + 1, n - 1
    while l < r:
        nums[l], nums[r] = nums[r], nums[l]
        l += 1
        r -= 1`,
      },
      {
        name: '二分查找交换位 + 尾部反转',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: true,
        summary: '由于 `nums[i+1:]` 必然严格/非严格递减，第二步可用二分查找快速定位最右的大于 `nums[i]` 的位置，再原地反转后缀。',
        code: `def nextPermutation(nums):
    n = len(nums)
    i = n - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        lo, hi = i + 1, n - 1
        while lo < hi:
            mid = (lo + hi + 1) // 2
            if nums[mid] > nums[i]:
                lo = mid
            else:
                hi = mid - 1
        nums[i], nums[lo] = nums[lo], nums[i]
    nums[i + 1:] = reversed(nums[i + 1:])`,
      },
    ],
  },

  32: {
    approaches: [
      {
        name: '下标栈（哨兵法）',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '栈底放哨兵 `-1` 表示最近未匹配右括号位置；遇 `(` 压下标，遇 `)` 弹栈，若栈空则压当前下标作新边界，否则更新 `i - stack[-1]`。',
        code: `def longestValidParentheses(s):
    stack = [-1]
    ans = 0
    for i, ch in enumerate(s):
        if ch == '(':
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                stack.append(i)
            else:
                ans = max(ans, i - stack[-1])
    return ans`,
      },
      {
        name: '动态规划',
        time: 'O(n)',
        space: 'O(n)',
        optimal: false,
        summary: '`dp[i]` 表示以 `s[i]` 结尾的最长有效括号长度：仅当 `s[i] == ")"` 时，分 `s[i-1] == "("` 与 `s[i-1] == ")"` 两种情况向前接续。',
        code: `def longestValidParentheses(s):
    n = len(s)
    dp = [0] * n
    ans = 0
    for i in range(1, n):
        if s[i] == ')':
            if s[i - 1] == '(':
                dp[i] = (dp[i - 2] if i >= 2 else 0) + 2
            else:
                j = i - dp[i - 1] - 1
                if j >= 0 and s[j] == '(':
                    dp[i] = dp[i - 1] + 2 + (dp[j - 1] if j >= 1 else 0)
            ans = max(ans, dp[i])
    return ans`,
      },
      {
        name: '左右双向计数扫描',
        time: 'O(n)',
        space: 'O(1)',
        optimal: true,
        summary: '从左到右统计左右括号数，`right > left` 时清零，`left == right` 时更新答案；再从右到左对称扫一遍补全左括号偏多的情况，空间降至 `O(1)`。',
        code: `def longestValidParentheses(s):
    ans = 0
    left = right = 0
    for ch in s:
        if ch == '(':
            left += 1
        else:
            right += 1
        if left == right:
            ans = max(ans, 2 * right)
        elif right > left:
            left = right = 0
    left = right = 0
    for ch in reversed(s):
        if ch == '(':
            left += 1
        else:
            right += 1
        if left == right:
            ans = max(ans, 2 * left)
        elif left > right:
            left = right = 0
    return ans`,
      },
    ],
  },

  33: {
    requirement: '题目要求：时间复杂度 O(log n)',
    approaches: [
      {
        name: '线性扫描',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '直接遍历数组查找目标值，不利用旋转有序性质，不满足 `O(log n)` 要求。',
        code: `def search(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1`,
      },
      {
        name: '一次二分查找（判断有序半区）',
        time: 'O(log n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '每次取中点 `mid`，`[lo..mid]` 与 `[mid..hi]` 必有一侧完全有序；判断 `target` 是否落在有序区间内即可决定舍弃哪一半。',
        code: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
      },
    ],
  },

  34: {
    requirement: '题目要求：时间复杂度 O(log n)',
    approaches: [
      {
        name: '线性扫描记录首尾',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '一次遍历记录目标第一次与最后一次出现的下标，简单直观但不满足 `O(log n)` 要求。',
        code: `def searchRange(nums, target):
    first = last = -1
    for i, x in enumerate(nums):
        if x == target:
            if first == -1:
                first = i
            last = i
    return [first, last]`,
      },
      {
        name: '两次二分查找（下界 + 上界）',
        time: 'O(log n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '封装统一的 `lower_bound(x)` 返回首个 `>= x` 的下标：`left = lower_bound(target)`，右边界即 `lower_bound(target + 1) - 1`，代码复用高且不易出错。',
        code: `def searchRange(nums, target):
    def lower_bound(x):
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        return lo

    left = lower_bound(target)
    if left == len(nums) or nums[left] != target:
        return [-1, -1]
    return [left, lower_bound(target + 1) - 1]`,
      },
    ],
  },

  35: {
    requirement: '题目要求：时间复杂度 O(log n)',
    approaches: [
      {
        name: '线性扫描',
        time: 'O(n)',
        space: 'O(1)',
        optimal: false,
        meetsRequirement: false,
        summary: '从左到右找到第一个 `>= target` 的下标，若都不满足则返回 `len(nums)`，不满足对数时间要求。',
        code: `def searchInsert(nums, target):
    for i, x in enumerate(nums):
        if x >= target:
            return i
    return len(nums)`,
      },
      {
        name: '二分查找下界（左闭右开）',
        time: 'O(log n)',
        space: 'O(1)',
        optimal: true,
        meetsRequirement: true,
        summary: '在 `[0, n)` 上寻找首个 `nums[mid] >= target` 的位置，循环结束时 `lo` 即为目标下标或应插入位置。',
        code: `def searchInsert(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      },
    ],
  },
};
