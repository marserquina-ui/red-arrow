/* cb-sql-join: Lesson 4's stores and sales. Tap a join type to see which stores appear. ES5, tap only, offline. */
(window.RA2Demos = window.RA2Demos || {})["cb-sql-join"] = function (el) {
  var ST = [[1, "Aling Nena"], [2, "Mang Tonyo"], [3, "Lola Ising"], [4, "Kuya Ben"]], SA = [1, 1, 2, 2, 3, 3, 1], out, btns = [];
  function mk(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function count(id) { var n = 0; for (var i = 0; i < SA.length; i++) if (SA[i] === id) n++; return n; }
  function show(kind) {
    var parts = [], kept = 0;
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute("aria-pressed", btns[i].textContent === kind ? "true" : "false");
    if (kind === "No ON") { out.textContent = "No ON condition: " + ST.length + " stores × " + SA.length + " sales = " + ST.length * SA.length + " rows, most of them meaningless."; return; }
    for (var j = 0; j < ST.length; j++) { var n = count(ST[j][0]); if (n || kind === "LEFT JOIN") { parts.push(ST[j][1] + " " + n); kept++; } }
    out.textContent = kind + ": " + parts.join(", ") + " (" + kept + " stores)" + (kept < ST.length ? ". Kuya Ben has no sales, so he disappears." : ".");
  }
  el.appendChild(mk("p", "", "Stores and their number of sales. Tap a join:"));
  var row = mk("div", "quiz-actions"), kinds = ["INNER JOIN", "LEFT JOIN", "No ON"];
  for (var i = 0; i < kinds.length; i++) (function (k) { var b = mk("button", "btn btn-outline", k); b.type = "button"; b.onclick = function () { show(k); }; btns.push(b); row.appendChild(b); })(kinds[i]);
  el.appendChild(row);
  out = mk("p"); out.setAttribute("aria-live", "polite"); el.appendChild(out);
  show("LEFT JOIN");
};
