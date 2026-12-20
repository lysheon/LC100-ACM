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
#include <functional>
using namespace std;

// 判题环境已预定义 struct TreeNode（val/left/right）与构造函数 TreeNode(v, left, right)，请勿重复定义

bool isValidBST(TreeNode* root) {
    // node 的值必须落在开区间 (lo, hi) 内；用 long long 极值表示无约束（节点值为 int，不会触碰边界）
    function<bool(TreeNode*, long long, long long)> check = [&](TreeNode* node, long long lo, long long hi) -> bool {
        if (node == nullptr) return true;
        if (node->val <= lo) return false; // 必须严格大于下界
        if (node->val >= hi) return false; // 必须严格小于上界
        return check(node->left, lo, node->val) && check(node->right, node->val, hi);
    };
    return check(root, LLONG_MIN, LLONG_MAX);
}
