/* Writes the parts of index.html, about.html, services.html, projects.html, and design.html that come from content.js into the
   pages themselves, as plain HTML. A visitor's browser builds the same thing from content.js a moment
   later (assets/js/home.js on the home page, inner.js on the others), so nothing looks different. What changes is that the words are in the page
   before any script runs: for search engines and other readers that do not run scripts, and for a
   visitor whose script fails to load.

   Each part sits between two comments in its page, <!--static:name--> and <!--/static:name-->.
   "node tests/check.js --stamp" rewrites what is between them, and "node tests/check.js" fails when a
   part no longer matches content.js. Do not edit between the comments by hand.

   The HTML of a list is made by one function, in the script that also builds it in the browser. This file reads those functions
   out of the scripts and runs them as written: "Small functions" in site.js, and "Page parts" in home.js and inner.js. */
"use strict";

var fs = require("fs"), path = require("path"), vm = require("vm");
var AR = "\u2192\ufe0e";
/* The functions between the two marked comments of a script */
function block(file, name) {
  var text = fs.readFileSync(path.join(__dirname, "..", "assets/js", file), "utf8"), a = text.indexOf("/* ===== " + name), b = text.indexOf("/* ===== End of the " + name.toLowerCase() + " ===== */");
  if (a < 0 || b < a) throw new Error('assets/js/' + file + ' has lost the comments around its "' + name + '" part, which tests/static.js reads.');
  return text.slice(a, b);
}
var H = vm.createContext({ URL: URL });
vm.runInContext(block("site.js", "Small functions") + block("home.js", "Page parts") + block("inner.js", "Page parts"), H, { filename: "the page parts" });
var slug = H.slug, esc = H.esc;

function services(S, page) {
  var list = (S.services || []).filter(function (s) { return s && s.name; });
  var about = (/<meta name="description" content="([^"]*)"/.exec(page) || [])[1] || "";
  var ld = {
    "@context": "https://schema.org", "@type": "ProfessionalService", name: "Kwame V. Taylor, PMP",
    description: about.replace(/&amp;/g, "&").replace(/&quot;/g, '"'), url: "https://kwametaylor.github.io/services.html",
    image: "https://kwametaylor.github.io/assets/img/share/home.jpg",
    founder: { "@type": "Person", name: "Kwame V. Taylor", url: "https://kwametaylor.github.io/" },
    address: { "@type": "PostalAddress", addressLocality: "Los Angeles", addressRegion: "CA", addressCountry: "US" },
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Services", itemListElement: list.map(function (s) {
      return { "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.line || "" } };
    }) }
  };
  return {
    ld: '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script>",
    rows: "\n        " + H.serviceRows(S).join("\n        ") + "\n      "
  };
}

function projects(S) {
  var P = S.projects || [], p = P[0] || {};
  return {
    path: 'Projects<span class="sub"> / ' + esc(p.name) + "</span>",
    pall: "All " + P.length,
    list: H.projectList(P),
    view: '\n        <div><p class="meta" id="pmeta">' + esc(H.facts(p)) + '</p><h2 class="h" id="pname">' + esc(p.name) + '</h2><p class="t" id="ptext">' + esc(H.words(p)) + "</p></div>\n" +
      '        <div class="shot' + (p.image ? " pic" : p.fig ? " drawn" : " none") + '" id="pshot">' + H.projectShot(p) + "</div>\n" +
      '        <div class="go" id="pgo">' + H.projectGo(P, 0) + "</div>\n      ",
    all: '\n    <div class="printall">\n      ' + H.projectArticles(P).join("\n      ") + "\n    </div>\n    "
  };
}

function design(S) {
  var D = S.design || [];
  return {
    chips: '<div class="chips" id="chips" role="group" aria-label="Filter by type"' + (H.designTypes(D).length < 2 ? " hidden" : "") + ">" + H.typeButtons(D) + "</div>",
    gallery: '<div class="gal' + (D.every(function (d) { return d.image; }) ? " pics" : "") + '" id="gal">\n        ' + H.designTiles(D).join("\n        ") + "\n      </div>",
    notes: D.some(function (d) { return d.note; }) ? '<ul class="plain nojs">' + D.filter(function (d) { return d.note; }).map(function (d) {
      return "\n        <li>" + esc(d.title) + ". " + esc(d.note) + "</li>";
    }).join("") + "\n      </ul>" : "",
    count: pieces(S)
  };
}

