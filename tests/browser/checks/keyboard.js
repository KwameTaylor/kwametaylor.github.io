/* The site used without a mouse. run.js, one folder up, loads this file and hands it the tools named in the first line;
   they are explained there. */
"use strict";
module.exports = function (kit) {
  var check = kit.check, open = kit.open, settle = kit.settle;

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
    /* A mouse is another matter: the page stays still under it, so a drag selects what it passes over */
    s = await open("computer"); await s.page.setViewportSize({ width: 1280, height: 480 }); await s.go("contact.html"); await settle(s.page, 400);
    await s.page.fill("#message", "First line of a message\nSecond line\nThird line"); await s.page.evaluate(function () { document.activeElement.blur(); var m = document.querySelector("#message"); scrollTo(0, m.getBoundingClientRect().top + scrollY - innerHeight + 60); }); await settle(s.page, 300);
    var b = await s.page.locator("#message").boundingBox();
    await s.page.mouse.move(b.x + 20, b.y + 22); await s.page.mouse.down(); await settle(s.page, 150); await s.page.mouse.move(b.x + 120, b.y + 22, { steps: 5 }); await s.page.mouse.up();
    var got = await s.page.evaluate(function () { var m = document.querySelector("#message"); return [m.selectionStart, m.selectionEnd]; });
    t.ok(got[1] - got[0] > 3 && got[1] <= 23, "dragging over the message's first line should select part of it, not move the page: " + got);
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
};
