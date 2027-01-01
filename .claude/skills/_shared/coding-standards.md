# Coding standards

Read when writing code for this site and when reviewing it (`site-review`, `code-simplification`). Each line is a rule a reviewer can point at.

- Search for an existing function before writing one. `site.js` has `$`, `$$`, `slug`, `esc`, `award`, `phone.matches`, and `stacked()`, and hands them to `home.js` and `inner.js`. `home.js` adds `say` and `restore`; extend one with an argument before copying it.
- `site.js`, `home.js`, and `inner.js` are each one function in ES5 style: `var`, function expressions, no modules, no arrow functions, no template strings. It has to run in whatever browser a visitor brings.
- A name is declared once in a file. Two page blocks that each want `status` get two names. The linter reports a second declaration.
- Words and data go in `content.js`, or in `answers.js` when only the terminal says them. Behavior goes in `site.js` when more than one page uses it, in `home.js` when only the home page does, and in `inner.js` when only the others do. Looks go in `home.css` when only the home page shows them and in `site.css` otherwise, through the color variables, never a color written into the script.
- Every `localStorage` and `sessionStorage` use sits in a `try` with a `catch`, since a browser may refuse storage. The page works without it.
- Ask the layout in one place. No breakpoint number is copied (`limits`).
- The HTML of a list or figure is made by one function in the "Page parts" block of `home.js` or `inner.js` (or "Small functions" in `site.js`), using only what it is given. The script builds the page with it in the browser, and `tests/static.js` runs the same function to write the page. Never write the markup a second time.
- A new thing a visitor can do has a check that fails without it. A check waits for a state (`waitForFunction`, a selector) where it can, and otherwise uses `settle(page, ms)`. `waitForTimeout` is for real time only: a notice's five seconds, or a guard that reads the clock. Say which in a comment.
- A check that reads a command's output checks that the command succeeded first. A crash prints no failures.
- A function that takes content says which kind, `function projectList(/** @type {Project[]} */ P)`, so the type check (`npx -y -p typescript@5 tsc -p tests/types`) catches a misspelled field. A new field is added to its shape at the top of `content.js`.
- Comments say why. History goes in the commit message. A comment may credit a decision to Kwame with its date.
- A check or a guard fails loudly and says what to do next, in plain words.
- No code edits other code by pattern, except `tests/check.js --stamp` and `tests/static.js`, which say so.
