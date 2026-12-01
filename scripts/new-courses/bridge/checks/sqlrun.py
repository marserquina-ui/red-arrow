"""Shared SQLite runner for Databases and SQL (cb-sql): builds the made-up store database and formats
results exactly as the lessons print them (header line, then rows, columns joined by " | ")."""
import sqlite3

SETUP = """CREATE TABLE stores (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  barangay TEXT
);
CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  price INTEGER NOT NULL CHECK (price > 0)
);
CREATE TABLE sales (
  id INTEGER PRIMARY KEY,
  store_id INTEGER NOT NULL REFERENCES stores(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  qty INTEGER NOT NULL,
  day TEXT NOT NULL
);
INSERT INTO stores VALUES (1, 'Aling Nena', 'Poblacion'), (2, 'Mang Tonyo', 'San Roque'), (3, 'Lola Ising', 'Poblacion'), (4, 'Kuya Ben', 'Bonuan');
INSERT INTO products VALUES (1, 'rice', 52), (2, 'egg', 9), (3, 'load', 20), (4, 'pandesal', 5);
INSERT INTO sales VALUES (1, 1, 1, 5, '2026-11-02'), (2, 1, 2, 30, '2026-11-02'), (3, 2, 1, 8, '2026-11-02'), (4, 2, 3, 4, '2026-11-03'), (5, 3, 4, 40, '2026-11-03'), (6, 3, 2, 12, '2026-11-03'), (7, 1, 3, 6, '2026-11-03');
"""


def db(setup=SETUP):
    c = sqlite3.connect(":memory:", isolation_level=None)
    c.executescript(setup)
    return c


def cell(v):
    return "NULL" if v is None else str(v)


def run_sql(c, sql):
    """Run one or more statements; return the formatted result of the last one that returns rows,
    or 'Error: <message>' if a statement fails."""
    out = ""
    try:
        for stmt in [s.strip() for s in split(sql) if s.strip()]:
            cur = c.execute(stmt)
            if cur.description:
                rows = cur.fetchall()
                if stmt.upper().startswith("EXPLAIN QUERY PLAN"):
                    out = "\n".join(r[3] for r in rows)
                else:
                    out = "\n".join([" | ".join(d[0] for d in cur.description)] + [" | ".join(cell(v) for v in r) for r in rows])
    except sqlite3.Error as e:
        out = (out + "\n" if out else "") + "Error: " + str(e)
    return out


def split(sql):
    parts, cur, q = [], "", False
    for ch in sql:
        if ch == "'":
            q = not q
        if ch == ";" and not q:
            parts.append(cur); cur = ""
        else:
            cur += ch
    parts.append(cur)
    return parts
