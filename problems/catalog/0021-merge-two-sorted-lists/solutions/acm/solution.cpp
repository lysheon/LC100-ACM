#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};

// 构造链表
static ListNode* buildList(const vector<int>& vals) {
  ListNode dummy;
  ListNode* cur = &dummy;
  for (int v : vals) {
    cur->next = new ListNode(v);
    cur = cur->next;
  }
  return dummy.next;
}

// 递归合并
static ListNode* merge(ListNode* l1, ListNode* l2) {
  if (l1 == nullptr) return l2;
  if (l2 == nullptr) return l1;
  if (l1->val <= l2->val) {
    l1->next = merge(l1->next, l2);
    return l1;
  }
  l2->next = merge(l1, l2->next);
  return l2;
}

int main() {
  int n;
  cin >> n;
  vector<int> vals1(n);
  for (auto& v : vals1) cin >> v;
  int m;
  cin >> m;
  vector<int> vals2(m);
  for (auto& v : vals2) cin >> v;

  ListNode* head = merge(buildList(vals1), buildList(vals2));

  // 输出合并后的链表（空链表输出一个空行）
  bool first = true;
  for (ListNode* cur = head; cur; cur = cur->next) {
    if (!first) cout << ' ';
    first = false;
    cout << cur->val;
  }
  cout << '\n';
  return 0;
}
