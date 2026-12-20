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
