#!/usr/bin/env python3
"""Run every query in Databases and SQL (cb-sql) in real SQLite. Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_sql.py

- Each lesson starts from a fresh copy of the made-up store database (checks/sqlrun.py); its
  <pre class="code sql"> + <pre class="out"> pairs run in order and must print exactly as shown.
- CREATE TABLE blocks shown in Lesson 1 must match the real schema; the stores table shown as HTML
  must match the data.
- The Python example runs with the real sqlite3 module.
- Question answers, sim panels (with their Setup rows) and the fixes in sim explanations are run too.
Error wording comes from the SQLite version running this script. Writes cb-sql.numbers.json."""
import html, os, re, sqlite3, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, text_of
from pyrun import run_lessons, run, allow_numbers
from sqlrun import SETUP, db, run_sql

C = Course("cb-sql"); A, chk, has = C.allow, C.check, C.has
BLOCK = re.compile(r'<pre class="code sql">(.*?)</pre>(<pre class="out">(.*?)</pre>)?', re.S)
un = lambda s: html.unescape(s)
norm = lambda s: re.sub(r"\s+", " ", s).strip()

ran = 0
for k, lesson in enumerate(C.L):
    c = db()
    blobs = [s["t"] for s in lesson["steps"]] + [lesson["deeper"]["hands"]["t"], lesson["deeper"]["concept"]["t"]]
    for blob in blobs:
        for m in BLOCK.finditer(blob):
            q, out = un(m.group(1)), m.group(3); allow_numbers(C, q)
            if out is None:
                chk(norm(q).rstrip(";") in norm(SETUP), f"L{k + 1}: schema block not in the real schema: {q[:60]!r}")
                continue
            got, want = run_sql(c, q), un(out); ran += 1; allow_numbers(C, want)
            chk(got == want, f"L{k + 1}: result differs\n   sql:  {q!r}\n   want: {want!r}\n   got:  {got!r}")
chk(ran >= 20, f"only {ran} query/result pairs")
ran_py = run_lessons(C); chk(ran_py == 1, f"expected 1 Python example, ran {ran_py}")

# Lesson 1's HTML stores table matches the data
cells = re.findall(r"<td>(.*?)</td>", C.L[0]["steps"][1]["t"])
rows = [tuple(cells[i:i + 3]) for i in range(0, len(cells), 3)]
chk(rows == [tuple(str(v) for v in r) for r in db().execute("SELECT * FROM stores ORDER BY id")], "L1 stores table matches the data")
has(text_of(C.L[0]), "rice (₱52/kg), egg (₱9), load (₱20) and pandesal (₱5)", "7 rows over 2 days")
chk(db().execute("SELECT COUNT(*), COUNT(DISTINCT day) FROM sales").fetchone() == (7, 2), "7 sales over 2 days")


def one(sql_, setup=None):
    c = db()
    if setup:
        c.executescript(setup)
    return c.execute(sql_).fetchall()


