/* cb-stats-moe: 95% margin of error for p-hat = 0.6 at three sample sizes. ES5, tap only, offline. */
(window.RA2Demos = window.RA2Demos || {})["cb-stats-moe"] = function (el) {
  var P = 0.6, Z = 1.96, ns = [100, 400, 1600], out, bar, btns = [];
  function r3(x) { return (Math.round(x * 1000) / 1000).toFixed(3); }
  function mk(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function show(n) {
    var se = Math.sqrt(P * (1 - P) / n), me = Z * se;
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", ns[i] === n ? "true" : "false");
    out.textContent = "n = " + n + ": SE = " + r3(se) + ", margin = " + r3(me) + ", 95% CI " + r3(P - me) + " to " + r3(P + me) + ".";
    bar.style.marginLeft = Math.round(100 * (P - me)) + "%"; bar.style.width = Math.round(200 * me) + "%";
  }
  el.appendChild(mk("p", "", "p-hat = 0.6. Tap a sample size:"));
  var row = mk("div", "quiz-actions");
  for (var i = 0; i < ns.length; i++) (function (n) {
    var b = mk("button", "btn btn-outline", "n = " + n); b.type = "button"; b.onclick = function () { show(n); }; btns.push(b); row.appendChild(b);
  })(ns[i]);
  el.appendChild(row);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  var track = mk("div", "bar"); track.setAttribute("aria-hidden", "true"); bar = mk("span"); track.appendChild(bar); el.appendChild(track);
  show(400);
};
