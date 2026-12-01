#!/usr/bin/env python3
"""Recompute every number in Change and optimization (cb-calc). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_calc.py
Runs real code: exact Fractions for difference quotients, an automatic check of each derivative
rule against central differences, real gradient descent (1D and 2D) step by step and to
convergence, ridge regression and the sim's unscaled-feature blow-up with numpy. Writes
cb-calc.numbers.json for qc.js. Requires numpy."""
import math, os, sys
from fractions import Fraction as F
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, r, text_of

C = Course("cb-calc"); L = C.L; A, chk, has = C.allow, C.check, C.has


def m(s):
    return str(s).replace("-", "−")


def central(f, x, h):
    return (f(x + h) - f(x - h)) / (2 * h)


# ---------------------------------------------------------------- Lesson 1
t = text_of(L[0])
d = lambda tt: F(1, 2) * tt * tt
chk((d(4) - d(2)) / 2 == 3 and d(4) == 8 and d(2) == 2, "tricycle average"); A(0.5, 2, 4, 8, 3)
sq = lambda x: x * x
for h, want in [(F(1, 10), "6.1"), (F(1, 100), "6.01"), (F(1, 1000), "6.001")]:
    q = (sq(3 + h) - sq(3)) / h; chk(str(float(q)) == want, f"one-sided h={h}"); A(want, float(h))
