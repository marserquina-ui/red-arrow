#!/usr/bin/env python3
"""Run and recount everything in Algorithms and complexity (cb-algo). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_algo.py
Executes every code/output pair in the lessons, then re-implements each algorithm with counters
(linear search, binary search, selection sort, merge sort over all orders, naive and memoized
recursion, greedy and dynamic-programming change) to verify every count in questions, panels
and prose. Writes cb-algo.numbers.json for qc.js."""
import itertools, math, os, sys
from functools import lru_cache
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, text_of
from pyrun import run_lessons, ask, allow_numbers

C = Course("cb-algo"); A, chk, has = C.allow, C.check, C.has
ran = run_lessons(C); chk(ran >= 10, f"only {ran} code/output pairs")


def lin(a, t):
    for i, x in enumerate(a):
        if x == t:
            return i, i + 1
    return -1, len(a)


def bs(a, t):
    lo, hi, c, trace = 0, len(a) - 1, 0, []
    while lo <= hi:
        mid = (lo + hi) // 2; c += 1; trace.append((lo, hi, mid, a[mid]))
        if a[mid] == t:
            return mid, c, trace
        lo, hi = (mid + 1, hi) if a[mid] < t else (lo, mid - 1)
    return -1, c, trace


def sel_comps(n):
    return n * (n - 1) // 2


