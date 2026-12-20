#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};

// 递归两两交换
static ListNode* swapPairs(ListNode* h) {
  if (h == nullptr || h->next == nullptr) return h;
  ListNode* second = h->next;
  h->next = swapPairs(second->next);
  second->next = h;
  return second;
}

int main() {
  int n;
  cin >> n;
  vector<int> vals(n);
  for (auto& v : vals) cin >> v;

  // 构造链表
  ListNode dummy;
  ListNode* tail = &dummy;
  for (int v : vals) {
    tail->next = new ListNode(v);
    tail = tail->next;
  }

  ListNode* head = swapPairs(dummy.next);

  // 输出交换后的链表（空链表输出一个空行）
  bool first = true;
  for (ListNode* cur = head; cur; cur = cur->next) {
    if (!first) cout << ' ';
    first = false;
    cout << cur->val;
  }
  cout << '\n';
  return 0;
}
