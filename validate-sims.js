const fs = require("fs");
const path = require("path");
const sims = require("./sims-v3.js");
const ids = ["hinog", "factcheck", "hotline", "soc", "wifi", "pc"];
const errors = [];
const blob = JSON.stringify(sims);

for (const id of ids) {
  if (!sims[id]) errors.push("missing " + id);
}
for (const [id, sim] of Object.entries(sims)) {
  if (!ids.includes(id)) errors.push("unexpected key " + id);
  if (!sim.title || !sim.badge || !sim.after) errors.push(id + ": missing title/badge/after");
  if (!sim.ui) errors.push(id + ": missing ui");
  const n = (sim.steps || []).length;
  if (n < 6 || n > 8) errors.push(id + ": " + n + " steps, need 6-8");
  (sim.steps || []).forEach((s, i) => {
    const p = id + " step " + (i + 1);
    ["q", "q_fil", "explain", "explain_fil"].forEach((k) => {
      if (!s[k]) errors.push(p + ": missing " + k);
    });
    if (!Array.isArray(s.choices) || !Array.isArray(s.choices_fil) || s.choices.length !== s.choices_fil.length)
      errors.push(p + ": choices length mismatch");
    if (!Array.isArray(s.hints) || s.hints.length !== 2) errors.push(p + ": need 2 hints");
    if (!Array.isArray(s.hints_fil) || s.hints_fil.length !== 2) errors.push(p + ": need 2 hints_fil");
    if (!(s.a >= 0 && s.a < (s.choices || []).length)) errors.push(p + ": answer out of range");
  });
}

const forbidden = [
  /\bGCash\b/, /\bPLDT\b/, /Khan Academy/i, /khanacademy/i,
  /gcash-verify-secure/, /\.tk\b/, /gcash\.com/i, /pldt\.com/i,
  /\bShopee\b/, /\bLBC\b/,
  /\bShoppee\b/, /\bLBX\b/,
  /\bPLDN\b/,
];
for (const re of forbidden) {
  if (re.test(blob)) errors.push("forbidden pattern: " + re);
}

// phone numbers (not times like 08:14)
if (/\b0\d{9,10}\b/.test(blob) || /\+63\d{8,}/.test(blob) || /\(\d{2}\)\s*\d{3,}/.test(blob))
  errors.push("possible phone number in content");

const ipRe = /\b(\d{1,3}(?:\.\d{1,3}){3})\b/g;
let m;
while ((m = ipRe.exec(blob))) {
  const ip = m[1];
  if (
    !ip.startsWith("192.0.2.") &&
    !ip.startsWith("198.51.100.") &&
    !ip.startsWith("203.0.113.")
  ) {
    errors.push("non-documentation IP: " + ip);
  }
}

if (!/If anyone threatens you or asks for photos, stop and tell an adult/.test(blob))
  errors.push("missing required threat line");
if (!/Kung may nagbabanta o humihingi ng litrato, tumigil at magsabi sa adult/.test(blob))
  errors.push("missing required threat line (fil)");

const mustExample = ["gkash-verify.example", "padalapagong-pay.example", "bangusnet-pay.example"];
for (const d of mustExample) if (!blob.includes(d)) errors.push("missing expected domain " + d);

// factcheck marks
const items = sims.factcheck.ui.items;
const marks = Object.fromEntries(items.map((x) => [x.id, x.mark]));
const expect = { cb1: "true", cb2: "true", cb3: "true", cb4: "true", cb5: "false", cb6: "false", cb7: "check", cb8: "check" };
for (const [k, v] of Object.entries(expect)) {
  if (marks[k] !== v) errors.push("factcheck mark " + k + " is " + marks[k] + ", expected " + v);
}

if (sims.hotline.steps[6].a !== 0) errors.push("hotline first-response step should be tell a parent or teacher (index 0)");
if (sims.hotline.ui.messages.length !== 8) errors.push("hotline ui should have 8 messages");
if (sims.hinog.ui.training.length !== 12) errors.push("hinog training should have 12 cards");
if (sims.wifi.ui.lights.length !== 4) errors.push("wifi should have 4 lights");

