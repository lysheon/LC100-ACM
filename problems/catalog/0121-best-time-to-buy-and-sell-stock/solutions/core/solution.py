def maxProfit(prices):
    min_price = float('inf')  # 到当前为止的最低价格
    best = 0                  # 到当前为止的最大利润
    for p in prices:
        if p < min_price:
            min_price = p
        elif p - min_price > best:
            best = p - min_price
    return best
