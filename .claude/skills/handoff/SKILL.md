---
name: handoff
description: Close a long session or a run with a note the next session can start from. Use at the end of an unsupervised run, before a session runs out of room, or when Kwame asks for a handoff.
---

# Handoff

Write `docs/handoffs/<YYYY-MM-DD>-<topic>.md` (Pacific date) and commit and push it with the session's last commit. Cloud sessions start in a fresh container, so anything outside the repository is gone. Keep it under 80 lines; the next session reads it instead of the conversation.

This repository is public and the file will be served with the site. Leave out anything private: contact details, resume text that is not already on the site, the names of people other than Kwame, and anything from Kwame's other projects. Read each line of the review list as a recruiter or a client would: a question about Kwame's dates, an employer, a figure, or how client files are handled goes in the closing message to Kwame, and the file says only that it is there.

Sections, in order:

1. **Where things stand.** Branch, last commit, whether the checks pass, how far the branch is ahead of `main`.
2. **Done this session.** One line each, with the `IDEAS.md` item it came from.
3. **For Kwame to review.** Every drafted claim and judgment call, each with the page it is on. Nothing in it is vague. What may not stand in public (above) goes in the closing message, which holds the complete list.
4. **Decisions made**, each with a one-line reason.
5. **Open items and next steps**, in order of effect on what the site is for.
6. **Gotchas** the code does not show: a tool that lives outside the repository, a check that is slow, something that was not tested.
7. **Suggested skills** for the next session.
8. **Resume material for Kwame.** Three to six lines about Kwame's work on this site this session, written for a resume: what Kwame directed, designed, or decided, and what was built or measured. Kwame directs the AI agent that writes the code; say "Directed", "Designed", "Defined", and never imply Kwame typed it.

Point to commits, `IDEAS.md`, and the README instead of repeating them.

Adapted from Matt Pocock's `handoff` skill (MIT). See `../README.md`.
