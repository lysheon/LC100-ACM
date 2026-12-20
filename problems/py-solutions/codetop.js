// CodeTop 补充题 · Python 多解法
export default {
  8: {
    requirement: "从字符串开头跳过普通空格，再接受至多一个正号或负号，接着依次读取连续数字，遇到其他字符立即停止。没有读到数字则返回 0。结果限制在 [−2147483648, 2147483647]，越界取最近的端点。",
    approaches: [
      {
        name: "分阶段扫描",
        time: "O(n)",
        space: "O(1)",
        summary: "依次跳过空格、记录符号、读入数字，每次乘十前检查边界。",
        optimal: true,
        meetsRequirement: true,
        code: `def myAtoi(s):
    i = 0
    while i < len(s) and s[i] == ' ':
        i += 1
    sign = 1
    if i < len(s) and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1
    limit = 2147483648 if sign < 0 else 2147483647
    value = 0
    while i < len(s) and '0' <= s[i] <= '9':
        d = int(s[i])
        if value > (limit - d) // 10:
            return sign * limit
        value = value * 10 + d
        i += 1
    return sign * value
`,
      },
      {
        name: "匹配合法前缀",
        time: "O(n)",
        space: "O(n)",
        summary: "只匹配开头的可选符号与数字，在确定存在连续数字后转换并截断。",
        optimal: false,
        meetsRequirement: true,
        code: `import re

def myAtoi(s):
    m = re.match(r' *([+-]?[0-9]+)', s)
    if not m:
        return 0
    return max(-2147483648, min(2147483647, int(m.group(1))))
`,
      },
    ],
  },
  14: {
    requirement: "返回字符串数组中所有字符串共有的最长前缀。若第一个字符就不能统一，或存在空串，则返回空字符串。",
    approaches: [
      {
        name: "按列检查",
        time: "O(S)",
        space: "O(1)",
        summary: "逐列验证，首次出现不同或越过串尾就停止。S 为总字符数，不计返回值。",
        optimal: true,
        meetsRequirement: true,
        code: `def longestCommonPrefix(strs):
    for i, c in enumerate(strs[0]):
        for s in strs:
            if i == len(s) or s[i] != c:
                return strs[0][:i]
    return strs[0]
`,
      },
      {
        name: "比较字典序两端",
        time: "O(S)",
        space: "O(1)",
        summary: "找字典序最小和最大的两串。夹在中间的串必然也以两端共有的前缀开头。",
        optimal: false,
        meetsRequirement: true,
        code: `def longestCommonPrefix(strs):
    a, b = min(strs), max(strs)
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]:
        i += 1
    return a[:i]
`,
      },
    ],
  },
  43: {
    requirement: "给定两个表示非负整数的十进制字符串，返回乘积的十进制字符串。不能使用大整数库或直接把一整串转为整数。",
    approaches: [
      {
        name: "先累加再进位",
        time: "O(mn)",
        space: "O(m+n)",
        summary: "为每一位分配槽位，累加所有数位乘积后统一进位。",
        optimal: true,
        meetsRequirement: true,
        code: `def multiply(num1, num2):
    a = [0] * (len(num1) + len(num2))
    for i, x in enumerate(num1):
        for j, y in enumerate(num2):
            a[i + j + 1] += int(x) * int(y)
    for i in range(len(a) - 1, 0, -1):
        carry, a[i] = divmod(a[i], 10)
        a[i - 1] += carry
    return ''.join(map(str, a)).lstrip('0') or '0'
`,
      },
      {
        name: "边乘边进位",
        time: "O(mn)",
        space: "O(m+n)",
        summary: "从两个末位开始，把当前格的十位立即累加到左邻格。",
        optimal: false,
        meetsRequirement: true,
        code: `def multiply(num1, num2):
    m, n = len(num1), len(num2)
    a = [0] * (m + n)
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            k = i + j + 1
            v = a[k] + int(num1[i]) * int(num2[j])
            a[k] = v % 10
            a[k - 1] += v // 10
    return ''.join(map(str, a)).lstrip('0') or '0'
`,
      },
    ],
  },
  69: {
    requirement: "给定非负整数 x，求它的平方根向下取整的结果。请自行实现，不使用开方、幂函数或分数次幂。",
    approaches: [
      {
        name: "二分最后可行值",
        time: "O(log x)",
        space: "O(1)",
        summary: "寻找平方不超过 x 的最大整数，中点从 1 起取。",
        optimal: true,
        meetsRequirement: true,
        code: `def mySqrt(x):
    l, r = 1, x
    while l <= r:
        mid = (l + r) // 2
        if mid <= x // mid:
            l = mid + 1
        else:
            r = mid - 1
    return r
`,
      },
      {
        name: "整数牛顿迭代",
        time: "O(log x) 上界",
        space: "O(1)",
        summary: "从 x 出发，反复取当前估计与商的平均值，直到不再大于平方根。",
        optimal: false,
        meetsRequirement: true,
        code: `def mySqrt(x):
    r = x
    while r * r > x:
        r = (r + x // r) // 2
    return r
`,
      },
    ],
  },
  82: {
    requirement: "输入一条按非递减顺序排列的单链表。凡是出现至少两次的值，删除它对应的全部节点，只保留原链表中出现一次的值，返回剩余链表的头节点。",
    approaches: [
      {
        name: "前驱跳过重复段",
        time: "O(n)",
        space: "O(1)",
        summary: "遇到相邻相等的节点，记下该值，让前驱直接跨过整组。",
        optimal: true,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def deleteDuplicates(head):
    pre = dummy = ListNode(0, head)
    while pre.next and pre.next.next:
        if pre.next.val == pre.next.next.val:
            x = pre.next.val
            while pre.next and pre.next.val == x:
                pre.next = pre.next.next
        else:
            pre = pre.next
    return dummy.next
`,
      },
      {
        name: "统计次数再过滤",
        time: "O(n)",
        space: "O(n)",
        summary: "先统计每个值的次数，第二次遍历只连接计数为一的节点。",
        optimal: false,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

from collections import Counter

def deleteDuplicates(head):
    counts = Counter()
    p = head
    while p:
        counts[p.val] += 1
        p = p.next
    tail = dummy = ListNode()
    while head:
        if counts[head.val] == 1:
            tail.next = head
            tail = head
        head = head.next
    tail.next = None
    return dummy.next
`,
      },
    ],
  },
  85: {
    requirement: "一个矩形字符矩阵只含字符 0 和 1。求其中全部由字符 1 构成的最大矩形面积。矩形边平行于行和列，行列均需连续。",
    approaches: [
      {
        name: "逐行柱状图",
        time: "O(mn)",
        space: "O(n)",
        summary: "维护连续高度，再用递增栈求每一行作为底边时的最大面积。",
        optimal: true,
        meetsRequirement: true,
        code: `def maximalRectangle(matrix):
    n = len(matrix[0])
    height = [0] * (n + 1)
    ans = 0
    for row in matrix:
        for i, c in enumerate(row):
            height[i] = height[i] + 1 if c == '1' else 0
        stack = [-1]
        for i, h in enumerate(height):
            while len(stack) > 1 and height[stack[-1]] >= h:
                top = stack.pop()
                ans = max(ans, height[top] * (i - stack[-1] - 1))
            stack.append(i)
    return ans
`,
      },
      {
        name: "动态维护左右边界",
        time: "O(mn)",
        space: "O(n)",
        summary: "每行从左、右各扫描一次，把当前可行区间和上一行的区间相交。",
        optimal: false,
        meetsRequirement: true,
        code: `def maximalRectangle(matrix):
    n = len(matrix[0])
    left, right, h = [0] * n, [n] * n, [0] * n
    ans = 0
    for row in matrix:
        bound = 0
        for j, x in enumerate(row):
            if x == '1':
                left[j] = max(left[j], bound)
                h[j] += 1
            else:
                left[j] = h[j] = 0
                bound = j + 1
        bound = n
        for j in range(n - 1, -1, -1):
            if row[j] == '1':
                right[j] = min(right[j], bound)
                ans = max(ans, (right[j] - left[j]) * h[j])
            else:
                right[j] = n
                bound = j
    return ans
`,
      },
    ],
  },
  88: {
    requirement: "两个数组的有效部分均已升序排列。nums1 的前 m 项有效，末尾另外留有 n 个零。把 nums2 的 n 项合入 nums1，直接修改 nums1，保持非递减顺序，无需返回值。",
    approaches: [
      {
        name: "逆向双指针",
        time: "O(m+n)",
        space: "O(1)",
        summary: "比较两个尾部的值，依次确定最终数组从右往左的每个位置。",
        optimal: true,
        meetsRequirement: true,
        code: `def merge(nums1, m, nums2, n):
    i, j = m - 1, n - 1
    for k in range(m + n - 1, -1, -1):
        if j < 0:
            break
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1
`,
      },
      {
        name: "复制后正向合并",
        time: "O(m+n)",
        space: "O(m)",
        summary: "缓存第一个有序段，这样从左往右填入较小的数时不会覆盖原值。",
        optimal: false,
        meetsRequirement: true,
        code: `def merge(nums1, m, nums2, n):
    a = nums1[:m]
    i = j = 0
    for k in range(m + n):
        if j == n or (i < m and a[i] <= nums2[j]):
            nums1[k] = a[i]
            i += 1
        else:
            nums1[k] = nums2[j]
            j += 1
`,
      },
    ],
  },
  92: {
    requirement: "把单链表中位置 left 到 right 的节点顺序反转，区间两端都包括在内。位置从 1 开始，返回新的头节点。请通过修改指针完成。",
    approaches: [
      {
        name: "局部头插",
        time: "O(n)",
        space: "O(1)",
        summary: "找到区间前驱，逐个把后继节点插到区间最前面。",
        optimal: true,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverseBetween(head, left, right):
    pre = dummy = ListNode(0, head)
    for _ in range(left - 1):
        pre = pre.next
    tail = pre.next
    for _ in range(right - left):
        node = tail.next
        tail.next = node.next
        node.next = pre.next
        pre.next = node
    return dummy.next
`,
      },
      {
        name: "逐条反转再接回",
        time: "O(n)",
        space: "O(1)",
        summary: "逐条反向连接区间内部的边，最后把原首节点接到后缀，再接好前驱。",
        optimal: false,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reverseBetween(head, left, right):
    pre = dummy = ListNode(0, head)
    for _ in range(left - 1):
        pre = pre.next
    last, cur = None, pre.next
    for _ in range(right - left + 1):
        nxt = cur.next
        cur.next = last
        last, cur = cur, nxt
    pre.next.next = cur
    pre.next = last
    return dummy.next
`,
      },
    ],
  },
  93: {
    requirement: "只在数字串 s 中插入三个点，列出所有可能的 IPv4 地址。四段各由 1 到 3 位数字组成，数值在 0 到 255 之间。除单独的 0 外不允许前导零。核心模式下返回顺序任意。",
    approaches: [
      {
        name: "回溯剪枝",
        time: "O(3⁴)",
        space: "O(4)",
        summary: "每次确定一段，利用剩余长度上下界提前排除无解分支，辅助空间不含结果。",
        optimal: true,
        meetsRequirement: true,
        code: `def restoreIpAddresses(s):
    out, path = [], []
    def dfs(i):
        k = 4 - len(path)
        if not k <= len(s) - i <= 3 * k:
            return
        if not k:
            out.append('.'.join(path))
            return
        for j in range(i + 1, min(len(s), i + 3) + 1):
            part = s[i:j]
            if (len(part) > 1 and part[0] == '0') or int(part) > 255:
                break
            path.append(part)
            dfs(j)
            path.pop()
    dfs(0)
    return out
`,
      },
      {
        name: "枚举三个分隔点",
        time: "O(3³)",
        space: "O(1)",
        summary: "枚举前三段长度，最后一段自然确定，统一验证每段。",
        optimal: false,
        meetsRequirement: true,
        code: `from itertools import product

def restoreIpAddresses(s):
    ans = []
    for a, b, c in product(range(1, 4), repeat=3):
        i, j, k = a, a+b, a+b+c
        parts = [s[:i], s[i:j], s[j:k], s[k:]]
        if all(1 <= len(x) <= 3 and int(x) <= 255 and str(int(x)) == x for x in parts):
            ans.append('.'.join(parts))
    return ans
`,
      },
    ],
  },
  103: {
    requirement: "从根开始逐层返回二叉树的节点值。第一层从左到右，第二层从右到左，此后每层交换一次方向。输入以层序表示，null 表示空位置。",
    approaches: [
      {
        name: "层序遍历后反转",
        time: "O(n)",
        space: "O(w)",
        summary: "每轮取出固定数量的节点，奇数层整体反转。w 为最宽一层的节点数。",
        optimal: true,
        meetsRequirement: true,
        code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

from collections import deque

def zigzagLevelOrder(root):
    q = deque([root]) if root else deque()
    ans = []
    while q:
        row = []
        for _ in range(len(q)):
            node = q.popleft()
            row.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        if len(ans) % 2:
            row.reverse()
        ans.append(row)
    return ans
`,
      },
      {
        name: "按深度分桶",
        time: "O(n)",
        space: "O(h)",
        summary: "显式栈先压右孩子再压左孩子，将值写入对应深度，最后翻转奇数层。h 为树高。",
        optimal: false,
        meetsRequirement: true,
        code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def zigzagLevelOrder(root):
    stack = [(root, 0)] if root else []
    rows = []
    while stack:
        node, d = stack.pop()
        if d == len(rows):
            rows.append([])
        rows[d].append(node.val)
        if node.right:
            stack.append((node.right, d + 1))
        if node.left:
            stack.append((node.left, d + 1))
    for i in range(1, len(rows), 2):
        rows[i].reverse()
    return rows
`,
      },
    ],
  },
  110: {
    requirement: "判断二叉树是否高度平衡。树中每个节点的左右子树高度差的绝对值都必须不超过 1。空树也是平衡树。输入采用层序表示，null 表示空位置。",
    approaches: [
      {
        name: "迭代后序遍历",
        time: "O(n)",
        space: "O(h)",
        summary: "重访节点时弹出两侧高度，检查差值并把自己的高度压栈。h 是树高。",
        optimal: true,
        meetsRequirement: true,
        code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def isBalanced(root):
    stack, heights = [(root, False)], []
    while stack:
        p, visited = stack.pop()
        if not p:
            heights.append(0)
        elif not visited:
            stack.extend([(p, True), (p.right, False), (p.left, False)])
        else:
            r, l = heights.pop(), heights.pop()
            if abs(l - r) > 1:
                return False
            heights.append(max(l, r) + 1)
    return True
`,
      },
      {
        name: "倒序计算树高",
        time: "O(n)",
        space: "O(n)",
        summary: "先记录父节点在前的遍历序列，逆序访问时用字典查询每个孩子的高度。",
        optimal: false,
        meetsRequirement: true,
        code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def isBalanced(root):
    order = [root] if root else []
    for node in order:
        if node.left:
            order.append(node.left)
        if node.right:
            order.append(node.right)
    heights = {None: 0}
    for node in reversed(order):
        l, r = heights[node.left], heights[node.right]
        if abs(l - r) > 1:
            return False
        heights[node] = 1 + max(l, r)
    return True
`,
      },
    ],
  },
  143: {
    requirement: "将单链表按首、尾、次首、次尾的顺序重新连接，直到用完所有节点。只改链接，不能改节点值。原头节点保持不变，判题器读取修改后的链表，无需返回值。",
    approaches: [
      {
        name: "分段反转交织",
        time: "O(n)",
        space: "O(1)",
        summary: "先定位中点，反转后半段，再逐个插入前半段的节点间隙。",
        optimal: true,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reorderList(head):
    slow = fast = head
    while fast.next and fast.next.next:
        slow, fast = slow.next, fast.next.next
    cur, slow.next = slow.next, None
    right = None
    while cur:
        nxt = cur.next
        cur.next = right
        right, cur = cur, nxt
    while right:
        a, b = head.next, right.next
        head.next, right.next = right, a
        head, right = a, b
`,
      },
      {
        name: "保存节点引用",
        time: "O(n)",
        space: "O(n)",
        summary: "数组收集所有节点，用两端的下标交替连接，最后显式断尾。",
        optimal: false,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def reorderList(head):
    nodes = []
    while head:
        nodes.append(head)
        head = head.next
    i, j = 0, len(nodes) - 1
    while i < j:
        nodes[i].next = nodes[j]
        i += 1
        if i == j:
            break
        nodes[j].next = nodes[i]
        j -= 1
    nodes[i].next = None
`,
      },
    ],
  },
  165: {
    requirement: "版本号由若干个十进制修订号组成，以点分隔。按从左到右的顺序比较每段的数值，忽略前导零，缺少的段视为 0。第一个版本更小、相等或更大时依次返回 −1、0 或 1。",
    approaches: [
      {
        name: "逐段扫描",
        time: "O(m+n)",
        space: "O(1)",
        summary: "两个指针各读一段，缺段取零，每次比较后跳过分隔点。",
        optimal: true,
        meetsRequirement: true,
        code: `def compareVersion(version1, version2):
    def read(s, i):
        x = 0
        while i < len(s) and s[i] != '.':
            x = x * 10 + int(s[i])
            i += 1
        return x, i + 1
    i = j = 0
    while i < len(version1) or j < len(version2):
        x, i = read(version1, i)
        y, j = read(version2, j)
        if x != y:
            return 1 if x > y else -1
    return 0
`,
      },
      {
        name: "切分补零",
        time: "O(m+n)",
        space: "O(m+n)",
        summary: "用点切开字符串，按位置配对，不足的位置填零。",
        optimal: false,
        meetsRequirement: true,
        code: `from itertools import zip_longest

def compareVersion(version1, version2):
    a, b = version1.split('.'), version2.split('.')
    for x, y in zip_longest(a, b, fillvalue='0'):
        if int(x) != int(y):
            return 1 if int(x) > int(y) else -1
    return 0
`,
      },
    ],
  },
  232: {
    requirement: "只用两个栈实现先进先出队列 MyQueue。push(x) 将 x 放到队尾，peek() 查看队首，pop() 取出并返回队首，empty() 返回队列是否为空。只能使用栈顶读写、判空和取大小等栈操作。核心模式用操作名和参数两组数组表示调用过程，构造和插入对应 null。",
    approaches: [
      {
        name: "延迟搬运",
        time: "均摊 O(1)",
        space: "O(n)",
        summary: "入队只压入写入栈，读队首时若取出栈为空，才一次性搬运。",
        optimal: true,
        meetsRequirement: true,
        code: `class MyQueue:
    def __init__(self):
        self.ins, self.out = [], []

    def push(self, x):
        self.ins.append(x)

    def peek(self):
        if not self.out:
            while self.ins:
                self.out.append(self.ins.pop())
        return self.out[-1]

    def pop(self):
        self.peek()
        return self.out.pop()

    def empty(self):
        return not self.ins and not self.out
`,
      },
      {
        name: "入队时整理",
        time: "入队 O(n)，其余 O(1)",
        space: "O(n)",
        summary: "先把旧元素搬走，将新元素放到栈底后移回旧元素，让队首始终在栈顶。",
        optimal: false,
        meetsRequirement: true,
        code: `class MyQueue:
    def __init__(self):
        self.stack = []

    def push(self, x):
        tmp = []
        while self.stack:
            tmp.append(self.stack.pop())
        self.stack.append(x)
        while tmp:
            self.stack.append(tmp.pop())

    def pop(self):
        return self.stack.pop()

    def peek(self):
        return self.stack[-1]

    def empty(self):
        return not self.stack
`,
      },
    ],
  },
  297: {
    requirement: "实现 serialize 和 deserialize，把二叉树编码为字符串并从字符串还原。核心模式可自定编码格式，判题器用独立实例依次调用两个方法，按节点值与树形比较还原结果。请勿依赖实例缓存。C 使用两个独立函数。题面中的树使用层序数组，null 表示缺失的子节点。ACM 模式为便于核对输出，约定使用带空标记的前序编码。",
    approaches: [
      {
        name: "带空标记的前序遍历",
        time: "O(n)",
        space: "O(n)",
        summary: "编码时把空孩子写成 #，解码时用待填位置栈消费每个标记，深树也能处理。",
        optimal: true,
        meetsRequirement: true,
        code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

class Codec:
    def serialize(self, root):
        out, stack = [], [root]
        while stack:
            p = stack.pop()
            if p is None:
                out.append('#')
            else:
                out.append(str(p.val))
                stack.extend([p.right, p.left])
        return ' '.join(out)

    def deserialize(self, data):
        dummy = TreeNode()
        slots = [(dummy, 'left')]
        for token in data.split():
            parent, side = slots.pop()
            if token == '#':
                continue
            p = TreeNode(int(token))
            setattr(parent, side, p)
            slots.extend([(p, 'right'), (p, 'left')])
        return dummy.left
`,
      },
      {
        name: "层序编解码",
        time: "O(n)",
        space: "O(n)",
        summary: "用队列逐层保存每个父节点的两个孩子，还原时按相同顺序取出成对标记。",
        optimal: false,
        meetsRequirement: true,
        code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

from collections import deque

class Codec:
    def serialize(self, root):
        q, values = deque([root]), []
        while q:
            p = q.popleft()
            values.append(str(p.val) if p else '#')
            if p:
                q.extend([p.left, p.right])
        return ','.join(values)

    def deserialize(self, data):
        if data == '#':
            return None
        parts = iter(data.split(','))
        root = TreeNode(int(next(parts)))
        q = deque([root])
        while q:
            p = q.popleft()
            for side in ('left', 'right'):
                x = next(parts)
                if x != '#':
                    child = TreeNode(int(x))
                    setattr(p, side, child)
                    q.append(child)
        return root
`,
      },
    ],
  },
  415: {
    requirement: "两个非负整数以十进制字符串给出。返回它们的和，仍用十进制字符串表示。只允许逐位处理，不能直接将整串转成数值或使用大整数库。",
    approaches: [
      {
        name: "末尾双指针",
        time: "O(m+n)",
        space: "O(m+n)",
        summary: "从个位往前相加，单独维护进位，最后逆序输出。",
        optimal: true,
        meetsRequirement: true,
        code: `def addStrings(num1, num2):
    i, j = len(num1) - 1, len(num2) - 1
    out, carry = [], 0
    while i >= 0 or j >= 0 or carry:
        if i >= 0:
            carry += int(num1[i])
        if j >= 0:
            carry += int(num2[j])
        carry, digit = divmod(carry, 10)
        out.append(str(digit))
        i -= 1
        j -= 1
    return ''.join(reversed(out))
`,
      },
      {
        name: "补零对齐",
        time: "O(m+n)",
        space: "O(m+n)",
        summary: "在较短字符串左侧补零，再将等长的两串倒序配对。",
        optimal: false,
        meetsRequirement: true,
        code: `def addStrings(num1, num2):
    n = max(len(num1), len(num2))
    ans = ['0'] * n
    carry = 0
    a, b = num1.zfill(n), num2.zfill(n)
    for i in range(n - 1, -1, -1):
        carry, d = divmod(int(a[i]) + int(b[i]) + carry, 10)
        ans[i] = str(d)
    return ('1' if carry else '') + ''.join(ans)
`,
      },
    ],
  },
  445: {
    requirement: "两条非空单链表按高位到低位存放两个非负整数的十进制数字。求和并按同样的顺序返回一条链表。尝试在不反转输入链表的前提下完成。",
    approaches: [
      {
        name: "双栈加头插",
        time: "O(m+n)",
        space: "O(m+n)",
        summary: "用栈把输入转换为低位先出，取余后把结果节点接在答案前面。",
        optimal: true,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def addTwoNumbers(l1, l2):
    def digits(p):
        a = []
        while p:
            a.append(p.val)
            p = p.next
        return a
    a, b = digits(l1), digits(l2)
    head, carry = None, 0
    while a or b or carry:
        if a:
            carry += a.pop()
        if b:
            carry += b.pop()
        carry, d = divmod(carry, 10)
        head = ListNode(d, head)
    return head
`,
      },
      {
        name: "等长对齐递归",
        time: "O(m+n)",
        space: "O(m+n)",
        summary: "较短链表左边补零。递归抵达末尾，回溯时构造结果并向上一层传进位。",
        optimal: false,
        meetsRequirement: true,
        code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

def addTwoNumbers(l1, l2):
    def length(p):
        n = 0
        while p:
            n += 1
            p = p.next
        return n
    diff = length(l1) - length(l2)
    for _ in range(diff):
        l2 = ListNode(0, l2)
    for _ in range(-diff):
        l1 = ListNode(0, l1)
    def add(a, b):
        if not a:
            return None, 0
        tail, carry = add(a.next, b.next)
        carry, d = divmod(a.val + b.val + carry, 10)
        return ListNode(d, tail), carry
    head, carry = add(l1, l2)
    return ListNode(carry, head) if carry else head
`,
      },
    ],
  },
  611: {
    requirement: "从非负整数数组中选取三个不同的下标，用对应的值作为边长。求能组成非退化三角形的下标组合数。下标不同即视为不同选择。",
    approaches: [
      {
        name: "排序加双指针",
        time: "O(n²)",
        space: "O(n) 排序空间",
        summary: "固定最长边，利用短边有序性一次确定多个可行组合。",
        optimal: true,
        meetsRequirement: true,
        code: `def triangleNumber(nums):
    nums.sort()
    ans = 0
    for k in range(2, len(nums)):
        i, j = 0, k - 1
        while i < j:
            if nums[i] + nums[j] > nums[k]:
                ans += j - i
                j -= 1
            else:
                i += 1
    return ans
`,
      },
      {
        name: "枚举两边后二分",
        time: "O(n² log n)",
        space: "O(n) 排序空间",
        summary: "固定两条短边，在余下区间中找到第一条不小于两边之和的边。",
        optimal: false,
        meetsRequirement: true,
        code: `from bisect import bisect_left

def triangleNumber(nums):
    nums.sort()
    ans = 0
    for j in range(1, len(nums)):
        for i in range(j):
            end = bisect_left(nums, nums[i] + nums[j], j + 1)
            ans += end - j - 1
    return ans
`,
      },
    ],
  },
  695: {
    requirement: "网格中的整数 1 表示陆地，0 表示水。上下左右相邻的陆地属于同一个岛屿。返回最大岛屿包含的格子数量。没有陆地时返回 0。",
    approaches: [
      {
        name: "迭代深搜",
        time: "O(mn)",
        space: "O(mn)",
        summary: "每遇到一块新陆地，使用栈遍历其整个连通分量，取最大计数。",
        optimal: true,
        meetsRequirement: true,
        code: `def maxAreaOfIsland(grid):
    m, n = len(grid), len(grid[0])
    ans = 0
    for i in range(m):
        for j in range(n):
            if not grid[i][j]:
                continue
            grid[i][j] = 0
            stack, area = [(i, j)], 0
            while stack:
                x, y = stack.pop()
                area += 1
                for a, b in ((x-1,y), (x+1,y), (x,y-1), (x,y+1)):
                    if 0 <= a < m and 0 <= b < n and grid[a][b]:
                        grid[a][b] = 0
                        stack.append((a, b))
            ans = max(ans, area)
    return ans
`,
      },
      {
        name: "队列广搜",
        time: "O(mn)",
        space: "O(mn)",
        summary: "以新陆地为起点按距离扩展，用已访问集合保留原网格。",
        optimal: false,
        meetsRequirement: true,
        code: `from collections import deque

def maxAreaOfIsland(grid):
    m, n = len(grid), len(grid[0])
    ans, seen = 0, set()
    for i in range(m):
        for j in range(n):
            if not grid[i][j] or (i, j) in seen:
                continue
            seen.add((i, j))
            q, size = deque([(i, j)]), 0
            while q:
                x, y = q.popleft()
                size += 1
                for a, b in ((x-1,y), (x+1,y), (x,y-1), (x,y+1)):
                    if 0 <= a < m and 0 <= b < n and grid[a][b] and (a,b) not in seen:
                        seen.add((a,b))
                        q.append((a,b))
            ans = max(ans, size)
    return ans
`,
      },
    ],
  },
  704: {
    requirement: "给定严格递增的整数数组 nums 和目标值 target，返回目标所在的下标（从 0 开始），未找到则返回 −1。要求时间复杂度为 O(log n)。",
    approaches: [
      {
        name: "闭区间二分",
        time: "O(log n)",
        space: "O(1)",
        summary: "在候选区间中点比较，命中就返回，否则排除中点及无解一侧。",
        optimal: true,
        meetsRequirement: true,
        code: `def search(nums, target):
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = (l + r) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1
`,
      },
      {
        name: "寻找左边界",
        time: "O(log n)",
        space: "O(1)",
        summary: "用半开区间定位第一个不小于目标的下标，再检查相等性。",
        optimal: false,
        meetsRequirement: true,
        code: `def search(nums, target):
    l, r = 0, len(nums)
    while l < r:
        mid = (l + r) // 2
        if nums[mid] < target:
            l = mid + 1
        else:
            r = mid
    return l if l < len(nums) and nums[l] == target else -1
`,
      },
    ],
  },
  912: {
    requirement: "将整数数组 nums 按非递减顺序排列并返回。请手写排序，目标时间复杂度为 O(n log n)。CodeTop 的「手撕快速排序」在这里练习，也可以尝试归并排序。",
    approaches: [
      {
        name: "随机三路快排",
        time: "期望 O(n log n)",
        space: "O(log n)",
        summary: "把相等元素一次归位，只递归较短的一边，另一边在循环里继续处理。",
        optimal: true,
        meetsRequirement: true,
        code: `from random import randint

def sortArray(nums):
    def sort(lo, hi):
        while lo < hi:
            pivot = nums[randint(lo, hi)]
            lt, i, gt = lo, lo, hi
            while i <= gt:
                if nums[i] < pivot:
                    nums[i], nums[lt] = nums[lt], nums[i]
                    lt += 1
                    i += 1
                elif nums[i] > pivot:
                    nums[i], nums[gt] = nums[gt], nums[i]
                    gt -= 1
                else:
                    i += 1
            if lt - lo < hi - gt:
                sort(lo, lt - 1)
                lo = gt + 1
            else:
                sort(gt + 1, hi)
                hi = lt - 1

    sort(0, len(nums) - 1)
    return nums
`,
      },
      {
        name: "归并排序",
        time: "O(n log n)",
        space: "O(n)",
        summary: "把两半各自排好，再从两段的开头逐次取较小值，最坏时间也有保证。",
        optimal: false,
        meetsRequirement: true,
        code: `def sortArray(nums):
    if len(nums) < 2:
        return nums
    mid = len(nums) // 2
    a, b = sortArray(nums[:mid]), sortArray(nums[mid:])
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]
`,
      },
    ],
  },
};
