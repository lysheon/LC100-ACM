const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const vals = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  // 构造链表
  let head = null;
  let tail = null;
  for (const v of vals) {
    const node = { val: v, next: null };
    if (head === null) head = node;
    else tail.next = node;
    tail = node;
  }

  // 迭代反转
  let prev = null;
  let cur = head;
  while (cur !== null) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }

  // 输出反转后的链表
  const out = [];
  while (prev !== null) {
    out.push(prev.val);
    prev = prev.next;
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
