def longestValidParentheses(s):
    ans = 0
    stack = [-1]  # 栈底放 -1，充当「上一个无法匹配的位置」
    for i, ch in enumerate(s):
        if ch == '(':
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                stack.append(i)  # 该右括号无人匹配，成为新的分界
            else:
                ans = max(ans, i - stack[-1])
    return ans
