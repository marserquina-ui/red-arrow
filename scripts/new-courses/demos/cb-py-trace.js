/* cb-py-trace: step through Lesson 2's loop, total = 0; for r in [12, 0, 7, 20]: total = total + r. ES5, tap only. */
(window.RA2Demos = window.RA2Demos || {})["cb-py-trace"] = function (el) {
  var R = [12, 0, 7, 20], k, total, half, out, rows;
  function mk(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function line(t) { var li = mk("li", "", t); rows.appendChild(li); }
  function reset() { k = 0; total = 0; half = false; rows.innerHTML = ""; out.textContent = "total = 0 (before the loop)"; line(out.textContent); }
  function next() {
    if (k >= R.length) { out.textContent = "Loop done. print(total) shows " + total; return; }
    if (!half) { out.textContent = "r = " + R[k] + ", total = " + total + " (line 2 picks the next item)"; half = true; }
    else { total = total + R[k]; out.textContent = "r = " + R[k] + ", total = " + total + " (line 3 adds r)"; half = false; k++; }
    line(out.textContent);
  }
  var row = mk("div", "quiz-actions"), b = mk("button", "btn btn-solid", "Next line"), z = mk("button", "btn btn-outline", "Reset");
  b.type = z.type = "button"; b.onclick = next; z.onclick = reset; row.appendChild(b); row.appendChild(z);
  el.appendChild(mk("pre", "code", "total = 0\nfor r in [12, 0, 7, 20]:\n    total = total + r\nprint(total)"));
  el.appendChild(row);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  rows = mk("ol", "muted"); rows.setAttribute("aria-label", "Trace so far"); el.appendChild(rows);
  reset();
};