# ---------------------------------------------------------------- questions and prose claims
chk([r[0] for r in one("SELECT name FROM products WHERE price < 10 ORDER BY name")] == ["egg", "pandesal"], "L2 Q1")
chk([r[0] for r in one("SELECT name FROM products ORDER BY price LIMIT 2")] == ["pandesal", "egg"], "L2 Q2 two cheapest")
chk(one("SELECT COUNT(*) FROM stores WHERE barangay = 'Poblacion'")[0][0] == 2, "L2 Q3")
chk([r[0] for r in one("SELECT name FROM products WHERE price > 15 ORDER BY price DESC")] == ["rice", "load"], "L2 written 1")
chk([r[0] for r in one("SELECT qty FROM sales ORDER BY qty DESC LIMIT 3")] == [40, 30, 12], "L2 written 3")
chk(one("SELECT store_id, qty FROM sales WHERE qty > 6 ORDER BY qty DESC") == [(3, 40), (1, 30), (3, 12), (2, 8)], "L2 hands-on")
chk(one("SELECT ROUND(AVG(price), 2) FROM products")[0][0] == 21.5, "AVG 21.5")
chk(one("SELECT COUNT(*) FROM sales WHERE store_id = 1")[0][0] == 3, "L3 Q1")
chk(one("CREATE TEMP TABLE t(q); INSERT INTO t VALUES (5), (NULL), (10); SELECT 1".split("; SELECT")[0] + ";" if False else "SELECT 1")[0][0] == 1, "noop")
ct = sqlite3.connect(":memory:"); ct.executescript("CREATE TABLE t(q); INSERT INTO t VALUES (5), (NULL), (10);")
chk(ct.execute("SELECT AVG(q) FROM t").fetchone()[0] == 7.5, "L3 Q3 AVG skips NULL")
chk(one("SELECT store_id, COUNT(*), MAX(qty) FROM sales GROUP BY store_id HAVING COUNT(*) >= 3") == [(1, 3, 30)], "L3 written")
chk(one("SELECT SUM(qty) FROM sales WHERE day = '2026-11-03' AND qty > 5")[0][0] == 58, "L3 deeper")
chk(one("SELECT SUM(qty) FROM sales WHERE day = '2026-11-03'")[0][0] == 62 and one("SELECT MAX(qty) FROM sales")[0][0] == 40, "L3 deeper distractors")
chk(one("SELECT product_id, COUNT(*), SUM(qty) FROM sales GROUP BY product_id ORDER BY product_id") == [(1, 2, 13), (2, 2, 42), (3, 2, 10), (4, 1, 40)], "L3 hands-on")
chk(one("SELECT COUNT(*), COUNT(barangay) FROM stores", "UPDATE stores SET barangay = NULL WHERE id = 4;")[0] == (4, 3), "L3 NULL counting claim")
rev = dict(one("SELECT st.name, SUM(s.qty * p.price) FROM sales s JOIN stores st ON st.id = s.store_id JOIN products p ON p.id = s.product_id GROUP BY st.id"))
chk(rev == {"Aling Nena": 650, "Mang Tonyo": 496, "Lola Ising": 308} and sum(rev.values()) == 1454, "revenues")
has(text_of(C.L[3]), "5 × 52 + 30 × 9 + 6 × 20 = 260 + 270 + 120 = 650")
chk(one("SELECT p.name, SUM(s.qty * p.price) AS r FROM sales s JOIN products p ON p.id = s.product_id GROUP BY p.id ORDER BY r DESC, p.name")
    == [("rice", 676), ("egg", 378), ("load", 200), ("pandesal", 200)], "L4 written with tiebreaker")
chk(one("SELECT COUNT(*) FROM stores st LEFT JOIN sales s ON s.store_id = st.id")[0][0] == 8, "L4 deeper 8 rows")
chk(round(650 / 1454 * 100, 1) == 44.7, "44.7% share"); A(44.7, 1454, 676, 378, 200, 650, 496, 308, 260, 270, 120, 416, 80, 12, 72, 11)
chk(8 * 52 + 4 * 20 == 496 and 40 * 5 + 12 * 9 == 308, "revenue questions")
c5 = db(); c5.executescript("BEGIN; DELETE FROM sales WHERE store_id = 2; ROLLBACK;"); chk(c5.execute("SELECT COUNT(*) FROM sales").fetchone()[0] == 7, "L5 Q2 rollback")
chk(run_sql(db(), "INSERT INTO products (name, price) VALUES ('load', 25)").startswith("Error: UNIQUE"), "L5 Q3")
c6 = db(); c6.executescript("BEGIN; UPDATE products SET price = 1; ROLLBACK;"); chk([r[0] for r in c6.execute("SELECT price FROM products ORDER BY id")] == [52, 9, 20, 5], "unit Q8")
chk(one("SELECT COUNT(*) FROM products WHERE price > 10")[0][0] == 2 and one("SELECT price FROM products ORDER BY price LIMIT 1")[0][0] == 5, "unit Q2, Q3")
A(14, 108, 70, 100); chk(5 + 9 == 14 and 12 * 9 == 108, "unit Q6 numbers")
chk(one("SELECT SUM(qty) FROM sales WHERE store_id = 3")[0][0] == 52, "unit Q4")
import math
chk(math.ceil(math.log2(10 ** 7)) == 24 and 2 ** 24 == 16777216 and math.ceil(math.log2(10 ** 6)) == 20, "index step estimates")
A(24, 16, 10, 20, 1000000, 500000, 1000, 7, 8, 4, 28, 3, 5, 9, 2, 6, 40, 30, 12, 13, 42, 58, 62, 52, 105, 7.5, 15, 25, 60, 55, 21.5, 1, 0)

