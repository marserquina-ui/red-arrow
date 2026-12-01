#!/usr/bin/env python3
"""Recompute every number in Probability for AI (cb-prob) and check the course against it.

Run from the repo root:  python3 scripts/new-courses/bridge/checks/check_cb_prob.py
It (1) recomputes each worked example with exact fractions and real code (a naive Bayes
classifier, binomial PMFs with math.comb, a seeded Monte Carlo cross-check, a real float
underflow), (2) checks that every right answer and numeric wrong answer is exactly the value
it claims to be, (3) checks the key numbers appear in the right lesson, and (4) writes
cb-prob.numbers.json: every number the course may contain. qc.js rejects any number in the
course that isn't on that list, so an unchecked number can't slip in.
"""
import hashlib, json, math, os, random, subprocess, sys
from fractions import Fraction as F
from decimal import Decimal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
SRC = os.path.join(ROOT, "scripts", "new-courses", "bridge", "cb-prob.js")
fails = []
OK = set()  # allowed numbers (canonical strings)


def canon(s):
    return format(Decimal(str(s).replace(",", "")).normalize(), "f")


def allow(*xs):
    for x in xs:
        OK.add(canon(x))


def check(cond, msg):
    if not cond:
        fails.append(msg)


def close(a, b, tol=1e-9):
    return abs(float(a) - float(b)) <= tol


def r(x, d):
    """Round half away from zero to d places, as a string (what a student's calculator shows)."""
    q = Decimal(1).scaleb(-d)
    return str(Decimal(str(float(x))).quantize(q, rounding="ROUND_HALF_UP"))


def pct(x, d=1):
    return r(F(x) * 100, d)


src = json.loads(subprocess.check_output(["node", "-e", "process.stdout.write(JSON.stringify(require(process.argv[1])))", SRC]))
L = src["lessons"]


def q(lesson, k):
    return L[lesson - 1]["qs"][k]


def answers(qq, right, wrong):
    check(qq["right"] == right, f"right answer {qq['right']!r} should be {right!r} ({qq['q'][:50]})")
    if wrong is not None:
        check(qq["wrong"] == wrong, f"wrong answers {qq['wrong']!r} should be {wrong!r} ({qq['q'][:50]})")


def text_of(o):
    if isinstance(o, str):
        return o
    if isinstance(o, list):
        return " ".join(text_of(x) for x in o)
    if isinstance(o, dict):
        return " ".join(text_of(v) for k, v in o.items() if k not in ("read",))
    return str(o)


def has(blob, *subs):
    for s in subs:
        check(s in blob, f"expected {s!r} in the text")


# ---------------------------------------------------------------- Lesson 1
t1 = text_of(L[0])
allow(42, 120, 200, 90, 70, 30, 20, 0.1, 0.9, 0.3, 0.2, 0.5, 0.7, 0.6, 0.05, 0.95, 3, 1.2, 160, 0.8, 25, 15, 50)
rain = F(42, 120); check(rain == F(35, 100), "42/120"); allow(0.35)
none3 = F(9, 10) ** 3; allow(float(none3), float(1 - none3)); check(none3 == F(729, 1000), "0.9^3")
has(t1, "0.729", "0.271", "0.35")
either = F(90 + 70 - 30, 200); allow(130, float(either)); check(either == F(65, 100), "clubs")
prod = F(90, 200) * F(70, 200); allow(0.45, float(prod), 0.15); check(prod == F(1575, 10000), "0.1575")
check(F(30, 200) != prod, "clubs should not be exactly independent")
has(t1, "0.65", "0.1575", "0.45")
answers(q(1, 0), r(1 - F(8, 10) ** 2, 2), [r(F(4, 10), 2), r(F(2, 10) ** 2, 2), r(F(8, 10) ** 2, 2)])
answers(q(1, 1), str(float(F(30 + 25 - 15, 50))), [str(float(F(55, 50))), str(float(F(15, 50))), str(float(F(30, 50)))])
allow(40, 55, 0.36, 0.40, 0.04, 0.64, 1.1)
check(abs(0.6 + 0.3 + 0.3 - 1.2) < 1e-12, "mango sum")
allow(0.06, 0.44); check(F(3, 10) + F(2, 10) - F(3, 10) * F(2, 10) == F(44, 100), "written 0.44")
s3 = F(95, 100) ** 3; allow(float(s3), float(1 - s3), 0.000125)
answers(L[0]["deeper"]["q"], str(float(1 - s3)), ["0.15", str(float(F(5, 100) ** 3)), str(float(s3))])
allow(0.75)

