import { NextResponse } from "next/server";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { calculateJobMatch } from "@/lib/matching";
import { apiError } from "@/lib/api";
import { isDemoMode } from "@/lib/config";
import { DEMO_JOBS } from "@/lib/demo-data";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    const { id } = await context.params;
    if (isDemoMode) {
      const job = DEMO_JOBS.find((item) => item.id === id);
      if (!job) return NextResponse.json({ error: "Job not found." }, { status: 404 });
      return NextResponse.json({ job });
    }
    const supabase = await createClient();
    const [{ data: job, error: jobError }, { data: cvs, error: cvError }, { data: preferences, error: preferencesError }] = await Promise.all([
      supabase.from("jobs").select("*").eq("id", id).single(),
      supabase.from("cvs").select("parsed_data").order("created_at", { ascending: false }).limit(1),
      supabase.from("career_preferences").select("*").maybeSingle(),
    ]);
    if (jobError || !job) return NextResponse.json({ error: "Job not found." }, { status: 404 });
    if (cvError) throw cvError;
    if (preferencesError) throw preferencesError;
    const matched = cvs?.[0]?.parsed_data ? calculateJobMatch(job, cvs[0].parsed_data, preferences) : { ...job, match_score: 0, match_explanation: null };
    return NextResponse.json({ job: matched });
  } catch (error) {
    return apiError(error, "Unable to load this job.");
  }
}
