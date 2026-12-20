import re

def myAtoi(s):
    m = re.match(r' *([+-]?[0-9]+)', s)
    if not m:
        return 0
    return max(-2147483648, min(2147483647, int(m.group(1))))
