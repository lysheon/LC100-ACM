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
bool isPalindrome(ListNode* head) {
    // 快慢指针找中点：fast 走两步、slow 走一步，fast 到尾时 slow 在后半段起点
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    // 反转后半段
    ListNode* prev = nullptr;
    while (slow != nullptr) {
        ListNode* next = slow->next;
        slow->next = prev;
        prev = slow;
        slow = next;
    }
    // 两端对撞比较：后半段不长于前半段，右指针先走完
    ListNode* left = head;
    ListNode* right = prev;
    while (right != nullptr) {
        if (left->val != right->val) return false;
        left = left->next;
        right = right->next;
    }
    return true;
}
