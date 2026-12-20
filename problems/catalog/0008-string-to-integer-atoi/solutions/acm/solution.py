def myAtoi(s):
    i = 0
    while i < len(s) and s[i] == ' ':
        i += 1
    sign = 1
    if i < len(s) and s[i] in '+-':
        sign = -1 if s[i] == '-' else 1
        i += 1
    limit = 2147483648 if sign < 0 else 2147483647
    value = 0
    while i < len(s) and '0' <= s[i] <= '9':
        d = int(s[i])
        if value > (limit - d) // 10:
            return sign * limit
        value = value * 10 + d
        i += 1
    return sign * value

s = input()
print(myAtoi(s))
