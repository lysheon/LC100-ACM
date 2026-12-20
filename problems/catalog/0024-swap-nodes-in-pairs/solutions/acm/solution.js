const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const vals = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];

  // 构造链表（节点为 { val, next } 对象）
  let head = null;
  let tail = null;
  for (const v of vals) {
    const node = { val: v, next: null };
    if (head === null) head = node;
    else tail.next = node;
    tail = node;
  }

  // 递归两两交换
  const swapPairs = function(h) {
    if (h === null || h.next === null) return h;
    const second = h.next;
    h.next = swapPairs(second.next);
    second.next = h;
    return second;
  };
  head = swapPairs(head);

  // 输出交换后的链表
  const out = [];
  let cur = head;
  while (cur !== null) {
    out.push(cur.val);
    cur = cur.next;
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
