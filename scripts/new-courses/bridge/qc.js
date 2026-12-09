#!/usr/bin/env node
/* College Bridge and Certification quality checks. Usage: node scripts/new-courses/bridge/qc.js <courseId> [...]
   Run after build.js and the course's check script. Prints every flag, or "all good".
   If the acorn parser is installed (npm i acorn, or NODE_PATH pointing at it), demos are also
   parsed as strict ES5; otherwise a regex check for ES2015+ syntax is used. */
"use strict";
var fs = require("fs"), path = require("path"), zlib = require("zlib"), crypto = require("crypto");
var ROOT = path.join(__dirname, "..", "..", ".."), SRC = __dirname;
var plan = require("./plan.js");
var flags = [];
function flag(id, msg) { flags.push(id + ": " + msg); }
function plain(s) { return String(s == null ? "" : s).replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, " ").trim(); }
function gz(f) { return zlib.gzipSync(fs.readFileSync(f), { level: 9 }).length; }
var acorn = null; try { acorn = require("acorn"); } catch (e) { acorn = null; }

/* All displayed text in an object, skipping link lists (reading titles carry years and URLs). */
function texts(o, out, key) {
  out = out || [];
  if (key === "read" || key === "u" || key === "href" || key === "icon" || key === "id" || key === "course" || key === "kind" || key === "min") return out;
  if (typeof o === "string") out.push(o);
  else if (typeof o === "number" && key !== "a" && key !== "n" && key !== "l" && key !== "pass") out.push(String(o));
  else if (Array.isArray(o)) o.forEach(function (x) { texts(x, out, key === "values" ? "values" : undefined); });
  else if (o && typeof o === "object") Object.keys(o).forEach(function (k) { texts(o[k], out, k); });
  return out;
}

