const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const nums = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  // 分治建树：中点做根，左右区间分别建左右子树
  function build(lo, hi) {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    const node = { val: nums[mid], left: null, right: null };
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  }

  const root = build(0, nums.length - 1);

  // 中序遍历（BST 的中序遍历即升序序列）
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
