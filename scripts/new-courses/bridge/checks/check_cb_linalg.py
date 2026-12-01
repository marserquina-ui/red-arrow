#!/usr/bin/env python3
"""Recompute every number in Vectors and matrices (cb-linalg). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_linalg.py
Runs real code: numpy for norms, dot products, matrix products, inverses, determinants and the
normal equations; a from-scratch k-NN; exact Fractions where hand answers must be exact. Writes
cb-linalg.numbers.json for qc.js. Requires numpy (pip install numpy)."""
import math, os, sys
from fractions import Fraction as F
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, r, text_of

C = Course("cb-linalg"); L = C.L; A, chk, has = C.allow, C.check, C.has
nrm = np.linalg.norm


def vec(v):
    return "(" + ", ".join(fmt(x) for x in v) + ")"


def mat(m):
    return "[" + ", ".join(vec(row).replace("(", "[").replace(")", "]") for row in m) + "]"


def fmt(x):
    x = float(x)
    s = str(int(x)) if x == int(x) else r(x, 1) if abs(x * 10 - round(x * 10)) < 1e-9 else repr(x)
    return s.replace("-", "−")


def close(a, b):
    return np.allclose(np.array(a, dtype=float), np.array(b, dtype=float))


# ---------------------------------------------------------------- Lesson 1
t = text_of(L[0])
A(7, 9, 6, 10, 5, 3, 8, 2, 4, 1)
a, b = np.array([5, 3, 8]), np.array([2, 4, 1])
chk(close(a + b, [7, 7, 9]) and close(2 * a, [10, 6, 16]), "store vectors"); A(7, 9, 10, 6, 16)
has(t, "= (7, 7, 9)", "= (10, 6, 16)")
chk(nrm([3, 4]) == 5 and nrm([1, 2, 2]) == 3 and np.abs([3, 4]).sum() == 7, "norms"); A(16, 5, 3)
has(t, "√(9 + 16) = 5", "√(1 + 4 + 4) = 3", "|3| + |4| = 7")
u = np.array([3, 4]) / 5; chk(close(u, [0.6, 0.8]) and math.isclose(nrm(u), 1), "unit vector"); A(0.6, 0.8, 0.36, 0.64)
cen = (a + b) / 2; chk(close(cen, [3.5, 3.5, 4.5]), "centroid"); A(3.5, 4.5); has(t, "(3.5, 3.5, 4.5)")
C.answers(C.q(1, 0), fmt(nrm([2, -3, 6])), ["5", "11", "49"]); A(36, 49, 11)
chk(2 - 3 + 6 == 5 and np.abs([2, -3, 6]).sum() == 11, "Q1 distractors")
q2 = 3 * np.array([1, -2]) + np.array([4, 5]); C.answers(C.q(1, 1), vec(q2), ["(7, 3)", "(15, 9)", "(5, 3)"])
chk(close(3 * (np.array([1, -2]) + np.array([4, 5])), [15, 9]), "Q2 distractor (15, 9)"); A(15, 3, 6)
C.answers(C.q(1, 2), "(0, 1)", ["(0, 5)", "(0, 25)", "(0, 0.2)"]); A(25, 0.2)
coef = np.linalg.solve([[1, 1], [1, -1]], [5, 1]); chk(close(coef, [3, 2]), "basis coefficients"); A(5, 1, 3, 2, 6, 4)
C.answers(C.deeper(1), "a = 3, b = 2", ["a = 2, b = 3", "a = 5, b = 1", "a = 6, b = 4"])
A(25, 18, r(math.hypot(25, 18), 1)); has(L[0]["teacher"]["answers"], "about " + r(math.hypot(25, 18), 1) + " cm")

