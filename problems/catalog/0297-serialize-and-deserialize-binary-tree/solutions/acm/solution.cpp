#include <bits/stdc++.h>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left = nullptr, *right = nullptr;
    TreeNode(int v): val(v) {}
};

class Codec {
public:
    string serialize(TreeNode* root) {
        string out;
        stack<TreeNode*> st;
        st.push(root);
        while (!st.empty()) {
            auto p = st.top(); st.pop();
            if (!out.empty()) out += ' ';
            if (!p) out += '#';
            else {
                out += to_string(p->val);
                st.push(p->right);
                st.push(p->left);
            }
        }
        return out;
    }
    TreeNode* deserialize(string data) {
        TreeNode* root = nullptr;
        stack<TreeNode**> slots;
        slots.push(&root);
        istringstream in(data);
        string token;
        while (in >> token) {
            auto slot = slots.top(); slots.pop();
            if (token == "#") continue;
            auto p = new TreeNode(stoi(token));
            *slot = p;
            slots.push(&p->right);
            slots.push(&p->left);
        }
        return root;
    }
};

TreeNode* readTree() {
    int n, value;
    cin >> n;
    if (!n) return nullptr;
    cin >> value;
    TreeNode *root = new TreeNode(value);
    queue<TreeNode*> q;
    q.push(root);
    string x;
    while (!q.empty()) {
        auto p = q.front();
        q.pop();
        for (auto slot : {&p->left, &p->right}) {
            if (cin >> x && x != "null") {
                *slot = new TreeNode(stoi(x));
                q.push(*slot);
            }
        }
    }
    return root;
}

int main() {
    string data = Codec().serialize(readTree());
    cout << data << '\n';
    queue<TreeNode*> q;
    q.push(Codec().deserialize(data));
    vector<string> out;
    while (!q.empty()) {
        auto p = q.front(); q.pop();
        out.push_back(p ? to_string(p->val) : "null");
        if (p) { q.push(p->left); q.push(p->right); }
    }
    while (out.size() > 1 && out.back() == "null") out.pop_back();
    for (int i = 0; i < out.size(); ++i) {
        if (i) cout << ' ';
        cout << out[i];
    }
    cout << '\n';
    return 0;
}
