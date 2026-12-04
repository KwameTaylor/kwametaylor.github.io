# Ideas

A backlog of things that could be fun to add to the site, plus cleanup and maintenance work. Nothing here is built yet. Ideas are grouped loosely and roughly ordered from small to large within each group. Pick freely.

The site already has a strong identity: a draggable desktop with windows, a terminal full of eggs (Homestar Runner, Oregon Trail, Afrofuturism, The Sims cheats), a save file, swatches, a business card that flips, and a phone lock screen. Most ideas below lean into that rather than adding something that feels bolted on.

---

## Terminal commands

The terminal is the most-loved part of the site, so it gets the longest list.

- `whoami` prints "guest". `whoami --kwame` prints a one-line bio.
- `uptime` prints how long the visitor has had the tab open, plus "Kwame: 8+ years in program management."
- `date` prints the current date in Los Angeles, and `cal` prints a tiny ASCII calendar of the current month with today highlighted.
- `weather` prints "Los Angeles: sunny, probably." No API call. Optionally randomize between "sunny," "June gloom," and "Santa Ana winds, stay hydrated."
- `ping kwame` prints four fake ping lines with realistic jitter, then "Kwame is reachable. Say hello: open contact".
- `traceroute kwame` walks through hops named after past roles: FIERCE!, Audre Lorde Project, Codeup, GiveDirectly, NLACRC.
- `git log` prints the site's real recent commit messages (bake them in at deploy time, or hardcode a few).
- `git blame` prints "Everything here: Kwame. The typos too."
- `man kwame` prints a fake man page: NAME, SYNOPSIS (`kwame [--pmp] [--design] [--data]`), DESCRIPTION, OPTIONS, BUGS ("Will talk about Afrofuturism for an hour if asked"), SEE ALSO (LinkedIn, GitHub).
- `history` prints the commands the visitor has typed this session. `!!` repeats the last one. `!3` runs the third.
- Up and down arrow keys cycle through typed history, like a real shell.
- Tab completion for commands and page names (`open con` + Tab becomes `open contact`).
- `cowsay` with any text. Bonus: `kwamesay` with a small ASCII Kwame.
- `fortune` pulls a random line from a list of quotes Kwame likes (Octavia Butler, Sun Ra, Audre Lorde, a PMBOK joke).
- `sl` for people who mistype `ls`: an ASCII train crosses the terminal.
- `top` shows a fake process list: `coffee.exe 98% CPU`, `roadmap 12%`, `afrofuturism-reading-list 40%`.
- `ps aux | grep motivation`
- `df -h` shows disk usage of "ideas," "tabs open," and "side projects" (always 100%).
- `neofetch` prints an ASCII logo of K next to system info: OS "Kwame OS 2026," Shell "PMP," Theme from the current light or dark mode, Accent from the current swatch, Uptime since page load. This one would be very shareable.
- `matrix` fills the terminal (or the whole desk) with falling glyphs in the accent color for five seconds.
- `hack` prints dramatic fake hacking output, ending with "Access granted. Just kidding. Say hello instead."
- `sudo` anything except `sudo hire kwame` prints "kwame is not in the sudoers file. This incident will be reported." Then a fake toast notification appears: "Incident reported to Kwame."
- `exit` already exists; add `logout` and `shutdown` (which plays a fake shutdown screen and then "It's now safe to turn off your computer" in the classic orange-on-black, click to reboot).
- `reboot` replays the site's boot sequence (see "Boot screen" below).
- `ssh kwame@la` "Connection established. Type help."
- `curl kwame.dev/resume` prints a compact text resume.
- `npm install kwame` fake progress bar, then "added 1 program manager, 0 vulnerabilities."
- `pip install kwame` same idea, Python flavor, since Kwame writes Python.
- `python` opens a fake REPL prompt `>>>` that responds to `import this` with a custom Zen of Kwame, and `exit()` goes back.
- `import antigravity` does the XKCD thing: every window gently floats upward for a few seconds.
- `42` or `the answer` prints "What was the question?"
- `hello world` in five languages Kwame codes in: Python, Apex, Java, JavaScript, HTML.
- `apex` prints a tiny Salesforce joke ("Governor limit exceeded: too many jokes in one transaction").
- `gantt` prints an ASCII Gantt chart of a pretend project with milestones named after the site's pages.
- `raci` prints a RACI chart for "Making this website." R: Kwame, A: Kwame, C: Kwame's friends, I: you.
- `risk register` prints a short, funny risk log with probability, impact, and mitigation columns. "Risk: visitor never says hello. Mitigation: open contact."
- `critical path` highlights the path through the site to the contact form.
- `scope creep` makes the terminal window grow slightly every time it's typed.
- `standup` prints "Yesterday: built this site. Today: talking to you. Blockers: none."
- `retro` prints a Start / Stop / Continue retrospective for the website.
- `sprint` starts a 60-second countdown in the taskbar. When it ends, a toast says "Sprint complete. Velocity: excellent."
- `pmp` prints the five process groups. `pmp quiz` asks a random PMP exam question with four choices.
- `data` or `pandas` prints a tiny DataFrame of the visitor's session (pages visited, commands typed, time on site).
- `sql` opens a fake SQL prompt with one table, `services`. `SELECT * FROM services;` prints the real services list from `content.js`. `DROP TABLE services;` triggers a Little Bobby Tables joke and restores it.
- `regex` lets visitors test a regex against the rotating phrases list.
- `jq .services` prints the services as JSON.
- `ascii` converts whatever follows into big block letters.
- `color #ff00ff` sets the accent color directly, same as a swatch, with validation.
- `theme dark` / `theme light` toggles mode from the terminal.
- `font` cycles through the alternate fonts (the comic sans egg already exists; add `font mono`, `font serif`, `font wingdings` with a quick revert).
- `zoom` or `enhance` scales the portrait up with a CSI-style "enhance" pixelation effect.
- `selfie` or `portrait` opens the portrait window.
- `card` opens and flips the business card.
- `fig 3` opens a specific figure on the card back.
- `afk` dims the desktop until the visitor moves the mouse.
- `lofi` opens a window with a lofi stream embed (youtube-nocookie, like the rickroll window).
- `playlist` links to a Spotify playlist Kwame curates, and ties into Queue Tip.
- `podcast` prints three podcast recommendations from Queue Tip's backlog.
- `queue tip` prints a fake episode recommendation based on the time of day in Los Angeles.
- `yugioh` or `duel` ties into Duel Magician: draws a random card name and prints its ASCII frame. `its time to duel` already exists, so chain off it.
- `heart of the cards` prints "Believe in the heart of the cards." Plus a coin flip.
- `bachelorette` predicts how many weeks the visitor would last, tied to the Bachelorette Predictor project. Seed it with the visitor's typed name for consistency.
- `zestimate` gives a deliberately wrong estimate of the visitor's house value with a confidence interval of plus or minus 400%.
- `rom hack` prints a fake ROM header with patch notes.
- `konami` prints a hint that the code works anywhere on the page.
- `idkfa`, `iddqd`, `up up down down` and other classic cheat codes. `iddqd` makes windows undraggable-proof ("god mode": windows can't be minimized for 30 seconds).
- `hesoyam` (GTA) fills a fake health and money bar in the save file.
- `there is no cow level` prints "There is no cow level." Then `cowsay` fires.
- `power overwhelming` makes the terminal text bold and red briefly.
- `simcity` or `sims` cheats already partly exist (`motherlode`, `rosebud`, `kaching`). Add `move_objects on`, which lets visitors drag the hero text and taskbar clock too.
- `freeallcharacters`, `whatisthematrix`, and other Sims cheats.
- `zelda` prints "It's dangerous to go alone. Take this." and hands the visitor the contact link.
- `link` prints "Hyah!" and opens a random project link.
- `pokemon` asks "Who's that program manager?" with an ASCII silhouette that reveals Kwame.
- `tamagotchi` opens a small window with a pet that needs feeding (see "Desktop toys").
- More Homestar Runner: `teen girl squad`, `cheat commandos`, `the system is down` (plays a fake BSOD), `crapfest`, `jorb`, `jibblies`, `limozeen`, `dangeresque`, `peasant's quest`. The current list is already deep, so a `strong bad email` that cycles through fake emails would be the next level up.
- More Afrofuturism: `janelle monae` or `metropolis` prints "Cindi Mayweather is online.", `parliament` or `mothership` lands a small ASCII mothership on the desktop, `kindred`, `binti`, `wakanda` (keep tasteful), `nk jemisin` or `broken earth`, `space is the place` (pairs with `sun ra`).
- `octavia` and `parable` exist; add `earthseed` which prints "All that you touch you change. All that you change changes you."
- `audre` or `audre lorde` prints a quote and a note about FIERCE! and the Audre Lorde Project.
- `stonewall` or `christopher street` references the mobile HIV testing campaign win.
- `givedirectly` prints the one-million-households milestone and links the project page.
- `cash` animates a tiny counter climbing to 1,000,000 households.
- `nlacrc` prints a one-line description of the current role.
- `lgbtq` or `pride` cycles the accent color through a pride palette for the visit.
- `juneteenth`, `kwanzaa`, `black history month` print short notes, and on those dates the terminal greets visitors differently.
- `help --all` lists everything except the truly secret ones, for people who want the map.
- `achievements` lists eggs found this session (see "Achievements" below).
- `credits` scrolls a credits sequence: Design by Kwame, Code by Kwame, Inspired by The Brothers Chaps, Sun Ra, Octavia Butler, and Oregon Trail.
- `secret` rotates a different hint every time.
- `easter` prints "You're already in an Easter egg."
- `please` appended to any unknown command says "Since you asked nicely," and then runs the closest match.
- Fuzzy matching for unknown commands: "Did you mean `coffee`?" using a small Levenshtein function.
- Typo-tolerant facts lookup: if a question is close to a `facts` key, answer anyway.
- A blinking block cursor instead of the native caret.
- Terminal sounds (keyclicks) behind a `sound on` toggle, off by default.
- Output that types itself out character by character for the longer eggs, skippable with Enter, and instant when reduced motion is on.
- `clear` with a sweeping wipe animation.
- Persist terminal history across pages within a session so `history` survives navigation.
- Let visitors open a second terminal window (`new window` or Ctrl+N inside the terminal). Two terminals can "talk" via a `wall` command.
- `write kwame` opens the contact form prefilled with whatever was typed after it.
- `mail` already sort of exists as `check email`; make `mail` show a fake inbox with one unread message from Kwame that says "Thanks for visiting."
- `crontab -l` prints Kwame's fake weekly routine (podcasts in the morning via Queue Tip, design on weekends).
- `env` prints fake environment variables: `CITY=Los Angeles`, `CERT=PMP`, `PRONOUNS=...` (only if Kwame wants it), `FAVORITE_GENRE=Afrofuturism`.
- `echo $PATH` prints "/services:/projects:/design:/about:/contact".
- `cd` into pages: `cd projects` navigates there, `cd ..` goes home, `pwd` prints the current page path.
- `ls projects` lists project names from `content.js`, and `cat projects/queue-tip` prints its description.
- `ls design` and `cat design/<piece>` the same way, with `open` showing the image.
- `tree` prints the whole site as a directory tree.
- `find . -name "*egg*"` prints a teasing partial list of hidden commands.
- `grep` searches the site's text content and prints matching lines with page names. This doubles as site search.
- `wc` counts words on the current page.
- `diff light dark` prints the color variable differences between themes.
- `vim` and `nano` exist; add `emacs` ("You'll need more fingers") and `:wq` and `:q!` outside vim for people stuck in their habits.
- `exit vim` prints the famous Stack Overflow view count joke.
- `rm` on any page name prints "Permission denied. Kwame worked hard on that."
- `chmod +x kwame` prints "Kwame is now executable. Deliverables incoming."
- `make` prints "make: *** No rule to make target 'coffee'. Stop." Then `make coffee` already works.
- `brew install` responds with coffee jokes, since `brew` already maps to coffee.
- `tea` for non-coffee people. `matcha` too.
- `bake` (the About page mentions baking in the facts example) prints a recipe card.
- `draw` exists; add `paint` that opens a small canvas window with the swatch colors as the palette, and a "save to slot 2" button.
- `fizzbuzz` exists; add `fizzbuzz --pmp` where multiples of 3 are "Scope," 5 are "Schedule," and 15 are "Budget."
- `leetcode` prints a random easy problem and a one-line Python solution.
- `xyzzy` exists; add `plugh` ("A hollow voice says 'Fool.'") and a tiny text adventure triggered by `adventure` set in Kwame's apartment.
- `zork` or `go north` starts the text adventure too.
- `wordle` opens a five-letter word game with a daily word from a themed list (PMBOK, design, and data words).
- `hangman` with project names.
- `snake` plays snake inside the terminal using block characters. Score saves to slot 2.
- `tetris` is probably too far; `breakout` where the bricks are the desktop windows is a fun alternative (see "Desktop toys").
- `typing test` measures WPM on a sentence about the services.
- `8ball` answers yes-or-no questions with PM-flavored answers ("Ask again after the steering committee meets").
- `roll d20` dice roller. `roll 3d6+2` with parsing.
- `coin` flips a coin.
- `tarot` draws one card with a career reading.
- `horoscope` with a sign returns a project management horoscope.
- `joke` prints a data or PM joke.
- `pun` prints a design pun.
- `lorem` prints lorem ipsum, then `kwame ipsum` prints lorem in Kwame's voice using words from the site.
- `uuid` prints a fresh UUID. `password` prints a strong random passphrase (generated client side, never stored).
- `qr` renders a QR code for the current page in ASCII.
- `base64 <text>` and `rot13 <text>` for the nerds. Hide a rot13 secret somewhere on the page that unlocks an achievement.
- `morse <text>` plays the text as beeps.
- `emoji` is off-brand given the no-emoji rule; skip it on purpose and print "This site doesn't do emoji. Here's a kaomoji instead."

## Desktop toys and windows

- A boot screen on first visit per session: a BIOS-style text block ("Kwame BIOS v2026, Memory test: 8+ years OK, Detecting PMP... found"), skippable with any key, disabled under reduced motion, shown at most once per session.
- A screensaver after two minutes idle on desktop: flying toasters as an homage (original art, not the trademarked After Dark look), starfield, a bouncing "Kwame V. Taylor" logo that changes to the accent color when it hits a corner, or the 3D pipes idea in the accent color.
- A Recycle Bin icon on the desktop. Drag a window onto it to close it. Open it to see "Deleted" items like "first_draft_logo_v17_final_FINAL.ai" and "spreadsheet_before_cleanup.xlsx". Empty it with a crumple sound.
- Desktop icons (double-click to open) for each page, arranged on a grid, with right-click "Open," "Rename" (fake), and "Properties."
- A right-click context menu on the desktop: "New folder" (adds a folder named "New folder (3)" that lasts for the visit), "Change wallpaper," "Arrange windows," "Refresh," and "About this site."
- Wallpaper picker: solid accent, a subtle grid, a starfield for the Afrofuturism theme, a paper texture, a photo of LA. Saved per session like the accent.
- Window snapping: drag to the left or right edge to snap to half the screen, top edge to maximize, like modern desktops.
- Arrange windows: a taskbar button or keyboard shortcut that tiles every open window neatly, and another that cascades them.
- "Show desktop" button at the far end of the taskbar that minimizes everything.
- Alt+Tab (or Ctrl+` to avoid browser conflicts) window switcher overlay.
- Window resize handles on every window, not just the terminal's double-click.
- Window shake to minimize all others (Aero Shake homage).
- A Notepad window with a short welcome note that visitors can edit, saved for the session. "Save" downloads it as a .txt.
- A Calculator window with a "PMP mode" that computes earned value metrics: enter PV, EV, AC, and it shows CPI, SPI, CV, SV, EAC with plain-English labels. Practical and on-brand.
- A Minesweeper-style game with the mines replaced by "scope creep" and flags as "change requests." Original art, different name, like "Scope Sweeper."
- A Solitaire-like card game using the business card art as the card backs. The fig-1 through fig-7 images already exist as card backs.
- A Paint window (see `paint` above).
- A Clock window with world clocks for cities in the GiveDirectly countries, since Kwame worked across 8 countries.
- A Music player window ("Kwame FM") with a short curated tracklist and a fake equalizer animation, linking out to Spotify. Afrofuturist picks: Sun Ra, Parliament, Janelle Monáe, Flying Lotus, Shabazz Palaces.
- A Sticky notes window where visitors can leave themselves notes during the visit.
- A Guestbook window. Static site, so it'd need a service (Formspree already exists; a "sign the guestbook" form that posts to Formspree with a different form, and Kwame manually adds approved entries to `content.js`). Classic 90s homepage energy.
- A hit counter in the taskbar with the old odometer digits. Could be fake (session-based) or real via a free counter service. A fake one that says "You are visitor #000001" for everyone is funnier and has no privacy cost.
- An "Under construction" GIF-style banner that appears only on the 404 page, drawn in CSS so there's no actual GIF.
- A Webring bar in the footer linking to friends' sites, if Kwame has any. Prev / Random / Next.
- A Tamagotchi-style pet window. Feed it by visiting pages. It gets sad if you never visit the contact page. Name it something from the Homestar universe or an Afrofuturist reference.
- A Breakout game where the bricks are the actual open windows on the desktop. Hitting a window makes it shake; clearing all windows shows the empty desktop with "Say hello" in the middle.
- Window physics toy: toggle gravity so all windows fall to the taskbar and stack, then throw them around. Pairs with `import antigravity`.
- Desktop pets that walk along the top edges of windows (an original small sprite, like a cat or a tiny Kwame).
- A cursor trail toggle in the accent color.
- Confetti when the contact form submits successfully, on the thanks page.
- A "Do not disturb" toggle in the taskbar that pauses the rotating phrase and animations.
- Notifications: occasional toasts from the taskbar such as "Queue Tip: your 7am playlist is ready," "Reminder: hydrate," or "New achievement unlocked." Rare, dismissible, off under reduced motion, and never more than one or two per visit.
- A Calendar window showing availability for new freelance work by month (Open, Limited, Booked). Very practical for a services site.
- A Spotlight / command palette (Cmd+K or Ctrl+K) that searches pages, services, projects, design pieces, and terminal commands from one input.
- A "Properties" dialog for each window showing fake file metadata: "Created 2011, Modified today, Size 1 Kwame."
- A Control Panel window that gathers settings in one place: theme, accent, wallpaper, sound, reduced motion override, font, and "Reset everything."
- A taskbar tray with tiny icons: Wi-Fi (always full), volume (toggles sound), battery (drains as the visitor spends time on the site, charges when they visit Contact).
- The taskbar clock could open a calendar flyout when clicked.
- Multiple desktops (virtual workspaces): Desktop 1 is the current one, Desktop 2 is a "design studio" with only design work, Desktop 3 is a "data lab" with project windows. Switch with Ctrl+Alt+Arrow or a taskbar control.
- A "Screenshot" button that downloads a PNG of the current desktop arrangement (html2canvas or a hand-rolled SVG foreignObject approach). Visitors share their layouts.
- Shareable layouts: encode window positions in the URL hash so a visitor can send someone their exact desktop.

## Achievements

- An Achievements window that tracks eggs found in this session (or across sessions with localStorage, opt-in).
- Badges for: found the Konami code, typed `trogdor`, flipped through all seven figures on the card, changed the accent, switched themes, opened every page, sent a message, survived dysentery, found the rot13 secret, typed 25 commands, stayed five minutes, visited the 404 page, opened the site on a phone and unlocked the lock screen, restored every minimized window.
- Each badge gets a small pixel-art or line icon drawn in SVG, matching the dock icons.
- Completion percentage shown in the save file slot 2, so the save screen finally has a "100%" goal.
- Unlocking all achievements reveals a secret page or a "true ending" message from Kwame.
- A toast in the corner when an achievement unlocks, with a sound if sound is on.
- Achievement-gated cosmetics: unlock a secret accent color (gold) or a secret wallpaper.

## Save file

- Make slot 2 richer: pages visited, commands discovered, accent color chosen, achievements, and a "class" assigned from behavior ("Explorer" if they opened everything, "Speedrunner" if they hit Contact within 30 seconds, "Hacker" if they mostly used the terminal).
- A slot 3 that's "corrupted" with glitchy text. Typing `fsck` in the terminal repairs it and reveals a hidden fact.
- "Load game" button that restores the visitor's last window layout.
- "New game" button that resets the session.
- Export save as a small text file, import it later. Silly, but very on-theme.

## Phone

- Widgets: a now-playing widget, an availability widget, and a "Today in LA" widget with time and a fake forecast.
- Control Center pulled down from the top right with theme, accent, and sound toggles.
- Haptics via `navigator.vibrate` on the lock screen unlock (Android only; no-op on iOS).
- App Library page that lists every "app" including hidden ones once discovered.
- Notification grouping on the lock screen, with swipe to dismiss.
- Face ID joke: tapping the lock icon "scans" and says "Face not recognized. Welcome anyway."
- A Photos app showing the design work as a grid with the same pinch-to-zoom behavior as the native app.
- A Maps app placeholder that shows Los Angeles and says "Remote-friendly."
- A Messages app that's actually the contact form styled as a chat thread, with an opening message from Kwame. This could raise contact form conversions on phones.
- Home screen wallpaper matching the desktop wallpaper picker.
- Dark mode lock screen photo vs. light mode lock screen photo.
- Landscape layout for the phone home screen (currently probably just portrait-friendly).
- Add to Home Screen support: a web app manifest with icons so the phone layout opens full screen like a real app. Pairs with a simple service worker for offline (see "Technical").

## Content and pages

- Fill in the placeholder project descriptions: SpotiScry, GitHub Language Classifier, and the GiveDirectly note all say "A short description will go here." This is the single highest-value content task.
- Add screenshots to projects. Queue Tip especially would benefit from a screenshot or a short looping video.
- A case study page per major project with problem, approach, outcome, and numbers. GiveDirectly and NLACRC work would make strong case studies, within what's shareable.
- A "Now" page (nownownow.com style): what Kwame is working on, reading, listening to, and playing this month.
- A "Uses" page: hardware, software, fonts, and tools Kwame uses for design and data work.
- A Reading list page with Afrofuturist books, with short notes. Octavia Butler, N.K. Jemisin, Nnedi Okorafor, Samuel R. Delany, Tananarive Due.
- A Colophon page explaining how the site was built: plain HTML, CSS, and JS, Newsreader font, no build step, the desktop metaphor, and the eggs (without spoiling all of them).
- A Changelog page generated from commit messages, styled like old software release notes.
- A Testimonials window or section with quotes from clients and colleagues (with permission).
- A Process page: how a freelance engagement works from intro call to handoff, drawn as a process map (which also shows off the "Process mapping and SOPs" service).
- Pricing guidance or "starting at" ranges for services, or a simple "Book a 20-minute call" link via a scheduling service.
- An FAQ for services: timelines, file formats, revisions, payment.
- Before-and-after examples for "Spreadsheet cleanup" and "Record deduplication": a tiny interactive demo where the visitor drags a slider from messy to clean. This sells the service better than any sentence.
- A live demo for "Data consolidation": three tiny fake CSVs that merge into one table with an animation.
- A demo for "Business cards with data viz": a mini generator where visitors type three numbers and see a sample card back render with a chart. Uses the existing card styling.
- A demo for "Custom AI prompt libraries": a static before-and-after showing a generic prompt and a tailored one.
- A "Brand starter" mini tool that suggests color palettes from one picked color using the swatch window's logic, as a taste of the visual identity service.
- A Writing or Notes section for short posts. Markdown files rendered client side with a tiny parser, or hand-written HTML to keep the no-build rule.
- A Speaking or Talks section if any exist.
- A Resume page with a print stylesheet so it prints cleanly to one or two pages, and a "Download PDF" link.
- Organizations Kwame supports ("Bookmarks") could each get a one-line reason why.
- Design gallery: add lightbox navigation with arrow keys, captions with client and year, and a "process" view showing sketches next to the final for a few pieces.
- Design gallery filter state in the URL so a filtered view can be linked.
- Show the business card figures in the design gallery too, with notes about each figure's chart.
- An "Ask me anything" window that's just the terminal facts system with a friendlier input, for visitors who don't know what a terminal is.
- Expand `facts` with more answers: favorite games, current ROM hack, favorite typefaces, favorite data viz, favorite LA spots, how Kwame got into design, why program management.

## Themes and visual

- Seasonal themes that switch automatically by date: snow on windows in December (today is December 4, so this one has good timing), fall leaves in October, a pride palette in June, a Juneteenth note, Halloween terminal eggs (`trick or treat`).
- An Afrofuturism theme: deep purple and gold, starfield wallpaper, a cosmic version of the window chrome. Unlock via `sun ra` or `space is the place`.
- A retro theme: Windows 95 / Mac OS 9 inspired chrome in original art (beveled grey windows), toggled from the Control Panel. Keep it as a homage, not a copy.
- A terminal-green CRT theme with scanlines and slight curvature, for the terminal window only or the whole site.
- A high-contrast theme for accessibility, separate from dark mode.
- A print stylesheet for every page.
- Variable font play: the Newsreader font is variable in optical size and weight. Use the opsz axis more deliberately (display sizes for the hero, text sizes for body), and maybe animate weight on the hero name on hover.
- The rotating phrase could use a typewriter or split-flap animation instead of a swap, respecting reduced motion.
- Hero name hover: letters scatter slightly and return, like a kerning toy (the `kern` egg already hints at this).
- Window open and close animations that zoom from the dock icon, like classic genie effects but subtle.
- Custom cursors per theme (a small arrow drawn in the accent color).
- View Transitions API for page navigations so windows morph between pages instead of a hard reload.
- Accent color applies to more surfaces: selection color, focus rings, scrollbars, and the favicon (dynamic SVG favicon in the chosen accent).
- Dynamic favicon that shows a tiny dot when the terminal has unread output.
- Dynamic document title: "Kwame V. Taylor, PMP" changes to "Come back! Say hello" when the tab loses focus. Tasteful and quick to undo.

## Accessibility

- Audit every window for keyboard reachability: dragging should have a keyboard alternative (the arrow keys move feature exists; document it in a visible "Keyboard" help window).
- Announce terminal output to screen readers with an `aria-live="polite"` region, and make sure long eggs aren't announced in full by default.
- Reduced motion: verify every animation (Trogdor flames, rickroll, boot screen, confetti, matrix) has a still alternative.
- A "Plain mode" link that shows every page as a simple document with no desktop metaphor, for people who find the desktop confusing or are on assistive tech. Could also be what search engines index.
- Check color contrast for every swatch accent against both themes, and nudge or disable swatches that fail. A small runtime contrast check could pick a readable text color on top of the accent.
- Focus trapping inside phone sheets and the lock screen.
- Skip links already exist; add landmark labels audit.
- Test with VoiceOver on iOS and TalkBack on Android, since the phone layout is elaborate.
- Make sure the business card image alt text matches the latest card design.

## Technical work

- Automate the `?v=` cache-busting codes. Right now every page's `?v=` is updated by hand after editing assets. Options: a tiny GitHub Action that rewrites `?v=` to the commit SHA on push to main, or a pre-commit hook script. Keeps the no-build-step promise for editing while removing a manual chore.
- Add a GitHub Action that runs an HTML validator and a link checker on every push and opens an issue on failure.
- Add Lighthouse CI in an Action to track performance, accessibility, best practices, and SEO scores over time.
- Split `site.js` (61 KB) into a few files by concern (desktop, terminal, phone, eggs), loaded with `defer`. Or keep one file but lazy-load the eggs module on first terminal use. Faster first paint on phones.
- Similarly, the Trogdor flames and other heavy eggs could be loaded only when invoked.
- Self-host the Newsreader font (subset to Latin) to remove the Google Fonts dependency, improve privacy, and speed up first paint.
- Add `font-display: swap` behavior check and preload the font file.
- Compress and convert images to AVIF/WebP with `<picture>` fallbacks. The card figures are PNGs and could shrink a lot.
- Add `width` and `height` attributes to images to prevent layout shift.
- Add a web app manifest and icons (pairs with phone "Add to Home Screen").
- Add a small service worker for offline support with a custom offline page styled as a disconnected desktop ("No signal. The terminal still works."). The terminal could genuinely still work offline.
- Open Graph and Twitter card meta tags with a designed share image for every page (a 1200x630 image of the desktop). Links shared on LinkedIn currently probably show a plain title.
- JSON-LD structured data: Person schema with name, job title, location, and sameAs links to LinkedIn and GitHub. ProfessionalService schema for the services page.
- `sitemap.xml` and `robots.txt`.
- A `humans.txt` crediting Kwame, and listing the inspirations. Then the terminal's `cat humans.txt` reads it.
- A `security.txt` (minor, but fun for a technical person's site; only include a contact method Kwame is comfortable publishing, which per the README probably means the contact page URL rather than an email).
- Canonical URLs on each page.
- Check that the 404 page works for deep paths and has the terminal available ("Page not found. Try `ls`.").
- A Content Security Policy via meta tag, now that the site is mostly self-contained. The rickroll and YouTube embeds need allowances.
- Formspree: add client-side validation messages that match the site's voice, and a retry state if the network fails.
- Contact form: add a "What's this about?" select with the service names from `content.js`, so inquiries arrive pre-sorted.
- Contact form: prefill the service when arriving from a service's "Ask about this" link (`contact.html?service=spreadsheet-cleanup`).
- Track nothing by default. If analytics are wanted, use a privacy-friendly option (Plausible, GoatCounter) and note it in the colophon. GoatCounter has a free tier for personal sites.
- Unit tests for the pure functions in `site.js` (slug, esc, fuzzy match if added) with a zero-dependency test page or Node's built-in test runner.
- Playwright smoke test in CI: open each page on a desktop and a phone viewport, check for console errors, type `help` in the terminal, submit nothing, take screenshots for visual review.
- Visual regression screenshots per commit, posted as an Action artifact.
- An `.editorconfig` for consistent whitespace.
- A `CONTRIBUTING.md` or expand the README for future collaborators (or future Kwame).
- Move the inline theme-boot script into a tiny shared file, or keep it inline but identical across pages with a check in CI that all pages match.
- Check the `localStorage.removeItem("accent")` and `removeItem("save2")` cleanup lines in the head script: they look like migration code from older versions and could be removed after enough time has passed.
- Make content.js typed with JSDoc comments so editors give autocompletion when adding projects or services.
- Validate content.js in CI: every project has `name` and `text`, every `homeServices` entry matches a service name, every image path exists.
- An internal style lint in CI that flags em dashes and emojis in HTML and content.js, enforcing the README's writing style rules automatically. Also flag missing `&#xFE0E;` after arrows. This one is cheap and directly useful.
- A check that no email address, phone number, or street address appears in the repo (regex scan in CI), enforcing the "Before committing" rules.
- An EXIF check in CI that fails if any image under `assets/img/` contains GPS metadata.

## Writing and copy

- Tighten the GiveDirectly project text once the note is written; numbers make it land (households reached, countries, payment volume handled).
- On the About page, the NLACRC entry could add one concrete outcome with a number.
- On services, each `line` could add a "Typical turnaround" note.
- The home page tagline rotates through 17 phrases. Consider ordering them so the first three seen are the most hireable ones.
- A short "Currently booking for January" line in the hero during slow seasons.
- Fix any remaining placeholder copy found by a grep for "will go here."

## Bigger swings

- A real AI chat in the terminal, scoped to Kwame's public info, using a small serverless function (Cloudflare Worker) so the API key never ships to the browser. This matches the "Custom AI prompt libraries" service and would be a live demo of it. Needs rate limiting and a cost cap.
- A "Hire Kwame" quest: a short point-and-click adventure on the desktop where the visitor collects three items (the PMP certificate, a dataset, and a logo) to unlock the contact form. The `sudo hire kwame` egg already teases this.
- A multiplayer cursor presence feature where visitors see other visitors' cursors on the desktop in real time (would need a small realtime backend like PartyKit or a free Cloudflare Durable Object). Fun, but think about moderation and cost.
- A daily puzzle (like the wordle idea) that gives people a reason to come back.
- A small, original browser game in the style of an Oregon Trail homage but about running a program: "The Program Trail." You manage budget, scope, and team morale across milestones. Random events: "Your stakeholder has dysentery." Ending screen recommends contacting Kwame. Original setting, writing, and art, with the Oregon Trail references kept to jokes in the terminal.
- A data viz playground: drop in a CSV and get a cleaned preview and a chart, all client side. A working demo of the spreadsheet cleanup service.
- A design generator that produces a mini brand board from a few inputs, exported as PNG.
- Localize the site into Spanish, given LA and the NLACRC community.
- An RSS feed for the Notes or Changelog page.

## Housekeeping

- Tag a release when a big batch of eggs ships, with release notes written like a 90s software readme.
- Periodically review the `secrets` list so `cat .secrets` stays fresh and includes newer eggs.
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
