#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};

// 每 k 个一组递归翻转
static ListNode* reverseKGroup(ListNode* h, int k) {
  ListNode* t = h;
  for (int i = 0; i < k; i++) {
    if (t == nullptr) return h;
    t = t->next;
  }
  ListNode* prev = nullptr;
  ListNode* cur = h;
  while (cur != t) {
    ListNode* next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
  }
  h->next = reverseKGroup(t, k);
  return prev;
}

int main() {
  int n;
  cin >> n;
  vector<int> vals(n);
  for (auto& v : vals) cin >> v;
  int k;
  cin >> k;

  // 构造链表
  ListNode dummy;
  ListNode* tail = &dummy;
  for (int v : vals) {
    tail->next = new ListNode(v);
    tail = tail->next;
  }

  ListNode* head = reverseKGroup(dummy.next, k);

  // 输出翻转后的链表
  bool first = true;
  for (ListNode* cur = head; cur; cur = cur->next) {
    if (!first) cout << ' ';
    first = false;
    cout << cur->val;
  }
  cout << '\n';
  return 0;
}
