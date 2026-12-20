const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const a = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const m = Number(lines[2]);
  const b = m > 0 ? lines[3].trim().split(/\s+/).map(Number) : [];

  // 由数组构造链表
  function buildList(arr) {
    const dummy = { val: 0, next: null };
    let cur = dummy;
    for (const v of arr) {
      cur.next = { val: v, next: null };
      cur = cur.next;
    }
    return dummy.next;
  }

  let l1 = buildList(a);
  let l2 = buildList(b);

  // 逐位相加，结果存入数组
  const out = [];
  let carry = 0;
  while (l1 !== null || l2 !== null || carry > 0) {
    const x = l1 !== null ? l1.val : 0;
    const y = l2 !== null ? l2.val : 0;
    const sum = x + y + carry;
    carry = Math.floor(sum / 10);
    out.push(sum % 10);
    if (l1 !== null) l1 = l1.next;
    if (l2 !== null) l2 = l2.next;
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
