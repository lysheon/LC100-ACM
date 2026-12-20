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
  string s;
  getline(cin, s);

  vector<int> last(26, 0);
  for (int i = 0; i < (int)s.size(); i++) {
    last[s[i] - 'a'] = i;
  }
  vector<int> res;
  int start = 0;
  int end = 0;
  for (int i = 0; i < (int)s.size(); i++) {
    end = max(end, last[s[i] - 'a']);
    if (i == end) {
      res.push_back(end - start + 1);
      start = i + 1;
    }
  }
  for (int i = 0; i < (int)res.size(); i++) {
    if (i) cout << ' ';
    cout << res[i];
  }
  cout << '\n';
  return 0;
}
