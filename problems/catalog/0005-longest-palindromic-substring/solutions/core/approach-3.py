def longestPalindrome(s):
    t = '^#' + '#'.join(s) + '#$'
    p = [0] * len(t)
    center = right = 0
    for i in range(1, len(t) - 1):
        if i < right:
            p[i] = min(right - i, p[2 * center - i])
        while t[i + p[i] + 1] == t[i - p[i] - 1]:
            p[i] += 1
        if i + p[i] > right:
            center, right = i, i + p[i]
    max_len = max(p)
    idx = p.index(max_len)
    start = (idx - max_len) // 2
    return s[start:start + max_len]