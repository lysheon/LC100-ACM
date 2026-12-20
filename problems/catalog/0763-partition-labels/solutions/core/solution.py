def partitionLabels(s):
    last = {c: i for i, c in enumerate(s)}  # 每个字母最后出现的下标
    res = []
    start = 0  # 当前片段起点
    end = 0    # 当前片段必须延伸到的最远下标
    for i, c in enumerate(s):
        end = max(end, last[c])
        if i == end:  # 片段内所有字母都到此为止，切一刀
            res.append(end - start + 1)
            start = i + 1
    return res
