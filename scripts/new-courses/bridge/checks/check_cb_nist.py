#!/usr/bin/env python3
"""Check the NIST AI Risk Management Framework course (cb-nist). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_nist.py
The course text comes from the Coach's files (nist-from-md.js). This script asserts the Coach's answer keys, the
sim boxes (Lessons 4, 5, 6, 7 and 10), the four capstone sittings and their recap lines, and lists every number the course
shows with what it is. Writes cb-nist.numbers.json for qc.js. Standard library only."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, text_of

C = Course("cb-nist"); A, chk, has = C.allow, C.check, C.has
src = C.src; L = C.L
LET = "ABCD"
KEYS = ["ABCD", "ACDB", "ADBC", "ADCB", "BACD", "BCAD", "DBAC", "CABD", "CBAD", "BCDA"]
for i, k in enumerate(KEYS):
    l = L[i]
    got = "".join(LET[q["pos"]] for q in l["qs"]) + LET[l["deeper"]["q"]["pos"]]
    chk(got == k, "lesson %d key %s should be %s" % (i + 1, got, k))
    chk(all(len(q["no"]) == 3 and all(q["no"]) for q in l["qs"] + [l["deeper"]["q"]]), "lesson %d: every question needs 3 why-not lines" % (i + 1))
    chk(3 <= len(l["deeper"]["hands"]["ck"]) <= 4, "lesson %d: check-yourself list" % (i + 1))
ukey = "".join(LET[q["pos"]] for q in src["unit"]["qs"])
chk(ukey == "DBCABDACBA", "unit test key %s should be DBCABDACBA" % ukey)
chk(len(L) == 10, "10 lessons")
boxes = [i + 1 for i, l in enumerate(L) if any(s.get("box") for s in l["steps"])]
chk(boxes == [4, 5, 6, 7, 10], "Try it in the sim boxes should be in lessons 4, 5, 6, 7, 10, found %s" % boxes)
chk(all(s["box"]["sim"] == "cb-nist-sim" for l in L for s in l["steps"] if s.get("box")), "sim boxes point to cb-nist-sim")
cap = src["capstone"]
RECAP = ["Govern: Mariano owns Ask Mar; the DPO signs off on privacy.", "Map: list learners under 18 as a group that can be harmed.",
         "Measure: an offline test suite of 158 cases runs before every build.", "Manage: if a safety check breaks, Ask Mar refuses."]
chk(len(cap["sittings"]) == 4, "4 capstone sittings")
for i, s in enumerate(cap["sittings"]):
    chk(RECAP[i] in s["recap"], "sitting %d recap line" % (i + 1))
    chk(s["label"] == "Sitting %d of 4 · about 8 min" % (i + 1), "sitting %d label" % (i + 1))
student = text_of({"l": [{k: v for k, v in l.items() if k != "teacher"} for l in L], "u": src["unit"], "c": {k: v for k, v in cap.items() if k != "guide"}})
chk(student.lower().count("automated") == 1 and "Fully automated" in student, "'automated' only as the wrong unit-test option")
chk("tagapag-alaga" not in student, "guardian word")
chk(not re.search(r"https?://|www\.", student), "no URLs in student text")

FACTS = {
    "1.0": "AI RMF 1.0", "100": "NIST AI 100-1", "600": "NIST AI 600-1 (Generative AI Profile)", "2023": "AI RMF released January 2023; ISO/IEC 42001:2023",
    "2024": "NIST AI 600-1 published July 2024; ISO and IEC published standards in 2024 (a wrong-option year)", "42001": "ISO/IEC 42001, named in the crosswalk lesson",
    "10173": "Republic Act No. 10173, the Data Privacy Act", "2012": "the Data Privacy Act of 2012", "1.3": "MANAGE 1.3 (quoted with its plain meaning)",
    "2.11": "MEASURE 2.11 (fairness and bias evaluated)", "11": "Grade 11", "12": "Grade 12; the 12 GenAI risks", "14": "capstone pass mark 14 of 20", "20": "capstone scorecard is 20 points",
    "18": "learners under 18", "24": "CSTA 3A-IC-24", "25": "CSTA 3A-IC-25 / 3B-IC-25", "29": "CSTA 3A-IC-29", "40": "a 40-page policy (made-up example of a policy nobody reads)",
    "158": "an offline test suite of 158 cases runs before every build (Ask Mar facts)", "200": "AMA-1 planned cap: 200 answers a day (planned, not live)",
    "26": "January 26, 2023 (teacher reading)", "28": "CSTA tag", "30": "CSTA tag",
}
for k in FACTS:
    A(k)
C.report()
