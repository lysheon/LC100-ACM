#include <iostream>
#include <string>
#include <vector>
#include <queue>
#include <functional>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {}
};

int main() {
    int n;
    cin >> n;
    vector<string> tokens(n);
    for (int i = 0; i < n; i++) cin >> tokens[i];

    // 按层序数组构造二叉树
    TreeNode* root = nullptr;
    if (!tokens.empty() && tokens[0] != "null") {
        vector<TreeNode*> nodes(tokens.size(), nullptr);
        for (size_t i = 0; i < tokens.size(); i++)
            if (tokens[i] != "null") nodes[i] = new TreeNode(stoi(tokens[i]));
        size_t j = 1;
        for (size_t i = 0; i < nodes.size(); i++) {
            if (nodes[i] == nullptr) continue;
            if (j < nodes.size()) nodes[i]->left = nodes[j++];
            if (j < nodes.size()) nodes[i]->right = nodes[j++];
        }
        root = nodes[0];
    }

    // 递归翻转
    function<TreeNode*(TreeNode*)> invert = [&](TreeNode* node) -> TreeNode* {
        if (node == nullptr) return nullptr;
        TreeNode* left = invert(node->left);
        TreeNode* right = invert(node->right);
        node->left = right;
        node->right = left;
        return node;
    };
    invert(root);

    // 层序序列化：中间 null 保留，末尾 null 省略
    vector<string> out;
    if (root != nullptr) {
        queue<TreeNode*> q;
        q.push(root);
        while (!q.empty()) {
            TreeNode* node = q.front();
            q.pop();
            if (node == nullptr) {
                out.push_back("null");
            } else {
                out.push_back(to_string(node->val));
                q.push(node->left);
                q.push(node->right);
            }
        }
        while (!out.empty() && out.back() == "null") out.pop_back();
    }
    for (size_t i = 0; i < out.size(); i++) {
        if (i) cout << ' ';
        cout << out[i];
    }
    cout << endl;
    return 0;
}
