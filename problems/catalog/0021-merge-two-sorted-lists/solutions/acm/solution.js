const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const vals1 = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const m = Number(lines[2]);
  const vals2 = m > 0 ? lines[3].trim().split(/\s+/).map(Number) : [];

  // 构造链表
  function buildList(vals) {
    const dummy = { val: 0, next: null };
    let cur = dummy;
    for (const v of vals) {
      cur.next = { val: v, next: null };
      cur = cur.next;
    }
    return dummy.next;
  }

  // 递归合并
  function merge(l1, l2) {
    if (l1 === null) return l2;
    if (l2 === null) return l1;
    if (l1.val <= l2.val) {
      l1.next = merge(l1.next, l2);
      return l1;
    }
    l2.next = merge(l1, l2.next);
    return l2;
  }

  let head = merge(buildList(vals1), buildList(vals2));

  // 输出合并后的链表（空链表输出空行）
  const out = [];
  while (head !== null) {
    out.push(head.val);
    head = head.next;
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
