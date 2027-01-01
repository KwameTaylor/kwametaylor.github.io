/* Draws the link preview pictures, one per page, into assets/img/share/, and takes the pictures of this site that
   the site itself shows (the This website project and case study) into assets/img/projects/.

   node tests/share.js

   Each picture is 1200 by 630, the size LinkedIn, Messages, and Slack ask for. They are drawn from
   content.js (service names, project names, the portrait), so run this again after those change.
   The words and layout of each card are in CARDS and page() below, and the pictures of the site are in SELF. */
var fs = require("fs"), path = require("path"), http = require("http");
var ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "assets", "img", "share");
var TYPES = { html: "text/html", css: "text/css", js: "text/javascript", webp: "image/webp", jpg: "image/jpeg", png: "image/png", woff2: "font/woff2" };

var S = require("./site-data.js").load();
var esc = function (t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
var rows = function (list, n) {
  return list.slice(0, n).map(function (x) { return "<li>" + esc(x.name) + "</li>"; }).join("") +
    (list.length > n ? '<li class="more">+ ' + (list.length - n) + " more</li>" : "");
};
var portrait = '<div class="win side photo"><header><i></i><span>Portrait</span><b></b></header><img src="/' + esc(S.portrait || "assets/img/portrait.jpg") + '" alt=""></div>';

/* file: the picture's name. nav: the word lit in the top bar. title and line: the large words and the sentence under them.
   strip: the words on the yellow band, or "" for none. side: the small window on the right. Only line may hold HTML. */
var CARDS = [
  { file: "home", nav: "", title: 'Kwame <em>V.</em><br>Taylor<sup>PMP</sup>', line: "Technical program manager and designer. I build <mark>" + esc((S.phrases || [])[0] || "") + "</mark>", strip: "", side: portrait, big: true },
  { file: "services", nav: "Services", title: "Services", line: "Data, process, and design work.", strip: "What I can do for you",
    side: '<div class="win side"><header><i></i><span>Services</span><b></b></header><ul>' + rows(S.services || [], 4) + "</ul></div>" },
  { file: "projects", nav: "Projects", title: "Projects", line: "Programs, data, and tools.", strip: (S.projects || []).length + " projects",
    side: '<div class="win side"><header><i></i><span>Projects</span><b></b></header><ul class="files">' + rows(S.projects || [], 5) + "</ul></div>" },
  { file: "design", nav: "Design", title: "Design work", line: "Print and data graphics.", strip: "Graphic design since 2011",
    side: '<div class="win side sw"><header><i></i><span>Swatches</span><b></b></header><div class="chips"><u style="background:#111"></u><u style="background:#fff"></u><u style="background:#ffe24a"></u></div><p class="aa">Aa</p></div>' },
  { file: "about", nav: "About", title: "About", line: "Technical program manager and designer in Los Angeles.", strip: "Kwame V. Taylor, PMP", side: portrait },
  { file: "contact", nav: "Contact", title: "Contact", line: "Have a project in mind? Send a message.", strip: "New message",
    side: '<div class="win side msg"><header><i></i><span>Message</span><b></b></header><p>Say hello &rarr;</p></div>' }
];

/* One card for each case study: its name, where and when, and the numbers from the row on its page */
var slug = require("./static.js").slug;
(S.projects || []).filter(function (p) { return p.study; }).forEach(function (p) {
  var file = path.join(ROOT, slug(p.name) + ".html"), text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "", nums = (/<ul class="nums">([\s\S]*?)<\/ul>/.exec(text) || [])[1] || "";
  CARDS.push({ file: slug(p.name), nav: "Projects", title: p.name.length > 24 ? "<span>" + esc(p.name) + "</span>" : esc(p.name), line: esc([p.status, p.year].join(", ")), strip: "Case study", study: true,
    side: '<div class="win side nums"><header><i></i><span>Numbers</span><b></b></header><ul>' + nums + "</ul></div>" });
});

/* The pictures of this site. Each is taken at twice the size, at a fixed time of day, with nothing moving, and saved
   at the width given. locked: with the phone's lock screen showing. */
var SELF = [
  { file: "this-website-desktop", page: "index.html", view: { width: 1360, height: 850 }, width: 1360 },
  { file: "this-website-lock", page: "index.html", phone: true, locked: true, width: 468 },
  { file: "this-website-home", page: "index.html", phone: true, width: 468 },
  { file: "this-website-open", page: "contact.html", phone: true, width: 468 }
];
var selfie = async function (browser, base, c) {
  var ctx = await browser.newContext({ viewport: c.view || { width: 390, height: 844 }, isMobile: !!c.phone, hasTouch: !!c.phone, deviceScaleFactor: 2, reducedMotion: "reduce", timezoneId: "America/Los_Angeles", serviceWorkers: "block" });
  await ctx.route(function (u) { return u.origin !== base; }, function (r) { r.abort(); });
  await ctx.addInitScript(function (locked) { Math.random = function () { return .1; }; try { if (!locked) sessionStorage.setItem("unlocked", "1"); sessionStorage.setItem("deskNote", "1"); } catch (e) {} }, !!c.locked);
  var tab = await ctx.newPage(); await tab.clock.setFixedTime(new Date("2026-11-12T20:15:00Z"));
  await tab.goto(base + "/" + c.page); await tab.evaluate(function () { return document.fonts.ready; }); await tab.waitForTimeout(1500);
  var shot = (await tab.screenshot()).toString("base64");
  var small = await tab.evaluate(async function (o) { /* the browser makes the smaller WebP, so nothing else needs installing */
    var im = new Image(); im.src = "data:image/png;base64," + o.shot; await im.decode();
    var cv = document.createElement("canvas"); cv.width = o.width; cv.height = Math.round(im.height * o.width / im.width);
    var g = cv.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(im, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/webp", .86).split(",")[1];
  }, { shot: shot, width: c.width });
  await ctx.close();
  var file = path.join(ROOT, "assets", "img", "projects", c.file + ".webp"); fs.writeFileSync(file, Buffer.from(small, "base64"));
  console.log(c.file + ".webp  " + Math.round(fs.statSync(file).size / 1024) + " KB");
};

var page = function (c) {
  var nav = ["Services", "Projects", "Design", "About", "Contact"].map(function (n) { return "<span" + (n === c.nav ? ' class="on"' : "") + ">" + n + "</span>"; }).join("");
  return '<!doctype html><meta charset="utf-8"><style>' +
    '@font-face { font-family: "Newsreader"; font-style: normal; font-weight: 300 700; src: url("/assets/fonts/newsreader-latin.woff2") format("woff2"); }' +
    '@font-face { font-family: "Newsreader"; font-style: italic; font-weight: 300 700; src: url("/assets/fonts/newsreader-italic-latin.woff2") format("woff2"); }' +
    "* { box-sizing: border-box; margin: 0; padding: 0; }" +
    'body { width: 1200px; height: 630px; overflow: hidden; font-family: "Newsreader", Georgia, serif; color: #111; background: #fff radial-gradient(#cfcfcf 1.4px, transparent 1.7px) 0 0 / 20px 20px; }' +
    ".bar { height: 58px; padding: 0 44px; display: flex; align-items: center; gap: 30px; background: #fff; border-bottom: 2px solid #111; font-size: 24px; }" +
    ".bar b { font-weight: 600; margin-right: 10px; } .bar span { padding: 3px 8px 0; } .bar .on { background: #ffe24a; } .bar .url { margin-left: auto; color: #6a6a6a; }" +
    ".win { position: absolute; background: #fff; border: 2px solid #111; box-shadow: 8px 8px 0 #111; }" +
    ".win header { display: flex; align-items: center; gap: 12px; height: 40px; padding: 0 12px; border-bottom: 2px solid #111; font-size: 21px; white-space: nowrap; }" +
    ".win header i { flex: none; width: 15px; height: 15px; border: 2px solid #111; }" +
    ".win header b { flex: 1; height: 14px; background: repeating-linear-gradient(#111 0 2px, transparent 2px 6px); }" +
    ".main { left: 48px; top: 104px; width: 724px; height: 468px; }" +
    ".main .in { padding: 34px 40px 0; }" +
    "h1 { font-weight: 400; font-size: 124px; line-height: .92; letter-spacing: -.035em; white-space: nowrap; } h1 em { font-weight: 300; }" +
    "h1 sup { font-size: 22px; letter-spacing: .14em; vertical-align: baseline; margin-left: 10px; }" +
    ".big h1 { font-size: 130px; } .big .line { margin-top: 20px; }" +
    ".line { margin-top: 26px; font-size: 38px; line-height: 1.16; text-wrap: balance; } .line mark { background: #ffe24a; color: inherit; font-style: italic; padding: 4px 10px 0; }" +
    ".strip { position: absolute; left: 40px; bottom: 34px; padding: 8px 18px 2px; background: #ffe24a; font-style: italic; font-size: 34px; }" +
    ".side { left: 824px; top: 150px; width: 320px; }" +
    ".side ul { list-style: none; } .side li { padding: 13px 16px 9px; font-size: 25px; line-height: 1.12; border-top: 1px solid #d9d6cf; } .side li:first-child { border-top: 0; }" +
    ".side li.more { color: #6a6a6a; font-size: 21px; }" +
    '.files li:not(.more) { padding-left: 46px; position: relative; } .files li:not(.more)::before { content: ""; position: absolute; left: 16px; top: 15px; width: 14px; height: 18px; border: 2px solid #111; }' +
    ".photo { top: 122px; } .photo img { display: block; width: 100%; height: 392px; object-fit: cover; object-position: 50% 18%; }" +
    ".chips { display: flex; gap: 14px; padding: 22px 22px 0; } .chips u { flex: 1; height: 86px; border: 2px solid #111; } .aa { padding: 6px 22px 14px; font-size: 128px; line-height: 1.1; font-style: italic; }" +
    ".msg { top: 236px; } .msg p { margin: 0; padding: 26px 26px 14px; background: #ffe24a; font-style: italic; font-size: 60px; white-space: nowrap; }" +
    ".study h1 { font-size: 92px; white-space: normal; text-wrap: balance; } .study h1 span { font-size: 80px; line-height: .95; } .study .line { margin-top: 20px; font-size: 30px; color: #6a6a6a; } .study .in { padding-top: 28px; } .study .strip { bottom: 26px; }" +
    ".nums { top: 128px; } .nums li b { display: block; font-weight: 400; font-size: 50px; line-height: 1; letter-spacing: -.02em; } .nums li span { display: block; margin-top: 4px; font-size: 21px; color: #6a6a6a; }" +
    "</style>" +
    '<div class="bar"><b>Kwame V. Taylor, PMP</b>' + nav + '<span class="url">kwametaylor.github.io</span></div>' +
    '<div class="win main' + (c.big ? " big" : "") + (c.study ? " study" : "") + '"><header><i></i><span>Kwame V. Taylor' + (c.nav ? " / " + c.nav : "") + '</span><b></b></header><div class="in"><h1>' + c.title + '</h1><p class="line">' + c.line + "</p></div>" + (c.strip ? '<p class="strip">' + esc(c.strip) + "</p>" : "") + "</div>" +
    c.side;
};

var server = http.createServer(function (req, res) {
  if (req.url === "/blank") { res.writeHead(200, { "Content-Type": "text/html" }); return res.end("<!doctype html>"); }
  var full = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]));
  if (full.indexOf(ROOT) !== 0 || !fs.existsSync(full) || fs.statSync(full).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(full).slice(1)] || "application/octet-stream" });
  fs.createReadStream(full).pipe(res);
});

