def topKFrequent(nums, k):
    cnt = {}  # 元素 -> 出现次数
    for x in nums:
        cnt[x] = cnt.get(x, 0) + 1
    # 桶排序：buckets[f] 存放所有出现 f 次的元素
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, c in cnt.items():
        buckets[c].append(num)
    ans = []
    f = len(buckets) - 1
    while f >= 0 and len(ans) < k:
        for num in buckets[f]:
            ans.append(num)
            if len(ans) == k:
                break
        f -= 1
    return ans