# ---------------------------------------------------------------- Lesson 2
t2 = text_of(L[1])
tab = {("rain", "late"): 24, ("rain", "ok"): 36, ("dry", "late"): 14, ("dry", "ok"): 126}
allow(*tab.values(), 60, 140, 38, 162, 200)
late = F(38, 200); lr = F(24, 60); ld = F(14, 140); rl = F(24, 38)
check(late == F(19, 100) and lr == F(4, 10) and ld == F(1, 10), "table probabilities")
allow(0.19, 0.4, 0.1, 0.12, 0.07, r(rl, 3))
has(t2, "38/200 = 0.19", "24/60 = 0.4", "14/140 = 0.1", "24/38 ≈ " + r(rl, 3))
check(F(3, 10) * F(4, 10) == F(24, 200), "tree path"); check(F(3, 10) * F(4, 10) + F(7, 10) * F(1, 10) == late, "total probability")
answers(q(2, 0), "14/140 = " + r(ld, 2), ["14/200 = " + r(F(14, 200), 2), "14/38, about " + r(F(14, 38), 2), "126/140 = " + r(F(126, 140), 2)])
allow(r(ld, 2), r(F(14, 200), 2), r(F(14, 38), 2), r(F(126, 140), 2))
seed = F(6, 10) * F(5, 100) + F(4, 10) * F(10, 100); allow(0.03, 0.04, 0.10, 0.075, 0.15, 10, 5, 0.6, 0.4)
answers(q(2, 1), str(float(seed)), [str(float((F(5, 100) + F(10, 100)) / 2)), "0.15", "0.04"])
# conditional independence: Ana and Ben
both_r, both_d = F(4, 10) ** 2, F(1, 10) ** 2
both = F(3, 10) * both_r + F(7, 10) * both_d; ana = F(19, 100)
allow(float(both_r), float(both_d), float(both), float(ana * ana), float(F(3, 10) * both_r), float(F(7, 10) * both_d))
has(t2, "0.16", "0.01", "0.055", "0.0361")
post = F(3, 10) * both_r / both; check(r(post, 2) == "0.87", "P(rain|both late)")
answers(L[1]["deeper"]["q"], "About " + r(post, 2), ["0.30", "About " + r(rl, 2), r(both_r, 2)])
allow(r(post, 2), r(rl, 2), 0.30, 0.048)

# ---------------------------------------------------------------- Lesson 3
t3 = text_of(L[2])


def tree(n, prev, se, sp):
    ill = n * prev; tp = ill * se; fp = (n - ill) * (1 - sp)
    return ill, tp, ill - tp, n - ill, fp, (n - ill) - fp


