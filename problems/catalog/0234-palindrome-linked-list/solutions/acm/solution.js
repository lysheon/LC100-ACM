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

  // 快慢指针找中点
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  // 反转后半段
  let prev = null;
  while (slow !== null) {
    const next = slow.next;
    slow.next = prev;
    prev = slow;
    slow = next;
  }
  // 两端对撞比较
  let left = head;
  let right = prev;
  let ok = true;
  while (right !== null) {
    if (left.val !== right.val) {
      ok = false;
      break;
    }
    left = left.next;
    right = right.next;
  }
  console.log(ok ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
