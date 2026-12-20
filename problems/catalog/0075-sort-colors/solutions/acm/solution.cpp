#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];

    int lo = 0, i = 0, hi = n - 1;
    while (i <= hi) {
        if (nums[i] == 0) {
            swap(nums[lo], nums[i]);
            lo++; i++;
        } else if (nums[i] == 2) {
            swap(nums[hi], nums[i]);
            hi--;
        } else {
            i++;
        }
    }

    for (int k = 0; k < n; k++) {
        if (k) cout << " ";
        cout << nums[k];
    }
    cout << "\n";
    return 0;
}
