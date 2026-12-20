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

int longestValidParentheses(string s) {
  int ans = 0;
  vector<int> st = {-1}; // 栈底放 -1，充当「上一个无法匹配的位置」
  for (int i = 0; i < (int)s.size(); i++) {
    if (s[i] == '(') {
      st.push_back(i);
    } else {
      st.pop_back();
      if (st.empty()) {
        st.push_back(i); // 该右括号无人匹配，成为新的分界
      } else {
        ans = max(ans, i - st.back());
      }
    }
  }
  return ans;
}
