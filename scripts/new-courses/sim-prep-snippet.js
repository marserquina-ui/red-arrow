(function () {
  var S = window.RA2BridgeSims && window.RA2BridgeSims["__ID__"];
  if (!S || !S.pool || !S.pool.length) return;
  S._gates = {};
  S.prep = function () {
    var key = "ra-sim-draw-" + S.course, ids = null, seen = false;
    try { ids = JSON.parse(sessionStorage.getItem(key) || "null"); seen = !!sessionStorage.getItem(key + "-seen"); } catch (e) {}
    if (!ids || !ids.length) {
      if (seen) {
        function vof(s) { return (s.choices[s.a] || "").split(":")[0]; }
        function shuf(list) { var l = list.slice(), i, j, t; for (i = l.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
        var byId = {}; S.pool.forEach(function (s) { byId[s.id] = s; });
        var quota = {}, pick = [];
        (S.defaultIds || []).forEach(function (id) { var v = vof(byId[id]); quota[v] = (quota[v] || 0) + 1; });
        S.pool.forEach(function (s) { if (s.gate || s.transfer) { pick.push(s); quota[vof(s)]--; } });
        var rest = shuf(S.pool.filter(function (s) { return !(s.gate || s.transfer); }));
        rest.forEach(function (s) { var v = vof(s); if (quota[v] > 0) { pick.push(s); quota[v]--; } });
        ids = shuf(pick).map(function (s) { return s.id; });
      } else {
        ids = S.defaultIds && S.defaultIds.length ? S.defaultIds : S.steps.map(function (s) { return s.id; });
      }
      try { sessionStorage.setItem(key, JSON.stringify(ids)); } catch (e) {}
    }
    try { sessionStorage.setItem(key + "-seen", "1"); } catch (e) {}
    var by = {};
    S.pool.forEach(function (s) { if (s.id) by[s.id] = s; });
    function perm(n) { var p = [], i, j, t; for (i = 0; i < n; i++) p.push(i); for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = p[i]; p[i] = p[j]; p[j] = t; } return p; }
    function mix(q) {
      var p = perm(q.choices.length), c = JSON.parse(JSON.stringify(q));
      c.choices = p.map(function (i) { return q.choices[i]; });
      if (q.why) c.why = p.map(function (i) { return q.why[i]; });
      if (q.choices_fil) c.choices_fil = p.map(function (i) { return q.choices_fil[i]; });
      if (q.why_fil) c.why_fil = p.map(function (i) { return q.why_fil[i]; });
      c.a = p.indexOf(q.a);
      if (q.ev) {
        var e = perm(q.ev.choices.length), v = c.ev;
        v.choices = e.map(function (i) { return q.ev.choices[i]; });
        if (q.ev.why) v.why = e.map(function (i) { return q.ev.why[i]; });
        if (q.ev.choices_fil) v.choices_fil = e.map(function (i) { return q.ev.choices_fil[i]; });
        v.a = e.indexOf(q.ev.a);
      }
      return c;
    }
    S.steps = ids.map(function (id) { return by[id]; }).filter(Boolean).map(mix);
    if (S.ui) S.ui.panels = S.steps.map(function (s) { return s.panel; });
    S._gates = {};
    S.maxPts = S.steps.length * 20;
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
