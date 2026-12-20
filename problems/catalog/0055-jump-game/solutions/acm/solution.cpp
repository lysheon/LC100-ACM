#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];

    int farthest = 0;
    bool ok = true;
    for (int i = 0; i < n; i++) {
        if (i > farthest) {
            ok = false;
            break;
        }
        farthest = max(farthest, i + nums[i]);
    }

    cout << (ok ? "true" : "false") << "\n";
    return 0;
}
