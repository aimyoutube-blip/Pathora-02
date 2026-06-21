import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const updateSchema = z.object({
  parsed_data: z.record(z.string(), z.unknown()).optional(),
  health_score: z.record(z.string(), z.unknown()).optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo CVs cannot be changed.");
    const { id } = await context.params;
    const payload = updateSchema.safeParse(await request.json());
    if (!payload.success) return badRequest("Invalid CV update.");
    const supabase = await createClient();
    const { data, error } = await supabase.from("cvs").update(payload.data).eq("id", id).select().single();
    if (error) throw error;
    return NextResponse.json({ cv: data });
  } catch (error) {
    return apiError(error, "Unable to save this CV.");
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo CVs cannot be deleted.");
    const { id } = await context.params;
    const supabase = await createClient();
    const { data: cv, error: lookupError } = await supabase.from("cvs").select("file_url").eq("id", id).single();
    if (lookupError) throw lookupError;
    const { error } = await supabase.from("cvs").delete().eq("id", id);
    if (error) throw error;
    if (cv?.file_url) await supabase.storage.from("cvs").remove([cv.file_url]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error, "Unable to delete this CV.");
  }
}
