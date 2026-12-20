def longestPalindrome(s):
    start, max_len = 0, 0

    def expand(l, r):
        # 从中心 (l, r) 向两侧扩展，返回得到的回文长度
        while l >= 0 and r < len(s) and s[l] == s[r]:
            l -= 1
            r += 1
        return r - l - 1  # 循环结束时 l、r 停在失配位置，回文在开区间 (l, r)

    for i in range(len(s)):
        length = max(expand(i, i), expand(i, i + 1))  # 奇数 / 偶数两种中心
        if length > max_len:
            max_len = length
            start = i - (length - 1) // 2  # 统一的回文起点公式
    return s[start:start + max_len]
