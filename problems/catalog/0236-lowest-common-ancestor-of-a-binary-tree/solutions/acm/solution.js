const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const tokens = n > 0 ? lines[1].trim().split(/\s+/) : [];
  const pVal = Number(lines[2]);
  const qVal = Number(lines[3]);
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

  // 按值查找节点（题目保证值唯一且存在）
  function find(root, val) {
    if (root === null) return null;
    if (root.val === val) return root;
    return find(root.left, val) || find(root.right, val);
  }

  // 后序遍历求最近公共祖先
  function lca(root, p, q) {
    if (root === null || root === p || root === q) return root;
    const left = lca(root.left, p, q);
    const right = lca(root.right, p, q);
    if (left !== null && right !== null) return root;
    return left !== null ? left : right;
  }

  const root = buildTree(arr);
  const ans = lca(root, find(root, pVal), find(root, qVal));
  console.log(ans === null ? null : ans.val);
}

main(fs.readFileSync(0, 'utf8'));
