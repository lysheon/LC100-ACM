def addStrings(num1, num2):
    i, j = len(num1) - 1, len(num2) - 1
    out, carry = [], 0
    while i >= 0 or j >= 0 or carry:
        if i >= 0:
            carry += int(num1[i])
        if j >= 0:
            carry += int(num2[j])
        carry, digit = divmod(carry, 10)
        out.append(str(digit))
        i -= 1
        j -= 1
    return ''.join(reversed(out))

num1 = input()
num2 = input()
print(addStrings(num1, num2))
