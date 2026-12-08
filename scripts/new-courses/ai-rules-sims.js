#!/usr/bin/env node
/* Builds the two AI-rules path sims from the Simulation Designer's card data (local content folder):
     bridge/cb-nist-sim.js  "Run the RMF on Ask Mar"  (NIST-RMF-SIM-SPEC-v1.md)
     bridge/cb-euact-sim.js "Sort the AI"             (EU-AI-ACT-SIM-SPEC-v1.md)
   Run from the repo root: node scripts/new-courses/ai-rules-sims.js [contentSimsSrcDir]
   9 scored steps (8 slots, one variant each, plus one unseen transfer, always last); 10 points each (max 90, pass 72),
   and the gates (S1, S5 and the transfer) fail only on Show me. FIL lines are DRAFT. */
"use strict";
var fs = require("fs"), path = require("path");
var SRC = process.argv[2] || "/workspace/red-arrow-content/sims/_src";
var OUT = path.join(__dirname, "..", "..", "bridge");
var snippet = fs.readFileSync(path.join(__dirname, "sim-slot-snippet.js"), "utf8");
var PATH = { label: "AI rules", of: 3, first: { id: "cb-euact", title: "The EU AI Act", href: "learn.html?course=certification#cb-euact" }, mod: { id: "certification", name: "Certification", href: "learn.html?course=certification" } };
function js(o) { return JSON.stringify(o).replace(/</g, "\\u003c").replace(/[\u2028\u2029]/g, " "); }

function card(c, extra) {
  var a = c.options.map(function (o) { return o[0]; }).indexOf(c.ans);
  if (a < 0) throw new Error(c.id + ": answer key not in options");
  var s = { id: c.id, q: c.stem[0], q_fil: c.stem[1], hints: [c.hint[0]], hints_fil: [c.hint[1]],
    choices: c.options.map(function (o) { return o[1]; }), choices_fil: c.options.map(function (o) { return o[2]; }), a: a,
    explain: c.options[a][3], explain_fil: c.options[a][4],
    why: c.options.map(function (o, j) { return j === a ? "" : o[3]; }), why_fil: c.options.map(function (o, j) { return j === a ? "" : o[4]; }) };
  if (c.safety) s.note = c.safety;
  for (var k in extra) s[k] = extra[k];
  return s;
}

/* ---------- NIST ---------- */
var N = require(path.join(SRC, "it-labs-data-nist.js")).sims[0];
var FN = [["🏛 GOVERN", "Who is in charge, and what are the rules?"], ["🗺 MAP", "Who is affected, and what could go wrong?"],
  ["📏 MEASURE", "How do we check, with tests that can fail?"], ["🛠 MANAGE", "What do we do about each risk, and when something goes wrong?"]];
function nistPanel(k, transfer, first) {
  var rows = FN.map(function (f, j) { return [f[0], transfer ? "Use it on the new case" : j < k ? "Done in an earlier round" : j === k ? "This round: " + f[1] : "Coming up"]; });
  if (first) rows.unshift(["About NIST", "NIST is a US group that publishes free, voluntary advice on AI risk. It is not a law in the Philippines. Here we borrow its four steps to look after Ask Mar."]);
  return { title: transfer ? "Transfer: a new case" : "Ask Mar risk register", cols: ["Function", "Status"], rows: rows };
}
var npool = [];
N.slots.forEach(function (sl, i) { sl.variants.forEach(function (v) {
  var k = Math.floor(i / 2), ex = { slot: sl.slot, panel: nistPanel(k, false, i === 0) };
  if (N.gates.indexOf(sl.slot) >= 0) ex.gate = sl.slot;
  npool.push(card(v, ex)); }); });
N.transfers.forEach(function (t) { npool.push(card(t, { transfer: true, gate: "transfer", panel: nistPanel(0, true) })); });
var nist = { title: "Run the RMF on Ask Mar", title_fil: "Patakbuhin ang RMF sa Ask Mar", badge: "Risk Runner", badge_fil: "Risk Runner", bridge: true, format: "slot", course: "cb-nist",
  after: "You ran the NIST AI RMF on Ask Mar: GOVERN (an owner and rules), MAP (who is affected and what could go wrong), MEASURE (tests that can fail) and MANAGE (a plan for each risk and for when something goes wrong), then used all four on a new case.",
  path: Object.assign({ n: 2 }, PATH), ui: { kind: "lab-panel", tapOnly: true, panels: [] },
  defaultIds: N.slots.map(function (sl) { return sl.variants[0].id; }).concat([N.transfers[0].id]), pool: npool };

/* ---------- EU ---------- */
var E = require(path.join(SRC, "it-labs-data-euai.js")).sims[0];
/* Release switch (Sim Designer's spec, S7b): the S7b feedback says Ask Mar shows the "learning helper, not a person" line.
   That is only true in a build whose Ask Mar panel (v2.js) has the line. Without it, S7b falls back to the old "shows none today" text. */
