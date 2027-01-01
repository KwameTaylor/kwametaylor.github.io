/* What the terminal says: its answers to questions about Kwame, its tips, and the words behind its commands.
   The home page, the Not found page, and the No signal page load this file; the others have no terminal.
   It runs after content.js and adds these lists to the same SITE, so everything reads S.facts as it reads S.projects.
   README.md explains how to add an answer. */

/** The shapes below are notes for code editors, the same as in content.js. They change nothing on the site.

   @typedef {Object} Fact
   @property {string} id       A short name no other fact uses.
   @property {string[]} keys   Words and phrases that lead a question to this answer.
   @property {string} [a]      The answer.
   @property {string} [topic]  How the terminal names this when it suggests topics.
   @property {string} [use]    In place of an answer, where in this file to read one, such as "afrofuturism.intro".

   @typedef {Object} Reply
   @property {string[]} type   What a visitor may type, in lowercase. Any one of them gets the reply.
   @property {string} say      What the terminal prints, as HTML.

   @typedef {Object} Answers
   @property {Fact[]} facts
   @property {string[]} tips
   @property {string[]} asks
   @property {string[][]} [gitlog]
   @property {string[]} [resume]
   @property {string[]} secrets
   @property {string[]} cards
   @property {Reply[]} replies
   @property {Object<string, string>} homestar
   @property {Object<string, string>} afrofuturism
*/

