def numSquares(n):
    squares = [i * i for i in range(1, int(n ** 0.5) + 1)]
    level = {n}
    steps = 0
    while level:
        steps += 1
        nxt = set()
        for cur in level:
            for sq in squares:
                if cur == sq:
                    return steps
                if cur < sq:
                    break
                nxt.add(cur - sq)
        level = nxt
    return steps