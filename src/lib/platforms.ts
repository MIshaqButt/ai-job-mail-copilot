export interface JobPlatform {
  id: string;
  name: string;
  category:
    | "Pakistan & Local Hiring"
    | "Middle East / Gulf"
    | "Worldwide Remote & Tech"
    | "Startups, Engineering & Mobile/AI"
    | "Global Vetted Talent Networks"
    | "Freelance & Direct Clients";
  description: string;
  url: string;
  icon: string;
  mode: "live-api" | "launch";
}

export const ALL_JOB_PLATFORMS: JobPlatform[] = [
  // 1–10: Pakistan & Local Hiring
  { id: "rozee", name: "Rozee.pk", category: "Pakistan & Local Hiring", description: "Largest general & tech job board in Pakistan", url: "https://www.rozee.pk", icon: "🇵🇰", mode: "launch" },
  { id: "mustakbil", name: "Mustakbil.com", category: "Pakistan & Local Hiring", description: "Major Pakistani IT, engineering & corporate portal", url: "https://www.mustakbil.com", icon: "💼", mode: "launch" },
  { id: "linkedin-pk", name: "LinkedIn Pakistan", category: "Pakistan & Local Hiring", description: "#1 for senior software roles & direct recruiter posts", url: "https://www.linkedin.com/jobs/search/?location=Pakistan", icon: "🔗", mode: "launch" },
  { id: "indeed-pk", name: "Indeed Pakistan", category: "Pakistan & Local Hiring", description: "Broad aggregator for local & remote roles", url: "https://pk.indeed.com", icon: "🔎", mode: "launch" },
  { id: "glassdoor", name: "Glassdoor", category: "Pakistan & Local Hiring", description: "Jobs + company reviews & salary ranges", url: "https://www.glassdoor.com/Job/index.htm", icon: "🏢", mode: "launch" },
  { id: "brightspyre", name: "BrightSpyre", category: "Pakistan & Local Hiring", description: "Jobs, NGOs, and tech listings in Pakistan", url: "https://www.brightspyre.com", icon: "🌟", mode: "launch" },
  { id: "jobz-pk", name: "Jobz.pk", category: "Pakistan & Local Hiring", description: "Daily government, private & IT listings", url: "https://www.jobz.pk", icon: "📰", mode: "launch" },
  { id: "ilmkidunya", name: "Ilmkidunya Jobs", category: "Pakistan & Local Hiring", description: "Popular local private & public sector board", url: "https://www.ilmkidunya.com/jobs/", icon: "🎓", mode: "launch" },
  { id: "paperpk", name: "PaperPk", category: "Pakistan & Local Hiring", description: "Newspaper job ads aggregator across Pakistan", url: "https://www.paperpk.com", icon: "🗞️", mode: "launch" },
  { id: "pkjobsbank", name: "PakistanJobsBank", category: "Pakistan & Local Hiring", description: "Federal, provincial & private job updates", url: "https://pakistanjobsbank.com", icon: "🏛️", mode: "launch" },

  // 11–16: Middle East / Gulf
  { id: "bayt", name: "Bayt.com", category: "Middle East / Gulf", description: "Leading MENA/UAE/Saudi job platform", url: "https://www.bayt.com/en/international/jobs/", icon: "🌙", mode: "launch" },
  { id: "gulftalent", name: "GulfTalent", category: "Middle East / Gulf", description: "Senior engineering & corporate roles in GCC", url: "https://www.gulftalent.com", icon: "🏙️", mode: "launch" },
  { id: "naukrigulf", name: "Naukrigulf", category: "Middle East / Gulf", description: "High-volume UAE, Saudi, Qatar & Oman listings", url: "https://www.naukrigulf.com", icon: "🌴", mode: "launch" },
  { id: "dubizzle", name: "Dubizzle Jobs (UAE)", category: "Middle East / Gulf", description: "Fast-moving Dubai/Abu Dhabi local roles", url: "https://dubai.dubizzle.com/jobs/", icon: "🇦🇪", mode: "launch" },
  { id: "laimoon", name: "Laimoon", category: "Middle East / Gulf", description: "Middle East jobs & career portal", url: "https://jobs.laimoon.com", icon: "🧭", mode: "launch" },
  { id: "tanqeeb", name: "Tanqeeb", category: "Middle East / Gulf", description: "Large Middle East & North Africa job aggregator", url: "https://www.tanqeeb.com", icon: "🔍", mode: "launch" },

  // 17–28: Worldwide Remote & Tech
  { id: "remotive", name: "Remotive", category: "Worldwide Remote & Tech", description: "Curated remote software & product roles", url: "https://remotive.com/remote-jobs/software-dev", icon: "🟢", mode: "live-api" },
  { id: "remoteok", name: "RemoteOK", category: "Worldwide Remote & Tech", description: "Global remote tech, AI & engineering board", url: "https://remoteok.com", icon: "🟠", mode: "live-api" },
  { id: "wwr", name: "We Work Remotely", category: "Worldwide Remote & Tech", description: "High-signal remote developer jobs (live RSS)", url: "https://weworkremotely.com/categories/remote-programming-jobs", icon: "🔴", mode: "live-api" },
  { id: "jobicy", name: "Jobicy", category: "Worldwide Remote & Tech", description: "Remote-only engineering & tech listings", url: "https://jobicy.com/jobs", icon: "🟣", mode: "live-api" },
  { id: "himalayas", name: "Himalayas", category: "Worldwide Remote & Tech", description: "Modern remote tech board with timezone filters", url: "https://himalayas.app/jobs", icon: "🔷", mode: "live-api" },
  { id: "arbeitnow", name: "Arbeitnow", category: "Worldwide Remote & Tech", description: "Europe, global & remote tech jobs", url: "https://www.arbeitnow.com", icon: "🔵", mode: "live-api" },
  { id: "flexjobs", name: "FlexJobs", category: "Worldwide Remote & Tech", description: "Vetted remote & flexible jobs", url: "https://www.flexjobs.com", icon: "⚡", mode: "launch" },
  { id: "justremote", name: "JustRemote", category: "Worldwide Remote & Tech", description: "Unlisted & global remote tech roles", url: "https://justremote.co/remote-developer-jobs", icon: "🌐", mode: "launch" },
  { id: "workingnomads", name: "Working Nomads", category: "Worldwide Remote & Tech", description: "Curated daily remote job digest", url: "https://www.workingnomads.com/jobs", icon: "✈️", mode: "launch" },
  { id: "remote-co", name: "Remote.co", category: "Worldwide Remote & Tech", description: "Remote-first company listings", url: "https://remote.co/remote-jobs/developer/", icon: "🏠", mode: "launch" },
  { id: "dynamitejobs", name: "Dynamite Jobs", category: "Worldwide Remote & Tech", description: "Remote startups & full-time roles", url: "https://dynamitejobs.com", icon: "💥", mode: "launch" },
  { id: "skipthedrive", name: "SkipTheDrive", category: "Worldwide Remote & Tech", description: "General remote & hybrid job board", url: "https://www.skipthedrive.com", icon: "🚗", mode: "launch" },

  // 29–39: Startups, Engineering & Mobile/AI
  { id: "wellfound", name: "Wellfound (AngelList)", category: "Startups, Engineering & Mobile/AI", description: "Direct startup/founder hiring", url: "https://wellfound.com/jobs", icon: "🚀", mode: "launch" },
  { id: "yc-waas", name: "YC Work at a Startup", category: "Startups, Engineering & Mobile/AI", description: "Y Combinator-backed startup jobs", url: "https://www.workatastartup.com", icon: "🟧", mode: "launch" },
  { id: "wttj", name: "Welcome to the Jungle (Otta)", category: "Startups, Engineering & Mobile/AI", description: "Curated tech & AI startups", url: "https://www.welcometothejungle.com", icon: "🌿", mode: "launch" },
  { id: "builtin", name: "BuiltIn", category: "Startups, Engineering & Mobile/AI", description: "Tech hubs & remote AI/software roles", url: "https://builtin.com/jobs", icon: "🏗️", mode: "launch" },
  { id: "echojobs", name: "EchoJobs", category: "Startups, Engineering & Mobile/AI", description: "Fresh roles pulled from company ATS boards", url: "https://echojobs.io", icon: "📡", mode: "launch" },
  { id: "levelsfyi", name: "Levels.fyi Jobs", category: "Startups, Engineering & Mobile/AI", description: "Engineering jobs with verified comp bands", url: "https://www.levels.fyi/jobs", icon: "📈", mode: "launch" },
  { id: "hn-hiring", name: "Hacker News Who is Hiring", category: "Startups, Engineering & Mobile/AI", description: "Monthly direct-from-founder thread (live API)", url: "https://news.ycombinator.com/jobs", icon: "🟨", mode: "live-api" },
  { id: "flutterjobs", name: "Flutter Jobs", category: "Startups, Engineering & Mobile/AI", description: "Dedicated Flutter/Dart jobs", url: "https://flutterjobs.info", icon: "💙", mode: "launch" },
  { id: "dice", name: "Dice", category: "Startups, Engineering & Mobile/AI", description: "US/global IT & software engineering roles", url: "https://www.dice.com/jobs", icon: "🎲", mode: "launch" },
  { id: "ziprecruiter", name: "ZipRecruiter", category: "Startups, Engineering & Mobile/AI", description: "Global/US broad job aggregator", url: "https://www.ziprecruiter.com", icon: "📬", mode: "launch" },
  { id: "monster", name: "Monster", category: "Startups, Engineering & Mobile/AI", description: "Established international job board", url: "https://www.monster.com/jobs", icon: "👾", mode: "launch" },

  // 40–46: Global Vetted Talent Networks
  { id: "toptal", name: "Toptal", category: "Global Vetted Talent Networks", description: "Top-tier vetted remote engineering network", url: "https://www.toptal.com/developers", icon: "🏆", mode: "launch" },
  { id: "turing", name: "Turing", category: "Global Vetted Talent Networks", description: "AI-matched global remote dev roles", url: "https://www.turing.com/jobs", icon: "🤖", mode: "launch" },
  { id: "arc", name: "Arc.dev", category: "Global Vetted Talent Networks", description: "Vetted remote full-time & contract engineers", url: "https://arc.dev/remote-jobs", icon: "🌉", mode: "launch" },
  { id: "lemon", name: "Lemon.io", category: "Global Vetted Talent Networks", description: "Startup matching for senior developers", url: "https://lemon.io/for-developers/", icon: "🍋", mode: "launch" },
  { id: "gunio", name: "Gun.io", category: "Global Vetted Talent Networks", description: "Senior freelance & contract dev network", url: "https://gun.io", icon: "🎯", mode: "launch" },
  { id: "ateam", name: "A.Team", category: "Global Vetted Talent Networks", description: "Small senior product-building teams", url: "https://www.a.team", icon: "👥", mode: "launch" },
  { id: "crossover", name: "Crossover", category: "Global Vetted Talent Networks", description: "Full-time global remote engineering roles", url: "https://www.crossover.com/jobs", icon: "🌍", mode: "launch" },

  // 47–50: Freelance & Direct Clients
  { id: "upwork", name: "Upwork", category: "Freelance & Direct Clients", description: "Largest global freelance & agency platform", url: "https://www.upwork.com/nx/search/jobs/", icon: "💚", mode: "launch" },
  { id: "fiverr", name: "Fiverr / Fiverr Pro", category: "Freelance & Direct Clients", description: "Productized dev, mobile & AI gigs", url: "https://www.fiverr.com", icon: "🎯", mode: "launch" },
  { id: "freelancer", name: "Freelancer.com", category: "Freelance & Direct Clients", description: "Broad global project bidding marketplace", url: "https://www.freelancer.com/jobs/", icon: "🛠️", mode: "launch" },
  { id: "peopleperhour", name: "PeoplePerHour", category: "Freelance & Direct Clients", description: "UK/EU-heavy freelance & remote contracts", url: "https://www.peopleperhour.com/freelance-jobs", icon: "⏱️", mode: "launch" },
];

export const PLATFORM_CATEGORIES = [
  "Pakistan & Local Hiring",
  "Middle East / Gulf",
  "Worldwide Remote & Tech",
  "Startups, Engineering & Mobile/AI",
  "Global Vetted Talent Networks",
  "Freelance & Direct Clients",
] as const;
