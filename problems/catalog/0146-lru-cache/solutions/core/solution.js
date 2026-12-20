// JS 的 Map 按插入顺序迭代：每次访问后删除重插即「标记为最近使用」，
// 迭代第一个 key 就是「最久未使用」
class LRUCache {
  constructor(capacity) {
    this.cap = capacity;
    this.map = new Map();
  }
  get(key) {
    if (!this.map.has(key)) return -1;
    const v = this.map.get(key);
    this.map.delete(key);
    this.map.set(key, v); // 移到最新位置
    return v;
  }
  put(key, value) {
    if (this.map.has(key)) this.map.delete(key);
    this.map.set(key, value);
    if (this.map.size > this.cap) {
      this.map.delete(this.map.keys().next().value); // 淘汰最久未使用
    }
  }
}
