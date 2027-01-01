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

/* ---------- Every page loads cleanly ---------- */
["computer", "phone", "small phone", "tablet", "sideways"].forEach(function (size) {
  ["light", "dark"].forEach(function (scheme) {
    check("every page loads: " + size + ", " + scheme, async function (t) {
      var s = await open(size, { scheme: scheme });
      for (var i = 0; i < PAGES.length + 1; i++) {
        var name = PAGES[i] ? PAGES[i] + ".html" : "not-a-page/deep/inside";
        s.errors.length = 0;
        await s.go(name);
        var m = await s.page.evaluate(function () { return { wide: document.documentElement.scrollWidth, room: innerWidth, h1: document.querySelectorAll("h1").length, styled: getComputedStyle(document.querySelector(".bar")).position }; });
        t.ok(!s.errors.length, name + ": " + s.errors.join("; "));
        /* measured against the screen itself: a phone browser quietly zooms out to fit a page that is too wide, so innerWidth grows with it */
        var screenW = SIZES[size].viewport.width;
        t.ok(m.wide <= screenW + 1, name + " is too wide: " + m.wide + " on a " + screenW + " screen");
        t.ok(m.h1 === 1, name + " has " + m.h1 + " main headings, and should have 1");
        t.ok(m.styled === "sticky", name + " loaded without its stylesheet");
        await shot(s.page, size + " " + scheme + " " + (PAGES[i] || "not found, deep"));
      }
      await s.close();
    });
  });
});

/* ---------- Computer ---------- */
check("computer: the terminal answers", async function (t) {
  var s = await open("computer"); await s.go("index.html");
  t.ok(/Commands: ls/.test(await say(s.page, "help")), "help did not list the commands");
  t.ok(/None of the 11 listed hidden commands found yet/.test(await say(s.page, "achievements")), "achievements should start at none");
  var all = await say(s.page, "help --all");
  t.ok(/cat projects\/<name>/.test(all) && /theme dark/.test(all) && /Tab: finish a word/.test(all) && !/trogdor|neofetch|rickroll/.test(all), "help --all should list every built-in command and no hidden one: " + all);
  t.ok(/services\.html/.test(await say(s.page, "ls")), "ls did not list the pages");
  await say(s.page, "cat humans.txt"); await settle(s.page, 400);
  t.ok(/Design and code: Kwame V\. Taylor/.test(await s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.textContent; })), "cat humans.txt did not print the file");
  t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), "a plain question did not get the introduction");
  t.ok(await css(s.page, "#asks", "display") === "none", "the question buttons should only show on phones");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: every command the terminal knows gets its own answer", async function (t) {
  /* The commands are read from home.js, so a new one is covered as soon as it is written. Typed in one go, before any of them can leave the page. */
  var code = fs.readFileSync(path.join(ROOT, "assets/js/home.js"), "utf8"), names = {};
  code.slice(code.indexOf("/* Hidden commands, in groups"), code.indexOf("/* Snow: December 22")).replace(/\bv === "([^"]+)"/g, function (m, x) { if (!/^(yes|y|no|n)$/.test(x)) names[x] = 1; });
  var list = Object.keys(names); t.ok(list.length > 100, "only " + list.length + " commands were found in home.js");
  var s = await open("computer", { still: true }); await s.go("index.html"); await settle(s.page, 600);
  /* Two of them open another page after a moment. A 204 answer keeps the browser where it is. */
  await s.page.route(/\.html/, function (route) { return route.fulfill({ status: 204, body: "" }); });
  var lost = await s.page.evaluate(function (list) {
    var out = document.querySelector("#tout"), ti = document.querySelector("#ti"), form = document.querySelector("#tf");
    return list.map(function (q) { out.textContent = ""; ti.value = q; form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })); return [q, out.children.length < 2, /have that on file|Did you mean/.test(out.textContent)]; });
  }, list);
  /* A few print a line at a time, or after a moment */
  for (var late of lost.filter(function (x) { return x[1]; })) {
    await s.page.evaluate(function () { document.querySelector("#tout").textContent = ""; }); await say(s.page, late[0]);
    late[1] = !(await s.page.waitForFunction(function () { return document.querySelector("#tout").children.length > 1; }, null, { timeout: 4000 }).catch(function () { return false; }));
  }
  lost = lost.filter(function (x) { return x[1] || x[2]; }).map(function (x) { return x[0]; });
  t.ok(!lost.length, "these commands get no answer, or the one for a question the terminal does not know: " + lost.join(", "));
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});

check("computer: the terminal points to a case study and opens it", async function (t) {
  var s = await open("computer"); await s.go("index.html");
  await say(s.page, "tell me about payments");
  t.ok(await s.page.locator('#tout a[href="payment-automation-rollout.html"]').count() === 1, "an answer about payments should link to its case study: " + await s.page.locator("#tout").innerText());
  await s.page.fill("#ti", "open this-w"); await s.page.press("#ti", "Tab"); t.ok((await s.page.inputValue("#ti")).trim() === "open this-website", "Tab should finish a case study's name");
  await s.page.press("#ti", "Enter"); await s.page.waitForURL(/this-website\.html$/); t.ok(!s.errors.length, s.errors.join("; ")); await s.close();
  var n = await open("computer"); await n.go("not-a-page-here"); await n.page.fill("#ti", "open ai-prompt-library"); await n.page.press("#ti", "Enter"); await n.page.waitForURL(/ai-prompt-library\.html$/); await n.close();
});

