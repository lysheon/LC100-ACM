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

  // 判断两棵树是否互为镜像
  function isMirror(a, b) {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    return a.val === b.val && isMirror(a.left, b.right) && isMirror(a.right, b.left);
  }

  const root = buildTree(arr);
  const ok = root === null || isMirror(root.left, root.right);
  console.log(ok ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
