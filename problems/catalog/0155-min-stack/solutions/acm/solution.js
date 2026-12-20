const fs = require('node:fs');

function main(input) {
  class MinStack {
    constructor() {
      this.stack = [];
      this.mins = [];
    }
    push(val) {
      this.stack.push(val);
      const cur = this.mins.length ? this.mins[this.mins.length - 1] : Infinity;
      this.mins.push(Math.min(cur, val));
    }
    pop() {
      this.stack.pop();
      this.mins.pop();
    }
    top() {
      return this.stack[this.stack.length - 1];
    }
    getMin() {
      return this.mins[this.mins.length - 1];
    }
  }

  const lines = input.trim().split('\n');
  const n = Number(lines[0]);
  let s = null;
  for (let i = 1; i <= n; i++) {
    const parts = lines[i].trim().split(/\s+/);
    const op = parts[0];
    if (op === 'MinStack') {
      s = new MinStack();
      console.log('null');
    } else if (op === 'push') {
      s.push(Number(parts[1]));
      console.log('null');
    } else if (op === 'pop') {
      s.pop();
      console.log('null');
    } else if (op === 'top') {
      console.log(s.top());
    } else if (op === 'getMin') {
      console.log(s.getMin());
    }
  }
}

main(fs.readFileSync(0, 'utf8'));
