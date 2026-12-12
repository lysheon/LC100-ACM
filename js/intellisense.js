// VS Code 风格算法智能补全：上下文成员补全（`.` / `::` / `->`）、变量类型推断、
// 函数签名提示（SignatureHelp）、ACM/算法代码片段与悬停文档（Hover）。
// 零外部依赖，直接基于 Monaco Editor 内置 provider API 注册。

const registeredMonaco = new WeakSet();

const HOVER_DOCS = {
  // Python
  deque: {
    sig: 'collections.deque([iterable[, maxlen]])',
    desc: '双端队列：`append` / `appendleft` / `pop` / `popleft` 均为 **O(1)**，BFS 与单调队列首选。',
  },
  defaultdict: {
    sig: 'collections.defaultdict(default_factory)',
    desc: '带默认值的哈希表（如 `defaultdict(int)`、`defaultdict(list)`），查找/写入平均 **O(1)**。',
  },
  Counter: {
    sig: 'collections.Counter([iterable])',
    desc: '频次统计哈希表，支持 `most_common(k)` 与加减运算，构建 **O(n)**。',
  },
  heappush: {
    sig: 'heapq.heappush(heap, item)',
    desc: '向小根堆压入元素，时间复杂度 **O(log n)**。大根堆可存入 `-item`。',
  },
  heappop: {
    sig: 'heapq.heappop(heap) -> min_item',
    desc: '弹出并返回小根堆最小值，时间复杂度 **O(log n)**。',
  },
  heapify: {
    sig: 'heapq.heapify(list)',
    desc: '原地将列表线性建堆，时间复杂度 **O(n)**。',
  },
  bisect_left: {
    sig: 'bisect.bisect_left(a, x, lo=0, hi=len(a)) -> int',
    desc: '在有序数组中查找首个 `>= x` 的下标（下界），时间复杂度 **O(log n)**。',
  },
  bisect_right: {
    sig: 'bisect.bisect_right(a, x, lo=0, hi=len(a)) -> int',
    desc: '在有序数组中查找首个 `> x` 的下标（上界），时间复杂度 **O(log n)**。',
  },
  lru_cache: {
    sig: '@functools.lru_cache(maxsize=None)',
    desc: '记忆化搜索装饰器，缓存递归函数返回值，避免重复计算子问题。',
  },
  // C++
  lower_bound: {
    sig: 'std::lower_bound(first, last, val) -> Iterator',
    desc: '在有序区间内二分查找首个 `>= val` 的位置，时间复杂度 **O(log n)**。',
  },
  upper_bound: {
    sig: 'std::upper_bound(first, last, val) -> Iterator',
    desc: '在有序区间内二分查找首个 `> val` 的位置，时间复杂度 **O(log n)**。',
  },
  priority_queue: {
    sig: 'std::priority_queue<T, Container, Compare>',
    desc: '默认大根堆；小根堆写法：`priority_queue<int, vector<int>, greater<int>>`。`push/pop` 为 **O(log n)**。',
  },
  unordered_map: {
    sig: 'std::unordered_map<Key, T>',
    desc: '哈希表，查找/插入平均 **O(1)**，最坏 **O(n)**。',
  },
  unordered_set: {
    sig: 'std::unordered_set<Key>',
    desc: '哈希集合，判重与查找平均 **O(1)**。',
  },
  sort: {
    sig: 'std::sort(first, last[, comp])',
    desc: '快速排序/内省排序，时间复杂度 **O(n log n)**。',
  },
  accumulate: {
    sig: 'std::accumulate(first, last, init)',
    desc: '区间求和（注意大数据用 `0LL` 防止 `int` 溢出），时间复杂度 **O(n)**。',
  },
  // Java
  Scanner: {
    sig: 'java.util.Scanner(InputStream source)',
    desc: 'ACM 常用输入读取器：`nextInt()` / `nextLong()` / `next()` / `nextLine()` / `hasNextInt()`。大数据量建议用 `BufferedReader`。',
  },
  BufferedReader: {
    sig: 'java.io.BufferedReader(Reader in)',
    desc: '高性能行读取器，配合 `StringTokenizer` 处理大数据量 ACM 输入。',
  },
  ArrayDeque: {
    sig: 'java.util.ArrayDeque<E>',
    desc: '高性能双端队列/栈，`offerLast` / `pollFirst` / `push` / `pop` 均摊 **O(1)**，优于 `Stack` 和 `LinkedList`。',
  },
  PriorityQueue: {
    sig: 'java.util.PriorityQueue<E>',
    desc: '默认小根堆；大根堆可用 `new PriorityQueue<>((a, b) -> b - a)`，`offer/poll` 为 **O(log n)**。',
  },
  HashMap: {
    sig: 'java.util.HashMap<K, V>',
    desc: '哈希表，常用 `getOrDefault(k, 0)`、`put(k, v)`、`computeIfAbsent(k, x -> new ArrayList<>())`。',
  },
  // Shared
  ListNode: {
    sig: 'ListNode { val, next }',
    desc: '力扣链表节点结构：常用 `dummy = ListNode(0, head)` 哨兵简化头节点边界。',
  },
  TreeNode: {
    sig: 'TreeNode { val, left, right }',
    desc: '力扣二叉树节点结构：包含节点值 `val` 与左右子节点指针 `left` / `right`。',
  },
};

function makeItems(monaco, range, defs) {
  const Kind = monaco.languages.CompletionItemKind;
  const SnippetRule = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet;
  return defs.map((d, idx) => ({
    label: d.label,
    kind: Kind[d.kind] ?? Kind.Function,
    insertText: d.insertText ?? d.label,
    insertTextRules: d.snippet ? SnippetRule : undefined,
    detail: d.detail,
    documentation: d.doc ? { value: d.doc } : undefined,
    sortText: d.sortText ?? `50_${String(idx).padStart(3, '0')}_${d.label}`,
    range,
  }));
}

// ============================================================================
// Top-level completions & snippets per language
// ============================================================================

