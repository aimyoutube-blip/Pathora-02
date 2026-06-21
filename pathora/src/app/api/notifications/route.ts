import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError, badRequest } from "@/lib/api";

const schema = z.object({ new_matches: z.boolean().optional(), deadline_reminders: z.boolean().optional(), weekly_report: z.boolean().optional(), interview_reminders: z.boolean().optional(), application_confirmations: z.boolean().optional(), marketing: z.boolean().optional() });

export async function GET() {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    const supabase = await createClient();
    const { data, error } = await supabase.from("notification_settings").select("*").maybeSingle();
    if (error) throw error;
    return NextResponse.json({ settings: data });
  } catch (error) { return apiError(error, "Unable to load notification settings."); }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    const body = schema.safeParse(await request.json()); if (!body.success) return badRequest("Invalid notification settings.");
    const supabase = await createClient();
    const { data, error } = await supabase.from("notification_settings").upsert({ user_id: user.id, ...body.data }, { onConflict: "user_id" }).select().single();
    if (error) throw error;
    return NextResponse.json({ settings: data });
  } catch (error) { return apiError(error, "Unable to save notification settings."); }
}