SE, SP = F(9, 10), F(95, 100)
ill, tp, fn, ok, fp, tn = tree(10000, F(2, 100), SE, SP)
check((ill, tp, fp, tn, fn) == (200, 180, 490, 9310, 20), "2% tree")
ppv = tp / (tp + fp); allow(10000, 2, 90, 95, 5, 200, 180, 9800, 490, 670, pct(ppv), 9310, 9330, 20)
has(t3, "180/670 ≈ " + pct(ppv) + "%", "9,800", "490", "670")
i2, t2p, _, o2, f2, _ = tree(10000, F(20, 100), SE, SP); ppv2 = t2p / (t2p + f2)
allow(i2, t2p, o2, f2, t2p + f2, pct(ppv2), 20); has(t3, "1,800/2,200 ≈ " + pct(ppv2) + "%", "2,000", "8,000")
LR = SE / (1 - SP); check(LR == 18, "LR 18"); allow(18, 0.9, 0.05)
p2 = F(180 * 18, 180 * 18 + 490); allow(3240, 3730, pct(p2)); has(t3, "3,240/3,730 ≈ " + pct(p2) + "%")
# Bayes theorem directly must agree with the tree
direct = SE * F(2, 100) / (SE * F(2, 100) + (1 - SP) * F(98, 100)); check(direct == ppv, "Bayes formula vs tree")
# second positive via Bayes on the updated prior
post2 = SE * ppv / (SE * ppv + (1 - SP) * (1 - ppv)); check(post2 == p2, "odds update vs Bayes")
_, a, _, _, b, _ = tree(1000, F(10, 100), SE, SP); q10 = a / (a + b); allow(1000, 100, a, b, a + b, 900, 45, 135)
answers(q(3, 0), "About " + pct(q10) + "%", ["About 90.0%", "About 95.0%", "About " + pct(F(a, 1000)) + "%"])
allow(pct(q10), "90.0", "95.0", pct(F(a, 1000)))
lr2 = F(8, 10) / F(1, 10); po = lr2 * F(1, 9); p47 = po / (1 + po); allow(8, 9, 17, 80, 0.8, pct(p47), pct(F(8, 9)), pct(F(9, 17)))
answers(q(3, 2), "About " + pct(p47) + "%", ["80%", "About " + pct(F(8, 9)) + "%", "About " + pct(F(9, 17)) + "%"])
check(pct(ppv2) == "81.8", "outbreak PPV")
npv = F(9310, 9330); allow(pct(npv), pct(F(20, 9330), 2)); has(t3, "9,310/9,330 ≈ " + pct(npv) + "%")
answers(L[2]["deeper"]["q"], "20 in 9,330", ["20 in 200", "200 in 10,000", "490 in 9,800"])
i5, t5, _, o5, f5, _ = tree(10000, F(5, 100), SE, SP); allow(i5, o5, t5, f5, t5 + f5, pct(t5 / (t5 + f5)))
check((i5, t5, f5) == (500, 450, 475), "5% tree")
has(text_of(L[2]["deeper"]["hands"]), "450/925 ≈ " + pct(t5 / (t5 + f5)) + "%")
# Monte Carlo cross-check of the 2% PPV (seeded)
rnd = random.Random(7); pos = tru = 0
for _ in range(200000):
    sick = rnd.random() < 0.02
    plus = rnd.random() < (0.9 if sick else 0.05)
    if plus:
        pos += 1; tru += sick
check(abs(tru / pos - float(ppv)) < 0.01, f"Monte Carlo PPV {tru / pos:.4f} vs {float(ppv):.4f}")

# ---------------------------------------------------------------- Lesson 4
t4 = text_of(L[3])
pmf = {10: F(2, 10), 20: F(5, 10), 30: F(3, 10)}
EX = sum(x * p for x, p in pmf.items()); EX2 = sum(x * x * p for x, p in pmf.items()); V = EX2 - EX ** 2
check((EX, EX2, V) == (21, 490, 49), "demand moments"); allow(21, 490, 49, 7, 100, 400, 900, 270, 441, 2, 10, 9)
has(t4, "= 2 + 10 + 9 = 21", "490 − 441 = 49", "SD = 7")


def profit(stock, price=F(5), cost=F(3)):
    es = sum(min(x, stock) * p for x, p in pmf.items())
    return es, es * price, stock * cost, es * price - stock * cost


