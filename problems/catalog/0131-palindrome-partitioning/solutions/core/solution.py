def partition(s):
    res = []
    path = []  # 当前已经切出的回文段

    def is_pal(l, r):
        # 双指针判断 s[l..r] 是否回文
        while l < r:
            if s[l] != s[r]:
                return False
            l += 1
            r -= 1
        return True

    def dfs(start):
        # 从下标 start 开始往后切
        if start == len(s):
            res.append(path[:])  # 注意存拷贝
            return
        for end in range(start, len(s)):
            if is_pal(start, end):
                path.append(s[start:end + 1])
                dfs(end + 1)
                path.pop()  # 撤销选择

    dfs(0)
    return res