/* The portrait at the width it shows */
function portrait(S, sizes) { return S.portrait ? H.portraitHtml(S, sizes, 'alt="Portrait of Kwame V. Taylor"') : ""; }
/* The description of Kwame that the home page carries for search engines, read from index.html so the two cannot drift.
   About presents it as a profile page: the page type search engines read for a page about one person. */
function profile() {
  var home = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  var found = /<script type="application\/ld\+json">(\{[^<]*"@type": ?"Person"[^<]*\})<\/script>/.exec(home), person;
  try { person = JSON.parse(found[1]); } catch (e) { return ""; }
  delete person["@context"];
  var ld = { "@context": "https://schema.org", "@type": "ProfilePage", url: "https://kwametaylor.github.io/about.html", mainEntity: person };
  return '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script>";
}
function about(S) {
  return {
    ld: profile(),
    portrait: portrait(S, "(max-width: 900px) 100vw, 380px"),
    bm: H.bookmarks(S.champions || [])
  };
}
function home(S) {
  return {
    /* The Projects window: the four projects picked in homeProjects, each a link to its case study or its place on the Projects page */
    hproj: H.projectLinks(H.picked(S.projects, S.homeProjects)),
    portrait: portrait(S, "(max-width: 700px) 130px, (max-width: 900px) 320px, (min-width: 1600px) 290px, 200px"),
    svc: H.serviceLinks(H.picked(S.services, S.homeServices)),
    folder: H.folderLinks(S.design || []),
    /* The rotating phrases as the script first writes them: every phrase unseen, to hold the yellow band at the width of
       the longest, and the first one showing. The line then neither changes nor moves as the script runs. */
    phrase: phrase(S),
    /* The counts in the Site window's list and in the Design work window */
    pcount: (S.projects || []).length + " items",
    dfiles: pieces(S),
    dcount: pieces(S)
  };
}
/* The contact form's own address, so the form still sends when no script is there to send it.
   With scripts, inner.js sends it and stays on the site; the browser's own checks of the fields are turned off there. */
function contact(S) {
  return {
    form: '<form id="form" method="post"' + (S.formEndpoint ? ' action="' + esc(S.formEndpoint) + '"' : "") + ">",
    /* Phone: Kwame's side of the message thread. It is in the page so nothing below it jumps when the scripts arrive. The
       bubble's outline and tail are one drawing; inner.js adds a second bubble when a visitor comes from a service. */
    thread: '<div class="thread" aria-hidden="true"><div class="who">' + (S.portrait ? portrait(S, "44px").replace(/alt="[^"]*"/, 'alt="" loading="lazy"') : "<i>K</i>") +
      "<span><b>Kwame V. Taylor</b><small>Replies by email</small></span></div>" +
      '<p class="bub"><svg class="skin" aria-hidden="true" focusable="false"><rect width="100%" height="100%" rx="18.25"/><svg class="tail" y="100%" overflow="visible"><path class="tf" d="M1.75-20V-18.25A16.5 16.5 0 0 0 18.25-1.75H20V0H-10C-3.75-3 0-9 0-20Z"/><path class="ts" d="M0-20C0-9-3.75-3-10 0H20"/></svg></svg>' +
      "Hi, I'm Kwame. Tell me what you're working on, or just say hello.</p></div>"
  };
}

function phrase(S) { return H.phraseHtml(S.phrases || []); }
/* The thank-you page ends on the same rotating phrase as the home page */
function thanks(S) { return { phrase: phrase(S) }; }

function pieces(S) { var n = (S.design || []).length; return n + (n === 1 ? " piece" : " pieces"); }

/* A case study page: where, when, and with what, from the project it belongs to; the other case studies; and a description for search engines */
function study(S, text, name) {
  var all = (S.projects || []).filter(function (p) { return p.study; }), p = all.filter(function (x) { return slug(x.name) + ".html" === name; })[0];
  if (!p) return {};
  var url = "https://kwametaylor.github.io/", tell = (/<meta name="description" content="([^"]*)"/.exec(text) || [])[1] || "";
  var ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: p.name, description: tell.replace(/&amp;/g, "&").replace(/&quot;/g, '"'), url: url + name, image: url + "assets/img/share/" + name.replace(/html$/, "jpg"),
      author: { "@type": "Person", "@id": url + "#kwame", name: "Kwame V. Taylor", url: url } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Projects", item: url + "projects.html" }, { "@type": "ListItem", position: 2, name: p.name, item: url + name }] }] };
  return {
    ld: '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script>",
    kicker: esc(["Case study", p.status, p.year].filter(Boolean).join(" \u00b7 ")),
    glance: [[p.group === "Work" ? "Where" : "Status", p.status], ["When", p.year], ["Tools", p.stack]].filter(function (r) { return r[1]; }).map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join(""),
    more: all.filter(function (x) { return x !== p; }).map(function (x) { return '<li><a href="' + slug(x.name) + '.html"><span>' + esc(x.name) + '</span><span aria-hidden="true">' + AR + "</span></a></li>"; }).join("") +
      '<li><a href="projects.html"><span>All projects</span><span aria-hidden="true">' + AR + "</span></a></li>"
  };
}

