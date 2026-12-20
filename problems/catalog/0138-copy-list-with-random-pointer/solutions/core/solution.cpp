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

// 判题环境已预定义 struct RandomNode（val/next/random）与构造函数 RandomNode(v)，请勿重复定义
RandomNode* copyRandomList(RandomNode* head) {
    if (head == nullptr) return nullptr;
    unordered_map<RandomNode*, RandomNode*> mapping;  // 原节点 -> 拷贝节点
    // 第一遍：为每个原节点创建拷贝节点
    RandomNode* cur = head;
    while (cur != nullptr) {
        mapping[cur] = new RandomNode(cur->val);
        cur = cur->next;
    }
    // 第二遍：通过映射把拷贝节点的 next / random 接上
    cur = head;
    while (cur != nullptr) {
        RandomNode* copy = mapping[cur];
        copy->next = cur->next != nullptr ? mapping[cur->next] : nullptr;
        copy->random = cur->random != nullptr ? mapping[cur->random] : nullptr;
        cur = cur->next;
    }
    return mapping[head];
}
