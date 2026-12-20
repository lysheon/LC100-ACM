#include <stack>
#include <algorithm>
using namespace std;

// 辅助栈：mins 栈顶记录当前主栈的最小值，与主栈同步 push / pop
class MinStack {
  stack<int> s;
  stack<int> mins;
public:
  MinStack() {}
  void push(int val) {
    s.push(val);
    mins.push(mins.empty() ? val : min(mins.top(), val));
  }
  void pop() {
    s.pop();
    mins.pop();
  }
  int top() {
    return s.top();
  }
  int getMin() {
    return mins.top();
  }
};