const PYTHON_ITEMS = [
  // Snippets
  {
    label: 'acm',
    kind: 'Snippet',
    snippet: true,
    sortText: '00_acm',
    detail: 'ACM 快读模板 (sys.stdin)',
    doc: '一次性读取全部标准输入并按空白分词',
    insertText: [
      'import sys',
      'data = sys.stdin.read().split()',
      'it = iter(data)',
      'n = int(next(it))',
      '${1:nums = [int(next(it)) for _ in range(n)]}',
      '$0',
    ].join('\n'),
  },
  {
    label: 'bfs',
    kind: 'Snippet',
    snippet: true,
    sortText: '01_bfs',
    detail: 'BFS 层序遍历模板 (deque)',
    insertText: [
      'from collections import deque',
      'q = deque([${1:start}])',
      'visited = {${1:start}}',
      'while q:',
      '    for _ in range(len(q)):',
      '        cur = q.popleft()',
      '        $0',
    ].join('\n'),
  },
  {
    label: 'dfs',
    kind: 'Snippet',
    snippet: true,
    sortText: '02_dfs',
    detail: 'DFS 递归/回溯模板',
    insertText: [
      'def dfs(${1:i}):',
      '    if ${2:base_case}:',
      '        return',
      '    $0',
    ].join('\n'),
  },
  {
    label: 'bsearch',
    kind: 'Snippet',
    snippet: true,
    sortText: '03_bsearch',
    detail: '二分查找下界模板 [l, r)',
    insertText: [
      'l, r = 0, len(${1:nums})',
      'while l < r:',
      '    mid = (l + r) // 2',
      '    if ${1:nums}[mid] < ${2:target}:',
      '        l = mid + 1',
      '    else:',
      '        r = mid',
      '$0',
    ].join('\n'),
  },
  {
    label: 'dsu',
    kind: 'Snippet',
    snippet: true,
    sortText: '04_dsu',
    detail: '并查集模板（路径压缩）',
    insertText: [
      'parent = list(range(${1:n}))',
      'def find(x):',
      '    while parent[x] != x:',
      '        parent[x] = parent[parent[x]]',
      '        x = parent[x]',
      '    return x',
      'def union(a, b):',
      '    ra, rb = find(a), find(b)',
      '    if ra != rb:',
      '        parent[ra] = rb',
      '$0',
    ].join('\n'),
  },
  {
    label: 'grid4',
    kind: 'Snippet',
    snippet: true,
    sortText: '05_grid4',
    detail: '网格四方向遍历',
    insertText: 'for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n    nr, nc = ${1:r} + dr, ${2:c} + dc\n    if 0 <= nr < ${3:m} and 0 <= nc < ${4:n}:\n        $0',
  },
  {
    label: 'fori',
    kind: 'Snippet',
    snippet: true,
    sortText: '06_fori',
    detail: 'for i in range(n)',
    insertText: 'for ${1:i} in range(${2:n}):\n    $0',
  },
  {
    label: 'fore',
    kind: 'Snippet',
    snippet: true,
    sortText: '07_fore',
    detail: 'for i, x in enumerate(nums)',
    insertText: 'for ${1:i}, ${2:x} in enumerate(${3:nums}):\n    $0',
  },
  // Builtins & stdlib
  { label: 'deque', kind: 'Class', snippet: true, detail: 'collections.deque · O(1) 两端操作', insertText: 'deque(${1:[]})' },
  { label: 'defaultdict', kind: 'Class', snippet: true, detail: 'collections.defaultdict', insertText: 'defaultdict(${1:list})' },
  { label: 'Counter', kind: 'Class', snippet: true, detail: 'collections.Counter · 频次统计', insertText: 'Counter(${1:nums})' },
  { label: 'heapq.heappush', kind: 'Function', snippet: true, detail: 'O(log n) 入小根堆', insertText: 'heapq.heappush(${1:heap}, ${2:val})' },
  { label: 'heapq.heappop', kind: 'Function', snippet: true, detail: 'O(log n) 弹出最小值', insertText: 'heapq.heappop(${1:heap})' },
  { label: 'heapq.heapify', kind: 'Function', snippet: true, detail: 'O(n) 原地建堆', insertText: 'heapq.heapify(${1:heap})' },
  { label: 'bisect_left', kind: 'Function', snippet: true, detail: 'O(log n) 查找首个 >= x', insertText: 'bisect_left(${1:nums}, ${2:target})' },
  { label: 'bisect_right', kind: 'Function', snippet: true, detail: 'O(log n) 查找首个 > x', insertText: 'bisect_right(${1:nums}, ${2:target})' },
  { label: '@lru_cache(None)', kind: 'Keyword', snippet: true, detail: '记忆化搜索装饰器', insertText: '@lru_cache(None)\n' },
  { label: "float('inf')", kind: 'Constant', detail: '正无穷', insertText: "float('inf')" },
  { label: 'enumerate', kind: 'Function', snippet: true, detail: 'enumerate(iterable, start=0)', insertText: 'enumerate(${1:nums})' },
  { label: 'range', kind: 'Function', snippet: true, detail: 'range(stop) / range(start, stop, step)', insertText: 'range(${1:n})' },
  { label: 'len', kind: 'Function', snippet: true, detail: 'len(obj) -> int', insertText: 'len(${1:nums})' },
  { label: 'sorted', kind: 'Function', snippet: true, detail: 'sorted(iterable, key=..., reverse=False)', insertText: 'sorted(${1:nums})' },
  { label: 'min', kind: 'Function', snippet: true, detail: 'min(a, b, ...)', insertText: 'min(${1:a}, ${2:b})' },
  { label: 'max', kind: 'Function', snippet: true, detail: 'max(a, b, ...)', insertText: 'max(${1:a}, ${2:b})' },
  { label: 'sum', kind: 'Function', snippet: true, detail: 'sum(iterable, start=0)', insertText: 'sum(${1:nums})' },
  { label: 'abs', kind: 'Function', snippet: true, detail: 'abs(x)', insertText: 'abs(${1:x})' },
  { label: 'zip', kind: 'Function', snippet: true, detail: 'zip(iter1, iter2, ...)', insertText: 'zip(${1:a}, ${2:b})' },
  { label: 'map', kind: 'Function', snippet: true, detail: 'map(func, iterable)', insertText: 'map(${1:int}, ${2:iterable})' },
  { label: 'ord', kind: 'Function', snippet: true, detail: 'ord(c) -> ASCII 码', insertText: 'ord(${1:c})' },
  { label: 'chr', kind: 'Function', snippet: true, detail: 'chr(i) -> 字符', insertText: 'chr(${1:i})' },
  { label: 'divmod', kind: 'Function', snippet: true, detail: 'divmod(a, b) -> (a//b, a%b)', insertText: 'divmod(${1:a}, ${2:b})' },
  { label: 'print', kind: 'Function', snippet: true, detail: 'print(*values, sep=" ", end="\\n")', insertText: 'print(${1})' },
  { label: 'ListNode', kind: 'Class', snippet: true, detail: '链表节点 (val, next)', insertText: 'ListNode(${1:0}, ${2:head})' },
  { label: 'TreeNode', kind: 'Class', snippet: true, detail: '二叉树节点 (val, left, right)', insertText: 'TreeNode(${1:0})' },
  // Keywords
  ...['def', 'class', 'return', 'while', 'elif', 'else', 'break', 'continue', 'import', 'from', 'nonlocal', 'global', 'lambda', 'yield', 'True', 'False', 'None'].map((kw) => ({
    label: kw,
    kind: 'Keyword',
    sortText: `80_${kw}`,
  })),
];

const CPP_ITEMS = [
  {
    label: 'acm',
    kind: 'Snippet',
    snippet: true,
    sortText: '00_acm',
    detail: 'ACM 快读快写 main 模板',
    insertText: [
      '#include <bits/stdc++.h>',
      'using namespace std;',
      '',
      'int main() {',
      '    ios::sync_with_stdio(false);',
      '    cin.tie(nullptr);',
      '    int n;',
      '    if (!(cin >> n)) return 0;',
      '    vector<int> nums(n);',
      '    for (int i = 0; i < n; ++i) cin >> nums[i];',
      '    $0',
      '    return 0;',
      '}',
    ].join('\n'),
  },
  {
    label: 'bfs',
    kind: 'Snippet',
    snippet: true,
    sortText: '01_bfs',
    detail: 'BFS 队列模板',
    insertText: [
      'queue<${1:int}> q;',
      'q.push(${2:start});',
      'while (!q.empty()) {',
      '    int sz = (int)q.size();',
      '    while (sz--) {',
      '        auto cur = q.front();',
      '        q.pop();',
      '        $0',
      '    }',
      '}',
    ].join('\n'),
  },
  {
    label: 'bsearch',
    kind: 'Snippet',
    snippet: true,
    sortText: '02_bsearch',
    detail: '二分查找下界模板 [l, r)',
    insertText: [
      'int l = 0, r = (int)${1:nums}.size();',
      'while (l < r) {',
      '    int mid = l + (r - l) / 2;',
      '    if (${1:nums}[mid] < ${2:target}) l = mid + 1;',
      '    else r = mid;',
      '}',
      '$0',
    ].join('\n'),
  },
  {
    label: 'dsu',
    kind: 'Snippet',
    snippet: true,
    sortText: '03_dsu',
    detail: '并查集模板（路径压缩）',
    insertText: [
      'vector<int> parent(${1:n});',
      'iota(parent.begin(), parent.end(), 0);',
      'function<int(int)> find = [&](int x) {',
      '    return parent[x] == x ? x : parent[x] = find(parent[x]);',
      '};',
      '$0',
    ].join('\n'),
  },
  {
    label: 'grid4',
    kind: 'Snippet',
    snippet: true,
    sortText: '04_grid4',
    detail: '网格四方向数组',
    insertText: 'constexpr int dirs[4][2] = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};\nfor (auto& d : dirs) {\n    int nr = ${1:r} + d[0], nc = ${2:c} + d[1];\n    if (nr >= 0 && nr < ${3:m} && nc >= 0 && nc < ${4:n}) {\n        $0\n    }\n}',
  },
  {
    label: 'fori',
    kind: 'Snippet',
    snippet: true,
    sortText: '05_fori',
    detail: 'for (int i = 0; i < n; ++i)',
    insertText: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ++${1:i}) {\n    $0\n}',
  },
  // High-frequency STL
  { label: 'vector', kind: 'Class', snippet: true, detail: 'std::vector<T>', insertText: 'vector<${1:int}> ${2:v};' },
  { label: 'vector2d', kind: 'Snippet', snippet: true, detail: '二维动态数组 m × n', insertText: 'vector<vector<${1:int}>> ${2:dp}(${3:m}, vector<${1:int}>(${4:n}, ${5:0}));' },
  { label: 'unordered_map', kind: 'Class', snippet: true, detail: '哈希表 · 平均 O(1)', insertText: 'unordered_map<${1:int}, ${2:int}> ${3:mp};' },
  { label: 'unordered_set', kind: 'Class', snippet: true, detail: '哈希集合 · 平均 O(1)', insertText: 'unordered_set<${1:int}> ${2:st};' },
  { label: 'priority_queue', kind: 'Class', snippet: true, detail: '大根堆 · O(log n)', insertText: 'priority_queue<${1:int}> ${2:pq};' },
  { label: 'min_heap', kind: 'Snippet', snippet: true, detail: '小根堆 priority_queue', insertText: 'priority_queue<${1:int}, vector<${1:int}>, greater<${1:int}>> ${2:pq};' },
  { label: 'queue', kind: 'Class', snippet: true, detail: 'std::queue<T>', insertText: 'queue<${1:int}> ${2:q};' },
  { label: 'deque', kind: 'Class', snippet: true, detail: 'std::deque<T>', insertText: 'deque<${1:int}> ${2:dq};' },
  { label: 'stack', kind: 'Class', snippet: true, detail: 'std::stack<T>', insertText: 'stack<${1:int}> ${2:stk};' },
  { label: 'pair', kind: 'Class', snippet: true, detail: 'std::pair<T1, T2>', insertText: 'pair<${1:int}, ${2:int}>' },
  { label: 'sort', kind: 'Function', snippet: true, detail: 'O(n log n) 排序', insertText: 'sort(${1:nums}.begin(), ${1:nums}.end());' },
  { label: 'reverse', kind: 'Function', snippet: true, detail: 'O(n) 反转区间', insertText: 'reverse(${1:nums}.begin(), ${1:nums}.end());' },
  { label: 'lower_bound', kind: 'Function', snippet: true, detail: 'O(log n) 首个 >= val', insertText: 'lower_bound(${1:nums}.begin(), ${1:nums}.end(), ${2:target})' },
  { label: 'upper_bound', kind: 'Function', snippet: true, detail: 'O(log n) 首个 > val', insertText: 'upper_bound(${1:nums}.begin(), ${1:nums}.end(), ${2:target})' },
  { label: 'accumulate', kind: 'Function', snippet: true, detail: 'O(n) 区间求和', insertText: 'accumulate(${1:nums}.begin(), ${1:nums}.end(), ${2:0LL})' },
  { label: 'INT_MAX', kind: 'Constant', detail: '2147483647 (<climits>)', insertText: 'INT_MAX' },
  { label: 'INT_MIN', kind: 'Constant', detail: '-2147483648 (<climits>)', insertText: 'INT_MIN' },
  { label: 'LLONG_MAX', kind: 'Constant', detail: '64位整型最大值', insertText: 'LLONG_MAX' },
  { label: 'nullptr', kind: 'Keyword', detail: '空指针常量', insertText: 'nullptr' },
];