# ---------------------------------------------------------------- Lesson 2
t = text_of(L[1])
p = np.array([52, 9, 20]); chk(a @ p == 447 and (a * p).tolist() == [260, 27, 160], "revenue"); A(52, 9, 20, 260, 27, 160, 447)
has(t, "260 + 27 + 160 = ₱447")
chk(np.array([1, 2]) @ np.array([2, -1]) == 0, "orthogonal"); A(2, 1)
d1, d2, d3 = np.array([2, 1, 0]), np.array([1, 1, 1]), np.array([4, 2, 0])
cs = d1 @ d2 / (nrm(d1) * nrm(d2)); A(3, 5, 15, r(cs, 3)); has(t, "3/√15 ≈ " + r(cs, 3))
chk(math.isclose(d1 @ d3 / (nrm(d1) * nrm(d3)), 1), "doubled text cosine 1")
A(50, 30, 80); chk(math.isclose(np.array([50, 30, 80]) @ np.array([5, 3, 8]) / (nrm([50, 30, 80]) * nrm([5, 3, 8])), 1), "store cosine 1")
q = np.array([1, 2, 3]) @ np.array([4, 0, -1]); C.answers(C.q(2, 0), str(q), ["(4, 0, −3)", "9", "7"]); A(4, 0, 1, 9, 7)
chk((np.array([1, 2, 3]) + np.array([4, 0, -1])).sum() == 9, "added-components distractor")
c45 = 1 / math.sqrt(2); C.answers(C.q(2, 1), "About " + r(c45, 3), ["Exactly 1", "Exactly 0.5", "Exactly 45"]); A(r(c45, 3), 0.5, 45)
chk(math.isclose(math.degrees(math.acos(c45)), 45), "angle 45°")
cos = lambda x, y: np.dot(x, y) / (nrm(x) * nrm(y))
c13, c25, c21 = cos([1, 2], [1, 3]), cos([1, 2], [1, 2.5]), cos([1, 2], [2, -1])
chk(math.isclose(cos([1, 2], [2, 4]), 1) and c21 == 0 and max(c13, c25) < 1, "Q3 ranking")
A(r(c13, 3), r(c25, 3), 2.5); has(text_of(C.q(2, 2)), "≈ " + r(c13, 3), "≈ " + r(c25, 3))
C.answers(C.q(2, 2), "(1, 2) and (2, 4)", ["(1, 2) and (1, 3)", "(1, 2) and (2, −1)", "(1, 2) and (1, 2.5)"])
proj = (np.array([3, 4]) @ np.array([1, 0])) / (nrm([1, 0]) ** 2) * np.array([1, 0]); C.answers(C.deeper(2), vec(proj), ["(3, 4)", "(0, 4)", "(5, 0)"])
A(3, 4, 5)

# ---------------------------------------------------------------- Lesson 3
t = text_of(L[2])
chk(nrm(np.array([4, 6]) - [1, 2]) == 5 and np.abs(np.array([4, 6]) - [1, 2]).sum() == 7, "distance (1,2)-(4,6)"); A(6)
F1, F2, Qf, SD = np.array([200, 5.5]), np.array([230, 7.0]), np.array([212, 6.9]), np.array([30, 0.5])


def knn1(q, pts, labels, scale=None):
    d = [nrm((q - p_) / (scale if scale is not None else 1)) for p_ in pts]
    order = np.argsort(d); chk(len(set(np.round(d, 9))) == len(d), "no distance ties"); return labels[order[0]], d


