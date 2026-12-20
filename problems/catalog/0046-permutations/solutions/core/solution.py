def permute(nums):
    res = []
    path = []
    used = [False] * len(nums)

    def backtrack():
        if len(path) == len(nums):
            res.append(path[:])  # 拷贝一份当前排列
            return
        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True       # 选择 nums[i]
            path.append(nums[i])
            backtrack()
            path.pop()           # 撤销选择
            used[i] = False

    backtrack()
    return res
