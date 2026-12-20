def canJump(nums):
    farthest = 0  # 当前能到达的最远下标
    for i, x in enumerate(nums):
        if i > farthest:
            return False  # 当前位置不可达
        farthest = max(farthest, i + x)
        if farthest >= len(nums) - 1:
            return True  # 终点可达
    return True
