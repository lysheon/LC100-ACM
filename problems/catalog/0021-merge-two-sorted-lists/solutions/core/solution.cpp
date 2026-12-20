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
ListNode* mergeTwoLists(ListNode* list1, ListNode* list2) {
  if (list1 == nullptr) return list2; // 边界：一条为空，直接返回另一条
  if (list2 == nullptr) return list1;
  if (list1->val <= list2->val) {
    list1->next = mergeTwoLists(list1->next, list2); // list1 头更小，接上剩余部分的合并结果
    return list1;
  }
  list2->next = mergeTwoLists(list1, list2->next);
  return list2;
}