# ---------------------------------------------------------------- sim panels (and the fixes they recommend)
CON = "import sqlite3\ncon = sqlite3.connect(':memory:')\ncon.executescript(" + repr(SETUP) + ")\n"
for i, st in enumerate(C.src["sim"]["steps"]):
    rows = st["panel"]["rows"]; setup = "\n".join(r[1] for r in rows if r[0] == "Setup")
    shown = "\n".join(r[1] for r in rows if r[0] in ("Result", "")); allow_numbers(C, shown)
    if any(r[0] == "Python" for r in rows):
        src = CON + "\n".join(r[1] for r in rows if r[0] == "Python"); got = run(src)
        got = re.sub(r"^\w+Error: ", "Error: ", got); allow_numbers(C, src)
    else:
        c = db()
        if setup:
            c.executescript(setup)
        q = [r[1] for r in rows if r[0] == "SQL"][0]; got = run_sql(c, q); allow_numbers(C, q)
    chk(got == shown, f"sim step {i + 1}: got {got!r}, panel shows {shown!r}")
fixes = [
    ("SELECT SUM(s.qty * p.price) FROM sales s JOIN products p ON p.id = s.product_id", None, [(1454,)]),
    ("SELECT COUNT(*) FROM stores st JOIN sales s ON s.store_id = st.id", None, [(7,)]),
    ("SELECT store_id, SUM(qty) FROM sales GROUP BY store_id HAVING SUM(qty) > 20 ORDER BY store_id", None, [(1, 41), (3, 52)]),
    ("SELECT st.name, COUNT(s.id) FROM stores st LEFT JOIN sales s ON s.store_id = st.id GROUP BY st.id ORDER BY st.id", None,
     [("Aling Nena", 3), ("Mang Tonyo", 2), ("Lola Ising", 2), ("Kuya Ben", 0)]),
    ("SELECT name FROM stores WHERE barangay IS NULL", "UPDATE stores SET barangay = NULL WHERE id = 4;", [("Kuya Ben",)]),
    ("SELECT name, price FROM products ORDER BY id", "BEGIN; UPDATE products SET price = 60; ROLLBACK; UPDATE products SET price = 60 WHERE name = 'rice';",
     [("rice", 60), ("egg", 9), ("load", 20), ("pandesal", 5)]),
]
for i, (q, setup, want) in enumerate(fixes):
    chk(one(q, setup) == want, f"sim fix {i + 1}")
got7 = run(CON + "name = \"Nena's Store\"\ncon.execute('INSERT INTO stores (name) VALUES (?)', (name,))\nprint(con.execute('SELECT id FROM stores WHERE name = ?', (name,)).fetchone())")
chk(got7 == "(5,)", f"sim fix 7 placeholders {got7!r}")
c8 = db(); c8.execute("CREATE INDEX idx_sales_day ON sales(day)")
chk(run_sql(c8, "EXPLAIN QUERY PLAN SELECT * FROM sales WHERE day = '2026-11-03'").startswith("SEARCH sales USING INDEX idx_sales_day"), "sim fix 8 index")
for k in range(1, 9):
    A(k)

# ---------------------------------------------------------------- demo matches Lesson 4
demo = open(os.path.join(os.path.dirname(C.src_path), "..", "demos", "cb-sql-join.js")).read()
chk(dict((r[1], r[0]) for r in db().execute("SELECT id, name FROM stores")) == {"Aling Nena": 1, "Mang Tonyo": 2, "Lola Ising": 3, "Kuya Ben": 4}, "demo store ids")
chk("SA = [" + ", ".join(str(r[0]) for r in db().execute("SELECT store_id FROM sales ORDER BY id")) + "]" in demo, "demo sales match the database")
C.report()
