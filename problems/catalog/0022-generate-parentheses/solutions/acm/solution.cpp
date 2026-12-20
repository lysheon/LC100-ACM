#include <algorithm>
#include <functional>
#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
  int n;
  cin >> n;

  vector<string> ans;
  string path;
  function<void(int, int)> dfs = [&](int openCnt, int closeCnt) {
    if ((int)path.size() == 2 * n) {
      ans.push_back(path);
      return;
    }
    if (openCnt < n) {
      path.push_back('(');
      dfs(openCnt + 1, closeCnt);
      path.pop_back();
    }
    if (closeCnt < openCnt) {
      path.push_back(')');
      dfs(openCnt, closeCnt + 1);
      path.pop_back();
    }
  };
  dfs(0, 0);

  sort(ans.begin(), ans.end()); // 回溯生成的顺序本就是字典序，排序作保险
  for (const auto& s : ans) cout << s << '\n';
  return 0;
}
