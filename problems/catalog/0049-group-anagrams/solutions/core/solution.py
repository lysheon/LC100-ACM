def groupAnagrams(strs):
    groups = {}  # 排序后的签名 -> 同组字符串
    for s in strs:
        key = ''.join(sorted(s))
        if key not in groups:
            groups[key] = []
        groups[key].append(s)
    return list(groups.values())
