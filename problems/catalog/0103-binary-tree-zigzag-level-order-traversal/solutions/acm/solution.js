class TreeNode {
    constructor(val = 0, left = null, right = null) {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}

function zigzagLevelOrder(root) {
    let level = root ? [root] : [];
    const ans = [];
    while (level.length) {
        const next = [], row = [];
        for (const node of level) {
            row.push(node.val);
            if (node.left) next.push(node.left);
            if (node.right) next.push(node.right);
        }
        ans.push(ans.length % 2 ? row.reverse() : row);
        level = next;
    }
    return ans;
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
for (const row of zigzagLevelOrder(root)) console.log(row.join(' '));
