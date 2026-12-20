#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;

// 每个节点：children 存放「字符 -> 子节点」，isEnd 标记是否有单词在此结束
class Trie {
private:
    unordered_map<char, Trie*> children;
    bool isEnd = false;

    Trie* searchPrefix(const string& word) {
        Trie* node = this;
        for (char ch : word) {
            if (!node->children.count(ch)) return nullptr;
            node = node->children[ch];
        }
        return node;
    }

public:
    Trie() = default;

    void insert(string word) {
        Trie* node = this;
        for (char ch : word) {
            if (!node->children.count(ch)) node->children[ch] = new Trie();
            node = node->children[ch];
        }
        node->isEnd = true;
    }

    bool search(string word) {
        Trie* node = searchPrefix(word);
        return node != nullptr && node->isEnd;
    }

    bool startsWith(string prefix) {
        return searchPrefix(prefix) != nullptr;
    }
};

int main() {
    int n;
    cin >> n;
    Trie* trie = nullptr;
    for (int i = 0; i < n; i++) {
        string op;
        cin >> op;
        if (op == "Trie") {
            trie = new Trie();
            cout << "null" << endl;
        } else if (op == "insert") {
            string word;
            cin >> word;
            trie->insert(word);
            cout << "null" << endl;
        } else if (op == "search") {
            string word;
            cin >> word;
            cout << (trie->search(word) ? "true" : "false") << endl;
        } else if (op == "startsWith") {
            string prefix;
            cin >> prefix;
            cout << (trie->startsWith(prefix) ? "true" : "false") << endl;
        }
    }
    return 0;
}
