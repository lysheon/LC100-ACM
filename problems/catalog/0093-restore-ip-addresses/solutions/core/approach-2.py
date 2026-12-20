from itertools import product

def restoreIpAddresses(s):
    ans = []
    for a, b, c in product(range(1, 4), repeat=3):
        i, j, k = a, a+b, a+b+c
        parts = [s[:i], s[i:j], s[j:k], s[k:]]
        if all(1 <= len(x) <= 3 and int(x) <= 255 and str(int(x)) == x for x in parts):
            ans.append('.'.join(parts))
    return ans