lab, d_raw = knn1(Qf, [F1, F2], ["rice", "corn"]); chk(lab == "rice", "unscaled 1-NN rice")
lab2, d_sc = knn1(Qf, [F1, F2], ["rice", "corn"], SD); chk(lab2 == "corn", "scaled 1-NN corn")
A(200, 5.5, 230, 7.0, 212, 6.9, 12, 1.4, 18, 0.1, r(d_raw[0], 2), r(d_raw[1], 2), 30, 0.5, 0.4, 2.8, 8, r(d_sc[0], 2), 0.6, 0.2, r(d_sc[1], 2))
has(t, "≈ " + r(d_raw[0], 2), "≈ " + r(d_raw[1], 2), "√8 ≈ " + r(d_sc[0], 2), "√0.4 ≈ " + r(d_sc[1], 2))
chk(close(np.abs(Qf - F1) / SD, [0.4, 2.8]) and close(np.abs(Qf - F2) / SD, [0.6, 0.2]), "scaled gaps")
A(150, 300, 240, 0.6, 90); chk(F(240 - 150, 300 - 150) == F(3, 5), "min-max 0.6")
C.answers(C.q(3, 0), fmt(nrm(np.array([5, 7]) - [2, 3])), ["7", "25", "3"]); A(2, 3, 5, 7, 25)
A(10, 1.2, 0.8, 2.0)
votes = {"rice": 2, "corn": 1}; chk(max(votes, key=votes.get) == "rice", "3-NN vote")
C.answers(C.deeper(3), "0.6", [r(240 / 300, 1), r(240 / 150, 1), r(90 / 240, 3)]); A(0.8, 1.6, 0.375)
Q2 = np.array([205, 6.0]); l3, dr = knn1(Q2, [F1, F2], ["rice", "corn"]); l4, ds = knn1(Q2, [F1, F2], ["rice", "corn"], SD)
chk(l3 == l4 == "rice", "hands-on farm stays rice"); A(205, 6.0, *(r(x, 2) for x in dr + ds))
has(text_of(L[2]["deeper"]["hands"]), r(dr[0], 2), r(dr[1], 2), r(ds[0], 2), r(ds[1], 2))
has(L[2]["teacher"]["answers"], r(dr[0], 2) + " vs " + r(dr[1], 2), r(ds[0], 2) + " vs " + r(ds[1], 2))

# ---------------------------------------------------------------- Lesson 4
t = text_of(L[3])
X = np.array([[40, 0], [25, 1], [30, 0]]); w = np.array([30, -200]); yh = X @ w + 500
chk(yh.tolist() == [1700, 1050, 1400], "store predictions"); A(40, 0, 25, 1, 30, 200, 500, 1700, 1050, 1400, 750, 900, 1200, 550)
has(t, "₱1,700", "₱1,050", "₱1,400", "(1,200, 550, 900)")
cols = 30 * X[:, 0] + (-200) * X[:, 1]; chk(cols.tolist() == [1200, 550, 900] and (cols + 500).tolist() == yh.tolist(), "column view")
M = np.array([[1, 2], [3, 4]]); mv = M @ [5, 6]; chk(mv.tolist() == [17, 39], "[[1,2],[3,4]](5,6)"); A(17, 39, 12, 15, 24)
has(t, "1 × 5 + 2 × 6 = 17", "3 × 5 + 4 × 6 = 39")
C.answers(C.q(4, 0), vec(mv), [vec(M.T @ [5, 6]), "(14, 18)", "(5, 24)"]); A(23, 34, 14, 18)
chk(1 + 5 + 2 + 6 == 14 and 3 + 5 + 4 + 6 == 18, "added distractor")
C.answers(C.q(4, 1), "4", ["3", "12", "Undefined: shapes clash"]); chk((np.zeros((4, 3)) @ np.zeros(3)).shape == (4,), "shape 4")
C.answers(C.q(4, 2), str(int(np.array([2, -1]) @ [4, 5] + 3)), ["3", "16", "−6"]); A(16, 8)
chk(np.array([2, -1]) @ [4, 5] == 3 and 8 + 5 + 3 == 16, "Q3 distractors")
chk(((X + [10, 0]) @ w + 500 - yh).tolist() == [300, 300, 300], "linearity +10 customers")
C.answers(C.deeper(4), "₱300 each", ["₱10 each", "₱500 each", "₱3,000 each"]); A(300, 3000)

