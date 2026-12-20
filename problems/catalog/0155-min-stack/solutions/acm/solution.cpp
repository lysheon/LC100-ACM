#include <iostream>
#include <stack>
#include <string>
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

int main() {
  int n;
  cin >> n;
  MinStack* s = nullptr;
  for (int i = 0; i < n; i++) {
    string op;
    cin >> op;
    if (op == "MinStack") {
      s = new MinStack();
      cout << "null\n";
    } else if (op == "push") {
      int val;
      cin >> val;
      s->push(val);
      cout << "null\n";
    } else if (op == "pop") {
      s->pop();
      cout << "null\n";
    } else if (op == "top") {
      cout << s->top() << "\n";
    } else if (op == "getMin") {
      cout << s->getMin() << "\n";
    }
  }
  return 0;
}
