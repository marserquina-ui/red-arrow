/* Interactive sim boards. Tap only (no drag). Uses RA2.sims[id].ui and art/ SVGs.
   Deps passed in: { h, T, fil, teacherCard } */
(function (root) {
  var CAP = root.RA2SimCaptions || {};
  var FILL = { on: "#0f766e", warn: "#c0392b", off: "#fff7ed" };
  var STATE_L = { on: ["On", "Naka-on"], off: ["Off", "Naka-off"], warn: ["Warning", "Babala"] };

  function cap(file) {
    var name = String(file || "").split("/").pop();
    return CAP[name] || {};
  }
  function artSrc(file) {
    var name = String(file || "").split("/").pop();
    return "art/" + name;
  }
  function img(file, cls) {
    var c = cap(file);
    return api.h("img", { class: cls || "sim-art", src: artSrc(file), alt: api.T(c.alt_en || c.label_en || "", c.alt_fil || c.label_fil || "") });
  }
  function L(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return api.T(obj.en || obj.label || "", obj.fil || obj.label_fil || "");
  }
  function stateWord(st) { return api.T.apply(null, STATE_L[st] || [st, st]); }

  var api = { h: function () {}, T: function (a) { return a; }, fil: false, teacherCard: function () {} };

  function mango(root, ui) {
    var labels = {}, stage = "train", selected = null, wrap = api.h("div", { class: "sim-board mango-board" });
    root.appendChild(wrap);
    function labelOf(id) { return labels[id]; }
    function binAria(kind) { return api.T("Label as ", "I-label na ") + L(ui.labels[kind]); }
    function render() {
      wrap.innerHTML = "";
      var stg = (ui.stages || []).filter(function (s) { return s.id === (stage === "retest" ? "fix" : stage); })[0] || ui.stages[0];
      wrap.appendChild(api.h("p", { class: "kicker", text: api.T(stg.title, stg.title_fil) }));
      wrap.appendChild(api.h("p", { text: api.T(stg.instruction, stg.instruction_fil) }));
      var cards = stage === "train" ? ui.training : stage === "test" ? ui.test : ui.training.concat(ui.topup || []);
      if (stage === "fix") cards = ui.topup;
      var grid = api.h("div", { class: "mango-grid", role: "list" });
      cards.forEach(function (c) {
        var lab = labelOf(c.id);
        var name = lab ? L(ui.labels[lab]) : api.T("not labelled yet", "wala pang label");
        var b = api.h("button", {
          type: "button",
          class: "mango-card" + (selected === c.id ? " is-sel" : "") + (lab ? " is-lab" : ""),
          role: "listitem",
          "aria-pressed": selected === c.id ? "true" : "false",
          "aria-label": api.T("Mango", "Mangga") + " " + c.id + ", " + name,
          onclick: function () { selected = c.id; render(); }
        });
        b.appendChild(img(c.art, "mango-img"));
        b.appendChild(api.h("span", { class: "mango-lab", text: lab ? L(ui.labels[lab]) : "—" }));
        grid.appendChild(b);
      });
      wrap.appendChild(grid);
      var bins = api.h("div", { class: "mango-bins", role: "group", "aria-label": api.T("Bins", "Mga lagayan") });
      ["ripe", "unripe"].forEach(function (kind) {
        bins.appendChild(api.h("button", {
          type: "button",
          class: "btn btn-outline bin-btn",
          text: L(ui.labels[kind]),
          "aria-label": binAria(kind),
          onclick: function () {
            if (!selected) return;
            labels[selected] = kind;
            selected = null;
            render();
          }
        }));
      });
      wrap.appendChild(bins);
      if (!selected) wrap.appendChild(api.h("p", { class: "muted", text: api.T("Tap a mango, then tap a bin to label it.", "I-tap ang isang mangga, saka i-tap ang lagayan para i-label.") }));

      function allLabelled(list) { return list.every(function (c) { return !!labels[c.id]; }); }
      if (stage === "train" && allLabelled(ui.training)) {
        wrap.appendChild(api.h("button", { type: "button", class: "btn btn-solid", text: api.T("Run test", "Patakbuhin ang test"), onclick: function () { stage = "test"; render(); } }));
      }
      if (stage === "test") {
        wrap.appendChild(api.h("button", { type: "button", class: "btn btn-solid", text: api.T("Run test", "Patakbuhin ang test"), onclick: function () { showTest(false); } }));
      }
      if (stage === "fix" && allLabelled(ui.topup || [])) {
        wrap.appendChild(api.h("button", { type: "button", class: "btn btn-solid", text: api.T("Test again", "I-test ulit"), onclick: function () { showTest(true); } }));
      }
    }
    function majority() {
      var ripe = 0, unripe = 0;
      (ui.training || []).concat(stage === "fix" || arguments[0] ? (ui.topup || []) : []).forEach(function (c) {
        if (labels[c.id] === "ripe") ripe++; else if (labels[c.id] === "unripe") unripe++;
      });
      /* Planted set is 9 hilaw / 3 hinog until the ripe top-up is included. */
      if (!(stage === "fix" || arguments[0])) { ripe = ripe || 3; unripe = unripe || 9; }
      return { ripe: ripe, unripe: unripe };
    }
    function showTest(afterFix) {
      var maj = majority(afterFix);
      var leanUnripe = maj.unripe > maj.ripe;
      var ok = 0;
      var list = api.h("ul", { class: "test-out" });
      (ui.test || []).forEach(function (c) {
        var pred = leanUnripe ? "unripe" : c.true;
        var hit = pred === c.true;
        if (hit) ok++;
        list.appendChild(api.h("li", { text: c.id + ": " + api.T("true", "tama") + " " + L(ui.labels[c.true]) + " · " + api.T("sorter", "sorter") + " " + L(ui.labels[pred]) + (hit ? " ✓" : " ✗") }));
      });
      var res = api.h("div", { class: "fb-soft" });
      res.appendChild(api.h("p", { text: api.T("Correct", "Tama") + ": " + ok + " / " + ui.test.length }));
      if (!afterFix && ui.callout_bias) res.appendChild(api.h("p", { text: L(ui.callout_bias) }));
      wrap.appendChild(res);
      wrap.appendChild(list);
      if (!afterFix) {
        wrap.appendChild(api.h("button", { type: "button", class: "btn btn-solid", text: api.T("Add ripe mangoes and fix the bias", "Dagdagan ng hinog at ayusin ang bias"), onclick: function () { stage = "fix"; render(); } }));
      }
    }
    render();
    return {};
  }

  function lights(root, ui) {
    var sceneI = 0, wrap = api.h("div", { class: "sim-board light-board" });
    root.appendChild(wrap);
    function render() {
      wrap.innerHTML = "";
      var scene = ui.scenes[sceneI] || ui.scenes[0];
      wrap.appendChild(api.h("p", { class: "kicker", text: (ui.provider || "") + " · " + api.T("Router lights", "Mga ilaw ng router") }));
      var fig = api.h("div", { class: "router-fig" });
      var routerImg = img((ui.art && ui.art[0]) || "art/router.svg", "sim-art router-img");
      fig.appendChild(routerImg);
      wrap.appendChild(fig);
      /* Recolor cloned SVG lights after load if possible; also always show labelled rows. */
      routerImg.addEventListener("load", function () {
        /* External img cannot be restyled by id; rows carry the labelled state. */
      });
      var list = api.h("div", { class: "light-rows", role: "list" });
      (ui.lights || []).forEach(function (lt) {
        var st = (scene.lights || {})[lt.id] || "off";
        var meta = (lt.states && lt.states[st]) || {};
        var row = api.h("button", {
          type: "button",
          class: "light-row",
          role: "listitem",
          "aria-label": (lt.label) + ", " + stateWord(st) + ". " + api.T(meta.clue || "", meta.clue_fil || ""),
          onclick: function () {
            var clue = wrap.querySelector(".light-clue");
            if (clue) clue.remove();
            wrap.appendChild(api.h("p", { class: "light-clue hint", text: api.T(lt.label, lt.label_fil) + " — " + stateWord(st) + ": " + api.T(meta.clue || "", meta.clue_fil || "") }));
          }
        });
        row.appendChild(api.h("span", { class: "light-dot st-" + st, style: "background:" + (meta.fill || FILL[st] || FILL.off), "aria-hidden": "true" }));
        row.appendChild(api.h("span", { class: "light-text", html: "<strong>" + (api.T(lt.label, lt.label_fil)) + "</strong> · " + stateWord(st) }));
        list.appendChild(row);
      });
      wrap.appendChild(list);
      var nav = api.h("div", { class: "scene-nav" });
      ui.scenes.forEach(function (sc, i) {
        nav.appendChild(api.h("button", {
          type: "button",
          class: "btn btn-outline" + (i === sceneI ? " is-on" : ""),
          text: api.T(sc.title || sc.id.replace(/-/g, " "), sc.title_fil),
          "aria-pressed": i === sceneI ? "true" : "false",
          onclick: function () { sceneI = i; render(); }
        }));
      });
      wrap.appendChild(nav);
    }
    render();
    return {
      setStep: function (i) {
        /* Map early steps to no-power, mid to los/no-internet, later to all-good. */
        var n = ui.scenes.length;
        sceneI = Math.min(n - 1, Math.floor((i / Math.max(1, 7)) * n));
        render();
      }
    };
  }

  function inbox(root, ui) {
    var marks = {}, flags = {}, wrap = api.h("div", { class: "sim-board inbox-board" });
    root.appendChild(wrap);
    if (ui.threatLine) {
      wrap.appendChild(api.h("button", {
        type: "button",
        class: "btn btn-outline threat-line",
        text: L(ui.threatLine),
        onclick: function () { if (api.teacherCard) api.teacherCard(); }
      }));
    }
    var frame = img((ui.art && ui.art[0]) || "art/phone-inbox.svg", "sim-art inbox-frame");
    wrap.appendChild(frame);
    var list = api.h("div", { class: "inbox-rows", role: "list" });
    wrap.appendChild(list);
    function render() {
      list.innerHTML = "";
      (ui.messages || []).forEach(function (m) {
        var row = api.h("div", { class: "inbox-row", role: "listitem" });
        var via = api.T(m.via || "", m.via_fil || "");
        row.appendChild(api.h("p", { class: "inbox-meta", text: m.from + (via ? " · " + via : "") + " · " + (m.time || "") }));
        row.appendChild(api.h("p", { class: "inbox-body", text: api.T(m.body, m.body_fil) }));
        var acts = api.h("div", { class: "row-acts", role: "group", "aria-label": api.T("Mark this message", "Markahan ang mensahe") });
        ["scam", "safe"].forEach(function (k) {
          acts.appendChild(api.h("button", {
            type: "button",
            class: "btn btn-outline" + (marks[m.id] === k ? " is-on" : ""),
            text: L(ui.marks[k]),
            "aria-pressed": marks[m.id] === k ? "true" : "false",
            onclick: function () { marks[m.id] = k; if (k !== "scam") delete flags[m.id]; render(); }
          }));
        });
        row.appendChild(acts);
        if (marks[m.id] === "scam" && m.flags && m.flags.length) {
          var fg = api.h("div", { class: "flag-rows", role: "group", "aria-label": api.T("Red flags", "Mga red flag") });
          m.flags.forEach(function (fid) {
            var lab = L(ui.flagLabels[fid] || { en: fid, fil: fid });
            fg.appendChild(api.h("button", {
              type: "button",
              class: "btn btn-outline flag-btn" + ((flags[m.id] || []).indexOf(fid) >= 0 ? " is-on" : ""),
              text: lab,
              "aria-pressed": (flags[m.id] || []).indexOf(fid) >= 0 ? "true" : "false",
              onclick: function () {
                flags[m.id] = flags[m.id] || [];
                var i = flags[m.id].indexOf(fid);
                if (i >= 0) flags[m.id].splice(i, 1); else flags[m.id].push(fid);
                render();
              }
            }));
          });
          row.appendChild(fg);
        }
        if (marks[m.id]) {
          var ok = marks[m.id] === m.mark;
          row.appendChild(api.h("p", { class: ok ? "muted" : "muted", text: (ok ? "✓ " : "") + api.T(m.why, m.why_fil) }));
        }
        list.appendChild(row);
      });
    }
    render();
    return {};
  }

  function alerts(root, ui) {
    var picks = {}, wrap = api.h("div", { class: "sim-board alert-board" });
    root.appendChild(wrap);
    wrap.appendChild(img((ui.art && ui.art[0]) || "art/alert-panel.svg", "sim-art"));
    var list = api.h("div", { class: "alert-rows", role: "list" });
    wrap.appendChild(list);
    function render() {
      list.innerHTML = "";
      (ui.alerts || []).forEach(function (a) {
        var row = api.h("div", { class: "alert-row", role: "listitem" });
        row.appendChild(api.h("p", { class: "inbox-meta", text: a.host + " · " + a.time }));
        row.appendChild(api.h("p", { text: api.T(a.text, a.text_fil) }));
        var acts = api.h("div", { class: "row-acts", role: "group", "aria-label": api.T("Choose an action", "Pumili ng aksyon") });
        Object.keys(ui.actions || {}).forEach(function (k) {
          acts.appendChild(api.h("button", {
            type: "button",
            class: "btn btn-outline" + (picks[a.id] === k ? " is-on" : ""),
            text: L(ui.actions[k]),
            "aria-pressed": picks[a.id] === k ? "true" : "false",
            onclick: function () { picks[a.id] = k; render(); }
          }));
        });
        row.appendChild(acts);
        if (picks[a.id]) {
          var ok = picks[a.id] === a.action;
          row.appendChild(api.h("p", { class: "muted", text: (ok ? "✓ " : "") + api.T(a.why, a.why_fil) }));
        }
        list.appendChild(row);
      });
    }
    render();
    return {};
  }

  function facts(root, ui) {
    var marks = {}, wrap = api.h("div", { class: "sim-board fact-board" });
    root.appendChild(wrap);
    var head = api.h("div", { class: "fact-head" });
    head.appendChild(img((ui.art && ui.art[0]) || "art/chatbot.svg", "sim-art bot-art"));
    head.appendChild(api.h("p", { class: "kicker", text: ui.botName || "ClassBot" }));
    wrap.appendChild(head);
    (ui.items || []).forEach(function (it) {
      var card = api.h("div", { class: "fact-item" });
      card.appendChild(api.h("p", { class: "bubble", text: api.T(it.claim, it.claim_fil) }));
      var acts = api.h("div", { class: "row-acts", role: "group", "aria-label": api.T("Mark this claim", "Markahan ang claim") });
      Object.keys(ui.marks || {}).forEach(function (k) {
        acts.appendChild(api.h("button", {
          type: "button",
          class: "btn btn-outline" + (marks[it.id] === k ? " is-on" : ""),
          text: L(ui.marks[k]),
          "aria-pressed": marks[it.id] === k ? "true" : "false",
          onclick: function () { marks[it.id] = k; redraw(); }
        }));
      });
      card.appendChild(acts);
      card._why = api.h("div");
      card.appendChild(card._why);
      card._it = it;
      wrap.appendChild(card);
    });
    function redraw() {
      [].forEach.call(wrap.querySelectorAll(".fact-item"), function (card) {
        var it = card._it;
        if (!it) return;
        card._why.innerHTML = "";
        if (marks[it.id]) {
          var ok = marks[it.id] === it.mark;
          card._why.appendChild(api.h("p", { class: "muted", text: (ok ? "✓ " : "") + api.T(it.why, it.why_fil) }));
        }
        [].forEach.call(card.querySelectorAll(".row-acts .btn"), function (b, i) {
          var k = Object.keys(ui.marks)[i];
          if (!k) return;
          b.classList.toggle("is-on", marks[it.id] === k);
          b.setAttribute("aria-pressed", marks[it.id] === k ? "true" : "false");
        });
      });
    }
    return {};
  }

  function pc(root, ui) {
    var slots = {}, selected = null;
    var cats = ["cpu", "board", "ram", "storage", "psu", "gpu", "case"];
    var catLab = {
      cpu: ["CPU", "CPU"], board: ["Motherboard", "Motherboard"], ram: ["RAM", "RAM"],
      storage: ["Storage", "Storage"], psu: ["Power supply", "Power supply"],
      gpu: ["Graphics card (optional)", "Graphics card (opsyonal)"], case: ["Case", "Case"]
    };
    var wrap = api.h("div", { class: "sim-board pc-board" });
    root.appendChild(wrap);
    var bar = api.h("div", { class: "budget-pin", role: "status" });
    wrap.appendChild(bar);
    var body = api.h("div", { class: "pc-body" });
    wrap.appendChild(body);
    document.body.classList.add("sim-pc");
    var live = document.getElementById("pc-budget-live");
    if (!live) {
      live = api.h("div", { id: "pc-budget-live", class: "sr-live", "aria-live": "polite", "aria-atomic": "true" });
      document.body.appendChild(live);
    }
    var prevSlots = {};

    function spent() {
      var t = 0;
      Object.keys(slots).forEach(function (k) { if (slots[k]) t += slots[k].price; });
      return t;
    }
    function socketOk() {
      if (!slots.cpu || !slots.board) return true;
      return slots.cpu.socket === slots.board.socket;
    }
    function byId(id) {
      return (ui.parts || []).filter(function (p) { return p.id === id; })[0];
    }
    function render() {
      body.innerHTML = "";
      body.appendChild(api.h("p", { class: "kicker", text: L(ui.job) }));
      body.appendChild(img((ui.art && ui.art[0]) || "art/pc-parts.svg", "sim-art"));
      var slotBox = api.h("div", { class: "pc-slots", role: "list" });
      cats.forEach(function (cat) {
        var filled = slots[cat];
        var slot = api.h("button", {
          type: "button",
          class: "pc-slot" + (selected && selected.category === cat ? " is-target" : "") + (filled ? " is-filled" : ""),
          role: "listitem",
          "aria-label": api.T.apply(null, catLab[cat]) + ", " + (filled ? filled.name + ", ₱" + filled.price : api.T("empty", "walang laman")),
          onclick: function () {
            if (selected && selected.category === cat) { slots[cat] = selected; selected = null; render(); return; }
            if (filled && !selected) { slots[cat] = null; render(); }
          }
        });
        slot.appendChild(api.h("strong", { text: api.T.apply(null, catLab[cat]) }));
        slot.appendChild(api.h("span", { text: filled ? filled.name + " · ₱" + filled.price.toLocaleString() : api.T("Tap a part, then tap this slot", "I-tap ang parte, saka i-tap ang slot na ito") }));
        slotBox.appendChild(slot);
      });
      body.appendChild(slotBox);
      if (!socketOk()) body.appendChild(api.h("p", { class: "fb-soft", role: "alert", text: L(ui.warnings.socket) }));
      var used = spent();
      if (used > ui.budget) body.appendChild(api.h("p", { class: "fb-soft", role: "alert", text: L(ui.warnings.budget) }));

      var list = api.h("div", { class: "pc-list" });
      cats.forEach(function (cat) {
        list.appendChild(api.h("h3", { text: api.T.apply(null, catLab[cat]) }));
        (ui.parts || []).filter(function (p) { return p.category === cat; }).forEach(function (p) {
          var b = api.h("button", {
            type: "button",
            class: "pc-part" + (selected && selected.id === p.id ? " is-sel" : ""),
            "aria-pressed": selected && selected.id === p.id ? "true" : "false",
            "aria-label": p.name + ", ₱" + p.price + (p.socket ? ", socket " + p.socket : "") + ". " + api.T(p.blurb, p.blurb_fil),
            onclick: function () { selected = p; render(); }
          });
          b.appendChild(api.h("strong", { text: p.name }));
          b.appendChild(api.h("span", { text: "₱" + p.price.toLocaleString() + (p.socket ? " · " + p.socket : "") }));
          b.appendChild(api.h("span", { class: "muted", text: api.T(p.blurb, p.blurb_fil) }));
          list.appendChild(b);
        });
      });
      body.appendChild(list);

      var over = used > ui.budget;
      var left = ui.budget - used;
      bar.className = "budget-pin" + (over ? " is-over" : " is-ok");
      bar.innerHTML = "";
      bar.appendChild(api.h("p", { text: over
        ? ("₱" + used.toLocaleString() + " / ₱" + ui.budget.toLocaleString() + " · " + api.T("Over by ₱" + Math.abs(left).toLocaleString(), "Lampas ₱" + Math.abs(left).toLocaleString()))
        : ("₱" + used.toLocaleString() + " / ₱" + ui.budget.toLocaleString() + " · ₱" + left.toLocaleString() + " " + api.T("left", "natitira")) }));
      var fill = Math.min(100, Math.round(used / ui.budget * 100));
      var meter = api.h("div", { class: "budget-meter", "aria-hidden": "true" });
      meter.appendChild(api.h("span", { style: "width:" + fill + "%" }));
      bar.appendChild(meter);
      syncBudgetLine(used, left, over);
      announceChanges(used, left);
      persistSlots();
    }
    function leftLabel(left, over) {
      return over
        ? api.T("Over by ₱" + Math.abs(left).toLocaleString(), "Lampas ₱" + Math.abs(left).toLocaleString())
        : ("₱" + left.toLocaleString() + " " + api.T("left", "natitira"));
    }
    function syncBudgetLine(used, left, over) {
      if (used == null) {
        used = spent();
        left = ui.budget - used;
        over = used > ui.budget;
      }
      var actions = document.querySelector("body.sim-pc .quiz-actions") || document.querySelector(".quiz-actions");
      if (!actions) return;
      var line = actions.querySelector(".budget-left");
      if (!line) {
        line = api.h("p", { class: "budget-left" });
        var chk = null;
        var btns = actions.querySelectorAll("button, a.btn");
        for (var i = 0; i < btns.length; i++) {
          if (/Check|Tingnan/.test((btns[i].textContent || ""))) { chk = btns[i]; break; }
        }
        if (chk) actions.insertBefore(line, chk);
        else actions.appendChild(line);
      }
      line.textContent = leftLabel(left, over);
    }
    function announceChanges(used, left) {
      var changed = [];
      cats.forEach(function (cat) {
        var now = slots[cat] ? slots[cat].id : null;
        var was = prevSlots[cat] || null;
        if (now && now !== was) changed.push({ cat: cat, part: slots[cat], kind: "place" });
        else if (!now && was) changed.push({ cat: cat, kind: "remove" });
      });
      prevSlots = {};
      cats.forEach(function (cat) { if (slots[cat]) prevSlots[cat] = slots[cat].id; });
      if (!changed.length || !live) return;
      var bits = changed.map(function (ch) {
        var name = api.T.apply(null, catLab[ch.cat]);
        if (ch.kind === "place") return api.T(name + " placed", "Nailagay ang " + name);
        return api.T(name + " removed", "Tinanggal ang " + name);
      });
      live.textContent = bits.join(". ") + ", " + leftLabel(left, left < 0);
    }
    function persistSlots() {
      var map = {};
      cats.forEach(function (cat) { if (slots[cat]) map[cat] = slots[cat].id; });
      if (api.uiState) api.uiState({ slots: map });
    }
    function restoreSlots() {
      var saved = api.uiState ? api.uiState() : {};
      var map = saved && saved.slots;
      if (!map) return false;
      var any = false;
      cats.forEach(function (cat) {
        var part = map[cat] ? byId(map[cat]) : null;
        if (part) { slots[cat] = part; prevSlots[cat] = part.id; any = true; }
      });
      return any;
    }
    function statusAria(left, over) {
      if (!live) return;
      var names = [];
      cats.forEach(function (cat) { if (slots[cat]) names.push(api.T.apply(null, catLab[cat])); });
      live.textContent = names.length
        ? names.join(", ") + ", " + leftLabel(left, over)
        : leftLabel(left, over);
    }
    var restored = restoreSlots();
    function syncBudget() { render(); }
    render();
    if (restored) {
      var used0 = spent(), left0 = ui.budget - used0, over0 = used0 > ui.budget;
      statusAria(left0, over0);
    }
    persistSlots();
    return { unmount: function () { document.body.classList.remove("sim-pc"); var el = document.getElementById("pc-budget-live"); if (el && el.parentNode) el.parentNode.removeChild(el); }, syncBudget: syncBudget };
  }


  /* lab-panel (College Bridge): one data panel per step, a table plus an optional bar chart.
     ui.panels[i] = { title, cols:[...], rows:[[...]], chart:{ label, labels:[...], values:[...] } } */
  function labPanel(root, ui) {
    var wrap = api.h("div", { class: "sim-board lab-panel" }), live = api.h("p", { class: "sr-only", "aria-live": "polite" });
    root.appendChild(wrap); root.appendChild(live);
    function setStep(i) {
      var p = (ui.panels || [])[i];
      wrap.innerHTML = "";
      if (!p) return;
      wrap.appendChild(api.h("p", { class: "kicker", text: api.T("Data panel ", "Data panel ") + (i + 1) + "/" + ui.panels.length }));
      wrap.appendChild(api.h("h2", { class: "lab-title", text: p.title }));
      var tb = api.h("table", { class: "lab-table" });
      var body = api.h("tbody");
      (p.rows || []).forEach(function (r) {
        var tr = api.h("tr");
        r.forEach(function (v, j) { tr.appendChild(api.h(j === 0 ? "th" : "td", j === 0 ? { scope: "row", text: v } : { text: v })); });
        body.appendChild(tr);
      });
      tb.appendChild(body);
      wrap.appendChild(api.h("div", { class: "lab-scroll" }, [tb]));
      if (p.chart) {
        var max = Math.max.apply(null, p.chart.values) || 1, ch = api.h("div", { class: "lab-chart", role: "img", "aria-label": p.chart.label + ": " + p.chart.labels.map(function (l, j) { return l + " " + p.chart.values[j]; }).join(", ") });
        ch.appendChild(api.h("p", { class: "muted", text: p.chart.label }));
        p.chart.labels.forEach(function (l, j) {
          var bar = api.h("span", { class: "lab-bar-fill" }); bar.style.width = Math.round(100 * p.chart.values[j] / max) + "%";
          ch.appendChild(api.h("div", { class: "lab-bar", "aria-hidden": "true" }, [api.h("span", { class: "lab-bar-l", text: l }), api.h("span", { class: "lab-bar-t" }, [bar]), api.h("span", { class: "lab-bar-v", text: String(p.chart.values[j]) })]));
        });
        wrap.appendChild(ch);
      }
      live.textContent = api.T("Data panel updated: ", "Na-update ang data panel: ") + p.title;
    }
    var st = api.uiState ? api.uiState() : {};
    setStep(st.step || 0);
    return { setStep: setStep };
  }

  var kinds = {
    "mango-label-then-test": mango,
    "chatbot-fact-board": facts,
    "phone-inbox": inbox,
    "alert-queue": alerts,
    "router-lights": lights,
    "budget-pc-builder": pc,
    "lab-panel": labPanel
  };

  function mount(root, sim, deps) {
    api = deps || api;
    CAP = root.ownerDocument.defaultView.RA2SimCaptions || CAP;
    if (!sim || !sim.ui) return { setStep: function () {} };
    var fn = kinds[sim.ui.kind];
    if (!fn) {
      root.appendChild(api.h("p", { class: "muted", text: sim.ui.kind || "" }));
      return { setStep: function () {} };
    }
    return fn(root, sim.ui) || { setStep: function () {} };
  }


  root.RA2SimExtra = function (x) {
    function boardEl(){return document.querySelector(".sim-ui-host")}
    function clearHoist(){var board=boardEl();if(!board)return;var prev=board.previousElementSibling;while(prev&&(prev.classList.contains("scen")||prev.classList.contains("dots"))){var rem=prev;prev=prev.previousElementSibling;rem.parentNode.removeChild(rem)}}
    function hoist(){var board=boardEl();if(!board||!board.querySelector(".lab-panel"))return;clearHoist();var p=board.parentNode,box=board.nextElementSibling,scen=box&&box.querySelector&&box.querySelector(".scen"),dots=box&&box.querySelector&&box.querySelector(".dots");if(dots)p.insertBefore(dots,board);if(scen)p.insertBefore(scen,board)}

    function gateShow(x){
      if(!x.s.gate)return;
      var sm=[].filter.call(x.act.querySelectorAll("button"),function(b){return /Show me|Ipakita/.test(b.textContent)})[0];
      if(sm) sm.addEventListener("click",function(){ var sims=window.RA2BridgeSims||{},S,k; for(k in sims){if(sims[k]&&sims[k]._gates!==undefined)S=sims[k];} if(S) S._gates[x.s.gate]=false; }, true);
    }
    function bindEv(x){
      var ev=x.s&&x.s.ev; if(!ev){gateShow(x);return;}
      var armed=false;
      var obs=new MutationObserver(function(){
        if(armed||!x.fb.querySelector(".fb-good"))return;
        armed=true; obs.disconnect();
        if(x.s.gate){var pack=window.RA2BridgeSims&&window.RA2BridgeSims[(x.s&&window.RA2SimCourse)||""];}
        var sims=window.RA2BridgeSims||{}, S=null, k;
        for(k in sims){ if(sims[k]&&sims[k]._gates!==undefined) S=sims[k]; }
        if(x.s.gate&&S) S._gates[x.s.gate]=true;
        var nx=[].filter.call(x.act.querySelectorAll("button"),function(b){return /^(Next|Finish|Susunod|Tapusin)$/.test(b.textContent.trim())})[0];
        if(nx){nx.setAttribute("hidden","");nx.disabled=true}
        var box=x.h("div",{class:"ev-q"});
        box.appendChild(x.h("p",{class:"kicker",text:x.T("Which evidence proves it?","Aling ebidensya ang nagpapatunay?")}));
        box.appendChild(x.h("p",{class:"quiz-q",text:ev.q}));
        var list=x.h("div",{class:"choices"}), sel=null, tries=0, hn=0;
        ev.choices.forEach(function(c,j){
          var b=x.h("button",{type:"button",class:"choice"});b.appendChild(x.h("span",{class:"deep-letter",text:(j+1)+"."}));b.appendChild(x.h("span",{class:"choice-text",text:c}));
          b.onclick=function(){ if(box.getAttribute("data-done"))return; sel=j; [].forEach.call(list.children,function(el){el.classList.remove("selected")}); b.classList.add("selected"); };
          list.appendChild(b);
        });
        box.appendChild(list);
        var evFb=x.h("div",{role:"status","aria-live":"polite"}); box.appendChild(evFb);
        var evChk=x.h("button",{type:"button",class:"btn btn-solid",text:x.T("Check evidence","Tingnan ang ebidensya")});
        evChk.onclick=function(){
          if(sel==null){evFb.innerHTML="<div class='fb-soft'>"+x.T("Pick an answer first","Pumili muna ng sagot")+"</div>";return}
          tries++;
          if(sel===ev.a){
            box.setAttribute("data-done","1"); evChk.disabled=true;
            if(x.addPts) x.addPts(tries===1?10:5); else if(x.mark) x.mark(tries===1?10:5,true);
            evFb.innerHTML="<div class='fb-good'><strong>"+x.T("Correct: ","Tama: ")+String(x.s.choices[x.s.a]).split(":")[0]+".</strong> "+(x.s.explain||"")+" "+(ev.explain||"")+"</div>";
            if(nx){nx.removeAttribute("hidden");nx.disabled=false;nx.focus({preventScroll:true})}
          } else {
            evFb.innerHTML="<div class='fb-soft'><strong>"+x.T("Not quite — that's okay.","Hindi pa — ayos lang.")+"</strong> "+((ev.why&&ev.why[sel])||"")+"</div>";
            evChk.textContent=x.T("Try again","Subukan ulit");
          }
        };
        var evShow=x.h("button",{type:"button",class:"btn btn-outline sim-show",text:x.T("Show me","Ipakita")});
        evShow.onclick=function(){
          box.setAttribute("data-done","1"); evChk.disabled=true; evShow.remove();
          if(x.addPts) x.addPts(0);
          evFb.innerHTML="<div class='fb-soft'><strong>"+x.T("Answer: ","Sagot: ")+String(x.s.choices[x.s.a]).split(":")[0]+".</strong> "+(x.s.explain||"")+" "+ev.choices[ev.a]+". "+(ev.explain||"")+"</div>";
          if(nx){nx.removeAttribute("hidden");nx.disabled=false}
        };
        x.act.insertBefore(evChk, nx||null); x.act.insertBefore(evShow, nx||null);
        x.fb.appendChild(box);
      });
      obs.observe(x.fb,{childList:true,subtree:true});
      /* Show me on the verdict of a pass-gate item counts as a failed gate */
      gateShow(x);
    }
    setTimeout(hoist,0);
    if(!root._raHoistEnd){root._raHoistEnd=true;document.addEventListener("click",function(e){var t=e.target;if(t&&/^(Finish|Tapusin)$/.test((t.textContent||"").trim()))setTimeout(clearHoist,0)},true)}
    var sm = x.h("button", { type: "button", class: "btn btn-outline sim-show", text: x.T("Show me", "Ipakita") });
    sm.onclick = function () {
      if (sm.disabled) return;
      x.mark(0, false); x.finish();
      var box = x.h("div", { class: "fb-soft" }); box.innerHTML = "<strong>" + x.T("Answer:", "Sagot:") + "</strong> " + x.s.explain;
      x.fb.appendChild(box); sm.remove();
      var nx = x.h("button", { type: "button", class: "btn btn-solid", text: x.i + 1 < x.n ? x.T("Next", "Susunod") : x.T("Finish", "Tapusin"), onclick: function () { x.next(); } });
      x.act.appendChild(nx);
    };
    x.act.appendChild(sm); bindEv(x);
    /* once the answer is right, Show me goes away (it would otherwise reset first-try and gates) */
    new MutationObserver(function(){ if(x.fb.querySelector(".fb-good")&&sm.parentNode) sm.remove(); }).observe(x.fb,{childList:true,subtree:true});
    setTimeout(function(){ /* after the runner has put the actions into the card */
    var sims=window.RA2BridgeSims||{},raw=x.s,k; for(k in sims){var q=sims[k]&&sims[k].steps&&sims[k].steps[x.i]; if(q&&q.id&&q.id===x.s.id)raw=q;} /* stepLang drops bins and note */
    var card=x.act.parentNode, BC={"Banned":"#b3261e","High-risk":"#c26a00","Must tell users":"#1d6fb8","Minimal":"var(--muted)"};
    /* EU "Sort the AI": each bin answer starts with its icon and level chip (icon + words + colour, never colour alone) */
    if(raw.bins&&card){var L=card.querySelector(".choices");if(L)[].forEach.call(L.children,function(b,j){var bn=raw.bins[j];if(!bn)return;var t=b.textContent.replace(/^\d+\.\s*/,""),i=t.indexOf(": "),body=i>=0?t.slice(i+2):t;
      b.textContent="";b.appendChild(x.h("span",{class:"deep-letter",text:(j+1)+"."}));var ct=x.h("span",{class:"choice-text"});ct.appendChild(x.h("span",{class:"bin-chip",style:"display:inline-flex;align-items:center;gap:.3rem;font-weight:700;padding:.05rem .55rem;margin-right:.35rem;border:2px solid "+BC[bn[1]]+";border-radius:999px"},[x.h("span",{"aria-hidden":"true",text:bn[0]}),x.T(bn[1],bn[2])]));ct.appendChild(document.createTextNode(body));b.appendChild(ct);});}
    /* card-level line, shown under the card whatever the student picks */
    if(raw.note&&card)card.appendChild(x.h("p",{class:"sim-note",style:"margin:1rem 0 0;padding:.75rem 1rem;border-left:4px solid var(--line);font-weight:600;text-align:left",text:x.T(raw.note[0],raw.note[1])}));
    },0);
  };

  /* College Bridge / Certification course path note on sim pages (kept here, not in v2.js, for the learn-page JS budget) */
  root.RA2SimPath = function (m, s, h, T, st) {var sp=s.path,pw=h("div",{class:"cb-path",role:"note"},[h("p",{class:"cb-path-n",text:sp.label+" · "+T("Course","Kurso")+" "+sp.n+" "+T("of","sa")+" "+sp.of})]),pst=false,pk;for(pk in st.m){if(pk.indexOf(sp.first.id+"-")===0&&st.m[pk]>0)pst=true}if(sp.n>1&&!pst)pw.appendChild(h("a",{class:"cb-path-start",href:sp.first.href},[T("Start with Course 1","Magsimula sa Kurso 1")+": "+sp.first.title+" ",h("span",{"aria-hidden":"true",text:"→"})]));m.insertBefore(pw,m.querySelector(".kicker"));
   /* ISO sim has no Filipino card text yet: in FIL, the plain no-Filipino line (DRAFT, NSR A35) replaces the site "Draft na salin" banner, so there is one notice */
   if(document.documentElement.lang==="fil"&&s.bridge){var nz=function(v){return typeof v==="string"?!!v.trim():Array.isArray(v)?v.some(nz):false},hf=(function scan(o){if(Array.isArray(o))return o.some(scan);if(o&&typeof o==="object")return Object.keys(o).some(function(k){return (/_fil$|Fil$/.test(k)&&nz(o[k]))||scan(o[k])});return false})(s);
    if(!hf){document.querySelectorAll(".draft-banner").forEach(function(e){e.remove()});if(!m.querySelector(".no-fil-note")){var nn=h("p",{class:"draft-note no-fil-note",role:"note",text:"Wala pang Filipino ang araling ito. English muna."}),tt=m.querySelector("h1.page-title");if(tt)tt.parentNode.insertBefore(nn,tt.nextSibling);else m.appendChild(nn)}}}};
  /* Sim result screen (all sims): pass chip, score, level and what it means, and the way back. */
  root.RA2SimEnd = function (box, x) {
    var h = x.h, T = x.T, s = x.s, need = Math.ceil(x.max * 0.8), gate = x.pts >= need && !x.pass;
    var res = h("h2", { tabindex: "-1", class: "res-h", text: x.pass ? T("You passed!", "Pasado ka!") : T("Your result", "Your result") });
    var chip = h("p", { class: "res-chip " + (x.pass ? "res-pass" : "res-not") }, [h("span", { "aria-hidden": "true", text: x.pass ? "✓ " : "" }), x.pass ? T("Passed", "Pasado") : gate ? T("Not yet: get both gate questions right", "Hindi pa: sagutin nang tama ang dalawang gate na tanong") : T("Not yet: " + need + " to pass", "Hindi pa: " + need + " ang kailangan para pumasa")]);
    var why = [0, T("you have started.", "nagsimula ka na."), T("you know the basics. Pass to reach Proficient.", "alam mo na ang basic. Pumasa para maging Mahusay."), T("you passed once. Pass again to reach Mastered.", "isang beses kang pumasa. Pumasa ulit para maging Dalubhasa."), T("you passed twice. Nice work!", "dalawang beses kang pumasa. Magaling!")][x.lvl || 1];
    var u = {}; try { u = JSON.parse(sessionStorage.getItem("ra-ui") || "{}"); } catch (e) { u = {}; }
    if (u.bsim === s.course + "-sim" && Date.now() - u.bt < 36e5) { x.from = u.bl; x.step = String(u.bs); } /* the sim box stored where the student came from (session only) */
    var ok = /^cb-[a-z]+-l\d{1,2}$/.test(x.from || ""), back = ok ? "lesson.html?id=" + x.from + (/^\d{1,2}$/.test(x.step || "") ? "#step-" + x.step : "") : x.s.bridge ? ((x.s.path && x.s.path.mod) || { href: "learn.html?course=college-bridge" }).href : "learn.html";
    box.appendChild(h("div", { class: "quiz" }, [res, chip,
      h("p", { text: T("Score: ", "Puntos: ") + x.pts + "/" + x.max + " · " + T("first-try correct: ", "tama sa unang subok: ") + x.ok + "/" + x.n }),
      h("p", {}, [T("Level: ", "Antas: "), x.lv]), h("p", { class: "res-why", text: T("Level ", "Antas ") + (T(["", "Attempted", "Familiar", "Proficient", "Mastered"], ["", "Sinubukan", "Pamilyar", "Mahusay", "Dalubhasa"])[x.lvl || 1]) + ": " + why }),
      h("p", { class: "muted", text: x.sp >= 2 ? T("Badge unlocked: ", "Nakuha ang badge: ") + s.badge : T("Score at least 80% of points to pass. Hints or retries are worth 5 points.", "Kailangan 80% ng puntos para pumasa. 5 puntos ang hint o ulit.") }),
      h("div", { class: "quiz-actions" }, [h("button", { type: "button", class: "btn btn-outline", text: T("Try again", "Subukan ulit"), onclick: x.restart }),
        h("a", { class: "btn btn-solid", href: back, text: ok ? T("Back to lesson", "Bumalik sa aralin") : s.bridge ? (function (mn) { return T("Back to " + mn, "Bumalik sa " + mn); })(((s.path && s.path.mod) || { name: "College Bridge" }).name) : T("Back to courses", "Bumalik sa mga kurso"), onclick: function () { box.innerHTML = ""; } })])]));
    res.focus();
  };
  root.RA2SimUI = { mount: mount };
})(typeof window !== "undefined" ? window : this);
