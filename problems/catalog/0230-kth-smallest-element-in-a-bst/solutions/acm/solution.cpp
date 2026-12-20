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
    int k;
    cin >> k;
    TreeNode* root = buildTree(tokens);

    // 中序遍历，第 k 个访问到的节点即为答案
    int count = 0;
    int ans = 0;
    function<void(TreeNode*)> dfs = [&](TreeNode* node) {
        if (node == nullptr || count >= k) return;
        dfs(node->left);
        count += 1;
        if (count == k) {
            ans = node->val;
            return;
        }
        dfs(node->right);
    };
    dfs(root);

    cout << ans << endl;
    return 0;
}
