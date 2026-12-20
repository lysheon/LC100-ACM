# 每个节点：children 存放「字符 -> 子节点」，is_end 标记是否有单词在此结束
class Trie:
    def __init__(self):
        self.children = {}
        self.is_end = False

    def insert(self, word):
        node = self
        for ch in word:
            if ch not in node.children:
                node.children[ch] = Trie()
            node = node.children[ch]
        node.is_end = True

    # 沿字符逐层向下走，返回走到的节点；走不通返回 None
    def _search_prefix(self, word):
        node = self
        for ch in word:
            if ch not in node.children:
                return None
            node = node.children[ch]
        return node

    def search(self, word):
        node = self._search_prefix(word)
        return node is not None and node.is_end

    def startsWith(self, prefix):
        return self._search_prefix(prefix) is not None