function checkQ(id, where, q, k) {
  var ch = q.ch[0], right = ch[q.a], wrong = ch.filter(function (_, j) { return j !== q.a; });
  if (ch.length !== k) flag(id, where + ": needs " + k + " choices, has " + ch.length);
  if (new Set(ch.map(plain)).size !== ch.length) flag(id, where + ": duplicate choices");
  var lr = plain(right).length, lw = Math.max.apply(null, wrong.map(function (w) { return plain(w).length; }));
  if (lr > lw) flag(id, where + ": right answer is the longest choice (" + lr + " vs " + lw + " chars). Shorten it or lengthen the wrong ones");
  if (lr > lw * 1.15) flag(id, where + ": right answer is more than 15% longer than the longest wrong choice");
  var pk = q.pk ? q.pk[0] : "", why = q.why ? q.why[0] : "";
  var fb = pk || (why.split("Why not the others:")[1] || "");
  for (var j = 0; j < ch.length; j++) {
    var L = "ABCD".charAt(j) + ") ";
    if (j === q.a && fb.indexOf(L) >= 0) flag(id, where + ": feedback has a letter for the right answer (" + L.trim() + ")");
    if (j !== q.a && fb.indexOf(L) < 0) flag(id, where + ": no feedback for wrong choice " + L.trim());
  }
  if (!plain(why)) flag(id, where + ": missing explanation");
  if (ch.some(function (c) { return /closest to/i.test(c); })) flag(id, where + ": uses \"closest to\"; give the exact value");
}
function balance(id, what, list, k) {
  var c = []; for (var i = 0; i < k; i++) c.push(0);
  list.forEach(function (a) { c[a]++; });
  if (Math.max.apply(null, c) - Math.min.apply(null, c) > 1) flag(id, what + ": right-answer positions unbalanced " + JSON.stringify(c));
}
function checkDemo(id, name) {
  var f = path.join(ROOT, "bridge", "demos", name + ".js");
  if (!fs.existsSync(f)) return flag(id, "demo " + name + " not built");
  var s = fs.readFileSync(f, "utf8"), code = s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  if (gz(f) > 1536) flag(id, "demo " + name + " is " + gz(f) + " bytes gzipped (limit about 1.5 KB)");
  [[/=>/, "arrow function"], [/\blet\s/, "let"], [/\bconst\s/, "const"], [/`/, "template literal"], [/\bclass\s+[A-Z_$]/, "class"],
   [/\.repeat\(/, "String.repeat"], [/\.\.\.[A-Za-z_$[]/, "spread"], [/\b(fetch|XMLHttpRequest|WebSocket|EventSource|importScripts|sendBeacon)\b/, "network request"],
   [/\b(Promise|async|await|Symbol|Map|Set)\b/, "ES2015+ API"], [/\bfor\s*\([^)]*\bof\b/, "for…of"], [/type\s*=\s*["']range|drag|touchmove|pointermove/, "slider or drag input"],
   [/\bimport\b|\brequire\(/, "module import"], [/\.(includes|find|findIndex|startsWith|endsWith|padStart)\(/, "ES2015+ method"]
  ].forEach(function (p) { if (p[0].test(code)) flag(id, "demo " + name + ": " + p[1] + " is not allowed (ES5, tap-only, offline)"); });
  if (!/aria-live/.test(s)) flag(id, "demo " + name + ": needs an aria-live output");
  if (acorn) { try { acorn.parse(s, { ecmaVersion: 5 }); } catch (e) { flag(id, "demo " + name + " is not valid ES5: " + e.message); } }
}

function course(id) {
  var g = null, pc = null;
  plan.groups.concat([plan.certification]).forEach(function (G) { G.courses.forEach(function (c) { if (c.id === id) { g = G; pc = c; } }); });
  if (!pc) return flag(id, "not in plan.js");
  if (pc.status !== "built") flag(id, "plan.js status is " + pc.status);
  var srcFile = path.join(SRC, id + ".js"), outFile = path.join(SRC, "out", id + ".json");
  if (!fs.existsSync(outFile)) return flag(id, "not built; run node scripts/new-courses/build.js");
  var c = require(srcFile), v = JSON.parse(fs.readFileSync(outFile, "utf8"));
  if (fs.statSync(srcFile).mtimeMs > fs.statSync(outFile).mtimeMs + 1000) flag(id, "source is newer than the build; rebuild");
  /* lessons */
  var NL = pc.lessons || 6;
  if (v.lessons.length !== NL) flag(id, "needs " + NL + " lessons (plan.js), has " + v.lessons.length);
  var lp = [], dp = [];
  v.lessons.forEach(function (d, k) {
    var w = id + " L" + (k + 1), notes = d.notes.map(function (n) { return n[0]; }).join(" "), src = c.lessons[k];
    if (k === 0 && plain(d.notes[0][0]).indexOf((g === plan.certification ? "Red Arrow Certification" : "Red Arrow College Bridge · " + g.name) + ". College-level, in English. Paper is enough") !== 0) flag(id, w + ": Lesson 1 must open with the program note for " + g.name);
    if (notes.indexOf("By the end of this lesson you can:") < 0) flag(id, w + ": missing \"By the end of this lesson you can:\"");
    if (!(src.obj.length >= 3 && src.obj.length <= 5)) flag(id, w + ": 3 to 5 objectives");
    var mn = +d.min, short = /^cb-(iso|euact|nist|secaiplus)$/.test(id); /* cb-iso, cb-euact, cb-nist, cb-secaiplus cards run 7 to 10 minutes and 3 to 5 steps (UX review) */
    if (short ? !(mn >= 7 && mn <= 10) : !(mn >= 15 && mn <= 18)) flag(id, w + ": min should be " + (short ? "7 to 10" : "15 to 18") + ", is " + d.min);
    if (short ? !(d.steps.length >= 3 && d.steps.length <= 5) : d.steps.length !== 5) flag(id, w + ": needs " + (short ? "3 to 5" : "5") + " steps");
    d.steps.forEach(function (s, j) { if (!s.icon || !s.h || plain(s.t[0]).length < 200) flag(id, w + " step " + (j + 1) + ": too thin or missing a heading/icon"); if (s.demo && (c.demos || []).indexOf(s.demo) < 0) flag(id, w + ": step uses demo " + s.demo + " not listed in demos"); });
    if (d.qs.length !== 3) flag(id, w + ": needs 3 practice questions");
    d.qs.forEach(function (q, j) { checkQ(id, w + " Q" + (j + 1), q, 4); lp.push(q.a); });
    var ck = d.written.ck[0]; if (!(ck.length >= 3 && ck.length <= 4)) flag(id, w + ": written task needs a 3–4 item checklist");
    var dd = d.deeper; if (!dd.concept || !plain(dd.concept.t[0]) || dd.qs.length !== 1 || !dd.hands || !(dd.hands.ck[0].length >= 3 && dd.hands.ck[0].length <= 4)) flag(id, w + ": deeper needs a concept, 1 question and a hands-on with a 3–4 item checklist");
    dd.qs.forEach(function (q) { checkQ(id, w + " deeper", q, 4); dp.push(q.a); });
    var t = c.lessons[k].teacher;
    if (!t || !t.goal || !plain(t.answers) || !(t.mistakes || []).length || !t.ext || !(t.read || []).length) flag(id, w + ": teacher block needs goal, answers, mistakes, extension and reading");
    (t && t.read || []).forEach(function (r) { if (r.u && !/^https:\/\//.test(r.u)) flag(id, w + ": reading link must be https: " + r.u); });
    var bf = path.join(ROOT, "bridge", d.id + ".js"), sz = gz(bf);
    if (sz > 4300) flag(id, w + ": built file is " + sz + " bytes gzipped (limit about 4 KB)");
    if (!d.next || !d.next.href) flag(id, w + ": missing next link");
  });
  if (!c.fixedKeys) { balance(id, "practice questions", lp, 4); balance(id, "deeper questions", dp, 4); } /* cb-euact keeps the Coach-set answer keys */
  /* unit test */
  var u = v.unit;
  if (u.qs.length !== 10 || u.pass !== 8) flag(id, "unit test needs 10 questions and pass mark 8");
  u.qs.forEach(function (q, j) { checkQ(id, "unit Q" + (j + 1), q, 4); if (!(q.l >= 1 && q.l <= NL)) flag(id, "unit Q" + (j + 1) + ": lesson link 1–" + NL); });
  if (!c.fixedKeys) balance(id, "unit test", u.qs.map(function (q) { return q.a; }), 4);
  /* capstone */
  var capT = JSON.stringify(v.capstone);
  ["Paper path", "Phone path", "Lab path", "Deliverables", "Scorecard"].forEach(function (x) { if (capT.indexOf(x) < 0) flag(id, "capstone needs a \"" + x + "\" section"); });
  /* sim */
  var sm = v.sim;
  if (c.sim.coming) { /* no sim yet (cb-secaiplus): one "Sim coming" box per source slot line, no sim page, no sim item */
    var boxes = []; v.lessons.forEach(function (d) { d.steps.forEach(function (s) { if (s.box) boxes.push(s.box); }); });
    if (boxes.length !== (c.sim.slots || []).length || boxes.some(function (b) { return b.sim || !/ · Sim coming\./.test(plain(b.h + " " + (Array.isArray(b.t) ? b.t[0] : b.t))); })) flag(id, "Sim coming boxes must match the source slot lines and have no sim link");
    if (fs.existsSync(path.join(ROOT, "bridge", id + "-sim.js"))) flag(id, "a sim file exists but the sim is still Sim coming");
  } else if (sm.format === "slot") { /* slot-draw sim (ai-rules-sims.js): 9 scored steps, one hint, 3 or 4 choices, a why for every wrong choice */
    if (sm.steps.length !== 9) flag(id, "slot sim needs 9 steps");
    if (!(sm.pool && sm.pool.length >= sm.steps.length)) flag(id, "slot sim needs a card pool");
    var gates = 0;
    sm.pool.forEach(function (s) {
      var w = "sim card " + s.id; if (s.gate) gates++;
      if (!(s.choices.length >= 3 && s.choices.length <= 4)) flag(id, w + ": needs 3 or 4 choices");
      if (!(s.hints && s.hints.length === 1)) flag(id, w + ": needs 1 hint");
      if (!s.explain) flag(id, w + ": needs an explanation");
      if (!(s.why && s.why.length === s.choices.length && s.why[s.a] === "" && s.why.every(function (x, k) { return k === s.a || plain(x); }))) flag(id, w + ": why must cover every wrong choice");
      var lr = plain(s.choices[s.a]).length, lw = 0; s.choices.forEach(function (ch, k) { if (k !== s.a) lw = Math.max(lw, plain(ch).length); });
      if (lr > lw) flag(id, w + ": right answer is the longest choice (" + lr + " vs " + lw + ")");
    });
    if (!gates) flag(id, "slot sim needs gate cards");
  } else {
  if (sm.steps.length !== 8) flag(id, "sim needs 8 steps");
  if (!sm.ui || sm.ui.kind !== "lab-panel" || sm.ui.panels.length !== sm.steps.length) flag(id, "sim needs a lab-panel board with one panel per step");
  sm.steps.forEach(function (s, j) {
    var w = "sim step " + (j + 1), lr = plain(s.choices[s.a]).length, lw = 0;
    if (s.choices.length !== 3) flag(id, w + ": needs 3 choices");
    if (!(s.hints && s.hints.length === 2)) flag(id, w + ": needs 2 hints");
    if (!s.explain) flag(id, w + ": needs an explanation");
    if (!(s.why && s.why.length === 3 && s.why[s.a] === "" && s.why.every(function (x, k) { return k === s.a || plain(x); }))) flag(id, w + ": why must have 3 entries with \"\" at the right answer");
    s.choices.forEach(function (ch, k) { if (k !== s.a) lw = Math.max(lw, plain(ch).length); });
    if (lr > lw) flag(id, w + ": right answer is the longest choice (" + lr + " vs " + lw + ")");
    var p = sm.ui.panels[j];
    if (!p || !p.title || !(p.rows || []).length) flag(id, w + ": panel needs a title and table rows");
    if (p && p.chart && p.chart.labels.length !== p.chart.values.length) flag(id, w + ": chart labels and values differ in length");
  });
  balance(id, "sim", sm.steps.map(function (s) { return s.a; }), 3);
  var pt = (sm.ui.panels || []).map(function (p) { return p && p.title; });
  if (new Set(pt).size !== pt.length) flag(id, "sim panel titles must differ, so the board visibly changes each step");
  }
  var sf = path.join(ROOT, "bridge", id + "-sim.js"); if (!c.sim.coming && !fs.existsSync(sf)) flag(id, "sim file not built");
  /* demos */
  (c.demos || []).forEach(function (n) { checkDemo(id, n); });
  /* every displayed string */
  var all = texts(v), blob = all.join("\n");
  [[/closest to/i, "\"closest to\""], [/see (the )?script/i, "\"see script\" placeholder"], [/\b(TODO|TBD|FIXME|lorem)\b/i, "placeholder text"],
   [/\bGCash\b|\bPLDT\b|\bShopee\b|\bLBC\b|Khan Academy|\bMaya\b|\bLazada\b/i, "real brand name; use a made-up one"],
   [/<script|javascript:|onerror\s*=|DROP\s+TABLE|'\s*OR\s+1\s*=\s*1|\bexploit code\b/i, "attack-like text; security content is defense-only"]
  ].forEach(function (p) { if (p[0].test(blob)) flag(id, "contains " + p[1]); });
  if (/\b0\d{9,10}\b|\+63\d{8,}/.test(blob)) flag(id, "possible phone number");
  var ip = /\b(\d{1,3}(?:\.\d{1,3}){3})\b/g, m; while ((m = ip.exec(blob))) if (!/^(192\.0\.2|198\.51\.100|203\.0\.113)\./.test(m[1])) flag(id, "non-documentation IP " + m[1]);
  /* cb-secaiplus: one made-up clinic is a membership-inference (privacy) example; no health topic or advice */
  if (id !== "cb-secaiplus" && /\b(illness|diagnos(is|es|ed with)|disease|medicines?|medications?|patients?)\b/i.test(blob) && !/not medical advice/i.test(blob)) flag(id, "health content needs a \"not medical advice\" line and a pointer to qualified people");
  if (/\b(lawyer|lawsuit|legal advice)\b/i.test(blob) && !/not legal advice/i.test(blob)) flag(id, "legal content needs a \"not legal advice\" line");
  if (!/^cb-(euact|nist|secaiplus)$/.test(id) && /\b(invest(ing|ment|ments)?|stock market|shares of|crypto(currency|currencies)?|loans?|interest rates?)\b/i.test(blob) && !/not financial advice/i.test(blob)) flag(id, "financial content needs a \"not financial advice\" line");
  /* Filipino halves stay empty (no machine translation) */
  v.lessons.concat([v.unit, v.capstone]).forEach(function (d) {
    (function walk(o) { if (Array.isArray(o)) { if (o.length === 2 && typeof o[0] === "string" && typeof o[1] === "string" && o[1] !== "") flag(id, d.id + ": Filipino text found; College Bridge is English for now"); o.forEach(walk); } else if (o && typeof o === "object") Object.keys(o).forEach(function (k) { if (k !== "csta") walk(o[k]); }); })(d); /* csta: a list of codes, not an English/Filipino pair */
  });
  /* numbers: every number shown must come from the check script */
  var nf = path.join(SRC, "checks", id + ".numbers.json");
  if (!fs.existsSync(nf)) flag(id, "no " + path.relative(ROOT, nf) + "; run the course's check script");
  else {
    var nj = JSON.parse(fs.readFileSync(nf, "utf8")), ok = {};
    var sha = crypto.createHash("sha256").update(fs.readFileSync(srcFile)).digest("hex");
    if (nj.source_sha256 !== sha) flag(id, "the check script hasn't been run since the source changed");
    nj.numbers.forEach(function (n) { ok[canon(n)] = 1; });
    var miss = {};
    blob.replace(/<[^>]+>/g, " ").replace(/\d[\d,]*(?:\.\d+)?/g, function (t) {
      var x = canon(t); if (!ok[x] && !(/^\d+$/.test(x) && +x <= 10)) miss[t] = 1; return t; });
    Object.keys(miss).forEach(function (t) { flag(id, "number " + t + " is not produced by the check script"); });
  }
  /* repeated content across built courses */
  fs.readdirSync(path.join(SRC, "out")).filter(function (f) { return /\.json$/.test(f) && f !== id + ".json"; }).forEach(function (f) {
    var o = JSON.parse(fs.readFileSync(path.join(SRC, "out", f), "utf8")), seen = {};
    o.lessons.forEach(function (d) { d.steps.forEach(function (s) { seen["h:" + s.h.toLowerCase()] = 1; }); d.qs.forEach(function (q) { seen["q:" + plain(q.q[0]).toLowerCase()] = 1; }); });
    v.lessons.forEach(function (d) { d.steps.forEach(function (s) { if (seen["h:" + s.h.toLowerCase()] && !/^careers in /i.test(s.h)) flag(id, "step \"" + s.h + "\" repeats " + o.id + "; build on it instead"); });
      d.qs.forEach(function (q) { if (seen["q:" + plain(q.q[0]).toLowerCase()]) flag(id, "a question repeats " + o.id); }); });
  });
}
function canon(t) {
  var s = String(t).replace(/,/g, "");
  if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
  s = s.replace(/^0+(?=\d)/, "");
  return s;
}

var ids = process.argv.slice(2);
if (!ids.length) { console.error("usage: node scripts/new-courses/bridge/qc.js <courseId> [...]"); process.exit(2); }
ids.forEach(course);
if (!acorn) console.log("note: acorn not installed, so demos were checked with patterns only");
if (flags.length) { console.log("qc: " + flags.length + " flag(s)"); flags.forEach(function (f) { console.log(" - " + f); }); process.exit(1); }
console.log("qc " + ids.join(", ") + ": all good");
