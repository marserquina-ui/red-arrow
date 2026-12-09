#!/usr/bin/env node
/* Red Arrow College Bridge build. Usage: node scripts/new-courses/build.js [courseId ...]
   Reads scripts/new-courses/bridge/plan.js and every course marked "built", then writes:
     bridge/<id>-l1.js … -l6.js, <id>-cap.js, <id>-unit.js   lesson pages in the deep.js format (RA2DeepData)
     bridge/<id>-sim.js                                      sim for the "lab-panel" board (RA2BridgeSims)
     bridge/<id>-teacher.js                                  teacher blocks, loaded only when a teacher taps (RA2BridgeTeacher)
     bridge/demos/<demo>.js                                  copied from scripts/new-courses/demos/
     scripts/new-courses/bridge/out/<id>.json                the built course as displayed (for checks)
     bridge/catalog.js                                      the College Bridge catalog (lazy-loaded on the College Bridge page)
     bridge/certification.js                                the Certification catalog (plan.js "certification"; lazy-loaded on the Certification page)
     learn.js BRIDGE … END markers                          totals only, for the Learn home card
   Right answers are written first in the source. The build moves them to balanced positions with a
   seeded shuffle (same output every run) and writes the "A) … · C) …" wrong-answer feedback. */
"use strict";
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..", ".."), SRC = path.join(__dirname, "bridge"), OUT = path.join(ROOT, "bridge");
var plan = require("./bridge/plan.js");
var LET = "ABCD";

