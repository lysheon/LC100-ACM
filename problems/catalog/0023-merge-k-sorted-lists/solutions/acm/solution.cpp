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

// 合并两条升序链表
static ListNode* mergeTwo(ListNode* l1, ListNode* l2) {
  ListNode dummy;
  ListNode* cur = &dummy;
  while (l1 != nullptr && l2 != nullptr) {
    if (l1->val <= l2->val) {
      cur->next = l1;
      l1 = l1->next;
    } else {
      cur->next = l2;
      l2 = l2->next;
    }
    cur = cur->next;
  }
  cur->next = l1 != nullptr ? l1 : l2;
  return dummy.next;
}

int main() {
  int k;
  cin >> k;
  vector<ListNode*> lists;
  for (int i = 0; i < k; i++) {
    int cnt;
    cin >> cnt;
    vector<int> vals(cnt);
    for (auto& v : vals) cin >> v;
    lists.push_back(buildList(vals));
  }

  // 两两合并（分治）：每轮把链表两两配对合并
  vector<ListNode*> arr;
  for (ListNode* h : lists) {
    if (h != nullptr) arr.push_back(h);
  }
  while (arr.size() > 1) {
    vector<ListNode*> next;
    for (size_t i = 0; i < arr.size(); i += 2) {
      next.push_back(i + 1 < arr.size() ? mergeTwo(arr[i], arr[i + 1]) : arr[i]);
    }
    arr = next;
  }

  // 输出合并后的链表（空链表输出一个空行）
  bool first = true;
  for (ListNode* cur = arr.empty() ? nullptr : arr[0]; cur; cur = cur->next) {
    if (!first) cout << ' ';
    first = false;
    cout << cur->val;
  }
  cout << '\n';
  return 0;
}
