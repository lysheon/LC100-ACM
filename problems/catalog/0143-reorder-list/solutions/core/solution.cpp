#include <bits/stdc++.h>
using namespace std;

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
