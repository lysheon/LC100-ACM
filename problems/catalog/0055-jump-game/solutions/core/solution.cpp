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

bool canJump(vector<int>& nums) {
    int farthest = 0; // 当前能到达的最远下标
    for (int i = 0; i < (int)nums.size(); i++) {
        if (i > farthest) return false; // 当前位置不可达
        farthest = max(farthest, i + nums[i]);
        if (farthest >= (int)nums.size() - 1) return true; // 终点可达
    }
    return true;
}
