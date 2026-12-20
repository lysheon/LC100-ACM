def findAnagrams(s, p):
    m, n = len(s), len(p)
    if m < n:
        return []
    p_cnt = [0] * 26
    w_cnt = [0] * 26
    for ch in p:
        p_cnt[ord(ch) - 97] += 1
    res = []
    for i, ch in enumerate(s):
        w_cnt[ord(ch) - 97] += 1
        if i >= n:
            w_cnt[ord(s[i - n]) - 97] -= 1
        if w_cnt == p_cnt:
            res.append(i - n + 1)
    return res