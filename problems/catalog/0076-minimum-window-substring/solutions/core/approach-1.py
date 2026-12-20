from collections import Counter

def minWindow(s, t):
    if not s or not t or len(s) < len(t):
        return ''
    need = Counter(t)
    missing = len(need)
    left = 0
    best_l, best_len = 0, float('inf')
    for right, ch in enumerate(s):
        if ch in need:
            need[ch] -= 1
            if need[ch] == 0:
                missing -= 1
        while missing == 0:
            if right - left + 1 < best_len:
                best_l, best_len = left, right - left + 1
            out = s[left]
            if out in need:
                if need[out] == 0:
                    missing += 1
                need[out] += 1
            left += 1
    return '' if best_len == float('inf') else s[best_l:best_l + best_len]