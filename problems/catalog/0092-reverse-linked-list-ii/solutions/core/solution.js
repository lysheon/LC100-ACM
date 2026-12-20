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
