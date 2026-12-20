from functools import lru_cache

def wordBreak(s, wordDict):
    words = set(wordDict)
    max_len = max((len(w) for w in words), default=0)
    n = len(s)

    @lru_cache(maxsize=None)
    def dfs(i):
        if i == n:
            return True
        for end in range(i + 1, min(n, i + max_len) + 1):
            if s[i:end] in words and dfs(end):
                return True
        return False

    return dfs(0)