#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> heights(n);
    for (int i = 0; i < n; i++) cin >> heights[i];

    vector<int> h;
    h.reserve(n + 2);
    h.push_back(0); // 两端补 0 作哨兵
    for (int x : heights) h.push_back(x);
    h.push_back(0);
    vector<int> st = {0};
    int ans = 0;
    for (int i = 1; i < (int)h.size(); i++) {
        while (h[i] < h[st.back()]) {
            int height = h[st.back()];
            st.pop_back();
            ans = max(ans, height * (i - st.back() - 1));
        }
        st.push_back(i);
    }
    cout << ans << '\n';
    return 0;
}
