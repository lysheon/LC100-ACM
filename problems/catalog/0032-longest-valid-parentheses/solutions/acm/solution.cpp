#include <algorithm>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
  string s;
  getline(cin, s); // 空行即空串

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
  cout << ans << '\n';
  return 0;
}
