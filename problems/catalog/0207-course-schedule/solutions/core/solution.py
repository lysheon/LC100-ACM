def canFinish(numCourses, prerequisites):
    from collections import deque

    # 拓扑排序（Kahn 算法）：入度为 0 的课程可以先学，学完删掉它引出的边
    indeg = [0] * numCourses
    adj = [[] for _ in range(numCourses)]  # 先修课 -> 后续课程列表
    for cur, pre in prerequisites:
        adj[pre].append(cur)
        indeg[cur] += 1

    queue = deque([i for i in range(numCourses) if indeg[i] == 0])  # 没有先修要求的课程先入队
    done = 0  # 已完成（出队）的课程数
    while queue:
        u = queue.popleft()
        done += 1
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                queue.append(v)  # 先修课全部完成后即可学习

    return done == numCourses  # 有环时环上课程永远无法出队
