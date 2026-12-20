var swapPairs = function(head) {
  // 递归边界：空链表或只剩一个节点时无需交换
  if (head === null || head.next === null) return head;
  const second = head.next;           // 一对中的第二个节点
  head.next = swapPairs(second.next); // 剩余部分递归交换后接回 head 后面
  second.next = head;                 // second 提到前面，成为这一对新头
  return second;
};
