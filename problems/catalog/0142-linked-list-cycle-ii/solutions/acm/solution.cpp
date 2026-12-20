#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};

int main() {
  int n, pos;
  cin >> n;
  vector<int> vals(n);
  for (int i = 0; i < n; i++) cin >> vals[i];
  cin >> pos;

  // 构造带环链表：nodes 保存所有节点，尾节点指向 nodes[pos]
  vector<ListNode*> nodes;
  for (int v : vals) nodes.push_back(new ListNode(v));
  for (int i = 0; i + 1 < n; i++) nodes[i]->next = nodes[i + 1];
  if (pos >= 0 && pos < n) nodes[n - 1]->next = nodes[pos];
  ListNode* head = n > 0 ? nodes[0] : nullptr;

  // Floyd 快慢指针
  ListNode* slow = head;
  ListNode* fast = head;
  ListNode* entry = nullptr;
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) {
      ListNode* p = head;
      while (p != slow) {
        p = p->next;
        slow = slow->next;
      }
      entry = p;
      break;
    }
  }

  // 按节点身份在 nodes 中查找下标
  int idx = -1;
  if (entry != nullptr) {
    for (int i = 0; i < n; i++) {
      if (nodes[i] == entry) {
        idx = i;
        break;
      }
    }
  }
  cout << idx << "\n";
  return 0;
}
