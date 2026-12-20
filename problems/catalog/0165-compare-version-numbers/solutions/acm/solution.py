def compareVersion(version1, version2):
    def read(s, i):
        x = 0
        while i < len(s) and s[i] != '.':
            x = x * 10 + int(s[i])
            i += 1
        return x, i + 1
    i = j = 0
    while i < len(version1) or j < len(version2):
        x, i = read(version1, i)
        y, j = read(version2, j)
        if x != y:
            return 1 if x > y else -1
    return 0

version1 = input()
version2 = input()
print(compareVersion(version1, version2))
