#include <bits/stdc++.h>
using namespace std;

string addStrings(string num1, string num2) {
    int i = int(num1.size()) - 1, j = int(num2.size()) - 1, carry = 0;
    string ans;
    while (i >= 0 || j >= 0 || carry) {
        if (i >= 0) carry += num1[i--] - '0';
        if (j >= 0) carry += num2[j--] - '0';
        ans += '0' + carry % 10;
        carry /= 10;
    }
    reverse(ans.begin(), ans.end());
    return ans;
}

int main() {
    string num1;
    getline(cin, num1);
    string num2;
    getline(cin, num2);
    cout << addStrings(num1, num2);
    return 0;
}
