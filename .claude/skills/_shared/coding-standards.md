# Coding standards

Read when writing code for this site and when reviewing it (`site-review`, `code-simplification`). Each line is a rule a reviewer can point at.

- Search for an existing function before writing one. `site.js` has `$`, `$$`, `slug`, `esc`, `restore`, `award`, `phone.matches`, and `stacked()`; extend one with an argument before copying it.
- `site.js` stays one function in ES5 style: `var`, function expressions, no modules, no arrow functions, no template strings. It has to run in whatever browser a visitor brings.
- A name is declared once in `site.js`. Two page blocks that each want `status` get two names. The linter reports a second declaration.
- Words and data go in `content.js`. Behavior goes in `site.js`. Looks go in `site.css`, through the color variables, never a color written into the script.
- Every `localStorage` and `sessionStorage` use sits in a `try` with a `catch`, since a browser may refuse storage. The page works without it.
- Ask the layout in one place. No breakpoint number is copied (`limits`).
- Markup the script builds and markup written into a page come from the same words: a static part in `tests/static.js` and the matching code in `site.js` produce the same HTML, and a check compares them.
- A new thing a visitor can do has a check that fails without it. A check waits for a state (`waitForFunction`, a selector) where it can, and for a fixed time only where an animation's length is the thing being waited on.
- A check that reads a command's output checks that the command succeeded first. A crash prints no failures.
- Comments say why. History goes in the commit message. A comment may credit a decision to Kwame with its date.
- A check or a guard fails loudly and says what to do next, in plain words.
- No code edits other code by pattern, except `tests/check.js --stamp` and `tests/static.js`, which say so.
