def firstMissingPositive(nums):
    seen = set(nums)
    ans = 1
    while ans in seen:
        ans += 1
    return ans