/* Behavior every page shares, and the inner pages' own. The home page's desktop, terminal, and phone are in home.js.
   Content comes from content.js, and the terminal's answers from answers.js. */
(function () {
  "use strict";
  /* Without the content (content.js did not load) there is nothing to build with: leave the page as it was written,
     with the styles for a page whose scripts did not run */
  if (!window.SITE) { document.documentElement.className = ""; return; }
  var S = window.SITE;
  var page = document.body.dataset.page;
  /* The 404 and No signal pages can show at any address, so their links start from the site's root */
  var root = page === "404" || page === "offline" ? "/" : "";
  /* Whether to hold still: the device asks for reduced motion, or the visitor chose "Pause motion" (kept for the visit).
     Ask each time with still(); anything that keeps moving also listens for the "still" event. */
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches, paused = false;
  try { paused = sessionStorage.getItem("still") === "1"; } catch (e) {}
  var still = function () { return calm || paused; };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  /* ===== Small functions: no page and no storage, only what they are given. tests/unit.js runs these as written. ===== */
  /* A name as it appears in an address: "AI prompt library" is "ai-prompt-library" */
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  /* Where a link to a project goes: its case study, or its place on the Projects page */
  function projectPage(p) { return p.study ? slug(p.name) + ".html" : "projects.html#" + slug(p.name); }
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
  /* Case studies, by address: projects marked study in content.js */
  function studiesOf(projects) { return (projects || []).filter(function (p) { return p.study; }).map(function (p) { return slug(p.name); }); }
  var STUDIES = studiesOf(typeof window === "undefined" ? [] : (window.SITE || {}).projects);
  /* A terminal answer made safe, with each "open services" in it turned into a link to that page.
     from is "" on a page at the site's root and "/" on the Not found page, which can show at any depth. */
  function openLinks(t, from) { return esc(t).replace(new RegExp("\\bopen (" + PAGES.concat(STUDIES).join("|") + ")\\b", "g"), '<a href="' + from + '$1.html">open $1</a>'); }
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
    if (S.phrases.length > 1 ) {
      setInterval(function () {
        if (still()) return;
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
      if (still()) return;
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
      fsBtn.setAttribute("aria-pressed", on); /* pressed says it is on; the name stays "Full screen" */
      setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 120);
    };
    document.addEventListener("fullscreenchange", fsSync); document.addEventListener("webkitfullscreenchange", fsSync);
  }
  /* ===== Phones: a Menu button on every page ===== */
  var phone = matchMedia("(max-width: 700px)");
  /* Stacked windows instead of a desktop: tablets, and phones held sideways */
  var stackMq = matchMedia("(max-width: 900px), (max-height: 500px) and (pointer: coarse)");
  var stacked = function () { return stackMq.matches; };
  /* While something covers the page (the lock screen, the phone's Menu or Control Center), everything else in the body is
     out of the keyboard's reach. Afterward only what this took is given back: a closed menu is out of reach for its own
     reasons and stays that way. Notices stay readable. */
  var behind = function (front, on) {
    [].forEach.call(document.body.children, function (c) {
      if (c === front || c === toastHost || c.tagName === "SCRIPT") return;
      if (on) { if (!c.inert) { c.inert = true; c.setAttribute("data-behind", ""); } }
      else if (c.hasAttribute("data-behind")) { c.inert = false; c.removeAttribute("data-behind"); }
    });
  };
  /* "Pause motion": in the Start menu and the phone's Menu on the home page, in the top bar of the other two pages where something
     keeps moving (the phrase on the thank-you page, the orbit on Not found). Not shown when the device already asks for none. */
  var moving = !calm && !!($(".swap") || $(".orbit")), motionBtns = [];
  var motionLabel = function () {
    motionBtns.forEach(function (b) {
      var t = paused ? "Play motion" : "Pause motion";
      if (b.classList.contains("fsbtn")) { b.setAttribute("aria-label", t); b.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="' + (paused ? "M4 2.5v11l9-5.5z" : "M4 3h3v10H4zM9 3h3v10H9z") + '" fill="currentColor"/></svg>'; }
      else b.textContent = t;
    });
    document.documentElement.classList.toggle("still", paused);
  };
  var motionBtn = function (b) {
    motionBtns.push(b); b.hidden = false;
    b.addEventListener("click", function () {
      paused = !paused; try { sessionStorage.setItem("still", paused ? "1" : "0"); } catch (e) {}
      motionLabel(); document.dispatchEvent(new Event("still"));
      /* Playing again starts what keeps moving. What had already arrived (windows, the dock) is set down in place, not played in again. */
      if (!paused && document.getAnimations) document.getAnimations().forEach(function (a) { if (a.effect && a.effect.getComputedTiming().iterations !== Infinity) a.finish(); });
    });
  };
  if (moving && page !== "home" && $(".bar .r")) {
    var mob = document.createElement("button"); mob.type = "button"; mob.className = "fsbtn"; mob.id = "motion";
    $(".bar .r").insertBefore(mob, $("#fsbtn")); motionBtn(mob);
  } else if (moving && $("#motion")) motionBtn($("#motion"));
  var bar = $(".bar");
  if (bar) {
    var mb = document.createElement("button");
    mb.className = "menubtn"; mb.type = "button"; mb.setAttribute("aria-expanded", "false"); mb.setAttribute("aria-controls", "msheet");
    mb.innerHTML = "Menu <i aria-hidden=\"true\"></i>";
    bar.appendChild(mb);
    var here = page === "thanks" ? "contact" : page === "case" ? "projects" : page;
    var links = [["index", "Home"], ["services", "Services"], ["projects", "Projects"], ["design", "Design work"], ["about", "About"], ["contact", "Contact"]];
    var sh = document.createElement("div");
    sh.className = "msheet"; sh.id = "msheet";
    sh.innerHTML = '<div class="win" role="dialog" aria-label="Menu"><div class="tb">Kwame V. Taylor / Site</div><nav aria-label="Menu">' +
      links.map(function (l) { var on = l[0] === here || (l[0] === "index" && here === "home"); return '<a href="' + root + l[0] + '.html"' + (on ? ' aria-current="' + (page === "case" ? "true" : "page") + '"' : "") + "><span>" + l[1] + "</span><small>" + (on && page !== "case" ? "You are here" : "") + "</small></a>"; }).join("") +
      '</nav><div class="mfoot"><button type="button" class="mtheme"></button>' + (moving ? '<button type="button" class="mmotion"></button>' : "") + '<span><a href="https://www.linkedin.com/in/kwame-v-taylor" target="_blank" rel="noopener">LinkedIn</a><a href="https://github.com/KwameTaylor" target="_blank" rel="noopener">GitHub</a></span></div></div>';
    document.body.appendChild(sh);
    sh.inert = true; /* closed: it is only faded out, so keep the keyboard and screen readers out of it */
    if (moving) motionBtn($(".mmotion", sh));
    var mt = $(".mtheme", sh);
    var mtLabel = function () { mt.textContent = isDark() ? "Light mode" : "Dark mode"; };
    mtLabel();
    var setSheet = function (on) {
      if (on === sh.classList.contains("on")) return;
      sh.classList.toggle("on", on); sh.inert = !on; mb.setAttribute("aria-expanded", on);
      behind(sh, on); if (on && bar.parentNode === document.body) bar.inert = false; /* the Menu button, in the bar, also closes it */
      if (on) { mtLabel(); $("nav a", sh).focus(); }
    };
    mb.addEventListener("click", function () { setSheet(!sh.classList.contains("on")); });
    sh.addEventListener("click", function (e) { if (e.target === sh) setSheet(false); });
    mt.addEventListener("click", function () { if (themeBtn) themeBtn.click(); mtLabel(); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && sh.classList.contains("on")) { setSheet(false); mb.focus(); } });
    if (phone.addEventListener) phone.addEventListener("change", function () { setSheet(false); });
    document.addEventListener("lock", function () { setSheet(false); });
  }


  motionLabel();

  /* ===== Phones: the dock. Four pages on the home screen; on every other page it also has Home. ===== */
  var ico = function (d) { return '<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' + d + "</svg>"; };
  var dockIcons = [["services.html", "i-svg", ico('<path d="M10 8h12M10 14h12M10 20h12"/><rect x="5" y="7" width="2" height="2" fill="currentColor" stroke="none"/><rect x="5" y="13" width="2" height="2" fill="currentColor" stroke="none"/><rect x="5" y="19" width="2" height="2" fill="currentColor" stroke="none"/>'), "Services"],
    ["projects.html", "i-svg", ico('<path d="M4 8.5V21a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1V10.5a1 1 0 0 0-1-1H13l-2-2.5H5a1 1 0 0 0-1 1z"/>'), "Projects"],
    ["design.html", "", "Aa", "Design"],
    ["contact.html", "i-svg", ico('<rect x="4" y="7.5" width="20" height="14" rx="1"/><path d="M4.5 8l9.5 7.5L23.5 8"/>'), "Contact"]];
  var makeDock = function (parent) {
    var here = (page === "thanks" ? "contact" : page === "case" ? "projects" : page) + ".html";
    var list = page === "home" ? dockIcons : [["index.html", "i-svg", ico('<path d="M4.5 13.5L14 5l9.5 8.5"/><path d="M7 11.5V23h14V11.5"/><path d="M11.5 23v-6.5h5V23"/>'), "Home"]].concat(dockIcons);
    var pd = document.createElement("nav"); pd.className = "phdock" + (page === "home" ? "" : " tabs"); pd.setAttribute("aria-label", page === "home" ? "Dock" : "Tabs");
    pd.innerHTML = list.map(function (d) { return '<a class="ic ' + d[1] + '" href="' + root + d[0] + '"' + (d[0] === here ? ' aria-current="' + (page === "case" ? "true" : "page") + '"' : "") + '><i aria-hidden="true">' + d[2] + "</i><span>" + d[3] + "</span></a>"; }).join("");
    parent.appendChild(pd);
  };
  if (page !== "home" && bar) makeDock(document.body);

  /* Start menu on the home taskbar */
  var sb = $("#startbtn"), sm = $("#startmenu");
  if (sb) {
    var setMenu = function (open) { sm.hidden = !open; sb.setAttribute("aria-expanded", open); };
    sb.addEventListener("click", function (e) { e.stopPropagation(); setMenu(sm.hidden); if (!sm.hidden) $("a", sm).focus(); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".start")) setMenu(false); });
    sm.parentNode.addEventListener("focusout", function (e) { if (e.relatedTarget && !sm.parentNode.contains(e.relatedTarget)) setMenu(false); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && !sm.hidden) { setMenu(false); sb.focus(); } });
    /* Keyboard shortcuts: a list in a dialog, from the Start menu or Ctrl and /. Add a row here when a shortcut is added. */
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
          ["Ctrl and /", "Show this list."]];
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
      /* With Ctrl (Command on a Mac), never a bare key: someone who speaks their typing would open it by accident */
      if (e.key !== "/" || !(e.ctrlKey || e.metaKey) || e.altKey || stacked()) return;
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
  if ((page === "home" || page === "404" || page === "offline") && S.facts) {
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
      return p ? '<p class="proof">Related work: <a href="' + projectPage(p) + '">' + esc(p.name) + "</a>" + (p.stat ? ", <span>" + esc(p.stat.join(" ")) + "</span>" : "") + "</p>" : "";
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
      $("#pgo").innerHTML = p.study ? '<a class="cta" href="' + slug(p.name) + '.html">Read the case study <b>→︎</b></a>' +
          (p.link ? '<a class="link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || linkName(p.link)) + " ↗︎</a>" : "")
        : p.link
        ? '<a class="cta" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || linkName(p.link)) + ' <b>↗︎</b></a>'
        : '<a class="cta" href="contact.html?about=' + encodeURIComponent(p.name) + '">Ask about this project <b>→︎</b></a>' +
          '<span class="mute">' + (p.note ? esc(p.note) : p.status === "In progress" ? "In progress. No link yet." : "Link to come.") + "</span>";
      /* On a phone the list is a row that scrolls sideways, so each project ends with a way on to the next and says where it sits */
      var nx = (c + 1) % P.length;
      $("#pgo").insertAdjacentHTML("beforeend", '<p class="pnext"><span>' + (c + 1) + " of " + P.length + '</span><button type="button" data-k="' + nx + '">' + (nx ? "Next: " : "Back to the first: ") + esc(P[nx].name) + " <b>→︎</b></button></p>");
      var shot = $("#pshot");
      shot.className = "shot" + (p.image ? " pic" : p.fig ? " drawn" : " none");
      /* On a phone the list is a row of chips: keep the chosen one in view */
      var row = btns[c].parentNode; if (row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, btns[c].offsetLeft - row.offsetLeft - 8);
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
        (p.study ? '<p class="lk"><a href="' + slug(p.name) + '.html">Read the case study</a></p>' : "") +
        (p.link ? '<p class="lk"><a href="' + esc(p.link) + '">' + esc(p.linkLabel || linkName(p.link)) + "</a></p>" : "") + "</article>";
    }).join("") + "</div>");
    var pl = arrowList(P.length, function (c, byKey) { show(c); if (byKey) btns[c].focus(); }, null, btns[0]);
    /* On a phone the list is one row of buttons. "All 16" opens it out into the whole list, under its headings, until a project is chosen. */
    var all = $("#pall"), panes = $(".panes");
    all.textContent = "All " + P.length;
    var setAll = function (on) { panes.classList.toggle("all", on); all.setAttribute("aria-expanded", on); };
    var toTop = function () { window.scrollTo(0, Math.max(0, panes.getBoundingClientRect().top + window.pageYOffset - 56)); };
    all.addEventListener("click", function () { setAll(!panes.classList.contains("all")); });
    btns.forEach(function (b, j) { b.addEventListener("click", function () { var was = panes.classList.contains("all"); setAll(false); pl.go(j); if (was) toTop(); }); });
    $("#pgo").addEventListener("click", function (e) {
      var b = e.target.closest(".pnext button"); if (!b) return;
      setAll(false); pl.go(+b.dataset.k);
      /* start the next project at its top, with focus on its name for people using a keyboard or a screen reader */
      var name = $("#pname"); name.tabIndex = -1; name.focus({ preventScroll: true });
      toTop();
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
      $("#vsaid").textContent = $("#vtitle").textContent + ", " + $("#vcount").textContent;
    };
    gal.addEventListener("click", function (e) {
      var t = e.target.closest(".tile"); if (!t || !dlg.showModal) return;
      view(t); dlg.showModal();
    });
    $("#vprev").addEventListener("click", function () { step(-1); });
    $("#vnext").addEventListener("click", function () { step(1); });
    dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
    $("#vclose").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () { $("#vsaid").textContent = ""; var t = shownTiles()[vnow]; if (t) t.focus(); });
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

  /* Keyboard: a browser leaves a control alone when any part of it shows, even if most of it is cut off by the edge of a row
     or sits under a bar. Bring the whole control into view. (On the home page, home.js lifts the window it is in.) */
  if (page !== "home") document.addEventListener("focusin", function (e) {
    var el = e.target; if (!el.matches || !el.matches("a:focus-visible, button:focus-visible")) return;
    requestAnimationFrame(function () {
      if (document.activeElement !== el) return; /* the keyboard has already moved on */
      var r = el.getBoundingClientRect(), row = el.closest(".side"), box = row && row.scrollWidth > row.clientWidth ? row.getBoundingClientRect() : { left: 0, right: innerWidth };
      var dock = $(".phdock.tabs"), top = el.closest(".bar, .phdock, .msheet") || !bar ? 0 : bar.getBoundingClientRect().bottom, end = top && dock && dock.offsetHeight ? dock.getBoundingClientRect().top : innerHeight;
      var across = r.left < box.left || r.right > box.right, down = r.top < top || r.bottom > end;
      if (across || down) el.scrollIntoView({ block: down ? "center" : "nearest", inline: across ? "center" : "nearest" });
    });
  });

  /* Not found: orbiting links */
  if (page === "404") {
    var sky = $(".orbit");
    var B = [["Services", 46, .32, .30, 0.6, 70], ["Projects", 30, .40, .36, 2.5, 90], ["Design", 54, .46, .41, 4.2, 110], ["About", 38, .36, .45, 5.4, 130], ["Contact", 24, .48, .47, 1.2, 150]];
    var els = B.map(function (b) {
      var r = document.createElement("div"); r.className = "ring"; sky.appendChild(r);
      var a = document.createElement("a"); a.className = "planet"; a.href = "/" + b[0].toLowerCase() + ".html";
      a.style.setProperty("--d", b[1]); a.innerHTML = "<u></u><span>" + b[0] + "</span>"; sky.appendChild(a);
      var o = { b: b, r: r, a: a, t: b[4], sp: 1, hold: false };
      ["mouseenter", "focus"].forEach(function (ev) { a.addEventListener(ev, function () { o.hold = true; r.classList.add("on"); place(); }); });
      ["mouseleave", "blur"].forEach(function (ev) { a.addEventListener(ev, function () { o.hold = false; r.classList.remove("on"); place(); }); });
      return o;
    });
    var last = performance.now(), turning = true;
    var frame = function (now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var W = sky.clientWidth, H = sky.clientHeight;
      els.forEach(function (o) {
        var A = o.b[2] * W, Bb = o.b[3] * H;
        o.r.style.width = 2 * A + "px"; o.r.style.height = 2 * Bb + "px";
        o.sp += ((o.hold ? 0 : 1) - o.sp) * .12;
        if (!still()) o.t += dt * o.sp * 2 * Math.PI / o.b[5];
        var x = W / 2 + A * Math.cos(o.t) - o.b[1] / 2, y = H * .48 + Bb * Math.sin(o.t) - o.b[1] / 2;
        o.a.style.transform = "translate(" + x + "px," + y + "px)";
        o.a.style.zIndex = o.hold ? 40 : Math.sin(o.t) > 0 ? 20 : 5;
      });
      turning = !still(); if (turning) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    /* Standing still, the links are placed once; place them again whenever the space changes size (the window, a late font, the terminal arriving) */
    var place = function () { if (!turning) { last = performance.now(); frame(last); } };
    if (window.ResizeObserver) new ResizeObserver(place).observe(sky); else addEventListener("resize", place);
    document.addEventListener("still", place);
  }

  /* The small terminal on the Not found and No signal pages: questions, ls, and open. The tricks and
     games stay on the home page. */
  if ((page === "404" || page === "offline") && S.facts && $("#tf")) {
    var mout = $("#tout"), min = $("#ti"), mpages = PAGES, mopen = PAGES.concat(STUDIES);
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
      else if (mopen.indexOf(to) > -1) { msay("Opening " + to + "..."); location.href = "/" + to + ".html"; }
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
      $$("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby"); });
      fstat.classList.toggle("err", !!bad);
      if (bad) { fstat.textContent = bad[1]; bad[0].setAttribute("aria-invalid", "true"); bad[0].setAttribute("aria-describedby", "fstatus"); bad[0].focus(); return; }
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

  /* What home.js uses from this file. home.js runs next, on the home page only. Nothing else may reach in here:
     a name home.js needs is added to this list, and a value that changes is handed over as a function. */
  if (page === "home") window.HOME_KIT = {
    S: S, $: $, $$: $$, still: still, slug: slug, projectPage: projectPage, esc: esc, edits: edits, PAGES: PAGES, STUDIES: STUDIES, openLinks: openLinks, answer: answer, text: text,
    toast: toast, releaseToasts: releaseToasts, award: award, badgeList: badgeList, isDark: isDark, tint: tint, themeBtn: themeBtn, accentNow: accentNow, setAccent: setAccent,
    portraitTag: portraitTag, arrowList: arrowList, cards: cards, fsEnter: fsEnter, fsOn: fsOn, fsToggle: fsToggle, phone: phone, stacked: stacked, bar: bar, dockIcons: dockIcons, makeDock: makeDock, behind: behind,
    onBadge: function (draw) { badgeDraw = draw; }   /* called each time an achievement is earned */
  };
})();
