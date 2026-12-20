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

    // 迭代反转
    ListNode* prev = nullptr;
    ListNode* cur = dummy.next;
    while (cur != nullptr) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }

    // 输出反转后的链表
    bool first = true;
    while (prev != nullptr) {
        if (!first) cout << ' ';
        first = false;
        cout << prev->val;
        prev = prev->next;
    }
    cout << endl;
    return 0;
}
