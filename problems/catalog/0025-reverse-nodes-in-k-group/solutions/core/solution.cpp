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
ListNode* reverseKGroup(ListNode* head, int k) {
  // 先探出这一组的末尾之后的位置；不足 k 个节点则保持原样
  ListNode* tail = head;
  for (int i = 0; i < k; i++) {
    if (tail == nullptr) return head;
    tail = tail->next;
  }
  // 翻转区间 [head, tail) 内的 k 个节点
  ListNode* prev = nullptr;
  ListNode* cur = head;
  while (cur != tail) {
    ListNode* next = cur->next;
    cur->next = prev;
    prev = cur;
    cur = next;
  }
  // head 已成为这一组的尾，接上下一段递归翻转的结果
  head->next = reverseKGroup(tail, k);
  return prev;
}
