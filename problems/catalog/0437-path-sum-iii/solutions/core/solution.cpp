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
int pathSum(TreeNode* root, int targetSum) {
  // 前缀和 + 哈希表：curr 为根到当前节点的路径和，
  // 若 curr - targetSum 曾在祖先路径上出现过，中间那段就是一条合法路径
  unordered_map<long long, int> prefix; // 前缀和 -> 出现次数
  prefix[0] = 1; // 空前缀：从根开始的路径
  int count = 0;
  function<void(TreeNode*, long long)> dfs = [&](TreeNode* node, long long curr) {
    if (!node) return;
    curr += node->val;
    count += prefix[curr - targetSum];
    prefix[curr]++;
    dfs(node->left, curr);
    dfs(node->right, curr);
    prefix[curr]--; // 回溯：离开当前子树前撤销本层的前缀和
  };
  dfs(root, 0);
  return count;
}
