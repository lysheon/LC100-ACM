#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <functional>
using namespace std;

int main() {
    string s;
    getline(cin, s);

    vector<vector<string>> res;
    vector<string> path; // 当前已经切出的回文段

    // 双指针判断 s[l..r] 是否回文
    auto isPal = [&](int l, int r) {
        while (l < r) {
            if (s[l] != s[r]) return false;
            l++;
            r--;
        }
        return true;
    };

    // 从下标 start 开始往后切
    function<void(int)> dfs = [&](int start) {
        if (start == (int)s.size()) {
            res.push_back(path); // 注意存拷贝
            return;
        }
        for (int end = start; end < (int)s.size(); end++) {
            if (isPal(start, end)) {
                path.push_back(s.substr(start, end - start + 1));
                dfs(end + 1);
                path.pop_back(); // 撤销选择
            }
        }
    };
    dfs(0);

    // 每种方案拼成一行（各段空格分隔），按字典序排序后输出
    vector<string> lines;
    for (const auto& p : res) {
        string line;
        for (size_t i = 0; i < p.size(); i++) {
            if (i) line += ' ';
            line += p[i];
        }
        lines.push_back(line);
    }
    sort(lines.begin(), lines.end());
    for (const auto& line : lines) cout << line << "\n";
    return 0;
}
