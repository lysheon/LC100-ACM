#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <functional>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> candidates(n);
    for (int i = 0; i < n; i++) cin >> candidates[i];
    int target;
    cin >> target;
    sort(candidates.begin(), candidates.end());

    vector<string> out;
    vector<int> path;
    function<void(int, int)> dfs = [&](int start, int remain) {
        if (remain == 0) {
            string line;
            for (int i = 0; i < (int)path.size(); i++) {
                if (i) line += ' ';
                line += to_string(path[i]);
            }
            out.push_back(line);
            return;
        }
        for (int i = start; i < (int)candidates.size(); i++) {
            if (candidates[i] > remain) break;
            path.push_back(candidates[i]);
            dfs(i, remain - candidates[i]);
            path.pop_back();
        }
    };
    dfs(0, target);

    sort(out.begin(), out.end()); // 各行按字符串字典序排序
    for (const string& line : out) cout << line << '\n';
    return 0;
}
