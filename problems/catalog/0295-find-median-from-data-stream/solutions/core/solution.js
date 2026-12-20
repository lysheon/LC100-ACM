// 二叉堆工具：cmp(a, b) 为 true 表示 a 应排在 b 上方（更靠近堆顶）
function heapPush(heap, val, cmp) {
  heap.push(val);
  let i = heap.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (!cmp(heap[i], heap[p])) break;
    const t = heap[i];
    heap[i] = heap[p];
    heap[p] = t;
    i = p;
  }
}
function heapPop(heap, cmp) {
  const top = heap[0];
  const last = heap.pop();
  if (heap.length > 0) {
    heap[0] = last;
    let i = 0;
    for (;;) {
      const l = i * 2 + 1;
      const r = l + 1;
      let best = i;
      if (l < heap.length && cmp(heap[l], heap[best])) best = l;
      if (r < heap.length && cmp(heap[r], heap[best])) best = r;
      if (best === i) break;
      const t = heap[i];
      heap[i] = heap[best];
      heap[best] = t;
      i = best;
    }
  }
  return top;
}

const maxFirst = (a, b) => a > b; // 大顶堆
const minFirst = (a, b) => a < b; // 小顶堆

// small 是大顶堆（存较小的一半），large 是小顶堆（存较大的一半）
class MedianFinder {
  constructor() {
    this.small = [];
    this.large = [];
  }
  addNum(num) {
    if (this.small.length === this.large.length) {
      // 新数「过一遍」small 再进 large，保证 large 多存一个
      heapPush(this.small, num, maxFirst);
      heapPush(this.large, heapPop(this.small, maxFirst), minFirst);
    } else {
      // 新数「过一遍」large 再进 small，恢复两堆等大
      heapPush(this.large, num, minFirst);
      heapPush(this.small, heapPop(this.large, minFirst), maxFirst);
    }
  }
  findMedian() {
    if (this.small.length === this.large.length) {
      return (this.small[0] + this.large[0]) / 2;
    }
    return this.large[0];
  }
}
