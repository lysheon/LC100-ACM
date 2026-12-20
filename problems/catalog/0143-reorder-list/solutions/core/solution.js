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
