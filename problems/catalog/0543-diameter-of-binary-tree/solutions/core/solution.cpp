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
int diameterOfBinaryTree(TreeNode* root) {
  int ans = 0;
  // 返回以 node 为根的子树高度（节点数），顺带更新直径
  function<int(TreeNode*)> depth = [&](TreeNode* node) -> int {
    if (!node) return 0;
    int l = depth(node->left);
    int r = depth(node->right);
    ans = max(ans, l + r); // 经过 node 的最长路径 = 左高 + 右高（边数）
    return max(l, r) + 1;
  };
  depth(root);
  return ans;
}
