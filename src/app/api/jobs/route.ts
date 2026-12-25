import { NextResponse } from "next/server";
import { DEMO_JOBS, extractEmails, type JobPosting } from "@/lib/copilot";

export const dynamic = "force-dynamic";

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  candidate_required_location?: string;
  publication_date: string;
  description: string;
}

interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  location: string;
  created_at: number;
}

interface RemoteOkJob {
  id?: string | number;
  position?: string;
  company?: string;
  location?: string;
  url?: string;
  apply_url?: string;
  date?: string;
  description?: string;
}

const ROLE_KEYWORDS =
  /flutter|dart|mobile|react|next\.?js|nest\.?js|node\.?js|typescript|python|fastapi|ai|llm|full.?stack|software|engineer/i;

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchRemotive(now: number, maxDays: number): Promise<JobPosting[]> {
  const res = await fetch("https://remotive.com/api/remote-jobs?category=software-dev&limit=35", {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(7_000),
    next: { revalidate: 300 },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { jobs?: RemotiveJob[] };
  return (data.jobs ?? [])
    .map((item) => {
      const ms = Date.parse(item.publication_date);
      const daysAgo = Number.isFinite(ms) ? Math.max(0, Math.floor((now - ms) / 86_400_000)) : 99;
      const desc = stripHtml(item.description ?? "");
      return {
        id: `remotive-${item.id}`,
        source: "remotive" as const,
        title: item.title,
        company: item.company_name,
        location: item.candidate_required_location || "Remote",
        url: item.url,
        publishedAt: item.publication_date,
        daysAgo,
        email: extractEmails(desc)[0] ?? null,
        description: desc.slice(0, 1400),
      };
    })
    .filter((j) => j.daysAgo <= maxDays && ROLE_KEYWORDS.test(`${j.title} ${j.description}`));
}

async function fetchArbeitnow(now: number, maxDays: number): Promise<JobPosting[]> {
  const res = await fetch("https://www.arbeitnow.com/api/job-board-api", {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(7_000),
    next: { revalidate: 300 },
  });
  if (!res.ok) return [];
  const data = (await res.json()) as { data?: ArbeitnowJob[] };
  return (data.data ?? [])
    .map((item) => {
      const ms = (item.created_at ?? 0) * 1000;
      const daysAgo = ms > 0 ? Math.max(0, Math.floor((now - ms) / 86_400_000)) : 99;
      const desc = stripHtml(item.description ?? "");
      return {
        id: `arbeitnow-${item.slug}`,
        source: "arbeitnow" as const,
        title: item.title,
        company: item.company_name,
        location: item.remote ? `Remote (${item.location || "Global"})` : item.location || "Europe",
        url: item.url,
        publishedAt: new Date(ms || now).toISOString(),
        daysAgo,
        email: extractEmails(desc)[0] ?? null,
        description: desc.slice(0, 1400),
      };
    })
    .filter((j) => j.daysAgo <= maxDays && ROLE_KEYWORDS.test(`${j.title} ${j.description}`));
}

async function fetchRemoteOk(now: number, maxDays: number): Promise<JobPosting[]> {
  const res = await fetch("https://remoteok.com/api", {
    headers: { Accept: "application/json", "User-Agent": "ai-job-mail-copilot/1.0" },
    signal: AbortSignal.timeout(7_000),
    next: { revalidate: 300 },
  });
  if (!res.ok) return [];
  const rows = (await res.json()) as RemoteOkJob[];
  return rows
    .filter((item) => item && item.id && item.position && item.company)
    .map((item) => {
      const ms = item.date ? Date.parse(item.date) : NaN;
      const daysAgo = Number.isFinite(ms) ? Math.max(0, Math.floor((now - ms) / 86_400_000)) : 99;
      const desc = stripHtml(item.description ?? "");
      return {
        id: `remoteok-${item.id}`,
        source: "demo" as const,
        title: item.position ?? "Software Engineer",
        company: item.company ?? "Remote Company",
        location: item.location || "Remote",
        url: item.apply_url || item.url || "",
        publishedAt: item.date || new Date(now).toISOString(),
        daysAgo,
        email: extractEmails(desc)[0] ?? null,
        description: desc.slice(0, 1400),
      };
    })
    .filter((j) => j.daysAgo <= maxDays && ROLE_KEYWORDS.test(`${j.title} ${j.description}`));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const maxDays = Math.max(1, Math.min(30, Number(searchParams.get("days") ?? 7)));
  const now = Date.now();

  const settled = await Promise.allSettled([
    fetchRemotive(now, maxDays),
    fetchArbeitnow(now, maxDays),
    fetchRemoteOk(now, maxDays),
  ]);

  const combined: JobPosting[] = [];
  const activeSources: string[] = [];

  if (settled[0].status === "fulfilled" && settled[0].value.length > 0) {
    combined.push(...settled[0].value);
    activeSources.push("remotive");
  }
  if (settled[1].status === "fulfilled" && settled[1].value.length > 0) {
    combined.push(...settled[1].value);
    activeSources.push("arbeitnow");
  }
  if (settled[2].status === "fulfilled" && settled[2].value.length > 0) {
    combined.push(...settled[2].value);
    activeSources.push("remoteok");
  }

  // Deduplicate by company + title
  const seen = new Set<string>();
  const deduped = combined
    .filter((j) => {
      const key = `${j.company.toLowerCase()}::${j.title.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.daysAgo - b.daysAgo)
    .slice(0, 40);

  if (deduped.length > 0) {
    return NextResponse.json({
      source: activeSources.join(" + "),
      maxDays,
      count: deduped.length,
      jobs: deduped,
    });
  }

  const demoFiltered = DEMO_JOBS.filter((j) => j.daysAgo <= maxDays);
  return NextResponse.json({
    source: "demo",
    maxDays,
    count: demoFiltered.length,
    jobs: demoFiltered,
  });
}
