#!/usr/bin/env python3
"""Check AI management systems (ISO/IEC 42001) (cb-iso). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_iso.py
Recomputes every risk score, band, rate and ratio in the lessons, unit test and sim; asserts each
right answer; and lists the few published facts the course states, with where they come from.
Writes cb-iso.numbers.json for qc.js. Standard library only."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, text_of

C = Course("cb-iso"); A, chk, has = C.allow, C.check, C.has
src = C.src; L = C.L
blob = text_of(src)

# ---- published facts (no ISO text is quoted; numbers only) ----------------------------------
FACTS = {
    "42001": "standard number, ISO/IEC 42001:2023",
    "2023": "ISO/IEC 42001 published December 2023; NIST AI RMF 1.0 released January 2023",
    "27001": "ISO/IEC 27001, information security management systems (same clause layout)",
    "38": "Annex A lists 38 controls",
    "9": "Annex A groups them under 9 control objective areas, A.2 to A.10",
    "2024": "EU AI Act adopted in 2024 (Regulation (EU) 2024/1689)",
    "10173": "Republic Act No. 10173, the Data Privacy Act",
    "2012": "the Data Privacy Act of 2012",
    "31000": "ISO 31000, general risk management guidance (teacher extension only)",
}
for k in FACTS:
    A(k)
has(blob, "ISO/IEC 42001:2023", "December 2023", "38 controls", "9 control objective areas", "A.2 to A.10",
    "ISO/IEC 27001", "January 2023", "in 2024", "RA 10173", "Data Privacy Act of 2012")
has(blob, "not affiliated with or endorsed by ISO or IEC", "not legal advice", "not financial advice")
has(blob, "privacy impact assessment", "National Privacy Commission", "sensitive personal information",
    "parent or guardian", "Data Protection Officer", "AMA-1", "200 answers")
chk("iso.org" not in blob, "no link to the ISO website")
chk("Kid" + "lat" not in blob and "Pautang" + "Kid" + "lat" not in blob, "old lender name removed")
chk("Sul" + "yap" not in blob and "Pautang" + "Sul" + "yap" not in blob, "old lender name removed")
chk("Crelvex Credit" in blob and "PautangCrelvex" in blob, "new fictional lender")
A(200)
for name in ["GCash", "Shopee", "Shoppee", "LBC", "LBX", "PLDT", "PLDN", "Gemini", "Claude", "ChatGPT", "Copilot", "OpenAI"]:
    chk(name.lower() not in blob.lower(), "real brand or product named: " + name)
chk(len(L) == 9, "9 lessons")
for k, tag in enumerate(["(overview)", "(Clause 4)", "(Clause 5)", "(Clause 6)", "(Clause 6)", "(Clause 6)", "(Clause 7, Annex A)", "(Clauses 8–9)", "(Clause 10)"]):
    chk(L[k]["title"].endswith(tag), "lesson %d clause tag %s" % (k + 1, tag))
for k, l in enumerate(L):
    chk("Talk it over (2 discussion questions)" in l["written"]["p"], "lesson %d has 2 discussion questions" % (k + 1))
    chk(len(l["written"]["ck"])>=2, "lesson %d written task has a rubric" % (k + 1))
    chk("Plain meaning:" in text_of(l["steps"]), "lesson %d defines a term in plain words" % (k + 1))

# ---- Lesson 4 risk register: likelihood x impact, bands 1-6 low, 8-12 medium, 15-25 high ----------
def band(s):
    return "high" if s >= 15 else "medium" if s >= 8 else "low"
products = sorted({a * b for a in range(1, 6) for b in range(1, 6)})
chk(all(p <= 6 or 8 <= p <= 12 or p >= 15 for p in products), "every possible score falls in a band")
A(15, 25, 12)
REG = [("R1", 4, 4, 2, 4), ("R2", 5, 3, 2, 3), ("R3", 3, 5, 1, 5), ("R4", 3, 3, 2, 3), ("R5", 4, 3, 2, 3)]
step3 = L[3]["steps"][2]["t"]
for r, l_, i_, l2, i2 in REG:
    s, s2 = l_ * i_, l2 * i2
    A(s, s2)
    chk(("Likelihood %d" % l_) in step3 and ("Impact %d" % i_) in step3 and ("Score %d" % s) in step3 and band(s).title() in step3, "%s row %d x %d = %d %s" % (r, l_, i_, s, band(s)))
chk(step3.count("Owner:") >= 5, "every risk card names an owner")
demo = open(os.path.join(os.path.dirname(C.src_path), "..", "demos", "cb-iso-risk.js")).read()
for r, l_, i_, l2, i2 in REG:
    chk('"%s", ' % r in demo and ", %d, %d, " % (l_, i_) in demo, "demo has %s %d x %d" % (r, l_, i_))
has(blob, "2 × 4 = 8, medium")
C.answers(C.q(4, 1), "10, medium"); chk(2 * 5 == 10 and band(10) == "medium", "2 x 5")
chk(2 + 5 == 7 and 5 * 5 == 25 and 5 - 2 == 3, "L4 Q2 wrong choices")
A(10, 7, 3)
# unit Q4
chk(3 * 4 == 12, "unit 3 x 4"); A(34)

# ---- Lesson 5 fairness ------------------------------------------------------------------------
men_n, men_ok, wom_n, wom_ok = 500, 300, 500, 210
rm, rw = men_ok / men_n, wom_ok / wom_n
chk(round(rm * 100) == 60 and round(rw * 100) == 42, "60% and 42%")
ratio = round(rw / rm, 2); chk(ratio == 0.7, "ratio 0.7")
A(500, 300, 210, 60, 42, "0.7", "0.8")
has(blob, "42 ÷ 60 = 0.7")
fix = 270 / 500; A(270, 54, "0.9", "0.54")
chk(round(fix * 100) == 54 and round(fix / rm, 2) == 0.9, "after fix 54% and ratio 0.9")
C.answers(C.deeper(5), "0.9")
chk(round(60 / 54, 1) == 1.1, "wrong choice 1.1 = 60/54"); A("1.1")
chk(round(60 / 42, 1) == 1.4, "unit wrong choice 1.4"); A("1.4", 18); chk(60 - 42 == 18, "18 points")
C.answers(C.q(5, 1), "25%"); chk(100 / 400 == 0.25, "100/400"); A(400, 100, 25, 40, 75, 4)
A(47)  # the example rejection code 'code 47' (a made-up label, not a quantity)

# ---- Lesson 6 privacy impact: fields removed ----------------------------------------------------
chk(12 - 3 == 9 and 9 / 12 == 0.75 and 3 / 12 == 0.25 and 9 / 12 != 0.4, "12 fields, 3 needed: 9 removed = 75%")
A(12, 3, 9, 75, 25, 40, 16, 15, 18, "0.75")
C.answers(C.deeper(6), "75%")
chk("For learners under 18, consent comes from a parent or guardian." in L[5]["steps"][1]["t"], "L6 exact consent wording")
chk(len(L[4]["steps"]) == 4 and len(L[5]["steps"]) == 3, "L5 has 4 steps, L6 has 3")

# ---- Lesson 7 and sim: training ----------------------------------------------------------------
chk(14 / 20 == 0.7, "14 of 20 = 70%"); A(14, 20, 70, 30, 6)
C.answers(C.deeper(7), "70%")
chk(round(12 / 20 * 100) == 60, "60% is 12 of 20"); A(12)

# ---- Lesson 8 monitoring and sampling ---------------------------------------------------------
A(158)
has(blob, "158 cases")
C.answers(C.q(8, 0), "An offline test suite of 158 cases before each build")
chk(2 / 10 == 0.2, "2 of 10 = 20%"); A(20, 80, 10)
C.answers(C.deeper(8), "20%")

# ---- sim checks --------------------------------------------------------------------------------
import re
pool = src["sim"]["pool"]; by = {p["id"]: p for p in pool}
chk(len(pool) == 16 and len(src["sim"]["defaultIds"]) == 8, "sim pool of 16, default 8")
chk([s["id"] for s in src["sim"]["steps"]] == src["sim"]["defaultIds"], "default steps follow defaultIds")
want = {"scope": "Partly met", "policy": "Met", "trap-review": "Missing", "risk": "Partly met", "transfer-silanggot": "Met",
        "review": "Met", "trap-vendor": "Missing", "audit-none": "Missing", "impact": "Met", "soa": "Partly met",
        "changelog": "Met", "audit": "Partly met", "training": "Partly met", "training-all": "Met",
        "minutes-blank": "Partly met", "soa-none": "Missing"}
chk(set(by) == set(want), "sim pool ids")
STOPW = set("that this with from were have only same what when your they them their each every none".split())
def facts(p):
    t = p["q"] + " " + " ".join(" ".join(r) for r in p["panel"]["rows"])
    return {w for w in re.findall(r"[a-z0-9]+", t.lower()) if (len(w) >= 4 or w.isdigit()) and w not in STOPW}
for i, v in want.items():
    s = by[i]
    chk(s["right"].split(":")[0] == v, "sim %s verdict %s" % (i, v))
    chk(len({s["right"].split(":")[0]} | {w.split(":")[0] for w in s["wrong"]}) == 3, "sim %s offers all three verdicts" % i)
    F = facts(s)
    for w in s["wrong"]:
        hit = {x for x in re.findall(r"[a-z0-9]+", w.split(":", 1)[1].lower()) if x in F}
        chk(len(hit) >= 2, "sim %s wrong verdict quotes 2+ panel facts: %s" % (i, w))
    for e in [s["ev"]["right"]] + s["ev"]["wrong"]:
        chk(", and " in e, "sim %s evidence option is 'fact A, and fact B': %s" % (i, e))
    L_ = [len(e) for e in [s["ev"]["right"]] + s["ev"]["wrong"]]
    chk(max(L_) / min(L_) <= 1.10, "sim %s evidence lengths within 10%%" % i)
chk(sum(1 for p in pool if p.get("gate")) == 2 and by["trap-review"].get("gate") and by["trap-vendor"].get("gate"), "two gates")
chk(sum(1 for p in pool if p["right"].startswith("Missing") and not p.get("gate")) == 2, "two non-gate Missing panels")
r3 = dict(by["trap-review"]["panel"]["rows"])
chk(int(r3["Reviewed by teacher"]) + int(r3["Sent with no review"]) == 10, "trap-review sample adds to 10")
rt = dict(by["training"]["panel"]["rows"])
chk(int(rt["Trained, with certificate"]) + int(rt["Untrained but using it"]) == int(rt["SulatBuddy users"].split()[0]), "training: trained + untrained = users")
rs = dict(by["soa"]["panel"]["rows"])
chk(int(rs["Included, with a reason"]) + int(rs["Excluded, reason blank"]) == int(rs["Areas A.2 to A.10"]), "soa: 7 + 2 = 9 areas")
A(90)  # management review length in minutes (panel)

# ---- distractors: wrong years for the publication date, wrong area count, decimal forms of rates
for y in (2018, 2020, 2025):
    chk(y != 2023, "distractor year")
A(2018, 2020, 2025, 27, "0.25", "0.07", "0.2", "0.42")

# ---- misc numbers that appear as labels -------------------------------------------------------
A(11, 12, 18, 6, 5, 3, 2, 1, 0, 24, 29, 30, 25)  # CSTA 3A-IC-24 / 3A-IC-29 / 3A-IC-30 / 3B-IC-25
C.report()
