def longestConsecutive(nums):
    if not nums:
        return 0
    arr = sorted(set(nums))
    ans = cur = 1
    for i in range(1, len(arr)):
        if arr[i] == arr[i - 1] + 1:
            cur += 1
            ans = max(ans, cur)
        else:
            cur = 1
    return ans