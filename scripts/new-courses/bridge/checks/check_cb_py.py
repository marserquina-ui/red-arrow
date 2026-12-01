#!/usr/bin/env python3
"""Run every piece of code in Python foundations (cb-py) and compare with the printed output.
Run from the repo root:  python3 scripts/new-courses/bridge/checks/check_cb_py.py

- Each <pre class="code"> followed by <pre class="out"> in a lesson is executed in order, in one
  namespace per lesson, inside a temporary folder; the output (or the error's last line) must match.
- <pre class="code" data-file="name"> blocks are written to that file first (the CSV data).
- Every other <pre class="code"> must at least compile.
- Each question's code is run and must produce the right answer; key wrong-answer claims are run too.
- Each sim panel's numbered lines are run and must produce the panel's Output or Error row.
Numbers inside verified code and output are allowed automatically. Writes cb-py.numbers.json.
Error messages are from the Python running this script; wording can differ slightly by version."""
import contextlib, html, io, math, os, re, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, text_of

C = Course("cb-py"); L = C.L; A, chk, has = C.allow, C.check, C.has
NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")


def allow_numbers(s):
    for t in NUM.findall(s):
        t = t.rstrip(",")
        if t:
            A(t)


def unhtml(s):
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    return html.unescape(s).replace(" ", " ")


def run(src, ns):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        try:
            exec(compile(src, "<lesson>", "exec"), ns)
        except Exception as e:
            print(f"{type(e).__name__}: {e}")
    return buf.getvalue().rstrip("\n")


PAIR = re.compile(r'<pre class="code"( data-file="([^"]+)")?>(.*?)</pre>(<pre class="out">(.*?)</pre>)?', re.S)
start = os.getcwd(); ran = 0
for k, lesson in enumerate(L):
    blobs = [s["t"] for s in lesson["steps"]] + [lesson["deeper"]["hands"]["t"], lesson["deeper"]["concept"]["t"]]
    with tempfile.TemporaryDirectory() as tmp:
        os.chdir(tmp); ns = {}
        for blob in blobs:
            for m in PAIR.finditer(blob):
                fname, src, out = m.group(2), unhtml(m.group(3)), m.group(5)
                allow_numbers(src)
                if fname:
                    open(fname, "w", encoding="utf-8").write(src + "\n"); continue
                if out is None:
                    try:
                        compile(src, "<lesson>", "exec")
                    except SyntaxError as e:
                        C.fails.append(f"L{k + 1}: code doesn't compile: {e}")
                    continue
                want = unhtml(out); got = run(src, ns); ran += 1; allow_numbers(want)
                chk(got == want, f"L{k + 1}: output differs\n   code: {src!r}\n   want: {want!r}\n   got:  {got!r}")
        os.chdir(start)
chk(ran >= 25, f"only {ran} code/output pairs found")


def ask(src, want, where):
    """Run question code and compare (minus signs normalized)."""
    got = run(src, {}); allow_numbers(src); allow_numbers(got)
    chk(got == want.replace("−", "-"), f"{where}: {src!r} gives {got!r}, expected {want!r}")


