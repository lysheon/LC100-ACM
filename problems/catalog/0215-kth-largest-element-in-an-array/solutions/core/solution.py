def findKthLargest(nums, k):
    def partition(lo, hi):
        mid = (lo + hi) // 2
        nums[mid], nums[hi] = nums[hi], nums[mid]  # 中间元素作 pivot 换到末尾
        pivot = nums[hi]
        i = lo  # i 左侧都是小于 pivot 的元素
        for j in range(lo, hi):
            if nums[j] < pivot:
                nums[i], nums[j] = nums[j], nums[i]
                i += 1
        nums[i], nums[hi] = nums[hi], nums[i]
        return i  # pivot 的最终位置

    # 第 k 大 = 升序排序后下标为 n - k 的元素
    target = len(nums) - k
    lo, hi = 0, len(nums) - 1
    while True:
        p = partition(lo, hi)
        if p == target:
            return nums[p]
        if p < target:
            lo = p + 1
        else:
            hi = p - 1