res = {s: profit(s) for s in (10, 20, 30)}
check([res[s][3] for s in (10, 20, 30)] == [20, 30, 15], "stock profits")
check(max(res, key=lambda s: res[s][3]) == 20, "best stock")
allow(18, 0.8, 90, 60, 105, 50, 15, 3)
has(t4, "₱50 − ₱30 = ₱20", "₱90 − ₱60 = ₱30", "₱105 − ₱90 = ₱15")
allow(35); check(5 * EX == 105 and 5 * 7 == 35, "linearity")
Y = {0: F(1, 10), 1: F(3, 10), 2: F(4, 10), 3: F(2, 10)}
EY = sum(y * p for y, p in Y.items()); EY2 = sum(y * y * p for y, p in Y.items()); VY = EY2 - EY ** 2
check((EY, EY2, VY) == (F(17, 10), F(37, 10), F(81, 100)), "Y moments")
SDY = F(9, 10); check(SDY ** 2 == VY, "SD 0.9"); allow(1.7, 3.7, 2.89, 0.81, 0.9, 1.5, 6, 0.3, 0.8, 0.6, 1.92)
answers(q(4, 0), "1.7", ["1.5", "2", "6"]); check(F(0 + 1 + 2 + 3, 4) == F(3, 2), "plain mean 1.5")
answers(q(4, 1), "0.9", ["0.81", "3.7", "About " + r(math.sqrt(3.7), 2)])
answers(q(4, 2), "₱" + r(15 * SDY, 2), ["₱" + r(SDY, 2), "₱" + r(225 * VY, 2), "₱" + r(15 * VY, 2)])
allow(r(15 * SDY, 2), r(SDY, 2), r(225 * VY, 2), r(15 * VY, 2), 225)
# newsvendor
cdf = {10: F(2, 10), 20: F(7, 10), 30: F(1)}
ratio = (F(5) - 3) / 5; check(min(q_ for q_ in cdf if cdf[q_] >= ratio) == 20, "critical ratio 0.4"); allow(0.4)
ratio2 = (F(5) - F(9, 2)) / 5; check(ratio2 == F(1, 10), "ratio 0.1"); allow(4.50, 0.1)
best = min(q_ for q_ in cdf if cdf[q_] >= ratio2); check(best == 10, "best stock at 4.50")
pr = {s: profit(s, cost=F(9, 2))[3] for s in (10, 20, 30)}
check(pr == {10: 5, 20: 0, 30: -30}, f"profits at 4.50: {pr}"); check(max(pr, key=pr.get) == best, "ratio agrees with brute force")
answers(L[3]["deeper"]["q"], "10", ["20", "21", "30"])
W = {5: F(5, 10), 10: F(3, 10), 20: F(2, 10)}
EW = sum(w * p for w, p in W.items()); EW2 = sum(w * w * p for w, p in W.items()); VW = EW2 - EW ** 2
check((EW, EW2, VW) == (F(19, 2), F(245, 2), F(129, 4)), "wait moments")
allow(9.5, 122.5, 90.25, 32.25, r(math.sqrt(32.25), 2))
has(text_of(L[3]["deeper"]["hands"]), "9.5", "122.5", "32.25", "SD ≈ " + r(math.sqrt(32.25), 2))

# ---------------------------------------------------------------- Lesson 5
t5x = text_of(L[4])


def binom(n, k, p):
    return math.comb(n, k) * F(p) ** k * (1 - F(p)) ** (n - k)


p10 = F(1, 10)
P = [binom(10, k, p10) for k in range(3)]
check(math.comb(10, 2) == 45, "C(10,2)"); allow(45, 10, 2, 9, 0.01, 8)
for k, want in enumerate(["0.3487", "0.3874", "0.1937"]):
    check(r(P[k], 4) == want, f"P(X={k})"); allow(want)
