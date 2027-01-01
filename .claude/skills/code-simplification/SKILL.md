---
name: code-simplification
description: Make working code on this site easier to read without changing what it does. Use when site.js, home.js, inner.js, a stylesheet, or a test file has grown hard to follow, when a review or the linter flags a tangle, before splitting a file, and when Kwame asks for a cleanup.
---

# Code simplification

The goal is code a new reader understands faster. Fewer lines is not the goal.

## Before touching anything

1. Say what the code is responsible for, what calls it, and what it leaves behind (a class, a stored value, focus).
2. Find the checks that hold its behavior: `grep` its selector or function name in `tests/browser/checks/` and `tests/terminal/questions.txt`. If nothing holds it, write that check first and see it pass on the code as it is.
3. Ask why it was written this way. `git log -L` on the lines, or the comment above them, often names a browser bug or a layout it guards. A line that looks pointless and has a reason stays.

If any of these cannot be answered, read more before changing it.

## What to look for

- Nesting three levels deep: turn the conditions into early returns.
- A function that does several jobs: split it, and name each part for what a visitor sees.
- The same lines in two places: one function, once a second real use exists (`codebase-design`).
- A name that hides what the thing is (`w2`, `tmp`, `flag`), or one name declared twice in `site.js` (the linter reports these).
- A value written into `site.js` that Kwame might reword: it belongs in `content.js`.
- Dead code: a variable never read, a branch no layout reaches, a style rule no element matches. Confirm it is dead with a search before removing it.
- A comment that repeats the code: remove it. A comment that says why: keep it.

Leave these alone: code that is already clear, code about to be replaced, and anything where the shorter form needs a pause to read.

## How

- One simplification, then `node tests/check.js --stamp && node tests/terminal/run.js` and the one browser check that covers it. Commit. Then the next.
- The checks pass unchanged. A simplification that needs a test edited has changed behavior and is a different kind of work.
- A cleanup is its own commit, never mixed with a feature or a fix.
- For a change to styles or layout code, take `node tests/browser/run.js --shots` before and after and compare the pictures.
- Match the file: `site.js`, `home.js`, and `inner.js` are each one function in ES5 style with the helpers `$`, `$$`, `slug`, and `esc`. See `../_shared/coding-standards.md`.
- Run the full browser set before pushing.

## Stop when

The next change would only move code around, or the diff is harder to review than the code was to read. Not every attempt works; revert the ones that do not.

Adapted from Addy Osmani's `code-simplification` skill (MIT). See `../README.md`.
