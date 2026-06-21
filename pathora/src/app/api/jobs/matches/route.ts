import { NextResponse } from "next/server";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { calculateJobMatch } from "@/lib/matching";
import { apiError } from "@/lib/api";
import { isDemoMode } from "@/lib/config";
import { DEMO_JOBS } from "@/lib/demo-data";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ jobs: DEMO_JOBS });

    const supabase = await createClient();
    const [{ data: cvs, error: cvError }, { data: preferences, error: preferencesError }, { data: jobs, error: jobsError }] = await Promise.all([
      supabase.from("cvs").select("parsed_data").order("created_at", { ascending: false }).limit(1),
      supabase.from("career_preferences").select("*").maybeSingle(),
      supabase.from("jobs").select("*").eq("active", true).order("posted_at", { ascending: false }).limit(150),
    ]);
    if (cvError) throw cvError;
    if (preferencesError) throw preferencesError;
    if (jobsError) throw jobsError;
    const currentCv = cvs?.[0]?.parsed_data;
    if (!currentCv) return NextResponse.json({ jobs: [], needsCv: true });
    const matches = (jobs || []).map((job) => calculateJobMatch(job, currentCv, preferences));
    return NextResponse.json({ jobs: matches.sort((a, b) => b.match_score - a.match_score) });
  } catch (error) {
    return apiError(error, "Unable to calculate job matches.");
  }
}
