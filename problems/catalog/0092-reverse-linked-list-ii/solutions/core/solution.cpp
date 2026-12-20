#include <bits/stdc++.h>
using namespace std;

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
