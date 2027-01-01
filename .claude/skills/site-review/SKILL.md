---
name: site-review
description: Review a set of changes against this site's rules and against what was asked, as two separate readings. Use after a feature, a page, a copy change, or a fix, and before the last push of a run.
---

# Site review

Two readings of the diff since a fixed point (a commit, or the start of the session's work), kept apart so one does not hide the other. The built-in `/code-review` looks for bugs; this looks for what a bug hunt does not.

Pin the fixed point first and confirm the diff is not empty: `git diff <fixed-point>...HEAD --stat`.

Then run all three check scripts. They find sideways scrolling, controls hidden from sight but not from the keyboard, dead buttons with scripts off, faint text, and stale stamps. Report what they say and spend the reading on what they cannot see:

- a promise or a number that another page or a terminal answer contradicts (search for its key words in every page and in `answers.js`);
- a claim about Kwame with no source;
- what the change looks like on paper, and what it pushed out of place beside it;
- a limit loosened, or new behavior with no check.

## Reading 1: Standards

Does the diff follow what this repository documents? Sources: `CLAUDE.md`, the README's "Writing style", "Before committing", and "Every terminal command" sections, the `site-copy` skill, and `_shared/coding-standards.md`.

Look for:

- A fact about Kwame with no line in the resume behind it.
- An email address, phone number, home address, key, or a photo with location data.
- Copy that breaks the style rules, or a title or label that reads as a description.
- A change to a stylesheet or a file in `assets/js/` without a refreshed version stamp.
- New behavior with no check, or a new terminal command missing from the README's list.
- README or `IDEAS.md` lines the change made untrue.
- Code that does not match the file around it (`site.js`, `home.js`, and `inner.js` are each one ES5-style function with small helpers; new code uses them).
- A check that was deleted, skipped, or loosened, or a number in `tests/limits.json` raised, with no reason in the commit message (`limits`).
- Baseline smells, each a judgment call and never a hard violation:
  - a name that hides what the thing does, or one name used for two things;
  - the same logic written twice;
  - a value hardcoded in a script that belongs in `content.js` or `answers.js`;
  - an abstraction nothing needs yet, or a function that only passes its arguments on;
  - a function that does several jobs, or nests three levels deep;
  - a flag argument that switches a function between two behaviors;
  - a check that waits a fixed time where it could wait for a state;
  - a check that would still pass if the feature were removed;
  - a comment that repeats the code, or history in a comment that belongs in the commit message;
  - dead code: a variable never read, a rule no element matches;
  - a new stored value with no line in the README.

## Reading 2: Spec

Does the diff do what was asked? The spec is Kwame's request in their words, the `IDEAS.md` item, and the plan for the run.

Report:

- Something asked for that is missing or half done.
- Something built that was not asked for.
- Something that looks done but does the wrong thing, on any layout: computer, phone, tablet.

Quote the line of the request for each finding.

## How to run it

For a small diff, do both readings yourself, one after the other, and write them under two headings. For a large one, give each reading to its own fresh subagent with the diff command and the files it may read, and ask for a report under 400 words. Paste the standards into the brief, or name the files: a subagent knows only what its brief says. Give it the diff and the request, not the conclusion hoped for. A reviewer that wrote the code should say so.

## After

Check each finding against the lines it cites and drop any the code does not bear out. Fix hard violations and every Spec finding, each with a check where code can check it. List the judgment calls for Kwame as "Deferred" in the report, and do not fix them in the same commit as something else.

Adapted from Matt Pocock's `code-review` skill (MIT). See `../README.md`.
