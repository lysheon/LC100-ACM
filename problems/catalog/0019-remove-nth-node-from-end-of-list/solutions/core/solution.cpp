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
ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode dummy(0, head); // 哨兵：统一处理删除头节点的情况
    ListNode* fast = &dummy;
    ListNode* slow = &dummy;
    for (int i = 0; i < n; i++) fast = fast->next; // 拉开 n 步间距
    while (fast->next != nullptr) { // fast 到尾时，slow 正好在待删节点的前驱
        fast = fast->next;
        slow = slow->next;
    }
    slow->next = slow->next->next;
    return dummy.next;
}
