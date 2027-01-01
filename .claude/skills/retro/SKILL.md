---
name: retro
description: Turn a mistake or a correction from Kwame into a check, a structural fix, or one rule, so it does not happen twice. Use the same turn Kwame corrects something, when a check missed a bug, when work was wasted, and at the end of a run.
---

# Retro

## 1. State what happened

One mistake at a time, with the evidence: Kwame's words, a file and line, a command's output, a commit. Describe the event, not who is to blame.

Ask whether it has happened before. A correction Kwame has given more than once is the most important kind: the earlier fix did not hold, so find out why before writing another.

## 2. Ask how it got through

Which check, rule, or skill should have caught it, and why did it not?

- No check exists.
- A check exists and is not running: a hook that was never switched on, a job that only reports, a check whose filter no longer matches, a test that passes when its command crashes. Run it by hand and see it fail on the mistake before writing a new one.
- A rule exists but is somewhere a session does not read (a memory, an old reply, the middle of the README).
- A rule exists and was read, but is worded so loosely that it did not bind.
- A skill led the wrong way.

## 3. Pick the strongest fix that fits

In this order:

1. A check in `tests/check.js`, `tests/browser/checks/`, or `tests/terminal/questions.txt` that fails if it happens again.
2. A change that makes the mistake impossible: moving a value into `content.js`, removing the duplicate that drifted.
3. A step in the skill that covers that kind of work.
4. One line in `CLAUDE.md`, for rules about judgment that no check can hold.

A rule can be skipped. A failing check cannot.

## 4. Apply it

- For a check: see it fail on the old behavior, then pass on the fix.
- For a skill or `CLAUDE.md`: use `writing-for-agents`. Check the rule is not already there; replace a weaker line instead of adding a second. State the behavior wanted, not only the one to avoid.
- For a preference of Kwame's that applies beyond this repository, save it to memory too.

## 5. Report

Tell Kwame, in a line each: what went wrong, how it got through, and what now stops it. If the only fix was a written rule, say that it is the weaker kind.

## At the end of a run

Look back over the session for these, and fix what is worth fixing:

- Information that took a long time to find. Add a pointer where a session will look first.
- A mistake a check could have caught.
- A rule in `CLAUDE.md` or a skill that changed nothing, or that two files state differently.
- A step that cost far more time or tokens than it was worth.

Adapted from Matt Pocock's `retro` skill (MIT). See `../README.md`.
