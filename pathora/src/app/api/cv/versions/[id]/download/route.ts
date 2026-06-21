import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { apiError } from "@/lib/api";
import type { ParsedCV } from "@/types";

export const runtime = "nodejs";

function wrap(text: string, max = 88) {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = []; let current = "";
  for (const word of words) {
    if ((`${current} ${word}`).trim().length > max && current) { lines.push(current); current = word; }
    else current = `${current} ${word}`.trim();
  }
  if (current) lines.push(current);
  return lines;
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser(); if (!user) return unauthorizedResponse();
    const { id } = await context.params;
    const supabase = await createClient();
    const { data: version, error } = await supabase.from("cv_versions").select("name, parsed_data").eq("id", id).single();
    if (error || !version) return NextResponse.json({ error: "CV version not found." }, { status: 404 });
    const cv = version.parsed_data as ParsedCV;
    const document = await PDFDocument.create();
    const regular = await document.embedFont(StandardFonts.Helvetica);
    const bold = await document.embedFont(StandardFonts.HelveticaBold);
    let page = document.addPage([595.28, 841.89]); let y = 800;
    const margin = 48;
    const dark = rgb(0.17, 0.13, 0.09); const olive = rgb(0.4, 0.45, 0.29); const grey = rgb(0.32, 0.29, 0.26);
    const newPage = () => { page = document.addPage([595.28, 841.89]); y = 800; };
    const line = (text: string, size = 10, color = grey, font = regular, indent = 0) => { if (y < 62) newPage(); page.drawText(text.slice(0, 220), { x: margin + indent, y, size, font, color }); y -= size + 4; };
    const paragraph = (text: string, size = 10) => wrap(text).forEach((item) => line(item, size));
    page.drawText(cv.full_name || "CV", { x: margin, y, size: 22, font: bold, color: dark }); y -= 31;
    const contact = [cv.email, cv.phone, cv.location].filter(Boolean).join("  ·  "); if (contact) line(contact, 9, grey); y -= 8;
    const heading = (text: string) => { if (y < 80) newPage(); page.drawText(text.toUpperCase(), { x: margin, y, size: 10, font: bold, color: olive }); y -= 16; };
    if (cv.summary) { heading("Profile"); paragraph(cv.summary); y -= 8; }
    if (cv.skills?.length) { heading("Core skills"); paragraph(cv.skills.join(" · ")); y -= 8; }
    if (cv.experience?.length) { heading("Experience"); for (const item of cv.experience) { line([item.title, item.company].filter(Boolean).join(" — ") || "Experience", 11, dark, bold); if (item.location || item.start_date || item.end_date) line([item.location, item.start_date, item.end_date || (item.current ? "Present" : "")].filter(Boolean).join(" · "), 8.5, grey); if (item.description) paragraph(item.description, 9.5); for (const achievement of item.achievements || []) { wrap(achievement, 82).forEach((row, index) => line(`${index === 0 ? "• " : "  "}${row}`, 9.5, grey, regular, 5)); } y -= 5; } }
    if (cv.education?.length) { heading("Education"); for (const item of cv.education) { line([item.degree, item.field, item.institution].filter(Boolean).join(" · "), 10, dark, bold); if (item.grade || item.start_date || item.end_date) line([item.grade, item.start_date, item.end_date].filter(Boolean).join(" · "), 8.5, grey); } y -= 8; }
    if (cv.certifications?.length) { heading("Certifications"); paragraph(cv.certifications.join(" · "), 9.5); }
    const bytes = await document.save();
    const filename = (version.name || "pathora-tailored-cv").replace(/[^a-z0-9-_]+/gi, "-").toLowerCase();
    const body = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    return new NextResponse(body, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename=${filename}.pdf`, "Cache-Control": "private, no-store" } });
  } catch (error) { return apiError(error, "Unable to create PDF CV."); }
}
