def rotate(nums, k):
    n = len(nums)
    k %= n  # k 可能大于 n，轮转 n 步等于没转

    # 三次反转：整体反转 -> 前 k 个反转 -> 后 n - k 个反转
    def reverse(l, r):
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)
