from itertools import zip_longest

def compareVersion(version1, version2):
    a, b = version1.split('.'), version2.split('.')
    for x, y in zip_longest(a, b, fillvalue='0'):
        if int(x) != int(y):
            return 1 if int(x) > int(y) else -1
    return 0
