/* cb-iso-risk: Lesson 4's PautangCrelvex risk register. Tap a risk to see its score before and after treatment. ES5, tap only, offline. */
(window.RA2Demos = window.RA2Demos || {})["cb-iso-risk"] = function (el) {
  var R = [["R1", "Women scored lower", 4, 4, "monthly fairness tests and human review", 2, 4],
    ["R2", "Rejection gives a code, no reason", 5, 3, "plain reasons and a one-day appeal", 2, 3],
    ["R3", "Reads more phone data than needed", 3, 5, "avoid: stop reading contacts", 1, 5],
    ["R4", "Model drifts after typhoon season", 3, 3, "re-test after each typhoon season", 2, 3],
    ["R5", "Staff rubber-stamp the AI", 4, 3, "written reason for each approval", 2, 3]], out, btns = [];
  function band(s) { return s >= 15 ? "high" : s >= 8 ? "medium" : "low"; }
  function mk(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function show(k) {
    var r = R[k], a = r[2] * r[3], b = r[5] * r[6];
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", i === k ? "true" : "false");
    out.textContent = r[0] + " " + r[1] + ": before " + r[2] + " × " + r[3] + " = " + a + " (" + band(a) + "). After " + r[4] + ": " + r[5] + " × " + r[6] + " = " + b + " (" + band(b) + ").";
  }
  el.appendChild(mk("p", "", "Likelihood × impact, 1 to 5 each. Tap a risk:"));
  var row = mk("div", "quiz-actions");
  for (var i = 0; i < R.length; i++) (function (k) { var b = mk("button", "btn btn-outline", R[k][0]); b.type = "button"; b.onclick = function () { show(k); }; btns.push(b); row.appendChild(b); })(i);
  el.appendChild(row);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  show(0);
};
