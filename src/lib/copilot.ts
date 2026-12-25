export interface CandidateProject {
  title: string;
  url: string;
  summary: string;
  skills: string[];
}

export interface CandidateProfile {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  portfolio: string;
  github: string;
  linkedin: string;
  skills: string[];
  projects: CandidateProject[];
}

export interface JobPosting {
  id: string;
  source:
    | "remotive"
    | "arbeitnow"
    | "remoteok"
    | "jobicy"
    | "himalayas"
    | "weworkremotely"
    | "hackernews"
    | "pasted"
    | "demo";
  title: string;
  company: string;
  location: string;
  url: string;
  publishedAt: string;
  daysAgo: number;
  email: string | null;
  description: string;
}

export interface MatchResult {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  topProjects: CandidateProject[];
}

export interface EmailDraft {
  id: string;
  jobId: string;
  to: string;
  subject: string;
  body: string;
  mailtoUrl: string;
  company: string;
  title: string;
  score: number;
  status: "queued" | "sent" | "replied" | "interview" | "skipped";
  createdAt: string;
  sentAt?: string;
}

export const CANDIDATE_PROFILE = {
  name: "Muhammad Ishaq Butt",
  headline: "Senior Mobile & Full-Stack Engineer (Flutter · Next.js · NestJS · Python · AI)",
  email: "ishaq.info1@gmail.com",
  phone: "+92 340 6206965",
  location: "Lahore, Pakistan (Remote Worldwide)",
  portfolio: "https://mishaqbutt-portfolio.vercel.app",
  github: "https://github.com/MIshaqButt",
  linkedin: "https://www.linkedin.com/in/mishaqbutt/",
  skills: [
    "flutter",
    "dart",
    "bloc",
    "clean architecture",
    "kotlin",
    "swift",
    "ios",
    "android",
    "firebase",
    "rest",
    "graphql",
    "next.js",
    "react",
    "typescript",
    "tailwind",
    "node.js",
    "nestjs",
    "postgresql",
    "redis",
    "docker",
    "python",
    "fastapi",
    "ai",
    "llm",
    "rag",
    "nlp",
    "ci/cd",
    "webhooks",
    "fintech",
    "security",
  ],
  projects: [
    {
      title: "flutter-clean-bloc-starter",
      url: "https://github.com/MIshaqButt/flutter-clean-bloc-starter",
      summary: "Production Clean Architecture + BLoC + GoRouter + Dio token-refresh + RTL + biometrics.",
      skills: ["flutter", "dart", "bloc", "clean architecture", "android", "ios", "ci/cd"],
    },
    {
      title: "app-store-pulse",
      url: "https://app-store-pulse.vercel.app",
      summary: "Live Next.js 15 Google Play & App Store telemetry dashboard.",
      skills: ["next.js", "react", "typescript", "tailwind", "android", "ios"],
    },
    {
      title: "nestjs-webhook-engine",
      url: "https://github.com/MIshaqButt/nestjs-webhook-engine",
      summary: "Self-hosted NestJS 11 webhook engine with HMAC-SHA256 signing, backoff & DLQ replay.",
      skills: ["nestjs", "typescript", "node.js", "webhooks", "fintech", "docker", "security"],
    },
    {
      title: "nestjs-modular-monolith-starter",
      url: "https://github.com/MIshaqButt/nestjs-modular-monolith-starter",
      summary: "Enterprise NestJS boilerplate with JWT refresh rotation, RBAC, Prisma, Redis & Docker.",
      skills: ["nestjs", "typescript", "postgresql", "redis", "docker", "rest", "node.js"],
    },
    {
      title: "fastapi-hybrid-rag-starter",
      url: "https://github.com/MIshaqButt/fastapi-hybrid-rag-starter",
      summary: "FastAPI Hybrid RAG API with BM25 + Vector Cosine + RRF and SSE streaming.",
      skills: ["python", "fastapi", "ai", "llm", "rag", "nlp", "docker"],
    },
    {
      title: "flutter-biometric-2fa-vault",
      url: "https://github.com/MIshaqButt/flutter-biometric-2fa-vault",
      summary: "Offline RFC 6238 TOTP 2FA vault with Kotlin FLAG_SECURE & Swift screenshot shield.",
      skills: ["flutter", "dart", "kotlin", "swift", "security", "android", "ios", "fintech"],
    },
    {
      title: "ai-sql-bi-dashboard",
      url: "https://ai-sql-bi-dashboard.vercel.app",
      summary: "Natural-language SQL & CSV BI analytics dashboard built with Next.js 15.",
      skills: ["next.js", "react", "typescript", "ai", "python", "postgresql"],
    },
    {
      title: "flutter-ship-cli",
      url: "https://github.com/MIshaqButt/flutter-ship-cli",
      summary: "Zero-dependency Node.js CLI for Flutter store readiness audits & changelogs.",
      skills: ["flutter", "node.js", "ci/cd", "android", "ios"],
    },
  ] satisfies CandidateProject[],
};

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export function extractEmails(text: string): string[] {
  const matches = text.match(EMAIL_REGEX) ?? [];
  const unique = new Set<string>();
  for (const m of matches) {
    const clean = m.toLowerCase();
    if (!clean.endsWith(".png") && !clean.endsWith(".jpg") && !clean.endsWith(".svg")) {
      unique.add(clean);
    }
  }
  return Array.from(unique);
}

