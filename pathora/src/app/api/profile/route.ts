import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const schema = z.object({ full_name: z.string().max(120).optional(), phone: z.string().max(50).optional(), location: z.string().max(160).optional(), onboarding_complete: z.boolean().optional() });

export async function GET() {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ profile: { id: "demo-user", email: "demo@pathora.local", full_name: "Pathora Demo", onboarding_complete: true } });
    const supabase = await createClient();
    const { data, error } = await supabase.from("profiles").select("*").single();
    if (error) throw error;
    return NextResponse.json({ profile: data });
  } catch (error) { return apiError(error, "Unable to load profile."); }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo profile cannot be changed.");
    const body = schema.safeParse(await request.json());
    if (!body.success) return badRequest("Invalid profile update.");
    const supabase = await createClient();
    const { data, error } = await supabase.from("profiles").update(body.data).eq("id", user.id).select().single();
    if (error) throw error;
    return NextResponse.json({ profile: data });
  } catch (error) { return apiError(error, "Unable to save profile."); }
}
