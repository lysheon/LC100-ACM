class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function addTwoNumbers(l1, l2) {
    const a = [], b = [];
    for (let p = l1; p; p = p.next) a.push(p.val);
    for (let p = l2; p; p = p.next) b.push(p.val);
    let head = null, carry = 0;
    while (a.length || b.length || carry) {
        const v = (a.pop() ?? 0) + (b.pop() ?? 0) + carry;
        head = new ListNode(v % 10, head);
        carry = Math.floor(v / 10);
    }
    return head;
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
const l1 = readList();
const l2 = readList();
const values = [];
for (let p = addTwoNumbers(l1, l2); p; p = p.next) values.push(p.val);
console.log(values.join(' '));
