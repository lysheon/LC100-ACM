def longestCommonPrefix(strs):
    a, b = min(strs), max(strs)
    i = 0
    while i < min(len(a), len(b)) and a[i] == b[i]:
        i += 1
    return a[:i]
