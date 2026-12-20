class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function isBalanced(root) {
    const stack = [[root, false]], heights = [];
    while (stack.length) {
        const [p, visited] = stack.pop();
        if (!p) heights.push(0);
        else if (!visited) stack.push([p, true], [p.right, false], [p.left, false]);
        else {
            const r = heights.pop(), l = heights.pop();
            if (Math.abs(l - r) > 1) return false;
            heights.push(1 + Math.max(l, r));
        }
    }
    return true;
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

const root = readTree();
console.log(isBalanced(root));
