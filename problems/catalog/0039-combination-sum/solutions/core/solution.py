def combinationSum(candidates, target):
    arr = sorted(candidates)  # 排序：组合内升序 + 便于剪枝
    ans = []
    path = []

    def dfs(start, remain):
        if remain == 0:
            ans.append(path[:])  # 存拷贝
            return
        for i in range(start, len(arr)):
            if arr[i] > remain:
                break  # 剪枝：后面的数更大，都不用试
            path.append(arr[i])
            dfs(i, remain - arr[i])  # 传 i 而非 i+1：同一数字可重复选取
            path.pop()

    dfs(0, target)
    return ans
