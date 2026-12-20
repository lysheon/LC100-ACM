def sortColors(nums):
    lo, i, hi = 0, 0, len(nums) - 1
    # 不变量：[0, lo) 全 0，[lo, i) 全 1，(hi, n-1] 全 2
    while i <= hi:
        if nums[i] == 0:
            nums[lo], nums[i] = nums[i], nums[lo]
            lo += 1
            i += 1  # 换过来的一定是已处理区域，可以放心前进
        elif nums[i] == 2:
            nums[hi], nums[i] = nums[i], nums[hi]
            hi -= 1  # 换过来的元素还没看过，i 不能动
        else:
            i += 1
