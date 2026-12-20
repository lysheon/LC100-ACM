#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<vector<int>> intervals(n, vector<int>(2));
    for (int i = 0; i < n; i++) cin >> intervals[i][0] >> intervals[i][1];

    // 按左端点排序后扫描合并
    sort(intervals.begin(), intervals.end(),
         [](const vector<int>& a, const vector<int>& b) { return a[0] < b[0]; });
    vector<vector<int>> ans;
    for (auto& cur : intervals) {
        if (!ans.empty() && cur[0] <= ans.back()[1]) {
            ans.back()[1] = max(ans.back()[1], cur[1]);
        } else {
            ans.push_back(cur);
        }
    }

    for (auto& p : ans) cout << p[0] << " " << p[1] << "\n";
    return 0;
}
