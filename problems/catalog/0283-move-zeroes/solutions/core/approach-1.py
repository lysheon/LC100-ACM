def moveZeroes(nums):
    slow = 0
    for x in nums:
        if x != 0:
            nums[slow] = x
            slow += 1
    for i in range(slow, len(nums)):
        nums[i] = 0