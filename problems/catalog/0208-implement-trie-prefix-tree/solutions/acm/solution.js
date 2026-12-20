const fs = require('node:fs');

function main(input) {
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

  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  let trie = null;
  for (let i = 1; i <= n; i++) {
    const parts = lines[i].trim().split(/\s+/);
    const op = parts[0];
    const word = parts[1];
    if (op === 'Trie') {
      trie = new Trie();
      console.log('null');
    } else if (op === 'insert') {
      trie.insert(word);
      console.log('null');
    } else if (op === 'search') {
      console.log(trie.search(word));
    } else if (op === 'startsWith') {
      console.log(trie.startsWith(word));
    }
  }
}

main(fs.readFileSync(0, 'utf8'));
