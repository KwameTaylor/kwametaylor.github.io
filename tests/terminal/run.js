/* Runs every question in questions.txt through the terminal's real matcher in assets/js/site.js
   and prints only the ones that need a look. Usage:
     node tests/terminal/run.js          failures, plus a count of gaps
     node tests/terminal/run.js --all    every question with the id it got
     node tests/terminal/run.js "some question"   one question, with its full answer */
var fs = require("fs"), path = require("path"), root = path.join(__dirname, "..", "..");
global.window = {};
eval(fs.readFileSync(path.join(root, "assets/js/content.js"), "utf8"));
var S = window.SITE, src = fs.readFileSync(path.join(root, "assets/js/site.js"), "utf8");
var m = src.match(/var stop = [\s\S]*?var answer = function[\s\S]*?\n    };/);
if (!m) { console.error("Couldn't find the matcher in site.js (var stop ... var answer)."); process.exit(1); }
var small = src.match(/\/\* ===== Small functions[\s\S]*?\/\* ===== End of the small functions ===== \*\//);
if (!small) { console.error("Couldn't find the small functions in site.js (the block that starts \"===== Small functions\")."); process.exit(1); }
var answer; eval(small[0] + "\n" + m[0]);
var idOf = function (a) { var f = S.facts.filter(function (x) { return text(x) === a; })[0]; return f ? f.id : "miss"; };

var args = process.argv.slice(2);
/* --list file: print the answer id for every line of a plain question list, such as blind.txt */
if (args[0] === "--list") {
  fs.readFileSync(args[1], "utf8").split("\n").filter(Boolean).forEach(function (q, i) { console.log(String(i + 1).padStart(3) + " " + idOf(answer(q)).padEnd(14) + " " + q); });
  process.exit(0);
}
if (args.length && args[0] !== "--all") {
  var q1 = args.join(" "), a = answer(q1);
  console.log("[" + idOf(a) + "] " + a + "\nTop scores: " + match(q1).filter(function (s) { return s.score; }).sort(function (x, y) { return y.score - x.score; }).slice(0, 4).map(function (s) { return s.f.id + " " + s.score; }).join(", "));
  process.exit(0);
}

var all = args[0] === "--all", bad = 0, ok = 0, gaps = 0, gapHits = [];
fs.readFileSync(path.join(__dirname, "questions.txt"), "utf8").split("\n").forEach(function (line) {
  if (!line.trim() || /^#/.test(line)) return;
  var i = line.indexOf("|"), want = line.slice(0, i).trim(), q = line.slice(i + 1).trim(), got = idOf(answer(q));
  if (all) { console.log(want.padEnd(16) + " " + got.padEnd(13) + " " + q); return; }
  if (want === "gap") { got === "miss" ? gaps++ : gapHits.push(got.padEnd(13) + " " + q); return; }
  if (want.split("/").indexOf(got) > -1) { ok++; return; }
  bad++; console.log("want " + want.padEnd(16) + " got " + got.padEnd(13) + " " + q);
});
/* Every question button in asks has to get a real answer. */
(S.asks || []).forEach(function (q) { if (idOf(answer(q)) === "miss") { bad++; console.log("ask \"" + q + "\" gets the dead end"); } else ok++; });
/* Every topic the dead-end reply suggests has to lead back to its own answer. */
S.facts.forEach(function (f) { if (f.topic && idOf(answer(f.topic)) !== f.id) { bad++; console.log("topic \"" + f.topic + "\" of " + f.id + " leads to " + idOf(answer(f.topic))); } });
if (!all) {
  if (gapHits.length) console.log("\nGap questions that now match something (right answer, or a misfire?):\n" + gapHits.join("\n"));
  console.log("\n" + ok + " pass, " + bad + " fail, " + gaps + " gaps still on the dead end, " + gapHits.length + " gaps matching something");
}
/* A wrong answer fails the run, so the check on GitHub goes red */
if (bad) process.exitCode = 1;
