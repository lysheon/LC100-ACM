def findAnagrams(s, p):
    m, n = len(s), len(p)
    if m < n:
        return []
    diff = [0] * 26
    for i in range(n):
        diff[ord(s[i]) - 97] += 1
        diff[ord(p[i]) - 97] -= 1
    differ = sum(c != 0 for c in diff)
    res = [0] if differ == 0 else []
    for i in range(n, m):
        in_idx = ord(s[i]) - 97
        if diff[in_idx] == 0:
            differ += 1
        diff[in_idx] += 1
        if diff[in_idx] == 0:
            differ -= 1

        out_idx = ord(s[i - n]) - 97
        if diff[out_idx] == 0:
            differ += 1
        diff[out_idx] -= 1
        if diff[out_idx] == 0:
            differ -= 1

        if differ == 0:
            res.append(i - n + 1)
    return res