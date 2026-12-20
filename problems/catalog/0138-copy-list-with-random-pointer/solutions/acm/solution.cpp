#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

struct Node {
    int val;
    Node* next;
    Node* random;
    Node(int v = 0) : val(v), next(nullptr), random(nullptr) {}
};

int main() {
    int n;
    cin >> n;

    // 构造带 random 指针的链表
    vector<Node*> nodes(n);
    vector<int> rIdx(n);
    for (int i = 0; i < n; i++) {
        int val, r;
        cin >> val >> r;
        nodes[i] = new Node(val);
        rIdx[i] = r;
    }
    for (int i = 0; i < n; i++) {
        nodes[i]->next = i + 1 < n ? nodes[i + 1] : nullptr;
        nodes[i]->random = rIdx[i] == -1 ? nullptr : nodes[rIdx[i]];
    }
    Node* head = n > 0 ? nodes[0] : nullptr;

    // 哈希表深拷贝：第一遍建拷贝节点，第二遍接线
    unordered_map<Node*, Node*> mapping;  // 原节点 -> 拷贝节点
    Node* cur = head;
    while (cur != nullptr) {
        mapping[cur] = new Node(cur->val);
        cur = cur->next;
    }
    cur = head;
    while (cur != nullptr) {
        Node* copy = mapping[cur];
        copy->next = cur->next != nullptr ? mapping[cur->next] : nullptr;
        copy->random = cur->random != nullptr ? mapping[cur->random] : nullptr;
        cur = cur->next;
    }

    // 序列化拷贝链表并输出
    vector<Node*> copies;
    cur = head != nullptr ? mapping[head] : nullptr;
    while (cur != nullptr) {
        copies.push_back(cur);
        cur = cur->next;
    }
    unordered_map<Node*, int> index;  // 拷贝节点 -> 下标
    for (int i = 0; i < (int)copies.size(); i++) index[copies[i]] = i;
    for (Node* node : copies) {
        int r = node->random == nullptr ? -1 : index[node->random];
        cout << node->val << " " << r << "\n";
    }
    return 0;
}
