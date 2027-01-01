---
name: accessibility
description: Audit a page or screen of this site for WCAG 2.2 AA and fix what is found. Use before shipping anything a visitor touches, when triaging axe findings, and when a keyboard, screen reader, contrast, or motion problem is reported.
---

# Accessibility

The site is a desktop of draggable windows on a computer and a phone of sheets on a phone. Both are unusual, so an automated pass is a smoke test and the manual pass is the audit.

## 1. Automated pass

Run axe-core in the browser the tests use, against every page, in each layout mode and both themes, and against the states a visitor reaches: a window open, the Start menu open, a phone sheet open, the lock screen, the terminal with its keyboard, the contact form with an error. `tests/browser/run.js` shows how to open the site in each state.

Group findings by harm:

- Critical: blocks access (a control with no name, content a screen reader cannot reach).
- Serious: makes content hard to reach (low contrast, a missing label, a control inside a control).
- Moderate: costs extra effort (a skipped heading level, a region with no name).
- Minor: polish.

Confirm each finding in the page before fixing it. Automated tools report false positives on hidden and inert content.

## 2. Keyboard

- Tab through everything. Focus is always visible and never lands on something hidden.
- Enter and Space activate; Escape closes the Start menu, a dialog, and a sheet.
- Focus moves into a window, dialog, or sheet when it opens and returns to what opened it when it closes.
- A closed sheet or minimized window is `inert` or `hidden`, never only moved off screen.
- No trap: the terminal input and the on-screen keyboard can both be left with Tab.

## 3. Screen reader structure

- One `h1` a page, headings in order, landmarks named when a page has two of a kind (two `nav` elements need different names).
- A control's name says what it does. A decorative glyph is hidden; an informative one has text.
- Changes are announced: notices and terminal output sit in a live region that is in the page from the start.
- No button inside a button, no link inside a button.

## 4. Seeing

- Contrast: 4.5 to 1 for text, 3 to 1 for large text and for the edges of controls, in both themes and with every accent color a visitor can pick. Placeholder text counts.
- Zoom to 200 percent and narrow to 320 pixels: nothing overlaps or needs a sideways scroll, apart from tables that scroll in their own box.
- `prefers-reduced-motion`: snow, confetti, window animations, and typed-out text stop or shorten.
- Forced colors: controls keep a visible edge.
- Touch targets on the phone are at least 24 by 24 pixels, and 44 where there is room.

## 5. Fix

Use the right element first (a `button`, a `label`, a heading). Add ARIA only where HTML cannot say it. Each fix gets a check in `tests/browser/checks/` so it cannot come back, then the automated pass again.

## 6. Say what was not tested

Automated tools and a keyboard do not stand in for VoiceOver, TalkBack, or a real phone. Name what was not run.

Adapted from Addy Osmani's `accessibility-engineering` skill (MIT). See `../README.md`.
