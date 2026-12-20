def findAnagrams(s, p):
    m, n = len(s), len(p)
    res = []
    if m < n:
        return res
    cnt_s = [0] * 26  # 当前窗口的字母频次
    cnt_p = [0] * 26  # p 的字母频次
    for i in range(n):
        cnt_s[ord(s[i]) - 97] += 1
        cnt_p[ord(p[i]) - 97] += 1
    if cnt_s == cnt_p:
        res.append(0)
    for i in range(n, m):
        cnt_s[ord(s[i]) - 97] += 1      # 右端字符进入窗口
        cnt_s[ord(s[i - n]) - 97] -= 1  # 左端字符离开窗口
        if cnt_s == cnt_p:
            res.append(i - n + 1)
    return res
