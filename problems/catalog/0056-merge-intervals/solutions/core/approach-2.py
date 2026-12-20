def merge(intervals):
    events = []
    for s, e in intervals:
        events.append((s, 0))
        events.append((e, 1))
    events.sort()
    res = []
    active = 0
    cur_start = 0
    for pos, kind in events:
        if kind == 0:
            if active == 0:
                cur_start = pos
            active += 1
        else:
            active -= 1
            if active == 0:
                res.append([cur_start, pos])
    return res