def mySqrt(x):
    l, r = 1, x
    while l <= r:
        mid = (l + r) // 2
        if mid <= x // mid:
            l = mid + 1
        else:
            r = mid - 1
    return r

x = int(input())
print(mySqrt(x))
