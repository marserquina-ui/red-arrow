#!/usr/bin/env python3
"""Recompute every number in Statistics and inference (cb-stats). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_stats.py
Uses real code: statistics.stdev for sample SDs, an exact normal CDF from math.erf, a t quantile
by numeric integration, a seeded simulation of the central limit theorem and of confidence-interval
coverage, and least squares solved two ways. Writes cb-stats.numbers.json for qc.js."""
import math, os, random, statistics, sys
from fractions import Fraction as F
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, r, pct, text_of, Phi, z_quantile, t_quantile

C = Course("cb-stats"); L = C.L; A, chk, has = C.allow, C.check, C.has
Z95, Z99, Z90 = 1.96, 2.576, 1.645
chk(abs(z_quantile(0.975) - Z95) < 0.001 and abs(z_quantile(0.995) - Z99) < 0.001 and abs(z_quantile(0.95) - Z90) < 0.001, "z* values")

# ---------------------------------------------------------------- Lesson 1
t = text_of(L[0])
rice = [12, 15, 9, 14, 10]
m = statistics.mean(rice); ss = sum((x - m) ** 2 for x in rice); s = statistics.stdev(rice); sp = statistics.pstdev(rice)
chk((m, ss, statistics.variance(rice)) == (12, 26, 6.5), "rice stats")
A(*rice, 1200, 60, 12, 5, 0, 3, 2, 26, 4, 6.5, r(s, 2), r(sp, 2)); has(t, "60/5 = 12", "26/4 = 6.5", "≈ " + r(s, 2) + " kg", "about " + r(sp, 2) + " kg")
rice6 = rice + [41]; m6 = F(sum(rice6), 6); med6 = statistics.median(rice6)
A(41, 101, 6, r(m6, 2), med6, 13, 14); has(t, "101/6 ≈ " + r(m6, 2), "= " + str(int(med6)) + " kg"); chk(med6 == 13, "median 13")
A(7, 8, 60, 40, 200, 120, 80, 180, 0.6, 0.4, 108, 48, 156)
chk(F(6, 10) * 180 + F(4, 10) * 120 == 156 and 200 * F(6, 10) == 120, "stratified water"); has(t, "= 108 + 48 = 156 L")
sd3 = statistics.stdev([4, 6, 8]); chk(sd3 == 2, "s of 4,6,8")
C.answers(C.q(1, 0), "2", ["About " + r(statistics.pstdev([4, 6, 8]), 2), "4", "8"]); A(r(statistics.pstdev([4, 6, 8]), 2), 6, 8, 4)
A(95); trips = [3, 4, 5, 6, 52]
chk(statistics.median(trips) == 5 and statistics.mean(trips) == 14 and (3 + 52) / 2 == 27.5 and 52 - 3 == 49, "trip stats")
C.answers(C.q(1, 2), "The median, 5 minutes", ["The mean, 14 minutes", "The midrange, 27.5 minutes", "The range, 49 minutes"])
A(*trips, 14, 27.5, 49, 70, 50)
conv = F(3, 10) * 180 + F(7, 10) * 120; A(0.3, 0.7, 150, 138, 300, 30)
C.answers(C.deeper(1), "156 L", ["150 L", str(conv) + " L", "300 L"]); chk(conv == 138, "convenience weights")
A(10, 9)

