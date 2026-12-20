import sys

digits = sys.stdin.read().split('\n')[0].strip()

if digits:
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
            path.pop()

    dfs(0)

    ans.sort()  # 按字典序输出（回溯生成的顺序本就是字典序，排序作保险）
    for s in ans:
        print(s)
