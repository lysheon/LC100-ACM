def largestRectangleArea(heights):
    h = [0] + heights + [0]  # 两端补 0 作哨兵
    stack = [0]  # 存下标，对应高度从栈底到栈顶单调递增
    ans = 0
    for i in range(1, len(h)):
        while h[i] < h[stack[-1]]:
            height = h[stack.pop()]
            # 弹出后的新栈顶是左边第一个更矮柱，i 是右边第一个更矮柱
            ans = max(ans, height * (i - stack[-1] - 1))
        stack.append(i)
    return ans