# ---------------------------------------------------------------- Lesson 2
t = text_of(L[1])
A(25, 800, 160, 100, 80, 400, 240, 0.6, 0.4, 0.0006)
chk(800 / math.sqrt(25) == 160 and 800 / math.sqrt(100) == 80, "bill SE"); has(t, "800/5 = ₱160", "800/10 = ₱80")
se_p = math.sqrt(0.6 * 0.4 / 400); A(r(se_p, 4), r(se_p * 100, 1)); has(t, "√0.0006 ≈ " + r(se_p, 4), "about " + r(se_p * 100, 1) + " percentage points")
die = [1, 2, 3, 4, 5, 6]; sd1 = statistics.pstdev(die); A(3.5, r(sd1, 2), r(sd1 / 2, 2), 4, 30)
has(t, "SD ≈ " + r(sd1, 2), "≈ " + r(sd1 / 2, 2))
rnd = random.Random(11); avgs = [statistics.mean(rnd.choice(die) for _ in range(4)) for _ in range(40000)]
chk(abs(statistics.pstdev(avgs) - sd1 / 2) < 0.02, "simulated SD of 4-dice averages")
se_acc = math.sqrt(0.85 * 0.15 / 400); A(0.85, 0.15, 0.86, r(se_acc, 4), r(se_acc * 100, 1)); has(t, "≈ " + r(se_acc, 4), "about " + r(se_acc * 100, 1) + " percentage points")
A(36, 12, 2, 0.33, 6)
C.answers(C.q(2, 0), "2 g", ["About " + r(12 / 36, 2) + " g", "12 g", "6 g"])
C.answers(C.q(2, 1), "4", ["2", "About " + r(math.sqrt(2), 2), "8"]); A(r(math.sqrt(2), 2), r(math.sqrt(8), 2), 2.83)
C.answers(C.q(2, 2), r(math.sqrt(0.25 / 100), 2), [str(0.25 / 100), str(0.5 / 100), "0.25"]); A(0.05, 0.0025, 0.005, 0.25, 0.5)
seA, seB = math.sqrt(0.24 / 25), math.sqrt(0.24 / 100); A(r(seA, 3), r(seB, 3), 0.24)
has(text_of(L[1]["written"]), "≈ " + r(seA, 3), "≈ " + r(seB, 3))
C.answers(C.deeper(2), "3 times", ["9 times", "8 times", "About " + r(math.sqrt(3), 2) + " times"]); A(900, r(math.sqrt(3), 2), 1.73)
chk(math.sqrt(900 / 100) == 3, "SE ratio")
A(1.71, 0.85)

# ---------------------------------------------------------------- Lesson 3
t = text_of(L[2])
A(300, 40, 380, 2.5, 5, 260, 340, 220, 180, 420, 68, 95, 99.7, 3)
chk((380 - 300) / 40 == 2, "z 380"); A(pct(1 - Phi(2), 2)); has(t, "about " + pct(1 - Phi(2), 2) + "%")
for z, v in [(1, "0.8413"), (1.645, "0.95"), (1.96, "0.975"), (2, "0.9772"), (2.576, "0.995")]:
    chk(abs(Phi(z) - float(v)) < 0.00006, f"table Phi({z})"); A(z, v)
tab = r(0.8413 - float(r(1 - Phi(1), 4)), 4)  # arithmetic on the rounded table values
A(r(1 - Phi(1), 4), tab); has(t, "0.8413 − " + r(1 - Phi(1), 4) + " = " + tab); chk(abs(float(tab) - (Phi(1) - Phi(-1))) < 0.0002, "table value near exact 68.27%")
chk(abs((0.8413 - 0.1587) - 0.6826) < 1e-12, "table subtraction")
A(85, 75, 90, 80, 10, 1); chk((85 - 75) / 5 == 2 and (90 - 80) / 10 == 1, "Ana z")
A(12, 18, 6, r((1 - (Phi(3) - Phi(-3))) * 100, 1)); has(t, "about " + r((1 - (Phi(3) - Phi(-3))) * 100, 1) + "%")
chk(12 + 3 * 2 == 18 and 12 - 3 * 2 == 6, "meter limits")
A(250, 1.25, 50, 0.80); chk((250 - 300) / 40 == -1.25 and 40 / -50 == -0.8, "z 250")
C.answers(C.q(3, 0), "z = −1.25", ["z = +1.25", "z = −50", "z = −0.80"])
C.answers(C.q(3, 1), "About 95%", ["About 68%", "About 99.7%", "About 47.5%"]); A(47.5)
chk(300 - 2 * 40 == 220 and 300 + 2 * 40 == 380 and 300 + 3 * 40 == 420, "rule ranges")
A(70, 60, 82, 8, 1.5); chk((70 - 60) / 5 == 2 and (82 - 70) / 8 == 1.5, "Ben z")
A(28, 20); chk((28 - 20) / 4 == 2, "written z")
zs = {17: 2.5, 19: 3.5, 5: -3.5, 15: 1.5}
for x, z in zs.items():
    chk((x - 12) / 2 == z, f"meter z {x}")