check("computer: the terminal works like a shell: history, arrows, and Tab", async function (t) {
  var s = await open("computer"); await s.go("index.html");
  var val = function () { return s.page.evaluate(function () { return document.querySelector("#ti").value; }); };
  var lastLine = function () { return s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.textContent; }); };
  var key = async function (k) { await s.page.keyboard.press(k); await settle(s.page, 60); };
  await say(s.page, "ls"); await say(s.page, "what does Kwame do");
  t.ok(/^ 1  ls\n 2  what does Kwame do\n 3  history$/.test(await say(s.page, "history")), "history should list what was typed, numbered: " + JSON.stringify(await lastLine()));
  t.ok(/services\.html/.test(await say(s.page, "!1")), "!1 should run the first command again");
  t.ok(/services\.html/.test(await say(s.page, "!!")), "!! should run the last command again");
  t.ok(/No command number 99/.test(await say(s.page, "!99")), "!99 should say there is no such command");
  t.ok(await say(s.page, "pwd") === "/" && /already home/.test(await say(s.page, "cd ..")) && /No such page/.test(await say(s.page, "cd nowhere")), "pwd and cd should answer");
  await s.page.focus("#ti"); await s.page.keyboard.type("half a thou");
  await key("ArrowUp"); t.ok(await val() === "cd nowhere", "the up arrow should bring back the last command and showed: " + await val());
  await key("ArrowUp"); await key("ArrowUp"); t.ok(await val() === "pwd", "the up arrow should keep going back and showed: " + await val());
  await key("ArrowDown"); await key("ArrowDown"); await key("ArrowDown"); t.ok(await val() === "half a thou", "the down arrow should come back to what was being typed and showed: " + await val());
  await s.page.fill("#ti", "hist"); await key("Tab"); t.ok(await val() === "history", "Tab should finish hist as history and gave: " + await val());
  await s.page.fill("#ti", "op"); await key("Tab"); t.ok(await val() === "open ", "Tab should finish op as open and a space and gave: " + JSON.stringify(await val()));
  await s.page.keyboard.type("con"); await key("Tab"); t.ok(await val() === "open contact", "Tab should finish the page name and gave: " + await val());
  await s.page.fill("#ti", "c"); await key("Tab");
  t.ok(await val() === "c" && await lastLine() === "cd  cat  clear  cal  color" && await s.page.evaluate(function () { return document.activeElement.id; }) === "ti", "Tab on c should list cd, cat, clear, cal, and color and stay in the terminal: " + await lastLine());
  await key("Tab"); t.ok(await s.page.evaluate(function () { return document.activeElement.id; }) !== "ti", "a second Tab with nothing left to finish should move on to the next control");
  await s.page.fill("#ti", "trog"); await key("Tab"); t.ok(await val() === "trog", "Tab should not give away a hidden command nobody has found");
  await say(s.page, "trogdor"); await settle(s.page, 300); await s.page.fill("#ti", "trog"); await s.page.focus("#ti"); await key("Tab"); t.ok(await val() === "trogdor", "Tab should finish a hidden command once it has been found: " + await val());
  await s.page.fill("#ti", "cat p"); await s.page.focus("#ti"); await key("Tab"); t.ok(await val() === "cat projects/" && /queue-tip/.test(await lastLine()), "Tab on cat p should fill in projects/ and list the projects: " + await val());
  await s.page.keyboard.type("du"); await key("Tab"); t.ok(await val() === "cat projects/duel-magician", "Tab should finish a project name: " + await val());
  await s.go("about.html"); await s.go("index.html");
  t.ok(/^ 1  ls\n/.test(await say(s.page, "history")), "history should survive a visit to another page");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: the terminal's clock, files, settings, and small eggs", async function (t) {
  var s = await open("computer"); await s.go("index.html");
  var html = function () { return s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.innerHTML; }); };
  t.ok(await say(s.page, "date") === "Tuesday, November 10, 2026, 6:30 PM in Los Angeles", "date should give the day and time in Los Angeles");
  var cal = await say(s.page, "cal");
  t.ok(/November 2026\nSu Mo Tu We Th Fr Sa\n 1  2  3  4  5  6  7\n/.test(cal) && /29 30$/.test(cal) && /<b>10<\/b>/.test(await html()), "cal should draw this month with today marked: " + JSON.stringify(cal));
  t.ok(/^Los Angeles: .+[.!]$/.test(await say(s.page, "weather")), "weather should answer");
  t.ok(await say(s.page, "theme dark") === "Dark mode." && await s.page.evaluate(function () { return document.documentElement.getAttribute("data-theme"); }) === "dark", "theme dark should switch to dark mode");
  t.ok(await say(s.page, "theme dark") === "Already dark." && await say(s.page, "light mode") === "Light mode.", "theme should say when nothing changed, and switch back");
  var list = await say(s.page, "ls projects");
  /* Read the order from content.js, so moving a project never breaks this check */
  var slugs = await s.page.evaluate(function () { return window.SITE.projects.map(function (p) { return p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }); });
  t.ok(list.indexOf(slugs.join("  ")) === 0 && list.slice(-("cat projects/" + slugs[0]).length) === "cat projects/" + slugs[0], "ls projects should list every project in the site's order and end with an example: " + list);
  t.ok(/^Queue Tip\n[\s\S]*podcast[\s\S]*open projects/.test(await say(s.page, "cat projects/queue-tip")) && /projects\.html/.test(await html()), "cat projects/queue-tip should print the project with a link");
  t.ok(/KNN text classifier/.test(await say(s.page, "less projects/github-language-classifier")), "less should print a project's description, like cat");
  t.ok(/No such project/.test(await say(s.page, "cat projects/nope")), "an unknown project should say so");
  t.ok(/services\.html[\s\S]*queue-tip[\s\S]*humans\.txt$/.test(await say(s.page, "tree")), "tree should draw the site");
  var fetched = await say(s.page, "neofetch");
  t.ok(/kwame@la/.test(fetched) && /OS: Kwame OS 2026/.test(fetched) && /Theme: Light/.test(fetched) && /Accent: Yellow/.test(fetched) && /Uptime: \d/.test(fetched), "neofetch should print the system card: " + fetched);
  t.ok(/FAVORITE_LANGUAGE=Python/.test(await say(s.page, "env")) && await say(s.page, "echo $PATH") === "/services:/projects:/design:/about:/contact" && await say(s.page, "echo Hi <b>there</b>") === "Hi <b>there</b>", "env and echo should answer, and echo should print tags as text");
  var eggs = { "git blame": /typos too/, "42": /What was the question/, "hello world": /System\.debug/, "fibonacci": /^0, 1, 1, 2, 3, 5, 8/, "standup": /Blockers: needs coffee/, "raci": /Informed     you/, "easter": /already in an Easter egg/, "konami": /anywhere on this page/, "earthseed": /All that you touch you change/, "make": /No rule to make target/, "rm about": /Permission denied/, "ssh kwame@la": /Connection established/, "npm install kwame": /added 1 program manager/, "pip install kwame": /Successfully installed/ };
  for (var q in eggs) { var got = await say(s.page, q); t.ok(eggs[q].test(got), q + " gave: " + got); }
  t.ok(/coffee\.exe +98%/.test(await say(s.page, "top")), "top should list the processes");
  t.ok(/Home +\u2588/.test(await say(s.page, "gantt")) && /Mitigation: open contact/.test(await say(s.page, "risk register")) && /Continue: finding hidden commands/.test(await say(s.page, "retro")), "gantt, risk register, and retro should print their charts");
  t.ok(/Monitoring and Controlling/.test(await say(s.page, "process groups")) && /Float: zero/.test(await say(s.page, "critical path")) && /Fool/.test(await say(s.page, "plugh")) && /You meant ls/.test(await say(s.page, "sl")), "process groups, critical path, plugh, and sl should answer");
  var moo = await say(s.page, "cowsay Hello there");
  t.ok(/< Hello there >/.test(moo) && /\(oo\)/.test(moo), "cowsay should draw the cow saying the words, capitals kept: " + moo);
  t.ok((await say(s.page, "8ball will this ship on time")).length > 10 && /Please what/.test(await say(s.page, "please")), "8ball and please should answer");
  await say(s.page, "please pwd"); await settle(s.page, 300);
  t.ok(/Since you asked nicely,[\s\S]*kwame \$ pwd\s*\/\s*$/.test(await s.page.locator("#tout").innerText()), "please pwd should run pwd: " + (await s.page.locator("#tout").innerText()).slice(-80));
  await say(s.page, "ping kwame"); await s.page.waitForTimeout(2200);
  var out = await s.page.locator("#tout").innerText();
  t.ok((out.match(/64 bytes from kwame: time=\d+\.\d ms/g) || []).length === 4 && /Kwame is reachable/.test(out), "ping kwame should print four replies and the last line");
  await say(s.page, "traceroute kwame"); await s.page.waitForTimeout(2400);
  t.ok(/5  nlacrc\.la +2025\s+Destination reached: Los Angeles\./.test(await s.page.locator("#tout").innerText()), "traceroute kwame should end at NLACRC in Los Angeles");
  await say(s.page, "hack"); await s.page.waitForTimeout(2800);
  t.ok(/You didn.t find the white rabbit/.test(await s.page.locator("#tout").innerText()), "hack should end with the white rabbit line");
  var cv = await say(s.page, "curl kwametaylor.github.io/resume");
  t.ok(/KWAME V\. TAYLOR, PMP/.test(cv) && /GiveDirectly, 2021 to 2023/.test(cv) && /open contact/.test(cv) && !/@|\d{3}[-. ]\d{4}/.test(cv), "curl kwametaylor.github.io/resume should print the short resume, with no email or phone number: " + cv.slice(0, 80));
  var d20 = /^d20: (\d+)$/.exec(await say(s.page, "roll")), d3 = /^3d6\+2: (\d) \+ (\d) \+ (\d) \+ 2 = (\d+)$/.exec(await say(s.page, "roll 3d6+2"));
  t.ok(d20 && +d20[1] >= 1 && +d20[1] <= 20, "roll should roll a d20");
  t.ok(d3 && +d3[1] + +d3[2] + +d3[3] + 2 === +d3[4] && +d3[1] <= 6, "roll 3d6+2 should show the dice and add them up: " + await say(s.page, "roll 3d6+2"));
  t.ok(/try roll d20/.test(await say(s.page, "roll 99d6")) && /try roll d20/.test(await say(s.page, "roll the dice")), "a roll it cannot make should say how");
  var wide = await s.page.evaluate(function () { return document.querySelector(".termwin").offsetWidth; });
  t.ok(/Scope increased/.test(await say(s.page, "scope creep")) && await s.page.evaluate(function () { return document.querySelector(".termwin").offsetWidth; }) === wide + 14, "scope creep should make the terminal a little bigger");
  for (var sc = 0; sc < 6; sc++) await say(s.page, "scope creep");
  t.ok(/Scope frozen/.test(await say(s.page, "scope creep")) && await s.page.evaluate(function () { return document.querySelector(".termwin").offsetWidth; }) === wide + 84, "scope creep should stop after six");
  t.ok(/dangerous to go alone/.test(await say(s.page, "zelda")) && /contact\.html/.test(await html()), "zelda should hand over the contact link");
  t.ok(/Error 418/.test(await say(s.page, "make coffee")) && /contact form/.test(await say(s.page, "hello")), "make coffee and hello should still answer as before");
  t.ok(/found this visit: 1 of 11\nneofetch\n/.test(await say(s.page, "achievements")), "achievements should count neofetch, typed above: " + await say(s.page, "achievements"));
  var hint1 = await say(s.page, "secret"), hint2 = await say(s.page, "secret");
  t.ok(/^(Try|Hint|Ask|Real|Some)/.test(hint1) && hint1 !== hint2, "secret should give a different hint each time: " + hint1 + " / " + hint2);
  await say(s.page, "coffee");
  t.ok(/found this visit: 2 of 11\nneofetch, coffee\n/.test(await say(s.page, "achievements")), "achievements should count a hidden command once it is typed");
  var icon = function () { return s.page.evaluate(function () { return decodeURIComponent(document.querySelector('link[rel="icon"]').getAttribute("href")); }); };
  var accent = function () { return s.page.evaluate(function () { return getComputedStyle(document.documentElement).getPropertyValue("--sel").trim(); }); };
  t.ok(/The accent is yellow/.test(await say(s.page, "color")) && await icon() === "favicon.svg", "color alone should name the accent, and the tab icon should start as the file");
  t.ok(await say(s.page, "color sky") === "Accent set to sky." && await accent() === "#a9c8ee" && /fill="#a9c8ee"/.test(await icon()), "color sky should set the accent and the tab icon: " + await accent());
  t.ok(await s.page.locator('#sw button[aria-label="Sky"]').getAttribute("aria-pressed") === "true", "the Sky swatch should show as picked");
  t.ok(await say(s.page, "color #ff00ff") === "Accent set to #ff00ff." && await accent() === "#ff00ff" && await s.page.locator('#sw button[aria-pressed="true"]').count() === 0, "color #ff00ff should set the accent, with no swatch picked");
  t.ok(/too dark to read on/.test(await say(s.page, "color #000080")) && /not a color I know/.test(await say(s.page, "color banana")) && await accent() === "#ff00ff", "a dark color or a made-up one should be turned down and change nothing");
  await s.go("about.html"); t.ok(/fill="#ff00ff"/.test(await icon()), "the tab icon should keep the accent on other pages"); await s.go("index.html");
  t.ok(await say(s.page, "color reset") === "Back to yellow." && await icon() === "favicon.svg", "color reset should bring back yellow and the icon file");
  t.ok(await s.page.evaluate(function () { var p = document.querySelector(".hero p") || document.querySelector("p"); return getComputedStyle(p, "::selection").backgroundColor; }) === "rgb(255, 226, 74)", "selected text should be highlighted in the accent");
  await say(s.page, "card"); await settle(s.page, 400);
  t.ok(await s.page.locator('.desk .win[aria-label="Business card"]').isVisible(), "card should open the business card");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: windows drag, minimize, and come back", async function (t) {
  var s = await open("computer"); await s.go("index.html");
  var bar = s.page.locator(".termwin .tb"), a = await bar.boundingBox();
  await s.page.mouse.move(a.x + 60, a.y + 10); await s.page.mouse.down(); await s.page.mouse.move(a.x - 140, a.y - 90, { steps: 5 }); await s.page.mouse.up();
  var b = await bar.boundingBox();
  t.ok(Math.abs(b.x - a.x + 200) < 12 && Math.abs(b.y - a.y + 100) < 12, "the terminal window did not follow the drag");
  await s.page.click(".termwin .tb .x"); await settle(s.page, 300);
  t.ok(!(await s.page.locator(".termwin").isVisible()), "the terminal did not minimize");
  await s.page.locator("#dock button", { hasText: "Terminal" }).click(); await settle(s.page, 300);
  t.ok(await s.page.locator(".termwin").isVisible(), "the taskbar button did not bring the terminal back");
  await s.close();
});
check("tablet: scope creep makes the terminal taller, never wider than the screen", async function (t) {
  var s = await open("tablet"); await s.go("index.html"); await settle(s.page, 900);
  var size = function () { return s.page.evaluate(function () { var w = document.querySelector(".termwin"); return [w.offsetWidth, w.offsetHeight, document.documentElement.scrollWidth, innerWidth]; }); };
  var was = await size();
  for (var i = 0; i < 6; i++) await say(s.page, "scope creep");
  var now = await size();
  t.ok(now[0] === was[0] && now[1] === was[1] + 60, "the stacked terminal should grow taller only: from " + was + " to " + now);
  t.ok(now[2] <= now[3], "the page should not scroll sideways after scope creep: " + now[2] + " in " + now[3]);
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: please never repeats itself, and capitals do not hide a command", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  await say(s.page, "pwd");
  var out = await say(s.page, "!! please"); await settle(s.page, 700);
  var lines = await s.page.locator("#tout p").count(); await settle(s.page, 500);
  t.ok(/Please what/.test(out) && await s.page.locator("#tout p").count() === lines && +(await s.page.evaluate(function () { return sessionStorage.getItem("ran"); })) < 5, "!! please should be refused, not run forever");
  await say(s.page, "please pwd"); await settle(s.page, 300);
  t.ok(/kwame/.test(await s.page.locator("#tout").innerText()), "please before a command should still run it");
  out = await say(s.page, "COWSAY Hello There");
  t.ok(/< Hello There >/.test(out), "cowsay should work in capitals and keep the words as typed: " + out.slice(0, 60));
  t.ok(!/Mitigation: open contact/.test(await say(s.page, "raid")) && !/Mitigation: open contact/.test(await say(s.page, "risks")), "the plain words raid and risks should get their real answers, not the joke");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: SQL, grep, a table of the visit, and git log in the terminal", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  var n = await s.page.evaluate(function () { return SITE.services.length; });
  var out = await say(s.page, "SELECT * FROM services;");
  t.ok(out.indexOf(" id | name") === 0 && out.indexOf("(" + n + " rows)") > -1 && out.indexOf("Spreadsheet cleanup") > -1, "select * from services should list every service: " + out.slice(0, 80));
  t.ok(/^ count\n-+\n\s+\d+\n\(1 row\)$/.test(await say(s.page, "select count(*) from projects")), "count(*) should count the projects");
  out = await say(s.page, "select name from services where name like '%data%' order by name desc limit 1;");
  t.ok(/\(1 row\)/.test(out) && /data/i.test(out) && out.indexOf("Spreadsheet") < 0, "where, order by, and limit should narrow the list: " + out);
  t.ok(/relation "kwame" does not exist/.test(await say(s.page, "select * from kwame")) && /column "price" does not exist/.test(await say(s.page, "select price from services")), "an unknown table or column should say so");
  t.ok(/services\n projects\n\(2 tables\)/.test(await say(s.page, "show tables")) && /Table services: id, name, line/.test(await say(s.page, "describe services")), "show tables and describe should work");
  out = await say(s.page, "DROP TABLE services;");
  t.ok(/Bobby Tables/.test(out) && await s.page.locator('#tout a[href="https://xkcd.com/327/"]').count() === 1 && /\(\d+ rows\)/.test(await say(s.page, "select * from services")), "drop table should be refused, with the comic, and drop nothing");
  t.ok(/permission denied/.test(await say(s.page, "delete from services")), "the tables should be read-only");
  out = await say(s.page, "grep dedup");
  t.ok(/services: Record deduplication and matching/.test(out) && /\(\d+ match(es)?/.test(out) && await s.page.locator('#tout a[href="services.html#record-deduplication-and-matching"]').count() >= 1, "grep should find a service and link to it: " + out);
  t.ok(/nothing matches &lt;img|nothing matches <img/.test(await say(s.page, "grep <img src=x onerror=alert(1)>")) && await s.page.locator("#tout img").count() === 0, "grep should print what was typed as plain text");
  t.ok(/usage: grep/.test(await say(s.page, "grep")), "grep alone should say how to use it");
  out = await say(s.page, "df");
  t.ok(/visit\.describe\(\)/.test(out) && /pages\s+1 of 6/.test(out) && /commands\s+\d+/.test(out) && /class\s+(Visitor|Hacker)/.test(out), "df should describe the visit: " + out);
  out = await say(s.page, "git log");
  t.ok(/^[0-9a-f]{7} /.test(out) && out.split("\n").length >= 4 && await s.page.locator('#tout a[href*="/commits/main"]').count() === 1, "git log should print a few commits and a link to the rest");
  t.ok(/Python/.test(await say(s.page, "sql")) && /8M\+/.test(await say(s.page, "pandas")), "sql and pandas alone should still answer with Kwame's experience");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("phone: a SQL table fits the terminal without scrolling sideways", async function (t) {
  var s = await open("phone"); await s.go("index.html"); await settle(s.page, 700);
  await toy(s.page, "Terminal");
  await say(s.page, "select * from services"); await settle(s.page, 200);
  var fit = await s.page.evaluate(function () { var o = document.querySelector("#tout"); return o.scrollWidth <= o.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
  t.ok(fit, "the table should not make the terminal or the page scroll sideways");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: the save file names a class, and New game starts the visit over", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  var slot = function () { return s.page.locator("#slot2").innerText(); };
  var bar = await s.page.locator('.win[aria-label="Save file"] .st').innerText();
  t.ok(/^2 slots\s*Continue to About/.test(bar.trim()), "the Save file status line should count the slots and say where Continue goes: " + JSON.stringify(bar));
  var set = function (o) { return s.page.evaluate(function (o) { for (var k in o) { if (o[k] === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, o[k]); } }, o); };
  t.ok(/Class: Visitor\./.test(await say(s.page, "save")) && /Class\s+Visitor/.test(await slot()), "a first save should name the class Visitor, in the terminal and in Slot 2");
  await set({ ran: "12" }); await say(s.page, "save");
  t.ok(/Class\s+Hacker/.test(await slot()), "ten or more commands should make a Hacker: " + await slot());
  await set({ seen: JSON.stringify(["home", "services", "projects", "design", "about", "contact"]) }); await say(s.page, "save");
  t.ok(/Class\s+Explorer/.test(await slot()), "opening every page should make an Explorer");
  await s.go("contact.html"); await settle(s.page, 300);
  t.ok(+(await s.page.evaluate(function () { return sessionStorage.getItem("toContact"); })) <= 30, "the Contact page should record how soon it was opened");
  await s.go("index.html"); await settle(s.page, 900); await say(s.page, "save");
  t.ok(/Class\s+Speedrunner/.test(await slot()), "reaching Contact within 30 seconds should make a Speedrunner");
  await s.page.evaluate(function () { document.querySelector('#dock button[aria-label="Restore Save file"]') && document.querySelector('#dock button[aria-label="Restore Save file"]').click(); });
  await settle(s.page, 300);
  await Promise.all([s.page.waitForNavigation(), s.page.locator("#slot2 .newgame").click()]);
  await settle(s.page, 900);
  var after = await s.page.evaluate(function () { return { save: sessionStorage.getItem("save2"), ran: sessionStorage.getItem("ran"), slot: document.querySelector("#slot2").textContent }; });
  t.ok(after.save === null && after.ran === null && /Empty/.test(after.slot), "New game should clear the visit and leave Slot 2 empty: " + JSON.stringify(after));
  await say(s.page, "save"); await s.page.evaluate(function () { document.querySelector("#ti").value = "new game"; document.querySelector("#tf").requestSubmit(); });
  await s.page.waitForNavigation(); await settle(s.page, 600);
  t.ok(await s.page.evaluate(function () { return sessionStorage.getItem("save2"); }) === null, "typing new game should do the same");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: the keyboard shortcuts list opens from the Start menu and with Ctrl and /", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  await s.page.click("#startbtn"); await s.page.click("#keysbtn"); await settle(s.page, 200);
  var dlg = s.page.locator("dialog.keysdlg");
  t.ok(await dlg.evaluate(function (d) { return d.open; }) && await dlg.locator("dt").count() >= 8 && await s.page.locator("#startmenu").isHidden(), "Keyboard shortcuts in the Start menu should open the list and close the menu");
  t.ok(await dlg.evaluate(function (d) { return d.contains(document.activeElement); }), "the keyboard should be inside the list while it is open");
  var fits = await dlg.evaluate(function (d) { var r = d.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && d.scrollWidth <= d.clientWidth + 1; });
  t.ok(fits, "the list should fit the screen");
  await s.page.keyboard.press("Escape"); await settle(s.page, 150);
  t.ok(!(await dlg.evaluate(function (d) { return d.open; })), "Escape should close the list");
  t.ok(await s.page.evaluate(function () { return document.activeElement.id; }) === "startbtn", "the keyboard should go back to the Start button when the list closes");
  await s.page.locator("body").click({ position: { x: 5, y: 300 } });
  await s.page.keyboard.press("Shift+?"); await settle(s.page, 150);
  t.ok(!(await dlg.evaluate(function (d) { return d.open; })), "a bare key should open nothing");
  await s.page.keyboard.press("Control+/"); await settle(s.page, 150);
  t.ok(await dlg.evaluate(function (d) { return d.open; }), "Ctrl and / should open the list");
  await dlg.locator(".tb button").click();
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: achievements are earned, listed, and counted in the save file", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  var total = await s.page.evaluate(function () { return SITE.badges.length; });
  var got = function () { return s.page.evaluate(function () { return JSON.parse(sessionStorage.getItem("badges") || "[]"); }); };
  var has = async function (id) { return (await got()).indexOf(id) > -1; };
  t.ok(total === 13 && (await got()).length === 0 && await s.page.locator("#badges li").count() === 13 && await s.page.locator("#badges li.on").count() === 0, "a new visit should start with 13 badges and none earned");
  t.ok(await s.page.locator("#badges svg rect").count() > 300, "each badge should have its small picture");
  await s.page.click("#theme"); await settle(s.page, 200);
  t.ok(await has("theme") && /Achievement: Night shift\. 1 of 13\./.test(await s.page.locator(".toasts").innerText()), "switching the theme should earn a badge and show a notice");
  await s.page.click("#theme");
  await say(s.page, "color reset"); t.ok(await has("accent"), "changing the accent should earn a badge");
  await say(s.page, "dysentery"); t.ok(await has("dysentery"), "dysentery should earn a badge");
  await say(s.page, "trogdor"); t.ok(await has("trogdor"), "trogdor should earn a badge");
  for (var k of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]) await s.page.keyboard.press(k);
  await settle(s.page, 200); t.ok(await has("konami"), "the Konami code should earn a badge");
  t.ok(!(await has("windows")), "the windows badge should wait until every window is restored");
  /* Trogdor's flames last three seconds, and every window's entrance plays again when they stop. On a slow
     machine that moment can land inside the half second measured here, so let the flames finish first. */
  await s.page.waitForFunction(function () { return !document.body.classList.contains("burninate"); }, null, { timeout: 8000 }); await settle(s.page, 500);

  await s.page.locator('#dock button[aria-label="Restore Achievements"]').click(); await settle(s.page, 450);
  var open1 = await s.page.evaluate(function () { var w = document.querySelector('.win[aria-label="Achievements"]'); return { min: w.classList.contains("min"), opacity: getComputedStyle(w).opacity }; });
  t.ok(!open1.min && open1.opacity === "1", "a restored window should be fully drawn within half a second: " + JSON.stringify(open1));
  while (await s.page.locator("#dock button").count()) { await s.page.locator("#dock button").first().click(); await settle(s.page, 120); }
  t.ok(await has("windows"), "restoring every minimized window should earn a badge");
  for (var n = 0; n < 13; n++) { await s.page.locator(".cardwin .flip").click(); await settle(s.page, 420); }
  t.ok(await has("card"), "seeing all seven figures on the card should earn a badge");
  for (n = 0; n < 22; n++) await s.page.evaluate(function () { document.querySelector("#ti").value = "pwd"; document.querySelector("#tf").requestSubmit(); });
  t.ok(await has("typed25"), "25 commands should earn a badge");
  t.ok(!(await has("five")), "the five-minute badge should not come early");
  await s.page.clock.fastForward(301000); await settle(s.page, 300);
  t.ok(await has("five"), "five minutes should earn a badge");
  await s.go("not-a-page"); await settle(s.page, 400);
  t.ok(await has("lost") && /Achievement: Off the map/.test(await s.page.locator(".toasts").innerText()), "the 404 page should earn a badge and show its notice there");
  for (var p of ["services", "projects", "design", "about"]) { await s.go(p + ".html"); await settle(s.page, 250); }
  t.ok(!(await has("pages")), "the tour badge should wait for the last page");
  await s.go("contact.html"); await settle(s.page, 300);
  t.ok(await has("pages"), "opening every page should earn a badge");
  await s.go("thanks.html"); await settle(s.page, 300);
  t.ok(!(await has("message")), "the thanks page alone should not earn the message badge");
  await s.page.evaluate(function () { sessionStorage.setItem("sent", "1"); }); await s.go("thanks.html"); await settle(s.page, 300);
  t.ok(await has("message"), "a sent message should earn a badge");
  await s.go("index.html"); await settle(s.page, 900);
  t.ok(await s.page.locator("#badges li.on").count() === 12 && /^12 of 13 earned$/.test(await s.page.locator("#badgen").innerText()), "the window should show 12 of 13 after a reload");
  await say(s.page, "save");
  t.ok(/Achievements\s*12 of 13 \(92%\)/.test(await s.page.locator("#slot2").innerText()), "the save file should count them: " + await s.page.locator("#slot2").innerText());
  await say(s.page, "achievements"); await settle(s.page, 300);
  t.ok(/Achievements this visit: 12 of 13\. The Achievements window lists them\./.test(await s.page.locator("#tout").innerText()) && await s.page.locator('.win[aria-label="Achievements"]:not(.min)').count() === 1, "achievements in the terminal should count them and open the window");
  t.ok(await s.page.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }), "nothing should stick out sideways");
  t.ok(!s.errors.length, s.errors.join("; "));
  await shot(s.page, "computer achievements");
  await s.close();
});
check("phone: the closed menu, the notifications, and the keyboard keys are sound for screen readers", async function (t) {
  var s = await open("phone", { locked: true }); await s.go("index.html"); await settle(s.page, 600);
  var lock = await s.page.evaluate(function () {
    var cards = [].slice.call(document.querySelectorAll(".lockscr .nt"));
    return { nested: document.querySelectorAll(".lockscr button a, .lockscr a button").length, tops: document.querySelectorAll(".lockscr .nt > .nt-top[aria-expanded=false]").length, cards: cards.length };
  });
  t.ok(lock.nested === 0 && lock.tops === 3 && lock.cards === 4, "no link should sit inside a button on the lock screen: " + JSON.stringify(lock));
  await s.page.locator(".lockscr .nt-top").first().tap(); await settle(s.page, 300);
  var open1 = await s.page.evaluate(function () { var b = document.querySelector(".lockscr .nt-top"), m = b.parentNode.querySelector(".more span"); return { exp: b.getAttribute("aria-expanded"), open: b.parentNode.classList.contains("open"), ink: getComputedStyle(m).color }; });
  t.ok(open1.exp === "true" && open1.open, "tapping a notification should open it and say so: " + JSON.stringify(open1));
  await s.close();
  s = await open("phone", { scheme: "dark" }); await s.go("contact.html"); await settle(s.page, 600);
  var menu = await s.page.evaluate(function () { var m = document.querySelector("#msheet"); return { inert: m.inert, navs: [].map.call(document.querySelectorAll("nav"), function (n) { return n.getAttribute("aria-label"); }) }; });
  t.ok(menu.inert === true, "the closed menu should be out of reach of the keyboard");
  t.ok(menu.navs.length === new Set(menu.navs).size, "each navigation area should have its own name: " + menu.navs.join(", "));
  await s.page.locator(".menubtn").tap(); await settle(s.page, 300);
  t.ok(await s.page.evaluate(function () { var m = document.querySelector("#msheet"); return !m.inert && m.contains(document.activeElement); }), "the open menu should take the keyboard");
  await s.page.keyboard.press("Escape"); await settle(s.page, 300);
  t.ok(await s.page.evaluate(function () { return document.querySelector("#msheet").inert; }), "closing the menu should put it out of reach again");
  await s.go("index.html"); await settle(s.page, 700);
  t.ok(await s.page.evaluate(function () { return [].filter.call(document.querySelectorAll(".phome h2"), function (h) { return h.getBoundingClientRect().height > 0; }).length === 2 && document.querySelectorAll(".phome h3").length === 0; }), "the home screen should show two widgets, each under a second-level heading");
  await toy(s.page, "Terminal");
  var keys = await s.page.evaluate(function () { return [].map.call(document.querySelectorAll(".osk button.fn"), function (b) { var face = b.textContent.trim().toLowerCase(), name = (b.getAttribute("aria-label") || "").toLowerCase(); return /^[a-z0-9]+$/.test(face) && name.indexOf(face) !== 0 ? face + " is named " + name : ""; }).filter(Boolean); });
  t.ok(!keys.length, "a key's name should start with what is printed on it: " + keys.join("; "));
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: the Achievements window fits a short screen", async function (t) {
  var s = await open("computer"); await s.page.setViewportSize({ width: 1000, height: 600 }); await s.go("index.html"); await settle(s.page, 900);
  await s.page.evaluate(function () { document.querySelector('#dock button[aria-label="Restore Achievements"]').click(); }); await settle(s.page, 600);
  var fit = await s.page.evaluate(function () { var w = document.querySelector(".achwin").getBoundingClientRect(), bar = document.querySelector(".taskbar").getBoundingClientRect(), ul = document.querySelector("#badges"); return { top: w.top, bottom: w.bottom, bar: bar.top, scrolls: ul.scrollHeight > ul.clientHeight }; });
  t.ok(fit.top >= 0 && fit.bottom <= fit.bar + 1, "the whole window should be above the taskbar: " + JSON.stringify(fit));
  t.ok(fit.scrolls, "and its list should scroll inside it");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("phone: unlocking earns a badge, and Achievements opens from All apps", async function (t) {
  var s = await open("phone", { locked: true }); await s.go("index.html"); await settle(s.page, 600);
  await s.page.evaluate(function () { document.querySelector("#lkdark").click(); }); await settle(s.page, 300);
  t.ok(await s.page.locator(".toast").count() === 0, "a badge earned on the lock screen should not cover the clock with a notice");
  await s.page.evaluate(function () { document.querySelector("#lkopen").click(); }); await s.page.waitForTimeout(2500);
  t.ok(await s.page.locator(".phnote").count() === 0 && await s.page.locator(".toast").count() === 0, "for the first seconds after unlocking, nothing should cover the name");
  await s.page.waitForSelector(".phnote", { timeout: 8000 });
  t.ok(await s.page.locator(".phnote").count() === 1 && await s.page.locator(".toast").count() === 0, "after the first unlock the note about computers should be the only notice");
  t.ok(await s.page.evaluate(function () { var n = document.querySelector(".phnote").getBoundingClientRect(), h = document.querySelector(".hero").getBoundingClientRect(), d = document.querySelector(".phdock").getBoundingClientRect(); return n.top > h.bottom && n.bottom < d.top; }), "the note about computers should cover neither the name nor the dock");
  await s.page.locator('.phnote button[data-n="ok"]').tap(); await settle(s.page, 600);
  var note = await s.page.locator(".toasts").innerText();
  t.ok(/Achievement: Night shift\. 1 of 13\./.test(note) && /Achievement: Unlocked\. 2 of 13\./.test(note), "the held notices should appear once the note is gone: " + note);
  var clear = await s.page.evaluate(function () { var r = document.querySelector(".toast").getBoundingClientRect(), m = document.querySelector("#menubtn, .bar button").getBoundingClientRect(); return r.top >= m.bottom - 1 && r.left >= 0 && r.right <= innerWidth - 60; });
  t.ok(clear, "a notice should sit under the top bar and stop short of where a sheet's close button is");
  await s.page.locator(".toast button").first().tap();
  await s.page.locator(".toast button").first().tap();
  await s.page.locator("#allapps").tap(); await settle(s.page, 600);
  await s.page.locator("#lib button", { hasText: "Achievements" }).tap(); await settle(s.page, 700);
  var st = await s.page.evaluate(function () {
    var w = document.querySelector('.win[aria-label="Achievements"]'), ul = w.querySelector(".badges"), li = ul.querySelectorAll("li");
    return { sheet: w.classList.contains("sheet"), n: li.length, on: ul.querySelectorAll("li.on").length, oneColumn: li[0].getBoundingClientRect().left === li[1].getBoundingClientRect().left,
      scrolls: ul.scrollHeight > ul.clientHeight ? getComputedStyle(ul).overflowY : "fits", wide: document.documentElement.scrollWidth - innerWidth, radius: getComputedStyle(w).borderTopLeftRadius };
  });
  t.ok(st.sheet && st.n === 13 && st.on === 2 && st.oneColumn && st.wide <= 0 && st.radius === "0px" && (st.scrolls === "fits" || st.scrolls === "auto"), "Achievements should open as a square sheet with one column that scrolls: " + JSON.stringify(st));
  t.ok(!s.errors.length, s.errors.join("; "));
  await shot(s.page, "phone achievements");
  await s.close();
});
check("services: the Before / After window switches between four examples", async function (t) {
  for (var kind of ["computer", "phone"]) {
    var s = await open(kind); await s.go("services.html"); await settle(s.page, 700);
    t.ok(await s.page.evaluate(function () { var b = document.querySelector("#ba").getBoundingClientRect(), e = document.querySelectorAll(".baends span"); return e.length === 2 && e[0].textContent === "After" && e[1].textContent === "Before" && e[0].getBoundingClientRect().left < b.left + b.width / 3 && e[1].getBoundingClientRect().right > b.right - b.width / 3; }), kind + ": each side of the comparison should say which it is");
    var tabs = s.page.locator("#batabs button");
    /* Opening a service turns the window to that service's example */
    await s.page.locator("#record-deduplication-and-matching > button").click(); await settle(s.page, 300);
    t.ok(await tabs.filter({ hasText: "Deduplication" }).getAttribute("aria-pressed") === "true" && /merged into/.test(await s.page.locator("#ba pre").nth(1).textContent()), kind + ": opening the deduplication service should show its before and after");
    t.ok(await s.page.evaluate(function () { return getComputedStyle(document.querySelector(".rows .cur .proof")).borderTopWidth; }) === "0px", kind + ": the related work line should have no box around it");
    await s.page.locator("#record-deduplication-and-matching > button").click(); await tabs.first().click(); await settle(s.page, 300);
    t.ok(await tabs.count() === 4 && await tabs.first().getAttribute("aria-pressed") === "true", kind + ": there should be four example buttons, the first pressed");
    var tall = await s.page.evaluate(function () { return document.querySelector("#ba").offsetHeight; });
    for (var n = 1; n < 4; n++) {
      await tabs.nth(n).click(); await settle(s.page, 150);
      var st = await s.page.evaluate(function () {
        var pre = document.querySelectorAll("#ba pre"), a = document.querySelector("#ba").parentNode.querySelector(".st a");
        return { p: document.querySelector("#bar").value, before: pre[0].textContent.trim(), after: pre[1].textContent.trim(), fits: pre[0].scrollWidth <= pre[0].clientWidth && pre[1].scrollWidth <= pre[1].clientWidth,
          h: document.querySelector("#ba").offsetHeight, link: a.getAttribute("href"), name: a.textContent, wide: document.documentElement.scrollWidth - innerWidth };
      });
      t.ok(st.p === "0" && st.before && st.after && st.before !== st.after, kind + ": example " + n + " should start on its before side with both sides filled in");
      t.ok(st.fits && st.h === tall && st.wide <= 0, kind + ": example " + n + " should fit its window without changing its height: " + JSON.stringify([st.fits, st.h, tall, st.wide]));
      t.ok(/^services\.html#[a-z-]+$/.test(st.link) && await s.page.locator(st.link.replace("services.html", "")).count() === 1, kind + ": the link under example " + n + " should lead to its service: " + st.link);
      await s.page.waitForTimeout(1900);
      t.ok(await s.page.inputValue("#bar") === "100" && await tabs.nth(n).getAttribute("aria-pressed") === "true", kind + ": example " + n + " should wipe across to its after side");
    }
    await tabs.first().click(); await settle(s.page, 150);
    t.ok(await s.page.inputValue("#bar") === "58" && /2026-01-05/.test(await s.page.locator("#ba pre.after").textContent()), kind + ": the first button should bring back the spreadsheet example");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  }
  var still = await open("computer", { still: true }); await still.go("services.html"); await settle(still.page, 600);
  await still.page.locator("#batabs button").nth(1).click(); await still.page.waitForTimeout(1900);
  t.ok(await still.page.inputValue("#bar") === "0", "with reduced motion an example should stay on its before side until the slider is moved");
  await still.close();
});
check("computer: notices for a found command, sudo, and the end of a sprint", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  var total = await s.page.evaluate(function () { return SITE.secrets.length; });
  await say(s.page, "neofetch");
  var note = s.page.locator(".toasts .toast");
  t.ok(await note.count() === 1 && (await note.first().innerText()).indexOf("Hidden command found: neofetch. 1 of " + total + ".") === 0, "finding a hidden command should show a notice with the count");
  var where = await s.page.evaluate(function () { var r = document.querySelector(".toast").getBoundingClientRect(), i = document.querySelector("#ti").getBoundingClientRect(); return { right: r.right, top: r.top, w: innerWidth, overInput: !(r.bottom < i.top || r.top > i.bottom || r.right < i.left || r.left > i.right) }; });
  t.ok(where.right <= where.w && where.top > 40 && !where.overInput, "the notice should sit in the top corner, clear of the terminal's input: " + JSON.stringify(where));
  await say(s.page, "neofetch");
  t.ok(await note.count() === 1, "typing the same hidden command again should not show a second notice");
  await note.first().locator("button").click();
  t.ok(await note.count() === 0, "the notice's button should dismiss it");
  t.ok(/not in the sudoers file\. This incident will be reported\./.test(await say(s.page, "sudo make me a sandwich")), "sudo should refuse");
  await s.page.waitForTimeout(1100);
  t.ok(await note.count() === 1 && /Incident reported to Kwame\./.test(await note.first().innerText()), "sudo should then show its notice");
  await s.page.waitForTimeout(5100);
  t.ok(await note.count() === 0, "a notice should leave by itself");
  await s.page.clock.install();
  t.ok(/Sprint started/.test(await say(s.page, "sprint")), "sprint should start");
  t.ok(/^Sprint (1:00|0:5\d)$/.test(await s.page.locator(".taskbar .sprint").innerText()), "the countdown should be in the taskbar: " + await s.page.locator(".taskbar .sprint").innerText());
  t.ok(/already running/.test(await say(s.page, "sprint")), "a second sprint should not start");
  await s.page.clock.fastForward(61000); await settle(s.page, 400);
  t.ok(await s.page.locator(".sprint").count() === 0 && /Sprint complete\. Velocity: excellent\./.test(await note.first().innerText()), "the sprint should end with its notice and leave the taskbar");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("phone: a sprint counts down in a notice that fits the screen", async function (t) {
  var s = await open("phone"); await s.go("index.html"); await settle(s.page, 900);
  await toy(s.page, "Terminal");
  await s.page.clock.install();
  await say(s.page, "sprint");
  var note = s.page.locator(".toasts .toast");
  t.ok(await note.count() === 1 && /^Sprint (1:00|0:5\d)/.test(await note.first().innerText()), "the countdown should be in a notice: " + (await note.count() ? await note.first().innerText() : "none"));
  var box = await s.page.evaluate(function () { var r = document.querySelector(".toast").getBoundingClientRect(); return [r.left, r.right, r.top, innerWidth, document.documentElement.scrollWidth]; });
  t.ok(box[0] >= 0 && box[1] <= box[3] && box[2] >= 0 && box[4] <= box[3], "the notice should fit the screen: " + box.join(", "));
  await s.page.clock.fastForward(61000); await settle(s.page, 400);
  t.ok(await note.count() === 1 && /Sprint complete/.test(await note.first().innerText()), "the sprint should end with its notice");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: write kwame opens a new message with the words in it", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  t.ok(/then your message/.test(await say(s.page, "write kwame")), "write kwame alone should say how to use it");
  await say(s.page, "write kwame I have a Spreadsheet problem & 2 questions");
  await s.page.waitForURL(/contact\.html\?msg=/, { timeout: 5000 });
  await settle(s.page, 500);
  t.ok(await s.page.inputValue("#message") === "I have a Spreadsheet problem & 2 questions", "the message should be filled in as typed, and was: " + await s.page.inputValue("#message"));
  t.ok(await s.page.inputValue("#name") === "", "nothing else should be filled in");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: shutdown shows the old orange line, and any key starts the site again", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  t.ok(/Shutting down/.test(await say(s.page, "shutdown")), "shutdown should say it is shutting down");
  await settle(s.page, 800);
  t.ok(await s.page.locator(".wipe.off").isVisible() && await s.page.evaluate(function () { return document.activeElement.className; }) === "wipe off", "shutdown should cover the screen and take the keyboard");
  await s.page.waitForTimeout(1600);
  t.ok(/safe to turn off/.test(await s.page.locator(".wipe.off").textContent()) && await css(s.page, ".wipe.off b", "color") === "rgb(255, 154, 46)", "the orange line should show after a moment");
  var cover = await s.page.locator(".wipe.off").boundingBox();
  t.ok(cover.width === 1280 && cover.height >= 700, "the screen should be covered edge to edge, and was " + cover.width + " by " + cover.height);
  await s.page.keyboard.press("Space"); await settle(s.page, 200);
  t.ok(await s.page.locator(".wipe").count() === 0 && await s.page.evaluate(function () { return document.activeElement.id; }) === "ti", "a key should start the site again and return to the terminal");
  t.ok(/Welcome back/.test(await s.page.locator("#tout").textContent()), "the terminal should say welcome back");
  await say(s.page, "shutdown"); await settle(s.page, 800); await s.page.mouse.click(400, 300); await settle(s.page, 200);
  t.ok(await s.page.locator(".wipe").count() === 0, "a click should start the site again too");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: a window moves with Shift and the arrow keys", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  var where = function () { return s.page.evaluate(function () { var w = document.querySelector('.desk .win[aria-label="Services"]'); return [w.offsetLeft, w.offsetTop]; }); };
  var before = await where();
  await s.page.focus('.desk .win[aria-label="Services"] .x');
  await s.page.keyboard.press("Shift+ArrowLeft"); await s.page.keyboard.press("Shift+ArrowLeft"); await s.page.keyboard.press("Shift+ArrowDown");
  var after = await where();
  t.ok(after[0] === before[0] - 48 && after[1] === before[1] + 24, "Shift and the arrows should move the window: from " + before + " to " + after);
  await s.page.keyboard.press("ArrowLeft");
  t.ok((await where())[0] === after[0], "an arrow key without Shift should not move it");
  for (var i = 0; i < 80; i++) await s.page.keyboard.press("Shift+ArrowRight");
  var edge = await s.page.evaluate(function () { var w = document.querySelector('.desk .win[aria-label="Services"]'); return [w.getBoundingClientRect().left, innerWidth, document.documentElement.scrollWidth]; });
  t.ok(edge[0] < edge[1] - 40, "a window should not be able to leave the desktop: its left edge is at " + edge[0] + " of " + edge[1]);
  t.ok(/Shift and the arrow keys/.test(await s.page.getAttribute('.desk .win[aria-label="Services"] .x', "title")), "the minimize button should say how to move the window");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: Show desktop tucks the windows away and brings them back", async function (t) {
  var s = await open("computer"); await s.go("index.html");
  var openWins = function () { return s.page.evaluate(function () { return [].filter.call(document.querySelectorAll(".desk .win"), function (w) { return !w.classList.contains("min") && w.offsetParent; }).map(function (w) { return w.getAttribute("aria-label"); }).sort().join(", "); }); };
  var before = await openWins(), docked = await s.page.locator("#dock button").count();
  t.ok(before.split(", ").length >= 3, "the desktop should start with several windows open: " + before);
  await s.page.click("#showdesk");
  t.ok(await openWins() === "" && await s.page.locator("#dock button").count() === docked + before.split(", ").length, "Show desktop should minimize every open window, and left: " + await openWins());
  t.ok(await s.page.getAttribute("#showdesk", "aria-pressed") === "true" && await s.page.getAttribute("#showdesk", "aria-label") === "Show desktop", "the button should keep its name and say it is pressed (changing both reads as \"Bring the windows back, on\")");
  await shot(s.page, "computer show desktop");
  await s.page.click("#showdesk");
  t.ok(await openWins() === before && await s.page.locator("#dock button").count() === docked, "a second click should bring back the same windows and no others: " + await openWins());
  t.ok(await s.page.getAttribute("#showdesk", "aria-pressed") === "false", "the button should go back to Show desktop");
  var boxes = await s.page.evaluate(function () { var b = document.querySelector("#showdesk").getBoundingClientRect(), c = document.querySelector("#clock").getBoundingClientRect(); return [b.left >= c.right, b.right <= innerWidth, b.width]; });
  t.ok(boxes[0] && boxes[1], "the button should sit at the far end of the taskbar, after the clock");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("computer: one window on each page is marked to grow into the next page", async function (t) {
  /* Two windows with the same mark on one page would switch the page-change animation off, so count them. */
  var marked = function (s) { return s.page.evaluate(function () { return [].filter.call(document.querySelectorAll("*"), function (e) { return getComputedStyle(e).viewTransitionName === "mainwin"; }).length; }); };
  var s = await open("computer");
  for (var f of ["index", "services", "projects", "design", "about", "contact"]) { await s.go(f + ".html"); t.ok(await marked(s) === 1, f + ".html should have one window marked and has " + await marked(s)); }
  await s.close();
  s = await open("phone"); await s.go("about.html");
  t.ok(await marked(s) === 0, "a phone should not use the growing window");
  await s.close();
  s = await open("computer", { still: true }); await s.go("about.html");
  t.ok(await marked(s) === 0, "reduced motion should not use the growing window");
  await s.close();
});
check("projects: every project shows a real picture or a figure, and no link leads to a wall", async function (t) {
  var s = await open("computer"); await s.go("projects.html");
  t.ok(await s.page.textContent("#pname") === "One million households", "the first project a visitor sees should be One million households, not " + await s.page.textContent("#pname"));
  t.ok((await s.page.locator("#plist h2").allInnerTexts()).join("|").toUpperCase() === "WORK|BUILDING NOW|DATA SCIENCE", "the list should have three headings: " + (await s.page.locator("#plist h2").allInnerTexts()).join("|"));
  var n = await s.page.locator("#plist button").count(), kinds = { pic: 0, fig: 0 };
  for (var i = 0; i < n; i++) {
    await s.page.locator("#plist button").nth(i).click(); await settle(s.page, 150);
    var name = await s.page.textContent("#pname");
    var seen = await s.page.evaluate(function () {
      var shot = document.querySelector("#pshot"), img = shot.querySelector("img"), box = shot.getBoundingClientRect();
      return { cls: shot.className, text: shot.innerText, alt: img ? img.alt : null, loaded: img ? img.complete && img.naturalWidth > 0 : null, wide: box.width, tall: box.height,
        fits: document.documentElement.scrollWidth <= innerWidth, link: (document.querySelector("#pgo a") || {}).href || "" };
    });
    t.ok(!/Preview to come/.test(seen.text) && /\b(pic|drawn)\b/.test(seen.cls), name + " should show a picture or a figure, not a stand-in: " + seen.cls);
    if (/\bpic\b/.test(seen.cls)) { kinds.pic++; t.ok(seen.loaded && seen.alt && seen.alt.length > 40 && !/^Screenshot of/.test(seen.alt), name + ": its picture should load and say what it shows: " + JSON.stringify(seen.alt)); }
    else { kinds.fig++; t.ok(seen.text.trim().length > 20 && seen.tall > 80, name + ": its figure should have words and some height: " + JSON.stringify(seen.text)); }
    t.ok(seen.fits, name + " should not make the page scroll sideways");
    t.ok(!/streamlit\.app/.test(seen.link), name + " links to an app that asks visitors to sign in: " + seen.link);
  }
  t.ok(kinds.pic >= 6 && kinds.fig >= 5, "there should be at least six pictures and five figures: " + JSON.stringify(kinds));
  await s.page.locator("#plist button", { hasText: "Case transfer smart form" }).click(); await settle(s.page, 150);
  var bars = await s.page.evaluate(function () { return [].map.call(document.querySelectorAll("#pshot .fill"), function (f) { return Math.round(f.getBoundingClientRect().width); }); });
  t.ok(bars.length === 2 && bars[0] > bars[1] && Math.abs(bars[1] / bars[0] - 8 / 13) < 0.06, "the before and after bars should be drawn to scale, 13 to 8: " + bars.join(", "));
  var p = await open("phone"); await p.go("projects.html");
  await p.page.locator("#plist button", { hasText: "Payment automation rollout" }).tap(); await settle(p.page, 200);
  var ph = await p.page.evaluate(function () { var b = document.querySelector("#pshot").getBoundingClientRect(); return { left: b.left, right: b.right, w: innerWidth, fits: document.documentElement.scrollWidth <= innerWidth, heads: [].filter.call(document.querySelectorAll("#plist h2"), function (h) { return h.offsetParent; }).length }; });
  t.ok(ph.fits && ph.left >= 0 && ph.right <= ph.w && ph.heads === 0, "on a phone the figure should fit the screen and the list stays one row of buttons: " + JSON.stringify(ph));
  /* On a phone the list scrolls sideways, so the picture leads and each project ends with a way to the next */
  var lay = await p.page.evaluate(function () { var y = function (q) { return document.querySelector(q).getBoundingClientRect().top; }; return { name: y("#pname"), shot: y("#pshot"), text: y("#ptext"), count: document.querySelector(".pnext span").innerText, next: document.querySelector(".pnext button").innerText.replace(/\s+/g, " ").trim(), tall: document.querySelector(".pnext button").getBoundingClientRect().height }; });
  t.ok(lay.name < lay.shot && lay.shot < lay.text, "on a phone the figure should come after the project's name and before its text: " + JSON.stringify(lay));
  t.ok(lay.count === "2 of " + PROJECTS && /^Next: USAID Morocco compliance recovery/.test(lay.next) && lay.tall >= 44, "the second project should say 2 of " + PROJECTS + " and offer the third: " + JSON.stringify(lay));
  await p.page.locator(".pnext button").tap(); await settle(p.page, 300);
  var after = await p.page.evaluate(function () { var c = document.querySelector("#plist .cur"), r = c.getBoundingClientRect(); return { name: document.querySelector("#pname").innerText, top: Math.round(document.querySelector(".panes").getBoundingClientRect().top), chip: c.innerText, chipSeen: r.left >= 0 && r.left < innerWidth, focus: document.activeElement.id }; });
  t.ok(after.name === "USAID Morocco compliance recovery" && after.chip === after.name && after.chipSeen && after.top > 0 && after.top < 200 && after.focus === "pname", "Next should show the third project from its top, with its button in the row in view: " + JSON.stringify(after));
  await p.page.locator("#plist button").last().tap(); await settle(p.page, 200);
  t.ok(/^Back to the first: One million households/.test((await p.page.locator(".pnext button").innerText()).replace(/\s+/g, " ")), "the last project should lead back to the first: " + await p.page.locator(".pnext button").innerText());
  t.ok(!(await s.page.locator(".pnext").isVisible()), "on a computer the list is always in view, so there is no Next button");
  /* The page's own heading repeats the window's title on a phone, so it is out of sight there but still read aloud */
  var head = await p.page.evaluate(function () { var h = document.querySelector(".page > .h"), r = h.getBoundingClientRect(); return { small: r.width <= 2 && r.height <= 2, shown: getComputedStyle(h).display !== "none" && getComputedStyle(h).visibility !== "hidden", text: h.textContent.trim() }; });
  t.ok(head.small && head.shown && head.text === "Projects", "on a phone the Projects heading should be out of sight but still there for screen readers: " + JSON.stringify(head));
  /* On a tablet each group of names is a column, and the project sits beside its picture, in view without scrolling */
  var tb = await open("tablet"); await tb.go("projects.html#queue-tip"); await settle(tb.page, 300);
  var tab = await tb.page.evaluate(function () {
    var box = function (q) { return document.querySelector(q).getBoundingClientRect(); }, heads = [].map.call(document.querySelectorAll("#plist h2"), function (h) { return Math.round(h.getBoundingClientRect().left); });
    var img = box("#pshot img"), text = box("#ptext");
    return { cols: heads.filter(function (x, i, a) { return a.indexOf(x) === i; }).length, list: Math.round(box("#plist").height), beside: img.left >= text.right - 1, picTop: Math.round(img.top), picTall: Math.round(img.height), h: innerHeight, fits: document.documentElement.scrollWidth <= innerWidth };
  });
  t.ok(tab.cols === 3 && tab.list < tab.h / 3 && tab.beside && tab.picTop < tab.h / 2 && tab.picTall <= 560 && tab.fits, "on a tablet the names should sit in three columns and a tall picture should sit beside the text, capped in height: " + JSON.stringify(tab));
  await tb.close();
  var tall = await p.page.evaluate(function () { return [].map.call(document.querySelectorAll("#plist button"), function (b) { return b.getBoundingClientRect().height; }).filter(function (h) { return h < 44; }).length; });
  t.ok(tall === 0, "on a phone every button in the row of project names should be at least 44 pixels tall");
  /* The window ends with a way to write to Kwame, at the right end of its status line */
  var hello = await s.page.evaluate(function () { var a = document.querySelector(".page .win .st a[href='contact.html']"), st = a && a.closest(".st").getBoundingClientRect(), b = a && a.getBoundingClientRect(), k = document.querySelector(".page .win .st .keys").getBoundingClientRect(); return a ? { text: a.innerText.trim(), right: Math.round(st.right - b.right), beforeKeys: b.right <= k.left } : null; });
  t.ok(hello && /^Say hello/.test(hello.text) && hello.beforeKeys && hello.right < 120, "on a computer the Projects window's status line should end with Say hello and the key hint: " + JSON.stringify(hello));
  var helloP = await p.page.evaluate(function () { var a = document.querySelector(".page .win .st a[href='contact.html']"), b = a.getBoundingClientRect(); return { h: Math.round(b.height), right: Math.round(innerWidth - b.right) }; });
  t.ok(helloP.h >= 44 && helloP.right < 60, "on a phone Say hello should sit at the right of the status line, tall enough to tap: " + JSON.stringify(helloP));
  /* A picture opens at full size, is named by its own description, and says where it came from */
  await s.go("projects.html"); await settle(s.page, 300);
  var pic = await s.page.evaluate(function () { var a = document.querySelector("#pshot a"), i = a && a.querySelector("img"), c = document.querySelector("#pshot .cap"); return { href: a && a.getAttribute("href"), src: i && i.getAttribute("src"), label: a && a.getAttribute("aria-label"), alt: i && i.alt, credit: c ? c.innerText : "" }; });
  t.ok(pic.href && pic.href === pic.src && !pic.label && pic.alt.length > 30 && /GiveDirectly/.test(pic.credit), "the first project's picture should link to itself at full size, keep its description as the link's name, and credit its source: " + JSON.stringify(pic));
  /* The printed list carries the figures too */
  var printed = await s.page.evaluate(function () { return { arts: document.querySelectorAll(".printall article").length, figs: document.querySelectorAll(".printall .pfig").length }; });
  t.ok(printed.arts === PROJECTS && printed.figs >= 5, "the list for printing should hold every project and its figures: " + JSON.stringify(printed));
  await s.close(); await p.close();
});

check("computer: services, projects, and design pages respond", async function (t) {
  var s = await open("computer");
  await s.go("services.html");
  var data = await s.page.evaluate(function () { return JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent); });
  t.ok(data["@type"] === "ProfessionalService" && data.hasOfferCatalog.itemListElement.length === await s.page.locator("#rows > li").count(), "the list for search engines should name every service on the page");
  await s.page.locator("#rows button").nth(1).click(); await settle(s.page, 300);
  t.ok(await s.page.locator("#rows .inc li").first().isVisible() || await s.page.locator("#rows button[aria-expanded='true']").count() > 0, "a service row did not open");
  await s.go("projects.html");
  var first = await s.page.textContent("#pname");
  await s.page.locator("#plist button").nth(1).click(); await settle(s.page, 300);
  t.ok(await s.page.textContent("#pname") !== first, "picking another project did not change the one shown");
  await s.go("design.html");
  await s.page.locator("#gal .tile").first().click(); await settle(s.page, 400);
  t.ok(await s.page.locator("#viewer").isVisible(), "a design piece did not open");
  await s.page.keyboard.press("Escape"); await settle(s.page, 300);
  t.ok(!(await s.page.locator("#viewer").isVisible()), "Escape did not close the design piece");
  var shown = function () { return s.page.locator("#gal .tile:not([hidden])").count(); }, all = await shown();
  /* The filter only appears when the gallery holds more than one type of work */
  if (await s.page.locator("#chips button").count() > 2) {
    var kind = (await s.page.locator("#chips button").nth(1).textContent()).trim();
    await s.page.locator("#chips button").nth(1).click(); await settle(s.page, 200);
    var some = await shown(), address = s.page.url();
    t.ok(some > 0 && some < all && /\?type=/.test(address), "picking " + kind + " should narrow the gallery and put the choice in the address");
    await s.page.goto(address); await settle(s.page, 500);
    t.ok(await shown() === some && await s.page.locator("#chips button[aria-pressed='true']").textContent() === kind, "opening a filtered address should show the same filtered gallery");
    await s.page.locator("#chips button").first().click(); await settle(s.page, 200);
    t.ok(await shown() === all && !/\?/.test(s.page.url()), "All should show everything and clear the address");
  } else t.ok(!(await s.page.locator("#chips").isVisible()), "with one type of work the filter buttons should be left off");
  await s.page.goto(BASE + "/design.html?type=%E0%A4%A"); await settle(s.page, 400);
  t.ok(await shown() === all, "a broken filter in the address should just show everything");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("services: how a project works is a map with a lane for each side, and the questions have answers", async function (t) {
  var s = await open("computer"); await s.go("services.html"); await settle(s.page, 300);
  var map = function (page) { return page.evaluate(function () {
    var steps = [].filter.call(document.querySelectorAll(".pmap li"), function (l) { return !l.classList.contains("lane"); });
    return { fits: document.documentElement.scrollWidth <= innerWidth, steps: steps.map(function (l) { var b = l.getBoundingClientRect(), tag = l.querySelector("em");
      return { who: l.classList.contains("you") ? "you" : "kw", name: l.querySelector("b").innerText, words: l.querySelector("span").innerText.length, left: Math.round(b.left), top: Math.round(b.top), bottom: Math.round(b.bottom), right: Math.round(b.right), n: getComputedStyle(l, "::before").content, tag: tag && tag.offsetParent ? tag.innerText : "" }; }),
      heads: [].filter.call(document.querySelectorAll(".pmap li.lane"), function (l) { return l.offsetParent; }).map(function (l) { return l.innerText.trim().toUpperCase(); }) };
  }); };
  var m = await map(s.page), st = m.steps;
  t.ok(st.length === 8 && st[0].who === "you" && st[0].name === "Send a message" && st[7].name === "Handoff", "the map should run from Send a message to Handoff in eight steps: " + st.map(function (x) { return x.name; }).join(", "));
  t.ok(st.every(function (x, i) { return /counter\(/.test(x.n) && x.words > 30 && (!i || x.top >= st[i - 1].bottom); }), "each step should be numbered, explained, and below the one before it: " + JSON.stringify(st.map(function (x) { return [x.n, x.words, x.top, x.bottom]; })));
  var yours = st.filter(function (x) { return x.who === "you"; }), mine = st.filter(function (x) { return x.who === "kw"; });
  t.ok(yours.length === 4 && mine.length === 4 && Math.max.apply(null, yours.map(function (x) { return x.right; })) < Math.min.apply(null, mine.map(function (x) { return x.left; })) && m.heads.join("|") === "YOU|KWAME", "on a computer the visitor's steps should sit in a lane left of Kwame's, under the headings You and Kwame: " + JSON.stringify(m.heads));
  var qa = await s.page.evaluate(function () { var d = document.querySelector(".faq"); return { q: d.querySelectorAll("dt").length, a: [].map.call(d.querySelectorAll("dd"), function (x) { return x.innerText.length; }), text: document.querySelector("#process").innerText, count: document.querySelectorAll("#process .st span")[1].innerText }; });
  t.ok(qa.q >= 6 && qa.a.length === qa.q && qa.a.every(function (n) { return n > 20; }) && qa.count === qa.q + " answers", "every question should have an answer, and the status line should count them: " + JSON.stringify(qa.a) + " " + qa.count);
  t.ok(!/\$\s?\d/.test(qa.text), "the Services page should not quote a price");
  await s.page.locator(".next a").click(); await settle(s.page, 700);
  var top = await s.page.evaluate(function () { return document.querySelector("#process").getBoundingClientRect().top; });
  t.ok(/#process$/.test(s.page.url()) && top < 200 && top > -20, "How a project works, under Say hello, should bring the map into view: " + Math.round(top));
  t.ok(!s.errors.length, s.errors.join("; "));
  var p = await open("phone"); await p.go("services.html"); await settle(p.page, 300);
  var pm = await map(p.page), ps = pm.steps;
  t.ok(pm.fits && pm.heads.length === 0 && ps.every(function (x) { return x.left === ps[0].left && x.right <= 390 && x.tag === (x.who === "you" ? "YOU" : "KWAME"); }), "on a phone the steps should be one lane that fits the screen, each saying whose it is: " + JSON.stringify(ps.map(function (x) { return [x.left, x.right, x.tag]; })));
  var said = await s.page.evaluate(function () { return [].map.call(document.querySelectorAll(".pmap li:not(.lane) em"), function (e) { var c = getComputedStyle(e), r = e.getBoundingClientRect(); return { text: e.textContent, there: c.display !== "none" && c.visibility !== "hidden", small: r.width <= 2 && r.height <= 2 }; }); });
  t.ok(said.length === 8 && said.every(function (x) { return /^(You|Kwame)$/.test(x.text) && x.there && x.small; }), "on a computer each step should still say whose it is to a screen reader, out of sight: " + JSON.stringify(said.slice(0, 2)));
  var wrap = await s.page.evaluate(function () { var c = getComputedStyle(document.querySelector("#process")); return { pad: c.paddingTop, border: c.borderTopWidth }; });
  t.ok(wrap.pad === "0px" && wrap.border === "0px", "the row that holds the two windows should have no padding or rule of its own: " + JSON.stringify(wrap));
  var taps = await p.page.evaluate(function () { return [].map.call(document.querySelectorAll(".next a, #process .st a"), function (a) { return { text: a.innerText.trim(), h: Math.round(a.getBoundingClientRect().height) }; }); });
  t.ok(taps.length === 3 && taps.every(function (x) { return x.h >= 44; }), "on a phone the small links (How a project works, Send a message, Ask another) should be at least 44 pixels tall: " + JSON.stringify(taps));
  await s.close(); await p.close();
});

check("search: every page carries its words and its links before any script runs", async function (t) {
  /* tests/static.js writes these parts into the pages. With scripts off they must all be there to read,
     and with scripts on the page must build over them, never beside them. */
  var count = function (page) { return page.evaluate(function () { var n = function (q) { return document.querySelectorAll(q).length; }; return { ld: n('script[type="application/ld+json"]'), rows: n("#rows > li"), list: n("#plist button"), heads: n("#plist h2"), all: n(".printall"), arts: n(".printall article"), tiles: n("#gal .tile"), chips: n("#chips"), words: document.body.innerText.split(/\s+/).length }; }); };
  var off = await open("computer", { noScript: true }), on = await open("computer");
  var seen = async function (q) { return off.page.locator(q).first().isVisible(); };
  await off.go("services.html"); await on.go("services.html");
  var a = await count(off.page), b = await count(on.page);
  t.ok(a.rows === 9 && a.ld === 1 && await seen("#rows .inc li") && /Ask about this/.test(await off.page.locator("#rows").innerText()), "with scripts off, Services should list all nine services with what each includes: " + JSON.stringify(a));
  t.ok(b.rows === 9 && b.ld === 1, "with scripts on, Services should still have nine rows and one description for search engines: " + JSON.stringify(b));
  var ld = JSON.parse(await off.page.locator('script[type="application/ld+json"]').textContent());
  t.ok(ld["@type"] === "ProfessionalService" && ld.hasOfferCatalog.itemListElement.length === 9, "the description for search engines should be in the page itself, with nine offers");
  /* About describes Kwame to search engines as a profile page, with the same person the home page describes */
  await off.go("index.html"); var me = JSON.parse(await off.page.locator('script[type="application/ld+json"]').textContent());
  await off.go("about.html"); var prof = JSON.parse(await off.page.locator('script[type="application/ld+json"]').textContent());
  t.ok(prof["@type"] === "ProfilePage" && /about\.html$/.test(prof.url) && prof.mainEntity["@type"] === "Person" && prof.mainEntity.name === "Kwame V. Taylor", "About should describe itself as a profile page about Kwame: " + JSON.stringify(prof).slice(0, 160));
  t.ok(["@id", "name", "jobTitle", "description", "image"].every(function (k) { return prof.mainEntity[k] && prof.mainEntity[k] === me[k]; }) && String(prof.mainEntity.sameAs) === String(me.sameAs) && me.sameAs.length === 2, "the person on About should be the person on the home page, with the same title, picture, and links");
  t.ok(!/@[a-z0-9-]+\.[a-z]{2,}|\d{3}[-. ]\d{4}/i.test(JSON.stringify(prof).replace(/"@(id|type|context)"/g, "")), "the profile should hold no email address or phone number");
  await off.go("projects.html"); await on.go("projects.html");
  a = await count(off.page); b = await count(on.page);
  var text = await off.page.locator("main").innerText();
  t.ok(a.arts === PROJECTS && await seen(".printall article") && !(await seen(".panes")) && /One million households[\s\S]*GitHub Language Classifier/i.test(text) && /KNN text classifier/.test(text) && a.words > 800, "with scripts off, Projects should show every project in full: " + JSON.stringify(a));
  t.ok(b.list === PROJECTS && b.heads === 3 && b.all === 1 && b.arts === PROJECTS && !(await on.page.locator(".printall").isVisible()), "with scripts on, Projects should have one list of them all under three headings and one hidden copy for printing: " + JSON.stringify(b));
  await off.go("design.html"); await on.go("design.html");
  a = await count(off.page); b = await count(on.page);
  var pieces = await on.page.evaluate(function () { return window.SITE.design.length; });
  t.ok(a.tiles === pieces && await seen("#gal .tile img") && /Source: Google Trends/.test(await off.page.locator("main").innerText()) && (await off.page.locator("#gcount").innerText()) === pieces + " pieces", "with scripts off, Design should show every piece and its note: " + JSON.stringify(a));
  t.ok(b.tiles === pieces && b.chips === 1, "with scripts on, Design should still have every piece once and one filter row: " + JSON.stringify(b));
  t.ok(!on.errors.length, on.errors.join("; "));
  /* What tests/static.js writes and what the scripts build must be the same markup, or the page would change under a visitor as the script runs */
  /* A part written inside an element the page already has (">" in front) is compared by what is inside it; the others whole */
  var part = function (page, q) { var inside = q.charAt(0) === ">"; return page.locator(inside ? q.slice(1) : q).first().evaluate(function (e, inside) { return (inside ? e.innerHTML : e.outerHTML).replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s+/g, " ").trim(); }, inside); };
  /* The line under the name starts on the same phrase with and without scripts, so it does not change as the script runs */
  await off.go("index.html"); await on.go("index.html");
  var said = [(await off.page.locator(".hero .swap").innerText()).trim(), (await on.page.locator(".hero .swap .on").innerText()).trim()];
  t.ok(said[0] && said[0] === said[1], "the home page's line should start on the same phrase as written and as built, and was: " + said.join(" | "));
  var band = [await off.page.locator(".hero .swap").evaluate(function (e) { return Math.round(e.getBoundingClientRect().width); }), await on.page.locator(".hero .swap").evaluate(function (e) { return Math.round(e.getBoundingClientRect().width); })];
  t.ok(Math.abs(band[0] - band[1]) <= 1, "the yellow band under the name should be as wide written as built, and was " + band.join(" and ") + " pixels");
  await off.go("thanks.html"); await on.go("thanks.html");
  var ty = [await off.page.locator(".swap").evaluate(function (e) { return e.innerText.trim() + ", " + Math.round(e.getBoundingClientRect().width); }), await on.page.locator(".swap").evaluate(function (e) { return e.querySelector(".on").innerText.trim() + ", " + Math.round(e.getBoundingClientRect().width); })];
  t.ok(ty[0] === ty[1], "the thank-you page's phrase and its band should be the same written as built, and were: " + ty.join(" | "));
  var pages = [["index.html", [">#pcount", ">#dfiles", ">#dcount", ">#svc", ">#folder", ".photo"]], ["about.html", [">#bm", ".photo"]], ["services.html", [">#rows"]], ["projects.html", ["#pall", ">#plist", ">.view", ".printall", ">#ppath"]], ["design.html", ["#chips", "#gal", ">#gcount"]]];
  for (var i = 0; i < pages.length; i++) {
    await off.go(pages[i][0]); await on.go(pages[i][0]);
    for (var j = 0; j < pages[i][1].length; j++) {
      var q = pages[i][1][j], written = await part(off.page, q), built = await part(on.page, q), at = 0;
      while (at < written.length && written[at] === built[at]) at++;
      t.ok(written === built, pages[i][0] + " " + q + ": the page as written and as built differ. Written: " + written.slice(Math.max(0, at - 40), at + 80) + " | Built: " + built.slice(Math.max(0, at - 40), at + 80) + ". Both use the functions in the scripts' \"Page parts\", so look at what the page does with them, then run: node tests/check.js --stamp");
    }
  }
  /* Scripts off, Projects: the plain list shows the pictures too */
  await off.go("projects.html");
  var pics = await off.page.evaluate(function () { return { want: document.querySelectorAll(".printall .ppic img").length, alts: [].every.call(document.querySelectorAll(".printall .ppic img"), function (i) { return i.alt.length > 20; }) }; });
  t.ok(pics.want >= 6 && pics.alts, "with scripts off, the plain list of projects should show their pictures, each with a description: " + JSON.stringify(pics));
  /* Scripts off, home and About: the portrait, the services, and the bookmarks are in the page, and nothing that needs a script is shown */
  await off.go("index.html");
  var home = await off.page.evaluate(function () {
    var seen = function (q) { var e = document.querySelector(q); return !!e && e.getClientRects().length > 0; }, i = document.querySelector(".photo img");
    return { portrait: !!i && i.complete && i.naturalWidth > 0 && /Portrait of Kwame/.test(i.alt), svc: document.querySelectorAll("#svc a").length, folder: document.querySelectorAll("#folder a").length, dead: ["#ti", ".taskbar", "#theme", ".tb .x"].filter(seen), text: document.body.innerText };
  });
  t.ok(home.portrait && home.svc === 4 && home.folder >= 6 && home.text.indexOf(PROJECTS + " items") > -1 && /Automation tools and workflows/.test(home.text), "with scripts off, the home page should show the portrait, four services, and the counts: " + JSON.stringify({ portrait: home.portrait, svc: home.svc, folder: home.folder }));
  t.ok(!home.dead.length, "with scripts off, the home page should not show controls that only a script can work: " + home.dead.join(", "));
  await off.go("about.html");
  var ab = await off.page.evaluate(function () { var i = document.querySelector(".photo img"); return { portrait: !!i && i.complete && i.naturalWidth > 0, marks: document.querySelectorAll("#bm a").length }; });
  var marks = await on.page.evaluate(function () { return window.SITE.champions.length; });
  t.ok(ab.portrait && ab.marks === marks && marks > 0, "with scripts off, About should show the portrait and every bookmark: " + JSON.stringify(ab) + " of " + marks);
  /* Scripts off on a phone: there is no Menu button, home screen, or tab bar, so the links must be in the bar, and the home page shows its windows */
  var np = await open("phone", { noScript: true });
  var names = ["index.html", "projects.html", "contact.html"];
  for (var k = 0; k < names.length; k++) {
    await np.go(names[k]);
    var nav = await np.page.evaluate(function () {
      return { links: [].filter.call(document.querySelectorAll(".bar nav a"), function (a) { var b = a.getBoundingClientRect(); return b.width > 0 && b.height >= 44; }).map(function (a) { return a.getAttribute("href"); }), fits: document.documentElement.scrollWidth <= innerWidth, wins: [].filter.call(document.querySelectorAll(".desk .win"), function (w) { return w.getClientRects().length; }).map(function (w) { return w.getAttribute("aria-label"); }) };
    });
    t.ok(nav.fits && ["services.html", "projects.html", "design.html", "about.html", "contact.html"].every(function (h) { return nav.links.indexOf(h) !== -1; }), names[k] + ": on a phone with scripts off, the bar should hold a link to every page, each tall enough to tap: " + JSON.stringify(nav.links));
    if (!k) t.ok(["Portrait", "Services", "Kwame V. Taylor / Site", "Message"].every(function (w) { return nav.wins.indexOf(w) !== -1; }) && nav.wins.indexOf("Terminal") === -1, "on a phone with scripts off, the home page should show its plain windows and not the terminal: " + JSON.stringify(nav.wins));
  }
  await np.close();
  /* With scripts on, a phone keeps its Menu button and hides the bar's links */
  var yp = await open("phone"); await yp.go("about.html");
  var bar = await yp.page.evaluate(function () { return { links: [].filter.call(document.querySelectorAll(".bar nav a:not(.me)"), function (a) { return a.getClientRects().length; }).length, menu: !!document.querySelector(".menubtn") && document.querySelector(".menubtn").getClientRects().length > 0 }; });
  t.ok(bar.links === 0 && bar.menu, "with scripts on, a phone should show the Menu button and not the row of links: " + JSON.stringify(bar));
  await yp.close();
  /* On a phone a project ends with its place in the list and the next one, written into the page as well */
  var po = await open("phone", { noScript: true }), pn = await open("phone");
  await po.go("projects.html"); await pn.go("projects.html");
  var w2 = await part(po.page, ">.view"), b2 = await part(pn.page, ">.view");
  t.ok(w2 === b2 && /class="pnext"/.test(w2), "on a phone the first project should be the same as written and as built, Next button included");
  await po.close(); await pn.close();
  await off.close(); await on.close();
});

check("search: a script that fails to load leaves the plain page, and nothing dead is on show", async function (t) {
  /* The head script marks the page as scripted before site.js arrives. If site.js or content.js never arrives, the mark has to come off,
     or a phone is left with a name and nothing else. */
  var shown = function (page) {
    return page.evaluate(function () {
      var see = function (q) { return [].filter.call(document.querySelectorAll(q), function (e) { return e.getClientRects().length; }); };
      return { cls: document.documentElement.className, links: see(".bar nav a").map(function (a) { return a.getAttribute("href"); }),
        wins: see(".win").map(function (w) { return w.getAttribute("aria-label") || w.querySelector(".tb").textContent.trim(); }),
        projects: see(".printall article").length, dead: see(".termwin, .miniterm, .taskbar, #theme, .tb .x, .st .keys, .st .tip, .menubtn").length, fits: document.documentElement.scrollWidth <= innerWidth };
    });
  };
  var every = ["services.html", "projects.html", "design.html", "about.html", "contact.html"];
  var sizes = ["phone", "computer"];
  for (var i = 0; i < sizes.length; i++) {
    for (var missing of ["site.js", "home.js", "answers.js"]) {
      var a = await open(sizes[i], { drop: "/" + missing }); await a.go("index.html");
      var h = await shown(a.page);
      t.ok(h.cls === "" && every.every(function (l) { return h.links.indexOf(l) !== -1; }) && ["Portrait", "Services", "Message"].every(function (w) { return h.wins.indexOf(w) !== -1; }) && !h.dead && h.fits,
        sizes[i] + ": when " + missing + " does not arrive, the home page should show its plain windows and a link to every page, and nothing that needs the script: " + JSON.stringify(h));
      t.ok(!a.errors.filter(function (e) { return /script error/.test(e); }).length, "the other scripts should stop quietly when " + missing + " is missing: " + a.errors.join("; "));
      await a.close();
    }
    var n = await open(sizes[i], { drop: "/inner.js" }); await n.go("projects.html"); var np = await shown(n.page);
    t.ok(np.cls === "" && np.projects === PROJECTS && !np.dead, sizes[i] + ": when inner.js does not arrive, Projects should show every project from the page itself: " + JSON.stringify(np)); await n.close();
    var b = await open(sizes[i], { drop: "/content.js" }); await b.go("projects.html");
    var p = await shown(b.page), total = PROJECTS;
    t.ok(p.cls === "" && p.projects === total && every.every(function (l) { return p.links.indexOf(l) !== -1; }) && !p.dead,
      sizes[i] + ": when content.js does not arrive, Projects should show all " + total + " projects from the page itself: " + JSON.stringify(p));
    t.ok(!b.errors.filter(function (e) { return /script error/.test(e); }).length, "site.js should stop quietly when the content is missing: " + b.errors.join("; "));
    await b.close();
  }
  /* The Not found page without its answers keeps its links and puts the small terminal away */
  var lost = await open("computer", { drop: "/answers.js" }); await lost.go("404.html"); var nf = await shown(lost.page);
  t.ok(nf.cls === "" && !nf.dead && !lost.errors.filter(function (e) { return /script error/.test(e); }).length, "the Not found page should be its plain self when answers.js does not arrive: " + JSON.stringify([nf, lost.errors])); await lost.close();
  /* Scripts off: the demonstrations that are nothing without their sliders are put away, and so is every hint that names a click */
  var off = await open("phone", { noScript: true });
  await off.go("services.html"); var sv = await shown(off.page);
  t.ok(sv.wins.indexOf("Before / After") === -1 && ["Services", "Card preview", "How a project works", "Questions"].every(function (w) { return sv.wins.indexOf(w) !== -1; }) && !sv.dead, "Services with scripts off should keep its words and put away the slider demonstration and the hints: " + JSON.stringify(sv));
  t.ok(await off.page.evaluate(function () { return [].every.call(document.querySelectorAll("#rows .inc"), function (e) { return e.getClientRects().length; }); }), "Services with scripts off should show what every service includes");
  /* The rows and the card's flip do nothing without scripts, so the keyboard should not stop on them, and their words should still show */
  var stops = [];
  for (var k = 0; k < 60; k++) { await off.page.keyboard.press("Tab"); var at = await off.page.evaluate(function () { var e = document.activeElement; return e === document.body ? "" : e.tagName + (e.closest("#rows") ? " in the list" : "") + (e.classList.contains("flip") ? " flip" : ""); }); if (!at) break; stops.push(at); }
  t.ok(stops.length > 5 && !stops.some(function (s) { return /^BUTTON/.test(s); }), "Services with scripts off should have no button the keyboard can stop on: " + stops.filter(function (s) { return /^BUTTON/.test(s); }).join(", "));
  t.ok(await off.page.evaluate(function () { return [].every.call(document.querySelectorAll("#rows > li > button b"), function (e) { return getComputedStyle(e).visibility === "visible" && e.getClientRects().length; }) && getComputedStyle(document.querySelector(".flip img, .flip > *")).visibility === "visible"; }), "Services with scripts off should still show every service's name and the card");
  await off.go("design.html"); var dz = await shown(off.page);
  t.ok(dz.wins.join() === "Design work,This website" && !dz.dead && await off.page.evaluate(function () { return document.querySelectorAll(".plain.nojs li").length > 0 && document.querySelector(".plain.nojs").getClientRects().length > 0; }), "Design with scripts off should show the gallery and the note on each piece, without the two slider windows: " + JSON.stringify(dz));
  var dstops = [];
  for (var k2 = 0; k2 < 40; k2++) { await off.page.keyboard.press("Tab"); var at2 = await off.page.evaluate(function () { var e = document.activeElement; return e === document.body ? "" : e.tagName; }); if (!at2) break; dstops.push(at2); }
  t.ok(dstops.length > 5 && dstops.indexOf("BUTTON") === -1, "Design with scripts off should have no button the keyboard can stop on, and had " + dstops.filter(function (s) { return s === "BUTTON"; }).length);
  t.ok(await off.page.evaluate(function () { return [].every.call(document.querySelectorAll(".tile.pic"), function (b) { var i = b.querySelector("img"), c = b.querySelector(".cap"); return getComputedStyle(i).visibility === "visible" && getComputedStyle(c).visibility === "visible" && getComputedStyle(i).boxShadow !== "none"; }); }), "Design with scripts off should still show every picture, its caption, and its frame");
  await off.go("not-a-page-at-all.html"); var bare = await shown(off.page);
  t.ok(!bare.dead, "the 404 page with scripts off should not show a terminal nobody can type in");
  /* The contact form has its own address, so it still sends, and the browser checks the fields */
  await off.go("contact.html");
  var real = require("../site-data.js").load().formEndpoint;
  var f = await off.page.evaluate(function () { var f = document.querySelector("#form"); return { action: f.getAttribute("action"), method: f.method, checks: !f.noValidate, required: f.querySelectorAll("[required]").length }; });
  t.ok(f.action === real && f.method === "post" && f.checks && f.required >= 3, "with scripts off the contact form should post to the form service by itself, with the browser checking the fields: " + JSON.stringify(f));
  await off.close();
  var on = await open("computer"); await on.go("contact.html");
  t.ok(await on.page.evaluate(function () { return document.querySelector("#form").noValidate; }), "with scripts on, the page checks the fields itself, in its own words");
  var pj = await open("computer"); await pj.go("design.html");
  t.ok(await pj.page.evaluate(function () { return !document.querySelector(".plain.nojs").getClientRects().length; }), "with scripts on, the plain list of notes on the Design page stays out of sight");
  await on.close(); await pj.close();
});

check("forced colors: what is current keeps a highlight that can be read", async function (t) {
  /* A contrast theme replaces every background. The current page, project, and step must still stand out, in the system's own colors. */
  var look = function (page, cur, other) {
    return page.evaluate(function (q) {
      var c = getComputedStyle(document.querySelector(q[0])), o = getComputedStyle(document.querySelector(q[1]));
      var kids = [].map.call(document.querySelectorAll(q[0] + " *"), function (e) { return getComputedStyle(e).color; });
      /* The accent as the page would paint it, to tell the system's highlight from the site's own color. A contrast theme paints over
         the site's color, which the page cannot see from inside, so the check asks instead: has the element opted out and taken a system color? */
      var probe = document.createElement("i"); probe.style.cssText = "background: var(--sel); forced-color-adjust: none"; document.body.appendChild(probe);
      var accent = getComputedStyle(probe).backgroundColor; probe.remove();
      return { bg: c.backgroundColor, otherBg: o.backgroundColor, text: c.color, own: c.forcedColorAdjust, accent: accent, kids: kids.filter(function (k, i, a) { return a.indexOf(k) === i; }) };
    }, [cur, other]);
  };
  /* Safari's engine has no forced-color-adjust (and no contrast themes to opt out of), so there the property reads as undefined */
  var good = function (x) { return (x.own === "none" || x.own === undefined) && x.bg !== x.accent && x.bg !== x.otherBg && x.bg !== x.text && x.bg !== "rgba(0, 0, 0, 0)" && x.kids.every(function (k) { return k === x.text; }); };
  var s = await open("computer", { forced: true });
  await s.go("projects.html#payment-automation-rollout"); await settle(s.page, 400);
  var a = await look(s.page, "#plist .cur", "#plist button:not(.cur)");
  t.ok(good(a), "the current project should have its own background and text that shows on it: " + JSON.stringify(a));
  var n = await look(s.page, '.bar nav a[aria-current="page"]', '.bar nav a:not([aria-current]):not(.me)');
  t.ok(good(n), "the current page in the bar should have its own background: " + JSON.stringify(n));
  await s.go("services.html"); await settle(s.page, 400);
  var r = await look(s.page, "#rows li.cur > button", "#rows li:not(.cur) > button"), m = await look(s.page, ".pmap li.you:not(.lane)", ".pmap li.kw:not(.lane)");
  t.ok(good(r), "the current service should have its own background, with every word on it readable: " + JSON.stringify(r));
  t.ok(good(m), "the visitor's steps in the map should still be the highlighted ones: " + JSON.stringify(m));
  await s.go("index.html"); await settle(s.page, 900);
  var f = await look(s.page, "#files a.cur", "#files a:not(.cur)");
  t.ok(good(f), "the current row in the home page's list should have its own background, small text included: " + JSON.stringify(f));
  var p = await open("phone", { forced: true }); await p.go("projects.html"); await settle(p.page, 400);
  var tab = await look(p.page, '.phdock.tabs .ic[aria-current="page"]', '.phdock.tabs .ic:not([aria-current])'), chip = await look(p.page, "#plist .cur", "#plist button:not(.cur)");
  t.ok(good(tab) && good(chip), "on a phone the current tab and the current project should each have their own background: " + JSON.stringify({ tab: tab, chip: chip }));
  await p.page.locator(".menubtn").tap(); await settle(p.page, 500);
  var here = await look(p.page, '.msheet nav a[aria-current="page"]', '.msheet nav a:not([aria-current])');
  t.ok(good(here) && here.kids.length > 0, "in the phone's menu the current page and its small \"You are here\" should both be readable: " + JSON.stringify(here));
  await s.close(); await p.close();
  /* A dark contrast theme: the ring around what the keyboard is on must not be drawn in the page's own near-black */
  var d = await open("computer", { forced: true, scheme: "dark" }); await d.go("services.html"); await settle(d.page, 300);
  await d.page.locator("#rows li.cur > button").focus(); await d.page.keyboard.press("ArrowDown"); await d.page.keyboard.press("ArrowUp"); await settle(d.page, 200);
  var ring = await d.page.evaluate(function () { var e = document.activeElement, c = getComputedStyle(e); return { on: e.parentElement.className, style: c.outlineStyle, width: parseFloat(c.outlineWidth), color: c.outlineColor, canvas: getComputedStyle(document.body).backgroundColor }; });
  var lum = function (c) { var m = /(\d+), (\d+), (\d+)/.exec(c) || [0, 0, 0, 0]; return (+m[1] * 299 + +m[2] * 587 + +m[3] * 114) / 1000; };
  t.ok(/cur/.test(ring.on) && ring.style === "solid" && ring.width >= 2 && Math.abs(lum(ring.color) - lum(ring.canvas)) > 125, "in a dark contrast theme the focus ring on the current service should stand out from the page: " + JSON.stringify(ring));
  await d.close();
});

check("phone: a first visit shows the lock screen's ground until the lock screen is drawn", async function (t) {
  /* The name card used to show for a moment, then the lock screen covered it. The main script is held back here to see that moment. */
  var hold = function (s, ms) { return s.ctx.route(function (url) { return /assets\/js\/site\.js/.test(url.pathname); }, function (route) { return ms ? setTimeout(function () { route.continue(); }, ms) : undefined; }); };
  var look = function (page) { return page.evaluate(function () { var b = getComputedStyle(document.body, "::before"); return { cls: document.documentElement.className, cover: b.content !== "none" && b.position === "fixed", ground: b.backgroundColor, locked: document.body.classList.contains("locked") }; }); };
  for (var scheme of ["light", "dark"]) {
    var s = await open("phone", { locked: true, scheme: scheme }); await hold(s, 1500);
    s.page.goto(BASE + "/index.html").catch(function () {}); await s.page.waitForTimeout(800); /* real time: the page is held partway through loading */
    var early = await look(s.page);
    t.ok(early.cover && early.ground === (scheme === "dark" ? "rgb(21, 21, 21)" : "rgb(255, 226, 74)"), scheme + ": before the script, the page should show the lock screen's ground: " + JSON.stringify(early));
    await s.page.waitForTimeout(1800);
    var late = await look(s.page);
    t.ok(late.locked && !late.cover && late.cls === "js", scheme + ": once drawn, the lock screen should stand alone: " + JSON.stringify(late));
    await s.close();
  }
  /* nothing to cover: a visit that is already unlocked, another page, and a computer */
  for (var c of [["phone", {}, "index.html"], ["phone", { locked: true }, "projects.html"], ["computer", { locked: true }, "index.html"]]) {
    var s2 = await open(c[0], c[1]); await hold(s2, 1200);
    s2.page.goto(BASE + "/" + c[2]).catch(function () {}); await settle(s2.page, 700);
    var got = await look(s2.page);
    t.ok(!got.cover, c[0] + " " + c[2] + (c[1].locked ? "" : ", unlocked") + ": nothing should cover the page: " + JSON.stringify(got));
    await s2.close();
  }
  /* the main script never arrives: the ground gives way to the page as written */
  var s3 = await open("phone", { locked: true }); await hold(s3, 0);
  s3.page.goto(BASE + "/index.html").catch(function () {}); await s3.page.waitForTimeout(3500);
  var gone = await look(s3.page);
  t.ok(!gone.cover && await s3.page.locator(".hero h1").isVisible(), "a script that never arrives should leave the name showing after three seconds: " + JSON.stringify(gone));
  await s3.close();
});

check("words: a phone is sent back to its home screen and told to tap, with or without scripts", async function (t) {
  /* Both wordings are in the page and the layout shows one, so the words never change as the script runs */
  for (var size of ["computer", "phone"]) for (var noScript of [false, true]) {
    var s = await open(size, { noScript: noScript }), want = size === "phone" ? "Back to the home screen" : "Back to the desktop", who = size + (noScript ? " without scripts" : "");
    for (var pg of ["thanks.html", "404.html", "offline.html"]) {
      await s.go(pg);
      var link = (await s.page.locator("a.cta").first().innerText()).replace(/\s+/g, " ");
      t.ok(link.indexOf(want) === 0 && !/desktophome|home screendesktop/.test(link), who + ", " + pg + ": the link should read \"" + want + "\" and read: " + link);
    }
    if (!noScript) {
      await s.go("services.html");
      var hint = (await s.page.locator('.win[aria-label="Card preview"] .st .tip').innerText()).trim();
      t.ok(hint === (size === "phone" ? "Tap to flip" : "Click to flip"), who + ": the card's hint should fit the device, and read: " + hint);
    }
    await s.close();
  }
});

check("home: the taskbar is a landmark a screen reader can jump to", async function (t) {
  /* Everything on a page should sit inside a landmark. The taskbar is the home page's footer, with its toolbar inside. */
  var s = await open("computer"); await s.go("index.html");
  var bar = await s.page.evaluate(function () {
    var b = document.querySelector(".taskbar"), tool = b.querySelector('[role="toolbar"]'), kids = [].filter.call(tool.children, function (e) { return e.getClientRects().length; });
    return { tag: b.tagName, tool: !!tool && tool.getAttribute("aria-label"), kids: kids.length, inRow: kids.every(function (e) { var r = e.getBoundingClientRect(), o = b.getBoundingClientRect(); return r.top >= o.top - 1 && r.bottom <= o.bottom + 1; }),
      loose: [].filter.call(document.body.children, function (e) { return e.getClientRects().length && !/^(HEADER|MAIN|FOOTER|NAV|A|SCRIPT|DIALOG)$/.test(e.tagName) && !e.getAttribute("role") && !e.hasAttribute("aria-hidden") && e.innerText.trim(); }).map(function (e) { return e.tagName + "." + e.className; }) };
  });
  t.ok(bar.tag === "FOOTER" && bar.tool === "Taskbar" && bar.kids >= 3 && bar.inRow, "the taskbar should be a footer with its toolbar inside, laid out in one row: " + JSON.stringify(bar));
  t.ok(!bar.loose.length, "nothing with words on the home page should sit outside a landmark: " + bar.loose.join(", "));
  await s.close();
});

check("home: the name and the line under it stand alone", async function (t) {
  /* Kwame's call, December 31, 2026: anything more under the name (a row of project numbers was tried) makes the first screen too busy */
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  var kids = await s.page.evaluate(function () { return [].filter.call(document.querySelector(".hero").children, function (e) { return getComputedStyle(e).display !== "none"; }).map(function (e) { return e.tagName.toLowerCase() + (e.className ? "." + e.className : ""); }); });
  t.ok(kids.join(" ") === "h1 p.lead", "on a computer the block with the name should hold the name and one line and nothing else, and holds: " + kids.join(" "));
  await s.close();
});

check("computer: the Projects window sits under the name at every screen height, and Message is never under it or over it", async function (t) {
  /* Kwame's yes, December 31, 2026, to a picture of this window. The picture was drawn at 1280 by 800; a laptop's browser window is shorter, so the two windows share the room they are given */
  var s = await open("computer");
  var sizes = [[1280, 800, "stack"], [1920, 1080, "stack"], [1440, 790, "small"], [1366, 657, "small"], [1100, 620, "alone"]];
  for (var i = 0; i < sizes.length; i++) {
    await s.page.setViewportSize({ width: sizes[i][0], height: sizes[i][1] }); await s.go("index.html"); await settle(s.page, 900);
    var f = await s.page.evaluate(function () {
      var box = function (e) { if (!e || !e.getClientRects().length) return null; var r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
      var q = function (n) { return document.querySelector('.desk .win[aria-label="' + n + '"]'); }, P = q("Projects"), M = q("Message");
      var over = function (a, b) { return !!a && !!b && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1; };
      var p = box(P), m = box(M), lead = document.querySelector(".hero .lead").getBoundingClientRect(), bar = document.querySelector(".taskbar").getBoundingClientRect();
      var others = ["Portrait", "Services", "Kwame V. Taylor / Site", "Terminal"].map(function (n) { return [n, box(q(n))]; });
      return { p: p, m: m, lead: lead.bottom, bar: bar.top, hit: over(p, m), hits: others.filter(function (o) { return over(p, o[1]) || over(m, o[1]); }).map(function (o) { return o[0]; }),
        rows: [].filter.call(P.querySelectorAll("li"), function (li) { return li.getClientRects().length; }).map(function (li) { return li.innerText.trim() + " > " + li.querySelector("a").getAttribute("href"); }),
        more: P.querySelector(".more").getAttribute("href"), hello: M.querySelector(".hello").scrollWidth <= M.querySelector(".hello").clientWidth + 1, scroll: document.documentElement.scrollHeight > innerHeight + 1 };
    });
    var at = sizes[i][0] + " by " + sizes[i][1] + ": ", kind = sizes[i][2];
    t.ok(!f.hit && !f.hits.length && !f.scroll, at + "Projects and Message should overlap neither each other nor another window, and the page should not scroll: " + JSON.stringify([f.hit, f.hits, f.scroll]));
    t.ok(f.m && f.m.b <= f.bar && f.hello, at + "Message should be on show above the taskbar with its words whole: " + JSON.stringify(f.m));
    if (kind === "alone") { t.ok(!f.p, at + "with no room for it, the Projects window should be put away"); continue; }
    t.ok(f.p && f.p.t >= f.lead && f.p.b <= f.bar, at + "Projects should sit below the line under the name and above the taskbar: " + JSON.stringify([f.p, f.lead, f.bar]));
    t.ok(f.rows.length === (sizes[i][1] < 700 ? 3 : 4) && f.rows.every(function (r) { return /^.+ > (projects\.html#[a-z0-9-]+|[a-z0-9-]+\.html)$/.test(r); }) && f.more === "projects.html", at + "its rows should be projects linking to their case study or their place on the Projects page, with all of them one row below: " + JSON.stringify(f.rows));
    t.ok(kind === "stack" ? f.m.t >= f.p.b && Math.abs(f.m.l - f.p.l) < 2 : f.m.b < f.p.t, at + (kind === "stack" ? "Message should sit under Projects, in line with it" : "Message should be the small window up beside the portrait") + ": " + JSON.stringify([f.p, f.m]));
  }
  /* The rows are real projects, and a window the visitor minimizes gives the column back */
  await s.page.setViewportSize({ width: 1440, height: 790 }); await s.go("index.html"); await settle(s.page, 900);
  var names = await s.page.evaluate(function () { return [].map.call(document.querySelectorAll("#hproj a"), function (a) { return a.textContent; }); });
  await s.go(await s.page.evaluate(function () { return document.querySelector("#hproj a").getAttribute("href"); })); await settle(s.page, 900);
  t.ok((await s.page.evaluate(function () { var n = document.querySelector(".case h1, #pname"); return n ? n.textContent.trim() : ""; })) === names[0], "the first row should open that project: " + names[0]);
  await s.go("index.html"); await settle(s.page, 900);
  await s.page.click('.desk .win[aria-label="Projects"] .x'); await settle(s.page, 300);
  var back = await s.page.evaluate(function () { var M = document.querySelector('.desk .win[aria-label="Message"]'), l = document.querySelector(".hero .lead").getBoundingClientRect(); return { slim: M.classList.contains("slim"), under: M.getBoundingClientRect().top > l.bottom, tab: !!document.querySelector('#dock button[aria-label="Restore Projects"]') }; });
  t.ok(back.tab && !back.slim && back.under, "with Projects minimized, Message should return to the column under the name at full size: " + JSON.stringify(back));
  t.ok(!s.errors.length, "no script errors: " + s.errors.join("; "));
  await s.close();
});

check("computer: the home page's Design work window shows small pictures of real pieces", async function (t) {
  var s = await open("computer"); await s.go("index.html");
  await s.page.locator(".taskbar button", { hasText: "Design work" }).first().click(); await settle(s.page, 900);
  var f = await s.page.evaluate(function () {
    return { cells: [].map.call(document.querySelectorAll("#folder a"), function (a) { var i = a.querySelector("img"); var b = i && i.getBoundingClientRect(), c = a.querySelector("i").getBoundingClientRect(); return { name: a.innerText.trim(), pic: !!i && i.complete && i.naturalWidth > 0, whole: !!i && getComputedStyle(i).objectFit === "contain" && b.width <= c.width + 1 && b.height <= c.height + 1, href: a.getAttribute("href") }; }), count: document.querySelector("#dcount").innerText, total: window.SITE.design.length };
  });
  t.ok(f.cells.length === Math.min(6, f.total) && f.cells.every(function (c) { return c.pic && c.whole && c.name && c.href === "design.html"; }), "each cell should be a loaded picture shown whole inside its frame, with a name, linking to the gallery: " + JSON.stringify(f.cells));
  t.ok(f.cells.filter(function (c, i, a) { return a.findIndex(function (x) { return x.name === c.name; }) === i; }).length === f.cells.length, "no two cells should carry the same name: " + JSON.stringify(f.cells.map(function (c) { return c.name; })));
  t.ok(f.count === f.total + " pieces", "the status line should count the pieces: " + f.count);
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});

check("design: the gallery shows real work, each piece whole, with a note when opened", async function (t) {
  var s = await open("computer"); await s.go("design.html"); await settle(s.page, 300);
  await s.page.evaluate(function () { [].forEach.call(document.querySelectorAll("#gal img"), function (i) { i.loading = "eager"; }); }); await settle(s.page, 600);
  var tiles = await s.page.evaluate(function () {
    return [].map.call(document.querySelectorAll("#gal .tile"), function (t) {
      var i = t.querySelector("img"), c = t.querySelector(".cap"), ib = i && i.getBoundingClientRect(), cb = c.getBoundingClientRect();
      return { name: c.innerText, pic: !!i && i.complete && i.naturalWidth > 0, alt: i ? i.alt : "", whole: !!i && Math.abs(ib.width / ib.height - i.naturalWidth / i.naturalHeight) < 0.02, clear: !!i && cb.top >= ib.bottom - 1 };
    });
  });
  var total = await s.page.evaluate(function () { return window.SITE.design.length; });
  t.ok(tiles.length === total && total >= 8, "the gallery should hold every piece in content.js (the business card's front and seven backs at least), and has " + tiles.length + " of " + total);
  tiles.forEach(function (x) {
    t.ok(x.pic && x.alt.length > 30, x.name + " should be a real picture that says what it shows: " + JSON.stringify(x.alt));
    t.ok(x.whole && x.clear, x.name + " should be shown whole, with its name under it and not over it");
    t.ok(!/placeholder|stand-in/i.test(x.name), x.name + " is a stand-in");
  });
  t.ok(!/stand-ins?|placeholder/i.test(await s.page.locator("main").innerText()), "the Design page should not mention stand-ins");
  t.ok((await s.page.locator("#gcount").innerText()).trim() === tiles.length + " pieces", "the status line should count the pieces: " + await s.page.locator("#gcount").innerText());
  await s.page.locator("#gal .tile", { hasText: "Fig. 1" }).click(); await settle(s.page, 400);
  var note = await s.page.locator("#vnote").innerText(), big = await s.page.evaluate(function () { var b = document.querySelector("#vbig").getBoundingClientRect(), i = document.querySelector("#vbig img"); return { ratio: b.width / b.height, want: i.naturalWidth / i.naturalHeight, tall: document.querySelector("#viewer").getBoundingClientRect().bottom, h: innerHeight }; });
  t.ok(/Source:/.test(note) && note.length > 60, "an opened chart should come with a note naming its source: " + JSON.stringify(note));
  t.ok(Math.abs(big.ratio - big.want) < 0.03 && big.tall <= big.h, "the opened picture should keep its shape and fit the screen: " + JSON.stringify(big));
  await s.page.keyboard.press("Escape");
  var p = await open("phone"); await p.go("design.html"); await settle(p.page, 300);
  var ph = await p.page.evaluate(function () { var t = document.querySelector("#gal .tile").getBoundingClientRect(); return { fits: document.documentElement.scrollWidth <= innerWidth, left: t.left, right: t.right, w: innerWidth }; });
  t.ok(ph.fits && ph.left >= 0 && ph.right <= ph.w && ph.right - ph.left > ph.w * 0.7, "on a phone each piece should fill the width without scrolling sideways: " + JSON.stringify(ph));
  await p.page.locator("#gal .tile").first().tap(); await settle(p.page, 400);
  var pd = await p.page.evaluate(function () { var d = document.querySelector("#viewer").getBoundingClientRect(); return { open: document.querySelector("#viewer").open, left: d.left, right: d.right, top: d.top, bottom: d.bottom, w: innerWidth, h: innerHeight }; });
  t.ok(pd.open && pd.left >= 0 && pd.right <= pd.w && pd.top >= 0 && pd.bottom <= pd.h, "on a phone an opened piece and its note should fit the screen: " + JSON.stringify(pd));
  var close = await p.page.evaluate(function () { var r = document.querySelector("#vclose").getBoundingClientRect(); return Math.round(r.height); });
  t.ok(close >= 44, "on a phone the viewer's Close button should be at least 44 pixels tall, and is " + close);
  await s.close(); await p.close();
});

check("computer: the business card flips and uses the small images", async function (t) {
  var s = await open("computer"); await s.go("services.html");
  var shown = function () { return s.page.evaluate(function () { return [].map.call(document.querySelectorAll(".face img"), function (i) { return i.currentSrc.split("/").pop() + ":" + i.naturalWidth; }).join(" "); }); };
  t.ok(/front\.webp:852 fig-1\.webp:852/.test(await shown()), "the card did not load its WebP images: " + await shown());
  await s.page.click(".flip"); await settle(s.page, 700); await s.page.click(".flip"); await settle(s.page, 700); await s.page.click(".flip"); await settle(s.page, 700);
  t.ok(/fig-2\.webp:852/.test(await shown()), "the back of the card did not move on to the next figure: " + await shown());
  await s.close();
});
check("the portrait loads as a small copy, not the original", async function (t) {
  /* Each screen should download one portrait file: the 480 pixel copy, or the full-size copy where the
     portrait fills a sharp screen. Never the original, which is three times the size. */
  var visit = async function (name, options, file, want) {
    var ctx = await browser.newContext(Object.assign({ serviceWorkers: "block" }, options)), page = await ctx.newPage(), asked = [];
    await ctx.addInitScript(function () { try { sessionStorage.setItem("unlocked", "1"); sessionStorage.setItem("deskNote", "1"); } catch (e) {} });
    page.on("request", function (r) { var n = r.url().split("/").pop().split("?")[0]; if (/^portrait/.test(n) && asked.indexOf(n) < 0) asked.push(n); });
    await page.goto(BASE + "/" + file); await settle(page, 500);
    t.ok(asked.join(" ") === want, name + " should download " + want + " and downloaded " + (asked.join(" ") || "nothing"));
    await ctx.close();
  };
  var sharpPhone = pw.devices["iPhone 13"];
  await visit("the home page on a computer", SIZES.computer, "index.html", "portrait-480.webp");
  await visit("the home page on a sharp computer screen", Object.assign({ deviceScaleFactor: 2 }, SIZES.computer), "index.html", "portrait-480.webp");
  /* Playwright gives Firefox a phone's size only after the page has begun in a large window, so it asks for the large copy first */
  if (ENGINE !== "firefox") await visit("the home screen on a phone", sharpPhone, "index.html", "portrait-480.webp");
  await visit("the contact page on a phone", sharpPhone, "contact.html", "portrait-480.webp");
  await visit("the About page on a phone, where the portrait is full width,", sharpPhone, "about.html", "portrait.webp");
});

/* ---------- Phone ---------- */
check("phone: a taller home screen shows projects with their numbers, and a short one keeps the row of names", async function (t) {
  var look = function (page) { return page.evaluate(function () {
    var seen = function (e) { return !!e && e.getBoundingClientRect().height > 0; };
    var cells = [].filter.call(document.querySelectorAll(".w-pst a.ps"), seen);
    var dock = document.querySelector(".phdock"), icons = [].map.call(document.querySelectorAll(".phome > .ic"), function (e) { return e.getBoundingClientRect().bottom; });
    return { names: seen(document.querySelector(".w-proj")), cells: cells.map(function (c) { return c.innerText.replace(/\s+/g, " ").trim(); }), small: cells.filter(function (c) { return c.getBoundingClientRect().height < 44; }).length,
      clear: !!dock && Math.max.apply(null, icons) + 12 <= dock.getBoundingClientRect().top, over: document.documentElement.scrollHeight - innerHeight };
  }); };
  var a = await open("phone with bars"); await a.go("index.html"); var short = await look(a.page);
  t.ok(short.names && short.cells.length === 0 && short.over <= 10, "at 390 by 664 the home screen should keep its row of project names and still fit: " + JSON.stringify(short));
  await a.close();
  var b = await open("large phone"); await b.go("index.html"); var mid = await look(b.page);
  t.ok(!mid.names && mid.cells.length === 2 && mid.clear && mid.over === 0 && mid.small === 0, "at 430 by 739 it should show two projects with numbers, clear of the dock, with nothing to scroll: " + JSON.stringify(mid));
  await b.close();
  var c = await open("tall phone"); await c.go("index.html"); var tall = await look(c.page);
  t.ok(!tall.names && tall.cells.length === 4 && tall.clear && tall.over === 0 && /^8M\+ records One million households$/.test(tall.cells[0]) && /^\$60M\+ portfolio Payment automation rollout$/.test(tall.cells[1]), "at 412 by 830 it should show four projects, each with its number, clear of the dock: " + JSON.stringify(tall));
  await c.page.locator(".w-pst a.ps").nth(1).tap(); await settle(c.page, 700);
  t.ok(/payment-automation-rollout\.html$/.test(c.page.url()) && (await c.page.locator("h1").innerText()) === "Payment automation rollout", "a number should open its project: " + c.page.url());
  t.ok(!c.errors.length, c.errors.join("; "));
  await c.close();
});

check("keyboard: what is hidden takes no keys, and the arrow keys still scroll a stacked page", async function (t) {
  /* Found by an audit, December 31, 2026. Unlocking the phone made every part of the page reachable again, the closed
     menu included; the closed Control Center was never out of reach; and the home page's file list took the arrow
     keys and Enter even where it was not on show. */
  var s = await open("phone", { locked: true }); await s.go("index.html"); await settle(s.page, 600);
  await s.page.locator("#lkopen").tap(); await settle(s.page, 900);
  var shut = await s.page.evaluate(function () { return { locked: document.body.classList.contains("locked"), menu: document.querySelector("#msheet").inert, cc: document.querySelector("#cc").inert }; });
  t.ok(!shut.locked && shut.menu && shut.cc, "after unlocking, the closed menu and the closed Control Center should both be out of reach: " + JSON.stringify(shut));
  var lost = [];
  for (var i = 0; i < 40; i++) {
    await s.page.keyboard.press("Tab");
    var at = await s.page.evaluate(function () { var a = document.activeElement; if (!a || a === document.body) return ""; var r = a.getBoundingClientRect(), hid = a.closest("#msheet, #cc") || getComputedStyle(a).visibility === "hidden" || !r.width; return hid ? (a.id || a.className || a.tagName) + " " + (a.innerText || a.getAttribute("aria-label") || "").slice(0, 20) : ""; });
    if (at) lost.push(at);
  }
  t.ok(!lost.length, "Tab should never land on something a visitor cannot see: " + lost.slice(0, 5).join(" | "));
  /* opening and closing each still works, and closes it to the keyboard again */
  await s.page.evaluate(function () { document.querySelector(".menubtn").click(); }); await settle(s.page, 400);
  await s.page.keyboard.press("Escape"); await settle(s.page, 400);
  t.ok(await s.page.evaluate(function () { return document.querySelector("#msheet").inert && document.querySelector("#cc").inert; }), "after the menu closes, both should be out of reach again");
  await s.close();

  var b = await open("tablet"); await b.page.setViewportSize({ width: 820, height: 700 }); await b.go("index.html"); await settle(b.page, 700);
  var room = await b.page.evaluate(function () { return document.documentElement.scrollHeight - innerHeight; });
  for (var k = 0; k < 6; k++) await b.page.keyboard.press("ArrowDown");
  await settle(b.page, 500);
  var y = await b.page.evaluate(function () { return scrollY; });
  t.ok(room < 100 || y > 50, "on a stacked home page the Down arrow should scroll the page (" + room + " pixels to scroll, moved " + y + ")");
  await b.close();

  var c = await open("computer"); await c.go("index.html"); await settle(c.page, 900);
  await c.page.click('.desk .win[aria-label="Kwame V. Taylor / Site"] .x'); await settle(c.page, 300);
  await c.page.evaluate(function () { document.activeElement.blur(); });
  await c.page.keyboard.press("Enter"); await settle(c.page, 600);
  t.ok(/index\.html$/.test(c.page.url()), "with the Site window minimized, Enter on the empty desktop should open nothing: " + c.page.url());
  await c.go("index.html"); await settle(c.page, 900);
  await c.page.evaluate(function () { if (document.activeElement) document.activeElement.blur(); });
  await c.page.keyboard.press("ArrowDown"); await c.page.keyboard.press("Enter"); await settle(c.page, 700);
  t.ok(/design\.html/.test(c.page.url()), "with the Site window on show, Down then Enter should open the one after Projects, where the list starts: " + c.page.url());
  await c.close();
});

check("services: a service names the project that shows the same work, and the link opens it", async function (t) {
  var s = await open("computer"); await s.go("services.html#automation-tools-and-workflows"); await settle(s.page, 900);
  var f = await s.page.evaluate(function () {
    var all = [].map.call(document.querySelectorAll("#rows .proof"), function (p) { return p.innerText.trim() + " > " + p.querySelector("a").getAttribute("href"); });
    var mine = document.querySelector("#automation-tools-and-workflows .proof");
    return { all: all, shown: !!mine && mine.getClientRects().length > 0, wanted: SITE.services.filter(function (x) { return x.proof; }).length };
  });
  t.ok(f.wanted > 0 && f.all.length === f.wanted && f.all.every(function (x) { return /^Related work: .+ > (projects\.html#[a-z0-9-]+|[a-z0-9-]+\.html)$/.test(x); }), "each service with a proof should say Related work and link to the project: " + JSON.stringify(f));
  t.ok(f.shown, "the opened service should show its related work");
  var name = await s.page.evaluate(function () { return document.querySelector("#automation-tools-and-workflows .proof a").textContent; });
  await s.page.click("#automation-tools-and-workflows .proof a"); await settle(s.page, 900);
  t.ok((await s.page.locator(".case h1, #pname").innerText()) === name, "the link should open that project: " + name + ", at " + s.page.url());
  await s.close();
});

check("contact: on a phone the message bubble grows with the message, and a service is acknowledged on a computer", async function (t) {
  var s = await open("phone"); await s.go("contact.html"); await settle(s.page, 700);
  var h0 = await s.page.evaluate(function () { return document.querySelector("#message").offsetHeight; });
  await s.page.fill("#message", "We re-key orders from a Google Sheet into our invoicing tool every Friday. It takes about four hours. Could this be automated? We would like it running by March. There are about two hundred orders a week, and three of us share the work between us.");
  await settle(s.page, 300);
  var g = await s.page.evaluate(function () { var m = document.querySelector("#message"); return { h: m.offsetHeight, inner: m.clientHeight, need: m.scrollHeight, wide: document.documentElement.scrollWidth > innerWidth }; });
  t.ok(g.h > h0 && g.need <= g.inner + 1 && !g.wide, "a long message should make the bubble taller until all of it shows: " + JSON.stringify([h0, g]));
  await s.page.fill("#message", "Hi"); await settle(s.page, 300);
  t.ok((await s.page.evaluate(function () { return document.querySelector("#message").offsetHeight; })) === h0, "a short message should bring the bubble back to its first height");
  await s.close();
  var c = await open("computer"); await c.go("contact.html?about=" + encodeURIComponent("Automation tools and workflows")); await settle(c.page, 700);
  var f = await c.page.evaluate(function () { return { subject: document.querySelector("#subject").value, hint: document.querySelector("#message").placeholder }; });
  t.ok(f.subject === "Automation tools and workflows" && /what you have now/.test(f.hint), "arriving from a service on a computer should fill the subject and say what would help: " + JSON.stringify(f));
  await c.close();
});

check("projects: changing the address to another project shows it without a reload", async function (t) {
  var s = await open("computer"); await s.go("projects.html#one-million-households"); await settle(s.page, 800);
  await s.page.evaluate(function () { location.hash = "#usaid-morocco-compliance-recovery"; }); await settle(s.page, 600);
  t.ok((await s.page.locator("#pname").innerText()) === "USAID Morocco compliance recovery", "the project named in the address should be the one on show: " + await s.page.locator("#pname").innerText());
  await s.page.goBack(); await settle(s.page, 600);
  t.ok((await s.page.locator("#pname").innerText()) === "One million households", "Back should return to the project before it");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});

check("not found: with reduced motion, each link still sits on its ring once the page has settled", async function (t) {
  var s = await open("computer", { still: true }); await s.go("404.html"); await s.page.waitForTimeout(1500);
  var off = await s.page.evaluate(function () {
    var sky = document.querySelector(".orbit").getBoundingClientRect(), rings = document.querySelectorAll(".ring"), out = [];
    [].forEach.call(document.querySelectorAll(".planet"), function (a, k) {
      var d = a.querySelector("u").getBoundingClientRect(), r = rings[k].getBoundingClientRect();
      var x = (d.left + d.width / 2 - (r.left + r.width / 2)) / (r.width / 2), y = (d.top + d.height / 2 - (r.top + r.height / 2)) / (r.height / 2);
      var on = Math.sqrt(x * x + y * y);
      if (Math.abs(on - 1) > .03 || Math.abs(r.top + r.height / 2 - (sky.top + sky.height * .48)) > 2) out.push(a.textContent + " " + on.toFixed(3));
    });
    return out;
  });
  t.ok(!off.length, "these links are off their rings: " + off.join(", "));
  await s.close();
});

check("taskbar: at tablet and small laptop widths no button is cut off", async function (t) {
  var sizes = [[701, 1000], [744, 1133], [768, 1024], [820, 1180], [901, 700], [960, 600], [1024, 768]];
  await Promise.all(sizes.map(async function (size) {
    var s = await open(size[0] < 901 ? "tablet" : "computer"); await s.page.setViewportSize({ width: size[0], height: size[1] }); await s.go("index.html"); await s.page.waitForTimeout(1200);
    var cut = await s.page.evaluate(function () {
      var d = document.querySelector(".dock"), r = d.getBoundingClientRect();
      return [].filter.call(d.querySelectorAll("button"), function (b) { return b.getBoundingClientRect().right > r.right + 1; }).map(function (b) { return b.innerText.trim(); });
    });
    t.ok(!cut.length, "at " + size.join(" by ") + " these taskbar buttons are cut off: " + cut.join(", "));
    await s.close();
  }));
});

check("projects: one with no public link offers a way to ask about it, and that fills the subject", async function (t) {
  var s = await open("computer"); await s.go("projects.html#payment-automation-rollout"); await settle(s.page, 800);
  var go = s.page.locator("#pgo a.cta");
  t.ok(/^Read the case study/.test(await go.innerText()), "a project with a case study should offer that first: " + await go.innerText());
  await s.go("projects.html#case-transfer-smart-form"); await settle(s.page, 800);
  t.ok(/^Ask about this project/.test(await go.innerText()) && /Internal work/.test(await s.page.locator("#pgo .mute").innerText()), "a project with no link should offer Ask about this project above its note: " + await s.page.locator("#pgo").innerText());
  await go.click(); await settle(s.page, 900);
  t.ok(/contact\.html/.test(s.page.url()) && (await s.page.locator("#subject").inputValue()) === "Case transfer smart form", "it should open Contact with the project as the subject: " + s.page.url());
  await s.go("projects.html#spotiscry"); await settle(s.page, 800);
  t.ok(/^http/.test(await s.page.locator("#pgo a.cta").getAttribute("href")), "a project with a public link should still lead to it");
  await s.close();
});

check("design: the viewer steps to the next and the previous piece, by button and by arrow key, within the filter", async function (t) {
  var s = await open("computer"); await s.go("design.html"); await settle(s.page, 800);
  var titles = await s.page.evaluate(function () { return SITE.design.map(function (d) { return d.title; }); });
  await s.page.locator("#gal .tile").first().click(); await settle(s.page, 400);
  var st = async function () { return s.page.evaluate(function () { return { title: document.querySelector("#vtitle").textContent, count: document.querySelector("#vcount").textContent, prev: document.querySelector("#vprev").disabled, next: document.querySelector("#vnext").disabled }; }); };
  var a = await st();
  t.ok(a.title === titles[0] && a.count === "1 of " + titles.length && a.prev && !a.next, "the first piece should say 1 of " + titles.length + " with Previous off: " + JSON.stringify(a));
  await s.page.click("#vnext"); await settle(s.page, 200); var b = await st();
  t.ok(b.title === titles[1] && b.count === "2 of " + titles.length, "Next should show the second piece: " + JSON.stringify(b));
  await s.page.keyboard.press("ArrowRight"); await settle(s.page, 200); await s.page.keyboard.press("ArrowLeft"); await s.page.keyboard.press("ArrowLeft"); await settle(s.page, 200);
  t.ok((await st()).title === titles[0], "the arrow keys should step forward and back: " + JSON.stringify(await st()));
  await s.page.keyboard.press("Escape"); await settle(s.page, 300);
  /* The filter hides tiles; the viewer should count and step through only the ones left showing */
  await s.page.evaluate(function () { [].slice.call(document.querySelectorAll("#gal .tile"), -3).forEach(function (x) { x.hidden = true; }); });
  await s.page.locator("#gal .tile:not([hidden])").first().click(); await settle(s.page, 300);
  t.ok((await st()).count === "1 of " + (titles.length - 3), "with three pieces filtered out the viewer should count only the rest: " + JSON.stringify(await st()));
  var box = await s.page.evaluate(function () { var b = document.querySelector("#vnext").getBoundingClientRect(); return [b.width, b.height]; });
  t.ok(box[0] >= 24 && box[1] >= 24, "the step buttons should be at least 24 pixels: " + box);
  await s.close();
});

check("content security policy: a script slipped into a page, a request to somewhere else, and a script written into a tag are all refused", async function (t) {
  var s = await open("computer");
  /* The outside script is really there to be had, so only the policy can keep it out */
  await s.ctx.route("https://example.com/x.js", function (route) { return route.fulfill({ contentType: "text/javascript", body: "window.__outside = 1;" }); });
  await s.go("index.html"); await settle(s.page, 600);
  var r = await s.page.evaluate(async function () {
    window.__expectRefusals = true;
    var out = {}, wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
    var inl = document.createElement("script"); inl.textContent = "window.__ran = 1"; document.head.appendChild(inl); out.inline = window.__ran ? "ran" : "refused";
    out.outside = await new Promise(function (ok) { var x = document.createElement("script"); x.src = "https://example.com/x.js"; x.onload = function () { ok("loaded"); }; x.onerror = function () { ok("refused"); }; document.head.appendChild(x); });
    try { await fetch("https://example.com/collect", { method: "POST", body: "x" }); out.send = "sent"; } catch (e) { out.send = "refused"; }
    try { (0, eval)("1"); out.evaluated = "ran"; } catch (e) { out.evaluated = "refused"; }
    var d = document.createElement("div"); d.innerHTML = '<img src="assets/img/not-a-page.png" onerror="window.__handled = 1">'; document.body.appendChild(d); await wait(400); out.handler = window.__handled ? "ran" : "refused";
    out.stillScripted = document.documentElement.className;
    return out;
  });
  ["inline", "outside", "send", "evaluated", "handler"].forEach(function (k) { t.ok(r[k] === "refused", "the policy should refuse this and did not: " + k + " " + r[k]); });
  t.ok(/\bjs\b/.test(r.stillScripted), "a refused outside script should not put the page into its plain form: " + r.stillScripted);
  var meta = await s.page.evaluate(function () { var m = document.querySelector('meta[http-equiv="Content-Security-Policy"]'); return m ? m.content : ""; });
  t.ok(/script-src 'self' 'sha256-[A-Za-z0-9+/=]+'(;|$)/.test(meta) && !/script-src[^;]*unsafe/.test(meta), "scripts should be limited to this site's files and the one script in the head: " + meta);
  await s.close();
});

check("computer: minimizing, dragging, or tucking away one window never hides, covers, or squashes another", async function (t) {
  var sizes = [[1440, 790], [1366, 657], [1280, 800], [1024, 600]];
  await Promise.all(sizes.map(async function (size) {
    var s = await open("computer"), at = size.join(" by ") + ": ";
    await s.page.setViewportSize({ width: size[0], height: size[1] });
    var look = function () { return s.page.evaluate(function () {
      var on = [].filter.call(document.querySelectorAll(".desk .win"), function (w) { return w.getClientRects().length; });
      var P = document.querySelector('.desk .win[aria-label="Projects"]'), M = document.querySelector('.desk .win[aria-label="Message"]');
      var box = function (e) { return e.getBoundingClientRect(); }, lead = box(document.querySelector(".hero .lead")).bottom, bar = box(document.querySelector(".taskbar")).top;
      var hits = []; on.forEach(function (a, i) { on.slice(i + 1).forEach(function (b) { var x = box(a), y = box(b); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1) if (a === P || b === P || a === M || b === M) hits.push(a.getAttribute("aria-label") + " and " + b.getAttribute("aria-label")); }); });
      return { on: on.map(function (w) { return w.getAttribute("aria-label"); }), projects: P.getClientRects().length > 0, clear: !P.getClientRects().length || (box(P).top >= lead - 1 && box(P).bottom <= bar), where: [lead, box(P).top, box(P).bottom, bar].map(Math.round), hits: hits, message: box(M).height };
    }); };
    var fresh = async function () { await s.go("index.html"); await settle(s.page, 800); return look(); };
    var min = async function (name) { await s.page.click('.desk .win[aria-label="' + name + '"] .x'); await settle(s.page, 150); };
    var first = await fresh();
    for (var name of ["Portrait", "Services", "Terminal", "Message"]) {
      await fresh(); await min(name); var f = await look();
      t.ok(!first.projects || f.projects, at + "minimizing " + name + " should not take the Projects window away: " + f.on.join(", "));
      t.ok(f.clear && !f.hits.length, at + "with " + name + " minimized, Projects should sit between the line under the name and the taskbar, over nothing: " + JSON.stringify([f.where, f.hits]));
    }
    first = await fresh();
    await s.page.click("#showdesk"); await settle(s.page, 250); var none = await look();
    t.ok(!none.on.length, at + "Show desktop should put every window away, and left: " + none.on.join(", "));
    await s.page.click("#showdesk"); await settle(s.page, 250); var all = await look();
    t.ok(all.on.slice().sort().join() === first.on.slice().sort().join() && all.clear && !all.hits.length, at + "a second click should bring the same windows back where they fit: " + JSON.stringify([first.on, all.on, all.hits]));
    /* A small Message window the visitor has dragged keeps its size when the others move */
    await fresh(); var tb = await s.page.locator('.desk .win[aria-label="Message"] .tb').boundingBox();
    await s.page.mouse.move(tb.x + 20, tb.y + 8); await s.page.mouse.down(); await s.page.mouse.move(tb.x + 40, tb.y + 40, { steps: 4 }); await s.page.mouse.up();
    var before = (await look()).message; await min("Terminal"); var after = (await look()).message;
    t.ok(Math.abs(before - after) < 1, at + "a Message window that was dragged should keep its size when another is minimized: " + before + " then " + after);
    await s.close();
  }));
});

check("computer: with scripts off, the home page's windows keep clear of each other at every height", async function (t) {
  await Promise.all([[1366, 657], [1100, 620], [1440, 790], [1280, 800], [1920, 1080]].map(async function (size) {
    var s = await open("computer", { noScript: true }); await s.page.setViewportSize({ width: size[0], height: size[1] }); await s.go("index.html"); await settle(s.page, 700);
    var at = size.join(" by ") + ": ", lead = await s.page.locator(".hero .lead").boundingBox(), P = await s.page.locator('.desk .win[aria-label="Projects"]').boundingBox(), M = await s.page.locator('.desk .win[aria-label="Message"]').boundingBox();
    t.ok(P && P.y >= lead.y + lead.height && P.y + P.height <= size[1], at + "Projects should sit between the line under the name and the foot of the screen: " + JSON.stringify([lead, P]));
    t.ok(!M || M.y >= P.y + P.height, at + "Message should sit under Projects or not be there: " + JSON.stringify([P, M]));
    await s.close();
  }));
});

check("phone: the note about computers waits for the lock screen and the Menu, and still comes after a trip to another page", async function (t) {
  var note = ".phnote";
  await Promise.all([async function () {
    var s = await open("phone", { locked: true }); await s.go("index.html"); await settle(s.page, 500);
    await s.page.evaluate(function () { document.querySelector("#lkopen").click(); });
    await s.page.waitForFunction(function () { return !document.body.classList.contains("locked"); }, null, { timeout: 4000 });
    await s.page.locator(".lockbtn").tap(); await s.page.waitForTimeout(6800);
    t.ok(await s.page.locator(note).count() === 0, "a phone locked again within six seconds should not get the note behind its lock screen");
    await s.close();
  }, async function () {
    var s = await open("phone"); await s.ctx.addInitScript(function () { try { sessionStorage.removeItem("deskNote"); } catch (e) {} });
    await s.go("index.html"); await s.page.waitForTimeout(3000);
    await s.page.locator(".menubtn").tap(); await s.page.waitForTimeout(4500);
    t.ok(await s.page.locator(note).count() === 0, "the note should not cover the open Menu");
    await s.page.locator('.msheet a[href$="services.html"]').tap(); await settle(s.page, 900);
    await s.go("index.html"); await s.page.waitForSelector(note, { timeout: 8000 }).catch(function () {});
    t.ok(await s.page.locator(note).count() === 1, "a visitor who left before the note came should get it when they return to the home page");
    await s.close();
  }].map(function (f) { return f(); }));
});

check("design: the viewer's arrow keys keep working from either end", async function (t) {
  var s = await open("computer"); await s.go("design.html"); await settle(s.page, 700);
  var n = await s.page.locator("#gal .tile:not([hidden])").count();
  await s.page.locator("#gal .tile").nth(n - 2).click(); await settle(s.page, 250);
  await s.page.focus("#vnext"); await s.page.keyboard.press("ArrowRight"); await settle(s.page, 150);
  var end = await s.page.evaluate(function () { return [document.querySelector("#vcount").textContent, document.querySelector("#viewer").contains(document.activeElement)]; });
  await s.page.keyboard.press("ArrowLeft"); await settle(s.page, 150);
  var back = await s.page.locator("#vcount").innerText();
  t.ok(end[0] === n + " of " + n && end[1] && back === (n - 1) + " of " + n, "the right arrow should reach the last piece with the focus still in the viewer, and the left arrow should go back: " + JSON.stringify([end, back]));
  await s.close();
});

check("contact: a question about a project is acknowledged, on a phone and on a computer", async function (t) {
  var url = "contact.html?about=" + encodeURIComponent("Payment automation rollout");
  var a = await open("phone"); await a.go(url); await settle(a.page, 600);
  var bubs = await a.page.locator(".thread .bub").allInnerTexts();
  t.ok(bubs.length === 2 && /Payment automation rollout/.test(bubs[1]), "Kwame's second message should name the project: " + JSON.stringify(bubs));
  t.ok(await a.page.locator(".thread .tail").count() === 1, "only the last message should have a tail"); await a.close();
  var b = await open("computer"); await b.go(url); await settle(b.page, 600);
  var hint = await b.page.getAttribute("#message", "placeholder");
  t.ok(/know about it/.test(hint), "the message box should ask what they want to know: " + hint); await b.close();
});

check("computer: with a reader's own wide text spacing, no window covers the name", async function (t) {
  /* The spacing WCAG 2.2 says a page must bear (1.4.12), put on after the page is drawn, as a browser extension does */
  for (var z of [[1280, 800], [1440, 900], [1100, 720]]) {
    var s = await open("computer", { still: true }); await s.page.setViewportSize({ width: z[0], height: z[1] }); await s.go("index.html"); await settle(s.page, 500);
    await s.page.addStyleTag({ content: "* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important }" }); await settle(s.page, 300);
    var over = await s.page.evaluate(function () {
      var words = [].slice.call(document.querySelectorAll(".hero h1, .hero .lead")).map(function (e) { var r = document.createRange(); r.selectNodeContents(e); return [].slice.call(r.getClientRects()); }).reduce(function (a, b) { return a.concat(b); }, []);
      return [].slice.call(document.querySelectorAll(".desk .win")).filter(function (w) {
        var b = w.getBoundingClientRect(); if (!b.width || getComputedStyle(w).visibility === "hidden") return false;
        /* the last letters' own spacing (and the PMP after the name) may reach a few pixels under a window; a covered word may not */
        return words.some(function (q) { return Math.min(q.right, b.right) - Math.max(q.left, b.left) > 24 && Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top) > 10; });
      }).map(function (w) { return w.getAttribute("aria-label"); });
    });
    t.ok(!over.length, "at " + z.join(" by ") + " these windows cover the name or the line under it: " + over.join(", "));
    await s.close();
  }
});

check("motion: Pause motion stops the phrase and the orbit, lasts for the visit, and plays again", async function (t) {
  var phrase = function (s) { return s.page.evaluate(function () { return document.querySelector(".swap .on").textContent; }); };
  var spots = function (s) { return s.page.evaluate(function () { return [].map.call(document.querySelectorAll(".planet"), function (a) { return a.style.transform; }).join(); }); };
  /* The phone's turn runs beside the computer's, since each has to wait out the phrase */
  var phoneToo = (async function () {
    var p = await open("phone"); await p.go("index.html"); await settle(p.page, 500);
    await p.page.click(".menubtn"); await settle(p.page, 300); await p.page.click(".mmotion");
    var was = await phrase(p); await p.page.waitForTimeout(3600); t.ok(await phrase(p) === was && await p.page.locator(".mmotion").textContent() === "Play motion", "the phone's Menu should pause the phrase too"); await p.close();
  })();
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 500);
  var first = await phrase(s); await s.page.waitForTimeout(3600); t.ok(await phrase(s) !== first, "the phrase should change by itself");
  await s.page.click("#startbtn"); await s.page.click("#motion"); await settle(s.page, 450);
  var held = await phrase(s); await s.page.waitForTimeout(3600); t.ok(await phrase(s) === held, "after Pause motion the phrase should stay as it is");
  t.ok(await s.page.locator("#motion").textContent() === "Play motion", "the button should then offer to play");
  await s.go("404.html"); await settle(s.page, 500);
  var at = await spots(s); await settle(s.page, 500); t.ok(at && await spots(s) === at, "the orbit should stand still for the rest of the visit");
  await s.page.click("#motion"); await settle(s.page, 500); t.ok(await spots(s) !== at, "Play motion should set the orbit going");
  await s.page.click("#motion"); at = await spots(s); await settle(s.page, 400); t.ok(await spots(s) === at, "and Pause motion should stop it again");
  t.ok(!s.errors.length, s.errors.join("; ")); await s.close();
  await phoneToo;
  var r = await open("computer", { still: true }); await r.go("index.html"); await settle(r.page, 300); await r.page.click("#startbtn");
  t.ok(!(await r.page.locator("#motion").isVisible()), "with reduced motion set on the device there is nothing to pause, so no button"); await r.close();
});

check("phone: Projects opens out into the whole list, and choosing one closes it", async function (t) {
  var p = await open("phone"); await p.go("projects.html"); await settle(p.page, 300);
  var look = function () { return p.page.evaluate(function () { var q = function (x) { return document.querySelector(x); }, b = [].map.call(document.querySelectorAll("#plist button"), function (e) { return e.getBoundingClientRect(); });
    return { open: q("#pall").getAttribute("aria-expanded"), text: q("#pall").textContent, heads: [].filter.call(document.querySelectorAll("#plist h2"), function (h) { return h.offsetParent; }).length, rows: b.filter(function (r, i) { return !i || r.top > b[i - 1].top; }).length, short: b.filter(function (r) { return r.height < 44; }).length, fits: document.documentElement.scrollWidth <= innerWidth, seen: q("#plist .cur").getBoundingClientRect().left >= q("#pall").getBoundingClientRect().right, name: q("#pname").innerText, top: Math.round(q(".panes").getBoundingClientRect().top) }; }); };
  var a = await look(); t.ok(a.open === "false" && a.text === "All " + PROJECTS && a.rows === 1 && a.heads === 0 && a.seen, "the list should start as one row after a button that says how many there are: " + JSON.stringify(a));
  await p.page.locator("#pall").tap(); await settle(p.page, 150);
  var b = await look(); t.ok(b.open === "true" && b.rows === PROJECTS && b.heads === 3 && !b.short && b.fits, "opened, every project should have its own line under three headings: " + JSON.stringify(b));
  await shot(p.page, "projects phone whole list");
  await p.page.locator("#plist button", { hasText: "SpotiScry" }).tap(); await settle(p.page, 200);
  var c = await look(); t.ok(c.open === "false" && c.rows === 1 && c.name === "SpotiScry" && c.top > 0 && c.top < 200 && c.seen, "choosing one should close the list and show it from its top: " + JSON.stringify(c));
  t.ok(!p.errors.length, p.errors.join("; ")); await p.close();
  var s = await open("computer"); await s.go("projects.html"); t.ok(!(await s.page.locator("#pall").isVisible()), "on a computer the list is always whole, so there is no button"); await s.close();
});

check("case studies: reached from Projects, each says where it belongs, and every number reads on a phone", async function (t) {
  var s = await open("computer"); await s.go("projects.html#usaid-morocco-compliance-recovery");
  var studies = await s.page.evaluate(function () { return SITE.projects.filter(function (p) { return p.study; }).map(function (p) { return p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"); }); });
  t.ok(/^Read the case study/.test(await s.page.locator("#pgo .cta").innerText()), "a project with a case study should offer it first"); await s.page.locator("#pgo .cta").click(); await s.page.waitForURL(/usaid-morocco-compliance-recovery\.html$/); await settle(s.page, 400);
  var c = await s.page.evaluate(function () { return { h1: document.querySelector("h1").textContent, lit: [].map.call(document.querySelectorAll(".bar nav [aria-current]"), function (a) { return a.textContent + "=" + a.getAttribute("aria-current"); }).join(), heads: [].map.call(document.querySelectorAll("main h2"), function (h) { return h.textContent; }).join("|"), more: document.querySelectorAll('[aria-label="More case studies"] a').length, where: document.querySelector(".glance dd").textContent }; });
  t.ok(c.h1 === "USAID Morocco compliance recovery" && c.lit === "Projects=true" && c.heads === "The problem|What I did|The result" && c.more === studies.length && c.where === "GiveDirectly", "the page should have its parts, with Projects lit in the bar: " + JSON.stringify(c));
  await s.page.locator(".case .cta").click(); await s.page.waitForURL(/contact/); await settle(s.page, 400); t.ok(/USAID Morocco/.test(await s.page.inputValue("#subject")), "Ask about this project should fill the subject"); await s.close();
  /* Three numbers side by side everywhere but a phone, with no empty cell, on a tablet and on paper */
  var b = await open("tablet"); await b.go("payment-automation-rollout.html");
  for (var on of ["screen", "print"]) { await b.page.emulateMedia({ media: on }); var tops = await b.page.evaluate(function () { return [].map.call(document.querySelectorAll(".nums li"), function (li) { return Math.round(li.getBoundingClientRect().top); }); }); t.ok(tops.length === 3 && tops[0] === tops[2], "on " + on + " the three numbers should share a row: " + tops.join(", ")); }
  await b.close();
  var p = await open("small phone"), files = studies;
  for (var f of files) {
    await p.go(f + ".html");
    var n = await p.page.evaluate(function () { return { fits: document.documentElement.scrollWidth <= innerWidth, rows: [].map.call(document.querySelectorAll(".nums li"), function (li) { var b = li.querySelector("b").getBoundingClientRect(), w = li.querySelector("span").getBoundingClientRect(); return w.left >= b.right && li.getBoundingClientRect().width > innerWidth * .7; }), tab: (document.querySelector(".phdock [aria-current]") || {}).textContent }; });
    t.ok(n.fits && n.rows.length === 3 && n.rows.every(Boolean) && /Projects/.test(n.tab), f + " on a small phone should show each number on its own line beside its words: " + JSON.stringify(n));
  }
  await p.close();
});

check("keyboard: wherever Tab stops, the control is in view and marked with a line that stands out", async function (t) {
  /* Every stop, forward and then back, in the layouts where a bar, the dock, the taskbar, or another window can cover one */
  var runs = [["phone", 390, 844, "dark"], ["tablet", 820, 1180, "light"], ["computer", 960, 600, "light"], ["computer", 1280, 800, "dark"]];
  var pages = ["index.html", "services.html", "projects.html", "design.html", "about.html", "contact.html", "404.html", "this-website.html", "payment-automation-rollout.html"], jobs = [];
  runs.forEach(function (r) { pages.forEach(function (p) { jobs.push([r, p]); }); });
  var one = async function (r, name) {
    var s = await open(r[0], { scheme: r[3], still: true }); await s.page.setViewportSize({ width: r[1], height: r[2] }); await s.go(name); await settle(s.page, 700);
    var at = name + " at " + r[1] + " by " + r[2] + " (" + r[3] + "): ", hidden = {}, faint = {};
    for (var dir of ["Tab", "Shift+Tab"]) for (var i = 0; i < 70; i++) {
      await s.page.keyboard.press(dir);
      var look = function () { return s.page.evaluate(function () {
        var e = document.activeElement; if (!e || e === document.body) return null;
        var b = [].slice.call(e.getClientRects()).sort(function (p, q) { return q.width * q.height - p.width * p.height; })[0] || e.getBoundingClientRect(), seen = 0, n = 0; /* a link that wraps is judged on its longest line */
        for (var x = 1; x < 8; x++) for (var y = 1; y < 4; y++) { n++; var h = document.elementFromPoint(b.left + b.width * x / 8, b.top + b.height * y / 4); if (h && (e.contains(h) || h.contains(e) && h.closest("a, button, .mine, .f") )) seen++; }
        var lum = function (c) { var v = c.map(function (q) { q /= 255; return q <= .03928 ? q / 12.92 : Math.pow((q + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
        var rgb = function (c) { var m = (c.match(/[\d.]+/g) || []).map(Number); return m.length > 3 && m[3] === 0 ? null : m.slice(0, 3); };
        /* the line may be on the control or on its icon; it is read against the ground it is drawn on */
        var line = [e].concat([].slice.call(e.children)).map(function (q) { var c = getComputedStyle(q); return c.outlineStyle !== "none" && parseFloat(c.outlineWidth) >= 2 ? [q, c] : null; }).filter(Boolean)[0], ratio = 0;
        if (line) {
          var g = parseFloat(line[1].outlineOffset) < 0 ? line[0] : line[0].parentElement, ground = null;
          for (; g && !ground; g = g.parentElement) ground = rgb(getComputedStyle(g).backgroundColor);
          var A = lum(rgb(line[1].outlineColor)), B = lum(ground || [255, 255, 255]); ratio = (Math.max(A, B) + .05) / (Math.min(A, B) + .05);
        }
        return { who: (e.getAttribute("aria-label") || e.textContent || e.id || e.tagName).trim().replace(/\s+/g, " ").slice(0, 40), seen: seen / n, over: (function () { var h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return (h ? h.tagName.toLowerCase() + (h.className ? "." + h.className : "") : "nothing") + " at " + Math.round(b.left) + "," + Math.round(b.top) + ", page scrolled " + Math.round(scrollY); })(), ratio: ratio, own: e.id === "message" || e.id === "ti" || e.type === "range" };
      }); };
      /* The browser brings the control into view just after the key is pressed, later on a slow machine, so one that seems covered gets a second look */
      var f = await look(); if (f && f.seen < .5) { await settle(s.page, 250); f = await look(); }
      if (!f) break;
      if (f.seen < .5) hidden[f.who] = Math.round(f.seen * 100) + "%, " + f.over + " is there";
      if (f.ratio < 3 && !f.own) faint[f.who] = Math.round(f.ratio * 10) / 10;
    }
    t.ok(!Object.keys(hidden).length, at + "less than half of these shows while the keyboard is on them: " + Object.keys(hidden).map(function (k) { return k + " (" + hidden[k] + ")"; }).join("; "));
    t.ok(!Object.keys(faint).length, at + "these show no line, or one under 3 to 1, while the keyboard is on them: " + JSON.stringify(faint));
    await s.close();
  };
  var next = 0; await Promise.all([0, 1, 2, 3, 4, 5].map(async function () { while (next < jobs.length) { var j = jobs[next++]; await one(j[0], j[1]); } }));
});

check("keyboard: a field under the top bar is brought out", async function (t) {
  /* Safari leaves a field where it is when the keyboard reaches it, even under the bar. preventScroll makes every browser do the same. */
  var s = await open("phone"); await s.go("contact.html"); await settle(s.page, 400);
  await s.page.evaluate(function () { document.querySelector("#message").focus(); scrollTo(0, document.querySelector("#subject").getBoundingClientRect().top + scrollY - 4); }); await settle(s.page, 200);
  await s.page.evaluate(function () { document.querySelector("#subject").focus({ preventScroll: true }); }); await settle(s.page, 200);
  t.ok(await s.page.evaluate(function () { return document.querySelector("#subject").getBoundingClientRect().top >= document.querySelector(".bar").getBoundingClientRect().bottom; }), "the subject field should come out from under the top bar");
  await s.close();
});

check("keyboard: a notice moves aside for the control the keyboard is on", async function (t) {
  var s = await open("computer"); await s.page.setViewportSize({ width: 960, height: 600 }); await s.go("about.html"); await settle(s.page, 500);
  var covered = function () { return s.page.evaluate(function () { var e = document.activeElement, b = e.getBoundingClientRect(), h = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return [e.textContent.trim().slice(0, 30), !(e === h || e.contains(h))]; }); };
  /* A link placed where notices appear, reached with the keyboard: first with the notice already there, then with the notice arriving second */
  await s.page.evaluate(function () { var a = document.createElement("a"); a.id = "under"; a.href = "#"; a.textContent = "Under the notice"; a.style.cssText = "position:fixed;top:62px;right:60px;z-index:5"; document.querySelector(".foot").after(a); window.PAGE_KIT.toast("A notice long enough to reach over the link."); });
  await settle(s.page, 300); await s.page.locator(".foot a").last().focus(); await s.page.keyboard.press("Tab"); await settle(s.page, 300);
  var a = await covered(); t.ok(a[0] === "Under the notice" && !a[1], "a notice already showing should move off the control: " + a.join(", "));
  await s.page.evaluate(function () { window.PAGE_KIT.toast("And a second notice, which arrives while the keyboard is there."); }); await settle(s.page, 300);
  var b = await covered(); t.ok(b[0] === "Under the notice" && !b[1], "a notice that arrives later should not cover it: " + b.join(", "));
  await s.close();
});

check("phone: with the Menu or the Control Center open, the keyboard stays in it, and the lock screen hands it on", async function (t) {
  var s = await open("phone"); await s.go("index.html"); await settle(s.page, 600);
  var stray = async function (box) {
    var out = {};
    for (var i = 0; i < 24; i++) { await s.page.keyboard.press("Tab"); var w = await s.page.evaluate(function (q) { var e = document.activeElement; return !e || e === document.body || e.closest(q) ? "" : (e.textContent || e.className).trim().slice(0, 30); }, box); if (w) out[w] = 1; }
    return Object.keys(out);
  };
  await s.page.evaluate(function () { document.querySelector(".menubtn").click(); }); await settle(s.page, 300);
  var a = await stray(".msheet, .bar"); t.ok(!a.length, "with the Menu open, Tab reached the page behind it: " + a.join("; "));
  await s.page.keyboard.press("Escape"); await settle(s.page, 200);
  t.ok(!(await s.page.evaluate(function () { return document.querySelector("main").inert || document.querySelectorAll("[data-behind]").length; })), "closing the Menu should give the page back");
  var bar = await s.page.locator(".bar").boundingBox();
  await s.page.mouse.move(300, bar.y + 10); await s.page.mouse.down(); await s.page.mouse.move(300, bar.y + 90, { steps: 20 }); await s.page.mouse.up(); await settle(s.page, 400);
  t.ok(await s.page.locator("#cc.on").count() === 1, "pulling down on the right of the bar should open the Control Center");
  var b = await stray("#cc"); t.ok(!b.length, "with the Control Center open, Tab reached the page behind it: " + b.join("; "));
  await s.page.keyboard.press("Escape"); await settle(s.page, 200);
  /* Locked from the Menu: the Menu is gone, Escape opens nothing, and unlocking leaves a page that works */
  await s.page.evaluate(function () { document.querySelector(".menubtn").click(); }); await settle(s.page, 200);
  await s.page.evaluate(function () { document.querySelector(".lockbtn").click(); }); await settle(s.page, 200); await s.page.keyboard.press("Escape"); await settle(s.page, 200);
  var lo = await stray(".lockscr"); t.ok(!lo.length && await s.page.locator(".msheet.on").count() === 0, "locked from the Menu, Tab reached the page behind the lock screen: " + lo.join("; "));
  await s.page.evaluate(function () { document.querySelector("#lkopen").click(); }); await settle(s.page, 500);
  t.ok(await s.page.evaluate(function () { return !document.querySelector("main").inert && document.querySelector(".msheet").inert && !document.querySelectorAll("[data-behind]").length; }), "unlocking should give the page back and leave the Menu closed");
  await s.close();
  var l = await open("phone", { locked: true }); await l.go("index.html"); await settle(l.page, 500);
  await l.page.focus("#lkopen"); await l.page.keyboard.press("Enter"); await settle(l.page, 500);
  t.ok(await l.page.evaluate(function () { return document.activeElement.tagName; }) === "H1", "unlocking by keyboard should put the keyboard at the top of the page"); await l.close();
});

check("computer: the Start menu stays over the windows, Play motion replays nothing, and Show desktop says what is so", async function (t) {
  var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
  for (var i = 0; i < 130; i++) await s.page.keyboard.press("Tab");
  for (i = 0; i < 30; i++) await s.page.locator('.desk .win[aria-label="Terminal"] .tb').first().click({ position: { x: 90, y: 8 } });
  await s.page.click("#startbtn", { timeout: 4000 });
  var under = await s.page.evaluate(function () { return [].filter.call(document.querySelectorAll(".startmenu a, .startmenu button"), function (e) { var r = e.getBoundingClientRect(), on = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !on || !e.contains(on); }).map(function (e) { return e.textContent; }); });
  t.ok(!under.length, "after a lot of use, windows cover these in the Start menu: " + under.join(", "));
  /* Pause, then play: what has already arrived stays put. Only what keeps moving starts again. */
  await s.page.evaluate(function () { document.querySelector("#motion").click(); }); await settle(s.page, 200);
  var gone = await s.page.evaluate(async function () {
    document.querySelector("#motion").click(); await new Promise(requestAnimationFrame);
    return [].filter.call(document.querySelectorAll(".desk .win:not(.min)"), function (w) { return w.offsetParent && +getComputedStyle(w).opacity < 1; }).length + document.getAnimations().filter(function (a) { return a.playState === "running" && a.effect.getComputedTiming().iterations !== Infinity; }).length;
  });
  t.ok(gone === 0, "Play motion played " + gone + " entrances again");
  var down = s.page.locator("#showdesk"); await down.click(); t.ok(await down.getAttribute("aria-pressed") === "true", "Show desktop should be pressed once the windows are away");
  for (i = 0; i < 20 && await s.page.locator("#dock button").count(); i++) await s.page.locator("#dock button").first().click();
  t.ok(await down.getAttribute("aria-pressed") === "false", "with every window brought back by hand, Show desktop should not be pressed");
  await down.click(); t.ok(await s.page.locator("#dock button").count() > 3, "and its next press should put them away again"); await s.close();
  /* A phone held sideways, as narrow as they come: every line of the Start menu can be reached */
  var w = await open("sideways"); for (var size of [[844, 390], [740, 340]]) {
    await w.page.setViewportSize({ width: size[0], height: size[1] }); await w.go("index.html"); await settle(w.page, 300); await w.page.click("#startbtn");
    var lost = await w.page.evaluate(function () { return [].filter.call(document.querySelectorAll(".startmenu a, .startmenu button"), function (e) { e.scrollIntoView({ block: "nearest" }); var r = e.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight; }).map(function (e) { return e.textContent; }); });
    t.ok(!lost.length, "at " + size.join("x") + " these lines of the Start menu are off the screen: " + lost.join(", "));
  }
  await w.close();
});

check("motion: paused, a page opens with nothing moving, and a chosen orbit link still comes to the front", async function (t) {
  var s = await open("computer");
  await s.ctx.addInitScript(function () {
    try { sessionStorage.setItem("still", "1"); } catch (e) {}
    window.__moved = 0;
    addEventListener("pagereveal", function (e) { if (e.viewTransition) { window.__crossed = true; e.viewTransition.ready.then(function () { window.__moved = document.getAnimations().filter(function (a) { return a.effect && /view-transition/.test(a.effect.pseudoElement || ""); }).length; }); } });
  });
  await s.go("index.html"); await s.page.evaluate(function () { location.href = "services.html"; }); await s.page.waitForURL(/services/); await settle(s.page, 400);
  var m = await s.page.evaluate(function () { return { moved: window.__moved, crossed: !!window.__crossed }; });
  t.ok(m.moved === 0 && (m.crossed || ENGINE !== "chromium"), "with motion paused, going to another page should not animate: " + JSON.stringify(m));
  await s.ctx.route("**/assets/js/*", async function (route) { await new Promise(function (ok) { setTimeout(ok, 700); }); await route.continue(); });
  await s.page.goto(BASE + "/index.html", { waitUntil: "commit" }); await s.page.waitForSelector(".desk .win");
  t.ok(await s.page.evaluate(function () { return document.documentElement.classList.contains("still"); }), "the page should be still before its scripts arrive"); await s.ctx.unroute("**/assets/js/*");
  await s.go("404.html"); await s.page.focus('.planet[href="/contact.html"]'); await settle(s.page, 150);
  t.ok(await s.page.evaluate(function () { return document.activeElement.style.zIndex; }) === "40", "with motion paused, a link the keyboard is on should come in front of the others"); await s.close();
});

check("phone: nothing jumps when the scripts arrive late", async function (t) {
  var pages = ["index.html", "services.html", "projects.html", "design.html", "about.html", "contact.html", "thanks.html"];
  await Promise.all(pages.map(async function (name) {
    var s = await open("phone");
    /* The page is drawn first and its scripts come half a second later, as on a slow connection */
    await s.ctx.route("**/assets/js/*", async function (route) { await new Promise(function (ok) { setTimeout(ok, 500); }); await route.continue(); });
    await s.page.addInitScript(function () {
      window.__moved = [];
      new PerformanceObserver(function (l) { l.getEntries().forEach(function (e) {
        window.__moved.push([e.value, (e.sources || []).map(function (x) { var n = x.node; return (n && n.tagName ? n.tagName.toLowerCase() + (n.id ? "#" + n.id : n.className ? "." + String(n.className).split(" ")[0] : "") : "text") + " " + Math.round(x.previousRect.y) + " to " + Math.round(x.currentRect.y); }).slice(0, 3).join(", ")]);
      }); }).observe({ type: "layout-shift", buffered: true });
    });
    await s.go(name); await s.page.waitForTimeout(1200);
    var moved = await s.page.evaluate(function () { return window.__moved; }), sum = moved.reduce(function (a, m) { return a + m[0]; }, 0);
    t.ok(sum < .05, name + " moves as its scripts arrive (layout shift " + sum.toFixed(3) + ", and it should stay under 0.05): " + moved.filter(function (m) { return m[0] > .01; }).map(function (m) { return m[1]; }).join("; "));
    await s.close();
  }));
});

check("phone: lock screen", async function (t) {
  var s = await open("phone", { locked: true }); await s.go("index.html");
  var locked = function () { return s.page.evaluate(function () { return document.body.classList.contains("locked"); }); };
  t.ok(await locked(), "a first visit on a phone should start on the lock screen");
  t.ok(await s.page.evaluate(function () { return document.querySelector(".bar").inert && document.querySelector(".desk").inert; }), "the page behind the lock screen should not take the keyboard");
  await s.page.locator(".lockscr .nt").nth(1).tap(); await settle(s.page, 300);
  t.ok(await s.page.locator(".lockscr .nt.open").count() === 1, "a notification did not open");
  await shot(s.page, "phone lock screen");
  /* swipe a notification sideways to clear it; a short nudge leaves it alone */
  var notes = function () { return s.page.locator(".lockscr .nt:not([hidden])").count(); }, had = await notes();
  var swipe = async function (far) {
    var r = await s.page.locator(".lockscr .nt:not([hidden])").first().boundingBox(), x = r.x + r.width / 2, y = r.y + 16;
    await s.page.mouse.move(x, y); await s.page.mouse.down(); await s.page.mouse.move(x - far, y + 3, { steps: 8 }); await s.page.mouse.up(); await settle(s.page, 450);
  };
  await swipe(36);
  t.ok(await notes() === had && await locked() && /index\.html$/.test(s.page.url()), "a short nudge should leave the notification where it was");
  await swipe(170);
  t.ok(await notes() === had - 1 && await locked() && /index\.html$/.test(s.page.url()), "a long swipe should clear one notification and nothing else");
  await s.page.evaluate(function () { document.querySelector("#lkopen").click(); }); await s.page.waitForTimeout(1300);
  t.ok(!(await locked()), "the lock screen did not unlock");
  await s.page.locator(".lockbtn").tap(); await settle(s.page, 500);
  t.ok(await locked(), "the lock button did not lock the phone again");
  t.ok(await notes() === had, "locking again should bring the cleared notification back");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("phone: every app opens as a sheet and Back closes it", async function (t) {
  var s = await open("phone"); await s.go("index.html");
  var names = [["Terminal", "Terminal"], ["Card", "Business card"], ["Swatches", "Swatches"], ["Save file", "Save file"]];
  for (var i = 0; i < names.length; i++) {
    await toy(s.page, names[i][0]);
    t.ok(await s.page.locator('.win.sheet[aria-label="' + names[i][1] + '"]').count() === 1, names[i][0] + " did not open");
    await s.page.evaluate(function () { history.back(); }); await settle(s.page, 500);
    t.ok(await s.page.locator(".win.sheet").count() === 0, names[i][0] + " did not close on Back");
  }
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("phone: terminal questions and its own keyboard", async function (t) {
  var s = await open("phone"); await s.go("index.html");
  await toy(s.page, "Terminal");
  var last = function () { return s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.textContent; }); };
  t.ok(await css(s.page, "#asks", "display") === "flex", "the question buttons are missing on the phone");
  t.ok(/mono/i.test(await css(s.page, "#asks button", "fontFamily")), "the question buttons should be set in the terminal's typeface");
  await s.page.locator("#asks button").first().tap(); await settle(s.page, 300);
  t.ok(/program manager/i.test(await last()), "tapping a question did not answer it");
  var tall = function () { return s.page.evaluate(function () { return document.querySelector(".termwin").offsetHeight; }); };
  t.ok(await css(s.page, ".osk", "display") !== "none", "the terminal's own keyboard should already be open when the terminal opens");
  t.ok(await s.page.evaluate(function () { return document.activeElement.id !== "ti"; }), "opening the terminal should not focus the input, which would raise the phone's keyboard");
  var before = await tall();
  await s.page.tap("#tout"); await settle(s.page, 300);
  t.ok(await tall() === before, "tapping the terminal should not change its height: " + before + " then " + await tall());
  await s.page.tap('.osk button[data-k="hide"]'); await s.page.waitForTimeout(600); /* real time: for 450 ms a tap is taken as part of the one that hid it */
  t.ok(await css(s.page, ".osk", "display") === "none", "the hide key should still put the keyboard away");
  await s.page.tap("#tout"); await settle(s.page, 300);
  t.ok(await css(s.page, ".osk", "display") !== "none", "tapping the terminal should bring the keyboard back");
  var keys = ["l", "s", "return"];
  for (var i = 0; i < keys.length; i++) await s.page.tap('.osk button[data-k="' + keys[i] + '"]');
  await settle(s.page, 300);
  t.ok(/services\.html/.test(await last()), "typing ls on the terminal's keyboard did not list the pages");
  var line = function () { return s.page.evaluate(function () { return document.querySelector("#ti").value; }); };
  await s.page.tap('.osk button[data-k="up"]');
  t.ok(await line() === "ls", "the keyboard's up key should bring back the last command, got: " + await line());
  await s.page.tap('.osk button[data-k="del"]'); await s.page.tap('.osk button[data-k="del"]');
  var word = ["h", "i", "s", "tab"];
  for (i = 0; i < word.length; i++) await s.page.tap('.osk button[data-k="' + word[i] + '"]');
  t.ok(await line() === "history", "the keyboard's tab key should finish the word, got: " + await line());
  t.ok(/history/.test(await s.page.locator(".tline, #tline").first().textContent()), "the line on screen should show the finished word");
  var rowKeys = await s.page.evaluate(function () { return [].map.call(document.querySelectorAll(".osk .r3 button"), function (b) { var r = b.getBoundingClientRect(); return Math.round(r.width); }); });
  t.ok(Math.min.apply(null, rowKeys) >= 30, "every key in the bottom row should be wide enough to tap: " + rowKeys);
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("phone: menu", async function (t) {
  var s = await open("phone"); await s.go("about.html");
  await s.page.locator(".menubtn").tap(); await settle(s.page, 400);
  t.ok(await s.page.locator("#msheet.on nav a").count() === 6, "the menu should list six pages");
  t.ok(await s.page.locator('#msheet nav a[aria-current="page"]').textContent().then(function (x) { return /About/.test(x); }), "the menu should mark the page you are on");
  await s.page.keyboard.press("Escape"); await settle(s.page, 300);
  t.ok(await s.page.locator("#msheet.on").count() === 0, "Escape did not close the menu");
  await s.close();
});
check("phone: rounded on the home screen, square once something is opened", async function (t) {
  var s = await open("phone"); await s.go("index.html");
  var round = function (v) { return parseFloat(v) > 0; };
  t.ok(round(await css(s.page, ".wdg", "borderTopLeftRadius")), "home screen widgets should be rounded");
  t.ok(round(await css(s.page, ".phdock", "borderTopLeftRadius")), "the home screen dock should be rounded");
  await toy(s.page, "Swatches");
  t.ok(!round(await css(s.page, ".win.sheet", "borderTopLeftRadius")), "an opened app should be a square window");
  await s.go("services.html");
  t.ok(!round(await css(s.page, ".page .win", "borderTopLeftRadius")), "windows on an opened page should be square");
  t.ok(!round(await css(s.page, ".phdock.tabs", "borderTopLeftRadius")), "the tab bar on an opened page should be square");
  t.ok(await css(s.page, ".page .win > .tb", "display") !== "none", "windows on an opened page should keep their title bar");
  t.ok(/Services/.test(await s.page.locator('.phdock.tabs a[aria-current="page"]').textContent()), "the tab bar should mark the page you are on");
  await s.go("contact.html");
  /* The one exception, which Kwame asked for: the message thread is shaped like a phone's Messages app */
  t.ok(!round(await css(s.page, ".page .win.compose", "borderTopLeftRadius")) && !round(await css(s.page, "#send", "borderTopLeftRadius")), "the contact page's window and Send button should be square");
  t.ok(round(await css(s.page, ".thread .bub", "borderTopLeftRadius")) && round(await css(s.page, "#message", "borderTopLeftRadius")), "both message bubbles should be rounded");
  var weights = await s.page.evaluate(function () { return [].map.call(document.querySelectorAll(".skin rect, .skin .ts"), function (x) { return getComputedStyle(x).strokeWidth + " " + getComputedStyle(x).stroke; }).filter(function (v, i, a) { return a.indexOf(v) === i; }); });
  t.ok(weights.length === 1 && /^1\.5px/.test(weights[0]), "every bubble's outline and tail should be drawn in one line weight and color: " + weights);
  t.ok(await css(s.page, "#message", "borderTopWidth") === "0px" && await css(s.page, ".thread .bub", "borderTopWidth") === "0px", "the bubbles should have no outline of their own under the drawn one");
  var tails = await s.page.evaluate(function () {
    var b = document.querySelector(".thread .bub:last-child"), m = document.querySelector(".mine"), br = b.getBoundingClientRect(), mr = m.getBoundingClientRect();
    var tb = b.querySelector(".skin svg path"), tm = m.querySelector(".skin svg path"), tbr = tb ? tb.getBoundingClientRect() : null, tmr = tm ? tm.getBoundingClientRect() : null;
    return { at: tbr && [tbr.left - br.left, tbr.bottom - br.bottom, tmr.right - mr.right, tmr.bottom - mr.bottom].map(Math.round), theirs: !!tbr && tbr.left < br.left && Math.abs(tbr.bottom - br.bottom) < 1, mine: !!tmr && tmr.right > mr.right && Math.abs(tmr.bottom - mr.bottom) < 1, theirsLeft: br.left < innerWidth / 3, mineRight: mr.right > innerWidth * 2 / 3,
      gapLeft: br.left, gapRight: innerWidth - mr.right, wide: document.documentElement.scrollWidth, screen: innerWidth, bubbles: document.querySelectorAll(".thread .bub").length, tailed: document.querySelectorAll(".thread .bub .skin svg").length };
  });
  t.ok(tails.theirs && tails.theirsLeft, "Kwame's bubble should sit on the left with its tail on the left: " + JSON.stringify(tails));
  t.ok(tails.mine && tails.mineRight, "the visitor's bubble should sit on the right with its tail on the right");
  t.ok(tails.tailed === 1 && tails.wide <= tails.screen, "only the last bubble on a side should have a tail, and the page should not scroll sideways");
  await s.go("contact.html?about=Spreadsheet%20cleanup");
  var two = await s.page.evaluate(function () { var all = document.querySelectorAll(".thread .bub"); return [all.length, document.querySelectorAll(".thread .bub .skin svg").length, all[0].querySelector(".skin svg") ? "first" : "none"]; });
  t.ok(two[0] === 2 && two[1] === 1 && two[2] === "none", "with two bubbles from Kwame, only the second should have a tail: " + two);
  await s.close();
});
check("phone: App Library", async function (t) {
  var s = await open("phone"); await s.go("index.html");
  var sheets = function () { return s.page.locator(".desk .win.sheet").count(); }, count = function () { return s.page.textContent("#libn"); };
  await s.page.locator("#allapps").tap(); await settle(s.page, 500);
  t.ok(await s.page.locator('.win[aria-label="App Library"].sheet').count() === 1, "All apps did not open the App Library");
  await shot(s.page, "phone app library");
  t.ok(/0 of \d+ hidden found/.test(await count()), "a new visitor should have found no hidden commands, got: " + await count());
  t.ok(await s.page.locator("#lib a").count() === 5 && await s.page.locator("#lib button[data-app]").count() === await s.page.locator(".phome > .ic").count(), "the library should list the five pages and every extra on the home screen");
  await s.page.locator("#lib button", { hasText: "Maps" }).tap(); await settle(s.page, 500);
  t.ok(await s.page.locator('.win[aria-label="Maps"].sheet .pin').isVisible() && /Remote-friendly\. Kwame is open to remote work/.test(await s.page.textContent(".maps .cap")) && /\d:\d\d [AP]M there now/.test(await s.page.textContent("#maptime")), "Maps should show the pin, the Los Angeles time, and what the site says about remote work");
  t.ok(await css(s.page, '.win[aria-label="Maps"]', "borderTopLeftRadius") === "0px", "Maps is an opened app, so it should be square");
  await shot(s.page, "phone maps");
  await s.page.goBack(); await settle(s.page, 500);
  t.ok(await sheets() === 1, "Back from Maps should return to the library");
  await s.page.locator("#lib button[data-app]").first().tap(); await settle(s.page, 500);
  t.ok(await sheets() === 2 && await s.page.locator(".termwin.sheet").count() === 1, "picking Terminal in the library should open it on top");
  t.ok(/TROGDOR/.test(await say(s.page, "trogdor")), "trogdor did not run");
  await s.page.goBack(); await settle(s.page, 500); await s.page.goBack(); await settle(s.page, 500);
  t.ok(await sheets() === 0, "Back twice should return to the home screen");
  await s.page.locator("#allapps").tap(); await settle(s.page, 500);
  t.ok(/1 of \d+ hidden found/.test(await count()) && await s.page.locator('#lib button[data-run="trogdor"]').count() === 1, "a hidden command that was typed should show as found, got: " + await count());
  await s.page.locator('#lib button[data-run="trogdor"]').tap(); await settle(s.page, 500);
  t.ok(await s.page.locator(".termwin.sheet").count() === 1 && /TROGDOR/.test(await s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.textContent; })), "tapping a found command should run it in the terminal");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
  for (var size of ["computer", "tablet"]) {
    var b = await open(size); await b.go("index.html");
    t.ok(await css(b.page, '.win[aria-label="App Library"]', "display") === "none" && !(await b.page.locator("#allapps").isVisible()), size + ": the App Library is for phones only");
    await b.close();
  }
});
/* Needs Chrome's engine: the swipe is sent as real touch input, which Playwright can only do there */
check("phone: Control Center", async function (t) {
  if (ENGINE !== "chromium") return "needs Chrome's engine to send a real swipe";
  var s = await open("phone"); await s.go("index.html");
  var cdp = await s.ctx.newCDPSession(s.page);
  var pull = async function (x, from, to) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x, y: from }] });
    for (var i = 1; i <= 6; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x, y: from + (to - from) * i / 6 }] }); await settle(s.page, 16); }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await settle(s.page, 450);
  };
  var isOpen = function () { return s.page.evaluate(function () { return document.querySelector("#cc").classList.contains("on"); }); };
  await pull(100, 20, 140);
  t.ok(!(await isOpen()), "a pull on the left half of the bar should not open it");
  await pull(340, 20, 140);
  t.ok(await isOpen(), "pulling down from the top right corner did not open it");
  await s.page.locator("#ccdark").tap(); await settle(s.page, 300);
  t.ok(await s.page.evaluate(function () { return document.documentElement.dataset.theme; }) === "dark", "the Dark tile did not switch to dark mode");
  await s.page.locator("#ccsnow").tap(); await settle(s.page, 300);
  t.ok(await s.page.locator("body.snowing").count() === 1, "the Snow tile did not start the snow");
  await s.page.locator(".ccsw button").nth(2).tap(); await settle(s.page, 200);
  t.ok(await s.page.evaluate(function () { return getComputedStyle(document.documentElement).getPropertyValue("--sel").trim(); }) === "#a9c8ee", "an accent color did not apply");
  await s.page.keyboard.press("Escape"); await settle(s.page, 300);
  t.ok(!(await isOpen()), "Escape did not close it");
  await pull(300, 20, 140); await pull(300, 200, 110);
  t.ok(!(await isOpen()), "pushing it back up did not close it");
  await s.page.locator(".menubtn").tap(); await settle(s.page, 400);
  t.ok(await s.page.locator("#msheet.on").count() === 1, "the Menu button should still open the menu on a tap");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});

/* ---------- Contact form ---------- */
["computer", "phone"].forEach(function (size) {
  check("contact form: " + size, async function (t) {
    var s = await open(size); await s.go("contact.html");
    var status = function () { return s.page.locator("#fstatus").innerText(); };
    await s.page.locator("#send").click();
    t.ok((await status()).length > 5 && s.form.posts === 0, "an empty form should be stopped with a message");
    await s.page.fill("#name", "Test Person"); await s.page.fill("#email", "nope"); await s.page.fill("#message", "Hello there"); await s.page.locator("#send").click();
    t.ok(/email/i.test(await status()) && s.form.posts === 0, "a bad email address should be stopped with a message");
    await s.page.fill("#email", "someone@example.com");
    s.form.answer = "error"; await s.page.locator("#send").click(); await settle(s.page, 500);
    t.ok(/did not send/i.test(await status()), "a failed send should say so");
    t.ok(await s.page.inputValue("#message") === "Hello there", "a failed send should keep the message");
    await s.ctx.setOffline(true); await s.page.locator("#send").click(); await settle(s.page, 500);
    t.ok(/offline/i.test(await status()), "sending with no signal should say so");
    await s.ctx.setOffline(false);
    s.form.answer = "ok"; await s.page.locator("#send").click();
    await s.page.waitForURL("**/thanks.html", { timeout: 5000 }).catch(function () {});
    t.ok(/thanks\.html$/.test(s.page.url()), "a sent message should lead to the thank you page");
    await s.close();
  });
});

/* ---------- Snow ---------- */
check("snow: only December 22 through 29, or on request", async function (t) {
  var days = [["2026-12-21T12:00:00-08:00", false], ["2026-12-22T00:30:00-08:00", true], ["2026-12-29T23:30:00-08:00", true], ["2026-12-30T00:30:00-08:00", false]];
  for (var i = 0; i < days.length; i++) {
    var d = await open("computer", { date: days[i][0] }); await d.go("index.html");
    t.ok((await d.page.locator("body.snowing").count() === 1) === days[i][1], "on " + days[i][0].slice(0, 10) + " the snow should be " + (days[i][1] ? "on" : "off"));
    await d.close();
  }
  var s = await open("computer"); await s.go("index.html");
  await say(s.page, "snow");
  var m = await s.page.evaluate(function () { return { flakes: document.querySelectorAll(".flakes i").length, mounds: document.querySelectorAll(".drift").length, over: document.elementFromPoint(640, 400).closest(".flakes") }; });
  t.ok(m.flakes >= 100 && m.mounds >= 5, "the snow command should bring flakes and mounds (" + m.flakes + " flakes, " + m.mounds + " mounds)");
  t.ok(!m.over, "flakes should never take a click");
  await shot(s.page, "computer snow");
  await say(s.page, "snow off");
  t.ok(await s.page.locator(".flakes, .drift").count() === 0, "snow off should clear all of it");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
  var still = await open("computer", { date: "2026-12-24T12:00:00-08:00", still: true }); await still.go("index.html");
  t.ok(await still.page.locator(".flakes.still").count() === 1, "with reduced motion the flakes should hang still");
  await still.close();
});

/* ---------- Tablet ---------- */
check("confetti: December 31 and January 1, or on request", async function (t) {
  var days = [["2026-12-30T23:30:00-08:00", false], ["2026-12-31T00:30:00-08:00", true], ["2027-01-01T23:30:00-08:00", true], ["2027-01-02T00:30:00-08:00", false]];
  for (var i = 0; i < days.length; i++) {
    var d = await open("computer", { date: days[i][0] }); await d.go("index.html"); await d.ctx.clock.runFor(900); await settle(d.page, 200);
    t.ok((await d.page.locator(".confetti i").count() > 100) === days[i][1], "on " + days[i][0].slice(0, 10) + " the confetti should be " + (days[i][1] ? "thrown" : "left alone"));
    if (i === 1) {
      await shot(d.page, "computer confetti");
      t.ok(await d.page.evaluate(function () { return !document.elementFromPoint(640, 300).closest(".confetti"); }), "confetti should never take a click");
      await d.go("index.html"); await d.ctx.clock.runFor(900);
      t.ok(await d.page.locator(".confetti").count() === 0, "confetti should be thrown once per visit, not on every load");
    }
    await d.close();
  }
  var s = await open("phone"); await s.go("index.html");
  await toy(s.page, "Terminal");
  t.ok(/No occasion needed/.test(await say(s.page, "confetti")) && await s.page.locator(".confetti i").count() > 60, "the confetti command should throw confetti on any day");
  await s.ctx.clock.runFor(9000); await settle(s.page, 200);
  t.ok(await s.page.locator(".confetti").count() === 0, "the confetti should clear itself away");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
  var still = await open("computer", { date: days[1][0], still: true }); await still.go("index.html"); await still.ctx.clock.runFor(900);
  t.ok(await still.page.locator(".confetti").count() === 0 && /picture the confetti/.test(await say(still.page, "confetti")), "reduced motion: no confetti, and the terminal says why");
  await still.close();
});
check("layout: every page starts at the same edge, and a tablet's home page is two across", async function (t) {
  var s = await open("computer"), first = null;
  for (var name of ["services.html", "projects.html", "design.html", "about.html", "contact.html", "payment-automation-rollout.html"]) {
    await s.go(name);
    var now = await s.page.evaluate(function () {
      var win = document.querySelector("main .win").getBoundingClientRect();
      return { left: Math.round(win.left), bar: document.querySelector(".bar").offsetHeight, link: Math.round(document.querySelector(".bar .me").getBoundingClientRect().top), size: getComputedStyle(document.querySelector("h1")).fontSize };
    });
    if (!first) first = now;
    t.ok(now.left === first.left && now.bar === first.bar && now.link === first.link, name + " should have its window and menu where Services has them: " + JSON.stringify([now, first]));
    if (name !== "projects.html") t.ok(now.size === first.size, name + " should have its heading at the size Services has: " + now.size + " and " + first.size);
  }
  /* The last small window stays beside a long page */
  await s.go("about.html"); await s.page.evaluate(function () { scrollTo(0, 1200); }); await settle(s.page, 200);
  t.ok(await s.page.evaluate(function () { var r = document.querySelector(".sidecol .win:last-child").getBoundingClientRect(); return r.top > 40 && r.bottom < innerHeight; }), "About's bookmarks should stay in sight beside the jobs");
  await s.close();
  var b = await open("tablet"); await b.go("index.html"); await settle(b.page, 700);
  t.ok(await b.page.evaluate(function () { var at = function (n) { return document.querySelector('.desk .win[aria-label="' + n + '"]').getBoundingClientRect(); }; return at("Projects").left > at("Portrait").right && Math.abs(at("Projects").top - at("Portrait").top) < 2; }), "on a tablet Projects should sit beside the portrait");
  await b.close();
});

check("tablet: no question buttons, and nothing spills", async function (t) {
  var s = await open("tablet"); await s.go("index.html");
  t.ok(await css(s.page, "#asks", "display") === "none", "the question buttons should only show on phones");
  t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), "the terminal did not answer");
  t.ok(!s.errors.length, s.errors.join("; "));
  await s.close();
});
check("more contrast: gray text goes darker when the device asks", async function (t) {
  var want = { light: "rgb(61, 61, 61)", dark: "rgb(210, 207, 198)" };
  for (var scheme of ["light", "dark"]) {
    var s = await open("computer", { scheme: scheme });
    await s.go("about.html");
    var plain = await css(s.page, ".foot", "color");
    await s.page.emulateMedia({ contrast: "more", colorScheme: scheme }); await settle(s.page, 100);
    var more = await css(s.page, ".foot", "color");
    t.ok(more === want[scheme] && more !== plain, scheme + ": the footer text should change to " + want[scheme] + " and was " + more);
    await s.close();
  }
});
check("print: a plain document on white, even from dark mode", async function (t) {
  var s = await open("computer", { scheme: "dark" });
  await s.page.emulateMedia({ media: "print", colorScheme: "dark" });
  await s.go("index.html");
  t.ok(await css(s.page, "body", "backgroundColor") === "rgb(255, 255, 255)" && await css(s.page, ".hero h1", "color") === "rgb(17, 17, 17)", "the home page should print dark words on white");
  t.ok(await css(s.page, ".termwin", "display") === "none" && await css(s.page, ".taskbar", "display") === "none" && await css(s.page, ".bar .r", "display") === "none", "the terminal, the taskbar, and the buttons should not print");
  await s.go("services.html");
  t.ok(await s.page.locator("#rows .inc").first().isVisible() && await s.page.locator("#rows .inc").last().isVisible(), "every service should print with what it includes");
  var snowy = await open("computer", { scheme: "dark", date: "2026-12-24T12:00:00-08:00" });
  await snowy.page.emulateMedia({ media: "print", colorScheme: "dark" }); await snowy.go("index.html");
  t.ok(await css(snowy.page, ".bar", "backgroundColor") === "rgb(255, 255, 255)" && await css(snowy.page, "body", "backgroundColor") === "rgb(255, 255, 255)", "on a snow day in dark mode the top bar should still print white, and was " + await css(snowy.page, ".bar", "backgroundColor"));
  await snowy.close();
  await s.go("projects.html");
  t.ok(await s.page.locator(".printall article").count() === await s.page.locator("#plist button").count() && await s.page.locator(".printall article").count() >= 7 && await s.page.locator(".printall article").last().isVisible() && !(await s.page.locator(".panes").isVisible()), "the Projects page should print every project, not only the one showing");
  t.ok(!/will go here/.test(await s.page.locator(".printall").textContent()), "a placeholder description should not print");
  /* The sheets a recruiter saves: each project's picture or figure sits beside its words, one of them, and a case study fits on two sheets */
  var paper = await s.page.evaluate(function () { return [].filter.call(document.querySelectorAll(".printall article"), function (a) {
    var see = [].filter.call(a.querySelectorAll(".ppic, .pfig"), function (e) { return e.getClientRects().length; }), words = a.querySelector(".t").getBoundingClientRect(); return see.length !== 1 || see[0].getBoundingClientRect().left < words.right; }).map(function (a) { return a.querySelector(".h").textContent; }); });
  t.ok(!paper.length, "these projects should print with one picture or figure beside the words: " + paper.join(", "));
  if (ENGINE === "chromium") {
    var pages = async function () { return ((await s.page.pdf({ format: "Letter" })).toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length; }, listSheets = await pages();
    t.ok(listSheets <= Math.ceil(PROJECTS / 2) + 1, "the Projects page should print about two projects to a sheet, and " + PROJECTS + " projects took " + listSheets + " sheets");
    for (var name of ["payment-automation-rollout.html", "this-website.html", "one-million-households.html"]) {
      await s.go(name); await s.page.evaluate(function () { document.querySelectorAll("img[loading]").forEach(function (i) { i.loading = "eager"; }); }); await settle(s.page, 300);
      var study = await pages(); t.ok(study <= 2, name + " should print on two sheets, and took " + study);
      if (study > 2 && SHOTS) await s.page.pdf({ path: path.join(SHOTS, "print-" + name.replace(".html", ".pdf")), format: "Letter" });
    }
    await s.go("projects.html");
  }
  await s.page.emulateMedia({ media: "screen" });
  t.ok(!(await s.page.locator(".printall").isVisible()) && await s.page.locator(".panes").isVisible(), "on a screen the Projects page should look as it always has");
  await s.page.emulateMedia({ media: "print", colorScheme: "dark" });
  await s.go("about.html");
  var photo = await s.page.locator(".photo img").boundingBox();
  t.ok(photo && photo.height < 400, "the portrait should print at a size that fits beside the words");
  /* About prints as one document the width of the sheet: the jobs are not squeezed beside an empty column, and no button prints */
  var doc = await s.page.evaluate(function () {
    var w = function (q) { return document.querySelector(q).getBoundingClientRect(); }, main = w("main"), job = w(".xp > li"), first = w(".win.doc .body > p"), pic = w(".photo img");
    var title = w(".xp > li > b"), when = w(".xp .when");
    return { job: Math.round(job.width / main.width * 100), beside: pic.left >= first.right - 1 && pic.top < first.bottom, cta: getComputedStyle(document.querySelector(".page .cta")).display, breaks: getComputedStyle(document.querySelector(".xp > li")).breakInside,
      flow: getComputedStyle(document.querySelector(".xp > li")).display, dates: when.left > title.right && Math.abs(when.top - title.top) < 16 && when.right > job.right - 4 };
  });
  t.ok(doc.job >= 95 && doc.beside && doc.cta === "none" && doc.breaks === "auto", "About should print its jobs across the full width, with the portrait beside the opening words and no button: " + JSON.stringify(doc));
  /* A job that is a grid moves whole to the next sheet when it does not fit, which left most of the first A4 sheet empty */
  t.ok(doc.flow === "block" && doc.dates, "a printed job should be plain blocks that can run across sheets, with its dates to the right of its title: " + JSON.stringify(doc));
  if (ENGINE === "chromium") {
    var sheets = async function (format) { return ((await s.page.pdf({ format: format })).toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length; };
    var letter = await sheets("Letter"), a4 = await sheets("A4");
    t.ok(letter === 3 && a4 === 3, "About should print on three sheets, on Letter and on A4, and took " + letter + " and " + a4);
  }
  /* Design: the gallery in one column, its slider windows and hints left off, and no piece cut in two */
  await s.go("design.html");
  var dz = await s.page.evaluate(function () {
    var d = function (q) { var e = document.querySelector(q); return e ? getComputedStyle(e).display : "missing"; }, tiles = [].slice.call(document.querySelectorAll("#gal .tile"));
    return { specimen: d('.win[aria-label="Specimen"]'), tracking: d('.win[aria-label="Tracking"]'), tip: d(".st .tip"), tiles: tiles.length, shown: tiles.every(function (e) { return e.getClientRects().length > 0; }),
      whole: tiles.every(function (e) { return getComputedStyle(e).breakInside === "avoid"; }), wide: document.documentElement.scrollWidth <= innerWidth + 1 };
  });
  t.ok(dz.specimen === "none" && dz.tracking === "none" && dz.tip === "none" && dz.tiles >= 8 && dz.shown && dz.whole && dz.wide, "Design should print every piece whole, without its slider windows or hints: " + JSON.stringify(dz));
  await s.go("projects.html");
  var beside = await s.page.evaluate(function () { var a = document.querySelector(".printall article:has(.ppic)"), p = a.querySelector(".ppic").getBoundingClientRect(), t = a.querySelector(".t").getBoundingClientRect(); return p.left >= t.right - 1 && p.top < t.bottom; });
  t.ok(beside, "a printed project should have its picture beside its words, not under them");
  await s.go("about.html");
  t.ok(/linkedin\.com/.test(await s.page.evaluate(function () { return getComputedStyle(document.querySelector('.foot a[href^="http"]'), "::after").content; })), "links to other sites should print their address");
  await s.close();
});
check("not found: the small terminal answers and opens pages", async function (t) {
  for (var size of ["computer", "phone"]) {
    var s = await open(size); await s.go("not-a-page/deeper/still");
    t.ok(/Nothing here/.test(await s.page.textContent("h1")), size + ": a wrong address should show the Not found page");
    t.ok(/Commands: ls/.test(await say(s.page, "help")), size + ": help did not list the commands");
    t.ok(/services\.html/.test(await say(s.page, "ls")), size + ": ls did not list the pages");
    t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), size + ": a plain question did not get the introduction");
    t.ok(/home page/.test(await say(s.page, "trogdor")), size + ": a trick should point to the home page's terminal");
    var box = await s.page.locator(".miniterm").boundingBox(), link = await s.page.locator(".orbit .cta").boundingBox();
    t.ok(box.y >= link.y + link.height, size + ": the terminal covers the link back home");
    t.ok(await s.page.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }), size + ": the page spills sideways");
    await s.page.evaluate(function () { document.querySelector("#ti").value = "open services"; document.querySelector("#tf").requestSubmit(); });
    await settle(s.page, 700);
    t.ok(/\/services\.html$/.test(s.page.url()), size + ": open services went to " + s.page.url());
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  }
});

/* ---------- Offline ---------- */
check("offline: the site opens with no signal", async function (t) {
  if (ENGINE === "firefox") return "Playwright cannot take Firefox offline and still let the saved copies answer";
  var s = await open("phone"); await s.go("index.html");
  await s.page.evaluate(async function () { await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; });
  await s.page.waitForTimeout(1500); await s.go("index.html");
  t.ok(await s.page.evaluate(function () { return !!navigator.serviceWorker.controller; }), "the service worker did not take over");
  await s.ctx.setOffline(true);
  for (var i = 1; i < 6; i++) {
    await s.go(PAGES[i] + ".html");
    t.ok(await css(s.page, ".bar", "position") === "sticky" && await s.page.locator("h1").count() === 1, PAGES[i] + ".html did not open with no signal");
    t.ok(await s.page.evaluate(function () { return document.documentElement.classList.contains("js"); }), PAGES[i] + ".html opened with no signal but one of its scripts was not saved");
  }
  await s.go("index.html"); await toy(s.page, "Terminal");
  t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), "the terminal did not answer with no signal");
  await s.go("a-page-never-saved.html");
  t.ok(/No signal/.test(await s.page.textContent("h1")), "a page that was never saved should show No signal");
  t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), "the No signal page's terminal did not answer");
  await s.close();
});

/* ---------- Run ---------- */
(async function () {
  await new Promise(function (done) { server.listen(0, "127.0.0.1", done); });
  BASE = "http://localhost:" + server.address().port;
  /* Chrome's engine unless told otherwise. BROWSER=webkit runs the same checks in the engine Safari and every iPhone browser use. */
  browser = await pw[ENGINE].launch();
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
