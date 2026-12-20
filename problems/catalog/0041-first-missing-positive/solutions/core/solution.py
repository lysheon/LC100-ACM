def firstMissingPositive(nums):
    n = len(nums)
    # 原地哈希：把值 x 交换到下标 x - 1 上（只处理 1..n 范围内的值）
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            j = nums[i] - 1
            nums[i], nums[j] = nums[j], nums[i]
    # 第一个「位置与值不匹配」的下标 i，答案就是 i + 1
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1
