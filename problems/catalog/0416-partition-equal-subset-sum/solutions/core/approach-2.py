def canPartition(nums):
    total = sum(nums)
    if total % 2 == 1:
        return False
    target = total // 2
    bits = 1
    mask = (1 << (target + 1)) - 1
    for x in nums:
        bits = (bits | (bits << x)) & mask
        if (bits >> target) & 1:
            return True
    return False