def majorityElement(nums):
    cand = None
    votes = 0
    for x in nums:
        if votes == 0:
            cand = x
        votes += 1 if x == cand else -1
    return cand