function seedOf(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { var a = seed; return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function shuffle(arr, r) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
/* n positions over k choices, counts differ by at most 1, no position three times in a row. */
function positions(n, k, r) {
  for (var tries = 0; tries < 200; tries++) {
    var p = []; for (var i = 0; i < n; i++) p.push(i % k); shuffle(p, r);
    var ok = true; for (var j = 2; j < n; j++) if (p[j] === p[j - 1] && p[j] === p[j - 2]) ok = false;
    if (ok) return p;
  }
  return p;
}
function E(x) { return [x, ""]; }
/* Place the right answer at position a; the wrong ones keep their order around it. */
function place(q, a, k) {
  var ch = q.wrong.slice(0, k - 1), no = q.no.slice(0, k - 1);
  ch.splice(a, 0, q.right); no.splice(a, 0, null);
  var pk = [];
  no.forEach(function (x, j) { if (x !== null) pk.push(LET.charAt(j) + ") " + x); });
  return { ch: ch, a: a, pk: pk.join(" · "), no: no };
}
/* AI rules path (plan.js "path"): label, order, first course and next course. Later courses are never locked. */
var PATHS = [];
var CERT = plan.certification;
/* The module a course belongs to: Certification (its own top-level module) or College Bridge. Used for every link back to the module. */
function modFor(group) { return group === CERT.name ? { id: CERT.id, name: CERT.name, href: "learn.html?course=" + CERT.id } : { id: "college-bridge", name: "College Bridge", href: "learn.html?course=college-bridge" }; }
plan.groups.concat([CERT]).forEach(function (g) { g.courses.forEach(function (pc) { pc._mod = modFor(g === CERT ? CERT.name : g.name); if (pc.path) PATHS.push(pc); }); });
PATHS.sort(function (a, b) { return a.path - b.path; });
function courseHref(pc) { return pc.status === "built" ? "lesson.html?id=" + pc.id + "-l1" : pc._mod.href + "#" + pc.id; }
function pathOf(id) {
  var i = PATHS.map(function (p) { return p.id; }).indexOf(id); if (i < 0) return null;
  var f = PATHS[0], nx = PATHS[i + 1];
  return { label: plan.pathLabel || "Path", n: PATHS[i].path, of: PATHS.length, mod: PATHS[i]._mod,
    first: { id: f.id, title: f.title, href: f._mod.href + "#" + f.id },
    next: nx ? { id: nx.id, n: nx.path, title: nx.title, built: nx.status === "built", href: courseHref(nx) } : null };
}
function plain(s) { return String(s).replace(/<[^>]+>/g, ""); }

/* A sim written by another generator (ai-rules-sims.js): read it back from bridge/<id>-sim.js, never rewrite it. */
function loadExt(id) {
  var box = { window: {}, document: { addEventListener: function () {}, querySelector: function () { return null; } } };
  require("vm").runInNewContext(fs.readFileSync(path.join(OUT, id + "-sim.js"), "utf8"), box);
  return box.window.RA2BridgeSims[id + "-sim"];
}
function buildCourse(c) {
  /* Release rule: cb-euact L05, the capstone and the sim say Ask Mar's panel shows the "learning helper, not a person" line.
     They must ship in the same build as that line, never ahead of it. */
  if (c.needsPanelLine && !/Mar is a learning helper, not a person/.test(fs.readFileSync(path.join(ROOT, "v2.js"), "utf8")))
    throw new Error(c.id + ": the Ask Mar panel line is missing from v2.js; this course says it is shown today (release rule)");
  var id = c.id, r = rng(seedOf(id)), out = { id: id, files: {}, view: { id: id, title: c.title, group: c.group, lessons: [], unit: null, sim: null, capstone: null } };
  var lq = [], dq = [];
  c.lessons.forEach(function (L) { L.qs.forEach(function (q) { lq.push(q); }); dq.push(L.deeper.q); });
  var pl = positions(lq.length, 4, r), pd = positions(dq.length, 4, r), pu = positions(c.unit.qs.length, 4, r), ps = c.sim.coming ? [] : positions(c.sim.steps.length, 3, r);
  /* q.pos (0-3): the source fixes where the right answer sits (cb-euact keeps the Coach's answer keys) */
  function fix(qs, ps) { return qs.map(function (q, i) { return q.pos != null ? q.pos : ps[i]; }); }
  pl = fix(lq, pl); pd = fix(dq, pd); pu = fix(c.unit.qs, pu);
  var li = 0;
  function mcq(q, a) { var p = place(q, a, 4); return { q: E(q.q), ch: [p.ch, []], a: p.a, why: E(q.why), pk: E(p.pk) }; }
  /* N lessons (6 by default; plan.js may set lessons: 8), then the sim, capstone and unit test */
  var N = c.lessons.length;
  function href(n) { return n <= N ? "lesson.html?id=" + id + "-l" + n : n === N + 1 ? "sim.html?id=" + id + "-sim" : n === N + 2 ? "practice.html?id=" + id + "-cap" : n === N + 3 ? "practice.html?id=" + id + "-unit" : modFor(c.group).href; }
  /* sim.coming (cb-secaiplus): no sim page yet, so the last lesson leads straight to the capstone */
  var A1 = c.sim.coming ? N + 2 : N + 1;
  var nextLabel = {}; nextLabel[N + 1] = "Try the sim"; nextLabel[N + 2] = "Capstone"; nextLabel[N + 3] = "Unit test"; nextLabel[N + 4] = "Back to " + modFor(c.group).name;
  c.lessons.forEach(function (L, k) {
    var n = k + 1, lid = id + "-l" + n;
    var notes = []; if (n === 1) notes.push(E(require("./bridge/helpers").programNote(c.group, c.noteTail)));
    notes.push(E(require("./bridge/helpers").objectives(L.obj)));
    var qs = L.qs.map(function (q) { return mcq(q, pl[li++]); });
    var d = { id: lid, m: "cb", course: id, n: n, title: E(L.title), min: L.min, csta: L.csta || [], ai4k12: L.ai4k12, notes: notes,
      steps: L.steps.map(function (s) { var o = { icon: s.icon, h: s.h, t: E(s.t) }; if (s.demo) o.demo = s.demo; if (s.box) o.box = { h: s.box.h, t: E(s.box.t), sim: s.box.sim }; return o; }),
      qs: qs, written: { p: E(L.written.p), ck: [L.written.ck, []] },
      deeper: { concept: { h: L.deeper.concept.h, t: E(L.deeper.concept.t) }, qs: [mcq(L.deeper.q, pd[k])], hands: { h: L.deeper.hands.h, t: E(L.deeper.hands.t), ck: [L.deeper.hands.ck, []] } },
      safety: L.safety ? E(L.safety) : null, teacher: true, next: { href: href(n < N ? n + 1 : A1), label: n < N ? "Next lesson" : nextLabel[A1] } };
    d.of = N; if (pathOf(id)) d.path = pathOf(id);
    out.files[lid + ".js"] = d; out.view.lessons.push(d);
  });
  var cap = { id: id + "-cap", m: "cb", course: id, title: E(c.capstone.title),
    sec: c.capstone.sec.map(function (s) { var o = { h: s.h, t: E(s.t), sub: (s.sub||[]).map(function (u) { return { h: u.h, t: E(u.t) }; }) }; if (s.late) o.late = 1; return o; }), next: { href: href(N + 3), label: nextLabel[N + 3] } };
  /* standalone sittings (cb-nist): each has its own recap, task, facts and written box; saved in sessionStorage only */
  if (c.capstone.sittings) cap.sittings = c.capstone.sittings.map(function (x) { return { n: x.n, label: x.label, name: x.name, recap: E(x.recap), t: E(x.t), written: { p: E(x.written.p), ck: [x.written.ck, []], persist: "session" } }; });
  if (c.capstone.written) cap.written = { p: E(c.capstone.written.p), ck: [c.capstone.written.ck, []], persist: "session" };
  if (pathOf(id)) cap.path = pathOf(id);
  out.files[id + "-cap.js"] = cap; out.view.capstone = cap;
  var unit = { id: id + "-unit", m: "cb", course: id, title: E(c.title + ": unit test (" + c.unit.qs.length + " questions)"), pass: 8, intro: E(c.unit.intro),
    qs: c.unit.qs.map(function (q, k) { var p = place(q, pu[k], 4); return { q: E(q.q), ch: [p.ch, []], a: p.a,
      why: E(q.why + "<br><span class='deep-pk'>Why not the others: " + p.pk + "</span>"), pk: E(""), l: c.unit.lessons[k] }; }) };
  if (pathOf(id)) unit.path = pathOf(id);
  out.files[id + "-unit.js"] = unit; out.view.unit = unit;
  function simStep(s, k) {
    var p = place({ right: s.right, wrong: s.wrong, no: s.no }, ps[k % ps.length], 3);
    var outS = { q: s.q, choices: p.ch, a: p.a, hints: s.hints, explain: s.explain, why: p.no.map(function (x) { return x === null ? "" : x; }), panel: s.panel, id: s.id, gate: s.gate, transfer: s.transfer };
    if (s.ev) {
      var pe = place({ right: s.ev.right, wrong: s.ev.wrong, no: s.ev.no }, ps[(k + 1) % ps.length], 3);
      outS.ev = { q: s.ev.q, choices: pe.ch, a: pe.a, explain: s.ev.explain, why: pe.no.map(function (x) { return x === null ? "" : x; }) };
    }
    return outS;
  }
  if (c.sim.coming) { /* no sim yet: "Sim coming" boxes sit in the lessons (written by the source generator); nothing is built */
    out.teacher = { title: c.title, lessons: c.lessons.map(function (L) { return L.teacher; }), capstone: c.capstone.guide };
    out.view.teacher = out.teacher;
    return out;
  }
  if (c.sim.external) { /* sim built by ai-rules-sims.js (slot-draw format): load it, don't rewrite it */
    out.sim = loadExt(id); out.view.sim = out.sim;
    out.teacher = { title: c.title, lessons: c.lessons.map(function (L) { return L.teacher; }), capstone: c.capstone.guide };
    out.view.teacher = out.teacher;
    return out;
  }
  var srcSteps = c.sim.steps, srcPool = c.sim.pool || srcSteps;
  var sim = { title: c.sim.title, title_fil: "", badge: c.sim.badge, badge_fil: "", after: c.sim.after, bridge: true, course: id,
    defaultIds: c.sim.defaultIds || srcSteps.map(function (s, i) { return s.id || String(i); }),
    ui: { kind: "lab-panel", tapOnly: true, panels: srcSteps.map(function (s) { return s.panel; }) },
    pool: srcPool.map(simStep) };
  /* default steps are the same built objects as their pool copies (same choice order) */
  sim.steps = c.sim.pool ? srcSteps.map(function (s) { var i = srcPool.indexOf(s); return i >= 0 ? sim.pool[i] : simStep(s, 0); }) : srcSteps.map(simStep);
  if (pathOf(id)) sim.path = pathOf(id);
  out.sim = sim; out.view.sim = sim;
  out.teacher = { title: c.title, lessons: c.lessons.map(function (L) { return L.teacher; }) };
  out.view.teacher = out.teacher;
  return out;
}

function js(obj) { return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, " "); }
function write(f, s) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }

