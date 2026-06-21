import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { healthCheckCv, parseCv, tailorCv } from "@/lib/ai";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const requestSchema = z.object({
  cvId: z.string().uuid(),
  action: z.enum(["parse", "health_check", "tailor"]),
  jobId: z.string().min(1).optional(),
  allowAi: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo mode uses fixed example data and cannot analyse a real CV.");
    const body = requestSchema.safeParse(await request.json());
    if (!body.success) return badRequest("Invalid CV analysis request.");
    const supabase = await createClient();
    const { data: cv, error } = await supabase.from("cvs").select("id, raw_text, parsed_data").eq("id", body.data.cvId).single();
    if (error || !cv) throw error || new Error("CV not found.");

    if (body.data.action === "parse") {
      const parsed = await parseCv(cv.raw_text, body.data.allowAi);
      const { error: updateError } = await supabase.from("cvs").update({ parsed_data: parsed }).eq("id", cv.id);
      if (updateError) throw updateError;
      return NextResponse.json({ parsed_data: parsed });
    }

    if (body.data.action === "health_check") {
      const parsed = cv.parsed_data || await parseCv(cv.raw_text, body.data.allowAi);
      const health = await healthCheckCv(cv.raw_text, parsed, body.data.allowAi);
      const { error: updateError } = await supabase.from("cvs").update({ parsed_data: parsed, health_score: health }).eq("id", cv.id);
      if (updateError) throw updateError;
      return NextResponse.json({ health_score: health, parsed_data: parsed });
    }

    if (!body.data.jobId) return badRequest("Choose a job before tailoring your CV.");
    const { data: job, error: jobError } = await supabase.from("jobs").select("description").eq("id", body.data.jobId).single();
    if (jobError || !job) throw jobError || new Error("Job not found.");
    const tailored = await tailorCv(cv.parsed_data, job.description);
    return NextResponse.json(tailored);
  } catch (error) {
    return apiError(error, "CV analysis failed. Please try again.");
  }
}