# ---------------------------------------------------------------- Lesson 5
t = text_of(L[4])
Am, Bm = np.array([[1, 2], [0, 1]]), np.array([[3, 0], [1, 2]])
chk((Am @ Bm).tolist() == [[5, 4], [1, 2]] and (Bm @ Am).tolist() == [[3, 6], [1, 4]], "AB and BA"); has(t, mat(Am @ Bm), mat(Bm @ Am))
Sm, Rm, Hm, v = np.array([[2, 0], [0, 3]]), np.array([[0, -1], [1, 0]]), np.array([[1, 1], [0, 1]]), np.array([2, 1])
for Mx, want in [(Sm, [4, 3]), (Rm, [-1, 2]), (Hm, [3, 1])]:
    chk((Mx @ v).tolist() == want, f"transform {want}"); has(t, vec(Mx @ v))
chk((Sm @ Rm).tolist() == [[0, -2], [3, 0]] and (Sm @ (Rm @ v)).tolist() == [-2, 6], "composition SR"); has(t, mat(Sm @ Rm), "(−2, 6)")
chk((Rm @ (Sm @ v)).tolist() == [-3, 4], "composition RS"); has(t, "(−3, 4)")
dets = [round(np.linalg.det(Mx)) for Mx in (Sm, Rm, Hm)]; chk(dets == [6, 1, 1], "determinants"); A(6, 1)
chk(((Am @ Bm).T == Bm.T @ Am.T).all(), "transpose of product")
P1 = np.array([[2, 1], [0, 3]]) @ np.array([[1, 0], [4, 1]]); P2 = np.array([[1, 0], [4, 1]]) @ np.array([[2, 1], [0, 3]])
C.answers(C.q(5, 0), mat(P1), [mat(np.array([[2, 1], [0, 3]]) * np.array([[1, 0], [4, 1]])), mat(P2), mat(P1.T)]); A(12, 8)
chk((np.zeros((2, 3)) @ np.zeros((3, 4))).shape == (2, 4), "shape 2x4"); C.answers(C.q(5, 1), "2 × 4", ["4 × 2", "3 × 3", "Undefined"])
dq = np.array([[3, 1], [2, 4]]); C.answers(C.q(5, 2), str(round(np.linalg.det(dq))), ["14", "7", "−10"]); A(14, 10, 12)
W1, W2 = np.array([[1, 1], [0, 1]]), np.array([[2, 0], [0, 2]])
C.answers(C.deeper(5), mat(W2 @ W1), [mat(W2), mat(W1 + W2), mat(W1)])
xs = np.random.default_rng(3).normal(size=(2, 5)); chk(np.allclose(W2 @ (W1 @ xs), (W2 @ W1) @ xs), "two linear layers = one")

