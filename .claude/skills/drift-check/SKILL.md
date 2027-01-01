---
name: drift-check
description: Find where README.md, IDEAS.md, CLAUDE.md, or a skill no longer matches the site. Use at the end of a run, after a large change, and when a document is suspected of being out of date.
---

# Drift check

Compare what the documents say with what the repository does, and report only the differences. Comments, commit messages, and earlier summaries are claims. The evidence is the code, the pages, and the output of commands run now.

## Look for

`tests/check.js` already fails on a named file that is missing and on a list said to be in the wrong one of `content.js` and `answers.js`. Spend the reading on what it cannot see: counts, behavior, and rules that disagree.

From the documents to the site:

- **Missing.** A document says something exists and it does not: a file in the README's "Repo structure", a command in "Every terminal command", a check in "Checks".
- **Different.** It exists, built another way than described.
- **Stale fact.** A count, a file path, a command, a size, or a date stated as current. Check each by running something.
- **Built but still listed.** An `IDEAS.md` item in an open section that the site already does, or a "Built" note for something that was later removed.
- **Two documents disagree.** The README and `CLAUDE.md`, or `CLAUDE.md` and a skill, state the same rule differently.
- **A skill names something gone.** A file, a test, or a command that no longer exists.

From the site to the documents:

- **Unlisted.** A terminal command, a page, a check, or a stored value with no line in the README.
- **Site facts against the resume.** Where the session has the resume, spot-check the numbers, titles, and dates on `about.html` and in `content.js`.

## Report

One line for each finding: the document and its line, the evidence (a file and line, or a command and what it printed), and the difference in a sentence. No evidence, no finding. If nothing differs, say "No drift found" and list what was compared.

## Fix

Fix the document when the site is right, in the same commit as the change that caused it where that is still open. When the site is wrong, it is a bug: use `debugging`. When it is not clear which side is right, put it in the review list for Kwame.

Adapted from the `egm-drift-report` skill in Google's elephant-goldfish-model (Apache-2.0). See `../README.md`.
