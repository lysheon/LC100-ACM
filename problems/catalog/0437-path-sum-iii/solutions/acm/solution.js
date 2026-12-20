const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const tokens = n > 0 ? lines[1].trim().split(/\s+/) : [];
  const targetSum = Number(lines[2]);
  const arr = tokens.map((t) => (t === 'null' ? null : Number(t)));

  // 层序数组构造二叉树
  function buildTree(a) {
    if (a.length === 0 || a[0] === null) return null;
    const nodes = a.map((v) => (v === null ? null : { val: v, left: null, right: null }));
    let j = 1;
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i] === null) continue;
      if (j < nodes.length) nodes[i].left = nodes[j++];
      if (j < nodes.length) nodes[i].right = nodes[j++];
    }
    return nodes[0];
  }

  // 前缀和 + 哈希表
  const map = new Map();
  map.set(0, 1);
  let count = 0;
  const dfs = (node, curr) => {
    if (node === null) return;
    curr += node.val;
    count += map.get(curr - targetSum) || 0;
    map.set(curr, (map.get(curr) || 0) + 1);
    dfs(node.left, curr);
    dfs(node.right, curr);
    map.set(curr, map.get(curr) - 1);
  };

  dfs(buildTree(arr), 0);
  console.log(count);
}

main(fs.readFileSync(0, 'utf8'));
