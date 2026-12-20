#include <bits/stdc++.h>
using namespace std;

string multiply(string num1, string num2) {
    vector<int> a(num1.size() + num2.size());
    for (int i = 0; i < num1.size(); i++)
        for (int j = 0; j < num2.size(); j++)
            a[i + j + 1] += (num1[i] - '0') * (num2[j] - '0');
    for (int i = a.size() - 1; i > 0; --i) {
        a[i - 1] += a[i] / 10;
        a[i] %= 10;
    }
    string ans;
    for (int x : a) if (x || !ans.empty()) ans += '0' + x;
    return ans.empty() ? "0" : ans;
}

int main() {
    string num1;
    getline(cin, num1);
    string num2;
    getline(cin, num2);
    cout << multiply(num1, num2);
    return 0;
}
