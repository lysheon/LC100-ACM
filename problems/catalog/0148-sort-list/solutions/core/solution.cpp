// 判题环境已预定义 struct ListNode（val/next）与构造函数 ListNode(v, next)，请勿重复定义
// 归并排序
static ListNode* mergeSort(ListNode* h) {
  if (h == nullptr || h->next == nullptr) return h; // 空或单节点天然有序
  // 快慢指针找中点：slow 停在前半段末尾
  ListNode* slow = h;
  ListNode* fast = h->next;
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
  }
  ListNode* mid = slow->next;
  slow->next = nullptr; // 断开前后两半
  ListNode* left = mergeSort(h);
  ListNode* right = mergeSort(mid);
  // 合并两个有序链表
  ListNode dummy;
  ListNode* cur = &dummy;
  while (left != nullptr && right != nullptr) {
    if (left->val <= right->val) {
      cur->next = left;
      left = left->next;
    } else {
      cur->next = right;
      right = right->next;
    }
    cur = cur->next;
  }
  cur->next = left != nullptr ? left : right;
  return dummy.next;
}

ListNode* sortList(ListNode* head) {
  return mergeSort(head);
}