le2 = sum(P); allow(r(le2, 4), r(1 - le2, 4), pct(1 - le2)); has(t5x, r(le2, 4), r(1 - le2, 4), pct(1 - le2) + "%")
pb = [binom(10, k, F(3, 10)) for k in range(3)]; acc = sum(pb)
allow(r(acc, 4), pct(1 - acc), pct(acc), 0.3)
has(t5x, "1 − " + r(acc, 4) + " ≈ " + pct(1 - acc) + "%", pct(acc) + "%")
check(abs(sum(binom(10, k, p10) for k in range(11)) - 1) == 0, "PMF sums to 1")
allow(1, 0.9, r(math.sqrt(0.9), 3)); has(t5x, "√0.9 ≈ " + r(math.sqrt(0.9), 3))
allow(50, 40, 8, r(math.sqrt(8), 2), 37, 43); has(t5x, "√8 ≈ " + r(math.sqrt(8), 2))
check(abs(37 - 40) < 2 * math.sqrt(8) and abs(43 - 40) < 2 * math.sqrt(8), "37 and 43 within 2 SD")
one = binom(5, 1, F(2, 10)); allow(5, 0.2, 0.4096, 0.08192, 0.32768, 0.8)
answers(q(5, 0), str(float(one)), ["0.2", str(float(F(2, 10) * F(8, 10) ** 4)), str(float(F(8, 10) ** 5))])
allow(100, 90, 3, 9, 0.3, 0.09, 0.25, 20, 15)
answers(q(5, 2), "90 correct, SD 3", ["90 correct, SD 9", "90 correct, SD 0.3", "90 correct, SD 0.09"])
check(100 * 0.9 == 90 and math.isclose(math.sqrt(100 * 0.9 * 0.1), 3), "accuracy SD 3")
answers(L[4]["deeper"]["q"], "About " + pct(acc) + "%", ["About " + pct(1 - acc) + "%", "About " + pct(1 - le2) + "%", "About " + pct(F(7, 10) ** 10) + "%"])
allow(pct(F(7, 10) ** 10), r(F(7, 10) ** 10, 4), r(pb[1], 4), r(pb[2], 4))
has(text_of(L[4]["deeper"]["q"]), " ≈ " + r(pb[0], 4) + " + " + r(pb[1], 4) + " + " + r(pb[2], 4) + " = " + r(acc, 4))
g7 = sum(binom(10, k, F(1, 4)) for k in range(7, 11)); allow(r(g7, 4), pct(g7, 2), 0.25, 0.75, 7, 2.5)
has(t5x, "≈ " + r(g7, 4) + ", about " + pct(g7, 2) + "%")
allow(41, 39, r(math.sqrt(50 * 0.8 * 0.2), 2))
# teacher notes: how often students' hands-on results land in the stated ranges
pairs = sum(binom(10, k, F(3, 4)) for k in range(5, 11)); allow(pct(pairs, 0), 0.75)
has(L[0]["teacher"]["answers"], "5 to 10 pairs with a head happen about " + pct(pairs, 0) + "%")
rounds = sum(binom(50, k, F(1, 4)) for k in range(8, 18))  # 5 rounds x 10 draws; average 1.5..3.5 means a total of 8..17
allow(1.5, 3.5, pct(rounds, 0)); has(L[4]["teacher"]["answers"], "from 1.5 to 3.5 happens about " + pct(rounds, 0) + "%")

# ---------------------------------------------------------------- Lesson 6: a real naive Bayes classifier
t6 = text_of(L[5])
S = {"libre": 8, "claim": 6, "link": 9, "padala": 5, "bukas": 0, "salamat": 2}
N = {"libre": 2, "claim": 1, "link": 3, "padala": 10, "bukas": 12, "salamat": 12}
V = len(S); TS, TN = sum(S.values()), sum(N.values())
check((V, TS, TN) == (6, 30, 40), "vocab and totals"); allow(*S.values(), *N.values(), 6, 30, 40, 36, 46, 10, 0.25, 0.75)
prior_s = F(10, 40)


