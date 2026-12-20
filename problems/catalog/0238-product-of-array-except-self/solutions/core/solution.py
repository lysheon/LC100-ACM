def productExceptSelf(nums):
    n = len(nums)
    ans = [1] * n
    # 第一遍：ans[i] = i 左侧所有元素的乘积
    left = 1
    for i in range(n):
        ans[i] = left
        left *= nums[i]
    # 第二遍：从右往左，给 ans[i] 乘上 i 右侧所有元素的乘积
    right = 1
    for i in range(n - 1, -1, -1):
        ans[i] *= right
        right *= nums[i]
    return ans
