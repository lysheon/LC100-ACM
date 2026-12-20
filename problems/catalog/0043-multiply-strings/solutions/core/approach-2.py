def multiply(num1, num2):
    m, n = len(num1), len(num2)
    a = [0] * (m + n)
    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            k = i + j + 1
            v = a[k] + int(num1[i]) * int(num2[j])
            a[k] = v % 10
            a[k - 1] += v // 10
    return ''.join(map(str, a)).lstrip('0') or '0'
