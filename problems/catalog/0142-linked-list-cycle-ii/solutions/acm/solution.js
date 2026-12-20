const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const vals = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const pos = Number(lines[2]);

  // 构造带环链表：nodes 保存所有节点，尾节点指向 nodes[pos]
  const nodes = vals.map((v) => ({ val: v, next: null }));
  for (let i = 0; i + 1 < n; i++) nodes[i].next = nodes[i + 1];
  if (pos >= 0 && pos < n) nodes[n - 1].next = nodes[pos];
  const head = n > 0 ? nodes[0] : null;

  // Floyd 快慢指针
  let slow = head;
  let fast = head;
  let entry = null;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      while (p !== slow) {
        p = p.next;
        slow = slow.next;
      }
      entry = p;
      break;
    }
  }

  console.log(entry === null ? -1 : nodes.indexOf(entry));
}

main(fs.readFileSync(0, 'utf8'));
