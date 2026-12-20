from collections import Counter

def minWindow(s, t):
    if not s or not t:
        return ''
    need = Counter(t)
    filtered = [(i, ch) for i, ch in enumerate(s) if ch in need]
    missing = len(need)
    left = 0
    best_l, best_len = 0, float('inf')
    for right, (r_idx, ch) in enumerate(filtered):
        need[ch] -= 1
        if need[ch] == 0:
            missing -= 1
        while missing == 0:
            l_idx, out = filtered[left]
            if r_idx - l_idx + 1 < best_len:
                best_l, best_len = l_idx, r_idx - l_idx + 1
            if need[out] == 0:
                missing += 1
            need[out] += 1
            left += 1
    return '' if best_len == float('inf') else s[best_l:best_l + best_len]