var PAGES = { "index.html": home, "about.html": about, "services.html": services, "projects.html": projects, "design.html": design, "contact.html": contact, "thanks.html": thanks };

/* The page's text with every part rebuilt from content.js. missing lists parts whose two comments are not both in the page. */
exports.apply = function (name, text, S) {
  var make = PAGES[name] || (/<body data-page="case">/.test(text) ? study : null); if (!make || !S) return { text: text, missing: [] };
  var parts = make(S, text, name), missing = [];
  Object.keys(parts).forEach(function (key) {
    var open = "<!--static:" + key + "-->", close = "<!--/static:" + key + "-->", a = text.indexOf(open), b = text.indexOf(close);
    if (a === -1 || b === -1 || b < a) { missing.push(key); return; }
    text = text.slice(0, a + open.length) + parts[key] + text.slice(b);
  });
  return { text: text, missing: missing };
};
exports.pages = Object.keys(PAGES);
exports.slug = slug;
exports.parts = H; /* for tests/unit.js */

/* The content security policy each page carries in its head. It tells the browser what the page may load and
   where it may send things, so a script slipped in from anywhere else is refused.
   - Scripts: this site's own files, and the one short script written into each page's head, named by its
     fingerprint. Nothing else, so no onclick="..." in a page and no eval.
   - Styles: this site's stylesheet, and style="..." on an element (windows carry their place that way).
   - Pictures and fonts: this site's own, and pictures written into the stylesheet as data.
   - Sending: only to this site and to the contact form's service, taken from formEndpoint in content.js.
   - Frames: only the one video player the terminal can open.
   node tests/check.js --stamp writes it; node tests/check.js fails when a page's copy is out of date. */
var crypto = require("crypto");
var META = /<meta http-equiv="Content-Security-Policy" content="[^"]*">\n/;
exports.policy = function (text, S) {
  var inline = /<script>([\s\S]*?)<\/script>/.exec(text);
  var hash = inline ? " 'sha256-" + crypto.createHash("sha256").update(inline[1], "utf8").digest("base64") + "'" : "";
  var form = ""; try { form = " " + new URL(S.formEndpoint).origin; } catch (e) {}
  return ["default-src 'self'", "script-src 'self'" + hash, "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self'",
    "connect-src 'self'" + form, "form-action 'self'" + form, "frame-src https://www.youtube-nocookie.com", "base-uri 'self'", "object-src 'none'"].join("; ");
};
exports.withPolicy = function (text, S) {
  var tag = '<meta http-equiv="Content-Security-Policy" content="' + exports.policy(text, S) + '">\n';
  return META.test(text) ? text.replace(META, tag) : text.replace(/(<meta charset="utf-8">\n)/, "$1" + tag);
};
