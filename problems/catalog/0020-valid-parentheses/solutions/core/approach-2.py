def isValid(s):
    if len(s) % 2 == 1:
        return False
    expect = {'(': ')', '[': ']', '{': '}'}
    stack = []
    for ch in s:
        if ch in expect:
            stack.append(expect[ch])
        elif not stack or stack.pop() != ch:
            return False
    return not stack