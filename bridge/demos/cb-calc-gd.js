/* cb-calc-gd: gradient descent on L(c) = mean of (y - c)^2 for y = 2, 4, 9 (Lesson 4). ES5, tap only, offline. */
(window.RA2Demos = window.RA2Demos || {})["cb-calc-gd"] = function (el) {
  var Y = [2, 4, 9], rates = [0.25, 0.5, 1.1], eta = 0.25, c, n, out, btns = [];
  function mk(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function loss(x) { var s = 0; for (var i = 0; i < Y.length; i++) s += (Y[i] - x) * (Y[i] - x); return s / Y.length; }
  function f(x) { return String(Math.round(x * 10000) / 10000).replace("-", "−"); }
  function show() {
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", rates[i] === eta ? "true" : "false");
    out.textContent = "η = " + eta + ", step " + n + ": c = " + f(c) + ", loss = " + loss(c).toFixed(2);
  }
  function reset(r) { eta = r; c = 0; n = 0; show(); }
  function step() { c = c - eta * 2 * (c - 5); n++; show(); }
  var row = mk("div", "quiz-actions");
  for (var i = 0; i < rates.length; i++) (function (r) {
    var b = mk("button", "btn btn-outline", "η = " + r); b.type = "button"; b.onclick = function () { reset(r); }; btns.push(b); row.appendChild(b);
  })(rates[i]);
  var s = mk("button", "btn btn-solid", "Step"); s.type = "button"; s.onclick = step; row.appendChild(s);
  el.appendChild(mk("p", "", "Pick a learning rate (it restarts at c = 0), then tap Step."));
  el.appendChild(row);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  reset(0.25);
};
