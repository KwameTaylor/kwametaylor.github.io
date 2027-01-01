# kwametaylor.github.io

Personal site for Kwame V. Taylor, PMP. Live at https://kwametaylor.github.io.

Plain HTML, CSS, and JavaScript. There is no build step: edit a file, commit, push, and GitHub Pages serves it.

## How this site is run

Kwame sets the design, the priorities, and the standards, and directs an AI coding agent (Claude Code) that writes the code. Nothing goes live until Kwame has reviewed it. If you are here from the Projects page, these are the parts worth opening:

- `IDEAS.md`: the backlog, with what was built, what was tried and taken out, and why.
- `CLAUDE.md` and `.claude/skills/`: the standards the agent works under, from how work is chosen to what counts as done.
- `tests/`: what every change has to pass. GitHub runs the same checks on every push and compares pictures of each page with the last version.
- `docs/handoffs/`: what each long session decided, and what it left for Kwame to review.

## Repo structure

| File | Content |
|---|---|
| `assets/js/content.js` | Services, projects, design pieces, organizations, the rotating phrases, the portrait path, and the contact form address. Most edits happen here. A note at the top lists what each kind of entry needs, and editors such as VS Code use it to suggest names and underline a misspelled one. |
| `index.html` | Home page: the name, tagline, and the desktop windows. Each window is a `<section class="win">`; its position is the `--x`, `--y`, and `--w` values on it. |
| `about.html` | About text, work history, and training, written directly in the page. |
| `services.html`, `projects.html`, `design.html`, `contact.html` | The other pages. The lists of services, projects, and design pieces come from `content.js`: `tests/check.js --stamp` writes them into the pages, and `inner.js` builds the same thing in the browser. See "Search engines" below. |
| `one-million-households.html`, `payment-automation-rollout.html`, `usaid-morocco-compliance-recovery.html`, `signature-policy-rollout.html`, `ai-prompt-library.html`, `offline-field-surveys.html`, `this-website.html` | The case studies: the problem, what Kwame did, and the result, one page a project. See "Add a case study" under "Common edits". |
| `404.html` | Shown for addresses that do not exist. It has a small terminal: questions about Kwame, `ls`, `open <page>`, `home`, and `clear`. The tricks and games stay on the home page. |
| `offline.html` | "No signal." Shown when a visitor has no connection and asks for a page their device has not saved. |
| `humans.txt` | Credits: who made the site and with what. The terminal prints it with `cat humans.txt`. Edit it like any text file. |
| `sw.js` | Saves a copy of the site on each visitor's device so it opens with no signal. See "Offline" below. |
| `thanks.html` | Shown after the contact form sends. |
| `assets/css/site.css` | The styles every page shares and those of the inner pages. Colors and the typeface are the variables at the top. |
| `assets/css/home.css` | The home page's own styles: the desktop, the taskbar, the phone's home and lock screens, and the games and weather. Only `index.html` loads it, after `site.css`. |
| `assets/css/print.css` | What changes on paper. Loaded with `media="print"`, so it never delays a page on a screen. |
| `assets/js/site.js` | Behavior every page shares (the theme switch, the phone's menu and dock, the question matcher). Every page loads it. |
| `assets/js/inner.js` | What only the other pages do: the lists on Services and Projects, the design viewer, the contact form, and the Not found and No signal pages. The home page and the case studies do not load it. |
| `assets/js/home.js` | The home page's behavior: the desktop and its windows, the terminal's commands, and the phone's lock screen and home screen. Only the home page loads it. |
| `assets/js/answers.js` | What the terminal says: its answers, tips, and the words behind its commands. The home, Not found, and No signal pages load it. |
| `tests/site-data.js` | Reads `content.js` and `answers.js` for the tests and scripts. |
| `assets/img/` | Images. `projects/` holds the project pictures. `card/` holds the business card: the front and seven backs, each as a `.png` and a smaller `.webp` copy. The front also has `front-icon.webp`, 240 pixels wide, for the Card icon on the phone's home screen. The portrait has two `.webp` copies as well (see "Change the portrait"). To change a card image, replace the `.png`, make a new `.webp` from it (any converter works, such as squoosh.app), and run `node tests/check.js --copies`. The checks fail until the copy matches. |
| `assets/fonts/` | The Newsreader typeface and its license. The site loads it from here, not from Google. Every page loads `newsreader.woff2` and `newsreader-italic.woff2`, which hold the characters English uses (on a phone, the home page asks for the italic only once the lock screen's clock is up); the other files hold accented letters and load only when a page shows one. |
| `tests/terminal/` | Visitor questions for the terminal and the script that checks its answers. |
| `tests/check.js` | Checks the site against the rules in this file, and sets the `?v=` codes. See "Checks" below. |
| `tests/browser/run.js` | Opens the site in a real browser and uses it like a visitor would. See "Checks" below. |
| `tests/browser/checks/` | The browser checks, by subject: `site.js` (what holds on every page), `desktop.js`, `terminal.js`, `keyboard.js`, `phone.js`, and `pages.js`. `run.js` loads them and hands each the tools it names in its first line. |
| `.well-known/security.txt` | Tells anyone who finds a security problem to use the contact page. Its `Expires` date needs moving ahead about once a year; the checks say when. |
| `tests/static.js` | Writes what comes from `content.js` into the pages as plain HTML: the services, projects, and design pieces, the portrait, the home page's lists and counts, the rotating phrase on the home and thank-you pages, and the About page's bookmarks. `tests/check.js --stamp` runs it. See "Search engines" below. |
| `tests/share.js` | Draws the link preview pictures (see "Link previews" below) and retakes the site's pictures of itself for the This website project. |
| `tests/share.drawn` | A short code for what the pictures were last drawn from. `tests/share.js` writes it; `tests/check.js` fails when the site has moved on. |
| `tests/scores.js` | Scores seven pages with Lighthouse. It only reports. See "Checks" below. |
| `tests/links-issue.sh` | Opens, adds to, or closes the one issue the weekly link check keeps. GitHub runs it after `tests/links.js`. |
| `tests/links.js` | Asks every outside address the site links to whether it is still there. GitHub runs it once a week. See "Checks" below. |
| `tests/htmlvalidate.json` | Settings for the HTML validator GitHub runs on every push. |
| `tests/fonts.py` | Makes the small font files from Google's larger ones. Needed only to change the typeface. |
| `tests/eslint.config.js` | Rules for the JavaScript linter GitHub runs on every push. |
| `tests/types/` | What TypeScript's checker needs to know to read the site's scripts: a misspelled field or a call with the wrong thing in it is reported on every push (the "lint" job). The scripts stay plain JavaScript. |
| `tests/compare.js` | Compares two folders of pictures of the site and lists the pages that look different. GitHub runs it on every push. |
| `tests/unit.js` | Tests for the small functions at the top of `site.js`, for the page parts in `home.js` and `inner.js`, for the content security policy builder, and for what the weekly link check does with its issue. `tests/check.js` runs them. |
| `tests/limits.json` | How large the script, the styles, a page, and a picture may grow, each with its reason. `tests/check.js` holds the site to them. |
| `.github/workflows/check.yml` | Tells GitHub to run the checks on every push. |
| `.githooks/` | An optional step that runs the checks before each commit on your computer. |
| `IDEAS.md` | Ideas not built yet, and a list of what has been. |
| `CLAUDE.md` | The rules every Claude Code session loads before working on the site: what the site is for, how to choose work, facts and privacy, and which checks to run. |
| `.claude/skills/` | Instructions for each kind of work (planning, copy, visual checks, accessibility, debugging, review, handoffs). `workflows` says which ones a piece of work runs, and the folder's `README.md` lists them and credits the open-source projects they are adapted from. |
| `docs/handoffs/` | Notes a session leaves for the next one. |

## Common edits

All of these are in `assets/js/content.js`, apart from what the terminal says, which is in `assets/js/answers.js`. Each list is a set of `{ ... }` entries separated by commas. Copy an existing entry, paste it where you want it to appear, and change the text.

**Add a case study.** A project gets its own page when its entry in `projects` has `study: true`. The page is named after the project ("One million households" is `one-million-households.html`), and every link to that project then goes there. To add one:

1. Copy an existing case study, and write its title, description, words, numbers, and steps by hand in the new page. The employer, years, tools, and the links to the other case studies are written in from `content.js`.
2. Add the page to `sitemap.xml`, to the `PAGES` list in `sw.js`, and to the page list at the top of `tests/browser/run.js`.
3. Run `node tests/share.js` for its link preview picture, then `node tests/check.js --stamp`.

The pictures on `this-website.html` are of the site itself (`assets/img/projects/this-website-*.webp`: the home page at 1360 by 850, and a phone at 390 by 844). Take new ones when the home page changes its look.

The checks fail when a marked project has no page, when the page's title is not the project's name, when the project's headline number is missing from it, or when the sitemap leaves it out.

**Add an example to the Before / After window.** On the Services page that window has a button per example. The first is written in `services.html`. The others come from a `demo` on a service in `content.js`:

```js
demo: { label: "Prompts",
  before: ["Write a recap email for", "today's meeting."],
  after: ["Recap in our house style:", "decisions first, then owners and", "dates. Under 150 words, no jargon."] }
```

Each side is up to four lines of 36 characters or fewer, so nothing is cut off on a phone. The checks enforce that.

**Pause motion.** "Pause motion" in the Start menu, in the phone's Menu, and in the top bar of the Not found and thank-you pages holds the rotating phrase, the orbit, the snow, and every animation still, and "Play motion" starts them again. It lasts for the visit. It is not shown to a visitor whose device already asks for reduced motion, since nothing moves for them. In the scripts, ask `still()` before moving anything, and listen for the `still` event in anything that keeps moving.

**Keyboard shortcuts.** On a computer, "Keyboard shortcuts" in the Start menu, or Ctrl and / (Command and / on a Mac), opens a list of them. The rows are in `site.js` (search for `showKeys`); add one when a shortcut is added.

**The terminal's data commands.** `select * from services` reads the real `services` and `projects` lists from `content.js` as if they were database tables, so the rows change when the lists do. `grep` searches the same lists plus the terminal's answers. `git log` prints the few commits listed under `gitlog` in `answers.js`; swap in newer ones now and then.

**The save file.** Typing `save` fills Slot 2 with the visitor's play time, achievements, and a class worked out from the visit: Speedrunner for reaching Contact within 30 seconds, Explorer for opening every page, Hacker for ten or more terminal commands, and Visitor otherwise. The rules are in `home.js` (search for `visitorClass`). "New game" in Slot 2, or `new game` in the terminal, clears the visit and reloads. Light or dark mode stays.

**Achievements.** The home page has an Achievements window (minimized in the taskbar on a computer; under "All apps" on a phone) with thirteen badges for things a visitor can do: open every page, switch the theme, type `trogdor`, and so on. Earning one shows a notice in the corner, and the save file's Slot 2 counts them. They last until the tab closes. The names and one-line descriptions are in `badges` in `content.js`. Each badge's `id` says what earns it and has to stay as it is, and its small picture is drawn in `home.js` (`PIX`), eight rows of eight squares.

**Give a project a headline number.** The phone home screen has a Projects widget. On a taller phone it shows the first projects that have a `stat`: one number and its unit, such as `stat: ["$60M+", "portfolio"]`, each 12 characters or fewer. Take the number from the resume, like every other fact.

**Change how a project works, or a question.** Both are plain HTML in `services.html`, so they are on the page before any script runs. Each step is an `<li>` in the list with the class `pmap`: the class `you` or `kw` puts it in a lane, `<em>` holds the lane's name (shown on phones, where there is one lane), and `style="--n:3"` is its row, counting from 2 because the lane headings take row 1. Each question is a `<dt>` with its answer in the `<dd>` after it. The two status lines ("8 steps", "9 answers") are typed by hand; the checks fail if the second is wrong. No prices go on this page.

**Add a project.** Add an entry to `projects`:

```js
{ name: "Project name", status: "In progress", year: "2026", stack: "Python",
  text: "One or two sentences.", link: "https://github.com/...", group: "Building now",
  image: "assets/img/projects/project-name.webp", alt: "What the picture shows.", credit: "One line under the picture." },
```

`name` and `text` are required, and so is something to look at: a picture or a figure. The checks fail without one, so the page never shows an empty box.

- A picture: put a `.webp` in `assets/img/projects/`, name it in `image`, and describe it in `alt` for people who cannot see it. `credit` is an optional line under it. Use a real screen grab or a chart the project made. The picture opens at full size when clicked.
- A figure, for work with nothing to photograph: leave `image` as `""` and add `fig`. Three kinds are drawn from plain numbers and words: `{ kind: "stats", items: [{ value: "12", label: "tested prompts" }] }` (up to three numbers), `{ kind: "change", label: "Median time to transfer a case", unit: "business days", before: 13, after: 8 }` (two bars drawn to scale), and `{ kind: "steps", label: "How it works", items: ["First", "Then", "Last"] }` (two to four steps).

The order of the list is the order on the page, and the first project is the one a visitor sees on arrival. `group` puts a project under a heading in the list: "Work", "Building now", or "Data science". Without `link` the page says a link is coming. For work that will never have a public link, add `note: "Internal work, so there is nothing public to link."` and the page shows that instead. Either way the page offers "Ask about this project", which opens Contact with the project's name as the subject. Only link to something a stranger can open: an app behind a login gets a `note`, not a `link`.

**Add a design piece.** Put the image in `assets/img/design/` (make the folder if it is not there; the business card's pictures live in `assets/img/card/`), then add an entry to `design`:

```js
{ title: "Client or piece name", type: "Logos", image: "assets/img/design/piece.webp", w: 1200, h: 900,
  alt: "What the picture shows.", note: "A sentence or two shown when the piece is opened." },
```

`w` and `h` are the picture's size in pixels, so each piece is shown whole at its own shape. Save the image without location or device data. Only Kwame chooses which pieces go in. `alt` says what it shows for people who cannot see it. `type` is the filter the piece appears under. With one type the filter buttons are left off; a second type brings them back, and each filter has its own address to share: `design.html?type=logos` opens the page with Logos already picked. The gallery holds real work only: the checks fail on a piece titled as a placeholder or a stand-in. The business card's front and seven backs are the same files the home page's card uses, in `assets/img/card/`. The first six pieces also appear, small, in the home page's Design work window.

**Add an organization.** Add an entry to `champions`:

```js
{ name: "Organization name", url: "https://example.org/" },
```

**Add or change a service.** Edit `services`. `includes` is the short list shown when the service is opened. `asks` is optional: words and short phrases a visitor might type for that service ("messy spreadsheet"), so the terminal answers with it. `proof` is optional too: the exact name of a project that shows the same kind of work. The opened service then says "Related work" with a link to that project and its headline number.

**Change the rotating phrase.** Edit `phrases`.

**Add the portrait.** Put the photo in `assets/img/` and set `portrait: "assets/img/portrait.jpg"`. It appears on the home and About pages. A 4:5 crop at about 1000 by 1250 pixels works well. Then make its two small copies (next paragraph), or set `portraitCopies: []` to use the photo alone.

**Pick the four home-page projects.** On a computer the home page has a Projects window under the name. Edit `homeProjects` with the exact names from `projects`, in order. If a name doesn't match, the first four projects show instead. On a tall screen the window sits above the Message window. On a laptop there is room under the name for one of them, so Message becomes a small window beside the portrait, and Projects shows three rows when four do not fit (about 700 pixels tall and under). Where the screen is also too narrow for the small Message (about 1100 by 620), Projects is put away until Message is minimized.

**Pick the four home-page services.** Edit `homeServices` with the exact names from `services`, in order. If a name doesn't match, the first four services show instead.

**Change the swatch colors.** Edit `var colors` in `assets/js/home.js`. Each entry is `["#hexcode", "Name"]`.

**Change the portrait.** Replace `assets/img/portrait.jpg` with a new photo of the same name, with location data removed. Then remake its two small copies, which are what visitors download: `assets/img/portrait.webp` at the photo's full size and `assets/img/portrait-480.webp` at 480 pixels wide. Any converter works, such as squoosh.app, at a quality near 80. If the full size is no longer 938 pixels wide, update the `width` beside it in `portraitCopies` in `content.js`. Then run `node tests/check.js --copies`. The checks fail until the copies match, so an old photo cannot stay up by accident. If you rename the small copy, change the `preload` line for it near the top of `index.html` too (the checks say so if you forget). Visitors see the new photo within about ten minutes, which is how long GitHub lets browsers keep an image.

**Add a terminal answer.** Add an entry to `facts`. When a visitor's question matches the `keys`, the terminal prints `a`. The comment above `facts` in `answers.js` explains scoring, weak keys (`~now`), and `topic`, the phrase the dead-end reply suggests:

```js
{ id: "hobbies", keys: ["hobby", "weekend"], a: "Kwame draws and bakes." },
```

**Add or change a one-line command.** A command that always prints the same thing is an entry in `replies` in `answers.js`: `type` lists what a visitor may type, in lowercase, and `say` is what the terminal prints. Add it to "Every terminal command" below too. A command that does something, or answers differently each time, is code in `home.js`.

**Test the terminal's answers.** `tests/terminal/questions.txt` lists visitor questions and the `id` of the fact that should answer each one. Run `node tests/terminal/run.js` to see which ones miss or get the wrong answer, or `node tests/terminal/run.js "your question"` to try one. The questions the Services page answers under "Questions" are hand-written in `services.html`, and the terminal answers the same ones from `facts`, in its own voice. Change an answer in both places. `node tests/check.js` fails when the page asks a question that the list does not hold.

**Change the terminal's question buttons.** On phones the terminal shows a row of questions to tap, so nobody has to type on a small keyboard. Tablets and computers do not show it. Edit `asks`. Each one must get a real answer; the test script checks.

**The terminal's keyboard on phones.** On a phone the terminal draws its own keyboard inside its sheet, so the phone's keyboard never slides up over the page. The keyboard is already open when the terminal opens, so there is nothing to tap first and the sheet does not change height afterward. Its bottom row has an up arrow (the last command, then the one before) and a tab key (finish the word). The question mark is on the numbers layer. The keyboard button at the end of the prompt line switches to the phone's keyboard for anyone who prefers it. The keys are the `layers` list in `assets/js/home.js`.

**The phone's Control Center.** On the phone home screen, pulling down from the top right corner opens a small panel: dark mode, snow, lock, the terminal, and the accent colors. Everything in it can also be reached another way (the Menu, the lock button, Swatches, the terminal), so nobody needs to know the gesture. To add or remove a tile, search `assets/js/home.js` for `Control Center`.

**Moving between pages.** In browsers that support it (Chrome, Edge, and Safari), pages fade into each other instead of flashing. On a computer, the Site window on the home page grows into the main window of the page being opened, and shrinks back on the way home. For that to work, each inner page needs exactly one window without an `aria-label`: its main one. The checks count them.

**Moving windows without a mouse.** On a computer, Tab to a window's × button, then hold Shift and press the arrow keys. The window moves a step each press and cannot leave the desktop. The × button's tooltip says so, and so does `help --all`.

**Show desktop.** On a computer, the small screen button at the far right of the taskbar minimizes every open window at once. Clicking it again brings back the ones it put away.

**More contrast.** When a visitor's device is set to increase contrast, the gray text and thin lines get stronger by themselves. The rules are near the end of `assets/css/site.css` under "More contrast". A Windows contrast theme (forced colors) is a separate case: it replaces every background, so the states the site marks with its accent color (the current page, project, service, tab, and filter) take the system's highlight colors instead. Those rules are the last block in the file, "Forced colors", and must stay last. `home.css` loads after them, so a home page rule that gives the accent background to something current needs its own line for a contrast theme.

**Printing.** Any page can be printed or saved as a PDF and comes out as a plain document on white: the words and pictures without the menus, the toys, or the terminal. About, the page most likely to be printed, comes out as three sheets (on Letter and on A4) across the full width with the portrait beside the opening words, and Projects sets each picture beside its words. A case study prints as one document on two sheets. The rules are in `assets/css/print.css`, which every page loads with `media="print"`.

**The phone's App Library.** On the phone home screen, "All apps" beside the Extras label opens a list of everything: the pages, the extras, and the hidden terminal commands a visitor has found during this visit. The hidden ones come from `secrets` in `answers.js`, so adding a command there adds it here. Ones not found yet show only as a count.

**The phone's Maps app.** Listed in the App Library. It shows a sketch of the Los Angeles coast, the time there, and the answer about remote work from `facts` in `answers.js` (the entry with `id: "remote"`). Edit that answer and Maps changes with it.

**The phone's lock screen.** A first visit on a phone starts locked. Tapping a notification opens it, swiping one sideways clears it, and swiping up from the bottom unlocks. Cleared notifications return the next time the phone locks. The notifications are built from `content.js`: the portrait, the services, and the projects.

**Add a terminal hint.** Edit `tips` (lines like "Try: fig") or `secrets` (what `cat .secrets` lists).

**Add a terminal command.** New commands are code, in `assets/js/home.js`, under "Hidden commands, in groups". Each group is a function named for what it holds (`shellCommands`, `dataCommands`, `smallCommands`, and so on). Add a line to the group it belongs with:

```js
if (v === "hello") { say("Hi there."); return true; }
```

`v` is what the visitor typed, in lowercase. Put `\n` in the text for a line break.

### Every terminal command

Built in: `help`, `help --all` (also `man` and `commands`: every built-in command, grouped, and no hidden one), `ls`, `ls -a`, `clear`, `cat .secrets` and `cat humans.txt` (also `less`, `more`, `head`, `tail`, `bat`), `open` or `cd` plus a page name or a case study's (`open this-website`) (`open contact`), `pwd`, `date` (or `time`), `cal` (or `calendar`), `tree`, `ls projects`, `cat projects/` plus a project name (`cat projects/queue-tip`), `theme dark` and `theme light` (also `dark mode`, `light mode`; `theme` alone says which is on), `env` (or `printenv`), `echo`, `card` (or `business card`), `color` plus a swatch name or any light color (`color sky`, `color #ff9ecf`, `color reset`), `achievements` (the hidden commands this visitor has found, out of the `secrets` list), `secret` (or `hint`: one line from `tips`, a different one each time), `history` (what was typed this visit, numbered), `!!` (run the last command again), `!3` (run the third), `nano`, `vim`, `exit`, `quit`, `logout` (also `bye`, `goodbye`, and `see you later`), `controls` (also `control center` and `settings`: on a phone it opens the Control Center). The up and down arrow keys walk back through what was typed, and Tab finishes a command, a page name, or a file name (hidden commands only once the visitor has found them). Any question that matches a `facts` key also works. Each service can also be asked about by name ("what's included in spreadsheet cleanup"); those answers are built from the `services` list, so editing a service updates its answer.

`achievements` also opens the Achievements window. Data commands: `select ... from services` or `projects` (with `where`, `like`, `order by`, `limit`, and `count(*)`), `show tables`, `describe services`, `drop table` (refused), `grep` plus a word (searches the services, projects, and answers), `df` or `data` (a small table of the visit), `git log`, and `git status`. `save` fills Slot 2 of the save file and names a class (Visitor, Hacker, Explorer, or Speedrunner); `new game` clears everything the site remembers about the visit and starts over. Hidden: `sudo` plus anything (refused, then a notice in the corner), `sprint` (a 60-second countdown in the taskbar, or in a notice on a phone), `ping kwame`, `traceroute kwame`, `gantt`, `risk register`, `retro`, `process groups` (or `pmbok`), `critical path`, `sl`, `plugh`, `cowsay` plus words, `8ball` plus a question, `hack`, `write kwame` plus a message (opens the contact page with the message filled in), `please` before or after a short command, `curl kwametaylor.github.io/resume` (also `cat resume.txt`; prints the short text resume in `resume` in `answers.js`), `shutdown` (also `poweroff`, `halt`; a black screen, then "It's now safe to turn off your computer," and any key or a click starts the site again), `top`, `roll` plus dice (`roll d20`, `roll 3d6+2`), `scope creep`, `neofetch` (also `fastfetch`, `screenfetch`), `weather`, `git blame`, `ssh kwame@la`, `npm install kwame` (or `npm i kwame`), `pip install kwame`, `make`, `rm` plus a page name, `42` (or `the answer`), `hello world`, `fibonacci` (or `fib`, and the misspelling `fibbonaci`), `standup`, `raci`, `zelda`, `easter` (or `easter egg`), `konami` (or `konami code`), `earthseed`, `confetti` (also `party`, `new year`, `happy new year`), `fig` (or `figure`), `rickroll`, `draw`, `save`, `kern`, `comic sans` (then `y` or `n`; `serif` undoes it), `coffee` (also `brew`, `make coffee`), `check email`, `rm -rf /`, `sudo hire kwame`, `xyzzy`, `fizzbuzz`, `motherlode`, `rosebud`, `kaching`, `dysentery`, `oregon trail`, `ford the river`, `caulk the wagon`, `its time to duel`, `trogdor` (or `burninate`), `homestar`, `homsar`, `strong bad`, `sbemail`, `the cheat`, `fhqwhgads`, `everybody everybody`, `consummate v`, `afrofuturism`, `sun ra`, `octavia`, `parable`, `snow` (and `snow off`).

Not typed: the Konami code (up up down down left right left right B A) anywhere on the page.

## Contact form

On a phone the form reads as a message thread. Kwame's first bubble is in `contact.html`, written there by `tests/static.js`, so the page does not jump when the scripts arrive. A visitor who comes from a service gets a second bubble, added by `inner.js`.

GitHub Pages cannot receive form submissions, so the form posts to a form service. [Formspree](https://formspree.io) has a free tier and is what the form is written for.

1. Create a Formspree account with the address messages should go to.
2. Create a form. Formspree gives it an address like `https://formspree.io/f/abcdwxyz`.
3. Paste that address into `formEndpoint` in `assets/js/content.js`.
4. Send a test message from the live site and confirm it arrives.

The form address is safe to publish. It does not reveal the email address behind it. The form includes a hidden field that catches most automated spam.

## Writing style

These apply to everything on the site and in this repository, including commit messages.

- US spelling: color, behavior, organization.
- Oxford comma in every list of three or more: "programs, data, and design."
- No em dashes and no emojis in site copy.
- Refer to Kwame by name or with they/them.
- After an arrow such as →, ↗, or ↓, add `&#xFE0E;` so phones don't show it as an emoji.

## Before committing

This repository is public, including its history.

- Do not put an email address, phone number, or home address anywhere in it.
- Do not commit keys, tokens, or passwords.
- Remove location and device data from photos before adding them. On most phones, sharing a photo with location turned off does this; `exiftool -all= photo.jpg` does it on a computer.

## Checks

One command checks the site against the rules above. It needs Node and nothing else.

```
node tests/check.js
```

It looks for:

- Em dashes, emojis, and arrows missing `&#xFE0E;` in the pages and the scripts. The last name anywhere but in "Kwame V. Taylor", on the pages, in the scripts, or in `humans.txt`.
- Email addresses, phone numbers, street addresses, keys, and tokens anywhere in the repo. A Word file, a PDF, a spreadsheet, or any other kind of file the site does not use: a resume must never end up here, and the search for email addresses cannot read one.
- Location or device data inside any image, and a business card image or portrait whose small `.webp` copy was made from an older version of it.
- Mistakes in `content.js` and `answers.js`: a project with no name or text, a service on the home page that does not match a service, a fact with no answer, an image that is not in the repo.
- Pages with out-of-date `?v=` codes, links to files that do not exist, a theme script that differs from the other pages, or a page missing from `sw.js`.
- A small function at the top of `site.js` (`slug`, `esc`, `num`, `edits`, `openLinks`) that gives a different answer than `tests/unit.js` expects, a value written into a single-quoted attribute (which `esc` does not protect), and a content security policy that allows more than it should.
- A rule in a stylesheet that opens inside another rule, or a brace that never closes. (An edit dropped into the middle of a rule breaks it without any other sign.)
- A class or id styled in a stylesheet that no page or script uses, and a page that loads a stylesheet it has no use for.
- A text size that is not on the list in `tests/limits.json` (`textSizes`). The three sizes that grow with the window and have names (`--t-row`, `--t-sub`, `--t-big`) are at the top of `site.css`.
- A script, stylesheet, page, or picture larger than its limit in `tests/limits.json`, and a layout breakpoint asked for in more than one place in `site.js` or at all in `home.js` or `inner.js`, a page that loads a script or a stylesheet it does not use, and a shared piece either of those uses that `site.js` does not hand over (`PAGE_KIT`, at the end of `site.js`). Each limit has its reason in that file. Raise one only in a commit of its own that says why.
- A `robots.txt` that keeps search engines out of a page in the sitemap or a file the pages use, or lets them into a working file or a new folder nobody has decided about.
- A page description under 70 or over 160 characters, or a title over 70: search results cut off the rest. Two pages with the same one, or a shared link that shows a different one.
- A file named in the README, `CLAUDE.md`, a skill, or a comment that does not exist, and a list said to be in `content.js` when it is in `answers.js`, or the other way around. Handoffs and `IDEAS.md` are left out, since they record what was true on their day.
- Skills in `.claude/skills/` with no name or description, a skill the `workflows` router or the folder's list never mentions, a router row that names a skill that does not exist, and a `CLAUDE.md` longer than 90 lines.

Each problem is listed with its file and line and what to do about it. The address and phone checks are pattern matches, so they can miss an unusual format: still read what you are adding.

A second script opens the site in a real browser and uses it: every page on a computer, a phone, and a tablet in light and dark, the terminal, the windows, the phone's lock screen and apps, the contact form, the snow, and opening the site with no signal. It never contacts the real contact form or any other site. It needs Playwright, which is installed once and is not part of the site:

```
npm install --no-save playwright
npx playwright install chromium
node tests/browser/run.js
```

`node tests/browser/run.js --jobs 8` runs eight checks at a time and takes about a minute; one at a time takes about seven. A check that fails among others is run again by itself at the end, since a few checks measure time, and the line says so. GitHub's three browser jobs run eight at a time. Between steps the checks wait with `settle(page, 600)`, which goes on as soon as everything due in that time has happened (timers, animations, scrolling, loading) and waits longer on a slow machine. To run part of it, add a word from a check's name: `node tests/browser/run.js phone`. On a computer it runs in Chrome's engine. GitHub runs it a second time in WebKit, the engine Safari and every iPhone browser use (the "safari" job; to do the same at home, `npx playwright install webkit`, then `BROWSER=webkit node tests/browser/run.js`). That job only reports and cannot mark a commit as failed. One check, the Control Center swipe, is skipped there because it needs Chrome's touch input. WebKit on GitHub's Linux machines is close to Safari and is not Safari: a real iPhone still needs a look by hand. The "firefox" job runs them a third time in Firefox, and only reports too. Playwright's Firefox cannot act as a phone beyond its size and its touch screen, so the phone checks there are narrow windows.

To see how every page looks without opening each one, add `--shots`: `node tests/browser/run.js --shots` saves about 100 pictures into `tests/browser/shots/`, one for every page at every size in light and dark, plus the lock screen, the App Library, Maps, and the snow. Git ignores that folder.

GitHub runs all of this, plus the terminal's test questions, on every push (`.github/workflows/check.yml`). A red X next to a commit means something failed; click it to read the list. The checks only read the repo. They never change it. Each run also keeps its set of pictures for 14 days: open the run on the Actions tab and download `pictures-of-every-page` at the bottom.

Two more things run on GitHub. Every push, an HTML validator reads every page (the "markup" job; report only, like the Safari job). To run it at home: `npm install --no-save html-validate`, then `npx html-validate --config tests/htmlvalidate.json *.html`. A JavaScript linter reads the scripts and the tests the same way (the "lint" job; report only): `npm install --no-save eslint@9 @eslint/js@9 globals`, then `npx eslint -c tests/eslint.config.js assets/js tests sw.js`. The same job checks the scripts against the shapes written in `content.js`: `npx -y -p typescript@5 tsc -p tests/types`. A newer push to a branch stops the checks still running for the older one. And once a week `node tests/links.js` asks every outside address the site links to whether it is still there (`.github/workflows/links.yml`). A link that is gone fails that run and opens an issue in the repository named "A link on the site is gone", with the address and where the site uses it (`tests/links-issue.sh`). If the issue is already open, the new list is added to it as a comment, and the first week nothing is gone the issue closes by itself. Sites that refuse robots, such as LinkedIn, are listed as "could not tell" and do not fail it. It never touches the contact form's address.

Every push, GitHub also takes a picture of every page at every size and compares it with the same picture from the last push that was checked to the end (the "pictures" job; report only). The run's summary page lists the pages that look different, and "pictures-that-changed" at the bottom of that page holds each one before and after, side by side, with the changed area outlined. A changed picture is a thing to look at, not a failure. To do the same at home: `node tests/browser/run.js --pictures /tmp/now`, then `SITE_ROOT=<a checkout of main> node tests/browser/run.js --pictures /tmp/main`, then `node tests/compare.js /tmp/main /tmp/now /tmp/changed`. The pictures are taken with motion reduced and chance fixed, so the same site gives the same pictures.

A third script, `node tests/scores.js`, scores seven pages with Lighthouse, Google's page audit, served over HTTP/2 as GitHub Pages serves them, and as a slow phone on a slow connection would see them: performance, accessibility, best practices, and search, each out of 100. GitHub runs it on every push and writes the table on the run's summary page (Actions tab, then the run). The script sends pages, styles, and scripts compressed, the way GitHub Pages does, so the numbers match what visitors get. Each page is scored three times and the middle performance score is reported, because a single run on a shared machine can be 20 points off; when a page comes in under 97, the timings behind the score are listed under the table. It only reports and never fails a push, because the performance number moves between runs, and GitHub's machines score it about ten points lower than a laptop does. The other three should stay at 100; if one drops, the script lists what to look at.

To run the checks before every commit on your computer, turn on the hook once:

```
git config core.hooksPath .githooks
```

## The content security policy

Every page's head carries a content security policy: a line that tells the browser what the page may load and where it may send things. Scripts come only from this site's own files, plus the one short script in each page's head. Requests go only to this site and to the contact form's service. The only outside frame is the video player. So a script that got into a page some other way (a browser extension gone wrong, a mistake in a later change) is refused and cannot send anything anywhere.

`node tests/check.js --stamp` writes the policy into every page, and `node tests/check.js` fails when a page's copy is out of date. The policy is built in `tests/static.js`, with a comment for each part. What this means when changing the site:

- Do not write a script into a tag (`onclick="..."`). Add a listener in `site.js`. The check refuses the tag.
- A new outside service (an analytics script, a font host, another embed) needs its address added to the policy in `tests/static.js`, then `--stamp`. Until then the browser refuses it, and the browser checks fail and say what was refused.
- Changing the contact form's address in `content.js` needs only `--stamp`.

The browser checks listen for anything the policy refuses, on every page of every check, and fail the run if there is one.

## Link previews

When a page is shared on LinkedIn or in a message, the preview uses that page's title and description and its own picture from `assets/img/share/`: `home.jpg`, `services.jpg`, `projects.jpg`, `design.jpg`, `about.jpg`, `contact.jpg`, and one for each case study, each 1200 by 630. The pictures are drawn by a script, `node tests/share.js`, from `content.js` (the first few services and projects, and the portrait). Run it again after changing those, then commit the new pictures; `node tests/check.js` fails until the pictures match the site. The words on each card are in the `CARDS` list at the top of that script. Sites that show previews keep their own copy for days, so a new picture takes a while to appear; LinkedIn's Post Inspector fetches a fresh one on request. `sitemap.xml` lists the pages for search engines: add a line there when a page is added.

## Search engines

The home page carries a short description of Kwame for search engines (name, title, city, LinkedIn, and GitHub) in a `<script type="application/ld+json">` line near the top of `index.html`. If the title or the links change, change them there too. The About page carries the same description as a profile page (`ProfilePage`), copied from the home page's line by `node tests/check.js --stamp`, so it needs nothing. The services page builds its own description from the `services` list in `content.js`, and each case study is described as an article by Kwame, so they need nothing.

The words on Services, Projects, and Design come from `content.js`, and a reader that runs no scripts (some search engines, link preview readers, a visitor whose script fails to load) would see none of them. So `tests/static.js` writes the same lists into those pages as plain HTML, along with the home page's portrait, services, counts, and design thumbnails and the About page's portrait and bookmarks, between pairs of comments like `<!--static:rows-->` and `<!--/static:rows-->`. `node tests/check.js --stamp` rewrites those parts from `content.js`, and `node tests/check.js` fails when one is out of date, so after any edit to `content.js` the stamp is all it takes. Never edit between the comments by hand. `home.js` and `inner.js` build the same thing in the browser, with the same functions: how a service row, a project, or a gallery tile is drawn is written once, under "Page parts" in those two files, and `tests/static.js` runs it from there. Change it there, then stamp.

**Without scripts.** Every page's first script, the one line in the `<head>`, puts the class `js` on the `<html>` element. When it has not run, the styles under "Without scripts" in `site.css` (and, for its windows' places, in `home.css`) put away what only a script can work (the terminal, the taskbar, the theme button, the minimize buttons), and a phone keeps a row of links in its bar, because its Menu button, home screen, and tab bar are all drawn by script. That same first script listens for any of the site's script files failing to load and takes the class off again, and `site.js` does the same if the content is missing, so a visitor on a bad connection gets the same plain page. The styles that show the plain page (every service with what it includes, every project, the note on each design piece) are in that same section, not in `<noscript>` tags, which a failed script would not reach. The contact form's address is written into `contact.html` from `formEndpoint`, so the form sends by itself when no script is there; with scripts, `site.js` sends it and stays on the site. Something new that needs a script to work should be hidden the same way. A button that must stay on show for its words or its picture (a Services row, the card's flip, a gallery tile) is made unseen and its contents seen again, which takes it out of the keyboard's path.

**A first visit on a phone.** The same line in the `<head>` adds the class `prelock` on a phone that has not been unlocked this visit. It does so on every page, since the line is the same everywhere, and only the home page's styles use it: they show the lock screen's plain ground until `home.js` has drawn the lock screen, so the name card does not flash by first. The class stays until the page has loaded or the visitor unlocks, because it also keeps the browser from fetching the italic font (97 KB) ahead of the lock screen's clock, which has no italics. The line takes the class off by itself after three seconds, in case `home.js` never runs. The line is the same on every page, and `node tests/check.js` holds it so.

## Snow

From December 22 through 29, Los Angeles time, it snows on the home page. The background turns the pale blue of a winter sky (deep blue in dark mode) so the snow shows up as white, flakes of different sizes fall in front of the page, and a mound of snow builds on top of each window and along the taskbar. On a phone the mounds sit on the widgets, the dock, and the lock screen's notifications. The flakes never block a click or a tap. Visitors who ask for reduced motion get the mounds and flakes that hang still. The other pages stay clear so they are easy to read. To see it on any other day, type `snow` in the terminal, and `snow off` to stop it. The dates are in `assets/js/home.js`: search for `snow(true)`. The colors are in `assets/css/home.css`: search for `body.snowing`.

## Confetti

On December 31 and January 1, Los Angeles time, the home page throws confetti once per visit: paper in the six accent colors plus black, falling from the top for about eight seconds, then gone. It never blocks a click or a tap. Visitors who ask for reduced motion get none. To see it on any other day, type `confetti` in the terminal. The dates are in `assets/js/home.js`: search for `newYear`.

## Offline

After one visit, the site opens with no signal: every page, the terminal, the fonts, and the portrait. This matters most for people who add the site to their phone's home screen. The work is done by `sw.js`, a small script the browser keeps beside the site.

- With a connection, visitors always get the newest version. The saved copy is only used when the network fails or takes more than five seconds.
- With no signal, a page that was never saved shows `offline.html`, and it reloads by itself when the connection comes back. It carries the same small terminal as the Not found page, so questions still get answers.
- The contact form needs a connection. It already says so and keeps the message.
- It only runs on the live site, never on a preview on your computer.

When you add a page, add it to the `PAGES` list at the top of `sw.js`. The checks remind you if you forget.

`node tests/check.js --stamp` names the saved set after everything in it: pages, styles, and scripts. When any of them changes, each visitor's browser saves a whole new set and drops the old one, so old pages never meet new scripts. That is why `--stamp` is needed after editing a page too, and the checks fail without it.

To switch it off for everyone, replace the whole of `sw.js` with the two lines below and leave the file in place for a few weeks, so that browsers that already have it pick up the change. Then remove the `serviceWorker` lines near the end of `assets/js/site.js`.

```
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (n) { return Promise.all(n.map(function (k) { return caches.delete(k); })); }).then(function () { return self.registration.unregister(); })); });
```

## Light and dark

The site follows the visitor's device setting and has a switch in the menu bar. Both sets of colors are at the top of `assets/css/site.css`.

## Previewing locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## After an update

Each page loads its stylesheet and scripts with `?v=` and a short code on the end, for example `assets/css/site.css?v=3f9a1c2e`. Browsers cache files by their full address, so a new code makes every visitor fetch the new version instead of an old copy.

After editing the stylesheet or any file in `assets/js/`, run this once and commit the pages it changes:

```
node tests/check.js --stamp
```

It sets each code from the contents of the file it points to, so a code changes exactly when its file does. If you forget, the checks say so. Editing on github.com with no computer at hand? Change the codes by hand to anything new, as before; the check will ask for a stamp, and the site will still work.
