def threeSum(nums):
    nums.sort()
    n = len(nums)
    res = set()
    for i in range(n - 2):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        seen = set()
        for j in range(i + 1, n):
            need = -nums[i] - nums[j]
            if need in seen:
                res.add((nums[i], need, nums[j]))
            seen.add(nums[j])
    return [list(t) for t in res]