---
name: incremental
description: Build in thin, checked slices, one change per commit. Use when implementing any change that touches more than one file, or when carrying out a plan.
---

# Incremental

For each slice: build the smallest complete piece, run the checks, look at it in a browser, commit, push, then start the next. The branch is never left broken between slices.

## Rules

- **A failing check first.** New behavior and every bug fix start with a check in `tests/browser/checks/`, `tests/check.js`, or `tests/terminal/questions.txt` that fails without the change. See it fail, then make it pass.
- **Vertical slices.** One thing a visitor can see or do, finished across `content.js`, the script, the stylesheet, the page, and its check, beats finishing a whole layer first.
- **Least certain part first** when a slice leans on something unproven: a browser feature, a layout at an odd size, an image format.
- **Simplest thing that works.** The site has no build step and no framework. Three similar lines beat a new abstraction.
- **Scope.** Touch only what the slice needs. Write unrelated problems down for the report or the handoff instead of fixing them in the same commit.
- **One change per commit.** A refactor and a feature are two commits. The same commit carries the change, its check, the README or `IDEAS.md` lines it makes untrue, and the refreshed version stamp (`node tests/check.js --stamp`).
- **Record the calls in the commit.** A judgment call made in a slice (which four projects, what a window does on a short screen) gets one line in the commit message, so the review list can be built from `git log` and nothing is lost when a session ends.
- **When a slice goes wrong, go back.** If a slice breaks checks it should not touch, or the fix is growing past the slice, `git stash` or revert to the last green commit and take a smaller step. Do not stack fixes on a broken tree.
- **A check earns its place.** It fails when the feature is removed, it says in plain words what a visitor would have seen, and it waits for a state, not a length of time, where it can (`../_shared/coding-standards.md`).
- **Every layout, both themes.** A slice a visitor sees is looked at on a computer, a phone, and a tablet, light and dark, before it is committed (`visual-check`).
- **Run one check while iterating** (`node tests/browser/run.js <name>`), and the full set (`--jobs 8`, about a minute) before pushing any slice that changes a page's markup, `site.js`, `home.js`, `inner.js`, a stylesheet, a file the terminal prints (`humans.txt`), or the order or names of things in `content.js`. GitHub runs the full set on every push, and a check for another part of the site can depend on what the slice moved, so a slice pushed on one passing check can still turn the branch red.

Adapted from Addy Osmani's `incremental-implementation` and `test-driven-development` skills (MIT). See `../README.md`.
