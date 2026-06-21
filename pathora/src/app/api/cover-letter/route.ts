import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { generateApplicationText } from "@/lib/ai";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const payloadSchema = z.object({
  cvId: z.string().uuid(),
  jobId: z.string().min(1),
  tone: z.enum(["professional", "confident", "warm", "concise", "corporate", "creative"]).optional(),
  type: z.enum(["full", "short", "supporting_statement", "recruiter_email", "linkedin_message", "followup_email"]).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Create an account to generate documents from your own CV.");
    const payload = payloadSchema.safeParse(await request.json());
    if (!payload.success) return badRequest("Choose a valid CV and job.");
    const supabase = await createClient();
    const [{ data: cv, error: cvError }, { data: job, error: jobError }] = await Promise.all([
      supabase.from("cvs").select("parsed_data").eq("id", payload.data.cvId).single(),
      supabase.from("jobs").select("title, employer, description").eq("id", payload.data.jobId).single(),
    ]);
    if (cvError || !cv) throw cvError || new Error("CV not found.");
    if (jobError || !job) throw jobError || new Error("Job not found.");
    const coverLetter = await generateApplicationText({
      parsed: cv.parsed_data,
      jobTitle: job.title,
      employer: job.employer,
      jobDescription: job.description,
      tone: payload.data.tone,
      type: payload.data.type,
    });
    return NextResponse.json({ cover_letter: coverLetter });
  } catch (error) {
    return apiError(error, "We could not generate this application text.");
  }
}
