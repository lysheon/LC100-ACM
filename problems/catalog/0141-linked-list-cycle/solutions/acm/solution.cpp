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

  // 构造链表，记录所有节点以便接环
  vector<ListNode*> nodes;
  ListNode dummy;
  ListNode* cur = &dummy;
  for (int v : vals) {
    cur->next = new ListNode(v);
    cur = cur->next;
    nodes.push_back(cur);
  }
  ListNode* head = dummy.next;
  // pos >= 0 时把尾节点接到 pos 位置的节点上，形成环
  if (!nodes.empty() && pos >= 0 && pos < (int)nodes.size()) cur->next = nodes[pos];

  // Floyd 快慢指针判环
  ListNode* slow = head;
  ListNode* fast = head;
  bool hasCycle = false;
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
    if (slow == fast) {
      hasCycle = true;
      break;
    }
  }
  cout << (hasCycle ? "true" : "false") << "\n";
  return 0;
}
