#include <iostream>
#include <string>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {}
};

// 层序标记构造二叉树
TreeNode* buildTree(const vector<string>& tokens) {
    if (tokens.empty() || tokens[0] == "null") return nullptr;
    vector<TreeNode*> nodes(tokens.size(), nullptr);
    for (size_t i = 0; i < tokens.size(); i++)
        if (tokens[i] != "null") nodes[i] = new TreeNode(stoi(tokens[i]));
    size_t j = 1;
    for (size_t i = 0; i < nodes.size(); i++) {
        if (!nodes[i]) continue;
        if (j < nodes.size()) nodes[i]->left = nodes[j++];
        if (j < nodes.size()) nodes[i]->right = nodes[j++];
    }
    return nodes[0];
}

// 按值查找节点（题目保证值唯一且存在）
TreeNode* findNode(TreeNode* root, int val) {
    if (root == nullptr) return nullptr;
    if (root->val == val) return root;
    TreeNode* left = findNode(root->left, val);
    return left != nullptr ? left : findNode(root->right, val);
}

// 后序遍历求最近公共祖先
TreeNode* lca(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (root == nullptr || root == p || root == q) return root;
    TreeNode* left = lca(root->left, p, q);
    TreeNode* right = lca(root->right, p, q);
    if (left != nullptr && right != nullptr) return root;
    return left != nullptr ? left : right;
}

int main() {
    int n;
    cin >> n;
    vector<string> tokens(n);
    for (int i = 0; i < n; i++) cin >> tokens[i];
    int pVal, qVal;
    cin >> pVal >> qVal;

    TreeNode* root = buildTree(tokens);
    TreeNode* ans = lca(root, findNode(root, pVal), findNode(root, qVal));
    if (ans != nullptr) cout << ans->val << endl;
    else cout << "null" << endl;
    return 0;
}
