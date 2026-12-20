def generateParenthesis(n):
    ans = []
    path = []

    def dfs(open_cnt, close_cnt):
        if len(path) == 2 * n:
            ans.append(''.join(path))
            return
        if open_cnt < n:
            path.append('(')  # 左括号还没放满 n 个，可以放
            dfs(open_cnt + 1, close_cnt)
            path.pop()
        if close_cnt < open_cnt:
            path.append(')')  # 右括号少于左括号，放了才合法
            dfs(open_cnt, close_cnt + 1)
            path.pop()

    dfs(0, 0)
    return ans
