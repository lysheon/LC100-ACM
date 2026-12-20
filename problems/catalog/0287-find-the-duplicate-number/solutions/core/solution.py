def findDuplicate(nums):
    # 把下标 i 看成节点、nums[i] 看成 next 指针，重复数就是环的入口
    slow = fast = nums[0]
    # 第一阶段：快慢指针在环内相遇
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    # 第二阶段：同速前进，再次相遇即环入口
    slow = nums[0]
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow
