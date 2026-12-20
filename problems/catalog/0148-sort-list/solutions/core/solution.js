var sortList = function(head) {
  // 归并排序
  const mergeSort = function(h) {
    if (h === null || h.next === null) return h; // 空或单节点天然有序
    // 快慢指针找中点：slow 停在前半段末尾
    let slow = h;
    let fast = h.next;
    while (fast !== null && fast.next !== null) {
      slow = slow.next;
      fast = fast.next.next;
    }
    const mid = slow.next;
    slow.next = null; // 断开前后两半
    let left = mergeSort(h);
    let right = mergeSort(mid);
    // 合并两个有序链表
    const dummy = { val: 0, next: null };
    let cur = dummy;
    while (left !== null && right !== null) {
      if (left.val <= right.val) {
        cur.next = left;
        left = left.next;
      } else {
        cur.next = right;
        right = right.next;
      }
      cur = cur.next;
    }
    cur.next = left !== null ? left : right;
    return dummy.next;
  };
  return mergeSort(head);
};