C.answers(C.deeper(3), "19 and 5", ["Only 19", "19, 17 and 5", "None of them"]); A(17, 19, 15, 3.5)
chk([x for x in zs if abs(zs[x]) > 3] == [19, 5], "flagged readings")
A(14, 21, 0.25, 16, 24, 28); chk((14 - 20) / 4 == -1.5 and (21 - 20) / 4 == 0.25, "hands-on z")
A(r(Phi(3), 5), 0.05); chk(abs(2 * (1 - Phi(1.96)) - 0.05) < 0.0001, "two tails 0.05")

# ---------------------------------------------------------------- Lesson 4
t = text_of(L[3])
me = Z95 * se_p; lo, hi = 0.6 - me, 0.6 + me
A(r(me, 3), r(lo, 3), r(hi, 3), 1.96, 2.576); has(t, "1.96 × 0.0245 ≈ " + r(me, 3), r(lo, 3) + " to " + r(hi, 3))
A(55, 65); chk(55 <= lo * 100 <= 56 and 64 <= hi * 100 <= 65, "about 55% to 65%")
for n in (100, 400, 1600):
    mm = Z95 * math.sqrt(0.24 / n); A(n, r(mm, 3), r(math.sqrt(0.24 / n), 3), r(0.6 - mm, 3), r(0.6 + mm, 3)); has(t, r(mm, 3))
A(r(Z99 / Z95, 2)); has(t, "about " + r(Z99 / Z95, 2) + " times wider")
tstar = t_quantile(0.975, 24); chk(r(tstar, 3) == "2.064", f"t* df 24 = {tstar}"); A(24, 2.064, 25, 310, 40, 8)
mt = 2.064 * 8; A(r(mt, 1), r(310 - mt, 1), r(310 + mt, 1)); has(t, "≈ " + r(mt, 1), r(310 - mt, 1) + " g to " + r(310 + mt, 1) + " g")
ma = Z95 * se_acc; A(r(ma, 3), r(0.85 - ma, 3), r(0.85 + ma, 3)); has(t, "0.85 ± " + r(ma, 3), r(0.85 - ma, 3) + " to " + r(0.85 + ma, 3))
# simulate coverage of the 95% interval for p = 0.6, n = 400
rnd = random.Random(5); hit = 0
for _ in range(20000):
    k = sum(rnd.random() < 0.6 for _ in range(400)); ph = k / 400; e = Z95 * math.sqrt(ph * (1 - ph) / 400)
    hit += (ph - e <= 0.6 <= ph + e)
chk(abs(hit / 20000 - 0.95) < 0.01, f"simulated coverage {hit / 20000}")
se3 = math.sqrt(0.21 / 100); A(0.3, 0.7, 100, r(se3, 4), r(Z95 * se3, 3), r(se3, 3), r(Z90 * se3, 3), r(Z95 * 0.0021, 3), 0.0021, 0.0458)
C.answers(C.q(4, 0), "About " + r(Z95 * se3, 3), ["About " + r(se3, 3), "About " + r(Z90 * se3, 3), "About " + r(Z95 * 0.0021, 3)])
has(text_of(C.q(4, 0)), "≈ " + r(se3, 4))
A(0.55, 0.65)
C.answers(C.q(4, 2), "About " + r(0.05 * Z99 / Z95, 3), ["About " + r(0.05 * Z95 / Z99, 3), "0.05", "About " + r(0.05 * 99 / 95, 3)])
A(r(0.05 * Z99 / Z95, 3), r(0.05 * Z95 / Z99, 3), r(0.05 * 99 / 95, 3), 99, 0.05)
A(4.8, 55.2, 64.8); chk(r(me * 100, 1) == "4.8" and r(lo * 100, 1) == "55.2" and r(hi * 100, 1) == "64.8", "written 4.8 points")
n3 = (Z95 / 0.03) ** 2 * 0.25; A(0.03, 0.5, r(n3, 1), math.ceil(n3)); has(t, "≈ " + "{:,}".format(float(r(n3, 1))), "{:,}".format(math.ceil(n3)))
n5 = (Z95 / 0.05) ** 2 * 0.25; chk(math.ceil(n5) == 385, "n for 5 points")
C.answers(C.deeper(4), str(math.ceil(n5)), [str(math.floor(n5)), "{:,}".format(math.ceil((Z95 / 0.05) ** 2)), str(int(1 / 0.05))])
A(385, 384, 1537, 20, r(n5, 2), 0.25); has(text_of(C.deeper(4)), "= " + r(n5, 2))

