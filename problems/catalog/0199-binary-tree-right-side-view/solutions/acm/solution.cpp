#include <iostream>
#include <string>
#include <vector>
#include <functional>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {}
};

// 按层序构造二叉树（null 表示空节点）
TreeNode* buildTree(vector<string>& tokens) {
    if (tokens.empty() || tokens[0] == "null") return nullptr;
    vector<TreeNode*> nodes(tokens.size(), nullptr);
    for (size_t i = 0; i < tokens.size(); i++)
        if (tokens[i] != "null") nodes[i] = new TreeNode(stoi(tokens[i]));
    size_t j = 1;
    for (size_t i = 0; i < nodes.size(); i++) {
        if (nodes[i] == nullptr) continue;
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

    // 「根 → 右 → 左」DFS：每层第一个被访问到的节点即为右视图的一员
    vector<int> out;
    function<void(TreeNode*, int)> dfs = [&](TreeNode* node, int depth) {
        if (node == nullptr) return;
        if (depth == (int)out.size()) out.push_back(node->val);
        dfs(node->right, depth + 1);
        dfs(node->left, depth + 1);
    };
    dfs(root, 0);

    for (size_t i = 0; i < out.size(); i++) {
        if (i) cout << ' ';
        cout << out[i];
    }
    cout << endl;
    return 0;
}
