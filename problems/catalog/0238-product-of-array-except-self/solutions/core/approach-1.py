def productExceptSelf(nums):
    n = len(nums)
    L = [1] * n
    R = [1] * n
    for i in range(1, n):
        L[i] = L[i - 1] * nums[i - 1]
    for i in range(n - 2, -1, -1):
        R[i] = R[i + 1] * nums[i + 1]
    return [L[i] * R[i] for i in range(n)]