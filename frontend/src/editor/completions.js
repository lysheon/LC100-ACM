// 为非内置语言服务的七种语言提供轻量补全（关键字、常用标准库/API、成员与片段）。
// JS/TS 直接使用 Monaco 内置 TypeScript 语言服务。

const words = text => text.trim().split(/\s+/).filter(Boolean);

const LANG_DATA = {
  python: {
    triggers: ['.'],
    lineComment: /^\s*#/,
    keywords: words(`
      and as assert async await break class continue def del elif else except finally for
      from global if import in is lambda nonlocal not or pass raise return try while with
      yield True False None
    `),
    globals: words(`
      abs all any bin bool bytes chr dict divmod enumerate filter float frozenset getattr
      hasattr hex input int isinstance iter len list map max min next oct open ord pow
      print range repr reversed round set setattr slice sorted str sum tuple type zip
      collections deque defaultdict Counter heapq heappush heappop heapify nlargest nsmallest
      bisect bisect_left bisect_right insort insort_left insort_right math gcd lcm isqrt
      sqrt ceil floor inf nan log log2 log10 factorial comb perm functools cache lru_cache
      cmp_to_key reduce itertools accumulate permutations combinations product groupby chain
      sys stdin stdout setrecursionlimit re string ascii_lowercase ascii_uppercase digits
      List Dict Set Tuple Optional Any Union Iterable Callable
    `),
    members: words(`
      append appendleft pop popleft extend insert remove index count sort reverse clear copy
      get keys values items setdefault update popitem add discard union intersection difference
      split rsplit splitlines strip lstrip rstrip join replace find rfind startswith endswith
      lower upper title isdigit isalpha isalnum isspace islower isupper zfill format encode
      decode bit_length bit_count most_common read readline readlines write writelines
    `),
    snippets: [
      { label: 'def', body: 'def ${1:func}(${2:args}):\n    ${0:pass}', doc: '定义函数' },
      { label: 'for', body: 'for ${1:x} in ${2:items}:\n    ${0:pass}', doc: 'for 循环' },
      {
        label: 'fore',
        body: 'for ${1:i}, ${2:x} in enumerate(${3:items}):\n    ${0:pass}',
        doc: 'enumerate 遍历',
      },
      {
        label: 'forr',
        body: 'for ${1:i} in range(${2:n}):\n    ${0:pass}',
        doc: 'range 循环',
      },
      {
        label: 'ifmain',
        body: "if __name__ == '__main__':\n    ${0:main()}",
        doc: '主入口',
      },
    ],
  },
  cpp: {
    triggers: ['.', ':', '>'],
    lineComment: /^\s*\/\//,
    keywords: words(`
      auto bool break case catch char class const constexpr continue default delete do double
      else enum explicit extern false float for friend goto if inline int long mutable namespace
      new noexcept nullptr operator private protected public return short signed sizeof static
      struct switch template this throw true try typedef typename union unsigned using virtual
      void volatile while
    `),
    globals: words(`
      std vector string unordered_map unordered_set map set multiset multimap queue deque stack
      priority_queue pair tuple array bitset function optional variant list forward_list
      numeric_limits greater less size_t ssize_t int64_t uint64_t INT_MAX INT_MIN LLONG_MAX
      LLONG_MIN LONG_MAX LONG_MIN cin cout cerr endl ios sort stable_sort partial_sort
      nth_element reverse rotate lower_bound upper_bound binary_search equal_range min max
      minmax swap fill copy accumulate partial_sum iota gcd lcm abs llabs sqrt pow ceil floor
      unique next_permutation prev_permutation to_string stoi stoll stod isdigit isalpha
      isalnum isspace tolower toupper make_pair make_tuple move tie distance advance
      max_element min_element find find_if count count_if all_of any_of none_of ListNode
      TreeNode
    `),
    members: words(`
      push_back emplace_back pop_back push_front pop_front push pop top front back size length
      empty clear resize reserve assign shrink_to_fit begin end rbegin rend cbegin cend find
      rfind count contains insert emplace erase lower_bound upper_bound equal_range substr
      append compare c_str data first second sync_with_stdio tie fixed setprecision max min
      val left right next prev
    `),
    snippets: [
      {
        label: 'for',
        body: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ++${1:i}) {\n    ${0}\n}',
        doc: 'for 循环',
      },
      { label: 'forr', body: 'for (auto& ${1:x} : ${2:container}) {\n    ${0}\n}', doc: '范围 for 循环' },
      {
        label: 'fastio',
        body: 'ios::sync_with_stdio(false);\ncin.tie(nullptr);',
        doc: '加速标准输入输出',
      },
    ],
  },
  c: {
    triggers: ['.', '>'],
    lineComment: /^\s*\/\//,
    keywords: words(`
      auto break case char const continue default do double else enum extern float for goto if
      inline int long register restrict return short signed sizeof static struct switch typedef
      union unsigned void volatile while bool true false NULL
    `),
    globals: words(`
      size_t ssize_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t INT_MAX
      INT_MIN LLONG_MAX LLONG_MIN printf scanf fprintf fscanf sprintf sscanf fgets puts getchar
      putchar malloc calloc realloc free qsort bsearch memcpy memmove memset memcmp strlen
      strcmp strncmp strcpy strncpy strcat strncat strchr strrchr strstr strtok atoi atol atoll
      strtol strtoll strtod abs labs llabs fabs sqrt ceil floor pow fmax fmin isdigit isalpha
      isalnum isspace tolower toupper returnSize returnColumnSizes ListNode TreeNode
    `),
    members: words(`val left right next prev data size len capacity`),
    snippets: [
      {
        label: 'for',
        body: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ++${1:i}) {\n    ${0}\n}',
        doc: 'for 循环',
      },
      { label: 'if', body: 'if (${1:cond}) {\n    ${0}\n}', doc: 'if 分支' },
    ],
  },
  java: {
    triggers: ['.'],
    lineComment: /^\s*\/\//,
    keywords: words(`
      abstract boolean break byte case catch char class continue default do double else enum
      extends final finally float for if implements import instanceof int interface long new
      null package private protected public return short static super switch synchronized this
      throw throws true try var void while
    `),
    globals: words(`
      String StringBuilder StringBuffer Object Integer Long Double Float Short Byte Character
      Boolean Math Arrays Collections List ArrayList LinkedList Map HashMap LinkedHashMap
      TreeMap Set HashSet LinkedHashSet TreeSet Queue Deque ArrayDeque PriorityQueue Stack
      Optional Comparator Objects BufferedReader InputStreamReader StringTokenizer PrintWriter
      OutputStreamWriter BufferedWriter Scanner System IOException ListNode TreeNode
      MAX_VALUE MIN_VALUE
    `),
    members: words(`
      length size isEmpty add addFirst addLast addAll offer offerFirst offerLast poll pollFirst
      pollLast peek peekFirst peekLast push pop get set put putIfAbsent getOrDefault
      computeIfAbsent computeIfPresent merge contains containsKey containsValue remove
      removeFirst removeLast clear keySet values entrySet getKey getValue charAt substring
      toCharArray indexOf lastIndexOf split trim strip replace replaceAll equals
      equalsIgnoreCase compareTo startsWith endsWith append deleteCharAt toString reverse
      sort fill copyOf copyOfRange binarySearch asList max min abs sqrt pow ceil floor round
      readLine nextToken hasMoreTokens println print printf flush parseInt parseLong valueOf
      out in err val left right next prev
    `),
    snippets: [
      {
        label: 'fori',
        body: 'for (int ${1:i} = 0; ${1:i} < ${2:n}; ${1:i}++) {\n    ${0}\n}',
        doc: 'for 循环',
      },
      { label: 'fore', body: 'for (${1:var} ${2:x} : ${3:items}) {\n    ${0}\n}', doc: '增强 for 循环' },
    ],
  },
  go: {
    triggers: ['.'],
    lineComment: /^\s*\/\//,
    keywords: words(`
      break case chan const continue default defer else fallthrough for func go goto if import
      interface map package range return select struct switch type var true false nil iota
    `),
    globals: words(`
      append cap clear close complex copy delete imag len make max min new panic print println
      real recover int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 uintptr byte rune
      string bool float32 float64 any error fmt bufio os io sort slices maps strings strconv
      bytes math heap unicode ListNode TreeNode
    `),
    members: words(`
      Println Printf Print Sprintf Sscanf Fprintln Fprintf Scan Scanf Scanln NewReader
      NewReaderSize NewWriter NewWriterSize NewScanner ReadString ReadBytes ReadLine ReadAll
      Flush Stdin Stdout Stderr Ints Strings Float64s Slice SliceStable Search SearchInts
      SearchStrings Sort SortFunc Reverse Contains Index IndexFunc Compare Equal Clone Split
      SplitN Fields Join TrimSpace TrimPrefix TrimSuffix HasPrefix HasSuffix Replace ReplaceAll
      ToLower ToUpper Builder WriteString WriteByte WriteRune String Bytes Atoi Itoa ParseInt
      ParseFloat FormatInt FormatFloat MaxInt MinInt MaxInt64 MinInt64 MaxFloat64 Abs Sqrt Pow
      Ceil Floor Init Push Pop Fix Remove IsDigit IsLetter IsSpace ToLower ToUpper Val Left
      Right Next Prev
    `),
    snippets: [
      { label: 'fori', body: 'for ${1:i} := 0; ${1:i} < ${2:n}; ${1:i}++ {\n    ${0}\n}', doc: 'for 循环' },
      { label: 'forr', body: 'for ${1:i}, ${2:v} := range ${3:items} {\n    ${0}\n}', doc: 'range 循环' },
      { label: 'iferr', body: 'if err != nil {\n    return ${0:err}\n}', doc: '错误检查' },
    ],
  },
  rust: {
    triggers: ['.', ':'],
    lineComment: /^\s*\/\//,
    keywords: words(`
      as async await break const continue crate dyn else enum extern false fn for if impl in
      let loop match mod move mut pub ref return self Self static struct super trait true type
      unsafe use where while
    `),
    globals: words(`
      Vec String str HashMap HashSet BTreeMap BTreeSet VecDeque BinaryHeap Option Some None
      Result Ok Err Box Rc RefCell Reverse Ordering i8 i16 i32 i64 i128 isize u8 u16 u32 u64
      u128 usize f32 f64 bool char println print format vec panic assert assert_eq assert_ne
      dbg todo std io cmp collections iter Read Write BufRead BufWriter stdin stdout ListNode
      TreeNode
    `),
    members: words(`
      push pop push_back push_front pop_back pop_front insert remove swap_remove get get_mut
      first last first_mut last_mut contains contains_key entry or_insert or_default
      or_insert_with and_modify len is_empty clear retain truncate resize sort sort_unstable
      sort_by sort_by_key reverse swap binary_search partition_point iter iter_mut into_iter
      map filter filter_map flat_map enumerate zip rev take skip chain fold reduce sum product
      max min max_by_key min_by_key any all find position collect unwrap unwrap_or
      unwrap_or_default unwrap_or_else expect ok_or as_ref as_mut as_bytes chars bytes lines
      split split_whitespace trim trim_start trim_end parse to_string to_owned clone borrow
      borrow_mut read_to_string read_line write_all flush new with_capacity from default MAX
      MIN Less Equal Greater val left right next
    `),
    snippets: [
      { label: 'for', body: 'for ${1:x} in ${2:items} {\n    ${0}\n}', doc: 'for 循环' },
      { label: 'match', body: 'match ${1:expr} {\n    ${2:pat} => ${0},\n}', doc: 'match 分支' },
      { label: 'iflet', body: 'if let Some(${1:v}) = ${2:opt} {\n    ${0}\n}', doc: 'if let Some' },
    ],
  },
  swift: {
    triggers: ['.'],
    lineComment: /^\s*\/\//,
    keywords: words(`
      as break case catch class continue default defer do else enum extension fallthrough false
      for func guard if import in init inout internal is let mutating nil operator override
      private protocol public repeat return self Self static struct subscript super switch
      throw throws true try typealias var where while
    `),
    globals: words(`
      Int Int64 UInt Double Float Bool String Character Array Dictionary Set Optional Any Void
      print readLine stride zip min max abs swap sqrt ceil floor pow Foundation ListNode
      TreeNode
    `),
    members: words(`
      count isEmpty append insert remove removeLast removeFirst removeAll popLast first last
      sorted sort reversed reverse contains firstIndex lastIndex map compactMap flatMap filter
      reduce enumerated prefix suffix dropFirst dropLast split components trimmingCharacters
      hasPrefix hasSuffix lowercased uppercased joined swapAt union intersection subtracting
      formUnion asciiValue utf8 unicodeScalars max min val left right next
    `),
    snippets: [
      { label: 'for', body: 'for ${1:x} in ${2:items} {\n    ${0}\n}', doc: 'for 循环' },
      { label: 'fori', body: 'for ${1:i} in 0..<${2:n} {\n    ${0}\n}', doc: '区间循环' },
      { label: 'guard', body: 'guard ${1:cond} else {\n    ${0:return}\n}', doc: 'guard 守卫' },
    ],
  },
};