# ---------------------------------------------------------------- Lesson 6
t = text_of(L[5])
Af, bf = np.array([[2, 3], [1, 2]]), np.array([66, 39]); inv = np.linalg.inv(Af)
chk(round(np.linalg.det(Af)) == 1 and close(inv, [[2, -3], [-1, 2]]) and close(inv @ bf, [15, 12]), "fares"); A(66, 39, 15, 12, 117, 78, 36)
has(t, "(15, 12)", "[[2, −3], [−1, 2]]", "30 + 36 = 66")
chk(2 * 15 + 3 * 12 == 66 and 15 + 2 * 12 == 39, "fare check")
chk(round(np.linalg.det([[2, 4], [1, 2]])) == 0 and 2 * 27 == 54, "singular fares"); A(54, 27)
x = np.array([1, 2, 3, 4, 5]); y = np.array([60, 65, 72, 74, 79]); Xd = np.c_[np.ones(5), x]
XtX, Xty = Xd.T @ Xd, Xd.T @ y; chk(close(XtX, [[5, 15], [15, 55]]) and close(Xty, [350, 1097]), "normal equation pieces")
A(*y, 55, 350, 1097, 50, 2795, 235, 55.9, 4.7, 225, 275, 19250, 16455, 5485, 5250)
wls = np.linalg.solve(XtX, Xty); chk(close(wls, [55.9, 4.7]), "normal equations solution")
chk(close(np.linalg.lstsq(Xd, y, rcond=None)[0], wls), "lstsq agrees")
dd = F(5 * 55 - 15 * 15); chk(dd == 50 and F(55 * 350 - 15 * 1097, 50) == F(559, 10) and F(5 * 1097 - 15 * 350, 50) == F(47, 10), "hand formulas")
has(t, "2,795/50 = 55.9", "235/50 = 4.7", "= 50")
res = y - Xd @ wls; chk(close(res, [-0.6, -0.3, 2, -0.7, -0.4]) and np.allclose(Xd.T @ res, 0), "residuals orthogonal")
A(0.6, 0.3, 0.7, 0.4); has(t, "(−0.6, −0.3, 2, −0.7, −0.4)")
iv = np.linalg.inv([[4, 7], [2, 6]]); C.answers(C.q(6, 0), "[[0.6, −0.7], [−0.2, 0.4]]", ["[[0.4, −0.7], [−0.2, 0.6]]", "[[0.6, 0.7], [0.2, 0.4]]", "[[6, −7], [−2, 4]]"])
chk(close(iv, [[0.6, -0.7], [-0.2, 0.4]]), "inverse"); A(24, 14, 0.2)
sol = np.linalg.solve([[3, 1], [1, -1]], [9, -1]); chk(close(sol, [2, 3]), "Q2 solve"); A(8, 2.5, 1.5, 11)
C.answers(C.q(6, 1), "x = 2, y = 3", ["x = 3, y = 2", "x = 2, y = −3", "x = 2.5, y = 1.5"])
chk(3 * 3 + 2 == 11 and 2 - (-3) == 5, "Q2 distractor checks")
x3 = np.c_[np.ones(3), [1, 2, 4]]; chk((x3.T @ x3).tolist() == [[3, 7], [7, 21]], "XtX small"); A(16, 21, 49)
C.answers(C.deeper(6), "[[3, 7], [7, 21]]", ["[[1, 7], [7, 21]]", "[[3, 7], [7, 49]]", "[[7, 3], [21, 7]]"])
h = np.linalg.solve([[3, 2], [1, 4]], [69, 63]); chk(close(h, [15, 12]) and round(np.linalg.det([[3, 2], [1, 4]])) == 10, "hands-on fares"); A(69, 63, 10)

# ---------------------------------------------------------------- Capstone, unit
A(12, 4, 3, 2, 20, 14)
U = C.src["unit"]["qs"]
C.answers(U[0], fmt(nrm([6, 8])), ["14", "100", "2"]); A(6, 8, 64, 100, 14)
C.answers(U[1], vec(2 * np.array([3, -1]) - [1, 4]), ["(7, 2)", "(2, −5)", "(5, 2)"])
chk(close(2 * np.array([3, -1]) + [1, 4], [7, 2]) and close(np.array([3, -1]) - [1, 4], [2, -5]), "U2 distractors")
C.answers(U[2], str(np.array([2, -1]) @ [3, 6]), ["(6, −6)", "12", "−12"])
c34 = cos([3, 4], [4, 3]); C.answers(U[3], r(c34, 2), ["24", "1", "0.48"]); A(24, 0.96, 0.48, 12)
C.answers(U[4], fmt(nrm(np.array([4, 5]) - [1, 1])), ["7", "25", "About " + r(nrm([4, 5]), 1)]); A(41, r(nrm([4, 5]), 1))
C.answers(U[6], vec(np.array([[2, 0], [1, 3]]) @ [1, 2]), [vec(np.array([[2, 0], [1, 3]]).T @ [1, 2]), "(2, 6)", "(3, 5)"])
C.answers(U[7], "3 × 5", ["2 × 2", "5 × 3", "Undefined"])
C.answers(U[8], fmt(round(np.linalg.det([[5, 2], [3, 1]]))), ["11", "1", "6"])
C.answers(U[9], vec(np.linalg.solve([[1, 1], [1, -1]], [10, 4])), ["(3, 7)", "(6, 4)", "(14, 4)"])
chk(C.src["unit"]["lessons"] == [1, 1, 2, 2, 3, 3, 4, 5, 5, 6], "unit lesson map")

