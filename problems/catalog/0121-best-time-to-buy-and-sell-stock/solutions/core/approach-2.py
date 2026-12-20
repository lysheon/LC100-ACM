def maxProfit(prices):
    hold = -prices[0]
    cash = 0
    for p in prices[1:]:
        hold = max(hold, -p)
        cash = max(cash, hold + p)
    return cash