#!/usr/bin/env node
/* Compares two folders of pictures of the site and says which pages look different.

     node tests/browser/run.js --pictures /tmp/now
     SITE_ROOT=/path/to/a/checkout/of/main node tests/browser/run.js --pictures /tmp/main
     node tests/compare.js /tmp/main /tmp/now /tmp/changed

   The third folder gets one picture for each page that changed: before, after, and the changed area marked.
   On GitHub this is the "pictures" job of "Check the site": it compares every push with the last one checked to the end
   (or with main, for a branch's first push) and writes the list on the run's summary page. It only reports. A changed picture is not a mistake; it is a thing to look at.

   It uses the browser the other checks use to read the pictures, so it needs nothing more installed.
   A picture counts as changed when more than 40 of its pixels differ by more than a little: fonts can settle
   one pixel differently between two runs of the very same page. */
var fs = require("fs"), path = require("path"), pw;
try { pw = require("playwright"); } catch (e) { console.error("Playwright is not installed. See the top of tests/browser/run.js."); process.exit(2); }
var A = process.argv[2], B = process.argv[3], OUT = process.argv[4];
if (!A || !B) { console.error("Give two folders of pictures: node tests/compare.js <before> <after> [<folder for changed pictures>]"); process.exit(2); }
var FEW = 40;
var list = function (d) { return fs.existsSync(d) ? fs.readdirSync(d).filter(function (f) { return /\.png$/.test(f); }).sort() : []; };
var data = function (f) { return "data:image/png;base64," + fs.readFileSync(f).toString("base64"); };

(async function () {
  var before = list(A), after = list(B), rows = [];
  var browser = await pw.chromium.launch(), page = await browser.newPage();
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  for (var i = 0; i < after.length; i++) {
    var name = after[i];
    if (before.indexOf(name) === -1) { rows.push([name, "new", ""]); continue; }
    var r = await page.evaluate(async function (o) {
      var load = function (src) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = src; }); };
      var a = await load(o.a), b = await load(o.b);
      if (a.width !== b.width || a.height !== b.height) return { size: a.width + " by " + a.height + " became " + b.width + " by " + b.height };
      var px = function (im) { var c = document.createElement("canvas"); c.width = im.width; c.height = im.height; var x = c.getContext("2d"); x.drawImage(im, 0, 0); return x.getImageData(0, 0, im.width, im.height).data; };
      var pa = px(a), pb = px(b), n = 0, l = a.width, t = a.height, rt = 0, bt = 0;
      for (var k = 0; k < pa.length; k += 4) {
        if (Math.abs(pa[k] - pb[k]) + Math.abs(pa[k + 1] - pb[k + 1]) + Math.abs(pa[k + 2] - pb[k + 2]) > 60) {
          n++; var x0 = (k / 4) % a.width, y0 = Math.floor(k / 4 / a.width);
          if (x0 < l) l = x0; if (x0 > rt) rt = x0; if (y0 < t) t = y0; if (y0 > bt) bt = y0;
        }
      }
      if (n <= o.few) return { n: n };
      /* before, after, and after again with the changed area outlined */
      var c = document.createElement("canvas"), gap = 12; c.width = a.width * 2 + gap; c.height = a.height; var g = c.getContext("2d");
      g.fillStyle = "#888"; g.fillRect(0, 0, c.width, c.height); g.drawImage(a, 0, 0); g.drawImage(b, a.width + gap, 0);
      g.strokeStyle = "#e0245e"; g.lineWidth = 3; g.strokeRect(a.width + gap + l - 4, t - 4, rt - l + 8, bt - t + 8); g.strokeRect(l - 4, t - 4, rt - l + 8, bt - t + 8);
      return { n: n, box: [l, t, rt, bt], png: c.toDataURL("image/png") };
    }, { a: data(path.join(A, name)), b: data(path.join(B, name)), few: FEW });
    if (r.size) rows.push([name, "size", r.size]);
    else if (r.n > FEW) {
      rows.push([name, "changed", r.n + " pixels, from " + r.box[0] + "," + r.box[1] + " to " + r.box[2] + "," + r.box[3]]);
      if (OUT) fs.writeFileSync(path.join(OUT, name), Buffer.from(r.png.split(",")[1], "base64"));
    }
  }
  before.forEach(function (name) { if (after.indexOf(name) === -1) rows.push([name, "gone", ""]); });
  await browser.close();
  var same = after.length - rows.filter(function (r) { return r[1] !== "gone"; }).length;
  var words = !before.length ? "There are no pictures to compare with in " + A + "." :
    rows.length ? rows.length + " of " + after.length + " pictures differ. A difference is a thing to look at, not a failure." : "All " + after.length + " pictures look the same.";
  console.log(words); rows.forEach(function (r) { console.log("  " + (r[1] + "      ").slice(0, 8) + r[0] + (r[2] ? "  (" + r[2] + ")" : "")); });
  if (process.env.GITHUB_STEP_SUMMARY) {
    var md = "## Pictures compared with " + (process.env.COMPARED_WITH || "the earlier copy") + "\n\n" + words + "\n\n" + (rows.length ? "| Picture | What | Where |\n|---|---|---|\n" + rows.map(function (r) { return "| " + r[0] + " | " + r[1] + " | " + r[2] + " |"; }).join("\n") + "\n\nThe changed pictures, before and after side by side, are in \"pictures-that-changed\" at the bottom of this page.\n" : "") + "\n" + same + " pictures are the same.\n";
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  }
})().catch(function (e) { console.error("The comparison stopped: " + e.message); process.exit(1); });
