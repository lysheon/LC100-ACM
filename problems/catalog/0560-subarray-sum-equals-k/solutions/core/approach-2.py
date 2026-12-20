from collections import defaultdict

def subarraySum(nums, k):
    cnt = defaultdict(int)
    cnt[0] = 1
    prefix = 0
    ans = 0
    for x in nums:
        prefix += x
        ans += cnt[prefix - k]
        cnt[prefix] += 1
    return ans