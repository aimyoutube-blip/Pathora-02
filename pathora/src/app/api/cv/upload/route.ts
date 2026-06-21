import { NextResponse } from "next/server";
import { requireUser, unauthorizedResponse } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { extractCvText } from "@/lib/cv";
import { healthCheckCv, parseCv } from "@/lib/ai";
import { badRequest, apiError } from "@/lib/api";
import { isDemoMode } from "@/lib/config";

export const runtime = "nodejs";
const MAX_SIZE = 10 * 1024 * 1024;

function extension(name: string) {
  return name.split(".").pop()?.toLowerCase() || "";
}

function allowedFile(file: File, bytes: Buffer) {
  const ext = extension(file.name);
  const isPdf = bytes.subarray(0, 4).toString("utf8") === "%PDF";
  const isDocx = bytes.subarray(0, 2).toString("utf8") === "PK";
  return (ext === "pdf" && isPdf) || (ext === "docx" && isDocx);
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (!user) return unauthorizedResponse();
    if (isDemoMode) return badRequest("Demo mode does not accept real CV uploads.");

    const formData = await request.formData();
    const upload = formData.get("file");
    const allowAi = formData.get("allowAi") === "true";
    if (!(upload instanceof File)) return badRequest("Please choose a CV file.");
    if (upload.size === 0) return badRequest("The uploaded file is empty.");
    if (upload.size > MAX_SIZE) return badRequest("Your CV must be 10 MB or smaller.");

    const bytes = Buffer.from(await upload.arrayBuffer());
    if (!allowedFile(upload, bytes)) return badRequest("Please upload a valid PDF or DOCX file.");

    const text = await extractCvText(upload);
    if (text.length < 80) return badRequest("We could not extract enough text from this CV. Try a text-based PDF or DOCX file.");

    const parsed = await parseCv(text, allowAi);
    const health = await healthCheckCv(text, parsed, allowAi);

    const supabase = await createClient();
    const ext = extension(upload.name);
    const storagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from("cvs").upload(storagePath, bytes, {
      contentType: ext === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      upsert: false,
    });
    if (uploadError) throw new Error(`Secure CV upload failed: ${uploadError.message}`);

    const { data: cv, error: cvError } = await supabase
      .from("cvs")
      .insert({
        user_id: user.id,
        original_filename: upload.name,
        file_url: storagePath,
        raw_text: text,
        parsed_data: parsed,
        health_score: health,
        is_original: true,
      })
      .select("id, original_filename, parsed_data, health_score, created_at, updated_at")
      .single();
    if (cvError) {
      await supabase.storage.from("cvs").remove([storagePath]);
      throw cvError;
    }

    await supabase.from("profiles").upsert({
      id: user.id,
      email: user.email || "",
      full_name: parsed.full_name || user.user_metadata?.full_name || null,
      location: parsed.location || null,
    }, { onConflict: "id" });

    return NextResponse.json({ cv, usedAi: allowAi && Boolean(process.env.ANTHROPIC_API_KEY) }, { status: 201 });
  } catch (error) {
    return apiError(error, "We could not upload and analyse your CV.");
  }
}
