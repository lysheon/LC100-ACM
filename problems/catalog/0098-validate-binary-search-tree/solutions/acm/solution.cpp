#include <iostream>
#include <vector>
#include <string>
#include <functional>
#include <climits>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};

// 层序数组构造二叉树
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

// 上下界递归：node 的值必须落在开区间 (lo, hi) 内
bool check(TreeNode* node, long long lo, long long hi) {
    if (node == nullptr) return true;
    if (node->val <= lo) return false;
    if (node->val >= hi) return false;
    return check(node->left, lo, node->val) && check(node->right, node->val, hi);
}

int main() {
    int n;
    cin >> n;
    vector<string> tokens(n);
    for (int i = 0; i < n; i++) cin >> tokens[i];
    cout << (check(buildTree(tokens), LLONG_MIN, LLONG_MAX) ? "true" : "false") << '\n';
    return 0;
}
