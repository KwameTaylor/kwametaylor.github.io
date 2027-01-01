# Glossary

The words this site's code, checks, and documents use. Use these and no near-synonyms, in code names, commit messages, and anything Kwame reads.

- **Desktop**: the home page on a computer. Windows sit on it and can be dragged.
- **Window**: a `.win` section with a title bar. On an inner page, the one frame the page's content sits in.
- **Dock**: the row of tabs in the taskbar for minimized windows. **Taskbar**: the bar at the foot of the desktop.
- **Phone**: the layout at 700 pixels wide or less. **Stacked**: the layout at 900 wide or less, or a short touch screen, where windows stack in a column. **Computer**: everything wider.
- **Lock screen**, **home screen**, **widget**, **app**, **sheet**: the parts of the phone layout. A sheet is a window opened over the home screen.
- **Plain page**: what a visitor gets with scripts off or when one of the page's script files fails to load. Nothing on it needs a script.
- **Static part**: HTML written into a page between `<!--static:NAME-->` marks by `tests/static.js`, using the scripts' own functions (their "Page parts").
- **Stamp**: the `?v=` code on each link to a script or stylesheet, set by `node tests/check.js --stamp`.
- **Fact**: one terminal answer in `answers.js`, with its `keys`. **Gap**: a question in `tests/terminal/questions.txt` nobody has written an answer for.
- **Egg**: a hidden terminal command or desktop toy.
- **Check**: one named test. **Report-only job**: a GitHub job that shows its result and never fails a commit.
- **Review list**: the one list at the end of a run of everything drafted or decided for Kwame to revise.
- **Limit**: a number in `tests/limits.json`.
