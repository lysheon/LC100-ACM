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

  // 原地展开：寻找左子树最右节点，O(1) 额外空间
  let cur = root;
  while (cur !== null) {
    if (cur.left !== null) {
      let prev = cur.left;
      while (prev.right !== null) prev = prev.right;
      prev.right = cur.right;
      cur.right = cur.left;
      cur.left = null;
    }
    cur = cur.right;
  }

  // 层序序列化（末尾 null 省略）
  const out = [];
  const queue = [root];
  while (queue.length > 0) {
    const node = queue.shift();
    if (node === null) {
      out.push('null');
    } else {
      out.push(String(node.val));
      queue.push(node.left);
      queue.push(node.right);
    }
  }
  while (out.length > 0 && out[out.length - 1] === 'null') out.pop();
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
