#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target;
    cin >> target;

    unordered_map<int, int> seen; // 数值 -> 下标
    for (int i = 0; i < n; i++) {
        int need = target - nums[i];
        auto it = seen.find(need);
        if (it != seen.end()) {
            cout << it->second << " " << i << endl;
            return 0;
        }
        seen[nums[i]] = i;
    }
    return 0;
}
