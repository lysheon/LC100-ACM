import sys

s = sys.stdin.read().split('\n')[0]

num_stack = []
str_stack = []
num = 0
cur = ''

for ch in s:
    if ch.isdigit():
        num = num * 10 + int(ch)
    elif ch == '[':
        num_stack.append(num)
        str_stack.append(cur)
        num = 0
        cur = ''
    elif ch == ']':
        k = num_stack.pop()
        cur = str_stack.pop() + cur * k
    else:
        cur += ch

print(cur)
