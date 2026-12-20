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
