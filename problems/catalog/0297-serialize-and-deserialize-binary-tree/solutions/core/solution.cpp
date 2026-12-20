#include <bits/stdc++.h>
using namespace std;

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
