var isPalindrome = function(head) {
  // 快慢指针找中点：fast 走两步、slow 走一步，fast 到尾时 slow 在后半段起点
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  // 反转后半段
  let prev = null;
  while (slow !== null) {
    const next = slow.next;
    slow.next = prev;
    prev = slow;
    slow = next;
  }
  // 两端对撞比较：后半段不长于前半段，右指针先走完
  let left = head;
  let right = prev;
  while (right !== null) {
    if (left.val !== right.val) return false;
    left = left.next;
    right = right.next;
  }
  return true;
};
