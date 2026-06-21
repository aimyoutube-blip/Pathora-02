import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiError } from "@/lib/api";

export const runtime = "nodejs";

type GreenhouseJob = { id: number; title: string; updated_at?: string; absolute_url: string; location?: { name?: string }; content?: string; metadata?: Array<{ name?: string; value?: string }> };
type LeverJob = { id: string; text: string; hostedUrl: string; applyUrl?: string; createdAt?: number; categories?: { location?: string; commitment?: string; team?: string }; descriptionPlain?: string; lists?: Array<{ text?: string; content?: string }> };

function stripHtml(value?: string) {
  return (value || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function workPattern(value: string) {
  const text = value.toLowerCase();
  if (text.includes("remote")) return "remote";
  if (text.includes("hybrid")) return "hybrid";
  return "onsite";
}

function salaryFromText(value: string) {
  const amounts = Array.from(value.matchAll(/(?:£|\$|€)\s?([\d,]{2,6})/g)).map((match) => Number(match[1].replace(/,/g, ""))).filter(Number.isFinite);
  return { min: amounts.length ? Math.min(...amounts) : null, max: amounts.length > 1 ? Math.max(...amounts) : null };
}

async function syncGreenhouse(boardToken: string) {
  const response = await fetch(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(boardToken)}/jobs?content=true`, { next: { revalidate: 0 } });
  if (!response.ok) throw new Error(`Greenhouse board ${boardToken} returned ${response.status}.`);
  const data = await response.json() as { jobs: GreenhouseJob[] };
  return data.jobs.map((job) => {
    const description = stripHtml(job.content);
    const salary = salaryFromText(description);
    const location = job.location?.name || "Location not specified";
    return {
      id: `greenhouse-${job.id}`,
      title: job.title,
      employer: boardToken.replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
      location,
      work_pattern: workPattern(`${location} ${description}`),
      salary_min: salary.min,
      salary_max: salary.max,
      salary_currency: "GBP",
      salary_display: salary.min ? `From £${salary.min.toLocaleString("en-GB")}` : null,
      employment_type: "Full-time",
      posted_at: job.updated_at || new Date().toISOString(),
      deadline: null,
      source: "Greenhouse",
      source_url: job.absolute_url,
      description,
      requirements: [] as string[],
      preferred: [] as string[],
      benefits: [] as string[],
      industry: "Not specified",
      seniority: "Not specified",
      easy_apply: false,
      direct_apply: false,
      active: true,
      provider: "greenhouse",
      external_id: String(job.id),
      fetched_at: new Date().toISOString(),
    };
  });
}

async function syncLever(site: string) {
  const response = await fetch(`https://api.lever.co/v0/postings/${encodeURIComponent(site)}?mode=json`, { next: { revalidate: 0 } });
  if (!response.ok) throw new Error(`Lever site ${site} returned ${response.status}.`);
  const jobs = await response.json() as LeverJob[];
  return jobs.map((job) => {
    const description = [job.descriptionPlain, ...(job.lists || []).map((item) => `${item.text || ""} ${stripHtml(item.content)}`)].filter(Boolean).join("\n");
    const salary = salaryFromText(description);
    const location = job.categories?.location || "Location not specified";
    return {
      id: `lever-${job.id}`,
      title: job.text,
      employer: site.replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
      location,
      work_pattern: workPattern(`${location} ${description}`),
      salary_min: salary.min,
      salary_max: salary.max,
      salary_currency: "GBP",
      salary_display: salary.min ? `From £${salary.min.toLocaleString("en-GB")}` : null,
      employment_type: job.categories?.commitment || "Full-time",
      posted_at: job.createdAt ? new Date(job.createdAt).toISOString() : new Date().toISOString(),
      deadline: null,
      source: "Lever",
      source_url: job.hostedUrl || job.applyUrl || "",
      description,
      requirements: [] as string[],
      preferred: [] as string[],
      benefits: [] as string[],
      industry: job.categories?.team || "Not specified",
      seniority: "Not specified",
      easy_apply: false,
      direct_apply: false,
      active: true,
      provider: "lever",
      external_id: job.id,
      fetched_at: new Date().toISOString(),
    };
  });
}

export async function POST(request: Request) {
  try {
    const expected = process.env.JOB_SYNC_SECRET || process.env.CRON_SECRET;
    const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
    if (!expected || token !== expected) return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    const greenhouseBoards = (process.env.GREENHOUSE_BOARD_TOKENS || "").split(",").map((item) => item.trim()).filter(Boolean);
    const leverSites = (process.env.LEVER_SITE_NAMES || "").split(",").map((item) => item.trim()).filter(Boolean);
    if (!greenhouseBoards.length && !leverSites.length) return NextResponse.json({ error: "Configure GREENHOUSE_BOARD_TOKENS or LEVER_SITE_NAMES first." }, { status: 400 });

    const results = await Promise.allSettled([
      ...greenhouseBoards.map(syncGreenhouse),
      ...leverSites.map(syncLever),
    ]);
    const jobs = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
    const failures = results.filter((result) => result.status === "rejected").map((result) => result.reason instanceof Error ? result.reason.message : "A provider failed.");
    const admin = createAdminClient();
    const { error } = await admin.from("jobs").upsert(jobs, { onConflict: "id" });
    if (error) throw error;
    return NextResponse.json({ synced: jobs.length, failures });
  } catch (error) {
    return apiError(error, "Job sync failed.");
  }
}
