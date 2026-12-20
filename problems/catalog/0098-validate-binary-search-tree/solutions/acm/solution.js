const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const tokens = n > 0 ? lines[1].trim().split(/\s+/) : [];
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

  // 上下界递归：node 的值必须落在开区间 (lo, hi) 内
  function check(node, lo, hi) {
    if (node === null) return true;
    if (lo !== null && node.val <= lo) return false;
    if (hi !== null && node.val >= hi) return false;
    return check(node.left, lo, node.val) && check(node.right, node.val, hi);
  }

  console.log(check(buildTree(arr), null, null) ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
