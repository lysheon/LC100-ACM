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
ListNode* swapPairs(ListNode* head) {
  // 递归边界：空链表或只剩一个节点时无需交换
  if (head == nullptr || head->next == nullptr) return head;
  ListNode* second = head->next;        // 一对中的第二个节点
  head->next = swapPairs(second->next); // 剩余部分递归交换后接回 head 后面
  second->next = head;                  // second 提到前面，成为这一对新头
  return second;
}
