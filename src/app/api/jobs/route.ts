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

const ROLE_KEYWORDS =
  /flutter|dart|mobile|react|next\.?js|nest\.?js|node\.?js|typescript|python|fastapi|ai|llm|full.?stack|software/i;

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const maxDays = Math.max(1, Math.min(30, Number(searchParams.get("days") ?? 7)));
  const now = Date.now();

  try {
    const res = await fetch(
      "https://remotive.com/api/remote-jobs?category=software-dev&limit=40",
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(7_000),
        next: { revalidate: 300 },
      },
    );

    if (!res.ok) {
      throw new Error(`Remotive responded ${res.status}`);
    }

    const data = (await res.json()) as { jobs?: RemotiveJob[] };
    const rawJobs = data.jobs ?? [];

    const filtered: JobPosting[] = rawJobs
      .map((item) => {
        const publishedMs = Date.parse(item.publication_date);
        const daysAgo = Number.isFinite(publishedMs)
          ? Math.max(0, Math.floor((now - publishedMs) / 86_400_000))
          : 99;
        const cleanDesc = stripHtml(item.description ?? "");
        const emails = extractEmails(cleanDesc);
        return {
          id: `remotive-${item.id}`,
          source: "remotive" as const,
          title: item.title,
          company: item.company_name,
          location: item.candidate_required_location || "Remote",
          url: item.url,
          publishedAt: item.publication_date,
          daysAgo,
          email: emails[0] ?? null,
          description: cleanDesc.slice(0, 1400),
        };
      })
      .filter((j) => j.daysAgo <= maxDays && ROLE_KEYWORDS.test(`${j.title} ${j.description}`))
      .slice(0, 20);

    if (filtered.length > 0) {
      return NextResponse.json({
        source: "remotive",
        maxDays,
        count: filtered.length,
        jobs: filtered,
      });
    }
  } catch {
    // Fall through to clean offline demo postings
  }

  const demoFiltered = DEMO_JOBS.filter((j) => j.daysAgo <= maxDays);
  return NextResponse.json({
    source: "demo",
    maxDays,
    count: demoFiltered.length,
    jobs: demoFiltered,
  });
}
