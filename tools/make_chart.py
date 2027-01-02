"""Draws the site's sea chart: one depth field, so coast, contours and soundings always agree."""
import math, os, sys
import numpy as np
import contourpy
W, H, S = 1600, 1000, 8
rng = np.random.default_rng(13)
def noise(w, h, cell):
    g = rng.random((int(h / cell) + 3, int(w / cell) + 3))
    y, x = np.mgrid[0:h + 1:S, 0:w + 1:S] / cell
    xi, yi = x.astype(int), y.astype(int); f = lambda t: t * t * (3 - 2 * t)
    u, v = f(x - xi), f(y - yi)
    return (g[yi, xi] * (1 - u) + g[yi, xi + 1] * u) * (1 - v) + (g[yi + 1, xi] * (1 - u) + g[yi + 1, xi + 1] * u) * v - .5
yy, xx = np.mgrid[0:H + 1:S, 0:W + 1:S].astype(float)
EDGE = 8                                                  # cells added all round, so smoothing never shows at the border
n = noise(W, H, 330) * 1.0 + noise(W, H, 150) * .5 + noise(W, H, 70) * .22
coast = 1235 + 120 * np.sin(yy / 170 + .6) + 70 * np.sin(yy / 71)
depth = (coast - xx) / 15 + n * 34                       # metres below datum, negative is land
for cx, cy, r, d in [(905, 640, 62, 44), (700, 250, 120, 20), (1010, 300, 46, 30), (330, 560, 190, 24)]:
    depth -= d * np.exp(-(((xx - cx) / r) ** 2 + ((yy - cy) / (r * .7)) ** 2))
gx, gy = (np.arange(-EDGE, n // S + 1 + EDGE) * S for n in (W, H))
gen = contourpy.contour_generator(gx, gy, np.pad(depth, EDGE, mode="edge"), fill_type="OuterOffset", line_type="Separate")
def simp(p, eps=.55):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = b - a; L = math.hypot(*d)
    q = np.hypot(*(p - a).T) if L < 1e-6 else np.abs(d[0] * (p[:, 1] - a[1]) - d[1] * (p[:, 0] - a[0])) / L
    i = int(q.argmax())
    return np.vstack([simp(p[:i + 1], eps)[:-1], simp(p[i:], eps)]) if q[i] > eps else np.array([a, b])
def path(p, close=False):
    """Smooth curve through the midpoints, so the lines look drawn and not computed."""
    p = simp(np.asarray(p), .9); closed = np.hypot(*(p[0] - p[-1])) < 1e-6
    if closed: p = p[:-1]
    if len(p) < 3: return ""
    f = lambda q: f"{q[0]:.0f} {q[1]:.0f}"; m = lambda i: (p[i] + p[(i + 1) % len(p)]) / 2
    if closed: return f"M{f(m(len(p) - 1))}Q" + " ".join(f"{f(p[i])} {f(m(i))}" for i in range(len(p))) + "z"
    return f"M{f(p[0])}L{f(m(0))}Q" + " ".join(f"{f(p[i])} {f(m(i))}" for i in range(1, len(p) - 1)) + f"L{f(p[-1])}"
def fill(lo, hi):
    out = ""
    for pts, off in zip(*gen.filled(lo, hi)):
        for a, b in zip(off, off[1:]):
            if b - a > 5: out += path(pts[a:b], True)
    return out
def line(v, least=10): return "".join(path(l) for l in gen.lines(v) if len(l) > least)
def at(x, y): return depth[min(int(y / S), depth.shape[0] - 1), min(int(x / S), depth.shape[1] - 1)]
def soundings(step, seed, skip=()):
    r = np.random.default_rng(seed); out, pts = "", []
    for y in range(step // 2, H, step):
        for x in range(step // 2, W, step):
            X, Y = x + r.integers(-step // 4, step // 4 + 1), y + r.integers(-step // 4, step // 4 + 1)
            d = at(X, Y)
            if d < 1.5 or any(abs(X - a) < 30 and abs(Y - b) < 22 for a, b in skip): continue
            m, c = (int(d), int(d % 1 * 10)) if d < 20 else (round(d), 0)
            out += f'<text x="{X}" y="{Y}">{m}' + (f'<tspan dy="4" font-size="9">{c}</tspan>' if c else "") + "</text>"; pts.append((X, Y))
    return out, pts
L0, L2, L5, L10 = -999, 2, 7, 16
land, tidal, sh1, sh2 = fill(L0, 0), fill(0, L2), fill(L2, L5), fill(L5, L10)
coastl, major = line(0, 4), "".join(line(v) for v in (2, 7, 16, 30, 50)); fine = "".join(line(v) for v in (4, 11, 20, 25, 35, 40, 45, 55, 60, 65))
s1, p1 = soundings(112, 3); s2, _ = soundings(46, 5, p1)
ticks = "".join(f'<path d="M0 {-r0}V{-r1}" transform="rotate({a})"/>' for a in range(0, 360, 5) for r0, r1 in [(88, 100 if a % 30 == 0 else 94)])
rose = lambda c: f'<g transform="translate(560 690)" fill="none" stroke="{c}" stroke-width="1.1" opacity=".75"><circle r="88"/><circle r="58"/>{ticks}<path d="M0-118 9-76 0-84-9-76z" fill="{c}"/><path d="M0-58V58M-58 0H58"/></g>'
T = dict(
  day=dict(deep="#f6f9f8", sh2="#dbeef3", sh1="#bfe0ea", tidal="#a9c79a", land="#f0d48a", coast="#14181c", line="#6f9dab", num="#47626c", rose="#b0127b"),
  night=dict(deep="#0b1a20", sh2="#102830", sh1="#163843", tidal="#2c3f33", land="#3a3020", coast="#8a5a4c", line="#2f5662", num="#7d6a66", rose="#ff6a55"))
def main():
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    head = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" preserveAspectRatio="xMidYMid slice">'
    txt = lambda c, s: f'<g fill="{c}" font-family="Gill Sans,Cabin,Trebuchet MS,sans-serif" font-style="italic" font-size="14" text-anchor="middle">{s}</g>'
    for name, c in T.items():
        open(f"{out}/chart-{name}.svg", "w").write(head + f'<path fill="{c["deep"]}" d="M0 0h{W}v{H}H0z"/><path fill="{c["sh2"]}" fill-rule="evenodd" d="{sh2}"/><path fill="{c["sh1"]}" fill-rule="evenodd" d="{sh1}"/><path fill="{c["tidal"]}" fill-rule="evenodd" d="{tidal}"/><path fill="{c["land"]}" fill-rule="evenodd" d="{land}"/><path fill="none" stroke="{c["line"]}" stroke-width=".9" d="{major}"/><path fill="none" stroke="{c["coast"]}" stroke-width="1.6" d="{coastl}"/>{rose(c["rose"])}{txt(c["num"], s1)}</svg>')
        open(f"{out}/sonar-{name}.svg", "w").write(head + f'<path fill="none" stroke="{c["rose"]}" stroke-width="1" d="{fine}"/>{txt(c["rose"], s2)}</svg>')

if __name__ == "__main__":
    main()
