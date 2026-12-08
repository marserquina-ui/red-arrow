#!/usr/bin/env node
/* Red Arrow College Bridge: NIST AI RMF course source generator.
   Reads the Coach's files in /workspace/red-arrow-content/nist-ai-rmf/ (L01 ... L08.md with the a/b files, capstone.md,
   unit-test.md, teacher-guide.md) and writes scripts/new-courses/bridge/cb-nist.js (course source in the build.js format).
   No wording is changed: every text comes from those files. Added here: step icons, the course blurb and the sim hook.
   Right answers keep the position the files give them (q.pos), so the answer keys in the files hold.
   Usage: node scripts/new-courses/nist-from-md.js [contentDir] */
"use strict";
var fs = require("fs"), path = require("path");
var DIR = process.argv[2] || "/workspace/red-arrow-content/nist-ai-rmf";
var OUTF = path.join(__dirname, "bridge", "cb-nist.js");
var FILES = ["L01", "L02a", "L02b", "L03", "L04", "L05", "L06", "L07a", "L07b", "L08"];
var SIMBOX = { L03: 1, L04: 1, L05: 1, L06: 1, L08: 1 }; /* README: Try it in the sim boxes are in Lessons 4, 5, 6, 7 and 10 */
function rd(f) { return fs.readFileSync(path.join(DIR, f), "utf8").replace(/\r/g, ""); }
function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function inl(s) { return esc(s).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
function sections(md, re) { var out = [], cur = null; md.split("\n").forEach(function (ln) { var m = ln.match(re); if (m) { cur = { h: m[1], m: m, lines: [] }; out.push(cur); } else if (cur) cur.lines.push(ln); }); return out; }
function trimLines(a) { return a.map(function (x) { return x.replace(/\s+$/, ""); }); }
function table(rows) { var c = rows.map(function (r) { return r.replace(/^\s*\|\s*/, "").replace(/\s*\|\s*$/, "").split("|").map(function (x) { return x.trim(); }); });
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
  opts.forEach(function (o, i) { if (i === right) return; wrong.push(o.t); if (!byL[o.L]) throw new Error("missing why-not for " + o.L + " in " + head); nos.push(byL[o.L]); });
  return { q: head, right: opts[right].t, wrong: wrong, why: why, no: nos, pos: right };
}
function rubric(lines, label) { var on = false, out = []; trimLines(lines).forEach(function (x) { if (new RegExp("^\\*\\*" + label + "\\*\\*").test(x)) on = true; else if (on && /^- /.test(x)) out.push(inl(x.slice(2).replace(/^\[ \] /, ""))); else if (on && /^\*\*/.test(x)) on = false; }); return out; }
var ICONS = [[/risk|harm|map/i, "🗺"], [/govern|owner|charge|policy|rule/i, "🏛"], [/measure|test|check/i, "📏"], [/manage|respond|response|plan/i, "🛠"], [/trust|valid|safe|secure|account|transparent|explain|privacy|fair/i, "🔎"], [/profile|crosswalk|playbook|tool/i, "📋"], [/career|job|work|grc/i, "🎓"], [/generative|genai|confab|content/i, "💬"], [/what|why|overview|harm|framework|function/i, "🧭"]];
function icon(h, k) { for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(h)) return ICONS[i][1]; return ["📌", "🔎", "📖", "✅", "💡"][k % 5]; }

