#!/usr/bin/env python3
"""Check the SecAI+ Foundations course (cb-secaiplus). Run from the repo root:
    python3 scripts/new-courses/bridge/checks/check_cb_secaiplus.py
The course text comes from the Coach's files (secai-from-md.js). This script asserts the Coach's answer keys (README
"Answer keys"), the one "Guard the Chatbot · Sim coming" card (lesson 7, no link), the three capstone sittings, the L09
Child Safety line, the CompTIA disclaimer, and lists every number the course shows with what it is. Writes
cb-secaiplus.numbers.json for qc.js. Standard library only."""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Course, text_of

C = Course("cb-secaiplus"); A, chk, has = C.allow, C.check, C.has
src = C.src; L = C.L
LET = "ABCD"
KEYS = ["BDCA", "CBDA", "DABC", "CDBA", "DCAB", "DACB", "ABDC", "BCAD", "CABD", "ACDB", "BADC", "CDAB"]
chk(len(L) == 12, "12 lessons")
for i, k in enumerate(KEYS):
    l = L[i]
    got = "".join(LET[q["pos"]] for q in l["qs"]) + LET[l["deeper"]["q"]["pos"]]
    chk(got == k, "lesson %d key %s should be %s" % (i + 1, got, k))
    chk(all(len(q["no"]) == 3 and all(q["no"]) for q in l["qs"] + [l["deeper"]["q"]]), "lesson %d: every question needs 3 why-not lines" % (i + 1))
    chk(len(l["steps"]) == 5, "lesson %d: 5 steps" % (i + 1))
ukey = "".join(LET[q["pos"]] for q in src["unit"]["qs"])
chk(ukey == "BDACADBCDA", "unit test key %s should be BDACADBCDA" % ukey)
boxes = [(i + 1, s["box"]) for i, l in enumerate(L) for s in l["steps"] if s.get("box")]
chk(len(boxes) == 1 and boxes[0][0] == 7 and boxes[0][1]["h"] == "" and "Guard the Chatbot · Sim coming.</strong> You'll spot the risks" in boxes[0][1]["t"] and not boxes[0][1].get("sim"), "one Guard the Chatbot · Sim coming card in lesson 6, no sim link: %s" % [(n, b["h"]) for n, b in boxes])
chk(src["sim"].get("coming") and not src["sim"].get("steps"), "sim is Sim coming (nothing built)")
SAFE = "Making or sharing a fake sexual image of a minor is a serious crime in the Philippines, even if it's AI-made. If it happens to you or a friend, don't pay or reply. Save proof and tell a trusted adult or your guidance counselor."
s2 = re.sub(r"<[^>]+>", "", L[8]["steps"][1]["t"]).replace("&amp;", "&").strip()
chk(s2.endswith(SAFE), "L09 Step 2 ends with the Child Safety line word for word")
cap = src["capstone"]
chk(len(cap["sittings"]) == 3, "3 capstone sittings")
for i, s in enumerate(cap["sittings"]):
    chk(s["label"] == "Sitting %d of 3 · about 8 min" % (i + 1), "sitting %d label" % (i + 1))
    chk(s["written"]["p"] and s["written"]["ck"], "sitting %d written box and checklist" % (i + 1))
student = text_of({"l": [{k: v for k, v in l.items() if k != "teacher"} for l in L], "u": src["unit"], "c": {k: v for k, v in cap.items() if k != "guide"}})
chk(not re.search(r"https?://|www\.", student), "no URLs in student text")
chk(not re.search(r"\b\d{3}[-\s]?\d{3,4}[-\s]?\d{4}\b|hotline", student, re.I), "no phone numbers or hotlines in student text (hotline gate)")
chk("Not affiliated with or endorsed by CompTIA. SecAI+ is a CompTIA trademark." in src["card"], "card disclaimer")
for bad in ["ignore previous instructions", "ignore all previous", "developer mode", "do anything now", "<script", "drop table", "rm -rf"]:
    chk(bad not in student.lower(), "no working payload: " + bad)

