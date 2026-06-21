import { NextResponse } from "next/server";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/api";

export async function GET() {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    const supabase = await createClient();
    const [profile, cvs, versions, preferences, applications, notifications] = await Promise.all([
      supabase.from("profiles").select("*").single(),
      supabase.from("cvs").select("id, original_filename, parsed_data, health_score, created_at, updated_at"),
      supabase.from("cv_versions").select("*"),
      supabase.from("career_preferences").select("*").maybeSingle(),
      supabase.from("applications").select("*"),
      supabase.from("notification_settings").select("*").maybeSingle(),
    ]);
    const payload = { exported_at: new Date().toISOString(), profile: profile.data, cvs: cvs.data || [], cv_versions: versions.data || [], preferences: preferences.data, applications: applications.data || [], notification_settings: notifications.data };
    return new NextResponse(JSON.stringify(payload, null, 2), {
      headers: { "Content-Type": "application/json", "Content-Disposition": "attachment; filename=pathora-data-export.json" },
    });
  } catch (error) { return apiError(error, "Unable to prepare your data export."); }
}
