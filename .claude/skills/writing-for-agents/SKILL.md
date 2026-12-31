---
name: writing-for-agents
description: How to write any file a session reads as instructions. Use when creating or editing a skill, CLAUDE.md, a handoff, or the rules sections of the README.
---

# Writing for agents

A session follows a file the way it is worded, every run. These levers make that predictable.

## Where a rule lives

- `CLAUDE.md` loads every session, so every line costs every session. It holds what every kind of work needs and pointers to the rest. Keep it under 80 lines.
- A skill's description also loads every session. Its body loads only when the skill runs. Put steps and reference in the body.
- The README holds what a person maintaining the site needs. Rules stated there are pointed to, not copied.
- One meaning, one place. When two files state the same rule, one will drift; keep the rule in the file that kind of work reads and point to it from the other.

## Descriptions and pointers

A description does two jobs: say what the material is, and list the distinct cases that should reach for it. Lead with the word a session will be thinking when it needs the skill. One trigger for each case; synonyms for the same case are one case written twice.

## Steps

- Steps are ordered actions. Reference is what a step consults. Keep them visibly apart.
- Every step ends on something checkable: a command and what it prints, a picture taken, a list with nothing left in it. "Understand the page" is not a step; "write one line on what each section is for" is.
- A demand for completeness ("every page", "each layout mode") drives thorough work. Use it where thoroughness matters and nowhere else.

## Wording

- State the behavior wanted. A ban names the thing to avoid and makes it more likely; pair any ban with what to do instead.
- Use the site's own words for things (window, sheet, dock, lock screen, stacked, accent) and use each for one thing only.
- Plain words, short sentences, no decoration. A rule a person would need to read twice is a rule a session will apply unevenly.
- Say why in a clause when the reason changes how the rule is applied at its edges.
- Dates and names of people other than Kwame stay out. The files are public.

## Pruning

Before adding a line, ask whether a session would get it wrong without the line. If not, leave it out. Before finishing an edit, look for a line the edit made redundant and remove it. A file that only grows stops being read.

## After an edit

Read the changed file top to bottom as a session that knows nothing else. Then check that the `workflows` table still names every skill and that no two files now disagree (`drift-check`).

Adapted from Matt Pocock's `writing-for-agents` skill (MIT). See `../README.md`.
