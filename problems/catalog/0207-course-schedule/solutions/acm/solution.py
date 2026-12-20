import sys
from collections import deque

lines = sys.stdin.read().split('\n')
num_courses, m = map(int, lines[0].split())

indeg = [0] * num_courses
adj = [[] for _ in range(num_courses)]
for i in range(m):
    cur, pre = map(int, lines[i + 1].split())
    adj[pre].append(cur)
    indeg[cur] += 1

queue = deque([i for i in range(num_courses) if indeg[i] == 0])
done = 0
while queue:
    u = queue.popleft()
    done += 1
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0:
            queue.append(v)

print('true' if done == num_courses else 'false')
