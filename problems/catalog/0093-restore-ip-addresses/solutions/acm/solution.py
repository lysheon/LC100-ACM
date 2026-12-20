def restoreIpAddresses(s):
    out, path = [], []
    def dfs(i):
        k = 4 - len(path)
        if not k <= len(s) - i <= 3 * k:
            return
        if not k:
            out.append('.'.join(path))
            return
        for j in range(i + 1, min(len(s), i + 3) + 1):
            part = s[i:j]
            if (len(part) > 1 and part[0] == '0') or int(part) > 255:
                break
            path.append(part)
            dfs(j)
            path.pop()
    dfs(0)
    return out

s = input()
print(*sorted(restoreIpAddresses(s)))
