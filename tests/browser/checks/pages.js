/* What each page does: Services, Projects, Design, Contact, and the case studies. run.js, one folder up, loads this file and hands it the tools named in the first line;
   they are explained there. */
"use strict";
module.exports = function (kit) {
  var check = kit.check, open = kit.open, settle = kit.settle, PROJECTS = kit.PROJECTS, BASE = kit.BASE;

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
    var narrow = await open("computer"); await narrow.page.setViewportSize({ width: 905, height: 800 }); await narrow.go("services.html");
    t.ok(await narrow.page.evaluate(function () { return [].every.call(document.querySelectorAll("#ba pre"), function (p) { return p.scrollWidth <= p.clientWidth; }); }), "the example should fit its window on the narrowest computer layout");
    await narrow.close();
    var still = await open("computer", { still: true }); await still.go("services.html"); await settle(still.page, 600);
    await still.page.locator("#batabs button").nth(1).click(); await still.page.waitForTimeout(1900);
    t.ok(await still.page.inputValue("#bar") === "58", "with reduced motion an example should show both its sides at once");
    await still.page.locator("#data-consolidation > button").click(); await settle(still.page, 300);
    t.ok(await still.page.inputValue("#bar") === "58" && /Consolidation/.test(await still.page.locator("#batabs [aria-pressed=true]").textContent()), "with reduced motion, opening a service should show both sides of its example");
    await still.close();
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

  check("projects: changing the address to another project shows it without a reload", async function (t) {
    var s = await open("computer"); await s.go("projects.html#one-million-households"); await settle(s.page, 800);
    await s.page.evaluate(function () { location.hash = "#usaid-morocco-compliance-recovery"; }); await settle(s.page, 600);
    t.ok((await s.page.locator("#pname").innerText()) === "USAID Morocco compliance recovery", "the project named in the address should be the one on show: " + await s.page.locator("#pname").innerText());
    await s.page.goBack(); await settle(s.page, 600);
    t.ok((await s.page.locator("#pname").innerText()) === "One million households", "Back should return to the project before it");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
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
};
