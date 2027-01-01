#!/usr/bin/env node
/* Checks the site against the rules in the README. It needs Node and nothing else.

     node tests/check.js            check everything, and say what is wrong and where
     node tests/check.js --stamp    first set the ?v= codes on every page, then check
     node tests/check.js --copies   say "I remade the small image copies", then check (see below)

   What it checks:
     1. Writing: no em dashes and no emojis in the site's words, and every arrow is followed by the
        text-style mark (&#xFE0E;) so phones do not draw it as an emoji.
     2. Privacy: no email address, phone number, street address, key, or token anywhere in the repo.
     3. Photos: no location or device data inside any image. And when an image has a smaller copy in
        another format (front.png and front.webp), the copy was made from the image as it is now.
     4. content.js: every project, service, and fact has what the site needs, and every image exists.
     5. Pages: the ?v= codes match the files they point to, every local link and file exists, the
        small script at the top of each page is the same on all of them, and sw.js lists every page.
     6. Documents: every file the README, CLAUDE.md, a skill, or a comment names is there.

   It exits with 0 when everything passes and 1 when anything fails. */
"use strict";
var fs = require("fs"), path = require("path"), crypto = require("crypto");
var ROOT = path.join(__dirname, ".."), problems = [], counts = {}, section = "";
var rel = function (f) { return path.relative(ROOT, f).split(path.sep).join("/"); };
var bad = function (file, line, msg) { problems.push({ section: section, where: file + (line ? ":" + line : ""), msg: msg }); };
var start = function (name) { section = name; counts[name] = 0; };
var looked = function (n) { counts[section] += n === undefined ? 1 : n; };
var lineOf = function (text, index) { return text.slice(0, index).split("\n").length; };

/* Every file in the repo, leaving out git's own folder, anything installed, and what a Mac or an editor leaves behind (.gitignore has the same names) */
var LEFT_BEHIND = [".git", "node_modules", ".DS_Store", ".vscode", ".idea"];
var walk = function (dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    if (LEFT_BEHIND.indexOf(e.name) >= 0) return;
    var p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  });
  return out;
};
var files = walk(ROOT, []);
var isText = function (f) { return /\.(html|css|js|ts|json|md|txt|xml|svg|webmanifest|yml|yaml|py|sh|drawn)$/i.test(f) || /(^|\/|\.)(LICENSE|pre-commit)$/.test(rel(f)) || /(^|\/)\.[a-z]+$/i.test(rel(f)) && !/\.gitkeep$/.test(f); };
var isImage = function (f) { return /\.(jpe?g|png|webp|avif|gif|heic|tiff?)$/i.test(f); };
var read = function (f) { return fs.readFileSync(f, "utf8"); };
var pages = files.filter(function (f) { return /\.html$/.test(f) && path.dirname(f) === ROOT; }).sort();

/* ---------- The ?v= codes ---------- */
/* Each code is the first 8 characters of a fingerprint of the file it points to, so it changes exactly
   when the file does. Browsers keep an old copy of a file until its code changes. */
