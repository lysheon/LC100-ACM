def decodeString(s):
    idx = 0
    n = len(s)

    def parse():
        nonlocal idx
        res = []
        num = 0
        while idx < n:
            ch = s[idx]
            idx += 1
            if ch.isdigit():
                num = num * 10 + int(ch)
            elif ch == '[':
                res.append(parse() * num)
                num = 0
            elif ch == ']':
                break
            else:
                res.append(ch)
        return ''.join(res)

    return parse()