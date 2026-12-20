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
