def decodeString(s):
    num_stack = []  # 各层的重复次数
    str_stack = []  # 各层「左括号之前」已拼好的字符串
    num = 0         # 当前正在读取的数字
    cur = ''        # 当前这一层已拼好的字符串

    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)  # 支持多位数
        elif ch == '[':
            num_stack.append(num)
            str_stack.append(cur)
            num = 0
            cur = ''  # 括号内是新的一层，从零开始拼
        elif ch == ']':
            k = num_stack.pop()
            cur = str_stack.pop() + cur * k  # 重复 k 次后接回上一层
        else:
            cur += ch
    return cur
