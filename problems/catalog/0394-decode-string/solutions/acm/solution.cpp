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

  stack<int> numStack;
  stack<string> strStack;
  int num = 0;
  string cur;

  for (char ch : s) {
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + (ch - '0');
    } else if (ch == '[') {
      numStack.push(num);
      strStack.push(cur);
      num = 0;
      cur = "";
    } else if (ch == ']') {
      int k = numStack.top();
      numStack.pop();
      string prev = strStack.top();
      strStack.pop();
      string repeated;
      for (int i = 0; i < k; i++) repeated += cur;
      cur = prev + repeated;
    } else {
      cur += ch;
    }
  }
  cout << cur << '\n';
  return 0;
}
