const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const preorder = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const inorder = n > 0 ? lines[2].trim().split(/\s+/).map(Number) : [];

  // 哈希表定位中序根下标 + 分治构造
  const index = new Map();
  for (let i = 0; i < inorder.length; i++) index.set(inorder[i], i);
  let pre = 0;
  function build(lo, hi) {
    if (lo > hi) return null;
    const node = { val: preorder[pre++], left: null, right: null };
    const mid = index.get(node.val);
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  }
  const root = build(0, inorder.length - 1);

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
