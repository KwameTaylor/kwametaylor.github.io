# kwametaylor.github.io

Kwame V. Taylor's personal site: plain HTML, CSS, and JavaScript on GitHub Pages, with no build step. It looks like a desktop on a computer and like a phone on a phone. This file holds the rules for every session. Each kind of work has a skill in `.claude/skills/`.

This repository is public, and GitHub Pages serves every file in it, this one included. Write nothing here, in a skill, or in a handoff that Kwame would not want a stranger to read.

## What the site is for

1. Getting Kwame hired as a technical program manager in tech.
2. Winning freelance clients for the services on `services.html`.
3. Showing that Kwame can design.
4. Being found: search engines and link previews.

The terminal and the desktop toys give the site its personality, and they are already well stocked. Proof of work, positioning, the path from a visitor to a message, search, and the phone layout are where it is weakest.

## Where things are

- `README.md`: how the site is built, the rules for copy and commits, every terminal command, how to run the checks. Read it before the first change of a session.
- `IDEAS.md`: Kwame's reviewed and approved backlog, with a "Built" section at the end.
- `assets/js/content.js`: nearly all of the site's words and data (`window.SITE`). `assets/js/answers.js`: what the terminal says. `assets/js/site.js`: behavior every page loads. `assets/js/home.js`: the home page's desktop, terminal, and phone. `assets/js/inner.js`: what the other pages do (lists, design viewer, form). `assets/css/site.css`: shared styles and the inner pages'; `assets/css/home.css`: the home page's; `assets/css/print.css`: what changes on paper.
- `tests/`: `check.js` (writing, privacy, content, pages), `terminal/run.js` (the terminal's answers), `browser/run.js` (the site in a real browser; its checks are in `browser/checks/`, by subject), `scores.js` (Lighthouse, report only), `share.js` (redraws link preview pictures).
- `docs/handoffs/`: where a session leaves notes for the next one (the `handoff` skill).

## Choosing what to work on

- Choose by effect on what the site is for. Name the goal a piece of work serves and why it is the weakest point now. No single test decides; a site is good in many ways at once.
- How much of Kwame's time a piece of work needs is never a reason to pick it or to skip it. When work needs Kwame's words, facts, or taste, draft it from the resume and the site, make the judgment calls, and list them for review.
- Take ideas from `IDEAS.md` and name the item each piece comes from. Being on the list does not make an item worth doing now.
- Leave terminal jokes, hidden commands, and desktop toys alone unless Kwame asks for one.
- Build nothing that hands visitors free work or asks them to upload their files.

## Working with Kwame

- Kwame uses they/them. Write "Kwame" or they/them everywhere.
- In an unsupervised run, keep working to the stated end. Decide what you can decide, record each call, and end with one list of everything drafted or decided for Kwame to revise. Stop early only for something that cannot be undone or that only Kwame can supply and nothing else can proceed without.
- Answer a direct question first, in plain words, before building.
- When Kwame says a session showed or said something, take it as seen. Find it in the session's record before answering. Never say from memory alone that it did not happen or did not come from the session.
- When Kwame corrects something, fix it and run the `retro` skill the same turn, so the correction becomes a check or a rule instead of a repeat.
- Name things as a visitor would see them. A window title, status line, heading, or button says what the thing is, never what idea it came from.

## Facts and privacy

- Kwame's resume is the source of truth for every fact about Kwame: employers, titles, dates, numbers, skills. It is not in this repository and never goes in it. If a session does not have it, ask Kwame for the file before writing a new fact.
- A claim the resume does not support stays off the site, or goes in the review list marked unverified.
- Only Kwame chooses which design pieces go in the gallery. When a session finds or recovers a piece, show Kwame a picture of it and keep the file out of the repository until Kwame names it.
- The only names for Kwame on the site are "Kwame V. Taylor" and "Kwame".
- Never commit an email address, phone number, home address, key, token, or password. Strip location and device data from every photo.
- Tests never send anything to the real contact form endpoint.

## Git

- Work on the branch the session was given. Each change is its own commit, pushed as it is finished.
- Kwame opens pull requests and merges into `main`. Do neither, and do not offer to.

## Skills

Before starting a piece of work, find its row in the `workflows` skill and follow that chain. State the chain in one line and begin; wait for a yes only where the row says so.

The skills are adapted from open-source projects. Sources and licenses: `.claude/skills/README.md`.

## Checks

- After any edit to a page, a stylesheet, or a file in `assets/js/`: `node tests/check.js --stamp`.
- Before every commit: `node tests/check.js && node tests/terminal/run.js`.
- Before the last push of a session, and after any change to layout or behavior: `node tests/browser/run.js --jobs 8` (about a minute; pass a name to run one check).
- Work is done when its list in `.claude/skills/_shared/definition-of-done.md` is met with evidence.
