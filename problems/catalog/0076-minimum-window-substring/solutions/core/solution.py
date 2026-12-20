def minWindow(s, t):
    need = {}  # 字符 -> 窗口还缺几个
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    missing = len(t)  # 窗口总共还缺多少个字符（含重复计数）
    start = 0
    min_len = len(s) + 1
    left = 0
    for right in range(len(s)):
        c = s[right]
        if c in need:
            if need[c] > 0:
                missing -= 1  # 真正补上了一个缺口
            need[c] -= 1
        while missing == 0:  # 窗口已覆盖 t，尝试收缩左边界
            if right - left + 1 < min_len:
                min_len = right - left + 1
                start = left
            d = s[left]
            if d in need:
                need[d] += 1
                if need[d] > 0:
                    missing += 1  # d 从富余变成缺失
            left += 1
    return '' if min_len == len(s) + 1 else s[start:start + min_len]
