var copyRandomList = function(head) {
  if (head === null) return null;
  const map = new Map(); // 原节点 -> 拷贝节点
  // 第一遍：为每个原节点创建拷贝节点
  let cur = head;
  while (cur !== null) {
    map.set(cur, { val: cur.val, next: null, random: null });
    cur = cur.next;
  }
  // 第二遍：通过映射把拷贝节点的 next / random 接上
  cur = head;
  while (cur !== null) {
    const copy = map.get(cur);
    copy.next = cur.next === null ? null : map.get(cur.next);
    copy.random = cur.random === null ? null : map.get(cur.random);
    cur = cur.next;
  }
  return map.get(head);
};
