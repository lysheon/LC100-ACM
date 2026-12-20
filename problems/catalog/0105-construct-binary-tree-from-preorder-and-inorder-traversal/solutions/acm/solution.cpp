#include <iostream>
#include <vector>
#include <string>
#include <queue>
#include <unordered_map>
#include <functional>
using namespace std;

struct TreeNode {
    int val;
    TreeNode* left;
    TreeNode* right;
    TreeNode(int v) : val(v), left(nullptr), right(nullptr) {}
};

int main() {
    int n;
    cin >> n;
    vector<int> preorder(n), inorder(n);
    for (int i = 0; i < n; i++) cin >> preorder[i];
    for (int i = 0; i < n; i++) cin >> inorder[i];

    // 哈希表定位中序根下标 + 分治构造
    unordered_map<int, int> index;
    for (int i = 0; i < n; i++) index[inorder[i]] = i;
    int pre = 0;
    function<TreeNode*(int, int)> build = [&](int lo, int hi) -> TreeNode* {
        if (lo > hi) return nullptr;
        TreeNode* node = new TreeNode(preorder[pre++]);
        int mid = index[node->val];
        node->left = build(lo, mid - 1);  // 先建左子树，按序消费前序序列
        node->right = build(mid + 1, hi);
        return node;
    };
    TreeNode* root = build(0, n - 1);

    // 层序序列化（末尾 null 省略）
    vector<string> out;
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

    for (size_t i = 0; i < out.size(); i++) {
        if (i) cout << ' ';
        cout << out[i];
    }
    cout << '\n'; // 空树时这里输出一个空行
    return 0;
}
