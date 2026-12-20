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

vector<int> dailyTemperatures(vector<int>& temperatures) {
  int n = temperatures.size();
  vector<int> ans(n, 0);
  stack<int> st; // 存下标，对应温度从栈底到栈顶单调递减
  for (int i = 0; i < n; i++) {
    while (!st.empty() && temperatures[i] > temperatures[st.top()]) {
      int j = st.top();
      st.pop();
      ans[j] = i - j;
    }
    st.push(i);
  }
  return ans;
}
