#!/usr/bin/env node
/* Red Arrow Certification: SecAI+ Foundations course source generator (cb-secaiplus).
   Reads the Coach's files in /workspace/red-arrow-content/secai/ (README.md, L01 ... L12.md, capstone.md, unit-test.md,
   teacher-guide.md) and writes scripts/new-courses/bridge/cb-secaiplus.js (course source in the build.js format).
   No wording is changed: lesson, capstone, unit-test and teacher text all come from those files. Added here: step icons,
   the "Sim coming" box text and the card lines read from README.md ("Course card (for the build)").
   Right answers keep the position the files give them (q.pos), so the answer keys in the files hold.
   Sims: a "Sim slot (Domain N): \"Name\"" line in a lesson becomes one "Name · Sim coming" box on that lesson's last step
   (no link, no sim page). v2 sims have no slot line, so they get no card.
   Usage: node scripts/new-courses/secai-from-md.js [contentDir] */
"use strict";
var fs = require("fs"), path = require("path");
var DIR = process.argv[2] || "/workspace/red-arrow-content/secai";
var OUTF = path.join(__dirname, "bridge", "cb-secaiplus.js");
var NL = 12, FILES = []; for (var f0 = 1; f0 <= NL; f0++) FILES.push("L" + (f0 < 10 ? "0" : "") + f0);
function rd(f) { return fs.readFileSync(path.join(DIR, f), "utf8").replace(/\r/g, ""); }
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function inl(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
function sections(md, re) { var out = [], cur = null; md.split("\n").forEach(function (ln) { var m = ln.match(re); if (m) { cur = { h: m[1], m: m, lines: [] }; out.push(cur); } else if (cur) cur.lines.push(ln); }); return out; }
function trimLines(a) { return a.map(function (x) { return x.replace(/\s+$/, ""); }); }
function cells(r) { return r.replace(/^\s*\|\s*/, "").replace(/\s*\|\s*$/, "").split("|").map(function (x) { return x.trim(); }); }
function table(rows) { var c = rows.map(cells);
  return "<table><tr>" + c[0].map(function (x) { return "<th>" + inl(x) + "</th>"; }).join("") + "</tr>" + c.slice(1).map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + inl(x) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>"; }
function paras(lines) {
  var html = [], list = null, tb = null;
  function flush() { if (list) { html.push("<ul>" + list.join("") + "</ul>"); list = null; } if (tb) { html.push(table(tb)); tb = null; } }
  trimLines(lines).forEach(function (ln) {
    if (!ln.trim()) { flush(); return; }
    if (/^\s*\|/.test(ln)) { if (list) flush(); (tb = tb || []).push(ln); return; }
    var m = ln.match(/^- (.*)$/);
    if (m) { if (tb) flush(); (list = list || []).push("<li>" + inl(m[1]) + "</li>"); return; }
    flush();
    var pm = ln.match(/^Plain meaning: (.*)$/), hm = ln.match(/^\*\*([^*]+)\*\*$/), fm = ln.match(/^(True today|Planned, not live[^:]*):\s*(.*)$/);
    html.push(pm ? "<p><strong>Plain meaning:</strong> " + inl(pm[1]) + "</p>" : hm ? "<h3>" + inl(hm[1]) + "</h3>" : fm ? "<p><strong>" + inl(fm[1]) + ":</strong>" + (fm[2] ? " " + inl(fm[2]) : "") + "</p>" : "<p>" + inl(ln) + "</p>");
  });
  flush(); return html.join("");
}
function parseQ(lines, head) {
  var opts = [], why = "", no = "";
  trimLines(lines).forEach(function (ln) {
    var o = ln.match(/^- ([A-D])\) (.*)$/), w = ln.match(/^Why: (.*)$/), n = ln.match(/^Why not the others: (.*)$/);
    if (o) opts.push({ L: o[1], t: o[2] }); else if (w) why = w[1]; else if (n) no = n[1];
  });
  var right = -1;
  opts.forEach(function (o, i) { var m = o.t.match(/^(.*?)\s*\*\*\(correct\)\*\*$/); if (m) { o.t = m[1]; right = i; } });
  if (opts.length !== 4 || right < 0) throw new Error("bad question: " + head);
  var byL = {}; no.split(" · ").forEach(function (x) { var m = x.match(/^([A-D])\) (.*)$/); if (m) byL[m[1]] = m[2].trim(); });
  var wrong = [], nos = [];
  opts.forEach(function (o, i) { if (i === right) return; wrong.push(inl(o.t)); if (!byL[o.L]) throw new Error("missing why-not for " + o.L + " in " + head); nos.push(inl(byL[o.L])); });
  return { q: inl(head), right: inl(opts[right].t), wrong: wrong, why: inl(why), no: nos, pos: right };
}
function rubric(lines, label) { var on = false, out = []; trimLines(lines).forEach(function (x) { if (new RegExp("^\\*\\*" + label + "\\*\\*").test(x)) on = true; else if (on && /^- /.test(x)) out.push(inl(x.slice(2).replace(/^\[ \] /, ""))); else if (on && /^\*\*/.test(x)) on = false; }); return out; }
var ICONS = [[/threat|model(ing)?\b|owasp|atlas/i, "🗺"], [/inject|prompt/i, "💉"], [/poison|theft|steal|fool|leak|attack/i, "🎯"], [/guardrail|gateway|filter|limit|control/i, "🚧"],
  [/encrypt|secret|key|access|cloud|run/i, "🔐"], [/soc|alert|log|monitor|detect/i, "📈"], [/deepfake|phish|imperson|malware|attacker/i, "🎭"], [/human|approval|automat|agent|loop/i, "🧑‍⚖️"],
  [/govern|policy|law|comply|compliance|risk/i, "🏛"], [/role|career|exam|road|job/i, "🎓"], [/data|train|rag|embed/i, "🗃️"], [/ai|learn|language|transformer/i, "🧠"]];
