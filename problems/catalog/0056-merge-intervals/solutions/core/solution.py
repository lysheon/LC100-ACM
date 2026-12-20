def merge(intervals):
    # 按左端点排序，保证重叠的区间彼此相邻
    intervals.sort(key=lambda x: x[0])
    ans = []
    for l, r in intervals:
        if ans and l <= ans[-1][1]:
            # 与最后一个区间重叠（或相接），合并：右端点取较大者
            ans[-1][1] = max(ans[-1][1], r)
        else:
            # 不重叠，直接追加
            ans.append([l, r])
    return ans
