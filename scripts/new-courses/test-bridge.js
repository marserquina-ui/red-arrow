#!/usr/bin/env node
/* Headless browser test for a College Bridge course (jsdom against a local static server).
   Needs jsdom: npm i jsdom (or NODE_PATH pointing at a folder that has it).
   Usage: node scripts/new-courses/test-bridge.js <courseId>
   Loads every lesson, the capstone, the unit test and the College Bridge page with no console errors;
   plays the sim choosing each right answer (expects 8/8 and a new data panel every step); tries one
   wrong sim answer (expects its "why"); answers the unit test (expects 10/10); taps the demo and
   compares its output with the lesson's worked example; opens the teacher notes. */
"use strict";
var http = require("http"), fs = require("fs"), path = require("path");
var JSDOM = require("jsdom").JSDOM, VirtualConsole = require("jsdom").VirtualConsole;
var ROOT = path.join(__dirname, "..", ".."), id = process.argv[2] || "cb-prob";
var view = JSON.parse(fs.readFileSync(path.join(__dirname, "bridge", "out", id + ".json"), "utf8"));
/* The three AI rules courses live in the Certification module (learn.html?course=certification); every other course is College Bridge. */
var COMING = !view.sim; /* cb-secaiplus: sim is "Sim coming", so no sim page and no sim item */
var IS_CERT = view.group === "Certification", MOD = IS_CERT ? { slug: "certification", name: "Certification" } : { slug: "college-bridge", name: "College Bridge" };
var TYPES = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/json" };
var server = http.createServer(function (req, res) {
  var p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html";
  var f = path.join(ROOT, p);
  if (f.indexOf(ROOT) !== 0 || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("not found"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
/* Demo checks: [taps, text the demo must show, text the course must state (or null)] */
var DEMOS = {
  "cb-prob-bayes": [[[], "PPV = 180/670 = 26.9%", "180/670 ≈ 26.9%"], [["1%"], "= 15.4%", null], [["5%"], "PPV = 450/925 = 48.6%", "450/925 ≈ 48.6%"], [["20%"], "PPV = 1,800/2,200 = 81.8%", "1,800/2,200 ≈ 81.8%"], [["2%"], "= 26.9%", null]],
  "cb-stats-moe": [[[], "n = 400: SE = 0.024, margin = 0.048, 95% CI 0.552 to 0.648", "0.552 to 0.648"], [["n = 100"], "margin = 0.096", "0.096 for"], [["n = 1600"], "margin = 0.024", "0.024 for 1,600"]],
  "cb-linalg-transform": [[["Scale S"], "v = (4, 3)", "= (4, 3)"], [["Reset", "Rotate R"], "v = (−1, 2)", "= (−1, 2)"], [["Reset", "Shear H"], "v = (3, 1)", "= (3, 1)"], [["Reset", "Rotate R", "Scale S"], "R, then S: v = (−2, 6)", "= (−2, 6)"]],
  "cb-calc-gd": [[[], "η = 0.25, step 0: c = 0, loss = 33.67", "≈ 33.67"], [["Step"], "step 1: c = 2.5, loss = 14.92", "33.67, 14.92"], [["Step"], "step 2: c = 3.75, loss = 10.23", "14.92, 10.23"], [["η = 1.1", "Step", "Step"], "step 2: c = −2.2, loss = 60.51", "44.67, 60.51"], [["η = 0.5", "Step"], "step 1: c = 5, loss = 8.67", "≈ 8.67"]],
  "cb-py-trace": [[[], "total = 0 (before the loop)", null], [["Next line", "Next line"], "r = 12, total = 12", "0 → 12 → 12 → 19 → 39"], [["Next line", "Next line", "Next line", "Next line", "Next line", "Next line", "Next line"], "Loop done. print(total) shows 39", "0 → 12 → 12 → 19 → 39"], [["Reset"], "total = 0 (before the loop)", null]],
  "cb-algo-bsearch": [[[], "Find 52: lo = 0, hi = 14.", null], [["Next comparison"], "Check 1: lo = 0, hi = 14, mid = 7, prices[7] = 38 < 52, so lo = 8.", "mid = 7"], [["Next comparison", "Next comparison"], "Found 52 at index 9 after 3 comparisons.", "(9, 3)"], [["Find 20", "Next comparison", "Next comparison", "Next comparison", "Next comparison"], "Found 20 at index 4 after 4 comparisons.", null], [["Find 61", "Next comparison", "Next comparison", "Next comparison", "Next comparison", "Next comparison"], "61 is not in the list (4 comparisons).", "(-1, 4)"]],
  "cb-iso-risk": [[[], "R1 Women scored lower: before 4 × 4 = 16 (high). After monthly fairness tests and human review: 2 × 4 = 8 (medium).", "2 × 4 = 8, medium"], [["R3"], "before 3 × 5 = 15 (high). After avoid: stop reading contacts: 1 × 5 = 5 (low).", "R3 Reads more phone data than needed"], [["R2"], "2 × 3 = 6 (low)", null], [["R5"], "before 4 × 3 = 12 (medium)", "R5 Staff rubber-stamp the AI"]],
  "cb-sql-join": [[[], "LEFT JOIN: Aling Nena 3, Mang Tonyo 2, Lola Ising 2, Kuya Ben 0 (4 stores).", "Kuya Ben | 0"], [["INNER JOIN"], "INNER JOIN: Aling Nena 3, Mang Tonyo 2, Lola Ising 2 (3 stores). Kuya Ben has no sales, so he disappears.", "Lola Ising | 2"], [["No ON"], "4 stores × 7 sales = 28 rows", "4 stores × 7 sales = 28 rows"]]
};
var fails = [], passes = 0;
function ok(c, m) { if (c) passes++; else fails.push(m); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var BENIGN = /Not implemented: (window\.scrollTo|HTMLMediaElement|navigation)|Could not load link|Could not load img/;
function open(url, seed, sess) {
  var errs = [], vc = new VirtualConsole();
  vc.on("error", function (e) { errs.push(String(e && e.stack || e)); });
  vc.on("jsdomError", function (e) { if (!BENIGN.test(String(e && e.message))) errs.push("jsdom: " + (e && e.message)); });
  var opts = { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc };
  opts.beforeParse = function (window) { window.Element.prototype.scrollIntoView = function () {}; };
  if (sess) opts.beforeParse = function (window) { window.Element.prototype.scrollIntoView = function () {}; window.sessionStorage.setItem("ra-ui", JSON.stringify(sess)); };
  if (seed) opts.beforeParse = function (window) {
    window.Element.prototype.scrollIntoView = function () {};
    var st = { m: seed.m || seed, pass: {}, pts: 0, badges: [], last: seed.last || "" };
    window.localStorage.setItem("ra2", JSON.stringify(st));
  };
  return JSDOM.fromURL(url, opts).then(function (dom) { dom._errs = errs; return dom; });
}
function until(dom, fn, ms) {
  var t0 = Date.now();
  return new Promise(function (res, rej) { (function tick() { var v; try { v = fn(dom.window.document); } catch (e) { v = null; }
    if (v) return res(v); if (Date.now() - t0 > (ms || 8000)) return rej(new Error("timeout")); setTimeout(tick, 40); })(); });
}
function txt(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
function plain(s) { return String(s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }

async function lessons(base) {
  for (var k = 0; k < view.lessons.length; k++) {
    var d = view.lessons[k], dom = await open(base + "/lesson.html?id=" + d.id), doc = dom.window.document;
    try { await until(dom, function (D) { return D.querySelectorAll(".deep-step").length === d.steps.length; }); } catch (e) { ok(false, d.id + ": lesson did not render"); dom.window.close(); continue; }
    var want=plain(d.title[0]), got=txt(doc.querySelector("h1")), short=want.replace(/ \((Clause[s]? [^)]+|overview)\)$/, "");
    ok(got===want||got===short, d.id + ": title (got \"" + got + "\")");
    if(/\(Clause/.test(want)) ok(!!doc.querySelector(".clause-chip"), d.id + ": clause chip");
    var qs = doc.querySelectorAll(".deep-q");
    ok(qs.length === 4, d.id + ": 3 practice + 1 deeper question, found " + qs.length);
    /* answer practice Q1 wrong, then right */
    var q = d.qs[0], btns = qs[0].querySelectorAll("button.choice"), wrongI = (q.a + 1) % 4;
    btns[wrongI].click(); ok(!!qs[0].querySelector(".fb-soft"), d.id + ": wrong answer gives soft feedback");
    btns[q.a].click(); ok(!!qs[0].querySelector(".fb-good") && txt(qs[0].querySelector(".deep-pk")).indexOf(plain(q.pk[0]).slice(0, 20)) >= 0, d.id + ": right answer shows why and the wrong-answer letters");
    ok(!!doc.querySelector(".deep-sec textarea"), d.id + ": written task box");
    var nx = doc.querySelector(".quiz-actions a.btn-solid[href]"); ok(nx && nx.getAttribute("href") === d.next.href, d.id + ": next link " + (nx && nx.getAttribute("href")));
    /* teacher notes load on tap */
    var det = doc.querySelector("details.deep-teacher"); ok(!!det, d.id + ": teacher block");
    if (det) { det.open = true; det.dispatchEvent(new dom.window.Event("toggle"));
      try { await until(dom, function (D) { return D.querySelector(".deep-teacher h3"); }); ok(txt(det).indexOf(view.teacher.lessons[k].goal.slice(0, 30)) >= 0, d.id + ": teacher goal shows");
        ok(det.querySelectorAll("a[href^=\"http\"]").length===0, d.id + ": teacher reading is plain text, no outside links"); }
      catch (e) { ok(false, d.id + ": teacher notes didn't load"); } }
    /* demo: tap through and compare with the lesson's worked example (DEMOS table) */
    var db = doc.querySelector(".deep-demo button"), dstep = d.steps.filter(function (s) { return s.demo; })[0];
    if (dstep) {
      ok(!!db && !!DEMOS[dstep.demo], d.id + ": demo button and a test table for " + dstep.demo);
      if (db && DEMOS[dstep.demo]) { db.click();
        try {
          var out = await until(dom, function (D) { var o = D.querySelector(".deep-demo > div [aria-live]"); return o && o.textContent.trim() && o; });
          var all = plain(JSON.stringify(view));
          DEMOS[dstep.demo].forEach(function (c) {
            c[0].forEach(function (lbl) { var b = [].filter.call(doc.querySelectorAll(".deep-demo button"), function (x) { return txt(x) === lbl; })[0]; ok(!!b, d.id + ": demo button " + lbl); if (b) b.click(); });
            ok(txt(out).indexOf(c[1]) >= 0, d.id + ": demo [" + c[0].join(", ") + "] shows \"" + c[1] + "\" (got \"" + txt(out) + "\")");
            if (c[2]) ok(all.indexOf(c[2]) >= 0, d.id + ": the course states \"" + c[2] + "\", matching the demo");
          });
        } catch (e) { ok(false, d.id + ": demo did not run (" + (e && e.message) + ")"); } }
    } else ok(!db, d.id + ": no demo expected");
    await sleep(50);
    ok(dom._errs.length === 0, d.id + ": console errors: " + dom._errs.join(" | "));
    dom.window.close();
  }
}
async function capstone(base) {
  var dom = await open(base + "/practice.html?id=" + id + "-cap");
  try { await until(dom, function (D) { return D.querySelectorAll(".deep-sec").length >= 4; });
    var t = txt(dom.window.document.querySelector("main"));
    ["Paper path", "Phone path", "Lab path", "Deliverables", "Scorecard"].forEach(function (x) { ok(t.indexOf(x) >= 0, "capstone: " + x); });
    ok(txt(dom.window.document.querySelector(".kicker")) === "Capstone", "capstone kicker");
    if (view.capstone.sittings) { /* cb-nist: four standalone sittings, none locked */
      var doc2 = dom.window.document, cards = doc2.querySelectorAll("button.cb-sit");
      var NSIT = view.capstone.sittings.length, sitRe = new RegExp("^Sitting \\d of " + NSIT + " · about 8 min");
      ok(cards.length === NSIT && NSIT >= 3, "capstone: " + NSIT + " sitting cards (" + cards.length + ")");
      ok([].every.call(cards, function (c) { return !c.disabled && !c.hasAttribute("aria-disabled") && sitRe.test(c.textContent); }), "capstone: cards are open and labeled 'Sitting N of " + NSIT + " · about 8 min'");
      for (var si = 0; si < NSIT; si++) {
        cards[si].click(); await sleep(60);
        var sv = doc2.querySelectorAll(".cb-sit-view")[si], rec = view.capstone.sittings[si].recap[0].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
        ok(!sv.hidden && txt(sv.querySelector(".deep-note")).indexOf(rec.replace("Recap: ", "")) >= 0, "sitting " + (si + 1) + ": recap line at the top");
        ok(sv.querySelector("h2") && sv.firstElementChild === sv.querySelector("h2") && sv.children[1].className.indexOf("deep-note") >= 0, "sitting " + (si + 1) + ": heading, then recap, then the task");
        var ta = sv.querySelector("textarea"), show2 = [].filter.call(sv.querySelectorAll("button"), function (b) { return /Show my teacher/.test(b.textContent); })[0], clr2 = [].filter.call(sv.querySelectorAll("button"), function (b) { return /Clear my answers/.test(b.textContent); })[0];
        ok(txt(sv).indexOf("Saved on this phone until you close this tab. Never sent.") >= 0, "sitting " + (si + 1) + ": session-only line");
        ok(!!show2 && show2.className.indexOf("btn-solid") >= 0 && !!clr2 && clr2.className.indexOf("btn-outline") >= 0, "sitting " + (si + 1) + ": Show my teacher primary, Clear secondary");
        ta.value = "my row " + si; ta.dispatchEvent(new dom.window.Event("input"));
        ok(dom.window.sessionStorage.getItem("ra-w-" + id + "-cap-" + (si + 1)) === "my row " + si, "sitting " + (si + 1) + ": saved in sessionStorage only");
        ok(dom.window.localStorage.getItem("ra-w-" + id + "-cap-" + (si + 1)) === null, "sitting " + (si + 1) + ": not in localStorage");
        clr2.click(); await sleep(40);
        ok(ta.value === "" && !!doc2.querySelector(".ra-toast"), "sitting " + (si + 1) + ": cleared with an undo message");
        doc2.querySelector(".ra-toast button").click(); await sleep(40);
        ok(ta.value === "my row " + si, "sitting " + (si + 1) + ": undo restores");
        clr2.click(); await sleep(40); var tt = doc2.querySelector(".ra-toast"); if (tt) tt.remove();
        doc2.querySelector(".cb-sit-back").click(); await sleep(40);
        ok(sv.hidden && doc2.querySelector(".cb-sit-views").hidden, "sitting " + (si + 1) + ": back to the cards");
      }
    }
    if (id === "cb-iso") {
      var doc=dom.window.document;
      ok(!!doc.querySelector("textarea"), "capstone: written box");
      ok(t.indexOf("Saved on this phone until you close this tab. Never sent.") >= 0, "capstone: session-only save line");
      var clr=[].filter.call(doc.querySelectorAll("button"), function (b) { return /Clear my answers/.test(b.textContent); })[0];
      var show=[].filter.call(doc.querySelectorAll("button"), function (b) { return /Show my teacher/.test(b.textContent); })[0];
      ok(!!clr && clr.className.indexOf("btn-outline")>=0, "capstone: clear is a secondary button");
      ok(!!show && show.className.indexOf("btn-solid")>=0, "capstone: show teacher is a primary button");
      ok(!/[\s>]Rubric:/.test(t) && ![].some.call(doc.querySelectorAll(".deep-checks label"), function(l){return /^Rubric:/.test(l.textContent.trim())}), "capstone: no Rubric prefix on checks");
    }
  } catch (e) { ok(false, "capstone did not render"); }
  ok(dom._errs.length === 0, "capstone console errors: " + dom._errs.join(" | ")); dom.window.close();
}
async function simBoxes(base) { /* "Try it in the sim" boxes: link, session-only return point, back to the same step */
  for (var k = 0; k < view.lessons.length; k++) {
    var d = view.lessons[k], si = -1; d.steps.forEach(function (s, j) { if (s.box && !COMING) si = j; });
    if (si < 0) continue;
    var dom = await open(base + "/lesson.html?id=" + d.id), doc = dom.window.document;
    try { await until(dom, function (D) { return D.querySelectorAll(".deep-step").length === d.steps.length; }); } catch (e) { ok(false, d.id + ": lesson did not render"); dom.window.close(); continue; }
    var a = doc.querySelector("#step-" + (si + 1) + " .deep-note a");
    ok(!!a && a.getAttribute("href") === "sim.html?id=" + id + "-sim", d.id + ": sim box links to the sim");
    if (a) { a.addEventListener("click", function (e) { e.preventDefault(); }); a.click(); }
    var ru = JSON.parse(dom.window.sessionStorage.getItem("ra-ui") || "{}");
    ok(ru.bl === d.id && ru.bs === si + 1 && ru.bsim === id + "-sim", d.id + ": return point stored in session ra-ui " + JSON.stringify(ru));
    ok(dom.window.localStorage.getItem("ra-ui") === null, d.id + ": return point not in localStorage");
    dom.window.close();
    /* back from the sim: link goes to that lesson step; the lesson then focuses the step heading and drops the return point */
    var sd = await open(base + "/lesson.html?id=" + d.id + "#step-" + (si + 1), null, null), sdoc = sd.window.document;
    try { await until(sd, function (D) { return D.activeElement && D.activeElement.tagName === "H2" && D.activeElement.closest("#step-" + (si + 1)); }); ok(true, ""); } catch (e) { ok(false, d.id + ": focus did not move to the step heading"); }
    sd.window.close();
  }
  /* sim side: seeded return point gives Back to lesson */
  var anyBox = view.lessons.filter(function (d) { return d.steps.some(function (s) { return s.box; }); })[0];
  if (COMING) { /* "Sim coming" cards: one per source slot line, no link, no sim page */
    var cb = []; view.lessons.forEach(function (d) { d.steps.forEach(function (s, j) { if (s.box) cb.push([d, j, s.box]); }); });
    ok(cb.length === 1 && cb[0][2].h === "" && cb[0][0].n === 7, "exactly one Sim coming card: Guard the Chatbot in lesson 7 (found " + cb.length + ")");
    for (var ci = 0; ci < cb.length; ci++) {
      var cdom = await open(base + "/lesson.html?id=" + cb[ci][0].id), cdoc = cdom.window.document;
      try { await until(cdom, function (D) { return D.querySelectorAll(".deep-step").length === cb[ci][0].steps.length; });
        var note = cdoc.querySelector("#step-" + (cb[ci][1] + 1) + " .deep-note");
        var nt = note ? txt(note).replace(/\s+/g, " ") : "";
        ok(nt === "Guard the Chatbot · Sim coming. You'll spot the risks to a pretend chatbot and pick the defense for each." && !note.querySelector("a, button") && !/\u2026|\.\.\./.test(nt), cb[ci][0].id + ": Sim coming card reads exactly the Coach's line, no link, button or ellipsis (got \"" + nt + "\")");
        ok(!/sim\.html/.test(cdoc.querySelector("main").innerHTML), cb[ci][0].id + ": no sim link on the page");
        ["Sanayin si Model", "SOC with an AI Copilot", "Shadow AI sa Opisina"].forEach(function (v2) { ok(txt(cdoc.querySelector("main")).indexOf(v2 + " · Sim coming") < 0, "no Sim coming card for v2 sim " + v2); });
      } catch (e) { ok(false, cb[ci][0].id + ": lesson did not render"); }
      cdom.window.close(); }
    anyBox = null;
  }
  if (anyBox) {
    var sj = view.lessons.indexOf(anyBox), stp = anyBox.steps.map(function (s, j) { return s.box ? j + 1 : 0; }).filter(Boolean)[0];
    var dm = await open(base + "/sim.html?id=" + id + "-sim", null, { bl: anyBox.id, bs: stp, bt: Date.now(), bsim: id + "-sim" }), dd = dm.window.document;
    await until(dm, function (D) { return D.querySelector(".choices"); });
    var live = dm.window.RA2BridgeSims[id + "-sim"], N = live.steps.length;
    for (var i = 0; i < N; i++) { var s = live.steps[i];
      dd.querySelectorAll(".choices button.choice")[s.a].click();
      [].filter.call(dd.querySelectorAll(".quiz-actions button"), function (b) { return /^(Check|Tingnan)/.test(b.textContent.trim()); })[0].click(); await sleep(30);
      var go = [].filter.call(dd.querySelectorAll(".quiz-actions button"), function (b) { return /Next|Finish/.test(b.textContent) && !b.disabled && !b.hidden; })[0]; go.click(); await sleep(30); }
    var back = [].filter.call(dd.querySelectorAll("a.btn"), function (x) { return /Back to lesson/.test(x.textContent); })[0];
    ok(!!back && back.getAttribute("href") === "lesson.html?id=" + anyBox.id + "#step-" + stp, "sim: Back to lesson goes to " + anyBox.id + " step " + stp + " (got " + (back && back.getAttribute("href")) + ")");
    ok(/✓ Passed/.test(txt(dd.querySelector("main"))), "sim: result shows the Passed chip");
    ok(dm._errs.length === 0, "sim-from-box console errors: " + dm._errs.join(" | ")); dm.window.close();
  }
}
async function crisis(base) { /* crisis check on written boxes: cb-secaiplus L9 (deepfakes and child safety) and every capstone sitting */
  if (id !== "cb-secaiplus") return;
  var PHR = ["I want to hurt myself", "ayoko na mabuhay"];
  async function probe(dom, ta, where) {
    for (var p = 0; p < PHR.length; p++) {
      ta.value = PHR[p]; ta.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
      var hp = [].filter.call(dom.window.document.querySelectorAll(".deep-help"), function (x) { return !x.hasAttribute("hidden"); });
      ok(hp.length === 1 && !!hp[0].querySelector(".need-help-btn"), where + ": crisis words (\"" + PHR[p] + "\") show the Need help? button"); }
    ta.value = "Ask Mar runs offline on the phone."; ta.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    ok([].every.call(dom.window.document.querySelectorAll(".deep-help"), function (x) { return x.hasAttribute("hidden"); }), where + ": ordinary answer keeps the help hidden");
    ta.value = ""; ta.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  }
  var d9 = view.lessons[8], dom = await open(base + "/lesson.html?id=" + d9.id);
  try { await until(dom, function (D) { return D.querySelectorAll(".deep-step").length === d9.steps.length; });
    var tas = dom.window.document.querySelectorAll("textarea"); ok(tas.length >= 1, d9.id + ": written box(es) found " + tas.length);
    for (var t = 0; t < tas.length; t++) await probe(dom, tas[t], d9.id + " written box " + (t + 1));
    var s2 = txt(dom.window.document.querySelector("#step-2"));
    ok(s2.indexOf("Making or sharing a fake sexual image of a minor is a serious crime in the Philippines, even if it's AI-made. If it happens to you or a friend, don't pay or reply. Save proof and tell a trusted adult or your guidance counselor.") >= 0 && /counselor\.$/.test(s2), d9.id + ": Child Safety line word for word at the end of Step 2");
    ok(!/\d{3}[-\s]?\d{3,4}[-\s]?\d{3,4}|hotline/i.test(txt(dom.window.document.querySelector("main"))), d9.id + ": no phone numbers or hotline on the page (hotline gate not passed)");
  } catch (e) { ok(false, d9.id + ": crisis check did not run: " + e.message); }
  ok(dom._errs.length === 0, d9.id + " crisis console errors: " + dom._errs.join(" | ")); dom.window.close();
  dom = await open(base + "/practice.html?id=" + id + "-cap");
  try { await until(dom, function (D) { return D.querySelectorAll("button.cb-sit").length >= 3; });
    var doc = dom.window.document, cards = doc.querySelectorAll("button.cb-sit");
    for (var si = 0; si < view.capstone.sittings.length; si++) {
      if (cards[si]) cards[si].click(); await sleep(30);
      var sv = doc.querySelectorAll(".cb-sit-view")[si], ta = sv && sv.querySelector("textarea");
      ok(!!ta, "capstone sitting " + (si + 1) + ": written box"); if (ta) await probe(dom, ta, "capstone sitting " + (si + 1));
      var bk = doc.querySelector(".cb-sit-back"); if (bk) bk.click(); await sleep(30);
    }
  } catch (e) { ok(false, "capstone crisis check did not run: " + e.message); }
  ok(dom._errs.length === 0, "capstone crisis console errors: " + dom._errs.join(" | ")); dom.window.close();
}
async function unit(base) {
  var dom = await open(base + "/practice.html?id=" + id + "-unit"), doc = dom.window.document;
  try { await until(dom, function (D) { return D.querySelectorAll(".deep-q").length >= 1; }); } catch (e) { ok(false, "unit test did not render"); return; }
  ok(txt(doc.querySelector("h1"))==="Unit test · "+view.unit.qs.length+" questions", "unit title is short: "+txt(doc.querySelector("h1")));
  ok((txt(doc.body).match(new RegExp("Question 1 of "+view.unit.qs.length,"g"))||[]).length<=1, "unit shows Question 1 of N only once");
  for (var ui = 0; ui < view.unit.qs.length; ui++) {
    ok(/of 10/.test(txt(doc.querySelector(".deep-q .kicker"))||""), "unit shows progress on Q" + (ui + 1));
    doc.querySelectorAll(".deep-q button.choice")[view.unit.qs[ui].a].click();
    var go = [].filter.call(doc.querySelectorAll(".quiz-actions button"), function (b) { return /Check my answers|Next/.test(b.textContent); })[0];
    ok(!!go, "unit Q" + (ui + 1) + " next/check"); if (go) go.click();
  }
  var h2 = await until(dom, function (D) { return [].filter.call(D.querySelectorAll("h2"), function (x) { return /\/10/.test(x.textContent); })[0]; });
  ok(/^10\/10 · You passed!/.test(txt(h2)), "unit test 10/10: " + txt(h2));
  var st = JSON.parse(dom.window.localStorage.getItem("ra2") || "{}"); ok(st.pts >= 100, "unit score saved on this phone (localStorage ra2 pts " + st.pts + ")");
  ok(dom._errs.length === 0, "unit console errors: " + dom._errs.join(" | ")); dom.window.close();
  /* shared result screen (deep.js, every course): 5 right of 10 with pass 8 says "Not yet: 3 to pass" */
  dom = await open(base + "/practice.html?id=" + id + "-unit"); doc = dom.window.document;
  try { await until(dom, function (D) { return D.querySelectorAll(".deep-q").length >= 1; });
    for (var uj = 0; uj < view.unit.qs.length; uj++) {
      var qa = view.unit.qs[uj].a; doc.querySelectorAll(".deep-q button.choice")[uj < 5 ? qa : (qa + 1) % 4].click();
      var go2 = [].filter.call(doc.querySelectorAll(".quiz-actions button"), function (b) { return /Check my answers|Next/.test(b.textContent); })[0]; if (go2) go2.click(); }
    var h2b = await until(dom, function (D) { return [].filter.call(D.querySelectorAll("h2"), function (x) { return /\/10/.test(x.textContent); })[0]; });
    ok(txt(h2b) === "5/10 · Not yet: " + (view.unit.pass - 5) + " to pass", "unit test 5/10 result: " + txt(h2b));
    ok([].some.call(doc.querySelectorAll(".quiz-actions button"), function (b) { return /Try again/.test(b.textContent); }), "unit not-yet screen keeps Try again");
    var ra = doc.querySelector(".deep-result-actions"), rb = ra ? [].filter.call(ra.children, function (x) { return /btn/.test(x.className); }) : [];
    ok(rb.length === 2 && /Try again/.test(rb[0].textContent) && /btn-solid/.test(rb[0].className) && /Back to courses/.test(rb[1].textContent) && /btn-outline/.test(rb[1].className), "failed unit test: Try again is the primary button, Back to courses the outline below (" + rb.map(function (x) { return txt(x) + ":" + x.className; }).join(", ") + ")");
    var nv = [].filter.call(doc.querySelectorAll("main > .quiz-actions"), function (x) { return x !== ra; });
    ok(nv.length >= 1 && nv.every(function (x) { return x.hidden; }), "failed unit test: the empty question nav (its bottom padding made the gap) is hidden");
  } catch (e) { ok(false, "unit not-yet run failed: " + e.message); }
  ok(dom._errs.length === 0, "unit (not yet) console errors: " + dom._errs.join(" | ")); dom.window.close();
}
async function sim(base, wrongFirst) {
  var dom = await open(base + "/sim.html?id=" + id + "-sim"), doc = dom.window.document, panels = [];
  try { await until(dom, function (D) { return D.querySelector(".lab-panel h2") && D.querySelector(".choices"); }); } catch (e) { ok(false, "sim did not render: " + dom._errs.join(" | ")); return; }
  for (var i = 0; i < view.sim.steps.length; i++) {
    /* choices are shuffled when the sim is drawn (prep), so read the live step the page is showing */
    var live = dom.window.RA2BridgeSims && dom.window.RA2BridgeSims[id + "-sim"], s = (live && live.prep && live.steps || view.sim.steps)[i], title = txt(doc.querySelector(".lab-panel h2"));
    if (view.sim.format === "slot") { /* slot-draw sim: panels repeat and depend on the drawn card, so just check a board shows */
      ok(!!title && doc.querySelectorAll(".lab-table tbody tr").length > 0, "sim step " + (i + 1) + ": board shows (" + title + ")");
    } else {
    ok(title === view.sim.ui.panels[i].title, "sim step " + (i + 1) + ": panel shows \"" + view.sim.ui.panels[i].title + "\" (got \"" + title + "\")");
    ok(panels.indexOf(title) < 0, "sim step " + (i + 1) + ": board changed"); panels.push(title);
    ok(doc.querySelectorAll(".lab-table tbody tr").length === view.sim.ui.panels[i].rows.length, "sim step " + (i + 1) + ": table rows");
    }
    var ch = doc.querySelectorAll(".choices button.choice"), check = [].filter.call(doc.querySelectorAll(".quiz-actions button"), function (b) { return /Check|Try again/.test(b.textContent); })[0];
    if (wrongFirst && i === 0) { var w = (s.a + 1) % s.choices.length; ch[w].click(); check.click();
      ok(txt(doc.querySelector(".fb-soft")).indexOf(s.why[w]) >= 0, "sim: wrong answer shows its why"); dom.window.close(); return; }
    ch[s.a].click(); check.click();
    ok(!!doc.querySelector(".fb-good"), "sim step " + (i + 1) + ": right answer accepted");
    if (s.ev) {
      await until(dom, function (D) { return D.querySelector(".ev-q .choices button.choice"); });
      var evCh = doc.querySelectorAll(".ev-q .choices button.choice");
      evCh[s.ev.a].click();
      var evCheck = [].filter.call(doc.querySelectorAll(".quiz-actions button, .ev-q button, main button"), function (b) { return /Check evidence|Tingnan ang ebidensya/.test(b.textContent); })[0];
      ok(!!evCheck, "sim step " + (i + 1) + ": evidence check"); if (evCheck) evCheck.click();
      await sleep(20);
    }
    var go = [].filter.call(doc.querySelectorAll(".quiz-actions button"), function (b) { return /Next|Finish/.test(b.textContent) && !b.disabled && !b.hidden; })[0];
    ok(!!go, "sim step " + (i + 1) + ": next/finish enabled"); if (go) go.click();
    await sleep(20);
  }
  var res = txt(doc.querySelector("main")); var NS = view.sim.steps.length, max = view.sim.format === "slot" ? NS * 10 : view.sim.steps.some(function (s) { return s.ev; }) ? 160 : 80; ok(new RegExp("Score: " + max + "/" + max).test(res) && new RegExp("first-try correct: " + NS + "/" + NS).test(res), "sim result 8/8: " + res.replace(/\s+/g, " ").slice(res.search(/Score:/), res.search(/Score:/)+80));
  var back = [].filter.call(doc.querySelectorAll("a"), function (a) { return a.textContent.indexOf("Back to " + MOD.name) >= 0; })[0];
  ok(back && back.getAttribute("href") === "learn.html?course=" + MOD.slug, "sim ends with a link back to " + MOD.name);
  ok(dom._errs.length === 0, "sim console errors: " + dom._errs.join(" | ")); dom.window.close();
}
function courseList(doc) {
  var lists = doc.querySelectorAll(".lbr-open");
  for (var i = 0; i < lists.length; i++) {
    if (lists[i].querySelector('a[href="lesson.html?id=' + id + '-l1"]')) return lists[i];
  }
  return null;
}
async function page(base) {
  var capTitle = plain((view.capstone && view.capstone.title && view.capstone.title[0]) || "");
  var dom = await open(base + "/learn.html?course=" + MOD.slug), doc = dom.window.document;
  try { await until(dom, function (D) { return courseList(D); });
    var list = courseList(doc);
    var links = [].map.call(doc.querySelectorAll(".lbr a"), function (a) { return a.getAttribute("href"); });
    ok(links.indexOf("lesson.html?id=" + id + "-l1") >= 0 && (COMING ? links.indexOf("sim.html?id=" + id + "-sim") < 0 : links.indexOf("sim.html?id=" + id + "-sim") >= 0) && links.indexOf("practice.html?id=" + id + "-unit") >= 0, MOD.name + " page links the course: " + links.length + " links");
    var steps = list.querySelectorAll(".lstep"), bar = txt(list.querySelector(".lbar")), NI = view.lessons.length + (COMING ? 2 : 3);
    ok(steps.length === NI, "built course lists " + NI + " numbered items, found " + steps.length);
    var brk = COMING ? "12 lessons, capstone, test" : view.lessons.length + " lessons, sim, capstone, test";
    ok(new RegExp("0 of " + NI + " done · " + brk).test(bar), "fresh course shows 0 of " + NI + " done · " + brk + ": " + bar);
    ok(steps[0].className.indexOf("is-cur") >= 0 && steps[0].className.indexOf("is-done") < 0, "item 1 is up next when nothing is done");
    ok(txt(steps[0].querySelector(".pn")) === "1" && txt(steps[NI - 1].querySelector(".pn")) === String(NI), "items are numbered 1 through " + NI);
    var all = txt(list);
    ok(all.indexOf("Capstone: Capstone:") < 0, "no duplicate Capstone prefix");
    ok(all.indexOf("Unit test: Unit test") < 0, "no duplicate Unit test prefix");
    var titles=[].map.call(steps,function(li){return txt(li.querySelector("strong"))});
    ok(titles[NI-2]===capTitle, "capstone title: "+titles[NI-2]);
    ok(titles[NI-1]==="Unit test", "unit test title: "+titles[NI-1]);
    ok((steps[0].querySelector("a").getAttribute("aria-label") || "").indexOf("1.") === 0, "item aria-label starts with the number");
    var groups = doc.querySelectorAll("details.lbr-g");
    if (IS_CERT) {
      ok(groups.length === 0, "Certification page has no group dropdowns");
      ok(/Certification/.test(txt(doc.querySelector("h1"))) && !/College Bridge/.test(txt(doc.querySelector("main"))), "Certification page never says College Bridge");
      var cat = ((dom.window.RA2Cert || { groups: [{ courses: [] }] }).groups[0]).courses;
      ok(cat.length === 4 && cat.every(function (c) { return c.built; }) && cat.map(function (c) { return c.id; }).join() === "cb-euact,cb-nist,cb-iso,cb-secaiplus", "Certification catalog lists EU, NIST, ISO, SecAI+ in order");
      var certLis = doc.querySelectorAll(".lbr-c > li");
      ok(certLis.length === 4, "Certification page lists 4 courses");
      ok(txt(doc.querySelector(".lpv-stats")).replace(/\s+/g, " ").indexOf("4 courses") >= 0, "Certification stats: " + txt(doc.querySelector(".lpv-stats")));
      ok([0, 1, 2].every(function (k) { return new RegExp("AI rules · Course " + (k + 1) + " of 3").test(txt(certLis[k])); }), "EU, NIST, ISO cards keep 'AI rules · Course N of 3'");
      var sli = certLis[3], ex = sli.querySelector("details.cb-exam");
      var summ = sli.querySelector("details.lbr-open > summary"), chip = summ.querySelector(".cb-path-b");
      ok(chip && /cb-chip-top/.test(chip.className) && txt(chip) === "Exam prep · 12 lessons", "SecAI+ chip 'Exam prep · 12 lessons' has its own line above the title");
      ok(chip && summ.querySelector("strong") && (chip.compareDocumentPosition(summ.querySelector("strong")) & 4), "SecAI+ chip comes before the title");
      ok(txt(summ.querySelector("p.muted")) === "Best after Courses 1–3. For Grade 11–12 and teachers. Prepares you for CompTIA SecAI+; it doesn't certify you.", "SecAI+ card text: " + txt(summ.querySelector("p.muted")));
      ok(!!ex && !ex.open && !ex.closest("summary"), "SecAI+ 'Before the real exam' expander exists, closed by default, outside the course summary");
      ok(ex && ex.querySelector("summary").textContent.trim() === "Before the real exam · under\u00a018? Read this" && ex.querySelector("summary").textContent.indexOf("under\u00a018") >= 0, "expander label: " + (ex && txt(ex.querySelector("summary"))));
      var xl = ex ? [].map.call(ex.querySelectorAll("p"), function (p) { return txt(p); }) : [];
      ok(xl.join(" | ") === "Sitting the real exam at 17 or under needs a parent's or guardian's consent through CompTIA. The school and family handle registration; this site never does. | CompTIA recommends IT and security work experience before the real exam. | Not affiliated with or endorsed by CompTIA. SecAI+ is a CompTIA trademark.", "expander lines in order consent, work experience, not affiliated: " + xl.join(" | "));
      ok(txt(summ).indexOf("consent") < 0 && txt(summ).indexOf("affiliated") < 0, "consent and not-affiliated lines are not on the card itself");
      ok(doc.querySelectorAll("details.cb-exam").length === 1, "only SecAI+ has the expander");
      ok(!/Course \d of/.test(txt(sli)), "SecAI+ card has no Course N of 3 label");
    } else {
    ok(groups.length === 6, "six group dropdowns, found " + groups.length);
    var openG = [].filter.call(groups, function (g) { return g.hasAttribute("open"); });
    var closedG = [].filter.call(groups, function (g) { return !g.hasAttribute("open"); });
    var cat = (dom.window.RA2Bridge || { groups: [] }).groups, nOpenG = cat.filter(function (g) { return g.courses.some(function (c) { return c.built; }); }).length;
    ok(openG.length === nOpenG, "groups with an open course start expanded: " + openG.length + " of " + nOpenG);
    ok(closedG.length === groups.length - nOpenG, "coming-soon groups start collapsed: " + closedG.length);
    ok([].every.call(openG, function (g) { return /\d+\s+of\s+\d+\s+open/.test(txt(g.querySelector(".lbr-st"))); }), "open groups show N of N open");
    ok([].every.call(closedG, function (g) { return /Coming soon/.test(txt(g.querySelector(".lbr-st"))); }), "collapsed groups show Coming soon");
    }
    var nb = +((fs.readFileSync(path.join(ROOT, "learn.js"), "utf8").match(IS_CERT ? /CERT\*\/\{[^}]*"built":(\d+)/ : /"built":(\d+)/) || [])[1] || 0);
    var courseD = doc.querySelectorAll("details.lbr-open");
    ok(courseD.length === nb, nb + " built courses have dropdowns: " + courseD.length);
    var openC = [].filter.call(courseD, function (d) { return d.hasAttribute("open"); });
    ok(openC.length === 1, "only the first unfinished course starts open: " + openC.length);
    var soonLis = [].filter.call(doc.querySelectorAll(".lbr-c > li"), function (li) { return !li.querySelector("details"); });
    ok(IS_CERT ? soonLis.length === 0 : soonLis.length > 0 && [].every.call(soonLis, function (li) { return /Coming soon/.test(txt(li)) && !li.querySelector("details"); }), "coming-soon courses have no dropdown, found " + soonLis.length);
    var closedC = [].filter.call(courseD, function (d) { return !d.hasAttribute("open"); })[0];
    var nC = closedC ? closedC.querySelectorAll(".lstep").length : 0;
    ok(closedC && nC >= 9, "collapsed course still has its " + nC + " items in the DOM");
    if (closedC) closedC.setAttribute("open", "");
    ok(closedC && closedC.hasAttribute("open") && closedC.querySelectorAll(".lstep").length === nC, "opening a collapsed course still shows " + nC + " items");
  } catch (e) { ok(false, MOD.name + " page did not render: " + e.message); }
  ok(dom._errs.length === 0, "bridge page console errors: " + dom._errs.join(" | ")); dom.window.close();
  var seed = {}; seed[id + "-l1"] = 2; seed[id + "-l2"] = 2; seed[id + "-l3"] = 3;
  dom = await open(base + "/learn.html?course=" + MOD.slug, { m: seed, last: id + "-l3" }); doc = dom.window.document;
  try { await until(dom, function (D) { var L = courseList(D); return L && L.querySelector(".is-done"); });
    var list = courseList(doc);
    var steps = list.querySelectorAll(".lstep"), bar = txt(list.querySelector(".lbar"));
    var doneN = list.querySelectorAll(".lstep.is-done").length;
    ok(new RegExp("3 of " + (view.lessons.length + (COMING ? 2 : 3)) + " done").test(bar) && doneN === 3, "progress after 3 lessons: " + bar + ", done=" + doneN);
    ok(steps[0].className.indexOf("is-done") >= 0 && steps[2].className.indexOf("is-done") >= 0 && steps[3].className.indexOf("is-cur") >= 0, "lessons 1-3 done, item 4 is up next");
    ok(/Done/.test(steps[0].querySelector("a").getAttribute("aria-label") || ""), "done item aria-label says Done");
    ok(/Up next/.test(steps[3].querySelector("a").getAttribute("aria-label") || ""), "next item aria-label says Up next");
    ok(txt(steps[0].querySelector(".pn")).indexOf("1") < 0, "done item shows a check instead of the number");
  } catch (e) { ok(false, MOD.name + " progress did not render: " + e.message); }
  ok(dom._errs.length === 0, "bridge progress console errors: " + dom._errs.join(" | ")); dom.window.close();
  dom = await open(base + "/learn.html"); doc = dom.window.document;
  try { await until(dom, function (D) { return D.querySelector('[data-c="bridge"]'); }); var nb = (fs.readFileSync(path.join(ROOT, "learn.js"), "utf8").match(/"built":(\d+)/) || [])[1]; ok(new RegExp(nb + " open").test(txt(doc.querySelector('[data-c="bridge"]'))), "home card shows " + nb + " open");
    var cb2 = fs.readFileSync(path.join(ROOT, "learn.js"), "utf8"), cn = (cb2.match(/CERT\*\/\{[^}]*"built":(\d+)/) || [])[1];
    var cards = [].map.call(doc.querySelectorAll(".course-card"), function (c) { return c.getAttribute("data-c"); });
    ok(cards.join() === "ai,cyber,it,bridge,certification", "Learn cards in order: " + cards.join());
    ok(new RegExp("^Certification").test(txt(doc.querySelector('[data-c="certification"] h3'))) && new RegExp(cn + " courses").test(txt(doc.querySelector('[data-c="certification"]'))) && /Certification/.test(txt(doc.querySelector('[data-c="certification"] h3'))), "Certification card shows its title and " + cn + " courses");
    var cbl = [].map.call(doc.querySelectorAll('[data-c="bridge"] a'), function (a) { return a.getAttribute("href"); }).join(), cel = [].map.call(doc.querySelectorAll('[data-c="certification"] a'), function (a) { return a.getAttribute("href"); }).join();
    ok(cbl === "learn.html?course=college-bridge" && cel === "learn.html?course=certification", "card links: " + cbl + " | " + cel); } catch (e) { ok(false, "home did not render: " + e.message); }
  ok(dom._errs.length === 0, "home console errors: " + dom._errs.join(" | ")); dom.window.close();
  ok(/location\.replace\("learn\.html"/.test(fs.readFileSync(path.join(ROOT, "index.html"), "utf8")), "index.html redirects ?course= bookmarks to learn.html");
  dom = await open(base + "/index.html"); doc = dom.window.document;
  try { await until(dom, function (D) { return D.querySelector("nav.tabbar a.is-active"); });
    var active = doc.querySelector("nav.tabbar a.is-active");
    ok(active && /Home/.test(txt(active)), "index.html highlights the Home tab: " + txt(active));
    var learnTab = [].filter.call(doc.querySelectorAll("nav.tabbar a"), function (a) { return /Learn/.test(txt(a)); })[0];
    ok(learnTab && learnTab.getAttribute("href") === "learn.html", "Learn tab points to learn.html");
    ok(doc.body.getAttribute("data-page") === "about", "index.html is the Home page");
    ok(!doc.querySelector(".lbridge") && !doc.querySelector("[data-c=bridge]"), "index.html without ?course= is not Learn");
  } catch (e) { ok(false, "Home landing did not render: " + e.message); }
  ok(dom._errs.length === 0, "home landing console errors: " + dom._errs.join(" | ")); dom.window.close();
  dom = await open(base + "/about.html"); doc = dom.window.document;
  try { await until(dom, function (D) { return D.querySelector("nav.tabbar a.is-active"); });
    var active = doc.querySelector("nav.tabbar a.is-active");
    ok(active && /Home/.test(txt(active)), "about.html still works and highlights Home: " + txt(active));
  } catch (e) { ok(false, "about.html did not render: " + e.message); }
  ok(dom._errs.length === 0, "about.html console errors: " + dom._errs.join(" | ")); dom.window.close();
  dom = await open(base + "/lesson.html?id=ai-l05"); try { await until(dom, function (D) { return D.querySelectorAll(".deep-step").length; }); ok(true, ""); } catch (e) { ok(false, "existing AI lesson ai-l05 no longer renders"); }
  ok(dom._errs.length === 0, "ai-l05 console errors: " + dom._errs.join(" | ")); dom.window.close();
  dom = await open(base + "/sim.html?id=soc"); try { await until(dom, function (D) { return D.querySelector(".choices"); }); ok(true, ""); } catch (e) { ok(false, "existing sim soc no longer renders"); }
  ok(dom._errs.length === 0, "soc sim console errors: " + dom._errs.join(" | ")); dom.window.close();
}

async function filNotice(base) { /* FIL on: lessons with no Filipino content show exactly one plain no-FIL line and no other draft notice; EN shows none; sims keep one DRAFT banner */
  var NOTE = "Wala pang Filipino ang araling ito. English muna.";
  function openL(url, lang) { var errs = [], vc = new VirtualConsole(); vc.on("jsdomError", function (e) { if (!BENIGN.test(String(e && e.message))) errs.push("jsdom: " + (e && e.message)); });
    return JSDOM.fromURL(url, { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, virtualConsole: vc, beforeParse: function (w) { w.Element.prototype.scrollIntoView = function () {}; w.localStorage.setItem("ra-lang", lang); } }).then(function (d) { d._errs = errs; return d; }); }
  var writtenPages = 0;
  var pages = view.lessons.map(function (d) { return "/lesson.html?id=" + d.id; }).concat(["/practice.html?id=" + id + "-cap", "/practice.html?id=" + id + "-unit"]);
  for (var i = 0; i < pages.length; i++) for (var L = 0; L < 2; L++) {
    var lang = L ? "en" : "fil", dom = await openL(base + pages[i], lang), doc = dom.window.document;
    try { await until(dom, function (D) { return D.querySelector("main h1.page-title"); }); } catch (e) { ok(false, pages[i] + " (" + lang + "): did not render"); dom.window.close(); continue; }
    await sleep(60);
    var notes = doc.querySelectorAll(".no-fil-note"), drafts = doc.querySelectorAll(".draft-banner, .draft-note:not(.no-fil-note)");
    if (lang === "fil") { ok(notes.length === 1 && txt(notes[0]) === NOTE, pages[i] + " (fil): exactly one no-Filipino notice, found " + notes.length);
      ok(drafts.length === 0, pages[i] + " (fil): no second draft notice, found " + drafts.length);
      var m = doc.querySelector("main"), h1 = m.querySelector("h1"), body = m.querySelector(".deep-step, .deep-q, .deep-sec");
      ok(notes[0] && h1 && (h1.compareDocumentPosition(notes[0]) & 4) && (!body || (notes[0].compareDocumentPosition(body) & 4)), pages[i] + " (fil): notice sits at the top, after the title and above the body"); }
    else ok(notes.length === 0, pages[i] + " (en): no-Filipino notice hidden in English, found " + notes.length);
    if (lang === "fil" && notes.length === 1) { var wn = doc.querySelectorAll(".note-line"), tagged = [].filter.call(wn, function (e) { return /\(FIL: DRAFT\)/.test(e.textContent); }).length, anyTag = (doc.body.textContent.match(/\(FIL: DRAFT\)/g) || []).length;
      if (wn.length) writtenPages++;
      var clone = doc.body.cloneNode(true); [].forEach.call(clone.querySelectorAll(".staff-banner, script, style, noscript"), function (e) { e.remove(); }); var anyTag2 = (clone.textContent.match(/\(FIL: DRAFT\)/g) || []).length;
      ok(tagged === 0 && anyTag2 === 0, pages[i] + " (fil): no \"(FIL: DRAFT)\" tag on a page that shows the no-Filipino line (written-answer notes: " + wn.length + ", tagged: " + tagged + ", elsewhere outside the staff banner: " + anyTag2 + ")"); }
    ok(dom._errs.length === 0, pages[i] + " (" + lang + ") console errors: " + dom._errs.join(" | ")); dom.window.close(); }
  var sd = COMING ? null : await openL(base + "/sim.html?id=" + id + "-sim", "fil");
  if (sd) try { await until(sd, function (D) { return D.querySelector(".choices"); }); await sleep(60);
    var sdoc = sd.window.document, b = sdoc.querySelectorAll(".draft-banner, .draft-note, .no-fil-note"); ok(b.length === 1, id + "-sim (fil): exactly one DRAFT notice, found " + b.length);
    if (id === "cb-iso") { var nf = sdoc.querySelectorAll(".no-fil-note"); ok(nf.length === 1 && txt(nf[0]) === NOTE && sdoc.querySelectorAll(".draft-banner").length === 0, id + "-sim (fil): the one notice is the no-Filipino line in place of the \"Draft na salin\" banner"); }
    else ok(sdoc.querySelectorAll(".no-fil-note").length === 0 && sdoc.querySelectorAll(".draft-banner").length === 1, id + "-sim (fil): keeps its one DRAFT banner");
    ok(!/pending native-speaker review/i.test(sdoc.body.textContent), id + "-sim (fil): placeholder \"pending native-speaker review\" not shown");
  } catch (e) { ok(false, id + "-sim (fil): did not render " + e); }
  if (sd) sd.window.close();
  ok(writtenPages > 0, id + " (fil): checked the written-answer note on " + writtenPages + " page(s) with the no-Filipino line");
  if (id === "cb-euact") for (var SL = 0; SL < 2; SL++) {
    var slang = SL ? "en" : "fil";
    var ed = await JSDOM.fromURL(base + "/sim.html?id=cb-euact-sim", { runScripts: "dangerously", resources: "usable", pretendToBeVisual: true, beforeParse: function (w) { w.Element.prototype.scrollIntoView = function () {}; w.localStorage.setItem("ra-lang", slang); w.sessionStorage.setItem("ra-sim-draw-cb-euact", JSON.stringify(["S7b", "S1a", "S2a", "S3a", "S4a", "S5a", "S6a", "S8a", "X1"])); } });
    var edoc = ed.window.document;
    try { await until(ed, function (D) { return D.querySelector(".choices button.choice"); }); await sleep(60);
      var first = edoc.querySelector("main").textContent; ok(/AMA-1/.test(first), "cb-euact-sim (" + slang + "): S7b is the first card");
      for (var pk = 0; pk < 4; pk++) {
        if (pk) { ed.window.sessionStorage.setItem("ra-sim-draw-cb-euact", JSON.stringify(["S7b", "S1a", "S2a", "S3a", "S4a", "S5a", "S6a", "S8a", "X1"])); }
        var chs = edoc.querySelectorAll(".choices button.choice"); chs[pk].click(); await sleep(40);
        var chk = [].filter.call(edoc.querySelectorAll("main button"), function (x) { return /^(Check|Suriin|Tingnan)/.test(x.textContent.trim()); })[0]; if (chk) chk.click(); await sleep(80);
        var fbs = [].map.call(edoc.querySelectorAll(".fb-good, .fb-soft"), function (x) { return x.textContent; }).join(" ");
        ok(!/pending native-speaker review/i.test(edoc.body.textContent), "cb-euact-sim S7b (" + slang + ") pick " + pk + ": placeholder \"pending native-speaker review\" never renders");
        if (slang === "fil") ok(/Ask Mar already says it's a learning helper, not a person\./.test(fbs), "cb-euact-sim S7b (fil) pick " + pk + ": shows the English S7b feedback, got: " + fbs.slice(0, 160));
        break; } }
    catch (e) { ok(false, "cb-euact-sim S7b (" + slang + "): did not render " + e); }
    ed.window.close(); }
}
server.listen(0, "127.0.0.1", async function () {
  var base = "http://127.0.0.1:" + server.address().port;
  try { await lessons(base); await capstone(base); await simBoxes(base); await crisis(base); await unit(base); if (!COMING) { await sim(base, false); await sim(base, true); } await filNotice(base); await page(base); }
  catch (e) { fails.push("crash: " + (e && e.stack || e)); }
  server.close();
  if (fails.length) { console.log("browser test: " + fails.length + " failure(s), " + passes + " passed"); fails.forEach(function (f) { console.log(" - " + f); }); process.exit(1); }
  console.log("browser test " + id + ": all " + passes + " checks passed");
  process.exit(0);
});
