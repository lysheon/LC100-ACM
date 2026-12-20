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

vector<int> findAnagrams(string s, string p) {
  int m = s.size(), n = p.size();
  vector<int> res;
  if (m < n) return res;
  vector<int> cntS(26, 0); // 当前窗口的字母频次
  vector<int> cntP(26, 0); // p 的字母频次
  for (int i = 0; i < n; i++) {
    cntS[s[i] - 'a']++;
    cntP[p[i] - 'a']++;
  }
  if (cntS == cntP) res.push_back(0);
  for (int i = n; i < m; i++) {
    cntS[s[i] - 'a']++;     // 右端字符进入窗口
    cntS[s[i - n] - 'a']--; // 左端字符离开窗口
    if (cntS == cntP) res.push_back(i - n + 1);
  }
  return res;
}
