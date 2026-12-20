from collections import deque

def coinChange(coins, amount):
    if amount == 0:
        return 0
    q = deque([(amount, 0)])
    visited = {amount}
    while q:
        rem, step = q.popleft()
        for c in coins:
            nxt = rem - c
            if nxt == 0:
                return step + 1
            if nxt > 0 and nxt not in visited:
                visited.add(nxt)
                q.append((nxt, step + 1))
    return -1