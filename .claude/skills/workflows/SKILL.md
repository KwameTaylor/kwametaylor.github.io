---
name: workflows
description: Router for all work on this site. Use before starting any piece of work (a feature, a page, copy, a bug, a visual change, a review, research, a plan for a run, a CLAUDE.md or skill edit) to pick the skill chain.
---

# Workflows

Find the row for the incoming work. Say the chain in one line, then run it in order by invoking each skill. A session that holds several pieces of work picks a chain for each.

| Incoming work | Chain |
|---|---|
| Choosing work for a run, or a plan Kwame asked for | `planning`; then `grilling` only if Kwame is present and a decision is theirs alone |
| New page, feature, or layout change | `planning` (skip for a change that fits in one commit), then `incremental`, then `visual-check`, then `accessibility` for anything a visitor touches, then `site-review` |
| Words a visitor reads: page copy, project text, terminal answers, link previews, titles | `site-copy`, then `visual-check` where the words sit in a layout, then `site-review` |
| Bug, or something Kwame says came back | `debugging` (a failing check first), then the fix, then `site-review`, then `retro` |
| Visual or design feedback from Kwame | `visual-check` before and after the change, then `retro` if it repeats earlier feedback |
| A review of work already done: a commit, a branch, a whole run | `/code-review` for bugs, then `site-review` |
| A browser feature, an HTML or ARIA pattern, or a service the site has not used before | `research` before writing code |
| Splitting a script, moving code between files, or a new module | `codebase-design`, then `incremental`, then `site-review` |
| Cleaning up code that works: a tangle, a linter finding, dead code | `code-simplification`, then `site-review` |
| A file hits a size limit, a number in `tests/limits.json` is questioned, or a check is in the way of a change | `limits` |
| Accessibility audit or a reported barrier | `accessibility` |
| Editing `CLAUDE.md`, a skill, or the README's rules | `writing-for-agents` |
| Kwame corrected something, or a check missed a mistake | `retro` |
| README, IDEAS.md, or CLAUDE.md may no longer match the site | `drift-check` |
| End of a long session or a run | `drift-check` on what the session touched, then `handoff` |

## Notes

- Kwame's request is the yes for the chain. Ask only about what a row marks as Kwame's decision, and never in an unsupervised run: decide, record the call, and list it in the report.
- Skip a step only when its condition is plainly not met, and say so in one clause.
- The built-in `/code-review` finds bugs in a diff. `site-review` checks the diff against this site's rules and against what was asked. Run both on anything larger than a small fix.
- `_shared/coding-standards.md` is read before writing code, and `_shared/glossary.md` holds the words to use for the site's parts.
- Nothing is called done until its list in `_shared/definition-of-done.md` is met with evidence.
- Sources and licenses for the adapted skills: `README.md` in this folder.
