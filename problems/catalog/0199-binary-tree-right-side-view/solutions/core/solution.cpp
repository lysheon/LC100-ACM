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
vector<int> rightSideView(TreeNode* root) {
    vector<int> res;
    // 按「根 → 右 → 左」遍历：每层第一个被访问到的节点就是最右侧节点
    function<void(TreeNode*, int)> dfs = [&](TreeNode* node, int depth) {
        if (node == nullptr) return;
        if (depth == (int)res.size()) res.push_back(node->val);
        dfs(node->right, depth + 1);
        dfs(node->left, depth + 1);
    };
    dfs(root, 0);
    return res;
}
