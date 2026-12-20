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

string decodeString(string s) {
  stack<int> numStack;    // 各层的重复次数
  stack<string> strStack; // 各层「左括号之前」已拼好的字符串
  int num = 0;            // 当前正在读取的数字
  string cur;             // 当前这一层已拼好的字符串

  for (char ch : s) {
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + (ch - '0'); // 支持多位数
    } else if (ch == '[') {
      numStack.push(num);
      strStack.push(cur);
      num = 0;
      cur = ""; // 括号内是新的一层，从零开始拼
    } else if (ch == ']') {
      int k = numStack.top();
      numStack.pop();
      string prev = strStack.top();
      strStack.pop();
      string repeated;
      for (int i = 0; i < k; i++) repeated += cur;
      cur = prev + repeated; // 重复 k 次后接回上一层
    } else {
      cur += ch;
    }
  }
  return cur;
}
