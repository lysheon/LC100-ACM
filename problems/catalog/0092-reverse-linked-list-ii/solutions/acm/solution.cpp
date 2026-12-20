#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode(int v = 0, ListNode *p = nullptr): val(v), next(p) {}
};

ListNode* reverseBetween(ListNode* head, int left, int right) {
    ListNode dummy(0, head), *pre = &dummy;
    for (int i = 1; i < left; ++i) pre = pre->next;
    auto tail = pre->next;
    for (int i = left; i < right; ++i) {
        auto node = tail->next;
        tail->next = node->next;
        node->next = pre->next;
        pre->next = node;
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
    int left;
    cin >> left;
    int right;
    cin >> right;
    for (auto p = reverseBetween(head, left, right); p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\n');
    }
    return 0;
}
