/* The site's words and data, read the way a browser reads them: content.js first, then answers.js, which adds to it.
   Every test and script that needs window.SITE gets it here. A mistake in either file is thrown as it is, with the file's
   name in the error's stack. */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var ROOT = path.join(__dirname, "..");

exports.files = ["assets/js/content.js", "assets/js/answers.js"];
/* The files that do things: every page's, then the home page's, then the other pages' */
exports.scripts = ["assets/js/site.js", "assets/js/home.js", "assets/js/inner.js"];
/* Styles: every page's, then the home page's, then what changes on paper */
exports.sheets = ["assets/css/site.css", "assets/css/home.css", "assets/css/print.css"];
exports.load = function () {
  var window = {}, box = vm.createContext({ window: window });
  exports.files.forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), box, { filename: f }); });
  return window.SITE;
};
