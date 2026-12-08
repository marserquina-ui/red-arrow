(function () {
  /* Slot-draw sims (AI rules path: NIST "Run the RMF", EU "Sort the AI").
     First play: defaultIds. Try again: one variant per slot plus one transfer, always last.
     Choices are shuffled when the sim is drawn, except steps marked fixed (EU bins keep their order). */
  var S = window.RA2BridgeSims && window.RA2BridgeSims["__ID__"];
  if (!S || !S.pool || !S.pool.length) return;
  S._gates = {};
  S.prep = function () {
    var key = "ra-sim-draw-" + S.course, ids = null, seen = false;
    try { ids = JSON.parse(sessionStorage.getItem(key) || "null"); seen = !!sessionStorage.getItem(key + "-seen"); } catch (e) {}
    function perm(n) { var p = [], i, j, t; for (i = 0; i < n; i++) p.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
    function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
    if (!ids || !ids.length) {
      if (seen) {
        var slots = {}, order = [], tr = [];
        S.pool.forEach(function (s) { if (s.transfer) { tr.push(s.id); return; } if (!slots[s.slot]) { slots[s.slot] = []; order.push(s.slot); } slots[s.slot].push(s.id); });
        ids = order.map(function (k) { return pick(slots[k]); }).concat(tr.length ? [pick(tr)] : []);
      } else ids = S.defaultIds.slice();
      /* EU bins never move, so the SORT cards (S.mixSlots) trade places on every draw: the level is not tied to a round number */
      if (S.mixSlots) {
        var bySlot = {}; S.pool.forEach(function (s) { bySlot[s.id] = s.slot; });
        var at = [], got = [];
        ids.forEach(function (id, i) { if (S.mixSlots.indexOf(bySlot[id]) >= 0) { at.push(i); got.push(id); } });
        var pp = perm(got.length); at.forEach(function (i, j) { ids[i] = got[pp[j]]; });
      }
      try { sessionStorage.setItem(key, JSON.stringify(ids)); } catch (e) {}
    }
    try { sessionStorage.setItem(key + "-seen", "1"); } catch (e) {}
    var by = {};
    S.pool.forEach(function (s) { by[s.id] = s; });
    function perm(n) { var p = [], i, j, t; for (i = 0; i < n; i++) p.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
    function mix(q) {
      var c = JSON.parse(JSON.stringify(q)); if (q.fixed) return c;
      var p = perm(q.choices.length);
      ["choices", "choices_fil", "why", "why_fil"].forEach(function (k) { if (q[k]) c[k] = p.map(function (i) { return q[k][i]; }); });
      c.a = p.indexOf(q.a);
      return c;
    }
    S.steps = ids.map(function (id) { return by[id]; }).filter(Boolean).map(mix);
    if (S.ui) S.ui.panels = S.steps.map(function (s) { return s.panel; });
    S._gates = {};
    S.maxPts = S.steps.length * 10;
  };
  S.gateOk = function () {
    var ok = true;
    (S.steps || []).forEach(function (s) { if (s.gate && S._gates[s.gate] === false) ok = false; });
    return ok;
  };
  document.addEventListener("click", function (e) {
    var x = (e.target && e.target.textContent || "").trim();
    if (/^(Try again|Subukan ulit)$/.test(x)) {
      try { sessionStorage.removeItem("ra-sim-draw-" + S.course); } catch (err) {}
    }
  }, true);
})();
