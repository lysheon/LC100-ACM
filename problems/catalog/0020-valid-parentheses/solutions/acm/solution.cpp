#include <iostream>
#include <string>
#include <stack>
#include <unordered_map>
using namespace std;

int main() {
    // 必须用 getline 读取整行，空行即空串
    string s;
    getline(cin, s);

    unordered_map<char, char> match = {{')', '('}, {']', '['}, {'}', '{'}}; // 右括号 -> 对应的左括号
    stack<char> st;
    bool ok = true;
    for (char ch : s) {
        if (ch == '(' || ch == '[' || ch == '{') {
            st.push(ch);
        } else {
            if (st.empty() || st.top() != match[ch]) {
                ok = false;
                break;
            }
            st.pop();
        }
    }
    if (!st.empty()) ok = false;
    cout << (ok ? "true" : "false") << endl;
    return 0;
}
