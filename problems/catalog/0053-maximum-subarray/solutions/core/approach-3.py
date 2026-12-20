def maxSubArray(nums):
    def solve(l, r):
        if l == r:
            v = nums[l]
            return v, v, v, v
        mid = (l + r) // 2
        lsum, lpre, lsuf, lbest = solve(l, mid)
        rsum, rpre, rsuf, rbest = solve(mid + 1, r)
        total = lsum + rsum
        pre = max(lpre, lsum + rpre)
        suf = max(rsuf, rsum + lsuf)
        best = max(lbest, rbest, lsuf + rpre)
        return total, pre, suf, best

    return solve(0, len(nums) - 1)[3]