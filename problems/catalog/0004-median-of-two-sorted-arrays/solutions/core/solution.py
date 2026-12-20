def findMedianSortedArrays(nums1, nums2):
    # 保证 nums1 是较短的数组，在它上面二分
    if len(nums1) > len(nums2):
        nums1, nums2 = nums2, nums1
    m, n = len(nums1), len(nums2)
    half = (m + n + 1) // 2  # 合并后左半部分的元素个数
    inf = float('inf')
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2  # nums1 左半取 i 个
        j = half - i  # nums2 左半取 j 个
        l1 = -inf if i == 0 else nums1[i - 1]
        r1 = inf if i == m else nums1[i]
        l2 = -inf if j == 0 else nums2[j - 1]
        r2 = inf if j == n else nums2[j]
        if l1 <= r2 and l2 <= r1:
            # 合法划分：左半最大值 <= 右半最小值
            if (m + n) % 2 == 1:
                return float(max(l1, l2))
            return (max(l1, l2) + min(r1, r2)) / 2
        if l1 > r2:
            hi = i - 1  # nums1 左半取多了
        else:
            lo = i + 1
    return 0.0
