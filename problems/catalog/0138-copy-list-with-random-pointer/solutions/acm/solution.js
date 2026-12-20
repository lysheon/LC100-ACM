const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);

  // 构造带 random 指针的链表（节点为 { val, next, random } 对象）
  const nodes = [];
  const rIdx = [];
  for (let i = 0; i < n; i++) {
    const parts = lines[i + 1].trim().split(/\s+/);
    nodes.push({ val: Number(parts[0]), next: null, random: null });
    rIdx.push(Number(parts[1]));
  }
  for (let i = 0; i < n; i++) {
    nodes[i].next = i + 1 < n ? nodes[i + 1] : null;
    nodes[i].random = rIdx[i] === -1 ? null : nodes[rIdx[i]];
  }
  const head = n > 0 ? nodes[0] : null;

  // 哈希表深拷贝：第一遍建拷贝节点，第二遍接线
  const map = new Map(); // 原节点 -> 拷贝节点
  let cur = head;
  while (cur !== null) {
    map.set(cur, { val: cur.val, next: null, random: null });
    cur = cur.next;
  }
  cur = head;
  while (cur !== null) {
    const copy = map.get(cur);
    copy.next = cur.next === null ? null : map.get(cur.next);
    copy.random = cur.random === null ? null : map.get(cur.random);
    cur = cur.next;
  }

  // 序列化拷贝链表并输出
  const copies = [];
  cur = head === null ? null : map.get(head);
  while (cur !== null) {
    copies.push(cur);
    cur = cur.next;
  }
  const index = new Map(); // 拷贝节点 -> 下标
  copies.forEach((node, i) => index.set(node, i));
  for (const node of copies) {
    console.log(node.val + ' ' + (node.random === null ? -1 : index.get(node.random)));
  }
}

main(fs.readFileSync(0, 'utf8'));
