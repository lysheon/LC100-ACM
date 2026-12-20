// 判题环境已预定义 struct ListNode（val/next）与构造函数 ListNode(v, next)，请勿重复定义
ListNode* getIntersectionNode(ListNode* headA, ListNode* headB) {
  ListNode* pA = headA;
  ListNode* pB = headB;
  // 各自走完自己的链表后换到对方链表头：
  // pA 走 a + c + b 步、pB 走 b + c + a 步，必在交点（或 nullptr）相遇
  while (pA != pB) {
    pA = pA == nullptr ? headB : pA->next;
    pB = pB == nullptr ? headA : pB->next;
  }
  return pA;
}
