# Handoff: the six-hour run of December 31, 2026

## Where things stand

- Branch `claude/festive-archimedes-hr152e`. The last commit before this note's final edit is `962ea2b`. 155 commits ahead of `main` with this note; 52 are from this run (after `bbf18bc`). No pull request: Kwame opens it.
- `node tests/check.js`, `node tests/terminal/run.js` (759 pass), and `node tests/browser/run.js` (63 checks) pass. GitHub's "Check the site" is green, and its two report-only jobs (`safari`, `markup`) pass too.
- Lighthouse on a slow phone: speed 99 to 100, and 100 for accessibility, best practices, and search on all five pages scored.

## Done this session

Each is its own commit. `IDEAS.md`, "Built", December 31, 2026 has the detail.

- A `CLAUDE.md` and fifteen skills adapted from Kwame's other projects (IDEAS: Technical work, "Adapt more skills").
- A real picture or a drawn figure for every project, and a new order (IDEAS: "More project pictures").
- The gallery shows the business card, front and seven backs, in place of stand-ins.
- About, titles, and descriptions in the newer resume's words. The home title names the role.
- Services: "How a project works" (eight steps), "Questions" (eight answers, which the terminal also gives), and a ninth service, smart home automation setup (IDEAS: Content). No prices.
- Phone: About as lists, Projects with the picture first and a Next button, the home Projects widget with numbers, and a first visit that opens on the lock screen with no flash of the name card.
- Every page carries its words in the HTML and works with scripts off or when a script fails to load (IDEAS: "Plain mode", in part).
- Contrast themes keep what is current highlighted. The home taskbar is a landmark. axe finds nothing on any page.
- About prints as three full-width sheets, on Letter and on A4; Projects prints each picture beside its words.
- GitHub also runs the browser checks in Safari's engine, validates the HTML, and checks outside links weekly (IDEAS: Technical work).
- Search: About describes itself as a profile page about Kwame, three pages have fuller titles, and the home line reads the same written as built. `check.js` catches link preview pictures that no longer match the site.

## For Kwame to review

Drafted from the resume and the site. Each is on the branch and none is confirmed.

1. `services.html`, the ninth service, "Smart home automation setup": its line and three inclusions are drafted with no source. The page's opening words (teams, small businesses) and the "remote by default" answer may not fit it.
2. `services.html`, "How a project works" (all eight steps, and which are the client's) and "Questions": all eight answers. They promise a written scope, a price in writing with a payment schedule before work starts, private files, remote work by default, and named file formats. The terminal repeats them in its own voice (`content.js`, facts `rates` to `notlisted`).
3. `projects.html`, Resume Tailoring Pipeline: a new entry, written from the resume.
4. `projects.html`, Queue Tip: marked in progress, its dead link removed, its screens drawn from made-up data.
5. `projects.html`, One million households: the contractors sentence, "$50M donation" with no donor named, and the public visualization shown with a credit.
6. `projects.html`: the figures' labels, the order and grouping (Work, Building now, Data science), and the status line "Programs, data, and tools".
7. `about.html`: jobs as lists of results; "socially impactful" dropped; RAID and CRM spelled out.
8. `index.html` title and descriptions: "Technical program manager and designer". The line under the name is written as "I build programs.", the first of the 17 phrases.
9. `design.html`: the seven chart notes are a session's descriptions of the card backs.
10. Home page on a computer: the Design work window shows card thumbnails and "8 pieces".
11. Phone home screen: the Projects widget shows four projects with a number each. Kwame turned down a row of numbers on the computer home page the same day, so look at this one closely.
12. `contact.html`: the form's address is now in the page, so the form sends without scripts. It may draw more spam.
13. With scripts off, a phone shows a row of page links in the bar in place of the Menu button.
14. Page titles (the line a search result shows): "Freelance services: automation, data, and design", "Projects: programs, data, and tools", and "About Kwame V. Taylor, PMP · Technical program manager and designer".

## Decisions made

- No separate case-study pages: each work project already reads problem, work, result, with its numbers drawn.
- The process map lives on Services: one scroll from the list.
- The rotating phrases stay in Kwame's order, and the name and its one line stay alone (a browser check holds it).
- A recovered poster was added and removed the same day at Kwame's word. Only Kwame picks gallery pieces.
- The `safari` and `markup` jobs only report, until their results have been trusted for a while.
- The terminal's answer about design still lists logos and identities: it describes the service, not the gallery.

## Open items and next steps

1. The gallery holds one piece of work. More pieces, chosen by Kwame, would do the most to show Kwame can design.
2. The computer home page shows services and nothing from the program work. Kwame was sent a picture of one option, a Projects window under the name listing four work projects. It is not built. Build it only on Kwame's yes.
3. A real iPhone, an Android phone, VoiceOver, and TalkBack are untested. WebKit on Linux is close to Safari and is not Safari.
4. Whether Google and Bing have indexed the pages is unknown. Search Console needs Kwame's account.
5. With scripts off, the eight gallery tiles are still buttons a keyboard can reach and that do nothing (their frames are drawn on the button, so the fix used for the Services rows would take the frames away). The terminal has 25 questions it cannot answer (`tests/terminal/questions.txt`, "gap"); most need Kwame's own words: travel, references, work authorization, pronouns.

## Gotchas

- The removed poster's image is still in this branch's history (`83911b2`). A squash merge keeps it out of `main`.
- `node tests/check.js --stamp` rewrites the parts of seven pages between `<!--static:NAME-->` comments. A change in `tests/static.js` needs the same change in `site.js`; the "search:" browser check compares them.
- The taskbar's buttons sit in `.tbin` inside the `footer.taskbar`: insert beside a child, not into `.taskbar`. The "Forced colors" block stays last in `site.css`.
- The one-line script in the `<head>` is the same on all nine pages (`check.js` holds it). It also sets `prelock` for a phone's first visit; README, "A first visit on a phone".
- The resume is not in the repository. Ask Kwame for the file before writing a new fact.
- The full browser run takes about six and a half minutes. Do not edit files while it runs.
- A red `safari` job is not always the site: one failure this run was a check racing the end of Trogdor's flames. Read the job's log first. Lighthouse scores swing by several points on a busy machine; compare runs side by side before blaming a change.

## Suggested skills

`workflows` first. `site-copy` for edits from the review list, `visual-check` for anything on the home page, `retro` the same turn Kwame corrects something.

## Resume material for Kwame

- Directed an AI coding agent through a six-hour unsupervised run on a personal site: set the order of work and the review standard, and corrected the result in flight.
- Defined the agent's operating manual: a rules file and fifteen skills adapted from open-source projects, with a written definition of done.
- Designed the client path for freelance services: an eight-step process map and eight answers, with no prices.
- Set the bar that every page works without scripts, in a contrast theme, and on a phone, held by 63 automated browser checks run in two browser engines on every push.
