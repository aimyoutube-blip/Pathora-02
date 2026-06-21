import { NextResponse } from "next/server";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

export async function DELETE(_request: Request, context: { params: Promise<{ jobId: string }> }) {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ ok: true });
    const { jobId } = await context.params;
    const supabase = await createClient();
    const { error } = await supabase.from("saved_jobs").delete().eq("job_id", jobId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) { return apiError(error, "Unable to remove saved job."); }
}