const JS_ITEMS = [
  {
    label: 'acm',
    kind: 'Snippet',
    snippet: true,
    sortText: '00_acm',
    detail: 'ACM 分词读取模板 (input)',
    insertText: [
      'const tokens = input.trim().split(/\\s+/);',
      'let ptr = 0;',
      'const nextInt = () => Number(tokens[ptr++]);',
      'const n = nextInt();',
      '${1:const nums = Array.from({ length: n }, nextInt);}',
      '$0',
    ].join('\n'),
  },
  {
    label: 'bfs',
    kind: 'Snippet',
    snippet: true,
    sortText: '01_bfs',
    detail: 'BFS 队列模板（头指针 O(1) 出队）',
    insertText: [
      'const q = [${1:start}];',
      'let head = 0;',
      'while (head < q.length) {',
      '  const size = q.length - head;',
      '  for (let i = 0; i < size; i++) {',
      '    const cur = q[head++];',
      '    $0',
      '  }',
      '}',
    ].join('\n'),
  },
  {
    label: 'bsearch',
    kind: 'Snippet',
    snippet: true,
    sortText: '02_bsearch',
    detail: '二分查找下界模板 [l, r)',
    insertText: [
      'let l = 0, r = ${1:nums}.length;',
      'while (l < r) {',
      '  const mid = (l + r) >> 1;',
      '  if (${1:nums}[mid] < ${2:target}) l = mid + 1;',
      '  else r = mid;',
      '}',
      '$0',
    ].join('\n'),
  },
  {
    label: 'grid4',
    kind: 'Snippet',
    snippet: true,
    sortText: '03_grid4',
    detail: '网格四方向遍历',
    insertText: 'const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];\nfor (const [dr, dc] of dirs) {\n  const nr = ${1:r} + dr, nc = ${2:c} + dc;\n  if (nr >= 0 && nr < ${3:m} && nc >= 0 && nc < ${4:n}) {\n    $0\n  }\n}',
  },
  {
    label: 'mapcount',
    kind: 'Snippet',
    snippet: true,
    sortText: '04_mapcount',
    detail: 'Map 频次计数',
    insertText: '${1:map}.set(${2:x}, (${1:map}.get(${2:x}) || 0) + 1);',
  },
  {
    label: 'fori',
    kind: 'Snippet',
    snippet: true,
    sortText: '05_fori',
    detail: 'for (let i = 0; i < n; i++)',
    insertText: 'for (let ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n  $0\n}',
  },
  { label: 'Array.from', kind: 'Function', snippet: true, detail: '创建指定长度数组', insertText: 'Array.from({ length: ${1:n} }, () => ${2:0})' },
];

const JAVA_ITEMS = [
  {
    label: 'acm',
    kind: 'Snippet',
    snippet: true,
    sortText: '00_acm',
    detail: 'ACM 快读模板 (BufferedReader)',
    insertText: [
      'import java.io.*;',
      'import java.util.*;',
      '',
      'public class Main {',
      '    public static void main(String[] args) throws Exception {',
      '        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));',
      '        StringTokenizer st = new StringTokenizer(br.readLine());',
      '        int n = Integer.parseInt(st.nextToken());',
      '        $0',
      '    }',
      '}',
    ].join('\n'),
  },
  {
    label: 'scanner',
    kind: 'Snippet',
    snippet: true,
    sortText: '01_scanner',
    detail: 'Scanner 多组输入模板',
    insertText: [
      'Scanner in = new Scanner(System.in);',
      'while (in.hasNextInt()) {',
      '    int ${1:a} = in.nextInt();',
      '    $0',
      '}',
    ].join('\n'),
  },
  {
    label: 'sout',
    kind: 'Snippet',
    snippet: true,
    sortText: '02_sout',
    detail: 'System.out.println(...)',
    insertText: 'System.out.println(${1});',
  },
  {
    label: 'fori',
    kind: 'Snippet',
    snippet: true,
    sortText: '03_fori',
    detail: 'for (int i = 0; i < n; i++)',
    insertText: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n    $0\n}',
  },
  {
    label: 'bfs',
    kind: 'Snippet',
    snippet: true,
    sortText: '04_bfs',
    detail: 'BFS 队列模板 (ArrayDeque)',
    insertText: [
      'Deque<${1:Integer}> q = new ArrayDeque<>();',
      'q.offer(${2:start});',
      'while (!q.isEmpty()) {',
      '    int sz = q.size();',
      '    for (int i = 0; i < sz; i++) {',
      '        int cur = q.poll();',
      '        $0',
      '    }',
      '}',
    ].join('\n'),
  },
  { label: 'HashMap', kind: 'Class', snippet: true, detail: 'java.util.HashMap', insertText: 'Map<${1:Integer}, ${2:Integer}> ${3:map} = new HashMap<>();' },
  { label: 'HashSet', kind: 'Class', snippet: true, detail: 'java.util.HashSet', insertText: 'Set<${1:Integer}> ${2:set} = new HashSet<>();' },
  { label: 'ArrayList', kind: 'Class', snippet: true, detail: 'java.util.ArrayList', insertText: 'List<${1:Integer}> ${2:list} = new ArrayList<>();' },
  { label: 'ArrayDeque', kind: 'Class', snippet: true, detail: '队列/栈首选 (O(1))', insertText: 'Deque<${1:Integer}> ${2:q} = new ArrayDeque<>();' },
  { label: 'PriorityQueue', kind: 'Class', snippet: true, detail: '小根堆 (O(log n))', insertText: 'PriorityQueue<${1:Integer}> ${2:pq} = new PriorityQueue<>();' },
  { label: 'StringBuilder', kind: 'Class', snippet: true, detail: '高效字符串拼接', insertText: 'StringBuilder ${1:sb} = new StringBuilder();' },
  { label: 'Arrays.sort', kind: 'Function', snippet: true, detail: '数组排序 O(n log n)', insertText: 'Arrays.sort(${1:nums});' },
  { label: 'Arrays.fill', kind: 'Function', snippet: true, detail: '数组批量填充', insertText: 'Arrays.fill(${1:arr}, ${2:0});' },
  { label: 'Collections.sort', kind: 'Function', snippet: true, detail: '集合排序 O(n log n)', insertText: 'Collections.sort(${1:list});' },
  { label: 'Integer.MAX_VALUE', kind: 'Constant', detail: '2147483647', insertText: 'Integer.MAX_VALUE' },
  { label: 'Integer.MIN_VALUE', kind: 'Constant', detail: '-2147483648', insertText: 'Integer.MIN_VALUE' },
  ...['public', 'private', 'static', 'final', 'void', 'class', 'return', 'while', 'for', 'if', 'else', 'break', 'continue', 'new', 'boolean', 'int', 'long', 'double', 'char', 'String'].map((kw) => ({
    label: kw,
    kind: 'Keyword',
    sortText: `80_${kw}`,
  })),
];

