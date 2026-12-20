def addStrings(num1, num2):
    n = max(len(num1), len(num2))
    ans = ['0'] * n
    carry = 0
    a, b = num1.zfill(n), num2.zfill(n)
    for i in range(n - 1, -1, -1):
        carry, d = divmod(int(a[i]) + int(b[i]) + carry, 10)
        ans[i] = str(d)
    return ('1' if carry else '') + ''.join(ans)
