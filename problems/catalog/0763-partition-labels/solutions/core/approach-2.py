def partitionLabels(s):
    bounds = {}
    for i, ch in enumerate(s):
        if ch not in bounds:
            bounds[ch] = [i, i]
        else:
            bounds[ch][1] = i
    merged = []
    for l, r in bounds.values():
        if not merged or l > merged[-1][1]:
            merged.append([l, r])
        else:
            merged[-1][1] = max(merged[-1][1], r)
    return [r - l + 1 for l, r in merged]