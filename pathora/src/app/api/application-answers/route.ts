import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { generateApplicationText } from "@/lib/ai";
import { apiError, badRequest } from "@/lib/api";

const bodySchema = z.object({ cvId: z.string().uuid(), jobId: z.string().min(1), question: z.string().min(5).max(2000) });

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    const body = bodySchema.safeParse(await request.json());
    if (!body.success) return badRequest("Please provide a valid application question.");
    const sensitive = /right to work|visa|sponsor|criminal|conviction|dbs|disability|salary expectation|gender|ethnicity|religion/i.test(body.data.question);
    if (sensitive) {
      return NextResponse.json({ requiresConfirmation: true, message: "This question needs your personal confirmation. Pathora will not answer it automatically." });
    }
    const supabase = await createClient();
    const [{ data: cv, error: cvError }, { data: job, error: jobError }] = await Promise.all([
      supabase.from("cvs").select("parsed_data").eq("id", body.data.cvId).single(),
      supabase.from("jobs").select("title, employer, description").eq("id", body.data.jobId).single(),
    ]);
    if (cvError || !cv) throw cvError || new Error("CV not found.");
    if (jobError || !job) throw jobError || new Error("Job not found.");
    const answer = await generateApplicationText({
      parsed: cv.parsed_data,
      jobTitle: job.title,
      employer: job.employer,
      jobDescription: `${job.description}\n\nApplication question: ${body.data.question}`,
      tone: "professional",
      type: "supporting_statement",
    });
    return NextResponse.json({ answer, requiresConfirmation: false });
  } catch (error) {
    return apiError(error, "We could not prepare this answer.");
  }
}
