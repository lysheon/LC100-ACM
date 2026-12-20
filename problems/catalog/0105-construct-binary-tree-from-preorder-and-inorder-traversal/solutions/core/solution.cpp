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

TreeNode* buildTree(vector<int>& preorder, vector<int>& inorder) {
    unordered_map<int, int> index; // 中序：值 -> 下标
    for (int i = 0; i < (int)inorder.size(); i++) index[inorder[i]] = i;
    int pre = 0; // 前序序列中当前子树根的位置
    function<TreeNode*(int, int)> build = [&](int lo, int hi) -> TreeNode* { // 中序区间 [lo, hi]
        if (lo > hi) return nullptr;
        TreeNode* node = new TreeNode(preorder[pre++]);
        int mid = index[node->val];
        node->left = build(lo, mid - 1);  // 先建左子树，按序消费前序序列
        node->right = build(mid + 1, hi);
        return node;
    };
    return build(0, (int)inorder.size() - 1);
}
