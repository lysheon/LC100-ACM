const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const c = Number(lines[0]);
  const shared = c > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const a = Number(lines[2]);
  const aOnly = a > 0 ? lines[3].trim().split(/\s+/).map(Number) : [];
  const b = Number(lines[4]);
  const bOnly = b > 0 ? lines[5].trim().split(/\s+/).map(Number) : [];

  const build = (vals) => {
    let head = null;
    let tail = null;
    for (const v of vals) {
      const node = { val: v, next: null };
      if (head === null) head = node;
      else tail.next = node;
      tail = node;
    }
    return head;
  };

  // 共享段只构造一次，两条独有段的末尾都指向它：交点在两条链表中是同一个对象
  const sharedHead = build(shared);
  const attach = (only) => {
    if (only.length === 0) return sharedHead;
    const h = build(only);
    let t = h;
    while (t.next !== null) t = t.next;
    t.next = sharedHead;
    return h;
  };
  const headA = attach(aOnly);
  const headB = attach(bOnly);

  // 双指针：走完自己的链表后换到对方链表头，必在交点（或 null）相遇
  let pA = headA;
  let pB = headB;
  while (pA !== pB) {
    pA = pA === null ? headB : pA.next;
    pB = pB === null ? headA : pB.next;
  }
  console.log(pA === null ? 'null' : pA.val);
}

main(fs.readFileSync(0, 'utf8'));
