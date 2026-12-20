import sys

class Node:
    def __init__(self, val=0, next=None, random=None):
        self.val = val
        self.next = next
        self.random = random

lines = sys.stdin.read().split('\n')
n = int(lines[0])

# 构造带 random 指针的链表
nodes = []
r_idx = []
for i in range(n):
    parts = lines[i + 1].split()
    nodes.append(Node(int(parts[0])))
    r_idx.append(int(parts[1]))
for i in range(n):
    nodes[i].next = nodes[i + 1] if i + 1 < n else None
    nodes[i].random = None if r_idx[i] == -1 else nodes[r_idx[i]]
head = nodes[0] if n > 0 else None

# 哈希表深拷贝：第一遍建拷贝节点，第二遍接线
mapping = {}  # 原节点 -> 拷贝节点
cur = head
while cur is not None:
    mapping[cur] = Node(cur.val)
    cur = cur.next
cur = head
while cur is not None:
    copy = mapping[cur]
    copy.next = mapping[cur.next] if cur.next is not None else None
    copy.random = mapping[cur.random] if cur.random is not None else None
    cur = cur.next

# 序列化拷贝链表并输出
copies = []
cur = mapping[head] if head is not None else None
while cur is not None:
    copies.append(cur)
    cur = cur.next
index = {id(node): i for i, node in enumerate(copies)}  # 拷贝节点 -> 下标
for node in copies:
    r = -1 if node.random is None else index[id(node.random)]
    print(node.val, r)
