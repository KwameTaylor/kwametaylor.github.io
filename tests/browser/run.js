#!/usr/bin/env node
/* Opens the site in a real browser and uses it the way a visitor would: on a computer, a phone, and a
   tablet, in light and dark. It needs Playwright, which is not part of the site. Install it once:

     npm install --no-save playwright
     npx playwright install chromium

   Then:

     node tests/browser/run.js            run everything
     node tests/browser/run.js contact    run only the checks with "contact" in their name
     BROWSER=webkit node tests/browser/run.js   run in Safari's engine instead of Chrome's (after
                                          npx playwright install webkit). GitHub does this on every push.
     node tests/browser/run.js --jobs 8   run eight checks at a time (about 60 seconds in place of 400, on a machine with four processors)
     node tests/browser/run.js --pictures <folder>   only take a picture of every page, the same way every time,
                                          for tests/compare.js. SITE_ROOT=<path> takes them of another copy of the site.
     node tests/browser/run.js --shots    also save a picture of every page at every size, light and
                                          dark, into tests/browser/shots/ (about 100 pictures)

   It serves the site itself on a spare port, so nothing else has to be running. Nothing it does leaves
   the computer: requests to other sites are blocked, and the contact form talks to a stand-in, never to
   the real form address. It exits with 0 when everything passes and 1 when anything fails. */
"use strict";
var fs = require("fs"), path = require("path"), http = require("http");
var PROJECTS = require("../site-data.js").load().projects.length;
var pw;
try { pw = require("playwright"); } catch (e) {
  console.error("Playwright is not installed. Run these two lines once, then try again:\n\n  npm install --no-save playwright\n  npx playwright install chromium\n");
  process.exit(2);
}
/* SITE_ROOT points the checks at another copy of the site, such as a checkout of main to take its pictures */
var ROOT = process.env.SITE_ROOT ? path.resolve(process.env.SITE_ROOT) : path.join(__dirname, "..", ".."), BASE = "";
var ENGINE = { webkit: "webkit", firefox: "firefox" }[process.env.BROWSER] || "chromium";
var TYPES = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", json: "application/json", webmanifest: "application/manifest+json", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2", xml: "application/xml", txt: "text/plain" };

