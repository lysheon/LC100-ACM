#include <vector>
#include <functional>
using namespace std;

vector<vector<int>> permute(vector<int> nums) {
    vector<vector<int>> res;
    vector<int> path;
    vector<bool> used(nums.size(), false);
    function<void()> backtrack = [&]() {
        if (path.size() == nums.size()) {
            res.push_back(path); // 拷贝一份当前排列
            return;
        }
        for (int i = 0; i < (int)nums.size(); i++) {
            if (used[i]) continue;
            used[i] = true;         // 选择 nums[i]
            path.push_back(nums[i]);
            backtrack();
            path.pop_back();        // 撤销选择
            used[i] = false;
        }
    };
    backtrack();
    return res;
}
