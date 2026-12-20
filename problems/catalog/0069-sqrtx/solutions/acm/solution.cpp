#include <bits/stdc++.h>
using namespace std;

int mySqrt(int x) {
    int l = 1, r = x;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (mid <= x / mid) l = mid + 1;
        else r = mid - 1;
    }
    return r;
}

int main() {
    int x;
    cin >> x;
    cout << mySqrt(x);
    return 0;
}