// College Bridge sims (bridge/*-sim.js, built by scripts/new-courses/build.js): English-only, lab-panel board,
// 8 steps, 3 choices, 2 hints, and a "why" for every wrong choice with "" at the right answer.
const bdir = path.join(__dirname, "bridge");
const bridgeCounts = {};
if (fs.existsSync(bdir)) {
  for (const f of fs.readdirSync(bdir).filter((x) => /-sim\.js$/.test(x)).sort()) {
    const win = {};
    new Function("window", "document", fs.readFileSync(path.join(bdir, f), "utf8"))(win, { addEventListener() {}, querySelector() { return null; } });
    for (const [id, sim] of Object.entries(win.RA2BridgeSims || {})) {
      const p0 = "bridge " + id;
      if (id + ".js" !== f) errors.push(p0 + ": file name should be " + id + ".js");
      if (!/^cb-[a-z]+-sim$/.test(id)) errors.push(p0 + ": id must look like cb-<course>-sim");
      if (!sim.title || !sim.badge || !sim.after) errors.push(p0 + ": missing title/badge/after");
      if (!sim.ui || sim.ui.kind !== "lab-panel") errors.push(p0 + ": needs ui.kind lab-panel");
      const steps = sim.steps || [];
      /* AI-rules slot sims (ai-rules-sims.js): 9 steps (8 slots + transfer), 4 choices, 1 hint, a pool of 2 variants per slot + 2 transfers */
      const slot = sim.format === "slot", NC = slot ? 4 : 3, NH = slot ? 1 : 2;
      if (steps.length !== (slot ? 9 : 8)) errors.push(p0 + ": " + steps.length + " steps, need " + (slot ? 9 : 8));
      if (slot) {
        if (!Array.isArray(sim.pool) || sim.pool.length !== 18) errors.push(p0 + ": slot pool needs 18 cards");
        if (!steps.length || !steps[steps.length - 1].transfer) errors.push(p0 + ": the transfer must be the last step");
        (sim.pool || []).forEach((s) => { if (!s.q_fil || !Array.isArray(s.choices_fil) || s.choices_fil.length !== s.choices.length) errors.push(p0 + " " + s.id + ": FIL draft fields missing"); });
        if ((sim.pool || []).filter((s) => s.gate && !s.transfer).length !== 4) errors.push(p0 + ": two gate slots (4 cards) expected");
      }
      if (!sim.ui || !Array.isArray(sim.ui.panels) || sim.ui.panels.length !== steps.length) errors.push(p0 + ": need one panel per step");
      steps.forEach((s, i) => {
        const p = p0 + " step " + (i + 1);
        if (!s.q || !s.explain) errors.push(p + ": missing q or explain");
        if (!Array.isArray(s.choices) || s.choices.length !== NC) errors.push(p + ": need " + NC + " choices");
        if (!Array.isArray(s.hints) || s.hints.length !== NH) errors.push(p + ": need " + NH + " hints");
        if (!(s.a >= 0 && s.a < (s.choices || []).length)) errors.push(p + ": answer out of range");
        if (!Array.isArray(s.why) || s.why.length !== (s.choices || []).length) errors.push(p + ": why must match choices");
        else s.why.forEach((w, j) => { if (j === s.a ? w !== "" : !w) errors.push(p + ": why[" + j + "] " + (j === s.a ? "must be \"\" at the right answer" : "is empty")); });
        const pan = sim.ui && sim.ui.panels && sim.ui.panels[i];
        if (!pan || !pan.title || !Array.isArray(pan.rows) || !pan.rows.length) errors.push(p + ": panel needs a title and rows");
        if (pan && pan.chart && pan.chart.labels.length !== pan.chart.values.length) errors.push(p + ": chart labels/values mismatch");
      });
      const b = JSON.stringify(sim);
      for (const re of forbidden) if (re.test(b)) errors.push(p0 + ": forbidden pattern " + re);
      if (/\b0\d{9,10}\b/.test(b) || /\+63\d{8,}/.test(b)) errors.push(p0 + ": possible phone number");
      let mm; const ipr = /\b(\d{1,3}(?:\.\d{1,3}){3})\b/g;
      while ((mm = ipr.exec(b))) if (!/^(192\.0\.2|198\.51\.100|203\.0\.113)\./.test(mm[1])) errors.push(p0 + ": non-documentation IP " + mm[1]);
      bridgeCounts[id] = steps.length;
    }
  }
}

if (errors.length) {
  console.error("FAIL");
  errors.forEach((e) => console.error(" - " + e));
  process.exit(1);
}
const counts = Object.fromEntries(ids.map((id) => [id, sims[id].steps.length]));
console.log("OK", counts, "bridge", bridgeCounts);
