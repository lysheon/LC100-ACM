const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const tokens = n > 0 ? lines[1].trim().split(/\s+/) : [];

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

  // 「根 → 右 → 左」DFS：每层第一个被访问到的节点即为右视图的一员
  const out = [];
  function dfs(node, depth) {
    if (node === null) return;
    if (depth === out.length) out.push(node.val);
    dfs(node.right, depth + 1);
    dfs(node.left, depth + 1);
  }
  dfs(root, 0);
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
