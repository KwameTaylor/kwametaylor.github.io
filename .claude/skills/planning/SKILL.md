---
name: planning
description: Choose and order work for this site, or break one feature into small checked steps. Use when Kwame asks for a plan or a list of what to do, at the start of an unsupervised run, or before a change too large for one commit.
---

# Planning

## Choosing work

1. Read `IDEAS.md` in full and the "What the site is for" and "Choosing what to work on" sections of `CLAUDE.md`.
2. Look at the site as it is now, not as the last session left it in memory: open the pages, count what is real and what is a stand-in, read the copy.
3. For each goal the site has, write one line on where it falls short and the evidence (a page, a number, a screenshot).
4. Pick the work that closes the largest gaps. Each pick names its goal, its `IDEAS.md` item, and what will be true when it is done.
5. Order by effect, then by dependency. Work that other work builds on goes first.
6. Check the list against these before showing it:
   - Is any pick here because it is easy to finish alone? Replace it.
   - Is any gap left out because it needs Kwame's words, files, or taste? Put it back as a draft for review.
   - Does any pick add a terminal joke, a hidden command, or a desktop toy Kwame did not ask for? Remove it.
   - Does any pick come from outside `IDEAS.md`? Say so in its line, or drop it.
7. Show the list with the decisions already made. Put the picks first and the reasoning after; keep it short enough to read in a minute.

## Breaking one piece of work into steps

Before the steps, write four short things:

- **Assumptions.** What is being taken as true without checking (a screen size, what Kwame meant, what a browser does). Check the ones that would sink the plan if wrong. A picture approved at one size is an assumption about every other size.
- **Two or three approaches**, one line each, and which one was picked and why.
- **Done means.** What will be true and how it will be shown: a check's name, a picture, a number.
- **Not doing.** What was left out on purpose, so it is not mistaken for forgotten.

- Each step is a thin slice that works from the page to the check: after it, the checks pass and something can be looked at.
- The least certain step goes first, so a wrong idea fails early.
- A step that adds behavior names the check that will fail without it.
- Each step says which files change and how to tell it is done.
- A step that needs a decision from Kwame is not a step yet. In a run, make the call and record it; with Kwame present, use `grilling`.

Keep the plan in the reply or the handoff. Do not add a planning file to the repository unless Kwame asks for one.

Adapted from Addy Osmani's `planning-and-task-breakdown` skill (MIT). See `../README.md`.
