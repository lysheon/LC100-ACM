#include <bits/stdc++.h>
using namespace std;

void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
    int i = m - 1, j = n - 1;
    for (int k = m + n - 1; j >= 0; --k)
        nums1[k] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
}

int main() {
    int m, n;
    cin >> m >> n;
    vector<int> nums1(m + n), nums2(n);
    for (int i = 0; i < m; i++) cin >> nums1[i];
    for (auto &x : nums2) cin >> x;
    merge(nums1, m, nums2, n);
    auto ans = nums1;
    for (int i = 0; i < ans.size(); ++i) {
        if (i) cout << ' ';
        cout << ans[i];
    }
    return 0;
}
