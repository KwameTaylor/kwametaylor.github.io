---
name: site-copy
description: Rules for any words a visitor reads on this site. Use when writing or changing page copy, project or service text, terminal answers, titles and labels, descriptions, or link previews.
---

# Site copy

## Facts

- Every fact about Kwame comes from the resume: employers, titles, dates, places, numbers, tools. Copy numbers exactly. If the session does not have the resume, ask for it before writing a new fact.
- Kwame has a "data science background". Never give Kwame the title "Data Scientist".
- Kwame directs AI agents on some projects. Say what Kwame designed, decided, tested, and shipped; never claim Kwame typed code they did not.
- Work done for an employer is described without internal names, client data, or screenshots of internal tools.
- Anything the resume does not state goes in the review list as unverified, or stays out.

## Voice

- First person on the pages, as the site already does ("I built"). The terminal speaks about Kwame in the third person and uses they/them.
- Plain, specific, active verbs. A number or a named tool beats an adjective.
- Lead with what was done and what changed because of it.
- Write for a reader in tech who has never worked at a nonprofit: say what a system did and at what scale before saying who it served.

## Style (the README's "Writing style" section is the full list)

- US spelling and the Oxford comma.
- No em dashes and no emojis. An arrow is followed by the text-style mark, as `tests/check.js` enforces.
- Leave these out: delve, dive into, underscore, bolster, foster, harness, unpack, shed light on, pave the way, pivotal, groundbreaking, cutting-edge, transformative, game-changing, innovative, robust, comprehensive, seamless, intricate, nuanced, vibrant, multifaceted, holistic, testament, realm, synergy, leverage as a verb, spearhead.
- List items plainly. Avoid the "from X and Y to Z" shape.
- Spell out an acronym at first use on a page.

## Titles and labels

A title, heading, status line, button, or menu item names the thing a visitor is looking at or what the control does. Read each new label alone, with no context: if it sounds like a description of the idea or a note to self, rename it.

## Offers

Nothing on the site gives away the work a service charges for, and nothing asks a visitor to upload a file. Before and after examples use made-up data.

## Process

1. Draft from the resume and the site's existing words.
2. Check each sentence against the resume, then against the rules above.
3. Run `node tests/check.js`. For terminal answers, add the questions to `tests/terminal/questions.txt` and run `node tests/terminal/run.js`. Add two kinds of question for each new answer: ones that should reach it, and questions about Kwame's jobs that share its words and should keep the answer they have ("how soon can you start" belongs to availability, not to a project timeline). A key that contains a common word such as "what" or "you" matches those words anywhere in a question, so tie each key to a word only the new answer's asker would use.
4. List every new claim and every judgment call for Kwame in the report, with the page it is on.
