import sys

lines = sys.stdin.read().split('\n')
prices = list(map(int, lines[1].split()))

min_price = float('inf')
best = 0
for p in prices:
    if p < min_price:
        min_price = p
    elif p - min_price > best:
        best = p - min_price
print(best)
