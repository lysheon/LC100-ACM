#include <iostream>
#include <climits>
#include <sstream>
#include <string>
#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v = 0, TreeNode* l = nullptr, TreeNode* r = nullptr) : val(v), left(l), right(r) {}
};

// 层序数组构造二叉树
TreeNode* buildTree(const vector<string>& tokens) {
    if (tokens.empty() || tokens[0] == "null") return nullptr;
    vector<TreeNode*> nodes(tokens.size(), nullptr);
    for (size_t i = 0; i < tokens.size(); i++) {
        if (tokens[i] != "null") nodes[i] = new TreeNode(stoi(tokens[i]));
    }
    size_t j = 1;
    for (size_t i = 0; i < nodes.size(); i++) {
        if (nodes[i] == nullptr) continue;
        if (j < nodes.size()) nodes[i]->left = nodes[j++];
        if (j < nodes.size()) nodes[i]->right = nodes[j++];
    }
    return nodes[0];
}

int ans = INT_MIN;

int gain(TreeNode* node) {
    if (node == nullptr) return 0;
    int left = max(0, gain(node->left));
    int right = max(0, gain(node->right));
    ans = max(ans, node->val + left + right);
    return node->val + max(left, right);
}

int main() {
    int n;
    cin >> n;
    string line;
    getline(cin, line); // 消费第一行剩余
    vector<string> tokens;
    if (n > 0 && getline(cin, line)) {
        istringstream iss(line);
        string t;
        while (iss >> t) tokens.push_back(t);
    }

    gain(buildTree(tokens));
    cout << ans << endl;
    return 0;
}
