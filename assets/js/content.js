/* Everything you are likely to edit lives in this file, apart from what the terminal says, which is in answers.js.
   README.md explains how to add a service, a project, a design piece, or an organization. */

/** The shapes below are notes for code editors such as VS Code. With them, the editor suggests the right
   names while you type a new entry and underlines one that is misspelled or missing. They change nothing
   on the site. A name with [square brackets] is optional.

   @typedef {Object} Service
   @property {string} name       Shown on the Services page. homeServices picks four by this name.
   @property {string[]} asks     Other words a visitor might use for it in the terminal.
   @property {string} line       One line under the name.
   @property {string[]} includes What is included, one item each.
   @property {ServiceDemo} [demo] An example for the Before / After window on the Services page.
   @property {string} [proof]     The exact name of a project that shows this kind of work. The Services page links to it as "Related work".

   @typedef {Object} ServiceDemo
   @property {string} label      The word on its button, such as "Prompts".
   @property {string[]} before   Up to four lines, each 36 characters or fewer, in a fixed-width face.
   @property {string[]} after    The same, for the finished side.

   @typedef {Object} Badge
   @property {string} id    One of: pages, theme, accent, card, windows, five, typed25, trogdor, konami, dysentery, lost, phone, message.
   @property {string} name  Its title in the Achievements window.
   @property {string} how   One short line on how to earn it.

   @typedef {Object} Project
   @property {string} name
   @property {string} text         The description. Leave it "" to show nothing yet.
   @property {string} link         A full address, or "" for none.
   @property {string} image        A path such as "assets/img/projects/name.webp", or "" for none.
   @property {string} [alt]        What the picture shows, for people who cannot see it. Needed with image.
   @property {string} [credit]     One line under the picture saying what it is and where it came from.
   @property {ProjectFigure} [fig] A drawn figure, shown when there is no picture. Every project needs an image or a fig.
   @property {string[]} [stat]     One headline number and its unit, such as ["$60M+", "portfolio"]. The phone home screen shows the first four projects that have one.
   @property {string} [group]      The heading it sits under in the list: "Work", "Building now", or "Data science".
   @property {string} [status]     A short label such as "In progress".
   @property {string} [linkLabel]  The words on the link button.
   @property {string} [stack]      The tools used, separated by commas.
   @property {string} [note]       Shown where the link would go when there will never be one, such as internal work.
   @property {string} [year]
   @property {boolean} [study]     true when it has a case study page, named after it: one-million-households.html.

   @typedef {Object} ProjectFigure
   @property {string} kind     "stats" (up to three numbers), "change" (a before and an after), or "steps" (up to four steps).
   @property {string} [label]  A short heading. Needed for "change" and "steps".
   @property {{value: string, label: string}[]} [items]  For "stats". For "steps", a list of plain sentences.
   @property {number} [before] For "change".
   @property {number} [after]  For "change".
   @property {string} [unit]   For "change": what the numbers count, such as "business days".

   @typedef {Object} DesignPiece
   @property {string} title
   @property {string} type                      The filter it appears under.
   @property {string} [shape]                   For a piece with no image: "square", "wide", or "tall".
   @property {string} [image]                   A path in assets/img. Without it the glyph shows.
   @property {string} [alt]                     What the picture shows, for people who cannot see it. Needed with image.
   @property {number} [w]                       The picture's width in pixels. Needed with image.
   @property {number} [h]                       The picture's height in pixels. Needed with image.
   @property {string} [note]                    A sentence or two shown under the picture when it is opened.
   @property {string} [glyph]
   @property {string} [tone]                    "k" for black, "y" for the accent color, "" for white.

   @typedef {Object} Champion
   @property {string} name
   @property {string} url

   @typedef {Object} Site
   @property {string} portrait
   @property {{file: string, width: number}[]} [portraitCopies]
   @property {string} formEndpoint
   @property {string[]} phrases
   @property {string[]} homeServices
   @property {string[]} homeProjects
   @property {Service[]} services
   @property {Project[]} projects
   @property {DesignPiece[]} design
   @property {string[][]} figures
   @property {Champion[]} champions
   @property {Badge[]} [badges]    The Achievements list.
*/

