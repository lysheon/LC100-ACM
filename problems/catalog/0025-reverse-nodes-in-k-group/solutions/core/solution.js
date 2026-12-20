var reverseKGroup = function(head, k) {
  // 先探出这一组的末尾之后的位置；不足 k 个节点则保持原样
  let tail = head;
  for (let i = 0; i < k; i++) {
    if (tail === null) return head;
    tail = tail.next;
  }
  // 翻转区间 [head, tail) 内的 k 个节点
  let prev = null;
  let cur = head;
  while (cur !== tail) {
    const next = cur.next;
    cur.next = prev;
    prev = cur;
    cur = next;
  }
  // head 已成为这一组的尾，接上下一段递归翻转的结果
  head.next = reverseKGroup(tail, k);
  return prev;
};
