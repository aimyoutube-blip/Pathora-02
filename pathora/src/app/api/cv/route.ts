import { NextResponse } from "next/server";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isDemoMode } from "@/lib/config";
import { apiError } from "@/lib/api";

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ cvs: [] });

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("cvs")
      .select("id, original_filename, raw_text, parsed_data, health_score, is_original, created_at, updated_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ cvs: data || [] });
  } catch (error) {
    return apiError(error, "Unable to load CVs.");
  }
}