/* A short code for everything the pictures are drawn from: the cards' words, their layout, and the lists from
   content.js. It is saved beside this script each time the pictures are drawn, and tests/check.js compares it,
   so a picture that no longer matches the site (a new service, a renamed project) is caught. */
var DRAWN = path.join(__dirname, "share.drawn");
exports.code = function () {
  var h = require("crypto").createHash("sha1").update(CARDS.map(page).join("\n"));
  /* what the home page shows of the lists, for the pictures of the site */
  h.update(JSON.stringify([SELF, S.homeServices, S.homeProjects, (S.services || []).length, (S.projects || []).map(function (p) { return [p.name, p.stat]; })]));
  try { h.update(fs.readFileSync(path.join(ROOT, S.portrait || "assets/img/portrait.jpg"))); } catch (e) {}
  return h.digest("hex").slice(0, 12);
};
exports.drawn = function () { try { return fs.readFileSync(DRAWN, "utf8").trim(); } catch (e) { return ""; } };

if (require.main === module) server.listen(0, async function () {
  var base = "http://localhost:" + server.address().port, browser;
  try {
    browser = await require("playwright").chromium.launch();
    var tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    fs.mkdirSync(OUT, { recursive: true });
    for (var i = 0; i < CARDS.length; i++) {
      await tab.goto(base + "/blank");
      await tab.setContent(page(CARDS[i]), { waitUntil: "networkidle" });
      await tab.evaluate(function () { return document.fonts.ready; });
      var over = await tab.evaluate(function () {
        var m = document.querySelector(".main").getBoundingClientRect(), bad = [];
        [].forEach.call(document.querySelectorAll("h1, .line, .strip"), function (el) { var r = el.getBoundingClientRect(); if (r.right > m.right - 20) bad.push(el.className || el.tagName); });
        var s = document.querySelector(".side").getBoundingClientRect(); if (s.bottom > 606) bad.push("side window too tall");
        var ln = document.querySelector(".line").getBoundingClientRect(), st = document.querySelector(".strip");
        if (ln.bottom > (st ? st.getBoundingClientRect().top - 8 : m.bottom - 24)) bad.push("the sentence");
        return bad;
      });
      if (over.length) console.log("  check " + CARDS[i].file + ": " + over.join(", ") + " runs past its window");
      var file = path.join(OUT, CARDS[i].file + ".jpg");
      await tab.screenshot({ path: file, type: "jpeg", quality: 90 });
      console.log(CARDS[i].file + ".jpg  " + Math.round(fs.statSync(file).size / 1024) + " KB");
    }
    for (var k = 0; k < SELF.length; k++) await selfie(browser, base, SELF[k]);
    fs.writeFileSync(DRAWN, exports.code() + "\n");
  } catch (e) { console.log("Could not draw the pictures: " + e.message); process.exitCode = 1; }
  if (browser) await browser.close();
  server.close();
});
