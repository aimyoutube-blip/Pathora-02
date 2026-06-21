import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiError, badRequest } from "@/lib/api";

const schema = z.object({ confirm: z.literal("DELETE") });

export async function POST(request: Request) {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    const body = schema.safeParse(await request.json()); if (!body.success) return badRequest('Type "DELETE" to permanently delete your account.');
    const supabase = await createClient();
    const { data: cvs, error } = await supabase.from("cvs").select("file_url");
    if (error) throw error;
    const paths = (cvs || []).map((cv) => cv.file_url).filter(Boolean);
    if (paths.length) await supabase.storage.from("cvs").remove(paths);
    const admin = createAdminClient();
    const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
    if (deleteError) throw deleteError;
    return NextResponse.json({ ok: true });
  } catch (error) { return apiError(error, "Unable to delete your account. Contact support if this persists."); }
}
