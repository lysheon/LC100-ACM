// 每个节点：children 存放「字符 -> 子节点」，isEnd 标记是否有单词在此结束
class Trie {
  constructor() {
    this.children = {};
    this.isEnd = false;
  }
  insert(word) {
    let node = this;
    for (const ch of word) {
      if (!node.children[ch]) node.children[ch] = new Trie();
      node = node.children[ch];
    }
    node.isEnd = true;
  }
  // 沿字符逐层向下走，返回走到的节点；走不通返回 null
  searchPrefix(word) {
    let node = this;
    for (const ch of word) {
      if (!node.children[ch]) return null;
      node = node.children[ch];
    }
    return node;
  }
  search(word) {
    const node = this.searchPrefix(word);
    return node !== null && node.isEnd;
  }
  startsWith(prefix) {
    return this.searchPrefix(prefix) !== null;
  }
}
