def isValid(s):
    pair = {')': '(', ']': '[', '}': '{'}  # 右括号 -> 对应的左括号
    stack = []
    for ch in s:
        if ch in '([{':
            stack.append(ch)
        else:
            if not stack or stack[-1] != pair[ch]:
                return False
            stack.pop()
    return len(stack) == 0
