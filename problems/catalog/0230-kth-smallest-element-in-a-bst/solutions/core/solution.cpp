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
#include <functional>
using namespace std;

// 判题环境已预定义 struct TreeNode（val/left/right）与构造函数 TreeNode(v, left, right)，请勿重复定义
int kthSmallest(TreeNode* root, int k) {
    int count = 0; // 已访问的节点数
    int ans = 0;
    function<void(TreeNode*)> dfs = [&](TreeNode* node) {
        if (node == nullptr || count >= k) return; // 已找到答案，提前终止
        dfs(node->left);
        count += 1;
        if (count == k) {
            ans = node->val; // 中序第 k 个节点即为答案
            return;
        }
        dfs(node->right);
    };
    dfs(root);
    return ans;
}
