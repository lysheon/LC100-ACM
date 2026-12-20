const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const tokens = n > 0 ? lines[1].trim().split(/\s+/) : [];
  const arr = tokens.map((t) => (t === 'null' ? null : Number(t)));

  // 按层序数组构造二叉树
  let root = null;
  if (arr.length > 0 && arr[0] !== null) {
    const nodes = arr.map((v) => (v === null ? null : { val: v, left: null, right: null }));
    let j = 1;
    for (let i = 0; i < nodes.length; i++) {
      if (nodes[i] === null) continue;
      if (j < nodes.length) nodes[i].left = nodes[j++] || null;
      if (j < nodes.length) nodes[i].right = nodes[j++] || null;
    }
    root = nodes[0];
  }

  // 递归翻转
  function invert(node) {
    if (node === null) return null;
    const left = invert(node.left);
    const right = invert(node.right);
    node.left = right;
    node.right = left;
    return node;
  }
  invert(root);

  // 层序序列化：中间 null 保留，末尾 null 省略
  const out = [];
  if (root !== null) {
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
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
