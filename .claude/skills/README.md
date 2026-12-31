# Skills for working on this site

Each folder here is a skill: instructions a Claude Code session loads for one kind of work. `workflows` is the router that says which skills a piece of work runs. `CLAUDE.md` at the top of the repository holds the rules for every session.

| Skill | Use |
|---|---|
| `workflows` | Pick the chain of skills for a piece of work |
| `planning` | Choose and order work, or break a feature into steps |
| `incremental` | Build in thin, checked slices, one change per commit |
| `site-copy` | Words a visitor reads |
| `visual-check` | Look at the site as a design, at every size |
| `accessibility` | Audit and fix for WCAG 2.2 AA |
| `debugging` | Find and fix the root cause of a bug |
| `site-review` | Review changes against the rules and the request |
| `research` | Check primary sources before building on something new |
| `codebase-design` | Where code and content belong |
| `code-simplification` | Make working code easier to read without changing it |
| `limits` | Keep the numbers the checks enforce, and the checks themselves, from being loosened |
| `retro` | Turn a mistake or a correction into a check or a rule |
| `drift-check` | Find documents that no longer match the site |
| `handoff` | Leave notes for the next session |
| `grilling` | Settle a decision with Kwame in rounds |
| `writing-for-agents` | Write skills and CLAUDE.md |

`_shared/definition-of-done.md` is the bar every change clears. `_shared/coding-standards.md` holds the rules for code, and `_shared/glossary.md` the words for the site's parts.

## Sources

`workflows`, `site-copy`, and `visual-check` were written for this site. The rest are adapted from these open-source projects: shortened, reworded, and tied to this site's files and checks. Each project's license is in `_licenses/`.

| Source | License | Skills adapted |
|---|---|---|
| [mattpocock/skills](https://github.com/mattpocock/skills) by Matt Pocock | MIT | `site-review` (from `code-review`), `retro`, `handoff`, `grilling`, `writing-for-agents`, `codebase-design` (with the hot-spot step from `improve-codebase-architecture`), `research`, `_shared/glossary.md` (the idea, from `domain-modeling`) |
| [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) by Addy Osmani | MIT | `planning` (from `planning-and-task-breakdown`), `incremental` (from `incremental-implementation` and `test-driven-development`), `debugging` (from `debugging-and-error-recovery`), `accessibility` (from `accessibility-engineering`), `research` (from `source-driven-development`), `code-simplification`, `limits` (from `constraint-driven-development`), the four questions before a plan's steps in `planning` (from `spec-driven-development`), `_shared/definition-of-done.md` |
| [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) | Apache-2.0 | `drift-check` (from `egm-drift-report`) |
| [obra/superpowers](https://github.com/obra/superpowers) by Jesse Vincent | MIT | ideas only, in this site's own words: the self-check before a plan is shown in `planning`, and the strongest-fix-first order in `retro` |

`_shared/coding-standards.md` was written for this site, on the model of the standards file in Kwame's resume project. A second pass on December 31, 2026 compared these skills with the ones in Kwame's other projects and added what was missing.

These adaptations have not been measured against a baseline here. When a skill leads a session the wrong way, change the step that misled and say why in the commit message.
