var detectCycle = function(head) {
  let slow = head;
  let fast = head;
  // 第一阶段：快慢指针，相遇则有环
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      // 第二阶段：从头节点与相遇点同步各走一步，相遇处即环入口
      let p = head;
      while (p !== slow) {
        p = p.next;
        slow = slow.next;
      }
      return p;
    }
  }
  return null;
};
