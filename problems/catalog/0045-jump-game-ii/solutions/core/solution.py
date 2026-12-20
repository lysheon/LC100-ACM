def jump(nums):
    jumps = 0
    end = 0       # 当前跳跃次数下能到达的边界
    farthest = 0  # 下一跳能到达的最远下标
    for i in range(len(nums) - 1):
        farthest = max(farthest, i + nums[i])
        if i == end:  # 走到当前边界，必须再跳一次
            jumps += 1
            end = farthest
    return jumps
