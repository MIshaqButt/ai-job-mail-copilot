"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildEmlFile,
  buildGmailComposeUrl,
  buildOutlookComposeUrl,
  CANDIDATE_PROFILE,
  DEMO_JOBS,
  draftApplicationEmail,
  hasAlreadyAppliedToCompany,
  isWithinDays,
  parseHiringPost,
  scoreJobMatch,
  type CandidateProfile,
  type EmailDraft,
  type JobPosting,
} from "@/lib/copilot";
import { ALL_JOB_PLATFORMS, PLATFORM_CATEGORIES } from "@/lib/platforms";

type Tab = "discover" | "platforms" | "paste" | "queue" | "tracker" | "profile";

const STORAGE_KEY = "ai_job_mail_copilot_drafts_v1";
const PROFILE_STORAGE_KEY = "ai_job_mail_copilot_profile_v1";

const SOURCE_META: Record<
  JobPosting["source"],
  { label: string; icon: string; badgeClass: string }
> = {
  remotive: {
    label: "Remotive",
    icon: "🟢",
    badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  },
  arbeitnow: {
    label: "Arbeitnow",
    icon: "🔵",
    badgeClass: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  },
  remoteok: {
    label: "RemoteOK",
    icon: "🟠",
    badgeClass: "border-orange-500/30 bg-orange-500/10 text-orange-300",
  },
  jobicy: {
    label: "Jobicy",
    icon: "🟣",
    badgeClass: "border-violet-500/30 bg-violet-500/10 text-violet-300",
  },
  himalayas: {
    label: "Himalayas",
    icon: "🔷",
    badgeClass: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  },
  weworkremotely: {
    label: "We Work Remotely",
    icon: "🔴",
    badgeClass: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  },
  hackernews: {
    label: "HN Who is Hiring",
    icon: "🟨",
    badgeClass: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  },
  pasted: {
    label: "Pasted Post",
    icon: "📋",
    badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  demo: {
    label: "Demo Feed",
    icon: "✨",
    badgeClass: "border-slate-500/30 bg-slate-500/10 text-slate-300",
  },
};

const SAMPLE_PASTED_POST = `We are hiring a Senior Flutter & Full-Stack Engineer at FinScale Labs!
Posted 3 days ago · Remote (Worldwide)
Stack: Flutter, Dart, BLoC, Clean Architecture, NestJS, TypeScript, PostgreSQL, Firebase.
Please send your CV and GitHub/Portfolio directly to hiring@finscale.example with the role title in the subject.`;

export default function CopilotPortal() {
  const [tab, setTab] = useState<Tab>("discover");
  const [jobs, setJobs] = useState<JobPosting[]>(DEMO_JOBS);
  const [feedSource, setFeedSource] = useState<string>("demo");
  const [loading, setLoading] = useState(false);
  const [maxDays, setMaxDays] = useState(7);
  const [searchQuery, setSearchQuery] = useState("");
  const [pastedText, setPastedText] = useState(SAMPLE_PASTED_POST);
  const [drafts, setDrafts] = useState<EmailDraft[]>([]);
  const [profile, setProfile] = useState<CandidateProfile>(CANDIDATE_PROFILE);
  const [skillsInput, setSkillsInput] = useState(CANDIDATE_PROFILE.skills.join(", "));
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setDrafts(JSON.parse(saved) as EmailDraft[]);
      const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile) as CandidateProfile;
        setProfile(parsed);
        setSkillsInput(parsed.skills.join(", "));
      }
    } catch {
      // ignore storage errors
    }
    void refreshJobs(7);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // ignore storage errors
    }
  }, [drafts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  }, [profile]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }

  async function refreshJobs(days: number) {
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs?days=${days}`);
      const data = (await res.json()) as { source: string; jobs: JobPosting[] };
      if (Array.isArray(data.jobs)) {
        setJobs(data.jobs);
        setFeedSource(data.source);
      }
    } catch {
      setJobs(DEMO_JOBS);
      setFeedSource("demo");
    } finally {
      setLoading(false);
    }
  }

  const visibleJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs
      .filter((j) => isWithinDays(j.daysAgo, maxDays))
      .filter(
        (j) =>
          !q ||
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q),
      )
      .map((job) => ({ job, match: scoreJobMatch(job, profile) }))
      .sort((a, b) => b.match.score - a.match.score);
  }, [jobs, maxDays, searchQuery, profile]);

  function queueDraftForJob(job: JobPosting) {
    const match = scoreJobMatch(job, profile);
    if (hasAlreadyAppliedToCompany(drafts, job.company, job.email)) {
      notify(`Skipped duplicate: already drafted/applied to ${job.company}`);
      return;
    }
    const nextDraft = draftApplicationEmail(job, match, profile);
    setDrafts((prev) => [nextDraft, ...prev]);
    setTab("queue");
    notify(`Draft queued for ${job.company}`);
  }

  function autoDraftTopMatches() {
    const working = [...drafts];
    const batch: EmailDraft[] = [];
    for (const { job, match } of visibleJobs) {
      if (match.score < 50 || batch.length >= 10) continue;
      if (hasAlreadyAppliedToCompany(working, job.company, job.email)) continue;
      const next = draftApplicationEmail(job, match, profile);
      working.push(next);
      batch.push(next);
    }
    if (batch.length === 0) {
      notify("No new un-applied companies matched ≥ 50%");
      return;
    }
    setDrafts((prev) => [...batch, ...prev]);
    setTab("queue");
    notify(`Queued ${batch.length} unique company drafts`);
  }

  function handleParseAndDraft() {
    if (!pastedText.trim()) return;
    const parsed = parseHiringPost(pastedText, drafts.length + 1);
    if (!isWithinDays(parsed.daysAgo, maxDays)) {
      notify(`Post appears ${parsed.daysAgo} days old (outside ${maxDays}-day filter), queued anyway.`);
    }
    queueDraftForJob(parsed);
  }

  function updateDraftStatus(id: string, status: EmailDraft["status"]) {
    setDrafts((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status, sentAt: status === "sent" ? new Date().toISOString() : d.sentAt }
          : d,
      ),
    );
    notify(`Marked as ${status}`);
  }

  function downloadEml(draft: EmailDraft) {
    const blob = new Blob([buildEmlFile(draft)], { type: "message/rfc822;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draft.company.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-application.eml`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Downloaded .eml draft");
  }

  function exportTrackerCsv() {
    const header = "Company,Role,Email,MatchScore,Status,CreatedAt,SentAt";
    const rows = drafts.map((d) =>
      [d.company, d.title, d.to, d.score, d.status, d.createdAt, d.sentAt ?? ""]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "job-applications-tracker.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Exported tracker CSV");
  }

  const queuedCount = drafts.filter((d) => d.status === "queued").length;
  const sentCount = drafts.filter((d) => d.status === "sent").length;

  return (
    <main className="mx-auto w-full max-w-6xl overflow-x-hidden px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4 sm:mb-8 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 sm:text-xs">
            100% ToS-Safe · Human-in-the-Loop · Zero Scraping
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white sm:text-3xl">
            AI Job Mail Copilot Portal
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
            7 live API/RSS feeds + 50-platform hub (≤ {maxDays}d) · Multi-user profile · Zero duplicate companies · Active:{" "}
            <span className="font-medium text-sky-300">{profile.name || "Your Profile"}</span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center sm:gap-3 lg:shrink-0">
          <div className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 sm:px-4">
            <div className="text-lg font-bold text-white sm:text-xl">{visibleJobs.length}</div>
            <div className="text-[11px] text-slate-400">Fresh Jobs</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 sm:px-4">
            <div className="text-lg font-bold text-amber-300 sm:text-xl">{queuedCount}</div>
            <div className="text-[11px] text-slate-400">Queued</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 sm:px-4">
            <div className="text-lg font-bold text-emerald-300 sm:text-xl">{sentCount}</div>
            <div className="text-[11px] text-slate-400">Sent</div>
          </div>
        </div>
      </header>

      {/* Toast */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 rounded-xl border border-sky-400/40 bg-slate-900 px-4 py-2.5 text-sm font-medium text-sky-200 shadow-xl">
          {toast}
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="mb-6 flex flex-wrap gap-2">
        {(
          [
            ["discover", `Fresh Jobs (≤ ${maxDays}d)`],
            ["platforms", `All 50 Platforms`],
            ["paste", "Paste Hiring Post"],
            ["queue", `Email Queue (${queuedCount})`],
            ["tracker", `Tracker (${drafts.length})`],
            ["profile", "My Profile & Email"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === key
                ? "bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20"
                : "border border-white/10 bg-slate-900/60 text-slate-300 hover:bg-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Tab 1: Discover Fresh Jobs */}
      {tab === "discover" && (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-slate-900/50 p-3.5 sm:p-4 lg:flex-row lg:flex-wrap lg:items-center">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by role, company, or skill (e.g. Flutter, NestJS, Python)..."
              className="w-full min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none lg:min-w-[240px]"
            />
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={maxDays}
                onChange={(e) => {
                  const d = Number(e.target.value);
                  setMaxDays(d);
                  void refreshJobs(d);
                }}
                className="flex-1 rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white sm:flex-none"
              >
                <option value={1}>Last 24 hours</option>
                <option value={3}>Last 3 days</option>
                <option value={7}>Last 7 days (1 week)</option>
                <option value={14}>Last 14 days</option>
              </select>
              <button
                onClick={() => void refreshJobs(maxDays)}
                disabled={loading}
                className="cursor-pointer whitespace-nowrap rounded-lg border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/25 disabled:opacity-50 sm:text-sm"
              >
                {loading ? "Fetching..." : "Auto-Fetch Jobs"}
              </button>
              <button
                onClick={autoDraftTopMatches}
                className="cursor-pointer whitespace-nowrap rounded-lg bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400 sm:text-sm"
              >
                Auto-Draft Matches
              </button>
            </div>
            <span className="w-full text-[11px] text-slate-400 lg:w-auto lg:text-xs">
              Source: <strong className="text-slate-200">{feedSource}</strong>
            </span>
          </div>

          <div className="grid min-w-0 gap-3 sm:gap-4">
            {visibleJobs.map(({ job, match }) => (
              <article
                key={job.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 p-4 transition hover:border-sky-500/35 sm:p-5"
              >
                <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${SOURCE_META[job.source].badgeClass}`}
                      >
                        <span aria-hidden="true">{SOURCE_META[job.source].icon}</span>
                        {SOURCE_META[job.source].label}
                      </span>
                      <h2 className="break-words text-base font-bold text-white sm:text-lg">
                        {job.title}
                      </h2>
                      <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                        {match.score}% match
                      </span>
                      <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-slate-300">
                        {job.daysAgo === 0 ? "Today" : `${job.daysAgo}d ago`}
                      </span>
                      {job.email && (
                        <span className="max-w-full truncate rounded-full bg-sky-500/15 px-2.5 py-0.5 font-mono text-xs text-sky-300">
                          {job.email}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 break-words text-xs text-slate-400 sm:text-sm">
                      {job.company} · {job.location}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {hasAlreadyAppliedToCompany(drafts, job.company, job.email) ? (
                      <span className="rounded-lg border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300">
                        Already Drafted / Applied
                      </span>
                    ) : (
                      <button
                        onClick={() => queueDraftForJob(job)}
                        className="cursor-pointer whitespace-nowrap rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-sky-400"
                      >
                        Draft Email
                      </button>
                    )}
                    {job.url && (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noreferrer"
                        className="whitespace-nowrap rounded-lg border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5"
                      >
                        Open Post ↗
                      </a>
                    )}
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 break-words text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {job.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {match.matchedSkills.slice(0, 8).map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-medium text-emerald-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Tab 2: All 50 Job Platforms Directory */}
      {tab === "platforms" && (
        <section className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-5">
            <h2 className="text-lg font-bold text-white">All 50 Job Platforms Hub</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              <span className="font-semibold text-emerald-300">7 Live Auto-Fetch APIs/RSS</span>{" "}
              (Remotive, Arbeitnow, RemoteOK, Jobicy, Himalayas, We Work Remotely, Hacker News Who is Hiring)
              pull jobs automatically into <strong>Fresh Jobs</strong>. The other 43 platforms restrict automated
              scraping in their Terms of Service — launch any of them in 1 click, then drop any post with an email into{" "}
              <button
                onClick={() => setTab("paste")}
                className="cursor-pointer font-semibold text-sky-300 underline hover:text-sky-200"
              >
                Paste Hiring Post
              </button>{" "}
              for instant drafting.
            </p>
          </div>

          {PLATFORM_CATEGORIES.map((category) => {
            const list = ALL_JOB_PLATFORMS.filter((p) => p.category === category);
            return (
              <div key={category} className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  {category} ({list.length})
                </h3>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((platform) => (
                    <a
                      key={platform.id}
                      href={platform.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-w-0 flex-col justify-between gap-2 rounded-xl border border-white/10 bg-slate-900/60 p-4 transition hover:border-sky-500/40 hover:bg-slate-800/70"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-bold text-white">
                            <span aria-hidden="true" className="mr-1.5">
                              {platform.icon}
                            </span>
                            {platform.name}
                          </span>
                          {platform.mode === "live-api" ? (
                            <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              LIVE API
                            </span>
                          ) : (
                            <span className="shrink-0 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                              OPEN ↗
                            </span>
                          )}
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                          {platform.description}
                        </p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Tab 3: Paste Hiring Post */}
      {tab === "paste" && (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <h2 className="text-lg font-bold text-white">
            Paste Any LinkedIn, Glassdoor, or Indeed Hiring Post
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Automatically extracts the recruiter email, post age (7-day check), matching skills, top 3
            portfolio projects, and builds a tailored email draft — zero scraping, zero account risk.
          </p>
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            rows={9}
            className="mt-4 w-full rounded-xl border border-white/10 bg-slate-950 p-4 font-mono text-sm text-slate-100 focus:border-sky-400 focus:outline-none"
          />
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={handleParseAndDraft}
              className="cursor-pointer rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-sky-400"
            >
              Extract Email &amp; Generate Draft
            </button>
            <button
              onClick={() => setPastedText("")}
              className="cursor-pointer rounded-xl border border-white/15 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5"
            >
              Clear
            </button>
          </div>
        </section>
      )}

      {/* Tab 3: Email Draft Queue */}
      {tab === "queue" && (
        <section className="space-y-4">
          {drafts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-sm text-slate-400">
              No email drafts queued yet. Click <strong>Draft Email</strong> on a job or paste a hiring post.
            </div>
          ) : (
            drafts.map((draft) => (
              <article
                key={draft.id}
                className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 p-4 sm:p-5"
              >
                <div className="flex min-w-0 flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-words text-sm font-bold text-white sm:text-base">{draft.subject}</h3>
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                        {draft.score}% match
                      </span>
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs capitalize text-slate-300">
                        {draft.status}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xs text-sky-300">
                      To: {draft.to || "(add recruiter email in your mail client)"}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      onClick={() => {
                        void navigator.clipboard.writeText(`Subject: ${draft.subject}\n\n${draft.body}`);
                        notify("Copied email draft");
                      }}
                      className="cursor-pointer rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
                    >
                      Copy
                    </button>
                    <a
                      href={buildGmailComposeUrl(draft)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-red-500/90 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-400"
                    >
                      Gmail ↗
                    </a>
                    <a
                      href={buildOutlookComposeUrl(draft)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-blue-500/90 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-400"
                    >
                      Outlook ↗
                    </a>
                    <a
                      href={draft.mailtoUrl}
                      className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400"
                    >
                      Mail App ↗
                    </a>
                    <button
                      onClick={() => downloadEml(draft)}
                      className="cursor-pointer rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
                    >
                      .eml
                    </button>
                    {draft.status !== "sent" && (
                      <button
                        onClick={() => updateDraftStatus(draft.id, "sent")}
                        className="cursor-pointer rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                      >
                        Mark Sent
                      </button>
                    )}
                  </div>
                </div>

                <pre className="mt-4 max-h-60 overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-slate-950 p-4 font-sans text-xs leading-relaxed text-slate-300">
                  {draft.body}
                </pre>
              </article>
            ))
          )}
        </section>
      )}

      {/* Tab 4: Application Tracker */}
      {tab === "tracker" && (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Local Application Tracker</h2>
            <button
              onClick={exportTrackerCsv}
              disabled={drafts.length === 0}
              className="cursor-pointer rounded-lg border border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-40"
            >
              Export CSV
            </button>
          </div>
          {drafts.length === 0 ? (
            <p className="text-sm text-slate-400">No applications tracked yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-xs uppercase text-slate-400">
                  <tr>
                    <th className="py-2 pr-3">Company</th>
                    <th className="py-2 pr-3">Role</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Match</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {drafts.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 pr-3 font-medium text-white">{d.company}</td>
                      <td className="py-3 pr-3 text-slate-300">{d.title}</td>
                      <td className="py-3 pr-3 font-mono text-xs text-sky-300">{d.to || "—"}</td>
                      <td className="py-3 pr-3 text-emerald-300">{d.score}%</td>
                      <td className="py-3">
                        <select
                          value={d.status}
                          onChange={(e) =>
                            updateDraftStatus(d.id, e.target.value as EmailDraft["status"])
                          }
                          className="rounded-md border border-white/10 bg-slate-950 px-2 py-1 text-xs text-white"
                        >
                          <option value="queued">Queued</option>
                          <option value="sent">Sent</option>
                          <option value="replied">Replied</option>
                          <option value="interview">Interview</option>
                          <option value="skipped">Skipped</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 5: Multi-User Profile & Email Setup */}
      {tab === "profile" && (
        <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 sm:p-6">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-white">Your Profile &amp; Email Settings</h2>
              <p className="mt-1 text-xs text-slate-400 sm:text-sm">
                Stored privately in your own browser (`localStorage`) — anyone can enter their own
                name, email, skills, and links to generate personalized job emails with Gmail, Outlook, or Apple Mail.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const blank: CandidateProfile = {
                    name: "",
                    headline: "",
                    email: "",
                    phone: "",
                    location: "Remote",
                    portfolio: "",
                    github: "",
                    linkedin: "",
                    skills: [],
                    projects: [],
                  };
                  setProfile(blank);
                  setSkillsInput("");
                  notify("Loaded blank profile");
                }}
                className="cursor-pointer rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/5"
              >
                New Blank Profile
              </button>
              <button
                onClick={() => {
                  setProfile(CANDIDATE_PROFILE);
                  setSkillsInput(CANDIDATE_PROFILE.skills.join(", "));
                  notify("Restored starter profile");
                }}
                className="cursor-pointer rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20"
              >
                Reset Default
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {(
              [
                ["name", "Full Name", "e.g. Alex Rivera"],
                ["email", "Your Email", "e.g. alex@example.com"],
                ["phone", "Phone / WhatsApp", "e.g. +1 555 0100"],
                ["location", "Location / Timezone", "e.g. Remote (Worldwide)"],
                ["headline", "Headline / Role", "e.g. Senior Full-Stack Engineer"],
                ["portfolio", "Portfolio Website", "https://yoursite.com"],
                ["github", "GitHub URL", "https://github.com/username"],
                ["linkedin", "LinkedIn URL", "https://linkedin.com/in/username"],
              ] as [keyof CandidateProfile, string, string][]
            ).map(([field, label, placeholder]) => (
              <label key={field} className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-300">{label}</span>
                <input
                  value={String(profile[field] ?? "")}
                  onChange={(e) => setProfile((p) => ({ ...p, [field]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-600 focus:border-sky-400 focus:outline-none"
                />
              </label>
            ))}
          </div>

          <label className="mt-4 block">
            <span className="mb-1 block text-xs font-semibold text-slate-300">
              Skills (comma-separated — used for whole-word job matching &amp; scoring)
            </span>
            <textarea
              rows={3}
              value={skillsInput}
              onChange={(e) => {
                const raw = e.target.value;
                setSkillsInput(raw);
                setProfile((p) => ({
                  ...p,
                  skills: raw
                    .split(",")
                    .map((s) => s.trim().toLowerCase())
                    .filter(Boolean),
                }));
              }}
              placeholder="flutter, dart, react, next.js, nestjs, python, fastapi, docker"
              className="w-full rounded-lg border border-white/10 bg-slate-950 p-3 font-mono text-xs text-white placeholder:text-slate-600 focus:border-sky-400 focus:outline-none sm:text-sm"
            />
          </label>
        </section>
      )}
    </main>
  );
}
