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

  // 递归中序遍历
  const out = [];
  function inorder(node) {
    if (node === null) return;
    inorder(node.left);
    out.push(node.val);
    inorder(node.right);
  }
  inorder(root);
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
