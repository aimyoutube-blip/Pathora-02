import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { tailorCv } from "@/lib/ai";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const createSchema = z.object({ cvId: z.string().uuid(), jobId: z.string().min(1), name: z.string().min(2).max(120).optional() });

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ versions: [] });
    const supabase = await createClient();
    const { data, error } = await supabase.from("cv_versions").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ versions: data || [] });
  } catch (error) {
    return apiError(error, "Unable to load CV versions.");
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Create an account to tailor a real CV.");
    const body = createSchema.safeParse(await request.json());
    if (!body.success) return badRequest("Choose a valid CV and job before tailoring.");
    const supabase = await createClient();
    const [{ data: cv, error: cvError }, { data: job, error: jobError }] = await Promise.all([
      supabase.from("cvs").select("id, parsed_data").eq("id", body.data.cvId).single(),
      supabase.from("jobs").select("id, title, employer, description").eq("id", body.data.jobId).single(),
    ]);
    if (cvError || !cv) throw cvError || new Error("CV not found.");
    if (jobError || !job) throw jobError || new Error("Job not found.");
    const tailored = await tailorCv(cv.parsed_data, job.description);
    const { data: version, error } = await supabase.from("cv_versions").insert({
      user_id: user.id,
      base_cv_id: cv.id,
      job_id: job.id,
      name: body.data.name || `${job.title} — ${job.employer}`.slice(0, 120),
      parsed_data: tailored.tailored_cv,
      template: "ats_classic",
    }).select().single();
    if (error) throw error;
    return NextResponse.json({ version, ...tailored }, { status: 201 });
  } catch (error) {
    return apiError(error, "Unable to tailor this CV.");
  }
}
