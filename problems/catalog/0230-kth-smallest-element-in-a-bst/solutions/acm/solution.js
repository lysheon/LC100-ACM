const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const tokens = n > 0 ? lines[1].trim().split(/\s+/) : [];
  const k = Number(lines[2]);

  // 按层序构造二叉树（null 表示空节点）
  function buildTree(tokens) {
    if (tokens.length === 0 || tokens[0] === 'null') return null;
    const nodes = tokens.map(function(t) {
      return t === 'null' ? null : { val: Number(t), left: null, right: null };
    });
    let j = 1;
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i] === null) continue;
      if (j < nodes.length) nodes[i].left = nodes[j++];
      if (j < nodes.length) nodes[i].right = nodes[j++];
    }
    return nodes[0];
  }
  const root = buildTree(tokens);

  // 中序遍历，第 k 个访问到的节点即为答案
  let count = 0;
  let ans = 0;
  function dfs(node) {
    if (node === null || count >= k) return;
    dfs(node.left);
    count += 1;
    if (count === k) {
      ans = node.val;
      return;
    }
    dfs(node.right);
  }
  dfs(root);
  console.log(ans);
}

main(fs.readFileSync(0, 'utf8'));
