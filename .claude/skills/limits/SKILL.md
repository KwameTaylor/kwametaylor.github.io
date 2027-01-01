---
name: limits
description: Keep the numbers the checks enforce true, and stop them being loosened to get a change through. Use when a file hits a size limit, when a limit or threshold is added or questioned, when a bare breakpoint number appears in site.js, and when a check is skipped, silenced, or weakened to make the run pass.
---

# Limits

`tests/limits.json` is the one list of numbers the checks hold the site to: how large each script, the styles, a page, and a picture may be, and where `site.js` may ask which layout it is in. Each has its reason beside it. `node tests/check.js` enforces them under "Limits".

## When a change hits a limit

1. Make the thing smaller. A picture gets a smaller copy or a better format. A script at its limit is the signal to move or split something (`codebase-design`), not to raise the number.
2. If the limit itself is wrong, change it in its own commit. The commit message says the old number, the new one, and why. Put the same line in the list for Kwame.
3. Never raise a limit in the same commit as the change that needed it.

Making a number stricter needs no one's yes.

## Adding a number

Name it once. A threshold used by a check goes in `tests/limits.json` with its reason, and the check reads it from there. A number a visitor's layout depends on (a breakpoint) lives in one place in `site.css` and one in `site.js`; other code asks `phone.matches` or `stacked()`.

A number with no reason from Kwame, the resume, or a source is the session's own guess. Say so in its reason.

## The floor

These are never done to get a run to pass:

- Deleting or skipping a check, or loosening what it asserts, without the reason in the commit message.
- Adding a comment or a flag that switches a check off.
- Raising a number in `tests/limits.json`, a wait in `tests/browser/checks/`, or a tolerance in a comparison, when the honest reading is that the change made something worse.
- Leaving a stub where code should be.

If a check is wrong, say why it is wrong, fix the check in its own commit, and list it for Kwame.

Adapted from Addy Osmani's `constraint-driven-development` skill (MIT). See `../README.md`.
