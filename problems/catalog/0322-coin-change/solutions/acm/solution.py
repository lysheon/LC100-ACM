import sys

lines = sys.stdin.read().split('\n')
n = int(lines[0])
coins = list(map(int, lines[1].split()))
amount = int(lines[2])

# dp[i] = 凑出金额 i 所需的最少硬币数，amount + 1 作为「不可达」哨兵
INF = amount + 1
dp = [INF] * (amount + 1)
dp[0] = 0
for i in range(1, amount + 1):
    for c in coins:
        if c <= i and dp[i - c] + 1 < dp[i]:
            dp[i] = dp[i - c] + 1

print(dp[amount] if dp[amount] <= amount else -1)
