#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    TreeNode(int v): val(v) {}
};

int height(TreeNode* p) {
    if (!p) return 0;
    int l = height(p->left);
    if (l < 0) return -1;
    int r = height(p->right);
    if (r < 0 || abs(l - r) > 1) return -1;
    return 1 + max(l, r);
}

bool isBalanced(TreeNode* root) {
    return height(root) >= 0;
}

TreeNode* readTree() {
    int n, value;
    cin >> n;
    if (!n) return nullptr;
    cin >> value;
    TreeNode *root = new TreeNode(value);
    queue<TreeNode*> q;
    q.push(root);
    string x;
    while (!q.empty()) {
        auto p = q.front();
        q.pop();
        for (auto slot : {&p->left, &p->right}) {
            if (cin >> x && x != "null") {
                *slot = new TreeNode(stoi(x));
                q.push(*slot);
            }
        }
    }
    return root;
}

int main() {
    auto root = readTree();
    cout << boolalpha << isBalanced(root);
    return 0;
}
