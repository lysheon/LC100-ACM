var hasCycle = function(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;       // 慢指针走一步
    fast = fast.next.next;  // 快指针走两步
    if (slow === fast) return true; // 相遇说明有环
  }
  return false; // 快指针走到尽头说明无环
};
