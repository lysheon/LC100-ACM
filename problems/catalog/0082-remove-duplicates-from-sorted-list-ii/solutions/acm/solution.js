class ListNode {
    constructor(val = 0, next = null) {
        this.val = val;
        this.next = next;
    }
}

function deleteDuplicates(head) {
    const dummy = new ListNode(0, head);
    let pre = dummy;
    while (pre.next && pre.next.next) {
        if (pre.next.val === pre.next.next.val) {
            const x = pre.next.val;
            while (pre.next && pre.next.val === x) pre.next = pre.next.next;
        } else pre = pre.next;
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
const values = [];
for (let p = deleteDuplicates(head); p; p = p.next) values.push(p.val);
console.log(values.join(' '));
