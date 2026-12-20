#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <list>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <climits>
using namespace std;

// 判题环境已预定义 struct TreeNode（val/left/right）与构造函数 TreeNode(v, left, right)，请勿重复定义
void flatten(TreeNode* root) {
    TreeNode* cur = root;
    while (cur != nullptr) {
        if (cur->left != nullptr) {
            // 左子树的最右节点：前序遍历中左子树的最后一个节点
            TreeNode* prev = cur->left;
            while (prev->right != nullptr) prev = prev->right;
            prev->right = cur->right; // 原右子树接到它后面
            cur->right = cur->left;   // 左子树整体移到右侧
            cur->left = nullptr;
        }
        cur = cur->right;
    }
}
