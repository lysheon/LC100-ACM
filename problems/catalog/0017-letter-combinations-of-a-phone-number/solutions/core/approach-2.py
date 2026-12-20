def letterCombinations(digits):
    if not digits:
        return []
    mp = {
        '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
        '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
    }
    res = ['']
    for d in digits:
        res = [prefix + ch for prefix in res for ch in mp[d]]
    return res