#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};

static ListNode* build(const vector<int>& vals) {
  ListNode dummy;
  ListNode* cur = &dummy;
  for (int v : vals) {
    cur->next = new ListNode(v);
    cur = cur->next;
  }
  return dummy.next;
}

int main() {
  int c, a, b;
  cin >> c;
  vector<int> shared(c);
  for (int i = 0; i < c; i++) cin >> shared[i];
  cin >> a;
  vector<int> aOnly(a);
  for (int i = 0; i < a; i++) cin >> aOnly[i];
  cin >> b;
  vector<int> bOnly(b);
  for (int i = 0; i < b; i++) cin >> bOnly[i];

  // 共享段只构造一次，两条独有段的末尾都指向它：交点在两条链表中是同一个对象
  ListNode* sharedHead = build(shared);
  auto attach = [&](const vector<int>& only) -> ListNode* {
    if (only.empty()) return sharedHead;
    ListNode* h = build(only);
    ListNode* t = h;
    while (t->next != nullptr) t = t->next;
    t->next = sharedHead;
    return h;
  };
  ListNode* headA = attach(aOnly);
  ListNode* headB = attach(bOnly);

  // 双指针：走完自己的链表后换到对方链表头，必在交点（或 nullptr）相遇
  ListNode* pA = headA;
  ListNode* pB = headB;
  while (pA != pB) {
    pA = pA == nullptr ? headB : pA->next;
    pB = pB == nullptr ? headA : pB->next;
  }
  if (pA == nullptr) cout << "null\n";
  else cout << pA->val << "\n";
  return 0;
}
