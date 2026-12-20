#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};

int main() {
    int n;
    cin >> n;
    vector<int> vals(n);
    for (int i = 0; i < n; i++) cin >> vals[i];

    // 构造链表
    ListNode dummy;
    ListNode* tail = &dummy;
    for (int v : vals) {
        tail->next = new ListNode(v);
        tail = tail->next;
    }
    ListNode* head = dummy.next;

    // 快慢指针找中点
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    // 反转后半段
    ListNode* prev = nullptr;
    while (slow != nullptr) {
        ListNode* next = slow->next;
        slow->next = prev;
        prev = slow;
        slow = next;
    }
    // 两端对撞比较
    ListNode* left = head;
    ListNode* right = prev;
    bool ok = true;
    while (right != nullptr) {
        if (left->val != right->val) {
            ok = false;
            break;
        }
        left = left->next;
        right = right->next;
    }

    cout << (ok ? "true" : "false") << endl;
    return 0;
}
