import { Resend } from "resend";
import { getAppUrl } from "@/lib/config";

function sender() {
  const from = process.env.RESEND_FROM_EMAIL;
  const key = process.env.RESEND_API_KEY;
  if (!from || !key) return null;
  return { client: new Resend(key), from: process.env.RESEND_FROM_NAME ? `${process.env.RESEND_FROM_NAME} <${from}>` : from };
}

export async function sendUserConfirmedApplicationEmail({ email, jobTitle, employer, applicationId }: { email: string; jobTitle: string; employer: string; applicationId: string }) {
  const config = sender();
  if (!config) return { sent: false, reason: "Email is not configured" };
  const appUrl = getAppUrl();
  await config.client.emails.send({
    from: config.from,
    to: email,
    subject: "You marked an application as submitted",
    html: `<div style="font-family:Inter,Arial,sans-serif;color:#2B2118;line-height:1.6"><h2 style="font-family:Georgia,serif">Application status updated</h2><p>You marked your application for <strong>${escapeHtml(jobTitle)}</strong> at <strong>${escapeHtml(employer)}</strong> as submitted in Pathora.</p><p>Pathora did not submit this application on your behalf. The status reflects your confirmation after applying on the official employer or job-platform website.</p><p><a href="${appUrl}/applications" style="display:inline-block;background:#66734A;color:#F7F4EE;padding:10px 16px;border-radius:6px;text-decoration:none">View application tracker</a></p><p style="font-size:12px;color:#6B625B">Application reference: ${escapeHtml(applicationId)}</p></div>`,
  });
  return { sent: true };
}

export async function sendVerifiedSubmissionEmail({ email, jobTitle, employer, applicationId }: { email: string; jobTitle: string; employer: string; applicationId: string }) {
  const config = sender();
  if (!config) return { sent: false, reason: "Email is not configured" };
  const appUrl = getAppUrl();
  await config.client.emails.send({
    from: config.from,
    to: email,
    subject: `Your application has been submitted: ${jobTitle} at ${employer}`,
    html: `<div style="font-family:Inter,Arial,sans-serif;color:#2B2118;line-height:1.6"><h2 style="font-family:Georgia,serif">Application submitted</h2><p>Your application for <strong>${escapeHtml(jobTitle)}</strong> at <strong>${escapeHtml(employer)}</strong> has been confirmed by an authorised application provider.</p><p><a href="${appUrl}/applications" style="display:inline-block;background:#66734A;color:#F7F4EE;padding:10px 16px;border-radius:6px;text-decoration:none">View application record</a></p><p style="font-size:12px;color:#6B625B">Application reference: ${escapeHtml(applicationId)}</p></div>`,
  });
  return { sent: true };
}

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[character] || character);
}
