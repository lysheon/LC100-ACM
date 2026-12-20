export default {
  "id": 236,
  "title": "二叉树的最近公共祖先",
  "slug": "lowest-common-ancestor-of-a-binary-tree",
  "difficulty": "medium",
  "tags": [
    "树",
    "深度优先搜索",
    "二叉树"
  ],
  "functionName": "lowestCommonAncestor",
  "compare": "exact",
  "argSpec": [
    {
      "kind": "tree"
    },
    {
      "kind": "treeNode",
      "treeArg": 0
    },
    {
      "kind": "treeNode",
      "treeArg": 0
    }
  ],
  "resultKind": "nodeVal",
  "judgeContract": {
    "returnNodeFromTreeArg": 0
  },
  "inputFormat": "第一行 n，第二行 n 个标记（整数或 null，层序），第三行 p 的值，第四行 q 的值"
};
