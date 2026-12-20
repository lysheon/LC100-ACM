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
