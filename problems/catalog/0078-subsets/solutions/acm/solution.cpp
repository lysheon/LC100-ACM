#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <functional>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    sort(nums.begin(), nums.end()); // 排序保证每个子集内部升序

    vector<string> out;
    vector<int> path;
    function<void(int)> dfs = [&](int i) {
        if (i == (int)nums.size()) {
            string line;
            for (int k = 0; k < (int)path.size(); k++) {
                if (k) line += ' ';
                line += to_string(path[k]);
            }
            out.push_back(line); // 空集对应空串
            return;
        }
        dfs(i + 1);
        path.push_back(nums[i]);
        dfs(i + 1);
        path.pop_back();
    };
    dfs(0);

    sort(out.begin(), out.end()); // 各行按字符串字典序排序
    for (const string& line : out) cout << line << '\n';
    return 0;
}