const GO_ITEMS = [
  {
    label: 'acm',
    kind: 'Snippet',
    snippet: true,
    sortText: '00_acm',
    detail: 'ACM 快读快写模板 (bufio)',
    insertText: [
      'package main',
      '',
      'import (',
      '\t"bufio"',
      '\t"fmt"',
      '\t"os"',
      ')',
      '',
      'func main() {',
      '\tin := bufio.NewReader(os.Stdin)',
      '\tout := bufio.NewWriter(os.Stdout)',
      '\tdefer out.Flush()',
      '\tvar n int',
      '\tfmt.Fscan(in, &n)',
      '\t$0',
      '}',
    ].join('\n'),
  },
  {
    label: 'fori',
    kind: 'Snippet',
    snippet: true,
    sortText: '01_fori',
    detail: 'for i := 0; i < n; i++',
    insertText: 'for ${1:i} := 0; ${1:i} < ${2:n}; ${1:i}++ {\n\t$0\n}',
  },
  {
    label: 'forr',
    kind: 'Snippet',
    snippet: true,
    sortText: '02_forr',
    detail: 'for i, v := range nums',
    insertText: 'for ${1:i}, ${2:v} := range ${3:nums} {\n\t$0\n}',
  },
  { label: 'sort.Slice', kind: 'Function', snippet: true, detail: '自定义切片排序 O(n log n)', insertText: 'sort.Slice(${1:nums}, func(i, j int) bool { return ${1:nums}[i] < ${1:nums}[j] })' },
  { label: 'makeMap', kind: 'Snippet', snippet: true, detail: '创建哈希表', insertText: '${1:mp} := make(map[${2:int}]${3:int})' },
  { label: 'makeSlice', kind: 'Snippet', snippet: true, detail: '创建切片', insertText: '${1:nums} := make([]${2:int}, ${3:n})' },
  { label: 'append', kind: 'Function', snippet: true, detail: 'append(slice, elems...)', insertText: 'append(${1:s}, ${2:val})' },
  { label: 'len', kind: 'Function', snippet: true, detail: 'len(v) int', insertText: 'len(${1:s})' },
  { label: 'fmt.Println', kind: 'Function', snippet: true, detail: '标准输出并换行', insertText: 'fmt.Println(${1})' },
  { label: 'fmt.Fprintln', kind: 'Function', snippet: true, detail: '向 bufio.Writer 输出并换行', insertText: 'fmt.Fprintln(out, ${1})' },
  { label: 'fmt.Fscan', kind: 'Function', snippet: true, detail: '从 bufio.Reader 读入变量', insertText: 'fmt.Fscan(in, &${1:x})' },
];

// ============================================================================
// Dot / :: / -> Member Completions + Lightweight Variable Type Inference
// ============================================================================

const PY_MEMBERS = {
  sys: [
    { label: 'stdin.read()', kind: 'Method', detail: '一次性读取全部标准输入', insertText: 'stdin.read()' },
    { label: 'stdin.readline()', kind: 'Method', detail: '读取一行标准输入', insertText: 'stdin.readline()' },
    { label: 'setrecursionlimit', kind: 'Function', snippet: true, detail: '提高最大递归深度', insertText: 'setrecursionlimit(${1:100000})' },
  ],
  heapq: [
    { label: 'heappush', kind: 'Function', snippet: true, detail: 'heappush(heap, item) · O(log n)', insertText: 'heappush(${1:heap}, ${2:item})' },
    { label: 'heappop', kind: 'Function', snippet: true, detail: 'heappop(heap) · O(log n)', insertText: 'heappop(${1:heap})' },
    { label: 'heapify', kind: 'Function', snippet: true, detail: 'heapify(list) · O(n)', insertText: 'heapify(${1:nums})' },
    { label: 'heapreplace', kind: 'Function', snippet: true, detail: '弹出最小值再压入新元素', insertText: 'heapreplace(${1:heap}, ${2:item})' },
    { label: 'nlargest', kind: 'Function', snippet: true, detail: 'nlargest(n, iterable)', insertText: 'nlargest(${1:k}, ${2:nums})' },
    { label: 'nsmallest', kind: 'Function', snippet: true, detail: 'nsmallest(n, iterable)', insertText: 'nsmallest(${1:k}, ${2:nums})' },
  ],
  collections: [
    { label: 'deque', kind: 'Class', snippet: true, detail: '双端队列 O(1)', insertText: 'deque(${1:[]})' },
    { label: 'defaultdict', kind: 'Class', snippet: true, detail: '默认字典', insertText: 'defaultdict(${1:int})' },
    { label: 'Counter', kind: 'Class', snippet: true, detail: '频次计数器', insertText: 'Counter(${1:nums})' },
  ],
  bisect: [
    { label: 'bisect_left', kind: 'Function', snippet: true, detail: '首个 >= x 的下标', insertText: 'bisect_left(${1:nums}, ${2:x})' },
    { label: 'bisect_right', kind: 'Function', snippet: true, detail: '首个 > x 的下标', insertText: 'bisect_right(${1:nums}, ${2:x})' },
    { label: 'insort_left', kind: 'Function', snippet: true, detail: '有序插入', insertText: 'insort_left(${1:nums}, ${2:x})' },
  ],
  math: [
    { label: 'inf', kind: 'Constant', detail: '正无穷' },
    { label: 'gcd', kind: 'Function', snippet: true, detail: '最大公约数', insertText: 'gcd(${1:a}, ${2:b})' },
    { label: 'lcm', kind: 'Function', snippet: true, detail: '最小公倍数', insertText: 'lcm(${1:a}, ${2:b})' },
    { label: 'isqrt', kind: 'Function', snippet: true, detail: '整数平方根', insertText: 'isqrt(${1:n})' },
    { label: 'sqrt', kind: 'Function', snippet: true, detail: '浮点平方根', insertText: 'sqrt(${1:x})' },
    { label: 'comb', kind: 'Function', snippet: true, detail: '组合数 C(n, k)', insertText: 'comb(${1:n}, ${2:k})' },
    { label: 'ceil', kind: 'Function', snippet: true, detail: '向上取整', insertText: 'ceil(${1:x})' },
    { label: 'floor', kind: 'Function', snippet: true, detail: '向下取整', insertText: 'floor(${1:x})' },
  ],
  deque: [
    { label: 'append', kind: 'Method', snippet: true, detail: '右端入队 O(1)', insertText: 'append(${1:x})' },
    { label: 'appendleft', kind: 'Method', snippet: true, detail: '左端入队 O(1)', insertText: 'appendleft(${1:x})' },
    { label: 'pop', kind: 'Method', detail: '右端出队 O(1)', insertText: 'pop()' },
    { label: 'popleft', kind: 'Method', detail: '左端出队 O(1)', insertText: 'popleft()' },
    { label: 'clear', kind: 'Method', detail: '清空队列', insertText: 'clear()' },
  ],
  dict: [
    { label: 'get', kind: 'Method', snippet: true, detail: 'get(key, default=None)', insertText: 'get(${1:k}, ${2:0})' },
    { label: 'items', kind: 'Method', detail: '遍历 (k, v) 键值对', insertText: 'items()' },
    { label: 'keys', kind: 'Method', detail: '所有键视图', insertText: 'keys()' },
    { label: 'values', kind: 'Method', detail: '所有值视图', insertText: 'values()' },
    { label: 'pop', kind: 'Method', snippet: true, detail: '删除并返回值', insertText: 'pop(${1:k}, ${2:None})' },
    { label: 'setdefault', kind: 'Method', snippet: true, detail: '不存在时设默认值', insertText: 'setdefault(${1:k}, ${2:[]})' },
    { label: 'most_common', kind: 'Method', snippet: true, detail: 'Counter 前 k 高频元素', insertText: 'most_common(${1:k})' },
  ],
  set: [
    { label: 'add', kind: 'Method', snippet: true, detail: '添加元素 O(1)', insertText: 'add(${1:x})' },
    { label: 'remove', kind: 'Method', snippet: true, detail: '删除元素（不存在抛异常）', insertText: 'remove(${1:x})' },
    { label: 'discard', kind: 'Method', snippet: true, detail: '安全删除元素', insertText: 'discard(${1:x})' },
    { label: 'pop', kind: 'Method', detail: '弹出任意元素', insertText: 'pop()' },
  ],
  list: [
    { label: 'append', kind: 'Method', snippet: true, detail: '尾部追加 O(1)', insertText: 'append(${1:x})' },
    { label: 'pop', kind: 'Method', snippet: true, detail: '弹出尾部元素 O(1)', insertText: 'pop(${1})' },
    { label: 'extend', kind: 'Method', snippet: true, detail: '拼接可迭代对象', insertText: 'extend(${1:other})' },
    { label: 'sort', kind: 'Method', snippet: true, detail: '原地排序 O(n log n)', insertText: 'sort(${1})' },
    { label: 'reverse', kind: 'Method', detail: '原地反转 O(n)', insertText: 'reverse()' },
    { label: 'copy', kind: 'Method', detail: '浅拷贝列表', insertText: 'copy()' },
    { label: 'index', kind: 'Method', snippet: true, detail: '查找元素下标', insertText: 'index(${1:x})' },
    { label: 'count', kind: 'Method', snippet: true, detail: '统计出现次数', insertText: 'count(${1:x})' },
  ],
  str: [
    { label: 'split', kind: 'Method', snippet: true, detail: '按分隔符切分', insertText: 'split(${1})' },
    { label: 'strip', kind: 'Method', detail: '去除首尾空白', insertText: 'strip()' },
    { label: 'join', kind: 'Method', snippet: true, detail: '拼接字符串列表', insertText: 'join(${1:parts})' },
    { label: 'startswith', kind: 'Method', snippet: true, detail: '判断前缀', insertText: 'startswith(${1:prefix})' },
    { label: 'endswith', kind: 'Method', snippet: true, detail: '判断后缀', insertText: 'endswith(${1:suffix})' },
    { label: 'find', kind: 'Method', snippet: true, detail: '查找子串下标', insertText: 'find(${1:sub})' },
    { label: 'replace', kind: 'Method', snippet: true, detail: '替换子串', insertText: 'replace(${1:old}, ${2:new})' },
    { label: 'isdigit', kind: 'Method', detail: '是否全数字', insertText: 'isdigit()' },
    { label: 'isalpha', kind: 'Method', detail: '是否全字母', insertText: 'isalpha()' },
    { label: 'isalnum', kind: 'Method', detail: '是否字母或数字', insertText: 'isalnum()' },
    { label: 'lower', kind: 'Method', detail: '转小写', insertText: 'lower()' },
    { label: 'upper', kind: 'Method', detail: '转大写', insertText: 'upper()' },
  ],
  node: [
    { label: 'val', kind: 'Field', detail: '节点值' },
    { label: 'next', kind: 'Field', detail: '链表下一节点' },
    { label: 'left', kind: 'Field', detail: '二叉树左子节点' },
    { label: 'right', kind: 'Field', detail: '二叉树右子节点' },
  ],
};

