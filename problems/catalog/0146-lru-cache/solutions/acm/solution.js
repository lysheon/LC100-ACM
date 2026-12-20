const fs = require('node:fs');

function main(input) {
  class LRUCache {
    constructor(capacity) {
      this.cap = capacity;
      this.map = new Map();
    }
    get(key) {
      if (!this.map.has(key)) return -1;
      const v = this.map.get(key);
      this.map.delete(key);
      this.map.set(key, v);
      return v;
    }
    put(key, value) {
      if (this.map.has(key)) this.map.delete(key);
      this.map.set(key, value);
      if (this.map.size > this.cap) {
        this.map.delete(this.map.keys().next().value);
      }
    }
  }

  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  let cache = null;
  for (let i = 1; i <= n; i++) {
    const parts = lines[i].trim().split(/\s+/);
    const op = parts[0];
    const args = parts.slice(1).map(Number);
    if (op === 'LRUCache') {
      cache = new LRUCache(args[0]);
      console.log('null');
    } else if (op === 'put') {
      cache.put(args[0], args[1]);
      console.log('null');
    } else if (op === 'get') {
      console.log(cache.get(args[0]));
    }
  }
}

main(fs.readFileSync(0, 'utf8'));
