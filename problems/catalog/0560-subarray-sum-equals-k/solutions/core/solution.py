def subarraySum(nums, k):
    count = {0: 1}  # 空前缀和为 0 出现过一次
    pre = 0
    ans = 0
    for x in nums:
        pre += x
        ans += count.get(pre - k, 0)  # 先查
        count[pre] = count.get(pre, 0) + 1  # 后存
    return ans