class NaiveBayes:
    def __init__(self, cs, cn, prior, smooth=1):
        self.cs, self.cn, self.prior, self.a = cs, cn, F(prior), smooth
        self.ts, self.tn = sum(cs.values()), sum(cn.values())

    def ps(self, w):
        return F(self.cs[w] + self.a, self.ts + self.a * len(self.cs))

    def pn(self, w):
        return F(self.cn[w] + self.a, self.tn + self.a * len(self.cn))

    def scores(self, words):
        a, b = self.prior, 1 - self.prior
        for w in words:
            a *= self.ps(w); b *= self.pn(w)
        return a, b

    def p_scam(self, words):
        a, b = self.scores(words)
        return a / (a + b) if a + b else None

    def log_p_scam(self, words):  # the way real filters do it
        la = math.log(self.prior) + sum(math.log(self.ps(w)) for w in words)
        lb = math.log(1 - self.prior) + sum(math.log(self.pn(w)) for w in words)
        m = max(la, lb)
        return math.exp(la - m) / (math.exp(la - m) + math.exp(lb - m))


nb = NaiveBayes(S, N, prior_s)
check(nb.ps("libre") == F(9, 36) and nb.ps("libre") == F(1, 4), "P(libre|scam)")
a, b = nb.scores(["libre", "link"]); pl = nb.p_scam(["libre", "link"])
allow(r(a, 5), r(b, 5), pct(pl), 9, 4); has(t6, "≈ " + r(a, 5), "≈ " + r(b, 5), "≈ " + pct(pl) + "%", "9/36 = 0.25")
check(close(nb.log_p_scam(["libre", "link"]), pl), "log version agrees")
raw = NaiveBayes(S, N, prior_s, smooth=0); check(raw.p_scam(["libre", "claim", "link", "bukas"]) == 0, "unsmoothed zero")
p4 = nb.p_scam(["libre", "claim", "link", "bukas"]); allow(pct(p4)); has(t6, "about " + pct(p4) + "% scam")
allow(0.05, 300, 308); u = 300 * math.log10(0.05); allow(r(-u, 1)); has(t6, "10<sup>−" + r(-u, 1) + "</sup>")
check(0.05 ** 300 == 0.0, "300 words really underflow to 0.0 in a float")
check(math.floor(math.log10(sys.float_info.min)) == -308, "smallest normal float ~1e-308")
answers(q(6, 0), "About " + r(F(7, 36), 3), ["0.2", "About " + r(F(6, 36), 3), "About " + r(F(7, 30), 3)])
allow(7, r(F(7, 36), 3), r(F(6, 36), 3), r(F(7, 30), 3), 0.2)
ps_ = nb.p_scam(["padala", "salamat"]); a, b = nb.scores(["padala", "salamat"])
noprior = NaiveBayes(S, N, F(1, 2)).p_scam(["padala", "salamat"])
answers(q(6, 2), "About " + pct(ps_) + "%", ["About 25.0%", "About " + pct(1 - ps_) + "%", "About " + pct(noprior) + "%"])
allow(pct(ps_), "25.0", pct(1 - ps_), pct(noprior), r(a, 5), r(b, 5), 11, 13, 3)
has(text_of(q(6, 2)), "≈ " + r(a, 5), "≈ " + r(b, 5))
lr_l = nb.ps("libre") / nb.pn("libre"); lr_k = nb.ps("link") / nb.pn("link")
odds = F(1, 3) * lr_l * lr_k; check(odds / (1 + odds) == pl, "log-odds form equals direct")
allow(r(lr_l, 2), r(lr_k, 2), r(odds, 2), r(F(3, 46), 4)); has(t6, "≈ " + r(lr_l, 2), "≈ " + r(lr_k, 2), "≈ " + r(odds, 2))
lrb = nb.ps("bukas") / nb.pn("bukas")
answers(L[5]["deeper"]["q"], "About " + r(lrb, 3), ["About " + r(1 / lrb, 1), "0", "About " + r(F(1, 13), 3)])
allow(r(lrb, 3), r(1 / lrb, 1), r(F(1, 13), 3), r(F(1, 36), 4), r(F(13, 46), 4), 1)
has(text_of(L[5]["deeper"]["q"]), r(F(1, 36), 4), r(F(13, 46), 4))
a, b = nb.scores(["claim", "padala"]); pc = nb.p_scam(["claim", "padala"]); allow(r(a, 5), r(b, 5), pct(pc), 0.5)
has(text_of(L[5]["deeper"]["hands"]), "≈ " + r(a, 5), "≈ " + r(b, 5), pct(pc) + "%")
check(pc > F(1, 2), "claim padala is flagged at 0.5")

