---
name: codebase-design
description: Vocabulary and rules for shaping this site's code. Use when splitting a script, deciding which file something belongs in (content.js, answers.js, site.js, home.js, or inner.js), adding a new page or window type, or moving code between files.
---

# Codebase design

Aim for deep modules: a lot of behavior behind a small interface.

## Terms

- **Module**: anything with an interface and an implementation. Here that is a function inside a script, a section of `content.js`, or a file.
- **Interface**: everything a caller must know: the arguments, what must already be in the page, which stored values it reads, what it leaves behind.
- **Depth**: how much a caller gets for what it must learn. `restore(title)` is deep: one name opens a window on a computer or a sheet on a phone.
- **Seam**: a place where behavior can change without editing callers. The layout tests (`phone.matches`, `stacked()`) and `window.SITE` are this site's seams.

## Rules

- **Words and data live in `content.js` (what only the terminal says, in `answers.js`); behavior lives in `site.js`, `home.js`, and `inner.js`.** If Kwame might want to reword it, reorder it, or add another, it is content. `tests/check.js` validates the content's shape, so a new section gets a check there.
- **Deletion test.** Imagine deleting the function. If the complexity vanishes, it was a pass-through. If it reappears at every caller, it earns its place.
- **The interface is what the checks touch.** A check drives the site the way a visitor does: it clicks, types, and reads the page. A check that reaches into a private variable breaks on every cleanup. If something cannot be checked from outside, its interface is missing a piece.
- **Design it twice.** Before a new module or a split, sketch two shapes that differ in kind (one file or two, data in `content.js` or built in the script), list what each asks of its callers, and pick. The first idea is rarely the deepest.
- **One caller is not a seam.** Do not build a general layer until a second real use is being written.
- **Ask the layout once.** Code that behaves differently on a phone asks `phone.matches` or `stacked()` at the point of difference, and does not copy the breakpoint number.
- **Stored values have one reader and one writer.** Each `localStorage` and `sessionStorage` key is listed in the README; a new one is added there in the same commit.
- **The pages work without the script.** A visitor with JavaScript off, and a search engine, still get the words. New content is in the HTML or rendered into it in a way a crawler reads.
- **A page loads only what it uses.** What one page needs and no other does goes in a file only that page loads; the home page's are `home.js` and `home.css`, and the other pages share `inner.js`. `tests/check.js` holds each page to its list of scripts and styles. Keep it to one file a page where possible: the site has no bundler and each file is a request.
- **`PAGE_KIT` is the whole interface between `site.js` and the file that runs after it, `home.js` or `inner.js`.** `site.js` hands over functions and values that never change; one that changes is handed over as a function (`onBadge`). A piece only one of them uses moves there and off the list. The same checks fail on a name used and not listed, or listed and not used.
- **Before moving code between files, list the names that cross the line** (a scope analysis with ESLint's parser, not a search) and which of them are written to on the far side. A name that is only read can be handed over; a name written from both sides has to be settled first.
- **Find the hot spots before a cleanup.** `git log --format= --name-only | sort | uniq -c | sort -rn | head` shows which files change most, and `git log -L` shows which functions inside them. The code that changes often and is hard to read is where a cleanup pays (`code-simplification`). Code nobody touches can stay ugly.
- **A stored value that is renamed keeps its old reader** for a while: read the old key, write the new one, and note in the README when the old one can go.
- **No build step.** Anything that needs compiling, a package at run time, or a framework is the wrong shape for this site.

Adapted from Matt Pocock's `codebase-design` skill (MIT). See `../README.md`.
