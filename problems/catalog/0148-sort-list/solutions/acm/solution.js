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

  // 归并排序
  const sortList = function(h) {
    if (h === null || h.next === null) return h;
    let slow = h;
    let fast = h.next;
    while (fast !== null && fast.next !== null) {
      slow = slow.next;
      fast = fast.next.next;
    }
    const mid = slow.next;
    slow.next = null;
    let left = sortList(h);
    let right = sortList(mid);
    const dummy = { val: 0, next: null };
    let cur = dummy;
    while (left !== null && right !== null) {
      if (left.val <= right.val) {
        cur.next = left;
        left = left.next;
      } else {
        cur.next = right;
        right = right.next;
      }
      cur = cur.next;
    }
    cur.next = left !== null ? left : right;
    return dummy.next;
  };
  head = sortList(head);

  // 输出排序后的链表
  const out = [];
  let cur = head;
  while (cur !== null) {
    out.push(cur.val);
    cur = cur.next;
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
