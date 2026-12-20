export default {
  "id": 138,
  "title": "随机链表的复制",
  "slug": "copy-list-with-random-pointer",
  "difficulty": "medium",
  "tags": [
    "哈希表",
    "链表"
  ],
  "functionName": "copyRandomList",
  "compare": "exact",
  "argSpec": [
    {
      "kind": "randomList"
    }
  ],
  "resultKind": "randomList",
  "judgeContract": {
    "preserveRandomListArg": 0,
    "deepCopyRandomListArg": 0
  },
  "inputFormat": "第一行 n；随后 n 行，每行为 \"值 random下标\"（random 为空时写 -1）"
};
