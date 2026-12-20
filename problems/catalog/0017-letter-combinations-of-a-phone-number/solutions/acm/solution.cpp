#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    string digits;
    cin >> digits; // 空行时读取失败，digits 保持空串

    if (!digits.empty()) {
        const string table[10] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
        vector<string> ans = {""};
        // 逐位扩展：每个已有前缀接上当前数字对应的每个字母
        for (char d : digits) {
            vector<string> next;
            for (const string& prefix : ans) {
                for (char ch : table[d - '0']) {
                    next.push_back(prefix + ch);
                }
            }
            ans = next;
        }
        sort(ans.begin(), ans.end()); // 按字典序输出（生成的顺序本就是字典序，排序作保险）
        for (const string& s : ans) {
            cout << s << "\n";
        }
    }
    return 0;
}
