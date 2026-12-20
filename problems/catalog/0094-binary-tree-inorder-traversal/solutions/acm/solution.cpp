#include <iostream>
#include <sstream>
#include <vector>
#include <string>
#include <functional>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};

// 按层序构造二叉树（null 表示空节点）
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
    string line;
    getline(cin, line); // 吃掉第一行剩余部分
    getline(cin, line); // 第二行：层序标记（按整行解析，n = 0 时为空行）
    vector<string> tokens;
    {
        istringstream iss(line);
        string t;
        while (iss >> t) tokens.push_back(t);
    }
    TreeNode* root = buildTree(tokens);

    // 递归中序遍历
    vector<string> out;
    function<void(TreeNode*)> inorder = [&](TreeNode* node) {
        if (node == nullptr) return;
        inorder(node->left);
        out.push_back(to_string(node->val));
        inorder(node->right);
    };
    inorder(root);

    for (size_t i = 0; i < out.size(); i++) {
        if (i) cout << ' ';
        cout << out[i];
    }
    cout << '\n'; // 空树时这里输出一个空行
    return 0;
}
