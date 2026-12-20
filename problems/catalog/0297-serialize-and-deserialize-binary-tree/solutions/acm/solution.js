class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

class Codec {
    serialize(root) {
        const out = [], stack = [root];
        while (stack.length) {
            const p = stack.pop();
            if (!p) out.push('#');
            else {
                out.push(p.val);
                stack.push(p.right, p.left);
            }
        }
        return out.join(' ');
    }
    deserialize(data) {
        const dummy = new TreeNode(), slots = [[dummy, 'left']];
        for (const token of data.split(' ')) {
            const [parent, side] = slots.pop();
            if (token === '#') continue;
            const p = new TreeNode(Number(token));
            parent[side] = p;
            slots.push([p, 'right'], [p, 'left']);
        }
        return dummy.left;
    }
}

const lines = require('node:fs').readFileSync(0, 'utf8').split(/\r?\n/);
function readTree() {
    const n = Number(lines[0]);
    if (!n) return null;
    const a = lines[1].split(' ');
    const root = new TreeNode(Number(a[0])), queue = [root];
    for (let i = 0, j = 1; j < n; i++) {
        for (const side of ['left', 'right']) {
            const x = a[j++];
            if (x != null && x !== 'null') {
                queue[i][side] = new TreeNode(Number(x));
                queue.push(queue[i][side]);
            }
        }
    }
    return root;
}

const data = new Codec().serialize(readTree());
console.log(data);
const q = [new Codec().deserialize(data)], out = [];
for (let i = 0; i < q.length; i++) {
    const p = q[i];
    out.push(p ? p.val : 'null');
    if (p) q.push(p.left, p.right);
}
while (out.at(-1) === 'null') out.pop();
console.log(out.join(' ') || 'null');
