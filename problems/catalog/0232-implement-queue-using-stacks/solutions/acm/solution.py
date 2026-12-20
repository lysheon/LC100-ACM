class MyQueue:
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

queue = MyQueue()
for _ in range(int(input())):
    op, *args = input().split()
    if op == 'push':
        queue.push(int(args[0]))
    elif op == 'empty':
        print(str(queue.empty()).lower())
    elif op == 'peek':
        print(queue.peek())
    else:
        print(queue.pop())