# ---------------------------------------------------------------- questions (right answers, then key distractor claims)
q = C.q
ask("print(17 // 5, 17 % 5)", q(1, 0)["right"], "L1 Q1"); ask("print(17 / 5)", "3.4", "L1 Q1 distractor")
ask("print(10 / 2)", q(1, 1)["right"], "L1 Q2"); ask("print(10 // 2)", "5", "L1 Q2 distractor")
ask("x = 3\nx = x * 2 + 1\nprint(x)", q(1, 2)["right"], "L1 Q3"); ask("print(3 * (2 + 1))", "9", "L1 Q3 distractor")
ask("print(round(2.675, 2))", C.deeper(1)["right"], "L1 deeper")
ask('for i in range(2, 8, 2): print(i, end=" ")', q(2, 0)["right"] + " ", "L2 Q1")
ask("n = 0\nfor x in [5, 12, 8, 15]:\n    if x > 8:\n        n += 1\nprint(n)", q(2, 1)["right"], "L2 Q2")
ask("print(12 + 15)", "27", "L2 Q2 distractor")
ask("k = 1\nwhile k < 20:\n    k = k * 3\nprint(k)", q(2, 2)["right"], "L2 Q3")
ask("print(len(range(3, 15, 4)))", C.deeper(2)["right"], "L2 deeper")
ask("c = 0\nfor r in [55, 10, 50, 49]:\n    if r >= 50:\n        c += 1\nprint(c)", "2", "L2 written trace")
ask("t = 0\nfor r in [5, 15, 0, 30, 10]:\n    t += r\n    print(t, end=' ')", "5 20 20 50 60 ", "L2 hands-on")
ask("nums = [4, 8, 15, 16, 23]\nprint(nums[1:4])", q(3, 0)["right"], "L3 Q1")
ask('d = {"a": 1}\nd["b"] = d["a"] + 5\nprint(len(d), d["b"])', q(3, 1)["right"], "L3 Q2")
ask("a = [1, 2]\nb = a\nb.append(3)\nprint(a)", q(3, 2)["right"], "L3 Q3")
ask("print([x * x for x in range(4)])", C.deeper(3)["right"], "L3 deeper")
ask("rain = [12, 0, 7, 20, 31]\nk = [r for r in rain if r > 10]\nprint(k, sum(k))", "[12, 20, 31] 63", "L3 deeper concept")
ask("def f(x): return x * 2 + 1\nprint(f(f(2)))", q(4, 0)["right"], "L4 Q1")
ask("def g(n): print(n * 3)\ny = g(2)\nprint(y)", "6\n" + q(4, 1)["right"], "L4 Q2")
ask("def cost(kg, per_kg=52): return kg * per_kg\nprint(cost(3, 50), cost(3))", q(4, 2)["right"] + " 156", "L4 Q3")
ask("def fact(n): return 1 if n == 0 else n * fact(n - 1)\nprint(fact(4), fact(5))", C.deeper(4)["right"] + " 120", "L4 deeper")
FARE = "def fare(km):\n    if km <= 4:\n        return 13\n    return 13 + (km - 4) * 1.8\n"
ask(FARE + "print(fare(2), fare(4), round(fare(5), 2), round(fare(10), 2))", "13 13 14.8 23.8", "L4 hands-on")
ask("def change(paid, total):\n    return paid - total if paid >= total else 0\nprint(change(100, 75), change(75, 75))", "25 0", "L4 teacher answer")
ask("nums = [3, 6, 9]\nprint(nums[3])", q(5, 0)["right"], "L5 Q1")
ask('int("12.5")', "ValueError: invalid literal for int() with base 10: '12.5'", "L5 Q2"); chk(q(5, 1)["right"] == "It raises a ValueError", "L5 Q2 text")
ask('print(int(float("12.5")), int(12.5))', "12 12", "L5 Q2 explanation")
ask(unhtml(q(5, 2)["right"]), "Total: 39", "L5 Q3")
for w, err in zip(q(5, 2)["wrong"], ["TypeError", "ValueError", "TypeError"]):
    got = run(unhtml(w), {}); chk(got.startswith(err), f"L5 Q3 wrong choice {w!r} should raise {err}, got {got!r}")
ask('total = 0\nbad = 0\nfor s in ["5", "", "x1", "8"]:\n    try:\n        total += float(s)\n    except ValueError:\n        bad += 1\nprint(total, bad)', C.deeper(5)["right"], "L5 deeper")
for src, err in [("[1, 2][2]", "IndexError"), ('{"a": 1}["b"]', "KeyError"), ("10 / 0", "ZeroDivisionError"), ('float("abc")', "ValueError"), ('"3" * "4"', "TypeError")]:
    chk(run(src, {}).startswith(err), f"L5 hands-on {src} should raise {err}")
ask("m = [12, 0, 7]\nprint(round(sum(m) / len(m), 2))", q(6, 1)["right"], "L6 Q2")
ask("print(sum([12, 0, 7]), 19 // 3)", "19 6", "L6 Q2 distractors")
ask("print(len('\"Sta. Maria, Bulacan\",31'.split(',')))", C.deeper(6)["right"], "L6 deeper")
ask("import csv, io\nprint(len(next(csv.reader(io.StringIO('\"Sta. Maria, Bulacan\",31')))))", "2", "L6 deeper csv reads 2")
ask('float("")', "ValueError: could not convert string to float: ''", "L6 hands-on blank")
ask('print(max("7", "31"))', "7", "L6 step 3 claim")
chk(q(6, 0)["right"] == "The text '12'", "L6 Q1")

# ---------------------------------------------------------------- unit test
U = C.src["unit"]["qs"]
for i, (src, extra) in enumerate([
    ("print(23 // 4, 23 % 4)", ""), ('print("3" + "4", 3 + 4)', ""), ("print(list(range(1, 7, 2)))", ""),
    ("t = 0\nfor x in [3, 5, 8]:\n    if x % 2 == 1:\n        t += x\nprint(t)", ""),
    ("a = [10, 20, 30, 40]\nprint(a[-2], a[1:])", ""), ('p = {"x": 2}\nprint(p.get("y", 5) + p["x"])', ""),
    ("def h(a, b=10): return a - b\nprint(h(3), h(3, 1))", ""), (None, None),
    ('{"a": 1}["b"]', ""), ('print(repr(max("7", "31")))', "")]):
    if src is None:
        ask("def f():\n    print(1)\nx = f()\nprint(x)", "1\nNone", "unit Q8"); chk(U[7]["right"] == "None", "unit Q8 text"); continue
    got = run(src, {}); allow_numbers(src); allow_numbers(got)
    want = U[i]["right"].replace("−", "-")
    chk(got == want or got.startswith(want + ":"), f"unit Q{i + 1}: {src!r} gives {got!r}, expected {U[i]['right']!r}")
