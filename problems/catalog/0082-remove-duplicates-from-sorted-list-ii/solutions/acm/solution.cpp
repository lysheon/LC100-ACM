#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode(int v = 0, ListNode *p = nullptr): val(v), next(p) {}
};

ListNode* deleteDuplicates(ListNode* head) {
    ListNode dummy(0, head), *pre = &dummy;
    while (pre->next && pre->next->next) {
        if (pre->next->val == pre->next->next->val) {
            int x = pre->next->val;
            while (pre->next && pre->next->val == x)
                pre->next = pre->next->next;
        } else pre = pre->next;
    }
    return dummy.next;
}

ListNode* readList() {
    int n, x;
    cin >> n;
    ListNode dummy, *tail = &dummy;
    while (n--) {
        cin >> x;
        tail = tail->next = new ListNode(x);
    }
    return dummy.next;
}

int main() {
    auto head = readList();
    for (auto p = deleteDuplicates(head); p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\n');
    }
    return 0;
}
