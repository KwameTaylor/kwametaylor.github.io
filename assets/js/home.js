/* The home page: the desktop and its windows, the terminal and everything it can do, and the phone's lock screen and
   home screen. Only index.html loads this file. It runs after site.js and borrows the shared pieces listed in
   PAGE_KIT at the end of that file. Content comes from content.js, and the terminal's answers from answers.js. */
(function () {
  "use strict";
  var K = window.PAGE_KIT;
  /* One of the scripts before this one did not load: leave the page in its plain form */
  if (!K || !K.S.facts) { document.documentElement.className = ""; return; }
  var S = K.S, $ = K.$, $$ = K.$$, still = K.still, slug = K.slug, projectPage = K.projectPage, esc = K.esc, edits = K.edits, PAGES = K.PAGES, STUDIES = K.STUDIES, openLinks = K.openLinks, answer = K.answer, text = K.text,
    toast = K.toast, releaseToasts = K.releaseToasts, award = K.award, badgeList = K.badgeList, isDark = K.isDark, tint = K.tint, themeBtn = K.themeBtn, accentNow = K.accentNow, setAccent = K.setAccent,
    portraitTag = K.portraitTag, arrowList = K.arrowList, cards = K.cards, fsEnter = K.fsEnter, fsOn = K.fsOn, fsToggle = K.fsToggle, phone = K.phone, stacked = K.stacked, bar = K.bar, dockIcons = K.dockIcons, makeDock = K.makeDock, behind = K.behind;

  /* ===== Page parts: the home page's lists as HTML, made only from what they are given. tests/static.js runs these same functions
     to write them into index.html, so there is one of each. ===== */
  /* The services and the projects picked for the home page in content.js, falling back to the first four */
  function picked(all, names) {
    var named = (names || []).map(function (n) { return (all || []).filter(function (x) { return x.name === n; })[0]; }).filter(Boolean);
    return (named.length ? named : all || []).slice(0, 4);
  }
  function serviceLinks(/** @type {Service[]} */ list) { return list.map(function (s) { return '<li><a href="services.html#' + slug(s.name) + '">' + esc(s.name) + "</a></li>"; }).join(""); }
  function projectLinks(/** @type {Project[]} */ list) { return list.map(function (p) { return '<li><a href="' + projectPage(p) + '">' + esc(p.name) + "</a></li>"; }).join(""); }
  /* The first six design pieces, each a small picture under its short name ("Fig. 1" from "Fig. 1: Searches for ...") */
  function folderLinks(/** @type {DesignPiece[]} */ D) {
    return D.slice(0, 6).map(function (d) {
      return '<a href="design.html">' + (d.image ? '<i class="pic"><img src="' + esc(d.image) + '" alt="" loading="lazy"' + (d.w && d.h ? ' width="' + d.w + '" height="' + d.h + '"' : "") + "></i>"
        : '<i class="' + (d.tone === "k" ? "k" : "") + '" aria-hidden="true">' + esc(d.glyph || "") + "</i>") + esc(d.title.split(":")[0]) + "</a>";
    }).join("");
  }
  /* ===== End of the page parts ===== */
  var homeSvc = picked(S.services, S.homeServices), svc = $("#svc"), hproj = $("#hproj");
  if (svc && S.services) svc.innerHTML = serviceLinks(homeSvc);
  if (hproj && S.projects) hproj.innerHTML = projectLinks(picked(S.projects, S.homeProjects));
  if (S.projects) $("#pcount").textContent = S.projects.length + " items";

  /* Site window: arrow keys */
  var files = $$("#files a");
  var fl = arrowList(files.length, function (c) {
    files.forEach(function (a, j) { a.classList.toggle("cur", j === c); });
  }, function (c) { files[c].click(); }, $("#files"));
  fl.go(1); /* starts on Projects, as written in the page */
  files.forEach(function (a, j) {
    a.addEventListener("mouseenter", function () { fl.go(j); });
    a.addEventListener("focus", function () { fl.go(j); });
  });

  /* Design folder */
  if (S.design) {
    $("#folder").innerHTML = folderLinks(S.design);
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
  var tout = $("#tout"), ti = $("#ti"), pages = PAGES, opens = PAGES.concat(STUDIES);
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
    var w = v.toLowerCase().split(/\s+/), /** @type {string} */ best = null;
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
    var ran = 0; try { ran = (+sessionStorage.getItem("ran") || 0) + 1; sessionStorage.setItem("ran", String(ran)); } catch (e) {}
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
    else if (w[0] === "open" && opens.indexOf((w[1] || "").replace(/\.html$/, "")) > -1) { var goTo = w[1].replace(/\.html$/, ""); say("Opening " + goTo + "..."); location.href = goTo + ".html"; }
    else if (w[0] === "open") say("No page called " + esc(w[1] || "") + ". Try ls.");
    else if (w[0] === "cd" && opens.indexOf((w[1] || "").replace(/^\.?\//, "").replace(/(\.html|\/)$/, "")) > -1) { var dir = w[1].replace(/^\.?\//, "").replace(/(\.html|\/)$/, ""); say("Opening " + dir + "..."); location.href = dir + ".html"; }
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
    else if (parts.length === 2 && (first === "open" || first === "cd")) pool = opens;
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
  var raise = function (w) { if (+w.style.zIndex !== z || z === 10) w.style.zIndex = ++z; }; /* to the front, unless it is there already */
  var tucked = []; /* the windows Show desktop put away, by title */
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
    if (!colM.hasAttribute("data-moved")) { colM.style.top = colM.style.left = colM.style.width = ""; colM.classList.remove("slim", "away"); }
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
      if (mt < from - 14) colM.classList.add("away"); /* a name this tall (wide text spacing) leaves no column at all */
    }
  };
  var fitAll = function () { column(); $$(".desk .win").forEach(fit); };
  var dragify = function (w, handle) {
    var sx, sy, ox, oy, down = false, moved = false;
    handle.addEventListener("pointerdown", function (e) {
      if (stacked() || e.target.closest(".x")) return;
      down = true; moved = false; sx = e.clientX; sy = e.clientY; ox = w.offsetLeft; oy = w.offsetTop;
      handle.setPointerCapture(e.pointerId); w.classList.add("drag"); raise(w);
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
    w.addEventListener("pointerdown", function () { if (!w.classList.contains("termwin") || w.classList.contains("sheet")) return; raise(w); });
    /* A window the keyboard moves into comes to the front, so what it is on is never under another window */
    w.addEventListener("focusin", function (e) { if (!stacked() && !w.classList.contains("sheet") && e.target.matches(":focus-visible")) raise(w); });
    var x = $(".x", w), title = $(".tb span", w).textContent;
    var minimize = function (focusTab) {
      w.classList.add("min");
      var tab = document.createElement("button");
      tab.type = "button"; tab.innerHTML = "<i aria-hidden=\"true\">" + esc(title.charAt(0)) + "</i><span>" + esc(title.replace("Kwame V. Taylor / ", "")) + "</span>"; tab.setAttribute("aria-label", "Restore " + title);
      tab.addEventListener("click", function () {
        /* a restored window opens at once: the staggered wait is only for the first draw of the page */
        w.classList.remove("min"); w.removeAttribute("data-start"); fitAll(); raise(w); w.style.animation = "none"; void w.offsetWidth; w.style.animation = ""; w.style.animationDelay = "0s";
        tab.remove();
        /* Every window it put away is back: Show desktop is no longer on */
        if (tucked.length) { tucked = tucked.filter(function (name) { return name !== title; }); if (!tucked.length) $("#showdesk").setAttribute("aria-pressed", "false"); }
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
      w.setAttribute("data-moved", "1"); raise(w);
    });
    if (w.dataset.start === "min") { minimize(false); w.style.animation = "none"; }
  });
  /* Show desktop, at the far end of the taskbar: one click tucks every open window into the dock,
     and the next brings back the ones it tucked away. */
  var showDesk = $("#showdesk");
  if (showDesk) showDesk.addEventListener("click", function () {
    if (tucked.length) {
      tucked.slice().forEach(function (name) { var tab = $('#dock button[aria-label="Restore ' + name + '"]'); if (tab) tab.click(); });
      tucked = [];
    } else {
      /* Listed first: putting one window away can make room for another to come back */
      $$(".desk .win").filter(function (w) { return !w.classList.contains("min") && (w.offsetParent || w.classList.contains("away")); }).forEach(function (w) {
        tucked.push($(".tb span", w).textContent); $(".x", w).click();
      });
    }
    showDesk.setAttribute("aria-pressed", tucked.length > 0);
    showDesk.focus();
  });
  addEventListener("resize", function () {
    if (stacked()) $$(".desk .win").forEach(function (w) { w.style.left = ""; w.style.top = ""; w.removeAttribute("data-moved"); });
    fitAll();
  });
  fitAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  /* The name can grow after the page is drawn (a reader's own text spacing, a browser's text size), and the windows under it move down to suit */
  if (window.ResizeObserver) new ResizeObserver(function () { fitAll(); }).observe($(".hero"));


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
    setTimeout(function () { w.classList.remove("sheet", "closing"); w.style.zIndex = ""; w.style.transform = ""; if (w.id === "rick") w.remove(); }, still() ? 0 : 200);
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
    n.innerHTML = "<header role=\"none\"><i>" + (S.portrait ? portraitTag("40px", 'width="40" height="50" alt=""') : "K") + "</i>Kwame V. Taylor<em>now</em></header><b>The desktop version</b>" +
      "<p>Open this site on a computer and it's a full desktop, with windows to drag and a bigger terminal.</p>" +
      '<div class="acts"><button type="button" data-n="send">Send myself the link</button><button type="button" data-n="ok">Got it</button></div>';
    document.body.appendChild(n);
    var timer, gone = function () { clearTimeout(timer); n.classList.add("out"); setTimeout(function () { n.remove(); releaseToasts(); }, still() ? 0 : 300); };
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
    /* swipe down to dismiss */
    var ny = null;
    n.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; ny = e.clientY; n.classList.add("dragging"); });
    n.addEventListener("pointermove", function (e) { if (ny === null) return; n.style.transform = "translateY(" + Math.max(0, e.clientY - ny) + "px)"; });
    var nend = function (e) { if (ny === null) return; var dy = e.clientY - ny; ny = null; n.classList.remove("dragging"); n.style.transform = ""; if (dy > 30) gone(); };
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
      return '<a class="ps" href="' + projectPage(p) + '"><b>' + esc(p.stat[0]) + "</b> <small>" + esc(p.stat[1]) + "</small><span>" + esc(p.name) + "</span></a>";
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
  var leadEl = $(".hero .lead");
  var placeStar = function () {
    if (!hero || !leadEl || !phone.matches) return;
    var rg = document.createRange(); rg.selectNodeContents(leadEl);
    var right = 0; [].forEach.call(rg.getClientRects(), function (q) { right = Math.max(right, q.right); });
    var h = hero.getBoundingClientRect(), inner = h.right - parseFloat(getComputedStyle(hero).borderRightWidth);
    var ph = $(".hphoto", hero); if (ph) inner = ph.getBoundingClientRect().left;
    hero.style.setProperty("--sx", ((right + inner) / 2 - h.left) + "px");
  };
  placeStar(); addEventListener("resize", placeStar); if (document.fonts) document.fonts.ready.then(placeStar);
  /* Lock screen: shown once per visit; swipe up (or tap) to unlock */
  var lk = document.createElement("section");
  lk.className = "lockscr"; lk.setAttribute("aria-label", "Lock screen");
  lk.innerHTML =
    '<div class="lk-time"><small id="lkdate"></small><b id="lktime"></b></div><div class="lk-notes">' +
    '<div class="nt"><button type="button" class="nt-top" aria-expanded="false"><header><i>' + (S.portrait ? portraitTag("40px", 'width="40" height="50" alt=""') : "K") + "</i>Kwame V. Taylor<em>now</em></header><b>Hi, I'm Kwame.</b><p>Technical program manager and designer." + '</p></button><div class="more"><div class="tb">About</div><div class="bio">' + (S.portrait ? portraitTag("64px", 'alt=""') : "") + "<span>Technical program manager, PMP, in Los Angeles. I build programs, data systems, and tools, and I design logos and identities.</span></div><a class=\"go\" href=\"about.html\">About Kwame →︎</a></div></div>" +
    '<div class="nt"><button type="button" class="nt-top" aria-expanded="false"><header><i class="svg">' + dockIcons[1][2] + '</i>Projects<em>' + P.length + "</em></header><b>" + esc((P[0] || {}).name || "Projects") + "</b><p>Plus " + Math.max(0, P.length - 1) + ' more.</p></button><div class="more"><div class="tb">Projects</div>' + P.slice(0, 4).map(function (p) { return '<a class="row" href="' + projectPage(p) + '"><span>' + esc(p.name) + "</span><span>→︎</span></a>"; }).join("") + '<a class="go" href="projects.html">Open Projects →︎</a></div></div>' +
    '<div class="nt"><button type="button" class="nt-top" aria-expanded="false"><header><i class="svg">' + dockIcons[0][2] + '</i>Services<em>' + SV.length + "</em></header><b>Freelance data and design work</b><p>" + homeSvc.slice(0, 3).map(function (s, i) { return esc(i ? s.name.charAt(0).toLowerCase() + s.name.slice(1) : s.name); }).join(", ") + (SV.length > 3 ? ", and " + (SV.length - 3) + " more" : "") + '.</p></button><div class="more"><div class="tb">Services</div>' + SV.map(function (s) { return '<a class="row" href="services.html#' + slug(s.name) + '"><span>' + esc(s.name) + "</span><span>→︎</span></a>"; }).join("") + '<a class="go" href="services.html">Open Services →︎</a></div></div>' +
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
  var unveil = function () { document.documentElement.classList.remove("prelock"); };
  var unlock = function () {
    unveil();
    /* a short buzz where the phone can make one (Android; iPhones stay silent) */
    if (navigator.vibrate && document.body.classList.contains("locked")) try { navigator.vibrate(12); } catch (e) {}
    try { sessionStorage.setItem("unlocked", "1"); } catch (e) {}
    if (document.body.classList.contains("locked")) award("phone");
    lk.style.transform = ""; document.body.classList.remove("locked"); tint();
    var held = lk.contains(document.activeElement), name = $(".hero h1");
    lk.setAttribute("aria-hidden", "true"); lk.inert = true; behind(lk, false);
    if (held && name) { name.tabIndex = -1; name.focus({ preventScroll: true }); } /* the keyboard was on the lock screen: it goes to the top of the page */
    /* the first unlock is followed by the note about computers; a notice earned while locked comes after it.
       The note waits six seconds: it covers the name, and a first visitor should read the name first. */
    var noteDue = false; try { noteDue = phone.matches && sessionStorage.getItem("deskNote") !== "1"; } catch (e) {}
    if (!noteDue) releaseToasts();
    noteIn(6000);
  };
  if (phone.matches && !unlocked) { document.body.classList.add("locked"); tint(); behind(lk, true); }
  else { lk.setAttribute("aria-hidden", "true"); lk.inert = true; noteIn(6000); } /* back from another page before the note had its turn */
  /* "prelock" (set by the small script in the <head>) stood in for the lock screen until this one was drawn. It stays a moment
     longer, because it also holds the italic font back (home.css) until the clock is on the screen, or the phone is unlocked. */
  addEventListener("load", function () { setTimeout(unveil, 100); });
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
  /* A mouse in Firefox picks up a selected word or the portrait instead of swiping */
  lk.addEventListener("dragstart", function (e) { e.preventDefault(); });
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
        setTimeout(function () { n.hidden = true; n.classList.remove("open"); n.style.transform = n.style.opacity = ""; cleared(); }, still() ? 0 : 200);
      } else n.style.transform = n.style.opacity = "";
    };
    n.addEventListener("pointerup", swipeEnd); n.addEventListener("pointercancel", swipeEnd);
    /* the tap that ends a swipe is not a tap on the notification */
    n.addEventListener("click", function (e) { if (swiped && e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  });
  $("#lkopen").addEventListener("click", unlock);
  var lockAgain = function () {
    /* Anything open closes first. The lock screen takes the whole page, and gives all of it back. */
    closeAll(); document.dispatchEvent(new Event("lock")); ccBack = null; ccSet(false);
    $$(".nt", lk).forEach(function (o) { o.classList.remove("open"); o.hidden = false; }); cleared();
    lk.removeAttribute("aria-hidden"); lk.inert = false; lk.style.transform = "";
    document.body.classList.add("locked"); tint(); behind(lk, true);
    var first = $("#lkopen"); if (first) first.focus();
    try { sessionStorage.removeItem("unlocked"); } catch (e) {}
  };
  var lb = document.createElement("button"); lb.type = "button"; lb.className = "lockbtn"; lb.setAttribute("aria-label", "Lock the phone");
  lb.innerHTML = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="4" y="9" width="12" height="9" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/></svg>';
  lb.addEventListener("click", lockAgain);
  var mbtn = $(".bar .menubtn"); if (mbtn) mbtn.parentNode.insertBefore(lb, mbtn);
  $("#lkterm").addEventListener("click", function () { unlock(); setTimeout(function () { openSheet($('.desk .win[aria-label="Terminal"]')); }, still() ? 0 : 300); });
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
    if (!phone.matches) { document.body.classList.remove("locked"); behind(lk, false); lk.setAttribute("aria-hidden", "true"); lk.inert = true; tint(); }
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
    raise(tw); tw.setAttribute("data-moved", "1");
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
  var badgeDraw = function () {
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
  K.onBadge(badgeDraw); badgeDraw();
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
    if (still()) return;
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
  var sayEach = function (lines, gap) { lines.forEach(function (ln, n) { setTimeout(function () { say(ln); }, still() ? 0 : n * gap); }); };
  /* Hidden commands, in groups. Each function gets what was typed (v: lower case, no apostrophes or closing punctuation; raw: as typed)
     and returns true when it has answered. The groups run in the order of COMMANDS, and the first answer wins. */
  /* Comic Sans, which asks first */
  var comicCommands = function (v) {
    if (comicPending) {
      comicPending = false;
      if (v === "yes" || v === "y" || v === "comic sans") { document.documentElement.classList.add("comic"); say("You asked for this. Type serif to undo."); return true; }
      if (v === "no" || v === "n") { say("Good call."); return true; }
    }
    if (v === "comic sans") { comicPending = true; say("Are you sure? That doesn't sound like a good idea. (yes / no)"); return true; }
    if (v === "serif") { document.documentElement.classList.remove("comic"); say("Order restored."); return true; }
    return false;
  };
  /* The save file, the cards, and the business card's figures */
  var gameCommands = function (v) {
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
    return false;
  };
  /* Type, Afrofuturism, Homestar Runner, and old adventure games */
  var fandomCommands = function (v) {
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
      if (!still()) {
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
      setTimeout(function () { wipe.remove(); say("Nice try."); ti.focus(); }, still() ? 600 : 1800);
      return true;
    }
    return false;
  };
  /* The clock, the files, and the settings */
  var shellCommands = function (v, raw) {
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
      if (!still()) setTimeout(function () { var fb = $('.desk .win[aria-label="Business card"] .flip'); if (fb) fb.click(); }, 900);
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
    return false;
  };
  /* What the visitor has found, hints, and the sprint */
  var progressCommands = function (v) {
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
    return false;
  };
  /* Project management, networking, and a train */
  var projectCommands = function (v) {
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
    return false;
  };
  /* A little SQL over the real services and projects, grep, a table of this visit, and git log */
  var dataCommands = function (v) {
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
      (S.projects || []).forEach(function (x) { if (has(x.name) || has(x.status) || has(x.text)) hits.push('projects: <a href="' + projectPage(x) + '">' + esc(x.name) + "</a>"); });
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
    return false;
  };
  /* Commands that take the visitor's own words, and the text resume */
  var replyCommands = function (v, raw) {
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
    return false;
  };
  /* Shutdown, dice, and one-line jokes */
  var smallCommands = function (v) {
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
        if (still()) pwrSafe(); else setTimeout(pwrSafe, 1400);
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
    return false;
  };
  /* Commands that change the page: the controls, snow, confetti, and leaving */
  var pageCommands = function (v) {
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
  var COMMANDS = [comicCommands, gameCommands, fandomCommands, shellCommands, progressCommands, projectCommands, dataCommands, replyCommands, smallCommands, pageCommands];
  var egg = function (raw) {
    var v = raw.toLowerCase().replace(/[\u2019']/g, "").replace(/[!.?]+$/, "").trim();
    return COMMANDS.some(function (group) { return group(v, raw); });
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
    var el = document.createElement("div"); el.className = "flakes" + (still() ? " still" : ""); el.setAttribute("aria-hidden", "true");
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
  document.addEventListener("still", function () { flakeLayers.forEach(function (el) { el.classList.toggle("still", still()); }); });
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
    cc.classList.toggle("on", on); cc.inert = !on; behind(cc, on);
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
    if (still()) return false;
    var old = $(".confetti"); if (old) old.remove();
    var layer = document.createElement("div"), paper = colors.map(function (c) { return c[0]; }).concat("#111111"), html = "";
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
})();