# ---------------------------------------------------------------- Lesson 5
t = text_of(L[4])
A(10, 36, 11.5, 3, 0.5, 6); zw = (11.5 - 10) / (3 / 6); chk(zw == 3, "wait z")
pw = 2 * (1 - Phi(3)); A(r(pw, 4), 0.05); has(t, "≈ " + r(pw, 4))
A(80, 100, 72, 0.8, 0.2, 0.04, 0.72); zs_ = (0.72 - 0.8) / math.sqrt(0.8 * 0.2 / 100); chk(abs(zs_ + 2) < 1e-9, "seed z")
A(r(Phi(-2), 4)); has(t, "Φ(−2) ≈ " + r(Phi(-2), 4))
A(20, 1, r((1 - 0.95 ** 20) * 100, 1), 0.95, 0.0025); has(t, "≈ " + r((1 - 0.95 ** 20) * 100, 1) + "%", "0.05/20 = 0.0025")
A(50, 64, 52, 8, 0.25, 16); chk((52 - 50) / (8 / 8) == 2 and 2 / 8 == 0.25 and 2 / (8 / 64) == 16, "Q1 z")
C.answers(C.q(5, 0), "2", ["0.25", "16", "8"])
A(0.03, 97); C.answers(C.q(5, 2), "About " + pct(1 - 0.95 ** 10) + "%", ["5%", "50%", "About " + pct(0.95 ** 10) + "%"])
A(pct(1 - 0.95 ** 10), pct(0.95 ** 10), r(0.95 ** 10, 3), r(1 - 0.95 ** 10, 3), 50); has(text_of(C.q(5, 2)), "≈ 1 − " + r(0.95 ** 10, 3) + " = " + r(1 - 0.95 ** 10, 3))
A(0.04, 96)
se25 = math.sqrt(0.16 / 25); z25 = (0.72 - 0.8) / se25; A(25, 18, 0.16, 0.08, r(1 - Phi(1), 4))
chk(abs(se25 - 0.08) < 1e-12 and abs(z25 + 1) < 1e-9 and 18 / 25 == 0.72, "25-seed test")
has(t, "≈ " + r(1 - Phi(1), 4))
C.answers(C.deeper(5), "z = −1; not significant", ["z = −2; significant at α = 0.05", "z = −4; very strong evidence", "z = −0.08; no evidence at all"])
chk(abs((0.72 - 0.8) / math.sqrt(0.16 / 400) + 4) < 1e-9, "z −4 distractor"); A(400, 0.02, 0.08, 0.80)
sd50 = math.sqrt(50 * 0.25); A(50, 25, 12.5, r(sd50, 2), 1.96, 18, 32)
has(t, "√12.5 ≈ " + r(sd50, 2))
chk(abs(32 - 25) / sd50 > 1.96 and abs(31 - 25) / sd50 < 1.96 and abs(18 - 25) / sd50 > 1.96 and abs(19 - 25) / sd50 < 1.96, "coin cutoffs 18/32")
A(1.645)

