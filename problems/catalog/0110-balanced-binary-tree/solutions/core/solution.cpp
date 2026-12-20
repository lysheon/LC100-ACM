#include <bits/stdc++.h>
using namespace std;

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
