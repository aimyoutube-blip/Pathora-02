import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const createSchema = z.object({ jobId: z.string().min(1), matchScore: z.number().int().min(0).max(100).optional(), matchExplanation: z.unknown().optional() });

export async function GET() {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ saved: [] });
    const supabase = await createClient();
    const { data, error } = await supabase.from("saved_jobs").select("job_id, match_score, match_explanation, created_at").order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ saved: data || [] });
  } catch (error) { return apiError(error, "Unable to load your saved jobs."); }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo jobs cannot be saved.");
    const body = createSchema.safeParse(await request.json()); if (!body.success) return badRequest("Invalid saved job.");
    const supabase = await createClient();
    const { data, error } = await supabase.from("saved_jobs").upsert({ user_id: user.id, job_id: body.data.jobId, match_score: body.data.matchScore || null, match_explanation: body.data.matchExplanation || null }, { onConflict: "user_id,job_id" }).select().single();
    if (error) throw error;
    return NextResponse.json({ saved: data }, { status: 201 });
  } catch (error) { return apiError(error, "Unable to save this job."); }
}
