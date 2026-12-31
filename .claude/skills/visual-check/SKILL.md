---
name: visual-check
description: Look at the site the way a visitor does and judge it as a design. Use before calling any visual change done, when Kwame gives design feedback, and when reviewing how a page or screen looks on a phone, tablet, or computer.
---

# Visual check

Passing checks say the page works. They do not say it looks right. Take pictures and read them.

## Take the pictures

- Sizes: a phone (390 by 844), a small phone (360 by 640), a tablet (820 by 1180), a laptop (1280 by 800), a wide screen (1920 by 1080). Add a phone on its side when the change touches the phone layout.
- Both themes, and at least two accent colors when color is involved.
- The states a visitor reaches: a window open, a sheet open, the lock screen, the keyboard up, a long answer in the terminal, an empty state, an error.
- `tests/browser/run.js --shots` saves a picture of every page at every size in `tests/browser/shots/`. For anything else, drive the page with Playwright from the scratch folder.
- Take a "before" picture first when changing something that exists.

## Read each picture

1. **First glance.** What does the eye land on, and is that the most useful thing on the screen?
2. **Hierarchy.** One clear title, then supporting text, then detail. Sizes and weights step down in order.
3. **Spacing and alignment.** Edges line up. Gaps between related things are smaller than gaps between unrelated things. Nothing touches a screen edge or another element by accident.
4. **Type.** Line length is comfortable, nothing is clipped or wraps one orphan word, and small text is still readable on the phone.
5. **Fit.** Nothing overflows, hides under the dock, the keyboard, or a notch, or needs a sideways scroll.
6. **Consistency.** The same kind of thing looks the same everywhere: buttons, cards, headings, links.
7. **Recognition.** A thing meant to look like something (snow, a message bubble, a lock screen) reads as that thing at a glance. If it needs explaining, it missed.

## Standing direction from Kwame

- On a phone, rounded shapes belong to the home and lock screens. An opened app looks like the website, with square edges. The Contact page's message bubbles are the exception: rounded, with a tail on the correct side.
- The terminal's own keyboard is already open when the terminal opens on a phone, so the phone's keyboard never appears.
- The terminal's tappable questions are for phones only, in the terminal's own typeface.
- Before designing a seasonal or playful effect, look at how well-known sites and apps draw the same thing.
- The home page's first screen stays spare: the name and one line under it. Show Kwame an addition to it as a picture and wait for a yes before it goes in the repository.

## Finish

Fix what the reading found, retake the pictures, and compare them side by side with the "before" set. Send Kwame the pictures that show a change they asked for. Name what was not looked at (a real iPhone, Safari, a screen reader) instead of implying it was.