/** @type {Answers} */
var ANSWERS = {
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
    { id: "roadmap", keys: ["ambiguity", "ambiguous", "roadmap", "roadmaps", "align", "alignment", "vague", "executive goals", "actionable", "cross-functional", "cross functional", "priorities into", "manage stakeholders", "managing stakeholders", "stakeholder management", "delays", "status updates", "communicate executives", "report executives"],
      a: "At NLACRC Kwame co-established the executive advisory model that turns the Executive Director's agency-wide priorities into roadmaps department leaders own, with each initiative tracked through a five-phase lifecycle, Gantt charts, and weekly RAID log briefings. At GiveDirectly Kwame kept field, research, finance, engineering, and audit teams aligned across time zones." },
    { id: "prioritize", keys: ["conflicting priorities", "competing priorities", "prioritize", "prioritization", "priority", "urgent", "competing", "triage", "intake"],
      a: "Kwame scores competing projects with a priority matrix, and new requests start with an intake form that records urgency and needs. Within a project, Kwame uses MoSCoW to separate must-have features and deliverables from nice-to-haves, and taught the method to NLACRC's directors and executives." },
    { id: "compliance", keys: ["regulated", "regulation", "regulatory", "high-compliance", "compliance environment", "medi-cal", "medicaid", "government", "public sector", "state contract", "compliance"],
      a: "Kwame works in a state-contracted regional center governed by California's Lanterman Act, HIPAA, and Medi-Cal waiver rules, and led the initiative to bring the agency into compliance on signed service agreements. At GiveDirectly Kwame brought a $12M USAID program back into compliance and worked under GDPR and Kenya's Data Protection Act." },
    { id: "privacy", keys: ["pii", "phi", "hipaa", "gdpr", "privacy", "sensitive data", "confidential", "data protection", "data security", "security practices", "information security", "permissions", "personally identifiable", "personal information", "personal data", "identifiable", "identifiable information", "data safe", "data secure", "confidential data", "kept confidential", "delete data", "delete my data"],
      a: "Kwame protects PII and PHI under HIPAA at NLACRC. At GiveDirectly Kwame worked under GDPR and Kenya's Data Protection Act, set Salesforce permissions so people only had access to the data they needed, and anonymized the recipient data behind a donor visualization." },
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
    { id: "sops", keys: ["sops", "documentation", "write documentation", "adopt process", "adopt new", "sop", "process", "standard", "training", "rollout", "train staff", "teach staff", "staff training", "staff adoption", "process map", "redesigning processes", "process redesign"],
      a: "Kwame leads process redesigns end to end: staff interviews, participatory design workgroups, process mapping, pilots, the agency's first SOPs, and a train-the-trainer rollout to 1K+ staff across 3 offices." },
    { id: "metrics", topic: "the strategic plan", keys: ["metrics", "kpi", "kpis", "strategic plan", "strategic planning", "strategy", "governance", "measure", "roi", "prove", "baseline", "track metrics", "metrics track"],
      a: "Kwame co-leads NLACRC's 2027 to 2031 Strategic Plan, which Kwame co-developed with the Executive Director and external consultants. Kwame coaches objective owners on choosing priorities, metrics, timelines, and workgroups, and built the agency's first metrics framework and KPIs, starting from data it already collects to suit an early stage of data maturity." },
    { id: "perf-eval", keys: ["performance", "evaluation", "review", "moscow", "benchmark"],
      a: "Kwame led the agency's directors and executive team through a redesign of its performance evaluation system: benchmarked 10 peer organizations, taught MoSCoW prioritization, and delivered to HR the requirements for a model built on self-assessment, employee-crafted goals, and Individual Growth Plans, now rolled out agency-wide." },
    { id: "ocr", keys: ["product experience", "product owner", "product-owned", "product ownership", "product manager", "prd", "ocr", "computer vision", "unsigned", "document workflow"],
      a: "Kwame proposed an automated OCR and computer-vision check to flag unsigned forms before they reach records staff, owned its design, wrote the product requirements document (PRD), and planned a phased build with IT." },
    { id: "policy", topic: "a policy rollout", keys: ["policy", "policies", "policy rollout", "signature policy", "rolled out policy", "roll out policy", "train the trainer", "train-the-trainer"],
      a: "Kwame led NLACRC's two-phase move to having service agreements signed before services begin: more than a dozen workgroup sessions, a pilot, an 18-week rollout plan, a 21-page SOP, and directors and managers trained to teach their own teams. People in the pilot reported fewer forms sent back for corrections. The case study: open signature-policy-rollout." },
    { id: "lanterman", keys: ["lanterman", "lanterman act", "developmental disabilities law"],
      a: "California's Lanterman Act entitles people with developmental disabilities to services through regional centers like NLACRC. It requires service agreements to be signed before services begin, and Kwame led the two-phase initiative to bring the agency into compliance with that requirement." },
    { id: "campaign", keys: ["translations", "languages launched", "campaign", "communications", "multilingual", "threshold languages", "translation", "translated", "materials translated", "community", "outreach"],
      a: "Kwame led a multichannel awareness campaign in all 5 of the agency's threshold languages: email, text, social media, mailed flyers, and a landing page with an infographic." },
    { id: "intranet", keys: ["sharepoint audit", "intranet", "ux audit", "staff adoption", "heuristic", "nielsen", "personas"],
      a: "Kwame proposed and leads a UX audit of the SharePoint site where NLACRC's Quality Improvement department publishes its SOP library, to raise staff adoption. Kwame designed the heuristic evaluation framework, adapted from Nielsen's heuristics, built research-based personas, recruited staff volunteers as evaluators, and recorded a SharePoint analytics baseline." },
    { id: "ai-prompts", topic: "AI prompt libraries", keys: ["ai", "prompt", "prompts", "claude", "llm", "llms", "chatgpt", "gpt", "prompt library", "artificial intelligence"],
      a: "Kwame built a reusable AI prompt library for change management deliverables, drawing on hundreds of initiative files and house style rules: 12 tested prompts, and a blind test on a live initiative that surfaced 3 input gaps and led to 6 prompt fixes. It cut the time to produce a project's materials by about 85%. The case study: open ai-prompt-library." },

    { id: "ai-coding", keys: ["claude code", "ai coding", "coding agent", "coding agents", "ai agent", "ai agents", "agentic", "code with ai", "ai write code", "ai assisted coding", "ai-assisted", "vibe coding"],
      a: "Kwame directs AI coding agents: they write the code for this site, under standards and checks anyone can read on GitHub, and for Duel Magician, a deckbuilding companion in Python, with Claude Code. At NLACRC Kwame built a Claude prompt library that cut the time to produce a project's materials by about 85%." },

    /* GiveDirectly */
    { id: "givedirectly", topic: "GiveDirectly", keys: ["givedirectly", "give directly", "previous", "~before", "cash transfer", "cash transfers", "last job", "previous job", "last role", "previous role", "old job"],
      a: "From 2021 to 2023 Kwame was a Technical Program Manager at GiveDirectly, building the data models and payment systems behind a $60M+ cash transfer portfolio across 8 countries." },
    { id: "payments", topic: "fraud controls", keys: ["fintech", "mobile money", "mobile-money", "fraud", "~payment", "qc", "zero error", "audit", "fraud controls", "fraud control", "failed payments"],
      a: "At GiveDirectly Kwame ran $300K to $500K mobile-money payment cycles with multi-stage automated QC audits and two-person review, held to a zero-error standard. Kwame also worked with internal audit to add layered controls so no one person could commit fraud alone. The case study: open payment-automation-rollout." },
    { id: "autopay", keys: ["apis", "api", "salesforce integration", "payment pipeline", "pipeline", "apex", "salesforce api", "aws", "production", "auto-pay", "autopay", "automate payments", "engineers"],
      a: "Kwame wrote Python and Apex automations across GiveDirectly's programs, some connected through the Salesforce API. When GiveDirectly automated its payment pipeline, Kwame worked with the growing engineering team to bring programs onto the new system, sending automations for them to integrate into AWS, and built its QC and QA processes." },
    { id: "salesforce", keys: ["no internet", "poor internet", "internet connection", "salesforce", "architecture", "~systems", "field officers", "offline", "taroworks", "infrastructure", "survey", "surveys", "low-connectivity", "connectivity"],
      a: "Kwame built program architecture on Salesforce, Python, Apex, TaroWorks, Databricks, and Process Builder so hundreds of field officers could register recipients and track payments offline in low-connectivity regions." },
    { id: "households", topic: "the 1 million households milestone", keys: ["technical project", "technical problem", "hardest problem", "hardest technical", "million", "households", "deduplication", "dedupe", "deduplicate", "duplicates", "milestone", "data clean", "visualization", "deduplicate records", "entity resolution", "fuzzy matching", "record linkage", "deduping", "matching at scale"],
      a: "Kwame wrote the rule-based deduplication that isolated unique households across a 15-year, 8M+ record dataset, delivering GiveDirectly's 1 million households milestone, and built the anonymized data model behind a donor visualization. The case study: open one-million-households." },
    { id: "legacy-data", keys: ["data migration", "data migrations", "migration", "data engineering", "legacy", "pandas", "schema", "dataset", "datasets", "reconcile", "messy data", "massive"],
      a: "Kwame re-engineered an 8M+ record legacy dataset in Python and pandas: reconciling name variants, ages, birthdates, multi-format locations, and currencies into one clean model." },
    { id: "morocco", keys: ["morocco", "usaid", "liberia", "international", "internationally", "which countries", "how many countries", "countries worked", "other countries"],
      a: "Kwame's GiveDirectly portfolio spanned 8 countries. It included a $12M USAID drought relief program in Morocco and a county-wide pilot in Maryland County, Liberia, built to lay groundwork for national rollout. The case study: open usaid-morocco-compliance-recovery." },
    { id: "buildher", keys: ["buildher", "nairobi", "kenya", "cash plus", "women", "workforce", "skills training", "skills-training", "job training", "construction"],
      a: "In Nairobi Kwame ran a cash-plus program pairing cash transfers with BuildHer's construction training for women entering the trade, from program design through payments." },
    { id: "inclusive", keys: ["without id", "people without id", "inclusive", "accessibility", "disabled", "disability", "marginalized", "equity", "without ids", "no id", "government id", "without phones", "unbanked", "protect", "kyc", "identity verification", "inclusion"],
      a: "Kwame designed identity safeguards into GiveDirectly's mobile money integrations that worked for recipients without government IDs, and built ways for disabled and remote recipients to receive their transfers: home visits by field officers, a proxy pickup system designed to contain fraud risk, and budgeted phones for people without mobile money access." },
    { id: "election", topic: "Kenya's 2022 election", keys: ["election", "kenya election", "2022", "crisis", "political", "risk", "contingency", "unrest", "safety", "biggest risk", "risk kenya"],
      a: "During Kenya's 2022 election Kwame designed contingency plans that accelerated timelines to keep cash flowing while reducing physical safety risk." },

    { id: "safeguarding", keys: ["safeguarding", "recipient safeguarding", "safeguard", "disputes", "scams", "scam", "fraud investigation", "investigation", "fraud prevention"],
      a: "At GiveDirectly Kwame reviewed and investigated open safeguarding cases with internal audit's recipient safeguarding team, including community disputes and scams over who received transfers, and built safeguards against repeats into later program designs. During an internal fraud investigation Kwame monitored field activity and added layered controls so no one person could commit fraud alone; the investigation identified everyone involved." },
    { id: "research", keys: ["research", "researchers", "research team", "impact evaluation", "impact evaluations", "survey design", "enrollment survey"],
      a: "At GiveDirectly Kwame was the bridge between the research and field teams on survey design for impact evaluations: meeting research standards for funder, partner, and internal questions while arguing for short enrollment surveys that respected recipients' time and dignity." },
    { id: "executives", keys: ["executives", "c-suite", "c suite", "senior leadership", "worked directors", "coo", "present leadership"],
      a: "At NLACRC Kwame works with the Executive Director and the Directors and Executive Leadership Team: co-leading the 2027 to 2031 Strategic Plan, running monthly strategy workshops on root-cause analysis and data-driven decisions, and leading them through a redesign of the performance evaluation system. At GiveDirectly Kwame aligned directly with the COO to validate payment lists." },
    { id: "releases", topic: "safe releases", keys: ["release", "releases", "deploy", "deploys", "deployment", "deployments", "sandbox", "rollback", "roll back", "test work", "testing", "uat", "launch safely", "production release"],
      a: "At GiveDirectly Kwame moved Salesforce changes from a sandbox to production with Apex tests, and released each new survey version with the last one kept live to fall back on. In a remote region, one failed survey could cost a return trip of several days. The case study: open offline-field-surveys." },
    { id: "escalation", keys: ["outage", "production incident", "escalation", "escalations", "on call", "on-call", "3 am", "middle of the night", "under pressure", "pressure", "emergency", "urgent bug", "production bug"],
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
      a: "Each project is priced by its scope: mostly how many files or documents there are, how much work they need, and whether you want a walkthrough. You get the price in writing, with the payment schedule, before any work starts. Type open contact for a quote." },
    /* The questions a client asks before writing. These say what the Questions and How a project works sections of services.html say:
       change one and change the other. */
    { id: "howitworks", topic: "how a project works", keys: ["start a project", "start project client", "how does a project work", "how do projects work", "how project works", "how does working with you work", "how do you work with clients", "steps of a project", "steps in a project", "happens after i send", "happens after i message", "happens after i fill out", "happens after contact form", "written scope", "do i get a scope"],
      a: "A freelance project runs in eight steps. You send a message, Kwame replies by email, and you get a short written scope with a timeline and a price. Nothing starts until you approve it. Then you share your files, Kwame builds and shows progress along the way, you check the result against the scope, and you receive the finished files. Type open services to see the steps." },
    { id: "timeline", keys: ["how long does a project take", "how long project", "typical project take", "turnaround", "turnaround time", "how fast turn around", "how fast project", "how quickly project"],
      a: "It depends on the size of the job. One spreadsheet is quicker than a full set of SOPs. The written scope gives a timeline before you commit to anything. Type open contact to ask about yours." },
    { id: "toosmall", keys: ["project too small", "too small", "small project", "small projects", "small job", "small jobs", "only one spreadsheet", "just one file"],
      a: "No project is too small to ask about. One spreadsheet is a project. Type open contact to ask about yours." },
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
    { id: "methods", keys: ["retrospective", "retrospectives", "methods", "methodology", "agile", "scrum", "scrum master", "kanban", "waterfall", "change management", "adkar", "kotter", "frameworks", "manage risk", "risk management", "raid", "run projects", "run a project", "manage projects", "manage a project"],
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
    { id: "projects", topic: "data projects", keys: ["see work", "where see work", "~projects", "data projects", "data science projects", "portfolio", "spotiscry", "spotify", "bachelorette", "zillow", "classifier", "side project", "side projects", "show work", "examples", "samples", "work samples", "case study", "case studies", "projects done", "projects built", "projects made"],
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
    { id: "site", keys: ["this site", "this website", "website", "this page", "made this", "built this", "who coded this", "did kwame write the code", "code for this site", "code for this website", "view source", "how was this made", "how is this site run", "did ai build this", "did ai make this", "ai website", "what is this", "whats this", "terminal", "bot", "robot", "are you kwame"],
      a: "This is Kwame V. Taylor's portfolio, set up like a desktop: open windows, drag them around, or type questions here. Kwame designed it and directs the AI agent that writes the code. More on that: open this-website." },
    { id: "resume", keys: ["resume", "résumé", "cv", "curriculum vitae"],
      a: "Kwame shares a résumé on request. Type open contact to ask for one." },
    { id: "links", topic: "LinkedIn", keys: ["linkedin", "github", "social media", "socials", "profile", "links", "repos", "repositories"],
      a: "LinkedIn: linkedin.com/in/kwame-v-taylor. GitHub: github.com/KwameTaylor." },
    /* Where Kwame has worked, as the About page lists it */
    { id: "history", topic: "work history", keys: ["work history", "where have you worked", "where has kwame worked", "where has he worked", "where did you work", "where did kwame work", "who have you worked for", "which nonprofits", "what nonprofits", "nonprofits worked", "organizations worked", "employers", "past jobs", "previous jobs", "career", "professional experience", "work experience", "job history", "places worked"],
      a: "Kwame has worked at NLACRC (2025 to now, Change Management Project Manager and Business Transformation Lead), GiveDirectly (2021 to 2023, Technical Program Manager), and FIERCE! and the Audre Lorde Project (2012 to 2016, Program Manager), and has been a graphic designer for various clients since 2011. Ask about any of them." },
    { id: "fonts", keys: ["font", "fonts", "newsreader"],
      a: "This site is set in Newsreader, with a monospace face here in the terminal. Kwame designed it and directs the AI agent that writes the code. More on that: open this-website." },
    { id: "praise", keys: ["nice site", "cool site", "great site", "love site", "love this", "i love it", "awesome", "work cool", "nice work", "great work", "good job", "impressive", "beautiful"],
      a: "Thank you. Kwame designed this site. To tell them yourself, type open contact." },
    { id: "thanks", keys: ["thanks", "thank you", "thx", "cheers", "appreciate", "ty", "tysm", "thank u"],
      a: "You're welcome. To talk to Kwame, type open contact." },
    { id: "contact", keys: ["contact", "email", "reach", "message", "book", "intro chat", "coffee chat", "contact form", "consultation", "interview", "call", "meeting", "schedule call", "schedule meeting", "schedule time", "schedule chat", "hello", "hi", "hey", "get in touch", "in touch", "touch", "can we talk", "lets talk", "talk to you", "talk to kwame", "chat", "phone number", "your number", "text you", "start project", "next steps", "need from me", "how do i hire", "how to hire", "how do we start", "how do i start", "how do we get started", "how do i get started", "good morning", "good afternoon", "good evening", "talk to someone", "speak to someone", "talk to a person", "consult", "free consult", "grab coffee", "up for coffee", "connect with", "lets connect", "connect about"],
      a: "The best way to reach them is the contact form. Type open contact." },
    { id: "location", keys: ["location", "based", "~los angeles", "live", "located", "city", "where from", "~where are you", "where are you from"],
      a: "They're based in Los Angeles, California." }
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


  /* One of these is shown in the terminal's welcome line, a different one each visit.
     Lines are picked at random, so repeat a line to make it show up more often.
     "Try: fig" is repeated on purpose: Fig. 1 opens the rickroll, and home.js weights it to come up 4 times in 10, and nobody sees it coming. */
  /* What "git log" prints in the terminal: a few real commits from this site's history, newest first.
     Each is [short hash, subject], with the subject exactly as it was committed. Pick ones of 60 characters or fewer so they fit a phone, and swap in newer ones now and then. */
  gitlog: [
    ["686784d", "Add phone version feature: pop-up notification"],
    ["ea2a840", "remove consummate v hint"],
    ["648a3f1", "Terminal Q&A: fixes from a blind test"],
    ["445e1e2", "Add four more Try: fig hints"],
    ["4a1db62", "IDEAS.md: add a short audit of the current site"]
  ],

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

  /* What "cat .secrets" prints. A few commands, never all of them. */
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

  /* Commands with one fixed reply. type: what the visitor may type, in lowercase, any one of them. say: what the terminal
     prints, as HTML. Add a new one to the README's command list in the same commit. */
  replies: [
    { type: ["its time to duel"], say: "Kwame draws Duel Magician, a deckbuilding companion for Yu-Gi-Oh! Duel Links. It's still in their hand: in progress. Type draw to play a card." },
    { type: ["env", "printenv"], say: "CITY=Los Angeles\nCERT=PMP\nFAVORITE_GENRE=Afrofuturism\nFAVORITE_LANGUAGE=Python" },
    { type: ["ssh kwame@la"], say: "Connection established. Type help." },
    { type: ["npm install kwame", "npm i kwame"], say: "[####################] 100%\nadded 1 program manager, 0 vulnerabilities." },
    { type: ["pip install kwame"], say: "Collecting kwame\n[####################] 100%\nSuccessfully installed 1 program manager, 0 vulnerabilities." },
    { type: ["make"], say: "make: *** No rule to make target 'coffee'. Stop." },
    { type: ["git blame"], say: "Everything here: Kwame. The typos too." },
    { type: ["process groups", "pmbok"], say: "Initiating, Planning, Executing, Monitoring and Controlling, Closing. Kwame earned the PMP in 2024." },
    { type: ["critical path"], say: "Critical path: Home, Services, Contact. Float: zero.\nType open contact to finish on time." },
    { type: ["sl"], say: "You meant ls. Here's a train anyway.\n ___ ___ ___ _oo_\n|___|___|___|____\\\n o-o o-o o-o o--o" },
    { type: ["plugh"], say: "A hollow voice says \"Fool.\"" },
    { type: ["git status"], say: "On branch main\nnothing to commit, working tree clean" },
    { type: ["please"], say: "Please what?" },
    { type: ["top", "htop"], say: "PID  COMMAND                    CPU\n  1  coffee.exe                 98%\n  2  afrofuturism-reading-list  40%\n  3  roadmap                    12%" },
    { type: ["42", "the answer"], say: "What was the question?" },
    { type: ["standup"], say: "Yesterday: built this site. Today: talking to you. Blockers: needs coffee." },
    { type: ["raci"], say: "RACI for \"Making this website\"\nResponsible  Kwame\nAccountable  Kwame\nConsulted    Kwame's friends\nInformed     you" },
    { type: ["easter", "easter egg"], say: "You're already in an Easter egg." },
    { type: ["konami", "konami code"], say: "The Konami code works anywhere on this page, no terminal needed. You know the one." },
    { type: ["earthseed"], say: "\"All that you touch you change. All that you change changes you.\" Octavia E. Butler, Parable of the Sower." },
    { type: ["coffee", "make coffee", "brew coffee", "brew"], say: "Error 418: I'm a teapot." }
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
  }
};
if (window.SITE) Object.keys(ANSWERS).forEach(function (k) { window.SITE[k] = ANSWERS[k]; });
