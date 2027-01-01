# Definition of done

The standing bar every change clears before it counts as done. It is the same every time. Each item needs evidence: a command's output, a picture, a line in a file. "It should work" is not evidence.

## Every change

- [ ] It does what was asked, checked in a real browser and not only by reading the code.
- [ ] `node tests/check.js` and `node tests/terminal/run.js` pass.
- [ ] After an edit to a stylesheet or a file in `assets/js/`, the version stamp is refreshed.
- [ ] The change is scoped to the task. Other problems found are written down, not fixed in the same commit.
- [ ] README, `IDEAS.md`, and `CLAUDE.md` describe the site as it now is.
- [ ] No contact details, keys, or photo location data were added.
- [ ] Committed on the session's branch and pushed. Nothing merged, no pull request opened.

## A feature, page, or layout change

- [ ] A check in `tests/browser/checks/` fails without the change and passes with it.
- [ ] Looked at on a computer, a phone, and a tablet, in both themes (`visual-check`), with pictures.
- [ ] Works with the keyboard alone, and the automated accessibility pass is clean for what changed (`accessibility`).
- [ ] The full browser set passes: `node tests/browser/run.js`.
- [ ] With scripts off, and with any one script failing to load, the plain page shows it or puts it away. Nothing is left on show that only a script can work.
- [ ] A new page is in `sitemap.xml`, has a title, a description, and a link preview picture, and is reachable from the navigation on every layout.
- [ ] `site-review` ran, and every hard finding is fixed.

## A check, a GitHub job, or other test infrastructure

- [ ] A new check was seen failing on the fault it is for, then passing. A check that has never failed has not been tested. Read its line in the README and plant every kind of fault that line promises to catch: the worst one, the near miss, and the one in a file it might not read.
- [ ] A new or changed GitHub job's first run was read by name, the same hour. A job marked report only turns the run green whether it works or not, so its install step can be broken for days.
- [ ] Any install line was run from an empty folder before it was pushed. Packages already on the machine hide a line that cannot install.
- [ ] A number the job reports was taken more than once before anything was decided from it. One Lighthouse run can be 20 points off.

## Words a visitor reads

- [ ] Every fact traced to a line in the resume, or listed for Kwame as unverified.
- [ ] The style rules hold (`site-copy`), and each new title or label reads as a title.
- [ ] Terminal answers have their questions in `tests/terminal/questions.txt`.
- [ ] Every new claim and judgment call is in the review list, with the page it is on.

## A bug

- [ ] Root cause named in plain words, from a reproduction and not a guess.
- [ ] A check that failed before the fix and passes after it.
- [ ] The same mistake looked for elsewhere.
- [ ] `retro` named what let it through.

## An unsupervised run

- [ ] Worked to the stated end without stopping for answers.
- [ ] Each piece of work names the goal it serves and its `IDEAS.md` item.
- [ ] The full check set passes on the last commit, and GitHub Actions is green for it. The `safari`, `firefox`, `markup`, `lint`, and `pictures` jobs only report, so a green run can hide a failure in them: read those jobs by name.
- [ ] One review list for Kwame: every drafted claim, every decision made for them, everything not tested.
- [ ] `handoff` written and pushed.

## Red flags

- "Done" said before the page was opened in a browser.
- "The checks pass" standing in for looking at it.
- An edit to a stylesheet or a script made by matching text with a script, not looked at afterward. (One landed inside the yellow button's rule and broke it on every page with every check passing.)
- A different bar because time was short.
- A question left for Kwame that the resume, the site, or a search could have answered.

Adapted from the definition of done in Addy Osmani's agent-skills (MIT). See `../README.md`.
