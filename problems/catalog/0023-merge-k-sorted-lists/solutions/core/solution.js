var mergeKLists = function(lists) {
  // 两两合并（分治）：每轮把链表两两配对合并，轮数约为 log k
  const mergeTwo = function(l1, l2) {
    const dummy = { val: 0, next: null };
    let cur = dummy;
    while (l1 !== null && l2 !== null) {
      if (l1.val <= l2.val) {
        cur.next = l1;
        l1 = l1.next;
      } else {
        cur.next = l2;
        l2 = l2.next;
      }
      cur = cur.next;
    }
    cur.next = l1 !== null ? l1 : l2;
    return dummy.next;
  };

  let arr = lists.filter((h) => h !== null);
  if (arr.length === 0) return null;
  while (arr.length > 1) {
    const next = [];
    for (let i = 0; i < arr.length; i += 2) {
      next.push(i + 1 < arr.length ? mergeTwo(arr[i], arr[i + 1]) : arr[i]);
    }
    arr = next;
  }
  return arr[0];
};
