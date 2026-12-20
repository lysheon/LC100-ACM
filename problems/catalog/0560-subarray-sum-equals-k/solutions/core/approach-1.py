def subarraySum(nums, k):
    n = len(nums)
    ans = 0
    for i in range(n):
        total = 0
        for j in range(i, n):
            total += nums[j]
            if total == k:
                ans += 1
    return ans