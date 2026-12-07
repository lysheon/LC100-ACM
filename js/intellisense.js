// VS Code 风格算法智能补全、ACM/算法代码片段（Snippets）与悬停文档提示（Hover）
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
  return defs.map((d) => ({
    label: d.label,
    kind: Kind[d.kind] ?? Kind.Function,
    insertText: d.insertText,
    insertTextRules: d.snippet ? SnippetRule : undefined,
    detail: d.detail,
    documentation: d.doc ? { value: d.doc } : undefined,
    sortText: d.sortText,
    range,
  }));
}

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
  // High-frequency APIs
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
  { label: 'enumerate', kind: 'Function', snippet: true, detail: '带下标遍历', insertText: 'for ${1:i}, ${2:x} in enumerate(${3:nums}):\n    $0' },
  { label: 'ListNode', kind: 'Class', snippet: true, detail: '链表节点 (val, next)', insertText: 'ListNode(${1:0}, ${2:head})' },
  { label: 'TreeNode', kind: 'Class', snippet: true, detail: '二叉树节点 (val, left, right)', insertText: 'TreeNode(${1:0})' },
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
  // High-frequency STL
  { label: 'vector', kind: 'Class', snippet: true, detail: 'std::vector<T>', insertText: 'vector<${1:int}> ${2:v};' },
  { label: 'vector2d', kind: 'Snippet', snippet: true, detail: '二维动态数组 m × n', insertText: 'vector<vector<${1:int}>> ${2:dp}(${3:m}, vector<${1:int}>(${4:n}, ${5:0}));' },
  { label: 'unordered_map', kind: 'Class', snippet: true, detail: '哈希表 · 平均 O(1)', insertText: 'unordered_map<${1:int}, ${2:int}> ${3:mp};' },
  { label: 'unordered_set', kind: 'Class', snippet: true, detail: '哈希集合 · 平均 O(1)', insertText: 'unordered_set<${1:int}> ${2:st};' },
  { label: 'priority_queue', kind: 'Class', snippet: true, detail: '大根堆 · O(log n)', insertText: 'priority_queue<${1:int}> ${2:pq};' },
  { label: 'min_heap', kind: 'Snippet', snippet: true, detail: '小根堆 priority_queue', insertText: 'priority_queue<${1:int}, vector<${1:int}>, greater<${1:int}>> ${2:pq};' },
  { label: 'sort', kind: 'Function', snippet: true, detail: 'O(n log n) 排序', insertText: 'sort(${1:nums}.begin(), ${1:nums}.end());' },
  { label: 'lower_bound', kind: 'Function', snippet: true, detail: 'O(log n) 首个 >= val', insertText: 'lower_bound(${1:nums}.begin(), ${1:nums}.end(), ${2:target})' },
  { label: 'upper_bound', kind: 'Function', snippet: true, detail: 'O(log n) 首个 > val', insertText: 'upper_bound(${1:nums}.begin(), ${1:nums}.end(), ${2:target})' },
  { label: 'INT_MAX', kind: 'Constant', detail: '2147483647 (<climits>)', insertText: 'INT_MAX' },
  { label: 'INT_MIN', kind: 'Constant', detail: '-2147483648 (<climits>)', insertText: 'INT_MIN' },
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
];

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

export function registerAlgoIntelliSense(monaco) {
  if (registeredMonaco.has(monaco)) return;
  registeredMonaco.add(monaco);

  const registerLang = (lang, defs) => {
    monaco.languages.registerCompletionItemProvider(lang, {
      triggerCharacters: ['.', '@'],
      provideCompletionItems(model, position) {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };
        return { suggestions: makeItems(monaco, range, defs) };
      },
    });
    registerHover(monaco, lang);
  };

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
  { label: 'HashMap', kind: 'Class', snippet: true, detail: 'java.util.HashMap', insertText: 'Map<${1:Integer}, ${2:Integer}> ${3:map} = new HashMap<>();' },
  { label: 'ArrayDeque', kind: 'Class', snippet: true, detail: '队列/栈首选 (O(1))', insertText: 'Deque<${1:Integer}> ${2:q} = new ArrayDeque<>();' },
  { label: 'PriorityQueue', kind: 'Class', snippet: true, detail: '小根堆 (O(log n))', insertText: 'PriorityQueue<${1:Integer}> ${2:pq} = new PriorityQueue<>();' },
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
  { label: 'sort.Slice', kind: 'Function', snippet: true, detail: '自定义切片排序 O(n log n)', insertText: 'sort.Slice(${1:nums}, func(i, j int) bool { return ${1:nums}[i] < ${1:nums}[j] })' },
  { label: 'makeMap', kind: 'Snippet', detail: '创建哈希表', insertText: '${1:mp} := make(map[${2:int}]${3:int})' },
];

  registerLang('python', PYTHON_ITEMS);
  registerLang('cpp', CPP_ITEMS);
  registerLang('javascript', JS_ITEMS);
  registerLang('java', JAVA_ITEMS);
  registerLang('go', GO_ITEMS);
}
