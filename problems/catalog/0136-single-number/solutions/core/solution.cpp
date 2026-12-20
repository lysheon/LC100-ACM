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

int singleNumber(vector<int> nums) {
    int ans = 0;
    for (int x : nums) {
        ans ^= x; // 出现两次的数两两抵消
    }
    return ans;
}