A(3.1, 9.61, 9, 9.0601, 6); has(t, "(9.61 − 9)/0.1 = 6.1", "(9.0601 − 9)/0.01 = 6.01", "6.001")
chk(central(lambda x: x ** 3, 3, 1e-6) - 27 < 1e-6, "sanity")
C.answers(C.q(1, 0), str((sq(4) - sq(1)) // 3), ["15", "3", "8"]); A(1, 16, 15, 5)
C.answers(C.q(1, 1), str(float((sq(F(21, 10)) - 4) / F(1, 10))), ["4", str(float(sq(F(21, 10)) - 4)), str(float(sq(F(21, 10))))]); A(2.1, 4.41, 4.1, 0.41, 0.1)
A(2)
cube = lambda x: x ** 3; cd = (cube(F(11, 10)) - cube(F(9, 10))) / F(2, 10)
chk(cd == F(301, 100), "central x^3"); A(1.1, 0.9, 1.331, 0.729, 0.602, 0.2, 3.01, 3.31, 0.301)
C.answers(C.deeper(1), "3.01", ["3", str(float((cube(F(11, 10)) - 1) / F(1, 10))), "0.301"])
has(text_of(C.deeper(1)), "(1.331 − 0.729)/0.2 = 0.602/0.2 = 3.01")
hs = [float((sq(5 + h) - 25) / h) for h in (F(1), F(1, 10), F(1, 100))]; chk(hs == [11, 10.1, 10.01] and central(sq, F(5), F(1)) == 10, "hands-on table")
A(11, 10.1, 10.01, 10, 0.01)

# ---------------------------------------------------------------- Lesson 2
t = text_of(L[1])
rules = [  # (f, claimed derivative, x, claimed value)
    (lambda x: 3 * x * x + 2 * x + 7, lambda x: 6 * x + 2, 1, 8),
    (lambda x: (2 * x + 1) ** 2, lambda x: 4 * (2 * x + 1), 1, 12),
    (lambda w: (2 * w - 7) ** 2, lambda w: 2 * (2 * w - 7) * 2, 1, -20),
    (lambda x: 4 * x ** 3 - 5 * x + 9, lambda x: 12 * x * x - 5, 2, 43),
    (lambda x: (3 * x - 2) ** 2, lambda x: 2 * (3 * x - 2) * 3, 1, 6),
]
for f, df, x, v in rules:
    chk(abs(central(f, x, 1e-5) - df(x)) < 1e-4 and df(x) == v, f"derivative rule at x={x}")
A(3, 2, 7, 6, 8, 4, 12, 1, 20, 5, 9)
has(t, "f′(1) = 8", "4 × 3 = 12", "2(−5)(2) = −20")
Lw = lambda w: (2 * w - 7) ** 2
A(1.01, 0.99, 24.8004, 25.2004, 0.02); chk(round(Lw(1.01), 4) == 24.8004 and round(Lw(0.99), 4) == 25.2004 and round(central(Lw, 1, 0.01), 9) == -20, "gradient check numbers")
has(t, "(24.8004 − 25.2004)/0.02 = −20")
C.answers(C.q(2, 0), "12x² − 5", ["12x² − 5 + 9", "4x² − 5", "12x³ − 5"])
C.answers(C.q(2, 1), "6", ["2", "3", "12"])
gL = 2 * (2 * 3 - 5) * 3; C.answers(C.q(2, 2), str(gL), ["2", "1", "18"]); A(3, 5, 6, 18)
yh, z = 3 * (2 * 1), 2 * 1; dLdw = 2 * (yh - 4) * 3 * 2; chk(dLdw == 24, "chain of three")
C.answers(C.deeper(2), "24", ["4", "12", "6"]); A(24)
fwd = lambda w: (3 * (2 * w) - 4) ** 2; chk(abs(central(fwd, 1, 1e-6) - 24) < 1e-4, "chain numeric check")
vals = [2 * (2 * w - 7) * 2 for w in (1, 2, 3, 3.5)]; chk(vals == [-20, -12, -4, 0], "hands-on L′ values")
chk(round(central(Lw, 2, 0.1), 9) == -12 and round(Lw(2.1), 4) == 7.84 and round(Lw(1.9), 4) == 10.24, "hands-on central"); A(3.5, 2.1, 1.9, 7.84, 10.24)

# ---------------------------------------------------------------- Lesson 3
t = text_of(L[2])
Ar = lambda x: x * (20 - x); chk(Ar(10) == 100 and Ar(12) == 96 and 12 * 8 == 96, "fencing"); A(40, 20, 10, 100, 12, 96)
P = lambda p: (p - 10) * (200 - 10 * p)
chk(P(15) == 250 and P(14) == 240 and P(16) == 240 and 200 - 10 * 15 == 50, "bibingka"); A(200, 300, 2000, 15, 50, 250, 14, 16, 240)
chk(all(P(p) == -10 * p * p + 300 * p - 2000 for p in range(0, 21)), "expanded profit")
chk(max(range(10, 21), key=P) == 15, "brute-force best price")
A(5); has(t, "5 × 50 = ₱250")
fw = lambda w: w ** 4 - 4 * w ** 2 + w; gw = lambda w: 4 * w ** 3 - 8 * w + 1


def descend(w, eta=0.01, n=5000):
    for _ in range(n):
        w -= eta * gw(w)
    return w


wr, wl = descend(2.0), descend(-2.0)
A(r(wr, 2), r(wl, 2), r(fw(wr), 2), r(fw(wl), 2), 1.47, 1.35)
chk((r(wr, 2), r(wl, 2), r(fw(wr), 2), r(fw(wl), 2)) == ("1.35", "-1.47", "-2.62", "-5.44"), "two valleys")
has(t, "≈ −1.47", "≈ 1.35")
C.answers(C.q(3, 0), "3", ["6", "11", "2"]); chk((lambda x: x * x - 6 * x + 11)(3) == 2, "min value 2")
C.answers(C.q(3, 1), "96 m², 4 m² less", ["96 m², the most possible", "100 m², the same", "80 m², 20 m² less"]); A(80, 4)
A(0); chk(P(20) == 0, "₱20 sells none")
chk(P(13) == 210 and 200 - 130 == 70 and all(-20 * p + 300 > 0 for p in (11, 12, 13)), "endpoint 13"); A(11, 13, 210, 70)
chk(max(range(16, 20), key=P) == 16 and P(19) == 90 and 200 - 160 == 40, "range 16..19"); A(19, 90, 17.50, 6, 9, 40)
C.answers(C.deeper(3), "₱16", ["₱15", "₱19", "₱17.50"])
table = [P(p) for p in range(11, 20)]; chk(table == [90, 160, 210, 240, 250, 240, 210, 160, 90], f"profit table {table}"); A(160)

# ---------------------------------------------------------------- Lesson 4: real gradient descent
t = text_of(L[3]); y = np.array([2, 4, 9.])
Lc = lambda c: float(np.mean((y - c) ** 2)); dL = lambda c: 2 * (c - y.mean())
chk(y.mean() == 5 and abs(dL(1.3) - central(Lc, 1.3, 1e-6)) < 1e-6, "L′ = 2(c − 5)")
A(5, r(Lc(5), 2), r(Lc(0), 2), 101, 9, 1, 16, 26); has(t, "(9 + 1 + 16)/3 ≈ " + r(Lc(5), 2), "101/3 ≈ " + r(Lc(0), 2))


def run(eta, n, c=0.0, sign=-1):
    cs = [c]
    for _ in range(n):
        c = c + sign * eta * dL(c); cs.append(c)
    return cs


s25 = run(0.25, 4); chk(s25 == [0, 2.5, 3.75, 4.375, 4.6875], "η 0.25 path")
A(0.25, 2.5, 3.75, 4.375, 4.6875, 10, *[r(Lc(c), 2) for c in s25]); has(t, ", ".join(r(Lc(c), 2) for c in s25[:4]))
chk(run(0.5, 3) == [0, 5, 5, 5], "η 0.5"); A(0.5)
s001 = run(0.001, 5); A(0.001, 0.998, r(s001[-1], 4)); has(t, "only " + r(s001[-1], 4))
s11 = run(1.1, 4); chk([round(c, 4) for c in s11] == [0, 11, -2.2, 13.64, -5.368], "η 1.1 path")
A(1.1, 1.2, 11, 2.2, 13.64, 5.368, *[r(Lc(c), 2) for c in s11]); has(t, "0, 11, −2.2, 13.64", ", ".join(r(Lc(c), 2) for c in s11[:4]))
A(4); chk(np.median(y) == 4, "median 4")
A(r(5 * 0.5 ** 10, 4)); has(t, "≈ " + r(5 * 0.5 ** 10, 4))
C.answers(C.q(4, 0), "3", ["−1", "1.5", "5"]); chk(1 - 0.25 * 2 * (1 - 5) == 3 and 1 + 0.25 * 2 * (1 - 5) == -1, "Q1 step")
A(8, 2, 3, 1.5, 0.125); chk(4 * 0.125 * 3 == 1.5 and 1 + 4 * 0.125 == 1.5, "1.5 distractor: gap 4 x 0.125"); C.answers(C.q(4, 2), "4", ["2.5", "10", "1"]); chk(np.mean([1, 2, 3, 10]) == 4 and np.median([1, 2, 3, 10]) == 2.5, "Q3")
w1 = run(0.1, 3); chk([round(c, 4) for c in w1] == [0, 1, 1.8, 2.44], "written η 0.1"); A(0.1, 1.8, 6.4, 2.44, 0.8)
chk([round(dL(c), 4) for c in w1[:3]] == [-10, -8, -6.4], "written gradients")
C.answers(C.deeper(4), "Just under 1/3", ["Just under 1", "Just under 6", "Just under 1/6"]); A(6, 2)
chk(abs(1 - 6 * (1 / 3 - 1e-9)) < 1 and abs(1 - 6 * (1 / 3 + 1e-3)) > 1, "1/3 boundary")
A(*[round(c, 4) for c in run(1.1, 4)])

# ---------------------------------------------------------------- Lesson 5
t = text_of(L[4])
fbw = lambda b, w: b * b + 3 * b * w + 2 * w * w
chk(abs(central(lambda b: fbw(b, 2), 1, 1e-6) - 8) < 1e-6 and abs(central(lambda w: fbw(1, w), 2, 1e-6) - 11) < 1e-6, "partials 8, 11")
A(3, 2, 4, 1, 8, 11)
x = np.array([1, 2, 3, 4, 5.]); yy = np.array([60, 65, 72, 74, 79.]); A(*yy)


def grad(b, w):
    res = yy - (b + w * x); return -2 * res.mean(), -2 * (x * res).mean()


def gd2(eta, n, b=0., w=0.):
    for _ in range(n):
        gb, gwv = grad(b, w); b -= eta * gb; w -= eta * gwv
    return b, w


g0 = grad(0, 0); chk(np.allclose(g0, (-140, -438.8)), "first gradient"); A(70, 1097, 219.4, 140, 438.8, 0.01, 1.4, r(4.388, 2), 4.388)
has(t, "1,097/5 = 219.4", "(−140, −438.8)", "w ≈ 4.39")
b1, w1_ = gd2(0.01, 1); chk(round(b1, 6) == 1.4 and round(w1_, 6) == 4.388, "step 1")
b2, w2_ = gd2(0.01, 2); A(r(b2, 2), r(w2_, 2)); has(L[4]["teacher"]["answers"], "(" + r(b2, 2) + ", " + r(w2_, 2) + ")")
bf, wf = gd2(0.05, 1000); chk(r(bf, 1) == "55.9" and r(wf, 1) == "4.7", f"η 0.05 x1000 {bf} {wf}"); A(0.05, 1000, 55.9, 4.7)
bs, ws = gd2(0.01, 1000); A(r(bs, 2), r(ws, 2)); has(t, "b = " + r(bs, 2) + " and w = " + r(ws, 2))
chk(np.allclose(np.linalg.lstsq(np.c_[np.ones(5), x], yy, rcond=None)[0], [55.9, 4.7]), "same as least squares")
fq = lambda a, b_: a * a * b_ + 3 * b_
chk(abs(central(lambda a: fq(a, 5), 2, 1e-6) - 20) < 1e-5, "∂f/∂x 20"); A(20, 5, 23, 7)
C.answers(C.q(5, 0), "20", ["4", "23", "7"])
C.answers(C.q(5, 1), "By (−2, +1)", ["By (+2, −1)", "By (−4, +2)", "By (4, −2)"]); chk(np.allclose(-0.5 * np.array([4, -2]), [-2, 1]), "Q2"); A(0.5)
C.answers(C.deeper(5), "200", ["50", "10,000", "500,000"]); chk(10000 // 50 == 200 and 10000 * 50 == 500000, "epoch steps"); A(10000, 50, 200, 500000, 32)

# ---------------------------------------------------------------- Lesson 6
t = text_of(L[5])
xs, ys = np.array([1, 2, 3.]), np.array([2, 4, 7.])
sxy, sxx = xs @ ys, xs @ xs; chk((sxy, sxx) == (31, 14), "ridge sums"); A(1, 2, 3, 4, 7, 31, 14, 16)
ridge = lambda lam: sxy / (sxx + lam)
for lam in (0, 2, 6, 17, 50):
    # minimize sum (y - wx)^2 + lam w^2 numerically and compare with the formula
    ws_ = np.linspace(0, 3, 300001); obj = ((ys[None, :] - ws_[:, None] * xs[None, :]) ** 2).sum(1) + lam * ws_ ** 2
    chk(abs(ws_[obj.argmin()] - ridge(lam)) < 1e-4, f"ridge formula λ={lam}")
A(r(ridge(0), 2), r(ridge(2), 2), ridge(6), 1, r(ridge(50), 2), 6, 17, 50, 20, 1.55, 1.94, 2.21, 28, 15, r(ridge(14), 2), r(ridge(1), 2))
has(t, "31/14 ≈ " + r(ridge(0), 2), "31/16 ≈ " + r(ridge(2), 2))
C.answers(C.q(6, 1), str(ridge(6)), ["About " + r(ridge(0), 2), "31", "About " + r(ridge(2), 2)])
C.answers(C.deeper(6), "17", ["31", "14", "1"]); chk(ridge(17) == 1, "λ = 17 gives 1")
has(text_of(C.deeper(6)), "31/28 ≈ " + r(ridge(14), 2), "31/15 ≈ " + r(ridge(1), 2))
has(text_of(L[5]["deeper"]["hands"]), "about " + r(ridge(50), 2))
A(r(fw(wr), 2).replace("-", ""), r(fw(wl), 2).replace("-", ""), 99, 71)

# ---------------------------------------------------------------- Capstone, unit
A(6, 10, 5, 50, 20, 14)
U = C.src["unit"]["qs"]
g2 = lambda x_: 2 * x_ * x_; C.answers(U[0], str((g2(3) - g2(1)) // 2), ["16", "12", "4"]); A(18, 2, 16, 12, 4)
C.answers(U[1], str(float((F(401, 100) ** 2 - 16) / F(1, 100))), ["8", str(float(F(401, 100) ** 2 - 16)), str(float(F(401, 100) ** 2))]); A(4.01, 16.0801, 0.0801, 8.01)
C.answers(U[2], "20x³ − 3", ["20x³ − 3 + 2", "5x³ − 3", "20x⁴ − 3"])
u4 = lambda x_: (x_ * x_ + 1) ** 3; chk(abs(central(u4, 1, 1e-6) - 24) < 1e-4, "U4"); C.answers(U[3], "24", ["12", "6", "8"])
u5 = lambda x_: -x_ * x_ + 8 * x_ - 3; chk(max(range(-10, 20), key=u5) == 4 and u5(4) == 13, "U5"); C.answers(U[4], "x = 4", ["x = 8", "x = −4", "x = 13"]); A(13)
cc = 0.; path = []
for _ in range(2):
    cc -= 0.25 * 2 * (cc - 10); path.append(cc)
chk(path == [5, 7.5], "U7"); C.answers(U[6], "7.5", ["5", "10", "2.5"]); A(7.5, 0.25)
C.answers(U[7], "(−0.6, 0.3)", ["(0.6, −0.3)", "(−6, 3)", "(6, −3)"]); chk(np.allclose(-0.1 * np.array([6, -3]), [-0.6, 0.3]), "U8"); A(0.6, 0.3)
chk(np.mean([2, 7, 9]) == 6 and np.mean([2, 6, 7]) == 5 and np.mean([6, 6, 9]) == 7 and np.mean([1, 2, 6]) == 3, "U9")
C.answers(U[8], "2, 7, 9", ["2, 6, 7", "6, 6, 9", "1, 2, 6"])
chk(C.src["unit"]["lessons"] == [1, 1, 2, 2, 3, 3, 4, 5, 4, 6], "unit lesson map")

# ---------------------------------------------------------------- Sim (every panel number from real runs)
ts = text_of(C.src["sim"])
for c_ in s11:
    A(round(c_, 4), r(Lc(c_), 2))
has(ts, *[r(Lc(c_), 2) for c_ in s11])
for c_ in s001[:5]:
    A(round(c_, 4), r(Lc(c_), 2))
has(ts, *[r(Lc(c_), 2) for c_ in s001[:5]], r(s001[5], 4)); A(r(s001[5], 4), 99.8)
bad = run(0.25, 3, sign=+1); chk(bad == [0, -2.5, -6.25, -11.875], "sign bug path")
for c_ in bad:
    A(c_, r(Lc(c_), 2))
has(ts, *[r(Lc(c_), 2) for c_ in bad])
xr = np.array([100, 150, 200, 250, 300.]); yr = np.array([3.0, 3.6, 4.1, 4.5, 5.0])


def gdr(X, eta, n):
    b = w = 0.; out = []
    for _ in range(n):
        res = yr - (b + w * X); out.append(float(np.mean(res ** 2))); b += eta * 2 * res.mean(); w += eta * 2 * (X * res).mean()
    return out, b, w


raw, _, _ = gdr(xr, 0.01, 4); A(100, 300, 0.01, *[f"{v:.3g}".split("e")[0] for v in raw], 7, 13, 18)
chk([f"{v:.3g}" for v in raw] == ["16.8", "1.32e+07", "1.07e+13", "8.62e+18"], f"unscaled blow-up {raw}")
has(ts, "about 13,200,000"); chk(round(raw[1], -5) == 13200000, "13,200,000"); A(13200000)
zr = (xr - xr.mean()) / xr.std(); sc, bz, wz = gdr(zr, 0.1, 60)
A(200, r(xr.std(), 2), 0.1, 60, *[r(v, 3) for v in sc[:4]], r(sc[-1], 4)); has(ts, *[r(v, 3) for v in sc[:4]], "≈ " + r(xr.std(), 2), "about " + r(sc[-1], 4))
epochs = {1: (9.1, 9.4), 3: (4.4, 5.2), 5: (2.6, 4.2), 6: (2.1, 4.1), 8: (1.4, 4.6), 10: (1.0, 5.5)}
chk(min(epochs, key=lambda e: epochs[e][1]) == 6 and min(epochs, key=lambda e: epochs[e][0]) == 10, "early stopping epoch")
chk(all(epochs[a][0] > epochs[b][0] for a, b in [(1, 3), (3, 5), (5, 6), (6, 8), (8, 10)]), "training loss falls")
for e, (tr, va) in epochs.items():
    A(e, tr, va)
x1 = np.array([1, 2, 3, 4, 5.]); x2 = x1 + np.array([0.01, -0.01, 0.02, 0, -0.02]); Y = np.array([3.1, 3.9, 5.2, 5.8, 7.1])
X3 = np.c_[np.ones(5), x1, x2]; ols = np.linalg.lstsq(X3, Y, rcond=None)[0]; rid = np.linalg.solve(X3.T @ X3 + np.diag([0, 1, 1]), X3.T @ Y)
A(*[r(v, 2) for v in ols], *[r(v, 2) for v in rid], 1)
has(ts, r(ols[1], 2).replace("-", "−"), r(ols[2], 2), r(rid[0], 2), r(rid[1], 2))
chk(r(rid[1], 2) == r(rid[2], 2) == "0.47", "ridge weights equal")
chk(round((3.001 ** 2 - 2.999 ** 2) / 0.002, 6) == 6, "sim gradient check 6.0"); A(3.0, 6.0, 0.001, 6, 3.001, 2.999, 0.002)
A(2, r(wr, 2), r(fw(wr), 2).replace("-", ""), r(wl, 2).replace("-", ""), r(fw(wl), 2).replace("-", ""))
has(ts, "w ≈ " + r(wr, 2), "f ≈ " + m(r(fw(wr), 2)), "near " + m(r(wl, 2)), "f ≈ " + m(r(fw(wl), 2)))
for k in range(1, 9):
    A(k)

# ---------------------------------------------------------------- demo matches Lesson 4
demo = open(os.path.join(os.path.dirname(C.src_path), "..", "demos", "cb-calc-gd.js")).read()
chk("Y = [2, 4, 9], rates = [0.25, 0.5, 1.1]" in demo and "c - eta * 2 * (c - 5)" in demo, "demo matches Lesson 4")
C.report()