var codeFor = function (file) { return crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8); };
/* One fingerprint for every page, style, and script together. sw.js names its saved copies with it. */
var siteCode = function () {
  var hash = crypto.createHash("sha1"), kinds = ["assets/css", "assets/js"];
  pages.slice().sort().concat([].concat.apply([], kinds.map(function (d) { return fs.readdirSync(path.join(ROOT, d)).sort().map(function (f) { return path.join(ROOT, d, f); }); }))).forEach(function (f) { hash.update(path.basename(f) + "\0").update(fs.readFileSync(f)); });
  return hash.digest("hex").slice(0, 8);
};
var savedSet = /var CACHE = "kwame-site-([^"]*)";/;
var versioned = /((?:href|src)=")(\/?assets\/[^"?]+)\?v=([^"]*)(")/g;
var statics = require("./static.js");
var source = require("./site-data.js");
var siteData = function () { try { return source.load() || null; } catch (e) { return null; } };
if (process.argv.indexOf("--stamp") !== -1) {
  /* First the parts of pages that come from content.js (see tests/static.js), then the ?v= codes */
  var data = siteData(), rebuilt = 0;
  if (data) pages.forEach(function (p) {
    var before = read(p), after = statics.apply(path.basename(p), before, data).text;
    if (after !== before) { fs.writeFileSync(p, after); rebuilt++; }
  });
  if (rebuilt) console.log("Rebuilt the parts of " + rebuilt + " page" + (rebuilt === 1 ? "" : "s") + " that come from content.js.");
  /* Then each page's content security policy (see tests/static.js) */
  if (data) pages.forEach(function (p) { var was = read(p), now = statics.withPolicy(was, data); if (now !== was) fs.writeFileSync(p, now); });
  var changed = 0;
  pages.forEach(function (p) {
    var before = read(p), after = before.replace(versioned, function (m, a, file, code, z) {
      var target = path.join(ROOT, file.replace(/^\//, ""));
      return fs.existsSync(target) ? a + file + "?v=" + codeFor(target) + z : m;
    });
    if (after !== before) { fs.writeFileSync(p, after); changed++; }
  });
  console.log(changed ? "Set the ?v= codes on " + changed + " page" + (changed === 1 ? "" : "s") + "." : "The ?v= codes were already right.");
  /* Last, the name of the set of copies sw.js saves, since it depends on all of the above */
  var worker = path.join(ROOT, "sw.js");
  if (fs.existsSync(worker)) fs.writeFileSync(worker, read(worker).replace(savedSet, 'var CACHE = "kwame-site-' + siteCode() + '";'));
}

/* ---------- 1. Writing ---------- */
start("Writing");
var copyFiles = files.filter(function (f) { return /\.html$/.test(f) || /^assets\/js\/[^/]+\.js$/.test(rel(f)) || /\.webmanifest$/.test(f); });
var ARROW = /[\u2190-\u21FF\u27F0-\u27FF\u2900-\u297F\u2B00-\u2B0F]|&(?:[lrud]arr|[lrud]Arr|harr|nearr|searr|swarr|nwarr);/g;
var TEXT_MARK = /^(?:\uFE0E|&#xFE0E;|&#65038;|\\uFE0E)/i;
var PICTURE = /\p{Extended_Pictographic}/gu;
var PLAIN = /[\u00A9\u00AE\u2122\u2190-\u21FF\u2900-\u297F\u2B00-\u2B0F]/; /* (c), (R), TM, and arrows, which have their own rule */
copyFiles.forEach(function (f) {
  var text = read(f), name = rel(f), m;
  looked();
  for (var i = text.indexOf("\u2014"); i !== -1; i = text.indexOf("\u2014", i + 1)) bad(name, lineOf(text, i), "Em dash. Use a comma, a colon, or parentheses.");
  ARROW.lastIndex = 0;
  while ((m = ARROW.exec(text))) {
    if (!TEXT_MARK.test(text.slice(m.index + m[0].length, m.index + m[0].length + 10))) bad(name, lineOf(text, m.index), "The arrow " + m[0] + " needs &#xFE0E; right after it, or phones may draw it as an emoji.");
  }
  PICTURE.lastIndex = 0;
  while ((m = PICTURE.exec(text))) {
    if (PLAIN.test(m[0]) || TEXT_MARK.test(text.slice(m.index + m[0].length, m.index + m[0].length + 10))) continue;
    bad(name, lineOf(text, m.index), "Emoji " + m[0] + " (U+" + m[0].codePointAt(0).toString(16).toUpperCase() + "). The site does not use emojis.");
  }
  for (i = text.indexOf("\uFE0F"); i !== -1; i = text.indexOf("\uFE0F", i + 1)) bad(name, lineOf(text, i), "An emoji-style mark (U+FE0F) follows a character here. Remove it.");
});

/* The name is "Kwame V. Taylor" or "Kwame". Tags and spaces written as codes are blanked out first, at the same length, so a
   name with a tag inside it reads as a visitor reads it and the line numbers stay true. */
copyFiles.concat(path.join(ROOT, "humans.txt")).forEach(function (f) {
  var text = read(f).replace(/<\/?[a-z][^>]*>|&nbsp;|&#160;|\u00A0/gi, function (x) { return x.replace(/[^\n]/g, " "); }), LAST = /\bTaylor\b/g, m;
  while ((m = LAST.exec(text))) if (!/\bKwame\s+V\.\s+$/.test(text.slice(Math.max(0, m.index - 120), m.index))) bad(rel(f), lineOf(text, m.index), "\"" + text.slice(Math.max(0, m.index - 20), m.index + 6).replace(/\s+/g, " ").trim() + "\": the name is \"Kwame V. Taylor\" or \"Kwame\".");
});

/* ---------- 2. Privacy ---------- */
start("Privacy");
var EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
var EMAIL_OK = /@(?:[a-z0-9-]+\.)*example\.(?:com|org|net)$|^noreply@|@users\.noreply\.github\.com$/i;
var PHONE = /(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\b\d{3}[\s.-])\d{3}[\s.-]\d{4}\b/g;
var STREET = /\b\d{1,6}\s+(?:[NSEW]\.?\s+)?(?:[A-Z][A-Za-z']+\s+){1,3}(?:Street|St|Avenue|Ave|Boulevard|Blvd|Road|Rd|Drive|Dr|Lane|Ln|Court|Ct|Place|Pl|Terrace|Circle|Parkway|Pkwy|Highway|Hwy)\b\.?(?:,|\s+(?:Apt|Unit|Suite|Ste|#)|\s*$)/gm;
var SECRETS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/g, "a private key"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/g, "a GitHub token"],
  [/\bsk-[A-Za-z0-9_-]{24,}\b/g, "an API key"],
  [/\bAKIA[0-9A-Z]{16}\b/g, "an AWS key"],
  [/\bAIza[0-9A-Za-z_-]{35}\b/g, "a Google API key"],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g, "a Slack token"],
  [/\b(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'\s]{8,}["']/gi, "a password or key"]
];
files.filter(isText).forEach(function (f) {
  var text = read(f), name = rel(f), m;
  if (name === "tests/check.js") return; /* this file spells out the patterns it looks for */
  looked();
  EMAIL.lastIndex = 0;
  while ((m = EMAIL.exec(text))) if (!EMAIL_OK.test(m[0])) bad(name, lineOf(text, m.index), "Email address. The README says to keep these out of the repo. Link to the contact page instead.");
  PHONE.lastIndex = 0;
  while ((m = PHONE.exec(text))) if (!/555[\s.-]01\d\d$/.test(m[0])) bad(name, lineOf(text, m.index), "This looks like a phone number: " + m[0].replace(/\d{4}$/, "XXXX"));
  STREET.lastIndex = 0;
  while ((m = STREET.exec(text))) bad(name, lineOf(text, m.index), "This looks like a street address.");
  SECRETS.forEach(function (s) {
    s[0].lastIndex = 0;
    while ((m = s[0].exec(text))) bad(name, lineOf(text, m.index), "This looks like " + s[1] + ". Remove it, and change it wherever it came from, because it is now in the history.");
  });
});

/* The patterns above read text. A resume in Word, a PDF, a spreadsheet, or a zip would pass them and go public, so the
   repository holds only the kinds of file the site and its tests use. */
var KINDS = /\.(?:html|css|js|ts|json|webmanifest|xml|txt|md|yml|py|sh|svg|png|jpg|webp|ico|woff2|drawn|LICENSE)$|(?:^|\/)(?:LICENSE|\.nojekyll|\.gitkeep|\.gitignore|\.editorconfig|\.githooks\/[a-z-]+)$/;
files.forEach(function (f) { looked(); if (!KINDS.test(rel(f).replace(/\\/g, "/"))) bad(rel(f), 0, "The site has no use for this kind of file, and everything here is public. If it is a resume or anything else with contact details, take it out. If the site needs it, add its kind to KINDS in tests/check.js."); });

/* ---------- 3. Photos ---------- */
start("Photos");
/* Cameras and phones write hidden notes into a photo: where it was taken, and with what. Those notes sit
   in a block called EXIF (or in a block of text called XMP). This reads both. */
var exifBlocks = function (buf) {
  var out = [], i;
  if (buf.length > 4 && buf[0] === 0xFF && buf[1] === 0xD8) { /* JPEG */
    for (i = 2; i + 4 < buf.length && buf[i] === 0xFF;) {
      var marker = buf[i + 1], len = buf.readUInt16BE(i + 2);
      if (marker === 0xDA) break;
      if (marker === 0xE1 && buf.toString("latin1", i + 4, i + 10) === "Exif\0\0") out.push(buf.subarray(i + 10, i + 2 + len));
      i += 2 + len;
    }
  } else if (buf.length > 8 && buf.toString("latin1", 1, 4) === "PNG") {
    for (i = 8; i + 8 < buf.length;) {
      var size = buf.readUInt32BE(i), type = buf.toString("latin1", i + 4, i + 8);
      if (type === "eXIf") out.push(buf.subarray(i + 8, i + 8 + size));
      i += 12 + size;
    }
  } else if (buf.length > 12 && buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") {
    for (i = 12; i + 8 < buf.length;) {
      var sz = buf.readUInt32LE(i + 4);
      if (buf.toString("latin1", i, i + 4) === "EXIF") { var b = buf.subarray(i + 8, i + 8 + sz); out.push(b.toString("latin1", 0, 6) === "Exif\0\0" ? b.subarray(6) : b); }
      i += 8 + sz + (sz % 2);
    }
  }
  return out;
};
var exifFinds = function (tiff) {
  var finds = [];
  try {
    var le = tiff.toString("latin1", 0, 2) === "II";
    var u16 = function (o) { return le ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o); }, u32 = function (o) { return le ? tiff.readUInt32LE(o) : tiff.readUInt32BE(o); };
    var dir = function (at) { var list = [], n = u16(at); for (var k = 0; k < n; k++) list.push({ tag: u16(at + 2 + k * 12), value: u32(at + 2 + k * 12 + 8) }); return list; };
    var main = dir(u32(4));
    main.forEach(function (e) {
      if (e.tag === 0x010F || e.tag === 0x0110) finds.push("the camera or phone it was taken with");
      if (e.tag === 0x8825 && dir(e.value).some(function (g) { return g.tag >= 1 && g.tag <= 6; })) finds.push("where it was taken (GPS)");
      if (e.tag === 0x8769 && dir(e.value).some(function (x) { return x.tag === 0xA431 || x.tag === 0xA434 || x.tag === 0xA435; })) finds.push("a camera or lens serial number");
    });
  } catch (e) { finds.push("data this check could not read"); }
  return finds;
};
files.filter(isImage).forEach(function (f) {
  var buf = fs.readFileSync(f), name = rel(f), finds = [];
  looked();
  exifBlocks(buf).forEach(function (t) { finds = finds.concat(exifFinds(t)); });
  var raw = buf.toString("latin1");
  if (/GPSLatitude|GPSLongitude|exif:GPS/.test(raw)) finds.push("where it was taken (GPS, in XMP)");
  if (/<(?:tiff:Make|tiff:Model|aux:SerialNumber)>|tiff:Model="/.test(raw)) finds.push("the camera or phone it was taken with (in XMP)");
  finds.filter(function (x, k) { return finds.indexOf(x) === k; }).forEach(function (x) { bad(name, 0, "This image still says " + x + ". Export it again without location and device data."); });
});

/* Some images have a smaller copy in a newer format, which most browsers are sent in place of the
   original. If the original is replaced and the copy is not, those browsers keep showing the old
   picture. tests/copies.json remembers the fingerprint of the original each copy was made from. */
var copiesFile = path.join(ROOT, "tests", "copies.json");
if (fs.existsSync(copiesFile)) {
  var copies = null;
  try { copies = JSON.parse(read(copiesFile)); } catch (e) { bad("tests/copies.json", 0, "This file could not be read: " + e.message); }
  if (copies && process.argv.indexOf("--copies") !== -1) {
    Object.keys(copies.copies).forEach(function (c) { var from = path.join(ROOT, copies.copies[c].from); if (fs.existsSync(from)) copies.copies[c].fingerprint = crypto.createHash("sha1").update(fs.readFileSync(from)).digest("hex"); });
    fs.writeFileSync(copiesFile, JSON.stringify(copies, null, 2) + "\n");
    console.log("Recorded the small image copies as up to date.");
  }
  if (copies) Object.keys(copies.copies).forEach(function (c) {
    var entry = copies.copies[c], from = path.join(ROOT, entry.from);
    looked();
    if (!fs.existsSync(path.join(ROOT, c))) { bad(c, 0, "This small copy is missing. The pages still ask for it, so make it again from " + entry.from + ", then run: node tests/check.js --copies"); return; }
    if (!fs.existsSync(from)) { bad(entry.from, 0, "This image is missing, and " + c + " is a copy of it."); return; }
    if (crypto.createHash("sha1").update(fs.readFileSync(from)).digest("hex") !== entry.fingerprint) bad(entry.from, 0, "This image has changed, but its small copy " + c + " was made from the old one, so most visitors still see the old picture. Make a new " + path.extname(c).slice(1).toUpperCase() + " from it (any converter works, such as squoosh.app), save it over " + c + ", then run: node tests/check.js --copies");
  });
}

/* ---------- 4. content.js and answers.js ---------- */
/* How many checks the browser run has, for the places the site says so */
var browserChecks = function () {
  var at = path.join(ROOT, "tests", "browser", "checks");
  return fs.readdirSync(at).reduce(function (n, f) { return n + (read(path.join(at, f)).match(/^\s*check\("/gm) || []).length; }, 0);
};
start("content.js and answers.js");
var S = null;
try {
  S = source.load();
  if (!S) bad("assets/js/content.js", 0, "The file ran, but it did not set window.SITE.");
} catch (e) {
  var where = /(assets\/js\/(?:content|answers)\.js):(\d+)/.exec(e.stack || "") || [0, "assets/js/content.js", 0];
  bad(where[1], +where[2], "The file has a mistake and will not load: " + e.message);
}
if (S) {
  var C = "assets/js/content.js", A = "assets/js/answers.js";
  var str = function (v) { return typeof v === "string" && v.trim() !== ""; };
  var list = function (name) { if (!Array.isArray(S[name])) { bad(/^(facts|tips|asks|secrets|cards|gitlog)$/.test(name) ? "assets/js/answers.js" : C, 0, name + " should be a list."); return []; } return S[name]; };
  var exists = function (p) { return fs.existsSync(path.join(ROOT, String(p).split(/[?#]/)[0])); };
  var web = function (v) { return /^https:\/\/[^\s]+$/.test(v); };
  var image = function (owner, p) { if (p && !/^https?:/.test(p) && !exists(p)) bad(C, 0, owner + ": the image " + p + " is not in the repo."); };
  looked();
  if (S.portrait) image("portrait", S.portrait);
  /* The home page asks phones for the small portrait early. It has to name the same file content.js does. */
  var early = (read(path.join(ROOT, "index.html")).match(/<link rel="preload" href="([^"]+)" as="image"/) || [])[1];
  if (early && early !== ((S.portraitCopies || [])[0] || {}).file) bad("index.html", 0, "The early request for the portrait asks for " + early + ", but the first of portraitCopies in content.js is " + (((S.portraitCopies || [])[0] || {}).file || "not set") + ". Make them match, or take the preload line out of index.html.");
  (S.portraitCopies || []).forEach(function (c) {
    image("portraitCopies", c.file);
    if (!(c.width > 0)) bad(C, 0, "portraitCopies: " + c.file + " needs its width in pixels, such as width: 480.");
    var made = fs.existsSync(copiesFile) ? (JSON.parse(read(copiesFile)).copies[c.file] || {}).from : S.portrait;
    if (made !== S.portrait) bad(C, 0, "portraitCopies: " + c.file + " was made from " + (made || "an image tests/copies.json does not know") + ", but the portrait is now " + S.portrait + ", so most visitors would see the old photo. Remake the copies from the new portrait and update tests/copies.json, or set portraitCopies to [].");
  });
  if (S.formEndpoint && !web(S.formEndpoint)) bad(C, 0, "formEndpoint should be a full https:// address.");
  var names = {};
  list("services").forEach(function (s, i) {
    looked();
    var who = "services, item " + (i + 1) + (s && s.name ? " (" + s.name + ")" : "");
    if (!s || !str(s.name)) { bad(C, 0, who + ": needs a name."); return; }
    if (names[s.name]) bad(C, 0, who + ": two services share this name.");
    names[s.name] = true;
    if (!str(s.line)) bad(C, 0, who + ": needs a line, the one-sentence summary.");
    if (!Array.isArray(s.includes) || !s.includes.length || !s.includes.every(str)) bad(C, 0, who + ": includes should be a list with at least one item.");
    if (s.asks !== undefined && (!Array.isArray(s.asks) || !s.asks.every(str))) bad(C, 0, who + ": asks should be a list of phrases.");
    if (s.demo !== undefined) {
      if (!s.demo || !str(s.demo.label)) bad(C, 0, who + ": its demo needs a label, the word on its button.");
      ["before", "after"].forEach(function (side) {
        var lines = s.demo && s.demo[side];
        if (!Array.isArray(lines) || !lines.length || lines.length > 4 || !lines.every(function (l) { return typeof l === "string" && l.length <= 36; }))
          bad(C, 0, who + ": its demo's " + side + " should be one to four lines of 36 characters or fewer, or they will be cut off on a phone.");
      });
    }
  });
  var projNames = {}; list("projects").forEach(function (p) { if (p && p.name) projNames[p.name] = 1; });
  list("services").forEach(function (s) { if (s && s.proof !== undefined) { looked(); if (!projNames[s.proof]) bad(C, 0, "services (" + s.name + "): proof \"" + s.proof + "\" does not match the name of any project."); } });
  list("homeServices").forEach(function (n) { looked(); if (!names[n]) bad(C, 0, "homeServices: \"" + n + "\" does not match the name of any service."); });
  var pnames = {}; list("projects").forEach(function (p) { if (p && p.name) pnames[p.name] = 1; });
  list("homeProjects").forEach(function (n) { looked(); if (!pnames[n]) bad(C, 0, "homeProjects: \"" + n + "\" does not match the name of any project."); });
  list("projects").forEach(function (p, i) {
    looked();
    var who = "projects, item " + (i + 1) + (p && p.name ? " (" + p.name + ")" : "");
    if (!p || !str(p.name)) bad(C, 0, who + ": needs a name.");
    if (!p || !str(p.text)) bad(C, 0, who + ": needs text.");
    if (p && p.link && !web(p.link)) bad(C, 0, who + ": link should be a full https:// address.");
    if (p) image(who, p.image);
    if (!p) return;
    /* Every project shows something: a real picture with words for people who cannot see it, or a drawn figure */
    if (p.image && !str(p.alt)) bad(C, 0, who + ": has an image, so it needs alt, a sentence on what the picture shows.");
    if (!p.image && !p.fig) bad(C, 0, who + ": needs an image or a fig, so the page never shows an empty box.");
    if (p.stat !== undefined && !(Array.isArray(p.stat) && p.stat.length === 2 && p.stat.every(function (x) { return typeof x === "string" && x && x.length <= 12; }))) bad(C, 0, who + ": stat should be a number and its unit, each 12 characters or fewer, such as [\"$60M+\", \"portfolio\"].");
    /* "70+ checks": a number the site gives for its own browser checks is never more than there are */
    (JSON.stringify(p).match(/\d+\+ checks/g) || []).forEach(function (n) {
      var real = browserChecks();
      if (parseInt(n, 10) > real) bad(C, 0, who + " says " + n + ", and tests/browser/checks/ has " + real + ".");
    });
    if (p.group !== undefined && ["Work", "Building now", "Data science"].indexOf(p.group) === -1) bad(C, 0, who + ": group should be Work, Building now, or Data science.");
    var f = p.fig;
    if (f) {
      if (f.kind === "stats") { if (!Array.isArray(f.items) || !f.items.length || f.items.length > 3 || !f.items.every(function (x) { return x && str(x.value) && str(x.label); })) bad(C, 0, who + ": a stats fig needs one to three items, each with a value and a label."); }
      else if (f.kind === "change") { if (!str(f.label) || !str(f.unit) || typeof f.before !== "number" || typeof f.after !== "number" || f.before <= 0 || f.after <= 0) bad(C, 0, who + ": a change fig needs a label, a unit, and before and after as numbers above zero."); }
      else if (f.kind === "steps") { if (!str(f.label) || !Array.isArray(f.items) || f.items.length < 2 || f.items.length > 4 || !f.items.every(str)) bad(C, 0, who + ": a steps fig needs a label and two to four steps."); }
      else bad(C, 0, who + ": fig kind should be stats, change, or steps.");
    }
  });
  list("design").forEach(function (d, i) {
    looked();
    var who = "design, item " + (i + 1) + (d && d.title ? " (" + d.title + ")" : "");
    if (!d || !str(d.title)) bad(C, 0, who + ": needs a title.");
    if (!d || !str(d.type)) bad(C, 0, who + ": needs a type, such as Logos.");
    if (d && !d.image && !str(d.glyph)) bad(C, 0, who + ": needs an image or a glyph to show.");
    if (d && d.image && (!str(d.alt) || !(d.w > 0) || !(d.h > 0))) bad(C, 0, who + ": has an image, so it needs alt (what the picture shows) and w and h (its size in pixels).");
    if (d && /placeholder|stand-in/i.test(d.title || "")) bad(C, 0, who + ": a stand-in should not be on the Design page. Show real work or leave the piece out.");
    if (d) image(who, d.image);
  });
  var ids = {};
  list("facts").forEach(function (f, i) {
    looked();
    var who = "facts, item " + (i + 1) + (f && f.id ? " (" + f.id + ")" : "");
    if (!f || !str(f.id)) { bad(A, 0, who + ": needs an id."); return; }
    if (ids[f.id]) bad(A, 0, who + ": two facts share this id.");
    ids[f.id] = true;
    if (!Array.isArray(f.keys) || !f.keys.length || !f.keys.every(str)) bad(A, 0, who + ": keys should be a list with at least one phrase.");
    if (!str(f.a) && !str(f.use)) bad(A, 0, who + ": needs an answer (a).");
  });
  /* use borrows its answer from elsewhere in the file, written as a path such as afrofuturism.intro */
  list("facts").forEach(function (f) {
    if (!f || !f.use) return;
    var at = String(f.use).split(".").reduce(function (o, k) { return o && o[k]; }, S);
    if (!str(at)) bad(A, 0, "facts (" + f.id + "): use points to \"" + f.use + "\", and there is no text there.");
  });
  if (S.badges !== undefined) {
    var badgeIds = ["pages", "theme", "accent", "card", "windows", "five", "typed25", "trogdor", "konami", "dysentery", "lost", "phone", "message"], badgeSeen = {};
    if (!Array.isArray(S.badges)) bad(C, 0, "badges should be a list.");
    else S.badges.forEach(function (b, i) {
      looked();
      var who = "Badge " + (i + 1) + (b && b.name ? ' ("' + b.name + '")' : "");
      if (!b || badgeIds.indexOf(b.id) < 0) bad(C, 0, who + ": its id should be one of " + badgeIds.join(", ") + ".");
      else if (badgeSeen[b.id]) bad(C, 0, who + ": two badges share the id " + b.id + ".");
      else badgeSeen[b.id] = true;
      if (!b || !str(b.name) || !str(b.how)) bad(C, 0, who + ": needs a name and a how.");
    });
  }
  /* git log in the terminal prints these: a short hash, then a subject that fits a phone */
  if (S.gitlog !== undefined) list("gitlog").forEach(function (c, i) {
    looked();
    if (!Array.isArray(c) || !/^[0-9a-f]{7}$/.test(c[0] || "")) bad(A, 0, "gitlog, item " + (i + 1) + ": needs a seven-character commit hash first.");
    else if (!str(c[1]) || c[1].length > 60) bad(A, 0, "gitlog, " + c[0] + ": needs a subject of 60 characters or fewer.");
  });
  ["phrases", "tips", "asks", "secrets", "cards"].forEach(function (name) {
    if (S[name] === undefined) return;
    list(name).forEach(function (v, i) { looked(); if (!str(v)) bad(name === "phrases" ? C : A, 0, name + ", item " + (i + 1) + ": should be a line of text."); });
  });
  if (S.champions) list("champions").forEach(function (c, i) { looked(); if (!c || !str(c.name) || !web(c.url || "")) bad(C, 0, "champions, item " + (i + 1) + ": needs a name and a full https:// address."); });
}

/* ---------- 5. Pages ---------- */
/* Width and height of a PNG or JPEG, read from the file's own header */
var pictureSize = function (buf) {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    for (var at = 2; at + 9 < buf.length && buf[at] === 0xff;) {
      var mark = buf[at + 1];
      if (mark >= 0xc0 && mark <= 0xcf && mark !== 0xc4 && mark !== 0xc8 && mark !== 0xcc) return [buf.readUInt16BE(at + 7), buf.readUInt16BE(at + 5)];
      at += 2 + buf.readUInt16BE(at + 2);
    }
  }
  return null;
};

start("Pages");
var boots = {};
pages.forEach(function (p) {
  var text = read(p), name = rel(p), m;
  looked();
  if (!/<html[^>]*\slang="[a-z-]+"/i.test(text)) bad(name, 1, "The <html> tag needs a lang, such as lang=\"en\".");
  if (!/<title>[^<]+<\/title>/.test(text)) bad(name, 0, "The page needs a <title>.");
  if (!/<meta name="viewport"/.test(text)) bad(name, 0, "The page needs the viewport line, or phones will show it tiny.");
  /* ?v= codes */
  versioned.lastIndex = 0;
  while ((m = versioned.exec(text))) {
    var target = path.join(ROOT, m[2].replace(/^\//, ""));
    if (fs.existsSync(target) && m[3] !== codeFor(target)) bad(name, lineOf(text, m.index), m[2] + " has changed since its ?v= code was set. Run: node tests/check.js --stamp");
  }
  var plain = /(?:href|src)="(\/?assets\/(?:css|js)\/[^"?]+)"/g;
  while ((m = plain.exec(text))) bad(name, lineOf(text, m.index), m[1] + " has no ?v= code, so browsers may keep showing an old copy. Add ?v=1 and run: node tests/check.js --stamp");
  /* The parts of a page that come from content.js are in the page itself, and match content.js as it is now */
  if (statics.pages.indexOf(name) !== -1 && S) {
    var fresh = statics.apply(name, text, S);
    fresh.missing.forEach(function (key) { bad(name, 0, "The page has lost the two comments that hold its \"" + key + "\" part: <!--static:" + key + "--> and <!--/static:" + key + "-->. See tests/static.js."); });
    if (fresh.text !== text) bad(name, 0, "The words in this page no longer match content.js. Run: node tests/check.js --stamp");
  }
  /* The content security policy: present, current, and nothing in the page that it would refuse */
  if (S) {
    if (!/<meta http-equiv="Content-Security-Policy"/.test(text) || statics.withPolicy(text, S) !== text) bad(name, 0, "The page's content security policy is missing or out of date (the script in its head, or the form's address, has changed). Run: node tests/check.js --stamp");
    if (text.indexOf("Content-Security-Policy") > text.indexOf("<script")) bad(name, 0, "The content security policy has to come before the page's first script, or it does not cover it.");
    var handler = /<[^>]+\son[a-z]+="/.exec(text);
    if (handler) bad(name, lineOf(text, handler.index), "A tag has a script written into it (onclick=\"...\" or the like). The content security policy refuses those. Add a listener in site.js.");
    if ((text.match(/<script>/g) || []).length > 1) bad(name, 0, "The page has more than one script written into it. The content security policy names one, the short script in the head.");
  }
  /* On an inner page, the one window with no aria-label is the window that grows into the next page (site.css gives it
     the name the page transition uses). A second one breaks that transition, so every other window needs an aria-label. */
  if (/<main[^>]*class="page/.test(text)) {
    var bare = (text.match(/<section class="win[^"]*"(?![^>]*aria-label=)[^>]*>/g) || []).length;
    if (bare > 1) bad(name, 0, bare + " windows have no aria-label. Only the page's main window goes without one: give the others an aria-label, or the move between pages breaks.");
  }
  /* every local file a page points to */
  var ref = /(?:href|src|poster)="([^"]*)"|srcset="([^"]*)"/g;
  while ((m = ref.exec(text))) {
    (m[1] !== undefined ? [m[1]] : m[2].split(",").map(function (x) { return x.trim().split(/\s+/)[0]; })).forEach(function (url) {
      if (!url || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url)) return;
      var file = decodeURIComponent(url.split(/[?#]/)[0]);
      if (file === "" || file === "/") return;
      var full = path.join(ROOT, file.charAt(0) === "/" ? file.slice(1) : file);
      if (!fs.existsSync(full)) bad(name, lineOf(text, m.index), "This points to " + url + ", which is not in the repo.");
      /* a link to one project or one service names one that exists */
      var to = /(projects|services)\.html#([^"]+)$/.exec(url);
      if (to && S && !S[to[1]].some(function (x) { return require("./static.js").slug(x.name) === to[2]; })) bad(name, lineOf(text, m.index), "This links to " + url + ", and nothing in " + to[1] + " has that name.");
    });
  }
  /* the link preview pictures: drawn from the site as it is now */
  if (name === "index.html") {
    var share = require("./share.js");
    if (share.code() !== share.drawn()) bad(name, 0, "The link preview pictures were drawn from an older version of the site's words or lists. Run: node tests/share.js");
  }
  /* the link preview picture: in the repo, and the size the tags say it is */
  var og = /<meta property="og:image" content="https:\/\/kwametaylor\.github\.io\/([^"]+)"/.exec(text);
  if (og) {
    var pic = path.join(ROOT, og[1]);
    if (!fs.existsSync(pic)) bad(name, lineOf(text, og.index), "The link preview picture " + og[1] + " is not in the repo. Run: node tests/share.js");
    else {
      var size = pictureSize(fs.readFileSync(pic));
      if (!size || size[0] !== 1200 || size[1] !== 630) bad(name, lineOf(text, og.index), "The link preview picture " + og[1] + " should be 1200 by 630" + (size ? ", and is " + size[0] + " by " + size[1] : "") + ".");
    }
  }
  /* It also marks the page as one where scripts run (class "js" on <html>), which the styles for a page without scripts rely on */
  var boot = /<script>(document\.documentElement\.className="js";[\s\S]*?try\{var t=localStorage[\s\S]*?)<\/script>/.exec(text);
  /* It also puts the page back in its plain form when one of the site's scripts fails to load */
  if (boot && !/addEventListener\("error"/.test(boot[1])) bad(name, 0, "The script in the <head> no longer listens for a script that fails to load, so a failed script would leave the page half built.");
  if (!boot) bad(name, 0, "The small script in the <head> that marks the page as scripted and sets the theme before the page draws is missing.");
  else (boots[boot[1]] = boots[boot[1]] || []).push(name);
});
/* Every question the Services page answers is one the terminal is expected to answer: it is in the terminal's question
   list, word for word, with an answer and not the dead end. A question added to the page without one is caught here. */
(function () {
  var svc = path.join(ROOT, "services.html"), list = path.join(ROOT, "tests", "terminal", "questions.txt");
  if (!fs.existsSync(svc) || !fs.existsSync(list)) return;
  var want = {};
  read(list).split("\n").forEach(function (line) { var i = line.indexOf("|"); if (i > 0 && line.charAt(0) !== "#") want[line.slice(i + 1).trim()] = line.slice(0, i).trim(); });
  var text = read(svc), re = /<dt>([^<]+)<\/dt>/g, m;
  while ((m = re.exec(text))) {
    var q = m[1].replace(/&amp;/g, "&");
    if (!want[q] || want[q] === "miss" || want[q] === "gap") bad("services.html", lineOf(text, m.index), "The page answers \"" + q + "\" and the terminal's question list does not. Add the answer to facts in assets/js/answers.js and the question to tests/terminal/questions.txt.");
  }
})();
var kinds = Object.keys(boots);
if (kinds.length > 1) {
  kinds.sort(function (a, b) { return boots[b].length - boots[a].length; });
  kinds.slice(1).forEach(function (k) { boots[k].forEach(function (name) { bad(name, 0, "The small theme script in the <head> differs from the one on " + boots[kinds[0]][0] + ". Copy that one over it."); }); });
}
/* Case studies: every project marked study in content.js has a page named after it, with the same name at its top and its headline
   number in its words, and sitemap.xml lists it. No such page is left behind when its project loses the mark. */
var caseData = siteData(), caseMap = fs.existsSync(path.join(ROOT, "sitemap.xml")) ? read(path.join(ROOT, "sitemap.xml")) : "";
if (caseData) {
  var studies = (caseData.projects || []).filter(function (p) { return p.study; }).map(function (p) { return { p: p, file: statics.slug(p.name) + ".html" }; });
  studies.forEach(function (c) {
    looked(); var at = path.join(ROOT, c.file);
    if (!fs.existsSync(at)) { bad("assets/js/content.js", 0, "\"" + c.p.name + "\" is marked study, and there is no " + c.file + "."); return; }
    var body = read(at);
    if (body.indexOf('<h1 class="h">' + c.p.name + "</h1>") < 0) bad(c.file, 0, "Its title is not the project's name, \"" + c.p.name + "\".");
    if (c.p.stat && body.indexOf(c.p.stat[0]) < 0) bad(c.file, 0, "The project's number, " + c.p.stat[0] + ", is not on the page.");
    (body.match(/\d+\+ (?:checks|browser checks)|<b>\d+\+<\/b><span>browser checks/g) || []).forEach(function (n) {
      var real = browserChecks();
      if (+/\d+/.exec(n)[0] > real) bad(c.file, 0, "It says " + n.replace(/<[^>]+>/g, " ") + ", and tests/browser/checks/ has " + real + ".");
    });
    if (caseMap.indexOf("/" + c.file + "<") < 0) bad("sitemap.xml", 0, c.file + " is not listed, so search engines may not find it.");
  });
  pages.forEach(function (p) { if (/<body data-page="case">/.test(read(p)) && !studies.some(function (c) { return c.file === path.basename(p); })) bad(rel(p), 0, "No project in content.js is marked study for this page."); });
}
/* sw.js keeps a copy of the site for visitors with no signal. It has to know about every page. */
var swFile = path.join(ROOT, "sw.js");
if (fs.existsSync(swFile)) {
  var sw = read(swFile), listOf = function (name) { var hit = new RegExp("var " + name + " = \\[([\\s\\S]*?)\\];").exec(sw); return hit ? (hit[1].match(/"[^"]+"/g) || []).map(function (x) { return x.slice(1, -1); }) : null; };
  var swPages = listOf("PAGES"), swFiles = listOf("FILES");
  looked();
  if ((savedSet.exec(sw) || [])[1] !== siteCode()) bad("sw.js", lineOf(sw, sw.indexOf("var CACHE")), "A page, style, or script has changed since this set of saved copies was named, so a returning visitor with no signal could get old pages with new scripts. Run: node tests/check.js --stamp");
  if (!swPages || !swFiles) bad("sw.js", 0, "The PAGES and FILES lists near the top could not be read.");
  else {
    pages.forEach(function (p) { var name = rel(p), want = name === "index.html" ? "/" : "/" + name; if (swPages.indexOf(want) === -1) bad("sw.js", lineOf(sw, sw.indexOf("var PAGES")), name + " is not in PAGES, so it will not open with no signal. Add \"" + want + "\" to the list."); });
    swPages.concat(swFiles).forEach(function (u) { looked(); if (u !== "/" && !fs.existsSync(path.join(ROOT, u.slice(1)))) bad("sw.js", lineOf(sw, sw.indexOf(u)), "This lists " + u + ", which is not in the repo."); });
  }
}
/* security.txt tells people how to report a problem. Its Expires line has to be renewed about once a year. */
var sec = path.join(ROOT, ".well-known", "security.txt");
if (fs.existsSync(sec)) {
  looked();
  var secText = read(sec), until = /^Expires: (\S+)$/m.exec(secText);
  if (!/^Contact: https:\/\/kwametaylor\.github\.io\/contact\.html$/m.test(secText)) bad(rel(sec), 0, "Contact should be the contact page's address, and nothing more personal.");
  if (!until || isNaN(Date.parse(until[1]))) bad(rel(sec), 0, "It needs an Expires line with a date, such as Expires: 2027-12-01T00:00:00.000Z");
  else if (Date.parse(until[1]) < Date.now()) bad(rel(sec), 0, "Its Expires date has passed. Move the date about a year ahead.");
}
var sitemap = path.join(ROOT, "sitemap.xml");
if (fs.existsSync(sitemap)) {
  var sm = read(sitemap), loc = /<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g, hit;
  while ((hit = loc.exec(sm))) { looked(); if (hit[1] && !fs.existsSync(path.join(ROOT, hit[1]))) bad("sitemap.xml", lineOf(sm, hit.index), "This lists " + hit[1] + ", which is not in the repo."); }
}

/* ---------- Small functions ---------- */
start("Small functions");
(function () {
  var unit = require("./unit.js").run();
  for (var u = 0; u < unit.count; u++) looked();
  unit.problems.forEach(function (p) { bad("tests/unit.js", 0, p); });
})();

/* ---------- Limits ---------- */
/* The numbers in tests/limits.json: how large the scripts, styles, pages, and pictures may grow, and where
   the script may ask which layout it is in. Each has its reason beside it in that file. */
start("Styles");
(function () {
  /* Every class and id a stylesheet names is used by a page or a script. What is left over after something is removed is
     downloaded by every visitor and misleads the next person to read it. */
  source.sheets.forEach(function (F) {
  var css = read(path.join(ROOT, F)), plain = css.replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, " "); });
  var used = pages.map(read).join("") + source.scripts.map(function (f) { return read(path.join(ROOT, f)); }).join("");
  /* Put together in home.js: the terminal keyboard's rows (r1) and wide keys (k-space), and the snow by depth (d0) */
  var made = /^(k-(return|space|up)|[dr]\d)$/, seen = {};
  plain.replace(/\{[^{}]*\}/g, function (m) { return m.replace(/[^\n]/g, " "); }).replace(/url\([^)]*\)/g, "").replace(/[.#]([A-Za-z][\w-]*)/g, function (m, name, at) {
    if (seen[name] || made.test(name)) return m; seen[name] = 1; looked();
    if (!new RegExp("(^|[^\\w-])" + name + "(?![\\w-])").test(used)) bad(F, 0, "It styles " + m + ", and no page or script uses that name. Take the rule out.");
    return m;
  });
  });
})();

/* Text sizes: only the ones in tests/limits.json, so the scale does not drift apart again one rule at a time */
(function () {
  var T = JSON.parse(read(path.join(ROOT, "tests", "limits.json"))).textSizes, growing = {};
  source.sheets.slice(0, 2).forEach(function (F) {
  var css = read(path.join(ROOT, F)).replace(/\/\*[\s\S]*?\*\//g, function (m) { return m.replace(/[^\n]/g, " "); });
  css.replace(/(?:font(?:-size)?|--t-\w+):\s*([^;}]+)/g, function (m, value, at) {
    var grow = /clamp\((?:[^()]|\([^()]*\))*\)/.exec(value), fixed = /(?:^|\s)([\d.]+)px/.exec(value); looked();
    if (grow) growing[grow[0]] = 1;
    else if (fixed && T.pixels.indexOf(+fixed[1]) < 0) bad(F, lineOf(css, at), "Text at " + fixed[1] + "px. Use one of the sizes in tests/limits.json (textSizes), or one of the named sizes at the top of site.css.");
    return m;
  });
  });
  var n = Object.keys(growing).length;
  if (n > T.growing) bad(source.sheets[0], 0, n + " different clamp() text sizes, over the " + T.growing + " in tests/limits.json. Use --t-row, --t-sub, or --t-big.");
})();

start("Limits");
/* The stylesheet's shape: every brace closes, and no rule opens inside a plain rule. An edit dropped into the
   middle of a rule breaks both rules silently, and a browser shows nothing wrong but a missing style. */
(function () {
  source.sheets.forEach(function (F) {
  var css = fs.readFileSync(path.join(ROOT, F), "utf8").replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, " "); });
  var stack = [], from = 0;
  for (var i = 0; i < css.length; i++) {
    var ch = css[i];
    if (ch === '"' || ch === "'") { var e = css.indexOf(ch, i + 1); if (e === -1) break; i = e; continue; }
    if (ch === ";") from = i + 1;
    if (ch === "{") {
      var head = css.slice(from, i).trim();
      if (stack.length && stack[stack.length - 1].charAt(0) !== "@") bad(F, lineOf(css, i), "The rule \"" + head.slice(0, 50) + "\" opens inside the rule \"" + stack[stack.length - 1].slice(0, 50) + "\". Move it outside.");
      stack.push(head); from = i + 1;
    }
    if (ch === "}") { if (!stack.length) bad(F, lineOf(css, i), "A closing brace with no rule open."); stack.pop(); from = i + 1; }
  }
  if (stack.length) bad(F, 1, "The rule \"" + stack[stack.length - 1].slice(0, 50) + "\" is never closed.");
  });
})();
(function () {
  var L = "tests/limits.json", limits;
  try { limits = JSON.parse(read(path.join(ROOT, L))); } catch (e) { bad(L, 0, "This file is missing or is not valid JSON: " + e.message); return; }
  var over = function (file, max) { looked(); var n = fs.statSync(path.join(ROOT, file)).size; if (n > max) bad(file, 0, "It is " + n + " bytes, over the limit of " + max + " in " + L + ". Make it smaller. Raising the limit needs its reason in the commit message and a line for Kwame."); };
  Object.keys(limits.files || {}).forEach(function (f) { if (!fs.existsSync(path.join(ROOT, f))) bad(L, 0, "It names " + f + ", which is not in the repository."); else over(f, limits.files[f].bytes); });
  if (limits.eachPage) fs.readdirSync(ROOT).filter(function (f) { return /\.html$/.test(f); }).forEach(function (f) { over(f, limits.eachPage.bytes); });
  if (limits.eachPicture) (function walk(dir) {
    fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).forEach(function (e) {
      if (e.isDirectory()) walk(dir + "/" + e.name); else if (/\.(jpe?g|png|webp|avif|gif|svg)$/i.test(e.name)) over(dir + "/" + e.name, limits.eachPicture.bytes);
    });
  })("assets/img");
  /* site.js asks each layout question once; home.js and inner.js are handed the answers and never ask */
  var script = read(path.join(ROOT, source.scripts[0])), home = read(path.join(ROOT, source.scripts[1])), inner = read(path.join(ROOT, source.scripts[2]));
  ((limits.layoutQueries || {}).queries || []).forEach(function (q) {
    looked(); var n = script.split('matchMedia("' + q + '")').length - 1;
    if (n !== 1) bad(source.scripts[0], 0, 'It should ask matchMedia("' + q + '") in exactly one place, and asks it in ' + n + ". Use phone.matches or stacked() where the answer is needed.");
    [home, inner].forEach(function (text, i) { var again = text.indexOf('matchMedia("' + q + '")'); if (again > -1) bad(source.scripts[i + 1], lineOf(text, again), "It asks for the layout itself. Use phone.matches or stacked(), which site.js hands over."); });
  });
  source.scripts.forEach(function (f) {
    looked(); var text = read(path.join(ROOT, f)), copied = /\b(?:innerWidth|clientWidth)\s*[<>]=?\s*(?:700|701|900|901)\b/.exec(text);
    if (copied) bad(f, lineOf(text, copied.index), "It compares a width with a layout breakpoint by number (" + copied[0] + "). Use phone.matches or stacked().");
  });
  /* Each page loads the scripts and styles it uses, in order, and no others: a page that quietly loaded the home page's scripts would be slow and still work */
  fs.readdirSync(ROOT).filter(function (f) { return /\.html$/.test(f); }).forEach(function (f) {
    looked();
    var got = (read(path.join(ROOT, f)).match(/<script src="\/?assets\/js\/[^"?]+/g) || []).map(function (x) { return x.replace(/.*\//, ""); }).join(", ");
    var want = f === "index.html" ? "content.js, answers.js, site.js, home.js" : f === "404.html" || f === "offline.html" ? "content.js, answers.js, site.js, inner.js" : /<body[^>]* data-page="case"/.test(read(path.join(ROOT, f))) ? "content.js, site.js" : "content.js, site.js, inner.js";
    if (got !== want) bad(f, 0, "It loads " + (got || "no scripts") + ". It should load " + want + ".");
    var sheets = (read(path.join(ROOT, f)).match(/<link rel="stylesheet" href="\/?assets\/css\/[^"?]+/g) || []).map(function (x) { return x.replace(/.*\//, ""); }).join(", "), right = f === "index.html" ? "site.css, home.css, print.css" : "site.css, print.css";
    if (sheets !== right) bad(f, 0, "It loads the styles " + (sheets || "(none)") + ". It should load " + right + ".");
  });
  /* home.js and inner.js take from PAGE_KIT only what site.js puts there, and site.js puts nothing there that both leave */
  looked(); var given = ((/window\.PAGE_KIT = \{([\s\S]*?)\n  \};/.exec(script) || [])[1] || "").match(/[\w$]+(?=:)/g) || [], taken = {};
  [home, inner].forEach(function (text, i) { (text.match(/\bK\.[\w$]+/g) || []).forEach(function (x) { taken[x.slice(2)] = 1; if (given.indexOf(x.slice(2)) < 0) bad(source.scripts[i + 1], 0, "It uses " + x + ", which site.js does not put in PAGE_KIT."); }); });
  given.forEach(function (n) { if (!taken[n]) bad(source.scripts[0], 0, "It puts " + n + " in PAGE_KIT, and neither home.js nor inner.js takes it."); });
  /* Every command the terminal answers to is in the README's "Every terminal command". A command with several
     spellings on one line of code needs only one of them there. "yes" and "no" answer a question the terminal asked. */
  var commands = home.slice(home.indexOf("var run = function"), home.indexOf("/* Snow: December 22")), listed = (/### Every terminal command([\s\S]*?)\n## /.exec(read(path.join(ROOT, "README.md"))) || [])[1] || "";
  if (commands.length < 18000 || !listed) bad(source.scripts[1], 0, "Couldn't find the terminal's commands, or the README's list of them, to compare.");
  commands.split("\n").forEach(function (line) {
    var names = (line.match(/\bv === "[^"]+"/g) || []).map(function (x) { return x.slice(7, -1); }).filter(function (x) { return !/^(yes|y|no|n)$/.test(x); });
    if (!names.length) return; looked();
    if (!names.some(function (x) { return listed.toLowerCase().indexOf("`" + x + "`") > -1; })) bad(source.scripts[1], lineOf(home, home.indexOf(line)), "The README's \"Every terminal command\" does not list `" + names[0] + "`.");
  });
  source.load().replies.forEach(function (r) { looked(); if (!r.type.some(function (x) { return listed.toLowerCase().indexOf("`" + x + "`") > -1; })) bad("assets/js/answers.js", 0, "The README's \"Every terminal command\" does not list `" + r.type[0] + "`."); });
})();

/* Every page loads two font files that hold the characters English uses. One accented letter in a page makes a visitor fetch a
   third, so a new one is added to EVERYDAY in tests/fonts.py instead, and the files are made again. */
start("Fonts");
(function () {
  var sheet = "assets/css/site.css", css = read(path.join(ROOT, sheet)), rangeOf = function (file) {
    var at = css.split("\n").filter(function (l) { return l.indexOf("fonts/" + file + "\"") > -1; })[0] || "";
    return (at.match(/U\+[0-9A-F]+(?:-[0-9A-F]+)?/g) || []).map(function (r) { var p = r.slice(2).split("-"); return [parseInt(p[0], 16), parseInt(p[1] || p[0], 16)]; });
  };
  var within = function (c, list) { return list.some(function (r) { return c >= r[0] && c <= r[1]; }); };
  var plain = rangeOf("newsreader.woff2"), rest = rangeOf("newsreader-accents.woff2").concat(rangeOf("newsreader-latin-ext.woff2"));
  if (!plain.length || !rest.length) return bad(sheet, 0, "Couldn't read the ranges of the font files at its top.");
  pages.concat(source.files.concat(source.scripts).map(function (f) { return path.join(ROOT, f); })).forEach(function (f) {
    var text = read(f).replace(/&#(x?)([0-9a-f]+);|\\u([0-9a-f]{4})/gi, function (m, x, n, u) { return String.fromCodePoint(u ? parseInt(u, 16) : parseInt(n, x ? 16 : 10)); });
    looked();
    Array.from(text).forEach(function (ch) { var c = ch.codePointAt(0); if (c > 126 && c !== 0xFEFF && within(c, rest) && !within(c, plain)) bad(rel(f), 0, "\"" + ch + "\" is not in the two font files every page loads. Add it to EVERYDAY in tests/fonts.py and make them again, or use another character."); });
  });
})();

/* ---------- Search results ---------- */
/* A search result shows about 60 characters of a page's title and 160 of its description, and cuts the rest. Each page a search
   engine may list has its own, and a shared link shows the same description. */
start("Search results");
(function () {
  var seen = {};
  pages.forEach(function (f) {
    var text = read(f), name = rel(f); if (/name="robots" content="noindex"/.test(text) || name === "404.html") return; looked();
    var said = (/<meta name="description" content="([^"]*)"/.exec(text) || [])[1] || "", shared = (/<meta property="og:description" content="([^"]*)"/.exec(text) || [])[1] || "", title = (/<title>([^<]*)<\/title>/.exec(text) || [])[1] || "";
    if (said.length < 70 || said.length > 160) bad(name, 0, "Its description is " + said.length + " characters. Search results show about 160, so keep it between 70 and 160.");
    if (shared !== said) bad(name, 0, "The description a shared link shows (og:description) is not the page's own.");
    if (title.length > 70) bad(name, 0, "Its title is " + title.length + " characters. Search results cut it after about 60, so put what matters first and keep it under 70.");
    [said, title].forEach(function (x) { if (seen[x]) bad(name, 0, "It has the same title or description as " + seen[x] + "."); seen[x] = name; });
  });
})();

/* ---------- robots.txt ---------- */
/* GitHub Pages serves every file in the repository, and search results for Kwame's name should be Kwame's pages. Everything at
   the top level is either something a page needs or is kept from crawlers, so a new folder has to be put on one side. */
start("robots.txt");
(function () {
  var text = read(path.join(ROOT, "robots.txt")), SERVED = ["assets", ".well-known"], agents = text.match(/^User-agent:.*$/gmi) || [];
  /* The rule with the longest path wins, and Allow wins a tie (RFC 9309) */
  var rules = (text.match(/^(?:Allow|Disallow): *\S+/gmi) || []).map(function (x) {
    var at = x.slice(x.indexOf(":") + 1).trim();
    return { allow: /^a/i.test(x), at: at, re: new RegExp("^" + at.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")) };
  });
  var open = function (url) { var best = { allow: true, at: "" }; rules.forEach(function (r) { if (r.re.test(url) && (r.at.length > best.at.length || r.at.length === best.at.length && r.allow)) best = r; }); return best.allow; };
  if (agents.length !== 1 || !/:\s*\*\s*$/.test(agents[0])) bad("robots.txt", 0, "It should have one group of rules, for every crawler: User-agent: *");
  files.forEach(function (f) {
    looked();
    var name = rel(f), top = name.split("/"), page = top.length > 1 ? SERVED.indexOf(top[0]) >= 0 : !/\.md$/.test(name), at = name === "index.html" ? "/" : "/" + name;
    if (top.length === 1 && /^\./.test(name)) return; /* .gitignore and the like, which nobody searches for */
    if (page && !open(at)) bad("robots.txt", 0, "It keeps search engines out of " + name + ", which visitors use.");
    if (!page && open(at)) bad("robots.txt", 0, "It lets search engines into " + name + ". Add a Disallow line, or add its folder to SERVED in tests/check.js if the pages use it.");
  });
})();

/* ---------- Documents ---------- */
/* A file named in the README, CLAUDE.md, a skill, a workflow, or a comment is there, and a list said to be "in content.js" or
   "in answers.js" is in that one. Handoffs and IDEAS.md record what was true on their day, so they are left out. Names that
   stand for any file (name, piece, project-name) and the start of a longer name are not files. */
start("Documents");
var listsIn = function (f) { return (read(path.join(ROOT, "assets/js/" + f)).match(/^  \w+(?=:)/gm) || []).map(function (x) { return x.trim(); }); };
var homeOf = {}; ["content.js", "answers.js"].forEach(function (f) { listsIn(f).forEach(function (k) { homeOf[k] = f; }); });
files.filter(function (f) { return /\.(md|js|ts|css|html|yml|json|sh)$/.test(f) && !/^docs\/|^IDEAS\.md$|^tests\/browser\/shots/.test(rel(f)); }).forEach(function (f) {
  var text = read(f), hit, named = /(?<![\w./@-])((?:assets|tests|docs|\.claude|\.github|\.githooks)\/[\w./-]+\.\w{2,5})(?![\w-])/g;
  looked();
  while ((hit = named.exec(text))) if (!/\/(name|piece|project-name|not-a-page)\.\w+$/.test(hit[1]) && !fs.existsSync(path.join(ROOT, hit[1]))) bad(rel(f), lineOf(text, hit.index), "It names " + hit[1] + ", and there is no such file.");
  var place = /\b(\w+)`? in `?(?:assets\/js\/)?(content|answers)\.js/g;
  while ((hit = place.exec(text))) if (homeOf[hit[1]] && homeOf[hit[1]] !== hit[2] + ".js") bad(rel(f), lineOf(text, hit.index), "It says " + hit[1] + " is in " + hit[2] + ".js. It is in " + homeOf[hit[1]] + ".");
});

/* ---------- Skills ---------- */
/* The instructions Claude Code sessions load from .claude/skills. Each skill is a folder with a SKILL.md
   that opens with its name and a description, and the router (workflows) and the folder's README must
   name every one, or a session never learns the skill exists. CLAUDE.md loads every session, so it
   has a length limit. */
var skillsDir = path.join(ROOT, ".claude", "skills");
if (fs.existsSync(skillsDir)) {
  start("Skills");
  var skillNames = fs.readdirSync(skillsDir, { withFileTypes: true }).filter(function (e) { return e.isDirectory() && e.name.charAt(0) !== "_"; }).map(function (e) { return e.name; });
  var routerFile = path.join(skillsDir, "workflows", "SKILL.md"), skillsReadme = path.join(skillsDir, "README.md");
  var routerText = fs.existsSync(routerFile) ? read(routerFile) : "", skillsReadmeText = fs.existsSync(skillsReadme) ? read(skillsReadme) : "";
  if (!routerText) bad(".claude/skills/workflows/SKILL.md", 0, "The router is missing. It says which skills each kind of work runs.");
  if (!skillsReadmeText) bad(".claude/skills/README.md", 0, "This file is missing. It lists the skills and credits their sources.");
  skillNames.forEach(function (name) {
    looked();
    var where = ".claude/skills/" + name + "/SKILL.md", file = path.join(skillsDir, name, "SKILL.md");
    if (!fs.existsSync(file)) { bad(where, 0, "Every skill folder needs a SKILL.md."); return; }
    var head = /^---\n([\s\S]*?)\n---\n/.exec(read(file));
    if (!head) { bad(where, 1, "It should open with a --- block holding name: and description:."); return; }
    var named = /^name: (.+)$/m.exec(head[1]), described = /^description: (.+)$/m.exec(head[1]);
    if (!named || named[1].trim() !== name) bad(where, 2, "Its name: line should be exactly \"" + name + "\", the folder's name.");
    if (!described || described[1].trim().length < 40) bad(where, 3, "Its description: line should say what the skill is for and when to use it.");
    else if (described[1].length > 400) bad(where, 3, "Its description is " + described[1].length + " characters. Every session loads it, so keep it under 400.");
    if (name !== "workflows" && routerText.indexOf("`" + name + "`") === -1) bad(".claude/skills/workflows/SKILL.md", 0, "The router never names `" + name + "`. Add it to a row, or remove the skill.");
    if (skillsReadmeText.indexOf("`" + name + "`") === -1) bad(".claude/skills/README.md", 0, "The list of skills leaves out `" + name + "`.");
  });
  var named2 = /`([a-z][a-z-]+)`/g, hit2, tableOnly = routerText.split("## Notes")[0];
  while ((hit2 = named2.exec(tableOnly))) if (/^\|/.test(tableOnly.slice(tableOnly.lastIndexOf("\n", hit2.index) + 1)) && skillNames.indexOf(hit2[1]) === -1) bad(".claude/skills/workflows/SKILL.md", lineOf(routerText, hit2.index), "The router names `" + hit2[1] + "`, and there is no skill folder by that name.");
  var claudeFile = path.join(ROOT, "CLAUDE.md");
  if (!fs.existsSync(claudeFile)) bad("CLAUDE.md", 0, "This file is missing. It holds the rules every session loads.");
  else { looked(); var claudeLines = read(claudeFile).split("\n").length; if (claudeLines > 90) bad("CLAUDE.md", 0, "It is " + claudeLines + " lines. Every session loads all of it, so keep it under 90 and move detail into a skill."); }
}

/* ---------- Report ---------- */
Object.keys(counts).forEach(function (name) {
  var mine = problems.filter(function (p) { return p.section === name; });
  console.log((mine.length ? "FAIL  " : "ok    ") + name + (mine.length ? ": " + mine.length + " problem" + (mine.length === 1 ? "" : "s") : " (" + counts[name] + " checked)"));
  mine.forEach(function (p) { console.log("      " + p.where + "  " + p.msg); });
});
console.log(problems.length ? "\n" + problems.length + " problem" + (problems.length === 1 ? "" : "s") + " to fix." : "\nEverything passes.");
process.exit(problems.length ? 1 : 0);
