#include <bits/stdc++.h>
using namespace std;

int maximalRectangle(vector<vector<char>>& matrix) {
    int n = matrix[0].size(), ans = 0;
    vector<int> h(n + 1);
    for (const auto& row : matrix) {
        for (int i = 0; i < n; ++i)
            h[i] = row[i] == '1' ? h[i] + 1 : 0;
        vector<int> st{-1};
        for (int i = 0; i <= n; ++i) {
            while (st.size() > 1 && h[st.back()] >= h[i]) {
                int top = st.back();
                st.pop_back();
                ans = max(ans, h[top] * (i - st.back() - 1));
            }
            st.push_back(i);
        }
    }
    return ans;
}
