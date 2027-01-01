/* Behavior for kwametaylor.github.io. Content comes from content.js. */
(function () {
  "use strict";
  /* Without the content (content.js did not load) there is nothing to build with: leave the page as it was written,
     with the styles for a page whose scripts did not run */
  if (!window.SITE) { document.documentElement.className = ""; return; }
  var S = window.SITE;
  var page = document.body.dataset.page;
  /* The 404 and No signal pages can show at any address, so their links start from the site's root */
  var root = page === "404" || page === "offline" ? "/" : "";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  /* ===== Small functions: no page and no storage, only what they are given. tests/unit.js runs these as written. ===== */
  /* A name as it appears in an address: "AI prompt library" is "ai-prompt-library" */
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  /* Text made safe to put between tags or inside a double-quoted attribute. Every value written into the page as markup goes through it. */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  /* The count shown beside a row: 0 is "01", 9 is "10" */
  function num(k) { return (k < 9 ? "0" : "") + (k + 1); }
  /* How many single slips (a wrong, missing, extra, or swapped letter) turn one word into the other.
     Words more than one letter apart in length are not compared and count as 9. */
  function edits(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  /* The inner pages, in the order of the menu. Everything that lists them reads this one list. */
  var PAGES = ["services", "projects", "design", "about", "contact"];
  /* A terminal answer made safe, with each "open services" in it turned into a link to that page.
     from is "" on a page at the site's root and "/" on the Not found page, which can show at any depth. */
  function openLinks(t, from) { return esc(t).replace(new RegExp("\\bopen (" + PAGES.join("|") + ")\\b", "g"), '<a href="' + from + '$1.html">open $1</a>'); }
  /* ===== End of the small functions ===== */

  /* A small notice in the corner that goes away by itself. With stay it waits to be removed or dismissed. */
  /* The box they appear in is on the page from the start, empty, so screen readers announce what is added to it */
  var toastHost = document.createElement("div"); toastHost.className = "toasts"; toastHost.setAttribute("role", "status"); toastHost.setAttribute("aria-live", "polite"); document.body.appendChild(toastHost);
  var toast = function (text, stay) {
    var t = document.createElement("div"); t.className = "toast";
    t.innerHTML = '<span></span><button type="button" aria-label="Dismiss">\u00d7</button>';
    t.firstChild.textContent = text;
    t.lastChild.addEventListener("click", function () { t.remove(); });
    toastHost.appendChild(t);
    if (!stay) setTimeout(function () { t.remove(); }, 5000);
    return t;
  };
  /* ===== Achievements =====
     Things a visitor has done during this visit, kept until the tab closes. The list and its wording are in
     content.js (badges). Each id is awarded somewhere below; the window that shows them is on the home page. */
  var badgeList = function () { try { return JSON.parse(sessionStorage.getItem("badges") || "[]"); } catch (e) { return []; } };
  var badgeDraw = function () {};
  /* Notices that have to wait: while the phone is locked, and while its note about computers has the top of the screen */
  var heldToasts = [];
  var releaseToasts = function () { heldToasts.splice(0).forEach(function (t) { toast(t); }); };
  var award = function (id) {
    var b = (S.badges || []).filter(function (x) { return x.id === id; })[0], got = badgeList();
    if (!b || got.indexOf(id) > -1) return;
    got.push(id);
    try { sessionStorage.setItem("badges", JSON.stringify(got)); } catch (e) { return; }
    var won = "Achievement: " + b.name + ". " + got.length + " of " + S.badges.length + ".";
    if (document.body.classList.contains("locked")) heldToasts.push(won); else toast(won);
    badgeDraw();
  };
  (function () {
    /* the tour of every page, the 404, a sent message, and five minutes on the site */
    var seen = [], here = page === "thanks" ? "contact" : page, since = 0;
    try { seen = JSON.parse(sessionStorage.getItem("seen") || "[]"); } catch (e) {}
    if (seen.indexOf(here) < 0) { seen.push(here); try { sessionStorage.setItem("seen", JSON.stringify(seen)); } catch (e) {} }
    if (["home"].concat(PAGES).every(function (p) { return seen.indexOf(p) > -1; })) award("pages");
    if (page === "404") award("lost");
    try { if (page === "thanks" && sessionStorage.getItem("sent") === "1") award("message"); } catch (e) {}
    try { since = +sessionStorage.getItem("since") || 0; if (!since) { since = Date.now(); sessionStorage.setItem("since", since); } } catch (e) {}
    /* how many seconds into the visit the Contact page was first opened: the save file's Speedrunner class reads this */
    try { if (page === "contact" && since && sessionStorage.getItem("toContact") === null) sessionStorage.setItem("toContact", Math.round((Date.now() - since) / 1000)); } catch (e) {}
    if (since) setTimeout(function () { award("five"); }, Math.max(0, since + 300000 - Date.now()));
  })();

  /* Light and dark. Follows the device setting until the visitor picks one. */
  var themeBtn = $("#theme");
  function isDark() {
    var t = document.documentElement.dataset.theme;
    return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function labelTheme() {
    if (!themeBtn) return;
    themeBtn.textContent = isDark() ? "Light" : "Dark";
    themeBtn.setAttribute("aria-label", "Switch to " + (isDark() ? "light" : "dark") + " mode");
  }
  /* The color a phone's browser gives its own bars: the page's, or the lock screen's while it shows. */
  function tint() {
    var m = $('meta[name="theme-color"]'); if (!m) return;
    var locked = document.body.classList.contains("locked");
    m.content = isDark() ? "#151515" : locked ? "#ffe24a" : "#ffffff";
  }
  tint();
  /* The accent color: the six swatches, or any light color from the terminal's color command. It lasts
     for the visit. The tab's icon takes it too. */
  var accentNow = function () { return (getComputedStyle(document.documentElement).getPropertyValue("--sel") || "").trim().toLowerCase(); };
  var tabIcon = function () {
    var link = $('link[rel="icon"]'), c = accentNow();
    if (!link || !/^#[0-9a-f]{6}$/.test(c)) return;
    if (!link.dataset.first) link.dataset.first = link.getAttribute("href");
    link.setAttribute("href", c === "#ffe24a" ? link.dataset.first : "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="' + c +
      '"/><path fill="#111" d="M16 4c.9 7.4 4.6 11.1 12 12-7.4.9-11.1 4.6-12 12-.9-7.4-4.6-11.1-12-12 7.4-.9 11.1-4.6 12-12z"/></svg>'));
  };
  var setAccent = function (c) {
    document.documentElement.style.setProperty("--sel", c);
    try { sessionStorage.setItem("accent", c); } catch (err) {}
    award("accent");
    $$("#sw button").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.c === c); });
    tabIcon();
  };
  tabIcon();
  if (themeBtn) {
    labelTheme();
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      labelTheme(); tint();
      award("theme");
    });
  }

  /* Clock in the menu bar, Los Angeles time. */
  var clock = $("#clock");
  if (clock) {
    var tick = function () {
      clock.textContent = "Los Angeles " + new Date().toLocaleTimeString("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" });
    };
    /* The first reading waits until the page is built. Asking for a time in a named zone is slow the first time,
       and at startup that delay is one the visitor waits through. */
    setTimeout(tick, 0); setInterval(tick, 30000);
  }

  /* Portrait: use the image from content.js when there is one. */
  /* The small copies listed in content.js load first; the original is the fallback. "sizes" tells the
     browser how wide the picture will show, so a phone avatar fetches the small copy and a full-width
     portrait the large one. */
  var portraitTag = function (sizes, attrs) {
    var copies = (S.portraitCopies || []).map(function (c) { return esc(c.file) + " " + c.width + "w"; }).join(", ");
    var img = '<img src="' + esc(S.portrait) + '" ' + attrs + ">";
    return copies ? '<picture><source type="image/webp" srcset="' + copies + '" sizes="' + sizes + '">' + img + "</picture>" : img;
  };
  if (S.portrait) {
    $$(".photo").forEach(function (p) {
      if (p.querySelector("img")) return; /* written into the page already (tests/static.js) */
      p.insertAdjacentHTML("beforeend", portraitTag(page === "about" ? "(max-width: 900px) 100vw, 380px" : "(max-width: 700px) 130px, (max-width: 900px) 320px, (min-width: 1600px) 290px, 200px", 'alt="Portrait of Kwame V. Taylor"'));
      p.classList.add("has");
      p.removeAttribute("role"); p.removeAttribute("aria-label");
    });
  }

  /* Rotating phrase. */
  var sw = $(".swap");
  if (sw && S.phrases && S.phrases.length) {
    sw.innerHTML = S.phrases.map(function (p) { return '<span class="sz" aria-hidden="true">' + esc(p) + "</span>"; }).join("") +
      '<span class="on">' + esc(S.phrases[0]) + "</span>";
    var on = $(".on", sw), k = 0;
    if (S.phrases.length > 1 && !reduce) {
      setInterval(function () {
        on.classList.add("out");
        setTimeout(function () {
          k = (k + 1) % S.phrases.length;
          on.textContent = S.phrases[k];
          on.classList.remove("out"); on.classList.add("in");
          void on.offsetWidth;
          on.classList.remove("in");
        }, 380);
      }, 3000);
    }
  }

  /* Up and down arrows move through a list; Enter opens the current item. */
  /* box is the list's element. The keys are the list's only while it is on show, and only in the computer layout:
     where the page is a stacked column, the arrow keys scroll it. */
  function arrowList(count, set, open, box) {
    var cur = 0;
    function go(i, byKey) { cur = (i + count) % count; set(cur, !!byKey); }
    addEventListener("keydown", function (e) {
      if (e.target.matches("input, textarea, select") || document.body.classList.contains("sheetopen")) return;
      if (stacked() || (box && !box.offsetParent)) return;
      if (e.key === "ArrowDown") { go(cur + 1, true); e.preventDefault(); }
      else if (e.key === "ArrowUp") { go(cur - 1, true); e.preventDefault(); }
      else if (e.key === "Enter" && document.activeElement === document.body && open) open(cur);
    });
    return { go: go, cur: function () { return cur; } };
  }

  /* The services picked for the home page, falling back to the first four */
  var homeSvc = (function () {
    var all = S.services || [], pick = (S.homeServices || []).map(function (n) { return all.filter(function (s) { return s.name === n; })[0]; }).filter(Boolean);
    return pick.length ? pick.slice(0, 4) : all.slice(0, 4);
  })();

  /* The projects picked for the home page's Projects window, falling back to the first four */
  var homeProj = (function () {
    var all = S.projects || [], pick = (S.homeProjects || []).map(function (n) { return all.filter(function (p) { return p.name === n; })[0]; }).filter(Boolean);
    return pick.length ? pick.slice(0, 4) : all.slice(0, 4);
  })();

  /* Small widgets, on whichever page they appear */
  /* Business card: the front, then a different figure from the back on each flip */
  var figs = {};
  var sawFig = function (n) { figs[n] = 1; if (Object.keys(figs).length >= 7) award("card"); };
  var cards = $$(".flip").map(function (btn) {
    var img = $(".face.b img", btn), webp = $(".face.b source", btn), win = btn.closest(".win"), label = win && $(".figno", win), fi = 0, F = S.figures || [];
    var draw = function () {
      /* the small WebP file for browsers that read it, and the PNG for the rest */
      if (webp) webp.srcset = "assets/img/card/fig-" + (fi + 1) + ".webp";
      img.src = "assets/img/card/fig-" + (fi + 1) + ".png";
      img.alt = "Fig. " + (fi + 1) + " of 7 from the back of the card" + (F[fi] ? ": " + F[fi][0] + ". Source: " + F[fi][1] + "." : ".");
    };
    var showing = function () { return btn.getAttribute("aria-pressed") === "true"; };
    var note = btn.parentNode.querySelector(".cardnote");
    var sync = function () { if (label) label.textContent = showing() ? "Fig. " + (fi + 1) + " of 7" : "Front"; if (note) note.hidden = showing(); };
    draw();
    btn.addEventListener("click", function () {
      var back = showing();
      btn.setAttribute("aria-pressed", !back);
      if (back) setTimeout(function () { fi = (fi + 1) % 7; draw(); }, 350);
      else sawFig(fi);
      sync();
    });
    return { show: function (n) { fi = n; draw(); btn.setAttribute("aria-pressed", "true"); sync(); sawFig(fi); } };
  });
  if ($("#wr")) {
    $("#wr").addEventListener("input", function (e) { $("#aa").style.setProperty("--w", e.target.value); $("#wv").textContent = "Weight " + e.target.value; });

  }
  if ($("#bar")) {
    var baRun = 0, baWait = 0;
    var baStop = function () { cancelAnimationFrame(baRun); clearTimeout(baWait); };
    var baSet = function (p) { $("#ba").style.setProperty("--p", p); $("#bar").value = p; };
    $("#bar").addEventListener("input", function (e) { baStop(); $("#ba").style.setProperty("--p", e.target.value); });
    /* Examples for other services, from each service's demo in content.js, chosen with the buttons under the slider.
       The first is the one written in services.html. The others start on "before" and wipe across to "after". */
    var baPre = $$("#ba pre"), baLink = $("#ba").parentNode.querySelector(".st a"), baTabs = $("#batabs");
    var demos = [{ name: baLink.textContent, label: "Cleanup", before: baPre[0].textContent, after: baPre[1].textContent, mid: true }];
    (S.services || []).forEach(function (sv) { if (sv.demo) demos.push({ name: sv.name, label: sv.demo.label, before: sv.demo.before.join("\n"), after: sv.demo.after.join("\n") }); });
    var baShow = function (n) {
      var d = demos[n], rows = Math.max(d.before.split("\n").length, d.after.split("\n").length, 4);
      var pad = function (t) { return t + new Array(rows - t.split("\n").length + 1).join("\n "); };
      baStop();
      baPre[0].textContent = pad(d.before); baPre[1].textContent = pad(d.after);
      baLink.textContent = d.name; baLink.href = "services.html#" + slug(d.name);
      $$("button", baTabs).forEach(function (b, k) { b.setAttribute("aria-pressed", k === n ? "true" : "false"); });
      if (d.mid) { baSet(50); return; }
      baSet(0);
      if (reduce) return;
      baWait = setTimeout(function () {
        var t0 = performance.now();
        var step = function (now) { var k = Math.min(1, (now - t0) / 900); baSet(Math.round(k * 100)); if (k < 1) baRun = requestAnimationFrame(step); };
        baRun = requestAnimationFrame(step);
      }, 700);
    };
    if (baTabs && demos.length > 1) {
      baTabs.innerHTML = demos.map(function (d, k) { return '<button type="button" aria-pressed="' + (k ? "false" : "true") + '">' + esc(d.label) + "</button>"; }).join("");
      baTabs.hidden = false;
      baTabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) baShow($$("button", baTabs).indexOf(b)); });
    }

  }

  /* Full screen. A page can only enter it from a click, and it ends when the visitor opens another page. */
  var de = document.documentElement;
  var fsEnter = de.requestFullscreen || de.webkitRequestFullscreen;
  var fsExit = document.exitFullscreen || document.webkitExitFullscreen;
  var fsOn = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); };
  var fsToggle = function () {
    try { var r = fsOn() ? fsExit.call(document) : fsEnter.call(de); if (r && r.catch) r.catch(function () {}); } catch (e) {}
  };
  var fsBtn = $("#fsbtn");
  if (fsEnter && fsBtn) {
    fsBtn.hidden = false;
    fsBtn.addEventListener("click", fsToggle);
    var fsSync = function () {
      var on = fsOn();
      fsBtn.setAttribute("aria-pressed", on); fsBtn.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 120);
    };
    document.addEventListener("fullscreenchange", fsSync); document.addEventListener("webkitfullscreenchange", fsSync);
  }
  /* ===== Phones: a Menu button on every page ===== */
  var phone = matchMedia("(max-width: 700px)");
  /* Stacked windows instead of a desktop: tablets, and phones held sideways */
  var stackMq = matchMedia("(max-width: 900px), (max-height: 500px) and (pointer: coarse)");
  var stacked = function () { return stackMq.matches; };
  var bar = $(".bar");
  if (bar) {
    var mb = document.createElement("button");
    mb.className = "menubtn"; mb.type = "button"; mb.setAttribute("aria-expanded", "false"); mb.setAttribute("aria-controls", "msheet");
    mb.innerHTML = "Menu <i aria-hidden=\"true\"></i>";
    bar.appendChild(mb);
    var here = page === "thanks" ? "contact" : page;
    var links = [["index", "Home"], ["services", "Services"], ["projects", "Projects"], ["design", "Design work"], ["about", "About"], ["contact", "Contact"]];
    var sh = document.createElement("div");
    sh.className = "msheet"; sh.id = "msheet";
    sh.innerHTML = '<div class="win" role="dialog" aria-label="Menu"><div class="tb">Kwame V. Taylor / Site</div><nav aria-label="Menu">' +
      links.map(function (l) { var on = l[0] === here || (l[0] === "index" && here === "home"); return '<a href="' + root + l[0] + '.html"' + (on ? ' aria-current="page"' : "") + "><span>" + l[1] + "</span><small>" + (on ? "You are here" : "") + "</small></a>"; }).join("") +
      '</nav><div class="mfoot"><button type="button" class="mtheme"></button><span><a href="https://www.linkedin.com/in/kwame-v-taylor" target="_blank" rel="noopener">LinkedIn</a><a href="https://github.com/KwameTaylor" target="_blank" rel="noopener">GitHub</a></span></div></div>';
    document.body.appendChild(sh);
    sh.inert = true; /* closed: it is only faded out, so keep the keyboard and screen readers out of it */
    var mt = $(".mtheme", sh);
    var mtLabel = function () { mt.textContent = isDark() ? "Light mode" : "Dark mode"; };
    mtLabel();
    var setSheet = function (on) {
      sh.classList.toggle("on", on); sh.inert = !on; mb.setAttribute("aria-expanded", on);
      if (on) { mtLabel(); $("nav a", sh).focus(); }
    };
    mb.addEventListener("click", function () { setSheet(!sh.classList.contains("on")); });
    sh.addEventListener("click", function (e) { if (e.target === sh) setSheet(false); });
    mt.addEventListener("click", function () { if (themeBtn) themeBtn.click(); mtLabel(); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && sh.classList.contains("on")) { setSheet(false); mb.focus(); } });
  }


  /* ===== Phones: the dock. Four pages on the home screen; on every other page it also has Home. ===== */
  var ico = function (d) { return '<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + d + "</svg>"; };
  var dockIcons = [["services.html", "i-svg", ico('<path d="M10 8h12M10 14h12M10 20h12"/><rect x="5" y="7" width="2" height="2" fill="currentColor" stroke="none"/><rect x="5" y="13" width="2" height="2" fill="currentColor" stroke="none"/><rect x="5" y="19" width="2" height="2" fill="currentColor" stroke="none"/>'), "Services"],
    ["projects.html", "i-svg", ico('<path d="M4 8.5V21a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V10.5a1 1 0 0 0-1-1H13l-2-2.5H5a1 1 0 0 0-1 1z"/>'), "Projects"],
    ["design.html", "", "Aa", "Design"],
    ["contact.html", "i-svg", ico('<rect x="4" y="7.5" width="20" height="14" rx="1"/><path d="M4.5 8l9.5 7.5L23.5 8"/>'), "Contact"]];
  var makeDock = function (parent) {
    var here = (page === "thanks" ? "contact" : page) + ".html";
    var list = page === "home" ? dockIcons : [["index.html", "i-svg", ico('<path d="M4.5 13.5L14 5l9.5 8.5"/><path d="M7 11.5V23h14V11.5"/><path d="M11.5 23v-6.5h5V23"/>'), "Home"]].concat(dockIcons);
    var pd = document.createElement("nav"); pd.className = "phdock" + (page === "home" ? "" : " tabs"); pd.setAttribute("aria-label", page === "home" ? "Dock" : "Tabs");
    pd.innerHTML = list.map(function (d) { return '<a class="ic ' + d[1] + '" href="' + root + d[0] + '"' + (d[0] === here ? ' aria-current="page"' : "") + '><i aria-hidden="true">' + d[2] + "</i><span>" + d[3] + "</span></a>"; }).join("");
    parent.appendChild(pd);
  };
  if (page !== "home" && bar) makeDock(document.body);

  /* Start menu on the home taskbar */
  var sb = $("#startbtn"), sm = $("#startmenu");
  if (sb) {
    var setMenu = function (open) { sm.hidden = !open; sb.setAttribute("aria-expanded", open); };
    sb.addEventListener("click", function (e) { e.stopPropagation(); setMenu(sm.hidden); if (!sm.hidden) $("a", sm).focus(); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".start")) setMenu(false); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && !sm.hidden) { setMenu(false); sb.focus(); } });
    /* Keyboard shortcuts: a list in a dialog, from the Start menu or the ? key. Add a row here when a shortcut is added. */
    var keysDlg = null, keysBack = null;
    var showKeys = function () {
      if (!keysDlg) {
        var K = [["Tab", "Move to the next link, button, or window. Shift and Tab goes back."],
          ["\u2191 \u2193", "In the Site window and in lists: move up and down."],
          ["Enter", "Open the selected item, or press the selected button."],
          ["Shift and \u2190 \u2191 \u2192 \u2193", "On a window's \u00d7 button: move that window."],
          ["Enter on \u00d7", "Minimize a window. Its tab in the taskbar brings it back."],
          ["\u2191 \u2193 in the terminal", "Earlier commands."],
          ["Tab in the terminal", "Finish the word being typed."],
          ["Esc", "Close a menu or this list."],
          ["?", "Show this list."]];
        keysDlg = document.createElement("dialog"); keysDlg.className = "keysdlg"; keysDlg.setAttribute("aria-labelledby", "keystitle");
        keysDlg.innerHTML = '<div class="tb"><span id="keystitle">Keyboard shortcuts</span><button type="button" aria-label="Close">Close \u2715\ufe0e</button></div><dl>' +
          K.map(function (k) { return "<dt>" + k[0].split(" ").map(function (w) { return /^(and|on|in|the|terminal)$/.test(w) ? w : "<kbd>" + w + "</kbd>"; }).join(" ") + "</dt><dd>" + k[1] + "</dd>"; }).join("") +
          '</dl><div class="st"><span>The terminal lists its own commands: type help</span></div>';
        document.body.appendChild(keysDlg);
        $("button", keysDlg).addEventListener("click", function () { keysDlg.close(); });
        keysDlg.addEventListener("close", function () { if (keysBack && keysBack.focus) keysBack.focus(); });
        keysDlg.addEventListener("click", function (e) { if (e.target === keysDlg) keysDlg.close(); });
      }
      /* opened from the Start menu, the menu closes, so the keyboard goes back to the Start button afterward */
      keysBack = sm.contains(document.activeElement) ? sb : document.activeElement;
      setMenu(false);
      if (keysDlg.showModal && !keysDlg.open) keysDlg.showModal();
    };
    if ($("#keysbtn")) $("#keysbtn").addEventListener("click", showKeys);
    addEventListener("keydown", function (e) {
      if (e.key !== "?" || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName) || stacked()) return;
      e.preventDefault(); showKeys();
    });
  }

  /* Home: always start from the default layout. A browser can restore a page from memory when the
     visitor comes back to it (Back button, reopened tab), which would bring back moved or minimized
     windows, so reload it fresh instead. Light or dark mode is kept; it is stored separately. */
  if (page === "home") addEventListener("pageshow", function (e) { if (e.persisted) location.reload(); });

  /* Home */
  /* ===== The terminal's question matcher =====
     Used by the terminal on the home page and by the small one on the Not found and No signal pages.
     tests/terminal/run.js reads this part of the file, from "var stop" to the end of "var answer". */
  if (page === "home" || page === "404" || page === "offline") {
    var stop = "a an the is are was were be been do does did i im ive id you youre youve youd your yours u he his him they them their what whats who whos where when how hows which why can could would should will tell me my about of in on at for to and or with has have had kwame kwames s it its this that there any some ever just also so as by from if into please hey see show list view stuff thing things ur r wats taylor kwami mr done abt yo sup howdy hii hiii".split(" ");
    /* Every service on the Services page can be asked about by name ("what's included in spreadsheet
       cleanup"). The answers are built from the services list in content.js, so they never go stale. */
    if (S.facts && !S.svcFacts) {
      S.svcFacts = true;
      (S.services || []).forEach(function (sv) {
        if (!sv || !sv.name) return;
        var keys = (sv.asks || []).slice();
        sv.name.toLowerCase().split(/ and | with /).forEach(function (part) {
          var w = part.split(" "), two = w.slice(-2).join(" ");
          /* A one-word half ("SOPs") is too loose a key alone, so it only counts next to a word like "included" */
          if (w.length > 1) keys.push(two);
          ["included", "includes", "get", "deliverables", "package", "service", "involve", "details"].forEach(function (x) { keys.push(two + " " + x); });
        });
        if (sv.name.indexOf(" ") < 0) keys.push(sv.name.toLowerCase());
        var inc = (sv.includes || []).map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); }).join("; ");
        S.facts.push({ id: "svc-" + sv.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), keys: keys,
          a: sv.name + ": " + sv.line + (inc ? " It includes " + inc + "." : "") + " Type open services to see them all, or open contact to ask about this one." });
      });
    }
    /* Lowercase, drop apostrophes ("what's" becomes "whats"), and split into words, keeping $ for "$32k". */
    var split = function (t) { return t.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9$+é ]/g, " ").split(/\s+/).filter(Boolean); };
    var words = function (t) { return split(t).filter(function (x) { return stop.indexOf(x) < 0; }); };
    /* "payments", "managed", and "building" match "payment", "manage", and "build". */
    var stem = function (w) { return w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s|e)$/, "") : w; };
    /* One typo (a wrong, missing, extra, or swapped letter) is forgiven in words of 5 letters or more. */
    var typo = function (a, b) {
      return a.length >= 5 && b.length >= 5 && edits(a, b) <= 1;
    };
    /* Words that appear in some key are taken as spelled right, so "project" never passes for "protect". */
    var known = {};
    /* Ordinary words one letter away from a key word ("remove" and "remote", "patch" and "pitch") are spelled right too. */
    "remove patch drain passive".split(" ").forEach(function (w) { known[stem(w)] = 1; });
    (S.facts || []).forEach(function (f) { f.keys.forEach(function (k) { split(k).forEach(function (p) { known[stem(p)] = 1; }); }); });
    var same = function (w, p) { return w === p || stem(w) === stem(p) || (p.length > 4 && w.indexOf(p) === 0) || (!known[stem(w)] && typo(w, p)); };
    /* Score every fact against the question. Key words are matched against all the question's words, so
       a key like "how many years" still works although "how" is a stop word for everything else. */
    var match = function (q) {
      var all = split(q), qw = words(q);
      return (S.facts || []).map(function (f) {
        var score = 0;
        f.keys.forEach(function (k) {
          var weak = k.charAt(0) === "~", parts = split(weak ? k.slice(1) : k);
          var pool = parts.some(function (p) { return stop.indexOf(p) > -1; }) ? all : qw;
          if (parts.length && parts.every(function (p) { return pool.some(function (w) { return same(w, p); }); })) score += weak ? parts.length / 2 : parts.length;
        });
        return { f: f, score: score };
      });
    };
    var text = function (f) { return f.use ? f.use.split(".").reduce(function (o, k) { return o && o[k]; }, S) : f.a; };
    // The best score wins and the earlier fact wins a tie, except that one service beats the list of all of them.
    var answer = function (q) {
      var facts = S.facts || [], scored = match(q), best = null, n = words(q).length;
      /* A one-word question ("projects") can be answered by a weak key; longer ones need a full point. */
      /* Requests for something else entirely ("write me a poem about spreadsheets") get the dead end, whatever
         words they share with an answer. So do requests for advice or an opinion ("should I get a PMP"), unless
         the best answer is about working with Kwame ("should I use the contact form"). */
      var off = /\b(write|compose|sing) me\b(?!.*\b(quote|proposal|estimate)\b)|^\s*translate\b|\bstock price\b/i.test(q);
      var advice = /\bshould i (get|go|learn|take|study|do|become|switch|quit|use|try)\b|\byou recommend\b|\bwhat advice\b|\bwhich is better\b|\bwhat do (you|u) think (of|about)\b/i.test(q);
      /* A question that names a past employer is about Kwame's work there, not about a service for sale. */
      var past = /\b(givedirectly|give directly|nlacrc|regional center|fierce)\b/i.test(q);
      if (!off) scored.forEach(function (s) {
        if (past && /^(svc-.*|services)$/.test(s.f.id)) return;
        if (s.score >= (n === 1 ? 0.5 : 1) && (!best || s.score > best.score || (s.score === best.score && best.f.id === "services" && /^svc-/.test(s.f.id)))) best = s;
      });
      if (best && advice && !/^(contact|services|rates|remote|svc-.*)$/.test(best.f.id)) { best = null; off = true; }
      if (best) return text(best.f);
      /* Nothing but small words ("who are you", "what do you do") and no key for them: the introduction. */
      if (!n && !off && facts.length) return text(facts[0]);
      /* No answer: suggest three topics, starting with any that came close. */
      var near = scored.filter(function (s) { return s.score > 0 && s.f.topic; }).sort(function (a, b) { return b.score - a.score; }).map(function (s) { return s.f.topic; });
      var rest = facts.filter(function (f) { return f.topic && near.indexOf(f.topic) < 0; }).map(function (f) { return f.topic; }).sort(function () { return Math.random() - 0.5; });
      var t = near.concat(rest).slice(0, 3);
      return "I don't have that on file. Try asking about " + t[0] + ", " + t[1] + ", or " + t[2] + ". Or type open contact to ask Kwame directly.";
    };
  }

  if (page === "home") {
    var svc = $("#svc");
    if (svc && S.services) svc.innerHTML = homeSvc.map(function (s) {
      return '<li><a href="services.html#' + slug(s.name) + '">' + esc(s.name) + "</a></li>";
    }).join("");
    var hproj = $("#hproj");
    if (hproj && S.projects) hproj.innerHTML = homeProj.map(function (p) {
      return '<li><a href="projects.html#' + slug(p.name) + '">' + esc(p.name) + "</a></li>";
    }).join("");
    if (S.projects) $("#pcount").textContent = S.projects.length + " items";


    /* Site window: arrow keys */
    var files = $$("#files a");
    var fl = arrowList(files.length, function (c) {
      files.forEach(function (a, j) { a.classList.toggle("cur", j === c); });
    }, function (c) { files[c].click(); }, $("#files"));
    files.forEach(function (a, j) {
      a.addEventListener("mouseenter", function () { fl.go(j); });
      a.addEventListener("focus", function () { fl.go(j); });
    });

    /* Design folder */
    /* The first six design pieces, each a small picture under its short name ("Fig. 1" from "Fig. 1: Searches for ...") */
    if (S.design) {
      $("#folder").innerHTML = S.design.slice(0, 6).map(function (d) {
        var name = d.title.split(":")[0];
        return '<a href="design.html">' + (d.image ? '<i class="pic"><img src="' + esc(d.image) + '" alt="" loading="lazy"' + (d.w && d.h ? ' width="' + d.w + '" height="' + d.h + '"' : "") + "></i>"
          : '<i class="' + (d.tone === "k" ? "k" : "") + '" aria-hidden="true">' + esc(d.glyph || "") + "</i>") + esc(name) + "</a>";
      }).join("");
      var pieces = S.design.length + (S.design.length === 1 ? " piece" : " pieces");
      ["#dcount", "#dfiles"].forEach(function (q) { var e = $(q); if (e) e.textContent = pieces; });
    }

    /* Swatches: the accent color, remembered */
    var colors = [["#ffe24a", "Yellow"], ["#c9b3ec", "Lavender"], ["#a9c8ee", "Sky"], ["#f1c3e8", "Orchid"], ["#d99a6c", "Clay"], ["#cfd3d8", "Silver"]];
    var current = accentNow();
    var swatches = $("#sw");
    swatches.innerHTML = colors.map(function (c) {
      return '<button type="button" style="--c:' + c[0] + '" data-c="' + c[0] + '" aria-label="' + c[1] + '" aria-pressed="' + (c[0] === current) + '"></button>';
    }).join("");
    swatches.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      setAccent(b.dataset.c);
    });

    /* Terminal */
    var tout = $("#tout"), ti = $("#ti"), pages = PAGES;
    /* On a phone the terminal says so, and it leads with question buttons instead of a hint. */
    var place = function () { return phone.matches ? "phone" : "desktop"; };
    var tip = function () {
      if (!S.tips || !S.tips.length) return;
      var tp = document.createElement("p"); tp.className = "tip";
      tp.textContent = S.tips[Math.floor(Math.random() * S.tips.length)];
      tout.appendChild(tp); tout.scrollTop = 1e6;
    };
    var asked = 0, tipped = !phone.matches;
    if (phone.matches) $("p", tout).innerHTML = "This is Kwame's phone. Ask me about them: tap a question below, or type your own.";
    else tip();
    var say = function (t) { var p = document.createElement("p"); p.innerHTML = t; tout.appendChild(p); tout.scrollTop = 1e6; };
    /* A near miss on a command ("hlep", "opne contact", "trogdr") gets a suggestion instead of the dead end. */
    var cmds = ["help", "ls", "open", "clear", "cat"].concat(S.secrets || []);
    var nearCmd = function (v) {
      var w = v.toLowerCase().split(/\s+/), best = null;
      if (w.length > 2 || w[0].length < 3) return null;
      cmds.forEach(function (c) { if (!best && c.length > 2 && (edits(w[0], c) === 1 || (w.length === 1 && edits(v.toLowerCase(), c) === 1))) best = c; });
      if (!best) return null;
      if (best === "open" || best === "cat") best += w[1] ? " " + w[1] : "";
      return best;
    };
    /* "Type open contact" in an answer becomes a link, so nobody has to type it. */
    var linked = function (t) { return openLinks(t, ""); };
    /* Hidden commands this visitor has found, for this visit. The phone's App Library lists them. */
    var foundList = function () { try { return JSON.parse(sessionStorage.getItem("found") || "[]"); } catch (e) { return []; } };
    var markFound = function (v) {
      var k = v.toLowerCase().replace(/[!.?]+$/, "").trim(), f = foundList();
      if ((S.secrets || []).indexOf(k) < 0 || f.indexOf(k) > -1) return;
      f.push(k); try { sessionStorage.setItem("found", JSON.stringify(f)); } catch (e) { return; }
      var all = S.secrets.length;
      toast(f.length >= all ? "All " + all + " hidden commands found. Type achievements." : "Hidden command found: " + k + ". " + f.length + " of " + all + ".");
    };
    /* What has been typed this visit, oldest first. The up and down arrows walk through it, history
       prints it, !! runs the last one again, and !3 runs the third. It lasts until the tab closes. */
    var typed = []; try { typed = JSON.parse(sessionStorage.getItem("typed") || "[]"); } catch (e) {}
    if (!Array.isArray(typed)) typed = [];
    var typedAt = typed.length, draft = "";
    var remember = function (v) {
      if (typed[typed.length - 1] !== v) typed.push(v.slice(0, 200));
      typed = typed.slice(-50); typedAt = typed.length; draft = "";
      try { sessionStorage.setItem("typed", JSON.stringify(typed)); } catch (e) {}
    };
    var run = function (v) {
      var w = v.toLowerCase().split(/\s+/);
      if (!v) return;
      var bang = /^!(!|\d+)$/.exec(v);
      if (bang) {
        var again = bang[1] === "!" ? typed[typed.length - 1] : typed[+bang[1] - 1];
        if (!again) { say("<b>kwame $</b> " + esc(v)); say(bang[1] === "!" ? "Nothing to repeat yet." : "No command number " + esc(bang[1]) + ". Type history to see them."); return; }
        v = again; w = v.toLowerCase().split(/\s+/);
      }
      remember(v);
      markFound(v);
      var ran = 0; try { ran = (+sessionStorage.getItem("ran") || 0) + 1; sessionStorage.setItem("ran", ran); } catch (e) {}
      if (ran >= 25) award("typed25");
      say("<b>kwame $</b> " + esc(v));
      /* less, more, head, tail, and bat read a file the same way cat does */
      var reader = /^(less|more|head|tail|bat)$/.test(w[0]) ? w[0] : "cat";
      if (reader !== "cat") { w = ["cat", w[w.length - 1] === w[0] ? "" : w[w.length - 1]]; }
      /* ls projects and cat projects/<name> are answered with the other commands, further down */
      if (/^(ls projects\/?|(cat|less|more|head|tail|bat) projects\/.+)$/i.test(v) && egg(v)) { /* answered */ }
      else if (/^(help (--all|-a|all)|man|commands)$/i.test(v)) say("<b>Ask</b>\nAnything about Kwame, in plain words\n<b>Pages</b>\nls, open &lt;page&gt;, cd &lt;page&gt;, tree, pwd\n<b>Files</b>\nls -a, cat humans.txt, ls projects,\ncat projects/&lt;name&gt;\n<b>Clock</b>\ndate, cal\n<b>Look</b>\ntheme dark, theme light, color &lt;name&gt;,\ncard, controls\n<b>Shell</b>\nhistory, !!, !3, echo, env, clear, exit\n<b>Keys</b>\nUp and down: earlier commands\nTab: finish a word\nShift and arrows on a \u00d7: move a window\n<b>Hidden</b>\nA good many. cat .secrets names a few,\nsecret gives a hint, and achievements\ncounts what you've found.");
      else if (w[0] === "help") say("This is Kwame's " + place() + ". Ask me about them in plain words, for example: what did Kwame do at GiveDirectly? What do they build? Commands: ls, open &lt;page&gt;, clear. For the rest, type help --all.");
      else if (w[0] === "ls" && (w[1] === "-a" || w[1] === "-la" || w[1] === "-al")) say(".  ..  .secrets  " + pages.map(function (p) { return p + ".html"; }).join("  ") + "  humans.txt");
      else if (w[0] === "ls") say(pages.map(function (p) { return p + ".html"; }).join("  ") + "  humans.txt");
      else if (/^(nano|vim|vi|emacs|edit)$/.test(w[0])) say(esc(w[0]) + ": " + esc(w[1] || "file") + " is read-only. You can look, but you can't touch.");
      else if (w[0] === "cat" && w[1] === ".secrets") say("Things this terminal understands that help won't tell you:\n" + (S.secrets || []).join(", ") + "\n...and a few more.");
      else if (w[0] === "cat" && w[1] === "humans.txt") {
        /* the real file at the top of the site, read fresh each time */
        fetch("humans.txt").then(function (r) { if (!r.ok) throw 0; return r.text(); })
          .then(function (text) { say(esc(text.trim())); })
          .catch(function () { say(reader + ": humans.txt: it is there, but it would not open just now. Try again in a moment."); });
      }
      else if (w[0] === "cat") say(reader + ": " + esc(w[1] || "") + ": No such file. Try ls -a.");
      else if (w[0] === "open" && pages.indexOf(w[1]) > -1) { say("Opening " + w[1] + "..."); location.href = w[1] + ".html"; }
      else if (w[0] === "open") say("No page called " + esc(w[1] || "") + ". Try ls.");
      else if (w[0] === "cd" && pages.indexOf((w[1] || "").replace(/^\.?\//, "").replace(/(\.html|\/)$/, "")) > -1) { var dir = w[1].replace(/^\.?\//, "").replace(/(\.html|\/)$/, ""); say("Opening " + dir + "..."); location.href = dir + ".html"; }
      else if (w[0] === "cd" && (!w[1] || /^(\.\.?\/?|~\/?|\/|home)$/.test(w[1]))) say("You're already home.");
      else if (w[0] === "cd") say("cd: " + esc(w[1]) + ": No such page. Try ls.");
      else if (v.toLowerCase() === "pwd") say("/");
      else if (v.toLowerCase() === "history") say(typed.map(function (c, i) { return (i < 9 ? " " : "") + (i + 1) + "  " + esc(c); }).join("\n"));
      else if (w[0] === "clear") tout.innerHTML = "";
      else if (!egg(v)) {
        var ans = answer(v), guess = ans.indexOf("I don't have that on file") === 0 ? nearCmd(v) : null;
        say(guess ? "No command called " + esc(w[0]) + ". Did you mean <b>" + esc(guess) + "</b>?" : linked(ans));
      }
      /* The hint a phone skipped at the start arrives after a few questions */
      if (!tipped && ++asked === 3) { tipped = true; tip(); }
    };
    $("#tf").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = ti.value.trim(); ti.value = "";
      run(v);
    });
    /* Up and down walk through what was typed. Tab finishes a command, a page name, or a file name:
       one match is filled in, several are listed. Tab only holds the keyboard while it has something
       to finish, so pressing it again moves on to the next control as usual. Hidden commands are
       finished only once this visitor has found them. */
    var tabbed = null;
    var finish = function (v) {
      var parts = v.split(/\s+/), first = parts[0].toLowerCase(), last = parts[parts.length - 1].toLowerCase(), pool;
      if (parts.length === 1) pool = ["help", "ls", "open", "cd", "cat", "clear", "history", "pwd", "date", "cal", "tree", "theme", "env", "color", "achievements", "secret"].concat(foundList());
      else if (parts.length === 2 && (first === "open" || first === "cd")) pool = pages;
      else if (parts.length === 2 && first === "theme") pool = ["dark", "light"];
      else if (parts.length === 2 && first === "color") pool = ["yellow", "lavender", "sky", "orchid", "clay", "silver", "reset"];
      else if (parts.length === 2 && first === "ls") pool = ["projects"];
      else if (parts.length === 2 && /^(cat|less|more|head|tail|bat)$/.test(first)) pool = ["humans.txt"].concat(last.charAt(0) === "." ? [".secrets"] : [], (S.projects || []).map(function (p) { return "projects/" + slug(p.name); }));
      else return null;
      var hits = pool.filter(function (c) { return last && c.indexOf(last) === 0; });
      if (!hits.length) return null;
      var common = hits[0];
      hits.forEach(function (h) { while (h.indexOf(common) !== 0) common = common.slice(0, -1); });
      var takesMore = parts.length === 1 && /^(open|cd|cat|theme|color)$/.test(hits[0]);
      return { value: parts.slice(0, -1).concat([common]).join(" ") + (hits.length === 1 && takesMore ? " " : ""), hits: hits };
    };
    ti.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if ((e.key === "ArrowUp" || e.key === "ArrowDown") && typed.length) {
        if (typedAt === typed.length) draft = ti.value;
        typedAt = Math.max(0, Math.min(typed.length, typedAt + (e.key === "ArrowUp" ? -1 : 1)));
        ti.value = typedAt === typed.length ? draft : typed[typedAt];
        e.preventDefault();
        ti.dispatchEvent(new Event("input"));
        try { ti.setSelectionRange(ti.value.length, ti.value.length); } catch (err) {}
      } else if (e.key === "Tab" && !e.shiftKey && ti.value.trim() && ti.selectionStart === ti.value.length) {
        var done = finish(ti.value.replace(/^\s+/, ""));
        if (!done || (done.value === ti.value && (done.hits.length === 1 || tabbed === ti.value))) { tabbed = null; return; }
        e.preventDefault();
        if (done.value !== ti.value) { ti.value = done.value; ti.dispatchEvent(new Event("input")); }
        if (done.hits.length > 1) { say(done.hits.map(esc).join("  ")); tabbed = ti.value; }
      }
    });
    /* Question buttons: tap one to ask it. The keyboard stays down, and a used button leaves the row. */
    var asks = $("#asks");
    if (asks && S.asks && S.asks.length) {
      var fill = function () { asks.innerHTML = S.asks.map(function (q) { return '<button type="button">' + esc(q) + "</button>"; }).join(""); };
      fill();
      asks.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        e.stopPropagation();
        var q = b.textContent; b.remove(); if (!asks.children.length) fill();
        asks.scrollLeft = 0; run(q);
      });
    }
    /* Phone: the terminal has its own keyboard, drawn inside the sheet, so the phone's keyboard never
       slides up over the page. Tap the terminal to open it. The button at the end of the prompt line
       switches to the phone's keyboard and back; the choice lasts for the visit. */
    var termEl = $("#term"), tform = $("#tf"), termWin = termEl.closest(".win");
    var nativeKb = false; try { nativeKb = sessionStorage.getItem("nativeKb") === "1"; } catch (e) {}
    var ownKb = function () { return phone.matches && !nativeKb; };
    var tline = document.createElement("span"); tline.className = "tline"; tline.setAttribute("aria-hidden", "true");
    tline.innerHTML = "<span></span><i></i>"; tform.appendChild(tline);
    var kbsw = document.createElement("button"); kbsw.type = "button"; kbsw.className = "kbsw";
    kbsw.innerHTML = '<svg viewBox="0 0 24 16" width="24" height="16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1" y="1" width="22" height="14" rx="2"/><path d="M5 5h1M9 5h1M13 5h1M17 5h1M5 8h1M9 8h1M13 8h1M17 8h1M7 11.5h10"/></svg>';
    tform.appendChild(kbsw);
    var osk = document.createElement("div"); osk.className = "osk"; osk.setAttribute("role", "group"); osk.setAttribute("aria-label", "Terminal keyboard");
    termEl.appendChild(osk);
    var layers = {
      abc: ["qwertyuiop".split(""), "asdfghjkl".split(""), ["123"].concat("zxcvbnm".split(""), ["del"]), ["hide", "up", "tab", "space", ".", "return"]],
      num: ["1234567890".split(""), "-/:;()$&@".split(""), ["abc"].concat([".", ",", "?", "!", "'", "\"", "+"], ["del"]), ["hide", "?", "space", ".", "return"]]
    };
    var names = { del: "Delete", space: "Space", "return": "Return", hide: "Hide the keyboard", "123": "123, numbers and symbols", abc: "abc, letters", up: "Earlier command", tab: "tab, finish the word" };
    var faces = { del: "\u232b\ufe0e", space: "space", "return": "return", hide: "\u25be", "123": "123", abc: "abc", up: "\u2191\ufe0e", tab: "tab" };
    var drawKeys = function (which) {
      osk.innerHTML = layers[which].map(function (row, r) {
        return '<div class="r r' + r + '">' + row.map(function (k) {
          return '<button type="button" data-k="' + esc(k) + '"' + (k.length > 1 ? ' class="fn k-' + k + '" aria-label="' + names[k] + '"' : "") + ">" + esc(faces[k] || k) + "</button>";
        }).join("") + "</div>";
      }).join("");
    };
    drawKeys("abc");
    var syncLine = function () { tline.firstChild.textContent = ti.value; tline.scrollLeft = 1e5; };
    var setKb = function (on) { termWin.classList.toggle("kb", !!on && ownKb()); tout.scrollTop = 1e6; };
    var kbMode = function () {
      termWin.classList.toggle("ownkb", ownKb());
      kbsw.setAttribute("aria-label", nativeKb ? "Switch to the terminal's own keyboard" : "Switch to your phone's keyboard");
      kbsw.setAttribute("aria-pressed", !nativeKb);
      if (ownKb()) ti.setAttribute("inputmode", "none"); else ti.removeAttribute("inputmode");
      if (!ownKb()) setKb(false);
    };
    kbMode();
    if (phone.addEventListener) phone.addEventListener("change", kbMode);
    /* The prompt is a label for the real input. With the terminal's own keyboard, tapping it opens that keyboard instead. */
    var plabel = $('label[for="ti"]', tform);
    if (plabel) plabel.addEventListener("click", function (e) { if (ownKb()) e.preventDefault(); });
    ti.addEventListener("input", syncLine);
    kbsw.addEventListener("click", function (e) {
      e.stopPropagation();
      nativeKb = !nativeKb; try { sessionStorage.setItem("nativeKb", nativeKb ? "1" : "0"); } catch (err) {}
      kbMode(); syncLine();
      if (nativeKb) ti.focus(); else { ti.blur(); setKb(true); }
    });
    var enter = function () { var v = ti.value.trim(); ti.value = ""; syncLine(); run(v); };
    var press = function (k) {
      if (k === "return") enter();
      else if (k === "del") ti.value = ti.value.slice(0, -1);
      else if (k === "hide") { setKb(false); hidAt = Date.now(); }
      else if (k === "123" || k === "abc") drawKeys(k === "123" ? "num" : "abc");
      /* History and finishing a word: the same code a real keyboard's Up and Tab keys reach */
      else if (k === "up" || k === "tab") {
        try { ti.setSelectionRange(ti.value.length, ti.value.length); } catch (err) {}
        ti.dispatchEvent(new KeyboardEvent("keydown", { key: k === "up" ? "ArrowUp" : "Tab", bubbles: true, cancelable: true }));
      }
      else if (ti.value.length < 200) ti.value += k === "space" ? " " : k;
      syncLine();
    };
    /* Keys answer on touch-down, and Delete repeats while held */
    var hidAt = 0, held = null, stopHeld = function () { clearTimeout(held); clearInterval(held); held = null; };
    osk.addEventListener("pointerdown", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      e.preventDefault(); stopHeld();
      var k = b.dataset.k;
      /* Hide waits for the click: hiding on touch-down would hand the rest of the tap to whatever is underneath */
      if (k === "hide") return;
      press(k);
      if (navigator.vibrate) try { navigator.vibrate(4); } catch (err) {}
      if (k === "del") held = setTimeout(function () { held = setInterval(function () { press("del"); }, 70); }, 380);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) { osk.addEventListener(ev, stopHeld); });
    /* Keys reached with a screen reader or a switch arrive as clicks with no pointer */
    osk.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && (e.detail === 0 || b.dataset.k === "hide")) press(b.dataset.k); });
    /* A real keyboard (Bluetooth, or a test) still types while the terminal's own keyboard is in use */
    addEventListener("keydown", function (e) {
      if (!ownKb() || !termWin.classList.contains("sheet") || e.metaKey || e.ctrlKey || e.altKey || e.target.matches("input, textarea")) return;
      /* On a button or a link, Enter and Space press it, unless a question is half typed */
      var ctl = e.target.closest ? e.target.closest("button, a") : null;
      if (ctl && (e.key === "Enter" || e.key === " ") && (!ti.value || ctl.closest(".osk"))) return;
      if (e.key === "Enter") { enter(); e.preventDefault(); }
      else if (e.key === "Backspace") { press("del"); e.preventDefault(); }
      else if (e.key.length === 1) { press(e.key === " " ? "space" : e.key); e.preventDefault(); }
    });
    termEl.addEventListener("click", function (e) {
      if (e.target.closest("a, button")) return;
      /* the tap that hid the keyboard can land on the terminal underneath: don't let it reopen it */
      if (ownKb()) { if (Date.now() - hidAt > 450) setKb(true); } else ti.focus();
    });

    /* Windows: drag by the title bar, minimize to the dock, restore from it */
    var z = 10, dock = $("#dock"), desk = $(".desk");
    /* Keep a window's bottom edge inside the desktop so the page never scrolls on a laptop screen. */
    var placed = [];
    var fit = function (w) {
      if (stacked() || w.classList.contains("min") || w.hasAttribute("data-moved") || placed.indexOf(w) > -1) return;
      w.style.top = "";
      var bar = $(".taskbar"), limit = bar ? bar.getBoundingClientRect().top : innerHeight;
      var room = limit - desk.getBoundingClientRect().top - 28;
      if (w.offsetTop + w.offsetHeight > room) w.style.top = Math.max(8, room - w.offsetHeight) + "px";
    };
    /* The column under the name: Projects, then Message. On a tall screen they stack. Where both will not fit,
       Projects keeps the column and Message becomes a small window between the portrait and Services.
       Where even Projects will not fit, it shows three rows. A window the visitor has moved or minimized is left alone. */
    var win = function (n) { return $('.desk .win[aria-label="' + n + '"]'); };
    var colP = win("Projects"), colM = win("Message");
    var column = function () {
      placed = [];
      if (!colP || !colM) return;
      var free = function (w) { return !w.classList.contains("min") && !w.hasAttribute("data-moved"); };
      if (!colP.hasAttribute("data-moved")) { colP.style.top = ""; colP.classList.remove("short", "away"); }
      if (!colM.hasAttribute("data-moved")) { colM.style.top = colM.style.left = colM.style.width = ""; colM.classList.remove("slim"); }
      if (stacked() || !free(colP)) return;
      var dt = desk.getBoundingClientRect().top, bar = $(".taskbar"), room = (bar ? bar.getBoundingClientRect().top : innerHeight) - dt - 28;
      var from = $(".hero .lead").getBoundingClientRect().bottom - dt + 14, own = Math.max(colP.offsetTop, from);
      /* Projects as near as it can be to the height it wants, above the floor: whole, then three rows, then put away */
      var placeP = function (want, floor) {
        if (from - 8 + colP.offsetHeight > floor) colP.classList.add("short");
        if (from - 8 + colP.offsetHeight > floor) { colP.classList.add("away"); return; }
        colP.style.top = Math.max(from - 8, Math.min(want, floor - colP.offsetHeight)) + "px"; placed.push(colP);
      };
      if (!free(colM)) { placeP(own, room); return; }
      var pt = own, mt = Math.max(colM.offsetTop, pt + colP.offsetHeight + 12);
      if (mt + colM.offsetHeight > room) { mt = room - colM.offsetHeight; pt = Math.min(pt, mt - 12 - colP.offsetHeight); }
      if (pt >= from) { colP.style.top = pt + "px"; colM.style.top = mt + "px"; placed = [colP, colM]; return; }
      /* The place for the small Message is measured from where the portrait and Services start out, so it is there whether or not they are */
      var at = function (w, v) { return parseFloat(w.style.getPropertyValue("--" + v)) / 100; };
      var po = win("Portrait"), sv = win("Services"), left = (at(po, "x") + at(po, "w")) * desk.clientWidth + 14, width = at(sv, "x") * desk.clientWidth - 14 - left;
      placed.push(colM);
      if (width >= 130) {
        colM.classList.add("slim"); colM.style.left = left + "px"; colM.style.width = width + "px"; colM.style.setProperty("--hf", Math.min(34, Math.floor((width - 34) / 4.7)) + "px"); colM.style.top = at(sv, "y") * desk.clientHeight + "px";
        placeP(from + 12, room);
      } else {
        /* No room for the small Message either: it keeps the foot of the column, over three rows of Projects if they fit, alone if not */
        colP.classList.add("short"); mt = room - colM.offsetHeight; colM.style.top = mt + "px"; placeP(mt, mt - 12);
      }
    };
    var fitAll = function () { column(); $$(".desk .win").forEach(fit); };
    var dragify = function (w, handle) {
      var sx, sy, ox, oy, down = false, moved = false;
      handle.addEventListener("pointerdown", function (e) {
        if (stacked() || e.target.closest(".x")) return;
        down = true; moved = false; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop;
        handle.setPointerCapture(e.pointerId); w.classList.add("drag"); w.style.zIndex = ++z;
      });
      handle.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        w.style.left = ox + dx + "px"; w.style.top = oy + dy + "px"; if (moved) w.setAttribute("data-moved", "1");
      });
      var up = function () { down = false; w.classList.remove("drag"); };
      handle.addEventListener("pointerup", up); handle.addEventListener("pointercancel", up);
    };
    $$(".desk .win").forEach(function (w) {
      dragify(w, $(".tb", w));
      w.addEventListener("pointerdown", function () { if (!w.classList.contains("termwin") || w.classList.contains("sheet")) return; w.style.zIndex = ++z; });
      var x = $(".x", w), title = $(".tb span", w).textContent;
      var minimize = function (focusTab) {
        w.classList.add("min");
        var tab = document.createElement("button");
        tab.type = "button"; tab.innerHTML = "<i aria-hidden=\"true\">" + esc(title.charAt(0)) + "</i><span>" + esc(title.replace("Kwame V. Taylor / ", "")) + "</span>"; tab.setAttribute("aria-label", "Restore " + title);
        tab.addEventListener("click", function () {
          /* a restored window opens at once: the staggered wait is only for the first draw of the page */
          w.classList.remove("min"); w.removeAttribute("data-start"); fitAll(); w.style.zIndex = ++z; w.style.animation = "none"; void w.offsetWidth; w.style.animation = ""; w.style.animationDelay = "0s";
          tab.remove();
          $(".x", w).focus();
          if (!$("button", dock)) award("windows");
        });
        dock.appendChild(tab); if (focusTab) { tab.focus(); fitAll(); }
      };
      x.addEventListener("click", function () { minimize(true); });
      /* Moving a window without a mouse: with its × focused, Shift and an arrow key nudge it. It stays on the desktop. */
      if (!stacked()) x.title = "Minimize. Shift and the arrow keys move this window.";
      x.addEventListener("keydown", function (e) {
        if (!e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || stacked() || !/^Arrow(Up|Down|Left|Right)$/.test(e.key)) return;
        e.preventDefault();
        var nx = w.offsetLeft + (e.key === "ArrowLeft" ? -24 : e.key === "ArrowRight" ? 24 : 0), ny = w.offsetTop + (e.key === "ArrowUp" ? -24 : e.key === "ArrowDown" ? 24 : 0);
        w.style.left = Math.max(60 - w.offsetWidth, Math.min(desk.clientWidth - 60, nx)) + "px";
        w.style.top = Math.max(0, Math.min(desk.clientHeight - 40, ny)) + "px";
        w.setAttribute("data-moved", "1"); w.style.zIndex = ++z;
      });
      if (w.dataset.start === "min") { minimize(false); w.style.animation = "none"; }
    });
    /* Show desktop, at the far end of the taskbar: one click tucks every open window into the dock,
       and the next brings back the ones it tucked away. */
    var showDesk = $("#showdesk"), tucked = [];
    if (showDesk) showDesk.addEventListener("click", function () {
      if (tucked.length) {
        tucked.forEach(function (name) { var tab = $('#dock button[aria-label="Restore ' + name + '"]'); if (tab) tab.click(); });
        tucked = [];
      } else {
        /* Listed first: putting one window away can make room for another to come back */
        $$(".desk .win").filter(function (w) { return !w.classList.contains("min") && (w.offsetParent || w.classList.contains("away")); }).forEach(function (w) {
          tucked.push($(".tb span", w).textContent); $(".x", w).click();
        });
      }
      showDesk.setAttribute("aria-pressed", tucked.length > 0);
      showDesk.setAttribute("aria-label", tucked.length ? "Bring the windows back" : "Show desktop");
      showDesk.focus();
    });
    addEventListener("resize", function () {
      if (stacked()) $$(".desk .win").forEach(function (w) { w.style.left = ""; w.style.top = ""; w.removeAttribute("data-moved"); });
      fitAll();
    });
    fitAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);


    /* ===== Phones: a lock screen, then a widget home screen. Toys open as bottom sheets. ===== */
    var sheets = [], dim = document.createElement("div");
    dim.className = "phdim"; desk.appendChild(dim);
    var openSheet = function (w, restoring) {
      if (!w || w.classList.contains("sheet")) return;
      w.classList.remove("closing"); w.style.transform = "";
      w.sheetFrom = document.activeElement;
      w.classList.add("sheet"); w.style.zIndex = 70 + sheets.length; sheets.push(w);
      dim.classList.add("on"); document.body.classList.add("sheetopen");
      if (!restoring) { try { history.pushState({ sheet: w.getAttribute("aria-label") }, ""); } catch (e) {} }
      var x = $(".tb .x", w); if (x) x.focus();
      /* The terminal opens with its own keyboard already up: nothing to tap first, and no jump in height afterward */
      if (w === termWin && ownKb()) setKb(true);
    };
    var afterVideo = null;
    var closeTop = function () {
      var w = sheets.pop(); if (!w) return;
      if (w.id === "rick" && afterVideo) { var go = afterVideo; afterVideo = null; setTimeout(go, 260); }
      w.classList.remove("kb");
      w.classList.add("closing");
      /* the video is made new each time it opens: closing its sheet takes it away, so it cannot play on out of sight */
      setTimeout(function () { w.classList.remove("sheet", "closing"); w.style.zIndex = ""; w.style.transform = ""; if (w.id === "rick") w.remove(); }, reduce ? 0 : 200);
      if (!sheets.length) { dim.classList.remove("on"); document.body.classList.remove("sheetopen"); }
      /* Hand the keyboard back to whatever opened the sheet */
      var from = w.sheetFrom; w.sheetFrom = null;
      if (from && from !== document.body && document.contains(from) && w.contains(document.activeElement)) { try { from.focus({ preventScroll: true }); } catch (e) {} }
    };
    /* Once per visit, after the first unlock: a banner saying the site is a full desktop on a computer.
       It waits until nothing else is open, leaves on its own after a while, and can be swiped away. */
    var noteTimer, noteIn = function (ms) { clearTimeout(noteTimer); noteTimer = setTimeout(deskNote, ms); };
    var deskNote = function () {
      var seen = false; try { seen = sessionStorage.getItem("deskNote") === "1"; } catch (e) {}
      if (seen || !phone.matches || $(".phnote")) return;
      if (sheets.length || $(".msheet.on, .cc.on") || document.body.classList.contains("locked")) { noteIn(1000); return; }
      try { sessionStorage.setItem("deskNote", "1"); } catch (e) {}
      var n = document.createElement("section"); n.className = "phnote nt"; n.setAttribute("role", "status"); n.setAttribute("aria-label", "A note about this site");
      n.innerHTML = "<header role=\"none\"><i>" + (S.portrait ? portraitTag("40px", 'width="40" height="50" alt=""') : "K") + "</i>Kwame V. Taylor<em>now</em></header><b>Best on a computer</b>" +
        "<p>You're on the phone version. On a computer this site is a full desktop, with windows to drag, a bigger terminal, and more hidden in it.</p>" +
        '<div class="acts"><button type="button" data-n="send">Send myself the link</button><button type="button" data-n="ok">Got it</button></div>';
      document.body.appendChild(n);
      var timer, gone = function () { clearTimeout(timer); n.classList.add("out"); setTimeout(function () { n.remove(); releaseToasts(); }, reduce ? 0 : 300); };
      var hold = function (ms) { clearTimeout(timer); timer = setTimeout(gone, ms); };
      hold(12000);
      n.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.n === "ok") { gone(); return; }
        var url = location.href.split(/[?#]/)[0], done = function (t) { b.textContent = t; hold(2500); };
        clearTimeout(timer);
        if (navigator.share) navigator.share({ title: document.title, url: url }).then(function () { done("Sent"); }, function () { hold(6000); });
        else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { done("Link copied"); }, function () { done(url.replace(/^https?:\/\//, "")); });
        else done(url.replace(/^https?:\/\//, ""));
      });
      /* swipe up to dismiss */
      var ny = null;
      n.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; ny = e.clientY; n.classList.add("dragging"); });
      n.addEventListener("pointermove", function (e) { if (ny === null) return; n.style.transform = "translateY(" + Math.min(0, e.clientY - ny) + "px)"; });
      var nend = function (e) { if (ny === null) return; var dy = e.clientY - ny; ny = null; n.classList.remove("dragging"); n.style.transform = ""; if (dy < -30) gone(); };
      n.addEventListener("pointerup", nend); n.addEventListener("pointercancel", nend);
    };
    addEventListener("popstate", function () { if (sheets.length) closeTop(); });
    /* Close every sheet at once (locking, or the screen turning), and take their entries out of the history
       so the back button has no dead presses left in it */
    var closeAll = function () {
      var n = sheets.length; while (sheets.length) closeTop();
      if (n && history.state && history.state.sheet) { try { history.go(-n); } catch (e) {} }
    };
    var sheetBack = function () { if (history.state && history.state.sheet) history.back(); else closeTop(); };
    dim.addEventListener("click", function (e) { if (e.target === dim) sheetBack(); });
    var wireApp = function (w) {
      if (w.hasAttribute("data-sheet")) return; w.setAttribute("data-sheet", "1");
      var x = $(".tb .x", w), tb = $(".tb", w);
      if (x) x.addEventListener("click", function (e) { if (!phone.matches) return; e.stopImmediatePropagation(); sheetBack(); }, true);
      /* drag the title bar down to close */
      var sy = null;
      tb.addEventListener("pointerdown", function (e) { if (!phone.matches || !w.classList.contains("sheet") || e.target.closest("button")) return; sy = e.clientY; w.classList.add("dragging"); tb.setPointerCapture(e.pointerId); });
      tb.addEventListener("pointermove", function (e) { if (sy === null) return; w.style.transform = "translateY(" + Math.max(0, e.clientY - sy) + "px)"; });
      var end = function (e) { if (sy === null) return; var dy = e.clientY - sy; sy = null; w.classList.remove("dragging"); if (dy > 90) sheetBack(); else w.style.transform = ""; };
      tb.addEventListener("pointerup", end); tb.addEventListener("pointercancel", end);
    };
    /* App Library, phones only: every page, every extra, and the hidden commands found so far.
       It is a plain list in a window, like the Site window on a computer. */
    var lib = document.createElement("section");
    lib.className = "win phapp"; lib.setAttribute("aria-label", "App Library");
    lib.innerHTML = '<div class="tb"><span>App Library</span><button class="x" type="button" aria-label="Close App Library">×</button></div><div class="lib" id="lib"></div><div class="st"><span id="libn"></span></div>';
    desk.appendChild(lib);
    /* Maps, phones only: a sketch of the coast with a pin on Los Angeles, and what the site says about remote work.
       It lives in the App Library; the home screen has no room for a fifth icon. */
    var maps = document.createElement("section");
    maps.className = "win phapp"; maps.setAttribute("aria-label", "Maps");
    var remote = (S.facts || []).filter(function (f) { return f.id === "remote"; })[0];
    maps.innerHTML = '<div class="tb"><span>Maps</span><button class="x" type="button" aria-label="Close Maps">×</button></div><div class="maps">' +
      '<svg viewBox="0 0 360 230" role="img" aria-label="A sketch map of the Los Angeles coast with a pin on the city"><defs><pattern id="mapsea" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" opacity=".3"/></pattern><pattern id="mapgrid" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M0 0H22M0 0V22" fill="none" stroke="currentColor" stroke-width="1" opacity=".16"/></pattern></defs><rect width="360" height="230" fill="url(#mapgrid)"/><path class="sea" d="M0 62C38 54 82 60 112 76C138 92 142 124 152 148C154 172 136 184 152 203C172 214 192 199 218 204L360 219V230H0Z"/><path d="M0 62C38 54 82 60 112 76C138 92 142 124 152 148C154 172 136 184 152 203C172 214 192 199 218 204L360 219V230H0Z" fill="url(#mapsea)"/><path d="M0 62C38 54 82 60 112 76C138 92 142 124 152 148C154 172 136 184 152 203C172 214 192 199 218 204L360 219" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M138 34l13-11 10 8 14-15 13 13 15-12 15 11 13-9 13 11 15-12 14 11 15-9 14 10 14-8 16 10" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" opacity=".55"/><path d="M96 0C120 44 168 88 214 104C262 120 316 118 360 106M214 0C210 40 212 76 214 104C216 140 208 176 200 203M112 76C150 92 186 100 214 104C254 110 300 150 360 168" fill="none" stroke="currentColor" stroke-width="2.2" opacity=".5"/><text x="22" y="150" class="mt">Pacific</text><text x="22" y="168" class="mt">Ocean</text><g class="pin"><path d="M214 104c-9-12-14-20-14-27a14 14 0 0 1 28 0c0 7-5 15-14 27z"/><circle cx="214" cy="77" r="5"/></g><text x="236" y="82" class="ml">Los Angeles</text></svg>' +
      '<div class="cap"><h3>Los Angeles, CA</h3><p class="k" id="maptime"></p><p><b>Remote-friendly.</b>' + (remote ? " " + esc(text(remote)) : "") + '</p><a class="go" href="contact.html">Say hello →︎</a></div></div>';
    desk.appendChild(maps);
    var mapTime = function () { $("#maptime").textContent = new Date().toLocaleTimeString("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" }) + " there now"; };
    mapTime(); setInterval(mapTime, 20000);
    var libMore = [["Maps", maps]];
    if ($('.desk .win[aria-label="Achievements"]')) libMore.push(["Achievements", $('.desk .win[aria-label="Achievements"]')]);
    var libPages = [["services.html", "Services"], ["projects.html", "Projects"], ["design.html", "Design work"], ["about.html", "About"], ["contact.html", "Contact"]];
    var libFill = function () {
      var f = foundList(), secrets = S.secrets || [], apps = $$(".phome > .ic").length, got = secrets.filter(function (c) { return f.indexOf(c) > -1; });
      $("#lib").innerHTML =
        "<h3>Pages</h3>" + libPages.map(function (a) { return '<a href="' + a[0] + '"><span>' + a[1] + "</span><small>Page</small></a>"; }).join("") +
        "<h3>Extras</h3>" + $$(".phome > .ic").map(function (b, i) { return '<button type="button" data-app="' + i + '"><span>' + esc($("span", b).textContent) + "</span><small>App</small></button>"; }).join("") +
        libMore.map(function (m, i) { return '<button type="button" data-more="' + i + '"><span>' + m[0] + "</span><small>App</small></button>"; }).join("") +
        "<h3>Hidden</h3>" + got.map(function (c) { return '<button type="button" data-run="' + esc(c) + '"><span>' + esc(c) + "</span><small>Found</small></button>"; }).join("") +
        (got.length < secrets.length ? '<p class="q"><span>' + (secrets.length - got.length) + (got.length ? " more" : " hidden") + "</span><small>Find them in the terminal</small></p>" : "");
      $("#libn").textContent = (libPages.length + apps + libMore.length) + " apps, " + got.length + " of " + secrets.length + " hidden found";
    };
    lib.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-app], button[data-more], button[data-run]"); if (!b) return;
      if (b.dataset.app) { $$(".phome > .ic")[+b.dataset.app].click(); return; }
      if (b.dataset.more) { mapTime(); openSheet(libMore[+b.dataset.more][1]); return; }
      openSheet($('.desk .win[aria-label="Terminal"]')); run(b.dataset.run);
    });
    $$(".desk .win").forEach(wireApp);

    /* Home screen */
    var hero = $(".hero"), home = document.createElement("div");
    home.className = "phome";
    var P = S.projects || [], SV = S.services || [];
    /* The portrait sits in the name card and opens About */
    if (S.portrait) {
      hero.classList.add("hasphoto");
      hero.insertAdjacentHTML("beforeend", '<a class="hphoto" href="about.html">' + portraitTag("130px", 'alt="Portrait of Kwame V. Taylor"') + "<span>About</span></a>");
    }
    home.innerHTML =
      '<div class="wdg w-svc"><h2><span>Services</span><a href="services.html">All ' + SV.length + " →︎</a></h2>" + homeSvc.map(function (s) { return '<a class="s" href="services.html#' + slug(s.name) + '">' + esc(s.name) + "</a>"; }).join("") + "</div>" +
      '<a class="wdg w-proj" href="projects.html"><h2><span>Projects</span><span>All ' + P.length + " →︎</span></h2><p>" + P.slice(0, 2).map(function (p) { return "<span>" + esc(p.name) + "</span>"; }).join("") + (P.length > 2 ? "<em>+ " + (P.length - 2) + " more</em>" : "") + "</p></a>" +
      /* The same widget for a taller phone, which has room to spare: the first four projects that have a headline number.
         site.css shows one widget or the other by the screen's height. */
      '<div class="wdg w-pst"><h2><span>Projects</span><a href="projects.html">All ' + P.length + " →︎</a></h2>" + P.filter(function (p) { return p.stat; }).slice(0, 4).map(function (p) {
        return '<a class="ps" href="projects.html#' + slug(p.name) + '"><b>' + esc(p.stat[0]) + "</b> <small>" + esc(p.stat[1]) + "</small><span>" + esc(p.name) + "</span></a>";
      }).join("") + "</div>" +
      '<span class="plabel"><span>Extras</span><button type="button" id="allapps">All apps →︎</button></span>';
    var TOYS = [["Terminal", "i-term", "&gt;_"], ["Business card", "i-card", '<picture><source srcset="assets/img/card/front-icon.webp" type="image/webp"><img src="assets/img/card/front.png" width="852" height="480" alt=""></picture>'], ["Swatches", "i-sw", ""], ["Save file", "i-svg", '<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h15l3 3v15H5z"/><path d="M9 5v6h9V5"/><rect x="8.5" y="15" width="11" height="8"/></svg>']];
    TOYS.forEach(function (t) {
      var w = $('.desk .win[aria-label="' + t[0] + '"]'); if (!w) return;
      var bt = document.createElement("button"); bt.type = "button"; bt.className = "ic " + t[1];
      bt.innerHTML = '<i aria-hidden="true">' + t[2] + "</i><span>" + (t[0] === "Business card" ? "Card" : t[0]) + "</span>";
      bt.setAttribute("aria-label", "Open " + t[0]);
      bt.addEventListener("click", function () { openSheet(w); });
      home.appendChild(bt);
    });
    hero.insertAdjacentElement("afterend", home);
    $("#allapps").addEventListener("click", function () { libFill(); openSheet(lib); });
    makeDock(desk);

    if (window.visualViewport) {
      var vv = window.visualViewport, fitKb = function () {
        var r = document.documentElement.style;
        r.setProperty("--vvh", vv.height + "px");
        r.setProperty("--kb", Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px");
        var o = $("#tout"); if (o) o.scrollTop = o.scrollHeight;
      };
      vv.addEventListener("resize", fitKb); vv.addEventListener("scroll", fitKb); fitKb();
    }
    /* Name card star: centered between the longest line of the tagline and the card's right edge */
    var heroEl = $(".hero"), leadEl = $(".hero .lead");
    var placeStar = function () {
      if (!heroEl || !leadEl || !phone.matches) return;
      var rg = document.createRange(); rg.selectNodeContents(leadEl);
      var right = 0; [].forEach.call(rg.getClientRects(), function (q) { right = Math.max(right, q.right); });
      var h = heroEl.getBoundingClientRect(), inner = h.right - parseFloat(getComputedStyle(heroEl).borderRightWidth);
      var ph = $(".hphoto", heroEl); if (ph) inner = ph.getBoundingClientRect().left;
      heroEl.style.setProperty("--sx", ((right + inner) / 2 - h.left) + "px");
    };
    placeStar(); addEventListener("resize", placeStar); if (document.fonts) document.fonts.ready.then(placeStar);
    /* Lock screen: shown once per visit; swipe up (or tap) to unlock */
    var lk = document.createElement("section");
    lk.className = "lockscr"; lk.setAttribute("aria-label", "Lock screen");
    lk.innerHTML =
      '<div class="lk-time"><small id="lkdate"></small><b id="lktime"></b></div><div class="lk-notes">' +
      '<div class="nt"><button type="button" class="nt-top" aria-expanded="false"><header><i>' + (S.portrait ? portraitTag("40px", 'width="40" height="50" alt=""') : "K") + "</i>Kwame V. Taylor<em>now</em></header><b>Hi, I'm Kwame.</b><p>Technical program manager and designer." + '</p></button><div class="more"><div class="tb">About</div><div class="bio">' + (S.portrait ? portraitTag("64px", 'alt=""') : "") + "<span>Technical program manager, PMP, in Los Angeles. I build programs, data systems, and tools, and I design logos and identities.</span></div><a class=\"go\" href=\"about.html\">About Kwame →︎</a></div></div>" +
      '<div class="nt"><button type="button" class="nt-top" aria-expanded="false"><header><i class="svg">' + dockIcons[0][2] + '</i>Services<em>' + SV.length + "</em></header><b>Freelance data and design work</b><p>" + homeSvc.slice(0, 3).map(function (s, i) { return esc(i ? s.name.charAt(0).toLowerCase() + s.name.slice(1) : s.name); }).join(", ") + (SV.length > 3 ? ", and " + (SV.length - 3) + " more" : "") + '.</p></button><div class="more"><div class="tb">Services</div>' + SV.map(function (s) { return '<a class="row" href="services.html#' + slug(s.name) + '"><span>' + esc(s.name) + "</span><span>→︎</span></a>"; }).join("") + '<a class="go" href="services.html">Open Services →︎</a></div></div>' +
      '<div class="nt"><button type="button" class="nt-top" aria-expanded="false"><header><i class="svg">' + dockIcons[1][2] + '</i>Projects<em>' + P.length + "</em></header><b>" + esc((P[0] || {}).name || "Projects") + "</b><p>Plus " + Math.max(0, P.length - 1) + ' more.</p></button><div class="more"><div class="tb">Projects</div>' + P.slice(0, 4).map(function (p) { return '<a class="row" href="projects.html#' + slug(p.name) + '"><span>' + esc(p.name) + "</span><span>→︎</span></a>"; }).join("") + '<a class="go" href="projects.html">Open Projects →︎</a></div></div>' +
      '<a class="nt" href="contact.html" draggable="false"><header><i class="svg">' + dockIcons[3][2] + '</i>Message</header><b>Say hello</b><p>Tap to write to Kwame.</p></a>' +
      '<p class="lk-none" hidden>No notifications</p>' +
      '</div><div class="lk-foot"><button type="button" class="lk-circ" id="lkterm" aria-label="Unlock and open the terminal">&gt;_</button>' +
      '<button type="button" class="lk-unlock" id="lkopen"><span>Swipe up to unlock</span></button>' +
      '<button type="button" class="lk-circ dk" id="lkdark" aria-label="Switch light or dark mode"></button></div>';
    document.body.appendChild(lk);
    var tick2 = function () {
      var now = new Date(), tz = { timeZone: "America/Los_Angeles" };
      $("#lktime").textContent = now.toLocaleTimeString("en-US", { timeZone: tz.timeZone, hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M$/, "");
      $("#lkdate").textContent = now.toLocaleDateString("en-US", { timeZone: tz.timeZone, weekday: "long", month: "long", day: "numeric" });
    };
    tick2(); setInterval(tick2, 15000);
    var unlocked = false; try { unlocked = sessionStorage.getItem("unlocked") === "1"; } catch (e) {}
    /* While locked, nothing behind the lock screen takes the keyboard or a screen reader */
    /* Put the page out of reach while the lock screen is up, and give back only what this took: the closed menu and
       the closed Control Center are out of reach for their own reasons and stay that way. */
    var behind = function (on) {
      [].forEach.call(document.body.children, function (c) {
        if (c === lk || c.tagName === "SCRIPT") return;
        if (on) { if (!c.inert) { c.inert = true; c.setAttribute("data-behind", ""); } }
        else if (c.hasAttribute("data-behind")) { c.inert = false; c.removeAttribute("data-behind"); }
      });
    };
    var unlock = function () {
      /* a short buzz where the phone can make one (Android; iPhones stay silent) */
      if (navigator.vibrate && document.body.classList.contains("locked")) try { navigator.vibrate(12); } catch (e) {}
      try { sessionStorage.setItem("unlocked", "1"); } catch (e) {}
      if (document.body.classList.contains("locked")) award("phone");
      lk.style.transform = ""; document.body.classList.remove("locked"); tint();
      lk.setAttribute("aria-hidden", "true"); lk.inert = true; behind(false);
      /* the first unlock is followed by the note about computers; a notice earned while locked comes after it.
         The note waits six seconds: it covers the name, and a first visitor should read the name first. */
      var noteDue = false; try { noteDue = phone.matches && sessionStorage.getItem("deskNote") !== "1"; } catch (e) {}
      if (!noteDue) releaseToasts();
      noteIn(6000);
    };
    if (phone.matches && !unlocked) { document.body.classList.add("locked"); tint(); behind(true); }
    else { lk.setAttribute("aria-hidden", "true"); lk.inert = true; noteIn(6000); } /* back from another page before the note had its turn */
    /* The lock screen is drawn, so the plain ground that stood in for it (set by the small script in the <head>) can go */
    document.documentElement.classList.remove("prelock");
    $$(".nt", lk).forEach(function (n) {
      if (n.tagName === "A") { n.addEventListener("click", unlock); return; }
      n.addEventListener("click", function (e) {
        if (e.target.closest("a")) { unlock(); return; }
        var was = n.classList.contains("open");
        $$(".nt.open", lk).forEach(function (o) { o.classList.remove("open"); });
        if (!was) n.classList.add("open");
        noteSync();
      });
    });
    /* Swipe a notification sideways to clear it. They all come back the next time the phone locks. */
    /* tell screen readers which notification is open */
    var noteSync = function () { $$(".nt-top", lk).forEach(function (b) { b.setAttribute("aria-expanded", b.parentNode.classList.contains("open")); }); };
    var cleared = function () { $(".lk-none", lk).hidden = $$(".nt:not([hidden])", lk).length > 0; noteSync(); };
    $$(".nt", lk).forEach(function (n) {
      var sx = null, sy = 0, dx = 0, swiping = false, swiped = false;
      n.addEventListener("pointerdown", function (e) { if (e.button) return; sx = e.clientX; sy = e.clientY; dx = 0; swiping = false; });
      n.addEventListener("pointermove", function (e) {
        if (sx === null) return;
        dx = e.clientX - sx;
        if (!swiping) {
          if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - sy) * 1.5) return;
          swiping = true; n.classList.add("swiping");
          try { n.setPointerCapture(e.pointerId); } catch (err) {}
        }
        n.style.transform = "translateX(" + dx + "px)"; n.style.opacity = Math.max(.2, 1 - Math.abs(dx) / n.offsetWidth);
      });
      var swipeEnd = function (e) {
        if (sx === null) return; sx = null;
        if (!swiping) return;
        swiping = false; swiped = true; setTimeout(function () { swiped = false; }, 350);
        n.classList.remove("swiping");
        if (e.type === "pointerup" && Math.abs(dx) > Math.min(110, n.offsetWidth * .3)) {
          n.style.transform = "translateX(" + (dx < 0 ? "-" : "") + "115%)"; n.style.opacity = 0;
          setTimeout(function () { n.hidden = true; n.classList.remove("open"); n.style.transform = n.style.opacity = ""; cleared(); }, reduce ? 0 : 200);
        } else n.style.transform = n.style.opacity = "";
      };
      n.addEventListener("pointerup", swipeEnd); n.addEventListener("pointercancel", swipeEnd);
      /* the tap that ends a swipe is not a tap on the notification */
      n.addEventListener("click", function (e) { if (swiped && e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    });
    $("#lkopen").addEventListener("click", unlock);
    var lockAgain = function () {
      closeAll();
      $$(".nt", lk).forEach(function (o) { o.classList.remove("open"); o.hidden = false; }); cleared();
      lk.removeAttribute("aria-hidden"); lk.inert = false; lk.style.transform = "";
      document.body.classList.add("locked"); tint(); behind(true);
      var first = $("#lkopen"); if (first) first.focus();
      try { sessionStorage.removeItem("unlocked"); } catch (e) {}
    };
    var lb = document.createElement("button"); lb.type = "button"; lb.className = "lockbtn"; lb.setAttribute("aria-label", "Lock the phone");
    lb.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/></svg>';
    lb.addEventListener("click", lockAgain);
    var mbtn = $(".bar .menubtn"); if (mbtn) mbtn.parentNode.insertBefore(lb, mbtn);
    $("#lkterm").addEventListener("click", function () { unlock(); setTimeout(function () { openSheet($('.desk .win[aria-label="Terminal"]')); }, reduce ? 0 : 300); });
    $("#lkdark").addEventListener("click", function () { if (themeBtn) themeBtn.click(); lk.classList.toggle("dk", isDark()); });
    lk.classList.toggle("dk", isDark());
    /* swipe up from the bottom of the lock screen */
    var foot = $(".lk-foot", lk), ly = null;
    var lfrom = null;
    foot.addEventListener("pointerdown", function (e) { if (e.target.closest(".lk-circ")) return; ly = e.clientY; lfrom = e.target; lk.classList.add("dragging"); foot.setPointerCapture(e.pointerId); });
    foot.addEventListener("pointermove", function (e) { if (ly === null) return; lk.style.transform = "translateY(" + Math.min(0, e.clientY - ly) + "px)"; });
    var lend = function (e) {
      if (ly === null) return; var dy = e.clientY - ly; ly = null; lk.classList.remove("dragging");
      /* a plain mouse click on the button: the capture above keeps the click from reaching it */
      var clicked = e.type === "pointerup" && e.pointerType === "mouse" && Math.abs(dy) < 6 && lfrom && lfrom.closest && lfrom.closest("#lkopen");
      if (dy < -innerHeight * .18 || clicked) unlock(); else lk.style.transform = "";
    };
    foot.addEventListener("pointerup", lend); foot.addEventListener("pointercancel", lend);
    addEventListener("keydown", function (e) { if (e.key === "Escape" && sheets.length && phone.matches) sheetBack(); });
    if (phone.addEventListener) phone.addEventListener("change", function () {
      closeAll();
      if (!phone.matches) { document.body.classList.remove("locked"); behind(false); lk.setAttribute("aria-hidden", "true"); lk.inert = true; tint(); }
    });
    /* Coming back to the home screen from another page: the sheet that was open is open again, so Back closes it */
    if (phone.matches && history.state && history.state.sheet) {
      var was = $$(".desk .win").filter(function (w) { return w.getAttribute("aria-label") === history.state.sheet; })[0];
      if (was && !document.body.classList.contains("locked")) { wireApp(was); openSheet(was, true); }
      else { try { history.replaceState(null, ""); } catch (e) {} }
    }

    /* Double-click the Terminal's title bar to make it bigger; double-click again to put it back. */
    var tw = $('section[aria-label="Terminal"]');
    if (tw) $(".tb", tw).addEventListener("dblclick", function (e) {
      if (stacked() || e.target.closest(".x")) return;
      tw.classList.add("anim");
      setTimeout(function () { tw.classList.remove("anim"); }, 260);
      if (tw.hasAttribute("data-big")) {
        var was = JSON.parse(tw.getAttribute("data-big"));
        tw.style.left = was.l; tw.style.top = was.t; tw.style.width = was.w; tw.style.height = was.h;
        tw.removeAttribute("data-big");
        return;
      }
      tw.setAttribute("data-big", JSON.stringify({ l: tw.style.left, t: tw.style.top, w: tw.style.width, h: tw.style.height }));
      var bar = $(".taskbar"), room = (bar ? bar.getBoundingClientRect().top : innerHeight) - desk.getBoundingClientRect().top - 28;
      var W = Math.min(Math.round(desk.clientWidth * .52), 760), H = Math.min(Math.round(room * .72), 560);
      var L = Math.max(16, Math.min(tw.offsetLeft, desk.clientWidth - W - 24)), T = Math.max(8, Math.min(tw.offsetTop, room - H));
      tw.style.width = W + "px"; tw.style.height = H + "px"; tw.style.left = L + "px"; tw.style.top = T + "px";
      tw.style.zIndex = ++z; tw.setAttribute("data-moved", "1");
    });

    /* Hidden commands */
    var restore = function (title) {
      if (phone.matches) { openSheet($('.desk .win[aria-label="' + title + '"]')); return; }
      var t = $('#dock button[aria-label="Restore ' + title + '"]');
      if (t) t.click();
    };
    var loadSave = function () { try { return JSON.parse(sessionStorage.getItem("save2")) || null; } catch (e) { return null; } };
    var storeSave = function (sv) { try { sessionStorage.setItem("save2", JSON.stringify(sv)); } catch (e) {} };
    var mins = function (sec) { var m = Math.floor(sec / 60), s = Math.round(sec % 60); return (m ? m + "m " : "") + s + "s"; };
    var started = Date.now();
    /* Slot 2's class comes from how the visitor has used the site so far */
    var visitorClass = function () {
      var seen = [], ran = 0, fast = null;
      try { seen = JSON.parse(sessionStorage.getItem("seen") || "[]"); ran = +sessionStorage.getItem("ran") || 0; fast = sessionStorage.getItem("toContact"); } catch (e) {}
      if (fast !== null && +fast <= 30) return "Speedrunner";
      if (["home"].concat(PAGES).every(function (p) { return seen.indexOf(p) > -1; })) return "Explorer";
      if (ran >= 10) return "Hacker";
      return "Visitor";
    };
    /* New game: forget everything about this visit and start over. Light or dark mode stays, since that is the device's setting. */
    var newGame = function () { try { sessionStorage.clear(); } catch (e) {} location.reload(); };
    var drawSlot = function () {
      var sv = loadSave(), el = $("#slot2");
      if (!sv || !el) return;
      el.className = "slot you";
      el.innerHTML = "<b>Slot 2 · You</b><span class=\"k\">Class</span><span>" + visitorClass() + "</span><span class=\"k\">Play time</span><span>" + mins(sv.play) + " on this site</span><span class=\"k\">Location</span><span>Kwame's " + (phone.matches ? "phone" : "desktop") + "</span>" +
        (sv.lives ? "<span class=\"k\">Lives</span><span>" + sv.lives + "</span>" : "") +
        ((S.badges || []).length ? "<span class=\"k\">Achievements</span><span>" + badgeList().length + " of " + S.badges.length + " (" + Math.round(badgeList().length / S.badges.length * 100) + "%)</span>" : "") +
        '<span class="hint"><button type="button" class="newgame">New game</button> starts this visit over.</span>';
      $(".newgame", el).addEventListener("click", newGame);
    };
    /* The Achievements window: every badge, with the ones earned this visit in color. Each picture is
       eight rows of eight squares; a letter is a color from INK and a period is empty. */
    var INK = { k: "#111111", y: "#ffe24a", r: "#e5484d", o: "#f08a24", b: "#3d7be0", p: "#9a6bd6", w: "#ffffff" };
    var PIX = {
      konami: ["...kk...", "..kyyk..", ".kyyyyk.", "kkkyykkk", "..kyyk..", "..kyyk..", "..kyyk..", "..kkkk.."],
      trogdor: ["....r...", "...rr...", "..rror..", ".rroor.r", ".rooyorr", "rroyyorr", ".royyor.", "..rooor."],
      card: ["kkkkkkkk", "kwwwwwwk", "kwwwwywk", "kwwkwywk", "kwkkwywk", "kwkkwywk", "kwwwwwwk", "kkkkkkkk"],
      accent: ["kkkkkkkk", "kyybbppk", "kyybbppk", "kyybbppk", "kyybbppk", "kyybbppk", "kyybbppk", "kkkkkkkk"],
      theme: ["..kkkk..", ".kyykkk.", "kyyykkkk", "kyyykkkk", "kyyykkkk", "kyyykkkk", ".kyykkk.", "..kkkk.."],
      pages: ["..kkkkkk", "..kwwwwk", "kkkkkkwk", "kyyyykwk", "kyyyykwk", "kyyyykkk", "kyyyyk..", "kkkkkk.."],
      message: ["........", "kkkkkkkk", "kykwwkyk", "kwykkywk", "kwwyywwk", "kwwwwwwk", "kkkkkkkk", "........"],
      dysentery: [".wwwwww.", "wwwwwwww", "wwwwwwww", "oooooooo", "oooooooo", ".kk..kk.", "k..kk..k", ".kk..kk."],
      typed25: ["kkkkkkkk", "kkkkkkkk", "kykkkkkk", "kkykkkkk", "kykkkkkk", "kkkkyyyk", "kkkkkkkk", "kkkkkkkk"],
      five: ["..kkkk..", ".kwwwwk.", "kwwrwwwk", "kwwrwwwk", "kwwrrrwk", "kwwwwwwk", ".kwwwwk.", "..kkkk.."],
      lost: ["..bbbb..", ".bb..bb.", ".....bb.", "....bb..", "...bb...", "........", "...bb...", "...bb..."],
      phone: [".kkkkkk.", ".kwwwwk.", ".kwyywk.", ".kywwyk.", ".kyyyyk.", ".kyyyyk.", ".kwwwwk.", ".kkkkkk."],
      windows: ["kkkkkkkk", "kyyyyyyk", "kkkkkkkk", "kwwwwwwk", "kwwwwwwk", "kwwwwwwk", "kwwwwwwk", "kkkkkkkk"]
    };
    var pixel = function (rows, on) {
      var out = "";
      (rows || []).forEach(function (row, y) {
        for (var x = 0; x < row.length; x++) { var c = row.charAt(x); if (c !== ".") out += '<rect x="' + x + '" y="' + y + '" width="1.03" height="1.03" fill="' + (on ? INK[c] : c === "k" ? "#aba79c" : "#dedad0") + '"/>'; }
      });
      return '<svg viewBox="0 0 8 8" width="32" height="32" shape-rendering="crispEdges" aria-hidden="true">' + out + "</svg>";
    };
    badgeDraw = function () {
      var got = badgeList(), all = S.badges || [];
      if ($("#badges")) {
        $("#badges").innerHTML = all.map(function (b) {
          var on = got.indexOf(b.id) > -1;
          return "<li" + (on ? ' class="on"' : "") + ">" + pixel(PIX[b.id], on) + "<b>" + esc(b.name) + '</b><span>' + esc(b.how) + '</span><span class="vh">' + (on ? "Earned." : "Not earned yet.") + "</span></li>";
        }).join("");
        $("#badgen").textContent = got.length + " of " + all.length + " earned";
      }
      drawSlot();
    };
    badgeDraw();
    drawSlot();
    var saveGame = function (extra) {
      var sv = loadSave() || { play: 0 };
      sv.play = (sv.base || 0) + (Date.now() - started) / 1000;
      sv.base = sv.base || 0;
      for (var k in extra) sv[k] = extra[k];
      storeSave(sv); drawSlot();
    };
    var comicPending = false;
    var openVideo = function () {
      if ($("#rick")) { restore("never-gonna.mp4"); return; }
      var w = document.createElement("section");
      w.className = "win"; w.id = "rick"; w.setAttribute("aria-label", "never-gonna.mp4");
      w.style.cssText = "--x:36;--y:12;--w:30;--k:0;z-index:" + (++z);
      w.innerHTML = '<div class="tb"><span>never-gonna.mp4</span><button class="x" type="button" aria-label="Close video">×</button></div>' +
        '<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&playsinline=1' + (phone.matches ? '&mute=1' : '') + '" title="Never Gonna Give You Up" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
      desk.appendChild(w);
      wireApp(w); if (phone.matches) openSheet(w);
      dragify(w, $(".tb", w));
      $(".x", w).addEventListener("click", function () { w.remove(); });
      fit(w);
    };

    /* Suggest it once, on a computer, when the browser's own bars leave the desktop short of room. */
    var seen = null;
    /* The tip is remembered for 3 days, then offered again on the next visit */
    try { var t = +localStorage.getItem("fsNudgeAt"); seen = t && Date.now() - t < 3 * 864e5; localStorage.removeItem("fsNudge"); } catch (e) {}
    var cramped = innerHeight < 860 && (screen.height - innerHeight) > 90;
    if (fsEnter && !seen && !stacked() && cramped && !fsOn()) {
      var mac = /Mac/.test(navigator.platform || navigator.userAgent);
      var nw = document.createElement("section");
      nw.className = "win nudge"; nw.setAttribute("aria-label", "Full screen tip");
      nw.style.cssText = "--x:34;--y:22;--w:30;--k:6;z-index:" + (++z);
      nw.innerHTML = '<div class="tb"><span>Tip</span><button class="x" type="button" aria-label="Close tip">×</button></div>' +
        '<div class="body"><p>This desktop looks best full screen.</p><div class="row"><button class="btn" type="button" data-fs="go">Go full screen <b>→︎</b></button><button class="ghost" type="button" data-fs="no">No thanks</button></div>' +
        "<small>To stay full screen on every page, use your browser's own: " + (mac ? "Control + Command + F" : "F11") + ". The button in the taskbar works too.</small></div>";
      desk.appendChild(nw);
      dragify(nw, $(".tb", nw)); fit(nw);
      var closeNudge = function () { try { localStorage.setItem("fsNudgeAt", String(Date.now())); } catch (e) {} if (nw.parentNode) nw.parentNode.removeChild(nw); };
      nw.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (b.dataset.fs === "go") { fsToggle(); closeNudge(); }
        else closeNudge();
      });
    }

    /* Trogdor: outlined vector flames along the top of every open window, with sparks rising behind them */
    var FL = ["M20 63C8 63 2 54 4 44C6 35 13 31 12 20C17 25 20 31 19 37C23 31 25 22 22 8C31 17 38 31 36 45C35 56 29 63 20 63Z",
      "M20 63C8 63 3 53 5 43C7 34 15 30 15 18C19 24 21 30 20 36C25 29 28 19 27 4C34 15 38 30 36 44C35 56 29 63 20 63Z",
      "M20 63C9 63 2 55 3 45C4 36 10 32 8 22C14 26 18 32 18 38C21 32 21 22 17 10C27 18 37 30 36 45C35 56 30 63 20 63Z"];
    var sprites = null, burning = false;
    var makeSprites = function () {
      return [[255, 248, 214], [255, 214, 92], [255, 150, 20], [245, 90, 0], [200, 40, 0], [120, 20, 0]].map(function (c) {
        var cv = document.createElement("canvas"); cv.width = cv.height = 64;
        var g = cv.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        gr.addColorStop(0, "rgba(" + c + ",1)"); gr.addColorStop(.4, "rgba(" + c + ",.55)"); gr.addColorStop(1, "rgba(" + c + ",0)");
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return cv;
      });
    };
    var flamesOn = function (w) {
      var W = w.offsetWidth, box = document.createElement("div"), n = Math.max(5, Math.round(W / 19)), html = "";
      box.className = "flames"; box.style.left = w.offsetLeft + "px"; box.style.top = (w.offsetTop + 10) + "px"; box.style.width = W + "px";
      for (var i = 0; i < n; i++) {
        var fw = Math.round(26 + Math.random() * 28), fh = Math.round(fw * 1.6), k = i % 3;
        var vals = [FL[k], FL[(k + 1) % 3], FL[(k + 2) % 3], FL[k]].join(";");
        var dur = (.45 + Math.random() * .35).toFixed(2), beg = (-Math.random()).toFixed(2);
        var layer = function (c, sc, stroke) {
          return '<path fill="' + c + '"' + (stroke ? ' stroke="#111111" stroke-width="1.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"' : "") +
            ' transform="translate(20 63) scale(' + sc + ') translate(-20 -63)" d="' + FL[k] + '"><animate attributeName="d" values="' + vals + '" dur="' + dur + 's" begin="' + beg + 's" repeatCount="indefinite"/></path>';
        };
        html += '<svg class="flame" viewBox="0 0 40 64" width="' + fw + '" height="' + fh + '" aria-hidden="true" style="left:calc(' + ((i + .5) / n * 100).toFixed(2) + "% - " + fw / 2 + "px);animation-delay:" + Math.round(Math.random() * 260) + 'ms"><g style="--fd:' + (.24 + Math.random() * .2).toFixed(2) + 's">' +
          layer("#ff4a1c", 1, true) + layer("#ff9f1a", .68, false) + layer("#ffe14a", .4, false) + "</g></svg>";
      }
      box.innerHTML = html; desk.appendChild(box);
      setTimeout(function () { $$(".flame", box).forEach(function (f) { setTimeout(function () { f.classList.add("out"); }, Math.random() * 300); }); }, 2600);
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 3500);
    };
    var sparks = function (rects) {
      sprites = sprites || makeSprites();
      var dpr = Math.min(2, window.devicePixelRatio || 1), cv = document.createElement("canvas"), VW = innerWidth, VH = innerHeight;
      cv.className = "sparks"; cv.width = VW * dpr; cv.height = VH * dpr; cv.style.width = VW + "px"; cv.style.height = VH + "px";
      document.body.appendChild(cv);
      var cx = cv.getContext("2d"); cx.scale(dpr, dpr);
      var total = rects.reduce(function (a, r) { return a + r.width; }, 0), ps = [], t0 = performance.now(), last = t0, acc = 0;
      var add = function () {
        var pick = Math.random() * total, r = rects[0];
        for (var i = 0; i < rects.length; i++) { if (pick < rects[i].width) { r = rects[i]; break; } pick -= rects[i].width; }
        var ember = Math.random() < .3;
        ps.push({ x: r.left + Math.random() * r.width, y: r.top - 14, vx: (Math.random() - .5) * 24, vy: -(ember ? 110 + Math.random() * 120 : 55 + Math.random() * 95),
          age: 0, life: ember ? 1.1 + Math.random() * .8 : .4 + Math.random() * .5, size: ember ? 2 + Math.random() * 2 : 9 + Math.random() * 15, seed: Math.random() * 99, ember: ember });
      };
      var frame = function (now) {
        var dt = Math.min(.05, (now - last) / 1000), el = (now - t0) / 1000; last = now;
        if (el < 2.6) {
          acc += total * .9 * dt * Math.min(1, el / .3) * (el > 2.1 ? (2.6 - el) / .5 : 1);
          while (acc >= 1) { acc--; add(); }
        }
        cx.clearRect(0, 0, VW, VH);
        for (var i = ps.length - 1; i >= 0; i--) {
          var p = ps[i]; p.age += dt; var t = p.age / p.life;
          if (t >= 1) { ps.splice(i, 1); continue; }
          p.vy -= 40 * dt; p.x += (p.vx + Math.sin(now * .007 + p.seed) * 26) * dt; p.y += p.vy * dt;
          var ci = p.ember ? 1 + (t > .6 ? 1 : 0) : Math.min(5, 1 + Math.floor(t * 5)), a = (t < .1 ? t / .1 : 1 - (t - .1) / .9) * (p.ember ? 1 : .6), sz = p.size * (p.ember ? 1 : 1 - t * .65);
          cx.globalAlpha = Math.max(0, a); cx.drawImage(sprites[ci], p.x - sz, p.y - sz * 1.4, sz * 2, sz * 2.8);
        }
        if (el < 2.6 || ps.length) requestAnimationFrame(frame); else document.body.removeChild(cv);
      };
      requestAnimationFrame(frame);
    };
    var burninate = function () {
      if (burning) return;
      award("trogdor");
      flash("burninate", 3100);
      if (reduce) return;
      burning = true; setTimeout(function () { burning = false; }, 3600);
      var wins = phone.matches ? $$(".hero, .wdg, .phdock") : $$(".desk .win:not(.min)");
      if (phone.matches && sheets.length) { ti.blur(); document.body.classList.add("peek"); setTimeout(function () { document.body.classList.remove("peek"); }, 3300); }
      wins.forEach(flamesOn);
      sparks(wins.map(function (w) { return w.getBoundingClientRect(); }));
    };
    var flash = function (cls, ms) { document.body.classList.remove(cls); void document.body.offsetWidth; document.body.classList.add(cls); setTimeout(function () { document.body.classList.remove(cls); }, ms); };
    tout.addEventListener("click", function (e) { if (e.target.closest(".again")) burninate(); });
    var hintAt = -1, crept = 0, sprintEnd = 0;
    /* Lines that arrive one at a time, or all at once when motion is turned down */
    var sayEach = function (lines, gap) { lines.forEach(function (ln, n) { setTimeout(function () { say(ln); }, reduce ? 0 : n * gap); }); };
    var egg = function (raw) {
      var v = raw.toLowerCase().replace(/[\u2019']/g, "").replace(/[!.?]+$/, "").trim();
      if (comicPending) {
        comicPending = false;
        if (v === "yes" || v === "y" || v === "comic sans") { document.documentElement.classList.add("comic"); say("You asked for this. Type serif to undo."); return true; }
        if (v === "no" || v === "n") { say("Good call."); return true; }
      }
      if (v === "comic sans") { comicPending = true; say("Are you sure? That doesn't sound like a good idea. (yes / no)"); return true; }
      if (v === "serif") { document.documentElement.classList.remove("comic"); say("Order restored."); return true; }
      if (v === "save") { saveGame({}); restore("Save file"); say("Game saved to Slot 2. Class: " + visitorClass() + "."); return true; }
      if (v === "new game" || v === "newgame") { say("Starting over..."); setTimeout(newGame, 700); return true; }
      if (v === "draw") { var cs = S.cards || []; say("You drew: " + esc(cs[Math.floor(Math.random() * cs.length)])); return true; }
      if (v === "its time to duel") { say("Kwame draws Duel Magician, a deckbuilding companion for Yu-Gi-Oh! Duel Links. It's still in their hand: in progress. Type draw to play a card."); return true; }
      if (v === "fig" || v === "figure") {
        /* Fig. 1 is the rickroll. It's in the pool four times, so it comes up 4 times in 10 instead of 1 in 7. */
        var fs = S.figures || [], pool = [0, 0, 0];
        for (var fi2 = 0; fi2 < fs.length; fi2++) pool.push(fi2);
        var n = pool[Math.floor(Math.random() * pool.length)];
        restore("Business card"); if (cards[0]) cards[0].show(n);
        if (n === 0) setTimeout(openVideo, 900);
        say("Fig. " + (n + 1) + " of 7 · " + esc(fs[n][0]) + "\nSource: " + esc(fs[n][1]) + "\nIt's on the back of Kwame's business card.");
        return true;
      }
      if (/^(rick ?roll(ed)?|rick-roll(ed)?|rick astley|never gonna give you up)$/.test(v)) {
        var f1 = (S.figures || [])[0];
        if (phone.matches) { afterVideo = function () { openSheet($('.desk .win[aria-label="Business card"]')); if (cards[0]) cards[0].show(0); }; }
        else { restore("Business card"); if (cards[0]) cards[0].show(0); }
        if (f1) say("Fig. 1 of 7 · " + esc(f1[0]) + "\nSource: " + esc(f1[1]) + "\nIt's on the back of Kwame's business card.");
        say("Never gonna give you up.");
        openVideo();
        return true;
      }
      if (v === "kern") {
        var t = $("#term"); t.classList.add("kern"); say("Tightening...");
        setTimeout(function () { t.classList.remove("kern"); say("Better."); }, 3000);
        return true;
      }
      if (v === "afrofuturism") { say(esc(S.afrofuturism.intro)); return true; }
      if (v === "sun ra") { say(esc(S.afrofuturism.sunra)); return true; }
      if (v === "octavia" || v === "octavia butler" || v === "parable") { say(esc(S.afrofuturism.octavia)); return true; }
      var hs = S.homestar || {};
      if (v === "trogdor" || v === "burninate" || v === "burninator") {
        say(esc(hs.trogdor) + '\n<button class="again" type="button">Burninate again</button>');
        burninate();
        return true;
      }
      if (v === "consummate v" || v === "consummate vs" || v === "consummate v's") { say(esc(hs.consummate)); flash("consummate", 2400); return true; }
      if (v === "sbemail" || v === "check email" || v === "strong bad" || v === "strongbad") { say(esc(hs.sbemail)); return true; }
      if (v === "homestar" || v === "homestar runner" || v === "home star" || v === "home star runner" || v === "everybody everybody") {
        say(esc(hs.homestar));
        if (!reduce) {
          var r = document.createElement("div"); r.className = "runner"; r.textContent = "Everybody! Everybody!";
          desk.appendChild(r); setTimeout(function () { desk.removeChild(r); }, 2700);
        }
        return true;
      }
      if (v === "homsar") { say(esc(hs.homsar)); return true; }
      if (v === "fhqwhgads" || v === "everybody to the limit") { say(esc(hs.fhqwhgads)); return true; }
      if (v === "the cheat") { say(esc(hs.cheat)); return true; }
      if (/^sudo hire kwame/.test(v)) { say("[sudo] password for visitor: ********\nPermission granted. Opening contact.html..."); setTimeout(function () { location.href = "contact.html"; }, 1400); return true; }
      if (v === "xyzzy") {
        if (Math.random() < .5) { say("Nothing happens."); return true; }
        var dest = pages[Math.floor(Math.random() * pages.length)];
        say("A hollow voice says \"plugh\". You are teleported to " + dest + ".html..."); setTimeout(function () { location.href = dest + ".html"; }, 1400); return true;
      }
      if (v === "rm -rf /" || v === "rm -rf" || v === "sudo rm -rf /" || v === "rm -rf /*") {
        var wipe = document.createElement("div"); wipe.className = "wipe"; wipe.textContent = "Deleting everything...";
        document.body.appendChild(wipe);
        setTimeout(function () { wipe.remove(); say("Nice try."); ti.focus(); }, reduce ? 600 : 1800);
        return true;
      }
      /* ----- Shell commands: the clock, the files, and the settings ----- */
      var laNow = function () { return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })); };
      if (v === "date" || v === "time") {
        say(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles", weekday: "long", month: "long", day: "numeric", year: "numeric" }) + ", " +
          new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles", hour: "numeric", minute: "2-digit" }) + " in Los Angeles");
        return true;
      }
      if (v === "cal" || v === "calendar") {
        var la = laNow(), calTitle = la.toLocaleDateString("en-US", { month: "long", year: "numeric" });
        var firstDay = new Date(la.getFullYear(), la.getMonth(), 1).getDay(), lastDate = new Date(la.getFullYear(), la.getMonth() + 1, 0).getDate();
        var grid = " ".repeat(Math.max(0, Math.floor((20 - calTitle.length) / 2))) + calTitle + "\nSu Mo Tu We Th Fr Sa\n" + "   ".repeat(firstDay);
        for (var cd = 1; cd <= lastDate; cd++) grid += (cd === la.getDate() ? "<b>" + (cd < 10 ? " " : "") + cd + "</b>" : (cd < 10 ? " " : "") + cd) + ((firstDay + cd) % 7 === 0 ? "\n" : " ");
        say(grid.replace(/\s+$/, "")); return true;
      }
      if (v === "weather") {
        var skies = ["sunny, probably", "earthquake season, probably", "surf weather, probably", "possibly Santa Ana winds, don't get blown away"];
        var sky = skies[Math.floor(Math.random() * skies.length)];
        say("Los Angeles: " + sky + (/probably$/.test(sky) ? "." : "!")); return true;
      }
      var wantTheme = /^(theme (dark|light)|(dark|light) mode|(dark|light) theme)$/.exec(v);
      if (wantTheme) {
        var toDark = /dark/.test(v);
        if (isDark() === toDark) say("Already " + (toDark ? "dark" : "light") + ".");
        else { if (themeBtn) themeBtn.click(); say((toDark ? "Dark" : "Light") + " mode."); }
        return true;
      }
      if (v === "theme") { say("It's " + (isDark() ? "dark" : "light") + " mode. Type theme " + (isDark() ? "light" : "dark") + " to switch."); return true; }
      if (v === "ls projects" || v === "ls projects/") { say((S.projects || []).map(function (p) { return slug(p.name); }).join("  ") + "\nRead one with cat, for example: cat projects/" + slug(((S.projects || [])[0] || {}).name || "")); return true; }
      var readProject = /^(?:cat|less|more|head|tail|bat) projects\/(.+)$/.exec(v);
      if (readProject) {
        var proj = (S.projects || []).filter(function (p) { return slug(p.name) === slug(readProject[1]); })[0];
        say(proj ? linked(proj.name + (proj.status ? "\n" + proj.status : "") + "\n" + (proj.text && !/will go here/i.test(proj.text) ? proj.text : "Nothing is written about this one yet.") + "\nType open projects to see it.") : "cat: projects/" + esc(readProject[1]) + ": No such project. Try ls projects.");
        return true;
      }
      if (v === "tree") {
        var kids = (S.projects || []).map(function (p) { return slug(p.name); });
        say(".\n\u251c\u2500 services.html\n\u251c\u2500 projects.html\n" + kids.map(function (k, ki) { return "\u2502 " + (ki === kids.length - 1 ? "\u2514" : "\u251c") + "\u2500 " + k; }).join("\n") +
          "\n\u251c\u2500 design.html\n\u251c\u2500 about.html\n\u251c\u2500 contact.html\n\u2514\u2500 humans.txt");
        return true;
      }
      if (v === "neofetch" || v === "fastfetch" || v === "screenfetch") {
        var tintName = (colors.filter(function (c) { return c[0] === accentNow(); })[0] || [0, accentNow()])[1];
        var info = ["<b>kwame@la</b>", "--------", "OS: Kwame OS " + laNow().getFullYear(), "Shell: PMP", "Theme: " + (isDark() ? "Dark" : "Light"), "Accent: " + esc(tintName), "Uptime: " + mins((Date.now() - started) / 1000)];
        say(["K   K", "K  K ", "K K  ", "KK   ", "K K  ", "K  K ", "K   K"].map(function (row, ri) { return "<b>" + row + "</b>   " + info[ri]; }).join("\n"));
        return true;
      }
      if (v === "card" || v === "business card") {
        restore("Business card"); say("Here's the card. It flips.");
        if (!reduce) setTimeout(function () { var fb = $('.desk .win[aria-label="Business card"] .flip'); if (fb) fb.click(); }, 900);
        return true;
      }
      /* color #ff00ff, or a swatch by name. Words on the accent are always near-black, so a color too dark to read them on is turned down. */
      var wantColor = /^colou?r(?: (.+))?$/.exec(v);
      if (wantColor) {
        var names = colors.map(function (c) { return c[1].toLowerCase(); }), asked6 = (wantColor[1] || "").replace(/^#?([0-9a-f])([0-9a-f])([0-9a-f])$/, "#$1$1$2$2$3$3").replace(/^([0-9a-f]{6})$/, "#$1");
        if (!wantColor[1]) say("The accent is " + esc((colors.filter(function (c) { return c[0] === accentNow(); })[0] || [0, accentNow()])[1].toLowerCase()) + ". Try color sky, or any light color, such as color #ff9ecf. color reset brings back yellow.");
        else if (wantColor[1] === "reset") { setAccent(colors[0][0]); say("Back to yellow."); }
        else if (names.indexOf(wantColor[1]) > -1) { setAccent(colors[names.indexOf(wantColor[1])][0]); say("Accent set to " + esc(wantColor[1]) + "."); }
        else if (!/^#[0-9a-f]{6}$/.test(asked6)) say("color: " + esc(wantColor[1]) + " is not a color I know. Try " + names.join(", ") + ", or six digits such as #ff9ecf.");
        else {
          var lum = [1, 3, 5].map(function (i) { var ch = parseInt(asked6.substr(i, 2), 16) / 255; return ch <= .03928 ? ch / 12.92 : Math.pow((ch + .055) / 1.055, 2.4); });
          if ((.2126 * lum[0] + .7152 * lum[1] + .0722 * lum[2] + .05) / .0556 < 4.5) say("color: " + esc(asked6) + " is too dark to read on. Try something lighter.");
          else { setAccent(asked6); say("Accent set to " + esc(asked6) + "."); }
        }
        return true;
      }
      if (v === "env" || v === "printenv") { say("CITY=Los Angeles\nCERT=PMP\nFAVORITE_GENRE=Afrofuturism\nFAVORITE_LANGUAGE=Python"); return true; }
      if (/^echo \$path$/.test(v)) { say("/services:/projects:/design:/about:/contact"); return true; }
      if (/^echo( |$)/.test(v)) { say(esc(raw.trim().slice(5))); return true; }
      if (v === "ssh kwame@la") { say("Connection established. Type help."); return true; }
      if (v === "npm install kwame" || v === "npm i kwame") { say("[####################] 100%\nadded 1 program manager, 0 vulnerabilities."); return true; }
      if (v === "pip install kwame") { say("Collecting kwame\n[####################] 100%\nSuccessfully installed 1 program manager, 0 vulnerabilities."); return true; }
      if (v === "make") { say("make: *** No rule to make target 'coffee'. Stop."); return true; }
      if (new RegExp("^rm (-[a-z]+ )?(\\./)?(" + PAGES.join("|") + ")(\\.html)?$").test(v)) { say("Permission denied. Kwame worked hard on that."); return true; }
      if (v === "git blame") { say("Everything here: Kwame. The typos too."); return true; }
      /* What this visitor has found so far, and a hint toward the rest: a different one each time */
      if (v === "achievements" || v === "achievement" || v === "found") {
        var mine = foundList(), outOf = (S.secrets || []).length;
        if ((S.badges || []).length) {
          say("Achievements this visit: " + badgeList().length + " of " + S.badges.length + ". " + (phone.matches ? "All apps, then Achievements, lists them." : "The Achievements window lists them."));
          if (!phone.matches) restore("Achievements");
        }
        say(mine.length ? "Hidden commands found this visit: " + mine.length + " of " + outOf + "\n" + esc(mine.join(", ")) + (mine.length < outOf ? "\nType secret for a hint toward the rest." : "\nThat's all of the listed ones. There are more.")
          : "None of the " + outOf + " listed hidden commands found yet. Type secret for a hint.");
        return true;
      }
      if (v === "secret" || v === "hint" || v === "hints") {
        var hintPool = (S.tips || []).filter(function (h, hi, all) { return all.indexOf(h) === hi; });
        if (hintAt < 0) hintAt = Math.floor(Math.random() * hintPool.length);
        say(esc(hintPool[hintAt++ % hintPool.length] || "No hints today.")); return true;
      }
      if (/^sudo( |$)/.test(v) && !/^sudo (hire kwame|rm -rf)/.test(v)) {
        say("kwame is not in the sudoers file. This incident will be reported.");
        setTimeout(function () { toast("Incident reported to Kwame."); }, 900); return true;
      }
      if (v === "sprint" || v === "start sprint") {
        if (sprintEnd) { say("A sprint is already running. " + Math.max(1, Math.ceil((sprintEnd - Date.now()) / 1000)) + " seconds left."); return true; }
        /* The countdown sits in the taskbar where there is one, and in a notice that stays where there is not */
        var tbar = $(".taskbar"), chip, holder;
        if (tbar && tbar.getClientRects().length && $("#clock")) { chip = holder = document.createElement("span"); chip.className = "sprint"; chip.setAttribute("role", "timer"); $("#clock").parentNode.insertBefore(chip, $("#clock")); }
        else { holder = toast("", true); holder.setAttribute("aria-live", "off"); chip = holder.firstChild; }
        sprintEnd = Date.now() + 60000;
        var sprintTick = function () {
          var left = Math.ceil((sprintEnd - Date.now()) / 1000);
          if (left > 0) { chip.textContent = "Sprint " + (left >= 60 ? "1:00" : "0:" + (left < 10 ? "0" : "") + left); return; }
          clearInterval(sprintTimer); sprintEnd = 0; holder.remove(); toast("Sprint complete. Velocity: excellent.");
        };
        var sprintTimer = setInterval(sprintTick, 250); sprintTick();
        say("Sprint started. 60 seconds on the clock."); return true;
      }
      /* ----- Project management, networking, and a cow ----- */
      if (v === "ping kwame" || v === "ping") {
        var pings = ["PING kwame: 56 data bytes"];
        for (var pn = 0; pn < 4; pn++) pings.push("64 bytes from kwame: time=" + (9 + Math.random() * 29).toFixed(1) + " ms");
        pings.push("4 sent, 4 received, 0% lost\nKwame is reachable. Say hello: open contact");
        sayEach(pings, 350); return true;
      }
      if (v === "traceroute kwame" || v === "traceroute" || v === "tracert kwame") {
        sayEach(["traceroute to kwame, 5 hops max", " 1  fierce.nyc        2012", " 2  audre-lorde.nyc   2012", " 3  codeup.sat        2020", " 4  givedirectly.org  2021", " 5  nlacrc.la         2025", "Destination reached: Los Angeles."], 300); return true;
      }
      if (v === "gantt" || v === "gantt chart") {
        say("<b>Project: get to know Kwame</b>\nHome      \u2588\u2588\nServices    \u2588\u2588\u2588\nProjects       \u2588\u2588\u2588\u2588\nDesign             \u2588\u2588\nAbout                \u2588\u2588\u2588\nContact                 \u25c6\ufe0e\nOn schedule. Next milestone: open contact"); return true;
      }
      if (v === "risk register") {
        say("<b>RISK REGISTER</b>\n1. Visitor never says hello.\n   Likelihood: medium. Impact: high.\n   Mitigation: open contact\n2. Visitor types rm -rf /.\n   Likelihood: high. Impact: none.\n   Mitigation: already handled.\n3. Scope creep.\n   Likelihood: certain. Impact: 14px.\n   Mitigation: a change request."); return true;
      }
      if (v === "retro" || v === "retrospective") {
        say("<b>RETRO: THIS WEBSITE</b>\nStart: saying hello (open contact)\nStop: typing rm -rf /\nContinue: finding hidden commands"); return true;
      }
      if (v === "process groups" || v === "pmbok") { say("Initiating, Planning, Executing, Monitoring and Controlling, Closing. Kwame earned the PMP in 2024."); return true; }
      if (v === "critical path") { say("Critical path: Home, Services, Contact. Float: zero.\nType open contact to finish on time."); return true; }
      if (v === "sl") { say("You meant ls. Here's a train anyway.\n ___ ___ ___ _oo_\n|___|___|___|____\\\n o-o o-o o-o o--o"); return true; }
      if (v === "plugh") { say("A hollow voice says \"Fool.\""); return true; }
      /* ===== Data commands: a little SQL over the real services and projects, grep, a table of this visit, and git log ===== */
      var sqlq = v.replace(/;+$/, "").replace(/\s+/g, " ").trim();
      var padL = function (x, n) { x = String(x); while (x.length < n) x = " " + x; return x; };
      var padR = function (x, n) { x = String(x); while (x.length < n) x += " "; return x; };
      var tbls = {
        services: { cols: ["id", "name", "line"], rows: (S.services || []).map(function (x, n) { return { id: n + 1, name: x.name, line: x.line || "" }; }) },
        projects: { cols: ["id", "name", "label"], rows: (S.projects || []).map(function (x, n) { return { id: n + 1, name: x.name, label: x.status || "" }; }) }
      };
      var sqlErr = function (m) { say("ERROR: " + m); return true; };
      if (/^(show tables|\\dt)$/.test(sqlq)) { say(" services\n projects\n(2 tables)\nTry: select * from services"); return true; }
      var dsc = /^(?:describe|desc|\\d) (\w+)$/.exec(sqlq);
      if (dsc && tbls[dsc[1]]) { say("Table " + dsc[1] + ": " + tbls[dsc[1]].cols.join(", ") + ". " + tbls[dsc[1]].rows.length + " rows.\nList them with select * from " + dsc[1]); return true; }
      if (/^drop (table|database|schema)\b/.test(sqlq)) { say('Nice try, Bobby Tables. Nothing was dropped. <a href="https://xkcd.com/327/" target="_blank" rel="noopener">xkcd.com/327</a>'); return true; }
      if (/^(delete from|update \w+ set|insert into|truncate|alter table)\b/.test(sqlq)) return sqlErr("permission denied. This database is read-only.");
      var sel = /^select (.+?) from (\w+)(?: where (\w+) (=|like|ilike) (.+?))?(?: order by (\w+)(?: (asc|desc))?)?(?: limit (\d+))?$/.exec(sqlq);
      if (sel) {
        var tb = tbls[sel[2]];
        if (!tb) return sqlErr('relation "' + esc(sel[2]) + '" does not exist. Try show tables.');
        var rows = tb.rows.slice(), want = sel[1].replace(/\s/g, "");
        var noCol = function (c) { return tb.cols.indexOf(c) < 0 ? sqlErr('column "' + esc(c) + '" does not exist. ' + sel[2] + " has " + tb.cols.join(", ") + ".") : false; };
        if (sel[3]) {
          if (noCol(sel[3])) return true;
          var needle = sel[5].replace(/^"|"$/g, ""), likeRe = new RegExp("^" + needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
          rows = rows.filter(function (r) { var cell = String(r[sel[3]]); return sel[4] === "=" ? cell.toLowerCase() === needle : likeRe.test(cell); });
        }
        if (sel[6]) {
          if (noCol(sel[6])) return true;
          rows.sort(function (a, b) { var x = a[sel[6]], y = b[sel[6]]; if (typeof x === "string") { x = x.toLowerCase(); y = y.toLowerCase(); } return x > y ? 1 : x < y ? -1 : 0; });
          if (sel[7] === "desc") rows.reverse();
        }
        if (sel[8]) rows = rows.slice(0, +sel[8]);
        if (want === "count(*)") { say('<span class="tbl">' + " count\n-------\n" + padL(rows.length, 6) + "\n(1 row)</span>"); return true; }
        var cols = want === "*" ? ["id", "name"] : want.split(",");
        for (var ci = 0; ci < cols.length; ci++) if (noCol(cols[ci])) return true;
        var wide = cols.map(function (c) { return rows.reduce(function (m, r) { return Math.max(m, String(r[c]).length); }, c.length); });
        var line = function (cells) { return cells.map(function (x, n) { return " " + (n === cells.length - 1 ? x : typeof x === "number" ? padL(x, wide[n]) : padR(x, wide[n])) + (n === cells.length - 1 ? "" : " "); }).join("|"); };
        /* .tbl keeps each row on one line; a table wider than a phone scrolls sideways inside its own box */
        say('<span class="tbl">' + esc(line(cols) + "\n" + wide.map(function (n) { return new Array(n + 3).join("-"); }).join("+") + (rows.length ? "\n" : "") + rows.map(function (r) { return line(cols.map(function (c) { return r[c]; })); }).join("\n") + "\n(" + rows.length + (rows.length === 1 ? " row)" : " rows)")) + "</span>");
        return true;
      }
      var grepFor = /^grep(?: -\w+)*(?: (.+))?$/.exec(v);
      if (grepFor) {
        var pat = (grepFor[1] || "").replace(/^"|"$/g, "").trim();
        if (!pat) { say("usage: grep &lt;word&gt;\nIt searches the services, the projects, and this terminal's answers. Try: grep python"); return true; }
        var has = function (t) { return String(t || "").toLowerCase().indexOf(pat) > -1; }, hits = [], more = 0;
        (S.services || []).forEach(function (x) { if (has(x.name) || has(x.line) || (x.includes || []).some(has)) hits.push('services: <a href="services.html#' + slug(x.name) + '">' + esc(x.name) + "</a>"); });
        (S.projects || []).forEach(function (x) { if (has(x.name) || has(x.status) || has(x.text)) hits.push('projects: <a href="projects.html#' + slug(x.name) + '">' + esc(x.name) + "</a>"); });
        (S.facts || []).forEach(function (f) {
          var at = String(f.a || "").toLowerCase().indexOf(pat);
          if (at < 0) return;
          /* a few words either side of the match, cut at spaces */
          var from = f.a.lastIndexOf(" ", Math.max(0, at - 22)) + 1, to = f.a.indexOf(" ", at + pat.length + 22);
          if (to < 0) to = f.a.length;
          hits.push("answers: " + (from ? "..." : "") + esc(f.a.slice(from, at)) + "<b>" + esc(f.a.slice(at, at + pat.length)) + "</b>" + esc(f.a.slice(at + pat.length, to)) + (to < f.a.length ? "..." : ""));
        });
        if (hits.length > 8) { more = hits.length - 8; hits = hits.slice(0, 8); }
        say(hits.length ? hits.join("\n") + "\n(" + (hits.length + more) + (hits.length + more === 1 ? " match" : " matches") + (more ? ", the first 8 shown" : "") + ")" : "grep: nothing matches " + esc(pat) + ". Try a tool or a place, like grep python or grep kenya.");
        return true;
      }
      if (/^(df|data|visit|df\.(head|describe|info)\(\)|visit\.describe\(\))$/.test(v)) {
        var dSeen = [], dRan = 0, dSince = 0;
        try { dSeen = JSON.parse(sessionStorage.getItem("seen") || "[]"); dRan = +sessionStorage.getItem("ran") || 0; dSince = +sessionStorage.getItem("since") || 0; } catch (e) {}
        var dfRows = [["pages", ["home"].concat(PAGES).filter(function (p) { return dSeen.indexOf(p) > -1; }).length + " of " + (PAGES.length + 1)],
          ["commands", String(dRan)],
          ["minutes", dSince ? ((Date.now() - dSince) / 60000).toFixed(1) : "0.0"],
          ["badges", badgeList().length + " of " + (S.badges || []).length],
          ["class", visitorClass()]];
        var dW = dfRows.reduce(function (m, r) { return Math.max(m, r[1].length); }, 0);
        say("&gt;&gt;&gt; visit.describe()\n" + dfRows.map(function (r) { return padR(r[0], 10) + padL(r[1], dW); }).join("\n") + "\ndtype: curiosity\nFor Kwame's own data work, ask about data science.");
        return true;
      }
      if (v === "git log" || v === "git log --oneline") {
        say((S.gitlog || []).map(function (c) { return "<b>" + esc(c[0]) + "</b> " + esc(c[1]); }).join("\n") + '\nA few from the real log. The rest: <a href="https://github.com/KwameTaylor/kwametaylor.github.io/commits/main" target="_blank" rel="noopener">github.com/KwameTaylor</a>');
        return true;
      }
      if (v === "git status") { say("On branch main\nnothing to commit, working tree clean"); return true; }
      var cow = /^cowsay(?: (.+))?$/i.exec(raw.trim().replace(/\s+/g, " "));
      if (cow || v === "cowsay") {
        var moo = ((cow && cow[1]) || "Moo. Say hello: open contact").slice(0, 30), rule = new Array(moo.length + 3).join("-");
        say(esc(" " + rule.replace(/-/g, "_") + "\n< " + moo + " >\n " + rule + "\n   \\  ^__^\n    \\ (oo)\\____\n      (__)\\    )\\/\\\n          ||--w |\n          ||   ||")); return true;
      }
      if (/^(magic )?8 ?ball( .*)?$/.test(v)) {
        var fates = ["Ask again after the steering committee meets.", "Signs point to yes, pending sign-off.", "It is on the roadmap.", "Not in this sprint.", "Yes, if the scope stays put.", "The RAID log says no.", "Outlook good. Calendar full.", "Reply hazy. Check the Gantt chart."];
        say(fates[Math.floor(Math.random() * fates.length)]); return true;
      }
      if (v === "hack" || v === "hack the planet" || v === "hack kwame") {
        sayEach(["Connecting to the mainframe...", "Bypassing the firewall...", "Decrypting passwords: ********", "Downloading roadmap.xlsx...", "Access granted. Just kidding. You didn't find the white rabbit. Be polite and say hello: open contact"], 550); return true;
      }
      var memo = /^write\s+kwame(?:\s+(.+))?$/i.exec(raw.trim());
      if (memo) {
        if (!memo[1]) { say("write kwame, then your message. For example: write kwame I have a spreadsheet problem"); return true; }
        say("Opening a new message with that in it.");
        setTimeout(function () { location.href = "contact.html?msg=" + encodeURIComponent(memo[1].slice(0, 1000).replace(/[\uD800-\uDBFF]$/, "")); }, 500); return true;
      }
      var polite = /^please (.+)$/.exec(v) || /^(.+?),? please$/.exec(v);
      if (v === "please") { say("Please what?"); return true; }
      /* not !! or !3: the last thing typed is this very line, so it would run itself forever */
      if (polite && /^!(!|\d+)$/.test(polite[1])) { say("Please what? Type the command itself, then please."); return true; }
      if (polite && polite[1].split(" ").length <= 4) { say("Since you asked nicely,"); setTimeout(function () { run(polite[1]); }, 0); return true; }
      /* A compact text resume, from content.js. The headings are bold; the full one is a message away. */
      if (/^curl (-[a-z]+ )?(https?:\/\/)?(www\.)?(kwametaylor\.github\.io|kwame\.dev)\/(resume|cv)(\.txt)?\/?$/.test(v) || v === "cat resume.txt" || v === "cat resume") {
        say((S.resume || []).map(function (ln) { return /^[A-Z][A-Z .,]+$/.test(ln) ? "<b>" + esc(ln) + "</b>" : esc(ln); }).join("\n") + "\n\nFor the full one, type open contact."); return true;
      }
      /* ----- Small eggs ----- */
      /* shutdown: a black screen, then the old orange line. Any key or a click starts the site again. */
      if (v === "shutdown" || v === "shut down" || v === "poweroff" || v === "halt") {
        say("Shutting down...");
        var pwrOff = document.createElement("button"); pwrOff.type = "button"; pwrOff.className = "wipe off";
        pwrOff.setAttribute("aria-label", "It's now safe to turn off your computer. Press any key to start again.");
        pwrOff.innerHTML = "<span>Kwame OS is shutting down...</span>";
        var pwrSafe = function () { if (pwrOff.parentNode) pwrOff.innerHTML = "<b>It's now safe to turn off<br>your computer.</b><small>" + (phone.matches ? "Tap to start again." : "Click or press any key to start again.") + "</small>"; };
        var pwrBack = function () {
          if (!pwrOff.parentNode) return;
          pwrOff.remove(); document.removeEventListener("keydown", pwrKey, true);
          say("Welcome back."); if (!phone.matches) $("#ti").focus();
        };
        var pwrKey = function (e) { e.preventDefault(); e.stopPropagation(); pwrBack(); };
        setTimeout(function () {
          document.body.appendChild(pwrOff); pwrOff.focus();
          document.addEventListener("keydown", pwrKey, true); pwrOff.addEventListener("click", pwrBack);
          if (reduce) pwrSafe(); else setTimeout(pwrSafe, 1400);
        }, 500);
        return true;
      }
      if (v === "top" || v === "htop") { say("PID  COMMAND                    CPU\n  1  coffee.exe                 98%\n  2  afrofuturism-reading-list  40%\n  3  roadmap                    12%"); return true; }
      var dice = /^roll(?: (\d*)d(\d+)([+-]\d+)?)?$/.exec(v);
      if (dice || /^roll /.test(v)) {
        var howMany = dice ? +(dice[1] || 1) : 0, sides = dice ? +(dice[2] || 20) : 0, plus = dice && dice[3] ? +dice[3] : 0;
        if (!dice || howMany < 1 || howMany > 20 || sides < 2 || sides > 1000) { say("roll: try roll d20, or roll 3d6+2."); return true; }
        var rolls = []; for (var di = 0; di < howMany; di++) rolls.push(1 + Math.floor(Math.random() * sides));
        var sum = rolls.reduce(function (a, r) { return a + r; }, 0) + plus;
        say((howMany > 1 ? howMany : "") + "d" + sides + (plus ? (plus > 0 ? "+" : "") + plus : "") + ": " + (howMany > 1 || plus ? rolls.join(" + ") + (plus ? (plus > 0 ? " + " : " - ") + Math.abs(plus) : "") + " = " : "") + sum);
        return true;
      }
      if (v === "scope creep") {
        if (phone.matches) say("The scope is already the whole screen.");
        else if (crept >= 6) say("Scope frozen. The steering committee noticed.");
        else { crept++; if (!stacked()) termWin.style.width = termWin.offsetWidth + 14 + "px"; termWin.style.height = termWin.offsetHeight + 10 + "px"; say("Scope increased. Nobody approved this."); }
        return true;
      }
      if (v === "42" || v === "the answer") { say("What was the question?"); return true; }
      if (v === "hello world") {
        say("<b>Python</b>\nprint(\"Hello, world\")\n<b>Apex</b>\nSystem.debug('Hello, world');\n<b>Java</b>\nSystem.out.println(\"Hello, world\");\n<b>JavaScript</b>\nconsole.log(\"Hello, world\");\n<b>HTML</b>\n&lt;p&gt;Hello, world&lt;/p&gt;");
        return true;
      }
      if (v === "fibonacci" || v === "fibbonaci" || v === "fib") { var fibs = [0, 1]; while (fibs.length < 16) fibs.push(fibs[fibs.length - 1] + fibs[fibs.length - 2]); say(fibs.join(", ") + ", ..."); return true; }
      if (v === "standup") { say("Yesterday: built this site. Today: talking to you. Blockers: needs coffee."); return true; }
      if (v === "raci") { say("RACI for \"Making this website\"\nResponsible  Kwame\nAccountable  Kwame\nConsulted    Kwame's friends\nInformed     you"); return true; }
      if (v === "zelda") { say(linked("It's dangerous to go alone. Take this: open contact")); return true; }
      if (v === "easter" || v === "easter egg") { say("You're already in an Easter egg."); return true; }
      if (v === "konami" || v === "konami code") { say("The Konami code works anywhere on this page, no terminal needed. You know the one."); return true; }
      if (v === "earthseed") { say("\"All that you touch you change. All that you change changes you.\" Octavia E. Butler, Parable of the Sower."); return true; }
      if (v === "coffee" || v === "make coffee" || v === "brew coffee" || v === "brew") { say("Error 418: I'm a teapot."); return true; }
      if (/^(dysentery|oregon trail|ford the river|caulk the wagon)$/.test(v)) { award("dysentery"); say(v === "ford the river" ? "You attempt to ford the river. Kwame's résumé floats. Your oxen do not." : v === "caulk the wagon" ? "You caulk the wagon and float across. Kwame approves of this process improvement." : "You have died of dysentery.\n\nHere lies a visitor. Should have typed open contact."); return true; }
      if (v === "fizzbuzz" || v === "fizz buzz") { var fb = []; for (var i = 1; i <= 15; i++) fb.push(i % 15 ? i % 5 ? i % 3 ? i : "Fizz" : "Buzz" : "FizzBuzz"); say(fb.join("\n") + "\n\nHired? Type open contact."); return true; }
      if (v === "motherlode" || v === "rosebud" || v === "kaching") { say(v === "motherlode" ? "Cheat activated. §50,000 Simoleons added to your household funds.\nKwame's rates are unchanged." : "Cheat activated. §1,000 Simoleons added. Try motherlode."); return true; }
      if (v === "controls" || v === "control center" || v === "control centre" || v === "settings") {
        if (phone.matches) { say("Opening the controls. Next time, pull down from the top right corner."); setTimeout(function () { ccSet(true); }, 250); }
        else say("The Control Center lives on the phone. Open this site on one and pull down from the top right corner. Here, the Dark button and the Swatches window do the same job.");
        return true;
      }
      if (v === "snow" || v === "let it snow" || v === "snow on") { snow(true); say("It never snows in Los Angeles. Except here, December 22 to 29. Type snow off to melt it."); return true; }
      if (v === "snow off" || v === "melt" || v === "no snow") { snow(false); say("Melted. Back to 72 and sunny."); return true; }
      if (v === "confetti" || v === "happy new year" || v === "new year" || v === "party") {
        var thrown = confetti();
        say((newYear ? "Happy New Year." : "No occasion needed.") + (thrown ? "" : " (Your device asks for less motion, so picture the confetti.)"));
        return true;
      }
      if (v === "exit" || v === "quit" || v === "logout" || /^(ok |okay |thanks |thank you )?(bye|goodbye|good bye|bye bye|see ya|see you|see you later|cya|later)( kwame| now| for now)?[.!]*$/.test(v)) {
        say("Bye.");
        setTimeout(function () {
          var tw = $('section[aria-label="Terminal"]');
          if (tw.classList.contains("min") || (phone.matches && sheets[sheets.length - 1] !== tw)) return;
          $(".x", tw).click();
        }, 400);
        return true;
      }
      return false;
    };

    /* Snow: December 22 through 29 in Los Angeles, or any day with the snow command. The page takes on a
       winter-sky tint so white reads as white, flakes of three sizes fall in front of the page, and a mound
       of snow builds on top of every window, the taskbar, and the phone's widgets and dock. With reduced
       motion the flakes hang still and the mounds are there from the start. */
    var snowOn = false, drifts = [], caps = [], flakeLayers = [], watch = null, SVGNS = "http://www.w3.org/2000/svg";
    /* A lumpy mound W wide and H tall. ends is its height at both edges, from 0 (it tapers away at a
       window's corners) to 1. */
    var mound = function (W, H, ends) {
      var n = Math.max(4, Math.round(W / 36)), h = [], i;
      for (i = 0; i <= n; i++) h.push(i === 0 || i === n ? ends : .45 + Math.random() * .55);
      var X = function (k) { return k / n * W; };
      /* the same outline at full height (the snow) and at part height (the shaded foot of the mound) */
      var line = function (part) {
        var Y = function (k) { return H - h[k] * part * (H - 1.5); }, d = "M0 " + Y(0).toFixed(1);
        for (var k = 1; k <= n; k++) d += " Q " + X(k - 1).toFixed(1) + " " + Y(k - 1).toFixed(1) + " " + ((X(k - 1) + X(k)) / 2).toFixed(1) + " " + ((Y(k - 1) + Y(k)) / 2).toFixed(1);
        return d + " L " + W + " " + Y(n).toFixed(1);
      };
      var top = line(1), close = " L " + W + " " + H + " L0 " + H + " Z";
      return { top: top, fill: top + close, foot: line(.4) + close };
    };
    var newMound = function () {
      var el = document.createElementNS(SVGNS, "svg"); el.setAttribute("class", "drift"); el.setAttribute("aria-hidden", "true");
      for (var k = 0; k < 3; k++) el.appendChild(document.createElementNS(SVGNS, "path"));
      return el;
    };
    var drawMound = function (el, W, H, ends) {
      var m = mound(W, H, ends);
      el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("width", W); el.setAttribute("height", H);
      el.childNodes[0].setAttribute("d", m.fill); el.childNodes[1].setAttribute("d", m.foot); el.childNodes[2].setAttribute("d", m.top);
    };
    var moundH = function (W) { return Math.max(12, Math.min(24, Math.round(W / 12))); };
    /* A rounded corner has no flat ledge, so the mound starts where the corner ends */
    var insetOf = function (w) { var rad = parseFloat(getComputedStyle(w).borderTopLeftRadius) || 0; return rad > 8 ? Math.round(rad * .55) : 0; };
    /* Windows on the desk can move, hide, and change order, so their mounds sit beside them and follow */
    var placeDrift = function (o) {
      var w = o.w, hidden = !w.offsetParent || w.classList.contains("sheet") || w.offsetWidth < 40;
      o.el.style.display = hidden ? "none" : "";
      if (hidden) return;
      if (o.ow !== w.offsetWidth) { o.ow = w.offsetWidth; o.inset = insetOf(w); }
      var W = w.offsetWidth - o.inset * 2;
      if (o.W !== W) { o.W = W; o.H = moundH(W); drawMound(o.el, W, o.H, 0); }
      o.el.style.left = (w.offsetLeft + o.inset) + "px"; o.el.style.top = (w.offsetTop - o.H + .5) + "px";
      o.el.style.zIndex = w.style.zIndex || "";
      if (o.el.previousSibling !== w && w.parentNode === desk) desk.insertBefore(o.el, w.nextSibling);
    };
    var placeDrifts = function () { drifts.forEach(placeDrift); caps.forEach(function (o) { o.draw(); }); };
    /* Things that stay put (the taskbar, the phone dock, lock screen notifications) carry their mound inside them */
    var cap = function (host, ends) {
      if (!host) return;
      var el = newMound(); el.classList.add("cap"); host.appendChild(el);
      var o = { el: el, W: 0 };
      o.draw = function () {
        var cs = getComputedStyle(host), inset = insetOf(host), W = host.offsetWidth - inset * 2;
        if (W < 40 || W === o.W) return;
        o.W = W; var H = ends ? 22 : moundH(W); drawMound(el, W, H, ends);
        el.style.left = (inset - (parseFloat(cs.borderLeftWidth) || 0)) + "px"; el.style.top = (.5 - H - (parseFloat(cs.borderTopWidth) || 0)) + "px";
      };
      caps.push(o); o.draw();
    };
    /* Flakes at three depths: far ones are small, faint, and slow; near ones are big and quick. About one
       in five of the nearer flakes is a six-armed snowflake that turns as it falls. */
    var flakeLayer = function (host, count) {
      if (!host) return;
      var el = document.createElement("div"); el.className = "flakes" + (reduce ? " still" : ""); el.setAttribute("aria-hidden", "true");
      var html = "", i;
      for (i = 0; i < count; i++) {
        var r = Math.random(), depth = r < .45 ? 0 : r < .82 ? 1 : 2, glyph = depth > 0 && Math.random() < .22;
        var size = glyph ? 15 + Math.round(Math.random() * 11) : [3, 5, 8][depth] + Math.round(Math.random() * [1, 2, 4][depth]);
        var dur = [20, 14, 9][depth] + Math.random() * [10, 6, 4][depth];
        html += '<i class="d' + depth + (glyph ? " g" : "") + '" style="left:' + (Math.random() * 100).toFixed(1) + "%;--y:" + (Math.random() * 96).toFixed(1) + "%;--z:" + size + "px;--t:" + dur.toFixed(1) + "s;--o:-" + (Math.random() * dur).toFixed(1) + "s;--s:" + (2.5 + Math.random() * 3.5).toFixed(1) + "s;--w:" + (8 + Math.round(Math.random() * 22)) + 'px"></i>';
      }
      el.innerHTML = html; host.appendChild(el); flakeLayers.push(el);
    };
    var snow = function (on) {
      if (on === snowOn) return; snowOn = on;
      document.body.classList.toggle("snowing", on);
      if (!on) {
        drifts.forEach(function (o) { o.el.remove(); }); drifts = [];
        caps.forEach(function (o) { o.el.remove(); }); caps = [];
        flakeLayers.forEach(function (el) { el.remove(); }); flakeLayers = [];
        if (watch) { watch.m.disconnect(); if (watch.r) watch.r.disconnect(); removeEventListener("resize", placeDrifts); watch = null; }
        return;
      }
      var m = new MutationObserver(placeDrifts), r = window.ResizeObserver ? new ResizeObserver(placeDrifts) : null;
      $$(".desk .win, .desk .hero, .desk .wdg").forEach(function (w) {
        if (w.classList.contains("hero") && !phone.matches) return;
        var el = newMound(); desk.appendChild(el);
        drifts.push({ w: w, el: el, W: 0 });
        m.observe(w, { attributes: true, attributeFilter: ["style", "class", "data-start"] }); if (r) r.observe(w);
      });
      cap($(".taskbar"), .55); cap($(".phdock"), 0);
      if (phone.matches) $$(".lockscr .nt").forEach(function (n) { cap(n, 0); });
      watch = { m: m, r: r }; addEventListener("resize", placeDrifts);
      placeDrifts(); setTimeout(placeDrifts, 1300);
      flakeLayer(document.body, phone.matches ? 70 : 150);
      if (phone.matches) flakeLayer($(".lockscr"), 50);
    };
    /* Control Center, on the phone's home screen: pull down from the top right corner. Every control in it
       also lives somewhere else (the Menu, the lock button, Swatches, the terminal), so it is a shortcut. */
    var cc = document.createElement("div"); cc.className = "cc"; cc.id = "cc";
    var ccIcon = function (d) { return '<i aria-hidden="true"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg></i>"; };
    cc.innerHTML = '<div class="win ccp" role="dialog" aria-label="Controls">' +
      '<button type="button" class="cct" id="ccdark" aria-pressed="false">' + ccIcon('<circle cx="10" cy="10" r="7"/><path d="M10 3a7 7 0 0 0 0 14z" fill="currentColor"/>') + "<span>Dark</span></button>" +
      '<button type="button" class="cct" id="ccsnow" aria-pressed="false">' + ccIcon('<path d="M10 2.5v15M3.5 6.2l13 7.6M3.5 13.8l13-7.6M10 5.5L8 3.8M10 5.5l2-1.7M10 14.5l-2 1.7M10 14.5l2 1.7"/>') + "<span>Snow</span></button>" +
      '<button type="button" class="cct" id="cclock">' + ccIcon('<rect x="4" y="9" width="12" height="9" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>') + "<span>Lock</span></button>" +
      '<button type="button" class="cct" id="ccterm"><i aria-hidden="true" class="mono">&gt;_</i><span>Terminal</span></button>' +
      '<div class="ccsw" role="group" aria-label="Accent color">' + colors.map(function (c) { return '<button type="button" style="--c:' + c[0] + '" data-c="' + c[0] + '" aria-label="' + c[1] + '"></button>'; }).join("") + "</div></div>";
    document.body.appendChild(cc); cc.inert = true; /* closed: only faded out, so keep the keyboard and screen readers out of it */
    var ccBack = null;
    var ccSync = function () {
      $("#ccdark").setAttribute("aria-pressed", isDark()); $("#ccsnow").setAttribute("aria-pressed", snowOn);
      $$(".ccsw button", cc).forEach(function (b) { var twin = $('#sw button[data-c="' + b.dataset.c + '"]'); b.setAttribute("aria-pressed", !!twin && twin.getAttribute("aria-pressed") === "true"); });
    };
    var ccSet = function (on) {
      if (on === cc.classList.contains("on")) return;
      if (on && (!phone.matches || document.body.classList.contains("locked"))) return;
      cc.classList.toggle("on", on); cc.inert = !on;
      if (on) { ccBack = document.activeElement; ccSync(); $("#ccdark").focus(); }
      else if (ccBack && ccBack.focus) ccBack.focus();
    };
    cc.addEventListener("click", function (e) {
      if (e.target === cc) { ccSet(false); return; }
      var b = e.target.closest("button"); if (!b) return;
      if (b.id === "ccdark") { if (themeBtn) themeBtn.click(); lk.classList.toggle("dk", isDark()); }
      else if (b.id === "ccsnow") snow(!snowOn);
      else if (b.id === "cclock") { ccBack = null; ccSet(false); lockAgain(); return; }
      else if (b.id === "ccterm") { ccBack = null; ccSet(false); openSheet($('.desk .win[aria-label="Terminal"]')); return; }
      else if (b.dataset.c) { var twin = $('#sw button[data-c="' + b.dataset.c + '"]'); if (twin) twin.click(); }
      ccSync();
    });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && cc.classList.contains("on")) { e.stopImmediatePropagation(); ccSet(false); } }, true);
    if (phone.addEventListener) phone.addEventListener("change", function () { ccSet(false); });
    /* the pull: start on the right half of the top bar and drag down */
    if (bar) {
      var cy = null, ccPulled = false;
      bar.addEventListener("pointerdown", function (e) { cy = phone.matches && e.clientX > innerWidth / 2 ? e.clientY : null; ccPulled = false; });
      bar.addEventListener("pointermove", function (e) { if (cy !== null && e.clientY - cy > 26) { cy = null; ccPulled = true; ccSet(true); } });
      var pullEnd = function () { cy = null; setTimeout(function () { ccPulled = false; }, 350); };
      bar.addEventListener("pointerup", pullEnd); bar.addEventListener("pointercancel", pullEnd);
      /* a pull that began on the Menu or lock button should not also press it */
      bar.addEventListener("click", function (e) { if (ccPulled && e.isTrusted) { ccPulled = false; e.preventDefault(); e.stopPropagation(); } }, true);
    }
    /* and a push back up closes it */
    var py = null, panel = $(".ccp", cc);
    panel.addEventListener("pointerdown", function (e) { py = e.clientY; });
    panel.addEventListener("pointermove", function (e) { if (py !== null && py - e.clientY > 30) { py = null; ccSet(false); } });
    panel.addEventListener("pointerup", function () { py = null; }); panel.addEventListener("pointercancel", function () { py = null; });

    var md = new Date().toLocaleDateString("en-US", { timeZone: "America/Los_Angeles", month: "numeric", day: "numeric" }).split("/");
    if (+md[0] === 12 && +md[1] >= 22 && +md[1] <= 29) snow(true);

    /* Confetti: paper in the six accent colors, plus ink, thrown from the top of the screen. It falls
       once and is gone in about eight seconds. On December 31 and January 1, Los Angeles time, the home
       page throws it once a visit; the terminal throws it any day. Reduced motion: none is thrown. */
    var newYear = (+md[0] === 12 && +md[1] === 31) || (+md[0] === 1 && +md[1] === 1);
    var confetti = function () {
      if (reduce) return false;
      var old = $(".confetti"); if (old) old.remove();
      var layer = document.createElement("div"), paper = ["#ffe24a", "#c9b3ec", "#a9c8ee", "#f1c3e8", "#d99a6c", "#cfd3d8", "#111111"], html = "";
      var n = phone.matches ? 120 : 240, r = Math.random;
      layer.className = "confetti"; layer.setAttribute("aria-hidden", "true");
      for (var ci = 0; ci < n; ci++) {
        var kind = r() < .16 ? " o" : r() < .3 ? " s" : "";
        html += '<i class="' + kind.trim() + '" style="left:' + (r() * 104 - 2).toFixed(1) + "%;--c:" + paper[ci % paper.length] + ";--w:" + (10 + r() * 9).toFixed(1) + "px;--h:" + (15 + r() * 12).toFixed(1) +
          "px;--t:" + (3.4 + r() * 2.6).toFixed(2) + "s;--d:" + (r() * r() * 2.6).toFixed(2) + "s;--x:" + (r() * 120 - 60).toFixed(0) + "px;--a:" + (r() * 360).toFixed(0) + "deg;--f:" + (.5 + r() * .7).toFixed(2) + 's"></i>';
      }
      layer.innerHTML = html; document.body.appendChild(layer);
      setTimeout(function () { layer.remove(); }, 8600);
      return true;
    };
    var partied = false; try { partied = sessionStorage.getItem("confetti") === "1"; } catch (e) {}
    if (newYear && !partied) { setTimeout(confetti, 700); try { sessionStorage.setItem("confetti", "1"); } catch (e) {} }

    /* Konami code, anywhere on the page */
    var seq = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"], pos = 0;
    addEventListener("keydown", function (e) {
      var k = (e.key || "").toLowerCase();
      pos = k === seq[pos] ? pos + 1 : (k === seq[0] ? 1 : 0);
      if (pos < seq.length) return;
      pos = 0;
      document.body.classList.remove("konami"); void document.body.offsetWidth; document.body.classList.add("konami");
      award("konami");
      saveGame({ lives: 30 });
      restore("Terminal");
      say("↑︎ ↑︎ ↓︎ ↓︎ ←︎ →︎ ←︎ →︎ B A · 30 lives granted and saved to Slot 2. You still have to use the contact form.");
    });

  }

  /* Services */
  if (page === "services" && S.services) {
    /* The same list in the form search engines read (schema.org), so it never has to be kept up by hand */
    var ld = $('script[type="application/ld+json"]') || document.createElement("script"); ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "ProfessionalService", name: "Kwame V. Taylor, PMP",
      description: ($('meta[name="description"]') || {}).content || "", url: "https://kwametaylor.github.io/services.html",
      image: "https://kwametaylor.github.io/assets/img/share/home.jpg",
      founder: { "@type": "Person", name: "Kwame V. Taylor", url: "https://kwametaylor.github.io/" },
      address: { "@type": "PostalAddress", addressLocality: "Los Angeles", addressRegion: "CA", addressCountry: "US" },
      hasOfferCatalog: { "@type": "OfferCatalog", name: "Services", itemListElement: S.services.filter(function (s) { return s.name; }).map(function (s) {
        return { "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.line || "" } };
      }) }
    });
    if (!ld.parentNode) document.head.appendChild(ld);
    var rows = $("#rows");
    /* A project that shows the same kind of work, named in the service's proof */
    var proofOf = function (s) {
      var p = s.proof && (S.projects || []).filter(function (x) { return x.name === s.proof; })[0];
      return p ? '<p class="proof">Related work: <a href="projects.html#' + slug(p.name) + '">' + esc(p.name) + "</a>" + (p.stat ? ", <span>" + esc(p.stat.join(" ")) + "</span>" : "") + "</p>" : "";
    };
    rows.innerHTML = S.services.map(function (s, k) {
      return '<li id="' + slug(s.name) + '"><button aria-expanded="false"><small>' + num(k) + "</small><span><b>" + esc(s.name) +
        "</b><span>" + esc(s.line) + '</span></span><i aria-hidden="true">→︎</i></button><div class="inc"><ul>' +
        (s.includes || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
        '</ul>' + proofOf(s) + '<a class="link" href="contact.html?about=' + encodeURIComponent(s.name) + '">Ask about this →︎</a></div></li>';
    }).join("");
    var lis = $$("#rows > li");
    var toggle = function (c, force) {
      lis.forEach(function (li, j) {
        var open = j === c ? (force === undefined ? !li.classList.contains("open") : force) : false;
        li.classList.toggle("open", open);
        $("button", li).setAttribute("aria-expanded", open);
      });
    };
    var sl = arrowList(lis.length, function (c, byKey) {
      lis.forEach(function (li, j) { li.classList.toggle("cur", j === c); });
      if (byKey) $("button", lis[c]).focus();
    }, function (c) { toggle(c); }, lis[0]);
    lis.forEach(function (li, j) {
      var b = $("button", li);
      b.addEventListener("click", function () { sl.go(j); toggle(j); });
      b.addEventListener("mouseenter", function () { sl.go(j); });
      b.addEventListener("focus", function () { sl.go(j); });
    });
    var at = lis.findIndex(function (li) { return "#" + li.id === location.hash; });
    sl.go(at > -1 ? at : 0);
    if (at > -1) toggle(at, true);
    /* Links to a service on this same page (from the side windows) open it too */
    addEventListener("hashchange", function () {
      var h = lis.findIndex(function (li) { return "#" + li.id === location.hash; });
      if (h > -1) { sl.go(h); toggle(h, true); }
    });
  }

  /* Button text for a project link, from its site: "View on GitHub", "View on Streamlit" */
  function linkName(url) {
    var host = ""; try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) {}
    var known = { "github.com": "GitHub", "streamlit.app": "Streamlit", "givedirectly.org": "GiveDirectly" };
    for (var k in known) if (host === k || host.slice(-k.length - 1) === "." + k) return "View on " + known[k];
    return host ? "View on " + host : "Visit";
  }

  /* Projects */
  if (page === "projects" && S.projects) {
    var list = $("#plist"), P = S.projects;
    /* Projects that name a group sit under a heading for it. With no groups there is one heading, "Projects".
       The page already holds this list and the first project (tests/static.js writes them in), and this builds over them. */
    list.innerHTML = (P.some(function (p) { return p.group; }) ? "" : "<h2>Projects</h2>") + P.map(function (p, k) {
      return (p.group && (!k || P[k - 1].group !== p.group) ? "<h2>" + esc(p.group) + "</h2>" : "") + '<button data-k="' + k + '">' + esc(p.name) + "</button>";
    }).join("");
    /* On a tablet each group is a column (site.css), as tall as the longest group and its heading */
    var longest = 0, streak = 0; P.forEach(function (p, k) { streak = k && P[k - 1].group === p.group ? streak + 1 : 1; longest = Math.max(longest, streak); });
    list.style.setProperty("--rows", longest + 1);
    /* A drawn figure for a project with nothing to photograph: numbers, a before and after, or steps. Real text, so it can be read aloud and searched. */
    var figure = function (f) {
      var cap = f.label ? "<figcaption>" + esc(f.label) + "</figcaption>" : "";
      if (f.kind === "change") {
        var top = Math.max(f.before, f.after);
        return '<figure class="pfig change">' + cap + [["Before", f.before, ""], ["After", f.after, " now"]].map(function (r) {
          return '<div class="row' + r[2] + '"><div class="who">' + r[0] + '</div><div class="track"><div class="fill" style="--w:' + Math.round(r[1] / top * 100) + '"><b>' + esc(String(r[1])) + "</b></div></div></div>";
        }).join("") + '<p class="unit">' + esc(f.unit) + "</p></figure>";
      }
      if (f.kind === "steps") return '<figure class="pfig steps">' + cap + "<ol>" + f.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></figure>";
      return '<figure class="pfig stats">' + cap + (f.items || []).map(function (x) { return '<div class="stat' + (x.value.length > 8 ? " long" : "") + '"><b>' + esc(x.value) + "</b><small>" + esc(x.label) + "</small></div>"; }).join("") + "</figure>";
    };
    var btns = $$("button", list);
    var show = function (c) {
      var p = P[c];
      btns.forEach(function (b, j) { b.classList.toggle("cur", j === c); b.setAttribute("aria-current", j === c); });
      $("#pmeta").textContent = [p.status, p.year, p.stack].filter(Boolean).join(" · ");
      $("#pname").textContent = p.name;
      /* A placeholder sentence ("A short description will go here.") stays off the page */
      $("#ptext").textContent = (p.text || "").replace(/[^.!?]*will go here[.!?]?/gi, "").trim();
      $("#ppath").innerHTML = 'Projects<span class="sub"> / ' + esc(p.name) + "</span>";
      $("#pgo").innerHTML = p.link
        ? '<a class="cta" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || linkName(p.link)) + ' <b>↗︎</b></a>'
        : '<a class="cta" href="contact.html?about=' + encodeURIComponent(p.name) + '">Ask about this project <b>→︎</b></a>' +
          '<span class="mute">' + (p.note ? esc(p.note) : p.status === "In progress" ? "In progress. No link yet." : "Link to come.") + "</span>";
      /* On a phone the list is a row that scrolls sideways, so each project ends with a way on to the next and says where it sits */
      var nx = (c + 1) % P.length;
      $("#pgo").insertAdjacentHTML("beforeend", '<p class="pnext"><span>' + (c + 1) + " of " + P.length + '</span><button type="button" data-k="' + nx + '">' + (nx ? "Next: " : "Back to the first: ") + esc(P[nx].name) + " <b>→︎</b></button></p>");
      var shot = $("#pshot");
      shot.className = "shot" + (p.image ? " pic" : p.fig ? " drawn" : " none");
      /* On a phone the list is a row of chips: keep the chosen one in view */
      var row = btns[c].parentNode; if (row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, btns[c].offsetLeft - 14);
      if (p.image) shot.innerHTML = '<a href="' + esc(p.image) + '" target="_blank" rel="noopener" title="Open the picture at full size"><img src="' + esc(p.image) + '" alt="' + esc(p.alt || "Screenshot of " + p.name) + '"></a>' + (p.credit ? '<p class="cap">' + esc(p.credit) + "</p>" : "");
      else if (p.fig) shot.innerHTML = figure(p.fig);
      else {
        if (!$("i", shot)) shot.innerHTML = "<i></i><i></i><i></i><i></i><i></i><span>Preview to come</span>";
        $$("i", shot).forEach(function (b, j) { b.style.setProperty("--h", 25 + ((c * 37 + j * 53) % 70)); });
      }
      try { history.replaceState(null, "", "#" + slug(p.name)); } catch (e) {}
    };
    /* For printing: every project in one list, since paper cannot click through them. Hidden on screens. */
    var written = $(".printall"); if (written) written.parentNode.removeChild(written);
    $(".panes").insertAdjacentHTML("afterend", '<div class="printall">' + P.map(function (p) {
      var words = (p.text || "").replace(/[^.!?]*will go here[.!?]?/gi, "").trim(), facts = [p.status, p.year, p.stack].filter(Boolean).join(" \u00b7 ");
      return "<article>" + (facts ? '<p class="meta">' + esc(facts) + "</p>" : "") + '<h2 class="h">' + esc(p.name) + "</h2>" + (words ? '<p class="t">' + esc(words) + "</p>" : "") +
        (p.image ? '<figure class="ppic"><img src="' + esc(p.image) + '" alt="' + esc(p.alt || "Screenshot of " + p.name) + '" loading="lazy">' + (p.credit ? "<figcaption>" + esc(p.credit) + "</figcaption>" : "") + "</figure>" : "") +
        (p.fig ? figure(p.fig) : "") +
        (p.link ? '<p class="lk"><a href="' + esc(p.link) + '">' + esc(p.linkLabel || linkName(p.link)) + "</a></p>" : "") + "</article>";
    }).join("") + "</div>");
    var pl = arrowList(P.length, function (c, byKey) { show(c); if (byKey) btns[c].focus(); }, null, btns[0]);
    btns.forEach(function (b, j) { b.addEventListener("click", function () { pl.go(j); }); });
    $("#pgo").addEventListener("click", function (e) {
      var b = e.target.closest(".pnext button"); if (!b) return;
      pl.go(+b.dataset.k);
      /* start the next project at its top, with focus on its name for people using a keyboard or a screen reader */
      var name = $("#pname"); name.tabIndex = -1; name.focus({ preventScroll: true });
      var top = $(".panes").getBoundingClientRect().top + window.pageYOffset - 56; window.scrollTo(0, Math.max(0, top));
    });
    var fromHash = function () { for (var k = 0; k < P.length; k++) if ("#" + slug(P[k].name) === location.hash) return k; return -1; };
    pl.go(fromHash() > -1 ? fromHash() : 0);
    /* A link to another project followed while this page is open (the address changes, the page does not reload) */
    addEventListener("hashchange", function () { var k = fromHash(); if (k > -1 && k !== pl.cur()) pl.go(k); });
  }

  /* Design work */
  if (page === "design" && S.design) {
    var gal = $("#gal"), chips = $("#chips"), D = S.design;
    var types = D.map(function (d) { return d.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
    chips.innerHTML = ["All"].concat(types).map(function (t, i) {
      return '<button aria-pressed="' + (i === 0) + '">' + esc(t) + "</button>";
    }).join("");
    /* One type needs no filter. A gallery of real pictures shows each whole, at its own shape, two across. */
    chips.hidden = types.length < 2;
    gal.classList.toggle("pics", D.every(function (d) { return d.image; }));
    gal.innerHTML = D.map(function (d, k) {
      return '<button class="tile ' + (d.image ? "pic" : esc(d.shape || "square") + " " + esc(d.tone || "")) + '" data-k="' + k + '" data-type="' + esc(d.type) + '"' + (d.image && d.w && d.h ? ' style="--r:' + d.w + " / " + d.h + '"' : "") + ">" +
        (d.image ? '<img src="' + esc(d.image) + '" alt="' + esc(d.alt || d.title) + '"' + (d.w && d.h ? ' width="' + d.w + '" height="' + d.h + '"' : "") + ' loading="lazy"><span class="cap">' + esc(d.title) + "</span>"
          : '<span class="vh">' + esc(d.title) + '. </span><span aria-hidden="true">' + esc(d.glyph || "") + '</span><span class="cap">' + esc(d.type) + "</span>") + "</button>";
    }).join("");
    var count = $("#gcount"); if (count) count.textContent = D.length + (D.length === 1 ? " piece" : " pieces");
    /* The chosen filter is kept in the address (design.html?type=logos), so a filtered view can be linked. */
    var showType = function (b) {
      $$("button", chips).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      $$(".tile", gal).forEach(function (t) { t.hidden = b.textContent !== "All" && t.dataset.type !== b.textContent; });
    };
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      showType(b);
      try { history.replaceState(null, "", b.textContent === "All" ? location.pathname : "?type=" + slug(b.textContent)); } catch (err) {}
    });
    var wanted = (/[?&]type=([^&#]*)/.exec(location.search) || [])[1];
    if (wanted) $$("button", chips).forEach(function (x) { try { if (slug(x.textContent) === slug(decodeURIComponent(wanted))) showType(x); } catch (err) {} });
    var dlg = $("#viewer");
    /* The pieces the viewer steps through are the ones the filter is showing, in the order on the page */
    var vnow = 0, shownTiles = function () { return $$(".tile", gal).filter(function (x) { return !x.hidden; }); };
    var view = function (t) {
      var d = D[+t.dataset.k], all = shownTiles(); vnow = all.indexOf(t);
      $("#vcount").textContent = (vnow + 1) + " of " + all.length;
      $("#vprev").disabled = vnow < 1; $("#vnext").disabled = vnow > all.length - 2;
      $("#vtitle").textContent = d.title;
      var big = $("#vbig");
      big.className = "big tile " + (d.image ? "pic" : d.tone || "");
      big.style.aspectRatio = d.image && d.w && d.h ? d.w + " / " + d.h : "";
      big.innerHTML = d.image ? '<img src="' + esc(d.image) + '" alt="' + esc(d.alt || d.title) + '">' : '<span aria-hidden="true">' + esc(d.glyph || "") + "</span>";
      var vnote = $("#vnote"); if (vnote) { vnote.textContent = d.note || ""; vnote.hidden = !d.note; }
      $("#vcap").textContent = d.type;
    };
    /* At either end the button just used is switched off, so the focus goes to the other one. Left where it was, it
       would fall out of the viewer and the arrow keys would stop working. */
    var step = function (by) {
      var all = shownTiles(), t = all[vnow + by], had = document.activeElement; if (!t) return;
      view(t);
      if (had && had.disabled) (had.id === "vprev" ? $("#vnext") : $("#vprev")).focus();
    };
    gal.addEventListener("click", function (e) {
      var t = e.target.closest(".tile"); if (!t || !dlg.showModal) return;
      view(t); dlg.showModal();
    });
    $("#vprev").addEventListener("click", function () { step(-1); });
    $("#vnext").addEventListener("click", function () { step(1); });
    dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
    $("#vclose").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* Design page: Tracking. One slider for letter spacing, with the mood each setting gives a word. */
  var tword = $("#tword");
  if (tword) {
    var slide = $("#tslide"), mood = $("#tmood"), ghost = $("#tghost"), status = $("#tstatus"), target = null;
    var moods = [[-0.06, "Fashion cover. Tight and loud."], [-0.015, "Headline. Confident."], [0.03, "Book text. The default."],
      [0.12, "Labels and small caps. Calm."], [0.3, "Luxury brand. Expensive."], [9, "Movie poster. Epic."]];
    var moodFor = function (v) { for (var i = 0; i < moods.length; i++) if (v < moods[i][0]) return moods[i][1]; };
    var upd = function () {
      var v = +slide.value; tword.style.letterSpacing = v + "em";
      mood.textContent = (v >= 0 ? "+" : "") + Math.round(v * 1000) + " · " + moodFor(v);
      if (target !== null) {
        if (Math.abs(v - target) < .02) { status.textContent = "Matched. That's the " + moodFor(target).split(".")[0] + " look."; ghost.classList.add("hit"); target = null; }
        else status.textContent = v < target ? "Looser..." : "Tighter...";
      }
    };
    var setWord = function () { var t = $("#tinput").value.trim() || "KWAME"; tword.textContent = t; ghost.textContent = t; };
    slide.addEventListener("input", upd);
    $("#tinput").addEventListener("input", setWord);
    if ($("#tmatch")) $("#tmatch").addEventListener("click", function () {
      var picks = [-0.08, -0.03, 0.08, 0.2, 0.45]; target = picks[Math.floor(Math.random() * picks.length)];
      ghost.style.letterSpacing = target + "em"; ghost.classList.remove("hit"); ghost.classList.add("on");
      slide.value = 0.01; upd(); status.textContent = "Slide until your word sits on the outline.";
    });
    setWord(); upd();
  }

  /* Thank-you page: greet the sender by first name when the form passed one along */
  if (page === "thanks") {
    var nm = ""; try { nm = sessionStorage.getItem("sentName") || ""; } catch (e) {}
    if (nm) $("#thx").innerHTML = 'Thanks<em>,</em><br>' + esc(nm) + ".";
  }

  /* About: organizations */
  if (page === "about" && S.champions) {
    $("#bm").innerHTML = S.champions.map(function (c) {
      return '<li><a href="' + esc(c.url) + '" target="_blank" rel="noopener"><span>' + esc(c.name) + '</span><span aria-hidden="true">↗︎</span></a></li>';
    }).join("") + '<li class="mute">More to come</li>';
  }

  /* Not found: orbiting links */
  if (page === "404") {
    var sky = $(".orbit");
    var B = [["Services", 46, .32, .30, 0.6, 70], ["Projects", 30, .40, .36, 2.5, 90], ["Design", 54, .46, .41, 4.2, 110], ["About", 38, .36, .45, 5.4, 130], ["Contact", 24, .48, .47, 1.2, 150]];
    var els = B.map(function (b) {
      var r = document.createElement("div"); r.className = "ring"; sky.appendChild(r);
      var a = document.createElement("a"); a.className = "planet"; a.href = "/" + b[0].toLowerCase() + ".html";
      a.style.setProperty("--d", b[1]); a.innerHTML = "<u></u><span>" + b[0] + "</span>"; sky.appendChild(a);
      var o = { b: b, r: r, a: a, t: b[4], sp: 1, hold: false };
      ["mouseenter", "focus"].forEach(function (ev) { a.addEventListener(ev, function () { o.hold = true; r.classList.add("on"); }); });
      ["mouseleave", "blur"].forEach(function (ev) { a.addEventListener(ev, function () { o.hold = false; r.classList.remove("on"); }); });
      return o;
    });
    var last = performance.now();
    var frame = function (now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var W = sky.clientWidth, H = sky.clientHeight;
      els.forEach(function (o) {
        var A = o.b[2] * W, Bb = o.b[3] * H;
        o.r.style.width = 2 * A + "px"; o.r.style.height = 2 * Bb + "px";
        o.sp += ((o.hold ? 0 : 1) - o.sp) * .12;
        if (!reduce) o.t += dt * o.sp * 2 * Math.PI / o.b[5];
        var x = W / 2 + A * Math.cos(o.t) - o.b[1] / 2, y = H * .48 + Bb * Math.sin(o.t) - o.b[1] / 2;
        o.a.style.transform = "translate(" + x + "px," + y + "px)";
        o.a.style.zIndex = Math.sin(o.t) > 0 ? 20 : 5;
      });
      if (!reduce) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    /* Standing still, the links are placed once; place them again whenever the space changes size (the window, a late font, the terminal arriving) */
    if (reduce) { if (window.ResizeObserver) new ResizeObserver(function () { frame(performance.now()); }).observe(sky); else addEventListener("resize", function () { frame(performance.now()); }); }
  }

  /* The small terminal on the Not found and No signal pages: questions, ls, and open. The tricks and
     games stay on the home page. */
  if ((page === "404" || page === "offline") && $("#tf")) {
    var mout = $("#tout"), min = $("#ti"), mpages = PAGES;
    var msay = function (t) { var p = document.createElement("p"); p.innerHTML = t; mout.appendChild(p); mout.scrollTop = 1e6; };
    var mlinked = function (t) { return openLinks(t, "/"); };
    $("#tf").addEventListener("submit", function (e) {
      e.preventDefault();
      var v = min.value.trim(), w = v.toLowerCase().split(/\s+/); min.value = "";
      if (!v) return;
      msay("<b>kwame $</b> " + esc(v));
      var to = w[0] === "open" || w[0] === "cd" ? (w[1] || "").replace(/\.html$/, "") : "";
      if (w[0] === "help") msay("Ask about Kwame in plain words, for example: what does Kwame do? Commands: ls, open &lt;page&gt;, home, clear. The tricks and games are in the terminal on the home page.");
      else if (w[0] === "ls") msay("index.html  " + mpages.map(function (p) { return p + ".html"; }).join("  "));
      else if (w[0] === "clear") mout.innerHTML = "";
      else if (w[0] === "home" || w[0] === "exit" || w[0] === "quit" || /^(index|home|desktop|~|\/|\.\.)$/.test(to)) { msay("Going home..."); location.href = "/index.html"; }
      else if (mpages.indexOf(to) > -1) { msay("Opening " + to + "..."); location.href = "/" + to + ".html"; }
      else if (w[0] === "open" || w[0] === "cd") msay("No page called " + esc(w[1] || "") + ". Try ls.");
      else if ((S.secrets || []).indexOf(v.toLowerCase()) > -1) msay('That one runs in the terminal on the home page. Type <a href="/index.html">home</a> to go there.');
      else msay(mlinked(answer(v)));
    });
    $("#term").addEventListener("click", function (e) { if (!e.target.closest("a") && !String(getSelection())) min.focus(); });
  }

  /* No signal: go back to the page that was asked for as soon as the connection returns */
  if (page === "offline") {
    var again = function () { location.reload(); };
    addEventListener("online", again);
    if ($("#retry")) $("#retry").addEventListener("click", again);
  }

  /* Keep a copy of the site on the visitor's device, so it opens with no signal. The work is done by
     sw.js. It only runs on the live site (https), so a preview on your own computer is never cached. */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
  }

  /* Contact form */
  if (page === "contact") {
    var form = $("#form"), fstat = $("#fstatus"), send = $("#send");
    var about = new URLSearchParams(location.search).get("about");
    if (about) $("#subject").value = about.slice(0, 120);
    /* write kwame <words> in the terminal opens this page with those words already in the message */
    var preset = new URLSearchParams(location.search).get("msg");
    if (preset) $("#message").value = preset.slice(0, 1000);
    /* Phone: the message bubble grows with what is typed, so the first line never scrolls out of it */
    var msgBox = $("#message"), grow = function () { msgBox.style.height = ""; if (phone.matches) msgBox.style.height = msgBox.scrollHeight + "px"; };
    msgBox.addEventListener("input", grow); addEventListener("resize", grow); grow();
    /* Phone: the form reads as a message thread. Kwame's side opens it; the visitor's reply is the form. */
    var svcAsked = about && (S.services || []).filter(function (s) { return s.name === about; })[0];
    /* On a computer there is no thread, so the message box itself says what would help */
    var projAsked = about && !svcAsked && (S.projects || []).filter(function (p) { return p.name === about; })[0];
    if (svcAsked) msgBox.placeholder = "A few details about what you have now will help me answer.";
    if (projAsked) msgBox.placeholder = "What would you like to know about it?";
    /* The thread is in contact.html (tests/static.js). Coming from a service adds a second bubble, which takes the tail: only the last has one. */
    var firstBub = $(".thread .bub", form);
    if ((svcAsked || projAsked) && firstBub) {
      var more = firstBub.cloneNode(true), tail = $(".tail", firstBub);
      more.lastChild.textContent = projAsked ? "You're asking about a project: " + projAsked.name + ". What would you like to know?" : "You're asking about " + svcAsked.name.charAt(0).toLowerCase() + svcAsked.name.slice(1) + ". A few details about what you have now will help me answer.";
      if (tail) tail.remove();
      firstBub.parentNode.appendChild(more);
    }
    /* Subject suggestions: every service by name, plus the two other reasons people write */
    $("#topics").innerHTML = (S.services || []).map(function (s) { return s.name; }).concat(["A role or job opportunity", "Something else"]).map(function (t) { return '<option value="' + esc(t) + '">'; }).join("");
    form.noValidate = true;   /* the script checks the fields itself, in the page's own words */
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!S.formEndpoint) { fstat.textContent = "This form is not connected yet. Please reach me on LinkedIn for now."; return; }
      /* Say what is missing in the line beside Send, in plain words, and put the cursor there */
      var bad = null;
      [["#name", "Add your name so I know who is writing."], ["#email", "Add your email address so I can reply."], ["#message", "Write a message first."]].some(function (n) {
        var el = $(n[0]);
        if (!el.value.trim()) bad = [el, n[1]];
        else if (el.type === "email" && !el.checkValidity()) bad = [el, "That email address does not look right. Check it so my reply reaches you."];
        return !!bad;
      });
      $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
      fstat.classList.toggle("err", !!bad);
      if (bad) { fstat.textContent = bad[1]; bad[0].setAttribute("aria-invalid", "true"); bad[0].focus(); return; }
      send.disabled = true; fstat.textContent = "Sending.";
      fetch(S.formEndpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error();
          var first = ($("#name").value || "").trim().split(/\s+/)[0].slice(0, 40);
          try { sessionStorage.setItem("sentName", first); sessionStorage.setItem("sent", "1"); } catch (e) {}
          form.reset(); fstat.textContent = "Sent. Thank you.";
          location.href = "thanks.html";
        })
        .catch(function () {
          fstat.classList.add("err");
          fstat.textContent = navigator.onLine === false ? "You look offline. Your message is still here. Send it again once you are back online."
            : "That did not send. Your message is still here. Please try again, or reach me on LinkedIn.";
        })
        .then(function () { send.disabled = false; });
    });
  }
})();
