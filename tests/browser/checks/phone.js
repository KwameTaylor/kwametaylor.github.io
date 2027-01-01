/* The phone: its lock screen, home screen, sheets, keyboard, and menus. run.js, one folder up, loads this file and hands it the tools named in the first line;
   they are explained there. */
"use strict";
module.exports = function (kit) {
  var check = kit.check, open = kit.open, settle = kit.settle, say = kit.say, toy = kit.toy, css = kit.css, shot = kit.shot, BASE = kit.BASE, ENGINE = kit.ENGINE, PROJECTS = kit.PROJECTS;

  check("phone: a SQL table fits the terminal without scrolling sideways", async function (t) {
    var s = await open("phone"); await s.go("index.html"); await settle(s.page, 700);
    await toy(s.page, "Terminal");
    await say(s.page, "select * from services"); await settle(s.page, 200);
    var fit = await s.page.evaluate(function () { var o = document.querySelector("#tout"); return o.scrollWidth <= o.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
    t.ok(fit, "the table should not make the terminal or the page scroll sideways");
    t.ok(!s.errors.length, s.errors.join("; "));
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

  check("phone: a first visit shows the lock screen's ground until the lock screen is drawn", async function (t) {
    /* The name card used to show for a moment, then the lock screen covered it. The main script is held back here to see that moment. */
    var hold = function (s, ms) { return s.ctx.route(function (url) { return /assets\/js\/site\.js/.test(url.pathname); }, function (route) { return ms ? setTimeout(function () { route.continue(); }, ms) : undefined; }); };
    var look = function (page) { return page.evaluate(function () { var b = getComputedStyle(document.body, "::before"); return { cls: document.documentElement.className, cover: b.content !== "none" && b.position === "fixed", ground: b.backgroundColor, locked: document.body.classList.contains("locked") }; }); };
    for (var scheme of ["light", "dark"]) {
      var s = await open("phone", { locked: true, scheme: scheme }); await hold(s, 1500);
      var order = []; s.page.on("request", function (r) { if (/newsreader-italic\.woff2/.test(r.url())) this.push("italic"); }.bind(order)); s.page.on("load", function () { this.push("load"); }.bind(order));
      s.page.goto(BASE + "/index.html").catch(function () {}); await s.page.waitForTimeout(800); /* real time: the page is held partway through loading */
      var early = await look(s.page);
      t.ok(early.cover && early.ground === (scheme === "dark" ? "rgb(21, 21, 21)" : "rgb(255, 226, 74)"), scheme + ": before the script, the page should show the lock screen's ground: " + JSON.stringify(early));
      await s.page.waitForTimeout(1800);
      var late = await look(s.page);
      t.ok(late.locked && !late.cover && late.cls === "js", scheme + ": once drawn, the lock screen should stand alone: " + JSON.stringify(late));
      /* The clock is the first thing a visitor sees, so the 97 KB italic font, which the clock does not use, comes after it */
      t.ok(/^(load,)+italic$/.test(order.join()), /* Firefox counts the blank page before this one as a load too */ scheme + ": the italic font should be asked for once the lock screen is up, not before: " + order);
      await s.close();
    }
    /* the star beside the tagline is placed by the width of its words, which changes when the italics come in */
    var s5 = await open("phone", { locked: true }); await s5.page.setViewportSize({ width: 320, height: 568 }); await s5.go("index.html"); await settle(s5.page, 600);
    var star = function () { return s5.page.evaluate(function () { return parseFloat(getComputedStyle(document.querySelector(".hero")).getPropertyValue("--sx")); }); }, placed = await star();
    await s5.page.evaluate(function () { dispatchEvent(new Event("resize")); }); var right = await star();
    t.ok(placed > 0 && Math.abs(placed - right) < 1, "the star should be where a fresh measure puts it: " + placed + ", not " + right);
    await s5.close();
    /* unlocked while a picture is still on its way: the words behind are as they should be at once */
    var s4 = await open("phone", { locked: true }); await s4.ctx.route(function (url) { return /portrait/.test(url.pathname); }, function () {});
    s4.page.goto(BASE + "/index.html").catch(function () {}); await s4.page.locator("#lkopen").click();
    t.ok(!(await s4.page.evaluate(function () { return document.documentElement.classList.contains("prelock"); })), "unlocking before the page has finished loading should let the italics in");
    await s4.close();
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
      await s.page.locator(".menubtn").tap(); await settle(s.page, 400);
      t.ok(!(await s.page.locator(note).isVisible()), "the note should step out of the way of a Menu opened while it is up");
      await s.close();
    }].map(function (f) { return f(); }));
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
};
