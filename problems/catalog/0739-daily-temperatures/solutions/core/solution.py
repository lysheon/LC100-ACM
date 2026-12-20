def dailyTemperatures(temperatures):
    n = len(temperatures)
    ans = [0] * n
    stack = []  # 存下标，对应温度从栈底到栈顶单调递减
    for i in range(n):
        while stack and temperatures[i] > temperatures[stack[-1]]:
            j = stack.pop()
            ans[j] = i - j
        stack.append(i)
    return ans
