def merge(nums1, m, nums2, n):
    i, j = m - 1, n - 1
    for k in range(m + n - 1, -1, -1):
        if j < 0:
            break
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1

m, n = map(int, input().split())
nums1 = list(map(int, input().split())) + [0] * n
nums2 = list(map(int, input().split()))
merge(nums1, m, nums2, n)
print(*nums1)