function isMemberContext(linePrefix, triggers) {
  if (triggers.includes('.') && /\.\s*[A-Za-z0-9_]*$/.test(linePrefix)) return true;
  if (triggers.includes(':') && /::\s*[A-Za-z0-9_]*$/.test(linePrefix)) return true;
  if (triggers.includes('>') && /->\s*[A-Za-z0-9_]*$/.test(linePrefix)) return true;
  return false;
}

export function registerCompletions(monaco) {
  const { CompletionItemKind: Kind, CompletionItemInsertTextRule: Rule } = monaco.languages;

  for (const [lang, data] of Object.entries(LANG_DATA)) {
    monaco.languages.registerCompletionItemProvider(lang, {
      triggerCharacters: data.triggers,
      provideCompletionItems(model, position, context) {
        const linePrefix = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
        if (data.lineComment.test(linePrefix)) return { suggestions: [] };

        const trigger = context?.triggerCharacter;
        if (trigger === ':' && !linePrefix.endsWith('::')) return { suggestions: [] };
        if (trigger === '>' && !linePrefix.endsWith('->')) return { suggestions: [] };

        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };
        const seen = new Set();
        const suggestions = [];
        const push = (label, kind, extra) => {
          if (seen.has(label)) return;
          seen.add(label);
          suggestions.push({ label, kind, insertText: label, range, ...extra });
        };

        if (isMemberContext(linePrefix, data.triggers)) {
          for (const item of data.members) {
            push(item, Kind.Method, { sortText: '0' + item });
          }
          return { suggestions };
        }

        for (const item of data.globals) {
          push(item, Kind.Function, { sortText: '1' + item });
        }
        for (const item of data.keywords) {
          push(item, Kind.Keyword, { sortText: '2' + item });
        }
        for (const snippet of data.snippets) {
          push(snippet.label, Kind.Snippet, {
            insertText: snippet.body,
            insertTextRules: Rule.InsertAsSnippet,
            detail: snippet.doc,
            sortText: '3' + snippet.label,
          });
        }
        return { suggestions };
      },
    });
  }
}
