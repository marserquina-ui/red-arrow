/* cb-prob-bayes: 10,000 people, a test with sensitivity 90% and specificity 95%. Tap a prevalence. ES5, tap only, offline. */
(window.RA2Demos = window.RA2Demos || {})["cb-prob-bayes"] = function (el) {
  var N = 10000, SE = 0.9, SP = 0.95, prev = [1, 2, 5, 20], out, bar, btns = [];
  function c(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function mk(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function show(p) {
    var ill = N * p / 100, tp = Math.round(ill * SE), fn = ill - tp, ok = N - ill, fp = Math.round(ok * (1 - SP)), tn = ok - fp;
    var ppv = Math.round(1000 * tp / (tp + fp)) / 10;
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", prev[i] === p ? "true" : "false");
    out.textContent = "Prevalence " + p + "%. Ill: " + c(ill) + " (" + c(tp) + " test positive, " + c(fn) + " negative). Healthy: " +
      c(ok) + " (" + c(fp) + " test positive, " + c(tn) + " negative). Positives: " + c(tp + fp) + ". PPV = " + c(tp) + "/" + c(tp + fp) + " = " + ppv + "%.";
    bar.style.width = ppv + "%";
  }
  el.appendChild(mk("p", "", "Tap a prevalence (out of 10,000 people):"));
  var row = mk("div", "quiz-actions");
  for (var i = 0; i < prev.length; i++) (function (p) {
    var b = mk("button", "btn btn-outline", p + "%"); b.type = "button"; b.onclick = function () { show(p); }; btns.push(b); row.appendChild(b);
  })(prev[i]);
  el.appendChild(row);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  var track = mk("div", "bar"); track.setAttribute("aria-hidden", "true"); bar = mk("span"); track.appendChild(bar); el.appendChild(track);
  show(2);
};
