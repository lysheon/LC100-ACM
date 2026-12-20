var longestValidParentheses = function(s) {
  let ans = 0;
  const stack = [-1]; // 栈底放 -1，充当「上一个无法匹配的位置」
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') {
      stack.push(i);
    } else {
      stack.pop();
      if (stack.length === 0) {
        stack.push(i); // 该右括号无人匹配，成为新的分界
      } else {
        ans = Math.max(ans, i - stack[stack.length - 1]);
      }
    }
  }
  return ans;
};
