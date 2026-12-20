import sys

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

lines = sys.stdin.read().split('\n')
n = int(lines[0])
trie = None
for i in range(1, n + 1):
    parts = lines[i].split()
    op = parts[0]
    if op == 'Trie':
        trie = Trie()
        print('null')
    elif op == 'insert':
        trie.insert(parts[1])
        print('null')
    elif op == 'search':
        print('true' if trie.search(parts[1]) else 'false')
    elif op == 'startsWith':
        print('true' if trie.startsWith(parts[1]) else 'false')