/** @type {Site} */
var SITE = window.SITE = {

  /* Portrait. Put the image in assets/img and write its path here, for example "assets/img/portrait.jpg".
     Leave it empty to show the drawn placeholder. */
  portrait: "assets/img/portrait.jpg",

  /* Smaller copies of the portrait, which is what most visitors download. If you replace the portrait,
     remake these from it (README, "Change the portrait"), or set this to [] to use the original alone. */
  portraitCopies: [
    { file: "assets/img/portrait-480.webp", width: 480 },
    { file: "assets/img/portrait.webp", width: 938 }
  ],

  /* Contact form endpoint from your form service, for example "https://formspree.io/f/abcdwxyz".
     Leave it empty until the form is set up. */
  formEndpoint: "https://formspree.io/f/xppddnyl",

  /* The phrase that rotates after "I build" on the home page. */
  phrases: [
  "programs.",
  "data models.",
  "processes.",
  "payment systems.",
  "identities.",
  "roadmaps.",
  "tools.",
  "dashboards.",
  "prompt libraries.",
  "metrics frameworks.",
  "machine learning models.",
  "strategic plans.",
  "infographics.",
  "training programs.",
  "web apps.",
  "surveys.",
  "logos."
],

  /* The four services shown on the home page (desktop window and phone widget), by name, in order. */
  homeServices: ["Automation tools and workflows", "Custom AI prompt libraries", "Process mapping and SOPs", "Graphic design and visual identity"],

  /* The four projects in the Projects window on the home page of a computer, by name, in order. */
  homeProjects: ["One million households", "Payment automation rollout", "USAID Morocco compliance recovery", "AI prompt library"],

  /* Each service: name, a one-line pitch, and what it includes. asks is optional: words and short phrases a
     visitor might use for this service, so the terminal answers with it ("my spreadsheet is a mess"). */
  services: [
  { 
    name: "Spreadsheet cleanup", 
    asks: ["messy spreadsheet", "spreadsheet mess", "spreadsheet disaster", "clean spreadsheet", "fix spreadsheet", "spreadsheet rows", "dates formats", "date formats", "csv files", "google sheets", "typos spreadsheet", "clean data", "csv"],
    line: "Your file, tidied and made consistent.",
    includes: [
      "One file, any size", 
      "A change log", 
      "One round of cleaning"
    ] 
  },
  { 
    name: "Data consolidation", proof: "USAID Morocco compliance recovery", 
    asks: ["consolidation", "consolidate", "merge files", "merge excel", "merge spreadsheets", "combine files", "combine spreadsheets", "different spreadsheets", "spreadsheets match", "one list", "several files", "scattered data"],
    line: "Scattered data brought into one place you can easily use.",
    includes: [
      "Sources combined", 
      "Clear column names", 
      "Aggregate fields"
    ],
    demo: { label: "Consolidation",
      before: [
        "donors.csv    Ana Ruiz    gave 50",
        "events.xlsx   Ruiz, Ana   2 seats",
        "emails.txt    ana ruiz    subscribed",
        "3 files, 3 spellings, 1 person"
      ],
      after: [
        "name       gave   seats   emails",
        "Ana Ruiz     50       2   yes",
        "1 list from 3 sources, each row",
        "marked with where it came from"
      ] }
  },
  { 
    name: "Business cards with data viz", 
    asks: ["business card", "card chart", "card graph", "card numbers", "data visualization card", "make cards", "card design", "clever card"],
    line: "A card that shows your quantified success.",
    includes: [
      "Front and back design", 
      "Charts and graphs from your own data", 
      "Print-ready files or full-service print management"
    ] 
  },
  { 
    name: "Graphic design and visual identity", 
    asks: ["visual identity", "identity package", "logo files", "logo concepts", "logo colors", "colors fonts", "file formats logo", "vector file", "vector files", "vector logo", "brand identity", "need logo"],
    line: "A cohesive set of logo, color palette, and typography.",
    includes: [
      "A variety of directions to choose from", 
      "Informed color and font choices", 
      "Files for web and print"
    ] 
  },
  { 
    name: "Automation tools and workflows", proof: "Payment automation rollout", 
    asks: ["automation", "connect apps", "connect quickbooks", "data entry", "copying data", "copy paste", "copy-paste", "automatic alerts", "alerts when", "form submitted", "manual work", "by hand", "connect my apps", "connect spreadsheet", "automation service", "automation include", "quickbooks"],
    line: "Repetitive tasks handled in the background so you don't have to.",
    includes: [
      "Custom connections between your existing apps", 
      "Automated data entry, alerts, and handoffs", 
      "Documentation and walkthrough for your team"
    ] 
  },
  { 
    name: "Custom AI prompt libraries", proof: "AI prompt library", 
    asks: ["prompt library", "prompts team", "brand voice", "our voice", "ai team", "ai nonprofit"],
    line: "Tailored AI workspaces trained on your organization's voice and templates.",
    includes: [
      "Audit of your existing documents and style rules", 
      "Tested, reusable prompts for recurring deliverables", 
      "Setup and team training guide"
    ],
    demo: { label: "Prompts",
      before: [
        "Write a recap email for",
        "today's meeting."
      ],
      after: [
        "Recap in our house style:",
        "decisions first, then owners and",
        "dates. Under 150 words, no jargon.",
        "Use only what the transcript says."
      ] }
  },
  { 
    name: "Record deduplication and matching", proof: "One million households", 
    asks: ["dedupe", "deduplication service", "deduplication include", "duplicate records", "duplicated records", "duplicate contacts", "duplicate patients", "entered twice", "listed twice", "listed three times", "different spellings", "appear in both", "two lists", "matching records", "record matching", "merge duplicates", "mailchimp", "duplicates"],
    line: "Years of duplicate, mismatched entries reconciled into one reliable list.",
    includes: [
      "Custom matching rules for names, dates, and locations", 
      "Standardized formatting across legacy exports", 
      "Change log and clean, import-ready files"
    ],
    demo: { label: "Deduplication",
      before: [
        "id   name           city",
        "17   Maria Lopez    Van Nuys",
        "52   Lopez, Maria   van nuys",
        "88   Maria Lopes    Van Nuys"
      ],
      after: [
        "id   name           city",
        "17   Maria Lopez    Van Nuys",
        "     52 merged into 17",
        "     88 flagged for a person"
      ] }
  },
  { 
    name: "Process mapping and SOPs", proof: "Signature policy rollout", 
    asks: ["written procedures", "no procedures", "document how", "document process", "flowcharts", "flowchart", "sop look like", "playbook", "in peoples heads", "onboarding process"],
    line: "Messy daily operations turned into clear, repeatable playbooks.",
    includes: [
      "Current- and future-state workflow diagrams", 
      "Plain-English Standard Operating Procedures", 
      "Bottleneck and risk audit"
    ] 
  },
  {
    name: "Smart home automation setup",
    asks: ["smart home", "home automation", "set up smart lights", "set up smart", "come to my house", "come to my home", "on site smart home", "smart home in person", "smart lights", "smart lock", "smart locks", "smart thermostat", "smart speaker", "smart plugs", "smart devices", "alexa", "google home", "homekit", "home assistant"],
    line: "Lights, locks, sensors, and routines set up to work together.",
    includes: [
      "Devices connected in one app",
      "Routines and schedules built around your day",
      "A plain-English guide to what does what"
    ]
  }
],

  /* status, year, and stack are optional. link is optional; without one the page says a link is coming.
     linkLabel is optional: the button text for the link. Without it the button names the site, e.g. "View on GitHub".
     image is optional: a screenshot path such as "assets/img/queue-tip.png". */
  /* A sentence that says a description "will go here" is left off the page, so a placeholder never shows. */
  projects: [
    /* The order here is the order on the page. The first one is what a visitor sees on arrival.
       Work projects are written from Kwame's resume. note is shown where a link would go. */
    { name: "One million households", study: true, stat: ["8M+", "records"], group: "Work", status: "GiveDirectly", year: "2021", stack: "Python, pandas",
      text: "GiveDirectly sent a cash transfer to its one millionth household in 2021. I stepped in after outside contractors could not deliver the dataset. I wrote the rule-based deduplication that isolated unique households across a 15-year, 8M+ record dataset with conflicting names, birthdates, locations, and currencies, and built the anonymized data model behind the public visualization. The visualization helped secure a $50M donation.",
      link: "https://www.givedirectly.org/1-million-households", image: "assets/img/projects/one-million-households.webp",
      alt: "A world map titled One Million Households Paid, with dots across the United States and Africa, a count of 1,071,261 households reached, and a line of households over time from 2016 to 2022.",
      credit: "The public visualization, published by GiveDirectly." },
    { name: "Payment automation rollout", study: true, stat: ["$60M+", "portfolio"], group: "Work", status: "GiveDirectly", year: "2021 to 2023", stack: "Python, Apex, Salesforce API, AWS",
      text: "GiveDirectly's payments went from manual to automated while I was there. I was the technical bridge between the programs in 8 countries and the engineering team as it grew from its first hire. I co-owned the auto-pay roadmap with the engineers, wrote Python and Apex automations (some connected through the Salesforce API) that they integrated into AWS, configured programs to run on the new payment system, and built its QC and QA processes. The change helped programs reach more recipients faster.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "8", label: "countries with programs in the rollout" }, { value: "$60M+", label: "cash transfer portfolio" }, { value: "$300K to $500K", label: "sent in each mobile-money payment cycle" }] } },
    { name: "USAID Morocco compliance recovery", study: true, stat: ["$12M", "program"], group: "Work", status: "GiveDirectly", year: "2021 to 2023", stack: "Salesforce, dashboards, root cause analysis",
      text: "Manual records kept in parallel conflicted with Salesforce and put a $12M USAID drought relief program in Morocco out of compliance. I ran a root cause analysis with input from every role on the project and presented solutions to leadership and USAID. Then I led the fixes: reconciling the records, moving spreadsheet-only tracking into Salesforce, building pipeline and QC dashboards that flag data problems on a schedule, and getting the field team trained in French and Arabic. The program met USAID's funding conditions for its next two phases.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "$12M", label: "USAID drought relief program brought back into compliance" }, { value: "2", label: "funding phases whose conditions the program went on to meet" }] } },
    { name: "AI prompt library", study: true, stat: ["~85%", "less time"], group: "Work", status: "NLACRC", year: "2025 to now", stack: "Claude Projects, prompt engineering",
      text: "A reusable prompt library, built in a Claude Project, that turns workgroup transcripts and notes into change management deliverables: project charters, session plans, recap emails, SOPs, and training materials. I modeled it on past initiatives' deliverables and on house style rules drawn from their revision history, ingested hundreds of initiative files, and produced 12 tested prompts. A blind test of the charter prompt on a live initiative surfaced 3 input gaps and led to 6 prompt fixes. The library cut the time to produce a project's materials by about 85%: a week's work in under a day.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "~85%", label: "less time to produce a project's materials" }, { value: "12", label: "tested prompts" }, { value: "6", label: "prompt fixes from one blind test on a live initiative" }] } },
    { name: "Case transfer smart form", stat: ["13 to 8", "days"], group: "Work", status: "NLACRC", year: "2025 to now", stack: "Smart forms, data validation",
      text: "Transferring a case between offices took a median of 13 business days. I proposed, designed, coded, tested, and shipped a combined smart form and data validation checklist, working around the document management platform's macro constraints. Median transfer time fell to 8 business days, which improved service continuity for the people whose cases were moving.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "change", label: "Median time to transfer a case between offices", unit: "business days", before: 13, after: 8 } },
    { name: "Signature policy rollout", study: true, group: "Work", status: "NLACRC", year: "2025 to now", stack: "Change management, process mapping, SOPs, product requirements",
      text: "California's Lanterman Act requires service agreements to be signed before services begin. I led the two-phase initiative to meet that requirement at a regional center serving 44K+ people. I ran more than a dozen workgroup sessions and a pilot, planned an 18-week rollout, presented a 21-page SOP and 3 process maps to leadership, and trained directors and managers to train their teams. People in the pilot reported fewer forms returned for corrections. I also led the awareness campaign for staff and for the families the agency serves, by email, text message, social media, mailed flyers, and a web page with an infographic, in 5 languages. For unsigned forms that still slip through, I wrote the PRD for an automated check that flags them.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "18 weeks", label: "planned for the rollout" }, { value: "5", label: "languages for the awareness campaign" }, { value: "12+", label: "workgroup sessions" }] } },
    { name: "Offline field surveys", study: true, group: "Work", status: "GiveDirectly", year: "2021 to 2023", stack: "Salesforce, TaroWorks, Apex, Python",
      text: "Hundreds of field officers registered people for cash transfers in remote places with little or no signal, where one failed survey could cost a return trip of several days. I built and scaled the platform they used: Salesforce data models, Python and Apex automations, and surveys that worked offline, with translations built in, and tracked each person across several payments. Salesforce changes went from a sandbox to production with Apex tests. Each new survey went out with the old version kept live as a fallback. One escalation came in at 3 a.m.: a bug in an enrollment survey that would have kept about 40 field officers from working that day. I fixed and tested it within an hour.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "steps", label: "How a change ships", items: ["Salesforce change built in a sandbox", "Apex tests pass, and it moves to production", "New survey version out, old one still live", "Field officers work with no signal"] } },
    { name: "Accessible cash delivery", group: "Work", status: "GiveDirectly", year: "2021 to 2023", stack: "Program design, mobile money, fraud controls",
      text: "Mobile money can leave out the people a cash program most needs to reach: people with no government ID or no phone, and people who are disabled or live far away. I designed ways to pay them, with fraud controls built in. Identity safeguards in our mobile money integrations worked for people without an ID. Programs budgeted for phones. Field officers made home visits, and a proxy could pick up a payment through a system built to contain fraud. Every payment cycle, $300K to $500K at a time, went through automated QC audits and a two-person review, to a zero-error standard.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "No ID", label: "identity safeguards that work without government papers" }, { value: "No phone", label: "phones in the program's budget" }, { value: "Far away", label: "home visits for disabled and remote recipients, or pickup by a proxy" }] } },
    /* The number of checks named here is held to the real number by tests/check.js */
    { name: "This website", study: true, group: "Building now", status: "Live", year: "2026", stack: "HTML, CSS, JavaScript, GitHub Actions, Claude Code",
      text: "The site you're on, run like a program. I set the design, the backlog, and the written standards, and direct the AI agent that writes the code. Every change is its own commit and has to pass 70+ checks in a real browser, on computer, tablet, and phone sizes, before I review it and put it live. Every page also works with a keyboard alone. The standards, the backlog, and the full history are public.",
      link: "https://github.com/KwameTaylor/kwametaylor.github.io", image: "assets/img/projects/this-website-desktop.webp", alt: "The home page on a computer: Kwame's name in large type beside a portrait window, with windows for services, projects, a terminal, and a message, and a taskbar along the bottom.", credit: "The home page on a computer.",
      fig: { kind: "steps", label: "How a change goes live", items: ["The work comes from a backlog I have reviewed", "An AI agent builds it to written standards", "70+ checks try it in a real browser", "I review it and put it live"] } },
    { name: "Resume Tailoring Pipeline", group: "Building now", status: "In progress", year: "2026", stack: "Python, pytest, Claude Code",
      text: "A Python pipeline that tailors my master resume to each job posting. I designed it and direct the AI agent that writes the code, under a written spec and test-driven development. So far, 334 working rules have become requirements the pipeline enforces.",
      link: "", note: "In progress. The code is private.", image: "",
      fig: { kind: "steps", label: "How it works", items: ["A master resume and a job posting go in", "An AI agent tailors the resume under a written spec", "Automated checks enforce 334 working rules"] } },
    { name: "Queue Tip", group: "Building now", status: "In progress", year: "2026", stack: "Python, Streamlit, Postgres, Spotify API",
      text: "Queue Tip is a personal web application I built to help me clear the 10,000 podcast episode backlog I have saved in my Spotify library. By automating this, I avoid decision fatigue and save time. I tell it what time of day it is, how much time I have, how I’m feeling, and what’s on my mind. It picks episodes that fit those preferences and generates a playlist automatically pushed to my Spotify for my morning and night listening routines. It prioritizes episodes I’ve had saved the longest or shows I’ve neglected, in addition to prioritizing new episodes for categories such as News or Stocks. A free local embedded model matches my plain-language requests to episode descriptions. Built in Python with Streamlit, the Spotify Web API, and Postgres with pgvector. I defined a 130-item feature inventory across 16 areas and a staged roadmap, and set up continuous integration that runs 130 automated tests on every push.",
      link: "", note: "In progress. The app runs behind a login.", image: "assets/img/projects/queue-tip.webp",
      alt: "Two screens of the Queue Tip app. The first asks for a routine (Morning, Night, or Anytime), minutes available, and energy. The second, titled Morning, shows the first of 4 picked episodes, with Swap, Heard it, and Not for me buttons under it.",
      credit: "The app on a phone, running on made-up sample data." },
    { name: "Duel Magician", group: "Building now", status: "In progress", year: "2026", stack: "Python, scikit-learn, Claude Code",
      text: "A web app that helps Yu-Gi-Oh! Duel Links players build and tune decks by mapping card synergies and calculating draw odds. It runs on a hand-verified, rulings-checked database that tags every card by how it interacts with others, plus a machine learning model, trained on the verified cards, that suggests tags for new releases and flags gaps in existing ones. I built it to avoid the card-interpretation errors common in LLM answers and search results.", link: "", image: "",
      fig: { kind: "steps", label: "How it works", items: ["A hand-verified, rulings-checked card database", "Tags for how each card interacts with others", "A synergy map and draw odds for a deck"] } },
    { name: "SpotiScry", group: "Data science", status: "Data science capstone", year: "2021", stack: "Python, pandas, scikit-learn, Spotify API",
      text: "My data science capstone project: a model that predicts popularity on Spotify. I built a dataset of 6,000+ songs from the Spotify API and led feature engineering for a polynomial regression model that predicts streaming popularity, 6% over baseline. The findings became recommendations for artists and record labels, presented live. I also served as Scrum Master on an agile team.",
      link: "https://github.com/SpotiScryers/SpotiScry", image: "assets/img/projects/spotiscry.webp",
      alt: "Two bar charts titled Top Model Drivers. Energy, track number, and danceability with speechiness push a song's predicted popularity up. Being a single pulls it down the most.",
      credit: "The model's strongest drivers, from the project's slides." },
    { name: "Zillow Zestimate Error Analysis", group: "Data science", year: "2020", stack: "Python, scikit-learn",
      text: "I cleaned 77,000+ property records down to 52,000 single-family homes, removed outliers with an isolation forest, and used k-means clustering and hypothesis testing to pinpoint where Zillow's price estimates err most, with recommendations for targeted quality control.",
      link: "https://github.com/KwameTaylor/kwames-zillow-zestimates-error-control", image: "assets/img/projects/zillow-zestimate-error-analysis.webp",
      alt: "Four small maps of homes in the Los Angeles area, each colored by k-means cluster, for 3, 4, 5, and 6 clusters.",
      credit: "Homes grouped by location with k-means, from the project notebook." },
    { name: "Bachelorette Predictor", group: "Data science", year: "2020", stack: "Python, scikit-learn",
      text: "A random forest model that predicts how many weeks a contestant will last on The Bachelorette, using only data from the first three episodes. On held-out seasons it cut prediction error by more than half against the baseline (an RMSE of 2.25 weeks against 4.75).",
      link: "https://github.com/KwameTaylor/bachelorette-predictor", image: "assets/img/projects/bachelorette-predictor.webp",
      alt: "A heat map titled Which contestants lasted more weeks, by season and age. Contestants aged 28 to 37 lasted longest in most seasons.",
      credit: "Weeks lasted by season and age, from the project notebook." },
    { name: "GitHub Language Classifier", group: "Data science", status: "Two-person team", year: "2020", stack: "Python, NLTK, scikit-learn, GitHub API",
      text: "We scraped about 1,200 GitHub READMEs through the API and built a KNN text classifier that identifies a repository's primary language from its README. It was right 60% of the time across 20+ languages, double the 30% baseline.",
      link: "https://github.com/NLP-404-Not-Found/nlp-project", image: "assets/img/projects/github-language-classifier.webp",
      alt: "A stacked bar chart of the 20 most common words in the READMEs, split by programming language. Python makes up most of each bar.",
      credit: "Each language's share of the 20 most common words, from the project notebook." }
  ],

  /* Design gallery. type is the filter it appears under; with one type the filter buttons are left off.
     A piece with an image needs alt (what it shows), w and h (the picture's size in pixels), and note (shown when it is opened).
     A piece with no image shows its glyph: shape is "square", "wide" or "tall", and tone is "", "k" (dark) or "y" (highlight). */
  design: [
    { title: "Business card, front", type: "Business card", image: "assets/img/card/front.webp", w: 852, h: 480,
      alt: "Front of the business card: Kwame V. Taylor, PMP. Technical Program Management, Data Science, Social Impact. Los Angeles, CA.",
      note: "The front of my business card. One serif face, centered, with a small ornament under the name. The email line is covered on this site." },
    { title: "Fig. 1: Searches for \u201crickroll\u201d", type: "Business card", image: "assets/img/card/fig-1.webp", w: 852, h: 480,
      alt: "Back of the card, Fig. 1 of 7. A small purple chart of worldwide Google searches for rickroll from 2007 to 2026, with one tall spike in April 2008.",
      note: "Worldwide Google searches for \u201crickroll\u201d by month, 2007 to 2026, scaled so the peak month is 100. The peak was April 2008. Source: Google Trends." },
    { title: "Fig. 2: Bitcoin price", type: "Business card", image: "assets/img/card/fig-2.webp", w: 852, h: 480,
      alt: "Back of the card, Fig. 2 of 7. A small red bar chart of the price of Bitcoin by quarter from 2010 to 2026, flat for years and then climbing.",
      note: "The price of Bitcoin every quarter, September 2010 to March 2026: $0.06 to $68,215. Source: Coin Metrics community data." },
    { title: "Fig. 3: Films passing the Bechdel test", type: "Business card", image: "assets/img/card/fig-3.webp", w: 852, h: 480,
      alt: "Back of the card, Fig. 3 of 7. A small blue bar chart of the share of films passing the Bechdel test each year from 1980 to 2019, rising slowly.",
      note: "The share of films that pass the Bechdel test, 1980 to 2019: 52% to 66%, across more than 7,000 films. Source: BechdelTest.com, which is user-submitted." },
    { title: "Fig. 4: Solar panel price", type: "Business card", image: "assets/img/card/fig-4.webp", w: 852, h: 480,
      alt: "Back of the card, Fig. 4 of 7. A small pink bar chart of the price of solar panels per watt from 1976 to 2019, falling steeply and then flattening near zero.",
      note: "The price of a solar panel per watt, 1976 to 2019: $106 to $0.38. Source: Lafond et al. and IRENA, via Our World in Data." },
    { title: "Fig. 5: Exoplanets discovered", type: "Business card", image: "assets/img/card/fig-5.webp", w: 852, h: 480,
      alt: "Back of the card, Fig. 5 of 7. A small magenta bar chart of exoplanets discovered each year from 1995 to 2023, with two tall bars late in the series.",
      note: "Exoplanets discovered each year, 1995 to 2023: 5,397 in all, and 1,499 in the biggest year. Source: Open Exoplanet Catalogue." },
    { title: "Fig. 6: Mobile money accounts", type: "Business card", image: "assets/img/card/fig-6.webp", w: 852, h: 480,
      alt: "Back of the card, Fig. 6 of 7. A small purple bar chart of mobile money accounts in Sub-Saharan Africa from 2011 to 2018, each bar taller than the last.",
      note: "Mobile money accounts in Sub-Saharan Africa, 2011 to 2018: 48 million to 396 million. Source: GSMA (2019), via Our World in Data." },
    { title: "Fig. 7: Developers on GitHub", type: "Business card", image: "assets/img/card/fig-7.webp", w: 852, h: 480,
      alt: "Back of the card, Fig. 7 of 7. A small violet bar chart of developers on GitHub in the United States by quarter from 2020 to 2026, rising steadily.",
      note: "Developers on GitHub in the United States by quarter, 2020 to 2026: 9.8 million to 32.4 million. Source: GitHub Innovation Graph." }
  ],

  /* Achievements. The id says what earns it and has to stay as it is; name and how are yours to reword. */
  badges: [
    { id: "pages", name: "Grand tour", how: "Open every page." },
    { id: "theme", name: "Night shift", how: "Switch between light and dark." },
    { id: "accent", name: "Repainted", how: "Change the accent color." },
    { id: "card", name: "All seven figures", how: "Flip through every figure on the business card." },
    { id: "windows", name: "Everything open", how: "Restore every minimized window." },
    { id: "five", name: "Settled in", how: "Stay five minutes." },
    { id: "typed25", name: "Power user", how: "Type 25 commands in the terminal." },
    { id: "trogdor", name: "Burninator", how: "Type trogdor." },
    { id: "konami", name: "Thirty lives", how: "Enter the Konami code." },
    { id: "dysentery", name: "Trail survivor", how: "Survive dysentery." },
    { id: "lost", name: "Off the map", how: "Visit the 404 page." },
    { id: "phone", name: "Unlocked", how: "Unlock the lock screen on a phone." },
    { id: "message", name: "First contact", how: "Send a message." }
  ],

  /* The seven figures from the back of Kwame's business card. */
  figures: [
    ["Worldwide Google searches for \"rickroll\": peaked April 2008", "Google Trends, monthly, peak month = 100"],
    ["Bitcoin price, every quarter: $0.06 →︎ $68,215", "Coin Metrics community data, Sept. 2010 to March 2026"],
    ["Films passing the Bechdel test: 52% →︎ 66%", "BechdelTest.com (user-submitted), 7,000+ films"],
    ["Solar panel price per watt: $106 →︎ $0.38", "Lafond et al. & IRENA, via Our World in Data"],
    ["Exoplanets discovered each year: 5,397 since 1995", "Open Exoplanet Catalogue"],
    ["Mobile money accounts in Sub-Saharan Africa: 48M →︎ 396M", "GSMA (2019), via Our World in Data"],
    ["Developers on GitHub in the U.S.: 9.8M →︎ 32.4M", "GitHub Innovation Graph, quarterly"]
  ],

  champions: [
    { name: "Algorithmic Justice League", url: "https://www.ajl.org/" },
    { name: "Unsilenced", url: "https://unsilenced.org/" },
    { name: "Black Trans Media", url: "https://www.blacktransmedia.org/" },
    { name: "For the Gworls", url: "https://www.forthegworls.com/" }
  ]
};
