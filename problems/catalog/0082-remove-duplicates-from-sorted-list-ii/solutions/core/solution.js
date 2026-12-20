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
