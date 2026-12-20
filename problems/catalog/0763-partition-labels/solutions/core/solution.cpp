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

vector<int> partitionLabels(string s) {
  vector<int> last(26, 0); // 每个字母最后出现的下标
  for (int i = 0; i < (int)s.size(); i++) {
    last[s[i] - 'a'] = i;
  }
  vector<int> res;
  int start = 0; // 当前片段起点
  int end = 0;   // 当前片段必须延伸到的最远下标
  for (int i = 0; i < (int)s.size(); i++) {
    end = max(end, last[s[i] - 'a']);
    if (i == end) { // 片段内所有字母都到此为止，切一刀
      res.push_back(end - start + 1);
      start = i + 1;
    }
  }
  return res;
}
