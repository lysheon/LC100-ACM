#include <iostream>
#include <vector>
#include <string>
#include <queue>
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

int main() {
    int n;
    cin >> n;
    vector<string> tokens(n);
    for (int i = 0; i < n; i++) cin >> tokens[i];
    TreeNode* root = buildTree(tokens);

    // BFS 逐层输出（空树不输出任何内容）
    if (root != nullptr) {
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            int size = q.size(); // 本层节点数（先固定住）
            for (int i = 0; i < size; i++) {
                TreeNode* node = q.front();
                q.pop();
                if (i) cout << ' ';
                cout << node->val;
                if (node->left != nullptr) q.push(node->left);
                if (node->right != nullptr) q.push(node->right);
            }
            cout << '\n';
        }
    }
    return 0;
}
