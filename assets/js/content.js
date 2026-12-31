/* Everything you are likely to edit lives in this file.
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

   @typedef {Object} Fact
   @property {string} id       A short name no other fact uses.
   @property {string[]} keys   Words and phrases that lead a question to this answer.
   @property {string} [a]      The answer.
   @property {string} [topic]  How the terminal names this when it suggests topics.
   @property {string} [use]    In place of an answer, where in this file to read one, such as "afrofuturism.intro".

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
   @property {Fact[]} facts
   @property {string[]} tips
   @property {string[]} asks
   @property {string[]} secrets
   @property {string[]} cards
   @property {string[][]} figures
   @property {Object<string, string>} homestar
   @property {Object<string, string>} afrofuturism
   @property {Champion[]} champions
   @property {Badge[]} [badges]    The Achievements list.
   @property {string[]} [resume]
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
    name: "Process mapping and SOPs", proof: "Case transfer smart form", 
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
    { name: "One million households", stat: ["8M+", "records"], group: "Work", status: "GiveDirectly", year: "2021", stack: "Python, pandas",
      text: "GiveDirectly sent a cash transfer to its one millionth household in 2021. I stepped in after outside contractors could not deliver the dataset. I wrote the rule-based deduplication that isolated unique households across a 15-year, 8M+ record dataset with conflicting names, birthdates, locations, and currencies, and built the anonymized data model behind the public visualization. The visualization helped secure a $50M donation.",
      link: "https://www.givedirectly.org/1-million-households", image: "assets/img/projects/one-million-households.webp",
      alt: "A world map titled One Million Households Paid, with dots across the United States and Africa, a count of 1,071,261 households reached, and a line of households over time from 2016 to 2022.",
      credit: "The public visualization, published by GiveDirectly." },
    { name: "Payment automation rollout", stat: ["$60M+", "portfolio"], group: "Work", status: "GiveDirectly", year: "2021 to 2023", stack: "Python, Apex, Salesforce API, AWS",
      text: "GiveDirectly's payments went from manual to automated while I was there. I was the technical bridge between the programs in 8 countries and the engineering team as it grew from its first hire. I co-owned the auto-pay roadmap with the engineers, wrote Python and Apex automations (some connected through the Salesforce API) that they integrated into AWS, configured programs to run on the new payment system, and built its QC and QA processes. The change helped programs reach more recipients faster.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "8", label: "countries with programs in the rollout" }, { value: "$60M+", label: "cash transfer portfolio" }, { value: "$300K to $500K", label: "sent in each mobile-money payment cycle" }] } },
    { name: "USAID Morocco compliance recovery", stat: ["$12M", "program"], group: "Work", status: "GiveDirectly", year: "2021 to 2023", stack: "Salesforce, dashboards, root cause analysis",
      text: "Manual records kept in parallel conflicted with Salesforce and put a $12M USAID drought relief program in Morocco out of compliance. I ran a root cause analysis with input from every role on the project and presented solutions to leadership and USAID. Then I led the fixes: reconciling the records, moving spreadsheet-only tracking into Salesforce, building pipeline and QC dashboards that flag data problems on a schedule, and getting the field team trained in French and Arabic. The program met USAID's funding conditions for its next two phases.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "$12M", label: "USAID drought relief program brought back into compliance" }, { value: "2", label: "funding phases whose conditions the program went on to meet" }] } },
    { name: "AI prompt library", stat: ["~85%", "less time"], group: "Work", status: "NLACRC", year: "2025 to 2026", stack: "Claude Projects, prompt engineering",
      text: "A reusable prompt library, built in a Claude Project, that turns workgroup transcripts and notes into change management deliverables: project charters, session plans, recap emails, SOPs, and training materials. I modeled it on past initiatives' deliverables and on house style rules drawn from their revision history, ingested hundreds of initiative files, and produced 12 tested prompts. A blind test of the charter prompt on a live initiative surfaced 3 input gaps and led to 6 prompt fixes. The library cut the time to produce a project's materials by about 85%: a week's work in under a day.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "stats", items: [{ value: "~85%", label: "less time to produce a project's materials" }, { value: "12", label: "tested prompts" }, { value: "6", label: "prompt fixes from one blind test on a live initiative" }] } },
    { name: "Case transfer smart form", stat: ["13 to 8", "days"], group: "Work", status: "NLACRC", year: "2025 to 2026", stack: "Smart forms, data validation",
      text: "Transferring a case between offices took a median of 13 business days. I proposed, designed, coded, tested, and shipped a combined smart form and data validation checklist, working around the document management platform's macro constraints. Median transfer time fell to 8 business days, which improved service continuity for the people whose cases were moving.",
      link: "", note: "Internal work, so there is nothing public to link.", image: "",
      fig: { kind: "change", label: "Median time to transfer a case between offices", unit: "business days", before: 13, after: 8 } },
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


  /* What the Terminal on the home page can answer. The terminal speaks about Kwame, as their computer.
     id names the answer for tests/terminal/questions.txt.
     keys are words or short phrases a visitor might type. Each matching key scores one point per word,
     so "audre lorde" scores 2. A key starting with ~ is weak and scores half a point: use it for common
     words like "now" or "work" that shouldn't pick an answer on their own. The answer with the highest
     score wins, if it scores at least 1 (half a point for a one-word question); earlier answers win ties. Word endings (plural, -ed, -ing) and
     one-letter typos in words of 5+ letters already match, so "payment" covers "payments" and "paymnt".
     topic is optional: a short phrase the dead-end reply suggests when it can't answer. It must lead
     back to this answer if typed; the test script checks that.
     use instead of a reuses text from elsewhere in this file, such as "afrofuturism.intro". */
  facts: [
    { id: "intro", keys: ["summary", "background", "introduce", "bio", "~yourself", "years experience", "how many years", "whats your deal", "~experience", "how much experience", "how long been doing", "~name", "story", "yrs", "yrs exp", "years exp"],
      a: "Kwame is a PMP-certified technical program manager in Los Angeles with a data science background and 8+ years leading complex, cross-functional programs. At GiveDirectly Kwame engineered the data models and technical systems behind a $60M+ cash transfer portfolio across 8 countries, and now leads business transformation at a California regional center serving 44K+ people." },
    { id: "current", topic: "NLACRC", keys: ["~current", "~now", "nlacrc", "regional center", "job", "~role", "position", "~working on", "where work", "employer", "company", "who work for", "day job", "these days", "work now", "you up to", "been up to", "title", "job title"],
      a: "Since May 2025, Kwame has been the Change Management Project Manager and Business Transformation Lead at NLACRC, a regional center in Los Angeles serving 44,000+ people with developmental disabilities. Kwame leads organization-wide process redesign and data-informed change." },
    { id: "transfer", keys: ["nlacrc accomplish", "nlacrc achieve", "nlacrc impact", "case transfer", "cycle time", "smart form", "~shipped"],
      a: "At NLACRC Kwame designed, coded, and shipped a smart form and validation checklist that cut median inter-office case transfer time from 13 to 8 business days." },

    /* Hiring: roles, availability, and how Kwame works */
    { id: "roles", keys: ["targeting", "new role", "new roles", "looking for", "kind of role", "type of role", "what roles", "job search", "next role", "seeking", "kind of job", "job want", "dream job", "ideal role", "ideal job", "interviewing", "passive", "tpm roles", "manager title", "open to title"],
      a: "Kwame is looking at technical program manager, change management, business transformation, strategy, and implementation manager roles, in tech, fintech, and social impact." },
    { id: "remote", topic: "remote work", keys: ["remote", "hybrid", "relocate", "relocation", "in person", "in-person", "onsite", "on site", "time zone", "office", "wfh", "work from home", "would move", "willing move", "remotely", "remote work", "open to remote", "work remotely", "same city", "over zoom", "zoom"],
      a: "Kwame is open to remote work, hybrid roles in LA County, and in-person roles in Los Angeles. Kwame has worked across time zones before, including early-morning standing meetings with a team in Morocco, and is open to remote teams based in places like London or East Africa." },
    { id: "availability", topic: "availability", keys: ["availability", "available", "notice", "notice period", "start date", "when can", "opportunities", "new opportunity", "looking for work", "open to work", "job hunting", "job hunt", "hiring", "on the market", "available hire", "for hire", "could start", "can start", "when start", "soonest"],
      a: "Kwame is open to new opportunities that are a strong fit and would give a standard two weeks' notice. Type open contact to talk about a role." },
    { id: "employment", keys: ["full time", "full-time", "fulltime", "contract", "contractor", "part time", "part-time", "permanent", "w2", "1099", "contract work", "open to contract"],
      a: "Kwame is open to both full-time roles and contract work. Type open contact to talk about either." },
    { id: "industries", keys: ["industries", "industry", "sector", "sectors", "mission areas", "mission", "cause", "causes", "healthcare experience", "nonprofit experience"],
      a: "Kwame's top areas are tech, fintech, startups, and social impact, especially work on ending global poverty and supporting marginalized communities. Kwame is also interested in design, music, and video games." },
    { id: "scale", keys: ["team size", "size teams", "how big", "~budget", "~budgets", "biggest budget", "largest", "scale", "how many people", "managed", "biggest project", "largest project", "ever led", "how big teams", "teams managed", "teams led", "biggest program", "largest program"],
      a: "At GiveDirectly Kwame led technical delivery for a $60M+ cash transfer portfolio in 8 countries, ran $300K to $500K mobile-money payment cycles, and built systems used by hundreds of field officers. At NLACRC Kwame rolls out new processes to 1K+ staff across 3 offices." },
    { id: "hands-on", keys: ["hands-on", "hands on", "high-level", "high level", "strategy", "strategic", "big picture", "in the weeds", "individual contributor", "write code", "still code"],
      a: "Kwame works both hands-on and at the strategic level. Kwame co-leads NLACRC's 2027 to 2031 Strategic Plan, and at GiveDirectly designed programs and built their technical systems end to end, including the Salesforce, Python, Apex, and payment systems, then ran the $300K to $500K mobile-money payment cycles." },
    { id: "pushback", keys: ["pushback", "push back", "resistant", "resistance", "difficult stakeholder", "stakeholders", "buy-in", "buy in", "disagree", "conflict", "convince"],
      a: "Kwame brings resistant staff into the design through interviews, participatory workgroups, and pilots, so they shape the change before rollout. With leadership, Kwame brings evidence and options: for NLACRC's performance evaluation redesign, Kwame benchmarked 10 peer organizations and laid out tiered choices, and the new system is now used agency-wide." },
    { id: "rescue", keys: ["rescue", "off-track", "off track", "off the rails", "went wrong", "out of compliance", "failing", "troubled", "root cause", "root cause analysis"],
      a: "When manual records conflicted with Salesforce and put GiveDirectly's $12M USAID Morocco program out of compliance, Kwame ran a root-cause analysis, presented fixes to leadership and USAID, reconciled the records, and built QC dashboards that flag data problems on a schedule. The program met USAID's funding conditions for its next two phases." },
    { id: "roadmap", keys: ["roadmap", "roadmaps", "align", "alignment", "vague", "executive goals", "actionable", "cross-functional", "cross functional", "priorities into", "manage stakeholders", "managing stakeholders", "stakeholder management", "delays", "status updates", "communicate executives", "report executives"],
      a: "At NLACRC Kwame co-established the executive advisory model that turns the Executive Director's agency-wide priorities into roadmaps department leaders own, with each initiative tracked through a five-phase lifecycle, Gantt charts, and weekly RAID log briefings. At GiveDirectly Kwame kept field, research, finance, engineering, and audit teams aligned across time zones." },
    { id: "prioritize", keys: ["prioritize", "prioritization", "priority", "urgent", "competing", "triage", "intake"],
      a: "Kwame scores competing projects with a priority matrix, and new requests start with an intake form that records urgency and needs. Within a project, Kwame uses MoSCoW to separate must-have features and deliverables from nice-to-haves, and taught the method to NLACRC's directors and executives." },
    { id: "compliance", keys: ["regulated", "regulation", "regulatory", "high-compliance", "compliance environment", "medi-cal", "medicaid", "government", "public sector", "state contract", "compliance"],
      a: "Kwame works in a state-contracted regional center governed by California's Lanterman Act, HIPAA, and Medi-Cal waiver rules, and led the initiative to bring the agency into compliance on signed service agreements. At GiveDirectly Kwame brought a $12M USAID program back into compliance and worked under GDPR and Kenya's Data Protection Act." },
    { id: "privacy", keys: ["pii", "phi", "hipaa", "gdpr", "privacy", "sensitive data", "confidential", "data protection", "data security", "security practices", "information security", "permissions", "personally identifiable", "personal information", "personal data", "identifiable", "identifiable information", "data safe", "data secure", "confidential data", "kept confidential", "delete data", "delete my data"],
      a: "Kwame protects PII and PHI under HIPAA at NLACRC. At GiveDirectly Kwame worked under GDPR and Kenya's Data Protection Act, set Salesforce permissions so people only had access to the data they needed, and anonymized the recipient data behind a public donor visualization." },
    { id: "vendors", keys: ["vendor", "vendors", "third-party", "third party", "segovia", "integrations", "partner with it", "suppliers"],
      a: "At GiveDirectly Kwame worked with the engineering team at Segovia, a payments and sanctions-screening vendor, on feature requests, bug fixes, and unusually large payment runs. At NLACRC Kwame partners closely with the IT Director across initiatives and products. As a designer, Kwame manages print vendors through setup, paper stock, and quality control." },
    { id: "funding", topic: "the $50M donation", keys: ["funding", "funder", "donation", "donor", "$50m", "50 million", "fundraising givedirectly", "grant", "secure donation", "secure funding", "secured", "impact recipients", "outcomes"],
      a: "At GiveDirectly Kwame built the data behind a donor visualization that helped secure a $50M donation. Kwame also fixed the records problem that had put the $12M USAID Morocco program out of compliance. USAID approved each phase based on the one before, and the program met its funding conditions for the next two phases." },
    { id: "accomplishment", keys: ["accomplishment", "proudest", "proud", "biggest win", "greatest", "achievement", "best work", "best thing"],
      a: "One accomplishment Kwame is proud of: delivering GiveDirectly's 1 million households milestone after multiple outside contractors had failed, using deterministic deduplication across a 15-year, 8M+ record dataset with conflicting names, birthdates, locations, and currencies." },
    { id: "hire", keys: ["why hire", "why should", "hire you", "hire kwame", "stand out", "unique", "what makes you", "strengths", "strength", "pitch", "good at", "best at", "superpower", "bring", "bring to the table", "good fit", "right fit", "why you would be a fit", "would be a fit"],
      a: "Kwame works on both sides of change: technical systems and the people who adopt them. At GiveDirectly Kwame built the data and payment systems behind a $60M+ portfolio, and at NLACRC Kwame leads process changes with executives, with a designer's eye for the materials that explain them." },
    { id: "transition", keys: ["transition", "switch", "career change", "pivot", "fintech to", "to organizational change", "why change", "move from", "moved from", "why leave", "leave last job", "why leaving", "why looking", "leave job", "left job"],
      a: "At GiveDirectly Kwame built data and payment systems alongside directors and the COO. At NLACRC Kwame works directly with executives on strategy and on changes that reach 1K+ staff across 3 offices. Kwame is now heading back toward technical program work, bringing that organization-wide view to systems that only succeed if people adopt them." },
    { id: "management", topic: "management style", keys: ["management style", "leadership style", "manage people", "how do you lead", "lead a team", "servant", "style", "manage teams", "manage team", "manage a team", "good manager", "~leadership", "~leader"],
      a: "Kwame's management style is part servant leader, part visionary. Kwame builds a well-made plan, keeps the team focused on a few real priorities instead of everything at once, and follows that plan while staying agile as things change, with risk management built in. Personally, Kwame is a big fan of 10-year plans." },
    { id: "tpm", keys: ["what is a tpm", "what is tpm", "tpm mean", "what does a tpm", "technical program manager mean", "what tpms do", "what is a technical program manager", "technical program manager do", "what does a technical program manager"],
      a: "A technical program manager leads complex technical programs that span multiple teams and organizations, coordinating multiple projects and integrating technical and business objectives. Kwame was a TPM at GiveDirectly, building the data and payment systems behind a $60M+ cash transfer portfolio." },

    /* NLACRC */
    { id: "sops", keys: ["sop", "process", "standard", "training", "rollout", "train staff", "teach staff", "staff training", "staff adoption", "process map", "redesigning processes", "process redesign"],
      a: "Kwame leads process redesigns end to end: staff interviews, participatory design workgroups, process mapping, pilots, the agency's first SOPs, and a train-the-trainer rollout to 1K+ staff across 3 offices." },
    { id: "metrics", topic: "the strategic plan", keys: ["metrics", "kpi", "kpis", "strategic plan", "strategic planning", "strategy", "governance", "measure", "roi", "prove", "baseline", "track metrics", "metrics track"],
      a: "Kwame co-leads NLACRC's 2027 to 2031 Strategic Plan, which Kwame co-developed with the Executive Director and external consultants. Kwame coaches objective owners on choosing priorities, metrics, timelines, and workgroups, and built the agency's first metrics framework and KPIs, starting from data it already collects to suit an early stage of data maturity." },
    { id: "perf-eval", keys: ["performance", "evaluation", "review", "moscow", "benchmark"],
      a: "Kwame led the agency's directors and executive team through a redesign of its performance evaluation system: benchmarked 10 peer organizations, taught MoSCoW prioritization, and delivered to HR the requirements for a model built on self-assessment, employee-crafted goals, and Individual Growth Plans, now rolled out agency-wide." },
    { id: "ocr", keys: ["product owner", "product-owned", "product ownership", "product manager", "prd", "ocr", "computer vision", "unsigned", "document workflow"],
      a: "Kwame proposed and product-owned an automated OCR and computer-vision pre-check that flags unsigned forms before they reach records staff, wrote the PRD, and planned a phased build with IT." },
    { id: "lanterman", keys: ["lanterman", "lanterman act", "developmental disabilities law"],
      a: "California's Lanterman Act entitles people with developmental disabilities to services through regional centers like NLACRC. It requires service agreements to be signed before services begin, and Kwame led the two-phase initiative to bring the agency into compliance with that requirement." },
    { id: "campaign", keys: ["campaign", "communications", "multilingual", "threshold languages", "translation", "translated", "materials translated", "community", "outreach"],
      a: "Kwame led a multichannel awareness campaign in all 5 of the agency's threshold languages: email, text, social media, mailed flyers, and a landing page with an infographic." },
    { id: "intranet", keys: ["sharepoint audit", "intranet", "ux audit", "staff adoption", "heuristic", "nielsen", "personas"],
      a: "Kwame proposed and leads a UX audit of the SharePoint site where NLACRC's Quality Improvement department publishes its SOP library, to raise staff adoption. Kwame designed the heuristic evaluation framework, adapted from Nielsen's heuristics, built research-based personas, recruited staff volunteers as evaluators, and recorded a SharePoint analytics baseline." },
    { id: "ai-prompts", topic: "AI prompt libraries", keys: ["ai", "prompt", "prompts", "claude", "llm", "llms", "chatgpt", "gpt", "prompt library", "artificial intelligence"],
      a: "Kwame built a reusable AI prompt library for change management deliverables, drawing on hundreds of initiative files and house style rules: 12 tested prompts, and a blind test on a live initiative that surfaced 3 input gaps and led to 6 prompt fixes. It cut the time to produce a project's materials by about 85%." },

    { id: "ai-coding", keys: ["claude code", "ai coding", "coding agent", "coding agents", "ai agent", "ai agents", "agentic", "code with ai", "ai write code", "ai assisted coding", "ai-assisted", "vibe coding"],
      a: "Kwame directs AI coding agents, and is building Duel Magician, a deckbuilding companion, in Python with Claude Code. At NLACRC Kwame built a Claude prompt library that cut the time to produce a project's materials by about 85%." },

    /* GiveDirectly */
    { id: "givedirectly", topic: "GiveDirectly", keys: ["givedirectly", "give directly", "previous", "~before", "cash transfer", "cash transfers", "last job", "previous job", "last role", "previous role", "old job"],
      a: "From 2021 to 2023 Kwame was a Technical Program Manager at GiveDirectly, building the data models and payment systems behind a $60M+ cash transfer portfolio across 8 countries." },
    { id: "payments", topic: "fraud controls", keys: ["fintech", "mobile money", "mobile-money", "fraud", "~payment", "qc", "zero error", "audit", "fraud controls", "fraud control", "failed payments"],
      a: "At GiveDirectly Kwame ran $300K to $500K mobile-money payment cycles with multi-stage automated QC audits and two-person review, held to a zero-error standard. Kwame also worked with internal audit to add layered controls so no one person could commit fraud alone." },
    { id: "autopay", keys: ["payment pipeline", "pipeline", "apex", "salesforce api", "aws", "production", "auto-pay", "autopay", "automate payments", "engineers"],
      a: "Kwame wrote Python and Apex automations across GiveDirectly's programs, some connected through the Salesforce API. When GiveDirectly automated its payment pipeline, Kwame worked with the growing engineering team to bring programs onto the new system, sending automations for them to integrate into AWS, and built its QC and QA processes." },
    { id: "salesforce", keys: ["salesforce", "architecture", "~systems", "field officers", "offline", "taroworks", "infrastructure", "survey", "surveys", "low-connectivity", "connectivity"],
      a: "Kwame built program architecture on Salesforce, Python, Apex, TaroWorks, Databricks, and Process Builder so hundreds of field officers could register recipients and track payments offline in low-connectivity regions." },
    { id: "households", topic: "the 1 million households milestone", keys: ["million", "households", "deduplication", "dedupe", "deduplicate", "duplicates", "milestone", "data clean", "visualization", "deduplicate records", "entity resolution", "fuzzy matching", "record linkage", "deduping", "matching at scale"],
      a: "Kwame wrote the rule-based deduplication that isolated unique households across a 15-year, 8M+ record dataset, delivering GiveDirectly's 1 million households milestone and the data model behind its public visualization." },
    { id: "legacy-data", keys: ["data engineering", "legacy", "pandas", "schema", "dataset", "datasets", "reconcile", "messy data", "massive"],
      a: "Kwame re-engineered an 8M+ record legacy dataset in Python and pandas: reconciling name variants, ages, birthdates, multi-format locations, and currencies into one clean model." },
    { id: "morocco", keys: ["morocco", "usaid", "liberia", "international", "internationally", "which countries", "how many countries", "countries worked", "other countries"],
      a: "Kwame's GiveDirectly portfolio spanned 8 countries. It included a $12M USAID drought relief program in Morocco and a county-wide pilot in Maryland County, Liberia, built to lay groundwork for national rollout." },
    { id: "buildher", keys: ["buildher", "nairobi", "kenya", "cash plus", "women", "workforce", "skills training", "skills-training", "job training", "construction"],
      a: "In Nairobi Kwame ran a cash-plus program pairing cash transfers with BuildHer's construction training for women entering the trade, from program design through payments." },
    { id: "inclusive", keys: ["inclusive", "accessibility", "disabled", "disability", "marginalized", "equity", "without ids", "no id", "government id", "without phones", "unbanked", "protect", "kyc", "identity verification", "inclusion"],
      a: "Kwame designed identity safeguards into GiveDirectly's mobile money integrations that worked for recipients without government IDs, and built ways for disabled and remote recipients to receive their transfers: home visits by field officers, a proxy pickup system designed to contain fraud risk, and budgeted phones for people without mobile money access." },
    { id: "election", topic: "Kenya's 2022 election", keys: ["election", "kenya election", "2022", "crisis", "political", "risk", "contingency", "unrest", "safety", "biggest risk", "risk kenya"],
      a: "During Kenya's 2022 election Kwame designed contingency plans that accelerated timelines to keep cash flowing while reducing physical safety risk." },

    { id: "safeguarding", keys: ["safeguarding", "recipient safeguarding", "safeguard", "disputes", "scams", "scam", "fraud investigation", "investigation", "fraud prevention"],
      a: "At GiveDirectly Kwame reviewed and investigated open safeguarding cases with internal audit's recipient safeguarding team, including community disputes and scams over who received transfers, and built safeguards against repeats into later program designs. During an internal fraud investigation Kwame monitored field activity and added layered controls so no one person could commit fraud alone; the investigation identified everyone involved." },
    { id: "research", keys: ["research", "researchers", "research team", "impact evaluation", "impact evaluations", "survey design", "enrollment survey"],
      a: "At GiveDirectly Kwame was the bridge between the research and field teams on survey design for impact evaluations: meeting research standards for funder, partner, and internal questions while arguing for short enrollment surveys that respected recipients' time and dignity." },
    { id: "executives", keys: ["executives", "c-suite", "c suite", "senior leadership", "worked directors", "coo", "present leadership"],
      a: "At NLACRC Kwame works with the Executive Director and the Directors and Executive Leadership Team: co-leading the 2027 to 2031 Strategic Plan, running monthly strategy workshops on root-cause analysis and data-driven decisions, and leading them through a redesign of the performance evaluation system. At GiveDirectly Kwame aligned directly with the COO to validate payment lists." },
    { id: "escalation", keys: ["escalation", "escalations", "on call", "on-call", "3 am", "middle of the night", "under pressure", "pressure", "emergency", "urgent bug", "production bug"],
      a: "At GiveDirectly Kwame resolved a 3 a.m. field escalation within an hour, fixing and testing an enrollment survey bug that would have kept about 40 field officers from working that day. Kwame also covered overnight release windows across East African and Moroccan time zones." },

    /* FIERCE! and the Audre Lorde Project */
    { id: "fundraising", keys: ["fundraising", "fundraise", "raise", "raised", "$32k", "32k", "$0 budget", "zero budget"],
      a: "At FIERCE! Kwame raised $32K net on a $0 budget using donated space, products, and services." },
    { id: "archive", topic: "the LGBTQ footage archive", keys: ["archive", "archiving", "archival", "preservation", "digitize", "digitized", "footage", "marsha", "marsha p johnson", "lgbtq history"],
      a: "At FIERCE! Kwame digitized, backed up, categorized, and archived historically significant footage of New York City's LGBTQ liberation movement, including the Christopher Street pier and legends such as Marsha P. Johnson." },
    { id: "fierce", keys: ["fierce", "audre lorde", "~nonprofit", "organizing", "before givedirectly", "2012", "christopher street", "hiv", "broken windows", "broken windows campaign", "greenwich village", "repeal", "new york", "nyc", "activism", "activist", "lgbtq", "queer", "social justice work"],
      a: "From 2012 to 2016 Kwame was Program Manager at FIERCE! and the Audre Lorde Project (sister orgs) in New York, running education programs, Know Your Rights trainings, and campaigns that won a mobile HIV testing unit for the Christopher Street community and the full repeal of a Greenwich Village \"broken windows\" policy." },

    /* Design, services, skills */
    { id: "design-process", keys: ["design and program management", "designer approaches", "overlap", "design thinking", "human-centered", "human centered"],
      a: "Kwame redesigns processes the way a designer approaches a product: interviews, research-based personas, and workgroups with the staff who do the work, current- and future-state process maps, then a pilot before rollout. Kwame also designs the materials that go with each process change, from SOPs and infographics to flyers in 5 languages." },
    { id: "design", topic: "graphic design", keys: ["design", "designer", "graphic", "logo", "branding", "brand", "brand identity", "print"],
      a: "Kwame is a graphic designer: visual identities, logos, business cards, web graphics, and production-ready print files. Type open design." },
    { id: "builds", keys: ["~build", "~make", "~create", "~built"],
      a: "Kwame builds programs, data models, payment systems, dashboards, web apps, prompt libraries, training programs, logos, and more. Type open projects to see some." },
    { id: "services", keys: ["services", "freelance", "hire for", "small business", "small businesses", "business", "data cleanup", "cleanup", "clean up", "duplicates", "records", "excel", "chatbot", "zapier", "spreadsheet", "spreadsheets", "automate", "automation", "workflows", "consulting", "offer", "hire project", "do for me", "help me", "help my", "help us", "help our", "work with me", "work with us", "work together", "what can you do", "no budget", "included", "deliverables", "what do i get", "service packages", "your packages", "founder", "my startup", "our startup", "which service", "which of your services", "one person", "just you", "an agency or", "agency or freelancer", "a team or", "cleanup consolidation"],
      a: "Kwame takes on freelance work: automation tools and workflows, custom AI prompt libraries, process mapping and SOPs, record deduplication and matching, spreadsheet cleanup, data consolidation, graphic design and visual identity, business cards with data viz, and smart home automation setup. Type open services, or open contact to ask." },
    { id: "rates", keys: ["rate", "rates", "pricing", "price", "cost", "charge", "fee", "fees", "quote", "hourly", "discount", "discounts", "salary", "compensation", "~how much", "expensive", "afford", "how much for"],
      a: "Each project is priced by its scope. You get the price in writing, with the payment schedule, before any work starts. Type open contact for a quote." },
    /* The questions a client asks before writing. These say what the Questions and How a project works sections of services.html say:
       change one and change the other. */
    { id: "howitworks", topic: "how a project works", keys: ["how does a project work", "how do projects work", "how project works", "how does working with you work", "how do you work with clients", "steps of a project", "steps in a project", "happens after i send", "happens after i message", "happens after i fill out", "happens after contact form", "written scope", "do i get a scope"],
      a: "A freelance project runs in eight steps. You send a message, Kwame replies by email, and you get a short written scope with a timeline and a price. Nothing starts until you approve it. Then you share your files, Kwame builds and shows progress along the way, you check the result against the scope, and you receive the finished files. Type open services to see the steps." },
    { id: "timeline", keys: ["how long does a project take", "how long project", "typical project take", "turnaround", "turnaround time", "how fast turn around", "how fast project", "how quickly project"],
      a: "It depends on the size of the job. One spreadsheet is quicker than a full set of SOPs. The written scope gives a timeline before you commit to anything. Type open contact to ask about yours." },
    { id: "needfromme", keys: ["need from me", "need from us", "what should i send you", "what do i need to send", "what do i need to prepare"],
      a: "Your files or examples, one person who can answer questions, and your deadline if you have one. Type open contact to start." },
    { id: "formats", keys: ["file formats", "what formats", "which formats", "what kind of files", "file types do you accept", "file types can i send", "xlsx", "csv or excel"],
      a: "For data: Excel, CSV, Google Sheets, and exports from systems such as Salesforce. Design work is delivered as files for web and print." },
    { id: "rounds", keys: ["rounds of changes", "rounds of revisions", "rounds of edits", "how many revisions", "revisions included", "revisions do i get", "how many changes", "changes included", "edits included"],
      a: "The scope says how many rounds of changes are included. Spreadsheet cleanup includes one round of cleaning, and identity work starts with a variety of directions to choose from." },
    { id: "clientdata", keys: ["data private", "kept private", "my data safe", "my files safe", "my files private", "share my data", "share my files", "show my work", "use my files"],
      a: "Yes. Your files are used only for your project. Kwame does not share them, and does not show your work as an example without your permission." },
    { id: "anywhere", keys: ["clients outside", "client outside", "clients not in la", "clients not in los angeles", "im not in la", "im not in los angeles", "im outside la", "im outside los angeles", "im in another state", "were in another state", "clients in another state", "clients out of state", "clients in other", "only work locally", "local clients only"],
      a: "Yes. Freelance work is remote by default, so clients do not need to be in Los Angeles." },
    { id: "notlisted", keys: ["need is not on the list", "need isnt on the list", "not on your services list", "service not listed", "services not listed", "need isnt listed", "dont see what i need", "not one of your services"],
      a: "Ask anyway. If it is not something Kwame does, they will say so. Type open contact." },
    { id: "spoken", topic: "languages Kwame speaks", keys: ["speak", "speak languages", "spoken", "japanese", "spanish", "swahili", "bilingual"],
      a: "Besides English, Kwame speaks everyday Japanese after two years of classes, and is still learning it. Kwame also gets by in Spanish and knows a little Swahili." },
    { id: "skills", topic: "technical skills", keys: ["databricks", "skills", "stack", "~languages", "programming languages", "python", "sql", "code", "coding", "programming", "technical", "git", "numpy", "html", "css", "nlp", "etl", "data model", "dashboard", "machine learning", "data scientist", "data science", "javascript", "postgres", "languages program", "tech stack", "languages know", "front end", "frontend", "front-end", "full stack", "web development", "scikit-learn", "scikit", "sklearn", "java", "nltk", "spacy", "geopandas", "geospatial", "gis", "pandas", "statistics", "statistical", "jupyter", "streamlit", "selenium"],
      a: "Python (pandas, GeoPandas, NumPy, scikit-learn, SciPy, NLTK, spaCy), SQL and Postgres, Apex, JavaScript, HTML, CSS, Java, Git, Databricks. Plus machine learning, NLP, statistical and geospatial analysis, ETL, data modeling, and dashboards." },
    { id: "methods", keys: ["methods", "methodology", "agile", "scrum", "scrum master", "kanban", "waterfall", "change management", "adkar", "kotter", "frameworks", "manage risk", "risk management", "raid", "run projects", "run a project", "manage projects", "manage a project"],
      a: "Agile, Scrum, Kanban, and waterfall delivery; Prosci ADKAR and Kotter for change management; RAID logs, Gantt charts, RACI, root cause analysis, and pilot design." },
    { id: "tools", keys: ["tools", "looker", "data tools", "project management tools", "jira", "tableau", "platforms", "software", "sharepoint", "confluence", "asana", "notion", "figma", "illustrator", "photoshop", "indesign", "adobe", "design tool", "design tools", "design with"],
      a: "Salesforce, Jira, Confluence, Tableau, Asana, Notion, Microsoft 365, SharePoint, Miro, Lucidchart, and Adobe Illustrator, InDesign, and Photoshop." },
    { id: "pmp", topic: "the PMP", keys: ["pmp", "certification", "certified", "pmi", "project management professional", "exam", "cert", "certs", "credentials"],
      a: "Kwame earned their PMP in 2024, scoring Above Target in all three exam domains." },
    { id: "education", topic: "education", keys: ["education", "school", "codeup", "nyu", "gallatin", "study", "studied", "degree", "college", "university", "ghana", "accra", "social justice", "bootcamp", "boot camp", "data science bootcamp", "going to bootcamp", "scholarship", "scholarships", "scholar", "honors", "awards", "study abroad", "coursework", "courses"],
      a: "Data Science Certification from Codeup (2020 to 2021, 670+ hours, Pride Scholar). Before that Kwame studied at NYU Gallatin in New York and Accra, concentrating in Digital Media for Social Justice, as an MLK Jr. Social Justice Scholar and a National Merit Scholar." },

    /* Projects and personal */
    { id: "favorite", keys: ["favorite project", "favourite project", "queue tip", "podcast", "podcasts", "proudest project", "spotify playlist", "playlist tool", "playlist"],
      a: "Kwame's favorite project right now is Queue Tip, a podcast session planner in development. Tell it how much time you have and it builds a listening session to fit, with ordered routines, advanced smart playlist rules, and playlists that refill on a schedule for smart speakers." },
    { id: "projects", topic: "data projects", keys: ["~projects", "data projects", "data science projects", "portfolio", "spotiscry", "spotify", "bachelorette", "zillow", "classifier", "side project", "side projects", "show work", "examples", "samples", "work samples", "case study", "case studies", "projects done", "projects built", "projects made"],
      a: "Data projects include Queue Tip (scheduled and on-request Spotify playlist automation), SpotiScry (predicting Spotify popularity), a Bachelorette contestant predictor that halved baseline error, a GitHub language classifier, and a Zillow Zestimate error analysis. Type open projects." },
    { id: "duel", topic: "Duel Magician", keys: ["duel magician", "duel links", "yugioh", "yu-gi-oh", "games", "video game", "video games", "rom", "rom hack", "retro", "game dev", "rpg maker", "unity", "deckbuilding", "deck building", "deck", "card game"],
      a: "They're building Duel Magician, a deckbuilding companion for Yu-Gi-Oh! Duel Links with a hand-verified card database and a model that suggests tags for new cards. Kwame also makes ROM hacks and games in RPG Maker and Unity." },
    { id: "origin", topic: "a fun fact", keys: ["get into tech", "got into tech", "into tech", "start coding", "started coding", "learn to code", "first computer", "kid", "child", "childhood", "growing up", "grew up", "fun fact", "something fun", "furby", "soldering", "soldering iron", "hobbies growing", "young", "get started", "got started", "get into", "got into", "start programming", "started programming"],
      a: "Kwame started using a computer at 9 months old and building computers with their dad around the same time. By third grade Kwame was making video games, coding websites, and hacking a Furby with plans to make it breathe fire. Kwame's mom intercepted the soldering iron Kwame ordered on eBay." },
    { id: "music", topic: "music", keys: ["music", "listening to", "rotation", "playlist", "artists", "songs", "dj", "favorite band", "bands", "hip hop"],
      a: "Kwame's rotation: Joey Bada$$, Capital STEEZ, Black Star, Michael Jackson, Tame Impala, Peaches, Taking Back Sunday, and The Paradox, plus drum and bass, house, progressive metal, and djent. As a DJ, Kwame keeps some pop in the mix too." },
    { id: "afrofuturism", keys: ["afrofuturism", "afrofuturist", "afro-futurism", "afro futurism", "sun ra", "octavia butler", "inspire", "inspires", "inspiration", "influences"], use: "afrofuturism.intro" },
    { id: "hobby", keys: ["hobby", "hobbies", "free time", "outside of work", "for fun", "weekend", "interests", "outside work", "are you into", "~like"],
      a: "Outside of work Kwame works on coding projects, ROM hacks, and games, and is into video games, Afrofuturism, music, and fashion. Try asking about music or Duel Magician." },

    /* About this site, and how to reach Kwame */
    { id: "speaking", keys: ["conference", "conferences", "speak at", "speaker", "speaking", "workshop", "workshops", "panel", "keynote", "give talk", "public talk", "talk events", "present"],
      a: "Kwame has led workshops at conferences, including the Gift Conference in Oakland and UCLA's Call to Action Conference. To ask about speaking or a workshop, type open contact." },
    { id: "engine", keys: ["powered by", "llm you", "are you ai", "are you an ai", "how does this work", "how does the terminal work", "keyword", "keywords", "is this chatgpt", "is this ai", "is this an ai", "are you real", "are you human", "a real person", "llm", "canned", "gpt", "language model", "make stuff up", "makes stuff up", "hallucinate", "real person", "this chat"],
      a: "No AI here. The terminal matches keywords in your question to answers Kwame wrote, so plain questions work best." },
    { id: "site", keys: ["this site", "this website", "website", "this page", "made this", "built this", "what is this", "whats this", "terminal", "bot", "robot", "are you kwame"],
      a: "This is Kwame Taylor's portfolio, set up like a desktop: open windows, drag them around, or type questions here. Kwame designed and built it." },
    { id: "resume", keys: ["resume", "résumé", "cv", "curriculum vitae"],
      a: "Kwame shares a résumé on request. Type open contact to ask for one." },
    { id: "links", topic: "LinkedIn", keys: ["linkedin", "github", "social media", "socials", "profile", "links", "repos", "repositories"],
      a: "LinkedIn: linkedin.com/in/kwame-v-taylor. GitHub: github.com/KwameTaylor." },
    /* Where Kwame has worked, as the About page lists it */
    { id: "history", topic: "work history", keys: ["work history", "where have you worked", "where has kwame worked", "where has he worked", "where did you work", "where did kwame work", "who have you worked for", "which nonprofits", "what nonprofits", "nonprofits worked", "organizations worked", "employers", "past jobs", "previous jobs", "career", "professional experience", "work experience", "job history", "places worked"],
      a: "Kwame has worked at NLACRC (2025 to now, Change Management Project Manager and Business Transformation Lead), GiveDirectly (2021 to 2023, Technical Program Manager), and FIERCE! and the Audre Lorde Project (2012 to 2016, Program Manager), and has been a graphic designer for various clients since 2011. Ask about any of them." },
    { id: "fonts", keys: ["font", "fonts", "newsreader"],
      a: "This site is set in Newsreader, with a monospace face here in the terminal. Kwame designed and built it." },
    { id: "praise", keys: ["nice site", "cool site", "great site", "love site", "love this", "i love it", "awesome", "work cool", "nice work", "great work", "good job", "impressive", "beautiful"],
      a: "Thank you. Kwame designed and built this site. To tell them yourself, type open contact." },
    { id: "thanks", keys: ["thanks", "thank you", "thx", "cheers", "appreciate", "ty", "tysm", "thank u"],
      a: "You're welcome. To talk to Kwame, type open contact." },
    { id: "contact", keys: ["contact", "email", "reach", "message", "book", "intro chat", "coffee chat", "contact form", "consultation", "interview", "call", "meeting", "schedule call", "schedule meeting", "schedule time", "schedule chat", "hello", "hi", "hey", "get in touch", "in touch", "touch", "can we talk", "lets talk", "talk to you", "talk to kwame", "chat", "phone number", "your number", "text you", "start project", "next steps", "need from me", "how do i hire", "how to hire", "how do we start", "how do i start", "how do we get started", "how do i get started", "good morning", "good afternoon", "good evening", "talk to someone", "speak to someone", "talk to a person", "consult", "free consult", "grab coffee", "up for coffee", "connect with", "lets connect", "connect about"],
      a: "The best way to reach them is the contact form. Type open contact." },
    { id: "location", keys: ["location", "based", "~los angeles", "live", "located", "city", "where from", "~where are you", "where are you from"],
      a: "They're based in Los Angeles, California." }
  ],


  /* One of these is shown in the terminal's welcome line, a different one each visit.
     Lines are picked at random, so repeat a line to make it show up more often.
     "Try: fig" is repeated on purpose: Fig. 1 opens the rickroll, and site.js weights it to come up 4 times in 10, and nobody sees it coming. */
  /* What "git log" prints in the terminal: a few real commits from this site's history, newest first.
     Each is [short hash, subject], with the subject exactly as it was committed. Pick ones of 60 characters or fewer so they fit a phone, and swap in newer ones now and then. */
  gitlog: [
    ["686784d", "Add phone version feature: pop-up notification"],
    ["ea2a840", "remove consummate v hint"],
    ["648a3f1", "Terminal Q&A: fixes from a blind test"],
    ["445e1e2", "Add four more Try: fig hints"],
    ["4a1db62", "IDEAS.md: add a short audit of the current site"]
  ],
  tips: [
    /* The rickroll, weighted heavily */
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: fig",
    "Try: figure",
    "Hint: Never gonna give you up.",
    "Hint: Never gonna give you up.",

    /* Plain commands */
    "Try: draw",
    "Try: save",
    "Try: kern",
    "Try: comic sans",
    "Try: coffee",
    "Try: fizzbuzz",
    "Try: xyzzy",
    "Try: trogdor",
    "Try: it's time to duel",
    "Try: sudo hire kwame",
    "Try: check email",
    "Try: oregon trail",
    "Try: ford the river",
    "Try: homestar",
    "Try: strong bad",
    "Try: fhqwhgads",
    "Try: afrofuturism",
    "Try: sun ra",
    "Try: octavia",
    "Try: cat .secrets",
    "Try: open contact",
    "Real programmers try ls -a",

    /* The shell commands and the newer eggs */
    "Try: help --all",
    "Try: ping kwame",
    "Try: gantt",
    "Try: risk register",
    "Try: select * from services",
    "Try: grep python",
    "Try: cal",
    "Try: tree",
    "Try: neofetch",
    "Try: color sky",
    "Try: weather",
    "Try: confetti",
    "Hint: It's dangerous to go alone",

    /* References people will recognize */
    "Hint: Low on Simoleons?",
    "Hint: Rosebud, but not the sled",
    "Hint: You have died of dysentery",
    "Hint: Caulk the wagon and float it",
    "Hint: Burninating the countryside",
    "Ask me about Trogdor",
    "Hint: Everybody! Everybody!",
    "Hint: Strong Bad has a new email",
    "Hint: Who invited Homsar?",
    "Hint: The Cheat is not dead!",
    "Hint: It's time to d-d-d-d-duel",
    "Hint: Believe in the heart of the cards",
    "Hint: Space is the place",
    "Hint: All that you touch, you change",
    "Hint: Say the magic word, adventurer",
    "Hint: Up, up, down, down...",
    "Some old cheat codes still work here",
    "Hint: Mind the kerning",
    "Hint: Never, ever type comic sans",
    "Hint: Don't forget to save",
    "Hint: This terminal runs on coffee",
    "Hint: Whatever you do, don't type rm -rf /",
    "Hint: Can you exit vim?",
    "Hint: Fizz, Buzz, FizzBuzz",
    "Hint: Got sudo?",
    "Hint: Seven figures, one business card"
  ],

  /* Questions shown as buttons above the terminal's input on phones and tablets, so a visitor can ask
     without typing. Each one is sent to the terminal exactly as written, so it has to match a fact:
     tests/terminal/run.js checks that. Short ones fit best. */
  asks: [
    "What does Kwame do?",
    "Why hire Kwame?",
    "Current role?",
    "Open to remote work?",
    "What roles is Kwame looking for?",
    "What services does Kwame offer?",
    "What did Kwame do at GiveDirectly?",
    "Proudest accomplishment?",
    "Technical skills?",
    "Is Kwame available?",
    "Tell me a fun fact",
    "How do I contact Kwame?"
  ],

  /* What "cat .secrets" prints. A few commands, never all of them. */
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

  secrets: ["draw", "fig", "save", "kern", "rickroll", "comic sans", "trogdor", "coffee", "snow", "confetti", "neofetch"],

  /* Hidden terminal commands. Not listed in help; people find them. */
  cards: [
    "Kwame, PMP · Level 8 · Effect: once per program, turn chaos into a Gantt chart.",
    "Data Wrangler · Level 4 · Effect: deduplicate 8 million records. Your opponent's spreadsheet is cleaned.",
    "Zero-Error Payout · Spell · Effect: send $500K to the right people, on time.",
    "Change Management · Trap · Effect: when your opponent says \"we've always done it this way\", negate it.",
    "Typesetter · Level 3 · Effect: kerning cannot be destroyed by battle.",
    "Say Hello · Spell · Effect: open the contact form. Kwame replies."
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

  /* Homestar Runner references */
  homestar: {
    homestar: "Everybody! Everybody! Homestar Runner says hi, and says you should hire Kwame. He's not sure for what.",
    homsar: "DaAaAaAaAa! Welcome to the website, which is also a desktop, which is also a website.",
    trogdor: "TROGDOR! Burninating the countryside. Burninating the peasants. Burninating all the windows on this desktop.",
    consummate: "Consummate V's. Kwame keeps one in their name.",
    sbemail: "From: a visitor\nSubject: this desktop\n\"Dear Strong Bad, how do I get in touch with the person who made this?\"\n\nStrong Bad: Ugh. Use the contact form, it's right there. Type open contact.\n\n{{DELETED}}",
    fhqwhgads: "Come on, fhqwhgads. Everybody, to the limit.",
    cheat: "The Cheat is not dead! The Cheat is, however, unavailable for freelance work."
  },

  afrofuturism: {
    intro: "Afrofuturism: Black futures imagined through art, music, fiction, and technology. It shapes how Kwame thinks about design. Try: sun ra, octavia.",
    sunra: "Space is the place. · Sun Ra",
    octavia: "All that you touch / You Change. / All that you Change / Changes you. · Octavia E. Butler, Parable of the Sower"
  },

  /* A short text resume, printed by curl kwametaylor.github.io/resume in the terminal. One line each; the terminal is
     narrow, so keep lines under about 38 characters. No email, phone number, or address (README). */
  resume: [
    "KWAME V. TAYLOR, PMP",
    "Technical Program Manager",
    "Los Angeles, CA",
    "",
    "EXPERIENCE",
    "NLACRC, 2025 to now",
    "  Change Management Project Manager,",
    "  Business Transformation Lead",
    "GiveDirectly, 2021 to 2023",
    "  Technical Program Manager",
    "FIERCE! and the Audre Lorde Project,",
    "2012 to 2016",
    "  Program Manager",
    "Graphic Designer, 2011 to now",
    "  Various clients",
    "",
    "TRAINING",
    "PMP, 2024",
    "Data Science Certification, Codeup",
    "NYU Gallatin, Digital Media",
    "for Social Justice",
    "",
    "SKILLS",
    "Python, SQL, Apex, JavaScript",
    "Salesforce, Jira, Tableau",
    "Agile, Scrum, ADKAR, Kotter"
  ],

  champions: [
    { name: "Algorithmic Justice League", url: "https://www.ajl.org/" },
    { name: "Unsilenced", url: "https://unsilenced.org/" },
    { name: "Black Trans Media", url: "https://www.blacktransmedia.org/" },
    { name: "For the Gworls", url: "https://www.forthegworls.com/" }
  ]
};
