def partition(s):
    n = len(s)
    res, path = [], []

    def dfs(start):
        if start == n:
            res.append(path[:])
            return
        for end in range(start, n):
            sub = s[start:end + 1]
            if sub == sub[::-1]:
                path.append(sub)
                dfs(end + 1)
                path.pop()

    dfs(0)
    return res