#!/usr/bin/env python3
"""Check The EU AI Act (cb-euact). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_euact.py
The course text comes from the Coach's files (eu-from-md.js). This script asserts the Coach's answer keys
(lessons and unit test), that the key facts are stated as the Coach wrote them, and lists every number
the course shows with what it is. Writes cb-euact.numbers.json for qc.js. Standard library only."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, text_of, canon

C = Course("cb-euact"); A, chk, has = C.allow, C.check, C.has
src = C.src; L = C.L
blob = text_of(src)
LET = "ABCD"

# ---- answer keys (Coach's teacher-guide.md): the build keeps each right answer where the files put it ----
KEYS = {1: "BDAC", 2: "CADB", 3: "DBCA", 4: "ACBD", 5: "BADC", 6: "CDAB", 7: "DCBA", 8: "ABDC"}
for n, k in KEYS.items():
    got = "".join(LET[q["pos"]] for q in L[n - 1]["qs"]) + LET[L[n - 1]["deeper"]["q"]["pos"]]
    chk(got == k, "lesson %d key %s should be %s" % (n, got, k))
ukey = "".join(LET[q["pos"]] for q in src["unit"]["qs"])
chk(ukey == "CADBADBCAD", "unit test key %s should be CADBADBCAD" % ukey)
chk(src["unit"]["lessons"] == [1, 2, 3, 4, 5, 6, 7, 8, 8, 4], "unit question lesson links")
chk(len(src["lessons"]) == 8, "8 lessons")
for i, l in enumerate(L):
    chk(all(len(q["no"]) == 3 and all(q["no"]) for q in l["qs"] + [l["deeper"]["q"]]), "lesson %d: every question needs 3 why-not lines" % (i + 1))
    chk(len(l["deeper"]["hands"]["ck"]) == 4, "lesson %d: hands-on checklist needs 4 items" % (i + 1))
chk(sum(1 for l in L if l.get("safety")) == 1 and L[2].get("safety"), "exactly one safety box, in lesson 3")
student = text_of({"l": [{k: v for k, v in l.items() if k != "teacher"} for l in L], "u": src["unit"], "c": {k: v for k, v in src["capstone"].items() if k != "guide"}})
chk("child protection" not in student.lower(), "the child-protection teacher note must not be in student text")

# ---- facts the course states (EU law as the Coach wrote it; sources are in teacher-guide.md Reading) ----
FACTS = {
    "1689": "Regulation (EU) 2024/1689, the EU AI Act",
    "1744": "Regulation (EU) 2026/1744, the Digital Omnibus on AI",
    "2024": "Act published July 2024, in force 1 August 2024",
    "2025": "bans and AI literacy apply 2 February 2025; GPAI rules 2 August 2025",
    "2026": "most rules and Art. 50 from 2 August 2026; new bans 2 December 2026; 'as of December 2026'",
    "2027": "2 August 2027 (older GPAI models); 2 December 2027 (Annex III High-risk after the Omnibus)",
    "2028": "2 August 2028 (Annex I High-risk); rules switch on in stages until 2028",
    "2012": "the Data Privacy Act of 2012",
    "10173": "Republic Act No. 10173, the Data Privacy Act",
    "42001": "ISO/IEC 42001 named in the ISO and NIST links",
    "12": "12 July 2024 (publication day, a wrong option); Art. 12 record-keeping",
    "27": "27 EU member countries; Art. 27 (rights assessment)",
    "35": "EUR 35 million fine tier (Art. 99); EUR 35,000 is the smallest example",
    "35000": "EUR 35,000 or 1% of turnover (SME example)",
    "7.5": "EUR 7.5 million or 1% (incorrect information to authorities)",
    "15": "Articles 9 to 15; EUR 15 million or 3% tier",
    "11": "Art. 11 technical documentation", "13": "Art. 13 transparency", "14": "Art. 14 human oversight; capstone pass mark 14 of 20",
    "18": "age 18 (learners under 18)", "19": "Liza is 19", "20": "capstone scorecard is 20 points",
    "23": "Art. 23 importer and distributor duties", "26": "Art. 26 deployer duties", "43": "Art. 43 conformity assessment", "49": "Art. 49 registration",
    "50": "Art. 50 transparency duties", "51": "Arts. 51 to 55 general-purpose models", "53": "Art. 53 provider duties for GPAI", "55": "Art. 55 systemic-risk duties",
    "56": "Art. 56 Code of Practice", "60": "Art. 3(60) deepfake definition", "63": "Art. 3(63) general-purpose AI model", "85": "Art. 85 complaints",
    "99": "Art. 99 fines", "101": "Art. 101 fines for general-purpose model providers", "112": "Art. 112 review of bans", "113": "Art. 113 entry into force and application",
    "200": "AMA-1 planned cap: 200 answers a day (planned, not live)", "1000": "1,000 users a day (a wrong option in the model-size question)",
    "24": "CSTA 3A-IC-24, 3B-IC-25 tags", "25": "CSTA 3B-IC-25 tag; 10^25 FLOPs", "28": "CSTA 3B-IC-28 tag", "29": "CSTA 3A-IC-29 tag", "30": "CSTA 3A-IC-30 tag",
    "95": "Art. 95 voluntary codes of conduct (sim card S4a)",
}
has(blob, "Regulation (EU) 2024/1689", "1 August 2024", "2 February 2025", "2 August 2025", "2 August 2026", "2 December 2026", "2 August 2027", "2 December 2027", "2 August 2028",
    "EUR 35 million or 7%", "EUR 15 million or 3%", "EUR 7.5 million or 1%", "RA 10173", "Regulation (EU) 2026/1744", "27 member countries")
for k in FACTS:
    A(k)
C.report()
