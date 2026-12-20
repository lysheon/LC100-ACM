# 辅助栈：mins[i] 记录 stack[0..i] 的最小值，与主栈同步 push / pop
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
