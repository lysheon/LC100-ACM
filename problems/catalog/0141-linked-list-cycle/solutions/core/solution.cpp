// 判题环境已预定义 struct ListNode（val/next）与构造函数 ListNode(v, next)，请勿重复定义
bool hasCycle(ListNode* head) {
  ListNode* slow = head;
  ListNode* fast = head;
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;        // 慢指针走一步
    fast = fast->next->next;  // 快指针走两步
    if (slow == fast) return true; // 相遇说明有环
  }
  return false; // 快指针走到尽头说明无环
}
