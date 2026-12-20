const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const len = Number(lines[0]);
  const vals = len > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const n = Number(lines[2]);

  // 构造链表
  const dummy = { val: 0, next: null };
  let cur = dummy;
  for (const v of vals) {
    cur.next = { val: v, next: null };
    cur = cur.next;
  }

  // 双指针：fast 先走 n 步，再与 slow 同步走到 fast 为尾节点
  let fast = dummy;
  let slow = dummy;
  for (let i = 0; i < n; i++) fast = fast.next;
  while (fast.next !== null) {
    fast = fast.next;
    slow = slow.next;
  }
  slow.next = slow.next.next;

  // 输出删除后的链表
  const out = [];
  let node = dummy.next;
  while (node !== null) {
    out.push(node.val);
    node = node.next;
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
