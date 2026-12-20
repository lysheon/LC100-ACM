class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function reverseBetween(head, left, right) {
    const dummy = new ListNode(0, head);
    let pre = dummy;
    for (let i = 1; i < left; i++) pre = pre.next;
    const tail = pre.next;
    for (let i = left; i < right; i++) {
        const node = tail.next;
        tail.next = node.next;
        node.next = pre.next;
        pre.next = node;
    }
    return dummy.next;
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
const [left, right] = lines[pos].split(' ').map(Number);
const values = [];
for (let p = reverseBetween(head, left, right); p; p = p.next) values.push(p.val);
console.log(values.join(' '));
