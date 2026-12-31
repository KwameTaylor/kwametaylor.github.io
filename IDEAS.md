# Ideas

A backlog of things that could be fun to add to the site, plus cleanup and maintenance work. Ideas are grouped loosely and roughly ordered from small to large within each group. Pick freely. Ideas that have been built are taken out of the lists and noted under "Built" at the bottom, along with whatever is left of each.

The site already has a strong identity: a draggable desktop with windows, a terminal full of eggs (Homestar Runner, Oregon Trail, Afrofuturism, The Sims cheats), a save file, swatches, a business card that flips, and a phone lock screen. Most ideas below lean into that rather than adding something that feels bolted on.

---

## Terminal commands

The terminal is the most-loved part of the site, so it gets the longest list.

- `kwamesay` with a small ASCII Kwame. (`cowsay` is built.)
- `fortune` pulls a random line from a list of quotes Kwame likes (Octavia Butler, Sun Ra, Audre Lorde, Assata Shakur, a PMBOK joke).
- `ps aux | grep motivation`
- `matrix` fills the terminal (or the whole desk) with falling glyphs in the accent color for five seconds.
- `reboot` replays the site's boot sequence (see "Boot screen" below).
- `python` opens a fake REPL prompt `>>>` that responds to `import this` with a custom Zen of Kwame, and `exit()` goes back.
- `import antigravity` does the XKCD thing: every window gently floats upward for a few seconds.
- 'xkcd' opens a random XKCD comic
- 'mandelbrot' creates an ASCII fractal (see: https://pastebin.com/xmeSS26u)
- `apex` prints a tiny Salesforce joke.
- `pmp quiz` asks a random PMP exam question with four choices. (`process groups` prints the five groups. Plain `pmp` still answers with Kwame's certification, since that is what a hiring manager typing it wants.)
- `regex` lets visitors test a regex against the rotating phrases list.
- `ascii` converts whatever follows into big block letters.
- `font` cycles through the alternate fonts (the comic sans egg already exists; add `font mono`, `font serif`, `font wingdings` with a quick revert).
- `fig 3` opens a specific figure on the card back.
- `afk` dims the desktop until the visitor moves the mouse.
- `lofi` opens a window with a lofi stream embed (youtube-nocookie, like the rickroll window).
- `yugioh` or `duel` ties into Duel Magician: draws a random card name and prints its ASCII frame. `its time to duel` already exists, so chain off it.
- `rom hack` prints a fake ROM header with patch notes.
- `hesoyam` (GTA) fills a fake health and money bar in the save file.
- `simcity` or `sims` cheats already partly exist (`motherlode`, `rosebud`, `kaching`). Add `move_objects on`, which lets visitors drag the hero text and taskbar clock too.
- `freeallcharacters`, `whatisthematrix`, and other Sims cheats.
- `link` prints "Hyah!" and opens a random project link.
- `pokemon` asks "Who's that program manager?" with an ASCII silhouette that reveals Kwame.
- `tamagotchi` opens a small window with a pet that needs feeding (see "Desktop toys").
- More Homestar Runner: `teen girl squad`, `cheat commandos`, `the system is down` (plays a fake BSOD), `crapfest`, `jorb`, `jibblies`, `limozeen`, `dangeresque`, `peasant's quest`. The current list is already deep, so a `strong bad email` that cycles through fake emails would be the next level up.
- More Afrofuturism: `janelle monae` or `metropolis` prints "Cindi Mayweather is online.", `parliament` or `mothership` lands a small ASCII mothership on the desktop, `kindred`, `binti`, `wakanda`, `nk jemisin` or `broken earth`, `space is the place` (pairs with `sun ra`).
- `audre` or `audre lorde` prints a quote and a note about FIERCE! and the Audre Lorde Project.
- `givedirectly` could link the project page. (Typing `givedirectly` or `nlacrc` already answers with that job.)
- `cash` animates a tiny counter climbing to 1,000,000 households.
- `lgbtq` or `pride` cycles the accent color through a pride palette for the visit.
- `juneteenth`, `kwanzaa`, `black history month` print short notes, and on those dates the terminal greets visitors differently. the site palette can also change to be the Pan-African flag colors.
- A blinking block cursor instead of the native caret.
- Terminal sounds (keyclicks) behind a `sound on` toggle, off by default.
- Output that types itself out character by character for the longer eggs, skippable with Enter, and instant when reduced motion is on.
- `clear` with a sweeping wipe animation.
- Let visitors open a second terminal window (`new window` or Ctrl+N inside the terminal). Two terminals can "talk" via a `wall` command.
- `ls design` and `cat design/<piece>`, the way `ls projects` and `cat projects/<name>` work now, with `open` showing the image. (Waiting on real design pieces: the ones in `content.js` are placeholders.)
- `exit vim` prints the famous Stack Overflow view count joke.
- `brew install` responds with coffee jokes, since `brew` already maps to coffee.
- `tea` for non-coffee people. `matcha` too.
- `draw` exists; add `paint` that opens a small canvas window with the swatch colors as the palette, and a "save to slot 2" button.
- `leetcode` prints a random easy problem and a one-line Python solution.
- A tiny text adventure triggered by `adventure` set in Kwame's apartment. (`xyzzy` and `plugh` exist.)
- `zork` or `go north` starts the text adventure too.
- `wordle` opens a five-letter word game with a daily word from a themed list (PMBOK, design, and data words).
- `snake` plays snake inside the terminal using block characters. Score saves to slot 2.
- `tetris` is probably too far; `breakout` where the bricks are the desktop windows is a fun alternative (see "Desktop toys").
- `horoscope` with a sign returns a project management horoscope.
- `joke` prints a data or PM joke.
- `pun` prints a design pun.
- `lorem` prints lorem ipsum, then `kwame ipsum` prints lorem in Kwame's voice using words from the site.
- `kanban` generates a fun kanban board.
- `dial up` unlocks a theme.
- Most important item of this section: keep the terminal good at answering real questions about Kwame. The first big pass is built (see "Built"). What is left: the questions listed at the bottom of `tests/terminal/questions.txt` under "Questions nobody has written an answer for yet" need answers from Kwame, and every new way a visitor phrases something belongs in that file.

## Desktop toys and windows

- A boot screen on first visit per session: a BIOS-style text block ("Kwame BIOS v2026, Memory test: 8+ years OK, Detecting PMP... found"), skippable with any key, disabled under reduced motion, shown at most once per session.
- A screensaver after two minutes idle on desktop: Nyan cat, starfield, a bouncing "Kwame V. Taylor" logo that changes to the accent color when it hits a corner, or the 3D pipes idea in the accent color.
- Builds on desktop icons: A Recycle Bin icon on the desktop. Drag a desktop icon onto it to close/remove it. Open it to see "Deleted" items like "first_draft_logo_v17_final_FINAL.ai" and "spreadsheet_before_cleanup.xlsx". Empty it with a crumple sound.
- Desktop icons (double-click to open), for something other than the pages on the site (as there are already many ways to navigate the pages) , arranged on a grid, with right-click "Open," "Rename" (fake), and "Properties." One option are bookmarks that are distinguished from the ones on the About page, including maybe open linking to Github.com with the Github mascot as its icon.
- A right-click context menu on the desktop: "New folder" (adds a folder named "New folder (3)" that lasts for the visit), "Change wallpaper," "Arrange windows," "Refresh," and perhaps "About this site."
- Wallpaper picker: solid accent, a subtle grid, a starfield for the Afrofuturism theme, a paper texture, a photo of LA. Saved per session like the accent.
- A Minesweeper-style game with the mines replaced by "scope creep" and flags as "change requests." Original art, different name, like "Scope Sweeper."
- A Paint window (see `paint` above), only opened by the terminal command.
- A Clock window with world clocks for cities in the GiveDirectly countries, since Kwame worked across 8 countries.
- A Music player window ("Kwame FM") with a short curated tracklist and a fake equalizer animation, linking out to Spotify. Afrofuturist picks: Sun Ra, Parliament, Janelle Monáe, Flying Lotus, Shabazz Palaces.
- A Guestbook page. Static site, so it'd need a service (Formspree already exists; a "sign the guestbook" form that posts to Formspree with a different form, and Kwame manually adds approved entries to `content.js`). Classic 90s homepage energy.
- A hit counter in the taskbar or on the Guestbook page with the old odometer digits circa 90s/early 2000s. Real via a free counter service.
- An "Under construction" GIF-style banner that appears only on the Design page, drawn in CSS so there's no actual GIF.
- A Webring bar in the footer linking to friends' sites, if Kwame has any. Prev / Random / Next.
- Window physics toy: toggle gravity so all windows fall to the taskbar and stack, then throw them around. Pairs with `import antigravity`.
- Desktop pets that walk along the top edges of windows (an original small sprite, like a cat or a tiny Kwame).
- A "Do not disturb" toggle (crescent moon icon) in the taskbar that pauses the rotating phrase and animations and disables the auto-play on the rickroll video.
- A Control Panel window that gathers settings in one place: theme, accent, wallpaper, sound, reduced motion override, font, and "Reset everything."
- A taskbar tray with tiny icons: Wi-Fi (always full), volume (toggles sound), battery (drains as the visitor spends time on the site, charges while they visit Contact page, showing a lighting icon on the battery).
- A pop-up 'ad' with a circa-90s or early 2000s joke (doesn't necessarily have to be on the homepage).
- By using the save slot feature, it also saves the user's settings for their next visit.

## Achievements

- Keeping achievements across visits with localStorage, opt-in. (The window, the thirteen badges, their pixel pictures, and the percentage in Slot 2 are built, see Built. They last for one visit.)
- Unlocking all achievements reveals a secret page or a "true ending" message from Kwame.
- A sound with the toast when an achievement unlocks, if sound is on. (The toast is built. The site has no sound yet.)
- Achievement-gated cosmetics: unlock a secret accent color (perhaps with a texture) or a secret wallpaper.

## Save file

- A slot 3 that's "corrupted" with glitchy text. Typing `fsck` in the terminal repairs it and reveals a hidden fact.
- "Load game" button that restores the visitor's last window layout.

## Phone

- Notification grouping on the lock screen. (Swipe to dismiss is built. Each of the four notifications comes from a different app, so there is nothing to group until there are more of them.)
- A Photos app showing the design work as a grid with the same pinch-to-zoom behavior as the native app. (Where new apps go: the home screen fits one screen exactly on common small phones, 375 by 667 and 390 by 664, with the four Extras icons it has. A fifth icon adds a row and makes it scroll. New apps can be listed in the App Library without an icon on the home screen, the way Maps is.)
- Home screen wallpaper matching the desktop wallpaper picker.
- Dark mode lock screen photo/wallpaper vs. light mode lock screen photo/wallpaper.
- A real landscape version of the phone home screen. A phone held sideways now gets tidy stacked windows instead of a pile, but the widget home screen itself is still portrait only.
- Give tablets the terminal's own on-screen keyboard too. Phones have it; tablets still get the system keyboard. It needs its own layout: on a tablet the terminal is a window in the page (about 300px wide when the tablet is sideways), not the full-width sheet the phone keyboard was drawn for.

## Content and pages

- The "One million households" description was drafted from facts already on the site and needs a read from Kwame. (The other project descriptions now come from the resume, see Built.)
- More project pictures. (Every project now shows a real picture or a drawn figure, see Built. Queue Tip has screens of the app running on made-up data. Still open: a short looping video for Queue Tip, and real screens for Duel Magician and the Resume Tailoring Pipeline once they have something to show.)
- A case study page per major project with problem, approach, outcome, and numbers. (The five work projects are on the Projects page as short entries, each with its numbers drawn as a figure, see Built. A full page each is not built: the resume gives one or two sentences a project, which is not enough for a page without inventing detail. Kwame's own notes on each project would make these possible.)
- A "Now" page (nownownow.com style): what Kwame is working on, reading, listening to, and playing this month.
- A Testimonials section with quotes from clients and colleagues (with permission).
- Pricing guidance or "starting at" ranges for services, or a simple "Book a 20-minute call" link via a scheduling service.
- A Blog page for short posts. Markdown files rendered client side with a tiny parser, or hand-written HTML to keep the no-build rule.
- Expand `facts` with more answers: favorite games, current ROM hack, favorite typefaces, favorite data viz, favorite LA spots, how Kwame got into design, why program management.
- Add service regarding smart home automation setup.

## Themes and visual

- More seasonal themes that switch automatically by date (snow from December 22nd through 29th and New Year's confetti on December 31st and January 1st are built): fall leaves in from October 20th through November 6th, a pride palette in June, a Juneteenth note, Halloween terminal eggs (`trick or treat`).
- An Afrofuturism theme: deep purple and gold, starfield wallpaper, a cosmic version of the window chrome. Unlock via `sun ra` or `space is the place`.
- A retro theme: Windows 95 / Mac OS 9 inspired chrome in original art (beveled grey windows), unlock via `dial up`. Keep it as a homage, not an exact copy.
- A terminal-green CRT theme with scanlines and slight curvature, for the terminal window only or the whole site.
- A high-contrast theme that a visitor can switch on by hand. (The site now follows the device's "increase contrast" setting by itself, see Built. A switch on the page is not built.)
- Variable font play: the Newsreader font is variable in optical size and weight. Use the opsz axis more deliberately (display sizes for the hero, text sizes for body), and maybe animate weight on the hero name on hover.
- The rotating phrase could use a typewriter or split-flap animation instead of a swap, respecting reduced motion.
- Window open and close animations that zoom from the dock icon, like classic genie effects but subtle.
- Custom cursors per theme (a small arrow drawn in the accent color).
- Accent color on scrollbars. (Selected text and the tab icon take the accent now, see Built. Focus rings stay black on purpose: a yellow ring on a white page is too faint for people who find their way by keyboard.)
- Dynamic favicon that shows a tiny dot when the terminal has unread output.

## Accessibility

- Terminal output is announced to screen readers. Checked December 17, 2026: no egg is longer than 200 characters (the longest is the Strong Bad email), so none needs cutting short. If a long one is added, such as ASCII art, hide it from screen readers and give it a one-line description.
- Reduced motion: every animation built so far has a still alternative (see "Built"). Check again when a new one is added, such as a boot screen, confetti, or matrix rain.
- A "Plain mode" link that shows every page as a simple document with no desktop metaphor, for people who find the desktop confusing or are on assistive tech. Could also be what search engines index.
- If a darker swatch is ever added, add a small runtime contrast check that picks a readable text color on top of the accent. The six current accents were checked and need nothing (see "Built"). The terminal's `color` command gets around this by turning down any color too dark for near-black words (under 4.5 to 1).
- Test with VoiceOver on iOS and TalkBack on Android, since the phone layout is elaborate.

## Technical work

- Add a GitHub Action that runs an HTML validator and a link checker on every push and opens an issue on failure. (Links to files inside the site are checked now by `tests/check.js`. Links to other sites are not. An HTML validator, html-validate, was run by hand on December 24, 2026 and found one real problem, now fixed: the taskbar's row of minimized windows had a label screen readers could not use. Its other complaints were about parts the script fills in after the page loads, so running it on every push would mostly raise false alarms. Run by hand again late on December 24 after the Achievements window, the example buttons, and the Contact bubbles went in: nothing new, only its preference that every `<input>` name its type.)
- Split `site.js` (61 KB) into a few files by concern (desktop, terminal, phone, eggs), loaded with `defer`. Or keep one file but lazy-load the eggs module on first terminal use. Faster first paint on phones.
- Similarly, the Trogdor flames and other heavy eggs could be loaded only when invoked.
- A Content Security Policy via meta tag, now that the site is mostly self-contained. The rickroll and YouTube embeds need allowances.
- Track nothing by default. If analytics are wanted, use a privacy-friendly option (Plausible, GoatCounter) and note it in the colophon. GoatCounter has a free tier for personal sites.
- Unit tests for the pure functions in `site.js` (slug, esc, fuzzy match if added) with a zero-dependency test page or Node's built-in test runner.
- Compare each push's pictures with the last push's and flag pages that changed. (The pictures themselves are saved on every push now, see Built. Comparing them automatically is not built.)
- Adapt more skills for Claude Code sessions from the GitHub repositories Kwame has starred, as in Kwame's other coding projects, to raise the quality of the code and the work. (A first set is in `.claude/skills/`, see Built. Still open: a session cannot read Kwame's starred list, so only the four projects Kwame's other repositories already draw from were used. Name other starred repositories worth mining, and measure whether each skill changes what a session does.)
- A `CONTRIBUTING.md` or expand the README for future collaborators (or future Kwame).
- Check the `localStorage.removeItem("accent")` and `removeItem("save2")` cleanup lines in the head script: they look like migration code from older versions and could be removed after enough time has passed.
- A check that makes sure nothing very personal gets accidentally added to publicly viewable files/contents in the repo. (`tests/check.js` catches email addresses, phone numbers, street addresses, keys, tokens, and photo location data. Anything personal that is not one of those still needs a human read.)

## Writing and copy

- Tighten the GiveDirectly project text once the note is written.
- On services, each `line` could add a "Typical turnaround" note.
- The home page tagline rotates through 17 phrases. Consider ordering them so the first three seen are the most hireable ones.

## Bigger swings

- A real AI chat in the terminal, scoped to Kwame's public info, using a small serverless function (Cloudflare Worker) so the API key never ships to the browser. This matches the "Custom AI prompt libraries" service and would be a live demo of it. Needs rate limiting and a cost cap.
- A daily puzzle (like the wordle idea) that gives people a reason to come back.
- A small, original browser game in the style of an Oregon Trail homage but about running a program: "The Program Trail." You manage budget, scope, and team morale across milestones. Random events: "Your stakeholder has dysentery." Ending screen recommends contacting Kwame. Original setting, writing, and art, with the Oregon Trail references kept to jokes in the terminal.
- A data viz playground: drop in a CSV and get a cleaned preview and a chart, all client side. A working demo of the spreadsheet cleanup service.
- Localize the site into Spanish, given LA and the NLACRC community. Swahili could come next, and potentially Japanese.
- A Games page that would include nostalgic retro flash-style games reminiscent of the games played by kids during the 90s and 2000s. This will give users a reason to return outside of being interested in Kwame or Kwame's professional services.

## Housekeeping

- Tag a release when a big batch of eggs ships, with release notes written like a 90s software readme.
- Periodically review the `secrets` list so `cat .secrets` stays fresh and includes newer eggs. Review the terminal hints and tips as well.
- Add every new command to the README's "Every terminal command" list as part of the same commit.

## Audit, December 4, 2026

A quick pass over the site against the README's own rules. These are findings, not changes.

- The README's style rules hold: no em dashes in any page or script, and every arrow carries `&#xFE0E;`.
- The portrait has no EXIF data and no location tags.
- All 24 asset links use the same `?v=883da53`, so cache-busting is consistent.
- Three projects in `content.js` still say a description "will go here": GiveDirectly (line 121), SpotiScry (line 124), and GitHub Language Classifier (line 130).
- No page has Open Graph tags, so links shared on LinkedIn get a bare title and no image.
- There's no `robots.txt`, `sitemap.xml`, or web app manifest.
- Four `<img>` tags have no `width` and `height`, which can cause layout shift while they load.
- The eight card PNGs total about 410 KB. WebP versions would likely come in well under half that.

A second look on December 17, 2026: the three findings about project descriptions, Open Graph tags, and `robots.txt`, `sitemap.xml`, and the manifest are dealt with, apart from one project description. The card images have `width` and `height`. The card PNGs are still PNGs.

## Built

Taken out of the lists above. Each line says what exists now, so nobody builds it twice.

December 17, 2026:

- Two bugs: double-clicking the terminal's title bar grows and shrinks it again, and the two buttons on the thanks page are readable in dark mode.
- The terminal answers questions asked in plain words. It forgives one-letter typos, offers "Did you mean" for a mistyped command, turns "open contact" in an answer into a link, and has about 690 test questions in `tests/terminal/questions.txt`. It also answers "what's included in" each service, from the services list, and sends a plainly worded problem ("my spreadsheet is a mess") to the service that fits. Run `node tests/terminal/run.js`.
- Phone home screen: the portrait sits in the top card, the services and projects widgets show whole names, and nothing is cut off.
- Phone inner pages: each page is its own app with the page tabs along the bottom, and Projects has a row of buttons to pick from instead of a long list. (Redrawn December 24: see below.)
- Phone terminal: questions to tap, a greeting written for a phone, and its own on-screen keyboard so the system keyboard never covers the answers. A button switches to the system keyboard.
- Phone: a notification after the first unlock says the site is a full desktop on a computer, with a button to send yourself the link.
- Phone: the contact form reads as a message thread with an opening message from Kwame. It is the same form and the same page, restyled, so it sends the same way.
- Phone held sideways: stacked windows, two across, instead of the desktop squeezed into a short screen.
- Phone: Add to Home Screen has a name, an icon, and a color (`site.webmanifest`, `apple-touch-icon.png`).
- Contact form: the subject field suggests each service, and arriving from a service's link fills it in.
- Contact form: a missing name, email, or message is named in plain words with the cursor put there, and a failed send says the message is still on the page (and says so differently when the visitor is offline).
- Link previews: every page has Open Graph and Twitter tags, a canonical URL, and a 1200 by 630 share image. There is a `robots.txt` and a `sitemap.xml`, and a Person schema on the home page.
- Snow on the home page from December 22nd through 29th, or any day with the terminal command `snow`. Redrawn December 24th so it reads as snow at a glance: a winter-sky background, flakes of three sizes falling in front of the page, and mounds building on the windows and the taskbar.
- Accessibility: terminal output is announced, the page behind the lock screen cannot take keyboard focus, and closing a sheet returns focus to what opened it.
- Landmarks checked: every page has one `main`, a header, a footer, labeled navs, and a single `h1`. Nothing needed changing.
- The business card's alt text matches the card as it is now. It leaves out the contact lines printed on the card, which fits the README's rule about addresses.
- Reduced motion: one rule in `site.css` switches off every CSS animation and transition, and the snow follows it. The script-driven eggs (Trogdor's sparks, the rotating tagline) check the same setting.
- Accent contrast: dark text on each of the six swatch colors measures 7.9 to 1 or better (Clay is the lowest, Yellow the highest at 14.6), in both themes. The one failure was the accent used alone as a focus ring on a light window, about 1.3 to 1; the contact form's fields now get a dark bar with the ring.

December 31, 2026:

- Phone home screen: the Projects widget shows numbers where there is room. It was two project names in a row, the second cut off, above 60 to 190 pixels of empty space on larger phones. From 720 pixels tall it shows two projects, each with a headline number (8M+ records, $60M+ portfolio), and from 810 pixels four ($12M program, ~85% less time). Each opens its project. A phone whose browser leaves less room, such as an iPhone 14 in Safari at 390 by 664, keeps the row of names, since the screen was already full there. The numbers are each project's `stat` in `content.js`.
- Search: the Services, Projects, and Design pages carry their words in the page itself. Before, a reader that runs no scripts found 38 words on Projects and 84 on Design, because every project, service, and design piece was drawn from `content.js` by a script. Now `node tests/check.js --stamp` writes them into the pages (all twelve projects in full, the eight services with what each includes, the eight design pieces with their notes, and the Services description for search engines), and the checks fail when a page falls out of step with `content.js`. With scripts off the three pages read as plain lists. Nothing looks different with scripts on. Not verified: how Google or Bing index the pages, since that only shows in Search Console after a deploy.
- Phone: a design review of every screen (lock screen, home screen, each page, each app, the menu) at 390 by 844 and 360 by 640, and fixes for what it found. About: each job was two long gray paragraphs; it is now one lead sentence and a list of results in full ink, on computers too. Projects: the picture or figure comes straight after the project's name, each project ends with its place in the list ("2 of 12") and a button to the next one, since the list is a row that scrolls sideways, and the page heading that repeated the window's title is gone. Services: the small gray paragraph is a size larger. Not changed: the home screen's empty space on tall phones, the lock screen, the menu, the apps.
- Services page: "How a project works", a process map with a lane for the client and a lane for Kwame, in eight steps from the first message to the handoff (the item "A Process page: how a freelance engagement works from intro call to handoff, drawn as a process map"). It is on the Services page instead of a page of its own, because that is where a client is when the question comes up; a link under "Say hello" jumps to it. On a phone it is one lane and each step says whose it is. Beside it, "Questions": eight answers on timing, cost, what Kwame needs, file formats, rounds of changes, privacy, remote work, and requests that are not on the list (the item "An FAQ for services: timelines, file formats, revisions, payment"). No prices. Every step and answer is a draft for Kwame to correct: the site only promised a reply by email and what each service includes.
- Wording moved to the newer resume's language (Kwame agreed to this on December 31). The About page opens with the data models and technical systems behind GiveDirectly's $60M+ portfolio and the 0-to-1 business transformation work at NLACRC, and drops "socially impactful". The NLACRC entry gained the execution framework and RAID logs. The GiveDirectly entry gained the time zones, shipping Salesforce changes with Apex tests, the QC audits with two-person review, and the donor visualization. The terminal's opening answer matches. The home page's title in a browser tab and in search results now reads "Kwame V. Taylor, PMP · Technical program manager and designer". Every page's description for search engines and link previews says what is on the page. The save file's class reads "Technical program manager".
- Design page: the eight stand-in tiles are gone, and the gallery shows real work. The business card's front and its seven chart backs are there, each shown whole with its name under it. Opening one shows it large with a note on what the chart plots and its source (the item "Show the business card figures in the design gallery too, with notes about each figure's chart"). With one type of work the filter buttons are left off. The checks fail if a stand-in is added back.
- Projects page: every project shows something real (Kwame asked for screen grabs on December 31). Six have pictures in `assets/img/projects/`: the public One Million Households visualization from GiveDirectly's site, and a chart from each of the four data science projects, taken from the projects' own notebooks and slides. Queue Tip has two real screens of the app, taken by running it on its own made-up test library, so nothing from Kwame's Spotify account is shown. Six have a figure drawn from numbers on the resume: up to three large numbers, a before and after drawn to scale (13 to 8 business days), or the steps of how it works. Figures are real text, set by a `fig` entry in `content.js`. The checks fail if a project has neither, or a picture without `alt`.
- Projects page: a new order, with headings. Work comes first, led by One million households, then "Building now", then "Data science". The Resume Tailoring Pipeline joined the list, from the newer resume. Queue Tip is marked in progress and lost its "View on Streamlit" button, which led visitors to a sign-in page. The GitHub Language Classifier gained its GitHub link. One million households gained two facts from the resume: stepping in after outside contractors could not deliver the dataset, and the $50M donation the visualization helped secure.
- A `CLAUDE.md` and fifteen skills for Claude Code sessions, in `.claude/skills/` (Kwame asked for these on December 31, modeled on the skills in Kwame's other projects). `CLAUDE.md` holds the rules every session loads: what the site is for, how to choose work by its effect and never by how little of Kwame's time it needs, the resume as the source of facts, and privacy. `workflows` routes each kind of work to its chain of skills. Twelve skills are adapted from Matt Pocock's skills, Addy Osmani's agent-skills, and Google's elephant-goldfish-model, with ideas from Jesse Vincent's superpowers; `site-copy`, `visual-check`, and `workflows` were written for this site. Licenses are in `.claude/skills/_licenses/`. `tests/check.js` fails if a skill has no description, if the router or the list leaves one out, or if `CLAUDE.md` passes 90 lines.

December 24, 2026:

- Phone: rounded corners are kept for the home and lock screens (widgets, icons, the dock, notifications). Anything opened is square like the website: inner pages are the same windows with title bars, the dock on those pages is a flat tab bar on the bottom edge, and the toys (Terminal, Card, Swatches, Save file) rise from the bottom as square windows. This follows how phones work: an opened app fills the screen as a plain rectangle, and rounding belongs to things that float on the home screen.
- The terminal's question buttons show on phones only, and are set in the terminal's own typeface.
- `tests/check.js`: one command that checks the README's rules. Writing (em dashes, emojis, arrows missing `&#xFE0E;`), privacy (email addresses, phone numbers, street addresses, keys, tokens), photos (location and device data), `content.js` (missing names and text, home page services that match nothing, missing images), and pages (out-of-date `?v=` codes, links to missing files, a theme script that differs between pages). GitHub runs it with the terminal's test questions on every push.
- The `?v=` codes are set by `node tests/check.js --stamp` from the contents of each file, and an optional hook in `.githooks/` runs it before each commit. Not built: an Action that rewrites the codes on `main` by itself. That would mean a bot committing to `main`, which is Kwame's call.
- The eight business card images have WebP copies beside the PNGs: 194 KB in place of 410 KB, with every pixel the same. Browsers that read WebP get those, and the rest get the PNGs. To change a card image, replace the PNG and remake its WebP; the checks fail until the two match.
- Offline: after one visit the whole site opens with no signal, terminal included, so the home screen app works on a plane. `sw.js` saves a copy of each page and always prefers the network when there is one, so nobody is shown an old version. A page that was never saved gets `offline.html`: "No signal." Not tested in Safari or on a real phone yet. Still open from the original idea: the No signal page is plain, not drawn as a disconnected desktop, and it has no terminal of its own (it sends people to the home page for that).
- Phone Control Center: pull down from the top right corner of the home screen for dark mode, snow, lock, the terminal, and the accent colors. Pushing it up, tapping outside it, or Escape closes it, and the terminal command `controls` opens it. No sound toggle, because the site has no sound yet.
- A short buzz on unlocking the phone lock screen, on phones that can make one (Android; iPhones stay silent).
- `tests/browser/run.js`: 25 checks that open the site in a real browser (Chrome's) and use it. Every page at five screen sizes in light and dark, the terminal, dragging and minimizing windows, the phone's lock screen, apps, keyboard, menu, and Control Center, the contact form against a stand-in, the snow dates, and the site with no signal. One check holds the phone design rule: rounded on the home screen, square once something is opened. GitHub runs it on every push. Not built: screenshots saved per commit for comparing by eye.
- `humans.txt` credits Kwame, the typeface, and the things the terminal nods to, and `cat humans.txt` prints it. The list of inspirations is short and is Kwame's to extend.
- The services page describes itself to search engines (JSON-LD, a ProfessionalService with each service as an offer). It is built from the `services` list in `content.js`, so there is nothing extra to keep up. Not yet run through Google's Rich Results Test.
- An `.editorconfig`, so every editor saves the files the same way (two spaces, Unix line endings).
- Windows morph between pages. Pages already faded into each other. Now, on a computer, the Site window on the home page grows into the main window of the page being opened and shrinks back on the way home. The frame changes size while its contents keep theirs, so no text is stretched. Phones keep the plain fade with the tab bar staying put, and reduced motion gets neither. Not seen in Safari or on a real phone.
- A Show desktop button at the far end of the taskbar. One click minimizes every open window, and the next brings back the ones it put away, leaving alone any the visitor had already minimized.
- `help --all` prints the map: every built-in command, grouped (pages, files, clock, look, shell, keys), and none of the hidden ones. `help` now ends by pointing to it. When a built-in command is added, add it to this list too: search `site.js` for "help (--all".
- The accent color in more places. Selected text is highlighted in the accent, and the tab's icon takes the accent on every page for the visit. `color` in the terminal sets it by swatch name (`color sky`) or by any light color (`color #ff00ff`), turns down colors too dark to read on, and `color reset` brings back yellow.
- Twenty-six terminal commands from the list above, worded as they were written there. In the README's built-in list and finished by Tab: `date`, `cal` (today marked), `tree`, `ls projects`, `cat projects/<name>` (read from `content.js`, so a new project appears by itself), `theme dark` and `theme light`, `env`, `echo`, and `card`. Hidden: `neofetch` (the year in "Kwame OS" follows the calendar), `weather`, `git blame`, `ssh kwame@la`, `npm install kwame`, `pip install kwame`, `make`, `rm` plus a page name, `42`, `hello world`, `fibonacci`, `standup`, `raci`, `zelda`, `easter`, `konami`, and `earthseed`. Left out on purpose: the animated progress bar for `npm install` (the bar prints full), and `sudo` anything, which wants a toast the computer layout does not have yet.
- The terminal works like a shell. The up and down arrows walk back through what was typed, and Tab finishes a command, a page name, or a file name: `open con` and Tab becomes `open contact`, and when several fit, it lists them. `history` prints what was typed, numbered, `!!` runs the last command again, and `!3` runs the third. The history lasts for the visit and survives going to another page and back. `cd projects` opens a page the way `open` does, `cd ..` says you are already home, and `pwd` prints `/`. Tab never gives away a hidden command the visitor has not found, and a second press moves on to the next control, so keyboard users are never stuck in the terminal. The phone's drawn keyboard has an up arrow and a tab key for the same things (see below); it has no down arrow.
- The About page's bio, jobs, and training rewritten from both resumes (Kwame asked for more than the number fixes, and for engineering to be named). The opening says "complex, cross-functional, socially impactful programs," which keeps both resumes' words, and adds SQL and directing AI coding agents. NLACRC gains the Strategic Plan, the metrics framework, the 1K+ staff rollouts, the OCR check and its PRD, and the prompt library's 85%. GiveDirectly now names engineering first among the teams, the $60M+ portfolio, the platform field officers used offline, the auto-pay roadmap co-owned with the engineers, the AWS integrations, the payment cycles, and the 1 million households work. FIERCE! gains the program names and the "broken windows" repeal. Training gains the PMP result, Codeup's hours and Pride Scholar, Accra, and the two scholarships.
- An automated accessibility audit (axe-core, in a real browser) of every page on a computer, a phone, and a tablet, in light and dark, plus the open menus, windows, and sheets: 84 runs. Fixed what it found. On a phone the closed menu was only faded out, so the Tab key and screen readers still walked through its nine invisible links; it is out of reach now until opened. A lock screen notification was a button with links inside it, which screen readers cannot make sense of; it is a box with a button at the top now, and the button says whether it is open. In dark mode the small print inside an open notification was pale grey on a light card (2.6 to 1); it is dark grey now. The placeholder words in the contact form were too faint (2.9 to 1) and now pass. The three areas named "Pages" on a phone have their own names, the home screen widgets are second-level headings, the terminal's output can be scrolled from the keyboard in every browser, and the terminal keyboard's 123, abc, and tab keys have names that start with what is printed on them. One thing it still reports and nothing was done about: the taskbar is not inside a named region of the page. The audit script is not in the repo; adding it as a report-only job beside the Lighthouse scores would be a small next step.
- A fact-check of every page and terminal answer against both resumes, late on December 24, 2026. No number, date, title, or employer was wrong. Fixed: the terminal's opening answer now matches the About page ("complex, cross-functional, socially impactful programs"); the performance evaluation answer says Kwame delivered the requirements to HR, as the resume does, where it said Kwame designed the model; the USAID answer says the program met its funding conditions; "all 1,000+ staff" is "1K+ staff across 3 offices"; Databricks and Process Builder are named where the platform is described; communications is in the list of teams; the work history answer counts graphic design; and "how many countries" now answers 8. The short resume command is `curl kwametaylor.github.io/resume` in the docs, since kwame.dev may not be Kwame's. Left for Kwame, because the resume says nothing either way: the conference workshops, the languages answer, the year of the one millionth household, the standing meetings with Morocco, and Queue Tip's name and status (the resume calls it Podcast Session Automator, in progress).
- Data commands in the terminal. SQL statements work as typed, with no separate prompt to enter or leave: `select * from services` lists the real services from `content.js`, `projects` is the second table, and `where`, `like`, `order by`, `limit`, and `count(*)` work. `drop table` gets a Bobby Tables reply with a link to the comic, and anything that would change a table is refused. `grep` plus a word searches the services, the projects, and the terminal's answers, and links each service or project it finds. `df` or `data` prints a small table of the visit (pages, commands, minutes, badges, class). `git log` prints five real commits, word for word, kept in `content.js` and links to the rest on GitHub. Typing `sql` or `pandas` alone still answers with Kwame's experience, since that is what a hiring manager typing them wants.
- The save file's Slot 2 names a class from how the visit has gone: Speedrunner (reached Contact within 30 seconds), Explorer (opened every page), Hacker (ten or more terminal commands), or Visitor. "New game" in Slot 2, or `new game` in the terminal, clears the visit and reloads the page; light or dark mode stays.
- A list of keyboard shortcuts on the computer's home page, opened from "Keyboard shortcuts" in the Start menu or with the ? key. Nine rows: Tab, the arrow keys in lists, Enter, Shift and the arrow keys to move a window, minimizing and restoring, the two terminal keys, Esc, and ? itself. A ? typed in the terminal stays in the terminal.
- A `security.txt` in `.well-known/` that points to the contact page and nothing more personal. It expires December 1, 2027, and the checks fail once that date passes, with a line saying to move it ahead.
- A second pass of terminal answers from the resume, found by asking 56 recruiter-style questions drawn from it. Three new answers: recipient safeguarding and the fraud investigation, working with research teams on survey design, and working with executives. The education answer gains the three scholarships; the skills answer gains Java, Postgres, GeoPandas, SciPy, spaCy, and statistical and geospatial analysis. More keywords lead to existing answers (strategic planning, root cause analysis, product owner, translated materials). 710 test questions pass; the same 27 still wait on Kwame.
- The Achievements window, with the thirteen badges listed above under Achievements. Each has a name, one line on how to earn it, and a picture of eight by eight colored squares drawn in SVG; one not earned yet is gray. On a computer the window starts minimized in the taskbar and `achievements` in the terminal opens it. On a phone it is under "All apps." Earning a badge shows a notice, and Slot 2 of the save file shows "8 of 13 (62%)." They last for the visit. The names ("Grand tour," "Night shift," "Burninator," and the rest) are drafts for Kwame to reword in `content.js`. Not built: the "true ending" for earning all thirteen (it needs Kwame's words), cosmetics unlocked by badges, and keeping them across visits.
- A restored window now opens at once. Before, a window restored from the taskbar waited up to 0.8 seconds first, because it reused the staggered delay meant for the page's first draw.
- Three more examples in the Services page's Before / After window, chosen with buttons under the slider: Consolidation (one person spelled three ways in three files, then one row), Deduplication (three records, then one kept, one merged, and one flagged for a person to check), and Prompts (a generic prompt, then a tailored one). Each starts on its before side and wipes across to after, or waits for the slider with reduced motion. They come from a `demo` on each service in `content.js`, and the checks keep every line short enough for a phone. The sample names and the wording of the prompts are made up and need a read from Kwame.
- Notices (toasts): a small square box in the top corner that leaves after five seconds or when its button is pressed, announced politely to screen readers. Three things use it. Finding a hidden command for the first time says "Hidden command found: neofetch. 3 of 11." `sudo` plus anything prints the sudoers line and then "Incident reported to Kwame." `sprint` starts a 60-second countdown in the taskbar (on a phone or a small page, in a notice that stays) and ends with "Sprint complete. Velocity: excellent." The Achievements window and badges are still not built.
- A designed link preview picture for each of the six pages, in `assets/img/share/` (81 to 105 KB each). Each shows the page's name in large type in a window, a sentence, a yellow band, and a second window: the portrait for Home and About, the first services, the first projects, swatches for Design, and "Say hello" for Contact. `node tests/share.js` draws them from `content.js`, and the checks confirm each page's picture is in the repo and is 1200 by 630. The old screenshot of the desktop, which showed a taskbar the site no longer has, is gone. Not checked: how LinkedIn, Messages, and Slack crop them, which takes the live site. The sentences and bands on the cards need a read from Kwame.
- Fourteen more terminal commands from the list: `ping kwame`, `traceroute kwame` (five hops with their years, from the resume), `gantt`, `risk register`, `retro`, `process groups`, `critical path`, `sl` (a small train that stands still), `plugh`, `cowsay`, `8ball` (eight answers), `hack`, `write kwame` plus a message (opens Contact with the message filled in), and `please` before or after a short command. The lines of `ping`, `traceroute`, and `hack` arrive one at a time, or all at once with reduced motion. Three joined the hints. The wording of the risk register, the retro, and the 8ball answers is drafted and needs a read from Kwame.
- Four work projects on the Projects page, written from the resume: the AI prompt library and the case transfer smart form (NLACRC), and the payment automation rollout and the USAID Morocco compliance recovery (GiveDirectly). They sit after "One million households," and each says "Internal work, so there is nothing public to link" where a link would go (the new `note` field). The list is 11 projects. All four need a read from Kwame for what is shareable.
- Three more terminal answers from the resume: how Kwame handles a 3 a.m. escalation or being on call, whether Kwame uses AI coding agents and Claude Code, and the "broken windows" repeal in the FIERCE! answer. Seven test questions cover them (696 pass, 27 still unanswered).
- `curl kwametaylor.github.io/resume` prints a short text resume in the terminal: name, title, city, the four jobs with their years, training, and a few skills, then a pointer to the contact form for the full one. Its lines are the `resume` list in `content.js`, taken from Kwame's resume, with no email, phone number, or address.
- The About page's NLACRC entry has a concrete outcome with a number, from the resume: the smart form and checklist that cut case transfers from 13 to 8 business days.
- Facts checked against Kwame's resume (December 24), which Kwame named as the source of truth. The About page said NLACRC serves 40K+ people; the resume and the terminal say 44K+, so the page now says 44K+. Training lines gained their years. Five projects gained fuller descriptions and their tools from the resume: Duel Magician, SpotiScry, Bachelorette Predictor, GitHub Language Classifier (which had a placeholder), and Zillow Zestimate Error Analysis. The terminal's prompt library answer said "about 95 source files"; it now follows the resume (hundreds of initiative files, 3 input gaps, 6 prompt fixes, about 85% less time). "Tell me about a time a project went off the rails" now gets the USAID Morocco recovery answer, which leaves 27 unanswered questions. Not changed, and waiting on Kwame: whether the site's wording should shift from "socially impactful programs" toward the newer resume's "complex, cross-functional programs", and whether the Resume Tailoring Pipeline belongs on the Projects page.
- The phone terminal opens with its own keyboard already up (Kwame asked for this on December 24). Before, the keyboard appeared on the first tap and the sheet grew taller to fit it. Opening the terminal never focuses the text field, so the phone's keyboard stays down. The hide key still puts the keyboard away, and a tap brings it back.
- Contact page on a phone: the message thread is shaped like a phone's Messages app (Kwame asked for this on December 24). Kwame's greeting is a rounded bubble on the left with a tail at its lower left, and the box the visitor types in is a rounded yellow bubble on the right with a tail at its lower right. When Kwame's side has two bubbles, only the second has a tail. This is the one exception to "square once something is opened": the window, the fields, and the Send button stay square. The focus mark on the message box is a heavier outline, since a ring outside it would cut across the tail. Each bubble's outline and tail are one drawing with one line weight; a first version built the tail from two overlaid pieces, and the join showed.
- History and Tab on the phone's terminal keyboard. The bottom row gained an up arrow (earlier commands) and a tab key (finish a word), so the shell features built for computers reach phones. The question mark moved to the numbers layer to make room; the terminal answers questions without it.
- `shutdown` in the terminal. The screen goes black with "Kwame OS is shutting down...", then shows "It's now safe to turn off your computer." in orange on black. Any key or a click starts the site again, and the terminal says "Welcome back." With reduced motion on, the orange line shows at once.
- `top`, `roll`, `scope creep`, and `logout`. `top` prints the process list as written above. `roll` rolls a d20, and `roll 3d6+2` shows each die and the total. `scope creep` grows the terminal window a little, six times, then the scope is frozen; on a phone, where the terminal already fills the screen, it says so.
- Windows move from the keyboard. Until now a window could only be dragged with a mouse. With a window's × button focused, Shift and an arrow key move it a step, and it cannot leave the desktop. The × button's tooltip and `help --all` say so. Every window's contents were already reachable with Tab.
- `achievements` and `secret` in the terminal. `achievements` counts the hidden commands found this visit out of the `secrets` list and names them. `secret` (or `hint`) gives one line from `tips`, a different one each time. The Achievements window, badges, and toasts further down are not built.
- Hints for the new commands. Eight lines joined `tips` (`help --all`, `cal`, `tree`, `neofetch`, `color sky`, `weather`, `confetti`, and "It's dangerous to go alone"), and `confetti` and `neofetch` joined `secrets`, so `cat .secrets` names them and the phone's App Library counts them. The rickroll hints are still the most common, at 13 of 69 where they were 13 of 61.
- The phone home screen's portrait shows about a second sooner on a slow connection. Two things did it: the home page asks phones for the small portrait at the start instead of waiting for the script, and the two business card images inside a closed window no longer load until the card is opened (68 KB that used to go first). Measured with Lighthouse on a throttled slow 4G connection, twice each: the largest picture went from 6.0 seconds to about 5.2, and first text stayed at about 3.4. Asking for the portrait with high priority was tried and dropped, since it held first text back to 3.6 seconds.
- The Card icon on the phone's home screen has its own small image (240 pixels wide, about 4 KB) instead of borrowing the full card front (43 KB). Computers benefit too, since they load the phone's icons without showing them.
- The portrait as small WebP copies. It was the largest image on the site at 147 KB, downloaded in full even for a 40 pixel avatar. Now there is a 480 pixel copy (19 KB) and a full-size copy (75 KB), and each screen downloads the one it needs: the small one on the home page and for avatars, the large one where the portrait fills a sharp screen, as on the phone's About page. The original stays as the fallback. The checks fail if the portrait is replaced without remaking the copies. The share image (`assets/img/share.png`) stays a PNG, since link previews do not all read WebP.
- Editor hints in `content.js`. A note at the top of the file describes the shape of a service, a project, a design piece, a terminal fact, and an organization. Editors such as VS Code read it, suggest the right names while typing a new entry, and underline one that is misspelled. Nothing on the site changes.
- Lighthouse scores on every push. `node tests/scores.js` scores five pages as a slow phone would see them, and GitHub writes the table on each run's summary page. It only reports. Still open: keeping a history of the scores, since GitHub shows them run by run. Fixed December 24: the script served files uncompressed, which GitHub Pages never does, so performance read 10 to 20 points too low (the home page read 78 to 89 and reads 99 when served compressed). Because of that, splitting `site.js` was looked at and left alone: on a simulated slow phone the home page's scripts block for about 70 milliseconds.
- New Year's confetti. On December 31 and January 1, Los Angeles time, the home page throws confetti once per visit: paper in the six accent colors plus black, each piece with a thin ink edge like the rest of the page, tumbling down for about eight seconds. `confetti` in the terminal throws it any day. Visitors who ask for reduced motion get none.
- More contrast when the device asks for it. With "Increase contrast" on (iPhone, Mac) or the matching setting elsewhere, gray text and hairlines go darker in light mode and lighter in dark mode, and focus outlines go thicker. Gray text goes from about 5 to 1 against white to about 11 to 1.
- A print stylesheet. Printing any page, or saving it as a PDF, gives a plain document on white, even from dark mode: no menus, taskbar, toys, or terminal. About prints with the portrait beside the words, Services prints every service with what it includes, and links to other sites print their address. The Projects page prints every project in one list, since paper cannot click through them.
- Fixed, found by looking through those pictures: the Services page was 8px wider than the smallest phones (320px wide), which pushed the tab bar partly off the screen. The browser test missed it because a phone browser zooms out to fit a page that is too wide. The test now measures against the screen itself.
- Pictures of every page on every push. `node tests/browser/run.js --shots` saves about 100: every page on a computer, a phone, a small phone, a tablet, and a phone held sideways, in light and dark, plus the lock screen, the App Library, Maps, and the snow. GitHub keeps each push's set for 14 days as a download on the run's page.
- Phone: a Maps app, listed in the App Library. A sketch of the Los Angeles coast drawn in the page's own ink with the accent color on the pin, the time in Los Angeles, "Remote-friendly.", and the site's own answer about remote work (the `remote` entry in `facts`, so editing that answer edits this too).
- Phone: an App Library, opened from "All apps" beside the Extras label. It is a plain list in a square window, like the Site window on a computer: the five pages, the extras, and the hidden terminal commands from `secrets` that the visitor has typed during this visit. The ones not found yet show only as a count. Tapping a found one runs it in the terminal. The record of what was found (kept for the visit, in the browser's session storage under `found`) is there for the Achievements ideas to build on.
- Phone: swipe a lock screen notification sideways to clear it. A short nudge springs back, the list still scrolls up and down, and every notification returns the next time the phone locks.
- Design gallery: the chosen filter is kept in the address (`design.html?type=logos`), so a filtered view can be linked or bookmarked.
- A small terminal on the Not found page ("Page not found. Try `ls`.") and on the No signal page. It answers questions with the same matcher as the home page's terminal, lists and opens pages, and sends tricks and games back to the home page. Still open: the full set of commands there.
- A Lighthouse audit, run by hand on December 24, 2026 against a local copy: accessibility, best practices, and SEO score 100 on every page checked, and performance 96 to 100 on the inner pages and 88 on the phone home page (slow phone, slow connection). Fixed from it: the Menu's theme button had no name for screen readers until the menu opened, the design tiles' spoken names did not match their captions, the gray text was too faint on the snow background, and two images had no stated size. Still open from it: the portrait is 147 KB and loads at full size even where it shows as a small avatar. Tried and dropped: telling the browser to fetch the portrait early made the first paint slower (1.1 s to 1.8 s) without the portrait arriving any sooner, because on a slow connection the two font files (273 KB together) are most of the download. Trimming the fonts to only the characters in use would save the most, but the files would need trimming again whenever new characters appear in the text, which works against the no-build rule, so they are left whole.
- The Newsreader font is served from the site (`assets/fonts`, Latin and extended Latin), with `font-display: swap` and a preload on every page. No page asks Google for anything now.

Not checked yet, and worth a few minutes on real devices: Safari on an iPhone (everything was tested in Chromium only), the share sheet behind "Send myself the link," and how a real link preview looks on LinkedIn and in Messages.
