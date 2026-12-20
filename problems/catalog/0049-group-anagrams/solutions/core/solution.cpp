#include <vector>
#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;

vector<vector<string>> groupAnagrams(vector<string> strs) {
    unordered_map<string, vector<string>> groups; // 排序后的签名 -> 同组字符串
    vector<string> order; // 记录签名首次出现的顺序，保证输出次序稳定
    for (const string& s : strs) {
        string key = s;
        sort(key.begin(), key.end());
        if (!groups.count(key)) order.push_back(key);
        groups[key].push_back(s);
    }
    vector<vector<string>> res;
    for (const string& key : order) res.push_back(groups[key]);
    return res;
}
