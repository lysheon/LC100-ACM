def canFinish(numCourses, prerequisites):
    adj = [[] for _ in range(numCourses)]
    for a, b in prerequisites:
        adj[b].append(a)
    state = [0] * numCourses

    def has_cycle(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1 or (state[v] == 0 and has_cycle(v)):
                return True
        state[u] = 2
        return False

    return not any(state[i] == 0 and has_cycle(i) for i in range(numCourses))