def longestConsecutive(nums):
    s = set(nums)  # 去重 + O(1) 存在性查询
    best = 0
    for x in s:
        if x - 1 in s:
            continue  # x 不是某段序列的起点，跳过
        cur = x
        while cur + 1 in s:  # 从起点一路扩展
            cur += 1
        best = max(best, cur - x + 1)
    return best