chk(C.src["unit"]["lessons"] == [1, 1, 2, 2, 3, 3, 4, 4, 5, 6], "unit lesson map")

# ---------------------------------------------------------------- sim: run each panel's code
for i, st in enumerate(C.src["sim"]["steps"]):
    rows = st["panel"]["rows"]; src = "\n".join(r[1] for r in rows if r[0].isdigit())
    shown = [r[1] for r in rows if r[0] in ("Output", "Error")][0]
    got = run(src, {}); allow_numbers(src); allow_numbers(shown)
    chk(got == shown, f"sim step {i + 1}: code gives {got!r}, panel shows {shown!r}")
fix = {0: ('total = 39\nprint("Total: " + str(total))', "Total: 39"), 1: ("rain = [12, 0, 7, 20, 31]\nprint(sum(rain))", "70"),
       2: ("rain = [12, 7, 10]\nprint(round(sum(rain) / len(rain), 2))", "9.67"), 3: ("rain = [3, 0, 8, 15, 22, 9, 4]\nprint(rain[-1])", "4"),
       4: ('totals = {"Poblacion": 58, "San Roque": 41}\nprint(totals["Poblacion"], totals.get("Brgy Poblacion", 0))', "58 0"),
       5: ("import math\nprint(math.isclose(0.1 + 0.2, 0.3), 0.1 + 0.2)", "True 0.30000000000000004"),
       6: ("raw = [12, -1, 7]\nclean = raw.copy()\nclean.remove(-1)\nprint(raw, clean)", "[12, -1, 7] [12, 7]"),
       7: ('mm, skipped = [], 0\nfor s in ["12", "n/a", "7"]:\n    try:\n        mm.append(float(s))\n    except ValueError:\n        skipped += 1\nprint(mm, skipped)', "[12.0, 7.0] 1")}
for i, (src, want) in fix.items():
    ask(src, want, f"sim step {i + 1} fix")
ask("print(70 - 12, sum([12, 7, 10]), 29 / 3)", "58 29 9.666666666666666", "sim numbers in explanations")

# ---------------------------------------------------------------- numbers stated in prose
A(1000, 75, 13, 25, 50, 18, 32, 1250, 12.50, 0.1, 0.2, 0.3, 2, 100, 15, 17, 5, 3.4, 4, 9, 1, 3, 10, 12, 8, 0, 7, 20, 31,
  39, 19, 105, 55, 49, 60, 63, 104, 110, 1.80, 1.8, 13, 18.4, 14.8, 23.8, 56.0, 6.0, 14.0, 31.0, 6.33, 6.333, 70, 9.67,
  58, 41, 0.30000000000000004, 2.675, 2.67, 2.68, 2.7, 24, 120, 11, 6, 22, 16, 23, 27, 81, 36, 4, 6, 156, 53, 12.5,
  19.0, 13.0, 3.5, 1024, 0.75, 34, 30, 40, 5.75, 3.4, 11, 21, 6, 17, 15, 14, 9, 8, 7, 16, 63, 64, 2.5, 3.5, 99.99999999999999)
for k in range(1, 9):
    A(k)
A(0.4, 6.34, 9.666); chk(round(17 / 5 - 17 // 5, 10) == 0.4, "0.4 = fractional part of 17/5 (distractor)")
chk(math.ceil(19 / 3 * 100) / 100 == 6.34, "6.34 = rounding 6.333 up (distractor)"); chk(math.floor(29 / 3 * 1000) / 1000 == 9.666, "9.666... as written")
chk(abs(29 / 3 - 9.67) < 0.005 and 70 - 12 == 58 and 50 - 18 == 32 and 1000 // 75 == 13 and 1000 % 75 == 25, "prose arithmetic")
chk(round(13 + 3 * 1.8, 2) == 18.4 and round(13 + 1.8, 2) == 14.8 and round(13 + 6 * 1.8, 2) == 23.8, "fare arithmetic")
chk(7 * 15 == 105 and 6 * 15 == 90, "savings loop reaches 105 on day 7")

# ---------------------------------------------------------------- demo matches Lesson 2
demo = open(os.path.join(os.path.dirname(C.src_path), "..", "demos", "cb-py-trace.js")).read()
chk("R = [12, 0, 7, 20]" in demo and "total = total + R[k]" in demo, "demo runs the Lesson 2 loop")
ask("total = 0\nfor r in [12, 0, 7, 20]:\n    total = total + r\n    print(total, end=' ')", "12 12 19 39 ", "demo trace values")
C.report()
