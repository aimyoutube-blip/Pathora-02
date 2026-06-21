import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError, badRequest } from "@/lib/api";
import { sendUserConfirmedApplicationEmail } from "@/lib/email";
import { isDemoMode } from "@/lib/config";

const statusSchema = z.enum(["saved", "preparing", "ready", "submitted", "user_confirmed", "viewed", "interview_requested", "interview_scheduled", "rejected", "offer", "withdrawn", "archived"]);
const updateSchema = z.object({
  status: statusSchema.optional(),
  notes: z.string().max(12000).nullable().optional(),
  follow_up_date: z.string().nullable().optional(),
  interview_date: z.string().nullable().optional(),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo applications cannot be changed.");
    const { id } = await context.params;
    const body = updateSchema.safeParse(await request.json());
    if (!body.success) return badRequest("Invalid application update.");
    const supabase = await createClient();
    const { data: existing, error: existingError } = await supabase.from("applications").select("*").eq("id", id).single();
    if (existingError || !existing) throw existingError || new Error("Application not found.");
    const oldStatus = existing.status;
    const isUserConfirmed = body.data.status === "user_confirmed";
    const update = {
      ...body.data,
      applied_at: isUserConfirmed && !existing.applied_at ? new Date().toISOString() : existing.applied_at,
      source_confirmed: false,
    };
    const { data: application, error } = await supabase.from("applications").update(update).eq("id", id).select().single();
    if (error) throw error;
    await supabase.from("application_audit").insert({
      application_id: id,
      user_id: user.id,
      action: isUserConfirmed ? "user_confirmed_submission" : "application_updated",
      old_status: oldStatus,
      new_status: application.status,
      metadata: { source_confirmed: false },
    });

    let email = { sent: false, reason: "Not requested" } as { sent: boolean; reason?: string };
    if (isUserConfirmed && user.email) {
      const { data: notificationSettings } = await supabase.from("notification_settings").select("application_confirmations").maybeSingle();
      if (notificationSettings?.application_confirmations !== false) {
        const jobData = application.job_data as { title?: string; employer?: string };
        email = await sendUserConfirmedApplicationEmail({
          email: user.email,
          jobTitle: jobData.title || "your selected role",
          employer: jobData.employer || "the employer",
          applicationId: application.id,
        });
      }
    }
    return NextResponse.json({ application, email });
  } catch (error) {
    return apiError(error, "Unable to update this application.");
  }
}