export function estimateDaysAgo(text: string, fallbackDays = 0): number {
  const lower = text.toLowerCase();
  if (/\b(today|just now|hours? ago|\d+h ago|minutes? ago)\b/.test(lower)) {
    return 0;
  }
  if (/\byesterday\b/.test(lower)) {
    return 1;
  }
  const daysMatch = /\b(\d+)\s*(?:d|days?)\s*ago\b/.exec(lower);
  if (daysMatch) {
    return Number(daysMatch[1]);
  }
  const weeksMatch = /\b(\d+)\s*(?:w|wks?|weeks?)\s*ago\b/.exec(lower);
  if (weeksMatch) {
    return Number(weeksMatch[1]) * 7;
  }
  const monthsMatch = /\b(\d+)\s*(?:mo|months?)\s*ago\b/.exec(lower);
  if (monthsMatch) {
    return Number(monthsMatch[1]) * 30;
  }
  return fallbackDays;
}

export function isWithinDays(daysAgo: number, maxDays = 7): boolean {
  return daysAgo >= 0 && daysAgo <= maxDays;
}

export function parseHiringPost(rawText: string, index = 1): JobPosting {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const emails = extractEmails(rawText);
  const daysAgo = estimateDaysAgo(rawText, 0);
  const firstLine = lines[0] ?? `Hiring Post #${index}`;

  const companyMatch = /(?:at|@|for|company:)\s*([A-Z][A-Za-z0-9&.\- ]{1,32})/.exec(rawText);
  const company = companyMatch ? companyMatch[1].trim() : "Direct Hiring Team";

  const publishedDate = new Date(Date.now() - daysAgo * 86_400_000).toISOString();

  return {
    id: `pasted-${Date.now()}-${index}`,
    source: "pasted",
    title: firstLine.slice(0, 72),
    company,
    location: /remote/i.test(rawText) ? "Remote" : "Unspecified",
    url: "",
    publishedAt: publishedDate,
    daysAgo,
    email: emails[0] ?? null,
    description: rawText.trim(),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesWholeSkill(haystack: string, skill: string): boolean {
  const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(skill)}([^a-z0-9]|$)`, "i");
  return pattern.test(haystack);
}

export function scoreJobMatch(
  job: Pick<JobPosting, "title" | "description">,
  profile: CandidateProfile = CANDIDATE_PROFILE,
): MatchResult {
  const titleText = job.title.toLowerCase();
  const haystack = `${job.title} ${job.description}`.toLowerCase();
  const matchedSkills = profile.skills.filter((skill) =>
    matchesWholeSkill(haystack, skill),
  );

  const commonExtras = [
    "kubernetes",
    "aws",
    "gcp",
    "azure",
    "go",
    "rust",
    "java",
    "django",
    "vue",
    "angular",
  ];
  const missingSkills = commonExtras.filter(
    (skill) => matchesWholeSkill(haystack, skill) && !matchedSkills.includes(skill),
  );

  const titleBonus = profile.skills.some((s) => matchesWholeSkill(titleText, s)) ? 12 : 0;
  const rawScore = 36 + matchedSkills.length * 9 + titleBonus - missingSkills.length * 4;
  const score = Math.max(20, Math.min(99, rawScore));

  const rankedProjects = [...profile.projects]
    .map((proj) => ({
      proj,
      hits: proj.skills.filter((s) => matchedSkills.includes(s)).length,
    }))
    .sort((a, b) => b.hits - a.hits)
    .slice(0, 3)
    .map((entry) => entry.proj);

  return {
    score,
    matchedSkills,
    missingSkills,
    topProjects: rankedProjects,
  };
}

export function buildGmailComposeUrl(draft: Pick<EmailDraft, "to" | "subject" | "body">): string {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: draft.to,
    su: draft.subject,
    body: draft.body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

export function buildOutlookComposeUrl(draft: Pick<EmailDraft, "to" | "subject" | "body">): string {
  const params = new URLSearchParams({
    to: draft.to,
    subject: draft.subject,
    body: draft.body,
  });
  return `https://outlook.live.com/mail/0/deeplink/compose?${params.toString()}`;
}

export function draftApplicationEmail(
  job: JobPosting,
  match: MatchResult,
  profile: CandidateProfile = CANDIDATE_PROFILE,
): EmailDraft {
  const to = job.email ?? "";
  const skillList =
    match.matchedSkills.length > 0
      ? match.matchedSkills.slice(0, 5).map((s) => s.toUpperCase()).join(", ")
      : profile.skills.slice(0, 5).join(", ") || "software engineering";

  const projectLines =
    match.topProjects.length > 0
      ? match.topProjects.map((p) => `- ${p.title}: ${p.summary} (${p.url})`).join("\n")
      : "- Available upon request / in my portfolio below.";

  const links = [
    profile.portfolio ? `Portfolio: ${profile.portfolio}` : "",
    profile.github ? `GitHub: ${profile.github}` : "",
    profile.linkedin ? `LinkedIn: ${profile.linkedin}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const subject = `Application: ${job.title} — ${profile.name}`;
  const body = `Hi ${job.company} Hiring Team,

I saw your recent posting for ${job.title} and wanted to apply directly. I'm ${profile.name} (${profile.headline}), specializing in ${skillList}.

A few relevant projects from my work:
${projectLines}

${links}

I'd love to share my CV and discuss how I can contribute to your team.

Best regards,
${profile.name}
${[profile.email, profile.phone].filter(Boolean).join(" | ")}
${profile.location}`;

  const mailtoUrl = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return {
    id: `draft-${job.id}`,
    jobId: job.id,
    to,
    subject,
    body,
    mailtoUrl,
    company: job.company,
    title: job.title,
    score: match.score,
    status: "queued",
    createdAt: new Date().toISOString(),
  };
}

export function normalizeCompanyName(company: string): string {
  return company
    .toLowerCase()
    .replace(/\b(inc|llc|ltd|limited|corp|corporation|pvt|co|technologies|technology|labs|studio|group)\b\.?/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function hasAlreadyApplied(drafts: EmailDraft[], email: string | null): boolean {
  if (!email) return false;
  const target = email.trim().toLowerCase();
  return drafts.some(
    (d) =>
      d.to.trim().toLowerCase() === target &&
      (d.status === "sent" || d.status === "replied" || d.status === "interview"),
  );
}

/**
 * Prevents applying to (or double-drafting) the same company twice,
 * matching by normalized company name OR recruiter email.
 */
export function hasAlreadyAppliedToCompany(
  drafts: EmailDraft[],
  company: string,
  email: string | null = null,
): boolean {
  const normTarget = normalizeCompanyName(company);
  const emailTarget = email?.trim().toLowerCase() ?? "";

  return drafts.some((d) => {
    if (d.status === "skipped") return false;
    const sameEmail = emailTarget.length > 0 && d.to.trim().toLowerCase() === emailTarget;
    const normDraft = normalizeCompanyName(d.company);
    const sameCompany =
      normTarget.length > 1 &&
      normDraft.length > 1 &&
      normTarget !== "direct hiring team" &&
      normDraft === normTarget;
    return sameEmail || sameCompany;
  });
}

export function buildEmlFile(draft: EmailDraft): string {
  return [
    `From: ${CANDIDATE_PROFILE.name} <${CANDIDATE_PROFILE.email}>`,
    `To: ${draft.to}`,
    `Subject: ${draft.subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: text/plain; charset=UTF-8`,
    ``,
    draft.body,
  ].join("\r\n");
}

export const DEMO_JOBS: JobPosting[] = [
  {
    id: "demo-1",
    source: "demo",
    title: "Senior Flutter & Mobile Engineer",
    company: "NovaPay Labs",
    location: "Remote (Worldwide)",
    url: "https://example.com/jobs/novapay-flutter",
    publishedAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
    daysAgo: 2,
    email: "careers@novapay.example",
    description:
      "Hiring a Senior Flutter Engineer with Dart, BLoC, Clean Architecture, Kotlin/Swift MethodChannels, biometric security, and CI/CD experience for our fintech mobile app.",
  },
  {
    id: "demo-2",
    source: "demo",
    title: "Full-Stack TypeScript Engineer (Next.js + NestJS)",
    company: "PulseCloud",
    location: "Remote",
    url: "https://example.com/jobs/pulsecloud-fullstack",
    publishedAt: new Date(Date.now() - 4 * 86_400_000).toISOString(),
    daysAgo: 4,
    email: "hiring@pulsecloud.example",
    description:
      "Build scalable webhooks, dashboards, and REST APIs with Next.js, React, TypeScript, NestJS, PostgreSQL, Redis, and Docker.",
  },
  {
    id: "demo-3",
    source: "demo",
    title: "Python AI & FastAPI Engineer",
    company: "VectorFlow AI",
    location: "Remote",
    url: "https://example.com/jobs/vectorflow-ai",
    publishedAt: new Date(Date.now() - 6 * 86_400_000).toISOString(),
    daysAgo: 6,
    email: "talent@vectorflow.example",
    description:
      "Seeking a Python & FastAPI engineer to ship RAG pipelines, NLP evaluation tooling, LLM streaming APIs, and Dockerized deployments.",
  },
];
