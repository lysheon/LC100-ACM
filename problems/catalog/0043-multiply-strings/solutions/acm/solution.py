def multiply(num1, num2):
    a = [0] * (len(num1) + len(num2))
    for i, x in enumerate(num1):
        for j, y in enumerate(num2):
            a[i + j + 1] += int(x) * int(y)
    for i in range(len(a) - 1, 0, -1):
        carry, a[i] = divmod(a[i], 10)
        a[i - 1] += carry
    return ''.join(map(str, a)).lstrip('0') or '0'

num1 = input()
num2 = input()
print(multiply(num1, num2))
