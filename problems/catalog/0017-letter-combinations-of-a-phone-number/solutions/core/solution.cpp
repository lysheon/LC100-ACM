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
using namespace std;

vector<string> letterCombinations(string digits) {
    if (digits.empty()) return {}; // 空串没有组合
    const string table[10] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    vector<string> ans = {""};
    // 逐位扩展：每个已有前缀接上当前数字对应的每个字母（与回溯生成顺序一致）
    for (char d : digits) {
        vector<string> next;
        for (const string& prefix : ans) {
            for (char ch : table[d - '0']) {
                next.push_back(prefix + ch);
            }
        }
        ans = next;
    }
    return ans;
}
