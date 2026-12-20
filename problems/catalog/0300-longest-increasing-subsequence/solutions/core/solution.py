def lengthOfLIS(nums):
    # tails[k] = 长度为 k+1 的递增子序列的最小结尾值（tails 始终严格递增）
    tails = []
    for x in nums:
        # 二分查找 tails 中第一个 >= x 的下标 lo
        lo, hi = 0, len(tails)
        while lo < hi:
            mid = (lo + hi) // 2
            if tails[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        if lo == len(tails):
            tails.append(x)  # x 比所有结尾都大，最长子序列延长
        else:
            tails[lo] = x  # 用更小的结尾替换，长度不变更优
    return len(tails)
