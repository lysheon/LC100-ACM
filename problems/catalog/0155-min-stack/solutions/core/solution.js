// 辅助栈：mins[i] 记录 stack[0..i] 的最小值，与主栈同步 push / pop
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
