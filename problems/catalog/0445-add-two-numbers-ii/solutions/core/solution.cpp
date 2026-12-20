#include <bits/stdc++.h>
using namespace std;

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
