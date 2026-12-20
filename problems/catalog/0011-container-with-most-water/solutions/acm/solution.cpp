#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> height(n);
    for (int i = 0; i < n; i++) cin >> height[i];

    int left = 0;
    int right = n - 1;
    int best = 0;
    while (left < right) {
        int h = min(height[left], height[right]);
        best = max(best, h * (right - left));
        // 移动较短的那条线，才可能找到更高的容器
        if (height[left] < height[right]) left++;
        else right--;
    }
    cout << best << endl;
    return 0;
}
