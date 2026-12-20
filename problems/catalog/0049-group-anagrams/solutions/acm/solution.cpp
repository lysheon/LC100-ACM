#include <iostream>
#include <string>
#include <vector>
#include <unordered_map>
#include <algorithm>
using namespace std;

int main() {
    string firstLine, secondLine;
    getline(cin, firstLine);
    int n = stoi(firstLine);
    vector<string> strs;
    if (n > 0) {
        getline(cin, secondLine);
        // 按单个空格切分，保留空串（空串也是合法输入）
        size_t start = 0;
        while (true) {
            size_t pos = secondLine.find(' ', start);
            if (pos == string::npos) {
                strs.push_back(secondLine.substr(start));
                break;
            }
            strs.push_back(secondLine.substr(start, pos - start));
            start = pos + 1;
        }
    }

    unordered_map<string, vector<string>> groups; // 排序后的签名 -> 同组字符串
    vector<string> order; // 记录签名首次出现的顺序
    for (const string& s : strs) {
        string key = s;
        sort(key.begin(), key.end());
        if (!groups.count(key)) order.push_back(key);
        groups[key].push_back(s);
    }

    // 组内保持输入顺序，所有行按字典序升序排序后逐行输出
    vector<string> out;
    for (const string& key : order) {
        string line;
        const vector<string>& g = groups[key];
        for (int i = 0; i < (int)g.size(); i++) {
            if (i) line += ' ';
            line += g[i];
        }
        out.push_back(line);
    }
    sort(out.begin(), out.end());
    for (const string& line : out) cout << line << '\n';
    return 0;
}
