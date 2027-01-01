#!/usr/bin/env node
/* Asks every outside address the site links to whether it is still there.

     node tests/links.js

   It reads the links a visitor can follow: every href in the pages, every address in content.js, and
   every link site.js writes into a page.
   It never touches the contact form's address, and it skips this site's own pages, which
   tests/check.js already checks without the network.

   A link is "gone" when its site says so (404 or 410) or cannot be found at all. Some sites refuse
   every robot (LinkedIn does), so a refusal is listed as "could not tell" and is not a failure.
   It exits with 1 when any link is gone. GitHub runs it once a week (.github/workflows/links.yml).

     node tests/links.js --report gone.md

   also writes the gone links to a file as a list, for the issue GitHub opens. With none gone, no file is written.

     node tests/links.js --checked checked.txt

   writes every link at the end of the run, one to a line, with ok, gone, or unsure in front. A run that stops early
   writes nothing, so the issue is never closed on the word of a run that did not finish. */
"use strict";
var fs = require("fs"), path = require("path");
var ROOT = path.join(__dirname, "..");
var read = function (f) { return fs.readFileSync(path.join(ROOT, f), "utf8"); };

var S = (function () { var box = { window: {} }; require("vm").runInNewContext(read("assets/js/content.js"), box); return box.window.SITE || {}; })();
var own = /^https:\/\/kwametaylor\.github\.io(\/|$)/, form = String(S.formEndpoint || "");
var found = {};
var add = function (url, where) {
  url = url.replace(/&amp;/g, "&");
  if (own.test(url) || /formspree\.io/.test(url) || (form && url.indexOf(form) === 0)) return;
  (found[url] = found[url] || []).indexOf(where) === -1 && found[url].push(where);
};
fs.readdirSync(ROOT).filter(function (f) { return /\.html$/.test(f); }).forEach(function (f) {
  var m, re = /<a\b[^>]*\bhref="(https?:\/\/[^"]+)"/g, text = read(f);
  while ((m = re.exec(text))) add(m[1], f);
});
(function () {
  var m, re = /href=\\?"(https?:\/\/[^"\\\s]+)/g, text = read("assets/js/site.js");
  while ((m = re.exec(text))) add(m[1], "site.js");
})();
(function walk(v) {
  if (typeof v === "string") { if (/^https?:\/\/\S+$/.test(v)) add(v, "content.js"); }
  else if (v && typeof v === "object") Object.keys(v).forEach(function (k) { walk(v[k]); });
})(S);

var ask = async function (url) {
  var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, 20000);
  try {
    var r = await fetch(url, { redirect: "follow", signal: stop.signal, headers: { "User-Agent": "Mozilla/5.0 (compatible; link check for a personal site)", Accept: "text/html,*/*" } });
    return { status: r.status };
  } catch (e) { return { error: (e.cause && e.cause.code) || e.name || String(e) }; }
  finally { clearTimeout(timer); }
};

(async function () {
  var urls = Object.keys(found).sort(), gone = [], unsure = [], all = [];
  for (var i = 0; i < urls.length; i++) {
    var u = urls[i], a = await ask(u);
    if (a.error && !/ENOTFOUND/.test(a.error)) a = await ask(u);   /* one more try for a slow or busy site */
    var line = u + "  (" + found[u].join(", ") + ")";
    if (a.status === 404 || a.status === 410 || /ENOTFOUND/.test(a.error || "")) { gone.push(line + ": " + (a.status || "no such site")); all.push("gone " + u); console.log("GONE  " + line); }
    else if (a.status && a.status < 400) { all.push("ok " + u); console.log("ok    " + line); }
    else { all.push("unsure " + u); unsure.push(line + ": " + (a.status || a.error)); console.log("?     " + line + ": " + (a.status || a.error)); }
  }
  console.log("\n" + urls.length + " outside links. " + (gone.length ? gone.length + " gone." : "None gone.") + (unsure.length ? " " + unsure.length + " could not be told (the site refused or did not answer)." : ""));
  var to = process.argv.indexOf("--checked");
  if (to > -1 && process.argv[to + 1]) fs.writeFileSync(process.argv[to + 1], all.join("\n") + "\n");
  var at = process.argv.indexOf("--report");
  if (at > -1 && process.argv[at + 1] && gone.length) {
    fs.writeFileSync(process.argv[at + 1], "The weekly check found " + (gone.length === 1 ? "a link that is" : gone.length + " links that are") + " gone. Each line gives the address, where the site uses it, and what came back.\n\n" +
      gone.map(function (g) { return "- " + g; }).join("\n") + "\n\nTo fix: change or remove the address where it is used (`content.js` holds most of them), then run `node tests/links.js`. This issue closes by itself the next time the check finds nothing gone.\n");
  }
  process.exit(gone.length ? 1 : 0);
})();