# ---------------------------------------------------------------- Capstone and unit test
allow(20, 5, 15, 6, 8, 2, 14, 4)
U = src["unit"]["qs"]
answers(U[0], str(float(F(3, 10) + F(5, 10) - F(15, 100))), ["0.8", "0.15", str(float(F(7, 10) * F(5, 10)))])
answers(U[1], str(float(1 - F(2, 10) ** 3)), [str(float(F(8, 10) ** 3)), str(float(F(2, 10) ** 3)), str(float(1 - F(8, 10) ** 3))])
answers(U[2], r(F(24, 32), 2), [r(F(24, 80), 2), r(F(32, 80), 2), r(F(24, 40), 2)])
answers(U[3], r(F(7, 10) * F(2, 100) + F(3, 10) * F(10, 100), 3), [r((F(2, 100) + F(10, 100)) / 2, 3), r(F(12, 100), 3), r(F(3, 10) * F(10, 100), 3)])
_, tpu, _, _, fpu, _ = tree(10000, F(1, 100), F(95, 100), F(9, 10)); pu = tpu / (tpu + fpu)
answers(U[4], "About " + pct(pu) + "%", ["95%", "90%", "About " + pct(1 - pu) + "%"])
answers(U[5], str(float(F(9, 10) / F(2, 10))), [str(float(F(9, 10) / F(8, 10))), "9", str(float(F(9, 10) * F(2, 10)))])
answers(U[6], str(float(F(5, 10) + 2 * F(3, 10) + 4 * F(2, 10))), ["About " + r(F(7, 3), 2), "1", "7"])
answers(U[7], "15", ["17", "75", "225"])
answers(U[8], str(float(binom(4, 2, F(1, 2)))), ["0.5", str(float(F(1, 2) ** 4)), str(float(F(4, 16)))])
answers(U[9], str(float(F(1, 25))), ["0", str(float(F(1, 20))), str(float(F(1, 5)))])
allow(0.3, 0.5, 0.15, 0.35, 0.7, 0.65, 0.8, 0.992, 0.512, 0.008, 0.488, 80, 32, 40, 24, 0.75, 0.4, 0.6, 70, 0.02, 0.10, 0.044,
      0.06, 0.12, 0.014, 0.03, 1, 95, 9900, tpu, fpu, tpu + fpu, pct(pu), pct(1 - pu), 0.9, 0.8, 4.5, 1.125, 0.18, 0.2,
      2.33, 1.9, 0.6, 17, 75, 225, 25, 0.375, 0.0625, 0.25, 16, 0.04, 0.05, 0.2, 20, 1.2)
check(src["unit"]["lessons"] == [1, 1, 2, 2, 3, 3, 4, 4, 5, 6], "unit lesson map")

