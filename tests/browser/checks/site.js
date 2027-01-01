/* What holds on every page: loading, search, scripts off, contrast, print, offline, and the security policy. run.js, one folder up, loads this file and hands it the tools named in the first line;
   they are explained there. */
"use strict";
module.exports = function (kit) {
  var check = kit.check, open = kit.open, settle = kit.settle, say = kit.say, toy = kit.toy, css = kit.css, shot = kit.shot, path = kit.path, ENGINE = kit.ENGINE, PAGES = kit.PAGES, SIZES = kit.SIZES, SHOTS = kit.SHOTS, PROJECTS = kit.PROJECTS, browser = kit.browser, BASE = kit.BASE, pw = kit.pw;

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
    var real = require("../../site-data.js").load().formEndpoint;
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

  check("contrast: every word on every page stands out from what is behind it", async function (t) {
    /* WCAG AA: 4.5 to 1, or 3 to 1 for large text. The color behind is the nearest solid background, with see-through ones laid over it. */
    var faint = function () {
      var parse = function (c) { var m = (c.match(/[\d.]+/g) || []).map(Number), f = /^color\(/.test(c) ? 255 : 1; return [m[0] * f, m[1] * f, m[2] * f, m[3] === undefined ? 1 : m[3]]; };
      var over = function (a, b) { return [0, 1, 2].map(function (i) { return a[i] * a[3] + b[i] * (1 - a[3]); }).concat(1); };
      var light = function (c) { var v = c.slice(0, 3).map(function (x) { x /= 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      var found = {}, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
      while ((n = walk.nextNode())) {
        var el = n.parentElement; if (!/[\w]/.test(n.data) || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || el.closest("[inert], .vh, script, style, noscript, [disabled]")) continue;
        var r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
        var st = getComputedStyle(el), stack = [], see = 1, pictured = false;
        for (var e = el; e; e = e.parentElement) { var es = getComputedStyle(e), b = parse(es.backgroundColor); see *= +es.opacity; if (/url\(/.test(es.backgroundImage)) pictured = true; if (b[3]) { stack.push(b); if (b[3] === 1) break; } }
        if (pictured) continue;
        var behind = stack.reverse().reduce(function (under, c) { return over(c, under); }, [255, 255, 255, 1]), ink = parse(st.color); ink[3] *= see;
        var a = light(over(ink, behind)), z = light(behind), ratio = (Math.max(a, z) + .05) / (Math.min(a, z) + .05), px = parseFloat(st.fontSize);
        if (ratio + .005 < (px >= 24 || (px >= 18.66 && +st.fontWeight >= 700) ? 3 : 4.5)) found["\"" + n.data.trim().slice(0, 40) + "\" in " + (el.className ? "." + String(el.className).split(" ")[0] : el.tagName.toLowerCase()) + ", " + ratio.toFixed(2) + " to 1"] = 1;
      }
      return Object.keys(found);
    };
    for (var size of ["computer", "phone"]) for (var scheme of ["light", "dark"]) {
      var s = await open(size, { scheme: scheme, still: true });
      for (var p of PAGES) {
        await s.go(p === "404" ? "not-a-page" : p + ".html");
        /* open what opens, so what it holds is read too */
        await s.page.evaluate(function () { document.querySelectorAll("details:not([open]) > summary, .svc > button[aria-expanded=false], [aria-controls][aria-expanded=false]:not(.menu):not(.start)").forEach(function (b) { if (b.closest("main") && !b.closest(".phome")) b.click(); }); });
        await settle(s.page, 300);
        var bad = await s.page.evaluate(faint);
        t.ok(!bad.length, size + ", " + scheme + ", " + p + ": too faint: " + bad.slice(0, 6).join("; "));
      }
      await s.close();
    }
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
};
