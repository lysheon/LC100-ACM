#include <iostream>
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

int main() {
  string s, p;
  getline(cin, s);
  getline(cin, p);

  int m = s.size(), n = p.size();
  vector<int> res;
  vector<int> cntS(26, 0), cntP(26, 0);
  for (char ch : p) cntP[ch - 'a']++;
  if (m >= n) {
    for (int i = 0; i < n; i++) cntS[s[i] - 'a']++;
    if (cntS == cntP) res.push_back(0);
    for (int i = n; i < m; i++) {
      cntS[s[i] - 'a']++;
      cntS[s[i - n] - 'a']--;
      if (cntS == cntP) res.push_back(i - n + 1);
    }
  }
  for (int i = 0; i < (int)res.size(); i++) {
    if (i) cout << ' ';
    cout << res[i];
  }
  cout << '\n';
  return 0;
}
