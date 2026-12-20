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
#include <functional>
using namespace std;

vector<string> generateParenthesis(int n) {
  vector<string> ans;
  string path;
  function<void(int, int)> dfs = [&](int openCnt, int closeCnt) {
    if ((int)path.size() == 2 * n) {
      ans.push_back(path);
      return;
    }
    if (openCnt < n) {
      path.push_back('('); // 左括号还没放满 n 个，可以放
      dfs(openCnt + 1, closeCnt);
      path.pop_back();
    }
    if (closeCnt < openCnt) {
      path.push_back(')'); // 右括号少于左括号，放了才合法
      dfs(openCnt, closeCnt + 1);
      path.pop_back();
    }
  };
  dfs(0, 0);
  return ans;
}
