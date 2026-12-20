def permute(nums):
    n = len(nums)
    res = []

    def dfs(first):
        if first == n:
            res.append(nums[:])
            return
        for i in range(first, n):
            nums[first], nums[i] = nums[i], nums[first]
            dfs(first + 1)
            nums[first], nums[i] = nums[i], nums[first]

    dfs(0)
    return res