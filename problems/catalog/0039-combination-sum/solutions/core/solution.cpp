#include <vector>
#include <algorithm>
#include <functional>
using namespace std;

vector<vector<int>> combinationSum(vector<int> candidates, int target) {
    vector<int> arr = candidates;
    sort(arr.begin(), arr.end()); // 排序：组合内升序 + 便于剪枝
    vector<vector<int>> ans;
    vector<int> path;
    function<void(int, int)> dfs = [&](int start, int remain) {
        if (remain == 0) {
            ans.push_back(path); // 存拷贝
            return;
        }
        for (int i = start; i < (int)arr.size(); i++) {
            if (arr[i] > remain) break; // 剪枝：后面的数更大，都不用试
            path.push_back(arr[i]);
            dfs(i, remain - arr[i]); // 传 i 而非 i+1：同一数字可重复选取
            path.pop_back();
        }
    };
    dfs(0, target);
    return ans;
}
