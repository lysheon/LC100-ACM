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
#include <sstream>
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
  string line;
  getline(cin, line); // 吃掉第一行末尾的换行
  getline(cin, line); // 第二行：n 个标记（n = 0 时为空行）
  vector<string> tokens;
  if (n > 0) {
    istringstream iss(line);
    string t;
    while (iss >> t) tokens.push_back(t);
  }
  int targetSum;
  cin >> targetSum;

  // 前缀和 + 哈希表
  unordered_map<long long, int> prefix;
  prefix[0] = 1;
  int count = 0;
  function<void(TreeNode*, long long)> dfs = [&](TreeNode* node, long long curr) {
    if (!node) return;
    curr += node->val;
    count += prefix[curr - targetSum];
    prefix[curr]++;
    dfs(node->left, curr);
    dfs(node->right, curr);
    prefix[curr]--;
  };
  dfs(buildTree(tokens), 0);
  cout << count << '\n';
  return 0;
}
