function merge(nums1, m, nums2, n) {
    let i = m - 1, j = n - 1;
    for (let k = m + n - 1; j >= 0; k--) {
        nums1[k] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
    }
}