# ---------------------------------------------------------------- Lesson 6
t = text_of(L[5])
x = [1, 2, 3, 4, 5]; y = [60, 65, 72, 74, 79]
xb, yb = statistics.mean(x), statistics.mean(y); dx = [a - xb for a in x]; dy = [b - yb for b in y]
sxy = sum(a * b for a, b in zip(dx, dy)); sxx = sum(a * a for a in dx); syy = sum(b * b for b in dy)
b_ = F(sxy, sxx); a_ = yb - b_ * xb; rr = sxy / math.sqrt(sxx * syy)
chk((xb, yb, sxy, sxx, syy) == (3, 70, 47, 10, 226), "regression sums"); chk((b_, a_) == (F(47, 10), F(559, 10)), "a and b")
slope, icpt = statistics.linear_regression(x, y); chk(abs(slope - 4.7) < 1e-9 and abs(icpt - 55.9) < 1e-9, "statistics.linear_regression agrees")
chk(abs(statistics.correlation(x, y) - rr) < 1e-12, "statistics.correlation agrees")
A(*x, *y, 3, 70, 20, 5, 0, 4, 18, 47, 10, 226, 4.7, 14.1, 55.9, r(rr, 3), r(rr ** 2, 3), r(rr ** 2 * 100, 1), 72, 2, 1, 2.0, 2260)
chk(F(47 ** 2, 2260) == F(2209, 2260) and r(rr ** 2, 3) == "0.977", "R squared from exact sums")
has(t, "47/10 = 4.7", "70 − 14.1 = 55.9", "≈ " + r(rr, 3), "≈ " + r(rr ** 2, 3), r(rr ** 2 * 100, 1) + "%", "72 − 70 = 2")
res = [yy - float(a_ + b_ * xx) for xx, yy in zip(x, y)]; chk(abs(sum(res)) < 1e-9, "residuals sum to 0")
p6, p10 = a_ + b_ * 6, a_ + b_ * 10; A(6, float(p6), 10, float(p10), 100); has(t, "= " + str(float(p6)), str(float(p10)) + " on a 100-point")
x3, y3 = [1, 2, 3], [3, 5, 10]; s3, i3 = statistics.linear_regression(x3, y3); chk(abs(s3 - 3.5) < 1e-12 and abs(i3 + 1) < 1e-12, "Q1 line")
A(*x3, *y3, 2, 6, 7, 3.5, r(2 / 7, 2), 1, 4); C.answers(C.q(6, 0), "3.5", ["7", "About " + r(2 / 7, 2), "−1"])
A(0.9, 90); C.answers(C.q(6, 2), r(74 - float(a_ + b_ * 4), 1).replace("-", "−"), [r(float(a_ + b_ * 4) - 74, 1), r(float(a_ + b_ * 4), 1), r(float(b_ * 4), 1)])
A(74, 74.7, 0.7, 18.8); has(text_of(C.q(6, 2)), "55.9 + 18.8 = 74.7")
C.answers(C.deeper(6), "81%", ["90%", "19%", "9%"]); A(81, 0.81, 19, 0.09, 0.9)
A(10)

# ---------------------------------------------------------------- Capstone, unit test
A(30, 2, 5, 14, 20, 4)
U = C.src["unit"]["qs"]
u1 = [2, 4, 6, 8]; C.answers(U[0], "About " + r(statistics.stdev(u1), 2), ["About " + r(statistics.pstdev(u1), 2), "About " + r(statistics.variance(u1), 2), "20"])
A(*u1, 5, 9, 1, 20, r(statistics.variance(u1), 2), r(statistics.stdev(u1), 2), r(statistics.pstdev(u1), 2), 3)
C.answers(U[2], "2", ["0.4", "10", "5"]); A(25, 10, 0.4)
C.answers(U[3], "−2.5", ["2.5", "−20", "−0.4"]); A(170, 8, 150, 2.5, 20, 0.4)
chk((150 - 170) / 8 == -2.5 and 8 / -20 == -0.4, "U4")
mu5 = Z95 * 0.05; C.answers(U[4], r(0.5 - mu5, 3) + " to " + r(0.5 + mu5, 3),
    ["0.450 to 0.550", r(0.5 - Z90 * 0.05, 3) + " to " + r(0.5 + Z90 * 0.05, 3), r(0.5 - Z95 * 0.0025, 3) + " to " + r(0.5 + Z95 * 0.0025, 3)])
A(0.5, 100, 0.25, 0.05, r(mu5, 3), 0.402, 0.598, 0.45, 0.55, 0.418, 0.582, 0.495, 0.505, 0.0025, 1.645, 99)
z7 = (103 - 100) / (14 / 7); chk(z7 == 1.5 and abs(z7) < 1.96 and r(3 / 14, 2) == "0.21", "U7")
C.answers(U[6], "z = 1.5; do not reject H₀", ["z = 1.5; reject H₀ at 0.05", "z = 3; reject H₀ at 0.05", "z = " + r(3 / 14, 2) + "; do not reject H₀"])
A(100, 49, 103, 14, 7, 1.5, 3, 0.21, 1.96, 0.05, 0.01, 2)
C.answers(U[8], "35", ["15", "23", "115"]); A(20, 3, 5, 35, 15, 23, 115)
chk(20 + 3 * 5 == 35 and (20 + 3) * 5 == 115, "U9")
chk(C.src["unit"]["lessons"] == [1, 1, 2, 3, 4, 4, 5, 5, 6, 6], "unit lesson map")

