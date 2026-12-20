var decodeString = function(s) {
  const numStack = []; // 各层的重复次数
  const strStack = []; // 各层「左括号之前」已拼好的字符串
  let num = 0;         // 当前正在读取的数字
  let cur = '';        // 当前这一层已拼好的字符串

  for (const ch of s) {
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + (ch.charCodeAt(0) - 48); // 支持多位数
    } else if (ch === '[') {
      numStack.push(num);
      strStack.push(cur);
      num = 0;
      cur = ''; // 括号内是新的一层，从零开始拼
    } else if (ch === ']') {
      const k = numStack.pop();
      cur = strStack.pop() + cur.repeat(k); // 重复 k 次后接回上一层
    } else {
      cur += ch;
    }
  }
  return cur;
};
