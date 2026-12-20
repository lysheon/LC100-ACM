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

// 每个节点：children 存放「字符 -> 子节点」，isEnd 标记是否有单词在此结束
class Trie {
private:
    unordered_map<char, Trie*> children;
    bool isEnd = false;

    // 沿字符逐层向下走，返回走到的节点；走不通返回 nullptr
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
