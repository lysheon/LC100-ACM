var reverseList = function(head) {
  let prev = null;
  let cur = head;
  while (cur !== null) {
    const next = cur.next; // 暂存后继
    cur.next = prev;       // 反转指针
    prev = cur;            // prev 前移
    cur = next;            // cur 前移
  }
  return prev;
};