def merge_count(a):
    if len(a) <= 1:
        return a, 0
    l, cl = merge_count(a[:len(a) // 2]); r, cr = merge_count(a[len(a) // 2:]); out, c, i, j = [], cl + cr, 0, 0
    while i < len(l) and j < len(r):
        c += 1
        if l[i] <= r[j]:
            out.append(l[i]); i += 1
        else:
            out.append(r[j]); j += 1
    return out + l[i:] + r[j:], c


def fib_calls(n):
    calls = [0]

    def f(k):
        calls[0] += 1
        return k if k < 2 else f(k - 1) + f(k - 2)
    return f(n), calls[0]


def greedy(coins, amt):
    out = []
    for c in sorted(coins, reverse=True):
        while amt >= c:
            amt -= c; out.append(c)
    return out


def dp(coins, amt):
    best = [0] + [math.inf] * amt
    for a in range(1, amt + 1):
        best[a] = min((best[a - c] + 1 for c in coins if c <= a), default=math.inf)
    return best


# ---------------------------------------------------------------- Lesson 1
names = ["Alma", "Bonuan", "Calsib", "Dawel", "Lucap", "Pogo", "Salay", "Tebeng"]
chk(lin(names, "Pogo") == (5, 6) and lin(names, "Zambal") == (-1, 8) and lin(names, "Calsib")[1] == 3, "linear search counts")
A(8, 4.5, 1, 6, 5, 20, 10, 10.5, 3, 2, 500, 250.5, 1000, 400, 200, 300100, 100100, 200000, 5.5, 501)
chk((8 + 1) / 2 == 4.5 and (500 + 1) / 2 == 250.5 and 200 * (1000 + 1) / 2 + 200 * 1000 == 300100, "averages")
C.answers(C.q(1, 0), "20", ["10", "1", "10.5"]); C.answers(C.q(1, 1), "3", ["2", "8", "1"])
C.answers(C.deeper(1), "About 300,100", ["About 200,000", "400,000", "About 100,100"])

# ---------------------------------------------------------------- Lesson 2
t2 = text_of(C.L[1])
for n, lg, nlg, sq in [(10, "3.3", 33, 100), (1000, "10", 9966, 1000000), (100000, "17", 1660964, 10000000000)]:
    chk(f"{math.log2(n):.1f}".rstrip("0").rstrip(".") in (lg, f"{math.log2(n):.1f}") or round(math.log2(n)) == int(float(lg)), f"log2 {n}")
    chk(round(n * math.log2(n)) == nlg and n * n == sq, f"growth row {n}"); A(n, lg, nlg, sq)
has(t2, "about 3.3", "9,966", "1,660,964", "10,000,000,000")
A(100, 4950, 99, 1000000, 10000, 2.8, 1.7, 3, 5, 7, 2, 4)
chk(10 ** 10 / 1e6 == 10000 and round(10000 / 3600, 1) == 2.8 and round(1660964 / 1e6, 1) == 1.7, "time estimates")
C.answers(C.q(2, 1), "12 seconds", ["6 seconds", "24 seconds", "36 seconds"]); A(12, 6, 24, 36); chk(3 * 2 ** 3 == 24 and (3 * 2) ** 2 == 36, "Q2 distractors")
C.answers(C.q(2, 2), str(10 * 9 // 2), ["100", "90", "55"]); A(45, 90, 55)
chk(2000 * 1999 // 2 == 1999000, "birthday pairs"); A(2000, 1999, 1999000, 30000)
chk(math.isclose(8.0 / 0.5, 16) and 4000 / 1000 == 4, "deeper ratio 16 = 4²"); A(0.5, 8.0, 4000, 16, 32, 64)
n6 = 10 ** 6; chk(round(n6 * math.log2(n6)) == 19931569 and round(math.log2(n6)) == 20, "n = 10^6 row")
A(19931569, 1000000000000, 20, r6 := round(10 ** 6 / 86400, 1), 11.6); chk(r6 == 11.6, "11.6 days")

# ---------------------------------------------------------------- Lesson 3
P = [5, 9, 12, 18, 20, 25, 31, 38, 44, 52, 60, 67, 75, 83, 90]; A(*P)
chk(bs(P, 52)[:2] == (9, 3) and bs(P, 61)[:2] == (-1, 4) and bs(P, 20)[:2] == (4, 4), "binary search counts")
chk([s[3] for s in bs(P, 52)[2]] == [38, 67, 52] and bs(P, 52)[2][1][:2] == (8, 14), "trace for 52")
has(text_of(C.L[2]), "lo = 0, hi = 14, mid = 7", "lo = 8, hi = 14, mid = 11", "lo = 8, hi = 10, mid = 9")
for n, w in [(15, 4), (1000, 10), (10 ** 6, 20), (4000, 12), (100, 7)]:
    chk(math.ceil(math.log2(n + 1)) == w, f"log bound {n}"); A(n, w)
chk(2 ** 10 == 1024 and 2 ** 12 == 4096, "powers"); A(1024, 4096, 1001, 14, 11, 7, 0)
C.answers(C.q(3, 0), "10", ["500", "1,000", "100"]); C.answers(C.q(3, 1), "4", ["3", "5", "2"])
chk(bs([9, 3, 7, 1, 5], 3)[0] == -1, "unsorted list misses 3")
import bisect
chk(bisect.bisect_left(P, 50) == 9 and bisect.bisect_left(P, 40) == 8, "boundary search"); A(50, 40, 44, 16)
C.answers(C.deeper(3), "8", ["7", "9", "40"])
for t_, mids in [(5, [38, 18, 9, 5]), (90, [38, 67, 83, 90]), (61, [38, 67, 52, 60])]:
    chk([s[3] for s in bs(P, t_)[2]] == mids and bs(P, t_)[1] == 4, f"hands-on trace {t_}")

# ---------------------------------------------------------------- Lesson 4
chk(sel_comps(5) == 10 and sel_comps(6) == 15 and sel_comps(8) == 28 and sel_comps(10) == 45, "selection counts")
worst8 = max(merge_count(list(p))[1] for p in itertools.permutations(range(8)))
worst6 = max(merge_count(list(p))[1] for p in itertools.permutations(range(6)))
chk(worst8 == 17 and worst6 == 11, f"merge sort worst cases {worst8} {worst6}")
A(29, 10, 14, 37, 13, 17, 28, 15, 36, 30, 11, 41, 12, 8, 3, 6, 1)
has(text_of(C.L[3]), "[10, 29, 14, 37, 13]", "[10, 13, 14, 37, 29]", "[10, 13, 14, 29, 37]", "5 × 4/2 = 10")
C.answers(C.q(4, 0), "15", ["36", "30", "6"])
C.answers(C.q(4, 1), "[1, 3, 6, 8]", ["[3, 8, 6, 1]", "[1, 8, 6, 3]", "[3, 6, 1, 8]"])
chk(50000 * 49999 // 2 == 1249975000 and round(50000 * 15.6) == 780000 and round(math.log2(50000), 1) == 15.6, "written sort estimates")
A(50000, 1249975000, 15.6, 780000)
fact8 = math.factorial(8); chk(fact8 == 40320 and 2 ** 15 < fact8 <= 2 ** 16 and math.ceil(math.log2(fact8)) == 16, "sort lower bound")
A(40320, 32768, 16, 15, 256); chk(2 ** 8 == 256, "256")
C.answers(C.deeper(4), "16", ["15", "8", "28"])

# ---------------------------------------------------------------- Lesson 5
chk(20000 * 50000 == 1000000000, "list cost"); A(20000, 50000, 1000000000, 100000, 1010, 1002, 1004, 1006, 1008, 104, 221, 375, 3, 2)
C.answers(C.q(5, 0), "10,000,000", ["100,000,000", "1,000,000", "11,000"]); chk(1000 * 10000 == 10000000 and 10000 ** 2 == 100000000 and 1000 ** 2 == 1000000, "Q1"); A(10000000, 11000, 100000000, 1000000)
chk(30000 * 30000 == 900000000, "written"); A(30000, 900000000)
chk(12 * 11 // 2 == 66, "66 pairs"); A(12, 66)

# ---------------------------------------------------------------- Lesson 6
v30, c30 = fib_calls(30); chk((v30, c30) == (832040, 2692537), "fib(30)"); A(832040, 2692537, 31, 1.6, 2.6, 30)
v25, c25 = fib_calls(25); chk(c25 == 242785, "fib(25) calls"); A(242785, 26, 25, 625)
chk(fib_calls(10)[1] == 177 and fib_calls(20)[1] == 21891, "sim call counts"); A(177, 21891, 11, 21)
chk(abs((fib_calls(26)[1] / fib_calls(25)[1]) - 1.618) < 0.01, "growth ratio about 1.6")
mc = [0]


@lru_cache(maxsize=None)
def fm(n):
    mc[0] += 1
    return n if n < 2 else fm(n - 1) + fm(n - 2)


fm(30); chk(mc[0] == 31, "memo calls"); chk(sys.getrecursionlimit() == 1000, "default recursion limit 1000"); A(1000, 5000, 20)
chk(greedy([1, 5, 10, 20], 38) == [20, 10, 5, 1, 1, 1] and dp([1, 5, 10, 20], 38)[38] == 6, "₱38 greedy is optimal")
chk(greedy([1, 7, 10], 14) == [10, 1, 1, 1, 1] and dp([1, 7, 10], 14)[14] == 2, "₱14 greedy fails")
chk(len(greedy([1, 7, 10], 15)) == 6 and dp([1, 7, 10], 15)[15] == 3, "₱15")
chk(dp([1, 7, 10], 21)[21] == 3 and len(greedy([1, 7, 10], 21)) == 3, "₱21")
b = dp([1, 7, 10], 14); chk(b[7] == 1 and b[10] == 1 and b[8] == 2 and b[14] == 2, "DP table")
A(38, 14, 7, 10, 15, 21, 5, 6, 1, 20, 2, 4, 12)
C.answers(C.q(6, 0), "Exponentially, like 1.6ⁿ", ["Linearly, like n", "Quadratically, like n²", "Logarithmically, like log n"])
C.answers(C.q(6, 1), "31", ["30", "60", "2,692,537"]); C.answers(C.q(6, 2), "6", ["3", "2", "5"]); C.answers(C.deeper(6), "3", ["4", "12", "2"])

# ---------------------------------------------------------------- unit test
U = C.src["unit"]["qs"]
C.answers(U[0], "25.5", ["25.0", "50.0", "51.0"]); chk((50 + 1) / 2 == 25.5 and 50 / 2 == 25, "U1"); A(50, 25.5, 25, 51)
C.answers(U[2], "8 seconds", ["32 seconds", "4 seconds", "2 seconds"]); A(40000, 8, 32)
C.answers(U[3], "7", ["50", "100", "10"]); C.answers(U[5], "45", ["100", "90", "10"])
C.answers(U[8], "26", ["25", "242,785", "625"]); C.answers(U[9], "2", ["5", "3", "4"])
chk(C.src["unit"]["lessons"] == [1, 2, 2, 3, 3, 4, 4, 5, 6, 6], "unit lesson map")

# ---------------------------------------------------------------- sim
ts = text_of(C.src["sim"])
ids = [221, 375, 104, 512, 640]; chk(bs(ids, 375)[0] == -1 and bs(sorted(ids), 375)[0] == 2, "sim unsorted then sorted")
A(*ids)
sids = sorted(ids); lo, hi, trace = 0, 4, []
for _ in range(4):  # the buggy update lo = mid never moves past index 3
    mid = (lo + hi) // 2; trace.append((lo, hi, mid, sids[mid]))
    if sids[mid] < 640:
        lo = mid
chk(trace == [(0, 4, 2, 375), (2, 4, 3, 512), (3, 4, 3, 512), (3, 4, 3, 512)], f"stuck trace {trace}")
chk(bs(sids, 640)[0] == 4, "correct code finds 640")
chk(sel_comps(10 ** 6) == 499999500000, "sim selection count"); A(499999500000, 19931569)
chk([round(t_, 1) for t_ in (0.5, 2.0, 8.0)] == [0.5, 2.0, 8.0] and 2.0 / 0.5 == 4 and 8.0 / 2.0 == 4, "timing ×4")
A(2000, 4000, 2.0, 1000, 5000)
has(ts, "1,000,000,000", "499,999,500,000", "19,931,569", "2,692,537", "21,891")
for k in range(1, 9):
    A(k)
A(128, 400000, 49999, 900); chk(2 ** 7 == 128 and 400 * 1000 == 400000 and 50000 - 1 == 49999 and 30 ** 2 == 900, "prose numbers")

# ---------------------------------------------------------------- demo
demo = open(os.path.join(os.path.dirname(C.src_path), "..", "demos", "cb-algo-bsearch.js")).read()
chk("A = [5, 9, 12, 18, 20, 25, 31, 38, 44, 52, 60, 67, 75, 83, 90], T = [52, 20, 61]" in demo, "demo uses Lesson 3's list")
C.report()
