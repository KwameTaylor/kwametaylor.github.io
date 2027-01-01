/* The home page on a computer and a tablet: windows, taskbar, notices, achievements, snow, and confetti. run.js, one folder up, loads this file and hands it the tools named in the first line;
   they are explained there. */
"use strict";
module.exports = function (kit) {
  var check = kit.check, open = kit.open, settle = kit.settle, say = kit.say, shot = kit.shot, ENGINE = kit.ENGINE, BASE = kit.BASE, toy = kit.toy, css = kit.css;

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

  check("computer: the Achievements window fits a short screen", async function (t) {
    var s = await open("computer"); await s.page.setViewportSize({ width: 1000, height: 600 }); await s.go("index.html"); await settle(s.page, 900);
    await s.page.evaluate(function () { document.querySelector('#dock button[aria-label="Restore Achievements"]').click(); }); await settle(s.page, 600);
    var fit = await s.page.evaluate(function () { var w = document.querySelector(".achwin").getBoundingClientRect(), bar = document.querySelector(".taskbar").getBoundingClientRect(), ul = document.querySelector("#badges"); return { top: w.top, bottom: w.bottom, bar: bar.top, scrolls: ul.scrollHeight > ul.clientHeight }; });
    t.ok(fit.top >= 0 && fit.bottom <= fit.bar + 1, "the whole window should be above the taskbar: " + JSON.stringify(fit));
    t.ok(fit.scrolls, "and its list should scroll inside it");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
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

  check("tablet: no question buttons, and nothing spills", async function (t) {
    var s = await open("tablet"); await s.go("index.html");
    t.ok(await css(s.page, "#asks", "display") === "none", "the question buttons should only show on phones");
    t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), "the terminal did not answer");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });
};
