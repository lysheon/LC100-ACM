class MyQueue {
    constructor() {
        this.ins = [];
        this.out = [];
    }
    push(x) {
        this.ins.push(x);
    }
    peek() {
        if (!this.out.length)
            while (this.ins.length) this.out.push(this.ins.pop());
        return this.out.at(-1);
    }
    pop() {
        this.peek();
        return this.out.pop();
    }
    empty() {
        return !this.ins.length && !this.out.length;
    }
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
const q = new MyQueue();
for (let i = 1; i <= Number(lines[0]); i++) {
    const [op, x] = lines[i].split(' ');
    if (op === 'push') q.push(Number(x));
    else console.log(q[op]());
}
