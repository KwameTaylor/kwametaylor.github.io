/* The pages other than the home page: the lists on Services and Projects, the design viewer, the contact form, and the
   Not found and No signal pages. It runs after site.js and borrows the shared pieces listed in PAGE_KIT at the end of
   that file. The home page and the case studies do not load it. */
(function () {
  "use strict";
  var K = window.PAGE_KIT;
  /* One of the scripts before this one did not load: leave the page in its plain form */
  if (!K) { document.documentElement.className = ""; return; }
  var S = K.S, $ = K.$, $$ = K.$$, still = K.still, slug = K.slug, projectPage = K.projectPage, esc = K.esc, num = K.num, PAGES = K.PAGES, STUDIES = K.STUDIES, openLinks = K.openLinks,
    answer = K.answer, arrowList = K.arrowList, phone = K.phone;
  var page = document.body.dataset.page;

  /* ===== Page parts: the lists and figures as HTML, made only from what they are given. This file builds them in the browser, and
     tests/static.js runs the same functions to write them into the pages, so there is one of each. ===== */
  /* One row for each service. The first starts as the chosen one. */
  function serviceRows(/** @type {Site} */ S) {
    return S.services.map(function (s, k) {
      /* A project that shows the same kind of work, named in the service's proof */
      var p = s.proof && (S.projects || []).filter(function (x) { return x.name === s.proof; })[0];
      var proof = p ? '<p class="proof">Related work: <a href="' + projectPage(p) + '">' + esc(p.name) + "</a>" + (p.stat ? ", <span>" + esc(p.stat.join(" ")) + "</span>" : "") + "</p>" : "";
      return '<li id="' + slug(s.name) + '"' + (k ? "" : ' class="cur"') + '><button aria-expanded="false"><small>' + num(k) + "</small><span><b>" + esc(s.name) +
        "</b><span>" + esc(s.line) + '</span></span><i aria-hidden="true">→︎</i></button><div class="inc"><ul>' +
        (s.includes || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
        "</ul>" + proof + '<a class="link" href="contact.html?about=' + encodeURIComponent(s.name) + '">Ask about this →︎</a></div></li>';
    });
  }
  /* Button text for a project link, from its site: "View on GitHub", "View on Streamlit" */
  function linkName(url) {
    var host = ""; try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) {}
    var known = { "github.com": "GitHub", "streamlit.app": "Streamlit", "givedirectly.org": "GiveDirectly" };
    for (var k in known) if (host === k || host.slice(-k.length - 1) === "." + k) return "View on " + known[k];
    return host ? "View on " + host : "Visit";
  }
  /* A project's words. A placeholder sentence ("A short description will go here.") stays off the page. */
  function words(/** @type {Project} */ p) { return (p.text || "").replace(/[^.!?]*will go here[.!?]?/gi, "").trim(); }
  /* The line above a project's name: where or how it stands, when, and with what */
  function facts(/** @type {Project} */ p) { return [p.status, p.year, p.stack].filter(Boolean).join(" \u00b7 "); }
  /* The list of projects. Projects that name a group sit under a heading for it; with no groups there is one heading, "Projects". */
  function projectList(/** @type {Project[]} */ P) {
    return (P.some(function (p) { return p.group; }) ? "" : "<h2>Projects</h2>") + P.map(function (p, k) {
      return (p.group && (!k || P[k - 1].group !== p.group) ? "<h2>" + esc(p.group) + "</h2>" : "") + '<button data-k="' + k + '"' + (k ? ' aria-current="false"' : ' class="cur" aria-current="true"') + ">" + esc(p.name) + "</button>";
    }).join("");
  }
  /* A drawn figure for a project with nothing to photograph: numbers, a before and after, or steps. Real text, so it can be read aloud and searched. */
  function figure(/** @type {ProjectFigure} */ f) {
    var cap = f.label ? "<figcaption>" + esc(f.label) + "</figcaption>" : "";
    if (f.kind === "change") {
      var top = Math.max(f.before, f.after);
      return '<figure class="pfig change">' + cap + [{ who: "Before", n: f.before, now: "" }, { who: "After", n: f.after, now: " now" }].map(function (r) {
        return '<div class="row' + r.now + '"><div class="who">' + r.who + '</div><div class="track"><div class="fill" style="--w:' + Math.round(r.n / top * 100) + '"><b>' + esc(String(r.n)) + "</b></div></div></div>";
      }).join("") + '<p class="unit">' + esc(f.unit) + "</p></figure>";
    }
    if (f.kind === "steps") return '<figure class="pfig steps">' + cap + "<ol>" + f.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></figure>";
    return '<figure class="pfig stats">' + cap + (f.items || []).map(function (x) { return '<div class="stat' + (x.value.length > 8 ? " long" : "") + '"><b>' + esc(x.value) + "</b><small>" + esc(x.label) + "</small></div>"; }).join("") + "</figure>";
  }
  /* A project's picture or figure. Nothing when it has neither. */
  function projectShot(/** @type {Project} */ p) {
    if (p.image) return '<a href="' + esc(p.image) + '" target="_blank" rel="noopener" title="Open the picture at full size"><img src="' + esc(p.image) + '" alt="' + esc(p.alt || "Screenshot of " + p.name) + '"></a>' + (p.credit ? '<p class="cap">' + esc(p.credit) + "</p>" : "");
    return p.fig ? figure(p.fig) : "";
  }
  /* Where to go from project c: its case study, its link, or a question about it; then the next project.
     On a phone the list is a row that scrolls sideways, so each project ends with a way on to the next and says where it sits. */
  function projectGo(/** @type {Project[]} */ P, /** @type {number} */ c) {
    var p = P[c], nx = (c + 1) % P.length, name = p.link && esc(p.linkLabel || linkName(p.link));
    return (p.study ? '<a class="cta" href="' + slug(p.name) + '.html">Read the case study <b>→︎</b></a>' +
        (p.link ? '<a class="link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + name + " ↗︎</a>" : "")
      : p.link ? '<a class="cta" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + name + " <b>↗︎</b></a>"
      : '<a class="cta" href="contact.html?about=' + encodeURIComponent(p.name) + '">Ask about this project <b>→︎</b></a>' +
        '<span class="mute">' + (p.note ? esc(p.note) : p.status === "In progress" ? "In progress. No link yet." : "Link to come.") + "</span>") +
      '<p class="pnext"><span>' + (c + 1) + " of " + P.length + '</span><button type="button" data-k="' + nx + '">' + (nx ? "Next: " : "Back to the first: ") + esc(P[nx].name) + " <b>→︎</b></button></p>";
  }
  /* Every project written out, for printing and for a page with no scripts */
  function projectArticles(/** @type {Project[]} */ P) {
    return P.map(function (p) {
      return "<article>" + (facts(p) ? '<p class="meta">' + esc(facts(p)) + "</p>" : "") + '<h2 class="h">' + esc(p.name) + "</h2>" + (words(p) ? '<p class="t">' + esc(words(p)) + "</p>" : "") +
        (p.image ? '<figure class="ppic"><img src="' + esc(p.image) + '" alt="' + esc(p.alt || "Screenshot of " + p.name) + '" loading="lazy">' + (p.credit ? "<figcaption>" + esc(p.credit) + "</figcaption>" : "") + "</figure>" : "") +
        (p.fig ? figure(p.fig) : "") +
        (p.study ? '<p class="lk"><a href="' + slug(p.name) + '.html">Read the case study</a></p>' : "") +
        (p.link ? '<p class="lk"><a href="' + esc(p.link) + '">' + esc(p.linkLabel || linkName(p.link)) + "</a></p>" : "") + "</article>";
    });
  }
  /* The kinds of design piece, in the order they first come, and a button for each */
  function designTypes(/** @type {DesignPiece[]} */ D) { return D.map(function (d) { return d.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; }); }
  function typeButtons(/** @type {DesignPiece[]} */ D) { return ["All"].concat(designTypes(D)).map(function (t, i) { return '<button aria-pressed="' + (i === 0) + '">' + esc(t) + "</button>"; }).join(""); }
  function designTiles(/** @type {DesignPiece[]} */ D) {
    return D.map(function (d, k) {
      return '<button class="tile ' + (d.image ? "pic" : esc(d.shape || "square") + " " + esc(d.tone || "")) + '" data-k="' + k + '" data-type="' + esc(d.type) + '"' + (d.image && d.w && d.h ? ' style="--r:' + d.w + " / " + d.h + '"' : "") + ">" +
        (d.image ? '<img src="' + esc(d.image) + '" alt="' + esc(d.alt || d.title) + '"' + (d.w && d.h ? ' width="' + d.w + '" height="' + d.h + '"' : "") + (k ? ' loading="lazy"' : ' fetchpriority="high"') + '><span class="cap">' + esc(d.title) + "</span>"
          : '<span class="vh">' + esc(d.title) + '. </span><span aria-hidden="true">' + esc(d.glyph || "") + '</span><span class="cap">' + esc(d.type) + "</span>") + "</button>";
    });
  }
  /* About: the organizations Kwame supports */
  function bookmarks(/** @type {Champion[]} */ list) {
    return list.map(function (c) { return '<li><a href="' + esc(c.url) + '" target="_blank" rel="noopener"><span>' + esc(c.name) + '</span><span aria-hidden="true">↗︎</span></a></li>'; }).join("") + '<li class="mute">More to come</li>';
  }
  /* ===== End of the page parts ===== */

  /* Services: the Before / After window. showExample(name) turns it to the example for a service, if it has one. */
  var showExample = function (/** @type {string} */ name) {};
  if ($("#bar")) {
    var baRun = 0, baWait = 0;
    var baStop = function () { cancelAnimationFrame(baRun); clearTimeout(baWait); };
    var baSet = function (p) { $("#ba").style.setProperty("--p", p); $("#bar").value = p; };
    $("#bar").addEventListener("input", function (e) { baStop(); $("#ba").style.setProperty("--p", e.target.value); });
    /* Examples for other services, from each service's demo in content.js, chosen with the buttons under the slider.
       The first is the one written in services.html. The others start on "before" and wipe across to "after". */
    var baPre = $$("#ba pre"), baLink = $("#ba").parentNode.querySelector(".st a"), baTabs = $("#batabs");
    /** @type {{name: string, label: string, before: string, after: string, mid?: boolean}[]} */
    var demos = [{ name: baLink.textContent, label: "Cleanup", before: baPre[0].textContent, after: baPre[1].textContent, mid: true }];
    (S.services || []).forEach(function (sv) { if (sv.demo) demos.push({ name: sv.name, label: sv.demo.label, before: sv.demo.before.join("\n"), after: sv.demo.after.join("\n") }); });
    var baShow = function (n) {
      var d = demos[n], rows = Math.max(d.before.split("\n").length, d.after.split("\n").length, 4);
      var pad = function (t) { return t + new Array(rows - t.split("\n").length + 1).join("\n "); };
      baStop();
      baPre[0].textContent = pad(d.before); baPre[1].textContent = pad(d.after);
      baLink.textContent = d.name; baLink.href = "services.html#" + slug(d.name);
      $$("button", baTabs).forEach(function (b, k) { b.setAttribute("aria-pressed", k === n ? "true" : "false"); });
      if (d.mid || still()) { baSet(58); return; } /* both sides on show; here the spreadsheet splits between two words, not through one */
      baSet(0);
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
    showExample = function (name) { demos.forEach(function (d, n) { if (d.name === name && baLink.textContent !== name) baShow(n); }); };

  }

  /* Services */
  if (page === "services" && S.services) {
    var rows = $("#rows");
    rows.innerHTML = serviceRows(S).join("");
    var lis = $$("#rows > li");
    var toggle = function (c, force) {
      lis.forEach(function (li, j) {
        var open = j === c ? (force === undefined ? !li.classList.contains("open") : force) : false;
        li.classList.toggle("open", open);
        $("button", li).setAttribute("aria-expanded", open);
        if (open) showExample(S.services[j].name); /* the example beside the list follows what was opened */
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

  /* Projects */
  if (page === "projects" && S.projects) {
    var list = $("#plist"), P = S.projects;
    /* The page already holds this list and the first project (tests/static.js writes them in), and this builds over them. */
    list.innerHTML = projectList(P);
    /* On a tablet each group is a column (site.css), as tall as the longest group and its heading */
    var longest = 0, streak = 0; P.forEach(function (p, k) { streak = k && P[k - 1].group === p.group ? streak + 1 : 1; longest = Math.max(longest, streak); });
    list.style.setProperty("--rows", longest + 1);
    var btns = $$("button", list);
    var show = function (c) {
      var p = P[c];
      btns.forEach(function (b, j) { b.classList.toggle("cur", j === c); b.setAttribute("aria-current", j === c); });
      $("#pmeta").textContent = facts(p);
      $("#pname").textContent = p.name;
      $("#ptext").textContent = words(p);
      $("#ppath").innerHTML = 'Projects<span class="sub"> / ' + esc(p.name) + "</span>";
      $("#pgo").innerHTML = projectGo(P, c);
      var shot = $("#pshot");
      shot.className = "shot" + (p.image ? " pic" : p.fig ? " drawn" : " none");
      /* On a phone the list is a row of chips: keep the chosen one in view */
      var row = btns[c].parentNode; if (row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, btns[c].offsetLeft - row.offsetLeft - 8);
      if (p.image || p.fig) shot.innerHTML = projectShot(p);
      else {
        if (!$("i", shot)) shot.innerHTML = "<i></i><i></i><i></i><i></i><i></i><span>Preview to come</span>";
        $$("i", shot).forEach(function (b, j) { b.style.setProperty("--h", 25 + ((c * 37 + j * 53) % 70)); });
      }
      try { history.replaceState(null, "", "#" + slug(p.name)); } catch (e) {}
    };
    /* For printing: every project in one list, since paper cannot click through them. Hidden on screens. */
    var written = $(".printall"); if (written) written.parentNode.removeChild(written);
    $(".panes").insertAdjacentHTML("afterend", '<div class="printall">' + projectArticles(P).join("") + "</div>");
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
    chips.innerHTML = typeButtons(D);
    /* One type needs no filter. A gallery of real pictures shows each whole, at its own shape, two across. */
    chips.hidden = designTypes(D).length < 2;
    gal.classList.toggle("pics", D.every(function (d) { return d.image; }));
    gal.innerHTML = designTiles(D).join("");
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
    var moodFor = function (v) { for (var i = 0; i < moods.length; i++) if (v < moods[i][0]) return String(moods[i][1]); };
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
    $("#bm").innerHTML = bookmarks(S.champions);
  }

  /* Not found: orbiting links */
  if (page === "404") {
    var sky = $(".orbit");
    /* size in pixels, how far its path reaches as a share of the sky, where on it the link starts, and the seconds once around takes */
    var PLANETS = [
      { name: "Services", size: 46, across: .32, down: .30, start: 0.6, seconds: 70 }, { name: "Projects", size: 30, across: .40, down: .36, start: 2.5, seconds: 90 },
      { name: "Design", size: 54, across: .46, down: .41, start: 4.2, seconds: 110 }, { name: "About", size: 38, across: .36, down: .45, start: 5.4, seconds: 130 },
      { name: "Contact", size: 24, across: .48, down: .47, start: 1.2, seconds: 150 }
    ];
    var els = PLANETS.map(function (b) {
      var r = document.createElement("div"); r.className = "ring"; sky.appendChild(r);
      var a = document.createElement("a"); a.className = "planet"; a.href = "/" + b.name.toLowerCase() + ".html";
      a.style.setProperty("--d", String(b.size)); a.innerHTML = "<u></u><span>" + b.name + "</span>"; sky.appendChild(a);
      var o = { b: b, r: r, a: a, t: b.start, sp: 1, hold: false };
      ["mouseenter", "focus"].forEach(function (ev) { a.addEventListener(ev, function () { o.hold = true; r.classList.add("on"); place(); }); });
      ["mouseleave", "blur"].forEach(function (ev) { a.addEventListener(ev, function () { o.hold = false; r.classList.remove("on"); place(); }); });
      return o;
    });
    var last = performance.now(), turning = true;
    var frame = function (now) {
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      var W = sky.clientWidth, H = sky.clientHeight;
      els.forEach(function (o) {
        var A = o.b.across * W, Bb = o.b.down * H;
        o.r.style.width = 2 * A + "px"; o.r.style.height = 2 * Bb + "px";
        o.sp += ((o.hold ? 0 : 1) - o.sp) * .12;
        if (!still()) o.t += dt * o.sp * 2 * Math.PI / o.b.seconds;
        var x = W / 2 + A * Math.cos(o.t) - o.b.size / 2, y = H * .48 + Bb * Math.sin(o.t) - o.b.size / 2;
        o.a.style.transform = "translate(" + x + "px," + y + "px)";
        o.a.style.zIndex = String(o.hold ? 40 : Math.sin(o.t) > 0 ? 20 : 5);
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
      var /** @type {[HTMLInputElement, string]} */ bad = null;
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
})();
