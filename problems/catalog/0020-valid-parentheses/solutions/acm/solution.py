import sys

s = sys.stdin.read().split('\n')[0]

pair = {')': '(', ']': '[', '}': '{'}
stack = []
ok = True
for ch in s:
    if ch in '([{':
        stack.append(ch)
    else:
        if not stack or stack[-1] != pair[ch]:
            ok = False
            break
        stack.pop()
if stack:
    ok = False
print('true' if ok else 'false')
