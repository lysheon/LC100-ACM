def threeSum(nums):
    nums.sort()
    ans = []
    n = len(nums)
    for i in range(n - 2):
        if i > 0 and nums[i] == nums[i - 1]:
            continue  # 跳过重复的第一个数
        if nums[i] > 0:
            break  # 排序后最小数已大于 0，后面不可能凑出 0
        left, right = i + 1, n - 1
        while left < right:
            s = nums[i] + nums[left] + nums[right]
            if s == 0:
                ans.append([nums[i], nums[left], nums[right]])
                while left < right and nums[left] == nums[left + 1]:
                    left += 1  # 跳过重复的 left
                while left < right and nums[right] == nums[right - 1]:
                    right -= 1  # 跳过重复的 right
                left += 1
                right -= 1
            elif s < 0:
                left += 1
            else:
                right -= 1
    return ans
