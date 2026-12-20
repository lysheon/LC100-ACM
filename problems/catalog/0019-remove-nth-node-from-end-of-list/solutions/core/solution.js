var removeNthFromEnd = function(head, n) {
  const dummy = { val: 0, next: head }; // 哨兵：统一处理删除头节点的情况
  let fast = dummy;
  let slow = dummy;
  for (let i = 0; i < n; i++) fast = fast.next; // 拉开 n 步间距
  while (fast.next !== null) { // fast 到尾时，slow 正好在待删节点的前驱
    fast = fast.next;
    slow = slow.next;
  }
  slow.next = slow.next.next;
  return dummy.next;
};
