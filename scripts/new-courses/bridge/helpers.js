/* Red Arrow College Bridge: helpers for course source files (scripts/new-courses/bridge/cb-*.js).
   College Bridge is English for now. Every text field the site shows is a pair [english, filipino]; the
   build fills the Filipino half with "" so the renderer falls back to English. Never machine-translate.

   Writing questions (practice, deeper, unit test):
     Q(question, right, [wrong1, wrong2, wrong3], whyRight, [whyWrong1, whyWrong2, whyWrong3])
   Write the RIGHT answer first and keep it short. The build moves it to a balanced position and writes
   the "A) ... · C) ... · D) ..." wrong-answer feedback with the letters the student actually sees.

   Writing sim steps (3 choices):
     S(scenario, right, [wrong1, wrong2], [hint1, hint2], explain, [whyWrong1, whyWrong2], panel)
   panel = { title, cols:[...], rows:[[...],...], chart:{ label, labels:[...], values:[...] } (optional) } */
"use strict";
function Q(q, right, wrong, why, no) {
  return { q: q, right: right, wrong: wrong, why: why, no: no };
}
function S(q, right, wrong, hints, explain, no, panel, extra) {
  var o = { q: q, right: right, wrong: wrong, hints: hints, explain: explain, no: no, panel: panel };
  if (extra) {
    if (extra.id) o.id = extra.id;
    if (extra.gate) o.gate = extra.gate;
    if (extra.transfer) o.transfer = true;
    if (extra.ev) o.ev = extra.ev;
  }
  return o;
}
/* Lesson 1 note. group = the plan.js group name. */
function programNote(group, tail) {
  return "<p><strong>Red Arrow " + (group === "Certification" ? "Certification" : "College Bridge · " + group) + ".</strong> College-level, in English. Paper is enough: " +
    (tail || "every lesson works with a notebook and a basic calculator. Read slowly, work every example yourself, and " +
    "check your numbers before you look at the answer.") + "</p>";
}
function objectives(list) {
  return "<p><strong>By the end of this lesson you can:</strong></p><ul>" +
    list.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>";
}
/* English-only pair: the renderer shows English when the Filipino half is empty. */
function E(x) { return [x, ""]; }
function EL(list) { return [list, []]; }
module.exports = { Q: Q, S: S, programNote: programNote, objectives: objectives, E: E, EL: EL };
