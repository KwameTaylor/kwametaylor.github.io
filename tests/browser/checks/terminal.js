/* What the home page's terminal and the small one say and do. run.js, one folder up, loads this file and hands it the tools named in the first line;
   they are explained there. */
"use strict";
module.exports = function (kit) {
  var check = kit.check, open = kit.open, settle = kit.settle, say = kit.say, css = kit.css, fs = kit.fs, path = kit.path, ROOT = kit.ROOT;

  check("computer: the terminal answers", async function (t) {
    var s = await open("computer"); await s.go("index.html");
    t.ok(/Commands: ls/.test(await say(s.page, "help")), "help did not list the commands");
    t.ok(/None of the 11 listed hidden commands found yet/.test(await say(s.page, "achievements")), "achievements should start at none");
    await say(s.page, "comic sans"); await say(s.page, "top"); await say(s.page, "yes");
    t.ok(!(await s.page.evaluate(function () { return document.documentElement.classList.contains("comic"); })), "a command typed in place of yes or no should take the Comic Sans question back");
    var all = await say(s.page, "help --all");
    t.ok(/cat projects\/<name>/.test(all) && /theme dark/.test(all) && /Tab: finish a word/.test(all) && !/trogdor|neofetch|rickroll/.test(all), "help --all should list every built-in command and no hidden one: " + all);
    t.ok(/services\.html/.test(await say(s.page, "ls")), "ls did not list the pages");
    await say(s.page, "cat humans.txt"); await settle(s.page, 400);
    var credit = fs.readFileSync(path.join(ROOT, "humans.txt"), "utf8").split("\n")[1];
    t.ok(credit && (await s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.textContent; })).indexOf(credit) >= 0, "cat humans.txt did not print the file");
    t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), "a plain question did not get the introduction");
    t.ok(await css(s.page, "#asks", "display") === "none", "the question buttons should only show on phones");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("computer: every command the terminal knows gets its own answer", async function (t) {
    /* The commands are read from home.js, and the fixed replies from answers.js, so a new one is covered as soon as it is written. Typed in one go, before any of them can leave the page. */
    var code = fs.readFileSync(path.join(ROOT, "assets/js/home.js"), "utf8"), names = {};
    code.slice(code.indexOf("/* Hidden commands, in groups"), code.indexOf("/* Snow: December 22")).replace(/\bv === "([^"]+)"/g, function (m, x) { if (!/^(yes|y|no|n)$/.test(x)) names[x] = 1; });
    require("../../site-data.js").load().replies.forEach(function (r) { r.type.forEach(function (x) { names[x] = 1; }); });
    var list = Object.keys(names); t.ok(list.length > 100, "only " + list.length + " commands were found");
    var s = await open("computer", { still: true }); await s.go("index.html"); await settle(s.page, 600);
    /* Two of them open another page after a moment. A 204 answer keeps the browser where it is. */
    await s.page.route(/\.html/, function (route) { return route.fulfill({ status: 204, body: "" }); });
    var lost = await s.page.evaluate(function (list) {
      var out = document.querySelector("#tout"), ti = document.querySelector("#ti"), form = document.querySelector("#tf");
      return list.map(function (q) { out.textContent = ""; ti.value = q; form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true })); return [q, out.children.length < 2, /have that on file|Did you mean/.test(out.textContent)]; });
    }, list);
    /* A few print a line at a time, or after a moment */
    for (var late of lost.filter(function (x) { return x[1]; })) {
      await s.page.evaluate(function () { document.querySelector("#tout").textContent = ""; }); await say(s.page, late[0]);
      late[1] = !(await s.page.waitForFunction(function () { return document.querySelector("#tout").children.length > 1; }, null, { timeout: 4000 }).catch(function () { return false; }));
    }
    lost = lost.filter(function (x) { return x[1] || x[2]; }).map(function (x) { return x[0]; });
    t.ok(!lost.length, "these commands get no answer, or the one for a question the terminal does not know: " + lost.join(", "));
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("computer: the terminal points to a case study and opens it", async function (t) {
    var s = await open("computer"); await s.go("index.html");
    await say(s.page, "tell me about payments");
    t.ok(await s.page.locator('#tout a[href="payment-automation-rollout.html"]').count() === 1, "an answer about payments should link to its case study: " + await s.page.locator("#tout").innerText());
    await s.page.fill("#ti", "open this-w"); await s.page.press("#ti", "Tab"); t.ok((await s.page.inputValue("#ti")).trim() === "open this-website", "Tab should finish a case study's name");
    await s.page.press("#ti", "Enter"); await s.page.waitForURL(/this-website\.html$/); t.ok(!s.errors.length, s.errors.join("; ")); await s.close();
    var n = await open("computer"); await n.go("not-a-page-here"); await n.page.fill("#ti", "open ai-prompt-library"); await n.page.press("#ti", "Enter"); await n.page.waitForURL(/ai-prompt-library\.html$/); await n.close();
  });

  check("computer: the terminal works like a shell: history, arrows, and Tab", async function (t) {
    var s = await open("computer"); await s.go("index.html");
    var val = function () { return s.page.evaluate(function () { return document.querySelector("#ti").value; }); };
    var lastLine = function () { return s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.textContent; }); };
    var key = async function (k) { await s.page.keyboard.press(k); await settle(s.page, 60); };
    await say(s.page, "ls"); await say(s.page, "what does Kwame do");
    t.ok(/^ 1  ls\n 2  what does Kwame do\n 3  history$/.test(await say(s.page, "history")), "history should list what was typed, numbered: " + JSON.stringify(await lastLine()));
    t.ok(/services\.html/.test(await say(s.page, "!1")), "!1 should run the first command again");
    t.ok(/services\.html/.test(await say(s.page, "!!")), "!! should run the last command again");
    t.ok(/No command number 99/.test(await say(s.page, "!99")), "!99 should say there is no such command");
    t.ok(await say(s.page, "pwd") === "/" && /already home/.test(await say(s.page, "cd ..")) && /No such page/.test(await say(s.page, "cd nowhere")), "pwd and cd should answer");
    await s.page.focus("#ti"); await s.page.keyboard.type("half a thou");
    await key("ArrowUp"); t.ok(await val() === "cd nowhere", "the up arrow should bring back the last command and showed: " + await val());
    await key("ArrowUp"); await key("ArrowUp"); t.ok(await val() === "pwd", "the up arrow should keep going back and showed: " + await val());
    await key("ArrowDown"); await key("ArrowDown"); await key("ArrowDown"); t.ok(await val() === "half a thou", "the down arrow should come back to what was being typed and showed: " + await val());
    await s.page.fill("#ti", "hist"); await key("Tab"); t.ok(await val() === "history", "Tab should finish hist as history and gave: " + await val());
    await s.page.fill("#ti", "op"); await key("Tab"); t.ok(await val() === "open ", "Tab should finish op as open and a space and gave: " + JSON.stringify(await val()));
    await s.page.keyboard.type("con"); await key("Tab"); t.ok(await val() === "open contact", "Tab should finish the page name and gave: " + await val());
    await s.page.fill("#ti", "c"); await key("Tab");
    t.ok(await val() === "c" && await lastLine() === "cd  cat  clear  cal  color" && await s.page.evaluate(function () { return document.activeElement.id; }) === "ti", "Tab on c should list cd, cat, clear, cal, and color and stay in the terminal: " + await lastLine());
    await key("Tab"); t.ok(await s.page.evaluate(function () { return document.activeElement.id; }) !== "ti", "a second Tab with nothing left to finish should move on to the next control");
    await s.page.fill("#ti", "trog"); await key("Tab"); t.ok(await val() === "trog", "Tab should not give away a hidden command nobody has found");
    await say(s.page, "trogdor"); await settle(s.page, 300); await s.page.fill("#ti", "trog"); await s.page.focus("#ti"); await key("Tab"); t.ok(await val() === "trogdor", "Tab should finish a hidden command once it has been found: " + await val());
    await s.page.fill("#ti", "cat p"); await s.page.focus("#ti"); await key("Tab"); t.ok(await val() === "cat projects/" && /queue-tip/.test(await lastLine()), "Tab on cat p should fill in projects/ and list the projects: " + await val());
    await s.page.keyboard.type("du"); await key("Tab"); t.ok(await val() === "cat projects/duel-magician", "Tab should finish a project name: " + await val());
    await s.go("about.html"); await s.go("index.html");
    t.ok(/^ 1  ls\n/.test(await say(s.page, "history")), "history should survive a visit to another page");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("computer: the terminal's clock, files, settings, and small eggs", async function (t) {
    var s = await open("computer"); await s.go("index.html");
    var html = function () { return s.page.evaluate(function () { return document.querySelector("#tout").lastElementChild.innerHTML; }); };
    t.ok(await say(s.page, "date") === "Tuesday, November 10, 2026, 6:30 PM in Los Angeles", "date should give the day and time in Los Angeles");
    var cal = await say(s.page, "cal");
    t.ok(/November 2026\nSu Mo Tu We Th Fr Sa\n 1  2  3  4  5  6  7\n/.test(cal) && /29 30$/.test(cal) && /<b>10<\/b>/.test(await html()), "cal should draw this month with today marked: " + JSON.stringify(cal));
    t.ok(/^Los Angeles: .+[.!]$/.test(await say(s.page, "weather")), "weather should answer");
    t.ok(await say(s.page, "theme dark") === "Dark mode." && await s.page.evaluate(function () { return document.documentElement.getAttribute("data-theme"); }) === "dark", "theme dark should switch to dark mode");
    t.ok(await say(s.page, "theme dark") === "Already dark." && await say(s.page, "light mode") === "Light mode.", "theme should say when nothing changed, and switch back");
    var list = await say(s.page, "ls projects");
    /* Read the order from content.js, so moving a project never breaks this check */
    var slugs = await s.page.evaluate(function () { return window.SITE.projects.map(function (p) { return p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }); });
    t.ok(list.indexOf(slugs.join("  ")) === 0 && list.slice(-("cat projects/" + slugs[0]).length) === "cat projects/" + slugs[0], "ls projects should list every project in the site's order and end with an example: " + list);
    t.ok(/^Queue Tip\n[\s\S]*podcast[\s\S]*open projects/.test(await say(s.page, "cat projects/queue-tip")) && /projects\.html/.test(await html()), "cat projects/queue-tip should print the project with a link");
    t.ok(/KNN text classifier/.test(await say(s.page, "less projects/github-language-classifier")), "less should print a project's description, like cat");
    t.ok(/No such project/.test(await say(s.page, "cat projects/nope")), "an unknown project should say so");
    t.ok(/services\.html[\s\S]*queue-tip[\s\S]*humans\.txt$/.test(await say(s.page, "tree")), "tree should draw the site");
    var fetched = await say(s.page, "neofetch");
    t.ok(/kwame@la/.test(fetched) && /OS: Kwame OS 2026/.test(fetched) && /Theme: Light/.test(fetched) && /Accent: Yellow/.test(fetched) && /Uptime: \d/.test(fetched), "neofetch should print the system card: " + fetched);
    t.ok(/FAVORITE_LANGUAGE=Python/.test(await say(s.page, "env")) && await say(s.page, "echo $PATH") === "/services:/projects:/design:/about:/contact" && await say(s.page, "echo Hi <b>there</b>") === "Hi <b>there</b>", "env and echo should answer, and echo should print tags as text");
    var eggs = { "git blame": /typos too/, "42": /What was the question/, "hello world": /System\.debug/, "fibonacci": /^0, 1, 1, 2, 3, 5, 8/, "standup": /Blockers: needs coffee/, "raci": /Informed     you/, "easter": /already in an Easter egg/, "konami": /anywhere on this page/, "earthseed": /All that you touch you change/, "make": /No rule to make target/, "rm about": /Permission denied/, "ssh kwame@la": /Connection established/, "npm install kwame": /added 1 program manager/, "pip install kwame": /Successfully installed/ };
    for (var q in eggs) { var got = await say(s.page, q); t.ok(eggs[q].test(got), q + " gave: " + got); }
    t.ok(/coffee\.exe +98%/.test(await say(s.page, "top")), "top should list the processes");
    t.ok(/Home +\u2588/.test(await say(s.page, "gantt")) && /Mitigation: open contact/.test(await say(s.page, "risk register")) && /Continue: finding hidden commands/.test(await say(s.page, "retro")), "gantt, risk register, and retro should print their charts");
    t.ok(/Monitoring and Controlling/.test(await say(s.page, "process groups")) && /Float: zero/.test(await say(s.page, "critical path")) && /Fool/.test(await say(s.page, "plugh")) && /You meant ls/.test(await say(s.page, "sl")), "process groups, critical path, plugh, and sl should answer");
    var moo = await say(s.page, "cowsay Hello there");
    t.ok(/< Hello there >/.test(moo) && /\(oo\)/.test(moo), "cowsay should draw the cow saying the words, capitals kept: " + moo);
    t.ok((await say(s.page, "8ball will this ship on time")).length > 10 && /Please what/.test(await say(s.page, "please")), "8ball and please should answer");
    await say(s.page, "please pwd"); await settle(s.page, 300);
    t.ok(/Since you asked nicely,[\s\S]*kwame \$ pwd\s*\/\s*$/.test(await s.page.locator("#tout").innerText()), "please pwd should run pwd: " + (await s.page.locator("#tout").innerText()).slice(-80));
    await say(s.page, "ping kwame"); await s.page.waitForTimeout(2200);
    var out = await s.page.locator("#tout").innerText();
    t.ok((out.match(/64 bytes from kwame: time=\d+\.\d ms/g) || []).length === 4 && /Kwame is reachable/.test(out), "ping kwame should print four replies and the last line");
    await say(s.page, "traceroute kwame"); await s.page.waitForTimeout(2400);
    t.ok(/5  nlacrc\.la +2025\s+Destination reached: Los Angeles\./.test(await s.page.locator("#tout").innerText()), "traceroute kwame should end at NLACRC in Los Angeles");
    await say(s.page, "hack"); await s.page.waitForTimeout(2800);
    t.ok(/You didn.t find the white rabbit/.test(await s.page.locator("#tout").innerText()), "hack should end with the white rabbit line");
    var cv = await say(s.page, "curl kwametaylor.github.io/resume");
    t.ok(/KWAME V\. TAYLOR, PMP/.test(cv) && /GiveDirectly, 2021 to 2023/.test(cv) && /open contact/.test(cv) && !/@|\d{3}[-. ]\d{4}/.test(cv), "curl kwametaylor.github.io/resume should print the short resume, with no email or phone number: " + cv.slice(0, 80));
    var d20 = /^d20: (\d+)$/.exec(await say(s.page, "roll")), d3 = /^3d6\+2: (\d) \+ (\d) \+ (\d) \+ 2 = (\d+)$/.exec(await say(s.page, "roll 3d6+2"));
    t.ok(d20 && +d20[1] >= 1 && +d20[1] <= 20, "roll should roll a d20");
    t.ok(d3 && +d3[1] + +d3[2] + +d3[3] + 2 === +d3[4] && +d3[1] <= 6, "roll 3d6+2 should show the dice and add them up: " + await say(s.page, "roll 3d6+2"));
    t.ok(/try roll d20/.test(await say(s.page, "roll 99d6")) && /try roll d20/.test(await say(s.page, "roll the dice")), "a roll it cannot make should say how");
    var wide = await s.page.evaluate(function () { return document.querySelector(".termwin").offsetWidth; });
    t.ok(/Scope increased/.test(await say(s.page, "scope creep")) && await s.page.evaluate(function () { return document.querySelector(".termwin").offsetWidth; }) === wide + 14, "scope creep should make the terminal a little bigger");
    for (var sc = 0; sc < 6; sc++) await say(s.page, "scope creep");
    t.ok(/Scope frozen/.test(await say(s.page, "scope creep")) && await s.page.evaluate(function () { return document.querySelector(".termwin").offsetWidth; }) === wide + 84, "scope creep should stop after six");
    t.ok(/dangerous to go alone/.test(await say(s.page, "zelda")) && /contact\.html/.test(await html()), "zelda should hand over the contact link");
    t.ok(/Error 418/.test(await say(s.page, "make coffee")) && /contact form/.test(await say(s.page, "hello")), "make coffee and hello should still answer as before");
    t.ok(/found this visit: 1 of 11\nneofetch\n/.test(await say(s.page, "achievements")), "achievements should count neofetch, typed above: " + await say(s.page, "achievements"));
    var hint1 = await say(s.page, "secret"), hint2 = await say(s.page, "secret");
    t.ok(/^(Try|Hint|Ask|Real|Some)/.test(hint1) && hint1 !== hint2, "secret should give a different hint each time: " + hint1 + " / " + hint2);
    await say(s.page, "coffee");
    t.ok(/found this visit: 2 of 11\nneofetch, coffee\n/.test(await say(s.page, "achievements")), "achievements should count a hidden command once it is typed");
    var icon = function () { return s.page.evaluate(function () { return decodeURIComponent(document.querySelector('link[rel="icon"]').getAttribute("href")); }); };
    var accent = function () { return s.page.evaluate(function () { return getComputedStyle(document.documentElement).getPropertyValue("--sel").trim(); }); };
    t.ok(/The accent is yellow/.test(await say(s.page, "color")) && await icon() === "favicon.svg", "color alone should name the accent, and the tab icon should start as the file");
    t.ok(await say(s.page, "color sky") === "Accent set to sky." && await accent() === "#a9c8ee" && /fill="#a9c8ee"/.test(await icon()), "color sky should set the accent and the tab icon: " + await accent());
    t.ok(await s.page.locator('#sw button[aria-label="Sky"]').getAttribute("aria-pressed") === "true", "the Sky swatch should show as picked");
    t.ok(await say(s.page, "color #ff00ff") === "Accent set to #ff00ff." && await accent() === "#ff00ff" && await s.page.locator('#sw button[aria-pressed="true"]').count() === 0, "color #ff00ff should set the accent, with no swatch picked");
    t.ok(/too dark to read on/.test(await say(s.page, "color #000080")) && /not a color I know/.test(await say(s.page, "color banana")) && await accent() === "#ff00ff", "a dark color or a made-up one should be turned down and change nothing");
    await s.go("about.html"); t.ok(/fill="#ff00ff"/.test(await icon()), "the tab icon should keep the accent on other pages"); await s.go("index.html");
    t.ok(await say(s.page, "color reset") === "Back to yellow." && await icon() === "favicon.svg", "color reset should bring back yellow and the icon file");
    t.ok(await s.page.evaluate(function () { var p = document.querySelector(".hero p") || document.querySelector("p"); return getComputedStyle(p, "::selection").backgroundColor; }) === "rgb(255, 226, 74)", "selected text should be highlighted in the accent");
    await say(s.page, "card"); await settle(s.page, 400);
    t.ok(await s.page.locator('.desk .win[aria-label="Business card"]').isVisible(), "card should open the business card");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("computer: please never repeats itself, and capitals do not hide a command", async function (t) {
    var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
    await say(s.page, "pwd");
    var out = await say(s.page, "!! please"); await settle(s.page, 700);
    var lines = await s.page.locator("#tout p").count(); await settle(s.page, 500);
    t.ok(/Please what/.test(out) && await s.page.locator("#tout p").count() === lines && +(await s.page.evaluate(function () { return sessionStorage.getItem("ran"); })) < 5, "!! please should be refused, not run forever");
    await say(s.page, "please pwd"); await settle(s.page, 300);
    t.ok(/kwame/.test(await s.page.locator("#tout").innerText()), "please before a command should still run it");
    out = await say(s.page, "COWSAY Hello There");
    t.ok(/< Hello There >/.test(out), "cowsay should work in capitals and keep the words as typed: " + out.slice(0, 60));
    t.ok(!/Mitigation: open contact/.test(await say(s.page, "raid")) && !/Mitigation: open contact/.test(await say(s.page, "risks")), "the plain words raid and risks should get their real answers, not the joke");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("computer: SQL, grep, a table of the visit, and git log in the terminal", async function (t) {
    var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
    var n = await s.page.evaluate(function () { return SITE.services.length; });
    var out = await say(s.page, "SELECT * FROM services;");
    t.ok(out.indexOf(" id | name") === 0 && out.indexOf("(" + n + " rows)") > -1 && out.indexOf("Spreadsheet cleanup") > -1, "select * from services should list every service: " + out.slice(0, 80));
    t.ok(/^ count\n-+\n\s+\d+\n\(1 row\)$/.test(await say(s.page, "select count(*) from projects")), "count(*) should count the projects");
    out = await say(s.page, "select name from services where name like '%data%' order by name desc limit 1;");
    t.ok(/\(1 row\)/.test(out) && /data/i.test(out) && out.indexOf("Spreadsheet") < 0, "where, order by, and limit should narrow the list: " + out);
    t.ok(/relation "kwame" does not exist/.test(await say(s.page, "select * from kwame")) && /column "price" does not exist/.test(await say(s.page, "select price from services")), "an unknown table or column should say so");
    t.ok(/services\n projects\n\(2 tables\)/.test(await say(s.page, "show tables")) && /Table services: id, name, line/.test(await say(s.page, "describe services")), "show tables and describe should work");
    out = await say(s.page, "DROP TABLE services;");
    t.ok(/Bobby Tables/.test(out) && await s.page.locator('#tout a[href="https://xkcd.com/327/"]').count() === 1 && /\(\d+ rows\)/.test(await say(s.page, "select * from services")), "drop table should be refused, with the comic, and drop nothing");
    t.ok(/permission denied/.test(await say(s.page, "delete from services")), "the tables should be read-only");
    out = await say(s.page, "grep dedup");
    t.ok(/services: Record deduplication and matching/.test(out) && /\(\d+ match(es)?/.test(out) && await s.page.locator('#tout a[href="services.html#record-deduplication-and-matching"]').count() >= 1, "grep should find a service and link to it: " + out);
    t.ok(/nothing matches &lt;img|nothing matches <img/.test(await say(s.page, "grep <img src=x onerror=alert(1)>")) && await s.page.locator("#tout img").count() === 0, "grep should print what was typed as plain text");
    t.ok(/usage: grep/.test(await say(s.page, "grep")), "grep alone should say how to use it");
    out = await say(s.page, "df");
    t.ok(/visit\.describe\(\)/.test(out) && /pages\s+1 of 6/.test(out) && /commands\s+\d+/.test(out) && /class\s+(Visitor|Hacker)/.test(out), "df should describe the visit: " + out);
    out = await say(s.page, "git log");
    t.ok(/^[0-9a-f]{7} /.test(out) && out.split("\n").length >= 4 && await s.page.locator('#tout a[href*="/commits/main"]').count() === 1, "git log should print a few commits and a link to the rest");
    t.ok(/Python/.test(await say(s.page, "sql")) && /8M\+/.test(await say(s.page, "pandas")), "sql and pandas alone should still answer with Kwame's experience");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("computer: write kwame opens a new message with the words in it", async function (t) {
    var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
    t.ok(/then your message/.test(await say(s.page, "write kwame")), "write kwame alone should say how to use it");
    await say(s.page, "write kwame I have a Spreadsheet problem & 2 questions");
    await s.page.waitForURL(/contact\.html\?msg=/, { timeout: 5000 });
    await settle(s.page, 500);
    t.ok(await s.page.inputValue("#message") === "I have a Spreadsheet problem & 2 questions", "the message should be filled in as typed, and was: " + await s.page.inputValue("#message"));
    t.ok(await s.page.inputValue("#name") === "", "nothing else should be filled in");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("computer: shutdown shows the old orange line, and any key starts the site again", async function (t) {
    var s = await open("computer"); await s.go("index.html"); await settle(s.page, 900);
    t.ok(/Shutting down/.test(await say(s.page, "shutdown")), "shutdown should say it is shutting down");
    await settle(s.page, 800);
    t.ok(await s.page.locator(".wipe.off").isVisible() && await s.page.evaluate(function () { return document.activeElement.className; }) === "wipe off", "shutdown should cover the screen and take the keyboard");
    await s.page.waitForTimeout(1600);
    t.ok(/safe to turn off/.test(await s.page.locator(".wipe.off").textContent()) && await css(s.page, ".wipe.off b", "color") === "rgb(255, 154, 46)", "the orange line should show after a moment");
    var cover = await s.page.locator(".wipe.off").boundingBox();
    t.ok(cover.width === 1280 && cover.height >= 700, "the screen should be covered edge to edge, and was " + cover.width + " by " + cover.height);
    await s.page.keyboard.press("Space"); await settle(s.page, 200);
    t.ok(await s.page.locator(".wipe").count() === 0 && await s.page.evaluate(function () { return document.activeElement.id; }) === "ti", "a key should start the site again and return to the terminal");
    t.ok(/Welcome back/.test(await s.page.locator("#tout").textContent()), "the terminal should say welcome back");
    await say(s.page, "shutdown"); await settle(s.page, 800); await s.page.mouse.click(400, 300); await settle(s.page, 200);
    t.ok(await s.page.locator(".wipe").count() === 0, "a click should start the site again too");
    t.ok(!s.errors.length, s.errors.join("; "));
    await s.close();
  });

  check("not found: the small terminal answers and opens pages", async function (t) {
    for (var size of ["computer", "phone"]) {
      var s = await open(size); await s.go("not-a-page/deeper/still");
      t.ok(/Nothing here/.test(await s.page.textContent("h1")), size + ": a wrong address should show the Not found page");
      t.ok(/Commands: ls/.test(await say(s.page, "help")), size + ": help did not list the commands");
      t.ok(/services\.html/.test(await say(s.page, "ls")), size + ": ls did not list the pages");
      t.ok(/program manager/i.test(await say(s.page, "what does Kwame do")), size + ": a plain question did not get the introduction");
      t.ok(/home page/.test(await say(s.page, "trogdor")), size + ": a trick should point to the home page's terminal");
      var box = await s.page.locator(".miniterm").boundingBox(), link = await s.page.locator(".orbit .cta").boundingBox();
      t.ok(box.y >= link.y + link.height, size + ": the terminal covers the link back home");
      t.ok(await s.page.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }), size + ": the page spills sideways");
      await s.page.evaluate(function () { document.querySelector("#ti").value = "open services"; document.querySelector("#tf").requestSubmit(); });
      await settle(s.page, 700);
      t.ok(/\/services\.html$/.test(s.page.url()), size + ": open services went to " + s.page.url());
      t.ok(!s.errors.length, s.errors.join("; "));
      await s.close();
    }
  });
};
