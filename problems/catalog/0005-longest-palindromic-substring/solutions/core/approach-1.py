def longestPalindrome(s):
    n = len(s)
    start, best = 0, 1

    def expand(l, r):
        nonlocal start, best
        while l >= 0 and r < n and s[l] == s[r]:
            l -= 1
            r += 1
        length = r - l - 1
        if length > best:
            start, best = l + 1, length

    for i in range(n):
        expand(i, i)
        expand(i, i + 1)
    return s[start:start + best]