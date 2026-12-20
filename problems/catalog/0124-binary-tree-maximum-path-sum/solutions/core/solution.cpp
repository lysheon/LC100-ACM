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

// 判题环境已预定义 struct TreeNode（val/left/right）与构造函数 TreeNode(v, left, right)，请勿重复定义

// gain(node)：以 node 为起点、只向下走一条链能得到的最大「单边贡献」
static int gain(TreeNode* node, int& ans) {
    if (node == nullptr) return 0;
    int left = max(0, gain(node->left, ans));    // 负贡献不如不走，直接舍弃
    int right = max(0, gain(node->right, ans));
    // 以 node 为「拐点」的完整路径：左链 + node + 右链
    ans = max(ans, node->val + left + right);
    // 向上返回时只能选一侧延伸，否则路径会分叉
    return node->val + max(left, right);
}

int maxPathSum(TreeNode* root) {
    int ans = INT_MIN;
    gain(root, ans);
    return ans;
}
