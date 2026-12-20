import sys
from collections import OrderedDict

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
            self.od.popitem(last=False)

lines = sys.stdin.read().split('\n')
n = int(lines[0])
cache = None
for i in range(1, n + 1):
    parts = lines[i].split()
    op = parts[0]
    args = list(map(int, parts[1:]))
    if op == 'LRUCache':
        cache = LRUCache(args[0])
        print('null')
    elif op == 'put':
        cache.put(args[0], args[1])
        print('null')
    elif op == 'get':
        print(cache.get(args[0]))
