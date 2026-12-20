import sys

class MinStack:
    def __init__(self):
        self.stack = []
        self.mins = []

    def push(self, val):
        self.stack.append(val)
        cur = self.mins[-1] if self.mins else float('inf')
        self.mins.append(min(cur, val))

    def pop(self):
        self.stack.pop()
        self.mins.pop()

    def top(self):
        return self.stack[-1]

    def getMin(self):
        return self.mins[-1]

lines = sys.stdin.read().split('\n')
n = int(lines[0])
s = None
for i in range(1, n + 1):
    parts = lines[i].split()
    op = parts[0]
    if op == 'MinStack':
        s = MinStack()
        print('null')
    elif op == 'push':
        s.push(int(parts[1]))
        print('null')
    elif op == 'pop':
        s.pop()
        print('null')
    elif op == 'top':
        print(s.top())
    elif op == 'getMin':
        print(s.getMin())
