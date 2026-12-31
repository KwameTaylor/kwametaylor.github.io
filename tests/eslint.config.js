/* What the JavaScript linter looks for. The site has no build step and no installed packages, so the linter
   is fetched when it is wanted:

     npm install --no-save eslint@9 @eslint/js@9 globals
     npx eslint -c tests/eslint.config.js assets/js tests sw.js

   GitHub runs the same two lines on every push, as the "lint" job of "Check the site". It only reports.
   site.js is one function in an older style of JavaScript (var, no modules), so the rules here are the ones
   that find mistakes in that style: a name declared twice, a name used but never declared, a value never read. */
const globals = require("globals");
const js = require("@eslint/js");

const rules = Object.assign({}, js.configs.recommended.rules, {
  "no-empty": ["error", { allowEmptyCatch: true }],       /* try { storage } catch (e) {} is how the site survives a browser that refuses storage */
  "no-regex-spaces": "off",
  "no-unused-vars": ["warn", { args: "none", caughtErrors: "none", varsIgnorePattern: "^SITE$" }]
});

module.exports = [
  { files: ["assets/js/*.js", "sw.js"], languageOptions: { ecmaVersion: 2018, sourceType: "script", globals: Object.assign({}, globals.browser, globals.serviceworker) }, rules: rules },
  /* The tests run in Node and hand functions to the browser. SITE, text, and match come from the site's own scripts, read in with eval. */
  { files: ["tests/**/*.js"], languageOptions: { ecmaVersion: 2022, sourceType: "commonjs", globals: Object.assign({}, globals.node, globals.browser, { SITE: "readonly", text: "readonly", match: "readonly" }) }, rules: rules }
];
