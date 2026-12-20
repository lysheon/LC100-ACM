#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int v = 0, ListNode* nxt = nullptr) : val(v), next(nxt) {}
};

int main() {
    int len, n;
    cin >> len;
    vector<int> vals(len);
    for (int i = 0; i < len; i++) cin >> vals[i];
    cin >> n;

    // 构造链表
    ListNode* dummy = new ListNode(0);
    ListNode* cur = dummy;
    for (int v : vals) {
        cur->next = new ListNode(v);
        cur = cur->next;
    }

    // 双指针：fast 先走 n 步，再与 slow 同步走到 fast 为尾节点
    ListNode* fast = dummy;
    ListNode* slow = dummy;
    for (int i = 0; i < n; i++) fast = fast->next;
    while (fast->next != nullptr) {
        fast = fast->next;
        slow = slow->next;
    }
    slow->next = slow->next->next;

    // 输出删除后的链表
    ListNode* node = dummy->next;
    bool first = true;
    while (node != nullptr) {
        if (!first) cout << " ";
        first = false;
        cout << node->val;
        node = node->next;
    }
    cout << "\n";
    return 0;
}
