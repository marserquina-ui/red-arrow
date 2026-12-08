#!/usr/bin/env node
/* Red Arrow College Bridge: EU AI Act course source generator.
   Reads the Coach's files in /workspace/red-arrow-content/eu-ai-act/ (L01-L08.md, capstone.md, unit-test.md,
   teacher-guide.md) and writes scripts/new-courses/bridge/cb-euact.js (course source in the build.js format).
   Every text comes from those files; only step icons, the course blurb and the sim hook are added here.
   Right answers keep the position the files give them (q.pos), so the answer keys in the files hold.
   Usage: node scripts/new-courses/eu-from-md.js [contentDir] */
"use strict";
var fs = require("fs"), path = require("path");
var DIR = process.argv[2] || "/workspace/red-arrow-content/eu-ai-act";
var OUTF = path.join(__dirname, "bridge", "cb-euact.js");
function rd(f) { return fs.readFileSync(path.join(DIR, f), "utf8").replace(/\r/g, ""); }
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function inl(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
function sections(md, re) { /* split on lines matching re (a heading); returns [{h, lines}] */
  var out = [], cur = null;
  md.split("\n").forEach(function (ln) { var m = ln.match(re); if (m) { cur = { h: m[1], m: m, lines: [] }; out.push(cur); } else if (cur) cur.lines.push(ln); });
  return out;
}
function trimLines(a) { return a.map(function (x) { return x.replace(/\s+$/, ""); }); }
function paras(lines) { /* every non-empty line is a paragraph; runs of "- " lines are lists; plain run after a colon line stays paragraphs */
  var html = [], list = null;
  trimLines(lines).forEach(function (ln) {
    if (!ln.trim()) { if (list) { html.push("<ul>" + list.join("") + "</ul>"); list = null; } return; }
    var m = ln.match(/^- (.*)$/);
    if (m) { (list = list || []).push("<li>" + inl(m[1]) + "</li>"); return; }
    if (list) { html.push("<ul>" + list.join("") + "</ul>"); list = null; }
    var pm = ln.match(/^Plain meaning: (.*)$/);
    html.push(pm ? "<p><strong>Plain meaning:</strong> " + inl(pm[1]) + "</p>" : "<p>" + inl(ln) + "</p>");
  });
  if (list) html.push("<ul>" + list.join("") + "</ul>");
  return html.join("");
}
function parseQ(lines, head) { /* lines after the **Qn.** line: options, Why, Why not */
  var opts = [], why = "", no = "", mode = "";
  trimLines(lines).forEach(function (ln) {
    var o = ln.match(/^- ([A-D])\) (.*)$/), w = ln.match(/^Why: (.*)$/), n = ln.match(/^Why not the others: (.*)$/);
    if (o) opts.push({ L: o[1], t: o[2] }); else if (w) why = w[1]; else if (n) no = n[1];
  });
  var right = -1;
  opts.forEach(function (o, i) { var m = o.t.match(/^(.*?)\s*\*\*\(correct\)\*\*$/); if (m) { o.t = m[1]; right = i; } });
  if (opts.length !== 4 || right < 0) throw new Error("bad question: " + head);
  var byL = {}; no.split(" · ").forEach(function (x) { var m = x.match(/^([A-D])\) (.*)$/); if (m) byL[m[1]] = m[2].trim(); });
  var wrong = [], nos = [];
  opts.forEach(function (o, i) { if (i === right) return; wrong.push(o.t); if (!byL[o.L]) throw new Error("missing why-not for " + o.L + " in " + head); nos.push(byL[o.L]); });
  return { q: head, right: opts[right].t, wrong: wrong, why: why, no: nos, pos: right };
}
function talk(lines) { /* "Talk it over ..." block, "Write:" line */
  var L = trimLines(lines).filter(function (x) { return x.trim(); }), i = L.findIndex(function (x) { return /^Talk it over/.test(x); }), w = L.findIndex(function (x) { return /^Write:/.test(x); });
  var qs = L.slice(i + 1, w);
  if (qs.length !== 2) throw new Error("talk it over needs 2 questions");
  return "<p><strong>Talk it over (2 discussion questions):</strong></p><ol><li>" + inl(qs[0]) + "</li><li>" + inl(qs[1]) + "</li></ol><p><strong>Write:</strong> " + inl(L[w].replace(/^Write:\s*(Write:\s*)?/, "")) + "</p>";
}
function rubric(lines) { var on = false, out = []; trimLines(lines).forEach(function (x) { if (/^\*\*Rubric\*\*/.test(x)) on = true; else if (on && /^- /.test(x)) out.push(inl(x.slice(2))); }); return out; }
var ICONS = [[/call|chat|talk|person|question/i, "💬"], [/ban|stop|prohibit/i, "🚫"], [/risk|level|sort|ladder/i, "📊"], [/duty|duties|provider|document|log/i, "📋"], [/label|deepfake|tell|notice|disclos/i, "🏷️"], [/model|general/i, "🧠"], [/role|who|deployer|literacy|rights/i, "👥"], [/fine|enforce|penalt|authority|regulator/i, "🔨"], [/timeline|date|stage|when/i, "📅"], [/career|job|work/i, "🎓"], [/reach|philippines|bind|law/i, "⚖️"], [/read|how to/i, "📖"]];
function icon(h, k) { for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(h)) return ICONS[i][1]; return ["📌", "🔎", "📖", "✅", "💡"][k % 5]; }

