import sys

lines = sys.stdin.read().split('\n')
s = lines[0]
m = int(lines[1])
word_dict = lines[2].split()

words = set(word_dict)
n = len(s)
# dp[i] = s 的前 i 个字符能否由字典单词拼成
dp = [False] * (n + 1)
dp[0] = True
for i in range(1, n + 1):
    for j in range(i):
        if dp[j] and s[j:i] in words:
            dp[i] = True
            break

print('true' if dp[n] else 'false')
