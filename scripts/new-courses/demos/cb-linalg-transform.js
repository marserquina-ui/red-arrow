/* cb-linalg-transform: apply S, R, H from Lesson 5 to v = (2, 1), one tap at a time. ES5, tap only, offline. */
(window.RA2Demos = window.RA2Demos || {})["cb-linalg-transform"] = function (el) {
  var M = { "Scale S": [2, 0, 0, 3], "Rotate R": [0, -1, 1, 0], "Shear H": [1, 1, 0, 1] }, v, steps, out, line, NS = "http://www.w3.org/2000/svg";
  function mk(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function f(n) { return String(n).replace("-", "\u2212"); }
  function draw() {
    var k = 12, x = Math.max(-7, Math.min(7, v[0])), y = Math.max(-7, Math.min(7, v[1]));
    line.setAttribute("x2", 90 + k * x); line.setAttribute("y2", 90 - k * y);
    out.textContent = (steps.length ? steps.join(", then ") + ": " : "Start: ") + "v = (" + f(v[0]) + ", " + f(v[1]) + ")";
  }
  function apply(name) { var m = M[name]; v = [m[0] * v[0] + m[1] * v[1], m[2] * v[0] + m[3] * v[1]]; steps.push(name.split(" ")[1]); draw(); }
  function reset() { v = [2, 1]; steps = []; draw(); }
  var row = mk("div", "quiz-actions");
  for (var name in M) (function (n) { var b = mk("button", "btn btn-outline", n); b.type = "button"; b.onclick = function () { apply(n); }; row.appendChild(b); })(name);
  var r = mk("button", "btn btn-outline", "Reset"); r.type = "button"; r.onclick = reset; row.appendChild(r);
  el.appendChild(row);
  var svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 180 180"); svg.setAttribute("width", "180"); svg.setAttribute("aria-hidden", "true");
  var ax = [[0, 90, 180, 90], [90, 0, 90, 180]];
  for (var i = 0; i < 2; i++) { var a = document.createElementNS(NS, "line"); a.setAttribute("x1", ax[i][0]); a.setAttribute("y1", ax[i][1]); a.setAttribute("x2", ax[i][2]); a.setAttribute("y2", ax[i][3]); a.setAttribute("stroke", "#999"); svg.appendChild(a); }
  line = document.createElementNS(NS, "line"); line.setAttribute("x1", 90); line.setAttribute("y1", 90); line.setAttribute("stroke", "#b3261e"); line.setAttribute("stroke-width", "4"); svg.appendChild(line);
  el.appendChild(svg);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  reset();
};
