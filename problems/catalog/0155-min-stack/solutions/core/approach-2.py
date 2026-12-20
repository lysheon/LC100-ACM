class MinStack:
    def __init__(self):
        self.diffs = []
        self.min_val = 0

    def push(self, val):
        if not self.diffs:
            self.diffs.append(0)
            self.min_val = val
        else:
            diff = val - self.min_val
            self.diffs.append(diff)
            if diff < 0:
                self.min_val = val

    def pop(self):
        diff = self.diffs.pop()
        if diff < 0:
            self.min_val -= diff

    def top(self):
        diff = self.diffs[-1]
        return self.min_val if diff < 0 else self.min_val + diff

    def getMin(self):
        return self.min_val