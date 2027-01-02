"""Finds a sailing route between every two pages that stays in deep enough water. Prints the table used in travel.js."""
import heapq, itertools, json, math
import numpy as np
from make_chart import depth, S
PLACES = {
    "/": (430, 430), "/about": (880, 412), "/work": (1300, 330), "/contact": (1130, 575), "/oasis": (985, 905),
    "/nautical": (1060, 150), "/innov8": (700, 120), "/aicte": (1180, 420), "/skillradar": (1290, 490),
    "/pathlight": (700, 890), "/anatomy": (300, 820), "/moon": (180, 180),
}
SAFE = 3.2
near = np.minimum.reduce([np.roll(np.roll(depth, a, 0), b, 1) for a in (-2, 0, 2) for b in (-2, 0, 2)])  # keep clear of the shore
def wet(x, y): return near[round(y / S), round(x / S)] > SAFE
def clear(a, b):
    n = max(2, int(math.dist(a, b) / 4))
    return all(wet(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1))
def sail(a, b):
    g = lambda p: (round(p[0] / S), round(p[1] / S)); a, b = g(a), g(b)
    best, came, todo = {a: 0}, {}, [(0, a)]
    while todo:
        _, c = heapq.heappop(todo)
        if c == b: break
        for dx, dy in itertools.product((-1, 0, 1), repeat=2):
            n = (c[0] + dx, c[1] + dy)
            if n == c or not (0 <= n[0] < depth.shape[1] and 0 <= n[1] < depth.shape[0]) or near[n[1], n[0]] <= SAFE: continue
            d = best[c] + math.hypot(dx, dy)
            if d < best.get(n, 1e9): best[n] = d; came[n] = c; heapq.heappush(todo, (d + math.dist(n, b), n))
    p = [b]
    while p[-1] != a: p.append(came[p[-1]])
    p = [(x * S, y * S) for x, y in reversed(p)]; out, i = [p[0]], 0
    while i < len(p) - 1:  # pull the string tight: as few turns as possible
        i = max(j for j in range(i + 1, len(p)) if j == i + 1 or clear(p[i], p[j])); out.append(p[i])
    return out
for n, p in PLACES.items(): assert wet(*p), (n, float(depth[p[1] // S, p[0] // S]))
routes = {f"{a} {b}": sail(PLACES[a], PLACES[b]) for a, b in itertools.combinations(PLACES, 2)}
print(json.dumps(routes, separators=(",", ":")))
