class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function reorderList(head) {
    let slow = head, fast = head;
    while (fast.next && fast.next.next) {
        slow = slow.next;
        fast = fast.next.next;
    }
    let cur = slow.next, right = null;
    slow.next = null;
    while (cur) {
        const next = cur.next;
        cur.next = right;
        right = cur;
        cur = next;
    }
    while (right) {
        const a = head.next, b = right.next;
        head.next = right;
        right.next = a;
        head = a;
        right = b;
    }
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
function readList() {
    const n = Number(lines[pos++]);
    const values = lines[pos++].split(' ');
    let dummy = new ListNode(), tail = dummy;
    for (let i = 0; i < n; i++) {
        tail.next = new ListNode(Number(values[i]));
        tail = tail.next;
    }
    return dummy.next;
}

let pos = 0;
const head = readList();
reorderList(head);
const values = [];
for (let p = head; p; p = p.next) values.push(p.val);
console.log(values.join(' '));