/* ---- teacher guide ---- */
var tg = rd("teacher-guide.md"), tsec = sections(tg, /^## (.*)$/), TG = {};
tsec.forEach(function (s) { TG[s.h] = s.lines; });
function field(lines, name) { /* "**Name.** text" on one line, or "**Name.**" then lines until next ** field */
  var out = null;
  for (var i = 0; i < lines.length; i++) {
    var m = lines[i].match(new RegExp("^\\*\\*" + name + "\\.\\*\\*\\s*(.*)$"));
    if (m) { out = []; if (m[1]) out.push(m[1]); for (var j = i + 1; j < lines.length; j++) { if (/^\*\*[A-Z][^*]*\.\*\*/.test(lines[j]) || /^> /.test(lines[j])) break; if (lines[j].trim()) out.push(lines[j]); } break; }
  }
  return out;
}
function teacherFor(n, title) {
  var key = Object.keys(TG).filter(function (k) { return k.indexOf("Lesson " + n + ":") === 0; })[0];
  if (!key) throw new Error("no teacher section for lesson " + n);
  var L = TG[key], goal = field(L, "Goal"), pa = field(L, "Practice answers"), dq = field(L, "Deeper question"), wa = field(L, "Worked answers"), cm = field(L, "Common mistakes"), ex = field(L, "Extension"), rd2 = field(L, "Reading");
  if (!(goal && pa && dq && wa && cm && ex && rd2)) throw new Error("teacher section incomplete for lesson " + n);
  var note = L.filter(function (x) { return /^> /.test(x); }).map(function (x) { return x.slice(2); })[0];
  var ans = "";
  if (note) ans += "<p><strong>Teacher note, not shown to students.</strong> " + inl(note.replace(/^\*\*[^*]*\*\*\s*/, "")) + "</p>";
  ans += "<p><strong>Practice answers:</strong></p><ol>" + pa.map(function (x) { return "<li>" + inl(x.replace(/^\d+\.\s*/, "")) + "</li>"; }).join("") + "</ol><p><strong>Deeper question:</strong> " + inl(dq.join(" ")) + "</p><p><strong>Worked answers:</strong> " + inl(wa.join(" ")) + "</p>";
  return { goal: goal.join(" "), answers: ans, mistakes: cm.map(function (x) { return x.replace(/^- /, ""); }), ext: ex.join(" "), read: rd2.map(function (x) { return { t: x.replace(/^- /, "") }; }) };
}

/* ---- lessons ---- */
var lessons = [], safetyCount = 0;
for (var n = 1; n <= 8; n++) {
  var md = rd("L0" + n + ".md"), lines = md.split("\n"), title = lines[0].replace(/^# Lesson \d+: /, "");
  var meta = md.match(/^Time: ~(\d+) min\. CSTA: ([^\n]*?)\. AI4K12: ([^\n]*?)\.?\s*$/m);
  if (!meta) throw new Error("L" + n + ": no Time/CSTA line");
  var obj = [], oi = lines.findIndex(function (x) { return /^By the end of this lesson you can:/.test(x); });
  for (var i = oi + 1; i < lines.length && lines[i].trim(); i++) obj.push(inl(lines[i].trim()));
  var secs = sections(md, /^## (.*)$/), steps = [], qs = [], L = { title: title, min: meta[1], csta: meta[2].split(/,\s*/), ai4k12: meta[3], obj: obj, steps: steps, qs: qs }, safety = null;
  if (n === 1) { var pn = md.match(/Paper is enough: ([^\n]*)/); L.noteTail = pn[1].trim(); }
  secs.forEach(function (s) {
    var sm = s.h.match(/^Step (\d+): (.*)$/);
    if (sm) {
      var body = s.lines.filter(function (x) { return !/^\*\d+ words\*\s*$/.test(x); }), bq = body.filter(function (x) { return /^> /.test(x); }), rest = body.filter(function (x) { return !/^> /.test(x); });
      if (bq.length) { safety = "<p>" + inl(bq.map(function (x) { return x.slice(2); }).join(" ")) + "</p>"; safetyCount++; }
      steps.push({ icon: icon(sm[2], steps.length), h: sm[2].trim(), t: paras(rest) });
    } else if (s.h === "Practice questions") {
      var txt = s.lines.join("\n"), parts = txt.split(/\n(?=\*\*Q\d+\.\*\*)/).filter(function (x) { return /^\*\*Q\d+\.\*\*/.test(x); });
      parts.forEach(function (p) { var pl = p.split("\n"); qs.push(parseQ(pl.slice(1), pl[0].replace(/^\*\*Q\d+\.\*\*\s*/, ""))); });
    } else if (/^Talk it over and write/.test(s.h)) { L.written = { p: talk(s.lines), ck: rubric(s.lines) }; }
    else if (/^Go deeper: /.test(s.h)) {
      var hq = s.lines.findIndex(function (x) { return /^\*\*Harder question\.\*\*/.test(x); });
      L.deeper = { concept: { h: s.h.replace(/^Go deeper: /, "").replace(/^'(.*)'$/, "$1"), t: paras(s.lines.slice(0, hq)) },
        q: parseQ(s.lines.slice(hq + 1), s.lines[hq].replace(/^\*\*Harder question\.\*\*\s*/, "")) };
    } else if (/^Hands-on/.test(s.h)) {
      var ci = s.lines.findIndex(function (x) { return /^\*\*Checklist\*\*/.test(x); });
      L.hands = { h: s.h.replace(/^Hands-on\s*/, ""), t: paras(s.lines.slice(0, ci)), ck: s.lines.slice(ci + 1).filter(function (x) { return /^- \[ \] /.test(x); }).map(function (x) { return inl(x.replace(/^- \[ \] /, "")); }) };
    }
  });
  if (safety) L.safety = safety;
  L.deeper.hands = L.hands; delete L.hands;
  L.teacher = teacherFor(n, title);
  lessons.push(L);
}

/* ---- unit test ---- */
var um = rd("unit-test.md"), uparts = um.split(/\n(?=\*\*Q\d+\*\* \(from lesson \d+\)\.)/).filter(function (x) { return /^\*\*Q\d+\*\*/.test(x); }), uq = [], ul = [];
uparts.forEach(function (p) { var pl = p.split("\n"), m = pl[0].match(/^\*\*Q\d+\*\* \(from lesson (\d+)\)\. (.*)$/); ul.push(+m[1]); uq.push(parseQ(pl.slice(1), m[2])); });
if (uq.length !== 10) throw new Error("unit test needs 10 questions");
var uintro = um.match(/^One question per screen\. (.*)$/m)[1];

/* ---- capstone ---- */
var cm = rd("capstone.md"), csec = sections(cm, /^## (.*)$/), cap = { title: cm.split("\n")[0].replace(/^# /, ""), sec: [], written: null };
function listFrom(lines, afterRe) { /* plain lines become list items (Deliverables, Ask Mar facts) */ return lines; }
csec.forEach(function (s) {
  if (s.h === "What you will do") {
    var L2 = trimLines(s.lines), html = [], facts = L2.findIndex(function (x) { return /^Use only what is true about Ask Mar today:/.test(x); }), items = [];
    for (var i = 0; i < L2.length; i++) {
      if (!L2[i].trim()) continue;
      if (facts >= 0 && i > facts && L2[i].trim() && L2.slice(facts + 1, i).every(function (x) { return x.trim(); })) { items.push("<li>" + inl(L2[i]) + "</li>"); if (!L2[i + 1] || !L2[i + 1].trim()) { html.push("<ul>" + items.join("") + "</ul>"); items = []; } continue; }
      html.push("<p>" + inl(L2[i]) + "</p>");
    }
    cap.sec.push({ h: "What you will do", t: html.join("") });
  } else if (s.h === "Pick a path") {
    var subs = sections(s.lines.join("\n"), /^### (.*)$/);
    cap.sec.push({ h: "Pick a path", t: "", sub: subs.map(function (u) { return { h: u.h, t: paras(u.lines) }; }) });
  } else if (s.h === "Deliverables") {
    cap.sec.push({ h: "Deliverables", t: "<ul>" + trimLines(s.lines).filter(function (x) { return x.trim(); }).map(function (x) { return "<li>" + inl(x) + "</li>"; }).join("") + "</ul>" });
  } else if (/^Scorecard/.test(s.h)) {
    var rows = trimLines(s.lines).filter(function (x) { return x.trim(); }), th = rows[0].replace(/^\|\s*/, "").split("|").map(function (x) { return x.trim(); }).filter(Boolean);
    var tr = rows.slice(1).map(function (x) { var c = x.replace(/^\s*\|\s*/, "").split("|").map(function (y) { return y.trim(); }); return "<tr><td>" + inl(c[0]) + "</td><td>" + inl(c[1]) + "</td></tr>"; });
    cap.sec.push({ h: s.h, t: "<table><tr><th>" + th[0] + "</th><th>" + th[1] + "</th></tr>" + tr.join("") + "</table>" });
  } else if (/^Written box/.test(s.h)) {
    cap.written = { p: talk(s.lines), ck: rubric(s.lines) };
  }
});
var ag = tg.split("\n"), agi = ag.findIndex(function (x) { return /^## Capstone answer guide/.test(x); });
cap.guide = ag.slice(agi + 1).filter(function (x) { return x.trim(); }).join(" ");

var course = {
  id: "cb-euact", group: "AI, ethics and the law", title: "The EU AI Act",
  blurb: "How the European Union regulates AI and why it can reach a job in Pangasinan: the four risk levels, banned practices, High-risk duties, labels for chatbots and deepfakes, general-purpose models, roles, fines and the timeline, with Red Arrow Hub's own Ask Mar as the running example. Ends with careers in AI compliance.",
  noteTail: lessons[0].noteTail, needsPanelLine: true, fixedKeys: true, sim: { external: true }, lessons: lessons, capstone: cap, unit: { intro: "<p>Pass with 8 of 10. " + uintro + "</p>", qs: uq, lessons: ul }
};
delete lessons[0].noteTail;
fs.writeFileSync(OUTF, "/* GENERATED by scripts/new-courses/eu-from-md.js from red-arrow-content/eu-ai-act/*.md. Edit those files, then rerun the generator and build.js. */\n\"use strict\";\nmodule.exports = " + JSON.stringify(course, null, 1) + ";\n");
console.log("wrote " + OUTF + ": " + lessons.length + " lessons, " + lessons.reduce(function (a, l) { return a + l.qs.length + 1; }, 0) + " practice+deeper questions, " + uq.length + " unit questions, " + safetyCount + " safety box(es)");
