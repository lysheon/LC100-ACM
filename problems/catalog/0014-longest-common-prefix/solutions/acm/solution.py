def longestCommonPrefix(strs):
    for i, c in enumerate(strs[0]):
        for s in strs:
            if i == len(s) or s[i] != c:
                return strs[0][:i]
    return strs[0]

strs = [input() for _ in range(int(input()))]
print(longestCommonPrefix(strs))
