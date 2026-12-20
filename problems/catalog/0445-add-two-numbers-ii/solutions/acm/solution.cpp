#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode(int v = 0, ListNode *p = nullptr): val(v), next(p) {}
};

ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
    stack<int> a, b;
    for (; l1; l1 = l1->next) a.push(l1->val);
    for (; l2; l2 = l2->next) b.push(l2->val);
    int carry = 0;
    ListNode* head = nullptr;
    while (!a.empty() || !b.empty() || carry) {
        if (!a.empty()) { carry += a.top(); a.pop(); }
        if (!b.empty()) { carry += b.top(); b.pop(); }
        head = new ListNode(carry % 10, head);
        carry /= 10;
    }
    return head;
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
    auto l1 = readList();
    auto l2 = readList();
    for (auto p = addTwoNumbers(l1, l2); p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\n');
    }
    return 0;
}
