#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    TreeNode(int v): val(v) {}
};

vector<vector<int>> zigzagLevelOrder(TreeNode* root) {
    vector<vector<int>> ans;
    queue<TreeNode*> q;
    if (root) q.push(root);
    while (!q.empty()) {
        int n = q.size();
        vector<int> row(n);
        for (int i = 0; i < n; i++) {
            auto node = q.front(); q.pop();
            row[ans.size() % 2 ? n - 1 - i : i] = node->val;
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        ans.push_back(move(row));
    }
    return ans;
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
    for (auto &row : zigzagLevelOrder(root)) {
        for (int i = 0; i < row.size(); i++) {
            if (i) cout << ' ';
            cout << row[i];
        }
        cout << '\n';
    }
    return 0;
}