/* A tiny copy of how GitHub Pages serves the site: the file if it exists, and 404.html if it does not */
var server = http.createServer(function (req, res) {
  var file = decodeURIComponent(req.url.split(/[?#]/)[0]);
  if (file.slice(-1) === "/") file += "index.html";
  var full = path.join(ROOT, file), status = 200;
  if (full.indexOf(ROOT) !== 0 || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { full = path.join(ROOT, "404.html"); status = 404; }
  res.writeHead(status, { "Content-Type": TYPES[path.extname(full).slice(1)] || "application/octet-stream", "Cache-Control": "no-store" });
  fs.createReadStream(full).pipe(res);
});

var PAGES = ["index", "services", "projects", "design", "about", "contact", "thanks", "404", "offline", "one-million-households", "payment-automation-rollout", "usaid-morocco-compliance-recovery", "signature-policy-rollout", "ai-prompt-library", "offline-field-surveys", "this-website"];
var NO_SNOW = "2026-11-10T18:30:00-08:00"; /* an ordinary day, so the snow only shows when a check asks for it */
var SIZES = {
  computer: { viewport: { width: 1280, height: 800 } },
  phone: Object.assign({}, pw.devices["iPhone 13"], { deviceScaleFactor: 1 }),
  "small phone": { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true },
  /* What a browser leaves of the screen once its own bars are drawn: an iPhone 14 in Safari, a large iPhone, and a tall phone or an app's own browser */
  "phone with bars": { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true },
  "large phone": { viewport: { width: 430, height: 739 }, isMobile: true, hasTouch: true },
  "tall phone": { viewport: { width: 412, height: 830 }, isMobile: true, hasTouch: true },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
  sideways: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }
};
/* Firefox cannot be asked to act as a phone beyond its size and its touch screen */
if (ENGINE === "firefox") Object.keys(SIZES).forEach(function (k) { delete SIZES[k].isMobile; });
var browser, checks = [], failures = [];
/* With --shots, checks save pictures as they go. The folder is emptied first, and git ignores it. */
var SHOTS = process.argv.indexOf("--shots") > -1 ? path.join(__dirname, "shots") : null;
/* --pictures <folder> takes only the picture of every page at every size, the same way each time (chance is
   seeded, and the page is asked for reduced motion, so nothing is caught mid-move), so two copies of the site can be compared: tests/compare.js. */
var PICTURES = process.argv.indexOf("--pictures") > -1 ? path.resolve(process.argv[process.argv.indexOf("--pictures") + 1] || "pictures") : null;
if (PICTURES) SHOTS = PICTURES;
var shot = async function (page, name) {
  if (!SHOTS) return;
  /* Windows arrive one after another; wait for every animation that ends (three seconds at most), so the picture is of the settled page */
  await page.evaluate(function () {
    var ends = document.getAnimations().filter(function (a) { return a.effect && a.effect.getComputedTiming().iterations !== Infinity; }).map(function (a) { return a.finished.catch(function () {}); });
    return Promise.race([Promise.all(ends), new Promise(function (r) { setTimeout(r, 3000); })]);
  }).catch(function () {});
  await page.screenshot({ path: path.join(SHOTS, name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() + ".png"), animations: PICTURES ? "disabled" : "allow" });
};
var check = function (name, fn) { checks.push({ name: name, fn: fn }); };
var refused = {};

/* Open a browser tab of the given size. Options: scheme ("light" or "dark"), date, locked (keep the
   phone's lock screen up), still (the visitor asked for reduced motion), noScript (scripts turned off),
   forced (a contrast theme), drop (part of a file name: that file of the site's never arrives). */
/* Waiting. settle(page, 600) means "let everything due in the next 600 ms happen", and goes on as soon as it has: no timer
   left that was due in that time, no animation running, nothing scrolling, loading, or on its way to another page. Something
   that moves without end (the snow, a loop drawing every frame) gets the full time. On a slow machine, where the same work
   takes longer, it waits up to three times as long, so a check does not fail for being early. */
var watch = function () {
  if (window.__due) return;
  var due = window.__due = {}, busy = window.__busy = { frames: 0, fetches: 0, scrolled: -1e9, leaving: false, every: {} };
  var later = window.setTimeout, never = window.clearTimeout, often = window.setInterval, stop = window.clearInterval, draw = window.requestAnimationFrame, undraw = window.cancelAnimationFrame, get = window.fetch;
  window.setTimeout = function (f, ms) { var a = [].slice.call(arguments), id; if (typeof f === "function") a[0] = function () { delete due[id]; return f.apply(this, arguments); }; id = later.apply(window, a); due[id] = performance.now() + (+ms || 0); return id; };
  window.clearTimeout = function (id) { delete due[id]; return never.call(window, id); };
  window.setInterval = function (f, ms) { var id = often.apply(window, arguments); busy.every[id] = +ms || 0; return id; };
  window.clearInterval = function (id) { delete busy.every[id]; return stop.call(window, id); };
  var drawn = {};
  window.requestAnimationFrame = function (f) { var id = draw.call(window, function (now) { if (drawn[id]) { delete drawn[id]; busy.frames--; } return f(now); }); drawn[id] = 1; busy.frames++; return id; };
  window.cancelAnimationFrame = function (id) { if (drawn[id]) { delete drawn[id]; busy.frames--; } return undraw.call(window, id); };
  window.fetch = function () { busy.fetches++; var p = get.apply(window, arguments), over = function () { busy.fetches--; }; p.then(over, over); return p; };
  addEventListener("scroll", function () { busy.scrolled = performance.now(); }, true);
  addEventListener("beforeunload", function () { busy.leaving = true; }, true);
  window.__settle = function (ms) {
    return new Promise(function (done) {
      var start = performance.now(), quiet = 0;
      var look = function () {
        var now = performance.now(), full = now - start >= ms;
        var timers = Object.keys(due).some(function (k) { return due[k] <= start + ms; });
        /* an animation counts like a timer: one that ends within the time is waited for, and a longer one gets the full time */
        var run = document.getAnimations().filter(function (a) { return a.playState === "running" && a.effect; }).map(function (a) { return now + a.effect.getComputedTiming().endTime - a.currentTime; });
        var moving = run.some(function (end) { return end <= start + ms; });
        var wait = timers || moving || busy.leaving || busy.fetches > 0 || now - busy.scrolled < 100 || document.readyState !== "complete" || document.fonts.status === "loading";
        var endless = busy.frames > 0 || run.length > 0 || Object.keys(busy.every).some(function (k) { return busy.every[k] <= ms; });
        quiet = wait || (endless && !full) ? 0 : quiet + 1;
        if (quiet > 2 || now - start > ms * 3) done(); else draw.call(window, look);
      };
      draw.call(window, look);
    });
  };
};
var settle = async function (page, ms) {
  for (var i = 0; i < 4; i++) {
    try { if (await page.evaluate(function (ms) { return window.__settle ? window.__settle(ms).then(function () { return true; }) : false; }, ms)) return; return await page.waitForTimeout(ms); }
    catch (e) { if (!/context was destroyed|navigat/i.test(e.message)) throw e; await page.waitForLoadState("domcontentloaded"); }
  }
};
var open = async function (size, o) {
  o = o || {};
  var ctx = await browser.newContext(Object.assign({}, SIZES[size], { javaScriptEnabled: !o.noScript, forcedColors: o.forced ? "active" : "none", colorScheme: o.scheme || "light", reducedMotion: o.still || PICTURES ? "reduce" : "no-preference" }));
  await ctx.clock.install({ time: new Date(o.date || NO_SNOW) });
  if (!o.noScript) await ctx.addInitScript(watch);
  if (!o.locked) await ctx.addInitScript(function () { try { sessionStorage.setItem("unlocked", "1"); sessionStorage.setItem("deskNote", "1"); } catch (e) {} });
  if (PICTURES) await ctx.addInitScript(function () { var seed = 7; Math.random = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; });
  var form = { posts: 0, answer: "ok" };
  await ctx.route(function (url) { return url.origin !== BASE; }, function (route) {
    if (route.request().method() !== "POST") return route.abort();
    form.posts++;
    if (form.answer === "ok") return route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
    return form.answer === "error" ? route.fulfill({ status: 500, contentType: "application/json", body: '{"error":"no"}' }) : route.abort();
  });
  if (o.drop) await ctx.route(function (url) { return url.origin === BASE && url.pathname.indexOf(o.drop) !== -1; }, function (route) { return route.abort(); });
  /* Anything the content security policy refuses, on any page in any check, is gathered and reported at the end */
  await ctx.exposeBinding("__refused", function (src, what) { refused[what] = (refused[what] || 0) + 1; });
  await ctx.addInitScript(function () { document.addEventListener("securitypolicyviolation", function (e) { if (window.__expectRefusals) return; try { window.__refused(e.effectiveDirective + " refused " + (e.blockedURI || "inline") + " on " + location.pathname + (e.sample ? " (" + e.sample.slice(0, 60) + ")" : "")); } catch (err) {} }); });
  var page = await ctx.newPage(), errors = [];
  page.on("pageerror", function (e) { errors.push("script error: " + e.message); });
  /* Firefox reports a page-to-page transition it skipped because its window is not on a screen, which here it never is */
  page.on("console", function (m) { if (m.type() === "error" && !/Failed to load resource|net::ERR|Skipped ViewTransition due to document being hidden/.test(m.text())) errors.push("console: " + m.text()); });
  page.on("response", function (r) { if (r.url().indexOf(BASE) === 0 && r.status() >= 400 && !/not-a-page/.test(r.url())) errors.push(r.status() + " " + r.url().slice(BASE.length)); });
  var go = async function (where) { await page.goto(BASE + "/" + where); await settle(page, 600); };
  return { ctx: ctx, page: page, errors: errors, form: form, go: go, close: function () { return ctx.close(); } };
};
var say = async function (page, text) { /* type a line into the terminal and return its reply */
  await page.evaluate(function (t) { document.querySelector("#ti").value = t; document.querySelector("#tf").requestSubmit(); }, text);
  await settle(page, 250);
  return page.evaluate(function () { return document.querySelector("#tout").lastElementChild.textContent; });
};
var toy = async function (page, name) { await page.locator(".phome button", { hasText: name }).first().tap(); await settle(page, 600); };
var css = function (page, selector, prop) { return page.evaluate(function (a) { var el = document.querySelector(a[0]); return el ? getComputedStyle(el)[a[1]] : "(missing)"; }, [selector, prop]); };

/* ---------- Run ---------- */
(async function () {
  await new Promise(function (done) { server.listen(0, "127.0.0.1", done); });
  BASE = "http://localhost:" + server.address().port;
  /* Chrome's engine unless told otherwise. BROWSER=webkit runs the same checks in the engine Safari and every iPhone browser use. */
  browser = await pw[ENGINE].launch();
  /* The checks, by subject. To add one, put it in the file it belongs to; a new file goes in this list. */
  var kit = { check: check, open: open, settle: settle, say: say, toy: toy, css: css, shot: shot, fs: fs, path: path, ROOT: ROOT, BASE: BASE, ENGINE: ENGINE, PAGES: PAGES, SIZES: SIZES, SHOTS: SHOTS, PICTURES: PICTURES, NO_SNOW: NO_SNOW, PROJECTS: PROJECTS, browser: browser, pw: pw };
  ["site", "desktop", "terminal", "keyboard", "phone", "pages"].forEach(function (f) { require("./checks/" + f + ".js")(kit); });
  if (ENGINE !== "chromium") console.log("Running in " + ENGINE + ".\n");
  var only = process.argv.slice(2).filter(function (a, k, all) { return a.indexOf("--") !== 0 && all[k - 1] !== "--pictures"; })[0], ran = 0, began = Date.now();
  if (PICTURES) only = "every page loads";
  if (SHOTS) { fs.rmSync(SHOTS, { recursive: true, force: true }); fs.mkdirSync(SHOTS, { recursive: true }); }
  /* --jobs N runs N checks at a time, each in its own browser context. The results are still printed in the
     order the checks are written. One at a time is the default, and what GitHub runs: a check that measures
     time (an animation, a first paint) is only trusted alone, so a failure seen with --jobs is run again without it. */
  var jobsAt = process.argv.indexOf("--jobs"), JOBS = jobsAt > -1 ? Math.max(1, parseInt(process.argv[jobsAt + 1], 10) || 1) : 1;
  if (jobsAt > -1 && only === process.argv[jobsAt + 1]) only = process.argv.slice(2).filter(function (a, k, all) { return a.indexOf("--") !== 0 && all[k - 1] !== "--jobs"; })[0];
  var todo = checks.filter(function (c) { return !only || c.name.toLowerCase().indexOf(only.toLowerCase()) > -1; }), next = 0, shown = 0, done = [];
  var show = function () {
    for (; shown < todo.length && done[shown]; shown++) {
      var d = done[shown], name = todo[shown].name;
      if (d.skipped) { console.log("skip  " + name + " (" + d.skipped + ")"); continue; }
      console.log((d.mine.length ? "FAIL  " : "ok    ") + name + (d.first ? " (on a second try, alone; beside others: " + d.first.slice(0, 160) + ")" : ""));
      d.mine.forEach(function (m) { console.log("      " + m); failures.push(name + ": " + m); });
    }
  };
  /* A few checks measure time, and a busy machine can fail them. So a check that fails beside others runs again by
     itself once the rest are done, and that result counts. The line says so, since one that often needs it needs fixing. */
  var again = [];
  var one = async function (k) {
    var mine = [], skipped = "";
    try { skipped = await todo[k].fn({ ok: function (pass, msg) { if (!pass) mine.push(msg); } }); } catch (e) { mine.push("the check itself stopped: " + String(e.message).split("\n")[0]); }
    return { mine: mine, skipped: typeof skipped === "string" && skipped && !mine.length ? skipped : "" };
  };
  var worker = async function () {
    while (next < todo.length) {
      var k = next++, got = await one(k);
      if (got.mine.length && JOBS > 1) { again.push({ k: k, first: got.mine[0] }); continue; }
      done[k] = got; show();
    }
  };
  ran = todo.length;
  if (!ran) { console.log("No check has \"" + only + "\" in its name, so nothing was run."); await browser.close(); server.close(); process.exit(2); }
  var pool = []; for (var w = 0; w < Math.min(JOBS, todo.length || 1); w++) pool.push(worker());
  await Promise.all(pool);
  for (var a of again) { done[a.k] = await one(a.k); if (!done[a.k].mine.length) done[a.k].first = a.first; show(); }
  await browser.close(); server.close();
  /* Anything the content security policy refused, anywhere in the run */
  var refusals = Object.keys(refused);
  if (!only || refusals.length) {
    console.log((refusals.length ? "FAIL  " : "ok    ") + "content security policy: the browser refused nothing the site asked for");
    refusals.forEach(function (r) { console.log("      " + r + (refused[r] > 1 ? " (" + refused[r] + " times)" : "")); failures.push("content security policy: " + r); });
  }
  if (SHOTS) console.log("\nPictures saved in tests/browser/shots/ (" + fs.readdirSync(SHOTS).length + ").");
  console.log("\n" + ran + " checks in " + Math.round((Date.now() - began) / 1000) + " seconds. " + (failures.length ? failures.length + " problem" + (failures.length === 1 ? "" : "s") + " to fix." : "Everything passes."));
  process.exit(failures.length ? 1 : 0);
})();
