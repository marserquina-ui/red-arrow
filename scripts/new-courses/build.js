#!/usr/bin/env node
/* Red Arrow College Bridge build. Usage: node scripts/new-courses/build.js [courseId ...]
   Reads scripts/new-courses/bridge/plan.js and every course marked "built", then writes:
     bridge/<id>-l1.js … -l6.js, <id>-cap.js, <id>-unit.js   lesson pages in the deep.js format (RA2DeepData)
     bridge/<id>-sim.js                                      sim for the "lab-panel" board (RA2BridgeSims)
     bridge/<id>-teacher.js                                  teacher blocks, loaded only when a teacher taps (RA2BridgeTeacher)
     bridge/demos/<demo>.js                                  copied from scripts/new-courses/demos/
     scripts/new-courses/bridge/out/<id>.json                the built course as displayed (for checks)
     bridge/catalog.js                                      the College Bridge catalog (lazy-loaded on the College Bridge page)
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
function plain(s) { return String(s).replace(/<[^>]+>/g, ""); }

function buildCourse(c) {
  var id = c.id, r = rng(seedOf(id)), out = { id: id, files: {}, view: { id: id, title: c.title, group: c.group, lessons: [], unit: null, sim: null, capstone: null } };
  var lq = [], dq = [];
  c.lessons.forEach(function (L) { L.qs.forEach(function (q) { lq.push(q); }); dq.push(L.deeper.q); });
  var pl = positions(lq.length, 4, r), pd = positions(dq.length, 4, r), pu = positions(c.unit.qs.length, 4, r), ps = positions(c.sim.steps.length, 3, r);
  var li = 0;
  function mcq(q, a) { var p = place(q, a, 4); return { q: E(q.q), ch: [p.ch, []], a: p.a, why: E(q.why), pk: E(p.pk) }; }
  function href(n) { return n <= 6 ? "lesson.html?id=" + id + "-l" + n : n === 7 ? "sim.html?id=" + id + "-sim" : n === 8 ? "practice.html?id=" + id + "-cap" : n === 9 ? "practice.html?id=" + id + "-unit" : "learn.html?course=college-bridge"; }
  var nextLabel = { 7: "Try the sim", 8: "Capstone", 9: "Unit test", 10: "Back to College Bridge" };
  c.lessons.forEach(function (L, k) {
    var n = k + 1, lid = id + "-l" + n;
    var notes = []; if (n === 1) notes.push(E(require("./bridge/helpers").programNote(c.group)));
    notes.push(E(require("./bridge/helpers").objectives(L.obj)));
    var qs = L.qs.map(function (q) { return mcq(q, pl[li++]); });
    var d = { id: lid, m: "cb", course: id, n: n, title: E(L.title), min: L.min, csta: [], notes: notes,
      steps: L.steps.map(function (s) { var o = { icon: s.icon, h: s.h, t: E(s.t) }; if (s.demo) o.demo = s.demo; return o; }),
      qs: qs, written: { p: E(L.written.p), ck: [L.written.ck, []] },
      deeper: { concept: { h: L.deeper.concept.h, t: E(L.deeper.concept.t) }, qs: [mcq(L.deeper.q, pd[k])], hands: { h: L.deeper.hands.h, t: E(L.deeper.hands.t), ck: [L.deeper.hands.ck, []] } },
      safety: null, teacher: true, next: { href: href(n + 1), label: n < 6 ? "Next lesson" : nextLabel[7] } };
    out.files[lid + ".js"] = d; out.view.lessons.push(d);
  });
  var cap = { id: id + "-cap", m: "cb", course: id, title: E(c.capstone.title),
    sec: c.capstone.sec.map(function (s) { return { h: s.h, t: E(s.t), sub: s.sub.map(function (u) { return { h: u.h, t: E(u.t) }; }) }; }), next: { href: href(9), label: nextLabel[9] } };
  out.files[id + "-cap.js"] = cap; out.view.capstone = cap;
  var unit = { id: id + "-unit", m: "cb", course: id, title: E(c.title + ": unit test (" + c.unit.qs.length + " questions)"), pass: 8, intro: E(c.unit.intro),
    qs: c.unit.qs.map(function (q, k) { var p = place(q, pu[k], 4); return { q: E(q.q), ch: [p.ch, []], a: p.a,
      why: E(q.why + "<br><span class='deep-pk'>Why not the others: " + p.pk + "</span>"), pk: E(""), l: c.unit.lessons[k] }; }) };
  out.files[id + "-unit.js"] = unit; out.view.unit = unit;
  var sim = { title: c.sim.title, title_fil: "", badge: c.sim.badge, badge_fil: "", after: c.sim.after, bridge: true, course: id,
    ui: { kind: "lab-panel", tapOnly: true, panels: c.sim.steps.map(function (s) { return s.panel; }) },
    steps: c.sim.steps.map(function (s, k) { var p = place({ right: s.right, wrong: s.wrong, no: s.no }, ps[k], 3);
      return { q: s.q, choices: p.ch, a: p.a, hints: s.hints, explain: s.explain, why: p.no.map(function (x) { return x === null ? "" : x; }) }; }) };
  out.sim = sim; out.view.sim = sim;
  out.teacher = { title: c.title, lessons: c.lessons.map(function (L) { return L.teacher; }) };
  out.view.teacher = out.teacher;
  return out;
}

function js(obj) { return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, " "); }
function write(f, s) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); }

var only = process.argv.slice(2);
var catalog = { groups: [] }, built = 0;
fs.mkdirSync(path.join(OUT, "demos"), { recursive: true });
plan.groups.forEach(function (g) {
  var G = { name: g.name, fil: g.fil, blurb: g.blurb, courses: [] };
  g.courses.forEach(function (pc) {
    var entry = { id: pc.id, title: pc.title, built: false };
    if (pc.status === "built") {
      var c = require(path.join(SRC, pc.id + ".js"));
      if (c.id !== pc.id || c.group !== g.name) throw new Error(pc.id + ": id or group doesn't match plan.js");
      if (!only.length || only.indexOf(pc.id) >= 0) {
        var b = buildCourse(c);
        Object.keys(b.files).forEach(function (f) { var d = b.files[f];
          write(path.join(OUT, f), "(window.RA2DeepData=window.RA2DeepData||{})[" + JSON.stringify(d.id) + "]=" + js(d) + ";\n"); });
        write(path.join(OUT, c.id + "-sim.js"), "(window.RA2BridgeSims=window.RA2BridgeSims||{})[" + JSON.stringify(c.id + "-sim") + "]=" + js(b.sim) + ";\n");
        write(path.join(OUT, c.id + "-teacher.js"), "(window.RA2BridgeTeacher=window.RA2BridgeTeacher||{})[" + JSON.stringify(c.id) + "]=" + js(b.teacher) + ";\n");
        (c.demos || []).forEach(function (dm) { fs.copyFileSync(path.join(__dirname, "demos", dm + ".js"), path.join(OUT, "demos", dm + ".js")); });
        write(path.join(SRC, "out", c.id + ".json"), JSON.stringify(b.view, null, 1) + "\n");
        console.log("built " + c.id + ": " + Object.keys(b.files).length + " pages, sim, teacher" + ((c.demos || []).length ? ", " + c.demos.length + " demo" : ""));
      }
      entry.built = true; entry.blurb = c.blurb; built++;
      entry.items = c.lessons.map(function (L, k) { return ["lesson", c.id + "-l" + (k + 1), L.title, +L.min]; })
        .concat([["sim", c.id + "-sim", c.sim.title, 2 * c.sim.steps.length], ["project", c.id + "-cap", c.capstone.title, 60], ["unit", c.id + "-unit", "Unit test", 20]]);
    }
    G.courses.push(entry);
  });
  catalog.groups.push(G);
});
var nc = catalog.groups.reduce(function (a, g) { return a + g.courses.length; }, 0);
catalog.totals = { groups: catalog.groups.length, courses: nc, built: built, lessons: nc * plan.perCourse.lessons, sims: nc * plan.perCourse.sims };
write(path.join(OUT, "catalog.js"), "window.RA2Bridge=" + js(catalog) + ";\n");
var lf = path.join(ROOT, "learn.js"), src = fs.readFileSync(lf, "utf8"), re = /\/\*BRIDGE\*\/[\s\S]*?\/\*END\*\//;
if (!re.test(src)) { console.error("learn.js is missing the /*BRIDGE*/…/*END*/ markers"); process.exit(1); }
fs.writeFileSync(lf, src.replace(re, function () { return "/*BRIDGE*/" + js(catalog.totals) + "/*END*/"; }));
var hf = path.join(ROOT, "home.js"), hs = fs.readFileSync(hf, "utf8");
if (!re.test(hs)) { console.error("home.js is missing the /*BRIDGE*/…/*END*/ markers"); process.exit(1); }
fs.writeFileSync(hf, hs.replace(re, function () { return "/*BRIDGE*/" + js({ built: built, lessons: built * plan.perCourse.lessons, sims: built * plan.perCourse.sims }) + "/*END*/"; }));
console.log("College Bridge catalog: " + built + " of " + nc + " courses built (bridge/catalog.js; totals in learn.js)");
