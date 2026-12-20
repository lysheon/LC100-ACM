def longestConsecutive(nums):
    num_set = set(nums)
    ans = 0
    for x in num_set:
        if x - 1 not in num_set:
            y = x
            while y in num_set:
                y += 1
            ans = max(ans, y - x)
    return ans