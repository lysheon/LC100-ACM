

// ---------- 链表/二叉树构造与序列化（Python 版，注入 Pyodide） ----------
const PY_PREAMBLE = `
import copy
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
def __build_list(arr):
    dummy = ListNode()
    cur = dummy
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
    return dummy.next
def __build_cycle(arr, pos):
    dummy = ListNode()
    cur = dummy
    nodes = []
    for v in arr:
        cur.next = ListNode(v)
        cur = cur.next
        nodes.append(cur)
    if 0 <= pos < len(nodes):
        cur.next = nodes[pos]
    return dummy.next
def __list_to_array(h):
    r = []
    g = 0
    while h is not None and g < 100000:
        r.append(h.val)
        h = h.next
        g += 1
    return r
def __build_tree(arr):
    if not arr or arr[0] is None:
        return None
    nodes = [None if v is None else TreeNode(v) for v in arr]
    j = 1
    for i in range(len(nodes)):
        if nodes[i] is None:
            continue
        if j < len(nodes):
            nodes[i].left = nodes[j]
            j += 1
        if j < len(nodes):
            nodes[i].right = nodes[j]
            j += 1
    return nodes[0]
def __tree_to_array(root):
    if root is None:
        return []
    r = []
    q = [root]
    while q:
        n = q.pop(0)
        if n is None:
            r.append(None)
        else:
            r.append(n.val)
            q.append(n.left)
            q.append(n.right)
    while r and r[-1] is None:
        r.pop()
    return r
def __ser(x):
    if isinstance(x, (list, tuple)):
        return [__ser(i) for i in x]
    return x
def __build_list_array(arr2d):
    return [__build_list(a) for a in arr2d]
def __build_intersect(shared, a_only, b_only):
    shared_head = __build_list(shared)
    def attach(only):
        if not only:
            return shared_head
        h = __build_list(only)
        t = h
        while t.next is not None:
            t = t.next
        t.next = shared_head
        return h
    return [attach(a_only), attach(b_only)]
def __build_random_list(desc):
    nodes = [ListNode(v) for v, _ in desc]
    for i, n in enumerate(nodes):
        n.next = nodes[i + 1] if i + 1 < len(nodes) else None
        n.random = None if desc[i][1] is None else nodes[desc[i][1]]
    return nodes[0] if nodes else None
def __random_list_to_array(head):
    nodes = []
    cur = head
    g = 0
    while cur is not None and g < 100000:
        nodes.append(cur)
        cur = cur.next
        g += 1
    idx = {id(n): i for i, n in enumerate(nodes)}
    return [[n.val, None if n.random is None else idx[id(n.random)]] for n in nodes]
def __node_index(head, node):
    if node is None:
        return -1
    i = 0
    g = 0
    cur = head
    while cur is not None and g < 100000:
        if cur is node:
            return i
        cur = cur.next
        i += 1
        g += 1
    return -1
def __build_args(spec, args):
    out = []
    tree_cache = {}
    def get_tree(i):
        if i not in tree_cache:
            tree_cache[i] = __build_tree(args[i])
        return tree_cache[i]
    def find_node(root, val):
        q = [root]
        while q:
            n = q.pop(0)
            if n is None:
                continue
            if n.val == val:
                return n
            q.append(n.left)
            q.append(n.right)
        return None
    for i, a in enumerate(args):
        s = spec[i] if spec and i < len(spec) else None
        kind = s['kind'] if s else 'plain'
        if kind == 'skip':
            continue
        if kind == 'list':
            out.append(__build_list(a))
        elif kind == 'cycleList':
            out.append(__build_cycle(a, args[s['posArg']]))
        elif kind == 'tree':
            out.append(get_tree(i))
        elif kind == 'treeNode':
            out.append(find_node(get_tree(s['treeArg']), a))
        elif kind == 'listArray':
            out.append(__build_list_array(a))
        elif kind == 'randomList':
            out.append(__build_random_list(a))
        elif kind == 'intersectLists':
            pair = __build_intersect(a, args[i + 1], args[i + 2])
            out.append(pair[0])
            out.append(pair[1])
        else:
            out.append(copy.deepcopy(a))
    return out
def __random_nodes(head):
    nodes = []
    seen = set()
    cur = head
    while cur is not None:
        if id(cur) in seen or len(nodes) >= 100000:
            raise _JudgeInternalError('链表包含环或过长')
        seen.add(id(cur))
        nodes.append(cur)
        cur = cur.next
    return nodes

def __tree_contains(root, target):
    if target is None:
        return False
    q = [root]
    while q:
        node = q.pop(0)
        if node is None:
            continue
        if node is target:
            return True
        q.append(node.left)
        q.append(node.right)
    return False

def __contract_before(args, contract):
    state = {}
    if contract and 'preserveRandomListArg' in contract:
        state['randomSnapshot'] = json.dumps(__random_list_to_array(args[contract['preserveRandomListArg']]))
    return state

def __contract_after(args, got, contract, state):
    if not contract:
        return None
    if 'preserveRandomListArg' in contract:
        now = json.dumps(__random_list_to_array(args[contract['preserveRandomListArg']]))
        if now != state['randomSnapshot']:
            return '调用后不得修改输入链表'
    if 'deepCopyRandomListArg' in contract:
        originals = {id(node) for node in __random_nodes(args[contract['deepCopyRandomListArg']])}
        copies = __random_nodes(got)
        if any(id(node) in originals for node in copies):
            return '必须返回由全新节点组成的深拷贝'
        __random_list_to_array(got)
    if 'returnNodeFromTreeArg' in contract and not __tree_contains(args[contract['returnNodeFromTreeArg']], got):
        return '必须返回输入树中的节点对象'
    return None

def __serialize(v, kind):
    if kind == 'list':
        return __list_to_array(v)
    if kind == 'tree':
        return __tree_to_array(v)
    if kind == 'randomList':
        return __random_list_to_array(v)
    if kind == 'nodeVal':
        return None if v is None else v.val
    return __ser(v)
`;

// Python 异常信息提取：traceback 中 filename 为 <solution> 的帧即用户代码帧。
// _JudgeInternalError 是判题器自身抛出的错误（配额/契约），不带类型前缀与行号。

export { PY_PREAMBLE };