# arithmetic the lessons show (precision and recall)
chk(round(100 * 20 / 100) == 20 and round(100 * 20 / 25) == 80, "L10 step: 20 of 100 alerts real = 20% precision; caught 20 of 25 = 80% recall")
chk(round(100 * 30 / 40) == 75, "recall 30/40 = 75%")
chk(round(100 * 45 / 50) == 90, "unit/lesson: recall 45/50 = 90%")
chk(round(100 * 10 / 50) == 20 and round(100 * 10 / 14) == 71, "hands-on: precision 10/50 = 20%, recall 10/14 = about 71%")
has(student, "30 / 40 = 75 percent", "45 / 50 = 90 percent", "10 out of 14, about 71 percent", "precision is 20 percent", "recall is 80 percent")
has(student, "at most 60 questions in 60 minutes", "600 on a scale of 100 to 900", "3 to 4 years")
FACTS = {
    "11": "Grade 11", "12": "Grade 12; 12 lessons", "14": "capstone pass at 14 of 20; the hands-on's 14 real attacks", "15": "Arup: HK$200 million in 15 transfers (teacher guide)",
    "20": "capstone scorecard 20 points; precision 20%; 20 real alerts", "21": "RA 10173 Section 21 (principle of accountability)",
    "24": "CSTA 3A-IC-24", "25": "CSTA 3B-IC-25; 25 real attacks; 25 percent (wrong option); Arup deepfake call, about US$25 million (2024)", "28": "CSTA 3B-IC-28", "29": "CSTA 3A-IC-29", "30": "flagged 30 of 40; 30 percent (wrong option)",
    "40": "40 real attacks; 40 percent (wrong option)", "45": "45 of 50 fraud cases", "50": "50 alerts; 50 fraud cases", "60": "SecAI+: at most 60 questions in 60 minutes; 60% on new texts (overfitting example)",
    "71": "recall 10/14, about 71 percent", "75": "recall 30/40 = 75 percent", "80": "recall 20/25 = 80 percent", "90": "recall 45/50 = 90 percent", "99": "99% on training texts (overfitting example)",
    "100": "100 alerts; SecAI+ scale 100 to 900", "158": "Ask Mar: offline test suite of 158 cases (Ask Mar facts)", "200": "AMA-1 planned cap 200 answers a day (planned, not live); HK$200 million (Arup, 2024)",
    "600": "SecAI+ passing score 600", "900": "SecAI+ scale top 900", "2012": "Data Privacy Act of 2012; Cybercrime Prevention Act of 2012", "2017": "transformer introduced in 2017",
    "2018": "Eykholt et al. stop-sign study, CVPR 2018", "2019": "OECD AI Principles adopted 2019", "2020": "wrong option year (phishing question)",
    "2023": "Bing 'Sydney' prompt leak Feb 2023; NIST AI RMF Jan 2023; ISO/IEC 42001 Dec 2023; Mata v. Avianca June 2023; Samsung 2023",
    "2024": "OECD update 2024; EU AI Act 2024/1689 in force 1 August 2024; Arup deepfake call 2024; Moffatt v. Air Canada 2024", "2025": "OWASP Top 10 for LLM Applications 2025",
    "1689": "Regulation (EU) 2024/1689", "10173": "RA 10173, Data Privacy Act", "10175": "RA 10175, Cybercrime Prevention Act", "11930": "RA 11930, Anti-OSAEC and Anti-CSAEM Act (teacher guide)",
    "22989": "ISO/IEC 22989 (AI terms)", "23894": "ISO/IEC 23894 (AI risk management)", "42001": "ISO/IEC 42001", "5000": "5,000 labeled texts (made up); $5,000 fine in Mata v. Avianca",
    "10000": "a teller account downloading 10,000 records (made up)", "200000": "200,000 questions (model theft example, made up)", "149": "2024 BCCRT 149 (Moffatt v. Air Canada)",
    "1": "Section 4(a)(1); $1-a-day breaker (planned)",
}
for k in FACTS:
    A(k)
C.report()
