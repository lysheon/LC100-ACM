#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <list>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <climits>
using namespace std;

int largestRectangleArea(vector<int>& heights) {
    vector<int> h;
    h.reserve(heights.size() + 2);
    h.push_back(0); // 两端补 0 作哨兵
    for (int x : heights) h.push_back(x);
    h.push_back(0);
    vector<int> st = {0}; // 存下标，对应高度从栈底到栈顶单调递增
    int ans = 0;
    for (int i = 1; i < (int)h.size(); i++) {
        while (h[i] < h[st.back()]) {
            int height = h[st.back()];
            st.pop_back();
            // 弹出后的新栈顶是左边第一个更矮柱，i 是右边第一个更矮柱
            ans = max(ans, height * (i - st.back() - 1));
        }
        st.push_back(i);
    }
    return ans;
}
