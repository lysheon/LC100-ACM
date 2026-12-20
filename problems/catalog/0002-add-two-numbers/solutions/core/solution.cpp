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
ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
    ListNode* dummy = new ListNode(0); // 哑节点，简化头节点处理
    ListNode* cur = dummy;
    int carry = 0;
    while (l1 != nullptr || l2 != nullptr || carry > 0) {
        int x = l1 != nullptr ? l1->val : 0;
        int y = l2 != nullptr ? l2->val : 0;
        int sum = x + y + carry;
        carry = sum / 10; // 新的进位
        cur->next = new ListNode(sum % 10);
        cur = cur->next;
        if (l1 != nullptr) l1 = l1->next;
        if (l2 != nullptr) l2 = l2->next;
    }
    return dummy->next;
}
