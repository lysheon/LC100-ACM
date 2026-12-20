const fs = require('node:fs');

function main(input) {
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

  const maxFirst = (a, b) => a > b;
  const minFirst = (a, b) => a < b;

  class MedianFinder {
    constructor() {
      this.small = [];
      this.large = [];
    }
    addNum(num) {
      if (this.small.length === this.large.length) {
        heapPush(this.small, num, maxFirst);
        heapPush(this.large, heapPop(this.small, maxFirst), minFirst);
      } else {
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

  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  let mf = null;
  for (let i = 1; i <= n; i++) {
    const parts = lines[i].trim().split(/\s+/);
    const op = parts[0];
    if (op === 'MedianFinder') {
      mf = new MedianFinder();
      console.log('null');
    } else if (op === 'addNum') {
      mf.addNum(Number(parts[1]));
      console.log('null');
    } else if (op === 'findMedian') {
      console.log(mf.findMedian());
    }
  }
}

main(fs.readFileSync(0, 'utf8'));
