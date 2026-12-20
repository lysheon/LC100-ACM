def majorityElement(nums):
    candidate = 0
    count = 0
    for x in nums:
        if count == 0:
            candidate = x  # 前一位候选人已被抵消完，换人
        count += 1 if x == candidate else -1
    return candidate