var tg = rd("teacher-guide.md"), tsec = sections(tg, /^## (.*)$/), TG = {};
tsec.forEach(function (s) { var m = s.h.match(/\[(L\d+[ab]?)\]\s*$/); if (m) TG[m[1]] = s.lines; else if (/^Capstone/.test(s.h)) TG.cap = s.lines; });
function field(lines, name) {
  var out = null;
  for (var i = 0; i < lines.length; i++) {
    var m = lines[i].match(new RegExp("^\\*\\*" + name + "\\.\\*\\*\\s*(.*)$"));
    if (m) { out = []; if (m[1]) out.push(m[1]); for (var j = i + 1; j < lines.length; j++) { if (/^\*\*[A-Z][^*]*\.\*\*/.test(lines[j]) || /^> /.test(lines[j])) break; if (lines[j].trim()) out.push(lines[j]); } break; }
  }
  return out;
}
function teacherFor(key) {
  var L = TG[key]; if (!L) throw new Error("no teacher section for " + key);
  var goal = field(L, "Goal"), pa = field(L, "Practice answers"), dq = field(L, "Deeper question"), wa = field(L, "Worked answers"), cm = field(L, "Common mistakes"), ex = field(L, "Extension"), rd2 = field(L, "Reading");
  if (!(goal && pa && dq && wa && cm && ex && rd2)) throw new Error("teacher section incomplete for " + key);
  var note = L.filter(function (x) { return /^> /.test(x); }).map(function (x) { return x.slice(2); })[0], ans = "";
  if (note) ans += "<p><strong>Teacher note, not shown to students.</strong> " + inl(note.replace(/^\*\*[^*]*\*\*\s*/, "")) + "</p>";
  ans += "<p><strong>Practice answers:</strong></p><ol>" + pa.map(function (x) { return "<li>" + inl(x.replace(/^\d+\.\s*/, "")) + "</li>"; }).join("") + "</ol><p><strong>Deeper question:</strong> " + inl(dq.join(" ")) + "</p><p><strong>Worked answers:</strong> " + inl(wa.join(" ")) + "</p>";
  return { goal: goal.join(" "), answers: ans, mistakes: cm.map(function (x) { return x.replace(/^- /, ""); }), ext: ex.join(" "), read: rd2.map(function (x) { return { t: x.replace(/^- /, "") }; }) };
}

var lessons = [];
FILES.forEach(function (f, idx) {
  var n = idx + 1, md = rd(f + ".md"), lines = md.split("\n"), t0 = lines[0].match(/^# Lesson (\d+) of 10: (.*)$/);
  if (!t0 || +t0[1] !== n) throw new Error(f + ": heading should say Lesson " + n + " of 10");
  var meta = md.match(/^Time: ~(\d+) min\. CSTA: ([^\n]*?)\. AI4K12: ([^\n]*?)\.?\s*$/m); if (!meta) throw new Error(f + ": no Time/CSTA line");
  var obj = [], oi = lines.findIndex(function (x) { return /^By the end of this lesson you can:/.test(x); });
  for (var i = oi + 1; i < lines.length && lines[i].trim(); i++) obj.push(inl(lines[i].trim()));
  var steps = [], qs = [], L = { title: t0[2], min: meta[1], csta: meta[2].split(/,\s*/), ai4k12: meta[3], obj: obj, steps: steps, qs: qs }, gd1 = null, simbox = null;
  if (n === 1) { var pn = md.match(/Paper is enough: ([^\n]*)/); L.noteTail = pn[1].replace("On-screen course card: AI rules · Course 2 of 3. ", "").trim(); }
  sections(md, /^## (.*)$/).forEach(function (s) {
    var sm = s.h.match(/^Step (\d+): (.*)$/);
    if (sm) { var body = s.lines.filter(function (x) { return !/^\*\d+ words\*\s*$/.test(x); }); steps.push({ icon: icon(sm[2], steps.length), h: sm[2].trim(), t: paras(body) }); }
    else if (s.h === "Practice questions") {
      s.lines.join("\n").split(/\n(?=\*\*Q\d+\.\*\*)/).filter(function (x) { return /^\*\*Q\d+\.\*\*/.test(x); }).forEach(function (p) { var pl = p.split("\n"); qs.push(parseQ(pl.slice(1), pl[0].replace(/^\*\*Q\d+\.\*\*\s*/, ""))); });
    } else if (/^Talk it over and write/.test(s.h)) {
      var T = trimLines(s.lines), a = T.findIndex(function (x) { return /^\*\*GD1\.\*\*/.test(x); }), b = T.findIndex(function (x) { return /^\*\*GD2\.\*\*/.test(x); }), w = T.findIndex(function (x) { return /^Write:/.test(x); });
      if (a < 0 || b < 0 || w < 0) throw new Error(f + ": Talk it over needs GD1, GD2 and Write");
      gd1 = parseQ(T.slice(a + 1, b), T[a].replace(/^\*\*GD1\.\*\*\s*/, ""));
      L.written = { p: "<p><strong>Talk it over (2 discussion questions):</strong></p><ol><li>" + inl(gd1.q) + "</li><li>" + inl(T[b].replace(/^\*\*GD2\.\*\*\s*/, "")) + "</li></ol><p><strong>Write:</strong> " + inl(T[w].replace(/^Write:\s*/, "")) + "</p>", ck: rubric(s.lines, "Rubric") };
    } else if (s.h === "Try it in the sim") { simbox = paras(s.lines); }
    else if (/^Go deeper: /.test(s.h)) { L.deeper = { concept: { h: s.h.replace(/^Go deeper: /, ""), t: paras(s.lines) } }; }
    else if (/^Hands-on/.test(s.h)) {
      var ci = s.lines.findIndex(function (x) { return /^\*\*Check yourself\*\*/.test(x); });
      L.hands = { h: s.h.replace(/^Hands-on\s*/, ""), t: paras(s.lines.slice(0, ci)), ck: s.lines.slice(ci + 1).filter(function (x) { return /^- /.test(x); }).map(function (x) { return inl(x.replace(/^- (\[ \] )?/, "")); }) };
    }
  });
  if (!!SIMBOX[f] !== !!simbox) throw new Error(f + ": Try it in the sim box " + (simbox ? "found but not expected" : "expected but missing"));
  if (simbox) steps[steps.length - 1].box = { h: "Try it in the sim", t: simbox, sim: "cb-nist-sim" };
  L.deeper.q = gd1; L.deeper.hands = L.hands; delete L.hands;
  L.teacher = teacherFor(f);
  lessons.push(L);
});

var um = rd("unit-test.md"), uq = [], ul = [];
um.split(/\n(?=\*\*Q\d+\*\* \(from lessons? )/).filter(function (x) { return /^\*\*Q\d+\*\*/.test(x); }).forEach(function (p) {
  var pl = p.split("\n"), m = pl[0].match(/^\*\*Q\d+\*\* \(from lessons? (\d+)[^)]*\)\. (.*)$/); ul.push(+m[1]); uq.push(parseQ(pl.slice(1), m[2])); });
if (uq.length !== 10) throw new Error("unit test needs 10 questions");
var uintro = um.match(/^One question per screen[^\n]*?\. (This course[^\n]*)$/m)[1];

var cm = rd("capstone.md"), csec = sections(cm, /^## (.*)$/), cap = { title: cm.split("\n")[0].replace(/^# /, ""), sec: [], sittings: [], min: 32 };
csec.forEach(function (s) {
  var sm = s.h.match(/^Sitting (\d) of 4: (\S+ \S+) \(about 8 min\)$/);
  if (sm) {
    var L2 = trimLines(s.lines), wi = L2.findIndex(function (x) { return /^\*\*Written box/.test(x); }), body = L2.slice(0, wi), rc = body.find(function (x) { return /^\*\*Recap\.\*\*/.test(x); });
    var rest = body.filter(function (x) { return x !== rc; }), W = L2.slice(wi + 1);
    var talk = W.filter(function (x) { return /^Talk it over:/.test(x); })[0], wr = W.filter(function (x) { return /^Write:/.test(x); })[0];
    var note = W.filter(function (x) { return /^Saved on this phone/.test(x); })[0];
    if (!(rc && talk && wr && note)) throw new Error("sitting " + sm[1] + " incomplete");
    cap.sittings.push({ n: +sm[1], label: "Sitting " + sm[1] + " of 4 · about 8 min", name: sm[2], recap: "<p><strong>Recap:</strong> " + inl(rc.replace(/^\*\*Recap\.\*\*\s*/, "")) + "</p>", t: paras(rest),
      written: { p: "<p><strong>Talk it over:</strong> " + inl(talk.replace(/^Talk it over:\s*/, "")) + "</p><p><strong>Write:</strong> " + inl(wr.replace(/^Write:\s*/, "")) + "</p>", ck: rubric(W, "Check yourself") } });
  } else if (s.h === "What you will do" || s.h === "How each sitting works") cap.sec.push({ h: s.h, t: paras(s.lines) });
  else if (/^Scorecard/.test(s.h)) { var rows = trimLines(s.lines).filter(function (x) { return x.trim(); }), sc = rows.filter(function (x) { return /^\s*\|/.test(x); }); cap.sec.push({ h: s.h, late: true, t: "<p>" + inl(rows[0]) + "</p>" + table(sc.map(function (x, i) { return x; })) }); }
  else if (s.h === "Deliverables") cap.sec.push({ h: s.h, late: true, t: "<ul>" + trimLines(s.lines).filter(function (x) { return x.trim(); }).map(function (x) { return "<li>" + inl(x) + "</li>"; }).join("") + "</ul>" });
});
if (cap.sittings.length !== 4) throw new Error("capstone needs 4 sittings");
var cg = TG.cap, gl = field(cg, "Goal"), wa2 = field(cg, "Worked answers"); cap.guide = "Goal. " + gl.join(" ") + " Worked answers. " + wa2.join(" ");

var course = { id: "cb-nist", group: "AI, ethics and the law", title: "NIST AI Risk Management Framework",
  blurb: "How to look after an AI system with the free NIST framework: the seven marks of trustworthy AI, then the four functions GOVERN, MAP, MEASURE and MANAGE, the Generative AI Profile, and a current and target profile for Red Arrow Hub's own Ask Mar. Ends with careers in AI governance and GRC.",
  noteTail: lessons[0].noteTail, fixedKeys: true, sim: { external: true }, lessons: lessons, capstone: cap, unit: { intro: "<p>Pass with 8 of 10. " + uintro + "</p>", qs: uq, lessons: ul } };
delete lessons[0].noteTail;
fs.writeFileSync(OUTF, "/* GENERATED by scripts/new-courses/nist-from-md.js from red-arrow-content/nist-ai-rmf/*.md. Edit those files, then rerun the generator and build.js. */\n\"use strict\";\nmodule.exports = " + JSON.stringify(course, null, 1) + ";\n");
console.log("wrote " + OUTF + ": " + lessons.length + " lessons, " + cap.sittings.length + " capstone sittings, " + uq.length + " unit questions");
