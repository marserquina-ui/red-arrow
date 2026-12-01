/* cb-algo-bsearch: binary search on Lesson 3's 15 sorted prices, one comparison per tap. ES5, tap only, offline. */
(window.RA2Demos = window.RA2Demos || {})["cb-algo-bsearch"] = function (el) {
  var A = [5, 9, 12, 18, 20, 25, 31, 38, 44, 52, 60, 67, 75, 83, 90], T = [52, 20, 61], t, lo, hi, n, done, out, btns = [];
  function mk(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function start(x) {
    t = x; lo = 0; hi = A.length - 1; n = 0; done = false;
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", T[i] === x ? "true" : "false");
    out.textContent = "Find " + x + ": lo = 0, hi = 14. Tap Next comparison.";
  }
  function next() {
    if (done) return;
    if (lo > hi) { done = true; out.textContent = t + " is not in the list (" + n + " comparisons)."; return; }
    var mid = Math.floor((lo + hi) / 2), v = A[mid], s = "Check " + (++n) + ": lo = " + lo + ", hi = " + hi + ", mid = " + mid + ", prices[" + mid + "] = " + v;
    if (v === t) { done = true; out.textContent = s + ". Found " + t + " at index " + mid + " after " + n + " comparisons."; return; }
    if (v < t) { lo = mid + 1; s += " < " + t + ", so lo = " + lo + "."; } else { hi = mid - 1; s += " > " + t + ", so hi = " + hi + "."; }
    out.textContent = s;
  }
  el.appendChild(mk("p", "", "Prices: " + A.join(", ") + ". Pick a target:"));
  var row = mk("div", "quiz-actions");
  for (var i = 0; i < T.length; i++) (function (x) { var b = mk("button", "btn btn-outline", "Find " + x); b.type = "button"; b.onclick = function () { start(x); }; btns.push(b); row.appendChild(b); })(T[i]);
  var nb = mk("button", "btn btn-solid", "Next comparison"); nb.type = "button"; nb.onclick = next; row.appendChild(nb);
  el.appendChild(row);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  start(52);
};