var PANEL_LINE = /Mar is a learning helper, not a person/.test(fs.readFileSync(path.join(__dirname, "..", "..", "v2.js"), "utf8"));
if (!PANEL_LINE) {
  E.slots.forEach(function (sl) { sl.variants.forEach(function (v) { if (v.id === "S7b") v.options.forEach(function (o) { if (o[0] === "tell") {
    o[3] = "With the planned fallback, Ask Mar would chat using AI, so Art. 50's duty applies: tell students they're talking to an AI. That notice is planned too; Ask Mar shows none today.";
    o[4] = "Sa planadong fallback, AI na ang gagamitin ng Ask Mar sa pakikipag-chat, kaya saklaw ng Art. 50: sabihin sa estudyante na AI ang kausap nila. Planado rin ang paalalang iyon; wala pa nito ang Ask Mar ngayon.";
  } }); }); });
}
console.log("Ask Mar panel line in v2.js: " + (PANEL_LINE ? "yes, S7b says Ask Mar shows it" : "NO, S7b uses the old 'shows none today' text"));
var BINS = [["banned", "⛔", "Banned", "Bawal"], ["high", "🔶", "High-risk", "Mataas na risk"], ["tell", "💬", "Must tell users", "Dapat ipaalam na AI"], ["minimal", "🌱", "Minimal", "Mababang risk"]];
function binOf(key) { if (/^high/.test(key)) return "high"; return key; }
function euPanel(first) {
  var rows = [["⛔ Banned", "Not allowed at all, whatever you add to it (Art. 5)"], ["🔶 High-risk", "Allowed, but only with strict duties, like a person who can check and stop it (Annex III)"],
    ["💬 Must tell users", "Allowed if people are told it's AI or that content is AI-made (Art. 50)"], ["🌱 Minimal", "Low risk: no new duties from the Act"]];
  if (first) rows.unshift(["About the Act", "The EU AI Act is a law of the European Union. It is not a law in the Philippines, and this is not legal advice. Here we sort AI the way the Act does, as if each case were used in the EU."]);
  return { title: "The four levels", cols: ["Level", "Meaning"], rows: rows };
}
function euCard(c, ex) {
  var keys = c.options.map(function (o) { return binOf(o[0]); }), isBins = keys.filter(function (k) { return ["banned", "high", "tell", "minimal"].indexOf(k) >= 0; }).length >= 3;
  if (isBins) { /* fixed bin order: Banned, High-risk, Must tell users, Minimal (any non-bin option, such as "not an AI system", goes last) */
    var rank = function (o) { var i = BINS.map(function (b) { return b[0]; }).indexOf(binOf(o[0])); return i < 0 ? 9 : i; };
    c = Object.assign({}, c, { options: c.options.slice().sort(function (x, y) { return rank(x) - rank(y); }) });
  }
  var s = card(c, ex);
  if (isBins) { s.bins = c.options.map(function (o) { var b = BINS.filter(function (b) { return b[0] === binOf(o[0]); })[0]; return b ? [b[1], b[2], b[3]] : null; }); }
  if (ex.slot !== "S5" && ex.slot !== "S6") s.fixed = true; /* only the bins stay fixed: the S5 and S6 duty choices shuffle */
  return s;
}
var epool = [];
E.slots.forEach(function (sl, i) { sl.variants.forEach(function (v) {
  var ex = { slot: sl.slot, panel: euPanel(i === 0) }; if (E.gates.indexOf(sl.slot) >= 0) ex.gate = sl.slot;
  epool.push(euCard(v, ex)); }); });
E.transfers.forEach(function (t) { epool.push(euCard(t, { transfer: true, gate: "transfer", panel: euPanel(false) })); });
var eu = { title: "Sort the AI", title_fil: "Isaayos ang AI", badge: "AI Sorter", badge_fil: "AI Sorter", bridge: true, format: "slot", course: "cb-euact",
  after: "You sorted AI the way the EU AI Act does (Banned, High-risk, Must tell users, Minimal), picked the duty each level brings, tried it on Ask Mar and used it on a new case.",
  path: Object.assign({ n: 1 }, PATH), ui: { kind: "lab-panel", tapOnly: true, panels: [] },
  defaultIds: E.slots.map(function (sl) { return sl.variants[0].id; }).concat([E.transfers[0].id]), mixSlots: ["S1", "S2", "S3", "S4"], pool: epool };

[["cb-nist-sim", nist], ["cb-euact-sim", eu]].forEach(function (p) {
  var by = {}; p[1].pool.forEach(function (s) { by[s.id] = s; });
  p[1].steps = p[1].defaultIds.map(function (id) { return by[id]; });
  p[1].ui.panels = p[1].steps.map(function (s) { return s.panel; });
  fs.writeFileSync(path.join(OUT, p[0] + ".js"), "(window.RA2BridgeSims=window.RA2BridgeSims||{})[" + JSON.stringify(p[0]) + "]=" + js(p[1]) + ";\n" + snippet.replace(/__ID__/g, p[0]));
  console.log("wrote bridge/" + p[0] + ".js: pool " + p[1].pool.length + ", steps " + p[1].steps.length + ", gates " + p[1].pool.filter(function (s) { return s.gate; }).map(function (s) { return s.id; }).join(","));
});
