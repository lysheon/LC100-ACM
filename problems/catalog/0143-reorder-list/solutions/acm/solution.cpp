#include <bits/stdc++.h>
using namespace std;

struct ListNode {
    int val;
    ListNode *next;
    ListNode(int v = 0, ListNode *p = nullptr): val(v), next(p) {}
};

void reorderList(ListNode* head) {
    auto slow = head, fast = head;
    while (fast->next && fast->next->next) {
        slow = slow->next;
        fast = fast->next->next;
    }
    auto cur = slow->next;
    slow->next = nullptr;
    ListNode* right = nullptr;
    while (cur) {
        auto next = cur->next;
        cur->next = right;
        right = cur;
        cur = next;
    }
    while (right) {
        auto a = head->next, b = right->next;
        head->next = right;
        right->next = a;
        head = a;
        right = b;
    }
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
    reorderList(head);
    for (auto p = head; p; p = p->next) {
        cout << p->val << (p->next ? ' ' : '\n');
    }
    return 0;
}
