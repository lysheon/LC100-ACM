#include <bits/stdc++.h>
using namespace std;

int myAtoi(string s) {
    int i = 0, sign = 1;
    while (i < s.size() && s[i] == ' ') ++i;
    if (i < s.size() && (s[i] == '+' || s[i] == '-'))
        sign = s[i++] == '-' ? -1 : 1;
    long long limit = sign < 0 ? 2147483648LL : 2147483647LL, v = 0;
    while (i < s.size() && s[i] >= '0' && s[i] <= '9') {
        v = v * 10 + (s[i++] - '0');
        if (v >= limit) return int(sign * limit);
    }
    return int(sign * v);
}

int main() {
    string s;
    getline(cin, s);
    cout << myAtoi(s);
    return 0;
}
