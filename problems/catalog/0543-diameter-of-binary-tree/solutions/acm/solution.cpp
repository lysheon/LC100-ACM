#include <iostream>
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

struct TreeNode {
  int val;
  TreeNode* left;
  TreeNode* right;
  TreeNode(int v = 0) : val(v), left(nullptr), right(nullptr) {}
};

// 层序标记构造二叉树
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
  vector<string> tokens(n);
  for (int i = 0; i < n; i++) cin >> tokens[i];

  int ans = 0;
  // 返回子树高度（节点数），顺带更新直径
  function<int(TreeNode*)> depth = [&](TreeNode* node) -> int {
    if (!node) return 0;
    int l = depth(node->left);
    int r = depth(node->right);
    ans = max(ans, l + r);
    return max(l, r) + 1;
  };
  depth(buildTree(tokens));
  cout << ans << '\n';
  return 0;
}
