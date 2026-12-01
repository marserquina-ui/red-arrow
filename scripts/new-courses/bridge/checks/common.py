"""Shared helpers for College Bridge check scripts (standard library only, so they run anywhere).

A check script recomputes every number, asserts answers and key strings, and calls report(),
which writes <course>.numbers.json: the only numbers qc.js lets the course show."""
import hashlib, json, math, os, re, subprocess, sys
from decimal import Decimal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))


class Course:
    def __init__(self, cid):
        self.cid = cid
        self.src_path = os.path.join(ROOT, "scripts", "new-courses", "bridge", cid + ".js")
        self.src = json.loads(subprocess.check_output(
            ["node", "-e", "process.stdout.write(JSON.stringify(require(process.argv[1])))", self.src_path]))
        self.L = self.src["lessons"]
        self.fails, self.ok = [], set()

    # numbers --------------------------------------------------------------
    def allow(self, *xs):
        for x in xs:
            self.ok.add(canon(x))

    def check(self, cond, msg):
        if not cond:
            self.fails.append(msg)

    # course access --------------------------------------------------------
    def q(self, lesson, k):
        return self.L[lesson - 1]["qs"][k]

    def deeper(self, lesson):
        return self.L[lesson - 1]["deeper"]["q"]

    def answers(self, qq, right, wrong=None):
        self.check(qq["right"] == right, f"right answer {qq['right']!r} should be {right!r} ({qq['q'][:50]})")
        if wrong is not None:
            self.check(qq["wrong"] == wrong, f"wrong answers {qq['wrong']!r} should be {wrong!r} ({qq['q'][:50]})")

    def has(self, blob, *subs):
        plain = re.sub(r"<[^>]+>", "", blob)
        for s in subs:
            self.check(s in blob or s in plain, f"expected {s!r} in the text")

    def report(self):
        digest = hashlib.sha256(open(self.src_path, "rb").read()).hexdigest()
        out = os.path.join(HERE, self.cid + ".numbers.json")
        json.dump({"course": self.cid, "source_sha256": digest, "numbers": sorted(self.ok, key=lambda s: Decimal(s))}, open(out, "w"), indent=0)
        if self.fails:
            print("FAIL %s: %d problem(s)" % (self.cid, len(self.fails)))
            for f in self.fails:
                print(" - " + f)
            sys.exit(1)
        print("OK %s: every checked number matches (%d allowed numbers written to %s)" % (self.cid, len(self.ok), os.path.relpath(out, ROOT)))


def canon(s):
    """Canonical absolute value: qc.js reads digits without their sign."""
    return format(abs(Decimal(str(s).replace(",", "").replace("−", "-"))).normalize(), "f")


def r(x, d):
    """Round half away from zero to d places, as a string."""
    return str(Decimal(str(float(x))).quantize(Decimal(1).scaleb(-d), rounding="ROUND_HALF_UP"))


def pct(x, d=1):
    return r(float(x) * 100, d)


def text_of(o):
    if isinstance(o, str):
        return o
    if isinstance(o, list):
        return " ".join(text_of(x) for x in o)
    if isinstance(o, dict):
        return " ".join(text_of(v) for k, v in o.items() if k != "read")
    return str(o)


def Phi(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def z_quantile(p):
    lo, hi = -10.0, 10.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if Phi(mid) < p else (lo, mid)
    return (lo + hi) / 2


def t_cdf(t, df, steps=20000):
    """CDF of Student's t by Simpson's rule on the density (no scipy needed)."""
    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))
    f = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)
    a, b = 0.0, abs(t)
    h = (b - a) / steps
    s = f(a) + f(b) + sum((4 if i % 2 else 2) * f(a + i * h) for i in range(1, steps))
    half = s * h / 3
    return 0.5 + half if t >= 0 else 0.5 - half


def t_quantile(p, df):
    lo, hi = 0.0, 20.0
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if t_cdf(mid, df) < p else (lo, mid)
    return (lo + hi) / 2
