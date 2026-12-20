#include <iostream>
#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;

int main() {
    // 必须用 getline 读取整行，空串用例只有空行
    string s;
    getline(cin, s);

    unordered_map<char, int> last; // 字符 -> 最近一次出现的下标
    int left = 0;
    int best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        char ch = s[right];
        auto it = last.find(ch);
        if (it != last.end() && it->second >= left) {
            left = it->second + 1;
        }
        last[ch] = right;
        best = max(best, right - left + 1);
    }
    cout << best << endl;
    return 0;
}
