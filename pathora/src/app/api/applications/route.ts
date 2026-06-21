import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const createSchema = z.object({
  jobId: z.string().min(1),
  matchScore: z.number().int().min(0).max(100).optional(),
  cvVersionId: z.string().uuid().nullable().optional(),
  coverLetter: z.string().max(16000).nullable().optional(),
  applicationAnswers: z.record(z.string(), z.string().max(10000)).nullable().optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ applications: [] });
    const supabase = await createClient();
    const { data, error } = await supabase.from("applications").select("*").order("updated_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ applications: data || [] });
  } catch (error) {
    return apiError(error, "Unable to load applications.");
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Create an account to track real applications.");
    const body = createSchema.safeParse(await request.json());
    if (!body.success) return badRequest("Invalid application record.");
    const supabase = await createClient();
    const { data: job, error: jobError } = await supabase.from("jobs").select("*").eq("id", body.data.jobId).single();
    if (jobError || !job) throw jobError || new Error("Job not found.");

    const { data: existing, error: existingError } = await supabase
      .from("applications")
      .select("id")
      .eq("job_id", job.id)
      .maybeSingle();
    if (existingError) throw existingError;

    const payload = {
      user_id: user.id,
      job_id: job.id,
      job_data: job,
      status: "ready",
      cv_version_id: body.data.cvVersionId || null,
      cover_letter: body.data.coverLetter || null,
      application_answers: body.data.applicationAnswers || null,
      match_score: body.data.matchScore || null,
      prepared_at: new Date().toISOString(),
      source_confirmed: false,
    };
    const query = existing
      ? supabase.from("applications").update(payload).eq("id", existing.id).select().single()
      : supabase.from("applications").insert(payload).select().single();
    const { data: application, error } = await query;
    if (error) throw error;
    await supabase.from("application_audit").insert({
      application_id: application.id,
      user_id: user.id,
      action: existing ? "application_updated" : "application_prepared",
      old_status: existing ? "ready" : null,
      new_status: "ready",
      metadata: { job_id: job.id },
    });
    return NextResponse.json({ application }, { status: existing ? 200 : 201 });
  } catch (error) {
    return apiError(error, "Unable to prepare this application.");
  }
}
