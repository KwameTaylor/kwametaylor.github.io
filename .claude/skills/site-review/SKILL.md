---
name: site-review
description: Review a set of changes against this site's rules and against what was asked, as two separate readings. Use after a feature, a page, a copy change, or a fix, and before the last push of a run.
---

# Site review

Two readings of the diff since a fixed point (a commit, or the start of the session's work), kept apart so one does not hide the other. The built-in `/code-review` looks for bugs; this looks for what a bug hunt does not.

Pin the fixed point first and confirm the diff is not empty: `git diff <fixed-point>...HEAD --stat`.

## Reading 1: Standards

Does the diff follow what this repository documents? Sources: `CLAUDE.md`, the README's "Writing style", "Before committing", and "Every terminal command" sections, and the `site-copy` skill.

Look for:

- A fact about Kwame with no line in the resume behind it.
- An email address, phone number, home address, key, or a photo with location data.
- Copy that breaks the style rules, or a title or label that reads as a description.
- A change to `site.css`, `site.js`, or `content.js` without a refreshed version stamp.
- New behavior with no check, or a new terminal command missing from the README's list.
- README or `IDEAS.md` lines the change made untrue.
- Code that does not match the file around it (`site.js` is one ES5-style function with small helpers; new code uses them).
- Baseline smells, each a judgment call and never a hard violation: a name that hides what the thing does, the same logic written twice, a value hardcoded in `site.js` that belongs in `content.js`, an abstraction nothing needs yet.

## Reading 2: Spec

Does the diff do what was asked? The spec is Kwame's request in their words, the `IDEAS.md` item, and the plan for the run.

Report:

- Something asked for that is missing or half done.
- Something built that was not asked for.
- Something that looks done but does the wrong thing, on any layout: computer, phone, tablet.

Quote the line of the request for each finding.

## How to run it

For a small diff, do both readings yourself, one after the other, and write them under two headings. For a large one, give each reading to its own fresh subagent with the diff command and the files it may read, and ask for a report under 400 words. A reviewer that wrote the code should say so.

## After

Check each finding against the lines it cites and drop any the code does not bear out. Fix hard violations and every Spec finding, each with a check where code can check it. List the judgment calls for Kwame as "Deferred" in the report, and do not fix them in the same commit as something else.

Adapted from Matt Pocock's `code-review` skill (MIT). See `../README.md`.