# ---------------------------------------------------------------- Sim
ts = text_of(C.src["sim"]); A(50, 3, 4)
chk((np.zeros((50, 3)) @ np.zeros(3)).shape == (50,), "sim shapes")
A(30, 0.5, 1.5, 150, 300, 5, 7.5, 9)
fa, fb, q = np.array([190, 5.6]), np.array([220, 6.9]), np.array([204, 6.7])
lab, draw_ = knn1(q, [fa, fb], ["rice", "corn"]); labs, dsc = knn1(q, [fa, fb], ["rice", "corn"], SD)
chk(lab == "rice" and labs == "corn", "sim flip"); A(190, 5.6, 220, 6.9, 204, 6.7, r(dsc[0], 2), r(dsc[1], 2), r(draw_[0], 2), 16, 0.2)
gA, gB = np.abs(q - fa) / SD, np.abs(q - fb) / SD; A(r(gA[0], 3), r(gA[1], 1), r(gB[0], 3), r(gB[1], 1))
has(ts, "≈ " + r(dsc[0], 2), "≈ " + r(dsc[1], 2), "≈ " + r(draw_[0], 2), "(" + r(gA[0], 3) + ", " + r(gA[1], 1) + ")", "(" + r(gB[0], 3) + ", " + r(gB[1], 1) + ")")
z4 = np.zeros(4); chk(nrm(z4) == 0, "zero norm"); A(0, 2, 1)
long_, short_ = np.array([8, 4, 0]), np.array([2, 1, 0])
chk(math.isclose(cos(long_, short_), 1) and long_ @ short_ == 20, "long vs short"); A(8, 4, 20, 45, r(nrm(long_ - short_), 2))
has(ts, "√45 ≈ " + r(nrm(long_ - short_), 2))
Xr = np.array([[100, 10], [200, 20], [300, 30]]); G = Xr.T @ Xr
chk(G.tolist() == [[140000, 14000], [14000, 1400]] and 140000 * 1400 - 14000 ** 2 == 0, "exact singular XtX")
dn = np.linalg.det(G.astype(float)); chk(0 < abs(dn) < 1e-6, f"numpy det rounding {dn}")
A(100, 10, 200, 20, 300, 30, 3.1, 4.0, 4.6, 140000, 1400, 14000, f"{abs(dn):.8f}")
has(ts, f"≈ {abs(dn):.8f}")
Ss, Pp, xx = np.array([[2, 0], [0, 1]]), np.array([[1, 1], [0, 1]]), np.array([3, 4])
chk((Pp @ Ss @ xx).tolist() == [10, 4] and (Ss @ Pp @ xx).tolist() == [14, 4], "pipeline order")
has(ts, mat(Pp @ Ss), mat(Ss @ Pp)); A(14, 10); chk(round(np.linalg.det(Ss)) == 2, "det S = 2")
w0 = (x @ y) / (x @ x); res0 = (y - w0 * x).sum(); A(r(w0, 2), r(res0, 1), 55.9, 4.7)
chk(r(w0, 2) == "19.95" and r(res0, 1) == "50.8", f"no-intercept fit {w0} {res0}"); has(ts, "19.95x", "50.8")
chk(abs((y - Xd @ wls).sum()) < 1e-9, "with intercept sums to 0")
for k in range(1, 9):
    A(k)

# ---------------------------------------------------------------- demo matches Lesson 5
demo = open(os.path.join(os.path.dirname(C.src_path), "..", "demos", "cb-linalg-transform.js")).read()
chk('"Scale S": [2, 0, 0, 3], "Rotate R": [0, -1, 1, 0], "Shear H": [1, 1, 0, 1]' in demo and "v = [2, 1]" in demo, "demo matrices and start vector match Lesson 5")
C.report()
