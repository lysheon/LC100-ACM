#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int k;
    cin >> k;

    // 快速选择：第 k 大 = 升序排序后下标为 n - k 的元素
    int target = n - k;
    int lo = 0, hi = n - 1;
    while (true) {
        int mid = (lo + hi) / 2;
        swap(nums[mid], nums[hi]);
        int pivot = nums[hi];
        int i = lo;
        for (int j = lo; j < hi; j++) {
            if (nums[j] < pivot) {
                swap(nums[i], nums[j]);
                i++;
            }
        }
        swap(nums[i], nums[hi]);
        int p = i;
        if (p == target) {
            cout << nums[p] << endl;
            break;
        }
        if (p < target) lo = p + 1;
        else hi = p - 1;
    }
    return 0;
}
