#include <iostream>
#include <vector>
using namespace std;

struct ListNode {
  int val;
  ListNode* next;
  ListNode(int v = 0, ListNode* n = nullptr) : val(v), next(n) {}
};

// 归并排序
static ListNode* sortListRec(ListNode* h) {
  if (h == nullptr || h->next == nullptr) return h; // 空或单节点天然有序
  // 快慢指针找中点：slow 停在前半段末尾
  ListNode* slow = h;
  ListNode* fast = h->next;
  while (fast != nullptr && fast->next != nullptr) {
    slow = slow->next;
    fast = fast->next->next;
  }
  ListNode* mid = slow->next;
  slow->next = nullptr; // 断开前后两半
  ListNode* left = sortListRec(h);
  ListNode* right = sortListRec(mid);
  // 合并两个有序链表
  ListNode dm;
  ListNode* cur = &dm;
  while (left != nullptr && right != nullptr) {
    if (left->val <= right->val) {
      cur->next = left;
      left = left->next;
    } else {
      cur->next = right;
      right = right->next;
    }
    cur = cur->next;
  }
  cur->next = left != nullptr ? left : right;
  return dm.next;
}

int main() {
  int n;
  cin >> n;
  vector<int> vals(n);
  for (int i = 0; i < n; i++) cin >> vals[i];

  // 构造链表
  ListNode dummy;
  ListNode* cur = &dummy;
  for (int v : vals) {
    cur->next = new ListNode(v);
    cur = cur->next;
  }

  ListNode* head = sortListRec(dummy.next);

  // 输出排序后的链表（空格分隔，n = 0 时输出空行）
  bool first = true;
  for (ListNode* p = head; p != nullptr; p = p->next) {
    if (!first) cout << ' ';
    cout << p->val;
    first = false;
  }
  cout << "\n";
  return 0;
}
