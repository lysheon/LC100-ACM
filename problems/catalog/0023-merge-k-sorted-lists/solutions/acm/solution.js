const fs = require('node:fs');

function main(input) {
  const lines = input.trim().split('\n');
  const k = Number(lines[0]);

  // 解析 k 个链表并构造（节点为 { val, next }）
  const buildList = (vals) => {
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
  const lists = [];
  for (let i = 1; i <= k; i++) {
    const parts = lines[i].trim().split(/\s+/).map(Number);
    lists.push(buildList(parts.slice(1)));
  }

  const mergeTwo = function(l1, l2) {
    const dummy = { val: 0, next: null };
    let cur = dummy;
    while (l1 !== null && l2 !== null) {
      if (l1.val <= l2.val) {
        cur.next = l1;
        l1 = l1.next;
      } else {
        cur.next = l2;
        l2 = l2.next;
      }
      cur = cur.next;
    }
    cur.next = l1 !== null ? l1 : l2;
    return dummy.next;
  };

  let arr = lists.filter((h) => h !== null);
  while (arr.length > 1) {
    const next = [];
    for (let i = 0; i < arr.length; i += 2) {
      next.push(i + 1 < arr.length ? mergeTwo(arr[i], arr[i + 1]) : arr[i]);
    }
    arr = next;
  }

  const out = [];
  let cur = arr.length ? arr[0] : null;
  while (cur !== null) {
    out.push(cur.val);
    cur = cur.next;
  }
  console.log(out.join(' '));
}

main(fs.readFileSync(0, 'utf8'));
