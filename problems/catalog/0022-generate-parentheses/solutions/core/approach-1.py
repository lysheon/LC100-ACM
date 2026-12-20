def generateParenthesis(n):
    res, path = [], []

    def dfs(left, right):
        if len(path) == 2 * n:
            res.append(''.join(path))
            return
        if left < n:
            path.append('(')
            dfs(left + 1, right)
            path.pop()
        if right < left:
            path.append(')')
            dfs(left, right + 1)
            path.pop()

    dfs(0, 0)
    return res