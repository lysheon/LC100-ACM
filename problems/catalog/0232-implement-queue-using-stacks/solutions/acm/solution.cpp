#include <bits/stdc++.h>
using namespace std;

class MyQueue {
    stack<int> ins, out;
public:
    void push(int x) { ins.push(x); }
    int peek() {
        if (out.empty()) {
            while (!ins.empty()) {
                out.push(ins.top());
                ins.pop();
            }
        }
        return out.top();
    }
    int pop() {
        int x = peek();
        out.pop();
        return x;
    }
    bool empty() { return ins.empty() && out.empty(); }
};

int main() {
    MyQueue q;
    int n, x;
    string op;
    cin >> n;
    while (n--) {
        cin >> op;
        if (op == "push") { cin >> x; q.push(x); }
        else if (op == "empty") cout << boolalpha << q.empty() << '\n';
        else if (op == "peek") cout << q.peek() << '\n';
        else cout << q.pop() << '\n';
    }
    return 0;
}
