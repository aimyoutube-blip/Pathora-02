import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError, badRequest } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

const optionalStringArray = z.array(z.string().max(100)).max(30).optional();
const schema = z.object({
  target_roles: optionalStringArray, target_industries: optionalStringArray, avoid_industries: optionalStringArray,
  seniority_levels: optionalStringArray, open_to_career_change: z.boolean().optional(), min_salary: z.number().int().min(0).max(1000000).nullable().optional(),
  ideal_salary_min: z.number().int().min(0).max(1000000).nullable().optional(), ideal_salary_max: z.number().int().min(0).max(1000000).nullable().optional(),
  currency: z.string().length(3).optional(), preferred_locations: optionalStringArray, max_commute_miles: z.number().int().min(0).max(500).nullable().optional(),
  work_pattern: z.array(z.enum(["remote", "hybrid", "onsite", "any"])).max(4).optional(), willing_to_relocate: z.boolean().optional(), employment_types: optionalStringArray,
  notice_period: z.string().max(120).nullable().optional(), excluded_roles: optionalStringArray, right_to_work: z.string().max(160).nullable().optional(),
  requires_sponsorship: z.boolean().nullable().optional(), dbs_willing: z.boolean().nullable().optional(), earliest_start: z.string().nullable().optional(),
});

export async function GET() {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    if (isDemoMode) return NextResponse.json({ preferences: null });
    const supabase = await createClient();
    const { data, error } = await supabase.from("career_preferences").select("*").maybeSingle();
    if (error) throw error;
    return NextResponse.json({ preferences: data });
  } catch (error) { return apiError(error, "Unable to load preferences."); }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo preferences cannot be changed.");
    const body = schema.safeParse(await request.json());
    if (!body.success) return badRequest("Invalid job preferences.");
    const supabase = await createClient();
    const { data, error } = await supabase.from("career_preferences").upsert({ user_id: user.id, ...body.data }, { onConflict: "user_id" }).select().single();
    if (error) throw error;
    return NextResponse.json({ preferences: data });
  } catch (error) { return apiError(error, "Unable to save preferences."); }
}
