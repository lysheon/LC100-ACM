#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <stack>
#include <deque>
#include <list>
#include <algorithm>
#include <numeric>
#include <cmath>
#include <climits>
using namespace std;

// 判题环境已预定义 struct ListNode（val/next）与构造函数 ListNode(v, next)，请勿重复定义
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

ListNode* mergeKLists(vector<ListNode*>& lists) {
  // 两两合并（分治）：每轮把链表两两配对合并，轮数约为 log k
  vector<ListNode*> arr;
  for (ListNode* h : lists) {
    if (h != nullptr) arr.push_back(h);
  }
  if (arr.empty()) return nullptr;
  while (arr.size() > 1) {
    vector<ListNode*> next;
    for (size_t i = 0; i < arr.size(); i += 2) {
      next.push_back(i + 1 < arr.size() ? mergeTwo(arr[i], arr[i + 1]) : arr[i]);
    }
    arr = next;
  }
  return arr[0];
}
