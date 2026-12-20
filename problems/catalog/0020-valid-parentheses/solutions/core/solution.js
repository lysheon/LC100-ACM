var isValid = function(s) {
  const pair = { ')': '(', ']': '[', '}': '{' }; // 右括号 -> 对应的左括号
  const stack = [];
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else {
      if (stack.length === 0 || stack[stack.length - 1] !== pair[ch]) {
        return false;
      }
      stack.pop();
    }
  }
  return stack.length === 0;
};
