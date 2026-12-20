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
