#include <bits/stdc++.h>
using namespace std;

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
