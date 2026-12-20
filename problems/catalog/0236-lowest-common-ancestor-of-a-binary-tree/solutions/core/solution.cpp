#include <vector>
#include <queue>
using namespace std;

// 判题环境已预定义 struct TreeNode（val/left/right）与构造函数 TreeNode(v, left, right)，请勿重复定义

TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    // 后序遍历：空节点、或遇到 p / q 本身时直接返回当前节点
    if (root == nullptr || root == p || root == q) return root;
    TreeNode* left = lowestCommonAncestor(root->left, p, q);   // 左子树中找到的节点
    TreeNode* right = lowestCommonAncestor(root->right, p, q); // 右子树中找到的节点
    if (left != nullptr && right != nullptr) return root;      // p、q 分居两侧，当前节点即 LCA
    return left != nullptr ? left : right;                     // 否则把非空的一侧结果向上传递
}
