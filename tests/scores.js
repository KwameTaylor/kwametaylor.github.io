#!/usr/bin/env node
/* Scores the site with Lighthouse, Google's page audit, the way a slow phone on a slow connection would
   see it: performance, accessibility, best practices, and search (SEO), each out of 100.

     node tests/scores.js              score the home page, the five inner pages, and a case study
     node tests/scores.js about        score only about.html

   It serves the site itself on a spare port and fetches Lighthouse with npx the first time, so it needs
   an internet connection and Chrome. If Playwright is installed (see tests/browser/run.js), its Chrome
   is used. This script only reports. It never fails a build, because the performance number moves a
   few points from run to run. Accessibility, best practices, and search should stay at 100.

   Each page is scored three times and the middle performance score is the one reported, because one run on a
   shared machine can be 20 points off (the home page read 74 and 99 on the same day with no change between).
   SCORE_RUNS=1 scores each page once, which is quicker when the other three numbers are all you want.
   When a page's performance is under 97, the timings behind it are listed, so the cause is in the report.

   From December 22 through 29 the home page is scored with the snow falling, which costs a point or two. */
"use strict";
var fs = require("fs"), path = require("path"), http = require("http"), http2 = require("http2"), os = require("os"), cp = require("child_process"), zlib = require("zlib");
var ROOT = path.join(__dirname, "..");
var TYPES = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", json: "application/json", webmanifest: "application/manifest+json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2", txt: "text/plain; charset=utf-8", xml: "application/xml" };
var serve = function (req, res) {
  var file = decodeURIComponent(req.url.split(/[?#]/)[0]);
  if (file.slice(-1) === "/") file += "index.html";
  var full = path.join(ROOT, file), status = 200;
  if (full.indexOf(ROOT) !== 0 || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { full = path.join(ROOT, "404.html"); status = 404; }
  var type = TYPES[path.extname(full).slice(1)] || "application/octet-stream";
  /* Text is sent compressed, as GitHub Pages sends it. Without this the scores read as if every visitor
     downloaded the pages, styles, and scripts at three to five times their real size. */
  if (/^(text\/|application\/(json|manifest\+json)|image\/svg)/.test(type) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) {
    res.writeHead(status, { "Content-Type": type, "Content-Encoding": "gzip", "Vary": "Accept-Encoding" });
    fs.createReadStream(full).pipe(zlib.createGzip()).pipe(res);
    return;
  }
  res.writeHead(status, { "Content-Type": type });
  fs.createReadStream(full).pipe(res);
};
/* GitHub Pages speaks HTTP/2, which fetches many files over one connection. Over HTTP/1.1 every extra file looks slower than
   it is, by up to five points. HTTP/2 needs a certificate, so one is made for this run; without openssl, HTTP/1.1 it is. */
var keys = fs.mkdtempSync(path.join(os.tmpdir(), "scores-key-")), at = function (f) { return path.join(keys, f); }, secure = true;
try { cp.execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", at("key.pem"), "-out", at("cert.pem"), "-days", "1", "-subj", "/CN=localhost"], { stdio: "ignore" }); } catch (e) { secure = false; }
var server = secure ? http2.createSecureServer({ key: fs.readFileSync(at("key.pem")), cert: fs.readFileSync(at("cert.pem")), allowHTTP1: true }, serve) : http.createServer(serve);
fs.rmSync(keys, { recursive: true, force: true });

var pages = ["index", "services", "projects", "design", "about", "contact", "one-million-households"];
var only = process.argv[2];
if (only) pages = pages.filter(function (p) { return p.indexOf(only.replace(/\.html$/, "")) > -1; });
if (!pages.length) { console.error("No page matches \"" + only + "\". Try: index, services, projects, about, or contact."); process.exit(2); }

var env = Object.assign({}, process.env);
if (!env.CHROME_PATH) { try { env.CHROME_PATH = require("playwright").chromium.executablePath(); } catch (e) {} }
var KINDS = [["performance", "Performance"], ["accessibility", "Accessibility"], ["best-practices", "Best practices"], ["seo", "Search"]];

/* One page at a time. Lighthouse runs beside this script, not inside it, so the server above stays free to answer it. */
var RUNS = Math.max(1, parseInt(process.env.SCORE_RUNS, 10) || 3);
var score = function (base, tmp, p, n) {
  return new Promise(function (done) {
    var out = path.join(tmp, p + "-" + n + ".json"), err = "";
    var run = cp.spawn("npx", ["-y", "lighthouse", base + "/" + p + ".html", "--quiet", "--chrome-flags=--headless=new --no-sandbox" + (secure ? " --ignore-certificate-errors" : ""), "--output=json", "--output-path=" + out], { env: env });
    var timer = setTimeout(function () { err = "it took longer than four minutes"; run.kill(); }, 240000);
    run.stderr.on("data", function (d) { err += d; });
    run.on("error", function (e) { err += e.message; });
    run.on("close", function () {
      clearTimeout(timer);
      var report = null;
      try { report = JSON.parse(fs.readFileSync(out, "utf8")); } catch (e) {}
      done({ page: p, report: report && report.categories ? report : null, why: err.trim().split("\n").slice(-1)[0] || "no report was written" });
    });
  });
};
server.listen(0, "127.0.0.1", async function () {
  var base = (secure ? "https" : "http") + "://localhost:" + server.address().port, rows = [], notes = [];
  var tmp = fs.mkdtempSync(path.join(os.tmpdir(), "scores-"));
  for (var i = 0; i < pages.length; i++) {
    /* Several runs; the one with the middle performance score stands for the page */
    var tries = [];
    for (var n = 0; n < RUNS; n++) { var one = await score(base, tmp, pages[i], n); if (one.report) tries.push(one); else if (n === RUNS - 1 && !tries.length) tries.push(one); }
    tries.sort(function (a, b) { return (a.report ? a.report.categories.performance.score : 0) - (b.report ? b.report.categories.performance.score : 0); });
    var got = tries[Math.floor((tries.length - 1) / 2)], p = got.page, report = got.report;
    if (!report) { notes.push(p + ".html could not be scored: " + got.why); continue; }
    var perfs = tries.map(function (t) { return Math.round(t.report.categories.performance.score * 100); });
    if (perfs[0] < 97) {
      var a = report.audits, ms = function (k) { return a[k] && a[k].numericValue != null ? Math.round(a[k].numericValue) + " ms" : "?"; };
      notes.push(p + ".html, performance: runs scored " + perfs.join(", ") + ". In the middle run: first paint " + ms("first-contentful-paint") + ", largest paint " + ms("largest-contentful-paint") +
        ", time the page was too busy to respond " + ms("total-blocking-time") + ", layout shift " + (a["cumulative-layout-shift"] && a["cumulative-layout-shift"].numericValue != null ? a["cumulative-layout-shift"].numericValue.toFixed(3) : "?") + ".");
    }
    rows.push([p + ".html"].concat(KINDS.map(function (k) { var c = report.categories[k[0]]; return c && c.score !== null ? String(Math.round(c.score * 100)) : "?"; })));
    KINDS.slice(1).forEach(function (k) {
      var c = report.categories[k[0]]; if (!c || c.score === 1 || c.score === null) return;
      c.auditRefs.forEach(function (ref) { var a = report.audits[ref.id]; if (a && a.score !== null && a.score < 1 && ref.weight > 0) notes.push(p + ".html, " + k[1].toLowerCase() + ": " + a.title); });
    });
  }
  server.close();
  var head = ["Page"].concat(KINDS.map(function (k) { return k[1]; }));
  var wide = head.map(function (h, i) { return Math.max(h.length, Math.max.apply(null, rows.map(function (r) { return r[i].length; }).concat([0]))); });
  var line = function (r) { return r.map(function (c, i) { return i ? " ".repeat(wide[i] - c.length) + c : c + " ".repeat(wide[i] - c.length); }).join("   "); };
  console.log(line(head)); rows.forEach(function (r) { console.log(line(r)); });
  if (notes.length) { console.log("\nWorth a look:"); notes.forEach(function (n) { console.log("  " + n); }); }
  /* On GitHub, the same table goes on the run's summary page */
  if (process.env.GITHUB_STEP_SUMMARY) {
    var md = "### Lighthouse scores, phone on a slow connection\n\n| " + head.join(" | ") + " |\n|" + head.map(function (h, i) { return i ? " ---: |" : " --- |"; }).join("") + "\n" +
      rows.map(function (r) { return "| " + r.join(" | ") + " |"; }).join("\n") + "\n" + (notes.length ? "\nWorth a look:\n\n" + notes.map(function (n) { return "- " + n; }).join("\n") + "\n" : "");
    try { fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md); } catch (e) {}
  }
  process.exit(0);
});
