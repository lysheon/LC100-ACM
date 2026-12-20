def dailyTemperatures(temperatures):
    n = len(temperatures)
    ans = [0] * n
    hottest = 0
    for i in range(n - 1, -1, -1):
        t = temperatures[i]
        if t >= hottest:
            hottest = t
            continue
        days = 1
        while temperatures[i + days] <= t:
            days += ans[i + days]
        ans[i] = days
    return ans