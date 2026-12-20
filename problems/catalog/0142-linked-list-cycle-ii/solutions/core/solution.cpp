// 判题环境已预定义 struct ListNode（val/next）与构造函数 ListNode(v, next)，请勿重复定义
ListNode* detectCycle(ListNode* head) {
  ListNode* slow = head;
  ListNode* fast = head;
  // 第一阶段：快慢指针，相遇则有环
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) {
      // 第二阶段：从头节点与相遇点同步各走一步，相遇处即环入口
      ListNode* p = head;
      while (p != slow) {
        p = p->next;
        slow = slow->next;
      }
      return p;
    }
  }
  return nullptr;
}
