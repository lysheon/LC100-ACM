def maxProduct(nums):
    ans = float('-inf')
    prod = 1
    for x in nums:
        prod *= x
        ans = max(ans, prod)
        if prod == 0:
            prod = 1
    prod = 1
    for x in reversed(nums):
        prod *= x
        ans = max(ans, prod)
        if prod == 0:
            prod = 1
    return ans