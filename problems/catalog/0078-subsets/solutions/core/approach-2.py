def subsets(nums):
    res = [[]]
    for x in nums:
        res += [sub + [x] for sub in res]
    return res