# ---------------------------------------------------------------- Sim
SIM = src["sim"]["steps"]; ts = text_of(src["sim"])
allow(170, 500, 25, 475, 60, 40, 0.6, 0.05, 100)
check(F(25, 500) == F(5, 100) and F(60, 100) == F(6, 10), "sim priors")
answers(SIM[1], "0.05", ["0.6", str(float((F(6, 10) + F(5, 100)) / 2))]); allow(0.325)
nb5 = NaiveBayes(S, N, F(5, 100)); p_bukas = nb5.p_scam(["libre", "claim", "link", "bukas"]); allow(pct(p_bukas), 0)
check(NaiveBayes(S, N, F(5, 100), smooth=0).p_scam(["libre", "claim", "link", "bukas"]) == 0, "sim zero count")
has(ts, pct(p_bukas) + "%")
w400 = 400 * math.log10(0.05); allow(400, r(-w400, 1), 0.0); check(0.05 ** 400 == 0.0, "400 words underflow")
check(math.isnan(float("nan")), "nan"); has(ts, "10^−" + r(-w400, 1))
TP, FN, FPs, TN = 20, 5, 45, 430
check(TP + FN + FPs + TN == 500 and TP + FN == 25, "confusion totals")
prec, rec, acc_ = F(TP, TP + FPs), F(TP, TP + FN), F(TP + TN, 500)
allow(TP, FN, FPs, TN, 65, 450, pct(prec), int(rec * 100), int(acc_ * 100))
answers(SIM[4], "20 of 65, about " + pct(prec) + "%", ["20 of 25, which is " + str(int(rec * 100)) + "%", "450 of 500, which is " + str(int(acc_ * 100)) + "%"])
rows = {"0.3": (2, 70), "0.5": (5, 45), "0.8": (9, 15)}
cost = {t: 10 * m + f for t, (m, f) in rows.items()}
check(cost == {"0.3": 90, "0.5": 95, "0.8": 105}, f"costs {cost}"); check(min(cost, key=cost.get) == "0.3", "best threshold")
check(len(set(cost.values())) == 3, "no tie between thresholds")
allow(0.3, 0.5, 0.8, 2, 70, 9, 15, 90, 95, 105, 10)
answers(SIM[5], "0.3, total cost 90", ["0.5, it's the usual default", "0.8, it has the fewest false alarms"])
lr1 = nb5.ps("libre") / nb5.pn("libre"); rep = []
for k in range(1, 5):
    o = F(5, 95) * lr1 ** k; rep.append(pct(o / (1 + o)))
check(rep == [pct(nb5.p_scam(["libre"] * k)) for k in range(1, 5)], "repeat via classifier")
allow(*rep, r(lr1, 2), 4); has(ts, *[x + "%" for x in rep])
check(rep[0] == "16.8" and rep[3] == "91.9", "sim repeat values")
weeks = [(20, 25), (16, 20), (12, 20), (8, 20)]
rc = [int(F(a_, b_) * 100) for a_, b_ in weeks]; check(rc == [80, 80, 60, 40], "weekly recall")
allow(*[x for w in weeks for x in w], *rc, 1, 2, 3, 4)

# ---------------------------------------------------------------- demo matches Lesson 3
demo = open(os.path.join(ROOT, "scripts", "new-courses", "demos", "cb-prob-bayes.js")).read()
check("SE = 0.9, SP = 0.95" in demo and "[1, 2, 5, 20]" in demo, "demo uses the lesson's test and prevalences")
for pv in (1, 2, 5, 20):
    i_, t_, _, o_, f_, _ = tree(10000, F(pv, 100), SE, SP); allow(i_, t_, i_ - t_, o_, f_, o_ - f_, t_ + f_, pct(t_ / (t_ + f_)))

# ---------------------------------------------------------------- report
digest = hashlib.sha256(open(SRC, "rb").read()).hexdigest()
out = os.path.join(HERE, "cb-prob.numbers.json")
json.dump({"course": "cb-prob", "source_sha256": digest, "numbers": sorted(OK, key=lambda s: Decimal(s))}, open(out, "w"), indent=0)
if fails:
    print("FAIL cb-prob: %d problem(s)" % len(fails))
    for f in fails:
        print(" - " + f)
    sys.exit(1)
print("OK cb-prob: every checked number matches (%d allowed numbers written to %s)" % (len(OK), os.path.relpath(out, ROOT)))