# ---------------------------------------------------------------- Sim
SIM = C.src["sim"]["steps"]; ts = text_of(C.src["sim"])
A(300, 7, 8, 85, 45, 15, 55)
raw = 0.85 * 0.70 + 0.15 * 0.30; wtd = 0.45 * 0.70 + 0.55 * 0.30
A(0.70, 0.30, 0.45, 0.55, r(raw, 2), r(wtd, 2), 0.315, 0.165, 70, 30, 64, 0.85, 0.15, 0.5, 0.50)
chk(r(raw, 2) == "0.64" and r(wtd, 2) == "0.48", "weights"); has(ts, "= 0.315 + 0.165 = 0.48")
C.answers(SIM[1], "0.48", ["0.64", "0.50"])
sev = math.sqrt(0.48 * 0.52 / 300); mev = Z95 * sev
A(0.48, 0.52, r(sev, 4), r(mev, 3), r(mev * 100, 1), r(sev * 100, 1), 1.96, 1)
has(ts, "≈ " + r(sev, 4), "≈ " + r(mev, 3), "±" + r(mev * 100, 1) + " points")
C.answers(SIM[2], "About ±" + r(mev * 100, 1) + " points", ["About ±" + r(sev * 100, 1) + " points", "±1 point, as reported"])
n1 = (Z95 / 0.01) ** 2 * 0.48 * 0.52; A(9600); chk(round(n1, -2) == 9600, f"n for 1 point {n1}")
A(r(0.48 - mev, 2), r(0.48 + mev, 2), 42, 54, 0.50); chk((r(0.48 - mev, 2), r(0.48 + mev, 2)) == ("0.42", "0.54"), "sim interval")
fares = [40, 45, 50, 50, 55, 60, 60, 65, 75]; bad, good = fares + [900], fares + [90]
chk(statistics.mean(bad) == 140 and statistics.median(bad) == 57.5 and statistics.mean(good) == 59 and statistics.median(good) == 57.5, "fares")
A(*fares, 900, 90, 140, 57.5, 59, 10)
chk(max(x for x in fares) <= 75 and min(fares) >= 40, "40 to 75")
A(20, 0.05, 1, 14, 0.031, 3, 0.12, 9, 0.19, 17, 0.27, 0.0025); chk(20 * 0.05 == 1 and 0.05 / 20 == 0.0025, "multiple tests")
xs, ys = [0, 1, 2, 3, 4], [121, 134, 152, 163, 180]; sl, ic = statistics.linear_regression(xs, ys)
chk(abs(sl - 14.7) < 1e-9 and abs(ic - 120.6) < 1e-9, "ridership line"); A(*xs, *ys, 120.6, 14.7, r(ic + sl * 20, 1), 20)
rr7 = statistics.correlation(xs, ys); A(r(rr7, 3)); has(ts, "r ≈ " + r(rr7, 3), str(r(ic + sl * 20, 1)))
stops, popn, sales = [2, 3, 5, 6, 8], [1.2, 1.8, 3.1, 3.5, 4.8], [900, 1100, 1500, 1600, 2000]
rs, rp = statistics.correlation(stops, sales), statistics.correlation(popn, sales)
A(*stops, *popn, *sales, r(rs, 3), r(rp, 4)); has(ts, "r ≈ " + r(rs, 3), "r ≈ " + r(rp, 4))
chk(rp > rs, "population tracks sales at least as closely as stops do")
for k in (1, 2, 3, 4, 5, 6, 7, 8):
    A(k)

# ---------------------------------------------------------------- demo matches Lesson 4
demo = open(os.path.join(os.path.dirname(C.src_path), "..", "demos", "cb-stats-moe.js")).read()
chk("P = 0.6, Z = 1.96, ns = [100, 400, 1600]" in demo, "demo constants match the lesson")
C.report()