const JAVA_MEMBERS = {
  System: [
    { label: 'out', kind: 'Field', detail: 'PrintStream 标准输出流' },
    { label: 'in', kind: 'Field', detail: 'InputStream 标准输入流' },
    { label: 'arraycopy', kind: 'Method', snippet: true, detail: '高效数组拷贝', insertText: 'arraycopy(${1:src}, ${2:0}, ${3:dest}, ${4:0}, ${5:len});' },
  ],
  'System.out': [
    { label: 'println', kind: 'Method', snippet: true, detail: '输出并换行', insertText: 'println(${1});' },
    { label: 'print', kind: 'Method', snippet: true, detail: '输出不换行', insertText: 'print(${1});' },
    { label: 'printf', kind: 'Method', snippet: true, detail: '格式化输出', insertText: 'printf("${1:%d\\n}", ${2:x});' },
  ],
  Arrays: [
    { label: 'sort', kind: 'Method', snippet: true, detail: '数组排序 O(n log n)', insertText: 'sort(${1:nums});' },
    { label: 'fill', kind: 'Method', snippet: true, detail: '数组填充', insertText: 'fill(${1:arr}, ${2:0});' },
    { label: 'binarySearch', kind: 'Method', snippet: true, detail: '有序数组二分查找', insertText: 'binarySearch(${1:nums}, ${2:target})' },
    { label: 'copyOf', kind: 'Method', snippet: true, detail: '拷贝并指定新长度', insertText: 'copyOf(${1:nums}, ${2:len})' },
    { label: 'copyOfRange', kind: 'Method', snippet: true, detail: '拷贝区间 [from, to)', insertText: 'copyOfRange(${1:nums}, ${2:from}, ${3:to})' },
    { label: 'asList', kind: 'Method', snippet: true, detail: '转为 List', insertText: 'asList(${1})' },
    { label: 'toString', kind: 'Method', snippet: true, detail: '数组转字符串', insertText: 'toString(${1:arr})' },
  ],
  Collections: [
    { label: 'sort', kind: 'Method', snippet: true, detail: '集合排序 O(n log n)', insertText: 'sort(${1:list});' },
    { label: 'reverse', kind: 'Method', snippet: true, detail: '反转集合 O(n)', insertText: 'reverse(${1:list});' },
    { label: 'max', kind: 'Method', snippet: true, detail: '集合最大值', insertText: 'max(${1:list})' },
    { label: 'min', kind: 'Method', snippet: true, detail: '集合最小值', insertText: 'min(${1:list})' },
    { label: 'swap', kind: 'Method', snippet: true, detail: '交换元素', insertText: 'swap(${1:list}, ${2:i}, ${3:j});' },
  ],
  Math: [
    { label: 'max', kind: 'Method', snippet: true, detail: '较大值', insertText: 'max(${1:a}, ${2:b})' },
    { label: 'min', kind: 'Method', snippet: true, detail: '较小值', insertText: 'min(${1:a}, ${2:b})' },
    { label: 'abs', kind: 'Method', snippet: true, detail: '绝对值', insertText: 'abs(${1:x})' },
    { label: 'pow', kind: 'Method', snippet: true, detail: '幂运算 (double)', insertText: 'pow(${1:a}, ${2:b})' },
    { label: 'sqrt', kind: 'Method', snippet: true, detail: '平方根', insertText: 'sqrt(${1:x})' },
  ],
  Integer: [
    { label: 'parseInt', kind: 'Method', snippet: true, detail: '字符串转 int', insertText: 'parseInt(${1:s})' },
    { label: 'MAX_VALUE', kind: 'Constant', detail: '2147483647' },
    { label: 'MIN_VALUE', kind: 'Constant', detail: '-2147483648' },
    { label: 'compare', kind: 'Method', snippet: true, detail: '安全比较两 int（防溢出）', insertText: 'compare(${1:a}, ${2:b})' },
    { label: 'bitCount', kind: 'Method', snippet: true, detail: '二进制 1 的个数', insertText: 'bitCount(${1:n})' },
  ],
  Scanner: [
    { label: 'nextInt', kind: 'Method', detail: '读取下一个 int', insertText: 'nextInt()' },
    { label: 'nextLong', kind: 'Method', detail: '读取下一个 long', insertText: 'nextLong()' },
    { label: 'nextDouble', kind: 'Method', detail: '读取下一个 double', insertText: 'nextDouble()' },
    { label: 'next', kind: 'Method', detail: '读取下一个空白分隔词', insertText: 'next()' },
    { label: 'nextLine', kind: 'Method', detail: '读取整行（含空格）', insertText: 'nextLine()' },
    { label: 'hasNextInt', kind: 'Method', detail: '是否还有下一个 int', insertText: 'hasNextInt()' },
    { label: 'hasNext', kind: 'Method', detail: '是否还有下一个 token', insertText: 'hasNext()' },
    { label: 'hasNextLine', kind: 'Method', detail: '是否还有下一行', insertText: 'hasNextLine()' },
  ],
  BufferedReader: [
    { label: 'readLine', kind: 'Method', detail: '读取一行文本（EOF 返回 null）', insertText: 'readLine()' },
  ],
  StringTokenizer: [
    { label: 'nextToken', kind: 'Method', detail: '读取下一个分词', insertText: 'nextToken()' },
    { label: 'hasMoreTokens', kind: 'Method', detail: '是否还有剩余分词', insertText: 'hasMoreTokens()' },
  ],
  StringBuilder: [
    { label: 'append', kind: 'Method', snippet: true, detail: '追加内容', insertText: 'append(${1})' },
    { label: 'toString', kind: 'Method', detail: '转为 String', insertText: 'toString()' },
    { label: 'length', kind: 'Method', detail: '当前长度', insertText: 'length()' },
    { label: 'reverse', kind: 'Method', detail: '原地反转', insertText: 'reverse()' },
    { label: 'deleteCharAt', kind: 'Method', snippet: true, detail: '删除指定下标字符', insertText: 'deleteCharAt(${1:i})' },
    { label: 'charAt', kind: 'Method', snippet: true, detail: '获取指定下标字符', insertText: 'charAt(${1:i})' },
    { label: 'setLength', kind: 'Method', snippet: true, detail: '重置或截断长度', insertText: 'setLength(${1:0})' },
  ],
  Map: [
    { label: 'get', kind: 'Method', snippet: true, detail: '按键取值', insertText: 'get(${1:k})' },
    { label: 'getOrDefault', kind: 'Method', snippet: true, detail: '按键取值（无则默认）', insertText: 'getOrDefault(${1:k}, ${2:0})' },
    { label: 'put', kind: 'Method', snippet: true, detail: '写入键值对', insertText: 'put(${1:k}, ${2:v})' },
    { label: 'containsKey', kind: 'Method', snippet: true, detail: '是否包含键', insertText: 'containsKey(${1:k})' },
    { label: 'remove', kind: 'Method', snippet: true, detail: '移除键', insertText: 'remove(${1:k})' },
    { label: 'computeIfAbsent', kind: 'Method', snippet: true, detail: '缺省时创建集合', insertText: 'computeIfAbsent(${1:k}, x -> new ArrayList<>())' },
    { label: 'merge', kind: 'Method', snippet: true, detail: '合并计数', insertText: 'merge(${1:k}, 1, Integer::sum)' },
    { label: 'keySet', kind: 'Method', detail: '键集合', insertText: 'keySet()' },
    { label: 'values', kind: 'Method', detail: '值集合', insertText: 'values()' },
    { label: 'entrySet', kind: 'Method', detail: '键值对集合', insertText: 'entrySet()' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'isEmpty', kind: 'Method', detail: '是否为空', insertText: 'isEmpty()' },
  ],
  List: [
    { label: 'add', kind: 'Method', snippet: true, detail: '末尾添加', insertText: 'add(${1:x})' },
    { label: 'get', kind: 'Method', snippet: true, detail: '按索引读取', insertText: 'get(${1:i})' },
    { label: 'set', kind: 'Method', snippet: true, detail: '按索引修改', insertText: 'set(${1:i}, ${2:val})' },
    { label: 'remove', kind: 'Method', snippet: true, detail: '移除元素', insertText: 'remove(${1:i})' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'isEmpty', kind: 'Method', detail: '是否为空', insertText: 'isEmpty()' },
    { label: 'contains', kind: 'Method', snippet: true, detail: '是否包含', insertText: 'contains(${1:x})' },
    { label: 'clear', kind: 'Method', detail: '清空', insertText: 'clear()' },
  ],
  Deque: [
    { label: 'offer', kind: 'Method', snippet: true, detail: '队尾入队', insertText: 'offer(${1:x})' },
    { label: 'poll', kind: 'Method', detail: '队头出队', insertText: 'poll()' },
    { label: 'peek', kind: 'Method', detail: '查看队头', insertText: 'peek()' },
    { label: 'push', kind: 'Method', snippet: true, detail: '压栈', insertText: 'push(${1:x})' },
    { label: 'pop', kind: 'Method', detail: '弹栈', insertText: 'pop()' },
    { label: 'offerFirst', kind: 'Method', snippet: true, detail: '队头入队', insertText: 'offerFirst(${1:x})' },
    { label: 'offerLast', kind: 'Method', snippet: true, detail: '队尾入队', insertText: 'offerLast(${1:x})' },
    { label: 'pollFirst', kind: 'Method', detail: '队头出队', insertText: 'pollFirst()' },
    { label: 'pollLast', kind: 'Method', detail: '队尾出队', insertText: 'pollLast()' },
    { label: 'peekFirst', kind: 'Method', detail: '查看队头', insertText: 'peekFirst()' },
    { label: 'peekLast', kind: 'Method', detail: '查看队尾', insertText: 'peekLast()' },
    { label: 'isEmpty', kind: 'Method', detail: '是否为空', insertText: 'isEmpty()' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
  ],
  Set: [
    { label: 'add', kind: 'Method', snippet: true, detail: '添加元素', insertText: 'add(${1:x})' },
    { label: 'contains', kind: 'Method', snippet: true, detail: '判断是否包含', insertText: 'contains(${1:x})' },
    { label: 'remove', kind: 'Method', snippet: true, detail: '移除元素', insertText: 'remove(${1:x})' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'isEmpty', kind: 'Method', detail: '是否为空', insertText: 'isEmpty()' },
  ],
  String: [
    { label: 'length', kind: 'Method', detail: '字符串长度', insertText: 'length()' },
    { label: 'charAt', kind: 'Method', snippet: true, detail: '获取第 i 个字符', insertText: 'charAt(${1:i})' },
    { label: 'substring', kind: 'Method', snippet: true, detail: '截取子串 [begin, end)', insertText: 'substring(${1:0}, ${2:end})' },
    { label: 'toCharArray', kind: 'Method', detail: '转为 char[]', insertText: 'toCharArray()' },
    { label: 'split', kind: 'Method', snippet: true, detail: '按正则切分', insertText: 'split("${1: }")' },
    { label: 'equals', kind: 'Method', snippet: true, detail: '字符串内容相等判断', insertText: 'equals(${1:other})' },
    { label: 'indexOf', kind: 'Method', snippet: true, detail: '查找子串位置', insertText: 'indexOf(${1:sub})' },
    { label: 'trim', kind: 'Method', detail: '去除首尾空白', insertText: 'trim()' },
    { label: 'isEmpty', kind: 'Method', detail: '是否为空串', insertText: 'isEmpty()' },
  ],
};

const CPP_MEMBERS = {
  std: [
    { label: 'vector', kind: 'Class', snippet: true, detail: '动态数组', insertText: 'vector<${1:int}>' },
    { label: 'string', kind: 'Class', detail: '字符串' },
    { label: 'unordered_map', kind: 'Class', snippet: true, detail: '哈希表', insertText: 'unordered_map<${1:int}, ${2:int}>' },
    { label: 'unordered_set', kind: 'Class', snippet: true, detail: '哈希集合', insertText: 'unordered_set<${1:int}>' },
    { label: 'priority_queue', kind: 'Class', snippet: true, detail: '优先队列', insertText: 'priority_queue<${1:int}>' },
    { label: 'queue', kind: 'Class', snippet: true, detail: '队列', insertText: 'queue<${1:int}>' },
    { label: 'deque', kind: 'Class', snippet: true, detail: '双端队列', insertText: 'deque<${1:int}>' },
    { label: 'sort', kind: 'Function', snippet: true, detail: '排序 O(n log n)', insertText: 'sort(${1:v}.begin(), ${1:v}.end())' },
    { label: 'max', kind: 'Function', snippet: true, detail: '较大值', insertText: 'max(${1:a}, ${2:b})' },
    { label: 'min', kind: 'Function', snippet: true, detail: '较小值', insertText: 'min(${1:a}, ${2:b})' },
    { label: 'swap', kind: 'Function', snippet: true, detail: '交换两值', insertText: 'swap(${1:a}, ${2:b})' },
    { label: 'to_string', kind: 'Function', snippet: true, detail: '数字转字符串', insertText: 'to_string(${1:x})' },
    { label: 'stoi', kind: 'Function', snippet: true, detail: '字符串转 int', insertText: 'stoi(${1:s})' },
    { label: 'stoll', kind: 'Function', snippet: true, detail: '字符串转 long long', insertText: 'stoll(${1:s})' },
  ],
  vector: [
    { label: 'push_back', kind: 'Method', snippet: true, detail: '尾部追加 O(1)', insertText: 'push_back(${1:x})' },
    { label: 'emplace_back', kind: 'Method', snippet: true, detail: '尾部原地构造 O(1)', insertText: 'emplace_back(${1:x})' },
    { label: 'pop_back', kind: 'Method', detail: '尾部弹出 O(1)', insertText: 'pop_back()' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'empty', kind: 'Method', detail: '是否为空', insertText: 'empty()' },
    { label: 'back', kind: 'Method', detail: '尾部元素引用', insertText: 'back()' },
    { label: 'front', kind: 'Method', detail: '头部元素引用', insertText: 'front()' },
    { label: 'begin', kind: 'Method', detail: '起始迭代器', insertText: 'begin()' },
    { label: 'end', kind: 'Method', detail: '尾后迭代器', insertText: 'end()' },
    { label: 'resize', kind: 'Method', snippet: true, detail: '调整大小', insertText: 'resize(${1:n})' },
    { label: 'reserve', kind: 'Method', snippet: true, detail: '预分配容量', insertText: 'reserve(${1:n})' },
    { label: 'clear', kind: 'Method', detail: '清空元素', insertText: 'clear()' },
  ],
  string: [
    { label: 'size', kind: 'Method', detail: '长度', insertText: 'size()' },
    { label: 'empty', kind: 'Method', detail: '是否为空', insertText: 'empty()' },
    { label: 'push_back', kind: 'Method', snippet: true, detail: '追加字符', insertText: 'push_back(${1:c})' },
    { label: 'pop_back', kind: 'Method', detail: '弹出末尾字符', insertText: 'pop_back()' },
    { label: 'substr', kind: 'Method', snippet: true, detail: 'substr(pos, len)', insertText: 'substr(${1:pos}, ${2:len})' },
    { label: 'find', kind: 'Method', snippet: true, detail: '查找子串/字符', insertText: 'find(${1:sub})' },
    { label: 'back', kind: 'Method', detail: '末尾字符', insertText: 'back()' },
    { label: 'begin', kind: 'Method', detail: '起始迭代器', insertText: 'begin()' },
    { label: 'end', kind: 'Method', detail: '尾后迭代器', insertText: 'end()' },
  ],
  map: [
    { label: 'find', kind: 'Method', snippet: true, detail: '查找键返回迭代器', insertText: 'find(${1:k})' },
    { label: 'count', kind: 'Method', snippet: true, detail: '判断键是否存在 (0/1)', insertText: 'count(${1:k})' },
    { label: 'emplace', kind: 'Method', snippet: true, detail: '原地插入键值对', insertText: 'emplace(${1:k}, ${2:v})' },
    { label: 'erase', kind: 'Method', snippet: true, detail: '删除键', insertText: 'erase(${1:k})' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'empty', kind: 'Method', detail: '是否为空', insertText: 'empty()' },
    { label: 'begin', kind: 'Method', detail: '起始迭代器', insertText: 'begin()' },
    { label: 'end', kind: 'Method', detail: '尾后迭代器', insertText: 'end()' },
  ],
  set: [
    { label: 'insert', kind: 'Method', snippet: true, detail: '插入元素', insertText: 'insert(${1:x})' },
    { label: 'erase', kind: 'Method', snippet: true, detail: '删除元素', insertText: 'erase(${1:x})' },
    { label: 'count', kind: 'Method', snippet: true, detail: '判断是否存在 (0/1)', insertText: 'count(${1:x})' },
    { label: 'find', kind: 'Method', snippet: true, detail: '查找元素', insertText: 'find(${1:x})' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'empty', kind: 'Method', detail: '是否为空', insertText: 'empty()' },
  ],
  queue: [
    { label: 'push', kind: 'Method', snippet: true, detail: '入队', insertText: 'push(${1:x})' },
    { label: 'emplace', kind: 'Method', snippet: true, detail: '原地入队', insertText: 'emplace(${1:x})' },
    { label: 'pop', kind: 'Method', detail: '出队', insertText: 'pop()' },
    { label: 'front', kind: 'Method', detail: '队头元素', insertText: 'front()' },
    { label: 'back', kind: 'Method', detail: '队尾元素', insertText: 'back()' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'empty', kind: 'Method', detail: '是否为空', insertText: 'empty()' },
  ],
  pq: [
    { label: 'push', kind: 'Method', snippet: true, detail: '入堆/入栈', insertText: 'push(${1:x})' },
    { label: 'emplace', kind: 'Method', snippet: true, detail: '原地构造插入', insertText: 'emplace(${1:x})' },
    { label: 'pop', kind: 'Method', detail: '弹出堆顶/栈顶', insertText: 'pop()' },
    { label: 'top', kind: 'Method', detail: '查看堆顶/栈顶', insertText: 'top()' },
    { label: 'size', kind: 'Method', detail: '元素数量', insertText: 'size()' },
    { label: 'empty', kind: 'Method', detail: '是否为空', insertText: 'empty()' },
  ],
  node: [
    { label: 'val', kind: 'Field', detail: '节点值' },
    { label: 'next', kind: 'Field', detail: '链表下一节点指针' },
    { label: 'left', kind: 'Field', detail: '二叉树左子节点指针' },
    { label: 'right', kind: 'Field', detail: '二叉树右子节点指针' },
  ],
};

const GO_MEMBERS = {
  fmt: [
    { label: 'Println', kind: 'Function', snippet: true, detail: '标准输出并换行', insertText: 'Println(${1})' },
    { label: 'Printf', kind: 'Function', snippet: true, detail: '格式化输出', insertText: 'Printf("${1:%d\\n}", ${2:x})' },
    { label: 'Fscan', kind: 'Function', snippet: true, detail: '从 reader 读取', insertText: 'Fscan(${1:in}, &${2:x})' },
    { label: 'Fprintln', kind: 'Function', snippet: true, detail: '向 writer 输出并换行', insertText: 'Fprintln(${1:out}, ${2})' },
    { label: 'Fprintf', kind: 'Function', snippet: true, detail: '向 writer 格式化输出', insertText: 'Fprintf(${1:out}, "${2:%d\\n}", ${3:x})' },
  ],
  sort: [
    { label: 'Ints', kind: 'Function', snippet: true, detail: '[]int 升序排序', insertText: 'Ints(${1:nums})' },
    { label: 'Strings', kind: 'Function', snippet: true, detail: '[]string 升序排序', insertText: 'Strings(${1:strs})' },
    { label: 'Slice', kind: 'Function', snippet: true, detail: '自定义切片排序', insertText: 'Slice(${1:nums}, func(i, j int) bool { return ${1:nums}[i] < ${1:nums}[j] })' },
    { label: 'SearchInts', kind: 'Function', snippet: true, detail: '有序 []int 二分下界', insertText: 'SearchInts(${1:nums}, ${2:target})' },
  ],
  slices: [
    { label: 'Sort', kind: 'Function', snippet: true, detail: '泛型切片排序', insertText: 'Sort(${1:nums})' },
    { label: 'Reverse', kind: 'Function', snippet: true, detail: '原地反转切片', insertText: 'Reverse(${1:nums})' },
    { label: 'Max', kind: 'Function', snippet: true, detail: '切片最大值', insertText: 'Max(${1:nums})' },
    { label: 'Min', kind: 'Function', snippet: true, detail: '切片最小值', insertText: 'Min(${1:nums})' },
    { label: 'BinarySearch', kind: 'Function', snippet: true, detail: '泛型二分查找', insertText: 'BinarySearch(${1:nums}, ${2:target})' },
  ],
  strings: [
    { label: 'Split', kind: 'Function', snippet: true, detail: '按分隔符切分', insertText: 'Split(${1:s}, "${2: }")' },
    { label: 'Fields', kind: 'Function', snippet: true, detail: '按空白切分', insertText: 'Fields(${1:s})' },
    { label: 'Join', kind: 'Function', snippet: true, detail: '拼接字符串切片', insertText: 'Join(${1:parts}, "${2: }")' },
    { label: 'TrimSpace', kind: 'Function', snippet: true, detail: '去除首尾空白', insertText: 'TrimSpace(${1:s})' },
    { label: 'Builder', kind: 'Struct', detail: '高效字符串拼接器' },
  ],
  strconv: [
    { label: 'Atoi', kind: 'Function', snippet: true, detail: 'string -> (int, error)', insertText: 'Atoi(${1:s})' },
    { label: 'Itoa', kind: 'Function', snippet: true, detail: 'int -> string', insertText: 'Itoa(${1:n})' },
  ],
  math: [
    { label: 'MaxInt', kind: 'Constant', detail: 'int 最大值' },
    { label: 'MinInt', kind: 'Constant', detail: 'int 最小值' },
    { label: 'MaxInt32', kind: 'Constant', detail: 'int32 最大值' },
    { label: 'MinInt32', kind: 'Constant', detail: 'int32 最小值' },
  ],
  bufio: [
    { label: 'NewReader', kind: 'Function', snippet: true, detail: '缓冲读取器', insertText: 'NewReader(os.Stdin)' },
    { label: 'NewWriter', kind: 'Function', snippet: true, detail: '缓冲写入器', insertText: 'NewWriter(os.Stdout)' },
    { label: 'NewScanner', kind: 'Function', snippet: true, detail: '按行/分词扫描器', insertText: 'NewScanner(os.Stdin)' },
  ],
};

function inferMemberDefs(lang, code, prefix, trigger) {
  const clean = prefix.trim();
  if (lang === 'python') {
    if (PY_MEMBERS[clean]) return PY_MEMBERS[clean];
    const esc = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${esc}\\s*=\\s*deque\\b`).test(code)) return PY_MEMBERS.deque;
    if (new RegExp(`\\b${esc}\\s*=\\s*(defaultdict|Counter|\\{)`).test(code)) return PY_MEMBERS.dict;
    if (new RegExp(`\\b${esc}\\s*=\\s*set\\s*\\(`).test(code)) return PY_MEMBERS.set;
    if (new RegExp(`\\b${esc}\\s*=\\s*(\\[|list\\s*\\()`).test(code)) return PY_MEMBERS.list;
    if (new RegExp(`\\b${esc}\\s*=\\s*(['"]|str\\s*\\()`).test(code)) return PY_MEMBERS.str;
    if (/^(node|cur|curr|head|root|dummy|prev|nxt|left|right|p|q)$/i.test(clean) && /(ListNode|TreeNode)/.test(code)) {
      return PY_MEMBERS.node;
    }
    return [...PY_MEMBERS.list.slice(0, 5), ...PY_MEMBERS.dict.slice(0, 4), ...PY_MEMBERS.str.slice(0, 4)];
  }
  if (lang === 'java') {
    if (JAVA_MEMBERS[clean]) return JAVA_MEMBERS[clean];
    const esc = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const decl = code.match(new RegExp(`\\b(Scanner|BufferedReader|StringTokenizer|StringBuilder|HashMap|TreeMap|Map|HashSet|TreeSet|Set|ArrayList|LinkedList|List|ArrayDeque|Deque|Queue|PriorityQueue|String)(?:<[^>]*>)?\\s+${esc}\\b`));
    if (decl) {
      const t = decl[1];
      if (t === 'HashMap' || t === 'TreeMap' || t === 'Map') return JAVA_MEMBERS.Map;
      if (t === 'HashSet' || t === 'TreeSet' || t === 'Set') return JAVA_MEMBERS.Set;
      if (t === 'ArrayList' || t === 'List') return JAVA_MEMBERS.List;
      if (t === 'ArrayDeque' || t === 'Deque' || t === 'Queue' || t === 'LinkedList' || t === 'PriorityQueue') return JAVA_MEMBERS.Deque;
      if (JAVA_MEMBERS[t]) return JAVA_MEMBERS[t];
    }
    if (new RegExp(`\\b${esc}\\s*=\\s*new\\s+(Scanner|BufferedReader|StringTokenizer|StringBuilder|HashMap|TreeMap|HashSet|ArrayList|ArrayDeque|PriorityQueue)\\b`).test(code)) {
      const m = code.match(new RegExp(`\\b${esc}\\s*=\\s*new\\s+(Scanner|BufferedReader|StringTokenizer|StringBuilder|HashMap|TreeMap|HashSet|ArrayList|ArrayDeque|PriorityQueue)\\b`));
      if (m) {
        const t = m[1];
        if (t === 'HashMap' || t === 'TreeMap') return JAVA_MEMBERS.Map;
        if (t === 'HashSet') return JAVA_MEMBERS.Set;
        if (t === 'ArrayList') return JAVA_MEMBERS.List;
        if (t === 'ArrayDeque' || t === 'PriorityQueue') return JAVA_MEMBERS.Deque;
        if (JAVA_MEMBERS[t]) return JAVA_MEMBERS[t];
      }
    }
    return null;
  }
  if (lang === 'cpp') {
    if (trigger === '::') {
      if (clean === 'std') return CPP_MEMBERS.std;
      return null;
    }
    if (trigger === '->') return CPP_MEMBERS.node;
    const esc = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const decl = code.match(new RegExp(`\\b(vector|string|unordered_map|map|unordered_set|set|queue|deque|priority_queue|stack)(?:<[^>]*>)?\\s+[&*]?\\s*${esc}\\b`));
    if (decl) {
      const t = decl[1];
      if (t === 'unordered_map' || t === 'map') return CPP_MEMBERS.map;
      if (t === 'unordered_set' || t === 'set') return CPP_MEMBERS.set;
      if (t === 'queue' || t === 'deque') return CPP_MEMBERS.queue;
      if (t === 'priority_queue' || t === 'stack') return CPP_MEMBERS.pq;
      if (CPP_MEMBERS[t]) return CPP_MEMBERS[t];
    }
    return CPP_MEMBERS.vector;
  }
  if (lang === 'go') {
    if (GO_MEMBERS[clean]) return GO_MEMBERS[clean];
    return null;
  }
  return null;
}

// ============================================================================
// Signature Help (Parameter Hints on `(` and `,`)
// ============================================================================

const SIGNATURES = {
  python: {
    range: { label: 'range(start, stop[, step])', params: ['start', 'stop', 'step'] },
    enumerate: { label: 'enumerate(iterable, start=0)', params: ['iterable', 'start=0'] },
    sorted: { label: 'sorted(iterable, *, key=None, reverse=False)', params: ['iterable', 'key=None', 'reverse=False'] },
    heappush: { label: 'heapq.heappush(heap, item)', params: ['heap', 'item'] },
    heappop: { label: 'heapq.heappop(heap)', params: ['heap'] },
    bisect_left: { label: 'bisect_left(a, x, lo=0, hi=len(a))', params: ['a', 'x', 'lo=0', 'hi=len(a)'] },
    bisect_right: { label: 'bisect_right(a, x, lo=0, hi=len(a))', params: ['a', 'x', 'lo=0', 'hi=len(a)'] },
  },
  cpp: {
    sort: { label: 'std::sort(first, last[, comp])', params: ['first', 'last', 'comp'] },
    lower_bound: { label: 'std::lower_bound(first, last, val)', params: ['first', 'last', 'val'] },
    upper_bound: { label: 'std::upper_bound(first, last, val)', params: ['first', 'last', 'val'] },
    accumulate: { label: 'std::accumulate(first, last, init)', params: ['first', 'last', 'init'] },
    substr: { label: 'string::substr(pos=0, count=npos)', params: ['pos=0', 'count=npos'] },
  },
  java: {
    sort: { label: 'Arrays.sort(a[, fromIndex, toIndex])', params: ['a', 'fromIndex', 'toIndex'] },
    fill: { label: 'Arrays.fill(a, val)', params: ['a', 'val'] },
    binarySearch: { label: 'Arrays.binarySearch(a, key)', params: ['a', 'key'] },
    substring: { label: 'String.substring(beginIndex[, endIndex])', params: ['beginIndex', 'endIndex'] },
    getOrDefault: { label: 'Map.getOrDefault(key, defaultValue)', params: ['key', 'defaultValue'] },
  },
  go: {
    Slice: { label: 'sort.Slice(x any, less func(i, j int) bool)', params: ['x', 'less'] },
    Fscan: { label: 'fmt.Fscan(r io.Reader, a ...any)', params: ['r', 'a...'] },
    Fprintln: { label: 'fmt.Fprintln(w io.Writer, a ...any)', params: ['w', 'a...'] },
  },
};

function registerHover(monaco, lang) {
  monaco.languages.registerHoverProvider(lang, {
    provideHover(model, position) {
      const word = model.getWordAtPosition(position);
      if (!word) return null;
      const entry = HOVER_DOCS[word.word];
      if (!entry) return null;
      return {
        range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn),
        contents: [
          { value: `\`${entry.sig}\`` },
          { value: entry.desc },
        ],
      };
    },
  });
}

function registerSignatureHelp(monaco, lang) {
  const table = SIGNATURES[lang];
  if (!table) return;
  monaco.languages.registerSignatureHelpProvider(lang, {
    signatureHelpTriggerCharacters: ['(', ','],
    provideSignatureHelp(model, position) {
      const line = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
      // 向上找最近未闭合的 `(` 及其前面的函数名
      let depth = 0;
      let commas = 0;
      let openIdx = -1;
      for (let i = line.length - 1; i >= 0; i--) {
        const ch = line[i];
        if (ch === ')') depth++;
        else if (ch === '(') {
          if (depth === 0) {
            openIdx = i;
            break;
          }
          depth--;
        } else if (ch === ',' && depth === 0) {
          commas++;
        }
      }
      if (openIdx < 0) return null;
      const fnMatch = line.slice(0, openIdx).match(/([A-Za-z_]\w*)\s*$/);
      if (!fnMatch) return null;
      const sig = table[fnMatch[1]];
      if (!sig) return null;
      return {
        value: {
          signatures: [
            {
              label: sig.label,
              parameters: sig.params.map((p) => ({ label: p })),
            },
          ],
          activeSignature: 0,
          activeParameter: Math.min(commas, sig.params.length - 1),
        },
        dispose() {},
      };
    },
  });
}

export function registerAlgoIntelliSense(monaco) {
  if (registeredMonaco.has(monaco)) return;
  registeredMonaco.add(monaco);

  const registerLang = (lang, defs, triggers = ['.', '@']) => {
    monaco.languages.registerCompletionItemProvider(lang, {
      triggerCharacters: triggers,
      provideCompletionItems(model, position) {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const beforeCursor = model.getLineContent(position.lineNumber).slice(0, word.startColumn - 1);
        const memberMatch =
          lang === 'cpp'
            ? beforeCursor.match(/([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)(::|->|\.)\s*$/)
            : beforeCursor.match(/([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)(\.)\s*$/);

        if (memberMatch) {
          const [, prefix, trigger] = memberMatch;
          const members = inferMemberDefs(lang, model.getValue(), prefix, trigger);
          if (members && members.length) {
            return { suggestions: makeItems(monaco, range, members) };
          }
          return { suggestions: [] };
        }

        return { suggestions: makeItems(monaco, range, defs) };
      },
    });
    registerHover(monaco, lang);
    registerSignatureHelp(monaco, lang);
  };

  registerLang('python', PYTHON_ITEMS, ['.', '@']);
  registerLang('cpp', CPP_ITEMS, ['.', ':', '>']);
  registerLang('javascript', JS_ITEMS, ['.']);
  registerLang('java', JAVA_ITEMS, ['.']);
  registerLang('go', GO_ITEMS, ['.']);
  registerLang('c', [
    { label: 'scanf', kind: 'Function', insertText: 'scanf("%d", &${1:n});', snippet: true, doc: '读入一个 int' },
    { label: 'printf', kind: 'Function', insertText: 'printf("%d\\n", ${1:ans});', snippet: true, doc: '输出一个整数并换行' },
    { label: 'fori', kind: 'Snippet', insertText: 'for (int ${1:i} = 0; $1 < ${2:n}; ++$1) {\n    $0\n}', snippet: true, doc: '下标循环' },
    { label: 'calloc', kind: 'Snippet', insertText: 'int *${1:nums} = calloc(${2:n}, sizeof(*$1));', snippet: true, doc: '分配并清零整型数组，使用完调用 free' },
  ], []);
  registerLang('rust', [
    { label: 'readnum', kind: 'Snippet', insertText: 'let ${1:n}: ${2:usize} = tokens.next().unwrap().parse().unwrap();', snippet: true, doc: '从 ACM 模板的 tokens 读入一个数' },
    { label: 'readvec', kind: 'Snippet', insertText: 'let ${1:nums}: Vec<${2:i32}> = tokens.by_ref().take(${3:n}).map(|s| s.parse().unwrap()).collect();', snippet: true, doc: '读入 n 个数，保留后续输入' },
    { label: 'println!', kind: 'Function', insertText: 'println!("{}", ${1:ans});', snippet: true, doc: '输出答案并换行' },
    { label: 'fori', kind: 'Snippet', insertText: 'for ${1:i} in 0..${2:n} {\n    $0\n}', snippet: true, doc: '遍历左闭右开区间' },
  ], []);
  registerLang('swift', [
    { label: 'readLine()', kind: 'Function', insertText: 'readLine()', doc: '读取标准输入一行（String?）' },
    { label: 'print', kind: 'Function', insertText: 'print(${1:val})', snippet: true, doc: '输出到标准输出' },
    { label: 'fori', kind: 'Snippet', insertText: 'for ${1:i} in 0..<${2:n} {\n    $0\n}', snippet: true, doc: '下标区间循环' },
    { label: 'split', kind: 'Method', insertText: 'split(separator: " ")', doc: '按分隔符拆分字符串' },
    { label: 'compactMap', kind: 'Method', insertText: 'compactMap { Int($0) }', doc: '转换为整数数组' },
    { label: 'Array', kind: 'Class', insertText: 'Array(repeating: ${1:0}, count: ${2:n})', snippet: true, doc: '初始化定长数组' },
    { label: 'Dictionary', kind: 'Class', insertText: '[${1:Int}: ${2:Int}]()', snippet: true, doc: '哈希字典' },
    { label: 'Set', kind: 'Class', insertText: 'Set<${1:Int}>()', snippet: true, doc: '哈希集合' },
  ], ['.']);
}
