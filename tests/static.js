/* Writes the parts of index.html, about.html, services.html, projects.html, and design.html that come from content.js into the
   pages themselves, as plain HTML. A visitor's browser builds the same thing from content.js a moment
   later (assets/js/home.js on the home page, inner.js on the others), so nothing looks different. What changes is that the words are in the page
   before any script runs: for search engines and other readers that do not run scripts, and for a
   visitor whose script fails to load.

   Each part sits between two comments in its page, <!--static:name--> and <!--/static:name-->.
   "node tests/check.js --stamp" rewrites what is between them, and "node tests/check.js" fails when a
   part no longer matches content.js. Do not edit between the comments by hand.

   The templates here repeat the ones in home.js and inner.js on purpose. When one changes, change the other. */
"use strict";

var AR = "\u2192\ufe0e", UP = "\u2197\ufe0e";
function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
function projectPage(p) { return p.study ? slug(p.name) + ".html" : "projects.html#" + slug(p.name); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function num(k) { return (k < 9 ? "0" : "") + (k + 1); }
function linkName(url) {
  var host = ""; try { host = new URL(url).hostname.replace(/^www\./, ""); } catch (e) {}
  var known = { "github.com": "GitHub", "streamlit.app": "Streamlit", "givedirectly.org": "GiveDirectly" };
  for (var k in known) if (host === k || host.slice(-k.length - 1) === "." + k) return "View on " + known[k];
  return host ? "View on " + host : "Visit";
}
function words(p) { return (p.text || "").replace(/[^.!?]*will go here[.!?]?/gi, "").trim(); }
function facts(p) { return [p.status, p.year, p.stack].filter(Boolean).join(" \u00b7 "); }

function figure(f) {
  var cap = f.label ? "<figcaption>" + esc(f.label) + "</figcaption>" : "";
  if (f.kind === "change") {
    var top = Math.max(f.before, f.after);
    return '<figure class="pfig change">' + cap + [["Before", f.before, ""], ["After", f.after, " now"]].map(function (r) {
      return '<div class="row' + r[2] + '"><div class="who">' + r[0] + '</div><div class="track"><div class="fill" style="--w:' + Math.round(r[1] / top * 100) + '"><b>' + esc(String(r[1])) + "</b></div></div></div>";
    }).join("") + '<p class="unit">' + esc(f.unit) + "</p></figure>";
  }
  if (f.kind === "steps") return '<figure class="pfig steps">' + cap + "<ol>" + f.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></figure>";
  return '<figure class="pfig stats">' + cap + (f.items || []).map(function (x) { return '<div class="stat' + (x.value.length > 8 ? " long" : "") + '"><b>' + esc(x.value) + "</b><small>" + esc(x.label) + "</small></div>"; }).join("") + "</figure>";
}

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
  var proofOf = function (s) {
      var p = s.proof && (S.projects || []).filter(function (x) { return x.name === s.proof; })[0];
      return p ? '<p class="proof">Related work: <a href="' + projectPage(p) + '">' + esc(p.name) + "</a>" + (p.stat ? ", <span>" + esc(p.stat.join(" ")) + "</span>" : "") + "</p>" : "";
    };
  return {
    ld: '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script>",
    rows: "\n" + (S.services || []).map(function (s, k) {
      return '        <li id="' + slug(s.name) + '"' + (k ? "" : ' class="cur"') + '><button aria-expanded="false"><small>' + num(k) + "</small><span><b>" + esc(s.name) +
        "</b><span>" + esc(s.line) + '</span></span><i aria-hidden="true">' + AR + '</i></button><div class="inc"><ul>' +
        (s.includes || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
        '</ul>' + proofOf(s) + '<a class="link" href="contact.html?about=' + encodeURIComponent(s.name) + '">Ask about this ' + AR + "</a></div></li>";
    }).join("\n") + "\n      "
  };
}

function projects(S) {
  var P = S.projects || [], p = P[0] || {}, grouped = P.some(function (x) { return x.group; });
  var shot = p.image
    ? '<a href="' + esc(p.image) + '" target="_blank" rel="noopener" title="Open the picture at full size"><img src="' + esc(p.image) + '" alt="' + esc(p.alt || "Screenshot of " + p.name) + '"></a>' + (p.credit ? '<p class="cap">' + esc(p.credit) + "</p>" : "")
    : p.fig ? figure(p.fig) : "";
  var go = p.study ? '<a class="cta" href="' + slug(p.name) + '.html">Read the case study <b>' + AR + "</b></a>" +
      (p.link ? '<a class="link" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || linkName(p.link)) + " " + UP + "</a>" : "")
    : p.link
    ? '<a class="cta" href="' + esc(p.link) + '" target="_blank" rel="noopener">' + esc(p.linkLabel || linkName(p.link)) + " <b>" + UP + "</b></a>"
    : '<a class="cta" href="contact.html?about=' + encodeURIComponent(p.name) + '">Ask about this project <b>' + AR + "</b></a>" +
      '<span class="mute">' + (p.note ? esc(p.note) : p.status === "In progress" ? "In progress. No link yet." : "Link to come.") + "</span>";
  return {
    path: 'Projects<span class="sub"> / ' + esc(p.name) + "</span>",
    pall: "All " + P.length,
    list: (grouped ? "" : "<h2>Projects</h2>") + P.map(function (x, k) {
      return (x.group && (!k || P[k - 1].group !== x.group) ? "<h2>" + esc(x.group) + "</h2>" : "") + '<button data-k="' + k + '"' + (k ? ' aria-current="false"' : ' class="cur" aria-current="true"') + ">" + esc(x.name) + "</button>";
    }).join(""),
    view: '\n        <div><p class="meta" id="pmeta">' + esc(facts(p)) + '</p><h2 class="h" id="pname">' + esc(p.name) + '</h2><p class="t" id="ptext">' + esc(words(p)) + "</p></div>\n" +
      '        <div class="shot' + (p.image ? " pic" : p.fig ? " drawn" : " none") + '" id="pshot">' + shot + "</div>\n" +
      '        <div class="go" id="pgo">' + go + (P.length > 1 ? '<p class="pnext"><span>1 of ' + P.length + '</span><button type="button" data-k="1">Next: ' + esc(P[1].name) + " <b>" + AR + "</b></button></p>" : "") + "</div>\n      ",
    all: '\n    <div class="printall">' + P.map(function (x) {
      return "\n      <article>" + (facts(x) ? '<p class="meta">' + esc(facts(x)) + "</p>" : "") + '<h2 class="h">' + esc(x.name) + "</h2>" + (words(x) ? '<p class="t">' + esc(words(x)) + "</p>" : "") +
        (x.image ? '<figure class="ppic"><img src="' + esc(x.image) + '" alt="' + esc(x.alt || "Screenshot of " + x.name) + '" loading="lazy">' + (x.credit ? "<figcaption>" + esc(x.credit) + "</figcaption>" : "") + "</figure>" : "") +
        (x.fig ? figure(x.fig) : "") +
        (x.study ? '<p class="lk"><a href="' + slug(x.name) + '.html">Read the case study</a></p>' : "") +
        (x.link ? '<p class="lk"><a href="' + esc(x.link) + '">' + esc(x.linkLabel || linkName(x.link)) + "</a></p>" : "") + "</article>";
    }).join("") + "\n    </div>\n    "
  };
}

function design(S) {
  var D = S.design || [], types = D.map(function (d) { return d.type; }).filter(function (t, i, a) { return a.indexOf(t) === i; });
  return {
    chips: '<div class="chips" id="chips" role="group" aria-label="Filter by type"' + (types.length < 2 ? " hidden" : "") + ">" + ["All"].concat(types).map(function (t, i) {
      return '<button aria-pressed="' + (i === 0) + '">' + esc(t) + "</button>";
    }).join("") + "</div>",
    gallery: '<div class="gal' + (D.every(function (d) { return d.image; }) ? " pics" : "") + '" id="gal">' + D.map(function (d, k) {
      return '\n        <button class="tile ' + (d.image ? "pic" : esc(d.shape || "square") + " " + esc(d.tone || "")) + '" data-k="' + k + '" data-type="' + esc(d.type) + '"' + (d.image && d.w && d.h ? ' style="--r:' + d.w + " / " + d.h + '"' : "") + ">" +
        (d.image ? '<img src="' + esc(d.image) + '" alt="' + esc(d.alt || d.title) + '"' + (d.w && d.h ? ' width="' + d.w + '" height="' + d.h + '"' : "") + ' loading="lazy"><span class="cap">' + esc(d.title) + "</span>"
          : '<span class="vh">' + esc(d.title) + '. </span><span aria-hidden="true">' + esc(d.glyph || "") + '</span><span class="cap">' + esc(d.type) + "</span>") + "</button>";
    }).join("") + "\n      </div>",
    notes: D.some(function (d) { return d.note; }) ? '<ul class="plain nojs">' + D.filter(function (d) { return d.note; }).map(function (d) {
      return "\n        <li>" + esc(d.title) + ". " + esc(d.note) + "</li>";
    }).join("") + "\n      </ul>" : "",
    count: D.length + (D.length === 1 ? " piece" : " pieces")
  };
}

/* The portrait: the small copies listed in content.js first, the original as the fallback. sizes says how wide it shows. */
function portrait(S, sizes) {
  if (!S.portrait) return "";
  var copies = (S.portraitCopies || []).map(function (c) { return esc(c.file) + " " + c.width + "w"; }).join(", ");
  var img = '<img src="' + esc(S.portrait) + '" alt="Portrait of Kwame V. Taylor">';
  return copies ? '<picture><source type="image/webp" srcset="' + copies + '" sizes="' + sizes + '">' + img + "</picture>" : img;
}
/* The description of Kwame that the home page carries for search engines, read from index.html so the two cannot drift.
   About presents it as a profile page: the page type search engines read for a page about one person. */
function profile() {
  var home = require("fs").readFileSync(require("path").join(__dirname, "..", "index.html"), "utf8");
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
    bm: (S.champions || []).map(function (c) {
      return '<li><a href="' + esc(c.url) + '" target="_blank" rel="noopener"><span>' + esc(c.name) + '</span><span aria-hidden="true">' + UP + "</span></a></li>";
    }).join("") + '<li class="mute">More to come</li>'
  };
}
function home(S) {
  var all = (S.services || []).filter(function (s) { return s && s.name; });
  var pick = (S.homeServices || []).map(function (n) { return all.filter(function (s) { return s.name === n; })[0]; }).filter(Boolean);
  var projects = (S.projects || []).filter(function (p) { return p && p.name; });
  var chosen = (S.homeProjects || []).map(function (n) { return projects.filter(function (p) { return p.name === n; })[0]; }).filter(Boolean);
  return {
    /* The Projects window: the four projects picked in homeProjects, each a link to its case study or its place on the Projects page */
    hproj: (chosen.length ? chosen : projects).slice(0, 4).map(function (p) { return '<li><a href="' + projectPage(p) + '">' + esc(p.name) + "</a></li>"; }).join(""),
    portrait: portrait(S, "(max-width: 700px) 130px, (max-width: 900px) 320px, (min-width: 1600px) 290px, 200px"),
    svc: (pick.length ? pick : all).slice(0, 4).map(function (s) { return '<li><a href="services.html#' + slug(s.name) + '">' + esc(s.name) + "</a></li>"; }).join(""),
    folder: (S.design || []).slice(0, 6).map(function (d) {
      return '<a href="design.html">' + (d.image ? '<i class="pic"><img src="' + esc(d.image) + '" alt="" loading="lazy"' + (d.w && d.h ? ' width="' + d.w + '" height="' + d.h + '"' : "") + "></i>"
        : '<i class="' + (d.tone === "k" ? "k" : "") + '" aria-hidden="true">' + esc(d.glyph || "") + "</i>") + esc(d.title.split(":")[0]) + "</a>";
    }).join(""),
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

function phrase(S) { return (S.phrases || []).map(function (p) { return '<span class="sz" aria-hidden="true">' + esc(p) + "</span>"; }).join("") + '<span class="on">' + esc((S.phrases || [])[0] || "") + "</span>"; }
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
