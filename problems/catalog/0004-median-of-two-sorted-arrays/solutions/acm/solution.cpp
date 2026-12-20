#include <iostream>
#include <iomanip>
#include <vector>
#include <algorithm>
using namespace std;

// 在较短的数组上二分划分位置
double median(vector<int>& a, vector<int>& b) {
    if (a.size() > b.size()) return median(b, a);
    int m = a.size(), n = b.size();
    int half = (m + n + 1) / 2;
    int lo = 0, hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2;
        int j = half - i;
        double l1 = i == 0 ? -1e18 : a[i - 1]; // 边界用哨兵值
        double r1 = i == m ? 1e18 : a[i];
        double l2 = j == 0 ? -1e18 : b[j - 1];
        double r2 = j == n ? 1e18 : b[j];
        if (l1 <= r2 && l2 <= r1) {
            if ((m + n) % 2 == 1) return max(l1, l2);
            return (max(l1, l2) + min(r1, r2)) / 2;
        }
        if (l1 > r2) hi = i - 1;
        else lo = i + 1;
    }
    return 0.0;
}

int main() {
    int m, n;
    cin >> m;
    vector<int> nums1(m);
    for (int i = 0; i < m; i++) cin >> nums1[i];
    cin >> n;
    vector<int> nums2(n);
    for (int i = 0; i < n; i++) cin >> nums2[i];

    double ans = median(nums1, nums2);
    // 中位数只会是 x.0 或 x.5，统一按一位小数输出（与 2.0 / 2.5 格式一致）
    cout << fixed << setprecision(1) << ans << "\n";
    return 0;
}