function icon(h, k) { for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(h)) return ICONS[i][1]; return ["📌", "🔎", "📖", "✅", "💡"][k % 5]; }

/* card lines (README "Course card (for the build)") */
var readme = rd("README.md"), cardSec = sections(readme, /^## (.*)$/).filter(function (s) { return /^Course card/.test(s.h); })[0];
if (!cardSec) throw new Error("README.md: no Course card section");
var CARD = {}; trimLines(cardSec.lines).forEach(function (x) { var m = x.match(/^- \*\*([^*:]+):\*\*\s*(.*)$/); if (m) CARD[m[1].trim()] = m[2].trim(); });
["Label", "Line under the label", "Audience line", "Consent line", "Disclaimer"].forEach(function (k) { if (!CARD[k]) throw new Error("README.md card: missing " + k); });

/* teacher guide */
var tg = rd("teacher-guide.md"), tsec = sections(tg, /^## (.*)$/), TG = {};
tsec.forEach(function (s) { var m = s.h.match(/\[(L\d+)\]\s*$/); if (m) TG[m[1]] = s.lines; else if (/^Capstone answer guide/.test(s.h)) TG.cap = s.lines; });
var STD = ["Goal", "Practice answers", "Deeper question", "Worked answers", "Common mistakes", "Extension", "Reading"];
function fields(lines) { /* every "**Name.** text" field with its following lines */
  var out = {}, order = [], cur = null;
  lines.forEach(function (ln) { var m = ln.match(/^\*\*([^*]+?)\.\*\*\s*(.*)$/); if (m) { cur = m[1]; out[cur] = m[2] ? [m[2]] : []; order.push(cur); } else if (cur && ln.trim() && !/^> /.test(ln)) out[cur].push(ln); });
  out._order = order; return out;
}
function teacherFor(key) {
  var L = TG[key]; if (!L) throw new Error("no teacher section for " + key);
  var F = fields(L); STD.forEach(function (k) { if (!F[k]) throw new Error("teacher section " + key + " has no " + k); });
  var ans = "";
  L.filter(function (x) { return /^> /.test(x); }).forEach(function (x) { ans += "<p><strong>Teacher note, not shown to students.</strong> " + inl(x.slice(2).replace(/^\*\*[^*]*\*\*\s*/, "")) + "</p>"; });
  F._order.filter(function (k) { return STD.indexOf(k) < 0; }).forEach(function (k) { ans += "<p><strong>" + inl(k) + ".</strong> " + inl(F[k].join(" ")) + "</p>"; });
  ans += "<p><strong>Practice answers:</strong></p><ol>" + F["Practice answers"].map(function (x) { return "<li>" + inl(x.replace(/^\d+\.\s*/, "")) + "</li>"; }).join("") + "</ol><p><strong>Deeper question:</strong> " + inl(F["Deeper question"].join(" ")) + "</p><p><strong>Worked answers:</strong> " + inl(F["Worked answers"].join(" ")) + "</p>";
  return { goal: F.Goal.join(" "), answers: ans, mistakes: F["Common mistakes"].map(function (x) { return x.replace(/^- /, ""); }), ext: F.Extension.join(" "),
    read: F.Reading.map(function (x) { return { t: x.replace(/^- /, "").replace(/\s*https?:\/\/\S+/g, "").replace(/[\s(:,–-]+$/, "") }; }) };
}

var lessons = [], simSlots = [];
FILES.forEach(function (f, idx) {
  var n = idx + 1, md = rd(f + ".md"), lines = md.split("\n"), t0 = lines[0].match(/^# Lesson (\d+) of (\d+): (.*)$/);
  if (!t0 || +t0[1] !== n || +t0[2] !== NL) throw new Error(f + ": heading should say Lesson " + n + " of " + NL);
  var meta = md.match(/^Time: ~(\d+) min\. CY0-001 objectives: ([^\n]*?)\. CSTA: ([^\n]*?)\.(?: AI4K12: ([^\n]*?)\.?)?\s*$/m); if (!meta) throw new Error(f + ": no Time/objectives/CSTA line");
  var obj = [], oi = lines.findIndex(function (x) { return /^By the end of this lesson you can:/.test(x); });
  for (var i = oi + 1; i < lines.length && lines[i].trim(); i++) obj.push(inl(lines[i].trim()));
  var steps = [], qs = [], L = { title: t0[3], min: meta[1], cy0: meta[2], csta: meta[3].split(/,\s*/), obj: obj, steps: steps, qs: qs }, gd1 = null, slot = null;
  if (meta[4]) L.ai4k12 = meta[4];
  if (n === 1) { var pn = md.match(/Paper is enough: ([^\n]*)/); L.noteTail = pn[1].trim(); }
  sections(md, /^## (.*)$/).forEach(function (s) {
    var keep = s.lines.filter(function (x) { var sm2 = x.match(/^Sim slot \(Domain (\d)(?:,[^)]*)?\): "([^"]+)"/); if (sm2) { slot = { domain: +sm2[1], name: sm2[2] }; return false; } return true; });
    var sm = s.h.match(/^Step (\d+): (.*)$/);
    if (sm) { var body = keep.filter(function (x) { return !/^\*\d+ words\*\s*$/.test(x); }); steps.push({ icon: icon(sm[2], steps.length), h: sm[2].trim(), t: paras(body) }); }
    else if (s.h === "Practice questions") {
      keep.join("\n").split(/\n(?=\*\*Q\d+\.\*\*)/).filter(function (x) { return /^\*\*Q\d+\.\*\*/.test(x); }).forEach(function (p) { var pl = p.split("\n"); qs.push(parseQ(pl.slice(1), pl[0].replace(/^\*\*Q\d+\.\*\*\s*/, ""))); });
    } else if (/^Talk it over and write/.test(s.h)) {
      var T = trimLines(keep), a = T.findIndex(function (x) { return /^\*\*GD1\.\*\*/.test(x); }), b = T.findIndex(function (x) { return /^\*\*GD2\.\*\*/.test(x); }), w = T.findIndex(function (x) { return /^Write:/.test(x); });
      if (a < 0 || b < 0 || w < 0) throw new Error(f + ": Talk it over needs GD1, GD2 and Write");
      gd1 = parseQ(T.slice(a + 1, b), T[a].replace(/^\*\*GD1\.\*\*\s*/, ""));
      L.written = { p: "<p><strong>Talk it over (2 discussion questions):</strong></p><ol><li>" + gd1.q + "</li><li>" + inl(T[b].replace(/^\*\*GD2\.\*\*\s*/, "")) + "</li></ol><p><strong>Write:</strong> " + inl(T[w].replace(/^Write:\s*/, "")) + "</p>", ck: rubric(keep, "Rubric") };
    } else if (/^Go deeper: /.test(s.h)) { L.deeper = { concept: { h: s.h.replace(/^Go deeper: /, ""), t: paras(keep) } }; }
    else if (/^Hands-on/.test(s.h)) {
      var ci = keep.findIndex(function (x) { return /^\*\*Check yourself\*\*/.test(x); });
      L.hands = { h: s.h.replace(/^Hands-on\s*/, ""), t: paras(keep.slice(0, ci)), ck: keep.slice(ci + 1).filter(function (x) { return /^- /.test(x); }).map(function (x) { return inl(x.replace(/^- (\[ \] )?/, "")); }) };
    }
  });
  if (steps.length !== 5 || qs.length !== 3 || !gd1 || !L.deeper || !L.hands || !L.written) throw new Error(f + ": needs 5 steps, 3 questions, GD1, Go deeper, Hands-on and Write");
  if (slot) { simSlots.push({ lesson: n, domain: slot.domain, name: slot.name });
    steps[steps.length - 1].box = { h: "", t: "<p><strong>Guard the Chatbot · Sim coming.</strong> You'll spot the risks to a pretend chatbot and pick the defense for each.</p>" }; /* card text from the Sim Designer (Dec 8): "Guard the Chatbot · Sim coming. You'll spot the risks to a pretend chatbot and pick the defense for each." */ }
  L.deeper.q = gd1; L.deeper.hands = L.hands; delete L.hands;
  L.teacher = teacherFor(f);
  lessons.push(L);
});

var um = rd("unit-test.md"), uq = [], ul = [];
um.split(/\n(?=\*\*Q\d+\*\* \(from lessons? )/).filter(function (x) { return /^\*\*Q\d+\*\*/.test(x); }).forEach(function (p) {
  var pl = p.split("\n"), m = pl[0].match(/^\*\*Q\d+\*\* \(from lessons? (\d+)[^)]*\)\. (.*)$/); ul.push(+m[1]); uq.push(parseQ(pl.slice(1).filter(function (x) { return !/^Build note/.test(x); }), m[2])); });
if (uq.length !== 10) throw new Error("unit test needs 10 questions");
var pm8 = um.match(/Pass mark: (\d+)\/10/); if (!pm8 || pm8[1] !== "8") throw new Error("unit test pass mark should be 8/10");
var uintro = um.match(/^One question per screen[^\n]*?"\. ([^\n]*)$/m); if (!uintro) throw new Error("unit test: no intro line");

var cm = rd("capstone.md"), csec = sections(cm, /^## (.*)$/), cap = { title: cm.split("\n")[0].replace(/^# /, ""), sec: [], sittings: [] };
csec.forEach(function (s) {
  var sm = s.h.match(/^Sitting (\d) of (\d): (.*) \(about (\d+) min\)$/);
  if (sm) {
    var L2 = trimLines(s.lines), wi = L2.findIndex(function (x) { return /^\*\*Written box/.test(x); }), body = L2.slice(0, wi), rc = body.find(function (x) { return /^\*\*Recap\.\*\*/.test(x); });
    var rest = body.filter(function (x) { return x !== rc; }), W = L2.slice(wi + 1);
    var talk = W.filter(function (x) { return /^Talk it over:/.test(x); })[0], wr = W.filter(function (x) { return /^Write:/.test(x); })[0];
    var note = W.filter(function (x) { return /^Saved on this phone/.test(x); })[0];
    if (!(rc && talk && wr && note)) throw new Error("sitting " + sm[1] + " incomplete");
    cap.sittings.push({ n: +sm[1], label: "Sitting " + sm[1] + " of " + sm[2] + " · about " + sm[4] + " min", name: sm[3], recap: "<p><strong>Recap:</strong> " + inl(rc.replace(/^\*\*Recap\.\*\*\s*/, "")) + "</p>", t: paras(rest),
      written: { p: "<p><strong>Talk it over:</strong> " + inl(talk.replace(/^Talk it over:\s*/, "")) + "</p><p><strong>Write:</strong> " + inl(wr.replace(/^Write:\s*/, "")) + "</p>", ck: rubric(W, "Check yourself") } });
  } else if (s.h === "What you will do" || s.h === "How each sitting works") cap.sec.push({ h: s.h, t: paras(s.lines) });
  else if (/^Scorecard/.test(s.h)) { var rows = trimLines(s.lines).filter(function (x) { return x.trim(); }), sc = rows.filter(function (x) { return /^\s*\|/.test(x); }), intro = rows.filter(function (x) { return !/^\s*\|/.test(x); });
    cap.sec.push({ h: s.h, late: true, t: intro.map(function (x) { return "<p>" + inl(x) + "</p>"; }).join("") + table(sc) }); }
  else if (s.h === "Deliverables") cap.sec.push({ h: s.h, late: true, t: "<ul>" + trimLines(s.lines).filter(function (x) { return x.trim(); }).map(function (x) { return "<li>" + inl(x.replace(/^- /, "")) + "</li>"; }).join("") + "</ul>" });
});
if (cap.sittings.length < 3) throw new Error("capstone needs its sittings");
cap.min = cap.sittings.length * 8;
cap.guide = (TG.cap || []).filter(function (x) { return /^- /.test(x); }).map(function (x) { return x.replace(/^- /, "").replace(/\*\*/g, ""); }).join(" ");
if (!cap.guide) throw new Error("teacher guide: no Capstone answer guide");

/* Work-experience line: put back on the card by the Coach (Dec 8); not in the source README's card section */
var WORK = "CompTIA recommends IT and security work experience before the real exam.";
var card = [CARD["Line under the label"], CARD["Audience line"], CARD["Work-experience line"] || WORK, CARD["Consent line"], CARD.Disclaimer].join(" ");
var course = { id: "cb-secaiplus", group: "Certification", title: "SecAI+ Foundations",
  blurb: card, card: card, cardLabel: CARD.Label,
  /* Room card spec (Dec 8, UX + Child Safety): short card text, and a closed "Before the real exam" expander with the consent line first */
  cardShort: "Best after Courses 1\u20133. For Grade 11\u201312 and teachers. Prepares you for CompTIA SecAI+; it doesn't certify you.",
  exam: { label: "Before the real exam \u00b7 under\u00a018? Read this", lines: [CARD["Consent line"], CARD["Work-experience line"] || WORK, CARD.Disclaimer] },
  noteTail: lessons[0].noteTail, fixedKeys: true, sim: { coming: true, slots: simSlots }, lessons: lessons, capstone: cap,
  unit: { intro: "<p>Pass with 8 of 10. " + inl(uintro[1]) + "</p>", qs: uq, lessons: ul } };
delete lessons[0].noteTail;
fs.writeFileSync(OUTF, "/* GENERATED by scripts/new-courses/secai-from-md.js from red-arrow-content/secai/*.md. Edit those files, then rerun the generator and build.js. */\n\"use strict\";\nmodule.exports = " + JSON.stringify(course, null, 1) + ";\n");
console.log("wrote " + OUTF + ": " + lessons.length + " lessons, " + cap.sittings.length + " capstone sittings, " + uq.length + " unit questions, sim slots: " + JSON.stringify(simSlots));
