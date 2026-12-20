def subsets(nums):
    arr = sorted(nums)  # 排序保证每个子集内部升序
    ans = []
    path = []

    def dfs(i):
        if i == len(arr):
            ans.append(path[:])  # 存拷贝，不能直接存引用
            return
        dfs(i + 1)  # 不选 arr[i]
        path.append(arr[i])
        dfs(i + 1)  # 选 arr[i]
        path.pop()  # 撤销选择

    dfs(0)
    return ans
