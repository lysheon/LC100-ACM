def lengthOfLongestSubstring(s):
    last = {}  # 字符 -> 最近一次出现的下标
    left = 0   # 窗口左边界
    best = 0
    for right, ch in enumerate(s):
        # ch 在窗口内出现过：左边界跳到它上次出现位置的右边
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
