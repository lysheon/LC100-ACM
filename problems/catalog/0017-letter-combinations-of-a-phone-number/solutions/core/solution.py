def letterCombinations(digits):
    if not digits:
        return []  # 空串没有组合
    table = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz']
    ans = []
    path = []

    def dfs(i):
        if i == len(digits):
            ans.append(''.join(path))
            return
        for ch in table[int(digits[i])]:
            path.append(ch)
            dfs(i + 1)
            path.pop()  # 撤销选择，尝试下一个字母

    dfs(0)
    return ans
