#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <list>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <climits>
#include <functional>
using namespace std;

vector<vector<int>> subsets(vector<int>& nums) {
    vector<int> arr = nums;
    sort(arr.begin(), arr.end()); // 排序保证每个子集内部升序
    vector<vector<int>> ans;
    vector<int> path;
    function<void(int)> dfs = [&](int i) {
        if (i == (int)arr.size()) {
            ans.push_back(path); // 存的是拷贝，path 后续还会被修改
            return;
        }
        dfs(i + 1); // 不选 arr[i]
        path.push_back(arr[i]);
        dfs(i + 1); // 选 arr[i]
        path.pop_back(); // 撤销选择
    };
    dfs(0);
    return ans;
}
