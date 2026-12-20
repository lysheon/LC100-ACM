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
