---
name: grilling
description: Interview Kwame in rounds to settle a design, content, or feature decision before building it. Use only when Kwame is present and a decision is theirs alone, or when Kwame asks to be grilled or to stress-test an idea.
---

# Grilling

Map the decision as a tree: each decision branches into the decisions that hang off it. The frontier is every decision whose parents are settled.

Ask the whole frontier in one round, numbered, each with a recommended answer and the reason in plain words, then wait. Word each question so that "yes" accepts the recommendation. A question that depends on another open question waits for a later round. Five questions a round at most.

Facts are the session's job; decisions are Kwame's. Look up anything the resume, the site, `IDEAS.md`, or the web can answer instead of asking.

End each round with a short list headed "My calls": the decisions the session made by itself this round and will build unless Kwame objects. Kwame reads it in seconds and it keeps small choices from turning into questions.

A decision is Kwame's alone when it is about their taste, their story, what they will charge, what they are willing to show, or what goes live. How code is built, named, or tested is the session's call: make it and list it.

Done when the frontier is empty. Record the outcome where it belongs (`IDEAS.md` for the backlog, `CLAUDE.md` for a rule), and build what was decided.

## Not in an unsupervised run

When Kwame has asked for work without check-ins, do not grill and do not stop. For each decision that would have been a question: pick the recommended answer, build it so it is easy to change, and put the call in the review list with what the other choice would have been.

Adapted from Matt Pocock's `grilling` skill (MIT). See `../README.md`.
