#include <list>
#include <unordered_map>
#include <utility>
using namespace std;

// 哈希表 + 双向链表：链表按使用顺序排列（头部 = 最近使用，尾部 = 最久未使用），
// 哈希表记录 key 到链表节点的迭代器，splice 实现 O(1) 移动
class LRUCache {
  int cap;
  list<pair<int, int>> lst;
  unordered_map<int, list<pair<int, int>>::iterator> mp;
public:
  LRUCache(int capacity) : cap(capacity) {}
  int get(int key) {
    auto it = mp.find(key);
    if (it == mp.end()) return -1;
    lst.splice(lst.begin(), lst, it->second); // 标记为最近使用
    return it->second->second;
  }
  void put(int key, int value) {
    auto it = mp.find(key);
    if (it != mp.end()) {
      it->second->second = value;
      lst.splice(lst.begin(), lst, it->second); // 标记为最近使用
      return;
    }
    lst.emplace_front(key, value);
    mp[key] = lst.begin();
    if ((int)lst.size() > cap) {
      mp.erase(lst.back().first); // 淘汰最久未使用
      lst.pop_back();
    }
  }
};