var only = process.argv.slice(2);
var catalog = { groups: [] }, built = 0, builtLessons = 0, plannedLessons = 0;
var cert = { name: CERT.name, fil: CERT.fil, blurb: CERT.blurb, courses: [] }, cBuilt = 0, cLessons = 0, cPlanned = 0, cSims = 0, cBuiltSims = 0;
fs.mkdirSync(path.join(OUT, "demos"), { recursive: true });
plan.groups.concat([CERT]).forEach(function (g) {
  var isCert = g === CERT, G = isCert ? cert : { name: g.name, fil: g.fil, blurb: g.blurb, courses: [] };
  g.courses.forEach(function (pc) {
    var entry = { id: pc.id, title: pc.title, built: false };
    if (pc.path) { var po = pathOf(pc.id); entry.path = po.label + " · Course " + po.n + " of " + po.of; }
    else if (pc.label) entry.path = pc.label; /* e.g. cb-secaiplus: "Exam prep · 12 lessons" (not part of the AI rules path, which stays "Course N of 3") */
    if (pc.card) entry.blurb = pc.card; /* card lines shown even before the course is built */
    var nSims = pc.sims != null ? pc.sims : plan.perCourse.sims;
    if (pc.status === "built") {
      var c = require(path.join(SRC, pc.id + ".js"));
      if (c.sim.external) { var xs = loadExt(c.id); c.sim.title = xs.title; c.sim.steps = xs.steps; }
      if (c.cardLabel && !pc.path) entry.path = c.cardLabel; /* card label from the course source (cb-secaiplus README) */
      if (c.id !== pc.id || c.group !== g.name) throw new Error(pc.id + ": id or group doesn't match plan.js");
      if (!only.length || only.indexOf(pc.id) >= 0) {
        var b = buildCourse(c);
        Object.keys(b.files).forEach(function (f) { var d = b.files[f];
          write(path.join(OUT, f), "(window.RA2DeepData=window.RA2DeepData||{})[" + JSON.stringify(d.id) + "]=" + js(d) + ";\n"); });
        if (!c.sim.external && !c.sim.coming) write(path.join(OUT, c.id + "-sim.js"), "(window.RA2BridgeSims=window.RA2BridgeSims||{})[" + JSON.stringify(c.id + "-sim") + "]=" + js(b.sim) + ";\n" + (c.sim.pool ? fs.readFileSync(path.join(__dirname, "sim-prep-snippet.js"), "utf8").replace(/__ID__/g, c.id + "-sim") : ""));
        write(path.join(OUT, c.id + "-teacher.js"), "(window.RA2BridgeTeacher=window.RA2BridgeTeacher||{})[" + JSON.stringify(c.id) + "]=" + js(b.teacher) + ";\n");
        (c.demos || []).forEach(function (dm) { fs.copyFileSync(path.join(__dirname, "demos", dm + ".js"), path.join(OUT, "demos", dm + ".js")); });
        write(path.join(SRC, "out", c.id + ".json"), JSON.stringify(b.view, null, 1) + "\n");
        console.log("built " + c.id + ": " + Object.keys(b.files).length + " pages, " + (c.sim.coming ? "no sim (Sim coming)" : "sim") + ", teacher" + ((c.demos || []).length ? ", " + c.demos.length + " demo" : ""));
      }
      entry.built = true; entry.blurb = c.cardShort || c.card || pc.card || c.blurb; if (c.exam) entry.exam = c.exam; /* short card text + "Before the real exam" expander (cb-secaiplus) */ if (isCert) { cBuilt++; cLessons += c.lessons.length; cBuiltSims += nSims; } else { built++; builtLessons += c.lessons.length; }
      entry.items = c.lessons.map(function (L, k) { return ["lesson", c.id + "-l" + (k + 1), L.title, +L.min]; })
        .concat(c.sim.coming ? [] : [["sim", c.id + "-sim", c.sim.title, 2 * c.sim.steps.length]]).concat([["project", c.id + "-cap", c.capstone.title, c.capstone.min || 60], ["unit", c.id + "-unit", "Unit test", 20]]);
    }
    if (isCert) cSims += nSims;
    if (!entry.built) { if (isCert) cPlanned += pc.lessons || plan.perCourse.lessons; else plannedLessons += pc.lessons || plan.perCourse.lessons; }
    G.courses.push(entry);
  });
  if (!isCert) catalog.groups.push(G);
});
var nc = catalog.groups.reduce(function (a, g) { return a + g.courses.length; }, 0);
catalog.totals = { groups: catalog.groups.length, courses: nc, built: built, lessons: builtLessons + plannedLessons, sims: nc * plan.perCourse.sims };
write(path.join(OUT, "catalog.js"), "window.RA2Bridge=" + js(catalog) + ";\n");
/* Certification catalog: its own file, lazy-loaded on the Certification page (and by Learn search) */
cert.totals = { courses: cert.courses.length, built: cBuilt, lessons: cLessons + cPlanned, sims: cSims }; /* plan.js sims: 0 for a course whose sim is still "Sim coming" */
write(path.join(OUT, "certification.js"), "window.RA2Cert=" + js({ groups: [cert], totals: cert.totals }) + ";\n");
var lf = path.join(ROOT, "learn.js"), src = fs.readFileSync(lf, "utf8"), re = /\/\*BRIDGE\*\/[\s\S]*?\/\*END\*\//;
if (!re.test(src)) { console.error("learn.js is missing the /*BRIDGE*/…/*END*/ markers"); process.exit(1); }
var reC = /\/\*CERT\*\/[\s\S]*?\/\*END\*\//;
if (!reC.test(src)) { console.error("learn.js is missing the /*CERT*/…/*END*/ markers"); process.exit(1); }
fs.writeFileSync(lf, src.replace(re, function () { return "/*BRIDGE*/" + js(catalog.totals) + "/*END*/"; }).replace(reC, function () { return "/*CERT*/" + js({ built: cert.totals.built, s: cert.totals.courses + " courses · " + cert.totals.lessons + " lessons · " + cert.totals.sims + " sims" }) + "/*END*/"; }));
var hf = path.join(ROOT, "home.js"), hs = fs.readFileSync(hf, "utf8");
if (!re.test(hs)) { console.error("home.js is missing the /*BRIDGE*/…/*END*/ markers"); process.exit(1); }
if (!reC.test(hs)) { console.error("home.js is missing the /*CERT*/…/*END*/ markers"); process.exit(1); }
fs.writeFileSync(hf, hs.replace(re, function () { return "/*BRIDGE*/" + js({ built: built, lessons: builtLessons, sims: built * plan.perCourse.sims }) + "/*END*/"; }).replace(reC, function () { return "/*CERT*/" + js({ built: cBuilt, lessons: cLessons, sims: cBuiltSims }) + "/*END*/"; }));
console.log("College Bridge catalog: " + built + " of " + nc + " courses built (bridge/catalog.js; totals in learn.js)");
console.log("Certification catalog: " + cBuilt + " of " + cert.courses.length + " courses built (bridge/certification.js; totals in learn.js and home.js)");
