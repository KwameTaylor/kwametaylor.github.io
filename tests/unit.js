#!/usr/bin/env node
/* Tests for the small functions at the top of assets/js/site.js (slug, esc, num, edits, openLinks), for the page parts in home.js and inner.js, for the content
   security policy builder in tests/static.js, and for what the weekly link check does with its issue. Each is given a value and its answer is compared with the one
   written here. No browser and nothing to install.

     node tests/unit.js

   node tests/check.js runs these too, as its "Small functions" section, so there is nothing extra to remember.
   The functions are read out of site.js as written (the block between "===== Small functions" and
   "===== End of the small functions"), so a test here is a test of what visitors get. */
var fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");

var run = function () {
  var src = fs.readFileSync(path.join(ROOT, "assets/js/site.js"), "utf8");
  var block = src.match(/\/\* ===== Small functions[\s\S]*?\/\* ===== End of the small functions ===== \*\//);
  if (!block) return { problems: ["The block of small functions is missing from assets/js/site.js (it starts \"===== Small functions\")."], count: 0 };
  var slug, esc, num, edits, openLinks, projectPage, studiesOf, PAGES;
  try { eval(block[0] + "\nslug = slug; esc = esc; num = num; edits = edits; openLinks = openLinks; projectPage = projectPage; studiesOf = studiesOf; PAGES = PAGES;"); }
  catch (e) { return { problems: ["The small functions in assets/js/site.js do not run: " + e.message], count: 1 }; }
  var problems = [], count = 0;
  var same = function (name, got, want) { count++; if (got !== want) problems.push(name + " gave " + JSON.stringify(got) + ", not " + JSON.stringify(want)); };

  /* slug: a name as it appears in an address. Links between pages depend on both ends agreeing. */
  same('slug("AI prompt library")', slug("AI prompt library"), "ai-prompt-library");
  same("projectPage, with a case study", projectPage({ name: "One million households", study: true }), "one-million-households.html");
  same("studiesOf", studiesOf([{ name: "One million households", study: true }, { name: "Queue Tip" }]).join(), "one-million-households");
  same("projectPage, without one", projectPage({ name: "Queue Tip" }), "projects.html#queue-tip");
  same('slug("USAID Morocco compliance recovery")', slug("USAID Morocco compliance recovery"), "usaid-morocco-compliance-recovery");
  same("slug drops marks at the ends", slug("  Process mapping & SOPs!  "), "process-mapping-sops");
  same("slug joins a run of marks with one hyphen", slug("Data -- consolidation"), "data-consolidation");
  same("slug keeps digits", slug("Fig. 2: Bitcoin price"), "fig-2-bitcoin-price");
  same("slug of nothing", slug(""), "");
  same("slug leaves no accented letters in an address", slug("Café"), "caf");

  /* esc: every value written into the page as markup goes through it, so nothing in a value can become a tag */
  same("esc turns a tag into text", esc('<img src=x onerror="alert(1)">'), "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  same("esc keeps a double quote inside an attribute", esc('a" onmouseover="x'), "a&quot; onmouseover=&quot;x");
  same("esc escapes an ampersand once", esc("R&D &amp; more"), "R&amp;D &amp;amp; more");
  same("esc of nothing", esc(null), "");
  same("esc of no value", esc(undefined), "");
  same("esc of a number", esc(42), "42");
  same("esc leaves plain words alone", esc("Kwame V. Taylor, PMP"), "Kwame V. Taylor, PMP");
  /* esc does not escape a single quote, so the script must never put a value inside a single-quoted attribute */
  var single = [], at, re = /=(?:'"|\\'') *\+ *esc\(/g;
  require("./site-data.js").scripts.forEach(function (f) { var code = fs.readFileSync(path.join(ROOT, f), "utf8"); while ((at = re.exec(code))) single.push(f.replace(/.*\//, "") + " line " + code.slice(0, at.index).split("\n").length); });
  count++; if (single.length) problems.push("An escaped value is put inside a single-quoted attribute: " + single.join(", ") + ". esc does not escape single quotes; use double quotes for the attribute.");

  /* num: the count beside a row */
  same("num(0)", num(0), "01"); same("num(8)", num(8), "09"); same("num(9)", num(9), "10"); same("num(11)", num(11), "12");

  /* edits: how many slips apart two words are. The terminal forgives one. */
  same("edits of the same word", edits("projects", "projects"), 0);
  same("edits: a wrong letter", edits("projects", "projacts"), 1);
  same("edits: a missing letter", edits("projects", "projcts"), 1);
  same("edits: an extra letter", edits("projects", "proojects"), 1);
  same("edits: two letters swapped", edits("projects", "porjects"), 1);
  same("edits: two slips", edits("projects", "prajacts"), 2);
  same("edits: lengths too far apart are not compared", edits("help", "helpers"), 9);
  same("edits works the same both ways", edits("design", "desgin"), edits("desgin", "design"));
  same("edits of two empty words", edits("", ""), 0);

  /* openLinks: a terminal answer with each "open <page>" made a link, and everything else made safe */
  same("openLinks makes a link", openLinks("Type open services to see them.", ""), 'Type <a href="services.html">open services</a> to see them.');
  same("openLinks from the Not found page starts at the root", openLinks("Try open contact.", "/"), 'Try <a href="/contact.html">open contact</a>.');
  same("openLinks leaves a page that does not exist alone", openLinks("open sesame", ""), "open sesame");
  same("openLinks needs the whole word", openLinks("reopen aboutface", ""), "reopen aboutface");
  same("openLinks escapes the rest of the answer", openLinks('<b>open about</b> & "more"', ""), '&lt;b&gt;<a href="about.html">open about</a>&lt;/b&gt; &amp; &quot;more&quot;');
  same("openLinks knows every inner page", PAGES.map(function (p) { return openLinks("open " + p, "").indexOf('href="' + p + '.html"') > -1; }).join(), "true,true,true,true,true");
  count++; PAGES.forEach(function (p) { if (!fs.existsSync(path.join(ROOT, p + ".html"))) problems.push("PAGES in site.js names " + p + ", and there is no " + p + ".html."); });

  /* Page parts (home.js and inner.js): the lists and figures as HTML, each made from the content it is given */
  var statics = require("./static.js"), part = statics.parts;
  var has = function (name, html, wants) { count++; var gone = [].concat(wants).filter(function (w) { return html.indexOf(w) < 0; }); if (gone.length) problems.push(name + " should contain " + gone.join(" and ") + ", and is " + html); };
  var ones = [{ name: "A" }, { name: "B" }, { name: "C" }, { name: "D" }, { name: "E" }], called = function (l) { return Array.from(l, function (x) { return x.name; }).join(""); };
  same("picked takes the names chosen, in their order", called(part.picked(ones, ["D", "B"])), "DB");
  same("picked skips a name that is not there", called(part.picked(ones, ["D", "Zzz"])), "D");
  same("picked falls back to the first four", called(part.picked(ones, [])) + called(part.picked(ones, ["Zzz"])), "ABCDABCD");
  same("picked of nothing", part.picked(undefined, undefined).length, 0);
  same("words leaves out a placeholder sentence", part.words({ text: "It works. A short description will go here. It is done." }), "It works. It is done.");
  same("facts leaves out what a project does not have", part.facts({ status: "Live", stack: "Python" }), "Live \u00b7 Python");
  same("linkName knows a site", part.linkName("https://github.com/a/b") + ", " + part.linkName("https://x.streamlit.app/"), "View on GitHub, View on Streamlit");
  same("linkName names a site it does not know", part.linkName("https://www.example.org/a"), "View on example.org");
  same("linkName of something that is not an address", part.linkName("nope"), "Visit");
  var P = [{ name: "Has <both>", study: true, link: "https://github.com/a/b" }, { name: "Linked", link: "https://example.org/" }, { name: "Neither", status: "In progress" }];
  has("projectGo with a case study and a link", part.projectGo(P, 0), ['<a class="cta" href="has-both.html">Read the case study', '<a class="link" href="https://github.com/a/b"', "1 of 3", "Next: Linked"]);
  has("projectGo with a link alone", part.projectGo(P, 1), ['<a class="cta" href="https://example.org/"', "View on example.org", "2 of 3"]);
  has("projectGo with neither", part.projectGo(P, 2), ["Ask about this project", "contact.html?about=Neither", "In progress. No link yet.", "Back to the first: Has &lt;both&gt;"]);
  has("projectList with groups", part.projectList([{ name: "A", group: "Work" }, { name: "B", group: "Work" }, { name: "C", group: "Personal" }]), ['<h2>Work</h2><button data-k="0" class="cur" aria-current="true">A</button><button data-k="1"', "<h2>Personal</h2><button data-k=\"2\""]);
  has("projectList with no groups", part.projectList([{ name: "A" }]), "<h2>Projects</h2>");
  has("figure: a change is drawn to scale", part.figure({ kind: "change", before: 20, after: 5, unit: "days" }), ["--w:100", "--w:25", "days"]);
  has("figure: steps", part.figure({ kind: "steps", items: ["One & two"] }), "<li>One &amp; two</li>");
  same("projectShot of a project with no picture or figure", part.projectShot({ name: "A" }), "");
  has("serviceRows names related work", part.serviceRows({ services: [{ name: "Data cleanup", line: "L", proof: "Has <both>" }], projects: P })[0], ['<li id="data-cleanup" class="cur">', "Related work: <a href=\"has-both.html\">Has &lt;both&gt;</a>", "contact.html?about=Data%20cleanup"]);
  count++; if (/class="proof"/.test(part.serviceRows({ services: [{ name: "X", line: "L", proof: "Gone" }], projects: P })[0])) problems.push("serviceRows should say nothing about related work that is not on the site.");
  same("designTypes keeps the order they come in", Array.from(part.designTypes([{ type: "B" }, { type: "A" }, { type: "B" }])).join(), "B,A");

  /* The content security policy: what it must say and must never say */
  var page = '<head>\n<meta charset="utf-8">\n<script>var a = 1;</script>\n</head>';
  var S = { formEndpoint: "https://forms.example/f/abc" };
  var policy = statics.policy(page, S);
  count++; if (!/script-src 'self' 'sha256-[A-Za-z0-9+/=]{44}'(;|$)/.test(policy)) problems.push("The policy should allow this site's scripts and the one script in the head by its fingerprint: " + policy);
  count++; if (/script-src[^;]*(unsafe-inline|unsafe-eval|\*|https?:)/.test(policy)) problems.push("The policy must not allow scripts from elsewhere, written into tags, or made from text: " + policy);
  count++; if (!/connect-src 'self' https:\/\/forms\.example(;|$)/.test(policy) || !/form-action 'self' https:\/\/forms\.example(;|$)/.test(policy)) problems.push("The policy should let the contact form send to the address in content.js and nowhere else: " + policy);
  count++; if (!/object-src 'none'/.test(policy) || !/base-uri 'self'/.test(policy) || !/default-src 'self'/.test(policy)) problems.push("The policy lost one of its three plain rules (default-src, base-uri, object-src): " + policy);
  same("the policy changes when the head script does", statics.policy(page.replace("a = 1", "a = 2"), S) === policy, false);
  var stamped = statics.withPolicy(page, S);
  same("the policy is written right after the charset line", stamped.indexOf('<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy"'), 7);
  same("writing the policy twice changes nothing", statics.withPolicy(stamped, S), stamped);

  /* links-issue.sh: when the weekly link check opens, adds to, and closes its issue. A stand-in for gh writes down what it was asked. */
  if (process.platform !== "win32") {
    var os = require("os"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "links-issue-")), at2 = function (f) { return path.join(dir, f); };
    fs.writeFileSync(at2("gh"), '#!/bin/sh\ncase "$2" in\nlist) printf "%s" "$OPEN" ;;\nview) printf "%s\\n" "- https://one.example/a  (content.js): 404" "Words." "- https://two.example/  (about.html): 410" ;;\n*) echo "$2 $3" >> "$DIR/asked" ;;\nesac\n', { mode: 493 });
    var asked = function (open, gone, checked) {
      ["asked", "gone.md", "checked.txt"].forEach(function (f) { fs.rmSync(at2(f), { force: true }); });
      if (gone) fs.writeFileSync(at2("gone.md"), gone);
      if (checked) fs.writeFileSync(at2("checked.txt"), checked);
      var r = require("child_process").spawnSync("sh", [path.join(__dirname, "links-issue.sh")], { encoding: "utf8", env: { PATH: dir + ":" + process.env.PATH, OPEN: open, DIR: dir, GONE: at2("gone.md"), CHECKED: at2("checked.txt") } });
      return r.status + " " + (fs.existsSync(at2("asked")) ? fs.readFileSync(at2("asked"), "utf8").trim() : "nothing");
    };
    same("links: one is gone, no issue open", asked("", "- https://one.example/a", "gone https://one.example/a\n"), "0 create --title");
    same("links: one is gone, issue open", asked("7", "- https://one.example/a", "gone https://one.example/a\n"), "0 comment 7");
    same("links: both are back", asked("7", "", "ok https://one.example/a\nok https://two.example/\n"), "0 close 7");
    same("links: one is back, the other left the site", asked("7", "", "ok https://one.example/a\n"), "0 close 7");
    same("links: one is back, the other would not say", asked("7", "", "ok https://one.example/a\nunsure https://two.example/\n"), "0 nothing");
    same("links: the run stopped before the end", asked("7", "", ""), "0 nothing");
    same("links: nothing gone, no issue open", asked("", "", "ok https://one.example/a\n"), "0 nothing");
    fs.rmSync(dir, { recursive: true, force: true });
  }

  return { problems: problems, count: count };
};

exports.run = run;
if (require.main === module) {
  var r = run();
  r.problems.forEach(function (p) { console.log("FAIL  " + p); });
  console.log(r.problems.length ? "\n" + r.problems.length + " of " + r.count + " tests failed." : r.count + " tests. Everything passes.");
  process.exit(r.problems.length ? 1 : 0);
}
