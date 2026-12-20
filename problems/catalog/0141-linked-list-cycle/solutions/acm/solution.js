const fs = require('node:fs');

function main(input) {
  const lines = input.split('\n');
  const n = Number(lines[0]);
  const vals = n > 0 ? lines[1].trim().split(/\s+/).map(Number) : [];
  const pos = Number(lines[2]);

  // 构造链表，记录所有节点以便接环
  let head = null;
  let tail = null;
  const nodes = [];
  for (const v of vals) {
    const node = { val: v, next: null };
    if (head === null) head = node;
    else tail.next = node;
    tail = node;
    nodes.push(node);
  }
  // pos >= 0 时把尾节点接到 pos 位置的节点上，形成环
  if (pos >= 0 && pos < nodes.length) {
    tail.next = nodes[pos];
  }

  // Floyd 快慢指针判环
  let slow = head;
  let fast = head;
  let hasCycle = false;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      hasCycle = true;
      break;
    }
  }
  console.log(hasCycle ? 'true' : 'false');
}

main(fs.readFileSync(0, 'utf8'));
