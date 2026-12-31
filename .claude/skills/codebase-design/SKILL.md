---
name: codebase-design
description: Vocabulary and rules for shaping this site's code. Use when splitting site.js, deciding whether something belongs in content.js or site.js, adding a new page or window type, or moving code between files.
---

# Codebase design

Aim for deep modules: a lot of behavior behind a small interface.

## Terms

- **Module**: anything with an interface and an implementation. Here that is a function inside `site.js`, a section of `content.js`, or a file.
- **Interface**: everything a caller must know: the arguments, what must already be in the page, which stored values it reads, what it leaves behind.
- **Depth**: how much a caller gets for what it must learn. `restore(title)` is deep: one name opens a window on a computer or a sheet on a phone.
- **Seam**: a place where behavior can change without editing callers. The layout tests (`phone.matches`, `stacked()`) and `window.SITE` are this site's seams.

## Rules

- **Words and data live in `content.js`; behavior lives in `site.js`.** If Kwame might want to reword it, reorder it, or add another, it is content. `tests/check.js` validates the content's shape, so a new section gets a check there.
- **Deletion test.** Imagine deleting the function. If the complexity vanishes, it was a pass-through. If it reappears at every caller, it earns its place.
- **One caller is not a seam.** Do not build a general layer until a second real use is being written.
- **Ask the layout once.** Code that behaves differently on a phone asks `phone.matches` or `stacked()` at the point of difference, and does not copy the breakpoint number.
- **Stored values have one reader and one writer.** Each `localStorage` and `sessionStorage` key is listed in the README; a new one is added there in the same commit.
- **The pages work without the script.** A visitor with JavaScript off, and a search engine, still get the words. New content is in the HTML or rendered into it in a way a crawler reads.
- **Splitting `site.js`**: split by what a page needs, not by line count. The home page's desktop and terminal are the natural first cut, since no other page uses them. Keep one file a page where possible; the site has no bundler and each file is a request.
- **No build step.** Anything that needs compiling, a package at run time, or a framework is the wrong shape for this site.

Adapted from Matt Pocock's `codebase-design` skill (MIT). See `../README.md`.
