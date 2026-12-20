var getIntersectionNode = function(headA, headB) {
  let pA = headA;
  let pB = headB;
  // 各自走完自己的链表后换到对方链表头：
  // pA 走 a + c + b 步、pB 走 b + c + a 步，必在交点（或 null）相遇
  while (pA !== pB) {
    pA = pA === null ? headB : pA.next;
    pB = pB === null ? headA : pB.next;
  }
  return pA;
};
