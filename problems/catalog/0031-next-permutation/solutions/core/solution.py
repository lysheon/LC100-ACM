def nextPermutation(nums):
    n = len(nums)
    # 1. 从右往左找第一个下降点 i（i 右侧是递减后缀）
    i = n - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    # 2. 在 i 右侧找最小的大于 nums[i] 的数，与之交换
    if i >= 0:
        j = n - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    # 3. 反转 i 右侧后缀（i == -1 时恰好整体反转，覆盖最大排列的情况）
    lo, hi = i + 1, n - 1
    while lo < hi:
        nums[lo], nums[hi] = nums[hi], nums[lo]
        lo += 1
        hi -= 1
