#!/usr/bin/env node
/* Fail if student-facing pages would render clickable teacher-guide links
   to outside sites. Teacher citations must be plain text. Does not change any allowlist. */
"use strict";
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var fail = 0;
function F(m) { fail++; console.log("FAIL " + m); }
function OK(m) { console.log("OK " + m); }

var deep = fs.readFileSync(path.join(ROOT, "deep.js"), "utf8");
if (/h\("a",\s*\{href:\s*x\.u/.test(deep) || /href:\s*x\.u/.test(deep)) F("deep.js still turns teacher reading into <a href>");
else OK("deep.js renders teacher reading as plain text, not links");

var banned = /nist\.gov|oecd\.ai|iapp\.org|unesco\.org|privacy\.gov\.ph|iso\.org|eur-lex/i;
var student = [];
function walk(d) {
  fs.readdirSync(d).forEach(function (n) {
    if (n === "scripts" || n === ".git" || n === "guides") return;
    var f = path.join(d, n), st = fs.statSync(f);
    if (st.isDirectory()) walk(f);
    else if (/\.(js|html|css)$/.test(n) && !/-teacher\.js$/.test(n) && n !== "check-student-links.js") student.push(f);
  });
}
walk(ROOT);
student.forEach(function (f) {
  var s = fs.readFileSync(f, "utf8");
  var re = /<a[^>]+href=["']https?:\/\/[^"']+/gi, m;
  while ((m = re.exec(s))) {
    if (banned.test(m[0])) F(path.relative(ROOT, f) + " has clickable " + m[0]);
  }
});
if (!fail) OK("no student-facing clickable links to teacher-guide outside sites");
console.log(fail ? ("FAIL " + fail) : "OK student links");
process.exit(fail ? 1 : 0);
