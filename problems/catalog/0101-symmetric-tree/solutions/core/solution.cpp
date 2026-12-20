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

bool isSymmetric(TreeNode* root) {
    // 判断两棵树是否互为镜像
    function<bool(TreeNode*, TreeNode*)> isMirror = [&](TreeNode* a, TreeNode* b) -> bool {
        if (a == nullptr && b == nullptr) return true;
        if (a == nullptr || b == nullptr) return false;
        return a->val == b->val
            && isMirror(a->left, b->right)   // 外侧对外侧
            && isMirror(a->right, b->left);  // 内侧对内侧
    };
    return root == nullptr || isMirror(root->left, root->right);
}
