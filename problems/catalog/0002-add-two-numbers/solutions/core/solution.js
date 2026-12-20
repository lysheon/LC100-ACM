var addTwoNumbers = function(l1, l2) {
  const dummy = { val: 0, next: null }; // 哑节点，简化头节点处理
  let cur = dummy;
  let carry = 0;
  while (l1 !== null || l2 !== null || carry > 0) {
    const x = l1 !== null ? l1.val : 0;
    const y = l2 !== null ? l2.val : 0;
    const sum = x + y + carry;
    carry = Math.floor(sum / 10); // 新的进位
    cur.next = { val: sum % 10, next: null };
    cur = cur.next;
    if (l1 !== null) l1 = l1.next;
    if (l2 !== null) l2 = l2.next;
  }
  return dummy.next;
};
